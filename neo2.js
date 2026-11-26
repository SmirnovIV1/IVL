// ---------- Неонатальные (дополнение): Medin CNO, Infant Flow SiPAP, SLE 5000/4000, Leoni plus; реанимационный Hamilton C6 ----------
Object.assign(OPTIONS, {
  ttv: {label: 'TTVplus — целевой объём', note: 'PIP подбирается автоматически, чтобы держать заданный объём выдоха при минимальном давлении; потолок — Max PIP. Адаптивная схема (a).'},
});
const PUSH_NOTE = 'Давление здесь задаётся не напрямую, а потоком: генератор у носа превращает поток в давление. Поэтому управляемый параметр — давление (результат), а настройки — потоки.';

// ===== Medin CNO (руководство оператора, Rev 12, 2019, англ.) =====
const MC = {
  flow: {en: 'Flow', ru: 'Поток', c: 'bias', what: 'Базовый поток 4–15 л/мин: генератор Medijet превращает его в CPAP. При закрытых канюлях подбирают поток под нужное давление (около 7 л/мин при старте).', note: 'При изменении потока меняется и давление толчка (поток толчка = Flow + Finsp).'},
  o2: {en: 'FiO2', ru: 'FiO2', c: 'fio2', what: '21–100%; есть O2 Flush — временное повышение на 1 мин.'},
  finsp: {en: 'Finsp', ru: 'Finsp (поток толчка)', c: 'phigh', what: 'Дополнительный поток во время толчка: от 0 до (17,5 − Flow) л/мин. +1 л/мин поднимает давление толчка до 3,5 смH2O.', note: 'Толчок давления (push) по руководству «не вдох, а стимуляция»: вентилирует ли он — зависит от утечки и размера ребёнка.'},
  ti: {en: 'Inspiration', ru: 'Длительность толчка', c: 'ti', what: '0,2–2 с.'},
  tapn: {en: 'Apnoea time', ru: 'Время апноэ', c: 'backup', what: '2–20 с: если колебаний давления от дыхания нет дольше — аппарат даёт толчок.'},
  sens: {en: 'Sensitivity', ru: 'Чувствительность', c: 'trig', what: 'Порог колебаний давления CPAP, которые считаются дыханием. Падение давления ниже нижнего порога — триггер толчка в SNIPPV.', note: 'Выше шума контура (конденсат), но ниже колебаний от дыхания ребёнка.'},
  backup: {en: 'Backup rate', ru: 'Резервная частота', c: 'backup', what: '5–120 /мин (шаг 5): толчки с этой частотой при апноэ, пока не появится дыхание.'},
  rate: {en: 'Backup rate (NIPPV)', ru: 'Частота (NIPPV)', c: 'rate', what: '5–120 /мин: при выключенной чувствительности толчки идут постоянно с этой частотой.'},
  pause: {en: 'Exp-Pause', ru: 'Пауза выдоха', c: 'te', what: 'Время после толчка, в течение которого новый толчок по триггеру невозможен: задаёт максимальную частоту толчков.', note: 'Ставьте меньше времени апноэ.'},
  leak: {en: 'Leak assist', ru: 'Leak assist', c: 'bias', what: 'Только в CPAP: компенсация утечки потоком ±2 л/мин до заданного давления.'},
  hffreq: {en: 'Frequency', ru: 'Частота осцилляций', c: 'hffreq', what: '5–20 Гц.'},
  hfamp: {en: 'Amplitude', ru: 'Уровень амплитуды', c: 'hfamp', what: 'Ступени, а не смH2O: реальный размах у носа зависит от контура, частоты и потока. Измеренная амплитуда видна на экране (среднее за 5 с).', note: 'Больше ступень — ниже минимальное давление колебания; больше поток — выше максимальное.'},
};
const mc = k => k.map(x => MC[x]);
const MC_SRC = 'User manual medinCNO, Rev 12 (2019, англ.), гл. 5';
const MEDIN_MODES = [
  {id: 'CPAP', en: 'CPAP', ru: 'CPAP', tag: 'PC-CSVs[CPAP]', conf: 'manual', grp: 'Неинвазивные', neo: true,
    how: 'Постоянный поток, генератор Medijet создаёт постоянное давление у носа. Толчок — только вручную.',
    tips: ['Контроля апноэ и тревоги апноэ в этом режиме нет.', PUSH_NOTE],
    set: mc(['flow', 'o2', 'leak', 'finsp']), src: MC_SRC},
  {id: 'ApnoeaCPAP', en: 'Apnoea CPAP', ru: 'Apnoea CPAP', tag: 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Неинвазивные', neo: true,
    how: 'CPAP с контролем дыхания по колебаниям давления: если ребёнок не дышит дольше времени апноэ, аппарат даёт толчок давления (стимуляцию); с резервной частотой — серию толчков, пока дыхание не вернётся.',
    tips: ['Толчки только при апноэ — класс как у CPAP (резерв).', 'Толчок не заблокирован на 2 × длительность толчка после предыдущего — новый толчок по апноэ не раньше.', PUSH_NOTE],
    set: mc(['flow', 'o2', 'finsp', 'ti', 'tapn', 'sens', 'backup']), src: MC_SRC},
  {id: 'NIPPV', en: 'NIPPV (Apnoea CPAP, Sensitivity off)', ru: 'NIPPV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Неинвазивные', neo: true, bi: true, noPS: true,
    how: 'Особый случай Apnoea CPAP: чувствительность выключена, резерв включён — толчки давления идут постоянно с заданной частотой, без синхронизации; ребёнок дышит на обоих уровнях.',
    tips: ['Несинхронизированные подъёмы давления с дыханием между ними — PC-IMV(1), как nCPAP-PC у Hamilton.', PUSH_NOTE],
    set: mc(['flow', 'o2', 'finsp', 'ti', 'rate']), src: MC_SRC},
  {id: 'SNIPPV', en: 'SNIPPV', ru: 'SNIPPV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Неинвазивные', neo: true, bi: true, noPS: true,
    how: 'Толчок давления запускается падением давления на вдохе ребёнка (синхронно) и при апноэ. После толчка действует пауза выдоха — вдохи в это время толчка не получают.',
    tips: ['Почему IMV: вдохи во время паузы выдоха остаются без поддержки, а толчок — по времени (длительность задана), то есть принудительный.', 'Максимальная частота толчков задаётся паузой выдоха, минимальная — временем апноэ.', PUSH_NOTE],
    set: mc(['flow', 'o2', 'finsp', 'ti', 'pause', 'tapn', 'sens', 'backup']), src: MC_SRC},
  {id: 'Oscillation', en: 'Oscillation', ru: 'Осцилляции (nHFO)', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3,
    how: 'Неинвазивная ВЧО: аппарат периодически прерывает поток, и давление CPAP у носа колеблется с частотой 5–20 Гц. Ребёнок дышит сам на фоне среднего давления.',
    tips: [HFO_TAG, 'Амплитуда сильно гасится контуром: на низкой частоте она больше. Оценивайте по кривой давления и PCO2.'],
    set: mc(['flow', 'o2', 'hffreq', 'hfamp', 'finsp']), src: MC_SRC},
];

