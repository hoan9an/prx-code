import type { WebOAuthProviderId } from "./browserOAuthCredentialRepo.js";

type WebAuthLocale = "zh-CN" | "en-US" | "vi-VN";

interface WebAuthPageCopy {
  defaultRegion: "zai_cn" | "zai";
  regionLabel: string;
  authorizeAction: string;
  waiting: string;
  authorizationHint: string;
  cancelAction: string;
  brand: string;
  loginTitle: string;
  loginDescription: string;
  loginAction: Record<WebOAuthProviderId, string>;
  loginRegion: Record<WebOAuthProviderId, string>;
  callbackTitle: string;
  callbackDescription: string;
  callbackErrorTitle: string;
  callbackErrorDescription: string;
  retryAction: string;
}

const WEB_AUTH_COPY = {
  "zh-CN": {
    defaultRegion: "zai_cn",
    regionLabel: "账号区域",
    authorizeAction: "通过浏览器授权登录",
    waiting: "等待授权完成",
    authorizationHint: "正在前往授权页面，授权完成后会自动返回。",
    cancelAction: "取消",
    brand: "PRX Code",
    loginTitle: "登录后继续使用 Web 远程控制",
    loginDescription: "请选择与电脑端相同的登录平台，并使用同一账号。",
    loginAction: {
      zai: "连接 Z.ai 继续使用",
      zai_cn: "连接 Z.ai 继续使用",
      bigmodel: "连接 BigModel 继续使用",
    },
    loginRegion: { zai: "全球", zai_cn: "中国", bigmodel: "中国" },
    callbackTitle: "正在完成登录",
    callbackDescription: "请稍候，正在校验账号身份。",
    callbackErrorTitle: "登录失败",
    callbackErrorDescription: "授权流程未完成，请重新登录。",
    retryAction: "重新登录",
  },
  "en-US": {
    defaultRegion: "zai",
    regionLabel: "Account region",
    authorizeAction: "Authorize in browser",
    waiting: "Waiting for authorization",
    authorizationHint:
      "Opening the authorization page. You will return here automatically after authorizing.",
    cancelAction: "Cancel",
    brand: "PRX Code",
    loginTitle: "Sign In To Continue",
    loginDescription: "Choose the same sign-in provider and account as on your computer.",
    loginAction: {
      zai: "Connect to Z.ai",
      zai_cn: "Connect to Z.ai",
      bigmodel: "Connect to BigModel",
    },
    loginRegion: { zai: "Global", zai_cn: "China", bigmodel: "CN" },
    callbackTitle: "Finishing Sign-In",
    callbackDescription: "Verifying your account identity.",
    callbackErrorTitle: "Sign-In Failed",
    callbackErrorDescription: "The authorization flow did not complete. Sign in again.",
    retryAction: "Sign In Again",
  },
  "vi-VN": {
    defaultRegion: "zai",
    regionLabel: "Khu vực tài khoản",
    authorizeAction: "Ủy quyền qua trình duyệt",
    waiting: "Đang chờ xác thực",
    authorizationHint:
      "Đang mở trang đăng nhập. Sau khi xác nhận bạn sẽ tự động quay lại.",
    cancelAction: "Hủy",
    brand: "PRX Code",
    loginTitle: "Đăng nhập để tiếp tục",
    loginDescription: "Dùng đúng tài khoản đang đăng nhập trên PRX Code máy tính.",
    loginAction: {
      zai: "Kết nối VibePRX",
      zai_cn: "Kết nối Z.ai",
      bigmodel: "Kết nối BigModel",
    },
    loginRegion: { zai: "Quốc tế", zai_cn: "Trung Quốc", bigmodel: "CN" },
    callbackTitle: "Đang hoàn tất đăng nhập",
    callbackDescription: "Vui lòng chờ trong khi xác minh tài khoản.",
    callbackErrorTitle: "Đăng nhập thất bại",
    callbackErrorDescription: "Chưa hoàn tất xác thực. Hãy thử đăng nhập lại.",
    retryAction: "Đăng nhập lại",
  },
} satisfies Record<WebAuthLocale, WebAuthPageCopy>;

function resolveWebAuthLocale(language?: string): WebAuthLocale {
  const candidate =
    language ??
    document.documentElement.lang ??
    navigator.language ??
    navigator.languages?.[0] ??
    "";

  const norm = candidate.toLowerCase();
  if (norm.startsWith("zh")) return "zh-CN";
  if (norm.startsWith("vi")) return "vi-VN";
  return "en-US";
}

export function getWebAuthCopy(locale: WebAuthLocale = resolveWebAuthLocale()): WebAuthPageCopy {
  return WEB_AUTH_COPY[locale];
}
