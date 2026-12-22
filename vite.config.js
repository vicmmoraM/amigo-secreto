import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base relativa: funciona en GitHub Pages bajo /amigo-secreto/
export default defineConfig({ base: "./", plugins: [react()] });
