// ---------- Транспортные: Dräger Oxylog 3000 plus, 3000, 2000 plus, 2000; Weinmann Medumat Transport ----------
// У всех Oxylog Pmax ограничивает давление без досрочного окончания вдоха («pressure-limited, inconstant-volume»),
// поэтому объёмные режимы — с двойной схемой (d), как Volume Control у Primus.
const OX_PMAX = 'Pmax на Oxylog — и граница тревоги, и ограничение давления: при его достижении давление держится, вдох не обрывается, объём может недобираться — VC-CMVd. Только если давление превысит Pmax на 5 смH2O (например, при компрессиях во время СЛР), аппарат переходит на выдох.';
const OX = {
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: '50–2000 мл (BTPS); на 2000 и 2000 plus — от 100 мл.'},
  rr: {en: 'RR', ru: 'ЧД', c: 'rate', what: 'В CMV и AC 5–60 /мин, в SIMV и BIPAP — 2–60 /мин.'},
  ie: {en: 'I:E / Ti', ru: 'I:E или Tвд', c: 'ie', what: 'В CMV/AC — I:E (на 3000 plus от 1:100 до 50:1), в SIMV и BIPAP — Ti 0,2–10 с. Поток вдоха аппарат показывает сам.'},
  tplat: {en: 'Tplat %', ru: 'Tplat %', c: 'pause', what: 'Плато в % от времени вдоха (без AutoFlow).'},
  pmax: {en: 'Pmax', ru: 'Pmax', c: 'pmax', what: 'Максимальное давление в дыхательных путях, 20–60 смH2O.', note: OX_PMAX},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Давление вдоха в BIPAP: от PEEP + 3 до 55 смH2O.', note: 'Абсолютное, как у всех Dräger.'},
  peep: {en: 'PEEP', ru: 'ПДКВ', c: 'peep', what: '0–20 смH2O (на Oxylog 2000 — до 15).'},
  psupp: {en: 'ΔPsupp / ΔASB', ru: 'ΔPsupp', c: 'ps', ref: 'peep', what: 'Поддержка давлением 0–35 смH2O.', note: 'Над PEEP — прямо указано в техданных.'},
  slope: {en: 'Slope', ru: 'Наклон', c: 'ramp', what: 'Скорость подъёма давления поддержки: медленно (1 с), стандартно (0,4 с), быстро.'},
  term: {en: 'Insp. term. %PIF', ru: 'Оконч. вдоха %PIF', c: 'ets', what: 'Конец поддерживаемого вдоха при падении потока до 5–50% от пикового (Oxylog 3000 plus).'},
  trig: {en: 'Trigger', ru: 'Триггер', c: 'trig', what: 'Триггер по потоку: 1–15 л/мин на 3000 plus, 3–15 л/мин на 3000 и 2000 plus. Ниже 1 или выше 15 — выключен (VC-AC становится VC-CMV).'},
  o2: {en: 'FiO2', ru: 'FiO2', c: 'fio2', what: '3000/3000 plus — 40–100% (смешивание с воздухом); 2000 plus и 2000 — Air Mix (~40–60%) или 100%.'},
  apnea: {en: 'Apnea ventilation', ru: 'Вентиляция при апноэ', c: 'backup', what: 'В CPAP: объёмная вентиляция с частотой 12–60 /мин после тревоги апноэ.', note: 'Класс режима не меняет.'},
};
const ox = k => k.map(x => OX[x]);
const OX3P_SRC = 'Instructions for use Oxylog 3000 plus SW 1.n (англ.)', OX3_SRC = 'Instructions for use Oxylog 3000 SW 1.n (англ.)';
const OX2P_SRC = 'Руководство по эксплуатации Oxylog 2000 plus (рус.)', OX2_SRC = 'Instructions for use Oxylog 2000 SW 3.n (англ.)';
const OX_AF = {opts: ['af'], tags: {af: 'PC-CMVa'}}, OX_AFI = {opts: ['af'], tags: {af: 'PC-IMV(1)a,s'}};
const oxVCMV = (id, name, src, af, extra) => Object.assign({id, en: name, ru: name, tag: 'VC-CMVd', conf: 'derived', grp: 'Объём',
  how: 'Принудительные объёмные вдохи по времени: VT, ЧД и I:E; если объём доставлен раньше — плато. Pmax ограничивает давление.',
  tips: [OX_PMAX, af ? 'AutoFlow (опция): давление подбирается под VT — PC-CMVa; вместо Tplat задаётся Наклон.' : 'AutoFlow на этой модели нет.'],
  set: ox(['vt', 'rr', 'ie', 'tplat', 'pmax', 'peep', 'o2']), src}, af ? OX_AF : {}, extra || {});
