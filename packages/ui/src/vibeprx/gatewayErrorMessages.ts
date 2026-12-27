import type { Locale } from "@zcode/shared";

type GatewayErrorText = readonly [title: string, tip: string];

type LocaleErrorTable = Record<string, GatewayErrorText>;

// Canonical VibePRX gateway error copy aligned 1:1 with postman-proxy
// proxy/core/web/member.js (MEMBER_ERR_MAP) and proxy/core/i18n-locales/*.mjs.
const EN_US: LocaleErrorTable = {
  upstream_timeout: [
    "Response timed out",
    "The server took too long to reply. Please retry your request.",
  ],
  upstream_first_content_timeout: [
    "First-token timeout",
    "No initial content arrived within the timeout window. Please retry.",
  ],
  request_timeout: [
    "Request timed out",
    "Total request duration exceeded the deadline. Retry or split the task.",
  ],
  nonstreaming_deadline: [
    "Non-stream request timed out",
    "This non-streaming call exceeded the response deadline. Enable streaming (SSE) or split the task.",
  ],
  input_safety_flagged: [
    "Blocked by safety filter",
    "The safety filter rejected this input. Retrying usually succeeds.",
  ],
  context_length_exceeded: [
    "Context too long",
    "Prompt exceeds the gateway context ceiling.",
  ],
  user_rate_limited: [
    "Plan RPM limit reached",
    "Wait a minute or upgrade your plan for higher RPM.",
  ],
  burst_5h_limit: [
    "5-hour rolling window full",
    "Older requests roll off within 5 hours. Check the countdown in Overview or upgrade your plan.",
  ],
  daily_limit: [
    "Daily quota reached",
    "Daily quota resets at 00:00 UTC.",
  ],
  api_key_daily_limit: [
    "API key daily limit reached",
    "This sub-key hit its own daily cap. Wait until 00:00 UTC or raise it in the API Key tab.",
  ],
  concurrency_limit: [
    "Concurrency limit reached",
    "Reduce simultaneous calls or upgrade your plan.",
  ],
  rate_limited: [
    "Rate limited",
    "Wait per Retry-After and retry.",
  ],
  model_not_allowed: [
    "Model not in plan",
    "Pick a model included in your plan or upgrade.",
  ],
  key_model_blocked: [
    "Model blocked for this key",
    "This sub-key restricts access to the requested model. Pick another model or edit permissions in the API Key tab.",
  ],
  model_not_found: [
    "Model not found",
    "Check valid model IDs in the Setup tab.",
  ],
  plan_expired: [
    "Plan expired",
    "Renew your plan in the Billing tab.",
  ],
  plan_required: [
    "Subscription required",
    "Claim a trial or purchase a plan in Billing.",
  ],
  silent_upstream_turn: [
    "Empty model response",
    "The model returned an empty turn. Please retry.",
  ],
  incomplete_stream: [
    "Incomplete stream",
    "The response stream dropped early. Retry and the session rebuilds automatically.",
  ],
  upstream_failure: [
    "Temporary gateway error",
    "Temporary upstream error. Please retry.",
  ],
  upstream_connection_error: [
    "Temporary connection error",
    "Connection dropped briefly. Retry shortly.",
  ],
  upstream_credential_rejected: [
    "Service authentication error",
    "The gateway is rotating routes automatically. Retry shortly.",
  ],
  upstream_tool_not_declared: [
    "Invalid tool call",
    "The model called an undeclared tool. Please retry.",
  ],
  upstream_tool_args_malformed: [
    "Malformed tool arguments",
    "Tool call arguments were incomplete or invalid JSON. Please retry.",
  ],
  invalid_structured_output: [
    "Invalid structured JSON",
    "Model output did not match the requested JSON schema. Retry or simplify the schema.",
  ],
  credit_balance_exhausted: [
    "Rotating capacity",
    "Capacity is rotating automatically. Please retry.",
  ],
  no_healthy_upstream_pool: [
    "Service busy",
    "All serving capacity is temporarily busy. Try again in a moment.",
  ],
  server_draining: [
    "Server restarting",
    "The server is restarting briefly. Please retry in a few seconds.",
  ],
  queue_timeout: [
    "Queue timed out",
    "The queue was full for too long. Retry shortly.",
  ],
  downstream_backpressure_timeout: [
    "Slow client connection",
    "Your client stopped reading the response stream for too long.",
  ],
  compaction_deadline: [
    "Compaction timed out",
    "Summarizing conversation context timed out. Retry.",
  ],
  invalid_compaction_output: [
    "Invalid compaction output",
    "Could not produce a valid summary checkpoint. Please retry.",
  ],
  tools_limit_exceeded: [
    "Too many tools declared",
    "Declared tool/MCP count exceeds the gateway limit. Disable unused tools.",
  ],
  tool_choice_violation: [
    "Tool choice mismatch",
    "Model did not honor the forced tool_choice. Please retry.",
  ],
  parallel_tool_calls_violation: [
    "Parallel tool error",
    "Invalid parallel tool call response. Please retry.",
  ],
  request_too_large: [
    "Payload too large",
    "Request body exceeds the maximum allowed size.",
  ],
  invalid_json: [
    "Invalid JSON body",
    "Request body is not valid JSON.",
  ],
  unsupported_parameter: [
    "Unsupported parameter",
    "Client sent an unsupported request parameter.",
  ],
  invalid_value: [
    "Invalid request value",
    "A request field failed validation.",
  ],
  invalid_tool_arguments: [
    "Invalid tool arguments",
    "Tool arguments are malformed or oversized.",
  ],
  request_aborted: [
    "Request cancelled",
    "The connection was closed before completion.",
  ],
  client_disconnected: [
    "Client disconnected",
    "Your client disconnected before completion.",
  ],
  aborterror: [
    "Request interrupted",
    "The request was interrupted (client abort or brief restart). Please retry.",
  ],
  operator_aborted: [
    "Request interrupted",
    "The request was stopped by the gateway operator. Please retry.",
  ],
  internal_error: [
    "Temporary internal error",
    "An unexpected internal error occurred. Please retry.",
  ],
  invalid_api_key: [
    "Invalid API key",
    "Check or rotate your key in the API Key tab.",
  ],
  missing_api_key: [
    "Missing API key",
    "Provide Authorization: Bearer or x-api-key.",
  ],
  key_disabled: [
    "API key disabled",
    "Contact support to re-enable.",
  ],
  key_revoked: [
    "API key revoked",
    "Create a new key in the API Key tab or sign in again.",
  ],
  key_expired: [
    "API key expired",
    "Renew or create a new key in the API Key tab.",
  ],
  account_banned: [
    "Account suspended",
    "Contact support.",
  ],
  generic: [
    "Request failed",
    "A temporary error occurred while processing the request. Please retry.",
  ],
  status_429: [
    "Rate limited",
    "Rate or plan limit reached.",
  ],
  status_422: [
    "Blocked by safety filter",
    "Input content was rejected by the safety filter.",
  ],
  status_408: [
    "Timed out / aborted",
    "The connection timed out or was cancelled.",
  ],
  status_generic: [
    "Request error ({status})",
    "The server could not complete this request (HTTP {status}).",
  ],
};

