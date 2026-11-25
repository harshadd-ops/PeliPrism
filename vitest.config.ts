import ts from "typescript";
import { defineConfig } from "vitest/config";

/**
 * Compiles TC39 Stage 3 Lens Studio decorators (@component, @input, @allowUndefined)
 * for Node Vitest adapter integration tests using our installed TypeScript 5.8 compiler.
 */
function lensStudioDecoratorPlugin() {
  return {
    name: "lens-studio-ts-decorators",
    enforce: "pre" as const,
    transform(code: string, id: string) {
      if (
        !id.endsWith(".ts") ||
        (!code.includes("@component") && !code.includes("@scenariosIndex"))
      ) {
        return null;
      }
      const out = ts.transpileModule(code, {
        fileName: id,
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
          experimentalDecorators: false,
        },
      });
      return { code: out.outputText, map: null };
    },
  };
}

export default defineConfig({
  plugins: [lensStudioDecoratorPlugin()],
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["Assets/Scripts/Core/**/*.ts"],
      reporter: ["text", "json-summary"],
    },
  },
});
