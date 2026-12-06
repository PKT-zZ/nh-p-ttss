# Đối chiếu học liệu với dự án MI4364

## Kết quả khảo sát

Bài tập lớn gồm bài chung **tích vô hướng hai vector** và Chủ đề 4 **Histogram song song cho dữ liệu lớn**. Đề gốc mục I.A1 giao Dot Product cho mọi nhóm. Kế hoạch nhóm tìm được ở thư mục cha xác nhận phân công TV1 làm nền tảng Histogram/Atomic và thí nghiệm A theo kích thước, TV2 làm Local + Merge, tích hợp build và thí nghiệm B theo số bin, TV3 làm Dot Product, runner chung và thí nghiệm C. Cách gọi Dot Product là phần bổ sung trong `CONTEXT.md` cũ đã được báo cáo kiểm toán đính chính. [Kế hoạch nhóm](../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx) · [Kế hoạch TV1](../BTL_MI4364_Ke_hoach_thanh_vien_1_Histogram.md) · [Báo cáo kiểm toán](../BTL_MI4364_Histogram/docs/BAO_CAO_KIEM_TRA_TONG_THE.md)

Mã cục bộ xác nhận API, hai hàm Histogram, generator và executable test của TV1. Báo cáo kiểm toán ngày 21/11/2026 ghi nhận build Release với GCC 16.2.0, OpenMP C++ 5.2 và CTest đạt 1/1. Thư mục kiểm toán có log CTest và log probe để đối chiếu. Bộ test đã có đáp án tính tay, so từng bin và kiểm tra seed. Chưa thấy mã Local + Merge, Dot Product, CLI đo hoặc dữ liệu benchmark trong bản khảo sát. [CMake](../BTL_MI4364_Histogram/CMakeLists.txt) · [Mã test](../BTL_MI4364_Histogram/tests/test_histogram.cpp) · [Báo cáo kiểm toán](../BTL_MI4364_Histogram/docs/BAO_CAO_KIEM_TRA_TONG_THE.md)

Khảo sát lại ngày 22/11/2026 cho Giai đoạn 2 vẫn cho kết quả này. Sáu tệp của dự án khớp với bản ZIP tương ứng và Git cục bộ chưa có commit để định danh mốc. SHA-256 của bản sao trong Code Explorer dùng nội dung UTF-8 với xuống dòng LF. CTest của build Release sẵn có chạy lại đạt 1/1. [Kiểm toán Giai đoạn 1](AUDIT_GD1_BEFORE_GD2.md)

Ngày 24/11/2026, khi bổ sung mục Bảo vệ TV1, sáu tệp nguồn vẫn khớp Code Explorer. Phần TV2 về Local + Merge và nhóm đo B, phần TV3 về Dot Product và công cụ đo nhóm C dùng thiết kế và phân công trong kế hoạch, mục 2.3, 3 và 4. [Kế hoạch nhóm](../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx)

Website OOP được khảo sát qua ZIP ở thư mục anh em `OOP`. Thanh điều hướng, học liệu tách khỏi giao diện, sao lưu JSON và hỗ trợ `file://` là các đặc điểm tham khảo. Mô phỏng MI4364 dùng trạng thái byte, công thức và biểu đồ đếm theo từng bước. [ZIP học liệu OOP](../../OOP/OOP_Offline_Learning.zip)

## Bảng nguồn

