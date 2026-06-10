import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Puzzle,
  Grid3X3,
  Music,
  User,
  GraduationCap,
  BookOpen,
  Play,
  Sparkles,
  ChevronRight,
  Rocket,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  ArrowRightCircle,
  RotateCcw,
  Star,
  LogIn,
  Shield,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { loginWithEducator } from "@/lib/auth";

const features = [
  {
    icon: Puzzle,
    title: "Maze",
    description: "Arahkan karakter melalui labirin dengan blok pemrograman",
    gradient: "from-teal-600 to-teal-500",
  },
  {
    icon: Grid3X3,
    title: "Pixel Art",
    description: "Buat gambar pixel yang indah dengan kode sederhana",
    gradient: "from-teal-500 to-cyan-500",
  },
  {
    icon: Music,
    title: "Musik",
    description: "Ciptakan melodi unik dengan blok-blok musik",
    gradient: "from-cyan-600 to-cyan-500",
  },
  {
    icon: User,
    title: "Pose",
    description: "Program gerakan karakter dengan pose yang menarik",
    gradient: "from-emerald-600 to-teal-500",
  },
];

// Mini maze for demo (3x3 simpler)
const miniMaze = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 0, 2],
];

const demoBlocks = [
  { id: "right", icon: ArrowRight, label: "Kanan" },
  { id: "down", icon: ArrowDown, label: "Turun" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function LandingPage() {
  // Mini demo state
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [workspace, setWorkspace] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  // SSO State
  const [isRedirectingSSO, setIsRedirectingSSO] = useState(false);

  const addBlock = (blockId: string) => {
    if (workspace.length < 6 && !isRunning) {
      setWorkspace([...workspace, blockId]);
    }
  };

  const removeBlock = (index: number) => {
    if (!isRunning) {
      setWorkspace(workspace.filter((_, i) => i !== index));
    }
  };

  const resetDemo = () => {
    setPlayerPos({ x: 0, y: 0 });
    setWorkspace([]);
    setIsRunning(false);
    setCompleted(false);
  };

  const runDemo = async () => {
    if (isRunning || workspace.length === 0) return;
    setIsRunning(true);
    setCompleted(false);

    let pos = { x: 0, y: 0 };

    for (const block of workspace) {
      await new Promise((resolve) => setTimeout(resolve, 400));

      let newPos = { ...pos };
      if (block === "right") newPos.x = Math.min(2, pos.x + 1);
      if (block === "down") newPos.y = Math.min(2, pos.y + 1);

      if (miniMaze[newPos.y][newPos.x] !== 1) {
        pos = newPos;
        setPlayerPos(pos);
      }

      if (miniMaze[pos.y][pos.x] === 2) {
        setCompleted(true);
        break;
      }
    }
    setIsRunning(false);
  };

  const handleEducatorLogin = async () => {
    try {
      setIsRedirectingSSO(true);
      await loginWithEducator();
    } catch (err) {
      console.error(err);
      setIsRedirectingSSO(false);
      // Fallback redirect if error on config (though it throws Error which might just break logic, better let it be handled)
    }
  };

  if (isRedirectingSSO) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-lg font-medium text-foreground">
            Mengarahkan ke Apollo Hub...
          </p>
          <p className="text-sm text-muted-foreground">
            Mohon tunggu sebentar proses single sign-on (SSO)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3"
            data-testid="link-logo">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md">
              <Rocket className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl text-foreground">
              Apollo <span className="text-primary">Junior</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/demo">
              <Button variant="ghost" className="gap-2" data-testid="link-demo">
                <Play className="w-4 h-4" />
                Coba Demo
              </Button>
            </Link>
            <Button data-testid="link-login" onClick={handleEducatorLogin}>
              Masuk Guru & Admin
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 text-primary mb-8">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">
                Platform Belajar Coding untuk Anak
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-foreground">
              Belajar Pemrograman
              <br />
              <span className="text-primary">Sambil Bermain</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Apollo Junior membantu anak-anak belajar logika pemrograman
              melalui tantangan interaktif yang menyenangkan. Tanpa ketik kode,
              cukup susun blok!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/login">
                <Button
                  size="lg"
                  className="w-full sm:w-auto gap-2 rounded-full px-6"
                  data-testid="button-student-login">
                  <GraduationCap className="w-5 h-5" />
                  Masuk Siswa
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button
                onClick={handleEducatorLogin}
                size="lg"
                variant="outline"
                className="w-full sm:w-auto gap-2 rounded-full px-6"
                data-testid="button-educator-login">
                <BookOpen className="w-5 h-5" />
                Masuk Guru
              </Button>
              <Button
                onClick={handleEducatorLogin}
                size="lg"
                variant="ghost"
                className="w-full sm:w-auto gap-2 rounded-full px-6"
                data-testid="button-admin-login">
                <Shield className="w-5 h-5" />
                Admin
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              4 Cara Seru Belajar Coding
            </h2>
            <p className="text-muted-foreground text-lg">
              Pilih tantangan sesuai minat dan kembangkan logika pemrograman
            </p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={item}>
                <div
                  className={`h-full p-6 rounded-2xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
                  <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center mb-4">
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-white/90 text-sm">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Apollo Junior Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Kenapa Apollo Junior?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Platform yang dirancang khusus untuk anak Indonesia
            </p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8">
            <motion.div variants={item}>
              <Card className="h-full text-center p-6 bg-card border-border">
                <CardContent className="pt-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-foreground">
                    Tanpa Ketik Kode
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Cukup drag & drop blok visual. Cocok untuk anak SD yang baru
                    belajar.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={item}>
              <Card className="h-full text-center p-6 bg-card border-border">
                <CardContent className="pt-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-foreground">
                    Kurikulum Terstruktur
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Materi disusun bertahap dari mudah ke sulit, sesuai
                    kemampuan anak.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={item}>
              <Card className="h-full text-center p-6 bg-card border-border">
                <CardContent className="pt-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <GraduationCap className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-foreground">
                    Guru Bisa Pantau
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Dashboard khusus guru untuk melihat progress setiap siswa.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Cara Kerja
            </h2>
            <p className="text-muted-foreground text-lg">
              Mulai belajar dalam 3 langkah mudah
            </p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="space-y-8">
            {[
              {
                step: 1,
                title: "Login",
                desc: "Siswa login dengan kode kelas atau gambar",
              },
              {
                step: 2,
                title: "Pilih Tantangan",
                desc: "Pilih section dan challenge yang ingin dikerjakan",
              },
              {
                step: 3,
                title: "Susun Blok",
                desc: "Susun blok untuk Maze, Pixel Art, Musik, atau Pose",
              },
            ].map((stepItem, i) => (
              <motion.div
                key={i}
                variants={item}
                className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold flex-shrink-0">
                  {stepItem.step}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">
                    {stepItem.title}
                  </h3>
                  <p className="text-muted-foreground">{stepItem.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Live Demo Section */}
      <section className="py-20 px-4 bg-muted/30" id="demo">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground flex items-center justify-center gap-3">
              Coba Langsung! <Puzzle className="w-8 h-8 text-primary" />
            </h2>
            <p className="text-muted-foreground text-lg flex items-center justify-center gap-2">
              Mainkan mini demo tanpa login. Arahkan robot ke{" "}
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}>
            <Card className="overflow-hidden border border-border shadow-lg bg-card">
              <CardContent className="p-6 md:p-8">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Left: Blocks & Workspace */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-foreground mb-3">
                        Blok Perintah
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {demoBlocks.map((block) => (
                          <Button
                            key={block.id}
                            variant="outline"
                            size="sm"
                            className="gap-1.5 bg-primary/10 border-primary/30 hover:bg-primary/20"
                            onClick={() => addBlock(block.id)}
                            disabled={isRunning}>
                            <block.icon className="w-4 h-4 text-primary" />
                            {block.label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-foreground mb-3 flex items-center justify-between">
                        <span>Workspace</span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {workspace.length}/6
                        </span>
                      </h3>
                      <div className="min-h-[80px] bg-muted rounded-lg p-3 border-2 border-dashed border-border">
                        {workspace.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Klik blok untuk menambahkan
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {workspace.map((blockId, index) => {
                              const block = demoBlocks.find(
                                (b) => b.id === blockId,
                              );
                              if (!block) return null;
                              return (
                                <motion.div
                                  key={index}
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="flex items-center gap-1">
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    className="h-7 gap-1 px-2 bg-primary/20 text-primary hover:bg-destructive/20 hover:text-destructive text-xs"
                                    onClick={() => removeBlock(index)}
                                    disabled={isRunning}>
                                    <block.icon className="w-3 h-3" />
                                    {block.label}
                                  </Button>
                                  {index < workspace.length - 1 && (
                                    <ArrowRightCircle className="w-3 h-3 text-muted-foreground" />
                                  )}
                                </motion.div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        className="flex-1 gap-2"
                        onClick={runDemo}
                        disabled={isRunning || workspace.length === 0}>
                        <Play className="w-4 h-4" />
                        Jalankan
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={resetDemo}
                        disabled={isRunning}>
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Right: Mini Maze */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="bg-muted rounded-xl p-4">
                      <div className="grid grid-cols-3 gap-2">
                        {miniMaze.map((row, y) =>
                          row.map((cell, x) => (
                            <motion.div
                              key={`${x}-${y}`}
                              className={`
                                w-16 h-16 md:w-20 md:h-20 rounded-lg flex items-center justify-center
                                ${
                                  cell === 1
                                    ? "bg-slate-300 dark:bg-slate-600"
                                    : cell === 2
                                      ? "bg-amber-100 dark:bg-amber-900/30 border-2 border-amber-400"
                                      : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                                }
                              `}>
                              {playerPos.x === x && playerPos.y === y && (
                                <motion.div
                                  initial={{ scale: 0.5 }}
                                  animate={{ scale: 1 }}
                                  className="text-2xl md:text-3xl">
                                  🤖
                                </motion.div>
                              )}
                              {cell === 2 &&
                                !(playerPos.x === x && playerPos.y === y) && (
                                  <Star className="w-8 h-8 text-amber-500 fill-amber-500" />
                                )}
                            </motion.div>
                          )),
                        )}
                      </div>
                    </div>

                    {/* Success Message */}
                    {completed && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-4 rounded-lg bg-primary/20 border border-primary/30 text-center">
                        <div className="text-3xl mb-2">🎉</div>
                        <p className="font-semibold text-primary mb-3">
                          Selamat! Kamu berhasil!
                        </p>
                        <Link href="/auth/login">
                          <Button size="sm" className="gap-2">
                            <LogIn className="w-4 h-4" />
                            Masuk untuk Lanjutan
                          </Button>
                        </Link>
                      </motion.div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border bg-muted/20">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-bold text-xl text-foreground">
                  Apollo <span className="text-primary">Junior</span>
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-sm">
                Platform belajar coding visual untuk anak Indonesia. Bagian dari
                ekosistem Apollo Hub.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Navigasi</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="/demo"
                    className="text-muted-foreground hover:text-primary transition-colors">
                    Demo
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/login"
                    className="text-muted-foreground hover:text-primary transition-colors">
                    Login Siswa
                  </Link>
                </li>
                <li>
                  <button
                    onClick={handleEducatorLogin}
                    className="text-left text-muted-foreground hover:text-primary transition-colors">
                    Login Guru & Admin
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Bantuan</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <span className="text-muted-foreground">
                    Panduan (Segera)
                  </span>
                </li>
                <li>
                  <span className="text-muted-foreground">FAQ (Segera)</span>
                </li>
                <li>
                  <span className="text-muted-foreground">Kontak</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © 2026 Apollo Hub. Hak cipta dilindungi.
            </p>
            <p className="text-sm text-muted-foreground">
              Dibuat untuk mendukung pendidikan coding di Indonesia 🇮🇩
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
