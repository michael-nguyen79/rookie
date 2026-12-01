import { spawnSync } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function releaseEnvironment(env = process.env) {
  const releaseId = env.GAME_RELEASE_ID;
  if (typeof releaseId !== "string" || releaseId !== releaseId.trim() || !/^[a-f0-9]{40}-[1-9][0-9]*-[1-9][0-9]*$/.test(releaseId)) {
    throw new Error("GAME_RELEASE_ID must be {lowercase sha40}-{positive run id}-{positive attempt}.");
  }
  const basePath = env.GAME_BASE_PATH;
  if (basePath !== `/releases/${releaseId}/`) {
    throw new Error("GAME_BASE_PATH must exactly match /releases/{GAME_RELEASE_ID}/.");
  }
  return { releaseId, basePath };
}

export async function finalizeRelease(root, { basePath }) {
  const output = path.join(root, "dist");
  const indexPath = path.join(output, "index.html");
  const index = await readFile(indexPath, "utf8");
  for (const [, asset] of index.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)) {
    if (!asset.startsWith(basePath)) throw new Error(`Built asset must use the release directory: ${asset}`);
  }
  await writeFile(indexPath, index.replace(/(<meta property="og:image" content=")[^"]+("\s*\/?>)/, `$1${basePath}og.jpg$2`));
  await mkdir(path.join(output, "notices"), { recursive: true });
  await copyFile(path.join(root, "LICENSE"), path.join(output, "LICENSE.txt"));
  await copyFile(path.join(root, "src/fonts/README.md"), path.join(output, "notices/fonts.md"));
}

function compile(root, args) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Release compilation failed (${result.signal ?? result.status}).`);
}

async function build() {
  // Reject invalid deployment input before the compiler can change a previous build.
  const release = releaseEnvironment();
  const root = fileURLToPath(new URL("../", import.meta.url));
  compile(root, [path.join(root, "node_modules/typescript/bin/tsc"), "--noEmit"]);
  compile(root, [path.join(root, "node_modules/vite/bin/vite.js"), "build", "--base", release.basePath]);
  await finalizeRelease(root, release);
}

if (import.meta.main) await build();
