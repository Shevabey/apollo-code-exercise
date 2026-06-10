// Apollo Junior Mock Data

export type BehaviorType = 'maze' | 'pixel' | 'music' | 'pose';
export type SectionType = 'official' | 'personal';
export type UserRole = 'student' | 'educator' | 'admin';
export type Jenjang = 'sd' | 'smp' | 'sma';
export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type GradeLevelLegacy = 'sd-1-2' | 'sd-3-6' | 'smp' | 'sma'; // Keep for backward compat
export type StudentStatus = 'active' | 'idle' | 'new';
export type DifficultyLevel = 'mudah' | 'sedang' | 'sulit';

// Grouping - flexible container for classrooms (admin-defined)
export interface Grouping {
  id: string;
  name: string;
  jenjang?: Jenjang; // optional hint for color coding
  description?: string;
}

// Grade Level Config
export const GRADE_CONFIG: Record<GradeLevel, { jenjang: Jenjang; label: string; legacy: GradeLevelLegacy }> = {
  1: { jenjang: 'sd', label: 'Kelas 1', legacy: 'sd-1-2' },
  2: { jenjang: 'sd', label: 'Kelas 2', legacy: 'sd-1-2' },
  3: { jenjang: 'sd', label: 'Kelas 3', legacy: 'sd-3-6' },
  4: { jenjang: 'sd', label: 'Kelas 4', legacy: 'sd-3-6' },
  5: { jenjang: 'sd', label: 'Kelas 5', legacy: 'sd-3-6' },
  6: { jenjang: 'sd', label: 'Kelas 6', legacy: 'sd-3-6' },
  7: { jenjang: 'smp', label: 'Kelas 7', legacy: 'smp' },
  8: { jenjang: 'smp', label: 'Kelas 8', legacy: 'smp' },
  9: { jenjang: 'smp', label: 'Kelas 9', legacy: 'smp' },
  10: { jenjang: 'sma', label: 'Kelas 10', legacy: 'sma' },
  11: { jenjang: 'sma', label: 'Kelas 11', legacy: 'sma' },
  12: { jenjang: 'sma', label: 'Kelas 12', legacy: 'sma' },
};

// === Helper Functions ===
export function getJenjang(level: number): Jenjang {
  if (level <= 6) return 'sd';
  if (level <= 9) return 'smp';
  return 'sma';
}

export function getJenjangLabel(level: number): string {
  if (level <= 6) return 'SD';
  if (level <= 9) return 'SMP';
  return 'SMA';
}

export function getJenjangColor(level: number): string {
  if (level <= 6) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  if (level <= 9) return 'text-blue-600 bg-blue-50 border-blue-200';
  return 'text-purple-600 bg-purple-50 border-purple-200';
}

export function getClassDisplayName(level: number, group: string): string {
  return `Kelas ${level}${group}`;
}

export function getLevelLabel(level: number): string {
  return `Level ${level} (${getJenjangLabel(level)})`;
}

// Mock Groupings (flexible, admin-defined)
export const MOCK_GROUPINGS: Grouping[] = [
  { id: 'grp-sd-12', name: 'SD Kelas 1-2', jenjang: 'sd', description: 'Kelas awal SD' },
  { id: 'grp-sd-36', name: 'SD Kelas 3-6', jenjang: 'sd', description: 'Kelas lanjut SD' },
  { id: 'grp-smp', name: 'SMP', jenjang: 'smp', description: 'Sekolah Menengah Pertama' },
  { id: 'grp-sma-ipa', name: 'SMA IPA', jenjang: 'sma', description: 'Jurusan IPA' },
  { id: 'grp-sma-ips', name: 'SMA IPS', jenjang: 'sma', description: 'Jurusan IPS' },
];


export interface Student {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  maxXp: number;
  stars: number;
  streak: number;
  gradeLevel: GradeLevel;
}

// New: Student with full account info for OrgAdmin
export interface StudentWithAccount {
  id: string;
  nisn: string;
  studentCode: string; // 5-digit code for login
  name: string;
  avatar: string;
  gradeLevel: GradeLevel;
  className: string;
  picturePassword: string[]; // 3 picture IDs
  status: StudentStatus;
  lastActive: string | null;
  createdAt: string;
}

// New: Activity Log
export type ActivityEventType =
  | 'login'
  | 'logout'
  | 'challenge_start'
  | 'challenge_complete'
  | 'challenge_fail'
  | 'hint_used'
  | 'stuck';

export interface ActivityLog {
  id: string;
  studentId: string;
  eventType: ActivityEventType;
  timestamp: string;
  details: string;
  metadata?: {
    challengeId?: string;
    challengeName?: string;
    stars?: number;
    duration?: string;
    attemptNumber?: number;
  };
}

export interface Educator {
  id: string;
  name: string;
  email: string;
  avatar: string;
  school: string;
}

// New: Educator with org management info
export interface OrgEducator {
  id: string;
  name: string;
  email: string;
  avatar: string;
  classCount: number;
  studentCount: number;
  status: 'active' | 'invited' | 'inactive';
  lastActive: string | null;
  createdAt: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  school: string;
}

export interface Classroom {
  id: string;
  name: string;
  code: string;
  educatorId: string;
  educatorName: string;
  studentCount: number;
  sectionIds: string[];
  level: GradeLevel;    // 1-12
  group: string;        // "A", "B", "IPA", "IPS" — flexible
  groupingId?: string;  // Which admin grouping this belongs to
}

export interface Section {
  id: string;
  title: string;
  description: string;
  type: SectionType;
  behaviorType: BehaviorType; // Primary behavior (for icon)
  behaviors: BehaviorType[]; // All behaviors used (max 5)
  level: GradeLevel;
  challengeCount: number;
  difficulty: 'easy' | 'medium' | 'hard';
  isPinned?: boolean;
  lessons?: Lesson[];
}

