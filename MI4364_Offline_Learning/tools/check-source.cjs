'use strict';

// Chạy từ workspace bằng Node.js khi cập nhật bản sao. Lệnh chỉ đọc tệp.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const website = path.resolve(__dirname, '..');
const project = path.resolve(website, '..', 'BTL_MI4364_Histogram');
const context = { window: {} };

for (const name of ['source-snapshot.js', 'code-guide.js']) {
  const filename = path.join(website, 'data', name);
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), context, { filename });
}

const { MI_CODE_SNAPSHOT: { files }, MI_CODE_GUIDE: guide } = context.window;
assert.deepEqual(Object.keys(files).sort(), Object.keys(guide).sort(), 'Danh sách tệp và học liệu cần trùng nhau.');

for (const [key, file] of Object.entries(files)) {
  const filename = path.resolve(project, file.path);
  const relative = path.relative(project, filename);
  assert.ok(relative && !relative.startsWith('..') && !path.isAbsolute(relative), `Đường dẫn ngoài thư mục bài tập lớn. ${file.path}`);
  const source = fs.readFileSync(filename, 'utf8').replace(/\r\n/g, '\n');
  const digest = createHash('sha256').update(source).digest('hex');
  assert.equal(file.sha256, digest, `Tệp gốc đã đổi. Đối chiếu lại nội dung và số dòng của ${file.path}.`);
  assert.equal(file.lines.join('\n'), source.replace(/\n$/, ''), `Bản sao không khớp ${file.path}.`);

  const ids = new Set();
  for (const entry of guide[key]) {
    assert.ok(!ids.has(entry.id), `Mã thành phần bị trùng. ${file.path} · ${entry.id}`);
    ids.add(entry.id);
    const [start, end] = entry.range;
    assert.ok(Number.isInteger(start) && Number.isInteger(end) && start >= 1 && end >= start && end <= file.lines.length,
      `Phạm vi dòng ngoài tệp. ${file.path} · ${entry.id}`);
    for (const [[from, to]] of entry.blocks) {
      assert.ok(Number.isInteger(from) && Number.isInteger(to) && from >= start && to >= from && to <= end,
        `Chú thích nằm ngoài thành phần. ${file.path} · ${entry.id}`);
    }
  }
  console.log(`PASS ${file.path}, ${file.lines.length} dòng, ${ids.size} phần học liệu.`);
}
