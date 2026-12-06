# MI4364 Ôn tập và luyện bảo vệ bài tập lớn

## Mở website

1. Giữ nguyên thư mục `MI4364_Offline_Learning` và các thư mục con.
2. Mở [index.html](index.html) bằng Microsoft Edge hoặc Google Chrome trên Windows. Thanh địa chỉ hiển thị `file:///…/MI4364_Offline_Learning/index.html`.
3. Chọn **Bắt đầu học**, hoặc gõ tên bài, thuật ngữ hay hàm như `tinh toan song song`, `đồng bộ`, `histogram_serial` vào ô tìm kiếm. Phím `/` đưa con trỏ vào ô tìm kiếm khi đang ở ngoài vùng nhập liệu.

Học liệu, mô phỏng và bài luyện dùng HTML, CSS và JavaScript cục bộ. Chỉ cần trình duyệt bật JavaScript. Nếu sao chép riêng thư mục website, bài học và đoạn mã nhúng vẫn mở bình thường. Các liên kết tới tài liệu và mã nguồn gốc hoạt động khi giữ đúng vị trí tương đối như trong workspace.

## Học và luyện bảo vệ

Nếu bạn là TV1, mở **Luyện tập → Bảo vệ TV1**. Trong dàn ý, thử giải thích vì sao hai byte 0 và 15 có thể khiến hai luồng cùng ghi một ô khi B = 16. Sau đó mở **Áp dụng bốn bước PCAM**, **Theo dõi ví dụ C++ với reduction** và **Tập đọc bảng thời gian** để luyện những câu hỏi liên quan đến hai thành viên còn lại.

- **Lộ trình học** có 10 bài trong 18 chương. Chương mới gồm Race Condition, Local + Merge, sinh dữ liệu và đọc mã dự án. Đọc ví dụ rồi tự trả lời trước khi mở lời giải. Tại **Trạng thái bài học**, đánh dấu mức độ hiểu và ghi chú.
- **Algorithm Lab** có năm thực hành. Histogram Visualizer đếm từng byte. Race Condition minh họa cập nhật mất và Atomic. Phòng so sánh giữ cùng dãy cho Serial, Atomic và Local + Merge, có kết quả chung và các hàng cục bộ. Phòng chia việc cho biết luồng nào nhận chỉ số nào. Khám phá phân phối dùng seed JavaScript để thử Uniform, Skewed, toàn số 0 và mẫu rải đều các mốc.
- **Code Explorer** chép trực tiếp sáu tệp C++/CMake từ mốc khảo sát. Chọn tệp và hàm, mở chú thích để tô sáng các dòng, rồi luyện câu hỏi liên quan. Mục **Mốc nguồn và mã kiểm tra** cho biết ngày và SHA-256 của bản sao.
- **Trắc nghiệm**, **Flashcards** và **Vấn đáp** có bộ lọc theo bài học. Hiện có 44 câu quiz với gợi ý và giải thích từng lựa chọn, 30 flashcards và 28 câu vấn đáp. Câu vấn đáp mới có phần trả lời ngắn, phân tích sâu và câu hỏi phụ.
- **Bảo vệ TV1** có dàn ý nói theo mốc thời gian, phần kiến thức đủ để giải thích Local + Merge của TV2 và Dot Product của TV3, cùng các câu hỏi nối giữa thiết kế, kiểm thử và đo hiệu năng. Mở từ **Luyện tập** hoặc trang **Vấn đáp**.
- **Tiến độ học tập** tập hợp bài đánh dấu cần ôn/chưa hiểu, câu trắc nghiệm cần ôn, thẻ chưa thuộc và câu vấn đáp tự đánh giá ở mức tương ứng. Dashboard đếm số bài đã đánh dấu **Đã hiểu**, số câu trắc nghiệm/vấn đáp đã luyện và số chủ đề có mục cần ôn.

## Lưu và chuyển tiến độ

Ứng dụng lưu vào `localStorage` của trình duyệt. Hãy dùng cùng một hồ sơ trình duyệt và giữ nguyên đường dẫn mở tệp để truy cập bản lưu đã có. Đường dẫn khác, hồ sơ khác hoặc cửa sổ riêng tư có thể có kho lưu riêng. Nếu hiện thông báo chỉ lưu trong phiên, hãy xuất bản sao trước khi đóng trang.

