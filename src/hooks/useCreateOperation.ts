import { useMutation } from '@tanstack/react-query';
import { createOperation } from '../apis/operation-api';

export const useCreateOperation = () => {
  return useMutation({
    mutationFn: async ({ providerId, serviceId }: { providerId: string; serviceId: string }) => {
      return await createOperation(providerId, serviceId);
    },
  });
};
