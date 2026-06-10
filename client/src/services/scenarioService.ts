/**
 * Scenario Service - CRUD operations untuk level/skenario
 * Layer: Services
 * 
 * Saat ini menggunakan localStorage sebagai storage sementara.
 * Dapat diganti dengan API calls ke database di masa depan.
 */

import { LevelConfig } from '@/core/config/gameTypes';
import { PixelArtLevelConfig } from '@/core/config/pixelArtTypes';

const MAZE_STORAGE_KEY = 'admin-custom-levels';
const PIXEL_STORAGE_KEY = 'custom-pixel-levels';

interface ScenarioWithId {
  id: string;
}

interface ScenarioService<T extends ScenarioWithId> {
  getAll(): T[];
  getById(id: string): T | undefined;
  save(level: T): void;
  delete(id: string): void;
  exportAll(): string;
  importAll(jsonString: string): boolean;
}

function createLocalScenarioService<T extends ScenarioWithId>(storageKey: string, label: string): ScenarioService<T> {
  return {
    getAll(): T[] {
      try {
        const saved = localStorage.getItem(storageKey);
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        console.error(`Failed to load ${label} levels:`, e);
        return [];
      }
    },

    getById(id: string): T | undefined {
      return this.getAll().find(level => level.id === id);
    },

    save(level: T): void {
      const levels = this.getAll();
      const existingIndex = levels.findIndex(item => item.id === level.id);

      if (existingIndex >= 0) {
        levels[existingIndex] = level;
      } else {
        levels.push(level);
      }

      localStorage.setItem(storageKey, JSON.stringify(levels));
    },

    delete(id: string): void {
      const levels = this.getAll().filter(level => level.id !== id);
      localStorage.setItem(storageKey, JSON.stringify(levels));
    },

    exportAll(): string {
      return JSON.stringify(this.getAll(), null, 2);
    },

    importAll(jsonString: string): boolean {
      try {
        const imported = JSON.parse(jsonString);

        if (!Array.isArray(imported)) {
          return false;
        }

        const existing = this.getAll();
        const merged = [...existing];

        imported.forEach((level: T) => {
          const index = merged.findIndex(item => item.id === level.id);
          if (index >= 0) {
            merged[index] = level;
          } else {
            merged.push(level);
          }
        });

        localStorage.setItem(storageKey, JSON.stringify(merged));
        return true;
      } catch (e) {
        console.error(`Failed to import ${label} levels:`, e);
        return false;
      }
    },
  };
}

export const mazeScenarioService = createLocalScenarioService<LevelConfig>(MAZE_STORAGE_KEY, 'maze');
export const pixelArtScenarioService = createLocalScenarioService<PixelArtLevelConfig>(PIXEL_STORAGE_KEY, 'pixel art');

// ==================== COMBINED EXPORT/IMPORT ====================

export function exportAllScenarios(): string {
  return JSON.stringify({
    mazeLevels: mazeScenarioService.getAll(),
    pixelArtLevels: pixelArtScenarioService.getAll(),
    exportedAt: new Date().toISOString(),
  }, null, 2);
}

export function importAllScenarios(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    let success = true;
    if (data.mazeLevels) {
      success = mazeScenarioService.importAll(JSON.stringify(data.mazeLevels)) && success;
    }
    if (data.pixelArtLevels) {
      success = pixelArtScenarioService.importAll(JSON.stringify(data.pixelArtLevels)) && success;
    }
    return success;
  } catch (e) {
    console.error('Failed to import scenarios:', e);
    return false;
  }
}
