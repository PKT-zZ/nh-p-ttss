# Kiểm thử website MI4364 giai đoạn 1

Ngày kiểm tra 22/11/2026 trên Windows. Website được mở bằng Microsoft Edge 158.0.4370.33, trực tiếp từ `file://`. Kiểm thử tự động thao tác trên trang thật qua DevTools trong một hồ sơ Edge riêng. Các yêu cầu HTTP và HTTPS của trang bị chặn trong lần kiểm tra offline.

## Kết quả

| Hạng mục | Phương pháp | Kết quả |
|---|---|---|
| Mở offline | Mở `index.html` qua `file://`, theo dõi yêu cầu tài nguyên và lỗi runtime | Đạt. 0 yêu cầu HTTP/HTTPS từ trang và 0 ngoại lệ JavaScript trong luồng kiểm tra. |
| Điều hướng, lộ trình và tìm kiếm | Mở dashboard, lộ trình 18 chương, sáu bài và các trang luyện tập. Thử tìm `tinh toan song song` và `đồng bộ` | Đạt. Sidebar và menu thu gọn đưa đến trang tương ứng. Hai truy vấn đều trả kết quả. |
| Bài học và trích mã | Mở các bài. Đối chiếu hai trích đoạn với C++ sau khi bỏ khác biệt thụt đầu dòng. Kiểm tra đường dẫn nguồn, bảng, khối mã và nút sao chép | Đạt. Các đường dẫn nguồn tồn tại trong bố cục workspace hiện có. Nút sao chép đã được kích hoạt qua luồng trình duyệt. |
| Trắc nghiệm | Chọn một đáp án sai, rồi chọn đáp án đúng của câu Atomic. Đọc điểm và giải thích cho bốn lựa chọn | Đạt. Điểm đổi theo lần trả lời gần nhất, câu cần ôn xuất hiện ở tiến độ. |
| Flashcards và vấn đáp | Lật thẻ, đánh dấu cần ôn. Mở lời giải vấn đáp và đánh dấu chưa hiểu | Đạt. Trạng thái được lưu và các mục xuất hiện trong danh sách ôn. |
| Theo dõi bài học | Đánh dấu Atomic cần ôn và ghi ghi chú có dấu, đổi giao diện, tải lại sau khi nhập bản sao | Đạt. Ghi chú, mục ôn và giao diện được khôi phục. Kiểm thử thêm trường hợp giả lập trình duyệt chặn `localStorage`, website vẫn mở và hiển thị cảnh báo. |
| Sao lưu | Tải tệp JSON thật, so nội dung với dữ liệu phiên. Thử tệp sai phiên bản, nhập tệp hợp lệ và kiểm tra sau khi xác nhận thay thế | Đạt. Tệp sai phiên bản giữ nguyên tiến độ. Tệp hợp lệ chỉ thay thế sau khi xác nhận. |
| Mô phỏng Histogram | Đổi mẫu, chạy từng bước, tự động, tạm dừng, chỉnh tốc độ, đặt lại, nhập byte lỗi, B=256 và dãy rỗng | Đạt. Ví dụ `[0, 30, 128, 190, 255]` với `B=4` ra `[2, 0, 2, 1]`. Với `B=256`, byte 255 vào bin 255. |
| Đối chứng phép đếm | Dùng Node so ánh xạ trực tiếp với các khoảng byte độc lập cho mọi byte 0–255, mọi B=1–256 và từng tiền tố của dãy kiểm tra | Đạt 65.536 tổ hợp byte và B. Đã kiểm tra thêm các đầu vào sai và giới hạn 256 byte mỗi lượt. |
| Giao diện | Kiểm tra chiều rộng ở 1.440, 768, 390 và 320 px. Xem ảnh chụp dashboard, chương Atomic ở giao diện tối, phòng mô phỏng và hiển thị di động | Đạt kiểm tra tràn ngang các trang đại diện. Bảng và mã dài có vùng cuộn riêng. |
| Tính nhất quán học liệu | Kiểm cú pháp các tệp JavaScript, đối chiếu ID, vị trí chương và liên kết nguồn. Kiểm số câu, số phương án và số giải thích | Đạt. 6 bài, 24 câu trắc nghiệm, 18 flashcards, 12 câu vấn đáp. |
| Kiểm thử dự án gốc | Chạy lại CTest Release trên bản build kiểm toán và toolchain portable sẵn có | `histogram_correctness` đạt 1/1. Kết quả thuộc phạm vi kiểm thử tính đúng. |

## Vấn đề đã xử lý

- Chuẩn hóa mã bài và tuyến điều hướng để truy cập thẳng bài học hoặc mục trong bài. Liên kết đến mục lục giữ tiêu đề bên dưới thanh trên cùng.
- Sửa trạng thái menu ở chiều rộng di động để sidebar đóng ngay khi người học chọn một trang. Các bảng rộng cuộn trong bài thay vì kéo giãn trang.
- Kiểm tra định dạng và phiên bản bản sao lưu trước khi cho phép xác nhận thay thế. Khi dùng bộ nhớ của phiên, website báo trạng thái và giữ chức năng xuất JSON.

## Giới hạn và kiểm tra trên máy học

Phiên chạy Chrome headless trên môi trường này thoát lúc khởi động. Kết quả kiểm thử trình duyệt ở trên áp dụng cho Edge. Nếu dùng Chrome, hãy mở `index.html`, đánh dấu một bài, tải lại và kiểm tra xem tiến độ có được giữ ở cùng đường dẫn và hồ sơ hay không.

Để kiểm tra nhanh trước khi chuyển sang máy khác, hãy xuất JSON, sao chép cả thư mục website, mở bằng Edge, nhập bản sao và xem lại ghi chú cùng danh sách ôn. Nếu các tệp học liệu được di chuyển riêng, đặt dự án và kế hoạch nhóm về đúng vị trí tương đối khi cần mở liên kết nguồn.

Các tính năng của giai đoạn 2–4 và tình trạng bằng chứng benchmark được ghi trong [ROADMAP.md](ROADMAP.md) và [SOURCE_MAPPING.md](SOURCE_MAPPING.md).
