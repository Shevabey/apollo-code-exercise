import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import type { BehaviorType } from "@/data/mock";
import {
  generateExerciseToolbox,
  BLOCKS_BY_BEHAVIOR,
  type Difficulty,
  type BlocklyToolbox,
  type BlockDefinition,
} from "@/data/blockly-config";
import { defineCustomBlocks } from "@/data/blockly-blocks";
import CodeEditor from "@/components/code-editor";

export type EditorMode = 'block' | 'code' | 'dual';

interface BlocklyEditorProps {
  behavior: BehaviorType;
  difficulty?: Difficulty;
  allowedBlocks?: string[];
  onCodeChange?: (code: string) => void;
  onBlocksChange?: (blocks: string[]) => void;
  initialXml?: string;
  mode?: EditorMode;
}

// Python command mapping per behavior block
const PYTHON_COMMANDS: Record<string, { python: string; description: string }> = {
  // Maze
  move_forward: { python: 'maju()', description: 'Bergerak maju satu langkah' },
  move_backward: { python: 'mundur()', description: 'Bergerak mundur satu langkah' },
  turn_left: { python: 'belok_kiri()', description: 'Berputar ke kiri' },
  turn_right: { python: 'belok_kanan()', description: 'Berputar ke kanan' },
  collect_star: { python: 'ambil_bintang()', description: 'Ambil bintang' },
  collect_key: { python: 'ambil_kunci()', description: 'Ambil kunci' },
  open_door: { python: 'buka_pintu()', description: 'Buka pintu' },
  wait: { python: 'tunggu(1)', description: 'Tunggu N detik' },
  // Pixel
  pixel_draw: { python: 'gambar()', description: 'Gambar pixel di posisi saat ini' },
  pixel_clear: { python: 'hapus()', description: 'Hapus pixel' },
  pixel_move_right: { python: 'geser_kanan()', description: 'Geser kursor ke kanan' },
  pixel_move_left: { python: 'geser_kiri()', description: 'Geser kursor ke kiri' },
  pixel_move_up: { python: 'geser_atas()', description: 'Geser kursor ke atas' },
  pixel_move_down: { python: 'geser_bawah()', description: 'Geser kursor ke bawah' },
  pixel_set_color: { python: 'warna("merah")', description: 'Pilih warna' },
  pixel_goto: { python: 'ke_posisi(0, 0)', description: 'Pindah ke posisi X,Y' },
  // Music
  music_play_note: { python: 'mainkan("C4")', description: 'Mainkan nada' },
  music_rest: { python: 'jeda(1)', description: 'Jeda N ketukan' },
  music_set_tempo: { python: 'set_tempo(120)', description: 'Atur tempo' },
  music_set_volume: { python: 'set_volume(80)', description: 'Atur volume' },
  // Control
  repeat_times: { python: 'for i in range(3):', description: 'Ulangi N kali' },
  for_loop: { python: 'for i in range(5):', description: 'Loop dengan variabel i' },
  // Conditions
  if_path_ahead: { python: 'if ada_jalan_depan():', description: 'Cek jalan depan' },
  if_path_left: { python: 'if ada_jalan_kiri():', description: 'Cek jalan kiri' },
  if_path_right: { python: 'if ada_jalan_kanan():', description: 'Cek jalan kanan' },
  if_at_goal: { python: 'if di_tujuan():', description: 'Cek di tujuan' },
};

// Generate Python template code based on behavior
function generatePythonTemplate(behavior: BehaviorType): string {
  const templates: Record<string, string> = {
    maze: `# 🤖 Robot Maze - Tulis kode Python di sini!
# Perintah yang tersedia:
#   maju()          - gerak maju
#   mundur()        - gerak mundur
#   belok_kiri()    - belok ke kiri
#   belok_kanan()   - belok ke kanan
#   ambil_bintang() - ambil bintang ⭐
#   ambil_kunci()   - ambil kunci 🔑
#   buka_pintu()    - buka pintu 🚪
#
# Contoh:
#   for i in range(3):
#       maju()
#   belok_kanan()
#   maju()

`,
    pixel: `# 🎨 Pixel Art - Tulis kode Python di sini!
# Perintah yang tersedia:
#   gambar()          - gambar pixel
#   hapus()           - hapus pixel
#   geser_kanan()     - geser kursor ke kanan
#   geser_bawah()     - geser kursor ke bawah
#   warna("merah")    - pilih warna
#   ke_posisi(x, y)   - pindah ke posisi
#
# Contoh:
#   warna("biru")
#   for i in range(5):
#       gambar()
#       geser_kanan()

`,
    music: `# 🎵 Musik - Tulis kode Python di sini!
# Perintah yang tersedia:
#   mainkan("C4")    - mainkan nada (C4, D4, E4, F4, G4, A4, B4)
#   jeda(1)          - jeda 1 ketukan
#   set_tempo(120)   - atur tempo
#   set_volume(80)   - atur volume
#
# Contoh:
#   mainkan("C4")
#   mainkan("E4")
#   mainkan("G4")
#   jeda(2)

`,
    pose: `# 🧘 Pose - Tulis kode Python di sini!
# Perintah yang tersedia:
#   angkat_tangan()   - angkat tangan
#   lambaikan()       - lambaikan tangan
#   lompat()          - lompat
#   jongkok()         - jongkok
#   putar_badan()     - putar badan
#
# Contoh:
#   angkat_tangan()
#   tunggu(2)
#   lompat()

`,
  };
  return templates[behavior] || '# Tulis kode Python di sini\n\n';
}

