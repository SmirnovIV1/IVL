// ---------- Неонатальные: Dräger Babylog 8000 plus, Babylog VN500; Acutronic Fabian HFO, +nCPAP evolution, Therapy evolution ----------
Object.assign(CONCEPTS, {
  te: {name: 'Время выдоха'},
  bias: {name: 'Постоянный (базовый) поток'},
  map: {name: 'Среднее давление ВЧО (MAP)'},
  hfamp: {name: 'Амплитуда ВЧО'},
  hffreq: {name: 'Частота ВЧО'},
});
Object.assign(OPTIONS, {
  vgh: {label: 'VG (HF) — гарантия объёма ВЧО', note: 'Задаётся объём колебания VThf, аппарат сам подбирает амплитуду — адаптивная схема (a).'},
  vlim: {label: 'Volume limit', note: 'Вдох обрывается, как только набран заданный объём. Это предел, а не цель: давление не подбирается, класс не меняется (s).', excl: ['vgd']},
});
OPTIONS.vgd.excl = [...new Set([...(OPTIONS.vgd.excl || []), 'vlim'])];

// Общие тексты
const HFO_TAG = 'Как классифицировать ВЧО, в статье 2025 г. не сказано (в таксономии 2014 г. ВЧО приведена как пример управления по времени). Здесь: управляемый параметр — давление (задаются MAP и амплитуда), колебания — принудительные по частоте, а собственное дыхание ребёнка на фоне MAP — спонтанное без поддержки: PC-IMV(1)s,s. Код совпадает с SIMV — таксономия не различает частоту, поэтому смотрите на кривую.';
const TCPL = 'Постоянный поток, вдох по времени, давление ограничено Pinsp (time-cycled, pressure-limited): при достаточном потоке и Ti образуется плато, и объём ≈ (Pinsp − PEEP) × C. Если плато нет — давление пиком, объём задают поток и Ti.';
const NEO_VG = 'VG у новорождённых: заданный VT поддерживается подбором давления вдоха от вдоха к вдоху, по объёму выдоха (утечка у трубки без манжеты завышает объём вдоха) — адаптивная схема (a).';

