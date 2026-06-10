import { useState } from "react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { CreateExerciseModal } from "@/components/create-exercise-modal";
import {
  ArrowLeft,
  BookOpen,
  Puzzle,
  Grid3X3,
  Music,
  User,
  Plus,
  Eye,
  Edit2,
  Trash2,
  GripVertical,
  Rocket,
  Zap,
  Save,
} from "lucide-react";
import { motion } from "framer-motion";
import { BEHAVIOR_CONFIG, type BehaviorType, type Lesson, type Exercise, getLevelLabel } from "@/data/mock";

const behaviorIcons = {
  maze: Puzzle,
  pixel: Grid3X3,
  music: Music,
  pose: User,
};

// Mock data for module sources
type ModuleSource = 'personal' | 'official' | 'classroom';

interface ModuleData {
  id: string;
  title: string;
  description: string;
  source: ModuleSource;
  level: number;
  behaviorType: BehaviorType;
  isPublished: boolean;
  lessons: Lesson[];
}

// Personal modules (created by educator)
const PERSONAL_MODULES: ModuleData[] = [
  {
    id: 'personal-1',
    title: 'Maze Kreasi Saya',
    description: 'Modul maze kustom yang saya buat untuk kelas 3A.',
    source: 'personal',
    level: 4,
    behaviorType: 'maze',
    isPublished: false,
    lessons: [
      {
        id: 'lesson-p1',
        sectionId: 'personal-1',
        title: 'Langkah Pertama',
        description: 'Belajar gerakan dasar',
        order: 1,
        exercises: [
          { id: 'ex-p1', lessonId: 'lesson-p1', title: 'Maju Satu Langkah', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: false, stars: 0 },
          { id: 'ex-p2', lessonId: 'lesson-p1', title: 'Belok dan Maju', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: false, stars: 0 },
        ],
      },
    ],
  },
];

// Official modules (from Apollo)
const OFFICIAL_MODULES: ModuleData[] = [
  {
    id: '1', // Matches classroom link
    title: 'Pengenalan Coding',
    description: 'Belajar dasar pemrograman dengan berbagai aktivitas menyenangkan.',
    source: 'official',
    level: 5,
    behaviorType: 'maze',
    isPublished: true,
    lessons: [
      {
        id: 'lesson-o1',
        sectionId: 'official-1',
        title: 'Gerak Dasar',
        description: 'Pelajari cara menggerakkan karakter',
        order: 1,
        exercises: [
          { id: 'ex-o1', lessonId: 'lesson-o1', title: 'Maju Satu Langkah', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: true, stars: 3 },
          { id: 'ex-o2', lessonId: 'lesson-o1', title: 'Belok Kanan', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: true, stars: 2 },
          { id: 'ex-o3', lessonId: 'lesson-o1', title: 'Belok Kiri', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: false, stars: 0 },
          { id: 'ex-o4', lessonId: 'lesson-o1', title: 'Mundur Langkah', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: false, stars: 0 },
          { id: 'ex-o5', lessonId: 'lesson-o1', title: 'Kombinasi Gerak', behaviorType: 'maze', difficulty: 'medium', xpReward: 75, isCompleted: false, stars: 0 },
        ],
      },
      {
        id: 'lesson-o2',
        sectionId: 'official-1',
        title: 'Pengulangan',
        description: 'Gunakan loop untuk mengulang aksi',
        order: 2,
        exercises: [
          { id: 'ex-o6', lessonId: 'lesson-o2', title: 'Loop Sederhana', behaviorType: 'maze', difficulty: 'medium', xpReward: 75, isCompleted: false, stars: 0 },
          { id: 'ex-o7', lessonId: 'lesson-o2', title: 'Loop Bersarang', behaviorType: 'maze', difficulty: 'hard', xpReward: 100, isCompleted: false, stars: 0 },
        ],
      },
    ],
  },
];

// Classroom assigned modules
const CLASSROOM_MODULES: ModuleData[] = [
  {
    id: 'classroom-1',
    title: 'Kelas 3A - Maze Dasar',
    description: 'Modul yang di-assign untuk kelas 3A semester ini.',
    source: 'classroom',
    level: 4,
    behaviorType: 'maze',
    isPublished: true,
    lessons: [
      {
        id: 'lesson-c1',
        sectionId: 'classroom-1',
        title: 'Pengenalan Arah',
        description: 'Belajar arah mata angin digital',
        order: 1,
        exercises: [
          { id: 'ex-c1', lessonId: 'lesson-c1', title: 'Arah Atas', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: true, stars: 3 },
          { id: 'ex-c2', lessonId: 'lesson-c1', title: 'Arah Bawah', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: true, stars: 2 },
        ],
      },
    ],
  },
];

// Combine all modules
const ALL_MODULES = [...PERSONAL_MODULES, ...OFFICIAL_MODULES, ...CLASSROOM_MODULES];

const getModuleById = (id: string): ModuleData | undefined => {
  return ALL_MODULES.find(m => m.id === id);
};

