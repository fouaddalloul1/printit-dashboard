import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnalyticsPanel } from "./AnalyticsPanel";
import type { AnalyticsOverview } from "./schema";

const query = vi.hoisted(() => ({ result: {} as Record<string, unknown> }));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => query.result }));
vi.mock("@/api/analytics", () => ({ getAnalyticsOverview: vi.fn() }));
vi.mock("@/api/client", () => ({ getApiErrorStatus: (error?: { status: number }) => error?.status }));
vi.mock("@/stores/auth-store", () => ({ useAuthStore: { setState: vi.fn() } }));
vi.mock("@/i18n/LanguageProvider", () => ({ useLanguage: () => ({ language: "en", direction: "ltr", t: (text: string) => text }) }));
vi.mock("react-router", () => ({ Link: ({ children, to }: { children: ReactNode; to: string }) => createElement("a", { href: to }, children) }));
// Rendering layout, labels and values only. Real Recharts needs browser layout.
vi.mock("recharts", () => {
  const chart = ({ children }: { children?: ReactNode }) => createElement("div", null, children);
  return { Area: chart, AreaChart: chart, Bar: chart, BarChart: chart, CartesianGrid: chart, Cell: chart, Pie: chart, PieChart: chart, ResponsiveContainer: chart, Tooltip: chart, XAxis: chart, YAxis: chart };
});
vi.mock("@/components/ui/card", () => {
  const card = ({ children }: { children?: ReactNode }) => createElement("div", null, children);
  return { Card: card, CardContent: card, CardHeader: card, CardTitle: card };
});
vi.mock("@/components/ui/button", () => ({ Button: ({ children }: { children?: ReactNode }) => createElement("button", null, children) }));
vi.mock("@/components/ui/input", () => ({ Input: () => createElement("input") }));
vi.mock("@/components/ui/skeleton", () => ({ Skeleton: () => createElement("span", null, "skeleton") }));

const data: AnalyticsOverview = {
  range: { from: "2026-12-01", to: "2026-12-10", groupBy: "day", lowStockThreshold: 5, timeZone: "Asia/Damascus", startUtc: "2026-11-30T21:00:00Z", endUtcExclusive: "2026-12-10T21:00:00Z" },
  currency: "SYP", generatedAt: "2026-12-10T00:00:00Z",
  overview: { productCount: 1234, orderCount: 2500, customRequestCount: 350, requestsAwaitingReview: 6 },
  orders: { createdCount: 1, nonCancelledOrderValue: "125.50", byStatus: { PENDING_PAYMENT: 1, CONFIRMED: 0, IN_PROGRESS: 0, READY_FOR_DELIVERY: 0, SHIPPED: 0, DELIVERED: 0, CANCELLED: 0 } },
  payments: { paidOrderCount: 2, successfulMockAttempts: 2, failedMockAttempts: 1, successfulPaymentAmount: "240.00", averagePaidOrderValue: "120.00" },
  sales: { merchandiseSubtotal: "200.00", shippingFees: "40.00", catalogMerchandiseSales: "100.00", customMerchandiseSales: "100.00" },
  costs: { knownEstimatedCosts: "150.00", paidLineCount: 2, missingCostLineCount: 1, costCoveragePercent: 50, estimatedGrossProfit: null },
  customRequests: { createdCount: 0, byStatus: { SUBMITTED: 0, UNDER_REVIEW: 0, NEEDS_INFO: 0, REJECTED: 0, QUOTED: 0 } },
  timeSeries: [{ date: "2026-12-01", orderCount: 1, nonCancelledOrderValue: "125.50", paidOrderCount: 2, merchandiseSales: "200.00", successfulMockAttempts: 2, successfulMockPaymentAmount: "240.00" }],
  topProducts: [{ productId: "product-1", title: "Example product", unitsSold: 1, merchandiseSales: "100.00" }],
  inventory: { inStockVariantCount: 8, totalStock: 16, lowStockCount: 1, outOfStockCount: 2, missingCostCount: 1, lowStockDetails: [{ variantId: "variant-1", productId: "product-1", productTitle: "Example product", sku: "SKU-1", stockQuantity: 2, missingCost: true }] },
};
const render = () => renderToStaticMarkup(createElement(AnalyticsPanel, { owner: "admin-1" }));

beforeEach(() => { query.result = { data, isPending: false, isError: false, isFetching: false, refetch: vi.fn() }; });

describe("compact analytics presentation", () => {
  it("puts the original overview before filters and exposes chart alternatives", () => {
    const html = render();
    expect(html.indexOf("2,500")).toBeLessThan(html.indexOf("Store analytics"));
    expect(html).toContain("125.50 SYP");
    expect(html).toContain("200.00 SYP");
    expect(html).toContain("240.00 SYP");
    expect(html).toContain('value="merchandiseSales"');
    expect(html).toContain('value="successfulMockPaymentAmount"');
    expect(html).toContain('value="paidOrderCount"');
    expect(html).toContain('value="successfulMockAttempts"');
  });
  it("keeps detailed metrics and inventory in initially closed disclosures", () => {
    const html = render();
    expect(html.match(/<details\b/g)).toHaveLength(4);
    expect(html).not.toMatch(/<details[^>]*\bopen(?:=|\s|>)/);
    for (const text of ["Custom filters", "Payment, sales and cost details", "Current inventory", "Product details and units", "SKU-1", "50%", "Unavailable", "Some paid lines have unknown costs.", "Average paid order value", "120.00 SYP"]) expect(html).toContain(text);
  });
  it("distinguishes actual zero profit from unavailable profit and average", () => {
    query.result.data = { ...data, payments: { ...data.payments, averagePaidOrderValue: null }, costs: { ...data.costs, missingCostLineCount: 0, costCoveragePercent: 100, estimatedGrossProfit: "0.00" } };
    const html = render();
    expect(html).toContain("0.00 SYP");
    expect(html).toContain("Unavailable");
    expect(html).toContain("Not net profit.");
  });
  it("shows loading and hides cached analytics on forbidden responses", () => {
    query.result = { isPending: true, isFetching: true, isError: false };
    expect(render()).toContain("Loading analytics");
    query.result = { data, isError: true, error: { status: 403 } };
    const html = render();
    expect(html).toContain("A verified admin account is required.");
    expect(html).not.toContain("2,500");
    expect(html).not.toContain("125.50 SYP");
  });
});
