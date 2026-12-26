// Same-project Preview → Preview QA. No endpoints, no access-setting changes.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import chromiumBinary from '@sparticuz/chromium';
const site='https://farm-english-git-feature-english-studio-kai-nguyen1.vercel.app';
const log=(...items)=>console.log('StudioQA',...items);
let step='startup',browser,page;
const check=s=>{step=s;log(s)};
async function run(){
  assert.equal(process.env.VERCEL_ENV,'preview');
  assert.equal(process.env.VERCEL_GIT_COMMIT_REF,'verify/studio-vercel');
  const oidc=process.env.VERCEL_OIDC_TOKEN;
  assert(oidc);
  const headers={'x-vercel-trusted-oidc-idp-token':oidc};
  check('preview-auth');
  const html=await fetch(site+'/',{redirect:'manual',headers});
  log('status',html.status,'isolated',html.headers.get('cross-origin-embedder-policy'));
  assert.equal(html.status,200);
  assert.match(await html.text(),/English Studio/);
  check('chromium');
  const executablePath=await chromiumBinary.executablePath();
  const env=Object.fromEntries(['HOME','PATH','LD_LIBRARY_PATH','FONTCONFIG_PATH','LANG','TMPDIR'].map(k=>[k,process.env[k]]).filter(([,v])=>v));
  browser=await chromium.launchPersistentContext('/tmp/english-studio-qa',{executablePath,env});
  const context=browser;
  await context.route(site+'/**',async route=>{
    try{
      const url=new URL(route.request().url());
      if(url.origin!==site||route.request().method()!=='GET')return route.abort();
      const r=await route.fetch({headers:{...route.request().headers(),...headers},maxRedirects:0});
      if(r.status()>=300&&r.status()<400)return route.abort();
      return route.fulfill({response:r});
    }catch{return route.abort().catch(()=>{});}
  });
  const p=await context.newPage();page=p;
  p.setDefaultTimeout(65000);
  p.on('pageerror',e=>log('page error',e.name));
  p.on('requestfailed',r=>{try{log('request failed',new URL(r.url()).hostname,r.failure()?.errorText);}catch{}});
  const click=(name)=>p.getByText(name,{exact:true}).first().click();
  const button=name=>p.getByRole('button',{name,exact:true});
  const old={version:2,profile:{english:{band:'A1'}},gold:5,plots:[],attempts:[{date:'2025-10-01',skill:'listening'}],vocab:[{w:'test',vi:'kiểm tra'}],settings:{rate:1},mistakes:{article:{n:1,ex:[]}}};
  await p.addInitScript(s=>{
    if(location.origin!==s.site)return;
    localStorage.setItem('farm-english-save-v1',JSON.stringify(s.old));
    window.ends=0;window.starts=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener('playing',()=>{window.starts.push(Date.now());},{once:true});
      this.addEventListener('ended',()=>{window.ends++;},{once:true});return play.call(this);
    };
    navigator.mediaDevices.getUserMedia=async()=>{
      if(window.deny)throw new DOMException('Denied','NotAllowedError');
      const ctx=new AudioContext();
      await ctx.resume();
      const dest=ctx.createMediaStreamDestination();
      const source=ctx.createBufferSource();
      source.buffer=await ctx.decodeAudioData(await (await fetch('data:audio/wav;base64,'+window.wave)).arrayBuffer());
      source.connect(dest);
      source.onended=()=>{window.finished=true;};
      source.start(ctx.currentTime+.25);
      return dest.stream;
    };
  },{old,site});
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('english-studio-v3')));
  check('home');
  await p.goto(site+'/');
  await p.getByText('Học hôm nay',{exact:true}).waitFor();
  log('resources',await p.evaluate(()=>[navigator.deviceMemory,navigator.hardwareConcurrency,window.crossOriginIsolated]));
  log('profile quota MB',await p.evaluate(async()=>Math.round((await navigator.storage.estimate()).quota/1e6)));
  const imported=await state();
  assert.equal(imported.attempts.length,1);
  assert.equal(Object.keys(imported.srs.cards).length,1);
  assert(!('gold' in imported));
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('farm-english-save-v1'))),old);
  check('migration-ok');
  log('entry',await p.locator('script[type=module]').getAttribute('src'));
  await p.keyboard.press('Tab');await p.keyboard.press('Enter');
  assert(await p.locator('main').evaluate(e=>e===document.activeElement));
  await p.getByLabel('Cài đặt').click();
  const backup={...old,vocab:[...old.vocab,{w:'sail',vi:'đi thuyền'}]};
  await p.locator('input[type=file]').setInputFiles({name:'farm-export.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  await button('Xác nhận nhập').click();
  await p.getByText(/Đã khôi phục/).waitFor();
  assert.equal(Object.keys((await state()).srs.cards).length,2);
  await button('Bản trước khi nhập').click();
  await button('Xác nhận nhập').click();
  await p.locator('a.brand').click();
  assert.equal(Object.keys((await state()).srs.cards).length,1);
  check('keyboard-import-undo-ok');
  for(const w of [320,390,1280]){
    await p.setViewportSize({width:w,height:830});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  check('layouts-ok');
  await click('Từ vựng & ôn tập');await click('Lật thẻ');await click('Nhớ');
  await p.getByText('0 thẻ cần ôn').waitFor();
  check('review-ok');
  const home=()=>p.locator('a.brand').click();
  const pick=()=>p.locator('button.option').first().click();
  const next=()=>button('Tiếp tục').click();
  async function open(k){
    await home();
    await p.locator('a.skill').filter({hasText:k}).click();
    await p.getByRole('heading',{name:'Morning routine & coffee'}).click();
  }
  async function finish(){
    await pick();await button('Hoàn thành bài').click();
    await p.getByText(/Đã hoàn thành bài/).waitFor();
  }
  await open('Đọc');for(let i=0;i<2;i++){await pick();await next();}await finish();
  check('reading-ok');
  await open('Viết');await p.getByLabel('Bài viết').fill('I get up early and drink coffee.');
  await click('Xem góp ý');await next();await finish();
  check('writing-ok');
  await home();await click('Vào phòng nói');
  check('load-device-models');
  await p.getByRole('heading',{name:'Phòng luyện nói'}).waitFor();
  log('device-enabled',await button('Nạp AI trên thiết bị').count());
  await click('Nạp AI trên thiết bị');
  for(let i=0;i<150;i++){
    if(await button('Ngắt kết nối').isVisible())break;
    if(await p.getByRole('alert').count()){
      log('setup failure',(await p.getByRole('alert').first().textContent()).split('http')[0].slice(0,190));
      throw Error('failed');
    }
    if(!(i%4))log('loading',(await p.locator('section [role=status]').first().innerText()).slice(0,75));
    await p.waitForTimeout(4000);
  }
  assert(await button('Ngắt kết nối').isVisible());
  check('models-ready');
  const external=[];
  p.on('request',r=>{const u=new URL(r.url());if(u.protocol==='https:' && u.origin!==site)external.push(u.hostname);});
  async function say(i){
    const data=await readFile('qa/speech/utterance'+i+'.wav');
    await p.evaluate(s=>{window.finished=false;window.wave=s;},data.toString('base64'));
    await button('Bật micro').click();
    await p.waitForFunction(()=>window.finished);
    await p.waitForTimeout(350);await button('Dừng micro').click();
  }
  await p.getByLabel('Bậc luyện nói').selectOption('B1');
  await button('Bắt đầu trò chuyện').click();
  await p.waitForFunction(()=>window.ends===1,null,{timeout:60000});
  check('intro-audio-ok');
  await p.evaluate(()=>{window.deny=true});await button('Bật micro').click();
  await p.getByText(/cho phép dùng micro/).waitFor();await p.evaluate(()=>{window.deny=false});
  check('microphone-denial-ok');
  for(let i=0;i<5;i++){
    check('voice-turn-'+(i+1));
    await say(i);
    const t=Date.now();
    await p.waitForFunction(n=>document.querySelector('.eyebrow + small')?.textContent.startsWith(n+' ')||document.querySelector('[role=alert]'),i+1,{timeout:192000});
    assert(!await p.getByRole('alert').count());
    const reply=await p.locator('.coachLine h2').innerText();
    log('reply-ms',Date.now()-t,reply.slice(0,120));
    await p.waitForFunction(n=>window.ends===n,i+2,{timeout:65000});
    log('playback-finished-ms',Date.now()-t,'first-audio-ms',await p.evaluate(()=>window.starts.at(-1))-t);
    if(i===4)log('recall',/london/i.test(reply),/sister/i.test(reply));
  }
  assert.equal(Object.values((await state()).conversations)[0].voice,5);
  assert(!/London|cherry trees/i.test(JSON.stringify(await state())));
  log('external requests during voice',Array.from(new Set(external)));
  check('voice-complete');
  await home();
  await open('Nghe');
  for(let i=0;i<4;i++){await button('Nghe đoạn thoại').click();await pick();await next();}
  await finish();
  check('listening-ok');
  await open('Nói');
  for(let i=0;i<3;i++){await say(i);await button('Kiểm tra').click();await next();}
  await finish();
  check('speaking-ok');
  assert.equal((await state()).sessions.length,4);
  log('passed 4 skills, 5 real turns with synthetic input');
}
try{await run();}catch(error){log('STOP',step,error.name);
if(page){
  const message=await page.locator('main [role=alert]').first().textContent({timeout:500}).catch(()=>'');
  log('visible error',message.split('http')[0].slice(0,130));
}
process.exitCode=1;}
finally{if(browser)await browser.close();await mkdir('dist',{recursive:true});await writeFile('dist/index.html','Private test runner');}
