import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { IProviderSettingsService, ProviderSettingsView } from "@zcode/services";
import { reloadProviderSettingsSnapshot } from "@/lib/providerSettingsSnapshot.js";

export const PRX_CODE_VERSION = "4.2.2";
export const PRX_CODE_CLIENT_HEADER_VALUE = `prx-code/${PRX_CODE_VERSION}`;
export const VIBEPRX_API_ORIGIN = "https://api.vibeprx.com";
export const VIBEPRX_APP_BILLING_URL = "https://app.vibeprx.com/billing";
export const VIBEPRX_TEMPLATE_ID = "vibeprx";

export interface DeviceFlowState {
  deviceCode: string;
  userCode: string;
  verifyUrl: string;
  intervalMs: number;
  expiresAt: number;
}

export function getDeviceLabel(): string {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/Windows/i.test(ua)) return "Windows Desktop";
  if (/Macintosh|Mac OS X/i.test(ua)) return "macOS Desktop";
  if (/Linux/i.test(ua)) return "Linux Desktop";
  return "Desktop";
}

export function isVibePrxUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "api.vibeprx.com" || host === "vibeprx.com" || host.endsWith(".vibeprx.com");
  } catch {
    return false;
  }
}

export function isSafeHttpsUrl(raw: string | undefined | null): raw is string {
  if (!raw) return false;
  try {
    return new URL(raw).protocol === "https:";
  } catch {
    return false;
  }
}

export function findVibePrxProvider(view: ProviderSettingsView | null) {
  if (!view) return null;
  return (
    view.providers.find(
      (provider) =>
        provider.templateId === VIBEPRX_TEMPLATE_ID ||
        isVibePrxUrl(provider.effectiveConfig.api?.baseUrl),
    ) ?? null
  );
}

export function getApiKeyFromProvider(
  provider: ReturnType<typeof findVibePrxProvider>,
): string | null {
  if (!provider) return null;
  const access = provider.effectiveConfig.access;
  if (!access || (access.type !== "api-key" && access.type !== "zhipu-coding-plan-api-key")) {
    return null;
  }
  const key = access.apiKey?.trim();
  return key ? key : null;
}

export async function startVibePrxDeviceAuthorization(
  deviceLabel = getDeviceLabel(),
  signal?: AbortSignal,
): Promise<DeviceFlowState> {
  const timeout = AbortSignal.timeout(10_000);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  const res = await fetch(`${VIBEPRX_API_ORIGIN}/auth/device/code`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-PRX-Client": PRX_CODE_CLIENT_HEADER_VALUE,
    },
    body: JSON.stringify({
      client_name: "PRX Code",
      device_label: deviceLabel,
    }),
    signal: combined,
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    device_code?: string;
    user_code?: string;
    verification_uri?: string;
    verification_uri_complete?: string;
    expires_in?: number;
    interval?: number;
  };
  if (!data.device_code || !data.user_code) {
    throw new Error("invalid_device_response");
  }
  const rawVerifyUrl = data.verification_uri_complete || data.verification_uri;
  const verifyUrl =
    isSafeHttpsUrl(rawVerifyUrl) && isVibePrxUrl(rawVerifyUrl)
      ? rawVerifyUrl
      : `https://app.vibeprx.com/device?code=${encodeURIComponent(data.user_code)}`;
  return {
    deviceCode: data.device_code,
    userCode: data.user_code,
    verifyUrl,
    intervalMs: Math.max(2000, (data.interval ?? 3) * 1000),
    expiresAt: Date.now() + (data.expires_in ?? 600) * 1000,
  };
}

export type DevicePollResult =
  | { kind: "approved"; apiKey: string }
  | { kind: "pending" }
  | { kind: "slow_down" }
  | { kind: "denied" }
  | { kind: "expired" };

