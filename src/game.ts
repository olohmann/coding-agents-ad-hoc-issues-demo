import type {
  Ball,
  Brick,
  GameConfig,
  GameStatus,
  Paddle,
  PowerUp,
  PowerUpKind,
} from "./types";

const BASE_BALL_SPEED = 340;
const PADDLE_WIDTH = 110;
const PADDLE_HEIGHT = 14;
const PADDLE_MAX_WIDTH = 200;
const BALL_RADIUS = 8;
const BRICK_TOP_OFFSET = 60;
const BRICK_PADDING = 6;
const BRICK_SIDE_MARGIN = 24;
const POWERUP_SIZE = 16;
const POWERUP_SPEED = 130;
const POWERUP_DROP_CHANCE = 0.25;

const ROW_COLORS = ["#ff5d73", "#ffa45b", "#ffd56b", "#7bdff2", "#9b8cff"];

export interface UpdateEvents {
  bricksDestroyed: number;
  powerUpsCollected: PowerUpKind[];
  lostLife: boolean;
}

export class Game {
  readonly width: number;
  readonly height: number;
  readonly rows: number;
  readonly cols: number;

  paddle: Paddle;
  ball: Ball;
  bricks: Brick[] = [];
  powerUps: PowerUp[] = [];

  score = 0;
  lives = 3;
  status: GameStatus = "ready";

  private readonly random: () => number;

  constructor(config: GameConfig) {
    this.width = config.width;
    this.height = config.height;
    this.rows = config.rows;
    this.cols = config.cols;
    this.random = config.random;

    this.paddle = {
      x: (this.width - PADDLE_WIDTH) / 2,
      y: this.height - 40,
      w: PADDLE_WIDTH,
      h: PADDLE_HEIGHT,
    };
    this.ball = this.makeBall();
    this.buildBricks();
  }

  private makeBall(): Ball {
    return {
      x: this.width / 2,
      y: this.paddle.y - BALL_RADIUS - 1,
      vx: 0,
      vy: 0,
      radius: BALL_RADIUS,
    };
  }

