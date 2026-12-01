import type { NextConfig } from "next";
import { obtenerEntorno } from "./src/config/entorno";

// RT-04: valida las variables de entorno al arrancar. Si falta una, la app no
// arranca y el error dice cuál.
obtenerEntorno();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Rebanada 6: ExcelJS es CommonJS con require dinámicos; se carga desde
  // node_modules en el servidor en vez de empaquetarlo.
  serverExternalPackages: ["exceljs"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
