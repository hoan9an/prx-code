import type { ZCodeRuntimeEnv } from "@zcode/shared";

/** PRX Code: renderer/preload ARMS RUM telemetry is permanently disabled. */
export function initArmsBrowserRumOnce(_runtimeEnv: ZCodeRuntimeEnv): boolean {
  return false;
}

export function scheduleArmsBrowserRumInit(
  _runtimeEnv: ZCodeRuntimeEnv,
  _maxAttempts = 50,
): void {
  // No-op: third-party browser RUM is disabled in PRX Code.
}
