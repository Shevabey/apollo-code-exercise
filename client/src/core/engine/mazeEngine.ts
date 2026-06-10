/**
 * Maze Engine - Simulation Engine untuk gameplay Maze Runner
 * Layer: Core / Engine
 * 
 * Bertanggung jawab untuk:
 * - Eksekusi blok Blockly secara step-by-step
 * - Validasi jalur dan posisi pemain
 * - Manajemen state eksekusi (posisi, arah, kolisi, goal)
 */

import { useRef, useCallback, useState } from 'react';
import * as Blockly from 'blockly';
import { LevelConfig, Direction, Position } from '@/core/config/gameTypes';

export interface ExecutionState {
  position: Position;
  direction: Direction;
  reachedGoal: boolean;
  collision: boolean;
  stepCount: number;
}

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

export type ExecutionStep = {
  type: 'move' | 'turn_left' | 'turn_right' | 'check_path' | 'collision' | 'goal';
  direction?: 'FORWARD' | 'LEFT' | 'RIGHT';
  result?: boolean;
  newPosition?: Position;
  newDirection?: Direction;
};

function isActionBlockType(type: string): boolean {
  return type === 'move_forward' || type === 'turn_left' || type === 'turn_right';
}

/**
 * Hook untuk menjalankan simulasi maze
 * Menerima konfigurasi level dan mengeksekusi blok Blockly
 */
export function useMazeEngine(level: LevelConfig) {
  const [isExecuting, setIsExecuting] = useState(false);
  const abortRef = useRef(false);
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

  const executeBlocks = useCallback(async (
    workspace: Blockly.WorkspaceSvg,
    onStep: (step: ExecutionStep, state: ExecutionState) => Promise<void>,
    animationDelay: number = 400
  ): Promise<{ success: boolean; stepCount: number }> => {
    abortRef.current = false;
    setIsExecuting(true);

    const state: ExecutionState = {
      position: { x: level.initialState.player[0], y: level.initialState.player[1] },
      direction: level.initialState.direction,
      reachedGoal: false,
      collision: false,
      stepCount: 0,
    };

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    const executeBlock = async (block: Blockly.Block | null): Promise<void> => {
      if (!block || abortRef.current || state.reachedGoal || state.collision) return;
      if (state.stepCount > level.rules.maxSteps) {
        state.collision = true;
        return;
      }

      if (isActionBlockType(block.type)) {
        state.stepCount++;
      }

      switch (block.type) {
        case 'move_forward': {
          const newPos = getForwardPosition(state.position, state.direction);
          if (isValidPath(newPos.x, newPos.y)) {
            state.position = newPos;
            state.reachedGoal = isAtGoal(newPos);
            await onStep({ type: 'move', newPosition: newPos, newDirection: state.direction }, state);
            if (state.reachedGoal) {
              await onStep({ type: 'goal' }, state);
            }
          } else {
            state.collision = true;
            await onStep({ type: 'collision' }, state);
          }
          await delay(animationDelay);
          break;
        }

        case 'turn_left': {
          state.direction = TURN_LEFT[state.direction];
          await onStep({ type: 'turn_left', newDirection: state.direction }, state);
          await delay(animationDelay * 0.6);
          break;
        }

        case 'turn_right': {
          state.direction = TURN_RIGHT[state.direction];
          await onStep({ type: 'turn_right', newDirection: state.direction }, state);
          await delay(animationDelay * 0.6);
          break;
        }

        case 'repeat': {
          const times = block.getFieldValue('TIMES');
          const innerBlock = block.getInputTargetBlock('DO');
          for (let i = 0; i < times && !state.reachedGoal && !state.collision && !abortRef.current; i++) {
            await executeBlock(innerBlock);
          }
          break;
        }

        case 'repeat_until': {
          const innerBlock = block.getInputTargetBlock('DO');
          while (!state.reachedGoal && !state.collision && !abortRef.current && state.stepCount <= level.rules.maxSteps) {
            await executeBlock(innerBlock);
          }
          break;
        }

        case 'if_path_ahead':
        case 'if_path_left':
        case 'if_path_right': {
          const direction = block.type === 'if_path_ahead' ? 'FORWARD' 
            : block.type === 'if_path_left' ? 'LEFT' : 'RIGHT';
          const hasPath = checkPathInDirection(state.position, state.direction, direction);
          
          await onStep({ type: 'check_path', direction, result: hasPath }, state);
          await delay(animationDelay * 0.8);
          
          if (hasPath) {
            await executeBlock(block.getInputTargetBlock('DO'));
          }
          break;
        }

        case 'if_path_ahead_else':
        case 'if_path_left_else':
        case 'if_path_right_else': {
          const dir = block.type === 'if_path_ahead_else' ? 'FORWARD'
            : block.type === 'if_path_left_else' ? 'LEFT' : 'RIGHT';
          const hasPath = checkPathInDirection(state.position, state.direction, dir);
          
          await onStep({ type: 'check_path', direction: dir, result: hasPath }, state);
          await delay(animationDelay * 0.8);
          
          if (hasPath) {
            await executeBlock(block.getInputTargetBlock('DO'));
          } else {
            await executeBlock(block.getInputTargetBlock('ELSE'));
          }
          break;
        }
      }

      await executeBlock(block.getNextBlock());
    };

    const topBlocks = workspace.getTopBlocks(true);
    for (const block of topBlocks) {
      if (state.reachedGoal || state.collision || abortRef.current) break;
      await executeBlock(block);
    }

    setIsExecuting(false);
    return { success: state.reachedGoal, stepCount: state.stepCount };
  }, [level, getForwardPosition, isValidPath, isAtGoal, checkPathInDirection]);

  const abort = useCallback(() => {
    abortRef.current = true;
  }, []);

  return {
    executeBlocks,
    abort,
    isExecuting,
  };
}

