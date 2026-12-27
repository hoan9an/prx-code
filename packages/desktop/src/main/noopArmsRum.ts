/** PRX Code: drop-in no-op replacement for @arms/rum-electron in the main process. */
const noopArmsRum = {
  init(_config?: unknown): void {},
  getConfig(): { env: "local" | "prod" } {
    return { env: "local" };
  },
  setConfig(_key: string, _value: unknown): void {},
  sendCustom(_payload?: unknown): void {},
  sendEvent(_payload?: unknown): void {},
};

export default noopArmsRum;
