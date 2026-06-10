// Apollo Junior — Admin API
// All endpoints require sso_token (Zitadel access_token)

import { apiGetAuth, apiPostAuth, apiPutAuth, apiDeleteAuth, ApiError } from '@/lib/api';
import { getSsoToken } from '@/lib/sso';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ApiUser {
    id: string;
    tenant_id: string;
    username: string;
    display_name: string;
    avatar_url?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface ApiClassroom {
    id: string;
    name: string;
    description?: string;
    alias?: string;
    grade_type: 'SD' | 'SMP' | 'SMA';
    grade_level: number;
    created_by: string;
    tenant_id: string;
    modules?: ApiClassroomModule[];
    students?: ApiClassroomStudent[];
}

export interface ApiClassroomModule {
    id: string;
    classroom_id: string;
    module_id: string;
    order: number;
    module_name: string;
}

export interface ApiClassroomStudent {
    id: string;
    classroom_id: string;
    user_id: string;
    joined_at: string;
    username: string;
    display_name: string;
    avatar_url?: string;
}

export interface ApiModule {
    id: string;
    name: string;
    description?: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    behavior_type: 'MAZE' | 'PIXEL_ART' | 'MUSIC' | 'POSE';
    grade_type: 'SD' | 'SMP' | 'SMA';
    grade_level: number;
    is_official: boolean;
    created_by: string;
}

export interface UsersResponse {
    users: ApiUser[];
    total_count: number;
    page: number;
    page_size: number;
}

export interface ClassroomsResponse {
    classrooms: ApiClassroom[];
    total_count: number;
    page: number;
    page_size: number;
}

export interface BulkImportResult {
    total_rows: number;
    success_count: number;
    failed_count: number;
    errors: string[];
}

// ─── Token Helper ─────────────────────────────────────────────────────────────

async function getToken(): Promise<string> {
    const token = await getSsoToken();
    console.log('[Admin API] token preview:', token ? token.substring(0, 50) + '...' : 'NULL');
    if (!token) throw new Error('Belum login. Silakan login via SSO.');
    return token;
}

// ─── Users / Students ──────────────────────────────────────────────────────────

/**
 * GET /junior/users — list all users (students + educators)
 */
export async function listUsers(params?: {
    page?: number;
    page_size?: number;
    search?: string;
}): Promise<UsersResponse> {
    const token = await getToken();
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));
    if (params?.search) query.set('search', params.search);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return await apiGetAuth<UsersResponse>(`/junior/users${qs}`, token);
}

/**
 * GET /junior/users/:id
 */
export async function getUser(id: string): Promise<ApiUser> {
    const token = await getToken();
    return await apiGetAuth<ApiUser>(`/junior/users/${id}`, token);
}

// ─── Classrooms ───────────────────────────────────────────────────────────────

/**
 * GET /junior/classrooms — list all classrooms
 */
export async function listClassrooms(params?: {
    page?: number;
    page_size?: number;
}): Promise<ClassroomsResponse> {
    const token = await getToken();
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return await apiGetAuth<ClassroomsResponse>(`/junior/classrooms${qs}`, token);
}

/**
 * GET /junior/classrooms/:id
 */
export async function getClassroom(id: string): Promise<ApiClassroom> {
    const token = await getToken();
    return await apiGetAuth<ApiClassroom>(`/junior/classrooms/${id}`, token);
}

/**
 * POST /junior/classrooms — create classroom
 */
export async function createClassroom(data: {
    name: string;
    description?: string;
    grade_type: string;
    grade_level: number;
    alias?: string;
    module_ids?: string[];
    student_ids?: string[];
}): Promise<ApiClassroom> {
    const token = await getToken();
    return await apiPostAuth<ApiClassroom>('/junior/classrooms', data, token);
}

/**
 * PUT /junior/classrooms/:id — update classroom
 */
export async function updateClassroom(id: string, data: {
    name?: string;
    description?: string;
    grade_type?: string;
    grade_level?: number;
    alias?: string;
    module_ids?: string[];
    student_ids?: string[];
}): Promise<ApiClassroom> {
    const token = await getToken();
    return await apiPutAuth<ApiClassroom>(`/junior/classrooms/${id}`, data, token);
}

/**
 * DELETE /junior/classrooms/:id — delete classroom
 */
export async function deleteClassroom(id: string): Promise<void> {
    const token = await getToken();
    await apiDeleteAuth<null>(`/junior/classrooms/${id}`, token);
}

// ─── Modules ──────────────────────────────────────────────────────────────────

/**
 * GET /junior/modules — list all modules
 */
export async function listModules(params?: {
    page?: number;
    page_size?: number;
}): Promise<{ modules: ApiModule[]; total_count: number; page: number; page_size: number }> {
    const token = await getToken();
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return await apiGetAuth<{ modules: ApiModule[]; total_count: number; page: number; page_size: number }>(`/junior/modules${qs}`, token);
}

/**
 * GET /junior/modules/:id
 */
export async function getModule(id: string): Promise<ApiModule> {
    const token = await getToken();
    return await apiGetAuth<ApiModule>(`/junior/modules/${id}`, token);
}

/**
 * POST /junior/modules — create personal module (is_official always false for tenant)
 */
export async function createModule(data: {
    name: string;
    description?: string;
    difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
    behavior_type?: 'MAZE' | 'ADVENTURE' | 'QUIZ';
    grade_type: 'SD' | 'SMP' | 'SMA';
    grade_level: number;
}): Promise<ApiModule> {
    const token = await getToken();
    return await apiPostAuth<ApiModule>('/junior/modules', {
        ...data,
        is_official: false,   // personal / tenant module — bukan official Apollo Hub
    }, token);
}

/**
 * PUT /junior/modules/:id
 */
export async function updateModule(id: string, data: {
    name?: string;
    description?: string;
    difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
    behavior_type?: 'MAZE' | 'ADVENTURE' | 'QUIZ';
    grade_type?: 'SD' | 'SMP' | 'SMA';
    grade_level?: number;
    is_official?: boolean;
}): Promise<ApiModule> {
    const token = await getToken();
    return await apiPutAuth<ApiModule>(`/junior/modules/${id}`, data, token);
}

/**
 * DELETE /junior/modules/:id
 */
export async function deleteModule(id: string): Promise<void> {
    const token = await getToken();
    await apiDeleteAuth<null>(`/junior/modules/${id}`, token);
}


// ─── Bulk Import ───────────────────────────────────────────────────────────────

/**
 * POST /junior/users/bulk
 * Upload XLSX file with columns: name, username, auth_type, pass
 */
export async function bulkImportStudents(file: File): Promise<BulkImportResult> {
    const token = await getToken();
    const formData = new FormData();
    formData.append('file', file);

    const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
    const res = await fetch(`${BASE_URL}/junior/users/bulk`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
    });

    const json = await res.json() as { reqId: string; meta: { success: boolean; message: string }; data: BulkImportResult };
    if (!res.ok || !json.meta?.success) {
        const { ApiError } = await import('@/lib/api');
        throw new ApiError(res.status, json.meta || { success: false, message: `HTTP ${res.status}` }, json.reqId);
    }
    return json.data;
}

export { ApiError };
