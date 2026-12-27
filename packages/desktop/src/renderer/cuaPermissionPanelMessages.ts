import type { CuaPermissionKind, Locale } from "@zcode/shared";
import { toZhOrEnLocale } from "@zcode/shared";

export interface CuaPermissionPanelMessages {
  documentTitle: string;
  dragTitle: string;
  hintPrefix: string;
  permissionLabel: string;
  hintSuffix: string;
  completion: string;
}

const MESSAGES: Record<
  "zh-CN" | "en-US" | "vi-VN",
  Omit<CuaPermissionPanelMessages, "permissionLabel"> & Record<CuaPermissionKind, string>
> = {
  "zh-CN": {
    documentTitle: "PRX Code Computer Use 权限",
    dragTitle: "拖动我到上面的权限列表",
    hintPrefix: "把左边的图标拖进上方的",
    hintSuffix: "列表",
    completion: "松手即完成授权，无需再点开关",
    accessibility: "辅助功能",
    screen_recording: "屏幕录制",
  },
  "en-US": {
    documentTitle: "PRX Code Computer Use Permissions",
    dragTitle: "Drag me to the permission list above",
    hintPrefix: "Drag the icon on the left into the ",
    hintSuffix: " list above",
    completion: "Release to grant access—no need to toggle the switch",
    accessibility: "Accessibility",
    screen_recording: "Screen Recording",
  },
  "vi-VN": {
    documentTitle: "Quyền điều khiển máy tính PRX Code",
    dragTitle: "Kéo biểu tượng này vào danh sách quyền phía trên",
    hintPrefix: "Kéo biểu tượng bên trái vào danh sách ",
    hintSuffix: " ở phía trên",
    completion: "Thả tay để cấp quyền, không cần gạt công tắc",
    accessibility: "Trợ năng (Accessibility)",
    screen_recording: "Ghi màn hình (Screen Recording)",
  },
};

export function resolveCuaPermissionPanelMessages(
  locale: Locale,
  permission: CuaPermissionKind,
): CuaPermissionPanelMessages {
  const messages = locale === "vi-VN" ? MESSAGES["vi-VN"] : MESSAGES[toZhOrEnLocale(locale)];
  return {
    documentTitle: messages.documentTitle,
    dragTitle: messages.dragTitle,
    hintPrefix: messages.hintPrefix,
    permissionLabel: messages[permission],
    hintSuffix: messages.hintSuffix,
    completion: messages.completion,
  };
}
