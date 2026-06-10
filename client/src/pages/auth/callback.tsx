import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { handleSsoCallback } from '@/lib/sso';
import { Loader2 } from 'lucide-react';

/**
 * OIDC Callback Page — handles redirect from Zitadel after login
 * Route: /callback
 */
export default function CallbackPage() {
    const [, navigate] = useLocation();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const processCallback = async () => {
            try {
                const user = await handleSsoCallback();

                if (!user?.access_token) {
                    setError('Login gagal: token tidak ditemukan');
                    return;
                }

                const profile = user.profile as Record<string, unknown>;

                // Log all claim keys to help debug role detection
                console.log('[SSO Callback] Profile claims:', Object.keys(profile));
                console.log('[SSO Callback] Full profile:', profile);

                // Backend confirmed: use 'urn:zitadel:iam:org:project:role' (SINGULAR)
                const rawRole = (
                    profile['urn:zitadel:iam:org:project:role'] ||
                    profile['urn:zitadel:iam:org:project:roles'] ||
                    profile['roles'] ||
                    {}
                ) as Record<string, unknown> | string[] | string;

                console.log('[SSO Callback] Raw role value:', rawRole, 'type:', typeof rawRole);

                // Normalize roles into a flat string array
                let roleList: string[] = [];
                if (Array.isArray(rawRole)) {
                    roleList = rawRole as string[];
                } else if (typeof rawRole === 'string') {
                    roleList = [rawRole];
                } else if (typeof rawRole === 'object') {
                    // Zitadel object format: { "educator": { "orgId": "..." }, ... }
                    roleList = Object.keys(rawRole);
                }

                console.log('[SSO Callback] Detected roles:', roleList);

                // Route based on role
                if (roleList.some(r => r.toLowerCase().includes('educator') || r.toLowerCase().includes('guru'))) {
                    navigate('/educator/dashboard', { replace: true });
                } else if (roleList.some(r => r.toLowerCase().includes('admin') || r.toLowerCase().includes('superadmin'))) {
                    navigate('/admin/dashboard', { replace: true });
                } else {
                    const email = (profile.email as string) || '';
                    console.warn('[SSO Callback] No role found, defaulting to educator. Email:', email);
                    navigate('/educator/dashboard', { replace: true });
                }

            } catch (err) {
                console.error('[SSO Callback] Error:', err);
                setError(err instanceof Error ? err.message : 'Login gagal');
            }
        };

        processCallback();
    }, [navigate]);

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="text-center space-y-4">
                    <div className="text-destructive text-lg font-medium">❌ {error}</div>
                    <button
                        onClick={() => navigate('/auth/login')}
                        className="text-primary underline"
                    >
                        Kembali ke Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="text-center space-y-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
                <p className="text-muted-foreground">Memproses login...</p>
            </div>
        </div>
    );
}
