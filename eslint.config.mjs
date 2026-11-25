import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Límites entre capas (CLAUDE.md, "Arquitectura"). En ESLint plano, la última
// configuración que aplica a un archivo reemplaza la regla completa; por eso
// cada capa repite las restricciones que le siguen aplicando.
const soloEnIa = {
  group: ["@ai-sdk/*"],
  message: "Solo src/ia/ puede importar @ai-sdk/*.",
};
const soloEnBd = {
  group: ["@prisma/*", "pg", "**/bd/generado", "**/bd/generado/**"],
  message: "Solo src/bd/ puede importar el cliente de Prisma.",
};
const fueraDeApp = {
  group: [
    "@/src/bd",
    "@/src/bd/**",
    "@/src/ia",
    "@/src/ia/**",
    "**/src/bd",
    "**/src/bd/**",
    "**/src/ia",
    "**/src/ia/**",
  ],
  message: "app/ no importa src/bd ni src/ia: pasa por src/servicios.",
};

const restringir = (...patrones) => [
  "error",
  { patterns: patrones },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: { "no-restricted-imports": restringir(soloEnIa, soloEnBd) },
  },
  {
    files: ["src/ia/**"],
    rules: { "no-restricted-imports": restringir(soloEnBd) },
  },
  {
    files: ["src/bd/**"],
    rules: { "no-restricted-imports": restringir(soloEnIa) },
  },
  {
    files: ["app/**"],
    rules: {
      "no-restricted-imports": restringir(soloEnIa, soloEnBd, fueraDeApp),
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/bd/generado/**",
    ".claude/**",
  ]),
]);

export default eslintConfig;
