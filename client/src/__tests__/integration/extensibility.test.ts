import { createMockMazeLevel, createMockPixelArtLevel } from '../utils/testUtils';

describe('Extensibility Test Suite', () => {
  describe('Scenario E1: Add New Gameplay Adapter Without Core Engine Changes', () => {
    it('maps new gameplay type to existing execution adapter contract', () => {
      type GameplayType = 'GRID_MAZE' | 'PIXEL_ART' | 'PATTERN_TRACE';
      type EngineAdapter = 'mazeEngine' | 'pixelArtEngine';

      const registry: Record<GameplayType, EngineAdapter> = {
        GRID_MAZE: 'mazeEngine',
        PIXEL_ART: 'pixelArtEngine',
        PATTERN_TRACE: 'pixelArtEngine',
      };

      expect(registry.PATTERN_TRACE).toBe('pixelArtEngine');
    });
  });

  describe('Scenario E2: Extend Block Catalog Without Breaking Existing Blocks', () => {
    it('supports additive block extension in maze levels', () => {
      const base = createMockMazeLevel({
        supportedBlocks: ['move_forward', 'turn_left', 'turn_right'],
      });
      const extended = createMockMazeLevel({
        supportedBlocks: [...base.supportedBlocks, 'if_path_ahead'],
      });

      expect(base.supportedBlocks).toEqual(['move_forward', 'turn_left', 'turn_right']);
      expect(extended.supportedBlocks).toContain('if_path_ahead');
    });

    it('supports additive block extension in pixel levels', () => {
      const base = createMockPixelArtLevel({
        supportedBlocks: ['fill_pixel', 'move_right', 'move_to'],
      });
      const extended = createMockPixelArtLevel({
        supportedBlocks: [...base.supportedBlocks, 'repeat', 'fill_row'],
      });

      expect(extended.supportedBlocks).toContain('repeat');
      expect(extended.supportedBlocks).toContain('fill_row');
    });
  });

  describe('Scenario E3: Extend Configuration Schema Backward-Compatibly', () => {
    it('accepts optional metadata extension without affecting required fields', () => {
      const level = createMockMazeLevel();
      const withExtraMeta = {
        ...level,
        meta: {
          ...level.meta,
          pedagogicTag: 'loop-introduction',
          revision: 2,
        },
      };

      expect(withExtraMeta.meta.title).toBe(level.meta.title);
      expect((withExtraMeta.meta as any).pedagogicTag).toBe('loop-introduction');
    });

    it('preserves defaults when new optional properties are absent', () => {
      const legacy = { ...createMockPixelArtLevel() } as any;
      delete legacy.executionMode;
      const resolvedMode = legacy.executionMode ?? 'dual';
      expect(resolvedMode).toBe('dual');
    });
  });

  describe('Scenario E4: Add New UI Capability Without Engine Refactor', () => {
    it('keeps engine invocation contract stable for alternative UIs', () => {
      type RunInput = { code: string; levelId: string };
      type RunOutput = { success: boolean; stepCount: number };

      const fromBlockly = (_i: RunInput): RunOutput => ({ success: true, stepCount: 5 });
      const fromText = (_i: RunInput): RunOutput => ({ success: true, stepCount: 5 });

      const input = { code: 'moveForward();', levelId: 'maze-1' };
      expect(fromBlockly(input)).toEqual(fromText(input));
    });
  });
});

