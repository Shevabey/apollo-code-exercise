import { executeMazeCode } from '@/core/engine/mazeEngine';
import { executePixelArtCode } from '@/core/engine/pixelArtEngine';
import { createMockMazeLevel, createMockPixelArtLevel } from '../../utils/testUtils';

describe('Code Execution - Maze & Pixel', () => {
  it('maze: execute repeat + turn + move and reach goal', async () => {
    const level = createMockMazeLevel({
      initialState: { player: [0, 0], direction: 'EAST', goal: [2, 1] },
      maze: { gridSize: [3, 2], paths: [[0,0],[1,0],[2,0],[2,1]] },
      rules: { allowCollision: false, maxSteps: 20 },
    });

    const code = `repeat(2) {\n  moveForward();\n}\nturnRight();\nmoveForward();`;
    const steps: string[] = [];

    const result = await executeMazeCode(code, level, async (step) => {
      steps.push(step.type);
    }, 0);

    expect(result.success).toBe(true);
    expect(result.stepCount).toBe(4);
    expect(steps).toContain('goal');
  });

  it('maze: condition check does not increment step count', async () => {
    const level = createMockMazeLevel({
      initialState: { player: [0, 0], direction: 'EAST', goal: [1, 0] },
      maze: { gridSize: [2, 1], paths: [[0,0],[1,0]] },
    });

    const code = `if (isPathAhead()) {\n  moveForward();\n}`;
    const result = await executeMazeCode(code, level, async () => {}, 0);

    expect(result.success).toBe(true);
    expect(result.stepCount).toBe(1);
  });

  it('pixel: execute REPEAT to draw two red pixels', () => {
    const level = createMockPixelArtLevel({
      target: {
        pixels: [
          { x: 0, y: 0, color: '#FF0000' },
          { x: 1, y: 0, color: '#FF0000' },
        ],
        tolerance: 1,
      },
    });

    const code = `SET_COLOR #FF0000\nREPEAT 2\nFILL_PIXEL\nMOVE_RIGHT\nEND_REPEAT`;
    const { state, steps } = executePixelArtCode(code, level);

    expect(state.pixels.get('0,0')).toBe('#FF0000');
    expect(state.pixels.get('1,0')).toBe('#FF0000');
    expect(state.hasWon).toBe(true);
    expect(steps.length).toBeGreaterThanOrEqual(4);
  });
});