// ===== Dräger Babylog 8000 plus (ПО 5.n, рус.) =====
const B8 = {
  ti: {en: 'TI', ru: 'Tвд (TI)', c: 'ti', what: 'Время вдоха 0,1–2 с.'},
  te: {en: 'TE', ru: 'Tвыд (TE)', c: 'te', what: 'Время выдоха 0,2–30 с. Частота = 60 / (TI + TE).'},
  flow: {en: 'Insp. Flow', ru: 'Поток вдоха (V̇insp)', c: 'bias', what: 'Постоянный поток 1–30 л/мин: определяет скорость подъёма давления и даёт газ для самостоятельного дыхания.', note: 'Поток должен заметно превышать потребность ребёнка, иначе давление колеблется и работа дыхания растёт.'},
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: 'Ограничение давления вдоха 5–80 смH2O.', note: 'Абсолютное: объём ≈ (Pinsp − PEEP) × C. С VG — потолок, до которого аппарат может поднять давление.'},
  peep: {en: 'PEEP/CPAP', ru: 'PEEP/CPAP', c: 'peep', what: '0–25 смH2O. В ВЧО — это среднее давление, вокруг которого идут колебания.'},
  o2: {en: 'O2-Vol.%', ru: 'O2-Об.%', c: 'fio2', what: '21–100%.'},
  trig: {en: 'Trigger', ru: 'Триггер', c: 'trig', what: 'Объёмный триггер по потоку у Y-образника: ступени 1–10 = 0,02–3 мл вдоха пациента.', note: 'Начинать с высокой чувствительности (малые ступени); при автотриггировании — повысить.'},
  vive: {en: 'VIVE (V̇exp)', ru: 'VIVE (поток выдоха)', c: 'bias', what: 'Отдельный постоянный поток в фазе выдоха 1–30 л/мин (опция VIVE): больше газа для спонтанного дыхания и промывание мёртвого пространства.', note: 'Класс режима не меняет.'},
  vg: {en: 'VG Vtset', ru: 'VG Vtset', c: 'vt', what: 'Целевой объём VG 2–100 мл (опция). Давление подбирается от PEEP до Pinsp; новое значение достигается примерно за 7 вдохов.'},
  hffreq: {en: 'HFV Frequ.', ru: 'Частота ВЧО', c: 'hffreq', what: 'Частота колебаний в Гц (опция HFV).'},
  hfamp: {en: 'HFV Ampl.', ru: 'Амплитуда ВЧО', c: 'hfamp', what: 'Амплитуда по относительной шкале 0–100%: реальный размах давления у Y-образника зависит от контура и лёгких. Ориентир — измеренные VThf и DCO2 = VThf² × f.'},
};
const b8 = k => k.map(x => B8[x]);
const B8_SRC = 'Руководство по эксплуатации Babylog 8000 plus, ПО 5.n (рус.), гл. «Принцип действия»';
const B8VG = (tag) => ({opts: ['vgd'], tags: {vgd: tag}});
const BABYLOG8000_MODES = [
  {id: 'CPAP', en: 'CPAP', ru: 'CPAP', tag: 'PC-CSVs[CPAP]', conf: 'manual', grp: 'Спонтанные', neo: true,
    how: 'Аппарат держит давление PEEP/CPAP постоянным потоком; ребёнок дышит сам всё время. Ручной вдох — кнопкой.',
    tips: ['Поток должен быть заметно выше потребности ребёнка — иначе давление «гуляет».', 'С опцией VIVE поток выдоха задаётся отдельно.'],
    set: b8(['peep', 'flow', 'vive', 'o2']), src: B8_SRC},
  {id: 'IPPV/IMV', en: 'IPPV/IMV', ru: 'IPPV/IMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true, noPS: true, noSync: true,
    how: 'Принудительные вдохи по времени (TI и TE) без учёта дыхания ребёнка; между ними — постоянный поток на уровне PEEP, на котором ребёнок может дышать сам. ' + TCPL,
    tips: ['На аппарате IPPV и IMV не различаются: длинное TE (до 30 с) и есть IMV.', 'Аппарат на попытки не реагирует, но ребёнок дышит между вдохами на постоянном потоке — поэтому по таксономии это IMV, а не CMV.'],
    set: b8(['pinsp', 'ti', 'te', 'flow', 'peep', 'o2']), src: B8_SRC},
  Object.assign({id: 'SIPPV', en: 'SIPPV', ru: 'SIPPV', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Каждая попытка вдоха (по объёмному триггеру) запускает принудительный вдох длительностью TI; при отсутствии попыток — вдохи по TI и TE. Это A/C новорождённых. ' + TCPL,
    tips: ['Максимальная частота = 1 / (TI + 0,2 с + задержка триггера).', 'Отлучают снижением Pinsp.', NEO_VG],
    set: b8(['pinsp', 'ti', 'te', 'flow', 'peep', 'trig', 'vg', 'o2']), src: B8_SRC}, B8VG('PC-CMVa')),
  Object.assign({id: 'SIMV', en: 'SIMV', ru: 'SIMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true, noPS: true,
    how: 'В каждом интервале TI + TE первая попытка запускает принудительный вдох, остальные игнорируются — между ними ребёнок дышит без поддержки. Частота в среднем равна заданной.',
    tips: ['Поддержки спонтанных вдохов на Babylog 8000 нет — для этого PSV.', 'Отлучают удлинением TE и снижением Pinsp.', NEO_VG],
    set: b8(['pinsp', 'ti', 'te', 'flow', 'peep', 'trig', 'vg', 'o2']), src: B8_SRC}, B8VG('PC-IMV(1)a,s')),
  Object.assign({id: 'PSV', en: 'PSV', ru: 'PSV', tag: 'PC-IMV(2)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Как SIPPV, но вдох заканчивается, когда поток падает до 15% от пикового (не позже TI): ребёнок сам определяет и частоту, и длительность вдоха. Если попыток нет — вдохи по TI и TE.',
    tips: ['Частота из TI и TE — постоянная резервная, поэтому IMV(2), как PC-PSV у Evita V500.', 'Для окончания вдоха по потоку на кривой давления должно быть плато (достаточный поток вдоха).', NEO_VG],
    set: b8(['pinsp', 'ti', 'te', 'flow', 'peep', 'trig', 'vg', 'o2']), src: B8_SRC}, B8VG('PC-IMV(2)a,a')),
  {id: 'HFV-CPAP', en: 'CPAP + HFV', ru: 'CPAP + ВЧО', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3,
    how: 'Высокочастотные колебания постоянно накладываются на уровень PEEP/CPAP, который становится средним давлением. Поток и I:E колебаний аппарат подбирает сам.',
    tips: [HFO_TAG, 'Установите PEEP/CPAP не ниже 3 смH2O. Следите за VThf и DCO2.', 'В ВЧО переключатель потока и VIVE не действуют.'],
    set: b8(['peep', 'hffreq', 'hfamp', 'o2']), src: B8_SRC},
  {id: 'HFV-IMV', en: 'IPPV/IMV + HFV', ru: 'IPPV/IMV + ВЧО', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3,
    how: 'Обычные вдохи IPPV/IMV (Pinsp, TI, TE), а в паузах между ними — высокочастотные колебания вокруг PEEP/CPAP. Колебания прекращаются за 100 мс до вдоха и возобновляются через 250 мс после него.',
    tips: [HFO_TAG, 'Обычные вдохи помогают расправить лёгкие; на графике показаны только колебания.'],
    set: b8(['pinsp', 'ti', 'te', 'flow', 'peep', 'hffreq', 'hfamp', 'o2']), src: B8_SRC},
];

