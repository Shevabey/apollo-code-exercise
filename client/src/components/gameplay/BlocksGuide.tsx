import { motion } from 'framer-motion';
import { ArrowLeft, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { blockDefinitions } from '@/data/levels';

const blockCategories = [
  {
    name: 'Movement Blocks',
    description: 'Control where your character goes',
    color: '#3B82F6',
    blocks: ['move_forward', 'turn_left', 'turn_right'],
    example: `// Move in a square pattern
moveForward();
turnRight();
moveForward();
turnRight();`,
  },
  {
    name: 'Loop Blocks',
    description: 'Repeat actions efficiently',
    color: '#22C55E',
    blocks: ['repeat', 'repeat_until'],
    example: `// Repeat 4 times
repeat(4) {
  moveForward();
  turnRight();
}`,
  },
  {
    name: 'Condition Blocks',
    description: 'Make decisions based on the environment',
    color: '#8B5CF6',
    blocks: ['if_path_ahead', 'if_path_left', 'if_path_right'],
    example: `// Check before moving
if (isPathAhead()) {
  moveForward();
}`,
  },
  {
    name: 'Logic Blocks',
    description: 'Handle multiple scenarios with if-else',
    color: '#F59E0B',
    blocks: ['if_path_ahead_else', 'if_path_left_else', 'if_path_right_else'],
    example: `// Make a decision
if (isPathAhead()) {
  moveForward();
} else {
  turnRight();
}`,
  },
];

export function BlocksGuide() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Block Guide</h1>
            <p className="text-sm text-muted-foreground">Learn how each block works</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Intro */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Code2 className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Understanding Blocks</h2>
          <p className="text-muted-foreground">
            Blocks are visual representations of code. Each block performs a specific action.
            Learn what each block does and how to combine them to solve puzzles!
          </p>
        </motion.div>

        {/* Categories */}
        <div className="space-y-16">
          {blockCategories.map((category, catIndex) => (
            <motion.section
              key={category.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: catIndex * 0.1 }}
            >
              {/* Category Header */}
              <div className="flex items-center gap-4 mb-6">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: category.color }}
                />
                <div>
                  <h3 className="text-2xl font-bold">{category.name}</h3>
                  <p className="text-muted-foreground">{category.description}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Blocks List */}
                <div className="space-y-3">
                  {category.blocks.map((blockType) => {
                    const block = blockDefinitions[blockType as keyof typeof blockDefinitions];
                    if (!block) return null;

                    return (
                      <div
                        key={blockType}
                        className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border"
                      >
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-xl flex-shrink-0"
                          style={{ backgroundColor: block.color }}
                        >
                          {block.category === 'movement' ? '⬆️' :
                           block.category === 'loop' ? '🔁' :
                           block.category === 'condition' ? '❓' : '🔀'}
                        </div>
                        <div>
                          <h4 className="font-semibold">{block.name}</h4>
                          <p className="text-sm text-muted-foreground">{block.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Example Code */}
                <div className="bg-muted/30 rounded-xl p-6 border border-border">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">Example Code</h4>
                  <pre className="font-mono text-sm text-foreground whitespace-pre-wrap">
                    {category.example}
                  </pre>
                </div>
              </div>
            </motion.section>
          ))}
        </div>

        {/* Tips Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-16 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-8"
        >
          <h3 className="text-2xl font-bold mb-6 text-center">Pro Tips</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl mb-3">🧩</div>
              <h4 className="font-semibold mb-2">Stack Blocks</h4>
              <p className="text-sm text-muted-foreground">
                Blocks connect from top to bottom. The program runs in order.
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-3">🔁</div>
              <h4 className="font-semibold mb-2">Use Loops</h4>
              <p className="text-sm text-muted-foreground">
                Loops reduce code. One repeat block can replace many moves.
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-3">🤔</div>
              <h4 className="font-semibold mb-2">Think First</h4>
              <p className="text-sm text-muted-foreground">
                Plan your route before coding. Trace the path with your finger.
              </p>
            </div>
          </div>
        </motion.section>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center mt-12"
        >
          <Button
            size="lg"
            className="btn-play text-lg px-10"
            onClick={() => navigate('/games')}
          >
            Start Playing!
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
