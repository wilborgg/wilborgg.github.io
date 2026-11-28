/* Wazuh lab case study: failed-logon attempts and evidence explorers.
   The screenshot lightbox lives in site.js. */
(() => {
  'use strict';

  /* Scenario 1: pick one of the 10 failed logons */
  const attempts = document.querySelector('[data-attempts]');
  if (attempts) {
    const buttons = Array.from(attempts.querySelectorAll('.attempt'));
    const title = attempts.querySelector('[data-attempt-title]');
    const time = attempts.querySelector('[data-attempt-time]');
    const rule = attempts.querySelector('[data-attempt-rule]');
    const text = attempts.querySelector('[data-attempt-text]');

    const select = (btn) => {
      const d = btn.dataset;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      title.textContent = 'Attempt ' + d.n + ' of 10 · record ' + d.rec;
      time.textContent = d.time || '≈ 2 s after attempt ' + (Number(d.n) - 1);
      rule.textContent = d.rule + ' · lvl ' + d.lvl;
      rule.className = 'sev sev--' + d.lvl;
      text.textContent = d.text;
    };
    buttons.forEach((btn) => btn.addEventListener('click', () => select(btn)));
  }

  /* Evidence explorers: point at or select a field to read what it means */
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.querySelectorAll('[data-evidence]').forEach((root) => {
    const rows = Array.from(root.querySelectorAll('.ev-row'));
    const out = {
      key: root.querySelector('[data-ev-key]'),
      value: root.querySelector('[data-ev-value]'),
      meaning: root.querySelector('[data-ev-meaning]'),
      note: root.querySelector('[data-ev-note]'),
      pos: root.querySelector('[data-ev-pos]')
    };
    const textOf = (row, selector) => {
      const el = row.querySelector(selector);
      return el ? el.textContent.trim() : '';
    };
    const select = (row, index) => {
      if (row.getAttribute('aria-pressed') === 'true') return;
      rows.forEach((r) => r.setAttribute('aria-pressed', String(r === row)));
      out.key.textContent = textOf(row, '.ev-k');
      out.value.textContent = textOf(row, '.ev-v');
      out.meaning.textContent = textOf(row, '.ev-m');
      out.note.textContent = textOf(row, '.ev-n');
      out.pos.textContent = 'Field ' + (index + 1) + ' of ' + rows.length;
    };
    rows.forEach((row, index) => {
      row.addEventListener('click', () => select(row, index));
      row.addEventListener('focus', () => select(row, index));
      if (canHover) row.addEventListener('mouseenter', () => select(row, index));
    });
  });
})();
