import { Game } from "./game";
import type { PowerUpKind } from "./types";
import "./style.css";

const WIDTH = 800;
const HEIGHT = 600;

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
canvas.width = WIDTH;
canvas.height = HEIGHT;

const scoreEl = document.getElementById("score")!;
const livesEl = document.getElementById("lives")!;
const messageEl = document.getElementById("message")!;

const game = new Game({
  width: WIDTH,
  height: HEIGHT,
  rows: 5,
  cols: 10,
  random: Math.random,
});

const POWERUP_COLORS: Record<PowerUpKind, string> = {
  bonus: "#ffd56b",
  expand: "#7bdff2",
  life: "#ff5d73",
};

const POWERUP_LABELS: Record<PowerUpKind, string> = {
  bonus: "+",
  expand: "W",
  life: "♥",
};

let pointerX = WIDTH / 2;

canvas.addEventListener("pointermove", (e) => {
  const rect = canvas.getBoundingClientRect();
  pointerX = ((e.clientX - rect.left) / rect.width) * WIDTH;
});

function launchOrRestart(): void {
  if (game.status === "won" || game.status === "lost") {
    game.reset();
  } else if (game.status === "ready") {
    game.launch();
  }
}

canvas.addEventListener("pointerdown", launchOrRestart);
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    launchOrRestart();
  } else if (e.code === "ArrowLeft") {
    pointerX -= 40;
  } else if (e.code === "ArrowRight") {
    pointerX += 40;
  }
});

function drawRoundedRect(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function render(): void {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Bricks
  for (const brick of game.bricks) {
    if (!brick.alive) continue;
    ctx.fillStyle = brick.color;
    drawRoundedRect(brick.x, brick.y, brick.w, brick.h, 4);
    ctx.fill();
  }

  // Power-ups
  for (const pu of game.powerUps) {
    ctx.fillStyle = POWERUP_COLORS[pu.kind];
    drawRoundedRect(pu.x, pu.y, pu.w, pu.h, 4);
    ctx.fill();
    ctx.fillStyle = "#0b1021";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(POWERUP_LABELS[pu.kind], pu.x + pu.w / 2, pu.y + pu.h / 2 + 1);
  }

  // Paddle
  ctx.fillStyle = "#e6f1ff";
  drawRoundedRect(game.paddle.x, game.paddle.y, game.paddle.w, game.paddle.h, 7);
  ctx.fill();

  // Ball
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(game.ball.x, game.ball.y, game.ball.radius, 0, Math.PI * 2);
  ctx.fill();
}

function syncHud(): void {
  scoreEl.textContent = String(game.score);
  livesEl.textContent = "♥".repeat(game.lives) || "—";

  if (game.status === "ready") {
    messageEl.textContent = "Press Space or click to launch";
    messageEl.hidden = false;
  } else if (game.status === "won") {
    messageEl.textContent = "You cleared the board! 🎉  Click to play again";
    messageEl.hidden = false;
  } else if (game.status === "lost") {
    messageEl.textContent = "Game over 💥  Click to try again";
    messageEl.hidden = false;
  } else {
    messageEl.hidden = true;
  }
}

let last = performance.now();
function loop(now: number): void {
  const dt = (now - last) / 1000;
  last = now;

  game.setPaddleCenter(pointerX);
  game.update(dt);

  render();
  syncHud();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
