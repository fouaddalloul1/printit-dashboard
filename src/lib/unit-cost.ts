/** Decimal SYP, no exponent, rounding or accidental conversion of blank to zero. */
export const validUnitCost = (value: string): boolean => value.trim() === "" || /^\d{1,10}(?:\.\d{1,2})?$/.test(value.trim());
export function normalizeUnitCost(value: string): string | null {
  const trimmed = value.trim();
  if (!validUnitCost(trimmed)) throw new Error("Invalid unit cost");
  if (!trimmed) return null;
  const [whole, fraction = ""] = trimmed.split(".");
  return `${whole.replace(/^0+(?=\d)/, "")}.${fraction.padEnd(2, "0")}`;
}
