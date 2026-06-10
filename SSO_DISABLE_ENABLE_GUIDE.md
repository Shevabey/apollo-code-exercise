# 🔐 SSO Enable/Disable Guide - Apollo Code Exercise

Panduan untuk menonaktifkan dan mengaktifkan kembali Zitadel SSO (Single Sign-On) untuk authentication educator/admin.

---

## 📋 Ringkas

- **SEMUA Authentication Dinonaktifkan**: Akses penuh ke semua routes tanpa login
- **SSO Diaktifkan**: Semua routes dilindungi oleh authentication masing-masing
- **Student Login**: JWT authentication (normal)
- **Educator/Admin Login**: Zitadel SSO authentication (normal)

---

## ❌ Cara Menonaktifkan SSO (Dev Mode)

### Step 1: Update `.env` file

Edit file `.env` Anda (atau salin dari `.env.example`):

```env
VITE_SSO_DISABLED=true
```

### Step 2: Restart Dev Server

Hentikan server yang berjalan:

```bash
Ctrl + C
```

Jalankan ulang:

```bash
npm run dev
```

### Step 3: Verifikasi

Buka browser dan coba akses:

- ✅ `http://localhost:5000/educator/dashboard` - **Langsung akses tanpa login**
- ✅ `http://localhost:5000/admin/dashboard` - **Langsung akses tanpa login**
- ✅ `http://localhost:5000/student/dashboard` - **Langsung akses tanpa login**

Lihat console browser, akan ada pesan:

```
[SSO] DEV MODE: Full access granted (SSO disabled)
[SSO] DEV MODE: Returning mock user (SSO disabled)
[Landing] SSO disabled, redirecting to educator dashboard
[Student Auth] DEV MODE: Authentication disabled, setting static student data
```

---

## ✅ Cara Mengaktifkan Kembali SSO (Production Mode)

### Step 1: Update `.env` file

Edit file `.env` Anda:

```env
VITE_SSO_DISABLED=false
```

Pastikan konfigurasi Zitadel sudah benar:

```env
VITE_ZITADEL_AUTHORITY=https://auth.apollohub.my.id
VITE_ZITADEL_CLIENT_ID=362019148898762755
VITE_ZITADEL_REDIRECT_URI=http://localhost:5000/callback
VITE_ZITADEL_POST_LOGOUT_URI=http://localhost:5000
```

### Step 2: Restart Dev Server

```bash
npm run dev
```

### Step 3: Verifikasi

Buka browser dan coba akses educator/admin routes:

- 🔴 `http://localhost:5000/educator/dashboard` - **Redirect ke Zitadel login**
- 🔴 `http://localhost:5000/admin/dashboard` - **Redirect ke Zitadel login**

Anda akan diarahkan ke:

```
https://auth.apollohub.my.id/oauth/authorize?...
```

---

## 🔍 Implementasi Teknis

### File yang Diubah

#### 1. `client/src/lib/sso.ts`

Ditambahkan dev bypass logic:

```typescript
const SSO_DISABLED = import.meta.env.VITE_SSO_DISABLED === "true";

// Mock user untuk development
const MOCK_DEV_USER: User = {
  access_token: "dev-mock-token",
  token_type: "Bearer",
  scope: "openid profile email",
  profile: {
    iss: "dev",
    sub: "dev-user-123",
    name: "Developer (Dev Mode)",
    email: "dev@apollohub.local",
    email_verified: true,
    given_name: "Developer",
    family_name: "Dev Mode",
    picture: "",
  },
  expires_in: 86400,
  expired: false,
  scopes: ["openid", "profile", "email"],
  toStorageString: function () {
    return JSON.stringify(this);
  },
  id_token: "dev-mock-id-token",
};

// Function yang di-modify:
export async function isSsoAuthenticated(): Promise<boolean> {
  if (SSO_DISABLED) {
    console.log("[SSO] DEV MODE: Full access granted (SSO disabled)");
    return true; // ← Always true jika SSO disabled
  }
  // ... normal flow
}

export async function getSsoUser(): Promise<User | null> {
  if (SSO_DISABLED) {
    console.log("[SSO] DEV MODE: Returning mock user (SSO disabled)");
    return MOCK_DEV_USER;
  }
  // ... normal flow
}

export async function getSsoToken(): Promise<string | null> {
  if (SSO_DISABLED) {
    console.log("[SSO] DEV MODE: Returning mock token (SSO disabled)");
    return MOCK_DEV_USER.id_token || null;
  }
  return user?.id_token || null;
}
```

