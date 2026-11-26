// ---------- Medtronic: Puritan Bennett 980, Puritan Bennett 740/760, Newport e360 ----------

// ===== Puritan Bennett 980 =====
// Руководство оператора PB 980 (рус., досье Росздравнадзора), табл. 11-9 и 11-10, гл. 6, прил. B (Leak Sync), C (PAV+), NeoMode 2.0.
// Логика режимов как у PB 840; подписи — из русского руководства 980.
const PB980 = Object.assign({}, PB, {
  ibw: {en: 'PBW', ru: 'Прогнозируемая масса тела (PBW)', c: 'ibw', what: 'Считается по полу и росту. От неё зависят начальные настройки и пределы. Новорождённые 0,3–7 кг (NeoMode 2.0), дети 3,5–35 кг, взрослые 25–150 кг.'},
  o2: {en: 'O2%', ru: 'O2 %', c: 'fio2', what: 'Кислород в подаваемой смеси, 21–100%.'},
  f: {en: 'f', ru: 'Частота дыхания (f)', c: 'rate', what: 'Частота принудительных вдохов в A/C, SIMV и BiLevel: новорождённые 1–150, дети и взрослые 1–100 /мин.'},
  vt: {en: 'VT', ru: 'Дыхательный объём (VT)', c: 'vt', what: 'Новорождённые 2–315 мл, дети 25–1590 мл, взрослые 25–2500 мл. С поправкой на BTPS и податливость контура. В VC+ — целевой объём.'},
  vmax: {en: 'V̇MAX', ru: 'Пиковый инспираторный поток (V̇MAX)', c: 'flowpat', peakFlow: true, what: 'Пиковый поток вдоха VC: новорождённые 1–30, дети 3–60, взрослые 3–150 л/мин.', note: 'Время вдоха в VC не задаётся: оно получается из VT, V̇MAX, формы кривой и TPL.'},
  form: {en: 'Flow pattern', ru: 'Форма кривой потока', c: 'flowpat', what: 'Квадратная или нисходящий наклон (только VC).'},
  tpl: {en: 'TPL', ru: 'Время плато (TPL)', c: 'pause', what: 'Плато после объёмного вдоха, 0–2 с. Входит во время вдоха при расчёте I:E.'},
  pi: {en: 'PI', ru: 'Инспираторное давление (PI)', c: 'pinsp', ref: 'peep', what: 'Давление вдоха PC, 5–90 смH2O.', note: 'Над PEEP. PEEP + PI + 2 не может превышать ↑PPEAK.'},
  ti: {en: 'TI', ru: 'Время вдоха (TI)', c: 'ti', what: 'Время вдоха PC и VC+, 0,2–8 с.'},
  ie: {en: 'I:E', ru: 'Соотношение I:E', c: 'ie', what: 'Для вдохов PC и VC+. Какая из величин — I:E, TI или TE — остаётся постоянной при смене частоты, выбирается отдельно («Фиксированная переменная»).'},
  te: {en: 'TE', ru: 'Время выдоха (TE)', c: 'ie', what: 'Время выдоха для вдохов PC и VC+, не меньше 0,2 с.'},
  rise: {en: 'P%', ru: '% времени нарастания', c: 'ramp', what: 'Скорость выхода на целевое давление в PC, VC+, PS, VS и BiLevel, 1–100%. Больше — быстрее.'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '0–45 смH2O.'},
  psupp: {en: 'PSUPP', ru: 'Поддержка по давлению (PSUPP)', c: 'ps', ref: 'peep', what: 'Поддержка спонтанных вдохов (тип PS), 0–70 смH2O.', note: 'Над PEEP; в BiLevel — над PL: на уровне PH поддержка есть, только если PSUPP > PH − PL. PEEP + PSUPP + 2 не больше ↑PPEAK.'},
  esens: {en: 'ESENS', ru: 'Экспираторная чувствительность (ESENS)', c: 'ets', what: 'Спонтанный вдох заканчивается при падении потока до этого % от пикового: 1–80% (PS, TC, VS). В PAV+ — 1–10 л/мин.'},
  trig: {en: 'V̇SENS / PSENS', ru: 'Чувствительность по потоку (V̇SENS) / по давлению (PSENS)', c: 'trig', what: 'Триггер по потоку: новорождённые 0,1–10, дети и взрослые 0,2–20 л/мин. Триггер по давлению 0,1–20 смH2O ниже PEEP — только у детей и взрослых.', note: 'При триггере по потоку базовый поток = V̇SENS + 1,5 л/мин; с Leak Sync к нему добавляется расчётная утечка.'},
  tispont: {en: '↑TI SPONT', ru: 'Верхний предел продолжительности спонтанного вдоха (↑TI SPONT)', c: 'ti', what: 'Только при NIV: новорождённые 0,2–1,7 с, дети и взрослые 0,4–5 с.'},
  tc: {en: 'Tube type / Tube I.D. / %Supp', ru: 'Тип трубки / Размер трубки / %Supp', c: 'tube', what: 'Тип TC: эндотрахеальная или трахеостомическая трубка, 4,5–10 мм; %Supp 10–100% — какую часть сопротивления трубки компенсировать.'},
  pa: {en: '%Supp (PAV+)', ru: '%Supp (PAV+)', c: 'pav', what: 'PAV+: доля работы вдоха, которую берёт на себя аппарат, 5–95%. Только взрослые, PBW ≥ 25 кг, трубка 6–10 мм, без NIV.'},
  peeph: {en: 'PH', ru: 'PH', c: 'phigh', ref: 'abs', what: 'Верхний уровень давления в BiLevel, 5–90 смH2O.', note: 'Абсолютное значение.'},
  peepl: {en: 'PL', ru: 'PL', c: 'plow', ref: 'abs', what: 'Нижний уровень давления в BiLevel, 0–45 смH2O.'},
  th: {en: 'TH', ru: 'TH (время нагнетания)', c: 'thigh', what: 'Время на верхнем уровне, 0,2–30 с.'},
  tl: {en: 'TL', ru: 'TL (время спуска)', c: 'tlow', what: 'Время на нижнем уровне, не меньше 0,2 с.'},
  ppeak: {en: '↑PPEAK', ru: '↑PPEAK (высокое давление в контуре)', c: 'pmax', what: 'Верхний предел давления, 7–100 смH2O. При его достижении вдох прекращается.'},
  ta: {en: 'TA', ru: 'Интервал апноэ (TA)', c: 'backup', what: '10–60 с (в режиме CPAP можно выключить), после него включается вентиляция апноэ с отдельными настройками (тип PC или VC, частота 2–40 /мин).'},
  vsupp: {en: 'VT SUPP', ru: 'Поддержка по объёму (VT SUPP)', c: 'vt', what: 'Целевой объём для спонтанных вдохов VS: новорождённые 2–310 мл, дети 25–1590 мл, взрослые 25–2500 мл.'},
  leak: {en: 'Leak Sync', ru: 'Leak Sync (компенсация утечек)', c: 'trig', what: 'Включено/выключено. Аппарат оценивает утечку и учитывает её в триггере, окончании вдоха и измеренных объёмах. Работает при инвазивной вентиляции и NIV.'},
});
const pbKey = new Map(Object.entries(PB).map(([k, v]) => [v, k]));
const PB980_SRC = 'Руководство оператора PB 980 (рус.), табл. 11-9';
const PB980_MODES = PB840_MODES.map(m => {
  const set = m.set.map(s => PB980[pbKey.get(s)] || s);
  const o = Object.assign({}, m, {set, src: PB980_SRC});
  if (m.id === 'ACVC') o.tips = ['В статье пример класса — A/C VC на PB 980: VC-CMVs.', 'Время вдоха в VC не задаётся напрямую.', 'Достижение ↑PPEAK обрывает вдох.'];
  if (m.id === 'SIMVPC') o.tips = ['В статье SIMV PC на PB 840 (та же логика) — PC-IMV(1)s,s; SIMV PB 980 там же приведён как пример IMV(1).', PB_SPONT];
  if (m.id === 'SPONT') o.set = [PB980.ibw, PB980.o2, PB980.peep, PB980.psupp, PB980.vsupp, PB980.rise, PB980.esens, PB980.trig, PB980.tc, PB980.pa, PB980.tispont, PB980.ppeak, PB980.ta];
  return o;
});
PB980_MODES.push({id: 'CPAP', en: 'CPAP', ru: 'CPAP', tag: 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Спонтанные', neo: true,
  how: 'Только для новорождённых при NIV (NeoMode 2.0, назальные канюли или маска): спонтанное дыхание на заданном уровне PEEP, без поддержки вдоха.',
  tips: ['Тревоги по объёму выдоха в этом режиме не настраиваются: при носовом CPAP объём не возвращается в контур.', 'Интервал апноэ по умолчанию выключен — его можно включить.'],
  set: [PB980.ibw, PB980.o2, PB980.peep, PB980.ta], src: 'Руководство оператора PB 980 (рус.), разд. 6.4, NeoMode 2.0 — режим CPAP'});

