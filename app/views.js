// HomeBudget views — renders the four pages and wires every control.
// State lives in memory and is mirrored to localStorage (with a fallback
// when storage is unavailable, e.g. under the hosting CSP).

import {
  HOUSEHOLD,
  INCOME_SOURCES,
  SPENDING_PLAN,
  SAVINGS_PLAN,
  FIFTY_THIRTY_TWENTY,
  TRANSACTIONS,
  MONTH_SPENT,
} from './data.js';
import {
  totalIncome,
  totalSpending,
  totalSavings,
  moneyLeft,
  savingsRate,
  fiftyThirtyTwenty,
  monthsToGoal,
  goalDate,
  progressPct,
  formatMoney,
  formatMoney0,
} from './budget.js';
import { donutChart, barChart, progressBar } from './charts.js';

const STORE_KEY = 'homebudget-rivera-v1';

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveStore(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked (hosting CSP) — the in-memory state still works.
  }
}

// Mutable working copy of the plan, seeded from the Rivera example.
export const state = {
  income: INCOME_SOURCES.map((s) => ({ ...s })),
  plan: SPENDING_PLAN.map((s) => ({ ...s })),
  savings: SAVINGS_PLAN.map((s) => ({ ...s })),
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  filter: 'all',
};

const saved = loadStore();
if (saved && Array.isArray(saved.plan) && saved.plan.length === SPENDING_PLAN.length) {
  state.income = saved.income;
  state.plan = saved.plan;
  state.savings = saved.savings;
  state.transactions = saved.transactions || state.transactions;
}

function persist() {
  saveStore({
    income: state.income,
    plan: state.plan,
    savings: state.savings,
    transactions: state.transactions,
  });
}

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function moneyInput(value, attrs) {
  return `<input type="number" min="0" step="1" inputmode="decimal" value="${value}" ${attrs}>`;
}

// ---------- Dashboard ----------

export function renderDashboard() {
  const income = totalIncome(state.income);
  const spending = totalSpending(state.plan);
  const savings = totalSavings(state.savings);
  const left = moneyLeft(income, spending, savings);
  const rate = savingsRate(income, savings);
  const split = fiftyThirtyTwenty(state.plan, FIFTY_THIRTY_TWENTY, income, savings);
  const monthSpent = state.transactions.reduce((t, x) => t + x.amount, 0);
  const txRows = state.transactions
    .slice(0, 8)
    .map(
      (t) => `<tr><td>${esc(t.date)}</td><td>${esc(t.merchant)}</td><td>${esc(t.category)}</td><td class="num">${formatMoney(t.amount)}</td></tr>`,
    )
    .join('');
  const goalCards = state.savings
    .slice(0, 3)
    .map(
      (g) => `<article class="goal-card">
        <h3>${esc(g.label)}</h3>
        <p class="big">${formatMoney0(g.saved)} <span class="muted">of ${formatMoney0(g.target)}</span></p>
        ${progressBar(progressPct(g.saved, g.target), '#059669')}
        <p class="muted">${progressPct(g.saved, g.target).toFixed(0)}% saved · ${formatMoney0(g.monthly)}/mo · ${monthsToGoal(g.target, g.saved, g.monthly)} months to go</p>
      </article>`,
    )
    .join('');

  return `
  <section class="hero">
    <p class="eyebrow">${esc(HOUSEHOLD.month)} · ${esc(HOUSEHOLD.city)}</p>
    <h1>${esc(HOUSEHOLD.name)} — November budget</h1>
    <p class="lede">${esc(HOUSEHOLD.members)} · take-home ${formatMoney0(income)} a month · saving ${rate.toFixed(1)}% of it. Every dollar below is planned, tracked, and already spent or saved — nothing here is a guess.</p>
  </section>

  <section class="stat-grid" aria-label="November summary">
    <div class="stat"><span class="stat-label">Take-home pay</span><strong>${formatMoney0(income)}</strong><span class="muted">3 income sources</span></div>
    <div class="stat"><span class="stat-label">Planned spending</span><strong>${formatMoney0(spending)}</strong><span class="muted">12 categories</span></div>
    <div class="stat"><span class="stat-label">Planned savings</span><strong>${formatMoney0(savings)}</strong><span class="muted">${rate.toFixed(1)}% of income</span></div>
    <div class="stat ${left < 0 ? 'danger' : 'ok'}"><span class="stat-label">Left over</span><strong>${formatMoney0(left)}</strong><span class="muted">${left >= 0 ? 'balanced — every dollar has a job' : 'over budget — trim a category'}</span></div>
  </section>

  <section class="two-col">
    <article class="card">
      <h2>Where the money goes</h2>
      ${donutChart(state.plan)}
    </article>
    <article class="card">
      <h2>50 / 30 / 20 check</h2>
      <p>Needs <strong>${split.needsPct.toFixed(1)}%</strong> (target 50%) · Wants <strong>${split.wantsPct.toFixed(1)}%</strong> (target 30%) · Savings <strong>${split.savingsPct.toFixed(1)}%</strong> (target 20%).</p>
      <div class="rule-bar">
        <div style="width:${split.needsPct.toFixed(1)}%;background:#2563eb" title="Needs ${split.needsPct.toFixed(1)}%"></div>
        <div style="width:${split.wantsPct.toFixed(1)}%;background:#d97706" title="Wants ${split.wantsPct.toFixed(1)}%"></div>
        <div style="width:${split.savingsPct.toFixed(1)}%;background:#059669" title="Savings ${split.savingsPct.toFixed(1)}%"></div>
      </div>
      <p class="muted">Needs run high because of the Austin mortgage — the family covers it by keeping wants at ${split.wantsPct.toFixed(1)}% and savings above target.</p>
      <p><a class="button" href="#/planner">Adjust the plan →</a></p>
      <h2 class="sub">Spent so far in November</h2>
      <p class="big">${formatMoney(monthSpent)}</p>
      <p class="muted">across ${state.transactions.length} tracked purchases — see them all in the tracker.</p>
      <p><a class="button" href="#/tracker">Open the expense tracker →</a></p>
    </article>
  </section>

  <section class="card">
    <h2>Savings goals</h2>
    <div class="goal-grid">${goalCards}</div>
    <p><a class="button" href="#/savings">Plan the savings →</a></p>
  </section>

  <section class="card">
    <h2>Latest transactions</h2>
    <div class="table-scroll"><table>
      <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${txRows}</tbody>
    </table></div>
  </section>`;
}

