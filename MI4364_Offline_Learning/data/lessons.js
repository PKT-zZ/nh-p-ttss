"use strict";

window.MI_LESSONS = [
  {
    id: "overview",
    number: 1,
    title: "Bức tranh toàn cảnh MI4364",
    description: "Theo dấu một mảng byte từ bộ sinh dữ liệu đến kết quả kiểm thử, rồi xác định phần việc và bằng chứng của từng thành viên.",
    minutes: 15,
    tv1: true,
    goals: [
      "Phân biệt bài chung tích vô hướng và Chủ đề 4 về Histogram.",
      "Nêu được đầu vào, đầu ra, các mô-đun và trạng thái hiện tại.",
      "Trình bày phần TV1 theo chuỗi quyết định thiết kế, kiểm thử và đo."
    ],
    prerequisites: ["Đọc được mảng, vòng lặp và hàm C/C++ cơ bản."],
    sections: [
      {
        id: "scope",
        title: "Hai bài toán trong cùng đồ án",
        html: `<p>Giả sử ta có năm giá trị độ sáng <code>[12, 75, 130, 207, 255]</code>. Thay vì ghi lại từng giá trị nằm ở vị trí nào, ta muốn biết bao nhiêu giá trị thuộc từng khoảng độ sáng. Ta chia miền 0–255 thành bốn khoảng và đặt một bộ đếm, gọi là <strong>bin</strong>, cho mỗi khoảng.</p>
        <div class="table-wrap"><table><thead><tr><th scope="col">Bin</th><th scope="col">Khoảng</th><th scope="col">Giá trị thuộc khoảng</th><th scope="col">Số đếm</th></tr></thead><tbody>
          <tr><th scope="row">0</th><td>0–63</td><td>12</td><td>1</td></tr>
          <tr><th scope="row">1</th><td>64–127</td><td>75</td><td>1</td></tr>
          <tr><th scope="row">2</th><td>128–191</td><td>130</td><td>1</td></tr>
          <tr><th scope="row">3</th><td>192–255</td><td>207, 255</td><td>2</td></tr>
        </tbody></table></div>
        <p>Bắt đầu với bốn số 0, ta tăng một bộ đếm khi đọc mỗi giá trị. Chẳng hạn, 207 và 255 cùng thuộc khoảng cuối nên cả hai đều làm tăng bin 3. Mảng <code>[1, 1, 1, 2]</code> là <strong>Histogram</strong> của dãy theo cách chia này. Đổi thứ tự các giá trị vẫn giữ nguyên bốn số đếm. Trong mã của nhóm, <var>N</var> là độ dài mảng và <var>B</var> là số bin cần trả.</p>
        <p>Bài chung <strong>tích vô hướng</strong> lại ghép các phần tử ở cùng vị trí. Với <code>[2, 3, 1]</code> và <code>[4, 1, 6]</code>, ta tính <code>2×4 + 3×1 + 1×6 = 17</code>. Thử đổi chỗ hai phần tử của một vector, các cặp nhân sẽ đổi theo. Khác với Histogram, vị trí trong từng vector ảnh hưởng trực tiếp đến cách tính. Xem <a href="#/lesson/openmp/dot-product">ví dụ C++ và reduction</a> để hiểu cách chia các phép nhân cho nhiều luồng.</p>
        <div class="callout"><strong>Căn cứ của phạm vi</strong><p>Đề chính thức tại mục I.A1 giao tích vô hướng cho mọi nhóm. Chủ đề 4 yêu cầu Histogram với số bin thay đổi, so sánh Atomic và Local + Merge, khảo sát dữ liệu đều và lệch. Báo cáo kiểm toán ngày 21/11 đã đính chính mô tả “bổ sung” trong <code>CONTEXT.md</code>.</p></div>`
      },
      {
        id: "flow",
        title: "Đường đi của dữ liệu và mã nguồn",
        html: `<div class="flow" role="img" aria-label="Bộ sinh hoặc mẫu tính tay đưa byte vào Serial và Atomic, hai kết quả được kiểm theo từng bin">
          <span>Bộ sinh hoặc mẫu tính tay</span><span aria-hidden="true">→</span><span>Mảng byte và số bin</span><span aria-hidden="true">→</span><span>Serial hoặc Atomic</span><span aria-hidden="true">→</span><span>Bộ đếm và phép đối chiếu</span>
        </div>
        <div class="table-wrap"><table><thead><tr><th scope="col">Tệp</th><th scope="col">Vai trò</th></tr></thead><tbody>
        <tr><td><code>include/histogram.hpp</code></td><td>Định nghĩa <code>Counts</code>, <code>Distribution</code> và giao diện ba hàm công khai trong namespace <code>mi4364</code>.</td></tr>
        <tr><td><code>src/generate_data.cpp</code></td><td>Sinh byte <code>Uniform</code> hoặc <code>Skewed</code> theo seed. Mẫu tính tay có thể đi thẳng vào hàm đếm.</td></tr>
        <tr><td><code>src/histogram_serial.cpp</code>, <code>src/histogram_atomic.cpp</code></td><td>Cùng hợp đồng đếm nhưng khác cách thực thi. Cả hai trả <code>Counts</code> có đúng <var>B</var> phần tử.</td></tr>
        <tr><td><code>CMakeLists.txt</code>, <code>tests/test_histogram.cpp</code></td><td>CMake tạo thư viện <code>histogram</code> và executable <code>test_histogram</code>. CTest gọi executable để chạy các ca kiểm tính đúng.</td></tr>
        </tbody></table></div>
        <p>Khi cả hai bản trả một kết quả đáng ngờ, hãy thử bỏ qua bộ sinh và đưa thẳng vào một dãy ngắn có đáp án tính tay. Nếu cả Serial và Atomic đều xếp sai giá trị 255, ta kiểm công thức mà hai bản cùng dùng. Nếu chỉ Atomic sai, hãy xem nơi chia lượt lặp và điểm hai luồng có thể tăng cùng bộ đếm. Đi lần lượt theo sơ đồ giúp thu hẹp vị trí lỗi trước khi đọc sâu vào mã.</p>`
      },
      {
        id: "roles",
        title: "Vai trò thành viên và giới hạn bằng chứng",
        html: `<div class="table-wrap"><table><thead><tr><th scope="col">Vai trò</th><th scope="col">Theo kế hoạch nhóm và kế hoạch cá nhân</th><th scope="col">Có bằng chứng trong bản mã cục bộ</th></tr></thead><tbody>
        <tr><th scope="row">TV1</th><td>Thống nhất cách gọi hàm và cách chia bin, triển khai Serial và Atomic, sinh dữ liệu, viết ca kiểm thử, giải thích thiết kế PCAM và đo nhóm A theo kích thước mảng.</td><td>Có phần triển khai và kiểm thử nền tảng cùng bản thảo PCAM. Bản khảo sát chưa có số đo nhóm A.</td></tr>
        <tr><th scope="row">TV2</th><td>Đếm bằng các mảng riêng rồi gộp (Local + Merge), tích hợp với hai bản của TV1 và khảo sát tác động của số bin trong nhóm B.</td><td>Phân công đã có trong kế hoạch. Danh sách tệp được CMake biên dịch hiện có phần Histogram của TV1.</td></tr>
        <tr><th scope="row">TV3</th><td>Viết hai bản tích vô hướng, xây công cụ đo dùng chung và chạy nhóm C.</td><td>Kế hoạch mô tả cả hai đầu việc. Bản khảo sát chưa có mã tích vô hướng hoặc công cụ đo tích hợp.</td></tr>
        </tbody></table></div>
        <p><strong>Đọc đúng kết quả kiểm thử.</strong> Báo cáo ngày 21/11/2026 ghi bản Release biên dịch với GCC 16.2.0 và OpenMP C++ 5.2. CTest báo 1/1 vì đăng ký một ca tên <code>histogram_correctness</code>. Ca này gọi chương trình <code>test_histogram</code>, trong đó chạy nhiều phép kiểm nhỏ. Kết quả xác nhận những phép kiểm đó đã đạt. Để nói hai cách chạy nhanh chậm thế nào, nhóm sẽ cần một phép đo hiệu năng (benchmark) với dữ liệu và cấu hình được ghi lại.</p>`
      },
      {
        id: "defense-path",
        title: "Mở đầu buổi bảo vệ trong một phút",
        html: `<p>Chọn một dãy ngắn mà bạn có thể viết ngay lên bảng. Bắt đầu bằng việc đọc bộ đếm đầu ra. Sau đó chỉ rõ nếu hai byte thuộc cùng một bin thì hai luồng có thể ghi vào cùng chỗ, rồi mới gọi tên Atomic. Người nghe có thể theo được lý do thiết kế ngay cả khi chưa nhìn thấy đoạn mã.</p>
        <blockquote>“Phần em phụ trách là đếm Histogram, tức là nhận một mảng byte và trả số phần tử trong từng khoảng. Em làm bản tuần tự trước để có kết quả dễ kiểm. Khi chia mảng cho nhiều luồng, hai luồng vẫn có thể tăng cùng một bộ đếm, nên em bảo vệ phép tăng bằng Atomic. Em kiểm những trường hợp tính tay được trước, rồi cho hai bản chạy trên cùng dữ liệu và so từng bin.”</blockquote>
        <p>Nếu được hỏi tiến độ nhóm, hãy gắn mỗi câu trả lời với một bằng chứng cụ thể. Bạn có thể mở hàm đã viết, chỉ ca kiểm thử đang chạy và giải thích dữ liệu cần thu để trả lời câu hỏi về tốc độ.</p>`
      }
    ],
    summary: [
      "Đề có bài chung tích vô hướng và Chủ đề 4 về Histogram.",
      "TV1 có hai bản đếm, bộ sinh dữ liệu, giao diện hàm, chương trình kiểm thử và bản thảo thiết kế PCAM.",
      "Tiến độ có mã, kết quả kiểm đúng và bằng chứng hiệu năng là ba thông tin riêng."
    ],
    check: {
      question: "Báo cáo ghi CTest đạt 1/1. Có thể suy ra bản Local + Merge và công cụ đo đã chạy được không?",
      answer: "Ca histogram_correctness gọi chương trình test_histogram. Khi mở main của chương trình này, ta thấy các phép kiểm Serial, Atomic và bộ sinh. Kết luận về Local + Merge hay công cụ đo cần một đường chạy thực sự gọi tới chúng."
    },
    defense: {
      question: "Em phụ trách gì và phần đó nối với hai thành viên còn lại thế nào?",
      answer: "Em làm hai bản Histogram đầu tiên và viết kiểm thử để đối chiếu chúng. Khi bạn TV2 thêm Local + Merge, cả ba bản cần trả cùng số đếm cho từng bin. Phần đo của bạn TV3 sẽ dùng cùng mảng đầu vào, để khi thời gian khác nhau thì mình có thể so các cách đếm trên cùng một bài toán. Theo kế hoạch, em chạy nhóm A để xem ảnh hưởng của kích thước mảng."
    },
    sources: [
      { path: "../BTL_MI4364_Histogram/docs/BAO_CAO_KIEM_TRA_TONG_THE.md", label: "Báo cáo kiểm toán và đối chiếu đề gốc I.A1" },
      { path: "../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx", label: "Kế hoạch nhóm và phân công TV1–TV3" },
      { path: "../BTL_MI4364_Ke_hoach_thanh_vien_1_Histogram.md", label: "Kế hoạch cá nhân TV1" },
      { path: "../BTL_MI4364_Histogram/include/histogram.hpp", label: "Giao diện công khai của Histogram" },
      { path: "../BTL_MI4364_Histogram/CMakeLists.txt", label: "Target build và đăng ký CTest" }
    ]
  },
  {
    id: "parallel",
    number: 2,
    title: "Tư duy tính toán song song",
    description: "Dùng một vòng lặp quen thuộc để hiểu chia việc, vùng nhớ chung, đồng bộ và lý do nhiều luồng đôi khi chạy chậm.",
    minutes: 19,
    tv1: false,
    goals: [
      "Phân biệt process, thread, concurrency và parallelism bằng ví dụ.",
      "Phân tích phần công việc độc lập và phần dùng chung trong Histogram.",
      "Giải thích ảnh hưởng của cân bằng tải, overhead và giới hạn phần cứng."
    ],
    prerequisites: ["Hiểu cách vòng lặp duyệt qua chỉ số của một mảng."],
    sections: [
      {
        id: "time-and-workers",
        title: "Từ một dòng thực thi đến nhiều dòng",
        html: `<p>Nếu một người xử lý khối A xong rồi mới bắt đầu khối B, hai khối được làm <strong>tuần tự</strong>. Trên một lõi CPU, hệ điều hành có thể cho hai luồng thay phiên nhau. Ở lát thời gian đầu, A tiến triển, ở lát tiếp theo, đến lượt B. Hai việc cùng tiến triển trong một khoảng thời gian theo cách gọi <strong>concurrency</strong>. Khi có hai lõi thực thi A và B đúng cùng lúc, ta có <strong>parallelism</strong>, tức tính toán song song.</p>
        <div class="table-wrap"><table><caption>Ví dụ minh họa với hai công việc A và B</caption><thead><tr><th scope="col">Trường hợp</th><th scope="col">Lát 1</th><th scope="col">Lát 2</th><th scope="col">Lát 3</th><th scope="col">Lát 4</th></tr></thead><tbody>
          <tr><th scope="row">Một luồng, làm tuần tự</th><td>A</td><td>A</td><td>B</td><td>B</td></tr>
          <tr><th scope="row">Một lõi, hai luồng xen kẽ</th><td>A</td><td>B</td><td>A</td><td>B</td></tr>
          <tr><th scope="row">Hai lõi, công việc độc lập</th><td>A và B</td><td>A và B</td><td>Rảnh</td><td>Rảnh</td></tr>
        </tbody></table></div>
        <p>Khi chương trình chạy, hệ điều hành quản lý một <strong>process</strong> (tiến trình) với không gian địa chỉ riêng. Một <strong>thread</strong> (luồng) là một dòng thực thi trong tiến trình ấy. Mỗi luồng có thể đang ở một dòng lệnh khác nhau, giữ trạng thái riêng như thanh ghi và ngăn xếp. Chúng vẫn có thể dùng chung một mảng ở vùng nhớ của tiến trình. Vì vậy, hai luồng có thể đọc cùng mảng byte mà không cần tạo hai bản sao, đồng thời cũng có thể cùng ghi vào một bộ đếm của mảng kết quả.</p>
        <p>Một lõi vật lý có các tài nguyên để thực hiện lệnh. Trên một số CPU, SMT cho phép hệ điều hành nhìn thấy nhiều bộ xử lý logic trên cùng lõi, nhưng chúng vẫn chia sẻ một số tài nguyên. Yêu cầu nhiều luồng phần mềm hơn vì thế chỉ tạo cơ hội làm thêm việc song song. Máy và khối lượng việc quyết định cơ hội đó có mang lại lợi ích hay không.</p>`
      },
      {
        id: "memory-and-parallel-types",
        title: "Mô hình bộ nhớ và cách chia việc",
        html: `<p>Hãy hình dung một máy chạy bản Atomic. Cả hai luồng đều có thể tham chiếu cùng địa chỉ <code>counts[0]</code>, nên mỗi lần cập nhật vào đó đều góp vào một kết quả chung. Đây là mô hình <strong>shared memory</strong> (bộ nhớ dùng chung) mà dự án dùng với OpenMP. Nếu mỗi phần dữ liệu nằm trên một máy có vùng nhớ riêng, máy thứ hai không thể tăng trực tiếp bộ đếm của máy thứ nhất. Mỗi bên có thể đếm riêng rồi gửi kết quả để gộp. Đó là ví dụ về <strong>distributed memory</strong> (bộ nhớ phân tán).</p>
        <p>Còn một câu hỏi khác là ta chia theo <em>dữ liệu</em> hay theo <em>công việc</em>. Nếu hai luồng cùng tìm bin và tăng bộ đếm, nhưng mỗi luồng xử lý một phần mảng, đó là <strong>data parallelism</strong> (song song theo dữ liệu), cũng là cách Histogram của nhóm làm việc. Nếu một công việc đọc khối tiếp theo trong khi công việc khác xử lý khối trước, ta đang tổ chức hai loại việc khác nhau theo <strong>task parallelism</strong> (song song theo tác vụ). Ví dụ thứ hai giúp phân biệt cách chia, còn thư viện Histogram đang khảo sát nhận sẵn cả mảng để đếm.</p>`
      },
      {
        id: "partition",
        title: "Độc lập ở đầu vào, gặp nhau ở đầu ra",
        html: `<p>Hãy chia 10 chỉ số cho ba luồng theo mô hình khối tĩnh minh họa. Lấy thương <code>10 / 3 = 3</code> và dư <code>1</code>. Cho luồng đầu thêm một lượt. Ba khoảng là <code>[0, 4)</code>, <code>[4, 7)</code>, <code>[7, 10)</code>. Mỗi chỉ số có đúng một chủ sở hữu. OpenMP quản lý việc cấp lượt lặp trong mã thật. Cách chia này dùng để tính tay.</p>
        <div class="flow" role="img" aria-label="Ba khối chỉ số có thể cùng dẫn tới bin 0">
          <span>Luồng 0 đọc chỉ số 0–3</span><span aria-hidden="true">+</span><span>Luồng 1 đọc 4–6</span><span aria-hidden="true">+</span><span>Luồng 2 đọc 7–9</span><span aria-hidden="true">→</span><span>Có thể cùng tăng H[0]</span>
        </div>
        <p>Chia 4–3–3 lượt giúp các luồng có số phần tử gần bằng nhau. Giả sử cả ba phần mảng đều chứa số 0. Mỗi luồng vẫn đọc đúng phần được giao, nhưng khi tăng <code>H[0]</code> thì các luồng liên tục tranh quyền cập nhật cùng một địa chỉ. Vì vậy, cân bằng số lượt mới cho ta biết mỗi luồng nhận bao nhiêu việc. Thời gian còn tùy một lượt phải chờ bao lâu.</p>
        <p>Có hai lúc cần phối hợp. Trong vòng quét, <strong>Atomic</strong> giữ cho hai phép tăng trên cùng bộ đếm đều có hiệu lực. Cuối vòng quét, một <strong>barrier</strong>, tức điểm chờ chung, giữ các luồng ở đó cho đến khi tất cả đã xong. Nếu một phép tăng đã bị ghi đè giữa vòng, chờ ở cuối không thể tạo lại lượt đếm đã mất. Thử đổi số luồng ở <a href="#/threads">phòng chia việc</a> để tự kiểm xem có chỉ số nào bị bỏ sót.</p>`
      },
      {
        id: "overhead",
        title: "Vì sao có thể tăng luồng mà thời gian tăng?",
        html: `<p>Đếm năm byte bằng một vòng lặp chỉ cần vài thao tác. Khi chia năm lượt đó cho nhiều luồng, chương trình phải tổ chức nhóm, giao lượt và chờ nhóm hoàn tất. Bản Atomic còn thực hiện một cập nhật có đồng bộ cho mỗi lượt. Phần việc phát sinh khi tổ chức cách chạy được gọi là <strong>overhead</strong>. Với dãy ngắn, overhead có thể dài hơn thời gian mà ta tiết kiệm được nhờ chia việc.</p>
        <p><strong>Ví dụ tính tay.</strong> Giả sử một việc cần 10 ms tuần tự. Hai luồng chia đều phần hữu ích còn 5 ms trên đường thực thi dài nhất. Nếu chi phí phát sinh là 7 ms, tổng là 12 ms và speedup là <code>10/12 ≈ 0,83</code>. Các con số này là giả định để hiểu chi phí, chưa có liên hệ với benchmark của nhóm.</p>
        <p>Với dãy lớn, ta còn phải xét tốc độ bộ nhớ cấp dữ liệu và số lần các luồng tranh một bin. Đây là những cơ chế có thể làm mất lợi ích song song. Muốn biết cơ chế nào đáng kể trên máy của nhóm, cần <a href="#/lesson/distributions/benchmark">đặt phép đo có kiểm soát</a> và ghi số luồng OpenMP thật sự tạo trong vùng cần đo.</p>`
      }
    ],
    summary: [
      "Các luồng cùng process có thể chia sẻ dữ liệu, vì vậy việc chỉ rõ quyền đọc và ghi là bắt buộc.",
      "Chia đều lượt lặp và tránh tranh chấp ở đầu ra là hai bài toán khác nhau.",
      "Thời gian song song gồm phần làm việc, overhead đồng bộ và giới hạn tài nguyên."
    ],
    check: {
      question: "Chạy 16 byte toàn 0 với bốn luồng. Vì sao mỗi luồng được chia bốn byte mà vẫn có thể chậm?",
      answer: "Bốn luồng đọc các phần khác nhau nhưng đều tăng một địa chỉ H[0]. Các cập nhật đồng thời ở đó cạnh tranh nhau. Với 16 byte, chi phí vùng song song cũng có thể lớn so với một vòng lặp đơn giản."
    },
    defense: {
      question: "Em đã song song hóa phần nào và phần nào vẫn là điểm chung?",
      answer: "Em chia các vị trí của mảng cho nhiều luồng. Mỗi luồng đọc các giá trị được giao rồi tự tính bin, nên các bước đó có thể làm song song. Chỗ cần phối hợp là mảng đếm. Hai giá trị ở hai vị trí khác nhau vẫn có thể vào cùng một bin, nên em dùng Atomic khi tăng bộ đếm rồi đợi các lượt hoàn tất trước khi trả kết quả."
    },
    sources: [
      { path: "../BTL_MI4364_Histogram/src/histogram_atomic.cpp", label: "Vòng lặp và điểm cập nhật dùng chung" },
      { path: "../BTL_MI4364_Histogram/docs/pcam_histogram.md", label: "Chia việc và ánh xạ luồng trong bản thảo PCAM" }
    ]
  },
  {
    id: "openmp",
    number: 3,
    title: "Đọc OpenMP trong mã dự án",
    description: "Đọc từng phần của chỉ thị OpenMP và biết khi nào các luồng cần chia lượt, chờ nhau hoặc phối hợp cập nhật.",
    minutes: 22,
    tv1: true,
    goals: [
      "Đọc được parallel, parallel for, schedule(static) và num_threads.",
      "Chỉ rõ biến nào dùng chung và biến nào thuộc riêng mỗi luồng.",
      "So sánh phạm vi bảo vệ của atomic, critical và reduction."
    ],
    prerequisites: ["Vòng lặp chỉ số C/C++.", "Khái niệm dữ liệu dùng chung trong chương 2."],
    sections: [
      {
        id: "directives",
        title: "Tạo nhóm luồng và chia lượt lặp",
        html: `<p>Ta muốn bốn luồng xử lý tám byte, mỗi byte đúng một lần. Chỉ yêu cầu bốn luồng chạy cùng một khối mã sẽ chưa giải quyết được việc chia tám lượt. Nếu khối chứa một vòng <code>for</code> thường, cả bốn luồng có thể chạy đủ tám lượt và một byte bị đếm bốn lần.</p>
        <p><strong>OpenMP</strong> cho phép ghi rõ cách tổ chức các luồng và chia việc bằng chỉ thị <code>#pragma omp</code> trong C/C++. <code>parallel</code> yêu cầu một nhóm luồng cùng thực thi khối. <code>for</code> bảo nhóm đó chia các lượt của một vòng lặp. Mã dùng dạng kết hợp <code>parallel for</code> để mở vùng và chia lượt bằng một chỉ thị. Trình biên dịch được bật hỗ trợ OpenMP chuyển chỉ thị thành lệnh gọi thư viện thực thi của OpenMP.</p>
        <p class="evidence"><strong>Trích mã dự án.</strong> <code>src/histogram_atomic.cpp</code>, hàm <code>histogram_atomic</code>, dòng 27–35. Đọc vòng sau như ba thao tác gồm lấy chỉ số được cấp, xác định bin và tăng đúng một bộ đếm.</p>
        <pre><code>#pragma omp parallel for schedule(static) num_threads(requested_threads)
    for (std::int64_t i = 0; i &lt; n; ++i) {
        const std::size_t bin =
            (static_cast&lt;std::size_t&gt;(data[static_cast&lt;std::size_t&gt;(i)]) * bins) /
            256;
        // Nhiều giá trị có thể rơi vào cùng bin: atomic tránh mất lần tăng.
#pragma omp atomic
        counts[bin] += 1;
    }</code></pre>
        <p><code>schedule(static)</code> chọn cách chia tĩnh. Ở đây mỗi lượt đều đọc một byte và dùng cùng công thức, nên chia sẵn gần đều là một lựa chọn dễ kiểm tra và không phải cấp thêm việc liên tục trong lúc chạy. Khi bỏ kích thước khối, OpenMP giao tối đa một khối gần đều cho mỗi luồng. Ranh giới chính xác có thể khác giữa các triển khai. Trong <a href="#/threads">phòng chia việc</a>, chọn chia khối vòng tròn với kích thước 2 để hình dung <code>schedule(static, 2)</code>. <code>schedule(dynamic)</code> lại cho luồng lấy khối mới khi rảnh, có thể hữu ích nếu thời gian các lượt rất khác nhau và đáng để trả thêm chi phí cấp việc.</p>`
      },
      {
        id: "sharing",
        title: "Biến dùng chung, biến riêng và thời điểm đọc kết quả",
        html: `<div class="table-wrap"><table><thead><tr><th scope="col">Biến</th><th scope="col">Trong vòng lặp</th><th scope="col">Hệ quả</th></tr></thead><tbody>
        <tr><td><code>data</code>, <code>bins</code>, <code>n</code></td><td>Dùng chung, chỉ đọc</td><td>Các lượt đọc byte và thông số đã khởi tạo.</td></tr>
        <tr><td><code>i</code></td><td>Chỉ số vòng lặp riêng theo luồng</td><td>Mỗi lượt có chỉ số do OpenMP phân phát.</td></tr>
        <tr><td><code>bin</code></td><td>Khai báo trong thân vòng lặp</td><td>Mỗi lượt có chỉ số bin tính riêng.</td></tr>
        <tr><td><code>counts</code></td><td>Mảng đếm dùng chung</td><td>Các luồng đọc cấu trúc vector ổn định và tăng phần tử, dùng Atomic cho địa chỉ đích.</td></tr>
        </tbody></table></div>
        <p>Cách dễ nhất để đọc bảng là theo từng địa chỉ. Hai luồng có hai biến <code>bin</code> riêng, nhưng nếu cả hai biến đều bằng 0 thì phép tăng ở hai luồng vẫn nhắm vào đúng một ô <code>counts[0]</code>. Trái lại, <code>data</code> dùng chung mà có thể đọc đồng thời vì hàm không thay đổi mảng trong lúc đếm và bên gọi cần giữ mảng ổn định.</p>
        <p><code>num_threads(requested_threads)</code> gửi số luồng mong muốn cho OpenMP. Chẳng hạn, ta yêu cầu tám luồng nhưng thiết lập thực thi có thể giới hạn nhóm ở bốn. Để biết nhóm vừa được tạo có mấy luồng, đọc <code>omp_get_num_threads()</code> bên trong vùng đó. Khi gọi bên ngoài vùng song song thông thường, hàm trả 1. <code>omp_get_thread_num()</code> cho biết luồng đang gọi mang số mấy trong nhóm, bắt đầu từ 0. Bản Atomic hiện tại nhận số yêu cầu và chưa gọi hai hàm này.</p>
        <p>Hàm chỉ đến <code>return counts</code> sau khi toàn bộ vùng song song đã kết thúc. Nhờ vậy, bên gọi nhận mảng đã đếm xong. Đồng bộ ở cuối và bảo vệ phép tăng trong vòng đảm nhiệm hai việc khác nhau.</p>`
      },
      {
        id: "synchronization",
        title: "Chọn atomic, critical hay reduction",
        html: `<dl>
          <dt><strong>Atomic update</strong></dt><dd>Nếu hai luồng cùng tăng <code>counts[0]</code>, ta cần giữ hiệu lực của hai phép tăng. OpenMP cho phép gắn Atomic vào đúng phép cập nhật ở một địa chỉ. Các luồng vẫn đọc byte và tính bin độc lập.</dd>
          <dt><strong>Critical</strong></dt><dd>Nếu phải đọc rồi sửa nhiều biến cùng nhau, ta có thể đặt các lệnh vào một khối mà tại một thời điểm chỉ một luồng được vào. Với một khối Critical chung cho Histogram, cả hai luồng đều phải chờ vào chính khối đó dù đang tăng hai bin khác nhau.</dd>
          <dt><strong>Barrier</strong></dt><dd>Khi gộp kết quả cục bộ, hãy đợi mọi luồng đếm xong rồi mới đọc các hàng. Barrier tạo điểm chờ này. Nó không can thiệp vào các phép tăng đã chạy trước khi tới điểm chờ.</dd>
          <dt><strong>Reduction</strong></dt><dd>Nếu mỗi luồng đang cộng nhiều số vào một tổng, hãy cho mỗi luồng một tổng riêng rồi cộng các tổng với nhau. <code>reduction(+:sum)</code> mô tả thao tác đó cho OpenMP. Xem bài tích vô hướng ngay bên dưới để theo dõi các tổng riêng.</dd>
        </dl>
        <p><strong>Lỗi hay gặp.</strong> Khai báo chỉ số bin riêng không tự giải quyết race. Hai biến <code>bin</code> riêng vẫn có thể cùng chứa giá trị 0 và trỏ tới cùng địa chỉ <code>counts[0]</code>.</p>`
      },
      {
        id: "dot-product",
        title: "Tích vô hướng và lý do dùng reduction",
        html: `<p>Cho hai vector <code>[2, 3, 1]</code> và <code>[4, 1, 6]</code>. Ta ghép các phần tử cùng vị trí rồi nhân, được <code>8</code>, <code>3</code> và <code>6</code>. Cộng lại được <strong>17</strong>. Đây là tích vô hướng (Dot Product), bài chung của nhóm. Muốn tính tích ở vị trí 2, ta chỉ cần hai phần tử ở vị trí 2. Nhờ vậy, có thể giao hai cặp đầu cho luồng 0 và cặp cuối cho luồng 1.</p>
        <p>Điểm hai luồng cần phối hợp là phép cộng. Luồng 0 tính được 11 và luồng 1 tính được 6. Nếu cả hai cùng đọc một biến <code>sum = 0</code> rồi lần lượt ghi 11, 6, lần ghi sau sẽ đè lên kết quả trước trong mô hình đọc–tính–ghi. C++ thực tế có data race nếu các truy cập xung đột này thiếu đồng bộ. Tốt hơn là để mỗi luồng cộng vào tổng riêng của mình. Cuối vòng lặp, OpenMP kết hợp các tổng riêng và cho kết quả 17. Đây là cơ chế <strong>reduction</strong>.</p>
        <p class="evidence"><strong>Ví dụ giảng dạy C++17/OpenMP.</strong> Kế hoạch giao bài chung cho TV3. Bản mã khảo sát chưa có mã Dot Product đã tích hợp. Hai hàm dưới minh họa cùng một quy ước đầu vào và đầu ra.</p>
        <details><summary>Kiểu Bytes và hàm kiểm tra đầu vào dùng chung</summary><p><code>Bytes</code> là một vector byte. Cả hai hàm đều kiểm tra số phần tử bằng nhau và giới hạn kích thước trước khi bắt đầu. Nếu muốn biên dịch ví dụ, hãy đặt ba đoạn mã theo thứ tự xuất hiện.</p>
        <pre><code>#include &lt;cstddef&gt;
#include &lt;cstdint&gt;
#include &lt;limits&gt;
#include &lt;stdexcept&gt;
#include &lt;vector&gt;

using Bytes = std::vector&lt;std::uint8_t&gt;;

void check_dot_input(const Bytes&amp; a, const Bytes&amp; b) {
    if (a.size() != b.size()) {
        throw std::invalid_argument("vectors must have equal length");
    }
    constexpr auto max_terms = std::numeric_limits&lt;std::uint64_t&gt;::max()
                               / (255u * 255u);
    if (a.size() &gt; max_terms) {
        throw std::length_error("dot product might exceed uint64_t");
    }
}

</code></pre></details>
        <p><strong>Bản tuần tự.</strong> Sau mỗi lượt, <code>sum</code> chứa tổng các tích đã tính. Với dãy trên, bạn có thể dừng ở từng lượt và đọc được 8, rồi 11, rồi 17.</p>
        <pre><code>std::uint64_t dot_serial_demo(const Bytes&amp; a, const Bytes&amp; b) {
    check_dot_input(a, b);
    std::uint64_t sum = 0;
    for (std::size_t i = 0; i &lt; a.size(); ++i) {
        sum += static_cast&lt;std::uint64_t&gt;(a[i]) * b[i];
    }
    return sum;
}

</code></pre>
        <p><strong>Bản song song.</strong> Phép nhân ở từng vị trí vẫn giữ nguyên. Hãy nhìn vào <code>reduction(+:sum)</code> và theo dõi lúc hai tổng riêng 11 và 6 trở thành kết quả chung.</p>
        <pre><code>std::uint64_t dot_reduction_demo(const Bytes&amp; a, const Bytes&amp; b) {
    check_dot_input(a, b);
    std::uint64_t sum = 0;
    const auto n = static_cast&lt;std::int64_t&gt;(a.size());
#pragma omp parallel for schedule(static) reduction(+:sum)
    for (std::int64_t i = 0; i &lt; n; ++i) {
        const auto index = static_cast&lt;std::size_t&gt;(i);
        sum += static_cast&lt;std::uint64_t&gt;(a[index]) * b[index];
    }
    return sum;
}</code></pre>
        <p>Dấu <code>+</code> chỉ cách gộp, còn <code>sum</code> là biến cần gộp. Mỗi bản riêng bắt đầu bằng 0, phần tử trung hòa của phép cộng. Khi các lượt xong, tổng ban đầu và các tổng riêng được cộng lại. Hai vector rỗng cho 0. Hai vector khác độ dài bị từ chối vì thiếu phần tử để ghép cặp. Điều kiện cỡ dữ liệu dùng tích lớn nhất của một cặp byte, <code>255 × 255 = 65.025</code>, để tổng luôn nằm trong kiểu trả về.</p>
        <p>Ý tưởng này giống <a href="#/lesson/local">Local + Merge</a> ở chỗ mỗi luồng giữ kết quả riêng rồi mới gộp. Với bài tích vô hướng, mỗi kết quả riêng chỉ là một số và chỉ thị cho OpenMP biết cách cộng. Trong ví dụ Histogram cục bộ, mỗi luồng giữ cả một hàng đếm và chương trình tự cộng theo từng bin. Thử tính trước kết quả của <code>[255, 2]</code> và <code>[255, 7]</code>, rồi giải thích luồng nào sẽ cộng phần nào nếu có hai luồng. Tổng cần là <code>65.025 + 14 = 65.039</code>.</p>`
      },
      {
        id: "build",
        title: "Biên dịch và kiểm thử OpenMP",
        html: `<p>Đến bước biên dịch, trình biên dịch cần biết phải xử lý các chỉ thị OpenMP và liên kết với thư viện thực thi tương ứng. Trong <code>CMakeLists.txt</code>, dòng 4–6 chọn chuẩn C++17, dòng 9 yêu cầu tìm OpenMP và dòng 18 gắn <code>OpenMP::OpenMP_CXX</code> vào thư viện <code>histogram</code>. CMake từ đó chọn cờ và thư viện phù hợp với bộ công cụ.</p>
        <p>Chạy các lệnh sau từ thư mục dự án với bộ công cụ C++17 và OpenMP. Quy trình dưới dùng được với CMake 3.16, phiên bản tối thiểu ghi trong dự án.</p>
        <pre><code>cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release
cd build
ctest -C Release --output-on-failure
cd ..</code></pre>
        <p>Từ CMake 3.20, có thể đứng ở thư mục dự án và chạy <code>ctest --test-dir build -C Release --output-on-failure</code>. Cả hai cách đều bảo CTest đọc danh sách ca kiểm thử trong thư mục build. <code>test_histogram</code> là target tạo chương trình kiểm thử. <code>histogram_correctness</code> là tên CTest dùng để gọi chương trình ấy.</p>
        <p>Với bộ sinh một cấu hình như Ninja, <code>CMAKE_BUILD_TYPE=Release</code> chọn cấu hình ngay từ bước thiết lập. Với bộ sinh nhiều cấu hình như Visual Studio, <code>--config Release</code> chọn bản cần biên dịch, còn <code>-C Release</code> chọn bản cần chạy. Nếu CMake chưa tìm thấy OpenMP, hãy kiểm tra trình biên dịch và môi trường của nó. Cấu hình tìm OpenMP giúp lệnh kiểm thử chạy đúng bản dùng các chỉ thị song song.</p>`
      }
    ],
    summary: [
      "parallel tạo đội luồng, parallel for chia lượt lặp cho đội đó.",
      "Chỉ số i và bin có ngữ cảnh riêng, nhưng counts là đầu ra chung.",
      "Atomic bảo vệ phép tăng cụ thể. Kết thúc vùng bảo đảm các lượt đã xong.",
      "requested_threads là yêu cầu. Số luồng thực tế cần quan sát bên trong vùng."
    ],
    check: {
      question: "Nếu đặt một vòng for thường bên trong omp parallel, điều gì xảy ra với tám lượt đếm?",
      answer: "Mỗi luồng chạy đủ tám lượt. Nếu có bốn luồng thực tế và mọi phép tăng đều được bảo vệ, mỗi byte sẽ bị đếm bốn lần. Cấu trúc omp parallel for giao mỗi lượt cho một luồng, nên ta đếm mỗi byte đúng một lần."
    },
    defense: {
      question: "Tại sao em dùng schedule(static), và vì sao vẫn cần đo số luồng thực tế?",
      answer: "Mỗi lượt trong vòng của em đều đọc một byte và tính bin theo cùng công thức, nên em bắt đầu bằng cách chia tĩnh cho các luồng. Chia đều số lượt vẫn có thể gặp tranh chấp ở bin 0 nếu dữ liệu lệch. Còn num_threads chỉ nói em muốn bao nhiêu luồng, nên khi đo em cần kiểm tra nhóm OpenMP đã tạo bên trong vùng đó."
    },
    sources: [
      { path: "../BTL_MI4364_Histogram/src/histogram_atomic.cpp", label: "Chỉ thị và data-sharing của vòng Atomic" },
      { path: "../BTL_MI4364_Histogram/CMakeLists.txt", label: "C++17, liên kết OpenMP và test" },
      { path: "../BTL_MI4364_Histogram/docs/HUONG_DAN_HOAN_THANH_TV1.md", label: "Hướng dẫn build và kiểm thử TV1" }
    ]
  },
  {
    id: "histogram",
    number: 5,
    title: "Histogram và ánh xạ bin",
    description: "Tính tay một histogram, kiểm tra ranh giới khi miền 256 giá trị chia lẻ và xem mỗi byte rơi vào cột nào.",
    minutes: 18,
    tv1: true,
    goals: [
      "Đọc được hợp đồng byte, bin và kiểu bộ đếm trong API.",
      "Tính bin của giá trị biên với cả B chia hết và B không chia hết 256.",
      "Giải thích vì sao kiểm tổng chưa đủ để kiểm tính đúng."
    ],
    prerequisites: ["Chia nguyên và chỉ số mảng bắt đầu từ 0."],
    sections: [
      {
        id: "from-bytes",
        title: "Từ mảng byte đến tần suất",
        html: `<p>Hai ảnh có thể sắp các điểm sáng ở hai vị trí khác nhau, nhưng vẫn có cùng số điểm tối và số điểm sáng. Histogram giữ thông tin thứ hai. Ta đặt một bộ đếm, hay <strong>bin</strong>, cho mỗi khoảng giá trị. Nếu dữ liệu có nhiều byte gần 0, những cột đại diện cho vùng tối sẽ cao. Mã bài tập lớn nhận mảng byte đã có sẵn. Ảnh xám ở đây là ví dụ để hình dung các byte có thể đến từ đâu.</p>
        <p><var>N</var> cho biết cần đọc bao nhiêu byte. <var>B</var> cho biết cần tạo bao nhiêu ô đếm cho toàn miền 0–255. Chẳng hạn <code>[0, 30, 128]</code> và <code>[128, 0, 30]</code> đều cho <code>[2, 0, 1, 0]</code> với <var>B</var> = 4. Nếu chuyển sang <var>B</var> = 1, cả ba byte sẽ vào một ô và kết quả là <code>[3]</code>. Ta giữ nguyên dữ liệu và thay đổi mức chi tiết của cách đếm.</p>
        <div class="callout"><strong>Hợp đồng đã thấy trong dự án</strong><p>Dữ liệu là <code>std::vector&lt;std::uint8_t&gt;</code>. <var>B</var> từ 1 đến 256. Kết quả <code>Counts</code> chứa đúng <var>B</var> số 64 bit không dấu. Mảng rỗng vẫn trả đủ <var>B</var> số 0. Số bin ngoài miền bị từ chối.</p></div>`
      },
      {
        id: "mapping",
        title: "Ánh xạ byte bằng phép chia nguyên",
        html: `<p>Với bốn bin, bạn có thể nhìn vào từng khoảng để biết 127 ở bin 1 và 128 ở bin 2. Chương trình cần một quy tắc dùng được cả khi ta đổi số bin. Hãy hình dung <code>x / 256</code> là vị trí tương đối của byte trên miền giá trị, từ 0 đến sát 1. Nhân vị trí đó với <var>B</var> cho ta một giá trị từ 0 đến sát <var>B</var>. Lấy phần nguyên sẽ được đúng chỉ số bin.</p>
        <p class="formula"><strong>bin(x) = ⌊x × B / 256⌋</strong></p>
        <p>Trong C++, phép chia hai số nguyên không âm bỏ phần lẻ. Mã nhân <code>x × B</code> trước rồi mới chia cho 256. Nếu chia <code>x / 256</code> ngay bằng số nguyên, mọi byte đều cho 0. Vì <code>0 ≤ x ≤ 255</code> và <var>B</var> dương, kết quả trước khi lấy phần nguyên luôn nhỏ hơn <var>B</var>. Ta luôn có chỉ số hợp lệ từ 0 đến <var>B</var>−1.</p>
        <div class="table-wrap"><table><caption>Chỉ số bin của các byte gần biên</caption><thead><tr><th scope="col">Byte x</th><th scope="col">B = 1</th><th scope="col">B = 3</th><th scope="col">B = 4</th><th scope="col">B = 16</th><th scope="col">B = 64</th><th scope="col">B = 256</th></tr></thead><tbody>
          <tr><th scope="row">0</th><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
          <tr><th scope="row">1</th><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>
          <tr><th scope="row">127</th><td>0</td><td>1</td><td>1</td><td>7</td><td>31</td><td>127</td></tr>
          <tr><th scope="row">128</th><td>0</td><td>1</td><td>2</td><td>8</td><td>32</td><td>128</td></tr>
          <tr><th scope="row">254</th><td>0</td><td>2</td><td>3</td><td>15</td><td>63</td><td>254</td></tr>
          <tr><th scope="row">255</th><td>0</td><td>2</td><td>3</td><td>15</td><td>63</td><td>255</td></tr>
        </tbody></table></div>
        <p>Với <var>B</var> = 4, 127 cho <code>⌊508/256⌋ = 1</code>, còn 128 cho <code>⌊512/256⌋ = 2</code>. Chia cho 255 sẽ khiến byte 255 mang chỉ số <var>B</var>, vượt mảng. Biểu thức <code>(x / 256) * B</code> cũng sai vì phép chia nguyên đầu tiên đã cho 0 với mọi byte.</p>
        <p>Khi 256 không chia hết cho <var>B</var>, xét bất đẳng thức <code>k ≤ x × B / 256 &lt; k + 1</code>. Cận dưới nguyên của bin <var>k</var> là <code>⌈256k/B⌉</code>, cận trên là <code>⌈256(k+1)/B⌉ − 1</code>. Ví dụ <var>B</var> = 3 cho các khoảng 0–85, 86–170, 171–255. Dùng <code>x / (256 / 3)</code> với phép chia nguyên sẽ tạo bin 3 tại 255.</p>`
      },
      {
        id: "walk-through",
        title: "Tính tay rồi đối chiếu trong mô phỏng",
        html: `<div class="table-wrap"><table><caption>Đầu vào [0, 30, 128, 190, 255], B = 4</caption><thead><tr><th scope="col">Byte</th><th scope="col">Bin</th><th scope="col">Histogram sau lượt</th></tr></thead><tbody>
          <tr><td>0</td><td>0</td><td><code>[1, 0, 0, 0]</code></td></tr>
          <tr><td>30</td><td>0</td><td><code>[2, 0, 0, 0]</code></td></tr>
          <tr><td>128</td><td>2</td><td><code>[2, 0, 1, 0]</code></td></tr>
          <tr><td>190</td><td>2</td><td><code>[2, 0, 2, 0]</code></td></tr>
          <tr><td>255</td><td>3</td><td><code>[2, 0, 2, 1]</code></td></tr>
        </tbody></table></div>
        <p>Nhập mẫu vào <a href="#/lab">Histogram Visualizer</a> và chạy từng bước. Sau mỗi lượt, xác định cột nào phải đổi trước khi bấm tiếp. Sau đó thử <code>[85, 86, 170, 171, 255]</code> với <var>B</var> = 3. Dùng các khoảng nguyên để tính đối chứng. Kết quả là <code>[1, 2, 2]</code>.</p>
        <p>Sau mỗi lượt, chỉ một ô tăng 1. Vì thế, đọc xong <var>k</var> byte thì tổng bốn ô phải bằng <var>k</var>. Đó là một <strong>bất biến</strong>, tức tính chất cần được giữ sau mỗi lượt. Nếu kết quả cuối là <code>[1, 1, 2, 1]</code> thì tổng vẫn bằng 5, nhưng một lượt đã bị chuyển từ bin 0 sang bin 1. Kiểm tổng giúp tìm lượt bị thiếu hoặc thừa. Để phát hiện đếm nhầm chỗ, hãy đối chiếu từng ô với bảng.</p>`
      },
      {
        id: "sampling",
        title: "Phân phối ở đầu vào và dạng biểu đồ",
        html: `<p>Nếu bộ sinh cho mọi byte từ 0 đến 255 cùng cơ hội xuất hiện, ta gọi đó là phân phối đều (<code>Uniform</code>). Với bốn khoảng cùng độ rộng, về lâu dài ta kỳ vọng mỗi bin nhận khoảng một phần tư số lượt. Một mảng ngắn vẫn có thể đếm lệch. Với <var>B</var> = 3, bin đầu còn chứa nhiều hơn hai bin sau một giá trị byte, nên cơ hội nhận lượt của nó cao hơn một chút.</p>
        <p>Bộ sinh phân phối lệch (<code>Skewed</code>) cố định <code>⌊0,9N⌋</code> byte bằng 0, sinh đều phần còn lại rồi xáo trộn. Phần sinh đều có thể tạo thêm byte 0. Với <var>B</var> = 16, ngay cả byte 7 hay 15 cũng vào cùng bin 0. Vì nhiều lượt tập trung vào đó, ta gọi bin 0 là <strong>bin nóng</strong>. Bài <a href="#/lesson/distributions">sinh dữ liệu</a> có ví dụ cho thấy số byte 0 và số lượt vào bin 0 có thể khác nhau.</p>`
      }
    ],
    summary: [
      "Thứ tự phần tử có thể thay đổi trong khi tần suất theo bin giữ nguyên.",
      "Mã dùng floor(x × B / 256), cho chỉ số 0 đến B−1 trên toàn miền byte.",
      "Tổng N là phép kiểm cần. Kết quả đúng còn phải khớp theo từng bin."
    ],
    check: {
      question: "Với B = 3, byte 85, 86 và 255 thuộc bin nào?",
      answer: "85 cho floor(255/256) = 0. 86 cho floor(258/256) = 1. 255 cho floor(765/256) = 2. Cách đếm dùng các khoảng 0–85, 86–170 và 171–255."
    },
    defense: {
      question: "Tại sao công thức chia cho 256 và làm thế nào chứng minh không vượt chỉ số?",
      answer: "Một byte có 256 giá trị, còn giá trị lớn nhất là 255. Em nhân x với B rồi chia cho 256, nên trước khi bỏ phần lẻ, kết quả vẫn nhỏ hơn B. Chẳng hạn với bốn bin, byte 255 cho chỉ số 3. Nếu chia cho 255 thì byte này lại cho chỉ số 4, trong khi mảng chỉ có các ô từ 0 đến 3."
    },
    sources: [
      { path: "../BTL_MI4364_Histogram/include/histogram.hpp", label: "Kiểu Counts và hợp đồng ánh xạ" },
      { path: "../BTL_MI4364_Histogram/src/histogram_serial.cpp", label: "Biểu thức ánh xạ sử dụng trong mã" },
      { path: "../BTL_MI4364_Histogram/src/generate_data.cpp", label: "Uniform, Skewed và xáo trộn" },
      { path: "../BTL_MI4364_Histogram/tests/test_histogram.cpp", label: "Mẫu tính tay và các biên" }
    ]
  },
  {
    id: "serial",
    number: 6,
    title: "Histogram tuần tự và mốc đối chiếu",
    description: "Giải thích mỗi dòng của histogram_serial, chứng minh bằng bất biến và nối kết với các ca kiểm trong dự án.",
    minutes: 20,
    tv1: true,
    goals: [
      "Theo dõi kiểm tra đối số, khởi tạo, quét và trả kết quả.",
      "Dùng bất biến tiền tố để giải thích tính đúng.",
      "Phân biệt chi phí bộ nhớ đầu ra và bộ nhớ tạm, dùng Serial đúng vai trò."
    ],
    prerequisites: ["Đọc chương Histogram và ánh xạ bin.", "Biết vòng lặp range-for và tham chiếu const cơ bản."],
    sections: [
      {
        id: "algorithm",
        title: "Bốn bước từ đối số đến kết quả",
        html: `<div class="flow" role="img" aria-label="Kiểm tra B, khởi tạo B số 0, đọc từng byte và tăng bin, rồi trả bộ đếm">
          <span>Kiểm tra B</span><span aria-hidden="true">→</span><span>Tạo B số 0</span><span aria-hidden="true">→</span><span>Đọc byte → tính bin → tăng đếm</span><span aria-hidden="true">→</span><span>Trả counts</span>
        </div>
        <p>Hãy thử gọi hàm với <var>B</var> = 4 và chỉ một byte <code>190</code>. Chương trình cần sẵn bốn ô <code>[0, 0, 0, 0]</code> để tăng ô thứ ba. Với mảng rỗng, chính bốn ô đó là kết quả. Mã giả thể hiện vì sao khởi tạo diễn ra trước vòng quét.</p>
        <pre><code>nếu B &lt; 1 hoặc B &gt; 256 thì báo lỗi
H ← vector B số 0
với mỗi x trong data
    k ← floor(x × B / 256)
    H[k] ← H[k] + 1
trả H</code></pre>
        <p class="evidence"><strong>Trích mã dự án.</strong> <code>src/histogram_serial.cpp</code>, thân hàm <code>histogram_serial</code>, dòng 9–20.</p>
        <pre><code>    if (bins == 0 || bins &gt; 256) {
        throw std::invalid_argument("bins must be in 1..256");
    }

    // Bản tuần tự làm mốc kiểm tra tính đúng cho các phiên bản song song.
    Counts counts(bins, 0);
    for (std::uint8_t value : data) {
        // Nhân trước khi chia nguyên để ánh xạ toàn miền 0..255 vào các bin.
        const std::size_t bin = (static_cast&lt;std::size_t&gt;(value) * bins) / 256;
        ++counts[bin];
    }
    return counts;</code></pre>
        <p>Nếu <code>bins</code> bằng 0 hoặc lớn hơn 256, hàm dừng ở <code>throw</code> với <code>std::invalid_argument</code>, trước khi tạo mảng hay đọc byte. Khi số bin hợp lệ, <code>Counts counts(bins, 0)</code> tạo đủ các phần tử và đặt mỗi phần tử bằng 0. Chỉ gọi <code>reserve</code> sẽ giữ sẵn chỗ, nhưng vẫn chưa có phần tử để truy cập bằng <code>counts[bin]</code>.</p>
        <p>Hàm nhận <code>data</code> bằng tham chiếu hằng. Nhờ vậy, nó đọc mảng có sẵn mà không phải sao chép toàn bộ mảng đầu vào. Trong vòng lặp, mã chuyển byte sang <code>std::size_t</code> trước phép nhân và dùng kết quả phép chia nguyên làm chỉ số. <code>++counts[bin]</code> tăng ô đã chọn. Sau byte cuối, <code>return counts</code> trả cả mảng kết quả.</p>`
      },
      {
        id: "correctness",
        title: "Chứng minh bằng bất biến tiền tố",
        html: `<p>Giả sử ta dừng giữa vòng lặp sau khi đã đọc <var>k</var> byte. Mỗi ô <code>counts[b]</code> phải trả lời đúng số byte thuộc bin <var>b</var> trong phần mảng đã đọc. Lúc đầu, chưa có byte nào được đọc và mọi ô đều bằng 0. Ở lượt kế tiếp, chỉ ô ứng với byte mới được tăng, nên các bin khác vẫn đúng. Lặp lại lập luận đến cuối mảng, ta có thể giải thích vì sao từng ô của kết quả đúng. Tính chất giữ ở mọi bước đó gọi là <strong>bất biến vòng lặp</strong>.</p>
        <p><strong>Ví dụ phép kiểm độc lập.</strong> Lấy <code>[0, 15, 16, 255]</code> và <var>B</var> = 16. Bin 0 phủ 0–15, bin 1 phủ 16–31, bin 15 phủ 240–255. Số đếm tương ứng là 2, 1 và 1, các bin còn lại bằng 0. Test tạo vector đáp án này trước khi gọi thuật toán. Nếu ở cả Serial và Atomic cùng sai công thức, kiểm tra hai đầu ra bằng nhau vẫn có thể qua, nhưng đáp án tính tay bắt được lỗi.</p>
        <p><strong>Lỗi hay gặp.</strong> Chỉ tăng khi giá trị đúng bằng chỉ số bin sẽ đếm thiếu ở <var>B</var> &lt; 256. Bỏ bước khởi tạo <code>Counts</code> cũng làm truy cập sai, vì <code>reserve</code> chỉ cấp dung lượng chứ chưa tạo đủ phần tử.</p>`
      },
      {
        id: "cost",
        title: "Tính chi phí và chọn baseline",
        html: `<p>Hãy đếm hai loại việc mà hàm phải làm. Hàm đặt 0 vào <var>B</var> ô, rồi thăm <var>N</var> byte đúng một lần. Nếu gấp đôi chiều dài mảng trong khi giữ nguyên số bin, phần quét có số lượt gấp đôi còn phần khởi tạo giữ nguyên. Ta viết lượng công việc dưới dạng <strong>Θ(N + B)</strong>. Kết quả giữ <var>B</var> bộ đếm 64 bit, tức <code>8 × B</code> byte cho phần chứa số trên máy Windows. Ngoài kết quả ra, hàm chỉ giữ vài biến tạm qua mỗi lượt, nên bộ nhớ tạm là <strong>Θ(1)</strong>.</p>
        <p>Serial là mốc theo hai nghĩa. Ta kiểm vòng đếm đơn giản bằng các ca tính tay rồi dùng kết quả đó để so với Atomic trên dãy lớn. Khi đo thời gian, Serial cũng cho biết một vòng quét trực tiếp tốn bao lâu. Bản Atomic yêu cầu một luồng vẫn đi qua OpenMP và thực hiện các phép tăng Atomic. Đo cấu hình đó có thể giúp nhìn thêm chi phí tổ chức chạy song song. Xem <a href="#/lesson/distributions/benchmark">bảng số đo giả định</a> để tập dùng đúng mốc so sánh.</p>`
      },
      {
        id: "tests",
        title: "Đọc bài kiểm tra đầu tiên",
        html: `<p>Mở <a href="#/code/tests/check-counts"><code>check_counts</code></a> trong <code>tests/test_histogram.cpp</code>. Hàm nhận cả mảng đầu vào lẫn vector đáp án <code>expected</code>. Ở dòng 25, <code>serial == expected</code> kiểm tất cả các bin. Các dòng 26–28 dùng <code>std::accumulate</code> để cộng số đếm và đối chiếu với <code>data.size()</code>. Cuối cùng, vòng lặp thử Atomic với yêu cầu 1, 2 và 4 luồng. Mỗi lần, <code>atomic == expected</code> lại so tất cả các bin với đáp án đã chuẩn bị.</p>
        <p>Thử tự tạo ca <code>[0, 0, 255]</code> và <var>B</var> = 4. Đáp án là <code>[2, 0, 0, 1]</code>. Kết quả sai <code>[1, 1, 0, 1]</code> cũng có tổng 3, nên chỉ phép so vector cho thấy hai bin đầu bị lệch. Cam kết mỗi lượt được thực hiện một lần cũng cần kiểm trên ca khó chia. Trong <code>test_loop_partitioning</code>, <var>N</var> = 5 và byte cuối <code>16</code> là byte duy nhất vào bin 1. Nếu bỏ sót lượt cuối, bin 1 giảm từ 1 xuống 0.</p>`
      }
    ],
    summary: [
      "Khởi tạo B số 0 và duyệt đúng một lần cho chi phí Θ(N+B).",
      "Bất biến tiền tố chứng minh từng bộ đếm có ý nghĩa đúng ở mỗi bước.",
      "Serial tham chiếu phải được kiểm bằng đáp án độc lập trước khi dùng so với Atomic."
    ],
    check: {
      question: "Cho B = 16, đầu vào rỗng được xử lý qua những bước nào và hàm trả gì?",
      answer: "Kiểm B thành công, khởi tạo vector 16 số 0, không vào thân vòng rồi trả nguyên vector đó. Độ dài đầu ra phụ thuộc B, còn tổng bộ đếm bằng N = 0."
    },
    defense: {
      question: "Vì sao em vừa kiểm đáp án tính tay vừa lấy Serial làm tham chiếu?",
      answer: "Hai bản của em dùng cùng công thức chia bin. Nếu công thức sai giống nhau, kết quả có thể vẫn trùng. Vì vậy em tính tay trước những ca nhỏ, chẳng hạn byte 15 và 16 phải nằm ở hai bin khác nhau khi B bằng 16. Khi Serial đã qua các ca độc lập đó, em dùng nó để so từng bin với Atomic trên những dãy dài hơn."
    },
    sources: [
      { path: "../BTL_MI4364_Histogram/src/histogram_serial.cpp", label: "Hàm histogram_serial" },
      { path: "../BTL_MI4364_Histogram/include/histogram.hpp", label: "Counts và hợp đồng đầu vào/đầu ra" },
      { path: "../BTL_MI4364_Histogram/tests/test_histogram.cpp", label: "check_counts, mẫu tính tay và test chia việc" }
    ]
  },
  {
    id: "atomic",
    number: 7,
    title: "Histogram Atomic và cập nhật bị mất",
    description: "Diễn lại hai luồng tranh một bin, đọc dòng Atomic trong C++ và giải thích hiệu năng theo phân phối, B và số luồng.",
    minutes: 27,
    tv1: true,
    goals: [
      "Diễn giải race qua ba bước đọc, tính và ghi cùng một bộ đếm.",
      "Giải thích từng phần của histogram_atomic và chứng minh kết quả.",
      "Phản biện lựa chọn Atomic, Critical và Local + Merge theo kiểu chi phí."
    ],
    prerequisites: ["Đã học ánh xạ bin, Histogram Serial và vòng lặp OpenMP."],
    sections: [
      {
        id: "race",
        title: "Các lượt độc lập có thể tranh đúng một địa chỉ",
        html: `<p>Giả sử hai luồng đang đếm một mảng với bốn bin. Một luồng đọc byte 7, luồng kia đọc byte 30. Cả hai byte nằm trong khoảng đầu tiên, nên cả hai sắp tăng <code>counts[0]</code>. Nếu trước đó bin 0 đã đếm được 5, sau hai lượt ta chờ kết quả 7. Hãy theo dõi vì sao hai phép tăng có thể để lại 6 trong mô hình sau.</p>
        <div class="table-wrap"><table><caption>Minh họa đọc–tính–ghi với H[0] ban đầu bằng 5</caption><thead><tr><th scope="col">Bước</th><th scope="col">Luồng A</th><th scope="col">Luồng B</th><th scope="col">H[0]</th></tr></thead><tbody>
          <tr><th scope="row">1</th><td>Đọc 5</td><td>Chờ</td><td>5</td></tr>
          <tr><th scope="row">2</th><td>Giữ bản đọc 5</td><td>Đọc 5</td><td>5</td></tr>
          <tr><th scope="row">3</th><td>Tính 6</td><td>Giữ bản đọc 5</td><td>5</td></tr>
          <tr><th scope="row">4</th><td>Giữ giá trị sắp ghi 6</td><td>Tính 6</td><td>5</td></tr>
          <tr><th scope="row">5</th><td>Ghi 6</td><td>Giữ giá trị sắp ghi 6</td><td>6</td></tr>
          <tr><th scope="row">6</th><td>Xong</td><td>Ghi 6</td><td>6</td></tr>
        </tbody></table></div>
        <p>Luồng B giữ giá trị 6 đã tính từ lần đọc cũ, nên lần ghi cuối chỉ ghi lại số 6. Việc đúng sai phụ thuộc vào thứ tự mà chương trình để hai luồng tự xen kẽ. Đó là một <strong>race condition</strong>. Trong C++ ở đây còn có <strong>data race</strong> do các truy cập xung đột cùng ô nhớ thiếu đồng bộ, dẫn đến hành vi không xác định. Bảng là cách nhìn logic về một lượt bị mất, không phải dự đoán các lệnh máy sẽ được phát ra.</p>
        <p><strong>Với Atomic</strong>, hai phép cập nhật tương ứng trên cùng địa chỉ có hiệu lực riêng. Nếu A vào trước, A tăng 5 lên 6 rồi B tăng 6 lên 7. Nếu B vào trước, ta vẫn thu được 7. Bạn có thể thử <a href="#/race">đổi chế độ mô phỏng</a> và kiểm xem lần tăng thứ hai dùng giá trị nào.</p>`
      },
      {
        id: "code",
        title: "Giải thích histogram_atomic từ đầu đến cuối",
        html: `<p class="evidence"><strong>Trích mã dự án.</strong> <code>src/histogram_atomic.cpp</code>, hàm <code>histogram_atomic</code>, dòng 23–36.</p>
        <pre><code>    Counts counts(bins, 0);
    const auto n = static_cast&lt;std::int64_t&gt;(data.size());

    // Chia các chỉ số đầu vào cho các luồng; mỗi luồng đọc một phần dữ liệu.
#pragma omp parallel for schedule(static) num_threads(requested_threads)
    for (std::int64_t i = 0; i &lt; n; ++i) {
        const std::size_t bin =
            (static_cast&lt;std::size_t&gt;(data[static_cast&lt;std::size_t&gt;(i)]) * bins) /
            256;
        // Nhiều giá trị có thể rơi vào cùng bin: atomic tránh mất lần tăng.
#pragma omp atomic
        counts[bin] += 1;
    }
    return counts;</code></pre>
        <ol>
          <li><strong>Chặn đối số sai ngay ở đầu hàm.</strong> Nếu <code>bins</code> nằm ngoài 1–256 thì không có cách đếm theo hợp đồng của nhóm. Nếu <code>requested_threads</code> bằng 0 hoặc âm thì không thể dùng làm yêu cầu cho OpenMP. Mỗi trường hợp ném <code>std::invalid_argument</code>. Nếu dãy vượt giới hạn kiểu chỉ số <code>std::int64_t</code>, hàm ném <code>std::length_error</code> trước phép ép kiểu.</li>
          <li><strong>Chuẩn bị nơi chứa kết quả chung.</strong> Với <var>B</var> = 4, <code>Counts counts(bins, 0)</code> tạo <code>[0, 0, 0, 0]</code> trước khi các luồng bắt đầu. Các luồng có thể tăng ô đếm ngay khi tìm được bin. Kích thước mảng giữ nguyên trong vòng quét.</li>
          <li><strong>Chia lượt và bảo vệ đúng thao tác.</strong> OpenMP chia các chỉ số trong <code>[0, n)</code>. Từng luồng tự đọc byte và tính bin theo công thức của Serial. Đặt <code>#pragma omp atomic</code> ngay trước phép tăng vì đó là lúc hai lượt có thể cùng sửa một ô. Những lượt đang đọc và tính bin vẫn có thể tiếp tục.</li>
          <li><strong>Trả sau khi đếm xong.</strong> Đến <code>return counts</code>, vùng song song đã kết thúc. Mảng rỗng vẫn đi qua bước kiểm đối số và tạo vector nhưng không có lượt nào tăng đếm.</li>
        </ol>
        <div class="flow" role="img" aria-label="Chia chỉ số, luồng tính bin riêng, cập nhật mảng chung bằng Atomic, đợi xong rồi trả">
          <span>Chia chỉ số</span><span aria-hidden="true">→</span><span>Tính bin mỗi lượt</span><span aria-hidden="true">→</span><span>Atomic trên H[bin] chung</span><span aria-hidden="true">→</span><span>Hoàn thành rồi trả H</span>
        </div>
        <p>Để chứng minh hai bản đếm giống nhau, chọn một byte bất kỳ. Bản Atomic có đúng một lượt dành cho vị trí đó. Nó dùng cùng công thức nên tìm cùng bin với Serial. Phép Atomic giữ được đúng một lần tăng cho byte đó. Áp dụng cho mọi byte, ta có cùng số lần tăng ở từng bin. Thứ tự các lượt có thể đổi mà tổng đếm của từng bin vẫn giữ nguyên.</p>`
      },
      {
        id: "contention",
        title: "Mô hình 2, 4 và 8 luồng trên 16 phần tử",
        html: `<p>Giả sử OpenMP tạo đúng số luồng đã nêu, chia 16 chỉ số theo khối bằng nhau, và xem các luồng ngay ở lượt đầu của từng khối. Đây là một mô hình học tập, thời điểm các thao tác thực tế do chương trình chạy và hệ thống quyết định.</p>
        <div class="table-wrap"><table><caption>B = 4. Mẫu thứ hai lặp [0, 96, 160, 224] bốn lần.</caption><thead><tr><th scope="col">Luồng</th><th scope="col">Chỉ số đầu khối</th><th scope="col">Toàn byte 0</th><th scope="col">Mẫu tuần hoàn</th></tr></thead><tbody>
          <tr><th scope="row">2</th><td>0, 8</td><td>2 lần nhắm bin 0</td><td>2 lần nhắm bin 0</td></tr>
          <tr><th scope="row">4</th><td>0, 4, 8, 12</td><td>4 lần nhắm bin 0</td><td>4 lần nhắm bin 0</td></tr>
          <tr><th scope="row">8</th><td>0, 2, 4, 6, 8, 10, 12, 14</td><td>8 lần nhắm bin 0</td><td>4 lần nhắm bin 0 và 4 lần nhắm bin 2</td></tr>
        </tbody></table></div>
        <p>Nhìn hàng bốn luồng trong bảng. Bốn khối khác nhau đều bắt đầu bằng byte 0, dù kết quả sau cùng của mẫu tuần hoàn chia đều cho cả bốn bin. Nếu chỉ nhìn biểu đồ cuối, bạn không thấy sự trùng đích ở lượt đầu. Đây là lý do ta cần xét cả phân phối và thứ tự giá trị khi giải thích tranh chấp. Với dữ liệu có nhiều byte 0, tăng số bin cũng vẫn giữ toàn bộ các byte 0 trong bin đầu.</p>`
      },
      {
        id: "tradeoffs",
        title: "Atomic, bộ đếm cục bộ và giới hạn tăng tốc",
        html: `<div class="table-wrap"><table><thead><tr><th scope="col">Phương án</th><th scope="col">Cập nhật và bộ nhớ</th><th scope="col">Chi phí dễ thấy</th></tr></thead><tbody>
          <tr><th scope="row">Serial</th><td>Một luồng, mảng B phần tử.</td><td>Không chia được vòng quét nhưng overhead thấp.</td></tr>
          <tr><th scope="row">Atomic</th><td>Các luồng cập nhật một mảng B phần tử.</td><td>Vùng OpenMP, chi phí mỗi Atomic và contention khi nhiều luồng tranh cùng bin.</td></tr>
          <tr><th scope="row">Local + Merge</th><td>Mỗi luồng giữ B phần tử cục bộ, cuối cùng cộng theo bin.</td><td>Thêm Θ(T × B) bộ nhớ cục bộ và thường phải đọc Θ(T × B) ô để gộp.</td></tr>
        </tbody></table></div>
        <p>Bản Atomic vẫn tạo <var>B</var> ô và xử lý <var>N</var> byte, tức <strong>Θ(N + B)</strong> lượt công việc theo mô hình đếm thao tác. Sau khi chia phần quét cho nhiều luồng, ta vẫn phải khởi tạo mảng, vào vùng song song và chờ mọi lượt xong. Nếu nhiều lượt nhắm cùng ô, chúng còn tranh quyền cập nhật. Ngay cả hai bin khác nhau cũng có thể bị ảnh hưởng nếu bộ nhớ đệm quản lý chúng trong cùng một <strong>cache line</strong>. Xem <a href="#/lesson/race/contention">ví dụ false sharing</a> để phân biệt hai cơ chế.</p>
        <p>Đặt cả phép tăng trong một vùng Critical chung vẫn có thể cho kết quả đúng. Tuy nhiên, một luồng muốn tăng bin 0 và một luồng muốn tăng bin 7 đều phải lần lượt đi vào cùng vùng đó. Với Atomic, mã yêu cầu bảo vệ đúng phép tăng ở địa chỉ đích. Với <a href="#/lesson/local">Local + Merge</a>, thiết kế của TV2 cho mỗi luồng viết vào hàng của riêng mình. Cách đó chuyển phần kết hợp về sau, có thể giúp khi bin nóng nhưng tốn thêm việc tạo và gộp các hàng. Dự án cục bộ mới có phần triển khai Serial và Atomic.</p>`
      },
      {
        id: "pcam",
        title: "Dùng PCAM để thiết kế cách đếm",
        html: `<p>Cho dãy <code>[7, 30, 100, 200, 15, 128, 190, 255]</code>, <var>B</var> = 4 và hai luồng. Histogram cần trả là <code>[3, 1, 2, 2]</code>. Trước khi thêm chỉ thị OpenMP, ta cần biết phần nào có thể chạy riêng và phần nào phải kết hợp để giữ nguyên kết quả. PCAM giúp lần lượt trả lời bốn câu hỏi đó.</p>
        <ol>
          <li><strong>Partitioning — Có thể tách phần việc nào?</strong> Để biết byte ở chỉ số 0 thuộc bin nào, ta chỉ cần byte đó và <var>B</var>. Có thể tách thành tám lượt nhỏ, mỗi lượt đọc một chỉ số và tìm bin. Cách chia phải phủ đủ tám chỉ số, mỗi chỉ số đúng một lần.</li>
          <li><strong>Communication — Các lượt phối hợp ở đâu?</strong> Byte 7 và byte 15 có thể do hai luồng khác nhau xử lý, nhưng cả hai đều đóng góp vào bin 0. Trong bản Atomic, hai lượt cùng tăng <code>counts[0]</code>, nên cần bảo vệ phép tăng. Trong Local + Merge, mỗi luồng tăng bộ đếm của hàng mình và chỉ gộp các hàng sau khi đếm xong. Với cách chia bốn byte đầu và bốn byte sau, hai hàng là <code>[2, 1, 0, 1]</code> và <code>[1, 0, 2, 1]</code>.</li>
          <li><strong>Agglomeration — Gom các lượt nhỏ ra sao?</strong> Tính bin cho một byte là việc rất ngắn. Nếu tổ chức mỗi lượt thành một tác vụ riêng, chi phí quản lý có thể lấn át việc đếm. Ta gom các lượt liên tiếp thành phần lớn hơn, chẳng hạn một khối bốn byte. Khi đếm cục bộ, một luồng có thể dùng lại cả hàng đếm cho khối mà nó nhận.</li>
          <li><strong>Mapping — Giao các phần việc cho ai?</strong> Trong mã Atomic, <code>parallel for schedule(static)</code> giao lượt lặp cho nhóm luồng theo cách chia tĩnh gần đều. Với hai luồng, mô hình chia khối ở trên giúp ta hình dung mỗi luồng nhận khoảng bốn lượt. Ranh giới cụ thể tùy triển khai và số luồng thực tế.</li>
        </ol>
        <div class="callout"><strong>Tự áp dụng</strong><p>Giữ tám byte và cách chia chỉ số, nhưng giảm <var>B</var> xuống 1. Dự đoán bước nào trong PCAM chịu ảnh hưởng rõ nhất, sau đó thử cả hai phương án trong <a href="#/compare">phòng so sánh</a>.</p></div>
        <details><summary>Xem cách suy luận</summary><p>Vẫn có đúng tám lượt, chia được theo hai khối như cũ. Điều thay đổi rõ nhất là <strong>Communication</strong>. Trong Atomic, mọi lượt nhắm cùng một bộ đếm. Trong Local + Merge, hai luồng đếm riêng được <code>[4]</code> và <code>[4]</code>, rồi cộng thành <code>[8]</code>. Chi phí thực tế cần đo, nhưng ví dụ cho thấy bước gộp thuộc cách phối hợp, còn việc gom các lượt xử lý byte thuộc Agglomeration.</p></details>`
      },
      {
        id: "verification",
        title: "Kiểm đúng trước khi kể câu chuyện hiệu năng",
        html: `<p>Ca <var>N</var> = 4.097 toàn số 0 buộc mọi lượt đều nhắm bin 0. Đáp án có sẵn là <code>H[0] = 4097</code> và các ô còn lại bằng 0. Trong <a href="#/code/tests/contention"><code>test_generator_and_contention</code></a>, dãy này đi qua <code>check_counts</code> để so đáp án với bản Atomic yêu cầu 1, 2 và 4 luồng. Cùng hàm còn thử dãy Uniform và Skewed dài 100.003 byte, đối chiếu từng bin ba lần ở mỗi tổ hợp phân phối, <var>B</var> và số luồng yêu cầu.</p>
        <p>Ca toàn 0 dồn nhiều lần ghi vào cùng địa chỉ nên dễ làm lộ mất cập nhật. Ca <code>[0, 15, 16, 255]</code> lại đặt các byte quanh ranh giới để bắt lỗi ánh xạ. Lặp ca thử giúp tăng cơ hội thấy lỗi phụ thuộc thời điểm. Khi giải thích vì sao mã đúng, hãy chỉ thêm ba điều có thể đọc từ mã gồm mỗi chỉ số được xử lý đúng một lần, mỗi lần tăng có hiệu lực và mỗi lượt đã hoàn tất lúc trả kết quả.</p>`
      }
    ],
    summary: [
      "Mỗi lượt có đầu vào riêng nhưng các lượt có thể tăng cùng địa chỉ.",
      "Atomic giữ hiệu lực riêng của mỗi phép tăng, còn kết thúc vùng chờ mọi lượt hoàn thành.",
      "Uniform, Skewed, số bin, T và cache ảnh hưởng đến tranh chấp và cần được đo.",
      "Local + Merge dời kết hợp về cuối, đánh đổi thêm bộ đếm cục bộ và công gộp."
    ],
    check: {
      question: "Hai thread đều đọc H[3] = 9, rồi tăng lên 10 và ghi. Khi bỏ Atomic, vì sao kết quả 10 minh họa lỗi?",
      answer: "Cả hai cùng tính từ bản đọc 9 nên cùng ghi 10, mất hiệu lực của một lượt. Hai lần tăng nguyên vẹn sẽ cho 11. Đây là một xen kẽ minh họa, còn mã C++ có data race mang hành vi không xác định."
    },
    defense: {
      question: "Trong trường hợp nào em dự đoán Atomic thua Serial, rồi kiểm chứng ra sao?",
      answer: "Nếu mảng ngắn, bản Serial có thể quét xong trước khi bản Atomic bù được chi phí tổ chức các luồng. Nếu mảng có nhiều số 0, các luồng lại có thể chờ để tăng cùng bin. Đó là hai giả thuyết. Em sẽ kiểm hai bản trả cùng kết quả, rồi chạy nhiều lần trên cùng một dãy và ghi cả số luồng OpenMP thực sự tạo. Khi đó em mới kết luận trong phạm vi cấu hình đã đo."
    },
    sources: [
      { path: "../BTL_MI4364_Histogram/src/histogram_atomic.cpp", label: "Hàm histogram_atomic và vị trí đặt Atomic" },
      { path: "../BTL_MI4364_Histogram/docs/pcam_histogram.md", label: "Ví dụ race và thảo luận Local + Merge" },
      { path: "../BTL_MI4364_Histogram/tests/test_histogram.cpp", label: "Các ca toàn 0 và đối chiếu nhiều số luồng" },
      { path: "../BTL_MI4364_Ke_hoach_thanh_vien_1_Histogram.md", label: "Phạm vi và phương pháp đo nhóm A" }
    ]
  }
];
