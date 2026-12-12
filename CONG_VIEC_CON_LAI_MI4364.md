# MI4364 — Công việc còn lại ngoài viết báo cáo

Cập nhật theo lượt kiểm định ngày 12/12/2026 trên [main tại `6878636`](https://github.com/PKT-zZ/parallel_computing-histogram/commit/68786364ec67b647285df6b89b6e06e54723ce52). Đánh dấu từng mục khi đã lưu tệp hoặc liên kết PR làm minh chứng.

## Đã xong và đã kiểm chứng

| Hạng mục | Kết quả |
|---|---|
| Mã nguồn, build, test, PCAM | Serial, Atomic, Local + Merge, Padded và Dot Product đã tích hợp. Build Release sạch bằng CMake/Ninja đạt 6/6 CTest. |
| Runner chung và script vẽ | PR #9 đã tích hợp. Chạy thử B ở N = 100.000 đủ 18 cấu hình, 90 lượt đo. Chạy thử C ở N = 1.000/10.000/100.000 đủ 12 cấu hình, 60 lượt đo. Đã tính lại thống kê từ CSV và tạo được biểu đồ cho cả hai. |
| Kiểm đúng kết quả và số luồng | Runner chung đối chiếu kết quả Dot Product với Serial. Ca C yêu cầu 6 luồng, nhận 4, cho efficiency dùng đúng 4. Pilot C ở N = 10⁸ nhận đủ 6 luồng và khớp Serial. Với B, 12/12 phép so từng bin ở cấu hình nhỏ khớp khi gọi CLI riêng bằng `--mode all`. |
| Thực nghiệm A trên i5/GCC | Toàn đã đo đủ 42 cấu hình, 210 lượt. Đã kiểm lại 42 bản ghi thời gian tiến trình, 36 phép đối chiếu toàn bộ histogram, thống kê và mã băm của executable/runtime. Đã vẽ lại biểu đồ từ CSV. Gói A đang lưu trên máy Toàn, chờ kiểm chéo và PR vào repo chính. |
| Bộ B tham khảo trên Ryzen/MSVC | Quân đã lưu 24 cấu hình, 120 lượt tại PR #10, gồm cả Padded. Thống kê tính lại từ CSV khớp và đã tạo lại ba biểu đồ. Số liệu này thuộc đợt đo Ryzen. |

Các lượt chạy thử B và C dùng để nghiệm thu quy trình. Cả hai đợt đo chính thức trên i5/GCC vẫn cần thực hiện theo quy ước cùng máy của nhóm.

## Bắt buộc trước khi đo B hoặc C

- [ ] **Dũng chuẩn bị cách ghi hai phạm vi thời gian.** Giữ `time_ms` cho từng lượt thuật toán. Ghi thêm một thời gian toàn tiến trình cho mỗi lần gọi CLI đơn chế độ, gồm khởi động, sinh input, warm-up, các lượt đo, kiểm tra trong CLI, thu đầu ra và thoát. Ghi rõ số lượt đi kèm mỗi lần gọi. Tính speedup từ thời gian thuật toán và tách riêng các lệnh đối chiếu. Có thể bổ sung ngay trong runner hoặc dùng script ghi kèm đã kiểm thử.
- [ ] **Người phụ trách từng đợt ghi nguồn gốc phép đo.** Lưu SHA mã nguồn, SHA runner nếu khác, định danh executable, tên và phiên bản compiler, OpenMP runtime, chế độ Release, cờ biên dịch thực tế, CPU, số lõi/luồng, RAM, hệ điều hành và lệnh chạy. Lấy cờ từ `compile_commands.json` hoặc log build. Đề bài yêu cầu ghi môi trường. Nhóm đã chốt i5-14400F, Windows 11, GCC 16.2.0/MinGW-w64, libgomp, CMake/Ninja Release và seed 42. Toàn điều phối lịch để B và C dùng máy lần lượt.
- [ ] **Quân và Dũng chạy thử phần vừa bổ sung trên đường chạy mình dùng.** Dùng thư mục đầu ra mới, chạy tuần tự, giữ mã thoát và đối chiếu số lượt trong CSV. Xác nhận có một bản ghi thời gian tiến trình cho mỗi cấu hình đo. Kiểm một cấu hình bằng cách tính lại median, IQR, speedup từ Serial tương ứng và efficiency theo số luồng thực tế. Giữ số đo hợp lệ kể cả khi speedup dưới 1 hoặc efficiency vượt 100%.

### Riêng B — Tạ Minh Quân

- [ ] **Chuẩn bị cách lưu bằng chứng từng bin.** Runner chung đối chiếu `bin0` và tổng. Gọi `histogram_bench --mode all` trên cùng executable để so sánh toàn bộ histogram. Thử trước ở N nhỏ. Trong đợt B chính thức, lưu lệnh, mã thoát và hai dòng `match=1` cho từng cặp B/phân phối tại N chính thức và p = 6. Tổng cộng **12 phép so sánh Atomic/Local với Serial**. Có thể lưu log riêng hoặc tích hợp vào runner chung.
- [ ] **Chọn đường đo B.** Dùng runner chung `--group B` với baseline Serial cho từng cặp B/phân phối. Nếu chọn `run_exp_b.py`, Quân cần sửa và thử ca thiếu baseline trước khi dùng. Tại `6878636`, chạy Atomic riêng ở 2 luồng cho ra speedup 1 và efficiency 0,5 do lấy median của Atomic thay baseline. Kết quả đúng khi thiếu Serial là báo lỗi rõ hoặc để trống cả hai chỉ số. Lỗi nằm ở runner riêng và bộ Ryzen đã lưu có baseline Serial. [Vị trí lỗi](https://github.com/PKT-zZ/parallel_computing-histogram/blob/68786364ec67b647285df6b89b6e06e54723ce52/scripts/run_exp_b.py#L326)

### Riêng C — Nguyễn Bá Dũng

- [ ] **Xác nhận đường chạy C sau khi bổ sung thời gian tiến trình và metadata.** Giữ kiểm tra kết quả Serial/OpenMP theo N và seed sẵn có. Kiểm số luồng thực tế và dữ liệu xuất ra trong lượt chạy thử ở trên. Pilot tại N = 10⁸ đã đạt. C có thể bắt đầu ngay khi đường chạy C đáp ứng các điều kiện chung. Việc bổ sung đối chiếu bin và sửa runner B riêng thuộc đường chạy Histogram.

## Đo chính thức và chuẩn bị bàn giao

| Nhóm | Phụ trách | Cấu hình chính thức | Đầu ra tối thiểu |
|---|---|---|---|
| B | Tạ Minh Quân | N = 10⁸, B = 16/64/256, Uniform/Skewed, Serial 1 luồng, Atomic và Local yêu cầu 6 luồng | **18 cấu hình, 90 lượt đo, 18 bản ghi thời gian tiến trình và 12 phép đối chiếu toàn bộ bin.** |
| C | Nguyễn Bá Dũng | N = 10⁶/10⁷/10⁸, một cấu hình Serial cho mỗi N, OpenMP reduction ở 1/2/6 luồng | **12 cấu hình, 60 lượt đo, 12 bản ghi thời gian tiến trình.** Kết quả OpenMP khớp Serial cùng N/seed. |

Dùng seed 42, một warm-up và năm lượt đo hợp lệ mỗi cấu hình. Quân và Dũng bàn giao `raw.csv`, `summary.csv`, metadata, thời gian tiến trình, minh chứng đối chiếu, biểu đồ từ CSV và lệnh tái lập. Dùng Serial cùng cấu hình và môi trường làm baseline. Khi số luồng thực tế khác yêu cầu, ghi rõ và tính efficiency theo số luồng thực tế.

- [ ] **Toàn đưa bộ A đã đo lên repo chính.** Nhờ Quân kiểm chéo một cấu hình từ raw. Mở PR với dữ liệu, metadata, log từng bin, biểu đồ và hướng dẫn chạy dùng đường dẫn tương đối hoặc tham số. Kèm script đã dùng nếu hướng dẫn dựa vào chúng. Giữ số đo và định danh bản build. Việc bổ sung log vào runner hoặc sửa nhãn hình có thể thực hiện từ dữ liệu hiện có.
- [ ] **Quân chốt phần Histogram A/B và tài liệu thực nghiệm.** Sửa lệnh tái lập B để chỉ định thư mục đo và thư mục hình mới. Bỏ `--overwrite` khỏi ví dụ dùng thư mục kết quả mặc định. Tạo hình và kiểm một điểm từ CSV chính thức. Nếu trích bộ Ryzen, ghi rõ môi trường và sửa tỷ lệ Local/Atomic thành khoảng **18,9–35,6 lần** theo CSV. Trình bày nhận định về cache, băng thông, turbo và false sharing dưới dạng giả thuyết khi thiếu phép đo trực tiếp.
- [ ] **Dũng hoàn thiện hướng dẫn và biểu đồ.** Ghi lệnh build, chạy và vẽ, thư mục kết quả và dependency Matplotlib trong README. Sửa nhãn `T_total` trên hình dùng median `time_ms` thành thời gian thuật toán. Đối chiếu một điểm trên hình C với summary. Toàn kiểm chéo ít nhất một cấu hình B và một cấu hình C từ raw.
- [ ] **Cả nhóm chốt hồ sơ ngoài báo cáo.** Quân cập nhật `CONTRIBUTIONS.md` theo kết quả, commit và review thực tế. Toàn tổng hợp `AI_USAGE.md` từ khai báo của từng người, gồm việc AI hỗ trợ viết script, vận hành lệnh và kiểm dữ liệu A. Một thành viên khác tác giả làm theo README từ checkout sạch để build Release, chạy CTest và tạo lại một biểu đồ. Chốt slide theo số liệu đã kiểm và diễn tập phần mỗi người phụ trách. Đưa A/B/C vào các thư mục riêng trên repo chính. Lưu build, executable, DLL, venv và toolchain trên máy.

## Lệnh kiểm tra ma trận B/C

Chạy từ thư mục gốc repo chính. Đổi đường dẫn executable theo thư mục build Release thực tế. Các tùy chọn dưới đây đã được kiểm tra với runner tại `6878636`.

```powershell
$env:OMP_DYNAMIC = 'FALSE'
$stamp = Get-Date -Format yyyyMMdd_HHmmss
python -X utf8 scripts/run_bench.py --group B --sizes '100000000' --bins-list '16,64,256' --threads-list '6' --dists 'uniform,skewed' --seed 42 --warmup 1 --reps 5 --hist-bin build-release/histogram_bench.exe --output-dir "results/exp_B_i5_$stamp" --if-exists error --dry-run
python -X utf8 scripts/run_bench.py --group C --sizes '1000000,10000000,100000000' --threads-list '1,2,6' --seed 42 --warmup 1 --reps 5 --dot-bin build-release/dot_product.exe --output-dir "results/exp_C_i5_$stamp" --if-exists error --dry-run
```

Dry-run phải hiện 18 cấu hình B và 12 cấu hình C. Chỉ chạy chính thức khi đường đo đã lưu được thời gian tiến trình, metadata và bằng chứng tương ứng. Khi vẽ, chỉ định rõ `--group`, `--summary` và `--out-dir` cho đợt đo đang dùng.

## Tùy chọn

- **Xác minh sâu bộ Ryzen.** Tìm SHA, executable, cờ build và runtime nếu nhóm cần dùng bộ này để kết luận. Ghi rõ các trường chưa xác minh được. Việc này độc lập với đợt B trên i5.
- **Sửa runner B riêng khi giữ làm công cụ tái lập.** Nếu đo B bằng runner chung, có thể xử lý `run_exp_b.py` riêng. Sửa lỗi baseline trước khi dùng lại runner đó để sinh số liệu.
- **Mở rộng Padded, profiling cache/CPU và tự xử lý cache CMake khi đổi generator.** Chỉ làm nếu còn thời gian hoặc xuất hiện một câu hỏi cần phép đo bổ sung. Mã C++, test và PCAM đã đạt ở mốc kiểm định. Khi đổi generator, dùng thư mục build mới.
