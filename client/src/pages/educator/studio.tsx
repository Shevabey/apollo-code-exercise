import { Link } from "wouter";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { CreateExerciseModal } from "@/components/create-exercise-modal";
import {
  ArrowLeft,
  Plus,
  Puzzle,
  Grid3X3,
  Edit,
  Copy,
  Trash2,
  MoreVertical,
  Rocket,
  Play,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BEHAVIOR_CONFIG, type BehaviorType } from "@/data/mock";
import {
  getExerciseEditHref,
  useStudioLibraryItems,
} from "@/hooks/useStudioLibraryItems";
import {
  mazeScenarioService,
  pixelArtScenarioService,
} from "@/services/scenarioService";
import { mazeLevels } from "@/data/levels";
import { pixelArtLevels } from "@/data/pixelArtLevels";

const behaviorIcons = {
  maze: Puzzle,
  pixel: Grid3X3,
};

type StudioBehaviorType = Extract<BehaviorType, "maze" | "pixel">;

type StudioItem = {
  id: string;
  name: string;
  behaviorType: StudioBehaviorType;
  difficulty: "easy" | "medium" | "hard";
  xpReward: number;
  levelNumber: number;
  sourceLevelId: string;
};

const getBehaviorTestHref = (item: StudioItem) => {
  return `/educator/preview/${item.sourceLevelId}?behavior=${item.behaviorType}&name=${encodeURIComponent(item.name)}&difficulty=${item.difficulty}&xp=${item.xpReward}&returnTo=${encodeURIComponent("/educator/studio")}`;
};

