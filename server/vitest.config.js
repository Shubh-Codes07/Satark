export default {
  test: {
    coverage: {
      exclude: ['src/test/**'],
      thresholds: {
        lines: 87,
        statements: 85,
        functions: 88,
        branches: 72,
      },
    },
  },
};
