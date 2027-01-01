import {
  type HelpAppConfig,
  type ZCodeJwtTokenResolver,
} from "@zcode/shared";

export function createDesktopHelpConfigReader(_options: {
  resolveEndpointOrigin: () => Promise<string>;
  appVersion: string;
  deviceMid: string;
  getClientLanguage: () => string;
  resolveZcodeJwtToken?: ZCodeJwtTokenResolver;
}) {
  // PRX Code: never query upstream ZCode help config endpoint.
  return async (): Promise<HelpAppConfig> => ({
    community_urls: {
      "en-US": "https://vibeprx.com",
      "zh-CN": "https://vibeprx.com",
      "vi-VN": "https://vibeprx.com",
    },
    feedback_url: "https://app.vibeprx.com/#support",
    feedback_use_external_form: true,
  });
}
