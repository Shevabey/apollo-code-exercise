import { useMemo } from "react";
import { useLocation } from "wouter";
import { useCustomLevels } from "@/hooks/useCustomLevels";
import { mazeLevels } from "@/data/levels";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/lib/toast";
import {
  Plus,
  Edit,
  Trash2,
  Play,
  ArrowLeft,
  Compass,
  Zap,
} from "lucide-react";
import { LevelConfig, EXP_REWARDS } from "@/core/config/gameTypes";

// Difficulty color mapping
const difficultyConfig: Record<
  string,
  { color: string; label: string; exp: number }
> = {
  easy: { color: "bg-success/20 text-success", label: "Mudah", exp: 50 },
  medium: { color: "bg-warning/20 text-warning", label: "Sedang", exp: 100 },
  hard: {
    color: "bg-destructive/20 text-destructive",
    label: "Sulit",
    exp: 200,
  },
};

function AdminMazeLevelsContent() {
  const [, navigate] = useLocation();
  const { customLevels, deleteLevel } = useCustomLevels();

  // Combine built-in + custom levels
  const allMazeLevels = useMemo(() => {
    const levelMap = new Map<
      number,
      LevelConfig & { isCustom: boolean; originalId: string }
    >();

    mazeLevels.forEach((level) => {
      levelMap.set(level.level, {
        ...level,
        isCustom: false,
        originalId: level.id,
      });
    });

    customLevels.forEach((level: LevelConfig) => {
      if (level.gameType === "GRID_MAZE" && level.maze) {
        levelMap.set(level.level, {
          ...level,
          isCustom: true,
          originalId: level.id,
        });
      }
    });

    return Array.from(levelMap.values()).sort((a, b) => a.level - b.level);
  }, [customLevels]);

  const handleDeleteLevel = (levelId: string) => {
    if (confirm("Yakin ingin menghapus level ini?")) {
      deleteLevel(levelId);
      toast.success("Level berhasil dihapus! 🗑️");
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    const config = difficultyConfig[difficulty] || {
      color: "bg-muted text-muted-foreground",
      label: difficulty,
      exp: 0,
    };
    return (
      <Badge className={`${config.color} gap-1`}>
        <Zap className="w-3 h-3" />
        {config.exp} XP
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/educator/studio")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Admin Dashboard
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <Compass className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  Maze Runner - Level Editor
                </h1>
                <p className="text-sm text-muted-foreground">
                  Kelola semua level labirin
                </p>
              </div>
            </div>
          </div>
          <Button onClick={() => navigate("/educator/maze/editor/new")}>
            <Plus className="w-4 h-4 mr-2" /> Level Baru
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {allMazeLevels.map((level) => (
            <Card
              key={level.originalId}
              className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      Level {level.level}: {level.meta.title}
                      {level.isCustom && (
                        <Badge variant="secondary" className="text-xs">
                          Custom
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>{level.meta.description}</CardDescription>
                  </div>
                  {getDifficultyBadge(level.meta.difficulty)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <span>🧩 {level.supportedBlocks.length} blok</span>
                    <span>•</span>
                    <span>📦 Maks {level.maxBlocks}</span>
                    <span>•</span>
                    <span>
                      📏 {level.maze?.gridSize?.[0]}x{level.maze?.gridSize?.[1]}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        navigate(
                          `/educator/maze/editor/${level.originalId}`,
                        )
                      }>
                      <Edit className="w-4 h-4 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        navigate(
                          `/student/play/${level.level}?from=admin&test=${level.originalId}`,
                        )
                      }>
                      <Play className="w-4 h-4 mr-1" /> Test
                    </Button>
                    {level.isCustom && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteLevel(level.originalId)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminMazeLevels() {
  return <AdminMazeLevelsContent />;
}


