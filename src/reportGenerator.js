const TAX_RATE = 0.11;

const REVENUE_TIER_THRESHOLDS = {
  HIGH: 5000000,
  MEDIUM: 1000000
};

/**
 * Filters valid paid transactions meeting an optional minimum amount threshold.
 *
 * @param {Array<{ status: string, amount: number }>} transactions - Raw transaction list.
 * @param {{ minAmount?: number }} [options={}] - Optional filter criteria.
 * @returns {Array<{ status: string, amount: number }>} Filtered paid transactions.
 */
function filterPaidTransactions(transactions, options = {}) {
  const minAmount = typeof options.minAmount === 'number' ? options.minAmount : 0;

  return transactions.filter(
    (transaction) =>
      Boolean(transaction) &&
      transaction.status === 'paid' &&
      transaction.amount > 0 &&
      transaction.amount >= minAmount
  );
}

/**
 * Computes aggregate metrics (total, average, min, max, tax) for paid transactions.
 *
 * @param {Array<{ amount: number }>} paidTransactions - Non-empty paid transaction list.
 * @returns {{ count: number, total: number, tax: number, average: number, min: number, max: number }} Aggregated statistics.
 */
function computeTransactionStats(paidTransactions) {
  let total = 0;
  let min = paidTransactions[0].amount;
  let max = paidTransactions[0].amount;

  for (const transaction of paidTransactions) {
    total += transaction.amount;
    if (transaction.amount > max) {
      max = transaction.amount;
    }
    if (transaction.amount < min) {
      min = transaction.amount;
    }
  }

  return {
    count: paidTransactions.length,
    total,
    tax: Math.round(total * TAX_RATE),
    average: Math.round(total / paidTransactions.length),
    min,
    max
  };
}

/**
 * Classifies total revenue into HIGH, MEDIUM, or LOW performance tiers.
 *
 * @param {number} totalRevenue - Total revenue amount in IDR.
 * @returns {'HIGH' | 'MEDIUM' | 'LOW'} Revenue tier classification.
 */
function classifyRevenueTier(totalRevenue) {
  if (totalRevenue >= REVENUE_TIER_THRESHOLDS.HIGH) {
    return 'HIGH';
  }
  if (totalRevenue >= REVENUE_TIER_THRESHOLDS.MEDIUM) {
    return 'MEDIUM';
  }
  return 'LOW';
}

/**
 * Formats aggregated sales metrics into a human-readable multiline report string.
 *
 * @param {{ count: number, total: number, tax: number, average: number, min: number, max: number, tier: string }} summary - Computed summary data.
 * @returns {string} Formatted report text.
 */
function formatReportText(summary) {
  return [
    'SALES REPORT',
    `Count: ${summary.count}`,
    `Total: Rp${summary.total}`,
    `Tax: Rp${summary.tax}`,
    `Average: Rp${summary.average}`,
    `Min: Rp${summary.min}`,
    `Max: Rp${summary.max}`,
    `Tier: ${summary.tier}`
  ].join('\n');
}

/**
 * Generates a sales summary report from raw transaction records.
 *
 * @param {Array<{ status: string, amount: number }>} transactions - Input transaction records.
 * @param {{ minAmount?: number }} [options={}] - Optional filtering configuration.
 * @returns {{ ok: boolean, count: number, total: number, tax?: number, average: number, min?: number, max?: number, tier: string, text: string }} Sales report object.
 */
function generateSalesReport(transactions, options = {}) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return {
      ok: false,
      count: 0,
      total: 0,
      average: 0,
      tier: 'NONE',
      text: 'No data'
    };
  }

  const paidTransactions = filterPaidTransactions(transactions, options);
  if (paidTransactions.length === 0) {
    return {
      ok: true,
      count: 0,
      total: 0,
      average: 0,
      tier: 'LOW',
      text: 'No paid transactions'
    };
  }

  const stats = computeTransactionStats(paidTransactions);
  const tier = classifyRevenueTier(stats.total);
  const text = formatReportText({ ...stats, tier });

  return {
    ok: true,
    ...stats,
    tier,
    text
  };
}

module.exports = {
  classifyRevenueTier,
  computeTransactionStats,
  filterPaidTransactions,
  formatReportText,
  generateSalesReport
};
