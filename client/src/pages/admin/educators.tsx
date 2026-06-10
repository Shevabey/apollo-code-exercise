import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
    ArrowLeft,
    Search,
    UserPlus,
    Rocket,
    MoreVertical,
    Mail,
    Eye,
    Trash2,
    School,
    Users
} from "lucide-react";
import { motion } from "framer-motion";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    MOCK_ORG_EDUCATORS,
    MOCK_ADMIN,
} from "@/data/mock";

export default function AdminEducatorsPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState<string>("all");

    const filteredEducators = MOCK_ORG_EDUCATORS.filter(educator => {
        const matchesSearch = educator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            educator.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterStatus === "all" || educator.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    const totalActive = MOCK_ORG_EDUCATORS.filter(e => e.status === 'active').length;
    const totalInvited = MOCK_ORG_EDUCATORS.filter(e => e.status === 'invited').length;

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
                                <h1 className="text-2xl font-bold text-foreground">Daftar Guru</h1>
                                <p className="text-muted-foreground">{MOCK_ADMIN.school} • {MOCK_ORG_EDUCATORS.length} guru</p>
                            </div>
                        </div>
                        <Button size="sm" className="gap-2">
                            <UserPlus className="w-4 h-4" />
                            Undang Guru
                        </Button>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="grid grid-cols-3 gap-4"
                    >
                        <Card className="border-border">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <Users className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-foreground">{MOCK_ORG_EDUCATORS.length}</p>
                                    <p className="text-xs text-muted-foreground">Total Guru</p>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-border">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-foreground">{totalActive}</p>
                                    <p className="text-xs text-muted-foreground">Aktif</p>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-border">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-foreground">{totalInvited}</p>
                                    <p className="text-xs text-muted-foreground">Pending</p>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Search & Filter */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex flex-col sm:flex-row gap-3"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Cari nama atau email guru..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant={filterStatus === "all" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus("all")}
                            >
                                Semua
                            </Button>
                            <Button
                                variant={filterStatus === "active" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus("active")}
                                className="gap-2"
                            >
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                Aktif
                            </Button>
                            <Button
                                variant={filterStatus === "invited" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus("invited")}
                                className="gap-2"
                            >
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                Pending
                            </Button>
                        </div>
                    </motion.div>

                    {/* Educator List */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                    >
                        <Card className="border-border overflow-hidden">
                            <CardContent className="p-0">
                                {/* Table Header */}
                                <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-muted/50 border-b border-border text-sm font-medium text-muted-foreground">
                                    <div className="col-span-4">Guru</div>
                                    <div className="col-span-3">Kelas</div>
                                    <div className="col-span-2">Siswa</div>
                                    <div className="col-span-1">Status</div>
                                    <div className="col-span-2 text-right">Aksi</div>
                                </div>

                                {/* Table Body */}
                                <div className="divide-y divide-border">
                                    {filteredEducators.map((educator) => (
                                        <div
                                            key={educator.id}
                                            className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 hover:bg-muted/50 transition-colors items-center"
                                        >
                                            {/* Educator Info */}
                                            <Link href={`/admin/educators/${educator.id}`} className="col-span-1 md:col-span-4 flex items-center gap-3 cursor-pointer">
                                                <Avatar className="h-10 w-10">
                                                    <AvatarImage src={educator.avatar} />
                                                    <AvatarFallback>{educator.name[0]}</AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0">
                                                    <p className="font-medium text-foreground truncate hover:text-primary transition-colors">{educator.name}</p>
                                                    <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                                                        <Mail className="w-3 h-3" />
                                                        {educator.email}
                                                    </p>
                                                </div>
                                            </Link>

                                            {/* Classes */}
                                            <div className="col-span-1 md:col-span-3">
                                                <div className="flex items-center gap-2">
                                                    <School className="w-4 h-4 text-muted-foreground" />
                                                    <span className="font-medium text-foreground">{educator.classCount}</span>
                                                    <span className="text-muted-foreground text-sm">kelas</span>
                                                </div>
                                            </div>

                                            {/* Students */}
                                            <div className="col-span-1 md:col-span-2">
                                                <div className="flex items-center gap-2">
                                                    <Users className="w-4 h-4 text-muted-foreground" />
                                                    <span className="font-medium text-foreground">{educator.studentCount}</span>
                                                    <span className="text-muted-foreground text-sm">siswa</span>
                                                </div>
                                            </div>

                                            {/* Status */}
                                            <div className="col-span-1 md:col-span-1">
                                                <span className={`w-2.5 h-2.5 rounded-full inline-block ${educator.status === 'active' ? 'bg-emerald-500' : educator.status === 'invited' ? 'bg-amber-500' : 'bg-slate-400'
                                                    }`} />
                                            </div>

                                            {/* Actions */}
                                            <div className="col-span-1 md:col-span-2 flex justify-end gap-2">
                                                <Link href={`/admin/educators/${educator.id}`}>
                                                    <Button variant="ghost" size="icon">
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                </Link>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem>
                                                            <Eye className="w-4 h-4 mr-2" />
                                                            Lihat Profil
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem>
                                                            <Mail className="w-4 h-4 mr-2" />
                                                            Kirim Email
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="text-destructive">
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Hapus
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Empty State */}
                                {filteredEducators.length === 0 && (
                                    <div className="p-8 text-center text-muted-foreground">
                                        <p>Tidak ada guru ditemukan.</p>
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
