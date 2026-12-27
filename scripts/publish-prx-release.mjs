// Validates and atomically publishes PRX Code release artifacts to the homelab
// feeds at https://api.vibeprx.com/releases/{electron,linux,macos}/.
// Usage:
//   node scripts/publish-prx-release.mjs                  (Windows electron)
//   node scripts/publish-prx-release.mjs --platform linux (Linux AppImage/deb/rpm + latest-linux.yml)
//   node scripts/publish-prx-release.mjs --platform mac   (macOS dmg/zip/blockmap + latest-mac.yml)
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST_DIR = process.env.PRX_DIST_DIR
  ? path.resolve(process.env.PRX_DIST_DIR)
  : path.join(ROOT, "packages", "desktop", "dist");
const SSH_HOST = process.env.PRX_RELEASE_HOST || "";
const SSH_KEY =
  process.env.PRX_RELEASE_SSH_KEY || path.join(os.homedir(), ".ssh", "id_ed25519");
const KNOWN_HOSTS =
  process.env.PRX_RELEASE_KNOWN_HOSTS || path.join(os.homedir(), ".ssh", "known_hosts");
if (!SSH_HOST) {
  throw new Error("Missing PRX_RELEASE_HOST (e.g. user@your-release-host).");
}

const args = process.argv.slice(2);
const platIdx = args.indexOf("--platform");
const rawPlatform = platIdx >= 0 ? String(args[platIdx + 1] || "").toLowerCase() : "win";
const platform =
  rawPlatform === "macos" || rawPlatform === "darwin" ? "mac" : rawPlatform;
if (platform !== "win" && platform !== "linux" && platform !== "mac") {
  throw new Error(`Unsupported --platform "${rawPlatform}". Use "win", "linux", or "mac".`);
}

const isLinux = platform === "linux";
const isMac = platform === "mac";
const manifestName = isLinux
  ? "latest-linux.yml"
  : isMac
    ? "latest-mac.yml"
    : "latest.yml";
const REMOTE_DIR =
  process.env.PRX_RELEASE_DIR ||
  (isLinux
    ? "/home/an/prx-releases/linux"
    : isMac
      ? "/home/an/prx-releases/macos"
      : "/home/an/prx-releases/electron");
const PUBLIC_BASE = isLinux
  ? "https://api.vibeprx.com/releases/linux"
  : isMac
    ? "https://api.vibeprx.com/releases/macos"
    : "https://api.vibeprx.com/releases/electron";