#### 2. `client/src/pages/landing.tsx`

**Updated**: Button "Masuk Siswa" sekarang juga bypass auth:

```typescript
const handleStudentLogin = async () => {
  // Check if auth disabled (dev mode)
  const authDisabled = import.meta.env.VITE_SSO_DISABLED === "true";

  if (authDisabled) {
    // Auth disabled — redirect directly to student dashboard with mock tokens
    const { saveTokens } = await import("@/lib/utils");
    saveTokens("dev-student-mock-token", "dev-student-mock-refresh-token");
    navigate("/student/dashboard", { replace: true });
    return;
  }

  // Auth enabled — redirect to login page
  navigate("/auth/login", { replace: true });
};
```

**Button yang terpengaruh:**

- Hero: "Masuk Siswa" → Direct redirect ke dashboard (bypass auth)
- Header: "Masuk Guru & Admin" → Direct redirect ke dashboard (bypass SSO)
- Hero: "Masuk Guru" → Direct redirect ke dashboard (bypass SSO)
- Hero: "Admin" → Direct redirect ke dashboard (bypass SSO)

#### 3. `.env.example`

Ditambahkan flag baru:

```env
VITE_SSO_DISABLED=false
```

#### 4. `client/src/pages/auth/student.tsx`

Ditambahkan bypass logic untuk student authentication:

```typescript
// Check if SSO is disabled (dev mode) - bypass all auth
const isAuthDisabled = import.meta.env.VITE_SSO_DISABLED === "true";

// Auto-redirect if auth disabled
useEffect(() => {
  if (isAuthDisabled) {
    console.log(
      "[Student Auth] DEV MODE: Authentication disabled, redirecting to student dashboard",
    );
    // Create mock tokens for student
    const mockAccessToken = "dev-student-mock-token";
    const mockRefreshToken = "dev-student-mock-refresh-token";
    saveTokens(mockAccessToken, mockRefreshToken);
    navigate("/student/dashboard", { replace: true });
  }
}, [isAuthDisabled, navigate]);
```

**Button yang terpengaruh:**

- Landing page "Masuk Siswa" → tetap ke `/auth/login` (tapi auto-redirect)
- Student login page → auto-redirect ke dashboard

#### 5. `.env.example`

Ditambahkan flag baru:

```env
VITE_SSO_DISABLED=false
```

#### 6. `client/src/components/protected-route.tsx`

**Tidak diubah** - menggunakan `isSsoAuthenticated()` yang sudah dibuat bypass-able.

#### 7. `client/src/pages/auth/student.tsx`

**Updated**: Button "Lanjut" bypass untuk development mode:

```typescript
// When VITE_SSO_DISABLED=true:
// - Button "Lanjut" bypass API check - langsung ke step 'image'
// - Bisa input kode siswa sembarang (minimal 3 karakter)
// - Student info: has_image_pin: true, has_password: false
// - Image login menggunakan mock tokens tanpa API call
```

---

## 📊 Status Comparison

| Feature            |      SSO Enabled       |                 SSO Disabled                 |
| ------------------ | :--------------------: | :------------------------------------------: |
| Educator Routes    | 🔒 Protected (Zitadel) |                ✅ Full Access                |
| Admin Routes       | 🔒 Protected (Zitadel) |                ✅ Full Access                |
| Student Routes     |   🔒 Protected (JWT)   |                ✅ Full Access                |
| Landing Buttons    |    Redirect ke SSO     |             Direct ke Dashboard              |
| Student Login Page |   JWT Auth Required    | Input kode sembarang + Image password (mock) |
| Mock User          |  ❌ Real Zitadel User  |            ✅ dev@apollohub.local            |
| Production Ready   |         ✅ Yes         |                 ❌ Dev Only                  |

---

## ⚠️ Important Notes

### Dev Mode Only

- **JANGAN gunakan `VITE_SSO_DISABLED=true` di production**
- Hanya untuk local development & testing
- Mock token: `dev-mock-id-token` (tidak valid untuk backend)
- **SEMUA authentication dinonaktifkan** - educator, admin, dan student

### API Backend

Jika backend juga perlu bypass, Anda mungkin perlu:

1. Create mock endpoint atau bypass di backend
2. Atau gunakan static auth token untuk testing
3. Update `.env` di server jika ada `SERVER_SSO_DISABLED` flag

### Landing Page Behavior

- **SSO Disabled**: Button educator/admin langsung ke dashboard
- **SSO Enabled**: Button educator/admin redirect ke Zitadel login
- **Student Login Page**: Auto-redirect ke dashboard (bypass JWT)

