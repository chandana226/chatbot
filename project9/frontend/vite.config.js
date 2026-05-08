import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "REACT_APP_");
  const apiUrl = env.REACT_APP_API_URL || "http://localhost:8000";
  return {
    plugins: [react({ include: /\.(js|jsx)$/ })],
    define: {
      "process.env.REACT_APP_API_URL": JSON.stringify(apiUrl),
      "process.env.NODE_ENV": JSON.stringify(mode),
    },
    esbuild: {
      loader: "jsx",
      include: /src\/.*\.js$/,
      exclude: [],
    },
    optimizeDeps: {
      esbuildOptions: { loader: { ".js": "jsx" } },
    },
    server: { port: 3000, strictPort: false, host: true },
  };
});