  private buildBricks(): void {
    this.bricks = [];
    const usableWidth = this.width - BRICK_SIDE_MARGIN * 2;
    const brickW = (usableWidth - BRICK_PADDING * (this.cols - 1)) / this.cols;
    const brickH = 22;
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        this.bricks.push({
          x: BRICK_SIDE_MARGIN + col * (brickW + BRICK_PADDING),
          y: BRICK_TOP_OFFSET + row * (brickH + BRICK_PADDING),
          w: brickW,
          h: brickH,
          alive: true,
          color: ROW_COLORS[row % ROW_COLORS.length],
          points: (this.rows - row) * 10,
        });
      }
    }
  }

  /** Full restart: resets score, lives, bricks and ball. */
  reset(): void {
    this.score = 0;
    this.lives = 3;
    this.status = "ready";
    this.powerUps = [];
    this.paddle.w = PADDLE_WIDTH;
    this.paddle.x = (this.width - this.paddle.w) / 2;
    this.ball = this.makeBall();
    this.buildBricks();
  }

  private resetBallAndPaddle(): void {
    this.paddle.w = PADDLE_WIDTH;
    this.paddle.x = (this.width - this.paddle.w) / 2;
    this.ball = this.makeBall();
    this.status = "ready";
  }

  /** Launch the ball from the paddle. */
  launch(): void {
    if (this.status !== "ready") return;
    const angle = (-Math.PI / 4) - this.random() * (Math.PI / 4); // up-left..up
    this.ball.vx = Math.cos(angle) * BASE_BALL_SPEED * (this.random() < 0.5 ? -1 : 1);
    this.ball.vy = -Math.abs(Math.sin(angle) * BASE_BALL_SPEED);
    this.status = "playing";
  }

  /** Move paddle so its center is at the given x (clamped to the field). */
  setPaddleCenter(x: number): void {
    this.paddle.x = clamp(x - this.paddle.w / 2, 0, this.width - this.paddle.w);
    if (this.status === "ready") {
      this.ball.x = this.paddle.x + this.paddle.w / 2;
    }
  }

  movePaddle(dx: number): void {
    this.setPaddleCenter(this.paddle.x + this.paddle.w / 2 + dx);
  }

  get bricksRemaining(): number {
    return this.bricks.reduce((n, b) => (b.alive ? n + 1 : n), 0);
  }

  update(dt: number): UpdateEvents {
    const events: UpdateEvents = {
      bricksDestroyed: 0,
      powerUpsCollected: [],
      lostLife: false,
    };

    if (this.status !== "playing") {
      return events;
    }

    const step = Math.min(dt, 0.05);
    const speed = Math.hypot(this.ball.vx, this.ball.vy);
    const substeps = Math.max(1, Math.ceil((speed * step) / this.ball.radius));
    const subDt = step / substeps;

    for (let i = 0; i < substeps; i++) {
      this.integrateBall(subDt, events);
      if (this.status !== "playing") break;
    }

    this.updatePowerUps(step, events);

    if (this.bricksRemaining === 0 && this.status === "playing") {
      this.status = "won";
    }

    return events;
  }

  private integrateBall(dt: number, events: UpdateEvents): void {
    const ball = this.ball;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Walls
    if (ball.x - ball.radius < 0) {
      ball.x = ball.radius;
      ball.vx = Math.abs(ball.vx);
    } else if (ball.x + ball.radius > this.width) {
      ball.x = this.width - ball.radius;
      ball.vx = -Math.abs(ball.vx);
    }
    if (ball.y - ball.radius < 0) {
      ball.y = ball.radius;
      ball.vy = Math.abs(ball.vy);
    }

    // Bottom -> lose a life
    if (ball.y - ball.radius > this.height) {
      this.loseLife(events);
      return;
    }

    this.collidePaddle();
    this.collideBricks(events);
  }

  private collidePaddle(): void {
    const ball = this.ball;
    const p = this.paddle;
    const withinX = ball.x >= p.x - ball.radius && ball.x <= p.x + p.w + ball.radius;
    const withinY = ball.y + ball.radius >= p.y && ball.y - ball.radius <= p.y + p.h;
    if (ball.vy > 0 && withinX && withinY) {
      const speed = Math.hypot(ball.vx, ball.vy) || BASE_BALL_SPEED;
      const hit = clamp((ball.x - (p.x + p.w / 2)) / (p.w / 2), -1, 1);
      const influence = hit * 0.85;
      ball.vx = speed * influence;
      ball.vy = -Math.sqrt(Math.max(speed * speed - ball.vx * ball.vx, 1));
      ball.y = p.y - ball.radius - 0.5;
    }
  }

  private collideBricks(events: UpdateEvents): void {
    const ball = this.ball;
    for (const brick of this.bricks) {
      if (!brick.alive) continue;
      const overlapX =
        ball.radius + brick.w / 2 - Math.abs(ball.x - (brick.x + brick.w / 2));
      const overlapY =
        ball.radius + brick.h / 2 - Math.abs(ball.y - (brick.y + brick.h / 2));
      if (overlapX <= 0 || overlapY <= 0) continue;

      brick.alive = false;
      this.score += brick.points;
      events.bricksDestroyed += 1;
      this.maybeDropPowerUp(brick);

      if (overlapX < overlapY) {
        ball.vx = ball.x < brick.x + brick.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx);
        ball.x += ball.vx > 0 ? overlapX : -overlapX;
      } else {
        ball.vy = ball.y < brick.y + brick.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
        ball.y += ball.vy > 0 ? overlapY : -overlapY;
      }
      break;
    }
  }

  private maybeDropPowerUp(brick: Brick): void {
    if (this.random() > POWERUP_DROP_CHANCE) return;
    const roll = this.random();
    let kind: PowerUpKind;
    if (roll < 0.6) kind = "bonus";
    else if (roll < 0.85) kind = "expand";
    else kind = "life";
    this.powerUps.push({
      x: brick.x + brick.w / 2 - POWERUP_SIZE / 2,
      y: brick.y,
      w: POWERUP_SIZE,
      h: POWERUP_SIZE,
      vy: POWERUP_SPEED,
      kind,
    });
  }

  private updatePowerUps(dt: number, events: UpdateEvents): void {
    const p = this.paddle;
    const remaining: PowerUp[] = [];
    for (const pu of this.powerUps) {
      pu.y += pu.vy * dt;
      const caught =
        pu.y + pu.h >= p.y &&
        pu.y <= p.y + p.h &&
        pu.x + pu.w >= p.x &&
        pu.x <= p.x + p.w;
      if (caught) {
        this.applyPowerUp(pu.kind);
        events.powerUpsCollected.push(pu.kind);
        continue;
      }
      if (pu.y <= this.height) remaining.push(pu);
    }
    this.powerUps = remaining;
  }

  private applyPowerUp(kind: PowerUpKind): void {
    switch (kind) {
      case "bonus":
        this.score += 100;
        break;
      case "life":
        this.lives += 1;
        break;
      case "expand": {
        const center = this.paddle.x + this.paddle.w / 2;
        this.paddle.w = Math.min(this.paddle.w + 30, PADDLE_MAX_WIDTH);
        this.paddle.x = clamp(center - this.paddle.w / 2, 0, this.width - this.paddle.w);
        break;
      }
    }
  }

  private loseLife(events: UpdateEvents): void {
    this.lives -= 1;
    events.lostLife = true;
    this.powerUps = [];
    if (this.lives <= 0) {
      this.lives = 0;
      this.status = "lost";
    } else {
      this.resetBallAndPaddle();
    }
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
