# Kiểm thử website MI4364 Giai đoạn 2

Ngày 22/11/2026 trên Windows. Dùng Edge 158 và Chrome 157 ở chế độ headless với DevTools cục bộ, mỗi lượt một hồ sơ trình duyệt riêng. Trang mở bằng `file://`, với mạng của trang bị chặn. Dùng Node 24 để kiểm cú pháp, học liệu và mô hình đếm. Dùng GCC portable 16.2.0 và OpenMP cho ví dụ C++ của chương 8.

**PASS** là ca đã chạy và đạt kết quả kỳ vọng. **NOT RUN** là phép đo hoặc ca chưa thực hiện. **NOT APPLICABLE** là ca ngoài phạm vi của sản phẩm đang bàn giao. Các test browser dưới đây chạy lại cùng một bộ ca trên Edge và Chrome.

## Cấu trúc và nội dung

| Ca | Đầu vào và cách kiểm | Kỳ vọng | Thực tế | Kết quả |
|---|---|---|---|---|
| GD2-01 | `index.html`, lộ trình, dữ liệu bài và ngân hàng luyện tập. Kiểm cú pháp và mở DOM qua file URL. | Mọi tài nguyên cục bộ tồn tại. 18 chương, 10 bài có nội dung, ID hợp lệ và liên kết mở được. | 18 chương, 10 bài, 44 quiz, 30 thẻ, 28 vấn đáp. Có gợi ý và giải thích cho từng câu trắc nghiệm. ID Giai đoạn 1 còn nguyên. | PASS |
| GD2-02 | Sáu tệp C++/CMake gốc và 11 phạm vi Code Explorer. Chạy `node MI4364_Offline_Learning/tools/check-source.cjs`. | Bản sao, hash và phạm vi chú giải khớp. | Cả sáu tệp và 11 phạm vi đạt. SHA-256 nguyên tệp trước/sau triển khai cũng khớp. | PASS |
| GD2-03 | Trích đoạn được gắn nhãn mã thực trong 10 chương. Đối chiếu nội dung đã giải mã HTML và dấu xuống dòng. | Nội dung khớp tệp và dòng đã ghi. | Ba đoạn C++ cũ trong bài, ba đoạn cũ trong quiz, lệnh build từ tài liệu và bốn đoạn mới khớp. Phạm vi xem trong bảng nguồn. | PASS |
| GD2-04 | Trích đúng ví dụ `histogram_local_demo` từ HTML, biên dịch C++17 `-O2 -Wall -Wextra -Werror -fopenmp`. So 8 họ input × B=1/3/4/16/64/256 × T=1/2/4/8 với đối chứng biên bin. | Đúng từng bin, tổng N. Ba đối số sai bị từ chối. Chạy lại được với giới hạn đội nhỏ hơn yêu cầu. | 192 tổ hợp và 3 ca lỗi đạt, cả khi chạy lại với `OMP_THREAD_LIMIT=2`. Kết quả thuộc ví dụ bài học. | PASS |
| GD2-05 | CTest trên Release đã build tại `build-audit-mi4364`. | Executable tính đúng chạy đạt. | `histogram_correctness` 1/1. | PASS |

## Kết quả mô hình và mô phỏng

