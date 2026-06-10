import { apiGetAuth, ApiError } from '@/lib/api';
import { getAccessToken } from '@/lib/utils';

// ─── Token Helper ─────────────────────────────────────────────────────────────

async function requireToken(): Promise<string> {
    const token = getAccessToken();
    if (!token) throw new Error('Belum login. Silakan login terlebih dahulu.');
    return token;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StudentProfile {
    id: string;
    tenant_id: string;
    username: string;
    display_name: string;
    avatar_url?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface StudentClassroomModule {
    id: string;        // join id
    classroom_id: string;
    module_id: string;
    order: number;
    module_name: string;
}

export interface StudentClassroom {
    id: string;
    name: string;
    description?: string;
    alias?: string;
    grade_type: 'SD' | 'SMP' | 'SMA';
    grade_level: number;
    created_by: string;
    tenant_id: string;
    modules?: StudentClassroomModule[];
}

export interface LessonProgress {
    lesson_id: string;
    name: string;
    step: number;
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
    progress_percent: number;
}

export interface ModuleProgress {
    module_id: string;
    module_name: string;
    total_lessons: number;
    completed_lessons: number;
    progress_percent: number;
    is_completed: boolean;
    lessons: LessonProgress[];
}

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * GET /junior/students/profile
 * Get current student's profile
 */
export async function getStudentProfile(): Promise<StudentProfile> {
    const token = await requireToken();
    return await apiGetAuth<StudentProfile>('/junior/students/profile', token);
}

/**
 * GET /junior/students/classrooms
 * Get classrooms the student is enrolled in
 */
export async function getStudentClassrooms(): Promise<StudentClassroom[]> {
    const token = await requireToken();
    // Backend returns { classrooms: [...] } or direct array — handle both
    const data = await apiGetAuth<StudentClassroom[] | { classrooms: StudentClassroom[] }>(
        '/junior/students/classrooms',
        token
    );
    if (Array.isArray(data)) return data;
    if ('classrooms' in data) return data.classrooms;
    return [];
}

/**
 * GET /junior/students/classrooms/:classroomId/modules/:moduleId/lessons-progress
 * Get lessons progress for a specific module in a classroom
 */
export async function getModuleProgress(
    classroomId: string,
    moduleId: string
): Promise<ModuleProgress> {
    const token = await requireToken();
    return await apiGetAuth<ModuleProgress>(
        `/junior/students/classrooms/${classroomId}/modules/${moduleId}/lessons-progress`,
        token
    );
}

export { ApiError };
