/**
 * Pixel Art Levels - Konfigurasi skenario bawaan untuk gameplay Pixel Art
 */

import { PixelArtLevelConfig } from '@/core/config/pixelArtTypes';
import { HintType } from '@/core/config/baseTypes';

const hint = (type: HintType, message: string) => ({ type, message });

export const pixelArtLevels: PixelArtLevelConfig[] = [
  {
    id: 'pixel-level-1',
    gameType: 'PIXEL_ART',
    level: 1,
    meta: {
      title: 'Pixel Pertama',
      description: 'Belajar mewarnai satu pixel pada kanvas!',
      difficulty: 'easy',
      estimatedTimeSec: 60,
    },
    canvas: {
      gridSize: [4, 4],
      availableColors: ['#FF0000'],
      defaultColor: '#FF0000',
      backgroundColor: '#FFFFFF',
      maxBlocks: 3,
    },
    target: {
      pixels: [{ x: 1, y: 1, color: '#FF0000' }],
      tolerance: 1,
    },
    supportedBlocks: ['fill_pixel', 'move_to'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Selamat datang di Pixel Art! 🎨',
      'Gunakan blok "Pindah Ke" untuk memindahkan kursor ke posisi (1, 1).',
      'Lalu gunakan "Warnai Pixel" untuk mewarnai!',
    ],
    hints: [
      hint('GENERAL', 'Posisi (1,1) berarti kolom ke-2, baris ke-2 dari kiri atas.'),
      hint('BLOCK', 'Susunan: Pindah Ke (1,1) → Warnai Pixel'),
    ],
  },
  {
    id: 'pixel-level-2',
    gameType: 'PIXEL_ART',
    level: 2,
    meta: {
      title: 'Garis Horizontal',
      description: 'Gambar garis merah dari kiri ke kanan!',
      difficulty: 'easy',
      estimatedTimeSec: 90,
    },
    canvas: {
      gridSize: [5, 5],
      availableColors: ['#FF0000'],
      defaultColor: '#FF0000',
      backgroundColor: '#FFFFFF',
      maxBlocks: 6,
    },
    target: {
      pixels: [
        { x: 0, y: 2, color: '#FF0000' },
        { x: 1, y: 2, color: '#FF0000' },
        { x: 2, y: 2, color: '#FF0000' },
        { x: 3, y: 2, color: '#FF0000' },
        { x: 4, y: 2, color: '#FF0000' },
      ],
      tolerance: 1,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'move_to'],
    initialCursor: { x: 0, y: 2 },
    instructions: [
      'Gambar garis horizontal di tengah kanvas!',
      'Kursor sudah di posisi awal (0, 2).',
      'Warnai pixel, geser kanan, warnai lagi... ulangi sampai selesai!',
    ],
    hints: [
      hint('STRUCTURE', 'Pola: Warnai → Geser Kanan → Warnai → Geser Kanan → ...'),
      hint('BLOCK', 'Kamu butuh 5 blok "Warnai Pixel" dan 4 blok "Geser Kanan".'),
    ],
  },
  {
    id: 'pixel-level-3',
    gameType: 'PIXEL_ART',
    level: 3,
    meta: {
      title: 'Kekuatan Loop',
      description: 'Gunakan perulangan untuk efisiensi menggambar!',
      difficulty: 'easy',
      estimatedTimeSec: 90,
    },
    canvas: {
      gridSize: [6, 6],
      availableColors: ['#0000FF'],
      defaultColor: '#0000FF',
      backgroundColor: '#FFFFFF',
      maxBlocks: 4,
    },
    target: {
      pixels: [
        { x: 0, y: 0, color: '#0000FF' },
        { x: 1, y: 0, color: '#0000FF' },
        { x: 2, y: 0, color: '#0000FF' },
        { x: 3, y: 0, color: '#0000FF' },
        { x: 4, y: 0, color: '#0000FF' },
        { x: 5, y: 0, color: '#0000FF' },
      ],
      tolerance: 1,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'repeat'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Menggambar 6 pixel satu-satu itu capek!',
      'Gunakan blok "Ulangi" untuk otomatis.',
      'Letakkan "Warnai Pixel" dan "Geser Kanan" di dalam "Ulangi 6 kali".',
    ],
    hints: [
      hint('LOGIC', 'Satu blok ulangi menggantikan banyak blok!'),
      hint('BLOCK', 'Susunan: Ulangi(6) { Warnai Pixel, Geser Kanan }'),
    ],
  },
  {
    id: 'pixel-level-4',
    gameType: 'PIXEL_ART',
    level: 4,
    meta: {
      title: 'Dua Warna',
      description: 'Gunakan dua warna untuk membuat pola!',
      difficulty: 'easy',
      estimatedTimeSec: 120,
    },
    canvas: {
      gridSize: [4, 4],
      availableColors: ['#FF0000', '#0000FF'],
      defaultColor: '#FF0000',
      backgroundColor: '#FFFFFF',
      maxBlocks: 8,
    },
    target: {
      pixels: [
        { x: 0, y: 0, color: '#FF0000' },
        { x: 1, y: 0, color: '#0000FF' },
        { x: 2, y: 0, color: '#FF0000' },
        { x: 3, y: 0, color: '#0000FF' },
      ],
      tolerance: 1,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'set_color'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Sekarang kamu punya 2 warna! 🔴🔵',
      'Gunakan "Pilih Warna" untuk mengganti warna sebelum mewarnai.',
      'Buat pola bergantian: merah, biru, merah, biru.',
    ],
    hints: [
      hint('STRUCTURE', 'Pilih Merah → Warnai → Geser → Pilih Biru → Warnai → Geser → ...'),
      hint('BLOCK', '8 blok: alternasi antara Pilih Warna dan Warnai Pixel'),
    ],
  },
  {
    id: 'pixel-level-5',
    gameType: 'PIXEL_ART',
    level: 5,
    meta: {
      title: 'Kotak Persegi',
      description: 'Gambar outline kotak persegi!',
      difficulty: 'medium',
      estimatedTimeSec: 150,
    },
    canvas: {
      gridSize: [5, 5],
      availableColors: ['#22C55E'],
      defaultColor: '#22C55E',
      backgroundColor: '#FFFFFF',
      maxBlocks: 12,
    },
    target: {
      pixels: [
        // Baris atas
        { x: 0, y: 0, color: '#22C55E' }, { x: 1, y: 0, color: '#22C55E' },
        { x: 2, y: 0, color: '#22C55E' }, { x: 3, y: 0, color: '#22C55E' },
        { x: 4, y: 0, color: '#22C55E' },
        // Baris bawah
        { x: 0, y: 4, color: '#22C55E' }, { x: 1, y: 4, color: '#22C55E' },
        { x: 2, y: 4, color: '#22C55E' }, { x: 3, y: 4, color: '#22C55E' },
        { x: 4, y: 4, color: '#22C55E' },
        // Kolom kiri
        { x: 0, y: 1, color: '#22C55E' }, { x: 0, y: 2, color: '#22C55E' },
        { x: 0, y: 3, color: '#22C55E' },
        // Kolom kanan
        { x: 4, y: 1, color: '#22C55E' }, { x: 4, y: 2, color: '#22C55E' },
        { x: 4, y: 3, color: '#22C55E' },
      ],
      tolerance: 1,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'move_down', 'move_to', 'repeat'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Gambar bingkai kotak persegi! 🟩',
      'Kamu perlu menggambar 4 sisi: atas, kanan, bawah, kiri.',
      'Gunakan loop untuk efisiensi!',
    ],
    hints: [
      hint('STRUCTURE', 'Gambar per sisi: baris atas → kolom kanan → baris bawah → kolom kiri.'),
      hint('LOGIC', 'Gunakan Ulangi(5) untuk setiap sisi, lalu pindah kursor.'),
    ],
  },
  {
    id: 'pixel-level-6',
    gameType: 'PIXEL_ART',
    level: 6,
    meta: {
      title: 'Bendera Tiga Warna',
      description: 'Gambar bendera dengan tiga warna vertikal!',
      difficulty: 'medium',
      estimatedTimeSec: 180,
    },
    canvas: {
      gridSize: [6, 4],
      availableColors: ['#FF0000', '#FFFFFF', '#0000FF'],
      defaultColor: '#FF0000',
      backgroundColor: '#888888',
      maxBlocks: 15,
    },
    target: {
      pixels: [
        // Kolom 0-1: Merah
        ...[0,1].flatMap(x => [0,1,2,3].map(y => ({ x, y, color: '#FF0000' as const }))),
        // Kolom 2-3: Putih
        ...[2,3].flatMap(x => [0,1,2,3].map(y => ({ x, y, color: '#FFFFFF' as const }))),
        // Kolom 4-5: Biru
        ...[4,5].flatMap(x => [0,1,2,3].map(y => ({ x, y, color: '#0000FF' as const }))),
      ],
      tolerance: 1,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'move_down', 'move_to', 'set_color', 'repeat', 'fill_column'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Gambar bendera tiga warna! 🏳️',
      'Kolom 1-2: Merah, Kolom 3-4: Putih, Kolom 5-6: Biru.',
      'Gunakan "Warnai Kolom" untuk efisiensi!',
    ],
    hints: [
      hint('BLOCK', 'Gunakan Pilih Warna → Warnai Kolom → Geser Kanan untuk setiap warna.'),
      hint('STRUCTURE', 'Ulangi 2x: (Warnai Kolom, Geser Kanan) untuk setiap warna.'),
    ],
  },
  {
    id: 'pixel-level-7',
    gameType: 'PIXEL_ART',
    level: 7,
    meta: {
      title: 'Pola Papan Catur',
      description: 'Buat pola kotak-kotak hitam putih!',
      difficulty: 'medium',
      estimatedTimeSec: 200,
    },
    canvas: {
      gridSize: [4, 4],
      availableColors: ['#000000', '#FFFFFF'],
      defaultColor: '#000000',
      backgroundColor: '#888888',
      maxBlocks: 20,
    },
    target: {
      pixels: [
        { x: 0, y: 0, color: '#000000' }, { x: 1, y: 0, color: '#FFFFFF' },
        { x: 2, y: 0, color: '#000000' }, { x: 3, y: 0, color: '#FFFFFF' },
        { x: 0, y: 1, color: '#FFFFFF' }, { x: 1, y: 1, color: '#000000' },
        { x: 2, y: 1, color: '#FFFFFF' }, { x: 3, y: 1, color: '#000000' },
        { x: 0, y: 2, color: '#000000' }, { x: 1, y: 2, color: '#FFFFFF' },
        { x: 2, y: 2, color: '#000000' }, { x: 3, y: 2, color: '#FFFFFF' },
        { x: 0, y: 3, color: '#FFFFFF' }, { x: 1, y: 3, color: '#000000' },
        { x: 2, y: 3, color: '#FFFFFF' }, { x: 3, y: 3, color: '#000000' },
      ],
      tolerance: 1,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'move_down', 'move_to', 'set_color', 'repeat'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Buat pola papan catur! ♟️',
      'Pola bergantian: hitam-putih pada setiap baris.',
      'Baris berikutnya dimulai dengan warna yang berlawanan!',
    ],
    hints: [
      hint('LOGIC', 'Baris genap dimulai hitam, baris ganjil dimulai putih.'),
      hint('STRUCTURE', 'Untuk setiap baris: alternasi warna → geser kanan → warnai.'),
    ],
  },
  {
    id: 'pixel-level-8',
    gameType: 'PIXEL_ART',
    level: 8,
    meta: {
      title: 'Hati ❤️',
      description: 'Gambar bentuk hati dari pixel!',
      difficulty: 'hard',
      estimatedTimeSec: 240,
    },
    canvas: {
      gridSize: [7, 6],
      availableColors: ['#FF0000', '#FF8888'],
      defaultColor: '#FF0000',
      backgroundColor: '#FFFFFF',
      maxBlocks: 25,
    },
    target: {
      pixels: [
        // Row 0
        { x: 1, y: 0, color: '#FF0000' }, { x: 2, y: 0, color: '#FF0000' },
        { x: 4, y: 0, color: '#FF0000' }, { x: 5, y: 0, color: '#FF0000' },
        // Row 1
        { x: 0, y: 1, color: '#FF0000' }, { x: 1, y: 1, color: '#FF8888' },
        { x: 2, y: 1, color: '#FF0000' }, { x: 3, y: 1, color: '#FF0000' },
        { x: 4, y: 1, color: '#FF0000' }, { x: 5, y: 1, color: '#FF0000' },
        { x: 6, y: 1, color: '#FF0000' },
        // Row 2
        { x: 0, y: 2, color: '#FF0000' }, { x: 1, y: 2, color: '#FF0000' },
        { x: 2, y: 2, color: '#FF0000' }, { x: 3, y: 2, color: '#FF0000' },
        { x: 4, y: 2, color: '#FF0000' }, { x: 5, y: 2, color: '#FF0000' },
        { x: 6, y: 2, color: '#FF0000' },
        // Row 3
        { x: 1, y: 3, color: '#FF0000' }, { x: 2, y: 3, color: '#FF0000' },
        { x: 3, y: 3, color: '#FF0000' }, { x: 4, y: 3, color: '#FF0000' },
        { x: 5, y: 3, color: '#FF0000' },
        // Row 4
        { x: 2, y: 4, color: '#FF0000' }, { x: 3, y: 4, color: '#FF0000' },
        { x: 4, y: 4, color: '#FF0000' },
        // Row 5
        { x: 3, y: 5, color: '#FF0000' },
      ],
      tolerance: 0.9,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'move_down', 'move_left', 'move_to', 'set_color', 'repeat'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Gambar bentuk hati! ❤️',
      'Gunakan kombinasi blok gerakan dan pewarnaan.',
      'Perhatikan pola simetris dari bentuk hati.',
    ],
    hints: [
      hint('STRUCTURE', 'Gambar per baris dari atas ke bawah.'),
      hint('LOGIC', 'Setiap baris semakin menyempit ke tengah.'),
      hint('BLOCK', 'Pindah ke awal baris → warnai pixel-pixel baris tersebut → pindah ke baris berikutnya.'),
    ],
  },
  {
    id: 'pixel-level-9',
    gameType: 'PIXEL_ART',
    level: 9,
    meta: {
      title: 'Rumah Sederhana',
      description: 'Gambar rumah pixel dengan atap dan pintu!',
      difficulty: 'hard',
      estimatedTimeSec: 300,
    },
    canvas: {
      gridSize: [7, 7],
      availableColors: ['#FF0000', '#FFFF00', '#8800FF', '#00FF00', '#0000FF'],
      defaultColor: '#FF0000',
      backgroundColor: '#88FF88',
      maxBlocks: 30,
    },
    target: {
      pixels: [
        // Atap (segitiga merah)
        { x: 3, y: 0, color: '#FF0000' },
        { x: 2, y: 1, color: '#FF0000' }, { x: 3, y: 1, color: '#FF0000' }, { x: 4, y: 1, color: '#FF0000' },
        { x: 1, y: 2, color: '#FF0000' }, { x: 2, y: 2, color: '#FF0000' }, { x: 3, y: 2, color: '#FF0000' },
        { x: 4, y: 2, color: '#FF0000' }, { x: 5, y: 2, color: '#FF0000' },
        // Dinding (kuning)
        ...[1,2,3,4,5].flatMap(x => [3,4,5].map(y => ({ x, y, color: '#FFFF00' as const }))),
        // Pintu (ungu)
        { x: 3, y: 4, color: '#8800FF' }, { x: 3, y: 5, color: '#8800FF' },
        // Jendela (biru)
        { x: 2, y: 3, color: '#0000FF' }, { x: 4, y: 3, color: '#0000FF' },
      ],
      tolerance: 0.85,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'move_down', 'move_to', 'set_color', 'repeat', 'fill_row', 'fill_rect'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Gambar rumah pixel! 🏠',
      'Atap merah segitiga, dinding kuning, pintu ungu, jendela biru.',
      'Gunakan blok isi kotak untuk area besar!',
    ],
    hints: [
      hint('STRUCTURE', 'Gambar per bagian: atap → dinding → pintu → jendela.'),
      hint('LOGIC', 'Dinding adalah persegi panjang 5x3 yang bisa pakai fill_rect.'),
      hint('BLOCK', 'Ganti warna sebelum menggambar setiap bagian.'),
    ],
  },
  {
    id: 'pixel-level-10',
    gameType: 'PIXEL_ART',
    level: 10,
    meta: {
      title: 'Kreasi Bebas',
      description: 'Buat karya pixel art kreatifmu sendiri!',
      difficulty: 'hard',
      estimatedTimeSec: 360,
    },
    canvas: {
      gridSize: [8, 8],
      availableColors: ['#000000','#FFFFFF','#FF0000','#00FF00','#0000FF','#FFFF00','#FF00FF','#00FFFF','#FF8800','#8800FF'],
      defaultColor: '#000000',
      backgroundColor: '#FFFFFF',
      maxBlocks: 40,
    },
    target: {
      pixels: [
        // Smiley face
        { x: 2, y: 1, color: '#FFFF00' }, { x: 3, y: 1, color: '#FFFF00' },
        { x: 4, y: 1, color: '#FFFF00' }, { x: 5, y: 1, color: '#FFFF00' },
        { x: 1, y: 2, color: '#FFFF00' }, { x: 6, y: 2, color: '#FFFF00' },
        { x: 1, y: 3, color: '#FFFF00' }, { x: 3, y: 3, color: '#000000' },
        { x: 5, y: 3, color: '#000000' }, { x: 6, y: 3, color: '#FFFF00' },
        { x: 1, y: 4, color: '#FFFF00' }, { x: 6, y: 4, color: '#FFFF00' },
        { x: 1, y: 5, color: '#FFFF00' }, { x: 3, y: 5, color: '#FF0000' },
        { x: 4, y: 5, color: '#FF0000' }, { x: 6, y: 5, color: '#FFFF00' },
        { x: 2, y: 6, color: '#FFFF00' }, { x: 3, y: 6, color: '#FFFF00' },
        { x: 4, y: 6, color: '#FFFF00' }, { x: 5, y: 6, color: '#FFFF00' },
      ],
      tolerance: 0.85,
    },
    supportedBlocks: ['fill_pixel', 'move_right', 'move_left', 'move_down', 'move_up', 'move_to', 'set_color', 'repeat', 'fill_row', 'fill_column', 'fill_rect'],
    initialCursor: { x: 0, y: 0 },
    instructions: [
      'Level terakhir! 🎉',
      'Gambar wajah smiley menggunakan semua blok yang telah dipelajari.',
      'Gabungkan semua teknik: gerakan, perulangan, dan pewarnaan!',
    ],
    hints: [
      hint('GENERAL', 'Gambar per bagian: lingkaran → mata → mulut.'),
      hint('STRUCTURE', 'Gunakan move_to untuk berpindah antar bagian.'),
      hint('LOGIC', 'Bagian lingkaran bisa dibuat baris per baris.'),
    ],
  },
];
