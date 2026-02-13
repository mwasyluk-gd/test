import { apiPostForm } from './api-helper';
import { useAppStore } from '../store';

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export const getAuthToken = async () => {
  const settings = useAppStore.getState().settings;
  if (!settings) throw new Error('No hay configuración de ambiente');

  const response = await apiPostForm<TokenResponse>(
    `${settings.AUTH_API_URL}/oauth2/token`,
    {
      grant_type: 'client_credentials',
      client_id: settings.CLIENT_ID,
      client_secret: settings.CLIENT_SECRET,
    },
    {},
  );

  useAppStore.getState().setToken(response.access_token);
};