// ===== Puritan Bennett 740 / 760 =====
// 700 Series Ventilator System Operator's Manual (англ.), табл. 1-1, 1-3, прил. D. Подписи — как на клавиатуре аппарата (англ.).
const PB7 = {
  o2: {en: '% O2', ru: '% O2', c: 'fio2', what: 'Кислород, 21–100%.'},
  rr: {en: 'RESPIRATORY RATE', ru: 'RESPIRATORY RATE', c: 'rate', what: 'Минимальная частота принудительных вдохов, 1–70 /мин (при вентиляции апноэ — не ниже 6).'},
  vt: {en: 'TIDAL VOLUME', ru: 'TIDAL VOLUME', c: 'vt', what: 'Объём принудительного вдоха VCV, 40–2000 мл, с поправкой на податливость контура и BTPS.'},
  pf: {en: 'PEAK FLOW', ru: 'PEAK FLOW', c: 'flowpat', peakFlow: true, what: 'Пиковый поток вдоха VCV, 3–150 л/мин. Вместе с объёмом задаёт время вдоха.'},
  form: {en: 'VCV flow pattern', ru: 'VCV flow pattern', c: 'flowpat', what: 'Форма потока VCV в меню: SQUARE (постоянный) или RAMP (нисходящий). Относится и к вдохам апноэ.'},
  plat: {en: 'PLATEAU', ru: 'PLATEAU', c: 'pause', what: 'Пауза после объёмного вдоха, 0–2 с.'},
  pi: {en: 'INSPIRATORY PRESSURE', ru: 'INSPIRATORY PRESSURE', c: 'pinsp', ref: 'peep', what: 'Давление вдоха PCV, 5–80 смH2O (только 760).', note: 'Над PEEP. PEEP + INSPIRATORY PRESSURE ≤ 80 и меньше HIGH PRESSURE − 2.'},
  ti: {en: 'TI / I:E RATIO', ru: 'TI / I:E RATIO', c: 'ti', what: 'Время вдоха PCV 0,2–8 с или I:E до 4:1 (что именно задаётся, выбирается в меню; при смене частоты оно остаётся постоянным). Только 760.'},
  rise: {en: 'RISE TIME FACTOR', ru: 'RISE TIME FACTOR', c: 'ramp', what: 'Скорость нарастания давления в PCV и PSV, 5–100 (только 760): 100 — около 100 мс до 95% целевого давления, 5 — самое медленное.'},
  ps: {en: 'SUPPORT PRESSURE', ru: 'SUPPORT PRESSURE', c: 'ps', ref: 'peep', what: 'Поддержка спонтанных вдохов, 0–70 смH2O.', note: 'Над PEEP. Вдох PSV длится не дольше 3,5 с у взрослых и 2,5 с у детей.'},
  esens: {en: 'EXH SENSITIVITY', ru: 'EXH SENSITIVITY', c: 'ets', what: 'Вдох PSV заканчивается при падении потока ниже этого % от пикового, 1–80% (только 760). На 740 вдох заканчивается при 25% пикового потока или 10 л/мин — что меньше.'},
  peep: {en: 'PEEP/CPAP', ru: 'PEEP/CPAP', c: 'peep', what: '0–35 смH2O.'},
  trig: {en: 'TRIGGER SENSITIVITY', ru: 'TRIGGER SENSITIVITY', c: 'trig', what: 'Триггер только по потоку, 1–20 л/мин.'},
  hp: {en: 'HIGH PRESSURE', ru: 'HIGH PRESSURE', c: 'pmax', what: 'Верхняя граница тревоги давления: при её достижении вдох обрывается. В A/C и SIMV — не ниже PEEP + 7.'},
  ta: {en: 'APNEA PARAMS', ru: 'APNEA PARAMS', c: 'backup', what: 'Интервал апноэ 10–60 с и настройки вентиляции апноэ (на 760 — VCV или PCV, на 740 — только VCV).'},
};
const pb7 = keys => keys.map(k => PB7[k]);
const PB7_SRC = 'Puritan Bennett 740/760 Operator\'s Manual (англ.), табл. 1-3, прил. D';
const PB760_MODES = [
  {id: 'ACVCV', en: 'A/C · VCV', ru: 'A/C · VCV', tag: 'VC-CMVs', conf: 'derived', grp: 'A/C',
    how: 'Все вдохи принудительные: объём TIDAL VOLUME с потоком PEAK FLOW, затем PLATEAU. Попытка пациента запускает такой же вдох, без попыток — по частоте.',
    tips: ['Та же логика, что A/C VC на PB 840/980 (в статье — VC-CMVs).', 'HIGH PRESSURE обрывает вдох.'],
    set: pb7(['vt', 'rr', 'pf', 'form', 'plat', 'peep', 'trig', 'o2', 'hp', 'ta']), src: PB7_SRC},
  {id: 'ACPCV', en: 'A/C · PCV', ru: 'A/C · PCV', tag: 'PC-CMVs', conf: 'derived', grp: 'A/C',
    how: 'Все вдохи принудительные: давление PEEP + INSPIRATORY PRESSURE на время TI (или по I:E). Попытка пациента запускает такой же вдох.',
    tips: ['Только 760.', 'INSPIRATORY PRESSURE — над PEEP.'],
    set: pb7(['pi', 'rr', 'ti', 'rise', 'peep', 'trig', 'o2', 'hp', 'ta']), src: PB7_SRC},
  {id: 'SIMVVCV', en: 'SIMV · VCV', ru: 'SIMV · VCV', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
    how: 'Заданное число объёмных вдохов, синхронизированных с попытками пациента; между ними — спонтанные вдохи с поддержкой SUPPORT PRESSURE.',
    tips: ['При SUPPORT PRESSURE = 0 спонтанные вдохи идут без поддержки, класс тот же.'],
    set: pb7(['vt', 'rr', 'pf', 'form', 'plat', 'peep', 'ps', 'rise', 'esens', 'trig', 'o2', 'hp', 'ta']), src: PB7_SRC},
  {id: 'SIMVPCV', en: 'SIMV · PCV', ru: 'SIMV · PCV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
    how: 'Как SIMV · VCV, но принудительные вдохи — давлением PEEP + INSPIRATORY PRESSURE на время TI.',
    tips: ['Только 760. В статье SIMV PC на PB 840 — PC-IMV(1)s,s.'],
    set: pb7(['pi', 'rr', 'ti', 'rise', 'peep', 'ps', 'esens', 'trig', 'o2', 'hp', 'ta']), src: PB7_SRC},
  {id: 'SPONT', en: 'SPONT · PSV', ru: 'SPONT · PSV', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Все вдохи спонтанные: каждая попытка пациента получает поддержку SUPPORT PRESSURE над PEEP. Без попыток — вентиляция апноэ.',
    tips: ['Вентиляция апноэ — защита, класс не меняет. Заканчивается после двух подряд вдохов пациента или по сбросу тревоги.', 'На 740 нет RISE TIME FACTOR и EXH SENSITIVITY.'],
    set: pb7(['ps', 'peep', 'rise', 'esens', 'trig', 'o2', 'hp', 'ta']), src: PB7_SRC},
];

