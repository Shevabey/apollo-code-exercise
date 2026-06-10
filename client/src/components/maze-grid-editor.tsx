import { useState, useCallback, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Eraser,
    RotateCcw,
} from "lucide-react";

export type CellType = 'empty' | 'wall' | 'start' | 'finish' | 'star' | 'key' | 'door';

interface MazeGridEditorProps {
    gridSize: number;
    initialGrid?: CellType[][];
    onGridChange?: (grid: CellType[][]) => void;
    readOnly?: boolean;
}

const TOOLS: { type: CellType; emoji: string; label: string; activeClass: string }[] = [
    { type: 'wall', emoji: '🧱', label: 'Dinding', activeClass: 'bg-slate-700 text-white' },
    { type: 'start', emoji: '🚀', label: 'Start', activeClass: 'bg-emerald-600 text-white' },
    { type: 'finish', emoji: '🏁', label: 'Finish', activeClass: 'bg-red-600 text-white' },
    { type: 'star', emoji: '⭐', label: 'Bintang', activeClass: 'bg-yellow-600 text-white' },
    { type: 'key', emoji: '🔑', label: 'Kunci', activeClass: 'bg-amber-600 text-white' },
    { type: 'door', emoji: '🚪', label: 'Pintu', activeClass: 'bg-blue-600 text-white' },
    { type: 'empty', emoji: '', label: 'Hapus', activeClass: 'bg-muted text-foreground' },
];

function createEmptyGrid(size: number): CellType[][] {
    const grid: CellType[][] = [];
    for (let r = 0; r < size; r++) {
        const row: CellType[] = [];
        for (let c = 0; c < size; c++) {
            row.push('empty');
        }
        grid.push(row);
    }
    // Default start and finish positions
    grid[0][0] = 'start';
    grid[size - 1][size - 1] = 'finish';
    return grid;
}

function getCellContent(cell: CellType): string {
    switch (cell) {
        case 'wall': return '🧱';
        case 'start': return '🚀';
        case 'finish': return '🏁';
        case 'star': return '⭐';
        case 'key': return '🔑';
        case 'door': return '🚪';
        default: return '';
    }
}

function getCellBg(cell: CellType): string {
    switch (cell) {
        case 'wall': return 'bg-slate-800 dark:bg-slate-600';
        case 'start': return 'bg-emerald-500/30 ring-2 ring-emerald-500';
        case 'finish': return 'bg-red-500/30 ring-2 ring-red-500';
        case 'star': return 'bg-yellow-500/20';
        case 'key': return 'bg-amber-500/20';
        case 'door': return 'bg-blue-500/20';
        default: return 'bg-muted/50 hover:bg-muted';
    }
}

