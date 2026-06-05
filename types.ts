export enum GameState {
  IDLE = 'IDLE',       // Setup screen
  SPINNING = 'SPINNING', // Balls moving fast
  CHOOSE = 'CHOOSE',   // Balls slow down, waiting for user click
  CONFIRM = 'CONFIRM', // Selected ball isolated, asking confirmation
  REVEAL = 'REVEAL',   // Ball opens, result shown
}

export interface BallData {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  rotation: number;
}

export interface GameSettings {
  rewardsText: string; // ← raw textarea
  rewards: string[];   // ← xử lý sau
  ballCount: number;
  baseColor: string;
  singleColor: boolean;
  noRepeat: boolean;
}
