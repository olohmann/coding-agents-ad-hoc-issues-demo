import { describe, expect, it } from "vitest";
import { Game, clamp } from "./game";
import type { GameConfig } from "./types";

function makeGame(random: () => number = () => 0.5): Game {
  const config: GameConfig = {
    width: 800,
    height: 600,
    rows: 5,
    cols: 10,
    random,
  };
  return new Game(config);
}

describe("clamp", () => {
  it("constrains values to the range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });
});

describe("Game setup", () => {
  it("builds rows * cols bricks", () => {
    const game = makeGame();
    expect(game.bricks.length).toBe(50);
    expect(game.bricksRemaining).toBe(50);
  });

  it("starts in the ready state with three lives", () => {
    const game = makeGame();
    expect(game.status).toBe("ready");
    expect(game.lives).toBe(3);
    expect(game.score).toBe(0);
  });
});

describe("paddle", () => {
  it("clamps the paddle within the field", () => {
    const game = makeGame();
    game.setPaddleCenter(-100);
    expect(game.paddle.x).toBe(0);
    game.setPaddleCenter(99999);
    expect(game.paddle.x).toBe(game.width - game.paddle.w);
  });
});

describe("launch", () => {
  it("moves from ready to playing with a moving ball", () => {
    const game = makeGame();
    game.launch();
    expect(game.status).toBe("playing");
    const speed = Math.hypot(game.ball.vx, game.ball.vy);
    expect(speed).toBeGreaterThan(100);
    expect(game.ball.vy).toBeLessThan(0);
  });

  it("does nothing when not ready", () => {
    const game = makeGame();
    game.launch();
    game.status = "won";
    game.launch();
    expect(game.status).toBe("won");
  });
});

describe("ball physics", () => {
  it("bounces off the right wall", () => {
    const game = makeGame(() => 1); // suppress power-up drops
    game.status = "playing";
    game.ball.x = game.width - game.ball.radius - 1;
    game.ball.y = 300;
    game.ball.vx = 300;
    game.ball.vy = 0;
    game.update(0.05);
    expect(game.ball.vx).toBeLessThan(0);
  });

  it("destroys a brick and adds its points", () => {
    const game = makeGame(() => 1);
    game.status = "playing";
    const brick = game.bricks[0];
    const before = game.score;
    game.ball.x = brick.x + brick.w / 2;
    game.ball.y = brick.y + brick.h + game.ball.radius - 1;
    game.ball.vx = 0;
    game.ball.vy = -200;
    const events = game.update(0.016);
    expect(brick.alive).toBe(false);
    expect(events.bricksDestroyed).toBe(1);
    expect(game.score).toBe(before + brick.points);
  });

  it("loses a life when the ball falls past the bottom", () => {
    const game = makeGame(() => 1);
    game.status = "playing";
    game.ball.x = 400;
    game.ball.y = game.height + 50;
    game.ball.vx = 0;
    game.ball.vy = 100;
    const events = game.update(0.016);
    expect(events.lostLife).toBe(true);
    expect(game.lives).toBe(2);
    expect(game.status).toBe("ready");
  });

  it("ends the game when the last life is lost", () => {
    const game = makeGame(() => 1);
    game.status = "playing";
    game.lives = 1;
    game.ball.x = 400;
    game.ball.y = game.height + 50;
    game.ball.vx = 0;
    game.ball.vy = 100;
    game.update(0.016);
    expect(game.lives).toBe(0);
    expect(game.status).toBe("lost");
  });
});

describe("rewards", () => {
  it("collects a bonus power-up to add score", () => {
    const game = makeGame(() => 1);
    game.status = "playing";
    game.ball.x = 400;
    game.ball.y = 300;
    game.ball.vx = 0;
    game.ball.vy = 0;
    game.powerUps.push({
      x: game.paddle.x + 10,
      y: game.paddle.y - 4,
      w: 16,
      h: 16,
      vy: 130,
      kind: "bonus",
    });
    const before = game.score;
    const events = game.update(0.016);
    expect(events.powerUpsCollected).toContain("bonus");
    expect(game.score).toBe(before + 100);
    expect(game.powerUps.length).toBe(0);
  });

  it("grants an extra life from a life power-up", () => {
    const game = makeGame(() => 1);
    game.status = "playing";
    game.ball.x = 400;
    game.ball.y = 300;
    game.powerUps.push({
      x: game.paddle.x + 10,
      y: game.paddle.y - 4,
      w: 16,
      h: 16,
      vy: 130,
      kind: "life",
    });
    game.update(0.016);
    expect(game.lives).toBe(4);
  });
});

describe("winning", () => {
  it("marks the game as won when no bricks remain", () => {
    const game = makeGame(() => 1);
    game.status = "playing";
    game.bricks.forEach((b) => (b.alive = false));
    game.ball.x = 400;
    game.ball.y = 300;
    game.ball.vx = 0;
    game.ball.vy = 0;
    game.update(0.016);
    expect(game.status).toBe("won");
  });
});

describe("reset", () => {
  it("restores the full starting state", () => {
    const game = makeGame(() => 1);
    game.score = 500;
    game.lives = 1;
    game.bricks[0].alive = false;
    game.reset();
    expect(game.score).toBe(0);
    expect(game.lives).toBe(3);
    expect(game.bricksRemaining).toBe(50);
    expect(game.status).toBe("ready");
  });
});
