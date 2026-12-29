// eslint-disable-next-line no-undef
const testTarget = process.env.TEST_TARGET || "src";

const moduleTargets = {
  src: "<rootDir>/src/index.ts",
  lib: "<rootDir>/lib/cjs/index.cjs",
  dist: "<rootDir>/dist/ts-workspace.cjs",
};

if (!moduleTargets[testTarget]) {
  throw new Error(
    `Invalid TEST_TARGET "${testTarget}". Use one of: ${Object.keys(
      moduleTargets
    ).join(" | ")}.`
  );
}

const config = {
  verbose: true,
  // eslint-disable-next-line no-undef
  rootDir: __dirname,
  transform: { "^.+\\.ts$": "ts-jest" },
  testEnvironment: "node",
  testRegex: "/tests/.*\\.(test|spec)\\.(ts|tsx)$",
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "cjs", "json", "node"],
  moduleNameMapper: {
    "^@workspace$": moduleTargets[testTarget],
  },
  collectCoverage: false,
  coverageDirectory: "./workdocs/reports/coverage",
  collectCoverageFrom: [
    "src/**/*.{js,jsx,ts,tsx}",
    "!src/bin",
    "!src/**/*.stories.{js,jsx,ts,tsx}",
  ],
  reporters: ["default"],
  watchman: false,
};

// eslint-disable-next-line no-undef
module.exports = config;
