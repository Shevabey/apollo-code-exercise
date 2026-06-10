import { useState, useCallback, useMemo, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import {
  LevelEditorState,
  createDefaultEditorState,
  editorStateToLevelConfig,
  levelConfigToEditorState,
  GridCell,
} from "@/types/admin";
import { BlockType, Direction } from "@/core/config/gameTypes";
import { useCustomLevels } from "@/hooks/useCustomLevels";
import { mazeLevels } from "@/data/levels";
import { GridEditor } from "./GridEditor";
import { BlockSelector } from "./BlockSelector";
import { LearningGuideEditor } from "./LearningGuideEditor";
import { ExecutionModeSelector } from "../ExecutionModeSelector";
import { ExecutionMode } from "@/core/config/baseTypes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/lib/toast";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Play,
  Settings,
  Blocks,
  BookOpen,
  Grid3X3,
  Download,
  Upload,
  AlertTriangle,
} from "lucide-react";

// Tool definitions with emojis
const tools = [
  { id: "path" as const, emoji: "🟨", label: "Path", color: "bg-maze-path" },
  { id: "wall" as const, emoji: "🧱", label: "Wall", color: "bg-maze-wall" },
  {
    id: "player" as const,
    emoji: "🧑",
    label: "Player",
    color: "bg-maze-player",
  },
  { id: "goal" as const, emoji: "🚩", label: "Goal", color: "bg-maze-goal" },
  {
    id: "empty" as const,
    emoji: "🧹",
    label: "Erase",
    color: "bg-muted-foreground/20",
  },
];

// Difficulty color mapping (no emoji icons, just colored dots)
const difficultyConfig = {
  easy: { color: "bg-success text-success-foreground", label: "Easy" },
  medium: { color: "bg-warning text-warning-foreground", label: "Medium" },
  hard: { color: "bg-destructive text-destructive-foreground", label: "Hard" },
};

