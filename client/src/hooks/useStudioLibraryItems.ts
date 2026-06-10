import { useEffect, useMemo, useState } from "react";
import { useCustomLevels } from "@/hooks/useCustomLevels";
import { mazeLevels } from "@/data/levels";
import { pixelArtLevels } from "@/data/pixelArtLevels";
import { pixelArtScenarioService } from "@/services/scenarioService";
import { type BehaviorType } from "@/data/mock";

export interface StudioLibraryItem {
  id: string;
  title: string;
  behaviorType: Exclude<BehaviorType, "pose" | "music">;
  difficulty: "easy" | "medium" | "hard";
  xpReward: number;
  levelNumber: number;
}

const toXp = (difficulty: "easy" | "medium" | "hard") =>
  difficulty === "hard" ? 200 : difficulty === "medium" ? 100 : 50;

export function getExerciseEditHref(exercise: {
  behaviorType: BehaviorType;
  id: string;
  returnTo?: string;
}) {
  const returnSuffix = exercise.returnTo
    ? `?returnTo=${encodeURIComponent(exercise.returnTo)}`
    : "";
  if (exercise.behaviorType === "maze")
    return `/educator/maze/editor/${exercise.id}${returnSuffix}`;
  if (exercise.behaviorType === "pixel")
    return `/educator/pixel/editor/${exercise.id}${returnSuffix}`;
  return `/educator/studio/${exercise.id}`;
}

export function getExerciseTestHref(exercise: {
  behaviorType: BehaviorType;
  id: string;
  levelNumber?: number;
  returnTo?: string;
}) {
  const returnTo = exercise.returnTo
    ? `&returnTo=${encodeURIComponent(exercise.returnTo)}`
    : "";
  if (exercise.behaviorType === "maze") {
    return `/student/play/${exercise.levelNumber || 1}?from=admin&test=${exercise.id}${returnTo}`;
  }
  if (exercise.behaviorType === "pixel") {
    return `/educator/pixel/play/${exercise.levelNumber || 1}?from=admin${returnTo}`;
  }
  return `/educator/preview/1`;
}

export function useStudioLibraryItems() {
  const { customLevels } = useCustomLevels();
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const refresh = () => setRefreshKey((prev) => prev + 1);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    };

    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return useMemo<StudioLibraryItem[]>(() => {
    const mazeMap = new Map<string, StudioLibraryItem>();
    mazeLevels.forEach((level) => {
      mazeMap.set(level.id, {
        id: level.id,
        title: level.meta.title,
        behaviorType: "maze",
        difficulty: level.meta.difficulty,
        xpReward: toXp(level.meta.difficulty),
        levelNumber: level.level,
      });
    });
    customLevels
      .filter((level) => level.gameType === "GRID_MAZE" && level.maze)
      .forEach((level) => {
        mazeMap.set(level.id, {
          id: level.id,
          title: level.meta.title,
          behaviorType: "maze",
          difficulty: level.meta.difficulty,
          xpReward: toXp(level.meta.difficulty),
          levelNumber: level.level,
        });
      });

    const pixelMap = new Map<string, StudioLibraryItem>();
    pixelArtLevels.forEach((level) => {
      pixelMap.set(level.id, {
        id: level.id,
        title: level.meta.title,
        behaviorType: "pixel",
        difficulty: level.meta.difficulty,
        xpReward: toXp(level.meta.difficulty),
        levelNumber: level.level,
      });
    });
    pixelArtScenarioService.getAll().forEach((level) => {
      pixelMap.set(level.id, {
        id: level.id,
        title: level.meta.title,
        behaviorType: "pixel",
        difficulty: level.meta.difficulty,
        xpReward: toXp(level.meta.difficulty),
        levelNumber: level.level,
      });
    });

    return [
      ...Array.from(mazeMap.values()),
      ...Array.from(pixelMap.values()),
    ].sort(
      (a, b) => a.levelNumber - b.levelNumber,
    );
  }, [customLevels, refreshKey]);
}
