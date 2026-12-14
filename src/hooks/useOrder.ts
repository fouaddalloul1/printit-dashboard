import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { advanceOrder, getOrder } from "@/api/orders";
import { queryKeys } from "@/api/queryKeys";

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.order(id ?? ""),
    queryFn: () => getOrder(id!),
    enabled: !!id,
  });
}

export function useAdvanceOrder(id: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof advanceOrder>[1]) =>
      advanceOrder(id!, body),
    onSuccess: async (order) => {
      qc.setQueryData(queryKeys.order(id ?? ""), order);
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.order(id ?? "") }),
        qc.invalidateQueries({ queryKey: queryKeys.ordersAll }),
      ]);
    },
  });
}
