// ---------- Dräger: Evita XL, Evita Infinity V500, Evita V300, Carina, Fabius GS, Atlan, Zeus IE ----------
Object.assign(OPTIONS, {
  atc: {label: 'ATC — компенсация трубки', note: 'Добавляет серво-схему (r): давление растёт пропорционально потоку через трубку. В статье CMV + ATC на V800 — VC-CMVsr, CMV + AutoFlow + ATC — PC-CMVar.', effect: 'addR'},
  vgd: {label: 'VG — гарантия объёма', note: 'Задаётся VT, давление подбирается от вдоха к вдоху — адаптивная схема (a), как AutoFlow.', excl: ['cpap0']},
  varps: {label: 'Вариабельная PS', note: 'Поддержка случайно меняется от вдоха к вдоху в заданном диапазоне (0–100% от ΔPsupp) — биовариабельная схема (b).', excl: ['cpap0', 'smartcare']},
  smartcare: {label: 'SmartCare/PS', note: 'Аппарат сам снижает поддержку по встроенным правилам отлучения, ориентируясь на ЧД, VT и EtCO2, и проводит тест спонтанного дыхания — интеллектуальная схема (i).', excl: ['cpap0', 'varps']},
});
OPTIONS.cpap0.excl = [...new Set([...(OPTIONS.cpap0.excl || []), 'vgd', 'varps', 'smartcare'])];
const DR_AF = 'AutoFlow: давление подбирается под VT с шагом до 3 смH2O за вдох, потолок — на 5 смH2O ниже тревоги Paw (или Pmax). Если VT набран раньше Ti, пациент может вдыхать и выдыхать на плато.';
const DR_PMAX = 'Pmax: при его достижении поток снижается и давление держится до конца Ti — двойная схема (d), как CMV + Pressure Limit у V800 в статье. Если VT не набирается — тревога.';
const DR_ABS = 'Pinsp — абсолютное давление (Рпик ≈ Pinsp при любом PEEP), а поддержка ΔPsupp — над PEEP.';

