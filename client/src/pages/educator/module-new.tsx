import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft,
  Rocket,
  BookOpen,
  Save,
  Loader2,
  Tag,
  BarChart2,
  GraduationCap,
  Layers,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { createModule } from "@/lib/admin-api";

type GradeType = 'SD' | 'SMP' | 'SMA';
type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
type BehaviorType = 'MAZE' | 'ADVENTURE' | 'QUIZ';

const GRADE_LEVELS: Record<GradeType, number[]> = {
  SD: [1, 2, 3, 4, 5, 6],
  SMP: [7, 8, 9],
  SMA: [10, 11, 12],
};

const DIFFICULTY_LABEL: Record<Difficulty, { label: string; color: string }> = {
  EASY: { label: 'Mudah', color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' },
  MEDIUM: { label: 'Sedang', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' },
  HARD: { label: 'Sulit', color: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' },
};

const BEHAVIOR_LABEL: Record<BehaviorType, { label: string; icon: string }> = {
  MAZE: { label: 'Maze — navigasi labirin', icon: '🧩' },
  ADVENTURE: { label: 'Adventure — petualangan', icon: '🗺️' },
  QUIZ: { label: 'Quiz — soal pilihan', icon: '📝' },
};

export default function EducatorModuleNewPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [behaviorType, setBehaviorType] = useState<BehaviorType>('MAZE');
  const [gradeType, setGradeType] = useState<GradeType>('SD');
  const [gradeLevel, setGradeLevel] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGradeTypeChange = (gt: GradeType) => {
    setGradeType(gt);
    setGradeLevel(GRADE_LEVELS[gt][0]);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({ title: 'Error', description: 'Nama modul tidak boleh kosong', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    try {
      const module = await createModule({
        name: name.trim(),
        description: description.trim() || undefined,
        difficulty,
        behavior_type: behaviorType,
        grade_type: gradeType,
        grade_level: gradeLevel,
      });
      toast({ title: 'Modul Berhasil Dibuat', description: `"${module.name}" telah ditambahkan ke library personal.` });
      navigate(`/educator/sections/${module.id}`);
    } catch (err) {
      console.error('[CreateModule] error:', err);
      toast({ title: 'Gagal membuat modul', description: 'Terjadi kesalahan. Coba lagi.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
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

      {/* Main Content */}
      <main className="pt-20 pb-10 px-4">
        <div className="container mx-auto max-w-2xl space-y-6">

          {/* Back + Title */}
          <div className="flex items-center gap-3 pt-2">
            <Link href="/educator/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Buat Modul Personal</h1>
              <p className="text-sm text-muted-foreground">Modul ini akan menjadi milik tenant Anda (is_official: false)</p>
            </div>
          </div>

          {/* Form */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Informasi Modul
                </CardTitle>
                <CardDescription>Isi detail modul yang akan dibuat</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 pt-6">

                {/* Nama */}
                <div className="space-y-1.5">
                  <Label htmlFor="mod-name" className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> Nama Modul *
                  </Label>
                  <Input
                    id="mod-name"
                    placeholder="Contoh: Pengenalan Coding Dasar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Gunakan nama yang deskriptif dan mudah dipahami siswa</p>
                </div>

                {/* Deskripsi */}
                <div className="space-y-1.5">
                  <Label htmlFor="mod-desc">Deskripsi</Label>
                  <Textarea
                    id="mod-desc"
                    placeholder="Jelaskan apa yang akan dipelajari siswa di modul ini..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[90px]"
                  />
                </div>

                {/* Jenjang + Level */}
                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" /> Level Kelas *
                    </Label>
                    <Select
                      value={String(gradeLevel)}
                      onValueChange={(v) => {
                        const lvl = Number(v);
                        setGradeLevel(lvl);
                        const gradeTypeMap: Record<number, GradeType> = {
                          1: 'SD', 2: 'SD', 3: 'SD', 4: 'SD', 5: 'SD', 6: 'SD',
                          7: 'SMP', 8: 'SMP', 9: 'SMP',
                          10: 'SMA', 11: 'SMA', 12: 'SMA',
                        };
                        setGradeType(gradeTypeMap[lvl] || 'SD');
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
                </div>

                {/* Difficulty */}
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5">
                    <BarChart2 className="w-3.5 h-3.5" /> Tingkat Kesulitan *
                  </Label>
                  <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map(d => (
                        <SelectItem key={d} value={d}>
                          {DIFFICULTY_LABEL[d].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Behavior Type */}
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> Tipe Modul *
                  </Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(BEHAVIOR_LABEL) as BehaviorType[]).map(bt => (
                      <button
                        key={bt}
                        type="button"
                        onClick={() => setBehaviorType(bt)}
                        className={`p-3 rounded-lg border-2 text-left transition-all text-sm ${behaviorType === bt
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                          }`}
                      >
                        <div className="text-lg mb-1">{BEHAVIOR_LABEL[bt].icon}</div>
                        <div className="font-medium text-xs">{BEHAVIOR_LABEL[bt].label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview Card */}
                <Card className="bg-muted/40 border-dashed">
                  <CardContent className="pt-4 pb-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-3">Preview</p>
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{BEHAVIOR_LABEL[behaviorType].icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{name || '(nama belum diisi)'}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{description || '(deskripsi belum diisi)'}</p>
                        <div className="flex gap-1.5 mt-2 flex-wrap">
                          <Badge variant="outline" className="text-xs">{gradeType} Kelas {gradeLevel}</Badge>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${DIFFICULTY_LABEL[difficulty].color}`}>
                            {DIFFICULTY_LABEL[difficulty].label}
                          </span>
                          <Badge className="text-xs bg-blue-600 hover:bg-blue-600">Personal</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Info box */}
                <div className="flex gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                  <span className="text-blue-500 shrink-0 mt-0.5">ℹ️</span>
                  <p className="text-sm text-blue-900 dark:text-blue-200">
                    Modul personal ini milik tenant Anda — bukan modul resmi Apollo Hub (<code className="font-mono text-xs">is_official: false</code>).
                    Setelah dibuat, Anda bisa menambahkan materi melalui editor modul.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex gap-3"
          >
            <Link href="/educator/dashboard" className="flex-1">
              <Button variant="outline" className="w-full" disabled={isSubmitting}>Batal</Button>
            </Link>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !name.trim()}
              className="flex-1 gap-2"
            >
              {isSubmitting
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</>
                : <><Save className="w-4 h-4" /> Simpan Modul</>}
            </Button>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
