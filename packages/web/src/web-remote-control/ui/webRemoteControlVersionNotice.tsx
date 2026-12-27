import { createRoot } from "react-dom/client";
import { Button } from "@zcode/ui/button";
import { resolveWebRemoteControlScreenLocale } from "#src/web-remote-control/ui/webRemoteControlFailureScreen.js";

const COPY = {
  "zh-CN": {
    title: "桌面版本已更新",
    body: (v: string) =>
      `桌面当前版本为 ${v}。任务操作已暂停，请重新加载以继续。未发送的附件不会保留。`,
    reload: "重新加载",
  },
  "en-US": {
    title: "Desktop version changed",
    body: (v: string) =>
      `The desktop is now running ${v}. Task controls are paused. Reload to continue. Unsent attachments will not be retained.`,
    reload: "Reload",
  },
  "vi-VN": {
    title: "Phiên bản máy tính đã cập nhật",
    body: (v: string) =>
      `PRX Code trên máy tính đang chạy bản ${v}. Thao tác tạm dừng, hãy tải lại để tiếp tục. Tệp đính kèm chưa gửi sẽ không được giữ lại.`,
    reload: "Tải lại",
  },
};

export function showWebRemoteControlVersionNotice(
  version: string,
  onReload: () => void,
): () => void {
  const dialog = document.createElement("dialog");
  dialog.className =
    "m-auto max-w-md rounded-2xl border border-popover-border bg-popover p-6 text-foreground shadow-lg";
  dialog.style.width = "calc(100% - 2rem)";
  dialog.style.pointerEvents = "auto";
  dialog.setAttribute("aria-labelledby", "remote-version-title");
  dialog.setAttribute("aria-describedby", "remote-version-description");
  dialog.addEventListener("cancel", (event) => event.preventDefault());
  const locale = resolveWebRemoteControlScreenLocale(navigator.language);
  const copy = COPY[locale];
  document.body.append(dialog);
  const noticeRoot = createRoot(dialog);
  noticeRoot.render(
    <div className="flex min-w-0 flex-col gap-4">
      <h2 id="remote-version-title" className="text-ui-lg font-medium">
        {copy.title}
      </h2>
      <p
        id="remote-version-description"
        className="text-ui-base text-foreground-subtle break-words"
      >
        {copy.body(version)}
      </p>
      <Button autoFocus size="lg" className="self-end" onClick={onReload}>
        {copy.reload}
      </Button>
    </div>,
  );
  dialog.showModal();
  for (const type of [
    "keydown",
    "keyup",
    "keypress",
    "click",
    "pointerdown",
    "focusin",
    "focusout",
  ] as const) {
    dialog.addEventListener(type, (event) => event.stopPropagation());
  }
  return () => {
    noticeRoot.unmount();
    dialog.close();
    dialog.remove();
  };
}
