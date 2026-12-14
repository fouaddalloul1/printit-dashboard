import { normalizeUnitCost } from "@/lib/unit-cost";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createVariant,
  getProduct,
  patchProduct,
  patchVariant,
  deleteVariant,
  removeProductImage,
  uploadProductImage,
} from "@/api/catalog";
import { getApiErrorMessage } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import { toPriceString } from "@/lib/format";
import type { VariantFormValues } from "@/lib/schemas";

export function useProduct(id: string) {
  return useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => getProduct(id),
    enabled: !!id,
  });
}

export function useProductMutations(id: string, t: (s: string) => string) {
  const qc = useQueryClient();

  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: queryKeys.product(id) });
    await qc.invalidateQueries({ queryKey: queryKeys.productsAll });
  };

  const createVariantMut = useMutation({
    mutationFn: (values: VariantFormValues) =>
      createVariant(id, {
        sku: values.sku.trim(),
        material: values.material.trim(),
        color: values.color.trim(),
        price: toPriceString(values.price),
        unitCost: normalizeUnitCost(values.unitCost ?? ""),
        fulfillmentMode: values.fulfillmentMode,
        stockQuantity:
          values.fulfillmentMode === "IN_STOCK"
            ? Number(values.stockQuantity ?? 0)
            : 0,
        ...(values.fulfillmentMode === "MADE_TO_ORDER"
          ? {
              estimatedProductionDays: Number(
                values.estimatedProductionDays ?? 1
              ),
            }
          : {}),
      }),
    onSuccess: async () => {
      toast.success(t("تمت إضافة المتغير"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const uploadImageMut = useMutation({
    mutationFn: (file: File) => uploadProductImage(id, file),
    onSuccess: async () => {
      toast.success(t("تم رفع الصورة"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const deleteImageMut = useMutation({
    mutationFn: (imageId: string) => removeProductImage(id, imageId),
    onSuccess: async () => {
      toast.success(t("تم حذف الصورة"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const publishMut = useMutation({
    mutationFn: (isActive: boolean) => patchProduct(id, { isActive }),
    onSuccess: async () => {
      toast.success(t("تم تحديث حالة المنتج"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const toggleVariantMut = useMutation({
    mutationFn: ({
      variantId,
      isActive,
    }: {
      variantId: string;
      isActive: boolean;
    }) => patchVariant(variantId, { isActive }),
    onSuccess: refresh,
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const deleteVariantMut = useMutation({
    mutationFn: (variantId: string) => deleteVariant(variantId),
    onSuccess: async () => {
      toast.success(t("تم حذف المتغير"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  return {
    createVariantMut,
    uploadImageMut,
    deleteImageMut,
    publishMut,
    toggleVariantMut,
    deleteVariantMut,
    refresh,
  };
}
