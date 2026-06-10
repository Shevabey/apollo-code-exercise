import { useState } from 'react';
import { Hint, HintType } from '@/core/config/gameTypes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface LearningGuideEditorProps {
  instructions: string[];
  hints: Hint[];
  onInstructionsChange: (instructions: string[]) => void;
  onHintsChange: (hints: Hint[]) => void;
}

// Sortable instruction item
function SortableInstructionItem({ 
  id, 
  instruction, 
  onUpdate, 
  onRemove 
}: { 
  id: string; 
  instruction: string; 
  onUpdate: (value: string) => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-start gap-2">
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="mt-2.5 cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </button>
      <Textarea
        value={instruction}
        onChange={(e) => onUpdate(e.target.value)}
        className="flex-1 min-h-[60px]"
        placeholder="Enter instruction..."
      />
      <Button
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className="text-destructive hover:text-destructive"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

// Sortable hint item
function SortableHintItem({ 
  id, 
  hint, 
  onUpdateType, 
  onUpdateMessage, 
  onRemove 
}: { 
  id: string; 
  hint: Hint;
  onUpdateType: (type: HintType) => void;
  onUpdateMessage: (message: string) => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hintTypeIcons: Record<HintType, string> = {
    GENERAL: '💡',
    LOGIC: '🧠',
    STRUCTURE: '🏗️',
    BLOCK: '📦',
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-start gap-2 p-3 bg-muted rounded-lg">
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="mt-2 cursor-grab active:cursor-grabbing p-1 hover:bg-background rounded"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </button>
      <Select
        value={hint.type}
        onValueChange={(value) => onUpdateType(value as HintType)}
      >
        <SelectTrigger className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="GENERAL">{hintTypeIcons.GENERAL} General</SelectItem>
          <SelectItem value="LOGIC">{hintTypeIcons.LOGIC} Logic</SelectItem>
          <SelectItem value="STRUCTURE">{hintTypeIcons.STRUCTURE} Structure</SelectItem>
          <SelectItem value="BLOCK">{hintTypeIcons.BLOCK} Block</SelectItem>
        </SelectContent>
      </Select>
      <Textarea
        value={hint.message}
        onChange={(e) => onUpdateMessage(e.target.value)}
        className="flex-1 min-h-[60px]"
        placeholder="Hint message..."
      />
      <Button
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className="text-destructive hover:text-destructive"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

export function LearningGuideEditor({ 
  instructions, 
  hints, 
  onInstructionsChange, 
  onHintsChange 
}: LearningGuideEditorProps) {
  const [newInstruction, setNewInstruction] = useState('');
  const [newHintType, setNewHintType] = useState<HintType>('GENERAL');
  const [newHintMessage, setNewHintMessage] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addInstruction = () => {
    if (newInstruction.trim()) {
      onInstructionsChange([...instructions, newInstruction.trim()]);
      setNewInstruction('');
    }
  };

  const removeInstruction = (index: number) => {
    onInstructionsChange(instructions.filter((_, i) => i !== index));
  };

  const updateInstruction = (index: number, value: string) => {
    const updated = [...instructions];
    updated[index] = value;
    onInstructionsChange(updated);
  };

  const addHint = () => {
    if (newHintMessage.trim()) {
      onHintsChange([...hints, { type: newHintType, message: newHintMessage.trim() }]);
      setNewHintMessage('');
    }
  };

  const removeHint = (index: number) => {
    onHintsChange(hints.filter((_, i) => i !== index));
  };

  const updateHint = (index: number, field: 'type' | 'message', value: string) => {
    const updated = [...hints];
    if (field === 'type') {
      updated[index] = { ...updated[index], type: value as HintType };
    } else {
      updated[index] = { ...updated[index], message: value };
    }
    onHintsChange(updated);
  };

  const handleInstructionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = instructions.findIndex((_, i) => `instruction-${i}` === active.id);
      const newIndex = instructions.findIndex((_, i) => `instruction-${i}` === over.id);
      onInstructionsChange(arrayMove(instructions, oldIndex, newIndex));
    }
  };

  const handleHintDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = hints.findIndex((_, i) => `hint-${i}` === active.id);
      const newIndex = hints.findIndex((_, i) => `hint-${i}` === over.id);
      onHintsChange(arrayMove(hints, oldIndex, newIndex));
    }
  };

  const hintTypeIcons: Record<HintType, string> = {
    GENERAL: '💡',
    LOGIC: '🧠',
    STRUCTURE: '🏗️',
    BLOCK: '📦',
  };

  return (
    <div className="space-y-6">
      {/* Instructions Section */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
          📝 Instructions
        </h4>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleInstructionDragEnd}
        >
          <SortableContext
            items={instructions.map((_, i) => `instruction-${i}`)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {instructions.map((instruction, index) => (
                <SortableInstructionItem
                  key={`instruction-${index}`}
                  id={`instruction-${index}`}
                  instruction={instruction}
                  onUpdate={(value) => updateInstruction(index, value)}
                  onRemove={() => removeInstruction(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
        <div className="flex gap-2">
          <Input
            value={newInstruction}
            onChange={(e) => setNewInstruction(e.target.value)}
            placeholder="Add new instruction..."
            onKeyDown={(e) => e.key === 'Enter' && addInstruction()}
          />
          <Button onClick={addInstruction} size="sm">
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
      </div>

      {/* Hints Section */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
          💡 Hints
        </h4>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleHintDragEnd}
        >
          <SortableContext
            items={hints.map((_, i) => `hint-${i}`)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {hints.map((hint, index) => (
                <SortableHintItem
                  key={`hint-${index}`}
                  id={`hint-${index}`}
                  hint={hint}
                  onUpdateType={(type) => updateHint(index, 'type', type)}
                  onUpdateMessage={(message) => updateHint(index, 'message', message)}
                  onRemove={() => removeHint(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
        <div className="flex gap-2">
          <Select value={newHintType} onValueChange={(v) => setNewHintType(v as HintType)}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GENERAL">{hintTypeIcons.GENERAL} General</SelectItem>
              <SelectItem value="LOGIC">{hintTypeIcons.LOGIC} Logic</SelectItem>
              <SelectItem value="STRUCTURE">{hintTypeIcons.STRUCTURE} Structure</SelectItem>
              <SelectItem value="BLOCK">{hintTypeIcons.BLOCK} Block</SelectItem>
            </SelectContent>
          </Select>
          <Input
            value={newHintMessage}
            onChange={(e) => setNewHintMessage(e.target.value)}
            placeholder="Add new hint..."
            className="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && addHint()}
          />
          <Button onClick={addHint} size="sm">
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
      </div>
    </div>
  );
}

