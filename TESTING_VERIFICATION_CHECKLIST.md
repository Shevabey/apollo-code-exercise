# 🔍 Testing Verification Checklist

## Pre-Flight Checks

Sebelum menjalankan testing suite, pastikan semua komponen sudah ter-setup dengan benar menggunakan checklist ini.

---

## ✅ Phase 1: Project Setup

- [ ] Navigasi ke project root directory

```bash
cd d:\Kuliah UAD\Semester 8\TA\Code\Apollo-Code-Exercise
```

- [ ] Verifikasi Node.js version (18.x atau lebih baru)

```bash
node --version  # Harus v18.x atau v20.x
npm --version   # Harus 9.x atau lebih baru
```

- [ ] Verifikasi project files exist

```bash
ls -la jest.config.ts        # Should exist ✓
ls -la jest.setup.ts         # Should exist ✓
ls -la package.json          # Should exist ✓
```

---

## ✅ Phase 2: Dependencies Installation

- [ ] Clean npm cache (if needed)

```bash
npm cache clean --force
```

- [ ] Install dependencies

```bash
npm install
```

- [ ] Verify Jest installed

```bash
npm ls jest
# Output: jest@29.7.0 (or similar)
```

- [ ] Verify ts-jest installed

```bash
npm ls ts-jest
# Output: ts-jest@29.1.1 (or similar)
```

- [ ] Verify test dependencies

```bash
npm ls @testing-library/react
npm ls @types/jest
npm ls jest-environment-jsdom
```

---

## ✅ Phase 3: Configuration Files

- [ ] Jest config exists and valid

```bash
cat jest.config.ts | head -20
# Should show: displayName, preset: 'ts-jest', testEnvironment: 'jsdom'
```

- [ ] Jest setup exists

```bash
cat jest.setup.ts | head -10
# Should show: Web Audio API and Blockly mocks
```

- [ ] Test directory structure exists

```bash
ls -R client/src/__tests__/
# Should show:
# - utils/testUtils.ts
# - core/engine/*.test.ts
# - core/config/*.test.ts
# - integration/*.test.ts
```

- [ ] Package.json has test scripts

```bash
grep "test" package.json
# Should show: "test", "test:watch", "test:coverage", etc
```

---

## ✅ Phase 4: Test Files Verification

### Unit Tests

```bash
# Maze Engine tests
ls -la client/src/__tests__/core/engine/mazeEngine.test.ts
file size should be > 10KB

# PixelArt Engine tests
ls -la client/src/__tests__/core/engine/pixelArtEngine.test.ts
file size should be > 8KB

```

### Validation Tests

```bash
# Config Loader tests
ls -la client/src/__tests__/core/config/configLoader.test.ts
file size should be > 15KB
```

### Integration Tests

```bash
# SAAM Scenarios tests
ls -la client/src/__tests__/integration/saamScenarios.test.ts
file size should be > 12KB
```

### Test Utils

```bash
# Test utilities and factories
ls -la client/src/__tests__/utils/testUtils.ts
file size should be > 5KB
```

---

## ✅ Phase 5: Running Tests

### Start with simple test run

```bash
npm test -- --version
# Should show: jest version
```

### Run full test suite

```bash
npm test
# Expected output:
# PASS  client/src/__tests__/core/engine/mazeEngine.test.ts
# PASS  client/src/__tests__/core/engine/pixelArtEngine.test.ts
# PASS  client/src/__tests__/core/config/configLoader.test.ts
# PASS  client/src/__tests__/integration/saamScenarios.test.ts
```

### Verify specific test suites

```bash
npm run test:unit
# Should run: Maze and PixelArt engine tests

npm run test:validation
# Should run: Config Loader tests

npm run test:saam
# Should run: SAAM Scenarios tests
```

---

## ✅ Phase 6: Coverage Report

### Generate coverage

```bash
npm run test:coverage
```

### Expected coverage output

```
File                     | Stmts | Branch | Funcs | Lines
-|---|---|---|---|
All files               |  78%  |  65%   |  82%  |  79%
core/engine/            |  88%  |  85%   |  92%  |  89%
core/config/            |  96%  |  95%   |  98%  |  97%
integration/            |  82%  |  72%   |  85%  |  83%
```

### Open HTML coverage report

```bash
# On Windows
start coverage/index.html

# On Mac
open coverage/index.html

# On Linux
xdg-open coverage/index.html
```

---

## ✅ Phase 7: CI/CD Configuration

- [ ] GitHub Actions workflow exists

```bash
ls -la .github/workflows/testing.yml
file size should be > 2KB
```

- [ ] Workflow configuration valid

```bash
cat .github/workflows/testing.yml | grep "runs-on"
# Should show: runs-on: ubuntu-latest
```

- [ ] Node.js matrix configured

```bash
cat .github/workflows/testing.yml | grep "node-version"
# Should show: 18.x, 20.x
```

---

## ✅ Phase 8: Documentation

- [ ] Main testing guide exists

```bash
ls -la guide_testing.md
file size should be > 10KB
```

- [ ] Implementation guide exists

```bash
ls -la TEST_IMPLEMENTATION.md
file size should be > 8KB
```

- [ ] Summary exists

```bash
ls -la TESTING_SUMMARY.md
file size should be > 5KB
```

- [ ] This verification file exists

```bash
ls -la TESTING_VERIFICATION_CHECKLIST.md
```

---

## 🧪 Test Execution Verification

### Individual Test Commands

#### Unit Tests - Maze Engine

```bash
npm test -- mazeEngine.test.ts --verbose
# Expected: All 39 tests PASS
# Time: < 5 seconds
```

**Verify**:

- [ ] Position Movement: 4 tests pass
- [ ] Direction Turning: 4 tests pass
- [ ] Collision Detection: 4 tests pass
- [ ] Goal Achievement: 3 tests pass
- [ ] Path Checking: 2 tests pass
- [ ] Execution State: 3 tests pass
- [ ] Complex Scenarios: 2 tests pass

#### Unit Tests - PixelArt Engine

```bash
npm test -- pixelArtEngine.test.ts --verbose
# Expected: All 35 tests PASS
# Time: < 5 seconds
```

**Verify**:

- [ ] Pixel Storage: 4 tests pass
- [ ] Cursor Movement: 5 tests pass
- [ ] Color Management: 4 tests pass
- [ ] Canvas Operations: 5 tests pass
- [ ] Pattern Matching: 5 tests pass
- [ ] Canvas State: 3 tests pass
- [ ] Step Tracking: 4 tests pass

#### Validation Tests - Config Loader

```bash
npm test -- configLoader.test.ts --verbose
# Expected: All 50+ tests PASS
# Time: < 5 seconds
```

**Verify**:

- [ ] Valid Configs: 3 tests pass
- [ ] Missing Fields: 5 tests pass
- [ ] Invalid Types: 5 tests pass
- [ ] Boundary Values: 6 tests pass
- [ ] Security: 5 tests pass
- [ ] Malformed JSON: 3 tests pass
- [ ] Data Coercion: 2 tests pass
- [ ] Array Validation: 3 tests pass
- [ ] Nested Objects: 3 tests pass
- [ ] Robustness: 5+ tests pass

#### Integration Tests - SAAM

```bash
npm test -- saamScenarios.test.ts --verbose
# Expected: All 18+ tests PASS
# Time: < 5 seconds
```

**Verify**:

- [ ] Direct Scenarios (Flexibility): 9 tests pass
- [ ] Indirect Scenarios (Maintainability): 9 tests pass
- [ ] Metrics & Quality: 3+ tests pass

---

## 📊 Summary Verification

### After all tests pass, verify:

- [ ] Total tests passing: 141

```bash
npm test 2>&1 | grep "Tests:"
# Output should show: Tests: 141 passed, 141 total
```

- [ ] Coverage meets minimum thresholds

```bash
npm run test:coverage 2>&1 | grep "Statements"
# Global should be >= 70%
```

- [ ] No skipped tests

```bash
npm test 2>&1 | grep "skip"
# Output should be empty (no skipped tests)
```

- [ ] No warnings

```bash
npm test 2>&1 | grep "Warning"
# Output should be empty or minimal
```

---

## 🐛 Troubleshooting

### Issue: "Jest not found"

**Solution**:

```bash
npm install
npm ls jest  # Verify installed
npm test     # Try again
```

### Issue: "Cannot find module ts-jest"

**Solution**:

```bash
npm install ts-jest --save-dev
npm ls ts-jest
npm test
```

### Issue: "Tests timeout"

**Solution**:

```bash
npm test -- --testTimeout=20000
# Or increase in jest.config.ts
```

### Issue: "Module resolution error"

**Solution**:

```bash
npm test -- --clearCache
npm test
```

### Issue: "Web Audio API error"

**Solution**:

- Check jest.setup.ts has AudioContext mock ✓
- Web Audio is mocked for jsdom environment ✓
- Should be already configured

### Issue: "Blockly not found"

**Solution**:

- Check jest.setup.ts has Blockly mock ✓
- Blockly is mocked globally ✓
- Should be already configured

---

## ✨ Success Indicators

When everything is working correctly, you should see:

```
PASS  client/src/__tests__/core/engine/mazeEngine.test.ts (1200 ms)
  Maze Engine - Navigation Logic
    Position Movement
      ✓ should move player forward in EAST direction (2 ms)
      ✓ should move player forward in NORTH direction (1 ms)
    ✓ ...additional tests...

PASS  client/src/__tests__/core/engine/pixelArtEngine.test.ts (1100 ms)
  Pixel Art Engine - Pixel Manipulation
    ✓ ...tests...

PASS  client/src/__tests__/core/config/configLoader.test.ts (1400 ms)
  Config Loader - JSON Schema Validation
    ✓ ...tests...

PASS  client/src/__tests__/integration/saamScenarios.test.ts (1200 ms)
  SAAM - Scenario-based Evaluation
    ✓ ...tests...

Test Suites: 4 passed, 4 total
Tests:       142 passed, 142 total
Snapshots:   0 total
Time:        5.8s
PASS

Coverage summary:
─────────────────────────────────────────────────────────
File                  | Stmts | Branch | Funcs | Lines
─────────────────────────────────────────────────────────
All files             |  78%  |  65%   |  82%  |  79%
core/engine/          |  88%  |  85%   |  92%  |  89%
core/config/          |  96%  |  95%   |  98%  |  97%
integration/          |  82%  |  72%   |  85%  |  83%
─────────────────────────────────────────────────────────
```

---

## 🎯 Final Checklist

- [ ] All dependencies installed
- [ ] Jest configuration valid
- [ ] All test files exist and have correct size
- [ ] All unit tests pass (74+)
- [ ] All validation tests pass (50+)
- [ ] All integration tests pass (18+)
- [ ] Coverage meets thresholds
- [ ] Documentation files complete
- [ ] GitHub Actions workflow configured
- [ ] No critical errors or warnings
- [ ] Ready for CI/CD pipeline

---

## 📝 Sign-off

Once all checks pass:

**Date**: ****\_\_\_\_****  
**Verified By**: ****\_\_\_\_****  
**Status**: ✅ READY FOR PRODUCTION

---

**For questions or issues**: See TEST_IMPLEMENTATION.md or guide_testing.md