// ===== Dräger Babylog VN500 (Infinity Acute Care System, ПО 2.n, англ.) =====
const VN = {
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: '1–80 смH2O.', note: 'Абсолютное, как у всех Dräger: объём зависит от разницы Pinsp − PEEP.'},
  rr: {en: 'RR', ru: 'ЧД', c: 'rate', what: '0,5–150 /мин.'},
  ti: {en: 'Ti', ru: 'Tвд', c: 'ti', what: 'Время вдоха 0,1–3 с.'},
  timax: {en: 'Timax', ru: 'Ti макс', c: 'ti', what: 'Максимальное время вдоха с окончанием по потоку (у новорождённых — до 1,5 с).'},
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: 'Целевой объём VG: у новорождённых 2–100 мл.'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '0–35 смH2O.'},
  ps: {en: 'ΔPsupp / Psupp', ru: 'ΔPsupp / Psupp', c: 'ps', what: 'Поддержка 0–80 смH2O.', note: 'На экране — ΔPsupp (над PEEP) или Psupp (абсолютное), зависит от конфигурации. Сверьте подпись на своём аппарате.'},
  slope: {en: 'Slope / Insp. flow', ru: 'Наклон / поток вдоха', c: 'ramp', what: 'Подъём давления задаётся временем (у новорождённых 0–1,5 с) или потоком вдоха 2–30 л/мин — по конфигурации.'},
  trig: {en: 'Flow trigger', ru: 'Триггер по потоку', c: 'trig', what: '0,2–5 л/мин (нужен неонатальный датчик потока).'},
  pmax: {en: 'Pmax', ru: 'Pmax', c: 'pmax', what: 'Предел давления 2–100 смH2O: потолок для VG, VS, PPS и ATC.', note: 'Если Pmax не связан с тревогой Paw high, потолок — на 5 смH2O ниже тревоги.'},
  o2: {en: 'FiO2', ru: 'FiO2', c: 'fio2', what: '21–100%.'},
  phigh: {en: 'Phigh', ru: 'Phigh', c: 'phigh', what: '1–80 смH2O.'},
  plow: {en: 'Plow', ru: 'Plow', c: 'plow', what: '0–35 смH2O.'},
  thigh: {en: 'Thigh', ru: 'Thigh', c: 'thigh', what: '0,1–30 с.'},
  tlow: {en: 'Tlow', ru: 'Tlow', c: 'tlow', what: '0,05–30 с; с AutoRelease — по спаду потока выдоха (Exp. term.), не дольше Tlow max.'},
  fa: {en: 'Flow Assist', ru: 'Flow Assist', c: 'pav', what: 'Разгрузка сопротивления: новорождённые 0–300 смH2O/л/с.'},
  va: {en: 'Vol. Assist', ru: 'Vol. Assist', c: 'pav', what: 'Разгрузка эластичности: новорождённые 0–4000 смH2O/л.'},
  map: {en: 'MAPhf', ru: 'MAPhf', c: 'map', what: 'Среднее давление ВЧО 5–50 смH2O.'},
  amp: {en: 'Ampl hf', ru: 'Ampl hf', c: 'hfamp', what: 'Размах колебания (от минимума до максимума) 1–90 смH2O. С VG (HF) не задаётся.'},
  fhf: {en: 'fhf', ru: 'fhf', c: 'hffreq', what: '5–20 Гц.'},
  iehf: {en: 'I:Ehf', ru: 'I:Ehf', c: 'ie', what: '1:1 (5–20 Гц), 1:2 (5–15 Гц), 1:3 (5–10 Гц).'},
  vthf: {en: 'VThf', ru: 'VThf', c: 'vt', what: 'Объём колебания для VG (HF) 0,2–40 мл.'},
  sigh: {en: 'Psigh / RRsigh / Tisigh', ru: 'Вздох ВЧО', c: 'sigh', what: 'Вздохи в ВЧО: давлением Psigh 5–80 смH2O, 1–30 /мин, Ti 0,1–3 с; колебания прерываются на время вздоха.', note: 'Класс режима не меняет.'},
};
const vn = k => k.map(x => VN[x]);
const VN_SRC = 'Instructions for Use Babylog VN500 (Infinity Acute Care System), SW 2.n (англ.)';
const VNVG = tag => ({opts: ['vgd', 'atc'], tags: {vgd: tag}});
const VN_VG_TIP = 'VG можно включить в PC-CMV, PC-AC, PC-SIMV и PC-PSV: давление подбирается по объёму выдоха (у новорождённых), от PEEP + 5 до Pmax. Если в течение вдоха объём превысит цель с учётом утечки, вдох обрывается.';
const BABYLOGVN500_MODES = [
  Object.assign({id: 'PC-CMV', en: 'PC-CMV', ru: 'PC-CMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true, noPS: true, noSync: true,
    how: 'Вдохи давлением Pinsp по времени (ЧД, Ti), без триггера; система открытая — ребёнок может дышать в любой фазе, но без поддержки.',
    tips: ['Вдохи по времени без триггера, а между ними ребёнок дышит сам на постоянном потоке — по таксономии это IMV, хотя на экране режим называется PC-CMV.', VN_VG_TIP],
    set: vn(['pinsp', 'rr', 'ti', 'peep', 'slope', 'vt', 'pmax', 'o2']), src: VN_SRC}, VNVG('PC-IMV(1)a,s')),
  Object.assign({id: 'PC-AC', en: 'PC-AC', ru: 'PC-AC', tag: 'PC-CMVs', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Каждая попытка на уровне PEEP запускает синхронизированный вдох давлением Pinsp длительностью Ti; ЧД — резервная.',
    tips: [VN_VG_TIP],
    set: vn(['pinsp', 'rr', 'ti', 'peep', 'slope', 'trig', 'vt', 'pmax', 'o2']), src: VN_SRC}, VNVG('PC-CMVa')),
  Object.assign({id: 'PC-SIMV', en: 'PC-SIMV', ru: 'PC-SIMV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Принудительные вдохи давлением с частотой ЧД, синхронизированные в окне 1,5 с; между ними — спонтанные вдохи с поддержкой PS. Поддержка заканчивается при спаде потока до 15% от пикового (у новорождённых не позже 130% Ti, максимум 1,5 с).',
    tips: ['Синхронизация укорачивает цикл — следующее время спонтанного дыхания удлиняется, частота не растёт.', VN_VG_TIP + ' Код с VG дан только для принудительных вдохов.'],
    set: vn(['pinsp', 'rr', 'ti', 'peep', 'ps', 'slope', 'trig', 'vt', 'pmax', 'o2']), src: VN_SRC}, VNVG('PC-IMV(1)a,s')),
  Object.assign({id: 'PC-PSV', en: 'PC-PSV', ru: 'PC-PSV', tag: 'PC-IMV(2)s,s', conf: 'derived', grp: 'Давление', neo: true,
    how: 'Каждая попытка запускает поддержку давлением Pinsp с окончанием по потоку (15% от пикового, не дольше Timax). Если ребёнок дышит реже ЧД — аппарат добавляет вдохи по времени.',
    tips: ['ЧД — постоянная резервная частота, поэтому IMV(2), как на Evita V500.', 'У новорождённых в NIV недоступен.', VN_VG_TIP],
    set: vn(['pinsp', 'rr', 'timax', 'peep', 'slope', 'trig', 'vt', 'pmax', 'o2']), src: VN_SRC}, VNVG('PC-IMV(2)a,a')),
  {id: 'PC-MMV', en: 'PC-MMV', ru: 'PC-MMV', tag: 'PC-IMV(3)a,s', conf: 'derived', grp: 'Давление', neo: true, opts: ['atc'],
    how: 'Как SIMV с VG, но принудительные вдохи подаются только тогда, когда собственная вентиляция ниже минутного объёма VT × ЧД. Спонтанные вдохи — с поддержкой PS.',
    tips: ['IMV(3) — как MMV на Evita в статье. VG здесь включён всегда.'],
    set: vn(['vt', 'rr', 'ti', 'peep', 'ps', 'slope', 'trig', 'pmax', 'o2']), src: VN_SRC},
  {id: 'PC-APRV', en: 'PC-APRV', ru: 'PC-APRV', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Давление', neo: true, bi: true, aprv: true, opts: ['atc'],
    how: 'Спонтанное дыхание на высоком уровне Phigh с короткими сбросами до Plow по времени. С AutoRelease длительность сброса определяется по спаду потока выдоха, а сброс синхронизируется с дыханием.',
    tips: ['Вздох (intPEEP) в APRV недоступен.'],
    set: vn(['phigh', 'plow', 'thigh', 'tlow', 'slope', 'pmax', 'o2']), src: VN_SRC},
  {id: 'SPN-CPAP/PS', en: 'SPN-CPAP/PS', ru: 'SPN-CPAP/PS', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные', neo: true, opts: ['cpap0', 'atc'], tags: {cpap0: 'PC-CSVs[CPAP]'},
    how: 'Спонтанное дыхание на уровне PEEP; с PS каждая попытка получает поддержку с окончанием по потоку (не дольше Timax).',
    tips: ['Вентиляция при апноэ (объёмная с гарантией) — резервная, класс не меняет.'],
    set: vn(['ps', 'peep', 'slope', 'trig', 'timax', 'pmax', 'o2']), src: VN_SRC},
  {id: 'SPN-CPAP/VS', en: 'SPN-CPAP/VS', ru: 'SPN-CPAP/VS', tag: 'PC-CSVa', conf: 'derived', grp: 'Спонтанные', neo: true, opts: ['atc'],
    how: 'Каждая попытка получает поддержку, уровень которой аппарат подбирает под целевой VT; окончание — по потоку.',
    tips: ['Потолок давления — Pmax (или тревога Paw high − 5).'],
    set: vn(['vt', 'peep', 'slope', 'trig', 'timax', 'pmax', 'o2']), src: VN_SRC},
  {id: 'SPN-PPS', en: 'SPN-PPS', ru: 'SPN-PPS', tag: 'PC-CSVr[Pmus]', conf: 'derived', grp: 'Спонтанные', neo: true, opts: ['atc'],
    how: 'Пропорциональная поддержка: давление следует за потоком (Flow Assist — разгрузка сопротивления) и объёмом (Vol. Assist — разгрузка эластичности). Нет усилия — нет поддержки.',
    tips: ['Тщательно настраивайте тревоги апноэ и минутного объёма.'],
    set: vn(['fa', 'va', 'peep', 'trig', 'timax', 'pmax', 'o2']), src: VN_SRC},
  {id: 'SPN-CPAP', en: 'SPN-CPAP (NIV)', ru: 'SPN-CPAP (NIV)', tag: 'PC-CSVs[CPAP]', conf: 'derived', grp: 'Неинвазивные', neo: true,
    how: 'Назальный CPAP: постоянное давление PEEP с компенсацией утечки, без поддержки.',
    tips: ['В NIV у новорождённых доступны также PC-CMV, PC-AC и PC-SIMV (неинвазивная вентиляция).'],
    set: vn(['peep', 'o2']), src: VN_SRC},
  {id: 'PC-HFO', en: 'PC-HFO', ru: 'PC-HFO', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3, opts: ['vgh'], tags: {vgh: 'PC-IMV(1)a,s'},
    how: 'Высокочастотные колебания давления с частотой fhf вокруг среднего давления MAPhf. Амплитуда Ampl hf — размах от минимума до максимума; с VG (HF) аппарат сам подбирает амплитуду под VThf.',
    tips: [HFO_TAG, 'Вздохи ВЧО (HFO-Sigh) — обычные вдохи давлением Psigh с частотой RRsigh; класс не меняют.'],
    set: vn(['map', 'amp', 'fhf', 'iehf', 'vthf', 'sigh', 'o2']), src: VN_SRC},
];

