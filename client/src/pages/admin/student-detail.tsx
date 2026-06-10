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
    Key,
    Printer,
    Edit,
    Clock,
    LogIn,
    LogOut,
    Play,
    CheckCircle,
    XCircle,
    Lightbulb,
    AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";
import {
    getStudentById,
    getActivityLogsForStudent,
    getPictureById,
    type ActivityEventType
} from "@/data/mock";

const eventIcons: Record<ActivityEventType, React.ReactNode> = {
    login: <LogIn className="w-4 h-4 text-green-500" />,
    logout: <LogOut className="w-4 h-4 text-gray-500" />,
    challenge_start: <Play className="w-4 h-4 text-blue-500" />,
    challenge_complete: <CheckCircle className="w-4 h-4 text-green-500" />,
    challenge_fail: <XCircle className="w-4 h-4 text-red-500" />,
    hint_used: <Lightbulb className="w-4 h-4 text-amber-500" />,
    stuck: <AlertTriangle className="w-4 h-4 text-orange-500" />,
};

const eventLabels: Record<ActivityEventType, string> = {
    login: 'Login',
    logout: 'Logout',
    challenge_start: 'Mulai Challenge',
    challenge_complete: 'Selesai',
    challenge_fail: 'Gagal',
    hint_used: 'Gunakan Hint',
    stuck: 'Stuck',
};

export default function AdminStudentDetailPage() {
    const params = useParams<{ id: string }>();
    const student = getStudentById(params.id || '1');
    const activityLogs = getActivityLogsForStudent(params.id || '1');

    if (!student) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p className="text-muted-foreground">Siswa tidak ditemukan</p>
            </div>
        );
    }

    const renderPicturePassword = (pictures: string[]) => {
        return (
            <div className="flex gap-2">
                {pictures.map((picId, idx) => {
                    const pic = getPictureById(picId);
                    return (
                        <div
                            key={idx}
                            className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-2xl border border-border"
                            title={pic?.name}
                        >
                            {pic?.emoji || '❓'}
                        </div>
                    );
                })}
            </div>
        );
    };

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

            {/* Main Content */}
            <main className="pt-24 pb-8 px-4">
                <div className="container mx-auto max-w-4xl">
                    {/* Student Info Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Card className="bg-card border-border mb-6">
                            <CardContent className="p-6">
                                <div className="flex flex-col md:flex-row gap-6">
                                    {/* Back + Avatar & Basic Info */}
                                    <div className="flex items-start gap-4">
                                        <Link href="/admin/students">
                                            <Button variant="ghost" size="icon" className="shrink-0" data-testid="button-back">
                                                <ArrowLeft className="w-5 h-5" />
                                            </Button>
                                        </Link>
                                        <Avatar className="w-20 h-20">
                                            <AvatarImage src={student.avatar} />
                                            <AvatarFallback className="text-2xl">{student.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h1 className="text-xl font-bold text-foreground">{student.name}</h1>
                                            <p className="text-muted-foreground">{student.className}</p>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <Badge variant="outline">NISN: {student.nisn}</Badge>
                                                <Badge variant="outline">Kode: {student.studentCode}</Badge>
                                                <Badge variant={
                                                    student.status === 'active' ? 'default' :
                                                        student.status === 'new' ? 'secondary' : 'outline'
                                                } className="gap-1.5">
                                                    <span className={`w-2 h-2 rounded-full ${student.status === 'active' ? 'bg-emerald-500' :
                                                            student.status === 'new' ? 'bg-slate-400' : 'bg-amber-500'
                                                        }`} />
                                                    {student.status === 'active' ? 'Aktif' :
                                                        student.status === 'new' ? 'Baru' : 'Idle'}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex-1 flex flex-wrap gap-2 md:justify-end">
                                        <Button variant="outline" size="sm" className="gap-2">
                                            <Edit className="w-4 h-4" />
                                            Edit
                                        </Button>
                                        <Button variant="outline" size="sm" className="gap-2">
                                            <Key className="w-4 h-4" />
                                            Reset Password
                                        </Button>
                                        <Button variant="outline" size="sm" className="gap-2">
                                            <Printer className="w-4 h-4" />
                                            Cetak Kartu
                                        </Button>
                                    </div>
                                </div>

                                {/* Picture Password Preview */}
                                <div className="mt-6 pt-6 border-t border-border">
                                    <h3 className="font-medium text-foreground mb-3">Password Gambar</h3>
                                    {renderPicturePassword(student.picturePassword)}
                                </div>

                                {/* Stats */}
                                <div className="mt-6 pt-6 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-3 rounded-lg bg-muted">
                                        <div className="text-2xl font-bold text-foreground">12</div>
                                        <div className="text-xs text-muted-foreground">Challenge Selesai</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-muted">
                                        <div className="text-2xl font-bold text-foreground">32</div>
                                        <div className="text-xs text-muted-foreground">Total Bintang</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-muted">
                                        <div className="text-2xl font-bold text-foreground">2h 15m</div>
                                        <div className="text-xs text-muted-foreground">Total Waktu</div>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-muted">
                                        <div className="text-2xl font-bold text-foreground">5</div>
                                        <div className="text-xs text-muted-foreground">Hari Streak</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Activity Log */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-foreground">
                                    <Clock className="w-5 h-5 text-primary" />
                                    Activity Log
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {activityLogs.map((log) => (
                                        <div
                                            key={log.id}
                                            className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border"
                                        >
                                            <div className="mt-0.5">
                                                {eventIcons[log.eventType]}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <Badge variant="outline" className="text-xs">
                                                        {eventLabels[log.eventType]}
                                                    </Badge>
                                                    {log.metadata?.challengeName && (
                                                        <span className="text-sm text-foreground font-medium">
                                                            {log.metadata.challengeName}
                                                        </span>
                                                    )}
                                                    {log.metadata?.stars !== undefined && (
                                                        <span className="text-sm">
                                                            {'⭐'.repeat(log.metadata.stars)}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-1">{log.details}</p>
                                                {log.metadata?.duration && (
                                                    <p className="text-xs text-muted-foreground">Durasi: {log.metadata.duration}</p>
                                                )}
                                            </div>
                                            <div className="text-xs text-muted-foreground whitespace-nowrap">
                                                {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {activityLogs.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">
                                        Belum ada aktivitas tercatat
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
