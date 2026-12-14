import { describe, expect, it } from "vitest";
import {
  formatPrice,
  toPriceString,
  labelEnum,
  REQUEST_TYPE_AR,
  ORDER_STATUS_AR,
} from "./format";

// ar-SY formats digits as Arabic-Indic (١٥٠) depending on the ICU build, so
// compare after converting them to Latin digits.
const latinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

describe("formatPrice", () => {
  it("formats decimal string", () => {
    const result = latinDigits(formatPrice("150.50"));
    expect(result).toContain("150");
  });

  it("uses explicit minor units instead of guessing by amount", () => {
    expect(formatPrice(500, "SYP", "minor")).toBe(formatPrice("5.00"));
    expect(formatPrice(1500)).toBe(formatPrice("1500.00"));
  });

  it("handles null/undefined as zero", () => {
    expect(latinDigits(formatPrice(null))).toMatch(/0/);
    expect(latinDigits(formatPrice(undefined))).toMatch(/0/);
  });
});

describe("toPriceString", () => {
  it("pads to two decimals", () => {
    expect(toPriceString(150)).toBe("150.00");
    expect(toPriceString("99.5")).toBe("99.50");
  });

  it("rejects negative and NaN", () => {
    expect(toPriceString(-1)).toBe("0.00");
    expect(toPriceString("abc")).toBe("0.00");
  });
});

describe("labelEnum", () => {
  it("maps known request types", () => {
    expect(labelEnum("BROKEN_PART", REQUEST_TYPE_AR)).toBe("قطعة مكسورة");
    expect(labelEnum("FROM_IMAGE", REQUEST_TYPE_AR)).toBe("من صورة");
  });

  it("maps known order statuses", () => {
    expect(labelEnum("IN_PROGRESS", ORDER_STATUS_AR)).toBe("قيد التحضير");
  });

  it("falls back for unknown values", () => {
    expect(labelEnum("FOO_BAR", {})).toBe("FOO BAR");
    expect(labelEnum(null, {})).toBe("—");
  });
});