// ===== Acutronic Fabian (ПО 5.1, англ.) =====
const FB = {
  pinsp: {en: 'Pinsp', ru: 'Pinsp', c: 'pinsp', ref: 'abs', what: '4–80 смH2O.', note: 'Абсолютное; в PSV то же значение — давление поддержки.'},
  ppsv: {en: 'Ppsv', ru: 'Ppsv', c: 'ps', ref: 'abs', what: 'Давление поддержки в SIMV + PSV: 2–80 смH2O, не выше Pinsp.', note: 'Абсолютное — в руководстве прямо: «PSV support is shown as Absolute Pressure».'},
  rate: {en: 'Frequency (Rate)', ru: 'Частота', c: 'rate', what: '2–100 /мин (в PSV — до 200, это резервная частота).'},
  ti: {en: 'I-time', ru: 'Tвд', c: 'ti', what: '0,1–2 с (дети — от 0,3 с).'},
  te: {en: 'E-time', ru: 'Tвыд', c: 'te', what: '0,5–30 с (в PSV — от 0,2 с). Задаётся либо частота, либо E-time — по конфигурации.'},
  iflow: {en: 'I-flow', ru: 'Поток вдоха', c: 'bias', what: '1–32 л/мин: постоянный поток во вдохе, определяет скорость подъёма давления.'},
  eflow: {en: 'E-flow', ru: 'Поток выдоха', c: 'bias', what: '1–32 л/мин: базовый поток в выдохе — газ для спонтанного дыхания.'},
  rise: {en: 'Rise Time', ru: 'Время нарастания', c: 'ramp', what: '0,1–2 с (вместо I-flow — по конфигурации).'},
  peep: {en: 'PEEP', ru: 'PEEP', c: 'peep', what: '0–30 смH2O.'},
  trig: {en: 'Trigger', ru: 'Триггер', c: 'trig', what: 'Чувствительность 1–10 (по потоку, нужен датчик потока). Повторный триггер не раньше чем через 180 мс.'},
  term: {en: 'Termination criteria PSV', ru: 'Окончание PSV', c: 'ets', what: '1–85% от пикового потока (в меню настроек).'},
  vg: {en: 'Vguarant', ru: 'Vguarant', c: 'vt', what: 'Гарантия объёма: новорождённые 0,8–60 мл, дети 10–300 мл. Давление растёт от вдоха к вдоху не больше чем на треть, до Pmax.'},
  vlim: {en: 'Vlimit', ru: 'Vlimit', c: 'vt', what: 'Предел объёма: новорождённые 1–150 мл, дети 10–500 мл — при достижении вдох обрывается.'},
  pmax: {en: 'Pmax', ru: 'Pmax', c: 'pmax', what: '4–80 смH2O: потолок давления для VG.'},
  o2: {en: 'O2', ru: 'O2', c: 'fio2', what: '21–100%.'},
  cpap: {en: 'CPAP', ru: 'CPAP', c: 'peep', what: 'В nCPAP/DUOPAP — 2–13 смH2O (CPAP: 1–30).'},
  backup: {en: 'Backup', ru: 'Backup', c: 'backup', what: 'В CPAP: число стимулирующих вдохов после апноэ (0–5).', note: 'Класс режима не меняет.'},
  pduo: {en: 'PDUO', ru: 'PDUO', c: 'phigh', what: 'Верхний уровень DUOPAP 5–15 смH2O, не меньше чем на 2 выше CPAP.'},
  tiduo: {en: 'I-time', ru: 'Tвд', c: 'thigh', what: 'Время на верхнем уровне DUOPAP 0,15–15 с (при Ti < 1 с давление может не успеть подняться).'},
  rateduo: {en: 'Frequency', ru: 'Частота', c: 'rate', what: 'Частота подъёмов DUOPAP 2–60 /мин.'},
  flowmin: {en: 'Flowmin', ru: 'Мин. поток', c: 'bias', what: 'Минимальный поток: компенсация утечки у носа (0–15 л/мин у новорождённых).', note: 'Больше компенсация — стабильнее давление, но тревога о слетевших канюлях может не сработать.'},
  pmean: {en: 'Pmean', ru: 'Pmean', c: 'map', what: 'Среднее давление ВЧО 5–50 смH2O. Есть рекрутмент: циклическое повышение до Pmean rec.'},
  hfamp: {en: 'HF amp', ru: 'Амплитуда ВЧО', c: 'hfamp', what: 'Размах колебания 5–100 смH2O (от батареи — не больше 60). С VG — потолок AMPmax.'},
  hffreq: {en: 'HF Freq', ru: 'Частота ВЧО', c: 'hffreq', what: '5–20 Гц.'},
  hfie: {en: 'I:E', ru: 'I:E ВЧО', c: 'ie', what: '1:3, 1:2 или 1:1.'},
  hfvg: {en: 'Vguarant (HFO)', ru: 'Vguarant ВЧО', c: 'vt', what: 'Объём колебания для VG 0,3–30 мл у новорождённых.'},
  bias: {en: 'Flow', ru: 'Поток', c: 'bias', what: 'Постоянный (базовый) поток в ВЧО 5–20 л/мин, обычно 8.'},
};
const fb = k => k.map(x => FB[x]);
const FBH_SRC = 'Instructions for Use fabian HFO, SW 5.1.x (англ., 2020), гл. 11';
const FBN_SRC = 'Instructions for Use fabian +nCPAP evolution, SW 5.1.x (англ., 2021), гл. 11';
const FBT_SRC = 'Instructions for Use fabian Therapy evolution, SW 5.1.x (англ., 2021), гл. 11';
const FB_VG = 'VG: давление вдоха растёт от вдоха к вдоху до Pmax, пока не будет набран заданный объём выдоха — адаптивная схема (a). Volume limit, наоборот, обрывает вдох при наборе объёма и класс не меняет. Одновременно включается что-то одно.';
const fbVG = tag => ({opts: ['vgd', 'vlim'], tags: {vgd: tag}});
const fbMode = (o, vg) => Object.assign({conf: 'derived', grp: 'Давление', neo: true}, o, vg ? fbVG(vg) : {});
const fabianConv = src => [
  fbMode({id: 'IPPV', en: 'IPPV', ru: 'IPPV', tag: 'PC-IMV(1)s,s', noPS: true, noSync: true,
    how: 'Принудительные вдохи по времени с заданной частотой, без учёта дыхания ребёнка; между ними — постоянный поток E-flow. ' + TCPL,
    tips: ['Вдохи по времени без триггера, а между ними ребёнок дышит сам на постоянном потоке — по таксономии это IMV, хотя на экране режим называется IPPV.', 'Руководство рекомендует режим только детям без спонтанного дыхания: вдохи не синхронизированы.', 'Можно неинвазивно (NIPPV) — с выключенным датчиком потока.', FB_VG],
    set: fb(['pinsp', 'rate', 'ti', 'iflow', 'eflow', 'peep', 'vg', 'vlim', 'pmax', 'o2']), src}, 'PC-IMV(1)a,s'),
  fbMode({id: 'SIPPV', en: 'SIPPV', ru: 'SIPPV', tag: 'PC-CMVs',
    how: 'Каждая попытка запускает принудительный вдох с заданными Pinsp и I-time; частота — резервная. A/C новорождённых.',
    tips: ['Следите за гипервентиляцией: поставьте тревогу высокой частоты.', FB_VG],
    set: fb(['pinsp', 'rate', 'ti', 'iflow', 'eflow', 'peep', 'trig', 'vg', 'vlim', 'pmax', 'o2']), src}, 'PC-CMVa'),
  fbMode({id: 'SIMV', en: 'SIMV', ru: 'SIMV', tag: 'PC-IMV(1)s,s', noPS: true,
    how: 'Принудительные вдохи с заданной частотой, синхронизированные с попыткой (окно — до половины E-time); между ними ребёнок дышит сам без поддержки.',
    tips: ['При апноэ — вдохи по I-time и E-time.', FB_VG],
    set: fb(['pinsp', 'rate', 'ti', 'iflow', 'eflow', 'peep', 'trig', 'vg', 'vlim', 'pmax', 'o2']), src}, 'PC-IMV(1)a,s'),
  fbMode({id: 'SIMV+PSV', en: 'SIMV + PSV', ru: 'SIMV + PSV', tag: 'PC-IMV(1)s,s',
    how: 'Как SIMV, но спонтанные вдохи между принудительными поддерживаются давлением Ppsv с окончанием по потоку (1–85% от пикового).',
    tips: ['Ppsv — абсолютное, не выше Pinsp.', 'Без датчика потока режим переходит в SIMV.', 'VG действует только на вдохи SIMV, не на поддержку.', FB_VG],
    set: fb(['pinsp', 'ppsv', 'rate', 'ti', 'iflow', 'eflow', 'peep', 'trig', 'term', 'vg', 'vlim', 'pmax', 'o2']), src}, 'PC-IMV(1)a,s'),
  fbMode({id: 'PSV', en: 'PSV', ru: 'PSV', tag: 'PC-IMV(2)s,s',
    how: 'Каждая попытка поддерживается давлением Pinsp; вдох заканчивается при спаде потока до заданного % от пикового (или по I-time). Если ребёнок не дышит — резервные вдохи после времени апноэ (если оно выключено — после E-time).',
    tips: ['Частота задаётся всегда и работает как резервная — IMV(2), как PSV у Babylog. Если резерв включается только по тревоге апноэ, по сути это PC-CSVs.', 'Без датчика потока режим переходит в SIPPV.', 'С VG аппарат подбирает уровень поддержки.'],
    set: fb(['pinsp', 'rate', 'ti', 'iflow', 'eflow', 'peep', 'trig', 'term', 'vg', 'vlim', 'pmax', 'o2']), src}, 'PC-IMV(2)a,a'),
  fbMode({id: 'CPAP', en: 'CPAP', ru: 'CPAP', tag: 'PC-CSVs[CPAP]', conf: 'manual', grp: 'Спонтанные',
    how: 'Постоянное давление на вдохе и выдохе с автоматической компенсацией утечки; принудительных вдохов нет. После апноэ — несколько стимулирующих вдохов (Backup).',
    tips: ['Можно через назальную трубку с выключенным датчиком потока.'],
    set: fb(['cpap', 'backup', 'o2']), src}),
];
const fabianNIV = src => [
  {id: 'nCPAP', en: 'nCPAP', ru: 'nCPAP', tag: 'PC-CSVs[CPAP]', conf: 'manual', grp: 'Неинвазивные', neo: true,
    how: 'Назальный CPAP через генератор с переменным потоком (Infant Flow, Infant Flow LP, Medijet) с автоматической компенсацией утечки.',
    tips: ['Генератор выбирается в меню: от него зависит датчик триггера NIV (поток или давление).', 'Сочетайте мониторинг SpO2 и PCO2.'],
    set: fb(['cpap', 'flowmin', 'o2']), src},
  {id: 'DUOPAP', en: 'DUOPAP', ru: 'DUOPAP', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'Неинвазивные', neo: true, bi: true, noPS: true,
    how: 'nCPAP с периодическими подъёмами давления до PDUO с заданной частотой и временем; ребёнок дышит на обоих уровнях. С триггером NIV подъёмы синхронизируются с вдохом.',
    tips: ['PDUO — абсолютное, минимум на 2 смH2O выше CPAP.', 'Без триггера NIV подъёмы идут по времени.'],
    set: fb(['pduo', 'cpap', 'rateduo', 'tiduo', 'flowmin', 'o2']), src},
];
const FABIAN_HFO_MODES = [
  ...fabianConv(FBH_SRC),
  ...fabianNIV(FBH_SRC),
  {id: 'HFO', en: 'HFO', ru: 'HFO', tag: 'PC-IMV(1)s,s', conf: 'derived', grp: 'ВЧО', neo: true, hfo: true, lvl: 3, opts: ['vgh'], tags: {vgh: 'PC-IMV(1)a,s'},
    how: 'Высокочастотные колебания давления вокруг Pmean на постоянном потоке. С VG аппарат подбирает амплитуду под заданный объём колебания (до AMPmax).',
    tips: [HFO_TAG, 'Возможна неинвазивная ВЧО (nHFO) — с выключенным датчиком потока.', 'Рекрутмент (опция): Pmean периодически поднимается до Pmean rec.'],
    set: fb(['pmean', 'hfamp', 'hffreq', 'hfie', 'hfvg', 'bias', 'o2']), src: FBH_SRC},
];
const FABIAN_NCPAP_MODES = [...fabianConv(FBN_SRC), ...fabianNIV(FBN_SRC)];
const FABIAN_THERAPY_MODES = fabianNIV(FBT_SRC);

