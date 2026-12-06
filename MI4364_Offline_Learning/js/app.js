'use strict';

(() => {
  const lessons = [...window.MI_LESSONS].sort((left, right) => left.number - right.number);
  const roadmap = window.MI_ROADMAP;
  const { quizzes, cards, oral } = window.MI_PRACTICE;
  const progress = window.MI_PROGRESS;
  const byId = Object.assign(Object.create(null), Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson])));
  const main = document.getElementById('main');
  const search = document.getElementById('search');
  const results = document.getElementById('search-results');
  const theme = document.getElementById('theme');
  const menu = document.getElementById('menu');
  const scrim = document.getElementById('scrim');
  let disposePage = () => {};
  let toastTimer;

  const labViews = [
    ['lab', 'Mô phỏng Histogram', 'Chọn một byte, đoán nó thuộc khoảng nào rồi xem ô đếm tương ứng tăng lên.'],
    ['race', 'Mô phỏng Race Condition', 'Cho hai luồng cùng tăng một ô từ 0. Thử đoán khi nào kết quả là 1, khi nào là 2.'],
    ['compare', 'So sánh Serial, Atomic và Local + Merge', 'Giữ cùng dãy byte khi đổi phương án. Theo dõi bộ đếm chung, bộ đếm riêng và bước gộp.'],
    ['threads', 'Phân chia công việc cho luồng', 'Thử chia 5 phần tử cho 2 luồng và tìm luồng xử lý phần tử cuối.'],
    ['distribution', 'Khám phá phân phối dữ liệu', 'Giữ nguyên số byte rồi đổi từ dữ liệu đều sang dữ liệu lệch. Bin nào được tăng nhiều nhất?'],
  ];
  const labPages = new Set(labViews.map(([id]) => id));
  const nav = [
    { label: 'Học tập', pages: [['', 'Tổng quan', 'grid'], ['roadmap', 'Lộ trình học', 'map']] },
    { label: 'Thực hành', pages: [['labs', 'Algorithm Lab', 'bars'], ['code', 'Code Explorer', 'book']] },
    { label: 'Luyện tập', pages: [['quiz', 'Trắc nghiệm', 'check'], ['cards', 'Flashcards', 'cards'], ['oral', 'Vấn đáp', 'voice'], ['defense-tv1', 'Bảo vệ TV1', 'target']] },
    { label: 'Cá nhân', pages: [['progress', 'Tiến độ học tập', 'progress']] },
  ];
  const labels = Object.assign(Object.create(null), Object.fromEntries(nav.flatMap(({ pages }) => pages.map(([id, label]) => [id, label]))));
  labViews.forEach(([id, title]) => { labels[id] = title; });
  const states = { understood: 'Đã hiểu', review: 'Cần ôn lại', unclear: 'Chưa hiểu' };
  const cardStates = { known: 'Đã thuộc', new: 'Chưa thuộc', review: 'Cần ôn lại' };
  const icons = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    map: '<path d="M4 19V7m8 12V3m8 16v-8M2 19h20"/><circle cx="4" cy="7" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="20" cy="11" r="2"/>',
    bars: '<path d="M3 20h18M6 16v-5m6 5V4m6 12V8"/>',
    check: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 11 2 2 5-5m-7 9h8"/>',
    cards: '<rect x="6" y="7" width="15" height="13" rx="2"/><path d="M3 16V6a2 2 0 0 1 2-2h12m-7 8h7m-7 4h4"/>',
    voice: '<path d="M20 14a3 3 0 0 1-3 3H9l-5 4v-6a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3zM7 8h9m-9 4h6"/>',
    progress: '<circle cx="12" cy="12" r="8"/><path d="M12 4v8h8"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
    moon: '<path d="M20 15.7A8.2 8.2 0 0 1 8.3 4 8.5 8.5 0 1 0 20 15.7Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    book: '<path d="M12 6v14M3 4h4c3 0 5 2 5 2s2-2 5-2h4v14h-4c-3 0-5 2-5 2s-2-2-5-2H3z"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  };

  function icon(name) {
    return `<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  }

  function html(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  function normalize(value) {
    return String(value).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').replace(/\s+/g, ' ').trim();
  }

  function plain(markup) {
    const template = document.createElement('template');
    template.innerHTML = markup.replace(/<[^>]+>/g, ' ');
    return template.content.textContent;
  }

  function lessonLink(id) { return `#/lesson/${id}`; }
  function list(items) { return `<ul>${items.map((item) => `<li>${html(item)}</li>`).join('')}</ul>`; }
  function lessonCount(items) { return items.filter((lesson) => progress.data.lessons[lesson.id] === 'understood').length; }
  function quizAnswer(item) {
    const answer = progress.data.quizzes[item.id];
    return answer && answer.choice < item.options.length ? answer : undefined;
  }
  function weakItems() {
    const flagged = (value) => ['review', 'unclear'].includes(value);
    return [
      ...lessons.filter(({ id }) => flagged(progress.data.lessons[id])).map((item) => ({ lesson: item.id, title: item.title, type: states[progress.data.lessons[item.id]], path: lessonLink(item.id) })),
      ...quizzes.filter((item) => quizAnswer(item)?.review).map((item) => ({ lesson: item.lesson, title: item.question, type: 'Trắc nghiệm', path: `#/quiz/${item.lesson}/${item.id}` })),
      ...cards.filter(({ id }) => ['new', 'review'].includes(progress.data.cards[id])).map((item) => ({ lesson: item.lesson, title: item.front, type: 'Flashcard', path: `#/cards/${item.lesson}/${item.id}` })),
      ...oral.filter(({ id }) => flagged(progress.data.oral[id])).map((item) => ({ lesson: item.lesson, title: item.question, type: 'Vấn đáp', path: `#/oral/${item.lesson}/${item.id}` })),
    ];
  }

  function notice(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
  }

  function refreshStorageWarning() {
    document.getElementById('storage-warning').hidden = progress.persistent;
  }

  function save(field, value, id) {
    const stored = progress.update(field, value, id);
    refreshStorageWarning();
    return stored;
  }

  function applyTheme() {
    const dark = progress.data.theme === 'dark';
    document.documentElement.dataset.theme = progress.data.theme;
    theme.innerHTML = icon(dark ? 'sun' : 'moon');
    theme.setAttribute('aria-label', dark ? 'Bật giao diện sáng' : 'Bật giao diện tối');
    theme.setAttribute('aria-pressed', String(dark));
  }

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    scrim.hidden = !open;
    if (open) document.querySelector('#navigation a')?.focus();
  }

  function sidebar(page, lesson) {
    const active = page === 'lesson' ? 'roadmap' : labPages.has(page) ? 'labs' : page;
    document.getElementById('navigation').innerHTML = nav.map(({ label, pages }) => `<div class="nav-group"><p>${label}</p>${pages.map(([id, label, symbol]) => `
      <a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span></a>
      ${id === 'roadmap' && active === 'roadmap' ? `<div class="chapter-menu">${lessons.map((item) => `<a href="${lessonLink(item.id)}" ${item.id === lesson ? 'aria-current="location"' : ''}><span>${item.number}</span>${html(item.title)}</a>`).join('')}</div>` : ''}
      ${id === 'labs' && active === 'labs' ? `<div class="chapter-menu">${labViews.map(([route, label]) => `<a href="#/${route}" ${route === page ? 'aria-current="location"' : ''}>${html(label)}</a>`).join('')}</div>` : ''}`).join('')}</div>`).join('');
  }

  function intro(title, description, eyebrow = '') {
    return `<header class="page-intro">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${html(title)}</h1><p>${html(description)}</p></header>`;
  }

  function heroGraphic() {
    const columns = [22, 36, 55, 85, 66, 40, 24, 13];
    return `<div class="hero-graphic" aria-hidden="true"><div class="hero-plot"><div class="plot-label mono">H[bin]</div><div class="plot-bars">${columns.map((height, i) => `<div class="plot-column" style="--height:${height}%;--order:${i}"><i></i><b>${i}</b></div>`).join('')}</div><div class="plot-formula mono">bin = ⌊ x × B / 256 ⌋</div></div></div>`;
  }

  function stat(iconName, label, value, suffix, style) {
    return `<div class="card metric"><span class="metric-icon ${style}">${icon(iconName)}</span><div><span class="metric-label">${label}</span><strong>${value}</strong> <span class="metric-suffix">${suffix}</span></div></div>`;
  }

  function dashboard() {
    const completed = lessonCount(lessons);
    const tv1 = lessons.filter((item) => item.tv1);
    const weak = new Set(weakItems().map((item) => item.lesson)).size;
    const percent = Math.round(completed / lessons.length * 100);
    const last = byId[progress.data.lastLesson];
    const next = (last && progress.data.lessons[last.id] !== 'understood' && last) || lessons.find((item) => progress.data.lessons[item.id] !== 'understood') || last || lessons[0];
    const tried = quizzes.filter(quizAnswer).length + oral.filter(({ id }) => progress.data.oral[id]).length;
    main.innerHTML = `
      <section class="hero">
        <div class="hero-content"><p class="hero-label">KHÔNG GIAN ÔN TẬP · MI4364</p><h1>Tính toán<br> song song</h1><p>Hiểu cách Histogram hoạt động, đọc mã OpenMP và luyện giải thích các lựa chọn thiết kế khi bảo vệ.</p>
        <div class="button-row"><a class="button hero-action" href="${lessonLink(next.id)}">${last ? 'Tiếp tục học' : 'Bắt đầu học'}</a><a class="button hero-secondary" href="#/roadmap">Xem lộ trình</a></div></div>${heroGraphic()}
      </section>
      <div class="metrics" aria-label="Tiến độ hiện tại">
        ${stat('book', 'Bài đã hiểu', `${completed}/${lessons.length}`, `bài · ${percent}%`, 'violet')}
        ${stat('target', 'Trọng tâm TV1', `${lessonCount(tv1)}/${tv1.length}`, 'bài', 'blue')}
        ${stat('check', 'Câu đã luyện', tried, 'câu', 'green')}
        ${stat('progress', 'Chủ đề cần ôn', weak, 'chủ đề', 'amber')}
      </div>
      <div class="section-line"><h2>Học và thực hành</h2><a class="text-link" href="#/roadmap">${roadmap.reduce((sum, part) => sum + part.chapters.length, 0)} chương trong lộ trình</a></div>
      <div class="feature-grid">
        <section class="card study-card"><span class="feature-icon violet">${icon('book')}</span><p class="eyebrow">${last ? 'TIẾP TỤC HỌC' : 'BÀI HỌC ĐẦU TIÊN'}</p><h3>${html(next.title)}</h3><p>${html(next.description)}</p><div class="feature-bottom"><a class="button primary" href="${lessonLink(next.id)}">Mở bài học</a><span class="muted">${next.minutes} phút</span></div></section>
        <section class="card lab-feature"><span class="feature-icon blue">${icon('bars')}</span><p class="eyebrow">ALGORITHM LAB</p><h3>Mô phỏng Histogram</h3><p>Xem byte 0 và byte 30 cùng làm tăng một ô đếm. Sau đó thử hai luồng để thấy vì sao phép tăng cần đồng bộ.</p><div class="feature-bottom button-row"><a class="button" href="#/lab">Mở mô phỏng</a><a class="text-link" href="#/labs">Các bài thực hành</a></div><div class="mini-histogram" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></section>
      </div>
      <div class="section-line"><h2>Bản đồ kiến thức</h2></div>
      <div class="card knowledge"><a href="${lessonLink('parallel')}">Luồng và bộ nhớ chung</a><span aria-hidden="true">›</span><a href="${lessonLink('openmp')}">OpenMP</a><span aria-hidden="true">›</span><a href="${lessonLink('histogram')}">Histogram</a><span aria-hidden="true">›</span><a href="${lessonLink('serial')}">Serial</a><span aria-hidden="true">›</span><a href="${lessonLink('atomic')}">Race và Atomic</a></div>`;
  }

  function showRoadmap() {
    let number = 0;
    main.innerHTML = `${intro('Lộ trình học', `${lessons.length} bài có thể học ngay. Ở những chương đang chuẩn bị, bạn có thể mở phần đã học được qua liên kết bên dưới tên chương.`)}
      <div class="roadmap-grid">${roadmap.map(({ title, chapters }) => `<section class="card roadmap-card"><h2>${html(title)}</h2><ol>${chapters.map((chapter) => {
        const lesson = byId[chapter.lesson];
        const related = chapter.reading;
        const status = lesson && progress.data.lessons[lesson.id];
        const marker = `<span class="chapter-number ${lesson ? 'ready' : ''}">${String(++number).padStart(2, '0')}</span>`;
        const title = html(chapter.title);
        return `<li ${lesson ? 'class="available"' : ''}>${marker}<div>${lesson ? `<a href="${lessonLink(lesson.id)}">${title}</a>` : title}${related ? `<small><a class="text-link" href="${html(related.href)}">${html(related.label)}</a></small>` : ''}</div><span class="pill">${lesson ? (states[status] || 'Có bài học') : `Giai đoạn ${chapter.phase}`}</span></li>`;
      }).join('')}</ol></section>`).join('')}</div>`;
  }

  function showLabs() {
    main.innerHTML = `${intro('Algorithm Lab', 'Quan sát từng bước trong cách đếm, chia việc và đồng bộ. Các mô phỏng chạy ngay trong trình duyệt để học thuật toán.')}
      <div class="feature-grid">${labViews.map(([route, label, description]) => `<section class="card study-card"><h2>${html(label)}</h2><p>${html(description)}</p><div class="feature-bottom"><a class="button" href="#/${route}">Mở ${html(label.toLowerCase())}</a></div></section>`).join('')}</div>`;
  }

  function showTv1Defense() {
    const { agenda, profiles, drills, readiness } = window.MI_TV1_DEFENSE;
    main.innerHTML = `<div class="tv1-defense">${intro('Bảo vệ TV1', 'Bắt đầu với bốn byte trong dàn ý dưới đây. Hãy tự tính các ô đếm, chỉ dòng mã bảo vệ phép tăng, rồi thử giải thích cách hai bạn còn lại gộp kết quả.')}
      <section class="card tv1-panel" aria-labelledby="tv1-agenda"><h2 id="tv1-agenda">Dàn ý thuyết trình</h2><p class="muted">Dùng năm phút để diễn tập. Các đoạn dưới là lời nói mẫu. Khi tập, hãy mở mã hoặc mô phỏng ở chỗ bạn muốn giải thích và diễn đạt lại bằng lời của mình.</p><ol class="tv1-agenda">${agenda.map(({ time, title, say }) => `<li><span class="pill">${html(time)}</span><div><h3>${html(title)}</h3><p>${html(say)}</p></div></li>`).join('')}</ol></section>
      <section aria-labelledby="tv1-profiles"><h2 class="tv1-section-title" id="tv1-profiles">Phần cần nắm của mỗi thành viên</h2><div class="tv1-profiles">${profiles.map(({ title, points, example, links }) => `<article class="card tv1-panel"><h3>${html(title)}</h3>${list(points)}<p class="tv1-example">${html(example)}</p><div class="button-row tv1-links">${links.map(({ label, href }) => `<a class="text-link" href="${html(href)}">${html(label)}</a>`).join('')}</div></article>`).join('')}</div></section>
      <section class="card tv1-panel" aria-labelledby="tv1-drills"><h2 id="tv1-drills">Luyện trả lời khi bị hỏi chéo</h2><p class="muted">Hãy nói câu trả lời của mình rồi mở từng câu để đối chiếu. Với câu hỏi tiếp theo, thử thay một giả thiết và xem lập luận còn đúng không.</p><div class="tv1-drills">${drills.map(({ question, answer, followUp, explanation }) => `<details><summary>${html(question)}</summary><p>${html(answer)}</p><p class="tv1-follow-up"><strong>Hỏi tiếp</strong> ${html(followUp)}</p><details><summary>Đối chiếu lập luận</summary><p>${html(explanation)}</p></details></details>`).join('')}</div></section>
      <section class="card tv1-panel" aria-labelledby="tv1-readiness"><h2 id="tv1-readiness">Tự kiểm mức sẵn sàng</h2>${list(readiness)}<a class="button" href="#/oral">Luyện thêm với ngân hàng vấn đáp</a></section>
      <p class="muted tv1-evidence">Đối chiếu ngày 03/12/2026, thư mục dự án có Serial, Atomic, bộ sinh dữ liệu và chương trình kiểm thử. Phần Local + Merge, tích vô hướng và quy trình đo được trình bày theo kế hoạch nhóm. Thư mục này chưa có mã tương ứng hoặc kết quả đo tốc độ. <a href="SOURCE_MAPPING.md" target="_blank" rel="noopener">Đối chiếu mã và kế hoạch</a></p>
    </div>`;
  }

  function attachCopy() {
    main.querySelectorAll('pre').forEach((pre) => {
      const code = pre.querySelector('code');
      if (!code) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'code-frame';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy-code';
      button.textContent = 'Sao chép';
      pre.replaceWith(wrapper);
      wrapper.append(button, pre);
      button.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(code.textContent); }
        catch {
          const field = Object.assign(document.createElement('textarea'), { value: code.textContent, className: 'copy-field' });
          document.body.append(field);
          field.select();
          let copied = false;
          try { copied = document.execCommand('copy'); }
          catch { copied = false; }
          finally { field.remove(); button.focus(); }
          if (!copied) { notice('Hãy chọn đoạn mã và nhấn Ctrl+C.'); return; }
        }
        notice('Đã sao chép mã.');
      });
    });
  }

  function showLesson(lesson) {
    const getState = () => progress.data.lessons[lesson.id];
    const previous = lessons[lessons.indexOf(lesson) - 1];
    const next = lessons[lessons.indexOf(lesson) + 1];
    save('lastLesson', lesson.id);
    const section = (id, title, body) => `<section class="lesson-section" id="lesson-${id}" tabindex="-1"><h2>${html(title)}</h2>${body}</section>`;
    main.innerHTML = `
      <header class="page-intro"><div class="button-row"><span class="eyebrow">CHƯƠNG ${lesson.number}</span>${lesson.tv1 ? '<span class="pill tv1">Trọng tâm TV1</span>' : ''}<span class="lesson-duration">${icon('clock')}${lesson.minutes} phút</span></div><h1>${html(lesson.title)}</h1><p>${html(lesson.description)}</p><a class="text-link tracking-link" href="${lessonLink(lesson.id)}/tracking">Ghi chú và tiến độ</a></header>
      <div class="lesson-layout">
        <article class="card lesson-content">
          ${section('goals', 'Mục tiêu bài học', `${list(lesson.goals)}<p class="prereq"><strong>Kiến thức cần biết trước</strong> ${lesson.prerequisites.map(html).join(' · ')}</p>`)}
          ${lesson.sections.map(({ id, title, html }) => section(id, title, html)).join('')}
          ${section('check', 'Tự kiểm tra', `<p>${html(lesson.check.question)}</p><details><summary>Xem lời giải</summary><p>${html(lesson.check.answer)}</p></details>`)}
          ${section('summary', 'Tóm tắt', list(lesson.summary))}
          ${section('defense', 'Hỏi khi bảo vệ', `<p>${html(lesson.defense.question)}</p><details><summary>Xem gợi ý trả lời</summary><p>${html(lesson.defense.answer)}</p></details>`)}
          ${lesson.sources.length ? section('sources', 'Đối chiếu dự án', `<ul class="source-list">${lesson.sources.map(({ path, label }) => `<li><a href="${html(path)}" target="_blank" rel="noopener">${html(label)}</a></li>`).join('')}</ul><p class="muted">Để mở các tệp gốc, đặt thư mục BTL_MI4364_Histogram cạnh thư mục website. Bạn cũng có thể đọc sáu tệp ngay trong Code Explorer.</p>`) : ''}
          <div class="button-row lesson-actions"><a class="button primary" href="#/quiz/${lesson.id}">Làm trắc nghiệm bài này</a><a class="button" href="#/oral/${lesson.id}">Luyện vấn đáp</a></div>
        </article>
        <aside class="lesson-aside" aria-label="Hỗ trợ học tập">
          <nav class="card aside-card" aria-label="Mục lục bài học"><h2>Trong bài này</h2><a href="${lessonLink(lesson.id)}/goals">Mục tiêu</a>${lesson.sections.map(({ id, title }) => `<a href="${lessonLink(lesson.id)}/${id}">${html(title)}</a>`).join('')}<a href="${lessonLink(lesson.id)}/check">Tự kiểm tra</a><a href="${lessonLink(lesson.id)}/defense">Hỏi khi bảo vệ</a></nav>
          <section class="card aside-card" id="lesson-tracking" tabindex="-1"><h2>Trạng thái bài học</h2><div class="status-buttons">${Object.entries(states).map(([id, label]) => `<button class="button" type="button" data-state="${id}" aria-pressed="${getState() === id}">${label}</button>`).join('')}</div><label for="notes">Ghi chú cá nhân</label><textarea id="notes" rows="5" maxlength="5000" placeholder="Viết điều bạn muốn ghi nhớ hoặc hỏi thêm…"></textarea></section>
        </aside>
      </div>
      <div class="lesson-nav">${previous ? `<a class="button" href="${lessonLink(previous.id)}">Bài trước · ${html(previous.title)}</a>` : '<span></span>'}${next ? `<a class="button" href="${lessonLink(next.id)}">Bài tiếp · ${html(next.title)}</a>` : '<a class="button" href="#/roadmap">Lộ trình học</a>'}</div>`;
    main.querySelectorAll('.lesson-content table').forEach((table) => {
      const existing = table.parentElement.matches('.table-scroll, .table-wrap') ? table.parentElement : null;
      const wrapper = existing || document.createElement('div');
      wrapper.className = 'table-scroll';
      wrapper.tabIndex = 0;
      wrapper.setAttribute('aria-label', table.caption?.textContent || 'Bảng trong bài học');
      if (!existing) { table.replaceWith(wrapper); wrapper.append(table); }
    });
    const notesField = document.getElementById('notes');
    notesField.value = progress.data.notes[lesson.id] || '';
    notesField.addEventListener('input', (event) => {
      save('notes', event.target.value, lesson.id);
    });
    const statusButtons = main.querySelectorAll('[data-state]');
    statusButtons.forEach((button) => button.addEventListener('click', () => {
      save('lessons', button.dataset.state, lesson.id);
      statusButtons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
      notice('Đã cập nhật trạng thái bài học.');
    }));
    attachCopy();
  }

  function showPractice(page, filter, selectedId) {
    const content = { quiz: quizzes, cards, oral }[page];
    const descriptions = {
      quiz: 'Chọn đáp án rồi đối chiếu lời giải cho từng lựa chọn. Kết quả lưu theo lần trả lời gần nhất.',
      cards: 'Tự nhắc lại trước khi lật thẻ. Đánh dấu mức độ ghi nhớ để lên danh sách ôn tập.',
      oral: 'Trả lời thành tiếng trước khi mở các ý cần nêu. Tự đánh giá sau khi đối chiếu với câu trả lời mẫu.',
    };
    const categories = filter && byId[filter] ? filter : '';
    const items = content.filter((item) => !categories || item.lesson === categories);
    const position = Math.max(0, items.findIndex((item) => item.id === selectedId));
    const item = items[position];
    const base = `#/${page}/${categories || 'all'}`;
    const selected = categories || 'all';
    const filterOptions = `<option value="all" ${selected === 'all' ? 'selected' : ''}>Tất cả bài học</option>${lessons.map((lesson) => `<option value="${lesson.id}" ${selected === lesson.id ? 'selected' : ''}>${html(lesson.title)}</option>`).join('')}`;
    main.innerHTML = `${intro(labels[page], descriptions[page])}<div class="practice-bar"><label for="practice-filter">Bài học</label><select id="practice-filter">${filterOptions}</select>${page === 'quiz' ? '<span id="quiz-score" class="pill"></span>' : ''}${page === 'oral' ? '<a class="text-link" href="#/defense-tv1">Dàn ý bảo vệ TV1</a>' : ''}</div>
      <section class="card practice-card" id="practice-card"></section>
      ${item ? `<nav class="practice-navigation" aria-label="Điều hướng bài luyện"><a class="button" href="${base}/${items[(position + items.length - 1) % items.length].id}">Mục trước</a><span>${position + 1} / ${items.length}</span><a class="button" href="${base}/${items[(position + 1) % items.length].id}">Mục tiếp</a></nav>` : ''}`;
    const host = document.getElementById('practice-card');
    document.getElementById('practice-filter').addEventListener('change', (event) => { location.hash = `#/${page}/${event.target.value}`; });
    if (!item) { host.textContent = 'Bài này chưa có mục luyện tập.'; return; }
    if (page === 'quiz') quiz(host, item, items);
    if (page === 'cards') flashcard(host, item);
    if (page === 'oral') defense(host, item);
    attachCopy();
  }

  function quiz(host, item, items) {
    let checked = quizAnswer(item);
    const source = item.source;
    const citation = source ? `<p class="muted">Nguồn <code>${html(source.file)}</code> · <code>${html(source.symbol)}</code> · dòng ${source.from}${source.to === source.from ? '' : `–${source.to}`}</p>` : '';
    host.innerHTML = `<a class="eyebrow text-link" href="${lessonLink(item.lesson)}">${html(byId[item.lesson].title)}</a><h2>${html(item.question)}</h2>${item.code ? `${citation}<pre><code>${html(item.code)}</code></pre>` : ''}${item.hint ? `<details class="practice-hint"><summary>Gợi ý</summary><p>${html(item.hint)}</p></details>` : ''}
      <form id="quiz-form"><fieldset class="quiz-options" aria-label="Chọn một đáp án">${item.options.map((option, index) => `<label><input type="radio" name="answer" value="${index}" ${checked?.choice === index ? 'checked' : ''} required><span><b>${String.fromCharCode(65 + index)}.</b> ${html(option)}</span></label>`).join('')}</fieldset><div class="button-row"><button class="button primary" type="submit">Kiểm tra đáp án</button><button class="button" type="button" id="quiz-review" ${checked ? '' : 'hidden'}>Đánh dấu ôn lại</button></div></form><div id="quiz-feedback" class="quiz-feedback" aria-live="polite"></div>`;
    const feedback = document.getElementById('quiz-feedback');
    const review = document.getElementById('quiz-review');
    function update() {
      const answered = items.filter(quizAnswer);
      const correct = answered.filter((question) => quizAnswer(question).choice === question.correct).length;
      document.getElementById('quiz-score').textContent = `${correct} đúng / ${answered.length} đã trả lời`;
      if (!checked) return;
      review.hidden = false;
      review.setAttribute('aria-pressed', String(checked.review));
      review.textContent = checked.review ? 'Bỏ đánh dấu ôn lại' : 'Đánh dấu ôn lại';
      const ok = checked.choice === item.correct;
      feedback.innerHTML = `<h3 class="${ok ? 'correct' : 'incorrect'}">${ok ? 'Chính xác' : 'Cần xem lại'} · Đáp án ${String.fromCharCode(65 + item.correct)}</h3><ul>${item.explanations.map((reason, index) => `<li><strong>${String.fromCharCode(65 + index)} · ${index === item.correct ? 'Đúng' : 'Sai'}</strong> ${html(reason)}</li>`).join('')}</ul>`;
    }
    host.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      const choice = Number(new FormData(event.currentTarget).get('answer'));
      checked = save('quizzes', (current) => ({ choice, review: choice !== item.correct || Boolean(current?.review) }), item.id);
      update();
    });
    review.addEventListener('click', () => {
      const displayedChoice = checked.choice;
      const reviewRequested = !checked.review;
      checked = save('quizzes', (current) => ({ choice: current?.choice ?? displayedChoice, review: reviewRequested }), item.id);
      if (checked.choice !== displayedChoice) host.querySelector(`input[name="answer"][value="${checked.choice}"]`).checked = true;
      update();
    });
    update();
  }

  function bindRating(host, labels, field, id) {
    const buttons = host.querySelectorAll('[data-rating]');
    buttons.forEach((button) => {
      const value = button.dataset.rating;
      button.setAttribute('aria-pressed', String(progress.data[field][id] === value));
      button.addEventListener('click', () => {
        save(field, value, id);
        buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
        notice(`Đã lưu mức “${labels[value]}”.`);
      });
    });
  }

  function rating(labels) {
    return `<div class="button-row rating" aria-label="Tự đánh giá">${Object.entries(labels).map(([id, label]) => `<button class="button" type="button" data-rating="${id}">${label}</button>`).join('')}</div>`;
  }

  function flashcard(host, item) {
    host.innerHTML = `<a class="eyebrow text-link" href="${lessonLink(item.lesson)}">${html(byId[item.lesson].title)}</a><h2>${html(item.front)}</h2><div class="flash-answer" id="flash-answer" hidden>${html(item.back)}</div><button type="button" class="button primary" id="flip" aria-controls="flash-answer" aria-expanded="false">Lật thẻ</button>${rating(cardStates)}`;
    const answer = document.getElementById('flash-answer');
    document.getElementById('flip').addEventListener('click', (event) => {
      answer.hidden = !answer.hidden;
      event.currentTarget.textContent = answer.hidden ? 'Lật thẻ' : 'Ẩn đáp án';
      event.currentTarget.setAttribute('aria-expanded', String(!answer.hidden));
    });
    bindRating(host, cardStates, 'cards', item.id);
  }

  function defense(host, item) {
    const source = item.source ? `<p class="defense-source">Đối chiếu <a href="${html(item.source.href)}">${html(item.source.label)}</a></p>` : '';
    host.innerHTML = `<div class="button-row"><a class="eyebrow text-link" href="${lessonLink(item.lesson)}">${html(byId[item.lesson].title)}</a><span class="pill">${html(item.level)}</span></div><h2>${html(item.question)}</h2>
      <details><summary>Gợi ý suy nghĩ</summary>${list(item.hints)}</details><details><summary>Các ý cần nêu và câu trả lời mẫu</summary>${list(item.points)}<p>${html(item.answer)}</p>${item.deep ? `<p class="oral-deep"><strong>Giải thích sâu</strong> ${html(item.deep)}</p>` : ''}${source}</details><details><summary>Lỗi thường gặp và câu hỏi phụ</summary>${list(item.mistakes)}<p><strong>Câu hỏi phụ</strong> ${html(item.followUp)}</p></details>${rating(states)}`;
    bindRating(host, states, 'oral', item.id);
  }

  function showProgress() {
    const weak = weakItems();
    main.innerHTML = `${intro('Tiến độ học tập', 'Xem những bài và câu hỏi bạn muốn ôn lại. Xuất JSON để sao lưu hoặc học tiếp trên máy khác.')}
      <div class="progress-grid"><section class="card progress-card"><h2>Bài học</h2><label for="course-completion">${lessonCount(lessons)} / ${lessons.length} bài đã hiểu</label><progress id="course-completion" value="${lessonCount(lessons)}" max="${lessons.length}"></progress><ul class="progress-list">${lessons.map((item) => `<li><a href="${lessonLink(item.id)}">${html(item.title)}</a><span class="pill">${states[progress.data.lessons[item.id]] || 'Chưa đánh dấu'}</span></li>`).join('')}</ul></section>
      <section class="card progress-card"><h2>Sao lưu tiến độ</h2><p>Bản sao lưu giữ ghi chú, trạng thái các bài học, câu trả lời trắc nghiệm, thẻ ôn tập, mức tự đánh giá vấn đáp và giao diện đã chọn.</p><p>Khi bạn xác nhận nhập, tiến độ trong tệp sẽ thay thế tiến độ trên máy này.</p><div class="button-row"><button class="button primary" type="button" id="export">Xuất JSON</button><button class="button" type="button" id="import">Chọn bản sao lưu</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div><div id="backup-status" aria-live="polite"></div></section></div>
      <section class="card progress-card weak-card"><h2>Những kiến thức cần ôn lại</h2>${weak.length ? `<ul class="progress-list">${weak.map((item) => `<li><a href="${item.path}">${html(item.title)}</a><span class="pill">${item.type}</span></li>`).join('')}</ul>` : '<p class="muted">Chưa có mục cần ôn. Các bài và câu hỏi bạn đánh dấu sẽ xuất hiện tại đây.</p>'}</section>`;
    document.getElementById('export').addEventListener('click', () => {
      progress.sync();
      refreshStorageWarning();
      const url = URL.createObjectURL(new Blob([progress.encode()], { type: 'application/json' }));
      const link = Object.assign(document.createElement('a'), { href: url, download: 'MI4364-tien-do.json' });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    const fileInput = document.getElementById('backup-file');
    const backupStatus = document.getElementById('backup-status');
    document.getElementById('import').addEventListener('click', () => { fileInput.click(); });
    let selection = 0;
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      const revision = ++selection;
      backupStatus.replaceChildren();
      try {
        if (file.size > 2 * 1024 * 1024) throw new Error('Tệp sao lưu vượt quá 2 MiB.');
        const candidate = progress.decode(await file.text());
        if (revision !== selection) return;
        backupStatus.innerHTML = '<p>Đã kiểm tra định dạng. Bạn có thể xuất bản hiện tại trước khi thay thế.</p><button class="button" type="button">Thay thế tiến độ</button>';
        backupStatus.querySelector('button').addEventListener('click', () => {
          progress.replace(candidate);
          applyTheme();
          refreshStorageWarning();
          showProgress();
          document.getElementById('backup-status').textContent = 'Đã nhập tiến độ.';
          document.getElementById('import').focus();
        });
      } catch (error) {
        if (revision === selection) backupStatus.textContent = error.message;
      }
    });
  }

  const index = [
    ...lessons.flatMap((lesson) => lesson.sections.map((section) => ({ title: section.title, category: 'Mục trong bài', href: `${lessonLink(lesson.id)}/${section.id}`, text: lesson.title }))),
    ...lessons.map((lesson) => ({ title: lesson.title, category: 'Bài học', href: lessonLink(lesson.id), text: `${lesson.description} ${lesson.goals.join(' ')} ${lesson.sections.map((section) => `${section.title} ${plain(section.html)}`).join(' ')}` })),
    ...nav.flatMap(({ pages }) => pages.filter(([id]) => id).map(([id, name]) => ({ title: name, category: 'Công cụ', href: `#/${id}`, text: id === 'code' ? 'đọc mã nguồn C++ histogram_serial histogram_atomic generate_data CMake test' : id === 'defense-tv1' ? 'thuyết trình bảo vệ thành viên 1 TV1 TV2 TV3 Dot Product tích vô hướng Local Merge phản biện' : '' }))),
    ...labViews.map(([id, name, description]) => ({ title: name, category: 'Thực hành', href: `#/${id}`, text: description })),
    ...quizzes.map((item) => ({ title: item.question, category: 'Trắc nghiệm', href: `#/quiz/${item.lesson}/${item.id}`, text: '' })),
    ...cards.map((item) => ({ title: item.front, category: 'Flashcard', href: `#/cards/${item.lesson}/${item.id}`, text: '' })),
    ...oral.map((item) => ({ title: item.question, category: 'Vấn đáp', href: `#/oral/${item.lesson}/${item.id}`, text: '' })),
  ].map((item) => ({ ...item, normalizedTitle: normalize(item.title), normalizedText: normalize(item.text) }));

  function closeSearch() {
    results.hidden = true;
    search.setAttribute('aria-expanded', 'false');
  }

  function find() {
    const term = normalize(search.value);
    if (!term) { closeSearch(); return; }
    const tokens = term.split(' ');
    const matches = index.map((item) => ({ item, rank: (item.normalizedTitle.includes(term) ? 8 : 0) + tokens.filter((token) => item.normalizedTitle.includes(token)).length }))
      .filter(({ item }) => tokens.every((token) => item.normalizedTitle.includes(token) || item.normalizedText.includes(token)))
      .sort((left, right) => right.rank - left.rank).slice(0, 8);
    results.innerHTML = matches.length ? `<ul>${matches.map(({ item }) => `<li><a href="${item.href}"><span>${html(item.title)}</span><small>${item.category}</small></a></li>`).join('')}</ul>` : '<p>Không tìm thấy kết quả.</p>';
    results.hidden = false;
    search.setAttribute('aria-expanded', 'true');
  }

  function render() {
    progress.sync();
    applyTheme();
    refreshStorageWarning();
    const hash = location.hash === '#main' ? '' : location.hash;
    const [page, id, detail] = hash.replace(/^#\/?/, '').split('/');
    disposePage();
    disposePage = () => {};
    closeSearch();
    setMenu(false);
    const lesson = page === 'lesson' ? byId[id] : null;
    const title = lesson?.title || labels[page] || 'Không tìm thấy mục';
    document.getElementById('crumb').innerHTML = lesson ? `<a href="#/roadmap">Lộ trình</a><span aria-hidden="true">›</span><span>${html(title)}</span>` : html(title);
    document.title = `${title} · MI4364`;
    sidebar(page, lesson?.id);
    if (page === '') dashboard();
    else if (page === 'roadmap') showRoadmap();
    else if (page === 'labs') showLabs();
    else if (page === 'lab') disposePage = window.MI_LAB.render(main);
    else if (page === 'race') disposePage = window.MI_STUDY_LABS.renderRace(main);
    else if (page === 'distribution') window.MI_STUDY_LABS.renderDistribution(main);
    else if (page === 'compare' || page === 'threads') disposePage = window.MI_COMPARISON.render(main, page) || disposePage;
    else if (page === 'code') window.MI_CODE.render(main, id, detail);
    else if (page === 'defense-tv1') showTv1Defense();
    else if (lesson) showLesson(lesson);
    else if (['quiz', 'cards', 'oral'].includes(page)) showPractice(page, id, detail);
    else if (page === 'progress') showProgress();
    else main.innerHTML = `${intro('Không tìm thấy mục', 'Hãy chọn một bài đang có trên lộ trình.')}<a class="button primary" href="#/roadmap">Mở lộ trình</a>`;
    const target = lesson && detail ? document.getElementById(`lesson-${detail}`) : null;
    if (target) { target.focus({ preventScroll: true }); target.scrollIntoView(); }
    else { main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }

  document.getElementById('search-icon').innerHTML = icon('search');
  menu.innerHTML = icon('menu');
  theme.addEventListener('click', () => {
    save('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    applyTheme();
  });
  menu.addEventListener('click', () => { setMenu(menu.getAttribute('aria-expanded') === 'false'); });
  scrim.addEventListener('click', () => { setMenu(false); menu.focus(); });
  document.getElementById('sidebar').addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (link && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      if (link.hash === location.hash) main.focus();
    }
  });
  search.addEventListener('input', find);
  search.addEventListener('focus', find);
  search.addEventListener('keydown', (event) => {
    if (['Enter', 'ArrowDown'].includes(event.key) && !results.hidden) {
      const first = results.querySelector('a');
      if (!first) return;
      event.preventDefault();
      if (event.key === 'Enter') first.click();
      else first.focus();
    }
  });
  results.addEventListener('click', (event) => {
    if (event.target.closest('a')) { search.value = ''; closeSearch(); }
  });
  document.addEventListener('click', (event) => { if (!event.target.closest('.search-wrap')) closeSearch(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!results.hidden) { search.focus(); closeSearch(); }
      if (menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
    }
    if (event.key === '/' && !event.ctrlKey && !event.altKey && !event.metaKey && !event.target.closest('input,textarea,select,[contenteditable]')) {
      event.preventDefault();
      search.focus();
    }
  });
  document.querySelector('.skip').addEventListener('click', (event) => { event.preventDefault(); main.focus(); main.scrollIntoView(); });
  window.addEventListener('hashchange', render);
  render();
})();
