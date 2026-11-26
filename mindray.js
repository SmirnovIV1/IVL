// ---------- Mindray: WATO EX-35, WATO EX-20/30, SV600 ----------

// ===== WATO EX-35 (руководство оператора, рус., 2013) и EX-20 (рус., 2012–2017) =====
// Подписи и логика — как у WATO EX-65 2011 г. (more.js, WT); отличаются диапазоны и поведение Plimit в VCV.
const W35 = Object.assign({}, WT, {
  tv: {en: 'TV', ru: 'TV', c: 'vt', what: 'Дыхательный объём 20–1500 мл (EX-20 — от 40 мл), заводское 500. С компенсацией податливости контура, утечек и свежего газа.'},
  tvg: {en: 'TV', ru: 'TV', c: 'vt', what: 'Целевой объём в PCV-VG и SIMV-PRVC: давление подбирается под него.'},
  rr: {en: 'Rate', ru: 'ЧД', c: 'rate', what: 'Частота 4–100 /мин, заводское 12.'},
  rrs: {en: 'SIMV Rate', ru: 'ЧД SIMV', c: 'rate', what: 'Частота аппаратных вдохов в SIMV, 4–60 /мин, заводское 10.'},
  plimit: {en: 'Plimit', ru: 'Plimit', c: 'pmax', what: 'Предельное давление 10–100 смH2O, заводское 30.', note: 'В VCV и SIMV-VC при достижении Plimit вдох заканчивается и начинается выдох (так в руководстве оператора и в сервисном мануале EX-20/30/35: «слишком низкий Plimit вызывает преждевременный выдох»). Это отличие от EX-65 2011 г., где давление держится до конца вдоха.'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Давление вдоха 5–60 смH2O, заводское 15.', note: 'Целевое давление в дыхательных путях — по аналогии с EX-65 считаем абсолютным. Проверка: PCV, Pinsp 20 при PEEP 0 и 10 — Рпик ≈ 20 в обоих случаях.'},
  tinsp: {en: 'Tinsp', ru: 'Tinsp', c: 'ti', what: 'Время аппаратного вдоха в SIMV, 0,4–5 с, заводское 1,5.'},
  dps: {en: 'ΔPsupp', ru: 'ΔPsupp', c: 'ps', ref: 'peep', what: 'Поддержка давлением 5–60 смH2O, заводское 15.', note: 'Над PEEP (знак Δ).'},
  minr: {en: 'Min Rate', ru: 'Мин.част.', c: 'backup', what: 'Минимальная частота 2–30 /мин, заводское 2: без попыток дольше 60/Мин.част. секунд аппарат даёт резервный вдох с ΔPapnea.'},
  papnea: {en: 'ΔPapnea', ru: 'ΔPapnea', c: 'backup', what: 'Давление резервного вдоха при апноэ, 5–60 смH2O над PEEP.'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: 'ВЫКЛ или 4–30 смH2O.'},
});
const w35 = keys => keys.map(k => W35[k]);
const W35_SRC = 'Руководство оператора WATO EX-35 (рус., 2013), гл. 4.4';
const W35_OPT = 'Опция: активируется кодом (по сервисному мануалу EX-20/30/35, ПО от 04.07–04.08).';
const WATO35_MODES = [
  {id: 'VCV', en: 'VCV', ru: 'VCV', tag: 'VC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Заданный объём постоянным потоком за время вдоха (ЧД и I:E), затем пауза TIP:TI. Если давление доходит до Plimit, вдох заканчивается. Триггера нет.',
    tips: ['Plimit здесь обрывает вдох, а не удерживает давление, поэтому код VC-CMVs (на EX-65 2011 г. — VC-CMVd).', 'Если объём не доставляется, первым делом проверьте Plimit.'],
    set: w35(['tv', 'rr', 'ie', 'tpause', 'plimit', 'peep']), src: W35_SRC + '.3'},
  {id: 'PCV', en: 'PCV', ru: 'PCV', tag: 'PC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Давление быстро поднимается до Pinsp (скорость — Tподъем) и держится до конца вдоха, лишний газ сбрасывается через клапан выдоха. Время вдоха задают ЧД и I:E.',
    tips: ['Объём зависит от податливости и сопротивления — следите за тревогами MV.'],
    set: w35(['pinsp', 'rr', 'ie', 'rise', 'peep']), src: W35_SRC + '.4'},
  {id: 'PCVVG', en: 'PCV-VG', ru: 'PCV-VG', tag: 'PC-CMVa', conf: 'derived', grp: 'Принудительные',
    how: 'Вдохи давлением, которое аппарат подбирает от вдоха к вдоху под заданный объём, не выше Plimit.',
    tips: [W35_OPT, 'Описание — по аналогии с PCV-VG на EX-65.'],
    set: w35(['tvg', 'rr', 'ie', 'rise', 'plimit', 'peep']), src: 'Service Manual WATO EX-20/30/35 (англ.), список опций'},
  {id: 'SIMVVC', en: 'SIMV-VC', ru: 'SIMV-VC', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'Перемежающиеся',
    how: 'Объёмные вдохи с частотой ЧД SIMV. Попытка пациента в окне триггера запускает синхронизированный аппаратный вдох; вне окна попытки поддерживаются ΔPsupp.',
    tips: ['Окно триггера — доля цикла (5–90%, заводское 25%).', 'Plimit обрывает аппаратный вдох, как в VCV.'],
    set: w35(['tv', 'rrs', 'tinsp', 'trig', 'dps', 'peep', 'plimit', 'tpause', 'win', 'rise', 'exp']), src: W35_SRC + '.5'},
  {id: 'SIMVPC', en: 'SIMV-PC', ru: 'SIMV-PC', tag: 'PC-IMV(1)s,s', conf: 'article', grp: 'Перемежающиеся',
    how: 'Аппаратные вдохи давлением Pinsp с частотой ЧД SIMV, синхронизированные в окне триггера; вне окна — спонтанные вдохи с поддержкой ΔPsupp.',
    tips: ['Совпадает с примером PC-IMV(1)s,s из статьи.', 'Pinsp — абсолютное, ΔPsupp — над PEEP.'],
    set: w35(['pinsp', 'rrs', 'tinsp', 'trig', 'rise', 'dps', 'peep', 'win', 'exp']), src: W35_SRC + '.5'},
  {id: 'SIMVPRVC', en: 'SIMV-PRVC', ru: 'SIMV-PRVC', tag: 'PC-IMV(1)a,s', conf: 'derived', grp: 'Перемежающиеся',
    how: 'Как SIMV-PC, но давление аппаратных вдохов подбирается под заданный объём.',
    tips: [W35_OPT, 'На EX-65 Pro похожий режим называется SIMV-VG.'],
    set: w35(['tvg', 'rrs', 'tinsp', 'trig', 'dps', 'peep', 'plimit', 'win', 'rise', 'exp']), src: 'Service Manual WATO EX-20/30/35 (англ.), список опций'},
  {id: 'PSV', en: 'PSV', ru: 'PSV', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные',
    how: 'Каждая попытка пациента поддерживается давлением ΔPsupp над PEEP; вдох заканчивается при падении потока до Выдох%. Без попыток дольше 60/Мин.част. — резервный вдох с ΔPapnea.',
    tips: ['Мин.част. (заводская 2 /мин) — защита от апноэ, поэтому PC-CSVs, как на EX-65.'],
    set: w35(['dps', 'rise', 'trig', 'exp', 'minr', 'papnea', 'peep']), src: W35_SRC + '.6'},
];
const WATO20_MODES = WATO35_MODES.map(m => {
  const o = Object.assign({}, m, {src: m.src.replace('WATO EX-35 (рус., 2013), гл. 4.4', 'WATO EX-20 (рус.), гл. 4.4')});
  if (!['VCV', 'PCV'].includes(m.id) && !m.tips[0].startsWith('Опция')) o.tips = [W35_OPT, ...m.tips];
  return o;
});

// ===== SV600 (руководство пользователя, рус., 2017–2022) — платформа SV300/SV800 =====
const SV600_MODES = MINDRAY_MODES.map(m => Object.assign({}, m, {src: 'Руководство пользователя SV600 (рус.); описание общее с SV800'}));

(() => {
  const i = DEVICES.findIndex(d => d.id === 'wato');
  DEVICES.splice(i + 1, 0,
    {id: 'wato35', name: 'Mindray WATO EX-35', vendor: 'Mindray', kind: 'anes', modes: WATO35_MODES, sw: 'Руководство оператора WATO EX-35 (рус., 2013) + сервисный мануал EX-20/30/35 (англ.)', note: 'VCV, PCV, SIMV-VC, SIMV-PC и PSV — базовые; PCV-VG и SIMV-PRVC — опции, активируемые кодом. Plimit в объёмных режимах обрывает вдох.'},
    {id: 'wato20', name: 'Mindray WATO EX-20 / EX-30', vendor: 'Mindray', kind: 'anes', modes: WATO20_MODES, sw: 'Руководство оператора WATO EX-20 (рус.) + сервисный мануал EX-20/30/35 (англ.)', note: 'В базовой комплектации EX-20 — только VCV и PCV; SIMV, PSV, PCV-VG и SIMV-PRVC добавляются кодом активации. Подписи и логика — как у EX-35.'});
  const j = DEVICES.findIndex(d => d.id === 'sv800');
  DEVICES.splice(j, 0,
    {id: 'sv600', name: 'Mindray SV600', vendor: 'Mindray', kind: 'icu', modes: SV600_MODES, sw: 'Руководство пользователя SV600 (рус., 2017–2022)', note: 'Набор режимов как у SV800: AMV, PSV-S/T, VS, CPRV, nCPAP, IntelliCycle, ATRC, P0.1, высокопоточная оксигенотерапия. Входа для пищеводного давления в руководстве нет.'});
})();
