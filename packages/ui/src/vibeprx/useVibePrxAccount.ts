import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import type { ProviderSettingsView } from "@zcode/services";
import { useProviderSettingsView } from "@/hooks/useProviderSettingsView.js";
import { useServices } from "@/hooks/useServices.js";
import {
  PRX_CODE_CLIENT_HEADER_VALUE,
  VIBEPRX_API_ORIGIN,
  VIBEPRX_APP_BILLING_URL,
  cancelVibePrxDeviceFlow,
  findVibePrxProvider,
  getApiKeyFromProvider,
  isSafeHttpsUrl,
  persistVibePrxApiKey,
  revokeVibePrxSubKey,
  runVibePrxProviderMutation,
} from "@/vibeprx/deviceAuth.js";
import { reloadProviderSettingsSnapshot } from "@/lib/providerSettingsSnapshot.js";

export const VIBEPRX_NAV_KEY = "vibeprx:account";
export const VIBEPRX_APP_USAGE_URL = "https://app.vibeprx.com/#usage";
export const VIBEPRX_APP_SUPPORT_URL = "https://app.vibeprx.com/#support";

export type VibePrxAuthErrorKind = "unauthorized" | "revoked" | "expired" | null;
export type VibePrxQuotaWarningKind = "full_5h" | "full_daily" | "near_5h" | "near_daily" | null;

export interface VibePrxClientModel {
  id: string;
  owned_by?: string;
  context_window?: number;
  vendor_context_window?: number;
  max_output_tokens?: number;
  fair_use_weight?: number;
  gateway_maturity?: string;
  capabilities?: {
    vision?: boolean;
    reasoning?: boolean;
    tools?: boolean;
    streaming?: boolean;
  };
  allowed?: boolean;
}

export interface VibePrxClientState {
  principal: string;
  accountLabel: string;
  avatarUrl?: string | null;
  key?: {
    keyId: string | null;
    keyPrefix: string | null;
    label: string | null;
  } | null;
  unlimited: boolean;
  subscription: {
    state: string;
    planCode: string | null;
    planName: string | null;
    startsAt?: string | null;
    endsAt?: string | null;
    source?: string | null;
  } | null;
  limits: {
    rpm: number | null;
    concurrency: number | null;
    hourlyUsed?: number;
    burst5hUsed: number;
    burst5hCap: number | null;
    burst5hResetSec: number | null;
    dailyUsed: number;
    dailyCap: number | null;
    dailyResetSec: number | null;
  } | null;
  models?: VibePrxClientModel[];
  client?: {
    minVersion?: string;
    latestVersion?: string;
    billingUrl?: string;
    supportUrl?: string;
  };
}

interface SharedVibePrxStore {
  apiKey: string | null;
  state: VibePrxClientState | null;
  loading: boolean;
  error: string | null;
  errorCode: string | null;
  authError: VibePrxAuthErrorKind;
  lastFetchedAt: number;
}

let store: SharedVibePrxStore = {
  apiKey: null,
  state: null,
  loading: false,
  error: null,
  errorCode: null,
  authError: null,
  lastFetchedAt: 0,
};
let inFlight: Promise<boolean> | null = null;
let inFlightKey: string | null = null;
let inFlightAbort: AbortController | null = null;
let fetchSeq = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return store;
}

function classifyAuthError(status: number, code: string | null): VibePrxAuthErrorKind {
  if (status === 401) return "unauthorized";
  if (status !== 403) return null;
  if (code === "key_expired" || code === "subscription_expired") return "expired";
  if (
    code === "key_revoked" ||
    code === "key_disabled" ||
    code === "principal_disabled" ||
    code === "principal_banned" ||
    code === "account_banned"
  ) {
    return "revoked";
  }
  return null;
}

const COOKIE_SESSION_KEY = "__vibeprx_cookie__";

function isSameOriginVibePrxWeb(): boolean {
  if ((import.meta.env as unknown as Record<string, string | undefined>).VITE_VIBEPRX_AUTH === "1") {
    return typeof window !== "undefined";
  }
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return host === "vibeprx.com" || host.endsWith(".vibeprx.com");
}

function getEffectiveAuthToken(apiKey: string | null): string | null {
  if (apiKey) return apiKey;
  return isSameOriginVibePrxWeb() ? COOKIE_SESSION_KEY : null;
}