const VI_VN: LocaleErrorTable = {
  upstream_timeout: [
    "Quá thời gian phản hồi",
    "Máy chủ mất nhiều thời gian hơn bình thường để phản hồi. Vui lòng thử gửi lại.",
  ],
  upstream_first_content_timeout: [
    "Chậm phản hồi đầu tiên",
    "Chưa nhận được nội dung đầu tiên kịp thời hạn. Vui lòng thử gửi lại.",
  ],
  request_timeout: [
    "Yêu cầu quá thời hạn",
    "Yêu cầu chạy lâu hơn thời hạn tối đa. Thử lại hoặc chia nhỏ tác vụ.",
  ],
  nonstreaming_deadline: [
    "Quá hạn chế độ không stream",
    "Tác vụ chạy lâu hơn ngưỡng phản hồi một lần. Vui lòng bật streaming (SSE) hoặc chia nhỏ yêu cầu.",
  ],
  input_safety_flagged: [
    "Bị bộ lọc nội dung chặn",
    "Nội dung đầu vào bị bộ lọc an toàn từ chối (mang tính xác suất, thử lại thường qua).",
  ],
  context_length_exceeded: [
    "Vượt giới hạn ngữ cảnh",
    "Hội thoại vượt giới hạn ký tự. Hãy tóm tắt hoặc rút gọn ngữ cảnh.",
  ],
  user_rate_limited: [
    "Chạm giới hạn RPM của gói",
    "Chờ một phút hoặc nâng cấp gói để có RPM cao hơn.",
  ],
  burst_5h_limit: [
    "Đầy cửa sổ trượt 5 giờ",
    "Các lượt cũ sẽ tự hồi sau tối đa 5 giờ. Xem thanh đếm lùi ở Tổng quan hoặc nâng gói.",
  ],
  daily_limit: [
    "Đạt giới hạn trong ngày",
    "Hạn mức ngày sẽ đặt lại lúc 00:00 UTC.",
  ],
  api_key_daily_limit: [
    "Đạt giới hạn ngày của API key",
    "Key phụ này đã dùng hết trần lượt/ngày riêng. Chờ 00:00 UTC hoặc tăng giới hạn trong tab API Key.",
  ],
  concurrency_limit: [
    "Đầy giới hạn song song",
    "Giảm số yêu cầu chạy cùng lúc hoặc nâng gói.",
  ],
  rate_limited: [
    "Vượt giới hạn tốc độ",
    "Đợi một chút theo thời gian yêu cầu rồi thử lại.",
  ],
  model_not_allowed: [
    "Gói không hỗ trợ model",
    "Chọn model thuộc gói hiện tại hoặc nâng gói.",
  ],
  key_model_blocked: [
    "API key không cho phép model này",
    "Key phụ này bị giới hạn danh sách model. Đổi model hoặc chỉnh quyền trong tab API Key.",
  ],
  model_not_found: [
    "Không tìm thấy model",
    "Kiểm tra mã model hợp lệ trong tab Kết nối.",
  ],
  plan_expired: [
    "Gói cước đã hết hạn",
    "Gia hạn gói trong tab Gói cước để tiếp tục.",
  ],
  plan_required: [
    "Chưa có gói hoạt động",
    "Nhận dùng thử hoặc mua gói trong tab Gói cước.",
  ],
  silent_upstream_turn: [
    "Phản hồi rỗng tạm thời",
    "Mô hình không trả nội dung ở lượt này. Vui lòng thử gửi lại.",
  ],
  incomplete_stream: [
    "Luồng phản hồi bị ngắt",
    "Kết nối phản hồi bị ngắt giữa chừng. Thử gửi lại, hội thoại sẽ tự dựng lại.",
  ],
  upstream_failure: [
    "Lỗi xử lý tạm thời",
    "Hệ thống gặp sự cố tạm thời khi xử lý. Vui lòng thử gửi lại.",
  ],
  upstream_connection_error: [
    "Lỗi kết nối tạm thời",
    "Đứt kết nối tới máy chủ xử lý. Thử gửi lại sau giây lát.",
  ],
  upstream_credential_rejected: [
    "Lỗi xác thực máy chủ",
    "Hệ thống đang tự chuyển tuyến. Vui lòng thử gửi lại sau vài giây.",
  ],
  upstream_tool_not_declared: [
    "Gọi công cụ không hợp lệ",
    "Mô hình gọi một công cụ chưa được khai báo. Vui lòng thử gửi lại.",
  ],
  upstream_tool_args_malformed: [
    "Lỗi tham số công cụ",
    "Dữ liệu tham số công cụ trả về chưa đúng JSON. Vui lòng thử gửi lại.",
  ],
  invalid_structured_output: [
    "JSON đầu ra chưa đúng mẫu",
    "Mô hình trả về dữ liệu chưa khớp schema yêu cầu. Thử gửi lại hoặc đơn giản hóa schema.",
  ],
  credit_balance_exhausted: [
    "Hệ thống đang chuyển nguồn",
    "Nguồn hiện tại tạm đầy, hệ thống sẽ tự chuyển nguồn khác. Vui lòng thử lại.",
  ],
  no_healthy_upstream_pool: [
    "Tạm hết nguồn phục vụ",
    "Toàn bộ nguồn đang bận tạm thời. Vui lòng thử lại sau vài giây.",
  ],
  server_draining: [
    "Hệ thống đang khởi động lại",
    "Máy chủ đang cập nhật nhanh trong vài giây. Vui lòng thử lại ngay.",
  ],
  queue_timeout: [
    "Hàng đợi quá tải",
    "Nhiều yêu cầu đang xếp hàng cùng lúc. Vui lòng thử lại sau giây lát.",
  ],
  downstream_backpressure_timeout: [
    "Kết nối nhận dữ liệu quá chậm",
    "Ứng dụng của bạn ngừng đọc luồng dữ liệu quá lâu.",
  ],
  compaction_deadline: [
    "Nén hội thoại quá hạn",
    "Tác vụ tóm tắt hội thoại vượt thời gian chờ. Thử lại sau.",
  ],
  invalid_compaction_output: [
    "Lỗi tóm tắt hội thoại",
    "Không tạo được bản tóm tắt hợp lệ. Vui lòng thử lại.",
  ],
  tools_limit_exceeded: [
    "Quá nhiều công cụ (tools)",
    "Số lượng công cụ/MCP vượt mức tối đa của hệ thống. Hãy tắt bớt công cụ không dùng.",
  ],
  tool_choice_violation: [
    "Không tuân thủ tool_choice",
    "Mô hình không thực hiện đúng ràng buộc tool_choice. Vui lòng thử lại.",
  ],
  parallel_tool_calls_violation: [
    "Lỗi gọi tool song song",
    "Phản hồi gọi công cụ song song không hợp lệ. Vui lòng thử lại.",
  ],
  request_too_large: [
    "Yêu cầu quá lớn",
    "Dung lượng nội dung gửi lên vượt giới hạn cho phép.",
  ],
  invalid_json: [
    "JSON gửi lên bị lỗi",
    "Nội dung yêu cầu không phải JSON hợp lệ.",
  ],
  unsupported_parameter: [
    "Tham số chưa hỗ trợ",
    "Ứng dụng gửi một tham số mà cổng chưa hỗ trợ.",
  ],
  invalid_value: [
    "Tham số không hợp lệ",
    "Một trường dữ liệu gửi lên không đúng định dạng.",
  ],
  invalid_tool_arguments: [
    "Tham số công cụ bị lỗi",
    "Đối số gửi cho công cụ sai cấu trúc hoặc quá lớn.",
  ],
  request_aborted: [
    "Đã hủy yêu cầu",
    "Kết nối bị đóng trước khi hoàn tất.",
  ],
  client_disconnected: [
    "Đã hủy kết nối",
    "Ứng dụng của bạn đã ngắt kết nối giữa chừng.",
  ],
  aborterror: [
    "Yêu cầu bị ngắt kết nối",
    "Kết nối bị ngắt giữa chừng (client hủy hoặc máy chủ cập nhật). Vui lòng thử lại.",
  ],
  operator_aborted: [
    "Yêu cầu bị ngắt kết nối",
    "Kết nối bị ngắt bởi hệ thống. Vui lòng thử gửi lại.",
  ],
  internal_error: [
    "Lỗi hệ thống tạm thời",
    "Phát sinh sự cố nội bộ khi xử lý. Vui lòng thử lại sau.",
  ],
  invalid_api_key: [
    "API key không hợp lệ",
    "Kiểm tra hoặc tạo lại key trong tab API Key.",
  ],
  missing_api_key: [
    "Thiếu API key",
    "Gửi kèm Authorization: Bearer hoặc x-api-key.",
  ],
  key_disabled: [
    "API key đang bị tắt",
    "Liên hệ quản trị viên để kích hoạt lại.",
  ],
  key_revoked: [
    "API key đã bị thu hồi",
    "Tạo key mới trong tab API Key hoặc đăng nhập lại.",
  ],
  key_expired: [
    "API key đã hết hạn",
    "Gia hạn hoặc tạo key mới trong tab API Key.",
  ],
  account_banned: [
    "Tài khoản bị khóa",
    "Liên hệ bộ phận hỗ trợ.",
  ],
  generic: [
    "Lỗi xử lý yêu cầu",
    "Đã xảy ra sự cố tạm thời khi xử lý yêu cầu. Vui lòng thử gửi lại.",
  ],
  status_429: [
    "Vượt giới hạn tốc độ",
    "Bạn đang gửi quá nhanh hoặc chạm hạn mức gói.",
  ],
  status_422: [
    "Bị bộ lọc nội dung chặn",
    "Nội dung đầu vào bị bộ lọc an toàn từ chối.",
  ],
  status_408: [
    "Hết thời gian / đã hủy",
    "Kết nối bị hủy hoặc hết thời gian chờ.",
  ],
  status_generic: [
    "Lỗi xử lý ({status})",
    "Máy chủ không hoàn tất được yêu cầu (HTTP {status}).",
  ],
};

