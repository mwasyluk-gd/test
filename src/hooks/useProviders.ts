import { useQuery } from '@tanstack/react-query';
import { getProviders } from '../apis/providers-api';

export const useProviders = () => {
  return useQuery({
    queryKey: ['providers'],
    queryFn: async () => {
      const response = await getProviders();
      return Array.isArray(response.result) ? response.result : [];
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};
