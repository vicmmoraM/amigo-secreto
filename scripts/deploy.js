// Publica dist/ en la rama gh-pages (se ejecuta con: npm run deploy)
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

const remoto = git(["remote", "get-url", "origin"]);
const autor = ["user.name", "user.email"].flatMap((k) => ["-c", `${k}=${git(["config", k])}`]);
// Usa la misma forma de autenticarse que este repositorio
let credenciales = [];
try {
  credenciales = git(["config", "--local", "--get-all", "credential.helper"]).split("\n").filter(Boolean);
} catch {
  // sin configuración local: git usa la global
}
const auth = ["-c", "credential.helper=", ...credenciales.flatMap((h) => ["-c", `credential.helper=${h}`])];

rmSync("dist/.git", { recursive: true, force: true });
git(["init", "-q", "-b", "gh-pages"], "dist");
git(["add", "."], "dist");
git([...autor, "commit", "-q", "-m", "deploy"], "dist");
git([...(credenciales.length ? auth : []), "push", "-qf", remoto, "gh-pages"], "dist");
rmSync("dist/.git", { recursive: true, force: true });
console.log("Publicado en la rama gh-pages.");