// ===== Vyaire (CareFusion) Infant Flow SiPAP Plus / Comprehensive (инструкция, ред. K, рус.) =====
const IF = {
  low: {en: 'NCPAP/Pres Low', ru: 'Ротаметр NCPAP/Pres Low', c: 'peep', what: 'Поток 0–15 л/мин, создающий CPAP (нижний уровень): например, 8 л/мин ≈ 5 смH2O.'},
  high: {en: 'Pres High', ru: 'Ротаметр Pres High', c: 'phigh', what: 'Дополнительный поток 0–5 л/мин для верхнего уровня давления.'},
  thigh: {en: 'T-High', ru: 'T-High', c: 'thigh', what: 'Время на верхнем уровне 0,1–3,0 с.'},
  rate: {en: 'R', ru: 'ЧДД (R)', c: 'rate', what: 'Частота подъёмов 1–120 /мин.'},
  tapn: {en: 'Tapnea', ru: 'Интервал апноэ', c: 'backup', what: '10–30 с (шаг 5 с).'},
  backup: {en: 'Backup rate', ru: 'Резервная ЧДД', c: 'backup', what: 'Подъёмы давления с этой частотой при апноэ (только BiPhasic tr).'},
  o2: {en: '%O2', ru: '%O2', c: 'fio2', what: '21–100%.'},
};
const ifl = k => k.map(x => IF[x]);
const IF_SRC = 'Инструкция по эксплуатации Infant Flow SiPAP (CareFusion, 675-101-118 ред. K, рус.), гл. 1, 2, 6';
const IFLOW_MODES = [
  {id: 'NCPAP', en: 'NCPAP', ru: 'NCPAP', tag: 'PC-CSVs[CPAP]', conf: 'manual', grp: 'Неинвазивные', neo: true,
    how: 'Назальный CPAP через генератор Infant Flow (или AirLife): давление создаёт поток газа, генератор держит его стабильным при дыхании ребёнка.',
    tips: ['С абдоминальным датчиком дыхания — мониторинг ЧДД и тревога апноэ.', 'Предел давления 11 смH2O: выше — давление сбрасывается.', PUSH_NOTE],
    set: ifl(['low', 'o2']), src: IF_SRC},
  {id: 'BiPhasic', en: 'BiPhasic', ru: 'BiPhasic', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Неинвазивные', neo: true, bi: true, noPS: true,
    how: 'Подъёмы давления до верхнего уровня по времени (T-High и частота R), без синхронизации; ребёнок дышит на обоих уровнях.',
    tips: ['Двухуровневый режим без синхронизации — PC-IMV(1), как DUOPAP у Fabian.', 'Есть в обеих конфигурациях (Plus и Comprehensive).', PUSH_NOTE],
    set: ifl(['low', 'high', 'thigh', 'rate', 'tapn', 'o2']), src: IF_SRC},
  {id: 'BiPhasic tr', en: 'BiPhasic tr', ru: 'BiPhasic tr', tag: 'PC-CMVs', conf: 'derived', grp: 'Неинвазивные', neo: true, noPS: true,
    how: 'Каждый вдох, распознанный абдоминальным датчиком, запускает подъём давления на время T-High. При апноэ — подъёмы с резервной частотой.',
    tips: ['Только в конфигурации Comprehensive.', 'Каждое усилие получает подъём по времени — это принудительные вдохи по триггеру пациента, как A/C: PC-CMVs.', 'Предел давления 15 смH2O.', PUSH_NOTE],
    set: ifl(['low', 'high', 'thigh', 'tapn', 'backup', 'o2']), src: IF_SRC},
];

