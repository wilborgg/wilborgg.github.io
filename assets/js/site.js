/* Shared behaviour for every page: footer year, toast, copy,
   mobile menu, command menu (Ctrl/Cmd + K), letter shortcuts,
   the image lightbox, and highlighting the nav link of the
   section in view. */
(() => {
  'use strict';

  /* Footer year */
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = year; });

  /* Toast and clipboard helpers, shared with the page scripts */
  const toastEl = document.querySelector('[data-toast]');
  let toastTimer;
  const toast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  };

  const copy = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      area.remove();
      if (ok) resolve(); else reject(new Error('Copy failed'));
    });
  };

  window.WGA = { toast, copy };

  /* Mobile menu */
  const header = document.querySelector('.site-header');
  const menuBtn = document.querySelector('.menu-toggle');
  if (header && menuBtn) {
    const setMenu = (open) => {
      header.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    const isOpen = () => header.classList.contains('is-open');

    menuBtn.addEventListener('click', () => setMenu(!isOpen()));
    header.querySelectorAll('.nav-links a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('click', (event) => {
      if (isOpen() && !header.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    const wide = window.matchMedia('(min-width: 961px)');
    wide.addEventListener('change', () => { if (wide.matches) setMenu(false); });
  }

  /* Command menu */
  const cmdk = document.getElementById('cmdk');
  let openCmdk = null;
  if (cmdk && typeof cmdk.showModal === 'function') {
    const input = cmdk.querySelector('.cmdk-input');
    const items = Array.from(cmdk.querySelectorAll('.cmdk-item'));
    const groups = Array.from(cmdk.querySelectorAll('.cmdk-group'));
    const empty = cmdk.querySelector('.cmdk-empty');
    let active = 0;

    const visibleItems = () => items.filter((item) => !item.hidden);

    const highlight = (index) => {
      const list = visibleItems();
      items.forEach((item) => {
        item.classList.remove('is-active');
        item.setAttribute('aria-selected', 'false');
      });
      if (!list.length) {
        input.removeAttribute('aria-activedescendant');
        return;
      }
      active = (index + list.length) % list.length;
      const item = list[active];
      item.classList.add('is-active');
      item.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({ block: 'nearest' });
    };

    const filter = () => {
      const query = input.value.trim().toLowerCase();
      items.forEach((item) => {
        const text = (item.textContent + ' ' + (item.dataset.keywords || '')).toLowerCase();
        item.hidden = query !== '' && !text.includes(query);
      });
      groups.forEach((group) => {
        group.hidden = !group.querySelector('.cmdk-item:not([hidden])');
      });
      empty.hidden = visibleItems().length > 0;
      highlight(0);
    };

    const close = () => { if (cmdk.open) cmdk.close(); };
    openCmdk = () => {
      if (cmdk.open) return;
      input.value = '';
      filter();
      cmdk.showModal();
      input.focus();
    };

    document.querySelectorAll('[data-open-cmdk]').forEach((btn) => btn.addEventListener('click', openCmdk));
    cmdk.querySelectorAll('[data-close-cmdk]').forEach((btn) => btn.addEventListener('click', close));
    cmdk.addEventListener('click', (event) => { if (event.target === cmdk) close(); });

    input.addEventListener('input', filter);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        highlight(active + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        highlight(active - 1);
      } else if (event.key === 'Enter') {
        const item = visibleItems()[active];
        if (item) {
          event.preventDefault();
          item.click();
        }
      }
    });

    items.forEach((item) => {
      item.addEventListener('mousemove', () => {
        const index = visibleItems().indexOf(item);
        if (index !== active) highlight(index);
      });
      item.addEventListener('click', (event) => {
        if (item.dataset.action === 'copy-email') {
          event.preventDefault();
          const value = item.dataset.value;
          copy(value).then(() => toast('Email address copied'), () => toast(value));
        }
        close();
      });
    });

    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (cmdk.open) close(); else openCmdk();
      }
    });
  }

  /* Letter shortcuts shown on buttons, e.g. W for work, C for CV */
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (!/^[a-z]$/.test(key)) return;
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (document.querySelector('dialog[open]')) return;
    const el = document.querySelector('[data-shortcut="' + key + '"]');
    if (el) {
      event.preventDefault();
      el.click();
    }
  });

  /* Highlight the nav link for the section in view */
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    const linkFor = new Map();
    navLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section) linkFor.set(section, link);
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.removeAttribute('aria-current'));
        const link = linkFor.get(entry.target);
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    linkFor.forEach((link, section) => observer.observe(section));
  }

  /* Lightbox for images marked data-lightbox; without JS the links open the image */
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