export async function refreshVibePrxClientState(apiKey: string, force = false): Promise<boolean> {
  if (!apiKey) {
    clearVibePrxClientStateCache();
    return false;
  }
  const useCookieSession = apiKey === COOKIE_SESSION_KEY || isSameOriginVibePrxWeb();
  const now = Date.now();
  if (!force && store.apiKey === apiKey && store.state && now - store.lastFetchedAt < 15_000) {
    return true;
  }
  if (!force && store.apiKey === apiKey && store.authError) {
    return false;
  }
  if (inFlight && inFlightKey === apiKey) return inFlight;
  if (inFlightAbort) {
    inFlightAbort.abort();
    inFlightAbort = null;
  }
  const seq = ++fetchSeq;
  const ctrl = new AbortController();
  inFlightAbort = ctrl;
  inFlightKey = apiKey;
  store = {
    ...store,
    apiKey,
    state: store.apiKey === apiKey ? store.state : null,
    loading: true,
    error: null,
    errorCode: null,
  };
  emit();
  const promise = (async () => {
    try {
      const timeout = AbortSignal.timeout(10_000);
      const endpoint = useCookieSession
        ? "/api/v1/remote/client-state"
        : `${VIBEPRX_API_ORIGIN}/v1/prx/client-state`;
      const headers: Record<string, string> = {
        "X-PRX-Client": PRX_CODE_CLIENT_HEADER_VALUE,
      };
      if (!useCookieSession) {
        headers.Authorization = `Bearer ${apiKey}`;
      }
      const response = await fetch(endpoint, {
        method: "GET",
        headers,
        credentials: useCookieSession ? "include" : "omit",
        cache: "no-store",
        signal: AbortSignal.any([ctrl.signal, timeout]),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: { code?: string; message?: string } | string;
          msg?: string;
        };
        const errCode =
          typeof body.error === "object" && body.error?.code
            ? body.error.code
            : typeof body.error === "string"
              ? body.error
              : typeof body.msg === "string"
                ? body.msg
                : null;
        const authErr = classifyAuthError(response.status, errCode);
        if (seq !== fetchSeq) return false;
        store = {
          apiKey,
          state: authErr ? null : store.apiKey === apiKey ? store.state : null,
          loading: false,
          error: errCode ? `${errCode} (HTTP ${response.status})` : `HTTP ${response.status}`,
          errorCode: errCode,
          authError: authErr,
          lastFetchedAt: Date.now(),
        };
        return false;
      }
      const raw = (await response.json()) as
        | VibePrxClientState
        | { code?: number; data?: VibePrxClientState | null };
      const data =
        useCookieSession && raw && typeof raw === "object" && "data" in raw && raw.data
          ? raw.data
          : (raw as VibePrxClientState);
      if (seq !== fetchSeq) return false;
      store = {
        apiKey,
        state: data,
        loading: false,
        error: null,
        errorCode: null,
        authError: null,
        lastFetchedAt: Date.now(),
      };
      return true;
    } catch (err) {
      if (seq !== fetchSeq) return false;
      store = {
        ...store,
        apiKey,
        loading: false,
        error: err instanceof Error ? err.message : "unavailable",
        errorCode: null,
      };
      return false;
    } finally {
      if (seq === fetchSeq) {
        inFlight = null;
        inFlightKey = null;
        inFlightAbort = null;
      }
      emit();
    }
  })();
  inFlight = promise;
  return promise;
}

export function clearVibePrxClientStateCache(): void {
  fetchSeq += 1;
  if (inFlightAbort) {
    inFlightAbort.abort();
    inFlightAbort = null;
  }
  inFlightKey = null;
  inFlight = null;
  store = {
    apiKey: null,
    state: null,
    loading: false,
    error: null,
    errorCode: null,
    authError: null,
    lastFetchedAt: 0,
  };
  emit();
}

