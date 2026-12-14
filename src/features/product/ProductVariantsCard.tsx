import { VariantCostEditor } from "./VariantCostEditor";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getApiErrorMessage, getApiErrorStatus } from "@/api/client";
import { FULFILLMENT_MODE_AR, formatPrice } from "@/lib/format";
import { variantSchema, type VariantFormValues } from "@/lib/schemas";
import type { Product, ProductVariant } from "@/types/api";

type Props = {
  product: Product;
  t: (s: string) => string;
  creating: boolean;
  toggling: boolean;
  deleting: boolean;
  onCreate: (
    values: VariantFormValues,
    callbacks: { onSuccess: () => void; onError: (err: unknown) => void }
  ) => void;
  onToggle: (variantId: string, isActive: boolean) => void;
  onDelete: (variantId: string) => void;
};

export function ProductVariantsCard({
  product,
  t,
  creating,
  toggling,
  deleting,
  onCreate,
  onToggle,
  onDelete,
}: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const form = useForm<VariantFormValues>({
    resolver: zodResolver(variantSchema),
    defaultValues: {
      sku: "",
      material: "PLA",
      color: "",
      price: "",
      unitCost: "",
      fulfillmentMode: "IN_STOCK",
      stockQuantity: "0",
      estimatedProductionDays: "5",
    },
    mode: "onSubmit",
  });

  const mode = useWatch({ control: form.control, name: "fulfillmentMode" });

  // Reset only after the server accepted the variant, so a failed request
  // never throws away what the admin typed.
  const submit = form.handleSubmit((values) => {
    onCreate(values, {
      onSuccess: () =>
        form.reset({
          sku: "",
          material: values.material,
          color: "",
          price: "",
          unitCost: "",
          fulfillmentMode: values.fulfillmentMode,
          stockQuantity: "0",
          estimatedProductionDays: "5",
        }),
      onError: (err) => {
        // Duplicate SKU → show it under the field instead of toast-only.
        if (getApiErrorStatus(err) === 409) {
          form.setError("sku", { message: getApiErrorMessage(err) });
          form.setFocus("sku");
        }
      },
    });
  });

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("إضافة متغير للمنتج")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
            <div className="grid gap-2">
              <Label htmlFor="variant-sku">{t("SKU")}</Label>
              <Input id="variant-sku" aria-invalid={!!form.formState.errors.sku} dir="ltr" {...form.register("sku")} />
              {form.formState.errors.sku && (
                <p className="text-xs text-destructive" role="alert">
                  {t(form.formState.errors.sku.message!)}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="variant-material">{t("المادة")}</Label>
              <Input id="variant-material" aria-invalid={!!form.formState.errors.material} {...form.register("material")} />
              {form.formState.errors.material && (
                <p className="text-xs text-destructive" role="alert">
                  {t(form.formState.errors.material.message!)}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="variant-color">{t("اللون")}</Label>
              <Input id="variant-color" aria-invalid={!!form.formState.errors.color} {...form.register("color")} />
              {form.formState.errors.color && (
                <p className="text-xs text-destructive" role="alert">
                  {t(form.formState.errors.color.message!)}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="variant-price">{t("السعر")}</Label>
              <Input
                id="variant-price"
                aria-invalid={!!form.formState.errors.price}
                type="number"
                min={0}
                step="0.01"
                dir="ltr"
                {...form.register("price")}
              />
              {form.formState.errors.price && (
                <p className="text-xs text-destructive" role="alert">
                  {t(form.formState.errors.price.message!)}
                </p>
              )}
            </div>
            <div className="grid gap-2"><Label htmlFor="variant-cost">{t("سعر التكلفة للوحدة")}</Label><Input id="variant-cost" inputMode="decimal" dir="ltr" aria-invalid={!!form.formState.errors.unitCost} {...form.register("unitCost")} /><p className="text-xs text-muted-foreground">{t("اتركه فارغاً إذا كانت التكلفة غير معروفة")}</p>{form.formState.errors.unitCost && <p className="text-xs text-destructive" role="alert">{t(form.formState.errors.unitCost.message!)}</p>}</div>
            <div className="grid gap-2">
              <Label htmlFor="variant-mode">{t("وضع التوفر")}</Label>
              <select
                id="variant-mode"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                {...form.register("fulfillmentMode")}
              >
                {Object.entries(FULFILLMENT_MODE_AR).map(([value, label]) => (
                  <option key={value} value={value}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </div>
            {mode === "IN_STOCK" ? (
              <div className="grid gap-2">
                <Label htmlFor="variant-stock">{t("الكمية")}</Label>
                <Input
                  id="variant-stock"
                  aria-invalid={!!form.formState.errors.stockQuantity}
                  type="number"
                  min={0}
                  dir="ltr"
                  {...form.register("stockQuantity")}
                />
                {form.formState.errors.stockQuantity && (
                  <p className="text-xs text-destructive" role="alert">
                    {t(form.formState.errors.stockQuantity.message!)}
                  </p>
                )}
              </div>
            ) : (
              <div className="grid gap-2">
                <Label htmlFor="variant-days">{t("أيام الإنتاج")}</Label>
                <Input
                  id="variant-days"
                  aria-invalid={!!form.formState.errors.estimatedProductionDays}
                  type="number"
                  min={1}
                  dir="ltr"
                  {...form.register("estimatedProductionDays")}
                />
                {form.formState.errors.estimatedProductionDays && (
                  <p className="text-xs text-destructive" role="alert">
                    {t(form.formState.errors.estimatedProductionDays.message!)}
                  </p>
                )}
              </div>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={creating}>
                <Plus className="ml-2 size-4" />
                {creating ? t("جارٍ الإضافة...") : t("إضافة متغير")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("المتغيرات")} ({product.variants.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-start">
                  <th className="p-3 font-medium">{t("SKU")}</th>
                  <th className="p-3 font-medium">{t("المادة")}</th>
                  <th className="p-3 font-medium">{t("اللون")}</th>
                  <th className="p-3 font-medium">{t("السعر")}</th>
                  <th className="p-3 font-medium">{t("سعر التكلفة للوحدة")}</th>
                  <th className="p-3 font-medium">{t("الحالة")}</th>
                  <th className="p-3 font-medium">{t("الإجراءات")}</th>
                </tr>
              </thead>
              <tbody>
                {product.variants.map((v: ProductVariant) => (
                  <tr key={v.id} className="border-b last:border-0">
                    <td className="p-3 font-mono text-xs">
                      <span dir="ltr">{v.sku}</span>
                    </td>
                    <td className="p-3">{v.material}</td>
                    <td className="p-3">{v.color}</td>
                    <td className="p-3">{formatPrice(v.price)}</td>
                    <td className="p-3"><VariantCostEditor variant={v} t={t} /></td>
                    <td className="p-3">
                      <Badge variant={v.isActive ? "default" : "secondary"}>
                        {v.isActive ? t("نشط") : t("معطّل")}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={toggling}
                          onClick={() => onToggle(v.id, !v.isActive)}
                        >
                          {v.isActive ? t("تعطيل") : t("تفعيل")}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="min-h-9 min-w-9"
                          disabled={deleting}
                          onClick={() => setConfirmId(v.id)}
                        >
                          <Trash2 className="ml-1 size-3" />
                          {t("حذف")}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {product.variants.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-8 text-center text-muted-foreground"
                    >
                      {t("لا توجد متغيرات بعد.")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog
        open={!!confirmId}
        onOpenChange={(open) => {
          if (!open) setConfirmId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("تأكيد الحذف")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "هل أنت متأكد من حذف هذا المتغير؟ لا يمكن التراجع عن هذا الإجراء."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("إلغاء")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={() => {
                if (confirmId) onDelete(confirmId);
                setConfirmId(null);
              }}
            >
              {t("نعم، احذف")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
