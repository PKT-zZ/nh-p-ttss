# Kiểm tra bàn giao ngày 04/12/2026

## Biên dịch

- Chạy thành công `build.ps1` bằng XeLaTeX/MiKTeX hiện có; bìa biên dịch cùng nội dung, không ghép PDF thủ công.
- PDF A4, 6 trang: bìa; mục lục; danh mục bảng; 3 trang khung nội dung và phụ lục.
- Log cuối `build/main.log`: không lỗi, không cảnh báo, không overfull/underfull box, không thiếu ký tự, không tham chiếu chưa giải quyết.
- Không cài thêm phần mềm/gói TeX, không thay đổi cấu hình hệ thống. Dùng BibTeX/style `unsrt` sẵn có để tránh phụ thuộc bổ sung.

## Kiểm tra trực quan PDF chính

- Render cả 6 trang bằng Poppler và trực tiếp xem từng ảnh `ttss-page-1.png` đến `ttss-page-6.png`.
- Bìa đối chiếu PDF OOP đã nộp: giữ logo, khung/hoa văn, bố trí và tỷ lệ chữ; thay toàn bộ thông tin học phần/đề tài/nhóm phù hợp.
- Font nhúng Times New Roman; tiếng Việt có dấu rõ. Lề, tiêu đề và chú thích nhất quán, không chồng chữ hoặc mất chữ.
- Bìa không in số; phần đầu i–ii, thân bài 1–3. Mục lục và 3 mục danh mục bảng khớp vị trí thực.
- Không có trang trắng hoàn toàn; các phần còn ngắn do chủ đích chỉ tạo khung rỗng.
- Đã xem bìa render trắng đen: logo và mọi thông tin vẫn phân biệt rõ; thân bài dùng màu đen.
- Không có `??`, tên/mã môn OOP, lớp/nhóm/sinh viên OOP hoặc ghi chú về công cụ tạo tài liệu trong PDF.

## Kiểm tra thành phần LaTeX

- Driver `component_check.tex`: công thức đánh số và tham chiếu, C++/OpenMP, mã giả Unicode, 3 loại bảng mẫu, phụ lục và trích dẫn nguồn thật.
- Khối mã 86 dòng và mã giả 85 dòng ngắt qua trang thành công; dòng Unicode rất dài tự bẻ dòng, không tràn lề. Đã render và xem 5 trang kiểm tra.
- XeLaTeX → BibTeX → XeLaTeX chạy thành công; không có tham chiếu/trích dẫn lỗi hoặc cảnh báo ở log cuối.
- Đã sao chép nguồn sang thư mục thử độc lập, bật nguồn tham khảo và chạy chính `build.ps1`: tự gọi BibTeX, tạo PDF thành công, không cảnh báo. Bản sao thử đã được dọn sau khi kiểm tra.
- Main không nạp ví dụ, nguồn thử, mã thử hoặc bài tích vô hướng tùy chọn. `references.bib` chính vẫn chỉ có comment.

## Phạm vi và bảo toàn nguồn

- Mọi file được tạo/chỉnh sửa chỉ nằm dưới `Bao_Cao_TTSS_Template/`.
- Đối chiếu SHA-256 trước/sau của 20 tệp nguồn/tài nguyên OOP và TTSS: không tệp nào thay đổi; danh sách tại `source_hashes.json`.
- Recorder `build/main.fls` không có tài nguyên đầu vào từ thư mục OOP; logo đã được sao chép vào `figures/fami.png`.
- Chưa có đề giao/rubric gốc hiện hành; không xác nhận bài tích vô hướng là bắt buộc.
- Còn thiếu lớp TTSS, số nhóm TTSS, họ tên/MSSV ba thành viên, tháng/năm nộp và URL kho mã chung; quản lý tại `config/metadata.tex`.
