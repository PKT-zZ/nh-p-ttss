'use strict';

window.MI_CODE = (() => {
  const snapshot = window.MI_CODE_SNAPSHOT;
  const guide = window.MI_CODE_GUIDE;
  const fileIds = Object.keys(snapshot.files);
  const escape = (text) => String(text).replace(/[&<>"']/g, (unit) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[unit]);
  const lineLabel = ([start, end]) => (start === end ? `Dòng ${start}` : `Dòng ${start}–${end}`);
  const options = (items) => items.map(([id, name]) => `<option value="${escape(id)}">${escape(name)}</option>`).join('');

  function render(root, requestedFile, requestedEntry) {
    let fileId = fileIds.includes(requestedFile) ? requestedFile : fileIds[0];
    let entry = guide[fileId].find(({ id }) => id === requestedEntry) || guide[fileId][0];
    let full = false;

    root.innerHTML = `<div class="code-explorer">
      <header class="page-intro"><p class="eyebrow">CHƯƠNG 15</p><h1>Code Explorer</h1><p>Bắt đầu từ ví dụ nhỏ của mỗi hàm. Khi đã hình dung đầu vào và kết quả, mở chú thích bên cạnh để xem dòng mã làm công việc đó.</p></header>
      <div class="card explorer-selects">
        <label for="explorer-file">Tệp nguồn<select id="explorer-file">${options(fileIds.map((id) => [id, snapshot.files[id].path]))}</select></label>
        <label for="explorer-entry">Hàm hoặc thành phần<select id="explorer-entry"></select></label>
      </div>
      <div class="card explorer-contract" id="explorer-contract"></div>
      <div class="explorer-layout">
        <section class="card explorer-source" aria-labelledby="explorer-range">
          <div class="explorer-bar"><h2 id="explorer-range"></h2><button class="button" id="explorer-full" type="button" aria-pressed="false">Toàn bộ tệp</button></div>
          <pre id="explorer-code" tabindex="0" aria-label="Đoạn mã gốc có số dòng"><code></code></pre>
        </section>
        <section class="card explorer-notes" aria-labelledby="explorer-notes-title"><h2 id="explorer-notes-title">Đọc theo khối</h2><div id="explorer-notes"></div></section>
      </div>
      <section class="card explorer-defense" aria-labelledby="explorer-defense-title"><h2 id="explorer-defense-title">Câu hỏi khi bảo vệ</h2><div id="explorer-defense"></div><details class="explorer-status"><summary>Vị trí TV1, TV2 và TV3 trong bản mã</summary><p>Tại mốc khảo sát ${escape(snapshot.surveyed)}, CMake dùng mã của TV1 để tạo thư viện <code>histogram</code> và chương trình kiểm thử <code>test_histogram</code>. Kế hoạch nhóm giao TV2 làm Local + Merge và TV3 làm Dot Product cùng công cụ đo. Việc đối chiếu ở đây bao phủ những tệp có trong bản mã khảo sát.</p></details></section>
    </div>`;

    const element = (id) => root.querySelector(`#explorer-${id}`);
    const code = element('code').querySelector('code');

    function highlight(jump) {
      const open = [...element('notes').querySelectorAll('details[open]')];
      for (const line of code.children) {
        const number = Number(line.dataset.line);
        line.classList.toggle('is-highlighted', open.some((item) => number >= Number(item.dataset.start) && number <= Number(item.dataset.end)));
      }
      if (jump && jump.open) {
        const row = code.querySelector(`[data-line="${jump.dataset.start}"]`);
        if (!row) return;
        const pane = element('code');
        const offset = row.getBoundingClientRect().top - pane.getBoundingClientRect().top;
        if (offset < 0 || offset + 40 > pane.clientHeight) pane.scrollTop += offset - 25;
      }
    }

    function drawCode() {
      const file = snapshot.files[fileId];
      const range = full ? [1, file.lines.length] : entry.range;
      element('range').textContent = lineLabel(range);
      element('full').setAttribute('aria-pressed', String(full));
      const fragment = document.createDocumentFragment();
      const [start, end] = range;
      for (let number = start; number <= end; ++number) {
        const line = document.createElement('span');
        line.className = 'explorer-code-line';
        line.dataset.line = number;
        line.textContent = file.lines[number - 1];
        if (number > start) fragment.append('\n');
        fragment.append(line);
      }
      code.replaceChildren(fragment);
      element('code').scrollTop = 0;
      element('code').scrollLeft = 0;
      highlight(element('notes').querySelector('details[open]'));
    }

    function drawEntry() {
      const file = snapshot.files[fileId];
      element('file').value = fileId;
      element('entry').innerHTML = options(guide[fileId].map(({ id, name }) => [id, name]));
      element('entry').value = entry.id;
      element('contract').innerHTML = `<div class="explorer-contract-top"><div><p><a href="../BTL_MI4364_Histogram/${escape(file.path)}" target="_blank" rel="noopener"><code>${escape(file.path)}</code></a></p><h2>${escape(entry.name)}</h2></div><span class="pill">Mã dự án đã đối chiếu</span></div>
        <p>${escape(entry.purpose)}</p>
        <dl><div><dt>Đầu vào</dt><dd>${escape(entry.input)}</dd></div><div><dt>Đầu ra</dt><dd>${escape(entry.output)}</dd></div><div><dt>Tham số</dt><dd>${escape(entry.parameters)}</dd></div></dl>
        <details><summary>Phần này được dùng ở đâu?</summary><p>${escape(entry.callers.text)}</p><a class="text-link" href="${escape(entry.callers.href)}">${escape(entry.callers.label)}</a></details>
        <details class="explorer-status"><summary>${escape(entry.steps.title)}</summary><ol>${entry.steps.items.map((step) => `<li>${escape(step)}</li>`).join('')}</ol></details>
        <details class="explorer-status"><summary>Mốc nguồn và mã kiểm tra</summary><p>${escape(lineLabel(entry.range))} thuộc tệp gốc. Đối chiếu ngày ${escape(snapshot.surveyed)}. Tính SHA-256 trên văn bản chuẩn hóa xuống dòng LF.</p><code class="explorer-hash">${escape(file.sha256)}</code></details>`;
      element('notes').innerHTML = entry.blocks.map(([[start, end], title, paragraphs]) => `<details data-start="${start}" data-end="${end}"><summary>${escape(title)} <small>${escape(lineLabel([start, end]))}</small></summary>${paragraphs.map((paragraph, index) => `<p${index === 0 ? '' : ' class="explorer-status"'}>${escape(paragraph)}</p>`).join('')}<button type="button" class="button explorer-jump">Xem dòng mã</button></details>`).join('');
      for (const item of element('notes').querySelectorAll('details')) {
        item.addEventListener('toggle', () => highlight(item));
        item.querySelector('button').addEventListener('click', () => {
          highlight(item);
          element('code').focus({ preventScroll: true });
          element('code').scrollIntoView({ block: 'nearest' });
        });
      }
      element('defense').innerHTML = `<ul>${entry.questions.map((question) => `<li>${escape(question)}</li>`).join('')}</ul><nav class="button-row" aria-label="Học liệu liên quan">${entry.links.map(([label, href]) => `<a class="button" href="${escape(href)}">${escape(label)}</a>`).join('')}</nav>`;
      drawCode();
    }

    function choose() {
      full = false;
      history.replaceState(null, '', `#/code/${fileId}/${entry.id}`);
      drawEntry();
    }

    element('file').addEventListener('change', ({ target }) => {
      fileId = target.value;
      entry = guide[fileId][0];
      choose();
    });
    element('entry').addEventListener('change', ({ target }) => {
      entry = guide[fileId].find(({ id }) => id === target.value);
      choose();
    });
    element('full').addEventListener('click', () => {
      full = !full;
      drawCode();
    });
    drawEntry();
  }

  return { render };
})();