export interface Lesson {
  id: string;
  sectionId: string;
  title: string;
  description: string;
  order: number;
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  lessonId: string;
  title: string;
  behaviorType: BehaviorType;
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  isCompleted?: boolean;
  stars?: number;
  // Optional: Custom block restrictions (overrides difficulty defaults)
  allowedBlocks?: string[];
}

export interface Challenge {
  id: string;
  sectionId: string;
  name: string;
  itemCount: number;
  completedCount: number;
  difficulty: 'mudah' | 'sedang' | 'sulit';
}

export interface ChallengeItem {
  id: string;
  challengeId: string;
  name: string;
  xpReward: number;
  behaviorType: BehaviorType;
  isCompleted: boolean;
  stars: number;
}

export interface StudentProgress {
  classroomId: string;
  sectionId: string;
  progressPercent: number;
}

// Auth Pin — matches GET /junior/auth/pins response
// emoji & name are frontend-only fallbacks for when image_url fails/is placeholder
export interface AuthPin {
  id: string;        // UUID from backend
  code: string;      // e.g. "cat-1", "dog-1"
  image_url: string; // real image URL from backend
  is_active: boolean;
  emoji: string;     // fallback emoji (frontend-only)
  name: string;      // display label
}

// Mock data matching Postman collection (9 active pins)
// TODO Slice 3: replace with getAuthPins() API call
export const PICTURE_PASSWORD_OPTIONS: AuthPin[] = [
  { id: 'fb92dbe4-a71e-48f0-8335-557d19fd9208', code: 'cat-1', image_url: 'https://example.com/images/cat-1.png', is_active: true, emoji: '🐱', name: 'Kucing' },
  { id: '958bc75e-b3d7-49ed-82b9-319afe6d71d9', code: 'dog-1', image_url: 'https://example.com/images/dog-1.png', is_active: true, emoji: '🐶', name: 'Anjing' },
  { id: 'e995cba3-ef4a-40a7-9a2f-734be947f1f4', code: 'bird-1', image_url: 'https://example.com/images/bird-1.png', is_active: true, emoji: '🐦', name: 'Burung' },
  { id: '54076a1f-c173-491f-9005-f6a6cb7138dd', code: 'fish-1', image_url: 'https://example.com/images/fish-1.png', is_active: true, emoji: '🐟', name: 'Ikan' },
  { id: 'ce4f6e42-6026-41b1-a805-678acd525193', code: 'rabbit-1', image_url: 'https://example.com/images/rabbit-1.png', is_active: true, emoji: '🐰', name: 'Kelinci' },
  { id: 'f7eab466-b761-472e-bf75-0ef26a5944ea', code: 'elephant-1', image_url: 'https://example.com/images/elephant-1.png', is_active: true, emoji: '🐘', name: 'Gajah' },
  { id: '945f56ae-c6c7-4cd9-a1df-06bb1914cb9f', code: 'lion-1', image_url: 'https://example.com/images/lion-1.png', is_active: true, emoji: '🦁', name: 'Singa' },
  { id: '66187f4b-9841-490b-a46f-c25ae3eb03ed', code: 'monkey-1', image_url: 'https://example.com/images/monkey-1.png', is_active: true, emoji: '🐵', name: 'Monyet' },
  { id: 'ee3a92d3-7a93-4806-a7a0-a23e6c0b300c', code: 'turtle-1', image_url: 'https://example.com/images/turtle-1.png', is_active: true, emoji: '🐢', name: 'Kura-kura' },
];

// Mock Users
export const MOCK_STUDENT: Student = {
  id: '1',
  name: 'Andi Pratama',
  avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=andi&backgroundColor=4ade80',
  level: 5,
  xp: 2450,
  maxXp: 3000,
  stars: 45,
  streak: 7,
  gradeLevel: 4,
};

export const MOCK_EDUCATOR: Educator = {
  id: '2',
  name: 'Bu Sari Dewi',
  email: 'sari.dewi@school.id',
  avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=sari&backgroundColor=a78bfa',
  school: 'SD Muhammadiyah 5',
};

export const MOCK_ADMIN: Admin = {
  id: '3',
  name: 'Admin Sekolah',
  email: 'admin@school.id',
  school: 'SD Muhammadiyah 5',
};

