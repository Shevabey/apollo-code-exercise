import { useEffect, useMemo, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { Loader2 } from "lucide-react";
import { mazeLevels } from "@/data/levels";
import { pixelArtLevels } from "@/data/pixelArtLevels";
import { type BehaviorType } from "@/data/mock";
import { useCustomLevels } from "@/hooks/useCustomLevels";
import {
  pixelArtScenarioService,
} from "@/services/scenarioService";

type PreviewBehavior = Extract<BehaviorType, "maze" | "pixel">;

export default function EducatorPreviewPage() {
  const [, navigate] = useLocation();
  const { id } = useParams<{ id: string }>();
  const hasRedirected = useRef(false);
  const { getLevel } = useCustomLevels();

  const searchParams = useMemo(
    () => new URLSearchParams(window.location.search),
    [],
  );
  const behavior = (searchParams.get("behavior") || "maze") as PreviewBehavior;
  const returnTo = searchParams.get("returnTo") || "/educator/studio";

  const mazeLevel =
    getLevel(id) || mazeLevels.find((level) => level.id === id) || mazeLevels[0];
  const pixelLevel =
    pixelArtScenarioService.getById(id) ||
    pixelArtLevels.find((level) => level.id === id) ||
    pixelArtLevels[0];
  useEffect(() => {
    if (hasRedirected.current) return;
    hasRedirected.current = true;

    if (behavior === "maze") {
      navigate(
        `/educator/maze/play/${mazeLevel.level}?from=admin&test=${encodeURIComponent(id)}&returnTo=${encodeURIComponent(returnTo)}`,
        { replace: true },
      );
      return;
    }

    if (behavior === "pixel") {
      sessionStorage.setItem("test-pixel-level", JSON.stringify(pixelLevel));
      navigate(
        `/educator/pixel/play/${pixelLevel.level}?from=admin&test=true&returnTo=${encodeURIComponent(returnTo)}`,
        { replace: true },
      );
      return;
    }

    navigate(
      `/educator/maze/play/${mazeLevel.level}?from=admin&test=${encodeURIComponent(id)}&returnTo=${encodeURIComponent(returnTo)}`,
      { replace: true },
    );
  }, [
    behavior,
    id,
    mazeLevel.level,
    navigate,
    pixelLevel,
    returnTo,
  ]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
        Memuat preview gameplay...
      </div>
    </div>
  );
}
