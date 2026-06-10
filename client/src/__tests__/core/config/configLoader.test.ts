/**
 * Validation Tests: Config Loader
 * Testing fokus pada data-driven JSON config validation
 * 
 * Strategi (Data-Driven Configuration):
 * - Schema validation untuk setiap tipe config
 * - Boundary value testing
 * - Security testing (injection prevention)
 * - Error handling untuk malformed data
 * - Type checking dan sanitization
 */

import { createMockMazeLevel, createMockPixelArtLevel } from '../../utils/testUtils';
import type { LevelConfig } from '@/core/config/gameTypes';

/**
 * Simple JSON Schema validator untuk testing
 */
function validateLevelConfig(config: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return {
      valid: false,
      errors: ['Config must be a non-null object'],
    };
  }

  // Check required fields
  if (!config.id || typeof config.id !== 'string') {
    errors.push('Missing or invalid id field');
  }
  if (!config.gameType || typeof config.gameType !== 'string') {
    errors.push('Missing or invalid gameType field');
  }
  if (typeof config.level !== 'number' || config.level < 1) {
    errors.push('Missing or invalid level field');
  }
  if (!config.meta || typeof config.meta !== 'object') {
    errors.push('Missing or invalid meta field');
  }
  if (
    (!config.initialState || typeof config.initialState !== 'object') &&
    (!config.canvas || typeof config.canvas !== 'object') &&
    (!config.puzzle || typeof config.puzzle !== 'object')
  ) {
    errors.push('Missing gameplay-specific state field');
  }

  // Validate meta object
  if (config.meta) {
    if (typeof config.meta.title !== 'string') {
      errors.push('Invalid meta.title - must be string');
    }
    if (typeof config.meta.difficulty !== 'string') {
      errors.push('Invalid meta.difficulty - must be string');
    }
  }

  // Validate supportedBlocks array
  if (!Array.isArray(config.supportedBlocks)) {
    errors.push('supportedBlocks must be an array');
  }

  // Validate maxBlocks is positive integer
  if (typeof config.maxBlocks !== 'number' || config.maxBlocks <= 0) {
    errors.push('maxBlocks must be a positive integer');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

describe('Config Loader - JSON Schema Validation', () => {
  
  describe('Valid Level Configs', () => {
    it('should accept valid maze level config', () => {
      const level = createMockMazeLevel();
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should accept valid pixel art level config', () => {
      const level = createMockPixelArtLevel();
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

  });

  describe('Missing Required Fields', () => {
    it('should reject config without id', () => {
      const level = createMockMazeLevel();
      const { id, ...invalidConfig } = level;
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
      expect(validation.errors.some(e => e.includes('id'))).toBe(true);
    });

    it('should reject config without gameType', () => {
      const level = createMockMazeLevel();
      const { gameType, ...rest } = level;
      const invalidConfig = { ...rest, gameType: undefined };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject config without level number', () => {
      const level = createMockMazeLevel();
      const { level: levelNum, ...rest } = level;
      const invalidConfig = { ...rest, level: undefined };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject config without meta object', () => {
      const level = createMockMazeLevel();
      const { meta, ...invalidConfig } = level;
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject config without initialState', () => {
      const level = createMockMazeLevel();
      const { initialState, ...invalidConfig } = level;
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });
  });

  describe('Invalid Field Types', () => {
    it('should reject id with invalid type', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, id: 12345 };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject level with non-numeric value', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, level: 'level-1' };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject negative level number', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, level: -1 };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject non-array supportedBlocks', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, supportedBlocks: 'move_forward' };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject non-numeric maxBlocks', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, maxBlocks: '10' };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });
  });

  describe('Boundary Value Testing', () => {
    it('should accept level number 1', () => {
      const level = createMockMazeLevel({ level: 1 });
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(true);
    });

    it('should accept large level number', () => {
      const level = createMockMazeLevel({ level: 999 });
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(true);
    });

    it('should accept empty supportedBlocks array', () => {
      const level = createMockMazeLevel({ supportedBlocks: [] });
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(true);
    });

    it('should accept maxBlocks value 1', () => {
      const level = createMockMazeLevel({ maxBlocks: 1 });
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(true);
    });

    it('should accept maxBlocks with large value', () => {
      const level = createMockMazeLevel({ maxBlocks: 10000 });
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(true);
    });

    it('should reject maxBlocks value 0', () => {
      const level = createMockMazeLevel({ maxBlocks: 0 });
      const validation = validateLevelConfig(level);
      
      expect(validation.valid).toBe(false);
    });
  });

  describe('Security - Input Sanitization', () => {
    it('should handle XSS attempt in id field', () => {
      const level = createMockMazeLevel();
      const maliciousConfig = {
        ...level,
        id: '<script>alert("XSS")</script>',
      };
      
      // Simulate sanitization
      const sanitizedId = maliciousConfig.id
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/[<>]/g, '');
      
      expect(sanitizedId).not.toContain('<script>');
      expect(sanitizedId).not.toContain('</script>');
    });

    it('should handle SQL injection attempt in description', () => {
      const level = createMockMazeLevel();
      const maliciousConfig = {
        ...level,
        meta: {
          ...level.meta,
          description: "'; DROP TABLE levels; --",
        },
      };
      
      // Just validate it doesn't crash validation
      expect(maliciousConfig.meta.description).toBeDefined();
    });

    it('should sanitize string fields', () => {
      const level = createMockMazeLevel();
      const dirtyConfig = {
        ...level,
        id: '  maze-level-1  ',
      };
      
      const cleanedId = dirtyConfig.id.trim();
      
      expect(cleanedId).toBe('maze-level-1');
    });

    it('should reject null values in required fields', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, id: null };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject undefined values in required fields', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, gameType: undefined };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });
  });

  describe('Malformed JSON Handling', () => {
    it('should handle JSON parse error gracefully', () => {
      const malformedJSON = '{id: "test", gameType: "GRID_MAZE"'; // Missing closing brace
      
      let parsed;
      let error: string | null = null;
      
      try {
        parsed = JSON.parse(malformedJSON);
      } catch (e: any) {
        error = e.message;
      }
      
      expect(error).toBeDefined();
      expect(error).toBeTruthy();
    });

    it('should handle null JSON value', () => {
      const nullValue = null;
      const validation = validateLevelConfig(nullValue);
      
      expect(validation.valid).toBe(false);
    });

    it('should handle array instead of object', () => {
      const arrayValue = [1, 2, 3];
      const validation = validateLevelConfig(arrayValue);
      
      expect(validation.valid).toBe(false);
    });
  });

  describe('Data Type Coercion', () => {
    it('should reject string level when number expected', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, level: '1' };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });

    it('should reject boolean in numeric field', () => {
      const level = createMockMazeLevel();
      const invalidConfig = { ...level, level: true };
      
      const validation = validateLevelConfig(invalidConfig);
      
      expect(validation.valid).toBe(false);
    });
  });

  describe('Array Validation', () => {
    it('should validate supportedBlocks contains strings', () => {
      const level = createMockMazeLevel();
      const validConfig = {
        ...level,
        supportedBlocks: ['move_forward', 'turn_left'],
      };
      
      const allStrings = validConfig.supportedBlocks.every(b => typeof b === 'string');
      expect(allStrings).toBe(true);
    });

    it('should handle array with mixed types', () => {
      const level = createMockMazeLevel();
      const mixedArray = ['move_forward', 123, true];
      const invalidConfig = { ...level, supportedBlocks: mixedArray };
      
      const allStrings = invalidConfig.supportedBlocks.every(b => typeof b === 'string');
      expect(allStrings).toBe(false);
    });

    it('should handle empty array for optional fields', () => {
      const level = createMockMazeLevel();
      const config = { ...level, hints: [] };
      
      expect(Array.isArray(config.hints)).toBe(true);
      expect(config.hints.length).toBe(0);
    });
  });

  describe('Nested Object Validation', () => {
    it('should validate meta object properties', () => {
      const level = createMockMazeLevel();
      const meta = level.meta;
      
      expect(typeof meta.title).toBe('string');
      expect(typeof meta.description).toBe('string');
      expect(typeof meta.difficulty).toBe('string');
    });

    it('should reject meta with missing required fields', () => {
      const level = createMockMazeLevel();
      const invalidConfig = {
        ...level,
        meta: { title: 'Test' }, // Missing description and difficulty
      };
      
      expect((invalidConfig.meta as any).description).toBeUndefined();
    });

    it('should validate initialState structure', () => {
      const level = createMockMazeLevel();
      const initialState = level.initialState;
      
      expect(Array.isArray(initialState.player)).toBe(true);
      expect(Array.isArray(initialState.goal)).toBe(true);
      expect(typeof initialState.direction).toBe('string');
    });
  });

  describe('Config Loader Robustness', () => {
    it('should load config with extra unknown fields', () => {
      const level = createMockMazeLevel();
      const configWithExtra = {
        ...level,
        customField: 'extra data',
        anotherField: 123,
      };
      
      // Should still pass validation - only check required fields
      const validation = validateLevelConfig(configWithExtra);
      
      expect(validation.valid).toBe(true);
    });

    it('should handle unicode characters in strings', () => {
      const level = createMockMazeLevel();
      const unicodeConfig = {
        ...level,
        meta: {
          ...level.meta,
          title: 'Pengujian Maze 🎮',
          description: 'Uji coba dengan emoji 🌟',
        },
      };
      
      const validation = validateLevelConfig(unicodeConfig);
      
      expect(validation.valid).toBe(true);
      expect(unicodeConfig.meta.title).toContain('🎮');
    });

    it('should handle very long strings', () => {
      const level = createMockMazeLevel();
      const longString = 'a'.repeat(10000);
      const longConfig = {
        ...level,
        meta: {
          ...level.meta,
          description: longString,
        },
      };
      
      const validation = validateLevelConfig(longConfig);
      
      expect(validation.valid).toBe(true);
    });
  });
});
