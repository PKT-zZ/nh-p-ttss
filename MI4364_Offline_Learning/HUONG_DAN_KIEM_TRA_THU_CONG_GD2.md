# Kiểm tra thủ công MI4364 Giai đoạn 2 trên Windows

Mở [index.html](index.html) bằng Edge hoặc Chrome. Thanh địa chỉ phải bắt đầu bằng `file:///`. Dùng một hồ sơ trình duyệt quen thuộc để kiểm tra việc giữ tiến độ. Nếu đã có ghi chú cần bảo toàn, vào **Tiến độ học tập** và xuất JSON trước khi thử nhập lại.

## Race Condition và Atomic

1. Từ **Algorithm Lab**, mở **Mô phỏng Race Condition**. Chọn **Normal · Không đồng bộ** và **Hai luồng đọc trước khi ghi**.
2. Bấm **Tiến một bước** hai lần. Tại **Giá trị từng luồng**, cả hai luồng đã đọc 0. `count` vẫn là 0.
3. Bấm thêm bốn lần. Nhật ký kết thúc ở bước 6/6, `count = 1`. Nếu `count = 2` với lịch này hoặc nút bước vẫn tăng số đếm sau khi hoàn tất, đó là lỗi.
4. Chọn **Atomic**. `count` trở về 0. Bấm hai lần, lần lượt nhận 1 rồi 2. Nhật ký ghi mỗi cập nhật trong một bước. Nếu cần ba thao tác đọc, tính và ghi riêng cho mỗi Atomic, mô hình đang trình bày sai phạm vi của phép cập nhật.
5. Chọn lại **Normal**, tốc độ **Chậm**. Bấm **Chạy tự động**, **Tạm dừng**, chờ hai giây và bấm **Đặt lại**. Kết quả đúng là dừng ở bước cũ khi chờ và về bước 0/6 sau đặt lại.

## So sánh Serial, Atomic và Local + Merge

1. Mở phòng **So sánh Serial, Atomic và Local + Merge**. Trong ô **Dãy byte**, nhập `42, 129, 190, 255, 0, 30, 128`, chọn **Local + Merge**, B=4, T=2. Bấm **Áp dụng và đưa về đầu**.
2. Mở **Phần dữ liệu theo luồng**. Luồng 0 nhận chỉ số 0–3, luồng 1 nhận 4–6. Tiến bốn bước. Hàng `Local[0]` là `[1,0,2,1]`, `Local[1]` là `[2,0,1,0]`. Global còn `[0,0,0,0]` và pha hiện **Gộp**.
3. Bấm thêm hai bước. Global lần lượt là `[1,0,2,1]` rồi `[3,0,3,1]`. Kết quả đúng có **Khớp 4/4 bin** và tổng 7. Nếu Global đã tăng trước pha gộp hoặc cột bị cộng sai, bộ đếm hiển thị sẽ khác các dãy trên.
4. Đổi **Atomic**, giữ nguyên input/B/T, áp dụng rồi tiến một bước. Hai luồng cùng nhắm bin 0 vì byte 42 và 0 đều vào khoảng 0–63. Chạy đến cuối rồi đổi **Serial** và chạy lại. Hai bản cũng phải ra `[3,0,3,1]`.
5. Thử `255` với B=256, T=8 ở Atomic. Bin 255 đếm 1, luồng còn lại không có lượt. Xóa dãy và chọn B=1 thì kết quả đúng là 0. Thử nhập `256` trong **Dãy byte**. Biểu mẫu phải báo lỗi, kết quả hợp lệ trước đó vẫn giữ nguyên.
6. Bấm chạy rồi sửa ô dữ liệu. Chỉ sau khi **Áp dụng và đưa về đầu** cấu hình mới mới được chạy. Nếu trộn số đếm cũ vào cấu hình mới thì sẽ thấy số đếm hoặc tổng vượt dãy hiện tại.

## Phân chia dữ liệu cho luồng

