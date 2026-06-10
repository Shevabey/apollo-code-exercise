import { useState, useEffect } from "react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import {
  ArrowLeft,
  ChevronRight,
  Puzzle,
  Rocket,
  School,
  BookOpen,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  getStudentClassrooms,
  type StudentClassroom,
} from "@/lib/student-api";

export default function StudentClassroomPage() {
  const params = useParams<{ id: string }>();
  const classroomId = params.id ?? '';

  const [classroom, setClassroom] = useState<StudentClassroom | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!classroomId) return;
    const load = async () => {
      setIsLoading(true);
      try {
        // getStudentClassrooms returns the list the student is enrolled in
        // find the specific one by ID
        const rooms = await getStudentClassrooms();
        const found = rooms.find(r => r.id === classroomId);
        if (found) {
          setClassroom(found);
        } else {
          setNotFound(true);
        }
      } catch {
        setNotFound(true);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [classroomId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (notFound || !classroom) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <School className="w-16 h-16 text-muted-foreground/50" />
        <p className="text-foreground font-semibold">Kelas tidak ditemukan</p>
        <Link href="/student/dashboard">
          <Button variant="outline">Kembali ke Dashboard</Button>
        </Link>
      </div>
    );
  }

  const modules = Array.isArray(classroom.modules) ? classroom.modules : [];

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
              <h1 className="text-2xl font-bold text-foreground">{classroom.name}</h1>
              <p className="text-muted-foreground">
                {classroom.grade_type} Level {classroom.grade_level}
                {classroom.alias && ` • ${classroom.alias}`}
              </p>
            </div>
          </motion.div>

          {/* Classroom Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <School className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-foreground mb-2">{classroom.name}</h2>
                    {classroom.description && (
                      <p className="text-sm text-muted-foreground mb-3">{classroom.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{modules.length} modul</Badge>
                      <Badge variant="outline">{classroom.grade_type}</Badge>
                      {classroom.alias && (
                        <Badge variant="outline">{classroom.alias}</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Modules List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <h2 className="text-lg font-semibold text-foreground">Materi Pembelajaran</h2>

            {modules.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <BookOpen className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
                  <p className="text-muted-foreground">Belum ada modul di kelas ini</p>
                </CardContent>
              </Card>
            ) : (
              modules.map((mod, index) => (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                >
                  <Link href={`/student/section/${mod.module_id}?classroom=${classroom.id}`}>
                    <Card className="hover-elevate cursor-pointer transition-all group bg-card border-border" data-testid={`card-module-${mod.module_id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Puzzle className="w-7 h-7 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h3 className="font-semibold text-foreground">{mod.module_name}</h3>
                              <Badge variant="outline" className="text-xs shrink-0">
                                Urutan {mod.order}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 mt-2">
                              <Progress value={0} className="h-2 flex-1" />
                              <span className="text-xs font-medium w-10 text-right text-foreground">0%</span>
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0 mt-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
