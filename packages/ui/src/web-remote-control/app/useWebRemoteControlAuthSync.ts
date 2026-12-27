import { useEffect, useRef } from "react";
import type {
  WebRemoteControlAuthPlatform,
  WebRemoteControlAuthEvents,
} from "@/web-remote-control/contract.js";

/** 初始恢复同步一次投影；运行中的认证变更只消费 OAuth owner 的凭据完成事件。 */
export function useWebRemoteControlAuthSync(
  platform: WebRemoteControlAuthPlatform,
  oauth: WebRemoteControlAuthEvents,
  userId: string | undefined,
  restoring: boolean,
): void {
  const lastSyncedSignedIn = useRef<boolean | null>(null);
  useEffect(() => {
    lastSyncedSignedIn.current = null;
    if (!platform.notifyWebRemoteControlAuthStateChanged) return;
    const subscription = oauth.onDidChangeSession((state) => {
      // Live OAuth credential events take precedence over initial UI projection.
      // When userId represents a VibePRX connection, main's getLogin() guards signed-out.
      lastSyncedSignedIn.current = state === "signed-in";
      platform.notifyWebRemoteControlAuthStateChanged?.({ state });
    });
    return () => subscription.dispose();
  }, [platform, oauth]);

  useEffect(() => {
    if (restoring) return;
    const signedIn = Boolean(userId);
    if (lastSyncedSignedIn.current === signedIn) return;
    lastSyncedSignedIn.current = signedIn;
    platform.notifyWebRemoteControlAuthStateChanged?.({
      state: signedIn ? "signed-in" : "signed-out",
    });
  }, [platform, oauth, userId, restoring]);
}
