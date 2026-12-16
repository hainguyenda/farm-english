// Bước 2: bài Đọc (Bảng tin) và Viết (Nhật ký) cho 7 ngày, cùng thứ tự với LESSONS.
// reading.gloss: từ/cụm từ -> nghĩa ngắn (chạm vào từ trong bài để xem).
// writing.words: từ bắt buộc dùng; match: các chuỗi chấp nhận khi kiểm tra.

export const READING = [
  {
    title: 'Tin nhắn của Tom',
    text: "Hi Mai! I'm running a little late this morning. The bus didn't come, so I'm walking to the office. Could you grab me a coffee to go from the café downstairs? A medium latte with oat milk, please. I'll pay you back at lunch. Also, our meeting with the design team starts at nine thirty, not nine. See you soon! – Tom",
    gloss: {
      'running late': 'đang bị trễ', late: 'muộn, trễ', bus: 'xe buýt', walking: 'đi bộ', office: 'văn phòng',
      grab: 'lấy/mua nhanh', 'to go': 'mang đi', downstairs: 'ở tầng dưới', medium: 'cỡ vừa', 'oat milk': 'sữa yến mạch',
      'pay you back': 'trả lại tiền cho bạn', lunch: 'bữa trưa', meeting: 'cuộc họp', 'design team': 'nhóm thiết kế', starts: 'bắt đầu',
    },
    questions: [
      { q: 'Why is Tom late?', options: ["The bus didn't come", 'He overslept', 'He was at the café'], answer: 0 },
      { q: 'What time does the meeting start?', options: ['9:00', '9:30', '10:00'], answer: 1 },
    ],
  },
  {
    title: 'Email chào đồng nghiệp mới',
    text: "Hi everyone, please welcome our new colleague, Sarah! She joins the marketing team today. Sarah loves hiking and makes amazing banana bread, so please say hi. We're grabbing lunch together at the noodle place at twelve thirty to welcome her. If you're swamped and can't come, no worries, just send her a quick message. Thanks, Linda",
    gloss: {
      welcome: 'chào đón', colleague: 'đồng nghiệp', joins: 'gia nhập', 'marketing team': 'phòng marketing', hiking: 'leo núi, đi bộ đường dài',
      amazing: 'tuyệt vời', 'say hi': 'chào hỏi', 'grabbing lunch': 'đi ăn trưa', together: 'cùng nhau', swamped: 'ngập việc',
      'no worries': 'đừng lo', quick: 'nhanh, ngắn', message: 'tin nhắn',
    },
    questions: [
      { q: 'Which team does Sarah join?', options: ['Design', 'Marketing', 'IT'], answer: 1 },
      { q: 'What time is the lunch?', options: ['12:00', '12:30', '1:00'], answer: 1 },
    ],
  },
  {
    title: 'Thông báo dời lịch họp',
    text: "Hi team, the project meeting is rescheduled to Thursday at 10 a.m. because the client is busy on Wednesday. Please prepare a short update on your tasks, about two or three minutes each. The deadline for the first design is still the end of the month. I'll send the notes after the meeting so we're all on the same page. Thanks, David",
    gloss: {
      project: 'dự án', rescheduled: 'được dời lịch', client: 'khách hàng', busy: 'bận', prepare: 'chuẩn bị', short: 'ngắn',
      update: 'thông tin cập nhật', tasks: 'nhiệm vụ, đầu việc', each: 'mỗi (người)', deadline: 'hạn chót', still: 'vẫn',
      notes: 'biên bản, ghi chú', 'on the same page': 'cùng hiểu một ý',
    },
    questions: [
      { q: 'Why was the meeting moved?', options: ['The client is busy on Wednesday', 'David is sick', 'There is no room'], answer: 0 },
      { q: 'What should each person prepare?', options: ['A long report', 'A short update', 'Slides for the client'], answer: 1 },
    ],
  },
  {
    title: 'Quảng cáo chợ cuối tuần',
    text: "Weekend sale at Green Street Market! All jackets are 30% off on Saturday and Sunday. Buy two T-shirts and get one free. Our café on the second floor recommends the new mango smoothie. You can pay by card or cash, and you can return items within 14 days if you keep the bill. Opening hours: 9 a.m. to 9 p.m.",
    gloss: {
      sale: 'đợt giảm giá', jackets: 'áo khoác', off: 'giảm (giá)', free: 'miễn phí', 'second floor': 'tầng hai',
      recommends: 'gợi ý, giới thiệu', smoothie: 'sinh tố', card: 'thẻ', cash: 'tiền mặt', return: 'trả lại (hàng)',
      items: 'món hàng', within: 'trong vòng', bill: 'hóa đơn', 'opening hours': 'giờ mở cửa',
    },
    questions: [
      { q: 'How much are jackets off?', options: ['13%', '30%', '50%'], answer: 1 },
      { q: 'What do you need to return an item?', options: ['The bill', 'A membership card', 'The box'], answer: 0 },
    ],
  },
  {
    title: 'Email trả lời khách',
    text: "Dear Ms. Tran, thank you for your email. I'm afraid Mr. Lee is not available this week because he is on a business trip. I have attached the price list you asked for. Mr. Lee will call you back next Monday morning. Just a reminder: our office closes early on Friday. Please let me know if you have any questions. Best regards, Anna",
    gloss: {
      "i'm afraid": 'tôi e là (lịch sự báo tin xấu)', available: 'rảnh, có mặt', 'business trip': 'chuyến công tác', attached: 'đã đính kèm',
      'price list': 'bảng giá', 'asked for': 'đã yêu cầu', 'call you back': 'gọi lại cho bạn', reminder: 'lời nhắc',
      closes: 'đóng cửa', early: 'sớm', 'let me know': 'cho tôi biết', 'best regards': 'trân trọng',
    },
    questions: [
      { q: 'Why is Mr. Lee not available?', options: ['He is on a business trip', 'He is sick', 'He is in a meeting'], answer: 0 },
      { q: 'What did Anna attach?', options: ['A contract', 'The price list', 'A photo'], answer: 1 },
    ],
  },
  {
    title: 'Tin nhắn rủ đi leo núi',
    text: "Hey guys! Who wants to go hiking on Sunday? The weather looks great. We'll meet at the park gate at seven and walk to the waterfall. It takes about two hours. Bring water and comfortable shoes. After that, my sister will cook lunch from scratch at her house. Reply by Friday so I know how many people are coming. Count me in, of course! – Ben",
    gloss: {
      hiking: 'leo núi, đi bộ đường dài', weather: 'thời tiết', 'park gate': 'cổng công viên', waterfall: 'thác nước',
      'takes about': 'mất khoảng', bring: 'mang theo', comfortable: 'thoải mái', shoes: 'giày', 'from scratch': 'tự làm từ đầu',
      reply: 'trả lời', 'count me in': 'tính cả tôi nhé', 'of course': 'tất nhiên',
    },
    questions: [
      { q: 'Where will they meet?', options: ['At the waterfall', 'At the park gate', "At Ben's house"], answer: 1 },
      { q: 'What should people bring?', options: ['Food and money', 'Water and comfortable shoes', 'A camera'], answer: 1 },
    ],
  },
  {
    title: 'Thông báo của phòng IT',
    text: "IT Help Desk notice: If your laptop keeps freezing, please restart it first and close the apps you are not using. Still not working? Come to the second floor between 9 and 5, or send us a message with a photo of the problem. Don't panic if you lose a file. We can often figure out how to get it back. We're always happy to give you a hand!",
    gloss: {
      'help desk': 'bộ phận hỗ trợ', notice: 'thông báo', 'keeps freezing': 'cứ bị đơ', restart: 'khởi động lại', close: 'đóng, tắt',
      apps: 'ứng dụng', still: 'vẫn', problem: 'sự cố, vấn đề', panic: 'hoảng loạn', lose: 'làm mất', file: 'tệp',
      'figure out': 'tìm ra cách', 'get it back': 'lấy lại', 'give you a hand': 'giúp bạn một tay',
    },
    questions: [
      { q: 'What should you do first?', options: ['Call IT', 'Restart the laptop', 'Buy a new laptop'], answer: 1 },
      { q: 'Where is the help desk?', options: ['First floor', 'Second floor', 'Reception'], answer: 1 },
    ],
  },
];

