// Модель «аппарат ИВЛ + лёгкие» по уравнению движения: Paw + Pmus = PEEP + V/C + R·V'.
// Строит кривые давления, потока и объёма для кода режима. Числа условные, для иллюстрации.
const SIM = (() => {
  const RE = /^(VC|PC)-(CMV|IMV|CSV)(?:\((\d)\))?([a-z]+)(?:,([a-z]+))?(?:\[(.+?)\])?$/;

  function specFromTag(tag, m, o) {
    const p = RE.exec(tag || ''); if (!p) return null;
    const [, cv, seq, imv, a, b, v] = p;
    const smart = /[oi]/.test(a);
    return {
      cv, seq: smart ? 'IMV' : seq, imv: smart ? '2' : imv,
      mandKind: cv === 'VC' ? 'VC' : (/[aoi]/.test(a) ? 'PCa' : 'PC'),
      dual: a.includes('d'), smart,
      spontKind: v === 'CPAP' ? 'CPAP' : ((b || (seq === 'CSV' ? a : '')).match(/[aoi]/) ? 'PSa' : 'PS'),
      bi: !!(m && m.bi), aprv: !!(m && m.aprv), psHigh: (m && m.psHigh) || 0, rv: v === 'CPAP' || !!(m && m.bi),
      active: o.active, stiffAt: o.stiff ? 7 : null, dur: o.stiff ? 20 : 14,
      noPS: !!(m && m.noPS), noSync: !!(m && m.noSync), hfo: !!(m && m.hfo), hfoVG: !!(m && m.hfo) && /a/.test(a),
    };
  }


  // ВЧО: колебания давления с частотой fhf вокруг среднего давления; модель младенца (R 50 смH2O/л/с, C 1,5 мл/смH2O).
  function runHFO(s) {
    const dt = 0.002, T = s.stiffAt ? 4 : 3, R = 50, MAP = 12, fhf = 10, ie = 1 / 3; // I:E 1:2
    let amp = 16, C = 0.0015, V = 0, Vmax = 0, Vmin = 0, cyc = -1, vtNow = 0;
    const VT0 = 0.004; // цель VThf для VG, л
    const pmus = t => { if (!s.active) return 0; let v = 0; for (const t0 of [0.5, 1.9, 3.3]) { const x = t - t0; if (x >= 0 && x < 0.5) v += 1.2 * Math.sin(Math.PI * x / 0.5); } return v; };
    const out = {t: [], p: [], f: [], v: [], pm: [], ph: [], breaths: [], cycles: [], efforts: [], peep: MAP, pmax: null, hfo: true, amp: []};
    for (let k = 0, t = 0; t <= T + 1e-9; k++, t = k * dt) {
      if (s.stiffAt && t >= 2) { if (C !== 0.00025) out.ampBefore = amp; C = 0.00025; }
      const x = (t * fhf) % 1, c = Math.floor(t * fhf);
      if (c !== cyc) { // новый цикл колебания: VG подстраивает амплитуду под VThf
        if (cyc >= 0) vtNow = Vmax - Vmin;
        if (s.hfoVG && cyc >= 0 && vtNow > 0) amp = Math.max(8, Math.min(80, amp * (1 + 0.5 * (VT0 / vtNow - 1))));
        cyc = c; Vmax = -1; Vmin = 1;
      }
      // размах amp (от минимума до максимума), среднее давление за цикл = MAP при любом I:E
      const insp = x < ie, w = insp ? (1 - ie) * Math.sin(Math.PI * x / ie) : -ie * Math.sin(Math.PI * (x - ie) / (1 - ie));
      const paw = MAP + amp * w, pm = pmus(t);
      const f = (paw + pm - (MAP + V / C)) / R;
      V += f * dt; Vmax = Math.max(Vmax, V); Vmin = Math.min(Vmin, V);
      out.t.push(t); out.p.push(paw); out.f.push(f * 60); out.v.push(V * 1000); out.pm.push(pm); out.ph.push(insp ? 'm' : 'e'); out.amp.push(amp);
    }
    // объём отсчитываем от минимума, чтобы кривая шла от нуля
    const vmin = Math.min(...out.v); out.v = out.v.map(v => v - vmin);
    out.breaths = [{t: 0, cls: 'm'}]; out.vthf = vtNow * 1000; out.fhf = fhf; out.ampEnd = amp;
    return out;
  }

  function run(s) {
    if (s.hfo) return runHFO(s);
    const dt = 0.02, T = s.dur || 14, R = s.R || 10, PEEP = s.peep ?? 5;
    const rate = s.rate || 15, P = 60 / rate, Ti = s.ti || 1.0, VtT = s.vt || 0.5;
    const dP = s.dp || 15, PS = s.ps ?? 9, ets = s.ets ?? 0.25, rise = s.rise ?? 0.15, Pmax = s.pmax || 25;
    const thr = s.trigThr ?? 0.5, refr = s.refr ?? 0.35, psMax = s.psMax || 2.4;
    const Phigh = s.phigh ?? 20, Plow = s.plow ?? 5, thigh = s.thighX || (s.aprv ? 4.2 : 2.0), tlow = s.tlowX || (s.aprv ? 0.6 : 2.6);
    // попытки пациента: {t, a — амплитуда Pmus, d — длительность}
    const Tm = s.effDur || 0.9, amps = s.effAmps || [s.effAmp || 6];
    const efforts = [];
    if (s.active) { let t = s.effFirst ?? 0.8, k = 0; while (t < T) { efforts.push({t, a: amps[k % amps.length], d: Tm}); t += (s.effPeriod || 3.0) + (s.effJitter === false ? 0 : [0.25, -0.3, 0.1, -0.15][k % 4]); k++; } }
    const push = s.expPush;
    const pmus = t => {
      let v = 0;
      for (const e of efforts) {
        const x = t - e.t;
        if (x >= 0 && x < e.d) v += e.a * Math.sin(Math.PI * x / e.d);
        else if (push && x >= e.d && x < e.d + push.d) v -= push.a * Math.sin(Math.PI * (x - e.d) / push.d);
      }
      return v;
    };
    let Ccur = s.C || 0.05;
    let off = 0.3, lv = [], spE = null, tSw = -9, prevB = null; // сдвиг цикла: переход вверх синхронизируется с вдохом пациента
    const base = t => { if (!s.bi) return PEEP; const c = thigh + tlow, x = (t + off) % c; return x < thigh ? Phigh : Plow; };
    const lowLeft = t => { const c = thigh + tlow, x = (t + off) % c; return x < thigh ? Infinity : c - x; };
    // Клапан аппарата держит уровень не идеально: на вдохе пациента давление чуть проседает, на выдохе чуть растёт (как «волны» CPAP у Горячева)
    const RV = 3, RVmax = 2;
    const level = (L, pm, V, C) => { const f = (L + pm - (PEEP + V / C)) / (R + RV); const d = Math.max(-RVmax, Math.min(RVmax, -RV * f)); const paw = L + d; return [paw, (paw + pm - (PEEP + V / C)) / R]; };

    // Триггер: пока аппарат не начал вдох, пациент тянет газ из закрытого контура (поток смещения мал) — Paw проседает ниже PEEP, поток вдоха уже идёт. Вдох аппарата начинается с задержкой ~0,1 с после срабатывания триггера.
    const RT = s.trigR ?? 18, TD = s.trigDelay ?? 0.1;
    let pend = null, lastPaw = PEEP;
    let V = 0, br = null, tExp = 0, tNextMand = s.t0Mand ?? 0.3, tLastBreath = -10, Pa = 10, PSa = 8, firstA = true;
    const out = {t: [], p: [], f: [], v: [], pm: [], ph: [], breaths: [], cycles: [], efforts, peep: PEEP, pmax: s.dual ? Pmax : null, bi: s.bi};

    const start = (t, kind, cls, trig) => {
      const b0 = base(t);
      if (s.stiffAt != null && t >= s.stiffAt) Ccur = (s.C || 0.05) / 2;
      br = {kind, cls, trig, t0: t, V0: V, b0, p0: Math.min(b0, lastPaw), peak: 0, lim: false}; pend = null;
      if (kind === 'VC') br.flow = s.vcFlow || VtT / (Ti * 0.85);
      if (kind === 'PC') br.target = b0 + dP;
      if (kind === 'PCa') { br.target = b0 + (firstA ? 10 : Pa); firstA = false; }
      if (kind === 'PS') br.target = b0 + (s.bi && b0 > Plow ? s.psHigh : PS);
      if (kind === 'PSa') br.target = b0 + PSa;
      if (kind === 'CPAP') br.target = b0;
      if (s.bi && cls === 's' && b0 > Plow) br.target = b0 + s.psHigh;
      out.breaths.push({t, cls, trig: !!trig, auto: trig === 'auto'});
      if (s.reverse && cls === 'm') efforts.push({t: t + s.reverse.delay, a: s.reverse.a, d: s.reverse.d});
    };

    for (let t = 0; t <= T + 1e-9; t += dt) {
      const C = Ccur, pm = pmus(t);
      if (s.bi) { const bb = base(t); if (prevB !== null && bb !== prevB) { tSw = t; spE = null; if (bb < prevB) out.cycles.push({t, by: 'm', cls: 'm', lvl: true}); } prevB = bb; }
      let paw, f;
      if (br) {
        const x = t - br.t0;
        if (br.kind === 'VC') {
          f = (x < Ti * 0.85 && V - br.V0 < VtT) ? br.flow : 0;
          paw = PEEP + V / C + R * f - pm;
          if (s.dual && paw > Pmax) { br.lim = true; paw = Pmax; f = Math.max(0, (Pmax + pm - (PEEP + V / C)) / R); }
          if (x >= Ti) { br.done = true; br.by = 'm'; }
        } else {
          const tgt = br.target;
          paw = br.p0 + (tgt - br.p0) * Math.min(1, x / rise);
          if (push && pm < 0 && x > rise) paw = tgt - pm * 0.8; // клапан не успевает: выдох пациента «против» аппарата даёт выброс давления
          f = (paw + pm - (PEEP + V / C)) / R;
          if (s.rv && br.cls === 's' && tgt === br.b0 && t - tSw > 0.4) { [paw, f] = level(br.b0, pm, V, C); br.unsup = true; }
          if (s.bi && br.cls === 's' && base(t) !== br.b0) { br.done = true; br.by = 'm'; }
          br.peak = Math.max(br.peak, f);
          const ps = br.kind === 'PS' || br.kind === 'PSa' || br.kind === 'CPAP';
          if (ps) {
            if ((x > 0.25 && f < ets * br.peak) || (br.kind === 'CPAP' && x > 0.2 && f <= 0) || (s.pCycle && paw > tgt + s.pCycle)) { br.done = true; br.by = 'p'; } // поток упал до ETS / пациент выдыхает против аппарата
            else if (x > psMax) { br.done = true; br.by = 'm'; } // страховочное максимальное время вдоха
          }
          else if (x >= Ti) { br.done = true; br.by = 'm'; }
        }
        out.ph.push(br.cls);
        if (br.done) {
          const vt = V - br.V0;
          if (br.kind === 'PCa') Pa = Math.max(5, Math.min(35, Pa + Math.max(-3, Math.min(3, (VtT - vt) / C * 0.8))));
          if (br.kind === 'PSa') PSa = Math.max(3, Math.min(30, PSa + Math.max(-3, Math.min(3, (VtT - vt) / C * 0.8))));
          out.cycles.push({t, by: br.by || 'm', cls: br.cls});
          spE = br.unsup ? {t, L: br.b0} : null;
          br = null; tExp = t;
        }
      } else {
        paw = base(t);
        f = (paw + pm - (PEEP + V / C)) / R;
        if (s.rv && spE && base(t) === spE.L && t - spE.t < 2) [paw, f] = level(paw, pm, V, C);
        else if (f > 0 && pm > 0 && (paw - (PEEP + V / C)) / R < 0.01 && t - tExp > refr) { f = (paw + pm - (PEEP + V / C)) / (R + RT); paw -= RT * f; }
        out.ph.push('e');
        if (!pend && t - tExp > refr && f > 0.02 && pm > thr) pend = {t: t + TD, trig: true};
        let trig = pend && t >= pend.t - 1e-9 ? pend.trig : false;
        if (!trig && s.autoEvery && t - tExp > s.autoEvery) trig = 'auto';
        if (trig) pend = null;
        const seq = s.seq;
        if (seq === 'CMV') {
          if (trig) { start(t, s.mandKind, 'a', trig); tNextMand = t + P; }
          else if (t >= tNextMand) { start(t, s.mandKind, 'm', false); tNextMand = t + P; }
        } else if (seq === 'IMV' && !s.bi) {
          if (s.imv === '1' || !s.imv) {
            if (trig) {
              if (!s.noSync && t >= tNextMand - 0.4 * P) { start(t, s.mandKind, 'a', trig); tNextMand = t + P; }
              else start(t, s.noPS ? 'CPAP' : s.spontKind === 'PSa' ? 'PSa' : 'PS', 's', trig);
            } else if (t >= tNextMand) { start(t, s.mandKind, 'm', false); tNextMand = t + P; }
          } else {
            if (trig) { start(t, s.smart || s.spontKind === 'PSa' ? 'PSa' : 'PS', 's', trig); tLastBreath = t; }
            else if (t - tLastBreath >= P && t >= tNextMand) { start(t, s.mandKind, 'm', false); tLastBreath = t; }
          }
        } else if (s.bi) {
          if (trig && !s.aprv && lowLeft(t) < 0.8) { off += lowLeft(t); out.breaths.push({t, cls: 'a', trig: true, sync: true}); tExp = t + 0.6; spE = null; }
          else if (trig && !(s.aprv && base(t) === Plow)) start(t, s.noPS ? 'CPAP' : 'PS', 's', trig);
        } else if (seq === 'CSV') {
          if (trig) start(t, s.spontKind, 's', trig);
        }
      }
      V = Math.max(-0.05, V + f * dt); lastPaw = paw;
      if (s.bi) lv.push(base(t));
      out.t.push(t); out.p.push(paw); out.f.push(f * 60); out.v.push(V * 1000); out.pm.push(pm);
    }
    // уровни двухфазных режимов для заливки
    if (s.bi) out.level = lv;
    return out;
  }

  const nice = (x, step) => Math.ceil(x / step) * step;

  function scaleOf(res) {
    const hf = !!res.hfo;
    return {pMax: nice(Math.max(Math.max(...res.p) + 3, (res.pmax || 0) + 5), 10), fAbs: hf ? nice(Math.max(...res.f.map(Math.abs)) + 1, 10) : nice(Math.max(...res.f.map(Math.abs)) + 2, 20), vMax: hf ? nice(Math.max(...res.v) + 1, 2) : nice(Math.max(...res.v) + 20, 100), vMin: hf ? 0 : Math.min(0, nice(Math.min(...res.v), 50))};
  }
  // общая шкала для нескольких графиков (сравнение режимов)
  function scaleJoin(list) { const ss = list.map(scaleOf); return {pMax: Math.max(...ss.map(x => x.pMax)), fAbs: Math.max(...ss.map(x => x.fAbs)), vMax: Math.max(...ss.map(x => x.vMax)), vMin: Math.min(...ss.map(x => x.vMin))}; }

  // Рисует три панели: давление, поток, объём. ann — вертикальные пометки [{t, label}].
  function draw(svg, res0, opt = {}) {
    let res = res0, T0 = 0;
    if (opt.win) { // лупа: вырезаем окно и пересчитываем шкалы
      const [a0, b0] = opt.win, idx = res0.t.map((t, k) => t >= a0 - 1e-9 && t <= b0 + 1e-9 ? k : -1).filter(k => k >= 0);
      const sl = arr => idx.map(k => arr[k]);
      T0 = res0.t[idx[0]];
      res = Object.assign({}, res0, {t: sl(res0.t).map(t => t - T0), p: sl(res0.p), f: sl(res0.f), v: sl(res0.v), pm: sl(res0.pm), ph: sl(res0.ph), breaths: res0.breaths.filter(b => b.t >= a0 && b.t <= b0).map(b => Object.assign({}, b, {t: b.t - T0})), efforts: (res0.efforts || []).map(e => Object.assign({}, e, {t: e.t - T0})), cycles: (res0.cycles || []).filter(c => c.t >= a0 && c.t <= b0).map(c => Object.assign({}, c, {t: c.t - T0})), win: true});
    }
    const W = Math.max(280, svg.clientWidth || 600), small = W < 520, eff = !!opt.effort;
    const H = opt.h || (small ? 330 : 390) + (eff ? (small ? 70 : 80) : 0);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const L = small ? 36 : 46, Rm = 10, top = opt.ann ? 22 : 8, gap = 14, axisH = 22;
    const T = res.t[res.t.length - 1];
    const X = t => L + (W - L - Rm) * t / T;
    const sc = scaleOf(res), hf = !!res.hfo;
    let {pMax, fAbs, vMax, vMin} = sc;
    if (opt.scale && !res.win) ({pMax, fAbs, vMax, vMin} = opt.scale);
    const tstep = res.win ? 0.2 : T <= 5 ? 0.5 : 2;
    let panels;
    if (res.win) {
      const pLo = Math.floor(Math.min(...res.p) - 1), pHi = nice(Math.max(...res.p) + 2, 5), fLo = Math.min(-10, -nice(-Math.min(...res.f) + 2, 10)), fHi = nice(Math.max(...res.f) + 5, 20), vHi = nice(Math.max(...res.v) + 20, 50);
      panels = [
        {key: 'p', lo: pLo, hi: pHi, zero: res.peep, name: small ? 'Paw' : 'Давление, смH2O', ticks: [pLo, pHi], w: 1},
        {key: 'f', lo: fLo, hi: fHi, zero: 0, name: small ? 'Поток' : 'Поток, л/мин', ticks: fLo < -0.25 * fHi ? [fLo, 0, fHi] : [0, fHi], w: 1},
        {key: 'v', lo: 0, hi: vHi, zero: 0, name: small ? 'Объём' : 'Объём, мл', ticks: [0, vHi], w: 0.8},
      ];
    } else panels = [
      {key: 'p', lo: 0, hi: pMax, zero: res.peep, name: small ? 'Paw' : 'Давление, смH2O', ticks: [0, pMax / 2, pMax], w: 1},
      {key: 'f', lo: -fAbs, hi: fAbs, zero: 0, name: small ? 'Поток' : 'Поток, л/мин', ticks: [-fAbs, 0, fAbs], w: 1},
      {key: 'v', lo: vMin, hi: vMax, zero: 0, name: small ? 'Объём' : 'Объём, мл', ticks: [vMin, vMax], w: 1},
    ];
    // полосы «фаза триггера»: от начала усилия пациента до начала вдоха аппарата
    const bands = hf || opt.plain ? [] : res.breaths.filter(b => b.trig && !b.auto).map(b => { const e = (res.efforts || []).filter(e => e.t <= b.t + 1e-9 && b.t - e.t < 0.8).pop(); return e ? [Math.max(0, e.t), b.t] : null; }).filter(x => x && x[1] - x[0] > 0.02);
    if (eff) { const m = nice(Math.max(4, ...res.pm.map(Math.abs)), 5); panels.push({key: 'pm', lo: -m, hi: m, zero: 0, name: small ? 'Pmus' : 'Усилие пациента (Pmus)', ticks: [0], w: 0.55, eff: true}); }
    const wsum = panels.reduce((a, p) => a + p.w, 0);
    const unit = (H - top - axisH - gap * (panels.length - 1)) / wsum;
    const plain = !!opt.plain, col = plain ? {m: 'var(--ink)', a: 'var(--ink)', s: 'var(--ink)', e: 'var(--ink)'} : {m: 'var(--red)', a: 'var(--red)', s: 'var(--blue)', e: 'var(--ink)'};
    let g = '', y0 = top;
    panels.forEach((pn, i) => {
      const ph = pn.w * unit, Y = val => y0 + ph - (val - pn.lo) / (pn.hi - pn.lo) * ph;
      g += `<rect x="${L}" y="${y0}" width="${W - L - Rm}" height="${ph}" fill="var(--panel)"/>`;
      bands.forEach(([a, b]) => { g += `<rect x="${X(a).toFixed(1)}" y="${y0}" width="${Math.max(1.5, X(b) - X(a)).toFixed(1)}" height="${ph}" fill="var(--amber)" opacity="${res.win ? 0.16 : 0.13}"/>`; });
      for (let tt = 0; tt <= T + 1e-9; tt += tstep) g += `<line x1="${X(tt)}" x2="${X(tt)}" y1="${y0}" y2="${y0 + ph}" stroke="var(--grid)"/>`;
      pn.ticks.forEach(v => { g += `<line x1="${L}" x2="${W - Rm}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${L - 5}" y="${Y(v) + 4}" text-anchor="end" class="tk">${Math.round(v * 10) / 10}</text>`; });
      g += `<line x1="${L}" x2="${W - Rm}" y1="${Y(pn.zero)}" y2="${Y(pn.zero)}" stroke="var(--mut)" stroke-dasharray="${i === 0 ? '4 4' : ''}"/>`;
      if (pn.eff) {
        let d = ''; res.pm.forEach((v, k) => { d += (k ? 'L' : 'M') + X(res.t[k]).toFixed(1) + ' ' + Y(v).toFixed(1); });
        g += `<path d="${d} L${X(T)} ${Y(0)} L${X(0)} ${Y(0)}Z" fill="var(--amber)" opacity=".18"/><path d="${d}" fill="none" stroke="var(--amber)" stroke-width="2"/>`;
        g += `<text x="${L + 6}" y="${y0 + 13}" class="pn">${pn.name}</text><text x="${W - Rm - 4}" y="${y0 + 13}" text-anchor="end" class="tk hl">${small ? '↑ вдох ↓ выдох' : 'вверх — вдох, вниз — выдох'}</text>`;
      } else {
        // заливка вдохов
        let seg = null; const segs = [];
        res.ph.forEach((c, k) => { if (!seg || seg.c !== c) { seg = {c, a: k, b: k}; segs.push(seg); } else seg.b = k; });
        segs.forEach(sg => {
          const a = Math.max(0, sg.a - 1), b = sg.b;
          let d = '';
          for (let k = a; k <= b; k++) d += (k === a ? 'M' : 'L') + X(res.t[k]).toFixed(1) + ' ' + Y(res[pn.key][k]).toFixed(1);
          if (sg.c !== 'e' && !res.hfo) g += `<path d="${d} L${X(res.t[b]).toFixed(1)} ${Y(pn.zero)} L${X(res.t[a]).toFixed(1)} ${Y(pn.zero)}Z" fill="${col[sg.c]}" opacity="${plain ? '.07' : '.16'}"/>`;
          g += `<path d="${d}" fill="none" stroke="${col[sg.c]}" stroke-width="${sg.c === 'e' ? 1.6 : 2.4}" stroke-linejoin="round"/>`;
        });
        g += `<text x="${L + 6}" y="${y0 + 14}" class="pn">${pn.name}</text>`;
      }
      if (i === 0) {
        g += `<text x="${W - Rm - 4}" y="${Y(res.peep) - 4}" text-anchor="end" class="tk hl">${res.hfo ? 'MAP' : 'PEEP'}</text>`;
        if (res.pmax) g += `<line x1="${L}" x2="${W - Rm}" y1="${Y(res.pmax)}" y2="${Y(res.pmax)}" stroke="var(--red)" stroke-dasharray="6 4"/><text x="${W - Rm - 4}" y="${Y(res.pmax) - 4}" text-anchor="end" class="tk hl" fill="var(--red)">Pmax</text>`;
        // начало выдоха: ▼ жёлтый — выдох начал пациент (поток упал до порога ETS), ▼ серый — аппарат (по времени / смена уровня)
        if (!plain && !hf) (res.cycles || []).forEach(c => { const x = X(c.t); g += `<path d="M${(x - 5).toFixed(1)} ${y0 + 1} h10 l-5 8z" fill="${c.by === 'p' ? 'var(--amber)' : 'var(--mut)'}"/>`; });
        if (!plain) res.breaths.filter(b => b.trig).forEach(b => { const x = X(b.t); g += b.auto ? `<path d="M${x} ${y0 + ph - 1} l-5 8 h10z" fill="var(--panel)" stroke="var(--amber)" stroke-width="1.5"/>` : `<path d="M${x} ${y0 + ph - 1} l-5 8 h10z" fill="var(--amber)"/>`; });
      }
      y0 += ph + gap;
    });
    const yb = y0 - gap;
    for (let tt = 0; tt <= T + 1e-9; tt += tstep) { const last = tt + tstep > T + 1e-9; if (!last && X(T) - X(tt) < 34) continue; g += `<text x="${last ? W - Rm : X(tt)}" y="${yb + 16}" text-anchor="${last ? 'end' : 'middle'}" class="tk">${String(Math.round((tt + T0) * 10) / 10).replace('.', ',')}${last ? ' с' : ''}</text>`; }
    if (res.win) bands.forEach(([a, b]) => { g += `<text x="${((X(a) + X(b)) / 2).toFixed(1)}" y="${top + 11}" text-anchor="middle" class="tk hl">триггер</text>`; });
    (opt.ann || []).forEach(a => {
      const x = X(a.t), end = a.t > T * 0.75;
      g += `<line x1="${x}" x2="${x}" y1="${top - 2}" y2="${yb}" stroke="var(--ink)" stroke-dasharray="2 3"/><text x="${x + (end ? -3 : 3)}" y="12" class="an" text-anchor="${end ? 'end' : 'start'}">${a.label}</text>`;
    });
    if (opt.note) g += `<text x="${(L + W) / 2}" y="${top + unit / 2}" text-anchor="middle" class="nt">${opt.note}</text>`;
    svg.innerHTML = g;
  }

  return {specFromTag, run, draw, scaleJoin};
})();
