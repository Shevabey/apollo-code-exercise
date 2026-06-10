import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  ArrowLeft, ChevronLeft, ChevronRight,
  GraduationCap, BookOpen,
  Loader2, AlertCircle, Check, X, Rocket, LogIn,
} from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PICTURE_PASSWORD_OPTIONS } from "@/data/mock";
import { checkStudent, loginWithImage, loginWithText } from "@/lib/auth";
import { saveTokens } from "@/lib/utils";

// ─── Step Types ───────────────────────────────────────────────────────────────
type Step =
  | 'kode'           // Student: enter username (kode siswa)
  | 'image'          // Student: 3-image pin sequence
  | 'text';          // Student: text password

export default function LoginPage() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<Step>('kode');

  // Student state (backend field = "username")
  const [username, setUsername] = useState('');

  const [selectedSequence, setSelectedSequence] = useState<string[]>([]);

  // Text password (student)
  const [textPassword, setTextPassword] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Shuffled image grid (stable per mount)
  const shuffledPictures = useMemo(
    () => [...PICTURE_PASSWORD_OPTIONS].sort(() => Math.random() - 0.5),
    []
  );

  // ── Navigation ───────────────────────────────────────────────

  const goBack = () => {
    setError(null);
    if (step === 'image' || step === 'text') {
      setStep('kode');
      setSelectedSequence([]);
      setTextPassword('');
      setUsername('');
    }
  };

  // ── Student Handlers ─────────────────────────────────────────

  const handleCheckStudent = async () => {
    if (username.length < 3) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await checkStudent(username);
      if (!result.found) {
        setError('Kode siswa tidak ditemukan. Cek kembali kode dari gurumu.');
        return;
      }

      // Backend returns { has_image_pin, has_password } — prioritize image
      setStep(result.has_image_pin ? 'image' : 'text');
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageSelect = (id: string) => {
    if (selectedSequence.includes(id)) {
      setSelectedSequence(prev => prev.filter(s => s !== id));
      return;
    }
    if (selectedSequence.length >= 3) return;
    const newSeq = [...selectedSequence, id];
    setSelectedSequence(newSeq);
    if (newSeq.length === 3) setTimeout(() => handleLoginImage(newSeq), 400);
  };

  const handleLoginImage = async (sequence: string[]) => {
    setIsLoading(true);
    setError(null);
    try {
      // Backend expects pin as array of string IDs (UUIDs in real API)
      const result = await loginWithImage(username, sequence);
      if (result.success && result.access_token && result.refresh_token) {
        saveTokens(result.access_token, result.refresh_token);
        navigate('/student/dashboard');
      } else {
        setSelectedSequence([]);
        setError(result.error ?? 'Urutan gambar salah. Coba lagi.');
      }
    } catch {
      setSelectedSequence([]);
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginText = async () => {
    if (!textPassword) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await loginWithText(username, textPassword);
      if (result.success && result.access_token && result.refresh_token) {
        saveTokens(result.access_token, result.refresh_token);
        navigate('/student/dashboard');
      } else {
        setError(result.error ?? 'Kode siswa atau password salah.');
      }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };



  // ── Render ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {step === 'kode' ? (
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
            ) : (
              <Button variant="ghost" size="icon" onClick={goBack} data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Rocket className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">
                Apollo <span className="text-primary">Junior</span>
              </span>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center pt-16 px-4 py-12">
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait">



            {/* ── Step: Kode Siswa ──────────────────────────── */}
            {step === 'kode' && (
              <motion.div key="kode" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-8">
                  <h1 className="text-2xl font-bold mb-2 text-foreground">Masukkan Kode Siswa</h1>
                  <p className="text-muted-foreground text-sm">Kode dari gurumu, contoh: 12345</p>
                </div>
                <Card className="bg-card border-border">
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <Label htmlFor="kodeSiswa" className="text-foreground">Kode Siswa</Label>
                      <Input
                        id="kodeSiswa"
                        placeholder="Contoh: 12345"
                        value={username}
                        onChange={e => { setUsername(e.target.value.toUpperCase()); setError(null); }}
                        onKeyDown={e => e.key === 'Enter' && handleCheckStudent()}
                        className="text-center text-2xl tracking-widest font-mono mt-1 bg-muted border-border"
                        maxLength={10}
                        autoFocus
                        data-testid="input-username"
                      />
                    </div>
                    {error && (
                      <div className="flex items-start gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-3">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{error}</span>
                      </div>
                    )}
                    <Button className="w-full" onClick={handleCheckStudent} disabled={username.length < 3 || isLoading} data-testid="button-continue">
                      {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Mengecek...</> : <><Check className="w-4 h-4 mr-2" />Lanjut</>}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* ── Step: Image Password (Level 1–6) ─────────── */}
            {step === 'image' && (
              <motion.div key="image" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-6">
                  <h1 className="text-2xl font-bold mb-1 text-foreground">Pilih 3 Gambar Rahasia</h1>

                  <p className="text-muted-foreground text-sm mt-1">Pilih dalam urutan yang benar</p>
                </div>
                {/* Sequence slots */}
                <div className="flex justify-center gap-3 mb-6">
                  {[0, 1, 2].map(idx => {
                    const id = selectedSequence[idx];
                    const pic = id ? PICTURE_PASSWORD_OPTIONS.find(p => p.id === id) : null;
                    return (
                      <motion.div key={idx} initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                        className={`w-14 h-14 rounded-xl border-2 border-dashed flex items-center justify-center text-2xl relative ${pic ? 'border-primary bg-primary/10' : 'border-muted-foreground/30 bg-muted/50'}`}
                      >
                        {pic ? (
                          <>
                            <img src={pic.image_url} alt={pic.name} className="w-8 h-8 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling!.classList.remove('hidden'); }} />
                            <span className="hidden text-2xl">{pic.emoji}</span>
                            <button onClick={() => setSelectedSequence(prev => prev.filter(s => s !== id))}
                              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center">
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          <span className="text-muted-foreground/50 text-base font-bold">{idx + 1}</span>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
                {/* Grid */}
                <div className="grid grid-cols-4 gap-3">
                  {shuffledPictures.map(pic => {
                    const isSelected = selectedSequence.includes(pic.id);
                    const seqIdx = selectedSequence.indexOf(pic.id);
                    return (
                      <motion.div key={pic.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <div onClick={() => !isLoading && handleImageSelect(pic.id)}
                          className={`aspect-square rounded-xl flex flex-col items-center justify-center cursor-pointer text-2xl relative transition-all ${isSelected ? 'bg-primary/20 ring-2 ring-primary' : 'bg-muted hover:bg-muted/70'} ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
                          data-testid={`picture-${pic.id}`}
                        >
                          <img src={pic.image_url} alt={pic.name} className="w-10 h-10 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling!.classList.remove('hidden'); }} />
                          <span className="hidden text-2xl">{pic.emoji}</span>
                          <span className="text-[9px] text-muted-foreground mt-0.5">{pic.name}</span>
                          {isSelected && (
                            <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                              {seqIdx + 1}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                <div className="mt-4 text-center">
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
                      <Loader2 className="w-4 h-4 animate-spin" /><span>Memeriksa...</span>
                    </div>
                  ) : error ? (
                    <div className="flex items-center justify-center gap-2 text-destructive text-sm">
                      <AlertCircle className="w-4 h-4" /><span>{error}</span>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {selectedSequence.length === 3 ? '✅ Selesai! Sedang memeriksa...' : `Pilih ${3 - selectedSequence.length} gambar lagi`}
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {/* ── Step: Text Password (Level 6–12) ─────────── */}
            {step === 'text' && (
              <motion.div key="text" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-center text-foreground">Masukkan Password</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center text-sm text-muted-foreground bg-muted/50 rounded-lg p-2">
                      Kode siswa: <span className="font-mono font-bold text-foreground">{username}</span>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="textPassword" className="text-foreground">Password</Label>
                      <Input id="textPassword" type="password" placeholder="Masukkan password"
                        value={textPassword}
                        onChange={e => { setTextPassword(e.target.value); setError(null); }}
                        onKeyDown={e => e.key === 'Enter' && handleLoginText()}
                        className="bg-muted border-border" autoFocus data-testid="input-password"
                      />
                    </div>
                    {error && (
                      <div className="flex items-start gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-3">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{error}</span>
                      </div>
                    )}
                    <Button className="w-full" onClick={handleLoginText} disabled={!textPassword || isLoading} data-testid="button-login">
                      {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Masuk...</> : <><Check className="w-4 h-4 mr-2" />Masuk</>}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}



          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
