import { useMemo } from "react";
import type { UserInfo } from "@zcode/shared";
import { useProviderSettingsView } from "@/hooks/useProviderSettingsView.js";
import { useZCodeStore } from "@/store/StoreProvider.js";
import { findVibePrxProvider, getApiKeyFromProvider } from "@/vibeprx/deviceAuth.js";

export interface AppAuthState {
  /** Legacy Z.ai / BigModel OAuth user session (required only for unmigrated Z.ai cloud APIs). */
  user: UserInfo | null;
  hasLegacyZaiSession: boolean;
  /** True when a VibePRX API key is configured locally via Device Flow or manual entry. */
  vibePrxConnected: boolean;
  /** True when the user has a primary account (VibePRX or legacy OAuth). */
  hasPrimaryAccount: boolean;
  /** Provider settings snapshot has finished initial load (prevents WelcomeScreen flash). */
  providerSettingsHydrated: boolean;
}

/**
 * Single source of truth separating app-level account state (`hasPrimaryAccount`)
 * from legacy Z.ai cloud session state (`hasLegacyZaiSession`).
 */
export function useAppAuthState(): AppAuthState {
  const user = useZCodeStore((state) => state.user);
  const providerRead = useProviderSettingsView();
  const providerSettingsHydrated =
    providerRead.state.status === "ready" || providerRead.state.status === "error";
  const vibePrxConnected = useMemo(() => {
    if (providerRead.state.status !== "ready") return false;
    const provider = findVibePrxProvider(providerRead.state.view);
    return Boolean(getApiKeyFromProvider(provider));
  }, [providerRead.state]);
  const hasLegacyZaiSession = Boolean(user);
  return {
    user,
    hasLegacyZaiSession,
    vibePrxConnected,
    hasPrimaryAccount: vibePrxConnected || hasLegacyZaiSession,
    providerSettingsHydrated,
  };
}