Trong **Tiến độ học tập**, chọn **Xuất JSON** để tải bản sao. Để khôi phục, chọn **Chọn bản sao lưu**, đọc thông báo xác nhận rồi chọn **Thay thế tiến độ**. Tệp sai định dạng hoặc sai phiên bản được từ chối trước khi thay thế. Tệp hiện dùng định dạng `MI4364_OFFLINE_LEARNING`, phiên bản `1`. Nếu mở được website nhưng hồ sơ cũ đang ở phiên bản chưa hỗ trợ, website bảo toàn bản lưu cũ cho đến khi người học chủ động nhập và xác nhận thay thế.

Bản sao JSON v1 của Giai đoạn 1 tiếp tục dùng được với cùng ID bài và bài luyện. Sau khi sao chép hoặc di chuyển thư mục, có thể nhập lại từ JSON nếu trình duyệt tạo kho lưu riêng cho đường dẫn mới.

## Phạm vi mô phỏng

Hai phòng đếm nhận tối đa 256 byte và cho chọn số bin từ 1 đến 256. Phòng phân phối nhận N từ 0 đến 4.096 để quan sát mẫu lớn hơn. Nhật ký, bộ đếm và các vòng cập nhật là mô hình giảng dạy chạy bằng JavaScript. Phòng chia việc giải thích giả định chia khối và chunk. Bài Local + Merge dùng thiết kế và ví dụ C++ đã kiểm thử riêng. Trạng thái bàn giao của TV2, TV3 và dữ liệu đo được ghi trong [SOURCE_MAPPING.md](SOURCE_MAPPING.md).

## Cấu trúc

| Tệp | Nội dung |
|---|---|
| `index.html` | Điểm mở website và bố cục điều hướng. |
| `css/app.css`, `css/lab.css`, `css/study-labs.css`, `css/comparison.css`, `css/code.css` | Giao diện chung và bố cục các phòng thực hành. |
| `data/roadmap.js` | Lộ trình, bài liên kết và giai đoạn dự kiến. |
| `data/lessons.js`, `data/lessons-gd2.js`, `data/practice.js`, `data/practice-gd2.js` | Bài học, trắc nghiệm, flashcards và vấn đáp theo giai đoạn. |
| `data/source-snapshot.js`, `data/code-guide.js` | Bản sao mã nguồn có hash và chú thích từng phạm vi dòng. |
| `data/defense-tv1.js` | Dàn ý thuyết trình, kiến thức ôn chéo và câu hỏi bảo vệ TV1. |
| `js/app.js` | Điều hướng, tìm kiếm, hiển thị học liệu và tương tác. |
| `js/progress.js` | Lưu trữ và kiểm tra bản sao lưu JSON. |
| `js/lab.js`, `js/study-labs.js`, `js/comparison.js`, `js/playback.js` | Ánh xạ bin, các mô phỏng, chia việc và điều khiển chạy. |
| `js/code.js`, `tools/check-source.cjs` | Code Explorer và lệnh đối chiếu bản sao nguồn. |

Khi thêm bài, đăng ký bài với một ID mới và liên kết ID từ `data/roadmap.js`. Dùng trường `lesson` để gắn câu hỏi với bài. Giữ nguyên ID hiện hữu để nhận lại tiến độ. Các tệp JS được nạp theo thứ tự trong `index.html` bằng script cổ điển.

Khi dự án C++ thay đổi, có thể chạy `node MI4364_Offline_Learning/tools/check-source.cjs` từ workspace để phát hiện tệp khác bản sao hoặc chú thích nằm ngoài phạm vi dòng. Sau đó kiểm lại bản sao, hash, phạm vi chú thích và bài học có liên quan. Người học mở website chỉ cần trình duyệt.

- [Lộ trình phát triển](ROADMAP.md)
- [Đối chiếu nguồn và trạng thái dự án](SOURCE_MAPPING.md)
- [Kiểm toán Giai đoạn 1](AUDIT_GD1_BEFORE_GD2.md)
- [Kiểm thử Giai đoạn 2](QA_REPORT_GD2.md)
- [Hướng dẫn kiểm tra thủ công](HUONG_DAN_KIEM_TRA_THU_CONG_GD2.md)
