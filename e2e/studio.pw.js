import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import {microphone,say} from './microphone.js';

const button=(p,name)=>p.getByRole('button',{name,exact:true});
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('english-studio-v3')));
const pick=(p,i)=>p.locator('button.option').nth(i).click();
const next=p=>button(p,'Tiếp tục').click();
const file=(p,input)=>p.locator('input[type=file]').setInputFiles({name:'study.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(input))});
const legacy={version:2,profile:{english:{band:'A2'}},attempts:[{date:'2025-11-17',skill:'reading',tags:['article']}],
  gold:15,plots:[],vocab:[{w:'ticket',vi:'vé'}],settings:{rate:.75,accent:'en-GB'},ai:{key:'do-not-export'},
  mistakes:{article:{n:1,ex:[{wrong:'book',right:'a book'}]}},tests:[{date:'2025-10-01',band:'A2'}]};

test('v2 on launch, backup, manual import, cancel, restore and old mistake book',async({page:p})=>{
  await p.addInitScript(s=>localStorage.setItem('farm-english-save-v1',JSON.stringify(s)),legacy);
  await p.goto('/');
  await p.getByLabel('Cài đặt').click();
  await expect(p.getByLabel('Tốc độ bài nghe')).toHaveValue('0.75');
  const saved=p.waitForEvent('download');
  await button(p,'Xuất bản sao').click();
  const raw=await readFile(await (await saved).path(),'utf8');
  expect(raw).not.toMatch(/do-not-export|plots|gold/);
  expect(JSON.parse(raw).attempts).toEqual(legacy.attempts);
  await button(p,'4 bài').click();
  await file(p,{});
  await expect(p.getByText(/Không đọc được bản/)).toBeVisible();
  await file(p,legacy);await button(p,'Hủy').click();
  expect((await state(p)).goal).toBe(4);
  await file(p,legacy);await button(p,'Xác nhận nhập').click();
  await expect(p.getByText(/Đã khôi phục/)).toBeVisible();
  expect((await state(p)).goal).toBe(2);
  await button(p,'Bản trước khi nhập').click();await button(p,'Xác nhận nhập').click();
  expect((await state(p)).goal).toBe(4);
  await file(p,JSON.parse(raw));await button(p,'Xác nhận nhập').click();
  await p.getByRole('link',{name:'Ôn tập',exact:true}).click();
  await button(p,'Lật thẻ').click();
  await expect(p.getByRole('heading',{name:'ticket'})).toBeVisible();
  await p.getByText('Sổ lỗi cá nhân').click();
  await p.locator('summary').first().click();await expect(p.getByText('book → a book')).toBeVisible();
  await p.getByText('Tiến bộ',{exact:true}).click();
  await expect(p.getByText(/Đã nhập 1/)).toBeVisible();
});

test('complete A1 listening speaking reading and writing, review a card and an error',async({page:p})=>{
  test.setTimeout(200000);
  await microphone(p);
  await p.goto('/');
  await p.getByText('Bắt đầu học').click();
  await expect(p.locator('.option').first()).toBeDisabled();
  await expect(button(p,'Xem lời thoại')).toHaveCount(0);
  await p.getByRole('button',{name:/^Lưu /}).first().click();
  for(let i=0;i<4;i++){
    await button(p,'Nghe đoạn thoại').click();
    await pick(p,0);
    await next(p);
  }
  async function finish(){
    await pick(p,0);
    await button(p,'Hoàn thành bài').click();
    await expect(p.getByText(/Đã hoàn thành bài/)).toBeVisible();
  }
  await finish();
  await p.getByText('Về hôm nay').click();
  for(const skill of ['Nói','Đọc','Viết']){
    await p.locator('a.skill').filter({hasText:skill}).click();
    await p.getByRole('heading',{name:'Morning routine & coffee'}).click();
    if(skill==='Nói'){
      for(const text of ['I get up at seven every day.','I usually drink coffee.','To go please.']){
        await say(p,text);
        await button(p,'Kiểm tra').click();await next(p);
      }
    } else if(skill==='Đọc'){
      for(let i=0;i<2;i++){await pick(p,i);await next(p);}
    } else {
      await p.getByLabel('Bài viết').fill('I would like have coffee.');
      await button(p,'Xem góp ý').click();
      await expect(p.getByText(/Sau would like/)).toBeVisible();
      await button(p,'Viết lại').click();
      await p.getByLabel('Bài viết').fill('I get up at six. I would like to have coffee.');
      await button(p,'Xem góp ý').click();await next(p);
    }
    await finish();await p.getByText('Về hôm nay').click();
  }
  const data=await state(p);
  expect(data.sessions.map(x=>x.skill)).toEqual(['listening','speaking','reading','writing']);
  expect(data.sessions[1].voice).toBe(3);
  expect(data.corrections.length).toBeGreaterThan(0);
  await p.getByText('Từ vựng & ôn tập').click();
  await button(p,'Lật thẻ').click();await button(p,'Nhớ').click();
  await expect(p.getByText('0 thẻ cần ôn')).toBeVisible();
  await p.getByText('Sổ lỗi cá nhân').click();
  await p.getByText('Đã thử lại · Xem đáp án').first().click();
  await button(p,'Đã hiểu').click();
  await p.reload();await expect(p.getByRole('heading',{name:'Ôn tập'})).toBeVisible();
  expect((await state(p)).corrections.some(x=>x.fixed)).toBe(true);
});

test('four-skill intake, confirmed recommendations and skip',async({page:p})=>{
  await microphone(p);
  await p.goto('/');await p.getByText('Kiểm tra đầu vào').click();
  await button(p,'Bắt đầu đánh giá').click();
  for(const n of [2,0,1]){await button(p,'Nghe câu hỏi').click();await pick(p,n);await next(p);}
  for(const answer of ['My name is John.','I went to the park yesterday.','I prefer the city because I like the shops.']){
    await say(p,answer);await button(p,'Nộp câu trả lời').click();await next(p);
  }
  for(const n of [0,1,2]){await pick(p,n);await next(p);}
  for(const text of ['I live in London.','Would you like to join me for lunch tomorrow?','Could we move the meeting because I have a conflict?']){
    await p.getByLabel('Bài viết').fill(text);await button(p,'Nộp câu trả lời').click();await next(p);
  }
  expect((await state(p)).assessment).toEqual({});
  await button(p,'Áp dụng đề xuất').click();
  await expect(p.getByRole('heading',{name:'Lộ trình học'})).toBeVisible();
  const result=await state(p);
  expect(Object.keys(result.assessment)).toHaveLength(4);
  expect(result.track).toMatchObject({listening:'B1',reading:'B1',writing:'B1'});
  await p.locator('a[href="#assess"]').click();
  await button(p,'Bắt đầu đánh giá').click();
  for(const k of ['Nghe','Nói','Đọc','Viết'])await button(p,'Bỏ qua phần '+k).click();
  await p.getByText('Giữ lộ trình hiện tại').click();
  expect((await state(p)).track).toEqual(result.track);
});

test('denied mic permission, hints, repeat, keyboard and five guided replies without AI',async({page:p})=>{
  const requests=[];
  p.on('request',r=>{if(r.url().endsWith('/api/conversation'))requests.push(r.url());});
  await p.addInitScript(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Denied','NotAllowedError');};});
  await p.goto('/');
  await p.keyboard.press('Tab');await p.keyboard.press('Enter');
  await expect(p.locator('main')).toBeFocused();
  await p.getByText('Vào phòng nói').click();await button(p,'Theo kịch bản').click();
  await button(p,'Bắt đầu trò chuyện').click();
  await button(p,'Tắt âm').click();await button(p,'Bật micro').click();
  await expect(p.getByText(/cho phép dùng micro/)).toBeVisible();
  await button(p,'Gợi ý').click();await expect(p.getByText(/talk about my day/)).toBeVisible();
  await button(p,'Dịch câu này').click();await expect(p.getByText(/Bạn muốn trò chuyện/)).toBeVisible();
  for(const t of ['It was a quiet day.','I went out.','The park was nice.','I will go home.','I will read a book.']){
    await button(p,'Nhập tay').click();
    await p.getByLabel('Câu trả lời').fill(t);await p.keyboard.press('Enter');
  }
  await button(p,'Xem lại buổi nói').click();
  await expect(p.getByText(/0 lượt micro · 5 lượt gõ/)).toBeVisible();
  expect(requests).toEqual([]);
  await button(p,'Luyện lại từ đây').first().click();
  await expect(p.getByText('4/5 lượt')).toBeVisible();
});

test('responsive layouts and automated accessibility',async({page:p})=>{
  const failures=[];
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  for(const width of [390,1280,320]) {
    await p.setViewportSize({width,height:840});
    for(const path of ['home','course','lesson/a1-u1/listening','coach','review','assess','settings','progress']){
      await p.goto('/#'+path);
      await p.waitForTimeout(170);
      await expect(p.locator('main h1')).toBeVisible();
      if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))failures.push([width,path,'overflow']);
      if(width!==320){
        const check=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
        for (const v of check.violations)failures.push([width,path,v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
      }
    }
  }
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});
