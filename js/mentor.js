/* =====================================================================
   Wise Choice — Views, Smart Notes, Sources, SWOT & Settings (js/mentor.js)
   11 Complete Views · Zero Dead Controls · Offline-Ready
   ===================================================================== */
(function () {
  'use strict';
  var WC = window.WC;
  var WIZ = { mode: 'practice', sourceId: 'all', topics: [], count: 10, mins: 15, neg: false, shuffleQ: true, shuffleO: false, instant: true };
  var NOTE_TAB = 'notes'; // notes | syllabus | links
  var NOTE_MODE = 'full'; // full | oneliner
  var NOTE_Q = '';
  var QB_Q = '', QB_TOPIC = 'all', QB_SRC = 'all';
  var SRC_PAGE = 1, SRC_PER = 8;
  var WHY_TAGS = ['Concept Gap', 'Silly Mistake', 'Misread Question', 'Memory Lapse', 'Time Pressure', 'Overthinking'];

  function emptyState(icon, title, desc, ctaLabel, ctaAct, ctaVal) {
    return '<div class="card empty"><b>' + icon + '</b><div class="ttl">' + WC.esc(title) + '</div><p class="mu">' + WC.esc(desc) + '</p>' +
      (ctaLabel ? '<button class="btn s" style="margin-top:12px" data-act="' + ctaAct + '" data-v="' + WC.esc(ctaVal || '') + '">' + WC.esc(ctaLabel) + '</button>' : '') + '</div>';
  }

  WC.VIEWS = {};

  /* ---------- 1. HOME ---------- */
  WC.VIEWS.home = function () {
    var a = WC.computeAnalytics();
    var s = WC.streak();
    var due = WC.dueItems();
    var allQs = WC.getAllQuestions();
    var unfinished = WC.get('wc_active_exam', null);
    var quote = (window.QUOTES || [])[Math.floor(WC.today0() / WC.DAY) % Math.max(1, (window.QUOTES || []).length)] || 'Consistent revision wins.';
    var weakTopic = a.weaknesses.find(function (w) { return w.act === 'ptopic'; });
    var topThreat = a.threats[0];

    var rx = [];
    if (due.length) rx.push({ ic: '🔁', t: 'Clear ' + due.length + ' overdue revision card(s)', act: 'startrev', v: '', btn: 'Revise Now' });
    if (weakTopic) rx.push({ ic: '🎯', t: 'Attack weakest topic: ' + weakTopic.label + ' (' + weakTopic.detail + ')', act: 'ptopic', v: weakTopic.label, btn: 'Practise 10' });
    rx.push({ ic: '⚡', t: 'Daily 10-question Speed Drill (25s/Q)', act: 'speeddrill', v: '', btn: 'Start Drill' });
    if (topThreat) rx.push({ ic: '🛡️', t: 'SWOT Priority: ' + topThreat.label + ' — ' + topThreat.detail, act: topThreat.act, v: topThreat.v, btn: topThreat.btn });

    return '<section class="hero-card">' +
      '<div class="hero-row">' +
      '<div class="hero-copy">' +
      '<span class="hero-pill"><span class="streak-flame">🔥</span> ' + s + '-day streak · v' + (window.APP_VERSION || '1.0') + '</span>' +
      '<h1>' + WC.esc(WC.CFG.examName) + ' ' + WC.esc(WC.CFG.targetYear) + '</h1>' +
      '<p class="mu" style="margin-top:6px">' + WC.esc(WC.CFG.brandTagline) + ' Master syllabus-wise Topper Notes &amp; cumulative PYQs.</p>' +
      '<div class="row" style="margin-top:14px">' +
      '<button class="btn" data-act="nav" data-v="start">🚀 Start Test</button>' +
      '<button class="btn g" data-act="quicktest">⚡ Quick 10</button>' +
      '<button class="btn g" data-act="nav" data-v="notes">📒 Syllabus &amp; Notes</button>' +
      '</div></div>' +
      '<div class="row" style="gap:12px">' +
      WC.liquidMeter(a.readiness, WC.t('ready'), WC.t('ready')) +
      WC.liquidMeter(a.cutoffPct, WC.t('cutoff'), 'Cut-Off ' + WC.CFG.targetCutoff) +
      '</div></div></section>' +
      (unfinished ? '<div class="card accent"><div class="row between"><div><b>⏯ Unfinished ' + WC.esc(unfinished.modeLabel) + '</b><p class="mu xs">Q' + (unfinished.cur + 1) + '/' + unfinished.qs.length + ' · ' + unfinished.ans.filter(function (x) { return x !== null; }).length + ' answered</p></div>' +
        '<div class="row"><button class="btn s" data-act="resumeexam">Resume</button><button class="btn d s" data-act="discardexam">Discard</button></div></div></div>' : '') +
      '<div class="stats-grid">' +
      '<div class="stat"><span class="mu">Questions Loaded</span><b>' + allQs.length + '</b></div>' +
      '<div class="stat"><span class="mu">Tests Taken</span><b>' + a.tests + '</b></div>' +
      '<div class="stat"><span class="mu">Overall Accuracy</span><b>' + (a.tests ? a.accuracy + '%' : '—') + '</b></div>' +
      '<div class="stat"><span class="mu">Due Revision</span><b>' + due.length + '</b></div>' +
      '</div>' +
      '<div class="bento">' +
      '<div class="card"><h3>🩺 Today\'s Mentor Prescription</h3><p class="mu xs" style="margin:4px 0 8px">Action plan generated from your real attempt data.</p>' +
      rx.map(function (item) {
        return '<div class="line"><span>' + item.ic + ' ' + WC.esc(item.t) + '</span><button class="btn g s" data-act="' + item.act + '" data-v="' + WC.esc(item.v) + '">' + WC.esc(item.btn) + '</button></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>💬 Daily Focus</h3><p style="font-style:italic;margin:10px 0">' + WC.esc(quote) + '</p>' +
      '<span class="tag ok">' + WC.SOURCES.filter(function (s) { return s.status === 'Integrated'; }).length + '/' + WC.SOURCES.length + ' PYQ Sources Integrated</span><p class="mu xs" style="margin-top:8px">Complete <b>WBCS Prelims 2000–2024</b> master bank (' + allQs.length + ' Qs) &amp; syllabus-wise Topper Notes ready offline.</p>' +
      '<div class="row" style="margin-top:10px"><button class="btn g s" data-act="nav" data-v="sources">📚 Manage Sources</button><button class="btn g s" data-act="nav" data-v="analytics">📊 View SWOT</button></div></div>' +
      '</div>';
  };

  /* ---------- 2. START TEST WIZARD ---------- */
  WC.VIEWS.start = function () {
    var allQs = WC.getAllQuestions();
    var sources = [{ id: 'all', name: 'All Integrated Sources (' + allQs.length + ' Qs)' }].concat(
      WC.SOURCES.filter(function (s) { return s.status === 'Integrated' || allQs.some(function (q) { return q.sourceId === s.id; }); })
    );
    var avail = allQs.filter(function (q) {
      if (WIZ.mode === 'source' && WIZ.sourceId !== 'all' && q.sourceId !== WIZ.sourceId) return false;
      if (WIZ.mode === 'topic' && WIZ.topics.length && WIZ.topics.indexOf(q.s) < 0) return false;
      return true;
    }).length;
    if (WIZ.mode === 'mistakes') avail = WC.wrongItems().length;
    if (WIZ.mode === 'revision') avail = WC.dueItems().length;

    return '<h1>Start Test Wizard</h1><p class="mu">Mode → Source → Settings → Start</p>' +
      '<h2>1 · Select Mode (10 Modes)</h2><div class="bento">' +
      WC.MODES.map(function (m) {
        return '<button class="card ' + (WIZ.mode === m.id ? 'accent' : '') + '" style="text-align:start;margin:0;cursor:pointer" data-act="wizmode" data-v="' + m.id + '">' +
          '<b>' + WC.esc(m.label) + '</b><p class="mu xs" style="margin-top:3px">' + WC.esc(m.desc) + '</p></button>';
      }).join('') + '</div>' +
      '<h2>2 · Source &amp; Topic Filter</h2><div class="card">' +
      '<label class="mu xs">Source</label><select id="wizSrc" style="margin:6px 0 12px">' +
      sources.map(function (s) { return '<option value="' + WC.esc(s.id) + '" ' + (WIZ.sourceId === s.id ? 'selected' : '') + '>' + WC.esc(s.name) + '</option>'; }).join('') + '</select>' +
      '<div class="row between"><span class="mu xs">Topics (optional filter for Topic-Wise)</span><div class="row"><button class="btn g s" data-act="wiztall">All</button><button class="btn g s" data-act="wiztnone">Clear</button></div></div>' +
      '<div class="tgrid" style="margin-top:8px">' +
      WC.TOPIC_NAMES.map(function (t) {
        var cnt = allQs.filter(function (q) { return q.s === t; }).length;
        return '<button class="chip ' + (WIZ.topics.indexOf(t) > -1 ? 'on' : '') + '" data-act="wiztopic" data-v="' + WC.esc(t) + '">' + (WC.TOPIC_MAP[t].i || '') + ' ' + WC.esc(t) + '<span class="cn">' + cnt + '</span></button>';
      }).join('') + '</div></div>' +
      '<h2>3 · Session Settings</h2><div class="card">' +
      '<div class="line"><span>Question Count</span><input type="number" class="sm" id="wizCnt" min="1" max="200" value="' + WIZ.count + '"></div>' +
      '<div class="line"><span>Duration (minutes)</span><input type="number" class="sm" id="wizMin" min="1" max="240" value="' + WIZ.mins + '"></div>' +
      '<div class="line"><span>Negative Marking (−' + WC.CFG.negativeMarking + '/wrong)</span><button class="sw ' + (WIZ.neg ? 'on' : '') + '" data-act="wiztog" data-v="neg"><i></i></button></div>' +
      '<div class="line"><span>Shuffle Questions</span><button class="sw ' + (WIZ.shuffleQ ? 'on' : '') + '" data-act="wiztog" data-v="shuffleQ"><i></i></button></div>' +
      '<div class="line"><span>Shuffle Options</span><button class="sw ' + (WIZ.shuffleO ? 'on' : '') + '" data-act="wiztog" data-v="shuffleO"><i></i></button></div>' +
      '<div class="line"><span>Instant Explanations</span><button class="sw ' + (WIZ.instant ? 'on' : '') + '" data-act="wiztog" data-v="instant"><i></i></button></div>' +
      '<p class="mu xs" style="margin-top:8px">Target Cut-Off: <b>' + WC.CFG.targetCutoff + '/' + WC.CFG.totalMarks + '</b> · Target Pace: <b>' + WC.CFG.targetTimePerQ + 's/Q</b></p>' +
      '</div>' +
      '<button class="btn full" style="min-height:52px" data-act="wizstart">🚀 Start ' + WC.esc((WC.MODES.find(function (m) { return m.id === WIZ.mode; }) || {}).label) + ' (' + avail + ' available)</button>';
  };

  /* ---------- 3. QUESTION BANK ---------- */
  WC.VIEWS.qbank = function () {
    var all = WC.getAllQuestions();
    var filtered = all.filter(function (q) {
      if (QB_TOPIC !== 'all' && q.s !== QB_TOPIC) return false;
      if (QB_SRC !== 'all' && q.sourceId !== QB_SRC) return false;
      if (QB_Q && (q.q + ' ' + q.s + ' ' + q.subtopic + ' ' + q.id).toLowerCase().indexOf(QB_Q.toLowerCase()) < 0) return false;
      return true;
    });
    var srcs = [];
    all.forEach(function (q) { if (srcs.indexOf(q.sourceId) < 0) srcs.push(q.sourceId); });

    return '<h1>Question Bank</h1><p class="mu">' + filtered.length + ' of ' + all.length + ' cumulative master questions</p>' +
      '<div class="card"><div class="bento" style="margin:0">' +
      '<input type="search" id="qbSearch" placeholder="Search question text, ID, subtopic…" value="' + WC.esc(QB_Q) + '">' +
      '<div class="row" style="flex-wrap:nowrap"><select id="qbTopic"><option value="all">All Topics</option>' +
      WC.TOPIC_NAMES.map(function (t) { return '<option value="' + WC.esc(t) + '" ' + (QB_TOPIC === t ? 'selected' : '') + '>' + WC.esc(t) + '</option>'; }).join('') +
      '</select><select id="qbSrc"><option value="all">All Sources</option>' +
      srcs.map(function (s) { return '<option value="' + WC.esc(s) + '" ' + (QB_SRC === s ? 'selected' : '') + '>' + WC.esc(s) + '</option>'; }).join('') +
      '</select></div></div></div>' +
      (filtered.length ? filtered.slice(0, 60).map(function (q) {
        var bm = WC.SAV[q.id] && WC.SAV[q.id].b;
        return '<div class="card"><div class="row between"><span class="tag info">' + WC.esc(q.s) + ' · ' + WC.esc(q.subtopic) + '</span>' +
          '<span class="tag">' + WC.esc(q.id) + (q.sample ? ' · Sample' : '') + '</span></div>' +
          '<p style="font-weight:700;margin:8px 0">' + WC.esc(q.q) + '</p>' +
          '<div class="row">' +
          '<button class="btn g s" data-act="ptopic" data-v="' + WC.esc(q.s) + '">▶ Practise</button>' +
          '<button class="btn g s" data-act="tbm" data-v="' + WC.esc(q.id) + '">' + (bm ? '🔖 Saved' : '🔖 Bookmark') + '</button>' +
          '<button class="btn g s" data-act="explmodal" data-v="' + WC.esc(q.id) + '">💡 Explain</button>' +
          (q.noteId ? '<button class="btn g s" data-act="opennote" data-v="' + WC.esc(q.noteId) + '">📒 Note</button>' : '') +
          '</div></div>';
      }).join('') : emptyState('🗂️', 'No matching questions', 'Try clearing your search or topic filter.'));
  };

  /* ---------- 4. SMART NOTES + WBCS SYLLABUS & MARKS ANALYSIS ---------- */
  WC.VIEWS.notes = function () {
    var notes = window.SMART_NOTES || [];
    var readCnt = notes.filter(function (n) { return WC.NOTE_READ[n.id]; }).length;
    var pctRead = WC.pct(readCnt, notes.length);

    var header = '<div class="row between"><div><h1>Smart Notes &amp; Syllabus</h1><p class="mu">Syllabus-wise Topper Notes (not year-wise) · Never invents facts</p></div>' +
      '<button class="btn g s no-print" data-act="printcapsule">🖨 Print</button></div>' +
      '<div class="card"><div class="row between"><span><b>Reading Progress</b> · ' + readCnt + '/' + notes.length + ' notes read</span><b class="ok-tx">' + pctRead + '%</b></div><div class="bar"><i style="width:' + pctRead + '%"></i></div></div>' +
      '<div class="tabs no-print">' +
      '<button class="chip ' + (NOTE_TAB === 'notes' ? 'on' : '') + '" data-act="ntab" data-v="notes">📒 Topper Notes</button>' +
      '<button class="chip ' + (NOTE_TAB === 'syllabus' ? 'on' : '') + '" data-act="ntab" data-v="syllabus">📋 WBCS Syllabus &amp; Marks</button>' +
      '<button class="chip ' + (NOTE_TAB === 'links' ? 'on' : '') + '" data-act="ntab" data-v="links">🔗 Reference Links</button>' +
      '</div>';

    if (NOTE_TAB === 'syllabus') {
      var ov = WC.CFG.syllabusOverview || { notice: '', stages: [] };
      return header + '<div class="card accent"><b>📌 Exam Instructions &amp; Marks Analysis</b><p class="mu xs" style="margin-top:4px">' + WC.esc(ov.notice) + '</p></div>' +
        (ov.stages || []).map(function (st) {
          return '<div class="card"><div class="row between"><h3>' + WC.esc(st.stage) + '</h3><span class="ribbon">' + WC.esc(st.totalMarks) + ' Marks</span></div>' +
            '<p class="mu xs" style="margin:6px 0"><b>Type:</b> ' + WC.esc(st.type) + ' · <b>Duration:</b> ' + WC.esc(st.duration) + '<br><b>Negative Marking:</b> ' + WC.esc(st.negative) + '<br><b>Key Rule:</b> ' + WC.esc(st.keyRule) + '</p>' +
            '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Paper / Section</th><th>Marks</th><th>Weight</th><th>Core Focus</th></tr></thead><tbody>' +
            st.sections.map(function (sec) {
              return '<tr><td><b>' + WC.esc(sec.name) + '</b></td><td>' + WC.esc(sec.marks) + '</td><td>' + WC.esc(sec.weight) + '</td><td>' + WC.esc(sec.focus) + '</td></tr>';
            }).join('') + '</tbody></table></div></div>';
        }).join('');
    }

    if (NOTE_TAB === 'links') {
      return header + '<div class="card"><h3>Add Study Link (Opens in Viewer Panel)</h3>' +
        '<div class="row" style="margin-top:8px"><input type="text" id="lnkTitle" placeholder="Title (e.g., WBPSC Official Notice)" style="flex:1">' +
        '<input type="url" id="lnkUrl" placeholder="https://…" style="flex:1">' +
        '<button class="btn s" data-act="addlink">＋ Add</button></div></div>' +
        (WC.LINKS.length ? WC.LINKS.map(function (l, i) {
          return '<div class="card row between"><div><b>' + WC.esc(l.title) + '</b><p class="mu xs">' + WC.esc(l.url) + '</p></div>' +
            '<div class="row"><button class="btn s" data-act="openlink" data-v="' + i + '">Open</button><button class="btn d s" data-act="dellink" data-v="' + i + '">🗑</button></div></div>';
        }).join('') : emptyState('🔗', 'No saved links yet', 'Add PDFs, official notifications, or reference URLs to open them inside the in-app viewer panel.'));
    }

    var filtered = notes.filter(function (n) {
      return !NOTE_Q || (n.title + ' ' + n.topic + ' ' + n.subject + ' ' + n.summary).toLowerCase().indexOf(NOTE_Q.toLowerCase()) > -1;
    });
    return header + '<div class="row no-print" style="margin-bottom:10px">' +
      '<input type="search" id="noteSearch" placeholder="Search notes, topics, facts…" value="' + WC.esc(NOTE_Q) + '" style="flex:1">' +
      '<button class="chip ' + (NOTE_MODE === 'full' ? 'on' : '') + '" data-act="nmode" data-v="full">Full</button>' +
      '<button class="chip ' + (NOTE_MODE === 'oneliner' ? 'on' : '') + '" data-act="nmode" data-v="oneliner">One-Liners</button></div>' +
      (filtered.length ? filtered.map(function (n) {
        var rd = !!WC.NOTE_READ[n.id], bm = !!WC.NOTE_BM[n.id];
        if (NOTE_MODE === 'oneliner') {
          return '<div class="card"><b>' + WC.esc(n.topic) + ' — ' + WC.esc(n.title) + '</b>' +
            '<ul style="margin:6px 0 0 18px;font-size:.88rem">' + (n.oneLiners || n.facts).map(function (f) { return '<li>' + WC.esc(f) + '</li>'; }).join('') + '</ul></div>';
        }
        return '<details class="card" open><summary style="cursor:pointer;list-style:none" class="row between"><div><span class="tag info">' + WC.esc(n.subject) + ' → ' + WC.esc(n.topic) + '</span>' +
          '<h3 style="margin-top:6px">' + WC.esc(n.title) + '</h3></div>' +
          '<div class="row no-print"><button class="btn g s" data-act="noteread" data-v="' + n.id + '">' + (rd ? '✅ Read' : '○ Mark Read') + '</button>' +
          '<button class="btn g s" data-act="notebm" data-v="' + n.id + '">' + (bm ? '🔖' : '☆') + '</button></div></summary>' +
          '<p class="mu" style="margin:8px 0">' + WC.esc(n.summary) + '</p>' +
          '<ul style="margin:6px 0 10px 18px;font-size:.9rem">' + (n.facts || []).map(function (f) { return '<li>' + WC.esc(f) + '</li>'; }).join('') + '</ul>' +
          ((n.pairs && n.pairs.length) ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Concept A</th><th>Key Distinction</th></tr></thead><tbody>' +
            n.pairs.map(function (p) { return '<tr><td><b>' + WC.esc(p[0]) + '</b></td><td>' + WC.esc(p[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
          ((n.timeline && n.timeline.length) ? '<div class="timeline">' + n.timeline.map(function (t) { return '<div class="tl-item"><b>' + WC.esc(t.year) + ':</b> ' + WC.esc(t.event) + '</div>'; }).join('') + '</div>' : '') +
          (n.mnemonic ? '<p class="xs" style="margin-top:8px"><b>🧠 Mnemonic:</b> ' + WC.esc(n.mnemonic) + '</p>' : '') +
          (n.probableEstimate ? '<p class="xs warn-tx" style="margin-top:6px"><b>📊 Exam Estimate (Labelled):</b> ' + WC.esc(n.probableEstimate) + '</p>' : '') +
          '<div class="row no-print" style="margin-top:10px"><button class="btn g s" data-act="ptopic" data-v="' + WC.esc(n.topic) + '">▶ Flash Drill</button>' +
          '<button class="btn g s" data-act="opennote" data-v="' + n.id + '">⛶ Reader Panel</button></div>' +
          '</details>';
      }).join('') : emptyState('📒', 'No matching notes', 'Try another keyword.'));
  };

  /* ---------- 5. WRONG QUESTIONS ---------- */
  WC.VIEWS.wrong = function () {
    var list = WC.wrongItems();
    return '<div class="row between"><div><h1>Wrong Questions</h1><p class="mu">' + list.length + ' active mistake(s) awaiting mastery</p></div>' +
      (list.length ? '<button class="btn s" data-act="startmistakes">▶ Retry All</button>' : '') + '</div>' +
      (list.length ? list.map(function (e) {
        var rep = (e.wrongs || 0) >= 2;
        return '<div class="card ' + (rep ? 'accent' : '') + '">' +
          '<div class="row between"><span class="tag bad">' + (rep ? '🔥 Repeated ×' + e.wrongs + ' · ' : '') + WC.esc(e.status || 'Needs Revision') + '</span>' +
          '<span class="mu xs">' + WC.esc(e.lastDate || '') + ' · ' + (e.lastTimeSec || 0) + 's · ' + WC.esc(e.lastConf || 'none') + '</span></div>' +
          '<p style="font-weight:700;margin:8px 0">' + WC.esc(e.q) + '</p>' +
          '<p class="ok-tx xs"><b>Correct:</b> ' + 'ABCD'.charAt(e.a) + '. ' + WC.esc(e.o[e.a]) + '</p>' +
          (e.yourLastAns !== undefined && e.yourLastAns !== null ? '<p class="bad-tx xs"><b>Your Answer:</b> ' + 'ABCD'.charAt(e.yourLastAns) + '. ' + WC.esc(e.o[e.yourLastAns]) + '</p>' : '') +
          '<div class="expl-box">💡 ' + WC.esc(e.e || 'No explanation provided.') + '</div>' +
          '<div class="row" style="margin-top:8px"><span class="mu xs">Why was it wrong?</span>' +
          '<select data-why="' + WC.esc(e.id) + '" style="width:auto;min-height:36px;padding:4px 10px;font-size:.8rem"><option value="">Tag reason…</option>' +
          WHY_TAGS.map(function (t) { return '<option value="' + WC.esc(t) + '" ' + (e.whyTag === t ? 'selected' : '') + '>' + WC.esc(t) + '</option>'; }).join('') +
          '</select>' + (e.noteId ? '<button class="btn g s" data-act="opennote" data-v="' + WC.esc(e.noteId) + '">📒 Note</button>' : '') + '</div></div>';
      }).join('') : emptyState('✅', 'Clean Mistake Notebook', 'Wrong answers from tests automatically appear here with spaced revision schedules.', 'Start Practice', 'nav', 'start'));
  };

  /* ---------- 6. REVISION CENTRE ---------- */
  WC.VIEWS.revision = function () {
    var due = WC.dueItems();
    var all = Object.keys(WC.SAV).map(function (k) { return WC.SAV[k]; }).filter(function (e) { return e.w || e.status; });
    var buckets = {};
    WC.SR_STATUS.forEach(function (st) { buckets[st] = 0; });
    all.forEach(function (e) { var st = e.status || 'Needs Revision'; buckets[st] = (buckets[st] || 0) + 1; });

    return '<div class="row between"><div><h1>Revision Centre</h1><p class="mu">Spaced Repetition: Same Day → 1 → 3 → 7 → 14 days</p></div>' +
      (due.length ? '<button class="btn s" data-act="startrev">▶ Revise Due (' + due.length + ')</button>' : '') + '</div>' +
      '<div class="stats-grid">' +
      WC.SR_STATUS.slice(0, 4).map(function (st) { return '<div class="stat"><span class="mu xs">' + st + '</span><b>' + (buckets[st] || 0) + '</b></div>'; }).join('') +
      '</div>' +
      (all.length ? all.map(function (e) {
        var dDiff = e.due ? Math.round((e.due - WC.today0()) / WC.DAY) : 0;
        var dueLbl = e.status === 'Mastered' ? 'Mastered ✓' : (dDiff <= 0 ? 'Due today' : 'In ' + dDiff + 'd');
        return '<div class="card"><div class="row between"><span class="tag info">' + WC.esc(e.s) + '</span><span class="tag ' + (dDiff <= 0 && e.status !== 'Mastered' ? 'warn' : 'ok') + '">' + dueLbl + '</span></div>' +
          '<p style="font-weight:700;margin:8px 0">' + WC.esc(e.q) + '</p>' +
          '<div class="row"><span class="mu xs">Status:</span><select data-srstatus="' + WC.esc(e.id) + '" style="width:auto;min-height:36px;padding:4px 10px;font-size:.8rem">' +
          WC.SR_STATUS.map(function (st) { return '<option value="' + st + '" ' + ((e.status || 'Needs Revision') === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') +
          '</select></div></div>';
      }).join('') : emptyState('🔁', 'All Caught Up!', 'As you take quizzes, missed concepts are scheduled here automatically for 0/1/3/7/14-day spaced repetition.', 'Take a Quick Test', 'quicktest', ''));
  };

  /* ---------- 7. ANALYTICS & SWOT ---------- */
  WC.VIEWS.analytics = function () {
    var a = WC.computeAnalytics();
    if (!a.tests) {
      return '<h1>Analytics &amp; SWOT</h1>' + emptyState('📊', 'No attempt data yet', 'We show real performance data only — never fake stats. Take your first quiz to unlock your Cut-Off Meter, Time Traps, Score-Bleeding Simulator, and SWOT.', 'Start Quick 10', 'quicktest', '');
    }
    var roi = WC.guessingROI(a.conf);
    var fpAcc = WC.pct(a.firstPass.c, a.firstPass.c + a.firstPass.w);
    var spAcc = WC.pct(a.secondPass.c, a.secondPass.c + a.secondPass.w);

    return '<h1>Analytics &amp; SWOT</h1><p class="mu">Real data across ' + a.tests + ' test(s) · ' + WC.fmtTime(a.totalTimeSec) + ' total study time</p>' +
      '<div class="stats-grid">' +
      '<div class="stat"><span class="mu">Accuracy</span><b>' + a.accuracy + '%</b></div>' +
      '<div class="stat"><span class="mu">Avg Score</span><b>' + a.avgScorePct + '%</b></div>' +
      '<div class="stat"><span class="mu">Avg Time / Q</span><b>' + a.avgTimePerQ + 's</b></div>' +
      '<div class="stat"><span class="mu">Neg. Damage</span><b class="bad-tx">−' + a.negDamage.toFixed(2) + '</b></div>' +
      '</div>' +
      '<div class="bento">' +
      '<div class="card"><h3>Cut-Off Meter &amp; Readiness</h3><div class="row center" style="gap:16px;margin-top:10px">' +
      WC.liquidMeter(a.cutoffPct, 'Cut-Off', 'Target ' + WC.CFG.targetCutoff) +
      WC.liquidMeter(a.readiness, 'Readiness', 'Readiness') + '</div></div>' +
      '<div class="card"><h3>Accuracy Trend vs Cut-Off</h3>' + WC.svgTrend(a.trend) + '</div>' +
      '</div>' +
      '<div class="card"><h3>Study Activity Heatmap</h3>' + WC.svgHeatmap() + '</div>' +
      '<h2>Diagnostic Intelligence</h2><div class="bento">' +
      '<div class="card"><h3>Error Breakdown &amp; Score-Bleeding</h3>' +
      '<div class="line"><span>🐢 Time Traps (slow &amp; non-correct)</span><b>' + a.timeTraps + '</b></div>' +
      '<div class="line"><span>⚡ Silly Mistakes (fast Sure Shot errors)</span><b>' + a.sillyMistakes + '</b></div>' +
      '<div class="line"><span>🧩 Concept Gaps</span><b>' + a.conceptGaps + '</b></div>' +
      '<div class="line"><span>🩸 Score-Bleeding Simulator</span><b class="ok-tx">+' + a.negDamage.toFixed(2) + ' recoverable</b></div>' +
      '<p class="mu xs" style="margin-top:6px">If you skipped the ' + a.wrong + ' wrong answers instead of guessing, your score would improve by +' + a.negDamage.toFixed(2) + ' marks.</p></div>' +
      '<div class="card"><h3>Guessing ROI &amp; Pass Efficiency</h3>' +
      '<div class="line"><span>🎯 Sure Shot</span><b>' + roi.sure.acc + '% (' + (roi.sure.net >= 0 ? '+' : '') + roi.sure.net.toFixed(2) + ')</b></div>' +
      '<div class="line"><span>⚖️ 50-50</span><b>' + roi.fifty.acc + '% (' + (roi.fifty.net >= 0 ? '+' : '') + roi.fifty.net.toFixed(2) + ')</b></div>' +
      '<div class="line"><span>🎲 Wild Guess</span><b>' + roi.guess.acc + '% (' + (roi.guess.net >= 0 ? '+' : '') + roi.guess.net.toFixed(2) + ')</b></div>' +
      '<div class="line"><span>Round 1 vs Round 2</span><b>' + fpAcc + '% vs ' + spAcc + '%</b></div></div>' +
      '</div>' +
      '<h2>Auto-Updating SWOT Panel</h2><div class="swot-grid">' +
      swotCard('s', '💪 Strengths', a.strengths, 'Keep practising to build strong topics.') +
      swotCard('w', '⚠️ Weaknesses', a.weaknesses, 'No critical weaknesses detected yet.') +
      swotCard('o', '🚀 Opportunities', a.opportunities, 'Try more topics to uncover opportunities.') +
      swotCard('t', '🛡️ Threats', a.threats, 'No immediate threats detected.') +
      '</div>' +
      '<h2>Topic Performance</h2><div class="card">' +
      Object.keys(a.byTopic).map(function (k) {
        var v = a.byTopic[k], p = WC.pct(v.c, v.c + v.w);
        return '<div class="line"><span><b>' + WC.esc(k) + '</b><small>' + v.c + '✓ ' + v.w + '✕ ' + v.n + '⏭</small></span><div class="row"><b>' + p + '%</b><button class="btn g s" data-act="ptopic" data-v="' + WC.esc(k) + '">Drill</button></div></div>';
      }).join('') + '</div>';
  };
  function swotCard(cls, title, arr, emptyTxt) {
    return '<div class="swot-box ' + cls + '"><h3>' + title + '</h3>' +
      (arr.length ? arr.map(function (x) {
        return '<div class="line"><span><b>' + WC.esc(x.label) + '</b><small>' + WC.esc(x.detail) + '</small></span>' +
          '<button class="btn g s" data-act="' + x.act + '" data-v="' + WC.esc(x.v) + '">' + WC.esc(x.btn) + '</button></div>';
      }).join('') : '<p class="mu xs" style="margin-top:6px">' + emptyTxt + '</p>') + '</div>';
  }

  /* ---------- 8. BOOKMARKS ---------- */
  WC.VIEWS.bookmarks = function () {
    var qs = WC.bookmarkItems();
    var ns = (window.SMART_NOTES || []).filter(function (n) { return WC.NOTE_BM[n.id]; });
    return '<h1>Bookmarks</h1><p class="mu">' + qs.length + ' question(s) · ' + ns.length + ' note(s)</p>' +
      '<h2>Bookmarked Questions</h2>' +
      (qs.length ? qs.map(function (q) {
        return '<div class="card"><div class="row between"><span class="tag info">' + WC.esc(q.s) + '</span><button class="btn d s" data-act="tbm" data-v="' + WC.esc(q.id) + '">Remove</button></div>' +
          '<p style="font-weight:700;margin:8px 0">' + WC.esc(q.q) + '</p><p class="ok-tx xs"><b>Ans:</b> ' + WC.esc(q.o[q.a]) + '</p></div>';
      }).join('') : emptyState('🔖', 'No bookmarked questions', 'Tap 🔖 Save inside any question or the Question Bank.')) +
      '<h2>Bookmarked Smart Notes</h2>' +
      (ns.length ? ns.map(function (n) {
        return '<div class="card row between"><div><b>' + WC.esc(n.title) + '</b><p class="mu xs">' + WC.esc(n.topic) + '</p></div>' +
          '<button class="btn g s" data-act="opennote" data-v="' + n.id + '">Open</button></div>';
      }).join('') : '<p class="mu">No bookmarked notes yet.</p>');
  };

  /* ---------- 9. HISTORY ---------- */
  WC.VIEWS.history = function () {
    var list = (WC.ATT || []).slice().reverse();
    return '<h1>Test History</h1><p class="mu">' + list.length + ' recorded attempt(s)</p>' +
      (list.length ? list.map(function (a) {
        return '<div class="card"><div class="row between"><div><b>' + WC.esc(a.modeLabel || a.mode) + '</b>' +
          '<p class="mu xs">' + new Date(a.ts).toLocaleString() + ' · ' + WC.fmtTime(a.usedSec) + '</p></div>' +
          '<div style="text-align:end"><b style="font-size:1.15rem">' + a.score + '/' + a.maxMarks + '</b><br><span class="tag ' + (a.scorePct >= 65 ? 'ok' : 'warn') + '">' + a.scorePct + '%</span></div></div>' +
          '<p class="mu xs" style="margin-top:6px">✅ ' + a.correct + ' · ❌ ' + a.wrong + ' · ⏭ ' + a.skipped + ' · Neg: −' + (a.negMarks || 0).toFixed(2) + '</p></div>';
      }).join('') : emptyState('🕘', 'No history yet', 'Complete a test or quiz to build your attempt timeline.', 'Start Test', 'nav', 'start'));
  };

  /* ---------- 10. SOURCES (Paginated Unlimited + Importer) ---------- */
  WC.VIEWS.sources = function () {
    var total = WC.SOURCES.length;
    var pages = Math.max(1, Math.ceil(total / SRC_PER));
    if (SRC_PAGE > pages) SRC_PAGE = pages;
    var slice = WC.SOURCES.slice((SRC_PAGE - 1) * SRC_PER, SRC_PAGE * SRC_PER);
    var integrated = WC.SOURCES.filter(function (s) { return s.status === 'Integrated'; }).length;

    return '<div class="row between"><div><h1>Sources Manager</h1><p class="mu">Cumulative Master Dataset · ' + WC.getAllQuestions().length + ' total Qs · ' + integrated + '/' + total + ' integrated</p></div>' +
      '<button class="btn s" data-act="impsrcbtn">⬆ Import JSON/CSV</button></div>' +
      '<div class="card"><p class="mu xs">Share your WBCS Prelims PYQ PDFs (2000–2024) in chat one by one, or import structured JSON/CSV directly here. Every import merges cumulatively with unique IDs and zero duplicates.</p></div>' +
      slice.map(function (s) {
        var cls = s.status === 'Integrated' ? 'ok' : s.status === 'Processing' ? 'warn' : '';
        return '<div class="card"><div class="row between"><div><b>' + WC.esc(s.name) + '</b><p class="mu xs">' + WC.esc(s.type) + ' · ID: ' + WC.esc(s.id) + ' · Updated: ' + WC.esc(s.lastUpdated || '—') + '</p></div>' +
          '<span class="tag ' + cls + '">' + WC.esc(s.status) + ' · ' + (s.questionCount || 0) + ' Qs</span></div>' +
          (s.notes ? '<p class="mu xs" style="margin-top:6px">' + WC.esc(s.notes) + '</p>' : '') + '</div>';
      }).join('') +
      '<div class="row center" style="margin-top:10px">' +
      '<button class="btn g s" data-act="srcpage" data-v="-1" ' + (SRC_PAGE <= 1 ? 'disabled' : '') + '>← Prev</button>' +
      '<span class="mu xs">Page ' + SRC_PAGE + ' / ' + pages + '</span>' +
      '<button class="btn g s" data-act="srcpage" data-v="1" ' + (SRC_PAGE >= pages ? 'disabled' : '') + '>Next →</button>' +
      '</div>';
  };

  /* ---------- 11. SETTINGS ---------- */
  WC.VIEWS.settings = function () {
    return '<h1>Settings &amp; Theme Studio</h1>' +
      '<h2>Exam Configuration (Exam-Agnostic)</h2><div class="card">' +
      '<div class="bento" style="margin:0">' +
      '<div><label class="mu xs">Exam Name</label><input type="text" id="cfgName" value="' + WC.esc(WC.CFG.examName) + '"></div>' +
      '<div><label class="mu xs">Target Year</label><input type="number" id="cfgYear" value="' + WC.esc(WC.CFG.targetYear) + '"></div>' +
      '<div><label class="mu xs">Full Duration (mins)</label><input type="number" id="cfgMin" value="' + WC.esc(WC.CFG.fullMinutes) + '"></div>' +
      '<div><label class="mu xs">Total Marks</label><input type="number" id="cfgMarks" value="' + WC.esc(WC.CFG.totalMarks) + '"></div>' +
      '<div><label class="mu xs">Negative Marking</label><input type="number" step="0.01" id="cfgNeg" value="' + WC.esc(WC.CFG.negativeMarking) + '"></div>' +
      '<div><label class="mu xs">Target Cut-Off</label><input type="number" id="cfgCut" value="' + WC.esc(WC.CFG.targetCutoff) + '"></div>' +
      '<div><label class="mu xs">Target Time / Q (sec)</label><input type="number" id="cfgTpq" value="' + WC.esc(WC.CFG.targetTimePerQ) + '"></div>' +
      '<div><label class="mu xs">Language (Urdu = RTL)</label><select id="cfgLang">' +
      [['en','English'],['bn','বাংলা (Bengali)'],['hi','हिन्दी (Hindi)'],['ur','اردو (Urdu RTL)']].map(function (l) {
        return '<option value="' + l[0] + '" ' + (WC.CFG.language === l[0] ? 'selected' : '') + '>' + l[1] + '</option>';
      }).join('') + '</select></div></div>' +
      '<button class="btn s" style="margin-top:12px" data-act="savecfg">💾 Save Exam Config</button></div>' +
      '<h2>Theme Studio (8+ Palettes)</h2><div class="card">' +
      '<div class="chips" style="margin-bottom:12px">' +
      ['dark', 'light', 'auto'].map(function (m) { return '<button class="chip ' + (WC.SET.themeMode === m ? 'on' : '') + '" data-act="thememode" data-v="' + m + '">' + m[0].toUpperCase() + m.slice(1) + '</button>'; }).join('') +
      '</div><div class="pal-grid">' +
      WC.PALETTES.map(function (p) {
        return '<button class="pal-card ' + (WC.SET.palette === p.id ? 'on' : '') + '" data-act="setpal" data-v="' + p.id + '">' +
          '<span class="pal-sw" style="background:linear-gradient(135deg,' + p.c1 + ',' + p.c2 + ')"></span><b class="xs">' + WC.esc(p.name) + '</b></button>';
      }).join('') + '</div>' +
      '<div class="line" style="margin-top:10px"><span>Custom Accent Color</span><input type="color" id="custAcc" value="' + (WC.SET.customAccent || '#10b981') + '" style="width:52px;height:36px;border:0;background:none"></div>' +
      '<div class="line"><span>Daily Colour Rotation</span><button class="sw ' + (WC.SET.dailyRotate ? 'on' : '') + '" data-act="settog" data-v="dailyRotate"><i></i></button></div>' +
      '</div>' +
      '<h2>Preferences &amp; Toggles</h2><div class="card">' +
      toggleRow('Animations &amp; Liquid Waves', 'motion') +
      toggleRow('Subtle Sound Feedback', 'sound') +
      toggleRow('Show Exam Timer', 'showTimer') +
      toggleRow('Default Negative Marking', 'negMarking') +
      toggleRow('Shuffle Questions', 'shuffleQ') +
      toggleRow('Shuffle Options', 'shuffleO') +
      toggleRow('Instant Explanations', 'instantExpl') +
      toggleRow('Rough Pad &amp; Calculator', 'tools') +
      toggleRow('Confirm Before Submit', 'confirmSubmit') +
      toggleRow('Auto-Save Wrong Answers', 'autoWrong') +
      '</div>' +
      '<h2>Backup, Restore &amp; Reset</h2><div class="card"><div class="row">' +
      '<button class="btn g s" data-act="exportbk">⬇ Export JSON Backup</button>' +
      '<button class="btn g s" data-act="importbk">⬆ Restore Backup</button>' +
      '<button class="btn g s" data-act="replaytour">▶ Replay Tour</button>' +
      '<button class="btn d s" data-act="resetall">🗑 Reset All Data</button>' +
      '</div><p class="mu xs" style="margin-top:8px">App Version v' + (window.APP_VERSION || '1.0') + ' · Offline PWA Ready</p></div>';
  };
  function toggleRow(label, key) {
    return '<div class="line"><span>' + label + '</span><button class="sw ' + (WC.SET[key] ? 'on' : '') + '" data-act="settog" data-v="' + key + '"><i></i></button></div>';
  }

  /* ---------- Actions & Listeners ---------- */
  Object.assign(WC.ACTIONS, {
    ptopic: function (t) { WC.startSession({ mode: 'topic', topics: [t], count: 10, instantExpl: true }); },
    startrev: function () { WC.startSession({ mode: 'revision', count: 25, instantExpl: true, useTimer: false }); },
    startmistakes: function () { WC.startSession({ mode: 'mistakes', count: 25, instantExpl: true }); },
    wizmode: function (v) { WIZ.mode = v; WC.navigate('start', { keepScroll: true, force: true }); },
    wiztopic: function (v) { var i = WIZ.topics.indexOf(v); if (i > -1) WIZ.topics.splice(i, 1); else WIZ.topics.push(v); WC.navigate('start', { keepScroll: true, force: true }); },
    wiztall: function () { WIZ.topics = WC.TOPIC_NAMES.slice(); WC.navigate('start', { keepScroll: true, force: true }); },
    wiztnone: function () { WIZ.topics = []; WC.navigate('start', { keepScroll: true, force: true }); },
    wiztog: function (v) { WIZ[v] = !WIZ[v]; WC.navigate('start', { keepScroll: true, force: true }); },
    wizstart: function () {
      WIZ.count = +((WC.$('#wizCnt') || {}).value) || 10;
      WIZ.mins = +((WC.$('#wizMin') || {}).value) || 15;
      WC.startSession({ mode: WIZ.mode, sourceId: WIZ.sourceId, topics: WIZ.topics, count: WIZ.count, minutes: WIZ.mins, negMarking: WIZ.neg, shuffleQ: WIZ.shuffleQ, shuffleO: WIZ.shuffleO, instantExpl: WIZ.instant });
    },
    tbm: function (id) {
      var q = WC.getAllQuestions().find(function (x) { return x.id === id; }); if (!q) return;
      var sv = WC.SAV[id] || (WC.SAV[id] = Object.assign({}, q));
      sv.b = !sv.b; WC.saveAll(); WC.toast(sv.b ? 'Bookmarked' : 'Removed bookmark');
      if (WC.VIEW === 'qbank' || WC.VIEW === 'bookmarks') WC.navigate(WC.VIEW, { keepScroll: true, force: true });
    },
    explmodal: function (id) {
      var q = WC.getAllQuestions().find(function (x) { return x.id === id; }); if (!q) return;
      WC.openModal('<div class="sheet-head"><b>' + WC.esc(q.id) + ' · Explanation</b><button class="btn g s" data-act="closemodal">✕</button></div>' +
        '<p style="font-weight:700;margin-bottom:8px">' + WC.esc(q.q) + '</p>' +
        '<p class="ok-tx"><b>Answer: ' + 'ABCD'.charAt(q.a) + '. ' + WC.esc(q.o[q.a]) + '</b></p>' +
        '<div class="expl-box">💡 ' + WC.esc(q.e || 'No explanation yet.') + '</div>');
    },
    opennote: function (id) {
      var n = (window.SMART_NOTES || []).find(function (x) { return x.id === id; });
      if (!n) { WC.toast('Note not found.'); return; }
      var html = '<h3>' + WC.esc(n.title) + '</h3><p class="mu">' + WC.esc(n.subject) + ' → ' + WC.esc(n.topic) + '</p>' +
        '<p style="margin:10px 0">' + WC.esc(n.summary) + '</p>' +
        '<ul style="margin-left:18px">' + (n.facts || []).map(function (f) { return '<li>' + WC.esc(f) + '</li>'; }).join('') + '</ul>' +
        (n.mnemonic ? '<p style="margin-top:10px"><b>🧠 Mnemonic:</b> ' + WC.esc(n.mnemonic) + '</p>' : '');
      WC.openIframe(n.topic + ' · Note', '', html);
    },
    ntab: function (v) { NOTE_TAB = v; WC.navigate('notes', { keepScroll: true, force: true }); },
    nmode: function (v) { NOTE_MODE = v; WC.navigate('notes', { keepScroll: true, force: true }); },
    noteread: function (id) { WC.NOTE_READ[id] = !WC.NOTE_READ[id]; WC.saveAll(); WC.navigate('notes', { keepScroll: true, force: true }); },
    notebm: function (id) { WC.NOTE_BM[id] = !WC.NOTE_BM[id]; WC.saveAll(); WC.toast(WC.NOTE_BM[id] ? 'Note bookmarked' : 'Removed bookmark'); WC.navigate('notes', { keepScroll: true, force: true }); },
    addlink: function () {
      var t = (WC.$('#lnkTitle').value || '').trim(), u = (WC.$('#lnkUrl').value || '').trim();
      if (!t || !u) return WC.toast('Enter both title and URL.');
      WC.LINKS.push({ title: t, url: u }); WC.saveAll(); WC.toast('Link added!'); WC.navigate('notes', { keepScroll: true, force: true });
    },
    openlink: function (i) { var l = WC.LINKS[+i]; if (l) WC.openIframe(l.title, l.url); },
    dellink: function (i) { WC.LINKS.splice(+i, 1); WC.saveAll(); WC.navigate('notes', { keepScroll: true, force: true }); },
    srcpage: function (d) { SRC_PAGE += +d; WC.navigate('sources', { keepScroll: true, force: true }); },
    impsrcbtn: function () { WC.$('#impSource').click(); },
    savecfg: function () {
      WC.CFG.examName = (WC.$('#cfgName').value || 'WBCS Prelims').trim();
      WC.CFG.targetYear = +WC.$('#cfgYear').value || 2026;
      WC.CFG.fullMinutes = +WC.$('#cfgMin').value || 150;
      WC.CFG.totalMarks = +WC.$('#cfgMarks').value || 200;
      WC.CFG.negativeMarking = parseFloat(WC.$('#cfgNeg').value) || 0;
      WC.CFG.targetCutoff = +WC.$('#cfgCut').value || 132;
      WC.CFG.targetTimePerQ = +WC.$('#cfgTpq').value || 45;
      WC.CFG.language = WC.$('#cfgLang').value || 'en';
      WC.saveAll(); WC.applyPrefs(); WC.renderNavChrome(); WC.toast('Exam config saved!');
    },
    settog: function (k) { WC.SET[k] = !WC.SET[k]; WC.saveAll(); WC.applyPrefs(); WC.navigate('settings', { keepScroll: true, force: true }); },
    exportbk: function () {
      WC.download('wise-choice-backup-' + WC.dkey() + '.json', JSON.stringify({
        version: window.APP_VERSION, cfg: WC.CFG, set: WC.SET, att: WC.ATT, sav: WC.SAV,
        days: WC.DAYS, seen: WC.SEEN, noteRead: WC.NOTE_READ, noteBm: WC.NOTE_BM,
        links: WC.LINKS, customQs: WC.CUSTOM_QS, sources: WC.SOURCES
      }, null, 2));
      WC.toast('Backup downloaded!');
    },
    importbk: function () { WC.$('#impBackup').click(); },
    replaytour: function () { WC.showTour(0); },
    resetall: function () {
      if (!confirm('Reset ALL attempts, bookmarks, revision records, and imported sources?')) return;
      ['wc_attempts','wc_saved','wc_days','wc_seen','wc_note_read','wc_note_bm','wc_links','wc_custom_qs','wc_sources','wc_active_exam'].forEach(WC.del);
      location.reload();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'wizSrc') WIZ.sourceId = e.target.value;
    if (e.target.id === 'qbTopic') { QB_TOPIC = e.target.value; WC.navigate('qbank', { keepScroll: true, force: true }); }
    if (e.target.id === 'qbSrc') { QB_SRC = e.target.value; WC.navigate('qbank', { keepScroll: true, force: true }); }
    if (e.target.id === 'custAcc') { WC.SET.customAccent = e.target.value; WC.saveAll(); WC.applyPrefs(); }
    if (e.target.dataset && e.target.dataset.why) {
      var id = e.target.dataset.why; if (WC.SAV[id]) { WC.SAV[id].whyTag = e.target.value; WC.saveAll(); WC.toast('Tag saved'); }
    }
    if (e.target.dataset && e.target.dataset.srstatus) {
      var sid = e.target.dataset.srstatus;
      if (WC.SAV[sid]) {
        WC.SAV[sid].status = e.target.value;
        WC.SAV[sid].box = Math.max(0, WC.SR_STATUS.indexOf(e.target.value));
        if (e.target.value === 'Mastered') WC.SAV[sid].w = false;
        WC.saveAll(); WC.toast('Status updated to ' + e.target.value);
        WC.navigate('revision', { keepScroll: true, force: true });
      }
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'qbSearch') { QB_Q = e.target.value; clearTimeout(WC._qbt); WC._qbt = setTimeout(function () { WC.navigate('qbank', { keepScroll: true, force: true }); }, 180); }
    if (e.target.id === 'noteSearch') { NOTE_Q = e.target.value; clearTimeout(WC._ntt); WC._ntt = setTimeout(function () { WC.navigate('notes', { keepScroll: true, force: true }); }, 180); }
  });

  /* Backup restore handler */
  document.addEventListener('change', function (e) {
    if (e.target.id === 'impBackup') {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          if (d.cfg) WC.CFG = d.cfg;
          if (d.set) WC.SET = d.set;
          if (d.att) WC.ATT = d.att;
          if (d.sav) WC.SAV = d.sav;
          if (d.days) WC.DAYS = d.days;
          if (d.seen) WC.SEEN = d.seen;
          if (d.noteRead) WC.NOTE_READ = d.noteRead;
          if (d.noteBm) WC.NOTE_BM = d.noteBm;
          if (d.links) WC.LINKS = d.links;
          if (d.customQs) WC.CUSTOM_QS = d.customQs;
          if (d.sources) WC.SOURCES = d.sources;
          WC.saveAll(); WC.applyPrefs(); WC.toast('Backup restored!');
          WC.navigate('home', { force: true });
        } catch (err) { WC.toast('Invalid backup JSON file.'); }
      };
      r.readAsText(f); e.target.value = '';
    }
    if (e.target.id === 'impSource') {
      var sf = e.target.files[0]; if (!sf) return;
      var sr = new FileReader();
      sr.onload = function () {
        try {
          var parsed = JSON.parse(sr.result);
          var list = Array.isArray(parsed) ? parsed : (parsed.questions || []);
          var srcId = 'SRC-IMP-' + Date.now().toString(36).toUpperCase();
          var existing = {};
          WC.getAllQuestions().forEach(function (q) { existing[q.id] = 1; });
          var added = 0;
          list.forEach(function (q, i) {
            var qid = q.id || (srcId + '-' + (i + 1));
            if (existing[qid] || !q.q || !Array.isArray(q.o)) return;
            WC.CUSTOM_QS.push(Object.assign({}, q, { id: qid, sourceId: q.sourceId || srcId, sourceRef: q.sourceRef || (sf.name + ' · Q' + (i + 1)) }));
            existing[qid] = 1; added++;
          });
          WC.SOURCES.unshift({
            id: srcId, name: sf.name, type: 'Other', status: 'Integrated',
            questionCount: added, lastUpdated: WC.dkey(), notes: 'Imported via Sources Manager'
          });
          WC.saveAll();
          WC.toast('Integrated ' + added + ' new question(s)!');
          WC.navigate('sources', { force: true });
        } catch (err) { WC.toast('Please upload a valid JSON array or { questions: [] } file.'); }
      };
      sr.readAsText(sf); e.target.value = '';
    }
  });

  /* ---------- Boot ---------- */
  var initView = (location.hash && WC.VIEWS[location.hash.slice(1)]) ? location.hash.slice(1) : 'home';
  WC.navigate(initView, { fromPop: true, force: true });
  if (!WC.get('wc_tour', 0)) WC.showTour(0);
})();
