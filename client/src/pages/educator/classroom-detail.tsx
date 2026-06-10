import { Link, useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Users,
  BookOpen,
  Copy,
  School,
  Search,
  GraduationCap,
  Loader2,
  RefreshCw,
  CheckCircle,
  Pencil,
  Trash2,
  Rocket,
  Info,
  UserPlus,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  getClassroom,
  updateClassroom,
  deleteClassroom,
  listModules,
  listUsers,
  type ApiClassroom,
  type ApiClassroomStudent,
  type ApiClassroomModule,
  type ApiModule,
  type ApiUser,
} from "@/lib/admin-api";

function getGradeLabel(gradeType: string, gradeLevel: number) {
  return `${gradeType} Kelas ${gradeLevel}`;
}

export default function EducatorClassroomDetailPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [classroom, setClassroom] = useState<ApiClassroom | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchStudent, setSearchStudent] = useState("");

  // Edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editTab, setEditTab] = useState("info");
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editAlias, setEditAlias] = useState("");
  const [editGradeType, setEditGradeType] = useState<'SD' | 'SMP' | 'SMA'>('SD');
  const [editGradeLevel, setEditGradeLevel] = useState(1);
  const [editModuleIds, setEditModuleIds] = useState<string[]>([]);
  const [editStudentIds, setEditStudentIds] = useState<string[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);

  // For module and student pickers inside Edit
  const [allModules, setAllModules] = useState<ApiModule[]>([]);
  const [allStudents, setAllStudents] = useState<ApiUser[]>([]);
  const [isLoadingModules, setIsLoadingModules] = useState(false);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [searchModulePicker, setSearchModulePicker] = useState("");
  const [searchStudentPicker, setSearchStudentPicker] = useState("");

  // Delete dialog state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const classroomId = params.id || '';

  const load = async () => {
    if (!classroomId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await getClassroom(classroomId);
      setClassroom(data);
    } catch (err) {
      console.error('[ClassroomDetail] error:', err);
      setError('Gagal memuat data kelas. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, [classroomId]);

  // Load modules + students when edit dialog opens
  useEffect(() => {
    if (!editOpen) return;
    if (allModules.length === 0) {
      setIsLoadingModules(true);
      listModules({ page_size: 100 })
        .then(r => setAllModules(r.modules ?? []))
        .catch(() => { })
        .finally(() => setIsLoadingModules(false));
    }
    if (allStudents.length === 0) {
      setIsLoadingStudents(true);
      listUsers({ page_size: 200 })
        .then(r => setAllStudents(r.users ?? []))
        .catch(() => { })
        .finally(() => setIsLoadingStudents(false));
    }
  }, [editOpen]);

  // Open edit dialog — prefill current values
  const openEdit = () => {
    if (!classroom) return;
    setEditName(classroom.name);
    setEditDescription(classroom.description ?? '');
    setEditAlias(classroom.alias ?? '');
    setEditGradeType((classroom.grade_type as 'SD' | 'SMP' | 'SMA') ?? 'SD');
    setEditGradeLevel(classroom.grade_level ?? 1);
    setEditModuleIds((classroom.modules ?? []).map(m => m.module_id));
    setEditStudentIds((classroom.students ?? []).map(s => s.user_id));
    setEditTab("info");
    setSearchModulePicker("");
    setSearchStudentPicker("");
    setEditOpen(true);
  };

  // Submit PUT
  const gradeLevelsForType = (type: 'SD' | 'SMP' | 'SMA') =>
    type === 'SD' ? [1, 2, 3, 4, 5, 6] : type === 'SMP' ? [7, 8, 9] : [10, 11, 12];

  const handleUpdate = async () => {
    if (!classroom) return;
    setIsUpdating(true);
    try {
      const updated = await updateClassroom(classroomId, {
        name: editName.trim() || classroom.name,
        description: editDescription.trim() || undefined,
        alias: editAlias.trim() || undefined,
        grade_type: editGradeType,
        grade_level: editGradeLevel,
        // Note: module_ids & student_ids tidak didukung oleh PUT endpoint backend
      });
      setClassroom(updated);
      setEditOpen(false);
      toast({ title: 'Kelas diperbarui', description: `"${updated.name}" berhasil diperbarui.` });
    } catch (err) {
      console.error('[UpdateClassroom] error:', err);
      toast({ title: 'Gagal update', description: 'Terjadi kesalahan.', variant: 'destructive' });
    } finally {
      setIsUpdating(false);
    }
  };

  // Submit DELETE
  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteClassroom(classroomId);
      toast({ title: 'Kelas dihapus', description: 'Kelas berhasil dihapus.' });
      navigate('/educator/classroom');
    } catch (err) {
      console.error('[DeleteClassroom] error:', err);
      toast({ title: 'Gagal hapus', description: 'Terjadi kesalahan.', variant: 'destructive' });
      setIsDeleting(false);
      setDeleteOpen(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(classroomId);
    toast({ title: 'ID Disalin' });
  };

  const toggleModule = (id: string) =>
    setEditModuleIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const toggleStudent = (id: string) =>
    setEditStudentIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const filteredModulePicker = allModules.filter(m =>
    m.name.toLowerCase().includes(searchModulePicker.toLowerCase()));
  const filteredStudentPicker = allStudents.filter(s =>
    s.display_name.toLowerCase().includes(searchStudentPicker.toLowerCase()) ||
    s.username.toLowerCase().includes(searchStudentPicker.toLowerCase()));

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
          <p className="text-muted-foreground">Memuat data kelas...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !classroom) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <School className="w-12 h-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">{error || 'Kelas tidak ditemukan'}</p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={() => load()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Coba Lagi
            </Button>
            <Link href="/educator/classroom">
              <Button variant="outline">Kembali ke Daftar Kelas</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const students: ApiClassroomStudent[] = classroom.students ?? [];
  const modules: ApiClassroomModule[] = classroom.modules ?? [];
  const filteredStudents = students.filter(s =>
    s.display_name.toLowerCase().includes(searchStudent.toLowerCase()) ||
    s.username.toLowerCase().includes(searchStudent.toLowerCase()));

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
        <div className="container mx-auto max-w-5xl space-y-6">

          {/* Title + Actions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-3">
            <Link href="/educator/classroom">
              <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-foreground">{classroom.name}</h1>
                {classroom.alias && (
                  <Badge variant="outline" className="font-mono text-xs cursor-pointer" onClick={handleCopyCode}>
                    {classroom.alias}
                    <Copy className="w-3 h-3 ml-1" />
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                {getGradeLabel(classroom.grade_type, classroom.grade_level)} • {students.length} siswa • {modules.length} modul
              </p>
              {classroom.description && (
                <p className="text-sm text-muted-foreground mt-1">{classroom.description}</p>
              )}
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={openEdit}>
                <Pencil className="w-4 h-4" />
                Edit
              </Button>
              <Button
                variant="outline" size="sm"
                className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="w-4 h-4" />
                Hapus
              </Button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <GraduationCap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{students.length}</p>
                    <p className="text-xs text-muted-foreground">Total Siswa</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{modules.length}</p>
                    <p className="text-xs text-muted-foreground">Modul Aktif</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-2 lg:col-span-1">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                    <School className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{classroom.grade_type}</p>
                    <p className="text-xs text-muted-foreground">Kelas {classroom.grade_level}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Content Tabs */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Tabs defaultValue="siswa" className="w-full">
              <TabsList className="w-full grid grid-cols-2 mb-6">
                <TabsTrigger value="siswa" className="gap-2">
                  <Users className="w-4 h-4" /> Siswa ({students.length})
                </TabsTrigger>
                <TabsTrigger value="modul" className="gap-2">
                  <BookOpen className="w-4 h-4" /> Materi ({modules.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="siswa">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <CardTitle className="text-base">Daftar Siswa</CardTitle>
                      <div className="relative flex-1 sm:w-48">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Cari siswa..." value={searchStudent}
                          onChange={(e) => setSearchStudent(e.target.value)} className="pl-9 h-9" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {filteredStudents.length === 0 ? (
                      <div className="text-center py-10 text-muted-foreground">
                        <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
                        <p>{searchStudent ? 'Siswa tidak ditemukan' : 'Belum ada siswa di kelas ini'}</p>
                        <Button variant="outline" size="sm" className="mt-3 gap-1.5" onClick={openEdit}>
                          <UserPlus className="w-4 h-4" /> Tambah Siswa
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredStudents.map((student, index) => (
                          <div key={student.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                            <span className="text-sm text-muted-foreground w-6">{index + 1}</span>
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={student.avatar_url} />
                              <AvatarFallback>{student.display_name?.[0] ?? '?'}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">{student.display_name}</p>
                              <p className="text-xs text-muted-foreground">@{student.username}</p>
                            </div>
                            <Badge variant="outline" className="text-xs shrink-0">
                              {new Date(student.joined_at).toLocaleDateString('id-ID')}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="modul">
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-foreground">Materi Kelas</h2>
                  {modules.length === 0 ? (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <BookOpen className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                        <p className="text-muted-foreground">Belum ada modul yang ditambahkan</p>
                        <Button variant="outline" size="sm" className="mt-3" onClick={openEdit}>
                          Tambah Modul
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-3">
                      {modules.map((mod, idx) => (
                        <Card key={mod.id} className="hover:border-primary/50 transition-colors">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <span className="text-primary font-bold text-lg">{idx + 1}</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <h3 className="font-semibold text-foreground">{mod.module_name}</h3>
                                  <Badge variant="secondary" className="text-xs">Urutan {mod.order}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground font-mono">{mod.module_id}</p>
                              </div>
                              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>

      {/* ══════════ Edit Dialog — 3 Tabs ══════════ */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Kelas</DialogTitle>
            <DialogDescription>Perbarui informasi, modul, dan siswa kelas ini.</DialogDescription>
          </DialogHeader>

          {/* Tab navigation */}
          <Tabs value={editTab} onValueChange={setEditTab} className="flex-1 overflow-hidden flex flex-col">
            <TabsList className="grid grid-cols-3 w-full shrink-0">
              <TabsTrigger value="info" className="gap-1.5 text-xs">
                <Info className="w-3.5 h-3.5" /> Info
              </TabsTrigger>
              <TabsTrigger value="modul" className="gap-1.5 text-xs">
                <BookOpen className="w-3.5 h-3.5" /> Modul {editModuleIds.length > 0 && `(${editModuleIds.length})`}
              </TabsTrigger>
              <TabsTrigger value="siswa" className="gap-1.5 text-xs">
                <Users className="w-3.5 h-3.5" /> Siswa {editStudentIds.length > 0 && `(${editStudentIds.length})`}
              </TabsTrigger>
            </TabsList>

            {/* Info Tab */}
            <TabsContent value="info" className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-name">Nama Kelas</Label>
                <Input id="edit-name" value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-desc">Deskripsi</Label>
                <Input id="edit-desc" value={editDescription} onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Deskripsi singkat kelas..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-alias">Alias / Rombel</Label>
                <Input id="edit-alias" value={editAlias} onChange={(e) => setEditAlias(e.target.value)}
                  placeholder="Contoh: SD A, IPA 1, ..." />
              </div>
              <div className="space-y-1.5">
                <Label>Level (Kelas)</Label>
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
            </TabsContent>

            {/* Modul Tab — read-only, backend PUT tidak support module_ids */}
            <TabsContent value="modul" className="mt-4 space-y-3">
              <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-3 text-sm text-amber-800 dark:text-amber-300">
                ⚠ Update modul via edit belum didukung oleh backend. Modul bisa diatur saat <strong>membuat kelas baru</strong>.
              </div>
              <p className="text-xs text-muted-foreground font-medium">Modul saat ini ({modules.length}):</p>
              {modules.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada modul.</p>
              ) : (
                <div className="space-y-2">
                  {modules.map((mod, idx) => (
                    <div key={mod.id} className="flex items-center gap-2 p-2 rounded bg-muted/50 text-sm">
                      <span className="text-muted-foreground w-5">{idx + 1}.</span>
                      <span className="font-medium">{mod.module_name}</span>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Siswa Tab — read-only, backend PUT tidak support student_ids */}
            <TabsContent value="siswa" className="mt-4 space-y-3">
              <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-3 text-sm text-amber-800 dark:text-amber-300">
                ⚠ Update siswa via edit belum didukung oleh backend. Siswa bisa diatur saat <strong>membuat kelas baru</strong>.
              </div>
              <p className="text-xs text-muted-foreground font-medium">Siswa saat ini ({students.length}):</p>
              {students.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada siswa.</p>
              ) : (
                <ScrollArea style={{ maxHeight: 250 }}>
                  <div className="space-y-2">
                    {students.map((s, idx) => (
                      <div key={s.id} className="flex items-center gap-2 p-2 rounded bg-muted/50 text-sm">
                        <span className="text-muted-foreground w-5">{idx + 1}.</span>
                        <span className="font-medium">{s.display_name}</span>
                        <span className="text-muted-foreground text-xs">@{s.username}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter className="shrink-0 pt-2 border-t">
            <Button variant="outline" onClick={() => setEditOpen(false)} disabled={isUpdating}>Batal</Button>
            <Button onClick={handleUpdate} disabled={isUpdating} className="gap-2">
              {isUpdating
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</>
                : 'Simpan Perubahan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ══════════ Delete Confirmation ══════════ */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kelas?</AlertDialogTitle>
            <AlertDialogDescription>
              Kelas <strong>"{classroom.name}"</strong> akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2"
            >
              {isDeleting
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Menghapus...</>
                : <><Trash2 className="w-4 h-4" /> Hapus Kelas</>}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
