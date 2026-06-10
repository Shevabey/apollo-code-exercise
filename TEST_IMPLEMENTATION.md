# Test Implementation Guide - Apollo Code Exercise

## Ringkasan

Dokumentasi ini menjelaskan implementasi testing untuk Apollo Code Exercise berdasarkan panduan `guide_testing.md` dan SAAM architecture evaluation. Testing dirancang untuk memastikan kualitas sesuai kriteria LPCFTM (Learnability, Performance, Configurability, Flexibility, Testability, Maintainability).

## Struktur Testing

```
client/src/__tests__/
├── utils/
│   └── testUtils.ts           # Factory functions & helpers
├── core/
│   ├── engine/
│   │   ├── mazeEngine.test.ts       # Unit: Maze logic
│   │   ├── pixelArtEngine.test.ts   # Unit: PixelArt logic
│   └── config/
│       └── configLoader.test.ts      # Validation: Config & JSON schema
└── integration/
    └── saamScenarios.test.ts         # Integration: SAAM evaluation
```

## Running Tests

### 1. Setup Awal

```bash
# Install dependencies
npm install

# Verify installation
npm run test --version
```

### 2. Run Tests

```bash
# Run semua tests
npm test

# Watch mode (untuk development)
npm run test:watch

# Dengan coverage report
npm run test:coverage

# Specific test suites
npm run test:unit           # Engine logic tests
npm run test:validation     # Config validation tests
npm run test:integration    # SAAM scenarios
npm run test:saam          # Full SAAM evaluation

# CI/CD pipeline
npm run test:ci             # Full suite dengan coverage threshold
```

### 3. Coverage Thresholds

Global target:

- **Statements**: 70%
- **Branches**: 60%
- **Functions**: 70%
- **Lines**: 70%

Core Engine (`client/src/core/engine/`):

- **Statements**: 85%
- **Branches**: 80%
- **Functions**: 85%
- **Lines**: 85%

Config Layer (`client/src/core/config/`):

- **Statements**: 95%
- **Branches**: 90%
- **Functions**: 95%
- **Lines**: 95%

## Test Categories

### 1. Unit Tests - Simulation Engines

#### Maze Engine (`mazeEngine.test.ts`)

Focus: Logika navigasi dan collision detection

**Test Coverage:**

- ✅ Position movement (4 directions)
- ✅ Direction turning (left/right/360°)
- ✅ Collision detection
- ✅ Goal achievement
- ✅ Path checking (look ahead)
- ✅ Execution state management
- ✅ Complex path scenarios

**Contoh:**

```typescript
// Test navigasi
expect(moveForward(pos, "EAST")).toEqual({ x: 1, y: 0 });

// Test collision
expect(isValidPath(invalidPos)).toBe(false);

// Test goal
expect(isAtGoal(goalPos)).toBe(true);
```

#### Pixel Art Engine (`pixelArtEngine.test.ts`)

Focus: Manipulasi pixel dan pattern matching

**Test Coverage:**

- ✅ Pixel storage/retrieval
- ✅ Cursor movement & bounds
- ✅ Color management
- ✅ Canvas operations (fill row/column/rect)
- ✅ Pattern matching (complete/partial/mismatch)
- ✅ Canvas state management
- ✅ Step tracking & limits

**Contoh:**

```typescript
// Test pixel fill
pixels.set(`${x},${y}`, color);
expect(pixels.get(`${x},${y}`)).toBe(color);

// Test pattern match
const matched = targetPattern.filter(
  (cell) => pixels.get(`${cell.x},${cell.y}`) === cell.color,
);
```

### 2. Validation Tests - Config Loader

#### ConfigLoader Validation (`configLoader.test.ts`)

Focus: JSON Schema validation & data sanitization

**Test Coverage:**

- ✅ Valid config acceptance
- ✅ Missing required fields detection
- ✅ Invalid field types rejection
- ✅ Boundary value testing
- ✅ Security: XSS/SQL injection prevention
- ✅ Malformed JSON handling
- ✅ Data type coercion
- ✅ Array & nested object validation
- ✅ Unicode & extreme string handling

**Validation Rules:**

```typescript
// Required fields
if (!config.id || typeof config.id !== "string")
  errors.push("Missing or invalid id");

// Type checking
if (typeof config.level !== "number") errors.push("level must be number");

// Boundary checking
if (config.maxBlocks <= 0) errors.push("maxBlocks must be positive");
```

**Security Checks:**

- XSS attempt: `<script>alert('XSS')</script>` → sanitized
- SQL injection: `'; DROP TABLE ...` → logged but safe
- Null/undefined values → rejected in required fields
- Unicode characters → accepted (i18n support)
- String length limits → enforced

### 3. Integration Tests - SAAM Scenarios

#### SAAM Evaluation (`saamScenarios.test.ts`)

Focus: Flexibility & Maintainability arsitektur

**Direct Scenarios (Flexibility):**

1. **Penambahan Gameplay Baru** (Puzzle)
   - Verifikasi: Engine dapat diperluas tanpa modifikasi core
   - Metrik: 0 core changes, 20 lines config added
2. **Modifikasi Aturan Gameplay** (Grid size)
   - Verifikasi: Config loader adaptif terhadap perubahan
   - Metrik: Config validation passing
3. **Evolusi Mode Eksekusi (Single-Player)**
   - Verifikasi: Arsitektur mendukung penambahan `executionMode` tanpa memutus level lama
   - Metrik: Backward compatibility dengan default mode tetap terjaga

