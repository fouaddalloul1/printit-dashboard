import { CustomerAccount } from "@/components/customer-account";
import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { getApiErrorMessage } from "@/api/client";
import { useAdvanceOrder, useOrder } from "@/hooks/useOrder";
import { QueryError } from "@/components/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatDate,
  formatPrice,
  labelEnum,
  ORDER_SOURCE_AR,
  ORDER_STATUS_AR,
  shortId,
} from "@/lib/format";
import { Loader2Icon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { AdminOrderStatusInput } from "@/types/api";
import { allowedOrderTransitions } from "@/lib/order-transitions";

export function OrderDetailPage() {
  const { t, direction } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selection, setSelection] = useState<AdminOrderStatusInput["status"] | "">("");
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, error, refetch, isFetching } = useOrder(id);
  const mut = useAdvanceOrder(id);

  const advance = (body: Parameters<typeof mut.mutate>[0]) => {
    setActionError(null);
    mut.mutate(body, {
      onSuccess: () => setSelection(""),
      onError: (err) => { setActionError(getApiErrorMessage(err)); void refetch(); },
    });
  };

  if (isLoading) {
    return (
      <>
        <SiteHeader title="تفاصيل الطلب" />
        <div className="space-y-4 p-6" aria-busy="true">
          <Skeleton className="h-8 w-40" />
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <SiteHeader title="تفاصيل الطلب" />
        <QueryError
          message={t("تعذر تحميل الطلب.")}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      </>
    );
  }

  const options = allowedOrderTransitions(data);
  const next = selection && options.includes(selection) ? selection : options.length === 1 ? options[0] : undefined;

  return (
    <>
      <SiteHeader title={`طلب ${shortId(data.id)}`} />
      <div dir={direction} className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            {t("رجوع")}
          </Button>
          <Badge variant="secondary">
            {t(ORDER_STATUS_AR[data.status] ?? data.status)}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {formatDate(data.createdAt)}
          </span>
        </div>

        {actionError && (
          <p className="text-sm text-destructive" role="alert">
            {t(actionError)}
          </p>
        )}

        <CustomerAccount customer={data.customer} customerId={data.customerId} t={t} />
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('الملخص')}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <p>
                <span className="text-muted-foreground">{t('المصدر: ')}</span>
                {labelEnum(data.source, ORDER_SOURCE_AR)}
              </p>
              <p>
                <span className="text-muted-foreground">{t('المجموع الفرعي: ')}</span>
                {formatPrice(data.subtotal ?? data.subtotalMinor, data.currency, data.subtotal != null ? "major" : "minor")}
              </p>
              <p>
                <span className="text-muted-foreground">{t('الشحن: ')}</span>
                {formatPrice(data.shippingFee ?? data.shippingFeeMinor, data.currency, data.shippingFee != null ? "major" : "minor")}
              </p>
              <p className="font-medium">
                {t("الإجمالي:")} {formatPrice(data.total ?? data.totalMinor, data.currency, data.total != null ? "major" : "minor")}
              </p>
              {data.carrier && (
                <p>
                  <span className="text-muted-foreground">{t('الناقل: ')}</span>
                  {data.carrier}
                </p>
              )}
              {data.trackingNumber && (
                <p>
                  <span className="text-muted-foreground">{t('التتبع: ')}</span>
                  {data.trackingNumber}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("مستلم الشحنة وعنوانها")}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              {data.shippingAddress ? (
                <>
                  <p>{data.shippingAddress.recipientName ?? data.shippingAddress.fullName ?? "—"}</p>
                  <p>{data.shippingAddress.phone}</p>
                  <p>
                    {data.shippingAddress.city}
                    {data.shippingAddress.region
                      ? ` — ${data.shippingAddress.region}`
                      : ""}
                  </p>
                  <p>{data.shippingAddress.details ?? data.shippingAddress.street ?? "—"}</p>
                  {data.shippingAddress.deliveryNotes && (
                    <p className="text-muted-foreground">
                      {data.shippingAddress.deliveryNotes}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-muted-foreground">{t("لا يوجد عنوان شحن.")}</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('العناصر')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('العنوان')}</TableHead>
                  <TableHead>{t('الكمية')}</TableHead>
                  <TableHead>{t('سعر الوحدة')}</TableHead>
                  <TableHead>{t('المجموع')}</TableHead>
                  <TableHead>{t("تكلفة السطر التقديرية")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.titleSnapshot}</p>
                        <p className="text-xs text-muted-foreground">
                          {[item.materialSnapshot, item.colorSnapshot]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>
                      {formatPrice(item.unitPrice ?? item.unitPriceMinor, data.currency, item.unitPrice != null ? "major" : "minor")}
                    </TableCell>
                    <TableCell>
                      {formatPrice(item.lineTotal ?? item.lineTotalMinor, data.currency, item.lineTotal != null ? "major" : "minor")}
                    </TableCell>
                    <TableCell>{item.estimatedCost == null ? t("غير متاح") : formatPrice(item.estimatedCost, data.currency)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {options.length > 0 && (
          <Card><CardHeader><CardTitle className="text-base">{t("تحديث الحالة")}</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              <div className="grid gap-2"><Label htmlFor="order-status">{t("الحالة الجديدة")}</Label><select id="order-status" className="h-9 rounded-md border bg-background px-3 text-sm" value={next ?? ""} disabled={mut.isPending} onChange={e => setSelection(e.target.value as AdminOrderStatusInput["status"])}><option value="" disabled>{t("اختر الحالة")}</option>{options.map(status => <option key={status} value={status}>{t(ORDER_STATUS_AR[status])}</option>)}</select></div>
              <div className="flex items-end"><Button disabled={!next || mut.isPending} onClick={() => { if (next) advance({ status: next }); }}>{mut.isPending && <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />}{t("تحديث الحالة")}</Button></div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
