# Đọc hiểu từng slide bảo vệ Histogram MI4364

**Nhóm 1, Chủ đề 4** · Dùng cùng [PowerPoint hiện tại](Histogram_MI4364_Nhom1_HUST_Bao_ve_Hieu_dinh_A.pptx).

Cả ba thành viên đọc cùng PowerPoint, tự giải thích hình, rồi thử trả lời các câu hỏi tự kiểm tra. Số slide tính cả trang bìa, nên slide 2 tương ứng số 1/9 ở chân trang PowerPoint. Slide 11–15 dành cho vấn đáp.

Nội dung bám theo thứ tự 15 slide hiện tại. Số liệu thí nghiệm A và pilot đã được đối chiếu với bảng tổng hợp, dữ liệu và log hiện có. Phần B vẫn cần xác nhận trước khi dùng để kết luận. Các đường dẫn tệp dạng mã ở phần thí nghiệm trỏ vào hồ sơ đo gốc `TV1_A_6878636` của nhóm. Hồ sơ A (`official/README.md`), [log pilot](../TV1_Pilot_Histogram/pilot-a.log).

## Nắm toàn cảnh trước khi học từng slide

- Histogram đếm số phần tử rơi vào từng khoảng giá trị, không sắp xếp lại mảng.
- Serial là lời giải tuần tự và mốc tham chiếu. Atomic và Local + Merge là hai cách song song hóa cùng một bài toán, dùng C++ và OpenMP trên bộ nhớ chia sẻ.
- Việc tính bin cho từng phần tử độc lập. Việc cập nhật kết quả có thể xung đột. Đây là lý do cần hai cách tổ chức bộ đếm.
- Atomic giữ bộ đếm chung và bảo vệ từng lần tăng. Local dành hàng riêng cho từng luồng, sau đó gộp tuần tự. Padded là biến thể bố trí bộ nhớ của Local.
- Nhóm dùng kiểm thử để đánh giá tính đúng, dùng thực nghiệm để đánh giá hiệu năng. Hai việc không thay thế cho nhau.
- Bài chung tích vô hướng vẫn thuộc dự án, nhưng không nằm trong mạch trình bày Histogram chính.

## Phần I. Mười slide chính

### Slide 1 — Histogram song song cho dữ liệu lớn

**Mục đích.** Đặt phần bảo vệ Histogram vào phạm vi bài tập lớn.

**Các ý cần trình bày**

- Giới thiệu Nhóm 1, Chủ đề 4 và ba thành viên Nguyễn Khánh Toàn, Tạ Minh Quân, Nguyễn Bá Dũng.
- Dự án gồm bài riêng Histogram và bài chung tích vô hướng. Phần chính tập trung vào Histogram, bài chung có ở slide dự phòng 15. Tham chiếu đề bài gốc, mục I.A và Chủ đề 4.

**Cần hiểu:** mục tiêu không chỉ làm ra chương trình đếm đúng, mà khảo sát cách tổ chức công việc song song ảnh hưởng đến thời gian chạy. Hai thuật toán song song phải trả cùng kết quả với bản tuần tự.

**Tự kiểm tra:** Nếu thầy hỏi mục tiêu chính của đề tài là gì, có thể phân biệt yêu cầu tính đúng và yêu cầu đánh giá hiệu năng không?

### Slide 2 — Bài toán Histogram và bản tuần tự

**Mục đích.** Xác định nhóm đang đếm gì và vì sao cần bản tuần tự.

**Các ý cần trình bày**

- Xác định đầu vào, đầu ra và quy tắc ánh xạ vào bin.
- Dùng ví dụ bốn phần tử để giải thích ranh giới 15 và 16.
- Nêu hai vai trò của Serial trong dự án.

**Hiểu công thức và hình:**

- N: số phần tử của mảng đầu vào. Mỗi phần tử là một byte, có giá trị nguyên từ 0 đến 255 (256 giá trị có thể có).
- B: số bin (khoảng giá trị). H là mảng B bộ đếm. H[b] đếm số phần tử thuộc bin b. Chỉ số bắt đầu từ 0.
- Công thức: `bin(x) = floor(x × B / 256)`. Với B trong 1–256 và x trong 0–255, chỉ số nằm từ 0 đến B−1. B=256 thì mỗi giá trị có một bin. B=1 thì tất cả vào bin 0.
- Với B=16, mỗi bin gồm 16 giá trị. Bin 0 nhận 0–15, bin 1 nhận 16–31, bin 15 nhận 240–255. Không phải B nào cũng chia đều 256 giá trị thành các nhóm có số lượng nguyên giống nhau.

