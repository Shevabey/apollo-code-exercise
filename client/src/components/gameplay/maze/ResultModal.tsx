import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCcw, ChevronRight, Trophy, Zap, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EXP_REWARDS, Difficulty } from '@/core/config/gameTypes';

interface ResultModalProps {
  isOpen: boolean;
  success: boolean;
  levelNumber: number;
  blocksUsed: number;
  maxBlocks: number;
  hintsUsed: number;
  difficulty: Difficulty;
  onRetry: () => void;
  onNextLevel: () => void;
  onClose: () => void;
  hasNextLevel: boolean;
  isTestMode?: boolean;
}

function calculateExp(difficulty: Difficulty, blocksUsed: number, maxBlocks: number, hintsUsed: number): number {
  let baseExp = EXP_REWARDS[difficulty];
  
  // Bonus for using fewer blocks
  const blockEfficiency = 1 - (blocksUsed / maxBlocks);
  const blockBonus = Math.floor(baseExp * blockEfficiency * 0.3);
  
  // Penalty for hints (10% per hint)
  const hintPenalty = Math.floor(baseExp * hintsUsed * 0.1);
  
  return Math.max(Math.floor(baseExp * 0.5), baseExp + blockBonus - hintPenalty);
}

export function ResultModal({
  isOpen,
  success,
  levelNumber,
  blocksUsed,
  maxBlocks,
  hintsUsed,
  difficulty,
  onRetry,
  onNextLevel,
  onClose,
  hasNextLevel,
  isTestMode = false,
}: ResultModalProps) {
  const expEarned = calculateExp(difficulty, blocksUsed, maxBlocks, hintsUsed);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-md p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="bg-card rounded-3xl p-8 max-w-md w-full shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className={`
                w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center
                ${success ? 'bg-success/10' : 'bg-destructive/10'}
              `}
            >
              {success ? (
                <motion.div
                  initial={{ rotate: -180, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  <Trophy className="w-12 h-12 text-success" />
                </motion.div>
              ) : (
                <X className="w-12 h-12 text-destructive" />
              )}
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-bold mb-2"
            >
              {success ? 'Level Selesai!' : 'Coba Lagi!'}
            </motion.h2>

            {/* Message */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground mb-6"
            >
              {success 
                ? `Kamu menyelesaikan Level ${levelNumber} dengan ${blocksUsed} blok!`
                : "Jangan menyerah! Tinjau kodemu dan coba pendekatan yang berbeda."
              }
            </motion.p>

            {/* EXP Earned (for success) */}
            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
                className="flex items-center justify-center gap-3 mb-6 p-4 bg-success/10 rounded-2xl"
              >
                <Zap className="w-8 h-8 text-success fill-current" />
                <div className="text-left">
                  <p className="text-3xl font-bold text-success">+{expEarned}</p>
                  <p className="text-sm text-success/80">EXP Diperoleh</p>
                </div>
              </motion.div>
            )}

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex items-center justify-center gap-4 mb-8"
            >
              <div className="text-center px-4 py-2 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold text-primary">{blocksUsed}</p>
                <p className="text-xs text-muted-foreground">Blok Digunakan</p>
              </div>
              <div className="text-center px-4 py-2 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold text-muted-foreground">{maxBlocks}</p>
                <p className="text-xs text-muted-foreground">Maks Diizinkan</p>
              </div>
              {hintsUsed > 0 && (
                <div className="text-center px-4 py-2 bg-warning/10 rounded-lg">
                  <p className="text-2xl font-bold text-warning">{hintsUsed}</p>
                  <p className="text-xs text-warning/80">Bantuan</p>
                </div>
              )}
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <Button
                variant="outline"
                className="flex-1"
                onClick={onRetry}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Coba Lagi
              </Button>
              
              {success && isTestMode && (
                <Button
                  className="flex-1"
                  onClick={onNextLevel}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Kembali ke Admin
                </Button>
              )}
              
              {success && !isTestMode && hasNextLevel && (
                <Button
                  className="flex-1 btn-play"
                  onClick={onNextLevel}
                >
                  Level Berikutnya
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

