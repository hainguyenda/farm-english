// 7 ngày bài học tích hợp sẵn (B1 – giao tiếp đời sống & công sở).
// Mỗi ngày: 4 bài Nghe (listening), 4 câu Shadowing, 3 câu Phản xạ (reflex).
// listening.lines: s = 'A' | 'B' (2 giọng khác nhau), q = câu hỏi ý chính, answer = index đáp án đúng.

export const LESSONS = [
  {
    day: 1,
    topic: 'Morning routine & coffee',
    topicVi: 'Buổi sáng & cà phê',
    listening: [
      {
        lines: [
          { s: 'A', t: "Morning! You look tired. Rough night?" },
          { s: 'B', t: "Yeah, my neighbor's dog barked until two a.m. I need a strong coffee." },
        ],
        vi: 'A: Chào buổi sáng! Trông bạn mệt quá. Tối qua khó ngủ à? — B: Ừ, chó nhà hàng xóm sủa tới 2 giờ sáng. Mình cần một ly cà phê đậm.',
        q: 'Why is the man tired?',
        options: ['He worked late', "A dog kept him awake", 'He drank too much coffee'],
        answer: 1,
      },
      {
        lines: [{ s: 'A', t: "I usually take the bus, but today I'm walking because it's such a nice day." }],
        vi: 'Mình thường đi xe buýt, nhưng hôm nay mình đi bộ vì trời đẹp quá.',
        q: 'Which word did you hear?',
        options: ['walking', 'working', 'waiting'],
        answer: 0,
      },
      {
        lines: [
          { s: 'B', t: "Can I get a medium latte with oat milk, please?" },
          { s: 'A', t: "Sure. Anything else? Our banana bread is fresh this morning." },
          { s: 'B', t: "Oh, why not. I'll take a slice." },
        ],
        vi: 'B: Cho mình một ly latte cỡ vừa với sữa yến mạch nhé. — A: Vâng. Còn gì nữa không ạ? Bánh chuối sáng nay mới ra lò. — B: Ồ, sao không nhỉ. Cho mình một lát.',
        q: 'What does the customer order in the end?',
        options: ['Only a latte', 'A latte and banana bread', 'A tea and a muffin'],
        answer: 1,
      },
      {
        lines: [{ s: 'A', t: "If I don't check my phone first thing in the morning, I actually feel more relaxed all day." }],
        vi: 'Nếu mình không xem điện thoại ngay khi vừa thức dậy, mình thực sự thấy thư thái hơn cả ngày.',
        q: 'What is the main idea?',
        options: ['Phones help her relax', 'Not checking the phone early makes her calmer', 'She forgets her phone every morning'],
        answer: 1,
      },
    ],
    shadowing: [
      { t: "I'm not really a morning person.", vi: 'Mình không hẳn là người dậy sớm/tỉnh táo buổi sáng.' },
      { t: 'Can I get a coffee to go, please?', vi: 'Cho mình một ly cà phê mang đi nhé.' },
      { t: 'I usually wake up around seven.', vi: 'Mình thường thức dậy khoảng 7 giờ.' },
      { t: "I'm running a little late this morning.", vi: 'Sáng nay mình hơi trễ một chút.' },
    ],
    reflex: [
      { q: 'What time do you usually get up?', vi: 'Bạn thường dậy lúc mấy giờ?', frame: 'I usually get up at ... because ...', sample: 'I usually get up at six thirty because I like to have a quiet breakfast.' },
      { q: 'Do you prefer coffee or tea?', vi: 'Bạn thích cà phê hay trà hơn?', frame: 'I prefer ... It helps me ...', sample: 'I prefer coffee. It helps me wake up and focus.' },
      { q: 'How do you get to work?', vi: 'Bạn đi làm bằng gì?', frame: 'I usually go by ... It takes about ...', sample: 'I usually go by motorbike. It takes about twenty minutes.' },
    ],
  },
  {
    day: 2,
    topic: 'Office small talk',
    topicVi: 'Chuyện phiếm nơi công sở',
    listening: [
      {
        lines: [
          { s: 'A', t: 'How was your weekend?' },
          { s: 'B', t: "Pretty quiet, actually. I just stayed home and caught up on some sleep." },
        ],
        vi: 'A: Cuối tuần của bạn thế nào? — B: Thật ra khá yên tĩnh. Mình chỉ ở nhà và ngủ bù.',
        q: 'What did the man do last weekend?',
        options: ['He went on a trip', 'He rested at home', 'He worked overtime'],
        answer: 1,
      },
      {
        lines: [{ s: 'B', t: "Have you met the new guy in marketing? He seems really friendly." }],
        vi: 'Bạn đã gặp anh chàng mới bên phòng marketing chưa? Anh ấy có vẻ rất thân thiện.',
        q: 'Which word did you hear?',
        options: ['funny', 'friendly', 'famous'],
        answer: 1,
      },
      {
        lines: [
          { s: 'A', t: "Is it just me, or is it freezing in here?" },
          { s: 'B', t: "It's not just you. I think someone turned the air conditioning way down." },
        ],
        vi: 'A: Chỉ mình mình thấy hay trong này lạnh cóng vậy? — B: Không chỉ bạn đâu. Mình nghĩ ai đó đã chỉnh điều hòa xuống thấp quá.',
        q: 'What is the problem?',
        options: ['The office is too cold', 'The office is too noisy', 'The air conditioner is broken'],
        answer: 0,
      },
      {
        lines: [
          { s: 'B', t: "A few of us are grabbing lunch at the noodle place. Want to join?" },
          { s: 'A', t: "I'd love to, but I have a call at twelve. Next time for sure!" },
        ],
        vi: 'B: Vài người tụi mình đi ăn trưa ở quán mì. Đi cùng không? — A: Mình rất muốn, nhưng mình có cuộc gọi lúc 12 giờ. Lần sau nhất định nhé!',
        q: 'Why can\'t the woman join?',
        options: ["She doesn't like noodles", 'She has a call at noon', 'She already ate'],
        answer: 1,
      },
    ],
    shadowing: [
      { t: 'How was your weekend?', vi: 'Cuối tuần của bạn thế nào?' },
      { t: "It's been a busy week so far.", vi: 'Tuần này tới giờ bận quá.' },
      { t: 'Do you want to grab lunch later?', vi: 'Lát nữa đi ăn trưa không?' },
      { t: "I'd love to, but I'm swamped today.", vi: 'Mình rất muốn, nhưng hôm nay mình ngập việc.' },
    ],
    reflex: [
      { q: 'How was your weekend?', vi: 'Cuối tuần của bạn thế nào?', frame: 'It was ... I ...', sample: 'It was great. I went to the park with my family.' },
      { q: 'Are you busy today?', vi: 'Hôm nay bạn bận không?', frame: 'Yes, a bit. I have to ... / Not really, ...', sample: 'Yes, a bit. I have to finish a report before lunch.' },
      { q: 'Do you want to grab a coffee after work?', vi: 'Tan làm đi uống cà phê không?', frame: "Sure, that sounds ... / Sorry, I can't because ...", sample: "Sorry, I can't today because I have to pick up my kid. Maybe tomorrow?" },
    ],
  },
  {
    day: 3,
    topic: 'Meetings & scheduling',
    topicVi: 'Họp hành & sắp lịch',
    listening: [
      {
        lines: [
          { s: 'A', t: "Can we push the meeting to Thursday? Something came up on Wednesday." },
          { s: 'B', t: 'No problem. Does ten o\'clock still work for you?' },
        ],
        vi: 'A: Mình dời cuộc họp sang thứ Năm được không? Thứ Tư có việc đột xuất. — B: Không sao. 10 giờ vẫn ổn với bạn chứ?',
        q: 'When will the meeting probably happen?',
        options: ['Wednesday at ten', 'Thursday at ten', 'Thursday at two'],
        answer: 1,
      },
      {
        lines: [{ s: 'B', t: "Let's keep this short. I just want a quick update from everyone." }],
        vi: 'Mình họp ngắn thôi. Mình chỉ cần mỗi người cập nhật nhanh.',
        q: 'What does the speaker want?',
        options: ['A long discussion', 'A quick update', 'A new plan'],
        answer: 1,
      },
      {
        lines: [
          { s: 'A', t: "Sorry, I didn't catch that. Could you say it again?" },
          { s: 'B', t: "Sure. I said the deadline is the end of the month, not next Friday." },
        ],
        vi: 'A: Xin lỗi, mình nghe không kịp. Bạn nói lại được không? — B: Được. Mình nói hạn chót là cuối tháng, không phải thứ Sáu tới.',
        q: 'When is the deadline?',
        options: ['Next Friday', 'Tomorrow', 'The end of the month'],
        answer: 2,
      },
      {
        lines: [{ s: 'A', t: "I'll send out the meeting notes this afternoon so everyone is on the same page." }],
        vi: 'Chiều nay mình sẽ gửi biên bản họp để mọi người cùng nắm thông tin.',
        q: 'Which phrase did you hear?',
        options: ['on the same page', 'on the same day', 'at the same place'],
        answer: 0,
      },
    ],
    shadowing: [
      { t: 'Does Thursday morning work for you?', vi: 'Sáng thứ Năm có tiện cho bạn không?' },
      { t: "Sorry, I didn't catch that.", vi: 'Xin lỗi, mình nghe không kịp.' },
      { t: "Let's move on to the next point.", vi: 'Mình chuyển sang ý tiếp theo nhé.' },
      { t: "I'll send you the details by email.", vi: 'Mình sẽ gửi chi tiết cho bạn qua email.' },
    ],
    reflex: [
      { q: 'When are you free this week?', vi: 'Tuần này bạn rảnh khi nào?', frame: "I'm free on ... after ...", sample: "I'm free on Tuesday after three, or Friday morning." },
      { q: 'Can we move our meeting to tomorrow?', vi: 'Mình dời cuộc họp sang mai được không?', frame: 'Sure, what time ...? / Sorry, tomorrow I ...', sample: 'Sure, what time works for you? I am free after lunch.' },
      { q: 'Could you give us a quick update on your project?', vi: 'Bạn cập nhật nhanh về dự án được không?', frame: "Sure. So far we've ... Next, we're going to ...", sample: "Sure. So far we've finished the design. Next, we're going to test it with users." },
    ],
  },
  {
    day: 4,
    topic: 'Shopping & eating out',
    topicVi: 'Mua sắm & đi ăn',
    listening: [
      {
        lines: [
          { s: 'B', t: 'Hi, do you have this shirt in a larger size?' },
          { s: 'A', t: "Let me check. We have a large, but only in blue." },
        ],
        vi: 'B: Chào chị, áo này có cỡ lớn hơn không? — A: Để em kiểm tra. Có size L, nhưng chỉ còn màu xanh dương.',
        q: 'What is available?',
        options: ['A large in blue', 'A medium in red', 'Nothing in his size'],
        answer: 0,
      },
      {
        lines: [
          { s: 'A', t: 'Are you ready to order?' },
          { s: 'B', t: "Almost. What would you recommend? It's my first time here." },
        ],
        vi: 'A: Anh gọi món chưa ạ? — B: Gần rồi. Em gợi ý món gì? Lần đầu anh tới đây.',
        q: 'What does the customer ask for?',
        options: ['The bill', 'A recommendation', 'A table by the window'],
        answer: 1,
      },
      {
        lines: [{ s: 'B', t: "Could we get the bill, please? And can we pay separately?" }],
        vi: 'Cho tụi mình xin hóa đơn nhé? Tụi mình trả riêng được không?',
        q: 'Which word did you hear?',
        options: ['separately', 'together', 'quickly'],
        answer: 0,
      },
      {
        lines: [
          { s: 'A', t: "This jacket is on sale. It's thirty percent off today only." },
          { s: 'B', t: "That's a good deal, but I'll think about it." },
        ],
        vi: 'A: Áo khoác này đang giảm giá 30%, chỉ hôm nay thôi. — B: Giá hời đấy, nhưng để mình suy nghĩ đã.',
        q: 'Does the man buy the jacket now?',
        options: ['Yes, immediately', 'No, he wants to think about it', 'Yes, but in another color'],
        answer: 1,
      },
    ],
    shadowing: [
      { t: 'Do you have this in a smaller size?', vi: 'Cái này có size nhỏ hơn không?' },
      { t: "I'm just looking, thanks.", vi: 'Mình chỉ xem thôi, cảm ơn.' },
      { t: 'Could we get the bill, please?', vi: 'Cho tụi mình xin hóa đơn nhé.' },
      { t: "I'll have the same, please.", vi: 'Cho mình món giống vậy nhé.' },
    ],
    reflex: [
      { q: 'Can I help you find something?', vi: 'Tôi có thể giúp bạn tìm gì không?', frame: "Yes, I'm looking for ... / No thanks, I'm just ...", sample: "Yes, I'm looking for a pair of running shoes." },
      { q: 'What would you like to drink?', vi: 'Bạn muốn uống gì?', frame: "I'll have ..., please.", sample: "I'll have an iced tea with less sugar, please." },
      { q: 'How was your meal?', vi: 'Bữa ăn thế nào ạ?', frame: 'It was ... The ... was really ...', sample: 'It was delicious. The soup was really tasty.' },
    ],
  },
  {
    day: 5,
    topic: 'Phone calls & emails',
    topicVi: 'Điện thoại & email công việc',
    listening: [
      {
        lines: [
          { s: 'A', t: "Hi, this is Linh from the design team. Is Mark available?" },
          { s: 'B', t: "I'm afraid he's in a meeting. Can I take a message?" },
        ],
        vi: 'A: Chào anh, em là Linh bên nhóm thiết kế. Anh Mark có đó không ạ? — B: Tiếc là anh ấy đang họp. Tôi nhắn lại giúp nhé?',
        q: 'Why can\'t Linh talk to Mark?',
        options: ['He is on vacation', 'He is in a meeting', 'He left the company'],
        answer: 1,
      },
      {
        lines: [{ s: 'B', t: "Just a quick reminder that the report is due tomorrow at noon." }],
        vi: 'Nhắc nhanh là báo cáo phải nộp trước trưa mai.',
        q: 'When is the report due?',
        options: ['Today at noon', 'Tomorrow at noon', 'Tomorrow evening'],
        answer: 1,
      },
      {
        lines: [
          { s: 'A', t: "Sorry, you're breaking up. I can barely hear you." },
          { s: 'B', t: "Let me call you back in five minutes. I'll find a better signal." },
        ],
        vi: 'A: Xin lỗi, tiếng bạn bị ngắt quãng. Mình gần như không nghe được. — B: Để mình gọi lại sau 5 phút. Mình sẽ tìm chỗ sóng tốt hơn.',
        q: 'What is the problem?',
        options: ['Bad phone signal', 'Wrong number', 'No battery'],
        answer: 0,
      },
      {
        lines: [{ s: 'A', t: "Please find the file attached, and let me know if you have any questions." }],
        vi: 'Vui lòng xem tệp đính kèm, và cho tôi biết nếu bạn có câu hỏi nào nhé.',
        q: 'Which word did you hear?',
        options: ['attached', 'attacked', 'accepted'],
        answer: 0,
      },
    ],
    shadowing: [
      { t: 'Can I take a message?', vi: 'Tôi nhắn lại giúp bạn nhé?' },
      { t: "Sorry, you're breaking up.", vi: 'Xin lỗi, tiếng bạn bị ngắt quãng.' },
      { t: "I'll call you back in five minutes.", vi: 'Mình sẽ gọi lại cho bạn sau 5 phút.' },
      { t: 'Please let me know if you have any questions.', vi: 'Cho mình biết nếu bạn có câu hỏi nhé.' },
    ],
    reflex: [
      { q: 'Hello, can I speak to your manager, please?', vi: 'Xin chào, tôi nói chuyện với quản lý của bạn được không?', frame: "I'm sorry, she's ... Can I ...?", sample: "I'm sorry, she's out of the office today. Can I take a message?" },
      { q: 'Did you get my email this morning?', vi: 'Bạn nhận được email của tôi sáng nay chưa?', frame: "Yes, I did. I'll ... / Not yet, let me ...", sample: "Yes, I did. I'll reply to you this afternoon." },
      { q: 'When can you send me the file?', vi: 'Khi nào bạn gửi tôi tệp đó được?', frame: 'I can send it ... at the latest.', sample: 'I can send it by Friday morning at the latest.' },
    ],
  },
  {
    day: 6,
    topic: 'Weekend plans & hobbies',
    topicVi: 'Kế hoạch cuối tuần & sở thích',
    listening: [
      {
        lines: [
          { s: 'B', t: 'Any plans for the weekend?' },
          { s: 'A', t: "I'm thinking of going hiking if the weather is nice. Want to come?" },
        ],
        vi: 'B: Cuối tuần có kế hoạch gì không? — A: Mình định đi leo núi nếu trời đẹp. Muốn đi cùng không?',
        q: 'What does the woman plan to do?',
        options: ['Go hiking', 'Go shopping', 'Stay home'],
        answer: 0,
      },
      {
        lines: [{ s: 'A', t: "I've been learning to cook Italian food. Last night I made pasta from scratch." }],
        vi: 'Dạo này mình đang học nấu món Ý. Tối qua mình tự làm mì pasta từ đầu.',
        q: 'What is her new hobby?',
        options: ['Painting', 'Cooking', 'Learning Italian'],
        answer: 1,
      },
      {
        lines: [
          { s: 'B', t: "I can't make it on Saturday, but Sunday works for me." },
          { s: 'A', t: "Great, let's say Sunday at three then." },
        ],
        vi: 'B: Thứ Bảy mình không đi được, nhưng Chủ nhật thì được. — A: Tuyệt, vậy chốt Chủ nhật lúc 3 giờ nhé.',
        q: 'When will they meet?',
        options: ['Saturday at three', 'Sunday at three', 'Sunday morning'],
        answer: 1,
      },
      {
        lines: [{ s: 'B', t: "Honestly, my favorite way to relax is reading a good book with some music on." }],
        vi: 'Thật lòng mà nói, cách thư giãn yêu thích của mình là đọc một cuốn sách hay kèm chút nhạc.',
        q: 'Which word did you hear?',
        options: ['relax', 'react', 'repeat'],
        answer: 0,
      },
    ],
    shadowing: [
      { t: 'Do you have any plans for the weekend?', vi: 'Cuối tuần bạn có kế hoạch gì không?' },
      { t: "I can't make it on Saturday.", vi: 'Thứ Bảy mình không đi được.' },
      { t: "I've been really into cooking lately.", vi: 'Dạo này mình rất mê nấu ăn.' },
      { t: 'That sounds like fun, count me in!', vi: 'Nghe vui đấy, tính cả mình nhé!' },
    ],
    reflex: [
      { q: 'What do you like to do in your free time?', vi: 'Lúc rảnh bạn thích làm gì?', frame: 'In my free time, I like to ... because ...', sample: 'In my free time, I like to watch movies because it helps me relax.' },
      { q: "We're having a party on Saturday. Can you come?", vi: 'Thứ Bảy tụi mình tổ chức tiệc. Bạn tới được không?', frame: "I'd love to! What time ...? / Sorry, I can't make it because ...", sample: "I'd love to! What time does it start?" },
      { q: 'What did you do last weekend?', vi: 'Cuối tuần trước bạn làm gì?', frame: 'Last weekend I ... It was ...', sample: 'Last weekend I visited my parents. It was really nice.' },
    ],
  },
  {
    day: 7,
    topic: 'Problems & asking for help',
    topicVi: 'Gặp sự cố & nhờ giúp đỡ',
    listening: [
      {
        lines: [
          { s: 'A', t: "My laptop keeps freezing. Do you know who I should talk to?" },
          { s: 'B', t: "Try the IT help desk on the second floor. They're really helpful." },
        ],
        vi: 'A: Laptop của mình cứ bị đơ. Bạn biết mình nên hỏi ai không? — B: Thử bộ phận IT ở tầng hai xem. Họ hỗ trợ nhiệt tình lắm.',
        q: 'Where should she go?',
        options: ['The second floor', 'The reception', 'A computer shop'],
        answer: 0,
      },
      {
        lines: [{ s: 'B', t: "Would you mind giving me a hand with these boxes? They're heavier than they look." }],
        vi: 'Bạn phụ mình mấy cái thùng này được không? Chúng nặng hơn vẻ ngoài.',
        q: 'What does the man want?',
        options: ['Help carrying boxes', 'To borrow a pen', 'Directions'],
        answer: 0,
      },
      {
        lines: [
          { s: 'A', t: "I think I left my wallet in the taxi. What should I do?" },
          { s: 'B', t: "Don't panic. Do you have the receipt? We can call the company." },
        ],
        vi: 'A: Mình nghĩ mình để quên ví trên taxi rồi. Phải làm sao đây? — B: Đừng hoảng. Bạn có hóa đơn không? Mình có thể gọi cho hãng.',
        q: 'What did the woman lose?',
        options: ['Her phone', 'Her wallet', 'Her keys'],
        answer: 1,
      },
      {
        lines: [{ s: 'A', t: "No worries, these things happen. Let's figure it out together." }],
        vi: 'Đừng lo, chuyện này vẫn hay xảy ra mà. Cùng nhau tìm cách giải quyết nhé.',
        q: 'Which phrase did you hear?',
        options: ['figure it out', 'find it out', 'fill it out'],
        answer: 0,
      },
    ],
    shadowing: [
      { t: 'Could you give me a hand with this?', vi: 'Bạn giúp mình một tay việc này được không?' },
      { t: 'My computer keeps freezing.', vi: 'Máy tính của mình cứ bị đơ.' },
      { t: "No worries, it happens.", vi: 'Đừng lo, chuyện thường mà.' },
      { t: "Let's figure it out together.", vi: 'Cùng nhau tìm cách giải quyết nhé.' },
    ],
    reflex: [
      { q: 'You look stressed. Is everything okay?', vi: 'Trông bạn căng thẳng. Mọi thứ ổn chứ?', frame: "Not really. I ... / Yes, I'm just ...", sample: "Not really. I have too many deadlines this week." },
      { q: 'Could you help me with this printer?', vi: 'Bạn giúp tôi cái máy in này được không?', frame: "Sure, what's the problem? / Sorry, I'm not sure, but ...", sample: "Sure, what's the problem? Is it out of paper?" },
      { q: 'What do you do when you feel stressed?', vi: 'Bạn làm gì khi thấy căng thẳng?', frame: 'When I feel stressed, I usually ...', sample: 'When I feel stressed, I usually go for a walk and listen to music.' },
    ],
  },
];

