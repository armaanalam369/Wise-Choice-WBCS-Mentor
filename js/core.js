/* =====================================================================
   Wise Choice — Core Engine (js/core.js)
   State, Storage (localStorage + IndexedDB mirror), Master Dataset,
   Theme Studio, i18n/RTL, Animations, Confetti, Command Palette, Nav
   ===================================================================== */
(function () {
  'use strict';

  var WC = window.WC = window.WC || {};
  var DAY = 86400000;
  /* Spaced repetition intervals: same day (0), 1, 3, 7, 14 days */
  WC.DAY = DAY;
  WC.SR_INTERVALS = [0, 1, 3, 7, 14];
  WC.SR_STATUS = ['Not Learned', 'Learning', 'Needs Revision', 'Improving', 'Mastered'];

  WC.PALETTES = [
    { id: 'navy',     name: 'Navy Emerald Gold', c1: '#10b981', c2: '#f59e0b' },
    { id: 'sunset',   name: 'Sunset Coral',      c1: '#fb7185', c2: '#f97316' },
    { id: 'ocean',    name: 'Ocean Teal',        c1: '#14b8a6', c2: '#38bdf8' },
    { id: 'purple',   name: 'Royal Purple',      c1: '#a78bfa', c2: '#ec4899' },
    { id: 'rose',     name: 'Rose Gold',         c1: '#f43f5e', c2: '#f5c28b' },
    { id: 'forest',   name: 'Forest',            c1: '#22c55e', c2: '#a3e635' },
    { id: 'cyber',    name: 'Cyber Neon',        c1: '#22d3ee', c2: '#e879f9' },
    { id: 'contrast', name: 'High Contrast',     c1: '#fde047', c2: '#38bdf8' }
  ];

  WC.NAV_ITEMS = [
    { id: 'home',      label: 'Home',            icon: '🏠', mobile: true },
    { id: 'start',     label: 'Start Test',      icon: '🚀', mobile: true, short: 'Test' },
    { id: 'notes',     label: 'Smart Notes',     icon: '📒', mobile: true, short: 'Notes' },
    { id: 'revision',  label: 'Revision Centre', icon: '🔁', mobile: true, short: 'Revise' },
    { id: 'qbank',     label: 'Question Bank',   icon: '🗂️' },
    { id: 'wrong',     label: 'Wrong Questions', icon: '❌' },
    { id: 'analytics', label: 'Analytics',       icon: '📊' },
    { id: 'bookmarks', label: 'Bookmarks',       icon: '🔖' },
    { id: 'history',   label: 'History',         icon: '🕘' },
    { id: 'sources',   label: 'Sources',         icon: '📚' },
    { id: 'settings',  label: 'Settings',        icon: '⚙️' }
  ];

  WC.I18N = {
    en: { home: 'Home', start: 'Start Test', notes: 'Smart Notes', revision: 'Revise', more: 'More', ready: 'Exam Readiness', cutoff: 'Cut-Off Meter' },
    bn: { home: 'হোম', start: 'টেস্ট', notes: 'স্মার্ট নোটস', revision: 'রিভিশন', more: 'আরও', ready: 'পরীক্ষার প্রস্তুতি', cutoff: 'কাট-অফ মিটার' },
    hi: { home: 'होम', start: 'टेस्ट', notes: 'स्मार्ट नोट्स', revision: 'रिवीजन', more: 'अधिक', ready: 'परीक्षा तैयारी', cutoff: 'कट-ऑफ मीटर' },
    ur: { home: 'ہوم', start: 'ٹیسٹ', notes: 'سمارٹ نوٹس', revision: 'دہرائی', more: 'مزید', ready: 'امتحان کی تیاری', cutoff: 'کٹ آف میٹر' }
  };

  /* ---------- DOM & Format Helpers ---------- */
  WC.$ = function (s) { return document.querySelector(s); };
  WC.$$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  WC.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  WC.pct = function (a, b) { return b ? Math.round((a / b) * 100) : 0; };
  WC.pad = function (n) { return String(Math.floor(Math.max(0, n))).padStart(2, '0'); };
  WC.fmtTime = function (s) {
    s = Math.max(0, Math.round(s || 0));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h ? h + ':' + WC.pad(m) + ':' + WC.pad(sec) : WC.pad(m) + ':' + WC.pad(sec);
  };
  WC.dkey = function (d) {
    d = d || new Date();
    return d.getFullYear() + '-' + WC.pad(d.getMonth() + 1) + '-' + WC.pad(d.getDate());
  };
  WC.today0 = function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  WC.tone = function (p) { return p >= 75 ? 'var(--ok)' : p >= 50 ? 'var(--warn)' : 'var(--bad)'; };
  WC.shuf = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  WC.uid = function (prefix) { return (prefix || 'ID') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6); };

  /* ---------- Storage (localStorage + lightweight IndexedDB mirror) ---------- */
  WC.put = function (k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    if (k === 'wc_attempts' || k === 'wc_saved' || k === 'wc_custom_qs' || k === 'wc_sources') {
      WC.idbSave(k, v);
    }
  };
  WC.get = function (k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
  };
  WC.del = function (k) { try { localStorage.removeItem(k); } catch (e) {} };

  WC.idbSave = function (key, val) {
    if (!window.indexedDB) return;
    try {
      var req = indexedDB.open('wise_choice_db', 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      };
      req.onsuccess = function (e) {
        try {
          var db = e.target.result;
          var tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(val, key);
        } catch (err) {}
      };
    } catch (e) {}
  };

  /* ---------- Persistent App State ---------- */
  var baseCfg = window.EXAM_CONFIG || {
    brandName: 'Wise Choice', brandTagline: 'Exam Mentor', examName: 'WBCS Prelims',
    targetYear: 2026, language: 'en', fullMinutes: 150, totalMarks: 200,
    marksPerCorrect: 1, negativeMarking: 0.33, targetCutoff: 132, targetTimePerQ: 45, topics: []
  };

  WC.CFG = Object.assign({}, baseCfg, WC.get('wc_cfg', {}));
  WC.CFG.topics = (WC.CFG.topics && WC.CFG.topics.length) ? WC.CFG.topics : (baseCfg.topics || []);

  WC.SET = Object.assign({
    themeMode: 'dark',       // dark | light | auto
    palette: 'navy',
    customAccent: '',
    dailyRotate: false,
    font: 1,                 // 0 small, 1 normal, 2 large
    motion: true,
    sound: false,
    showTimer: true,
    shuffleQ: false,
    shuffleO: false,
    negMarking: true,
    instantExpl: false,
    autoNext: false,
    confirmSubmit: true,
    autoWrong: true,
    tools: true,
    fullscreen: false,
    focusMode: false,
    sidebarCollapsed: false
  }, WC.get('wc_set', {}));

  WC.ATT = WC.get('wc_attempts', []);     // Test/Quiz attempts
  WC.SAV = WC.get('wc_saved', {});        // { qId: { id, b, w, box, status, due, attempts, wrongs, history, whyTag, ... } }
  WC.DAYS = WC.get('wc_days', {});        // { 'YYYY-MM-DD': { q, t, sec } }
  WC.SEEN = WC.get('wc_seen', {});        // { qId: 1 }
  WC.NOTE_READ = WC.get('wc_note_read', {});     // { noteId: true }
  WC.NOTE_BM = WC.get('wc_note_bm', {});         // { noteId: true }
  WC.NOTE_HL = WC.get('wc_note_hl', {});         // { noteId: 'custom highlight' }
  WC.LINKS = WC.get('wc_links', []);             // Added external links/docs for iframe panel
  WC.CUSTOM_QS = WC.get('wc_custom_qs', []);     // Imported/added questions
  WC.SOURCES = WC.get('wc_sources', window.DEFAULT_SOURCES ? JSON.parse(JSON.stringify(window.DEFAULT_SOURCES)) : []);
  if (window.DEFAULT_SOURCES && Array.isArray(WC.SOURCES)) {
    var byId = {};
    WC.SOURCES.forEach(function (s) { byId[s.id] = s; });
    window.DEFAULT_SOURCES.forEach(function (ds) {
      if (!byId[ds.id]) WC.SOURCES.push(JSON.parse(JSON.stringify(ds)));
      else if (ds.status === 'Integrated' && byId[ds.id].status !== 'Integrated') {
        Object.assign(byId[ds.id], ds);
      }
    });
  }
  WC.SCROLL = {};
  WC.VIEW = 'home';
  WC.ACTIVE_EXAM = null;

  WC.saveAll = function () {
    WC.put('wc_cfg', WC.CFG);
    WC.put('wc_set', WC.SET);
    WC.put('wc_attempts', WC.ATT);
    WC.put('wc_saved', WC.SAV);
    WC.put('wc_days', WC.DAYS);
    WC.put('wc_seen', WC.SEEN);
    WC.put('wc_note_read', WC.NOTE_READ);
    WC.put('wc_note_bm', WC.NOTE_BM);
    WC.put('wc_note_hl', WC.NOTE_HL);
    WC.put('wc_links', WC.LINKS);
    WC.put('wc_custom_qs', WC.CUSTOM_QS);
    WC.put('wc_sources', WC.SOURCES);
  };

  /* ---------- Master Cumulative Dataset ---------- */
  WC.TOPIC_MAP = {};
  WC.TOPIC_NAMES = [];
  WC.refreshTopics = function () {
    WC.TOPIC_MAP = {};
    WC.TOPIC_NAMES = [];
    (WC.CFG.topics || []).forEach(function (t) {
      WC.TOPIC_MAP[t.n] = t;
      WC.TOPIC_NAMES.push(t.n);
    });
  };
  WC.refreshTopics();

  WC.getAllQuestions = function () {
    var seenIds = {}, out = [];
    function pushQ(q, fallbackSrc) {
      if (!q || !q.q || !Array.isArray(q.o)) return;
      var id = q.id || q._k || ('Q-' + (out.length + 1));
      if (seenIds[id]) return;
      seenIds[id] = 1;
      out.push(Object.assign({}, q, {
        id: id,
        sourceId: q.sourceId || fallbackSrc || 'SRC-UNKNOWN',
        sourceRef: q.sourceRef || (fallbackSrc ? fallbackSrc + ' · ' + id : id),
        subject: q.subject || (WC.TOPIC_MAP[q.s] ? WC.TOPIC_MAP[q.s].group : q.s),
        subtopic: q.subtopic || q.c || 'General',
        a: typeof q.a === 'number' ? q.a : 0
      }));
    }
    (window.SAMPLE_QUESTIONS || []).forEach(function (q) { pushQ(q, 'SRC-SAMPLE-V1'); });
    (WC.CUSTOM_QS || []).forEach(function (q) { pushQ(q, q.sourceId || 'SRC-CUSTOM'); });
    if (window.PAPERS) {
      Object.keys(window.PAPERS).forEach(function (yr) {
        var p = window.PAPERS[yr];
        if (p && Array.isArray(p.questions)) {
          p.questions.forEach(function (q, idx) {
            pushQ(Object.assign({}, q, {
              id: q.id || ('PYQ-' + yr + '-' + String(idx + 1).padStart(3, '0')),
              sourceId: 'SRC-PYQ-' + yr,
              sourceRef: WC.CFG.examName + ' ' + yr + ' · Q' + (idx + 1)
            }), 'SRC-PYQ-' + yr);
          });
        }
      });
    }
    return out;
  };

  /* ---------- Theme Studio & Language / RTL ---------- */
  WC.applyPrefs = function () {
    var root = document.documentElement;
    var mode = WC.SET.themeMode;
    if (mode === 'auto') {
      mode = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
    }
    root.dataset.theme = mode;

    var pal = WC.SET.palette || 'navy';
    if (WC.SET.dailyRotate) {
      var dayIdx = Math.floor(WC.today0() / DAY) % WC.PALETTES.length;
      pal = WC.PALETTES[dayIdx].id;
    }
    root.dataset.pal = pal;

    if (WC.SET.customAccent) {
      root.style.setProperty('--a', WC.SET.customAccent);
    } else {
      root.style.removeProperty('--a');
    }

    root.style.setProperty('--fs', ['14.5px', '16px', '17.8px'][WC.SET.font] || '16px');
    root.dataset.motion = WC.SET.motion ? 'on' : 'off';

    var lang = WC.CFG.language || 'en';
    root.lang = lang;
    root.dir = (lang === 'ur') ? 'rtl' : 'ltr';

    var sb = WC.$('#sidebar');
    if (sb) sb.classList.toggle('collapsed', !!WC.SET.sidebarCollapsed);
    var st = WC.$('#sbThemeIcon');
    if (st) st.textContent = mode === 'dark' ? '🌙' : '☀️';
    var bn = WC.$('#brandName');
    if (bn) bn.textContent = WC.CFG.brandName || 'Wise Choice';
    var tt = WC.$('#tbTitle');
    if (tt) tt.textContent = WC.CFG.examName || 'Wise Choice';
  };

  WC.t = function (key) {
    var pack = WC.I18N[WC.CFG.language || 'en'] || WC.I18N.en;
    return pack[key] || WC.I18N.en[key] || key;
  };

  /* ---------- Sound (subtle Web Audio) ---------- */
  WC.beep = function (freq, dur) {
    if (!WC.SET.sound) return;
    try {
      var ctx = WC._actx || (WC._actx = new (window.AudioContext || window.webkitAudioContext)());
      var osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq || 520;
      g.gain.value = 0.04;
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + (dur || 0.07));
    } catch (e) {}
  };

  /* ---------- Toast, Modal, Sheets, Iframe Viewer ---------- */
  WC.toast = function (msg) {
    var el = WC.$('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(WC._toastT);
    WC._toastT = setTimeout(function () { el.classList.remove('show'); }, 2600);
  };

  WC.openModal = function (html) {
    var b = WC.$('#genModalBody'), m = WC.$('#genModal');
    if (!b || !m) return;
    b.innerHTML = html;
    m.classList.add('show');
  };
  WC.closeModal = function () {
    var m = WC.$('#genModal');
    if (m) m.classList.remove('show');
  };

  WC.closeSheets = function () {
    WC.$$('.sheet').forEach(function (s) { s.classList.remove('show', 'full'); });
    var sh = WC.$('#shade'); if (sh) sh.classList.remove('show');
    var fw = WC.$('#fabWrap'); if (fw) fw.classList.remove('open');
  };
  WC.openSheet = function (id) {
    WC.closeSheets();
    var el = WC.$('#' + id), sh = WC.$('#shade');
    if (el) el.classList.add('show');
    if (sh) sh.classList.add('show');
  };

  WC.openIframe = function (title, url, htmlContent) {
    WC.$('#ifTitle').textContent = title || 'Viewer';
    var a = WC.$('#ifNewTab');
    if (url) { a.href = url; a.style.display = ''; } else { a.style.display = 'none'; }
    var body = WC.$('#ifBody');
    if (url) {
      body.innerHTML = '<p class="mu xs">If the site blocks embedded viewing, tap <b>↗ Tab</b> above.</p>' +
        '<iframe src="' + WC.esc(url) + '" title="' + WC.esc(title) + '" sandbox="allow-scripts allow-same-origin allow-forms"></iframe>';
    } else {
      body.innerHTML = '<div class="card flat" style="margin:0;overflow:auto;flex:1">' + (htmlContent || '') + '</div>';
    }
    WC.openSheet('iframeSheet');
  };

  /* ---------- Liquid-Fill Meter Component ---------- */
  WC.liquidMeter = function (pctVal, label, sub, large) {
    var p = Math.max(0, Math.min(100, Math.round(pctVal || 0)));
    return '<div class="liquid ' + (large ? 'lg' : '') + '" style="--pct:' + p + '%" role="img" aria-label="' + WC.esc(label + ' ' + p + '%') + '">' +
      '<div class="fill"></div>' +
      '<div class="txt"><b>' + p + '%</b><small>' + WC.esc(sub || label) + '</small></div>' +
      '</div>';
  };

  /* ---------- Confetti ---------- */
  WC.confetti = function () {
    if (!WC.SET.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var cv = WC.$('#confettiCanvas'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
    var cols = ['#10b981', '#f59e0b', '#38bdf8', '#fb7185', '#a78bfa', '#22c55e'];
    var ps = [];
    for (var i = 0; i < 95; i++) {
      ps.push({
        x: W / 2 + (Math.random() - 0.5) * 140, y: H * 0.28,
        vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4,
        w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
        r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, c: cols[i % cols.length]
      });
    }
    var st = performance.now();
    (function loop(t) {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (q) {
        q.vy += 0.28; q.vx *= 0.99; q.x += q.vx; q.y += q.vy; q.r += q.vr;
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.fillStyle = q.c;
        ctx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); ctx.restore();
      });
      if (t - st < 3200) requestAnimationFrame(loop); else ctx.clearRect(0, 0, W, H);
    })(st);
  };

  /* ---------- Export / Download Helper ---------- */
  WC.download = function (filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
  };

  /* ---------- Streaks & Due Count ---------- */
  WC.streak = function () {
    var n = 0, d = new Date();
    if (!WC.DAYS[WC.dkey(d)]) d.setDate(d.getDate() - 1);
    while (WC.DAYS[WC.dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  WC.dueItems = function () {
    var now = WC.today0();
    return Object.keys(WC.SAV).map(function (k) { return WC.SAV[k]; })
      .filter(function (e) { return e.w && e.status !== 'Mastered' && (e.due || 0) <= now; });
  };
  WC.wrongItems = function () {
    return Object.keys(WC.SAV).map(function (k) { return WC.SAV[k]; })
      .filter(function (e) { return e.w && e.status !== 'Mastered'; });
  };
  WC.bookmarkItems = function () {
    return Object.keys(WC.SAV).map(function (k) { return WC.SAV[k]; }).filter(function (e) { return e.b; });
  };

  /* ---------- Navigation Shell ---------- */
  WC.renderNavChrome = function () {
    var due = WC.dueItems().length;
    var sb = WC.$('#sbNav');
    if (sb) {
      sb.innerHTML = WC.NAV_ITEMS.map(function (it) {
        var active = WC.VIEW === it.id ? 'on' : '';
        var b = (it.id === 'revision' && due) ? '<span class="badge">' + due + '</span>' : '';
        return '<button class="sb-item ' + active + '" data-act="nav" data-v="' + it.id + '">' +
          '<span class="ic">' + it.icon + '</span><span class="sb-label">' + WC.esc(it.label) + '</span>' + b + '</button>';
      }).join('');
    }
    var bn = WC.$('#bnav');
    if (bn) {
      var mob = WC.NAV_ITEMS.filter(function (i) { return i.mobile; });
      bn.innerHTML = mob.map(function (it) {
        return '<button class="' + (WC.VIEW === it.id ? 'on' : '') + '" data-act="nav" data-v="' + it.id + '">' +
          '<span class="ic">' + it.icon + '</span><span>' + WC.esc(WC.t(it.id) || it.short || it.label) + '</span></button>';
      }).join('') + '<button data-act="moresheet"><span class="ic">☰</span><span>' + WC.esc(WC.t('more')) + '</span></button>';
    }
    var mg = WC.$('#moreGrid');
    if (mg) {
      mg.innerHTML = WC.NAV_ITEMS.map(function (it) {
        return '<button class="more-tile" data-act="nav" data-v="' + it.id + '">' +
          '<span class="ic">' + it.icon + '</span><span>' + WC.esc(it.label) + '</span></button>';
      }).join('');
    }
    var cur = WC.NAV_ITEMS.find(function (i) { return i.id === WC.VIEW; });
    var br = WC.$('#tbBread');
    if (br) br.textContent = WC.CFG.examName + ' ' + WC.CFG.targetYear + ' · ' + (cur ? cur.label : 'Home');
  };

  WC.navigate = function (view, opts) {
    opts = opts || {};
    if (WC.ACTIVE_EXAM && !opts.force) {
      if (!confirm('Leave the active test? Your progress is auto-saved and can be resumed.')) return;
      if (WC.exitExamUI) WC.exitExamUI(true);
    }
    WC.SCROLL[WC.VIEW] = window.scrollY;
    WC.VIEW = view || 'home';
    WC.closeSheets();
    WC.closeModal();
    if (!opts.fromPop && window.history && history.pushState) {
      try { history.pushState({ view: WC.VIEW }, '', '#' + WC.VIEW); } catch (e) {}
    }
    WC.renderNavChrome();
    var fn = WC.VIEWS && WC.VIEWS[WC.VIEW];
    var app = WC.$('#app');
    if (fn && app) {
      app.innerHTML = fn();
      app.classList.remove('in'); void app.offsetWidth; app.classList.add('in');
      window.scrollTo(0, opts.keepScroll ? (WC.SCROLL[WC.VIEW] || 0) : 0);
      if (WC.VIEW_HOOKS && WC.VIEW_HOOKS[WC.VIEW]) WC.VIEW_HOOKS[WC.VIEW]();
    }
  };

  window.addEventListener('popstate', function (e) {
    var v = (e.state && e.state.view) || (location.hash ? location.hash.slice(1) : 'home');
    if (WC.VIEWS && WC.VIEWS[v]) WC.navigate(v, { fromPop: true, keepScroll: true });
  });

  /* ---------- Command Palette / Global Search ---------- */
  WC.openCmd = function () {
    WC.$('#cmdModal').classList.add('show');
    var inp = WC.$('#cmdInput'); inp.value = ''; inp.focus();
    WC.renderCmd('');
  };
  WC.closeCmd = function () { WC.$('#cmdModal').classList.remove('show'); };
  WC.renderCmd = function (q) {
    q = (q || '').trim().toLowerCase();
    var items = [];
    WC.NAV_ITEMS.forEach(function (it) {
      if (!q || it.label.toLowerCase().indexOf(q) > -1) {
        items.push({ ic: it.icon, t: 'Go to ' + it.label, s: 'View', act: 'nav', v: it.id });
      }
    });
    if (q.length >= 2) {
      WC.getAllQuestions().filter(function (x) {
        return (x.q + ' ' + x.s + ' ' + x.subtopic).toLowerCase().indexOf(q) > -1;
      }).slice(0, 6).forEach(function (x) {
        items.push({ ic: '❓', t: x.q.slice(0, 72), s: x.s + ' · ' + x.id, act: 'nav', v: 'qbank' });
      });
      (window.SMART_NOTES || []).filter(function (n) {
        return (n.title + ' ' + n.topic + ' ' + n.summary).toLowerCase().indexOf(q) > -1;
      }).slice(0, 5).forEach(function (n) {
        items.push({ ic: '📒', t: n.title, s: 'Note · ' + n.topic, act: 'opennote', v: n.id });
      });
    }
    var html = items.length
      ? items.map(function (it) {
          return '<button class="cmd-item" data-act="' + it.act + '" data-v="' + WC.esc(it.v) + '">' +
            '<span>' + it.ic + '</span><span><b>' + WC.esc(it.t) + '</b><br><small class="mu">' + WC.esc(it.s) + '</small></span></button>';
        }).join('')
      : '<p class="mu" style="padding:12px">No matching results.</p>';
    WC.$('#cmdResults').innerHTML = html;
  };

  /* ---------- Theme Studio Quick Modal ---------- */
  WC.openThemeModal = function () {
    var html = '<div class="sheet-head"><b>🎨 Theme Studio</b><button class="btn g s" data-act="closemodal">✕</button></div>' +
      '<div class="chips" style="margin-bottom:12px">' +
      ['dark', 'light', 'auto'].map(function (m) {
        return '<button class="chip ' + (WC.SET.themeMode === m ? 'on' : '') + '" data-act="thememode" data-v="' + m + '">' + m[0].toUpperCase() + m.slice(1) + '</button>';
      }).join('') +
      '</div><div class="pal-grid">' +
      WC.PALETTES.map(function (p) {
        return '<button class="pal-card ' + (WC.SET.palette === p.id ? 'on' : '') + '" data-act="setpal" data-v="' + p.id + '">' +
          '<span class="pal-sw" style="background:linear-gradient(135deg,' + p.c1 + ',' + p.c2 + ')"></span><b class="xs">' + WC.esc(p.name) + '</b></button>';
      }).join('') + '</div>';
    WC.openModal(html);
  };

  /* ---------- Onboarding Tour ---------- */
  WC.TOUR = [
    { i: '👋', t: 'Welcome to Wise Choice v' + (window.APP_VERSION || '1.0'), d: 'Your exam-agnostic Quiz cum Test & Personal Exam Mentor. Built for Android, offline-ready, with all 25 WBCS Prelims PYQs (2000–2024) integrated.' },
    { i: '🚀', t: '10 Test & Quiz Modes', d: 'Full-Length, Practice, Topic-Wise, Source-Wise, Random, Custom, Previous Mistakes, Revision, Speed Drill, and Cut-Off Simulation — with Two-Round strategy & confidence tags.' },
    { i: '📊', t: 'Real Analytics, SWOT & Mentor', d: 'Track Exam Readiness, Cut-Off Meter, Time Traps, Silly vs Concept Gap, Guessing ROI, Score-Bleeding Simulator, and auto-updating SWOT.' },
    { i: '📒', t: 'Syllabus-Wise Smart Notes', d: 'Includes WBCS Prelims, Mains & Interview instructions + marks analysis. Once you upload 2000–2024 PYQs, Topper Notes expand by syllabus topic (not year-wise).' }
  ];
  WC.showTour = function (idx) {
    var s = WC.TOUR[idx]; if (!s) return;
    WC._tourIdx = idx;
    var last = idx === WC.TOUR.length - 1;
    WC.$('#tourOv').innerHTML = '<div class="ovc"><div class="ov-big">' + s.i + '</div><h2>' + s.t + '</h2><p class="mu">' + s.d + '</p>' +
      '<div class="dots">' + WC.TOUR.map(function (_, i) { return '<i class="' + (i === idx ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="row center">' + (idx ? '<button class="btn g" data-act="tourprev">← Back</button>' : '<button class="btn g" data-act="tourend">Skip</button>') +
      '<button class="btn" data-act="' + (last ? 'tourend' : 'tournext') + '">' + (last ? 'Start Learning 🚀' : 'Next →') + '</button></div></div>';
    WC.$('#tourOv').classList.add('show');
  };

  /* ---------- Global Click & Keyboard Delegation ---------- */
  WC.ACTIONS = {
    nav: function (v) { WC.closeCmd(); WC.navigate(v); },
    togglesb: function () { WC.SET.sidebarCollapsed = !WC.SET.sidebarCollapsed; WC.saveAll(); WC.applyPrefs(); },
    theme: function () {
      WC.SET.themeMode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      WC.saveAll(); WC.applyPrefs(); WC.toast(WC.SET.themeMode === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
    },
    thememode: function (v) { WC.SET.themeMode = v; WC.saveAll(); WC.applyPrefs(); WC.openThemeModal(); if (WC.VIEW === 'settings') WC.navigate('settings', { keepScroll: true, force: true }); },
    setpal: function (v) { WC.SET.palette = v; WC.SET.customAccent = ''; WC.saveAll(); WC.applyPrefs(); WC.openThemeModal(); if (WC.VIEW === 'settings') WC.navigate('settings', { keepScroll: true, force: true }); },
    thememodal: WC.openThemeModal,
    closemodal: WC.closeModal,
    closesheets: WC.closeSheets,
    moresheet: function () { WC.openSheet('moreSheet'); },
    fabtoggle: function () {
      var fw = WC.$('#fabWrap'), open = fw.classList.toggle('open');
      WC.$('#fabMain').setAttribute('aria-expanded', open ? 'true' : 'false');
    },
    totop: function () { WC.closeSheets(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    cmdopen: WC.openCmd,
    cmdclose: WC.closeCmd,
    iffull: function () { WC.$('#iframeSheet').classList.toggle('full'); },
    tournext: function () { WC.showTour(WC._tourIdx + 1); },
    tourprev: function () { WC.showTour(WC._tourIdx - 1); },
    tourend: function () { WC.$('#tourOv').classList.remove('show'); WC.put('wc_tour', 1); }
  };

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t || t.disabled) return;
    var act = t.dataset.act, fn = WC.ACTIONS[act];
    if (fn) { WC.beep(480, 0.04); fn(t.dataset.v, t); }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'cmdInput') WC.renderCmd(e.target.value);
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      WC.openCmd();
    } else if (e.key === 'Escape') {
      WC.closeCmd();
      WC.closeModal();
      WC.closeSheets();
    }
  });

  /* Register Service Worker for offline PWA support */
  if (!window.__WC_SINGLE_FILE__ && 'serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  WC.applyPrefs();
})();