// ---------- Planner ----------

export function renderPlanner() {
  const income = totalIncome(state.income);
  const spending = totalSpending(state.plan);
  const savings = totalSavings(state.savings);
  const left = moneyLeft(income, spending, savings);
  const rate = savingsRate(income, savings);
  const incomeRows = state.income
    .map(
      (s, i) => `<label class="field"><span>${esc(s.label)}</span>${moneyInput(s.amount, `data-income="${i}" aria-label="${esc(s.label)}"`)}</label>`,
    )
    .join('');
  const planRows = state.plan
    .map(
      (c) => `<tr>
        <td><strong>${esc(c.label)}</strong><br><span class="muted">${esc(c.note)}</span></td>
        <td class="num">${moneyInput(c.amount, `data-category="${c.key}" aria-label="${esc(c.label)} budget"`)}</td>
        <td class="num pct-cell">${income ? ((c.amount / income) * 100).toFixed(1) : '0.0'}%</td>
      </tr>`,
    )
    .join('');

  return `
  <h1>Budget planner</h1>
  <p class="lede">Change any number — the totals, the leftover, and the savings rate update instantly. Nothing is saved to a server; your plan stays in this browser.</p>

  <section class="stat-grid" aria-label="Plan totals">
    <div class="stat"><span class="stat-label">Income</span><strong id="plan-income">${formatMoney0(income)}</strong></div>
    <div class="stat"><span class="stat-label">Spending</span><strong id="plan-spending">${formatMoney0(spending)}</strong></div>
    <div class="stat"><span class="stat-label">Savings</span><strong id="plan-savings">${formatMoney0(savings)}</strong></div>
    <div class="stat ${left < 0 ? 'danger' : 'ok'}"><span class="stat-label">Left over</span><strong id="plan-left">${formatMoney0(left)}</strong><span class="muted" id="plan-rate">Saving ${rate.toFixed(1)}% of income</span></div>
  </section>

  <section class="two-col">
    <article class="card">
      <h2>Monthly income</h2>
      <div class="field-grid">${incomeRows}</div>
      <p class="muted">Take-home pay after tax. Add a side gig or a raise and watch the leftover move.</p>
      <div class="button-row">
        <button class="button" id="apply-503020" type="button">Apply 50 / 30 / 20</button>
        <button class="button secondary" id="reset-plan" type="button">Reset to Rivera example</button>
      </div>
      <p class="muted" id="planner-note">50 / 30 / 20 sets needs to 50% of income, wants to 30%, savings to 20% — scaled across your categories.</p>
    </article>
    <article class="card">
      <h2>Spending by category</h2>
      <div class="table-scroll"><table>
        <thead><tr><th>Category</th><th class="num">Budget / mo</th><th class="num">% of income</th></tr></thead>
        <tbody>${planRows}</tbody>
      </table></div>
    </article>
  </section>`;
}