// ===== SLE 5000 / SLE 4000 (User manual, ПО 5.0, англ.; диапазоны — из сервисного руководства) =====
const SL = {
  pip: {en: 'PIP', ru: 'PIP', c: 'pinsp', ref: 'abs', what: 'Давление вдоха 0–65 смH2O.', note: 'Абсолютное: поддержка в SIMV задаётся в % от (PIP − PEEP).'},
  peep: {en: 'PEEP / CPAP', ru: 'PEEP / CPAP', c: 'peep', what: '0–20 смH2O.'},
  bpm: {en: 'BPM', ru: 'Частота (BPM)', c: 'rate', what: '1–150 /мин; I:E рассчитывается из частоты и Ti. В SIMV частота задаёт временны́е окна синхронизации.'},
  ti: {en: 'Ti', ru: 'Tвд', c: 'ti', what: '0,1–3 с.'},
  backup: {en: 'Backup BPM', ru: 'Резервная частота', c: 'backup', what: '1–150 /мин: вдохи по времени, если нет попыток. При 10 /мин и выше тревога апноэ отключается.'},
  trig: {en: 'Breath trigger', ru: 'Триггер', c: 'trig', what: 'Триггер по потоку 0,2–10 л/мин (по умолчанию 0,6), датчик у тройника; без датчика — по давлению.'},
  term: {en: 'Termination sensitivity', ru: 'Окончание вдоха', c: 'ets', what: '0–50% от пикового потока (в PSV и поддержке SIMV). Есть автокомпенсация утечки до 5 л/мин.', note: 'Если выключить, PSV работает как PTV.'},
  psv: {en: 'PSV level', ru: 'Уровень PSV', c: 'ps', ref: 'peep', what: 'Поддержка спонтанных вдохов в SIMV в % от (PIP − PEEP).'},
  vt: {en: 'Vte (TTVplus)', ru: 'Целевой Vte (TTVplus)', c: 'vt', what: '2–200 мл (нужен датчик потока). PIP подбирается до Max PIP; спонтанные вдохи в расчёт не входят.'},
  maxpip: {en: 'Max PIP', ru: 'Max PIP', c: 'pmax', what: 'Потолок давления для TTVplus.', note: 'Ставьте на 4–5 смH2O выше измеренного PIP: после снятия датчика потока аппарат поднимет давление до Max PIP.'},
  o2: {en: 'FiO2', ru: 'FiO2', c: 'fio2', what: '21–100%.'},
  mean: {en: 'Mean', ru: 'Среднее давление', c: 'map', what: 'MAP до 45 смH2O (ПО 5.0); компенсация MAP при изменении Delta P.'},
  dp: {en: 'Delta P', ru: 'Delta P', c: 'hfamp', what: 'Размах колебания 4–180 смH2O (в HFO+CMV измеряется только в выдохе).'},
  hfr: {en: 'HFO rate', ru: 'Частота ВЧО', c: 'hffreq', what: '3–20 Гц.'},
  hfie: {en: 'HFO I:E', ru: 'I:E ВЧО', c: 'ie', what: '1:1, 1:2 или 1:3 (ПО 5.0).'},
  hfmode: {en: 'Continuous / Expiratory only', ru: 'Колебания всегда / только в выдохе', c: 'hfamp', what: 'В HFO+CMV колебания либо идут постоянно, либо только в фазе выдоха.'},
};
const sl = k => k.map(x => SL[x]);
const SL_SRC = 'User manual SLE5000/SLE4000, ПО 5.0 (англ., 2016), гл. 3; диапазоны — Service manual, разд. 23';
const SL_TTV = 'TTVplus: PIP автоматически подбирается под заданный объём выдоха (не выше Max PIP) — адаптивная схема (a).';
const slTTV = tag => ({opts: ['ttv'], tags: {ttv: tag}});
const SLE_CONV = [
  {id: 'CPAP', en: 'CPAP', ru: 'CPAP', tag: 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Спонтанные', neo: true,
    how: 'Постоянное давление на постоянном потоке (струйная система). При апноэ — резервные вдохи давлением PIP по времени.',
    tips: ['Резервные вдохи класс не меняют; с TTVplus их давление подбирается под объём.', 'Без датчика потока можно выключить тревогу апноэ — тогда пропадают и резервные вдохи.'],
    set: sl(['peep', 'pip', 'ti', 'trig', 'vt', 'maxpip', 'o2']), src: SL_SRC},
  Object.assign({id: 'CMV', en: 'CMV', ru: 'CMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true, noPS: true, noSync: true,
    how: 'Вдохи давлением PIP по времени (частота и Ti), без триггера. ' + TCPL.replace('Постоянный поток', 'Струйная система с постоянным потоком'),
    tips: ['Вдохи по времени без триггера, а между ними ребёнок дышит сам на постоянном потоке — по таксономии это IMV, хотя на экране режим называется CMV.', SL_TTV],
    set: sl(['pip', 'peep', 'bpm', 'ti', 'vt', 'maxpip', 'o2']), src: SL_SRC}, slTTV('PC-IMV(1)a,s')),
  Object.assign({id: 'PTV', en: 'PTV', ru: 'PTV', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Patient Triggered Ventilation: каждая попытка запускает вдох давлением PIP длительностью Ti; при отсутствии попыток — резервная частота. A/C новорождённых.',
    tips: [SL_TTV],
    set: sl(['pip', 'peep', 'ti', 'trig', 'backup', 'vt', 'maxpip', 'o2']), src: SL_SRC}, slTTV('PC-CMVa')),
  Object.assign({id: 'PSV', en: 'PSV', ru: 'PSV', tag: 'PC-IMV(2)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Каждая попытка запускает вдох давлением PIP, который заканчивается по спаду потока (не дольше Max Ti): ребёнок сам определяет частоту и длительность вдоха. Если попыток нет — вдохи по времени с резервной частотой.',
    tips: ['Резервная частота работает постоянно — IMV(2), как PSV у Babylog и Fabian.', 'Отлучение — снижением PIP.', SL_TTV],
    set: sl(['pip', 'peep', 'ti', 'trig', 'term', 'backup', 'vt', 'maxpip', 'o2']), src: SL_SRC}, slTTV('PC-IMV(2)a,a')),
  Object.assign({id: 'SIMV', en: 'SIMV', ru: 'SIMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Частота BPM задаёт временны́е окна: в каждом окне первая попытка запускает синхронизированный вдох (по времени, Ti), если попытки нет — принудительный вдох в конце окна. Остальные вдохи — без поддержки или, с PSV, с поддержкой в % от (PIP − PEEP) и окончанием по потоку.',
    tips: ['Поддержка задаётся процентом от амплитуды принудительного вдоха, а не в смH2O.', 'С TTVplus объём подбирается только для вдохов SIMV; уровень PSV меняется вместе с ними, потому что задан в % от (PIP − PEEP).', SL_TTV],
    set: sl(['pip', 'peep', 'bpm', 'ti', 'trig', 'psv', 'term', 'vt', 'maxpip', 'o2']), src: SL_SRC}, slTTV('PC-IMV(1)a,s')),
];
const SLE_HFO = [
  {id: 'HFO', en: 'HFO Only', ru: 'ВЧО', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3,
    how: 'Непрерывные высокочастотные колебания вокруг среднего давления: струйная система создаёт и положительную, и отрицательную фазу (активный выдох). Взаимодействия с пациентом нет.',
    tips: [HFO_TAG, 'Гарантии объёма в ВЧО нет.'],
    set: sl(['mean', 'dp', 'hfr', 'hfie', 'o2']), src: SL_SRC},
  {id: 'HFO+CMV', en: 'HFO + CMV', ru: 'ВЧО + CMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3,
    how: 'Обычные вдохи CMV по времени (PIP, частота, Ti) и колебания ВЧО — во вдохе и выдохе или только в выдохе.',
    tips: [HFO_TAG, 'На графике — только колебания.'],
    set: sl(['pip', 'peep', 'bpm', 'ti', 'dp', 'hfr', 'hfmode', 'o2']), src: SL_SRC},
];
const SLE5000_MODES = [...SLE_CONV, ...SLE_HFO];
const SLE4000_MODES = SLE_CONV.map(m => Object.assign({}, m));

