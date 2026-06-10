/**
 * Admin Types - Definisi tipe untuk level editor admin
 * Layer: Core / Config
 */

import { BlockType, Direction, GameType, Hint, LevelConfig, ExecutionMode, DEFAULT_EXECUTION_MODE } from './gameTypes';

export interface GridCell {
  x: number;
  y: number;
  type: 'empty' | 'path' | 'wall' | 'player' | 'goal';
}

export interface LevelEditorState {
  id: string;
  gameType: GameType;
  level: number;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTimeSec: number;
  gridWidth: number;
  gridHeight: number;
  grid: GridCell[][];
  playerPosition: [number, number];
  playerDirection: Direction;
  goalPosition: [number, number];
  supportedBlocks: BlockType[];
  maxBlocks: number;
  maxSteps: number;
  allowCollision: boolean;
  instructions: string[];
  hints: Hint[];
  animations: boolean;
  sounds: boolean;
  signalPulse: boolean;
  executionMode: ExecutionMode;
}

export const createDefaultEditorState = (): LevelEditorState => ({
  id: `maze-level-${Date.now()}`,
  gameType: 'GRID_MAZE',
  level: 1,
  title: 'Level Baru',
  description: 'Deskripsi level',
  difficulty: 'easy',
  estimatedTimeSec: 60,
  gridWidth: 5,
  gridHeight: 5,
  grid: Array(5).fill(null).map((_, y) => 
    Array(5).fill(null).map((_, x) => ({ x, y, type: 'empty' as const }))
  ),
  playerPosition: [0, 0],
  playerDirection: 'EAST',
  goalPosition: [4, 4],
  supportedBlocks: ['move_forward'],
  maxBlocks: 10,
  maxSteps: 50,
  allowCollision: false,
  instructions: ['Susun blok untuk mencapai tujuan.'],
  hints: [{ type: 'GENERAL', message: 'Perhatikan jalur yang bisa dilewati sebelum mulai.' }],
  animations: true,
  sounds: true,
  signalPulse: false,
  executionMode: DEFAULT_EXECUTION_MODE,
});

export const editorStateToLevelConfig = (state: LevelEditorState): LevelConfig => {
  const paths: [number, number][] = [];
  
  state.grid.forEach(row => {
    row.forEach(cell => {
      if (cell.type === 'path' || cell.type === 'player' || cell.type === 'goal') {
        paths.push([cell.x, cell.y]);
      }
    });
  });

  if (!paths.some(p => p[0] === state.playerPosition[0] && p[1] === state.playerPosition[1])) {
    paths.push(state.playerPosition);
  }
  if (!paths.some(p => p[0] === state.goalPosition[0] && p[1] === state.goalPosition[1])) {
    paths.push(state.goalPosition);
  }

  return {
    id: state.id,
    gameType: state.gameType,
    level: state.level,
    meta: {
      title: state.title,
      description: state.description,
      difficulty: state.difficulty,
      estimatedTimeSec: state.estimatedTimeSec,
    },
    supportedBlocks: state.supportedBlocks,
    maxBlocks: state.maxBlocks,
    initialState: {
      player: state.playerPosition,
      direction: state.playerDirection,
      goal: state.goalPosition,
    },
    maze: {
      gridSize: [state.gridWidth, state.gridHeight],
      paths,
    },
    instructions: state.instructions,
    hints: state.hints,
    rules: {
      allowCollision: state.allowCollision,
      maxSteps: state.maxSteps,
    },
    effects: {
      animations: state.animations,
      sounds: state.sounds,
      signalPulse: state.signalPulse,
    },
    executionMode: state.executionMode,
  };
};

export const levelConfigToEditorState = (config: LevelConfig): LevelEditorState => {
  const [gridWidth, gridHeight] = config.maze.gridSize;
  const grid: GridCell[][] = Array(gridHeight).fill(null).map((_, y) => 
    Array(gridWidth).fill(null).map((_, x) => ({ x, y, type: 'empty' as const }))
  );

  config.maze.paths.forEach(([x, y]) => {
    if (y >= 0 && y < gridHeight && x >= 0 && x < gridWidth) {
      grid[y][x].type = 'path';
    }
  });

  const [px, py] = config.initialState.player;
  if (py >= 0 && py < gridHeight && px >= 0 && px < gridWidth) {
    grid[py][px].type = 'player';
  }

  const [gx, gy] = config.initialState.goal;
  if (gy >= 0 && gy < gridHeight && gx >= 0 && gx < gridWidth) {
    grid[gy][gx].type = 'goal';
  }

  return {
    id: config.id,
    gameType: config.gameType,
    level: config.level,
    title: config.meta.title,
    description: config.meta.description,
    difficulty: config.meta.difficulty,
    estimatedTimeSec: config.meta.estimatedTimeSec,
    gridWidth,
    gridHeight,
    grid,
    playerPosition: config.initialState.player,
    playerDirection: config.initialState.direction,
    goalPosition: config.initialState.goal,
    supportedBlocks: config.supportedBlocks,
    maxBlocks: config.maxBlocks,
    maxSteps: config.rules.maxSteps,
    allowCollision: config.rules.allowCollision,
    instructions: config.instructions,
    hints: config.hints,
    animations: config.effects.animations,
    sounds: config.effects.sounds,
    signalPulse: config.effects.signalPulse,
    executionMode: config.executionMode ?? DEFAULT_EXECUTION_MODE,
  };
};
