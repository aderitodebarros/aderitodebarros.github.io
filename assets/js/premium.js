/* Premium interactions — progressive enhancement, safe to fail.
   navbar state, reading progress, ⌘K palette, terminal, split-text, tilt, magnetic. */
(function () {
  'use strict';

  var nav = document.querySelector('.navbar.fixed-top');
  var prog = document.querySelector('.p-progress');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Navbar solid-on-scroll + reading progress --- */
  function onScroll() {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);
    if (prog) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* --- Command palette (⌘K / Ctrl+K) — functional, runs even reduced-motion --- */
  (function () {
    var root = document.getElementById('cmdk');
    if (!root) return;
    var input = root.querySelector('.p-cmdk-input');
    var list = root.querySelector('.p-cmdk-list');
    function go(hash) { close(); var el = document.querySelector(hash); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    function ext(url) { close(); window.open(url, '_blank', 'noopener'); }
    function theme() { var cb = document.getElementById('theme-mode'); if (cb) cb.click(); close(); }
    var commands = [
      { i: '#', label: 'Início', hint: 'home', run: function () { go('#inicio'); } },
      { i: '#', label: 'Competências', hint: 'skills', run: function () { go('#servicos'); } },
      { i: '#', label: 'Trabalhos', hint: 'work', run: function () { go('#trabalhos'); } },
      { i: '#', label: 'Acerca', hint: 'about', run: function () { go('#acerca'); } },
      { i: '↗', label: 'Contactar no WhatsApp', hint: 'whatsapp', run: function () { ext('https://wa.me/+258841357516'); } },
      { i: '↗', label: 'Enviar email', hint: 'mail', run: function () { close(); location.href = 'mailto:aderitodebarros@gmail.com'; } },
      { i: '↗', label: 'GitHub', hint: 'github', run: function () { ext('https://github.com/aderitodebarros'); } },
      { i: '↗', label: 'LinkedIn', hint: 'linkedin', run: function () { ext('https://www.linkedin.com/in/ad%C3%A9rito-de-barros-798bb2229/'); } },
      { i: '◐', label: 'Alternar tema claro / escuro', hint: 'theme', run: theme }
    ];
    var filtered = commands.slice(), sel = 0;
    function render() {
      list.innerHTML = '';
      if (!filtered.length) { list.innerHTML = '<li class="p-cmdk-empty">Sem resultados.</li>'; return; }
      filtered.forEach(function (c, idx) {
        var li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', idx === sel ? 'true' : 'false');
        li.innerHTML = '<span class="i"></span><span class="lbl"></span><span class="hint"></span>';
        li.children[0].textContent = c.i;
        li.children[1].textContent = c.label;
        li.children[2].textContent = c.hint;
        li.addEventListener('click', c.run);
        li.addEventListener('mousemove', function () { if (sel !== idx) { sel = idx; mark(); } });
        list.appendChild(li);
      });
    }
    function mark() { Array.prototype.forEach.call(list.children, function (li, idx) { li.setAttribute('aria-selected', idx === sel ? 'true' : 'false'); }); }
    function filt(q) { q = q.trim().toLowerCase(); filtered = q ? commands.filter(function (c) { return (c.label + ' ' + c.hint).toLowerCase().indexOf(q) >= 0; }) : commands.slice(); sel = 0; render(); }
    function openP() { root.hidden = false; input.value = ''; filt(''); setTimeout(function () { input.focus(); }, 30); }
    function close() { root.hidden = true; }
    function ensure() { var li = list.children[sel]; if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' }); }
    input.addEventListener('input', function () { filt(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, filtered.length - 1); mark(); ensure(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); ensure(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (filtered[sel]) filtered[sel].run(); }
      else if (e.key === 'Escape') { close(); }
    });
    root.querySelector('.p-cmdk-backdrop').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); root.hidden ? openP() : close(); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-cmdk-open]'), function (b) { b.addEventListener('click', openP); });
    render();
  })();

  /* --- Terminal (whoami) --- */
  (function () {
    var out = document.getElementById('termOut');
    if (!out) return;
    var seq = [
      { c: 'pr', x: '$ ' }, { c: '', x: 'whoami\n' },
      { c: 'ou', x: 'Adérito De Barros — Full-Stack Developer\n' },
      { c: 'pr', x: '$ ' }, { c: '', x: 'cat stack.txt\n' },
      { c: 'ou', x: 'Laravel · Vue.js · MySQL · M-Pesa · Git\n' },
      { c: 'pr', x: '$ ' }
    ];
    function span(c, txt) { var s = document.createElement('span'); if (c) s.className = c; s.textContent = txt; out.appendChild(s); }
    if (reduce) { seq.forEach(function (l) { span(l.c, l.x); }); return; }
    var li = 0, ci = 0, cur = null;
    function step() {
      if (li >= seq.length) return;
      var l = seq[li];
      if (ci === 0) { cur = document.createElement('span'); if (l.c) cur.className = l.c; out.appendChild(cur); }
      cur.textContent += l.x.charAt(ci++);
      if (ci >= l.x.length) { li++; ci = 0; setTimeout(step, l.c === 'ou' ? 430 : 110); }
      else { setTimeout(step, l.c === '' ? 60 : 9); }
    }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); setTimeout(step, 250); } });
    }, { threshold: .4 });
    io.observe(out.closest('.p-term') || out);
  })();

  if (reduce) return; // remaining effects are motion

  /* --- Split-text reveal on the hero headline --- */
  (function () {
    var h1 = document.querySelector('#inicio h1');
    if (!h1) return;
    var frag = document.createDocumentFragment(), i = 0;
    Array.prototype.forEach.call(h1.childNodes, function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (chunk) {
          if (chunk === '') return;
          if (/^\s+$/.test(chunk)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'p-word'; w.textContent = chunk;
          w.style.animationDelay = (0.12 + i * 0.06) + 's'; i++; frag.appendChild(w);
        });
      } else if (node.nodeType === 1) {
        var w = document.createElement('span'); w.className = 'p-word';
        w.style.animationDelay = (0.12 + i * 0.06) + 's'; i++;
        w.appendChild(node.cloneNode(true)); frag.appendChild(w);
      }
    });
    h1.textContent = ''; h1.appendChild(frag); h1.classList.add('p-split');
  })();

  /* --- 3D tilt --- */
  function addTilt(el, max) {
    var rect = null;
    el.addEventListener('mouseenter', function () { rect = el.getBoundingClientRect(); });
    el.addEventListener('mousemove', function (e) {
      if (!rect) rect = el.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = 'rotateY(' + (px * max) + 'deg) rotateX(' + (-py * max) + 'deg)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; rect = null; });
  }
  var mockup = document.querySelector('#inicio .p-browser');
  if (mockup) addTilt(mockup, 5);
  Array.prototype.forEach.call(document.querySelectorAll('.p-project .p-figure'), function (el) { addTilt(el, 6); });

  /* --- Magnetic buttons --- */
  Array.prototype.forEach.call(document.querySelectorAll('.btn-lg'), function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.25 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.25 + 'px)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  });
})();

/* ==========================================================================
   Hero phone — M-Pesa flow animation
   Independent IIFE, progressive enhancement, safe to fail silently.
   ========================================================================== */
(function () {
  'use strict';

  var screen = document.getElementById('phoneScreen');
  if (!screen) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FRAMES = [
    // 1 · shop
    '<div class="p-mp-eyebrow">MUDESA · loja</div>' +
      '<div class="p-mp-card">Camisetas serigrafia<strong>2 500 MT</strong></div>' +
      '<div class="p-mp-cta">Pagar com M-Pesa</div>',
    // 2 · USSD dial
    '<div class="p-mp-eyebrow">USSD</div>' +
      '<div class="p-mp-ussd">*150*<span style="color:var(--p-ink)">00</span>#</div>' +
      '<div class="p-mp-hint" style="margin-top:8px">a marcar…</div>' +
      '<div class="p-mp-keys"><span class="p-mp-key">1</span><span class="p-mp-key">2</span><span class="p-mp-key">3</span></div>',
    // 3 · PIN
    '<div class="p-mp-eyebrow">M-Pesa</div>' +
      '<div class="p-mp-line">Introduza o seu PIN para confirmar pagamento de <strong>2 500 MT</strong> a MUDESA</div>' +
      '<div class="p-mp-pin">● ● ● _</div>' +
      '<div class="p-mp-hint">a aguardar…</div>',
    // 4 · success
    '<div class="p-mp-success">' +
      '<div class="p-mp-check">✓</div>' +
      '<div class="p-mp-success-title">Pagamento confirmado</div>' +
      '<div class="p-mp-success-meta">2 500 MT enviados a<br>MUDESA · ref MZ8421</div>' +
    '</div>',
    // 5 · site delivered
    '<div class="p-mp-eyebrow">mudesa.co.mz</div>' +
      '<div class="p-mp-site-bar">SOLUÇÕES EM<strong>GRÁFICA</strong></div>' +
      '<div class="p-mp-toast p-mp-toast--ok">✓ encomenda confirmada</div>' +
      '<div class="p-mp-toast p-mp-toast--info">recibo enviado por SMS</div>' +
      '<div class="p-mp-hint">obrigado pela sua compra</div>'
  ];

  screen.innerHTML = '<div class="p-phone-frame"></div>';
  var frame = screen.querySelector('.p-phone-frame');
  if (reduce) {
    frame.innerHTML = FRAMES[3]; // mostra "pagamento confirmado" sem ciclar
    return;
  }
  var idx = 0;
  var paint = function () {
    frame.style.opacity = 0;
    setTimeout(function () {
      frame.innerHTML = FRAMES[idx];
      frame.style.opacity = 1;
      idx = (idx + 1) % FRAMES.length;
    }, 160);
  };
  paint();
  setInterval(paint, 3200);
})();

/* ==========================================================================
   GitHub telemetry bar — live data, cached 1h, silent failure
   ========================================================================== */
(function () {
  'use strict';

  var contribEl = document.querySelector('[data-gh="contrib"]');
  var lastPushEl = document.querySelector('[data-gh="lastPush"]');
  var buildEl = document.querySelector('[data-gh="build"]');
  if (!contribEl && !lastPushEl && !buildEl) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (buildEl) {
    var d = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    buildEl.textContent = 'build ' + d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + ' · live';
  }

  function rel(ts) {
    if (!ts) return 'recentemente';
    var diff = (Date.now() - new Date(ts).getTime()) / 1000;
    if (diff < 60) return Math.max(1, Math.floor(diff)) + 's atrás';
    if (diff < 3600) return Math.floor(diff / 60) + 'm atrás';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h atrás';
    if (diff < 604800) return Math.floor(diff / 86400) + 'd atrás';
    if (diff < 2419200) return Math.floor(diff / 604800) + 'sem atrás';
    return Math.floor(diff / 2628000) + 'mês atrás';
  }

  function renderSkeleton() {
    if (!contribEl) return;
    contribEl.innerHTML = '';
    for (var w = 0; w < 52; w++) {
      var col = document.createElement('div');
      col.className = 'p-contrib-week';
      for (var di = 0; di < 7; di++) {
        col.appendChild(document.createElement('div')).className = 'p-contrib-cell';
      }
      contribEl.appendChild(col);
    }
  }

  function renderContrib(days) {
    if (!contribEl || !days || !days.length) return;
    contribEl.innerHTML = '';
    var totalWeeks = Math.min(52, Math.ceil(days.length / 7));
    var startIdx = Math.max(0, days.length - totalWeeks * 7);
    for (var w = 0; w < totalWeeks; w++) {
      var col = document.createElement('div');
      col.className = 'p-contrib-week';
      for (var di = 0; di < 7; di++) {
        var day = days[startIdx + w * 7 + di];
        var cell = document.createElement('div');
        cell.className = 'p-contrib-cell';
        if (day) {
          if (day.level) cell.setAttribute('data-l', day.level);
          cell.title = day.count + ' contribuições · ' + day.date;
        }
        col.appendChild(cell);
      }
      contribEl.appendChild(col);
    }
  }

  function renderLastPush(ts) {
    if (!lastPushEl) return;
    lastPushEl.textContent = rel(ts);
    if (!reduce && ts) {
      setInterval(function () { lastPushEl.textContent = rel(ts); }, 60000);
    }
  }

  renderSkeleton();

  var KEY = 'aderito:gh:v1', TTL = 60 * 60 * 1000;
  var raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (raw && raw.data && (Date.now() - raw.ts) < TTL) {
    renderContrib(raw.data.contributions);
    renderLastPush(raw.data.lastPush);
    return;
  }

  var p1 = fetch('https://api.github.com/users/aderitodebarros/events?per_page=30')
    .then(function (r) { return r.ok ? r.json() : []; })
    .catch(function () { return []; });
  var p2 = fetch('https://github-contributions-api.jogruber.de/v4/aderitodebarros?y=last')
    .then(function (r) { return r.ok ? r.json() : null; })
    .catch(function () { return null; });

  Promise.all([p1, p2]).then(function (results) {
    var events = results[0] || [];
    var contrib = results[1] || null;
    var pushEvent = null;
    for (var i = 0; i < events.length; i++) {
      if (events[i].type === 'PushEvent') { pushEvent = events[i]; break; }
    }
    var lastPush = pushEvent ? pushEvent.created_at : (events[0] ? events[0].created_at : null);
    var contributions = contrib && contrib.contributions ? contrib.contributions : [];
    var data = { lastPush: lastPush, contributions: contributions };
    try { localStorage.setItem(KEY, JSON.stringify({ data: data, ts: Date.now() })); } catch (e) {}
    if (contributions.length) renderContrib(contributions);
    renderLastPush(lastPush);
  });
})();
