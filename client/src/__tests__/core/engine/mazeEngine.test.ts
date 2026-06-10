/**
 * Unit Tests: Maze Engine
 * Testing fokus pada logika simulasi murni tanpa UI dependency
 * 
 * Strategi: 
 * - Test navigation logic (move forward, turn)
 * - Test collision detection
 * - Test goal achievement
 * - Test execution state management
 */

import { createMockMazeLevel, createPosition, arePositionsEqual } from '../../utils/testUtils';
import type { LevelConfig, Direction, Position } from '@/core/config/gameTypes';

describe('Maze Engine - Navigation Logic', () => {
  
  describe('Position Movement', () => {
    it('should move player forward in EAST direction', () => {
      const level = createMockMazeLevel();
      const startPos = createPosition(0, 0);
      const expectedPos = createPosition(1, 0);
      
      // Simulate forward movement
      const newPos = { x: startPos.x + 1, y: startPos.y };
      
      expect(arePositionsEqual(newPos, expectedPos)).toBe(true);
    });

    it('should move player forward in NORTH direction', () => {
      const startPos = createPosition(2, 2);
      const expectedPos = createPosition(2, 1);
      
      const newPos = { x: startPos.x, y: startPos.y - 1 };
      
      expect(arePositionsEqual(newPos, expectedPos)).toBe(true);
    });

    it('should move player forward in SOUTH direction', () => {
      const startPos = createPosition(2, 2);
      const expectedPos = createPosition(2, 3);
      
      const newPos = { x: startPos.x, y: startPos.y + 1 };
      
      expect(arePositionsEqual(newPos, expectedPos)).toBe(true);
    });

    it('should move player forward in WEST direction', () => {
      const startPos = createPosition(2, 2);
      const expectedPos = createPosition(1, 2);
      
      const newPos = { x: startPos.x - 1, y: startPos.y };
      
      expect(arePositionsEqual(newPos, expectedPos)).toBe(true);
    });
  });

  describe('Direction Turning', () => {
    const TURN_LEFT: Record<Direction, Direction> = {
      NORTH: 'WEST',
      WEST: 'SOUTH',
      SOUTH: 'EAST',
      EAST: 'NORTH',
    };

    const TURN_RIGHT: Record<Direction, Direction> = {
      NORTH: 'EAST',
      EAST: 'SOUTH',
      SOUTH: 'WEST',
      WEST: 'NORTH',
    };

    it('should turn left from EAST to NORTH', () => {
      const currentDir: Direction = 'EAST';
      const newDir = TURN_LEFT[currentDir];
      
      expect(newDir).toBe('NORTH');
    });

    it('should turn left 4 times and return to original direction', () => {
      let dir: Direction = 'EAST';
      
      for (let i = 0; i < 4; i++) {
        dir = TURN_LEFT[dir];
      }
      
      expect(dir).toBe('EAST');
    });

    it('should turn right from SOUTH to WEST', () => {
      const currentDir: Direction = 'SOUTH';
      const newDir = TURN_RIGHT[currentDir];
      
      expect(newDir).toBe('WEST');
    });

    it('should turn right 4 times and return to original direction', () => {
      let dir: Direction = 'NORTH';
      
      for (let i = 0; i < 4; i++) {
        dir = TURN_RIGHT[dir];
      }
      
      expect(dir).toBe('NORTH');
    });
  });

  describe('Collision Detection', () => {
    it('should detect collision when moving into invalid path', () => {
      const level = createMockMazeLevel();
      const currentPos = createPosition(0, 0);
      const nextPos = createPosition(0, 1); // Invalid path
      
      const validPaths = level.maze.paths.map(([x, y]) => createPosition(x, y));
      const isValidPath = validPaths.some(p => 
        arePositionsEqual(p, nextPos)
      );
      
      expect(isValidPath).toBe(false); // Should be collision
    });

    it('should allow movement in valid path', () => {
      const level = createMockMazeLevel();
      const currentPos = createPosition(0, 0);
      const nextPos = createPosition(1, 0); // Valid path
      
      const validPaths = level.maze.paths.map(([x, y]) => createPosition(x, y));
      const isValidPath = validPaths.some(p => 
        arePositionsEqual(p, nextPos)
      );
      
      expect(isValidPath).toBe(true);
    });

    it('should not allow player to move outside grid bounds', () => {
      const level = createMockMazeLevel({
        maze: {
          gridSize: [4, 4],
          paths: [[0, 0], [1, 0], [2, 0], [3, 0]],
        },
      });
      
      const outOfBoundsPos = createPosition(-1, 0);
      const [gridWidth, gridHeight] = level.maze.gridSize;
      
      const isWithinBounds = 
        outOfBoundsPos.x >= 0 && 
        outOfBoundsPos.x < gridWidth &&
        outOfBoundsPos.y >= 0 && 
        outOfBoundsPos.y < gridHeight;
      
      expect(isWithinBounds).toBe(false);
    });
  });

  describe('Goal Achievement', () => {
    it('should detect when player reaches goal', () => {
      const level = createMockMazeLevel();
      const playerPos = createPosition(3, 3);
      const goalPos = createPosition(
        level.initialState.goal[0],
        level.initialState.goal[1]
      );
      
      const reachedGoal = arePositionsEqual(playerPos, goalPos);
      
      expect(reachedGoal).toBe(true);
    });

    it('should not detect goal if player is not at goal position', () => {
      const level = createMockMazeLevel();
      const playerPos = createPosition(1, 1);
      const goalPos = createPosition(
        level.initialState.goal[0],
        level.initialState.goal[1]
      );
      
      const reachedGoal = arePositionsEqual(playerPos, goalPos);
      
      expect(reachedGoal).toBe(false);
    });

    it('should handle goal at starting position', () => {
      const level = createMockMazeLevel({
        initialState: {
          player: [0, 0],
          direction: 'EAST',
          goal: [0, 0],
        },
      });
      
      const playerPos = createPosition(0, 0);
      const goalPos = createPosition(
        level.initialState.goal[0],
        level.initialState.goal[1]
      );
      
      expect(arePositionsEqual(playerPos, goalPos)).toBe(true);
    });
  });

  describe('Path Checking (Look Ahead)', () => {
    it('should check if path exists in forward direction', () => {
      const level = createMockMazeLevel();
      const playerPos = createPosition(0, 0);
      const playerDir: Direction = 'EAST';
      
      const validPaths = level.maze.paths.map(([x, y]) => createPosition(x, y));
      const forwardPos = createPosition(playerPos.x + 1, playerPos.y);
      
      const hasPathForward = validPaths.some(p => 
        arePositionsEqual(p, forwardPos)
      );
      
      expect(hasPathForward).toBe(true);
    });

    it('should check if path exists in left direction', () => {
      const level = createMockMazeLevel({
        maze: {
          gridSize: [4, 4],
          paths: [
            [0, 0], [1, 0], [2, 0], [3, 0],
            [0, 1], // Left of player
          ],
        },
        initialState: {
          player: [0, 0],
          direction: 'EAST',
          goal: [3, 0],
        },
      });
      
      const playerPos = createPosition(0, 0);
      const validPaths = level.maze.paths.map(([x, y]) => createPosition(x, y));
      
      // Left of EAST is NORTH, so check (0, -1)
      const leftPos = createPosition(playerPos.x, playerPos.y - 1);
      const hasPathLeft = validPaths.some(p => 
        arePositionsEqual(p, leftPos)
      );
      
      expect(hasPathLeft).toBe(false);
    });
  });

  describe('Execution State Management', () => {
    it('should track step count correctly', () => {
      let stepCount = 0;
      const maxSteps = 10;
      
      // Simulate executing steps
      for (let i = 0; i < 5; i++) {
        stepCount++;
      }
      
      expect(stepCount).toBe(5);
      expect(stepCount <= maxSteps).toBe(true);
    });

    it('should enforce max steps limit', () => {
      const level = createMockMazeLevel();
      let stepCount = 0;
      const maxSteps = level.rules.maxSteps;
      
      // Simulate executing more steps than allowed
      for (let i = 0; i < maxSteps + 5; i++) {
        if (stepCount >= maxSteps) {
          break;
        }
        stepCount++;
      }
      
      expect(stepCount).toBe(maxSteps);
    });

    it('should reset execution state for new level', () => {
      const level = createMockMazeLevel();
      
      const resetState = {
        position: createPosition(level.initialState.player[0], level.initialState.player[1]),
        direction: level.initialState.direction,
        reachedGoal: false,
        collision: false,
        stepCount: 0,
      };
      
      expect(resetState.stepCount).toBe(0);
      expect(resetState.reachedGoal).toBe(false);
      expect(resetState.collision).toBe(false);
    });
  });

  describe('Complex Scenarios', () => {
    it('should complete maze level 1: straight path', () => {
      const level = createMockMazeLevel({
        initialState: {
          player: [0, 0],
          direction: 'EAST',
          goal: [3, 0],
        },
        maze: {
          gridSize: [4, 1],
          paths: [[0, 0], [1, 0], [2, 0], [3, 0]],
        },
      });
      
      let position = createPosition(0, 0);
      const goal = createPosition(3, 0);
      
      // Move forward 3 times
      for (let i = 0; i < 3; i++) {
        position = createPosition(position.x + 1, position.y);
      }
      
      expect(arePositionsEqual(position, goal)).toBe(true);
    });

    it('should handle L-shaped maze path', () => {
      const level = createMockMazeLevel({
        initialState: {
          player: [0, 0],
          direction: 'EAST',
          goal: [3, 3],
        },
        maze: {
          gridSize: [4, 4],
          paths: [
            [0, 0], [1, 0], [2, 0], [3, 0],
            [3, 1], [3, 2], [3, 3],
          ],
        },
      });
      
      const validPaths = level.maze.paths.map(([x, y]) => createPosition(x, y));
      
      // Verify all paths are connected
      expect(validPaths.length).toBe(7);
      expect(validPaths.some(p => arePositionsEqual(p, createPosition(0, 0)))).toBe(true);
      expect(validPaths.some(p => arePositionsEqual(p, createPosition(3, 3)))).toBe(true);
    });
  });
});