// ===== Newport e360 =====
// Руководство оператора e360 (рус., OPR360U-RU ред. A, 2013) — разд. 4, 7, 8; English OPR360-WW (сверка).
const NE = {
  fio2: {en: 'FIO2', ru: 'FIO2', c: 'fio2', what: '0,21–1,00.'},
  vt: {en: 'Tidal Volume', ru: 'Дыхательный объём', c: 'vt', what: 'Взрослые 100 мл – 3,0 л; дети и младенцы от 20 мл. С поправкой на BTPS. При VTPC и VTPS — целевой объём.'},
  flow: {en: 'Flow', ru: 'Поток', c: 'flowpat', peakFlow: true, what: 'Поток объёмного вдоха: взрослые 1–180, дети и младенцы 1–100 л/мин.', note: 'В VC задаётся либо поток, либо TI — выбор в настройках.'},
  ti: {en: 'TI', ru: 'TI', c: 'ti', what: 'Время вдоха: взрослые 0,10–5,00 с, дети и младенцы 0,10–3,00 с.'},
  rr: {en: 'Resp Rate', ru: 'ЧД', c: 'rate', what: 'Взрослые 1–80 /мин, дети и младенцы 1–150 (модель P — до 120).'},
  ps: {en: 'Pressure Support', ru: 'PS', c: 'ps', ref: 'peep', what: 'Поддержка давлением над ПДКВ/СДППД: взрослые 0–60, дети 0–50 смH2O. ПДКВ + PS ≤ 60.', note: 'При PS = 0 аппарат всё равно поднимает давление на 1,5 смH2O над ПДКВ.'},
  plim: {en: 'Pressure Limit', ru: 'P limit (Предел давления)', c: 'pinsp', ref: 'abs', what: 'В PC — давление вдоха; в VTPC и VTPS — верхняя граница, до которой аппарат может поднять давление. Взрослые 0–80, дети 0–70 смH2O.', note: 'Абсолютное: при P limit ниже ПДКВ аппарат выдаёт сообщение «Предел давления ниже ПДКВ». Движущее давление = P limit − ПДКВ. Проверка: PC, P limit 20 при ПДКВ 0 и 10 — Рпик ≈ 20 в обоих случаях.'},
  peep: {en: 'PEEP/CPAP', ru: 'ПДКВ/СДППД', c: 'peep', what: 'Взрослые 0–45, дети и младенцы 0–30 смH2O.'},
  trig: {en: 'Trigger', ru: 'Триг', c: 'trig', what: 'По давлению 0…−5 смH2O или по потоку (взрослые 0,6–2,0, дети 0,1–2,0 л/мин). Базовый поток на выдохе 3 л/мин, при утечке растёт автоматически.'},
  rise: {en: 'Slope/Rise', ru: 'Спад/Рост', c: 'ramp', what: 'Скорость нарастания давления в PC, PS, VTPC, VTPS и BPRV: 1 (медленно) – 19 (быстро) или Авто. При слишком низком значении давление может не успеть дойти до целевого.'},
  ets: {en: 'Exp Threshold', ru: 'Порог выд.', c: 'ets', what: 'Вдох PS и VTPS заканчивается при падении потока до этого % от пикового, 5–55%, или Авто («Гибкий цикл»: аппарат подбирает порог от вдоха к вдоху).', note: 'Ещё два условия окончания: время вдоха 2,0 с у взрослых (1,2 с у детей) или превышение целевого давления.'},
  pause: {en: 'Pause', ru: 'Пауза', c: 'pause', what: 'Инспираторная пауза для объёмных вдохов: ВЫКЛ или 0,1–2,0 с.'},
  form: {en: 'Flow Wave', ru: 'Форма потока', c: 'flowpat', what: 'Для VC: квадратная (постоянный поток) или нисходящая (поток убывает до 50% начального).'},
  openc: {en: 'Open Exhalation Valve', ru: 'Открытый контур', c: 'openc', what: 'ВКЛ/ВЫКЛ (нет в модели S). При ВКЛ вдохи PC идут с активно управляемым клапаном выдоха — это BPRV: пациент может дышать и выдыхать во время вдоха, давление не уходит выше целевого при кашле.'},
  vtar: {en: 'Volume Target', ru: 'Целевой объём', c: 'vt', what: 'ВКЛ/ВЫКЛ (нет в модели S). При ВКЛ все принудительные вдохи становятся VTPC, а спонтанные — VTPS.'},
  hp: {en: 'High Paw', ru: 'Верх P', c: 'pmax', what: 'Верхняя граница тревоги давления: взрослые 5–120, дети 5–100 смH2O. Её превышение обрывает вдох и переводит на выдох.'},
};
const ne = keys => keys.map(k => NE[k]);
const NE_SRC = 'Руководство оператора e360 (рус.), разд. 4 (табл. 4-1), 7 и 8';
const VTPC_HOW = 'Задаётся целевой объём, вдох подаётся давлением, которое аппарат подбирает от вдоха к вдоху (шаг до 3 смH2O) между ПДКВ + 5 и P limit. Первый вдох — ПДКВ + 5. Вдох заканчивается по TI.';
const E360_MODES = [
  {id: 'ACVC', en: 'A/CMV · Volume Control', ru: 'A/CMV · Управление по объёму', tag: 'VC-CMVs', conf: 'derived', grp: 'A/CMV',
    how: 'Все вдохи принудительные: заданный объём с заданным потоком (или за заданное TI), затем пауза. Попытка пациента запускает такой же вдох, без попыток — по ЧД.',
    tips: ['Превышение «Верх P» обрывает вдох.', 'Запасная вентиляция при апноэ или низком минутном объёме — защита, класс не меняет.'],
    set: ne(['vt', 'flow', 'ti', 'rr', 'peep', 'trig', 'pause', 'form', 'fio2', 'hp']), src: NE_SRC},
  {id: 'ACPC', en: 'A/CMV · Pressure Control', ru: 'A/CMV · Управление по давлению', tag: 'PC-CMVs', conf: 'derived', grp: 'A/CMV',
    how: 'Все вдохи принудительные: давление P limit на время TI. Попытка пациента запускает такой же вдох.',
    tips: ['P limit — абсолютное давление, а PS — над ПДКВ: на одном аппарате два давления отсчитываются по-разному.', 'С «Открытым контуром» это BPRV: пациент может дышать во время вдоха (как PC-AC у Dräger). Класс оставляем PC-CMVs.'],
    set: ne(['plim', 'ti', 'rr', 'peep', 'trig', 'rise', 'openc', 'fio2', 'hp']), src: NE_SRC},
  {id: 'ACVTPC', en: 'A/CMV · VTPC', ru: 'A/CMV · Управление по давлению с целевым объёмом', tag: 'PC-CMVa', conf: 'derived', grp: 'A/CMV',
    how: VTPC_HOW + ' Все вдохи принудительные.',
    tips: ['Аналог PRVC, адаптивная схема (a). Нет в модели S.', 'Если объём не набирается при P limit два вдоха подряд — тревога «Целевой объём не достигнут».'],
    set: ne(['vt', 'plim', 'ti', 'rr', 'peep', 'trig', 'rise', 'vtar', 'fio2', 'hp']), src: NE_SRC},
  {id: 'SIMVVC', en: 'SIMV · Volume Control', ru: 'SIMV · Управление по объёму', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
    how: 'Заданное число объёмных вдохов в минуту, синхронизированных с попытками пациента; остальные попытки — спонтанные вдохи с поддержкой PS.',
    tips: ['ЧД задаёт окно: попытка в начале интервала запускает принудительный вдох, дальше — спонтанный.'],
    set: ne(['vt', 'flow', 'ti', 'rr', 'peep', 'ps', 'trig', 'rise', 'ets', 'pause', 'form', 'fio2', 'hp']), src: NE_SRC},
  {id: 'SIMVPC', en: 'SIMV · Pressure Control', ru: 'SIMV · Управление по давлению', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
    how: 'Заданное число вдохов давлением P limit на время TI; между ними — спонтанные вдохи с поддержкой PS.',
    tips: ['В статье аналог — SIMV PC на PB 840: PC-IMV(1)s,s.', 'С «Открытым контуром» (BPRV-SIMV) класс тот же.'],
    set: ne(['plim', 'ti', 'rr', 'peep', 'ps', 'trig', 'rise', 'ets', 'openc', 'fio2', 'hp']), src: NE_SRC},
  {id: 'SIMVVTPC', en: 'SIMV · VTPC', ru: 'SIMV · Управление по давлению с целевым объёмом', tag: 'PC-IMV(1)a,a', conf: 'derived', grp: 'SIMV',
    how: VTPC_HOW + ' Между принудительными вдохами — спонтанные вдохи VTPS: поддержка тоже подбирается под целевой объём.',
    tips: ['Нет в модели S. Отдельно PS здесь не задаётся — все спонтанные вдохи идут как VTPS.'],
    set: ne(['vt', 'plim', 'ti', 'rr', 'peep', 'trig', 'rise', 'ets', 'vtar', 'fio2', 'hp']), src: NE_SRC},
  {id: 'SPONT', en: 'SPONT · PS', ru: 'SPONT · Поддержка по давлению', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Все вдохи спонтанные: каждая попытка получает давление ПДКВ + PS. Без попыток поддержки нет — защищает только запасная вентиляция по тревоге.',
    tips: ['Запасная вентиляция при апноэ — защита, класс не меняет.'],
    set: ne(['ps', 'peep', 'trig', 'rise', 'ets', 'fio2', 'hp']), src: NE_SRC},
  {id: 'SPONTVTPS', en: 'SPONT · VTPS', ru: 'SPONT · Поддержка по давлению с целевым объёмом', tag: 'PC-CSVa', conf: 'derived', grp: 'Спонтанные',
    how: 'Все вдохи спонтанные, уровень поддержки аппарат подбирает от вдоха к вдоху под целевой объём — между ПДКВ + 5 и P limit. Окончание вдоха — по порогу выдоха, как в PS.',
    tips: ['Аналог Volume Support (VS). Нет в модели S. Включается настройкой «Целевой объём» в режиме SPONT.'],
    set: ne(['vt', 'plim', 'peep', 'trig', 'rise', 'ets', 'vtar', 'fio2', 'hp']), src: NE_SRC},
];

