// Mỗi kịch bản có 5 câu hỏi và 1 lời kết. Chế độ AI chỉ dùng câu mở đầu.
export const SCENES = [
  {
    id: 'cafe', title: 'Gọi món ở quán', goal: 'Gọi đồ uống, chọn cỡ và thanh toán.',
    role: 'You run a cafe. Help the customer order a drink, customize it and pay.',
    lines: [
      ['Welcome to my café! What would you like to drink?', 'Chào mừng đến quán! Bạn muốn uống gì?', "I'd like an iced coffee, please."],
      ['What size would you like?', 'Bạn muốn cỡ nào?', 'A small one, please.'],
      ['Would you like anything to eat with that?', 'Bạn có muốn ăn kèm gì không?', "Yes, I'll have a sandwich."],
      ['Is that for here or to go?', 'Bạn dùng tại đây hay mang đi?', 'To go, please.'],
      ['How would you like to pay?', 'Bạn muốn thanh toán thế nào?', 'Can I pay by card?'],
      ['Thanks! Your order will be ready in a minute.', 'Cảm ơn bạn! Chờ một phút là có món nhé.'],
    ],
  },
  {
    id: 'market', title: 'Đi chợ nông sản', goal: 'Hỏi giá và mua rau củ cho bữa tối.',
    role: 'You sell vegetables at a farmers’ market. Discuss produce, quantities and prices with a shopper.',
    lines: [
      ['Good morning! What vegetables are you looking for?', 'Chào buổi sáng! Bạn đang tìm loại rau củ nào?', 'Do you have any carrots?'],
      ['These are two dollars a kilo. How much do you need?', 'Chỗ này hai đô một ký. Bạn cần bao nhiêu?', 'Half a kilo, please.'],
      ['What are you making for dinner?', 'Tối nay bạn định nấu món gì?', "I'm making vegetable soup."],
      ['Would you like some fresh herbs too?', 'Bạn có muốn mua thêm rau thơm không?', 'Yes, just a little parsley.'],
      ['Do you need a bag?', 'Bạn có cần túi không?', 'No, thanks. I brought my own.'],
      ['Here you go. Enjoy your dinner!', 'Của bạn đây. Chúc bạn ăn tối ngon miệng!'],
    ],
  },
  {
    id: 'weekend', title: 'Hẹn đi chơi', goal: 'Rủ bạn đi chơi và hẹn giờ gặp.',
    role: 'You are a friend making weekend plans. Agree on an activity, a place and a time together.',
    lines: [
      ['Are you free this weekend?', 'Cuối tuần này bạn có rảnh không?', "I'm free on Sunday afternoon."],
      ['What would you like to do together?', 'Bạn muốn chúng mình làm gì cùng nhau?', "Let's go for a walk."],
      ['Where should we meet?', 'Chúng mình gặp ở đâu nhỉ?', 'How about the park entrance?'],
      ['What time works for you?', 'Mấy giờ thì tiện cho bạn?', 'Would three o’clock work?'],
      ['What should I bring?', 'Mình nên mang theo gì?', 'Could you bring some water?'],
      ['Sounds good! See you this weekend.', 'Nghe hay đấy! Hẹn gặp bạn cuối tuần này nhé.'],
    ],
  },
  {
    id: 'chat', title: 'Trò chuyện tự do', goal: 'Kể về một ngày hoặc chọn chủ đề riêng.',
    role: 'Chat as a friendly neighbour. Let the learner pick any everyday topic. Follow their lead and answer their questions.',
    lines: [
      ['Hi! What would you like to talk about?', 'Chào bạn! Bạn muốn trò chuyện về điều gì?', "Let’s talk about my day."],
      ['What did you do this morning?', 'Sáng nay bạn đã làm gì?', 'I went for a run before work.'],
      ['What was the best part of your day?', 'Điều tuyệt nhất trong ngày của bạn là gì?', 'I had lunch with a friend.'],
      ['What are your plans for tonight?', 'Tối nay bạn có kế hoạch gì?', "I'm going to watch a movie."],
      ['And what are you looking forward to tomorrow?', 'Thế ngày mai bạn mong chờ điều gì?', "I'm looking forward to my day off."],
      ['It was lovely chatting with you. See you soon!', 'Rất vui được trò chuyện với bạn. Hẹn gặp lại nhé!'],
    ],
  },
];

export const guided = SCENES.slice();
SCENES.push(
  {id:'interview',title:'Phỏng vấn',goal:'Kể kinh nghiệm và xử lý câu hỏi khó.',role:'You are a hiring manager interviewing a candidate.',lines:[['Welcome! What kind of role are you looking for?']]},
  {id:'meeting',title:'Họp dự án',goal:'Đề xuất giải pháp khi dự án trễ hạn.',role:'You are a teammate discussing delays to a project.',lines:[['Our project is behind schedule. What happened?']]},
  {id:'travel',title:'Đổi chuyến bay',goal:'Thay đổi lịch bay và hỏi phí.',role:'You are an airline agent helping change a ticket.',lines:[['Hello! Where are you flying to?']]},
  {id:'hotel',title:'Ở khách sạn',goal:'Nêu vấn đề và thương lượng cách giải quyết.',role:'You work at a hotel reception desk.',lines:[['Good evening! Is everything all right with your room?']]}
);
export const TURNS = 5;
export const MAX_ANSWER = 500;
export const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function scriptedLine(scene, index) {
  const [reply, vi, hint = ''] = scene.lines[index];
  return { reply, vi, hint };
}
