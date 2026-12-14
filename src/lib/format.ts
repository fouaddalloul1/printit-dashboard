/** Format a decimal price string or number for display (SYP). */
export function formatPrice(
  value: string | number | null | undefined,
  currency = "SYP",
  unit: "major" | "minor" = "major"
): string {
  const locale =
    typeof document !== "undefined" && document.documentElement.lang === "en"
      ? "en-US"
      : "ar-SY";

  let num = 0;
  if (typeof value === "number") {
    num = value;
  } else if (typeof value === "string" && value.trim() !== "") {
    num = parseFloat(value);
  }

  if (!Number.isFinite(num)) num = 0;
  if (unit === "minor") num /= 100;

  const formatted = num.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const label =
    currency === "SYP"
      ? locale === "en-US"
        ? "SYP"
        : "ل.س"
      : currency;

  return `${formatted} ${label}`;
}

/** Convert user input (e.g. 150 or "150.5") to API decimal string "150.00" */
export function toPriceString(value: string | number): string {
  const n = typeof value === "number" ? value : parseFloat(String(value).replace(",", "."));
  if (Number.isNaN(n) || n < 0) return "0.00";
  return n.toFixed(2);
}

export function formatDate(iso: string): string {
  try {
    const locale =
      typeof document !== "undefined" && document.documentElement.lang === "en"
        ? "en-US"
        : "ar-SY";
    return new Date(iso).toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export const REQUEST_STATUS_AR: Record<string, string> = {
  SUBMITTED: "مُقدَّم",
  UNDER_REVIEW: "قيد المراجعة",
  NEEDS_INFO: "يحتاج معلومات",
  QUOTED: "تم التسعير",
  REJECTED: "مرفوض",
};

export const ORDER_STATUS_AR: Record<string, string> = {
  PENDING_PAYMENT: "بانتظار الدفع",
  CONFIRMED: "مؤكد",
  IN_PROGRESS: "قيد التحضير",
  READY_FOR_DELIVERY: "جاهز للتسليم",
  SHIPPED: "تم الشحن",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغى",
};

/** Custom-request type labels shown in admin UI. */
export const REQUEST_TYPE_AR: Record<string, string> = {
  BROKEN_PART: "قطعة مكسورة",
  FROM_IMAGE: "من صورة",
  CATALOG: "من الكتالوج",
  CUSTOM: "مخصص",
};

/** Translate a known enum value; fall back to a humanized raw string. */
export function labelEnum(
  value: string | null | undefined,
  map: Record<string, string>
): string {
  if (!value) return "—";
  return map[value] ?? value.replace(/_/g, " ");
}

/** Order origin: catalog checkout vs. a quoted custom request. */
export const ORDER_SOURCE_AR: Record<string, string> = {
  CATALOG: "كتالوج",
  CUSTOM: "مخصص",
};

/** Variant availability mode. */
export const FULFILLMENT_MODE_AR: Record<string, string> = {
  IN_STOCK: "متوفر في المخزون",
  MADE_TO_ORDER: "حسب الطلب",
};

/** Short, readable form of a UUID for lists and headers. */
export function shortId(id: string, length = 8): string {
  return id.slice(0, length).toUpperCase();
}
