import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

function resolvePrxConfigFile(configDir?: string): string {
  if (configDir?.trim()) {
    return join(configDir.trim(), "provider_config.json");
  }
  const baseDir = process.env.ZCODE_DATA_BASE_DIR?.trim() || homedir();
  return join(baseDir, ".prx-code", "v2", "provider_config.json");
}

const VIBEPRX_ORIGIN = "https://api.vibeprx.com";
const PRINCIPAL_CACHE_TTL_MS = 5 * 60 * 1000;

let cachedKeyHash = "";
let cachedPrincipal = "";
let cachedAt = 0;

interface ProviderRuleEntry {
  providerId?: string;
  templateId?: string;
  config?: {
    api?: { baseUrl?: string };
    access?: { type?: string; apiKey?: string };
  };
}

interface ProviderConfigFile {
  config?: {
    providerConfigRules?: {
      providerRules?: ProviderRuleEntry[];
    };
  };
}

function isVibePrxHost(rawUrl: string | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    return host === "vibeprx.com" || host.endsWith(".vibeprx.com");
  } catch {
    return false;
  }
}

async function readVibePrxApiKey(configDir?: string): Promise<string | null> {
  const filePath = resolvePrxConfigFile(configDir);
  let parsed: ProviderConfigFile;
  try {
    parsed = JSON.parse(await readFile(filePath, "utf8")) as ProviderConfigFile;
  } catch {
    return null;
  }
  const rules = parsed?.config?.providerConfigRules?.providerRules;
  if (!Array.isArray(rules)) return null;
  const match = rules.find(
    (entry) =>
      entry?.templateId === "vibeprx" ||
      entry?.providerId === "vibeprx" ||
      isVibePrxHost(entry?.config?.api?.baseUrl),
  );
  const key = match?.config?.access?.type === "api-key" ? match.config.access.apiKey?.trim() : "";
  return key || null;
}

async function resolvePrincipalForKey(apiKey: string): Promise<string> {
  const keyHash = createHash("sha256").update(apiKey).digest("hex");
  if (cachedKeyHash === keyHash && cachedPrincipal && Date.now() - cachedAt < PRINCIPAL_CACHE_TTL_MS) {
    return cachedPrincipal;
  }
  const fallback = `vibeprx:${keyHash.slice(0, 16)}`;
  try {
    const res = await fetch(`${VIBEPRX_ORIGIN}/v1/prx/client-state`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = (await res.json()) as { principal?: string };
      const principal = typeof data?.principal === "string" ? data.principal.trim() : "";
      if (principal) {
        cachedKeyHash = keyHash;
        cachedPrincipal = principal;
        cachedAt = Date.now();
        return principal;
      }
    }
  } catch {}
  return fallback;
}

export async function loadVibePrxRemoteLogin(
  configDir?: string,
): Promise<{ userId: string; jwt: string } | undefined> {
  const apiKey = await readVibePrxApiKey(configDir);
  if (!apiKey) return undefined;
  const userId = await resolvePrincipalForKey(apiKey);
  return { userId, jwt: apiKey };
}
