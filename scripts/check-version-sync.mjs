#!/usr/bin/env node
// Fails CI/release if PRX Code desktop version drifts across package.json,
// gateway attribution headers, or the pushed prx-v* git tag.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const version = String(pkg.version || "").trim();
if (!/^\d+\.\d+\.\d+(?:-[A-Za-z0-9.]+)?$/.test(version)) {
  throw new Error(`Invalid package.json version: ${version}`);
}

const checks = [
  {
    file: "apps/zcode-cli/packages/adapters/src/model/vibeprx-session.ts",
    re: /PRX_CODE_CLIENT_VALUE\s*=\s*"prx-code\/([^"]+)"/,
    label: "PRX_CODE_CLIENT_VALUE",
  },
  {
    file: "packages/ui/src/vibeprx/deviceAuth.ts",
    re: /PRX_CODE_VERSION\s*=\s*"([^"]+)"/,
    label: "PRX_CODE_VERSION (deviceAuth.ts)",
  },
  {
    file: "packages/shared/src/zcode-source-headers.ts",
    re: /"User-Agent":\s*"PRX-Code\/([^"]+)"/,
    label: "ZCODE_SOURCE_HEADERS User-Agent",
  },
  {
    file: "packages/shared/src/zcode-source-headers.ts",
    re: /appVersion\s*\?\?\s*"([^"]+)"/,
    label: "buildZCodeSourceHeadersFromContext fallback",
  },
  {
    file: "packages/ios/project.yml",
    re: /MARKETING_VERSION:\s*"([^"]+)"/,
    label: "iOS MARKETING_VERSION",
  },
];

const errors = [];
for (const c of checks) {
  const raw = fs.readFileSync(path.join(root, c.file), "utf8");
  const m = raw.match(c.re);
  if (!m) {
    errors.push(`${c.file}: missing ${c.label}`);
  } else if (m[1] !== version) {
    errors.push(`${c.file}: ${c.label} is ${m[1]}, expected ${version}`);
  }
}

const refName = String(process.env.GITHUB_REF_NAME || "").trim();
if (refName.startsWith("prx-v")) {
  const tagVersion = refName.slice("prx-v".length);
  if (tagVersion !== version) {
    errors.push(`Tag ${refName} (${tagVersion}) does not match package.json (${version})`);
  }
}

if (errors.length > 0) {
  console.error("Version sync check failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log(`Version sync OK: ${version}`);
