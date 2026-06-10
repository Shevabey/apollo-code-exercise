import { LevelConfig } from '@/core/config/gameTypes';

export const mazeLevels: LevelConfig[] = [
  {
    id: 'maze-level-1',
    gameType: 'GRID_MAZE',
    level: 1,
    meta: {
      title: 'Langkah Pertama',
      description: 'Belajar bergerak maju! Arahkan karakter menuju tujuan.',
      difficulty: 'easy',
      estimatedTimeSec: 60,
    },
    supportedBlocks: ['move_forward'],
    maxBlocks: 5,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [3, 0],
    },
    maze: {
      gridSize: [4, 1],
      paths: [[0, 0], [1, 0], [2, 0], [3, 0]],
    },
    instructions: [
      'Selamat datang di petualangan coding pertamamu!',
      'Seret blok "Maju" untuk menggerakkan karakter satu langkah ke depan.',
      'Susun beberapa blok untuk mencapai tujuan!',
    ],
    hints: [
      { type: 'GENERAL', message: 'Hitung berapa kotak antara kamu dan tujuan.' },
      { type: 'BLOCK', message: 'Kamu butuh 3 blok "Maju".' },
      { type: 'LOGIC', message: 'Karakter menghadap ke kanan. Setiap blok "Maju" memindahkan karakter 1 kotak ke kanan.' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 10,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: false,
    },
  },
  {
    id: 'maze-level-2',
    gameType: 'GRID_MAZE',
    level: 2,
    meta: {
      title: 'Berbelok',
      description: 'Belajar berbelok! Jalur memiliki tikungan.',
      difficulty: 'easy',
      estimatedTimeSec: 90,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right'],
    maxBlocks: 8,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [2, 2],
    },
    maze: {
      gridSize: [3, 3],
      paths: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
    },
    instructions: [
      'Jalur memiliki tikungan! Kamu harus berbelok.',
      'Gunakan "Belok Kiri" atau "Belok Kanan" untuk mengubah arah.',
      'Kemudian lanjutkan maju.',
    ],
    hints: [
      { type: 'GENERAL', message: 'Maju dulu, lalu belok di tikungan.' },
      { type: 'STRUCTURE', message: 'Pola: Maju → Maju → Belok Kiri → Maju → Maju' },
      { type: 'LOGIC', message: 'Saat karakter menghadap kanan dan kamu ingin turun, belok kiri.' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 15,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: false,
    },
  },
  {
    id: 'maze-level-3',
    gameType: 'GRID_MAZE',
    level: 3,
    meta: {
      title: 'Jalur Zigzag',
      description: 'Navigasi melalui beberapa tikungan!',
      difficulty: 'easy',
      estimatedTimeSec: 120,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right'],
    maxBlocks: 12,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [3, 2],
    },
    maze: {
      gridSize: [4, 3],
      paths: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
    },
    instructions: [
      'Jalur ini punya beberapa tikungan!',
      'Rencanakan rutenya sebelum menyusun blok.',
      'Pikirkan langkah demi langkah: maju, belok, maju, belok...',
    ],
    hints: [
      { type: 'LOGIC', message: 'Telusuri jalurnya dengan jarimu dulu.' },
      { type: 'STRUCTURE', message: 'Kamu butuh kombinasi belok kanan dan kiri.' },
      { type: 'BLOCK', message: 'Pola: Maju → Belok Kiri → Maju → Belok Kanan → Maju → Belok Kiri → Maju' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 20,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: false,
    },
  },
  {
    id: 'maze-level-4',
    gameType: 'GRID_MAZE',
    level: 4,
    meta: {
      title: 'Kekuatan Perulangan',
      description: 'Gunakan loop untuk mengulang aksi!',
      difficulty: 'easy',
      estimatedTimeSec: 120,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right', 'repeat'],
    maxBlocks: 4,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [5, 0],
    },
    maze: {
      gridSize: [6, 1],
      paths: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]],
    },
    instructions: [
      'Maju 5 kali itu membosankan!',
      'Gunakan blok "Ulangi" untuk menjalankan aksi berkali-kali.',
      'Letakkan "Maju" di dalam "Ulangi 5 kali".',
    ],
    hints: [
      { type: 'BLOCK', message: 'Gunakan "Ulangi 5 kali" dengan "Maju" di dalamnya.' },
      { type: 'LOGIC', message: 'Satu blok ulangi bisa menggantikan banyak blok maju!' },
      { type: 'STRUCTURE', message: 'Susunan: Ulangi(5) { Maju }' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 10,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: false,
    },
  },
  {
    id: 'maze-level-5',
    gameType: 'GRID_MAZE',
    level: 5,
    meta: {
      title: 'Tarian Persegi',
      description: 'Gunakan nested repeat untuk pola!',
      difficulty: 'medium',
      estimatedTimeSec: 180,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right', 'repeat'],
    maxBlocks: 6,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [0, 0],
    },
    maze: {
      gridSize: [3, 3],
      paths: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]],
    },
    instructions: [
      'Jalan mengelilingi persegi dan kembali ke awal!',
      'Perhatikan polanya: maju-maju-belok, diulang 4 kali.',
      'Bisakah kamu menggunakan loop dengan efisien?',
    ],
    hints: [
      { type: 'STRUCTURE', message: 'Setiap sisi punya pola yang sama.' },
      { type: 'LOGIC', message: 'Ulangi 4 kali: (Maju 2x, Belok Kanan)' },
      { type: 'BLOCK', message: 'Susunan: Ulangi(4) { Maju, Maju, Belok Kanan }' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 20,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: false,
    },
  },
  {
    id: 'maze-level-6',
    gameType: 'GRID_MAZE',
    level: 6,
    meta: {
      title: 'Sampai Tiba',
      description: 'Gunakan repeat-until untuk jarak yang tidak diketahui!',
      difficulty: 'medium',
      estimatedTimeSec: 180,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right', 'repeat_until'],
    maxBlocks: 5,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [7, 0],
    },
    maze: {
      gridSize: [8, 1],
      paths: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    },
    instructions: [
      'Tujuannya jauh sekali!',
      'Gunakan "Ulangi Sampai Tujuan" untuk terus bergerak.',
      'Loop berhenti otomatis saat kamu sampai tujuan.',
    ],
    hints: [
      { type: 'BLOCK', message: 'Letakkan "Maju" di dalam "Ulangi Sampai Tujuan".' },
      { type: 'LOGIC', message: 'Ini bekerja berapapun jarak tujuannya!' },
      { type: 'STRUCTURE', message: 'Susunan: Ulangi Sampai Tujuan { Maju }' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 20,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: false,
    },
  },
  {
    id: 'maze-level-7',
    gameType: 'GRID_MAZE',
    level: 7,
    meta: {
      title: 'Lihat Sebelum Melangkah',
      description: 'Gunakan kondisi untuk memeriksa jalur di depan!',
      difficulty: 'medium',
      estimatedTimeSec: 240,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right', 'repeat_until', 'if_path_ahead'],
    maxBlocks: 8,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [4, 2],
    },
    maze: {
      gridSize: [5, 3],
      paths: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2]],
      branches: [[2, 0]],
    },
    instructions: [
      'Jalur punya tikungan yang tidak terlihat!',
      'Gunakan "Jika Ada Jalan di Depan" untuk memeriksa sebelum maju.',
      'Kombinasikan dengan loop untuk navigasi otomatis.',
    ],
    hints: [
      { type: 'LOGIC', message: 'Periksa jika ada jalan di depan, lalu maju.' },
      { type: 'STRUCTURE', message: 'Gunakan repeat-until dengan kondisi di dalamnya.' },
      { type: 'BLOCK', message: 'Jika tidak ada jalan di depan, coba belok.' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 30,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: true,
    },
  },
  {
    id: 'maze-level-8',
    gameType: 'GRID_MAZE',
    level: 8,
    meta: {
      title: 'Keputusan Cerdas',
      description: 'Gunakan beberapa kondisi untuk navigasi!',
      difficulty: 'medium',
      estimatedTimeSec: 300,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right', 'repeat_until', 'if_path_ahead', 'if_path_left', 'if_path_right'],
    maxBlocks: 10,
    initialState: {
      player: [0, 0],
      direction: 'EAST',
      goal: [6, 3],
    },
    maze: {
      gridSize: [7, 4],
      paths: [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [5, 3], [6, 3]],
      branches: [[2, 0], [4, 1]],
      deadEnds: [[3, 0], [5, 1]],
    },
    instructions: [
      'Labirin ini punya banyak jalur!',
      'Periksa kiri, kanan, dan depan sebelum memutuskan.',
      'Buat algoritma umum yang bekerja untuk labirin apapun.',
    ],
    hints: [
      { type: 'LOGIC', message: 'Periksa apakah jalur ada sebelum berbelok.' },
      { type: 'STRUCTURE', message: 'Jika ada jalan di depan → maju. Jika tidak, periksa kiri atau kanan.' },
      { type: 'BLOCK', message: 'Gunakan prioritas: depan → kiri → kanan.' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 50,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: true,
    },
  },
  {
    id: 'maze-level-9',
    gameType: 'GRID_MAZE',
    level: 9,
    meta: {
      title: 'Pemikiran If-Else',
      description: 'Gunakan if-else untuk pilihan eksklusif!',
      difficulty: 'hard',
      estimatedTimeSec: 360,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right', 'repeat_until', 'if_path_ahead_else', 'if_path_left_else', 'if_path_right_else'],
    maxBlocks: 8,
    initialState: {
      player: [0, 2],
      direction: 'EAST',
      goal: [6, 0],
    },
    maze: {
      gridSize: [7, 4],
      paths: [[0, 2], [1, 2], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [4, 2], [5, 2], [5, 1], [5, 0], [6, 0]],
      branches: [[1, 2], [3, 0], [5, 2]],
    },
    instructions: [
      'Labirin kompleks ini membutuhkan keputusan cerdas!',
      'Blok if-else membiarkanmu menangani kedua kasus.',
      'Jika ada jalan di depan → maju. Jika tidak → belok dan coba lagi.',
    ],
    hints: [
      { type: 'LOGIC', message: 'Gunakan if-else agar selalu ada aksi.' },
      { type: 'STRUCTURE', message: 'Jika ada jalan di depan → maju. Jika tidak → belok kanan.' },
      { type: 'BLOCK', message: 'Susunan: Ulangi Sampai Tujuan { Jika Jalan Depan { Maju } Jika Tidak { Belok Kanan } }' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 100,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: true,
    },
  },
  {
    id: 'maze-level-10',
    gameType: 'GRID_MAZE',
    level: 10,
    meta: {
      title: 'Labirin Utama',
      description: 'Kuasai pemikiran algoritmik!',
      difficulty: 'hard',
      estimatedTimeSec: 480,
    },
    supportedBlocks: ['move_forward', 'turn_left', 'turn_right', 'repeat_until', 'if_path_ahead_else', 'if_path_left_else', 'if_path_right_else'],
    maxBlocks: 10,
    initialState: {
      player: [0, 4],
      direction: 'NORTH',
      goal: [7, 0],
    },
    maze: {
      gridSize: [8, 5],
      paths: [
        [0, 4], [0, 3], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0],
        [3, 0], [4, 0], [4, 1], [4, 2], [5, 2], [6, 2], [6, 1], [6, 0], [7, 0]
      ],
      branches: [[0, 2], [2, 2], [4, 0], [6, 2]],
      deadEnds: [[1, 4], [3, 2], [5, 0]],
    },
    instructions: [
      'Tantangan utama menunggumu!',
      'Buat algoritma pemecah labirin umum.',
      'Kodemu harus bekerja untuk layout labirin apapun!',
    ],
    hints: [
      { type: 'LOGIC', message: 'Ikuti dinding di kananmu (atau kiri).' },
      { type: 'STRUCTURE', message: 'Periksa semua arah secara sistematis.' },
      { type: 'BLOCK', message: 'Algoritma: Jika kanan terbuka → belok kanan & maju. Jika depan terbuka → maju. Jika tidak → belok kiri.' },
    ],
    rules: {
      allowCollision: false,
      maxSteps: 100,
    },
    effects: {
      animations: true,
      sounds: true,
      signalPulse: true,
    },
  },
];

export const blockDefinitions = {
  move_forward: {
    type: 'move_forward' as const,
    name: 'Maju',
    description: 'Bergerak satu langkah ke arah yang dihadapi.',
    category: 'movement' as const,
    color: '#3B82F6',
  },
  turn_left: {
    type: 'turn_left' as const,
    name: 'Belok Kiri',
    description: 'Berputar 90 derajat ke kiri.',
    category: 'movement' as const,
    color: '#3B82F6',
  },
  turn_right: {
    type: 'turn_right' as const,
    name: 'Belok Kanan',
    description: 'Berputar 90 derajat ke kanan.',
    category: 'movement' as const,
    color: '#3B82F6',
  },
  repeat: {
    type: 'repeat' as const,
    name: 'Ulangi',
    description: 'Ulangi blok di dalamnya beberapa kali.',
    category: 'loop' as const,
    color: '#22C55E',
  },
  repeat_until: {
    type: 'repeat_until' as const,
    name: 'Ulangi Sampai Tujuan',
    description: 'Ulangi sampai mencapai tujuan.',
    category: 'loop' as const,
    color: '#22C55E',
  },
  if_path_ahead: {
    type: 'if_path_ahead' as const,
    name: 'Jika Ada Jalan di Depan',
    description: 'Lakukan sesuatu hanya jika ada jalan di depan.',
    category: 'condition' as const,
    color: '#8B5CF6',
  },
  if_path_left: {
    type: 'if_path_left' as const,
    name: 'Jika Ada Jalan di Kiri',
    description: 'Lakukan sesuatu hanya jika ada jalan di kiri.',
    category: 'condition' as const,
    color: '#8B5CF6',
  },
  if_path_right: {
    type: 'if_path_right' as const,
    name: 'Jika Ada Jalan di Kanan',
    description: 'Lakukan sesuatu hanya jika ada jalan di kanan.',
    category: 'condition' as const,
    color: '#8B5CF6',
  },
  if_path_ahead_else: {
    type: 'if_path_ahead_else' as const,
    name: 'Jika Jalan Depan Jika Tidak',
    description: 'Lakukan satu hal jika ada jalan di depan, jika tidak lakukan yang lain.',
    category: 'logic' as const,
    color: '#F59E0B',
  },
  if_path_left_else: {
    type: 'if_path_left_else' as const,
    name: 'Jika Jalan Kiri Jika Tidak',
    description: 'Lakukan satu hal jika ada jalan di kiri, jika tidak lakukan yang lain.',
    category: 'logic' as const,
    color: '#F59E0B',
  },
  if_path_right_else: {
    type: 'if_path_right_else' as const,
    name: 'Jika Jalan Kanan Jika Tidak',
    description: 'Lakukan satu hal jika ada jalan di kanan, jika tidak lakukan yang lain.',
    category: 'logic' as const,
    color: '#F59E0B',
  },
};

export const gameTypes = [
  {
    id: 'GRID_MAZE',
    name: 'Maze Runner',
    description: 'Navigasi melalui labirin menggunakan blok gerakan dan logika.',
    icon: '🧭',
    levels: mazeLevels.length,
    color: 'from-blue-500 to-cyan-500',
  },
];
