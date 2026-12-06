export default {
  test: {
    coverage: {
      exclude: ['src/test/**'],
      thresholds: {
        lines: 86,
        statements: 84,
        functions: 85,
        branches: 70,
      },
    },
  },
};
