export interface ResolvedVibePrxGatewayError {
  code: string;
  title: string;
  tip: string;
}

type FormatMessageFn = (
  descriptor: { id: string },
  values?: Record<string, string | number>,
) => string;

export const VIBEPRX_ERROR_CODE_SLUGS: Readonly<Record<string, string>> = {
  upstream_timeout: "upstream_timeout",
  upstream_first_content_timeout: "upstream_first_content_timeout",
  request_timeout: "request_timeout",
  timeout_error: "request_timeout",
  nonstreaming_deadline: "nonstreaming_deadline",
  input_safety_flagged: "input_safety_flagged",
  context_length_exceeded: "context_length_exceeded",
  user_rate_limited: "user_rate_limited",
  plan_burst_limit_exceeded: "burst_5h_limit",
  burst_5h_limit: "burst_5h_limit",
  daily_cap_reached: "daily_limit",
  plan_daily_limit: "daily_limit",
  daily_limit: "daily_limit",
  api_key_daily_cap_reached: "api_key_daily_limit",
  concurrency_limit_reached: "concurrency_limit",
  plan_concurrency_limit: "concurrency_limit",
  concurrency_limit: "concurrency_limit",
  rate_limit_exceeded: "rate_limited",
  rate_limited: "rate_limited",
  model_not_allowed: "model_not_allowed",
  key_model_not_allowed: "key_model_blocked",
  model_not_found: "model_not_found",
  subscription_expired: "plan_expired",
  expired: "plan_expired",
  subscription_required: "plan_required",
  none: "plan_required",
  silent_upstream_turn: "silent_upstream_turn",
  incomplete_upstream_stream: "incomplete_stream",
  upstream_stream_failed: "incomplete_stream",
  upstream_failure: "upstream_failure",
  upstream_connection_error: "upstream_connection_error",
  upstream_credential_rejected: "upstream_credential_rejected",
  upstream_tool_not_declared: "upstream_tool_not_declared",
  upstream_tool_args_malformed: "upstream_tool_args_malformed",
  invalid_structured_output: "invalid_structured_output",
  credit_balance_exhausted: "credit_balance_exhausted",
  no_healthy_upstream_pool: "no_healthy_upstream_pool",
  server_draining: "server_draining",
  queue_timeout: "queue_timeout",
  downstream_backpressure_timeout: "downstream_backpressure_timeout",
  compaction_deadline: "compaction_deadline",
  invalid_compaction_output: "invalid_compaction_output",
  tools_limit_exceeded: "tools_limit_exceeded",
  tool_choice_violation: "tool_choice_violation",
  parallel_tool_calls_violation: "parallel_tool_calls_violation",
  request_too_large: "request_too_large",
  invalid_json: "invalid_json",
  unsupported_parameter: "unsupported_parameter",
  invalid_value: "invalid_value",
  invalid_tool_arguments: "invalid_tool_arguments",
  request_aborted: "request_aborted",
  client_disconnected: "client_disconnected",
  aborterror: "aborterror",
  operator_aborted: "operator_aborted",
  internal_error: "internal_error",
  invalid_api_key: "invalid_api_key",
  missing_api_key: "missing_api_key",
  principal_disabled: "key_disabled",
  disabled: "key_disabled",
  key_revoked: "key_revoked",
  key_expired: "key_expired",
  account_banned: "account_banned",
  principal_banned: "account_banned",
  banned: "account_banned",
};

// Codes specific enough to localize cleanly even when a caller omits provider=vibeprx.
const DISTINCTIVE_VIBEPRX_CODES = new Set([
  "upstream_stream_failed",
  "incomplete_upstream_stream",
  "upstream_first_content_timeout",
  "nonstreaming_deadline",
  "input_safety_flagged",
  "user_rate_limited",
  "plan_burst_limit_exceeded",
  "burst_5h_limit",
  "daily_cap_reached",
  "plan_daily_limit",
  "daily_limit",
  "api_key_daily_cap_reached",
  "plan_concurrency_limit",
  "key_model_not_allowed",
  "silent_upstream_turn",
  "upstream_connection_error",
  "upstream_credential_rejected",
  "upstream_failure",
  "upstream_tool_not_declared",
  "upstream_tool_args_malformed",
  "no_healthy_upstream_pool",
  "server_draining",
  "downstream_backpressure_timeout",
  "compaction_deadline",
  "invalid_compaction_output",
  "tools_limit_exceeded",
  "tool_choice_violation",
  "parallel_tool_calls_violation",
  "operator_aborted",
  "key_revoked",
  "key_expired",
  "principal_banned",
]);

