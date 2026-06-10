import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  ArrowLeft,
  Puzzle,
  Grid3X3,
  Music,
  User,
  Rocket,
  Loader2,
  RefreshCw,
  BookOpen,
  Layers,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { getModule, updateModule, deleteModule, type ApiModule } from "@/lib/admin-api";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Trash2, Edit } from "lucide-react";

const behaviorIcons = {
  MAZE: Puzzle,
  PIXEL_ART: Grid3X3,
  MUSIC: Music,
  POSE: User,
};

const behaviorColors = {
  MAZE: 'bg-blue-500',
  PIXEL_ART: 'bg-purple-500',
  MUSIC: 'bg-amber-500',
  POSE: 'bg-emerald-500',
};

const behaviorLabels = {
  MAZE: 'Maze',
  PIXEL_ART: 'Pixel Art',
  MUSIC: 'Music',
  POSE: 'Pose',
};

const difficultyLabels = {
  EASY: 'Mudah',
  MEDIUM: 'Sedang',
  HARD: 'Sulit',
};

const difficultyColors = {
  EASY: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30',
  MEDIUM: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30',
  HARD: 'bg-red-100 text-red-700 dark:bg-red-900/30',
};

export default function EducatorSectionPreviewPage() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [module, setModule] = useState<ApiModule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const moduleId = params.id || '';

  // Edit State
  const [editOpen, setEditOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editGradeType, setEditGradeType] = useState<"SD" | "SMP" | "SMA">("SD");
  const [editGradeLevel, setEditGradeLevel] = useState(1);
  const [editDifficulty, setEditDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('EASY');
  const [editBehavior, setEditBehavior] = useState<'MAZE' | 'ADVENTURE' | 'QUIZ'>('MAZE');
  const [editIsOfficial, setEditIsOfficial] = useState(false);

  // Delete State
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!moduleId) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await getModule(moduleId);
        setModule(data);
      } catch (err) {
        console.error('[SectionPreview] error:', err);
        setError('Gagal memuat data modul.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [moduleId]);

  const openEdit = () => {
    if (!module) return;
    setEditName(module.name || '');
    setEditDesc(module.description || '');
    setEditGradeType((module.grade_type as "SD" | "SMP" | "SMA") || 'SD');
    setEditGradeLevel(module.grade_level || 1);
    setEditDifficulty((module.difficulty as 'EASY' | 'MEDIUM' | 'HARD') || 'EASY');
    setEditBehavior((module.behavior_type as 'MAZE' | 'ADVENTURE' | 'QUIZ') || 'MAZE');
    setEditIsOfficial(module.is_official || false);
    setEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!module) return;
    setIsUpdating(true);
    try {
      const updated = await updateModule(moduleId, {
        name: editName.trim() || undefined,
        description: editDesc.trim(),
        grade_type: editGradeType,
        grade_level: editGradeLevel,
        difficulty: editDifficulty,
        behavior_type: editBehavior,
        is_official: editIsOfficial
      });
      setModule(updated);
      setEditOpen(false);
      toast({ title: 'Modul Diperbarui', description: `Modul berhasil diperbarui.` });
    } catch (err) {
      console.error('[UpdateModule] error:', err);
      toast({ title: 'Gagal update', description: 'Terjadi kesalahan.', variant: 'destructive' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteModule(moduleId);
      toast({ title: 'Modul Dihapus', description: 'Modul berhasil dihapus.' });
      navigate('/educator/dashboard?tab=modul');
    } catch (err) {
      console.error('[DeleteModule] error:', err);
      toast({ title: 'Gagal Hapus', description: 'Terjadi kesalahan.', variant: 'destructive' });
      setIsDeleting(false);
      setDeleteOpen(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      if (!moduleId) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await getModule(moduleId);
        setModule(data);
      } catch (err) {
        console.error('[SectionPreview] error:', err);
        setError('Gagal memuat data modul.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [moduleId]);

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
          <p className="text-muted-foreground">Memuat modul...</p>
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
            <Button variant="outline" onClick={() => window.location.reload()} className="gap-2">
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

  const Icon = behaviorIcons[module.behavior_type as keyof typeof behaviorIcons] ?? Puzzle;
  const color = behaviorColors[module.behavior_type as keyof typeof behaviorColors] ?? 'bg-gray-500';
  const behaviorLabel = behaviorLabels[module.behavior_type as keyof typeof behaviorLabels] ?? module.behavior_type;
  const difficultyLabel = difficultyLabels[module.difficulty as keyof typeof difficultyLabels] ?? module.difficulty;
  const difficultyColor = difficultyColors[module.difficulty as keyof typeof difficultyColors] ?? '';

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

      {/* Main Content */}
      <main className="pt-20 pb-8 px-4">
        <div className="container mx-auto max-w-4xl space-y-6">

          {/* Title with Back Button */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
            <div className="flex items-start gap-3">
              <Link href="/educator/dashboard">
                <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Detail Modul</h1>
                <p className="text-muted-foreground">{module.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={openEdit} className="gap-2">
                <Edit className="w-4 h-4" /> Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)} className="gap-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/20">
                <Trash2 className="w-4 h-4" /> Hapus
              </Button>
            </div>
          </motion.div>

          {/* Module Header Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start gap-2 mb-2">
                      <h1 className="text-2xl font-bold">{module.name}</h1>
                      {behaviorLabel && (
                        <Badge variant="outline">{behaviorLabel}</Badge>
                      )}
                      {difficultyLabel && (
                        <Badge variant="outline" className={difficultyColor}>{difficultyLabel}</Badge>
                      )}
                      <Badge variant={module.is_official ? 'default' : 'secondary'}>
                        {module.is_official ? 'Official' : 'Personal'}
                      </Badge>
                    </div>
                    {module.description && (
                      <p className="text-muted-foreground mb-4">{module.description}</p>
                    )}
                    <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <Layers className="w-4 h-4" />
                        {module.grade_type} Kelas {module.grade_level}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Info Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Informasi Modul</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Nama Modul</p>
                    <p className="font-medium">{module.name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Behavior Type</p>
                    <p className="font-medium">{behaviorLabel || '—'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Jenjang</p>
                    <p className="font-medium">{module.grade_type} Kelas {module.grade_level}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tingkat Kesulitan</p>
                    <p className="font-medium">{difficultyLabel || '—'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tipe</p>
                    <p className="font-medium">{module.is_official ? 'Official' : 'Personal'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">ID Modul</p>
                    <p className="font-mono text-xs text-muted-foreground">{module.id}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* No lessons note */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card className="border-dashed border-2">
              <CardContent className="py-10 text-center">
                <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground font-medium">Lesson & Exercise</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Fitur lesson dan exercise akan tersedia setelah backend menyediakan endpoint-nya.
                </p>
              </CardContent>
            </Card>
          </motion.div>

        </div>
      </main>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Modul</DialogTitle>
            <DialogDescription>
              Perbarui informasi modul ini.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Nama Modul</Label>
              <Input value={editName} onChange={e => setEditName(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label>Deskripsi</Label>
              <Textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label>Level Kelas</Label>
              <Select
                value={String(editGradeLevel)}
                onValueChange={(v) => {
                  const lvl = Number(v);
                  setEditGradeLevel(lvl);
                  const gradeTypeMap: Record<number, 'SD' | 'SMP' | 'SMA'> = {
                    1: 'SD', 2: 'SD', 3: 'SD', 4: 'SD', 5: 'SD', 6: 'SD',
                    7: 'SMP', 8: 'SMP', 9: 'SMP',
                    10: 'SMA', 11: 'SMA', 12: 'SMA',
                  };
                  setEditGradeType(gradeTypeMap[lvl] || 'SD');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>SD</SelectLabel>
                    {[1, 2, 3, 4, 5, 6].map(l => (
                      <SelectItem key={l} value={String(l)}>Level {l} — Kelas {l}</SelectItem>
                    ))}
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>SMP</SelectLabel>
                    {[7, 8, 9].map(l => (
                      <SelectItem key={l} value={String(l)}>Level {l} — Kelas {l}</SelectItem>
                    ))}
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>SMA</SelectLabel>
                    {[10, 11, 12].map(l => (
                      <SelectItem key={l} value={String(l)}>Level {l} — Kelas {l}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Tipe & Behavior</Label>
                <Select value={editBehavior} onValueChange={(v: any) => setEditBehavior(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MAZE">Maze</SelectItem>
                    <SelectItem value="ADVENTURE">Adventure</SelectItem>
                    <SelectItem value="QUIZ">Quiz</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Kesulitan</Label>
                <Select value={editDifficulty} onValueChange={(v: any) => setEditDifficulty(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EASY">Mudah</SelectItem>
                    <SelectItem value="MEDIUM">Sedang</SelectItem>
                    <SelectItem value="HARD">Sulit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5 border-t pt-4">
              <Label>Status Official</Label>
              <Select value={editIsOfficial ? "true" : "false"} onValueChange={(v) => setEditIsOfficial(v === "true")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="false">Personal (Tenant / Privat)</SelectItem>
                  <SelectItem value="true">Official (Resmi Apollo Hub)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">Hanya admin utama yang seharusnya dapat membuat Official.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Batal</Button>
            <Button onClick={handleUpdate} disabled={isUpdating || !editName.trim()}>
              {isUpdating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isUpdating ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Menghapus modul ini juga akan menghapus
              seluruh materi dan kaitan kelas di dalamnya.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {isDeleting ? 'Menghapus...' : 'Ya, Hapus Modul'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
