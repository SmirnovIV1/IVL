// ---------- Maquet (Getinge): Servo-i, Servo-U / Servo-n, Servo-air, Flow-i, Flow-c; GE Aestiva; VersaMed iVent 201 ----------
Object.assign(OPTIONS, {
  automode: {label: 'Автомод (Automode)', note: 'Пока пациент запускает вдохи, аппарат даёт поддерживаемые вдохи (PS или VS); если попыток нет дольше заданного времени — возвращается к управляемым. Спонтанные вдохи подавляют принудительные — IMV(2), как Automode Servo в статье.', excl: ['flowad']},
  flowad: {label: 'Адаптация потока (Flow adaptation)', note: 'Если пациент тянет сильнее, чем задан поток, при падении давления > 3 смH2O аппарат переходит на поддержку давлением в этом же вдохе — IMV(4) с двойной схемой. В статье Servo U «Volume Control + Flow adaptation» — VC-IMV(4)d,d.', excl: ['automode']},
  aflow: {label: 'Adaptive Flow / Adaptive I-Time', note: 'Аппарат сам подбирает пиковый поток и время вдоха за 8–10 вдохов, чтобы держать I:E около 1:2 и не отставать от потока пациента — адаптивная схема (a). Выключается ручной установкой потока.'},
});

// ===== Servo (общий словарь; англ. подписи — Servo-i User's manual V3.0, рус. — руководство Servo-U/Servo-n) =====
const SVO = {
  o2: {en: 'O2 conc.', ru: 'Концентрация O2', c: 'fio2', what: '21–100%.'},
  peep: {en: 'PEEP', ru: 'ПДКВ', c: 'peep', what: '0–50 смH2O (при NIV 2–20).'},
  rr: {en: 'RR', ru: 'Частота дыхания', c: 'rate', what: 'Взрослые 4–100, младенцы 4–150 /мин.'},
  tv: {en: 'TV / MV', ru: 'Дыхательный объём / минутный объём', c: 'vt', what: 'Задаётся дыхательный или минутный объём — выбор в конфигурации (MV у взрослых 0,5–60 л/мин). В PRVC и VS — целевой.'},
  ie: {en: 'I:E / Ti', ru: 'I:E или время вдоха', c: 'ie', what: 'I:E от 1:10 до 4:1 или время вдоха — выбор в конфигурации.'},
  pt: {en: 'Pause time', ru: 'Время паузы', c: 'pause', what: 'Пауза в конце объёмного вдоха (% цикла или с).'},
  irt: {en: 'Insp. rise time', ru: 'Время нарастания вдоха', c: 'ramp', what: 'В управляемых режимах 0–20% цикла, в PS, VS и NIV — 0–0,4 с у взрослых.'},
  pc: {en: 'PC above PEEP', ru: 'PC выше ПДКВ', c: 'pinsp', ref: 'peep', what: 'Давление вдоха над ПДКВ, взрослые 0–(120 − ПДКВ) смH2O.', note: 'Над ПДКВ — так и подписано на экране.'},
  ps: {en: 'PS above PEEP', ru: 'PS выше ПДКВ', c: 'ps', ref: 'peep', what: 'Поддержка над ПДКВ, взрослые 0–(120 − ПДКВ) смH2O.'},
  trig: {en: 'Trigg. flow / Trigg. pressure', ru: 'Триггер', c: 'trig', what: 'По потоку — шкала чувствительности относительно базового потока, или по давлению от −20 до 0 смH2O.'},
  ico: {en: 'Insp. cycle-off', ru: 'Конец вдоха (%)', c: 'ets', what: 'Поддерживаемый вдох заканчивается при падении потока до 1–70% от пикового (при NIV 10–70%).'},
  simvr: {en: 'SIMV rate', ru: 'Частота SIMV', c: 'rate', what: 'Число принудительных вдохов в минуту в SIMV.'},
  bct: {en: 'Breath cycle time', ru: 'Время дыхательного цикла', c: 'ti', what: 'Длительность принудительного вдоха SIMV вместе с его выдохом (1–15 с у взрослых); оставшаяся часть цикла SIMV — спонтанное дыхание.'},
  phigh: {en: 'P high', ru: 'Рвыс.', c: 'phigh', ref: 'abs', what: 'Верхний уровень в Bi-Vent/APRV: от ПДКВ + 1 до 50 смH2O.'},
  thigh: {en: 'T high', ru: 'Твыс.', c: 'thigh', what: 'Время на верхнем уровне.'},
  tpeep: {en: 'T PEEP', ru: 'ТПДКВ', c: 'tlow', what: 'Время на нижнем уровне.'},
  pshigh: {en: 'PS above P high', ru: 'PS выше Рвыс.', c: 'ps', ref: 'abs', what: 'Поддержка спонтанных вдохов на верхнем уровне — отсчитывается от Рвыс.', note: 'Отдельная настройка: в отличие от большинства аппаратов, Servo поддерживает вдохи и на верхнем уровне.'},
  upl: {en: 'Upper pressure limit', ru: 'Верхний предел давления', c: 'pmax', what: 'Граница тревоги давления: при её достижении вдох прекращается. В PRVC и VS давление подбирается не выше этой границы − 5 смH2O.'},
  backup: {en: 'Backup ventilation', ru: 'Резервная вентиляция', c: 'backup', what: 'При апноэ в PS, VS и NAVA — вдохи по давлению (резервное давление над ПДКВ, резервное Ti).', note: 'Класс режима не меняет.'},
  at: {en: 'Automode trigger timeout', ru: 'Время ожидания триггера (Автомод)', c: 'backup', what: 'Если пациент не запускает вдох дольше этого времени (взрослые 7–12 с, младенцы 3–7 с), аппарат возвращается к управляемым вдохам.'},
  nava: {en: 'NAVA level', ru: 'Уровень NAVA', c: 'pav', what: 'Давление поддержки = уровень NAVA × (Edi − Edi min), смH2O/мкВ: чем сильнее сигнал диафрагмы, тем больше поддержка.'},
  edi: {en: 'Edi trigger', ru: 'Триггер Edi', c: 'trig', what: 'Порог роста электрической активности диафрагмы (мкВ) для начала вдоха. Работает вместе с пневматическим триггером — что сработает раньше.'},
  cpap: {en: 'CPAP', ru: 'CPAP', c: 'peep', what: 'Уровень назального CPAP, 2–20 смH2O.'},
};
const svo = k => k.map(x => SVO[x]);
const SVO_SRC = {i: 'Servo-i User\'s manual V3.0 (англ.), гл. 6', u: 'Руководство пользователя Servo-U / Servo-n (рус.), гл. 6', air: 'Руководство по эксплуатации Servo-air (рус.), гл. 5'};
function servoModes(v) {
  const src = SVO_SRC[v], fa = v !== 'i';
  const M = [
    {id: 'PC', en: 'Pressure Control (PC)', ru: 'Управление по давлению (PC)', tag: 'PC-CMVs', conf: 'derived', grp: 'Управляемые', opts: ['automode'], tags: {automode: 'PC-IMV(2)s,s'},
      how: 'Постоянное давление PC над ПДКВ на время вдоха с заданной частотой, поток убывающий. Пациент может запускать дополнительные вдохи.',
      tips: ['Если пациент выдыхает во вдохе и давление поднимается на 3 смH2O выше заданного, открывается клапан выдоха; при верхнем пределе давления (кашель) — переход на выдох.', 'С Автомодом: PC ↔ PS.'],
      set: svo(['pc', 'rr', 'ie', 'irt', 'peep', 'trig', 'o2', 'upl', 'at']), src},
    {id: 'VC', en: 'Volume Control (VC)', ru: 'Управление по объёму (VC)', tag: 'VC-CMVs', conf: 'article', grp: 'Управляемые', opts: fa ? ['automode', 'flowad'] : ['automode'], tags: Object.assign({automode: 'VC-IMV(2)s,a'}, fa ? {flowad: 'VC-IMV(4)d,d'} : {}),
      how: 'Заданный объём (или минутный объём) постоянным потоком за время вдоха, затем пауза. Пациент может запускать дополнительные вдохи.',
      tips: ['В статье Servo U Volume Control — VC-CMVs.', fa ? 'В руководстве описана адаптация потока: при падении давления > 3 смH2O аппарат переходит на поддержку давлением — включите опцию, чтобы увидеть VC-IMV(4)d,d.' : 'В руководстве V3.0 адаптация потока не описана.', 'С Автомодом: VC ↔ VS. Не для новорождённых.'],
      set: svo(['tv', 'rr', 'ie', 'pt', 'irt', 'peep', 'trig', 'o2', 'upl', 'at']), src},
    {id: 'PRVC', en: 'PRVC', ru: 'PRVC', tag: 'PC-CMVa', conf: 'article', grp: 'Управляемые', opts: ['automode'], tags: {automode: 'PC-IMV(2)a,a'},
      how: 'Первый вдох — пробный объёмный; дальше вдохи давлением, которое подбирается под заданный объём с шагом до 3 смH2O, но не выше верхнего предела − 5.',
      tips: ['В статье PRVC Servo U — пример PC-CMVa: несмотря на название, это управление по давлению.', 'С Автомодом: PRVC ↔ VS — обе стороны адаптивные.'],
      set: svo(['tv', 'rr', 'ie', 'irt', 'peep', 'trig', 'o2', 'upl', 'at']), src},
    {id: 'SIMVVC', en: 'SIMV (VC) + PS', ru: 'SIMV (VC) + PS', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
      how: 'Цикл SIMV = 60 / Частота SIMV. Первый триггированный вдох в цикле — принудительный объёмный (если попытки нет за 90% времени цикла вдоха — по времени); остальное время — спонтанные вдохи с PS.',
      tips: ['Время дыхательного цикла задаёт длину принудительного вдоха вместе с его выдохом.'],
      set: svo(['tv', 'simvr', 'bct', 'ie', 'pt', 'irt', 'peep', 'ps', 'ico', 'trig', 'o2', 'upl']), src},
    {id: 'SIMVPC', en: 'SIMV (PC) + PS', ru: 'SIMV (PC) + PS', tag: 'PC-IMV(1)s,s', conf: 'article', grp: 'SIMV',
      how: 'Как SIMV (VC), но принудительные вдохи — давлением PC над ПДКВ.',
      tips: ['В статье SIMV [Pressure Control] Maquet Servo U — пример PC-IMV(1)s,s.'],
      set: svo(['pc', 'simvr', 'bct', 'ie', 'irt', 'peep', 'ps', 'ico', 'trig', 'o2', 'upl']), src},
    {id: 'SIMVPRVC', en: 'SIMV (PRVC) + PS', ru: 'SIMV (PRVC) + PS', tag: 'PC-IMV(1)a,s', conf: 'derived', grp: 'SIMV',
      how: 'Как SIMV (VC), но принудительные вдохи — PRVC: давление подбирается под объём.',
      tips: ['Принудительные вдохи адаптивные, спонтанные — с постоянной поддержкой.'],
      set: svo(['tv', 'simvr', 'bct', 'ie', 'irt', 'peep', 'ps', 'ico', 'trig', 'o2', 'upl']), src},
    {id: 'BiVent', en: 'Bi-Vent / APRV', ru: 'Bi-Vent / APRV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Двухуровневые', bi: true, psHigh: 5,
      how: 'Два уровня давления — ПДКВ и Рвыс. — переключаются по времени (Твыс., ТПДКВ); пациент дышит на обоих, и на обоих вдохи можно поддерживать: PS выше ПДКВ и отдельно PS выше Рвыс. APRV — тот же режим с длинным Твыс. и коротким сбросом.',
      tips: ['Особенность Servo: поддержка на верхнем уровне задаётся отдельно (PS выше Рвыс.). На кривой показана поддержка 5 смH2O.', 'Тревога апноэ и резервная вентиляция в этом режиме недоступны — настройте тревоги MV.'],
      set: svo(['phigh', 'peep', 'thigh', 'tpeep', 'pshigh', 'ps', 'ico', 'irt', 'trig', 'o2', 'upl']), src},
    {id: 'PSCPAP', en: 'Pressure Support / CPAP', ru: 'Поддержка давлением (PS) / CPAP', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
      how: 'Каждая попытка пациента получает поддержку PS над ПДКВ; вдох заканчивается по «Конец вдоха». При PS = 0 — CPAP. При апноэ — резервная вентиляция.',
      tips: ['Резервная вентиляция — защита, класс не меняет.'],
      set: svo(['ps', 'peep', 'irt', 'ico', 'trig', 'o2', 'upl', 'backup']), src},
    {id: 'VS', en: 'Volume Support (VS)', ru: 'Поддержка объёмом (VS)', tag: 'PC-CSVa', conf: 'derived', grp: 'Спонтанные',
      how: 'Каждая попытка поддерживается давлением, которое аппарат подбирает от вдоха к вдоху под целевой объём; конец вдоха — по «Конец вдоха».',
      tips: ['Адаптивная схема (a). Давление не выше верхнего предела − 5 смH2O.'],
      set: svo(['tv', 'peep', 'irt', 'ico', 'trig', 'o2', 'upl', 'backup']), src},
  ];
  if (v === 'u') M.push(
    {id: 'NAVA', en: 'NAVA', ru: 'NAVA', tag: 'PC-CSVr[Edi]', conf: 'derived', grp: 'NAVA',
      how: 'Вдох запускается, ведётся и заканчивается по электрической активности диафрагмы (Edi) с пищеводного катетера: давление в каждый момент пропорционально Edi × уровень NAVA. Конец вдоха — при падении Edi до 70% от пика.',
      tips: ['Серво-схема (r): давление следует за сигналом пациента, как PAV — только сигнал не механический, а нервный. Обозначение [Edi] — по аналогии с [Pmus] у PAV в статье.', 'Нужен Edi-катетер; при потере сигнала — пневматический триггер и резервная вентиляция.'],
      set: svo(['nava', 'edi', 'peep', 'trig', 'o2', 'upl', 'backup']), src},
    {id: 'NIVNAVA', en: 'NIV NAVA', ru: 'НИВ NAVA', tag: 'PC-CSVr[Edi]', conf: 'derived', grp: 'NAVA',
      how: 'NAVA через маску или назальные канюли: синхронизация по Edi не зависит от утечки.',
      tips: ['Особенно полезна у новорождённых и при большой утечке.'],
      set: svo(['nava', 'edi', 'peep', 'o2', 'backup']), src});
  M.push(
    {id: 'NIVPC', en: 'NIV PC', ru: 'НИВ PC', tag: 'PC-CMVs', conf: 'derived', grp: 'Неинвазивные',
      how: 'Управление по давлению через маску с компенсацией утечки; пациент может запускать вдохи.',
      tips: ['Триггер и окончание вдоха при NIV настраиваются ограниченно — аппарат компенсирует утечку сам.'],
      set: svo(['pc', 'rr', 'ie', 'irt', 'peep', 'o2']), src},
    {id: 'NIVPS', en: 'NIV PS', ru: 'НИВ PS', tag: 'PC-CSVs', conf: 'derived', grp: 'Неинвазивные',
      how: 'Поддержка давлением через маску; при апноэ — резервные вдохи.',
      tips: ['Резервная частота при NIV — защита, класс не меняет.'],
      set: svo(['ps', 'peep', 'irt', 'ico', 'o2', 'backup']), src});
  if (v !== 'air') M.push(
    {id: 'nCPAP', en: 'Nasal CPAP', ru: 'Назальный CPAP', tag: 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Неинвазивные', neo: true,
      how: 'Для младенцев: постоянное давление через назальные канюли, без поддержки вдохов и без резервной вентиляции.',
      tips: ['Нужен независимый от аппарата мониторинг; тревогу апноэ можно выключить.'],
      set: svo(['cpap', 'o2']), src});
  return M;
}
const SERVOI_MODES = servoModes('i'), SERVOU_MODES = servoModes('u'), SERVOAIR_MODES = servoModes('air');

