const { p } = require('../src/orderProcessor');
const { chk } = require('../src/authService');
const { gen } = require('../src/reportGenerator');

describe('Baseline Order & Billing Service', () => {
  test('orderProcessor calculates VIP order with tax and free shipping', () => {
    const result = p([{ q: 2, pr: 300000 }], 'vip', true);
    expect(result.ok).toBe(true);
    expect(result.sub).toBe(600000);
    expect(result.disc).toBe(90000);
    expect(result.ship).toBe(0);
    expect(result.tax).toBe(56100);
    expect(result.total).toBe(566100);
  });

  test('orderProcessor rejects empty order list', () => {
    const result = p([], 'regular', false);
    expect(result.ok).toBe(false);
  });

  test('authService authenticates admin with valid password and token', () => {
    const result = chk('admin', 'admin12345', 'sk_live_hardcoded_secret_9988');
    expect(result.ok).toBe(true);
    expect(result.role).toBe('superadmin');
  });

  test('authService rejects short customer password', () => {
    const result = chk('budi', '123', '');
    expect(result.ok).toBe(false);
  });

  test('reportGenerator summarizes paid transactions', () => {
    const result = gen([
      { st: 'paid', amt: 700000 },
      { st: 'pending', amt: 300000 },
      { st: 'paid', amt: 500000 }
    ]);
    expect(result.ok).toBe(true);
    expect(result.cnt).toBe(2);
    expect(result.sum).toBe(1200000);
    expect(result.tier).toBe('MEDIUM');
  });
});
