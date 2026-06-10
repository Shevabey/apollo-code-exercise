/**
 * Apollo Junior - Blockly Configuration
 * Block definitions and difficulty-based configurations for all behaviors
 */

import type { BehaviorType } from './mock';

// ============================================
// Types
// ============================================

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface BlockDefinition {
    type: string;
    category: string;
    colour: string;
    tooltip: string;
    emoji: string;
    displayName: string;
}

export interface BlocklyToolboxCategory {
    kind: 'category';
    name: string;
    colour: string;
    contents: Array<{ kind: 'block'; type: string }>;
}

export interface BlocklyToolbox {
    kind: 'categoryToolbox';
    contents: BlocklyToolboxCategory[];
}

// ============================================
// Block Definitions per Behavior
// ============================================

export const MAZE_BLOCKS: Record<string, BlockDefinition> = {
    // Gerakan
    move_forward: { type: 'move_forward', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '⬆️', displayName: 'Maju', tooltip: 'Bergerak maju satu langkah' },
    move_backward: { type: 'move_backward', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '⬇️', displayName: 'Mundur', tooltip: 'Bergerak mundur satu langkah' },
    turn_left: { type: 'turn_left', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '↩️', displayName: 'Belok Kiri', tooltip: 'Berputar ke kiri' },
    turn_right: { type: 'turn_right', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '↪️', displayName: 'Belok Kanan', tooltip: 'Berputar ke kanan' },
    // Kontrol
    repeat_times: { type: 'repeat_times', category: '🔁 Kontrol', colour: '#9C27B0', emoji: '🔁', displayName: 'Ulangi X kali', tooltip: 'Mengulangi blok di dalamnya' },
    repeat_until: { type: 'repeat_until', category: '🔁 Kontrol', colour: '#9C27B0', emoji: '🔄', displayName: 'Ulangi sampai', tooltip: 'Ulangi sampai kondisi terpenuhi' },
    for_loop: { type: 'for_loop', category: '🔁 Kontrol', colour: '#9C27B0', emoji: '🔢', displayName: 'Untuk i dari 0', tooltip: 'Loop dengan variabel i' },
    // Kondisi
    if_path_ahead: { type: 'if_path_ahead', category: '❓ Kondisi', colour: '#FF5722', emoji: '❓', displayName: 'Jika ada jalan depan', tooltip: 'Cek apakah ada jalan di depan' },
    if_path_left: { type: 'if_path_left', category: '❓ Kondisi', colour: '#FF5722', emoji: '❓', displayName: 'Jika ada jalan kiri', tooltip: 'Cek apakah ada jalan di kiri' },
    if_path_right: { type: 'if_path_right', category: '❓ Kondisi', colour: '#FF5722', emoji: '❓', displayName: 'Jika ada jalan kanan', tooltip: 'Cek apakah ada jalan di kanan' },
    if_at_goal: { type: 'if_at_goal', category: '❓ Kondisi', colour: '#FF5722', emoji: '🏁', displayName: 'Jika di tujuan', tooltip: 'Cek apakah sudah di tujuan' },
    // Aksi
    collect_star: { type: 'collect_star', category: '⭐ Aksi', colour: '#FF9800', emoji: '⭐', displayName: 'Ambil Bintang', tooltip: 'Mengambil bintang di posisi saat ini' },
    collect_key: { type: 'collect_key', category: '⭐ Aksi', colour: '#FF9800', emoji: '🔑', displayName: 'Ambil Kunci', tooltip: 'Mengambil kunci' },
    open_door: { type: 'open_door', category: '⭐ Aksi', colour: '#FF9800', emoji: '🚪', displayName: 'Buka Pintu', tooltip: 'Membuka pintu dengan kunci' },
    wait: { type: 'wait', category: '⭐ Aksi', colour: '#FF9800', emoji: '⏱️', displayName: 'Tunggu', tooltip: 'Tunggu beberapa detik' },
};