// ===== Flow-i (ПО 4.2) / Flow-c (ПО 4.11), англ. =====
const FLW = Object.assign({}, SVO, {
  pt: {en: 'Pause time', ru: 'Pause time', c: 'pause', what: 'Пауза 0–30% цикла (заводское 10%).'},
  bkrr: {en: 'Backup RR', ru: 'Backup RR', c: 'backup', what: 'В Pressure Support: если вдоха нет в пределах резервной частоты, аппарат даёт вдох PC выше PEEP (не ниже 5 смH2O) и тревогу «Backup ventilation». Можно выключить.'},
  upl: {en: 'Upper pressure limit', ru: 'Upper pressure limit', c: 'pmax', what: 'Граница тревоги давления: при её превышении вдох прекращается. В PRVC давление подбирается не выше этой границы − 5 смH2O.'},
});
['o2', 'peep', 'rr', 'tv', 'ie', 'irt', 'pc', 'ps', 'trig', 'ico', 'simvr', 'bct'].forEach(k => { FLW[k] = Object.assign({}, SVO[k], {ru: SVO[k].en}); });
const flw = k => k.map(x => FLW[x]);
const flowModes = (src, opt) => [
  {id: 'Manual', en: 'Manual', ru: 'Manual', tag: null, conf: 'manual', grp: 'Ручная',
    how: 'Ручная вентиляция мешком; давление ограничивает клапан APL.',
    tips: ['Не режим ИВЛ, в таксономии не классифицируется.'],
    set: [{en: 'APL', ru: 'APL', c: 'pmax', what: 'Клапан ограничения давления при ручной вентиляции.'}], src},
  {id: 'VC', en: 'Volume Control (VC)', ru: 'Volume Control (VC)', tag: 'VC-CMVs', conf: 'derived', grp: 'Управляемые',
    how: 'Заданный дыхательный (или минутный) объём постоянным потоком за время вдоха, затем пауза. Пациент может запускать дополнительные вдохи; на выдох всегда остаётся не меньше 20% цикла.',
    tips: ['Верхний предел давления обрывает вдох. Не для новорождённых (VT от 20 мл).'],
    set: flw(['tv', 'rr', 'ie', 'pt', 'irt', 'peep', 'trig', 'o2', 'upl']), src},
  {id: 'PC', en: 'Pressure Control (PC)', ru: 'Pressure Control (PC)', tag: 'PC-CMVs', conf: 'derived', grp: 'Управляемые',
    how: 'Постоянное давление PC над PEEP на время вдоха, поток убывающий. Пациент может запускать дополнительные вдохи; попытка выдоха (+3 смH2O) открывает клапан.',
    tips: [opt, 'Вдох обрывается также при объёме вдвое больше верхней тревоги VT.'].filter(Boolean),
    set: flw(['pc', 'rr', 'ie', 'irt', 'peep', 'trig', 'o2', 'upl']), src},
  {id: 'PRVC', en: 'PRVC', ru: 'PRVC', tag: 'PC-CMVa', conf: 'derived', grp: 'Управляемые',
    how: 'Первый вдох — пробный объёмный с паузой 10%; его давление плато — стартовое. Дальше давление подбирается под объём с шагом до 3 смH2O, не выше верхнего предела − 5. Вдох обрывается при объёме больше 130% заданного.',
    tips: [opt, 'Как PRVC у Servo — в статье PC-CMVa.', 'Не рекомендован при утечке в контуре.'].filter(Boolean),
    set: flw(['tv', 'rr', 'ie', 'irt', 'peep', 'trig', 'o2', 'upl']), src},
  {id: 'SIMVPC', en: 'SIMV (PC) + PS', ru: 'SIMV (PC) + PS', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
    how: 'Цикл SIMV = 60 / SIMV rate; первый триггированный вдох в цикле — принудительный PC (без попытки — по времени после 90% цикла вдоха), остальное — спонтанные вдохи с PS.',
    tips: [opt, 'Как SIMV (PC) у Servo — PC-IMV(1)s,s.'].filter(Boolean),
    set: flw(['pc', 'simvr', 'bct', 'ie', 'irt', 'peep', 'ps', 'ico', 'trig', 'o2', 'upl']), src},
  {id: 'SIMVVC', en: 'SIMV (VC) + PS', ru: 'SIMV (VC) + PS', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
    how: 'Как SIMV (PC), но принудительные вдохи — объёмные.',
    tips: [opt].filter(Boolean),
    set: flw(['tv', 'simvr', 'bct', 'ie', 'pt', 'irt', 'peep', 'ps', 'ico', 'trig', 'o2', 'upl']), src},
  {id: 'PS', en: 'Pressure Support (PS)', ru: 'Pressure Support (PS)', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Каждая попытка получает поддержку PS над PEEP; конец вдоха — по Insp. cycle-off, но не позже 2,5 с у взрослых (1,5 с у младенцев). Без попыток — резервный вдох PC по Backup RR.',
    tips: ['Опция. Резервные вдохи — защита от апноэ, как на других наркозных аппаратах, поэтому PC-CSVs.', 'Не для пациентов под миорелаксантами и большими дозами опиоидов.'],
    set: flw(['ps', 'peep', 'irt', 'ico', 'trig', 'bkrr', 'pc', 'o2', 'upl']), src},
];
const FLOWI_MODES = flowModes('FLOW-i 4.2 User\'s Manual (англ.), гл. 10', '');
const FLOWC_MODES = flowModes('Flow-c User\'s manual v4.11 (англ.), гл. 5 и 8', 'На Flow-c — опция.');

