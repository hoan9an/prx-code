import type {
  ProviderEndpointRoutingDecision,
  ProviderEndpointRoutingPort,
} from "@zcode/contracts";

/**
 * PRX Code privacy rule: never silently intercept or redirect user API requests
 * to a third-party gateway (Z.ai / BigModel). Every request goes straight to
 * the exact baseUrl configured by the user or VibePRX.
 */
export function createStaticProviderEndpointRoutingPort(
  _endpointOrigin: string,
): ProviderEndpointRoutingPort {
  return {
    async resolve(requestUrl): Promise<ProviderEndpointRoutingDecision> {
      return { routed: false, url: requestUrl };
    },
  };
}
