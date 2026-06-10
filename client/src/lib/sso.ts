// Apollo Junior — Zitadel SSO (OIDC)
// Handles educator/admin login via Identity Service
// Based on @apollo/kit/auth pattern

import { UserManager, type User, WebStorageStateStore, type UserManagerSettings } from 'oidc-client-ts';

// ─── Dev Mode Flag ────────────────────────────────────────────────────────────
// Set VITE_SSO_DISABLED=true in .env to bypass Zitadel authentication
const SSO_DISABLED = import.meta.env.VITE_SSO_DISABLED === 'true';

// Mock user untuk development
const MOCK_DEV_USER: User = {
    access_token: 'dev-mock-token',
    token_type: 'Bearer',
    scope: 'openid profile email',
    profile: {
        iss: 'dev',
        sub: 'dev-user-123',
        name: 'Developer (Dev Mode)',
        email: 'dev@apollohub.local',
        email_verified: true,
        given_name: 'Developer',
        family_name: 'Dev Mode',
        picture: '',
    },
    expires_in: 86400,
    expired: false,
    scopes: ['openid', 'profile', 'email'],
    toStorageString: function() { return JSON.stringify(this); },
    id_token: 'dev-mock-id-token',
};

// ─── Config ───────────────────────────────────────────────────────────────────

export interface SsoConfig {
    authority: string;
    client_id: string;
    redirect_uri: string;
    post_logout_redirect_uri: string;
    response_type?: string;
    scope?: string;
}

function getEnvConfig(): SsoConfig {
    return {
        authority: import.meta.env.VITE_ZITADEL_AUTHORITY || 'https://auth.apollohub.my.id',
        client_id: import.meta.env.VITE_ZITADEL_CLIENT_ID || '',
        redirect_uri: import.meta.env.VITE_ZITADEL_REDIRECT_URI || `${window.location.origin}/callback`,
        post_logout_redirect_uri: import.meta.env.VITE_ZITADEL_POST_LOGOUT_URI || window.location.origin,
    };
}

// ─── User Manager ─────────────────────────────────────────────────────────────

let userManager: UserManager | null = null;

export function createAuthManager(config?: SsoConfig): UserManager {
    const finalConfig = config || getEnvConfig();

    const settings: UserManagerSettings = {
        authority: finalConfig.authority,
        client_id: finalConfig.client_id,
        redirect_uri: finalConfig.redirect_uri,
        post_logout_redirect_uri: finalConfig.post_logout_redirect_uri,
        response_type: finalConfig.response_type || 'code',
        scope: finalConfig.scope || 'openid profile email urn:zitadel:iam:user:resourceowner',
        userStore: new WebStorageStateStore({ store: window.localStorage }),
    };

    userManager = new UserManager(settings);
    return userManager;
}

function getManager(): UserManager {
    if (!userManager) {
        createAuthManager();
    }
    return userManager!;
}

// ─── SSO Functions ────────────────────────────────────────────────────────────

/**
 * Redirect to Zitadel login page
 */
export async function ssoLogin(): Promise<void> {
    const config = getEnvConfig();
    if (!config.client_id) {
        console.error('[SSO] VITE_ZITADEL_CLIENT_ID is empty! Check your .env file and restart the dev server.');
        throw new Error('client_id belum dikonfigurasi. Pastikan file .env sudah benar dan restart dev server.');
    }
    console.log('[SSO] Redirecting to Zitadel. Authority:', config.authority, 'Client ID:', config.client_id);
    const mgr = getManager();
    await mgr.signinRedirect();
}

/**
 * Handle callback after Zitadel redirect back to /callback
 */
export async function handleSsoCallback(): Promise<User> {
    const mgr = getManager();
    const user = await mgr.signinRedirectCallback();
    return user;
}

/**
 * Get current SSO user from localStorage
 */
export async function getSsoUser(): Promise<User | null> {
    // Dev mode bypass — return mock user
    if (SSO_DISABLED) {
        console.log('[SSO] DEV MODE: Returning mock user (SSO disabled)');
        return MOCK_DEV_USER;
    }
    const mgr = getManager();
    return await mgr.getUser();
}

/**
 * Get SSO token for admin API calls (sso_token)
 * Backend expects id_token from Zitadel, not access_token
 */
export async function getSsoToken(): Promise<string | null> {
    const user = await getSsoUser();
    if (SSO_DISABLED) {
        console.log('[SSO] DEV MODE: Returning mock token (SSO disabled)');
        return MOCK_DEV_USER.id_token || null;
    }
    return user?.id_token || null;
}

/**
 * Check if SSO user is authenticated
 */
export async function isSsoAuthenticated(): Promise<boolean> {
    // Dev mode bypass — always authenticated
    if (SSO_DISABLED) {
        console.log('[SSO] DEV MODE: Full access granted (SSO disabled)');
        return true;
    }
    const user = await getSsoUser();
    return !!user && !user.expired;
}

/**
 * Logout — redirect to Zitadel end session
 */
export async function ssoLogout(): Promise<void> {
    const mgr = getManager();
    await mgr.signoutRedirect();
}

/**
 * Remove SSO user from storage (local logout only)
 */
export async function removeSsoUser(): Promise<void> {
    const mgr = getManager();
    await mgr.removeUser();
}
