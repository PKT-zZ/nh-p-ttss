'use strict';

window.MI_TV1_DEFENSE = {
  agenda: [
    {
      time: '0:00–0:40',
      title: 'Đề bài và phần việc của em',
      say: 'Nhóm em làm hai bài. Với tích vô hướng, kết quả là một số. Với Histogram, kết quả là một dãy bộ đếm. Em phụ trách phần nền của Histogram. Em xin đi từ một ví dụ nhỏ đến đúng dòng mã mà hai luồng có thể cùng ghi, rồi chỉ ra cách em kiểm tra kết quả.'
    },
    {
      time: '0:40–1:35',
      title: 'Từ bốn byte đến bản Serial',
      say: 'Giả sử có bốn byte 0, 15, 16 và 255. Nếu chia thành 16 khoảng thì 0 và 15 cùng thuộc khoảng đầu, 16 vừa bước sang khoảng kế tiếp, còn 255 nằm ở khoảng cuối. Trong bản tuần tự, em tạo 16 ô đếm bằng 0 rồi đi qua bốn byte. Em biết trước kết quả này nên có thể dùng nó để kiểm tra cả quy tắc chia bin lẫn mã đếm.'
    },
    {
      time: '1:35–2:40',
      title: 'Vì sao em dùng Atomic?',
      say: 'Khi chia việc, em giao mỗi chỉ số đầu vào cho một luồng. Giả sử luồng này đọc byte 0 và luồng kia đọc byte 15. Cả hai đều tính ra bin 0. Nếu cả hai cùng đọc bộ đếm khi nó còn bằng 0, mỗi luồng có thể ghi về 1 và mình mất một lượt tăng. Vì vậy, trong histogram_atomic, em đặt chỉ thị Atomic ngay trước phép cộng vào counts[bin]. Hai luồng vẫn tự đọc byte và tính bin của mình.'
    },
    {
      time: '2:40–3:40',
      title: 'Em biết mình đã đếm đúng bằng cách nào?',
      say: 'Em chọn những ca mà em biết lỗi sẽ lộ ở đâu. Với 5 phần tử chia cho 2 luồng, em đặt phần tử cuối ở một bin riêng. Nếu chương trình bỏ sót phần dư, bin đó sẽ thiếu một lượt. Em còn so từng ô với đáp án tính tay, vì một phần tử bị đếm nhầm sang bin bên cạnh vẫn làm tổng bằng 5. Với mảng lớn, em cho Serial và Atomic đếm cùng một dãy rồi so hai kết quả.'
    },
    {
      time: '3:40–5:00',
      title: 'Phần của em nối với hai bạn thế nào?',
      say: 'Theo thiết kế của bạn thứ hai, mỗi luồng có một dãy bộ đếm riêng. Các luồng đếm xong mới cộng từng cột để ra Histogram chung. Bạn thứ ba cũng gộp kết quả khi tính tích vô hướng, nhưng mỗi phần chỉ góp một tổng. Nếu thầy hỏi cách nào nhanh hơn, em cần xem số đo trên cùng dữ liệu, từ lúc khởi tạo đến khi có kết quả. Bộ kiểm thử hiện có cho em căn cứ về tính đúng của phần TV1.'
    }
  ],

  profiles: [
    {
      title: 'TV1 · Đếm tuần tự, đếm song song và kiểm tra kết quả',
      points: [
        'Bắt đầu ở include/histogram.hpp để xem hai hàm đếm nhận gì và trả gì. Mở tiếp src/histogram_serial.cpp để thấy một byte đi vào bin nào, rồi tìm lại chính phép tăng đó trong src/histogram_atomic.cpp.',
        'Hai hàm nhận mảng byte và số bin B từ 1 đến 256. Dù mảng rỗng, kết quả vẫn có B ô bằng 0. Atomic còn kiểm tra số luồng yêu cầu phải dương và số phần tử phải biểu diễn được bằng kiểu chỉ số của vòng lặp.',
        'Mỗi luồng giữ chỉ số i và tự tính bin. Các luồng cùng đọc data và cùng nhìn thấy mảng counts. Vì hai chỉ số i khác nhau vẫn có thể cho cùng bin, phép ghi counts[bin] cần được bảo vệ. Khi hàm trả kết quả, mọi luồng đã xong phần đếm.',
        'CMake tạo chương trình kiểm thử có tên test_histogram. CTest đăng ký chương trình ấy dưới tên ca histogram_correctness. Theo kế hoạch thí nghiệm A, TV1 giữ B = 256, thay đổi kích thước N ở ba mức sau khi chạy thử và đo với cả dữ liệu đều lẫn dữ liệu lệch.'
      ],
      example: 'Thử đọc test_loop_partitioning với dãy [0, 1, 15, 255, 16] và 16 bin. Ba số đầu thuộc bin 0, số 255 thuộc bin 15, số 16 thuộc bin 1. Hãy chỉ ra ô nào sẽ thiếu nếu vòng lặp dừng sớm một lượt.',
      links: [
        { label: 'Mở hàm Atomic', href: '#/code/atomic/histogram-atomic' },
        { label: 'Áp dụng bốn bước PCAM', href: '#/lesson/atomic/pcam' },
        { label: 'Đọc ca kiểm thử', href: '#/code/tests/check-counts' },
        { label: 'Quan sát hai lượt tăng', href: '#/race' }
      ]
    },
    {
      title: 'TV2 · Mỗi luồng đếm riêng, sau đó gộp kết quả',
      points: [
        'Theo kế hoạch, TV2 viết Local + Merge và tích hợp vào bộ kiểm thử chung. Mã trong dự án hiện có hai hàm đếm của TV1. Bài Local trên website giải thích thiết kế của TV2 qua một ví dụ giảng dạy.',
        'Trong khi quét mảng, luồng nào chỉ tăng các ô của luồng ấy. Hai byte cùng giá trị vẫn được đếm riêng nếu hai luồng xử lý chúng. Trước khi cộng các hàng, chương trình phải đợi tất cả các hàng được ghi xong.',
        'Khi nhận mã của TV2, hãy chạy ca tính tay trên cả ba phiên bản và so từng ô. Thử thêm trường hợp có ít phần tử hơn số luồng và trường hợp nhiều byte bằng 0. Dù chia việc theo cách nào, mỗi byte vẫn phải đóng góp đúng một lần.',
        'Với T luồng và B bin, phần đếm riêng cần T × B ô và còn tốn thời gian cộng các hàng. Để khảo sát chi phí ấy trong thí nghiệm B, TV2 giữ N lớn, giữ cùng số luồng cho các bản song song và lần lượt thử 16, 64, 256 bin.'
      ],
      example: 'Giả sử hai luồng đếm được [2, 0, 1, 0] và [1, 0, 2, 1]. Cột đầu có 2 + 1 = 3, cột thứ ba có 1 + 2 = 3. Cộng nốt hai cột còn lại ta được [3, 0, 3, 1], vừa đủ 7 phần tử.',
      links: [
        { label: 'Bài Local + Merge', href: '#/lesson/local' },
        { label: 'So sánh ba cách đếm', href: '#/compare' },
        { label: 'Quan sát cách chia việc', href: '#/threads' }
      ]
    },
    {
      title: 'TV3 · Tích vô hướng và cách đo thời gian',
      points: [
        'TV3 phụ trách bài chung về tích vô hướng và chương trình chạy các phép đo. Thư mục mã đang dùng để ôn chưa có hai thành phần này hoặc tệp kết quả đo. Ví dụ dưới đây giúp bạn theo dõi cách tính dự kiến.',
        'Hai vector byte có cùng số phần tử. Ở vị trí i, chương trình nhân hai byte cùng chỉ số rồi cộng vào tổng 64 bit. Theo thiết kế, một toán hạng được chuyển sang uint64_t trước khi nhân. Bản song song đặt sum ban đầu bằng 0 và dùng reduction(+:sum) để cộng các tổng riêng vào kết quả.',
        'Hai byte 255 cho tích 65.025, lớn hơn giá trị một byte có thể chứa. Ca một phần tử này kiểm được kiểu dữ liệu và phép nhân. Khi tăng N, còn phải kiểm tra tổng của tất cả các tích có nằm trong giới hạn 64 bit hay không.',
        'Trong thí nghiệm C, TV3 đo các cách tính tích vô hướng. Kế hoạch yêu cầu chạy làm nóng rồi ghi ít nhất năm lượt cho mỗi cấu hình. Nhóm dùng cùng dữ liệu, ghi số luồng thực tế và tính thời gian đến khi có kết quả cuối. Khâu sinh dữ liệu và ghi tệp được tính riêng.'
      ],
      example: 'Với A = [2, 3, 1] và B = [4, 1, 6], hai cặp đầu đóng góp 8 + 3 = 11, cặp cuối đóng góp 6. Dù hai luồng hoàn thành theo thứ tự nào, kết quả nguyên vẫn là 17.',
      links: [
        { label: 'Bài chung và phân công', href: '#/lesson/overview/scope' },
        { label: 'Theo dõi ví dụ C++ với reduction', href: '#/lesson/openmp/dot-product' },
        { label: 'Tập đọc bảng thời gian', href: '#/lesson/distributions/benchmark' }
      ]
    }
  ],

  drills: [
    {
      question: 'Em đã giao hai đoạn mảng khác nhau cho hai luồng. Vậy tại sao vẫn cần Atomic?',
      answer: 'Hai luồng đọc hai vị trí khác nhau, nhưng giá trị ở đó có thể thuộc cùng một bin. Ví dụ, với 4 bin thì cả 7 và 30 đều làm tăng counts[0]. Em chỉ cần bảo vệ phép cộng vào ô đó. Việc đọc byte và tính chỉ số bin vẫn làm riêng được.',
      followUp: 'Nếu thay Atomic bằng một khối Critical bao quanh phép tăng, kết quả và thời gian có thể thay đổi thế nào?',
      explanation: 'Nếu mọi phép tăng đều đi qua cùng vùng Critical thì vẫn đếm đúng. Nhưng khi hai luồng tăng hai bin khác nhau, chúng cũng phải lần lượt vào vùng đó. Atomic diễn đạt chính xác yêu cầu bảo vệ một ô. Muốn so thời gian của hai cách, em cần đo trên cùng dữ liệu.'
    },
    {
      question: 'Cả Serial lẫn Atomic đều trả về tổng bằng N. Bằng chứng đó đã đủ để nói chương trình đếm đúng chưa?',
      answer: 'Em còn phải xem từng bin. Nếu đáp án là [2, 1, 0, 2] mà chương trình trả [1, 2, 0, 2], tổng vẫn bằng 5 vì một lượt chỉ bị chuyển nhầm ô. Trong check_counts, em so với vector đã tính tay. Sau đó em mới dùng bản tuần tự đã kiểm làm mốc cho những dãy lớn.',
      followUp: 'Em mở tệp nào để chỉ ra một ca kiểm lỗi ở ranh giới bin?',
      explanation: 'Trong tests/test_histogram.cpp, test_hand_calculated_cases dùng dãy [0, 15, 16, 255]. Với B = 16, giá trị 15 còn ở bin 0, còn 16 vừa sang bin 1. Vector đáp án ghi trực tiếp số lượt mong đợi ở từng ô.'
    },
    {
      question: 'Hàm nhận data qua const&. Nếu một luồng bên ngoài vẫn sửa mảng, em có thể đọc an toàn không?',
      answer: 'Em chỉ được đọc qua tham chiếu const& trong hàm này. Một luồng khác vẫn có thể ghi vào cùng mảng qua tham chiếu khác. Vì vậy, em cần bên gọi giữ mảng ổn định suốt lần đếm hoặc phối hợp việc đọc và ghi.',
      followUp: 'Nếu một luồng đọc counts[0] giữa lúc các luồng kia đang cập nhật thì cần lưu ý gì?',
      explanation: 'Đọc thường cùng lúc với một phép ghi Atomic vào đúng ô vẫn có thể gây data race. Để lấy kết quả cuối, cách đơn giản là đọc sau khi mọi luồng hoàn tất.'
    },
    {
      question: 'Đầu vào chỉ cần một byte cho mỗi giá trị. Vì sao mỗi ô đếm lại dùng 64 bit?',
      answer: 'Một byte cho em biết phần tử có giá trị nào. Một ô đếm lại trả lời có bao nhiêu phần tử rơi vào đó. Nếu cả mảng gồm các số 0 thì riêng ô đầu đã phải chứa được N.',
      followUp: 'Giới hạn của chỉ số bin khác gì giới hạn int64_t của vòng lặp?',
      explanation: 'Chỉ số bin chọn một trong B ô kết quả. Chỉ số i lại chạy qua N vị trí của mảng đầu vào. Điều kiện về int64_t kiểm tra khả năng biểu diễn N trước khi ép kiểu.'
    },
    {
      question: 'Khi chuyển từ Atomic sang Local + Merge, phần nào trong cách thiết kế PCAM thay đổi rõ nhất?',
      answer: 'Em sẽ bắt đầu ở bước Communication, tức cách các phần việc góp kết quả cho nhau. Với Atomic, mỗi luồng cộng ngay vào ô chung. Với Local, luồng ghi riêng suốt lúc đếm và chỉ cần kết hợp các hàng ở cuối. Mình vẫn có thể giao những đoạn đầu vào như trước.',
      followUp: 'Nếu đổi lịch phân công từ tĩnh sang động thì bước PCAM nào chịu tác động trực tiếp?',
      explanation: 'Mapping là bước giao việc cho luồng. Với lịch động, việc luồng nào nhận nhóm lượt lặp kế tiếp còn tùy luồng nào rảnh.'
    },
    {
      question: 'Giả sử vòng đếm dùng omp for nowait. Một luồng bắt đầu gộp ngay trong vùng parallel. Điều gì có thể xảy ra?',
      answer: 'Luồng gộp có thể đọc một hàng khi luồng sở hữu hàng vẫn đang đếm. Em bỏ nowait để mọi luồng chờ nhau ở cuối vòng, hoặc đưa phần gộp ra sau vùng parallel. Chỉ dùng single để chọn người gộp thì chưa bảo đảm lúc bắt đầu đọc, mọi hàng đã xong.',
      followUp: 'Nếu chia phần gộp cho nhiều luồng, làm sao tránh hai luồng cùng ghi một ô kết quả?',
      explanation: 'Có thể chia theo cột. Mỗi luồng nhận một số bin đầu ra và tự cộng các hàng ở những cột mình phụ trách.'
    },
    {
      question: 'Nếu TV2 vừa gửi histogram_local.cpp, khi nào em có thể nói cả ba cách đếm đã tích hợp?',
      answer: 'Em xem hàm có cùng quy tắc chia bin không, CMake có đưa tệp vào bản biên dịch không, rồi tìm ca kiểm thử thực sự gọi hàm. Em chạy cả ba bản trên ca tính tay và so từng ô, đặc biệt ở phần tử cuối khi N không chia hết cho số luồng.',
      followUp: 'Nếu cả ba bản cùng mắc lỗi chia bin ở ranh giới thì phép đối chiếu nào phát hiện được?',
      explanation: 'Hãy dùng đáp án tính bằng tay, chẳng hạn 15 và 16 nằm ở hai bin khác nhau khi B = 16. So ba kết quả với nhau sẽ bỏ lọt một lỗi chung.'
    },
    {
      question: 'Với hai vector [255, 2] và [255, 7], em kiểm tra được điều gì bằng cách tính tay?',
      answer: 'Em nhân đúng từng cặp rồi cộng lại, được 255 × 255 + 2 × 7 = 65.039. Nếu chứa tích hay tổng trong kiểu byte thì ca này sẽ lộ lỗi. Em dùng đáp án tính tay ấy để kiểm cả bản tuần tự lẫn bản dùng reduction.',
      followUp: 'Vì sao sum ban đầu vẫn phải bằng 0 khi dùng reduction(+:sum)?',
      explanation: 'OpenMP cộng các kết quả riêng vào giá trị ban đầu của sum. Nếu ban đầu là 5, ví dụ này sẽ cho 65.044.'
    },
    {
      question: 'Một bạn chỉ đo vòng quét của Local, bạn khác đo từ khi Serial khởi tạo bộ đếm. Em sẽ xử lý hai con số đó thế nào?',
      answer: 'Em cần đo lại cho hai bên cùng làm xong một việc. Với Histogram, em bắt đầu trước khi tạo bộ đếm và dừng khi đã có đủ các bin cuối cùng, kể cả phần gộp của Local. Thời gian riêng của vòng quét vẫn có ích nếu muốn tìm bước nào tốn nhiều thời gian.',
      followUp: 'Em sinh đầu vào và ghi tệp kết quả vào lúc nào?',
      explanation: 'Em sinh dãy trước khi bấm giờ, dùng lại chính dãy ấy cho các bản rồi ghi kết quả sau khi dừng đồng hồ.'
    },
    {
      question: 'Ví dụ minh họa. Trung vị của Serial là 120 ms, của bản song song là 40 ms. Em yêu cầu 8 luồng, thực tế có 4. Em tính hiệu suất thế nào?',
      answer: 'Nếu hai bản dùng cùng dữ liệu, cùng phạm vi đo và đã cho kết quả đúng, em lấy 120 chia 40 được mức tăng tốc 3 lần. Có 4 luồng thực sự làm việc nên hiệu suất là 3/4, tức 75%. Em ghi cả số yêu cầu lẫn số thực tế để người khác tính lại được.',
      followUp: 'Nếu một cấu hình có trung vị thấp hơn nhưng thời gian dao động nhiều, em kết luận thế nào?',
      explanation: 'Em xem từng lượt đo và độ dao động, chẳng hạn khoảng từ nhỏ nhất đến lớn nhất. Nếu cần, em đo lại cùng điều kiện trước khi khẳng định một phương án nhanh ổn định.'
    }
  ],

  readiness: [
    'Chọn một byte trong ví dụ và chỉ đúng tệp, hàm, dòng tính bin, dòng cần Atomic và ca kiểm thử liên quan.',
    'Tính Histogram của một dãy có giá trị sát biên. Tự đưa ra hai kết quả khác nhau nhưng cùng có tổng bằng N.',
    'Áp dụng bốn bước PCAM nếu đổi từ mảng rải đều sang mảng toàn số 0. Giải thích phần nào có thể giữ và phần nào đáng thử lại.',
    'Tính tích vô hướng của hai dãy ngắn, rồi giải thích bằng lời vì sao gộp một tổng khác với gộp B ô đếm.',
    'Đọc một bảng thời gian, tính mức tăng tốc theo Serial và hiệu suất theo số luồng thực tế. Chỉ rõ con số lấy từ phép đo hay ví dụ.'
  ]
};
