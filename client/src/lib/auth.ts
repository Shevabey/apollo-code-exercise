// Auth abstraction layer for Apollo Junior
// Slice 3: Real API calls via gateway
// Aligned with Postman collection: Junior.postman_collection.json

import { type AuthPin } from '@/data/mock';
import { apiGet, apiPost, ApiError } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CheckStudentResult {
    found: boolean;
    has_image_pin: boolean;   // true → login dengan gambar (SD)
    has_password: boolean;    // true → login dengan password (SMP/SMA)
}

export interface LoginUser {
    id: string;
    tenant_id: string;
    username: string;
    display_name: string;
    avatar_url: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface AuthResult {
    success: boolean;
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: LoginUser;
    error?: string;
}

// Login response shape from backend
interface LoginResponseData {
    user: LoginUser;
    access_token: string;
    refresh_token: string;
    expires_in: number;
    message: string;
}

// Auth methods response
interface AuthMethodsData {
    has_image_pin: boolean;
    has_password: boolean;
}

// ─── User Store ───────────────────────────────────────────────────────────────
const USER_KEY = 'apollo_user';

export function saveUser(user: LoginUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getUser(): LoginUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
}

export function clearUser(): void {
    localStorage.removeItem(USER_KEY);
}

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * Get available auth pin images.
 * API: GET /junior/auth/pins
 */
export async function getAuthPins(): Promise<AuthPin[]> {
    try {
        const data = await apiGet<AuthPin[]>('/junior/auth/pins');
        return data.filter(p => p.is_active);
    } catch (err) {
        console.error('[getAuthPins] API error, returning empty:', err);
        return [];
    }
}

/**
 * Step 1: Check auth methods for a username.
 * API: GET /junior/auth/auth-methods/:username
 */
export async function checkStudent(username: string): Promise<CheckStudentResult> {
    try {
        const data = await apiGet<AuthMethodsData>(`/junior/auth/auth-methods/${encodeURIComponent(username)}`);
        return {
            found: true,
            has_image_pin: data.has_image_pin,
            has_password: data.has_password,
        };
    } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
            return { found: false, has_image_pin: false, has_password: false };
        }
        console.error('[checkStudent] API error:', err);
        throw err;
    }
}

/**
 * Step 2a: Login with 3-image pin sequence (SD).
 * API: POST /junior/auth/login
 * Body: { username, pin: [uuid, uuid, uuid] }
 */
export async function loginWithImage(
    username: string,
    pin: string[],
): Promise<AuthResult> {
    try {
        const data = await apiPost<LoginResponseData>('/junior/auth/login', { username, pin });
        saveUser(data.user);
        return {
            success: true,
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_in: data.expires_in,
            user: data.user,
        };
    } catch (err) {
        const message = err instanceof ApiError
            ? err.meta.message
            : 'Terjadi kesalahan. Coba lagi.';
        return { success: false, error: message };
    }
}

/**
 * Step 2b: Login with text password (SMP/SMA).
 * API: POST /junior/auth/login-password
 * Body: { username, password }
 */
export async function loginWithText(
    username: string,
    password: string,
): Promise<AuthResult> {
    try {
        const data = await apiPost<LoginResponseData>('/junior/auth/login-password', { username, password });
        saveUser(data.user);
        return {
            success: true,
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_in: data.expires_in,
            user: data.user,
        };
    } catch (err) {
        const message = err instanceof ApiError
            ? err.meta.message
            : 'Terjadi kesalahan. Coba lagi.';
        return { success: false, error: message };
    }
}

// ─── Educator/Admin Auth (SSO via Zitadel) ───────────────────────────────────
// Guru/Admin login via Identity SSO (Zitadel), bukan Junior API.
// Flow: ssoLogin() → redirect to Zitadel → /callback → sso_token

import { ssoLogin } from '@/lib/sso';

/**
 * Educator / Admin login — redirects to Zitadel SSO
 * After login, Zitadel redirects to /callback page that handles the token
 */
export async function loginWithEducator(): Promise<void> {
    await ssoLogin();
    // Note: this function does NOT return — browser redirects to Zitadel
}


// ─── Register Student (Admin action) ─────────────────────────────────────────

export interface RegisterResult {
    success: boolean;
    user?: LoginUser;
    error?: string;
}

/**
 * Register student with image pin (SD).
 * API: POST /junior/auth/register
 * Body: { username, pin: [uuid, uuid, uuid], display_name, avatar_url? }
 */
export async function registerWithPin(data: {
    username: string;
    pin: string[];
    display_name: string;
    avatar_url?: string;
}): Promise<RegisterResult> {
    try {
        const user = await apiPost<LoginUser>('/junior/auth/register', data);
        return { success: true, user };
    } catch (err) {
        const message = err instanceof ApiError
            ? err.meta.message
            : 'Gagal mendaftarkan siswa. Coba lagi.';
        return { success: false, error: message };
    }
}

/**
 * Register student with text password (SMP/SMA).
 * API: POST /junior/auth/register-password
 * Body: { username, display_name, password }
 */
export async function registerWithPassword(data: {
    username: string;
    display_name: string;
    password: string;
}): Promise<RegisterResult> {
    try {
        const user = await apiPost<LoginUser>('/junior/auth/register-password', data);
        return { success: true, user };
    } catch (err) {
        const message = err instanceof ApiError
            ? err.meta.message
            : 'Gagal mendaftarkan siswa. Coba lagi.';
        return { success: false, error: message };
    }
}

