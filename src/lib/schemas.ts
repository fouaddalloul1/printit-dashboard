import { validUnitCost } from "@/lib/unit-cost";
import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "البريد الإلكتروني مطلوب.")
    .email("أدخل بريداً إلكترونياً صحيحاً."),
  password: z
    .string()
    .min(1, "كلمة المرور مطلوبة.")
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل."),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const productCreateSchema = z.object({
  title: z.string().trim().min(1, "اسم المنتج مطلوب").max(160),
  description: z.string().trim().min(1, "الوصف مطلوب").max(2000),
  categoryId: z.string().optional(),
});
export type ProductCreateValues = z.infer<typeof productCreateSchema>;

export const variantSchema = z
  .object({
    sku: z.string().trim().min(1, "SKU مطلوب").max(64),
    material: z.string().trim().min(1, "المادة مطلوبة").max(64),
    color: z.string().trim().min(1, "اللون مطلوب").max(64),
    price: z
      .string()
      .trim()
      .min(1, "السعر مطلوب")
      .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 0, "سعر غير صالح"),
    unitCost: z.string().refine(validUnitCost, "تكلفة غير صالحة").optional(),
    fulfillmentMode: z.enum(["IN_STOCK", "MADE_TO_ORDER"]),
    stockQuantity: z.string().optional(),
    estimatedProductionDays: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillmentMode === "IN_STOCK") {
      const n = Number(data.stockQuantity ?? "0");
      if (Number.isNaN(n) || n < 0) {
        ctx.addIssue({
          code: "custom",
          path: ["stockQuantity"],
          message: "الكمية يجب أن تكون رقماً ≥ 0",
        });
      }
    }
    if (data.fulfillmentMode === "MADE_TO_ORDER") {
      const n = Number(data.estimatedProductionDays ?? "0");
      if (Number.isNaN(n) || n < 1) {
        ctx.addIssue({
          code: "custom",
          path: ["estimatedProductionDays"],
          message: "أيام الإنتاج يجب أن تكون ≥ 1",
        });
      }
    }
  });
export type VariantFormValues = z.infer<typeof variantSchema>;

export const quoteSchema = z.object({
  quantity: z
    .number({ error: "الكمية ≥ 1" })
    .int("الكمية ≥ 1")
    .min(1, "الكمية ≥ 1"),
  material: z.string().trim().min(1, "المادة مطلوبة").max(80),
  unitPrice: z
    .string()
    .trim()
    .min(1, "سعر الوحدة مطلوب")
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 0, "سعر غير صالح"),
  estimatedProductionDays: z
    .number({ error: "أيام الإنتاج ≥ 1" })
    .int("أيام الإنتاج ≥ 1")
    .min(1, "أيام الإنتاج ≥ 1"),
  notes: z.string().trim().max(500).optional(),
  estimatedCost: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || (!Number.isNaN(Number(v)) && Number(v) >= 0),
      "تكلفة غير صالحة"
    ),
});
export type QuoteFormValues = z.infer<typeof quoteSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "اسم التصنيف مطلوب").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "المعرّف مطلوب")
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "استخدم أحرفاً إنجليزية صغيرة وشرطات فقط"
    ),
});
export type CategoryFormValues = z.infer<typeof categorySchema>;
