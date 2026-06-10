/**
 * Player Progress Store - State management untuk progress pemain
 * Layer: Store
 */

import { useState, useEffect, useCallback } from 'react';
import { PlayerProgress, GameType, LevelStars, LevelExp, EXP_REWARDS, Difficulty } from '@/core/config/gameTypes';

const STORAGE_KEY = 'coding-platform-progress';

const defaultProgress: PlayerProgress = {
  completedLevels: {},
  currentLevel: {},
  hintsUsed: {},
  levelStars: {},
  levelExp: {},
  totalExp: 0,
};

export function usePlayerProgress() {
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    if (typeof window === 'undefined') return defaultProgress;
    
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultProgress,
          ...parsed,
          levelExp: parsed.levelExp || {},
          totalExp: parsed.totalExp || 0,
        };
      }
    } catch (e) {
      console.error('Failed to load progress:', e);
    }
    return defaultProgress;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress:', e);
    }
  }, [progress]);

  const completeLevel = useCallback((
    gameType: GameType, 
    levelNumber: number, 
    levelId: string, 
    stars: number, 
    blocksUsed: number, 
    hintsUsed: number,
    difficulty: Difficulty = 'easy'
  ) => {
    const expEarned = EXP_REWARDS[difficulty];
    
    setProgress(prev => {
      const gameProgress = prev.completedLevels[gameType] || [];
      const existingStars = prev.levelStars?.[levelId];
      const existingExp = prev.levelExp?.[levelId];
      
      const shouldUpdateStars = !existingStars || stars > existingStars.stars;
      const isNewCompletion = !existingExp?.completed;
      const newTotalExp = isNewCompletion ? prev.totalExp + expEarned : prev.totalExp;
      
      return {
        ...prev,
        completedLevels: {
          ...prev.completedLevels,
          [gameType]: gameProgress.includes(levelNumber) ? gameProgress : [...gameProgress, levelNumber],
        },
        currentLevel: {
          ...prev.currentLevel,
          [gameType]: Math.max(prev.currentLevel[gameType] || 1, levelNumber + 1),
        },
        levelStars: {
          ...(prev.levelStars || {}),
          [levelId]: shouldUpdateStars ? { stars, blocksUsed, hintsUsed } : existingStars,
        },
        levelExp: {
          ...(prev.levelExp || {}),
          [levelId]: {
            exp: expEarned,
            blocksUsed,
            hintsUsed,
            completed: true,
          },
        },
        totalExp: newTotalExp,
      };
    });
  }, []);

  const getLevelStars = useCallback((levelId: string): LevelStars | null => {
    return progress.levelStars?.[levelId] || null;
  }, [progress.levelStars]);

  const getLevelExp = useCallback((levelId: string): LevelExp | null => {
    return progress.levelExp?.[levelId] || null;
  }, [progress.levelExp]);

  const isLevelUnlocked = useCallback((_gameType: GameType, _levelNumber: number): boolean => {
    return true;
  }, []);

  const isLevelCompleted = useCallback((gameType: GameType, levelNumber: number): boolean => {
    const completed = progress.completedLevels[gameType] || [];
    return completed.includes(levelNumber);
  }, [progress.completedLevels]);

  const useHint = useCallback((levelId: string) => {
    setProgress(prev => ({
      ...prev,
      hintsUsed: {
        ...prev.hintsUsed,
        [levelId]: (prev.hintsUsed[levelId] || 0) + 1,
      },
    }));
  }, []);

  const getHintsUsed = useCallback((levelId: string): number => {
    return progress.hintsUsed[levelId] || 0;
  }, [progress.hintsUsed]);

  const getTotalExp = useCallback((): number => {
    return progress.totalExp;
  }, [progress.totalExp]);

  const getGameExp = useCallback((gameType: GameType): number => {
    return Object.entries(progress.levelExp || {}).reduce((total, [levelId, exp]) => {
      if (levelId.toLowerCase().includes(gameType.toLowerCase()) && exp.completed) {
        return total + exp.exp;
      }
      return total;
    }, 0);
  }, [progress.completedLevels, progress.levelExp]);

  const resetProgress = useCallback(() => {
    setProgress(defaultProgress);
  }, []);

  return {
    progress,
    completeLevel,
    isLevelUnlocked,
    isLevelCompleted,
    useHint,
    getHintsUsed,
    getLevelStars,
    getLevelExp,
    getTotalExp,
    getGameExp,
    resetProgress,
  };
}
