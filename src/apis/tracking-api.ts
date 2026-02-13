import { getApiConfig, createBasicHeaders, apiGet } from './api-helper';
import { TrackingResponse } from './responses/tracking-response';

export const getTrackedOperation = async (
  operationId: string,
  page: number,
): Promise<TrackingResponse | null> => {
  const { settings, token } = getApiConfig();
  const headers = createBasicHeaders(token);

  try {
    return await apiGet<TrackingResponse>(
      `${settings.REMITTANCE_PERSISTENCE_API_URL}/tracking?CorrelationId=${operationId}&PageNumber=${page}`,
      headers,
    );
  } catch (error: unknown) {
    if (
      error &&
      typeof error === 'object' &&
      'response' in error &&
      error.response &&
      typeof error.response === 'object' &&
      'status' in error.response &&
      error.response.status === 404
    ) {
      return null;
    }
    throw error;
  }
};
