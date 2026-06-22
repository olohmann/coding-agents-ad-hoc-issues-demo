# Arkanoid

A small, self-contained Arkanoid-style brick breaker built with **TypeScript**,
**Vite**, and an HTML5 canvas. Bounce the ball off your paddle, smash all the
bricks, and grab falling rewards.

> Implements issue #11 ("Arkanoid"): play a ball against bricks, destroy them,
> and collect rewards.

## Play

```bash
npm install
npm run dev
```

Then open the printed local URL.

### Controls

- **Move paddle** — move the mouse / drag (or `←` / `→` keys)
- **Launch ball / restart** — `Space`, `Enter`, or click

### Rewards (power-ups)

Destroyed bricks sometimes drop a reward. Catch it with the paddle:

| Color | Reward | Effect |
| ----- | ------ | ------ |
| 🟡 Yellow | Bonus | +100 points |
| 🔵 Cyan | Wider paddle | Paddle grows |
| 🔴 Red | Extra life | +1 life |

## Scripts

| Script | Description |
| ------ | ----------- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm test` | Run the Vitest unit tests |

## Project structure

```
index.html        # Canvas + HUD markup
src/
  game.ts         # Core game logic (framework-free, fully unit-tested)
  game.test.ts    # Vitest tests for the game logic
  main.ts         # Canvas rendering + input wiring
  types.ts        # Shared types
  style.css       # Styling
```

The game logic in `game.ts` is intentionally decoupled from rendering, so it can
be driven deterministically in tests (randomness is injected via the `random`
config option).

## Assumptions / shortcuts

- State is in-memory only — there is no persistence or backend.
- Randomness (ball launch angle, reward drops) is injectable for testable,
  deterministic behavior.
