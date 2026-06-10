import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Settings, LogOut, Loader2 } from "lucide-react";
import { getSsoUser, ssoLogout, isSsoAuthenticated } from "@/lib/sso";
import { getUser } from "@/lib/auth";

interface UserMenuProps {
    compact?: boolean;
}

interface DisplayUser {
    name: string;
    sub: string;
    avatar?: string;
    isSso: boolean;
}

export function UserMenu({ compact = false }: UserMenuProps) {
    const [, navigate] = useLocation();
    const [displayUser, setDisplayUser] = useState<DisplayUser | null>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        const load = async () => {
            // Try SSO first (admin/educator)
            const ssoOk = await isSsoAuthenticated();
            if (ssoOk) {
                const ssoUser = await getSsoUser();
                if (ssoUser) {
                    setDisplayUser({
                        name: ssoUser.profile?.name || ssoUser.profile?.email || 'Admin',
                        sub: ssoUser.profile?.sub || '',
                        avatar: ssoUser.profile?.picture,
                        isSso: true,
                    });
                    return;
                }
            }
            // Fallback: student JWT
            const studentUser = getUser();
            if (studentUser) {
                setDisplayUser({
                    name: studentUser.display_name || studentUser.username,
                    sub: studentUser.username,
                    avatar: studentUser.avatar_url,
                    isSso: false,
                });
            }
        };
        load();
    }, []);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            if (displayUser?.isSso) {
                await ssoLogout();
                // ssoLogout does a redirect, so no navigate needed
            } else {
                localStorage.removeItem('apollo_user');
                localStorage.removeItem('apollo_token');
                navigate('/auth/login', { replace: true });
            }
        } catch {
            navigate('/', { replace: true });
        } finally {
            setIsLoggingOut(false);
        }
    };

    const initials = displayUser?.name?.charAt(0).toUpperCase() || '?';

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className={`gap-2 ${compact ? "h-9 w-9 p-0" : "h-9 px-2"}`}
                    data-testid="button-user-menu"
                >
                    <div className="relative">
                        <Avatar className="h-7 w-7">
                            {displayUser?.avatar && <img src={displayUser.avatar} alt={displayUser.name} className="h-full w-full object-cover rounded-full" />}
                            <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                    </div>
                    {!compact && (
                        <span className="text-sm font-medium hidden sm:inline text-foreground">
                            {displayUser?.name?.split(" ")[0] || '...'}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{displayUser?.name || '...'}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {displayUser?.isSso ? '🔐 Apollo Hub (SSO)' : `👤 ${displayUser?.sub || ''}`}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {!displayUser?.isSso && (
                    <DropdownMenuItem
                        className="cursor-pointer gap-2"
                        onClick={() => navigate('/student/progress')}
                    >
                        <User className="w-4 h-4" />
                        Profil Saya
                    </DropdownMenuItem>
                )}
                {displayUser?.isSso && (
                    <DropdownMenuItem
                        className="cursor-pointer gap-2"
                        onClick={() => navigate('/admin/settings')}
                    >
                        <Settings className="w-4 h-4" />
                        Pengaturan
                    </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                >
                    {isLoggingOut
                        ? <><Loader2 className="w-4 h-4 animate-spin" /> Keluar...</>
                        : <><LogOut className="w-4 h-4" /> Keluar</>
                    }
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
