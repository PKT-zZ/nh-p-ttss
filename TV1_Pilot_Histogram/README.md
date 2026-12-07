# Kết quả chạy thử Histogram – TV1

TV1 đã build, kiểm thử và chạy thử chương trình histogram trên phiên bản mã nguồn đã tích hợp của nhóm. Kết quả cho thấy cả ba thuật toán Serial, Atomic và Local đều hoạt động đúng.

Mục đích của lần chạy thử (pilot) là kiểm tra chương trình benchmark và cung cấp mẫu đầu ra để TV3 xây dựng công cụ tự động chạy thực nghiệm (runner).

Đây chưa phải số liệu thực nghiệm A chính thức.

**Các file đi kèm:**

- [pilot-a.log](./pilot-a.log): Kết quả chi tiết của từng lượt đo.
- [pilot-environment.txt](./pilot-environment.txt): Thông tin compiler và môi trường OpenMP.

## 1. Môi trường thực nghiệm

| Thông tin | Giá trị |
|---|---|
| Commit | `db254225f0d1e114ec11f467e42bdf5e88671581` |
| CPU | Intel Core i5-14400F |
| Số lõi vật lý | 10 |
| Số luồng logic | 16 |
| Hệ điều hành | Windows 11 |
| Compiler | GCC 16.2.0 |
| OpenMP | 5.2 (`202111`) |
| Công cụ build | CMake, Ninja |
| Chế độ build | Release |
| `omp_num_procs` | 16 |
| `omp_max_threads` | 16 |
| `omp_dynamic` | 0 |

Chương trình được build thành công và vượt qua cả 6 bộ kiểm thử CTest. Tổng thời gian kiểm thử là 0,78 giây.

## 2. Cấu hình và lệnh chạy

```powershell
.\build-pilot\histogram_bench.exe --mode all --n 1000000 --bins 256 --dist skewed --seed 42 --threads 2 --warmup 1 --reps 5 | Tee-Object -FilePath .\pilot-a.log
```

| Tham số | Giá trị |
|---|---|
| Kích thước dữ liệu (N) | 1.000.000 phần tử |
| Số bin (B) | 256 |
| Phân phối dữ liệu | Skewed (phân phối lệch) |
| Seed | 42 |
| Số luồng của Serial | 1 |
| Số luồng yêu cầu của Atomic và Local | 2 |
| Số lượt chạy khởi động (warm-up) | 1 |
| Số lượt đo mỗi thuật toán | 5 |

Cả ba thuật toán sử dụng cùng một mảng dữ liệu đầu vào để bảo đảm điều kiện so sánh. Lượt chạy khởi động không được tính vào kết quả đo.

## 3. Kết quả thực nghiệm

### 3.1. Bảng tổng hợp

| Thuật toán | Số luồng thực tế | Median (ms) | Min (ms) | Max (ms) | IQR (ms) | Speedup | Efficiency |
|---|---:|---:|---:|---:|---:|---:|---:|
| Serial | 1 | 1,9709 | 1,7875 | 2,3418 | 0,2022 | 1,0000 | — |
| Atomic | 2 | 8,5404 | 8,3126 | 8,8077 | 0,2059 | 0,2308 | 11,54% |
| Local | 2 | 0,7692 | 0,7406 | 0,9237 | 0,0340 | 2,5623 | 128,11% |

Trong cả 15 lượt đo, tổng số phần tử đếm được luôn bằng 1.000.000, trong đó có 900.360 phần tử thuộc bin 0.

Hai dòng `compare` trong log đều có `match=1`, xác nhận kết quả của Atomic và Local khớp với Serial ở từng bin.

Atomic và Local đều sử dụng đúng hai luồng trong cả năm lượt đo.

### 3.2. Kiểm tra lại các chỉ số

Ví dụ, năm giá trị thời gian đo của Local sau khi sắp xếp từ nhỏ đến lớn là:

```text
0,7406 → 0,7473 → 0,7692 → 0,7813 → 0,9237 (ms)
```

Median là giá trị đứng giữa, bằng 0,7692 ms.

Từ đó, tính Speedup:

```text
Sp = Tserial / Tparallel
   = 1,9709 / 0,7692
   ≈ 2,5623
```

Efficiency được tính theo số luồng thực tế:

```text
Ep = Sp / p
   ≈ 2,5623 / 2
   ≈ 1,2811 = 128,11%
```

Kết quả khớp với các chỉ số được chương trình xuất ra. Các giá trị Median, Min, Max và IQR của cả ba thuật toán cũng đã được kiểm tra lại.

### 3.3. Nhận xét

Khoảng 90% dữ liệu đầu vào tập trung vào bin 0. Vì vậy, hai luồng của bản Atomic thường xuyên phải cập nhật cùng một bộ đếm, gây tranh chấp và làm tăng thời gian thực thi.

Trong lần chạy thử này, Atomic chậm hơn Serial khoảng 4,33 lần.

Ngược lại, bản Local cho mỗi luồng sử dụng một histogram riêng. Sau khi đếm xong, các histogram được gộp lại để tạo kết quả cuối cùng. Cách tổ chức này giúp tránh tranh chấp trên cùng bộ đếm trong quá trình đếm.

Kết quả cho thấy Local nhanh gấp khoảng 2,56 lần Serial và 11,10 lần Atomic.

Efficiency của Local đạt 128,11%. Đây là hiện tượng tăng tốc vượt tuyến tính (superlinear speedup), không nhất thiết là lỗi tính toán. Sự khác biệt về cách triển khai thuật toán, bộ nhớ đệm và điều kiện thực thi có thể ảnh hưởng đến kết quả.

Tuy nhiên, đây mới là một cấu hình chạy thử. Cần thực hiện đầy đủ các thí nghiệm chính thức trước khi đưa ra kết luận chung về hiệu năng.

## 4. Công việc tiếp theo của TV3

TV3 cần hoàn thiện runner để tự động chạy các thí nghiệm A/B/C, thay vì mỗi thành viên phải nhập lệnh và tổng hợp kết quả thủ công.

Có thể viết runner bằng Python, tận dụng các thư viện có sẵn như `subprocess`, `csv`, `statistics` và `time`.

Hai chương trình benchmark đã có:

- [Histogram benchmark](https://github.com/PKT-zZ/parallel_computing-histogram/blob/db254225f0d1e114ec11f467e42bdf5e88671581/src/histogram_bench.cpp).
- [Dot product benchmark](https://github.com/PKT-zZ/parallel_computing-histogram/blob/db254225f0d1e114ec11f467e42bdf5e88671581/src/dot_product.cpp).

Không cần viết lại các thuật toán. Runner chỉ cần gọi các chương trình hiện có, thu thập kết quả, tính toán thống kê và xuất dữ liệu.

Có thể tổ chức thành hai script:

| File đề xuất | Chức năng |
|---|---|
| `scripts/run_bench.py` | Chạy thực nghiệm, kiểm tra kết quả và xuất CSV |
| `scripts/plot_results.py` | Đọc dữ liệu CSV và tạo biểu đồ |

Đây là cách tổ chức đề xuất, có thể điều chỉnh nếu TV3 có phương án đơn giản và phù hợp hơn.

### 4.1. Cách đọc kết quả benchmark

File `pilot-a.log` là mẫu đầu ra thực tế của chương trình histogram.

Có ba loại dòng cần chú ý:

| Dòng | Nội dung |
|---|---|
| `run=...` | Kết quả của một lượt đo, bao gồm cấu hình, số luồng thực tế và thời gian thực thi |
| `summary ...` | Kết quả tổng hợp sau nhiều lượt đo, gồm Median, Min, Max và IQR |
| `compare ...` | Kết quả đối chiếu với Serial, Speedup và Efficiency |

Ví dụ:

```text
run=1 mode=atomic dist=skewed bins=256 n=1000000 seed=42 threads_req=2 threads=2 bin0=900360 total=1000000 time_ms=8.312600
```

Trong đó:

- `threads_req`: Số luồng yêu cầu.
- `threads`: Số luồng thực tế.
- `time_ms`: Thời gian thực thi thuật toán, tính bằng mili giây.
- `total`: Tổng số phần tử đếm được.
- `bin0`: Số phần tử thuộc bin 0.

Với Serial, nếu chương trình không xuất trường `threads_req`, runner có thể ghi giá trị 1.

Khi sử dụng chế độ `--mode all`, chương trình histogram xuất hai dòng `compare` để đối chiếu Atomic và Local với Serial. Cả hai phải có `match=1`.

Chương trình dot product sử dụng `--mode both` để chạy và đối chiếu bản tuần tự với bản OpenMP reduction. Thay vì thông tin về histogram, các dòng kết quả có trường `result` chứa giá trị tích vô hướng.

**Lưu ý:** File `pilot-a.log` được PowerShell lưu dưới dạng UTF-16 có BOM. Khi đọc trực tiếp file mẫu bằng Python, sử dụng `encoding="utf-16"`. Đây là định dạng của file log đã lưu, không nhất thiết là định dạng đầu ra khi runner gọi trực tiếp chương trình bằng `subprocess`.

### 4.2. Dữ liệu cần xuất

Runner cần tạo hai file chính:

**`raw.csv` – Dữ liệu thô**

Mỗi dòng tương ứng với một lượt đo. Các cột đề xuất:

```text
experiment, problem, mode, n, bins, dist, seed,
threads_req, threads_actual, rep, scope, time_ms,
total, bin0, result
```

Những trường không áp dụng cho bài toán đang xét có thể để trống.

**`summary.csv` – Dữ liệu tổng hợp**

Tổng hợp các lượt đo có cùng cấu hình để tính:

- Số lượt đo hợp lệ.
- Median, Min, Max và IQR nếu sử dụng.
- Speedup.
- Efficiency.

Speedup và Efficiency được tính như sau:

```text
Sp = Median_serial / Median_parallel

Ep = Sp / threads_actual
```

Khi tính Speedup, cần sử dụng kết quả Serial có cùng bài toán, kích thước dữ liệu, số bin, phân phối, seed, máy đo, phiên bản mã nguồn và phạm vi đo thời gian.

Ngoài hai file CSV, cần lưu thông tin môi trường thực nghiệm: commit, CPU, RAM, hệ điều hành, compiler, OpenMP, chế độ tối ưu, seed, thiết lập số luồng và lệnh chạy.

### 4.3. Các điều kiện cần kiểm tra

Để tránh thu thập hoặc tổng hợp sai số liệu, runner cần bảo đảm:

- Chương trình kết thúc thành công, không bỏ qua mã lỗi.
- Có đủ số lượt đo yêu cầu, không tính lượt warm-up.
- Các tham số trong kết quả khớp cấu hình cần đo.
- Histogram và dot product cho kết quả tính toán đúng.
- Số luồng thực tế không thay đổi giữa các lượt thuộc cùng một cấu hình.
- Không ghép nhầm kết quả Serial khi tính Speedup.
- Không loại bỏ những kết quả có Speedup nhỏ hơn 1 hoặc Efficiency lớn hơn 100% chỉ vì chúng khác kỳ vọng.

Nếu số luồng thực tế thay đổi, cần kiểm tra nguyên nhân và đo lại hoặc tổng hợp riêng theo số luồng thực tế.

Ưu tiên sử dụng `--mode all` hoặc `--mode both` để vừa đo thời gian vừa đối chiếu kết quả. Nếu cần chạy riêng từng thuật toán, phải có cách kiểm chứng tính đúng đắn của kết quả tương ứng với các lượt lấy số liệu chính thức.

### 4.4. Phân biệt hai phạm vi đo thời gian

Theo đề bài và kế hoạch nhóm, cần phân biệt thời gian thực thi thuật toán với thời gian tổng.

| Phạm vi | Nội dung |
|---|---|
| `algorithm` | Thời gian thực thi thuật toán, lấy từ `time_ms` do chương trình benchmark xuất ra |
| `cli_total` | Thời gian của toàn bộ lần gọi chương trình, có thể bao gồm khởi động, sinh dữ liệu, warm-up, tính toán, kiểm tra và xuất kết quả |

Đối với histogram, thời gian thuật toán bao gồm khởi tạo bộ đếm, đếm dữ liệu và gộp kết quả nếu có. Thời gian sinh dữ liệu và in kết quả không nằm trong khoảng đo này.

Nên sử dụng thời gian thuật toán để tính Speedup và Efficiency trong các biểu đồ so sánh chính.

Runner có thể dùng `time.perf_counter()` để đo thêm thời gian của một lần gọi chương trình.

Cần lưu ý hai trường hợp:

- Nếu gọi CLI một lần với `--reps 5`, thời gian tổng bao gồm cả năm lượt đo.
- Nếu gọi CLI nhiều lần với `--reps 1`, mỗi lần gọi có thêm chi phí khởi động và sinh dữ liệu.

Hai cách đo này không tương đương. Nếu đo toàn bộ lệnh `--mode all` hoặc `--mode both`, thời gian nhận được thuộc cả lần chạy nhiều thuật toán, không phải thời gian tổng của riêng một thuật toán.

Cả nhóm cần thống nhất cách đo thời gian tổng theo yêu cầu của đề bài trước khi chạy thực nghiệm chính thức. Ưu tiên tận dụng khả năng đo nhiều lượt của CLI hiện tại nếu đáp ứng được yêu cầu.

## 5. Ma trận thực nghiệm A/B/C

Runner cần hỗ trợ các nhóm thí nghiệm đã thống nhất trong kế hoạch ban đầu.

### Thí nghiệm A – TV1

Khảo sát ảnh hưởng của kích thước dữ liệu, số luồng và phân phối dữ liệu đến hiệu năng histogram.

| Tham số | Giá trị |
|---|---|
| Kích thước dữ liệu | 3 mức N |
| Số bin | B = 256 |
| Phân phối | Uniform, Skewed |
| Serial | 1 luồng |
| Atomic | 1, 2, P luồng |
| Local | 1, 2, P luồng |
| Số lượt đo | Ít nhất 5 lượt mỗi cấu hình |

Tổng cộng: **42 cấu hình, ít nhất 210 lượt đo.**

### Thí nghiệm B – TV2

Khảo sát ảnh hưởng của số bin đến hiệu năng histogram.

| Tham số | Giá trị |
|---|---|
| Kích thước dữ liệu | Mức N lớn đã thống nhất |
| Số bin | 16, 64, 256 |
| Phân phối | Uniform, Skewed |
| Serial | 1 luồng |
| Atomic | P luồng |
| Local | P luồng |
| Số lượt đo | Ít nhất 5 lượt mỗi cấu hình |

Tổng cộng: **18 cấu hình, ít nhất 90 lượt đo.**

Sau khi runner đã được nghiệm thu, TV2 phối hợp với nhóm chốt máy đo, commit, mức N lớn, P, seed, warm-up và phạm vi đo. Khi chạy B, dùng baseline Serial tương ứng với từng số bin và phân phối, đồng thời kiểm tra kết quả và số luồng thực tế của Atomic và Local.

TV2 bàn giao dữ liệu thô, bảng tổng hợp, thông tin môi trường và lệnh chạy. Bảng cần có median, min–max hoặc IQR, Speedup và Efficiency. Khi tổng hợp biểu đồ Histogram A/B, đối chiếu ít nhất một điểm trên biểu đồ với dữ liệu thô hoặc bảng tổng hợp. Có thể dùng lại số liệu cấu hình trùng với A nếu commit, máy đo, dữ liệu đầu vào, seed, số luồng thực tế và phạm vi đo giống nhau; ghi rõ nguồn số liệu được dùng lại.

**Lưu ý build trên Windows:** `scripts/build.ps1` có thể gặp xung đột nếu thư mục được chọn đã chứa cache của một CMake generator khác. Khi đổi generator, chỉ định `-BuildDir` là một thư mục build mới. TV2 có thể sửa góc cạnh này của script nếu nhóm muốn tự xử lý tình huống đó.

**Tùy chọn:** Bản Padded đã được căn chỉnh 64 byte và có kiểm thử bố trí bộ nhớ. Có thể đo thêm ảnh hưởng của padding và false sharing sau khi hoàn thành các thí nghiệm bắt buộc.

### Thí nghiệm C – TV3

So sánh tích vô hướng tuần tự và tích vô hướng song song sử dụng OpenMP reduction.

| Tham số | Giá trị |
|---|---|
| Kích thước dữ liệu | 3 mức N |
| Serial | 1 luồng |
| OpenMP reduction | 1, 2, P luồng |
| Số lượt đo | Ít nhất 5 lượt mỗi cấu hình |

Tổng cộng: **12 cấu hình, ít nhất 60 lượt đo.**

### Tổng hợp

| Thí nghiệm | Phụ trách | Số cấu hình | Số lượt đo tối thiểu |
|---|---|---:|---:|
| A | TV1 | 42 | 210 |
| B | TV2 | 18 | 90 |
| C | TV3 | 12 | 60 |
| **Tổng** | | **72** | **360** |

Số lượng trên được tính với điều kiện 1, 2 và P là ba mức luồng khác nhau, mỗi cấu hình đo năm lần sau warm-up.

Các cấu hình trùng giữa A và B có thể sử dụng chung số liệu nếu điều kiện thực nghiệm hoàn toàn giống nhau và nguồn dữ liệu được ghi rõ.

Các giá trị N, P, seed, warm-up, máy đo và commit thực nghiệm chính thức sẽ được cả nhóm thống nhất sau khi chạy thử runner.

## 6. Chạy thử và kiểm tra runner

Sau khi hoàn thiện runner, TV3 cần chạy thử trước khi bàn giao cho cả nhóm.

Ví dụ giao diện lệnh đề xuất:

```powershell
python scripts/run_bench.py --experiment A --pilot --build-dir build-pilot
```

Đây là lệnh minh họa cho runner dự kiến, chưa phải lệnh đã có sẵn trong repository.

Trình tự kiểm tra:

1. Chạy lại cấu hình histogram tương đương pilot của TV1.
2. Xuất `raw.csv` và `summary.csv`.
3. Kiểm tra số lượt đo, số luồng thực tế và kết quả đối chiếu giữa ba thuật toán.
4. Tính lại một Median, một Speedup và một Efficiency từ dữ liệu thô để đối chiếu với bảng tổng hợp.
5. Tạo thử một biểu đồ và kiểm tra số liệu trên biểu đồ.
6. Chạy thử một cấu hình dot product để xác nhận runner hỗ trợ cả hai bài toán.
7. Bàn giao runner, script vẽ biểu đồ và hướng dẫn chạy cho nhóm.
8. Thử kích thước dữ liệu lớn dự kiến trên máy đo, sau đó thống nhất cấu hình chính thức.

Thời gian đo khi chạy lại không nhất thiết phải giống hệt kết quả pilot của TV1. Điều quan trọng là chương trình tính đúng, thu thập đủ dữ liệu và các chỉ số thống kê có thể tính lại từ dữ liệu thô.

## 7. Công việc tiếp theo của nhóm

| Thành viên | Công việc còn lại |
|---|---|
| TV1 | Bàn giao kết quả pilot, phối hợp kiểm tra runner, chạy thí nghiệm A và bàn giao số liệu |
| TV2 | Chạy thí nghiệm B, tổng hợp và phân tích kết quả histogram |
| TV3 | Hoàn thiện runner, script tạo biểu đồ, hướng dẫn chạy và thực hiện thí nghiệm C |
| Cả nhóm | Thống nhất máy đo, phiên bản mã nguồn, cấu hình và phương pháp thực nghiệm |

Phần mã nguồn Serial, Atomic, Generator, kiểm thử và PCAM của TV1 đã hoàn thành. Chưa cần sửa thêm nếu không phát hiện lỗi trong quá trình thực nghiệm.

Sau khi runner hoạt động đúng và được kiểm tra trên máy đo chính thức, nhóm có thể bắt đầu thực hiện A/B/C, thu thập số liệu và hoàn thiện repository chính.