const ZH_CN: LocaleErrorTable = {
  upstream_timeout: ["响应超时", "服务器响应耗时过长，请重新发起请求。"],
  upstream_first_content_timeout: ["首 Token 超时", "在超时窗口内未收到首批响应内容，请重试。"],
  request_timeout: ["请求超时", "请求总耗时超过上限，请重试或拆分任务。"],
  nonstreaming_deadline: ["非流式请求超时", "本次非流式调用超过响应时限，请启用流式输出（SSE）或拆分任务。"],
  input_safety_flagged: ["被安全过滤器拦截", "该输入被安全过滤器拒绝，通常重试即可通过。"],
  context_length_exceeded: ["上下文过长", "提示词超出网关上下文长度上限。"],
  user_rate_limited: ["达到套餐 RPM 上限", "请等待一分钟或升级套餐以获取更高 RPM。"],
  burst_5h_limit: ["5 小时滚动窗口已满", "较早的请求将在 5 小时内自动滚动释放。可在“概览”查看倒计时或升级套餐。"],
  daily_limit: ["已达每日额度上限", "每日额度将于每日 00:00 UTC 重置。"],
  api_key_daily_limit: ["已达此 API Key 每日上限", "该子密钥已达到其独立每日上限。请等待 00:00 UTC 或在 API Key 标签页调整。"],
  concurrency_limit: ["达到并发上限", "请减少同时发起的请求数或升级套餐。"],
  rate_limited: ["触发速率限制", "请按 Retry-After 提示等待后重试。"],
  model_not_allowed: ["当前套餐不包含该模型", "请选择当前套餐支持的模型，或升级套餐。"],
  key_model_blocked: ["此 API Key 无权使用该模型", "该子密钥限制了可调用的模型列表，请切换模型或在 API Key 标签页调整权限。"],
  model_not_found: ["未找到模型", "请在“接入配置”标签页查看可用的模型 ID。"],
  plan_expired: ["套餐已过期", "请在“套餐与计费”标签页续费以继续使用。"],
  plan_required: ["需要有效订阅", "请在“套餐与计费”中领取免费试用或购买套餐。"],
  silent_upstream_turn: ["模型返回空响应", "模型本轮未返回内容，请重试。"],
  incomplete_stream: ["流式响应中断", "响应流提前断开，重试后系统将自动重建会话。"],
  upstream_failure: ["网关临时错误", "上游服务出现临时错误，请重试。"],
  upstream_connection_error: ["临时连接错误", "连接短暂中断，请稍后重试。"],
  upstream_credential_rejected: ["服务认证错误", "网关正在自动切换路由，请稍后重试。"],
  upstream_tool_not_declared: ["无效的工具调用", "模型调用了未声明的工具，请重试。"],
  upstream_tool_args_malformed: ["工具参数格式错误", "工具调用参数不完整或不是合法 JSON，请重试。"],
  invalid_structured_output: ["结构化 JSON 无效", "模型输出未符合指定的 JSON Schema，请重试或简化 Schema。"],
  credit_balance_exhausted: ["正在切换容量节点", "当前节点容量已满，系统正在自动切换，请重试。"],
  no_healthy_upstream_pool: ["服务繁忙", "当前所有服务节点暂时繁忙，请稍后重试。"],
  server_draining: ["服务正在重启", "服务器正在短暂重启更新，请几秒后重试。"],
  queue_timeout: ["排队超时", "请求排队等待时间过长，请稍后重试。"],
  downstream_backpressure_timeout: ["客户端读取过慢", "你的客户端停止读取响应流的时间过长。"],
  compaction_deadline: ["上下文压缩超时", "对话上下文摘要超时，请重试。"],
  invalid_compaction_output: ["上下文压缩输出无效", "未能生成有效的摘要检查点，请重试。"],
  tools_limit_exceeded: ["声明的工具数量过多", "声明的工具/MCP 数量超出网关上限，请禁用未使用的工具。"],
  tool_choice_violation: ["未遵循 tool_choice 约束", "模型未执行强制指定的 tool_choice，请重试。"],
  parallel_tool_calls_violation: ["并行工具调用错误", "并行工具调用响应无效，请重试。"],
  request_too_large: ["请求体过大", "请求体大小超出允许上限。"],
  invalid_json: ["无效的 JSON 请求体", "请求体不是合法的 JSON。"],
  unsupported_parameter: ["不支持的参数", "客户端传入了网关不支持的请求参数。"],
  invalid_value: ["参数值无效", "请求中存在未通过校验的字段。"],
  invalid_tool_arguments: ["工具参数无效", "工具参数格式错误或超出大小限制。"],
  request_aborted: ["请求已取消", "连接在完成前已关闭。"],
  client_disconnected: ["客户端已断开连接", "你的客户端在完成前断开了连接。"],
  aborterror: ["请求被中断", "请求中途中断（客户端取消或服务短暂重启），请重试。"],
  operator_aborted: ["请求被中断", "请求已被网关中止，请重试。"],
  internal_error: ["内部临时错误", "发生意外的内部错误，请重试。"],
  invalid_api_key: ["无效的 API Key", "请在“API Key”标签页检查或轮换你的密钥。"],
  missing_api_key: ["缺少 API Key", "请提供 Authorization: Bearer 或 x-api-key 请求头。"],
  key_disabled: ["API Key 已禁用", "请联系支持以重新启用。"],
  key_revoked: ["API Key 已吊销", "请在“API Key”标签页创建新密钥或重新登录。"],
  key_expired: ["API Key 已过期", "请在“API Key”标签页续期或创建新密钥。"],
  account_banned: ["账户已封禁", "请联系支持。"],
  generic: ["请求失败", "处理请求时发生临时错误，请重试。"],
  status_429: ["触发速率限制", "已触发速率或套餐限额。"],
  status_422: ["被安全过滤器拦截", "输入内容被安全过滤器拒绝。"],
  status_408: ["超时或已中止", "连接已超时或被取消。"],
  status_generic: ["请求错误（{status}）", "服务器未能完成该请求（HTTP {status}）。"],
};

