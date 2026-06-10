# 🚀 Apollo Junior

**Platform belajar coding interaktif untuk anak-anak Indonesia** — bagian dari ekosistem [Apollo Hub](https://apollohub.my.id).

Apollo Junior membantu siswa SD, SMP, dan SMA belajar logika pemrograman melalui tantangan visual yang menyenangkan: drag-and-drop blok, maze, pixel art, musik, dan pose.

---

## 📸 Preview

| Landing Page | Student Dashboard | Educator Dashboard |
|:---:|:---:|:---:|
| ![Landing](client/public/favicon.png) | Siswa login via kode + PIN gambar/password | Kelola kelas, modul, dan Creator Studio |

---

## 🏗️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite 7, Wouter (routing) |
| **Styling** | Tailwind CSS 3, Radix UI, shadcn/ui, Framer Motion |
| **Backend** | Express 5, TypeScript, Drizzle ORM |
| **Database** | PostgreSQL |
| **Auth (Siswa)** | JWT — image pin (SD) / text password (SMP-SMA) |
| **Auth (Guru/Admin)** | SSO via Zitadel (OIDC / PKCE) |
| **API Gateway** | `gateway.apollohub.my.id` |

---

## 📁 Struktur Project

```
apollo-junior/
├── client/                  # Frontend (React + Vite)
│   ├── index.html
│   ├── public/              # Static assets (favicon, dll)
│   └── src/
│       ├── components/      # Reusable UI components (shadcn/ui)
│       ├── data/            # Mock data & helper functions
│       ├── hooks/           # Custom React hooks
│       ├── lib/             # API layer & utilities
│       │   ├── api.ts       # Base fetch wrapper
│       │   ├── auth.ts      # Student auth functions
│       │   ├── sso.ts       # Zitadel SSO (Educator/Admin)
│       │   ├── admin-api.ts # CRUD: users, classrooms, modules
│       │   └── student-api.ts # Student profile & progress
│       └── pages/
│           ├── landing.tsx   # Landing page publik
│           ├── demo.tsx      # Demo maze (tanpa login)
│           ├── auth/         # Login & SSO callback
│           ├── student/      # Dashboard, kelas, play, progress
│           ├── educator/     # Dashboard, kelas, modul, studio
│           └── admin/        # Dashboard, siswa, guru, settings
├── server/                  # Backend (Express)
│   ├── index.ts             # Entry point
│   ├── routes.ts            # API routes
│   └── storage.ts           # Database interface
├── shared/                  # Shared types (frontend ↔ backend)
└── dist/                    # Production build output
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- Akses ke **Zitadel** instance (untuk SSO educator/admin)
- **API Gateway** endpoint

### 1. Clone & Install

```bash
git clone <repo-url>
cd apollo-junior
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env` sesuai environment:

```env
# Zitadel OIDC Configuration
VITE_ZITADEL_AUTHORITY=https://auth.apollohub.my.id
VITE_ZITADEL_CLIENT_ID=<your-client-id>
VITE_ZITADEL_REDIRECT_URI=http://localhost:5000/callback
VITE_ZITADEL_POST_LOGOUT_URI=http://localhost:5000

# API Gateway
VITE_API_BASE_URL=https://gateway.apollohub.my.id/api/v1
```

### 3. Development

```bash
npm run dev
```

Akses di `http://localhost:5000`

### 4. Production Build & Deploy

```bash
# Build
npm run build

# Start production server
npm run start
```

---

## 📜 Scripts

| Script | Perintah | Keterangan |
|--------|----------|------------|
| `npm run dev` | `cross-env NODE_ENV=development tsx server/index.ts` | Development server (HMR aktif) |
| `npm run build` | `tsx script/build.ts` | Build untuk production |
| `npm run build:client` | `vite build` | Build frontend saja |
| `npm run start` | `cross-env NODE_ENV=production node dist/index.cjs` | Jalankan production server |
| `npm run check` | `tsc` | Type checking |
| `npm run db:push` | `drizzle-kit push` | Push schema ke database |

---

## 👥 Role & Fitur

### 🎒 Siswa (Student)
- Login dengan **kode siswa** + **PIN gambar** (SD) atau **password** (SMP/SMA)
- Dashboard personal dengan profil dan daftar kelas
- Akses modul pembelajaran di dalam kelas
- Mode demo tanpa login (maze dasar)

### 👩‍🏫 Guru (Educator)
- Login via **SSO Zitadel**
- Buat dan kelola kelas (CRUD)
- Buat dan kelola modul pembelajaran (CRUD)
- Creator Studio untuk menyusun materi
- Assign modul & siswa ke kelas

### 🛡️ Admin
- Login via **SSO Zitadel**
- Kelola semua siswa (registrasi, lihat daftar)
- Kelola semua kelas (overview organisasi)
- Kelola guru *(coming soon)*
- Laporan & settings *(coming soon)*

---

## 🔌 API Integration Status

| Kategori | Status |
|----------|--------|
| Auth Siswa (login, register, pins) | ✅ Terintegrasi |
| Auth SSO (Zitadel OIDC) | ✅ Terintegrasi |
| Users CRUD | ⏳ Partial (list ada, detail belum) |
| Classrooms CRUD | ✅ Terintegrasi |
| Modules CRUD | ⏳ Partial (create/read ada, update/delete menunggu backend) |
| Lessons & Exercises | ❌ Menunggu backend |
| Reports & Analytics | ❌ Menunggu backend |

> Lihat [backend-requirements.md](./docs/backend-requirements.md) untuk detail endpoint yang dibutuhkan.

---

## 📄 License

MIT