// ===== Heinen + Löwenstein Leoni plus (руководство по эксплуатации, ред. 2.2.4, рус.) =====
const LE = {
  pinsp: {en: 'P Insp', ru: 'PИнсп', c: 'pinsp', ref: 'abs', what: '5–60 смH2O (nIPPV — до 30): максимальное давление вдоха.', note: 'Абсолютное. С VTG — стартовое давление, далее подбирается до PМакс.'},
  pps: {en: 'P Support', ru: 'PПоддерж', c: 'ps', ref: 'abs', what: 'Выкл. или 6–60 смH2O — поддержка вдохов между вдохами SIMV.', note: 'Абсолютное: между ПДКВ и PИнсп.'},
  peep: {en: 'PEEP', ru: 'ПДКВ', c: 'peep', what: '0–30 смH2O (nIPPV — до 15).'},
  iflow: {en: 'Flow Insp', ru: 'ПотокИнсп', c: 'bias', what: '1–32 л/мин: определяет подъём кривой давления.'},
  eflow: {en: 'Flow Exp', ru: 'ПотокЭксп', c: 'bias', what: 'Постоянный поток выдоха 2–10 л/мин (в PSV-режимах 1–20): вымывает CO2 и держит ПДКВ.'},
  rate: {en: 'Rate', ru: 'Част', c: 'rate', what: '6–200 /мин в IPPV/IMV и nIPPV, 2–100 /мин в S-IMV и PSV-SIMV.'},
  ratebk: {en: 'Rate Backup', ru: 'ЧастРезерв', c: 'backup', what: '2–100 /мин — гарантированная частота в S-IPPV и PSV-SIPPV.'},
  ti: {en: 'T Insp', ru: 'TИнсп', c: 'ti', what: '0,1–2 с.'},
  timax: {en: 'T Insp max', ru: 'TИнсп макс', c: 'ti', what: '0,1–2 с — предел длительности вдоха с окончанием по потоку (25% от пикового).'},
  tibk: {en: 'TI Backup', ru: 'TI Резерв', c: 'ti', what: '0,1–2 с — длительность резервного вдоха.'},
  trig: {en: 'Trigger / Trig Vol', ru: 'Триггер / ТригОбъ', c: 'trig', what: 'По потоку 0,1–1 л/мин или по объёму 5–30% от VTi.'},
  vtg: {en: 'VTG', ru: 'VTG', c: 'vt', what: 'Гарантия объёма выдоха: выкл. или 1–200 мл. Аппарат подбирает давление до PМакс (в ВЧО — амплитуду до ВЧ Аммакс).'},
  vtlim: {en: 'VT Limit', ru: 'VT Предел', c: 'vt', what: 'Выкл. или 1–200 мл: при достижении объёма вдох прерывается.'},
  pmax: {en: 'P Max', ru: 'PМакс', c: 'pmax', what: 'Потолок давления для VTG.'},
  o2: {en: 'FiO2', ru: 'FiO2', c: 'fio2', what: '21–100%.'},
  cpap: {en: 'CPAP', ru: 'CPAP', c: 'peep', what: '1–20 смH2O (nCPAP — 1–15).'},
  flow: {en: 'Flow / Flow CPAP', ru: 'Поток / ПотокCPAP', c: 'bias', what: 'Минимальный поток 2–16 л/мин.'},
  tapn: {en: 'T Apnea', ru: 'TАпноэ', c: 'backup', what: '6–20 с; затем — гарантированные вдохи (выкл. или 1–5) с давлением PИнсп.', note: 'Класс режима не меняет.'},
  pmean: {en: 'P Mean', ru: 'PСредн', c: 'map', what: '0–40 смH2O; при переходе в ВЧО = Pсредн обычной ИВЛ + 2.'},
  hfamp: {en: 'HF Ampl', ru: 'ВЧ Ампл', c: 'hfamp', what: '5–100 смH2O от пика до пика; с VTG — потолок ВЧ Аммакс.'},
  hffreq: {en: 'HF Freq', ru: 'ВЧ Част', c: 'hffreq', what: '5–20 Гц.'},
  hfie: {en: 'I:E', ru: 'I:E', c: 'ie', what: '50:50, 40:60, 33:66 или 25:75.'},
  rec: {en: 'Rec', ru: 'Восстановление (ЧастRec, TRec, PRec)', c: 'sigh', what: 'Периодические раздувающие вдохи в ВЧО: давление PRec 1–60 смH2O, длительность 0,1–5 с.', note: 'Класс режима не меняет.'},
};
const le = k => k.map(x => LE[x]);
const LE_SRC = 'Руководство по эксплуатации Leoni plus, ред. 2.2.4 (рус.), гл. 3 и 8';
const LE_VG = 'VTG — гарантия объёма выдоха: давление подбирается до PМакс — адаптивная схема (a). VT Предел только обрывает вдох по объёму и класс не меняет.';
const leVG = tag => ({opts: ['vgd', 'vlim'], tags: {vgd: tag}});
const LEONI_MODES = [
  {id: 'IPPV/IMV', en: 'IPPV/IMV', ru: 'IPPV/IMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true, noPS: true, noSync: true, opts: ['vlim'],
    how: 'Вдохи по времени без учёта дыхания ребёнка. Если выдох длиннее 1,5 с, аппарат называет режим IMV: между вдохами ребёнок дышит сам на постоянном потоке. ' + TCPL,
    tips: ['Классифицирован так же, как IPPV/IMV у Babylog 8000 plus.', 'VT Предел обрывает вдох при наборе объёма.'],
    set: le(['pinsp', 'peep', 'rate', 'ti', 'iflow', 'eflow', 'vtlim', 'o2']), src: LE_SRC},
  Object.assign({id: 'S-IPPV', en: 'S-IPPV', ru: 'S-IPPV', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Каждая попытка запускает вдох с заданными PИнсп и TИнсп; если ребёнок не дышит — вдохи с резервной частотой. A/C новорождённых.',
    tips: [LE_VG],
    set: le(['pinsp', 'peep', 'ti', 'ratebk', 'trig', 'iflow', 'eflow', 'vtg', 'pmax', 'o2']), src: LE_SRC}, leVG('PC-CMVa')),
  Object.assign({id: 'S-IMV', en: 'S-IMV', ru: 'S-IMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'В каждом интервале (по частоте) одна попытка запускает принудительный вдох, остальные — без поддержки или, с PПоддерж, с поддержкой и окончанием по потоку (25% от пикового).',
    tips: ['PПоддерж — абсолютное, между ПДКВ и PИнсп.', LE_VG],
    set: le(['pinsp', 'pps', 'peep', 'rate', 'ti', 'trig', 'iflow', 'eflow', 'vtg', 'pmax', 'o2']), src: LE_SRC}, leVG('PC-IMV(1)a,s')),
  Object.assign({id: 'PSV-SIPPV', en: 'PSV-SIPPV', ru: 'PSV-SIPPV', tag: 'PC-IMV(2)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Каждая попытка поддерживается давлением PИнсп с окончанием по потоку (25% от пикового, не дольше TИнсп макс). Если ребёнок не дышит дольше интервала — резервный вдох по времени.',
    tips: ['Резервная частота работает постоянно — IMV(2), как PSV у Babylog.', LE_VG],
    set: le(['pinsp', 'peep', 'timax', 'ratebk', 'tibk', 'trig', 'iflow', 'eflow', 'vtg', 'pmax', 'o2']), src: LE_SRC}, leVG('PC-IMV(2)a,a')),
  Object.assign({id: 'PSV-SIMV', en: 'PSV-SIMV', ru: 'PSV-SIMV', tag: 'PC-IMV(2)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Как PSV-SIPPV, но поддерживается только заданное частотой число вдохов в минуту; остальные — без поддержки. Если в интервале нет попытки — резервный вдох по времени.',
    tips: ['Поддержанные вдохи заканчиваются по потоку (спонтанные), принудительные бывают только при отсутствии попыток — IMV(2).', LE_VG],
    set: le(['pinsp', 'peep', 'rate', 'timax', 'tibk', 'trig', 'iflow', 'eflow', 'vtg', 'pmax', 'o2']), src: LE_SRC}, leVG('PC-IMV(2)a,a')),
  {id: 'CPAP', en: 'CPAP', ru: 'CPAP', tag: 'PC-CSVs[CPAP]', conf: 'manual', grp: 'Спонтанные', neo: true,
    how: 'Спонтанное дыхание при постоянном давлении; при апноэ — гарантированные вдохи с давлением PИнсп (если включены).',
    tips: ['Гарантированные вдохи — резерв, класс не меняют.'],
    set: le(['cpap', 'flow', 'tapn', 'pinsp', 'o2']), src: LE_SRC},
  {id: 'nCPAP', en: 'nCPAP', ru: 'nCPAP', tag: 'PC-CSVs[CPAP]', conf: 'manual', grp: 'Неинвазивные', neo: true,
    how: 'Назальный CPAP без интубации; ручной вдох — кнопкой с давлением Pруч.',
    tips: ['Резервной вентиляции нет.'],
    set: le(['cpap', 'flow', 'o2']), src: LE_SRC},
  {id: 'nIPPV', en: 'nIPPV', ru: 'nIPPV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Неинвазивные', neo: true, bi: true, noPS: true,
    how: 'Назальные вдохи по времени без учёта дыхания через генератор Neojet, на котором ребёнок дышит на обоих уровнях. Датчик потока отключается; с «Автоматическим потоком» аппарат держит давление при утечке.',
    tips: ['Несинхронизированный двухуровневый режим — PC-IMV(1).'],
    set: le(['pinsp', 'peep', 'rate', 'ti', 'iflow', 'eflow', 'o2']), src: LE_SRC},
  {id: 'HFO', en: 'HFO', ru: 'ВЧО', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3, opts: ['vgh'], tags: {vgh: 'PC-IMV(1)a,s'},
    how: 'Высокочастотные колебания вокруг PСредн; ребёнок может дышать сам, аппарат эту работу не выполняет. С VTG аппарат подбирает амплитуду под объём (до ВЧ Аммакс).',
    tips: [HFO_TAG, 'При активном дыхании подбор амплитуды может нарушаться.'],
    set: le(['pmean', 'hfamp', 'hffreq', 'hfie', 'vtg', 'rec', 'o2']), src: LE_SRC},
];

