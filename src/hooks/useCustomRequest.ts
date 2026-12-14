import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createQuote,
  getCustomRequest,
  reviewCustomRequest,
} from "@/api/requests";
import { getApiErrorMessage } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import type { CreateQuoteInput } from "@/types/api";

export function useCustomRequest(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.request(id ?? ""),
    queryFn: () => getCustomRequest(id!),
    enabled: !!id,
    refetchInterval: 45_000,
  });
}

export function useCustomRequestMutations(id: string | undefined) {
  const qc = useQueryClient();

  const invalidate = () => {
    if (id) {
      qc.invalidateQueries({ queryKey: queryKeys.request(id) });
    }
    qc.invalidateQueries({ queryKey: queryKeys.requestsAll });
  };

  const reviewMut = useMutation({
    mutationFn: (body: Parameters<typeof reviewCustomRequest>[1]) =>
      reviewCustomRequest(id!, body),
    onSuccess: invalidate,
  });

  const quoteMut = useMutation({
    mutationFn: (body: CreateQuoteInput) => createQuote(id!, body),
    onSuccess: invalidate,
  });

  return {
    reviewMut,
    quoteMut,
    getError: (err: unknown) => getApiErrorMessage(err),
  };
}
