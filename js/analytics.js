/* =====================================================================
   Wise Choice — Analytics, Diagnostics & SWOT Engine (js/analytics.js)
   Uses REAL attempt data only. Friendly empty states when empty.
   ===================================================================== */
(function () {
  'use strict';
  var WC = window.WC;

  WC.computeAnalytics = function () {
    var att = WC.ATT || [];
    var out = {
      tests: att.length, attempted: 0, correct: 0, wrong: 0, skipped: 0,
      totalQs: 0, totalTimeSec: 0, avgScorePct: 0, avgScoreMarks: 0,
      accuracy: 0, avgTimePerQ: 0, cutoffPct: 0, readiness: 0,
      byTopic: {}, bySubject: {}, bySource: {},
      conf: { sure: { c: 0, w: 0, n: 0 }, fifty: { c: 0, w: 0, n: 0 }, guess: { c: 0, w: 0, n: 0 }, none: { c: 0, w: 0, n: 0 } },
      timeTraps: 0, sillyMistakes: 0, conceptGaps: 0,
      negDamage: 0, firstPass: { c: 0, w: 0, n: 0 }, secondPass: { c: 0, w: 0, n: 0 },
      repeatedMistakes: 0, bestPct: 0, trend: [],
      strengths: [], weaknesses: [], opportunities: [], threats: []
    };

    var targetT = WC.CFG.targetTimePerQ || 45;
    var sumPct = 0, sumScore = 0;

    att.forEach(function (a) {
      var p = a.maxMarks ? Math.max(0, Math.min(100, (a.score / a.maxMarks) * 100)) : 0;
      sumPct += p;
      sumScore += a.score || 0;
      if (p > out.bestPct) out.bestPct = p;
      out.trend.push({ ts: a.ts, pct: Math.round(p), label: a.modeLabel || a.mode, score: a.score, max: a.maxMarks });
      out.totalTimeSec += (a.usedSec || 0);
      out.negDamage += (a.negMarks || 0);

      (a.details || []).forEach(function (d) {
        out.totalQs++;
        if (d.r === 'c') out.correct++;
        else if (d.r === 'w') out.wrong++;
        else out.skipped++;

        if (d.r !== 'n') out.attempted++;

        var tp = out.byTopic[d.topic] || (out.byTopic[d.topic] = { c: 0, w: 0, n: 0, t: 0, sec: 0 });
        tp[d.r]++; tp.t++; tp.sec += (d.sec || 0);

        var sb = out.bySubject[d.subject || d.topic] || (out.bySubject[d.subject || d.topic] = { c: 0, w: 0, n: 0, t: 0, sec: 0 });
        sb[d.r]++; sb.t++; sb.sec += (d.sec || 0);

        var sr = out.bySource[d.sourceId || 'SRC-SAMPLE-V1'] || (out.bySource[d.sourceId || 'SRC-SAMPLE-V1'] = { c: 0, w: 0, n: 0, t: 0, sec: 0 });
        sr[d.r]++; sr.t++; sr.sec += (d.sec || 0);

        var cf = d.conf || 'none';
        if (!out.conf[cf]) out.conf[cf] = { c: 0, w: 0, n: 0 };
        out.conf[cf][d.r]++;

        /* Time Trap: took >= 1.4x target time and got wrong or skipped */
        if ((d.sec || 0) >= targetT * 1.4 && d.r !== 'c') out.timeTraps++;

        /* Silly Mistake vs Concept Gap */
        if (d.r === 'w') {
          if (cf === 'sure' && (d.sec || 0) <= targetT * 0.7) out.sillyMistakes++;
          else if ((d.sec || 0) >= targetT * 1.2 || cf === 'none') out.conceptGaps++;
        }

        /* First-Pass vs Second-Pass efficiency */
        var pass = d.round === 2 ? out.secondPass : out.firstPass;
        pass[d.r]++;
      });
    });

    if (att.length) {
      out.avgScorePct = Math.round(sumPct / att.length);
      out.avgScoreMarks = +(sumScore / att.length).toFixed(2);
      out.accuracy = WC.pct(out.correct, out.attempted);
      out.avgTimePerQ = out.totalQs ? Math.round(out.totalTimeSec / out.totalQs) : 0;
      var scaled = (out.avgScorePct / 100) * (WC.CFG.totalMarks || 200);
      out.cutoffPct = Math.min(100, Math.round((scaled / (WC.CFG.targetCutoff || 132)) * 100));
      var cov = Math.min(100, Math.round((Object.keys(out.byTopic).length / Math.max(1, WC.TOPIC_NAMES.length)) * 100));
      out.readiness = Math.round(out.accuracy * 0.45 + Math.min(100, out.cutoffPct) * 0.35 + cov * 0.20);
    }

    out.repeatedMistakes = Object.keys(WC.SAV).filter(function (k) { return (WC.SAV[k].wrongs || 0) >= 2 && WC.SAV[k].status !== 'Mastered'; }).length;

    /* Build SWOT automatically from real data */
    var topicKeys = Object.keys(out.byTopic);
    topicKeys.forEach(function (k) {
      var v = out.byTopic[k];
      var acc = WC.pct(v.c, v.c + v.w);
      var avgT = v.t ? Math.round(v.sec / v.t) : 0;
      if (v.t >= 2 && acc >= 75) out.strengths.push({ label: k, detail: acc + '% accuracy (' + avgT + 's/Q)', act: 'ptopic', v: k, btn: 'Keep Sharp' });
      else if (v.c + v.w >= 1 && acc < 50) out.weaknesses.push({ label: k, detail: acc + '% accuracy · ' + v.w + ' wrong', act: 'ptopic', v: k, btn: 'Drill Now' });
      if (v.t > 0 && v.t < 4 && acc >= 50) out.opportunities.push({ label: k, detail: 'Under-practised (' + v.t + ' Qs) · ' + acc + '% acc', act: 'ptopic', v: k, btn: 'Expand' });
    });
    if (out.timeTraps > 0) out.weaknesses.push({ label: 'Time Traps', detail: out.timeTraps + ' slow non-correct question(s)', act: 'speeddrill', v: '', btn: 'Speed Drill' });
    if (out.sillyMistakes > 0) out.weaknesses.push({ label: 'Silly Mistakes', detail: out.sillyMistakes + ' fast "Sure Shot" errors', act: 'nav', v: 'wrong', btn: 'Review' });
    if (out.repeatedMistakes > 0) out.threats.push({ label: 'Repeated Failures', detail: out.repeatedMistakes + ' question(s) missed 2+ times', act: 'nav', v: 'wrong', btn: 'Attack' });
    if (out.negDamage > 0) out.threats.push({ label: 'Negative-Marking Damage', detail: 'Lost −' + out.negDamage.toFixed(2) + ' marks across attempts', act: 'nav', v: 'analytics', btn: 'Simulate' });
    if (out.trend.length >= 2 && out.trend[out.trend.length - 1].pct < out.trend[out.trend.length - 2].pct) {
      out.threats.push({ label: 'Falling Score Trend', detail: 'Latest score dipped vs previous attempt', act: 'nav', v: 'revision', btn: 'Revise Due' });
    }
    var uncovered = WC.TOPIC_NAMES.filter(function (t) { return !out.byTopic[t]; });
    if (uncovered.length > 0 && att.length > 0) {
      out.threats.push({ label: 'Thin Syllabus Coverage', detail: uncovered.length + ' topic(s) not attempted yet', act: 'nav', v: 'start', btn: 'Cover Now' });
    }

    return out;
  };

  /* ---------- SVG Charts ---------- */
  WC.svgTrend = function (trend) {
    if (!trend || trend.length < 2) return '<p class="mu">Complete 2+ tests to unlock the score trend chart.</p>';
    var pts = trend.slice(-14);
    var W = 360, H = 120, padX = 18, padY = 16;
    var xy = pts.map(function (p, i) {
      var x = padX + (i * (W - padX * 2)) / (pts.length - 1);
      var y = H - padY - (p.pct / 100) * (H - padY * 2);
      return [x, y, p];
    });
    var poly = xy.map(function (a) { return a[0].toFixed(1) + ',' + a[1].toFixed(1); }).join(' ');
    var area = padX + ',' + (H - padY) + ' ' + poly + ' ' + (W - padX) + ',' + (H - padY);
    var targetY = H - padY - (Math.min(100, (WC.CFG.targetCutoff / WC.CFG.totalMarks) * 100) / 100) * (H - padY * 2);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto" role="img" aria-label="Score accuracy trend">' +
      '<line x1="' + padX + '" y1="' + targetY.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + targetY.toFixed(1) + '" stroke="var(--b)" stroke-dasharray="4 4" stroke-width="1.2"/>' +
      '<polygon points="' + area + '" fill="var(--a)" opacity="0.16"/>' +
      '<polyline points="' + poly + '" fill="none" stroke="var(--a)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      xy.map(function (a) { return '<circle cx="' + a[0].toFixed(1) + '" cy="' + a[1].toFixed(1) + '" r="3.6" fill="var(--b)"><title>' + WC.esc(a[2].label) + ': ' + a[2].pct + '%</title></circle>'; }).join('') +
      '<text x="' + (W - padX) + '" y="' + Math.max(10, targetY - 4).toFixed(1) + '" text-anchor="end" font-size="9" fill="var(--b)">Cut-off Target</text>' +
      '</svg>';
  };

  WC.svgHeatmap = function () {
    var W = 16, cell = 13, gap = 3;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var start = new Date(today); start.setDate(today.getDate() - ((W - 1) * 7 + today.getDay()));
    var op = [1, 0.3, 0.55, 0.78, 1], activeDays = 0;
    var s = '<svg viewBox="0 0 ' + (W * (cell + gap)) + ' ' + (7 * (cell + gap) + 6) + '" style="width:100%;height:auto" role="img" aria-label="Study activity heatmap">';
    for (var w = 0; w < W; w++) {
      for (var d = 0; d < 7; d++) {
        var dt = new Date(start); dt.setDate(start.getDate() + w * 7 + d);
        if (dt > today) continue;
        var rec = WC.DAYS[WC.dkey(dt)], q = rec ? rec.q : 0;
        var lv = !q ? 0 : q < 5 ? 1 : q < 15 ? 2 : q < 30 ? 3 : 4;
        if (q) activeDays++;
        s += '<rect x="' + (w * (cell + gap)) + '" y="' + (d * (cell + gap)) + '" width="' + cell + '" height="' + cell + '" rx="3" fill="' + (lv ? 'var(--a)' : 'var(--input)') + '" stroke="var(--bd)" stroke-width="0.6" opacity="' + op[lv] + '"><title>' + WC.dkey(dt) + ': ' + q + ' Qs</title></rect>';
      }
    }
    return s + '</svg><p class="mu xs" style="margin-top:6px">' + activeDays + ' active day(s) in the last ' + W + ' weeks</p>';
  };

  WC.guessingROI = function (conf) {
    var neg = WC.CFG.negativeMarking || 0.33;
    var mk = WC.CFG.marksPerCorrect || 1;
    var calc = function (k) {
      var v = conf[k] || { c: 0, w: 0, n: 0 };
      var gain = v.c * mk - v.w * neg;
      return { c: v.c, w: v.w, n: v.n, acc: WC.pct(v.c, v.c + v.w), net: gain };
    };
    return { sure: calc('sure'), fifty: calc('fifty'), guess: calc('guess') };
  };
})();
