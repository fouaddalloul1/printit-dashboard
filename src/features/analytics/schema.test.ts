import { describe, expect, it } from "vitest";
import { analyticsOverviewSchema } from "./schema";

const empty = {
  range: { from: "2026-12-01", to: "2026-12-01", groupBy: "day", lowStockThreshold: 5, timeZone: "Asia/Damascus", startUtc: "2026-11-30T21:00:00Z", endUtcExclusive: "2026-12-01T21:00:00Z" },
  currency: "SYP", generatedAt: "2026-12-01T11:00:00Z",
  overview: { productCount: 20, orderCount: 200, customRequestCount: 25, requestsAwaitingReview: 6 },
  orders: { createdCount: 0, nonCancelledOrderValue: "0.00", byStatus: { PENDING_PAYMENT: 0, CONFIRMED: 0, IN_PROGRESS: 0, READY_FOR_DELIVERY: 0, SHIPPED: 0, DELIVERED: 0, CANCELLED: 0 } },
  payments: { paidOrderCount: 0, successfulMockAttempts: 0, failedMockAttempts: 0, successfulPaymentAmount: "0.00", averagePaidOrderValue: null },
  sales: { merchandiseSubtotal: "0.00", shippingFees: "0.00", catalogMerchandiseSales: "0.00", customMerchandiseSales: "0.00" },
  costs: { knownEstimatedCosts: "0.00", paidLineCount: 0, missingCostLineCount: 0, costCoveragePercent: 0, estimatedGrossProfit: null },
  customRequests: { createdCount: 0, byStatus: { SUBMITTED: 0, UNDER_REVIEW: 0, NEEDS_INFO: 0, REJECTED: 0, QUOTED: 0 } },
  timeSeries: [{ date: "2026-12-01", orderCount: 0, nonCancelledOrderValue: "0.00", paidOrderCount: 0, merchandiseSales: "0.00", successfulMockAttempts: 0, successfulMockPaymentAmount: "0.00" }],
  topProducts: [], inventory: { inStockVariantCount: 8, totalStock: 16, lowStockCount: 0, outOfStockCount: 0, missingCostCount: 1, lowStockDetails: [] },
};

describe("final analytics response", () => {
  it("keeps all-time counts and nulls on an empty period", () => { const data = analyticsOverviewSchema.parse(empty); expect(data.overview.orderCount).toBe(200); expect(data.payments.averagePaidOrderValue).toBeNull(); expect(data.costs.estimatedGrossProfit).toBeNull(); expect(data.inventory.totalStock).toBe(16); });
  it("accepts paid sales for older orders and negative estimated gross profit", () => { const data = analyticsOverviewSchema.parse({ ...empty, payments: { ...empty.payments, paidOrderCount: 1, successfulMockAttempts: 1, successfulPaymentAmount: "110.00", averagePaidOrderValue: "110.00" }, sales: { ...empty.sales, merchandiseSubtotal: "100.00", shippingFees: "10.00", catalogMerchandiseSales: "100.00" }, costs: { knownEstimatedCosts: "120.00", paidLineCount: 1, missingCostLineCount: 0, costCoveragePercent: 100, estimatedGrossProfit: "-20.00" } }); expect(data.orders.createdCount).toBe(0); expect(data.costs.estimatedGrossProfit).toBe("-20.00"); });
  it("rejects an HTML response, missing fields, wrong currency and numeric money", () => { expect(analyticsOverviewSchema.safeParse("<html></html>").success).toBe(false); expect(analyticsOverviewSchema.safeParse({ ...empty, costs: undefined }).success).toBe(false); expect(analyticsOverviewSchema.safeParse({ ...empty, currency: "USD" }).success).toBe(false); expect(analyticsOverviewSchema.safeParse({ ...empty, sales: { ...empty.sales, merchandiseSubtotal: 0 } }).success).toBe(false); });
  it("requires all statuses and zero-filled series", () => { expect(analyticsOverviewSchema.safeParse({ ...empty, orders: { ...empty.orders, byStatus: {} } }).success).toBe(false); expect(analyticsOverviewSchema.safeParse({ ...empty, timeSeries: [] }).success).toBe(false); });
});
