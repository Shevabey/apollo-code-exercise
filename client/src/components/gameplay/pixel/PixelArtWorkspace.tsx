/**
 * PixelArtWorkspace - Workspace utama gameplay Pixel Art
 * Layer: Components / Game
 */

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Eye,
  EyeOff,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { toast } from "@/lib/toast";

import { PixelArtLevelConfig, PixelColor } from "@/core/config/pixelArtTypes";
import { EXP_REWARDS } from "@/core/config/baseTypes";
import {
  executePixelArtCode,
  comparePixelArt,
  PixelArtStep,
} from "@/core/engine/pixelArtEngine";
import { pixelArtLevels } from "@/data/pixelArtLevels";
import { usePlayerProgress } from "@/hooks/usePlayerProgress";

import { PixelArtCanvas } from "./PixelArtCanvas";
import {
  PixelArtBlocklyEditor,
  clearPixelWorkspaceCache,
} from "./PixelArtBlocklyEditor";
import { ModeAwareEditor } from "../ModeAwareEditor";
import { pixelArtScenarioService } from "@/services/scenarioService";

function loadCustomPixelLevels(): PixelArtLevelConfig[] {
  return pixelArtScenarioService.getAll();
}

function getAllPixelLevels(): PixelArtLevelConfig[] {
  const custom = loadCustomPixelLevels();
  const levelMap = new Map<number, PixelArtLevelConfig>();
  pixelArtLevels.forEach((l) => levelMap.set(l.level, l));
  custom.forEach((l) => levelMap.set(l.level, l));
  return Array.from(levelMap.values()).sort((a, b) => a.level - b.level);
}