export function wirePlanner(root) {
  const refresh = () => {
    const income = totalIncome(state.income);
    const spending = totalSpending(state.plan);
    const savings = totalSavings(state.savings);
    const left = moneyLeft(income, spending, savings);
    const rate = savingsRate(income, savings);
    const set = (id, text) => {
      const el = root.querySelector(id);
      if (el) el.textContent = text;
    };
    set('#plan-income', formatMoney0(income));
    set('#plan-spending', formatMoney0(spending));
    set('#plan-savings', formatMoney0(savings));
    set('#plan-left', formatMoney0(left));
    set('#plan-rate', `Saving ${rate.toFixed(1)}% of income`);
    root.querySelectorAll('[data-category]').forEach((input) => {
      const row = input.closest('tr');
      const pct = row && row.querySelector('.pct-cell');
      if (pct) {
        const share = income ? ((Number(input.value) || 0) / income) * 100 : 0;
        pct.textContent = `${share.toFixed(1)}%`;
      }
    });
    persist();
  };
  root.querySelectorAll('[data-income]').forEach((input) => {
    input.addEventListener('input', () => {
      state.income[Number(input.dataset.income)].amount = Math.max(0, Number(input.value) || 0);
      refresh();
    });
  });
  root.querySelectorAll('[data-category]').forEach((input) => {
    input.addEventListener('input', () => {
      const item = state.plan.find((c) => c.key === input.dataset.category);
      if (item) item.amount = Math.max(0, Number(input.value) || 0);
      refresh();
    });
  });
  const apply = root.querySelector('#apply-503020');
  if (apply) {
    apply.addEventListener('click', () => {
      const income = totalIncome(state.income);
      const needsTotal = income * 0.5;
      const wantsTotal = income * 0.3;
      const savingsTotal = income * 0.2;
      const scale = (keys, target) => {
        const group = state.plan.filter((c) => keys.includes(c.key));
        const current = group.reduce((t, c) => t + c.amount, 0) || 1;
        group.forEach((c) => {
          c.amount = Math.round((c.amount / current) * target);
        });
      };
      scale(FIFTY_THIRTY_TWENTY.needs, needsTotal);
      scale(FIFTY_THIRTY_TWENTY.wants, wantsTotal);
      const perGoal = Math.round(savingsTotal / state.savings.length);
      state.savings.forEach((g) => {
        g.monthly = perGoal;
      });
      root.querySelectorAll('[data-category]').forEach((input) => {
        const item = state.plan.find((c) => c.key === input.dataset.category);
        if (item) input.value = item.amount;
      });
      const note = root.querySelector('#planner-note');
      if (note) note.textContent = `Applied 50 / 30 / 20 to ${formatMoney0(income)} income: needs ${formatMoney0(needsTotal)}, wants ${formatMoney0(wantsTotal)}, savings ${formatMoney0(savingsTotal)}.`;
      refresh();
    });
  }
  const reset = root.querySelector('#reset-plan');
  if (reset) {
    reset.addEventListener('click', () => {
      state.income = INCOME_SOURCES.map((s) => ({ ...s }));
      state.plan = SPENDING_PLAN.map((s) => ({ ...s }));
      state.savings = SAVINGS_PLAN.map((s) => ({ ...s }));
      root.querySelectorAll('[data-income]').forEach((input) => {
        input.value = state.income[Number(input.dataset.income)].amount;
      });
      root.querySelectorAll('[data-category]').forEach((input) => {
        const item = state.plan.find((c) => c.key === input.dataset.category);
        if (item) input.value = item.amount;
      });
      const note = root.querySelector('#planner-note');
      if (note) note.textContent = 'Reset to the Rivera family example — November 2026.';
      refresh();
    });
  }
}

// ---------- Tracker ----------

