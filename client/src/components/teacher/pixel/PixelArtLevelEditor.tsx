/**
 * PixelArtLevelEditor - Admin editor untuk Pixel Art levels
 * Layer: Components / Admin
 */

import { useState, useEffect, useMemo } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExecutionModeSelector } from "@/components/teacher/ExecutionModeSelector";
import {
  ArrowLeft,
  Save,
  Play,
  Plus,
  Trash2,
  Settings,
  Blocks,
  BookOpen,
  Download,
  Upload,
  RotateCcw,
  Palette,
} from "lucide-react";
import {
  PixelArtLevelConfig,
  PixelArtBlockType,
  PIXEL_ART_BLOCK_DEFINITIONS,
  COLOR_PALETTE,
  PixelColor,
  PixelCell,
} from "@/core/config/pixelArtTypes";
import {
  Difficulty,
  EXP_REWARDS,
  ExecutionMode,
  DEFAULT_EXECUTION_MODE,
} from "@/core/config/baseTypes";
import { pixelArtLevels } from "@/data/pixelArtLevels";
import { pixelArtScenarioService } from "@/services/scenarioService";
import { toast } from "@/lib/toast";

interface EditorState {
  id: string;
  level: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedTimeSec: number;
  gridCols: number;
  gridRows: number;
  availableColors: PixelColor[];
  defaultColor: PixelColor;
  backgroundColor: PixelColor;
  maxBlocks: number;
  targetPixels: PixelCell[];
  tolerance: number;
  supportedBlocks: PixelArtBlockType[];
  initialCursorX: number;
  initialCursorY: number;
  instructions: string[];
  hints: string[];
  executionMode: ExecutionMode;
}

const ALL_BLOCKS: PixelArtBlockType[] = [
  "set_color",
  "move_to",
  "move_right",
  "move_left",
  "move_up",
  "move_down",
  "fill_pixel",
  "fill_row",
  "fill_column",
  "repeat",
  "repeat_pattern",
  "if_color",
  "fill_rect",
];

const difficultyConfig: Record<Difficulty, { color: string; label: string }> = {
  easy: { color: "bg-success text-success-foreground", label: "Easy" },
  medium: { color: "bg-warning text-warning-foreground", label: "Medium" },
  hard: { color: "bg-destructive text-destructive-foreground", label: "Hard" },
};

function getNextPixelLevelNumber(): number {
  const builtInMax = pixelArtLevels.reduce(
    (max, level) => Math.max(max, level.level),
    0,
  );
  const customMax = pixelArtScenarioService
    .getAll()
    .reduce((max, level) => Math.max(max, level.level), 0);
  return Math.max(builtInMax, customMax) + 1;
}

function createDefaultState(): EditorState {
  return {
    id: `pixel-custom-${Date.now()}`,
    level: getNextPixelLevelNumber(),
    title: "Level Baru",
    description: "Deskripsi level pixel art",
    difficulty: "easy",
    estimatedTimeSec: 90,
    gridCols: 5,
    gridRows: 5,
    availableColors: ["#FF0000", "#00FF00", "#0000FF"],
    defaultColor: "#FF0000",
    backgroundColor: "#FFFFFF",
    maxBlocks: 10,
    targetPixels: [{ x: 2, y: 2, color: "#FF0000" }],
    tolerance: 1,
    supportedBlocks: ["fill_pixel", "move_to"],
    initialCursorX: 0,
    initialCursorY: 0,
    instructions: ["Susun blok untuk menggambar target!"],
    hints: ["Pindahkan kursor ke posisi target lalu warnai."],
    executionMode: DEFAULT_EXECUTION_MODE,
  };
}

function stateToConfig(state: EditorState): PixelArtLevelConfig {
  return {
    id: state.id,
    gameType: "PIXEL_ART",
    level: state.level,
    meta: {
      title: state.title,
      description: state.description,
      difficulty: state.difficulty,
      estimatedTimeSec: state.estimatedTimeSec,
    },
    canvas: {
      gridSize: [state.gridCols, state.gridRows],
      availableColors: state.availableColors,
      defaultColor: state.defaultColor,
      backgroundColor: state.backgroundColor,
      maxBlocks: state.maxBlocks,
    },
    target: {
      pixels: state.targetPixels,
      tolerance: state.tolerance,
    },
    supportedBlocks: state.supportedBlocks,
    initialCursor: { x: state.initialCursorX, y: state.initialCursorY },
    instructions: state.instructions,
    hints: state.hints.map((h) => ({ type: "GENERAL" as const, message: h })),
    executionMode: state.executionMode,
  };
}

