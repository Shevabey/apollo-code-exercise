import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Pause,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation, useParams } from "wouter";
import { mazeLevels } from "@/data/levels";
import { usePlayerProgress } from "@/hooks/usePlayerProgress";
import { useCustomLevels } from "@/hooks/useCustomLevels";
import { useInterpreter } from "@/hooks/useInterpreter";
import { MazeRenderer } from "@/components/gameplay/maze/MazeRenderer";
import {
  BlocklyEditor,
  clearMazeWorkspaceCache,
} from "@/components/gameplay/maze/BlocklyEditor";
import { InstructionPanel } from "@/components/gameplay/maze/InstructionPanel";
import { ResultModal } from "@/components/gameplay/maze/ResultModal";
import { ModeAwareEditor } from "@/components/gameplay/ModeAwareEditor";
import { Position, Direction, LevelConfig } from "@/core/config/gameTypes";
import * as Blockly from "blockly";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { toast } from "@/lib/toast";

// Calculate stars based on blocks used and hints
function calculateStars(
  blocksUsed: number,
  maxBlocks: number,
  hintsUsed: number,
): number {
  let stars = 3;
  stars -= Math.min(hintsUsed, 2);
  const optimalBlocks = Math.ceil(maxBlocks * 0.6);
  if (blocksUsed > maxBlocks) {
    stars -= 1;
  } else if (blocksUsed > optimalBlocks) {
    stars -= 0.5;
  }
  return Math.max(1, Math.round(stars));
}

// Helper to get all available maze levels
function getAllMazeLevels(customLevels: LevelConfig[]): LevelConfig[] {
  const levelMap = new Map<number, LevelConfig>();
  mazeLevels.forEach((l) => levelMap.set(l.level, l));
  customLevels
    .filter((l) => l.gameType === "GRID_MAZE" && l.maze)
    .forEach((l) => levelMap.set(l.level, l));
  return Array.from(levelMap.values()).sort((a, b) => a.level - b.level);
}