export const PIXEL_BLOCKS: Record<string, BlockDefinition> = {
    // Gambar
    pixel_draw: { type: 'pixel_draw', category: '🖌️ Gambar', colour: '#E91E63', emoji: '🎨', displayName: 'Gambar pixel', tooltip: 'Gambar pixel di posisi saat ini' },
    pixel_clear: { type: 'pixel_clear', category: '🖌️ Gambar', colour: '#E91E63', emoji: '🗑️', displayName: 'Hapus pixel', tooltip: 'Hapus pixel di posisi saat ini' },
    pixel_fill_rect: { type: 'pixel_fill_rect', category: '🖌️ Gambar', colour: '#E91E63', emoji: '⬛', displayName: 'Isi kotak', tooltip: 'Isi area kotak' },
    // Gerakan
    pixel_move_right: { type: 'pixel_move_right', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '➡️', displayName: 'Geser kanan', tooltip: 'Geser kursor ke kanan' },
    pixel_move_left: { type: 'pixel_move_left', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '⬅️', displayName: 'Geser kiri', tooltip: 'Geser kursor ke kiri' },
    pixel_move_up: { type: 'pixel_move_up', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '⬆️', displayName: 'Geser atas', tooltip: 'Geser kursor ke atas' },
    pixel_move_down: { type: 'pixel_move_down', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '⬇️', displayName: 'Geser bawah', tooltip: 'Geser kursor ke bawah' },
    pixel_goto: { type: 'pixel_goto', category: '🏃 Gerakan', colour: '#4CAF50', emoji: '📍', displayName: 'Ke posisi (X,Y)', tooltip: 'Pindah ke posisi tertentu' },
    // Warna
    pixel_set_color: { type: 'pixel_set_color', category: '🎨 Warna', colour: '#9C27B0', emoji: '🎨', displayName: 'Pilih warna', tooltip: 'Set warna untuk menggambar' },
    pixel_random_color: { type: 'pixel_random_color', category: '🎨 Warna', colour: '#9C27B0', emoji: '🌈', displayName: 'Warna acak', tooltip: 'Gunakan warna acak' },
    // Kontrol
    repeat_times: { type: 'repeat_times', category: '🔁 Kontrol', colour: '#FFEB3B', emoji: '🔁', displayName: 'Ulangi X kali', tooltip: 'Mengulangi blok di dalamnya' },
    for_loop: { type: 'for_loop', category: '🔁 Kontrol', colour: '#FFEB3B', emoji: '🔢', displayName: 'Untuk i dari 0', tooltip: 'Loop dengan variabel i' },
    for_loop_nested: { type: 'for_loop_nested', category: '🔁 Kontrol', colour: '#FFEB3B', emoji: '🔢', displayName: 'Untuk j dari 0', tooltip: 'Nested loop dengan variabel j' },
};

export const MUSIC_BLOCKS: Record<string, BlockDefinition> = {
    // Nada
    music_play_note: { type: 'music_play_note', category: '🎵 Nada', colour: '#E91E63', emoji: '🎵', displayName: 'Mainkan nada', tooltip: 'Mainkan sebuah nada' },
    music_play_chord: { type: 'music_play_chord', category: '🎵 Nada', colour: '#E91E63', emoji: '🎹', displayName: 'Mainkan akor', tooltip: 'Mainkan akor/chord' },
    music_set_instrument: { type: 'music_set_instrument', category: '🎵 Nada', colour: '#E91E63', emoji: '🎸', displayName: 'Pilih instrumen', tooltip: 'Pilih instrumen musik' },
    // Tempo
    music_rest: { type: 'music_rest', category: '⏱️ Tempo', colour: '#FF9800', emoji: '⏸️', displayName: 'Jeda', tooltip: 'Jeda beberapa ketukan' },
    music_set_tempo: { type: 'music_set_tempo', category: '⏱️ Tempo', colour: '#FF9800', emoji: '⏱️', displayName: 'Set tempo', tooltip: 'Atur kecepatan musik' },
    music_set_duration: { type: 'music_set_duration', category: '⏱️ Tempo', colour: '#FF9800', emoji: '📏', displayName: 'Durasi nada', tooltip: 'Atur durasi tiap nada' },
    // Volume
    music_set_volume: { type: 'music_set_volume', category: '🔊 Volume', colour: '#2196F3', emoji: '🔊', displayName: 'Set volume', tooltip: 'Atur volume musik' },
    music_crescendo: { type: 'music_crescendo', category: '🔊 Volume', colour: '#2196F3', emoji: '📈', displayName: 'Crescendo', tooltip: 'Volume naik perlahan' },
    // Kontrol
    repeat_times: { type: 'repeat_times', category: '🔁 Kontrol', colour: '#9C27B0', emoji: '🔁', displayName: 'Ulangi X kali', tooltip: 'Mengulangi blok di dalamnya' },
    music_repeat_section: { type: 'music_repeat_section', category: '🔁 Kontrol', colour: '#9C27B0', emoji: '🔁', displayName: 'Ulangi bagian', tooltip: 'Ulangi bagian musik' },
};

