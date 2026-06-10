import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  Star,
  Flame,
  Trophy,
  ChevronRight,
  BookOpen,
  Zap,
  Rocket,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  getStudentProfile,
  getStudentClassrooms,
  type StudentProfile,
  type StudentClassroom,
} from "@/lib/student-api";
import { getUser } from "@/lib/auth";

export default function StudentDashboard() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [classrooms, setClassrooms] = useState<StudentClassroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        // Try API first; fallback to stored login user
        const [prof, rooms] = await Promise.all([
          getStudentProfile().catch(() => null),
          getStudentClassrooms().catch(() => []),
        ]);
        setProfile(prof ?? (getUser() as StudentProfile | null));
        setClassrooms(rooms);
      } catch {
        // fallback to cached login user
        setProfile(getUser() as StudentProfile | null);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const fallbackUser = getUser() as any;
  const displayName = profile?.display_name || fallbackUser?.display_name || profile?.username || fallbackUser?.username || 'Siswa';
  const displayUsername = profile?.username || fallbackUser?.username || displayName.toLowerCase().replace(/\s/g, '');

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
      <main className="pt-24 pb-8 px-4">
        <div className="container mx-auto max-w-4xl">

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {!isLoading && (
            <>
              {/* Profile Card */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="mb-6 overflow-hidden bg-card border-border">
                  <CardContent className="p-0">
                    <div className="bg-gradient-to-r from-primary to-teal-500 p-6 text-white">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-20 h-20 rounded-2xl bg-white/20 border-2 border-white/30 flex items-center justify-center text-3xl font-bold">
                            {displayName[0]?.toUpperCase()}
                          </div>
                        </div>
                        <div className="flex-1">
                          <h1 className="text-2xl font-bold mb-1">
                            Halo, {displayName}!
                          </h1>
                          <p className="text-white/80 text-sm">
                            @{displayUsername}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium text-foreground">Progress Kelas</span>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {classrooms.length} kelas aktif
                        </span>
                      </div>
                      <Progress value={classrooms.length > 0 ? 30 : 0} className="h-3" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-3 gap-4 mb-6"
              >
                <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-600 to-teal-500 text-white text-center shadow-lg hover:-translate-y-1 transition-transform">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-2">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold">0</div>
                  <div className="text-xs text-white/80">Bintang</div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-600 to-cyan-500 text-white text-center shadow-lg hover:-translate-y-1 transition-transform">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-2">
                    <Flame className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold">0</div>
                  <div className="text-xs text-white/80">Hari Streak</div>
                </div>

                <Link href="/student/progress">
                  <div className="h-full p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white text-center shadow-lg hover:-translate-y-1 transition-transform cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-2">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold">{classrooms.length}</div>
                    <div className="text-xs text-white/80">Kelas</div>
                  </div>
                </Link>
              </motion.div>

              {/* Classrooms */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold flex items-center gap-2 text-foreground">
                    <BookOpen className="w-5 h-5 text-primary" />
                    Kelas Saya
                  </h2>
                </div>

                {classrooms.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <BookOpen className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
                      <p className="text-muted-foreground">Belum terdaftar di kelas manapun</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {classrooms.map((classroom, index) => (
                      <motion.div
                        key={classroom.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                      >
                        <Link href={`/student/classroom/${classroom.id}`}>
                          <Card className="hover-elevate cursor-pointer transition-all group bg-card border-border">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                                  <BookOpen className="w-7 h-7 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold mb-1 text-foreground">{classroom.name}</h3>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {classroom.grade_type} Level {classroom.grade_level}
                                    {classroom.alias && ` • ${classroom.alias}`}
                                    {` • ${classroom.modules?.length || 0} modul`}
                                  </p>
                                  <Progress value={0} className="h-2" />
                                </div>
                                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0" />
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
