import { BlockType } from '@/core/config/gameTypes';
import { blockDefinitions } from '@/data/levels';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface BlockSelectorProps {
  selectedBlocks: BlockType[];
  onBlocksChange: (blocks: BlockType[]) => void;
}

// Block icons/emojis mapping
const blockIcons: Record<string, string> = {
  move_forward: '➡️',
  turn_left: '↩️',
  turn_right: '↪️',
  repeat: '🔄',
  repeat_until: '🎯',
  if_path_ahead: '👀',
  if_path_left: '👈',
  if_path_right: '👉',
  if_path_ahead_else: '🔀',
  if_path_left_else: '↔️',
  if_path_right_else: '↔️',
};

// Category icons
const categoryIcons: Record<string, string> = {
  movement: '🚶',
  loop: '🔁',
  condition: '❓',
  logic: '🧠',
};

export function BlockSelector({ selectedBlocks, onBlocksChange }: BlockSelectorProps) {
  const handleToggle = (blockType: BlockType) => {
    if (selectedBlocks.includes(blockType)) {
      onBlocksChange(selectedBlocks.filter(b => b !== blockType));
    } else {
      onBlocksChange([...selectedBlocks, blockType]);
    }
  };

  const groupedBlocks = {
    movement: Object.values(blockDefinitions).filter(b => b.category === 'movement'),
    loop: Object.values(blockDefinitions).filter(b => b.category === 'loop'),
    condition: Object.values(blockDefinitions).filter(b => b.category === 'condition'),
    logic: Object.values(blockDefinitions).filter(b => b.category === 'logic'),
  };

  return (
    <div className="space-y-4">
      {Object.entries(groupedBlocks).map(([category, blocks]) => (
        <div key={category} className="space-y-2">
          <h4 className="text-sm font-medium capitalize text-muted-foreground flex items-center gap-2">
            <span>{categoryIcons[category]}</span>
            {category}
          </h4>
          <div className="grid grid-cols-1 gap-2">
            {blocks.map(block => (
              <div
                key={block.type}
                className={cn(
                  'flex items-center gap-3 p-2 rounded-lg border transition-colors cursor-pointer',
                  selectedBlocks.includes(block.type) 
                    ? 'border-primary bg-primary/10' 
                    : 'border-border bg-card hover:bg-muted'
                )}
                onClick={() => handleToggle(block.type)}
              >
                <Checkbox
                  checked={selectedBlocks.includes(block.type)}
                  onCheckedChange={() => handleToggle(block.type)}
                />
                <span className="text-lg">{blockIcons[block.type] || '📦'}</span>
                <div
                  className="w-3 h-3 rounded"
                  style={{ backgroundColor: block.color }}
                />
                <div className="flex-1">
                  <Label className="text-sm font-medium cursor-pointer">{block.name}</Label>
                  <p className="text-xs text-muted-foreground">{block.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

