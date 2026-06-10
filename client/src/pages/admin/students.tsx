import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
    ArrowLeft,
    Search,
    UserPlus,
    Download,
    Upload,
    Rocket,
    MoreVertical,
    Eye,
    Trash2,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { listUsers, type ApiUser } from "@/lib/admin-api";

export default function AdminStudentsPage() {
    const [students, setStudents] = useState<ApiUser[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const load = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const res = await listUsers({ page: 1, page_size: 20 });
                setStudents(res.users ?? []);
                setTotalCount(res.total_count ?? 0);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Gagal memuat data siswa.');
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, []);

    const filteredStudents = students.filter(s =>
        s.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.username.includes(searchQuery)
    );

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
                <div className="container mx-auto max-w-5xl">
                    {/* Title + Actions */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                        <div className="flex items-start gap-3">
                            <Link href="/admin/dashboard">
                                <Button variant="ghost" size="icon" className="shrink-0 mt-0.5" data-testid="button-back">
                                    <ArrowLeft className="w-5 h-5" />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-2xl font-bold mb-1 text-foreground">Daftar Siswa</h1>
                                <p className="text-muted-foreground">
                                    {isLoading ? 'Memuat...' : `${totalCount} pengguna`}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <Link href="/admin/students/new?tab=bulk">
                                <Button variant="outline" size="sm" className="gap-2" data-testid="button-import">
                                    <Upload className="w-4 h-4" />
                                    Import
                                </Button>
                            </Link>
                            <Button variant="outline" size="sm" className="gap-2">
                                <Download className="w-4 h-4" />
                                Export
                            </Button>
                            <Link href="/admin/students/new">
                                <Button size="sm" className="gap-2">
                                    <UserPlus className="w-4 h-4" />
                                    Tambah Siswa
                                </Button>
                            </Link>
                        </div>
                    </motion.div>

                    {/* Search */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="mb-6"
                    >
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Cari nama atau username..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </motion.div>

                    {/* State: Loading */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Memuat data siswa...</span>
                        </div>
                    )}

                    {/* State: Error */}
                    {!isLoading && error && (
                        <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                            <div>
                                <p className="font-medium">Gagal memuat data</p>
                                <p className="text-sm">{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Student List */}
                    {!isLoading && !error && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <Card className="bg-card border-border overflow-hidden">
                                <CardContent className="p-0">
                                    {/* Table Header */}
                                    <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-muted/50 border-b border-border text-sm font-medium text-muted-foreground">
                                        <div className="col-span-5">Pengguna</div>
                                        <div className="col-span-3">Username</div>
                                        <div className="col-span-2">Status</div>
                                        <div className="col-span-2 text-right">Aksi</div>
                                    </div>

                                    {/* Table Body */}
                                    <div className="divide-y divide-border">
                                        {filteredStudents.map((user) => (
                                            <div
                                                key={user.id}
                                                className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 hover:bg-muted/50 transition-colors items-center"
                                            >
                                                {/* User Info */}
                                                <div className="col-span-1 md:col-span-5 flex items-center gap-3">
                                                    <Avatar className="h-10 w-10">
                                                        <AvatarImage src={user.avatar_url} />
                                                        <AvatarFallback>{user.display_name[0]?.toUpperCase()}</AvatarFallback>
                                                    </Avatar>
                                                    <div className="min-w-0">
                                                        <p className="font-medium text-foreground truncate">{user.display_name}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {new Date(user.created_at).toLocaleDateString('id-ID')}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Username */}
                                                <div className="col-span-1 md:col-span-3">
                                                    <code className="text-sm bg-muted px-2 py-0.5 rounded">{user.username}</code>
                                                </div>

                                                {/* Status */}
                                                <div className="col-span-1 md:col-span-2">
                                                    {user.is_active
                                                        ? <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Aktif</Badge>
                                                        : <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Tidak Aktif</Badge>
                                                    }
                                                </div>

                                                {/* Actions */}
                                                <div className="col-span-1 md:col-span-2 flex justify-end gap-2">
                                                    <Link href={`/admin/students/${user.id}`}>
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
                                                                Lihat Detail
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
                                    {filteredStudents.length === 0 && (
                                        <div className="p-8 text-center text-muted-foreground">
                                            <p>Tidak ada pengguna ditemukan.</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </div>
            </main>
        </div>
    );
}
