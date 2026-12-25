import {test,expect} from '@playwright/test';
import {microphone,say} from './microphone.js';

// Replace only the physical mic. Real MediaRecorder, HTTP, Whisper, Qwen and playback.
test('five real STT → model → TTS turns from the home page with a synthetic microphone',async({page})=>{
  test.setTimeout(260000);
  await microphone(page);
  await page.goto('/');
  await page.getByText('Vào phòng nói').click();
  await expect(page.getByText(/Qwen3 4B/)).toBeVisible();
  await page.getByLabel('Bậc luyện nói').selectOption('B1');
  await page.getByRole('button',{name:'Bắt đầu trò chuyện'}).click();
  const utterances=[
    'I am planning a cycling trip to London.',
    'I am going with my sister in April.',
    'We want to ride along the river and see the cherry trees.',
    'We will rent two red bicycles near the station.',
    'Can you remind me which city I am visiting and who is going with me?',
  ];
  await page.waitForFunction(()=>window.ends===1);
  let reply;
  for(const [i,text] of utterances.entries()){
    const model=page.waitForResponse('**/api/conversation',{timeout:60000});
    const heard=await say(page,text);
    const begin=Date.now();
    const response=await model;
    expect(response.status()).toBe(200);
    expect(response.request().postDataJSON().pairs.length).toBe(i+1);
    expect(response.request().postDataJSON().pairs.at(-1).answer).toBe(heard);
    reply=(await response.json()).reply;
    console.log(i+1,heard,'→',reply,Date.now()-begin,'ms model');
    await expect(page.locator('.coachLine h2')).toHaveText(reply);
    await expect(page.getByRole('button',{name:'Bật micro'})).toBeDisabled();
    await page.waitForFunction(n=>window.ends===n,i+2,{timeout:20000});
  }
  expect(reply).toMatch(/London/i);
  expect(reply).toMatch(/sister/i);
  await page.getByRole('button',{name:'Kết thúc',exact:true}).click();
  await expect(page.getByText(/5 lượt micro/)).toBeVisible();
  await expect(page.locator('section .notice strong').first()).toBeVisible({timeout:50000});
  await page.getByText('Kết thúc và xóa hội thoại').click();
  const state=await page.evaluate(()=>localStorage.getItem('english-studio-v3'));
  expect(state).not.toMatch(/London|red bicycles|cherry trees/i);
  expect(Object.values(JSON.parse(state).conversations)[0]).toEqual({voice:5,typed:0});
});
