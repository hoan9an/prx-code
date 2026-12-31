const VIBEPRX_ROOT_DOMAIN = "vibeprx.com";

export const PRX_CODE_CLIENT_HEADER = "x-prx-client";
export const PRX_CODE_CLIENT_VALUE = "prx-code/4.2.2";
export const PRX_SESSION_MODE_HEADER = "x-prx-session-mode";

export function isVibePrxBaseUrl(baseURL: string | undefined): boolean {
  const trimmed = baseURL?.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    const hostname = url.hostname.toLowerCase();
    return (
      hostname === VIBEPRX_ROOT_DOMAIN ||
      hostname === `api.${VIBEPRX_ROOT_DOMAIN}` ||
      hostname.endsWith(`.${VIBEPRX_ROOT_DOMAIN}`)
    );
  } catch {
    return false;
  }
}