// ===== Evita XL (ПО 7.0n, рус.) — старая номенклатура =====
const EX = {
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: 'Дыхательный объём: взрослые 0,1–2,0 л, дети 20–300 мл, новорождённые 3–100 мл (BTPS). С AutoFlow — целевой.'},
  flow: {en: 'Flow', ru: 'Flow (пот. вдых. газа)', c: 'flowpat', peakFlow: true, what: 'Поток объёмного вдоха: взрослые 6–120, дети 6–30 л/мин. Доступен только без AutoFlow.', note: 'Если VT доставлен раньше Tinsp, остаток вдоха — пауза (плато).'},
  f: {en: 'f', ru: 'f', c: 'rate', what: 'Частота: 0–100 /мин (новорождённые до 150). В SIMV и BIPAP при f = 0 аппарат переходит в CPAP/ASB.'},
  ti: {en: 'Tinsp', ru: 'Tinsp', c: 'ti', what: 'Время вдоха 0,1–10 с.'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Верхний уровень давления в BIPAP, 0–95 смH2O.', note: 'Устанавливается как абсолютная величина — так прямо сказано в руководстве.'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '0–50 смH2O.'},
  pasb: {en: 'ΔPASB', ru: 'ΔPASB', c: 'ps', ref: 'peep', what: 'Поддержка давлением ASB, 0–95 смH2O.', note: 'Над PEEP («по отношению к PEEP»).'},
  ramp: {en: 'Ramp', ru: 'Ramp', c: 'ramp', what: 'Время нарастания давления, 0–2 с (в ASB — от 64 мс). Быстрый подъём — высокий пиковый поток, медленный — больше работы пациента.'},
  pmax: {en: 'Pmax', ru: 'Pmax', c: 'pmax', what: 'Ограничение давления в объёмных режимах, 0–100 смH2O. Включается в конфигурации; с AutoFlow не задаётся.', note: 'Поток снижается, давление держится; если объём не набирается — тревога «Объем не постоян., огран. давл.».'},
  trig: {en: 'Trigger', ru: 'Триггер', c: 'trig', what: 'Триггер по потоку 0,3–15 л/мин (новорождённые 0,3–5). Окно — до 5 с у взрослых, 1,5 с у детей.'},
  term: {en: 'Insp. term. PIF', ru: 'Оконч. вдоха PIF', c: 'ets', what: 'Конец вдоха ASB при падении потока до 5–70% от пикового (по умолчанию 25% у взрослых, 15% у детей); не позже 4 с (1,5 с у детей).'},
  timax: {en: 'Timax', ru: 'Timax', c: 'ti', what: 'Максимальное время вдоха ASB при NIV и у новорождённых.'},
  o2: {en: 'O2', ru: 'O2', c: 'fio2', what: '21–100%.'},
  phigh: {en: 'Phigh', ru: 'Phigh', c: 'phigh', ref: 'abs', what: 'Верхний уровень в APRV.'},
  plow: {en: 'Plow', ru: 'Plow', c: 'plow', ref: 'abs', what: 'Нижний уровень в APRV.'},
  thigh: {en: 'Thigh', ru: 'Thigh', c: 'thigh', what: 'Время на верхнем уровне.'},
  tlow: {en: 'Tlow', ru: 'Tlow', c: 'tlow', what: 'Время сброса.'},
  fa: {en: 'FlowAssist', ru: 'FlowAssist', c: 'pav', what: 'PPS: доля резистивной работы, которую берёт аппарат, — давление пропорционально потоку (мбар/л/с).'},
  va: {en: 'Vol.Assist', ru: 'Vol.Assist', c: 'pav', what: 'PPS: доля эластической работы — давление пропорционально вдохнутому объёму (мбар/л).'},
  apnea: {en: 'Apnea ventilation', ru: 'Вентиляция при апноэ', c: 'backup', what: 'Объёмная вентиляция (fапноэ, VTапноэ; у новорождённых — по давлению) после тревоги апноэ.', note: 'Резервная, класс режима не меняет.'},
};
const ex = k => k.map(x => EX[x]);
const EX_SRC = 'Руководство по эксплуатации Evita XL, ПО 7.0n (рус.), гл. «Принцип действия»';
const VCO = {opts: ['af', 'plim', 'atc'], tags: {af: 'PC-CMVa', plim: 'VC-CMVd', 'af+plim': 'PC-CMVa'}};
const VIO = n => ({opts: ['af', 'plim', 'atc'], tags: {af: `PC-IMV(${n})a,s`, plim: `VC-IMV(${n})d,s`, 'af+plim': `PC-IMV(${n})a,s`}});
const EVITAXL_MODES = [
  Object.assign({id: 'IPPV', en: 'IPPV', ru: 'IPPV', tag: 'VC-CMVs', conf: 'article', grp: 'Объём',
    how: 'Классический принудительный объёмный вдох: VT с потоком Flow за Tinsp. Если VT доставлен раньше, клапаны закрыты до конца Tinsp — пауза (плато). Пациент вдохи не запускает.',
    tips: ['В новой номенклатуре Dräger — VC-CMV; в статье тот же режим V800 — VC-CMVs.', DR_PMAX, DR_AF],
    set: ex(['vt', 'flow', 'f', 'ti', 'peep', 'pmax', 'ramp', 'o2']), src: EX_SRC}, VCO),
  Object.assign({id: 'IPPVAssist', en: 'IPPV Assist', ru: 'IPPV Assist', tag: 'VC-CMVs', conf: 'derived', grp: 'Объём',
    how: 'Как IPPV, но включён триггер: усилие пациента запускает синхронизированный принудительный вдох; f — гарантированная минимальная частота.',
    tips: ['В новой номенклатуре — VC-AC.', DR_AF],
    set: ex(['vt', 'flow', 'f', 'ti', 'peep', 'trig', 'pmax', 'o2']), src: EX_SRC}, VCO),
  Object.assign({id: 'SIMV', en: 'SIMV / SIMV/ASB', ru: 'SIMV / SIMV/ASB', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'Объём',
    how: 'Объёмные принудительные вдохи с частотой f, синхронизированные в триггерном окне; между ними самостоятельное дыхание, с ΔPASB — с поддержкой. После синхронизированного вдоха выдох удлиняется на ΔT, чтобы частота не росла.',
    tips: ['Если пациент в начале окна сам набрал большой объём, аппарат укорачивает принудительный вдох — VT не превышается.', 'При f = 0 аппарат переходит в CPAP/ASB.'],
    set: ex(['vt', 'flow', 'f', 'ti', 'peep', 'pasb', 'ramp', 'trig', 'term', 'pmax', 'apnea', 'o2']), src: EX_SRC}, VIO(1)),
  Object.assign({id: 'MMV', en: 'MMV / MMV/ASB', ru: 'MMV / MMV/ASB', tag: 'VC-IMV(3)s,s', conf: 'article', grp: 'Объём',
    how: 'Как SIMV, но принудительные вдохи подаются, только если собственное дыхание не дотягивает до минутного объёма VT × f. Аппарат ведёт баланс: при достаточном дыхании принудительных вдохов нет, при апноэ первый вдох — не позже чем через ~7,5 с.',
    tips: ['В статье MMV на Evita — пример IMV(3).', 'f здесь — максимальная частота принудительных вдохов.'],
    set: ex(['vt', 'flow', 'f', 'ti', 'peep', 'pasb', 'ramp', 'trig', 'term', 'pmax', 'o2']), src: EX_SRC}, VIO(3)),
  {id: 'BIPAP', en: 'BIPAP / BIPAP/ASB', ru: 'BIPAP / BIPAP/ASB', tag: 'PC-IMV(1)s,s', conf: 'manual', grp: 'Давление', bi: true, opts: ['atc'],
    how: 'Переключение по времени между PEEP и Pinsp с частотой f и временем Tinsp; пациент дышит на обоих уровнях. Синхронизируются оба перехода: вверх — с вдохом (окно до 5 с), вниз — с выдохом (окно 1/4 Tinsp). На уровне PEEP вдохи поддерживаются ΔPASB.',
    tips: ['В новой номенклатуре — PC-BIPAP.', DR_ABS, 'При f = 0 — CPAP/ASB.'],
    set: ex(['pinsp', 'f', 'ti', 'peep', 'pasb', 'ramp', 'trig', 'term', 'apnea', 'o2']), src: EX_SRC},
  {id: 'BIPAPAssist', en: 'BIPAP Assist', ru: 'BIPAP Assist', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление', opts: ['atc'],
    how: 'Принудительные вдохи как в BIPAP, но каждое усилие пациента на уровне PEEP запускает синхронизированный вдох; переход вниз по времени (Tinsp), с выдохом не синхронизируется. Дышать сам пациент может всё время.',
    tips: ['В новой номенклатуре — PC-AC.', 'Pinsp — абсолютное давление.'],
    set: ex(['pinsp', 'f', 'ti', 'peep', 'ramp', 'trig', 'o2']), src: EX_SRC},
  {id: 'APRV', en: 'APRV', ru: 'APRV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', bi: true, aprv: true, opts: ['atc'],
    how: 'Самостоятельное дыхание на высоком уровне Phigh в течение Thigh с короткими сбросами до Plow на Tlow. Сбросы по времени, пациентом не запускаются.',
    tips: ['Объём сброса зависит от Phigh − Plow, механики лёгких и Tlow.'],
    set: ex(['phigh', 'plow', 'thigh', 'tlow', 'ramp', 'o2']), src: EX_SRC},
  {id: 'CPAPASB', en: 'CPAP / CPAP/ASB', ru: 'CPAP / CPAP/ASB', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0', 'atc', 'smartcare'], tags: {cpap0: 'PC-CSVs[CPAP]', smartcare: 'PC-CSVi'},
    how: 'Самостоятельное дыхание на уровне PEEP. С ΔPASB каждое усилие (поток ≥ триггера или вдох ≥ 25 мл у взрослых) получает поддержку; вдох заканчивается при падении потока до «Оконч. вдоха PIF» или через 4 с.',
    tips: ['SmartCare/PS — опция: аппарат сам ведёт отлучение, снижая ΔPASB. Класс PC-CSVi.', 'Вентиляция при апноэ — резервная, класс не меняет.'],
    set: ex(['pasb', 'peep', 'ramp', 'trig', 'term', 'timax', 'apnea', 'o2']), src: EX_SRC},
  {id: 'PPS', en: 'PPS', ru: 'PPS', tag: 'PC-CSVr[Pmus]', conf: 'derived', grp: 'Спонтанные',
    how: 'Пропорциональная поддержка: давление складывается из FlowAssist × поток и Vol.Assist × объём. Сильнее вдох пациента — больше поддержка; без усилия поддержки нет.',
    tips: ['Аналог PAV — в статье PAV классифицирован как PC-CSVr[Pmus].', 'Давление ограничено тревогой Paw − 5, объём — тревогой VTi, время вдоха — 4 с. Обязательно настройте тревоги MV и апноэ.'],
    set: ex(['fa', 'va', 'peep', 'trig', 'o2']), src: EX_SRC},
];

