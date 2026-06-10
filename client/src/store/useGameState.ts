/**
 * Game State Store - State management untuk game state
 * Layer: Store
 */

import { useState, useCallback, useRef } from 'react';
import { GameState, Direction, Position, LevelConfig, InterpreterStep } from '@/core/config/gameTypes';

const DIRECTION_DELTAS: Record<Direction, { dx: number; dy: number }> = {
  NORTH: { dx: 0, dy: -1 },
  EAST: { dx: 1, dy: 0 },
  SOUTH: { dx: 0, dy: 1 },
  WEST: { dx: -1, dy: 0 },
};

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

export function useGameState(level: LevelConfig) {
  const [gameState, setGameState] = useState<GameState>(() => ({
    playerPosition: {
      x: level.initialState.player[0],
      y: level.initialState.player[1],
    },
    playerDirection: level.initialState.direction,
    isRunning: false,
    isPaused: false,
    currentStep: 0,
    steps: [],
    hasWon: false,
    hasLost: false,
    collisionCount: 0,
  }));

  const animationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pathSet = useRef(new Set(level.maze.paths.map(([x, y]) => `${x},${y}`)));

  const isValidPath = useCallback((x: number, y: number): boolean => {
    return pathSet.current.has(`${x},${y}`);
  }, []);

  const getForwardPosition = useCallback((pos: Position, dir: Direction): Position => {
    const delta = DIRECTION_DELTAS[dir];
    return { x: pos.x + delta.dx, y: pos.y + delta.dy };
  }, []);

  const checkPathInDirection = useCallback((
    pos: Position,
    playerDir: Direction,
    checkDir: 'FORWARD' | 'LEFT' | 'RIGHT'
  ): boolean => {
    let targetDir = playerDir;
    if (checkDir === 'LEFT') targetDir = TURN_LEFT[playerDir];
    if (checkDir === 'RIGHT') targetDir = TURN_RIGHT[playerDir];
    
    const targetPos = getForwardPosition(pos, targetDir);
    return isValidPath(targetPos.x, targetPos.y);
  }, [getForwardPosition, isValidPath]);

  const isAtGoal = useCallback((pos: Position): boolean => {
    return pos.x === level.initialState.goal[0] && pos.y === level.initialState.goal[1];
  }, [level.initialState.goal]);

  const _executeStep = useCallback((_step: InterpreterStep): Partial<GameState> | null => {
    return null;
  }, []);

  const moveForward = useCallback((): { success: boolean; newPos: Position } => {
    const newPos = getForwardPosition(gameState.playerPosition, gameState.playerDirection);
    const success = isValidPath(newPos.x, newPos.y);
    
    if (success) {
      setGameState(prev => ({
        ...prev,
        playerPosition: newPos,
        hasWon: isAtGoal(newPos),
      }));
    } else {
      setGameState(prev => ({
        ...prev,
        collisionCount: prev.collisionCount + 1,
        hasLost: !level.rules.allowCollision,
      }));
    }
    
    return { success, newPos: success ? newPos : gameState.playerPosition };
  }, [gameState.playerPosition, gameState.playerDirection, getForwardPosition, isValidPath, isAtGoal, level.rules.allowCollision]);

  const turnLeft = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      playerDirection: TURN_LEFT[prev.playerDirection],
    }));
  }, []);

  const turnRight = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      playerDirection: TURN_RIGHT[prev.playerDirection],
    }));
  }, []);

  const reset = useCallback(() => {
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
    setGameState({
      playerPosition: {
        x: level.initialState.player[0],
        y: level.initialState.player[1],
      },
      playerDirection: level.initialState.direction,
      isRunning: false,
      isPaused: false,
      currentStep: 0,
      steps: [],
      hasWon: false,
      hasLost: false,
      collisionCount: 0,
    });
  }, [level.initialState]);

  const start = useCallback(() => {
    setGameState(prev => ({ ...prev, isRunning: true, isPaused: false }));
  }, []);

  const pause = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: true }));
  }, []);

  const resume = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: false }));
  }, []);

  return {
    gameState,
    setGameState,
    moveForward,
    turnLeft,
    turnRight,
    checkPathInDirection,
    isAtGoal,
    reset,
    start,
    pause,
    resume,
    isValidPath,
  };
}
