export type AnalyticsFilters = {
  from: string;
  to: string;
  groupBy: "day" | "month";
  lowStockThreshold: string;
};

const DAY_MS = 86_400_000;

// Business calendar, independent of the browser's timezone.
export function damascusDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Damascus", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return `${part("year").padStart(4, "0")}-${part("month")}-${part("day")}`;
}

export function presetFilters(days: 7 | 30 | 365, now = new Date()): AnalyticsFilters {
  const to = damascusDate(now);
  const from = new Date(Date.parse(`${to}T00:00:00Z`) - (days - 1) * DAY_MS).toISOString().slice(0, 10);
  return { from, to, groupBy: days === 365 ? "month" : "day", lowStockThreshold: "5" };
}

function dateMillis(value: string): number | null {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value ? ms : null;
}

export function validateFilters(filters: AnalyticsFilters): "date" | "range" | "threshold" | "group" | null {
  const from = dateMillis(filters.from), to = dateMillis(filters.to);
  if (from === null || to === null) return "date";
  if (to < from || (to - from) / DAY_MS + 1 > 366) return "range";
  if (!/^\d+$/.test(filters.lowStockThreshold) || !Number.isSafeInteger(Number(filters.lowStockThreshold))) return "threshold";
  if (filters.groupBy !== "day" && filters.groupBy !== "month") return "group";
  return null;
}

export function analyticsParams(filters: AnalyticsFilters) {
  if (validateFilters(filters)) throw new Error("Invalid analytics filters");
  return { from: filters.from, to: filters.to, groupBy: filters.groupBy, lowStockThreshold: Number(filters.lowStockThreshold) };
}

// Exact display of decimal strings (including negative amounts and zero). Only
// chart coordinates need JS numbers; the displayed totals are never recomputed.
export function formatAnalyticsMoney(value: string | null, language: "ar" | "en"): string {
  if (value === null) return language === "ar" ? "غير متاح" : "Unavailable";
  const locale = language === "ar" ? "ar-SY" : "en-US";
  const [whole, fraction] = value.replace(/^-/, "").split(".");
  const integer = new Intl.NumberFormat(locale).format(BigInt(whole));
  const decimals = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false }).format(Number(fraction));
  const separator = new Intl.NumberFormat(locale).formatToParts(0.1).find(p => p.type === "decimal")?.value ?? ".";
  return `${value.startsWith("-") ? "−" : ""}${integer}${separator}${decimals} ${language === "ar" ? "ل.س" : "SYP"}`;
}

export type AnalyticsBucket = {
  date: string;
  orderCount: number;
  nonCancelledOrderValue: string;
  paidOrderCount: number;
  merchandiseSales: string;
  successfulMockAttempts: number;
  successfulMockPaymentAmount: string;
};

// Keep the backend's ordering and zero-filled buckets. Convert only plot
// coordinates to numbers, never derive totals or regroup timestamps locally.
export function chartSeries(buckets: readonly AnalyticsBucket[], groupBy: AnalyticsFilters["groupBy"]) {
  return buckets.map(bucket => ({
    ...bucket,
    label: groupBy === "month" ? bucket.date.slice(0, 7) : bucket.date,
    nonCancelledOrderValue: Number(bucket.nonCancelledOrderValue),
    merchandiseSales: Number(bucket.merchandiseSales),
    successfulMockPaymentAmount: Number(bucket.successfulMockPaymentAmount),
  }));
}