const oxVCAC = (id, name, src, af) => Object.assign({id, en: name, ru: name, tag: 'VC-CMVd', conf: 'derived', grp: 'Объём',
  how: 'Как VC-CMV, но с включённым триггером: усилие пациента запускает синхронизированный объёмный вдох; фактическая частота может быть выше заданной.',
  tips: ['Если выключить триггер, режим становится VC-CMV.', af ? 'С AutoFlow — PC-CMVa.' : 'AutoFlow на этой модели нет.'],
  set: ox(['vt', 'rr', 'ie', 'tplat', 'pmax', 'peep', 'trig', 'o2']), src}, af ? OX_AF : {});
const oxSIMV = (id, name, src, af, ps) => Object.assign({id, en: name, ru: name, tag: 'VC-IMV(1)d,s', conf: 'derived', grp: 'Объём',
  how: 'Объёмные принудительные вдохи с частотой ЧД, синхронизированные в триггерном окне; между ними пациент дышит сам' + (ps ? ', с ΔPsupp — с поддержкой (…/PS).' : ' через клапан по требованию, без поддержки.'),
  tips: ['Синхронизация укорачивает цикл — следующее время спонтанного дыхания удлиняется, частота не растёт.', af ? 'С AutoFlow — PC-IMV(1)a,s.' : OX_PMAX],
  set: ox(ps ? ['vt', 'rr', 'ie', 'tplat', 'pmax', 'peep', 'psupp', 'slope', 'trig', 'o2'] : ['vt', 'rr', 'ie', 'pmax', 'peep', 'o2']), src}, af ? OX_AFI : {});
const oxBIPAP = (id, name, src) => ({id, en: name, ru: name, tag: 'PC-IMV(1)s,s', conf: 'manual', grp: 'Давление', bi: true,
  how: 'Вдохи давлением Pinsp с частотой ЧД и временем Ti; пациент дышит на обоих уровнях, переходы синхронизированы с дыханием; на уровне PEEP вдохи поддерживаются ΔPsupp.',
  tips: ['Pinsp — абсолютное, ΔPsupp — над PEEP.', 'Подходит от полной вентиляции до отлучения: уменьшают частоту и Pinsp.'],
  set: ox(['pinsp', 'rr', 'ie', 'peep', 'psupp', 'slope', 'trig', 'pmax', 'o2']), src});
const oxCPAP = (id, name, src, ps) => ({id, en: name, ru: name, tag: ps ? 'PC-CSVs' : 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Спонтанные', opts: ps ? ['cpap0'] : undefined, tags: ps ? {cpap0: 'PC-CSVs[CPAP]'} : undefined,
  how: ps ? 'Спонтанное дыхание на уровне PEEP; с ΔPsupp каждое усилие получает поддержку. При апноэ — объёмная вентиляция.' : 'Спонтанное дыхание через клапан по требованию на уровне PEEP, без поддержки.',
  tips: ps ? ['Вентиляция при апноэ — резервная, класс не меняет.'] : ['На Oxylog 2000 CPAP — это SIMV с выключенными принудительными вдохами.'],
  set: ox(ps ? ['psupp', 'peep', 'slope', 'trig', 'apnea', 'pmax', 'o2'] : ['peep', 'o2']), src});