| Chủ đề | Nguồn | Hàm hoặc phần liên quan | Bằng chứng và giới hạn |
|---|---|---|---|
| Tổng quan, TV1–TV3, A1 | [Kế hoạch nhóm](../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx), [kiểm toán](../BTL_MI4364_Histogram/docs/BAO_CAO_KIEM_TRA_TONG_THE.md) | Mục 4 của kế hoạch, các phát hiện F01–F03, mục I.A1 của đề gốc | Đã đọc trực tiếp đề gốc `Chu-de-NHOM-2026-1-v1s.docx`, đang để ngoài thư mục dự án. Kế hoạch cho biết phân công, còn CMake và source cho biết khả năng tích hợp thực tế. |
| API và ánh xạ | [histogram.hpp](../BTL_MI4364_Histogram/include/histogram.hpp), [histogram_serial.cpp](../BTL_MI4364_Histogram/src/histogram_serial.cpp) | `Counts`, `histogram_serial`, `histogram_atomic`, `bin = (value * bins) / 256` | Đã xác minh miền byte, B=1–256, chỉ số bin từ 0, bộ đếm 64 bit và kết quả rỗng gồm B số 0. |
| Serial | [histogram_serial.cpp](../BTL_MI4364_Histogram/src/histogram_serial.cpp) | Kiểm tra B, tạo vector, vòng `for` và `++counts[bin]` | Mã thực. Bất biến tiền tố và Θ(N+B) là phân tích thuật toán từ mã. |
| OpenMP và Atomic | [histogram_atomic.cpp](../BTL_MI4364_Histogram/src/histogram_atomic.cpp), [CMakeLists.txt](../BTL_MI4364_Histogram/CMakeLists.txt) | `schedule(static)`, `num_threads(requested_threads)`, `#pragma omp atomic`, `OpenMP::OpenMP_CXX` | Mã thực. Số luồng trong giao diện là số yêu cầu. API trả vector đếm. Mẫu chia cho 2/4/8 luồng trong bài là mô hình. [OpenMP 5.2 về vòng lặp worksharing](https://openmp.org/spec-html/5.2/openmpse66.html) |
| Race và tranh chấp | [pcam_histogram.md](../BTL_MI4364_Histogram/docs/pcam_histogram.md), [histogram_atomic.cpp](../BTL_MI4364_Histogram/src/histogram_atomic.cpp) | Đọc–tính–ghi và cập nhật ở cùng bin | Ví dụ xen kẽ là mô hình giảng dạy. Dự đoán về bin nóng và false sharing cần phép đo để đánh giá mức độ. |
| Sinh dữ liệu | [generate_data.cpp](../BTL_MI4364_Histogram/src/generate_data.cpp) | `generate_data`, `std::mt19937_64`, `std::shuffle` | Mã thực. Skewed ép `floor(0,9N)` phần tử bằng 0 rồi sinh phần còn lại và xáo trộn. Có thể có thêm số 0 ở phần sinh đều. |
| Tính đúng và build | [test_histogram.cpp](../BTL_MI4364_Histogram/tests/test_histogram.cpp), [CMake](../BTL_MI4364_Histogram/CMakeLists.txt), [hướng dẫn TV1](../BTL_MI4364_Histogram/docs/HUONG_DAN_HOAN_THANH_TV1.md), [hướng dẫn kiểm tra](../BTL_MI4364_Histogram/docs/HUONG_DAN_KIEM_TRA_THU_CONG.md) | `check_counts`, `test_hand_calculated_cases`, `test_loop_partitioning`, `test_generator_and_contention`, `test_invalid_arguments` | Đã đọc test và đối chiếu báo cáo. Lệnh CTest có một mục đăng ký gọi executable chạy nhiều ca. |
| Histogram Visualizer | [lab.js](js/lab.js), [histogram_serial.cpp](../BTL_MI4364_Histogram/src/histogram_serial.cpp) | Ánh xạ trực tiếp khi chạy từng bước, đối chứng bằng biên `ceil(256k/B)` | JavaScript diễn lại cách đếm. Trục số đếm cho dữ liệu người học nhập hoặc mẫu giảng dạy. |
| PCAM và Local + Merge | [pcam_histogram.md](../BTL_MI4364_Histogram/docs/pcam_histogram.md), [kế hoạch nhóm](../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx) | Partitioning, Communication, Agglomeration, Mapping. Kết hợp histogram theo bin. | Có bản thảo thiết kế. Chưa thấy hiện thực Local + Merge trong API, `src/` hay CMake. |
| Dot Product | [Kế hoạch nhóm](../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx), [kiểm toán](../BTL_MI4364_Histogram/docs/BAO_CAO_KIEM_TRA_TONG_THE.md) | Bản tuần tự và OpenMP reduction theo phân công TV3 | Bài chung bắt buộc theo I.A1. Mẫu tính tay trong website minh họa lý thuyết. Chưa thấy hiện thực C++ trong snapshot. |
| Benchmark | [Kế hoạch TV1](../BTL_MI4364_Ke_hoach_thanh_vien_1_Histogram.md), [kiểm toán](../BTL_MI4364_Histogram/docs/BAO_CAO_KIEM_TRA_TONG_THE.md) | Thí nghiệm A, pilot, số luồng yêu cầu/thực tế, file thô | Kế hoạch và đề xuất cách đo đã có. Chưa thấy runner, CSV thô, bảng hoặc biểu đồ kết quả. Thời gian chạy CTest kiểm tính đúng thuộc phạm vi kiểm thử. |

## Trích đoạn mới và phạm vi Code Explorer

| Nơi sử dụng | Tệp và dòng | Thành phần | Trạng thái |
|---|---|---|---|
| Chương 4 | [histogram_atomic.cpp](../BTL_MI4364_Histogram/src/histogram_atomic.cpp), 33–34 | `histogram_atomic`, chỉ thị và phép tăng | So khớp nguyên văn. Là nguồn thư viện `histogram`. |
| Chương 8 | [lessons-gd2.js](data/lessons-gd2.js), mục `example-code` | `histogram_local_demo` | Ví dụ giảng dạy C++17/OpenMP đã biên dịch và kiểm thử riêng. Đề xuất Local + Merge nằm trong kế hoạch của TV2. |
| Chương 9 | [generate_data.cpp](../BTL_MI4364_Histogram/src/generate_data.cpp), 12–23 và 25–36 | `generate_data`, khởi tạo engine, Uniform và Skewed | So khớp nguyên văn. Là nguồn thư viện `histogram`. |
| Chương 15 | [CMakeLists.txt](../BTL_MI4364_Histogram/CMakeLists.txt), 12–24 | Target thư viện, liên kết OpenMP và test | So khớp nguyên văn. |
| Code Explorer, API | [histogram.hpp](../BTL_MI4364_Histogram/include/histogram.hpp), 7–36 | Namespace, `Counts`, `Distribution` và khai báo | Đối chiếu cả tệp và phạm vi chú giải. |
| Code Explorer, Serial và Atomic | [histogram_serial.cpp](../BTL_MI4364_Histogram/src/histogram_serial.cpp), 7–21 và [histogram_atomic.cpp](../BTL_MI4364_Histogram/src/histogram_atomic.cpp), 8–37 | `histogram_serial`, `histogram_atomic` | Đối chiếu cả hai tệp và phạm vi chú giải. |
| Code Explorer, generator | [generate_data.cpp](../BTL_MI4364_Histogram/src/generate_data.cpp), 9–42 | `generate_data` | Đối chiếu cả tệp và phạm vi chú giải. |
| Code Explorer, bộ test | [test_histogram.cpp](../BTL_MI4364_Histogram/tests/test_histogram.cpp), 14–35, 37–68, 70–81, 83–129, 131–156, 160–172 | `require` và `check_counts`, tính tay, chia việc, generator/contention, đối số sai, `main` | Đối chiếu cả tệp. Đây là executable `test_histogram` đăng ký dưới tên `histogram_correctness`. |
| Code Explorer, CMake | [CMakeLists.txt](../BTL_MI4364_Histogram/CMakeLists.txt), 1–24 | C++17, OpenMP, `histogram`, `test_histogram` và CTest | Đối chiếu cả tệp và phạm vi chú giải. |

Lệnh `node MI4364_Offline_Learning/tools/check-source.cjs` đối chiếu nội dung, SHA-256 và phạm vi dòng của Code Explorer với tệp hiện tại. Bảng trích đoạn Giai đoạn 1 nằm trong [AUDIT_GD1_BEFORE_GD2.md](AUDIT_GD1_BEFORE_GD2.md).

## Kiến thức và mô hình Giai đoạn 2

Ngày 03/12/2026, các tệp nguồn trong thư mục bài tập lớn và danh mục mã trong bản ZIP vẫn chỉ có hai hàm Histogram của TV1, bộ sinh, khai báo chung và chương trình kiểm thử. Bài OpenMP dùng mã C++ giảng dạy cho Dot Product. Bảng thời gian trong bài sinh dữ liệu dùng số giả định để luyện tính trung vị, mức tăng tốc và hiệu suất. Phân công và phạm vi phép đo theo mục 2–4 của [kế hoạch nhóm](../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx).

Về công cụ, dự án khai báo CMake tối thiểu 3.16. Có thể vào thư mục build để chạy CTest ở phiên bản này. Tùy chọn chỉ định thư mục từ bên ngoài được thêm ở phiên bản 3.20. [Ghi chú phát hành CMake 3.20](https://cmake.org/cmake/help/v3.20/release/3.20.html#ctest)

- Nghĩa của data race và happens-before dựa trên mục `[intro.races]` của bản thảo C++. Phép minh họa read–modify–write trong bài dùng lịch đã chọn. [Bản thảo C++](https://eel.is/c%2B%2Bdraft/intro.races)
- Mô tả worksharing, lịch `static`, Atomic, critical và reduction theo OpenMP 5.2, các mục 11.5.3, 15.8.4, 15.2 và 5.5.8. Chia khối cân bằng và từng lượt đếm trong website là cấu hình giảng dạy. [Đặc tả OpenMP 5.2](https://www.openmp.org/wp-content/uploads/OpenMP-API-Specification-5-2.pdf)
- Race, phân chia chỉ số và đối chiếu ba thuật toán dùng bộ đếm số nguyên của mô phỏng. Phòng phân phối dùng bộ sinh riêng qua seed 32 bit và quy tắc ép số 0 tương tự C++. Nguồn dữ liệu của các công cụ là mẫu giảng dạy và dữ liệu người học tự nhập. [So sánh và chia việc](js/comparison.js) · [Race và phân phối](js/study-labs.js)
