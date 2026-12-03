(() => {
  'use strict';
  const key = 'industrial-course-planner-theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const valid = value => value === 'light' || value === 'dark';
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Use the system preference. */ }

  function apply() {
    const theme = valid(choice) ? choice : system.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.getElementById('theme-toggle')?.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    choice = event.newValue;
    apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      apply();
      try { localStorage.setItem(key, choice); } catch { /* Retain the choice for this visit. */ }
    });
  });
})();
