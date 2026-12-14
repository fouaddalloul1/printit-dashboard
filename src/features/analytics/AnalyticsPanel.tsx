import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Package, ShoppingBag, Printer, Layers3, ArrowLeft, ChartNoAxesCombined, TrendingUp, ChevronDown } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getAnalyticsOverview } from "@/api/analytics";
import { getApiErrorStatus } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/stores/auth-store";
import { ORDER_STATUS_AR, REQUEST_STATUS_AR } from "@/lib/format";
import { chartSeries, formatAnalyticsMoney, presetFilters, validateFilters, type AnalyticsFilters } from "./model";
import type { AnalyticsOverview } from "./schema";

const PRIMARY = "var(--chart-1)";
const SECONDARY = "var(--chart-2)";
const PIE_COLORS = ["var(--pie-1)", "var(--pie-2)", "var(--pie-3)", "var(--pie-4)", "var(--pie-5)", "var(--pie-6)", "var(--pie-7)"];
const TOOLTIP_PROPS: { contentStyle: CSSProperties; itemStyle: CSSProperties; labelStyle: CSSProperties } = {
  contentStyle: { direction: "inherit", borderRadius: 10, background: "var(--popover)", color: "var(--popover-foreground)", border: "1px solid var(--border)" },
  itemStyle: { color: "var(--popover-foreground)" },
  labelStyle: { textAlign: "start", color: "var(--popover-foreground)" },
};

const BAR_CURSOR = { fill: "var(--muted)", opacity: 0.5 };
const SELECT_STYLE = "h-8 max-w-full rounded-lg border border-input bg-card px-2 text-sm";

