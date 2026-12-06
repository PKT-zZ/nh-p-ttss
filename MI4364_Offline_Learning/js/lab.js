(function () {
  "use strict";

  const byteValues = 256;
  const maxInputLength = 256;
  const binsPerPage = 12;
  const inputsPerPage = 24;
  const presets = {
    example: [0, 30, 128, 190, 255],
    boundaries: [0, 1, 127, 128, 254, 255],
    spread: [0, 20, 33, 55, 68, 100, 113, 127, 128, 141, 168, 186, 196, 224, 240, 255],
    skewed: [0, 0, 27, 0, 0, 0, 0, 0, 0, 0, 0, 213, 0, 0, 0, 0],
    empty: []
  };

  function parseBytes(raw) {
    const trimmed = raw.trim();
    const sequence = trimmed.startsWith("[") && trimmed.endsWith("]")
      ? trimmed.slice(1, -1).trim()
      : trimmed;
    if (!sequence) return [];

    const tokens = sequence.split(/\s*,\s*|\s+/u);
    if (tokens.length > maxInputLength) {
      throw new Error(`Mô phỏng nhận tối đa ${maxInputLength} byte mỗi lượt.`);
    }
    return tokens.map((token, index) => {
      if (!/^\d+$/.test(token) || Number(token) >= byteValues) {
        throw new Error(`Phần tử thứ ${index + 1} phải là số nguyên từ 0 đến 255.`);
      }
      return Number(token);
    });
  }

  function mapByte(byte, binCount) {
    return Math.floor(byte * binCount / byteValues);
  }

  function binBounds(bin, binCount) {
    const lower = Math.ceil(bin * byteValues / binCount);
    const upper = Math.ceil((bin + 1) * byteValues / binCount) - 1;
    return [lower, upper];
  }

  function referenceHistogram(bytes, binCount, length = bytes.length) {
    const frequencies = Array(byteValues).fill(0);
    for (let index = 0; index < length; index += 1) {
      frequencies[bytes[index]] += 1;
    }
    return Array.from({ length: binCount }, (_, bin) => {
      const [lower, upper] = binBounds(bin, binCount);
      let count = 0;
      for (let value = lower; value <= upper; value += 1) {
        count += frequencies[value];
      }
      return count;
    });
  }

  function render(root) {
    root.innerHTML = `
      <div class="histogram-lab">
        <header class="lab-intro">
          <p class="eyebrow">Algorithm Lab</p>
          <h1>Histogram Visualizer</h1>
          <p>Ở dãy mẫu, hai byte đầu là 0 và 30. Với 4 bin, ô đầu chứa các giá trị từ 0 đến 63. Trước khi bấm hai bước, hãy đoán ô đó sẽ hiện số nào. Sau đó xem byte 128 làm thay đổi ô nào.</p>
        </header>

        <div class="lab-layout">
          <form class="card lab-card lab-setup" data-lab="setup" novalidate>
            <h2>Thiết lập dữ liệu</h2>
            <label for="lab-preset">Dãy mẫu</label>
            <select id="lab-preset" data-lab="preset">
              <option value="example">Ví dụ 5 byte</option>
              <option value="boundaries">Giá trị sát biên</option>
              <option value="spread">Dãy rải đều</option>
              <option value="skewed">Dãy lệch về 0</option>
              <option value="empty">Dãy rỗng</option>
              <option value="custom">Dãy tự nhập</option>
            </select>
            <label for="lab-input">Các giá trị byte</label>
            <textarea id="lab-input" data-lab="input" rows="3" spellcheck="false" aria-describedby="lab-input-help"></textarea>
            <small id="lab-input-help">0–255, cách nhau bằng dấu phẩy hoặc khoảng trắng. Tối đa 256 byte. Có thể để trống.</small>
            <label for="lab-bin-count">Số bin (B)</label>
            <input id="lab-bin-count" data-lab="binCount" type="number" min="1" max="256" step="1" inputmode="numeric" value="4" required>
            <p class="lab-form-message" data-lab="formMessage" aria-live="polite" hidden></p>
            <button class="button primary" type="submit">Áp dụng dữ liệu</button>
            <details class="lab-tip">
              <summary>Gợi ý thử nghiệm</summary>
              <p>Nhập dãy 85, 86, 170, 171 và đặt B = 3. Dự đoán kết quả trước khi chạy. Byte 85 chạm cuối khoảng đầu tiên, còn 86 đã sang khoảng tiếp theo. Ba bộ đếm cuối cùng phải là [1, 2, 1].</p>
            </details>
          </form>

          <div class="lab-work">
            <section class="card lab-card" aria-labelledby="lab-step-title">
              <div class="lab-card-heading">
                <h2 id="lab-step-title">Theo dõi từng bước</h2>
                <span class="lab-badge" data-lab="progressLabel"></span>
              </div>
              <progress class="lab-progress" data-lab="progress" aria-label="Số byte đã xử lý"></progress>
              <div class="lab-controls" aria-label="Điều khiển mô phỏng" role="group">
                <button class="button primary" type="button" data-lab="step">Tiến một bước</button>
                <button class="button" type="button" data-lab="play">Chạy tự động</button>
                <button class="button" type="button" data-lab="pause">Tạm dừng</button>
                <button class="button" type="button" data-lab="reset">Đặt lại</button>
                <label class="lab-speed">Tốc độ
                  <select data-lab="speed">
                    <option value="1500">Chậm · 1,5 s/bước</option>
                    <option value="800" selected>Vừa · 0,8 s/bước</option>
                    <option value="300">Nhanh · 0,3 s/bước</option>
                  </select>
                </label>
              </div>
              <div class="lab-input-line">
                <h3>Dãy đầu vào <span data-lab="inputLength"></span></h3>
                <div class="lab-pagination" data-lab="inputPager" hidden>
                  <button class="button lab-page-button" type="button" data-lab="previousInput" aria-label="Xem các byte trước">‹</button>
                  <span data-lab="inputPage"></span>
                  <button class="button lab-page-button" type="button" data-lab="nextInput" aria-label="Xem các byte sau">›</button>
                </div>
              </div>
              <ol class="lab-bytes" aria-label="Các byte đầu vào" data-lab="bytes"></ol>
              <p class="lab-no-bytes" data-lab="emptyText" hidden>Dãy rỗng []. Bộ đếm của mọi bin đều bằng 0.</p>
              <div class="lab-formula">
                <code data-lab="formula"></code>
                <p data-lab="stepText"></p>
              </div>
              <div class="lab-sr-only" data-lab="announcement" role="status"></div>
            </section>

            <section class="card lab-card" aria-labelledby="lab-result-title">
              <div class="lab-card-heading">
                <h2 id="lab-result-title">Bộ đếm Histogram</h2>
                <div class="lab-pagination" data-lab="binPager" hidden>
                  <button class="button lab-page-button" type="button" data-lab="previousBin" aria-label="Xem các bin trước">‹</button>
                  <span data-lab="binPage"></span>
                  <button class="button lab-page-button" type="button" data-lab="nextBin" aria-label="Xem các bin sau">›</button>
                </div>
              </div>
              <p class="lab-result-caption" data-lab="scale"></p>
              <ol class="lab-bins" aria-label="Bộ đếm và khoảng byte của các bin" data-lab="bins"></ol>
              <div class="lab-reference" data-lab="referenceBox">
                <strong data-lab="reference"></strong>
                <details>
                  <summary>Cách đối chiếu</summary>
                  <p>Để kiểm tra bằng một cách khác, mô phỏng ghi lại số lần gặp từng giá trị từ 0 đến 255. Chẳng hạn với 4 bin, cộng các tần số của 0 đến 63 sẽ cho số đếm tham chiếu của bin 0. Với bin k bất kỳ, lấy khoảng từ <code>⌈256 × k / B⌉</code> đến <code>⌈256 × (k + 1) / B⌉ − 1</code>. Nếu kết quả ở một ô khác với cách đếm từng byte, hãy tìm giá trị sát ranh giới hai khoảng.</p>
                </details>
              </div>
            </section>

            <p class="lab-source">Mô hình tuần tự dùng công thức trong <code>src/histogram_serial.cpp</code>. Dãy mẫu được chọn để minh họa. <a href="#/lesson/serial">Đọc bài Histogram tuần tự</a>.</p>
          </div>
        </div>
      </div>
    `;

    const items = Object.fromEntries(
      [...root.querySelectorAll("[data-lab]")].map((element) => [element.dataset.lab, element])
    );
    const state = {
      bytes: presets.example,
      binCount: 4,
      counts: [],
      cursor: 0,
      inputPage: 0,
      binPage: 0,
      timer: null,
      running: false,
      pending: false
    };

    function announce(message) {
      items.announcement.textContent = message;
    }

    function resetCounts() {
      state.counts = Array(state.binCount).fill(0);
      state.cursor = 0;
      state.inputPage = 0;
      state.binPage = 0;
    }

    function refreshControls() {
      const finished = state.cursor >= state.bytes.length;
      items.step.disabled = finished || state.running || state.pending;
      items.play.disabled = items.step.disabled;
      items.pause.disabled = !state.running;
      items.reset.disabled = state.cursor === 0 && !state.running;
    }

    function renderInputs() {
      const start = state.inputPage * inputsPerPage;
      const end = Math.min(start + inputsPerPage, state.bytes.length);
      items.inputLength.textContent = `· ${state.bytes.length} byte`;
      items.emptyText.hidden = state.bytes.length > 0;
      items.bytes.hidden = state.bytes.length === 0;
      items.inputPager.hidden = state.bytes.length <= inputsPerPage;
      items.inputPage.textContent = `${start + 1}–${end} / ${state.bytes.length}`;
      items.previousInput.disabled = start === 0;
      items.nextInput.disabled = end === state.bytes.length;
      items.bytes.replaceChildren();
      items.bytes.start = start + 1;
      for (let index = start; index < end; index += 1) {
        const chip = document.createElement("li");
        const active = index === state.cursor - 1;
        const processed = index < state.cursor;
        const byte = state.bytes[index];
        chip.className = "lab-byte";
        chip.classList.toggle("is-processed", processed);
        chip.classList.toggle("is-active", active);
        if (active) chip.setAttribute("aria-current", "step");
        chip.textContent = String(byte);
        chip.title = processed
          ? `Byte thứ ${index + 1}: ${byte} → bin ${mapByte(byte, state.binCount)}`
          : `Byte thứ ${index + 1}: ${byte} · chưa xử lý`;
        items.bytes.append(chip);
      }
    }

    function renderHistogram(activeBin) {
      const start = state.binPage * binsPerPage;
      const end = Math.min(start + binsPerPage, state.binCount);
      const peak = Math.max(...state.counts);
      const expected = referenceHistogram(state.bytes, state.binCount, state.cursor);
      const matching = state.counts.filter((count, bin) => count === expected[bin]).length;
      const total = state.counts.reduce((sum, count) => sum + count, 0);
      items.binPager.hidden = state.binCount <= binsPerPage;
      items.binPage.textContent = `${start}–${end - 1} / ${state.binCount - 1}`;
      items.previousBin.disabled = start === 0;
      items.nextBin.disabled = end === state.binCount;
      items.scale.textContent = `${state.binCount} bin · Tổng ${total} lượt đếm · Mốc chiều cao biểu đồ ${Math.max(1, peak)}`;
      items.reference.textContent = matching === state.binCount
        ? `Khớp ${matching}/${state.binCount} bin với phép tính tham chiếu.`
        : `Lệch ${state.binCount - matching}/${state.binCount} bin so với phép tính tham chiếu.`;
      items.referenceBox.classList.toggle("is-mismatch", matching !== state.binCount);
      items.bins.replaceChildren();
      items.bins.start = start + 1;
      for (let bin = start; bin < end; bin += 1) {
        const card = document.createElement("li");
        const [lower, upper] = binBounds(bin, state.binCount);
        const count = state.counts[bin];
        const interval = lower === upper ? String(lower) : `${lower}–${upper}`;
        const fraction = peak ? count / peak : 0;
        card.className = "lab-bin";
        card.classList.toggle("is-active", bin === activeBin);
        card.innerHTML = `
          <strong class="lab-count">${count}<span class="lab-sr-only"> lượt đếm</span></strong>
          <span class="lab-bar-track" aria-hidden="true"><span class="lab-bar" style="--lab-fill: ${fraction}"></span></span>
          <span class="lab-bin-label">Bin ${bin}</span>
          <small class="lab-bin-interval">${interval}</small>
        `;
        card.title = `Bin ${bin}: byte ${interval}; đếm ${count}, tham chiếu ${expected[bin]}`;
        items.bins.append(card);
      }
    }

    function paint() {
      const processed = state.cursor > 0;
      const byte = state.bytes[state.cursor - 1];
      const bin = processed ? mapByte(byte, state.binCount) : null;
      items.progress.max = Math.max(1, state.bytes.length);
      items.progress.value = state.bytes.length ? state.cursor : 1;
      items.progressLabel.textContent = `${state.cursor} / ${state.bytes.length} byte`;
      if (processed) {
        const count = state.counts[bin];
        items.formula.textContent = `⌊${byte} × ${state.binCount} / 256⌋ = ⌊${byte * state.binCount} / 256⌋ = ${bin}`;
        items.stepText.textContent = `Byte thứ ${state.cursor} (${byte}) vào bin ${bin}. Bộ đếm tăng từ ${count - 1} lên ${count}.`;
      } else {
        items.formula.textContent = `bin = ⌊x × ${state.binCount} / 256⌋`;
        items.stepText.textContent = state.bytes.length
          ? `Đã khởi tạo ${state.binCount} bộ đếm về 0. Bấm «Tiến một bước» để xử lý byte đầu tiên.`
          : `Dãy rỗng trả về ${state.binCount} bộ đếm có giá trị 0.`;
      }
      renderInputs();
      renderHistogram(bin);
      refreshControls();
    }

    function stop() {
      clearTimeout(state.timer);
      state.timer = null;
      state.running = false;
      refreshControls();
    }

    function advance() {
      const byte = state.bytes[state.cursor];
      const bin = mapByte(byte, state.binCount);
      state.counts[bin] += 1;
      state.inputPage = Math.floor(state.cursor / inputsPerPage);
      state.binPage = Math.floor(bin / binsPerPage);
      state.cursor += 1;
      paint();
    }

    function tick() {
      if (!state.running) return;
      advance();
      if (state.cursor === state.bytes.length) {
        stop();
        announce(`Đã xử lý toàn bộ dãy. ${items.reference.textContent}`);
        return;
      }
      state.timer = setTimeout(tick, Number(items.speed.value));
    }

    function showFormMessage(message, invalidField) {
      items.formMessage.textContent = message;
      items.formMessage.hidden = !message;
      items.formMessage.classList.toggle("is-error", Boolean(invalidField));
      items.input.removeAttribute("aria-invalid");
      items.binCount.removeAttribute("aria-invalid");
      if (invalidField) invalidField.setAttribute("aria-invalid", "true");
    }

    function markPending() {
      state.pending = true;
      stop();
      showFormMessage("Bấm «Áp dụng dữ liệu» để chạy cấu hình mới.");
    }

    function applyInput() {
      let bytes;
      try {
        bytes = parseBytes(items.input.value);
      } catch (error) {
        showFormMessage(error.message, items.input);
        items.input.focus();
        return;
      }
      const binCount = items.binCount.valueAsNumber;
      if (!Number.isInteger(binCount) || binCount < 1 || binCount > byteValues) {
        showFormMessage("Số bin phải là số nguyên từ 1 đến 256.", items.binCount);
        items.binCount.focus();
        return;
      }
      state.bytes = bytes;
      state.binCount = binCount;
      state.pending = false;
      stop();
      resetCounts();
      showFormMessage("");
      paint();
      announce(`Đã áp dụng ${bytes.length} byte và ${binCount} bin.`);
    }

    items.input.value = presets.example.join(", ");
    resetCounts();
    paint();

    items.setup.addEventListener("submit", (event) => {
      event.preventDefault();
      applyInput();
    });
    items.preset.addEventListener("change", () => {
      if (items.preset.value === "custom") {
        items.input.focus();
        return;
      }
      items.input.value = presets[items.preset.value].join(", ");
      markPending();
      applyInput();
    });
    items.input.addEventListener("input", () => {
      items.preset.value = "custom";
      markPending();
    });
    items.binCount.addEventListener("input", markPending);
    items.step.addEventListener("click", () => {
      advance();
      const result = state.cursor === state.bytes.length ? ` ${items.reference.textContent}` : "";
      announce(`${items.stepText.textContent}${result}`);
    });
    items.play.addEventListener("click", () => {
      state.running = true;
      announce("Đang chạy tự động.");
      tick();
      if (state.running) items.pause.focus();
    });
    items.pause.addEventListener("click", () => {
      stop();
      items.play.focus();
      announce(`Đã tạm dừng sau ${state.cursor} byte.`);
    });
    items.reset.addEventListener("click", () => {
      stop();
      resetCounts();
      paint();
      if (!items.step.disabled) items.step.focus();
      announce("Đã đưa các bộ đếm về 0.");
    });
    items.speed.addEventListener("change", () => {
      if (!state.running) return;
      clearTimeout(state.timer);
      state.timer = setTimeout(tick, Number(items.speed.value));
    });
    items.previousInput.addEventListener("click", () => {
      state.inputPage -= 1;
      renderInputs();
    });
    items.nextInput.addEventListener("click", () => {
      state.inputPage += 1;
      renderInputs();
    });
    items.previousBin.addEventListener("click", () => {
      state.binPage -= 1;
      paint();
    });
    items.nextBin.addEventListener("click", () => {
      state.binPage += 1;
      paint();
    });

    return stop;
  }

  window.MI_LAB = { render, parseBytes, mapByte, binBounds, referenceHistogram };
}());
