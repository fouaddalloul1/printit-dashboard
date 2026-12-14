import { CustomerSummaryCell } from "@/components/customer-account";
import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { listOrders } from "@/api/orders";
import { queryKeys } from "@/api/queryKeys";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice, ORDER_STATUS_AR } from "@/lib/format";
import { useLanguage } from "@/i18n/LanguageProvider";

const STATUSES = [
  { value: "", label: "الكل" },
  { value: "PENDING_PAYMENT", label: "بانتظار الدفع" },
  { value: "CONFIRMED", label: "مؤكد" },
  { value: "IN_PROGRESS", label: "قيد التحضير" },
  { value: "READY_FOR_DELIVERY", label: "جاهز للتسليم" },
  { value: "SHIPPED", label: "تم الشحن" },
  { value: "DELIVERED", label: "تم التسليم" },
  { value: "CANCELLED", label: "ملغى" },
];

export function OrdersPage() {
  const { t, direction } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const status = searchParams.get("status") || "";
  const limit = 20;

  const setFilters = useCallback(
    (next: { page?: number; status?: string }) => {
      const params = new URLSearchParams(searchParams);
      const p = next.page ?? page;
      const s = next.status !== undefined ? next.status : status;
      if (p <= 1) params.delete("page");
      else params.set("page", String(p));
      if (!s) params.delete("status");
      else params.set("status", s);
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams, page, status]
  );

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.orders({ page, status: status || "all" }),
    queryFn: () =>
      listOrders({ page, limit, status: status || undefined }),
    placeholderData: (prev) => prev,
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.pagination.total / limit))
    : 1;

  return (
    <>
      <SiteHeader title="الطلبات" />
      <div dir={direction} className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <Button
              key={s.value}
              size="sm"
              variant={status === s.value ? "default" : "outline"}
              onClick={() => setFilters({ status: s.value, page: 1 })}
            >
              {t(s.label)}
            </Button>
          ))}
        </div>

        {isLoading && (
          <div className="space-y-2 rounded-lg border bg-card p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
            <p className="text-sm text-destructive">{t("فشل التحميل. حاول مرة أخرى.")}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
              {t("إعادة المحاولة")}
            </Button>
          </div>
        )}

        {data && (
          <>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("المعرف")}</TableHead>
                    <TableHead>{t("حساب العميل")}</TableHead>
                    <TableHead>{t("المصدر")}</TableHead>
                    <TableHead>{t("الحالة")}</TableHead>
                    <TableHead>{t("الإجمالي")}</TableHead>
                    <TableHead>{t("التاريخ")}</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="text-center text-muted-foreground"
                      >
                        {t("لا توجد طلبات")}
                      </TableCell>
                    </TableRow>
                  )}
                  {data.data.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs">
                        <span dir="ltr">{o.id.slice(0, 8)}…</span>
                      </TableCell>
                      <TableCell><CustomerSummaryCell customer={o.customer} customerId={o.customerId} t={t} /></TableCell>
                      <TableCell>{o.source === "CUSTOM" ? t("مخصص") : t("كتالوج")}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {t(ORDER_STATUS_AR[o.status] ?? o.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {formatPrice(o.total ?? o.totalMinor, o.currency, o.total != null ? "major" : "minor")}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(o.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" render={<Link to={`/orders/${o.id}`} />}>{t("عرض")}</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {t("الإجمالي")}: {data.pagination.total}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setFilters({ page: page - 1 })}
                >
                  {t("السابق")}
                </Button>
                <span className="flex items-center text-sm">
                  {page} / {totalPages}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setFilters({ page: page + 1 })}
                >
                  {t("التالي")}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