(() => {
  const i = DEVICES.findIndex(d => d.id === 'pb840');
  DEVICES.splice(i + 1, 0,
    {id: 'pb980', name: 'Puritan Bennett 980', vendor: 'Medtronic (Covidien)', kind: 'icu', modes: PB980_MODES, sw: 'Руководство оператора Puritan Bennett 980 (рус.)', note: 'Наследник PB 840 с той же логикой: режим, тип принудительных и тип спонтанных вдохов выбираются отдельно. VC+, VS, TC, PAV+, BiLevel и Leak Sync — опции ПО. NIV — с A/C, SIMV и SPONT; CPAP — только для новорождённых при NIV.'},
    {id: 'pb760', name: 'Puritan Bennett 740 / 760', vendor: 'Medtronic (Covidien)', kind: 'icu', modes: PB760_MODES, sw: '700 Series Ventilator System Operator\'s Manual (англ.)', note: 'Поршневой аппарат. 740 умеет только VCV и простой PSV (без RISE TIME FACTOR и EXH SENSITIVITY); PCV и выбор типа вдохов апноэ — только у 760. Подписи — как на клавиатуре (англ.).'},
    {id: 'e360', name: 'Newport e360', vendor: 'Medtronic (Newport)', kind: 'icu', modes: E360_MODES, sw: 'Руководство оператора e360 (рус., OPR360U-RU ред. A, 2013) + английское для сверки', note: 'Режим (A/CMV, SIMV, SPONT) и тип вдохов выбираются отдельно. VTPC, VTPS, BPRV («Открытый контур») и «Авто» в «Спад/Рост» и «Порог выд.» — нет в модели S. Есть NIV с компенсацией утечки.'});
})();
