/**
 * Test Utilities untuk Apollo Code Exercise
 * Helper functions dan factories untuk testing
 */

import { LevelConfig, Direction, Position } from '@/core/config/gameTypes';
import { PixelArtLevelConfig, PixelCell } from '@/core/config/pixelArtTypes';

export type TestPixelLevel = PixelArtLevelConfig & {
  availableColors: string[];
  targetPattern: PixelCell[];
  maxBlocks: number;
  rules: { maxSteps: number; allowUndoOnce: boolean };
};


/**
 * Factory: Create mock maze level config
 */
export function createMockMazeLevel(overrides?: Partial<LevelConfig>): LevelConfig {
  return {
    id: 'test-maze-1',
    gameType: 'GRID_MAZE',
    level: 1,
    meta: {
      title: 'Test Maze',
      description: 'Test maze level',
      difficulty: 'easy',
      estimatedTimeSec: 60,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right'],
    maxBlocks: 10,
    initialState: {
      player: [0, 0],
      direction: 'EAST' as Direction,
      goal: [3, 3],
    },
    maze: {
      gridSize: [4, 4],
      paths: [
        [0, 0], [1, 0], [2, 0], [3, 0],
        [3, 1], [3, 2], [3, 3],
      ],
    },
    instructions: ['Test maze'],
    hints: [],
    rules: {
      allowCollision: false,
      maxSteps: 20,
    },
    effects: {
      animations: true,
      sounds: false,
      signalPulse: false,
    },
    ...overrides,
  };
}

/**
 * Factory: Create mock pixel art level config
 */
export function createMockPixelArtLevel(
  overrides?: Partial<PixelArtLevelConfig>,
): TestPixelLevel {
  const base: PixelArtLevelConfig = {
    id: 'test-pixel-1',
    gameType: 'PIXEL_ART',
    level: 1,
    meta: {
      title: 'Test Pixel Art',
      description: 'Test pixel art level',
      difficulty: 'easy',
      estimatedTimeSec: 120,
    },
    supportedBlocks: ['set_color', 'fill_pixel', 'move_right', 'fill_row', 'fill_column'],
    canvas: {
      gridSize: [8, 8],
      availableColors: ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000'],
      defaultColor: '#FFFFFF',
      backgroundColor: '#000000',
      maxBlocks: 15,
    },
    initialCursor: { x: 0, y: 0 },
    target: {
      pixels: [
        { x: 0, y: 0, color: '#FF0000' },
        { x: 1, y: 0, color: '#FF0000' },
        { x: 0, y: 1, color: '#FF0000' },
        { x: 1, y: 1, color: '#FF0000' },
      ],
      tolerance: 0,
    },
    instructions: ['Test pixel art'],
    hints: [],
  };

  const merged: PixelArtLevelConfig = {
    ...base,
    ...overrides,
    canvas: {
      ...base.canvas,
      ...(overrides?.canvas ?? {}),
    },
    target: {
      ...base.target,
      ...(overrides?.target ?? {}),
    },
  };

  return {
    ...merged,
    availableColors: merged.canvas.availableColors,
    targetPattern: merged.target.pixels,
    maxBlocks: merged.canvas.maxBlocks,
    rules: { maxSteps: 30, allowUndoOnce: true },
  };
}

/**
 * Utility: Create position object
 */
export function createPosition(x: number, y: number): Position {
  return { x, y };
}

/**
 * Utility: Compare positions
 */
export function arePositionsEqual(pos1: Position, pos2: Position): boolean {
  return pos1.x === pos2.x && pos1.y === pos2.y;
}

/**
 * Utility: Check if position is in valid path
 */
export function isInValidPath(position: Position, validPaths: Position[]): boolean {
  return validPaths.some((p: Position) => arePositionsEqual(p, position));
}

/**
 * Utility: Simulate path from start to end
 */
export function simulatePath(
  start: Position,
  end: Position,
  validPaths: Position[],
): Position[] | null {
  const queue: [Position, Position[]][] = [[start, [start]]];
  const visited = new Set<string>();

  const posKey = (p: Position) => `${p.x},${p.y}`;
  visited.add(posKey(start));

  while (queue.length > 0) {
    const [current, path] = queue.shift()!;

    if (arePositionsEqual(current, end)) {
      return path;
    }

    const neighbors = [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 },
    ];

    for (const neighbor of neighbors) {
      const key = posKey(neighbor);
      if (!visited.has(key) && isInValidPath(neighbor, validPaths)) {
        visited.add(key);
        queue.push([neighbor, [...path, neighbor]]);
      }
    }
  }

  return null;
}

/**
 * Utility: Validate maze grid connectivity
 */
export function validateMazeConnectivity(paths: Position[]): boolean {
  if (paths.length === 0) return false;

  const visited = new Set<string>();
  const queue = [paths[0]];
  visited.add(`${paths[0].x},${paths[0].y}`);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const neighbors = [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 },
    ];

    for (const neighbor of neighbors) {
      const key = `${neighbor.x},${neighbor.y}`;
      if (
        !visited.has(key) &&
        paths.some((p: Position) => p.x === neighbor.x && p.y === neighbor.y)
      ) {
        visited.add(key);
        queue.push(neighbor);
      }
    }
  }

  return visited.size === paths.length;
}
