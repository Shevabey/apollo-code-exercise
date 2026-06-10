/**
 * PixelArtBlocklyEditor - Blockly editor khusus Pixel Art
 * Layer: Components / Game
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import * as Blockly from 'blockly';
import { PixelArtLevelConfig, PIXEL_ART_BLOCK_DEFINITIONS, PixelArtBlockType, COLOR_PALETTE } from '@/core/config/pixelArtTypes';

// ============ REGISTER BLOCKLY BLOCKS ============

const registered = new Set<string>();
const pixelWorkspaceCache = new Map<string, string>();

export function clearPixelWorkspaceCache(levelId?: string) {
  if (levelId) {
    pixelWorkspaceCache.delete(levelId);
    return;
  }
  pixelWorkspaceCache.clear();
}

function registerPixelBlocks(_availableColors: string[]) {
  // Always re-register pixel_set_color so the color dropdown reflects current level's palette
  registered.delete('pixel_set_color');

  const defs: Record<string, (block: Blockly.Block) => void> = {
    pixel_set_color: (block) => {
      // Build dropdown options as colored swatch images so non-technical users
      // can recognize colors visually (no hex codes shown).
      // Blockly accepts { src, width, height, alt } as a label for image options.
      const colors = _availableColors.length > 0 ? _availableColors : ['#FF0000'];
      const makeSwatch = (hex: string) => {
        const safe = hex.replace(/"/g, '');
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='20'><rect width='80' height='20' rx='4' ry='4' fill='${safe}' stroke='%23333' stroke-width='1'/></svg>`;
        return `data:image/svg+xml;utf8,${svg.replace(/#/g, '%23')}`;
      };
      const colorOptions = colors.map((hex) => {
        const upper = hex.toUpperCase();
        const info = COLOR_PALETTE.find((c) => c.hex.toUpperCase() === upper);
        const alt = info ? info.name : upper;
        return [
          { src: makeSwatch(hex), width: 80, height: 20, alt },
          hex,
        ] as [{ src: string; width: number; height: number; alt: string }, string];
      });
      block.appendDummyInput()
        .appendField('🎨 Pilih Warna')
        .appendField(new Blockly.FieldDropdown(colorOptions as never), 'COLOR');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#EC4899');
      block.setTooltip('Pilih warna untuk menggambar');
    },
    pixel_move_to: (block) => {
      block.appendDummyInput()
        .appendField('📍 Pindah Ke')
        .appendField('X:')
        .appendField(new Blockly.FieldNumber(0, 0, 20, 1), 'X')
        .appendField('Y:')
        .appendField(new Blockly.FieldNumber(0, 0, 20, 1), 'Y');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#3B82F6');
      block.setTooltip('Pindahkan kursor ke posisi (x, y)');
    },
    pixel_move_right: (block) => {
      block.appendDummyInput().appendField('➡️ Geser Kanan');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#3B82F6');
    },
    pixel_move_left: (block) => {
      block.appendDummyInput().appendField('⬅️ Geser Kiri');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#3B82F6');
    },
    pixel_move_up: (block) => {
      block.appendDummyInput().appendField('⬆️ Geser Atas');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#3B82F6');
    },
    pixel_move_down: (block) => {
      block.appendDummyInput().appendField('⬇️ Geser Bawah');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#3B82F6');
    },
    pixel_fill_pixel: (block) => {
      block.appendDummyInput().appendField('🖌️ Warnai Pixel');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#EC4899');
    },
    pixel_fill_row: (block) => {
      block.appendDummyInput().appendField('↔️ Warnai Baris');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#EC4899');
    },
    pixel_fill_column: (block) => {
      block.appendDummyInput().appendField('↕️ Warnai Kolom');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#EC4899');
    },
    pixel_repeat: (block) => {
      block.appendDummyInput()
        .appendField('🔄 Ulangi')
        .appendField(new Blockly.FieldNumber(3, 1, 50, 1), 'TIMES')
        .appendField('kali');
      block.appendStatementInput('DO').appendField('lakukan');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#22C55E');
    },
    pixel_fill_rect: (block) => {
      block.appendDummyInput()
        .appendField('⬛ Isi Kotak')
        .appendField('Lebar:')
        .appendField(new Blockly.FieldNumber(2, 1, 20, 1), 'WIDTH')
        .appendField('Tinggi:')
        .appendField(new Blockly.FieldNumber(2, 1, 20, 1), 'HEIGHT');
      block.setPreviousStatement(true, null);
      block.setNextStatement(true, null);
      block.setColour('#EC4899');
    },
  };

  Object.entries(defs).forEach(([name, init]) => {
    if (!registered.has(name)) {
      Blockly.Blocks[name] = { init() { init(this); } };
      registered.add(name);
    }
  });
}

// Map block types to Blockly block names
const blockTypeMap: Record<PixelArtBlockType, string> = {
  set_color: 'pixel_set_color',
  move_to: 'pixel_move_to',
  move_right: 'pixel_move_right',
  move_left: 'pixel_move_left',
  move_up: 'pixel_move_up',
  move_down: 'pixel_move_down',
  fill_pixel: 'pixel_fill_pixel',
  fill_row: 'pixel_fill_row',
  fill_column: 'pixel_fill_column',
  repeat: 'pixel_repeat',
  repeat_pattern: 'pixel_repeat',
  if_color: 'pixel_fill_pixel', // simplified
  fill_rect: 'pixel_fill_rect',
};

interface PixelArtBlocklyEditorProps {
  level: PixelArtLevelConfig;
  syncCode: boolean;
  onCodeChange?: (code: string, blockCount: number) => void;
  onBlockLimitExceeded?: () => void;
  onWorkspaceReady?: () => void;
}

export function PixelArtBlocklyEditor({
  level,
  syncCode,
  onCodeChange,
  onBlockLimitExceeded,
  onWorkspaceReady,
}: PixelArtBlocklyEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const [blockCount, setBlockCount] = useState(0);

  const generatePseudocode = useCallback((workspace: Blockly.WorkspaceSvg): string => {
    const topBlocks = workspace.getTopBlocks(true);
    const lines: string[] = [];

    function blockToCode(block: Blockly.Block) {
      const type = block.type;
      switch (type) {
        case 'pixel_set_color':
          lines.push(`SET_COLOR ${block.getFieldValue('COLOR')}`);
          break;
        case 'pixel_move_to':
          lines.push(`MOVE_TO ${block.getFieldValue('X')} ${block.getFieldValue('Y')}`);
          break;
        case 'pixel_move_right': lines.push('MOVE_RIGHT'); break;
        case 'pixel_move_left': lines.push('MOVE_LEFT'); break;
        case 'pixel_move_up': lines.push('MOVE_UP'); break;
        case 'pixel_move_down': lines.push('MOVE_DOWN'); break;
        case 'pixel_fill_pixel': lines.push('FILL_PIXEL'); break;
        case 'pixel_fill_row': lines.push('FILL_ROW'); break;
        case 'pixel_fill_column': lines.push('FILL_COLUMN'); break;
        case 'pixel_fill_rect':
          lines.push(`FILL_RECT ${block.getFieldValue('WIDTH')} ${block.getFieldValue('HEIGHT')}`);
          break;
        case 'pixel_repeat': {
          const times = block.getFieldValue('TIMES');
          lines.push(`REPEAT ${times}`);
          let innerBlock = block.getInputTargetBlock('DO');
          while (innerBlock) {
            blockToCode(innerBlock);
            innerBlock = innerBlock.getNextBlock();
          }
          lines.push('END_REPEAT');
          break;
        }
      }
      const next = block.getNextBlock();
      if (next) blockToCode(next);
    }

    topBlocks.forEach(block => blockToCode(block));
    return lines.join('\n');
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    registerPixelBlocks(level.canvas.availableColors);

    // Build toolbox
    const categories: Record<string, string[]> = {};
    level.supportedBlocks.forEach(bt => {
      const def = PIXEL_ART_BLOCK_DEFINITIONS[bt];
      if (!def) return;
      const cat = def.category;
      if (!categories[cat]) categories[cat] = [];
      const blocklyName = blockTypeMap[bt];
      if (blocklyName && !categories[cat].includes(blocklyName)) {
        categories[cat].push(blocklyName);
      }
    });

    const catColors: Record<string, string> = {
      movement: '#3B82F6',
      drawing: '#EC4899',
      loop: '#22C55E',
      condition: '#F59E0B',
    };
    const catNames: Record<string, string> = {
      movement: '🚶 Gerakan',
      drawing: '🎨 Gambar',
      loop: '🔄 Perulangan',
      condition: '❓ Kondisi',
    };

    const toolboxXml = `<xml>
      ${Object.entries(categories).map(([cat, blocks]) => `
        <category name="${catNames[cat] || cat}" colour="${catColors[cat] || '#888'}">
          ${blocks.map(b => `<block type="${b}"></block>`).join('')}
        </category>
      `).join('')}
    </xml>`;

    const workspace = Blockly.inject(containerRef.current, {
      toolbox: toolboxXml,
      grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
      trashcan: true,
      scrollbars: false,
      zoom: { controls: true, wheel: true, startScale: 0.9, maxScale: 2, minScale: 0.4 },
    });

    workspaceRef.current = workspace;
    const cachedXml = pixelWorkspaceCache.get(level.id);
    if (cachedXml) {
      try {
        const xml = Blockly.utils.xml.textToDom(cachedXml);
        Blockly.Xml.domToWorkspace(xml, workspace);
      } catch {}
    }

    workspace.addChangeListener(() => {
      const code = generatePseudocode(workspace);
      const count = workspace.getAllBlocks(false).length;
      setBlockCount(count);

      if (count > level.canvas.maxBlocks) {
        onBlockLimitExceeded?.();
      }

      if (syncCode) {
        onCodeChange?.(code, count);
      }
    });

    onWorkspaceReady?.();

    return () => {
      const ws = workspaceRef.current;
      if (ws) {
        const dom = Blockly.Xml.workspaceToDom(ws);
        pixelWorkspaceCache.set(level.id, Blockly.Xml.domToText(dom));
      }
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, [level, syncCode]);

  const isOverLimit = blockCount > level.canvas.maxBlocks;

  return (
    <div className="relative z-0 h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 bg-card border-b border-border">
        <span className="text-sm font-medium">🧩 Blok Pixel Art</span>
        <span className={`text-xs font-mono ${isOverLimit ? 'text-destructive font-bold' : 'text-muted-foreground'}`}>
          {blockCount}/{level.canvas.maxBlocks} blok
        </span>
      </div>
      <div ref={containerRef} className="pixel-blockly-canvas flex-1 min-h-[300px]" />
    </div>
  );
}