export function renderTracker() {
  const options = ['all', ...state.plan.map((c) => c.key)];
  const labels = Object.fromEntries(state.plan.map((c) => [c.key, c.label]));
  const filterOptions = options
    .map((k) => `<option value="${k}" ${state.filter === k ? 'selected' : ''}>${k === 'all' ? 'All categories' : esc(labels[k])}</option>`)
    .join('');
  const visible = state.transactions.filter((t) => state.filter === 'all' || t.category === state.filter);
  const total = visible.reduce((t, x) => t + x.amount, 0);
  const rows = visible
    .map(
      (t, i) => `<tr><td>${esc(t.date)}</td><td>${esc(t.merchant)}</td><td>${esc(t.category)}</td><td class="num">${formatMoney(t.amount)}</td>
        <td><button class="link-button" type="button" data-delete="${state.transactions.indexOf(t)}">Delete</button></td></tr>`,
    )
    .join('');
  const catOptions = state.plan.map((c) => `<option value="${c.key}">${esc(c.label)}</option>`).join('');
  // November bar = what has actually been tracked so far this month.
  const spentByMonth = MONTH_SPENT.map((p) => ({ ...p }));
  spentByMonth[spentByMonth.length - 1].spent = Math.round(
    state.transactions.reduce((t, x) => t + x.amount, 0),
  );

  return `
  <h1>Expense tracker</h1>
  <p class="lede">Every purchase the Riveras logged in November. Add one, filter by category, or delete a mistake — the totals and the chart update right away.</p>

  <section class="stat-grid" aria-label="Tracker totals">
    <div class="stat"><span class="stat-label">Showing</span><strong id="tracker-count">${visible.length} purchases</strong></div>
    <div class="stat"><span class="stat-label">Total shown</span><strong id="tracker-total">${formatMoney(total)}</strong></div>
    <div class="stat"><span class="stat-label">Planned for November</span><strong>${formatMoney0(totalSpending(state.plan))}</strong></div>
  </section>

  <section class="two-col">
    <article class="card">
      <h2>Add an expense</h2>
      <form id="add-expense">
        <label class="field"><span>Date</span><input type="text" id="tx-date" value="Nov 25" required></label>
        <label class="field"><span>Merchant</span><input type="text" id="tx-merchant" placeholder="e.g. HEB Grocery" required></label>
        <label class="field"><span>Category</span><select id="tx-category">${catOptions}</select></label>
        <label class="field"><span>Amount ($)</span><input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <button class="button" type="submit">Add expense</button>
      </form>
      <p class="muted" id="tracker-note">New expenses appear at the top of the table and count toward the November total.</p>
    </article>
    <article class="card">
      <h2>Spending by month</h2>
      ${barChart(spentByMonth)}
      <p class="muted">June–October are the full planned months; November is what has been tracked so far (${formatMoney(state.transactions.reduce((t, x) => t + x.amount, 0))}).</p>
    </article>
  </section>

  <section class="card">
    <h2>Transactions</h2>
    <label class="field inline"><span>Filter by category</span>
      <select id="tx-filter">${filterOptions}</select>
    </label>
    <div class="table-scroll"><table>
      <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody id="tx-body">${rows || '<tr><td colspan="5">No expenses in this category yet.</td></tr>'}</tbody>
    </table></div>
  </section>`;
}

export function wireTracker(root, rerender) {
  const form = root.querySelector('#add-expense');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const merchant = root.querySelector('#tx-merchant').value.trim();
      const amount = Number(root.querySelector('#tx-amount').value);
      const date = root.querySelector('#tx-date').value.trim() || 'Nov 25';
      const category = root.querySelector('#tx-category').value;
      if (!merchant || !(amount > 0)) return;
      state.transactions.unshift({ date, merchant, category, amount });
      persist();
      rerender();
      const note = root.querySelector('#tracker-note');
      if (note) note.textContent = `Added ${merchant} — ${formatMoney(amount)} (${category}).`;
    });
  }
  const filter = root.querySelector('#tx-filter');
  if (filter) {
    filter.addEventListener('change', () => {
      state.filter = filter.value;
      rerender();
    });
  }
  root.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.transactions.splice(Number(btn.dataset.delete), 1);
      persist();
      rerender();
    });
  });
}

// ---------- Savings ----------

