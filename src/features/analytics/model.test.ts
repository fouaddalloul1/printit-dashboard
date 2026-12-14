import { describe, expect, it } from "vitest";
import { analyticsParams, chartSeries, damascusDate, formatAnalyticsMoney, presetFilters, validateFilters, type AnalyticsFilters } from "./model";

const filters: AnalyticsFilters = { from: "2026-12-01", to: "2026-12-10", groupBy: "day", lowStockThreshold: "5" };
const emptyBucket = { date: "2026-12-01", orderCount: 0, nonCancelledOrderValue: "0.00", paidOrderCount: 0, merchandiseSales: "0.00", successfulMockAttempts: 0, successfulMockPaymentAmount: "0.00" };

describe("analytics contract helpers", () => {
  it("uses Damascus's business date at the UTC day boundary", () => expect(damascusDate(new Date("2026-12-09T22:30:00Z"))).toBe("2026-12-10"));
  it("selects 30 inclusive days by default", () => expect(presetFilters(30, new Date("2026-12-09T22:30:00Z"))).toEqual({ ...filters, from: "2026-11-11" }));
  it("selects 365 inclusive days with monthly buckets", () => expect(presetFilters(365, new Date("2026-12-09T22:30:00Z"))).toEqual({ ...filters, from: "2025-12-11", groupBy: "month" }));
  it("accepts a single day and 366 inclusive days", () => { expect(validateFilters({ ...filters, from: filters.to })).toBeNull(); expect(validateFilters({ ...filters, from: "2024-01-01", to: "2024-12-31" })).toBeNull(); });
  it("rejects 367 days and reversed ranges", () => { expect(validateFilters({ ...filters, from: "2024-01-01", to: "2025-01-01" })).toBe("range"); expect(validateFilters({ ...filters, from: "2026-12-11" })).toBe("range"); });
  it("rejects malformed or impossible dates", () => { for (const from of ["", "0000-01-01", "2026-02-29", "2026-2-01", "2026-04-31"]) expect(validateFilters({ ...filters, from })).toBe("date"); });
  it("accepts leap day and early four-digit years", () => { expect(validateFilters({ ...filters, from: "2024-02-29", to: "2024-03-01" })).toBeNull(); expect(validateFilters({ ...filters, from: "0001-01-01", to: "0001-01-01" })).toBeNull(); });
  it("accepts zero and the maximum safe threshold", () => { for (const lowStockThreshold of ["0", "9007199254740991"]) expect(validateFilters({ ...filters, lowStockThreshold })).toBeNull(); });
  it("rejects malformed and out-of-range thresholds", () => { for (const lowStockThreshold of ["", "-1", "1.5", "1e2", " 5", "9007199254740992"]) expect(validateFilters({ ...filters, lowStockThreshold })).toBe("threshold"); });
  it("sends only the finalized query fields", () => expect(analyticsParams(filters)).toEqual({ ...filters, lowStockThreshold: 5 }));
  it("does not serialize invalid filters", () => expect(() => analyticsParams({ ...filters, to: "" })).toThrow());
  it("distinguishes null from zero", () => { expect(formatAnalyticsMoney(null, "en")).toBe("Unavailable"); expect(formatAnalyticsMoney(null, "ar")).toBe("غير متاح"); expect(formatAnalyticsMoney("0.00", "en")).toBe("0.00 SYP"); });
  it("preserves precision, negative amounts and major units", () => { expect(formatAnalyticsMoney("150.25", "en")).toBe("150.25 SYP"); expect(formatAnalyticsMoney("-0.01", "en")).toBe("−0.01 SYP"); expect(formatAnalyticsMoney("9007199254740993.99", "en")).toBe("9,007,199,254,740,993.99 SYP"); });
  it("keeps zero buckets and separates the three money series", () => { const series = chartSeries([emptyBucket, { ...emptyBucket, date: "2026-12-02", orderCount: 1, nonCancelledOrderValue: "100.50", paidOrderCount: 2, merchandiseSales: "200.25", successfulMockAttempts: 2, successfulMockPaymentAmount: "220.25" }], "day"); expect(series.map(b => b.label)).toEqual(["2026-12-01", "2026-12-02"]); expect(series[0].successfulMockPaymentAmount).toBe(0); expect(series[1]).toMatchObject({ nonCancelledOrderValue: 100.5, merchandiseSales: 200.25, successfulMockPaymentAmount: 220.25, paidOrderCount: 2 }); });
  it("does not reaggregate monthly buckets", () => expect(chartSeries([emptyBucket], "month")[0].label).toBe("2026-12"));
});