const manifestPath = path.join(DIST_DIR, manifestName);
if (!fs.existsSync(manifestPath)) {
  throw new Error(`Missing ${manifestPath}. Run ${platform} bundle first.`);
}
const yaml = fs.readFileSync(manifestPath, "utf8");
const verMatch = yaml.match(/^version:\s*['"]?([^\s'"]+)['"]?\s*$/m);
const pathMatch = yaml.match(/^path:\s*['"]?([^\r\n'"]+)['"]?\s*$/m);
const sha512Match = yaml.match(/^sha512:\s*['"]?([A-Za-z0-9+/=]+)['"]?\s*$/m);
if (!verMatch || !pathMatch || !sha512Match) {
  throw new Error(`Invalid ${manifestName}: missing version, path, or sha512`);
}

const version = verMatch[1];
const primaryName = pathMatch[1].trim();
const expectedSha512 = sha512Match[1].trim();
if (primaryName.includes("..") || primaryName.includes("/") || primaryName.includes("\\")) {
  throw new Error(`Unsafe filename in ${manifestName}: ${primaryName}`);
}

const primaryPath = path.join(DIST_DIR, primaryName);
if (!fs.existsSync(primaryPath)) throw new Error(`Missing primary artifact: ${primaryPath}`);

const primaryBytes = fs.readFileSync(primaryPath);
const actualSha512 = crypto.createHash("sha512").update(primaryBytes).digest("base64");
if (actualSha512 !== expectedSha512) {
  throw new Error(`SHA-512 mismatch for ${primaryName}`);
}

// Collect companion files to upload alongside the manifest.
const uploads = [];
if (isLinux) {
  uploads.push({ local: primaryPath, remoteName: primaryName, chmodExec: primaryName.endsWith(".AppImage") });
  for (const name of fs.readdirSync(DIST_DIR)) {
    if (name === primaryName || !name.includes(version)) continue;
    if (/\.(AppImage|deb|rpm)$/i.test(name)) {
      uploads.push({
        local: path.join(DIST_DIR, name),
        remoteName: name,
        chmodExec: name.endsWith(".AppImage"),
      });
    }
  }
  for (const item of [...uploads]) {
    const sha256 = crypto.createHash("sha256").update(fs.readFileSync(item.local)).digest("hex").toUpperCase();
    const shaFile = `${item.local}.sha256`;
    fs.writeFileSync(shaFile, `${sha256}  ${item.remoteName}\n`, "utf8");
    uploads.push({ local: shaFile, remoteName: `${item.remoteName}.sha256`, chmodExec: false });
  }
} else if (isMac) {
  uploads.push({ local: primaryPath, remoteName: primaryName, chmodExec: false });
  const primaryBlockmap = `${primaryName}.blockmap`;
  if (fs.existsSync(path.join(DIST_DIR, primaryBlockmap))) {
    uploads.push({
      local: path.join(DIST_DIR, primaryBlockmap),
      remoteName: primaryBlockmap,
      chmodExec: false,
    });
  }
  for (const name of fs.readdirSync(DIST_DIR)) {
    if (name === primaryName || name === primaryBlockmap || !name.includes(version)) continue;
    if (/\.(dmg|zip|blockmap)$/i.test(name)) {
      uploads.push({
        local: path.join(DIST_DIR, name),
        remoteName: name,
        chmodExec: false,
      });
    }
  }
  for (const item of [...uploads]) {
    if (!/\.(dmg|zip)$/i.test(item.remoteName)) continue;
    const sha256 = crypto.createHash("sha256").update(fs.readFileSync(item.local)).digest("hex").toUpperCase();
    const shaFile = `${item.local}.sha256`;
    fs.writeFileSync(shaFile, `${sha256}  ${item.remoteName}\n`, "utf8");
    uploads.push({ local: shaFile, remoteName: `${item.remoteName}.sha256`, chmodExec: false });
  }
} else {
  const blockmapName = `${primaryName}.blockmap`;
  const blockmapPath = path.join(DIST_DIR, blockmapName);
  if (!fs.existsSync(blockmapPath)) throw new Error(`Missing blockmap: ${blockmapPath}`);
  uploads.push({ local: primaryPath, remoteName: primaryName, chmodExec: false });
  uploads.push({ local: blockmapPath, remoteName: blockmapName, chmodExec: false });
}
uploads.push({ local: manifestPath, remoteName: manifestName, chmodExec: false });

const sshOpts = [
  "-i", SSH_KEY,
  "-o", `UserKnownHostsFile=${KNOWN_HOSTS}`,
  "-o", "BatchMode=yes",
];

console.log(`Publishing PRX Code ${platform} ${version} (${uploads.length} files)...`);
execFileSync("ssh", [...sshOpts, SSH_HOST, `mkdir -p "${REMOTE_DIR}"`], { stdio: "inherit" });
for (const u of uploads) {
  execFileSync("scp", [...sshOpts, u.local, `${SSH_HOST}:${REMOTE_DIR}/${u.remoteName}.tmp`], { stdio: "inherit" });
}
const moveCmd = uploads
  .map((u) => {
    const base = `mv -f "${REMOTE_DIR}/${u.remoteName}.tmp" "${REMOTE_DIR}/${u.remoteName}"`;
    return u.chmodExec ? `${base} && chmod +x "${REMOTE_DIR}/${u.remoteName}"` : base;
  })
  .join("; ");
execFileSync(
  "ssh",
  [...sshOpts, SSH_HOST, `set -e; ${moveCmd}; ls -lh "${REMOTE_DIR}"`],
  { stdio: "inherit" },
);

const ymlRes = await fetch(`${PUBLIC_BASE}/${manifestName}`, { cache: "no-store" });
if (!ymlRes.ok) throw new Error(`Public ${manifestName} returned ${ymlRes.status}`);
const liveYml = await ymlRes.text();
if (!liveYml.includes(`version: ${version}`)) {
  throw new Error(`Live ${manifestName} does not match published version ${version}`);
}
const rangeRes = await fetch(`${PUBLIC_BASE}/${encodeURIComponent(primaryName)}`, {
  headers: { Range: "bytes=0-1023" },
});
if (rangeRes.status !== 206) {
  throw new Error(`Expected 206 Partial Content for Range check, got ${rangeRes.status}`);
}
console.log(`Published and verified: ${PUBLIC_BASE}/${manifestName} (version=${version}, range=206)`);
