import type { UserInfo } from "@zcode/shared";
import type { WebOAuthProviderId } from "#src/auth/browserOAuthCredentialRepo.js";
import type { WebAuthCallbackResult } from "#src/auth/webAuthService.js";

export const VIBEPRX_COOKIE_AUTH_SENTINEL = "__vibeprx_cookie__";

export function isVibePrxWebHost(): boolean {
  if ((import.meta.env as unknown as Record<string, string | undefined>).VITE_VIBEPRX_AUTH === "1") return true;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return host === "vibeprx.com" || host.endsWith(".vibeprx.com");
}

interface RemoteSessionResponse {
  code?: number;
  data?: {
    authenticated?: boolean;
    principal?: string;
    label?: string;
    email?: string;
    avatar_url?: string;
    via?: string;
  } | null;
}

export class VibePrxWebAuthService {
  private authenticated = false;
  private principal: string | null = null;
  private label: string | null = null;
  private avatarUrl: string | null = null;
  private email: string | null = null;
  private revision = "init";
  private readonly listeners = new Set<() => void>();

  private emit(): void {
    this.revision = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    for (const listener of [...this.listeners]) listener();
  }

  async probeSession(): Promise<boolean> {
    try {
      const res = await fetch("/api/v1/remote/session", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        if (this.authenticated) {
          this.authenticated = false;
          this.principal = null;
          this.label = null;
          this.avatarUrl = null;
          this.email = null;
          this.emit();
        }
        return false;
      }
      const body = (await res.json()) as RemoteSessionResponse;
      const ok = body?.code === 0 && body?.data?.authenticated === true && Boolean(body?.data?.principal);
      if (ok) {
        const nextPrincipal = body.data!.principal!;
        const nextLabel = body.data!.label?.trim() || nextPrincipal;
        const nextAvatar = body.data!.avatar_url?.trim() || null;
        const nextEmail = body.data!.email?.trim() || null;
        const changed =
          !this.authenticated ||
          this.principal !== nextPrincipal ||
          this.label !== nextLabel ||
          this.avatarUrl !== nextAvatar;
        this.authenticated = true;
        this.principal = nextPrincipal;
        this.label = nextLabel;
        this.avatarUrl = nextAvatar;
        this.email = nextEmail;
        if (changed) this.emit();
        return true;
      }
    } catch {}
    if (this.authenticated) {
      this.authenticated = false;
      this.principal = null;
      this.label = null;
      this.avatarUrl = null;
      this.email = null;
      this.emit();
    }
    return false;
  }

  async startLogin(): Promise<void> {
    const target = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?redirect=${encodeURIComponent(target)}`);
  }

  resolveCallbackReturnTo(): string | null {
    return "/remote/v4";
  }

  async handleCallback(): Promise<WebAuthCallbackResult> {
    await this.probeSession();
    return {
      userInfo: this.buildUserInfo(),
      appReturnTo: "/remote/v4",
    };
  }

  private buildUserInfo(): UserInfo {
    const name = this.label || this.principal || "VibePRX";
    return {
      id: this.principal || "vibeprx",
      username: name,
      displayName: name,
      ...(this.email ? { email: this.email } : {}),
      ...(this.avatarUrl ? { avatarUrl: this.avatarUrl } : {}),
    };
  }

  async restoreCachedSession(): Promise<UserInfo | null> {
    return (await this.probeSession()) ? this.buildUserInfo() : null;
  }

  restoreCachedSessionState() {
    return {
      hasSession: this.authenticated,
      userInfo: this.authenticated ? this.buildUserInfo() : null,
      provider: "zai" as WebOAuthProviderId,
    };
  }

  subscribeSessionChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSessionRevision(): string | null {
    return this.revision;
  }

  getZCodeJwtToken(): string | null {
    return this.authenticated ? VIBEPRX_COOKIE_AUTH_SENTINEL : null;
  }

  getActiveAccount(): {
    displayName: string;
    avatarUrl?: string;
    provider: WebOAuthProviderId;
  } | null {
    if (!this.authenticated) return null;
    return {
      displayName: this.label || this.principal || "VibePRX",
      ...(this.avatarUrl ? { avatarUrl: this.avatarUrl } : {}),
      provider: "zai",
    };
  }

  async logout(): Promise<void> {
    this.authenticated = false;
    this.principal = null;
    this.label = null;
    this.avatarUrl = null;
    this.email = null;
    this.emit();
    window.location.assign("/auth/logout");
  }
}