// ===== Evita Infinity V500 / Evita V300 (ПО 2.n) — новая номенклатура =====
const V5 = {
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: 'Взрослые 100–3000 мл, дети 20–300, новорождённые 2–100 мл. С AutoFlow или VG — целевой; в SPN-CPAP/VS — целевой объём поддержки.'},
  rr: {en: 'RR', ru: 'ЧД', c: 'rate', what: 'Взрослые 0,5–98 /мин, дети и новорождённые 0,5–150. В AC — резервная, в MMV — максимальная, в PC-PSV — резервная частота.'},
  ti: {en: 'Ti', ru: 'Ti', c: 'ti', what: '0,1–10 с.'},
  flow: {en: 'Insp. flow', ru: 'Insp. flow', c: 'flowpat', peakFlow: true, what: 'Поток объёмного вдоха: взрослые 2–120, дети 2–30 л/мин. Если VT набран раньше Ti — пауза.'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Давление вдоха 1–95 смH2O.', note: 'Абсолютное: дыхательный объём зависит от разницы Pinsp − PEEP.'},
  psupp: {en: 'ΔPsupp', ru: 'ΔPsupp', c: 'ps', ref: 'peep', what: 'Поддержка давлением 0–95 смH2O.', note: 'Над PEEP (в списке сокращений руководства — «Pressure support relative, above PEEP»).'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '0–50 смH2O.'},
  slope: {en: 'Slope', ru: 'Наклон', c: 'ramp', what: 'Время подъёма давления 0–2 с (новорождённые до 1,5 с).'},
  pmax: {en: 'Pmax', ru: 'Pмакс.', c: 'pmax', what: 'Ограничение давления 2–100 смH2O. Включается привязкой к тревоге «Paw выс.».', note: 'Поток снижается, давление держится до конца вдоха; если VT не набран — тревога «VT not reached, Pmax active».'},
  trig: {en: 'Flow trigger', ru: 'Триггер', c: 'trig', what: '0,2–15 л/мин. Окно синхронизации — до 5 с у взрослых, 1,5 с у детей и новорождённых.'},
  term: {en: 'Insp. term.', ru: 'Прер. вдоха', c: 'ets', what: 'Конец поддерживаемого вдоха при падении потока до 5–70% от пикового (по умолчанию 25% у взрослых, 15% у детей); не позже 4 с (1,5 с у детей).'},
  timax: {en: 'Timax', ru: 'Tiмакс.', c: 'ti', what: 'Предел длительности поддерживаемого вдоха при NIV и у новорождённых (до 1,5 с).'},
  phigh: {en: 'Phigh', ru: 'Pвыс.', c: 'phigh', ref: 'abs', what: 'Верхний уровень в PC-APRV, 1–95 смH2O.'},
  plow: {en: 'Plow', ru: 'Pниз.', c: 'plow', ref: 'abs', what: 'Нижний уровень, 0–50 смH2O.'},
  thigh: {en: 'Thigh', ru: 'Tвыс.', c: 'thigh', what: '0,1–30 с.'},
  tlow: {en: 'Tlow', ru: 'Tниз.', c: 'tlow', what: '0,05–30 с. С AutoRelease длительность сброса задаёт поток выдоха (Exp. term., 1–80% PEF), а Tlow max — предел.'},
  fa: {en: 'Flow Assist', ru: 'Flow Assist', c: 'pav', what: 'PPS: поддержка пропорционально потоку — компенсация сопротивления (взрослые 0–30 смH2O/л/с).'},
  va: {en: 'Vol. Assist', ru: 'Vol. Assist', c: 'pav', what: 'PPS: поддержка пропорционально объёму — компенсация эластичности (взрослые 0–100 смH2O/л).'},
  o2: {en: 'FiO2', ru: 'FiO2', c: 'fio2', what: '21–100%.'},
  apnea: {en: 'Apnea Ventilation', ru: 'Вент. апн.', c: 'backup', what: 'Резервная вентиляция с VTapn и RRapn; можно настроить автоматический возврат, когда пациент снова дышит.', note: 'Класс режима не меняет.'},
};
const v5 = k => k.map(x => V5[x]);
const V5_SRC = 'Instructions for use Evita Infinity V500 SW 2.n / Evita V300 SW 2.n (англ.), гл. «Principles of operation»';
const PVG = (base, a) => ({opts: ['vgd', 'atc'], tags: {vgd: a}});
const V500_MODES = [
  Object.assign({id: 'VC-CMV', en: 'VC-CMV', ru: 'VC-CMV', tag: 'VC-CMVs', conf: 'article', grp: 'Объём',
    how: 'Принудительные объёмные вдохи по времени: VT с потоком Insp. flow за Ti, при раннем наборе объёма — пауза. Пациент вдохи не запускает.',
    tips: ['В статье ровно этот набор вариантов разобран на V800: CMV — VC-CMVs, + AutoFlow — PC-CMVa, + ATC — VC-CMVsr, + Pressure Limit — VC-CMVd.', DR_AF, 'У новорождённых — только с AutoFlow.'],
    set: v5(['vt', 'rr', 'ti', 'flow', 'peep', 'pmax', 'o2']), src: V5_SRC}, VCO),
  Object.assign({id: 'VC-AC', en: 'VC-AC', ru: 'VC-AC', tag: 'VC-CMVs', conf: 'derived', grp: 'Объём',
    how: 'Как VC-CMV, но каждое усилие на уровне PEEP запускает синхронизированный принудительный вдох; не позже конца выдоха вдох подаётся по времени (резервная частота ЧД).',
    tips: [DR_PMAX, 'У новорождённых — только с AutoFlow.'],
    set: v5(['vt', 'rr', 'ti', 'flow', 'peep', 'trig', 'pmax', 'o2']), src: V5_SRC}, VCO),
  Object.assign({id: 'VC-SIMV', en: 'VC-SIMV', ru: 'VC-SIMV', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'Объём',
    how: 'Объёмные принудительные вдохи с частотой ЧД, синхронизированные в триггерном окне; между ними спонтанные вдохи с ΔPsupp.',
    tips: ['Синхронизация укорачивает выдох — следующий выдох удлиняется на недостающее время, частота не растёт.', DR_AF],
    set: v5(['vt', 'rr', 'ti', 'flow', 'peep', 'psupp', 'slope', 'trig', 'term', 'pmax', 'apnea', 'o2']), src: V5_SRC}, VIO(1)),
  Object.assign({id: 'VC-MMV', en: 'VC-MMV', ru: 'VC-MMV', tag: 'VC-IMV(3)s,s', conf: 'article', grp: 'Объём',
    how: 'Как VC-SIMV, но принудительные вдохи подаются, только если спонтанного дыхания не хватает до минутного объёма VT × ЧД.',
    tips: ['В статье MMV на Evita — пример IMV(3).', 'ЧД — максимальная частота принудительных вдохов.'],
    set: v5(['vt', 'rr', 'ti', 'flow', 'peep', 'psupp', 'slope', 'trig', 'term', 'pmax', 'apnea', 'o2']), src: V5_SRC}, VIO(3)),
  Object.assign({id: 'PC-CMV', en: 'PC-CMV', ru: 'PC-CMV', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление',
    how: 'Принудительные вдохи давлением Pinsp на время Ti по времени, триггера нет. Система открытая: пациент может дышать в любой фазе.',
    tips: [DR_ABS, 'С VG давление подбирается под VT — PC-CMVa.'],
    set: v5(['pinsp', 'rr', 'ti', 'peep', 'slope', 'o2']), src: V5_SRC}, PVG('PC-CMVs', 'PC-CMVa')),
  Object.assign({id: 'PC-AC', en: 'PC-AC', ru: 'PC-AC', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление',
    how: 'Каждое усилие на уровне PEEP запускает принудительный вдох давлением Pinsp на время Ti; резервная частота — ЧД. Дышать сам пациент может весь цикл.',
    tips: ['Раньше — BIPAP Assist.', DR_ABS],
    set: v5(['pinsp', 'rr', 'ti', 'peep', 'slope', 'trig', 'o2']), src: V5_SRC}, PVG('PC-CMVs', 'PC-CMVa')),
  Object.assign({id: 'PC-SIMV', en: 'PC-SIMV', ru: 'PC-SIMV', tag: 'PC-IMV(1)s,s', conf: 'article', grp: 'Давление',
    how: 'Принудительные вдохи давлением Pinsp с частотой ЧД, синхронизированные с вдохом пациента; между ними спонтанные вдохи с ΔPsupp. Переход вниз по времени.',
    tips: ['В статье аналог — «Pressure Controlled ventilation Plus/Pressure Support» на V800: PC-IMV(1)s,s.', DR_ABS],
    set: v5(['pinsp', 'rr', 'ti', 'peep', 'psupp', 'slope', 'trig', 'term', 'apnea', 'o2']), src: V5_SRC}, PVG('', 'PC-IMV(1)a,s')),
  Object.assign({id: 'PC-BIPAP', en: 'PC-BIPAP', ru: 'PC-BIPAP', tag: 'PC-IMV(1)s,s', conf: 'manual', grp: 'Давление', bi: true,
    how: 'Как PC-SIMV, но синхронизируются оба перехода: вверх — с вдохом, вниз — с выдохом пациента (укороченный вдох компенсируется следующим). Пациент дышит на обоих уровнях, на PEEP — с ΔPsupp.',
    tips: [DR_ABS, 'Поддержка ΔPsupp действует на уровне PEEP.'],
    set: v5(['pinsp', 'rr', 'ti', 'peep', 'psupp', 'slope', 'trig', 'term', 'apnea', 'o2']), src: V5_SRC}, PVG('', 'PC-IMV(1)a,s')),
  {id: 'PC-APRV', en: 'PC-APRV', ru: 'PC-APRV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', bi: true, aprv: true, opts: ['atc'],
    how: 'Самостоятельное дыхание на Phigh с короткими сбросами до Plow. С AutoRelease длительность сброса задаёт поток выдоха, а переход вниз синхронизируется с дыханием.',
    tips: ['Без AutoRelease сбросы идут строго по времени.'],
    set: v5(['phigh', 'plow', 'thigh', 'tlow', 'slope', 'o2']), src: V5_SRC},
  Object.assign({id: 'PC-PSV', en: 'PC-PSV', ru: 'PC-PSV', tag: 'PC-IMV(2)s,s', conf: 'derived', grp: 'Давление',
    how: 'Каждое усилие пациента получает поддержку давлением Pinsp, вдох заканчивается по «Прер. вдоха». Если пациент дышит реже резервной частоты ЧД или не дышит, аппарат сам подаёт такие вдохи с этой частотой.',
    tips: ['Резервная частота здесь — основная настройка режима, а не тревога: по логике статьи («Pressure support + Backup rate» у GE) это IMV(2). На наркозных аппаратах Dräger PS с минимальной частотой мы оставляем PC-CSVs — там частота работает как защита от апноэ.', DR_ABS],
    set: v5(['pinsp', 'rr', 'peep', 'slope', 'trig', 'term', 'timax', 'o2']), src: V5_SRC}, PVG('', 'PC-IMV(2)a,s')),
  {id: 'SPN-CPAP/PS', en: 'SPN-CPAP/PS', ru: 'SPN-CPAP/PS', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0', 'atc', 'varps', 'smartcare'], tags: {cpap0: 'PC-CSVs[CPAP]', varps: 'PC-CSVb', smartcare: 'PC-CSVi'},
    how: 'Самостоятельное дыхание на уровне PEEP; с ΔPsupp каждое усилие получает поддержку, вдох заканчивается по «Прер. вдоха» или через 4 с.',
    tips: ['Вариабельная PS (только V500) — поддержка случайно меняется от вдоха к вдоху: PC-CSVb.', 'SmartCare/PS — автоматическое отлучение: PC-CSVi.', 'Вентиляция при апноэ — резервная, класс не меняет.'],
    set: v5(['psupp', 'peep', 'slope', 'trig', 'term', 'timax', 'apnea', 'o2']), src: V5_SRC},
  {id: 'SPN-CPAP/VS', en: 'SPN-CPAP/VS', ru: 'SPN-CPAP/VS', tag: 'PC-CSVa', conf: 'derived', grp: 'Спонтанные', opts: ['atc'],
    how: 'Самостоятельное дыхание с поддержкой объёмом: каждое усилие получает поддержку, уровень которой аппарат подбирает под целевой VT. Конец вдоха — по «Прер. вдоха».',
    tips: ['Аналог Volume Support — адаптивная схема (a).', 'Максимальное давление — Pмакс. или на 5 смH2O ниже тревоги Paw.'],
    set: v5(['vt', 'peep', 'slope', 'trig', 'term', 'timax', 'pmax', 'apnea', 'o2']), src: V5_SRC},
  {id: 'SPN-PPS', en: 'SPN-PPS', ru: 'SPN-PPS', tag: 'PC-CSVr[Pmus]', conf: 'derived', grp: 'Спонтанные', opts: ['atc'],
    how: 'Пропорциональная поддержка: давление растёт пропорционально потоку (Flow Assist) и объёму (Vol. Assist) — чем сильнее вдох, тем больше помощь.',
    tips: ['Аналог PAV — в статье PC-CSVr[Pmus].', 'Без усилия пациента поддержки нет: обязательны тревоги MV и апноэ.'],
    set: v5(['fa', 'va', 'peep', 'trig', 'timax', 'pmax', 'o2']), src: V5_SRC},
  {id: 'SPN-CPAP', en: 'SPN-CPAP', ru: 'SPN-CPAP', tag: 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Спонтанные', neo: true,
    how: 'Только для новорождённых при NIV: постоянное положительное давление без поддержки; можно подавать ручные вдохи (TmanInsp, PmanInsp).',
    tips: ['Аналог nCPAP.'],
    set: v5(['peep', 'o2']), src: V5_SRC},
];
const V300_MODES = V500_MODES.map(m => {
  if (m.id !== 'SPN-CPAP/PS') return Object.assign({}, m, {src: m.src});
  return Object.assign({}, m, {opts: ['cpap0', 'atc', 'smartcare'], tags: {cpap0: 'PC-CSVs[CPAP]', smartcare: 'PC-CSVi'}, tips: ['SmartCare/PS — автоматическое отлучение: PC-CSVi.', 'Вариабельной PS на V300 нет.', 'Вентиляция при апноэ — резервная, класс не меняет.']});
});

