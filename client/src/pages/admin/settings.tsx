import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
    ArrowLeft,
    Rocket,
    Building2,
    Bell,
    Shield,
    Palette,
    Save,
    Upload
} from "lucide-react";
import { motion } from "framer-motion";
import { MOCK_ADMIN } from "@/data/mock";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettingsPage() {
    const { toast } = useToast();
    const [orgName, setOrgName] = useState(MOCK_ADMIN.school);
    const [orgCode, setOrgCode] = useState("SD-MUH-5");
    const [notifyNewStudent, setNotifyNewStudent] = useState(true);
    const [notifyIdleStudent, setNotifyIdleStudent] = useState(true);
    const [autoApproveEducator, setAutoApproveEducator] = useState(false);
    const [requirePicturePassword, setRequirePicturePassword] = useState(true);

    const handleSave = () => {
        toast({
            title: "Pengaturan Disimpan",
            description: "Perubahan pengaturan berhasil disimpan.",
        });
    };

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
                <div className="container mx-auto max-w-3xl space-y-6">

                    {/* Title */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between"
                    >
                        <div className="flex items-start gap-3">
                            <Link href="/admin/dashboard">
                                <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
                                    <ArrowLeft className="w-5 h-5" />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">Pengaturan</h1>
                                <p className="text-muted-foreground">Kelola konfigurasi organisasi</p>
                            </div>
                        </div>
                        <Button onClick={handleSave} className="gap-2">
                            <Save className="w-4 h-4" />
                            Simpan
                        </Button>
                    </motion.div>

                    {/* Organization Info */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                    >
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Building2 className="w-5 h-5 text-primary" />
                                    Informasi Organisasi
                                </CardTitle>
                                <CardDescription>Data dasar sekolah/organisasi Anda</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-col sm:flex-row gap-4 items-start">
                                    {/* Logo */}
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-20 h-20 rounded-xl bg-muted border-2 border-dashed border-border flex items-center justify-center">
                                            <Building2 className="w-8 h-8 text-muted-foreground" />
                                        </div>
                                        <Button variant="outline" size="sm" className="gap-1">
                                            <Upload className="w-3 h-3" />
                                            Upload Logo
                                        </Button>
                                    </div>

                                    {/* Form */}
                                    <div className="flex-1 space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="orgName">Nama Sekolah</Label>
                                            <Input
                                                id="orgName"
                                                value={orgName}
                                                onChange={(e) => setOrgName(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="orgCode">Kode Organisasi</Label>
                                            <Input
                                                id="orgCode"
                                                value={orgCode}
                                                onChange={(e) => setOrgCode(e.target.value)}
                                                disabled
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Kode ini digunakan untuk registrasi guru
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Notifications */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Bell className="w-5 h-5 text-primary" />
                                    Notifikasi
                                </CardTitle>
                                <CardDescription>Pengaturan notifikasi untuk admin</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-foreground">Siswa Baru</p>
                                        <p className="text-sm text-muted-foreground">Terima notifikasi saat siswa baru ditambahkan</p>
                                    </div>
                                    <Switch
                                        checked={notifyNewStudent}
                                        onCheckedChange={setNotifyNewStudent}
                                    />
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-foreground">Siswa Tidak Aktif</p>
                                        <p className="text-sm text-muted-foreground">Terima notifikasi saat siswa tidak aktif &gt; 7 hari</p>
                                    </div>
                                    <Switch
                                        checked={notifyIdleStudent}
                                        onCheckedChange={setNotifyIdleStudent}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Security */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                    >
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Shield className="w-5 h-5 text-primary" />
                                    Keamanan
                                </CardTitle>
                                <CardDescription>Pengaturan akses dan keamanan</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-foreground">Auto-Approve Guru</p>
                                        <p className="text-sm text-muted-foreground">Guru langsung aktif tanpa perlu approval admin</p>
                                    </div>
                                    <Switch
                                        checked={autoApproveEducator}
                                        onCheckedChange={setAutoApproveEducator}
                                    />
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-foreground">Wajib Picture Password</p>
                                        <p className="text-sm text-muted-foreground">Siswa Level 1-4 wajib menggunakan picture password</p>
                                    </div>
                                    <Switch
                                        checked={requirePicturePassword}
                                        onCheckedChange={setRequirePicturePassword}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Appearance */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Palette className="w-5 h-5 text-primary" />
                                    Tampilan
                                </CardTitle>
                                <CardDescription>Kustomisasi tampilan untuk siswa</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-4 gap-3">
                                    {['bg-primary', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500'].map((color, i) => (
                                        <button
                                            key={i}
                                            className={`w-full aspect-square rounded-xl ${color} ${i === 0 ? 'ring-2 ring-offset-2 ring-primary' : ''} transition-all hover:scale-105`}
                                        />
                                    ))}
                                </div>
                                <p className="text-xs text-muted-foreground mt-3 text-center">
                                    Warna tema untuk halaman siswa
                                </p>
                            </CardContent>
                        </Card>
                    </motion.div>

                </div>
            </main>
        </div>
    );
}
