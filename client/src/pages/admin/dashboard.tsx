import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users,
  BookOpen,
  GraduationCap,
  School,
  Rocket,
  UserPlus,
  AlertCircle,
  ChevronRight,
  Settings,
  UserCheck,
  BarChart3,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { listUsers, listClassrooms, type ApiUser, type ApiClassroom } from "@/lib/admin-api";
import { getSsoUser } from "@/lib/sso";

export default function AdminDashboard() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [classrooms, setClassrooms] = useState<ApiClassroom[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalClassrooms, setTotalClassrooms] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [schoolName, setSchoolName] = useState("Apollo Junior");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        // Get SSO user's name for school display
        const ssoUser = await getSsoUser();
        if (ssoUser?.profile?.name) setSchoolName(ssoUser.profile.name);

        const [usersRes, classroomsRes] = await Promise.all([
          listUsers({ page: 1, page_size: 10 }),
          listClassrooms({ page: 1, page_size: 10 }),
        ]);
        setUsers(usersRes.users ?? []);
        setTotalUsers(usersRes.total_count ?? 0);
        setClassrooms(classroomsRes.classrooms ?? []);
        setTotalClassrooms(classroomsRes.total_count ?? 0);
      } catch {
        // silently fail — show whatever we have
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const activeUsers = users.filter(u => u.is_active).length;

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
        <div className="container mx-auto max-w-6xl space-y-6">

          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div>
              <h1 className="text-2xl font-bold text-foreground">{schoolName}</h1>
              <p className="text-muted-foreground">Overview dashboard administrasi</p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/students/new">
                <Button size="sm" className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Tambah Siswa
                </Button>
              </Link>
              <Link href="/admin/settings">
                <Button variant="outline" size="sm" className="gap-2">
                  <Settings className="w-4 h-4" />
                  Pengaturan
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.03 }}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <Link href="/admin/students">
                <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 transition-all cursor-pointer group">
                  <CardContent className="p-4 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 group-hover:bg-primary/30 flex items-center justify-center mb-2 transition-colors">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <span className="font-semibold text-foreground">Kelola Siswa</span>
                    <span className="text-xs text-muted-foreground">
                      {isLoading ? '...' : `${totalUsers} pengguna`}
                    </span>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/admin/classrooms">
                <Card className="border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-purple-500/5 hover:from-purple-500/20 hover:to-purple-500/10 transition-all cursor-pointer group">
                  <CardContent className="p-4 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/20 group-hover:bg-purple-500/30 flex items-center justify-center mb-2 transition-colors">
                      <School className="w-6 h-6 text-purple-500" />
                    </div>
                    <span className="font-semibold text-foreground">Kelola Kelas</span>
                    <span className="text-xs text-muted-foreground">
                      {isLoading ? '...' : `${totalClassrooms} kelas`}
                    </span>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/admin/reports">
                <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-500/5 hover:from-amber-500/20 hover:to-amber-500/10 transition-all cursor-pointer group">
                  <CardContent className="p-4 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 group-hover:bg-amber-500/30 flex items-center justify-center mb-2 transition-colors">
                      <BarChart3 className="w-6 h-6 text-amber-500" />
                    </div>
                    <span className="font-semibold text-foreground">Laporan</span>
                    <span className="text-xs text-muted-foreground">Export & analytics</span>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/admin/settings">
                <Card className="border-slate-500/30 bg-gradient-to-br from-slate-500/10 to-slate-500/5 hover:from-slate-500/20 hover:to-slate-500/10 transition-all cursor-pointer group">
                  <CardContent className="p-4 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-xl bg-slate-500/20 group-hover:bg-slate-500/30 flex items-center justify-center mb-2 transition-colors">
                      <Settings className="w-6 h-6 text-slate-500" />
                    </div>
                    <span className="font-semibold text-foreground">Pengaturan</span>
                    <span className="text-xs text-muted-foreground">Konfigurasi</span>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid md:grid-cols-2 gap-4"
          >
            <Link href="/admin/students">
              <Card className="border-border hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors cursor-pointer">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                    <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin inline" /> : activeUsers} Aktif
                    </p>
                    <p className="text-xs text-muted-foreground">Pengguna aktif</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>

            <Link href="/admin/students">
              <Card className="border-border hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin inline" /> : totalUsers - activeUsers} Tidak Aktif
                    </p>
                    <p className="text-xs text-muted-foreground">Pengguna tidak aktif</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          {/* Lists Section */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Users */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="border-border h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      Pengguna Terbaru
                    </CardTitle>
                    <Link href="/admin/students">
                      <Button variant="ghost" size="sm" className="text-xs h-7">
                        Lihat Semua
                        <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {isLoading ? (
                    <div className="flex justify-center py-6">
                      <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {users.slice(0, 5).map((user) => (
                        <Link key={user.id} href={`/admin/students/${user.id}`}>
                          <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                            <Avatar className="w-9 h-9">
                              <AvatarImage src={user.avatar_url} />
                              <AvatarFallback className="text-xs">{user.display_name[0]?.toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate text-foreground">{user.display_name}</p>
                              <p className="text-xs text-muted-foreground truncate">{user.username}</p>
                            </div>
                            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${user.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          </div>
                        </Link>
                      ))}
                      {users.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">Belum ada pengguna.</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Classrooms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-border h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-primary" />
                      Kelas
                    </CardTitle>
                    <Link href="/admin/classrooms">
                      <Button variant="ghost" size="sm" className="text-xs h-7">
                        Lihat Semua
                        <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {isLoading ? (
                    <div className="flex justify-center py-6">
                      <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {classrooms.slice(0, 4).map((cls) => (
                        <div key={cls.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted transition-colors">
                          <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <School className="w-4 h-4 text-purple-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate text-foreground">{cls.name}</p>
                            <p className="text-xs text-muted-foreground">{cls.grade_type} {cls.grade_level} • {cls.alias || '-'}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">{cls.grade_type}</Badge>
                        </div>
                      ))}
                      {classrooms.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">Belum ada kelas.</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

        </div>
      </main>
    </div>
  );
}
