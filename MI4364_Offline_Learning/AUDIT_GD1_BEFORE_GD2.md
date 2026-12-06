# Kiểm toán Giai đoạn 1 trước khi triển khai Giai đoạn 2

Ngày 22/11/2026. Phạm vi là website Giai đoạn 1 và mã C++ được học liệu dẫn chiếu. Các số lượng trong báo cáo này là mốc trước khi thêm học liệu Giai đoạn 2.

## Kết quả kiểm thử nền

| Hạng mục | Cách kiểm | Kết quả |
|---|---|---|
| Hồ sơ bàn giao và tài nguyên | Đọc bốn tài liệu cũ, kiểm đường dẫn, script và stylesheet từ `index.html`, chạy `node --check`. Đối chiếu dữ liệu lộ trình, bài học và câu hỏi với DOM thực tế. | PASS. Có đúng 18 chương, 6 bài hoàn chỉnh, 24 câu quiz, 18 thẻ, 12 câu vấn đáp. ID duy nhất trong từng tập, các liên kết bài mở được và các chương dự kiến không chứa bài giả. Các tệp `README.md` liệt kê đều tồn tại. |
| Sáu chương và ví dụ | Đọc học liệu, tính lại 36 ô bảng biên, ba ví dụ đếm, ví dụ Dot Product và tranh bin ở T=2/4/8. Đối chiếu Header, CMake, generator và test. | PASS. Byte 0–255, B=1–256, `floor(xB/256)` khớp phép chia nguyên. Dãy rỗng trả B số 0. Kiểm tổng N chỉ là điều kiện cần. Serial quét N và khởi tạo B, dùng Θ(B) cho kết quả và Θ(1) bộ nhớ tạm. Atomic chia lượt lặp và đồng bộ cập nhật dùng chung. Số luồng yêu cầu và thực tế có thể khác. Skewed ép `floor(0,9N)` giá trị 0 và phần sinh tiếp có thể tạo thêm số 0. |
| Ánh xạ byte | Với mọi B, quét các ngưỡng nguyên bằng phép nhân để tìm bin thỏa bất đẳng thức của byte, độc lập với phép chia của Visualizer. | PASS. 65.536 cặp byte/B và 32.896 khoảng biên bin. |
| Histogram nguyên dãy | Đối chiếu từng bin, tính tổng và kiểm mọi số đếm nguyên không âm. Chạy 9 họ dữ liệu trên mọi B, gồm dãy rỗng, 1 byte, lặp, dãy gần đều, lệch về 0, toàn 0, mẫu gốc, 256 byte tăng dần và dãy sát biên. | PASS. 2.304 histogram đầy đủ, 7.800 phép kiểm tiền tố và 2 đáp án tính tay, 9 đầu vào hợp lệ và 20 đầu vào sai. Giới hạn 256 byte được áp dụng đúng. Đây là phép kiểm ánh xạ và đếm JavaScript. |
| Visualizer trình duyệt | Chạy bước, tự động, tạm dừng và tiếp tục, đổi tốc độ, đặt lại, nhập dãy hợp lệ và sai, thử B=1/4/256 và dãy rỗng trên Edge. | PASS. Mẫu `[0,30,128,190,255]`, B=4 cho `[2,0,2,1]`. |
| Điều hướng và luyện tập | Edge 158 và Chrome 157 trên Windows, dùng tệp `file://`, kiểm dashboard, sidebar, tìm kiếm có/không dấu, sáu bài, quiz đúng/sai, flashcard và vấn đáp. | PASS. Kiểm ở 1440, 768, 390, 320 px. Không có ngoại lệ JavaScript hoặc yêu cầu HTTP/HTTPS của trang trong luồng kiểm. |
| Tiến độ và sao lưu | Sử dụng hồ sơ Edge riêng. Kiểm dữ liệu sau reload, ghi chú có dấu thẻ HTML, đổi theme, xuất tệp v1 thật, từ chối ba tệp lỗi, xác nhận trước khi nhập. Giả lập `localStorage` bị chặn. | PASS sau các sửa lỗi ghi bên dưới. Ghi chú được hiển thị như văn bản và dữ liệu tiếp tục dùng được trong phiên khi lưu trữ bị chặn. |
| CTest | Dùng toolchain portable, chạy Release trong `build-audit-mi4364` trên bản build sẵn. | PASS `histogram_correctness` 1/1. Kết quả kiểm tính đúng, trong phạm vi bộ test hiện có. |