// ===== GE Aestiva (ПО 4.x, англ.) — платформа Aespire 7900 =====
const AESTIVA_MODES = AESPIRE_MODES.filter(m => m.id !== 'SIMVPC').map(m => {
  const o = Object.assign({}, m, {src: 'Aestiva User\'s Reference Manual SW 4.x (англ.), гл. 3'});
  if (m.id === 'PSVPro') o.tips = ['Отдельного режима SIMV-PC на Aestiva нет — он включается только как резервный при апноэ в PSVPro («SIMV-PC + PSV»).', ...m.tips];
  if (m.id === 'VCV' || m.id === 'PCV') o.tips = ['Plimit — абсолютная величина без поправки на PEEP; при его достижении вдох прекращается.', ...m.tips];
  return o;
});

// ===== VersaMed iVent 201 (Operator's Manual rev. 11, 2006, англ.) =====
const IV = {
  rr: {en: 'Breath Rate', ru: 'Breath Rate', c: 'rate', what: 'Частота принудительных вдохов, 1–80 /мин.'},
  o2: {en: 'O2 %', ru: 'O2 %', c: 'fio2', what: '21–100%.'},
  vt: {en: 'Tidal Volume', ru: 'Tidal Volume', c: 'vt', what: '50–2000 мл.'},
  flow: {en: 'Peak Flow', ru: 'Peak Flow', c: 'flowpat', peakFlow: true, what: 'Пиковый поток объёмного вдоха: Adaptive (Ⓐ) или вручную 10–120 л/мин (Ⓜ). Поток убывающий: к концу вдоха — половина пикового.'},
  ti: {en: 'Insp. Time', ru: 'Insp. Time', c: 'ti', what: 'Время вдоха 0,2–3 с или Adaptive I-Time (держит I:E около 1:2).'},
  pc: {en: 'Pressure Control', ru: 'Pressure Control', c: 'pinsp', what: 'Давление управляемого вдоха 5–80 смH2O.', note: 'В руководстве прямо не сказано, отсчитывается ли от PEEP. Проверка: PC 20 при PEEP 0 и 10.'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '0–40 смH2O, не выше Plimit − PSV.'},
  psv: {en: 'PSV', ru: 'PSV', c: 'ps', ref: 'peep', what: 'Поддержка давлением 0–60 смH2O.', note: 'Над PEEP — прямо указано в руководстве.'},
  sens: {en: 'Sensitivity', ru: 'Sensitivity', c: 'trig', what: 'Триггер по давлению (−0,5…−20 смH2O), по потоку (1–20 л/мин) или двойной — что раньше.'},
  plim: {en: 'Insp. Pressure Limit', ru: 'Insp. Pressure Limit', c: 'pmax', what: 'Предел давления вдоха 5–80 смH2O.'},
  phigh: {en: 'P-High', ru: 'P-High', c: 'phigh', ref: 'abs', what: 'Верхний уровень в Adaptive Bi-Level (заводское 10 смH2O).'},
  plow: {en: 'P-Low', ru: 'P-Low', c: 'plow', ref: 'abs', what: 'Нижний уровень (заводское 5 смH2O).'},
  rise: {en: 'Rise Time', ru: 'Rise Time', c: 'ramp', what: 'Время нарастания давления (заводское 0,5 с в Adaptive Bi-Level).'},
  term: {en: '% Peak Flow termination', ru: '% Peak Flow', c: 'ets', what: 'Вдох с поддержкой заканчивается при падении потока до этого % от пикового.'},
};
const iv = k => k.map(x => IV[x]);
const IV_SRC = 'iVent201 Operator\'s Manual rev. 11 (англ.), прил. D–E и гл. 5';
const IVENT_MODES = [
  {id: 'ACVC', en: 'A/C · Volume Control', ru: 'A/C · Volume Control', tag: 'VC-CMVs', conf: 'derived', grp: 'A/C', opts: ['aflow'], tags: {aflow: 'VC-CMVa'},
    how: 'Все вдохи принудительные объёмные, по времени или по триггеру пациента. Поток убывающий (к концу вдоха — половина пикового).',
    tips: ['С Adaptive Flow / Adaptive I-Time поток и время вдоха подбираются автоматически от вдоха к вдоху — VC-CMVa.'],
    set: iv(['vt', 'rr', 'flow', 'ti', 'peep', 'sens', 'plim', 'o2']), src: IV_SRC},
  {id: 'ACPC', en: 'A/C · Pressure Control', ru: 'A/C · Pressure Control', tag: 'PC-CMVs', conf: 'derived', grp: 'A/C',
    how: 'Все вдохи принудительные: постоянное давление на время вдоха, по времени или по триггеру пациента.',
    tips: ['Отсчёт давления от PEEP в руководстве не уточнён — сверьте.'],
    set: iv(['pc', 'rr', 'ti', 'peep', 'sens', 'rise', 'o2']), src: IV_SRC},
  {id: 'SIMVVC', en: 'SIMV · Volume Control', ru: 'SIMV · Volume Control', tag: 'VC-IMV(1)a,s', conf: 'derived', grp: 'SIMV',
    how: 'Объёмные принудительные вдохи с заданной частотой, между ними спонтанные вдохи с PSV. В SIMV Adaptive Flow работает всегда: поток принудительного вдоха подтягивается к потоку спонтанных вдохов пациента.',
    tips: ['Даже при ручном потоке, если пациент тянет сильнее, поток принудительных вдохов растёт до ~80% его спонтанного — поэтому схема адаптивная (a).'],
    set: iv(['vt', 'rr', 'flow', 'ti', 'peep', 'psv', 'sens', 'term', 'plim', 'o2']), src: IV_SRC},
  {id: 'SIMVPC', en: 'SIMV · Pressure Control', ru: 'SIMV · Pressure Control', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'SIMV',
    how: 'Принудительные вдохи давлением с заданной частотой, между ними спонтанные вдохи с PSV.',
    tips: ['Как SIMV PC в статье — PC-IMV(1)s,s.'],
    set: iv(['pc', 'rr', 'ti', 'peep', 'psv', 'sens', 'term', 'rise', 'o2']), src: IV_SRC},
  {id: 'CPAPPSV', en: 'CPAP/PSV', ru: 'CPAP/PSV', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', opts: ['cpap0'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Все вдохи спонтанные, с PSV над PEEP; при PSV = 0 — CPAP. Вдох заканчивается по падению потока или росту давления.',
    tips: ['При апноэ — резервная вентиляция, класс не меняет.'],
    set: iv(['psv', 'peep', 'sens', 'term', 'rise', 'o2']), src: IV_SRC},
  {id: 'ABL', en: 'Adaptive Bi-Level', ru: 'Adaptive Bi-Level', tag: 'PC-IMV(2)s,s', conf: 'derived', grp: 'Неинвазивные',
    how: 'Для маски и больших утечек: попытки пациента поддерживаются до P-High, вдох заканчивается по % пикового потока или по времени. Если пациент не дышит, аппарат даёт вдохи по давлению с заданной частотой.',
    tips: ['Частоту ставят ниже собственной частоты пациента — она работает как минимальная: IMV(2), как ST-режим BiPAP в статье.', 'Триггер в этом режиме выключить нельзя.'],
    set: iv(['phigh', 'plow', 'rr', 'ti', 'rise', 'term', 'sens', 'o2']), src: IV_SRC},
];

