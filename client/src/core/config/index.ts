/**
 * Core Config - Export semua tipe dan konfigurasi
 * 
 * baseTypes = parameter global (GameType, Difficulty, EXP_REWARDS, dll)
 * gameTypes = parameter spesifik Maze
 * pixelArtTypes = parameter spesifik Pixel Art
 * adminTypes = tipe admin
 */
export * from './baseTypes';

// Re-export gameTypes tanpa duplikasi dari baseTypes
export type { 
  Direction, BlockType,
  MazeConfig,
  InitialState, LevelRules, LevelEffects, LevelConfig,
  InterpreterStepType, InterpreterStep, GameState,
  LevelStars, BlockDefinition
} from './gameTypes';

export * from './pixelArtTypes';
export * from './adminTypes';
