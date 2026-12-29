export default {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  extensionsToTreatAsEsm: [".jsx"],
  transform: {
    "^.+\\.[jt]sx?$": [
      "babel-jest",
      {
        presets: [
          [
            "@babel/preset-env",
            {
              targets: "defaults",
            },
          ],
          [
            "@babel/preset-react",
            {
              runtime: "automatic",
            },
          ],
        ],
        plugins: ["babel-plugin-transform-vite-meta-env"],
      },
    ],
  },
  moduleNameMapper: {
    "^@portfolio-monaco-editor-adapter$":
      "<rootDir>/src/features/portfolios/unified/MonacoEditorAdapter.sync.jsx",
    "^@/(.*)$": "<rootDir>/src/$1",
    "\\.(css|scss|sass|less)$": "identity-obj-proxy",
    "\\.(jpg|jpeg|png|gif|webp|svg)$": "<rootDir>/src/__mocks__/fileMock.js",
    "^.+\\.html\\?raw$": "<rootDir>/src/__mocks__/htmlRaw.js",
  },
};
