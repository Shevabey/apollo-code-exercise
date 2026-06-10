/**
 * Apollo Junior - Custom Blockly Block Definitions
 * These blocks are registered with Blockly when the editor loads
 */

// Block colors matching our config
const COLORS = {
    movement: '#4CAF50',   // Green
    control: '#9C27B0',    // Purple
    condition: '#FF5722',  // Orange-red
    action: '#FF9800',     // Orange
    draw: '#E91E63',       // Pink
    color: '#9C27B0',      // Purple
    music: '#E91E63',      // Pink
    tempo: '#FF9800',      // Orange
    volume: '#2196F3',     // Blue
    hand: '#4CAF50',       // Green
    leg: '#2196F3',        // Blue
    body: '#9C27B0',       // Purple
    timing: '#FF9800',     // Orange
};

export function defineCustomBlocks(Blockly: any) {
    if (!Blockly?.Blocks) {
        console.warn('Blockly not available for block definitions');
        return;
    }

    // ============================================
    // MAZE BLOCKS
    // ============================================

    if (!Blockly.Blocks['move_forward']) {
        Blockly.Blocks['move_forward'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⬆️ Maju');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Bergerak maju satu langkah');
            }
        };
    }

    if (!Blockly.Blocks['move_backward']) {
        Blockly.Blocks['move_backward'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⬇️ Mundur');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Bergerak mundur satu langkah');
            }
        };
    }

    if (!Blockly.Blocks['turn_left']) {
        Blockly.Blocks['turn_left'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('↩️ Belok Kiri');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Berputar ke kiri');
            }
        };
    }

    if (!Blockly.Blocks['turn_right']) {
        Blockly.Blocks['turn_right'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('↪️ Belok Kanan');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Berputar ke kanan');
            }
        };
    }

    if (!Blockly.Blocks['repeat_times']) {
        Blockly.Blocks['repeat_times'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('🔁 Ulangi')
                    .appendField(new Blockly.FieldNumber(3, 1, 20), 'TIMES')
                    .appendField('kali');
                this.appendStatementInput('DO')
                    .appendField('lakukan:');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.control);
                this.setTooltip('Mengulangi blok di dalamnya');
            }
        };
    }

    if (!Blockly.Blocks['collect_star']) {
        Blockly.Blocks['collect_star'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⭐ Ambil Bintang');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.action);
                this.setTooltip('Mengambil bintang di posisi saat ini');
            }
        };
    }

    if (!Blockly.Blocks['wait']) {
        Blockly.Blocks['wait'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⏱️ Tunggu')
                    .appendField(new Blockly.FieldNumber(1, 0.1, 10), 'SECONDS')
                    .appendField('detik');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.timing);
                this.setTooltip('Tunggu beberapa detik');
            }
        };
    }

    // ============================================
    // PIXEL BLOCKS
    // ============================================

    if (!Blockly.Blocks['pixel_draw']) {
        Blockly.Blocks['pixel_draw'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('🎨 Gambar pixel');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.draw);
                this.setTooltip('Gambar pixel di posisi saat ini');
            }
        };
    }

    if (!Blockly.Blocks['pixel_move_right']) {
        Blockly.Blocks['pixel_move_right'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('➡️ Geser kanan');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Geser kursor ke kanan');
            }
        };
    }

    if (!Blockly.Blocks['pixel_move_left']) {
        Blockly.Blocks['pixel_move_left'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⬅️ Geser kiri');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Geser kursor ke kiri');
            }
        };
    }

    if (!Blockly.Blocks['pixel_move_up']) {
        Blockly.Blocks['pixel_move_up'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⬆️ Geser atas');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Geser kursor ke atas');
            }
        };
    }

    if (!Blockly.Blocks['pixel_move_down']) {
        Blockly.Blocks['pixel_move_down'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⬇️ Geser bawah');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.movement);
                this.setTooltip('Geser kursor ke bawah');
            }
        };
    }

    if (!Blockly.Blocks['pixel_set_color']) {
        Blockly.Blocks['pixel_set_color'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('🎨 Warna')
                    .appendField(new Blockly.FieldDropdown([
                        ['🔴 Merah', '#e74c3c'],
                        ['🟠 Oranye', '#e67e22'],
                        ['🟡 Kuning', '#f1c40f'],
                        ['🟢 Hijau', '#2ecc71'],
                        ['🔵 Biru', '#3498db'],
                        ['🟣 Ungu', '#9b59b6'],
                        ['⚫ Hitam', '#2c3e50'],
                        ['⚪ Putih', '#ecf0f1'],
                    ]), 'COLOR');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.color);
                this.setTooltip('Pilih warna untuk menggambar');
            }
        };
    }

    // ============================================
    // MUSIC BLOCKS
    // ============================================

    if (!Blockly.Blocks['music_play_note']) {
        Blockly.Blocks['music_play_note'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('🎵 Mainkan')
                    .appendField(new Blockly.FieldDropdown([
                        ['Do', 'C4'],
                        ['Re', 'D4'],
                        ['Mi', 'E4'],
                        ['Fa', 'F4'],
                        ['Sol', 'G4'],
                        ['La', 'A4'],
                        ['Si', 'B4'],
                        ['Do↑', 'C5'],
                    ]), 'NOTE');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.music);
                this.setTooltip('Mainkan sebuah nada');
            }
        };
    }

    if (!Blockly.Blocks['music_rest']) {
        Blockly.Blocks['music_rest'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⏸️ Jeda')
                    .appendField(new Blockly.FieldNumber(1, 0.5, 4, 0.5), 'BEATS')
                    .appendField('ketuk');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.tempo);
                this.setTooltip('Jeda beberapa ketukan');
            }
        };
    }

    // ============================================
    // POSE BLOCKS
    // ============================================

    if (!Blockly.Blocks['pose_raise_hand']) {
        Blockly.Blocks['pose_raise_hand'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('🖐️ Angkat tangan');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.hand);
                this.setTooltip('Angkat tangan ke atas');
            }
        };
    }

    if (!Blockly.Blocks['pose_wave_hand']) {
        Blockly.Blocks['pose_wave_hand'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('👋 Lambaikan tangan');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.hand);
                this.setTooltip('Lambaikan tangan');
            }
        };
    }

    if (!Blockly.Blocks['pose_stand']) {
        Blockly.Blocks['pose_stand'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('🧍 Berdiri');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.leg);
                this.setTooltip('Posisi berdiri tegak');
            }
        };
    }

    if (!Blockly.Blocks['pose_jump']) {
        Blockly.Blocks['pose_jump'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('🦘 Lompat');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.leg);
                this.setTooltip('Melompat');
            }
        };
    }

    if (!Blockly.Blocks['pose_hold']) {
        Blockly.Blocks['pose_hold'] = {
            init: function () {
                this.appendDummyInput()
                    .appendField('⏸️ Tahan pose')
                    .appendField(new Blockly.FieldNumber(2, 1, 10), 'SECONDS')
                    .appendField('detik');
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(COLORS.timing);
                this.setTooltip('Tahan posisi saat ini');
            }
        };
    }

    console.log('✅ Custom Blockly blocks defined');
}
