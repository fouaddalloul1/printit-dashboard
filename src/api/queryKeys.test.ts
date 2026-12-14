import { describe, expect, it } from "vitest";
import { queryKeys } from "./queryKeys";

describe("queryKeys", () => {
  it("list keys start with their *All prefix, so one invalidation refreshes every page/filter", () => {
    expect(queryKeys.requests({ page: 3, status: "QUOTED" }).slice(0, 1)).toEqual([
      ...queryKeys.requestsAll,
    ]);
    expect(queryKeys.orders({ page: 2 }).slice(0, 1)).toEqual([...queryKeys.ordersAll]);
    expect(queryKeys.products({ page: 2 }).slice(0, 1)).toEqual([...queryKeys.productsAll]);
  });

  it("latest activity sits under the same prefix", () => {
    expect(queryKeys.latest("orders", "admin-a")[0]).toBe(queryKeys.ordersAll[0]);
  });

  it("analytics keys isolate accounts and applied filters", () => {
    const filters = { from: "2026-12-01", to: "2026-12-10", groupBy: "day", lowStockThreshold: "5" };
    const key = queryKeys.analyticsOverview("a", filters);
    expect(key).not.toEqual(queryKeys.analyticsOverview("b", filters));
    expect(key).not.toEqual(queryKeys.analyticsOverview("a", { ...filters, groupBy: "month" }));
    expect(key).not.toEqual(queryKeys.analyticsOverview("a", { ...filters, lowStockThreshold: "0" }));
  });

  it("detail keys are per id", () => {
    expect(queryKeys.order("a")).not.toEqual(queryKeys.order("b"));
  });
});
