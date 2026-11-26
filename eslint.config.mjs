import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["node_modules/**", "coverage/**", "Packages/**"],
  },
  {
    files: ["Assets/Scripts/**/*.ts", "Assets/Tests/**/*.ts", "tests/**/*.ts"],
    extends: [tseslint.configs.base],
    languageOptions: {
      parserOptions: {
        project: "./tsconfig.dev.json",
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "no-console": "off",
    },
  },
  {
    files: ["Assets/Scripts/Core/**/*.ts", "Assets/Scripts/Ports/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            "*SpectaclesInteractionKit*",
            "*LensStudio*",
            "*Leaf*",
            "node:*",
            "fs",
            "path",
          ],
        },
      ],
    },
  },
);
