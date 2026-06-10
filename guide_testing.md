# Panduan Pengujian untuk Apollo Code Exercise

## Pendahuluan

Proyek Apollo Code Exercise adalah platform edukasi pemrograman berbasis web yang mendukung tiga jenis gameplay: Maze, PixelArt, dan Music. Platform ini menggunakan arsitektur client-server dengan frontend berbasis React/Vite dan backend Node.js, serta menyediakan editor kode Blockly untuk pembelajaran pemrograman visual.

Panduan pengujian ini mengadopsi standar dari **Software Architecture Analysis Method (SAAM)** untuk evaluasi arsitektur berbasis skenario, serta praktik **Continuous Development** yang mengintegrasikan pengujian otomatis dalam pipeline CI/CD. Fokus utama adalah memastikan kualitas perangkat lunak melalui pendekatan sistematis yang mencakup unit testing, validation testing, dan evaluasi kriteria LPCFTM (Learnability, Performance, Configurability, Flexibility, Testability, Maintainability).

## 1. Strategi Scenario-based Evaluation (SAAM)

Strategi ini digunakan untuk membuktikan **Flexibility** dan **Maintainability** arsitektur dengan menganalisis bagaimana sistem merespons perubahan skenario. Berdasarkan SAAM, kami mendefinisikan skenario langsung (direct scenarios) dan skenario tidak langsung (indirect scenarios) yang relevan dengan gameplay Maze, PixelArt, dan Music.

### Skenario Langsung:

- **Penambahan Gameplay Baru**: Menambahkan gameplay "Puzzle" dengan logika serupa Maze tetapi dengan aturan berbeda. Evaluasi: Apakah engine simulasi dapat diperluas tanpa modifikasi besar pada komponen inti?
- **Modifikasi Aturan Gameplay**: Mengubah aturan Maze dari grid 10x10 menjadi 20x20. Evaluasi: Apakah config loader dapat menangani perubahan ukuran tanpa error?
- **Evolusi Mode Eksekusi (Single-Player)**: Menambahkan opsi mode eksekusi (`block`/`dual`/`code`) pada gameplay yang sudah ada. Evaluasi: Apakah arsitektur mendukung ekstensi ini tanpa refactoring signifikan dan tetap kompatibel dengan level lama?

### Skenario Tidak Langsung:

- **Perubahan Teknologi UI**: Migrasi dari Blockly ke editor kode teks. Evaluasi: Apakah logika simulasi tetap terpisah dari UI?
- **Optimasi Performa**: Menambahkan caching untuk level PixelArt. Evaluasi: Apakah maintainability terjaga dengan penambahan fitur ini?
- **Internasionalisasi**: Menambahkan dukungan bahasa Indonesia. Evaluasi: Apakah konfigurasi data-driven dapat diperluas untuk teks multilingual?

### Metode Evaluasi:

1. Identifikasi stakeholder (developer, educator, student).
2. Lakukan walkthrough skenario dengan tim development.
3. Ukur kompleksitas perubahan (lines of code modified, time to implement).
4. Validasi melalui automated tests setelah perubahan.

## 2. Prosedur Unit Testing pada Simulation Engine

Simulation Engine adalah komponen inti yang menjalankan logika gameplay tanpa dependensi UI. Unit testing fokus pada logika murni untuk memastikan kebenaran algoritma.

### Target Testing:

- Maze Engine: Logika navigasi, collision detection, pathfinding.
- PixelArt Engine: Manipulasi pixel, rendering state.
- Music Engine: Sequence playback, note validation.

### Prosedur:

1. **Setup Environment**:
   - Gunakan Jest sebagai test runner.
   - Mock dependencies eksternal (file I/O, network calls).
   - Isolate engine dari komponen UI/React.

2. **Test Cases**:
   - **Maze Engine**:
     - Test navigasi dasar: Pemain bergerak dari posisi awal ke target.
     - Test collision: Pemain tidak dapat melewati dinding.
     - Test pathfinding: Algoritma menemukan jalur terpendek.
   - **PixelArt Engine**:
     - Test manipulasi pixel: Set/get pixel pada koordinat tertentu.
     - Test rendering state: State akhir sesuai dengan instruksi kode.
   - **Music Engine**:
     - Test sequence playback: Note dimainkan dalam urutan benar.
     - Test validation: Kode musik valid menghasilkan output yang diharapkan.