| Ca | Đầu vào và thao tác | Kỳ vọng | Thực tế | Kết quả |
|---|---|---|---|---|
| GD2-06 | Race với `count=0`. Hai luồng đọc trước khi ghi. Chạy đủ sáu bước, sau đó chọn lịch luồng 0 xong trước và chế độ Atomic. | Lịch xen kẽ đọc `[0,0]`, kết thúc 1. Lịch nối tiếp trong mô hình kết thúc 2. Atomic có hai cập nhật trọn vẹn, kết thúc 2. | Ba vết thực thi khớp từng bước trong Node và ở các điều khiển browser. | PASS |
| GD2-07 | Race tốc độ nhanh, bấm chạy liên tiếp, tạm dừng, đặt lại, chuyển Atomic khi đang chạy. | Một lịch chạy tại mỗi thời điểm. Số đếm đứng khi dừng và về 0 khi reset hoặc đổi chế độ. | Sau chờ lâu hơn khoảng bước, trạng thái dừng và bước Atomic `0/2` giữ nguyên. | PASS |
| GD2-08 | Cùng input `[0,30,128,190,255]`, B=4. Đổi lần lượt Serial, Atomic, Local + Merge. Dùng T=8 cho bản song song, xem lượt đếm và gộp. Thử thêm ví dụ 7 byte với T=2 trong hướng dẫn. | Luồng rỗng không tăng bin. Atomic giữ đủ lượt và báo các đích trùng. Global của Local giữ 0 trong pha đếm. | Cả ba trả `[2,0,2,1]` ở mẫu 5 byte. Local đạt sau tám hàng gộp. Ở mẫu 7 byte, Global sau từng hàng là `[1,0,2,1]` rồi `[3,0,3,1]`. | PASS |
| GD2-09 | Mô hình so sánh với dãy rỗng, đơn, trùng, Uniform, Skewed, sát biên, 256 byte và các dãy đối lập. T=1/2/4/8, 9 cấu hình B gồm 1/256. | Đối chiếu từng ô bằng bất đẳng thức nguyên theo biên bin. Kiểm mỗi bước, số đếm không âm và tổng bằng N khi xong. | 1.080 lượt hoàn tất, 53.190 lượt đếm và 1.215 lượt gộp đạt. Nhóm luồng nhắm cùng bin khớp sự kiện trong mô hình. 12 ca cấu hình sai bị từ chối. | PASS |
| GD2-10 | Đổi thuật toán, thay input trong khi tự chạy, nhập lỗi, rời trang rồi quay lại, thử `[255]`/B=256 và dãy rỗng/B=1. | Dừng cấu hình cũ, giữ kết quả đã áp dụng khi báo lỗi, dùng lại bộ đếm 0 cho lượt mới. | Không có đếm tiếp từ timer cũ. `255` vào bin 255 sau phân trang, đầu vào rỗng có tổng 0. | PASS |
| GD2-11 | Chia chỉ số. N=5/T=8, N=0 và N=10/T=2/chunk=3. Kiểm thêm mọi N=0–256, T=1/2/4/8, khối và 5 kích thước chunk. | Mỗi chỉ số đúng một chủ sở hữu. Các luồng rỗng có hàng hiển thị riêng. N=10 chia `[0,1,2,6,7,8]` và `[3,4,5,9]` ở chu kỳ chunk. | 6.168 cấu hình và 3 mẫu tính tay đạt. Các hàng DOM khớp các dãy chỉ số kỳ vọng. | PASS |
| GD2-12 | Phòng phân phối. Uniform cùng seed và sau khi đổi seed. Skewed N=10, B=4, toàn 0, N=0 và N=-1. | Cùng seed giữ mẫu, Skewed ép 9 số 0 và tổng 10, toàn 0 ra `[10,0,0,0]`, N rỗng tổng 0, N sai giữ biểu đồ trước. | Browser đạt. Node chạy thêm 140 tổ hợp phân phối/N/seed, thấy 12 mẫu Skewed sinh thêm số 0, và 6 đầu vào ngoài miền bị từ chối. | PASS |
| GD2-13 | Histogram Visualizer cũ. Đếm `[0,30,128,190,255]`, B=4; B=1/256; nhập sai và thao tác timer. Kiểm mọi byte và mọi B. | Kết quả `[2,0,2,1]` ở mẫu và cận đúng ở các biên. | 65.536 ánh xạ, 2.304 histogram đầy đủ và 7.800 tiền tố đạt trong lần kiểm nền. Thao tác cũ qua browser đạt lần nữa. | PASS |

## Trình duyệt, tiến độ và giao diện

