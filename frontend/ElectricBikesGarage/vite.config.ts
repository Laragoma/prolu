import { defineConfig } from "vite";
import path from "path";

const adminModules = path.resolve(__dirname, "../../Admin/node_modules");

export default defineConfig({
  resolve: {
    alias: {
      react: path.join(adminModules, "react"),
      "react-dom": path.join(adminModules, "react-dom"),
      "react-router-dom": path.join(adminModules, "react-router-dom"),
      "lucide-react": path.join(adminModules, "lucide-react"),
    },
  },
  server: {
    port: 5175,
  },
});