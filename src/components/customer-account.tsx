import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminCustomerSummary } from "@/types/api";

type Props = { customer?: AdminCustomerSummary | null; customerId: string; t: (s: string) => string };
export function CustomerAccount({ customer, customerId, t }: Props) {
  return <Card><CardHeader><CardTitle className="text-base">{t("حساب العميل")}</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">
    {customer ? <><p><span className="text-muted-foreground">{t("اسم العميل")}: </span>{customer.fullName}</p><p><span className="text-muted-foreground">{t("البريد الإلكتروني")}: </span><bdi dir="ltr" className="break-all">{customer.email}</bdi></p><p><span className="text-muted-foreground">{t("هاتف العميل")}: </span><bdi dir="ltr">{customer.phone}</bdi></p></> : <p className="text-muted-foreground">{t("بيانات حساب العميل غير متاحة.")}</p>}
    <p className="text-muted-foreground">{t("معرف حساب العميل")}</p><p dir="ltr" className="break-all text-start font-mono">{customerId || customer?.id || "—"}</p>
  </CardContent></Card>;
}
export function CustomerSummaryCell({ customer, customerId, t }: Props) {
  return <div className="min-w-32 space-y-1"><p className="font-medium">{customer?.fullName ?? t("غير متاح")}</p>{customer ? <><p dir="ltr" className="break-all text-start text-xs text-muted-foreground">{customer.email}</p><p dir="ltr" className="text-start text-xs text-muted-foreground">{customer.phone}</p></> : <p dir="ltr" className="text-start text-xs text-muted-foreground" title={customerId}>{customerId.slice(0, 8)}…</p>}</div>;
}
