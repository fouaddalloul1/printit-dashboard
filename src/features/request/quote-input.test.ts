import { describe, expect, it } from "vitest";
import { buildQuoteInput } from "./quote-input";
import { quoteSchema } from "@/lib/schemas";

const fields = { material: " PETG ", unitPrice: "150", estimatedProductionDays: 3, notes: "", estimatedCost: "80" };

describe("quote quantity follows request", () => {
  it("uses request quantity even if a stale quantity is present in submitted fields", () => {
    const stale = { ...fields, quantity: 99 };
    expect(buildQuoteInput(stale, 3)).toEqual({ quantity: 3, material: "PETG", unitPrice: "150.00", estimatedProductionDays: 3, notes: undefined, estimatedCost: "80.00" });
  });
  it("uses the latest request quantity, including a change back to one", () => {
    expect(buildQuoteInput(fields, 5).quantity).toBe(5);
    expect(buildQuoteInput(fields, 1).quantity).toBe(1);
  });
  it("validates editable quote fields without requiring a quantity input", () => {
    expect(quoteSchema.omit({ quantity: true }).safeParse(fields).success).toBe(true);
    expect(quoteSchema.omit({ quantity: true }).safeParse({ ...fields, unitPrice: "" }).success).toBe(false);
  });
});
