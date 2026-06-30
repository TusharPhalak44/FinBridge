import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  define: {
    __DEMO_MODE__: JSON.stringify(
      process.env.DEMO_MODE === "true" || process.env.VITE_DEMO_MODE === "true"
    )
  }
});