interface ParsedErrorDiagnostics {
  isVibePrx: boolean;
  providerCode: string | null;
  status: number | null;
}

function parseVibePrxDiagnostics(haystack: string): ParsedErrorDiagnostics {
  const providerMatch = haystack.match(/\bprovider=([A-Za-z0-9_.-]{1,64})/i);
  const providerCodeMatch = haystack.match(/\bprovider_code=([A-Za-z0-9_.-]{1,64})/i);
  const statusMatch = haystack.match(/\bstatus=([0-9]{3})\b/i);
  const status = statusMatch?.[1] ? Number(statusMatch[1]) : null;
  return {
    isVibePrx: providerMatch?.[1]?.toLowerCase() === "vibeprx",
    providerCode: providerCodeMatch?.[1]?.trim().toLowerCase() || null,
    status: status !== null && Number.isFinite(status) ? status : null,
  };
}

function resolveSlugText(
  slug: string,
  code: string,
  formatMessage: FormatMessageFn,
  values?: Record<string, string | number>,
): ResolvedVibePrxGatewayError {
  return {
    code,
    title: formatMessage({ id: `vibeprx.err.${slug}.title` }, values),
    tip: formatMessage({ id: `vibeprx.err.${slug}.tip` }, values),
  };
}

export function isRetryableVibePrxGatewayCode(
  error: {
    code?: string;
    message?: string;
    detail?: string;
    underlyingErrorMessage?: string;
    underlyingErrorDetail?: string;
  } | null | undefined,
): boolean {
  if (!error) return false;
  const haystack = [
    error.detail,
    error.message,
    error.underlyingErrorDetail,
    error.underlyingErrorMessage,
  ]
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .join("\n");
  const { isVibePrx, providerCode, status } = parseVibePrxDiagnostics(haystack);
  const candidate = (providerCode || error.code || "").trim().toLowerCase();
  if (candidate && RETRYABLE_GATEWAY_CODES.has(candidate)) {
    return true;
  }
  return isVibePrx && (status === 502 || status === 503 || status === 504 || status === 429);
}

const RETRYABLE_GATEWAY_CODES = new Set([
  "server_draining",
  "no_healthy_upstream_pool",
  "upstream_connection_error",
  "upstream_timeout",
  "upstream_first_content_timeout",
  "upstream_stream_failed",
  "incomplete_upstream_stream",
  "silent_upstream_turn",
  "queue_timeout",
  "nonstreaming_deadline",
  "upstream_failure",
  "rate_limited",
  "user_rate_limited",
  "concurrency_limit_reached",
]);

export function resolveVibePrxGatewayError(
  error: {
    code?: string;
    message?: string;
    detail?: string;
    underlyingErrorMessage?: string;
    underlyingErrorDetail?: string;
  },
  formatMessage: FormatMessageFn,
): ResolvedVibePrxGatewayError | null {
  const haystack = [
    error.detail,
    error.message,
    error.underlyingErrorDetail,
    error.underlyingErrorMessage,
  ]
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .join("\n");
  const { isVibePrx, providerCode, status } = parseVibePrxDiagnostics(haystack);
  const candidateCode = (providerCode || error.code || "").trim().toLowerCase();
  const slug = candidateCode ? VIBEPRX_ERROR_CODE_SLUGS[candidateCode] : undefined;

  if (slug && (isVibePrx || DISTINCTIVE_VIBEPRX_CODES.has(candidateCode))) {
    return resolveSlugText(slug, candidateCode, formatMessage);
  }

  if (!isVibePrx) {
    return null;
  }

  const normalizedMessage = (error.message ?? "").trim().toLowerCase();
  if (
    !providerCode &&
    (normalizedMessage === "request aborted" ||
      normalizedMessage === "aborted" ||
      normalizedMessage.includes("client disconnected"))
  ) {
    return resolveSlugText("request_aborted", "request_aborted", formatMessage);
  }

  if (providerCode) {
    return resolveSlugText("generic", providerCode, formatMessage);
  }

  if (status === 429) {
    return resolveSlugText("status_429", "status_429", formatMessage);
  }
  if (status === 422) {
    return resolveSlugText("status_422", "status_422", formatMessage);
  }
  if (status === 408) {
    return resolveSlugText("status_408", "status_408", formatMessage);
  }
  if (status !== null && status >= 400) {
    return resolveSlugText("status_generic", `status_${status}`, formatMessage, {
      status: String(status),
    });
  }

  return null;
}