export function formatResetShort(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.ceil((seconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h${mins > 0 ? `${mins}m` : ""}`;
  return `${mins}m`;
}

export function ratioPercent(used: number, cap: number | null): number {
  if (!cap || cap <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((used / cap) * 100)));
}

export function formatQuotaUnits(value: number | null | undefined): string {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n) || n <= 0) return "0";
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function computeAccountInitials(label: string | null | undefined): string {
  const cleaned = String(label || "")
    .replace(/\([^)]*\)/g, " ")
    .trim();
  if (!cleaned) return "P";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0]?.[0] ?? "";
    const last = parts[parts.length - 1]?.[0] ?? "";
    return `${first}${last}`.toUpperCase() || "P";
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function computeQuotaWarning(state: VibePrxClientState | null): VibePrxQuotaWarningKind {
  if (!state || state.unlimited || !state.limits) return null;
  const { burst5hUsed, burst5hCap, dailyUsed, dailyCap } = state.limits;
  if (burst5hCap && burst5hCap > 0 && burst5hUsed >= burst5hCap) return "full_5h";
  if (dailyCap && dailyCap > 0 && dailyUsed >= dailyCap) return "full_daily";
  if (burst5hCap && burst5hCap > 0 && burst5hUsed / burst5hCap >= 0.85) return "near_5h";
  if (dailyCap && dailyCap > 0 && dailyUsed / dailyCap >= 0.85) return "near_daily";
  return null;
}

export function useVibePrxAccount() {
  const { providerSettingsService } = useServices();
  const providerRead = useProviderSettingsView();
  const providerView: ProviderSettingsView | null =
    providerRead.state.status === "ready" ? providerRead.state.view : null;
  const provider = useMemo(() => findVibePrxProvider(providerView), [providerView]);
  const rawApiKey = useMemo(() => getApiKeyFromProvider(provider), [provider]);
  const effectiveToken = useMemo(() => getEffectiveAuthToken(rawApiKey), [rawApiKey]);
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    if (!effectiveToken) {
      if (store.apiKey !== null || store.state !== null) {
        clearVibePrxClientStateCache();
      }
      return;
    }
    void refreshVibePrxClientState(effectiveToken, false);
    const id = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        !(store.apiKey === effectiveToken && store.authError)
      ) {
        void refreshVibePrxClientState(effectiveToken, true);
      }
    }, 60_000);
    return () => clearInterval(id);
  }, [effectiveToken]);

  const refresh = useCallback(async (): Promise<boolean> => {
    if (!effectiveToken) return false;
    return refreshVibePrxClientState(effectiveToken, true);
  }, [effectiveToken]);

  const saveApiKey = useCallback(
    async (newKey: string) => {
      await persistVibePrxApiKey({
        providerSettingsService,
        providerView,
        apiKey: newKey,
      });
      await refreshVibePrxClientState(newKey, true);
    },
    [providerSettingsService, providerView],
  );

  const signOut = useCallback(
    async (options?: { revokeServer?: boolean }) => {
      cancelVibePrxDeviceFlow(true);
      const currentKey = rawApiKey;
      const shouldRevoke = options?.revokeServer !== false;
      if (shouldRevoke && currentKey) {
        await revokeVibePrxSubKey(currentKey);
      }
      await runVibePrxProviderMutation(async () => {
        const freshView = await providerSettingsService.getView().catch(() => providerView);
        const currentProvider = findVibePrxProvider(freshView);
        if (currentProvider) {
          await providerSettingsService.deletePersonalProvider(currentProvider.providerId);
          await reloadProviderSettingsSnapshot().catch(() => undefined);
        }
      });
      clearVibePrxClientStateCache();
    },
    [rawApiKey, providerSettingsService, providerView],
  );

  const matchesKey = snap.apiKey === effectiveToken;
  const clientState = matchesKey ? snap.state : null;
  const authError = matchesKey ? snap.authError : null;
  const avatarUrl = isSafeHttpsUrl(clientState?.avatarUrl ?? undefined)
    ? (clientState?.avatarUrl ?? null)
    : null;
  const initials = computeAccountInitials(clientState?.accountLabel || clientState?.principal);
  const billingUrl = isSafeHttpsUrl(clientState?.client?.billingUrl)
    ? clientState.client.billingUrl
    : VIBEPRX_APP_BILLING_URL;
  const supportUrl = isSafeHttpsUrl(clientState?.client?.supportUrl)
    ? clientState.client.supportUrl
    : VIBEPRX_APP_SUPPORT_URL;

  const planLabel = clientState?.unlimited
    ? "Unlimited"
    : clientState?.subscription?.planName ||
      clientState?.subscription?.planCode ||
      (clientState?.subscription?.state === "active" ? "Active" : clientState ? "No plan" : null);

  return {
    provider,
    providerView,
    apiKey: rawApiKey,
    connected: Boolean(rawApiKey || (isSameOriginVibePrxWeb() && clientState)),
    clientState,
    avatarUrl,
    initials,
    loading: matchesKey ? snap.loading : false,
    error: matchesKey ? snap.error : null,
    errorCode: matchesKey ? snap.errorCode : null,
    authError,
    quotaWarning: computeQuotaWarning(clientState),
    planLabel,
    billingUrl,
    supportUrl,
    usageUrl: VIBEPRX_APP_USAGE_URL,
    refresh,
    saveApiKey,
    signOut,
  };
}
