# Sunpatch Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/YiFanAWA/sunpatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/YiFanAWA/sunpatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cozy 2D gardening game for the make.fun `best-gardening-game-20261201-2200`
competition. Built from scratch in plain JavaScript + canvas — no libraries,
no build step, no network requests, no external images or fonts. All art is
drawn in canvas; all sounds are synthesized with WebAudio.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with
`node serve.ts` and open http://localhost:8080).

- **Plant** — pick a seed (keys 1–4, or click the toolbar), then click a plot
  or press Space on it.
- **Water** — key 5, the watering can. Crops only grow on days their soil is
  moist; moisture carries between days, dry soil stalls growth.
- **Harvest** — key 6, the harvest hand. Only ripe crops pay out.
- **End Day** — key N, Enter, or the green button. Growth advances, the
  weather rolls, the calendar moves on.
- **Buy seeds** — Shift+1–4, or the orange `+Nc` chip on a seed slot.

## The game

- A garden of **4 rows × 6 plots**. Four crops with different schedules:
  Sunny Radish (2 days, cheap), Moonbean (3 days), Golden Pumpkin (5 days,
  high value), Frostberry (4 days, winter bonus).
- **Four seasons, five days each, 20 days in all.** Each season rewards one
  crop with a +50% sell bonus; a season goal (earn 150 coins) gives every
  season an arc. Rainy days water every plot for free.
- **Score** = coins earned + 5 per harvest. After day 20 a season summary
  shows the final tally; R plants a new garden.

## Controls

| Key | Action |
| --- | ------ |
| Arrows / WASD | Move the plot cursor |
| Space / Enter | Use the selected tool |
| 1–4 | Select a seed |
| 5 | Watering can |
| 6 | Harvest hand |
| Shift+1–4 | Buy one seed |
| N | End the day |
| P | Pause |
| M | Mute |
| R | Restart (on the summary screen) |

Mouse works too: hover to see the tool in hand, click a plot to use it,
click the toolbar to switch tools, buy seeds, or end the day.

## Layout

```
game/
  index.html        page, canvas 1280x720
  src/
    main.js         loop, screen state machine, input wiring
    config.js       crops, seasons, tuning, palette
    random.js       seeded RNG
    world.js        garden state + rules (plant/water/harvest/end-day)
    input.js        keyboard + mouse
    render.js       all canvas drawing
    audio.js        WebAudio bleeps
    shots.js        staged scenes for screenshots
main.ts             copies game/ + screenshots/ to /output, writes dossier.json
serve.ts            tiny static server for local play (node serve.ts)
screenshots/        1-start, 2-play, 3-harvest, 4-season (1280x720 JPEGs)
shots.json          the four screenshot queries
```

Screenshots are staged with `?shot=start|play|harvest|season&seed=1` and taken
with headless Chromium; each is a real render of the game's own code.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zch3gdj8&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
