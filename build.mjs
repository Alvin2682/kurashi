import { build } from "esbuild";
import { cpSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
await build({ entryPoints: ["src/main.jsx"], bundle: true, minify: true, charset: "utf8", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' }, outfile: "dist/app.js", logLevel: "info" });
