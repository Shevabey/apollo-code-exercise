/**
 * ExecutionModeSelector - Pilih mode eksekusi level (Block/Dual/Code)
 * Layer: Components / Admin
 *
 * Dipakai di SEMUA admin/teacher level editor (Maze, Music, PixelArt)
 * agar konsisten dan terstruktur.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  ExecutionMode,
  EXECUTION_MODE_LABELS,
  DEFAULT_EXECUTION_MODE,
} from "@/core/config/baseTypes";
import { cn } from "@/lib/utils";

interface ExecutionModeSelectorProps {
  value: ExecutionMode | undefined;
  onChange: (mode: ExecutionMode) => void;
  /** Tampilkan dalam Card wrapper. Default true. */
  withCard?: boolean;
}

const MODES: ExecutionMode[] = ["block", "dual", "code"];

export function ExecutionModeSelector({
  value,
  onChange,
  withCard = true,
}: ExecutionModeSelectorProps) {
  const current = value ?? DEFAULT_EXECUTION_MODE;

  const content = (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {MODES.map((mode) => {
          const meta = EXECUTION_MODE_LABELS[mode];
          const active = current === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => onChange(mode)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-lg border-2 p-3 text-center transition-all",
                active
                  ? "border-primary bg-primary/10 text-foreground shadow-sm"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:bg-accent/30",
              )}
              aria-pressed={active}>
              <span className="text-xl" aria-hidden>
                {meta.icon}
              </span>
              <span className="text-sm font-semibold">{meta.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        {EXECUTION_MODE_LABELS[current].description}
      </p>
    </div>
  );

  if (!withCard) {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">Mode Tampilan</Label>
        {content}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">⚙️ Mode Eksekusi</CardTitle>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  );
}