export async function pollVibePrxDeviceToken(
  deviceCode: string,
  signal?: AbortSignal,
): Promise<DevicePollResult> {
  const timeout = AbortSignal.timeout(10_000);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  const res = await fetch(`${VIBEPRX_API_ORIGIN}/auth/device/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-PRX-Client": PRX_CODE_CLIENT_HEADER_VALUE,
    },
    body: JSON.stringify({ device_code: deviceCode }),
    signal: combined,
  });
  if (res.ok) {
    const payload = (await res.json()) as { access_token?: string };
    const token = payload.access_token?.trim();
    if (!token) throw new Error("missing_token");
    return { kind: "approved", apiKey: token };
  }
  const errPayload = (await res.json().catch(() => ({}))) as { error?: string };
  if (errPayload.error === "authorization_pending") return { kind: "pending" };
  if (errPayload.error === "slow_down") return { kind: "slow_down" };
  if (errPayload.error === "access_denied") return { kind: "denied" };
  return { kind: "expired" };
}

export async function revokeVibePrxSubKey(apiKey: string): Promise<boolean> {
  if (!apiKey) return false;
  try {
    const res = await fetch(`${VIBEPRX_API_ORIGIN}/v1/prx/session/signout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "X-PRX-Client": PRX_CODE_CLIENT_HEADER_VALUE,
      },
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return false;
    const body = (await res.json().catch(() => ({}))) as { revoked?: boolean };
    return body.revoked === true;
  } catch {
    return false;
  }
}

let persistenceQueue: Promise<unknown> = Promise.resolve();

export function runVibePrxProviderMutation<T>(fn: () => Promise<T>): Promise<T> {
  const next = persistenceQueue.then(fn, fn);
  persistenceQueue = next.catch(() => undefined);
  return next;
}

export async function persistVibePrxApiKey(params: {
  providerSettingsService: IProviderSettingsService;
  providerView?: ProviderSettingsView | null;
  apiKey: string;
}): Promise<void> {
  return runVibePrxProviderMutation(async () => {
    const freshView = await params.providerSettingsService
      .getView()
      .catch(() => params.providerView ?? null);
    const existing = findVibePrxProvider(freshView);
    if (existing) {
      const {
        builtinModelIds: _builtinIds,
        personalModelIds: _personalIds,
        ...personalRest
      } = existing.personalConfig ?? {};
      await params.providerSettingsService.savePersonalProviderOverlay(
        existing.providerId,
        {
          ...personalRest,
          access: {
            ...(personalRest.access?.type === "api-key" ? personalRest.access : {}),
            type: "api-key",
            apiKey: params.apiKey,
          },
        },
        { enabled: true },
      );
    } else {
      await params.providerSettingsService.createPersonalProvider({
        templateId: VIBEPRX_TEMPLATE_ID,
        providerName: "VibePRX Gateway",
        locale: "en-US",
        initialConfig: {
          access: {
            type: "api-key",
            apiKey: params.apiKey,
          },
        },
      });
    }
    await reloadProviderSettingsSnapshot().catch(() => undefined);
  });
}

// --- Shared singleton Device Code flow store ---
export type SharedDeviceFlowError = "expired" | "denied" | "unreachable" | "save_failed" | null;

interface SharedDeviceFlowStore {
  flow: DeviceFlowState | null;
  starting: boolean;
  error: SharedDeviceFlowError;
  lastApprovedAt: number;
}

let flowStore: SharedDeviceFlowStore = {
  flow: null,
  starting: false,
  error: null,
  lastApprovedAt: 0,
};
let flowGeneration = 0;
let flowTimer: ReturnType<typeof setTimeout> | null = null;
let flowAbort: AbortController | null = null;
const flowListeners = new Set<() => void>();
const approvedListeners = new Set<(apiKey: string) => void>();

function emitFlow() {
  for (const listener of flowListeners) listener();
}

function subscribeFlow(listener: () => void) {
  flowListeners.add(listener);
  return () => {
    flowListeners.delete(listener);
  };
}

function getFlowSnapshot() {
  return flowStore;
}

function clearFlowResources() {
  if (flowTimer) {
    clearTimeout(flowTimer);
    flowTimer = null;
  }
  if (flowAbort) {
    flowAbort.abort();
    flowAbort = null;
  }
}

export function cancelVibePrxDeviceFlow(clearError = true): void {
  flowGeneration += 1;
  clearFlowResources();
  flowStore = {
    ...flowStore,
    flow: null,
    starting: false,
    error: clearError ? null : flowStore.error,
  };
  emitFlow();
}

