import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    ArrowLeft,
    Rocket,
    Download,
    FileSpreadsheet,
    BarChart3,
    TrendingUp,
    Users,
    GraduationCap,
    Clock,
    Target,
    AlertTriangle,
    Calendar
} from "lucide-react";
import { motion } from "framer-motion";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    MOCK_CLASSROOMS,
    MOCK_ADMIN,
    MOCK_ORG_STUDENTS,
} from "@/data/mock";
import { useToast } from "@/hooks/use-toast";

export default function AdminReportsPage() {
    const { toast } = useToast();
    const [period, setPeriod] = useState("this-month");
    const [selectedClass, setSelectedClass] = useState("all");

    const activeStudents = MOCK_ORG_STUDENTS.filter(s => s.status === 'active').length;
    const idleStudents = MOCK_ORG_STUDENTS.filter(s => s.status === 'idle').length;
    const newStudents = MOCK_ORG_STUDENTS.filter(s => s.status === 'new').length;
    const totalStudents = MOCK_ORG_STUDENTS.length;
    const activePercent = Math.round((activeStudents / totalStudents) * 100);

    // Mock stats
    const stats = {
        totalLogins: 1247,
        avgSessionTime: 32,
        challengesCompleted: 3842,
        avgCompletionRate: 68,
        hintsUsed: 892,
        studentsNeedingHelp: 5,
    };

    const handleExport = (type: string) => {
        toast({
            title: "Export Dimulai",
            description: `Mengexport data ${type}...`,
        });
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
                <div className="container mx-auto max-w-5xl space-y-6">

                    {/* Title + Filters */}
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
                                <h1 className="text-2xl font-bold text-foreground">Laporan & Analitik</h1>
                                <p className="text-muted-foreground">{MOCK_ADMIN.school}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Select value={period} onValueChange={setPeriod}>
                                <SelectTrigger className="w-[140px]">
                                    <Calendar className="w-4 h-4 mr-2" />
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="today">Hari Ini</SelectItem>
                                    <SelectItem value="this-week">Minggu Ini</SelectItem>
                                    <SelectItem value="this-month">Bulan Ini</SelectItem>
                                    <SelectItem value="all-time">Semua Waktu</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={selectedClass} onValueChange={setSelectedClass}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Kelas</SelectItem>
                                    {MOCK_CLASSROOMS.map(c => (
                                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </motion.div>

                    {/* Key Metrics */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
                    >
                        <Card className="border-border">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <Users className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-foreground">{stats.totalLogins}</p>
                                        <p className="text-xs text-muted-foreground">Total Login</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-border">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <Clock className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-foreground">{stats.avgSessionTime}m</p>
                                        <p className="text-xs text-muted-foreground">Rata-rata Sesi</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-border">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                                        <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-foreground">{stats.challengesCompleted}</p>
                                        <p className="text-xs text-muted-foreground">Challenge Selesai</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-border">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                                        <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.avgCompletionRate}%</p>
                                        <p className="text-xs text-muted-foreground">Completion Rate</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Student Status & Alerts */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="grid md:grid-cols-2 gap-4"
                    >
                        {/* Student Status Breakdown */}
                        <Card className="border-border">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4 text-primary" />
                                    Status Siswa
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-emerald-500" />
                                            <span className="text-sm text-foreground">Aktif</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-foreground">{activeStudents}</span>
                                            <span className="text-xs text-muted-foreground">({activePercent}%)</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-muted rounded-full h-2">
                                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${activePercent}%` }} />
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                            <span className="text-muted-foreground">Idle</span>
                                        </div>
                                        <span className="font-medium">{idleStudents}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                                            <span className="text-muted-foreground">Baru</span>
                                        </div>
                                        <span className="font-medium">{newStudents}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Needs Attention */}
                        <Card className="border-border border-amber-200 dark:border-amber-800">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                                    Perlu Perhatian
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-sm">
                                        <p className="font-medium text-foreground">5 siswa kesulitan</p>
                                        <p className="text-muted-foreground text-xs">Stuck &gt; 5 menit pada challenge</p>
                                    </div>
                                    <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-sm">
                                        <p className="font-medium text-foreground">{idleStudents} siswa tidak aktif</p>
                                        <p className="text-muted-foreground text-xs">&gt; 7 hari tidak login</p>
                                    </div>
                                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-sm">
                                        <p className="font-medium text-foreground">{newStudents} siswa baru</p>
                                        <p className="text-muted-foreground text-xs">Belum pernah login</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Export Options */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                    >
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Download className="w-4 h-4 text-primary" />
                                    Export Laporan
                                </CardTitle>
                                <CardDescription>Download data dalam format CSV atau Excel</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    <Button
                                        variant="outline"
                                        className="h-auto py-4 flex-col gap-2"
                                        onClick={() => handleExport("students")}
                                    >
                                        <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                                        <span className="text-sm font-medium">Daftar Siswa</span>
                                        <span className="text-xs text-muted-foreground">CSV</span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="h-auto py-4 flex-col gap-2"
                                        onClick={() => handleExport("progress")}
                                    >
                                        <BarChart3 className="w-6 h-6 text-blue-600" />
                                        <span className="text-sm font-medium">Progress Siswa</span>
                                        <span className="text-xs text-muted-foreground">CSV</span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="h-auto py-4 flex-col gap-2"
                                        onClick={() => handleExport("activity")}
                                    >
                                        <Clock className="w-6 h-6 text-purple-600" />
                                        <span className="text-sm font-medium">Activity Log</span>
                                        <span className="text-xs text-muted-foreground">CSV</span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="h-auto py-4 flex-col gap-2"
                                        onClick={() => handleExport("summary")}
                                    >
                                        <TrendingUp className="w-6 h-6 text-amber-600" />
                                        <span className="text-sm font-medium">Ringkasan</span>
                                        <span className="text-xs text-muted-foreground">PDF</span>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                </div>
            </main>
        </div>
    );
}
