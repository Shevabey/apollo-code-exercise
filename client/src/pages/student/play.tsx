import { Link, useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  ArrowLeft,
  Play,
  RotateCcw,
  SkipForward,
  Lightbulb,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  ArrowRightCircle,
  Star,
  Zap,
  X,
  Rocket
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const GRID_SIZE = 5;

const maze = [
  [0, 0, 1, 0, 0],
  [0, 0, 0, 0, 1],
  [1, 0, 1, 0, 0],
  [0, 0, 0, 1, 0],
  [0, 1, 0, 0, 2],
];

const blocks = [
  { id: 'up', icon: ArrowUp, label: 'Maju' },
  { id: 'right', icon: ArrowRight, label: 'Kanan' },
  { id: 'down', icon: ArrowDown, label: 'Mundur' },
];

export default function StudentPlayPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();

  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [workspace, setWorkspace] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const addBlock = (blockId: string) => {
    if (workspace.length < 12 && !isRunning) {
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
    setShowSuccess(false);
  };

  const runCode = async () => {
    if (isRunning || workspace.length === 0) return;
    setIsRunning(true);
    setShowSuccess(false);

    let pos = { x: 0, y: 0 };

    for (const block of workspace) {
      await new Promise(resolve => setTimeout(resolve, 400));

      let newPos = { ...pos };

      if (block === 'up') newPos.y = Math.max(0, pos.y - 1);
      if (block === 'down') newPos.y = Math.min(GRID_SIZE - 1, pos.y + 1);
      if (block === 'right') newPos.x = Math.min(GRID_SIZE - 1, pos.x + 1);

      if (maze[newPos.y][newPos.x] !== 1) {
        pos = newPos;
        setPlayerPos(pos);
      }

      if (maze[pos.y][pos.x] === 2) {
        const stars = workspace.length <= 6 ? 3 : workspace.length <= 8 ? 2 : 1;
        setStarsEarned(stars);
        setShowSuccess(true);
        break;
      }
    }

    setIsRunning(false);
  };

  const handleContinue = () => {
    navigate('/student/section/1?classroom=1');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md">
              <Rocket className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Apollo <span className="text-primary">Junior</span></span>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 pb-4 px-4 h-screen flex flex-col">
        <div className="container mx-auto max-w-6xl flex-1 flex flex-col overflow-hidden">
          {/* Back Button + Title Row */}
          <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0">
            <div className="flex items-start gap-3">
              <Link href="/student/section/1?classroom=1">
                <Button variant="ghost" size="icon" className="shrink-0" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-foreground">Langkah Pertama</h1>
                  <Badge className="gap-1 bg-primary/20 text-primary border-none">
                    <Zap className="w-3 h-3" />
                    50 XP
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">Paket 2 • Item 1</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowHint(!showHint)}
              data-testid="button-hint"
            >
              <Lightbulb className="w-5 h-5" />
            </Button>
          </div>

          {/* Content Area */}
          <div className="flex-1 flex flex-col lg:flex-row gap-4 overflow-hidden min-h-0">
          {/* Left: Blocks and Workspace */}
          <div className="lg:w-1/2 flex flex-col gap-4 min-h-0">
            {/* Hint */}
            <AnimatePresence>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        Gunakan blok "Maju" dan "Kanan" untuk mencapai bintang.
                        Lebih sedikit blok = lebih banyak bintang!
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-800"
                      onClick={() => setShowHint(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Block Palette */}
            <Card className="flex-shrink-0 bg-card border-border">
              <CardHeader className="pb-2 py-3">
                <CardTitle className="text-sm text-foreground">Blok Perintah</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 pb-3">
                <div className="flex flex-wrap gap-2">
                  {blocks.map((block) => (
                    <Button
                      key={block.id}
                      variant="outline"
                      size="sm"
                      className="gap-1.5 bg-primary/10 border-primary/30 hover:bg-primary/20"
                      onClick={() => addBlock(block.id)}
                      disabled={isRunning}
                      data-testid={`button-block-${block.id}`}
                    >
                      <block.icon className="w-3.5 h-3.5 text-primary" />
                      <span>{block.label}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Workspace */}
            <Card className="flex-1 min-h-0 flex flex-col bg-card border-border">
              <CardHeader className="pb-2 py-3 flex-shrink-0">
                <CardTitle className="text-sm flex items-center justify-between text-foreground">
                  <span>Workspace</span>
                  <span className="font-normal text-muted-foreground">
                    {workspace.length}/12
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 min-h-0 pb-3 pt-0">
                <div className="h-full bg-muted rounded-lg p-3 border-2 border-dashed border-border overflow-auto">
                  {workspace.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                      <p>Klik blok untuk menambahkan</p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {workspace.map((blockId, index) => {
                        const block = blocks.find(b => b.id === blockId);
                        if (!block) return null;
                        return (
                          <motion.div
                            key={index}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex items-center gap-0.5"
                          >
                            <Button
                              variant="secondary"
                              size="sm"
                              className="h-7 gap-1 px-2 bg-primary/20 text-primary hover:bg-primary/30 text-xs"
                              onClick={() => removeBlock(index)}
                              disabled={isRunning}
                            >
                              <block.icon className="w-3 h-3" />
                              {block.label}
                            </Button>
                            {index < workspace.length - 1 && (
                              <ArrowRightCircle className="w-3 h-3 text-muted-foreground" />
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
            <div className="flex gap-2 flex-shrink-0">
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
                size="icon"
                onClick={() => {
                  setPlayerPos({ x: 0, y: 0 });
                  setIsRunning(false);
                }}
                disabled={isRunning}
                data-testid="button-step"
              >
                <SkipForward className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={reset}
                disabled={isRunning}
                data-testid="button-reset"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Right: Maze Canvas */}
          <div className="lg:w-1/2">
            <Card className="h-full bg-card border-border">
              <CardHeader className="pb-2 py-3">
                <CardTitle className="text-sm text-foreground">Maze</CardTitle>
              </CardHeader>
              <CardContent className="pb-3 pt-0">
                <div className="aspect-square bg-muted rounded-lg p-4 flex items-center justify-center">
                  <div className="grid grid-cols-5 gap-2 w-full max-w-[280px]">
                    {maze.map((row, y) =>
                      row.map((cell, x) => (
                        <motion.div
                          key={`${x}-${y}`}
                          className={`
                            aspect-square rounded-lg flex items-center justify-center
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
              </CardContent>
            </Card>
          </div>
          </div>
        </div>
      </main>

      {/* Success Dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-center text-foreground">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
              <span className="text-2xl">Selamat!</span>
            </DialogTitle>
          </DialogHeader>
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              Kamu berhasil menyelesaikan tantangan ini!
            </p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{
                    scale: i <= starsEarned ? 1 : 0.6,
                    rotate: 0,
                    opacity: i <= starsEarned ? 1 : 0.3
                  }}
                  transition={{ delay: i * 0.2 }}
                >
                  <Star
                    className={`w-12 h-12 ${i <= starsEarned
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-muted-foreground'
                      }`}
                  />
                </motion.div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 text-primary font-semibold">
              <Zap className="w-5 h-5" />
              +50 XP
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={reset}>
                Ulangi
              </Button>
              <Button className="flex-1" onClick={handleContinue} data-testid="button-continue">
                Lanjut
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
