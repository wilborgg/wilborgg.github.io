/* Wazuh lab case study: failed-logon attempts, evidence explorers
   and the screenshot lightbox. */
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

  /* Lightbox for screenshots; without JS the links open the image */
  const lightbox = document.getElementById('lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    const img = lightbox.querySelector('img');
    const caption = lightbox.querySelector('[data-lightbox-caption]');

    document.querySelectorAll('[data-lightbox]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        const thumb = link.querySelector('img');
        img.src = link.getAttribute('href');
        img.alt = thumb ? thumb.alt : '';
        caption.textContent = link.dataset.caption || '';
        lightbox.showModal();
      });
    });

    lightbox.querySelectorAll('[data-close-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => lightbox.close());
    });
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('close', () => img.removeAttribute('src'));
  }
})();
