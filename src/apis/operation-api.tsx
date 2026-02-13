import { getApiConfig, createRemittanceHeaders, apiPost } from './api-helper';
import type {
  RemittanceOperationReponse,
  RemittanceOperationRequest,
} from './responses/operation-response';

export const createOperation = async (
  providerId: string,
  operationId: string,
): Promise<RemittanceOperationReponse> => {
  const { settings, token } = getApiConfig();
  const headers = createRemittanceHeaders(token);

  return apiPost<RemittanceOperationReponse>(
    `${settings.REMITTANCE_API_URL}/remittances/operations/${operationId}/providers/${providerId}`,
    {},
    headers,
  );
};

export const continueOperation = async (
  request: RemittanceOperationRequest,
  url: string,
): Promise<RemittanceOperationReponse> => {
  const { token } = getApiConfig();
  const headers = createRemittanceHeaders(token);

  return apiPost<RemittanceOperationReponse>(url, request, headers);
};