| Ca | Đầu vào và thao tác | Kỳ vọng | Thực tế | Kết quả |
|---|---|---|---|---|
| GD2-14 | Mở Code Explorer, chọn Atomic, mở chú thích dòng 32–35, chuyển chế độ toàn tệp, chọn hàm kiểm chia việc rồi chuyển generator và CMake. | Mã đúng dòng, vùng chú thích tô sáng, toàn tệp đủ 39 dòng Atomic, URL đổi theo lựa chọn. | Bản trích Atomic 8–37 khớp văn bản lưu. Dòng 33 là pragma, chọn test đưa đến dòng 70–81, generator có `std::shuffle` ở dòng 34 và CMake có `add_test` dòng 24. | PASS |
| GD2-15 | Tìm `tinh toan song song`, `đồng bộ`; mở từng bài cũ/mới, kiểm quiz và lời giải, lật thẻ và tự đánh giá vấn đáp. | Tìm tiếng Việt cả hai dạng. Mục cần ôn ghi đúng và gợi ý dùng được. | Luồng bài cũ đạt. Bốn quiz mới đại diện chấm và hiện lời giải, thẻ Race và vấn đáp Local mở được. | PASS |
| GD2-16 | Dùng ghi chú có LF đầu, tiếng Việt và đoạn giống thẻ HTML. Đánh dấu cần ôn và đổi theme, tải lại trang. | Giữ nguyên nội dung và trạng thái sau tải lại. Ghi chú hiển thị dạng văn bản. | Đạt trên cả hai trình duyệt, gồm LF đầu và dữ liệu ô ghi chú bằng dữ liệu lưu. | PASS |
| GD2-17 | Xuất bản v1 chứa ID Giai đoạn 1, thử JSON hỏng, phiên bản 9 và bản thiếu trường, rồi nhập lại bản hợp lệ. Giả lập kho lưu bị chặn. | Bản lỗi giữ nguyên dữ liệu. Bản hợp lệ chỉ thay khi xác nhận. Phiên thiếu kho lưu vẫn mở và cảnh báo. | Tệp tải đúng dữ liệu v1. Trạng thái ôn và ghi chú tồn tại sau khi xác nhận và reload. Cảnh báo và đổi theme hoạt động khi kho bị chặn. | PASS |
| GD2-18 | Các tuyến cũ và mới ở 1440, 768, 390, 320 px. Kiểm thêm tất cả tuyến mới ở 320 px tối. Xem ảnh đại diện so sánh, Code Explorer, Race và phân phối. | Trang không tràn ngang. Bảng và khối mã rộng có vùng cuộn riêng. Menu di động đóng sau khi chọn trang. | Đạt chiều rộng ở Edge và Chrome. Bố cục mới giữ được điều khiển và kết quả đọc rõ. | PASS |
| GD2-19 | Điều hướng toàn bài trong Edge/Chrome, chặn HTTP(S) và theo dõi ngoại lệ runtime. | Hoạt động trực tiếp qua `file://`. | 0 yêu cầu HTTP/HTTPS của trang, 0 ngoại lệ JavaScript. | PASS |

## Sửa lỗi và giới hạn

- Hai lỗi nền là thiếu truy vết đoạn mã và mất LF đầu ghi chú đã xử lý trong đợt kiểm toán. Mã vấn đề và cách tái hiện được ghi trong [AUDIT_GD1_BEFORE_GD2.md](AUDIT_GD1_BEFORE_GD2.md).
- **NOT RUN** benchmark thật. Snapshot chưa có runner hay dữ liệu đo. Mức tranh bin hiển thị trong mô phỏng là dấu hiệu để đặt giả thuyết.
- **NOT APPLICABLE** test phiên bản Local + Merge hoặc Dot Product của dự án do chưa có nguồn tương ứng trong snapshot. Kiểm tra mô hình JavaScript và ví dụ C++ riêng có phạm vi như bảng trên.
- **NOT RUN** trên điện thoại vật lý và trình duyệt ngoài Edge/Chrome Windows. Kiểm 320–768 px bằng viewport trình duyệt.

## Rà soát sau bàn giao