// Mock Students List (for OrgAdmin)
export const MOCK_ORG_STUDENTS: StudentWithAccount[] = [
  {
    id: '1',
    nisn: '0012345678',
    studentCode: '12345',
    name: 'Andi Pratama',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=andi&backgroundColor=4ade80',
    gradeLevel: 4,
    className: 'Kelas 4A',
    picturePassword: ['958bc75e-b3d7-49ed-82b9-319afe6d71d9', 'fb92dbe4-a71e-48f0-8335-557d19fd9208', '945f56ae-c6c7-4cd9-a1df-06bb1914cb9f'],
    status: 'active',
    lastActive: '2026-02-01T09:30:00',
    createdAt: '2025-08-15',
  },
  {
    id: '2',
    nisn: '0012345679',
    studentCode: '12346',
    name: 'Budi Santoso',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=budi&backgroundColor=38bdf8',
    gradeLevel: 4,
    className: 'Kelas 4A',
    picturePassword: ['fb92dbe4-a71e-48f0-8335-557d19fd9208', '54076a1f-c173-491f-9005-f6a6cb7138dd', 'ee3a92d3-7a93-4806-a7a0-a23e6c0b300c'],
    status: 'active',
    lastActive: '2026-02-01T10:15:00',
    createdAt: '2025-08-15',
  },
  {
    id: '3',
    nisn: '0012345680',
    studentCode: '12347',
    name: 'Citra Dewi',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=citra&backgroundColor=f472b6',
    gradeLevel: 4,
    className: 'Kelas 4B',
    picturePassword: ['ce4f6e42-6026-41b1-a805-678acd525193', 'e995cba3-ef4a-40a7-9a2f-734be947f1f4', '54076a1f-c173-491f-9005-f6a6cb7138dd'],
    status: 'idle',
    lastActive: '2026-01-25T14:20:00',
    createdAt: '2025-08-15',
  },
  {
    id: '4',
    nisn: '0012345681',
    studentCode: '12348',
    name: 'Dani Putra',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=dani&backgroundColor=fbbf24',
    gradeLevel: 2,
    className: 'Kelas 2A',
    picturePassword: ['66187f4b-9841-490b-a46f-c25ae3eb03ed', 'f7eab466-b761-472e-bf75-0ef26a5944ea', 'ee3a92d3-7a93-4806-a7a0-a23e6c0b300c'],
    status: 'active',
    lastActive: '2026-02-01T08:45:00',
    createdAt: '2025-09-01',
  },
  {
    id: '5',
    nisn: '0012345682',
    studentCode: '12349',
    name: 'Eka Sari',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=eka&backgroundColor=a78bfa',
    gradeLevel: 2,
    className: 'Kelas 2A',
    picturePassword: ['945f56ae-c6c7-4cd9-a1df-06bb1914cb9f', 'e995cba3-ef4a-40a7-9a2f-734be947f1f4', 'fb92dbe4-a71e-48f0-8335-557d19fd9208'],
    status: 'new',
    lastActive: null,
    createdAt: '2026-01-28',
  },
  {
    id: '6',
    nisn: '0012345683',
    studentCode: '12350',
    name: 'Farel Ahmad',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=farel&backgroundColor=fb923c',
    gradeLevel: 5,
    className: 'Kelas 5A',
    picturePassword: ['ee3a92d3-7a93-4806-a7a0-a23e6c0b300c', 'ce4f6e42-6026-41b1-a805-678acd525193', '958bc75e-b3d7-49ed-82b9-319afe6d71d9'],
    status: 'active',
    lastActive: '2026-01-31T16:30:00',
    createdAt: '2025-08-15',
  },
];

// Mock Educators List (for OrgAdmin)
export const MOCK_ORG_EDUCATORS: OrgEducator[] = [
  {
    id: '1',
    name: 'Bu Sari Dewi',
    email: 'sari@school.id',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=sari&backgroundColor=a78bfa',
    classCount: 3,
    studentCount: 83,
    status: 'active',
    lastActive: '2026-02-01T10:00:00',
    createdAt: '2025-07-01',
  },
  {
    id: '2',
    name: 'Pak Budi Hartono',
    email: 'budi@school.id',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=budi&backgroundColor=38bdf8',
    classCount: 2,
    studentCount: 55,
    status: 'active',
    lastActive: '2026-01-31T15:30:00',
    createdAt: '2025-07-15',
  },
  {
    id: '3',
    name: 'Bu Ani Kusuma',
    email: 'ani@school.id',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=ani&backgroundColor=f472b6',
    classCount: 2,
    studentCount: 48,
    status: 'active',
    lastActive: '2026-02-01T09:15:00',
    createdAt: '2025-08-01',
  },
  {
    id: '4',
    name: 'Pak Dedi Wijaya',
    email: 'dedi@school.id',
    avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=dedi&backgroundColor=4ade80',
    classCount: 0,
    studentCount: 0,
    status: 'invited',
    lastActive: null,
    createdAt: '2026-01-30',
  },
];

// Mock Activity Logs
export const MOCK_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: '1',
    studentId: '1',
    eventType: 'login',
    timestamp: '2026-02-01T09:15:23',
    details: 'Login berhasil',
    metadata: {},
  },
  {
    id: '2',
    studentId: '1',
    eventType: 'challenge_start',
    timestamp: '2026-02-01T09:15:45',
    details: 'Memulai challenge',
    metadata: { challengeId: '1', challengeName: 'Maze Level 1' },
  },
  {
    id: '3',
    studentId: '1',
    eventType: 'hint_used',
    timestamp: '2026-02-01T09:18:32',
    details: 'Menggunakan hint #1',
    metadata: { challengeId: '1', challengeName: 'Maze Level 1' },
  },
  {
    id: '4',
    studentId: '1',
    eventType: 'challenge_complete',
    timestamp: '2026-02-01T09:22:15',
    details: 'Challenge selesai dengan 3 bintang',
    metadata: { challengeId: '1', challengeName: 'Maze Level 1', stars: 3, duration: '6m 30s' },
  },
  {
    id: '5',
    studentId: '1',
    eventType: 'challenge_start',
    timestamp: '2026-02-01T09:22:45',
    details: 'Memulai challenge',
    metadata: { challengeId: '2', challengeName: 'Maze Level 2' },
  },
  {
    id: '6',
    studentId: '1',
    eventType: 'stuck',
    timestamp: '2026-02-01T09:28:00',
    details: 'Tidak ada progress selama 5 menit',
    metadata: { challengeId: '2', challengeName: 'Maze Level 2' },
  },
  {
    id: '7',
    studentId: '1',
    eventType: 'challenge_fail',
    timestamp: '2026-02-01T09:35:22',
    details: 'Percobaan ke-3 gagal',
    metadata: { challengeId: '2', challengeName: 'Maze Level 2', attemptNumber: 3 },
  },
  {
    id: '8',
    studentId: '1',
    eventType: 'challenge_complete',
    timestamp: '2026-02-01T09:40:12',
    details: 'Challenge selesai dengan 2 bintang',
    metadata: { challengeId: '2', challengeName: 'Maze Level 2', stars: 2, duration: '17m 27s' },
  },
  {
    id: '9',
    studentId: '1',
    eventType: 'logout',
    timestamp: '2026-02-01T10:00:00',
    details: 'Logout - Durasi sesi: 44m 37s',
    metadata: {},
  },
];