const JA_JP: LocaleErrorTable = {
  upstream_timeout: ["応答がタイムアウトしました", "サーバーからの応答に時間がかかりすぎています。リクエストを再送信してください。"],
  upstream_first_content_timeout: ["初回トークンタイムアウト", "制限時間内に最初の応答が届きませんでした。再度お試しください。"],
  request_timeout: ["リクエストがタイムアウトしました", "リクエスト全体の処理時間が上限を超えました。再試行するかタスクを分割してください。"],
  nonstreaming_deadline: ["非ストリーミングリクエストがタイムアウトしました", "非ストリーミング呼び出しが応答期限を超えました。ストリーミング (SSE) を有効にするかタスクを分割してください。"],
  input_safety_flagged: ["セーフティフィルターによりブロック", "セーフティフィルターがこの入力を拒否しました。再試行すると通ることがあります。"],
  context_length_exceeded: ["コンテキストが長すぎます", "プロンプトがゲートウェイのコンテキスト上限を超えています。"],
  user_rate_limited: ["プランの RPM 上限に到達", "1分ほどお待ちいただくか、より高い RPM のプランへアップグレードしてください。"],
  burst_5h_limit: ["5時間ローリング枠が上限に到達", "古いリクエストは最大 5 時間で枠から外れます。概要画面でカウントダウンを確認するか、プランをアップグレードしてください。"],
  daily_limit: ["日次クォータに到達", "日次クォータは 00:00 UTC にリセットされます。"],
  api_key_daily_limit: ["API キーの日次上限に到達", "このサブキーの日次上限に達しました。00:00 UTC まで待つか、API キータブで上限を変更してください。"],
  concurrency_limit: ["同時接続数の上限に到達", "同時呼び出し数を減らすか、プランをアップグレードしてください。"],
  rate_limited: ["レート制限中", "Retry-After の指定時間だけ待ってから再試行してください。"],
  model_not_allowed: ["プラン対象外のモデル", "現在のプランに含まれるモデルを選ぶか、アップグレードしてください。"],
  key_model_blocked: ["このキーでは利用不可のモデル", "このサブキーは要求されたモデルを制限しています。モデルを変更するか、API キータブで権限を調整してください。"],
  model_not_found: ["モデルが見つかりません", "「接続設定」タブで有効なモデル ID をご確認ください。"],
  plan_expired: ["プラン期限切れ", "「プラン・決済」タブでプランを更新してください。"],
  plan_required: ["有効なプランが必要です", "「プラン・決済」でトライアルを受け取るか、プランをご購入ください。"],
  silent_upstream_turn: ["モデルからの空応答", "モデルがこのターンで空の応答を返しました。再度お試しください。"],
  incomplete_stream: ["ストリームが途中で中断", "応答ストリームが途中で切断されました。再試行するとセッションは自動で再構築されます。"],
  upstream_failure: ["一時的なゲートウェイエラー", "アップストリームで一時的なエラーが発生しました。再度お試しください。"],
  upstream_connection_error: ["一時的な接続エラー", "接続が一時的に切断されました。少し待ってから再試行してください。"],
  upstream_credential_rejected: ["サービス認証エラー", "ゲートウェイが自動でルートを切り替えています。まもなく再試行してください。"],
  upstream_tool_not_declared: ["無効なツール呼び出し", "モデルが未定義のツールを呼び出しました。再度お試しください。"],
  upstream_tool_args_malformed: ["不正なツール引数", "ツール呼び出しの引数が不完全または不正な JSON でした。再度お試しください。"],
  invalid_structured_output: ["不正な構造化 JSON", "モデルの出力が指定された JSON スキーマに一致しませんでした。再試行するかスキーマを簡略化してください。"],
  credit_balance_exhausted: ["キャパシティを切り替え中", "キャパシティを自動的に切り替えています。再度お試しください。"],
  no_healthy_upstream_pool: ["サービスが混雑中", "処理リソースが一時的に満杯です。少し経ってから再度お試しください。"],
  server_draining: ["サーバー再起動中", "サーバーが短時間の再起動を行っています。数秒後に再度お試しください。"],
  queue_timeout: ["待機キューがタイムアウト", "待機キューの混雑が続いています。少し経ってから再試行してください。"],
  downstream_backpressure_timeout: ["クライアント接続が低速", "クライアントが応答ストリームの読み取りを長時間停止しました。"],
  compaction_deadline: ["コンパクションがタイムアウト", "会話コンテキストの要約がタイムアウトしました。再試行してください。"],
  invalid_compaction_output: ["無効なコンパクション出力", "有効な要約チェックポイントを生成できませんでした。再度お試しください。"],
  tools_limit_exceeded: ["定義されたツールが多すぎます", "定義されたツール / MCP の数がゲートウェイの上限を超えています。不要なツールを無効化してください。"],
  tool_choice_violation: ["tool_choice 不一致", "モデルが指定された tool_choice に従いませんでした。再度お試しください。"],
  parallel_tool_calls_violation: ["並列ツールエラー", "並列ツール呼び出しの応答が不正でした。再度お試しください。"],
  request_too_large: ["ペイロードが大きすぎます", "リクエスト本文が許容される最大サイズを超えています。"],
  invalid_json: ["不正な JSON 本文", "リクエスト本文が有効な JSON ではありません。"],
  unsupported_parameter: ["未対応のパラメーター", "クライアントが未対応のリクエストパラメーターを送信しました。"],
  invalid_value: ["不正なリクエスト値", "リクエストフィールドの検証に失敗しました。"],
  invalid_tool_arguments: ["不正なツール引数", "ツール引数の形式が不正か、サイズが大きすぎます。"],
  request_aborted: ["リクエストがキャンセルされました", "処理完了前に接続が閉じられました。"],
  client_disconnected: ["クライアントが切断しました", "処理完了前にクライアントが接続を切断しました。"],
  aborterror: ["リクエストが中断されました", "リクエストが中断されました（クライアント側の中断または短時間の再起動）。再度お試しください。"],
  operator_aborted: ["リクエストが中断されました", "ゲートウェイによってリクエストが中断されました。再度お試しください。"],
  internal_error: ["一時的な内部エラー", "予期せぬ内部エラーが発生しました。再度お試しください。"],
  invalid_api_key: ["無効な API キー", "「API キー」タブでキーを確認またはローテーションしてください。"],
  missing_api_key: ["API キーがありません", "Authorization: Bearer または x-api-key を指定してください。"],
  key_disabled: ["API キーが無効化されています", "再度有効化するにはサポートへお問い合わせください。"],
  key_revoked: ["API キーが失効しています", "API キータブで新しいキーを作成するか、再ログインしてください。"],
  key_expired: ["API キーの有効期限切れ", "API キータブで更新するか、新しいキーを作成してください。"],
  account_banned: ["アカウントが停止されています", "サポートへお問い合わせください。"],
  generic: ["リクエストに失敗しました", "リクエストの処理中に一時的なエラーが発生しました。再度お試しください。"],
  status_429: ["レート制限中", "レート制限またはプラン上限に達しました。"],
  status_422: ["セーフティフィルターによりブロック", "入力内容がセーフティフィルターに拒否されました。"],
  status_408: ["タイムアウト / 中断", "接続がタイムアウトしたか、キャンセルされました。"],
  status_generic: ["リクエストエラー ({status})", "サーバーがこのリクエストを完了できませんでした (HTTP {status})。"],
};