| Ca | Tái hiện và nguyên nhân | Bản sửa và kết quả |
|---|---|---|
| GD2-20 | Mở bài Atomic ở tab A và Serial ở tab B cùng hồ sơ. Ghi chú và đánh dấu ở A rồi làm tương tự ở B. Bản cũ ghi cả dữ liệu trong bộ nhớ của B và làm mất mục của A. | Đọc bản lưu mới nhất trước khi ghi một mục. PASS trên Edge và Chrome với ghi chú, trạng thái bài, thẻ, vấn đáp và cờ ôn quiz lưu luân phiên qua hai tab. Tệp JSON tải về đọc được cả hai ghi chú. |
| GD2-21 | Đặt `choice=30` cho một quiz có bốn phương án trong JSON v1. Bản cũ dựa vào giới hạn chung và chấp nhận tệp. | Kiểm số lựa chọn thực của câu hỏi đã biết. PASS từ chối trước khi thay thế. Nếu mục lỗi đã vào kho cục bộ từ bản cũ, bỏ mục đó khi đọc và giữ ghi chú cùng các mục hợp lệ. JSON v1 hợp lệ vẫn khôi phục sau xác nhận. |
| GD2-22 | Local + Merge nhận dãy rỗng. Trạng thái đã hoàn tất nhưng dòng tổng kết ghi đã gộp 0 trên T hàng. | PASS. Hiển thị dãy rỗng bỏ qua gộp và trả B số 0. |
| GD2-23 | Kiểm lại từng cặp byte–B và 7 họ đầu vào gồm dãy rỗng, dãy 1 byte, lặp, biên, đủ 256 byte, Uniform và Skewed. Dùng mọi B và T=1/2/4/8 trong ba chế độ. | PASS 65.536 cặp ánh xạ và 21.504 ca đối chiếu Histogram theo từng bin với tham chiếu dùng bất đẳng thức nguyên. CTest vẫn đạt 1/1. |
| GD2-24 | Ngày 24/11/2026, mở mục Bảo vệ TV1 từ sidebar và Vấn đáp, tìm `thuyet trinh` và `Dot Product`, mở và đóng câu trả lời. Kiểm 1440, 390 và 320 px trên Edge qua `file://` với mạng bị chặn. | PASS. Đủ 5 mốc nói, 3 phần thành viên, 8 câu hỏi và 5 mục tự kiểm. Không tràn ngang, dữ liệu tiến độ và localStorage giữ nguyên, không có yêu cầu HTTP/HTTPS hay lỗi JavaScript. Đã đối chiếu các ví dụ Histogram, gộp hai hàng, Dot Product và speedup giả định. |

## Kiểm tra bản biên tập ngày 03/12/2026

- Đã mở trực tiếp `index.html` trên Edge khi ngắt mạng, kiểm tra 167 màn hình và các đích liên kết nội bộ. Các bài, mục PCAM, bảng benchmark, ví dụ Dot Product và chú giải mã đều mở được. Tìm kiếm có dấu và không dấu, giao diện sáng/tối, xuất/nhập JSON v1 và tải lại ghi chú đều đạt. Không ghi nhận lỗi console hoặc yêu cầu HTTP/HTTPS.
- Giữ các ID của 10 bài, 44 câu trắc nghiệm, 30 thẻ và 28 câu vấn đáp, cùng vị trí đáp án đúng. Đã kiểm 65.536 cặp byte–B, 21.504 lượt đối chiếu Histogram và 6.168 cách chia chỉ số. Mô phỏng race cho kết quả 1 và 2 theo hai lịch minh họa, và 2 khi dùng Atomic.
- Sáu tệp trong Code Explorer khớp mã nguồn. Bản build Release mới của phần TV1 đạt CTest 1/1. Hai hàm Dot Product giảng dạy được biên dịch và thử với dãy rỗng, ca tổng 17, ca tổng 65.039 và hai vector lệch độ dài. Số liệu trong bài benchmark là giả định.
