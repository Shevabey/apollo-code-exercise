/**
 * Custom Levels Store - State management untuk custom levels
 * Layer: Store
 */

import { useState, useEffect, useCallback } from 'react';
import { LevelConfig } from '@/core/config/gameTypes';
import { mazeScenarioService } from '@/services/scenarioService';

export function useCustomLevels() {
  const [customLevels, setCustomLevels] = useState<LevelConfig[]>(() => {
    return mazeScenarioService.getAll();
  });

  useEffect(() => {
    setCustomLevels(mazeScenarioService.getAll());
  }, []);

  const persistLevels = useCallback((updater: (prev: LevelConfig[]) => LevelConfig[]) => {
    setCustomLevels(prev => {
      const next = updater(prev);
      try {
        localStorage.setItem('admin-custom-levels', JSON.stringify(next));
      } catch (e) {
        console.error('Failed to save custom levels:', e);
      }
      return next;
    });
  }, []);

  const saveLevel = useCallback((level: LevelConfig) => {
    persistLevels(prev => {
      const existingIndex = prev.findIndex(l => l.id === level.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = level;
        return updated;
      }
      return [...prev, level];
    });
  }, [persistLevels]);

  const deleteLevel = useCallback((levelId: string) => {
    persistLevels(prev => prev.filter(l => l.id !== levelId));
  }, [persistLevels]);

  const getLevel = useCallback((levelId: string): LevelConfig | undefined => {
    return customLevels.find(l => l.id === levelId);
  }, [customLevels]);

  const exportLevels = useCallback(() => {
    return JSON.stringify(customLevels, null, 2);
  }, [customLevels]);

  const importLevels = useCallback((jsonString: string) => {
    try {
      const imported = JSON.parse(jsonString);
      if (Array.isArray(imported)) {
        setCustomLevels(prev => {
          const merged = [...prev];
          imported.forEach(level => {
            const existingIndex = merged.findIndex(l => l.id === level.id);
            if (existingIndex >= 0) {
              merged[existingIndex] = level;
            } else {
              merged.push(level);
            }
          });
          return merged;
        });
        return true;
      }
    } catch (e) {
      console.error('Failed to import levels:', e);
    }
    return false;
  }, []);

  return {
    customLevels,
    saveLevel,
    deleteLevel,
    getLevel,
    exportLevels,
    importLevels,
  };
}
