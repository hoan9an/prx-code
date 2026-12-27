import type { WebRemoteControlFailure, WebRemoteControlFailureReason } from "@zcode/shared";

export type WebRemoteControlScreenLocale = "zh-CN" | "en-US" | "vi-VN";

export interface WebRemoteControlScreenCopy {
  tone: "danger" | "warning" | "neutral";
  badge: string;
  title: string;
  description: string;
  detailLabel: string;
  nextStepsTitle: string;
  nextSteps: string[];
  action: string;
}

const WEB_REMOTE_CONTROL_SCREEN_COPY = {
  "zh-CN": {
    "device-not-owned": {
      tone: "warning",
      badge: "账号不匹配",
      title: "该设备不属于当前账号",
      description: "请使用与电脑端相同的账号登录。",
      detailLabel: "失败原因",
      nextStepsTitle: "下一步",
      nextSteps: ["确认电脑端当前登录的账号。", "切换为相同账号后重新连接。"],
      action: "重新连接",
    },
    "session-not-found": {
      tone: "warning",
      badge: "链接不可用",
      title: "访问链接已失效",
      description: "这次 Web 远程控制链接已经不存在，通常是桌面端重新生成了二维码。",
      detailLabel: "Relay 返回",
      nextStepsTitle: "下一步",
      nextSteps: ["回到桌面端重新打开 Web 远程控制。", "用手机扫描最新二维码。"],
      action: "重新加载",
    },
    "session-expired": {
      tone: "warning",
      badge: "会话结束",
      title: "本次远程控制已结束",
      description: "当前远程控制会话已经过期或被桌面端关闭。",
      detailLabel: "结束原因",
      nextStepsTitle: "下一步",
      nextSteps: ["在桌面端重新开启 Web 远程控制。", "用新的链接进入当前工作区。"],
      action: "重新加载",
    },
    "session-conflict": {
      tone: "warning",
      badge: "设备接管",
      title: "已被其他设备接管",
      description: "另一台远程控制设备已经接入，同一时间只能保留一个手机控制端。",
      detailLabel: "Relay 返回",
      nextStepsTitle: "下一步",
      nextSteps: ["继续使用新接入的设备。", "如果要用本设备控制，请重新扫描桌面端二维码。"],
      action: "重新连接",
    },
    "workspace-closed": {
      tone: "neutral",
      badge: "工作区关闭",
      title: "当前工作区已关闭",
      description: "桌面端已经关闭了共享工作区，手机端无法继续访问这个 workspace。",
      detailLabel: "桌面端返回",
      nextStepsTitle: "下一步",
      nextSteps: ["在桌面端重新打开目标工作区。", "重新发起 Web 远程控制。"],
      action: "重新加载",
    },
    "desktop-disconnected": {
      tone: "danger",
      badge: "电脑端离线",
      title: "桌面端已离线",
      description: "电脑端已经断开连接，当前手机页面不能继续控制桌面工作区。",
      detailLabel: "Relay 返回",
      nextStepsTitle: "下一步",
      nextSteps: ["确认电脑端 PRX Code 仍在运行并联网。", "在电脑端重新开启 Web 远程控制后再连接。"],
      action: "重新连接",
    },
    "invalid-mobile-connection": {
      tone: "warning",
      badge: "校验失败",
      title: "手机连接已失效",
      description: "当前页面的二维码参数无效，请扫描桌面端的最新二维码。",
      detailLabel: "失败原因",
      nextStepsTitle: "下一步",
      nextSteps: ["不要复用旧截图或旧链接。", "回到桌面端扫描最新二维码。"],
      action: "重新连接",
    },
    "desktop-bootstrap-timeout": {
      tone: "warning",
      badge: "响应超时",
      title: "桌面端响应超时",
      description: "手机端已经连上 relay，但桌面端没有及时返回工作区数据。",
      detailLabel: "超时详情",
      nextStepsTitle: "下一步",
      nextSteps: ["确认桌面端没有休眠或卡在确认弹窗。", "保持电脑和手机网络可用后重试。"],
      action: "重试",
    },
    "connection-recovery-timeout": {
      tone: "warning",
      badge: "恢复超时",
      title: "连接恢复超时",
      description: "手机端连接没有及时恢复，当前页面暂时无法继续同步远程控制。",
      detailLabel: "恢复详情",
      nextStepsTitle: "下一步",
      nextSteps: [
        "保持手机网络可用后重试。",
        "如果仍无法恢复，再回到桌面端重新开启 Web 远程控制。",
      ],
      action: "重试",
    },
    "relay-unavailable": {
      tone: "danger",
      badge: "中转异常",
      title: "无法连接中转服务",
      description: "手机端无法稳定连接 Web 远程控制中转服务。",
      detailLabel: "连接详情",
      nextStepsTitle: "下一步",
      nextSteps: ["检查手机网络是否可访问外网。", "如果电脑端仍在线，可以稍后刷新重试。"],
      action: "重试",
    },
    "unsupported-action": {
      tone: "neutral",
      badge: "暂不支持",
      title: "当前动作暂不支持",
      description: "Web 远程控制只支持访问桌面端已经打开的工作区。",
      detailLabel: "限制说明",
      nextStepsTitle: "下一步",
      nextSteps: ["先在桌面端打开目标工作区。", "再从手机端选择这个工作区。"],
      action: "重新加载",
    },
    "unexpected-error": {
      tone: "danger",
      badge: "未知异常",
      title: "Web 远程控制失败",
      description: "打开远程控制页面时发生了未预期错误。",
      detailLabel: "错误详情",
      nextStepsTitle: "下一步",
      nextSteps: ["刷新页面再试一次。", "如果仍然失败，请回到桌面端重新生成二维码。"],
      action: "重试",
    },
  },
  "en-US": {
    "device-not-owned": {
      tone: "warning",
      badge: "Account mismatch",
      title: "This device does not belong to this account",
      description: "Sign in with the same account as the computer.",
      detailLabel: "Failure detail",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Check which account is signed in on the computer.",
        "Switch to the same account and reconnect.",
      ],
      action: "Try Again",
    },
    "session-not-found": {
      tone: "warning",
      badge: "Link unavailable",
      title: "Access Link Expired",
      description:
        "This Web remote control link no longer exists, usually because desktop generated a new QR code.",
      detailLabel: "Relay detail",
      nextStepsTitle: "Next steps",
      nextSteps: ["Open Web remote control again on desktop.", "Scan the latest QR code."],
      action: "Reload",
    },
    "session-expired": {
      tone: "warning",
      badge: "Session ended",
      title: "Remote Control Ended",
      description: "This remote control session expired or was closed from desktop.",
      detailLabel: "Close reason",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Start Web remote control again on desktop.",
        "Open the workspace from a new link.",
      ],
      action: "Reload",
    },
    "session-conflict": {
      tone: "warning",
      badge: "Device takeover",
      title: "Taken Over By Another Device",
      description:
        "Another remote control device connected and replaced this phone. Only one mobile controller can stay active at a time.",
      detailLabel: "Relay detail",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Continue on the newer device.",
        "Scan the desktop QR code again to use this phone.",
      ],
      action: "Try Again",
    },
    "workspace-closed": {
      tone: "neutral",
      badge: "Workspace closed",
      title: "Workspace Closed",
      description:
        "The shared workspace was closed on desktop, so this phone can no longer access it.",
      detailLabel: "Desktop detail",
      nextStepsTitle: "Next steps",
      nextSteps: ["Reopen the target workspace on desktop.", "Start Web remote control again."],
      action: "Reload",
    },
    "desktop-disconnected": {
      tone: "danger",
      badge: "Desktop offline",
      title: "Desktop Offline",
      description:
        "The desktop side disconnected. This phone can no longer control the desktop workspace.",
      detailLabel: "Relay detail",
      nextStepsTitle: "What happened",
      nextSteps: [
        "Make sure PRX Code is still running and online on desktop.",
        "Start Web remote control again from desktop.",
      ],
      action: "Try Again",
    },
    "invalid-mobile-connection": {
      tone: "warning",
      badge: "Invalid connection",
      title: "Mobile Connection Invalid",
      description: "The QR parameters are invalid. Scan the latest desktop QR code.",
      detailLabel: "Failure detail",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Do not reuse an old screenshot or copied link.",
        "Scan the latest desktop QR code.",
      ],
      action: "Try Again",
    },
    "desktop-bootstrap-timeout": {
      tone: "warning",
      badge: "Timed out",
      title: "Desktop Timed Out",
      description:
        "This phone reached the relay, but desktop did not return workspace data in time.",
      detailLabel: "Timeout detail",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Check that desktop is not asleep or waiting for confirmation.",
        "Keep both devices online and retry.",
      ],
      action: "Retry",
    },
    "connection-recovery-timeout": {
      tone: "warning",
      badge: "Recovery timed out",
      title: "Connection Recovery Timed Out",
      description:
        "This phone did not recover its remote control connection in time, so the current page cannot keep syncing yet.",
      detailLabel: "Recovery detail",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Keep the phone network available and retry.",
        "If it still cannot recover, start Web remote control again from desktop.",
      ],
      action: "Retry",
    },
    "relay-unavailable": {
      tone: "danger",
      badge: "Relay unavailable",
      title: "Relay Unavailable",
      description: "This phone cannot maintain a connection to the Web remote control relay.",
      detailLabel: "Connection detail",
      nextStepsTitle: "Next steps",
      nextSteps: ["Check the phone network.", "Refresh later if desktop is still online."],
      action: "Retry",
    },
    "unsupported-action": {
      tone: "neutral",
      badge: "Unsupported",
      title: "Action Not Supported",
      description: "Web remote control can only access workspaces already open on desktop.",
      detailLabel: "Limitation",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Open the target workspace on desktop first.",
        "Select it from this phone afterward.",
      ],
      action: "Reload",
    },
    "unexpected-error": {
      tone: "danger",
      badge: "Unexpected error",
      title: "Web Remote Control Failed",
      description: "An unexpected error occurred while opening Web remote control.",
      detailLabel: "Error detail",
      nextStepsTitle: "Next steps",
      nextSteps: [
        "Refresh this page once.",
        "If it still fails, generate a new QR code on desktop.",
      ],
      action: "Retry",
    },
  },
  "vi-VN": {
    "device-not-owned": {
      tone: "warning",
      badge: "Sai tài khoản",
      title: "Thiết bị này không thuộc tài khoản hiện tại",
      description: "Hãy đăng nhập bằng cùng tài khoản VibePRX đang dùng trên máy tính.",
      detailLabel: "Chi tiết lỗi",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: [
        "Kiểm tra tài khoản đang đăng nhập trên PRX Code máy tính.",
        "Chuyển sang đúng tài khoản rồi kết nối lại.",
      ],
      action: "Kết nối lại",
    },
    "session-not-found": {
      tone: "warning",
      badge: "Liên kết hết hạn",
      title: "Liên kết truy cập không còn hiệu lực",
      description:
        "Liên kết điều khiển từ xa này không còn tồn tại, thường do máy tính vừa tạo mã QR mới.",
      detailLabel: "Chi tiết relay",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: ["Mở lại Điều khiển từ xa trên máy tính.", "Quét mã QR mới nhất."],
      action: "Tải lại",
    },
    "session-expired": {
      tone: "warning",
      badge: "Phiên đã kết thúc",
      title: "Phiên điều khiển từ xa đã kết thúc",
      description: "Phiên hiện tại đã hết hạn hoặc bị đóng từ máy tính.",
      detailLabel: "Lý do đóng",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: ["Bật lại Điều khiển từ xa trên máy tính.", "Mở không gian làm việc bằng liên kết mới."],
      action: "Tải lại",
    },
    "session-conflict": {
      tone: "warning",
      badge: "Thiết bị khác tiếp quản",
      title: "Đã bị thiết bị khác tiếp quản",
      description:
        "Một thiết bị khác đã kết nối và thay thế phiên này. Mỗi thời điểm chỉ giữ một trình điều khiển.",
      detailLabel: "Chi tiết relay",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: [
        "Tiếp tục sử dụng trên thiết bị mới kết nối.",
        "Nếu muốn dùng lại thiết bị này, hãy chọn lại máy tính hoặc quét lại QR.",
      ],
      action: "Thử lại",
    },
    "workspace-closed": {
      tone: "neutral",
      badge: "Workspace đã đóng",
      title: "Không gian làm việc đã đóng",
      description:
        "Máy tính đã đóng workspace đang chia sẻ nên điện thoại không thể tiếp tục truy cập.",
      detailLabel: "Chi tiết máy tính",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: ["Mở lại workspace mục tiêu trên máy tính.", "Khởi động lại Điều khiển từ xa."],
      action: "Tải lại",
    },
    "desktop-disconnected": {
      tone: "danger",
      badge: "Máy tính ngoại tuyến",
      title: "Máy tính đã ngắt kết nối",
      description:
        "PRX Code trên máy tính không còn kết nối với relay. Hiện chưa thể điều khiển workspace.",
      detailLabel: "Chi tiết relay",
      nextStepsTitle: "Kiểm tra nhanh",
      nextSteps: [
        "Đảm bảo PRX Code đang chạy và máy tính có mạng.",
        "Bật lại Điều khiển từ xa trên máy tính rồi thử kết nối lại.",
      ],
      action: "Thử lại",
    },
    "invalid-mobile-connection": {
      tone: "warning",
      badge: "Kết nối không hợp lệ",
      title: "Tham số kết nối không hợp lệ",
      description: "Mã QR hoặc đường dẫn không hợp lệ. Vui lòng quét lại mã QR mới nhất.",
      detailLabel: "Chi tiết lỗi",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: [
        "Không dùng lại ảnh chụp hoặc liên kết cũ.",
        "Quét mã QR mới nhất trên PRX Code máy tính.",
      ],
      action: "Thử lại",
    },
    "desktop-bootstrap-timeout": {
      tone: "warning",
      badge: "Hết thời gian chờ",
      title: "Máy tính phản hồi quá hạn",
      description:
        "Điện thoại đã kết nối tới relay nhưng máy tính chưa kịp gửi dữ liệu workspace.",
      detailLabel: "Chi tiết quá hạn",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: [
        "Kiểm tra máy tính không bị ngủ hoặc kẹt ở hộp thoại xác nhận.",
        "Giữ cả hai thiết bị có mạng rồi thử lại.",
      ],
      action: "Thử lại",
    },
    "connection-recovery-timeout": {
      tone: "warning",
      badge: "Khôi phục quá hạn",
      title: "Khôi phục kết nối quá thời gian",
      description:
        "Trình duyệt chưa thể khôi phục kết nối tới máy tính trong thời gian cho phép.",
      detailLabel: "Chi tiết khôi phục",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: [
        "Kiểm tra kết nối mạng trên thiết bị rồi thử lại.",
        "Nếu vẫn không được, hãy mở lại Điều khiển từ xa trên máy tính.",
      ],
      action: "Thử lại",
    },
    "relay-unavailable": {
      tone: "danger",
      badge: "Lỗi kết nối relay",
      title: "Không thể kết nối máy chủ relay",
      description: "Thiết bị hiện không thể duy trì kết nối tới máy chủ trung chuyển VibePRX.",
      detailLabel: "Chi tiết kết nối",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: ["Kiểm tra lại kết nối Wi-Fi hoặc 4G/5G.", "Tải lại sau ít giây nếu máy tính vẫn trực tuyến."],
      action: "Thử lại",
    },
    "unsupported-action": {
      tone: "neutral",
      badge: "Chưa hỗ trợ",
      title: "Thao tác chưa được hỗ trợ",
      description: "Điều khiển từ xa chỉ truy cập được workspace đang mở sẵn trên máy tính.",
      detailLabel: "Giới hạn",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: ["Mở workspace cần dùng trên máy tính trước.", "Sau đó chọn lại từ thiết bị này."],
      action: "Tải lại",
    },
    "unexpected-error": {
      tone: "danger",
      badge: "Lỗi bất ngờ",
      title: "Điều khiển từ xa gặp sự cố",
      description: "Đã xảy ra lỗi ngoài dự kiến khi mở PRX Code Remote.",
      detailLabel: "Chi tiết lỗi",
      nextStepsTitle: "Bước tiếp theo",
      nextSteps: ["Tải lại trang một lần.", "Nếu vẫn lỗi, hãy tạo mã QR mới trên máy tính."],
      action: "Thử lại",
    },
  },
} satisfies Record<
  WebRemoteControlScreenLocale,
  Record<Exclude<WebRemoteControlFailureReason, "auth-required">, WebRemoteControlScreenCopy>
>;

export function resolveWebRemoteControlScreenLocale(
  language: string,
): WebRemoteControlScreenLocale {
  const norm = language.toLowerCase();
  if (norm.startsWith("zh")) return "zh-CN";
  if (norm.startsWith("vi")) return "vi-VN";
  return "en-US";
}

export function resolveWebRemoteControlScreenCopy(
  failure: WebRemoteControlFailure,
  locale: WebRemoteControlScreenLocale,
): WebRemoteControlScreenCopy {
  // auth-required 由入口回登录页；此处仅作为非入口调用者的防御性兜底。
  const reason = failure.reason === "auth-required" ? "relay-unavailable" : failure.reason;
  return WEB_REMOTE_CONTROL_SCREEN_COPY[locale][reason];
}
