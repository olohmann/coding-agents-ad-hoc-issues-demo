export type GameStatus = "ready" | "playing" | "won" | "lost";

export type PowerUpKind = "expand" | "life" | "bonus";

export interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  alive: boolean;
  color: string;
  points: number;
}

export interface PowerUp {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  kind: PowerUpKind;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export interface Paddle {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GameConfig {
  width: number;
  height: number;
  rows: number;
  cols: number;
  random: () => number;
}