// ===== Hamilton C6 (Operator's manual SW 1.2.x, англ.; краткое руководство, рус.) =====
const C6_MODES = ['(S)CMV', 'APVcmv', 'SIMV', 'APVsimv', 'PCV+', 'PSIMV+', 'SPONT', 'DuoPAP', 'APRV', 'ASV', 'INTELLiVENT', 'NIV', 'NIV-ST', 'nCPAP-PS', 'HiFlowO2']
  .map(id => hamMode(id, HAM_SET, {opts: (HM(id).opts || []).filter(o => o === 'trc' || o === 'psync'), src: "Operator's manual HAMILTON-C6, SW 1.2.x (англ.), гл. 7; подписи — по краткому руководству (рус.)"}));
C6_MODES.find(m => m.id === 'ASV').tips = ['По умолчанию ASV 1.1 (можно выбрать прежний вариант).', ...(HM('ASV').tips || []).slice(0, 1)];
C6_MODES.find(m => m.id === 'INTELLiVENT').tips = ['Опция.', 'Автоматика зависит от датчиков CO2 и SpO2: при плохом сигнале нужен контроль врача.'];
C6_MODES.find(m => m.id === 'nCPAP-PS').tips = ['Для группы «Новорождённые».', ...(HM('nCPAP-PS').tips || []).slice(1)];

