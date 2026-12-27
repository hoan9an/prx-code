import type { ApiClient } from "@zcode/shared";
import { readApiJson } from "../providers/api/apiJson.js";
import { ZCODE_CLIENT_SCENES_URL } from "../providers/api/apiEndpoints.js";
import type { ClientScenesResponse, IClientScenesService } from "./clientScenes.js";

export function createClientScenesService(_dependencies: {
  apiClient: ApiClient;
}): IClientScenesService {
  return {
    list: async () => ({
      code: 0,
      msg: "ok",
      data: [],
    }),
  };
}