export const WRITING = [
  {
    prompt: 'Viết 2–3 câu kể về buổi sáng của bạn hôm nay.',
    promptEn: 'Describe your morning today.',
    words: [{ w: 'routine', match: ['routine'] }, { w: 'relaxed', match: ['relaxed'] }],
    sample: 'My morning routine is simple. I make coffee and read the news on my phone. I feel relaxed before I go to work.',
  },
  {
    prompt: 'Viết 2–3 câu giới thiệu một đồng nghiệp (hoặc bạn học).',
    promptEn: 'Introduce a colleague or classmate.',
    words: [{ w: 'colleague', match: ['colleague'] }, { w: 'swamped', match: ['swamped'] }],
    sample: 'My colleague Nam works in the IT team. He is always swamped, but he still helps everyone. We often grab lunch together.',
  },
  {
    prompt: 'Viết email ngắn 2–3 câu xin dời lịch họp sang ngày khác.',
    promptEn: 'Write a short email asking to move a meeting.',
    words: [{ w: 'reschedule', match: ['reschedule'] }, { w: 'deadline', match: ['deadline'] }],
    sample: 'Hi Lan, could we reschedule our meeting to Friday morning? I have an urgent deadline on Thursday. Thank you for understanding.',
  },
  {
    prompt: 'Viết 2–3 câu kể về lần đi mua sắm hoặc đi ăn gần đây.',
    promptEn: 'Write about a recent shopping trip or meal out.',
    words: [{ w: 'recommend', match: ['recommend'] }, { w: 'on sale', match: ['on sale'] }],
    sample: 'Last weekend I bought a jacket that was on sale. Then I tried a new café. I recommend their mango smoothie.',
  },
  {
    prompt: 'Viết trả lời email 2–3 câu: bạn đã nhận được tệp và sẽ phản hồi sau.',
    promptEn: 'Reply to an email: you received the file and will respond later.',
    words: [{ w: 'attach', match: ['attach'] }, { w: 'available', match: ['available'] }],
    sample: 'Thank you for the attached file. I will read it today. I am available for a call tomorrow afternoon if you need.',
  },
  {
    prompt: 'Viết 2–3 câu nhắn rủ bạn bè đi chơi cuối tuần.',
    promptEn: 'Invite your friends to do something this weekend.',
    words: [{ w: 'hiking', match: ['hiking', 'hike'] }, { w: 'count me in', match: ['count me in', 'count you in'] }],
    sample: 'Do you want to go hiking on Saturday? The weather will be nice. Lan already said "count me in"!',
  },
  {
    prompt: 'Viết 2–3 câu nhờ ai đó giúp bạn một việc.',
    promptEn: 'Ask someone to help you with something.',
    words: [{ w: 'give someone a hand', match: ['a hand'] }, { w: 'figure out', match: ['figure out', 'figure it out', 'figure this out'] }],
    sample: 'Could you give me a hand with my laptop? It keeps freezing. I cannot figure out what the problem is.',
  },
];

// Đồ trang trí mua bằng vàng (đặt cố định trên bản đồ).
export const DECOR = [
  { id: 'flowerbed', name: 'Luống hoa', price: 50, x: 68, y: 112, w: 14, h: 5 },
  { id: 'cat', name: 'Mèo mướp', price: 60, x: 14, y: 94, w: 5, h: 4.4 },
  { id: 'dog', name: 'Chó Vàng', price: 80, x: 13, y: 108, w: 6, h: 5.3 },
  { id: 'scarecrow', name: 'Bù nhìn', price: 100, x: 53, y: 124, w: 7, h: 9.8 },
  { id: 'lantern', name: 'Đèn lồng (đôi)', price: 120, x: 0, y: 0, w: 0, h: 0 },
];
