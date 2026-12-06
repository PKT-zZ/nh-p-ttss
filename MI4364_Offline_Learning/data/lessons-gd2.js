'use strict';

window.MI_LESSONS.push(
  {
    id: 'race',
    number: 4,
    title: 'Race Condition và đồng bộ',
    description: 'Theo dõi một lượt tăng bị mất rồi giải thích phạm vi của Atomic, Critical, Reduction và đồng bộ cuối vòng.',
    minutes: 27,
    tv1: true,
    goals: [
      'Phân biệt race condition, data race và một lần cập nhật bị mất.',
      'Chỉ ra biến nào được bảo vệ bởi Atomic và khi nào có thể đọc kết quả.',
      'Giải thích contention và false sharing bằng hai tình huống cụ thể.'
    ],
    prerequisites: ['Đã đọc chương 2 về dữ liệu dùng chung và chương 3 về OpenMP.'],
    sections: [
      {
        id: 'conflict',
        title: 'Hai chỉ số đầu vào khác nhau vẫn có thể cùng ghi một ô',
        html: `<p>Với bốn bin, byte 7 và byte 30 đều thuộc khoảng 0–63. Giả sử luồng 0 đang đọc byte 7, còn luồng 1 đọc byte 30 ở một vị trí khác. Phần đọc và tính bin có thể làm riêng. Đến lúc tăng đếm, cả hai lại dùng cùng địa chỉ <code>counts[0]</code>. Ta cần xem mỗi luồng dùng giá trị nào trước khi ghi, vì thứ tự đọc và ghi có thể ảnh hưởng đến kết quả.</p>
        <p>Khi tính đúng phụ thuộc vào một thứ tự mà chương trình chưa kiểm soát, ta gọi vấn đề đó là <strong>race condition</strong>. <strong>Data race</strong> hẹp hơn. Với ví dụ C++ này, hai truy cập có thể xảy ra đồng thời trên cùng ô nhớ, ít nhất một truy cập ghi, ít nhất một truy cập không nguyên tử, và giữa chúng thiếu quan hệ đồng bộ cần thiết (<em>happens-before</em>). Hành vi của C++ khi có data race là không xác định.</p>
        <p>Hãy thử phân biệt bằng một quầy còn một vé. Hai luồng đọc số vé bằng 1 rồi mỗi luồng đều cấp một vé. Dù từng lần đọc và trừ đều là Atomic, hai luồng vẫn có thể cùng quyết định cấp. Sai sót nằm ở việc quyết định và cập nhật tách rời nhau. Vì vậy, khi chọn cách đồng bộ, trước hết hãy hỏi thao tác nào cần diễn ra như một việc thống nhất.</p>`
      },
      {
        id: 'rmw',
        title: 'Đọc, sửa và ghi trong một phép tăng',
        html: `<p><code>counts[k]++</code> phải lấy giá trị cũ, tính giá trị tăng thêm và đưa kết quả trở lại ô đếm. Ba thao tác logic này gọi là <strong>read–modify–write</strong>. Mô hình sau bắt đầu từ <code>count = 0</code> và cố định một lịch xen kẽ.</p>
        <table><caption>Mô hình giảng dạy về một lượt tăng bị mất</caption><thead><tr><th scope="col">Bước</th><th scope="col">Luồng 0</th><th scope="col">Luồng 1</th><th scope="col">Giá trị chung</th></tr></thead><tbody>
          <tr><th scope="row">1</th><td>Đọc 0</td><td>Chờ</td><td>0</td></tr>
          <tr><th scope="row">2</th><td>Giữ bản đọc 0</td><td>Đọc 0</td><td>0</td></tr>
          <tr><th scope="row">3</th><td>Tính 1</td><td>Giữ bản đọc 0</td><td>0</td></tr>
          <tr><th scope="row">4</th><td>Giữ kết quả 1</td><td>Tính 1</td><td>0</td></tr>
          <tr><th scope="row">5</th><td>Ghi 1</td><td>Giữ kết quả 1</td><td>1</td></tr>
          <tr><th scope="row">6</th><td>Xong</td><td>Ghi 1</td><td>1</td></tr>
        </tbody></table>
        <p>Ở bước 6, luồng 1 ghi số 1 mà nó đã tính từ bước 4, khi giá trị riêng còn dựa trên số 0. Phép ghi này đè lên kết quả của luồng 0. Hai luồng đã đếm hai byte nhưng kết quả chỉ tăng một lần. Ta gọi đó là mất lượt cập nhật (<strong>lost update</strong>). Nếu luồng 1 tình cờ đọc sau bước 5, mô hình có thể cho 2. Cả hai lịch giúp hình dung vấn đề. Chương trình C++ có data race vẫn có hành vi không xác định, nên một lần chạy ra 2 chưa chứng minh được an toàn.</p>
        <p><a href="#/race">Mở mô phỏng Race Condition</a> và dự đoán giá trị chung trước mỗi lần ghi. Sau đó chuyển sang Atomic và giải thích tại sao bước thứ hai bắt đầu từ giá trị 1.</p>`
      },
      {
        id: 'synchronization',
        title: 'Chọn đúng phạm vi cần đồng bộ',
        html: `<p class="evidence"><strong>Trích mã dự án đã xác minh.</strong> <code>src/histogram_atomic.cpp</code>, <code>histogram_atomic</code>, dòng 33–34.</p>
        <pre><code>#pragma omp atomic
        counts[bin] += 1;</code></pre>
        <p>Chỉ thị đứng ngay trước <code>counts[bin] += 1</code>. Nó giúp phép tăng có hiệu lực nguyên vẹn đối với các cập nhật Atomic tương ứng cùng địa chỉ. Nếu luồng 0 tăng từ 0 lên 1 trước, luồng 1 có thể tăng từ 1 lên 2. Đổi thứ tự hai luồng vẫn có hai lần tăng. Việc đọc byte và tính <code>bin</code> ở ngoài, vì chúng không sửa bộ đếm. Nếu muốn đọc giá trị trong lúc luồng khác còn tăng, lần đọc đó cũng cần cơ chế đồng bộ phù hợp. Hàm của dự án đợi vùng song song hoàn tất rồi mới trả mảng.</p>
        <dl>
          <dt><strong>Critical section</strong></dt><dd>Phần thao tác cần loại trừ để giữ một bất biến. <code>#pragma omp critical</code> bao cả khối lệnh. Với cùng tên trong cùng nhóm tranh chấp, mỗi thời điểm chỉ một luồng thực thi vùng đó. Điều này phù hợp khi phải kiểm tra một điều kiện rồi sửa nhiều biến như một quyết định thống nhất. Nếu bao tất cả phép tăng histogram trong cùng critical, hai lượt ở hai bin khác nhau cũng chịu loại trừ qua vùng đó.</dd>
          <dt><strong>Reduction</strong></dt><dd>Mỗi tác vụ hoặc luồng tham gia có một bản tích lũy riêng, rồi runtime kết hợp theo toán tử reduction. Ví dụ <code>reduction(+:sum)</code> cho tổng các tích thành phần. Cách này hợp với phép tích lũy có toán tử kết hợp thích hợp. Chương <a href="#/lesson/local">Local + Merge</a> thực hiện ý tưởng tương tự trên cả vector bằng cách tự quản lý bộ đếm cục bộ và bước gộp.</dd>
          <dt><strong>Barrier</strong></dt><dd>Chờ mọi luồng tham gia đến điểm đồng bộ trước khi đi tiếp. Barrier phù hợp giữa hai giai đoạn mà giai đoạn sau phải dùng dữ liệu đã hoàn tất. Tự nó không làm một phép tăng ở phía trước trở thành atomic.</dd>
        </dl>
        <p>Trong dự án, mảng <code>counts</code> có kích thước cố định suốt vùng OpenMP. Nếu mã khác vừa tăng bin vừa thay kích thước vector, vùng nhớ chứa các bộ đếm có thể bị thay và luồng đang cập nhật có thể mất địa chỉ hợp lệ. Khi nói một đoạn mã an toàn với nhiều luồng (<strong>thread-safe</strong>), hãy xét cả vòng đời của vùng nhớ và thời điểm đọc kết quả.</p>`
      },
      {
        id: 'contention',
        title: 'Tranh chấp và cache line',
        html: `<p>Nếu mọi byte đều bằng 0, các luồng liên tục muốn tăng cùng <code>counts[0]</code>. Tăng số bin vẫn để mọi số 0 vào bin 0. Bộ đếm đúng nhờ Atomic, nhưng nhiều luồng cùng cần quyền cập nhật một tài nguyên nên có thể phải chờ. Đây là <strong>contention</strong> (tranh chấp). Trong dữ liệu Skewed của dự án có nhiều số 0 theo thiết kế, nên đây là một khả năng đáng thử bằng phép đo.</p>
        <p>Xét trường hợp hai lõi ghi vào hai ô liền kề <code>counts[0]</code> và <code>counts[1]</code>. Hai phép ghi vào hai địa chỉ khác nhau. Tuy nhiên, bộ nhớ đệm của CPU giữ dữ liệu theo các khối nhiều byte gọi là <strong>cache line</strong>. Nếu hai ô nằm cùng một khối, các lõi có thể liên tục chuyển quyền ghi khối đó qua lại dù mỗi lõi chỉ muốn sửa ô của mình. Hiện tượng này gọi là <strong>false sharing</strong>. Kết quả vẫn có thể đúng trong khi thời gian tăng.</p>
        <p>Trong <a href="#/compare">phòng so sánh</a>, chọn Atomic và dãy lệch về 0, rồi chạy một lượt để tìm các luồng nhắm cùng bin. Đổi sang dãy rải đều và quan sát lại. Mô phỏng cho thấy các lượt có thể gặp nhau ở đâu. Muốn đo mức ảnh hưởng, ta cần chạy C++ trên cùng máy, với dữ liệu và số luồng thực tế được ghi lại.</p>`
      }
    ],
    summary: [
      'Hai lượt tính bin riêng có thể cùng ghi một ô đếm chung.',
      'Atomic bảo vệ cập nhật, Critical bảo vệ khối lệnh, Barrier phân cách hai giai đoạn.',
      'Tranh cùng một ô và false sharing đều có thể làm phát sinh chi phí, dù bộ đếm vẫn đúng.'
    ],
    check: {
      question: 'Đổi counts[bin]++ thành một lần đọc atomic và một lần ghi atomic riêng có đủ để giữ đúng số lượt tăng không?',
      answer: 'Chưa đủ. Hai luồng có thể cùng đọc một giá trị cũ rồi lần lượt ghi cùng giá trị mới, ngay cả khi từng lần đọc và ghi đều nguyên tử. Phải bảo vệ phép cập nhật đọc–sửa–ghi như một thao tác.'
    },
    defense: {
      question: 'Tại sao Histogram dùng Atomic, và liệu điều đó bảo đảm chạy nhanh hơn Serial không?',
      answer: 'Trong vòng lặp của em, một luồng có thể tự đọc byte và tính bin. Vấn đề xuất hiện lúc hai luồng tính ra cùng bin rồi cùng tăng bộ đếm. Em đặt Atomic đúng vào phép tăng để giữ cả hai lượt. Còn tốc độ phải đo riêng. Ví dụ nhiều byte bằng 0 có thể làm các luồng chờ cập nhật cùng một ô, dù kết quả đếm vẫn đúng.'
    },
    sources: [
      { path: '../BTL_MI4364_Histogram/src/histogram_atomic.cpp', label: 'histogram_atomic và cập nhật Atomic, dòng 23–36' },
      { path: '../BTL_MI4364_Histogram/docs/pcam_histogram.md', label: 'Diễn giải race và trao đổi dữ liệu trong bản thảo PCAM' },
      { path: 'SOURCE_MAPPING.md', label: 'Tham chiếu OpenMP 5.2 và định nghĩa data race của C++' }
    ]
  },
  {
    id: 'local',
    number: 8,
    title: 'Histogram Local + Merge',
    description: 'Giữ một histogram cho mỗi luồng, theo dõi phép gộp theo bin và phân tích chi phí theo N, B, số luồng.',
    minutes: 26,
    tv1: true,
    goals: [
      'Chia đầu vào thành các miền chỉ số rời nhau và chỉ ra chủ sở hữu từng bộ đếm.',
      'Chứng minh bước gộp cho kết quả bằng Serial với cùng đầu vào.',
      'Giải thích lợi ích và chi phí của bộ đếm cục bộ trong những cấu hình khác nhau.'
    ],
    prerequisites: ['Đã biết ánh xạ bin và cập nhật chung trong Histogram Atomic.'],
    sections: [
      {
        id: 'ownership',
        title: 'Đổi nơi cập nhật để tránh điểm tranh chấp',
        html: `<p class="evidence"><strong>Thiết kế đã ghi trong tài liệu.</strong> Kế hoạch nhóm giao Local + Merge cho TV2. Bản khảo sát 22/11/2026 chưa tìm thấy hàm, target hay test tích hợp Local + Merge. Mã trong bài là ví dụ giảng dạy.</p>
        <p>Giả sử hai luồng cùng gặp một byte thuộc bin 0. Bản Atomic cho cả hai cộng ngay vào một ô chung. Local + Merge chuẩn bị hai hàng bộ đếm, mỗi luồng một hàng. Luồng 0 tăng <code>local[0][0]</code> và luồng 1 tăng <code>local[1][0]</code>. Hai bộ đếm có cùng ý nghĩa nhưng là hai ô nhớ khác nhau, nên không cần tranh cập nhật lúc quét. Khi các luồng đếm xong, chương trình mới cộng từng cột để nhận kết quả chung.</p>
        <div class="flow" role="img" aria-label="Chia chỉ số, đếm vào bộ đếm riêng, chờ các luồng xong, cộng từng bin"><span>Chia chỉ số</span><span aria-hidden="true">→</span><span>Đếm riêng theo luồng</span><span aria-hidden="true">→</span><span>Kết thúc vùng luồng</span><span aria-hidden="true">→</span><span>Cộng theo từng bin</span></div>`
      },
      {
        id: 'hand-merge',
        title: 'Tính tay trên hai phần dữ liệu',
        html: `<p>Cho <var>B</var> = 4 và dãy <code>[42, 129, 190, 255, 0, 30, 128]</code>. Trong ví dụ, luồng 0 nhận bốn phần tử đầu, luồng 1 nhận ba phần tử sau. Quy tắc <code>floor(x × 4 / 256)</code> giống hệt Serial.</p>
        <table><caption>Mỗi cột được cộng độc lập khi merge</caption><thead><tr><th scope="col">Nguồn</th><th scope="col">Bin 0</th><th scope="col">Bin 1</th><th scope="col">Bin 2</th><th scope="col">Bin 3</th></tr></thead><tbody>
          <tr><th scope="row">Local[0]</th><td>1</td><td>0</td><td>2</td><td>1</td></tr>
          <tr><th scope="row">Local[1]</th><td>2</td><td>0</td><td>1</td><td>0</td></tr>
          <tr><th scope="row">Global</th><td>3</td><td>0</td><td>3</td><td>1</td></tr>
        </tbody></table>
        <p>Vì các tập chỉ số rời nhau và phủ toàn dãy, mỗi phần tử xuất hiện trong đúng một hàng, tại đúng một cột. Cộng cột <var>b</var> lấy số phần tử vào bin <var>b</var> từ tất cả các hàng. Đó chính là số đếm mà Serial phải trả cho bin này. Hàng của một luồng không có phần tử giữ toàn số 0. Dãy rỗng cho <var>B</var> số 0.</p>
        <p><a href="#/compare">Thử Local + Merge trong phòng so sánh</a>. Nhập dãy trên, chọn <var>B</var> = 4 và hai luồng, rồi quan sát lúc mảng chung bắt đầu thay đổi. Đối chiếu kết quả cuối với Serial trên cùng dãy.</p>`
      },
      {
        id: 'example-code',
        title: 'Ví dụ C++ với merge tuần tự',
        html: `<p class="callout"><strong>Ví dụ C++17/OpenMP phục vụ giảng dạy.</strong> Hàm dưới chọn cách cấp phát theo số luồng yêu cầu trước vùng song song và gộp sau vùng. Đây là một lựa chọn để phân tích tính đúng và chi phí.</p>
        <pre><code>#include &lt;cstddef&gt;
#include &lt;cstdint&gt;
#include &lt;limits&gt;
#include &lt;stdexcept&gt;
#include &lt;vector&gt;
#include &lt;omp.h&gt;

std::vector&lt;std::uint64_t&gt; histogram_local_demo(
    const std::vector&lt;std::uint8_t&gt;&amp; data,
    std::size_t bins, int requested_threads) {
    if (bins == 0 || bins &gt; 256 || requested_threads &lt; 1) {
        throw std::invalid_argument("invalid bin or thread count");
    }
    if (data.size() &gt; static_cast&lt;std::size_t&gt;(
                          std::numeric_limits&lt;std::int64_t&gt;::max())) {
        throw std::length_error("input too large");
    }

    using Counts = std::vector&lt;std::uint64_t&gt;;
    const auto n = static_cast&lt;std::int64_t&gt;(data.size());
    // Cấp phát đủ hàng trước khi tạo đội luồng.
    std::vector&lt;Counts&gt; rows(static_cast&lt;std::size_t&gt;(requested_threads),
                             Counts(bins, 0));
#pragma omp parallel num_threads(requested_threads)
    {
        // Một luồng chỉ thay đổi các bộ đếm trong hàng của mình.
        auto&amp; row = rows[static_cast&lt;std::size_t&gt;(omp_get_thread_num())];
#pragma omp for schedule(static)
        for (std::int64_t i = 0; i &lt; n; ++i) {
            const auto byte = data[static_cast&lt;std::size_t&gt;(i)];
            const auto bin = (static_cast&lt;std::size_t&gt;(byte) * bins) / 256;
            ++row[bin];
        }
    }

    Counts result(bins, 0);
    // Hàng không được dùng vẫn toàn số 0, kể cả khi đội luồng nhỏ hơn yêu cầu.
    for (const auto&amp; row : rows) {
        for (std::size_t b = 0; b &lt; bins; ++b) {
            result[b] += row[b];
        }
    }
    return result;
}</code></pre>
        <p>Chương trình cấp phát hàng trước khi OpenMP tạo nhóm luồng. Mỗi luồng dùng số thứ tự do <code>omp_get_thread_num()</code> trả về để chọn hàng. <code>auto&amp; row</code> cho phép sửa trực tiếp hàng ấy. Nếu bỏ dấu <code>&amp;</code>, mỗi luồng chỉ tăng một bản sao bị hủy khi thoát khối. Nếu OpenMP tạo ít luồng hơn yêu cầu, các hàng thừa vẫn bằng 0 nên không đổi kết quả khi gộp.</p>
        <p>Vị trí của vòng gộp cũng quan trọng. Nó đứng sau vùng song song để mọi hàng đã hoàn tất trước khi đọc. Nếu đưa bước gộp vào vùng trong khi luồng khác vẫn đếm, chương trình có thể lấy một giá trị chưa đủ hoặc đọc cùng lúc với một lần ghi.</p>`
      },
      {
        id: 'cost',
        title: 'Khởi tạo, bộ nhớ và chi phí gộp',
        html: `<p>Với hai luồng và bốn bin, ví dụ dùng tám ô đếm tạm ngoài bốn ô kết quả. Tăng gấp đôi số hàng sẽ tăng gấp đôi số ô cần đặt 0 và số ô phải đọc khi gộp. Gọi <var>T</var> là số hàng đã cấp phát theo yêu cầu. Với cách gộp tuần tự trong mã minh họa, tổng lượng việc là <strong>Θ(N + TB)</strong> và các hàng chiếm thêm <strong>Θ(TB)</strong> bộ nhớ. Riêng phần chứa giá trị đếm cần <code>8 × T × B</code> byte trên máy khảo sát.</p>
        <p>Giả sử các lượt quét mất thời gian tương đương và chia đều cho <var>P</var> luồng thực tế. Luồng có nhiều việc nhất sẽ xử lý khoảng <code>ceil(N/P)</code> byte. Tuy vậy, phần gộp ở ví dụ vẫn do một luồng cộng đủ <var>T</var> × <var>B</var> ô. Một cách khác là giao mỗi cột cho một luồng phụ trách ghi kết quả. Cách đó chia được việc gộp, đồng thời phải trả thêm chi phí tổ chức và thay đổi cách truy cập bộ nhớ.</p>
        <p>Local + Merge có thể có lợi khi nhiều cập nhật Atomic tranh cùng bin và số byte đủ lớn để bù khởi tạo/gộp. Với <var>N</var> nhỏ, nhiều luồng rảnh, hoặc <var>T</var> × <var>B</var> đủ lớn để gây áp lực lên cache, chi phí phụ có thể lấn át lợi ích. Hai hàng nằm gần nhau có thể chia sẻ một cache line ở biên và phát sinh false sharing, tùy bố trí bộ nhớ. Cần đo trước khi chọn tối ưu căn chỉnh hoặc padding.</p>`
      }
    ],
    summary: [
      'Giữ cùng hàm ánh xạ, đổi nơi cập nhật sang các hàng độc quyền.',
      'Đợi mọi lượt đếm xong rồi cộng cùng một bin ở mọi hàng.',
      'Với mẫu gộp tuần tự, thêm Θ(TB) ô lưu và Θ(TB) lượt cộng.'
    ],
    check: {
      question: 'Ba luồng ghi vào ba hàng, nhưng luồng gộp bắt đầu đọc ngay trong lúc luồng thứ ba đang đếm. Kết quả có đáng tin không?',
      answer: 'Chưa. Luồng gộp có thể đọc hàng chưa hoàn tất và có thể xung đột với lượt ghi cùng ô. Phải đồng bộ sau lượt đếm. Trong ví dụ, thoát vùng OpenMP trước khi gộp bảo đảm các hàng đã sẵn sàng.'
    },
    defense: {
      question: 'Em đổi gì so với Atomic, và vì sao Local + Merge vẫn cho cùng kết quả?',
      answer: 'Hai cách vẫn đọc đúng từng byte và dùng cùng công thức chia bin. Điểm đổi là chỗ ghi. Atomic tăng ô chung còn Local giữ riêng một hàng cho mỗi luồng. Khi tất cả đã đếm xong, em lấy tổng các ô trong từng cột. Chẳng hạn nếu hai luồng đếm được 2 và 1 ở bin 0 thì bin 0 cuối cùng bằng 3. Cách này giảm tranh chấp trong lúc đếm và cần thêm chỗ lưu cùng bước gộp.'
    },
    sources: [
      { path: '../BTL_MI4364_Histogram/docs/pcam_histogram.md', label: 'Thiết kế gộp histogram cục bộ, phần Communication và Agglomeration' },
      { path: '../../Ke_hoach_BTL_MI4364_Histogram_nhom_3.docx', label: 'Phân công TV2 và phương án Histogram cục bộ' },
      { path: '../BTL_MI4364_Histogram/CMakeLists.txt', label: 'Nguồn đã tích hợp trong target histogram, dòng 12–18' }
    ]
  },
  {
    id: 'distributions',
    number: 9,
    title: 'Sinh dữ liệu và thiết kế ca thử',
    description: 'Đọc generator C++, giải thích đúng Skewed và thiết kế ca thử cho ánh xạ, tranh chấp và thực nghiệm.',
    minutes: 24,
    tv1: true,
    goals: [
      'Phân biệt xác suất của byte với xác suất của bin và giải thích seed.',
      'Diễn giải số 0 cưỡng bức, phần ngẫu nhiên và xáo trộn trong mã C++.',
      'Chọn ca thử tính đúng và kiểm soát đầu vào khi so sánh thuật toán.'
    ],
    prerequisites: ['Biết khoảng giá trị byte của một bin, đã đọc về Atomic và contention.'],
    sections: [
      {
        id: 'uniform',
        title: 'Từ phân phối byte đến số đếm theo bin',
        html: `<p>Giả sử bạn muốn xem Atomic thay đổi thế nào khi phần lớn byte dồn vào bin 0. Nếu chỉ lấy hai tập dữ liệu có sẵn, chúng có thể khác cả độ dài, thứ tự và phân phối. Bộ sinh của nhóm cho ta chủ động giữ nguyên <var>N</var> và thay cách chọn các byte. Sau đó có thể chạy cùng các hàm và cùng số bin trên hai trường hợp đó.</p>
        <p>Trong <strong>Uniform</strong>, mỗi giá trị từ 0 đến 255 có cơ hội được chọn như nhau, tức <code>1/256</code> cho một byte. Nếu chỉ sinh bốn byte, cả bốn vẫn có thể tình cờ rơi vào một nửa miền. Phân phối đều nói về xác suất của mỗi lần sinh, còn Histogram ghi nhận kết quả của dãy đã sinh.</p>
        <p>Một bin có <var>w</var> giá trị byte thì xác suất nhận lượt là <code>w/256</code>. Với <var>B</var> = 16, mọi bin rộng 16 nên mỗi bin kỳ vọng nhận <code>N/16</code> lượt. Với <var>B</var> = 3, ba khoảng có độ rộng 86, 85, 85. Khi đó xác suất của ba bin là <code>86/256</code>, <code>85/256</code>, <code>85/256</code>.</p>
        <p>Đếm dãy đã biết như <code>[0, 1, …, 255]</code> giúp xác nhận công thức và cho đúng 16 mỗi bin tại <var>B</var> = 16. Mẫu đó phủ tất cả giá trị theo thứ tự. Dãy Uniform ngẫu nhiên dùng cùng phân phối xác suất cho từng lần rút nên lượt đếm quan sát có thể khác.</p>`
      },
      {
        id: 'generator',
        title: 'Theo dấu seed trong generate_data',
        html: `<p class="evidence"><strong>Trích mã dự án đã xác minh.</strong> <code>src/generate_data.cpp</code>, hàm <code>generate_data</code>, dòng 12–23.</p>
        <pre><code>    // Seed cố định giúp tái tạo dữ liệu để đối chiếu các thuật toán công bằng.
    std::mt19937_64 engine(seed);
    std::uniform_int_distribution&lt;int&gt; byte_value(0, 255);
    std::vector&lt;std::uint8_t&gt; data(n);

    switch (distribution) {
        case Distribution::Uniform:
            // Mọi giá trị byte 0..255 có cùng xác suất được sinh ra.
            for (auto&amp; value : data) {
                value = static_cast&lt;std::uint8_t&gt;(byte_value(engine));
            }
            break;</code></pre>
        <p><code>std::mt19937_64 engine(seed)</code> tạo bộ phát số giả ngẫu nhiên. <strong>Seed</strong> là giá trị dùng để đặt trạng thái ban đầu của bộ phát. Ở dòng tiếp theo, <code>uniform_int_distribution</code> lấy số từ bộ phát, đưa vào miền từ 0 đến 255 và cho phép lưu từng kết quả thành <code>uint8_t</code>. Nếu gọi lại với cùng độ dài, phân phối, seed và cách triển khai thư viện, ta có thể nhận đúng dãy cũ để tái hiện lỗi.</p>
        <p>Để so hai thuật toán, cách dễ kiểm tra nhất là sinh vector một lần rồi cho cả hai đọc chính vector đó. Trong <a href="#/distribution">phòng khám phá phân phối</a>, hãy gõ lại cùng seed và quan sát dãy lặp lại. Mô phỏng dùng JavaScript với bộ phát và quy tắc xáo trộn riêng. Giá trị seed ở đó tái hiện dãy của mô phỏng.</p>`
      },
      {
        id: 'skewed',
        title: 'Skewed dồn lượt vào bin 0 như thế nào?',
        html: `<p class="evidence"><strong>Trích mã dự án đã xác minh.</strong> <code>src/generate_data.cpp</code>, nhánh <code>Distribution::Skewed</code>, dòng 25–36.</p>
        <pre><code>        case Distribution::Skewed: {
            // Tính floor(0,9*n) theo thương và dư để tránh tràn khi n rất lớn.
            const std::size_t forced_zero_count =
                (n / 10) * 9 + ((n % 10) * 9) / 10;
            // Phần đầu mặc định bằng 0; chỉ sinh ngẫu nhiên phần còn lại.
            for (std::size_t i = forced_zero_count; i &lt; n; ++i) {
                data[i] = static_cast&lt;std::uint8_t&gt;(byte_value(engine));
            }
            // Xáo trộn để mô phỏng dữ liệu lệch mà không gom số 0 ở đầu mảng.
            std::shuffle(data.begin(), data.end(), engine);
            break;
        }</code></pre>
        <p>Với <var>N</var> = 11, 90% là 9,9. Chương trình cần một số nguyên vị trí nên giữ 9 byte đầu bằng 0 và chỉ sinh hai byte cuối. Công thức trong mã tách <var>N</var> thành các nhóm mười và phần dư để tính <code>floor(0,9N)</code> mà tránh phép nhân lớn <code>9 × N</code>. Giả sử hai byte mới là 3 và 200. Dãy có 9 số 0, tức khoảng 82%, dưới 90%. Nếu cả hai lượt cùng sinh thêm số 0 thì dãy có 11 số 0.</p>
        <p>Nếu giữ chín số 0 ở đầu, luồng đọc đoạn đầu và luồng đọc đoạn cuối sẽ thấy các kiểu dữ liệu rất khác nhau. <code>std::shuffle</code> trộn các vị trí để tránh tự dồn mọi số 0 về một đầu mảng. Nó giữ nguyên số lượng từng giá trị. Với <var>B</var> = 16, byte 3 nằm cùng bin với 0, nên ví dụ có 10 lượt vào bin 0 dù chỉ có 9 byte bằng 0. Nếu giảm <var>B</var> xuống 1, mọi byte đều vào bin 0 dù dùng Uniform hay Skewed.</p>`
      },
      {
        id: 'benchmark',
        title: 'Đọc bảng benchmark và giải thích mức tăng tốc',
        html: `<p>Bạn có hai hàm cùng trả đúng một Histogram. Để biết có đáng chia việc cho nhiều luồng hay không, trước hết hãy đo xem bản Serial chạy trên <em>chính dãy byte này</em> mất bao lâu. Thời gian đó là mốc để so sánh. Một thí nghiệm đo rồi so sánh như vậy trong các điều kiện xác định được gọi là <strong>benchmark</strong>. Bản Atomic yêu cầu một luồng vẫn đi qua cơ chế của OpenMP nên cần ghi thành một cấu hình riêng.</p>
        <p><strong>Đặt đồng hồ ở đâu?</strong> Sinh dãy một lần rồi dùng lại cho các bản, giữ cùng N, B, phân phối, máy và cấu hình biên dịch. Kiểm trước rằng từng bin bằng đáp án. Bắt đầu đo ngay trước khi khởi tạo bộ đếm và dừng khi đã có kết quả cuối. Với Local, phải tính cả tạo các hàng riêng lẫn gộp. Với tích vô hướng, phải đợi gộp tổng xong. Ghi kết quả ra tệp sau khi dừng đồng hồ. Nếu bỏ bước gộp ở riêng bản Local, hai số đo sẽ ứng với hai lượng công việc khác nhau.</p>
        <p>Nhóm dự kiến chạy một lượt làm nóng (<em>warm-up</em>) để các chi phí lần đầu, chẳng hạn khởi động môi trường OpenMP, ít ảnh hưởng tới phép so sánh các lượt sau. Lượt đó được tách khỏi các lượt ghi chính thức. Vì tải của máy có thể thay đổi, mỗi cấu hình cần chạy nhiều lần. Giữ tất cả các lượt để thấy cả giá trị điển hình lẫn mức dao động.</p>
        <table><caption><strong>Số liệu giả định để luyện đọc bảng.</strong> Ba phiên bản Histogram chạy trên cùng đầu vào. Mỗi hàng ghi năm lượt sau khi làm nóng, đơn vị mili giây (ms). Bảng này không chứa số đo của nhóm.</caption><thead><tr><th scope="col">Phiên bản</th><th scope="col">Luồng yêu cầu / thực tế</th><th scope="col">Năm lượt theo thứ tự chạy (ms)</th></tr></thead><tbody>
          <tr><th scope="row">Serial</th><td>1 / 1</td><td>119, 123, 120, 118, 121</td></tr>
          <tr><th scope="row">Atomic</th><td>8 / 4</td><td>42, 39, 40, 41, 38</td></tr>
          <tr><th scope="row">Local + Merge</th><td>8 / 4</td><td>33, 30, 90, 32, 31</td></tr>
        </tbody></table>
        <ol><li><strong>Tìm trung vị (median).</strong> Sắp dãy Serial thành 118, 119, <strong>120</strong>, 121, 123. Với năm lượt, giá trị đứng giữa là lượt thứ ba sau khi sắp. Làm tương tự được 40 ms cho Atomic và 32 ms cho Local. Một lượt bất thường như 90 ms ít kéo trung vị đi, nhưng vẫn phải giữ lại khi xem độ dao động.</li>
        <li><strong>Tính mức tăng tốc (speedup).</strong> Chia trung vị của Serial cho trung vị của bản đang xét. Atomic được 120 / 40 = <strong>3 lần</strong>. Local được 120 / 32 = <strong>3,75 lần</strong>. Các tỷ số chỉ mô tả cấu hình trong ví dụ.</li>
        <li><strong>Tính hiệu suất (efficiency).</strong> Lấy mức tăng tốc chia cho số luồng thực sự tham gia. Với 4 luồng, Atomic đạt 3 / 4 = <strong>75%</strong>, Local đạt 3,75 / 4 = <strong>93,75%</strong>. Nếu lấy 8 theo yêu cầu, ta sẽ đánh giá như thể có tám luồng đã làm việc. Bản Atomic hiện trả các bộ đếm. Khi đo thực tế, nhóm còn cần ghi số luồng ngay bên trong vùng song song của lượt đang đo.</li>
        <li><strong>Đọc cả độ dao động.</strong> Năm lượt Atomic nằm trong 38–42 ms, còn Local trải từ 30 tới 90 ms. Trong bảng này Local có trung vị thấp nhất, nhưng ở lượt 90 ms lại chậm hơn mọi lượt Atomic. Cần xem lại điều kiện chạy và đo thêm để biết mức dao động có lặp lại hay không.</li></ol>
        <details><summary>Tự thử. Nếu dùng đủ 8 luồng và Atomic có trung vị 30 ms, em giải thích sự thay đổi thế nào?</summary><p>So với mốc 120 ms, mức tăng tốc mới là 4 lần và hiệu suất là 4 / 8 = 50%. So với 4 luồng, chương trình hoàn thành sớm hơn (30 thay vì 40 ms), nhưng gấp đôi số luồng chỉ rút thêm 10 ms. Tranh cùng một bin là một giả thuyết có thể thử bằng hai phân phối dữ liệu. Các con số trên chưa xác định nguyên nhân. CTest đạt cho biết kết quả ở những ca được kiểm, còn kết luận về tốc độ phải dựa trên thời gian đo.</p></details>`
      },
      {
        id: 'experiment-design',
        title: 'Tách ca bắt lỗi khỏi trường hợp dùng để đo',
        html: `<table><caption>Chọn đầu vào theo lỗi hoặc câu hỏi cần trả lời</caption><thead><tr><th scope="col">Mục đích</th><th scope="col">Đầu vào</th><th scope="col">Cách đọc kết quả</th></tr></thead><tbody>
          <tr><th scope="row">Biên của giá trị và số bin</th><td>Dãy rỗng, 0/255, cặp 15/16 ở B=16, B=1 và B=256</td><td>Tính trước kết quả, rồi so từng bin, chiều dài mảng đếm và tổng N.</td></tr>
          <tr><th scope="row">Chia khi số phần tử ít hoặc không chia đều</th><td>N=2 với yêu cầu 4 luồng, N=5 với yêu cầu 4 luồng</td><td>Kiểm mọi phần tử được đếm một lần, kể cả khi có luồng không nhận lượt nào.</td></tr>
          <tr><th scope="row">Bin nóng khi đếm</th><td>Cả dãy bằng 0, sau đó thử Skewed và Uniform với nhiều seed</td><td>So với Serial từng bin, lặp nhiều lần và xem cả mô hình truy cập.</td></tr>
          <tr><th scope="row">Đo hiệu năng</th><td>Các kích thước N đã chọn, cùng vector, B, môi trường và mức luồng đã ghi</td><td>Sinh dữ liệu trước khi bấm giờ, rồi dùng cùng quy trình đo để so các thuật toán.</td></tr>
        </tbody></table>
        <p>Hai dãy có thể giống histogram nhưng khác cách gặp nhau theo thời điểm. Với <var>B</var> = 4, hai luồng nhận mỗi luồng bốn byte liên tiếp. Dãy <code>[0, 64, 128, 192, 0, 64, 128, 192]</code> cho cả hai luồng nhắm bin 0 ở lượt đầu. Dãy <code>[0, 64, 128, 192, 128, 192, 0, 64]</code> cho hai đích khác nhau ở lượt đầu. Cả hai dãy có kết quả <code>[2, 2, 2, 2]</code>. Đây là mô hình quan sát lượt đầu, có thể tự nhập tại <a href="#/compare">phòng so sánh</a>.</p>
        <p>Mở <a href="#/code/tests/contention"><code>test_generator_and_contention</code></a>. Hai lần dùng seed 2026 phải tạo cùng dãy trong ca thử. Seed 2027 trên bộ dữ liệu này được dùng để phát hiện bộ sinh bỏ qua seed. Sau đó ca thử mới đưa dãy đã sinh tới Serial và Atomic để so từng bin. Kiểm thử này giúp tìm lỗi sinh dữ liệu hoặc lỗi đếm. Muốn so tốc độ, cần bước đo riêng như trong <a href="#/lesson/distributions/benchmark">bảng ví dụ</a>.</p>`
      }
    ],
    summary: [
      'Uniform theo byte có thể cho xác suất theo bin khác nhau nếu bin có độ rộng khác nhau.',
      'Skewed cưỡng bức floor(0,9N) số 0. Phần còn lại có thể sinh thêm số 0 và những byte khác thuộc bin 0.',
      'Đầu vào, thứ tự, cấu hình và phạm vi đo phải được giữ hoặc ghi rõ khi diễn giải.'
    ],
    check: {
      question: 'Trong dãy Skewed N=11, B=16, hai byte sinh thêm là 1 và 16. Có bao nhiêu số 0, bin 0 đếm bao nhiêu?',
      answer: 'Bộ sinh giữ 9 số 0 theo floor(0,9 × 11). Hai giá trị sinh thêm đều khác 0, nhưng byte 1 vẫn thuộc khoảng 0–15, nên bin 0 có thêm một lượt và lên 10. Byte 16 đi vào bin 1.'
    },
    defense: {
      question: 'Vì sao em dùng cả Uniform lẫn Skewed và lưu seed?',
      answer: 'Em muốn xem bản Atomic phản ứng thế nào khi nhiều luồng tăng cùng một ô. Với Uniform, các byte có cơ hội trải ra nhiều bin. Với Skewed, em chủ động tạo nhiều số 0 để bin 0 nhận nhiều lượt. Em giữ seed để có thể tạo lại dãy khi cần, rồi dùng chính vector đã sinh cho từng thuật toán để hai bên đếm trên cùng dữ liệu.'
    },
    sources: [
      { path: '../BTL_MI4364_Histogram/src/generate_data.cpp', label: 'generate_data, Uniform 12–23 và Skewed 25–36' },
      { path: '../BTL_MI4364_Histogram/include/histogram.hpp', label: 'Hợp đồng seed và tham số của generator, dòng 29–34' },
      { path: '../BTL_MI4364_Histogram/tests/test_histogram.cpp', label: 'test_generator_and_contention, dòng 83–129' }
    ]
  },
  {
    id: 'code',
    number: 15,
    title: 'Đọc và giải thích mã nguồn Histogram',
    description: 'Truy vết từ hợp đồng API, qua CMake và các hàm triển khai, đến số đếm được kiểm bởi CTest.',
    minutes: 25,
    tv1: true,
    goals: [
      'Theo dấu một lời gọi từ tham số đầu vào đến vector kết quả.',
      'Xác định đoạn code trả lời mỗi câu hỏi về tính đúng và phạm vi tích hợp.',
      'Nhận ra khi một đoạn trích cần đối chiếu lại với tệp nguồn.'
    ],
    prerequisites: ['Đã đọc các chương Histogram, Serial và Atomic.'],
    sections: [
      {
        id: 'structure',
        title: 'Tệp nào trả lời câu hỏi nào?',
        html: `<p>Giả sử bạn mở dự án lần đầu và muốn gọi bản Atomic. Hãy mở <code>include/histogram.hpp</code> để biết phải đưa vào kiểu mảng nào, số bin hợp lệ là bao nhiêu và hàm trả kiểu gì. Sau đó mở phần thân hàm để xem vì sao có hai luồng vẫn đếm đúng. Tệp khai báo cho ta cách gọi, còn tệp <code>.cpp</code> giải thích cách làm. <a href="#/code">Code Explorer</a> giữ nguyên dòng mã và có chú thích để đi theo thứ tự đó.</p>
        <table><caption>Bản đồ mã nguồn khảo sát ngày 22/11/2026</caption><thead><tr><th scope="col">Tệp</th><th scope="col">Đọc gì?</th><th scope="col">Câu hỏi bảo vệ</th></tr></thead><tbody>
          <tr><td><a href="#/code/header/api"><code>include/histogram.hpp</code></a></td><td>Kiểu <code>Counts</code>, chọn phân phối, chữ ký các hàm.</td><td>Kiểu byte và kiểu bộ đếm khác nhau thế nào?</td></tr>
          <tr><td><a href="#/code/serial/histogram-serial"><code>src/histogram_serial.cpp</code></a></td><td>Kiểm <var>B</var>, tạo B ô 0, ánh xạ rồi tăng từng ô.</td><td>Khi nào ném lỗi, khi nào trả vector số 0?</td></tr>
          <tr><td><a href="#/code/atomic/histogram-atomic"><code>src/histogram_atomic.cpp</code></a></td><td>Kiểm số luồng yêu cầu, chia chỉ số, tăng ô chung bằng Atomic.</td><td>Vì sao bảo vệ <code>counts[bin]</code> dù <code>bin</code> riêng?</td></tr>
          <tr><td><a href="#/code/generator/generate-data"><code>src/generate_data.cpp</code></a></td><td>Dùng seed để tạo dãy theo phân phối đều hoặc lệch.</td><td>Vì sao dãy Skewed có thể có nhiều hơn số 0 mà ta đặt sẵn?</td></tr>
          <tr><td><a href="#/code/tests/check-counts"><code>tests/test_histogram.cpp</code></a></td><td><code>check_counts</code> so đáp án theo từng bin và kiểm tổng.</td><td>Test nào phát hiện lỗi công thức khi cả hai thuật toán cùng sai?</td></tr>
          <tr><td><a href="#/code/cmake/build"><code>CMakeLists.txt</code></a></td><td>Chỉ ra thư viện gồm tệp nào, cách liên kết OpenMP và chương trình dùng để kiểm thử.</td><td><code>test_histogram</code> và <code>histogram_correctness</code> là hai tên dùng ở hai bước nào?</td></tr>
        </tbody></table>`
      },
      {
        id: 'trace',
        title: 'Theo một ca kiểm thử từ lời gọi đến kết quả',
        html: `<p>Cho mảng <code>[0, 15, 16, 255]</code>, <var>B</var> = 16. Theo header, hàm nhận vector byte tham chiếu hằng và trả <code>Counts</code>. Serial tạo 16 bộ đếm rồi tăng bin 0 hai lần, bin 1 một lần và bin 15 một lần. Atomic thay cơ chế thực hiện các lượt. Cả hai phải trả cùng kết quả từng bin, kể cả khi yêu cầu bốn luồng và runtime tạo đội nhỏ hơn.</p>
        <p>Trong <code>test_hand_calculated_cases</code>, dòng 51–55 tạo sẵn đáp án cho ca này. <code>check_counts</code> dòng 20–35 đòi vector Serial khớp đáp án, tổng bằng kích thước đầu vào và vector Atomic khớp đáp án với 1, 2, 4 luồng yêu cầu. Đối chiếu từng cột phát hiện lỗi mà tổng bằng 4 vẫn có thể che mất.</p>
        <div class="flow" role="img" aria-label="Đáp án tính tay đi vào check_counts rồi đối chiếu Serial và Atomic"><span>Đáp án tính tay</span><span aria-hidden="true">→</span><span>check_counts</span><span aria-hidden="true">→</span><span>So từng bin của Serial và Atomic</span></div>
        <p>Thử đổi <var>B</var> thành 0, giữ mảng cũ. Cả hai hàm đếm sẽ ném ngoại lệ trước khi tạo vector vì chưa có một ô đếm hợp lệ. Trái lại, mảng rỗng với <var>B</var> hợp lệ đi qua bước tạo đủ ô, bỏ qua vòng quét và trả toàn số 0.</p>
        <p><a href="#/code/tests/invalid"><code>test_invalid_arguments</code></a> thử Serial với <var>B</var> = 0, Atomic với <var>B</var> = 257 và Atomic với yêu cầu 0 luồng. Ở mỗi lượt, <code>rejected</code> bắt đầu bằng <code>false</code>. Nếu hàm ném đúng <code>std::invalid_argument</code>, khối <code>catch</code> đặt cờ thành <code>true</code> và phép kiểm đi qua. Nếu hàm trả bình thường, cờ vẫn là <code>false</code> và <code>require</code> báo lỗi. Nếu phát sinh một ngoại lệ chuẩn khác, nó đi qua khối bắt lỗi cục bộ tới <code>main</code>. Trong hai trường hợp sai, chương trình kiểm thử trả mã 1 để CTest ghi nhận thất bại.</p>`
      },
      {
        id: 'build-status',
        title: 'Kiểm tra phạm vi tích hợp bằng CMake',
        html: `<p class="evidence"><strong>Trích mã dự án đã xác minh.</strong> <code>CMakeLists.txt</code>, khai báo targets và CTest, dòng 12–24.</p>
        <pre><code>add_library(histogram
    src/histogram_serial.cpp
    src/histogram_atomic.cpp
    src/generate_data.cpp
)
target_include_directories(histogram PUBLIC include)
target_link_libraries(histogram PUBLIC OpenMP::OpenMP_CXX)

# Đăng ký bài kiểm tra tính đúng để chạy bằng ctest.
enable_testing()
add_executable(test_histogram tests/test_histogram.cpp)
target_link_libraries(test_histogram PRIVATE histogram)
add_test(NAME histogram_correctness COMMAND test_histogram)</code></pre>
        <p>Đọc ba tên theo thứ tự biên dịch rồi chạy. CMake lấy ba tệp <code>.cpp</code> để tạo thư viện <code>histogram</code>. Target <code>test_histogram</code> tạo chương trình kiểm thử và liên kết chương trình với thư viện. Khi gọi CTest, tên ca <code>histogram_correctness</code> trỏ tới lệnh chạy <code>test_histogram</code>. Con số 1/1 nói có một mục đăng ký đã đạt. Muốn biết mục đó kiểm những gì, mở <code>main</code> trong tệp kiểm thử.</p>
        <p>Kế hoạch giao Local + Merge cho TV2 và tích vô hướng cùng công cụ đo cho TV3. Khi nhận mã mới, hãy bắt đầu bằng câu hỏi “chương trình đã biên dịch và gọi tới hàm mới bằng đường nào?”. Chỉ thấy một tệp nằm trong <code>src</code> chưa đủ. Hãy tìm khai báo trong CMake rồi đến lời gọi và phép kiểm đầu ra trong chương trình tương ứng. Danh sách trên xác nhận phần nền tảng TV1 của bản đang khảo sát.</p>`
      },
      {
        id: 'explain',
        title: 'Giải thích một đoạn mã khi bảo vệ',
        html: `<ol>
          <li><strong>Nêu hợp đồng.</strong> Ví dụ với Atomic, dữ liệu là byte, <var>B</var> trong 1–256, số luồng yêu cầu dương và kết quả có <var>B</var> bộ đếm.</li>
          <li><strong>Chọn khối quyết định tính đúng.</strong> Tại <code>histogram_atomic.cpp</code> dòng 27–35, phân biệt ba việc gồm chia lượt, tính bin và cập nhật điểm chung. Nói thêm mảng được trả sau khi mọi lượt đã hoàn tất.</li>
          <li><strong>Nêu phép kiểm độc lập.</strong> Dùng ca tính tay ở ranh giới rồi mở test đối chiếu cả vector.</li>
          <li><strong>Chỉ phạm vi kết luận.</strong> Kết quả test nói về đầu ra trên ca đã chạy. Hiệu năng cần dữ liệu đo và bối cảnh cấu hình.</li>
        </ol>
        <p>Để tập, hãy <a href="#/code/atomic/histogram-atomic">mở hàm Atomic</a> rồi thử giải thích hai dòng cuối vòng lặp mà chưa mở chú thích. Qua <a href="#/race">mô phỏng</a> để kiểm xem lời giải thích có dự đoán đúng lần ghi bị mất hay không, sau đó thử một <a href="#/oral/atomic">câu vấn đáp</a>. Mỗi đoạn mã nguyên văn có đường dẫn, số dòng và mốc chụp. Nếu mã dự án thay đổi, hãy đọc lại tệp gốc trước khi dùng số dòng để trình bày.</p>`
      }
    ],
    summary: [
      'Header cho hợp đồng, source giải thích cách tính, CMake xác nhận tích hợp, test cung cấp phép kiểm.',
      'Truy vết từ ví dụ tính tay đến từng bin để kiểm giả định và cả lỗi ở trường hợp biên.',
      'Chỉ đánh giá trạng thái triển khai qua mã, đường build và phép kiểm phù hợp với mốc khảo sát.'
    ],
    check: {
      question: 'Nếu xuất hiện histogram_local.cpp trong thư mục src nhưng chưa được gọi từ target hoặc test, có thể nói cả ba bản đã được kiểm bởi CTest hiện tại không?',
      answer: 'Tệp mới cho thấy đã có phần triển khai để đọc. Muốn xác nhận CTest kiểm bản đó, hãy tìm trong CMake cách tệp được biên dịch, rồi tìm lời gọi và phép đối chiếu đầu ra trong chương trình kiểm thử.'
    },
    defense: {
      question: 'Em sẽ mở những tệp và dòng nào để giải thích bản Atomic đếm đúng các byte sát ranh giới bin?',
      answer: 'Em bắt đầu từ histogram.hpp để chỉ quy tắc chia bin. Sau đó ở histogram_atomic.cpp, em sẽ chỉ vòng lặp và dòng Atomic, vì mỗi byte phải được đọc đúng một lần và mỗi phép tăng phải có hiệu lực. Với B bằng 16, em lấy ca [0, 15, 16, 255] ở tests/test_histogram.cpp, giải thích vì sao 15 và 16 thuộc hai bin khác nhau, rồi mở check_counts để chỉ nơi so cả vector kết quả.'
    },
    sources: [
      { path: '../BTL_MI4364_Histogram/include/histogram.hpp', label: 'Giao diện công khai và hợp đồng dữ liệu' },
      { path: '../BTL_MI4364_Histogram/tests/test_histogram.cpp', label: 'check_counts và ca đáp án tính tay, dòng 20–35, 51–55' },
      { path: '../BTL_MI4364_Histogram/CMakeLists.txt', label: 'Thư viện histogram, executable test và CTest, dòng 12–24' },
      { path: 'SOURCE_MAPPING.md', label: 'Mốc khảo sát và trạng thái các phần TV1, TV2, TV3' }
    ]
  }
);
