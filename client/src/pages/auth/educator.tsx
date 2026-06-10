import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Loader2, AlertCircle, LogIn } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { loginWithEducator } from "@/lib/auth";

export default function EducatorLoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await loginWithEducator();
            // Browser redirects to Zitadel — this code won't continue
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal menghubungi server SSO.');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
                <div className="container mx-auto px-4 h-16 flex items-center gap-4">
                    <Link href="/auth/login">
                        <Button variant="ghost" size="icon" data-testid="button-back">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                            <BookOpen className="w-4 h-4 text-cyan-400" />
                        </div>
                        <span className="font-bold text-foreground">Masuk Guru & Admin</span>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="flex-1 flex items-center justify-center pt-16 px-4 py-12">
                <div className="w-full max-w-md">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="text-center mb-8">
                            <h1 className="text-2xl font-bold mb-2 text-foreground">Selamat Datang!</h1>
                            <p className="text-muted-foreground text-sm">
                                Masuk dengan akun Apollo Hub Anda
                            </p>
                        </div>

                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="text-center text-foreground text-lg">
                                    Login Guru & Admin
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-sm text-muted-foreground text-center">
                                    Anda akan diarahkan ke halaman login Apollo Hub (SSO) untuk masuk.
                                </p>

                                {error && (
                                    <div className="flex items-start gap-2 text-destructive text-sm bg-destructive/10 rounded-lg p-3">
                                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                        <span>{error}</span>
                                    </div>
                                )}

                                <Button
                                    className="w-full"
                                    onClick={handleLogin}
                                    disabled={isLoading}
                                    data-testid="button-login-sso"
                                >
                                    {isLoading
                                        ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Mengarahkan...</>
                                        : <><LogIn className="w-4 h-4 mr-2" />Masuk dengan Apollo Hub</>
                                    }
                                </Button>

                                <div className="text-xs text-muted-foreground/60 text-center border-t border-border pt-3">
                                    <p>Login melalui Apollo Hub Identity Service (SSO)</p>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