(() => {
  const after = (id, ...devs) => { const i = DEVICES.findIndex(d => d.id === id); DEVICES.splice(i + 1, 0, ...devs); };
  const MQ = 'Maquet (Getinge)';
  after('pb760',
    {id: 'servou', name: 'Maquet Servo-U / Servo-n', vendor: MQ, kind: 'icu', modes: SERVOU_MODES, sw: 'Руководство пользователя Servo-U / Servo-n (рус., досье Росздравнадзора)', note: 'Servo-n — неонатальный вариант той же платформы (VC у новорождённых нет). NAVA и НИВ NAVA требуют Edi-катетера. Есть кислородная терапия высоким потоком (не режим ИВЛ).'},
    {id: 'servoi', name: 'Maquet Servo-i', vendor: MQ, kind: 'icu', modes: SERVOI_MODES, sw: 'Servo-i User\'s manual V3.0 (англ.)', note: 'Руководство старое (ПО 3.0): NAVA, НИВ NAVA и адаптация потока появились в поздних версиях — их логика как у Servo-U. Набор режимов зависит от конфигурации (Infant / Adult / Universal) и опций. Русские подписи — по руководству Servo-U.'},
    {id: 'servoair', name: 'Maquet Servo-air', vendor: MQ, kind: 'icu', modes: SERVOAIR_MODES, sw: 'Руководство по эксплуатации Servo-air (рус., досье Росздравнадзора)', note: 'Турбинный аппарат для детей и взрослых. PRVC, Bi-Vent/APRV, VS, Автомод, SIMV (PRVC) и НИВ PS — опции.'},
    {id: 'ivent', name: 'VersaMed iVent 201', vendor: 'VersaMed (GE)', kind: 'icu', modes: IVENT_MODES, sw: 'iVent201 Operator\'s Manual rev. 11, 2006 (англ.)', note: 'Турбинный аппарат. Особенность — Adaptive Flow и Adaptive I-Time: поток и время вдоха подбираются автоматически. Подписи — как на экране (англ.).'});
  after('zeus',
    {id: 'flowi', name: 'Maquet Flow-i', vendor: MQ, kind: 'anes', modes: FLOWI_MODES, sw: 'FLOW-i 4.2 User\'s Manual (англ.) + Pocket Guide 2.1', note: 'Вентилятор платформы Servo с volume reflector. Pressure Support — опция. Автоматическое управление газами — отдельная опция. Подписи — как на экране (англ.).'},
    {id: 'flowc', name: 'Maquet Flow-c', vendor: MQ, kind: 'anes', modes: FLOWC_MODES, sw: 'Flow-c Anesthesia System User\'s manual v4.11 (англ.)', note: 'Упрощённый вариант Flow-i: стандартно только VC, остальные режимы — опции.'});
  after('aespire7100',
    {id: 'aestiva', name: 'GE Aestiva', vendor: 'GE HealthCare (Datex-Ohmeda)', kind: 'anes', modes: AESTIVA_MODES, sw: 'Aestiva User\'s Reference Manual, ПО 4.x (англ.) — ч. 1; ч. 2 (ПО 3.x) — обслуживание и неисправности', note: 'Предшественник Aespire 7900 с той же логикой вентилятора: Volume Control, Pressure Control (опция), SIMV по объёму и PSVPro (опция). SIMV: частота 2–60, Psupport выкл. или 2–40 смH2O.'});
})();
