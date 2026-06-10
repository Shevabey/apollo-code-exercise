import { useState } from "react";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Puzzle, Grid3X3 } from "lucide-react";
import { BEHAVIOR_CONFIG, type BehaviorType } from "@/data/mock";
import { EXP_REWARDS, type Difficulty } from "@/core/config/gameTypes";

interface CreateExerciseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Optional: Context from module
  moduleId?: string;
  lessonId?: string;
  // Optional: Pre-selected values
  defaultBehavior?: BehaviorType;
}

const behaviorIcons = {
  maze: Puzzle,
  pixel: Grid3X3,
};
type StudioBehaviorOption = keyof typeof behaviorIcons;

export function CreateExerciseModal({
  open,
  onOpenChange,
  moduleId,
  lessonId,
  defaultBehavior = "maze",
}: CreateExerciseModalProps) {
  const [, navigate] = useLocation();
  const isFromModule = !!(moduleId && lessonId);

  // Form state
  const [name, setName] = useState("");
  const [behavior, setBehavior] = useState<StudioBehaviorOption>(
    (defaultBehavior === "maze" ||
      defaultBehavior === "pixel"
      ? defaultBehavior
      : "maze") as StudioBehaviorOption,
  );
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [saveToLibrary, setSaveToLibrary] = useState(false);

  // Handle create
  const handleCreate = () => {
    if (!name.trim()) return;

    const params = new URLSearchParams({
      name,
      difficulty,
      returnTo: "/educator/studio",
    });

    // Add module context if from module
    if (isFromModule) {
      params.set("lessonId", lessonId!);
      params.set("moduleId", moduleId!);
      params.set("saveToLibrary", saveToLibrary.toString());
    }

    const editorRouteByBehavior: Record<"maze" | "pixel", string> = {
      maze: "/educator/maze/editor/new",
      pixel: "/educator/pixel/editor/new",
    };
    const editorRoute =
      behavior === "maze" || behavior === "pixel"
        ? editorRouteByBehavior[behavior]
        : "/educator/studio/new";

    navigate(`${editorRoute}?${params.toString()}`);

    // Reset and close
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setName("");
    setBehavior(
      defaultBehavior === "maze" ||
        defaultBehavior === "pixel"
        ? defaultBehavior
        : "maze",
    );
    setDifficulty("easy");
    setSaveToLibrary(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md w-[92vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isFromModule ? "Tambah Exercise ke Lesson" : "Buat Item Baru"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Item Name */}
          <div className="space-y-2">
            <Label htmlFor="item-name" className="text-sm font-medium">
              Nama Item
            </Label>
            <Input
              id="item-name"
              placeholder="Contoh: Maze Spiral Sederhana"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="input-create-name"
            />
          </div>

          {/* Behavior Type */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Tipe Behavior</Label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(behaviorIcons) as StudioBehaviorOption[]).map(
                (type) => {
                const Icon = behaviorIcons[type];
                const config = BEHAVIOR_CONFIG[type];
                return (
                  <Button
                    key={type}
                    variant={behavior === type ? "default" : "outline"}
                    className="flex-col h-auto py-2.5 gap-1"
                    onClick={() => setBehavior(type)}
                    data-testid={`button-behavior-select-${type}`}>
                    <Icon className="w-4 h-4" />
                    <span className="text-xs">{config.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Tingkat Kesulitan</Label>
            <div className="flex gap-2">
              {(["easy", "medium", "hard"] as Difficulty[]).map((diff) => {
                return (
                  <Button
                    key={diff}
                    variant={difficulty === diff ? "default" : "outline"}
                    className="flex-1"
                    onClick={() => setDifficulty(diff)}
                    data-testid={`button-difficulty-${diff}`}>
                    <span className="capitalize">
                      {diff === "easy"
                        ? "Mudah"
                        : diff === "medium"
                          ? "Sedang"
                          : "Sulit"}
                    </span>
                    <span className="ml-1 text-xs">({EXP_REWARDS[diff]} XP)</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* XP Display */}
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              XP Reward:
            </span>
            <span className="text-lg font-bold text-primary">
              {EXP_REWARDS[difficulty]} XP
            </span>
          </div>

          {/* Save to Library - only for module context */}
          {isFromModule && (
            <div className="flex items-center space-x-3 p-3 rounded-lg border bg-muted/30">
              <Checkbox
                id="saveToLibrary"
                checked={saveToLibrary}
                onCheckedChange={(checked) => setSaveToLibrary(!!checked)}
              />
              <div className="grid gap-1 leading-none">
                <label
                  htmlFor="saveToLibrary"
                  className="text-sm font-medium cursor-pointer">
                  Simpan juga ke Library
                </label>
                <p className="text-xs text-muted-foreground">
                  Bisa dipakai di module lain
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!name.trim()}
            data-testid="button-create-proceed">
            Lanjut ke Editor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