| x | bin(x) khi B=16 |
|---:|---:|
| 0 | 0 |
| 15 | 0 |
| 16 | 1 |
| 255 | 15 |

Kết quả H[0]=2, H[1]=1, H[15]=1; 13 bin còn lại bằng 0. Tổng các bộ đếm bằng N=4. Không nhầm danh sách chỉ số bin `[0,0,1,15]` với histogram kết quả.

**Serial làm gì?** Khởi tạo B bộ đếm bằng 0, duyệt N phần tử, tính bin, tăng bộ đếm tương ứng. Chi phí công việc O(N+B), vùng bộ đếm O(B), không tính mảng đầu vào. Serial là mốc kiểm từng bin và mốc thời gian khi tính Speedup. Bản thân Serial cũng cần kiểm bằng đáp án độc lập.

**Tự kiểm tra:** Vì sao mẫu số là 256? Với `B = 64`, `x = 15` và `x = 16` thuộc hai bin nào? Gợi ý: miền byte có 256 giá trị. Chia cho 255 sẽ làm `x = 255` ra chỉ số `B`, vượt biên. Với `B = 64`, hai chỉ số cần tính là 3 và 4.

### Slide 3 — Thiết kế theo PCAM

**Mục đích.** Dùng PCAM để giải thích các lựa chọn thiết kế trước khi đi vào chỉ thị OpenMP.

**Các ý cần trình bày**

- Giải thích nhóm tách công việc theo chỉ số như thế nào.
- Chỉ ra vì sao vẫn cần phối hợp khi ghi kết quả và hai cách xử lý.
- Phân biệt chia nhỏ, gom việc và giao việc cho luồng.

| Giai đoạn | Áp dụng vào Histogram |
|---|---|
| P — Partitioning (phân rã) | Tách bài toán theo miền chỉ số: mỗi phần tử có thể được đọc và tính bin độc lập. |
| C — Communication (giao tiếp/phối hợp) | Hai phần việc vẫn có thể cùng cần tăng một bin. Chọn cách phối hợp qua bộ đếm chung được bảo vệ hoặc tạo các kết quả riêng rồi gộp. |
| A — Agglomeration (gom nhóm) | Gom nhiều lượt xử lý thành các phần việc lớn hơn để giảm chi phí quản lý công việc. Local bố trí một hàng đếm cho mỗi luồng trong vùng nhớ chung. |
| M — Mapping (ánh xạ) | Giao phần việc cho đội luồng OpenMP bằng lịch tĩnh. |

