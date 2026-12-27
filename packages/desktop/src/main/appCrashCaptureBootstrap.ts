import { logger } from "./logger.js";
import { initializeCrashCapture, type CrashCapturePaths } from "./desktopCrashCapture.js";

// 须在 appARMSBootstrap 之前完成：先由 desktopEarlyDataBaseDirBootstrap 注入 dataBaseDir，再配置 crashDumps。
// PRX Code: ARMS remote crash reporting is permanently disabled; keep local-only crash dumps.
export const crashCapturePaths: CrashCapturePaths = initializeCrashCapture(logger, false);
