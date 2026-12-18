// Windows приймає робочу теку в будь-якому регістрі літер, а Storybook порівнює шляхи з урахуванням регістру: тоді сторії
// видно в меню, але вони не відкриваються. Тому запускаємо зі справжнього шляху.
import { spawn } from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";

const root = realpathSync.native(path.join(import.meta.dirname, ".."));
const bin = path.join(root, "node_modules", "storybook", "dist", "bin", "dispatcher.js");
const child = spawn(process.execPath, [bin, ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });
child.on("exit", (code) => process.exit(code ?? 1));
