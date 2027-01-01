export function formatINR(amount: number | string | null | undefined, options?: { showDecimals?: boolean }): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) {
    return '₹0';
  }
  const hasDecimals = options?.showDecimals ?? false;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    }).format(num);
  } catch {
    return `₹${hasDecimals ? num.toFixed(2) : Math.round(num)}`;
  }
}

export function formatCurrency(amount: number | string | null | undefined, currency = 'INR'): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) {
    return currency === 'INR' ? '₹0' : `${currency} 0`;
  }
  if (currency.toUpperCase() === 'INR') {
    return formatINR(num);
  }
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency.toUpperCase()} ${num.toFixed(2)}`;
  }
}

export function rupeesToPaise(rupees: number | string): number {
  const num = Number(String(rupees).replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(num) || num <= 0) {
    return 0;
  }
  return Math.round(num * 100);
}

export function paiseToRupees(paise: number | string | null | undefined): number {
  const num = Number(paise ?? 0);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return num / 100;
}

export function extractQuestBudget(quest: {
  budget_inr?: number;
  budget_minor?: number;
  budget?: number;
  min_budget?: number;
  max_budget?: number;
  currency?: string;
}): string {
  if (typeof quest.budget_inr === 'number' && quest.budget_inr > 0) {
    return formatINR(quest.budget_inr);
  }
  if (typeof quest.budget_minor === 'number' && quest.budget_minor > 0) {
    return formatCurrency(paiseToRupees(quest.budget_minor), quest.currency || 'INR');
  }
  if (typeof quest.budget === 'number' && quest.budget > 0) {
    return formatCurrency(quest.budget, quest.currency || 'INR');
  }
  if (typeof quest.min_budget === 'number' || typeof quest.max_budget === 'number') {
    const cur = quest.currency || 'INR';
    const min = quest.min_budget ?? 0;
    const max = quest.max_budget ?? min;
    return max > min
      ? `${formatCurrency(min, cur)} – ${formatCurrency(max, cur)}`
      : formatCurrency(max || min, cur);
  }
  return 'Budget TBD';
}
