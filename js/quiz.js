/* =====================================================================
   Wise Choice — Quiz & Test Engine + CBT Exam Screen (js/quiz.js)
   10 Modes · Two-Round Strategy · 5 Palette Statuses · Confidence Tags
   Auto-Save/Resume · Rough Pad · Calculator · 5-Min Micro-Capsule
   ===================================================================== */
(function () {
  'use strict';
  var WC = window.WC;

  WC.MODES = [
    { id: 'full',     label: 'Full-Length',       desc: 'Timed exam simulation with negative marking' },
    { id: 'practice', label: 'Practice',          desc: 'Instant answers & explanations, untimed' },
    { id: 'topic',    label: 'Topic-Wise',        desc: 'Drill selected syllabus topics' },
    { id: 'source',   label: 'Source-Wise',       desc: 'Practise from a single PYQ/source' },
    { id: 'random',   label: 'Random',            desc: 'Mixed bag across the master dataset' },
    { id: 'custom',   label: 'Custom',            desc: 'Full control over count, time & rules' },
    { id: 'mistakes', label: 'Previous Mistakes', desc: 'Retry your wrong answers' },
    { id: 'revision', label: 'Revision',          desc: 'Due spaced-repetition cards only' },
    { id: 'speed',    label: 'Speed Drill',       desc: 'Tight 25s/question pace builder' },
    { id: 'cutoff',   label: 'Cut-Off Simulation', desc: 'Benchmarked directly against target cut-off' }
  ];

  var CONF_OPTS = [
    { id: 'sure',  label: '🎯 Sure Shot' },
    { id: 'fifty', label: '⚖️ 50-50' },
    { id: 'guess', label: '🎲 Wild Guess' }
  ];

  /* ---------- Start a Session ---------- */
  WC.startSession = function (cfg) {
    cfg = cfg || {};
    var mode = cfg.mode || 'practice';
    var pool = WC.getAllQuestions();
    var qs = [];

    if (mode === 'topic' && cfg.topics && cfg.topics.length) {
      qs = pool.filter(function (q) { return cfg.topics.indexOf(q.s) > -1; });
    } else if (mode === 'source' && cfg.sourceId) {
      qs = pool.filter(function (q) { return q.sourceId === cfg.sourceId; });
    } else if (mode === 'mistakes') {
      var wl = WC.wrongItems();
      qs = wl.map(function (e) { return { id: e.id, s: e.s, subtopic: e.subtopic, subject: e.subject, sourceId: e.sourceId, sourceRef: e.sourceRef, q: e.q, o: e.o.slice(), a: e.a, e: e.e, noteId: e.noteId }; });
    } else if (mode === 'revision') {
      var dl = WC.dueItems();
      qs = dl.map(function (e) { return { id: e.id, s: e.s, subtopic: e.subtopic, subject: e.subject, sourceId: e.sourceId, sourceRef: e.sourceRef, q: e.q, o: e.o.slice(), a: e.a, e: e.e, noteId: e.noteId }; });
    } else {
      qs = pool.slice();
    }

    if (!qs.length) {
      WC.toast('No questions available for this mode yet.');
      return;
    }

    if (cfg.shuffleQ || mode === 'random' || mode === 'speed') qs = WC.shuf(qs);
    var count = cfg.count || (mode === 'full' ? qs.length : Math.min(20, qs.length));
    if (count > 0 && qs.length > count) qs = qs.slice(0, count);

    if (cfg.shuffleO) {
      qs = qs.map(function (q) {
        var idx = WC.shuf([0, 1, 2, 3].slice(0, q.o.length));
        return Object.assign({}, q, {
          o: idx.map(function (i) { return q.o[i]; }),
          a: idx.indexOf(q.a)
        });
      });
    }

    var instant = (cfg.instantExpl !== undefined) ? cfg.instantExpl : (mode === 'practice' || mode === 'revision');
    var useTimer = (cfg.useTimer !== undefined) ? cfg.useTimer : (mode !== 'practice' && mode !== 'revision');
    var totalSec = 0;
    if (useTimer) {
      if (mode === 'speed') totalSec = qs.length * 25;
      else if (cfg.minutes) totalSec = cfg.minutes * 60;
      else totalSec = Math.max(60, Math.round(qs.length * (WC.CFG.targetTimePerQ || 45)));
    }

    var neg = (cfg.negMarking !== undefined) ? (cfg.negMarking ? WC.CFG.negativeMarking : 0) : (WC.SET.negMarking ? WC.CFG.negativeMarking : 0);
    if (mode === 'practice' && cfg.negMarking === undefined) neg = 0;

    var modeObj = WC.MODES.find(function (m) { return m.id === mode; }) || { label: mode };

    WC.ACTIVE_EXAM = {
      mode: mode,
      modeLabel: modeObj.label,
      qs: qs,
      ans: qs.map(function () { return null; }),
      conf: qs.map(function () { return 'none'; }),
      secSpent: qs.map(function () { return 0; }),
      visited: qs.map(function (_, i) { return i === 0; }),
      marked: qs.map(function () { return false; }),
      round: qs.map(function () { return 1; }),
      curRound: 1,
      cur: 0,
      instant: !!instant,
      useTimer: !!useTimer,
      totalSec: totalSec,
      leftSec: totalSec,
      elapsedSec: 0,
      neg: neg,
      paused: false,
      focusMode: !!WC.SET.focusMode,
      targetCutoff: WC.CFG.targetCutoff || 132
    };

    WC.put('wc_active_exam', WC.ACTIVE_EXAM);
    WC.enterExamUI();
  };

  WC.resumeSession = function () {
    var saved = WC.get('wc_active_exam', null);
    if (!saved || !saved.qs || !saved.qs.length) { WC.toast('No unfinished test found.'); return; }
    WC.ACTIVE_EXAM = saved;
    WC.ACTIVE_EXAM.paused = false;
    WC.enterExamUI();
  };

  WC.discardSession = function () {
    if (!confirm('Discard your unfinished test?')) return;
    WC.del('wc_active_exam');
    WC.toast('Unfinished test discarded.');
    WC.navigate('home', { force: true });
  };

  /* ---------- Exam Shell Enter / Exit ---------- */
  WC.enterExamUI = function () {
    WC.closeSheets();
    WC.closeModal();
    WC.$('#examShell').hidden = false;
    WC.$('#fabWrap').style.display = 'none';
    WC.$('#bnav').style.display = 'none';
    if (WC.SET.fullscreen && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(function () {});
    }
    clearInterval(WC._examTick);
    WC._examTick = setInterval(tickExam, 1000);
    WC.renderExam();
  };

  WC.exitExamUI = function (keepSave) {
    clearInterval(WC._examTick);
    if (!keepSave) WC.del('wc_active_exam');
    WC.ACTIVE_EXAM = null;
    WC.$('#examShell').hidden = true;
    WC.$('#fabWrap').style.display = '';
    WC.$('#bnav').style.display = '';
    WC.$('#pauseOv').classList.remove('show');
    WC.$('#fsWarnOv').classList.remove('show');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  };

  function tickExam() {
    var ex = WC.ACTIVE_EXAM;
    if (!ex || ex.paused) return;
    ex.elapsedSec++;
    ex.secSpent[ex.cur] = (ex.secSpent[ex.cur] || 0) + 1;
    if (ex.elapsedSec % 5 === 0) WC.put('wc_active_exam', ex);
    if (ex.useTimer) {
      ex.leftSec--;
      var tm = WC.$('#exTimer');
      if (tm) {
        tm.textContent = WC.SET.showTimer ? WC.fmtTime(ex.leftSec) : '⏱ Hidden';
        tm.classList.toggle('low', ex.leftSec < 60);
      }
      if (ex.leftSec <= 0) {
        WC.toast('⏰ Time up! Auto-submitting…');
        WC.submitExam(true);
      }
    }
  }

  /* ---------- Status & Palette Helper ---------- */
  function palStatus(ex, i) {
    var a = ex.ans[i] !== null, m = ex.marked[i], v = ex.visited[i];
    if (ex.instant && a) return ex.ans[i] === ex.qs[i].a ? 'st-ok' : 'st-bad';
    if (a && m) return 'st-am';
    if (m) return 'st-mark';
    if (a) return 'st-ans';
    if (v) return 'st-not';
    return 'st-nv';
  }

  function buildPaletteHtml(ex) {
    var cAns = 0, cNot = 0, cMk = 0, cAm = 0, cNv = 0;
    ex.qs.forEach(function (_, i) {
      var st = palStatus(ex, i);
      if (st === 'st-ans' || st === 'st-ok') cAns++;
      else if (st === 'st-am') cAm++;
      else if (st === 'st-mark') cMk++;
      else if (st === 'st-not' || st === 'st-bad') cNot++;
      else cNv++;
    });
    return '<div class="sheet-head"><b>Question Palette</b><button class="btn g s exam-pal-btn" data-act="closesheets">✕</button></div>' +
      '<div class="pal-legend">' +
      '<span><i class="qn st-ans" style="width:18px;height:18px;min-height:0;aspect-ratio:auto;font-size:.65rem">✓</i> Answered (' + cAns + ')</span>' +
      '<span><i class="qn st-not" style="width:18px;height:18px;min-height:0;aspect-ratio:auto;font-size:.65rem">✕</i> Not Ans (' + cNot + ')</span>' +
      '<span><i class="qn st-mark" style="width:18px;height:18px;min-height:0;aspect-ratio:auto;font-size:.65rem">★</i> Marked (' + cMk + ')</span>' +
      '<span><i class="qn st-am" style="width:18px;height:18px;min-height:0;aspect-ratio:auto;font-size:.65rem">●</i> Ans+Mark (' + cAm + ')</span>' +
      '<span><i class="qn st-nv" style="width:18px;height:18px;min-height:0;aspect-ratio:auto;font-size:.65rem">·</i> Not Visited (' + cNv + ')</span>' +
      '</div>' +
      '<div class="pal-grid">' +
      ex.qs.map(function (_, i) {
        return '<button class="qn ' + palStatus(ex, i) + ' ' + (i === ex.cur ? 'cur' : '') + '" data-act="exjump" data-v="' + i + '">' + (i + 1) + '</button>';
      }).join('') +
      '</div>' +
      '<button class="btn full" data-act="exsubmit">Submit Test ✓</button>';
  }

  /* ---------- Render Exam Screen ---------- */
  WC.renderExam = function () {
    var ex = WC.ACTIVE_EXAM; if (!ex) return;
    ex.visited[ex.cur] = true;
    var q = ex.qs[ex.cur];
    var ans = ex.ans[ex.cur];
    var locked = ex.instant && ans !== null;
    var bm = WC.SAV[q.id] && WC.SAV[q.id].b;
    var answeredCnt = ex.ans.filter(function (x) { return x !== null; }).length;

    WC.$('#examTop').innerHTML =
      '<div class="row" style="min-width:0;gap:6px">' +
      '<button class="btn g s" data-act="exexit" title="Exit test">✕</button>' +
      '<div style="min-width:0"><b style="font-size:.88rem;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + WC.esc(WC.CFG.examName) + ' · ' + WC.esc(ex.modeLabel) + '</b>' +
      '<span class="mu xs">Q ' + (ex.cur + 1) + '/' + ex.qs.length + ' · ' + answeredCnt + ' ans · R' + ex.curRound + '</span></div></div>' +
      '<div class="row" style="gap:6px;flex-wrap:nowrap">' +
      (ex.useTimer ? '<span class="exam-timer ' + (ex.leftSec < 60 ? 'low' : '') + '" id="exTimer">' + (WC.SET.showTimer ? WC.fmtTime(ex.leftSec) : '⏱ Hidden') + '</span>' : '') +
      '<button class="btn g s" data-act="expause" aria-label="Pause">⏸</button>' +
      '<button class="btn g s exam-pal-btn" data-act="expal" aria-label="Open palette">▦</button>' +
      '</div>';

    WC.$('#examProgBar').style.width = ((ex.cur + 1) / ex.qs.length * 100) + '%';

    /* Section tabs + Two-Round strategy + tools */
    var secs = [];
    ex.qs.forEach(function (x) { if (secs.indexOf(x.s) < 0) secs.push(x.s); });
    WC.$('#examSecs').innerHTML =
      '<button class="chip ' + (ex.curRound === 1 ? 'on' : '') + '" data-act="exround" data-v="1">R1 Fast Sweep</button>' +
      '<button class="chip ' + (ex.curRound === 2 ? 'on' : '') + '" data-act="exround" data-v="2">R2 Deferred</button>' +
      '<button class="chip" data-act="exfont">A±</button>' +
      (WC.SET.tools ? '<button class="chip" data-act="extools" data-v="pad">✏️</button><button class="chip" data-act="extools" data-v="calc">🧮</button>' : '') +
      secs.map(function (s) {
        return '<button class="chip ' + (s === q.s ? 'on' : '') + '" data-act="exsec" data-v="' + WC.esc(s) + '">' + WC.esc(s) + '</button>';
      }).join('');

    /* Question card */
    WC.$('#examQWrap').innerHTML =
      '<div class="card flat" style="border-color:var(--bd)">' +
      '<div class="row between" style="margin-bottom:6px">' +
      '<span class="tag info">' + WC.esc(q.s) + ' · ' + WC.esc(q.subtopic || q.c || '') + '</span>' +
      '<div class="row"><span class="tag">' + WC.esc(q.sourceRef || q.id) + '</span>' +
      '<button class="btn g s" data-act="exbm">' + (bm ? '🔖 Saved' : '🔖 Save') + '</button></div></div>' +
      '<div class="q-text">Q' + (ex.cur + 1) + '. ' + WC.esc(q.q) + '</div>' +
      q.o.map(function (opt, i) {
        var cls = '';
        if (locked) {
          if (i === q.a) cls = 'ok';
          else if (i === ans) cls = 'bad';
        } else if (ans === i) cls = 'sel';
        return '<button class="opt ' + cls + '" data-act="exopt" data-v="' + i + '" ' + (locked ? 'disabled' : '') + '>' +
          '<span class="ok-lbl">' + 'ABCD'.charAt(i) + '</span><span>' + WC.esc(opt) + '</span></button>';
      }).join('') +
      '<div class="row" style="margin-top:12px"><span class="mu xs">Confidence:</span>' +
      CONF_OPTS.map(function (cf) {
        return '<button class="chip ' + (ex.conf[ex.cur] === cf.id ? 'on' : '') + '" style="min-height:36px;padding:4px 10px;font-size:.78rem" data-act="exconf" data-v="' + cf.id + '">' + cf.label + '</button>';
      }).join('') + '</div>' +
      (locked ? '<div class="expl-box"><b>' + (ans === q.a ? '✅ Correct!' : '❌ Incorrect — Answer: ' + 'ABCD'.charAt(q.a)) + '</b><br>' + WC.esc(q.e || 'No explanation added yet.') +
        (q.noteId ? ' <button class="btn g s" style="margin-top:8px" data-act="opennote" data-v="' + WC.esc(q.noteId) + '">📒 Open Note</button>' : '') + '</div>' : '') +
      '</div>';

    /* Bottom bar: Previous, Mark, Clear, Save & Next */
    WC.$('#examBot').innerHTML =
      '<button class="btn g" data-act="exprev" ' + (ex.cur === 0 ? 'disabled' : '') + '>← Prev</button>' +
      '<button class="btn g" data-act="exmark">' + (ex.marked[ex.cur] ? '★ Marked' : '☆ Mark') + '</button>' +
      '<button class="btn g" data-act="exclear" ' + (locked ? 'disabled' : '') + '>Clear</button>' +
      '<button class="btn save-next" data-act="exnext">' + (ex.cur === ex.qs.length - 1 ? 'Submit Test ✓' : 'Save & Next →') + '</button>';

    var palHtml = buildPaletteHtml(ex);
    WC.$('#examPalDesk').innerHTML = palHtml;
    WC.$('#palSheetBody').innerHTML = palHtml;
    WC.put('wc_active_exam', ex);
  };

  /* ---------- Submit & Micro-Capsule ---------- */
  WC.submitExam = function (auto) {
    var ex = WC.ACTIVE_EXAM; if (!ex) return;
    if (!auto && WC.SET.confirmSubmit) {
      var unans = ex.ans.filter(function (a) { return a === null; }).length;
      if (!confirm('Submit test now?' + (unans ? ' (' + unans + ' unanswered)' : ''))) return;
    }

    var correct = 0, wrong = 0, skipped = 0, score = 0, negMarks = 0;
    var details = [], missed = [], masteredNow = 0;
    var prevBest = WC.computeAnalytics().bestPct;
    var now = WC.today0();

    ex.qs.forEach(function (q, i) {
      var a = ex.ans[i];
      var r = (a === null) ? 'n' : (a === q.a ? 'c' : 'w');
      if (r === 'c') { correct++; score += (WC.CFG.marksPerCorrect || 1); }
      else if (r === 'w') { wrong++; score -= (ex.neg || 0); negMarks += (ex.neg || 0); }
      else { skipped++; }

      if (r !== 'n') WC.SEEN[q.id] = 1;
      details.push({
        id: q.id, topic: q.s, subject: q.subject || q.s, sourceId: q.sourceId,
        r: r, sec: ex.secSpent[i] || 0, conf: ex.conf[i] || 'none', round: ex.round[i] || 1
      });
      if (r !== 'c') {
        missed.push({ q: q, yourAns: a, r: r, sec: ex.secSpent[i] || 0, conf: ex.conf[i] || 'none' });
      }

      /* Update Spaced Repetition & Wrong Notebook */
      var sv = WC.SAV[q.id];
      if (r === 'w' && (WC.SET.autoWrong || ex.mode === 'revision' || ex.mode === 'mistakes')) {
        sv = WC.SAV[q.id] = Object.assign(sv || {}, {
          id: q.id, s: q.s, subject: q.subject, subtopic: q.subtopic, sourceId: q.sourceId, sourceRef: q.sourceRef,
          q: q.q, o: q.o, a: q.a, e: q.e, noteId: q.noteId,
          w: true, yourLastAns: a, lastDate: new Date().toISOString().slice(0, 10),
          lastTimeSec: ex.secSpent[i] || 0, lastConf: ex.conf[i] || 'none',
          attempts: ((sv && sv.attempts) || 0) + 1,
          wrongs: ((sv && sv.wrongs) || 0) + 1,
          box: 0, status: 'Needs Revision',
          due: now + WC.SR_INTERVALS[1] * WC.DAY
        });
      } else if (r === 'c' && sv && sv.w) {
        sv.attempts = (sv.attempts || 0) + 1;
        sv.box = Math.min(4, (sv.box || 0) + 1);
        sv.status = WC.SR_STATUS[sv.box];
        if (sv.box >= 4) { sv.w = false; sv.due = 0; masteredNow++; }
        else { sv.due = now + WC.SR_INTERVALS[sv.box] * WC.DAY; }
      }
    });

    var maxMarks = ex.qs.length * (WC.CFG.marksPerCorrect || 1);
    var scorePct = maxMarks ? Math.max(0, Math.round((score / maxMarks) * 100)) : 0;

    var dk = WC.dkey();
    var dd = WC.DAYS[dk] || (WC.DAYS[dk] = { q: 0, t: 0, sec: 0 });
    dd.q += (correct + wrong); dd.t++; dd.sec += ex.elapsedSec;

    var attempt = {
      id: WC.uid('ATT'), ts: Date.now(), mode: ex.mode, modeLabel: ex.modeLabel,
      score: +score.toFixed(2), maxMarks: maxMarks, scorePct: scorePct,
      correct: correct, wrong: wrong, skipped: skipped, negMarks: +negMarks.toFixed(2),
      usedSec: ex.elapsedSec, details: details, missed: missed
    };
    WC.ATT.push(attempt);
    if (WC.ATT.length > 60) WC.ATT.shift();
    WC.LAST_ATTEMPT = attempt;
    WC.saveAll();
    WC.exitExamUI(false);

    /* Result View */
    var isPB = scorePct > prevBest && WC.ATT.length > 1;
    var scaled = (scorePct / 100) * (WC.CFG.totalMarks || 200);
    var cutoffHit = scaled >= (WC.CFG.targetCutoff || 132);
    if (isPB || masteredNow > 0 || scorePct >= 75) WC.confetti();

    WC.VIEW = 'result';
    WC.renderNavChrome();
    var app = WC.$('#app');
    app.innerHTML =
      '<div class="card accent" style="text-align:center">' +
      '<span class="ribbon">' + WC.esc(ex.modeLabel) + ' Complete' + (isPB ? ' · 🏆 Personal Best!' : '') + '</span>' +
      '<div style="margin-top:14px">' + WC.liquidMeter(scorePct, 'Score', score.toFixed(2) + '/' + maxMarks, true) + '</div>' +
      '<div class="stats-grid" style="margin-top:12px">' +
      '<div class="stat"><span class="ok-tx xs">Correct</span><b>' + correct + '</b></div>' +
      '<div class="stat"><span class="bad-tx xs">Wrong</span><b>' + wrong + '</b></div>' +
      '<div class="stat"><span class="mu xs">Skipped</span><b>' + skipped + '</b></div>' +
      '<div class="stat"><span class="warn-tx xs">Neg. Marks</span><b>−' + negMarks.toFixed(2) + '</b></div>' +
      '</div>' +
      '<p class="mu">Time: <b>' + WC.fmtTime(ex.elapsedSec) + '</b> · Projected ' + WC.CFG.totalMarks + '-mark score: <b>' + scaled.toFixed(1) + '</b> (' + (cutoffHit ? '<span class="ok-tx">Above Cut-Off!</span>' : '<span class="warn-tx">Below ' + WC.CFG.targetCutoff + ' target</span>') + ')</p>' +
      (masteredNow ? '<p class="ok-tx" style="margin-top:6px">🎉 ' + masteredNow + ' question(s) reached Mastered status!</p>' : '') +
      '<div class="row center no-print" style="margin-top:14px">' +
      '<button class="btn" data-act="printcapsule">🖨 5-Min Micro-Capsule</button>' +
      '<button class="btn g" data-act="nav" data-v="analytics">📊 Analytics</button>' +
      '<button class="btn g" data-act="nav" data-v="home">🏠 Home</button>' +
      '</div></div>' +
      (missed.length ? '<h2>5-Minute Micro-Capsule (Missed &amp; Skipped Facts)</h2>' +
        missed.map(function (m, idx) {
          return '<div class="card"><div class="row between"><span class="tag ' + (m.r === 'w' ? 'bad' : 'warn') + '">' + (m.r === 'w' ? 'Wrong' : 'Skipped') + ' · ' + WC.esc(m.q.s) + '</span><span class="mu xs">' + m.sec + 's</span></div>' +
            '<p style="font-weight:700;margin:8px 0">' + (idx + 1) + '. ' + WC.esc(m.q.q) + '</p>' +
            '<p class="ok-tx xs"><b>Correct:</b> ' + 'ABCD'.charAt(m.q.a) + '. ' + WC.esc(m.q.o[m.q.a]) + '</p>' +
            (m.yourAns !== null ? '<p class="bad-tx xs"><b>Your Answer:</b> ' + 'ABCD'.charAt(m.yourAns) + '. ' + WC.esc(m.q.o[m.yourAns]) + '</p>' : '') +
            '<div class="expl-box">💡 ' + WC.esc(m.q.e || 'Review this topic in Smart Notes.') + '</div></div>';
        }).join('') : '<div class="card"><b>🌟 Flawless Run!</b><p class="mu">Zero missed or skipped questions.</p></div>');
    window.scrollTo(0, 0);
  };

  /* ---------- Rough Pad & Calculator ---------- */
  var PAD = { strokes: [], col: 'auto', erase: false, cur: null, cv: null, cx: null };
  function padDraw() {
    if (!PAD.cx) return;
    PAD.cx.clearRect(0, 0, PAD.cv.width, PAD.cv.height);
    PAD.strokes.forEach(function (s) {
      var c = PAD.cx; c.save();
      c.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
      c.strokeStyle = s.c === 'auto' ? (getComputedStyle(document.documentElement).getPropertyValue('--tx').trim() || '#fff') : s.c;
      c.lineWidth = s.e ? 18 : 2.5; c.lineCap = c.lineJoin = 'round'; c.beginPath();
      s.p.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); });
      c.stroke(); c.restore();
    });
  }
  function initTools() {
    PAD.cv = WC.$('#pad'); if (!PAD.cv) return;
    PAD.cx = PAD.cv.getContext('2d');
    var getPt = function (e) { var r = PAD.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    PAD.cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); PAD.cur = { c: PAD.col, e: PAD.erase, p: [getPt(e)] }; PAD.strokes.push(PAD.cur); padDraw();
    });
    PAD.cv.addEventListener('pointermove', function (e) {
      if (!PAD.cur) return; PAD.cur.p.push(getPt(e)); padDraw();
    });
    PAD.cv.addEventListener('pointerup', function () { PAD.cur = null; });
    PAD.cv.addEventListener('pointercancel', function () { PAD.cur = null; });

    var keys = [['C','op'],['⌫','op'],['%','op'],['/','op'],['7'],['8'],['9'],['*','op'],['4'],['5'],['6'],['-','op'],['1'],['2'],['3'],['+','op'],['0'],['.'],['√','op'],['=','eq']];
    WC.$('#ckeys').innerHTML = keys.map(function (k) {
      return '<button class="' + (k[1] || '') + '" data-act="calckey" data-v="' + k[0] + '">' + k[0] + '</button>';
    }).join('');
  }
  var calcVal = '0';
  function calcPress(k) {
    if (k === 'C') calcVal = '0';
    else if (k === '⌫') calcVal = calcVal.length > 1 ? calcVal.slice(0, -1) : '0';
    else if (k === '=') {
      try { calcVal = String(Function('"use strict";return (' + calcVal.replace(/[^0-9+\-*/.%()]/g, '') + ')')()); }
      catch (e) { calcVal = 'Error'; }
    } else if (k === '√') {
      var n = parseFloat(calcVal); calcVal = (n >= 0) ? String(Math.sqrt(n)).slice(0, 12) : 'Error';
    } else if (k === '%') {
      calcVal = String((parseFloat(calcVal) || 0) / 100);
    } else {
      calcVal = (calcVal === '0' || calcVal === 'Error') ? k : (calcVal + k);
    }
    WC.$('#cval').textContent = calcVal;
  }

  /* ---------- Exam Actions ---------- */
  Object.assign(WC.ACTIONS, {
    quicktest: function () { WC.startSession({ mode: 'random', count: 10, shuffleQ: true, shuffleO: true }); },
    speeddrill: function () { WC.startSession({ mode: 'speed', count: 10, shuffleQ: true }); },
    resumeexam: WC.resumeSession,
    discardexam: WC.discardSession,
    exopt: function (v) {
      var ex = WC.ACTIVE_EXAM; if (!ex) return;
      if (ex.instant && ex.ans[ex.cur] !== null) return;
      ex.ans[ex.cur] = +v;
      ex.round[ex.cur] = ex.curRound;
      WC.renderExam();
      if (!ex.instant && WC.SET.autoNext && ex.cur < ex.qs.length - 1) {
        setTimeout(function () { if (WC.ACTIVE_EXAM === ex) { ex.cur++; WC.renderExam(); } }, 240);
      }
    },
    exconf: function (v) { var ex = WC.ACTIVE_EXAM; if (!ex) return; ex.conf[ex.cur] = (ex.conf[ex.cur] === v) ? 'none' : v; WC.renderExam(); },
    exprev: function () { var ex = WC.ACTIVE_EXAM; if (ex && ex.cur > 0) { ex.cur--; WC.renderExam(); } },
    exnext: function () {
      var ex = WC.ACTIVE_EXAM; if (!ex) return;
      if (ex.cur < ex.qs.length - 1) { ex.cur++; WC.renderExam(); }
      else WC.submitExam(false);
    },
    exmark: function () { var ex = WC.ACTIVE_EXAM; if (!ex) return; ex.marked[ex.cur] = !ex.marked[ex.cur]; WC.renderExam(); },
    exclear: function () { var ex = WC.ACTIVE_EXAM; if (!ex) return; ex.ans[ex.cur] = null; WC.renderExam(); },
    exjump: function (v) { var ex = WC.ACTIVE_EXAM; if (!ex) return; ex.cur = +v; WC.closeSheets(); WC.renderExam(); },
    exsec: function (v) { var ex = WC.ACTIVE_EXAM; if (!ex) return; var idx = ex.qs.findIndex(function (q) { return q.s === v; }); if (idx >= 0) { ex.cur = idx; WC.renderExam(); } },
    exround: function (v) {
      var ex = WC.ACTIVE_EXAM; if (!ex) return; ex.curRound = +v;
      if (ex.curRound === 2) {
        var idx = ex.qs.findIndex(function (_, i) { return ex.marked[i] || ex.ans[i] === null; });
        if (idx >= 0) ex.cur = idx; else WC.toast('All questions answered & unmarked!');
      }
      WC.renderExam();
    },
    exbm: function () {
      var ex = WC.ACTIVE_EXAM; if (!ex) return;
      var q = ex.qs[ex.cur];
      var sv = WC.SAV[q.id] || (WC.SAV[q.id] = { id: q.id, s: q.s, subject: q.subject, subtopic: q.subtopic, sourceId: q.sourceId, sourceRef: q.sourceRef, q: q.q, o: q.o, a: q.a, e: q.e, noteId: q.noteId });
      sv.b = !sv.b;
      WC.saveAll(); WC.toast(sv.b ? 'Bookmarked!' : 'Removed bookmark'); WC.renderExam();
    },
    exfont: function () { WC.SET.font = (WC.SET.font + 1) % 3; WC.saveAll(); WC.applyPrefs(); },
    expal: function () { WC.openSheet('palSheet'); },
    expause: function () {
      var ex = WC.ACTIVE_EXAM; if (!ex) return;
      ex.paused = true; WC.$('#pLeft').textContent = WC.fmtTime(ex.leftSec);
      WC.$('#pauseOv').classList.add('show'); WC.put('wc_active_exam', ex);
    },
    unpause: function () { var ex = WC.ACTIVE_EXAM; if (!ex) return; ex.paused = false; WC.$('#pauseOv').classList.remove('show'); },
    pauseexit: function () { WC.exitExamUI(true); WC.navigate('home', { force: true }); },
    exexit: function () { if (confirm('Exit test? Your progress is auto-saved so you can resume later.')) { WC.exitExamUI(true); WC.navigate('home', { force: true }); } },
    extools: function (v) {
      WC.openSheet('toolsSheet');
      WC.ACTIONS.ttab(v || 'pad');
    },
    ttab: function (v) {
      WC.$('#padWrap').style.display = v === 'pad' ? 'flex' : 'none';
      WC.$('#calcWrap').style.display = v === 'calc' ? 'flex' : 'none';
      WC.$('#tabPad').classList.toggle('on', v === 'pad');
      WC.$('#tabCalc').classList.toggle('on', v === 'calc');
      if (v === 'pad' && PAD.cv) {
        var r = PAD.cv.getBoundingClientRect();
        PAD.cv.width = Math.max(200, Math.round(r.width));
        PAD.cv.height = Math.max(200, Math.round(r.height));
        padDraw();
      }
    },
    padcol: function (v) { PAD.col = v; PAD.erase = false; },
    paderase: function () { PAD.erase = !PAD.erase; },
    padundo: function () { PAD.strokes.pop(); padDraw(); },
    padclear: function () { PAD.strokes = []; padDraw(); },
    calckey: calcPress,
    exsubmit: function () { WC.submitExam(false); },
    fsback: function () { WC.$('#fsWarnOv').classList.remove('show'); if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); },
    fsskip: function () { WC.$('#fsWarnOv').classList.remove('show'); },
    printcapsule: function () { window.print(); }
  });

  /* Keyboard shortcuts during active exam */
  document.addEventListener('keydown', function (e) {
    if (!WC.ACTIVE_EXAM || WC.ACTIVE_EXAM.paused || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    var k = e.key.toLowerCase();
    if (k >= '1' && k <= '4') WC.ACTIONS.exopt(+k - 1);
    else if (k === 'n' || k === 'arrowright') WC.ACTIONS.exnext();
    else if (k === 'p' || k === 'arrowleft') WC.ACTIONS.exprev();
    else if (k === 'm') WC.ACTIONS.exmark();
    else if (k === 'c') WC.ACTIONS.exclear();
  });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && WC.ACTIVE_EXAM && !WC.ACTIVE_EXAM.paused && WC.SET.fullscreen) {
      WC.$('#fsWarnOv').classList.add('show');
    }
  });

  window.addEventListener('DOMContentLoaded', initTools);
  initTools();
})();