(() => {
  const j = DEVICES.findIndex(d => d.id === 'g5');
  DEVICES.splice(j, 0, {id: 'c6', name: 'Hamilton C6', vendor: 'Hamilton Medical', kind: 'icu', modes: C6_MODES, sw: "Operator's manual HAMILTON-C6, SW 1.2.x (англ., 624945/04)", note: 'Флагманский реанимационный аппарат на турбине для всех групп, включая новорождённых. Старые названия режимов (PCV+, PSIMV+). PSync, TRC, IntelliSync+, INTELLiVENT-ASV, HiFlowO2 — опции. Подписи настроек — как у C3.'});
  const i = DEVICES.findIndex(d => d.id === 'fabiantherapy');
  DEVICES.splice(i + 1, 0,
    {id: 'leoniplus', name: 'Heinen + Löwenstein Leoni plus', vendor: 'Heinen + Löwenstein', kind: 'neo', modes: LEONI_MODES, sw: 'Руководство по эксплуатации Leoni plus, ред. 2.2.4 (рус.)', note: 'Неонатальный и педиатрический аппарат с постоянным потоком и ВЧО. Гарантия объёма (VTG) — в синхронизированных режимах и в ВЧО. Триггер — по потоку или по объёму.'},
    {id: 'sle5000', name: 'SLE 5000', vendor: 'SLE', kind: 'neo', modes: SLE5000_MODES, sw: 'User manual SLE5000/SLE4000, ПО 5.0 (англ.)', note: 'Струйная (jet) система с активным выдохом: ВЧО до 180 смH2O размаха. TTVplus — целевой объём во всех обычных режимах. Руководство — для моделей G–N и обновлённых до ПО 5.0 моделей A–F.'},
    {id: 'sle4000', name: 'SLE 4000', vendor: 'SLE', kind: 'neo', modes: SLE4000_MODES, sw: 'User manual SLE5000/SLE4000, ПО 5.0 (англ.)', note: 'Как SLE 5000, но без ВЧО.'},
    {id: 'medincno', name: 'Medin CNO', vendor: 'Medin', kind: 'neo', modes: MEDIN_MODES, sw: 'User manual medinCNO, Rev 12 (2019, англ.)', note: 'Драйвер назального CPAP для генератора Medijet: только неинвазивная поддержка. Толчки давления (push) — при апноэ, синхронно с вдохом или по частоте; есть неинвазивная ВЧО.'},
    {id: 'infantflow', name: 'Vyaire Infant Flow SiPAP', vendor: 'Vyaire (CareFusion)', kind: 'neo', modes: IFLOW_MODES, sw: 'Инструкция по эксплуатации Infant Flow SiPAP, ред. K (рус.)', note: 'Plus — NCPAP и BiPhasic; Comprehensive — ещё BiPhasic tr с триггером от абдоминального датчика и резервной частотой. Давления задаются потоками ротаметров.'});
})();
