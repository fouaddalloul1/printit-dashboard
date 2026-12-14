import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patchVariant } from "@/api/catalog";
import { getApiErrorMessage } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";
import { normalizeUnitCost, validUnitCost } from "@/lib/unit-cost";
import type { ProductVariant } from "@/types/api";
export function VariantCostEditor({ variant, t }: { variant: ProductVariant; t: (s: string) => string }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const mutation = useMutation({ mutationFn: (cost: string | null) => patchVariant(variant.id, { unitCost: cost }), onSuccess: async () => {
    await Promise.all([qc.invalidateQueries({ queryKey: queryKeys.product(variant.productId) }), qc.invalidateQueries({ queryKey: queryKeys.productsAll })]);
    setEditing(false);
  } });
  if (!editing) return <div className="space-y-1"><p>{variant.unitCost == null ? t("غير متاح") : formatPrice(variant.unitCost)}</p><Button type="button" size="sm" variant="outline" onClick={() => { mutation.reset(); setValue(variant.unitCost ?? ""); setEditing(true); }}>{t("تعديل التكلفة")}</Button></div>;
  return <div className="min-w-36 space-y-2"><Input aria-label={t("سعر التكلفة للوحدة")} inputMode="decimal" dir="ltr" value={value} disabled={mutation.isPending} onChange={e => setValue(e.target.value)} /><p className="text-xs text-muted-foreground">{t("اتركه فارغاً إذا كانت التكلفة غير معروفة")}</p>{!validUnitCost(value) && <p className="text-xs text-destructive">{t("تكلفة غير صالحة")}</p>}{mutation.isError && <p className="text-xs text-destructive" role="alert">{getApiErrorMessage(mutation.error)}</p>}<div className="flex flex-wrap gap-1"><Button type="button" size="sm" disabled={mutation.isPending || !validUnitCost(value)} onClick={() => mutation.mutate(normalizeUnitCost(value))}>{t("حفظ")}</Button><Button type="button" size="sm" variant="outline" disabled={mutation.isPending} onClick={() => setEditing(false)}>{t("إلغاء")}</Button></div></div>;
}
