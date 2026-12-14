import { api } from "./client";
import type {
  AdminOrderList,
  AdminOrderStatusInput,
  Order,
  OrderItem,
  Pagination,
} from "@/types/api";

function toMinor(value: string | number | null | undefined): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const parsed = typeof value === "number" ? value : parseFloat(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : undefined;
}

function normalizeItem(item: OrderItem): OrderItem {
  return {
    ...item,
    // The live API uses `title/material/color/fulfillmentMode`; the UI was
    // written against mock data that used the *Snapshot names.
    titleSnapshot: item.titleSnapshot ?? item.title ?? "—",
    materialSnapshot: item.materialSnapshot ?? item.material ?? undefined,
    colorSnapshot: item.colorSnapshot ?? item.color ?? undefined,
    fulfillmentModeSnapshot: item.fulfillmentModeSnapshot ?? item.fulfillmentMode,
    estimatedProductionDaysSnapshot:
      item.estimatedProductionDaysSnapshot ?? item.estimatedProductionDays ?? undefined,
    unitPriceMinor: item.unitPriceMinor ?? toMinor(item.unitPrice),
    lineTotalMinor: item.lineTotalMinor ?? toMinor(item.lineTotal),
  };
}

function normalizeOrder(order: Order): Order {
  return {
    ...order,
    items: (order.items ?? []).map(normalizeItem),
    subtotalMinor: order.subtotalMinor ?? toMinor(order.subtotal),
    shippingFeeMinor: order.shippingFeeMinor ?? toMinor(order.shippingFee),
    totalMinor: order.totalMinor ?? toMinor(order.total),
  };
}

function normalizePagination(pagination?: Partial<Pagination>): Pagination {
  return {
    page: Number(pagination?.page ?? 1),
    limit: Number(pagination?.limit ?? 20),
    total: Number(pagination?.total ?? 0),
  };
}

/** Fetch the authorized admin list; API failures must not look like an empty store. */
export async function listOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<AdminOrderList> {
  const page = Math.max(1, params?.page ?? 1);
  const limit = Math.min(100, Math.max(1, params?.limit ?? 20));

  const { data } = await api.get<AdminOrderList>("/admin/orders", {
    params: { page, limit, ...(params?.status ? { status: params.status } : {}) },
  });
  return {
    ...data,
    data: (data.data ?? []).map(normalizeOrder),
    pagination: normalizePagination(data.pagination),
  };
}

export async function getOrder(id: string): Promise<Order> {
  const { data } = await api.get<Order>(`/admin/orders/${id}`);
  return normalizeOrder(data);
}

export async function advanceOrder(
  id: string,
  body: AdminOrderStatusInput
): Promise<Order> {
  const { data } = await api.patch<Order>(`/admin/orders/${id}`, body);
  return normalizeOrder(data);
}
