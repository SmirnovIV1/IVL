// GE Aespire 7900 / Aespire View и Aespire 7100. Подключается после ge.js (использует словарь GAV).
// Источники: Aespire 7900 Technical Reference (1009-0541-000) и Aespire 7100 Technical Reference (M1110140);
// вентилятор 7900 SmartVent — та же платформа, что у старого Avance.

const GAE = Object.assign({}, GAV, {
  plimit: {en: 'Plimit', ru: 'Plimit', c: 'pmax', what: 'Предел давления, 12–100 смH2O (заводское 40). Если давление в контуре выше Plimit, аппарат сразу переходит на выдох и включает тревогу высокого давления.', note: 'Обрывает вдох, а не держит плато: в объёмном вдохе объём при этом недодаётся.'},
  pause: {en: 'Insp Pause', ru: 'Инсп. пауза', c: 'pause', what: 'Пауза в конце объёмного вдоха: Выкл или 5–60% от Твдох (заводское 10%).'},
  vt: {en: 'VT', ru: 'VT', c: 'vt', what: 'Дыхательный объём, 20–1500 мл. Аппарат досчитывает его по датчикам потока с учётом сжатия газа в контуре, свежего газа и небольших утечек (VT Compensation).', note: 'Если компенсация выключена или датчик неисправен — сообщение «VT Comp Off»: аппарат подаёт заданный объём без поправок.'},
  rr: {en: 'Rate', ru: 'ЧД', c: 'rate', what: 'Частота: 4–100 /мин в VCV и PCV, 2–60 /мин в SIMV и PSVPro (заводское 12).'},
  ie: {en: 'I:E', ru: 'I:E', c: 'ie', what: 'Соотношение вдоха и выдоха, 2:1–1:8 (заводское 1:2), в VCV и PCV.'},
  tinsp: {en: 'Tinsp', ru: 'Tинсп', c: 'ti', what: 'Время вдоха в SIMV и резервном режиме PSVPro, 0,2–5 с (заводское 1,5).'},
  win: {en: 'Trig Window', ru: 'Окно триг.', c: 'window', what: 'Часть выдоха (0–80%, заводское 25%), в которой попытка пациента запускает синхронизированный аппаратный вдох.'},
  trig: {en: 'Flow Trigger', ru: 'Триг. потока', c: 'trig', what: 'Порог триггера по потоку, 0,2–10 л/мин (заводское 2).'},
  ets: {en: 'Insp Termination', ru: 'Конец дых-я', c: 'ets', what: 'Поддерживаемый вдох заканчивается при падении потока до этого % от пикового: 5–75% (заводское 30%).'},
});
const gae = keys => keys.map(k => GAE[k]);
const AE_NOTE = 'Вентилятор 7900 SmartVent — тот же, что у старого Avance: режимы и настройки сверены с техническим руководством Aespire 7900 и руководством пользователя Avance. Русские подписи взяты как у Avance — сверьте с экраном.';

