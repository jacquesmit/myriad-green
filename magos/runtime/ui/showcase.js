'use strict';
(() => {
  const theme = document.getElementById('theme');
  theme.addEventListener('click', () => {
    const light = document.body.dataset.theme !== 'light';
    document.body.dataset.theme = light ? 'light' : 'dark';
    theme.setAttribute('aria-pressed', String(light));
  });
  document.getElementById('demo-action').addEventListener('click', () => {
    document.getElementById('feedback').textContent = 'Demonstration complete. No business action taken.';
  });
  const rows = Array.from(document.querySelectorAll('#sample-rows tr'));
  document.getElementById('search').addEventListener('input', event => {
    const term = event.target.value.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      row.hidden = !row.textContent.toLowerCase().includes(term);
      if (!row.hidden) count++;
    }
    document.getElementById('count').textContent = count + ' sample records';
  });
})();
