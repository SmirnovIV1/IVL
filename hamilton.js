// ---------- Hamilton: C1, C2, T1, S1, G5 ----------
// Руководства пользователя (рус.): C1 ПО 2.1x (624332/03), C2 ПО 2.2.x (624324/03), T1 ПО 3.0.x (10101886/01),
// S1 ПО 2.8x (624308/06), G5 ПО 2.8x (624320/07). Логика режимов — общая с C3 (data.js, HAMILTON_MODES).
const HM = id => HAMILTON_MODES.find(m => m.id === id);
const hamKey = new Map(Object.entries(HAM_SET).map(([k, v]) => [v, k]));
// Пересобрать режим C3 под другой аппарат: замена подписей настроек, набора опций и текста.
function hamMode(id, dict, patch = {}) {
  const b = HM(id);
  const set = (patch.set || b.set).map(s => { const k = hamKey.get(s); return k && dict[k] ? dict[k] : s; }).filter(s => s && !s.drop);
  const o = Object.assign({}, b, patch, {set});
  if (patch.opts) { o.tags = Object.fromEntries(Object.entries(b.tags || {}).filter(([k]) => patch.opts.includes(k))); }
  if (o.opts && !o.opts.length) { delete o.opts; delete o.tags; }
  return o;
}
const HAM_SRC = n => `Руководство пользователя HAMILTON-${n} (рус.), гл. «Режимы вентиляции»`;

// Подписи S1 и G5 (ПО 2.8x): Vцели, Pрамп, Pподдер, ASV Pmax, %МинОб.
const HS = Object.assign({}, HAM_SET, {
  vt: {en: 'Vt', ru: 'Vt', c: 'vt', what: 'Объём вдоха в (S)CMV и SIMV.'},
  vtar: {en: 'Vtarget', ru: 'Vцели', c: 'vt', what: 'Целевой объём в APVcmv, APVsimv и VS: аппарат подбирает давление вдоха, меняя его примерно на 1–2 смH2O за вдох. У младенцев дополнительно задаётся «V граница».'},
  ramp: {en: 'P-ramp', ru: 'Pрамп', c: 'ramp', what: 'Время достижения заданного давления; давление выходит на уровень примерно за два Pрамп. Короче — выше стартовый поток.', note: 'Слишком короткое при узкой трубке — ранний пик давления.'},
  psupport: {en: 'Psupport', ru: 'Pподдер', c: 'ps', ref: 'peep', what: 'Поддержка спонтанных вдохов.', note: 'Над PEEP.'},
  pcontrol: {en: 'Pcontrol', ru: 'Pуправл', c: 'pinsp', ref: 'peep', what: 'Давление вдоха в P-CMV и P-SIMV.', note: 'Над PEEP.'},
  pasv: {en: 'ASV Pmax', ru: 'ASV Pmax', c: 'pmax', what: 'Максимальное давление для ASV; должно быть хотя бы на 15 смH2O выше PEEP. Граница тревоги «Давление» всегда на 10 смH2O выше и меняется вместе с ним.'},
  minvol: {en: '%MinVol', ru: '%МинОб', c: 'minvol', what: 'Процент от расчётного минутного объёма (по росту и полу).'},
});
// Подписи T1 (ПО 3.0.x)
const HT = Object.assign({}, HAM_SET, {
  pinsp: {en: 'ΔPinsp', ru: 'ΔPинсп', c: 'pinsp', ref: 'peep', what: 'Давление вдоха в PSIMV+ с PSync и NIV-С/В — для принудительных и спонтанных вдохов.', note: 'Над PEEP.'},
  trig: {en: 'Flow trigger', ru: 'F-триггер', c: 'trig', what: 'Триггер по потоку.'},
  pasv: {drop: true},
});

