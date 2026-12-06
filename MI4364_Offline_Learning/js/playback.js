'use strict';

window.MI_PLAYBACK = (() => {
  function controls() {
    return `<div class="button-row sim-controls">
      <button class="button primary" type="button" data-playback="step">Tiến một bước</button>
      <button class="button" type="button" data-playback="play">Chạy tự động</button>
      <button class="button" type="button" data-playback="pause">Tạm dừng</button>
      <button class="button" type="button" data-playback="reset">Đặt lại</button>
      <label>Tốc độ <select data-playback="speed"><option value="1500">Chậm</option><option value="750" selected>Vừa</option><option value="300">Nhanh</option></select></label>
    </div>`;
  }

  function create(root, { advance, reset, done, onFinish }) {
    const controls = Object.fromEntries(Array.from(root.querySelectorAll('[data-playback]'), (node) => [node.dataset.playback, node]));
    let running = false;
    let timer;

    function refresh() {
      controls.step.disabled = running || done();
      controls.play.disabled = running || done();
      controls.pause.disabled = !running;
    }

    function stop() {
      clearTimeout(timer);
      running = false;
      refresh();
    }

    function step() {
      if (done()) { stop(); return; }
      advance();
      if (done()) { stop(); onFinish?.(); }
      else if (running) timer = setTimeout(step, Number(controls.speed.value));
      refresh();
    }

    controls.step.addEventListener('click', () => { if (!running) step(); });
    controls.play.addEventListener('click', () => {
      if (running || done()) return;
      running = true;
      step();
      if (running) controls.pause.focus();
    });
    controls.pause.addEventListener('click', () => { stop(); if (!done()) controls.play.focus(); });
    controls.reset.addEventListener('click', () => { stop(); reset(); refresh(); });
    controls.speed.addEventListener('change', () => {
      if (!running) return;
      clearTimeout(timer);
      timer = setTimeout(step, Number(controls.speed.value));
    });
    refresh();
    return { refresh, stop };
  }

  return { controls, create };
})();