export function PixelArtWorkspace() {
  const [location, navigate] = useLocation();
  const { levelNumber } = useParams<{ levelNumber?: string }>();
  const queryIndex = location.indexOf("?");
  const queryString =
    queryIndex !== -1 ? location.substring(queryIndex + 1) : "";
  const searchParams = new URLSearchParams(queryString);
  const isTestMode = searchParams.get("test") === "true";
  const fromAdmin = searchParams.get("from") === "admin";
  const returnTo = searchParams.get("returnTo");

  const { completeLevel } = usePlayerProgress();

  const [code, setCode] = useState("");
  const [blockCount, setBlockCount] = useState(0);
  const [editorMode, setEditorMode] = useState<"blocks" | "code">("blocks");
  const editorModeRef = useRef<"blocks" | "code">("blocks");
  const [playerPixels, setPlayerPixels] = useState<Map<string, PixelColor>>(
    new Map(),
  );
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [_steps, setSteps] = useState<PixelArtStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [showTarget, setShowTarget] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correct: number;
    total: number;
    passed: boolean;
  } | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const [blocklyKey, setBlocklyKey] = useState(0);

  const allLevels = useMemo(() => getAllPixelLevels(), []);
  const levelNum = parseInt(levelNumber || "1");

  // Load test level or find level
  const level = useMemo<PixelArtLevelConfig | null>(() => {
    if (isTestMode) {
      try {
        const testData = sessionStorage.getItem("test-pixel-level");
        return testData ? JSON.parse(testData) : null;
      } catch {
        return null;
      }
    }
    return allLevels.find((l) => l.level === levelNum) || null;
  }, [levelNum, isTestMode, allLevels]);

  const hasNextLevel = useMemo(() => {
    if (!level) return false;
    return allLevels.some((l) => l.level > level.level);
  }, [level, allLevels]);

  // Reset state when level changes
  useEffect(() => {
    if (level) {
      setPlayerPixels(new Map());
      setCursorPos({ ...level.initialCursor });
      setSteps([]);
      setCurrentStepIdx(-1);
      setIsRunning(false);
      setShowResult(false);
      setResult(null);
      setHintsUsed(0);
      setEditorMode(level.executionMode === "code" ? "code" : "blocks");
    }
  }, [level]);

  useEffect(() => {
    editorModeRef.current = editorMode;
  }, [editorMode]);

  const handleCodeChange = useCallback((newCode: string, count: number) => {
    // Gunakan ref agar callback dari listener Blockly yang lama tetap membaca mode terbaru.
    if (editorModeRef.current === "blocks") {
      setCode(newCode);
    }
    setBlockCount(count);
  }, []);

  const handleCodeEdit = useCallback((newCode: string) => {
    setCode(newCode);
    const nonEmpty = newCode
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean).length;
    setBlockCount(nonEmpty);
  }, []);

  const handleRun = useCallback(() => {
    if (!level) {
      return;
    }

    if (!code.trim()) {
      toast.error(
        editorMode === "code"
          ? "Tulis kode dulu sebelum menjalankan!"
          : "Susun blok dulu sebelum menjalankan!",
      );
      return;
    }

    setIsRunning(true);
    setShowResult(false);
    setPlayerPixels(new Map());
    setCursorPos({ ...level.initialCursor });

    const { state, steps: execSteps } = executePixelArtCode(code, level);

    // Animate steps
    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx >= execSteps.length) {
        clearInterval(interval);
        setIsRunning(false);
        // Show result
        const compareResult = comparePixelArt(
          state.pixels,
          level.target.pixels,
          level.target.tolerance,
        );
        setResult(compareResult);
        setShowResult(true);
        setPlayerPixels(new Map(state.pixels));
        setCursorPos({ ...state.cursor });

        if (compareResult.passed && !isTestMode) {
          const exp = EXP_REWARDS[level.meta.difficulty];
          completeLevel(
            "PIXEL_ART",
            level.level,
            level.id,
            3,
            blockCount,
            hintsUsed,
            level.meta.difficulty,
          );
          toast.success(`🎉 Berhasil! +${exp} EXP`);
        } else if (!compareResult.passed) {
          toast.error(
            `Belum tepat... ${compareResult.correct}/${compareResult.total} pixel benar.`,
          );
        }
        return;
      }

      const step = execSteps[stepIdx];
      setCurrentStepIdx(stepIdx);

      // Apply step visually
      if (step.position) setCursorPos({ ...step.position });

      // Apply step visually
      setPlayerPixels((prev) => {
        const next = new Map(prev);
        if (step.type === "FILL" && step.position && step.color) {
          next.set(`${step.position.x},${step.position.y}`, step.color);
        } else if (step.type === "FILL_ROW" && step.position && step.color) {
          const [cols] = level.canvas.gridSize;
          for (let x = 0; x < cols; x++)
            next.set(`${x},${step.position.y}`, step.color);
        } else if (step.type === "FILL_COLUMN" && step.position && step.color) {
          const [, rows] = level.canvas.gridSize;
          for (let y = 0; y < rows; y++)
            next.set(`${step.position.x},${y}`, step.color);
        } else if (
          step.type === "FILL_RECT" &&
          step.position &&
          step.color &&
          step.detail
        ) {
          const [w, h] = step.detail.split("x").map(Number);
          for (let dy = 0; dy < h; dy++)
            for (let dx = 0; dx < w; dx++)
              next.set(
                `${step.position.x + dx},${step.position.y + dy}`,
                step.color,
              );
        }
        return next;
      });

      stepIdx++;
    }, 150);

    return () => clearInterval(interval);
  }, [level, code, blockCount, hintsUsed, isTestMode, completeLevel, editorMode]);

  const handleReset = useCallback(() => {
    if (!level) return;
    setPlayerPixels(new Map());
    setCursorPos({ ...level.initialCursor });
    setSteps([]);
    setCurrentStepIdx(-1);
    setIsRunning(false);
    setShowResult(false);
    setResult(null);
    // Reset editor state di SEMUA mode:
    // - Blockly workspace dibersihkan via remount key
    // - Code textarea dikosongkan
    clearPixelWorkspaceCache(level.id);
    setBlocklyKey((k) => k + 1);
    setCode("");
    setBlockCount(0);
  }, [level]);

  const handleRetry = useCallback(() => {
    if (!level) return;
    setPlayerPixels(new Map());
    setCursorPos({ ...level.initialCursor });
    setCurrentStepIdx(-1);
    setIsRunning(false);
    setShowResult(false);
    setResult(null);
  }, [level]);

  const handleNextLevel = useCallback(() => {
    if (!level) return;
    const next = allLevels.find((l) => l.level > level.level);
    if (next) {
      const suffix = returnTo
        ? `?from=admin&returnTo=${encodeURIComponent(returnTo)}`
        : "?from=admin";
      navigate(`/educator/pixel/play/${next.level}${suffix}`);
    }
  }, [level, allLevels, navigate, returnTo]);

  const handleBack = useCallback(() => {
    if (returnTo) {
      navigate(returnTo);
    } else if (fromAdmin) {
      navigate("/educator/studio");
    } else {
      navigate("/educator/studio");
    }
  }, [fromAdmin, navigate, returnTo]);

  if (!level) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-lg font-medium">Level tidak ditemukan</p>
            <Button
              onClick={() => navigate(returnTo || "/educator/studio")}
              className="mt-4">
              Kembali
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold">{level.meta.title}</h1>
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

      {/* Main Content */}
      <div className="container mx-auto px-4 py-4">
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Left: Canvas & Controls */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <PixelArtCanvas
                  level={level}
                  playerPixels={playerPixels}
                  cursorPosition={cursorPos}
                  showTarget={showTarget}
                  currentStep={currentStepIdx}
                  isRunning={isRunning}
                />
              </CardContent>
            </Card>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <Button
                onClick={handleRun}
                disabled={isRunning}
                className="flex-1">
                <Play className="w-4 h-4 mr-1" /> Jalankan
              </Button>
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={isRunning}>
                <RotateCcw className="w-4 h-4 mr-1" /> Reset
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTarget(!showTarget)}>
                {showTarget ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </Button>
            </div>

            {/* Result */}
            {showResult && result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}>
                <Card
                  className={
                    result.passed
                      ? "border-green-400 bg-green-50"
                      : "border-red-400 bg-red-50"
                  }>
                  <CardContent className="p-4">
                    <div className="text-center space-y-2">
                      <p className="text-2xl">{result.passed ? "🎉" : "😢"}</p>
                      <p className="font-bold text-lg">
                        {result.passed ? "Berhasil!" : "Belum Tepat"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {result.correct}/{result.total} pixel benar (
                        {result.score}%)
                      </p>
                      <div className="flex gap-2 justify-center mt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleRetry}>
                          Coba Lagi
                        </Button>
                        {result.passed && hasNextLevel && (
                          <Button size="sm" onClick={handleNextLevel}>
                            Level Berikutnya →
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Instructions & Hints */}
            <Collapsible open={showHints} onOpenChange={setShowHints}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between">
                  <span className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" /> Instruksi & Bantuan
                  </span>
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Card className="mt-2">
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h4 className="font-semibold text-sm mb-1">
                        📋 Instruksi:
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {level.instructions.map((inst, i) => (
                          <li key={i}>• {inst}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm mb-1">
                        💡 Bantuan:
                      </h4>
                      {level.hints.map((hint, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          className="mr-2 mb-2 text-xs"
                          onClick={() => {
                            setHintsUsed((h) => Math.max(h, i + 1));
                            toast.info(hint.message);
                          }}>
                          Bantuan {i + 1}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Right: Blocks + Code Editor */}
          <div>
            <Card className="h-[600px]">
              <ModeAwareEditor
                executionMode={level.executionMode}
                onTabChange={setEditorMode}
                rightSlot={
                  <span className="text-sm font-medium text-muted-foreground">
                    {blockCount}/{level.canvas.maxBlocks}
                  </span>
                }
                blocksSlot={
                  editorMode === "blocks" ? (
                    <PixelArtBlocklyEditor
                      key={blocklyKey}
                      level={level}
                      syncCode={true}
                      onCodeChange={handleCodeChange}
                    />
                  ) : (
                    <div className="h-full" />
                  )
                }
                codeSlot={
                  <div className="relative z-10 h-full bg-muted/30 rounded-lg p-4 font-mono text-sm overflow-hidden pointer-events-auto">
                    <textarea
                      value={code}
                      onChange={(e) => handleCodeEdit(e.target.value)}
                      className="w-full h-full bg-transparent resize-none focus:outline-none text-foreground/80 font-mono text-sm p-2 overflow-y-auto pointer-events-auto"
                      spellCheck={false}
                      placeholder={`SET_COLOR #FF0000
MOVE_TO 1 1
FILL_PIXEL
REPEAT 3
MOVE_RIGHT
FILL_PIXEL
END_REPEAT`}
                    />
                  </div>
                }
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