## Kiểm kê trích đoạn

Đã so từng đoạn nguyên văn với các dòng dưới đây, chuẩn hóa ký tự kết thúc dòng khi so tệp Windows. Mã giả của bài Serial và lịch xen kẽ của quiz race là ví dụ giảng dạy. Bản `CMakeLists.txt` dòng 12–18 đưa Serial, Atomic và generator vào thư viện, dòng 22–24 đưa `test_histogram` vào CTest.

| Vị trí học liệu | Nguồn và dòng | Đối chiếu |
|---|---|---|
| Bài OpenMP, vòng `parallel for` | `src/histogram_atomic.cpp` 27–35, `histogram_atomic` | PASS nguyên văn |
| Bài OpenMP, lệnh build | `docs/HUONG_DAN_HOAN_THANH_TV1.md` 26–28 | PASS hướng dẫn build |
| Bài Serial, thân hàm | `src/histogram_serial.cpp` 9–20, `histogram_serial` | PASS nguyên văn |
| Bài Atomic, tạo bộ đếm tới trả kết quả | `src/histogram_atomic.cpp` 23–36, `histogram_atomic` | PASS nguyên văn |
| Quiz `openmp-variables` | `src/histogram_atomic.cpp` 27–35, `histogram_atomic` | PASS sau sửa trích đoạn |
| Quiz `serial-order` | `src/histogram_serial.cpp` 17, `histogram_serial` | PASS nguyên văn |
| Quiz `serial-empty` | `src/histogram_serial.cpp` 9–20, `histogram_serial` | PASS sau sửa trích đoạn |

Đã đối chiếu các khai báo API ở `include/histogram.hpp`, các nhánh `Uniform`/`Skewed` ở `src/generate_data.cpp`, và các ca đáp án tính tay, vùng chỉ số, contention và tham số sai trong `tests/test_histogram.cpp`. `QA_REPORT.md` cũ ghi số đoạn đã đối chiếu trong lần trước là hai, nên đợt này kiểm cả ba đoạn mã bài học có dẫn chiếu cùng các ví dụ đọc mã quiz.

## Vấn đề đã xác minh

| Mã | Mức độ | Bằng chứng và tái hiện | Nguyên nhân | Hướng xử lý và trạng thái |
|---|---|---|---|---|
| GD1-SRC-01 | Low | Mở bài OpenMP, Serial, Atomic hoặc quiz đọc mã. Trích đoạn thiếu phạm vi dòng, một số quiz đã bỏ bình luận hoặc đổi xuống dòng trong đoạn dự án. | Trích đoạn được định dạng thủ công, thiếu trường truy vết. | Đã sửa nội dung và hiển thị tên tệp, tên hàm, phạm vi dòng. Đã đối chiếu lại nguyên văn. |
| GD1-NOTE-02 | Medium | Trong bài Atomic, lưu ghi chú bắt đầu bằng một dòng trống rồi gõ `Ôn <b>atomic</b>`. Reload qua `file://`. Dữ liệu lưu giữ LF đầu, ô ghi chú cũ bỏ LF khi nạp lại. | Trình phân tích HTML bỏ ký tự xuống dòng đầu tiên nội tuyến ngay sau thẻ mở `textarea`. | Đã sửa bằng cách khởi tạo ô trống rồi gán `.value`. PASS sau reload thực trên Edge và Chrome. |

## Trạng thái mã dự án và giới hạn

Các tệp `include/histogram.hpp`, ba `.cpp` trong `src/`, `tests/test_histogram.cpp` và `CMakeLists.txt` hiện khớp SHA-256 với bản ZIP bài tập lớn tương ứng. Thư mục Git cục bộ chưa có `HEAD` xác minh được. Mốc đối chiếu lấy theo ngày kiểm và tệp thực tế, thay vì gán một commit không có trong bản khảo sát. Build có thư viện Histogram TV1, executable test và chương trình probe kiểm toán ngoài target. Chưa thấy mã Local + Merge của TV2, mã Dot Product của TV3, runner benchmark hay dữ liệu đo thô. Dot Product vẫn là bài chung bắt buộc theo kế hoạch nhóm và đề mục I.A1 đã đối chiếu ở Giai đoạn 1.

Phạm vi là các trình duyệt Windows trong bảng và luồng đã chạy. Mô phỏng JavaScript không xác minh tính an toàn đa luồng của C++/OpenMP. Chưa có cơ sở kiểm chứng hiệu năng của các thuật toán trên máy đo của nhóm.
