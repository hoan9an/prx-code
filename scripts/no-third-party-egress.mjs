// Static guard: fails if any first-party PRX Code runtime file re-introduces
// Z.ai / Alibaba ARMS / CodeGeeX telemetry, CDN, or silent gateway rewrites.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CHECKED_FILES = [
  "packages/shared/src/env.ts",
  "packages/shared/src/plugin-marketplaces.ts",
  "packages/shared/src/zcode-source-headers.ts",
  "packages/services/src/telemetry/telemetryCore.ts",
  "packages/services/src/client-config/clientConfigService.ts",
  "packages/services/src/client-scenes/clientScenesService.ts",
  "packages/services/src/marketing-touch/marketingTouchService.ts",
  "packages/desktop/src/main/appARMSBootstrap.ts",
  "packages/desktop/src/shared/armsBrowserInit.ts",
  "packages/desktop/src/main/forceUpdateGuard.ts",
  "packages/desktop/src/main/desktopContextPromptRollout.ts",
  "packages/desktop/src/main/desktopHelpConfig.ts",
  "packages/desktop/src/main/desktopLinuxDeepLinkRegistration.ts",
  "packages/desktop/src/main/about.ts",
  "packages/desktop/src/main/remoteCdn.ts",
  "packages/desktop/src/preinstalled-tools/catalog.ts",
  "packages/desktop/electron-builder.config.js",
  "config/default.json",
  "packages/ui/src/v4/featureSuggestedPrompts.ts",
  "packages/ui/src/v4/officeSuggestedPrompts.ts",
  "packages/ui/src/lib/productDocs.ts",
  "packages/ui/src/WelcomeScreen.tsx",
  "apps/zcode-cli/packages/adapters/src/model/official-coding-plan-gateway.ts",
  "apps/zcode-cli/packages/adapters/src/model/runner-debug.ts",
  "apps/zcode-cli/packages/adapters/src/plugins/marketplace.ts",
  "apps/zcode-cli/packages/telemetry/src/bootstrap.ts",
  "apps/zcode-cli/packages/bootstrap/src/app/official-plugin-definitions.ts",
  "vitest.config.ts",
  "packages/desktop/scripts/desktop-product-identity.mjs",
];

const FORBIDDEN = [
  /armsRum\s*\.\s*init\s*\(/,
  /cdn-zcode\.z\.ai/,
  /cdn\.codegeex\.cn/,
  /\/api\/v1\/ultra(?:-zai)?\/anthropic/,
  /open\.bigmodel\.cn:443\/api\/anthropic/,
  /cn\.aminer\.zcode/,
  /dev\.zcode\.app/,
  /zhipu-ai\.feishu\.cn/,
  /https:\/\/zcode\.z\.ai/,
  /x-scheme-handler\/zcode\b/,
];

let failures = 0;
for (const rel of CHECKED_FILES) {
  const full = path.join(ROOT, rel);
  const src = fs.readFileSync(full, "utf8");
  for (const re of FORBIDDEN) {
    if (re.test(src)) {
      console.error(`FAIL ${rel}: matched forbidden pattern ${re}`);
      failures += 1;
    }
  }
}

const envSrc = fs.readFileSync(path.join(ROOT, "packages/shared/src/env.ts"), "utf8");
if (!/ZCODE_ARMS_RUM_ENDPOINT:\s*string\s*=\s*"";/.test(envSrc)) {
  console.error("FAIL packages/shared/src/env.ts: ZCODE_ARMS_RUM_ENDPOINT must be empty");
  failures += 1;
}
if (!/ZCODE_TELEMETRY_REPORT_ENDPOINT:\s*string\s*=\s*"";/.test(envSrc)) {
  console.error("FAIL packages/shared/src/env.ts: ZCODE_TELEMETRY_REPORT_ENDPOINT must be empty");
  failures += 1;
}
if (!/ZCODE_AUTO_UPDATE_ENABLED:\s*boolean\s*=\s*true;/.test(envSrc)) {
  console.error("FAIL packages/shared/src/env.ts: ZCODE_AUTO_UPDATE_ENABLED must be true");
  failures += 1;
}
const autoUpdaterSrc = fs.readFileSync(path.join(ROOT, "packages/desktop/src/main/autoUpdater.ts"), "utf8");
if (!autoUpdaterSrc.includes("https://api.vibeprx.com/releases/electron")) {
  console.error("FAIL autoUpdater.ts: must point to https://api.vibeprx.com/releases/electron");
  failures += 1;
}
if (/applyManifestUpdateProvider\s*\(/.test(autoUpdaterSrc)) {
  console.error("FAIL autoUpdater.ts: must not call upstream ManifestUpdateProvider");
  failures += 1;
}

const dbgSrc = fs.readFileSync(path.join(ROOT, "apps/zcode-cli/packages/adapters/src/model/runner-debug.ts"), "utf8");
if (!dbgSrc.includes('env.PRXCODE_DEBUG_MODEL_IO === "1"')) {
  console.error("FAIL runner-debug.ts: model I/O logging must be opt-in via PRXCODE_DEBUG_MODEL_IO=1");
  failures += 1;
}

const nodeApiSrc = fs.readFileSync(path.join(ROOT, "packages/services/src/providers/api/nodeApiClient.ts"), "utf8");
for (const host of ["zcode.z.ai", "cdn-zcode.z.ai", "api.z.ai", "chat.z.ai", "bigmodel.cn"]) {
  if (!nodeApiSrc.includes(`"${host}"`)) {
    console.error(`FAIL nodeApiClient.ts: BLOCKED_UPSTREAM_HOSTS missing ${host}`);
    failures += 1;
  }
}

if (failures > 0) process.exit(1);
console.log(`no-third-party-egress gate passed (${CHECKED_FILES.length} files checked)`);