const vsMode = (dict, vtKey, src) => ({id: 'VS', en: 'VS', ru: 'Поддержка объёмом (VS)', tag: 'PC-CSVa', conf: 'derived', grp: 'Объём',
  how: 'Все вдохи спонтанные: пациент запускает вдох, аппарат подаёт поддержку давлением и подбирает её уровень от вдоха к вдоху так, чтобы получить целевой объём. Вдох заканчивается по ETS. Чем активнее пациент, тем меньше поддержка.',
  tips: ['Аналог Volume Support у Maquet и VS у PB 840/980 — адаптивная схема (a).', 'Давление меняется в пределах от PEEP + 3 до границы тревоги «Давление» − 10 смH2O: ставьте тревогу хотя бы на 10 выше пикового давления.', 'Первые вдохи — пробные: аппарат оценивает соотношение объёма и давления.'],
  set: [dict[vtKey], dict.peep, dict.trig, dict.ramp, dict.ets, dict.o2].filter(s => s && !s.drop), src});
const NEO_LIM = 'Нет резервной вентиляции при апноэ, контроля отсоединения и измерения объёма.';
const ncpap = src => ({id: 'nCPAP', en: 'nCPAP', ru: 'nCPAP', tag: 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Неинвазивные', neo: true,
  how: 'Для младенцев: постоянное давление через назальные канюли или маску, утечка компенсируется потоком. Вдохи не поддерживаются, триггера нет.',
  tips: [NEO_LIM],
  set: [HAM_SET.peep, HAM_SET.o2, {en: 'Flow', ru: 'Поток', c: 'flow', what: 'Предел потока для компенсации утечки.'}], src});
const ncpapPC = (dict, src) => ({id: 'nCPAP-PC', en: 'nCPAP-PC', ru: 'nCPAP-PC', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Неинвазивные', neo: true, bi: true,
  how: 'Для младенцев: к CPAP через назальную систему добавляются вдохи давлением Pуправл с заданной частотой и Tвд. Вдохи идут по времени, триггера нет; пациент свободно дышит на обоих уровнях давления.',
  tips: ['Двухуровневый режим без синхронизации — поэтому PC-IMV(1).', NEO_LIM],
  set: [dict.rate, dict.pcontrol, dict.ti, dict.ramp, dict.peep, dict.o2], src});

// C1: без (S)CMV и SIMV, без TRC и PSync
const C1_MODES = ['APVcmv', 'APVsimv', 'PCV+', 'PSIMV+', 'SPONT', 'DuoPAP', 'APRV', 'ASV', 'NIV', 'NIV-ST']
  .map(id => hamMode(id, HAM_SET, {opts: [], src: HAM_SRC('C1')}))
  .concat([ncpap(HAM_SRC('C1') + ', 5.3.1'), ncpapPC(HAM_SET, HAM_SRC('C1') + ', 5.3.2')]);
// C2: как C1 + TRC и nCPAP-PS
const C2_MODES = ['APVcmv', 'APVsimv', 'PCV+', 'PSIMV+', 'SPONT', 'DuoPAP', 'APRV', 'ASV', 'NIV', 'NIV-ST', 'nCPAP-PS']
  .map(id => hamMode(id, HAM_SET, {opts: (HM(id).opts || []).filter(o => o === 'trc'), src: HAM_SRC('C2')}));
// T1: транспортный; PSync есть, TRC нет; есть VS, nCPAP, nCPAP-PC
const T1_MODES = ['APVcmv', 'APVsimv', 'PCV+', 'PSIMV+', 'SPONT', 'DuoPAP', 'APRV', 'ASV', 'INTELLiVENT', 'NIV', 'NIV-ST', 'HiFlowO2']
  .map(id => hamMode(id, HT, {opts: (HM(id).opts || []).filter(o => o === 'psync'), src: HAM_SRC('T1')}))
  .concat([vsMode(HT, 'vt', HAM_SRC('T1') + ', «Поддержка объёмом (VS)»'), ncpap(HAM_SRC('T1')), ncpapPC(HT, HAM_SRC('T1'))]);
