import type { Order, AdminOrderStatusInput } from "@/types/api";
type Target = AdminOrderStatusInput["status"];
export function allowedOrderTransitions(order: Pick<Order, "status" | "items">): Target[] {
  switch (order.status) {
    case "CONFIRMED": return order.items.length > 0 && order.items.every(item => (item.fulfillmentModeSnapshot ?? item.fulfillmentMode) === "IN_STOCK") ? ["IN_PROGRESS", "READY_FOR_DELIVERY"] : ["IN_PROGRESS"];
    case "IN_PROGRESS": return ["READY_FOR_DELIVERY"];
    case "READY_FOR_DELIVERY": return ["SHIPPED"];
    case "SHIPPED": return ["DELIVERED"];
    default: return [];
  }
}
