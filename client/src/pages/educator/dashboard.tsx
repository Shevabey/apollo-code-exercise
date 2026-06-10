import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  BookOpen,
  Users,
  PenTool,
  ChevronRight,
  Eye,
  Plus,
  Puzzle,
  Rocket,
  Search,
  School,
  TrendingUp,
  GraduationCap,
  Loader2,
  Palette,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { listClassrooms, listModules, getClassroom, type ApiClassroom, type ApiModule } from "@/lib/admin-api";
import { getJenjangLabel, getJenjangColor } from "@/data/mock";
import { getSsoUser } from "@/lib/sso";

export default function EducatorDashboard() {
  const [classrooms, setClassrooms] = useState<ApiClassroom[]>([]);
  const [modules, setModules] = useState<ApiModule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [educatorName, setEducatorName] = useState("Educator");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [classRes, modRes, ssoUser] = await Promise.all([
          listClassrooms({ page_size: 50 }).catch(() => ({ classrooms: [] as ApiClassroom[], total_count: 0, page: 1, page_size: 50 })),
          listModules({ page_size: 50 }).catch(() => ({ modules: [] as ApiModule[], total_count: 0, page: 1, page_size: 50 })),
          getSsoUser().catch(() => null),
        ]);

        // Enrich classroom list dengan detail (students & modules)
        const list = classRes.classrooms ?? [];
        const detailed = await Promise.all(
          list.map(async (cls) => {
            try {
              return await getClassroom(cls.id);
            } catch {
              return cls;
            }
          })
        );
        setClassrooms(detailed);
        setModules(modRes.modules ?? []);
        if (ssoUser) {
          setEducatorName(ssoUser.profile?.name ?? ssoUser.profile?.preferred_username ?? 'Educator');
        }
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  // Stats
  const totalStudents = classrooms.reduce((acc, c) => acc + (c.students?.length ?? 0), 0);
  const totalClasses = classrooms.length;
  const totalModules = modules.length;
  const officialModules = modules.filter(m => m.is_official);
  const personalModules = modules.filter(m => !m.is_official);

  // Filter modules
  const filteredModules = modules.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.description ?? '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchLevel = levelFilter === 'all' ||
      (levelFilter === 'SD' && m.grade_type === 'SD') ||
      (levelFilter === 'SMP' && m.grade_type === 'SMP') ||
      (levelFilter === 'SMA' && m.grade_type === 'SMA');
    return matchSearch && matchLevel;
  });

  const filteredOfficial = filteredModules.filter(m => m.is_official);
  const filteredPersonal = filteredModules.filter(m => !m.is_official);

  const ModuleCard = ({ module }: { module: ApiModule }) => {
    const levelColor = getJenjangColor(module.grade_level);
    const levelLabel = `${module.grade_type} Kelas ${module.grade_level}`;

    return (
      <div className="p-4 rounded-xl bg-muted/50 border border-border hover:border-primary/50 transition-colors">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Puzzle className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="font-semibold truncate text-foreground">{module.name}</h3>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Badge variant="outline" className={levelColor}>{levelLabel}</Badge>
                {!module.is_official && <Badge variant="secondary">Personal</Badge>}
              </div>
            </div>
            {module.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{module.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="text-xs">{module.difficulty}</Badge>
              <Badge variant="outline" className="text-xs">{module.behavior_type}</Badge>
            </div>
            <div className="flex gap-2 mt-3">
              {!module.is_official && (
                <Link href={`/educator/module/${module.id}`}>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <PenTool className="w-3.5 h-3.5" />
                    Edit Module
                  </Button>
                </Link>
              )}
              <Link href={`/educator/sections/${module.id}`}>
                <Button variant="outline" size="sm" className="gap-1.5" data-testid={`button-preview-${module.id}`}>
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </Button>
              </Link>
            </div>
          </div>
        </div>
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
        <div className="container mx-auto max-w-6xl space-y-6">

          {/* Welcome */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Selamat datang, {educatorName}!
                </h1>
                <p className="text-muted-foreground">Kelola kelas dan modul pembelajaran Anda</p>
              </div>
              <div className="flex gap-2">
                <Link href="/educator/classroom/new">
                  <Button variant="outline" className="gap-2">
                    <School className="w-4 h-4" />
                    Buat Kelas
                  </Button>
                </Link>
                <Link href="/educator/studio">
                  <Button className="gap-2">
                    <Palette className="w-4 h-4" />
                    Creator Studio
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                <Card>
                  <CardContent className="p-4 text-center">
                    <Users className="w-8 h-8 text-primary mx-auto mb-2" />
                    <div className="text-2xl font-bold">{totalStudents}</div>
                    <div className="text-xs text-muted-foreground">Total Siswa</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <School className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{totalClasses}</div>
                    <div className="text-xs text-muted-foreground">Kelas</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <BookOpen className="w-8 h-8 text-teal-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{officialModules.length}</div>
                    <div className="text-xs text-muted-foreground">Modul Resmi</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{personalModules.length}</div>
                    <div className="text-xs text-muted-foreground">Modul Personal</div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Classrooms */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-3">
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <GraduationCap className="w-5 h-5 text-primary" />
                      Kelas Saya
                    </CardTitle>
                    <Link href="/educator/classroom">
                      <Button variant="ghost" size="sm" className="gap-1 text-xs">
                        Lihat Semua <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {classrooms.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <School className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="text-sm">Belum ada kelas</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        {classrooms.slice(0, 3).map((cls) => (
                          <Link key={cls.id} href={`/educator/classroom/${cls.id}`} className="block">
                            <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                              <div>
                                <p className="font-medium text-foreground">{cls.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {cls.grade_type} Kelas {cls.grade_level}
                                  {cls.alias && ` • ${cls.alias}`}
                                  {' • '}{cls.students?.length ?? 0} siswa
                                </p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Module Library */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <BookOpen className="w-5 h-5 text-primary" />
                      Library Modul
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* Search + Filter */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Cari modul..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {['all', 'SD', 'SMP', 'SMA'].map((f) => (
                          <Button
                            key={f}
                            variant={levelFilter === f ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setLevelFilter(f)}
                          >
                            {f === 'all' ? 'Semua' : f}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <Tabs defaultValue="official">
                      <TabsList className="mb-4">
                        <TabsTrigger value="official">
                          Resmi ({filteredOfficial.length})
                        </TabsTrigger>
                        <TabsTrigger value="personal">
                          Personal ({filteredPersonal.length})
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="official">
                        {filteredOfficial.length === 0 ? (
                          <p className="text-center text-sm text-muted-foreground py-8">
                            {searchQuery ? 'Tidak ada modul resmi yang sesuai' : 'Tidak ada modul resmi'}
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {filteredOfficial.map(m => <ModuleCard key={m.id} module={m} />)}
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="personal">
                        {filteredPersonal.length === 0 ? (
                          <div className="text-center py-8">
                            <p className="text-sm text-muted-foreground mb-3">
                              {searchQuery ? 'Tidak ada modul personal yang sesuai' : 'Belum ada modul personal'}
                            </p>
                            {!searchQuery && (
                              <Link href="/educator/module/new">
                                <Button size="sm" className="gap-2">
                                  <Plus className="w-4 h-4" />
                                  Buat Modul Baru
                                </Button>
                              </Link>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {filteredPersonal.map(m => <ModuleCard key={m.id} module={m} />)}
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>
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
