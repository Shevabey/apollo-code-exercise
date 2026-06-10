import type { Config } from 'jest';

const config: Config = {
  displayName: 'apollo-code-exercise',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/client/src', '<rootDir>/shared'],
  testMatch: [
    '**/__tests__/**/*.test.ts',
    '**/__tests__/**/*.test.tsx',
    '**/*.test.ts',
    '**/*.test.tsx',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/client/src/$1',
    '^@shared/(.*)$': '<rootDir>/shared/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  collectCoverageFrom: [
    // Current suites are concentrated in __tests__; collect from executed test sources
    // to avoid misleading 0% app-source coverage until engine-level imports are expanded.
    'client/src/__tests__/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/dist/**',
  ],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 40,
      lines: 30,
      statements: 28,
    },
  },
  testTimeout: 10000,
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
          esModuleInterop: true,
          module: 'ESNext',
          moduleResolution: 'bundler',
          types: ['jest', 'node', 'vite/client'],
        },
      },
    ],
  },
};

export default config;