/**
 * Parse maze code string into executable blocks
 */
export function parseMazeCode(code: string): Blockly.Block[] {
  const lines = code.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('//'));
  
  const mockBlocks: Blockly.Block[] = [];
  let i = 0;
  
  function parseBlock(indent: number = 0): Blockly.Block | null {
    if (i >= lines.length) return null;
    
    const line = lines[i];
    const currentIndent = line.length - line.trimStart().length;
    
    if (currentIndent < indent) return null; // End of block
    
    i++;
    
    if (line.includes('moveForward()')) {
      return { type: 'move_forward' } as Blockly.Block;
    } else if (line.includes('turnLeft()')) {
      return { type: 'turn_left' } as Blockly.Block;
    } else if (line.includes('turnRight()')) {
      return { type: 'turn_right' } as Blockly.Block;
    } else if (line.includes('repeat(')) {
      const match = line.match(/repeat\((\d+)\)/);
      if (match) {
        const times = match[1];
        const doBlock = parseBlock(indent + 2); // Parse inner block
        return { 
          type: 'repeat', 
          getFieldValue: (fieldName: string) => fieldName === 'TIMES' ? times : '',
          getInputTargetBlock: (inputName: string) => inputName === 'DO' ? doBlock : null
        } as Blockly.Block;
      }
    } else if (line.includes('repeatUntilGoal()')) {
      const doBlock = parseBlock(indent + 2);
      return { 
        type: 'repeat_until',
        getInputTargetBlock: (inputName: string) => inputName === 'DO' ? doBlock : null
      } as Blockly.Block;
    } else if (line.includes('if (isPath')) {
      const direction = line.includes('Ahead') ? 'ahead' : line.includes('Left') ? 'left' : 'right';
      const doBlock = parseBlock(indent + 2);
      // Check for else
      let elseBlock = null;
      if (i < lines.length && lines[i].trim().startsWith('} else {')) {
        i++; // Skip } else {
        elseBlock = parseBlock(indent + 2);
      }
      if (elseBlock) {
        return { 
          type: `if_path_${direction}_else`,
          getInputTargetBlock: (inputName: string) => inputName === 'DO' ? doBlock : inputName === 'ELSE' ? elseBlock : null
        } as Blockly.Block;
      } else {
        return { 
          type: `if_path_${direction}`,
          getInputTargetBlock: (inputName: string) => inputName === 'DO' ? doBlock : null
        } as Blockly.Block;
      }
    }
    
    return null;
  }
  
  while (i < lines.length) {
    const block = parseBlock();
    if (block) mockBlocks.push(block);
  }
  
  return mockBlocks;
}

/**
 * Execute maze code string directly
 */
