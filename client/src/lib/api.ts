// Apollo Junior — API Helper
// Base fetch wrapper for all backend API calls

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// ─── Types ────────────────────────────────────────────────────────────────────

/** Standard backend response envelope */
export interface ApiResponse<T> {
    reqId: string;
    meta: {
        success: boolean;
        message: string;
    };
    data: T;
}

export class ApiError extends Error {
    constructor(
        public status: number,
        public meta: { success: boolean; message: string },
        public reqId?: string,
    ) {
        super(meta.message);
        this.name = 'ApiError';
    }
}

// ─── Fetch Helpers ────────────────────────────────────────────────────────────

/**
 * GET request (no auth)
 */
export async function apiGet<T>(path: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`);
    return handleResponse<T>(res);
}

/**
 * GET request with bearer token
 */
export async function apiGetAuth<T>(path: string, token: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return handleResponse<T>(res);
}

/**
 * POST request (no auth, JSON body)
 */
export async function apiPost<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    return handleResponse<T>(res);
}

/**
 * POST request with bearer token
 */
export async function apiPostAuth<T>(path: string, body: unknown, token: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });
    return handleResponse<T>(res);
}

/**
 * PUT request with bearer token
 */
export async function apiPutAuth<T>(path: string, body: unknown, token: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });
    return handleResponse<T>(res);
}

/**
 * DELETE request with bearer token
 */
export async function apiDeleteAuth<T>(path: string, token: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
    });
    return handleResponse<T>(res);
}

// ─── Response Handler ─────────────────────────────────────────────────────────

async function handleResponse<T>(res: Response): Promise<T> {
    const json = await res.json() as ApiResponse<T>;

    if (!res.ok || !json.meta?.success) {
        throw new ApiError(
            res.status,
            json.meta || { success: false, message: `HTTP ${res.status}` },
            json.reqId,
        );
    }

    return json.data;
}
