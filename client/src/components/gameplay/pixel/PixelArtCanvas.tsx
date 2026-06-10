/**
 * PixelArtCanvas - Kanvas grid untuk menampilkan dan interaksi pixel art
 * Layer: Components / Game
 */

import { motion } from 'framer-motion';
import { PixelArtLevelConfig, PixelColor } from '@/core/config/pixelArtTypes';

interface PixelArtCanvasProps {
  level: PixelArtLevelConfig;
  playerPixels: Map<string, PixelColor>;
  cursorPosition: { x: number; y: number };
  showTarget: boolean;
  currentStep: number;
  isRunning: boolean;
}

export function PixelArtCanvas({
  level,
  playerPixels,
  cursorPosition,
  showTarget,
  currentStep,
  isRunning,
}: PixelArtCanvasProps) {
  const [cols, rows] = level.canvas.gridSize;
  const cellSize = Math.min(Math.floor(400 / Math.max(cols, rows)), 48);

  const targetMap = new Map<string, PixelColor>();
  level.target.pixels.forEach(p => targetMap.set(`${p.x},${p.y}`, p.color));
  const boardBackground = '#F8FAFC';

  function getCoordClass(cellColor?: string): string {
    if (!cellColor) return 'text-slate-500/80';
    const isDark = /^#(?:0{3}|0{6})$/i.test(cellColor) || /^#(?:111111|222222|333333|444444)$/i.test(cellColor);
    return isDark ? 'text-slate-100/90' : 'text-slate-700/80';
  }

  return (
    <div className="space-y-3">
      {/* Target preview */}
      {showTarget && (
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-2">🎯 Target:</h4>
          <div
            className="inline-grid gap-px rounded-lg overflow-hidden border border-border bg-muted/30 p-1"
            style={{
              gridTemplateColumns: `repeat(${cols}, ${Math.min(cellSize * 0.6, 24)}px)`,
            }}
          >
            {Array.from({ length: rows }, (_, y) =>
              Array.from({ length: cols }, (_, x) => {
                const key = `${x},${y}`;
                const color = targetMap.get(key);
                return (
                  <div
                    key={key}
                    className="rounded-sm"
                    style={{
                      width: Math.min(cellSize * 0.6, 24),
                      height: Math.min(cellSize * 0.6, 24),
                      backgroundColor: color || boardBackground,
                    }}
                  >
                    <span className={`absolute inset-0 flex items-center justify-center text-[7px] font-medium ${getCoordClass(color)}`}>
                      {x},{y}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Player canvas */}
      <div>
        <h4 className="text-sm font-semibold text-muted-foreground mb-2">🖌️ Kanvas Kamu:</h4>
        <div
          className="inline-grid gap-px rounded-lg overflow-hidden border-2 border-primary/30 bg-muted/20 p-1"
          style={{
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          }}
        >
          {Array.from({ length: rows }, (_, y) =>
            Array.from({ length: cols }, (_, x) => {
              const key = `${x},${y}`;
              const playerColor = playerPixels.get(key);
              const isCursor = cursorPosition.x === x && cursorPosition.y === y;
              const targetColor = targetMap.get(key);
              const isCorrect = playerColor && targetColor && 
                playerColor.toUpperCase() === targetColor.toUpperCase();
              const isWrong = playerColor && targetColor && 
                playerColor.toUpperCase() !== targetColor.toUpperCase();

              return (
                <motion.div
                  key={key}
                  className={`rounded-sm relative transition-all ${
                    isCursor ? 'ring-2 ring-primary ring-offset-1' : ''
                  }`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    backgroundColor: playerColor || boardBackground,
                  }}
                  animate={
                    playerColor
                      ? { scale: [0.8, 1.05, 1], opacity: [0.5, 1] }
                      : {}
                  }
                  transition={{ duration: 0.2 }}
                >
                  {/* Correctness indicator */}
                  {!isRunning && playerColor && (
                    <div className={`absolute inset-0 rounded-sm border-2 ${
                      isCorrect ? 'border-green-400' : isWrong ? 'border-red-400' : 'border-transparent'
                    }`} />
                  )}
                  {/* Grid coordinate (small text) */}
                  {cellSize >= 28 && (
                    <span className={`absolute inset-0 flex items-center justify-center text-[9px] font-medium ${getCoordClass(playerColor)}`}>
                      {x},{y}
                    </span>
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>📍 Kursor: ({cursorPosition.x}, {cursorPosition.y})</span>
        <span>🎨 Pixel terisi: {playerPixels.size}</span>
        <span>🎯 Target: {level.target.pixels.length} pixel</span>
      </div>
    </div>
  );
}
