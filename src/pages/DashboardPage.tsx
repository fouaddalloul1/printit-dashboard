import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Link } from "react-router";
import { queryKeys } from "@/api/queryKeys";
import { listOrders } from "@/api/orders";
import { listCustomRequests } from "@/api/requests";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, ORDER_STATUS_AR, REQUEST_STATUS_AR } from "@/lib/format";
import type { CustomRequest } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/stores/auth-store";
import { AnalyticsPanel } from "@/features/analytics/AnalyticsPanel";

export function DashboardPage() {
  const { t, direction } = useLanguage();
  const owner = useAuthStore(s => s.user?.id ?? "");
  const orders = useQuery({ queryKey: queryKeys.latest("orders", owner), queryFn: () => listOrders({ page: 1, limit: 100 }), enabled: !!owner });
  const requests = useQuery({ queryKey: queryKeys.latest("requests", owner), queryFn: () => listCustomRequests({ page: 1, limit: 100 }), enabled: !!owner });
  const allOrders = orders.data?.data ?? [];
  const allRequests = requests.data?.data ?? [];

  return <>
    <SiteHeader title="نظرة عامة" />
    <main className="flex-1 space-y-6 p-4 lg:p-6" dir={direction}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('مرحباً بك في Print It' )}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('إليك ملخص العمليات الإدارية وأداء متجرك.' )}</p>
        </div>
        <Badge variant="outline" className="gap-1.5 px-3 py-1"><span className="size-2 rounded-full bg-emerald-500" />{t('لوحة الإدارة')}</Badge>
      </div>

      <AnalyticsPanel key={owner} owner={owner} />

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="shadow-none"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">{t("أحدث الطلبات")}</CardTitle><Button variant="ghost" size="sm" render={<Link to="/orders" />}>{t('عرض الكل' )}</Button></CardHeader><CardContent>
          {orders.isLoading ? <Loader2 className="mx-auto my-8 size-5 animate-spin" /> : orders.isError ? <p className="py-8 text-center text-sm text-muted-foreground">{t('تعذر تحميل بيانات الطلبات.' )}</p> : allOrders.length ? <div className="space-y-4">{[...allOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map((order) => <Link key={order.id} to={`/orders/${order.id}`} className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"><div className="min-w-0"><p className="truncate text-sm font-medium" dir="ltr">#{order.id.slice(0, 8)}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(order.createdAt)}</p></div><div className="flex shrink-0 items-center gap-3"><Badge variant="secondary">{t(ORDER_STATUS_AR[order.status] ?? order.status)}</Badge><span className="text-sm font-semibold">{order.items.length} {t("منتجات")}</span></div></Link>)}</div> : <p className="py-8 text-center text-sm text-muted-foreground">{t('لا توجد طلبات حتى الآن.' )}</p>}
        </CardContent></Card>
        <Card className="shadow-none"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">{t("طلبات الطباعة المخصصة")}</CardTitle><Button variant="ghost" size="sm" render={<Link to="/requests" />}>{t('عرض الكل' )}</Button></CardHeader><CardContent>
          {requests.isLoading ? <Loader2 className="mx-auto my-8 size-5 animate-spin" /> : requests.isError ? <p className="py-8 text-center text-sm text-muted-foreground">{t("تعذر تحميل بيانات الطلبات.")}</p> : allRequests.length ? <div className="space-y-4">{[...allRequests].sort((a: CustomRequest, b: CustomRequest) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map((request) => <Link key={request.id} to={`/requests/${request.id}`} className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"><div className="min-w-0"><p className="truncate text-sm font-medium">{request.title}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(request.createdAt)}</p></div><Badge variant="secondary">{t(REQUEST_STATUS_AR[request.status] ?? request.status)}</Badge></Link>)}</div> : <p className="py-8 text-center text-sm text-muted-foreground">{t('لا توجد طلبات طباعة مخصصة.' )}</p>}
        </CardContent></Card>
      </section>
    </main>
  </>;
}
