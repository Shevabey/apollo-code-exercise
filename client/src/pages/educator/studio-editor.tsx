import { Link, useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import BlocklyEditor, { type EditorMode } from "@/components/blockly-editor";
import MazeGridEditor, { type CellType } from "@/components/maze-grid-editor";
import {
  ArrowLeft,
  Save,
  Eye,
  Puzzle,
  Grid3X3,
  User,
  Plus,
  Rocket,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Check,
  LayoutGrid,
  Blocks,
  Play,
  Terminal,
  X,
} from "lucide-react";
import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type BehaviorType, BEHAVIOR_CONFIG } from "@/data/mock";
import {
  BLOCKS_BY_BEHAVIOR,
  BLOCK_CONFIG,
  getDefaultBlocks,
  type Difficulty,
  type BlockDefinition,
} from "@/data/blockly-config";

const behaviorIcons: Record<string, any> = {
  maze: Puzzle,
  pixel: Grid3X3,
  pose: User,
};

type BlockPreset = 'easy' | 'medium' | 'hard' | 'custom';

export default function EducatorStudioEditorPage() {
  const params = useParams<{ id: string }>();
  const [location, navigate] = useLocation();
  const isNew = params.id.startsWith('new-');

  // Get query parameters for context
  const queryIndex = location.indexOf('?');
  const queryString = queryIndex !== -1 ? location.substring(queryIndex + 1) : '';
  const searchParams = new URLSearchParams(queryString);

  const initialBehavior = (searchParams.get('behavior') as BehaviorType) || 'maze';
  const initialName = searchParams.get('name') ? decodeURIComponent(searchParams.get('name')!) : '';
  const initialGradeLevel = searchParams.get('gradeLevel') || 'Level 5-8';
  const initialDifficulty = searchParams.get('difficulty') || 'easy';
  const initialXp = parseInt(searchParams.get('xp') || '0', 10);
  const lessonId = searchParams.get('lessonId');
  const moduleId = searchParams.get('moduleId');

  const [itemName, setItemName] = useState(isNew ? initialName : 'Maze Level 1');
  const [behaviorType, setBehaviorType] = useState<BehaviorType>(isNew ? initialBehavior : 'maze');
  const [gradeLevel, setGradeLevel] = useState(isNew ? initialGradeLevel : 'Level 5-8');
  const [difficulty, setDifficulty] = useState(isNew ? initialDifficulty : 'easy');
  const [xpReward, setXpReward] = useState(isNew ? initialXp : 0);
  const [gridSize, setGridSize] = useState(5);
  const [viewMode, setViewMode] = useState<EditorMode>(() => {
    if (difficulty === 'hard') return 'dual';
    return 'block';
  });
  const [blocks, setBlocks] = useState<string[]>([]);
  const [blocklyCode, setBlocklyCode] = useState<string>('');

  // Block configuration state
  const [blockPreset, setBlockPreset] = useState<BlockPreset>(difficulty as BlockPreset);
  const [selectedBlocks, setSelectedBlocks] = useState<string[]>(() =>
    getDefaultBlocks(initialBehavior, initialDifficulty as Difficulty)
  );
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [centerTab, setCenterTab] = useState<'design' | 'blocks' | 'preview'>('design');
  const [mazeGrid, setMazeGrid] = useState<CellType[][] | undefined>(undefined);
  const [consoleOutput, setConsoleOutput] = useState<Array<{ type: string; text: string }>>([]);

  // Get all available blocks for current behavior
  const allBlocks = useMemo(() => BLOCKS_BY_BEHAVIOR[behaviorType] || {}, [behaviorType]);

  // Group blocks by category
  const blocksByCategory = useMemo(() => {
    const categories: Record<string, { colour: string; blocks: Array<{ type: string } & BlockDefinition> }> = {};
    Object.entries(allBlocks).forEach(([type, def]) => {
      if (!categories[def.category]) {
        categories[def.category] = { colour: def.colour, blocks: [] };
      }
      categories[def.category].blocks.push({ ...def, type });
    });
    return categories;
  }, [allBlocks]);

  const totalBlocks = Object.keys(allBlocks).length;

  // Handle behavior change
  const handleBehaviorChange = useCallback((type: BehaviorType) => {
    setBehaviorType(type);
    const defaults = getDefaultBlocks(type, difficulty as Difficulty);
    setSelectedBlocks(defaults);
    setBlockPreset(difficulty as BlockPreset);
  }, [difficulty]);

  // Handle preset change
  const handlePresetChange = useCallback((preset: BlockPreset) => {
    setBlockPreset(preset);
    if (preset !== 'custom') {
      const defaults = getDefaultBlocks(behaviorType, preset as Difficulty);
      setSelectedBlocks(defaults);
      setDifficulty(preset);
    }
  }, [behaviorType]);

  // Toggle individual block
  const toggleBlock = useCallback((blockType: string) => {
    setSelectedBlocks(prev => {
      const newBlocks = prev.includes(blockType)
        ? prev.filter(b => b !== blockType)
        : [...prev, blockType];
      setBlockPreset('custom');
      return newBlocks;
    });
  }, []);

  // Toggle entire category
  const toggleCategory = useCallback((categoryBlocks: string[]) => {
    setSelectedBlocks(prev => {
      const allSelected = categoryBlocks.every(b => prev.includes(b));
      if (allSelected) {
        return prev.filter(b => !categoryBlocks.includes(b));
      } else {
        const merged = prev.concat(categoryBlocks.filter(b => !prev.includes(b)));
        return merged;
      }
    });
    setBlockPreset('custom');
  }, []);

  // Toggle category collapse
  const toggleCategoryCollapse = useCallback((category: string) => {
    setCollapsedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  }, []);

  // Reset to default
  const resetToDefault = useCallback(() => {
    const defaults = getDefaultBlocks(behaviorType, difficulty as Difficulty);
    setSelectedBlocks(defaults);
    setBlockPreset(difficulty as BlockPreset);
  }, [behaviorType, difficulty]);

  const handleSave = () => {
    if (moduleId && lessonId) {
      navigate(`/educator/module/${moduleId}`);
    } else {
      navigate('/educator/studio');
    }
  };

  const handleBack = () => {
    if (moduleId && lessonId) {
      navigate(`/educator/module/${moduleId}`);
    } else {
      navigate('/educator/studio');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Rocket className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Apollo <span className="text-primary">Junior</span></span>
            <Badge variant="secondary">Studio</Badge>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-16">
        {/* Action Section */}
        <div className="border-b border-border bg-muted/50 px-4 py-3">
          <div className="container mx-auto space-y-2">
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={handleBack}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="space-y-1">
                  <h2 className="font-semibold text-sm text-foreground">
                    {isNew ? 'Buat Exercise Baru' : 'Edit Exercise'}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {isNew ? 'Konfigurasi exercise dan blok yang diizinkan' : 'Edit: Modifikasi Exercise'}
                  </p>
                </div>
              </div>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: isNew ? '66%' : '100%' }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>

        {/* Editor Content */}
        <div className="h-[calc(100vh-8.5rem)] flex flex-col lg:flex-row">
          {/* Left Panel: Settings + Block Config */}
          <div className="lg:w-80 xl:w-96 border-b lg:border-b-0 lg:border-r border-border bg-muted/30 overflow-auto flex-shrink-0">
            <div className="p-4 space-y-5">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="itemName" className="text-sm font-medium">Nama Exercise</Label>
                <Input
                  id="itemName"
                  placeholder="Contoh: Maze Level 1"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  data-testid="input-item-name"
                />
              </div>

              {/* Behavior Type */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Tipe Behavior</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(behaviorIcons) as BehaviorType[]).map((type) => {
                    const Icon = behaviorIcons[type];
                    const config = BEHAVIOR_CONFIG[type];
                    if (!config) return null;
                    return (
                      <Button
                        key={type}
                        variant={behaviorType === type ? 'default' : 'outline'}
                        className="flex-col h-auto py-2.5 gap-1"
                        onClick={() => handleBehaviorChange(type)}
                        data-testid={`button-behavior-${type}`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs">{config.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Grid Size (for maze/pixel) */}
              {(behaviorType === 'maze' || behaviorType === 'pixel') && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Ukuran Grid</Label>
                    <span className="text-sm text-muted-foreground font-mono">{gridSize}×{gridSize}</span>
                  </div>
                  <Slider
                    value={[gridSize]}
                    onValueChange={([value]) => setGridSize(value)}
                    min={3}
                    max={10}
                    step={1}
                    data-testid="slider-grid-size"
                  />
                </div>
              )}


              {/* Mode Tampilan */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Mode Tampilan</Label>
                <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as EditorMode)}>
                  <TabsList className="w-full grid grid-cols-3">
                    <TabsTrigger value="block" className="text-xs">🧩 Blok</TabsTrigger>
                    <TabsTrigger value="dual" className="text-xs">🔄 Dual</TabsTrigger>
                    <TabsTrigger value="code" className="text-xs">💻 Kode</TabsTrigger>
                  </TabsList>
                </Tabs>
                <p className="text-[10px] text-muted-foreground">
                  {viewMode === 'block' && 'Siswa hanya menggunakan blok (SD)'}
                  {viewMode === 'dual' && 'Siswa bisa pilih blok atau kode Python (SMP)'}
                  {viewMode === 'code' && 'Siswa menulis kode Python langsung (SMA)'}
                </p>
              </div>

              {/* Divider */}
              <div className="border-t border-border" />

              {/* ===== BLOCK CONFIGURATION ===== */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">Blok yang Diizinkan</Label>
                  <Badge variant="secondary" className="text-xs font-mono">
                    {selectedBlocks.length}/{totalBlocks}
                  </Badge>
                </div>

                {/* Preset Dropdown */}
                <div className="flex gap-2">
                  {(['easy', 'medium', 'hard'] as const).map((preset) => (
                    <Button
                      key={preset}
                      variant={blockPreset === preset ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1 text-xs capitalize"
                      onClick={() => handlePresetChange(preset)}
                    >
                      {preset === 'easy' ? 'Mudah' : preset === 'medium' ? 'Sedang' : 'Sulit'}
                    </Button>
                  ))}
                </div>

                {blockPreset === 'custom' && (
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      ✏️ Custom
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs gap-1"
                      onClick={resetToDefault}
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </Button>
                  </div>
                )}

                {/* Block Categories with Checkboxes */}
                <div className="space-y-1">
                  {Object.entries(blocksByCategory).map(([category, { blocks: categoryBlocks }]) => {
                    const blockTypes = categoryBlocks.map(b => b.type);
                    const allSelected = blockTypes.every(t => selectedBlocks.includes(t));
                    const someSelected = blockTypes.some(t => selectedBlocks.includes(t));
                    const isCollapsed = collapsedCategories[category];

                    return (
                      <div key={category} className="rounded-lg border border-border overflow-hidden">
                        {/* Category Header */}
                        <button
                          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-muted/50 transition-colors text-left"
                          onClick={() => toggleCategoryCollapse(category)}
                        >
                          {isCollapsed ? (
                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                          )}
                          <span className="text-xs font-semibold flex-1">{category}</span>
                          <button
                            className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${allSelected
                              ? 'bg-primary border-primary'
                              : someSelected
                                ? 'bg-primary/30 border-primary'
                                : 'border-muted-foreground/40'
                              }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCategory(blockTypes);
                            }}
                          >
                            {allSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                            {someSelected && !allSelected && (
                              <div className="w-2 h-0.5 bg-primary rounded" />
                            )}
                          </button>
                        </button>

                        {/* Block Items */}
                        <AnimatePresence>
                          {!isCollapsed && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="overflow-hidden"
                            >
                              <div className="px-2 pb-2 space-y-0.5">
                                {categoryBlocks.map((block) => {
                                  const isSelected = selectedBlocks.includes(block.type);
                                  return (
                                    <button
                                      key={block.type}
                                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-left transition-all text-xs ${isSelected
                                        ? 'bg-primary/10 text-foreground'
                                        : 'text-muted-foreground hover:bg-muted/50'
                                        }`}
                                      onClick={() => toggleBlock(block.type)}
                                    >
                                      <div
                                        className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isSelected
                                          ? 'bg-primary border-primary'
                                          : 'border-muted-foreground/40'
                                          }`}
                                      >
                                        {isSelected && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
                                      </div>
                                      <span className="flex-shrink-0">{block.emoji}</span>
                                      <span className="truncate">{block.displayName}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Center: Tabbed Editor Area */}
          <div className="flex-1 bg-background overflow-hidden flex flex-col">
            {
              /* Editor Mode — Tabbed */
              <>
                {/* Center Tabs */}
                {(behaviorType === 'maze' || behaviorType === 'pixel') && (
                  <div className="flex items-center gap-1 px-4 pt-3 pb-1">
                    <Button
                      variant={centerTab === 'design' ? 'default' : 'ghost'}
                      size="sm"
                      className="gap-1.5 text-xs h-8"
                      onClick={() => setCenterTab('design')}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      Level Design
                    </Button>
                    <Button
                      variant={centerTab === 'blocks' ? 'default' : 'ghost'}
                      size="sm"
                      className="gap-1.5 text-xs h-8"
                      onClick={() => setCenterTab('blocks')}
                    >
                      <Blocks className="w-3.5 h-3.5" />
                      Blok Editor
                    </Button>
                    <Button
                      variant={centerTab === 'preview' ? 'default' : 'ghost'}
                      size="sm"
                      className="gap-1.5 text-xs h-8"
                      onClick={() => setCenterTab('preview')}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </Button>
                    <div className="flex-1" />
                    {centerTab === 'design' && (
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground">Grid</Label>
                        <div className="w-24">
                          <Slider
                            value={[gridSize]}
                            onValueChange={([value]) => setGridSize(value)}
                            min={3}
                            max={10}
                            step={1}
                          />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground w-8">{gridSize}×{gridSize}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex-1 p-4 pt-2 flex flex-col overflow-hidden">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex-1 flex flex-col"
                  >
                    {/* Level Design Tab — Maze/Pixel Grid */}
                    {centerTab === 'design' && (behaviorType === 'maze' || behaviorType === 'pixel') && (
                      <div className="flex-1 rounded-lg border border-border bg-muted/10 overflow-hidden">
                        <MazeGridEditor
                          gridSize={gridSize}
                          initialGrid={mazeGrid}
                          onGridChange={setMazeGrid}
                        />
                      </div>
                    )}

                    {/* Blocks Tab or non-grid behaviors */}
                    {centerTab !== 'preview' && (centerTab === 'blocks' || (behaviorType !== 'maze' && behaviorType !== 'pixel')) && (
                      <>
                        <div className="flex-1 rounded-lg overflow-hidden border border-border">
                          <BlocklyEditor
                            behavior={behaviorType}
                            difficulty={difficulty as 'easy' | 'medium' | 'hard'}
                            allowedBlocks={selectedBlocks}
                            onCodeChange={setBlocklyCode}
                            onBlocksChange={setBlocks}
                            mode={viewMode}
                          />
                        </div>
                        {/* Quick Actions */}
                        <div className="mt-3 flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5"
                            onClick={() => window.location.reload()}
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reset
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5"
                          >
                            <Puzzle className="w-3 h-3" />
                            Template
                          </Button>
                          <div className="flex-1" />
                          <Badge variant="outline" className="text-xs font-mono self-center">
                            {blocks.length} blocks used
                          </Badge>
                        </div>
                      </>
                    )}

                    {/* Preview Tab — Interactive Try-It Zone */}
                    {centerTab === 'preview' && (
                      <div className="flex-1 flex flex-col overflow-hidden rounded-lg border border-border">
                        {/* Try-It Header */}
                        <div className="flex items-center gap-2 px-4 py-1 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border-b border-border">
                          <Play className="w-4 h-4 text-emerald-600" />
                          <span className="text-sm font-semibold">Coba Exercise</span>
                          <span className="text-xs text-muted-foreground">— Rasakan seperti siswa</span>
                          <div className="flex-1" />
                          <Badge variant="outline" className="text-xs">
                            {viewMode === 'block' ? '🧩 Blok' : viewMode === 'dual' ? '🔄 Dual' : '💻 Kode'}
                          </Badge>
                        </div>

                        {/* Main: Workspace (left) | Maze + Console (right) */}
                        <div className="flex-1 flex flex-row overflow-hidden">
                          {/* Left: Workspace — takes majority of space */}
                          <div className="flex-[3] min-w-0 overflow-hidden">
                            <BlocklyEditor
                              behavior={behaviorType}
                              difficulty={difficulty as 'easy' | 'medium' | 'hard'}
                              allowedBlocks={selectedBlocks}
                              onCodeChange={(code) => setBlocklyCode(code)}
                              onBlocksChange={(b) => setBlocks(b)}
                              mode={viewMode}
                            />
                          </div>

                          {/* Right: Maze (top) + Console (bottom) — stacked */}
                          <div className="flex-[2] min-w-[220px] max-w-[340px] border-l border-border flex flex-col overflow-hidden">
                            {/* Maze Grid Visualization */}
                            {(behaviorType === 'maze' || behaviorType === 'pixel') && (
                              <div className="flex-1 min-h-0 border-b border-border bg-muted/10 overflow-auto">
                                <MazeGridEditor
                                  gridSize={gridSize}
                                  initialGrid={mazeGrid}
                                  onGridChange={() => { }}
                                  readOnly
                                />
                              </div>
                            )}

                            {/* Console Output */}
                            <div className={`${(behaviorType === 'maze' || behaviorType === 'pixel') ? 'h-36 flex-shrink-0' : 'flex-1'} flex flex-col bg-[#1e1e2e]`}>
                              {/* Console Header + Run */}
                              <div className="flex items-center gap-2 px-3 py-1.5 border-b border-white/10">
                                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-xs font-semibold text-white/80">Output</span>
                                <div className="flex-1" />
                                <Button
                                  size="sm"
                                  className="h-6 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] px-2"
                                  onClick={() => {
                                    setConsoleOutput(prev => [
                                      ...prev,
                                      { type: 'info', text: '▶ Menjalankan kode...' },
                                      { type: 'success', text: '✅ Program selesai!' },
                                      { type: 'info', text: `📊 ${blocks.length} blok digunakan` },
                                    ]);
                                  }}
                                >
                                  <Play className="w-3 h-3" />
                                  Run
                                </Button>
                              </div>

                              {/* Console Body */}
                              <div className="flex-1 overflow-auto p-2 font-mono text-[11px] space-y-0.5">
                                {consoleOutput.length === 0 ? (
                                  <div className="text-white/30 text-center py-3">
                                    <Terminal className="w-5 h-5 mx-auto mb-1 opacity-30" />
                                    <p className="text-[10px]">Klik ▶ Run untuk test</p>
                                  </div>
                                ) : (
                                  consoleOutput.map((line, i) => (
                                    <div
                                      key={i}
                                      className={`${line.type === 'error' ? 'text-red-400' :
                                        line.type === 'success' ? 'text-emerald-400' :
                                          line.type === 'warn' ? 'text-yellow-400' :
                                            'text-white/70'
                                        }`}
                                    >
                                      {line.text}
                                    </div>
                                  ))
                                )}
                              </div>

                              {/* Console Footer */}
                              <div className="flex items-center px-2 py-1 border-t border-white/10">
                                <button
                                  className="text-[10px] text-white/40 hover:text-white/70 flex items-center gap-0.5"
                                  onClick={() => setConsoleOutput([])}
                                >
                                  <X className="w-2.5 h-2.5" />
                                  Clear
                                </button>
                                <div className="flex-1" />
                                <span className="text-[10px] text-white/20">{blocks.length} blok</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </div>
              </>
            }
          </div>

          {/* Right Panel: Toolbox Preview & Info */}
          <div className="lg:w-60 xl:w-72 border-t lg:border-t-0 lg:border-l border-border bg-muted/30 p-4 overflow-auto flex-shrink-0">
            <div className="space-y-4">
              <h3 className="font-semibold text-sm text-foreground">Toolbox Preview</h3>

              {/* Active Blocks by Category */}
              <div className="space-y-2">
                {Object.entries(blocksByCategory).map(([category, { colour, blocks: catBlocks }]) => {
                  const activeBlocks = catBlocks.filter(b => selectedBlocks.includes(b.type));
                  if (activeBlocks.length === 0) return null;
                  return (
                    <div key={category} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: colour }}
                        />
                        <span className="text-xs font-semibold text-foreground">{category}</span>
                        <span className="text-xs text-muted-foreground">({activeBlocks.length})</span>
                      </div>
                      <div className="ml-5 space-y-0.5">
                        {activeBlocks.map((block) => (
                          <div key={block.type} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span>{block.emoji}</span>
                            <span className="truncate">{block.displayName}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {selectedBlocks.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground">
                    <p className="text-xs">Belum ada blok dipilih</p>
                    <p className="text-xs mt-1">Pilih preset atau blok dari panel kiri</p>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="border-t border-border" />

              {/* Item Info Card */}
              <h3 className="font-semibold text-sm text-foreground">Info Exercise</h3>
              <Card className="bg-card border-border">
                <CardContent className="p-3 space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Nama</p>
                    <p className="text-sm font-medium text-foreground">{itemName || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Behavior</p>
                    <Badge variant="secondary" className="capitalize text-xs">
                      {BEHAVIOR_CONFIG[behaviorType]?.label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Level</p>
                    <Badge variant="outline" className="text-xs">{gradeLevel}</Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Kesulitan</p>
                    <Badge
                      variant="secondary"
                      className="capitalize text-xs"
                    >
                      {difficulty === 'easy' ? 'Mudah' : difficulty === 'medium' ? 'Sedang' : 'Sulit'}
                    </Badge>
                  </div>
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-1">XP Reward</p>
                    <p className="text-lg font-bold text-primary">+{xpReward} XP</p>
                  </div>
                  {(behaviorType === 'maze' || behaviorType === 'pixel') && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Grid Size</p>
                      <p className="text-sm font-mono text-foreground">{gridSize}×{gridSize}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Tip */}
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  <span className="font-semibold">💡 Tip:</span> Pilih hanya blok yang diperlukan siswa. Semakin sedikit blok, semakin terfokus tantangannya.
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <Button className="w-full gap-2" onClick={handleSave} data-testid="button-save">
                  <Save className="w-4 h-4" />
                  Simpan Exercise
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main >
    </div >
  );
}