function configToState(config: PixelArtLevelConfig): EditorState {
  return {
    id: config.id,
    level: config.level,
    title: config.meta.title,
    description: config.meta.description,
    difficulty: config.meta.difficulty,
    estimatedTimeSec: config.meta.estimatedTimeSec,
    gridCols: config.canvas.gridSize[0],
    gridRows: config.canvas.gridSize[1],
    availableColors: config.canvas.availableColors,
    defaultColor: config.canvas.defaultColor,
    backgroundColor: config.canvas.backgroundColor,
    maxBlocks: config.canvas.maxBlocks,
    targetPixels: config.target.pixels,
    tolerance: config.target.tolerance,
    supportedBlocks: config.supportedBlocks,
    initialCursorX: config.initialCursor.x,
    initialCursorY: config.initialCursor.y,
    instructions: config.instructions,
    hints: config.hints.map((h) => h.message),
    executionMode: config.executionMode ?? DEFAULT_EXECUTION_MODE,
  };
}

function PixelArtLevelEditorContent() {
  const [, navigate] = useLocation();
  const returnTo = new URLSearchParams(window.location.search).get("returnTo");
  const { levelId } = useParams<{ levelId?: string }>();
  const [state, setState] = useState<EditorState>(createDefaultState);
  const [paintColor, setPaintColor] = useState<PixelColor>("#FF0000");
  const [numberInputs, setNumberInputs] = useState({
    gridCols: String(state.gridCols),
    gridRows: String(state.gridRows),
    maxBlocks: String(state.maxBlocks),
    initialCursorX: String(state.initialCursorX),
    initialCursorY: String(state.initialCursorY),
  });

  useEffect(() => {
    if (levelId && levelId !== "new") {
      // Custom level FIRST: edit langsung (overwrite saat save)
      const custom = pixelArtScenarioService.getById(levelId);
      if (custom) {
        setState(configToState(custom));
        return;
      }
      // Built-in level: load with original id so custom save acts as logical override
      const builtIn = pixelArtLevels.find((l) => l.id === levelId);
      if (builtIn) {
        const newState = configToState(builtIn);
        // Keep original id so custom save overrides built-in logically (no duplicate card in Studio)
        setState({ ...newState, id: levelId });
      }
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const title = params.get("name");
    const difficulty = params.get("difficulty");
    if (title || difficulty) {
      setState((prev) => ({
        ...prev,
        title: title || prev.title,
        difficulty:
          difficulty === "easy" ||
          difficulty === "medium" ||
          difficulty === "hard"
            ? difficulty
            : prev.difficulty,
      }));
    }
  }, [levelId]);

  useEffect(() => {
    setNumberInputs({
      gridCols: String(state.gridCols),
      gridRows: String(state.gridRows),
      maxBlocks: String(state.maxBlocks),
      initialCursorX: String(state.initialCursorX),
      initialCursorY: String(state.initialCursorY),
    });
  }, [state.gridCols, state.gridRows, state.maxBlocks, state.initialCursorX, state.initialCursorY]);

  const handleNumberInputChange = (
    field: "gridCols" | "gridRows" | "maxBlocks" | "initialCursorX" | "initialCursorY",
    value: string,
  ) => {
    if (!/^\d*$/.test(value)) return;
    setNumberInputs((prev) => ({ ...prev, [field]: value }));
  };

  const commitNumberInput = (
    field: "gridCols" | "gridRows" | "maxBlocks" | "initialCursorX" | "initialCursorY",
  ) => {
    const raw = numberInputs[field];
    const parsed = raw === "" ? NaN : parseInt(raw, 10);

    if (field === "gridCols" || field === "gridRows") {
      const min = 2;
      const max = 16;
      const current = state[field];
      const next = Number.isNaN(parsed) ? current : Math.max(min, Math.min(max, parsed));
      setState((p) => ({ ...p, [field]: next }));
      setNumberInputs((prev) => ({ ...prev, [field]: String(next) }));
      return;
    }

    if (field === "initialCursorX" || field === "initialCursorY") {
      const max = field === "initialCursorX" ? Math.max(0, state.gridCols - 1) : Math.max(0, state.gridRows - 1);
      const current = state[field];
      const next = Number.isNaN(parsed) ? current : Math.max(0, Math.min(max, parsed));
      setState((p) => ({ ...p, [field]: next }));
      setNumberInputs((prev) => ({ ...prev, [field]: String(next) }));
      return;
    }

    const next = Number.isNaN(parsed) ? state.maxBlocks : Math.max(1, parsed);
    setState((p) => ({ ...p, maxBlocks: next }));
    setNumberInputs((prev) => ({ ...prev, maxBlocks: String(next) }));
  };

  const targetMap = useMemo(() => {
    const m = new Map<string, PixelColor>();
    state.targetPixels.forEach((p) => m.set(`${p.x},${p.y}`, p.color));
    return m;
  }, [state.targetPixels]);

  const handleSave = () => {
    const config = stateToConfig(state);
    pixelArtScenarioService.save(config);
    toast.success("Level berhasil disimpan! 🎉");
  };

  const handleReset = () => {
    setState(createDefaultState());
    toast.info("Editor direset");
  };

  const handleTestLevel = () => {
    const config = stateToConfig(state);
    pixelArtScenarioService.save(config);
    const currentEditorPath = window.location.pathname;
    navigate(
      `/educator/preview/${config.id}?behavior=pixel&name=${encodeURIComponent(state.title)}&difficulty=${state.difficulty}&returnTo=${encodeURIComponent(currentEditorPath)}`,
    );
  };

  const handleExport = () => {
    const json = JSON.stringify(stateToConfig(state), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${state.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Level diekspor!");
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const config = JSON.parse(ev.target?.result as string);
            setState(configToState(config));
            toast.success("Level diimpor!");
          } catch {
            toast.error("File JSON tidak valid");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const togglePixel = (x: number, y: number) => {
    const exists = state.targetPixels.find((p) => p.x === x && p.y === y);
    if (exists) {
      if (exists.color === paintColor) {
        // Remove if same color clicked
        setState((prev) => ({
          ...prev,
          targetPixels: prev.targetPixels.filter(
            (p) => !(p.x === x && p.y === y),
          ),
        }));
      } else {
        // Replace color
        setState((prev) => ({
          ...prev,
          targetPixels: prev.targetPixels.map((p) =>
            p.x === x && p.y === y ? { ...p, color: paintColor } : p,
          ),
        }));
      }
    } else {
      setState((prev) => ({
        ...prev,
        targetPixels: [...prev.targetPixels, { x, y, color: paintColor }],
      }));
    }
  };

  const clearTarget = () => {
    setState((prev) => ({ ...prev, targetPixels: [] }));
  };

  const toggleAvailableColor = (hex: PixelColor) => {
    setState((prev) => ({
      ...prev,
      availableColors: prev.availableColors.includes(hex)
        ? prev.availableColors.filter((c) => c !== hex)
        : [...prev.availableColors, hex],
    }));
  };

  const toggleBlock = (block: PixelArtBlockType) => {
    setState((prev) => ({
      ...prev,
      supportedBlocks: prev.supportedBlocks.includes(block)
        ? prev.supportedBlocks.filter((b) => b !== block)
        : [...prev.supportedBlocks, block],
    }));
  };

  const cellSize = Math.min(
    Math.floor(360 / Math.max(state.gridCols, state.gridRows)),
    40,
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(returnTo || "/educator/studio")}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Palette className="w-5 h-5" /> Pixel Art Level Editor
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleImport}>
              <Upload className="w-4 h-4 mr-2" /> Import
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" /> Reset
            </Button>
            <Button variant="secondary" size="sm" onClick={handleTestLevel}>
              <Play className="w-4 h-4 mr-2" /> Test
            </Button>
            <Button size="sm" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Target Canvas Designer */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>🎯 Desainer Target Pixel Art</span>
                  <Badge variant="outline">
                    {state.targetPixels.length} pixel
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Color picker */}
                <div>
                  <Label className="text-sm mb-2 block">
                    Warna untuk menggambar:
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PALETTE.map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => setPaintColor(c.hex)}
                        className={`w-8 h-8 rounded-md border-2 transition-all ${
                          paintColor === c.hex
                            ? "border-primary scale-110 ring-2 ring-primary/30"
                            : "border-border"
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Grid editor */}
                <div className="flex justify-center p-4 bg-muted/20 rounded-lg">
                  <div
                    className="inline-grid gap-px rounded-lg overflow-hidden border-2 border-primary/30 bg-muted/40 p-1"
                    style={{
                      gridTemplateColumns: `repeat(${state.gridCols}, ${cellSize}px)`,
                    }}>
                    {Array.from({ length: state.gridRows }, (_, y) =>
                      Array.from({ length: state.gridCols }, (_, x) => {
                        const key = `${x},${y}`;
                        const color = targetMap.get(key);
                        const isCursor =
                          state.initialCursorX === x &&
                          state.initialCursorY === y;
                        return (
                          <button
                            key={key}
                            onClick={() => togglePixel(x, y)}
                            className={`rounded-sm relative hover:opacity-70 transition-opacity ${
                              isCursor
                                ? "ring-2 ring-primary ring-offset-1"
                                : ""
                            }`}
                            style={{
                              width: cellSize,
                              height: cellSize,
                              backgroundColor: color || state.backgroundColor,
                            }}
                            title={`(${x}, ${y})`}>
                            {!color && cellSize >= 28 && (
                              <span className="text-[8px] text-muted-foreground/40">
                                {x},{y}
                              </span>
                            )}
                          </button>
                        );
                      }),
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    💡 Klik cell untuk warnai. Klik warna sama untuk hapus.
                  </span>
                  <Button variant="outline" size="sm" onClick={clearTarget}>
                    <Trash2 className="w-3 h-3 mr-1" /> Bersihkan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Settings tabs */}
          <div className="space-y-4">
            <Tabs defaultValue="settings" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="settings" className="gap-1 text-xs">
                  <Settings className="w-3 h-3" /> Config
                </TabsTrigger>
                <TabsTrigger value="blocks" className="gap-1 text-xs">
                  <Blocks className="w-3 h-3" /> Blocks
                </TabsTrigger>
                <TabsTrigger value="guide" className="gap-1 text-xs">
                  <BookOpen className="w-3 h-3" /> Guide
                </TabsTrigger>
              </TabsList>

              {/* Config tab */}
              <TabsContent value="settings" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Info Level</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label>Judul</Label>
                      <Input
                        value={state.title}
                        onChange={(e) =>
                          setState((p) => ({ ...p, title: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <Label>Deskripsi</Label>
                      <Textarea
                        value={state.description}
                        onChange={(e) =>
                          setState((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label>Difficulty</Label>
                      <Select
                        value={state.difficulty}
                        onValueChange={(v: Difficulty) =>
                          setState((p) => ({ ...p, difficulty: v }))
                        }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(["easy", "medium", "hard"] as Difficulty[]).map(
                            (d) => (
                              <SelectItem key={d} value={d}>
                                <Badge className={difficultyConfig[d].color}>
                                  {difficultyConfig[d].label} - {EXP_REWARDS[d]}{" "}
                                  XP
                                </Badge>
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Kanvas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label>Lebar</Label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={numberInputs.gridCols}
                          onChange={(e) =>
                            handleNumberInputChange("gridCols", e.target.value)
                          }
                          onBlur={() => commitNumberInput("gridCols")}
                        />
                      </div>
                      <div>
                        <Label>Tinggi</Label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={numberInputs.gridRows}
                          onChange={(e) =>
                            handleNumberInputChange("gridRows", e.target.value)
                          }
                          onBlur={() => commitNumberInput("gridRows")}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label>Kursor X</Label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={numberInputs.initialCursorX}
                          onChange={(e) =>
                            handleNumberInputChange("initialCursorX", e.target.value)
                          }
                          onBlur={() => commitNumberInput("initialCursorX")}
                        />
                      </div>
                      <div>
                        <Label>Kursor Y</Label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={numberInputs.initialCursorY}
                          onChange={(e) =>
                            handleNumberInputChange("initialCursorY", e.target.value)
                          }
                          onBlur={() => commitNumberInput("initialCursorY")}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Background</Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {COLOR_PALETTE.map((c) => (
                          <button
                            key={c.hex}
                            onClick={() =>
                              setState((p) => ({
                                ...p,
                                backgroundColor: c.hex,
                              }))
                            }
                            className={`w-6 h-6 rounded border ${
                              state.backgroundColor === c.hex
                                ? "ring-2 ring-primary"
                                : "border-border"
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Max Blocks</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        value={numberInputs.maxBlocks}
                        onChange={(e) =>
                          handleNumberInputChange("maxBlocks", e.target.value)
                        }
                        onBlur={() => commitNumberInput("maxBlocks")}
                      />
                    </div>
                    <div>
                      <Label>Tolerance (0-1)</Label>
                      <Input
                        type="number"
                        step={0.05}
                        min={0}
                        max={1}
                        value={state.tolerance}
                        onChange={(e) =>
                          setState((p) => ({
                            ...p,
                            tolerance: Number(e.target.value),
                          }))
                        }
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        1 = harus 100% sama. 0.85 = boleh 85% benar.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Warna Tersedia</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-2">
                      Warna yang bisa dipakai pemain dalam blok "Pilih Warna".
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {COLOR_PALETTE.map((c) => {
                        const enabled = state.availableColors.includes(c.hex);
                        return (
                          <button
                            key={c.hex}
                            onClick={() => toggleAvailableColor(c.hex)}
                            className={`w-7 h-7 rounded border transition-all ${
                              enabled
                                ? "ring-2 ring-primary scale-110"
                                : "opacity-40 border-border"
                            }`}
                            style={{ backgroundColor: c.hex }}
                            title={c.name}
                          />
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                <ExecutionModeSelector
                  value={state.executionMode}
                  onChange={(mode) =>
                    setState((p) => ({ ...p, executionMode: mode }))
                  }
                />
              </TabsContent>

              {/* Blocks tab */}
              <TabsContent value="blocks" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      Blok yang Tersedia
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-3">
                      Pilih blok mana saja yang muncul di toolbox pemain.
                    </p>
                    <div className="space-y-1">
                      {ALL_BLOCKS.map((block) => {
                        const def = PIXEL_ART_BLOCK_DEFINITIONS[block];
                        const enabled = state.supportedBlocks.includes(block);
                        return (
                          <button
                            key={block}
                            onClick={() => toggleBlock(block)}
                            className={`w-full text-left px-3 py-2 rounded-md border transition-all flex items-center gap-2 ${
                              enabled
                                ? "border-primary/50 bg-primary/5"
                                : "border-border opacity-50"
                            }`}>
                            <span className="text-lg">{def.icon}</span>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium">
                                {def.name}
                              </div>
                              <div className="text-xs text-muted-foreground truncate">
                                {def.description}
                              </div>
                            </div>
                            <Badge variant="outline" className="text-[10px]">
                              {def.category}
                            </Badge>
                          </button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Guide tab */}
              <TabsContent value="guide" className="mt-4 space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">📋 Instruksi</CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          instructions: [...p.instructions, ""],
                        }))
                      }>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {state.instructions.map((inst, i) => (
                      <div key={i} className="flex gap-2">
                        <Input
                          value={inst}
                          onChange={(e) =>
                            setState((p) => ({
                              ...p,
                              instructions: p.instructions.map((x, j) =>
                                j === i ? e.target.value : x,
                              ),
                            }))
                          }
                          placeholder={`Instruksi ${i + 1}`}
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() =>
                            setState((p) => ({
                              ...p,
                              instructions: p.instructions.filter(
                                (_, j) => j !== i,
                              ),
                            }))
                          }>
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">💡 Bantuan</CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setState((p) => ({ ...p, hints: [...p.hints, ""] }))
                      }>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {state.hints.map((hint, i) => (
                      <div key={i} className="flex gap-2">
                        <Input
                          value={hint}
                          onChange={(e) =>
                            setState((p) => ({
                              ...p,
                              hints: p.hints.map((x, j) =>
                                j === i ? e.target.value : x,
                              ),
                            }))
                          }
                          placeholder={`Bantuan ${i + 1}`}
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() =>
                            setState((p) => ({
                              ...p,
                              hints: p.hints.filter((_, j) => j !== i),
                            }))
                          }>
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PixelArtLevelEditor() {
  return <PixelArtLevelEditorContent />;
}

