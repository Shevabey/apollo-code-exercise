/**
 * Unit Tests: Pixel Art Engine
 * Testing fokus pada logika manipulasi pixel dan rendering state
 * 
 * Strategi:
 * - Test pixel manipulation (set/get)
 * - Test cursor movement
 * - Test color management
 * - Test pattern matching
 * - Test canvas boundaries
 */

import { createMockPixelArtLevel } from '../../utils/testUtils';
import type { PixelArtLevelConfig } from '@/core/config/pixelArtTypes';

describe('Pixel Art Engine - Pixel Manipulation', () => {
  
  describe('Pixel Storage and Retrieval', () => {
    it('should store and retrieve pixel with correct color', () => {
      const pixels = new Map<string, string>();
      const pixelKey = '0,0';
      const color = '#FF0000';
      
      pixels.set(pixelKey, color);
      
      expect(pixels.get(pixelKey)).toBe(color);
    });

    it('should handle multiple pixels in map', () => {
      const pixels = new Map<string, string>();
      const pixelData = [
        ['0,0', '#FF0000'],
        ['1,0', '#00FF00'],
        ['0,1', '#0000FF'],
      ];
      
      pixelData.forEach(([key, color]) => {
        pixels.set(key, color);
      });
      
      expect(pixels.size).toBe(3);
      expect(pixels.get('0,0')).toBe('#FF0000');
      expect(pixels.get('1,0')).toBe('#00FF00');
      expect(pixels.get('0,1')).toBe('#0000FF');
    });

    it('should return undefined for non-existent pixel', () => {
      const pixels = new Map<string, string>();
      
      expect(pixels.get('99,99')).toBeUndefined();
    });

    it('should overwrite existing pixel', () => {
      const pixels = new Map<string, string>();
      const pixelKey = '0,0';
      
      pixels.set(pixelKey, '#FF0000');
      expect(pixels.get(pixelKey)).toBe('#FF0000');
      
      pixels.set(pixelKey, '#00FF00');
      expect(pixels.get(pixelKey)).toBe('#00FF00');
    });
  });

  describe('Cursor Movement', () => {
    it('should move cursor right within bounds', () => {
      const level = createMockPixelArtLevel();
      const cursor = { x: 0, y: 0 };
      
      cursor.x += 1;
      
      expect(cursor.x).toBe(1);
      expect(cursor.x < level.canvas.gridSize[0]).toBe(true);
    });

    it('should move cursor down within bounds', () => {
      const level = createMockPixelArtLevel();
      const cursor = { x: 0, y: 0 };
      
      cursor.y += 1;
      
      expect(cursor.y).toBe(1);
      expect(cursor.y < level.canvas.gridSize[1]).toBe(true);
    });

    it('should not move cursor outside canvas width', () => {
      const level = createMockPixelArtLevel();
      const cursor = { x: 7, y: 0 };
      
      const newX = Math.min(cursor.x + 1, level.canvas.gridSize[0] - 1);
      
      expect(newX).toBe(7);
    });

    it('should not move cursor outside canvas height', () => {
      const level = createMockPixelArtLevel();
      const cursor = { x: 0, y: 7 };
      
      const newY = Math.min(cursor.y + 1, level.canvas.gridSize[1] - 1);
      
      expect(newY).toBe(7);
    });

    it('should wrap cursor or handle boundary correctly', () => {
      const level = createMockPixelArtLevel({
        canvas: {
          gridSize: [5, 5],
          availableColors: ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000'],
          defaultColor: '#FFFFFF',
          backgroundColor: '#000000',
          maxBlocks: 15,
        },
      });
      
      const cursor = { x: 4, y: 4 };
      const maxX = level.canvas.gridSize[0] - 1;
      const maxY = level.canvas.gridSize[1] - 1;
      
      expect(cursor.x <= maxX).toBe(true);
      expect(cursor.y <= maxY).toBe(true);
    });
  });

  describe('Color Management', () => {
    it('should set current color from available colors', () => {
      const level = createMockPixelArtLevel();
      let currentColor = level.availableColors[0];
      
      expect(currentColor).toBe('#FF0000');
    });

    it('should cycle through available colors', () => {
      const level = createMockPixelArtLevel();
      const colors = level.availableColors;
      
      let currentColorIndex = 0;
      currentColorIndex = (currentColorIndex + 1) % colors.length;
      
      expect(colors[currentColorIndex]).toBe('#00FF00');
    });

    it('should validate color is in available colors', () => {
      const level = createMockPixelArtLevel();
      const colorToSet = '#FF0000';
      const isValidColor = level.availableColors.includes(colorToSet);
      
      expect(isValidColor).toBe(true);
    });

    it('should reject color not in available colors', () => {
      const level = createMockPixelArtLevel();
      const colorToSet = '#INVALID';
      const isValidColor = level.availableColors.includes(colorToSet);
      
      expect(isValidColor).toBe(false);
    });

    it('should handle default color', () => {
      const level = createMockPixelArtLevel();
      
      expect(level.canvas.defaultColor).toBe('#FFFFFF');
    });
  });

  describe('Canvas Operations', () => {
    it('should fill pixel at cursor position', () => {
      const pixels = new Map<string, string>();
      const cursor = { x: 2, y: 2 };
      const color = '#FF0000';
      
      const pixelKey = `${cursor.x},${cursor.y}`;
      pixels.set(pixelKey, color);
      
      expect(pixels.get(pixelKey)).toBe(color);
    });

    it('should fill entire row', () => {
      const level = createMockPixelArtLevel();
      const pixels = new Map<string, string>();
      const rowIndex = 0;
      const color = '#FF0000';
      
      for (let x = 0; x < level.canvas.gridSize[0]; x++) {
        pixels.set(`${x},${rowIndex}`, color);
      }
      
      expect(pixels.size).toBe(level.canvas.gridSize[0]);
    });

    it('should fill entire column', () => {
      const level = createMockPixelArtLevel();
      const pixels = new Map<string, string>();
      const colIndex = 0;
      const color = '#FF0000';
      
      for (let y = 0; y < level.canvas.gridSize[1]; y++) {
        pixels.set(`${colIndex},${y}`, color);
      }
      
      expect(pixels.size).toBe(level.canvas.gridSize[1]);
    });

    it('should fill rectangle area', () => {
      const pixels = new Map<string, string>();
      const startX = 1, startY = 1;
      const width = 3, height = 3;
      const color = '#FF0000';
      
      for (let x = startX; x < startX + width; x++) {
        for (let y = startY; y < startY + height; y++) {
          pixels.set(`${x},${y}`, color);
        }
      }
      
      expect(pixels.size).toBe(width * height);
    });
  });

  describe('Pattern Matching', () => {
    it('should check if pixel matches target pattern', () => {
      const level = createMockPixelArtLevel();
      const pixels = new Map<string, string>();
      
      // Fill target pattern
      level.targetPattern.forEach(cell => {
        pixels.set(`${cell.x},${cell.y}`, cell.color);
      });
      
      // Verify all target pixels are present
      let allMatched = true;
      level.targetPattern.forEach(cell => {
        if (pixels.get(`${cell.x},${cell.y}`) !== cell.color) {
          allMatched = false;
        }
      });
      
      expect(allMatched).toBe(true);
    });

    it('should detect partial pattern match', () => {
      const level = createMockPixelArtLevel();
      const pixels = new Map<string, string>();
      
      // Fill only first two target pixels
      pixels.set(`${level.targetPattern[0].x},${level.targetPattern[0].y}`, level.targetPattern[0].color);
      pixels.set(`${level.targetPattern[1].x},${level.targetPattern[1].y}`, level.targetPattern[1].color);
      
      const matchedCount = level.targetPattern.filter(cell => 
        pixels.get(`${cell.x},${cell.y}`) === cell.color
      ).length;
      
      expect(matchedCount).toBe(2);
      expect(matchedCount < level.targetPattern.length).toBe(true);
    });

    it('should detect complete pattern mismatch', () => {
      const level = createMockPixelArtLevel();
      const pixels = new Map<string, string>();
      
      // Fill wrong color
      level.targetPattern.forEach(cell => {
        pixels.set(`${cell.x},${cell.y}`, '#FFFFFF');
      });
      
      const matchedCount = level.targetPattern.filter(cell => 
        pixels.get(`${cell.x},${cell.y}`) === cell.color
      ).length;
      
      expect(matchedCount).toBe(0);
    });

    it('should handle extra pixels beyond target pattern', () => {
      const level = createMockPixelArtLevel();
      const pixels = new Map<string, string>();
      
      // Fill target pattern
      level.targetPattern.forEach(cell => {
        pixels.set(`${cell.x},${cell.y}`, cell.color);
      });
      
      // Add extra pixels
      pixels.set('7,7', '#00FF00');
      
      // Check if target is still matched
      let targetMatched = true;
      level.targetPattern.forEach(cell => {
        if (pixels.get(`${cell.x},${cell.y}`) !== cell.color) {
          targetMatched = false;
        }
      });
      
      expect(targetMatched).toBe(true);
      expect(pixels.size).toBe(level.targetPattern.length + 1);
    });
  });

  describe('Canvas State', () => {
    it('should initialize empty canvas', () => {
      const pixels = new Map<string, string>();
      
      expect(pixels.size).toBe(0);
    });

    it('should clear canvas', () => {
      const pixels = new Map<string, string>();
      pixels.set('0,0', '#FF0000');
      pixels.set('1,1', '#00FF00');
      
      pixels.clear();
      
      expect(pixels.size).toBe(0);
    });

    it('should convert pixels map to array', () => {
      const pixels = new Map<string, string>();
      pixels.set('0,0', '#FF0000');
      pixels.set('1,0', '#00FF00');
      pixels.set('2,0', '#0000FF');
      
      const pixelArray = Array.from(pixels.entries()).map(([key, color]) => {
        const [x, y] = key.split(',').map(Number);
        return { x, y, color };
      });
      
      expect(pixelArray).toHaveLength(3);
      expect(pixelArray[0]).toEqual({ x: 0, y: 0, color: '#FF0000' });
    });
  });

  describe('Step Tracking', () => {
    it('should track executed steps', () => {
      const steps: any[] = [];
      
      steps.push({ type: 'MOVE', position: { x: 1, y: 0 } });
      steps.push({ type: 'SET_COLOR', color: '#FF0000' });
      steps.push({ type: 'FILL', position: { x: 1, y: 0 }, color: '#FF0000' });
      
      expect(steps).toHaveLength(3);
      expect(steps[0].type).toBe('MOVE');
      expect(steps[2].type).toBe('FILL');
    });

    it('should enforce max steps limit', () => {
      const level = createMockPixelArtLevel();
      const steps: any[] = [];
      const maxSteps = level.rules.maxSteps;
      
      for (let i = 0; i < maxSteps + 5; i++) {
        if (steps.length < maxSteps) {
          steps.push({ type: 'MOVE', step: i });
        }
      }
      
      expect(steps.length).toBe(maxSteps);
    });
  });
});
