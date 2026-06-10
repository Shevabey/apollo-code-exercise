/**
 * Game Types - Definisi tipe dan interface untuk gameplay Maze Runner
 * Layer: Core / Config
 * 
 * Types global (GameType, Difficulty, Hint, dll) di-import dari baseTypes.
 * File ini hanya berisi types spesifik Maze.
 */

import { BaseScenarioConfig, GameType, Difficulty, HintType, Position, Hint, LevelMeta, LevelExp, PlayerProgress, GameTypeInfo, EXP_REWARDS, ExpReward, ExecutionMode, DEFAULT_EXECUTION_MODE, EXECUTION_MODE_LABELS } from './baseTypes';

// Re-export baseTypes agar backward compatible
export type { GameType, Difficulty, HintType, Position, Hint, LevelMeta, LevelExp, PlayerProgress, GameTypeInfo, ExpReward, ExecutionMode };
export { EXP_REWARDS, DEFAULT_EXECUTION_MODE, EXECUTION_MODE_LABELS };

// ==================== MAZE-SPECIFIC TYPES ====================

export type Direction = 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';

export type BlockType = 
  | 'move_forward'
  | 'turn_left'
  | 'turn_right'
  | 'repeat'
  | 'repeat_until'
  | 'if_path_ahead'
  | 'if_path_left'
  | 'if_path_right'
  | 'if_path_ahead_else'
  | 'if_path_left_else'
  | 'if_path_right_else';

export interface MazeConfig {
  gridSize: [number, number];
  paths: [number, number][];
  branches?: [number, number][];
  deadEnds?: [number, number][];
}

export interface InitialState {
  player: [number, number];
  direction: Direction;
  goal: [number, number];
}

export interface LevelRules {
  allowCollision: boolean;
  maxSteps: number;
}

export interface LevelEffects {
  animations: boolean;
  sounds: boolean;
  signalPulse: boolean;
}

export interface LevelConfig extends BaseScenarioConfig {
  supportedBlocks: BlockType[];
  maxBlocks: number;
  initialState: InitialState;
  maze: MazeConfig;
  rules: LevelRules;
  effects: LevelEffects;
}

export type InterpreterStepType = 
  | 'CHECK_PATH'
  | 'TURN'
  | 'MOVE'
  | 'COLLISION'
  | 'GOAL_REACHED'
  | 'LOOP_START'
  | 'LOOP_END'
  | 'CONDITION_CHECK';

export interface InterpreterStep {
  type: InterpreterStepType;
  direction?: 'LEFT' | 'RIGHT' | 'FORWARD';
  steps?: number;
  result?: boolean;
}

export interface GameState {
  playerPosition: Position;
  playerDirection: Direction;
  isRunning: boolean;
  isPaused: boolean;
  currentStep: number;
  steps: InterpreterStep[];
  hasWon: boolean;
  hasLost: boolean;
  collisionCount: number;
}

export interface LevelStars {
  stars: number;
  blocksUsed: number;
  hintsUsed: number;
}

export interface BlockDefinition {
  type: BlockType;
  name: string;
  description: string;
  category: 'movement' | 'loop' | 'condition' | 'logic';
  color: string;
}
