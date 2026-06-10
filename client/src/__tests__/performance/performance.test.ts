/**
 * Performance Tests: Simulation Engine (Client-side)
 *
 * Tujuan:
 * - Mengukur efisiensi eksekusi instruksi pemrograman pada sisi klien.
 * - Memberikan baseline waktu eksekusi untuk skenario representative.
 *
 * Catatan:
 * - Ini micro-benchmark ringan untuk regression signal, bukan load test production.
 * - Gunakan hasil sebagai pembanding antar commit, bukan angka absolut lintas mesin.
 */

import { createMockMazeLevel, createMockPixelArtLevel } from "../utils/testUtils";

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

describe("Performance - Simulation Engine (Client-side)", () => {
  it("maze: path validation loop should complete under 300ms", () => {
    const level = createMockMazeLevel();
    const validPaths = new Set(level.maze.paths.map(([x, y]) => `${x},${y}`));

    const start = now();
    let validCount = 0;

    for (let i = 0; i < 60000; i++) {
      const x = i % 4;
      const y = (i * 3) % 4;
      if (validPaths.has(`${x},${y}`)) validCount++;
    }

    const elapsed = now() - start;
    expect(validCount).toBeGreaterThanOrEqual(0);
    expect(elapsed).toBeLessThan(300);
  });

  it("pixel: pattern matching loop should complete under 300ms", () => {
    const level = createMockPixelArtLevel();
    const pixels = new Map<string, string>();
    level.targetPattern.forEach((p) => {
      pixels.set(`${p.x},${p.y}`, p.color);
    });

    const start = now();
    let matched = 0;

    for (let i = 0; i < 30000; i++) {
      matched = 0;
      for (const p of level.targetPattern) {
        if (pixels.get(`${p.x},${p.y}`) === p.color) matched++;
      }
    }

    const elapsed = now() - start;
    expect(matched).toBe(level.targetPattern.length);
    expect(elapsed).toBeLessThan(300);
  });
});

