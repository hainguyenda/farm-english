/// <reference types="vite/client" />
import {Wllama} from '@wllama/wllama/esm/index.js';
import single from '@wllama/wllama/esm/single-thread/wllama.wasm?url';
import multi from '@wllama/wllama/esm/multi-thread/wllama.wasm?url';
import {prepare} from './weights.js';
import {SCENES} from '../content/conversations.js';

function speechWorker(){
  const worker=new Worker(new URL('./speech.worker.js',import.meta.url),{type:'module'});
  let serial=0,queue=new Map();
  worker.onmessage=({data:{id,output,error}})=>{
    const cb=queue.get(id);
    if(cb)error?cb.reject(new Error(error)):cb.resolve(output);
    queue.delete(id);
  };
  const close=()=>{
    worker.terminate();
    for(const cb of queue.values())cb.reject(new Error('Đã dừng bộ âm thanh.'));
    queue.clear();
  };
  worker.onerror=close;
  function call(kind,input){
    return new Promise((resolve,reject)=>{
      const id=++serial;
      queue.set(id,{resolve,reject});
      worker.postMessage({kind,input,id});
    });
  }
  return {call,close};
}
const format=(role,text)=>'<|im_start|>'+role+'\n'+String(text).replaceAll('<|','').replaceAll('|>','')+'<|im_end|>\n';
const response='<|im_start|>assistant\n';
async function answer(llm,path,d,signal){
  let prompt;
  if(path==='conversation'){
    const role=SCENES.find(x=>x.id===d.sceneId)?.role;
    const level=['A0','A1'].includes(d.level)?'Basic words. 12 words max.':d.level[0]==='C'?'Use nuanced language.':'Under 22 words.';
    const system=format('system',role+' Reply to the learner in English at '+d.level+'. '+level+' Answer their question. Ask one related new question.');
    const turns=d.pairs.map(x=>format('assistant',x.question)+format('user',x.answer));
    prompt=system+turns.join('')+response;
    while((await llm.tokenize(prompt,true)).length>1800&&turns.length>1){
      turns.shift();prompt=system+turns.join('')+response;
    }
  }else{
    const instructions={translate:'Translate this English sentence into Vietnamese. Only the translation.',
      hint:'Give one brief possible English answer.',
      feedback:'Correct this spoken English without changing facts. No pronunciation assessment. Return only JSON {"tip":"short reason in Vietnamese","natural":"corrected English"}',
      writing:'Edit this draft for grammar and natural phrasing without changing facts. Only JSON {"tip":"reason in Vietnamese","natural":"improved English"}'};
    prompt=format('system',instructions[d.task])+format('user',d.text||d.question)+response;
  }
  const isReview=['feedback','writing'].includes(d.task);
  const text=(await llm.createCompletion(prompt,{useCache:true,nPredict:isReview?256:55,
    sampling:{temp:0.25,top_p:.9,penalty_repeat:1.09},abortSignal:signal})).trim();
  signal.throwIfAborted();
  if(path==='conversation')return {reply:text};
  if(!isReview)return {text};
  try{return JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1));}
  catch{throw new Error('AI trên thiết bị chưa tạo được góp ý. Hãy thử câu ngắn hơn.');}
}
export async function loadEngine(progress,signal){
  const {model,wasm,data}=await prepare(progress,signal);
  signal.throwIfAborted();
  const ear=speechWorker(),speaker=speechWorker();
  const llm=new Wllama({'single-thread/wllama.wasm':single,'multi-thread/wllama.wasm':multi},
    {logger:{debug(){},log(){},warn(){},error(){}}});
  let pending=Promise.resolve();
  const close=()=>{ear.close();speaker.close();if(llm.isModelLoaded())llm.exit().catch(()=>{});};
  signal.addEventListener('abort',close,{once:true});
  try{
    progress('Chuẩn bị Whisper và giọng đọc Piper…');
    await Promise.all([ear.call('setup-stt'),speaker.call('setup-tts',{wasm,data})]);
    signal.throwIfAborted();
    progress('Nạp Qwen vào bộ nhớ…');
    await llm.loadModel([model],{n_ctx:2048,n_batch:128,n_threads:Math.min(4,navigator.hardwareConcurrency||1),seed:17});
    signal.throwIfAborted();
  }catch(e){close();throw e;}
  finally{signal.removeEventListener('abort',close);}
  async function run(path,d,stop){
    stop.throwIfAborted();
    if(path==='tts')return speaker.call('tts',d);
    if(path==='stt'){
      const ctx=new AudioContext({sampleRate:16000});
      try{
        const samples=(await ctx.decodeAudioData(await d.arrayBuffer())).getChannelData(0);
        if(!samples.some(x=>Math.abs(x)>.006))throw new Error('Chưa nghe rõ. Hãy thử lại.');
        return ear.call('stt',samples);
      }finally{await ctx.close();}
    }
    const task=pending.then(()=>{stop.throwIfAborted();return answer(llm,path,d,stop);});
    pending=task.catch(()=>{});
    return task;
  }
  return {run,close,clear:()=>{pending=pending.then(()=>llm.kvClear()).catch(()=>{});}};
}
