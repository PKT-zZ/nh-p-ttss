# MI4364 — Công việc còn lại ngoài viết báo cáo

Đối chiếu ngày 10/12/2026 với [mã nguồn tại `6878636`](https://github.com/PKT-zZ/parallel_computing-histogram/commit/68786364ec67b647285df6b89b6e06e54723ce52). Đánh dấu từng mục sau khi người phụ trách lưu file hoặc liên kết PR làm minh chứng.

## Trạng thái và thứ tự làm

| Hạng mục | Trạng thái |
|---|---|
| Mã C++, build, test, PCAM | Serial, Atomic, Local + Merge, Padded và Dot Product đã tích hợp. Bản Release sạch đã đạt 6/6 CTest. Chỉ mở lại phần này nếu phát hiện lỗi cụ thể. |
| Runner và script vẽ | Đã có trong PR #9. Còn thiếu bằng chứng từng bin ở nhánh Histogram, thời gian cả tiến trình và thông tin build xác minh được. |
| A — Histogram theo N, số luồng và phân phối | Toàn đã có bộ đo trên i5/GCC gồm 42 cấu hình, 210 lượt, 42 bản ghi thời gian tiến trình, 36 phép đối chiếu từng bin và biểu đồ. Gói A đang lưu trên máy Toàn, chờ kiểm chéo và đưa lên repo chính. |
| B — Histogram theo số bin | Bộ Ryzen/MSVC của Quân đã có trong PR #10. B còn cần một bộ đo chính thức trên i5/GCC theo phương án dùng chung máy của nhóm. |
| C — Tích vô hướng | Dũng đã có mã, test, CLI và PCAM. Còn phải đo và bàn giao C trên i5/GCC. |

Quân sửa runner B riêng và kiểm chéo A trong lúc Dũng hoàn thiện runner chung. Sau khi smoke test đạt, đặt lịch trên máy Toàn để đo B và C lần lượt. Có thể tiến hành C độc lập với việc sửa `run_exp_b.py`, miễn đường chạy C đáp ứng các tiêu chí dưới đây. Đề bài yêu cầu ghi môi trường đo. Việc dùng cùng máy cho A/B/C là quy ước của nhóm.

## Tạ Minh Quân — Thực nghiệm B và tổng hợp Histogram

- [ ] **Sửa cách xử lý khi thiếu Serial trong runner B.** Trong `scripts/run_exp_b.py`, thay fallback lấy median của chính phương án song song làm baseline. Mục đích là tránh sinh speedup 1 và efficiency giả khi chỉ chọn Atomic hoặc Local. Chạy thử một cấu hình không có Serial và xác nhận runner báo thiếu baseline hoặc để trống cả hai chỉ số. Với cấu hình có Serial, tính lại một dòng để xác nhận baseline ghép đúng theo N, B, phân phối, seed và cùng đợt đo.
- [ ] **Xác minh nguồn gốc bộ B trên Ryzen.** Tìm commit, executable đã dùng, log/cờ build thực tế và OpenMP runtime nếu còn bằng chứng. Ghi rõ các trường chưa xác minh được. Giữ bộ Ryzen/MSVC cùng dữ liệu gốc để tham khảo và ghi rõ môi trường khi trích dẫn. Bộ B trên i5 là nguồn dùng để tổng hợp cùng A.
- [ ] **Đo B trên i5 bằng runner đã qua smoke test.** Dùng N = 100.000.000, B = 16/64/256, Uniform/Skewed, Serial một luồng và Atomic/Local yêu cầu sáu luồng. Seed 42, một warm-up, năm lượt đo hợp lệ mỗi cấu hình. Mục đích là khảo sát ảnh hưởng số bin với N và mức luồng cố định. Nghiệm thu đủ **18 cấu hình, 90 lượt đo**, baseline Serial riêng cho từng cặp B/phân phối và số luồng thực tế được ghi cho từng lượt. Ưu tiên chạy trọn B trong một đợt để dễ đối chiếu.
- [ ] **Bàn giao bằng chứng đúng và dữ liệu B.** Dùng CLI `--mode all` trên cùng executable cho sáu cặp B/phân phối với p = 6. Lưu lệnh, mã thoát và hai dòng `match=1` cho từng cặp, tổng cộng 12 phép so sánh toàn bộ bin. Các lệnh đối chiếu nằm ngoài 90 lượt đo. Bàn giao raw CSV, summary CSV, 18 bản ghi thời gian tiến trình, metadata build/máy, log đối chiếu, biểu đồ và lệnh tái lập. Nếu dùng runner chung, Quân phụ trách kiểm đầu ra B và Dũng phụ trách bổ sung phần ghi bằng chứng dùng chung.
- [ ] **Cập nhật hướng dẫn và biểu đồ Histogram A/B.** Chỉ định thư mục đo mới và đường dẫn summary/thư mục hình riêng trong ví dụ tái lập. Bỏ `--overwrite` khỏi ví dụ dùng thư mục kết quả mặc định. Tạo hình B từ CSV chính thức, ghi rõ N, B, phân phối, số luồng và đơn vị. Kiểm ít nhất một điểm trên hình B và tính lại một cấu hình A từ raw. Hiệu đính ghi chú phân tích đi kèm dữ liệu, nhất là nhận định về cache, băng thông, turbo hay false sharing. Trình bày tác động của tranh chấp bộ đếm như cách giải thích phù hợp với thiết kế, và ghi rõ các nguyên nhân chưa được đo.
- [ ] **Cập nhật `CONTRIBUTIONS.md` trên repo chính sau khi có kết quả.** Ghi A đã đo, C đã bàn giao khi có bằng chứng, B nào dùng làm bộ chính thức, và các PR tích hợp runner/dữ liệu. Rà liên kết và đường dẫn tài liệu. Ghi nhận commit và review thực tế của từng người.

## Nguyễn Bá Dũng — Runner chung, tái lập và thực nghiệm C

- [ ] **Hoàn thiện kiểm chứng kết quả ở `scripts/run_bench.py`.** Với Histogram, chạy riêng `histogram_bench --mode all` một lần cho mỗi tổ hợp N, B, phân phối, seed và số luồng cần đối chiếu. Lưu lệnh, mã thoát và `match=1` của Atomic và Local. Mục đích là chứng minh khớp cả vector thay vì chỉ có tổng và bin 0. Với Dot Product, đối chiếu kết quả Serial và OpenMP trên cùng N/seed, giữ kết quả để người khác kiểm. Dùng các CLI hiện có.
- [ ] **Ghi thời gian và nguồn gốc phép đo.** Giữ `time_ms` cho từng lượt thuật toán. Ghi thêm một thời gian toàn tiến trình cho mỗi lời gọi CLI đơn chế độ, gồm khởi động, sinh input, warm-up, các lượt đo, kiểm tra của CLI, thu đầu ra và thoát. Ghi số lượt để người đọc hiểu phạm vi. Thời gian này đứng riêng với các lượt thuật toán và các lệnh đối chiếu. Lưu SHA nguồn, định danh executable, CPU, RAM, hệ điều hành, compiler, OpenMP runtime và cấu hình Release. Lấy cờ thực tế từ `compile_commands.json` hoặc log build. Đổi nhãn `T_total` trên script vẽ ở những biểu đồ lấy median `time_ms` thành thời gian thuật toán.
- [ ] **Nghiệm thu runner trước khi đo dài.** Chạy một cấu hình nhỏ cho mỗi bài với năm lượt đo sau warm-up. Xác nhận đúng số dòng, mã thoát, kết quả so khớp và số luồng thực tế. Nếu số luồng thực tế thay đổi trong một cấu hình, báo rõ và xử lý cấu hình đó trước khi tổng hợp. Kiểm một dòng summary bằng cách tính lại median, IQR, speedup và efficiency từ raw. Speedup dùng Serial tương ứng và efficiency dùng số luồng thực tế. Chạy lại script vẽ từ summary và đối chiếu ít nhất một điểm. Ghi hướng dẫn lệnh thật cho runner, thư mục đầu ra mới và dependency vẽ cần cài.
- [ ] **Đo C trên i5.** Dùng N = 10⁶, 10⁷, 10⁸. Mỗi N chạy Serial và OpenMP reduction ở 1, 2, 6 luồng, seed 42, một warm-up, năm lượt đo hợp lệ. Mục đích là đo ảnh hưởng của N và số luồng lên phép reduction. Nghiệm thu **12 cấu hình, 60 lượt đo**; kết quả tích vô hướng khớp Serial theo từng N/seed, có 12 bản ghi thời gian tiến trình, raw/summary, metadata và biểu đồ. Thử trước N lớn nhất ở sáu luồng để xác nhận thời gian và RAM trên máy đo.

## Nguyễn Khánh Toàn — Bàn giao A và kiểm chéo

- [ ] **Chuẩn bị PR dữ liệu A trên repo chính.** Đưa các tệp raw, summary, thời gian tiến trình, metadata, log đối chiếu từng bin và hình vào thư mục A riêng. Kèm hướng dẫn tái lập dùng đường dẫn tương đối hoặc tham số và hai script bổ trợ nếu hướng dẫn dùng chúng. Giữ nguyên số đo, SHA nguồn và định danh executable đã ghi. Mục đích là để một thành viên khác chạy lại hoặc đối chiếu thống kê từ dữ liệu thật. Bản A hiện tại dùng runner gốc kèm script bổ trợ để đo toàn tiến trình và kiểm kết quả. Chỉ xem xét đo lại nếu phát hiện sai dữ liệu hoặc nhóm thay đổi điều kiện ảnh hưởng phép so sánh.
- [ ] **Điều phối máy đo và kiểm chéo B/C.** Chốt lịch với Quân và Dũng để chạy tuần tự, xác nhận SHA/build thực tế trước khi đo, rồi đối chiếu ít nhất một cấu hình B và một cấu hình C từ raw với summary và biểu đồ. Mục đích là phát hiện nhầm baseline, thiếu lượt hoặc dùng sai đơn vị trước khi nhập dữ liệu lên repo.
- [ ] **Tổng hợp `AI_USAGE.md`.** Mỗi người gửi công cụ, ngày dùng, mục đích, prompt chính, phần tiếp nhận/chỉnh sửa và cách kiểm chứng. Toàn ghi đúng việc AI hỗ trợ viết script bổ trợ, vận hành lệnh trên máy đo, kiểm tra, vẽ và soạn tài liệu A. Tệp này là sản phẩm bàn giao riêng theo đề bài.

## Cấu hình và lệnh chuẩn bị

Dùng i5-14400F, Windows 11, GCC 16.2.0/MinGW-w64, OpenMP 5.2 với libgomp, build Release bằng CMake/Ninja. Mốc nguồn đã dùng cho A là `6878636`. Nếu runner được sửa trên commit mới, ghi riêng SHA nguồn build executable và SHA runner thực tế. Có thể tiếp tục dùng cùng executable A nếu bản build, thuật toán và đầu vào đáp ứng ma trận. Trước khi chạy B/C, ghi thông tin toolchain và thiết lập OpenMP thực tế, đặt `OMP_DYNAMIC=FALSE`, tránh benchmark đồng thời và lưu kết quả vào thư mục mới.

Từ thư mục gốc repo chính, với hai executable đã build trong `build-release`, chạy thử ma trận bằng các tuỳ chọn có tại `6878636`. Đổi đường dẫn executable nếu dùng thư mục build khác.

```powershell
$env:OMP_DYNAMIC = 'FALSE'
$stamp = Get-Date -Format yyyyMMdd_HHmmss
python -X utf8 scripts/run_bench.py --group B --sizes '100000000' --bins-list '16,64,256' --threads-list '6' --dists 'uniform,skewed' --seed 42 --warmup 1 --reps 5 --hist-bin build-release/histogram_bench.exe --output-dir "results/exp_B_i5_$stamp" --if-exists error --dry-run
python -X utf8 scripts/run_bench.py --group C --sizes '1000000,10000000,100000000' --threads-list '1,2,6' --seed 42 --warmup 1 --reps 5 --dot-bin build-release/dot_product.exe --output-dir "results/exp_C_i5_$stamp" --if-exists error --dry-run
```

Dry-run phải hiện 18 cấu hình B và 12 cấu hình C. Sau khi nghiệm thu chức năng ghi bằng chứng và metadata, bỏ `--dry-run` ở lệnh của nhóm cần đo. Khi vẽ bằng `scripts/plot_results.py`, chỉ định đúng `--group B` hoặc `--group C`, `--summary` và `--out-dir` của đợt đo tương ứng.

## Chốt bàn giao ngoài báo cáo

- [ ] **Repo chính đủ để tái lập.** Dũng cập nhật README, Quân và Toàn đối chiếu liên kết tới kết quả. Có mã nguồn và CLI, build/test, dữ liệu A/B/C, script chạy và vẽ, metadata, minh chứng tính đúng đắn, giấy phép/nguồn thư viện ngoài nếu áp dụng. Đưa từng bộ dữ liệu lên qua PR của người phụ trách, chọn thư mục riêng cho A/B/C. Build, executable, DLL, venv và toolchain lưu trên máy.
- [ ] **Kiểm tra từ checkout sạch.** Một người khác tác giả làm theo README để build Release, chạy CTest và tạo lại ít nhất một biểu đồ. Cả nhóm xác nhận đúng các liên kết và rà `AI_USAGE.md`, `CONTRIBUTIONS.md`. Mục đích là bảo đảm người chấm có thể chạy lại từ chính kho sẽ nộp.
- [ ] **Chốt slide và diễn tập bảo vệ.** Thay số minh họa trên slide Histogram bằng các điểm đã kiểm từ A/B, ghi rõ cấu hình và đơn vị. Mỗi người chuẩn bị giải thích phần mình phụ trách, gồm tranh chấp khi cập nhật bin, cách đếm riêng rồi gộp, reduction, cách tính speedup/efficiency và giới hạn của phép đo. Dot Product vẫn có bộ kết quả và tài liệu tái lập riêng.

Padded, profiling cache/CPU và xử lý tự động cache CMake khi đổi generator là phần tùy chọn. Khi đổi generator, dùng thư mục build mới.