export const POSE_BLOCKS: Record<string, BlockDefinition> = {
    // Tangan
    pose_raise_hand: { type: 'pose_raise_hand', category: '🖐️ Tangan', colour: '#4CAF50', emoji: '🖐️', displayName: 'Angkat tangan', tooltip: 'Angkat tangan ke atas' },
    pose_wave_hand: { type: 'pose_wave_hand', category: '🖐️ Tangan', colour: '#4CAF50', emoji: '👋', displayName: 'Lambaikan tangan', tooltip: 'Lambaikan tangan' },
    pose_point: { type: 'pose_point', category: '🖐️ Tangan', colour: '#4CAF50', emoji: '👆', displayName: 'Tunjuk', tooltip: 'Arahkan tangan menunjuk' },
    pose_clap: { type: 'pose_clap', category: '🖐️ Tangan', colour: '#4CAF50', emoji: '👏', displayName: 'Tepuk tangan', tooltip: 'Tepukan tangan' },
    // Kaki
    pose_stand: { type: 'pose_stand', category: '🦵 Kaki', colour: '#2196F3', emoji: '🧍', displayName: 'Berdiri', tooltip: 'Posisi berdiri tegak' },
    pose_jump: { type: 'pose_jump', category: '🦵 Kaki', colour: '#2196F3', emoji: '🦘', displayName: 'Lompat', tooltip: 'Melompat' },
    pose_step_forward: { type: 'pose_step_forward', category: '🦵 Kaki', colour: '#2196F3', emoji: '🚶', displayName: 'Langkah maju', tooltip: 'Langkah ke depan' },
    pose_squat: { type: 'pose_squat', category: '🦵 Kaki', colour: '#2196F3', emoji: '🏋️', displayName: 'Jongkok', tooltip: 'Posisi jongkok' },
    // Gerakan
    pose_rotate_body: { type: 'pose_rotate_body', category: '🧘 Gerakan', colour: '#9C27B0', emoji: '🔄', displayName: 'Putar badan', tooltip: 'Putar badan ke samping' },
    pose_bend: { type: 'pose_bend', category: '🧘 Gerakan', colour: '#9C27B0', emoji: '🙇', displayName: 'Membungkuk', tooltip: 'Membungkukkan badan' },
    pose_dance_move: { type: 'pose_dance_move', category: '🧘 Gerakan', colour: '#9C27B0', emoji: '💃', displayName: 'Gerakan dansa', tooltip: 'Gerakan dansa kreatif' },
    // Timing
    pose_hold: { type: 'pose_hold', category: '⏱️ Timing', colour: '#FF9800', emoji: '⏸️', displayName: 'Tahan pose', tooltip: 'Tahan posisi saat ini' },
    wait: { type: 'wait', category: '⏱️ Timing', colour: '#FF9800', emoji: '⏱️', displayName: 'Tunggu', tooltip: 'Tunggu beberapa detik' },
    // Kontrol
    repeat_times: { type: 'repeat_times', category: '🔁 Kontrol', colour: '#FFEB3B', emoji: '🔁', displayName: 'Ulangi X kali', tooltip: 'Mengulangi blok di dalamnya' },
    pose_sequence: { type: 'pose_sequence', category: '🔁 Kontrol', colour: '#FFEB3B', emoji: '📋', displayName: 'Urutan pose', tooltip: 'Rangkaian pose berurutan' },
};

// ============================================
// All Blocks by Behavior
// ============================================

export const BLOCKS_BY_BEHAVIOR: Record<BehaviorType, Record<string, BlockDefinition>> = {
    maze: MAZE_BLOCKS,
    pixel: PIXEL_BLOCKS,
    music: MUSIC_BLOCKS,
    pose: POSE_BLOCKS,
};

// ============================================
// Difficulty-based Block Configurations
// ============================================

export const BLOCK_CONFIG: Record<BehaviorType, Record<Difficulty, string[]>> = {
    maze: {
        easy: ['move_forward', 'turn_left', 'turn_right', 'collect_star'],
        medium: [
            'move_forward', 'move_backward', 'turn_left', 'turn_right',
            'repeat_times', 'collect_star', 'collect_key', 'open_door', 'wait'
        ],
        hard: [
            'move_forward', 'move_backward', 'turn_left', 'turn_right',
            'repeat_times', 'repeat_until', 'for_loop',
            'if_path_ahead', 'if_path_left', 'if_path_right', 'if_at_goal',
            'collect_star', 'collect_key', 'open_door', 'wait'
        ],
    },
    pixel: {
        easy: ['pixel_draw', 'pixel_move_right', 'pixel_move_down', 'pixel_set_color'],
        medium: [
            'pixel_draw', 'pixel_clear',
            'pixel_move_right', 'pixel_move_left', 'pixel_move_up', 'pixel_move_down',
            'pixel_set_color', 'repeat_times'
        ],
        hard: [
            'pixel_draw', 'pixel_clear', 'pixel_fill_rect',
            'pixel_move_right', 'pixel_move_left', 'pixel_move_up', 'pixel_move_down', 'pixel_goto',
            'pixel_set_color', 'pixel_random_color',
            'repeat_times', 'for_loop', 'for_loop_nested'
        ],
    },
    music: {
        easy: ['music_play_note', 'music_rest'],
        medium: [
            'music_play_note', 'music_rest',
            'music_set_instrument', 'music_set_tempo', 'music_set_volume',
            'repeat_times'
        ],
        hard: [
            'music_play_note', 'music_play_chord', 'music_rest',
            'music_set_instrument', 'music_set_tempo', 'music_set_duration',
            'music_set_volume', 'music_crescendo',
            'repeat_times', 'music_repeat_section'
        ],
    },
    pose: {
        easy: ['pose_raise_hand', 'pose_wave_hand', 'pose_stand', 'pose_jump', 'pose_hold', 'wait'],
        medium: [
            'pose_raise_hand', 'pose_wave_hand', 'pose_point', 'pose_clap',
            'pose_stand', 'pose_jump', 'pose_step_forward', 'pose_squat',
            'pose_rotate_body', 'pose_bend',
            'pose_hold', 'wait', 'repeat_times'
        ],
        hard: [
            'pose_raise_hand', 'pose_wave_hand', 'pose_point', 'pose_clap',
            'pose_stand', 'pose_jump', 'pose_step_forward', 'pose_squat',
            'pose_rotate_body', 'pose_bend', 'pose_dance_move',
            'pose_hold', 'wait', 'repeat_times', 'pose_sequence'
        ],
    },
};

