(function () {
  "use strict";

  const threadCounts = [1, 2, 4, 8];
  const algorithms = {
    serial: "Serial",
    atomic: "Atomic",
    local: "Local + Merge"
  };
  const samples = {
    mixed: [0, 30, 128, 190, 0, 85, 171, 255],
    hot: [0, 0, 0, 0, 0, 0, 27, 0, 0, 0, 213, 0, 0, 0, 0, 0],
    spread: [0, 93, 158, 227, 16, 123, 181, 250, 31, 80, 154, 216, 48, 99, 175, 240],
    edges: [0, 1, 63, 64, 85, 86, 127, 128, 170, 171, 191, 192, 254, 255],
    empty: []
  };
  const binsPerPage = 8;

  function inRange(value, min, max) {
    return Number.isInteger(value) && value >= min && value <= max;
  }

  function partitionIndices(length, threads, policy = "blocks", chunkSize = 1) {
    if (!inRange(length, 0, 256)) throw new RangeError("N phải là số nguyên từ 0 đến 256.");
    if (!threadCounts.includes(threads)) throw new RangeError("T phải là 1, 2, 4 hoặc 8.");
    if (!["blocks", "cyclic"].includes(policy)) throw new RangeError("Kiểu chia việc không hợp lệ.");
    if (!inRange(chunkSize, 1, 256)) throw new RangeError("Mỗi nhóm phải có từ 1 đến 256 chỉ số.");
    const assignment = Array.from({ length: threads }, () => []);
    if (policy === "blocks") {
      const quotient = Math.floor(length / threads);
      const remainder = length % threads;
      let index = 0;
      for (let worker = 0; worker < threads; worker += 1) {
        const size = quotient + Number(worker < remainder);
        assignment[worker] = Array.from({ length: size }, () => index++);
      }
      return assignment;
    }
    for (let index = 0; index < length; index += 1) {
      const worker = Math.floor(index / chunkSize) % threads;
      assignment[worker].push(index);
    }
    return assignment;
  }

  function createComparison({ bytes, binCount, threads, algorithm }) {
    if (!Array.isArray(bytes) || bytes.length > 256 ||
        Array.from(bytes).some((byte) => !inRange(byte, 0, 255))) {
      throw new RangeError("Dãy nhận tối đa 256 byte nguyên từ 0 đến 255.");
    }
    if (!inRange(binCount, 1, 256)) throw new RangeError("B phải là số nguyên từ 1 đến 256.");
    if (!Object.hasOwn(algorithms, algorithm)) throw new RangeError("Thuật toán không hợp lệ.");
    if (!threadCounts.includes(threads)) throw new RangeError("T phải là 1, 2, 4 hoặc 8.");
    const activeThreads = algorithm === "serial" ? 1 : threads;
    const assignments = partitionIndices(bytes.length, activeThreads);
    return {
      algorithm,
      binCount,
      threads: activeThreads,
      bytes: [...bytes],
      assignments,
      global: Array(binCount).fill(0),
      locals: algorithm === "local" ? assignments.map(() => Array(binCount).fill(0)) : [],
      phase: bytes.length ? "count" : "done",
      round: 0,
      processed: 0,
      merged: 0,
      last: null
    };
  }

  function stepComparison(state) {
    if (state.phase === "done") return null;
    if (state.phase === "merge") {
      const worker = state.merged;
      const before = [...state.global];
      const local = state.locals[worker];
      state.global = before.map((count, bin) => count + local[bin]);
      state.merged += 1;
      state.last = { kind: "merge", worker, before, local, after: state.global };
      if (state.merged === state.threads) state.phase = "done";
      return state.last;
    }

    const events = [];
    const workersByBin = new Map();
    for (const [worker, indices] of state.assignments.entries()) {
      const index = indices[state.round];
      if (index === undefined) continue;
      const byte = state.bytes[index];
      const bin = window.MI_LAB.mapByte(byte, state.binCount);
      const target = state.algorithm === "local" ? state.locals[worker] : state.global;
      const before = target[bin];
      target[bin] += 1;
      events.push({ worker, index, byte, bin, before, after: target[bin] });
      if (state.algorithm === "atomic") {
        if (!workersByBin.has(bin)) workersByBin.set(bin, []);
        workersByBin.get(bin).push(worker);
      }
    }
    state.processed += events.length;
    state.round += 1;
    const collisions = [...workersByBin]
      .filter(([, workers]) => workers.length > 1)
      .map(([bin, workers]) => ({ bin, workers }));
    state.last = { kind: "count", events, collisions };
    if (state.processed === state.bytes.length) {
      state.phase = state.algorithm === "local" ? "merge" : "done";
    }
    return state.last;
  }

  function threadOptions(selected) {
    return threadCounts.map((count) =>
      `<option value="${count}" ${count === selected ? "selected" : ""}>${count}</option>`
    ).join("");
  }

  function getParts(root, key) {
    return Object.fromEntries(
      Array.from(root.querySelectorAll(`[data-${key}]`), (element) => [element.dataset[key], element])
    );
  }

  function threadRows(assignments, bytes, round = 0, events = []) {
    return assignments.map((indices, worker) => {
      const current = events.find((event) => event.worker === worker)?.index;
      const cells = indices.map((index, position) => {
        const classes = position < round ? "is-counted" : "";
        const text = bytes ? `[${index}] = ${bytes[index]}` : String(index);
        return `<li class="${classes}${index === current ? " is-current" : ""}" ${index === current ? 'aria-current="step"' : ""}>${text}</li>`;
      }).join("");
      return `<div class="assignment-row">
        <div><strong>Luồng ${worker}</strong><small>${indices.length} phần tử</small></div>
        ${indices.length ? `<ul class="assignment-cells" aria-label="Chỉ số của luồng ${worker}">${cells}</ul>` : '<p class="muted">Không có phần tử.</p>'}
      </div>`;
    }).join("");
  }

  function renderThreads(root) {
    root.innerHTML = `
      <div class="parallel-lab">
        <header class="lab-intro">
          <p class="eyebrow">Algorithm Lab</p>
          <h1>Chia việc cho các luồng</h1>
          <p>Thử N = 5 và T = 2. Ai nhận chỉ số 4, tức phần tử cuối cùng? Đổi T thành 8 để xem luồng nào nhận việc và luồng nào rảnh. Dù chia thế nào, cả năm chỉ số vẫn phải xuất hiện đúng một lần.</p>
        </header>
        <div class="parallel-layout">
          <form class="card parallel-card parallel-settings" data-threads="settings">
            <h2>Thiết lập</h2>
            <label for="threads-length">Số phần tử N</label>
            <input id="threads-length" data-threads="length" type="number" min="0" max="256" value="16" step="1" required>
            <label for="threads-count">Số luồng T</label>
            <select id="threads-count" data-threads="count">${threadOptions(4)}</select>
            <label for="threads-policy">Cách chia chỉ số</label>
            <select id="threads-policy" data-threads="policy">
              <option value="blocks">Khối cân bằng</option>
              <option value="cyclic">Giao từng nhóm lần lượt cho các luồng</option>
            </select>
            <div class="parallel-chunk" data-threads="chunkField" hidden>
              <label for="threads-chunk">Số chỉ số trong mỗi nhóm (chunk)</label>
              <input id="threads-chunk" data-threads="chunk" type="number" min="1" max="256" value="2" step="1" disabled required>
            </div>
            <p class="parallel-error" data-threads="error" role="status" hidden></p>
            <button class="button primary" type="submit">Chia lại chỉ số</button>
          </form>
          <section class="card parallel-card parallel-output" aria-labelledby="assignment-title">
            <div class="parallel-heading">
              <h2 id="assignment-title">Chỉ số theo luồng</h2>
              <span class="pill" data-threads="coverage"></span>
            </div>
            <p data-threads="explanation"></p>
            <div class="assignment-list" data-threads="rows"></div>
            <p class="lab-source">Trong mã Atomic, <code>schedule(static)</code> giao cho mỗi luồng tối đa một nhóm chỉ số liên tiếp, với số lượt gần đều. Thư viện OpenMP có thể chọn ranh giới khác mô phỏng. Nếu ghi rõ kích thước nhóm như <code>schedule(static, 2)</code>, các nhóm hai lượt được giao lần lượt cho các luồng rồi quay lại luồng đầu.</p>
            <div class="button-row"><a class="text-link" href="#/compare">Xem các luồng đếm Histogram</a><a class="text-link" href="#/lesson/openmp">Đọc bài OpenMP</a></div>
          </section>
        </div>
      </div>`;
    const parts = getParts(root, "threads");

    function paint() {
      const length = parts.length.valueAsNumber;
      const threads = Number(parts.count.value);
      const policy = parts.policy.value;
      const cyclic = policy === "cyclic";
      const chunkSize = cyclic ? parts.chunk.valueAsNumber : 1;
      parts.chunk.disabled = !cyclic;
      parts.chunkField.hidden = !cyclic;
      let assignments;
      try {
        assignments = partitionIndices(length, threads, policy, chunkSize);
      } catch (error) {
        parts.error.textContent = error.message;
        parts.error.hidden = false;
        return;
      }
      parts.error.hidden = true;
      const unique = new Set(assignments.flat());
      parts.coverage.textContent = `${unique.size}/${length} chỉ số khác nhau`;
      parts.explanation.textContent = cyclic
        ? `Mỗi nhóm có tối đa ${chunkSize} chỉ số liên tiếp. Mô phỏng giao mỗi nhóm cho một luồng, từ luồng 0 đến luồng ${threads - 1}, rồi quay lại luồng 0.`
        : `Mỗi luồng nhận ${Math.floor(length / threads)} phần tử${length % threads ? `, riêng ${length % threads} luồng đầu nhận thêm một phần tử để đếm hết phần dư` : ` vì ${length} chia hết cho ${threads}`}. Hai luồng xử lý cùng số phần tử vẫn có thể xong ở hai thời điểm khác nhau nếu một luồng phải chờ cập nhật ô đếm chung.`;
      parts.rows.innerHTML = threadRows(assignments);
    }

    parts.settings.addEventListener("submit", (event) => {
      event.preventDefault();
      paint();
    });
    parts.settings.addEventListener("input", paint);
    paint();
    return () => {};
  }

  function renderComparison(root) {
    root.innerHTML = `
      <div class="parallel-lab">
        <header class="lab-intro">
          <p class="eyebrow">Algorithm Lab</p>
          <h1>Serial, Atomic và Local + Merge</h1>
          <p>Chọn «Lệch về bin 0» và chạy thử Atomic. Giữ nguyên dãy, đổi sang Local + Merge rồi xem ô nào tăng trong lúc đếm và khi nào hàng kết quả chung bắt đầu tăng. Số bước ở đây giúp theo dõi thuật toán. Muốn so tốc độ, hãy đo thời gian chạy mã C++.</p>
        </header>
        <div class="parallel-layout">
          <form class="card parallel-card parallel-settings" data-compare="settings" novalidate>
            <h2>Thiết lập</h2>
            <label for="comparison-algorithm">Thuật toán</label>
            <select id="comparison-algorithm" data-compare="algorithm">
              <option value="serial">Serial</option>
              <option value="atomic" selected>Atomic</option>
              <option value="local">Local + Merge</option>
            </select>
            <label for="comparison-sample">Dãy mẫu</label>
            <select id="comparison-sample" data-compare="sample">
              <option value="mixed">Ví dụ 8 byte</option>
              <option value="hot">Lệch về bin 0</option>
              <option value="spread">Rải nhiều giá trị</option>
              <option value="edges">Giá trị sát biên</option>
              <option value="empty">Dãy rỗng</option>
              <option value="custom">Dãy tự nhập</option>
            </select>
            <label for="comparison-input">Dãy byte</label>
            <textarea id="comparison-input" data-compare="input" rows="3" spellcheck="false" aria-describedby="comparison-input-help">${samples.mixed.join(", ")}</textarea>
            <small id="comparison-input-help">Tối đa 256 byte. Giá trị từ 0 đến 255, ngăn cách bằng dấu phẩy hoặc khoảng trắng.</small>
            <label for="comparison-bins">Số bin B</label>
            <input id="comparison-bins" data-compare="binCount" type="number" min="1" max="256" value="4" step="1" required>
            <label for="comparison-threads">Số luồng T</label>
            <select id="comparison-threads" data-compare="threads">${threadOptions(4)}</select>
            <p class="parallel-error" data-compare="error" role="status" hidden></p>
            <button class="button primary" type="submit">Áp dụng và đưa về đầu</button>
            <p class="lab-source">Serial dùng một luồng. Các chế độ song song chia khối cân bằng như trong <a href="#/threads">mô phỏng chia việc</a>.</p>
          </form>
          <div class="parallel-sections">
            <section class="card parallel-card parallel-output" aria-labelledby="comparison-round-title">
              <div class="parallel-heading">
                <h2 id="comparison-round-title">Diễn tiến thuật toán</h2>
                <span class="pill" data-compare="phase"></span>
              </div>
              <p class="muted" data-compare="configuration"></p>
              ${window.MI_PLAYBACK.controls()}
              <progress class="lab-progress" data-compare="progress" aria-label="Mức độ xử lý byte"></progress>
              <p class="parallel-step" data-compare="status" role="status"></p>
              <ul class="comparison-events" data-compare="events" aria-label="Cập nhật trong bước vừa chạy" hidden></ul>
              <p class="comparison-alert" data-compare="collisions" hidden></p>
              <details>
                <summary>Phần dữ liệu theo luồng</summary>
                <div class="assignment-list" data-compare="assignments"></div>
              </details>
            </section>
            <section class="card parallel-card parallel-output" aria-labelledby="comparison-result-title">
              <div class="parallel-heading">
                <h2 id="comparison-result-title">Bộ đếm theo bin</h2>
                <div class="parallel-bin-controls" data-compare="pager" hidden>
                  <button type="button" class="button" data-compare="prevBin" aria-label="Bin trước">‹</button>
                  <span data-compare="pageLabel"></span>
                  <button type="button" class="button" data-compare="nextBin" aria-label="Bin sau">›</button>
                </div>
              </div>
              <p class="muted" data-compare="resultSummary"></p>
              <div class="comparison-scroll" tabindex="0" role="region" aria-label="Bảng bộ đếm">
                <table class="comparison-counts" data-compare="counts"></table>
              </div>
              <p data-compare="reference"></p>
            </section>
            <div class="button-row"><a href="#/lesson/atomic" class="text-link">Đọc bài Atomic</a><a href="#/lesson/local" class="text-link">Đọc bài Local + Merge</a></div>
          </div>
        </div>
      </div>`;
    const parts = getParts(root, "compare");
    let config = { bytes: samples.mixed, binCount: 4, threads: 4, algorithm: "atomic" };
    let state = createComparison(config);
    let binPage = 0;
    let pending = false;

    function paintCounts() {
      const start = binPage * binsPerPage;
      const end = Math.min(start + binsPerPage, state.binCount);
      const bins = state.global.map((_, index) => index).slice(start, end);
      const highlighted = new Set(state.last?.events?.map((event) => event.bin));
      const header = bins.map((bin) => {
        const [lower, upper] = window.MI_LAB.binBounds(bin, state.binCount);
        return `<th scope="col" class="${highlighted.has(bin) ? "is-current" : ""}">Bin ${bin}<small>${lower === upper ? lower : `${lower}–${upper}`}</small></th>`;
      }).join("");
      const row = (label, values, extra = "") =>
        `<tr class="${extra}"><th scope="row">${label}</th>${bins.map((bin) => `<td>${values[bin]}</td>`).join("")}</tr>`;
      const merge = state.last?.kind === "merge" ? state.last : null;
      const localRows = state.locals.map((counts, worker) =>
        row(`Luồng ${worker} · Local[${worker}]`, counts, merge?.worker === worker ? "is-current" : "")
      ).join("");
      const globalRow = row("Kết quả chung (Global)", state.global);
      const mergeRow = merge ? row(
        `Cộng Local[${merge.worker}]`,
        merge.after.map((after, bin) => `${merge.before[bin]} + ${merge.local[bin]} = ${after}`),
        "is-current"
      ) : "";
      const total = state.global.reduce((sum, count) => sum + count, 0);
      parts.pager.hidden = state.binCount <= binsPerPage;
      parts.prevBin.disabled = start === 0;
      parts.nextBin.disabled = end === state.binCount;
      parts.pageLabel.textContent = `${start}–${end - 1} / ${state.binCount - 1}`;
      parts.counts.innerHTML = `<thead><tr><th scope="col">Bộ đếm</th>${header}</tr></thead><tbody>${globalRow}${localRows}${mergeRow}</tbody>`;
      let mergeSummary = "";
      if (state.locals.length) {
        mergeSummary = state.bytes.length ? ` Đã cộng ${state.merged}/${state.threads} hàng đếm riêng vào kết quả.` : " Dãy rỗng nên bỏ qua gộp.";
      }
      parts.resultSummary.textContent = `Hàng kết quả chung (Global) hiện có ${total} lượt đếm.${mergeSummary}`;
      parts.reference.classList.remove("is-success", "is-error");
      if (state.phase !== "done") {
        parts.reference.textContent = "Khi đếm và gộp xong, mô phỏng sẽ so từng bin với kết quả tính độc lập theo khoảng giá trị.";
        return;
      }
      const expected = window.MI_LAB.referenceHistogram(state.bytes, state.binCount);
      const matching = state.global.filter((count, bin) => count === expected[bin]).length;
      const verified = matching === state.binCount && total === state.bytes.length;
      parts.reference.textContent = verified
        ? `Khớp ${matching}/${state.binCount} bin với tham chiếu. Tổng ${total} = N.`
        : `Khớp ${matching}/${state.binCount} bin, tổng ${total} trên N = ${state.bytes.length}.`;
      parts.reference.classList.add(verified ? "is-success" : "is-error");
    }

    function paint() {
      const last = state.last;
      const events = last?.events || [];
      const collisions = last?.collisions || [];
      parts.configuration.textContent = `${algorithms[state.algorithm]} · N = ${state.bytes.length} · B = ${state.binCount} · T = ${state.threads}`;
      parts.phase.textContent = { count: "Đếm", merge: "Gộp", done: "Hoàn tất" }[state.phase];
      parts.progress.max = Math.max(1, state.bytes.length);
      parts.progress.value = state.bytes.length ? state.processed : 1;
      if (last?.kind === "merge") {
        parts.status.textContent = `Cộng hàng của luồng ${last.worker} vào hàng kết quả chung. Mỗi cột chỉ nhận số đếm từ đúng bin tương ứng.`;
      } else if (events.length) {
        const target = state.algorithm === "local" ? "các hàng đếm riêng" : "mảng đếm chung";
        const next = state.phase === "merge" ? " Các luồng đã đếm xong phần của mình. Bước tiếp theo mới cộng các hàng riêng vào kết quả chung." : "";
        parts.status.textContent = `Lượt ${state.round} cập nhật ${target}. Đã đếm ${state.processed}/${state.bytes.length} byte.${next}`;
      } else {
        parts.status.textContent = state.bytes.length ? "Các bộ đếm bắt đầu bằng 0." : "Dãy rỗng cho B bộ đếm bằng 0.";
      }
      parts.events.hidden = events.length === 0;
      parts.events.innerHTML = events.map((event) => `<li>
        <strong>Luồng ${event.worker}</strong><span>[${event.index}] = ${event.byte} → Bin ${event.bin}</span><span>${event.before} → ${event.after}</span>
      </li>`).join("");
      parts.collisions.hidden = state.algorithm !== "atomic" || !events.length;
      parts.collisions.textContent = collisions.length
        ? `${collisions.map(({ bin, workers }) => `${workers.length} luồng cùng tăng bin ${bin} trong lượt minh họa này`).join(". ")}. Atomic bảo vệ từng phép tăng lên cùng ô. Trên máy thật, nếu các luồng đến cùng lúc, việc chờ cập nhật ô này có thể làm chúng chậm lại.`
        : "Trong lượt mô phỏng này, các luồng nhắm vào những bin khác nhau hoặc chỉ có một luồng hoạt động.";
      parts.assignments.innerHTML = threadRows(state.assignments, state.bytes, state.round, events);
      paintCounts();
    }

    function reset() {
      state = createComparison(config);
      binPage = 0;
      paint();
    }

    function advance() {
      const step = stepComparison(state);
      if (step?.events?.length) binPage = Math.floor(step.events[0].bin / binsPerPage);
      paint();
    }

    const playback = window.MI_PLAYBACK.create(root, {
      advance,
      reset,
      done: () => pending || state.phase === "done"
    });

    function showMessage(message, invalidField) {
      parts.error.hidden = !message;
      parts.error.textContent = message;
      parts.error.classList.toggle("is-error", Boolean(invalidField));
      parts.input.removeAttribute("aria-invalid");
      parts.binCount.removeAttribute("aria-invalid");
      if (invalidField) invalidField.setAttribute("aria-invalid", "true");
    }

    parts.settings.addEventListener("submit", (event) => {
      event.preventDefault();
      let bytes;
      try {
        bytes = window.MI_LAB.parseBytes(parts.input.value);
      } catch (error) {
        showMessage(error.message, parts.input);
        parts.input.focus();
        return;
      }
      const binCount = parts.binCount.valueAsNumber;
      if (!inRange(binCount, 1, 256)) {
        showMessage("B phải là số nguyên từ 1 đến 256.", parts.binCount);
        parts.binCount.focus();
        return;
      }
      pending = false;
      playback.stop();
      config = { bytes, binCount, threads: Number(parts.threads.value), algorithm: parts.algorithm.value };
      showMessage("");
      reset();
      playback.refresh();
    });
    parts.settings.addEventListener("input", (event) => {
      if (event.target === parts.sample) {
        if (parts.sample.value === "custom") {
          parts.input.focus();
          return;
        }
        parts.input.value = samples[parts.sample.value].join(", ");
      }
      if (event.target === parts.input) parts.sample.value = "custom";
      parts.threads.disabled = parts.algorithm.value === "serial";
      pending = true;
      playback.stop();
      playback.refresh();
      showMessage("Bấm «Áp dụng và đưa về đầu» để dùng thiết lập mới.");
    });
    for (const [button, direction] of [[parts.prevBin, -1], [parts.nextBin, 1]]) {
      button.addEventListener("click", () => {
        binPage += direction;
        paintCounts();
      });
    }

    paint();
    playback.refresh();
    return playback.stop;
  }

  function render(root, page) {
    return page === "threads" ? renderThreads(root) : renderComparison(root);
  }

  window.MI_COMPARISON = { render, partitionIndices, createComparison, stepComparison };
}());