T1_MODES.find(m => m.id === 'INTELLiVENT').tips = ['На T1 — опция (аппараты с серийным номером > 3000).', 'Автоматика зависит от датчиков CO2 и SpO2: при плохом сигнале нужен контроль врача.'];
// S1 и G5: новые названия P-CMV и P-SIMV; есть (S)CMV, SIMV, VS; TRC есть, PSync в меню режимов нет
const sgModes = n => {
  const ren = {'PCV+': {en: 'P-CMV', ru: 'P-CMV'}, 'PSIMV+': {en: 'P-SIMV', ru: 'P-SIMV'}, 'APVcmv': {en: 'APVcmv', ru: 'APVcmv'}, 'APVsimv': {en: 'APVsimv', ru: 'APVsimv'}, 'NIV-ST': {en: 'NIV-ST', ru: 'NIV-ST'}};
  const list = ['(S)CMV', 'APVcmv', 'SIMV', 'APVsimv', 'PCV+', 'PSIMV+', 'SPONT', 'DuoPAP', 'APRV', 'ASV', 'INTELLiVENT', 'NIV', 'NIV-ST', 'nCPAP-PS', 'HiFlowO2'].map(id => {
    const patch = Object.assign({opts: (HM(id).opts || []).filter(o => o === 'trc'), src: HAM_SRC(n)}, ren[id] || {});
    const m = hamMode(id, HS, patch);
    if (id === 'APVcmv' || id === 'APVsimv') m.set = m.set.map(s => s === HS.vt ? HS.vtar : s);
    if (id === 'PCV+') m.how = m.how.replace('PCV+', 'P-CMV');
    if (id === 'PSIMV+') { m.how = m.how.replace('PCV+', 'P-CMV'); m.tips = ['Число принудительных вдохов фиксировано частотой — IMV(1). В статье тот же режим G6 (P-SIMV+ без PSync) — PC-IMV(1)s,s.', 'Объём не гарантирован.']; }
    if (id === 'INTELLiVENT') m.tips = [n === 'S1' ? 'На S1 входит в стандарт.' : 'На G5 — опция.', 'Автоматика зависит от датчиков CO2 и SpO2: при плохом сигнале нужен контроль врача.'];
    if (id === 'nCPAP-PS') m.tips = ['Опция, только для группы «Младенец».', ...m.tips.slice(1)];
    return m;
  });
  list.splice(4, 0, vsMode(HS, 'vtar', HAM_SRC(n) + ', 7.3.1'));
  return list;
};
const G5_MODES = sgModes('G5'), S1_MODES = sgModes('S1');

(() => {
  const i = DEVICES.findIndex(d => d.id === 'c3s');
  const V = 'Hamilton Medical';
  DEVICES.splice(i + 1, 0,
    {id: 'c1', name: 'Hamilton C1', vendor: V, kind: 'icu', modes: C1_MODES, sw: 'Руководство пользователя HAMILTON-C1, ПО 2.1x (рус., 624332/03)', note: 'Объёмные режимы только адаптивные (APVcmv, APVsimv): классических (S)CMV и SIMV нет. DuoPAP/APRV, NIV и неонатальные режимы — опции. Компенсации трубки (TRC) нет.'},
    {id: 'c2', name: 'Hamilton C2', vendor: V, kind: 'icu', modes: C2_MODES, sw: 'Руководство пользователя HAMILTON-C2, ПО 2.2.x (рус., 624324/03)', note: 'Как C1, но с TRC и nCPAP-PS (неонатальная опция). Классических (S)CMV и SIMV нет.'},
    {id: 'g5', name: 'Hamilton G5', vendor: V, kind: 'icu', modes: G5_MODES, sw: 'Руководство пользователя HAMILTON-G5, ПО 2.8x (рус., 624320/07)', note: 'Новые названия режимов: P-CMV (бывший PCV+) и P-SIMV (бывший PSIMV+). INTELLiVENT-ASV, Hi Flow O2 и nCPAP-PS — опции. Есть IntelliSync+, P/V Tool, P0.1 и вход Paux для пищеводного давления.'},
    {id: 's1', name: 'Hamilton S1', vendor: V, kind: 'icu', modes: S1_MODES, sw: 'Руководство пользователя HAMILTON-S1, ПО 2.8x (рус., 624308/06)', note: 'G5 с INTELLiVENT-ASV в стандарте. Режимы и подписи — как у G5.'},
    {id: 't1', name: 'Hamilton T1', vendor: V, kind: 'trans', modes: T1_MODES, sw: 'Руководство пользователя HAMILTON-T1, ПО 3.0.x (рус., 10101886/01)', note: 'Транспортный аппарат с режимами реанимационного. Классических (S)CMV и SIMV нет. INTELLiVENT-ASV, DuoPAP/APRV, NIV, HiFlowO2 и неонатальные режимы — опции. Триггер только по потоку.'});
})();