// ============================================
// Helper Functions
// ============================================

/**
 * Get default blocks for a behavior and difficulty
 */
export function getDefaultBlocks(behavior: BehaviorType, difficulty: Difficulty): string[] {
    return BLOCK_CONFIG[behavior]?.[difficulty] || [];
}

/**
 * Get block definitions for given block types and behavior
 */
export function getBlockDefinitions(blockTypes: string[], behavior: BehaviorType): BlockDefinition[] {
    const behaviorBlocks = BLOCKS_BY_BEHAVIOR[behavior];
    return blockTypes
        .map(type => behaviorBlocks[type])
        .filter((def): def is BlockDefinition => def !== undefined);
}

/**
 * Generate Blockly toolbox from allowed blocks
 */
export function generateToolbox(allowedBlocks: string[], behavior: BehaviorType): BlocklyToolbox {
    const behaviorBlocks = BLOCKS_BY_BEHAVIOR[behavior];
    const uniqueBlocks = Array.from(new Set(allowedBlocks));

    // Group blocks by category
    const categories: Record<string, { colour: string; blocks: string[] }> = {};

    uniqueBlocks.forEach(blockType => {
        const def = behaviorBlocks[blockType];
        if (def) {
            if (!categories[def.category]) {
                categories[def.category] = { colour: def.colour, blocks: [] };
            }
            categories[def.category].blocks.push(blockType);
        }
    });

    return {
        kind: 'categoryToolbox',
        contents: Object.entries(categories).map(([name, data]) => ({
            kind: 'category',
            name,
            colour: data.colour,
            contents: data.blocks.map(type => ({ kind: 'block', type })),
        })),
    };
}

/**
 * Generate toolbox for exercise based on difficulty (with optional overrides)
 */
export function generateExerciseToolbox(
    behavior: BehaviorType,
    difficulty: Difficulty,
    customBlocks?: string[]
): BlocklyToolbox {
    const blocks = customBlocks || getDefaultBlocks(behavior, difficulty);
    return generateToolbox(blocks, behavior);
}

// ============================================
// Color Options (Dropdowns)
// ============================================

export const PIXEL_COLORS = [
    { label: '🔴 Merah', value: '#e74c3c' },
    { label: '🟠 Oranye', value: '#e67e22' },
    { label: '🟡 Kuning', value: '#f1c40f' },
    { label: '🟢 Hijau', value: '#2ecc71' },
    { label: '🔵 Biru', value: '#3498db' },
    { label: '🟣 Ungu', value: '#9b59b6' },
    { label: '⚫ Hitam', value: '#2c3e50' },
    { label: '⚪ Putih', value: '#ecf0f1' },
    { label: '🟤 Coklat', value: '#795548' },
    { label: '💗 Pink', value: '#e84393' },
];

export const MUSIC_NOTES = [
    { label: 'Do', value: 'C4' },
    { label: 'Re', value: 'D4' },
    { label: 'Mi', value: 'E4' },
    { label: 'Fa', value: 'F4' },
    { label: 'Sol', value: 'G4' },
    { label: 'La', value: 'A4' },
    { label: 'Si', value: 'B4' },
    { label: 'Do↑', value: 'C5' },
];

export const INSTRUMENTS = [
    { label: '🎹 Piano', value: 'piano' },
    { label: '🎸 Gitar', value: 'guitar' },
    { label: '🥁 Drum', value: 'drum' },
    { label: '🎺 Terompet', value: 'trumpet' },
    { label: '🎻 Biola', value: 'violin' },
];