const OX3P_MODES = [
  oxVCMV('VC-CMV', 'VC-CMV', OX3P_SRC, true),
  oxVCAC('VC-AC', 'VC-AC', OX3P_SRC, true),
  oxSIMV('VC-SIMV', 'VC-SIMV (/PS)', OX3P_SRC, true, true),
  oxBIPAP('PC-BIPAP', 'PC-BIPAP (/PS)', OX3P_SRC),
  oxCPAP('SpnCPAP', 'SpnCPAP (/PS)', OX3P_SRC, true),
];
OX3P_MODES[0].set = OX3P_MODES[0].set.concat([OX.trig]); // в меню VC-CMV есть Trigger: его включение превращает режим в VC-AC
OX3P_MODES.find(m => m.id === 'SpnCPAP').set.splice(3, 0, OX.term);
OX3P_MODES.find(m => m.id === 'VC-SIMV').set.splice(7, 0, OX.term);
OX3P_MODES.find(m => m.id === 'PC-BIPAP').set.splice(6, 0, OX.term);
const OX3_MODES = [
  oxVCMV('IPPV', 'IPPV (CMV)', OX3_SRC, false),
  oxVCAC('IPPVAssist', 'IPPVAssist (CMVAssist)', OX3_SRC, false),
  oxSIMV('SIMV', 'SIMV (/ASB)', OX3_SRC, false, true),
  oxBIPAP('BIPAP', 'BIPAP (/ASB)', OX3_SRC),
  oxCPAP('CPAP', 'CPAP (/ASB)', OX3_SRC, true),
];
OX3_MODES.forEach(m => { m.tips = ['Старая номенклатура: IPPV = VC-CMV, BIPAP = PC-BIPAP, ASB = PS.', ...m.tips]; });
const OX2P_MODES = [
  oxVCMV('VC-CMV', 'VC-CMV', OX2P_SRC, false),
  oxVCAC('VC-AC', 'VC-AC', OX2P_SRC, false),
  oxSIMV('VC-SIMV', 'VC-SIMV (/PS)', OX2P_SRC, false, true),
  oxCPAP('SpnCPAP', 'SpnCPAP (/PS)', OX2P_SRC, true),
];
const OX2_MODES = [
  oxVCMV('IPPV', 'IPPV', OX2_SRC, false),
  Object.assign(oxVCAC('SIPPV', 'SIPPV', OX2_SRC, false), {tips: ['Чувствительность синхронизации фиксирована (около 3 л/мин); время вдоха не больше 1,3 с.', OX_PMAX]}),
  Object.assign(oxSIMV('SIMV', 'SIMV', OX2_SRC, false, false), {noPS: true}),
  oxCPAP('CPAP', 'CPAP', OX2_SRC, false),
];
OX2_MODES.forEach(m => { m.set = m.set.filter(s => s !== OX.trig && s !== OX.tplat); });

