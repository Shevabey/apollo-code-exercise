import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  ArrowLeft,
  Plus,
  Users,
  BookOpen,
  ChevronRight,
  Rocket,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { listClassrooms, getClassroom, type ApiClassroom } from "@/lib/admin-api";
import { getJenjangLabel, getJenjangColor } from "@/data/mock";

export default function EducatorClassroomListPage() {
  const [classrooms, setClassrooms] = useState<ApiClassroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await listClassrooms({ page_size: 50 });
        const list = res.classrooms ?? [];

        // Fetch detail setiap classroom untuk mendapatkan students & modules
        const detailed = await Promise.all(
          list.map(async (cls) => {
            try {
              return await getClassroom(cls.id);
            } catch {
              return cls; // fallback ke data list jika detail gagal
            }
          })
        );
        setClassrooms(detailed);
      } catch {
        setClassrooms([]);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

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
            <Badge variant="secondary">Educator</Badge>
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <Link href="/educator/dashboard">
                <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Daftar Kelas</h1>
                <p className="text-muted-foreground">Kelola kelas dan siswa Anda</p>
              </div>
            </div>
            <Link href="/educator/classroom/new">
              <Button className="gap-2" data-testid="button-new-classroom">
                <Plus className="w-4 h-4" />
                Buat Kelas
              </Button>
            </Link>
          </motion.div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : classrooms.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Belum ada kelas</h3>
                <p className="text-muted-foreground mb-4">Buat kelas pertama Anda untuk memulai</p>
                <Link href="/educator/classroom/new">
                  <Button className="gap-2" data-testid="button-create-first-classroom">
                    <Plus className="w-4 h-4" />
                    Buat Kelas Baru
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {classrooms.map((classroom, index) => {
                const level = classroom.grade_level;
                const gradeType = classroom.grade_type;
                return (
                  <motion.div
                    key={classroom.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                  >
                    <Link href={`/educator/classroom/${classroom.id}`}>
                      <Card className="hover-elevate cursor-pointer transition-all group" data-testid={`card-classroom-${classroom.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                              <Users className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold">{classroom.name}</h3>
                                {classroom.alias && (
                                  <Badge variant="outline" className="font-mono">{classroom.alias}</Badge>
                                )}
                                <Badge variant="outline" className={getJenjangColor(level)}>
                                  {gradeType} Kelas {level}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  {classroom.students?.length ?? 0} siswa
                                </span>
                                <span className="flex items-center gap-1">
                                  <BookOpen className="w-4 h-4" />
                                  {classroom.modules?.length ?? 0} modul
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