function scheduleSharedPoll(params: {
  gen: number;
  flow: DeviceFlowState;
  providerSettingsService: IProviderSettingsService;
  onSaveKey?: (apiKey: string) => Promise<void>;
}) {
  if (flowTimer) clearTimeout(flowTimer);
  flowTimer = setTimeout(async () => {
    if (flowGeneration !== params.gen) return;
    if (Date.now() >= params.flow.expiresAt) {
      flowGeneration += 1;
      clearFlowResources();
      flowStore = { ...flowStore, flow: null, starting: false, error: "expired" };
      emitFlow();
      return;
    }
    const ctrl = new AbortController();
    flowAbort = ctrl;
    try {
      const result = await pollVibePrxDeviceToken(params.flow.deviceCode, ctrl.signal);
      if (flowGeneration !== params.gen) return;
      if (result.kind === "approved") {
        flowGeneration += 1;
        clearFlowResources();
        flowStore = { ...flowStore, flow: null, starting: false, error: null };
        emitFlow();
        try {
          if (params.onSaveKey) {
            await params.onSaveKey(result.apiKey);
          } else {
            await persistVibePrxApiKey({
              providerSettingsService: params.providerSettingsService,
              apiKey: result.apiKey,
            });
          }
          flowStore = { ...flowStore, lastApprovedAt: Date.now() };
          emitFlow();
          for (const cb of [...approvedListeners]) cb(result.apiKey);
        } catch {
          flowStore = { ...flowStore, error: "save_failed" };
          emitFlow();
        }
        return;
      }
      if (result.kind === "pending") {
        scheduleSharedPoll(params);
        return;
      }
      if (result.kind === "slow_down") {
        scheduleSharedPoll({
          ...params,
          flow: { ...params.flow, intervalMs: Math.min(params.flow.intervalMs + 2000, 10_000) },
        });
        return;
      }
      flowGeneration += 1;
      clearFlowResources();
      flowStore = {
        ...flowStore,
        flow: null,
        starting: false,
        error: result.kind === "denied" ? "denied" : "expired",
      };
      emitFlow();
    } catch {
      if (flowGeneration !== params.gen) return;
      scheduleSharedPoll({
        ...params,
        flow: { ...params.flow, intervalMs: Math.min(params.flow.intervalMs + 1500, 10_000) },
      });
    }
  }, params.flow.intervalMs);
}

export async function startSharedVibePrxDeviceFlow(params: {
  providerSettingsService: IProviderSettingsService;
  openExternal: (url: string) => void;
  onSaveKey?: (apiKey: string) => Promise<void>;
  deviceLabel?: string;
}): Promise<void> {
  if (flowStore.starting || flowStore.flow) {
    if (flowStore.flow) params.openExternal(flowStore.flow.verifyUrl);
    return;
  }
  const gen = ++flowGeneration;
  clearFlowResources();
  const ctrl = new AbortController();
  flowAbort = ctrl;
  flowStore = { ...flowStore, starting: true, error: null };
  emitFlow();
  try {
    const flow = await startVibePrxDeviceAuthorization(params.deviceLabel, ctrl.signal);
    if (flowGeneration !== gen) return;
    flowStore = { ...flowStore, flow, starting: false, error: null };
    emitFlow();
    params.openExternal(flow.verifyUrl);
    scheduleSharedPoll({
      gen,
      flow,
      providerSettingsService: params.providerSettingsService,
      onSaveKey: params.onSaveKey,
    });
  } catch {
    if (flowGeneration !== gen) return;
    flowStore = { ...flowStore, flow: null, starting: false, error: "unreachable" };
    emitFlow();
  }
}

export function useVibePrxDeviceFlow(onApproved?: (apiKey: string) => void) {
  const snap = useSyncExternalStore(subscribeFlow, getFlowSnapshot, getFlowSnapshot);
  useEffect(() => {
    if (!onApproved) return;
    approvedListeners.add(onApproved);
    return () => {
      approvedListeners.delete(onApproved);
    };
  }, [onApproved]);
  const cancel = useCallback(() => cancelVibePrxDeviceFlow(true), []);
  return {
    flow: snap.flow,
    starting: snap.starting,
    error: snap.error,
    lastApprovedAt: snap.lastApprovedAt,
    cancel,
    start: startSharedVibePrxDeviceFlow,
  };
}