export function renderSavings() {
  const totalSaved = state.savings.reduce((t, g) => t + g.saved, 0);
  const totalTarget = state.savings.reduce((t, g) => t + g.target, 0);
  const cards = state.savings
    .map(
      (g) => {
        const months = monthsToGoal(g.target, g.saved, g.monthly);
        const when = goalDate(g.target, g.saved, g.monthly);
        return `<article class="goal-card">
        <h3>${esc(g.label)}</h3>
        <p class="big">${formatMoney0(g.saved)} <span class="muted">of ${formatMoney0(g.target)}</span></p>
        ${progressBar(progressPct(g.saved, g.target), '#2563eb')}
        <p class="muted">${progressPct(g.saved, g.target).toFixed(0)}% saved · ${formatMoney0(g.target - g.saved)} to go</p>
        <label class="field"><span>Monthly contribution ($)</span>
          <input type="number" min="0" step="10" value="${g.monthly}" data-goal="${g.key}" aria-label="${esc(g.label)} monthly contribution">
        </label>
        <p class="result" data-goal-result="${g.key}">${Number.isFinite(months) ? `Done in <strong>${months} month${months === 1 ? '' : 's'}</strong> — around <strong>${when}</strong> at this rate.` : 'Set a monthly contribution above $0 to see when this goal is reached.'}</p>
      </article>`;
      },
    )
    .join('');

  return `
  <h1>Savings planner</h1>
  <p class="lede">Four goals, one household. Change a monthly contribution and the finish date moves instantly. The family saves ${formatMoney0(totalSavings(state.savings))} a month — ${savingsRate(totalIncome(state.income), totalSavings(state.savings)).toFixed(1)}% of take-home pay.</p>

  <section class="stat-grid" aria-label="Savings totals">
    <div class="stat"><span class="stat-label">Saved so far</span><strong>${formatMoney0(totalSaved)}</strong></div>
    <div class="stat"><span class="stat-label">Total targets</span><strong>${formatMoney0(totalTarget)}</strong></div>
    <div class="stat"><span class="stat-label">Overall progress</span><strong>${progressPct(totalSaved, totalTarget).toFixed(0)}%</strong></div>
    <div class="stat"><span class="stat-label">Saving per month</span><strong>${formatMoney0(totalSavings(state.savings))}</strong></div>
  </section>

  <section class="goal-grid">${cards}</section>

  <section class="card">
    <h2>What-if calculator</h2>
    <p>How fast could the emergency fund reach its target? Try your own numbers.</p>
    <form id="whatif" class="field-grid">
      <label class="field"><span>Target ($)</span><input type="number" id="wi-target" min="0" value="12000"></label>
      <label class="field"><span>Already saved ($)</span><input type="number" id="wi-saved" min="0" value="7450"></label>
      <label class="field"><span>Monthly contribution ($)</span><input type="number" id="wi-monthly" min="0" value="700"></label>
    </form>
    <p class="result" id="wi-result"></p>
  </section>`;
}

export function wireSavings(root) {
  root.querySelectorAll('[data-goal]').forEach((input) => {
    input.addEventListener('input', () => {
      const goal = state.savings.find((g) => g.key === input.dataset.goal);
      if (!goal) return;
      goal.monthly = Math.max(0, Number(input.value) || 0);
      const months = monthsToGoal(goal.target, goal.saved, goal.monthly);
      const when = goalDate(goal.target, goal.saved, goal.monthly);
      const out = root.querySelector(`[data-goal-result="${goal.key}"]`);
      if (out) {
        out.innerHTML = Number.isFinite(months)
          ? `Done in <strong>${months} month${months === 1 ? '' : 's'}</strong> — around <strong>${when}</strong> at this rate.`
          : 'Set a monthly contribution above $0 to see when this goal is reached.';
      }
      persist();
    });
  });
  const form = root.querySelector('#whatif');
  const updateWhatIf = () => {
    const target = Number(root.querySelector('#wi-target').value) || 0;
    const saved = Number(root.querySelector('#wi-saved').value) || 0;
    const monthly = Number(root.querySelector('#wi-monthly').value) || 0;
    const out = root.querySelector('#wi-result');
    if (!out) return;
    if (target - saved <= 0) {
      out.textContent = 'Goal already reached — you have saved the full target.';
      return;
    }
    const months = monthsToGoal(target, saved, monthly);
    const when = goalDate(target, saved, monthly);
    out.innerHTML = Number.isFinite(months)
      ? `You need <strong>${formatMoney0(target - saved)}</strong> more. At <strong>${formatMoney0(monthly)}/month</strong> that takes <strong>${months} month${months === 1 ? '' : 's'}</strong> — done around <strong>${when}</strong>.`
      : 'Add a monthly contribution above $0 to see the finish date.';
  };
  if (form) {
    form.addEventListener('input', updateWhatIf);
    updateWhatIf();
  }
}
