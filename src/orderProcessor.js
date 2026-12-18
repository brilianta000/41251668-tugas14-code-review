const TAX_RATE = 0.11;

const DISCOUNT_THRESHOLDS = {
  HIGH: 1000000,
  MEDIUM: 500000
};

const DISCOUNT_RATES = {
  vip: { high: 0.2, medium: 0.15, base: 0.1 },
  member: { high: 0.12, medium: 0.08, base: 0.05 },
  regular: { high: 0.05, medium: 0, base: 0 }
};

const SHIPPING_RULES = {
  FREE_THRESHOLD: 500000,
  REDUCED_THRESHOLD: 200000,
  REDUCED_FEE: 15000,
  STANDARD_FEE: 25000
};

/**
 * Validates order line items and calculates the gross subtotal.
 *
 * @param {Array<{ quantity: number, unitPrice: number }>} items - Order line items.
 * @returns {{ valid: boolean, subtotal?: number, message?: string }} Validation result and subtotal.
 */
function calculateSubtotal(items) {
  let subtotal = 0;

  for (const item of items) {
    if (!item || item.quantity <= 0 || item.unitPrice < 0) {
      return { valid: false, message: 'Invalid order item quantity or unit price' };
    }
    subtotal += item.quantity * item.unitPrice;
  }

  return { valid: true, subtotal };
}

/**
 * Calculates discount amount based on customer tier and order subtotal.
 *
 * @param {number} subtotal - Gross order subtotal before discount.
 * @param {string} customerTier - Customer membership tier ('vip', 'member', or 'regular').
 * @returns {number} Computed discount amount.
 */
function calculateDiscount(subtotal, customerTier) {
  const tierRates = DISCOUNT_RATES[customerTier] || DISCOUNT_RATES.regular;

  if (subtotal >= DISCOUNT_THRESHOLDS.HIGH) {
    return subtotal * tierRates.high;
  }
  if (subtotal >= DISCOUNT_THRESHOLDS.MEDIUM) {
    return subtotal * tierRates.medium;
  }
  return subtotal * tierRates.base;
}

/**
 * Determines shipping cost based on discounted subtotal and customer tier.
 *
 * @param {number} discountedSubtotal - Subtotal after discount is applied.
 * @param {string} customerTier - Customer membership tier.
 * @returns {number} Shipping cost in IDR.
 */
function calculateShippingCost(discountedSubtotal, customerTier) {
  if (customerTier === 'vip' || discountedSubtotal >= SHIPPING_RULES.FREE_THRESHOLD) {
    return 0;
  }
  if (discountedSubtotal >= SHIPPING_RULES.REDUCED_THRESHOLD) {
    return SHIPPING_RULES.REDUCED_FEE;
  }
  return SHIPPING_RULES.STANDARD_FEE;
}

/**
 * Processes an e-commerce order and calculates subtotal, discount, tax, shipping, and total.
 *
 * @param {Array<{ quantity: number, unitPrice: number }>} items - List of items to purchase.
 * @param {string} [customerTier='regular'] - Customer tier ('vip', 'member', or 'regular').
 * @param {boolean} [includeTax=false] - Whether to apply VAT (11%).
 * @returns {{ ok: boolean, message?: string, subtotal?: number, discount?: number, tax?: number, shippingCost?: number, total?: number }} Processed order breakdown.
 */
function processOrder(items, customerTier = 'regular', includeTax = false) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, message: 'Order items cannot be empty' };
  }

  const subtotalResult = calculateSubtotal(items);
  if (!subtotalResult.valid) {
    return { ok: false, message: subtotalResult.message };
  }

  const { subtotal } = subtotalResult;
  const discount = calculateDiscount(subtotal, customerTier);
  const discountedSubtotal = subtotal - discount;
  const tax = includeTax ? Math.round(discountedSubtotal * TAX_RATE) : 0;
  const shippingCost = calculateShippingCost(discountedSubtotal, customerTier);
  const total = discountedSubtotal + tax + shippingCost;

  return {
    ok: true,
    subtotal,
    discount,
    tax,
    shippingCost,
    total
  };
}

module.exports = {
  calculateDiscount,
  calculateShippingCost,
  calculateSubtotal,
  processOrder
};
