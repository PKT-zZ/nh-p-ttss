// Học liệu Giai đoạn 1. Các mã mục ổn định để giữ tiến độ khi mở rộng ngân hàng.
window.MI_PRACTICE = {
  quizzes: [
    {
      id: 'overview-api', lesson: 'overview',
      question: 'Serial và Atomic cùng nhận mảng byte và B = 16. Nếu mảng rỗng, hai hàm trả kết quả gì?',
      options: [
        'Mỗi hàm trả 256 bộ đếm vì đầu vào là mảng byte.',
        'Cả hai trả 16 bộ đếm 64 bit, mỗi ô bằng 0.',
        'Atomic trả một hàng bộ đếm cho mỗi luồng.',
        'Cả hai trả tỷ lệ phần trăm của từng bin.'
      ],
      correct: 1,
      explanations: [
        'Một byte có 256 giá trị có thể nhận. Tham số B mới quyết định cần bao nhiêu ô để đếm các nhóm giá trị đó.',
        'Cả hai hàm tạo một vector gồm B số 0 trước khi duyệt mảng. Mảng rỗng nên vòng lặp không tăng ô nào. Header đặt tên Counts cho kiểu vector<uint64_t>.',
        'Các luồng của bản Atomic cùng tăng những ô trong một vector duy nhất. Việc mỗi luồng giữ một hàng riêng là thiết kế Local + Merge.',
        'Mỗi bin lưu số phần tử thuộc khoảng của nó. Với mảng rỗng, cả 16 bộ đếm đều bằng 0.'
      ]
    },
    {
      id: 'overview-integration', lesson: 'overview',
      question: 'Bạn mở CMakeLists.txt và thấy thư viện histogram lấy ba tệp Serial, Atomic và bộ sinh dữ liệu. CMake cũng tạo test_histogram và đăng ký histogram_correctness. Bạn có thể xác nhận điều gì?',
      options: [
        'Local + Merge nằm trong thư viện vì bản thảo PCAM mô tả cách gộp.',
        'CTest đã chạy Dot Product vì bài này thuộc phần việc TV3.',
        'find_package(OpenMP) tạo chương trình đo hiệu năng cho nhóm.',
        'Bản mã có Serial, Atomic, bộ sinh dữ liệu và chương trình kiểm thử Histogram. Muốn xác nhận các phần còn lại, cần xem mã và cách nhóm tích hợp chúng.'
      ],
      correct: 3,
      explanations: [
        'Bản thảo cho biết cách nhóm muốn làm. Danh sách tệp của thư viện mới cho biết những phần nào được đưa vào lần biên dịch này.',
        'Tài liệu phân công cho biết ai làm Dot Product. Trong bản đang xét, CMake và mã kiểm thử chưa cho thấy ca nào gọi phần đó.',
        'find_package(OpenMP) tìm hỗ trợ OpenMP cho trình biên dịch và quá trình liên kết. Một chương trình đo còn cần đoạn mã gọi thuật toán và ghi thời gian.',
        'test_histogram là chương trình được CMake tạo từ tệp kiểm thử. histogram_correctness là tên bài kiểm tra mà CTest dùng để gọi chương trình đó.'
      ]
    },
    {
      id: 'overview-evidence', lesson: 'overview',
      question: 'README ghi rằng lần chạy CTest ngày 20/11/2026 đạt 1/1. Nếu giảng viên hỏi kết quả này chứng minh được gì, em trả lời thế nào?',
      options: [
        'Các ca tính đúng đã chạy thành công trên môi trường ghi trong README. Muốn so tốc độ, nhóm cần phép đo riêng.',
        'Atomic đúng trên mọi đầu vào vì CTest đã thử mọi khả năng.',
        'Bản Atomic đã chạy nhanh hơn vì dùng cấu hình Release.',
        'Dự án chỉ có một tình huống kiểm thử vì CTest báo 1/1.'
      ],
      correct: 0,
      explanations: [
        'Lần chạy đối chiếu các kết quả Histogram trên những ca đã viết. Để biết nhanh hơn bao nhiêu, benchmark cần đo trên cùng dữ liệu và cùng phạm vi.',
        'Bộ kiểm thử chọn những ca có khả năng làm lộ lỗi, như byte sát ranh giới hoặc nhiều lượt cùng tăng bin 0. Tính đúng tổng quát còn cần lập luận về thuật toán.',
        'Release cho phép trình biên dịch tối ưu mã. Hai bản có thể hưởng lợi khác nhau, nên cần đo thời gian trên cùng máy.',
        'CTest đếm theo mục đã đăng ký. Mục histogram_correctness gọi một chương trình có nhiều hàm kiểm thử.'
      ]
    },
    {
      id: 'overview-fair-input', lesson: 'overview',
      question: 'TV1 và TV3 chuẩn bị đo thời gian tính Histogram của Serial và Atomic. Họ nên sinh và dùng mảng byte như thế nào?',
      options: [
        'Sinh Uniform cho Serial và Skewed cho Atomic, giữ cùng N.',
        'Đo cả bước sinh mảng cho Atomic vì bản này chạy nhiều luồng.',
        'Sinh mảng một lần trước khi bấm giờ rồi đưa đúng mảng đó và cùng B cho cả hai bản.',
        'Dùng cùng seed nhưng đo mỗi bản trên một máy.'
      ],
      correct: 2,
      explanations: [
        'Skewed có nhiều số 0 nên Atomic có thể tập trung cập nhật một ô đếm. Khi mỗi bản nhận một phân phối khác nhau, khó biết chênh lệch đến từ thuật toán hay dữ liệu.',
        'Thời gian của một bản tập hợp thêm công việc mà bản kia không phải tính. Nếu muốn so cả quy trình, hãy áp dụng cùng phạm vi đo cho cả hai.',
        'Cùng một mảng nghĩa là cùng giá trị và thứ tự. Theo kế hoạch, đồng hồ của mỗi bản bắt đầu ngay trước khi khởi tạo bộ đếm và dừng khi có Histogram cuối.',
        'Seed giúp lặp lại cách sinh dữ liệu trong môi trường tương thích. Hai máy có thể khác bộ xử lý, bộ nhớ, tải nền và thư viện.'
      ]
    },
    {
      id: 'parallel-shared-input', lesson: 'parallel',
      question: 'Hai luồng chỉ đọc mảng byte và mỗi luồng đọc ở một chỉ số khác nhau. Nếu bỏ đồng bộ, hai luồng vẫn có thể xung đột ở chỗ nào?',
      options: [
        'Ở biến i vì cả hai luồng đều dùng tên i.',
        'Ở phép chia nguyên vì cả hai luồng đều dùng cùng công thức tính bin.',
        'Ở một ô đếm chung mà cả hai cùng tăng.',
        'Ở mảng đầu vào vì mọi vùng nhớ dùng chung đều cần khóa.'
      ],
      correct: 2,
      explanations: [
        'Mỗi luồng có biến chỉ số riêng khi OpenMP phân chia lượt lặp. Cùng một tên trong mã có thể chỉ các biến khác nhau lúc chạy.',
        'Hai luồng có thể tính cùng một số bin mà vẫn an toàn, vì mỗi lượt giữ kết quả tính trong biến cục bộ. Xung đột xuất hiện khi chúng dùng số đó để ghi vào cùng một ô.',
        'Với B = 4, byte 7 và byte 30 đều vào bin 0. Hai chỉ số đọc khác nhau vẫn dẫn hai luồng đến cùng địa chỉ counts[0].',
        'Nhiều luồng có thể đọc cùng một vùng nhớ nếu trong lúc đó vùng ấy không bị thay đổi. Ở đây mảng đếm mới là nơi có ghi.'
      ]
    },
    {
      id: 'parallel-model', lesson: 'parallel',
      question: 'Cách chia việc nào khớp với bản Histogram Atomic của nhóm?',
      options: [
        'Các luồng trong cùng tiến trình thực hiện cùng phép ánh xạ trên những phần tử đầu vào khác nhau.',
        'Mỗi tiến trình trên một máy khác nhau giữ bản sao mảng rồi chuyển thông điệp qua mạng.',
        'Mỗi luồng đảm nhiệm hẳn một loại công việc: luồng A chỉ đọc, luồng B chỉ tính bin, luồng C chỉ đếm.',
        'Một luồng duy nhất xen kẽ các bước, nhờ vậy chắc chắn chạy đồng thời trên nhiều lõi.'
      ],
      correct: 0,
      explanations: [
        'Mỗi luồng nhận một phần chỉ số và tự đọc byte, tính bin rồi tăng bộ đếm. Cùng một chuỗi thao tác được áp dụng lên nhiều phần dữ liệu.',
        'Trao đổi thông điệp qua mạng là cách phối hợp giữa các tiến trình có vùng nhớ riêng. Ở đây các luồng trong một tiến trình dùng chung mảng.',
        'Tách luồng đọc, luồng tính và luồng đếm sẽ thành các công đoạn. Trong mã này, một lượt lặp làm đủ cả ba việc cho byte của nó.',
        'Một luồng có thể xen kẽ hai việc mà vẫn chỉ chạy một việc tại mỗi thời điểm. Song song thực sự cần nhiều tài nguyên thực thi cùng làm việc.'
      ]
    },
    {
      id: 'parallel-small-n', lesson: 'parallel',
      question: 'Đầu vào chỉ có 16 byte. Ngay cả trên máy nhiều lõi, vì sao Serial có thể chạy nhanh hơn Atomic?',
      options: [
        'OpenMP bỏ qua một số lượt lặp khi mảng ngắn.',
        'Mảng ngắn làm Serial không cần khởi tạo bộ đếm.',
        'Tăng số luồng lên 16 sẽ xóa mọi chi phí của vùng song song.',
        'Phân công luồng, chờ cuối vùng và tăng bằng Atomic có thể tốn nhiều hơn phần thời gian tiết kiệm được.'
      ],
      correct: 3,
      explanations: [
        'OpenMP vẫn phân công mỗi chỉ số hợp lệ một lần. Nếu có nhiều luồng hơn phần tử, một số luồng có thể chẳng nhận lượt nào.',
        'Serial luôn tạo B bộ đếm bằng 0. Điều này đúng ngay cả khi mảng đầu vào rỗng.',
        'Vùng song song vẫn cần tổ chức luồng và chờ chúng hoàn thành. Một luồng nhận đúng một byte cũng chỉ làm được rất ít việc hữu ích.',
        'Mỗi byte chỉ cần một lần đọc, tính bin và tăng đếm. Với 16 byte, chi phí điều phối và đồng bộ có thể chiếm phần lớn thời gian. Cần đo để biết điều đó có xảy ra trên máy của nhóm hay không.'
      ]
    },
    {
      id: 'parallel-balanced-hot', lesson: 'parallel',
      question: 'Bốn luồng nhận số byte bằng nhau và cả mảng toàn số 0. Công việc đã chia đều, vậy bản Atomic còn có thể chậm ở đâu?',
      options: [
        'Chia đều lượt lặp bảo đảm bốn luồng hoàn tất cùng lúc.',
        'Công việc đọc và ánh xạ có thể chia đều, còn các cập nhật lên cùng bộ đếm vẫn tranh chấp.',
        'Mỗi luồng đọc dữ liệu khác nhau thì chắc chắn cũng ghi địa chỉ khác nhau.',
        'Dùng `schedule(dynamic)` chắc chắn chuyển các giá trị sang những bin khác nhau.'
      ],
      correct: 1,
      explanations: [
        'Chia đều lượt lặp giúp mỗi luồng đọc xấp xỉ cùng lượng dữ liệu. Điều đó chưa nói các luồng sẽ chờ bao lâu khi cập nhật bộ nhớ.',
        'Cả bốn phần đều dẫn đến counts[0]. Mỗi luồng nhận số lượt như nhau, nhưng các phép tăng của chúng vẫn phải phối hợp trên đúng một ô đếm.',
        'Chỉ số i cho biết đọc byte ở đâu, còn giá trị của byte quyết định ghi vào bin nào. Các byte khác vị trí có thể có cùng giá trị.',
        'schedule(dynamic) đổi cách giao lượt lặp cho luồng. Các byte vẫn bằng 0 và vẫn thuộc bin 0.'
      ]
    },
    {
      id: 'openmp-variables', lesson: 'openmp',
      question: 'Hai luồng tính ra cùng giá trị bin. Trong đoạn mã này, câu lệnh Atomic đang bảo vệ việc sửa vùng nhớ nào?',
      source: { file: 'src/histogram_atomic.cpp', from: 27, to: 35, symbol: 'histogram_atomic' },
      code: `#pragma omp parallel for schedule(static) num_threads(requested_threads)
    for (std::int64_t i = 0; i < n; ++i) {
        const std::size_t bin =
            (static_cast<std::size_t>(data[static_cast<std::size_t>(i)]) * bins) /
            256;
        // Nhiều giá trị có thể rơi vào cùng bin: atomic tránh mất lần tăng.
#pragma omp atomic
        counts[bin] += 1;
    }`,
      options: [
        'Chính biến i của vòng lặp vì mọi luồng dùng cùng thứ tự chỉ số.',
        'Biến bin khai báo trong thân vòng lặp vì hai lần tính có thể cùng giá trị.',
        'Mỗi phần tử đầu vào data[i] vì pragma atomic áp dụng cho dòng tính bin.',
        'Phần tử counts[bin] của vector được tạo trước vùng song song.'
      ],
      correct: 3,
      explanations: [
        'Trong vòng lặp này, mỗi luồng dùng chỉ số i riêng khi thực hiện các lượt được giao.',
        'Mỗi lượt khai báo bin trong thân vòng lặp. Hai biến cục bộ có thể cùng bằng 0, nhưng địa chỉ ghi khi đó mới là điểm chung, counts[0].',
        'Câu lệnh tính bin chỉ đọc data[i]. Chỉ thị atomic đứng ngay trước câu lệnh tăng bộ đếm.',
        'Vector counts được tạo trước vùng song song nên các luồng dùng chung các phần tử của nó. atomic giữ cho mỗi phép tăng lên cùng một phần tử đều được tính.'
      ]
    },
    {
      id: 'openmp-team-size', lesson: 'openmp',
      question: 'Em gọi histogram_atomic với requested_threads = 8. Muốn ghi số luồng OpenMP thực sự tạo cho phép đo, em lấy số đó ở đâu?',
      options: [
        'Ghi giá trị của omp_get_num_threads() một lần từ chính đội luồng đang chạy thuật toán.',
        'Ghi 8 vì num_threads(8) luôn tạo đúng 8 luồng trong mọi điều kiện.',
        'Gọi omp_get_thread_num() sau khi hàm trả về rồi xem đó là số luồng.',
        'Dùng số lõi CPU làm số luồng thực tế cho mọi cấu hình.'
      ],
      correct: 0,
      explanations: [
        'omp_get_num_threads() cho biết kích thước nhóm luồng tại nơi được gọi. Bản Atomic đang có chỉ trả vector kết quả, nên công cụ đo tương lai phải lấy số này ngay trong vùng chạy thuật toán.',
        'num_threads(8) thể hiện yêu cầu. Chẳng hạn giới hạn của thư viện OpenMP có thể khiến nhóm thực tế nhỏ hơn.',
        'omp_get_thread_num() cho biết số hiệu của luồng đang gọi. Sau khi ra khỏi vùng song song, lời gọi cũng không quan sát được nhóm vừa xử lý Histogram.',
        'Số lõi là đặc điểm phần cứng. Kích thước nhóm còn tùy vào yêu cầu và cách OpenMP chạy trên máy đó.'
      ]
    },
    {
      id: 'openmp-static', lesson: 'openmp',
      question: 'Vòng lặp có 5 lượt, dùng schedule(static) và yêu cầu 4 luồng. Em biết chắc điều gì về phần tử cuối và thứ tự cập nhật?',
      options: [
        'Phần tử cuối chắc chắn bị bỏ vì 5 không chia hết cho 4.',
        'Cả năm lượt lặp đều được tính đúng một lần. Không thể suy ra thứ tự thời gian cập nhật bin chỉ từ lịch static.',
        'Luồng 0 luôn sửa histogram xong trước khi luồng 1 bắt đầu.',
        'Mỗi luồng phải nhận đúng một lượt, lượt còn lại do Serial thực hiện.'
      ],
      correct: 1,
      explanations: [
        'OpenMP giao đủ cả năm chỉ số. test_loop_partitioning chọn một mẫu như vậy để kiểm xem phần tử cuối có xuất hiện trong bin đúng hay không.',
        'Static xác định cách chia lượt cho các luồng thực tế. Hai luồng vẫn có thể ghi theo thứ tự khác nhau ở những lần chạy khác nhau.',
        'Mã số của luồng dùng để nhận diện nó. Lịch static không bắt luồng có số nhỏ chạy xong trước.',
        'Các lượt đều thuộc cùng vòng lặp OpenMP. Với số phần tử không chia hết, một số luồng có thể nhận nhiều lượt hơn luồng khác.'
      ]
    },
    {
      id: 'openmp-barrier', lesson: 'openmp',
      question: 'Giả sử em bỏ #pragma omp atomic nhưng vẫn chờ mọi luồng làm xong rồi mới trả counts. Việc chờ đó có cứu được kết quả không?',
      options: [
        'Có, vì barrier tự cộng phần đóng góp của từng luồng.',
        'Không, vì mỗi bin sẽ mất đúng một lượt tăng.',
        'Kết quả vẫn có thể sai. Các luồng có thể xung đột trên một ô đếm trước khi đến điểm chờ.',
        'Có, miễn mỗi luồng đọc các vị trí khác nhau trong mảng.'
      ],
      correct: 2,
      explanations: [
        'Barrier là điểm chờ. Nếu hai luồng đã ghi đè vào cùng ô trước khi đến đó, điểm chờ không tái tạo được giá trị đã mất.',
        'Số lượt mất phụ thuộc vào việc các luồng thực thi ra sao. C++ quy định chương trình có data race có hành vi không xác định.',
        'Atomic giữ hiệu lực của từng phép tăng trong lúc đếm. Khi ra khỏi vùng song song, chương trình mới có thể dùng vector sau khi mọi lượt đã hoàn tất.',
        'Hai lần đọc có thể hoàn toàn độc lập mà vẫn dẫn đến cùng bin. Ví dụ với B = 4, cả 7 và 30 cùng cần tăng counts[0].'
      ]
    },
    {
      id: 'histogram-example', lesson: 'histogram',
      question: 'Cho mảng [0, 30, 128, 190, 255] và B = 4. Sau khi đếm, các bộ đếm từ bin 0 đến bin 3 có giá trị gì?',
      options: ['[2, 0, 2, 1]', '[2, 1, 1, 1]', '[1, 1, 2, 1]', '[2, 0, 1, 2]'],
      correct: 0,
      explanations: [
        'Bốn khoảng là 0–63, 64–127, 128–191 và 192–255. Năm byte lần lượt tăng các bin 0, 0, 2, 2 và 3. Từ bốn số 0, ta thu được [2, 0, 2, 1].',
        'Không có byte nào từ 64 đến 127 nên bin 1 bằng 0. Cả 128 và 190 thuộc bin 2.',
        'Cả 0 và 30 đều nằm trong khoảng 0–63 nên bin đầu tiên có hai lượt đếm.',
        'Bin cuối bắt đầu ở 192. Vì 190 nhỏ hơn 192 nên chỉ có 255 vào bin cuối.'
      ]
    },
    {
      id: 'histogram-non-divisor', lesson: 'histogram',
      question: 'Theo quy tắc bin = ⌊x × B / 256⌋, với B = 3 thì những giá trị x nào làm tăng bin 1?',
      options: ['85–169', '86–170', '86–171', '0–85'],
      correct: 1,
      explanations: [
        'Kiểm hai đầu khoảng. 85 × 3 = 255 nên 85 vẫn vào bin 0. 170 × 3 = 510 nên 170 vẫn phải nằm trong bin 1.',
        'Thương nguyên bằng 1 từ khi 3x đạt 256 cho đến ngay trước 512. Byte đầu đạt ngưỡng là 86 và byte cuối dưới 512 là 170.',
        '171 × 3 = 513. Chia nguyên cho 256 được 2 nên 171 đã thuộc bin kế tiếp.',
        'Với x từ 0 đến 85, 3x chưa đạt 256. Thương nguyên vẫn bằng 0.'
      ]
    },
    {
      id: 'histogram-total', lesson: 'histogram',
      question: 'Với B = 16, một chương trình đếm [0, 15, 16, 255] và trả bin 0 bằng 3, bin 15 bằng 1, các ô còn lại bằng 0. Phép kiểm nào sẽ làm lộ lỗi?',
      options: [
        'Chỉ xác nhận tổng các bin bằng 4.',
        'Chỉ xác nhận vector dài đúng 16.',
        'Chỉ xác nhận bin 15 bằng 1.',
        'So từng bin với đáp án tính tay có bin 0 = 2, bin 1 = 1 và bin 15 = 1.'
      ],
      correct: 3,
      explanations: [
        'Kết quả sai vẫn có tổng 4. Một byte rơi nhầm bin vẫn đóng góp một lượt vào tổng.',
        'Vector có thể có đúng 16 ô dù một số ô chứa giá trị sai.',
        'Byte 255 thực sự thuộc bin 15. Kiểm riêng ô đó bỏ qua lỗi ở chỗ chuyển từ 15 sang 16.',
        '15 × 16 / 256 chia nguyên được 0, còn 16 × 16 / 256 được 1. So từng bin cho thấy chương trình đã đưa byte 16 nhầm vào bin 0.'
      ]
    },
    {
      id: 'histogram-skewed', lesson: 'histogram',
      question: 'Bộ sinh tạo 11 byte theo phân phối Skewed. Sau khi sinh và xáo trộn, mảng có thể có bao nhiêu byte bằng 0?',
      options: [
        'Có đúng 9 vì hai byte sinh ngẫu nhiên luôn khác 0.',
        'Có đúng 10 vì 90% của 11 được làm tròn đến số nguyên gần nhất.',
        'Có ít nhất 9. Bộ sinh đặt sẵn 9 số 0, còn hai byte sinh ngẫu nhiên cũng có thể bằng 0.',
        'Có đúng 9 và cả 9 đều ở đầu mảng.'
      ],
      correct: 2,
      explanations: [
        'Hai byte còn lại được chọn trong 0–255. Mỗi lần rút ra 0 sẽ làm tổng số 0 tăng thêm một.',
        'Mã lấy phần nguyên dưới của 0,9 × 11 = 9,9. Có 9 byte được đặt sẵn thành 0.',
        'Mã đặt 9 byte bằng 0 và sinh hai byte trong 0–255. Tổng số 0 có thể là 9, 10 hoặc 11.',
        'std::shuffle đổi vị trí sau khi sinh. Nó giữ nguyên số lượng, còn các số 0 có thể xuất hiện ở bất kỳ phần nào.'
      ]
    },
    {
      id: 'serial-order', lesson: 'serial',
      question: 'Nếu sửa dòng dưới đây để chia nguyên value cho 256 trước, rồi mới nhân với bins, Histogram sẽ bị gì?',
      source: { file: 'src/histogram_serial.cpp', from: 17, to: 17, symbol: 'histogram_serial' },
      code: '        const std::size_t bin = (static_cast<std::size_t>(value) * bins) / 256;',
      options: [
        'Mọi byte sẽ rơi vào bin 0 vì value / 256 luôn bằng 0.',
        'Phép chia nguyên sẽ tự làm tròn lên.',
        'Byte lớn nhất sẽ rơi vào bin B.',
        'Hàm sẽ thay đổi mảng đầu vào.'
      ],
      correct: 0,
      explanations: [
        'Thử value = 128 và B = 4. Cách đúng cho (128 × 4) / 256 = 2. Chia trước cho 128 / 256 = 0, nên phép nhân sau không thể khôi phục thông tin đã mất.',
        'Với các số không âm, phép chia nguyên bỏ phần lẻ. Ví dụ 255 / 256 ra 0.',
        'Khi chia trước, ngay cả 255 cũng thành 0. Theo công thức đúng, 255 thuộc bin B − 1.',
        'Dòng này tính chỉ số từ value và bins. Hàm chỉ đọc mảng đầu vào và ghi vào vector đếm do nó tạo.'
      ]
    },
    {
      id: 'serial-cost', lesson: 'serial',
      question: 'Serial tạo B bộ đếm bằng 0 rồi duyệt N byte. Tính cả khởi tạo, thời gian của hàm và bộ nhớ dành cho kết quả tăng theo N, B như thế nào?',
      options: ['Θ(N × B), Θ(B)', 'Θ(N + B), Θ(N)', 'Θ(B), Θ(N + B)', 'Θ(N + B), Θ(B)'],
      correct: 3,
      explanations: [
        'Mỗi byte cho trực tiếp một chỉ số bin. Hàm không dò lần lượt qua B ô để tìm ô cần cập nhật.',
        'Khởi tạo rồi quét đúng là Θ(N + B). Mảng đầu vào được truyền bằng tham chiếu, nên vector mới chỉ cần B phần tử.',
        'Nếu chỉ tính Θ(B), bạn đã bỏ công đọc và đếm N byte. Kết quả vẫn có B ô ngay cả khi N bằng 0.',
        'Khởi tạo tốn Θ(B). Mỗi byte cần một lần đọc, một phép tính bin và một lần tăng, nên phần quét tốn Θ(N). Vector kết quả giữ B bộ đếm.'
      ]
    },
    {
      id: 'serial-baseline', lesson: 'serial',
      question: 'Trong các ca đang có, Atomic và Serial luôn trả cùng một vector. Vì sao nhóm còn cần các ca có kết quả tính tay?',
      options: [
        'Hai bản khớp nên chắc chắn biểu thức ánh xạ đúng.',
        'Nếu cả hai dùng cùng công thức sai, chúng vẫn có thể khớp. Kết quả tính tay cung cấp một mốc độc lập.',
        'Hai bản nhận cùng mảng nên chỉ cần so tổng các bộ đếm.',
        'Khi kết quả khớp, Atomic chắc chắn chạy nhanh hơn Serial.'
      ],
      correct: 1,
      explanations: [
        'Nếu cùng nhầm ranh giới, hai bản có thể đếm sai giống hệt nhau. So hai vector chỉ cho biết chúng có bằng nhau hay không.',
        'Ở B = 16, ta biết 15 thuộc bin 0 và 16 thuộc bin 1 ngay từ quy tắc chia khoảng. So từng bản với kết quả đó sẽ phát hiện lỗi chung.',
        'Chuyển một lượt từ bin 1 sang bin 0 giữ nguyên tổng. So từng ô mới kiểm được số đếm theo khoảng.',
        'Serial dùng được làm mốc thời gian, nhưng ở đây ta mới so đầu ra. Để biết bản nào nhanh hơn cần đo riêng.'
      ]
    },
    {
      id: 'serial-empty', lesson: 'serial',
      question: 'Đọc nhánh kiểm tra bins trước khi nhìn vào vòng lặp. Với mảng rỗng, hàm làm gì khi B = 4 và khi B = 0?',
      source: { file: 'src/histogram_serial.cpp', from: 9, to: 20, symbol: 'histogram_serial' },
      code: `    if (bins == 0 || bins > 256) {
        throw std::invalid_argument("bins must be in 1..256");
    }

    // Bản tuần tự làm mốc kiểm tra tính đúng cho các phiên bản song song.
    Counts counts(bins, 0);
    for (std::uint8_t value : data) {
        // Nhân trước khi chia nguyên để ánh xạ toàn miền 0..255 vào các bin.
        const std::size_t bin = (static_cast<std::size_t>(value) * bins) / 256;
        ++counts[bin];
    }
    return counts;`,
      options: [
        'Cả hai đều trả vector rỗng.',
        'B = 4 trả [0, 0, 0, 0], B = 0 trả vector rỗng.',
        'B = 4 trả [0, 0, 0, 0], B = 0 ném std::invalid_argument.',
        'Cả hai đều ném std::invalid_argument vì không có dữ liệu.'
      ],
      correct: 2,
      explanations: [
        'Mảng rỗng làm thân vòng lặp không chạy. Nếu B hợp lệ, vector đếm vẫn được tạo trước vòng lặp với đúng B ô.',
        'B = 0 làm điều kiện đầu hàm đúng. Hàm ném ngoại lệ trước khi tạo vector, dù mảng rỗng.',
        'B = 4 qua bước kiểm tra, tạo bốn số 0 rồi trả chúng vì không có byte nào để đếm. B = 0 hoặc B > 256 đi thẳng vào nhánh ném std::invalid_argument.',
        'Nhánh ném lỗi kiểm số bin. Mảng rỗng với B trong khoảng 1–256 được chấp nhận.'
      ]
    },
    {
      id: 'atomic-lost-update', lesson: 'atomic',
      question: 'Trong mô hình dưới đây, counts[k] ban đầu bằng 5. Hai luồng đều đọc 5 trước khi có luồng nào ghi. Sau hai lần ghi, bộ đếm bằng bao nhiêu trong lịch minh họa này?',
      code: '// Mô hình minh họa phép tăng bị tách bước, thiếu đồng bộ\nconst auto old_value = counts[k];\nconst auto new_value = old_value + 1;\ncounts[k] = new_value;',
      options: [
        '6 trong lịch minh họa. Trong mã C++/OpenMP thực tế, phép tăng thiếu đồng bộ có data race và không bảo đảm kết quả.',
        '7 vì mỗi luồng đã chạy đúng một lần lệnh ++.',
        '6 trên mọi CPU và mọi compiler, vì phép tăng khi tranh chấp luôn mất đúng một lượt.',
        '5 vì hai phép ghi đồng thời triệt tiêu lẫn nhau.'
      ],
      correct: 0,
      explanations: [
        'Hai luồng đều tính từ số 5 nên cùng ghi 6. Lần ghi sau chỉ thay 6 bằng 6 và một lượt tăng bị mất. Trong chương trình C++ có data race, hành vi không xác định.',
        'Để được 7, phép tăng thứ hai phải cộng từ kết quả 6 của phép tăng đầu. Trong lịch này hai luồng đều tính từ 5.',
        'Đây là một cách xen kẽ được chọn để thấy lỗi. C++ không buộc chương trình có data race phải kết thúc bằng 6.',
        'Hai phép ghi đều đặt giá trị 6 vào bộ đếm. Không phép nào ghi trả lại 5.'
      ]
    },
    {
      id: 'atomic-scope', lesson: 'atomic',
      question: 'Em cần bảo vệ counts[bin] += 1. Vì sao một chỉ thị atomic cho phép tăng này phù hợp hơn đặt mọi lượt tăng vào cùng một vùng critical?',
      options: [
        'Critical sai khi hai luồng cùng tăng một bin vì vùng này chỉ hỗ trợ đọc.',
        'Atomic bảo vệ trọn vẹn mọi câu lệnh trong vòng lặp.',
        'Atomic phù hợp phép cập nhật đơn lẻ trên một bộ đếm. Một critical chung buộc cả cập nhật các bin khác nhau chờ cùng vùng.',
        'Dùng atomic luôn nhanh hơn critical, bất kể kiểu cập nhật, đầu vào và máy.'
      ],
      correct: 2,
      explanations: [
        'Một vùng critical dùng chung có thể bảo vệ đúng vì mỗi lần chỉ một luồng được vào vùng.',
        'Chỉ thị atomic ở đây áp dụng cho câu lệnh ngay sau nó. Mỗi luồng vẫn đọc byte và tính bin độc lập.',
        'Một luồng tăng bin 0, luồng kia tăng bin 15 vẫn phải chờ cùng một vùng critical. Atomic bảo vệ phép tăng trên từng ô đếm. Hai ô riêng vẫn có thể ảnh hưởng tốc độ nếu nằm cùng cache line.',
        'Thời gian phụ thuộc mức tranh chấp, bố trí bộ nhớ và máy chạy. Cần đo để biết phương án nào nhanh hơn.'
      ]
    },
    {
      id: 'atomic-hot-bin', lesson: 'atomic',
      question: 'So hai mảng có cùng N, B và số luồng, một mảng Uniform và một mảng Skewed. Vì sao Atomic có thể mất nhiều thời gian hơn khi đếm mảng Skewed?',
      options: [
        'Skewed buộc vòng lặp xử lý mỗi số 0 hai lần.',
        'Mọi số 0 được đưa vào bin 0, làm nhiều luồng phải cập nhật cùng địa chỉ. Uniform thường phân tán việc ghi hơn khi có nhiều bin.',
        'Chi phí shuffle chắc chắn được tính thêm vào thời gian Atomic.',
        'Số 0 có kiểu dữ liệu dài hơn mọi byte khác.'
      ],
      correct: 1,
      explanations: [
        'Mỗi chỉ số tương ứng một lượt lặp. Byte bằng 0 chỉ tạo một lần tăng, giống các byte khác.',
        'Skewed chứa nhiều số 0, nên nhiều luồng có thể cùng muốn tăng counts[0]. Với nhiều bin, Uniform thường rải các phép tăng rộng hơn. Nếu B = 1, cả hai phân phối đều tăng đúng một ô.',
        'Xáo trộn thuộc bộ sinh. Kế hoạch đặt bước sinh mảng trước khi bấm giờ thuật toán.',
        'Mọi phần tử đều có kiểu uint8_t. Điều thay đổi là địa chỉ ô đếm mà các luồng muốn cập nhật.'
      ]
    },
    {
      id: 'atomic-local-tradeoff', lesson: 'atomic',
      question: 'Local + Merge dành B ô đếm riêng cho mỗi luồng trong T luồng. Khi nào phần việc tăng thêm có thể làm cách này kém lợi hơn Atomic?',
      options: [
        'Chỉ khi bộ đếm đầu ra dùng kiểu số thực.',
        'Không bao giờ, vì các histogram cục bộ gộp cùng lúc mà không mất thời gian.',
        'Chỉ khi N vô hạn, vì với N hữu hạn mỗi luồng không thể có histogram riêng.',
        'Khi T × B lớn so với N. Khởi tạo, đọc và gộp các bộ đếm cục bộ có thể tốn hơn phần tranh chấp được giảm.'
      ],
      correct: 3,
      explanations: [
        'Dùng bộ đếm nguyên vẫn phải tạo các hàng, điền 0 và cộng các ô khi gộp.',
        'Chia việc gộp có thể rút ngắn thời gian. Chương trình vẫn phải đọc các hàng và cộng các giá trị.',
        'Mỗi luồng có thể giữ một vector B ô cho mảng đầu vào hữu hạn. Cần xét số ô được tạo và số lần truy cập chúng.',
        'Nếu N nhỏ mà T × B lớn, chương trình vẫn phải tạo và gộp nhiều ô dù chỉ đếm vài byte. Phần việc thêm có thể vượt phần thời gian tiết kiệm do giảm tranh chấp.'
      ]
    }
  ],
  cards: [
    { id: 'card-api', lesson: 'overview', front: 'Serial và Atomic nhận dữ liệu gì và trả bao nhiêu bộ đếm?', back: 'Cả hai đọc mảng byte 0–255 và nhận B trong khoảng 1–256. Kết quả là vector B số đếm 64 bit. Ví dụ B = 4 và mảng rỗng cho [0, 0, 0, 0]. Atomic còn nhận số luồng yêu cầu.' },
    { id: 'card-evidence', lesson: 'overview', front: 'Có tệp .cpp trong thư mục src thì đã đủ nói tính năng thuộc bản đang chạy chưa?', back: 'Hãy xem tệp có được đưa vào chương trình hoặc thư viện, rồi tìm nơi gọi hàm và ca kiểm thử liên quan. Kế hoạch nêu người phụ trách, còn CMake, mã và nhật ký kiểm thử cho biết phần nào đã được tích hợp.' },
    { id: 'card-roles', lesson: 'overview', front: 'Khi bảo vệ, em cần phân biệt phần việc của TV1, TV2 và TV3 thế nào?', back: 'TV1 phụ trách Serial, Atomic, quy ước dữ liệu, bộ sinh, kiểm thử và nhóm đo A. Theo kế hoạch, TV2 làm Local + Merge và nhóm đo B. TV3 phụ trách bài chung Dot Product, công cụ đo dùng chung và nhóm đo C.' },
    { id: 'card-data-parallel', lesson: 'parallel', front: 'Nhìn vào Histogram, vì sao ta gọi đây là song song theo dữ liệu?', back: 'Mỗi luồng nhận một phần mảng nhưng đều thực hiện cùng việc: đọc byte, tính bin rồi tăng đếm. Hai phần dữ liệu khác nhau vẫn có thể dẫn đến cùng một ô đếm.' },
    { id: 'card-concurrency', lesson: 'parallel', front: 'Hai công việc cùng tiến triển có nhất thiết đang chạy song song không?', back: 'Trên một lõi, hệ điều hành có thể để công việc A chạy một lúc, chuyển sang B rồi quay lại A. Đó là một ví dụ về concurrency. Nếu hai lõi thực thi A và B cùng thời điểm, ta có parallelism.' },
    { id: 'card-overhead', lesson: 'parallel', front: 'Bốn luồng đếm số byte bằng nhau. Vì sao chúng vẫn có thể phải chờ nhau?', back: 'Giả sử các byte đều bằng 0. Mỗi luồng đọc một phần bằng nhau, nhưng mọi phép tăng đều nhắm counts[0]. Việc chia đều số lượt không làm biến mất sự tranh chấp trên cùng ô này.' },
    { id: 'card-worksharing', lesson: 'openmp', front: 'Thêm for vào parallel thì điều gì thay đổi đối với vòng lặp?', back: 'parallel tạo nhóm luồng để thực thi vùng mã. parallel for còn chia lượt lặp cho nhóm, nên mỗi chỉ số hợp lệ được giao một lần. Trong Histogram, đó là cách các luồng chia nhau đọc và đếm các byte.' },
    { id: 'card-runtime', lesson: 'openmp', front: 'Số luồng yêu cầu, số luồng thực tế và số hiệu luồng được xác định thế nào?', back: 'requested_threads là số chương trình đề nghị. omp_get_num_threads() đếm số luồng trong nhóm đang chạy. omp_get_thread_num() cho biết số hiệu của luồng gọi hàm. Muốn đo chính xác, hãy lấy kích thước ngay trong vùng chạy thuật toán.' },
    { id: 'card-sharing', lesson: 'openmp', front: 'Hai luồng cùng tính bin bằng 0. Chúng đang dùng chung biến nào trong bản Atomic?', back: 'Mỗi luồng có i riêng và mỗi lượt có bin cục bộ. Hai biến bin chỉ tình cờ cùng bằng 0. Các luồng cùng đọc data và cùng sử dụng vector counts, nên cả hai thực sự gặp nhau ở counts[0].' },
    { id: 'card-bin-rule', lesson: 'histogram', front: 'Công thức chọn bin đưa byte 0 và 255 vào đâu?', back: 'Quy tắc là bin = ⌊x × B / 256⌋. Khi 1 ≤ B ≤ 256, byte 0 vào bin 0 và byte 255 vào bin B − 1. Nếu B = 256, phép tính rút gọn thành bin = x.' },
    { id: 'card-distribution', lesson: 'histogram', front: 'Bộ sinh Skewed luôn cho đúng 90% số 0 hay không?', back: 'Mã đặt sẵn ⌊0,9N⌋ byte bằng 0, rồi sinh các byte còn lại trong 0–255. Với N = 11, có 9 số 0 đặt sẵn và có thể sinh thêm 0. Xáo trộn chỉ đổi vị trí của chúng.' },
    { id: 'card-count-invariant', lesson: 'histogram', front: 'Vì sao kiểm tổng các bin bằng N vẫn chưa đủ?', back: 'Cả [2, 1, 0, 2] và [1, 2, 0, 2] đều có tổng 5. Nếu kết quả đúng là vector đầu, vector sau vẫn sai ở hai bin đầu. Vì vậy cần đối chiếu từng ô.' },
    { id: 'card-serial-cost', lesson: 'serial', front: 'Trong Serial, B và N làm tăng hai phần công việc nào?', back: 'Tạo B bộ đếm bằng 0 tốn Θ(B). Quét N byte tốn Θ(N), vì mỗi byte chỉ tính và tăng một bin. Tổng thời gian là Θ(N + B). Hàm giữ vector kết quả dài B và đọc mảng sẵn có.' },
    { id: 'card-reference', lesson: 'serial', front: 'Nhóm dùng Serial làm mốc ở hai việc nào?', back: 'Trong kiểm thử, lấy kết quả Serial đã kiểm bằng ca tính tay để đối chiếu bản song song trên mảng lớn. Trong benchmark, lấy thời gian Serial trên cùng đầu vào và phạm vi để tính speedup.' },
    { id: 'card-division', lesson: 'serial', front: 'Với số nguyên, vì sao phải nhân x với B trước khi chia cho 256?', back: 'Thử x = 128 và B = 4. Nhân trước cho 512 / 256 = 2. Nếu chia trước, 128 / 256 bằng 0 vì bỏ phần lẻ, rồi nhân với 4 vẫn ra 0.' },
    { id: 'card-rmw', lesson: 'atomic', front: 'Tại sao hai lần counts[k]++ có thể chỉ làm bộ đếm tăng một?', back: 'Hai luồng có thể cùng đọc 5, mỗi luồng tính 6 rồi cùng ghi 6. Trong lịch minh họa, kết quả tăng một dù đã xử lý hai byte. C++ quy định chương trình có data race có hành vi không xác định.' },
    { id: 'card-false-sharing', lesson: 'atomic', front: 'Hai luồng sửa hai bin khác nhau có còn gây chậm vì bộ nhớ đệm không?', back: 'Có thể. CPU trao đổi dữ liệu theo cache line, một khối chứa nhiều byte. Hai bộ đếm riêng có thể nằm chung khối, làm quyền ghi liên tục chuyển giữa hai lõi. Đó là false sharing.' },
    { id: 'card-local', lesson: 'atomic', front: 'TV2 giảm tranh chấp bằng Local + Merge như thế nào? Đổi lại cần làm thêm gì?', back: 'Trong lúc quét, mỗi luồng đếm vào hàng riêng. Khi các luồng đếm xong, chương trình cộng các ô cùng vị trí. Cách này cần T × B ô cục bộ, thời gian khởi tạo chúng và thêm bước gộp.' }
  ],
  oral: [
    {
      id: 'oral-project-flow', lesson: 'overview', level: 'Cơ bản',
      question: 'Em hãy theo một byte từ mảng đầu vào đến một ô đếm rồi nói em kiểm kết quả ra sao.',
      hints: ['Thử theo byte 16 khi B = 16. Nó sẽ làm ô nào tăng?', 'Nêu tên hàm xử lý và ca kiểm thử có kết quả biết trước.'],
      points: ['Hàm đọc mảng byte và số bin B.', 'Mỗi byte được ánh xạ vào một trong B ô rồi làm ô đó tăng một.', 'Đối chiếu từng ô với đáp án tính tay và so Serial với Atomic.'],
      answer: 'Em đưa vào hàm một mảng byte và số bin B. Chẳng hạn B bằng 16 thì byte 16 vào bin 1, nên em tăng ô thứ 1 theo chỉ số bắt đầu từ 0. Serial làm lần lượt, còn Atomic chia các lượt đó cho nhiều luồng. Em kiểm mỗi bản bằng ví dụ tính tay rồi mới dùng Serial để so từng bin trên các mảng lớn hơn.',
      mistakes: ['Kể các chỉ thị OpenMP mà chưa nói hàm nhận gì và trả gì.', 'Đưa Local + Merge vào danh sách các bản đã chạy trong CMake đang xét.'],
      followUp: 'Nếu mảng rỗng và B = 64, em sẽ cho giảng viên xem kết quả gì?'
    },
    {
      id: 'oral-status', lesson: 'overview', level: 'Trung bình',
      question: 'Nếu giảng viên hỏi phần nào của em đã chạy, em sẽ chỉ vào đâu? Nhóm còn cần gì để so hiệu năng?',
      hints: ['Tìm trong CMakeLists.txt những phần đã được đưa vào thư viện hoặc chương trình kiểm thử.', 'Một lần chạy CTest cho biết điều gì? Để nói về tốc độ, còn cần dữ liệu nào?'],
      points: ['Có mã Serial, Atomic, bộ sinh dữ liệu, các ca kiểm thử và một lần CTest đạt được ghi trong README.', 'Theo tài liệu phân công, TV2 phụ trách Local + Merge, còn TV3 phụ trách Dot Product và công cụ đo.', 'Trước khi so hiệu năng, nhóm cần kiểm các phần đã tích hợp, rồi ghi lại cấu hình và số liệu đo gốc.'],
      answer: 'Em có thể mở histogram.hpp và hai tệp mã của Serial, Atomic. Phần em cũng có bộ sinh và các ca kiểm thử. README ghi một lần chạy CTest đạt. Với Local + Merge, Dot Product và công cụ đo, em trình bày theo kế hoạch vì bản đang xem chưa có mã tích hợp. Nhóm cần kiểm các bản trên cùng dữ liệu rồi mới đo và giữ số liệu gốc.',
      mistakes: ['Dùng kết quả CTest như một số đo speedup.', 'Suy từ bản mã đang có sang tình trạng của mọi nhánh trong nhóm.'],
      followUp: 'Nếu TV2 gửi mã Local + Merge, em kiểm tra hợp đồng nào trước khi đưa vào cùng phép đo?'
    },
    {
      id: 'oral-shared-memory', lesson: 'parallel', level: 'Cơ bản',
      question: 'Vì sao nói dự án dùng song song theo dữ liệu trên bộ nhớ chia sẻ?',
      hints: ['Mỗi luồng xử lý phép toán gì?', 'Xác định đối tượng dùng chung thực tế.'],
      points: ['Các luồng nhận các lượt lặp khác nhau của phép ánh xạ giống nhau.', 'Đội luồng dùng chung không gian địa chỉ.', 'Đầu vào chỉ đọc, histogram đầu ra của Atomic dùng chung.'],
      answer: 'Mỗi luồng đọc một đoạn khác nhau của cùng mảng. Chẳng hạn luồng đầu đọc byte 7, luồng sau đọc byte 30. Hai luồng vẫn làm cùng phép tính bin nên đây là cách song song theo dữ liệu. Vì các luồng cùng thấy một vector đếm, cả hai có thể ghi counts[0] khi B bằng 4. Chỗ đó mới cần đồng bộ.',
      mistakes: ['Gọi mỗi luồng là một tiến trình độc lập có bản sao dữ liệu riêng.', 'Nói dùng chung dữ liệu thì mọi thao tác đọc đều cần khóa.'],
      followUp: 'Nếu mỗi luồng có histogram riêng, dữ liệu nào vẫn dùng chung?'
    },
    {
      id: 'oral-load-contention', lesson: 'parallel', level: 'Khó',
      question: 'Em giao cho mỗi luồng đúng N/T phần tử. Vì sao thời gian chưa chắc giảm theo tỷ lệ N/T?',
      hints: ['Hình dung N phần tử đều là số 0.', 'Sau khi chia mảng, các luồng có còn ghi vào cùng địa chỉ không?'],
      points: ['Số lượt cân bằng chỉ mô tả phân việc phía đầu vào.', 'Nhiều lượt có thể đụng cùng bin, cache hoặc tài nguyên bộ nhớ.', 'Giải thích chi phí tổ chức vùng song song và nhu cầu đo.'],
      answer: 'Em mới chia đều số byte cần đọc. Nếu mảng toàn số 0, bốn luồng vẫn cùng tăng counts[0]. Lúc đó, càng nhiều luồng muốn sửa cùng một ô thì chúng càng có thể phải chờ. Em cũng phải tính thời gian vào và kết thúc vùng song song. Muốn biết tiết kiệm thật bao nhiêu, em vẫn cần đo.',
      mistakes: ['Gán mọi trường hợp chậm cho mất cân bằng số lượt.', 'Nói T gấp đôi thì chắc chắn thời gian giảm một nửa.'],
      followUp: 'Nếu các luồng tăng bốn bin khác nhau nhưng cùng một dòng cache, cơ chế ảnh hưởng tốc độ là gì?'
    },
    {
      id: 'oral-static', lesson: 'openmp', level: 'Trung bình',
      question: 'Vì sao em dùng schedule(static)? Nếu N không chia hết cho số luồng thì xử lý ra sao?',
      hints: ['So các thao tác ở hai lượt khác nhau của vòng Histogram.', 'Xem ca kiểm với N = 5 và yêu cầu 4 luồng.'],
      points: ['Static phù hợp làm mốc với lượng công việc mỗi lượt tương đối đều.', 'OpenMP phân công đủ lượt hợp lệ, kể cả phần dư hoặc ít phần tử hơn số luồng.', 'Static quy định phân phối công việc, không suy ra thời điểm thực hiện của từng luồng.'],
      answer: 'Em chọn static vì các lượt có bước xử lý giống nhau: đọc một byte, tính bin rồi tăng một ô đếm. Khi có 5 phần tử mà yêu cầu 4 luồng, OpenMP vẫn giao đủ 5 lượt. Em có một ca kiểm riêng cho trường hợp đó. Static cho biết cách phân công, còn luồng nào thực sự tăng trước phụ thuộc vào lúc từng luồng chạy.',
      mistakes: ['Tự khẳng định chính xác mỗi đoạn được ánh xạ tới luồng nào trên mọi runtime.', 'Cho rằng static tự tránh tranh bin nóng.'],
      followUp: 'Nếu N = 2 và nhóm thực tế có 4 luồng, vài luồng không nhận phần tử thì kết quả có sai không?'
    },
    {
      id: 'oral-thread-observation', lesson: 'openmp', level: 'Khó',
      question: 'Một biểu đồ ghi “8 luồng” vì lời gọi dùng requested_threads = 8. Em kiểm tra và sửa chú thích như thế nào?',
      hints: ['Nhìn nơi omp_get_num_threads() được gọi.', 'Tách số luồng đội thực tế và số luồng thật sự có lượt khi N rất nhỏ.'],
      points: ['Tham số chỉ thể hiện số luồng yêu cầu.', 'Muốn biết actual phải ghi kích thước từ chính đội thực thi thuật toán.', 'Giữ riêng requested/actual và nêu điều kiện đo.'],
      answer: 'Em giữ cột số luồng yêu cầu là 8. Để có cột thực tế, em gọi omp_get_num_threads() ngay trong vùng song song chạy Histogram. Chẳng hạn OpenMP chỉ tạo 4 luồng thì em ghi cả 8 và 4. Nếu mảng rất ngắn, ngay cả nhóm 4 luồng cũng có thể có luồng không nhận lượt nào.',
      mistakes: ['Đo trong một vùng song song khác hoặc gọi bên ngoài rồi gán cho thuật toán.', 'Dùng số lõi hoặc mã định danh một luồng thay cho kích thước đội.'],
      followUp: 'Yêu cầu 8 luồng nhưng OpenMP chỉ tạo 4. Khi tính efficiency theo số luồng thực tế, em chia speedup cho số nào?'
    },
    {
      id: 'oral-bins', lesson: 'histogram', level: 'Cơ bản',
      question: 'Em giải thích vì sao chỉ số bin luôn hợp lệ và 255 rơi vào bin cuối.',
      hints: ['Dùng 0 ≤ x < 256 và 1 ≤ B ≤ 256.', 'Viết lại 255B/256 = B − B/256.'],
      points: ['0 ≤ xB/256 < B nên lấy sàn cho chỉ số 0..B−1.', '0 < B/256 ≤ 1 làm 255B/256 nằm trong [B−1, B).', 'Với kiểu nguyên không âm, phép chia của C++ khớp phép lấy sàn.'],
      answer: 'Vì x nằm từ 0 đến 255 và B dương, giá trị x × B / 256 luôn nhỏ hơn B và không âm. Phép chia nguyên cho em một chỉ số từ 0 đến B − 1. Riêng khi x bằng 255, biểu thức bằng B − B/256. Vì 0 < B/256 ≤ 1 nên lấy phần nguyên cho đúng B − 1.',
      mistakes: ['Dùng B = 256 để suy diễn cho mọi B mà thiếu bước giới hạn.', 'Nói giá trị biên 255 rơi vào bin B.'],
      followUp: 'Với B = 4, nếu thay mẫu 127 bằng 128 thì lượt đếm chuyển giữa hai bin nào?'
    },
    {
      id: 'oral-generator', lesson: 'histogram', level: 'Trung bình',
      question: 'Giữ N và B cố định, vì sao nhóm cần cả Uniform lẫn Skewed khi so Serial và Atomic?',
      hints: ['Tìm điều thay đổi trong vị trí cập nhật đầu ra.', 'Nêu chi tiết ép số 0 và xáo trộn của generator.'],
      points: ['Uniform rút đều trên 0..255, còn Skewed ép floor(0,9N) mẫu bằng 0 và có thể sinh thêm số 0.', 'Giữ các kích thước để khảo sát tác động của phân phối lên tranh chấp.', 'Xây dựng so sánh công bằng bằng cách dùng lại cùng mảng đã sinh cho mỗi phương án.'],
      answer: 'Em giữ N và B để hai ca có cùng số lượt đếm. Điều thay đổi là các lượt đó nhắm vào bin nào. Uniform sinh các giá trị trong 0–255 với cùng xác suất. Skewed đặt sẵn ⌊0,9N⌋ số 0, có thể sinh thêm số 0 rồi xáo trộn. Nhiều luồng vì thế có thể cùng nhắm counts[0]. Em cho hai bản dùng đúng cùng mảng ở mỗi ca và sinh mảng trước khi đo.',
      mistakes: ['Nói đúng 90% số 0 hoặc toàn bộ số 0 nằm ở đầu mảng.', 'Dùng một phân phối cho mỗi thuật toán rồi quy khác biệt cho OpenMP.'],
      followUp: 'Vì sao với B = 1, thay Uniform bằng Skewed không đổi bin mà mỗi phép tăng nhắm đến?'
    },
    {
      id: 'oral-serial-proof', lesson: 'serial', level: 'Trung bình',
      question: 'Em chứng minh Serial đúng bằng một bất biến vòng lặp như thế nào?',
      hints: ['Phát biểu counts sau khi quét k phần tử.', 'Xét k = 0 và bước từ k tới k + 1.'],
      points: ['Mỗi bin lưu số phần tử thuộc bin đó trong tiền tố đã đọc.', 'Khởi tạo toàn 0 thỏa bất biến với tiền tố rỗng.', 'Mỗi lượt thêm đúng một vào bin xác định. Khi kết thúc, tiền tố đã đọc là toàn bộ mảng.'],
      answer: 'Sau khi xử lý k byte đầu, em muốn mỗi ô đếm đúng số byte trong k byte đó thuộc bin của nó. Lúc chưa đọc gì, mọi ô đều bằng 0. Đọc thêm một byte thì em chỉ tăng đúng ô mà byte mới thuộc về. Như vậy, quy tắc vẫn đúng sau k + 1 byte. Khi k bằng N, vector đếm đúng cho toàn mảng.',
      mistakes: ['Chỉ viện dẫn tổng bằng N thay cho tính đúng của từng bin.', 'Bỏ qua lý do biểu thức tính ra chỉ số nằm trong miền hợp lệ.'],
      followUp: 'Em chuyển lập luận sang bản Atomic như thế nào khi các lượt hoàn thành theo thứ tự khác nhau?'
    },
    {
      id: 'oral-validation-plan', lesson: 'serial', level: 'Khó',
      question: 'Nếu cả Serial lẫn Atomic dùng chung công thức, làm thế nào phát hiện hai bản cùng ánh xạ sai?',
      hints: ['Đừng lấy một bản làm đáp án duy nhất của bản kia.', 'Chọn ca nhỏ ngay sát điểm đổi bin.'],
      points: ['Tính tay hoặc dùng quy tắc khoảng bin để lập đáp án độc lập.', 'So từng ô ở dữ liệu rỗng, biên 0/255 và sát ranh giới.', 'Thêm đối chiếu Uniform, Skewed và toàn số 0 để kiểm tra hành vi ở mức khác.'],
      answer: 'Em tính tay một ca sát ranh giới. Với B bằng 16 và mảng [0, 15, 16, 255], bin 0 có hai phần tử, bin 1 có một, bin 15 có một. Em kiểm từng ô của cả hai bản với đáp án ấy. Nếu cả hai cùng tính nhầm byte 16 vào bin 0, hai vector vẫn khớp nhau, nhưng sẽ sai so với đáp án tính tay.',
      mistakes: ['Chỉ so tổng các bộ đếm.', 'Cho rằng một lượt kiểm thử thành công đã thử mọi cách các luồng có thể chạy xen kẽ.'],
      followUp: 'Một lỗi lập trình bỏ phần tử cuối có thể bị lộ bằng ca N không chia hết cho số luồng như thế nào?'
    },
    {
      id: 'oral-atomic-vs-critical', lesson: 'atomic', level: 'Khó',
      question: 'Tại sao em chọn atomic thay vì đặt phép tăng trong một vùng critical?',
      hints: ['Chỉ cần bảo vệ câu lệnh nào?', 'Xét cập nhật vào hai bin khác nhau.'],
      points: ['Trong quét, xung đột thuộc từng ô counts[bin].', 'Atomic phù hợp một phép đọc–sửa–ghi được hỗ trợ.', 'Một critical dùng chung có thể tuần tự hóa cả sửa hai bin khác nhau. Hiệu năng cần được đo.'],
      answer: 'Hai luồng có thể tính cùng một bin nên chúng có thể cùng sửa một ô. Mỗi lượt chỉ tăng một ô, vì vậy em dùng atomic ngay ở phép tăng. Một critical dùng chung cũng có thể đếm đúng, nhưng luồng tăng bin 0 vẫn phải chờ nếu luồng khác đang tăng bin 15 trong vùng đó. Em sẽ đo trên cùng mảng để biết sự khác biệt về thời gian.',
      mistakes: ['Nói critical không giải quyết được data race.', 'Nói atomic bảo vệ cả vòng lặp hoặc luôn nhanh trên mọi máy.'],
      followUp: 'Nếu một thao tác phải cập nhật hai ô như một giao dịch, atomic trên từng ô riêng có đủ để bảo vệ ràng buộc giữa hai ô không?'
    },
    {
      id: 'oral-wide-tradeoff', lesson: 'atomic', level: 'Phản biện chuyên sâu',
      question: 'Nếu Local + Merge nhanh hơn Atomic ở một ca Skewed, em sẽ phân tích và bảo vệ kết luận đến mức nào?',
      hints: ['So ở cùng N, B, cùng mảng, số luồng thực tế và khoảng đo.', 'Xác định phần việc nào chuyển từ lúc quét sang lúc gộp.'],
      points: ['Phát biểu giới hạn theo cấu hình, lần đo và độ phân tán.', 'Liên hệ bin nóng với việc chuyển sang bộ đếm riêng, xem là cơ chế hợp lý.', 'Tính cả khởi tạo và gộp, xét chi phí Θ(T × B), rồi kiểm tra thêm Uniform và N nhỏ.'],
      answer: 'Em chỉ kết luận Local + Merge nhanh hơn cho cấu hình đã đo. Với Skewed, nhiều luồng của bản Atomic cùng muốn tăng bin 0, còn bản Local ghi vào các hàng riêng rồi mới gộp. Đó là cơ chế có thể giải thích chênh lệch. Em kiểm lại từng bin, xem độ dao động qua các lần chạy và tính cả thời gian khởi tạo, gộp. Sau đó em thử Uniform và mảng nhỏ hơn để xem kết luận thay đổi ra sao. Đây là tình huống giả định vì bản khảo sát chưa có số đo của nhóm.',
      mistakes: ['Suy ra Local luôn tốt hơn từ một điểm dữ liệu.', 'Cắt bước gộp khỏi đồng hồ, hoặc gán chắc chắn toàn bộ chênh lệch cho contention.'],
      followUp: 'Nếu số luồng tăng mà thời gian gộp tăng mạnh, em tách phép đo phụ như thế nào để kiểm tra giả thuyết?'
    }
  ]
};
