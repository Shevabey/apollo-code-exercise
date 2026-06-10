/**
 * Pixel Art Engine - Logika simulasi interpreter untuk Pixel Art
 * Layer: Core / Engine
 */

import { PixelArtLevelConfig, PixelCell, PixelColor } from '@/core/config/pixelArtTypes';
import { Position } from '@/core/config/baseTypes';

export interface PixelArtState {
  cursor: Position;
  currentColor: PixelColor;
  pixels: Map<string, PixelColor>;
  steps: PixelArtStep[];
  isRunning: boolean;
  hasWon: boolean;
  hasLost: boolean;
}

export interface PixelArtStep {
  type: 'MOVE' | 'FILL' | 'SET_COLOR' | 'FILL_ROW' | 'FILL_COLUMN' | 'FILL_RECT';
  position?: Position;
  color?: PixelColor;
  detail?: string;
}

function pixelKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function createInitialState(level: PixelArtLevelConfig): PixelArtState {
  return {
    cursor: { ...level.initialCursor },
    currentColor: level.canvas.defaultColor,
    pixels: new Map(),
    steps: [],
    isRunning: false,
    hasWon: false,
    hasLost: false,
  };
}

export function pixelsToArray(pixels: Map<string, PixelColor>): PixelCell[] {
  const result: PixelCell[] = [];
  pixels.forEach((color, key) => {
    const [x, y] = key.split(',').map(Number);
    result.push({ x, y, color });
  });
  return result;
}

export function comparePixelArt(
  playerPixels: Map<string, PixelColor>,
  target: PixelCell[],
  tolerance: number
): { score: number; correct: number; total: number; passed: boolean } {
  const total = target.length;
  let correct = 0;

  for (const t of target) {
    const key = pixelKey(t.x, t.y);
    const playerColor = playerPixels.get(key);
    if (playerColor && playerColor.toUpperCase() === t.color.toUpperCase()) {
      correct++;
    }
  }

  const score = total > 0 ? correct / total : 0;
  return {
    score: Math.round(score * 100),
    correct,
    total,
    passed: score >= tolerance,
  };
}

/**
 * Interpret pseudocode menjadi steps dan execute pada state
 */
export function executePixelArtCode(
  pseudocode: string,
  level: PixelArtLevelConfig
): { state: PixelArtState; steps: PixelArtStep[] } {
  const state = createInitialState(level);
  const [cols, rows] = level.canvas.gridSize;
  const steps: PixelArtStep[] = [];

  const lines = pseudocode.split('\n').filter(l => l.trim());

  function clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
  }

  function processLine(line: string) {
    const trimmed = line.trim();

    if (trimmed.startsWith('SET_COLOR')) {
      const match = trimmed.match(/SET_COLOR\s+(.+)/);
      if (match) {
        state.currentColor = match[1].trim();
        steps.push({ type: 'SET_COLOR', color: state.currentColor });
      }
    } else if (trimmed.startsWith('MOVE_TO')) {
      const match = trimmed.match(/MOVE_TO\s+(\d+)\s+(\d+)/);
      if (match) {
        state.cursor = { 
          x: clamp(parseInt(match[1]), 0, cols - 1), 
          y: clamp(parseInt(match[2]), 0, rows - 1) 
        };
        steps.push({ type: 'MOVE', position: { ...state.cursor } });
      }
    } else if (trimmed === 'MOVE_RIGHT') {
      state.cursor.x = clamp(state.cursor.x + 1, 0, cols - 1);
      steps.push({ type: 'MOVE', position: { ...state.cursor } });
    } else if (trimmed === 'MOVE_LEFT') {
      state.cursor.x = clamp(state.cursor.x - 1, 0, cols - 1);
      steps.push({ type: 'MOVE', position: { ...state.cursor } });
    } else if (trimmed === 'MOVE_UP') {
      state.cursor.y = clamp(state.cursor.y - 1, 0, rows - 1);
      steps.push({ type: 'MOVE', position: { ...state.cursor } });
    } else if (trimmed === 'MOVE_DOWN') {
      state.cursor.y = clamp(state.cursor.y + 1, 0, rows - 1);
      steps.push({ type: 'MOVE', position: { ...state.cursor } });
    } else if (trimmed === 'FILL_PIXEL') {
      const key = pixelKey(state.cursor.x, state.cursor.y);
      state.pixels.set(key, state.currentColor);
      steps.push({ type: 'FILL', position: { ...state.cursor }, color: state.currentColor });
    } else if (trimmed === 'FILL_ROW') {
      for (let x = 0; x < cols; x++) {
        state.pixels.set(pixelKey(x, state.cursor.y), state.currentColor);
      }
      steps.push({ type: 'FILL_ROW', position: { ...state.cursor }, color: state.currentColor });
    } else if (trimmed === 'FILL_COLUMN') {
      for (let y = 0; y < rows; y++) {
        state.pixels.set(pixelKey(state.cursor.x, y), state.currentColor);
      }
      steps.push({ type: 'FILL_COLUMN', position: { ...state.cursor }, color: state.currentColor });
    } else if (trimmed.startsWith('FILL_RECT')) {
      const match = trimmed.match(/FILL_RECT\s+(\d+)\s+(\d+)/);
      if (match) {
        const w = parseInt(match[1]);
        const h = parseInt(match[2]);
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const px = clamp(state.cursor.x + dx, 0, cols - 1);
            const py = clamp(state.cursor.y + dy, 0, rows - 1);
            state.pixels.set(pixelKey(px, py), state.currentColor);
          }
        }
        steps.push({ type: 'FILL_RECT', position: { ...state.cursor }, color: state.currentColor, detail: `${w}x${h}` });
      }
    }
  }

  // Simple interpreter with REPEAT support
  
  const maxIterations = 500;
  let totalOps = 0;

  function processLines(lineList: string[]) {
    let idx = 0;
    while (idx < lineList.length && totalOps < maxIterations) {
      const line = lineList[idx].trim();

      if (line.startsWith('REPEAT')) {
        const match = line.match(/REPEAT\s+(\d+)/);
        const count = match ? parseInt(match[1]) : 1;
        // Collect inner lines until END_REPEAT
        const innerLines: string[] = [];
        let depth = 1;
        idx++;
        while (idx < lineList.length && depth > 0) {
          if (lineList[idx].trim().startsWith('REPEAT')) depth++;
          if (lineList[idx].trim() === 'END_REPEAT') depth--;
          if (depth > 0) innerLines.push(lineList[idx]);
          idx++;
        }
        for (let r = 0; r < count && totalOps < maxIterations; r++) {
          processLines(innerLines);
        }
      } else if (line === 'END_REPEAT') {
        idx++;
      } else {
        processLine(line);
        totalOps++;
        idx++;
      }
    }
  }

  processLines(lines);

  // Check result
  const result = comparePixelArt(state.pixels, level.target.pixels, level.target.tolerance);
  state.hasWon = result.passed;
  state.steps = steps;

  return { state, steps };
}
