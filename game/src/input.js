// Keyboard + mouse for Sunpatch Garden. The game polls the held keys each frame
// (arrow/WASD cursor movement) and drains one-shot actions (use tool, end day,
// buy seed, pause, mute, confirm) through takeActions().

import { CROP_ORDER, GRID } from './config.js';
import { TOOL_HARVEST, TOOL_SEED, TOOL_WATER, plotAt } from './world.js';

export const ACTION_NONE = 0;
export const ACTION_USE = 1 << 0;
export const ACTION_END_DAY = 1 << 1;
export const ACTION_CONFIRM = 1 << 2;
export const ACTION_PAUSE = 1 << 3;
export const ACTION_MUTE = 1 << 4;
export const ACTION_RESTART = 1 << 5;

export function createInput(canvas) {
  let actions = ACTION_NONE;
  const keys = new Set();
  const mouse = { x: 0, y: 0, inside: false, clicked: false };
  let toolSelected = null; // {kind, crop} set by toolbar clicks, read by main
  let buyRequested = null; // crop id, set by toolbar buy clicks
  let endDayRequested = false;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  function onKeyDown(event) {
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
    if (event.repeat) {
      keys.add(key.toLowerCase());
      return;
    }
    keys.add(key.toLowerCase());
    const lower = key.toLowerCase();
    if (lower === ' ' || lower === 'enter') actions |= ACTION_USE | ACTION_CONFIRM;
    else if (lower === 'n') { actions |= ACTION_END_DAY; endDayRequested = true; }
    else if (lower === 'p' || lower === 'escape') actions |= ACTION_PAUSE;
    else if (lower === 'm') actions |= ACTION_MUTE;
    else if (lower === 'r') actions |= ACTION_RESTART;
    else if (['1', '2', '3', '4'].includes(lower)) {
      const crop = CROP_ORDER[Number(lower) - 1];
      if (event.shiftKey) buyRequested = crop;
      else toolSelected = { kind: TOOL_SEED, crop };
    } else if (lower === '5') toolSelected = { kind: TOOL_WATER };
    else if (lower === '6') toolSelected = { kind: TOOL_HARVEST };
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function onMouseMove(event) {
    const p = toLogical(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  }

  function onMouseDown(event) {
    const p = toLogical(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    mouse.clicked = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });

  /** Cursor movement held this frame: -1/0/1 in each axis (keyboard only). */
  function direction() {
    let dx = 0;
    let dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
    if (keys.has('arrowright') || keys.has('d')) dx += 1;
    if (keys.has('arrowup') || keys.has('w')) dy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) dy += 1;
    return { dx, dy };
  }

  /** One-shot actions since the last call, plus toolbar clicks. */
  function takeActions() {
    const taken = actions;
    actions = ACTION_NONE;
    const tool = toolSelected;
    toolSelected = null;
    const buy = buyRequested;
    buyRequested = null;
    const endDay = endDayRequested;
    endDayRequested = false;
    const click = mouse.clicked;
    mouse.clicked = false;
    return { actions: taken, tool, buy, endDay, click };
  }

  return { direction, takeActions, mouse };
}