// ===== Carina (ПО 3.2n, рус.) =====
const CA = {
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: '100–2000 мл. С AutoFlow или VG — целевой.'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Давление вдоха: с клапаном утечки (LeakV) 5–40, с клапаном выдоха (ExpV) 5–50 смH2O; не ниже PEEP + 2.', note: 'Абсолютное.'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '3–20 смH2O.'},
  o2: {en: 'FiO2', ru: 'FiO2', c: 'fio2', what: '21–100% (только с подачей O2 высокого давления).'},
  trig: {en: 'Trigger', ru: 'Триггер', c: 'trig', what: 'Выкл., Нормал. или Чувств. Окно синхронизации — до 5 с, рефрактерный период 500 мс.'},
  rr: {en: 'RR', ru: 'ЧД', c: 'rate', what: '5–50 /мин.'},
  ti: {en: 'Ti / I:E', ru: 'Ti или I:E', c: 'ti', what: 'Ti 0,3–8 с или I:E от 1:39 до 2:1.'},
  slope: {en: 'Slope', ru: 'Наклон', c: 'ramp', what: 'Авто или 0,1–2,0 с — скорость подъёма давления.'},
  pmax: {en: 'Pmax', ru: 'Pмакс.', c: 'pmax', what: 'Ограничение пикового давления: LeakV 5–40, ExpV 5–50 смH2O.', note: 'В объёмных режимах давление упирается в Pмакс., объём может недобираться. С AutoFlow — верхняя граница подбора.'},
  psupp: {en: 'ΔPsupp', ru: 'ΔPsupp', c: 'ps', ref: 'peep', what: 'Поддержка давлением: LeakV 0–37, ExpV 0–47 смH2O. В PC-BIPAP и VC-SIMV — только с включённым триггером.', note: 'Над PEEP.'},
  timax: {en: 'Timax', ru: 'Tiмакс.', c: 'ti', what: 'Максимальное время поддерживаемого вдоха в SPN-CPAP/PS, 0,4–10 с. В остальных режимах — 130% от Ti, не больше 4 с.'},
  apnea: {en: 'Apnea vent. RRapn / VTapn', ru: 'Вент.апн. ЧДапн / VTапн', c: 'backup', what: 'Резервная вентиляция в SPN-CPAP/PS: ЧДапн 5–50, VTапн 100–2000 мл.', note: 'Класс режима не меняет.'},
  vg: {en: 'VG', ru: 'VG (гарантированный объём)', c: 'vt', what: 'В SPN-CPAP/PS: поддержка подбирается под VT, с Pмакс. как верхней границей.'},
  adapt: {en: 'Aut.Adapt', ru: 'Aut.Adapt', c: 'peep', what: 'Только при NIV без VG: PEEP и ΔPsupp плавно растут от стартовых до целевых (PEEPadp, ΔPSadpt) за время Tadpt (5–120 мин) — для привыкания к маске.'},
};
const ca = k => k.map(x => CA[x]);
const CA_SRC = 'Руководство по эксплуатации Carina, ПО 3.2n (рус.), гл. «Принцип действия»';
const CARINA_MODES = [
  {id: 'VC-AC', en: 'VC-AC', ru: 'VC-AC', tag: 'VC-CMVd', conf: 'derived', grp: 'Объём', opts: ['af'], tags: {af: 'PC-CMVa'},
    how: 'Каждое усилие на уровне PEEP запускает принудительный объёмный вдох VT за время Ti; не позже конца выдоха вдох подаётся по резервной частоте ЧД. Пиковое давление ограничено Pмакс.',
    tips: ['Опция. Pмакс. на Carina действует всегда, поэтому базовый код — VC-CMVd.', 'С AutoFlow давление подбирается под VT (шаг до 1 смH2O при NIV и до 3 — при интубации).'],
    set: ca(['vt', 'rr', 'ti', 'peep', 'slope', 'trig', 'pmax', 'o2']), src: CA_SRC},
  {id: 'VC-SIMV', en: 'VC-SIMV', ru: 'VC-SIMV', tag: 'VC-IMV(1)d,s', conf: 'derived', grp: 'Объём', opts: ['af'], tags: {af: 'PC-IMV(1)a,s'},
    how: 'Объёмные принудительные вдохи с частотой ЧД, синхронизированные в триггерном окне; между ними спонтанные вдохи с ΔPsupp.',
    tips: ['Синхронизация укорачивает выдох — следующий удлиняется, частота не растёт.', 'Поддержка ΔPsupp работает только с включённым триггером.'],
    set: ca(['vt', 'rr', 'ti', 'peep', 'psupp', 'slope', 'trig', 'pmax', 'o2']), src: CA_SRC},
  {id: 'PC-AC', en: 'PC-AC', ru: 'PC-AC', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление',
    how: 'Каждое усилие на уровне PEEP запускает вдох давлением Pinsp на время Ti; резервная частота — ЧД. Дышать сам пациент может весь цикл.',
    tips: ['Pinsp — абсолютное давление.'],
    set: ca(['pinsp', 'rr', 'ti', 'peep', 'slope', 'trig', 'o2']), src: CA_SRC},
  {id: 'PC-BIPAP', en: 'PC-BIPAP', ru: 'PC-BIPAP', tag: 'PC-IMV(1)s,s', conf: 'manual', grp: 'Давление', bi: true,
    how: 'Вдохи давлением Pinsp с частотой ЧД, синхронизированные с вдохом пациента; пациент дышит на обоих уровнях, на уровне PEEP — с ΔPsupp.',
    tips: ['Pinsp — абсолютное, ΔPsupp — над PEEP.'],
    set: ca(['pinsp', 'rr', 'ti', 'peep', 'psupp', 'slope', 'trig', 'o2']), src: CA_SRC},
  {id: 'SPN-CPAP/PS', en: 'SPN-CPAP/PS (VG)', ru: 'SPN-CPAP/PS (VG)', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0', 'vgd'], tags: {cpap0: 'PC-CSVs[CPAP]', vgd: 'PC-CSVa'},
    how: 'Самостоятельное дыхание на PEEP с поддержкой ΔPsupp; конец вдоха — по критерию триггера или по Tiмакс. С VG поддержка подбирается под VT.',
    tips: ['Вентиляция при апноэ — резервная, класс не меняет.', 'При NIV можно включить Aut.Adapt — плавное повышение PEEP и ΔPsupp для привыкания к маске.'],
    set: ca(['psupp', 'peep', 'slope', 'trig', 'timax', 'vg', 'vt', 'pmax', 'apnea', 'adapt', 'o2']), src: CA_SRC},
];