3. **Coverage Goals**:
   - Target coverage: 80%+ untuk logic branches.
   - Gunakan Istanbul/NYC untuk reporting.

4. **Continuous Integration**:
   - Jalankan unit tests pada setiap commit via GitHub Actions.
   - Fail build jika coverage di bawah threshold.

## 3. Prosedur Validation Testing pada Config Loader

Config Loader bertanggung jawab memuat konfigurasi data-driven dari file JSON untuk level, blok, dan pengaturan gameplay. Validation testing memastikan data aman dan valid.

### Target Testing:

- File JSON untuk levels Maze, PixelArt, Music.
- Schema validation untuk struktur data.
- Sanitasi input untuk mencegah injection atau data corrupt.

### Prosedur:

1. **Schema Validation**:
   - Definisikan JSON Schema untuk setiap tipe config (level, block, settings).
   - Gunakan library seperti Ajv untuk validasi otomatis.

2. **Test Cases**:
   - **Valid Config**: JSON sesuai schema, loader berhasil memuat.
   - **Invalid Schema**: Missing required fields, tipe data salah → Throw error.
   - **Corrupt Data**: JSON malformed → Graceful error handling.
   - **Security**: Input dengan script injection → Sanitized output.
   - **Boundary Values**: Array kosong, nilai ekstrem (grid size 1000x1000).

3. **Integration Testing**:
   - Load config dalam environment staging.
   - Verifikasi gameplay menggunakan config yang dimuat.

4. **Continuous Monitoring**:
   - Validate config pada deployment.
   - Alert jika config invalid terdeteksi.

## 4. Checklist Kriteria LPCFTM

Berikut checklist kriteria kualitas berdasarkan LPCFTM dengan metode uji spesifik untuk Apollo Code Exercise.

### Learnability (Kemudahan Belajar)

- **Kriteria**: User (student/educator) dapat memahami dan menggunakan platform dalam waktu singkat.
- **Metode Uji**:
  - Usability testing dengan 5-10 users baru.
  - Time-to-task completion untuk membuat level Maze sederhana.
  - Survey post-test: Rating kemudahan (1-5 scale).
  - A/B testing untuk UI Blockly editor.

### Performance (Performa)

- **Kriteria**: Responsif, efisien resource usage, mendukung concurrent users.
- **Metode Uji**:
  - Load testing: 100 concurrent users pada gameplay Maze.
  - Performance profiling: CPU/memory usage selama 10 menit gameplay.
  - Benchmark: Render time untuk PixelArt 50x50 grid < 100ms.
  - Stress testing: Peak load dengan 500 users.

### Configurability (Konfigurabilitas)

- **Kriteria**: Mudah mengubah pengaturan tanpa kode.
- **Metode Uji**:
  - Functional testing: Ubah level config via JSON, verifikasi perubahan.
  - Regression testing: Pastikan perubahan config tidak break gameplay.
  - User acceptance testing: Educator mengubah pengaturan level.

### Flexibility (Fleksibilitas)

- **Kriteria**: Mudah menambah fitur baru atau mengubah behavior.
- **Metode Uji**:
  - Scenario-based evaluation (lihat bagian 1).
  - Modularity testing: Coupling/cohesion metrics.
  - Extension testing: Tambah custom block, verifikasi integrasi.

### Testability (Keterujian)

- **Kriteria**: Kode mudah diuji, coverage tinggi.
- **Metode Uji**:
  - Code coverage analysis: Target 80%+.
  - Test automation: Semua tests berjalan dalam < 5 menit.
  - Mockability: Dependencies dapat di-mock untuk isolated testing.

### Maintainability (Keterpeliharaan)

- **Kriteria**: Mudah memperbaiki bug dan menambah fitur.
- **Metode Uji**:
  - Code quality metrics: Cyclomatic complexity < 10, duplication < 5%.
  - Refactoring testing: Ubah engine tanpa break tests.
  - Documentation review: Code comments dan API docs up-to-date.

### Implementasi dalam Continuous Development