// Mock Classrooms
export const MOCK_CLASSROOMS: Classroom[] = [
  // SD Kelas 1-2
  { id: 'cls-1', name: 'Kelas 1A', code: 'SD1A24', educatorId: '2', educatorName: 'Bu Sari Dewi', studentCount: 25, sectionIds: ['1'], level: 1, group: 'A', groupingId: 'grp-sd-12' },
  { id: 'cls-2', name: 'Kelas 1B', code: 'SD1B24', educatorId: '2', educatorName: 'Bu Sari Dewi', studentCount: 24, sectionIds: ['1'], level: 1, group: 'B', groupingId: 'grp-sd-12' },
  { id: 'cls-3', name: 'Kelas 2A', code: 'SD2A24', educatorId: '2', educatorName: 'Bu Sari Dewi', studentCount: 27, sectionIds: ['1', '2'], level: 2, group: 'A', groupingId: 'grp-sd-12' },
  // SD Kelas 3-6
  { id: 'cls-4', name: 'Kelas 3A', code: 'ABC123', educatorId: '2', educatorName: 'Bu Sari Dewi', studentCount: 28, sectionIds: ['1', '2'], level: 3, group: 'A', groupingId: 'grp-sd-36' },
  { id: 'cls-5', name: 'Kelas 4B', code: 'XYZ789', educatorId: '2', educatorName: 'Bu Sari Dewi', studentCount: 25, sectionIds: ['1', '3'], level: 4, group: 'B', groupingId: 'grp-sd-36' },
  { id: 'cls-6', name: 'Kelas 5C', code: 'DEF456', educatorId: '2', educatorName: 'Bu Sari Dewi', studentCount: 30, sectionIds: ['2', '4'], level: 5, group: 'C', groupingId: 'grp-sd-36' },
  { id: 'cls-7', name: 'Kelas 6A', code: 'SD6A24', educatorId: '2', educatorName: 'Bu Sari Dewi', studentCount: 26, sectionIds: ['1', '2'], level: 6, group: 'A', groupingId: 'grp-sd-36' },
  // SMP
  { id: 'cls-8', name: 'Kelas 7A', code: 'SMP7A', educatorId: '2', educatorName: 'Pak Ahmad', studentCount: 32, sectionIds: ['1', '2'], level: 7, group: 'A', groupingId: 'grp-smp' },
  { id: 'cls-9', name: 'Kelas 7B', code: 'SMP7B', educatorId: '2', educatorName: 'Pak Ahmad', studentCount: 30, sectionIds: ['1'], level: 7, group: 'B', groupingId: 'grp-smp' },
  { id: 'cls-10', name: 'Kelas 8A', code: 'SMP8A', educatorId: '2', educatorName: 'Pak Ahmad', studentCount: 28, sectionIds: ['2', '3'], level: 8, group: 'A', groupingId: 'grp-smp' },
  // SMA IPA
  { id: 'cls-11', name: 'Kelas 10 IPA 1', code: 'IPA101', educatorId: '2', educatorName: 'Bu Ratna', studentCount: 30, sectionIds: ['3', '4'], level: 10, group: 'IPA 1', groupingId: 'grp-sma-ipa' },
  { id: 'cls-12', name: 'Kelas 11 IPA', code: 'IPA111', educatorId: '2', educatorName: 'Bu Ratna', studentCount: 28, sectionIds: ['4'], level: 11, group: 'IPA', groupingId: 'grp-sma-ipa' },
  // SMA IPS
  { id: 'cls-13', name: 'Kelas 10 IPS 1', code: 'IPS101', educatorId: '2', educatorName: 'Pak Budi', studentCount: 27, sectionIds: ['1', '2'], level: 10, group: 'IPS 1', groupingId: 'grp-sma-ips' },
  { id: 'cls-14', name: 'Kelas 11 IPS', code: 'IPS111', educatorId: '2', educatorName: 'Pak Budi', studentCount: 25, sectionIds: ['2'], level: 11, group: 'IPS', groupingId: 'grp-sma-ips' },
];