**Bản chất cần nắm:** P tìm các công việc có thể tách. A gom các công việc nhỏ thành phần việc hợp lý. M xác định ai thực hiện phần việc. C trong mô hình bộ nhớ chia sẻ không nhất thiết là gửi thông điệp: có thể là cập nhật dữ liệu chung hoặc kết hợp kết quả. Trong hình, A có hai quyết định cụ thể: gom lượt lặp thành khối và gom các hàng đếm của Local vào một vùng cấp phát. Khi đọc hai ô dưới bước C, chỉ ra ngay ô nhớ nào được cập nhật trong pha đếm và thời điểm các số đếm được kết hợp. [PCAM Histogram](https://github.com/PKT-zZ/parallel_computing-histogram/blob/68786364ec67b647285df6b89b6e06e54723ce52/docs/pcam_histogram.md).

Hai phương án chia sẻ cách phân rã đầu vào, khác biệt chủ yếu ở cách ghi và kết hợp. PCAM là phương pháp thiết kế, không phải một chuỗi bốn hàm chạy trong chương trình.

**Tự kiểm tra:** Phân rã theo chỉ số khác phân rã theo bin thế nào? P khác A và M ở đâu? Vì sao đã phân rã vẫn cần C?

### Slide 4 — Chia vòng lặp bằng OpenMP

**Mục đích.** Chỉ ra cách mã OpenMP phân chia phần tính bin độc lập.

**Các ý cần trình bày**

- Giải thích mỗi chỉ thị làm gì và đọc đoạn chỉ số của từng luồng trên hình.
- Phân biệt mảng dùng chung với chỉ số và biến bin riêng.
- Chỉ ra việc chia lượt lặp chưa giải quyết xung đột ghi.

- OpenMP hỗ trợ song song hóa trong C/C++ qua chỉ thị biên dịch và runtime. `parallel` tạo đội luồng thực hiện vùng song song. Không có nghĩa mỗi luồng tự động xử lý một phần vòng lặp nếu không tổ chức phân phối.
- `omp for` phân phối lượt lặp cho đội luồng. `schedule(static)` dùng lịch tĩnh, phù hợp khi công việc cơ bản mỗi lượt tương tự, giảm chi phí điều phối. Không bảo đảm các luồng luôn mất thời gian bằng nhau.
- Hình 12 lượt lặp, 3 luồng: T0 nhận chỉ số 0–3, T1 nhận 4–7, T2 nhận 8–11. Các số là **chỉ số mảng**. Ví dụ T0 đọc `data[3]` ở lượt `i = 3`, rồi lấy giá trị byte tại vị trí đó để tính bin.
- Mảng đầu vào được chia sẻ và chỉ đọc. Chỉ số i của vòng lặp OpenMP là riêng theo ngữ nghĩa vòng lặp. Biến bin khai báo cục bộ cũng riêng. Không nhầm i với dữ liệu đầu vào.
- `schedule(static)` không gắn luồng vào lõi vật lý. Số luồng thực tế có thể khác số yêu cầu.

**Điểm nối sang Atomic/Local:** T0 và T1 có thể đọc hai phần tử khác nhau nhưng tính ra cùng bin. Chia vòng lặp không tự bảo vệ H[bin]. Nếu nhiều luồng cùng ghi một ô nhớ, cần tổ chức lại hoặc đồng bộ phép ghi.

**Tự kiểm tra:** Nếu bỏ `omp for` nhưng giữ `parallel` và để mọi luồng chạy cùng vòng lặp thường thì sao? Nếu N không chia hết số luồng thì còn phần tử bị bỏ sót không?

### Slide 5 — Đếm trên bộ đếm chung (Atomic)

**Mục đích.** Giải thích lỗi khi hai luồng tăng cùng một bộ đếm và cách Atomic xử lý.

**Các ý cần trình bày**

- Chỉ trên hình cách hai luồng cùng đọc 5 và cùng ghi 6, làm mất một lượt tăng.
- Chỉ đúng phép tăng được bảo vệ và vai trò của điểm chờ cuối vùng song song.
- Nêu chi phí do nhiều lượt cùng cập nhật một bin.

**Đọc hình bên trái:** H[0]=5 là trạng thái giả định khi đang đếm. Hai luồng cần tăng thêm 1. Nếu cả hai đọc 5, tính 6 rồi cùng ghi 6, một lần tăng bị mất. Kết quả đúng phải là 7. Đây là minh họa một khả năng mất cập nhật, không phải kết quả được bảo đảm khi C++ có data race. Data race xảy ra khi các truy cập xung đột cùng vị trí nhớ, có ít nhất một truy cập ghi, không được đồng bộ thích hợp.

**Đọc hình bên phải:** nhóm đặt chỉ thị ngay trước phép tăng:

```cpp
#pragma omp atomic update
counts[bin] += 1;
```

Atomic bảo đảm phép cập nhật đọc–sửa–ghi có tính nguyên tử đối với các cập nhật nguyên tử xung đột trên bộ đếm đó. T0 hoặc T1 có thể tăng trước. Cả hai lần tăng đều có hiệu lực. Không khóa toàn bộ histogram, không tuần tự hóa toàn bộ vòng lặp. Không cần khẳng định phần cứng thực hiện bằng một lệnh cụ thể.

**Phân biệt hai cơ chế:** Atomic bảo vệ từng cập nhật. Điểm chờ cuối `parallel` bảo đảm tất cả cập nhật đã hoàn thành trước khi hàm trả H. Barrier cuối vùng không tự sửa lỗi mất cập nhật đã xảy ra trước đó.

**Đánh đổi:** vẫn phải thực hiện phép tăng nguyên tử cho từng phần tử. Nhiều lượt cùng tăng một bin có thể tạo tranh chấp, làm giảm lợi ích song song. Với Skewed, nhiều giá trị bằng 0 nên đây là cơ chế đặc biệt đáng quan tâm. Tuy nhiên số đo tổng không tách chính xác bao nhiêu thời gian do tranh chấp.

**Tự kiểm tra:** Atomic khác barrier thế nào? Vì sao không dùng `critical` bao cả vòng lặp? Atomic có bảo đảm nhanh hơn Serial không?

### Slide 6 — Đếm riêng rồi gộp (Local + Merge)

**Mục đích.** Giải thích vì sao tách hàng giúp pha đếm an toàn và cần bổ sung bước gộp.

**Các ý cần trình bày**

- Chỉ hai ô bin 0 ở hai hàng khác nhau.
- Xác định mốc chờ sau `single`, mốc hoàn thành vùng `parallel` và vị trí gộp.
- Giải thích chi phí vùng đếm và số phép cộng khi gộp.

#### Đọc ví dụ trên hình

Cùng bốn giá trị ở slide 2 nhưng hoán đổi thành `[0,16,15,255]`, B=16.

| Luồng | Phần mảng nhận | Bin 0 | Bin 1 | Bin 15 |
|---|---|---:|---:|---:|
| T0 | [0,16] | 1 | 1 | 0 |
| T1 | [15,255] | 1 | 0 | 1 |
| H cuối | Gộp hai hàng | 2 | 1 | 1 |

Chỉ hiển thị ba bin, các bin còn lại bằng 0. Hai luồng cùng gặp bin 0, nhưng T0 ghi H0[0] và T1 ghi H1[0]: hai ô nhớ khác nhau. Vì vậy không cần Atomic trong pha đếm. Các hàng nằm cạnh nhau trong cùng một vùng cấp phát. Mỗi luồng xác định hàng của mình từ chỉ số luồng.

#### Trình tự triển khai

1. Tạo đội luồng bằng `parallel`.
2. Một luồng trong `single` lấy số luồng thực tế p, cấp phát và khởi tạo vùng đếm.
3. Điểm chờ ngầm cuối `single` bảo đảm vùng nhớ sẵn sàng trước khi mọi luồng dùng hàng.
4. `omp for schedule(static)` phân phối lượt lặp. Mỗi luồng ghi đúng hàng của mình.
5. Mã hiện tại có điểm chờ cuối `for` và cuối vùng `parallel`. Đây là các điểm chờ ngầm của OpenMP. Bước gộp bắt đầu sau khi toàn đội hoàn tất.
6. Ngoài vùng `parallel`, luồng gọi lần lượt duyệt từng hàng, cộng các bộ đếm tương ứng vào histogram chung. Công thức toán học: H[b] = tổng H_t[b] qua mọi t. Cộng các giá trị cùng bin không đồng nghĩa vòng lặp ngoài của code duyệt theo bin.

#### Chi phí và sự đánh đổi

Với đầu vào không rỗng, Local chuẩn có p hàng, mỗi hàng B bộ đếm 64 bit (8 byte). Vùng hàng bổ sung là 8pB byte. Bước gộp tuần tự trong triển khai này thực hiện pB phép cộng. Ví dụ p=8, B=256: 16.384 byte = 16 KiB vùng hàng bổ sung và 2.048 phép cộng. Chưa tính H cuối, đầu vào hay chi phí quản lý cấp phát.

Atomic không có vùng hàng và phép gộp đó nhưng trả chi phí atomic trong pha đếm. Local thêm chi phí khởi tạo và merge, đổi lại không tranh chấp cùng một bộ đếm khi đếm. Local vẫn có thể gặp false sharing, xem slide 12. Không có phương án luôn nhanh hơn trong mọi cấu hình.

**Tự kiểm tra:** Vì sao `single` không thể tùy tiện thêm `nowait` trong Local? Merge thực hiện ở đâu? Nếu B tăng gấp đôi và p không đổi thì vùng hàng và số phép cộng thay đổi thế nào?

### Slide 7 — Kiểm tra từng bin

**Mục đích.** Giải thích cách phát hiện sai lệch ngay cả khi tổng vẫn bằng N.

**Các ý cần trình bày**

- Kiểm Serial bằng đáp án tính tay, rồi đối chiếu toàn bộ histogram của hai bản song song.
- Dùng ví dụ hai bin sai bù nhau và nêu phạm vi kết quả CTest.

- Đáp án tính tay giúp kiểm quy tắc chia bin độc lập. Nếu cả ba thuật toán dùng chung một công thức sai thì chúng vẫn có thể cho kết quả giống nhau.
- Serial đã được kiểm dùng làm mốc cho Atomic/Local trên cùng mảng. So toàn bộ B bộ đếm, không chỉ tổng hoặc bin 0.
- Hình dùng ba bin 0,1,15: đáp án [2,1,1], kết quả sai giả định [1,2,1]. Cả hai tổng bằng 4 nhưng số đếm ở bin 0 và bin 1 sai. Tổng bằng N là điều kiện cần, không đủ.
- Log build Release tại commit `6878636` ghi 6/6 mục CTest đạt, trong đó có 4 mục Histogram và 2 mục tích vô hướng. Một mục CTest có thể chứa nhiều ca con. Log CTest (`ctest.log`).
- Phân biệt bộ kiểm thử, lượt đối chiếu `--mode all` theo cấu hình và kiểm tra trong runner đo hiệu năng. Hồ sơ A có 18 lần chạy đối chiếu riêng bằng `--mode all`. Mỗi lần so hai bản song song với Serial, nên có 36 lượt đối chiếu toàn bộ 256 bin. Con số 210 thuộc các lượt đo thuật toán. Log đối chiếu (`official/bin-checks.log`), kết quả kiểm định A (`official/validation.txt`). Kiểm thử thành công không phải chứng minh đúng với mọi đầu vào.

**Tự kiểm tra:** Nếu chỉ so total và bin 0, hãy tự nghĩ một histogram sai nhưng vẫn qua kiểm tra (ví dụ hai bin khác sai bù nhau). Vì sao vẫn cần kiểm Serial bằng tính tay?

### Slide 8 — Cách đánh giá hiệu năng

**Mục đích.** Nêu câu hỏi thực nghiệm và cách đo để các phương án so được với nhau.

**Các ý cần trình bày**

- Đọc hai hình phân phối và nêu yếu tố thay đổi, yếu tố giữ cố định trong A và B.
- Phân biệt thời gian thuật toán với thời gian cả tiến trình.
- Giải thích trung vị, IQR, Speedup và Efficiency theo số luồng thực tế.

**Dữ liệu và câu hỏi thực nghiệm:**

- Uniform (đều): giá trị được sinh đều trên miền byte, nên với các mức B trong thí nghiệm, lượt cập nhật có xu hướng phân tán giữa các bin. Không phải mọi bin có đúng cùng số đếm.
- Skewed (lệch): bộ sinh chủ động đặt floor(0,9N) phần tử bằng 0, phần còn lại có thể sinh thêm 0. Do đó khoảng 90% hoặc hơn với N lớn trong thí nghiệm tập trung vào bin 0. Hình chấm chỉ là minh họa.
- A: cố định B=256, thay N và số luồng, thử cả hai phân phối để khảo sát quy mô và khả năng tăng tốc.
- B: thay B = 16, 64, 256, giữ N lớn và mức luồng song song đã chọn. Thử hai phân phối. Số bin có thể ảnh hưởng mức tập trung cập nhật và kích thước vùng hàng Local. Kế hoạch B còn cần đối chiếu dữ liệu trước khi kết luận.

Trong A, nhóm dùng ba mức `N = 10⁶, 10⁷, 10⁸` và hai phân phối. Mỗi cặp N và phân phối có một cấu hình Serial cùng ba mức `p = 1, 2, 6` cho mỗi bản Atomic và Local. Như vậy có `3 × 2 × (1 + 3 + 3) = 42` cấu hình và 210 lượt đo. Dữ liệu thô của A (`official/raw.csv`). Khi so các phương án cần cùng dữ liệu, seed, phạm vi đo, máy và điều kiện tương ứng.

**Hai phạm vi đo:** `time_ms` đo từng lời gọi thuật toán, gồm khởi tạo, đếm, merge nếu có. Không gồm sinh dữ liệu và xuất kết quả. Thời gian tổng đo cả lần gọi CLI một phương án, gồm khởi động, sinh dữ liệu, warm-up, 5 lượt đo, kiểm tra, thu đầu ra và thoát theo tài liệu. Mỗi lần gọi sinh ra năm mẫu thời gian thuật toán và một mẫu thời gian tổng. Chẳng hạn Local Skewed ở `N = 10⁸`, `p = 6` có trung vị thuật toán 29,0267 ms và thời gian cả tiến trình 962,0194 ms. Khi tính tỷ số, dùng cùng phạm vi và cùng đơn vị mẫu ở tử lẫn mẫu. Thời gian tiến trình A (`official/wall.csv`).

**Thống kê:** warm-up giúp giảm ảnh hưởng khởi động ban đầu, không tính vào 5 lượt đo. Median là trung vị: với 5 giá trị đã sắp xếp, lấy giá trị thứ ba. IQR là `Q3 − Q1`, dùng để đọc độ phân tán. Trong hồ sơ A với năm số đã xếp theo thứ tự tăng dần, nhóm lấy số thứ tư trừ số thứ hai. IQR lớn so với trung vị cho thấy cần thận trọng với chênh lệch nhỏ. Không tự loại số đo vì không thích kết quả.

**Chỉ số:** S = median Serial / median song song cùng cấu hình và phạm vi đo. S>1 nhanh hơn. S<1 chậm hơn. E = S/p thực tế, nhân 100 để viết phần trăm. E không phải % CPU usage. Không lấy số luồng yêu cầu thay số luồng thực tế, không lấy baseline của phân phối khác.

**Tự kiểm tra:** Tại sao cần giữ các yếu tố còn lại cố định khi khảo sát một yếu tố? `time_ms` và thời gian tổng khác nhau ở đơn vị mẫu nào? `S = 0,5` có nghĩa gì?

### Slide 9 — Kết quả thí nghiệm A

**Mục đích.** Đọc một cấu hình thực tế để phân biệt số mili giây với mức tăng tốc tương đối.

**Các ý cần trình bày**

- Nêu cấu hình và mốc `S = 1` của từng phân phối.
- So đủ ba phương án bằng cả trung vị và Speedup.
- Giải thích vì sao Local mất nhiều mili giây hơn với Skewed mà Speedup vẫn cao hơn.

Cấu hình dùng `N = 100.000.000`, `B = 256`, `seed = 42` và 6 luồng thực tế cho Atomic và Local. Serial dùng 1 luồng. Trung vị lấy từ năm lượt sau một lượt làm nóng. Môi trường đo là i5-14400F, Windows 11, GCC 16.2, OpenMP 5.2, commit `6878636`. Bảng giữ độ chính xác trong CSV. Biểu đồ làm tròn Speedup tới hai chữ số thập phân. Mỗi chấm là một phương án, càng về bên phải thì mức tăng tốc tương đối càng cao. Cột cuối mới là thời gian chạy, tính bằng mili giây. Bảng tổng hợp A (`official/summary.csv`).

| Phân phối | Phương án | Median (ms) | S (xấp xỉ) | E (xấp xỉ) |
|---|---|---:|---:|---:|
| Uniform | Serial | 39,2433 | 1 | — |
| Uniform | Atomic | 730,7463 | 0,0537 | 0,90% |
| Uniform | Local | 14,0410 | 2,7949 | 46,58% |
| Skewed | Serial | 136,1257 | 1 | — |
| Skewed | Atomic | 1.085,9336 | 0,1254 | 2,09% |
| Skewed | Local | 29,0267 | 4,6897 | 78,16% |

**Cách hiểu:**

- Atomic chậm hơn Serial ở cả hai phân phối trong cấu hình này. Dữ liệu lệch: Atomic mất khoảng 1086 ms, cao hơn 731 ms ở dữ liệu đều. Tuy nhiên S của Atomic ở dữ liệu lệch lại lớn hơn do baseline Serial cũng chậm hơn. Không nhầm tăng tốc cao hơn với thời gian tuyệt đối thấp hơn.
- Local nhanh hơn Serial ở cả hai trường hợp này. Uniform có thời gian Local thấp hơn (14,04 ms so với 29,03 ms), nhưng Speedup thấp hơn (2,79× so với 4,69×) vì hai baseline khác nhau.
- Với Local Skewed, `S = 136,1257 / 29,0267 ≈ 4,6897`. Dùng tỷ số trước khi làm tròn rồi chia cho 6 cho `E ≈ 0,7816`, tương đương 78,16%. Local Uniform có `S = 39,2433 / 14,0410 ≈ 2,7949` vì mốc Serial của Uniform nhỏ hơn nhiều.
- Quan sát phù hợp với thiết kế đếm chung có atomic so với đếm riêng rồi gộp. Chưa có phép đo tách riêng từng pha hoặc bộ đếm phần cứng, nên không khẳng định chính xác mức ảnh hưởng của tranh chấp, cache, turbo hay băng thông.
- CSV ghi IQR của Local Uniform là 4,1651 ms, khoảng 29,7% median. Cần thận trọng khi diễn giải khác biệt nhỏ. Muốn kết luận xu hướng theo N hoặc số luồng phải xem các cấu hình còn lại của A.

**Tự kiểm tra:** Vì sao Local Uniform nhanh hơn về ms nhưng S thấp hơn? S=0,05× không phải nhanh hơn 5%, vậy chậm khoảng bao nhiêu lần? (Dùng tỷ số chưa làm tròn: khoảng 18,6 lần.) Hiệu suất 78% không có nghĩa CPU chỉ chạy 78%, vì sao?

### Slide 10 — Kết luận

**Ba ý cần tự tổng hợp:**

- Thiết kế: chia các lượt tính bin theo chỉ số, nhưng cách ghi quyết định cần đồng bộ ở đâu. Atomic và Local giải quyết cùng vấn đề bằng hai cách tổ chức khác nhau.
- Tính đúng: kiểm Serial bằng đáp án độc lập và đối chiếu từng bin của bản song song trong các ca đã kiểm.
- Hiệu năng: trong cấu hình A trên slide 9, Local tăng tốc còn Atomic chậm hơn Serial. Không khái quát cho mọi N, p, B hoặc máy. B còn cần xác nhận trước khi kết luận rộng hơn.

**Tự kiểm tra:** Có thể giải thích toàn bộ dự án trong ba ý này mà không kể tên file hoặc công cụ build không?

## Phần II. Năm slide dự phòng (học để vấn đáp)

### Slide 11 — Đồng bộ trong OpenMP

- `single` chọn một luồng bất kỳ trong đội thực hiện khối, không nhất thiết T0. Mặc định có điểm chờ ngầm cuối khối; `nowait` bỏ điểm chờ của cấu trúc tương ứng.
- Atomic dùng `single nowait` để ghi số luồng thực tế. Vòng đếm không đọc biến đó, còn hàm chỉ đọc sau vùng song song. `omp for ... nowait` bỏ điểm chờ cuối vòng. Cuối `parallel` vẫn chờ đội hoàn thành trước khi hàm sử dụng kết quả. [Mã Atomic](https://github.com/PKT-zZ/parallel_computing-histogram/blob/68786364ec67b647285df6b89b6e06e54723ce52/src/histogram_atomic.cpp).
- Local: `single` phải hoàn tất cấp phát và khởi tạo trước khi các luồng dùng hàng. Điểm chờ cuối vùng song song bảo đảm mọi hàng đã đếm xong trước khi Merge. Mã hiện giữ cả điểm chờ mặc định cuối `omp for` và điểm chờ cuối `parallel`. Nếu ngay sau vòng đếm là cuối vùng song song, điểm chờ cuối `parallel` đủ để bảo đảm bước gộp bên ngoài đọc các hàng đã hoàn tất. Mốc chờ sau `single` vẫn cần cho việc khởi tạo. [Mã Local](https://github.com/PKT-zZ/parallel_computing-histogram/blob/68786364ec67b647285df6b89b6e06e54723ce52/src/histogram_local.cpp).

**Tự kiểm tra:** `nowait` có bỏ atomic không? Bỏ điểm chờ sau `single` của Local có an toàn nếu không có đồng bộ khác không?

### Slide 12 — Bộ nhớ của Local và Padded

- Stride: khoảng cách giữa vị trí bắt đầu hai hàng, tính theo số bộ đếm. Hàng tid bắt đầu tại `base + tid × stride` (nếu base là con trỏ bộ đếm). Local chuẩn có stride=B.
- Cache line là đơn vị dữ liệu cache được quản lý theo khối. Hình xét giả định 64 byte, tương ứng 8 bộ đếm 8 byte.
- False sharing: hai luồng ghi hai ô nhớ khác nhau nhưng cùng cache line, có thể gây trao đổi/invalidations do nhất quán cache. Khác data race và khác tranh chấp đúng cùng bộ đếm. Không làm sai kết quả chỉ vì false sharing, nhưng có thể giảm hiệu năng.
- Hình chỉ vẽ ranh giới cuối T0/đầu T1. Dù hàng dài hơn 64 byte, hai phần sát ranh giới vẫn có thể chung một line nếu địa chỉ gốc lệch.
- Padded căn địa chỉ gốc theo 64 byte và làm tròn stride lên bội 8 bộ đếm. Với B=16,64,256, stride=B đã phù hợp. Không thêm ô đệm cuối hàng, nhưng vẫn cần căn gốc để bảo đảm tách ranh giới theo giả định 64 byte. Với B=17, stride làm tròn thành 24. Đây là ví dụ lý thuyết, không phải cấu hình thực nghiệm B.
- Cần đo đối chứng để đánh giá tác động đến thời gian. Padded không được bảo đảm luôn nhanh hơn Local.

**Tự kiểm tra:** Tại sao chỉ làm tròn stride mà không căn địa chỉ gốc chưa đủ? Local không cần Atomic, vậy tại sao vẫn có thể chậm vì false sharing?

### Slide 13 — Ca biên

- Đầu vào rỗng: B bộ đếm đều 0. Công thức vùng hàng bổ sung của Local nói ở slide 6 có điều kiện N>0.
- N không chia hết số luồng: OpenMP phân phối tất cả lượt lặp hợp lệ, mỗi lượt một lần. Không cần chia bằng tay rồi bỏ phần dư.
- Runtime có thể cấp ít luồng hơn yêu cầu, ví dụ giới hạn `OMP_THREAD_LIMIT`. Dùng số thực tế để ghi báo cáo và tính E.
- Kiểm thêm giá trị biên của miền byte và biên bin: ví dụ 0,15,16,255. So từng bin và tổng.

**Tự kiểm tra:** Nếu B=1 và N>0 thì kết quả là gì? Tất cả N phần tử vào một bin, ảnh hưởng gì đến Atomic?

### Slide 14 — Chạy thử với dữ liệu lệch

Pilot TV1: N=1.000.000, B=256, seed 42, Skewed, một warm-up, 5 lượt. P=2 cho hai bản song song. Đây là đợt chạy thử ở commit db25422, không phải kết quả A trên slide 9.

| Phương án | Median (ms) | IQR (ms) | S | E |
|---|---:|---:|---:|---:|
| Serial | 1,9709 | 0,2022 | 1 | — |
| Atomic | 8,5404 | 0,2059 | 0,2308 | 11,54% |
| Local | 0,7692 | 0,0340 | 2,5623 | 128,11% |

Local có S>p nên gọi là tăng tốc siêu tuyến tính so với baseline Serial đã chọn. Điều này có thể xảy ra do thay đổi thuật toán, cách tổ chức bộ nhớ, điều kiện chạy hoặc nhiều yếu tố khác. Phép đo chưa xác định nguyên nhân. Không nói CPU hoạt động vượt 100% công suất. Cả hai dòng `compare` trong log pilot đều có `match=1`, tức khớp từng bin với Serial. [Log pilot TV1](../TV1_Pilot_Histogram/pilot-a.log).

**Tự kiểm tra:** Tính S và E của Local từ số đo. Pilot có đủ để kết luận Local luôn tăng tốc siêu tuyến tính không?

### Slide 15 — Bài chung tích vô hướng

- Tích vô hướng của hai vector: S = tổng a[i]×b[i]. Mỗi lượt nhân độc lập, nhưng phép cộng cuối cùng cần kết hợp kết quả.
- OpenMP `reduction(+:sum)` cho các luồng giá trị tích lũy riêng (với phép cộng, giá trị khởi đầu riêng là 0), rồi kết hợp các tổng riêng theo ngữ nghĩa reduction. Không giả định runtime luôn dùng một cây giảm cụ thể hoặc thời gian O(log p).
- Liên hệ Local Histogram: đều giảm nhu cầu cập nhật một biến chung trong pha xử lý bằng cách tích lũy riêng. Dot Product chỉ có một tổng vô hướng, Histogram có B bộ đếm. Local Histogram trong dự án tự tổ chức vùng hàng và merge. Dot Product dùng reduction OpenMP.
- Mỗi tích byte tối đa là `255 × 255 = 65.025`. Mã nhân bằng `uint32_t` rồi cộng dồn vào `uint64_t`. Tổng toán học phải nằm trong miền của `uint64_t`. [Mã tích vô hướng](https://github.com/PKT-zZ/parallel_computing-histogram/blob/68786364ec67b647285df6b89b6e06e54723ce52/src/dot_product.cpp). Serial là mốc kiểm và thời gian. Số liệu thực nghiệm C không được cung cấp trong slide này. Không dùng số liệu A thay cho C.

**Tự kiểm tra:** Vì sao reduction phù hợp với phép cộng? Nếu nhiều luồng cùng cộng vào một biến sum bình thường thì vấn đề gì xuất hiện?

---

## Thứ tự ôn tập gợi ý

1. Nắm slide 2, tự tính Histogram khác ví dụ trên.
2. Học slide 3–4 để hiểu thiết kế PCAM và cách OpenMP hiện thực phân chia.
3. Tự vẽ lại slide 5–6, giải thích hai cách cập nhật và sự đánh đổi.
4. Học slide 7–9, tự tính chỉ số từ trung vị và phân biệt quan sát với giả thuyết.
5. Dùng slide 11–15 để học các câu hỏi sâu hơn. Cuối cùng mở PowerPoint, mỗi người thử trình bày toàn bộ bằng ý hiểu.

Ưu tiên slide 3–6 và khả năng tự đọc kết quả ở slide 9.