const AESPIRE_MODES = [
  {id: 'VCV', en: 'Volume Control (VCV)', ru: 'VCV', tag: 'VC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Заданный объём по времени: поток рассчитывается из VT, ЧД, I:E и паузы, объём досчитывается по датчикам потока. Попыток пациента аппарат не учитывает.',
    tips: ['Plimit обрывает вдох (по техническому руководству: при Paw > Plimit аппарат переходит на выдох) — поэтому схема s, а не d, как у Primus.', 'Если объём не доставляется 6 вдохов подряд — «VT Not Achieved»: проверьте I:E, Plimit и утечку.'],
    set: gae(['vt', 'rr', 'ie', 'pause', 'peep', 'plimit']), src: 'Aespire 7900 Technical Reference, разд. 2.4 и 4.3.4; таблица сообщений'},
  {id: 'PCV', en: 'Pressure Control (PCV)', ru: 'PCV', tag: 'PC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Давление Pinsp на время вдоха (ЧД и I:E); клапан выдоха модулирует поток, чтобы держать давление.',
    tips: ['Опция.', 'Если давление не достигается — «Pinsp Not Achieved»: проверьте контур на утечку.'],
    set: gae(['pinsp', 'rr', 'ie', 'peep', 'plimit']), src: 'Aespire 7900 Technical Reference'},
  {id: 'SIMV', en: 'SIMV (Volume)', ru: 'SIMV', tag: 'VC-IMV(1)s,s', conf: 'derived', grp: 'Перемежающиеся',
    how: 'Объёмные вдохи с частотой ЧД, синхронизированные с попыткой пациента в окне триггера; между ними спонтанные вдохи с поддержкой Pподдержки.',
    tips: ['Опция.'],
    set: gae(['vt', 'rr', 'tinsp', 'pause', 'psupp', 'peep', 'plimit', 'win', 'trig', 'ets']), src: 'Aespire 7900 Technical Reference; Avance (та же платформа)'},
  {id: 'SIMVPC', en: 'SIMV-PC', ru: 'SIMV-PC', tag: 'PC-IMV(1)s,s', conf: 'article', grp: 'Перемежающиеся',
    how: 'Аппаратные вдохи давлением Pinsp с частотой ЧД, синхронизированные в окне; вне окна — спонтанные вдохи с поддержкой.',
    tips: ['На Aespire этот режим как минимум используется как резервный для PSVPro («Backup Mode Active: SIMV-PC + PSV»).', 'Совпадает с примером «SIMV Pressure Control» GE из статьи.'],
    set: gae(['pinsp', 'rr', 'tinsp', 'psupp', 'peep', 'plimit', 'win', 'trig', 'ets']), src: 'Aespire 7900 Technical Reference, таблица сообщений'},
  {id: 'PSVPro', en: 'PSVPro', ru: 'PSVPro', tag: 'PC-CSVs', conf: 'derived', grp: 'Спонтанные',
    how: 'Поддержка давлением каждой попытки пациента. Если спонтанного вдоха нет дольше заданной задержки, включается резервный режим SIMV-PC + PSV с тревогой.',
    tips: ['Резерв по апноэ класс не меняет.', 'Опция.'],
    set: gae(['psupp', 'peep', 'win', 'trig', 'ets', 'plimit', 'bktime', 'pinsp', 'rr', 'tinsp']), src: 'Aespire 7900 Technical Reference'},
];

const AESPIRE7100_MODES = [
  {id: 'VCV', en: 'Volume Mode', ru: 'Объём', tag: 'VC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Заданный объём по времени с компенсацией податливости контура и свежего газа. Попыток пациента аппарат не учитывает.',
    tips: ['Если давление превышает Plimit, аппарат переходит на выдох (тревога «High Paw»).', 'Модель 7100 — упрощённый вентилятор: мониторинг и тревоги только на его собственной панели, режимов поддержки нет.'],
    set: gae(['vt', 'rr', 'ie', 'pause', 'peep', 'plimit']), src: 'Aespire 7100 Technical Reference (M1110140), разд. 2.5 и таблица сообщений'},
  {id: 'PCV', en: 'Pressure Mode', ru: 'Давление', tag: 'PC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Давление Pinsp на время вдоха; клапан выдоха модулирует поток, чтобы держать давление.',
    tips: ['Опция: включается в сервисном меню («Pressure Mode Enabled»).', 'Если давление не достигается — «Pinsp Not Achieved».'],
    set: gae(['pinsp', 'rr', 'ie', 'peep', 'plimit']), src: 'Aespire 7100 Technical Reference'},
];

(() => {
  const i = DEVICES.findIndex(d => d.id === 'avancecs2');
  DEVICES.splice(i + 1, 0,
    {id: 'aespire', name: 'GE Aespire 7900 / Aespire View', vendor: 'GE HealthCare', kind: 'anes', modes: AESPIRE_MODES, sw: 'Aespire 7900 Technical Reference (англ.) + руководство Avance (та же платформа 7900)', note: 'VCV — базовый режим, PCV, SIMV, SIMV-PC и PSVPro — опции. ' + AE_NOTE + ' Aestiva с вентилятором 7900 построена на той же платформе, но отдельно не проверялась.'},
    {id: 'aespire7100', name: 'GE Aespire 7100', vendor: 'GE HealthCare', kind: 'anes', modes: AESPIRE7100_MODES, sw: 'Aespire 7100 Technical Reference (англ.)', note: 'Простой вентилятор: объём и (опция) давление, без триггера и поддержки. Русские подписи сверьте с экраном.'});
})();

// ---------- GE Carestation 620 / 650 / 650c ----------
// User's Reference Manual 2076152-001 (англ.): тот же набор режимов и правила, что у Aisys CS2 (VG: от PEEP+2 до Pmax−5, ±3 за вдох;
// Pmax обрывает вдох; CPAP + PSV с минимальной частотой; PSVPro с резервом SIMV PCV).
const CS620_MANUAL = 'Carestation 620/650 User\'s Reference Manual, гл. 11 «Ventilation modes»';
const CS620_MODES = AISYS_MODES.map(m => {
  if (m.id !== 'PCVVG') return {...m, src: CS620_MANUAL + '; подписи — как у Aisys CS2 (рус.)'};
  return {
    ...m,
    set: m.set.map(s => s.c === 'ie' ? {...s, ru: 'I:E'} : s),
    src: CS620_MANUAL + '; кнопки основного экрана (TV, ЧД, I:E, ПДКВ, Рмакс) сверены по фото из заявки #2',
  };
});

