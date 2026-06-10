import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  ArrowLeft,
  Star,
  Flame,
  Trophy,
  Zap,
  Target,
  Calendar,
  Rocket,
  Loader2,
  BookOpen,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  getStudentProfile,
  getStudentClassrooms,
  type StudentProfile,
  type StudentClassroom,
} from "@/lib/student-api";
import { getUser } from "@/lib/auth";

const achievements = [
  { id: 1, name: 'Pemula', description: 'Selesaikan 5 tantangan', icon: Target, earned: false },
  { id: 2, name: 'Konsisten', description: '7 hari streak', icon: Flame, earned: false },
  { id: 3, name: 'Bintang', description: 'Kumpulkan 50 bintang', icon: Star, earned: false },
  { id: 4, name: 'Juara', description: 'Top 3 di kelas', icon: Trophy, earned: false },
];

export default function StudentProgressPage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [classrooms, setClassrooms] = useState<StudentClassroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [prof, rooms] = await Promise.all([
          getStudentProfile().catch(() => null),
          getStudentClassrooms().catch(() => []),
        ]);
        setProfile(prof ?? (getUser() as StudentProfile | null));
        setClassrooms(rooms);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const displayName = profile?.display_name ?? profile?.username ?? 'Siswa';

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
          {/* Back Button + Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3"
          >
            <Link href="/student/dashboard">
              <Button variant="ghost" size="icon" className="shrink-0 mt-0.5" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Progress Saya</h1>
              <p className="text-muted-foreground">Lihat perkembangan belajarmu</p>
            </div>
          </motion.div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Stats Overview */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-600 to-teal-500 text-white shadow-lg text-center">
                  <Zap className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">—</div>
                  <div className="text-xs text-white/80">Total XP</div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg text-center">
                  <Star className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">—</div>
                  <div className="text-xs text-white/80">Bintang</div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-600 to-cyan-500 text-white shadow-lg text-center">
                  <Flame className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">—</div>
                  <div className="text-xs text-white/80">Hari Streak</div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white shadow-lg text-center">
                  <BookOpen className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{classrooms.length}</div>
                  <div className="text-xs text-white/80">Kelas Aktif</div>
                </div>
              </motion.div>

              {/* Enrolled Classrooms */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <Calendar className="w-5 h-5 text-primary" />
                      Kelas Terdaftar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {classrooms.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Belum terdaftar di kelas manapun
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {classrooms.map((classroom) => (
                          <Link key={classroom.id} href={`/student/classroom/${classroom.id}`}>
                            <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                              <div>
                                <p className="font-medium text-foreground">{classroom.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {classroom.grade_type} Level {classroom.grade_level}
                                  {classroom.alias && ` • ${classroom.alias}`}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-muted-foreground">
                                  {classroom.modules?.length ?? 0} modul
                                </p>
                                <Progress value={0} className="h-1.5 w-20 mt-1" />
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Profile Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <Zap className="w-5 h-5 text-primary" />
                      Info Akun
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Nama</span>
                        <span className="font-medium text-foreground">{displayName}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Username</span>
                        <span className="font-medium text-foreground">@{profile?.username}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Status</span>
                        <span className={`font-medium ${profile?.is_active ? 'text-green-600' : 'text-red-500'}`}>
                          {profile?.is_active ? 'Aktif' : 'Tidak Aktif'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Achievements — static UI (no API yet) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <Trophy className="w-5 h-5 text-primary" />
                      Pencapaian
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      {achievements.map((achievement) => (
                        <div
                          key={achievement.id}
                          className="p-4 rounded-lg border bg-muted/30 border-border opacity-60"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-muted">
                              <achievement.icon className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <div>
                              <h4 className="font-medium text-foreground">{achievement.name}</h4>
                              <p className="text-xs text-muted-foreground">{achievement.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground text-center mt-4">
                      Sistem gamifikasi akan tersedia setelah backend siap
                    </p>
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
