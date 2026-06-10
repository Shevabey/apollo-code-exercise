import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Lightbulb,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  ArrowRightCircle,
  LogIn,
  Rocket,
  Star
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const GRID_SIZE = 5;

const initialMaze = [
  [0, 0, 1, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 0, 0, 1],
  [1, 1, 0, 0, 0],
  [0, 0, 0, 1, 2],
];

const blocks = [
  { id: 'up', icon: ArrowUp, label: 'Maju' },
  { id: 'right', icon: ArrowRight, label: 'Kanan' },
  { id: 'down', icon: ArrowDown, label: 'Mundur' },
];

export default function DemoPage() {
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [workspace, setWorkspace] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  const addBlock = (blockId: string) => {
    if (workspace.length < 10 && !isRunning) {
      setWorkspace([...workspace, blockId]);
    }
  };

  const removeBlock = (index: number) => {
    if (!isRunning) {
      setWorkspace(workspace.filter((_, i) => i !== index));
    }
  };

  const reset = () => {
    setPlayerPos({ x: 0, y: 0 });
    setWorkspace([]);
    setIsRunning(false);
    setCompleted(false);
  };

  const runCode = async () => {
    if (isRunning || workspace.length === 0) return;
    setIsRunning(true);
    setCompleted(false);

    let pos = { x: 0, y: 0 };

    for (const block of workspace) {
      await new Promise(resolve => setTimeout(resolve, 500));

      let newPos = { ...pos };

      if (block === 'up') newPos.y = Math.max(0, pos.y - 1);
      if (block === 'down') newPos.y = Math.min(GRID_SIZE - 1, pos.y + 1);
      if (block === 'right') newPos.x = Math.min(GRID_SIZE - 1, pos.x + 1);

      if (initialMaze[newPos.y][newPos.x] !== 1) {
        pos = newPos;
        setPlayerPos(pos);
      }

      if (initialMaze[pos.y][pos.x] === 2) {
        setCompleted(true);
        break;
      }
    }

    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md">
                <Rocket className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">Demo: <span className="text-primary">Maze Dasar</span></span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/auth/login">
              <Button data-testid="link-login">
                <LogIn className="w-4 h-4 mr-2" />
                Masuk
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-8 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Info Banner */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="p-4 rounded-xl bg-primary/20 border border-primary/30 flex items-center gap-3">
              <Lightbulb className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-sm text-foreground">
                <strong>Mode Demo:</strong> Susun blok perintah untuk mengarahkan robot ke bintang.
                Masuk untuk menyimpan progress!
              </p>
            </div>
          </motion.div>

          {/* Game Area */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left: Blocks and Workspace */}
            <div className="space-y-6">
              {/* Block Palette */}
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-foreground">Blok Perintah</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {blocks.map((block) => (
                      <Button
                        key={block.id}
                        variant="outline"
                        className="gap-2 bg-primary/10 border-primary/30 hover:bg-primary/20"
                        onClick={() => addBlock(block.id)}
                        disabled={isRunning}
                        data-testid={`button-block-${block.id}`}
                      >
                        <block.icon className="w-4 h-4 text-primary" />
                        <span>{block.label}</span>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Workspace */}
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between text-foreground">
                    <span>Workspace</span>
                    <span className="text-sm font-normal text-muted-foreground">
                      {workspace.length}/10 blok
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="min-h-[200px] bg-muted rounded-lg p-4 border-2 border-dashed border-border">
                    {workspace.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-muted-foreground">
                        <p>Klik blok untuk menambahkan</p>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {workspace.map((blockId, index) => {
                          const block = blocks.find(b => b.id === blockId);
                          if (!block) return null;
                          return (
                            <motion.div
                              key={index}
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="flex items-center gap-1"
                            >
                              <Button
                                variant="secondary"
                                size="sm"
                                className="gap-1.5 bg-primary/20 text-primary hover:bg-primary/30"
                                onClick={() => removeBlock(index)}
                                disabled={isRunning}
                                data-testid={`button-workspace-${index}`}
                              >
                                <block.icon className="w-3 h-3" />
                                {block.label}
                              </Button>
                              {index < workspace.length - 1 && (
                                <ArrowRightCircle className="w-4 h-4 text-muted-foreground" />
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Controls */}
              <div className="flex gap-3">
                <Button
                  className="flex-1 gap-2"
                  onClick={runCode}
                  disabled={isRunning || workspace.length === 0}
                  data-testid="button-run"
                >
                  <Play className="w-4 h-4" />
                  Jalankan
                </Button>
                <Button
                  variant="outline"
                  onClick={reset}
                  disabled={isRunning}
                  data-testid="button-reset"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Right: Maze Canvas */}
            <div>
              <Card className="h-full bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-foreground">Maze</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="aspect-square bg-muted rounded-lg p-4 flex items-center justify-center">
                    <div className="grid grid-cols-5 gap-2 w-full max-w-[300px]">
                      {initialMaze.map((row, y) =>
                        row.map((cell, x) => (
                          <motion.div
                            key={`${x}-${y}`}
                            className={`
                              aspect-square rounded-lg flex items-center justify-center text-2xl
                              ${cell === 1
                                ? 'bg-slate-600'
                                : cell === 2
                                  ? 'bg-amber-900/30 border-2 border-amber-400'
                                  : 'bg-slate-800 border border-slate-700'
                              }
                            `}
                          >
                            {playerPos.x === x && playerPos.y === y && (
                              <motion.div
                                initial={{ scale: 0.5 }}
                                animate={{ scale: 1 }}
                                className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg"
                              >
                                <span className="text-white text-sm">🤖</span>
                              </motion.div>
                            )}
                            {cell === 2 && !(playerPos.x === x && playerPos.y === y) && (
                              <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                            )}
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Success Message */}
                  {completed && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-4 p-4 rounded-lg bg-primary/20 border border-primary/30 text-center"
                    >
                      <div className="text-4xl mb-2">🎉</div>
                      <h3 className="font-bold text-primary mb-1">
                        Selamat!
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Kamu berhasil menyelesaikan tantangan demo!
                      </p>
                      <Link href="/auth/login">
                        <Button className="w-full gap-2 bg-primary hover:bg-primary/90">
                          <Rocket className="w-4 h-4" />
                          Masuk Apollo Junior
                        </Button>
                      </Link>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