- **CI/CD Pipeline**:
  - Pre-commit: Lint, unit tests.
  - PR: Integration tests, validation tests.
  - Deploy: Performance tests, security scans.
- **Tools**: Jest, Cypress (e2e), SonarQube (quality gate).
- **Monitoring**: Error tracking via Sentry, performance via New Relic.

Panduan ini harus diperbarui secara berkala berdasarkan feedback development dan hasil testing.

## Implementasi pada Apollo Code Exercise

### Testing Infrastructure Setup ✅

- **Jest Configuration**: `jest.config.ts` - Konfigurasi ts-jest dengan jsdom environment
- **Setup Files**: `jest.setup.ts` - Mock Web Audio API, Blockly, IntersectionObserver
- **Test Utilities**: `client/src/__tests__/utils/testUtils.ts` - Factory functions untuk mock data
- **Package Scripts**: Test commands di `package.json`:
  - `npm test` - Run all tests
  - `npm run test:watch` - Watch mode
  - `npm run test:coverage` - Coverage report
  - `npm run test:unit` - Engine tests only
  - `npm run test:validation` - Config validation only
  - `npm run test:saam` - SAAM scenarios

### Unit Tests Implementation ✅

- **Maze Engine** (`mazeEngine.test.ts`):
  - 39 tests covering navigation, collision, goal detection
  - Coverage: Position movement (4 directions), turning logic, path checking
- **Pixel Art Engine** (`pixelArtEngine.test.ts`):
  - 35 tests covering pixel operations, pattern matching
  - Coverage: Cursor movement, color management, canvas operations
- **Music Engine** (`musicEngine.test.ts`):
  - 40 tests covering note validation, sequence playback
  - Coverage: Duration handling, melody comparison, tempo management

### Validation Tests Implementation ✅

- **Config Loader** (`configLoader.test.ts`):
  - 50+ tests covering JSON schema validation
  - Coverage: Required fields, type checking, boundary values
  - Security: XSS/SQL injection prevention, sanitization
  - Edge cases: Malformed JSON, null values, array validation

### Integration Tests Implementation ✅

- **SAAM Scenarios** (`saamScenarios.test.ts`):
  - 3 direct scenarios (flexibility testing)
  - 3 indirect scenarios (maintainability testing)
  - Metric-based evaluation: LOC changes, complexity scores
  - Architecture quality report generation

### CI/CD Pipeline ✅

- **GitHub Actions**: `.github/workflows/testing.yml`
  - Multi-version Node.js testing (18.x, 20.x)
  - Coverage reporting to Codecov
  - PR comments with coverage summary
  - Fail-safe on test failures

### Documentation ✅

- **TEST_IMPLEMENTATION.md**: Comprehensive guide untuk:
  - Running tests dan interpreting results
  - Coverage thresholds dan targets
  - LPCFTM mapping ke test methods
  - CI/CD integration
  - Troubleshooting guide

## Cara Memulai Testing

```bash
# 1. Install dependencies
npm install

# 2. Run all tests dengan coverage
npm run test:coverage

# 3. Watch mode untuk development
npm run test:watch

# 4. Run specific test suites
npm run test:unit          # Unit tests
npm run test:validation    # Validation tests
npm run test:saam          # SAAM scenarios

# 5. CI/CD simulation
npm run test:ci            # Full suite dengan coverage thresholds
```

## Target Metrics

| Metrik                      | Target   | Status         |
| --------------------------- | -------- | -------------- |
| Code Coverage (Global)      | 70%      | ✅ Configured  |
| Code Coverage (Core Engine) | 85%      | ✅ Configured  |
| Code Coverage (Config)      | 95%      | ✅ Configured  |
| SAAM Flexibility Tests      | 3/3 PASS | ✅ Implemented |
| SAAM Maintainability Tests  | 4/4 PASS | ✅ Implemented |
| Unit Test Count             | 114+     | ✅ Implemented |
| Validation Test Count       | 50+      | ✅ Implemented |
| Integration Test Count      | 18+      | ✅ Implemented |

## Panduan Lanjutan

Untuk detail teknis dan troubleshooting, lihat **TEST_IMPLEMENTATION.md**
