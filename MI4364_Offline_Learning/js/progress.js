'use strict';

window.MI_PROGRESS = (() => {
  const key = 'mi4364-offline-progress';
  const format = 'MI4364_OFFLINE_LEARNING';
  const version = 1;
  const states = ['understood', 'review', 'unclear'];
  const cardStates = ['known', 'new', 'review'];
  const quizOptionCounts = new Map(window.MI_PRACTICE.quizzes.map(({ id, options }) => [id, options.length]));
  const idPattern = /^[a-z0-9][a-z0-9_-]{0,59}$/i;
  const empty = () => ({
    format, version, theme: 'light', lastLesson: null,
    lessons: {}, notes: {}, quizzes: {}, cards: {}, oral: {},
  });
  let data = empty();
  let persistent = false;
  let incompatibleSave = false;

  function isRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  function validId(value) {
    return typeof value === 'string' && idPattern.test(value)
      && !Object.prototype.hasOwnProperty.call(Object.prototype, value);
  }

  function records(value, valid) {
    if (!isRecord(value)) throw new Error('Một mục tiến độ có định dạng sai.');
    const pairs = Object.entries(value);
    if (pairs.length > 2000 || pairs.some(([id, item]) => !validId(id) || !valid(item, id))) {
      throw new Error('Một bản ghi tiến độ không hợp lệ.');
    }
    return Object.fromEntries(pairs);
  }

  function decode(text, { recoverQuizChoices = false } = {}) {
    let parsed;
    try { parsed = JSON.parse(text); }
    catch { throw new Error('Tệp không đọc được dưới dạng JSON.'); }
    if (!isRecord(parsed) || parsed.format !== format) throw new Error('Tệp này không phải bản sao lưu MI4364.');
    if (parsed.version !== version) throw new Error('Phiên bản bản sao lưu chưa được hỗ trợ.');
    if (!['light', 'dark'].includes(parsed.theme) || !(parsed.lastLesson === null || validId(parsed.lastLesson))) {
      throw new Error('Giao diện hoặc bài học gần nhất không hợp lệ.');
    }
    const data = {
      format, version, theme: parsed.theme, lastLesson: parsed.lastLesson,
      lessons: records(parsed.lessons, (item) => states.includes(item)),
      notes: records(parsed.notes, (item) => typeof item === 'string' && item.length <= 5000),
      quizzes: records(parsed.quizzes, (item) => isRecord(item) && Number.isInteger(item.choice)
        && item.choice >= 0 && item.choice <= 30 && typeof item.review === 'boolean'),
      cards: records(parsed.cards, (item) => cardStates.includes(item)),
      oral: records(parsed.oral, (item) => states.includes(item)),
    };
    const quizEntries = Object.entries(data.quizzes);
    const validChoices = quizEntries.filter(([id, { choice }]) => choice < (quizOptionCounts.get(id) ?? 31));
    if (!recoverQuizChoices && validChoices.length !== quizEntries.length) {
      throw new Error('Một đáp án đã lưu vượt quá số lựa chọn của câu hỏi.');
    }
    data.quizzes = Object.fromEntries(validChoices.map(([id, { choice, review }]) => [id, { choice, review }]));
    return data;
  }

  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      incompatibleSave = true;
      data = decode(saved, { recoverQuizChoices: true });
      incompatibleSave = false;
    }
    const probeKey = `${key}-probe`;
    localStorage.setItem(probeKey, '1');
    localStorage.removeItem(probeKey);
    persistent = true;
  } catch {
    // Khi ổ lưu bị chặn hoặc bản lưu cũ không đọc được, vẫn cho học và xuất tiến độ.
  }

  function sync() {
    if (!persistent) return;
    let saved;
    try { saved = localStorage.getItem(key); }
    catch { persistent = false; return; }
    if (saved === null) return;
    try { data = decode(saved, { recoverQuizChoices: true }); }
    catch { incompatibleSave = true; persistent = false; }
  }

  function persist() {
    if (incompatibleSave) return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
      persistent = true;
    } catch { persistent = false; }
  }

  return {
    get data() { return data; },
    get persistent() { return persistent; },
    decode,
    sync,
    encode() { return JSON.stringify(data, null, 2); },
    update(field, value, id) {
      // Đọc bản mới nhất trước khi sửa đúng một mục để các tab giữ thay đổi của nhau.
      sync();
      const record = id === undefined ? data : data[field];
      const name = id ?? field;
      const next = typeof value === 'function' ? value(record[name]) : value;
      record[name] = next;
      persist();
      return next;
    },
    replace(validatedData) {
      data = validatedData;
      incompatibleSave = false;
      persist();
    },
  };
})();
