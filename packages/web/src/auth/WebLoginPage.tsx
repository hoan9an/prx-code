import { LaptopIcon, ShieldCheckIcon, SmartphoneIcon, ZapIcon } from "lucide-react";
import { ZCodeAppLogo } from "@zcode/ui/app-logo";
import {
  WebRegionalLoginActions,
  type WebRegionalLoginActionsProps,
} from "#src/auth/WebRegionalLoginActions.js";
import { isVibePrxWebHost } from "#src/auth/vibePrxWebAuth.js";
import { resolveWebRemoteControlScreenLocale } from "#src/web-remote-control/domain/webRemoteControlScreenCopy.js";
import { getWebAuthCopy } from "./webAuthLocale.js";

interface WebLoginPageProps {
  onLogin: WebRegionalLoginActionsProps["onLogin"];
}

const VIBE_LOGIN_COPY = {
  "en-US": {
    badge: "Web Remote",
    title: "Control PRX Code anywhere",
    desc: "Sign in with your VibePRX account to connect securely to your desktop workspaces, approve tool runs, and follow agent sessions from any device.",
    cta: "Sign in with VibePRX",
    points: [
      { icon: LaptopIcon, label: "Live pairing" },
      { icon: SmartphoneIcon, label: "Mobile & PWA" },
      { icon: ShieldCheckIcon, label: "Private relay" },
      { icon: ZapIcon, label: "Auto-reconnect" },
    ],
    getDesktop: "Get PRX Code desktop",
    dashboard: "VibePRX Dashboard",
  },
  "vi-VN": {
    badge: "Web Remote",
    title: "Điều khiển PRX Code mọi nơi",
    desc: "Đăng nhập tài khoản VibePRX để kết nối an toàn với PRX Code trên máy tính, theo dõi phiên agent và duyệt thao tác ngay trên điện thoại.",
    cta: "Đăng nhập bằng VibePRX",
    points: [
      { icon: LaptopIcon, label: "Ghép nối trực tiếp" },
      { icon: SmartphoneIcon, label: "Di động & PWA" },
      { icon: ShieldCheckIcon, label: "Relay riêng tư" },
      { icon: ZapIcon, label: "Tự nối lại" },
    ],
    getDesktop: "Tải PRX Code cho máy tính",
    dashboard: "Bảng điều khiển VibePRX",
  },
  "zh-CN": {
    badge: "Web Remote",
    title: "随时随地控制 PRX Code",
    desc: "使用 VibePRX 账号安全连接桌面端工作区，在手机或浏览器实时查看任务进度并审批操作。",
    cta: "使用 VibePRX 登录",
    points: [
      { icon: LaptopIcon, label: "实时桌面配对" },
      { icon: SmartphoneIcon, label: "移动端与 PWA 就绪" },
      { icon: ShieldCheckIcon, label: "账号隔离中继" },
      { icon: ZapIcon, label: "断线自动重连" },
    ],
    getDesktop: "下载 PRX Code 桌面版",
    dashboard: "VibePRX 控制台",
  },
} as const;

export function WebLoginPage({ onLogin }: WebLoginPageProps) {
  const copy = getWebAuthCopy();
  const locale = resolveWebRemoteControlScreenLocale(
    typeof navigator !== "undefined" ? navigator.language : "en-US",
  );
  const v = VIBE_LOGIN_COPY[locale];

  if (isVibePrxWebHost()) {
    return (
      <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-[calc(env(safe-area-inset-top)+24px)] text-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,168,83,0.14),transparent_60%)]"
        />
        <section className="relative w-full max-w-sm rounded-2xl border border-card-border bg-card/95 p-6 shadow-xl backdrop-blur">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-[#181511] shadow-[0_0_24px_-6px_rgba(212,168,83,0.4)]">
              <ZCodeAppLogo className="size-7" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-ui-sm font-semibold text-foreground">PRX Code</span>
                <span className="rounded-full border border-amber-600/35 bg-amber-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-400">
                  {v.badge}
                </span>
              </div>
              <p className="truncate text-ui-xs text-foreground-subtle">app.vibeprx.com</p>
            </div>
          </div>

          <h1 className="text-ui-xl font-semibold tracking-tight text-foreground">{v.title}</h1>
          <p className="mt-2 text-ui-xs leading-6 text-foreground-subtle">{v.desc}</p>

          <ul className="mt-5 grid grid-cols-2 gap-2">
            {v.points.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-border/70 bg-surface/60 px-2.5 py-2 text-[11px] font-medium leading-tight text-foreground-subtle"
              >
                <Icon aria-hidden="true" className="size-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                <span>{label}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => void onLogin("zai", new AbortController().signal)}
            className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-[#f3d285] via-[#d4a853] to-[#c49238] px-4 text-ui-sm font-semibold text-[#14120e] shadow-sm transition hover:brightness-105 active:scale-[0.99]"
          >
            {v.cta}
          </button>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-4 text-[11px] text-foreground-subtlest">
            <a
              href="https://vibeprx.com/download"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-foreground"
            >
              {v.getDesktop}
            </a>
            <a
              href="https://app.vibeprx.com"
              className="transition hover:text-foreground"
            >
              {v.dashboard}
            </a>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-8 text-foreground">
      <section className="w-full max-w-sm rounded-lg border border-card-border bg-card p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <ZCodeAppLogo className="size-10" />
          <div className="min-w-0">
            <div className="text-ui-xs font-medium text-foreground">{copy.brand}</div>
            <h1 className="text-ui-lg font-medium text-foreground">{copy.loginTitle}</h1>
          </div>
        </div>
        <p className="mb-5 text-ui-xs leading-6 text-foreground-subtle">{copy.loginDescription}</p>
        <WebRegionalLoginActions onLogin={onLogin} />
      </section>
    </main>
  );
}