const sourceLabels: Record<ModuleSource, { label: string; color: string }> = {
  personal: { label: 'Personal', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  official: { label: 'Resmi Apollo', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  classroom: { label: 'Dari Kelas', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
};

export default function EducatorSectionDetailPage() {
  const params = useParams<{ id: string }>();

  // Try to find module from combined list
  const module = getModuleById(params.id || "official-1");

  const [lessons, setLessons] = useState<Lesson[]>(module?.lessons || []);
  const [selectedTab, setSelectedTab] = useState('lessons');
  const [createExerciseModalOpen, setCreateExerciseModalOpen] = useState(false);
  const [selectedLessonForExercise, setSelectedLessonForExercise] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(true);

  if (!module) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Module tidak ditemukan</p>
          <Link href="/educator/dashboard">
            <Button variant="outline" className="mt-4">
              Kembali ke Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const Icon = behaviorIcons[module.behaviorType];
  const config = BEHAVIOR_CONFIG[module.behaviorType];
  const sourceConfig = sourceLabels[module.source];

  const totalExercises = lessons.reduce(
    (sum, lesson) => sum + (lesson.exercises?.length || 0),
    0
  );

  const handleAddExercise = (lessonId: string) => {
    setSelectedLessonForExercise(lessonId);
    setCreateExerciseModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Rocket className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Apollo <span className="text-primary">Junior</span></span>
            <Badge variant="secondary">Educator</Badge>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Sub Header */}
      <section className="fixed top-16 left-0 right-0 z-40 border-b border-border bg-background/95 backdrop-blur px-4 py-3">
        <div className="container mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href="/educator/classroom">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h2 className="font-semibold text-foreground">{module.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {lessons.length} lesson • {totalExercises} exercises
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={module.isPublished ? "default" : "secondary"}>
                {module.isPublished ? "Published" : "Draft"}
              </Badge>
              <Tabs value={isEditMode ? 'edit' : 'view'} onValueChange={(v) => setIsEditMode(v === 'edit')}>
                <TabsList className="h-9">
                  <TabsTrigger value="edit" className="text-xs px-3">Edit</TabsTrigger>
                  <TabsTrigger value="view" className="text-xs px-3">View</TabsTrigger>
                </TabsList>
              </Tabs>
              {isEditMode && (
                <Button size="sm">
                  <Save className="w-4 h-4 mr-2" />
                  Simpan
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="pt-32 pb-8 px-4">
        <div className="container mx-auto max-w-4xl space-y-6">
          {/* Module Info Card */}
          <Card className="border-border">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-xl ${config.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <h1 className="text-xl font-bold text-foreground">{module.title}</h1>
                    <Badge variant="outline" className={config.lightColor}>
                      {config.label}
                    </Badge>
                    <Badge variant="outline">{getLevelLabel(module.level)}</Badge>
                    <Badge variant="outline" className={sourceConfig.color}>
                      {sourceConfig.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{module.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="lessons">Lessons</TabsTrigger>
              <TabsTrigger value="info">Informasi Modul</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>

            {/* Lessons Tab */}
            <TabsContent value="lessons" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Daftar Lessons</h3>
              </div>

              {lessons.map((lesson, index) => (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="border-border">
                    <CardContent className="p-4">
                      {/* Lesson Header */}
                      <div className="flex items-start gap-3 mb-4">
                        {isEditMode && (
                          <div className="flex items-center gap-2 text-muted-foreground cursor-grab">
                            <GripVertical className="w-4 h-4" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-foreground">
                              {index + 1}. {lesson.title}
                            </h4>
                          </div>
                          <p className="text-sm text-muted-foreground">{lesson.description}</p>
                        </div>
                        {isEditMode && (
                          <Button variant="ghost" size="icon" className="text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>

                      {/* Exercises */}
                      <div className="ml-6 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">
                            Exercises ({lesson.exercises?.length || 0})
                          </span>
                          {isEditMode && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1"
                              onClick={() => handleAddExercise(lesson.id)}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Tambah Exercise
                            </Button>
                          )}
                        </div>

                        {lesson.exercises?.map((exercise) => {
                          const exConfig = BEHAVIOR_CONFIG[exercise.behaviorType];

                          return (
                            <div
                              key={exercise.id}
                              className="flex items-center justify-between p-3 rounded-lg border bg-muted/30"
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-medium text-sm">{exercise.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  {exercise.behaviorType}
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className={
                                    exercise.difficulty === 'easy'
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30'
                                      : exercise.difficulty === 'medium'
                                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30'
                                        : 'bg-red-100 text-red-700 dark:bg-red-900/30'
                                  }
                                >
                                  {exercise.difficulty === 'easy' ? 'Mudah' : exercise.difficulty === 'medium' ? 'Sedang' : 'Sulit'}
                                </Badge>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Zap className="w-3 h-3" />
                                  {exercise.xpReward} XP
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Eye className="w-4 h-4" />
                                </Button>
                                {isEditMode && (
                                  <>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </TabsContent>

            {/* Info Tab */}
            <TabsContent value="info">
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4">Informasi Modul</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Nama Modul</p>
                      <p className="font-medium">{module.title}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Sumber</p>
                      <p className="font-medium">{sourceConfig.label}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Behavior Type</p>
                      <p className="font-medium">{config.label}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Grade Level</p>
                      <p className="font-medium">{getLevelLabel(module.level)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Jumlah Lesson</p>
                      <p className="font-medium">{lessons.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Jumlah Exercise</p>
                      <p className="font-medium">{totalExercises}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Preview Tab */}
            <TabsContent value="preview">
              <Card>
                <CardContent className="p-6 text-center">
                  <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Preview Mode</h3>
                  <p className="text-muted-foreground mb-4">
                    Lihat tampilan modul dari perspektif siswa
                  </p>
                  <Link href={`/educator/preview/${module.id}`}>
                    <Button>
                      <Eye className="w-4 h-4 mr-2" />
                      Buka Preview
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Create Exercise Modal */}
      <CreateExerciseModal
        open={createExerciseModalOpen}
        onOpenChange={setCreateExerciseModalOpen}
        moduleId={module.id}
        lessonId={selectedLessonForExercise || undefined}
      />
    </div>
  );
}