1. Mở **Phân chia công việc cho luồng**. Nhập N=5 và T=8, dùng khối cân bằng. Kết quả phải hiện `5/5` chỉ số. Năm hàng đầu mỗi hàng có một chỉ số, ba hàng cuối rỗng.
2. Chọn N=10, T=2 và kiểu cấp chunk vòng tròn, kích thước 3. Luồng 0 nhận `[0,1,2,6,7,8]`, luồng 1 nhận `[3,4,5,9]`. Nếu một chỉ số lặp ở hai hàng hoặc chỉ có `9/10`, chia việc sai.

## Khám phá phân phối dữ liệu

1. Mở **Khám phá phân phối dữ liệu**. Chọn **Skewed · Lệch về 0**, nhập N=10, B=4, seed 2026. Bấm **Sinh dữ liệu**.
2. Kết quả ghi ép 9 số 0, bin 0 có ít nhất 9 lượt, tổng là 10. Bấm sinh lại với seed cũ, dãy byte xem trước phải giữ nguyên. **Đổi seed và sinh** đổi seed sang 2027.
3. Chọn **Toàn số 0**, bấm sinh. Kết quả là 10, 0, 0, 0. Chọn N=0 rồi sinh cho tổng 0. Nhập N=-1 và sinh. Website báo lỗi và giữ biểu đồ hợp lệ trước đó.
4. Nếu tổng khác N, Skewed ít hơn số ép, hoặc nhập số ngoài miền vẫn cập nhật biểu đồ, ca chưa đạt. Các cột biểu diễn số lượt cập nhật của mẫu.

## Code Explorer

1. Mở **Code Explorer**. Chọn tệp `src/histogram_atomic.cpp` và hàm `histogram_atomic`. Tiêu đề đoạn phải ghi dòng 8–37.
2. Mở chú thích về đồng bộ phép tăng. Dòng 33 có `#pragma omp atomic` và dòng 34 tăng `counts[bin]`. Các dòng thuộc chú thích phải được tô sáng.
3. Bấm **Toàn bộ tệp** để xem 39 dòng. Thử chọn `tests/test_histogram.cpp` và mục chia việc. Trang phải đổi phạm vi sang 70–81. Nếu chuyển hàm mà mã hoặc chú thích vẫn giữ của hàm cũ, ca chưa đạt.
4. Mở **Mốc nguồn và mã kiểm tra** để xem SHA-256. Nếu đang cập nhật website cùng mã C++, chạy `node MI4364_Offline_Learning/tools/check-source.cjs` trong workspace để kiểm bản sao hiện tại.

## Hồi quy tiến độ và giao diện

1. Từ ô tìm kiếm, lần lượt gõ `tinh toan song song` và `đồng bộ`. Chọn kết quả và kiểm bài mở đúng. Trong bài Atomic, lưu ghi chú bắt đầu bằng một dòng trống rồi gõ `Ôn <b>atomic</b>`. Đánh dấu **Cần ôn lại**, đổi theme rồi tải lại. Bạn phải thấy đầy đủ dòng trống đầu, văn bản nguyên dạng và trạng thái ôn.
2. Mở **Trắc nghiệm**, chọn bài Race Condition, mở **Gợi ý**, thử đáp án sai rồi đọc đủ giải thích. Mở thẻ và vấn đáp để tự đánh giá. Danh sách **Những kiến thức cần ôn lại** phải ghi các mục đã đánh dấu.
3. Vào **Tiến độ học tập**, bấm **Xuất JSON**. Mở lại tệp JSON vừa tải bằng **Chọn bản sao lưu**. Tiến độ giữ nguyên đến khi bấm **Thay thế tiến độ**. Thử một tệp `.json` chỉ chứa `{}`. Trang phải từ chối và dữ liệu cũ còn nguyên.
4. Dùng chế độ thiết bị trong DevTools hoặc thu hẹp cửa sổ. Thử 768, 390 và 320 px ở cả hai theme. Mở menu, chọn mô phỏng, cuộn khối code rồi quay về bài. Không nên xuất hiện thanh cuộn ngang cho cả trang. Bảng và khối mã dài có thể cuộn bên trong vùng riêng.
