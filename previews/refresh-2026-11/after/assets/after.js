/* Midterm Watch — Runoff desk refresh (preview only).
   Progressive enhancement: every page reads correctly with this file blocked. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var capture = new URLSearchParams(location.search).get('capture') === '1';
  if (capture) document.documentElement.classList.add('no-reveal');
  var toastEl = document.querySelector('.toast');
  var toastTimer;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ---------- scroll progress + condensed edition bar ---------- */
  var bar = document.querySelector('.progress');
  var edition = document.querySelector('.edition');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (edition) edition.classList.toggle('is-stuck', y > 8);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var targets = document.querySelectorAll('[data-reveal]');
  if (reduce || capture || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var group = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty('--delay', Math.min(group, 5) * 0.06 + 's');
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- days-until counters ---------- */
  document.querySelectorAll('[data-countdown]').forEach(function (el) {
    var date = new Date(el.getAttribute('data-countdown') + 'T12:00:00');
    var today = new Date();
    var days = Math.round((date - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
    el.textContent = days > 0 ? days + (days === 1 ? ' day' : ' days') + ' out' : days === 0 ? 'Today' : 'Passed';
    if (days < 0) el.setAttribute('data-past', 'true');
  });

  /* ---------- archive stats count up once ---------- */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = Number(el.getAttribute('data-count'));
    if (reduce || capture || !isFinite(target)) return;
    el.textContent = '0';
    var started = false;
    var run = function () {
      if (started) return;
      started = true;
      var start = performance.now();
      var tick = function (now) {
        var p = Math.min((now - start) / 900, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) {
      var io2 = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { run(); io2.disconnect(); }
      }, { threshold: 0.4 });
      io2.observe(el);
    } else {
      run();
    }
  });

  /* ---------- state selector ---------- */
  var STATES = [
    ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
    ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'],
    ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'],
    ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'],
    ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
    ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
    ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
    ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'],
    ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
    ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'],
    ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming']
  ];
  var RUNOFF = { GA: 1, MS: 1, LA: 1 };

  function routeFor(code) {
    // Preview files are local; production routes are declared in data-route.
    return code === 'GA' ? 'ga.html' : null;
  }

  document.querySelectorAll('[data-state-select]').forEach(function (root) {
    var input = root.querySelector('input');
    var panel = root.querySelector('.select__panel');
    var list = root.querySelector('.select__list');
    var active = -1;

    function render(query) {
      var q = (query || '').trim().toLowerCase();
      var rows = STATES.filter(function (s) {
        return !q || s[1].toLowerCase().indexOf(q) > -1 || s[0].toLowerCase() === q;
      });
      list.innerHTML = '';
      active = -1;
      if (!rows.length) {
        list.innerHTML = '<li class="select__opt select__opt--empty">No state matches “' + q.replace(/[<>&]/g, '') + '”</li>';
        return;
      }
      rows.forEach(function (s) {
        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'select__opt';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', 'false');
        btn.dataset.code = s[0];
        btn.innerHTML = '<span>' + s[1] + (RUNOFF[s[0]] ? ' · runoff' : '') + '</span><span class="code">' + s[0] + '</span>';
        btn.addEventListener('click', function () { go(s[0], s[1]); });
        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    function open() {
      panel.hidden = false;
      root.dataset.open = 'true';
      input.setAttribute('aria-expanded', 'true');
      render(input.value);
    }
    function close() {
      panel.hidden = true;
      root.dataset.open = 'false';
      input.setAttribute('aria-expanded', 'false');
    }
    function go(code, name) {
      var href = routeFor(code);
      close();
      if (href) {
        window.location.href = href;
        return;
      }
      toast(name + ' guide is not in this two-page preview — the full set ships from /states/.');
    }

    input.addEventListener('focus', open);
    input.addEventListener('input', function () { open(); render(input.value); });
    input.addEventListener('keydown', function (e) {
      var options = [].slice.call(list.querySelectorAll('.select__opt[data-code]'));
      if (e.key === 'Escape') { close(); input.blur(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (panel.hidden) open();
        active = Math.max(0, Math.min(options.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1)));
        options.forEach(function (o, i) { o.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
        if (options[active]) options[active].scrollIntoView({ block: 'nearest' });
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        var pick = options[active] || options[0];
        if (pick) pick.click();
      }
    });
    document.addEventListener('click', function (e) {
      if (!root.contains(e.target)) close();
    });
    render('');
  });

  /* ---------- citation stamp on open ---------- */
  document.querySelectorAll('details.cite').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      var stamp = d.querySelector('.cite__stamp');
      if (stamp && !reduce) {
        stamp.classList.remove('stamp-in');
        void stamp.offsetWidth;
        stamp.classList.add('stamp-in');
      }
    });
  });

  /* ---------- tap-path overlay (driven by the review hub) ---------- */
  function setTapPath(on) {
    document.body.classList.toggle('tap-path', !!on);
  }
  window.__mwTapPath = setTapPath;
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'mw:tap-path') setTapPath(e.data.on);
  });
  if (new URLSearchParams(location.search).get('tapPath') === '1') setTapPath(true);

  /* ---------- easter eggs ---------- */
  // 1. Press G then A to jump to the Georgia card.
  var keys = '';
  var keyTimer;
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    keys = (keys + e.key.toLowerCase()).slice(-2);
    clearTimeout(keyTimer);
    keyTimer = setTimeout(function () { keys = ''; }, 900);
    if (keys === 'ga') {
      var card = document.querySelector('[data-jump="ga"]');
      if (card) {
        card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        card.classList.add('stamp-in');
        setTimeout(function () { card.classList.remove('stamp-in'); }, 500);
        toast('G-A · Georgia, Tuesday December 1');
      }
    }
  });

  // 2. The iris blinks after three taps on the wordmark.
  var mark = document.querySelector('.brand__mark');
  var taps = 0, tapTimer;
  if (mark) {
    mark.addEventListener('click', function () {
      taps += 1;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(function () { taps = 0; }, 1200);
      if (taps === 3) {
        mark.classList.remove('is-blink');
        void mark.offsetWidth;
        mark.classList.add('is-blink');
        toast('Hand-checked, not scraped.');
        taps = 0;
      }
    });
  }

  // 3. ?sources=1 opens every citation list.
  if (new URLSearchParams(location.search).get('sources') === '1') {
    document.querySelectorAll('details.cite').forEach(function (d) { d.open = true; });
  }

  /* ---------- deterministic capture ---------- */
  // Screenshots must never catch a section mid-reveal.
  if (new URLSearchParams(location.search).get('capture') === '1') {
    document.documentElement.classList.add('no-reveal');
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }
})();