// Từ vựng mở khoá khi thu hoạch (4 từ / ngày), theo thứ tự ngày trong LESSONS.
export const VOCAB = [
  [
    { w: 'routine', ipa: '/ruːˈtiːn/', pos: 'danh từ', vi: 'thói quen hằng ngày', ex: 'My morning routine is very simple.', exVi: 'Thói quen buổi sáng của mình rất đơn giản.' },
    { w: 'relaxed', ipa: '/rɪˈlækst/', pos: 'tính từ', vi: 'thư thái, thoải mái', ex: 'I feel more relaxed without my phone.', exVi: 'Mình thấy thư thái hơn khi không cầm điện thoại.' },
    { w: 'run late', ipa: '/rʌn leɪt/', pos: 'cụm động từ', vi: 'bị trễ', ex: "Sorry, I'm running a little late.", exVi: 'Xin lỗi, mình đang bị trễ một chút.' },
    { w: 'to go', ipa: '/tə ɡoʊ/', pos: 'cụm từ', vi: 'mang đi (đồ ăn/uống)', ex: 'Can I get a latte to go?', exVi: 'Cho mình một ly latte mang đi nhé?' },
  ],
  [
    { w: 'swamped', ipa: '/swɑːmpt/', pos: 'tính từ', vi: 'ngập việc', ex: "I'm completely swamped this week.", exVi: 'Tuần này mình ngập việc luôn.' },
    { w: 'catch up on', ipa: '/kætʃ ʌp ɑːn/', pos: 'cụm động từ', vi: 'làm bù, bắt kịp', ex: 'I stayed home to catch up on sleep.', exVi: 'Mình ở nhà để ngủ bù.' },
    { w: 'grab lunch', ipa: '/ɡræb lʌntʃ/', pos: 'cụm từ', vi: 'đi ăn trưa (nhanh)', ex: "Let's grab lunch after the meeting.", exVi: 'Họp xong mình đi ăn trưa nhé.' },
    { w: 'colleague', ipa: '/ˈkɑːliːɡ/', pos: 'danh từ', vi: 'đồng nghiệp', ex: 'My new colleague is really friendly.', exVi: 'Đồng nghiệp mới của mình rất thân thiện.' },
  ],
  [
    { w: 'deadline', ipa: '/ˈdedlaɪn/', pos: 'danh từ', vi: 'hạn chót', ex: 'The deadline is the end of the month.', exVi: 'Hạn chót là cuối tháng.' },
    { w: 'reschedule', ipa: '/ˌriːˈskedʒuːl/', pos: 'động từ', vi: 'dời lịch, sắp xếp lại', ex: 'Can we reschedule the meeting to Thursday?', exVi: 'Mình dời cuộc họp sang thứ Năm được không?' },
    { w: 'update', ipa: '/ˈʌpdeɪt/', pos: 'danh từ', vi: 'thông tin cập nhật', ex: 'Could you give us a quick update?', exVi: 'Bạn cập nhật nhanh cho mọi người được không?' },
    { w: 'on the same page', ipa: '/ɑːn ðə seɪm peɪdʒ/', pos: 'thành ngữ', vi: 'cùng hiểu một ý', ex: "Let's make sure we're on the same page.", exVi: 'Mình cùng chắc chắn là hiểu ý nhau nhé.' },
  ],
  [
    { w: 'recommend', ipa: '/ˌrekəˈmend/', pos: 'động từ', vi: 'gợi ý, giới thiệu', ex: 'What would you recommend here?', exVi: 'Ở đây bạn gợi ý món gì?' },
    { w: 'on sale', ipa: '/ɑːn seɪl/', pos: 'cụm từ', vi: 'đang giảm giá', ex: 'This jacket is on sale today.', exVi: 'Áo khoác này hôm nay đang giảm giá.' },
    { w: 'bill', ipa: '/bɪl/', pos: 'danh từ', vi: 'hóa đơn', ex: 'Could we get the bill, please?', exVi: 'Cho tụi mình xin hóa đơn nhé.' },
    { w: 'separately', ipa: '/ˈsepərətli/', pos: 'trạng từ', vi: 'riêng (từng người)', ex: 'Can we pay separately?', exVi: 'Tụi mình trả riêng được không?' },
  ],
  [
    { w: 'available', ipa: '/əˈveɪləbl/', pos: 'tính từ', vi: 'rảnh, có mặt', ex: 'Is Mark available right now?', exVi: 'Anh Mark có rảnh lúc này không?' },
    { w: 'attach', ipa: '/əˈtætʃ/', pos: 'động từ', vi: 'đính kèm', ex: "I've attached the file to this email.", exVi: 'Mình đã đính kèm tệp trong email này.' },
    { w: 'reminder', ipa: '/rɪˈmaɪndər/', pos: 'danh từ', vi: 'lời nhắc', ex: 'Just a quick reminder about the report.', exVi: 'Nhắc nhanh về bản báo cáo nhé.' },
    { w: 'break up', ipa: '/breɪk ʌp/', pos: 'cụm động từ', vi: '(tiếng) bị ngắt quãng', ex: "Sorry, you're breaking up.", exVi: 'Xin lỗi, tiếng bạn bị ngắt quãng.' },
  ],
  [
    { w: 'hiking', ipa: '/ˈhaɪkɪŋ/', pos: 'danh từ', vi: 'đi bộ đường dài, leo núi', ex: "Let's go hiking this weekend.", exVi: 'Cuối tuần này đi leo núi nhé.' },
    { w: 'from scratch', ipa: '/frəm skrætʃ/', pos: 'thành ngữ', vi: 'từ đầu, tự làm hết', ex: 'I made the pasta from scratch.', exVi: 'Mình tự làm mì pasta từ đầu.' },
    { w: 'count me in', ipa: '/kaʊnt mi ɪn/', pos: 'thành ngữ', vi: 'tính cả tôi nhé', ex: 'A picnic? Count me in!', exVi: 'Đi picnic à? Tính cả mình nhé!' },
    { w: 'be into', ipa: '/bi ˈɪntuː/', pos: 'cụm động từ', vi: 'mê, thích', ex: "I've been really into cooking lately.", exVi: 'Dạo này mình rất mê nấu ăn.' },
  ],
  [
    { w: 'freeze', ipa: '/friːz/', pos: 'động từ', vi: '(máy) bị đơ', ex: 'My laptop keeps freezing.', exVi: 'Laptop của mình cứ bị đơ.' },
    { w: 'give someone a hand', ipa: '/ɡɪv ə hænd/', pos: 'thành ngữ', vi: 'giúp ai một tay', ex: 'Could you give me a hand with this?', exVi: 'Bạn giúp mình một tay được không?' },
    { w: 'figure out', ipa: '/ˈfɪɡjər aʊt/', pos: 'cụm động từ', vi: 'tìm ra cách', ex: "Let's figure it out together.", exVi: 'Cùng nhau tìm cách nhé.' },
    { w: 'stressed', ipa: '/strest/', pos: 'tính từ', vi: 'căng thẳng', ex: 'You look stressed. Are you okay?', exVi: 'Trông bạn căng thẳng. Bạn ổn chứ?' },
  ],
];
