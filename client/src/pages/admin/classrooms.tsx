import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import {
    ArrowLeft,
    Rocket,
    Plus,
    Search,
    Users,
    FolderOpen,
    GripVertical,
    MoreHorizontal,
    Edit,
    Trash2,
    Layers,
    GraduationCap,
    ChevronRight,
    Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { getJenjangLabel, getJenjangColor, type Grouping } from "@/data/mock";
import { listClassrooms, type ApiClassroom } from "@/lib/admin-api";
import {
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    useDraggable,
    useDroppable,
    closestCenter,
} from "@dnd-kit/core";

// ─── UI Classroom shape (local, adds groupingId) ──────────────────
interface UiClassroom extends ApiClassroom {
    groupingId?: string;
}

// Map ApiClassroom grade info to level number used by getJenjangLabel/Color
function gradeToLevel(c: ApiClassroom): number {
    if (c.grade_type === 'SD') return c.grade_level;
    if (c.grade_type === 'SMP') return c.grade_level + 6;
    return c.grade_level + 9; // SMA
}


// ─── Draggable Classroom Card ────────────────────────────────────
const DraggableClassroom = ({ classroom }: {
    classroom: UiClassroom;
}) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: classroom.id,
        data: classroom,
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    const level = gradeToLevel(classroom);
    const jenjangClasses = getJenjangColor(level);
    const studentCount = classroom.students?.length ?? 0;

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`p-4 bg-card border border-border rounded-lg transition-shadow ${isDragging ? 'opacity-50 shadow-lg' : 'hover:shadow-md'}`}
        >
            <div className="flex items-center gap-3">
                <button {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing touch-none text-muted-foreground hover:text-foreground transition-colors">
                    <GripVertical className="h-5 w-5" />
                </button>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <h4 className="font-medium text-foreground truncate">{classroom.name}</h4>
                        <Badge variant="outline" className={`text-xs shrink-0 ${jenjangClasses}`}>
                            {classroom.grade_type}
                        </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {studentCount} siswa
                        </span>
                        {classroom.alias && <span className="truncate">{classroom.alias}</span>}
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {classroom.alias && (
                        <code className="font-mono text-xs bg-muted px-2 py-1 rounded hidden sm:block">{classroom.alias}</code>
                    )}
                    <Link href={`/admin/classrooms/${classroom.id}`}>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

// ─── Droppable Grouping Container ────────────────────────────────
const DroppableGrouping = ({ groupingId, children }: {
    groupingId: string;
    children: React.ReactNode;
}) => {
    const { setNodeRef, isOver } = useDroppable({
        id: groupingId,
    });

    return (
        <div
            ref={setNodeRef}
            className={`p-4 rounded-xl border-2 border-dashed transition-all min-h-[120px] ${isOver
                ? 'border-primary bg-primary/5 shadow-inner'
                : 'border-border/60 hover:border-border'
                }`}
        >
            {children}
        </div>
    );
};

// ─── Main Page ───────────────────────────────────────────────────
export default function AdminClassroomsPage() {
    const [classrooms, setClassrooms] = useState<UiClassroom[]>([]);
    const [groupings, setGroupings] = useState<Grouping[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Dialog states
    const [isAddGroupingOpen, setIsAddGroupingOpen] = useState(false);
    const [newGroupingName, setNewGroupingName] = useState("");
    const [newGroupingDesc, setNewGroupingDesc] = useState("");

    const [editingGrouping, setEditingGrouping] = useState<Grouping | null>(null);
    const [editGroupingName, setEditGroupingName] = useState("");
    const [deletingGrouping, setDeletingGrouping] = useState<Grouping | null>(null);

    // ── Load classrooms from API ──
    useEffect(() => {
        const load = async () => {
            setIsLoading(true);
            try {
                const res = await listClassrooms({ page: 1, page_size: 100 });
                setClassrooms(res.classrooms.map(c => ({ ...c, groupingId: undefined })));
            } catch {
                // silently fail — show empty state
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, []);

    // ── Computed ──
    const getClassroomsForGrouping = (groupingId: string) =>
        classrooms.filter(c => c.groupingId === groupingId && matchesSearch(c));

    const ungroupedClassrooms = classrooms.filter(c => !c.groupingId && matchesSearch(c));

    function matchesSearch(c: UiClassroom): boolean {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return c.name.toLowerCase().includes(q) ||
            (c.alias ?? '').toLowerCase().includes(q);
    }

    const totalStudents = classrooms.reduce((acc: number, c: UiClassroom) => acc + (c.students?.length ?? 0), 0);
    const activeGroup = classrooms.find((c: UiClassroom) => c.id === activeId);

    // ── Drag & Drop Handlers ──
    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const classroomId = active.id as string;
        const targetGroupingId = over.id as string;

        setClassrooms(prev => prev.map(c => {
            if (c.id === classroomId) {
                return { ...c, groupingId: targetGroupingId === 'ungrouped' ? undefined : targetGroupingId };
            }
            return c;
        }));

        const classroom = classrooms.find(c => c.id === classroomId);
        const targetGrouping = groupings.find(g => g.id === targetGroupingId);

        toast({
            title: 'Kelas Dipindahkan',
            description: targetGrouping
                ? `${classroom?.name} dipindahkan ke ${targetGrouping.name}`
                : `${classroom?.name} dikeluarkan dari grup`,
        });
    };

    // ── Grouping CRUD ──
    const handleAddGrouping = () => {
        if (!newGroupingName.trim()) {
            toast({ title: 'Error', description: 'Masukkan nama grup', variant: 'destructive' });
            return;
        }
        const newGrouping: Grouping = {
            id: `grp-${Date.now()}`,
            name: newGroupingName.trim(),
            description: newGroupingDesc.trim() || undefined,
        };
        setGroupings(prev => [...prev, newGrouping]);
        toast({ title: 'Grup Dibuat', description: `"${newGrouping.name}" berhasil ditambahkan` });
        setIsAddGroupingOpen(false);
        setNewGroupingName("");
        setNewGroupingDesc("");
    };

    const handleEditGrouping = (g: Grouping) => {
        setEditingGrouping(g);
        setEditGroupingName(g.name);
    };

    const handleSaveEditGrouping = () => {
        if (!editGroupingName.trim()) {
            toast({ title: 'Error', description: 'Masukkan nama grup', variant: 'destructive' });
            return;
        }
        setGroupings(prev => prev.map(g =>
            g.id === editingGrouping?.id ? { ...g, name: editGroupingName.trim() } : g
        ));
        toast({ title: 'Grup Diperbarui' });
        setEditingGrouping(null);
    };

    const handleDeleteGrouping = () => {
        if (!deletingGrouping) return;
        // Ungroup classrooms from this grouping
        setClassrooms(prev => prev.map(c =>
            c.groupingId === deletingGrouping.id ? { ...c, groupingId: undefined } : c
        ));
        setGroupings(prev => prev.filter(g => g.id !== deletingGrouping.id));
        toast({ title: 'Grup Dihapus', description: `"${deletingGrouping.name}" telah dihapus` });
        setDeletingGrouping(null);
    };

    // ── Grouping color helper ──
    const getGroupingColor = (g: Grouping) => {
        if (g.jenjang === 'sd') return 'text-emerald-400';
        if (g.jenjang === 'smp') return 'text-blue-400';
        if (g.jenjang === 'sma') return 'text-purple-400';
        return 'text-muted-foreground';
    };

    return (
        <DndContext
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="min-h-screen bg-background">
                {/* Header */}
                <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
                    <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                                <Rocket className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <span className="font-bold text-foreground">Apollo <span className="text-primary">Junior</span></span>
                            <Badge variant="destructive">Admin</Badge>
                        </div>
                        <div className="flex items-center gap-1">
                            <ThemeToggle />
                            <UserMenu />
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="pt-20 pb-8 px-4">
                    <div className="container mx-auto max-w-6xl space-y-6">

                        {/* Title + Actions */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                        >
                            <div className="flex items-start gap-3">
                                <Link href="/admin/dashboard">
                                    <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
                                        <ArrowLeft className="w-5 h-5" />
                                    </Button>
                                </Link>
                                <div>
                                    <h1 className="text-2xl font-bold text-foreground">Daftar Kelas</h1>
                                    <p className="text-muted-foreground text-sm">Apollo Junior • Seret kelas untuk mengatur grup</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => setIsAddGroupingOpen(true)}>
                                    <FolderOpen className="w-4 h-4 mr-2" />
                                    Grup Baru
                                </Button>
                                <Button size="sm">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Tambah Kelas
                                </Button>
                            </div>
                        </motion.div>

                        {/* Stats */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.05 }}
                            className="grid grid-cols-2 md:grid-cols-4 gap-3"
                        >
                            <Card className="p-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                    <Layers className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-foreground">{groupings.length}</p>
                                    <p className="text-xs text-muted-foreground">Grup</p>
                                </div>
                            </Card>
                            <Card className="p-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                                    <GraduationCap className="h-5 w-5 text-emerald-500" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-foreground">{classrooms.length}</p>
                                    <p className="text-xs text-muted-foreground">Kelas</p>
                                </div>
                            </Card>
                            <Card className="p-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                                    <Users className="h-5 w-5 text-blue-500" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-foreground">{totalStudents}</p>
                                    <p className="text-xs text-muted-foreground">Siswa</p>
                                </div>
                            </Card>
                            <Card className="p-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
                                    <FolderOpen className="h-5 w-5 text-orange-500" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-foreground">{ungroupedClassrooms.length}</p>
                                    <p className="text-xs text-muted-foreground">Tanpa Grup</p>
                                </div>
                            </Card>
                        </motion.div>

                        {/* Search */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Cari kelas, guru, atau kode..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </motion.div>

                        {/* Drag & Drop Grid */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 }}
                            className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
                        >
                            {/* Ungrouped */}
                            <div>
                                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                    Tanpa Grup
                                    <Badge variant="secondary">{ungroupedClassrooms.length}</Badge>
                                </h3>
                                <DroppableGrouping groupingId="ungrouped">
                                    <div className="space-y-3">
                                        {ungroupedClassrooms.length === 0 ? (
                                            <p className="text-sm text-muted-foreground text-center py-8">
                                                Seret kelas ke sini untuk mengeluarkan dari grup
                                            </p>
                                        ) : (
                                            ungroupedClassrooms.map(c => (
                                                <DraggableClassroom
                                                    key={c.id}
                                                    classroom={c}
                                                />
                                            ))
                                        )}
                                    </div>
                                </DroppableGrouping>
                            </div>

                            {/* Groupings */}
                            {groupings.map(grouping => {
                                const groupClassrooms = getClassroomsForGrouping(grouping.id);
                                const groupStudentCount = groupClassrooms.reduce((acc: number, c: UiClassroom) => acc + (c.students?.length ?? 0), 0);
                                return (
                                    <div key={grouping.id}>
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                                <FolderOpen className={`h-4 w-4 ${getGroupingColor(grouping)}`} />
                                                {grouping.name}
                                                <Badge variant="secondary">{groupClassrooms.length}</Badge>
                                            </h3>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleEditGrouping(grouping)}>
                                                        <Edit className="h-4 w-4 mr-2" /> Rename
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => setDeletingGrouping(grouping)}
                                                        className="text-red-500"
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-2" /> Hapus
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                        {grouping.description && (
                                            <p className="text-xs text-muted-foreground mb-2">{grouping.description} • {groupStudentCount} siswa</p>
                                        )}
                                        <DroppableGrouping groupingId={grouping.id}>
                                            <div className="space-y-3">
                                                {groupClassrooms.length === 0 ? (
                                                    <p className="text-sm text-muted-foreground text-center py-8">
                                                        Seret kelas ke sini
                                                    </p>
                                                ) : (
                                                    groupClassrooms.map(c => (
                                                        <DraggableClassroom
                                                            key={c.id}
                                                            classroom={c}
                                                        />
                                                    ))
                                                )}
                                            </div>
                                        </DroppableGrouping>
                                    </div>
                                );
                            })}
                        </motion.div>

                        {/* Drag Overlay */}
                        <DragOverlay>
                            {activeGroup && (
                                <div className="p-4 bg-card border border-border rounded-lg shadow-2xl opacity-90">
                                    <div className="flex items-center gap-3">
                                        <GripVertical className="h-5 w-5 text-muted-foreground" />
                                        <div>
                                            <h4 className="font-medium text-foreground">{activeGroup.name}</h4>
                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Users className="h-3 w-3" />
                                                <span>{activeGroup.students?.length ?? 0} siswa</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </DragOverlay>
                    </div>
                </main>
            </div>

            {/* ─── Add Grouping Dialog ─── */}
            <Dialog open={isAddGroupingOpen} onOpenChange={setIsAddGroupingOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Buat Grup Baru</DialogTitle>
                        <DialogDescription>Buat kategori untuk mengorganisir kelas-kelas.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nama Grup</Label>
                            <Input
                                placeholder="Contoh: SMA IPA, SD Kelas 1-2, Akselerasi"
                                value={newGroupingName}
                                onChange={(e) => setNewGroupingName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Deskripsi (Opsional)</Label>
                            <Input
                                placeholder="Deskripsi singkat grup ini"
                                value={newGroupingDesc}
                                onChange={(e) => setNewGroupingDesc(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setIsAddGroupingOpen(false); setNewGroupingName(""); setNewGroupingDesc(""); }}>
                            Batal
                        </Button>
                        <Button onClick={handleAddGrouping}>Buat Grup</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ─── Edit Grouping Dialog ─── */}
            <Dialog open={!!editingGrouping} onOpenChange={(open) => !open && setEditingGrouping(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Rename Grup</DialogTitle>
                        <DialogDescription>Ubah nama grup.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nama Grup</Label>
                            <Input
                                value={editGroupingName}
                                onChange={(e) => setEditGroupingName(e.target.value)}
                                placeholder="Masukkan nama grup"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingGrouping(null)}>Batal</Button>
                        <Button onClick={handleSaveEditGrouping}>Simpan</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ─── Delete Grouping Confirmation ─── */}
            <AlertDialog open={!!deletingGrouping} onOpenChange={(open) => !open && setDeletingGrouping(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Grup?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah yakin ingin menghapus "{deletingGrouping?.name}"? Semua kelas di dalam grup ini akan dipindahkan ke "Tanpa Grup".
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteGrouping} className="bg-red-600 hover:bg-red-700">
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </DndContext>
    );
}