// ===== Weinmann Medumat Transport (ПО от 2.17, рус.) =====
const MD = {
  vt: {en: 'Vt', ru: 'Vt', c: 'vt', what: 'Дыхательный объём 50–2000 мл.'},
  freq: {en: 'Freq.', ru: 'Freq. (част.)', c: 'rate', what: 'Частота принудительных вдохов 0–60 /мин.'},
  ie: {en: 'I:E', ru: 'I:E', c: 'ie', what: 'Соотношение вдоха и выдоха от 59:1 до 1:59; Ti не меньше 0,2 с.'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Давление вдоха 3–60 смH2O.', note: 'Отложено на кривой от нуля, а поддержка обозначена ΔpASB — по аналогии с Dräger считаем Pinsp абсолютным. Проверка: BiLevel, Pinsp 20 при PEEP 0 и 10.'},
  pmax: {en: 'Pmax', ru: 'Pmax', c: 'pmax', what: 'Максимальное давление 3–65 смH2O — во всех режимах красная линия на кривой.', note: 'В объёмных режимах при достижении Pmax давление ограничивается («ИВЛ с ограничением давления»), объём может недобираться, срабатывает тревога высокого приоритета.'},
  peep: {en: 'PEEP', ru: 'PEEP (ПДКВ)', c: 'peep', what: '0–30 смH2O. В IPPV при PEEP > 0 режим называется CPPV.'},
  pasb: {en: 'ΔpASB', ru: 'ΔpASB', c: 'ps', ref: 'peep', what: 'Поддержка давлением 0–30 смH2O.', note: 'Над PEEP (знак Δ).'},
  trig: {en: 'Trigger', ru: 'Триггер', c: 'trig', what: 'Триггер вдоха по потоку 1–15 л/мин; триггер выдоха 5–50% от пикового потока — когда прервать поддержку.'},
  o2: {en: 'O2', ru: 'O2', c: 'fio2', what: 'Концентрация кислорода (смешивание с окружающим воздухом).'},
  apnea: {en: 'Apnea ventilation', ru: 'ИВЛ при апноэ', c: 'backup', what: 'Включена по умолчанию: после времени апноэ аппарат переходит в BiLevel или SIMV с заданными параметрами.', note: 'Резервная, класс режима не меняет.'},
};
const md = k => k.map(x => MD[x]);
const MD_SRC = 'Руководство по эксплуатации MEDUMAT Transport, ПО от 2.17 (рус.), гл. 6';
const MD_PMAX = 'Pmax ограничивает давление в объёмных вдохах (а не обрывает вдох) — поэтому VC-…d, как у Oxylog.';
const MEDUMAT_MODES = [
  {id: 'IPPV', en: 'IPPV / CPPV', ru: 'IPPV / CPPV', tag: 'VC-CMVd', conf: 'derived', grp: 'Объём',
    how: 'Принудительная объёмная вентиляция с постоянным объёмом по времени; пациент может дышать только в фазе выдоха. При PEEP > 0 режим называется CPPV.',
    tips: [MD_PMAX],
    set: md(['vt', 'freq', 'ie', 'pmax', 'peep', 'o2']), src: MD_SRC},
  {id: 'S-IPPV', en: 'S-IPPV', ru: 'S-IPPV', tag: 'VC-CMVd', conf: 'derived', grp: 'Объём',
    how: 'Как IPPV, но триггер активен весь выдох: каждое усилие запускает принудительный объёмный вдох, частота и минутный объём растут вслед за пациентом.',
    tips: ['Аналог VC-AC. Следите за гипервентиляцией и ауто-PEEP.', MD_PMAX],
    set: md(['vt', 'freq', 'ie', 'pmax', 'peep', 'trig', 'o2']), src: MD_SRC},
  {id: 'SIMV', en: 'SIMV', ru: 'SIMV', tag: 'VC-IMV(1)d,s', conf: 'derived', grp: 'Объём',
    how: 'Объёмные принудительные вдохи с постоянной частотой; в триггерном окне (последние 20% выдоха) усилие запускает принудительный вдох, в остальное время — спонтанные вдохи с ΔpASB.',
    tips: ['Используется и как вентиляция при апноэ.', MD_PMAX],
    set: md(['vt', 'freq', 'ie', 'pmax', 'peep', 'pasb', 'trig', 'o2']), src: MD_SRC},
  {id: 'PCV', en: 'PCV', ru: 'PCV', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление',
    how: 'Принудительные вдохи давлением Pinsp по времени, без триггера. Пациент со спонтанным дыханием может дышать в фазе выдоха.',
    tips: ['Объём зависит от Pinsp − PEEP и механики лёгких.'],
    set: md(['pinsp', 'freq', 'ie', 'pmax', 'peep', 'o2']), src: MD_SRC},
  {id: 'BiLevel', en: 'BiLevel', ru: 'BiLevel', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', bi: true,
    how: 'Вдохи давлением Pinsp с заданной частотой; пациент свободно дышит на уровнях Pinsp и PEEP. В триггерном окне (20% выдоха перед вдохом) усилие запускает принудительный вдох, в остальное время — спонтанные вдохи с ΔpASB на уровне PEEP.',
    tips: ['Аналог BIPAP. Используется и как вентиляция при апноэ.'],
    set: md(['pinsp', 'freq', 'ie', 'pmax', 'peep', 'pasb', 'trig', 'o2']), src: MD_SRC},
  {id: 'PRVC', en: 'PRVC', ru: 'PRVC', tag: 'PC-IMV(1)a,s', conf: 'derived', grp: 'Давление + объём',
    how: 'Первые три вдоха — объёмные с плато 50% Ti; давление плато становится стартовым Pinsp. Дальше вдохи давлением, которое подбирается под Vt с шагом до 3 смH2O, не выше Pmax − 5. Между ними — спонтанные вдохи с ΔpASB.',
    tips: ['В наборе настроек есть ΔpASB и триггер, поэтому считаем, что между принудительными вдохами возможны поддерживаемые спонтанные — PC-IMV(1)a,s. Если на аппарате каждое усилие запускает принудительный вдох PRVC, код — PC-CMVa.'],
    set: md(['vt', 'freq', 'ie', 'pmax', 'peep', 'pasb', 'trig', 'o2']), src: MD_SRC},
  {id: 'CPAPASB', en: 'CPAP + ASB', ru: 'CPAP + ASB', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Спонтанное дыхание на уровне PEEP; с ΔpASB каждое усилие получает поддержку, конец вдоха — по триггеру выдоха.',
    tips: ['Только для пациентов с достаточным спонтанным дыханием. При апноэ — резервная вентиляция (BiLevel или SIMV), класс не меняет.'],
    set: md(['pasb', 'peep', 'trig', 'pmax', 'apnea', 'o2']), src: MD_SRC},
];

(() => {
  const D = 'Dräger';
  const i = DEVICES.findIndex(d => d.id === 't1');
  DEVICES.splice(i + 1, 0,
    {id: 'oxylog3000plus', name: 'Dräger Oxylog 3000 plus', vendor: D, kind: 'trans', modes: OX3P_MODES, sw: OX3P_SRC, note: 'Новая номенклатура Dräger. AutoFlow — опция (VC-CMV, VC-AC, VC-SIMV). NIV — во всех режимах. Есть режим СЛР: Pmax ограничивает давление при компрессиях. Подписи — как на экране (англ.).'},
    {id: 'oxylog3000', name: 'Dräger Oxylog 3000', vendor: D, kind: 'trans', modes: OX3_MODES, sw: OX3_SRC, note: 'Предшественник 3000 plus со старыми названиями режимов, без AutoFlow.'},
    {id: 'oxylog2000plus', name: 'Dräger Oxylog 2000 plus', vendor: D, kind: 'trans', modes: OX2P_MODES, sw: OX2P_SRC, note: 'Без BIPAP и AutoFlow. Поддержка давлением — в VC-SIMV и SpnCPAP; есть NIV.'},
    {id: 'oxylog2000', name: 'Dräger Oxylog 2000', vendor: D, kind: 'trans', modes: OX2_MODES, sw: OX2_SRC, note: 'Простой аппарат: IPPV/SIPPV и SIMV/CPAP, спонтанное дыхание через клапан по требованию, без поддержки давлением. Pmax 20–60 (для СЛР — 80) смH2O.'},
    {id: 'medumat', name: 'Weinmann Medumat Transport', vendor: 'Weinmann', kind: 'trans', modes: MEDUMAT_MODES, sw: 'Руководство по эксплуатации MEDUMAT Transport, ПО от 2.17 (рус.)', note: 'NIV включается дополнительно в любом режиме. Вентиляция при апноэ включена по умолчанию (BiLevel или SIMV). Есть предварительная оксигенация 100% O2 с ограничением давления 10 смH2O.'});
})();
