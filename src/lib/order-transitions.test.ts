import { describe, expect, it } from 'vitest';
import { allowedOrderTransitions } from './order-transitions';
import type { OrderItem } from '@/types/api';
const item = (mode: string): OrderItem => ({ id: 'i', orderId: 'o', sourceType: 'CATALOG', quantity: 1, titleSnapshot: 'Part', fulfillmentModeSnapshot: mode });
describe('documented admin fulfillment transitions', () => {
  it('allows catalog orders to skip manufacturing', () => expect(allowedOrderTransitions({ status: 'CONFIRMED', items: [item('IN_STOCK')] })).toEqual(['IN_PROGRESS','READY_FOR_DELIVERY']));
  it('does not skip if any line is custom or unknown', () => expect(allowedOrderTransitions({ status: 'CONFIRMED', items: [item('IN_STOCK'),item('MADE_TO_ORDER')] })).toEqual(['IN_PROGRESS']));
  it('allows forward steps only', () => { expect(allowedOrderTransitions({ status: 'IN_PROGRESS', items: [] })).toEqual(['READY_FOR_DELIVERY']); expect(allowedOrderTransitions({ status: 'READY_FOR_DELIVERY', items: [] })).toEqual(['SHIPPED']); expect(allowedOrderTransitions({ status: 'SHIPPED', items: [] })).toEqual(['DELIVERED']); });
  it('prevents transitions for unpaid or terminal orders', () => { expect(allowedOrderTransitions({ status: 'PENDING_PAYMENT', items: [] })).toEqual([]); expect(allowedOrderTransitions({ status: 'DELIVERED', items: [] })).toEqual([]); expect(allowedOrderTransitions({ status: 'CANCELLED', items: [] })).toEqual([]); });
});
