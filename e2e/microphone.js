import {expect} from '@playwright/test';
export async function microphone(page){
  await page.addInitScript(()=>{
    window.ends=0;
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener('ended',()=>{window.ends++;},{once:true});
      return play.call(this);
    };
    navigator.mediaDevices.getUserMedia=async()=>{
      window.finished=false;
      const ctx=new AudioContext();
      await ctx.resume();
      const dest=ctx.createMediaStreamDestination();
      const src=ctx.createBufferSource();
      const wav=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:window.utterance,rate:1})});
      src.buffer=await ctx.decodeAudioData(await wav.arrayBuffer());
      src.connect(dest);
      src.onended=()=>{window.finished=true;};
      src.start(ctx.currentTime+.35);
      return dest.stream;
    };
  });
}
export async function say(page,text){
  await page.evaluate(t=>{window.finished=false;window.utterance=t;},text);
  await page.getByRole('button',{name:'Bật micro'}).click();
  await page.waitForFunction(()=>window.finished,null,{timeout:12000});
  await page.waitForTimeout(350);
  const heard=page.waitForResponse('**/api/stt',{timeout:22000});
  await page.getByRole('button',{name:'Dừng micro'}).click();
  const stt=await heard;
  expect(stt.status()).toBe(200);
  return (await stt.json()).text;
}
