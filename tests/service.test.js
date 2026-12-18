const { processOrder } = require('../src/orderProcessor');
const { authenticateRequest } = require('../src/authService');
const { generateSalesReport } = require('../src/reportGenerator');

describe('orderProcessor', () => {
  test('calculates VIP order with discount, VAT, and free shipping', () => {
    const items = [{ quantity: 2, unitPrice: 300000 }];

    const result = processOrder(items, 'vip', true);

    expect(result).toEqual({
      ok: true,
      subtotal: 600000,
      discount: 90000,
      tax: 56100,
      shippingCost: 0,
      total: 566100
    });
  });

  test('applies standard shipping for low-value regular orders', () => {
    const items = [{ quantity: 1, unitPrice: 100000 }];

    const result = processOrder(items, 'regular', false);

    expect(result.ok).toBe(true);
    expect(result.discount).toBe(0);
    expect(result.shippingCost).toBe(25000);
    expect(result.total).toBe(125000);
  });

  test('applies reduced shipping and member discount for mid-range member orders', () => {
    const items = [{ quantity: 3, unitPrice: 100000 }];

    const result = processOrder(items, 'member', false);

    expect(result.ok).toBe(true);
    expect(result.discount).toBe(15000);
    expect(result.shippingCost).toBe(15000);
    expect(result.total).toBe(300000);
  });

  test('applies high-tier discount for orders >= 1,000,000', () => {
    const items = [{ quantity: 2, unitPrice: 600000 }];

    const result = processOrder(items, 'vip', false);

    expect(result.ok).toBe(true);
    expect(result.discount).toBe(240000);
    expect(result.total).toBe(960000);
  });

  test('rejects empty order list', () => {
    const result = processOrder([], 'regular', false);

    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/empty/i);
  });

  test('rejects invalid item quantity or negative unit price', () => {
    const result = processOrder([{ quantity: 0, unitPrice: 50000 }], 'vip', false);

    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/invalid/i);
  });
});

describe('authService', () => {
  const testEnv = {
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD: 'test-admin-password',
    API_SECRET: 'test-api-secret'
  };

  test('authenticates superadmin when password and API token match env config', () => {
    const result = authenticateRequest(
      'admin',
      'test-admin-password',
      'test-api-secret',
      testEnv
    );

    expect(result.ok).toBe(true);
    expect(result.role).toBe('superadmin');
    expect(result.expiresIn).toBe(3600);
  });

  test('authenticates admin without API token', () => {
    const result = authenticateRequest('admin', 'test-admin-password', '', testEnv);

    expect(result.ok).toBe(true);
    expect(result.role).toBe('admin');
    expect(result.expiresIn).toBe(1800);
  });

  test('rejects admin login with wrong password', () => {
    const result = authenticateRequest('admin', 'wrong-pass', '', testEnv);

    expect(result.ok).toBe(false);
    expect(result.role).toBe('guest');
  });

  test('authenticates customer with valid password', () => {
    const result = authenticateRequest('budi', 'secret123', '', testEnv);

    expect(result.ok).toBe(true);
    expect(result.role).toBe('customer');
  });

  test('authenticates service role when standard user provides valid API token', () => {
    const result = authenticateRequest(
      'worker-bot',
      'secret123',
      'test-api-secret',
      testEnv
    );

    expect(result.ok).toBe(true);
    expect(result.role).toBe('service');
  });

  test('rejects missing username, missing password, and short password', () => {
    expect(authenticateRequest('', 'secret123', '', testEnv).ok).toBe(false);
    expect(authenticateRequest('budi', '', '', testEnv).ok).toBe(false);
    expect(authenticateRequest('budi', '123', '', testEnv).ok).toBe(false);
  });
});

describe('reportGenerator', () => {
  test('summarizes paid transactions and assigns MEDIUM tier', () => {
    const transactions = [
      { status: 'paid', amount: 700000 },
      { status: 'pending', amount: 300000 },
      { status: 'paid', amount: 500000 }
    ];

    const result = generateSalesReport(transactions);

    expect(result.ok).toBe(true);
    expect(result.count).toBe(2);
    expect(result.total).toBe(1200000);
    expect(result.tax).toBe(132000);
    expect(result.average).toBe(600000);
    expect(result.min).toBe(500000);
    expect(result.max).toBe(700000);
    expect(result.tier).toBe('MEDIUM');
    expect(result.text).toContain('SALES REPORT');
  });

  test('supports minAmount filter and assigns HIGH tier', () => {
    const transactions = [
      { status: 'paid', amount: 100000 },
      { status: 'paid', amount: 5500000 }
    ];

    const result = generateSalesReport(transactions, { minAmount: 500000 });

    expect(result.count).toBe(1);
    expect(result.tier).toBe('HIGH');
  });

  test('handles empty input and lists with no paid transactions', () => {
    expect(generateSalesReport([]).ok).toBe(false);

    const noPaid = generateSalesReport([{ status: 'cancelled', amount: 250000 }]);
    expect(noPaid.ok).toBe(true);
    expect(noPaid.count).toBe(0);
    expect(noPaid.tier).toBe('LOW');
  });
});
