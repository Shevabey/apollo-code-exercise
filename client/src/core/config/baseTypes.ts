/**
 * Base Types - Parameter global yang konsisten untuk semua gameplay
 * Layer: Core / Config
 * 
 * Setiap gameplay HARUS extend dari BaseScenarioConfig.
 * Parameter global: id, gameType, level, meta, instructions, hints
 * Parameter spesifik: didefinisikan per gameplay di file masing-masing
 */

// ==================== GLOBAL ENUMS ====================

export type GameType = 'GRID_MAZE' | 'PIXEL_ART';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type HintType = 'LOGIC' | 'STRUCTURE' | 'BLOCK' | 'GENERAL';

/**
 * ExecutionMode - Mode eksekusi yang diizinkan untuk level.
 * Diatur oleh admin/teacher saat membuat/mengedit level.
 * - 'block' : User hanya bisa pakai Blockly (visual). Tab Code disembunyikan.
 * - 'dual'  : User bisa lihat Blockly + Code (read-only auto-generate). DEFAULT.
 * - 'code'  : User hanya bisa menulis code manual. Tab Blocks disembunyikan.
 */
export type ExecutionMode = 'block' | 'dual' | 'code';

export const EXECUTION_MODE_LABELS: Record<ExecutionMode, { label: string; description: string; icon: string }> = {
  block: { label: 'Block', description: 'Hanya Blockly (visual)', icon: '🧩' },
  dual:  { label: 'Dual',  description: 'Blockly + Code (auto-generate)', icon: '🔁' },
  code:  { label: 'Code',  description: 'Hanya tulis kode manual', icon: '💻' },
};

export const DEFAULT_EXECUTION_MODE: ExecutionMode = 'dual';

// ==================== GLOBAL INTERFACES ====================

export interface Hint {
  type: HintType;
  message: string;
}

export interface LevelMeta {
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedTimeSec: number;
}

export interface Position {
  x: number;
  y: number;
}

// ==================== EXP SYSTEM ====================

export interface ExpReward {
  easy: 50;
  medium: 100;
  hard: 200;
}

export const EXP_REWARDS: ExpReward = {
  easy: 50,
  medium: 100,
  hard: 200,
};

// ==================== BASE SCENARIO CONFIG ====================

/**
 * BaseScenarioConfig - Kontrak dasar untuk SEMUA level config gameplay.
 * 
 * Setiap gameplay (Maze, Music, PixelArt, dll) HARUS memiliki field ini.
 * Field spesifik gameplay ditambahkan di interface turunannya.
 * 
 * @example
 * // Maze: extends BaseScenarioConfig + maze, supportedBlocks, initialState, rules, effects
 * // PixelArt: extends BaseScenarioConfig + canvas (PixelArtCanvasConfig)
 */
export interface BaseScenarioConfig {
  /** ID unik level, format: "{gameType}-level-{n}" */
  id: string;
  /** Tipe gameplay */
  gameType: GameType;
  /** Nomor urut level (1-based) */
  level: number;
  /** Metadata level */
  meta: LevelMeta;
  /** Instruksi langkah-langkah untuk pengguna */
  instructions: string[];
  /** Bantuan/hints bertingkat */
  hints: Hint[];
  /**
   * Mode eksekusi yang diizinkan teacher untuk user.
   * Optional untuk backward-compat — bila undefined dianggap 'dual'.
   */
  executionMode?: ExecutionMode;
}

/**
 * Alias semantik untuk level config lintas gameplay.
 * Gunakan nama ini untuk konteks data-level agar lebih konsisten.
 */
export type BaseLevelConfig = BaseScenarioConfig;

// ==================== PROGRESS TRACKING ====================

export interface LevelExp {
  exp: number;
  blocksUsed: number;
  hintsUsed: number;
  completed: boolean;
}

export interface LevelStars {
  stars: number;
  blocksUsed: number;
  hintsUsed: number;
}

export interface PlayerProgress {
  completedLevels: { [gameType: string]: number[] };
  currentLevel: { [gameType: string]: number };
  hintsUsed: { [levelId: string]: number };
  levelStars: { [levelId: string]: LevelStars };
  levelExp: { [levelId: string]: LevelExp };
  totalExp: number;
}

// ==================== GAME TYPE REGISTRY ====================

export interface GameTypeInfo {
  id: GameType;
  name: string;
  description: string;
  icon: string;
  color: string;
  route: string;
  adminRoute: string;
  available: boolean;
}

/**
 * Registry semua gameplay yang tersedia.
 * Gunakan ini untuk render daftar game, routing, dll.
 */
export const GAME_REGISTRY: GameTypeInfo[] = [
  {
    id: 'GRID_MAZE',
    name: 'Maze Runner',
    description: 'Navigasi labirin menggunakan blok gerakan dan logika pemrograman.',
    icon: '🧭',
    color: 'from-blue-500 to-blue-600',
    route: '/games/maze_grid',
    adminRoute: '/admin/maze_grid/editor',
    available: true,
  },
  {
    id: 'PIXEL_ART',
    name: 'Pixel Art',
    description: 'Gambar pixel art dengan blok pemrograman pada kanvas grid.',
    icon: '🎨',
    color: 'from-pink-500 to-orange-500',
    route: '/games/pixel_art',
    adminRoute: '/admin/pixel_art/editor',
    available: true,
  },
];
