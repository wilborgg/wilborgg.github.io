/* Home page: typing line, alert feed replay, skill finder,
   contact terminal and the card spotlight. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Typing line under the name */
  const typed = document.querySelector('[data-typing]');
  if (typed && !reduceMotion) {
    const phrases = typed.dataset.typing.split('|');
    let phrase = 0;
    let length = phrases[0].length;
    let deleting = true;

    const step = () => {
      let delay = 55;
      if (deleting) {
        length -= 1;
        delay = 26;
        if (length <= 0) {
          length = 0;
          deleting = false;
          phrase = (phrase + 1) % phrases.length;
          delay = 420;
        }
      } else {
        length += 1;
        if (length >= phrases[phrase].length) {
          length = phrases[phrase].length;
          deleting = true;
          delay = 2600;
        }
      }
      typed.textContent = phrases[phrase].slice(0, length);
      setTimeout(step, delay);
    };
    setTimeout(step, 2800);
  }

  /* Alert feed: replays the 15 Wazuh alerts from the lab (19 Nov 2026).
     Times are the alert timestamps shown in Threat Hunting. */
  const ALERTS = [
    ['22:38:13', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:15', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:17', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:19', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:21', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:23', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:25', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:27', '60204', 10, 'Multiple Windows Logon Failures'],
    ['22:38:29', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:38:31', '60122', 5, 'Logon Failure - Unknown user or bad password'],
    ['22:47:44', '60109', 8, 'User account enabled or created'],
    ['22:47:44', '60109', 8, 'User account enabled or created'],
    ['22:48:18', '60109', 8, 'User account enabled or created'],
    ['22:48:18', '60109', 8, 'User account enabled or created'],
    ['22:48:30', '60154', 12, 'Administrators Group Changed']
  ];
  const VISIBLE_ROWS = 8;

  const feedList = document.querySelector('[data-feed]');
  const feedBtn = document.querySelector('[data-feed-toggle]');
  if (feedList && feedBtn) {
    const label = feedBtn.querySelector('[data-feed-label]');
    const iconReplay = feedBtn.querySelector('[data-icon="replay"]');
    const iconPause = feedBtn.querySelector('[data-icon="pause"]');
    const count = document.querySelector('[data-feed-count]');
    let shown = ALERTS.length;
    let timer = null;

    const makeRow = ([time, rule, level, desc], isNew) => {
      const li = document.createElement('li');
      li.className = 'feed-row' + (level >= 10 ? ' feed-row--' + level : '') + (isNew ? ' is-new' : '');
      [['time', time], ['', rule], ['sev sev--' + level, 'lvl ' + level], ['desc', desc]].forEach(([cls, text]) => {
        const span = document.createElement('span');
        if (cls) span.className = cls;
        span.textContent = text;
        li.appendChild(span);
      });
      return li;
    };

    const render = (animateTop) => {
      const latest = ALERTS.slice(0, shown).reverse().slice(0, VISIBLE_ROWS);
      feedList.replaceChildren(...latest.map((alert, i) => makeRow(alert, animateTop && i === 0)));
      count.textContent = shown < ALERTS.length
        ? shown + ' / ' + ALERTS.length + ' alerts'
        : ALERTS.length + ' alerts · 2 scenarios';
    };

    const setPlaying = (playing) => {
      label.textContent = playing ? 'Pause' : 'Replay';
      iconReplay.hidden = playing;
      iconPause.hidden = !playing;
    };

    const stop = () => {
      clearInterval(timer);
      timer = null;
      setPlaying(false);
    };

    feedBtn.addEventListener('click', () => {
      if (timer) {
        stop();
        return;
      }
      if (shown >= ALERTS.length) shown = 0;
      setPlaying(true);
      render(false);
      timer = setInterval(() => {
        shown += 1;
        if (shown >= ALERTS.length) {
          shown = ALERTS.length;
          stop();
        }
        render(!reduceMotion);
      }, 480);
    });
  }

  /* Skills: show which project used the selected skill */
  const skillButtons = Array.from(document.querySelectorAll('button.skill'));
  const grepTerm = document.querySelector('[data-grep-term]');
  const grepHits = document.querySelector('[data-grep-hits]');
  if (skillButtons.length && grepTerm && grepHits) {
    const pick = (btn) => {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      skillButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      grepTerm.textContent = btn.textContent.trim();
      const hits = [];
      btn.dataset.usedIn.split(' ').forEach((project, i) => {
        if (i > 0) hits.push(' ');
        const span = document.createElement('span');
        span.textContent = 'projects/' + project;
        hits.push(span);
      });
      grepHits.replaceChildren(...hits);
    };
    skillButtons.forEach((btn) => {
      btn.addEventListener('mouseenter', () => pick(btn));
      btn.addEventListener('focus', () => pick(btn));
      btn.addEventListener('click', () => pick(btn));
    });
  }

  /* Contact: rows switch the terminal output (tabs pattern) */
  const tablist = document.querySelector('.contact-tabs');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const select = (tab, moveFocus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (moveFocus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (event) => {
        let next = null;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (event.key === 'Home') next = tabs[0];
        else if (event.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          select(next, true);
        }
      });
    });
  }

  /* Copy buttons */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('[data-copy-label]');
    const original = label ? label.textContent : '';
    let resetTimer;
    btn.addEventListener('click', () => {
      window.WGA.copy(btn.dataset.copy).then(() => {
        if (!label) return;
        label.textContent = 'Copied';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => { label.textContent = original; }, 2000);
      }, () => {
        window.WGA.toast('Copying is blocked here. Select the address to copy it.');
      });
    });
  });

  /* Spotlight that follows the pointer on project cards */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', Math.round(event.clientX - rect.left) + 'px');
        card.style.setProperty('--my', Math.round(event.clientY - rect.top) + 'px');
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
    });
  }
})();