export default function EducatorStudioPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const libraryItems = useStudioLibraryItems();
  const [items, setItems] = useState<StudioItem[]>([]);

  useEffect(() => {
    const mapped: StudioItem[] = libraryItems.map((item) => ({
      id: `${item.behaviorType}-${item.id}`,
      sourceLevelId: item.id,
      name: item.title,
      behaviorType: item.behaviorType as StudioBehaviorType,
      difficulty: item.difficulty,
      xpReward: item.xpReward,
      levelNumber: item.levelNumber,
    }));
    setItems(mapped);
  }, [libraryItems]);

  const duplicateCounts = useMemo(() => {
    return items.reduce<Record<string, number>>((acc, item) => {
      acc[item.sourceLevelId] = (acc[item.sourceLevelId] ?? 0) + 1;
      return acc;
    }, {});
  }, [items]);

  const handleDuplicate = (itemId: string) => {
    // Persist duplicate to storage and update UI
    setItems((prev) => {
      const target = prev.find((item) => item.id === itemId);
      if (!target) return prev;

      const sourceId = target.sourceLevelId;
      const behavior = target.behaviorType;

      // helper to get original full config
      const getFullConfig = () => {
        if (behavior === "pixel") {
          return (pixelArtScenarioService.getById(sourceId) ||
            pixelArtLevels.find((l) => l.id === sourceId)) as any;
        }
        return (mazeScenarioService.getById(sourceId) ||
          mazeLevels.find((l) => l.id === sourceId)) as any;
      };

      const original = getFullConfig();
      if (!original) return prev;

      const newId = `${sourceId}-copy-${Date.now()}`;
      const newTitle = `${target.name} (Copy)`;

      const cloned = {
        ...original,
        id: newId,
        meta: { ...(original.meta || {}), title: newTitle },
      } as any;

      // save into proper service
      if (behavior === "pixel") {
        pixelArtScenarioService.save(cloned);
      } else {
        mazeScenarioService.save(cloned);
      }

      const newItem: StudioItem = {
        id: `${behavior}-${newId}`,
        sourceLevelId: newId,
        name: newTitle,
        behaviorType: behavior,
        difficulty: cloned.meta?.difficulty || target.difficulty,
        xpReward: target.xpReward,
        levelNumber: cloned.level || target.levelNumber,
      };

      return [...prev, newItem];
    });
  };

  const handleDelete = (itemId: string) => {
    // Delete from storage if present, and update UI
    setItems((prev) => {
      const target = prev.find((it) => it.id === itemId);
      if (!target) return prev;

      const sourceId = target.sourceLevelId;
      if (target.behaviorType === "pixel") {
        // will remove from localStorage for pixel custom levels
        pixelArtScenarioService.delete(sourceId);
      } else {
        mazeScenarioService.delete(sourceId);
      }

      return prev.filter((item) => item.id !== itemId);
    });
  };

  const renderCards = (filter: "all" | StudioBehaviorType) => {
    const filteredItems =
      filter === "all"
        ? items
        : items.filter((item) => item.behaviorType === filter);

    return (
      <div className="grid gap-4 md:grid-cols-2">
        {filteredItems.map((item, index) => {
          const Icon = behaviorIcons[item.behaviorType];
          const config = BEHAVIOR_CONFIG[item.behaviorType];

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}>
              <Card className="hover-elevate bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl ${config.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate text-foreground">
                          {item.name}
                        </h3>
                        {(duplicateCounts[item.sourceLevelId] ?? 0) > 1 && (
                          <Badge variant="secondary" className="text-[10px]">
                            Salinan
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <Badge
                          variant="secondary"
                          className="capitalize text-xs">
                          {item.difficulty}
                        </Badge>
                        <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                          +{item.xpReward} XP
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link href={getBehaviorTestHref(item)}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 h-7 text-xs">
                            <Play className="w-3 h-3" />
                            Test
                          </Button>
                        </Link>
                        <Link
                          href={getExerciseEditHref({
                            behaviorType: item.behaviorType,
                            id: item.sourceLevelId,
                            returnTo: "/educator/studio",
                          })}>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="gap-1.5 h-7 text-xs">
                            <Edit className="w-3 h-3" />
                            Edit
                          </Button>
                        </Link>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          data-testid={`button-menu-${item.id}`}>
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleDuplicate(item.id)}
                          data-testid={`button-duplicate-${item.id}`}>
                          <Copy className="w-4 h-4 mr-2" />
                          Duplikat
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(item.id)}
                          data-testid={`button-delete-${item.id}`}>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Hapus
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {filter === "all" && (
          <div
            onClick={() => setShowCreateModal(true)}
            className="cursor-pointer">
            <Card
              className="hover-elevate border-dashed h-full bg-card border-border"
              data-testid="card-create-new">
              <CardContent className="p-8 flex flex-col items-center justify-center text-center h-full min-h-[120px]">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mb-3">
                  <Plus className="w-6 h-6 text-primary" />
                </div>
                <p className="font-medium text-foreground">Buat Item Baru</p>
                <p className="text-sm text-muted-foreground">Mulai dari awal</p>
              </CardContent>
            </Card>
          </div>
        )}

        {filteredItems.length === 0 && (
          <Card className="col-span-2 bg-card border-border">
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">Belum ada item</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Rocket className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">
              Apollo <span className="text-primary">Junior</span>
            </span>
            <Badge variant="secondary">Educator</Badge>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="pt-20 pb-8 px-4">
        <div className="container mx-auto max-w-4xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <Link href="/educator/dashboard">
                <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Creator Studio
                </h1>
                <p className="text-muted-foreground">
                  Buat tantangan coding sendiri
                </p>
              </div>
            </div>
            <Button
              className="gap-2"
              onClick={() => setShowCreateModal(true)}
              data-testid="button-new-item">
              <Plus className="w-4 h-4" />
              Buat Item
            </Button>
          </motion.div>

          <Tabs defaultValue="all">
            <TabsList className="mb-6">
              <TabsTrigger value="all" data-testid="tab-all">
                Semua
              </TabsTrigger>
              <TabsTrigger value="maze" data-testid="tab-maze">
                Maze
              </TabsTrigger>
              <TabsTrigger value="pixel" data-testid="tab-pixel">
                Pixel
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all">{renderCards("all")}</TabsContent>
            <TabsContent value="maze">{renderCards("maze")}</TabsContent>
            <TabsContent value="pixel">{renderCards("pixel")}</TabsContent>
          </Tabs>
        </div>
      </main>

      <CreateExerciseModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </div>
  );
}
