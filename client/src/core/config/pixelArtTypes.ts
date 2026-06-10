/**
 * Pixel Art Types - Definisi tipe dan interface untuk gameplay Pixel Art
 * Layer: Core / Config
 */

import { BaseScenarioConfig, Position } from './baseTypes';

// ==================== PIXEL ART BLOCK TYPES ====================

export type PixelArtBlockType =
  | 'set_color'
  | 'move_to'
  | 'move_right'
  | 'move_left'
  | 'move_up'
  | 'move_down'
  | 'fill_pixel'
  | 'fill_row'
  | 'fill_column'
  | 'repeat'
  | 'repeat_pattern'
  | 'if_color'
  | 'fill_rect';

export type PixelColor = string;

// ==================== CANVAS CONFIG ====================

export interface PixelArtCanvasConfig {
  gridSize: [number, number];
  availableColors: PixelColor[];
  defaultColor: PixelColor;
  backgroundColor: PixelColor;
  maxBlocks: number;
}

export interface PixelCell {
  x: number;
  y: number;
  color: PixelColor;
}

export interface PixelArtTarget {
  pixels: PixelCell[];
  tolerance: number;
}

export interface PixelArtLevelConfig extends BaseScenarioConfig {
  gameType: 'PIXEL_ART';
  canvas: PixelArtCanvasConfig;
  target: PixelArtTarget;
  supportedBlocks: PixelArtBlockType[];
  initialCursor: Position;
}

// ==================== BLOCK DEFINITIONS ====================

export interface PixelArtBlockDefinition {
  type: PixelArtBlockType;
  name: string;
  description: string;
  category: 'movement' | 'drawing' | 'loop' | 'condition';
  color: string;
  icon: string;
}

export const PIXEL_ART_BLOCK_DEFINITIONS: Record<PixelArtBlockType, PixelArtBlockDefinition> = {
  set_color: { type: 'set_color', name: 'Pilih Warna', description: 'Pilih warna untuk menggambar', category: 'drawing', color: '#EC4899', icon: '🎨' },
  move_to: { type: 'move_to', name: 'Pindah Ke', description: 'Pindahkan kursor ke posisi (x, y)', category: 'movement', color: '#3B82F6', icon: '📍' },
  move_right: { type: 'move_right', name: 'Geser Kanan', description: 'Geser kursor 1 langkah ke kanan', category: 'movement', color: '#3B82F6', icon: '➡️' },
  move_left: { type: 'move_left', name: 'Geser Kiri', description: 'Geser kursor 1 langkah ke kiri', category: 'movement', color: '#3B82F6', icon: '⬅️' },
  move_up: { type: 'move_up', name: 'Geser Atas', description: 'Geser kursor 1 langkah ke atas', category: 'movement', color: '#3B82F6', icon: '⬆️' },
  move_down: { type: 'move_down', name: 'Geser Bawah', description: 'Geser kursor 1 langkah ke bawah', category: 'movement', color: '#3B82F6', icon: '⬇️' },
  fill_pixel: { type: 'fill_pixel', name: 'Warnai Pixel', description: 'Warnai pixel di posisi kursor saat ini', category: 'drawing', color: '#EC4899', icon: '🖌️' },
  fill_row: { type: 'fill_row', name: 'Warnai Baris', description: 'Warnai seluruh baris pada posisi kursor', category: 'drawing', color: '#EC4899', icon: '↔️' },
  fill_column: { type: 'fill_column', name: 'Warnai Kolom', description: 'Warnai seluruh kolom pada posisi kursor', category: 'drawing', color: '#EC4899', icon: '↕️' },
  repeat: { type: 'repeat', name: 'Ulangi', description: 'Ulangi blok di dalamnya N kali', category: 'loop', color: '#22C55E', icon: '🔄' },
  repeat_pattern: { type: 'repeat_pattern', name: 'Ulangi Pola', description: 'Ulangi pola warna secara bergantian', category: 'loop', color: '#22C55E', icon: '🔁' },
  if_color: { type: 'if_color', name: 'Jika Warna', description: 'Lakukan sesuatu jika pixel berwarna tertentu', category: 'condition', color: '#F59E0B', icon: '❓' },
  fill_rect: { type: 'fill_rect', name: 'Isi Kotak', description: 'Isi area persegi panjang dengan warna', category: 'drawing', color: '#EC4899', icon: '⬛' },
};

export interface ColorInfo {
  hex: PixelColor;
  name: string;
}

export const COLOR_PALETTE: ColorInfo[] = [
  { hex: '#000000', name: 'Hitam' }, { hex: '#FFFFFF', name: 'Putih' },
  { hex: '#FF0000', name: 'Merah' }, { hex: '#00FF00', name: 'Hijau' },
  { hex: '#0000FF', name: 'Biru' }, { hex: '#FFFF00', name: 'Kuning' },
  { hex: '#FF00FF', name: 'Magenta' }, { hex: '#00FFFF', name: 'Cyan' },
  { hex: '#FF8800', name: 'Oranye' }, { hex: '#8800FF', name: 'Ungu' },
  { hex: '#88FF00', name: 'Lime' }, { hex: '#FF0088', name: 'Pink' },
  { hex: '#888888', name: 'Abu-abu' }, { hex: '#FF8888', name: 'Merah Muda' },
  { hex: '#88FF88', name: 'Hijau Muda' }, { hex: '#8888FF', name: 'Biru Muda' },
];