// Convert our toolbox format to Blockly XML format
function toolboxToXml(toolbox: BlocklyToolbox): string {
  const categories = toolbox.contents.map(cat => {
    const blocks = cat.contents.map(block =>
      `<block type="${block.type}"></block>`
    ).join('\n      ');
    return `<category name="${cat.name}" colour="${cat.colour}">
      ${blocks}
    </category>`;
  }).join('\n    ');

  return `<xml xmlns="http://www.w3.org/1999/xhtml">
    ${categories}
  </xml>`;
}

export default function BlocklyEditor({
  behavior,
  difficulty = 'easy',
  allowedBlocks,
  onCodeChange,
  onBlocksChange,
  initialXml,
  mode = 'block',
}: BlocklyEditorProps) {
  const blocklyDivRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);

  // For dual/code mode
  const [activeTab, setActiveTab] = useState<'block' | 'code'>(mode === 'code' ? 'code' : 'block');
  const [pythonCode, setPythonCode] = useState(() => generatePythonTemplate(behavior));

  // Get available Python commands based on allowed blocks
  const availableCommands = useMemo(() => {
    const behaviorBlocks = BLOCKS_BY_BEHAVIOR[behavior] || {};
    const blockTypes = allowedBlocks || Object.keys(behaviorBlocks);
    return blockTypes
      .filter(type => PYTHON_COMMANDS[type])
      .map(type => ({
        name: PYTHON_COMMANDS[type].python,
        description: PYTHON_COMMANDS[type].description,
      }));
  }, [behavior, allowedBlocks]);

  // Generate dynamic toolbox
  const toolbox = useMemo(() => {
    return generateExerciseToolbox(behavior, difficulty, allowedBlocks);
  }, [behavior, difficulty, allowedBlocks]);

  const toolboxXml = useMemo(() => {
    return toolboxToXml(toolbox);
  }, [toolbox]);

  // Handle Python code change
  const handlePythonCodeChange = useCallback((code: string) => {
    setPythonCode(code);
    if (activeTab === 'code') {
      onCodeChange?.(code);
    }
  }, [activeTab, onCodeChange]);

  // Handle tab switch
  const handleTabSwitch = useCallback((tab: 'block' | 'code') => {
    setActiveTab(tab);
    if (tab === 'code') {
      onCodeChange?.(pythonCode);
    }
  }, [pythonCode, onCodeChange]);

  // Reset template when behavior changes
  useEffect(() => {
    setPythonCode(generatePythonTemplate(behavior));
  }, [behavior]);

  useEffect(() => {
    // Only initialize Blockly if we need block mode
    if (mode === 'code') return;
    if (activeTab === 'code' && mode === 'dual') return;

    const initializeBlockly = () => {
      if (!blocklyDivRef.current) return;

      const Blockly = (window as any).Blockly;
      if (!Blockly) return;

      try {
        if (workspaceRef.current?.dispose) {
          workspaceRef.current.dispose();
        }

        defineCustomBlocks(Blockly);

        workspaceRef.current = Blockly.inject(blocklyDivRef.current, {
          toolbox: toolboxXml,
          collapse: true,
          comments: false,
          disable: false,
          maxBlocks: Infinity,
          trashcan: true,
          horizontalLayout: false,
          toolboxPosition: 'start',
          css: true,
          media: 'https://unpkg.com/blockly@8.0.0/media/',
          rtl: false,
          scrollbars: true,
          sounds: false,
          grid: {
            spacing: 20,
            length: 3,
            colour: '#ccc',
            snap: true,
          },
          zoom: {
            controls: true,
            wheel: false,
            startScale: 1.0,
            maxScale: 3,
            minScale: 0.3,
            scaleSpeed: 1.2,
          },
        });

        if (initialXml && workspaceRef.current) {
          try {
            const xml = Blockly.utils.xml.textToDom(initialXml);
            Blockly.Xml.domToWorkspace(xml, workspaceRef.current);
          } catch (e) {
            console.warn('Failed to load initial XML');
          }
        }

        const handleWorkspaceChange = () => {
          if (!workspaceRef.current) return;

          try {
            const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
            const xmlText = Blockly.Xml.domToText(xml);
            const blocks = workspaceRef.current
              .getAllBlocks(false)
              .map((block: any) => block.type);

            if (activeTab === 'block') {
              onCodeChange?.(xmlText);
            }
            onBlocksChange?.(blocks);
          } catch (e) {
            console.warn('Error during workspace change');
          }
        };

        workspaceRef.current.addChangeListener(handleWorkspaceChange);
        setIsReady(true);
      } catch (error) {
        console.error('Blockly init error:', error);
        setIsReady(true);
      }
    };

    if ((window as any).Blockly) {
      initializeBlockly();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/blockly@8.0.0/blockly_compressed.js';
    script.onload = () => {
      const msgScript = document.createElement('script');
      msgScript.src = 'https://unpkg.com/blockly@8.0.0/msg/en.js';
      msgScript.onload = () => {
        setTimeout(() => {
          initializeBlockly();
        }, 150);
      };
      msgScript.onerror = () => {
        console.warn('Failed to load Blockly messages, continuing anyway');
        setTimeout(() => {
          initializeBlockly();
        }, 150);
      };
      document.head.appendChild(msgScript);
    };
    script.onerror = () => {
      console.error('Failed to load Blockly from CDN');
      setIsReady(false);
    };
    document.head.appendChild(script);

    return () => {
      if (workspaceRef.current?.dispose) {
        workspaceRef.current.dispose();
      }
    };
  }, [behavior, difficulty, toolboxXml, onCodeChange, onBlocksChange, initialXml, mode, activeTab]);

  // ============================
  // CODE-ONLY MODE
  // ============================
  if (mode === 'code') {
    return (
      <div className="w-full h-full">
        <CodeEditor
          value={pythonCode}
          onChange={handlePythonCodeChange}
          placeholder={generatePythonTemplate(behavior)}
          availableCommands={availableCommands}
        />
      </div>
    );
  }

  // ============================
  // DUAL MODE (Block + Code)
  // ============================
  if (mode === 'dual') {
    return (
      <div className="w-full h-full flex flex-col">
        {/* Mode Toggle */}
        <div className="flex items-center gap-1.5 px-3 py-2 bg-muted/30 border-b border-border">
          <button
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer ${activeTab === 'block'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            onClick={() => handleTabSwitch('block')}
          >
            🧩 Blok
          </button>
          <button
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer ${activeTab === 'code'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            onClick={() => handleTabSwitch('code')}
          >
            💻 Kode Python
          </button>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground">
            {activeTab === 'block' ? 'Drag & drop blok' : 'Tulis kode Python'}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 relative overflow-hidden">
          {/* Block workspace */}
          <div className={`absolute inset-0 transition-opacity duration-200 ${activeTab === 'block' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}>
            <div className="w-full h-full flex flex-col bg-white">
              <div ref={blocklyDivRef} className="flex-1" style={{ minHeight: '400px' }} />
              {!isReady && (
                <div className="flex items-center justify-center py-8 text-muted-foreground">
                  <div className="text-center space-y-2">
                    <div className="w-6 h-6 border-3 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"></div>
                    <p className="text-sm">Loading Blockly...</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Code editor */}
          <div className={`absolute inset-0 transition-opacity duration-200 ${activeTab === 'code' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}>
            <CodeEditor
              value={pythonCode}
              onChange={handlePythonCodeChange}
              placeholder={generatePythonTemplate(behavior)}
              availableCommands={availableCommands}
            />
          </div>
        </div>
      </div>
    );
  }

  // ============================
  // BLOCK-ONLY MODE (default)
  // ============================
  return (
    <div className="w-full h-full flex flex-col bg-white">
      <div ref={blocklyDivRef} className="flex-1" style={{ minHeight: '400px' }} />
      {!isReady && (
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          <div className="text-center space-y-2">
            <div className="w-6 h-6 border-3 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"></div>
            <p className="text-sm">Loading Blockly...</p>
          </div>
        </div>
      )}
    </div>
  );
}
