import { getApiConfig, apiGet, createRemittanceHeaders } from './api-helper';
import type {
  RemittanceProvidersOperations,
  RemittanceApiResult,
} from './responses/operation-response';

export const getProviders = async (): Promise<
  RemittanceApiResult<RemittanceProvidersOperations>
> => {
  const { settings, token } = getApiConfig();
  const headers = createRemittanceHeaders(token);

  return apiGet<RemittanceApiResult<RemittanceProvidersOperations>>(
    `${settings.REMITTANCE_API_URL}/operations`,
    headers,
  );
};
