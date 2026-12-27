import type { Locale } from "@zcode/shared";
import zhCN from "./locales/zh-CN.js";
import enUS from "./locales/en-US.js";
import jaJP from "./locales/ja-JP.js";
import ruRU from "./locales/ru-RU.js";
import koKR from "./locales/ko-KR.js";
import viVN from "./locales/vi-VN.js";
import { VIBEPRX_GATEWAY_ERROR_MESSAGES } from "@/vibeprx/gatewayErrorMessages.js";

/**
 * 语言 → 翻译消息映射。IntlProvider 与 ErrorBoundary 共用这一份。
 * 日/俄/韩文案表可能缺 key（例如官方版本安全校验文案只有中英），缺失时先回退 en-US，
 * 避免界面直接露出 key；中文表是完整的，不需要合并。
 */
const PRX_EXTRA_MESSAGES: Record<Locale, Record<string, string>> = {
  "en-US": {
    "vibeprx.plugins.policyNote":
      "PRX Code uses built-in offline plugins, claude-plugins-official, and sources you add. Third-party plugins and MCP servers run locally with your permissions.",
    "vibeprx.remote.activatingTitle": "VibePRX Remote is being activated",
    "vibeprx.remote.activatingDesc":
      "You are signed in to VibePRX. QR mobile control will open once the VibePRX Relay is enabled; Telegram and Webhook bots are available on the right.",
    "vibeprx.shares.activatingTitle": "VibePRX Shares is being activated",
    "vibeprx.shares.activatingDesc":
      "You are signed in to VibePRX. Share link management is migrating to VibePRX infrastructure and does not require a third-party account.",
    "webRemoteControl.botChannel.webhook.title": "Webhook",
    "webRemoteControl.botChannel.webhook.description":
      "Send workspace notifications and replies through a custom HTTPS webhook.",
    "chat.apiRetryStatus.countdown": "Reconnecting... {attempt}/{maxRetries} ({seconds}s)",
    "settings.themeMode.prx-obsidian-gold": "PRX Obsidian Gold",
    "settings.themeMode.prx-midnight-blue": "PRX Midnight Blue",
    "settings.themeMode.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "settings.themeMode.prx-forest-slate": "PRX Forest Slate",
    "settings.themeMode.prx-warm-parchment": "PRX Warm Parchment",
    "settings.themeMode.prx-high-contrast-light": "PRX High Contrast Light",
    "sidebar.settings.theme.prx-obsidian-gold": "PRX Obsidian Gold",
    "sidebar.settings.theme.prx-midnight-blue": "PRX Midnight Blue",
    "sidebar.settings.theme.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "sidebar.settings.theme.prx-forest-slate": "PRX Forest Slate",
    "sidebar.settings.theme.prx-warm-parchment": "PRX Warm Parchment",
    "sidebar.settings.theme.prx-high-contrast-light": "PRX High Contrast Light",
  },
  "vi-VN": {
    "vibeprx.plugins.policyNote":
      "PRX Code dùng plugin tích hợp sẵn (offline), chợ claude-plugins-official và các nguồn bạn tự thêm. Plugin bên thứ 3 và MCP chạy cục bộ với quyền của bạn.",
    "vibeprx.remote.activatingTitle": "Điều khiển từ xa VibePRX đang được kích hoạt",
    "vibeprx.remote.activatingDesc":
      "Bạn đã đăng nhập VibePRX. Kết nối QR di động qua máy chủ VibePRX Relay sẽ mở ngay khi dịch vụ sẵn sàng; hiện tại bạn có thể dùng Telegram hoặc Webhook ở bên cạnh.",
    "vibeprx.shares.activatingTitle": "Chia sẻ hội thoại VibePRX đang được kích hoạt",
    "vibeprx.shares.activatingDesc":
      "Bạn đã đăng nhập VibePRX. Quản lý liên kết chia sẻ sẽ chuyển sang máy chủ VibePRX và không cần tài khoản bên thứ ba.",
    "webRemoteControl.botChannel.webhook.title": "Webhook",
    "webRemoteControl.botChannel.webhook.description":
      "Gửi thông báo và phản hồi từ không gian làm việc qua webhook HTTPS tùy chỉnh.",
    "chat.apiRetryStatus.countdown": "Đang kết nối lại... {attempt}/{maxRetries} ({seconds}s)",
    "settings.themeMode.prx-obsidian-gold": "PRX Đen Vàng",
    "settings.themeMode.prx-midnight-blue": "PRX Xanh Đêm",
    "settings.themeMode.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "settings.themeMode.prx-forest-slate": "PRX Rừng Ngọc",
    "settings.themeMode.prx-warm-parchment": "PRX Giấy Ấm",
    "settings.themeMode.prx-high-contrast-light": "PRX Sáng Tương Phản Cao",
    "sidebar.settings.theme.prx-obsidian-gold": "PRX Đen Vàng",
    "sidebar.settings.theme.prx-midnight-blue": "PRX Xanh Đêm",
    "sidebar.settings.theme.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "sidebar.settings.theme.prx-forest-slate": "PRX Rừng Ngọc",
    "sidebar.settings.theme.prx-warm-parchment": "PRX Giấy Ấm",
    "sidebar.settings.theme.prx-high-contrast-light": "PRX Sáng Tương Phản Cao",
  },
  "zh-CN": {
    "vibeprx.plugins.policyNote":
      "PRX Code 使用内置离线插件、claude-plugins-official 及你自行添加的源。第三方插件和 MCP 服务将在本地以你的权限运行。",
    "vibeprx.remote.activatingTitle": "VibePRX 远程控制正在启用",
    "vibeprx.remote.activatingDesc":
      "你已登录 VibePRX。QR 手机远控将在 VibePRX 中继就绪后开放；目前可先使用右侧的 Telegram 或 Webhook 机器人。",
    "vibeprx.shares.activatingTitle": "VibePRX 对话分享正在启用",
    "vibeprx.shares.activatingDesc":
      "你已登录 VibePRX。分享链接管理将迁移至 VibePRX 服务端，无需第三方账号。",
    "webRemoteControl.botChannel.webhook.title": "Webhook",
    "webRemoteControl.botChannel.webhook.description":
      "通过自定义 HTTPS Webhook 发送工作区通知与回复。",
    "chat.apiRetryStatus.countdown": "正在重连... {attempt}/{maxRetries} ({seconds}s)",
    "settings.themeMode.prx-obsidian-gold": "PRX 曜黑金",
    "settings.themeMode.prx-midnight-blue": "PRX 午夜蓝",
    "settings.themeMode.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "settings.themeMode.prx-forest-slate": "PRX 翠林青",
    "settings.themeMode.prx-warm-parchment": "PRX 暖羊皮纸",
    "settings.themeMode.prx-high-contrast-light": "PRX 高对比浅色",
    "sidebar.settings.theme.prx-obsidian-gold": "PRX 曜黑金",
    "sidebar.settings.theme.prx-midnight-blue": "PRX 午夜蓝",
    "sidebar.settings.theme.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "sidebar.settings.theme.prx-forest-slate": "PRX 翠林青",
    "sidebar.settings.theme.prx-warm-parchment": "PRX 暖羊皮纸",
    "sidebar.settings.theme.prx-high-contrast-light": "PRX 高对比浅色",
  },
  "ja-JP": {
    "vibeprx.plugins.policyNote":
      "PRX Code は内蔵オフラインプラグイン、claude-plugins-official、および追加したソースを使用します。サードパーティ製プラグインと MCP サーバーはローカルであなたの権限で実行されます。",
    "vibeprx.remote.activatingTitle": "VibePRX リモート操作は準備中です",
    "vibeprx.remote.activatingDesc":
      "VibePRX にサインイン済みです。VibePRX Relay の有効化後に QR 接続が利用可能になります。現在は Telegram または Webhook を利用できます。",
    "vibeprx.shares.activatingTitle": "VibePRX 共有管理は準備中です",
    "vibeprx.shares.activatingDesc":
      "VibePRX にサインイン済みです。共有リンク管理は VibePRX サーバーへ移行中です。",
    "webRemoteControl.botChannel.webhook.title": "Webhook",
    "webRemoteControl.botChannel.webhook.description":
      "カスタム HTTPS Webhook でワークスペース通知と応答を送信します。",
    "chat.apiRetryStatus.countdown": "再接続中... {attempt}/{maxRetries} ({seconds}s)",
    "settings.themeMode.prx-obsidian-gold": "PRX オブシディアンゴールド",
    "settings.themeMode.prx-midnight-blue": "PRX ミッドナイトブルー",
    "settings.themeMode.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "settings.themeMode.prx-forest-slate": "PRX フォレストスレート",
    "settings.themeMode.prx-warm-parchment": "PRX ウォームパーチメント",
    "settings.themeMode.prx-high-contrast-light": "PRX ハイコントラストライト",
    "sidebar.settings.theme.prx-obsidian-gold": "PRX オブシディアンゴールド",
    "sidebar.settings.theme.prx-midnight-blue": "PRX ミッドナイトブルー",
    "sidebar.settings.theme.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "sidebar.settings.theme.prx-forest-slate": "PRX フォレストスレート",
    "sidebar.settings.theme.prx-warm-parchment": "PRX ウォームパーチメント",
    "sidebar.settings.theme.prx-high-contrast-light": "PRX ハイコントラストライト",
  },
  "ko-KR": {
    "vibeprx.plugins.policyNote":
      "PRX Code는 내장 오프라인 플러그인, claude-plugins-official 및 직접 추가한 소스를 사용합니다. 서드파티 플러그인과 MCP 서버는 로컬에서 사용자 권한으로 실행됩니다.",
    "vibeprx.remote.activatingTitle": "VibePRX 원격 제어가 준비 중입니다",
    "vibeprx.remote.activatingDesc":
      "VibePRX에 로그인되어 있습니다. VibePRX 릴레이 활성화 후 QR 연결을 사용할 수 있으며, 지금은 Telegram 또는 Webhook을 이용할 수 있습니다.",
    "vibeprx.shares.activatingTitle": "VibePRX 공유 관리가 준비 중입니다",
    "vibeprx.shares.activatingDesc":
      "VibePRX에 로그인되어 있습니다. 공유 링크 관리가 VibePRX 서버로 전환 중입니다.",
    "webRemoteControl.botChannel.webhook.title": "Webhook",
    "webRemoteControl.botChannel.webhook.description":
      "사용자 지정 HTTPS Webhook으로 워크스페이스 알림과 응답을 전송합니다.",
    "chat.apiRetryStatus.countdown": "다시 연결 중... {attempt}/{maxRetries} ({seconds}s)",
    "settings.themeMode.prx-obsidian-gold": "PRX 옵시디언 골드",
    "settings.themeMode.prx-midnight-blue": "PRX 미드나잇 블루",
    "settings.themeMode.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "settings.themeMode.prx-forest-slate": "PRX 포레스트 슬레이트",
    "settings.themeMode.prx-warm-parchment": "PRX 웜 파치먼트",
    "settings.themeMode.prx-high-contrast-light": "PRX 고대비 라이트",
    "sidebar.settings.theme.prx-obsidian-gold": "PRX 옵시디언 골드",
    "sidebar.settings.theme.prx-midnight-blue": "PRX 미드나잇 블루",
    "sidebar.settings.theme.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "sidebar.settings.theme.prx-forest-slate": "PRX 포레스트 슬레이트",
    "sidebar.settings.theme.prx-warm-parchment": "PRX 웜 파치먼트",
    "sidebar.settings.theme.prx-high-contrast-light": "PRX 고대비 라이트",
  },
  "ru-RU": {
    "vibeprx.plugins.policyNote":
      "PRX Code использует встроенные офлайн-плагины, claude-plugins-official и добавленные вами источники. Сторонние плагины и MCP-серверы запускаются локально с вашими правами.",
    "vibeprx.remote.activatingTitle": "Удалённое управление VibePRX готовится",
    "vibeprx.remote.activatingDesc":
      "Вы уже вошли в VibePRX. QR-подключение откроется после запуска VibePRX Relay; сейчас доступны Telegram и Webhook.",
    "vibeprx.shares.activatingTitle": "Общие ссылки VibePRX готовятся",
    "vibeprx.shares.activatingDesc":
      "Вы уже вошли в VibePRX. Управление ссылками переносится на сервер VibePRX.",
    "webRemoteControl.botChannel.webhook.title": "Webhook",
    "webRemoteControl.botChannel.webhook.description":
      "Отправка уведомлений и ответов рабочего пространства через HTTPS Webhook.",
    "chat.apiRetryStatus.countdown": "Переподключение... {attempt}/{maxRetries} ({seconds}s)",
    "settings.themeMode.prx-obsidian-gold": "PRX Обсидиан Золото",
    "settings.themeMode.prx-midnight-blue": "PRX Полуночный Синий",
    "settings.themeMode.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "settings.themeMode.prx-forest-slate": "PRX Лесной Сланец",
    "settings.themeMode.prx-warm-parchment": "PRX Тёплый Пергамент",
    "settings.themeMode.prx-high-contrast-light": "PRX Контрастный Светлый",
    "sidebar.settings.theme.prx-obsidian-gold": "PRX Обсидиан Золото",
    "sidebar.settings.theme.prx-midnight-blue": "PRX Полуночный Синий",
    "sidebar.settings.theme.prx-catppuccin-mocha": "PRX Catppuccin Mocha",
    "sidebar.settings.theme.prx-forest-slate": "PRX Лесной Сланец",
    "sidebar.settings.theme.prx-warm-parchment": "PRX Тёплый Пергамент",
    "sidebar.settings.theme.prx-high-contrast-light": "PRX Контрастный Светлый",
  },
};

