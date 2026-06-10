// Protected Route — redirects to login if not authenticated
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { isSsoAuthenticated } from '@/lib/sso';
import { isLoggedIn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
    children: React.ReactNode;
    /** 'sso' for educator/admin (Zitadel), 'student' for student (JWT) */
    guard: 'sso' | 'student';
}

export function ProtectedRoute({ children, guard }: ProtectedRouteProps) {
    const [, navigate] = useLocation();
    const [checking, setChecking] = useState(true);
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        const check = async () => {
            if (guard === 'sso') {
                const ok = await isSsoAuthenticated();
                if (!ok) {
                    navigate('/auth/educator', { replace: true });
                    return;
                }
                setAllowed(true);
            } else {
                // student guard — check JWT token
                if (!isLoggedIn()) {
                    navigate('/auth/login', { replace: true });
                    return;
                }
                setAllowed(true);
            }
            setChecking(false);
        };
        check();
    }, [guard, navigate]);

    if (checking && !allowed) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return allowed ? <>{children}</> : null;
}
