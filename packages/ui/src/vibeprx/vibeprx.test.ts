import { describe, expect, it } from "vitest";
import { isSafeHttpsUrl, isVibePrxUrl, PRX_CODE_CLIENT_HEADER_VALUE } from "./deviceAuth.js";
import { VIBEPRX_GATEWAY_ERROR_MESSAGES } from "./gatewayErrorMessages.js";
import { resolveVibePrxGatewayError, VIBEPRX_ERROR_CODE_SLUGS } from "./gatewayErrors.js";
import {
  computeAccountInitials,
  computeQuotaWarning,
  formatQuotaUnits,
  formatResetShort,
  ratioPercent,
} from "./useVibePrxAccount.js";

function makeFormatter(dict: Record<string, string>) {
  return ({ id }: { id: string }, values?: Record<string, string | number>) => {
    const template = dict[id] ?? id;
    if (!values) return template;
    return template.replace(/\{([A-Za-z0-9_]+)\}/g, (_, k) => String(values[k] ?? `{${k}}`));
  };
}

describe("vibeprx helpers", () => {
  it("scopes VibePRX hosts strictly", () => {
    expect(isVibePrxUrl("https://api.vibeprx.com/v1")).toBe(true);
    expect(isVibePrxUrl("https://vibeprx.com")).toBe(true);
    expect(isVibePrxUrl("https://app.vibeprx.com/device")).toBe(true);
    expect(isVibePrxUrl("https://evil-vibeprx.com/v1")).toBe(false);
    expect(isVibePrxUrl("https://api.openai.com/v1")).toBe(false);
    expect(isVibePrxUrl("not-a-url")).toBe(false);
    expect(isSafeHttpsUrl("https://app.vibeprx.com/billing")).toBe(true);
    expect(isSafeHttpsUrl("http://app.vibeprx.com/billing")).toBe(false);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(PRX_CODE_CLIENT_HEADER_VALUE).toMatch(/^prx-code\/\d+\.\d+\.\d+$/);
  });

  it("formats initials, quota units, percentages, and resets", () => {
    expect(computeAccountInitials("An Hoàng (2K)")).toBe("AH");
    expect(computeAccountInitials("Alice")).toBe("AL");
    expect(computeAccountInitials("")).toBe("P");
    expect(formatQuotaUnits(0)).toBe("0");
    expect(formatQuotaUnits(12)).toBe("12");
    expect(formatQuotaUnits(12.36)).toBe("12.4");
    expect(ratioPercent(25, 100)).toBe(25);
    expect(ratioPercent(150, 100)).toBe(100);
    expect(ratioPercent(10, null)).toBe(0);
    expect(formatResetShort(0)).toBe("");
    expect(formatResetShort(90)).toBe("2m");
    expect(formatResetShort(3720)).toBe("1h2m");
  });

  it("raises proactive quota warnings only on capped accounts", () => {
    const base = {
      principal: "u1",
      accountLabel: "User",
      unlimited: false,
      subscription: null,
      limits: {
        rpm: 40,
        concurrency: 5,
        burst5hUsed: 10,
        burst5hCap: 100,
        burst5hResetSec: 600,
        dailyUsed: 20,
        dailyCap: 200,
        dailyResetSec: 3600,
      },
    };
    expect(computeQuotaWarning(null)).toBe(null);
    expect(computeQuotaWarning(base)).toBe(null);
    expect(computeQuotaWarning({ ...base, limits: { ...base.limits, burst5hUsed: 86 } })).toBe(
      "near_5h",
    );
    expect(computeQuotaWarning({ ...base, limits: { ...base.limits, burst5hUsed: 100 } })).toBe(
      "full_5h",
    );
    expect(computeQuotaWarning({ ...base, limits: { ...base.limits, dailyUsed: 180 } })).toBe(
      "near_daily",
    );
    expect(computeQuotaWarning({ ...base, limits: { ...base.limits, dailyUsed: 200 } })).toBe(
      "full_daily",
    );
    expect(
      computeQuotaWarning({ ...base, unlimited: true, limits: { ...base.limits, burst5hUsed: 999 } }),
    ).toBe(null);
  });

  it("localizes VibePRX gateway errors identically across all 6 locales", () => {
    const locales = ["en-US", "vi-VN", "zh-CN", "ja-JP", "ko-KR", "ru-RU"] as const;
    const expectedKeys = Object.keys(VIBEPRX_GATEWAY_ERROR_MESSAGES["en-US"]).sort();
    for (const locale of locales) {
      const dict = VIBEPRX_GATEWAY_ERROR_MESSAGES[locale];
      expect(Object.keys(dict).sort()).toEqual(expectedKeys);
      for (const [key, val] of Object.entries(dict)) {
        expect(val.trim().length, `${locale}:${key}`).toBeGreaterThan(0);
      }
      for (const slug of Object.values(VIBEPRX_ERROR_CODE_SLUGS)) {
        expect(dict[`vibeprx.err.${slug}.title`], `${locale}:${slug}.title`).toBeTruthy();
        expect(dict[`vibeprx.err.${slug}.tip`], `${locale}:${slug}.tip`).toBeTruthy();
      }
    }

    const screenshotErr = {
      code: "upstream_stream_failed",
      message: "request aborted",
      detail:
        "Turn execution failed\nprovider=vibeprx provider_code=upstream_stream_failed model=claude-opus-4-8 request=fcb37817-e50b-481e-866f-367530522177 reason=unknown retryable=false",
    };
    const vi = resolveVibePrxGatewayError(
      screenshotErr,
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["vi-VN"]),
    );
    expect(vi?.title).toBe("Luồng phản hồi bị ngắt");
    expect(vi?.tip).toContain("tự dựng lại");

    const en = resolveVibePrxGatewayError(
      screenshotErr,
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["en-US"]),
    );
    expect(en?.title).toBe("Incomplete stream");

    const zh = resolveVibePrxGatewayError(
      screenshotErr,
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["zh-CN"]),
    );
    expect(zh?.title).toBe("流式响应中断");

    const safety = resolveVibePrxGatewayError(
      {
        code: "input_safety_flagged",
        message: "safety",
        detail: "provider=vibeprx provider_code=input_safety_flagged status=422",
      },
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["vi-VN"]),
    );
    expect(safety?.title).toBe("Bị bộ lọc nội dung chặn");

    const status429 = resolveVibePrxGatewayError(
      { message: "too many requests", detail: "provider=vibeprx status=429" },
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["vi-VN"]),
    );
    expect(status429?.title).toBe("Vượt giới hạn tốc độ");

    const status502 = resolveVibePrxGatewayError(
      { message: "bad gateway", detail: "provider=vibeprx status=502" },
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["en-US"]),
    );
    expect(status502?.title).toBe("Request error (502)");

    const rawAbort = resolveVibePrxGatewayError(
      { message: "request aborted", detail: "provider=vibeprx" },
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["vi-VN"]),
    );
    expect(rawAbort?.title).toBe("Đã hủy yêu cầu");

    const unknownVibePrxCode = resolveVibePrxGatewayError(
      { message: "weird", detail: "provider=vibeprx provider_code=brand_new_code" },
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["en-US"]),
    );
    expect(unknownVibePrxCode?.title).toBe("Request failed");

    const foreignProvider = resolveVibePrxGatewayError(
      {
        code: "model_not_found",
        message: "not found",
        detail: "provider=openai provider_code=model_not_found",
      },
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["vi-VN"]),
    );
    expect(foreignProvider).toBe(null);

    const foreignRateLimit = resolveVibePrxGatewayError(
      {
        code: "rate_limit_exceeded",
        message: "rate limited",
        detail: "provider=anthropic provider_code=rate_limit_exceeded",
      },
      makeFormatter(VIBEPRX_GATEWAY_ERROR_MESSAGES["vi-VN"]),
    );
    expect(foreignRateLimit).toBe(null);
  });
});
