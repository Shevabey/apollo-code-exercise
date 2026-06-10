import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  ArrowLeft,
  Rocket,
  BookOpen,
  Eye,
  Loader2,
  RefreshCw,
  Info,
  Calendar,
  GraduationCap,
  Puzzle,
  BarChart2,
  Construction,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getModule, type ApiModule } from "@/lib/admin-api";

const DIFFICULTY_STYLE: Record<string, string> = {
  EASY: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  MEDIUM: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  HARD: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

const DIFFICULTY_LABEL: Record<string, string> = {
  EASY: 'Mudah', MEDIUM: 'Sedang', HARD: 'Sulit'
};

const BEHAVIOR_ICON: Record<string, string> = {
  MAZE: '🧩', ADVENTURE: '🗺️', QUIZ: '📝',
};

export default function EducatorModuleDetailPage() {
  const params = useParams<{ id: string }>();
  const moduleId = params.id || '';

  const [module, setModule] = useState<ApiModule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!moduleId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await getModule(moduleId);
      setModule(data);
    } catch (err) {
      console.error('[ModuleDetail] error:', err);
      setError('Gagal memuat data modul. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, [moduleId]);

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
          <p className="text-muted-foreground">Memuat data modul...</p>
        </div>
      </div>
    );
  }

  // Error
  if (error || !module) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">{error || 'Modul tidak ditemukan'}</p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={load} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Coba Lagi
            </Button>
            <Link href="/educator/dashboard">
              <Button variant="outline">Kembali ke Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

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

      {/* Sub-header */}
      <section className="fixed top-16 left-0 right-0 z-40 border-b border-border bg-background/95 backdrop-blur px-4 py-3">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/educator/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h2 className="font-semibold text-foreground leading-tight">{module.name}</h2>
              <p className="text-xs text-muted-foreground">
                {module.grade_type} Kelas {module.grade_level} • {module.behavior_type || '—'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={module.is_official ? 'default' : 'secondary'}>
              {module.is_official ? 'Resmi' : 'Personal'}
            </Badge>
          </div>
        </div>
      </section>

      {/* Main */}
      <main className="pt-32 pb-10 px-4">
        <div className="container mx-auto max-w-4xl space-y-6">

          {/* Module Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-3xl">
                    {BEHAVIOR_ICON[module.behavior_type ?? ''] ?? '📦'}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h1 className="text-xl font-bold text-foreground">{module.name}</h1>
                      {module.behavior_type && (
                        <Badge variant="outline">{module.behavior_type}</Badge>
                      )}
                      {module.difficulty && (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${DIFFICULTY_STYLE[module.difficulty] ?? ''}`}>
                          {DIFFICULTY_LABEL[module.difficulty] ?? module.difficulty}
                        </span>
                      )}
                      <Badge variant={module.is_official ? 'default' : 'secondary'}>
                        {module.is_official ? 'Resmi' : 'Personal'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{module.description || '(tidak ada deskripsi)'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tabs */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Tabs defaultValue="info">
              <TabsList className="mb-6">
                <TabsTrigger value="info" className="gap-1.5">
                  <Info className="w-4 h-4" /> Info Modul
                </TabsTrigger>
                <TabsTrigger value="lessons" className="gap-1.5">
                  <BookOpen className="w-4 h-4" /> Lessons
                </TabsTrigger>
                <TabsTrigger value="preview" className="gap-1.5">
                  <Eye className="w-4 h-4" /> Preview
                </TabsTrigger>
              </TabsList>

              {/* Info Tab — real data from API */}
              <TabsContent value="info">
                <Card>
                  <CardContent className="p-6 space-y-5">
                    <h3 className="font-semibold text-base">Informasi Modul</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-start gap-2">
                        <GraduationCap className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <div>
                          <p className="text-muted-foreground text-xs">Jenjang → Level</p>
                          <p className="font-medium">{module.grade_type} → Kelas {module.grade_level}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Puzzle className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <div>
                          <p className="text-muted-foreground text-xs">Tipe Behavior</p>
                          <p className="font-medium">{module.behavior_type || '(tidak ada)'}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <BarChart2 className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <div>
                          <p className="text-muted-foreground text-xs">Tingkat Kesulitan</p>
                          <p className="font-medium">{DIFFICULTY_LABEL[module.difficulty ?? ''] ?? module.difficulty ?? '(tidak ada)'}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <div>
                          <p className="text-muted-foreground text-xs">Dibuat</p>
                          <p className="font-medium">
                            {/* ApiModule tidak punya field created_at saat ini, bisa gunakan dummy atau dikosongkan */}
                            —
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <p className="text-xs text-muted-foreground mb-1">ID Modul (untuk referensi)</p>
                      <code className="text-xs font-mono bg-muted px-2 py-1 rounded">{module.id}</code>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Lessons Tab — not yet supported by backend */}
              <TabsContent value="lessons">
                <Card>
                  <CardContent className="py-12 text-center space-y-3">
                    <Construction className="w-12 h-12 text-muted-foreground/50 mx-auto" />
                    <h3 className="font-semibold">Lessons Belum Tersedia</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      Backend API untuk lessons dan exercises pada modul ini belum tersedia.
                      Fitur ini akan aktif setelah endpoint <code className="font-mono text-xs">/junior/modules/:id/lessons</code> tersedia dari backend.
                    </p>
                    <div className="inline-block px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                      ⚠ Menunggu implementasi backend
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Preview Tab */}
              <TabsContent value="preview">
                <Card>
                  <CardContent className="p-6 text-center space-y-3">
                    <Eye className="w-12 h-12 text-muted-foreground/50 mx-auto" />
                    <h3 className="font-semibold">Preview Modul</h3>
                    <p className="text-muted-foreground text-sm">Lihat tampilan modul dari perspektif siswa</p>
                    <Link href={`/educator/preview/${module.id}`}>
                      <Button className="gap-2">
                        <Eye className="w-4 h-4" /> Buka Preview
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
