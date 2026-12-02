// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// four screens: title, play, paused and game over (the season summary).
//
// ?seed=N fixes the weather and the garden. ?shot=start|play|harvest|season
// (with &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_DENIED, EVENT_HARVESTED, EVENT_OVER, EVENT_PLANTED, EVENT_SEASON, EVENT_WATERED, EVENT_BOUGHT, plotAt } from './world.js';
import { ACTION_CONFIRM, ACTION_END_DAY, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_USE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, toolbarHit } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** Seconds between cursor steps while a movement key is held. */
const CURSOR_REPEAT = 0.14;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, { x: 0, y: 0, inside: false }, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let cursorTimer = 0;
  let lastDirection = { dx: 0, dy: 0 };

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('Playing. Plant seeds, water them, harvest when ripe.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    const score = world.score();
    if (score > best) {
      best = score;
      saveBest(best);
    }
    announce(`Season summary. Score ${score}. Best ${best}. Press R to play again.`);
  }

  function moveCursor(dx, dy) {
    const c = world.state.cursor;
    c.col = Math.min(5, Math.max(0, c.col + dx));
    c.row = Math.min(3, Math.max(0, c.row + dy));
    world.state.cursorVisible = true;
  }

  function handleClick() {
    const mouse = input.mouse;
    if (!mouse.inside) return;
    // Toolbar first: tools, seed buying, End Day.
    const hit = toolbarHit(mouse.x, mouse.y);
    if (hit) {
      if (hit.kind === 'tool') {
        world.selectTool(hit.tool.kind, hit.tool.crop);
        audio.unlock();
      } else if (hit.kind === 'buy') {
        const events = world.buySeed(hit.crop);
        if (events & EVENT_BOUGHT) audio.buy();
        else audio.denied();
      } else if (hit.kind === 'endDay') {
        const events = world.endDay();
        if (events & EVENT_OVER) endGame();
        else if (events & EVENT_SEASON) audio.season();
        else audio.dayEnd();
      }
      return;
    }
    // A click on a plot selects it and uses the tool there.
    const plot = plotAt(mouse.x, mouse.y);
    if (plot) {
      world.state.cursor = plot;
      world.state.cursorVisible = true;
      const events = world.useTool();
      if (events & EVENT_PLANTED) audio.plant();
      else if (events & EVENT_WATERED) audio.water();
      else if (events & EVENT_HARVESTED) { audio.harvest(); audio.coin(); }
      else if (events & EVENT_DENIED) audio.denied();
    }
  }

  function handleActions() {
    const taken = input.takeActions();
    const actions = taken.actions;
    if (taken.tool) world.selectTool(taken.tool.kind, taken.tool.crop);
    if (taken.buy) {
      const events = world.buySeed(taken.buy);
      if (events & EVENT_BOUGHT) audio.buy();
      else audio.denied();
    }
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (screen === SCREEN_TITLE) {
      if (actions & ACTION_CONFIRM) startGame();
      return;
    }
    if (screen === SCREEN_OVER) {
      if (actions & (ACTION_RESTART | ACTION_CONFIRM)) startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      screen = screen === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
      announce(screen === SCREEN_PAUSED ? 'Paused.' : 'Playing.');
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (taken.click) handleClick();
    if (taken.endDay || actions & ACTION_END_DAY) {
      const events = world.endDay();
      if (events & EVENT_OVER) endGame();
      else if (events & EVENT_SEASON) audio.season();
      else audio.dayEnd();
      return;
    }
    if (actions & ACTION_USE) {
      const events = world.useTool();
      if (events & EVENT_PLANTED) audio.plant();
      else if (events & EVENT_WATERED) audio.water();
      else if (events & EVENT_HARVESTED) { audio.harvest(); audio.coin(); }
      else if (events & EVENT_DENIED) audio.denied();
    }
  }

  function stepCursor(dt) {
    const dir = input.direction();
    if (dir.dx === 0 && dir.dy === 0) {
      cursorTimer = 0;
      lastDirection = { dx: 0, dy: 0 };
      return;
    }
    if (dir.dx !== lastDirection.dx || dir.dy !== lastDirection.dy) {
      moveCursor(dir.dx, dir.dy);
      cursorTimer = CURSOR_REPEAT;
      lastDirection = dir;
      return;
    }
    cursorTimer -= dt;
    if (cursorTimer <= 0) {
      moveCursor(dir.dx, dir.dy);
      cursorTimer = CURSOR_REPEAT;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      stepCursor(dt);
      world.step(dt);
      accumulator += dt;
      while (accumulator >= STEP) {
        accumulator -= STEP;
      }
    } else if (screen === SCREEN_TITLE) {
      world.step(dt);
    }
    renderer.draw(world.state, screen, best, input.mouse, now / 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Sunpatch Garden. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
