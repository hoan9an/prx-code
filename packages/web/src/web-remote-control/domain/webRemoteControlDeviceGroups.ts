import type { WebRemoteControlRelayV2Device } from "@zcode/shared/web-remote-relay";
import type {
  KnownDevice,
  WebRemoteControlConnectedTerminal,
  WebRemoteControlDeviceGroup,
} from "#src/web-remote-control/contract.js";
import type { WebRemoteControlRemoteTerminalInfo } from "#src/web-remote-control/contracts/transport.js";

/**
 * MID groups devices for display while preserving every online SID for isolated connections.
 * knownDevices restores display name/platform when offline relay metadata is empty.
 */
export function groupWebRemoteControlDevices(
  records: WebRemoteControlRelayV2Device[],
  locale: string,
  knownDevices: ReadonlyMap<string, KnownDevice> = new Map(),
): WebRemoteControlDeviceGroup[] {
  const collator = new Intl.Collator(locale);
  const displayName = (record: WebRemoteControlRelayV2Device) =>
    record.meta.name?.trim() || knownDevices.get(record.device_mid)?.name || "";
  const displayPlatform = (record: WebRemoteControlRelayV2Device) =>
    record.meta.platform?.trim() || knownDevices.get(record.device_mid)?.platform || "";
  const sorted = records.toSorted((a, b) => {
    const aName = displayName(a);
    const bName = displayName(b);
    return (
      Number(b.online) - Number(a.online) ||
      (b.last_seen_at ?? b.created_at) - (a.last_seen_at ?? a.created_at) ||
      Number(!aName) - Number(!bName) ||
      collator.compare(aName, bName) ||
      collator.compare(a.device_mid, b.device_mid) ||
      collator.compare(a.device_sid, b.device_sid)
    );
  });
  const groups = new Map<string, WebRemoteControlDeviceGroup>();
  for (const record of sorted) {
    let group = groups.get(record.device_mid);
    if (!group) {
      group = {
        deviceMid: record.device_mid,
        name: displayName(record) || undefined,
        onlineConnections: [],
        offlineConnections: [],
        activeTerminalCount: 0,
        activeTerminals: [],
      };
      groups.set(record.device_mid, group);
    }
    if (!group.platform) {
      const platform = displayPlatform(record);
      if (platform) group.platform = platform;
    }
    const seen = record.last_seen_at ?? record.created_at;
    if (seen && (!group.lastSeenAt || seen > group.lastSeenAt)) {
      group.lastSeenAt = seen;
    }
    if (record.online) {
      group.onlineConnections.push(record);
      group.activeTerminalCount = (group.activeTerminalCount ?? 0) + (record.terminal_count ?? 0);
      const rawTerms = (record as { active_terminals?: WebRemoteControlRemoteTerminalInfo[] })
        .active_terminals;
      if (Array.isArray(rawTerms) && rawTerms.length > 0) {
        for (const t of rawTerms) {
          const item: WebRemoteControlConnectedTerminal = { ...t, device_sid: record.device_sid };
          group.activeTerminals?.push(item);
        }
      }
    } else {
      group.offlineConnections?.push(record);
    }
  }
  return [...groups.values()];
}
