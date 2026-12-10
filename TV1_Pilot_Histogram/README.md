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

## Đọc log pilot

Mỗi dòng `run=` ghi một lượt đo. Trường `threads_req` là số luồng yêu cầu, `threads` là số luồng thực tế và `time_ms` tính bằng mili giây. Dòng `summary` ghi các thống kê. Hai dòng `compare` ghi kết quả đối chiếu Atomic và Local với Serial.

`pilot-a.log` dùng UTF-16 có BOM. Khi đọc log đã lưu bằng Python, dùng `encoding="utf-16"`.

## Công việc còn lại

Trạng thái thực nghiệm A, B, C và các bước bàn giao mới nhất nằm trong [Công việc còn lại ngoài viết báo cáo](../CONG_VIEC_CON_LAI_MI4364.md). Phần trên lưu số liệu của đợt pilot.
