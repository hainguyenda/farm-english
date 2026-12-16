// Ngân hàng đề KIỂM TRA ĐẦU VÀO (assessmentOnly) – A1 → B1.
// Không dùng trong luyện tập để tránh "học tủ". Bậc cao hơn B1 chưa có đề → app không gắn nhãn cao hơn.
import { makeItem } from './schema.js';

const PAST_RE = /\b(went|watched|stayed|worked|cooked|played|visited|had|ate|met|studied|read|slept|did|didn't|was|were|bought|cleaned|called|saw|got|made|took|walked|drank|listened|relaxed|shopped|travel(l)?ed)\b/i;
const ctx = { topic: 'placement', assessmentOnly: true };
const P = (type, id, raw) => makeItem(type, `pl-${id}`, raw, ctx);

export const PLACEMENT_ITEMS = [
  // ----- Listening (không transcript, tối đa 2 lần nghe, tốc độ thường) -----
  P('listen_choose', 'l1', { d: 2, canDo: 'A1-L1', tags: ['detail'], lines: [['A', "Hi, my name is Anna. I'm from Canada."]], q: 'Where is Anna from?', o: ['Canada', 'China', 'Cambodia'], a: 0 }),
  P('listen_choose', 'l2', { d: 4, canDo: 'A1-L1', tags: ['time'], lines: [['A', 'The train leaves at eight fifteen.']], q: 'When does the train leave?', o: ['8:15', '8:50', '9:15'], a: 0, otags: [null, 'num-teen-ty', 'time'] }),
  P('listen_choose', 'l3', { d: 5, canDo: 'A1-L1', tags: ['price'], lines: [['A', 'How much are these shoes?'], ['B', "They're forty dollars."]], q: 'How much are the shoes?', o: ['$40', '$14', '$4'], a: 0, otags: [null, 'num-teen-ty', 'numbers'] }),
  P('listen_choose', 'l4', { d: 6, canDo: 'A1-L2', tags: ['inference'], lines: [['A', "Can you open the window, please? It's really hot in here."]], q: 'Why does she want the window open?', o: ["It's hot", "It's noisy", "It's dark"], a: 0 }),
  P('listen_choose', 'l5', { d: 12, canDo: 'A2-L2', tags: ['detail', 'time'], lines: [['A', "Hi, it's Kate from the dentist's office. Your appointment has moved from Tuesday to Thursday, same time, three p.m. Please call us back."]], q: 'When is the new appointment?', o: ['Thursday at 3 p.m.', 'Tuesday at 3 p.m.', 'Thursday at 1 p.m.'], a: 0 }),
  P('listen_choose', 'l6', { d: 14, canDo: 'A2-L1', tags: ['inference'], lines: [['A', 'Shall we take a taxi?'], ['B', "Actually, the bus is right there, and it's much cheaper."]], q: 'What will they probably do?', o: ['Take the bus', 'Take a taxi', 'Walk'], a: 0 }),
  P('listen_choose', 'l7', { d: 15, canDo: 'A2-L2', tags: ['detail'], lines: [['A', "Everything in the store is twenty percent off this weekend, except for shoes and bags."]], q: 'What is NOT on sale?', o: ['Shoes and bags', 'Everything', 'Shirts'], a: 0 }),
  P('listen_choose', 'l8', { d: 16, canDo: 'A2-L1', tags: ['inference'], lines: [['A', 'How did the interview go?'], ['B', "I think I talked too much… but they said they'd call me next week."]], q: 'How does he feel?', o: ['Unsure', 'Very confident', 'Angry'], a: 0 }),
  P('listen_choose', 'l9', { d: 21, canDo: 'B1-L1', tags: ['detail'], lines: [['A', "I was thinking we could move the meeting to the afternoon, since half the team is at the training session this morning."]], q: 'Why does she want to move the meeting?', o: ['Many people are at a training session', 'The meeting room is busy', 'The manager is sick'], a: 0 }),
  P('listen_choose', 'l10', { d: 23, canDo: 'B1-L1', tags: ['detail'], lines: [['A', 'Due to maintenance work, the east entrance will be closed until further notice. Visitors are kindly asked to use the main gate on Park Road.']], q: 'What should visitors do?', o: ['Use the main gate on Park Road', 'Wait at the east entrance', 'Come back next week'], a: 0 }),
  P('listen_choose', 'l11', { d: 25, canDo: 'B1-L2', tags: ['inference'], lines: [['A', 'Did you finish the report?'], ['B', "Well, I would have, if the system hadn't crashed twice."]], q: 'What does she mean?', o: ["She didn't finish because of computer problems", 'She finished it early', 'She forgot about it'], a: 0 }),
  P('listen_choose', 'l12', { d: 27, canDo: 'B1-L2', tags: ['inference'], lines: [['A', "Honestly, the hotel looked much better in the photos. The pool was tiny, and the sea view was mostly a parking lot."]], q: 'How does he feel about the hotel?', o: ['Disappointed', 'Impressed', 'Neutral'], a: 0 }),

  // ----- Vocabulary -----
  P('vocab_choose', 'v1', { d: 2, canDo: 'A1-V1', prompt: '“breakfast” là bữa nào?', o: ['Bữa sáng', 'Bữa trưa', 'Bữa tối'], a: 0 }),
  P('vocab_choose', 'v2', { d: 7, canDo: 'A1-V1', prompt: 'I need to buy some ___ for my headache.', o: ['medicine', 'furniture', 'luggage'], a: 0 }),
  P('vocab_choose', 'v3', { d: 12, canDo: 'A2-V1', prompt: 'The flight was ___, so we waited for three hours.', o: ['delayed', 'crowded', 'cheap'], a: 0 }),
  P('vocab_choose', 'v4', { d: 15, canDo: 'A2-V1', tags: ['collocation'], prompt: 'Could you ___ me a favor?', o: ['do', 'make', 'give'], a: 0 }),
  P('vocab_choose', 'v5', { d: 22, canDo: 'B1-V1', tags: ['collocation'], prompt: 'We need to ___ a decision by Friday.', o: ['make', 'do', 'put'], a: 0 }),
  P('vocab_choose', 'v6', { d: 26, canDo: 'B1-V1', prompt: "The new manager is very ___; she always listens to everyone's ideas.", o: ['open-minded', 'narrow-minded', 'absent-minded'], a: 0 }),

  // ----- Grammar -----
  P('grammar_choose', 'g1', { d: 2, canDo: 'A1-G1', tags: ['be-verb'], prompt: 'They ___ from Vietnam.', o: ['are', 'is', 'am'], a: 0 }),
  P('grammar_choose', 'g2', { d: 5, canDo: 'A1-G1', tags: ['third-person-s'], prompt: 'My brother ___ in a bank.', o: ['works', 'work', 'working'], a: 0 }),
  P('grammar_choose', 'g3', { d: 12, canDo: 'A2-G1', tags: ['past-simple'], prompt: 'I ___ to Da Lat last summer.', o: ['went', 'go', 'have gone'], a: 0 }),
  P('grammar_choose', 'g4', { d: 15, canDo: 'A2-G1', tags: ['comparative'], prompt: 'This phone is ___ than my old one.', o: ['cheaper', 'more cheap', 'cheapest'], a: 0 }),
  P('grammar_choose', 'g5', { d: 22, canDo: 'B1-G1', tags: ['present-perfect'], prompt: 'I ___ here since 2019.', o: ['have lived', 'live', 'am living'], a: 0 }),
  P('grammar_choose', 'g6', { d: 26, canDo: 'B1-G1', tags: ['conditional'], prompt: 'If I ___ more time, I would learn to play the piano.', o: ['had', 'have', 'will have'], a: 0 }),

  // ----- Reading -----
  P('read_choose', 'r1', { d: 3, canDo: 'A1-R2', title: 'Hồ bơi', passage: 'SWIMMING POOL. Open Monday to Friday, 6 a.m. – 8 p.m. Saturday, 8 a.m. – 12 p.m. Closed on Sunday. Children under 10 must swim with an adult.', qs: [{ q: 'When is the pool closed all day?', o: ['On Sunday', 'On Monday', 'On Friday'], a: 0 }, { q: 'Who must swim with an adult?', o: ['Children under 10', 'All children', 'People over 10'], a: 0 }] }),
  P('read_choose', 'r2', { d: 13, canDo: 'A2-R1', title: 'Email của Paula', passage: "Hi Jen, I'm sorry I missed your call. I was at the hospital with my dad – don't worry, he's fine now, it was just a small accident at work. Can we meet on Saturday instead of Friday? I'll bring the books you lent me. – Paula", qs: [{ q: 'Why did Paula miss the call?', o: ['She was at the hospital with her dad', 'She was at work', 'She was sleeping'], a: 0 }, { q: 'What does Paula want?', o: ['To change the day they meet', 'To borrow some books', "To visit Jen's dad"], a: 0, tag: 'reading-inference' }] }),
  P('read_choose', 'r3', { d: 23, canDo: 'B1-R1', title: 'Làm việc từ xa', passage: "Remote work has changed how many companies think about offices. While employees often say they are more productive at home, some managers worry that new staff miss out on learning from experienced colleagues. As a result, a growing number of firms are choosing a hybrid model, asking people to come in two or three days a week.", qs: [{ q: 'What worries some managers?', o: ['New staff learn less from experienced colleagues', 'Employees work too many hours', 'Offices are too expensive'], a: 0 }, { q: 'What is the main idea?', o: ['Companies are balancing home and office work', 'Everyone prefers working at home', 'Offices will disappear soon'], a: 0, tag: 'reading-inference' }] }),

  // ----- Writing (có kiểm soát, chấm tự động) -----
  P('build_sentence', 'w1', { d: 2, canDo: 'A1-W1', prompt: 'Sắp xếp thành câu: “Tôi sống ở Hà Nội.”', tiles: ['I', 'live', 'in', 'Hanoi.'], accept: ['I live in Hanoi.'] }),
  P('complete_sentence', 'w2', { d: 5, canDo: 'A1-W1', tags: ['third-person-s'], prompt: 'Viết dạng đúng của “have”:', blankText: 'She ____ two brothers.', accept: ['has'] }),
  P('build_sentence', 'w3', { d: 12, canDo: 'A2-W2', tags: ['past-simple'], prompt: 'Sắp xếp: “Hôm qua tôi đi xem phim với bạn bè.”', tiles: ['Yesterday', 'I', 'went', 'to the cinema', 'with my friends.'], accept: ['Yesterday I went to the cinema with my friends.', 'I went to the cinema with my friends yesterday.'] }),
  P('complete_sentence', 'w4', { d: 15, canDo: 'A2-W2', tags: ['comparative'], prompt: 'Viết dạng so sánh hơn của “good”:', blankText: 'This restaurant is ____ than the one next door.', accept: ['better'] }),
  P('build_sentence', 'w5', { d: 22, canDo: 'B1-W1', tags: ['present-perfect'], prompt: 'Sắp xếp: “Tôi chưa bao giờ đến Nhật Bản.”', tiles: ['I have', 'never', 'been', 'to', 'Japan.'], accept: ['I have never been to Japan.'] }),
  P('complete_sentence', 'w6', { d: 26, canDo: 'B1-W1', tags: ['conditional'], prompt: 'Viết dạng đúng của “rain”:', blankText: 'If it ____ tomorrow, we will stay at home.', accept: ['rains'] }),

  // ----- Speaking (cần micro; chấm NỘI DUNG từ transcript, không chấm phát âm) -----
  P('quick_response', 's1', { d: 2, canDo: 'A1-S1', audioText: "Hi! What's your name?", vi: 'Chào! Bạn tên gì?', samples: ["My name is Lan.", "I'm Lan."], accept: [/\b(my name|name is|i'?m|i am|it'?s|call me)\b/i, /^\s*[a-z]+\s*[.!]?\s*$/i], minWords: 1 }),
  P('quick_response', 's2', { d: 5, canDo: 'A1-S1', audioText: 'What do you usually do in the evening?', vi: 'Buổi tối bạn thường làm gì?', samples: ['I usually cook dinner and watch TV.', 'I study English.'], accept: [/\b(usually|often|always|watch|cook|read|study|play|go|eat|have dinner|relax|sleep|work|listen)\b/i], minWords: 2 }),
  P('quick_response', 's3', { d: 12, canDo: 'A2-S1', audioText: 'What did you do last weekend?', vi: 'Cuối tuần trước bạn làm gì?', samples: ['I visited my parents and we cooked dinner together.'], accept: [PAST_RE], minWords: 3 }),
  P('quick_response', 's4', { d: 15, canDo: 'A2-S2', audioText: 'What are your plans for next month?', vi: 'Tháng sau bạn có kế hoạch gì?', samples: ["I'm going to travel to Da Nang with my family."], accept: [/\b(going to|gonna|will|i'?ll|plan|planning|hope|want to|would like)\b/i], minWords: 4 }),
  P('quick_response', 's5', { d: 22, canDo: 'B1-S1', audioText: 'Can you tell me about a problem you solved recently, and how you solved it?', vi: 'Kể về một vấn đề bạn đã giải quyết gần đây và cách bạn làm.', samples: ['Last month my laptop stopped working before a deadline, so I borrowed my sister’s computer and finished the work at night.'], acceptAll: [PAST_RE, /\b(because|so|then|finally|decided|solved|fixed|managed|tried|asked|called|realized|but)\b/i], minWords: 12, sec: 90 }),
  P('quick_response', 's6', { d: 26, canDo: 'B1-S1', audioText: 'Some people say working from home is better than working in an office. What do you think, and why?', vi: 'Có người nói làm ở nhà tốt hơn ở văn phòng. Bạn nghĩ sao, vì sao?', samples: ['I think working from home is better because I save time, but I sometimes miss my colleagues.'], acceptAll: [/\b(think|believe|feel|opinion|agree|disagree|prefer|in my view)\b/i, /\b(because|since|so|however|although|but|on the other hand)\b/i], minWords: 15, sec: 90 }),
];

export const PLACEMENT_SECTIONS = [
  { skill: 'listening', vi: 'Nghe', count: 6, types: ['listen_choose'] },
  { skill: 'vocabulary', vi: 'Từ vựng', count: 3, types: ['vocab_choose'] },
  { skill: 'grammar', vi: 'Ngữ pháp', count: 3, types: ['grammar_choose'] },
  { skill: 'reading', vi: 'Đọc', count: 2, types: ['read_choose'] },
  { skill: 'writing', vi: 'Viết', count: 3, types: ['build_sentence', 'complete_sentence'] },
  { skill: 'speaking', vi: 'Nói', count: 3, types: ['quick_response'], needsMic: true },
];
