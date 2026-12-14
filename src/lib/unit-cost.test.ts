import { describe, expect, it } from 'vitest';
import { normalizeUnitCost, validUnitCost } from './unit-cost';
describe('unit cost', () => {
  it('preserves unknown vs zero', () => { expect(normalizeUnitCost('')).toBeNull(); expect(normalizeUnitCost('0')).toBe('0.00'); });
  it('keeps decimal SYP without dividing by 100', () => { expect(normalizeUnitCost('75.5')).toBe('75.50'); expect(normalizeUnitCost('9999999999.99')).toBe('9999999999.99'); });
  it('rejects malformed, negative, excess precision and overflow', () => { for (const value of ['-1','1e2','Infinity','1.001','10000000000']) expect(validUnitCost(value)).toBe(false); });
});
