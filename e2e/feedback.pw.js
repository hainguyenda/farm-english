import {test,expect} from '@playwright/test';

test('real coach, typed input, feedback after a turn and retry',async({page:p})=>{
  await p.goto('/');await p.getByText('Vào phòng nói').click();
  await p.getByText('Sau từng lượt').click();
  await p.getByText('Bắt đầu trò chuyện').click();
  await p.getByLabel('Tắt âm').click();
  await p.getByText('Nhập tay').click();
  await p.getByLabel('Câu trả lời').fill('I go to London yesterday.');
  await p.keyboard.press('Enter');
  const natural=p.locator('.notice strong');
  await expect(natural).toBeVisible({timeout:75000});
  expect(await natural.innerText()).toMatch(/went|visited|travelled|traveled/i);
  await p.getByText('Thử lại lượt vừa rồi').click();
  await expect(p.getByText('0 lượt',{exact:true})).toBeVisible();
  await expect(p.locator('.coachLine h2')).toHaveText('Hi! What would you like to talk about?');
});
test('network interruption offers retry without credit, scripts remain available when AI is absent',async({page:p})=>{
  await p.route('**/api/conversation',r=>r.fulfill({status:503}));
  await p.goto('/#coach');
  await p.getByText('Bắt đầu trò chuyện').click();await p.getByLabel('Tắt âm').click();
  await p.getByText('Nhập tay').click();
  await p.getByLabel('Câu trả lời').fill('A new topic.');
  await p.keyboard.press('Enter');
  await expect(p.getByText('Thử gửi lại')).toBeVisible();
  await p.getByText('Sửa câu').click();
  await expect(p.getByLabel('Câu trả lời')).toHaveValue('A new topic.');
  await expect(p.getByText('0 lượt',{exact:true})).toBeVisible();
  await p.route('**/api/status',r=>r.fulfill({status:404}));
  await p.reload();
  await expect(p.getByText(/Câu hỏi cố định, không dùng AI/)).toBeVisible();
  await expect(p.getByRole('button',{name:'AI Conversation'})).toBeDisabled();
});

test('private service rejects invalid or oversized input without calling a model',async({request})=>{
  // GET falls through to the Vite static mount, where there is no such page.
  expect((await request.get('/api/conversation')).status()).toBe(404);
  expect((await request.post('/api/conversation',{data:{sceneId:'chat',level:'A2',pairs:[]}})).status()).toBe(400);
  expect((await request.post('/api/conversation',{data:'bad'})).status()).toBe(415);
  expect((await request.post('/api/tts',{data:{text:'a'.repeat(33000),rate:1}})).status()).toBe(413);
  expect((await request.post('/api/stt',{data:Buffer.alloc(50),headers:{'content-type':'audio/webm'}})).status()).toBe(422);
  expect((await request.get('/api/status')).headers()['cache-control']).toBe('no-store');
});

test('ask for real AI writing feedback and rewrite the original draft',async({page:p})=>{
  await p.goto('/');
  await p.locator('a.skill').filter({hasText:'Viết'}).click();
  await p.getByRole('heading',{name:'Morning routine & coffee'}).click();
  const draft='I gets up at seven. I drink coffee before work.';
  await p.getByLabel('Bài viết').fill(draft);
  await p.getByText('Xem góp ý').click();
  await p.getByText('Nhờ AI sửa bài của tôi').click();
  const output=p.locator('[role=status] p[lang=en]');
  await expect(output).toBeVisible({timeout:96000});
  await expect(output).toContainText(/get up|wake up/i);
  await p.getByText('Viết lại',{exact:true}).click();
  await expect(p.getByLabel('Bài viết')).toHaveValue(draft);
});