// ===== Fabius GS / GS premium (рус.) — логика как у Fabius plus =====
const FGS = Object.assign({}, F, {
  vt: Object.assign({}, F.vt, {ru: 'Vдых'}),
  pinsp: Object.assign({}, F.pinsp, {ru: 'Pвдх'}),
  flow: Object.assign({}, F.flow, {ru: 'Поток вд', what: 'Скорость подъёма давления в Pressure Control и Pressure Support: 10–75 л/мин, заводское 30.'}),
  fmin: Object.assign({}, F.fmin, {ru: 'МинЧаст'}),
});
const fKey = new Map(Object.entries(F).map(([k, v]) => [v, k]));
const FGS_SRC = 'Руководство по эксплуатации Fabius GS premium, ПО 3.n и Fabius GS, ПО 2.n (рус.)';
const FABIUSGS_MODES = FABIUS_MODES.map(m => {
  const o = Object.assign({}, m, {set: m.set.map(s => FGS[fKey.get(s)] || s), src: FGS_SRC});
  if (m.id === 'SIMVPS') o.tips = ['Только GS premium, опция.', ...m.tips];
  if (m.id === 'PressureControl' || m.id === 'PressureSupport') o.tips = ['Опция.', ...m.tips];
  return o;
});

// ===== Atlan A300 / A350 (ПО 1.0n, англ.) =====
const AT = {
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: '10–1500 мл (с опцией неонатальной поддержки от 5 мл), с компенсацией податливости шлангов. С AutoFlow — целевой.'},
  rr: {en: 'RR', ru: 'RR', c: 'rate', what: '3–100 /мин.'},
  ti: {en: 'Ti', ru: 'Ti', c: 'ti', what: '0,2–10 с (I:E от 1:50 до 50:1).'},
  tplat: {en: '% Tplat', ru: '% Tplat', c: 'pause', what: 'Плато в % от времени вдоха, 0–60% (VC без AutoFlow).'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Давление вдоха: от PEEP + 5 до 80 смH2O.', note: 'Абсолютное.'},
  pmax: {en: 'Pmax', ru: 'Pmax', c: 'pmax', what: 'От PEEP + 10 до 80 смH2O. При достижении давление удерживается до конца Ti.', note: 'Это и даёт двойную схему (d) в VC.'},
  psupp: {en: '∆Psupp', ru: '∆Psupp', c: 'ps', ref: 'peep', what: 'Выкл. или 3–(80 − PEEP) смH2O; в VC — до Pmax − PEEP. Только с синхронизацией (SIMV) и в PSV; требует опции PSV.', note: 'Над PEEP.'},
  peep: {en: 'PEEP/CPAP', ru: 'PEEP/CPAP', c: 'peep', what: 'Выкл. или 2–35 смH2O.'},
  slope: {en: 'Slope', ru: 'Slope', c: 'ramp', what: 'Время подъёма давления 0–2 с.'},
  trig: {en: 'Trigger', ru: 'Trigger', c: 'trig', what: 'Триггер по потоку 0,3–15 л/мин. Окно — до 5 с в конце выдоха (1,5 с у детей).'},
  term: {en: 'Insp term', ru: 'Insp term', c: 'ets', what: 'Конец поддерживаемого вдоха при падении потока до 5–80% от пикового.'},
  rrmin: {en: 'RRmin', ru: 'RRmin', c: 'backup', what: 'В CPAP/PSV: выкл. или 3–25 /мин. Без усилий пациента аппарат подаёт вдохи с ∆Psupp с этой частотой.'},
};
const at = k => k.map(x => AT[x]);
const AT_SRC = 'Instructions for use Atlan A300/A350 SW 1.0n (англ.), гл. 17 «Principles of operation»';
const AT_SYNC = 'Переключатель SIMV/CMV включает синхронизацию: в CMV вдохи только по времени, в SIMV — с триггерным окном и возможностью поддержки ∆Psupp. С поддержкой название меняется на …/PS.';
const ATLAN_MODES = [
  {id: 'ManSpon', en: 'Man/Spon', ru: 'Man/Spon', tag: null, conf: 'manual', grp: 'Ручная',
    how: 'Ручная вентиляция мешком (давление ограничено клапаном APL) или самостоятельное дыхание; можно включить CPAP.',
    tips: ['Не режим ИВЛ, в таксономии не классифицируется.'],
    set: at(['peep']), src: AT_SRC},
  {id: 'VC-CMV', en: 'VC-CMV', ru: 'VC-CMV', tag: 'VC-CMVd', conf: 'derived', grp: 'Объём',
    how: 'Объёмные вдохи постоянным потоком по времени, пациент их не запускает. Dräger называет режим «ограниченным по давлению»: при Pmax давление держится до конца Ti.',
    tips: ['Как у Primus и Fabius — VC-CMVd.', AT_SYNC],
    set: at(['vt', 'rr', 'ti', 'tplat', 'pmax', 'peep']), src: AT_SRC},
  {id: 'VC-SIMV', en: 'VC-SIMV (/PS)', ru: 'VC-SIMV (/PS)', tag: 'VC-IMV(1)d,s', conf: 'derived', grp: 'Объём',
    how: 'Объёмные вдохи с частотой RR, синхронизированные в триггерном окне; между ними пациент дышит сам, с ∆Psupp — с поддержкой (VC-SIMV/PS).',
    tips: [AT_SYNC],
    set: at(['vt', 'rr', 'ti', 'tplat', 'pmax', 'peep', 'psupp', 'slope', 'trig', 'term']), src: AT_SRC},
  {id: 'VC-CMV-AF', en: 'VC-CMV / AutoFlow', ru: 'VC-CMV / AutoFlow', tag: 'PC-CMVa', conf: 'derived', grp: 'Объём',
    how: 'Объём задаётся, вдох подаётся давлением: после пробного объёмного вдоха аппарат подбирает давление под VT, не больше ±3 смH2O за вдох, от PEEP + 5 до Pmax.',
    tips: ['Опция AutoFlow. Аналог PRVC.', 'В отдельном вдохе объём может отличаться, но в среднем равен VT.'],
    set: at(['vt', 'rr', 'ti', 'pmax', 'peep', 'slope']), src: AT_SRC},
  {id: 'VC-SIMV-AF', en: 'VC-SIMV / AutoFlow (/PS)', ru: 'VC-SIMV / AutoFlow (/PS)', tag: 'PC-IMV(1)a,s', conf: 'derived', grp: 'Объём',
    how: 'VC-SIMV, в котором принудительные вдохи — с AutoFlow; между ними спонтанные вдохи, с ∆Psupp — с поддержкой.',
    tips: ['Опции AutoFlow и синхронизации спонтанного дыхания.'],
    set: at(['vt', 'rr', 'ti', 'pmax', 'peep', 'psupp', 'slope', 'trig', 'term']), src: AT_SRC},
  {id: 'PC-CMV', en: 'PC-CMV', ru: 'PC-CMV', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление',
    how: 'Вдохи давлением Pinsp на время Ti по времени, пациентом не запускаются.',
    tips: ['Pinsp — абсолютное давление.', AT_SYNC],
    set: at(['pinsp', 'rr', 'ti', 'peep', 'slope']), src: AT_SRC},
  {id: 'PC-SIMV', en: 'PC-SIMV (/PS)', ru: 'PC-SIMV (/PS)', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление',
    how: 'Вдохи давлением Pinsp с заданной частотой, синхронизированные с вдохом пациента; дышать сам пациент может в любой момент, на PEEP — с ∆Psupp (PC-SIMV/PS).',
    tips: ['Pinsp — абсолютное, ∆Psupp — над PEEP.'],
    set: at(['pinsp', 'rr', 'ti', 'peep', 'psupp', 'slope', 'trig', 'term']), src: AT_SRC},
  {id: 'CPAP-PSV', en: 'CPAP / PSV', ru: 'CPAP / PSV', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Каждое усилие на уровне CPAP получает поддержку ∆Psupp; вдох заканчивается по Insp term. Без усилий аппарат подаёт вдохи с ∆Psupp с частотой RRmin. При ∆Psupp = Выкл — чистый CPAP без резервных вдохов.',
    tips: ['Опция PSV. RRmin — защита от апноэ, как на Primus, поэтому PC-CSVs.'],
    set: at(['psupp', 'rrmin', 'peep', 'slope', 'trig', 'term']), src: AT_SRC},
];