function LevelEditorContent() {
  const [, navigate] = useLocation();
  const returnTo = new URLSearchParams(window.location.search).get("returnTo");
  const { levelId } = useParams<{ levelId: string }>();
  const editLevelId = levelId && levelId !== "new" ? levelId : null;
  const isEditing = !!editLevelId;

  const { customLevels, saveLevel, getLevel } = useCustomLevels();

  const [editorState, setEditorState] = useState<LevelEditorState>(() => {
    if (editLevelId) {
      // Custom level: edit langsung (overwrite saat save)
      const customLevel = getLevel(editLevelId);
      if (customLevel) {
        return levelConfigToEditorState(customLevel);
      }
      // Built-in level: load with original id so custom save acts as logical override
      const builtInLevel = mazeLevels.find((l) => l.id === editLevelId);
      if (builtInLevel) {
        const state = levelConfigToEditorState(builtInLevel);
        // Keep original id so custom save overrides built-in entry logically (no duplicate card in Studio)
        return { ...state, id: editLevelId };
      }
    }
    const initialState = createDefaultEditorState();
    const params = new URLSearchParams(window.location.search);
    const title = params.get("name");
    const difficulty = params.get("difficulty");
    return {
      ...initialState,
      title: title || initialState.title,
      difficulty:
        difficulty === "easy" || difficulty === "medium" || difficulty === "hard"
          ? difficulty
          : initialState.difficulty,
    };
  });

  // Re-load jika levelId berubah (mis. user pindah dari /new ke /level/:id tanpa unmount)
  useEffect(() => {
    if (!editLevelId) return;
    const customLevel = getLevel(editLevelId);
    if (customLevel) {
      setEditorState(levelConfigToEditorState(customLevel));
      return;
    }
    const builtInLevel = mazeLevels.find((l) => l.id === editLevelId);
    if (builtInLevel) {
      const s = levelConfigToEditorState(builtInLevel);
      // Keep original id so save/test updates one logical item
      setEditorState({ ...s, id: editLevelId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editLevelId]);

  const [selectedTool, setSelectedTool] = useState<
    "path" | "wall" | "player" | "goal" | "empty"
  >("path");
  const [numberInputs, setNumberInputs] = useState({
    gridWidth: String(editorState.gridWidth),
    gridHeight: String(editorState.gridHeight),
    maxBlocks: String(editorState.maxBlocks),
    maxSteps: String(editorState.maxSteps),
  });

  // No duplicate validation - levels can share the same number (custom overrides built-in)
  useEffect(() => {
    setNumberInputs({
      gridWidth: String(editorState.gridWidth),
      gridHeight: String(editorState.gridHeight),
      maxBlocks: String(editorState.maxBlocks),
      maxSteps: String(editorState.maxSteps),
    });
  }, [editorState.gridWidth, editorState.gridHeight, editorState.maxBlocks, editorState.maxSteps]);

  const updateGrid = useCallback(
    (width: number, height: number) => {
      const newGrid: GridCell[][] = Array(height)
        .fill(null)
        .map((_, y) =>
          Array(width)
            .fill(null)
            .map((_, x) => {
              // Preserve existing cells if within bounds
              if (editorState.grid[y]?.[x]) {
                return { ...editorState.grid[y][x] };
              }
              return { x, y, type: "empty" as const };
            }),
        );

      // Adjust player/goal positions if out of bounds
      let playerPos = editorState.playerPosition;
      let goalPos = editorState.goalPosition;

      if (playerPos[0] >= width || playerPos[1] >= height) {
        playerPos = [0, 0];
        newGrid[0][0].type = "player";
      }

      if (goalPos[0] >= width || goalPos[1] >= height) {
        goalPos = [width - 1, height - 1];
        newGrid[height - 1][width - 1].type = "goal";
      }

      setEditorState((prev) => ({
        ...prev,
        gridWidth: width,
        gridHeight: height,
        grid: newGrid,
        playerPosition: playerPos,
        goalPosition: goalPos,
      }));
    },
    [editorState.grid, editorState.playerPosition, editorState.goalPosition],
  );

  const handleCellClick = useCallback(
    (x: number, y: number) => {
      setEditorState((prev) => {
        const newGrid = prev.grid.map((row) =>
          row.map((cell) => ({ ...cell })),
        );

        if (selectedTool === "player") {
          // Clear old player position
          prev.grid.forEach((row, ry) => {
            row.forEach((cell, rx) => {
              if (cell.type === "player") {
                newGrid[ry][rx].type = "path";
              }
            });
          });
          newGrid[y][x].type = "player";
          return {
            ...prev,
            grid: newGrid,
            playerPosition: [x, y] as [number, number],
          };
        }

        if (selectedTool === "goal") {
          // Clear old goal position
          prev.grid.forEach((row, ry) => {
            row.forEach((cell, rx) => {
              if (cell.type === "goal") {
                newGrid[ry][rx].type = "path";
              }
            });
          });
          newGrid[y][x].type = "goal";
          return {
            ...prev,
            grid: newGrid,
            goalPosition: [x, y] as [number, number],
          };
        }

        newGrid[y][x].type = selectedTool;
        return { ...prev, grid: newGrid };
      });
    },
    [selectedTool],
  );

  const handleCellDrag = useCallback(
    (x: number, y: number) => {
      if (selectedTool === "player" || selectedTool === "goal") return;
      handleCellClick(x, y);
    },
    [selectedTool, handleCellClick],
  );

  const handleReset = () => {
    setEditorState(createDefaultEditorState());
    toast.info("Level reset to defaults");
  };

  const handleSave = () => {
    const levelConfig = editorStateToLevelConfig(editorState);
    saveLevel(levelConfig);
    toast.success("Level saved successfully! 🎉");
  };

  const handleTestChallenge = () => {
    const levelConfig = editorStateToLevelConfig(editorState);
    // Save first so the level exists when the workspace loads
    saveLevel(levelConfig);
    const currentEditorPath = window.location.pathname;
    navigate(
      `/educator/preview/${levelConfig.id}?behavior=maze&name=${encodeURIComponent(editorState.title)}&difficulty=${editorState.difficulty}&returnTo=${encodeURIComponent(currentEditorPath)}`,
    );
  };

  const handleExport = () => {
    const json = JSON.stringify(editorStateToLevelConfig(editorState), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${editorState.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Level exported!");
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
            setEditorState(levelConfigToEditorState(config));
            toast.success("Level imported!");
          } catch {
            toast.error("Invalid JSON file");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleNumberInputChange = (
    field: "gridWidth" | "gridHeight" | "maxBlocks" | "maxSteps",
    value: string,
  ) => {
    if (!/^\d*$/.test(value)) return;
    setNumberInputs((prev) => ({ ...prev, [field]: value }));
  };

  const commitNumberInput = (
    field: "gridWidth" | "gridHeight" | "maxBlocks" | "maxSteps",
  ) => {
    const raw = numberInputs[field];
    const parsed = raw === "" ? NaN : parseInt(raw, 10);

    if (field === "gridWidth") {
      const width = Number.isNaN(parsed) ? editorState.gridWidth : Math.max(2, Math.min(15, parsed));
      updateGrid(width, editorState.gridHeight);
      setNumberInputs((prev) => ({ ...prev, gridWidth: String(width) }));
      return;
    }

    if (field === "gridHeight") {
      const height = Number.isNaN(parsed) ? editorState.gridHeight : Math.max(2, Math.min(15, parsed));
      updateGrid(editorState.gridWidth, height);
      setNumberInputs((prev) => ({ ...prev, gridHeight: String(height) }));
      return;
    }

    const nextValue = Number.isNaN(parsed) ? editorState[field] : Math.max(1, parsed);
    setEditorState((prev) => ({ ...prev, [field]: nextValue }));
    setNumberInputs((prev) => ({ ...prev, [field]: String(nextValue) }));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(returnTo || "/educator/studio")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-bold text-foreground">
              ✏️ {isEditing ? "Edit Maze Level" : "Maze Level Baru"}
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
            <Button variant="secondary" size="sm" onClick={handleTestChallenge}>
              <Play className="w-4 h-4 mr-2" /> Test
            </Button>
            <Button size="sm" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" /> Save
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Grid Editor */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tools */}
            <Card>
              <CardContent className="pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground mr-2">
                    🔧 Tools:
                  </span>
                  {tools.map((tool) => (
                    <Button
                      key={tool.id}
                      variant={selectedTool === tool.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTool(tool.id)}
                      className="gap-2">
                      <span className="text-base">{tool.emoji}</span>
                      {tool.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Grid */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Grid3X3 className="w-5 h-5" />
                  🗺️ Maze Grid
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center overflow-auto p-4">
                  <GridEditor
                    grid={editorState.grid}
                    selectedTool={selectedTool}
                    onCellClick={handleCellClick}
                    onCellDrag={handleCellDrag}
                    playerDirection={editorState.playerDirection}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Settings */}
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

              <TabsContent value="settings" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">📋 Level Info</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Level Name</Label>
                      <Input
                        value={editorState.title}
                        onChange={(e) =>
                          setEditorState((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        placeholder="Level title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={editorState.description}
                        onChange={(e) =>
                          setEditorState((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Level description"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Difficulty</Label>
                      <Select
                        value={editorState.difficulty}
                        onValueChange={(v) =>
                          setEditorState((prev) => ({
                            ...prev,
                            difficulty: v as any,
                          }))
                        }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-success" />
                              Easy
                            </span>
                          </SelectItem>
                          <SelectItem value="medium">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-warning" />
                              Medium
                            </span>
                          </SelectItem>
                          <SelectItem value="hard">
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-destructive" />
                              Hard
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Current difficulty badge */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        Current:
                      </span>
                      <Badge
                        className={
                          difficultyConfig[editorState.difficulty]?.color ||
                          "bg-muted"
                        }>
                        {difficultyConfig[editorState.difficulty]?.label ||
                          editorState.difficulty}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      📐 Grid Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Width (2-15)</Label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={numberInputs.gridWidth}
                          onChange={(e) =>
                            handleNumberInputChange("gridWidth", e.target.value)
                          }
                          onBlur={() => commitNumberInput("gridWidth")}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Height (2-15)</Label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={numberInputs.gridHeight}
                          onChange={(e) =>
                            handleNumberInputChange(
                              "gridHeight",
                              e.target.value,
                            )
                          }
                          onBlur={() => commitNumberInput("gridHeight")}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Player Direction</Label>
                      <Select
                        value={editorState.playerDirection}
                        onValueChange={(v) =>
                          setEditorState((prev) => ({
                            ...prev,
                            playerDirection: v as Direction,
                          }))
                        }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NORTH">⬆️ North</SelectItem>
                          <SelectItem value="EAST">➡️ East</SelectItem>
                          <SelectItem value="SOUTH">⬇️ South</SelectItem>
                          <SelectItem value="WEST">⬅️ West</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">📏 Rules</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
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
                      <div className="space-y-2">
                        <Label>Max Steps</Label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={numberInputs.maxSteps}
                          onChange={(e) =>
                            handleNumberInputChange("maxSteps", e.target.value)
                          }
                          onBlur={() => commitNumberInput("maxSteps")}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Allow Collision</Label>
                      <Switch
                        checked={editorState.allowCollision}
                        onCheckedChange={(v) =>
                          setEditorState((prev) => ({
                            ...prev,
                            allowCollision: v,
                          }))
                        }
                      />
                    </div>
                  </CardContent>
                </Card>

                <ExecutionModeSelector
                  value={editorState.executionMode}
                  onChange={(mode: ExecutionMode) =>
                    setEditorState((prev) => ({ ...prev, executionMode: mode }))
                  }
                />

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">✨ Effects</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>🎬 Animations</Label>
                      <Switch
                        checked={editorState.animations}
                        onCheckedChange={(v) =>
                          setEditorState((prev) => ({ ...prev, animations: v }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>🔊 Sounds</Label>
                      <Switch
                        checked={editorState.sounds}
                        onCheckedChange={(v) =>
                          setEditorState((prev) => ({ ...prev, sounds: v }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>📡 Signal Pulse</Label>
                      <Switch
                        checked={editorState.signalPulse}
                        onCheckedChange={(v) =>
                          setEditorState((prev) => ({
                            ...prev,
                            signalPulse: v,
                          }))
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="blocks" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      🧩 Available Blocks
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <BlockSelector
                      selectedBlocks={editorState.supportedBlocks}
                      onBlocksChange={(blocks) =>
                        setEditorState((prev) => ({
                          ...prev,
                          supportedBlocks: blocks,
                        }))
                      }
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="guide" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      📚 Learning Guide
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <LearningGuideEditor
                      instructions={editorState.instructions}
                      hints={editorState.hints}
                      onInstructionsChange={(instructions) =>
                        setEditorState((prev) => ({ ...prev, instructions }))
                      }
                      onHintsChange={(hints) =>
                        setEditorState((prev) => ({ ...prev, hints }))
                      }
                    />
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

export function LevelEditor() {
  return <LevelEditorContent />;
}