function Panel({ title, hint, children, wide = false }: { title: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return <Card className={`min-w-0 shadow-none ${wide ? "xl:col-span-2" : ""}`}>
    <CardHeader><CardTitle className="text-base">{title}</CardTitle>{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</CardHeader>
    <CardContent>{children}</CardContent>
  </Card>;
}

// Native disclosure keeps secondary information accessible without another dependency.
function Disclosure({ title, summary, children }: { title: string; summary?: string; children: ReactNode }) {
  return <details className="group/disclosure rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10">
    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-xl p-4 text-sm font-medium hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
      <span>{title}</span>{summary && <span className="text-xs font-normal text-muted-foreground">{summary}</span>}
      <ChevronDown className="ms-auto size-4 shrink-0 text-muted-foreground transition-transform group-open/disclosure:rotate-180" aria-hidden="true" />
    </summary>
    <div className="space-y-4 border-t p-4">{children}</div>
  </details>;
}

function MetricRows({ items }: { items: { label: string; value: string; hint?: string }[] }) {
  return <dl className="divide-y">{items.map(item => <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 text-sm">
    <dt className="min-w-0 text-muted-foreground">{item.label}{item.hint && <span className="block text-xs">{item.hint}</span>}</dt>
    <dd className="font-semibold tabular-nums"><bdi>{item.value}</bdi></dd>
  </div>)}</dl>;
}

export function AnalyticsPanel({ owner }: { owner: string }) {
  const { language } = useLanguage();
  const tr = (ar: string, en: string) => language === "ar" ? ar : en;
  const [draft, setDraft] = useState<AnalyticsFilters>(() => presetFilters(30));
  const [applied, setApplied] = useState<AnalyticsFilters>(draft);
  const invalid = validateFilters(draft);
  const query = useQuery({
    queryKey: queryKeys.analyticsOverview(owner, applied),
    queryFn: ({ signal }) => getAnalyticsOverview(applied, signal),
    enabled: !!owner,
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: false,
  });
  const status = getApiErrorStatus(query.error);
  const errorMessage = status === 401 ? tr("انتهت الجلسة. سجّل الدخول مجدداً.", "Session expired. Sign in again.")
    : status === 403 ? tr("يتطلب الوصول حساب أدمن موثّقاً.", "A verified admin account is required.")
    : status === 404 ? tr("واجهة التحليلات غير متاحة في إصدار الخادم الحالي.", "Analytics is unavailable on this backend version.")
    : status === 400 ? tr("رفض الخادم فلاتر التحليلات. راجع الفترة والحد.", "The server rejected the analytics filters. Check the range and threshold.")
    : status === 429 ? tr("طلبات كثيرة. حاول لاحقاً.", "Too many requests. Try again later.")
    : tr("تعذّر تحميل التحليلات أو أن استجابة الخادم غير مطابقة للعقد.", "Could not load analytics or the response did not match the contract.");
  const choosePreset = (days: 7 | 30 | 365) => {
    const next = { ...presetFilters(days), lowStockThreshold: draft.lowStockThreshold };
    setDraft(next);
    if (!validateFilters(next)) setApplied(next);
  };
  const validationMessage = invalid === "date" ? tr("أدخل تاريخين صالحين.", "Enter two valid dates.")
    : invalid === "range" ? tr("يجب أن تكون الفترة مرتبة ولا تتجاوز 366 يوماً.", "Use an ordered range of at most 366 inclusive days.")
    : invalid === "threshold" ? tr("حد المخزون يجب أن يكون عدداً صحيحاً غير سالب.", "Stock threshold must be a nonnegative safe integer.")
    : invalid ? tr("اختر تجميعاً صالحاً.", "Select a valid grouping.") : null;

  const data = !query.isError ? query.data : undefined;
  const activePreset = ([7, 30, 365] as const).find(days => {
    const preset = presetFilters(days);
    return preset.from === applied.from && preset.to === applied.to && preset.groupBy === applied.groupBy;
  });

  return <section className="space-y-4">
    {query.isPending && <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl"/>)}</div>}
    {data && <OverviewCards data={data}/>}
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><ChartNoAxesCombined className="size-5 text-primary"/><h3 className="text-lg font-bold">{tr("تحليلات المتجر", "Store analytics")}</h3></div><div className="inline-flex flex-wrap rounded-lg border bg-card p-1" role="group" aria-label={tr("فترات سريعة", "Quick ranges")}>{([7, 30, 365] as const).map(days => <button key={days} type="button" aria-pressed={activePreset === days} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ${activePreset === days ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"}`} onClick={() => choosePreset(days)}>{tr(`آخر ${days} يوم`, `Last ${days} days`)}</button>)}</div></div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <span>{tr("الفترة", "Period")} <bdi>{applied.from} – {applied.to}</bdi> · {applied.groupBy === "day" ? tr("يومي", "Daily") : tr("شهري", "Monthly")} · {tr("توقيت دمشق", "Damascus time")}</span>
      <Button variant="ghost" size="sm" disabled={query.isFetching || !owner} onClick={() => void query.refetch()}>{tr("تحديث البيانات", "Refresh data")}</Button>
    </div>
    <Disclosure title={tr("فلاتر مخصصة", "Custom filters")} summary={tr("التواريخ، التجميع وحد المخزون", "Dates, grouping and stock threshold")}>
      <form className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-5" onSubmit={event => { event.preventDefault(); if (!invalid) { if (JSON.stringify(applied) === JSON.stringify(draft)) void query.refetch(); else setApplied({ ...draft }); } }}>
        <label className="space-y-1 text-sm"><span>{tr("من", "From")}</span><Input type="date" dir="ltr" value={draft.from} onChange={event => setDraft(old => ({ ...old, from: event.target.value }))} required /></label>
        <label className="space-y-1 text-sm"><span>{tr("إلى", "To")}</span><Input type="date" dir="ltr" value={draft.to} onChange={event => setDraft(old => ({ ...old, to: event.target.value }))} required /></label>
        <label className="space-y-1 text-sm"><span>{tr("التجميع", "Grouping")}</span><select className="h-8 w-full rounded-lg border border-input bg-card px-2 text-sm" value={draft.groupBy} onChange={event => setDraft(old => ({ ...old, groupBy: event.target.value === "month" ? "month" : "day" }))}><option value="day">{tr("يومي", "Daily")}</option><option value="month">{tr("شهري", "Monthly")}</option></select></label>
        <label className="space-y-1 text-sm"><span>{tr("حد المخزون المنخفض", "Low-stock threshold")}</span><Input type="text" inputMode="numeric" dir="ltr" value={draft.lowStockThreshold} onChange={event => setDraft(old => ({ ...old, lowStockThreshold: event.target.value }))} required /></label>
        <Button type="submit" disabled={!!invalid || !owner}>{tr("تطبيق الفلاتر", "Apply filters")}</Button>
      </form>
      <p className="text-xs text-muted-foreground">{tr("الفترة شاملة لليومين بتوقيت دمشق (حتى 366 يوماً).", "Both dates inclusive in Asia/Damascus (up to 366 days).")}</p>
    </Disclosure>
    {validationMessage && <p role="alert" className="text-sm text-destructive">{validationMessage}</p>}
    {query.isFetching && <p role="status" className="text-xs text-muted-foreground">{tr("جارٍ تحديث التحليلات…", "Loading analytics…")}</p>}
    {query.isError && <div role="alert" className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"><p>{errorMessage}</p>{status === 401 ? <Link to="/login" className="underline" onClick={() => useAuthStore.setState({ user: null })}>{tr("تسجيل الدخول", "Sign in")}</Link> : status !== 403 && <Button variant="outline" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>{tr("إعادة المحاولة", "Retry")}</Button>}</div>}
    {data && <AnalyticsResults data={data}/>}
  </section>;
}

function OverviewCards({ data }: { data: AnalyticsOverview }) {
  const { language, t } = useLanguage();
  const tr = (ar: string, en: string) => language === "ar" ? ar : en;
  const n = (value: number) => value.toLocaleString(language === "ar" ? "ar-SY" : "en-US");
  const { overview } = data;
  const cards = [
    { label: t("إجمالي المنتجات"), value: overview.productCount, icon: Package, hint: tr("المنشورة وغير المنشورة", "Published and unpublished"), to: "/products" },
    { label: t("إجمالي الطلبات"), value: overview.orderCount, icon: ShoppingBag, hint: tr("كل الحالات والتواريخ", "All statuses and dates"), to: "/orders" },
    { label: t("طلبات طباعة قيد المتابعة"), value: overview.requestsAwaitingReview, icon: Printer, hint: tr("مقدمة أو قيد المراجعة الآن", "Currently submitted or under review"), to: "/requests" },
    { label: t("إجمالي طلبات الطباعة"), value: overview.customRequestCount, icon: Layers3, hint: tr("كل الحالات والتواريخ", "All statuses and dates"), to: "/requests" },
  ];
  return <div className="space-y-2">
    <p className="text-xs text-muted-foreground">{tr("نظرة عامة — جميع التواريخ والحالة الحالية", "Overview — all time and current state")}</p>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, icon: Icon, hint, to }) => <Card key={label} className="shadow-none"><CardContent className="flex items-start justify-between gap-2 p-5"><div className="space-y-2"><p className="text-sm text-muted-foreground">{label}</p><p className="text-3xl font-bold tabular-nums">{n(value)}</p><p className="text-xs text-muted-foreground">{hint}</p></div><div className="rounded-xl bg-primary/10 p-3 text-primary"><Icon className="size-5"/></div></CardContent><div className="border-t px-5 py-2"><Link to={to} className="inline-flex items-center gap-1 text-xs font-medium text-primary">{tr("عرض التفاصيل", "View details")}<ArrowLeft className="size-3"/></Link></div></Card>)}</section>
  </div>;
}

function AnalyticsResults({ data }: { data: AnalyticsOverview }) {
  const { language, t, direction } = useLanguage();
  const tr = (ar: string, en: string) => language === "ar" ? ar : en;
  const locale = language === "ar" ? "ar-SY" : "en-US";
  const n = (value: number) => value.toLocaleString(locale);
  const money = (value: string | null) => formatAnalyticsMoney(value, language);
  const chartMoney = (value: unknown) => `${Number(value).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tr("ل.س", "SYP")}`;
  const axisMoney = (value: number) => value.toLocaleString(locale, { notation: "compact" });
  const { orders, payments, sales, costs, customRequests, inventory, range } = data;
  const side = direction === "rtl" ? "right" : "left";
  const gradientId = useId();
  const [trend, setTrend] = useState<"nonCancelledOrderValue" | "merchandiseSales" | "successfulMockPaymentAmount">("nonCancelledOrderValue");
  const [activity, setActivity] = useState<"orderCount" | "paidOrderCount" | "successfulMockAttempts">("orderCount");
  const trendOptions = {
    nonCancelledOrderValue: { label: tr("قيمة الطلبات غير الملغاة", "Non-cancelled order value"), value: orders.nonCancelledOrderValue, hint: tr("حسب تاريخ إنشاء الطلب؛ تشمل الشحن والطلبات غير المدفوعة.", "By order creation date; includes shipping and unpaid orders.") },
    merchandiseSales: { label: tr("مبيعات البضائع المدفوعة تجريبياً", "Mock-paid merchandise sales"), value: sales.merchandiseSubtotal, hint: tr("حسب تاريخ نجاح الدفع، دون الشحن.", "By successful payment date, excluding shipping.") },
    successfulMockPaymentAmount: { label: tr("مبلغ الدفعات التجريبية الناجحة", "Successful mock payment amount"), value: payments.successfulPaymentAmount, hint: tr("حسب تاريخ نجاح المحاولة، تشمل الشحن.", "By successful attempt date, including shipping.") },
  };
  const activityOptions = {
    orderCount: { label: tr("الطلبات المنشأة", "Created orders"), value: orders.createdCount, hint: tr("حسب تاريخ الإنشاء، تشمل الملغاة.", "By creation date, including cancelled orders.") },
    paidOrderCount: { label: tr("الطلبات المدفوعة تجريبياً", "Mock-paid orders"), value: payments.paidOrderCount, hint: tr("طلبات مميزة حسب تاريخ نجاح الدفع.", "Distinct orders by successful payment date.") },
    successfulMockAttempts: { label: tr("محاولات الدفع التجريبي الناجحة", "Successful mock attempts"), value: payments.successfulMockAttempts, hint: tr("حسب تاريخ إنشاء المحاولة الناجحة.", "By successful attempt creation date.") },
  };
  const orderStatus = Object.entries(orders.byStatus).map(([status, value], i) => ({ status, name: t(ORDER_STATUS_AR[status] ?? status), value, color: PIE_COLORS[i] }));
  const series = chartSeries(data.timeSeries, range.groupBy);
  const emptyPeriod = orders.createdCount === 0 && payments.paidOrderCount === 0 && payments.successfulMockAttempts === 0 && payments.failedMockAttempts === 0 && customRequests.createdCount === 0;
  const profitHint = costs.paidLineCount === 0 ? tr("لا توجد بنود مدفوعة.", "No paid order lines.") : costs.missingCostLineCount > 0 ? tr("بعض تكاليف البنود غير معروفة.", "Some paid lines have unknown costs.") : tr("ليس صافي الربح.", "Not net profit.");
  const topProducts = data.topProducts.map(product => ({ ...product, amount: Number(product.merchandiseSales) }));

  return <div className="space-y-4">
    <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
      <span>{tr("كل عمليات الدفع تجريبية ولا تمثل أموالاً حقيقية.", "All payments are mock, not real money.")}</span>
      <span>{tr("آخر تحديث", "Generated")} <bdi>{new Date(data.generatedAt).toLocaleString(locale, { timeZone: range.timeZone })}</bdi></span>
    </div>
    {emptyPeriod && <p role="status" className="rounded-lg border bg-muted/40 p-3 text-sm">{tr("لا توجد حركة في هذه الفترة. تبقى بيانات المخزون والإجماليات العامة معروضة.", "No activity in this range. Current inventory and all-time counts remain visible.")}</p>}

    {/* Preserve the original two-column chart grid and theme-aware card styling. */}
    <div className="grid gap-4 xl:grid-cols-2">
      <Card className="min-w-0 shadow-none">
        <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
          <div className="min-w-0"><CardTitle className="text-base">{tr("قيمة الطلبات والمبيعات", "Order value and sales")}</CardTitle><p className="mt-1 text-xs text-muted-foreground">{trendOptions[trend].hint}</p></div>
          <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary"><TrendingUp className="size-4"/></div>
        </CardHeader>
        <CardContent>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="break-words text-2xl font-bold tabular-nums"><bdi>{money(trendOptions[trend].value)}</bdi></p>
            <select aria-label={tr("المؤشر المالي", "Financial metric")} className={SELECT_STYLE} value={trend} onChange={event => setTrend(event.target.value as typeof trend)}>
              {Object.entries(trendOptions).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
            </select>
          </div>
          <div className="h-[250px] w-full" dir="ltr"><ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={PRIMARY} stopOpacity={0.28}/><stop offset="95%" stopColor={PRIMARY} stopOpacity={0.02}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" minTickGap={24} tickLine={false} axisLine={false} tickMargin={10} fontSize={11}/><YAxis orientation={side} tickLine={false} axisLine={false} width={60} fontSize={10} tickFormatter={axisMoney}/>
              <Tooltip formatter={value => [chartMoney(value), trendOptions[trend].label]} {...TOOLTIP_PROPS}/>
              <Area type="monotone" dataKey={trend} stroke={PRIMARY} strokeWidth={2.5} fill={`url(#${gradientId})`} activeDot={{ r: 5, fill: SECONDARY, stroke: PRIMARY, strokeWidth: 2 }}/>
            </AreaChart>
          </ResponsiveContainer></div>
        </CardContent>
      </Card>
      <Card className="min-w-0 shadow-none">
        <CardHeader><CardTitle className="text-base">{tr("حركة الطلبات", "Order activity")}</CardTitle><p className="text-xs text-muted-foreground">{activityOptions[activity].hint}</p></CardHeader>
        <CardContent>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-2xl font-bold tabular-nums">{n(activityOptions[activity].value)}</p>
            <select aria-label={tr("مؤشر الحركة", "Activity metric")} className={SELECT_STYLE} value={activity} onChange={event => setActivity(event.target.value as typeof activity)}>{Object.entries(activityOptions).map(([key,item]) => <option key={key} value={key}>{item.label}</option>)}</select>
          </div>
          <div className="h-[250px] w-full" dir="ltr"><ResponsiveContainer width="100%" height="100%"><BarChart data={series} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" minTickGap={24} tickLine={false} axisLine={false} tickMargin={10} fontSize={11}/><YAxis orientation={side} allowDecimals={false} tickLine={false} axisLine={false} width={36} fontSize={11}/>
            <Tooltip formatter={value => [Number(value), activityOptions[activity].label]} {...TOOLTIP_PROPS} cursor={BAR_CURSOR}/><Bar dataKey={activity} fill={SECONDARY} radius={[5, 5, 0, 0]} maxBarSize={24}/>
          </BarChart></ResponsiveContainer></div>
        </CardContent>
      </Card>
      <Panel title={tr("توزيع حالات الطلبات", "Order status breakdown")} hint={tr("الحالة الحالية للطلبات المنشأة خلال الفترة، تشمل الملغاة.", "Current status of orders created in range, including cancelled.")}>
        <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {orders.createdCount > 0 ? <div className="h-[220px] min-w-0"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={orderStatus.filter(item => item.value > 0)} dataKey="value" nameKey="name" innerRadius={55} outerRadius={86} paddingAngle={3} stroke="none">{orderStatus.filter(item => item.value > 0).map(item => <Cell key={item.status} fill={item.color}/>)}</Pie><Tooltip formatter={value => [Number(value), tr("طلب", "Orders")]} {...TOOLTIP_PROPS}/></PieChart></ResponsiveContainer></div> : <p className="py-8 text-center text-sm text-muted-foreground">{tr("لا توجد طلبات ضمن الفترة.", "No orders in range.")}</p>}
          <dl className="space-y-2">{orderStatus.map(item => <div key={item.status} className="flex items-center justify-between gap-2 text-sm"><dt className="flex min-w-0 items-center gap-2 text-muted-foreground"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }}/>{item.name}</dt><dd className="font-semibold tabular-nums">{n(item.value)}</dd></div>)}</dl>
        </div>
      </Panel>
      <Panel title={tr("المنتجات الأكثر مبيعاً", "Top-selling products")} hint={tr("أعلى 5 منتجات كتالوج حسب مبيعات البضائع المدفوعة تجريبياً، دون الشحن.", "Top five paid catalog products by merchandise sales, excluding shipping.")}>
        {topProducts.length ? <>
          <div className="h-[250px] w-full" dir="ltr"><ResponsiveContainer width="100%" height="100%"><BarChart data={topProducts} layout="vertical" margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tickLine={false} axisLine={false} fontSize={11} tickFormatter={axisMoney}/><YAxis type="category" dataKey="title" orientation={side} width={110} tickLine={false} axisLine={false} fontSize={11} tickFormatter={(value: string) => value.length > 18 ? `${value.slice(0, 18)}…` : value}/><Tooltip formatter={value => [chartMoney(value), tr("مبيعات البضائع", "Merchandise sales")]} {...TOOLTIP_PROPS} cursor={BAR_CURSOR}/><Bar dataKey="amount" fill={PRIMARY} radius={[5, 0, 0, 5]} maxBarSize={24}/>
          </BarChart></ResponsiveContainer></div>
          <details className="mt-2 border-t pt-2"><summary className="cursor-pointer text-xs font-medium text-primary">{tr("تفاصيل المنتجات والكميات", "Product details and units")}</summary>
            <div className="mt-2 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-muted-foreground"><th className="p-2 text-start">{tr("المنتج", "Product")}</th><th className="p-2 text-start">{tr("الوحدات", "Units")}</th><th className="p-2 text-start">{tr("المبيعات", "Sales")}</th></tr></thead><tbody>{data.topProducts.map(product => <tr key={product.productId} className="border-b last:border-0"><td className="p-2"><Link className="text-primary hover:underline" to={`/products/${product.productId}`}>{product.title}</Link></td><td className="p-2 tabular-nums">{n(product.unitsSold)}</td><td className="p-2 tabular-nums"><bdi>{money(product.merchandiseSales)}</bdi></td></tr>)}</tbody></table></div>
          </details>
        </> : <p className="py-16 text-center text-sm text-muted-foreground">{tr("لا توجد مبيعات كتالوج مدفوعة في الفترة.", "No paid catalog sales in range.")}</p>}
      </Panel>
      <Panel title={tr("طلبات الطباعة المخصصة", "Custom print requests")} hint={`${tr("الحالة الحالية للطلبات المنشأة خلال الفترة", "Current status of requests created in range")} · ${n(customRequests.createdCount)}`} wide>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{Object.entries(customRequests.byStatus).map(([status,value], index) => <div key={status} className="rounded-xl border bg-card p-4"><div className="mb-3 flex items-center justify-between gap-2"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: PIE_COLORS[index] }}/><span className="text-xs text-muted-foreground">{t(REQUEST_STATUS_AR[status] ?? status)}</span></div><p className="text-2xl font-bold tabular-nums">{n(value)}</p></div>)}</div>
      </Panel>
    </div>

    {/* Secondary totals remain authoritative, but are no longer separate panels. */}
    <Card className="shadow-none">
      <CardHeader><CardTitle className="text-base">{tr("الملخص المالي للفترة", "Period financial summary")}</CardTitle><p className="text-xs text-muted-foreground">{tr("حسب تاريخ نجاح الدفع التجريبي؛ الربح تقديري وليس صافياً.", "By successful mock payment date; estimated gross profit, not net profit.")}</p></CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-3 sm:divide-x rtl:divide-x-reverse">
        {[{ label: tr("مبيعات البضائع (دون الشحن)", "Merchandise sales (excl. shipping)"), value: money(sales.merchandiseSubtotal) }, { label: tr("مبلغ الدفع التجريبي الناجح", "Successful mock payment amount"), value: money(payments.successfulPaymentAmount) }, { label: tr("الربح الإجمالي التقديري", "Estimated gross profit"), value: money(costs.estimatedGrossProfit), hint: profitHint }].map(item => <div key={item.label} className="min-w-0 sm:px-3"><p className="text-xs text-muted-foreground">{item.label}</p><p className="mt-1 break-words text-xl font-bold tabular-nums"><bdi>{item.value}</bdi></p>{item.hint && <p className="text-xs text-muted-foreground">{item.hint}</p>}</div>)}
      </CardContent>
    </Card>
    <Disclosure title={tr("تفاصيل المدفوعات والمبيعات والتكاليف", "Payment, sales and cost details")} summary={`${tr("تغطية التكلفة", "Cost coverage")}: ${n(costs.costCoveragePercent)}%`}>
      <div className="grid gap-4 lg:grid-cols-3">
        <div><h4 className="font-semibold">{tr("الدفع التجريبي", "Mock payments")}</h4><MetricRows items={[{label:tr("الطلبات المدفوعة تجريبياً", "Mock-paid orders"),value:n(payments.paidOrderCount)},{label:tr("محاولات ناجحة", "Successful mock attempts"),value:n(payments.successfulMockAttempts)},{label:tr("محاولات فاشلة", "Failed mock attempts"),value:n(payments.failedMockAttempts)},{label:tr("متوسط قيمة الطلب المدفوع", "Average paid order value"),value:money(payments.averagePaidOrderValue),hint:tr("يشمل الشحن", "Includes shipping")}]}/></div>
        <div><h4 className="font-semibold">{tr("المبيعات المدفوعة تجريبياً", "Mock-paid sales")}</h4><MetricRows items={[{label:tr("رسوم الشحن", "Shipping fees"),value:money(sales.shippingFees)},{label:tr("مبيعات الكتالوج", "Catalog merchandise sales"),value:money(sales.catalogMerchandiseSales)},{label:tr("مبيعات التصنيع المخصص", "Custom merchandise sales"),value:money(sales.customMerchandiseSales)}]}/><p className="text-xs text-muted-foreground">{tr("مبيعات البضائع لا تشمل رسوم الشحن.", "Merchandise sales exclude shipping fees.")}</p></div>
        <div><h4 className="font-semibold">{tr("التكاليف التقديرية", "Estimated costs")}</h4><MetricRows items={[{label:tr("التكاليف المعروفة", "Known estimated costs"),value:money(costs.knownEstimatedCosts),hint:tr("قد تكون جزئية؛ تشمل كمية البند بالفعل.", "May be partial; already includes line quantity.")},{label:tr("عدد البنود المدفوعة", "Paid line count"),value:n(costs.paidLineCount)},{label:tr("بنود بلا تكلفة", "Lines missing cost"),value:n(costs.missingCostLineCount)},{label:tr("تغطية بيانات التكلفة", "Cost coverage"),value:`${n(costs.costCoveragePercent)}%`}]}/></div>
      </div>
    </Disclosure>
    <Disclosure title={tr("المخزون الحالي", "Current inventory")} summary={`${tr("منخفض", "Low stock")}: ${n(inventory.lowStockCount)} · ${tr("نافد", "Out of stock")}: ${n(inventory.outOfStockCount)}`}>
      <p className="text-xs text-muted-foreground">{tr("متغيرات IN_STOCK النشطة للمنتجات المنشورة فقط، غير مقيّدة بالفترة. حد المخزون المنخفض", "Active IN_STOCK variants of published products only, independent of date range. Low-stock threshold")}: {n(range.lowStockThreshold)}</p>
      <MetricRows items={[{label:tr("متغيرات المخزون (تشمل النافدة)", "Eligible variants (including zero stock)"),value:n(inventory.inStockVariantCount)},{label:tr("إجمالي وحدات المخزون", "Total stock units"),value:n(inventory.totalStock)},{label:tr("متغيرات منخفضة المخزون", "Low-stock variants"),value:n(inventory.lowStockCount)},{label:tr("متغيرات نافدة", "Out-of-stock variants"),value:n(inventory.outOfStockCount)},{label:tr("متغيرات بلا تكلفة وحدة", "Variants missing unit cost"),value:n(inventory.missingCostCount)}]}/>
      <h4 className="font-semibold">{tr("تفاصيل المخزون المنخفض (حتى 20)", "Low-stock details (up to 20)")}</h4>
      {inventory.lowStockDetails.length ? <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-muted-foreground"><th className="p-2 text-start">{tr("المنتج", "Product")}</th><th className="p-2 text-start">SKU</th><th className="p-2 text-start">{tr("الكمية", "Quantity")}</th><th className="p-2 text-start">{tr("بيانات التكلفة", "Cost data")}</th></tr></thead><tbody>{inventory.lowStockDetails.map(item => <tr key={item.variantId} className="border-b last:border-0"><td className="p-2"><Link className="text-primary hover:underline" to={`/products/${item.productId}`}>{item.productTitle}</Link></td><td className="p-2"><bdi>{item.sku}</bdi></td><td className="p-2 tabular-nums">{n(item.stockQuantity)}</td><td className="p-2">{item.missingCost ? tr("غير معروفة", "Missing") : tr("متوفرة", "Known")}</td></tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">{tr("لا توجد متغيرات بمخزون موجب ضمن الحد.", "No variants with positive stock within the threshold.")}</p>}
    </Disclosure>
  </div>;
}
