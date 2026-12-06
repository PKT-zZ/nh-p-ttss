# Lộ trình phát triển học liệu MI4364

## Học liệu đã bàn giao đến hết Giai đoạn 2

Mười bài hoàn chỉnh trong 18 chương, 44 câu trắc nghiệm, 30 flashcards và 28 câu vấn đáp. Algorithm Lab có năm công cụ gồm Histogram Visualizer, Race Condition, so sánh ba thuật toán, chia việc và khám phá phân phối. Code Explorer có sáu tệp đã đối chiếu với bản mã đang khảo sát. Dashboard, tìm kiếm tiếng Việt, giao diện sáng/tối và tiến độ JSON v1 tiếp tục sử dụng được.

| Chương | Học liệu | Trạng thái |
|---:|---|---|
| 1 | Tổng quan bài tập lớn MI4364 | Đã hoàn thiện |
| 2 | Nền tảng tính toán song song | Đã hoàn thiện |
| 3 | OpenMP từ cơ bản đến ứng dụng | Đã hoàn thiện |
| 4 | Race Condition và đồng bộ | Đã hoàn thiện. Có hai lịch Normal và chế độ Atomic. |
| 5 | Histogram và quy tắc chia bin | Đã hoàn thiện |
| 6 | Histogram tuần tự | Đã hoàn thiện |
| 7 | Histogram OpenMP Atomic | Đã hoàn thiện |
| 8 | Histogram Local + Merge | Đã hoàn thiện học liệu, ví dụ C++ và mô phỏng. Liên hệ với bản tích hợp phụ thuộc TV2. |
| 9 | Sinh dữ liệu và thiết kế trường hợp thử | Đã hoàn thiện. Có generator C++ được đối chiếu và phòng khám phá phân phối. |
| 10 | Thiết kế song song với PCAM | Bài Atomic có ví dụ bốn bước và tình huống tự áp dụng. Chương riêng nằm trong kế hoạch. |
| 11 | Đánh giá hiệu năng song song | Bài sinh dữ liệu có bài tập tính trung vị, mức tăng tốc và hiệu suất từ thời gian minh họa. |
| 12 | Benchmark và thực nghiệm | Có hướng dẫn cách đo và đọc bảng trong bài sinh dữ liệu. Phân tích kết quả của nhóm cần mã chạy thí nghiệm, số đo thô và cấu hình máy. |
| 13 | Kiểm thử và tính đúng đắn | Chưa triển khai thành chương riêng. Các bài hiện tại và Code Explorer đã liên hệ các ca test. |
| 14 | Dot Product và bài chung | Bài OpenMP có ví dụ C++ giảng dạy về tích vô hướng tuần tự và reduction. Chương riêng và phần đối chiếu với mã TV3 nằm trong kế hoạch. |
| 15 | Đọc và giải thích mã nguồn | Đã hoàn thiện. Có chọn tệp/hàm, trích dòng nguyên văn và tô sáng. |
| 16 | So sánh và phản biện các phương án | Chưa triển khai thành chương riêng. Atomic đã có câu hỏi so sánh. |
| 17 | Chuẩn bị bảo vệ theo vai trò | Có mục bổ trợ **Bảo vệ TV1** với dàn ý nói, kiến thức ôn chéo và câu hỏi luyện. Chương đầy đủ vẫn trong lộ trình. |
| 18 | Ôn tập tổng hợp và bảo vệ thử | Chưa triển khai |

## Các giai đoạn kế tiếp

| Giai đoạn | Nội dung dự kiến | Căn cứ và điều kiện |
|---|---|---|
| 3 | Chương 10–13. Sơ đồ PCAM theo từng bước, Performance Lab, bài tính Speedup/Efficiency và phân tích dữ liệu đo. | Dùng `pcam_histogram.md` và bộ test hiện có. Chỉ dùng số liệu dự án khi có CSV/JSON, phạm vi đo, đơn vị, seed và số luồng thực tế. |
| 4 | Chương 14, 16–18. Dot Product, phản biện, bài đọc code và bảo vệ thử theo vai trò. Mở rộng tới ít nhất 50 câu quiz, 30 flashcards và 30 câu vấn đáp. | Phần mô tả phiên bản C++ của Dot Product và pipeline đo phụ thuộc vào bàn giao của TV3. Mock Defense dùng checklist và tự đánh giá. |

Trạng thái ở đây mô tả **học liệu**. Trạng thái **mã và tài liệu bài tập lớn** nằm trong [SOURCE_MAPPING.md](SOURCE_MAPPING.md).