**Indirect Scenarios (Maintainability):** 4. **Perubahan Teknologi UI** (Blockly → Text)

- Verifikasi: Simulation engine terpisah dari UI
- Metrik: API compatibility maintained

5. **Optimasi Performa dengan Caching**
   - Verifikasi: Cache tidak break consistency
   - Metrik: Data integrity maintained
6. **Internasionalisasi (i18n)**
   - Verifikasi: Config support multilingual
   - Metrik: Single-language backward compatibility

**Metrics Evaluated:**

- Lines of code modified
- Test coverage maintained (85%+)
- Implementation complexity
- Architectural rating

## LPCFTM Quality Criteria Mapping

### 1. Learnability

**Test Method**: Usability testing + Time-to-task

```
npm run test:integration  # Verify UI/Engine integration
```

### 2. Performance

**Test Method**: Load testing + Benchmarking

```
# Client-side simulation engine performance baseline
npm run test:performance
```

Pengujian performa dilakukan untuk mengukur efisiensi Simulation Engine dalam memproses instruksi pemrograman pada sisi klien (client-side).

Suite performa saat ini:
- `client/src/__tests__/performance/performance.test.ts`
- Maze: loop validasi path (baseline threshold)
- Pixel: loop pattern matching (baseline threshold)

### 3. Configurability

**Test Method**: Config validation + Functional testing

```
npm run test:validation   # All config tests
```

### 4. Flexibility

**Test Method**: SAAM scenario evaluation

```
npm run test:saam         # Flexibility assessment
```

### 5. Testability

**Test Method**: Coverage analysis + Mock ability

```
npm run test:coverage     # Coverage report
```

### 6. Maintainability

**Test Method**: Code quality + Refactoring tests

```
npm run test:saam         # Maintainability assessment
```

## Test Output Interpretation

### Coverage Report

```
File                  | Stmts | Branch | Funcs | Lines
--|---|---|---|---|
All files           |  78%  |  65%   |  82%  |  79%
core/engine/        |  88%  |  85%   |  92%  |  89%
core/config/        |  96%  |  95%   |  98%  |  97%
```

### SAAM Evaluation Report

```
✅ Flexibility Score: 3/3 PASSED
  ├─ Add new gameplay: LOW impact (20 LOC)
  ├─ Modify game rules: LOW impact (config-driven)
  └─ Integrate features: LOW impact (extensible)

✅ Maintainability Score: 4/4 PASSED
  ├─ UI independence: PASS
  ├─ Engine isolation: PASS
  ├─ Config-driven: PASS
  └─ Backward compatibility: PASS

📊 Overall Rating: EXCELLENT
```

## CI/CD Integration

### GitHub Actions Workflow

File: `.github/workflows/testing.yml`

**Pipeline Stages:**

1. **Checkout** - Clone repository
2. **Setup Node.js** - Multiple versions (18.x, 20.x)
3. **Install Dependencies** - npm ci
4. **Run Linter** - Type checking
5. **Unit Tests** - Engine logic
6. **Validation Tests** - Config schema
7. **Integration Tests** - SAAM scenarios
8. **Coverage** - Report upload to Codecov
9. **PR Comment** - Coverage summary in PR

**Triggers:**

- Push to `main` atau `develop`
- Pull request to `main` atau `develop`

**Success Criteria:**

- All tests pass
- Coverage ≥ thresholds
- No linting errors

## Common Issues & Troubleshooting

### Jest Not Found

```bash
npm install
npm run test
```

### Module Resolution Issues

```bash
# Clear cache
jest --clearCache

# Run with verbose
jest --verbose
```

### Timeout Errors

```bash
# Increase timeout for slow tests
jest --testTimeout=20000
```

### Coverage Below Threshold

```bash
# Identify untested code
npm run test:coverage

# Generate HTML report
npx jest --coverage --coverageReporters=html
# Open: coverage/index.html
```

## Best Practices

### Writing Tests

1. **Clear naming**: Describe what is being tested

   ```typescript
   it("should detect collision when moving into invalid path", () => {});
   ```

2. **Arrange-Act-Assert** pattern

   ```typescript
   // Arrange
   const level = createMockMazeLevel();

   // Act
   const result = checkCollision(invalidPos);

   // Assert
   expect(result).toBe(true);
   ```

3. **Use factories** for test data

   ```typescript
   const level = createMockMazeLevel(overrides);
   ```

4. **Mock external dependencies**
   ```typescript
   jest.mock('blockly', () => ({...}));
   ```

### Test Organization

1. Group related tests with `describe`
2. Use `beforeEach` untuk setup yang sama
3. Keep tests focused (single responsibility)
4. Aim for 80%+ coverage on logic

### CI/CD Best Practices

1. Run tests before deployment
2. Fail fast on test failures
3. Track coverage trends
4. Archive test reports

## Continuous Improvement

### Monitoring

- Track coverage trends over time
- Monitor test execution time
- Identify flaky tests
- Collect metrics on scenario changes

### Enhancements

- Add E2E tests (Cypress/Playwright)
- Add visual regression testing
- Add performance benchmarks
- Add load testing

### Documentation

- Keep test docs updated with code
- Document non-obvious test logic
- Share lessons learned
- Create testing guidelines

## References

- `guide_testing.md` - Strategi testing komprehensif
- Jest Documentation: https://jestjs.io
- Testing Library: https://testing-library.com
- SAAM Architecture Evaluation
- LPCFTM Quality Criteria

---

**Last Updated**: April 26, 2026
**Test Infrastructure Version**: 1.0
**Coverage Target**: 80%+
