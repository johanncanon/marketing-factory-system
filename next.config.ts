import type { NextConfig } from "next";
import { obtenerEntorno } from "./src/config/entorno";

// RT-04: valida las variables de entorno al arrancar. Si falta una, la app no
// arranca y el error dice cuál.
obtenerEntorno();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
