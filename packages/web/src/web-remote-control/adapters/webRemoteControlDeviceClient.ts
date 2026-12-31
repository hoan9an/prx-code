import {
  WEB_REMOTE_CONTROL_RELAY_V2_HTTP,
  WebRemoteControlV2ConnectionError,
  parseWebRemoteControlRelayV2HttpResponse,
  type WebRemoteControlRelayV2Device,
} from "@zcode/shared/web-remote-relay";
import { withWebRemoteControlHttpSignal } from "#src/web-remote-control/adapters/webRemoteControlHttpSignal.js";

function buildAuthHeaders(jwt: string, hasJsonBody = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (hasJsonBody) headers["Content-Type"] = "application/json";
  if (jwt && jwt !== "__vibeprx_cookie__") {
    headers.Authorization = `Bearer ${jwt}`;
  }
  return headers;
}

import type { WebRemoteControlRemoteTerminalInfo } from "#src/web-remote-control/contracts/transport.js";

export type WebRemoteControlRelayDeviceWithTerminals = WebRemoteControlRelayV2Device & {
  active_terminals?: WebRemoteControlRemoteTerminalInfo[];
};

/** Device list snapshot; never caches JWT, device metadata, or error bodies. */
export function createWebRemoteControlDeviceClient(origin: string, fetcher = fetch) {
  return async (
    jwt: string,
    signal: AbortSignal,
  ): Promise<WebRemoteControlRelayDeviceWithTerminals[]> => {
    try {
      return await withWebRemoteControlHttpSignal(signal, async (requestSignal) => {
        const response = await fetcher(
          new URL(WEB_REMOTE_CONTROL_RELAY_V2_HTTP.list.path, origin),
          {
            method: "GET",
            headers: buildAuthHeaders(jwt),
            credentials: "include",
            cache: "no-store",
            signal: requestSignal,
            redirect: "error",
          },
        );
        if (response.status === 401) throw new WebRemoteControlV2ConnectionError("auth-required");
        if (!response.ok) throw new WebRemoteControlV2ConnectionError("relay-unavailable");
        const rawJson = (await response.json()) as { data?: Array<{ device_sid?: string; active_terminals?: WebRemoteControlRemoteTerminalInfo[] }> };
        const result = parseWebRemoteControlRelayV2HttpResponse("list", rawJson);
        if (!result || result.code !== 0 || !result.data)
          throw new WebRemoteControlV2ConnectionError("relay-unavailable");
        // Strict schema parsing strips unknown properties; re-attach active_terminals for UI display.
        const terminalsBySid = new Map<string, WebRemoteControlRemoteTerminalInfo[]>();
        if (Array.isArray(rawJson?.data)) {
          for (const item of rawJson.data) {
            if (item?.device_sid && Array.isArray(item.active_terminals)) {
              terminalsBySid.set(item.device_sid, item.active_terminals);
            }
          }
        }
        return result.data.map((dev) => {
          const active_terminals = terminalsBySid.get(dev.device_sid);
          return active_terminals ? { ...dev, active_terminals } : dev;
        });
      });
    } catch (error) {
      if (error instanceof WebRemoteControlV2ConnectionError) throw error;
      throw new WebRemoteControlV2ConnectionError("relay-unavailable");
    }
  };
}

export async function renameWebRemoteControlDevice(
  origin: string,
  jwt: string,
  deviceSid: string,
  name: string,
  fetcher = fetch,
): Promise<boolean> {
  try {
    const response = await fetcher(new URL("/api/v1/remote/device/rename", origin), {
      method: "POST",
      headers: buildAuthHeaders(jwt, true),
      credentials: "include",
      body: JSON.stringify({ device_sid: deviceSid, name }),
      redirect: "error",
    });
    if (!response.ok) return false;
    const body = (await response.json()) as { code?: number };
    return body?.code === 0;
  } catch {
    return false;
  }
}

export async function deleteWebRemoteControlDevice(
  origin: string,
  jwt: string,
  deviceSid: string,
  fetcher = fetch,
): Promise<boolean> {
  try {
    const response = await fetcher(
      new URL(WEB_REMOTE_CONTROL_RELAY_V2_HTTP.delete.path, origin),
      {
        method: "POST",
        headers: buildAuthHeaders(jwt, true),
        credentials: "include",
        body: JSON.stringify({ device_sid: deviceSid }),
        redirect: "error",
      },
    );
    if (!response.ok) return false;
    const body = (await response.json()) as { code?: number };
    return body?.code === 0;
  } catch {
    return false;
  }
}

export async function pruneOfflineWebRemoteControlDevices(
  origin: string,
  jwt: string,
  fetcher = fetch,
): Promise<number | null> {
  try {
    const response = await fetcher(new URL("/api/v1/remote/device/prune", origin), {
      method: "POST",
      headers: buildAuthHeaders(jwt, true),
      credentials: "include",
      body: "{}",
      redirect: "error",
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { code?: number; data?: { deleted?: number } };
    return body?.code === 0 ? Number(body.data?.deleted ?? 0) : null;
  } catch {
    return null;
  }
}

export async function kickWebRemoteControlTerminal(
  origin: string,
  jwt: string,
  deviceSid: string,
  terminalSid: string,
  fetcher = fetch,
): Promise<boolean> {
  try {
    const response = await fetcher(new URL("/api/v1/remote/device/kick-terminal", origin), {
      method: "POST",
      headers: buildAuthHeaders(jwt, true),
      credentials: "include",
      body: JSON.stringify({ device_sid: deviceSid, terminal_sid: terminalSid }),
      redirect: "error",
    });
    if (!response.ok) return false;
    const body = (await response.json()) as { code?: number };
    return body?.code === 0;
  } catch {
    return false;
  }
}
