import { useState, useEffect } from "react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    ArrowLeft,
    Rocket,
    Users,
    BookOpen,
    GraduationCap,
    Loader2,
    AlertCircle,
    Hash,
} from "lucide-react";
import { motion } from "framer-motion";
import { getClassroom, type ApiClassroom } from "@/lib/admin-api";

export default function AdminClassroomDetailPage() {
    const params = useParams<{ id: string }>();
    const [classroom, setClassroom] = useState<ApiClassroom | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            if (!params.id) return;
            setIsLoading(true);
            setError(null);
            try {
                const data = await getClassroom(params.id);
                setClassroom(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Gagal memuat data kelas.');
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, [params.id]);

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-md">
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

            {/* Main */}
            <main className="pt-24 pb-8 px-4">
                <div className="container mx-auto max-w-4xl space-y-6">

                    {/* Back + Title */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="flex items-center gap-3">
                            <Link href="/admin/classrooms">
                                <Button variant="ghost" size="icon" className="shrink-0">
                                    <ArrowLeft className="w-5 h-5" />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">
                                    {isLoading ? 'Memuat...' : (classroom?.name ?? 'Detail Kelas')}
                                </h1>
                                {classroom && (
                                    <p className="text-sm text-muted-foreground">
                                        {classroom.grade_type} • Level {classroom.grade_level}
                                        {classroom.alias && <> • <code className="font-mono text-xs bg-muted px-1 rounded">{classroom.alias}</code></>}
                                    </p>
                                )}
                            </div>
                        </div>
                    </motion.div>

                    {/* Loading */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <Card className="border-destructive/50 bg-destructive/5">
                            <CardContent className="pt-6 flex items-center gap-3 text-destructive">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <p>{error}</p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Content */}
                    {!isLoading && !error && classroom && (
                        <>
                            {/* Stats */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.05 }}
                                className="grid grid-cols-3 gap-4"
                            >
                                <Card className="p-4 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                        <GraduationCap className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-foreground">{classroom.grade_type}</p>
                                        <p className="text-xs text-muted-foreground">Jenjang</p>
                                    </div>
                                </Card>
                                <Card className="p-4 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                                        <Users className="h-5 w-5 text-emerald-500" />
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-foreground">{classroom.students?.length ?? 0}</p>
                                        <p className="text-xs text-muted-foreground">Siswa</p>
                                    </div>
                                </Card>
                                <Card className="p-4 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                                        <BookOpen className="h-5 w-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-foreground">{classroom.modules?.length ?? 0}</p>
                                        <p className="text-xs text-muted-foreground">Modul</p>
                                    </div>
                                </Card>
                            </motion.div>

                            {/* Description */}
                            {classroom.description && (
                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                                    <Card>
                                        <CardContent className="pt-6">
                                            <p className="text-sm text-muted-foreground">{classroom.description}</p>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )}

                            {/* Students List */}
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-foreground">
                                            <Users className="w-5 h-5 text-primary" />
                                            Daftar Siswa
                                            <Badge variant="secondary">{classroom.students?.length ?? 0}</Badge>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {(!classroom.students || classroom.students.length === 0) ? (
                                            <p className="text-sm text-muted-foreground text-center py-8">
                                                Belum ada siswa di kelas ini
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {classroom.students.map((s) => (
                                                    <Link key={s.id} href={`/admin/students/${s.user_id}`}>
                                                        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border hover:bg-muted transition-colors cursor-pointer">
                                                            <Avatar className="w-9 h-9">
                                                                <AvatarFallback className="text-sm font-medium">
                                                                    {(s.display_name || s.username)?.[0]?.toUpperCase()}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="font-medium text-sm text-foreground truncate">{s.display_name || s.username}</p>
                                                                <p className="text-xs text-muted-foreground truncate">{s.username}</p>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">
                                                                {new Date(s.joined_at).toLocaleDateString('id-ID')}
                                                            </p>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </motion.div>

                            {/* Modules List */}
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-foreground">
                                            <BookOpen className="w-5 h-5 text-primary" />
                                            Modul Aktif
                                            <Badge variant="secondary">{classroom.modules?.length ?? 0}</Badge>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {(!classroom.modules || classroom.modules.length === 0) ? (
                                            <p className="text-sm text-muted-foreground text-center py-8">
                                                Belum ada modul di kelas ini
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {classroom.modules.map((m) => (
                                                    <div key={m.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                                                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                                            <Hash className="w-4 h-4 text-primary" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-medium text-sm text-foreground truncate">{m.module_name}</p>
                                                        </div>
                                                        <Badge variant="outline" className="text-xs">Urutan {m.order}</Badge>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
