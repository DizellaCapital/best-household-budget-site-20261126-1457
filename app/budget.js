// HomeBudget calculations — pure functions, no DOM access.
// Every number on the site comes through here, so the dashboard, planner,
// tracker and savings pages can never disagree with each other.

export function sumAmounts(list) {
  return list.reduce((total, item) => total + (Number(item.amount) || 0), 0);
}

export function totalIncome(sources) {
  return sumAmounts(sources);
}

export function totalSpending(plan) {
  return sumAmounts(plan);
}

export function totalSavings(plan) {
  return plan.reduce((total, item) => total + (Number(item.monthly) || 0), 0);
}

// Money left after spending and saving, for a given income.
export function moneyLeft(income, spending, savings) {
  return income - spending - savings;
}

export function savingsRate(income, savings) {
  if (!income) return 0;
  return (savings / income) * 100;
}

// Split spending into the 50/30/20 buckets and return shares of income.
export function fiftyThirtyTwenty(plan, groups, income, savings) {
  const bucket = (keys) =>
    plan.filter((item) => keys.includes(item.key)).reduce((t, i) => t + i.amount, 0);
  const needs = bucket(groups.needs);
  const wants = bucket(groups.wants);
  const share = (value) => (income ? (value / income) * 100 : 0);
  return {
    needs,
    wants,
    savings,
    needsPct: share(needs),
    wantsPct: share(wants),
    savingsPct: share(savings),
  };
}

// Months until a savings goal is reached at a given monthly contribution.
// Returns Infinity when the contribution is zero or negative.
export function monthsToGoal(target, saved, monthly) {
  const remaining = target - saved;
  if (remaining <= 0) return 0;
  if (!monthly || monthly <= 0) return Infinity;
  return Math.ceil(remaining / monthly);
}

// Calendar date (YYYY-MM-DD) when a goal is reached, starting from `from`.
export function goalDate(target, saved, monthly, from = new Date()) {
  const months = monthsToGoal(target, saved, monthly);
  if (!Number.isFinite(months)) return null;
  const date = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return date.toISOString().slice(0, 7); // "YYYY-MM"
}

export function progressPct(saved, target) {
  if (!target) return 0;
  return Math.min(100, (saved / target) * 100);
}

export function formatMoney(value) {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatMoney0(value) {
  const sign = value < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(value)).toLocaleString('en-US')}`;
}
