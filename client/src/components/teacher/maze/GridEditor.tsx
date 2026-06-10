import { GridCell } from '@/types/admin';
import { cn } from '@/lib/utils';

interface GridEditorProps {
  grid: GridCell[][];
  selectedTool: 'path' | 'wall' | 'player' | 'goal' | 'empty';
  onCellClick: (x: number, y: number) => void;
  onCellDrag: (x: number, y: number) => void;
  playerDirection: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
}

// Player direction emojis
const directionEmojis: Record<string, string> = {
  NORTH: '⬆️',
  EAST: '➡️',
  SOUTH: '⬇️',
  WEST: '⬅️',
};

export function GridEditor({ grid, selectedTool, onCellClick, onCellDrag, playerDirection }: GridEditorProps) {
  const handleMouseDown = (x: number, y: number) => {
    onCellClick(x, y);
  };

  const handleMouseEnter = (x: number, y: number, e: React.MouseEvent) => {
    if (e.buttons === 1) {
      onCellDrag(x, y);
    }
  };

  return (
    <div className="inline-block border-2 border-border rounded-lg overflow-hidden bg-muted">
      {grid.map((row, y) => (
        <div key={y} className="flex">
          {row.map((cell, x) => (
            <div
              key={`${x}-${y}`}
              className={cn(
                'w-10 h-10 border border-border/50 flex items-center justify-center cursor-pointer transition-colors select-none text-lg',
                cell.type === 'empty' && 'bg-muted-foreground/10 hover:bg-muted-foreground/20',
                cell.type === 'path' && 'bg-yellow-400 hover:bg-yellow-300',
                cell.type === 'wall' && 'bg-maze-wall hover:bg-maze-wall/80',
                cell.type === 'player' && 'bg-blue-500 hover:bg-blue-400 text-white',
                cell.type === 'goal' && 'bg-maze-goal hover:bg-maze-goal/80',
              )}
              onMouseDown={() => handleMouseDown(x, y)}
              onMouseEnter={(e) => handleMouseEnter(x, y, e)}
            >
              {cell.type === 'player' && directionEmojis[playerDirection]}
              {cell.type === 'goal' && '🚩'}
              {cell.type === 'wall' && '🧱'}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
