import { api } from "./client";
import { analyticsParams, type AnalyticsFilters } from "@/features/analytics/model";
import { analyticsOverviewSchema } from "@/features/analytics/schema";

export async function getAnalyticsOverview(filters: AnalyticsFilters, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/admin/analytics/overview", { params: analyticsParams(filters), signal });
  return analyticsOverviewSchema.parse(data);
}
