// Starts Vitest from the real-cased project path. On Windows a shell opened at "d:\..." (VS Code
// does this) otherwise makes Vitest load twice (d:\ and D:\) and fail with "failed to find the
// current suite".
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";

const cwd = realpathSync.native(process.cwd());
const args = ["node_modules/vitest/vitest.mjs", ...process.argv.slice(2)];
const result = spawnSync(process.execPath, args, { cwd, stdio: "inherit" });
process.exit(result.status ?? 1);
