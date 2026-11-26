// HomeBudget data — the Rivera household, Austin TX, November 2026.
// Every figure on the site is computed from these numbers, so the totals
// shown on the dashboard, planner, tracker and savings pages always agree.

export const HOUSEHOLD = {
  name: 'The Rivera Family',
  members: '2 adults, 2 kids',
  city: 'Austin, TX',
  month: 'November 2026',
};

export const INCOME_SOURCES = [
  { label: 'Salary (Maya, teacher)', amount: 3800 },
  { label: 'Salary (Daniel, electrician)', amount: 2000 },
  { label: 'Weekend handyman work', amount: 600 },
];

// Monthly spending plan. These twelve lines add up to $4,801.
export const SPENDING_PLAN = [
  { key: 'housing', label: 'Housing', amount: 1850, note: 'Mortgage + insurance' },
  { key: 'groceries', label: 'Groceries', amount: 760, note: 'HEB + Costco, weekly shop' },
  { key: 'transport', label: 'Transport', amount: 420, note: 'Gas, tolls, bus passes' },
  { key: 'utilities', label: 'Utilities', amount: 310, note: 'Electric, water, internet' },
  { key: 'dining', label: 'Dining out', amount: 240, note: 'Two family dinners out' },
  { key: 'kids', label: 'Kids & school', amount: 380, note: 'Lunch, supplies, activities' },
  { key: 'health', label: 'Health', amount: 260, note: 'Insurance copays, pharmacy' },
  { key: 'entertainment', label: 'Entertainment', amount: 160, note: 'Movies, streaming, games' },
  { key: 'subscriptions', label: 'Subscriptions', amount: 86, note: 'Music, cloud, apps' },
  { key: 'clothing', label: 'Clothing', amount: 120, note: 'Kids grow fast' },
  { key: 'pets', label: 'Pets', amount: 75, note: 'Food + vet fund for Biscuit' },
  { key: 'misc', label: 'Miscellaneous', amount: 140, note: 'Gifts, household odds & ends' },
];

// Monthly savings plan. These four lines add up to $1,599 (25.0% of income).
export const SAVINGS_PLAN = [
  { key: 'emergency', label: 'Emergency fund', monthly: 700, target: 12000, saved: 7450 },
  { key: 'vacation', label: 'Family vacation', monthly: 300, target: 2400, saved: 1150 },
  { key: 'car', label: 'New car fund', monthly: 399, target: 9000, saved: 3200 },
  { key: 'college', label: 'Kids college fund', monthly: 200, target: 5000, saved: 1800 },
];

// Which spending categories count as needs, wants, or savings for 50/30/20.
export const FIFTY_THIRTY_TWENTY = {
  needs: ['housing', 'groceries', 'transport', 'utilities', 'kids', 'health', 'clothing', 'pets'],
  wants: ['dining', 'entertainment', 'subscriptions', 'misc'],
};

// Recent real transactions, November 2026.
export const TRANSACTIONS = [
  { date: 'Nov 24', merchant: 'HEB Grocery', category: 'groceries', amount: 128.40 },
  { date: 'Nov 23', merchant: 'Austin Energy', category: 'utilities', amount: 142.18 },
  { date: 'Nov 22', merchant: 'Shell — Burnet Rd', category: 'transport', amount: 46.20 },
  { date: 'Nov 21', merchant: 'Costco', category: 'groceries', amount: 214.55 },
  { date: 'Nov 20', merchant: 'Chipotle — South Lamar', category: 'dining', amount: 38.75 },
  { date: 'Nov 19', merchant: 'CVS Pharmacy', category: 'health', amount: 24.90 },
  { date: 'Nov 18', merchant: 'Netflix', category: 'subscriptions', amount: 15.49 },
  { date: 'Nov 17', merchant: 'Target — kids shoes', category: 'clothing', amount: 62.30 },
  { date: 'Nov 15', merchant: 'Alamo Drafthouse', category: 'entertainment', amount: 54.00 },
  { date: 'Nov 14', merchant: 'Petco — Biscuit food', category: 'pets', amount: 41.85 },
  { date: 'Nov 12', merchant: 'Spotify Family', category: 'subscriptions', amount: 16.99 },
  { date: 'Nov 10', merchant: 'School lunch — AISD', category: 'kids', amount: 85.00 },
];

// Month-to-date spending by category (what the tracker chart shows).
export const MONTH_SPENT = [
  { month: 'Jun', spent: 4720 },
  { month: 'Jul', spent: 4890 },
  { month: 'Aug', spent: 5120 },
  { month: 'Sep', spent: 4650 },
  { month: 'Oct', spent: 4780 },
  { month: 'Nov', spent: 4210 },
];

export const MONTHLY_INCOME = INCOME_SOURCES.reduce((sum, s) => sum + s.amount, 0);
