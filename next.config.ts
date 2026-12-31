import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },
  // El español se sirve sin prefijo: por dentro es /es, y /es redirige a la raíz para no duplicar páginas.
  redirects: async () => [
    { source: "/es", destination: "/", permanent: false },
    { source: "/es/:path*", destination: "/:path*", permanent: false },
  ],
  rewrites: async () => ({
    beforeFiles: [
      { source: "/", destination: "/es" },
      { source: "/u/:user", destination: "/es/u/:user" },
    ],
    afterFiles: [],
    fallback: [],
  }),
};
export default config;
