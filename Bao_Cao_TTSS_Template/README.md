# Template báo cáo MI4364

Khung LaTeX cho **Histogram song song cho dữ liệu lớn**, gồm cả trang bìa. PDF chỉ có hệ thống đề mục, thông tin hành chính đã xác minh và ba bảng trống; chưa có nội dung chuyên môn, số đo hay tài liệu tham khảo. Toàn bộ thư mục có thể sao chép sang máy khác, không phụ thuộc dự án OOP.

## Biên dịch

Cần **XeLaTeX** trong MiKTeX hoặc TeX Live. Máy hiện tại đã có MiKTeX. Dùng Times New Roman và Consolas nếu có; tự chuyển sang TeX Gyre Termes và Latin Modern Mono nếu thiếu. Nguồn `.tex` lưu UTF-8. Không dùng pdfLaTeX.

Từ PowerShell, tại thư mục chứa `main.tex`:

```powershell
.\build.ps1
```

Nếu máy chặn chạy script, dùng chính sách chỉ áp dụng cho tiến trình này:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
```

Script chạy XeLaTeX nhiều lượt để ổn định mục lục/tham chiếu, tự gọi **BibTeX** khi bật tài liệu tham khảo, rồi xuất `Bao_Cao_TTSS_Template.pdf` ở gốc thư mục. Trung gian và log nằm trong `build/`. Khi có lỗi, PDF ở gốc vẫn là bản biên dịch thành công trước đó; xem log trước khi sử dụng. Script không bật shell-escape, không tự cài package và không thay đổi cấu hình hệ thống.

Biên dịch thủ công khi chưa bật tài liệu tham khảo:

```powershell
New-Item -ItemType Directory -Force build | Out-Null
xelatex --disable-installer -no-shell-escape -interaction=nonstopmode -halt-on-error -output-directory=build main.tex
# Lặp lại lệnh XeLaTeX trên thêm hai lượt.
Copy-Item build/main.pdf Bao_Cao_TTSS_Template.pdf -Force
```

`--disable-installer` dành cho MiKTeX; bỏ tùy chọn đó khi dùng TeX Live. Các package chính: `fontspec`, `geometry`, `setspace`, `amsmath`, `amssymb`, `graphicx`, `booktabs`, `tabularx`, `longtable`, `pdflscape`, `fvextra`, `needspace`, `tikz`, `pgfornament`, `xurl`, `hyperref`. Quản lý nguồn dùng BibTeX với style chuẩn `unsrt`, không cần BibLaTeX/Biber. Nếu máy khác báo thiếu gói, bổ sung đúng gói qua trình quản lý TeX của máy đó.

## Chỉnh sửa và tổ chức

| Nơi chỉnh | Mục đích |
| --- | --- |
| `config/metadata.tex` | Tên đề tài, học phần, giảng viên, lớp, nhóm, ba sinh viên, ngày nộp, URL và các công tắc |
| `config/preamble.tex` | Font, lề, tiêu đề, mục lục, bảng/hình, mã nguồn và mã giả |
| `frontmatter/cover.tex` | Bố trí bìa; logo riêng tại `figures/fami.png` |
| `chapters/01_...tex` đến `06_...tex` | Nội dung từng chương; viết dưới các đề mục và thay comment bằng nội dung thật |
| `tables/` | Ba bảng trống đang dùng và các bảng mẫu chưa đưa vào PDF |
| `appendices/huong_dan_tai_lap.tex` | Cách build/chạy chương trình, tái lập test/benchmark và liên kết kho mã |
| `references.bib` | Bản ghi các nguồn thực đã sử dụng |
| `examples/thanh_phan.tex` | Ví dụ cú pháp, tách khỏi PDF chính |

Mọi thông tin sinh viên được khai báo một lần trong metadata. Bảng phân công để trống vì chưa có thông tin cá nhân và phân công cuối cùng được xác nhận. `ReportTitleCover` là cách viết hoa của `ReportTitle`; cập nhật cả hai nếu đổi tên đề tài. Khi thêm chương, dùng `\ReportChapter{Tên chương}`, `\subsection{Tên mục}` cho mục 1.1 và `\subsubsection` cho mục 1.1.1. Không dùng `\chapter` vì lớp tài liệu là `article`, theo cách tổ chức của OOP.

## Cấu trúc nội dung

1. **Giới thiệu đề tài:** đặt vấn đề; phát biểu; mục tiêu; phạm vi.
2. **Cơ sở lý thuyết:** Histogram; song song và OpenMP; tiêu chí hiệu năng.
3. **Phân tích và thiết kế:** tuần tự; PCAM; Atomic; cục bộ và gộp; đồng bộ/tranh chấp/cân bằng tải; độ phức tạp và so sánh.
4. **Cài đặt và kiểm thử:** công cụ/tổ chức mã; các phiên bản; phương pháp và kết quả kiểm thử.
5. **Thực nghiệm và đánh giá:** môi trường; dữ liệu/kịch bản; phép đo/xử lý; thời gian; speedup/efficiency; nhận xét và giới hạn.
6. **Kết luận:** kết quả; hạn chế; hướng phát triển.

Sau sáu chương là phân công, tài liệu tham khảo khi có nguồn và phụ lục tái lập. Cấu trúc tách thiết kế, cài đặt/kiểm chứng và đo hiệu năng; gộp các mục gần nhau để tránh trùng lặp. Thông số máy đo chỉ đặt ở Chương 5. Speedup/efficiency được định nghĩa ở Chương 2 và phân tích bằng số đo tại Chương 5. Bài tích vô hướng nằm trong phụ lục tùy chọn, tắt cho đến khi xác minh phạm vi yêu cầu.

## Thêm thành phần

- **Hình:** đặt PDF/PNG/JPEG thật trong `figures/`, dùng `figure`, `\caption`, `\label`, `\includegraphics`; xem ví dụ đã comment. Logo bìa không được tính vào danh mục hình. Hình và biểu đồ cần đọc rõ khi in trắng đen.
- **Bảng:** dùng `booktabs`/`tabularx`. `ReportTableHere` giữ một bảng ngắn cùng chú thích; dùng `longtable` trực tiếp cho bảng qua trang, không bọc trong `table` hay `minipage`. `tables/mau_bang.tex` chuẩn bị bảng so sánh, thời gian và speedup/efficiency; nạp tệp rồi gọi lệnh tương ứng khi cần. Điền đơn vị và cấu hình trước khi nhập số đo thật.
- **Toán:** dùng `equation` hoặc `align`, đặt nhãn duy nhất; tham chiếu qua `\EquationRef{eq:...}`. Có sẵn `amsmath`/`amssymb`.
- **Mã C++/OpenMP:** `ReportCode` có tiêu đề, nhãn, số dòng; `ReportCodeFile` trích file thật bằng đường dẫn tương đối. Có hỗ trợ tiếng Việt và bẻ dòng dài. Không cần `minted`, Python hay shell-escape.
- **Mã giả:** `ReportAlgorithm` có số và nhãn riêng, thụt dòng bằng khoảng trắng; cú pháp `§textbf«Bước 1»`, `§(a+b§)` cho chữ đậm và toán. Khối mã và mã giả có thể ngắt qua trang; không bọc trong float hoặc `minipage`.
- **Tham chiếu:** có `\ChapterRef`, `\SectionRef`, `\FigureRef`, `\TableRef`, `\EquationRef`, `\CodeRef`, `\AlgorithmRef`. Gắn `\label` ngay sau tiêu đề/caption, dùng tiền tố riêng và không trùng nhãn.
- **Nguồn:** thêm bản ghi BibTeX của tài liệu thật vào `references.bib`, bật `\ReportReferencestrue` rồi dùng `\cite{key}`. `build.ps1` tự chạy XeLaTeX → BibTeX → XeLaTeX; danh mục theo thứ tự trích dẫn. Lưu UTF-8, bọc tên viết hoa như `{OpenMP}` trong tiêu đề để BibTeX giữ nguyên. Với nguồn trực tuyến, style `unsrt` cần URL trong `howpublished = {\url{URL-thật}}` và ngày truy cập trong `note`; không tự in trường `url` riêng.
- **Phụ lục:** sau `\appendix`, dùng `\ReportAppendix{Tên phụ lục}` rồi `\subsection`; nhãn mục tự chuyển sang A.1, B.1.

## Các phần có thể bật sau

Đổi `false` thành `true` tại `config/metadata.tex` và biên dịch lại:

| Công tắc | Khi bật |
| --- | --- |
| `ReportFigures` | Danh mục hình tự lấy các caption hình |
| `ReportTables` | Danh mục bảng tự lấy các caption bảng; hiện đang bật |
| `ReportGlossary` | Danh mục ký hiệu; điền `frontmatter/symbols.tex` trước |
| `ReportReferences` | Dùng BibTeX và in tài liệu đã trích dẫn |
| `ReportSupplement` | Phụ lục bài tích vô hướng nếu được xác nhận cần có |
| `ChapterOnNewPage` | Mỗi chương bắt đầu trang mới khi báo cáo đã có nội dung |

Trong template rỗng, chương nối trang để tránh tạo nhiều trang gần trắng. Đánh số trang La Mã ở phần đầu, Ả Rập từ Chương 1; bìa không có số trang. Không ấn định số trang cuối cùng.

## Căn cứ và thông tin cần bổ sung

- Học phần MI4364 được đối chiếu đề cương `mi4364_tinh_toan_song_song-v1.2++_.2m.pdf` và slide giới thiệu. Tên đầy đủ đề tài lấy từ `Chủ đề phù hợp nhất.docx`, đối chiếu `BTL_MI4364_Histogram/CONTEXT.md`; phạm vi chính là C++17/OpenMP, tuần tự, Atomic và histogram cục bộ rồi gộp. Các tên nguồn ở đây chỉ ghi căn cứ, không phải phụ thuộc khi build.
- Giảng viên **TS. Vũ Thành Nam** lấy từ bìa OOP, kết hợp xác nhận của người dùng rằng hai học phần cùng giảng viên. Tên trường/khoa và logo kế thừa bìa đã nộp.
- Chưa xác minh **mã lớp TTSS, số nhóm TTSS, họ tên/MSSV ba thành viên, tháng/năm nộp và URL kho mã nguồn chung**. Các trường này để placeholder hoặc rỗng; không sao chép lớp/nhóm/sinh viên OOP.
- Chưa tìm thấy đề giao bài, rubric hoặc mẫu trình bày chính thức hiện hành trong tài liệu khảo sát. Kế hoạch cá nhân tham chiếu `Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx` nhưng tệp đó không có tại thư mục TTSS. Không coi tài liệu gợi ý chọn đề tài là rubric chính thức. Khi có đề giao gốc, đối chiếu lại phạm vi bài tích vô hướng và các tiêu chí bắt buộc.
- Kế thừa bìa, lề nội dung 2,54 cm, Times New Roman 12 pt, giãn dòng 1,5, thụt đầu dòng 1,27 cm, tiêu đề 16/14/12 pt, số trang phía trên bên phải, mục lục có chấm dẫn và chú thích số đậm/tên nghiêng từ OOP. Bìa giữ lề trái/phải/trên/dưới 20/15/15/15 mm và dùng logo đã sao chép. PDF OOP cuối là bìa riêng ghép với nội dung; template này biên dịch chung từ `main.tex`.
- Điều chỉnh cho TTSS: thêm toán, PCAM, mã giả ngắt trang, bảng kiểm thử/môi trường/hiệu năng; chuyển quản lý nguồn sang `.bib`; không mang sang nội dung, cấu trúc nghiệp vụ hoặc thông tin nhóm của OOP.

Kết quả kiểm tra bàn giao được ghi ngắn tại `build/qa/ket_qua_kiem_tra.md`; ảnh render và log phục vụ kiểm tra nằm trong `build/`, không phải nội dung báo cáo.