const KO_KR: LocaleErrorTable = {
  upstream_timeout: ["응답 시간 초과", "서버 응답이 너무 지연되었습니다. 요청을 다시 시도해 주세요."],
  upstream_first_content_timeout: ["첫 토큰 시간 초과", "제한 시간 내에 첫 응답이 도착하지 않았습니다. 다시 시도해 주세요."],
  request_timeout: ["요청 시간 초과", "전체 요청 시간이 제한을 초과했습니다. 다시 시도하거나 작업을 나누어 주세요."],
  nonstreaming_deadline: ["비스트림 요청 시간 초과", "비스트리밍 호출이 응답 제한 시간을 초과했습니다. 스트리밍(SSE)을 켜거나 작업을 나누어 주세요."],
  input_safety_flagged: ["안전 필터에 의해 차단됨", "안전 필터가 입력을 거부했습니다. 다시 시도하면 대부분 정상 처리됩니다."],
  context_length_exceeded: ["컨텍스트 길이 초과", "프롬프트가 게이트웨이 최대 컨텍스트 한도를 초과했습니다."],
  user_rate_limited: ["요금제 RPM 한도 도달", "1분 후 다시 시도하거나 요금제를 업그레이드해 더 높은 RPM을 사용하세요."],
  burst_5h_limit: ["5시간 롤링 윈도우 한도 도달", "이전 요청은 최대 5시간 내 순차 초기화됩니다. 개요 탭에서 카운트다운을 확인하거나 요금제를 업그레이드하세요."],
  daily_limit: ["일일 한도 도달", "일일 한도는 매일 00:00 UTC에 초기화됩니다."],
  api_key_daily_limit: ["API 키 일일 한도 도달", "이 보조 키의 일일 한도를 모두 사용했습니다. 00:00 UTC까지 기다리거나 API 키 탭에서 한도를 조정하세요."],
  concurrency_limit: ["동시 요청 한도 도달", "동시 호출 수를 줄이거나 요금제를 업그레이드하세요."],
  rate_limited: ["속도 제한 초과", "Retry-After 안내에 따라 잠시 대기한 후 다시 시도해 주세요."],
  model_not_allowed: ["요금제 미포함 모델", "현재 요금제에 포함된 모델을 선택하거나 업그레이드하세요."],
  key_model_blocked: ["이 키에서 차단된 모델", "이 보조 키는 요청한 모델 사용을 제한합니다. 모델을 변경하거나 API 키 탭에서 권한을 수정하세요."],
  model_not_found: ["모델을 찾을 수 없음", "연동 설정 탭에서 유효한 모델 ID를 확인하세요."],
  plan_expired: ["요금제 만료됨", "결제 탭에서 요금제를 갱신하세요."],
  plan_required: ["구독 필요", "결제 탭에서 무료 체험을 신청하거나 요금제를 구매하세요."],
  silent_upstream_turn: ["빈 모델 응답", "모델이 빈 응답을 반환했습니다. 다시 시도해 주세요."],
  incomplete_stream: ["불완전한 스트림", "응답 스트림이 도중에 끊겼습니다. 다시 시도하면 세션이 자동으로 복구됩니다."],
  upstream_failure: ["임시 게이트웨이 오류", "일시적인 업스트림 오류가 발생했습니다. 다시 시도해 주세요."],
  upstream_connection_error: ["임시 연결 오류", "연결이 잠시 끊어졌습니다. 잠시 후 다시 시도해 주세요."],
  upstream_credential_rejected: ["서비스 인증 오류", "게이트웨이가 경로를 자동으로 전환 중입니다. 잠시 후 다시 시도해 주세요."],
  upstream_tool_not_declared: ["잘못된 도구 호출", "모델이 선언되지 않은 도구를 호출했습니다. 다시 시도해 주세요."],
  upstream_tool_args_malformed: ["잘못된 도구 인자 형식", "도구 호출 인자가 불완전하거나 올바른 JSON이 아닙니다. 다시 시도해 주세요."],
  invalid_structured_output: ["잘못된 구조화 JSON", "모델 출력이 요청한 JSON 스키마와 일치하지 않습니다. 다시 시도하거나 스키마를 단순화해 주세요."],
  credit_balance_exhausted: ["용량 전환 중", "가용 용량을 자동으로 전환하고 있습니다. 다시 시도해 주세요."],
  no_healthy_upstream_pool: ["서비스 혼잡", "모든 처리 용량이 일시적으로 사용 중입니다. 잠시 후 다시 시도해 주세요."],
  server_draining: ["서버 재시작 중", "서버가 잠시 재시작 중입니다. 몇 초 후 다시 시도해 주세요."],
  queue_timeout: ["대기열 시간 초과", "대기열이 장시간 포화 상태였습니다. 잠시 후 다시 시도해 주세요."],
  downstream_backpressure_timeout: ["느린 클라이언트 연결", "클라이언트가 응답 스트림을 너무 오랫동안 읽지 않았습니다."],
  compaction_deadline: ["컴팩션 시간 초과", "대화 컨텍스트 요약이 시간 초과되었습니다. 다시 시도해 주세요."],
  invalid_compaction_output: ["잘못된 컴팩션 출력", "올바른 요약 체크포인트를 생성하지 못했습니다. 다시 시도해 주세요."],
  tools_limit_exceeded: ["선언된 도구 수 초과", "선언된 도구/MCP 개수가 게이트웨이 한도를 초과했습니다. 사용하지 않는 도구를 비활성화해 주세요."],
  tool_choice_violation: ["tool_choice 불일치", "모델이 지정된 tool_choice 제약을 따르지 않았습니다. 다시 시도해 주세요."],
  parallel_tool_calls_violation: ["병렬 도구 호출 오류", "병렬 도구 호출 응답이 올바르지 않습니다. 다시 시도해 주세요."],
  request_too_large: ["요청 본문 크기 초과", "요청 본문이 최대 허용 크기를 초과했습니다."],
  invalid_json: ["잘못된 JSON 본문", "요청 본문이 올바른 JSON 형식이 아닙니다."],
  unsupported_parameter: ["지원하지 않는 매개변수", "클라이언트가 지원하지 않는 요청 매개변수를 전송했습니다."],
  invalid_value: ["잘못된 요청 값", "요청 필드가 유효성 검사를 통과하지 못했습니다."],
  invalid_tool_arguments: ["잘못된 도구 인자", "도구 인자 형식이 잘못되었거나 크기가 너무 큽니다."],
  request_aborted: ["요청 취소됨", "요청이 완료되기 전에 연결이 종료되었습니다."],
  client_disconnected: ["클라이언트 연결 해제됨", "완료 전에 클라이언트 연결이 끊어졌습니다."],
  aborterror: ["요청 중단됨", "요청이 중단되었습니다(클라이언트 취소 또는 일시 재시작). 다시 시도해 주세요."],
  operator_aborted: ["요청 중단됨", "게이트웨이에 의해 요청이 중단되었습니다. 다시 시도해 주세요."],
  internal_error: ["임시 내부 오류", "예기치 않은 내부 오류가 발생했습니다. 다시 시도해 주세요."],
  invalid_api_key: ["유효하지 않은 API 키", "API 키 탭에서 키를 확인하거나 재발급하세요."],
  missing_api_key: ["API 키 누락", "Authorization: Bearer 또는 x-api-key 헤더를 포함해 주세요."],
  key_disabled: ["API 키 비활성화됨", "다시 활성화하려면 지원팀에 문의해 주세요."],
  key_revoked: ["API 키 폐기됨", "API 키 탭에서 새 키를 만들거나 다시 로그인해 주세요."],
  key_expired: ["API 키 만료됨", "API 키 탭에서 갱신하거나 새 키를 생성해 주세요."],
  account_banned: ["계정 정지됨", "지원팀에 문의해 주세요."],
  generic: ["요청 실패", "요청 처리 중 일시적인 오류가 발생했습니다. 다시 시도해 주세요."],
  status_429: ["속도 제한 초과", "속도 또는 요금제 한도에 도달했습니다."],
  status_422: ["안전 필터에 의해 차단됨", "입력 콘텐츠가 안전 필터에 의해 거부되었습니다."],
  status_408: ["시간 초과 / 중단됨", "연결 시간이 초과되었거나 취소되었습니다."],
  status_generic: ["요청 오류 ({status})", "서버가 요청을 완료하지 못했습니다 (HTTP {status})."],
};

