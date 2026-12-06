'use strict';

window.MI_ROADMAP = [
  { title: 'Kiến thức nền tảng', chapters: [
    { title: 'Tổng quan bài tập lớn MI4364', lesson: 'overview' },
    { title: 'Nền tảng tính toán song song', lesson: 'parallel' },
    { title: 'OpenMP từ cơ bản đến ứng dụng', lesson: 'openmp' },
    { title: 'Race condition và đồng bộ', lesson: 'race' },
  ] },
  { title: 'Thuật toán Histogram', chapters: [
    { title: 'Histogram và quy tắc chia bin', lesson: 'histogram' },
    { title: 'Histogram tuần tự', lesson: 'serial' },
    { title: 'Histogram OpenMP Atomic', lesson: 'atomic' },
    { title: 'Histogram Local + Merge', lesson: 'local' },
    { title: 'Sinh dữ liệu và thiết kế trường hợp thử', lesson: 'distributions' },
  ] },
  { title: 'Thiết kế, hiệu năng và tính đúng', chapters: [
    { title: 'Thiết kế song song với PCAM', reading: { label: 'Bốn bước PCAM qua một dãy byte', href: '#/lesson/atomic/pcam' }, phase: 3 },
    { title: 'Đánh giá hiệu năng song song', reading: { label: 'Tính mức tăng tốc và hiệu suất', href: '#/lesson/distributions/benchmark' }, phase: 3 },
    { title: 'Benchmark và thực nghiệm', reading: { label: 'Thử đọc một bảng số liệu minh họa', href: '#/lesson/distributions/benchmark' }, phase: 3 },
    { title: 'Kiểm thử và tính đúng đắn', reading: { label: 'Theo dõi một ca đối chiếu từng bin', href: '#/code/tests/check-counts' }, phase: 3 },
  ] },
  { title: 'Đọc mã và chuẩn bị bảo vệ', chapters: [
    { title: 'Dot Product và bài chung', reading: { label: 'Tính tay và đọc hai ví dụ C++', href: '#/lesson/openmp/dot-product' }, phase: 4 },
    { title: 'Đọc và giải thích mã nguồn', lesson: 'code' },
    { title: 'So sánh và phản biện các phương án', reading: { label: 'Thử ba cách đếm trên cùng một dãy', href: '#/compare' }, phase: 4 },
    { title: 'Chuẩn bị bảo vệ theo vai trò', reading: { label: 'Xem dàn ý và câu hỏi dành cho TV1', href: '#/defense-tv1' }, phase: 4 },
    { title: 'Ôn tập tổng hợp và bảo vệ thử', reading: { label: 'Tự trả lời câu hỏi vấn đáp', href: '#/oral' }, phase: 4 },
  ] },
];