export function GameWorkspace() {
  const [, navigate] = useLocation();
  const [location] = useLocation();
  const { id } = useParams<{ id: string }>();
  const queryIndex = location.indexOf("?");
  const queryString =
    queryIndex !== -1
      ? location.substring(queryIndex + 1)
      : window.location.search.replace(/^\?/, "");
  const searchParams = new URLSearchParams(queryString);
  const testLevelId = searchParams.get("test");
  const fromAdmin =
    searchParams.get("from") === "admin" || Boolean(testLevelId);
  const returnTo = searchParams.get("returnTo");
  const classroomId = searchParams.get("classroom") || "1";
  const sectionId = searchParams.get("section") || "1";
  const levelNumber = id || "1";

  const { completeLevel } = usePlayerProgress();
  const { customLevels, getLevel } = useCustomLevels();

  // --- HOOKS MUST BE DEFINED FIRST ---

  const level = useMemo(() => {
    if (testLevelId) {
      const customLevel = getLevel(testLevelId);
      if (customLevel) return customLevel;
      return mazeLevels.find((l) => l.id === testLevelId);
    }
    const allLevels = getAllMazeLevels(customLevels);
    return allLevels.find((l) => l.level === Number(levelNumber));
  }, [testLevelId, levelNumber, getLevel, customLevels]);

  const safeLevel = level || mazeLevels[0];
  const { executeBlocks, abort, isExecuting } = useInterpreter(safeLevel);

  const [playerPosition, setPlayerPosition] = useState<Position>(() => ({
    x: level?.initialState.player[0] || 0,
    y: level?.initialState.player[1] || 0,
  }));
  const [playerDirection, setPlayerDirection] = useState<Direction>(
    level?.initialState.direction || "EAST",
  );
  const [signalPulse, setSignalPulse] = useState<{
    direction: "LEFT" | "RIGHT" | "FORWARD";
    result: boolean;
  } | null>(null);
  const [code, setCode] = useState("");
  const [blockCount, setBlockCount] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [resultSuccess, setResultSuccess] = useState(false);
  const [editorMode, setEditorMode] = useState<"blocks" | "code">("blocks");
  const [stepCount, setStepCount] = useState(0);
  const [isGuideOpen, setIsGuideOpen] = useState(true);
  const [blocklyKey, setBlocklyKey] = useState(0);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const [sessionHintsUsed, setSessionHintsUsed] = useState(0);

  useEffect(() => {
    if (level) {
      setPlayerPosition({
        x: level.initialState.player[0],
        y: level.initialState.player[1],
      });
      setPlayerDirection(level.initialState.direction);
      setSignalPulse(null);
      setShowResult(false);
      setStepCount(0);
      setSessionHintsUsed(0);
      setBlocklyKey((prev) => prev + 1);
    }
  }, [level?.id]);

  useEffect(() => {
    if (!level) return;
    setEditorMode(level.executionMode === "code" ? "code" : "blocks");
  }, [level?.id, level?.executionMode]);

  const handleBlockLimitExceeded = useCallback(() => {
    toast.error(
      `Block limit reached! Maximum ${level?.maxBlocks || 10} blocks allowed.`,
      { duration: 3000 },
    );
  }, [level?.maxBlocks]);

  const handleCodeChange = useCallback((newCode: string, count: number) => {
    setCode(newCode);
    setBlockCount(count);
  }, []);

  const handleWorkspaceReady = useCallback(
    (workspace: Blockly.WorkspaceSvg) => {
      workspaceRef.current = workspace;
    },
    [],
  );

  const handleReset = useCallback(() => {
    if (!level) return;
    abort();
    setPlayerPosition({
      x: level.initialState.player[0],
      y: level.initialState.player[1],
    });
    setPlayerDirection(level.initialState.direction);
    setSignalPulse(null);
    setShowResult(false);
    setStepCount(0);
    setSessionHintsUsed(0);
    // Reset editor state di SEMUA mode:
    // - Blockly workspace dibersihkan via remount key
    // - Code textarea dikosongkan
    clearMazeWorkspaceCache(level.id);
    setBlocklyKey((prev) => prev + 1);
    setCode("");
    setBlockCount(0);
  }, [level, abort]);

  const handleRun = useCallback(async () => {
    if (!level) return;
    if (isExecuting) {
      abort();
      return;
    }

    abort();
    setPlayerPosition({
      x: level.initialState.player[0],
      y: level.initialState.player[1],
    });
    setPlayerDirection(level.initialState.direction);
    setSignalPulse(null);
    setShowResult(false);
    setStepCount(0);

    await new Promise((resolve) => setTimeout(resolve, 100));

    let result: { success: boolean; stepCount: number };

    if (editorMode === "blocks") {
      if (!workspaceRef.current) {
        console.error("Workspace not ready");
        return;
      }
      result = await executeBlocks(
        workspaceRef.current,
        async (step, state) => {
          setStepCount(state.stepCount);
          if (step.newPosition) setPlayerPosition(step.newPosition);
          if (step.newDirection) setPlayerDirection(step.newDirection);
          if (step.type === "check_path") {
            setSignalPulse({
              direction: step.direction!,
              result: step.result!,
            });
            setTimeout(() => setSignalPulse(null), 500);
          }
        },
      );
    } else {
      const { executeMazeCode } = await import("@/core/engine/mazeEngine");
      result = await executeMazeCode(code, level, async (step, state) => {
        setStepCount(state.stepCount);
        if (step.newPosition) setPlayerPosition(step.newPosition);
        if (step.newDirection) setPlayerDirection(step.newDirection);
        if (step.type === "check_path") {
          setSignalPulse({ direction: step.direction!, result: step.result! });
          setTimeout(() => setSignalPulse(null), 500);
        }
      });
    }

    setResultSuccess(result.success);
    setShowResult(true);

    if (result.success) {
      const stars = calculateStars(
        blockCount,
        level.maxBlocks,
        sessionHintsUsed,
      );
      completeLevel(
        "GRID_MAZE",
        level.level,
        level.id,
        stars,
        blockCount,
        sessionHintsUsed,
        level.meta.difficulty,
      );
    }
  }, [
    isExecuting,
    abort,
    level,
    executeBlocks,
    completeLevel,
    blockCount,
    sessionHintsUsed,
    editorMode,
    code,
  ]);

  const handleNextLevel = useCallback(() => {
    if (!level) return;
    if (fromAdmin) {
      navigate(returnTo || "/educator/studio");
      return;
    }
    setShowResult(false);
    const allLevels = getAllMazeLevels(customLevels);
    const currentIndex = allLevels.findIndex((l) => l.level === level.level);
    const nextLevel = allLevels[currentIndex + 1];
    if (nextLevel) {
      navigate(
        `/student/play/${nextLevel.level}?classroom=${classroomId}&section=${sectionId}`,
      );
    } else {
      navigate(`/student/section/${sectionId}?classroom=${classroomId}`);
    }
  }, [level, navigate, fromAdmin, customLevels, classroomId, sectionId, returnTo]);

  const handleRetry = useCallback(() => {
    if (!level) return;
    setShowResult(false);
    abort();
    setPlayerPosition({
      x: level.initialState.player[0],
      y: level.initialState.player[1],
    });
    setPlayerDirection(level.initialState.direction);
    setSignalPulse(null);
    setStepCount(0);
  }, [level, abort]);

  const handleUseHint = useCallback(() => {
    setSessionHintsUsed((prev) => prev + 1);
  }, []);

  const handleBack = useCallback(() => {
    if (fromAdmin) {
      navigate(returnTo || "/educator/studio");
    } else {
      navigate(`/student/section/${sectionId}?classroom=${classroomId}`);
    }
  }, [fromAdmin, navigate, sectionId, classroomId, returnTo]);

  // --- NOW IT IS SAFE TO DO CONDITIONAL RETURNS ---

  if (!level || !level.maze) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-xl font-semibold">Level not found</p>
        <p className="text-muted-foreground">
          The level "{testLevelId || levelNumber}" could not be loaded.
        </p>
        <Button onClick={handleBack}>
          Go Back
        </Button>
      </div>
    );
  }

  const isTestMode = !!testLevelId;
  const allLevels = getAllMazeLevels(customLevels);
  const currentIndex = allLevels.findIndex((l) => l.level === level.level);
  const hasNextLevel = currentIndex < allLevels.length - 1;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold">
                  {level.meta.title}
                </h1>
                {isTestMode && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-warning/20 text-warning rounded-full">
                    Test Mode
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {level.meta.description}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-4">
        <div className="grid lg:grid-cols-2 gap-4 lg:h-[calc(100vh-120px)]">
          <div className="flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col items-center justify-center bg-card rounded-2xl border border-border p-6">
              <MazeRenderer
                level={level}
                playerPosition={playerPosition}
                playerDirection={playerDirection}
                isRunning={isExecuting}
                signalPulse={signalPulse}
              />

              <div className="flex items-center gap-3 mt-6">
                <Button
                  size="lg"
                  className={
                    isExecuting
                      ? "bg-destructive hover:bg-destructive/90"
                      : "btn-play"
                  }
                  onClick={handleRun}>
                  {isExecuting ? (
                    <>
                      <Pause className="w-5 h-5 mr-2" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 mr-2" />
                      Run
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleReset}
                  disabled={isExecuting}
                  title="Reset">
                  <RotateCcw className="w-4 h-4" />
                </Button>

                <div className="ml-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <span>
                    Steps:{" "}
                    <strong className="text-foreground">{stepCount}</strong>
                  </span>
                  <span>
                    Blocks:{" "}
                    <strong
                      className={
                        blockCount > level.maxBlocks
                          ? "text-destructive"
                          : "text-foreground"
                      }>
                      {blockCount}/{level.maxBlocks}
                    </strong>
                  </span>
                </div>
              </div>
            </motion.div>

            <Collapsible open={isGuideOpen} onOpenChange={setIsGuideOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full flex items-center justify-between p-4 bg-card rounded-t-2xl border border-border hover:bg-accent/50">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📖</span>
                    <span className="font-semibold">Learning Guide</span>
                  </div>
                  {isGuideOpen ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="border border-t-0 border-border rounded-b-2xl overflow-hidden">
                  <InstructionPanel
                    level={level}
                    hintsUsed={sessionHintsUsed}
                    maxHints={3}
                    onUseHint={handleUseHint}
                  />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col min-h-[520px] lg:min-h-0">
            <ModeAwareEditor
              executionMode={level.executionMode}
              onTabChange={setEditorMode}
              rightSlot={
                <span
                  className={`text-sm font-medium ${blockCount > level.maxBlocks ? "text-destructive" : "text-muted-foreground"}`}>
                  {blockCount}/{level.maxBlocks}
                </span>
              }
              blocksSlot={
                <BlocklyEditor
                  key={blocklyKey}
                  level={level}
                  onCodeChange={handleCodeChange}
                  onWorkspaceReady={handleWorkspaceReady}
                  onBlockLimitExceeded={handleBlockLimitExceeded}
                />
              }
              codeSlot={
                <div className="h-full bg-muted/30 rounded-lg overflow-hidden flex flex-col">
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="flex-1 p-4 font-mono text-sm bg-transparent border-none outline-none resize-none"
                    style={{ minHeight: "300px" }}
                    placeholder={`// Write your maze code here...
// Movement commands:
moveForward();    // Move one step forward
turnLeft();       // Turn 90° left
turnRight();      // Turn 90° right

// Loops:
repeat(3) {
  moveForward();
}

repeatUntilGoal() {
  moveForward();
  turnRight();
}

// Conditions:
if (isPathAhead()) {
  moveForward();
}

if (isPathLeft()) {
  turnLeft();
  moveForward();
} else {
  turnRight();
  moveForward();
}`}
                  />
                </div>
              }
            />
          </motion.div>
        </div>
      </main>

      <ResultModal
        isOpen={showResult}
        success={resultSuccess}
        levelNumber={level.level}
        blocksUsed={blockCount}
        maxBlocks={level.maxBlocks}
        hintsUsed={sessionHintsUsed}
        difficulty={level.meta.difficulty}
        onRetry={handleRetry}
        onNextLevel={handleNextLevel}
        onClose={() => setShowResult(false)}
        hasNextLevel={hasNextLevel}
        isTestMode={isTestMode}
      />
    </div>
  );
}