export default function MazeGridEditor({
    gridSize,
    initialGrid,
    onGridChange,
    readOnly = false,
}: MazeGridEditorProps) {
    const [grid, setGrid] = useState<CellType[][]>(() => {
        if (initialGrid && initialGrid.length === gridSize) return initialGrid;
        return createEmptyGrid(gridSize);
    });
    const [activeTool, setActiveTool] = useState<CellType>('wall');
    const [isDrawing, setIsDrawing] = useState(false);

    // Resize grid when gridSize changes
    useEffect(() => {
        if (grid.length !== gridSize) {
            // Create a blank grid (all empty, no defaults)
            const newGrid: CellType[][] = [];
            for (let r = 0; r < gridSize; r++) {
                const row: CellType[] = [];
                for (let c = 0; c < gridSize; c++) {
                    row.push('empty');
                }
                newGrid.push(row);
            }
            // Copy over existing cells where possible
            for (let r = 0; r < Math.min(grid.length, gridSize); r++) {
                for (let c = 0; c < Math.min(grid[r].length, gridSize); c++) {
                    newGrid[r][c] = grid[r][c];
                }
            }
            // Ensure only one start and one finish exist
            let startFound = false;
            let finishFound = false;
            for (let r = 0; r < gridSize; r++) {
                for (let c = 0; c < gridSize; c++) {
                    if (newGrid[r][c] === 'start') {
                        if (startFound) newGrid[r][c] = 'empty';
                        else startFound = true;
                    }
                    if (newGrid[r][c] === 'finish') {
                        if (finishFound) newGrid[r][c] = 'empty';
                        else finishFound = true;
                    }
                }
            }
            // If start/finish missing (fell outside new grid), place defaults
            if (!startFound) newGrid[0][0] = 'start';
            if (!finishFound) newGrid[gridSize - 1][gridSize - 1] = 'finish';

            setGrid(newGrid);
            onGridChange?.(newGrid);
        }
    }, [gridSize]);

    const handleCellClick = useCallback((row: number, col: number) => {
        setGrid(prev => {
            const newGrid = prev.map(r => [...r]);

            // For unique cells (start, finish), remove old position first
            if (activeTool === 'start' || activeTool === 'finish') {
                for (let r = 0; r < newGrid.length; r++) {
                    for (let c = 0; c < newGrid[r].length; c++) {
                        if (newGrid[r][c] === activeTool) {
                            newGrid[r][c] = 'empty';
                        }
                    }
                }
            }

            // Toggle: if cell already has this type, clear it
            if (newGrid[row][col] === activeTool && activeTool !== 'start' && activeTool !== 'finish') {
                newGrid[row][col] = 'empty';
            } else {
                newGrid[row][col] = activeTool;
            }

            onGridChange?.(newGrid);
            return newGrid;
        });
    }, [activeTool, onGridChange]);

    const handleCellDrag = useCallback((row: number, col: number) => {
        if (!isDrawing) return;
        if (activeTool !== 'wall' && activeTool !== 'empty') return;

        setGrid(prev => {
            const newGrid = prev.map(r => [...r]);
            if (newGrid[row][col] === 'start' || newGrid[row][col] === 'finish') return prev;
            newGrid[row][col] = activeTool;
            onGridChange?.(newGrid);
            return newGrid;
        });
    }, [isDrawing, activeTool, onGridChange]);

    const handleReset = useCallback(() => {
        const newGrid = createEmptyGrid(gridSize);
        setGrid(newGrid);
        onGridChange?.(newGrid);
    }, [gridSize, onGridChange]);

    // Stats
    const stats = useMemo(() => {
        let walls = 0, stars = 0, keys = 0, doors = 0, hasStart = false, hasFinish = false;
        for (const row of grid) {
            for (const cell of row) {
                if (cell === 'wall') walls++;
                if (cell === 'star') stars++;
                if (cell === 'key') keys++;
                if (cell === 'door') doors++;
                if (cell === 'start') hasStart = true;
                if (cell === 'finish') hasFinish = true;
            }
        }
        return { walls, stars, keys, doors, hasStart, hasFinish };
    }, [grid]);

    return (
        <div className={`flex flex-col h-full ${readOnly ? 'p-2 gap-1' : 'p-3 gap-3'}`}>
            {/* Toolbar — hidden in readOnly */}
            {!readOnly && (
                <div className="flex items-center gap-1.5 flex-wrap">
                    {TOOLS.map((tool) => {
                        const isActive = activeTool === tool.type;
                        return (
                            <button
                                key={tool.type}
                                className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                transition-all cursor-pointer
                ${isActive ? tool.activeClass : 'bg-background border border-border hover:bg-muted'}
              `}
                                onClick={() => setActiveTool(tool.type)}
                            >
                                {tool.type === 'empty' ? (
                                    <Eraser className="w-4 h-4" />
                                ) : (
                                    <span>{tool.emoji}</span>
                                )}
                                {tool.label}
                            </button>
                        );
                    })}
                    <div className="flex-1" />
                    <button
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-background border border-border hover:bg-muted transition-colors cursor-pointer"
                        onClick={handleReset}
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                    </button>
                </div>
            )}

            {/* Grid — fills available space, cells are large */}
            <div
                className="flex-1 flex items-center justify-center"
                onMouseLeave={() => !readOnly && setIsDrawing(false)}
            >
                <div className={`bg-border/50 ${readOnly ? 'p-0.5' : 'p-1'} rounded-xl inline-block`}>
                    <div
                        className={`grid ${readOnly ? (gridSize >= 8 ? 'gap-0.5' : 'gap-[3px]') : 'gap-1'}`}
                        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
                    >
                        {grid.map((row, rowIdx) =>
                            row.map((cell, colIdx) => (
                                <div
                                    key={`${rowIdx}-${colIdx}`}
                                    className={`
                    ${readOnly
                                            ? gridSize <= 5 ? 'w-7 h-7 sm:w-9 sm:h-9 text-sm sm:text-base'
                                                : gridSize <= 7 ? 'w-6 h-6 sm:w-7 sm:h-7 text-xs sm:text-sm'
                                                    : 'w-5 h-5 sm:w-6 sm:h-6 text-[10px] sm:text-xs'
                                            : 'w-14 h-14 sm:w-16 sm:h-16 text-xl sm:text-2xl'}
                    rounded-md flex items-center justify-center
                    select-none
                    border border-border/30
                    ${readOnly ? '' : 'cursor-pointer transition-all'}
                    ${getCellBg(cell)}
                  `}
                                    onMouseDown={readOnly ? undefined : () => {
                                        setIsDrawing(true);
                                        handleCellClick(rowIdx, colIdx);
                                    }}
                                    onMouseUp={readOnly ? undefined : () => setIsDrawing(false)}
                                    onMouseEnter={readOnly ? undefined : () => handleCellDrag(rowIdx, colIdx)}
                                    title={`[${rowIdx},${colIdx}]`}
                                >
                                    {getCellContent(cell)}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Stats bar — hidden in readOnly */}
            {!readOnly && (
                <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                        variant={stats.hasStart ? 'default' : 'destructive'}
                        className="text-xs gap-1"
                    >
                        🚀 {stats.hasStart ? 'Start OK' : 'No Start!'}
                    </Badge>
                    <Badge
                        variant={stats.hasFinish ? 'default' : 'destructive'}
                        className="text-xs gap-1"
                    >
                        🏁 {stats.hasFinish ? 'Finish OK' : 'No Finish!'}
                    </Badge>
                    {stats.walls > 0 && (
                        <Badge variant="secondary" className="text-xs gap-1">🧱 {stats.walls}</Badge>
                    )}
                    {stats.stars > 0 && (
                        <Badge variant="secondary" className="text-xs gap-1">⭐ {stats.stars}</Badge>
                    )}
                    {stats.keys > 0 && (
                        <Badge variant="secondary" className="text-xs gap-1">🔑 {stats.keys}</Badge>
                    )}
                    {stats.doors > 0 && (
                        <Badge variant="secondary" className="text-xs gap-1">🚪 {stats.doors}</Badge>
                    )}
                    <span className="text-xs text-muted-foreground ml-auto">
                        {gridSize}×{gridSize} grid
                    </span>
                </div>
            )}
        </div>
    );
}