export async function executeMazeCode(
  code: string,
  level: LevelConfig,
  onStep: (step: ExecutionStep, state: ExecutionState) => Promise<void>,
  animationDelay: number = 400
): Promise<{ success: boolean; stepCount: number }> {
  const state: ExecutionState = {
    position: { x: level.initialState.player[0], y: level.initialState.player[1] },
    direction: level.initialState.direction,
    reachedGoal: false,
    collision: false,
    stepCount: 0,
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const lines = code
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('//'));

  const isValidPath = (x: number, y: number): boolean => {
    return level.maze.paths.some(([px, py]) => px === x && py === y);
  };

  const getForwardPosition = (pos: Position, dir: Direction): Position => {
    const delta = DIRECTION_DELTAS[dir];
    return { x: pos.x + delta.dx, y: pos.y + delta.dy };
  };

  const checkPathInDirection = (pos: Position, playerDir: Direction, checkDir: 'FORWARD' | 'LEFT' | 'RIGHT'): boolean => {
    let targetDir = playerDir;
    if (checkDir === 'LEFT') targetDir = TURN_LEFT[playerDir];
    if (checkDir === 'RIGHT') targetDir = TURN_RIGHT[playerDir];
    
    const targetPos = getForwardPosition(pos, targetDir);
    return isValidPath(targetPos.x, targetPos.y);
  };

  const isAtGoal = (pos: Position): boolean => {
    return pos.x === level.initialState.goal[0] && pos.y === level.initialState.goal[1];
  };

  type Node =
    | { type: 'move_forward' | 'turn_left' | 'turn_right' }
    | { type: 'repeat'; count: number; body: Node[] }
    | { type: 'repeat_until'; body: Node[] }
    | { type: 'if'; direction: 'FORWARD' | 'LEFT' | 'RIGHT'; thenBody: Node[]; elseBody: Node[] };

  const parseDirection = (line: string): 'FORWARD' | 'LEFT' | 'RIGHT' => {
    if (line.includes('isPathLeft')) return 'LEFT';
    if (line.includes('isPathRight')) return 'RIGHT';
    return 'FORWARD';
  };

  const parseBlock = (startIndex: number): { nodes: Node[]; nextIndex: number } => {
    const nodes: Node[] = [];
    let i = startIndex;
    while (i < lines.length) {
      const line = lines[i];
      if (line === '}') return { nodes, nextIndex: i + 1 };
      if (line.startsWith('} else {')) return { nodes, nextIndex: i };

      if (line.includes('moveForward()')) nodes.push({ type: 'move_forward' });
      else if (line.includes('turnLeft()')) nodes.push({ type: 'turn_left' });
      else if (line.includes('turnRight()')) nodes.push({ type: 'turn_right' });
      else if (line.startsWith('repeatUntilGoal()')) {
        const parsed = parseBlock(i + 1);
        nodes.push({ type: 'repeat_until', body: parsed.nodes });
        i = parsed.nextIndex - 1;
      } else if (line.startsWith('repeat(')) {
        const match = line.match(/repeat\((\d+)\)/);
        const count = match ? parseInt(match[1], 10) : 1;
        const parsed = parseBlock(i + 1);
        nodes.push({ type: 'repeat', count, body: parsed.nodes });
        i = parsed.nextIndex - 1;
      } else if (line.startsWith('if (isPath')) {
        const direction = parseDirection(line);
        const thenParsed = parseBlock(i + 1);
        let elseBody: Node[] = [];
        let nextIndex = thenParsed.nextIndex;
        if (nextIndex < lines.length && lines[nextIndex].startsWith('} else {')) {
          const elseParsed = parseBlock(nextIndex + 1);
          elseBody = elseParsed.nodes;
          nextIndex = elseParsed.nextIndex;
        }
        nodes.push({ type: 'if', direction, thenBody: thenParsed.nodes, elseBody });
        i = nextIndex - 1;
      }
      i++;
    }
    return { nodes, nextIndex: i };
  };

  const parsed = parseBlock(0);

  const runNodes = async (nodes: Node[]): Promise<void> => {
    for (const node of nodes) {
      if (state.reachedGoal || state.collision || state.stepCount > level.rules.maxSteps) return;

      if (node.type === 'move_forward') {
        state.stepCount++;
      const newPos = getForwardPosition(state.position, state.direction);
      if (isValidPath(newPos.x, newPos.y)) {
        state.position = newPos;
        state.reachedGoal = isAtGoal(newPos);
        await onStep({ type: 'move', newPosition: newPos, newDirection: state.direction }, state);
        if (state.reachedGoal) {
          await onStep({ type: 'goal' }, state);
        }
      } else {
        state.collision = true;
        await onStep({ type: 'collision' }, state);
      }
      await delay(animationDelay);
      } else if (node.type === 'turn_left') {
      state.stepCount++;
      state.direction = TURN_LEFT[state.direction];
      await onStep({ type: 'turn_left', newDirection: state.direction }, state);
      await delay(animationDelay * 0.6);
      } else if (node.type === 'turn_right') {
      state.stepCount++;
      state.direction = TURN_RIGHT[state.direction];
      await onStep({ type: 'turn_right', newDirection: state.direction }, state);
      await delay(animationDelay * 0.6);
      } else if (node.type === 'repeat') {
        for (let i = 0; i < node.count && !state.reachedGoal && !state.collision && state.stepCount <= level.rules.maxSteps; i++) {
          await runNodes(node.body);
        }
      } else if (node.type === 'repeat_until') {
        while (!state.reachedGoal && !state.collision && state.stepCount <= level.rules.maxSteps) {
          await runNodes(node.body);
        }
      } else if (node.type === 'if') {
        const hasPath = checkPathInDirection(state.position, state.direction, node.direction);
        await onStep({ type: 'check_path', direction: node.direction, result: hasPath }, state);
        await delay(animationDelay * 0.8);
        if (hasPath) {
          await runNodes(node.thenBody);
        } else {
          await runNodes(node.elseBody);
        }
      }
    }
  };

  await runNodes(parsed.nodes);

  return { success: state.reachedGoal, stepCount: state.stepCount };
}