// ---------- GE 9100c / 9100c NXT ----------
const G91 = {
  tv: {en: 'TV', ru: 'TV', c: 'vt', what: 'Дыхательный объём, 30–1500 мл (заводское 500).', note: 'Объём измеряется датчиком у Y-образного тройника; небольшая часть потока уходит через пневматический шунт на управление клапаном выдоха.'},
  rr: {en: 'RR', ru: 'ЧД', c: 'rate', what: 'Частота, 4–99 /мин (заводское 12).'},
  ie: {en: 'I:E', ru: 'I:E (Вдох:Выдох)', c: 'ie', what: 'Соотношение вдоха и выдоха, 2:1–1:8 (заводское 1:2). Поток вдоха аппарат рассчитывает из TV и времени вдоха.'},
  pmax: {en: 'Pmax', ru: 'Pмакс', c: 'pmax', what: 'Максимальное давление в контуре, 10–100 смH2O (заводское 40). Резервные предохранительные клапаны ограничивают давление по этой настройке; превышение даёт тревогу «Pконт высокое».'},
  peep: {en: 'PEEP', ru: 'ПДКВ', c: 'peep', what: 'Выкл или 4–25 смH2O, создаётся электронно.'},
  pinsp: {en: 'Pinsp', ru: 'Pвдох', c: 'pinsp', ref: 'peep', what: 'Давление вдоха в PCV, 5–50 смH2O (заводское 10).', note: 'Скорее всего, над ПДКВ, как у других аппаратов GE: на схеме режима Pвдох и ПДКВ показаны отдельными уровнями. Сверьте: Рпик ≈ ПДКВ + Pвдох.'},
};
const g91 = keys => keys.map(k => G91[k]);
const G9100_MODES = [
  {id: 'VCV', en: 'VCV', ru: 'VCV', tag: 'VC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Фиксированный объём: аппарат рассчитывает поток из TV и времени вдоха (ЧД и I:E). Давление растёт весь вдох и резко падает с началом выдоха. Триггера нет.',
    tips: ['Пять основных параметров меняются клавишами быстрого доступа: TV, ЧД, I:E, Pмакс, ПДКВ.', 'Pмакс — предел давления; по логике аппаратов GE вдох при его достижении прекращается. Если увидите плато на уровне Pмакс до конца вдоха — сообщите, поменяю на d.'],
    set: g91(['tv', 'rr', 'ie', 'pmax', 'peep']), src: 'Руководство по эксплуатации 9100c (рус., M1215363 Rev B), гл. 3 и 11'},
  {id: 'PCV', en: 'PCV', ru: 'PCV', tag: 'PC-CMVs', conf: 'derived', grp: 'Принудительные',
    how: 'Постоянное давление Pвдох на время вдоха (ЧД и I:E): высокий начальный поток быстро выводит давление на уровень, дальше поток снижается.',
    tips: ['Опция.'],
    set: g91(['pinsp', 'rr', 'ie', 'pmax', 'peep']), src: 'Руководство по эксплуатации 9100c (рус.), гл. 11'},
];

(() => {
  const i = DEVICES.findIndex(d => d.id === 'aespire7100');
  DEVICES.splice(i + 1, 0,
    {id: 'cs620', name: 'GE Carestation 620 / 650', vendor: 'GE HealthCare', kind: 'anes', modes: CS620_MODES, sw: 'Carestation 620/650/650c A1 User\'s Reference Manual (англ., 2076152-001)', note: 'VCV — базовый режим; на 620 часть режимов опциональна, на 650 все дополнительные режимы — опции. Режимы и правила совпадают с Aisys CS2, русские подписи даны по Aisys CS2 — сверьте с экраном.'},
    {id: 'ge9100', name: 'GE 9100c / 9100c NXT', vendor: 'GE HealthCare', kind: 'anes', modes: G9100_MODES, sw: 'Руководство по эксплуатации 9100c, ПО 1.x (рус.)', note: 'Простой наркозный аппарат: VCV и (опция) PCV, без триггера и поддержки.'});
})();
