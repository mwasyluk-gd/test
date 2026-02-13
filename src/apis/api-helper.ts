import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { useAppStore } from '../store';
import { getAuthToken } from './auth-api';
import { RemittanceApiResult } from './responses/operation-response';
import { ApiBusinessError } from '../types/Error';

export type ApiHeaders = {
  agency_id: string;
  terminal_id: string;
  operator_id: string;
  Authorization: string;
  operation_currency_id: string;
};

export interface ApiConfig {
  settings: {
    REMITTANCE_API_URL: string;
    AUTH_API_URL: string;
    REMITTANCE_PERSISTENCE_API_URL: string;
    AGENCY_ID: string;
    TERMINAL_ID: string;
    OPERATOR_ID: string;
    CLIENT_ID: string;
    CLIENT_SECRET: string;
    OPERATION_CURRENCY_ID: string;
  };
  token: string;
}

export const getApiConfig = (): ApiConfig => {
  const settings = useAppStore.getState().settings;
  const token = useAppStore.getState().token;

  if (!settings || !token) {
    throw new Error('No hay configuración de ambiente o token');
  }

  return { settings, token };
};

export const createRemittanceHeaders = (token: string): ApiHeaders => {
  const settings = useAppStore.getState().settings;
  if (!settings) throw new Error('No hay configuración de ambiente');

  return {
    agency_id: settings.AGENCY_ID,
    terminal_id: settings.TERMINAL_ID,
    operator_id: settings.OPERATOR_ID,
    operation_currency_id: settings.OPERATION_CURRENCY_ID,
    Authorization: `Bearer ${token}`,
  };
};

export const createBasicHeaders = (token: string): { Authorization: string } => {
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const handleApiError = (error: unknown): never => {
  const { showToast } = useAppStore.getState();

  if (
    error &&
    typeof error === 'object' &&
    'response' in error &&
    error.response &&
    typeof error.response === 'object' &&
    'status' in error.response &&
    error.response.status === 400 &&
    'data' in error.response
  ) {
    throw { response: { status: 400, data: error.response.data } };
  }
  if (
    error &&
    typeof error === 'object' &&
    'response' in error &&
    error.response &&
    typeof error.response === 'object' &&
    'status' in error.response &&
    error.response.status === 401
  ) {
    getAuthToken();
  }

  if (axios.isAxiosError(error)) {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      const message =
        (data as any)?.message || (data as any)?.error || `Error ${status} en el servidor.`;

      showToast(message, 'error');
    } else if (error.request) {
      showToast('Error de conexión o timeout. El servidor no respondió.', 'error');
    } else {
      showToast('Error crítico en la solicitud API. Verifica la consola.', 'error');
    }
  } else {
    if (error instanceof ApiBusinessError) {
      showToast(error.message, 'error');
    } else {
      showToast('Error desconocido al procesar la API.', 'error');
    }
  }
  throw error;
};

export const apiGet = async <T>(url: string, headers: Record<string, string>): Promise<T> => {
  try {
    const isDev = Boolean(import.meta.env.DEV);
    const useDevProxy =
      isDev &&
      (import.meta.env.VITE_USE_DEV_PROXY === 'true' ||
        import.meta.env.VITE_USE_DEV_PROXY === true);
    const response: AxiosResponse<T> = useDevProxy
      ? await axios.get(`/proxy?url=${encodeURIComponent(url)}`, { headers })
      : await axios.get(url, { headers });
    validateApiResponse(response.data);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const apiPost = async <T>(
  url: string,
  data: unknown,
  headers: Record<string, string>,
): Promise<T> => {
  try {
    const isDev = Boolean(import.meta.env.DEV);
    const useDevProxy =
      isDev &&
      (import.meta.env.VITE_USE_DEV_PROXY === 'true' ||
        import.meta.env.VITE_USE_DEV_PROXY === true);
    const response: AxiosResponse<T> = useDevProxy
      ? await axios.post(`/proxy?url=${encodeURIComponent(url)}`, data, { headers })
      : await axios.post(url, data, { headers });
    validateApiResponse(response.data);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const apiPostForm = async <T>(
  url: string,
  data: unknown,
  headers: Record<string, string>,
): Promise<T> => {
  try {
    const config: AxiosRequestConfig = {
      headers: {
        ...headers,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    };
    const isDev = Boolean(import.meta.env.DEV);
    const useDevProxy =
      isDev &&
      (import.meta.env.VITE_USE_DEV_PROXY === 'true' ||
        import.meta.env.VITE_USE_DEV_PROXY === true);
    const response: AxiosResponse<T> = useDevProxy
      ? await axios.post(`/proxy?url=${encodeURIComponent(url)}`, data, config)
      : await axios.post(url, data, config);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const fetchCatalog = async (
  catalogUrl: string,
  signal?: AbortSignal,
): Promise<Array<{ id: string; name: string }>> => {
  try {
    const { settings, token } = getApiConfig();
    const isAbsolute = /^https?:\/\//i.test(catalogUrl);
    const fullUrl = isAbsolute
      ? catalogUrl
      : (() => {
          let baseUrl = settings.REMITTANCE_API_URL;
          if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
          const cleanCatalogUrl = catalogUrl.startsWith('/') ? catalogUrl.slice(1) : catalogUrl;
          return `${baseUrl}/${cleanCatalogUrl}`;
        })();
    const headers = createBasicHeaders(token);
    const isDev = Boolean(import.meta.env.DEV);
    const useDevProxy =
      isDev &&
      (import.meta.env.VITE_USE_DEV_PROXY === 'true' ||
        import.meta.env.VITE_USE_DEV_PROXY === true);
    const response = useDevProxy
      ? await axios.get(`/proxy?url=${encodeURIComponent(fullUrl)}`, { headers, signal })
      : await axios.get(fullUrl, { headers, signal });
    if (response.data && Array.isArray(response.data.data)) {
      return response.data.data.map((item: { id: string; name: string }) => ({
        id: item.id,
        name: item.name,
      }));
    }
    if (Array.isArray(response.data)) {
      return response.data;
    }
    if ((response.data as RemittanceApiResult<Array<{ id: string; name: string }>>).success) {
      return response.data.result.map((item: { id: string; name: string }) => ({
        id: item.id,
        name: item.name,
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching catalog:', error);
    return [];
  }
};

export const authorizeTransactions = async (transactionIds: string[]): Promise<any> => {
  try {
    const { settings, token } = getApiConfig();

    const baseUrl = settings.REMITTANCE_API_URL.replace(/\/$/, '');
    const url = `${baseUrl}/authorize-transactions-admin`;

    const headers = createBasicHeaders(token);

    const data = {
      transactionsId: transactionIds,
    };

    return await apiPost(url, data, headers);
  } catch (error) {
    console.error('Error authorizing transactions:', error);
    throw error;
  }
};

export const validateApiResponse = <T>(response: any): T => {
  if (response && typeof response === 'object' && response.success === false) {
    if (response.errors) {
      response.errors.forEach((err: any) => {
        throw new ApiBusinessError('Error ' + err.errorCode + ': ' + err.errorMessage, response);
      });
    }
  }
  return response as T;
};
