export default {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1' // ✅ FIXED: no "src" since it's not in your folder structure
  },
  transform: {},
  extensionsToTreatAsEsm: ['.js'],
  globals: {
    jest: {
      useESM: true
    }
  }
};
