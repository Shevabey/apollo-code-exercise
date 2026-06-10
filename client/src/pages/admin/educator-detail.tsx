import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    ArrowLeft,
    Rocket,
    Mail,
    School,
    Users,
    Calendar,
    Clock,
    Edit,
    Trash2,
    Send
} from "lucide-react";
import { motion } from "framer-motion";
import {
    MOCK_ORG_EDUCATORS,
    MOCK_CLASSROOMS,
    getLevelLabel,
} from "@/data/mock";

export default function AdminEducatorDetailPage() {
    const params = useParams<{ id: string }>();
    const educator = MOCK_ORG_EDUCATORS.find(e => e.id === params.id);

    if (!educator) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-foreground mb-2">Guru tidak ditemukan</h1>
                    <Link href="/admin/educators">
                        <Button variant="outline">Kembali ke Daftar Guru</Button>
                    </Link>
                </div>
            </div>
        );
    }

    // Mock classes for this educator
    const educatorClasses = MOCK_CLASSROOMS.slice(0, educator.classCount);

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
                <div className="container mx-auto max-w-4xl space-y-6">

                    {/* Back + Title */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-3"
                    >
                        <Link href="/admin/educators">
                            <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Detail Guru</h1>
                            <p className="text-muted-foreground">Informasi lengkap educator</p>
                        </div>
                    </motion.div>

                    {/* Profile Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                    >
                        <Card className="border-border">
                            <CardContent className="p-6">
                                <div className="flex flex-col md:flex-row gap-6">
                                    {/* Avatar and Basic Info */}
                                    <div className="flex flex-col items-center md:items-start gap-4">
                                        <Avatar className="w-24 h-24">
                                            <AvatarImage src={educator.avatar} />
                                            <AvatarFallback className="text-2xl">{educator.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <Badge variant={educator.status === 'active' ? 'default' : 'secondary'} className="gap-1.5">
                                            <span className={`w-2 h-2 rounded-full ${educator.status === 'active' ? 'bg-emerald-500' :
                                                educator.status === 'invited' ? 'bg-amber-500' : 'bg-slate-400'
                                                }`} />
                                            {educator.status === 'active' ? 'Aktif' :
                                                educator.status === 'invited' ? 'Pending' : 'Inactive'}
                                        </Badge>
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1 space-y-4">
                                        <div>
                                            <h2 className="text-xl font-bold text-foreground">{educator.name}</h2>
                                            <p className="text-muted-foreground flex items-center gap-2 mt-1">
                                                <Mail className="w-4 h-4" />
                                                {educator.email}
                                            </p>
                                        </div>

                                        {/* Stats Grid */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="p-3 rounded-lg bg-muted/50">
                                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                    <School className="w-4 h-4" />
                                                    <span className="text-xs">Kelas</span>
                                                </div>
                                                <p className="text-lg font-bold text-foreground">{educator.classCount}</p>
                                            </div>
                                            <div className="p-3 rounded-lg bg-muted/50">
                                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                    <Users className="w-4 h-4" />
                                                    <span className="text-xs">Siswa</span>
                                                </div>
                                                <p className="text-lg font-bold text-foreground">{educator.studentCount}</p>
                                            </div>
                                            <div className="p-3 rounded-lg bg-muted/50">
                                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                    <Calendar className="w-4 h-4" />
                                                    <span className="text-xs">Bergabung</span>
                                                </div>
                                                <p className="text-sm font-medium text-foreground">
                                                    {new Date(educator.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>
                                            <div className="p-3 rounded-lg bg-muted/50">
                                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="text-xs">Terakhir Aktif</span>
                                                </div>
                                                <p className="text-sm font-medium text-foreground">
                                                    {educator.lastActive
                                                        ? new Date(educator.lastActive).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                                                        : '-'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            <Button variant="outline" size="sm" className="gap-2">
                                                <Mail className="w-4 h-4" />
                                                Kirim Email
                                            </Button>
                                            <Button variant="outline" size="sm" className="gap-2">
                                                <Edit className="w-4 h-4" />
                                                Edit
                                            </Button>
                                            {educator.status === 'invited' && (
                                                <Button variant="outline" size="sm" className="gap-2">
                                                    <Send className="w-4 h-4" />
                                                    Kirim Ulang Undangan
                                                </Button>
                                            )}
                                            <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive">
                                                <Trash2 className="w-4 h-4" />
                                                Hapus
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Classes */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <School className="w-5 h-5 text-primary" />
                                    Kelas yang Diampu
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {educatorClasses.length > 0 ? (
                                    <div className="space-y-3">
                                        {educatorClasses.map((classroom) => (
                                            <div
                                                key={classroom.id}
                                                className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                                        <School className="w-6 h-6 text-primary" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-foreground">{classroom.name}</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {getLevelLabel(classroom.level)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Users className="w-4 h-4 text-muted-foreground" />
                                                        <span className="font-medium text-foreground">{classroom.studentCount}</span>
                                                        <span className="text-muted-foreground">siswa</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <School className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p>Belum ada kelas yang diampu</p>
                                        <Button variant="outline" size="sm" className="mt-4">
                                            Assign Kelas
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>

                </div>
            </main>
        </div>
    );
}
