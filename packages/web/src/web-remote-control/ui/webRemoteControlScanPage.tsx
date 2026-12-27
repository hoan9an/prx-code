import { WebRemoteControlBrand } from "#src/web-remote-control/ui/webRemoteControlBrand.js";
import type { WebRemoteControlScreenLocale } from "#src/web-remote-control/domain/webRemoteControlScreenCopy.js";

const COPY: Record<WebRemoteControlScreenLocale, { title: string; body: string }> = {
  "zh-CN": {
    title: "请扫描桌面二维码",
    body: "在电脑端打开 Web 远程控制，再用手机扫描二维码连接。",
  },
  "en-US": {
    title: "Scan the desktop QR code",
    body: "Open Web remote control on your computer, then scan its QR code to connect.",
  },
  "vi-VN": {
    title: "Quét mã QR trên máy tính",
    body: "Mở Điều khiển từ xa trên PRX Code máy tính, sau đó quét mã QR để kết nối.",
  },
};

export function WebRemoteControlScanPage({ locale }: { locale: WebRemoteControlScreenLocale }) {
  const copy = COPY[locale];
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-[calc(env(safe-area-inset-top)+24px)] text-foreground">
      <section className="w-full max-w-sm rounded-2xl border border-card-border bg-card p-6 shadow-sm">
        <WebRemoteControlBrand showRemoteBadge className="mb-3" />
        <h1 className="text-ui-lg font-semibold">{copy.title}</h1>
        <p className="mt-2 text-ui-xs leading-6 text-foreground-subtle">{copy.body}</p>
      </section>
    </main>
  );
}