// ===== Zeus IE (ПО 2.n, англ.) =====
const ZE = {
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: 'Дыхательный объём (BTPS) с компенсацией податливости шлангов. В AutoFlow — целевой.'},
  rr: {en: 'RR', ru: 'RR', c: 'rate', what: '3–80 /мин.'},
  ti: {en: 'Ti', ru: 'Ti', c: 'ti', what: '0,2–10 с (Ti:Te от 4:1 до 1:4).'},
  tplat: {en: '% Tplat:Ti', ru: '% Tplat:Ti', c: 'pause', what: 'Пауза 20–50% от времени вдоха.'},
  pmax: {en: 'Pmax', ru: 'Pmax', c: 'pmax', what: 'Ограничение давления в Volume Control и AutoFlow: от PEEP + 5 (или PEEP + Psupp) до 70 смH2O.', note: 'Если давление упирается в Pmax, объём недобирается — тревога «Pmax lim/VT not attained».'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Давление вдоха в Pressure Control: от PEEP до 70 смH2O.', note: 'Абсолютное.'},
  psupp: {en: 'Psupp', ru: 'Psupp', c: 'ps', ref: 'peep', what: 'Поддержка давлением (опция) в Pressure Control, Volume Control AutoFlow и CPAP.', note: 'По техническим данным PEEP + Psupp не может быть больше Pmax — значит, Psupp отсчитывается от PEEP. Сверьте на аппарате.'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '0 или 3–35 смH2O, не больше Pmax − 5.'},
  slope: {en: 'Slope', ru: 'Slope', c: 'ramp', what: 'Время подъёма давления 0–2 с.'},
  trig: {en: 'Trigger', ru: 'Trigger', c: 'trig', what: 'Триггер по потоку 0,3–15 л/мин. Окно на PEEP — до 5 с, на верхнем уровне — 25% Ti.'},
  rrmin: {en: 'RRmin', ru: 'RRmin', c: 'backup', what: 'В Pressure Support: если усилий нет дольше 1/RRmin, аппарат сам подаёт вдох с Psupp и выдаёт тревогу апноэ.'},
  cpap: {en: 'CPAP', ru: 'CPAP', c: 'peep', what: 'В MAN/SPON: 0 или 3–10 смH2O.'},
};
const ze = k => k.map(x => ZE[x]);
const ZE_SRC = 'Instructions for use Zeus Infinity Empowered SW 2.n (англ.), гл. «Description» и «Technical data»';
const ZEUS_MODES = [
  {id: 'ManSpon', en: 'MAN/SPON', ru: 'MAN/SPON', tag: null, conf: 'manual', grp: 'Ручная',
    how: 'Ручная вентиляция мешком или самостоятельное дыхание, с CPAP или без.',
    tips: ['Не режим ИВЛ, в таксономии не классифицируется.'],
    set: ze(['cpap']), src: ZE_SRC},
  {id: 'Volume', en: 'Volume Control', ru: 'Volume Control', tag: 'VC-CMVd', conf: 'derived', grp: 'Объём',
    how: 'Объёмные вдохи постоянным потоком по времени, с паузой; Pmax ограничивает давление.',
    tips: ['Как Volume Control у Primus — VC-CMVd. Если на вашем аппарате вдох при Pmax обрывается, код — VC-CMVs.'],
    set: ze(['vt', 'rr', 'ti', 'tplat', 'pmax', 'peep']), src: ZE_SRC},
  {id: 'VolumeAF', en: 'Volume Control AutoFlow', ru: 'Volume Control AutoFlow', tag: 'PC-CMVa', conf: 'derived', grp: 'Объём', opts: ['sync', 'ps'], tags: {sync: 'PC-IMV(1)a,s', 'ps+sync': 'PC-IMV(1)a,s'},
    how: 'Объём задаётся, вдох подаётся давлением: после двух пробных вдохов давление подбирается под VT с шагом до 3 смH2O. Дышать сам пациент может в любой фазе. С Sync. вдохи синхронизируются, с Psupp — спонтанные поддерживаются.',
    tips: ['Аналог PRVC. Вдох с объёмом больше 130% от заданного прерывается, давление снижается до 75%.'],
    set: ze(['vt', 'rr', 'ti', 'tplat', 'pmax', 'peep', 'slope', 'trig', 'psupp']), src: ZE_SRC},
  {id: 'Pressure', en: 'Pressure Control', ru: 'Pressure Control', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление', opts: ['sync', 'ps'], tags: {sync: 'PC-IMV(1)s,s', 'ps+sync': 'PC-IMV(1)s,s'},
    how: 'Переключение по времени между PEEP и Pinsp; пациент дышит на обоих уровнях. С Sync. (PC) синхронизируются оба перехода — по сути это BIPAP; с Psupp вдохи на PEEP поддерживаются.',
    tips: ['Pinsp — абсолютное давление.', 'Без синхронизации — PC-CMVs, с ней — PC-IMV(1)s,s (как PC-BIPAP у Perseus).'],
    set: ze(['pinsp', 'rr', 'ti', 'peep', 'slope', 'trig', 'psupp']), src: ZE_SRC},
  {id: 'PS', en: 'Pressure Support', ru: 'Pressure Support', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Каждое усилие получает поддержку Psupp; вдох заканчивается при падении потока до 25% от пикового или через 4 с (1,5 с у детей). Без усилий аппарат подаёт вдох с частотой RRmin и выдаёт тревогу апноэ.',
    tips: ['Опция. RRmin — защита от апноэ, как на Primus, поэтому PC-CSVs.'],
    set: ze(['psupp', 'rrmin', 'peep', 'slope', 'trig']), src: ZE_SRC},
];

