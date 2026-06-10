import { motion, AnimatePresence } from 'framer-motion';
import { LevelConfig } from '@/core/config/gameTypes';
import { Lightbulb, BookOpen, Puzzle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { blockDefinitions } from '@/data/levels';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface InstructionPanelProps {
  level: LevelConfig;
  hintsUsed: number;
  maxHints: number;
  onUseHint: () => void;
}

export function InstructionPanel({ 
  level, 
  hintsUsed, 
  maxHints, 
  onUseHint 
}: InstructionPanelProps) {
  const [activeTab, setActiveTab] = useState('instructions');

  const visibleHints = level.hints.slice(0, hintsUsed);
  const hasMoreHints = hintsUsed < Math.min(level.hints.length, maxHints);

  const handleGetHint = () => {
    if (hasMoreHints) {
      onUseHint();
    }
  };

  return (
    <div className="bg-card">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full grid grid-cols-2 rounded-none bg-muted/30 border-b border-border">
          <TabsTrigger value="instructions" className="text-xs gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            Instruksi
          </TabsTrigger>
          <TabsTrigger value="hints" className="text-xs gap-1.5">
            <Lightbulb className="w-3.5 h-3.5" />
            Bantuan
            {visibleHints.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-warning/20 text-warning rounded-full text-[10px]">
                {visibleHints.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <div className="p-4 max-h-[200px] overflow-y-auto">
          {/* Instructions Tab */}
          <TabsContent value="instructions" className="m-0 space-y-3">
            <ul className="space-y-2">
              {level.instructions.map((instruction, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="text-sm text-muted-foreground flex items-start gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  {instruction}
                </motion.li>
              ))}
            </ul>
            
            {/* Block info */}
            <div className="mt-4 pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Blok yang tersedia:</p>
              <div className="flex flex-wrap gap-1">
                {level.supportedBlocks.map((blockType) => {
                  const block = blockDefinitions[blockType];
                  if (!block) return null;
                  return (
                    <span
                      key={blockType}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs"
                      style={{ backgroundColor: `${block.color}20`, color: block.color }}
                    >
                      {block.name}
                    </span>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Maksimum blok: <strong>{level.maxBlocks}</strong>
              </p>
            </div>
          </TabsContent>

          {/* Hints Tab */}
          <TabsContent value="hints" className="m-0 space-y-3">
            <AnimatePresence mode="popLayout">
              {visibleHints.map((hint, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2 p-2 rounded-lg bg-warning/10 border border-warning/20"
                >
                  <Lightbulb className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-medium text-warning block mb-0.5">
                      Bantuan {index + 1}
                    </span>
                    <span className="text-sm">{hint.message}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {hasMoreHints ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleGetHint}
                className="w-full border-warning/30 text-warning hover:bg-warning/10"
              >
                <Lightbulb className="w-4 h-4 mr-2" />
                Minta Bantuan ({Math.min(level.hints.length, maxHints) - hintsUsed} tersisa)
              </Button>
            ) : visibleHints.length === 0 ? (
              <div className="text-center py-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGetHint}
                  className="border-warning/30 text-warning hover:bg-warning/10"
                  disabled={!hasMoreHints}
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Minta Bantuan Pertama
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center">
                Tidak ada bantuan lagi yang tersedia
              </p>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