// Mock Sections
export const MOCK_SECTIONS: Section[] = [
  // OFFICIAL SECTIONS (Apollo pusat)
  {
    id: '1',
    title: 'Pengenalan Coding',
    description: 'Belajar dasar pemrograman dengan berbagai aktivitas menyenangkan',
    type: 'official',
    behaviorType: 'maze',
    behaviors: ['maze', 'pixel', 'music'],
    level: 4,
    challengeCount: 15,
    difficulty: 'easy',
    isPinned: true,
    lessons: [
      {
        id: 'l1',
        sectionId: '1',
        title: 'Paket Latihan 1: Gerak Dasar',
        description: 'Pelajari cara menggerakkan karakter',
        order: 1,
        exercises: [
          { id: 'e1', lessonId: 'l1', title: 'Maju Satu Langkah', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: true, stars: 3 },
          { id: 'e2', lessonId: 'l1', title: 'Belok Kanan', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: true, stars: 2 },
          { id: 'e3', lessonId: 'l1', title: 'Belok Kiri', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: true, stars: 3 },
          { id: 'e4', lessonId: 'l1', title: 'Mundur Langkah', behaviorType: 'maze', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e5', lessonId: 'l1', title: 'Kombinasi Gerak', behaviorType: 'maze', difficulty: 'easy', xpReward: 75, isCompleted: false },
        ]
      },
      {
        id: 'l2',
        sectionId: '1',
        title: 'Paket Latihan 2: Pola & Pengulangan',
        description: 'Kenali pola dan gunakan loop',
        order: 2,
        exercises: [
          { id: 'e6', lessonId: 'l2', title: 'Pola Sederhana', behaviorType: 'pixel', difficulty: 'easy', xpReward: 75, isCompleted: false },
          { id: 'e7', lessonId: 'l2', title: 'Maze Spiral', behaviorType: 'maze', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e8', lessonId: 'l2', title: 'Beat Sederhana', behaviorType: 'music', difficulty: 'easy', xpReward: 75, isCompleted: false },
          { id: 'e9', lessonId: 'l2', title: 'Kotak Berwarna', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e10', lessonId: 'l2', title: 'Ritme Berulang', behaviorType: 'music', difficulty: 'medium', xpReward: 100, isCompleted: false },
        ]
      },
      {
        id: 'l3',
        sectionId: '1',
        title: 'Paket Latihan 3: Proyek Akhir',
        description: 'Buat karya kreatifmu sendiri',
        order: 3,
        exercises: [
          { id: 'e11', lessonId: 'l3', title: 'Maze Challenge', behaviorType: 'maze', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e12', lessonId: 'l3', title: 'Pixel Art Bebas', behaviorType: 'pixel', difficulty: 'medium', xpReward: 150, isCompleted: false },
          { id: 'e13', lessonId: 'l3', title: 'Musik Original', behaviorType: 'music', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e14', lessonId: 'l3', title: 'Kombinasi Multi-Behavior', behaviorType: 'maze', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e15', lessonId: 'l3', title: 'Proyek Akhir Bintang 5', behaviorType: 'pixel', difficulty: 'hard', xpReward: 250, isCompleted: false },
        ]
      },
    ]
  },
  {
    id: '2',
    title: 'Pixel Art Fun',
    description: 'Buat gambar pixel dengan kode sederhana',
    type: 'official',
    behaviorType: 'pixel',
    behaviors: ['pixel'],
    level: 2,
    challengeCount: 15,
    difficulty: 'easy',
    isPinned: false,
    lessons: [
      {
        id: 'l4',
        sectionId: '2',
        title: 'Paket Latihan 1: Warna Pertama',
        description: 'Belajar mewarnai pixel',
        order: 1,
        exercises: [
          { id: 'e16', lessonId: 'l4', title: 'Pixel Merah', behaviorType: 'pixel', difficulty: 'easy', xpReward: 25, isCompleted: true, stars: 3 },
          { id: 'e17', lessonId: 'l4', title: 'Pixel Biru', behaviorType: 'pixel', difficulty: 'easy', xpReward: 25, isCompleted: true, stars: 3 },
          { id: 'e18', lessonId: 'l4', title: 'Pixel Hijau', behaviorType: 'pixel', difficulty: 'easy', xpReward: 25, isCompleted: false },
          { id: 'e19', lessonId: 'l4', title: 'Pixel Kuning', behaviorType: 'pixel', difficulty: 'easy', xpReward: 25, isCompleted: false },
          { id: 'e20', lessonId: 'l4', title: 'Kombinasi Warna', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
        ]
      },
      {
        id: 'l5',
        sectionId: '2',
        title: 'Paket Latihan 2: Bentuk Dasar',
        description: 'Gambar kotak dan garis',
        order: 2,
        exercises: [
          { id: 'e21', lessonId: 'l5', title: 'Garis Lurus', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e22', lessonId: 'l5', title: 'Kotak Kecil', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e23', lessonId: 'l5', title: 'Kotak Besar', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e24', lessonId: 'l5', title: 'Diagonal Garis', behaviorType: 'pixel', difficulty: 'medium', xpReward: 75, isCompleted: false },
          { id: 'e25', lessonId: 'l5', title: 'Bentuk Kompleks', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
        ]
      },
      {
        id: 'l6',
        sectionId: '2',
        title: 'Paket Latihan 3: Gambar Lucu',
        description: 'Buat gambar sederhana',
        order: 3,
        exercises: [
          { id: 'e26', lessonId: 'l6', title: 'Bunga Pixel', behaviorType: 'pixel', difficulty: 'medium', xpReward: 75, isCompleted: false },
          { id: 'e27', lessonId: 'l6', title: 'Bintang Pixel', behaviorType: 'pixel', difficulty: 'medium', xpReward: 75, isCompleted: false },
          { id: 'e28', lessonId: 'l6', title: 'Wajah Sederhana', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e29', lessonId: 'l6', title: 'Hewan Lucu', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e30', lessonId: 'l6', title: 'Pemandangan', behaviorType: 'pixel', difficulty: 'hard', xpReward: 150, isCompleted: false },
        ]
      }
    ]
  },
  {
    id: '3',
    title: 'Musik Digital',
    description: 'Buat melodi dengan blok-blok musik',
    type: 'official',
    behaviorType: 'music',
    behaviors: ['music', 'pixel'],
    level: 5,
    challengeCount: 15,
    difficulty: 'medium',
    isPinned: false,
    lessons: [
      {
        id: 'l7',
        sectionId: '3',
        title: 'Paket Latihan 1: Nada Pertama',
        description: 'Kenali nada do re mi',
        order: 1,
        exercises: [
          { id: 'e31', lessonId: 'l7', title: 'Main Nada Do', behaviorType: 'music', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e32', lessonId: 'l7', title: 'Main Nada Re', behaviorType: 'music', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e33', lessonId: 'l7', title: 'Main 3 Nada', behaviorType: 'music', difficulty: 'easy', xpReward: 75, isCompleted: false },
          { id: 'e34', lessonId: 'l7', title: 'Melodi Naik', behaviorType: 'music', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e35', lessonId: 'l7', title: 'Melodi Turun', behaviorType: 'music', difficulty: 'medium', xpReward: 100, isCompleted: false },
        ]
      },
      {
        id: 'l8',
        sectionId: '3',
        title: 'Paket Latihan 2: Ritme Dasar',
        description: 'Buat pola ritme sederhana',
        order: 2,
        exercises: [
          { id: 'e36', lessonId: 'l8', title: 'Ketukan Sederhana', behaviorType: 'music', difficulty: 'easy', xpReward: 75, isCompleted: false },
          { id: 'e37', lessonId: 'l8', title: 'Ketukan 4/4', behaviorType: 'music', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e38', lessonId: 'l8', title: 'Ritme Variatif', behaviorType: 'music', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e39', lessonId: 'l8', title: 'Visualisasi Beat', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e40', lessonId: 'l8', title: 'Drum Pattern', behaviorType: 'music', difficulty: 'hard', xpReward: 150, isCompleted: false },
        ]
      },
      {
        id: 'l9',
        sectionId: '3',
        title: 'Paket Latihan 3: Komposisi Musik',
        description: 'Ciptakan lagu sendiri',
        order: 3,
        exercises: [
          { id: 'e41', lessonId: 'l9', title: 'Lagu Pendek', behaviorType: 'music', difficulty: 'medium', xpReward: 125, isCompleted: false },
          { id: 'e42', lessonId: 'l9', title: 'Lagu Dengan Lirik', behaviorType: 'music', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e43', lessonId: 'l9', title: 'Sinfoni Mini', behaviorType: 'music', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e44', lessonId: 'l9', title: 'Orkestra Digital', behaviorType: 'music', difficulty: 'hard', xpReward: 250, isCompleted: false },
          { id: 'e45', lessonId: 'l9', title: 'Musik Interaktif', behaviorType: 'pixel', difficulty: 'hard', xpReward: 200, isCompleted: false },
        ]
      }
    ]
  },
  {
    id: '4',
    title: 'Coding Lanjutan',
    description: 'Tantangan lebih kompleks untuk siswa mahir',
    type: 'official',
    behaviorType: 'maze',
    behaviors: ['maze', 'pose', 'music', 'pixel'],
    level: 8,
    challengeCount: 15,
    difficulty: 'hard',
    isPinned: false,
    lessons: [
      {
        id: 'l10',
        sectionId: '4',
        title: 'Paket Latihan 1: Kondisi & Logika',
        description: 'Belajar if-else dan logika',
        order: 1,
        exercises: [
          { id: 'e46', lessonId: 'l10', title: 'Jika Bertemu Dinding', behaviorType: 'maze', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e47', lessonId: 'l10', title: 'Pilih Jalan', behaviorType: 'maze', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e48', lessonId: 'l10', title: 'Logika AND', behaviorType: 'maze', difficulty: 'medium', xpReward: 125, isCompleted: false },
          { id: 'e49', lessonId: 'l10', title: 'Logika OR', behaviorType: 'maze', difficulty: 'medium', xpReward: 125, isCompleted: false },
          { id: 'e50', lessonId: 'l10', title: 'Logika Kompleks', behaviorType: 'maze', difficulty: 'hard', xpReward: 150, isCompleted: false },
        ]
      },
      {
        id: 'l11',
        sectionId: '4',
        title: 'Paket Latihan 2: Loop Lanjutan',
        description: 'While loop dan nested loop',
        order: 2,
        exercises: [
          { id: 'e51', lessonId: 'l11', title: 'For Loop', behaviorType: 'maze', difficulty: 'medium', xpReward: 125, isCompleted: false },
          { id: 'e52', lessonId: 'l11', title: 'While Loop', behaviorType: 'maze', difficulty: 'medium', xpReward: 125, isCompleted: false },
          { id: 'e53', lessonId: 'l11', title: 'Nested Loop', behaviorType: 'maze', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e54', lessonId: 'l11', title: 'Spiral Dalam', behaviorType: 'maze', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e55', lessonId: 'l11', title: 'Pola Kompleks', behaviorType: 'pixel', difficulty: 'hard', xpReward: 200, isCompleted: false },
        ]
      },
      {
        id: 'l12',
        sectionId: '4',
        title: 'Paket Latihan 3: Fungsi & Prosedur',
        description: 'Membuat blok kustom',
        order: 3,
        exercises: [
          { id: 'e56', lessonId: 'l12', title: 'Fungsi Sederhana', behaviorType: 'maze', difficulty: 'hard', xpReward: 175, isCompleted: false },
          { id: 'e57', lessonId: 'l12', title: 'Buat Fungsi Gerak', behaviorType: 'maze', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e58', lessonId: 'l12', title: 'Parameter Fungsi', behaviorType: 'maze', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e59', lessonId: 'l12', title: 'Animasi Pose', behaviorType: 'pose', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e60', lessonId: 'l12', title: 'Musik Loop Kompleks', behaviorType: 'music', difficulty: 'hard', xpReward: 250, isCompleted: false },
        ]
      }
    ]
  },

  // PERSONAL SECTIONS (Teacher-created)
  {
    id: '5',
    title: 'Custom Maze Saya',
    description: 'Tantangan maze buatan guru untuk kelas 4A',
    type: 'personal',
    behaviorType: 'maze',
    behaviors: ['maze'],
    level: 4,
    challengeCount: 15,
    difficulty: 'medium',
    isPinned: false,
    lessons: [
      {
        id: 'l13',
        sectionId: '5',
        title: 'Paket Latihan 1: Maze Custom',
        description: 'Tantangan maze buatan guru',
        order: 1,
        exercises: [
          { id: 'e61', lessonId: 'l13', title: 'Labirin Zigzag', behaviorType: 'maze', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e62', lessonId: 'l13', title: 'Kumpulkan Bintang', behaviorType: 'maze', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e63', lessonId: 'l13', title: 'Hindari Musuh', behaviorType: 'maze', difficulty: 'medium', xpReward: 125, isCompleted: false },
          { id: 'e64', lessonId: 'l13', title: 'Labirin Bertingkat', behaviorType: 'maze', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e65', lessonId: 'l13', title: 'Tantangan Akhir', behaviorType: 'maze', difficulty: 'hard', xpReward: 175, isCompleted: false },
        ]
      },
      {
        id: 'l14',
        sectionId: '5',
        title: 'Paket Latihan 2: Maze Advance',
        description: 'Level lebih sulit dengan puzzle',
        order: 2,
        exercises: [
          { id: 'e66', lessonId: 'l14', title: 'Puzzle Door', behaviorType: 'maze', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e67', lessonId: 'l14', title: 'Multi-Path', behaviorType: 'maze', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e68', lessonId: 'l14', title: 'Time Challenge', behaviorType: 'maze', difficulty: 'hard', xpReward: 175, isCompleted: false },
          { id: 'e69', lessonId: 'l14', title: 'Kolaborasi Maze', behaviorType: 'maze', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e70', lessonId: 'l14', title: 'Ultimate Maze', behaviorType: 'maze', difficulty: 'hard', xpReward: 250, isCompleted: false },
        ]
      },
      {
        id: 'l15',
        sectionId: '5',
        title: 'Paket Latihan 3: Maze Mastery',
        description: 'Menguasai semua teknik maze',
        order: 3,
        exercises: [
          { id: 'e71', lessonId: 'l15', title: 'Speed Maze', behaviorType: 'maze', difficulty: 'hard', xpReward: 175, isCompleted: false },
          { id: 'e72', lessonId: 'l15', title: 'Memory Maze', behaviorType: 'maze', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e73', lessonId: 'l15', title: 'Endless Maze', behaviorType: 'maze', difficulty: 'hard', xpReward: 200, isCompleted: false },
          { id: 'e74', lessonId: 'l15', title: 'Creative Maze', behaviorType: 'maze', difficulty: 'hard', xpReward: 225, isCompleted: false },
          { id: 'e75', lessonId: 'l15', title: 'Maze Champion', behaviorType: 'maze', difficulty: 'hard', xpReward: 300, isCompleted: false },
        ]
      }
    ]
  },
  {
    id: '6',
    title: 'Pixel Art Class Project',
    description: 'Project kolaboratif kelas untuk membuat pixel art mural',
    type: 'personal',
    behaviorType: 'pixel',
    behaviors: ['pixel'],
    level: 2,
    challengeCount: 15,
    difficulty: 'easy',
    isPinned: true,
    lessons: [
      {
        id: 'l16',
        sectionId: '6',
        title: 'Paket Latihan 1: Elemen Dasar',
        description: 'Belajar membuat elemen pixel',
        order: 1,
        exercises: [
          { id: 'e76', lessonId: 'l16', title: 'Pixel Tunggal', behaviorType: 'pixel', difficulty: 'easy', xpReward: 25, isCompleted: false },
          { id: 'e77', lessonId: 'l16', title: 'Baris Pixel', behaviorType: 'pixel', difficulty: 'easy', xpReward: 35, isCompleted: false },
          { id: 'e78', lessonId: 'l16', title: 'Blok Warna', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e79', lessonId: 'l16', title: 'Gradasi Warna', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e80', lessonId: 'l16', title: 'Palet Warna', behaviorType: 'pixel', difficulty: 'medium', xpReward: 75, isCompleted: false },
        ]
      },
      {
        id: 'l17',
        sectionId: '6',
        title: 'Paket Latihan 2: Desain Objek',
        description: 'Membuat berbagai objek pixel',
        order: 2,
        exercises: [
          { id: 'e81', lessonId: 'l17', title: 'Buah Pixel', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e82', lessonId: 'l17', title: 'Hewan Kecil', behaviorType: 'pixel', difficulty: 'easy', xpReward: 50, isCompleted: false },
          { id: 'e83', lessonId: 'l17', title: 'Rumah Pixel', behaviorType: 'pixel', difficulty: 'medium', xpReward: 75, isCompleted: false },
          { id: 'e84', lessonId: 'l17', title: 'Karakter Unik', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e85', lessonId: 'l17', title: 'Dunia Pixel', behaviorType: 'pixel', difficulty: 'hard', xpReward: 150, isCompleted: false },
        ]
      },
      {
        id: 'l18',
        sectionId: '6',
        title: 'Paket Latihan 3: Mural Bersama',
        description: 'Kolaborasi membuat mural kelas',
        order: 3,
        exercises: [
          { id: 'e86', lessonId: 'l18', title: 'Kontribusi 1', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e87', lessonId: 'l18', title: 'Kontribusi 2', behaviorType: 'pixel', difficulty: 'medium', xpReward: 100, isCompleted: false },
          { id: 'e88', lessonId: 'l18', title: 'Harmoni Warna', behaviorType: 'pixel', difficulty: 'medium', xpReward: 125, isCompleted: false },
          { id: 'e89', lessonId: 'l18', title: 'Integrasi Desain', behaviorType: 'pixel', difficulty: 'hard', xpReward: 150, isCompleted: false },
          { id: 'e90', lessonId: 'l18', title: 'Mural Jadi', behaviorType: 'pixel', difficulty: 'hard', xpReward: 200, isCompleted: false },
        ]
      }
    ]
  },
];

// Mock Challenges
export const MOCK_CHALLENGES: Challenge[] = [
  { id: '1', sectionId: '1', name: 'Paket 1', itemCount: 5, completedCount: 5, difficulty: 'mudah' },
  { id: '2', sectionId: '1', name: 'Paket 2', itemCount: 5, completedCount: 3, difficulty: 'mudah' },
  { id: '3', sectionId: '1', name: 'Paket 3', itemCount: 5, completedCount: 0, difficulty: 'sedang' },
  { id: '4', sectionId: '1', name: 'Paket 4', itemCount: 5, completedCount: 0, difficulty: 'sedang' },
  { id: '5', sectionId: '2', name: 'Paket 1', itemCount: 4, completedCount: 4, difficulty: 'mudah' },
  { id: '6', sectionId: '2', name: 'Paket 2', itemCount: 4, completedCount: 2, difficulty: 'mudah' },
  { id: '7', sectionId: '2', name: 'Paket 3', itemCount: 4, completedCount: 0, difficulty: 'sulit' },
];

// Mock Challenge Items
export const MOCK_CHALLENGE_ITEMS: ChallengeItem[] = [
  { id: '1', challengeId: '2', name: 'Langkah Pertama', xpReward: 50, behaviorType: 'maze', isCompleted: true, stars: 3 },
  { id: '2', challengeId: '2', name: 'Belok Kanan', xpReward: 50, behaviorType: 'maze', isCompleted: true, stars: 2 },
  { id: '3', challengeId: '2', name: 'Belok Kiri', xpReward: 75, behaviorType: 'maze', isCompleted: true, stars: 3 },
  { id: '4', challengeId: '2', name: 'Kombinasi', xpReward: 100, behaviorType: 'maze', isCompleted: false, stars: 0 },
  { id: '5', challengeId: '2', name: 'Tantangan Akhir', xpReward: 150, behaviorType: 'maze', isCompleted: false, stars: 0 },
];

// Mock Student Progress
export const MOCK_STUDENT_PROGRESS: StudentProgress[] = [
  { classroomId: 'cls-4', sectionId: '1', progressPercent: 65 },
  { classroomId: 'cls-4', sectionId: '2', progressPercent: 50 },
  { classroomId: 'cls-5', sectionId: '1', progressPercent: 80 },
  { classroomId: 'cls-5', sectionId: '3', progressPercent: 30 },
];

// Avatars for student login
export const AVATAR_OPTIONS = [
  { id: '1', src: 'https://api.dicebear.com/7.x/thumbs/svg?seed=robot&backgroundColor=4ade80', name: 'Robot' },
  { id: '2', src: 'https://api.dicebear.com/7.x/thumbs/svg?seed=cat&backgroundColor=f472b6', name: 'Kucing' },
  { id: '3', src: 'https://api.dicebear.com/7.x/thumbs/svg?seed=dog&backgroundColor=fbbf24', name: 'Anjing' },
  { id: '4', src: 'https://api.dicebear.com/7.x/thumbs/svg?seed=bear&backgroundColor=a78bfa', name: 'Beruang' },
  { id: '5', src: 'https://api.dicebear.com/7.x/thumbs/svg?seed=bunny&backgroundColor=38bdf8', name: 'Kelinci' },
  { id: '6', src: 'https://api.dicebear.com/7.x/thumbs/svg?seed=fox&backgroundColor=fb923c', name: 'Rubah' },
];

// Students in a classroom for name picker
export const MOCK_CLASSROOM_STUDENTS = [
  { id: '1', name: 'Andi Pratama', avatar: AVATAR_OPTIONS[0].src },
  { id: '2', name: 'Budi Santoso', avatar: AVATAR_OPTIONS[1].src },
  { id: '3', name: 'Citra Dewi', avatar: AVATAR_OPTIONS[2].src },
  { id: '4', name: 'Dani Putra', avatar: AVATAR_OPTIONS[3].src },
  { id: '5', name: 'Eka Sari', avatar: AVATAR_OPTIONS[4].src },
  { id: '6', name: 'Farel Ahmad', avatar: AVATAR_OPTIONS[5].src },
];

// Helper functions
export function getSectionById(id: string): Section | undefined {
  return MOCK_SECTIONS.find(s => s.id === id);
}

export function getChallengesBySectionId(sectionId: string): Challenge[] {
  return MOCK_CHALLENGES.filter(c => c.sectionId === sectionId);
}

export function getItemsByChallengeId(challengeId: string): ChallengeItem[] {
  return MOCK_CHALLENGE_ITEMS.filter(i => i.challengeId === challengeId);
}

export function getClassroomById(id: string): Classroom | undefined {
  return MOCK_CLASSROOMS.find(c => c.id === id);
}

export function getSectionsByClassroomId(classroomId: string): Section[] {
  const classroom = getClassroomById(classroomId);
  if (!classroom) return [];
  return MOCK_SECTIONS.filter(s => classroom.sectionIds.includes(s.id));
}

export function getProgressForSection(classroomId: string, sectionId: string): number {
  const progress = MOCK_STUDENT_PROGRESS.find(
    p => p.classroomId === classroomId && p.sectionId === sectionId
  );
  return progress?.progressPercent ?? 0;
}

// New: Get student by ID
export function getStudentById(id: string): StudentWithAccount | undefined {
  return MOCK_ORG_STUDENTS.find(s => s.id === id);
}

// New: Get activity logs for student
export function getActivityLogsForStudent(studentId: string): ActivityLog[] {
  return MOCK_ACTIVITY_LOGS.filter(l => l.studentId === studentId);
}

// New: Get picture by ID
export function getPictureById(id: string) {
  return PICTURE_PASSWORD_OPTIONS.find(p => p.id === id);
}

// Generate random picture password (Backend: 3 image pins)
export function generatePicturePassword(): string[] {
  const shuffled = [...PICTURE_PASSWORD_OPTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map(p => p.id);
}

// Behavior type icons and colors
export const BEHAVIOR_CONFIG = {
  maze: {
    icon: 'Puzzle',
    color: 'bg-teal-600',
    lightColor: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
    label: 'Maze',
  },
  pixel: {
    icon: 'Grid3X3',
    color: 'bg-teal-500',
    lightColor: 'bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300',
    label: 'Pixel Art',
  },
  music: {
    icon: 'Music',
    color: 'bg-cyan-600',
    lightColor: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
    label: 'Musik',
  },
  pose: {
    icon: 'User',
    color: 'bg-emerald-600',
    lightColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    label: 'Pose',
  },
} as const;

