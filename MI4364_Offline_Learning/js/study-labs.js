'use strict';

window.MI_STUDY_LABS = (() => {
  const interleaved = [[0, 'read'], [1, 'read'], [0, 'compute'], [1, 'compute'], [0, 'write'], [1, 'write']];
  const consecutive = [[0, 'read'], [0, 'compute'], [0, 'write'], [1, 'read'], [1, 'compute'], [1, 'write']];
  const atomic = [[0, 'atomic'], [1, 'atomic']];

  function createRace(mode = 'normal', order = 'interleaved') {
    const events = mode === 'atomic' ? atomic : order === 'consecutive' ? consecutive : interleaved;
    return { mode, events, cursor: 0, count: 0, locals: [{}, {}], log: [] };
  }

  function advanceRace(state) {
    if (state.cursor >= state.events.length) return;
    const [thread, action] = state.events[state.cursor];
    const local = state.locals[thread];
    const before = state.count;
    const prefix = `Luồng ${thread}`;
    let message;
    if (action === 'read') {
      local.before = before;
      message = `${prefix} đọc count và nhớ số ${before} để tính tiếp. Ô đếm chung vẫn là ${before}.`;
    } else if (action === 'compute') {
      local.next = local.before + 1;
      message = `${prefix} tính ${local.before} + 1 = ${local.next}. Chưa ghi vào count.`;
    } else if (action === 'write') {
      state.count = local.next;
      message = `${prefix} ghi ${local.next} vào count.${before === local.next ? ' Giá trị ghi trùng giá trị hiện tại nên một lượt tăng bị mất.' : ''}`;
    } else {
      local.before = before;
      local.next = before + 1;
      state.count = local.next;
      message = `${prefix} tăng count từ ${before} lên ${state.count}. Trong mô hình, luồng kia không thể chen vào giữa lúc đọc và lúc ghi của phép tăng Atomic này.`;
    }
    state.cursor++;
    state.log.push(message);
  }

  function renderRace(root) {
    root.innerHTML = `<div class="study-lab">
      <header class="page-intro"><p class="eyebrow">THỰC HÀNH ĐỒNG BỘ</p><h1>Mô phỏng Race Condition</h1><p>Hãy coi <code>count</code> là ô đếm của bin 0. Luồng 0 gặp byte 7, luồng 1 gặp byte 30. Với 4 bin, cả hai byte đều vào ô này. Nếu ban đầu ô bằng 0, cuối cùng nó phải bằng bao nhiêu?</p></header>
      <div class="callout lab-context">Ở chế độ Normal, bấm từng bước và dừng sau hai lượt đọc. Cả hai luồng đang nhớ số nào? Cho chạy đến hết rồi chuyển sang Atomic và thử lại. Lịch đầu minh họa một lần mất cập nhật. Trong C++ thật, đọc và ghi xung đột mà thiếu đồng bộ gây <em>data race</em> và dẫn đến hành vi không xác định.</div>
      <div class="sim-grid">
        <section class="card lab-card sim-panel">
          <div class="sim-fields">
            <label>Chế độ <select id="race-mode"><option value="normal">Normal · Không đồng bộ</option><option value="atomic">Atomic</option></select></label>
            <label id="race-order-label">Lịch minh họa <select id="race-order"><option value="interleaved">Hai luồng đọc trước khi ghi</option><option value="consecutive">Luồng 0 làm xong trước</option></select></label>
          </div>
          <div class="race-count"><p>Bộ đếm chung <code>count</code></p><strong id="race-count" class="mono"></strong><span>Kết quả kỳ vọng là 2 sau hai lượt tăng.</span></div>
          ${window.MI_PLAYBACK.controls()}
          <div class="sim-step" id="race-status" aria-live="polite"></div>
        </section>
        <section class="card lab-card sim-panel">
          <h2>Giá trị từng luồng</h2>
          <div class="table-scroll"><table class="sim-table"><thead><tr><th scope="col">Luồng</th><th scope="col">Giá trị trước cập nhật</th><th scope="col">Giá trị sau tính hoặc cập nhật</th></tr></thead><tbody id="race-locals"></tbody></table></div>
          <h3>Nhật ký thao tác</h3><ol class="race-log" id="race-log"></ol>
        </section>
      </div>
      <div class="button-row sim-links"><a class="button" href="#/lesson/race">Bài Race Condition</a><a class="button" href="#/code/atomic/histogram-atomic">Xem Atomic trong mã dự án</a><a class="button" href="#/compare">So sánh thuật toán</a></div>
    </div>`;
    const field = (id) => root.querySelector(`#race-${id}`);
    let state = createRace();

    function paint() {
      field('count').textContent = state.count;
      field('locals').innerHTML = state.locals.map((values, thread) => `<tr><th scope="row">Luồng ${thread}</th><td>${values.before ?? '—'}</td><td>${values.next ?? '—'}</td></tr>`).join('');
      field('log').innerHTML = state.log.map((message) => `<li>${message}</li>`).join('');
      const result = state.cursor === state.events.length
        ? state.count === 2 ? ' Kết quả 2. Cả hai lượt tăng có hiệu lực.' : ' Kết quả 1. Đã mất một lượt tăng.'
        : '';
      const message = state.log.at(-1) || 'Cả hai luồng sắp tăng cùng một ô. Bấm «Tiến một bước» để xem luồng đầu tiên đọc giá trị nào.';
      field('status').textContent = `Bước ${state.cursor}/${state.events.length}. ${message}${result}`;
      field('order-label').hidden = state.mode === 'atomic';
    }

    function reset() { state = createRace(field('mode').value, field('order').value); paint(); }

    const playback = window.MI_PLAYBACK.create(root, {
      advance() { advanceRace(state); paint(); },
      reset,
      done: () => state.cursor === state.events.length,
    });
    function changeMode() { playback.stop(); reset(); playback.refresh(); }
    field('mode').addEventListener('change', changeMode);
    field('order').addEventListener('change', changeMode);
    paint();
    return playback.stop;
  }

  function makeRandom(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let bits = Math.imul(seed ^ (seed >>> 15), seed | 1);
      bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
      return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateBytes(length, distribution, seed) {
    if (!Number.isInteger(length) || length < 0 || length > 4096) throw new RangeError('N phải là số nguyên từ 0 đến 4.096.');
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('Seed phải là số nguyên từ 0 đến 4.294.967.295.');
    if (!['uniform', 'skewed', 'zero', 'spread'].includes(distribution)) throw new RangeError('Mẫu phân phối chưa được hỗ trợ.');
    const random = makeRandom(seed);
    const forced = distribution === 'skewed' ? Math.floor(9 * length / 10) : 0;
    const bytes = Array.from({ length }, (_, index) => {
      if (distribution === 'zero' || index < forced) return 0;
      if (distribution === 'spread') return length < 2 ? 0 : Math.floor(255 * index / (length - 1));
      return Math.floor(random() * 256);
    });
    if (distribution === 'skewed') {
      for (let index = bytes.length - 1; index > 0; index--) {
        const other = Math.floor(random() * (index + 1));
        [bytes[index], bytes[other]] = [bytes[other], bytes[index]];
      }
    }
    return { bytes, forced };
  }

  function renderDistribution(root) {
    root.innerHTML = `<div class="study-lab">
      <header class="page-intro"><p class="eyebrow">THỰC HÀNH DỮ LIỆU</p><h1>Khám phá phân phối dữ liệu</h1><p>Giữ N và B, chọn Uniform rồi Skewed và bấm «Sinh dữ liệu» sau mỗi lần đổi. Hãy so số byte bằng 0 với số lượt vào bin 0. Vì sao hai con số có thể khác nhau?</p></header>
      <div class="sim-grid distribution-grid">
        <form class="card lab-card sim-panel sim-form" id="distribution-form" novalidate>
          <h2>Thiết lập dữ liệu</h2>
          <label>Phân phối <select id="distribution-kind"><option value="uniform">Uniform · Đều</option><option value="skewed">Skewed · Lệch về 0</option><option value="zero">Toàn số 0</option><option value="spread">Rải các mốc từ 0 đến 255</option></select></label>
          <label>Số byte N <input id="distribution-n" type="number" inputmode="numeric" min="0" max="4096" value="128" required></label>
          <label>Số bin B <input id="distribution-b" type="number" inputmode="numeric" min="1" max="256" value="16" required></label>
          <label>Hạt giống (seed) <input id="distribution-seed" type="number" inputmode="numeric" min="0" max="4294967295" value="2026" required></label>
          <div class="button-row"><button class="button primary" type="submit">Sinh dữ liệu</button><button class="button" type="button" id="distribution-new-seed">Đổi seed và sinh</button></div>
          <p class="sim-error" id="distribution-error" role="status" hidden></p>
          <p class="muted">Seed là số dùng để khởi động bộ sinh. Giữ nguyên seed, phân phối và N để gặp lại cùng dãy trên trang này. Bộ sinh C++ trong dự án sử dụng <code>std::mt19937_64</code> và <code>std::shuffle</code>, nên cùng một seed trên hai chương trình có thể cho hai dãy khác nhau.</p>
        </form>
        <div class="sim-panel">
          <section class="card lab-card sim-panel"><h2>Mẫu đã sinh</h2><p id="distribution-summary" aria-live="polite"></p><div id="distribution-bytes" class="sim-byte-list" aria-label="Các byte đầu tiên"></div><details><summary>Tần suất từng giá trị byte 0–255</summary><div id="distribution-frequencies" class="sim-byte-list"></div></details></section>
          <section class="card lab-card sim-panel"><h2>Histogram theo bin</h2><p id="distribution-hottest"></p><p class="muted">Với B = 16, cả 0 lẫn 15 đều làm tăng bin 0. Một bin nhận nhiều lượt gọi là bin nóng. Nếu nhiều luồng muốn tăng nó cùng lúc, chúng có thể phải chờ nhau. Biểu đồ đếm số lượt đến mỗi bin. Muốn biết phải chờ bao lâu cần đo chương trình C++.</p><div class="button-row"><button class="button" type="button" id="distribution-prev">Các bin trước</button><span id="distribution-page"></span><button class="button" type="button" id="distribution-next">Các bin tiếp</button></div><div class="distribution-chart" id="distribution-chart" aria-label="Số lượt cập nhật theo bin"></div></section>
        </div>
      </div>
      <div class="button-row sim-links"><a class="button" href="#/lesson/distributions">Bài sinh dữ liệu</a><a class="button" href="#/code/generator/generate-data">Xem bộ sinh dữ liệu C++</a><a class="button" href="#/compare">So sánh thuật toán</a></div>
    </div>`;
    const field = (id) => root.querySelector(`#distribution-${id}`);
    const entriesPerPage = 12;
    let page = 0;
    let counts = [];
    let maxCount = 0;

    function paintChart() {
      const start = page * entriesPerPage;
      const end = Math.min(start + entriesPerPage, counts.length);
      field('page').textContent = `Bin ${start}–${end - 1} / ${counts.length} bin`;
      field('prev').disabled = start === 0;
      field('next').disabled = end === counts.length;
      field('chart').innerHTML = counts.slice(start, end).map((count, index) => {
        const bin = start + index;
        const [low, high] = window.MI_LAB.binBounds(bin, counts.length);
        const width = maxCount ? count / maxCount * 100 : 0;
        return `<div class="distribution-bin${count > 0 && count === maxCount ? ' hottest' : ''}"><span>Bin ${bin} <small>${low}–${high}</small></span><span class="distribution-bar" aria-hidden="true"><i style="width:${width}%"></i></span><strong>${count}</strong></div>`;
      }).join('');
    }

    function renderDataset(event) {
      event?.preventDefault();
      const length = field('n').valueAsNumber;
      const binCount = field('b').valueAsNumber;
      const seed = field('seed').valueAsNumber;
      const distribution = field('kind').value;
      const error = field('error');
      const invalid = [
        [field('n'), length, 0, 4096, 'N phải là số nguyên từ 0 đến 4.096.'],
        [field('b'), binCount, 1, 256, 'B phải là số nguyên từ 1 đến 256.'],
        [field('seed'), seed, 0, 0xffffffff, 'Seed phải là số nguyên từ 0 đến 4.294.967.295.'],
      ];
      invalid.forEach(([control]) => control.removeAttribute('aria-invalid'));
      const problem = invalid.find(([, value, min, max]) => !Number.isInteger(value) || value < min || value > max);
      if (problem) {
        const [control, , , , message] = problem;
        control.setAttribute('aria-invalid', 'true');
        control.focus();
        error.textContent = message;
        error.hidden = false;
        return;
      }
      error.hidden = true;
      const { bytes, forced } = generateBytes(length, distribution, seed);
      counts = window.MI_LAB.referenceHistogram(bytes, binCount);
      const frequencies = Array(256).fill(0);
      bytes.forEach((byte) => { frequencies[byte]++; });
      const zeroNote = distribution === 'skewed' ? ` Bộ sinh dành sẵn ${forced} vị trí cho số 0. Các vị trí sinh ngẫu nhiên có thể thêm số 0 trước khi xáo trộn.` : '';
      const name = field('kind').selectedOptions[0].textContent;
      field('summary').textContent = `${name} · N=${length} · B=${binCount} · Seed ${seed} · ${frequencies[0]} byte bằng 0.${zeroNote}`;
      field('bytes').innerHTML = bytes.slice(0, 40).map((byte) => `<code>${byte}</code>`).join('') + (length > 40 ? `<span class="muted">+${length - 40} byte</span>` : '');
      if (length === 0) field('bytes').textContent = 'Dãy rỗng';
      field('frequencies').innerHTML = frequencies.map((count, byte) => `<code>${byte} × ${count}</code>`).join('');
      page = 0;
      maxCount = Math.max(...counts);
      const topBins = counts.flatMap((count, bin) => count === maxCount ? [bin] : []);
      field('hottest').textContent = length ? `Bin 0 có ${counts[0]} lượt. ${topBins.length === 1 ? `Bin nóng nhất là ${topBins[0]}` : `${topBins.length} bin đồng hạng, gồm ${topBins.slice(0, 4).join(', ')}${topBins.length > 4 ? '…' : ''}`} với ${maxCount} lượt mỗi bin. Tổng ${counts.reduce((sum, count) => sum + count, 0)} lượt.` : 'Tổng 0 lượt. Mọi bin đều bằng 0.';
      if (length) page = Math.floor(topBins[0] / entriesPerPage);
      paintChart();
    }

    field('form').addEventListener('submit', renderDataset);
    field('new-seed').addEventListener('click', () => {
      const current = field('seed').valueAsNumber;
      if (Number.isInteger(current) && current >= 0 && current <= 0xffffffff) field('seed').value = (current + 1) >>> 0;
      renderDataset();
    });
    field('prev').addEventListener('click', () => { page--; paintChart(); });
    field('next').addEventListener('click', () => { page++; paintChart(); });
    renderDataset();
  }

  return { renderRace, renderDistribution, createRace, advanceRace, generateBytes };
})();