const RU_RU: LocaleErrorTable = {
  upstream_timeout: ["Истекло время ожидания ответа", "Сервер отвечал слишком долго. Повторите запрос."],
  upstream_first_content_timeout: ["Тайм-аут первого токена", "Первый фрагмент ответа не поступил вовремя. Повторите запрос."],
  request_timeout: ["Тайм-аут запроса", "Общее время выполнения превысило лимит. Повторите попытку или разбейте задачу."],
  nonstreaming_deadline: ["Тайм-аут запроса без стриминга", "Запрос без потоковой передачи превысил лимит времени. Включите стриминг (SSE) или разбейте задачу."],
  input_safety_flagged: ["Заблокировано фильтром безопасности", "Фильтр безопасности отклонил этот ввод. Повторная отправка обычно проходит."],
  context_length_exceeded: ["Слишком длинный контекст", "Промпт превышает лимит контекста шлюза."],
  user_rate_limited: ["Достигнут лимит RPM тарифа", "Подождите минуту или повысьте тариф для увеличения RPM."],
  burst_5h_limit: ["5-часовое окно заполнено", "Старые запросы списываются из окна в течение 5 часов. Следите за таймером в разделе «Обзор» или повысьте тариф."],
  daily_limit: ["Исчерпан суточный лимит", "Суточный лимит сбрасывается в 00:00 UTC."],
  api_key_daily_limit: ["Исчерпан суточный лимит ключа", "Этот дополнительный ключ достиг своего суточного лимита. Подождите 00:00 UTC или увеличьте его на вкладке «API-ключ»."],
  concurrency_limit: ["Достигнут лимит параллельных запросов", "Уменьшите число одновременных запросов или повысьте тариф."],
  rate_limited: ["Превышена частота запросов", "Подождите время из Retry-After и повторите."],
  model_not_allowed: ["Модель не входит в тариф", "Выберите модель из вашего тарифа или повысьте его."],
  key_model_blocked: ["Модель недоступна для этого ключа", "Этот дополнительный ключ ограничивает доступ к запрошенной модели. Выберите другую модель или измените права на вкладке «API-ключ»."],
  model_not_found: ["Модель не найдена", "Проверьте допустимые ID моделей на вкладке «Настройка»."],
  plan_expired: ["Срок тарифа истёк", "Продлите тариф на вкладке «Тарифы и оплата»."],
  plan_required: ["Требуется подписка", "Активируйте бесплатный тест или купите тариф в разделе «Тарифы и оплата»."],
  silent_upstream_turn: ["Пустой ответ модели", "Модель вернула пустой ответ. Повторите запрос."],
  incomplete_stream: ["Поток прерван", "Поток ответа оборвался раньше времени. Повторите запрос — сессия восстановится автоматически."],
  upstream_failure: ["Временная ошибка шлюза", "Временная ошибка upstream. Повторите запрос."],
  upstream_connection_error: ["Временная ошибка соединения", "Соединение ненадолго прервалось. Повторите через мгновение."],
  upstream_credential_rejected: ["Ошибка авторизации сервиса", "Шлюз автоматически переключает маршрут. Повторите через несколько секунд."],
  upstream_tool_not_declared: ["Некорректный вызов инструмента", "Модель вызвала необъявленный инструмент. Повторите запрос."],
  upstream_tool_args_malformed: ["Повреждённые аргументы инструмента", "Аргументы инструмента оказались неполными или содержат невалидный JSON. Повторите запрос."],
  invalid_structured_output: ["Невалидный структурированный JSON", "Ответ модели не соответствует запрошенной JSON-схеме. Повторите запрос или упростите схему."],
  credit_balance_exhausted: ["Переключение мощностей", "Ресурсы переключаются автоматически. Повторите запрос."],
  no_healthy_upstream_pool: ["Сервис перегружен", "Все вычислительные мощности временно заняты. Повторите через минуту."],
  server_draining: ["Перезапуск сервера", "Сервер ненадолго перезапускается. Повторите через несколько секунд."],
  queue_timeout: ["Истекло время в очереди", "Очередь была заполнена слишком долго. Повторите чуть позже."],
  downstream_backpressure_timeout: ["Медленное соединение клиента", "Ваш клиент слишком долго не читал поток ответа."],
  compaction_deadline: ["Тайм-аут сжатия контекста", "Суммирование контекста диалога не уложилось во время. Повторите запрос."],
  invalid_compaction_output: ["Ошибка сжатия контекста", "Не удалось сформировать корректную контрольную сводку. Повторите запрос."],
  tools_limit_exceeded: ["Объявлено слишком много инструментов", "Количество инструментов/MCP превышает лимит шлюза. Отключите неиспользуемые."],
  tool_choice_violation: ["Несоблюдение tool_choice", "Модель не выполнила принудительный tool_choice. Повторите запрос."],
  parallel_tool_calls_violation: ["Ошибка параллельных инструментов", "Получен некорректный ответ при параллельном вызове инструментов. Повторите запрос."],
  request_too_large: ["Слишком большой запрос", "Тело запроса превышает максимально допустимый размер."],
  invalid_json: ["Невалидный JSON в запросе", "Тело запроса не является корректным JSON."],
  unsupported_parameter: ["Неподдерживаемый параметр", "Клиент передал неподдерживаемый параметр запроса."],
  invalid_value: ["Некорректное значение параметра", "Одно из полей запроса не прошло проверку."],
  invalid_tool_arguments: ["Некорректные аргументы инструмента", "Аргументы инструмента повреждены или слишком велики."],
  request_aborted: ["Запрос отменён", "Соединение закрыто до завершения запроса."],
  client_disconnected: ["Клиент отключился", "Ваш клиент разорвал соединение до завершения."],
  aborterror: ["Запрос прерван", "Запрос был прерван (отмена клиентом или короткий перезапуск). Повторите попытку."],
  operator_aborted: ["Запрос прерван", "Запрос был прерван шлюзом. Повторите попытку."],
  internal_error: ["Временная внутренняя ошибка", "Произошла непредвиденная внутренняя ошибка. Повторите запрос."],
  invalid_api_key: ["Недействительный API-ключ", "Проверьте или перевыпустите ключ на вкладке «API-ключ»."],
  missing_api_key: ["Отсутствует API-ключ", "Передайте заголовок Authorization: Bearer или x-api-key."],
  key_disabled: ["API-ключ отключён", "Обратитесь в поддержку для повторного включения."],
  key_revoked: ["API-ключ отозван", "Создайте новый ключ на вкладке «API-ключ» или войдите снова."],
  key_expired: ["Срок действия API-ключа истёк", "Продлите или создайте новый ключ на вкладке «API-ключ»."],
  account_banned: ["Аккаунт приостановлен", "Обратитесь в поддержку."],
  generic: ["Ошибка запроса", "При обработке запроса произошла временная ошибка. Повторите попытку."],
  status_429: ["Превышена частота запросов", "Достигнут лимит частоты или тарифа."],
  status_422: ["Заблокировано фильтром безопасности", "Входные данные отклонены фильтром безопасности."],
  status_408: ["Тайм-аут / отмена", "Время ожидания соединения истекло или запрос был отменён."],
  status_generic: ["Ошибка запроса ({status})", "Сервер не смог выполнить запрос (HTTP {status})."],
};

function expand(table: LocaleErrorTable): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [slug, [title, tip]] of Object.entries(table)) {
    out[`vibeprx.err.${slug}.title`] = title;
    out[`vibeprx.err.${slug}.tip`] = tip;
  }
  return out;
}

export const VIBEPRX_GATEWAY_ERROR_MESSAGES: Record<Locale, Record<string, string>> = {
  "en-US": expand(EN_US),
  "vi-VN": expand(VI_VN),
  "zh-CN": expand(ZH_CN),
  "ja-JP": expand(JA_JP),
  "ko-KR": expand(KO_KR),
  "ru-RU": expand(RU_RU),
};
