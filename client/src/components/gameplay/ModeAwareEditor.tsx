/**
 * ModeAwareEditor - Wrapper editor untuk user yang menghormati executionMode level
 * Layer: Components / Game
 *
 * Render Tabs Blocks/Code berdasar config:
 *  - 'block' → hanya tab Blocks
 *  - 'code'  → hanya tab Code (editable)
 *  - 'dual'  → kedua tab tersedia (default)
 *
 * User TIDAK bisa override mode — sepenuhnya dikontrol teacher per level.
 */

import { ReactNode, useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Code2, Puzzle } from 'lucide-react';
import { ExecutionMode, DEFAULT_EXECUTION_MODE } from '@/core/config/baseTypes';

interface ModeAwareEditorProps {
  /** Mode dari level config */
  executionMode: ExecutionMode | undefined;
  /** Slot untuk Blockly editor */
  blocksSlot: ReactNode;
  /** Slot untuk code editor / viewer */
  codeSlot: ReactNode;
  /** Optional indikator di pojok kanan tabs */
  rightSlot?: ReactNode;
  /** Optional callback saat tab aktif berubah */
  onTabChange?: (tab: 'blocks' | 'code') => void;
}

export function ModeAwareEditor({
  executionMode,
  blocksSlot,
  codeSlot,
  rightSlot,
  onTabChange,
}: ModeAwareEditorProps) {
  const mode: ExecutionMode = executionMode ?? DEFAULT_EXECUTION_MODE;

  // Initial tab tergantung mode
  const initialTab = mode === 'code' ? 'code' : 'blocks';
  const [active, setActive] = useState<'blocks' | 'code'>(initialTab);

  // Bila mode berubah dari luar (mis. ganti level), sinkronkan tab
  useEffect(() => {
    if (mode === 'code') setActive('code');
    else if (mode === 'block') setActive('blocks');
  }, [mode]);

  const showBlocks = mode === 'block' || mode === 'dual';
  const showCode = mode === 'code' || mode === 'dual';

  return (
    <Tabs
      value={active}
      onValueChange={(v) => {
        const next = v as 'blocks' | 'code';
        setActive(next);
        onTabChange?.(next);
      }}
      className="flex flex-col h-full"
    >
      <div className="relative z-20 flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
        <TabsList className="bg-transparent">
          {showBlocks && (
            <TabsTrigger
              value="blocks"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Puzzle className="w-4 h-4 mr-2" />
              Blocks
            </TabsTrigger>
          )}
          {showCode && (
            <TabsTrigger
              value="code"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Code2 className="w-4 h-4 mr-2" />
              Code
            </TabsTrigger>
          )}
        </TabsList>
        {rightSlot}
      </div>

      {showBlocks && (
        <TabsContent value="blocks" className="m-0 flex-1 min-h-0">
          {blocksSlot}
        </TabsContent>
      )}
      {showCode && (
        <TabsContent value="code" className="m-0 flex-1 p-4 min-h-0">
          {codeSlot}
        </TabsContent>
      )}
    </Tabs>
  );
}