---

## 🔧 Troubleshooting

### Problem: "Still redirecting ke Zitadel setelah set VITE_SSO_DISABLED=true"

**Solution**:

1. Ensure file `.env` sudah tersimpan dengan `VITE_SSO_DISABLED=true`
2. Restart dev server (`npm run dev`)
3. Refresh browser (`Ctrl + F5` atau `Cmd + Shift + R`)
4. Check browser console untuk pesan SSO

### Problem: "Mock token tidak diterima backend"

**Solution**:
Backend masih memvalidasi token real Zitadel. Anda perlu:

1. Update backend SSO validation untuk development
2. Atau bypass API calls dalam client dev mode
3. Lihat backend documentation untuk dev mode setup

### Problem: "Student login tidak berfungsi"

**Solution**:
Student login menggunakan JWT authentication terpisah, tidak terpengaruh oleh SSO bypass. Pastikan:

1. Backend API untuk student login berjalan
2. Database connection OK
3. JWT secret sudah dikonfigurasi

**Jika menggunakan dev mode (VITE_SSO_DISABLED=true)**:
Student login page akan menampilkan form input kode siswa. Masukkan kode apapun (minimal 3 karakter) dan klik "Lanjut" - akan langsung ke step pilih gambar tanpa API check. Pilih 3 gambar apapun untuk login dengan mock tokens.

---

## 📝 Related Files

- **SSO Configuration**: `client/src/lib/sso.ts`
- **Landing Page**: `client/src/pages/landing.tsx`
- **Student Login Page**: `client/src/pages/auth/student.tsx`
- **Protected Routes**: `client/src/components/protected-route.tsx`
- **Authentication Logic**: `client/src/lib/auth.ts`
- **Environment Config**: `.env` / `.env.example`
- **App Router**: `client/src/App.tsx`

---

## 🚀 Quick Reference

```bash
# Disable SSO (Dev Mode)
echo "VITE_SSO_DISABLED=true" >> .env
npm run dev

# Re-enable SSO (Production Mode)
echo "VITE_SSO_DISABLED=false" >> .env
npm run dev
```

---

## 📋 Current Status (April 24, 2026)

**Authentication Status**: ❌ ALL DISABLED (Dev Mode)
**Mock User**: dev@apollohub.local
**Educator/Admin Access**: ✅ Full Access
**Student Access**: ✅ Full Access
**Landing Buttons**: Direct redirect to dashboard
**Student Login Page**: Input kode sembarang + Image password

---

**Last Updated**: 2026-04-24  
**Created for**: Apollo Code Exercise - Semester 8 TA  
**Version**: 1.4.0

- Mock token: `dev-mock-id-token` - **tidak valid untuk backend**

### API Backend

Jika backend juga perlu bypass, Anda mungkin perlu:

1. Create mock endpoint atau bypass di backend
2. Atau gunakan static auth token untuk testing
3. Update `.env` di server jika ada `SERVER_SSO_DISABLED` flag

---

## 🔧 Troubleshooting

### Problem: "Still redirecting ke Zitadel setelah set VITE_SSO_DISABLED=true"

**Solution**:

1. Ensure file `.env` sudah tersimpan dengan `VITE_SSO_DISABLED=true`
2. Restart dev server (`npm run dev`)
3. Refresh browser (`Ctrl + F5` atau `Cmd + Shift + R`)
4. Check browser console untuk pesan SSO

### Problem: "Mock token tidak diterima backend"

**Solution**:
Backend masih memvalidasi token real Zitadel. Anda perlu:

1. Update backend SSO validation untuk development
2. Atau bypass API calls dalam client dev mode
3. Lihat backend documentation untuk dev mode setup

---

## 📝 Related Files

- **SSO Configuration**: `client/src/lib/sso.ts`
- **Protected Routes**: `client/src/components/protected-route.tsx`
- **Authentication Logic**: `client/src/lib/auth.ts`
- **Environment Config**: `.env` / `.env.example`
- **App Router**: `client/src/App.tsx`

---

## 🚀 Quick Reference

```bash
# Disable SSO (Dev Mode)
echo "VITE_SSO_DISABLED=true" >> .env
npm run dev

# Re-enable SSO (Production Mode)
echo "VITE_SSO_DISABLED=false" >> .env
npm run dev
```

---

**Last Updated**: 2026-04-24  
**Created for**: Apollo Code Exercise - Semester 8 TA  
**Version**: 1.0.0