export const LOCALE_MESSAGES: Record<Locale, Record<string, string>> = {
  "zh-CN": { ...zhCN, ...VIBEPRX_GATEWAY_ERROR_MESSAGES["zh-CN"], ...PRX_EXTRA_MESSAGES["zh-CN"] },
  "en-US": { ...enUS, ...VIBEPRX_GATEWAY_ERROR_MESSAGES["en-US"], ...PRX_EXTRA_MESSAGES["en-US"] },
  "vi-VN": { ...enUS, ...viVN, ...VIBEPRX_GATEWAY_ERROR_MESSAGES["vi-VN"], ...PRX_EXTRA_MESSAGES["vi-VN"] },
  "ja-JP": { ...enUS, ...jaJP, ...VIBEPRX_GATEWAY_ERROR_MESSAGES["ja-JP"], ...PRX_EXTRA_MESSAGES["ja-JP"] },
  "ru-RU": { ...enUS, ...ruRU, ...VIBEPRX_GATEWAY_ERROR_MESSAGES["ru-RU"], ...PRX_EXTRA_MESSAGES["ru-RU"] },
  "ko-KR": { ...enUS, ...koKR, ...VIBEPRX_GATEWAY_ERROR_MESSAGES["ko-KR"], ...PRX_EXTRA_MESSAGES["ko-KR"] },
};
