// HomeBudget router — hash routing between the four pages, no network.
// Each page is reached from the navigation links, as the brief requires.

import { renderDashboard, renderPlanner, wirePlanner, renderTracker, wireTracker, renderSavings, wireSavings } from './views.js';

const app = document.getElementById('app');

const ROUTES = {
  '/': { title: 'Dashboard', render: renderDashboard, wire: null },
  '/planner': { title: 'Budget planner', render: renderPlanner, wire: wirePlanner },
  '/tracker': { title: 'Expense tracker', render: renderTracker, wire: wireTracker },
  '/savings': { title: 'Savings planner', render: renderSavings, wire: wireSavings },
};

function currentPath() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

function render() {
  const path = currentPath();
  const route = ROUTES[path];
  app.innerHTML = route.render();
  document.querySelectorAll('.nav-link').forEach((link) => {
    const active = link.getAttribute('href') === `#${path}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = `HomeBudget — ${route.title}`;
  if (route.wire) route.wire(app, render);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
