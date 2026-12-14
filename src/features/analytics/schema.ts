import { z } from "zod";

// Response structure follows AdminAnalyticsOverview in the finalized OpenAPI.
export const analyticsOverviewSchema = z.object({
  range: z.object({
    from: z.string().min(10).max(10).regex(/^(?!0000)[0-9]{4}-[0-9]{2}-[0-9]{2}$/),
    to: z.string().min(10).max(10).regex(/^(?!0000)[0-9]{4}-[0-9]{2}-[0-9]{2}$/),
    groupBy: z.enum(["day", "month"]),
    lowStockThreshold: z.number().int().min(0).max(9007199254740991),
    timeZone: z.literal("Asia/Damascus"),
    startUtc: z.string(),
    endUtcExclusive: z.string(),
  }),
  currency: z.literal("SYP"),
  generatedAt: z.string(),
  overview: z.object({
    productCount: z.number().int().min(0),
    orderCount: z.number().int().min(0),
    customRequestCount: z.number().int().min(0),
    requestsAwaitingReview: z.number().int().min(0),
  }),
  orders: z.object({
    createdCount: z.number().int().min(0),
    nonCancelledOrderValue: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    byStatus: z.object({
      PENDING_PAYMENT: z.number().int().min(0),
      CONFIRMED: z.number().int().min(0),
      IN_PROGRESS: z.number().int().min(0),
      READY_FOR_DELIVERY: z.number().int().min(0),
      SHIPPED: z.number().int().min(0),
      DELIVERED: z.number().int().min(0),
      CANCELLED: z.number().int().min(0),
    }),
  }),
  payments: z.object({
    paidOrderCount: z.number().int().min(0),
    successfulMockAttempts: z.number().int().min(0),
    failedMockAttempts: z.number().int().min(0),
    successfulPaymentAmount: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    averagePaidOrderValue: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/).nullable(),
  }),
  sales: z.object({
    merchandiseSubtotal: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    shippingFees: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    catalogMerchandiseSales: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    customMerchandiseSales: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
  }),
  costs: z.object({
    knownEstimatedCosts: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    paidLineCount: z.number().int().min(0),
    missingCostLineCount: z.number().int().min(0),
    costCoveragePercent: z.number().min(0).max(100),
    estimatedGrossProfit: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/).nullable(),
  }),
  customRequests: z.object({
    createdCount: z.number().int().min(0),
    byStatus: z.object({
      SUBMITTED: z.number().int().min(0),
      UNDER_REVIEW: z.number().int().min(0),
      NEEDS_INFO: z.number().int().min(0),
      REJECTED: z.number().int().min(0),
      QUOTED: z.number().int().min(0),
    }),
  }),
  timeSeries: z.array(z.object({
    date: z.string().min(10).max(10).regex(/^(?!0000)[0-9]{4}-[0-9]{2}-[0-9]{2}$/),
    orderCount: z.number().int().min(0),
    nonCancelledOrderValue: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    paidOrderCount: z.number().int().min(0),
    merchandiseSales: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
    successfulMockAttempts: z.number().int().min(0),
    successfulMockPaymentAmount: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
  })).min(1).max(366),
  topProducts: z.array(z.object({
    productId: z.string(),
    title: z.string(),
    unitsSold: z.number().int().min(0),
    merchandiseSales: z.string().regex(/^-?[0-9]+[.][0-9]{2}$/),
  })).max(5),
  inventory: z.object({
    inStockVariantCount: z.number().int().min(0),
    totalStock: z.number().int().min(0),
    lowStockCount: z.number().int().min(0),
    outOfStockCount: z.number().int().min(0),
    missingCostCount: z.number().int().min(0),
    lowStockDetails: z.array(z.object({
      variantId: z.string(),
      productId: z.string(),
      productTitle: z.string(),
      sku: z.string(),
      stockQuantity: z.number().int().min(1),
      missingCost: z.boolean(),
    })).max(20),
  }),
});

export type AnalyticsOverview = z.infer<typeof analyticsOverviewSchema>;