(() => {
  const D = 'Dräger';
  const after = (id, ...devs) => { const i = DEVICES.findIndex(d => d.id === id); DEVICES.splice(i + 1, 0, ...devs); };
  after('savina300',
    {id: 'v500', name: 'Dräger Evita Infinity V500', vendor: D, kind: 'icu', modes: V500_MODES, sw: 'Instructions for use Evita Infinity V500 SW 2.20 (англ.) + карманный справочник (рус.)', note: 'Новая номенклатура Dräger. AutoFlow, VG, ATC, вариабельная PS, SmartCare/PS — дополнительные настройки и опции. Русские подписи взяты по аналогии с Carina и Savina 300 — сверьте с экраном.'},
    {id: 'v300', name: 'Dräger Evita V300', vendor: D, kind: 'icu', modes: V300_MODES, sw: 'Instructions for use Evita V300 SW 2.n (англ.)', note: 'Та же платформа, что V500, без вариабельной PS и Low Flow PV-петли. Русские подписи — по аналогии с Carina.'},
    {id: 'evitaxl', name: 'Dräger Evita XL', vendor: D, kind: 'icu', modes: EVITAXL_MODES, sw: 'Руководство по эксплуатации Evita XL, ПО 7.0n (рус.) + Instructions for use 6.1n (англ.)', note: 'Старая номенклатура Dräger: IPPV = VC-CMV, BIPAP = PC-BIPAP, BIPAP Assist = PC-AC, CPAP/ASB = SPN-CPAP/PS. AutoFlow, ATC, Pmax, PPS, SmartCare/PS — опции. Режим ILV (раздельная вентиляция лёгких двумя аппаратами) не разобран.'},
    {id: 'carina', name: 'Dräger Carina', vendor: D, kind: 'icu', modes: CARINA_MODES, sw: 'Руководство по эксплуатации Carina, ПО 3.2n (рус.)', note: 'Турбинный аппарат для инвазивной вентиляции и NIV: с клапаном утечки (LeakV) или с клапаном выдоха (ExpV) — от этого зависят диапазоны давлений.'});
  after('tiro',
    {id: 'fabiusgs', name: 'Dräger Fabius GS / GS premium', vendor: D, kind: 'anes', modes: FABIUSGS_MODES, sw: FGS_SRC, note: 'Режимы и диапазоны как у Fabius plus. Pressure Control и Pressure Support — опции, SIMV/PS — только GS premium. На GS ПО 2.n поддержка называется PSUP.'},
    {id: 'atlan', name: 'Dräger Atlan A300 / A350', vendor: D, kind: 'anes', modes: ATLAN_MODES, sw: 'Instructions for use Atlan A300, A300 XL, A350, A350 XL SW 1.0n (англ.)', note: 'Синхронизация, поддержка давлением и CPAP/PSV — опция «Spontaneous breathing support»; AutoFlow — отдельная опция. Русских подписей нет — даны как на экране.'},
    {id: 'zeus', name: 'Dräger Zeus IE', vendor: D, kind: 'anes', modes: ZEUS_MODES, sw: 'Instructions for use Zeus Infinity Empowered SW 2.n (англ.)', note: 'Турбинный вентилятор; автоматическое управление газами по целевой концентрации. Поддержка давлением — опция.'});
})();
