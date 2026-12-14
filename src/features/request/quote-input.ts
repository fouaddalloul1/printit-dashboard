import type { QuoteFormValues } from "@/lib/schemas";
import type { CreateQuoteInput } from "@/types/api";

// Only the customer may change the request quantity. It is not editable quote state.
export type QuoteFields = Omit<QuoteFormValues, "quantity">;

export function buildQuoteInput(values: QuoteFields, requestQuantity: number): CreateQuoteInput {
  return {
    quantity: requestQuantity,
    material: values.material.trim(),
    unitPrice: Number(values.unitPrice).toFixed(2),
    estimatedProductionDays: values.estimatedProductionDays,
    notes: values.notes || undefined,
    estimatedCost: values.estimatedCost ? Number(values.estimatedCost).toFixed(2) : undefined,
  };
}
