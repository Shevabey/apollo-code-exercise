import { useEffect, useRef, useState } from 'react';
import * as Blockly from 'blockly';
import { LevelConfig, BlockType } from '@/core/config/gameTypes';
const mazeWorkspaceCache = new Map<string, string>();

export function clearMazeWorkspaceCache(levelId?: string) {
  if (levelId) {
    mazeWorkspaceCache.delete(levelId);
    return;
  }
  mazeWorkspaceCache.clear();
}

// Register custom blocks
function registerBlocks() {
  if (Blockly.Blocks['move_forward']) return; // Already registered

  // Move Forward
  Blockly.Blocks['move_forward'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('move forward');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#3B82F6');
      this.setTooltip('Move one step forward');
    }
  };

  // Turn Left
  Blockly.Blocks['turn_left'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('turn left');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#3B82F6');
      this.setTooltip('Turn 90 degrees left');
    }
  };

  // Turn Right
  Blockly.Blocks['turn_right'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('turn right');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#3B82F6');
      this.setTooltip('Turn 90 degrees right');
    }
  };

  // Repeat
  Blockly.Blocks['repeat'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('repeat')
        .appendField(new Blockly.FieldNumber(2, 1, 20), 'TIMES')
        .appendField('times');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#22C55E');
      this.setTooltip('Repeat blocks inside a number of times');
    }
  };

  // Repeat Until Goal
  Blockly.Blocks['repeat_until'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('repeat until goal');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#22C55E');
      this.setTooltip('Repeat until you reach the goal');
    }
  };

  // If Path Ahead
  Blockly.Blocks['if_path_ahead'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('if path ahead');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#8B5CF6');
      this.setTooltip('Do something if there is a path ahead');
    }
  };

  // If Path Left
  Blockly.Blocks['if_path_left'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('if path left');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#8B5CF6');
      this.setTooltip('Do something if there is a path to the left');
    }
  };

  // If Path Right
  Blockly.Blocks['if_path_right'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('if path right');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#8B5CF6');
      this.setTooltip('Do something if there is a path to the right');
    }
  };

  // If Path Ahead Else
  Blockly.Blocks['if_path_ahead_else'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('if path ahead');
      this.appendStatementInput('DO')
        .setCheck(null)
        .appendField('then');
      this.appendStatementInput('ELSE')
        .setCheck(null)
        .appendField('else');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#F59E0B');
      this.setTooltip('If path ahead, do first part. Otherwise do second part.');
    }
  };

  // If Path Left Else
  Blockly.Blocks['if_path_left_else'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('if path left');
      this.appendStatementInput('DO')
        .setCheck(null)
        .appendField('then');
      this.appendStatementInput('ELSE')
        .setCheck(null)
        .appendField('else');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#F59E0B');
      this.setTooltip('If path left, do first part. Otherwise do second part.');
    }
  };

  // If Path Right Else
  Blockly.Blocks['if_path_right_else'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('if path right');
      this.appendStatementInput('DO')
        .setCheck(null)
        .appendField('then');
      this.appendStatementInput('ELSE')
        .setCheck(null)
        .appendField('else');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#F59E0B');
      this.setTooltip('If path right, do first part. Otherwise do second part.');
    }
  };
}

interface BlocklyEditorProps {
  level: LevelConfig;
  onCodeChange: (code: string, blockCount: number) => void;
  onWorkspaceReady: (workspace: Blockly.WorkspaceSvg) => void;
  onBlockLimitExceeded?: () => void;
}