(() => {
  const D = 'Dräger';
  const i = DEVICES.findIndex(d => d.id === 'medumat');
  DEVICES.splice(i + 1, 0,
    {id: 'babylog8000', name: 'Dräger Babylog 8000 plus', vendor: D, kind: 'neo', modes: BABYLOG8000_MODES, sw: 'Руководство по эксплуатации Babylog 8000 plus, ПО 5.n (рус.)', note: 'Классический неонатальный аппарат с постоянным потоком: вдох по времени, давление ограничено Pinsp. PSV, VG, HFV и VIVE — опции. Триггер — объёмный, по датчику у Y-образника.'},
    {id: 'babylogvn500', name: 'Dräger Babylog VN500', vendor: D, kind: 'neo', modes: BABYLOGVN500_MODES, sw: VN_SRC, note: 'Неонатальная версия Evita Infinity V500: режимы по давлению с VG, ВЧО с VG (HF), PPS, ATC, неинвазивная вентиляция и O2-терапия. Объёмных режимов нет — объём гарантирует VG. Русские подписи взяты по аналогии с V500.'},
    {id: 'fabianhfo', name: 'Acutronic Fabian HFO', vendor: 'Acutronic', kind: 'neo', modes: FABIAN_HFO_MODES, sw: 'Instructions for Use fabian HFO, SW 5.1.x (англ.)', note: 'Обычная вентиляция с постоянным потоком, nCPAP/DUOPAP и ВЧО (в том числе с VG и неинвазивная). Опции: PRICO (автоподбор FiO2 по SpO2), etCO2, высокопоточная O2-терапия.'},
    {id: 'fabianncpap', name: 'Acutronic Fabian +nCPAP evolution', vendor: 'Acutronic', kind: 'neo', modes: FABIAN_NCPAP_MODES, sw: 'Instructions for Use fabian +nCPAP evolution, SW 5.1.x (англ.)', note: 'Как Fabian HFO, но без ВЧО.'},
    {id: 'fabiantherapy', name: 'Acutronic Fabian Therapy evolution', vendor: 'Acutronic', kind: 'neo', modes: FABIAN_THERAPY_MODES, sw: 'Instructions for Use fabian Therapy evolution, SW 5.1.x (англ.)', note: 'Только неинвазивная поддержка: nCPAP, DUOPAP и O2-терапия (высокий и низкий поток, HFNC — не режим ИВЛ, в список не включён).'});
})();
