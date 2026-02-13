import { useQuery } from '@tanstack/react-query';
import { getTrackedOperation } from '../apis/tracking-api';

export const useTrackedOperation = (operationId: string | null, page: number = 1) => {
  return useQuery({
    queryKey: ['operation', operationId, page],
    queryFn: async () => {
      if (!operationId) return null;
      const response = await getTrackedOperation(operationId, page);
      return response;
    },
    enabled: !!operationId,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
};