export function BlocklyEditor({ level, onCodeChange, onWorkspaceReady, onBlockLimitExceeded }: BlocklyEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const maxBlocksRef = useRef(level.maxBlocks);

  useEffect(() => {
    maxBlocksRef.current = level.maxBlocks;
  }, [level.maxBlocks]);

  useEffect(() => {
    registerBlocks();

    if (!containerRef.current) return;

    // Build toolbox from supported blocks
    const toolbox = {
      kind: 'categoryToolbox',
      contents: [
        {
          kind: 'category',
          name: 'Movement',
          colour: '#3B82F6',
          contents: level.supportedBlocks
            .filter(b => ['move_forward', 'turn_left', 'turn_right'].includes(b))
            .map(b => ({ kind: 'block', type: b })),
        },
        {
          kind: 'category',
          name: 'Loops',
          colour: '#22C55E',
          contents: level.supportedBlocks
            .filter(b => ['repeat', 'repeat_until'].includes(b))
            .map(b => ({ kind: 'block', type: b })),
        },
        {
          kind: 'category',
          name: 'Conditions',
          colour: '#8B5CF6',
          contents: level.supportedBlocks
            .filter(b => ['if_path_ahead', 'if_path_left', 'if_path_right'].includes(b))
            .map(b => ({ kind: 'block', type: b })),
        },
        {
          kind: 'category',
          name: 'Logic',
          colour: '#F59E0B',
          contents: level.supportedBlocks
            .filter(b => ['if_path_ahead_else', 'if_path_left_else', 'if_path_right_else'].includes(b))
            .map(b => ({ kind: 'block', type: b })),
        },
      ].filter(cat => cat.contents.length > 0),
    };

    const workspace = Blockly.inject(containerRef.current, {
      toolbox,
      grid: {
        spacing: 20,
        length: 3,
        colour: '#ccc',
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 2,
        minScale: 0.5,
        scaleSpeed: 1.1,
      },
      trashcan: true,
      move: {
        scrollbars: {
          horizontal: false,
          vertical: false,
        },
        drag: true,
        wheel: true,
      },
      theme: {
        name: 'modern',
        fontStyle: {
          family: 'Fredoka, sans-serif',
          weight: '500',
          size: 12,
        },
      },
    });

    workspaceRef.current = workspace;
    const cachedXml = mazeWorkspaceCache.get(level.id);
    if (cachedXml) {
      try {
        const xml = Blockly.utils.xml.textToDom(cachedXml);
        Blockly.Xml.domToWorkspace(xml, workspace);
      } catch {}
    }
    
    // Notify parent that workspace is ready
    onWorkspaceReady(workspace);

    // Listen for changes and enforce block limit
    workspace.addChangeListener((event) => {
      const allBlocks = workspace.getAllBlocks(false);
      const count = allBlocks.length;
      
      // Check if block limit exceeded on block create
      if (event.type === Blockly.Events.BLOCK_CREATE && count > maxBlocksRef.current) {
        // Undo the block creation
        workspace.undo(false);
        onBlockLimitExceeded?.();
        return;
      }
      
      // Generate pseudocode
      const code = generatePseudocode(workspace);
      onCodeChange(code, count);
    });

    return () => {
      const ws = workspaceRef.current;
      if (ws) {
        const dom = Blockly.Xml.workspaceToDom(ws);
        mazeWorkspaceCache.set(level.id, Blockly.Xml.domToText(dom));
      }
      workspace.dispose();
    };
  }, [level.id, onWorkspaceReady, onBlockLimitExceeded]);

  const generatePseudocode = (workspace: Blockly.WorkspaceSvg): string => {
    const blocks = workspace.getTopBlocks(true);
    return blocks.map(block => blockToCode(block, 0)).join('\n');
  };

  const blockToCode = (block: Blockly.Block, indent: number): string => {
    const prefix = '  '.repeat(indent);
    let code = '';

    switch (block.type) {
      case 'move_forward':
        code = `${prefix}moveForward();`;
        break;
      case 'turn_left':
        code = `${prefix}turnLeft();`;
        break;
      case 'turn_right':
        code = `${prefix}turnRight();`;
        break;
      case 'repeat':
        const times = block.getFieldValue('TIMES');
        const repeatBody = block.getInputTargetBlock('DO');
        code = `${prefix}repeat(${times}) {\n`;
        if (repeatBody) {
          code += blockToCode(repeatBody, indent + 1);
        }
        code += `\n${prefix}}`;
        break;
      case 'repeat_until':
        const untilBody = block.getInputTargetBlock('DO');
        code = `${prefix}repeatUntilGoal() {\n`;
        if (untilBody) {
          code += blockToCode(untilBody, indent + 1);
        }
        code += `\n${prefix}}`;
        break;
      case 'if_path_ahead':
      case 'if_path_left':
      case 'if_path_right':
        const direction = block.type.replace('if_path_', '');
        const ifBody = block.getInputTargetBlock('DO');
        code = `${prefix}if (isPath${direction.charAt(0).toUpperCase() + direction.slice(1)}()) {\n`;
        if (ifBody) {
          code += blockToCode(ifBody, indent + 1);
        }
        code += `\n${prefix}}`;
        break;
      case 'if_path_ahead_else':
      case 'if_path_left_else':
      case 'if_path_right_else':
        const dir = block.type.replace('if_path_', '').replace('_else', '');
        const thenBody = block.getInputTargetBlock('DO');
        const elseBody = block.getInputTargetBlock('ELSE');
        code = `${prefix}if (isPath${dir.charAt(0).toUpperCase() + dir.slice(1)}()) {\n`;
        if (thenBody) {
          code += blockToCode(thenBody, indent + 1);
        }
        code += `\n${prefix}} else {\n`;
        if (elseBody) {
          code += blockToCode(elseBody, indent + 1);
        }
        code += `\n${prefix}}`;
        break;
    }

    // Handle next block
    const nextBlock = block.getNextBlock();
    if (nextBlock) {
      code += '\n' + blockToCode(nextBlock, indent);
    }

    return code;
  };

  return (
    <div ref={containerRef} className="maze-blockly-canvas w-full h-full min-h-[400px]" />
  );
}

