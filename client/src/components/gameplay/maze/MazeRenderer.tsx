import { motion, AnimatePresence } from 'framer-motion';
import { Direction, Position, LevelConfig } from '@/core/config/gameTypes';
import { useMemo, useEffect, useRef } from 'react';

interface MazeRendererProps {
  level: LevelConfig;
  playerPosition: Position;
  playerDirection: Direction;
  isRunning: boolean;
  signalPulse?: { direction: 'LEFT' | 'RIGHT' | 'FORWARD'; result: boolean } | null;
}

const CELL_SIZE = 52;

const DIRECTION_ROTATION: Record<Direction, number> = {
  NORTH: -90,
  EAST: 0,
  SOUTH: 90,
  WEST: 180,
};

// Sound effects using Web Audio API
const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

function playSound(type: 'move' | 'turn' | 'success' | 'collision' | 'ping') {
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  switch (type) {
    case 'move':
      oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(280, audioContext.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.15);
      break;
    case 'turn':
      oscillator.frequency.setValueAtTime(330, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.08);
      gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
    case 'success':
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.15);
      oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.3);
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      break;
    case 'collision':
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(80, audioContext.currentTime + 0.2);
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.25);
      break;
    case 'ping':
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
  }
}

export function MazeRenderer({ 
  level, 
  playerPosition, 
  playerDirection,
  isRunning,
  signalPulse,
}: MazeRendererProps) {
  const { gridSize, paths, branches, deadEnds } = level.maze;
  const goal = level.initialState.goal;
  const prevPositionRef = useRef(playerPosition);
  const prevDirectionRef = useRef(playerDirection);

  // Play sounds on position/direction change
  useEffect(() => {
    if (prevPositionRef.current.x !== playerPosition.x || prevPositionRef.current.y !== playerPosition.y) {
      playSound('move');
      // Check if reached goal
      if (playerPosition.x === goal[0] && playerPosition.y === goal[1]) {
        setTimeout(() => playSound('success'), 200);
      }
    }
    prevPositionRef.current = playerPosition;
  }, [playerPosition, goal]);

  useEffect(() => {
    if (prevDirectionRef.current !== playerDirection) {
      playSound('turn');
    }
    prevDirectionRef.current = playerDirection;
  }, [playerDirection]);

  useEffect(() => {
    if (signalPulse) {
      playSound('ping');
    }
  }, [signalPulse]);

  const pathSet = useMemo(() => new Set(paths.map(([x, y]) => `${x},${y}`)), [paths]);
  const branchSet = useMemo(() => new Set((branches || []).map(([x, y]) => `${x},${y}`)), [branches]);
  const deadEndSet = useMemo(() => new Set((deadEnds || []).map(([x, y]) => `${x},${y}`)), [deadEnds]);

  const grid = useMemo(() => {
    const cells = [];
    for (let y = 0; y < gridSize[1]; y++) {
      for (let x = 0; x < gridSize[0]; x++) {
        const key = `${x},${y}`;
        const isPath = pathSet.has(key);
        const isBranch = branchSet.has(key);
        const isDeadEnd = deadEndSet.has(key);
        const isGoal = x === goal[0] && y === goal[1];
        const isStart = x === level.initialState.player[0] && y === level.initialState.player[1];

        cells.push({
          x,
          y,
          isPath,
          isBranch,
          isDeadEnd,
          isGoal,
          isStart,
        });
      }
    }
    return cells;
  }, [gridSize, pathSet, branchSet, deadEndSet, goal, level.initialState.player]);

  return (
    <div className="relative inline-block rounded-2xl bg-maze-wall/10 p-4 shadow-lg">
      <div 
        className="grid gap-1"
        style={{ 
          gridTemplateColumns: `repeat(${gridSize[0]}, ${CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${gridSize[1]}, ${CELL_SIZE}px)`,
        }}
      >
        {grid.map((cell) => (
          <motion.div
            key={`${cell.x}-${cell.y}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: (cell.x + cell.y) * 0.03 }}
            className={`
              relative rounded-lg transition-all duration-200 flex items-center justify-center
              ${cell.isPath 
                ? cell.isGoal 
                  ? 'bg-success/80 ring-2 ring-success ring-offset-2 ring-offset-background' 
                  : cell.isStart
                    ? 'bg-primary/20 ring-2 ring-primary/40'
                    : cell.isBranch
                      ? 'bg-yellow-400'
                    : cell.isDeadEnd
                        ? 'bg-destructive/20'
                        : 'bg-yellow-300'
                : 'bg-slate-700'
              }
            `}
            style={{ width: CELL_SIZE, height: CELL_SIZE }}
          >
            {/* Wall cells show brick emoji */}
            {!cell.isPath && !cell.isGoal && (
              <span className="text-lg opacity-80">🧱</span>
            )}
            {cell.isGoal && (
              <motion.div
                animate={{ 
                  scale: [1, 1.15, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <span className="text-2xl">🎯</span>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Player Character */}
      <motion.div
        className="absolute"
        style={{
          width: CELL_SIZE - 8,
          height: CELL_SIZE - 8,
          left: 16 + 4 + playerPosition.x * (CELL_SIZE + 4),
          top: 16 + 4 + playerPosition.y * (CELL_SIZE + 4),
        }}
        animate={{
          left: 16 + 4 + playerPosition.x * (CELL_SIZE + 4),
          top: 16 + 4 + playerPosition.y * (CELL_SIZE + 4),
          rotate: DIRECTION_ROTATION[playerDirection],
        }}
        transition={{
          type: 'spring',
          stiffness: 150,
          damping: 18,
          mass: 0.8,
        }}
      >
        {/* Character Container with bounce */}
        <motion.div
          className="w-full h-full relative"
          animate={isRunning ? {
            y: [0, -3, 0],
          } : {}}
          transition={{
            duration: 0.4,
            repeat: isRunning ? Infinity : 0,
            ease: "easeInOut"
          }}
        >
          {/* Character Body - Cute Robot */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-500 to-blue-600 rounded-xl shadow-lg flex items-center justify-center overflow-hidden">
            {/* Face */}
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Eyes */}
              <motion.div
                className="absolute flex gap-2"
                style={{ top: '25%' }}
                animate={{
                  scaleY: isRunning ? [1, 0.3, 1] : 1
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 1
                }}
              >
                <div className="w-2.5 h-2.5 bg-primary-foreground rounded-full" />
                <div className="w-2.5 h-2.5 bg-primary-foreground rounded-full" />
              </motion.div>
              
              {/* Mouth */}
              <motion.div
                className="absolute bg-primary-foreground rounded-full"
                style={{ 
                  bottom: '25%',
                  width: isRunning ? 10 : 12,
                  height: isRunning ? 10 : 6,
                  borderRadius: isRunning ? '50%' : '0 0 6px 6px'
                }}
                animate={{
                  width: isRunning ? 10 : 12,
                  height: isRunning ? 10 : 6,
                }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>
          
          {/* Direction Arrow */}
          <motion.div
            className="absolute -right-1 top-1/2 -translate-y-1/2"
            animate={{
              x: [0, 3, 0]
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div 
              className="w-0 h-0"
              style={{
                borderTop: '6px solid transparent',
                borderBottom: '6px solid transparent',
                borderLeft: '10px solid hsl(var(--primary))',
                filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.3))'
              }}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Signal Pulse Animation */}
      <AnimatePresence>
        {signalPulse && (
          <>
            {/* Pulse ring */}
            <motion.div
              initial={{ opacity: 0.8, scale: 0.5 }}
              animate={{ opacity: 0, scale: 2.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className={`
                absolute rounded-full pointer-events-none border-4
                ${signalPulse.result ? 'border-success' : 'border-destructive'}
              `}
              style={{
                width: CELL_SIZE,
                height: CELL_SIZE,
                left: 16 + playerPosition.x * (CELL_SIZE + 4),
                top: 16 + playerPosition.y * (CELL_SIZE + 4),
              }}
            />
            {/* Direction indicator */}
            <motion.div
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 0, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className={`
                absolute text-xl pointer-events-none flex items-center justify-center
                ${signalPulse.result ? 'text-success' : 'text-destructive'}
              `}
              style={{
                width: CELL_SIZE,
                height: CELL_SIZE,
                left: 16 + playerPosition.x * (CELL_SIZE + 4),
                top: 16 + playerPosition.y * (CELL_SIZE + 4) - CELL_SIZE,
              }}
            >
              {signalPulse.result ? '✓' : '✗'}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

