import { useState, useRef, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
    ArrowLeft,
    Rocket,
    Save,
    RefreshCw,
    Printer,
    Loader2,
    Image,
    Lock,
    Eye,
    EyeOff,
    FileSpreadsheet,
    Upload,
    CheckCircle,
    XCircle,
    Download,
    AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
    PICTURE_PASSWORD_OPTIONS,
    generatePicturePassword,
    getPictureById,
    type GradeLevel
} from "@/data/mock";
import { registerWithPin, registerWithPassword } from "@/lib/auth";
import { bulkImportStudents, type BulkImportResult } from "@/lib/admin-api";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

/** level 1-6 = SD (PIN), 7-12 = SMP/SMA (Password) */
function isSD(level: number) { return level <= 6; }

export default function AdminStudentNewPage() {
    const [, navigate] = useLocation();

    const [formData, setFormData] = useState({
        nisn: '',
        name: '',
        level: 4 as GradeLevel,
        className: '',
    });

    // PIN state (SD)
    const [picturePassword, setPicturePassword] = useState<string[]>(generatePicturePassword());

    // Password state (SMP/SMA)
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [studentCode] = useState(() => Math.floor(10000 + Math.random() * 90000).toString());
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    // ─── Bulk Import State ──────────────────────────────────────────────────────
    const [bulkFile, setBulkFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isBulkUploading, setIsBulkUploading] = useState(false);
    const [bulkResult, setBulkResult] = useState<BulkImportResult | null>(null);
    const [bulkError, setBulkError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
            setBulkFile(file);
            setBulkResult(null);
            setBulkError(null);
        } else {
            setBulkError('File harus berformat .xlsx atau .xls');
        }
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setBulkFile(file);
            setBulkResult(null);
            setBulkError(null);
        }
    };

    const handleBulkUpload = async () => {
        if (!bulkFile) return;
        setIsBulkUploading(true);
        setBulkResult(null);
        setBulkError(null);
        try {
            const result = await bulkImportStudents(bulkFile);
            setBulkResult(result);
            if (result.success_count > 0) {
                toast({ title: 'Import Selesai', description: `${result.success_count} siswa berhasil diimport.` });
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Gagal mengimport file.';
            setBulkError(msg);
            toast({ title: 'Import Gagal', description: msg, variant: 'destructive' });
        } finally {
            setIsBulkUploading(false);
        }
    };

    const handleLevelChange = (value: string) => {
        setFormData(prev => ({ ...prev, level: Number(value) as GradeLevel }));
        // Reset credentials when switching mode
        setPicturePassword(generatePicturePassword());
        setPassword('');
        setConfirmPassword('');
    };

    const handleRegeneratePin = () => setPicturePassword(generatePicturePassword());

    const isFormValid = () => {
        if (!formData.name || !formData.nisn || !formData.className) return false;
        if (isSD(formData.level)) {
            return picturePassword.length === 3;
        } else {
            return password.length >= 6 && password === confirmPassword;
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            let result;
            if (isSD(formData.level)) {
                result = await registerWithPin({
                    username: studentCode,
                    pin: picturePassword,
                    display_name: formData.name,
                });
            } else {
                result = await registerWithPassword({
                    username: studentCode,
                    display_name: formData.name,
                    password,
                });
            }

            if (result.success) {
                toast({ title: 'Berhasil!', description: `Siswa ${formData.name} berhasil didaftarkan.` });
                navigate('/admin/students');
            } else {
                toast({ title: 'Gagal', description: result.error || 'Gagal mendaftarkan siswa.', variant: 'destructive' });
            }
        } catch {
            toast({ title: 'Error', description: 'Terjadi kesalahan. Coba lagi.', variant: 'destructive' });
        } finally {
            setIsSaving(false);
        }
    };

    const renderPinGrid = () => (
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {PICTURE_PASSWORD_OPTIONS.map((pic) => {
                const isSelected = picturePassword.includes(pic.id);
                const selectedIndex = picturePassword.indexOf(pic.id);
                return (
                    <button
                        key={pic.id}
                        type="button"
                        onClick={() => {
                            if (isSelected) {
                                setPicturePassword(prev => prev.filter(p => p !== pic.id));
                            } else if (picturePassword.length < 3) {
                                setPicturePassword(prev => [...prev, pic.id]);
                            }
                        }}
                        className={`relative aspect-square rounded-lg border-2 flex items-center justify-center text-2xl transition-all ${isSelected
                            ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                            : 'border-border bg-muted hover:bg-muted/70 hover:border-muted-foreground/30'
                            }`}
                    >
                        {pic.emoji}
                        {isSelected && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                                {selectedIndex + 1}
                            </div>
                        )}
                    </button>
                );
            })}
        </div>
    );

    const renderSelectedPin = () => (
        <div className="flex gap-3 justify-center">
            {[0, 1, 2].map((idx) => {
                const picId = picturePassword[idx];
                const pic = picId ? getPictureById(picId) : null;
                return (
                    <div
                        key={idx}
                        className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center text-3xl ${pic
                            ? 'border-primary bg-primary/10'
                            : 'border-dashed border-muted-foreground/30 bg-muted'
                            }`}
                    >
                        {pic ? pic.emoji : (idx + 1)}
                    </div>
                );
            })}
        </div>
    );

    const sdMode = isSD(formData.level);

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
                <div className="container mx-auto max-w-2xl">
                    {/* Title with Back Button */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 flex items-center gap-3"
                    >
                        <Link href="/admin/students">
                            <Button variant="ghost" size="icon" className="shrink-0" data-testid="button-back">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <h1 className="text-2xl font-bold text-foreground">Tambah Siswa</h1>
                    </motion.div>

                    <Tabs defaultValue="manual">
                        <TabsList className="mb-6 w-full">
                            <TabsTrigger value="manual" className="flex-1 gap-2">
                                <Save className="w-4 h-4" /> Tambah Manual
                            </TabsTrigger>
                            <TabsTrigger value="bulk" className="flex-1 gap-2">
                                <FileSpreadsheet className="w-4 h-4" /> Import XLSX
                            </TabsTrigger>
                        </TabsList>

                        {/* ── BULK IMPORT TAB ────────────────────────────────── */}
                        <TabsContent value="bulk">
                            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                                <Card className="bg-card border-border mb-6">
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-foreground flex items-center gap-2">
                                                <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
                                                Import Siswa dari XLSX
                                            </CardTitle>
                                            <a
                                                href="/template-siswa.xlsx"
                                                download
                                                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                Template XLSX
                                            </a>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-5">
                                        {/* Format info */}
                                        <div className="rounded-lg bg-muted/50 border border-border p-3 text-sm space-y-1">
                                            <p className="font-medium text-foreground">Format kolom XLSX:</p>
                                            <div className="font-mono text-xs text-muted-foreground grid grid-cols-4 gap-2 mt-1">
                                                <span className="bg-muted rounded px-1 py-0.5">name</span>
                                                <span className="bg-muted rounded px-1 py-0.5">username</span>
                                                <span className="bg-muted rounded px-1 py-0.5">auth_type</span>
                                                <span className="bg-muted rounded px-1 py-0.5">pass</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                <strong>auth_type:</strong> <code>password</code> atau <code>pin</code> &nbsp;|&nbsp;
                                                <strong>pass (pin):</strong> <code>cat-1;dog-1;bird-1</code>
                                            </p>
                                        </div>

                                        {/* Drop zone */}
                                        <div
                                            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                            onDragLeave={() => setIsDragging(false)}
                                            onDrop={handleDrop}
                                            onClick={() => fileInputRef.current?.click()}
                                            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${isDragging
                                                ? 'border-primary bg-primary/5'
                                                : bulkFile
                                                    ? 'border-emerald-500 bg-emerald-500/5'
                                                    : 'border-border hover:border-muted-foreground/40'
                                                }`}
                                        >
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept=".xlsx,.xls"
                                                className="hidden"
                                                onChange={handleFileChange}
                                                data-testid="input-bulk-file"
                                            />
                                            {bulkFile ? (
                                                <>
                                                    <FileSpreadsheet className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                                                    <p className="font-medium text-foreground">{bulkFile.name}</p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {(bulkFile.size / 1024).toFixed(1)} KB · Klik untuk ganti file
                                                    </p>
                                                </>
                                            ) : (
                                                <>
                                                    <Upload className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" />
                                                    <p className="text-muted-foreground">Drag & drop file XLSX di sini</p>
                                                    <p className="text-xs text-muted-foreground mt-1">atau klik untuk pilih file</p>
                                                </>
                                            )}
                                        </div>

                                        {/* Upload button */}
                                        <Button
                                            className="w-full gap-2"
                                            disabled={!bulkFile || isBulkUploading}
                                            onClick={handleBulkUpload}
                                            data-testid="button-bulk-upload"
                                        >
                                            {isBulkUploading
                                                ? <><Loader2 className="w-4 h-4 animate-spin" />Mengimport...</>
                                                : <><Upload className="w-4 h-4" />Upload & Import</>}
                                        </Button>

                                        {/* Error banner */}
                                        {bulkError && (
                                            <div className="flex items-start gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-3">
                                                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                                <span>{bulkError}</span>
                                            </div>
                                        )}

                                        {/* Result */}
                                        {bulkResult && (
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-3 gap-3 text-center">
                                                    <div className="rounded-lg bg-muted p-3">
                                                        <p className="text-2xl font-bold">{bulkResult.total_rows}</p>
                                                        <p className="text-xs text-muted-foreground">Total Baris</p>
                                                    </div>
                                                    <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3">
                                                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{bulkResult.success_count}</p>
                                                        <p className="text-xs text-muted-foreground">Berhasil</p>
                                                    </div>
                                                    <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3">
                                                        <p className="text-2xl font-bold text-destructive">{bulkResult.failed_count}</p>
                                                        <p className="text-xs text-muted-foreground">Gagal</p>
                                                    </div>
                                                </div>

                                                {(bulkResult.errors?.length ?? 0) > 0 && (
                                                    <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 space-y-1">
                                                        <p className="text-sm font-medium text-destructive flex items-center gap-1.5">
                                                            <XCircle className="w-4 h-4" /> Detail Error:
                                                        </p>
                                                        <ul className="space-y-1">
                                                            {(bulkResult.errors ?? []).map((err, i) => (
                                                                <li key={i} className="text-xs text-muted-foreground font-mono pl-2 border-l-2 border-destructive/30">
                                                                    {err}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {(bulkResult.success_count ?? 0) > 0 && (bulkResult.failed_count ?? 0) === 0 && (
                                                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm">
                                                        <CheckCircle className="w-4 h-4" />
                                                        Semua siswa berhasil diimport!
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </TabsContent>

                        {/* ── MANUAL FORM TAB ────────────────────────────────── */}
                        <TabsContent value="manual">

                            {/* Basic Info */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.05 }}
                            >
                                <Card className="bg-card border-border mb-6">
                                    <CardHeader>
                                        <CardTitle className="text-foreground">Informasi Siswa</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="nisn">NISN / Username</Label>
                                                <Input
                                                    id="nisn"
                                                    placeholder="Masukkan NISN"
                                                    value={formData.nisn}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, nisn: e.target.value }))}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Kode Siswa (Auto)</Label>
                                                <Input value={studentCode} disabled className="bg-muted font-mono" />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nama Lengkap</Label>
                                            <Input
                                                id="name"
                                                placeholder="Masukkan nama lengkap"
                                                value={formData.name}
                                                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                            />
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Jenjang</Label>
                                                <Select
                                                    value={String(formData.level)}
                                                    onValueChange={handleLevelChange}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Pilih jenjang" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectGroup>
                                                            <SelectLabel>SD (PIN Gambar)</SelectLabel>
                                                            {[1, 2, 3, 4, 5, 6].map(l => (
                                                                <SelectItem key={l} value={String(l)}>Kelas {l} SD</SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                        <SelectGroup>
                                                            <SelectLabel>SMP (Password Teks)</SelectLabel>
                                                            {[7, 8, 9].map(l => (
                                                                <SelectItem key={l} value={String(l)}>Kelas {l - 6} SMP</SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                        <SelectGroup>
                                                            <SelectLabel>SMA (Password Teks)</SelectLabel>
                                                            {[10, 11, 12].map(l => (
                                                                <SelectItem key={l} value={String(l)}>Kelas {l - 9} SMA</SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="className">Kelas</Label>
                                                <Input
                                                    id="className"
                                                    placeholder="Contoh: Kelas 4A"
                                                    value={formData.className}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, className: e.target.value }))}
                                                />
                                            </div>
                                        </div>

                                        {/* Auth method indicator */}
                                        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${sdMode
                                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                                            : 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                            }`}>
                                            {sdMode
                                                ? <><Image className="w-4 h-4" /> SD — Login menggunakan <strong className="mx-1">3 gambar (PIN)</strong></>
                                                : <><Lock className="w-4 h-4" /> SMP/SMA — Login menggunakan <strong className="mx-1">password teks</strong></>
                                            }
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>

                            {/* Credentials Section — switches based on level */}
                            <AnimatePresence mode="wait">
                                {sdMode ? (
                                    /* PIN GAMBAR (SD) */
                                    <motion.div
                                        key="pin"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -16 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Card className="bg-card border-border mb-6">
                                            <CardHeader>
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="text-foreground flex items-center gap-2">
                                                        <Image className="w-5 h-5 text-blue-500" />
                                                        PIN Gambar
                                                    </CardTitle>
                                                    <Button variant="outline" size="sm" onClick={handleRegeneratePin} className="gap-2">
                                                        <RefreshCw className="w-4 h-4" />
                                                        Acak Ulang
                                                    </Button>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-6">
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-4 text-center">
                                                        PIN terpilih (urutan penting):
                                                    </p>
                                                    {renderSelectedPin()}
                                                </div>
                                                <div className="border-t border-border pt-6">
                                                    <p className="text-sm text-muted-foreground mb-4">
                                                        Klik gambar untuk memilih (3 gambar):
                                                    </p>
                                                    {renderPinGrid()}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                ) : (
                                    /* PASSWORD TEKS (SMP/SMA) */
                                    <motion.div
                                        key="password"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -16 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Card className="bg-card border-border mb-6">
                                            <CardHeader>
                                                <CardTitle className="text-foreground flex items-center gap-2">
                                                    <Lock className="w-5 h-5 text-purple-500" />
                                                    Password Teks
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="password">Password</Label>
                                                    <div className="relative">
                                                        <Input
                                                            id="password"
                                                            type={showPassword ? 'text' : 'password'}
                                                            placeholder="Minimal 6 karakter"
                                                            value={password}
                                                            onChange={(e) => setPassword(e.target.value)}
                                                            className="pr-10"
                                                        />
                                                        <button
                                                            type="button"
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                            onClick={() => setShowPassword(v => !v)}
                                                        >
                                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
                                                    <div className="relative">
                                                        <Input
                                                            id="confirmPassword"
                                                            type={showPassword ? 'text' : 'password'}
                                                            placeholder="Ulangi password"
                                                            value={confirmPassword}
                                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                                            className="pr-10"
                                                        />
                                                    </div>
                                                    {confirmPassword && password !== confirmPassword && (
                                                        <p className="text-xs text-destructive">Password tidak cocok</p>
                                                    )}
                                                    {confirmPassword && password === confirmPassword && password.length >= 6 && (
                                                        <p className="text-xs text-emerald-600 dark:text-emerald-400">✓ Password cocok</p>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    Berikan password ini kepada siswa. Siswa bisa menggantinya nanti.
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Actions */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="flex flex-col sm:flex-row gap-3"
                            >
                                {sdMode && (
                                    <Button
                                        variant="outline"
                                        className="flex-1 gap-2"
                                        disabled={picturePassword.length < 3}
                                    >
                                        <Printer className="w-4 h-4" />
                                        Simpan & Cetak Kartu Login
                                    </Button>
                                )}
                                <Button
                                    className="flex-1 gap-2"
                                    onClick={handleSave}
                                    disabled={!isFormValid() || isSaving}
                                >
                                    {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</> : <><Save className="w-4 h-4" /> Simpan Siswa</>}
                                </Button>
                            </motion.div>
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    );
}
