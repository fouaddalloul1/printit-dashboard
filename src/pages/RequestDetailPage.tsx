import { RequestChat } from "@/features/chat/RequestChat";
import { resumeReviewEnabled } from "@/features/realtime/config";
import { CustomerAccount } from "@/components/customer-account";
import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatDate,
  REQUEST_STATUS_AR,
  REQUEST_TYPE_AR,
  labelEnum,
} from "@/lib/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import {
  useCustomRequest,
  useCustomRequestMutations,
} from "@/hooks/useCustomRequest";
import { QuoteFormCard } from "@/features/request/QuoteFormCard";
import { QueryError } from "@/components/query-error";
import { swapToPlaceholder } from "@/lib/placeholder";

export function RequestDetailPage() {
  const { t, direction } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch, isFetching } = useCustomRequest(id);
  const { reviewMut, quoteMut, getError } = useCustomRequestMutations(id);

  const [reviewNote, setReviewNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <>
        <SiteHeader title={t("تفاصيل الطلب")} />
        <div className="space-y-4 p-6">
          <Skeleton className="h-8 w-40" />
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        </div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <SiteHeader title={t("تفاصيل الطلب")} />
        <QueryError
          message={t("تعذر تحميل الطلب.")}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      </>
    );
  }

  const runReview = (body: Parameters<typeof reviewMut.mutate>[0]) => {
    setActionError(null);
    reviewMut.mutate(body, {
      onError: (err) => setActionError(getError(err)),
    });
  };

  return (
    <>
      <SiteHeader title={data.title} />
      <div dir={direction} className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            {t("رجوع")}
          </Button>
          <Badge variant="secondary">
            {t(REQUEST_STATUS_AR[data.status] ?? data.status)}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {formatDate(data.createdAt)}
          </span>
        </div>

        {error && <p role="alert" className="text-sm text-destructive">{t("تعذر تحميل الطلب.")} <button type="button" className="underline" onClick={() => void refetch()}>{t("إعادة المحاولة")}</button></p>}

        {actionError && (
          <p className="text-sm text-destructive" role="alert">
            {t(actionError)}
          </p>
        )}

        <CustomerAccount customer={data.customer} customerId={data.customerId} t={t} />
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("معلومات الطلب")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <p>
                <span className="text-muted-foreground">{t("النوع: ")}</span>
                {labelEnum(data.type, REQUEST_TYPE_AR)}
              </p>
              <p>
                <span className="text-muted-foreground">{t("الكمية: ")}</span>
                {data.quantity}
              </p>
              <p>
                <span className="text-muted-foreground">
                  {t("المادة المفضلة: ")}
                </span>
                {data.preferredMaterial || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">
                  {t("اللون المفضل: ")}
                </span>
                {data.preferredColor || "—"}
              </p>
              {data.measurements && (
                <p>
                  <span className="text-muted-foreground">
                    {t("القياسات (مم): ")}
                  </span>
                  {(
                    [
                      ["الطول", data.measurements.lengthMm],
                      ["العرض", data.measurements.widthMm],
                      ["الارتفاع", data.measurements.heightMm],
                      ["السماكة", data.measurements.thicknessMm],
                      ["قطر الثقب", data.measurements.holeDiameterMm],
                    ] as const
                  )
                    .filter(([, value]) => value != null)
                    .map(([label, value]) => `${t(label)} ${value}`)
                    .join(" · ") || "—"}
                </p>
              )}
              <p className="whitespace-pre-wrap pt-2">{data.description}</p>
              {data.reviewNote && (
                <p className="text-amber-700 dark:text-amber-400">
                  {t("ملاحظة المراجعة: ")}
                  {data.reviewNote}
                </p>
              )}
              {data.rejectionReason && (
                <p className="text-destructive">
                  {t("سبب الرفض: ")}
                  {data.rejectionReason}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("الصور")} ({data.attachments.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {data.attachments.map((a) => (
                <a
                  key={a.id}
                  href={a.contentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group block w-28 overflow-hidden rounded-lg border"
                  title={a.fileName}
                >
                  <img
                    src={a.contentUrl}
                    alt={a.fileName}
                    width={112}
                    height={112}
                    loading="lazy"
                    className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                    onError={swapToPlaceholder}
                  />
                  <span className="block truncate px-2 py-1 text-xs">
                    {a.fileName}
                  </span>
                </a>
              ))}
              {data.attachments.length === 0 && (
                <span className="text-sm text-muted-foreground">
                  {t("لا صور")}
                </span>
              )}
            </CardContent>
          </Card>
        </div>

        {data.status === "SUBMITTED" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("بدء المراجعة")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                disabled={reviewMut.isPending}
                onClick={() => runReview({ status: "UNDER_REVIEW" })}
              >
                {t("بدء المراجعة")}
              </Button>
            </CardContent>
          </Card>
        )}

        {data.status === "UNDER_REVIEW" && (
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {t("طلب معلومات إضافية")}
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="grid gap-2">
                  <Label htmlFor="review-note">{t("الملاحظة للزبون")}</Label>
                  <Input
                    id="review-note"
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder={t("ما الذي ينقص؟")}
                  />
                </div>
                <Button
                  variant="secondary"
                  disabled={!reviewNote.trim() || reviewMut.isPending}
                  onClick={() =>
                    runReview({
                      status: "NEEDS_INFO",
                      reviewNote: reviewNote.trim(),
                    })
                  }
                >
                  {t("إرسال طلب معلومات")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("رفض الطلب")}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="grid gap-2">
                  <Label htmlFor="reject-reason">{t("سبب الرفض")}</Label>
                  <Input
                    id="reject-reason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                </div>
                <Button
                  variant="destructive"
                  disabled={!rejectionReason.trim() || reviewMut.isPending}
                  onClick={() =>
                    runReview({
                      status: "REJECTED",
                      rejectionReason: rejectionReason.trim(),
                    })
                  }
                >
                  {t("رفض")}
                </Button>
              </CardContent>
            </Card>

            <QuoteFormCard
              t={t}
              requestQuantity={data.quantity}
              pending={quoteMut.isPending}
              onSubmit={(body) => {
                setActionError(null);
                quoteMut.mutate(body, {
                  onError: (err) => setActionError(getError(err)),
                });
              }}
            />
          </div>
        )}

        {data.status === "NEEDS_INFO" && resumeReviewEnabled && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("استئناف المراجعة")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                disabled={reviewMut.isPending}
                onClick={() => runReview({ status: "UNDER_REVIEW" })}
              >
                {t("العودة للمراجعة")}
              </Button>
            </CardContent>
          </Card>
        )}
        <RequestChat requestId={data.id} rejected={data.status === "REJECTED"} />
      </div>
    </>
  );
}
