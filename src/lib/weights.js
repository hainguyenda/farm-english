// Only public weights, never prompts or student recordings, go in this cache.
import {createSHA256} from 'hash-wasm';
export const CACHE='es-models-1';
const qwen='https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf';
const voice='https://huggingface.co/rhasspy/piper-voices/resolve/6992629d6fdfcf57cbf19cae34e747a532a390f6/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx';
const phonemes='https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.';
const size=1117320736, slice=80000000;
async function download(url,from,to,signal){
  let last;
  for(let retry=0;retry<3;retry++){
    signal.throwIfAborted();
    try{
      const headers=to?{Range:'bytes='+from+'-'+(to-1)}:{};
      const response=await fetch(url,{headers,signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok||(to&&response.status!==206)){
        await response.body?.cancel();
        throw new Error('Nguồn tải chưa sẵn sàng. Thử lại sau.');
      }
      const file=await response.blob();
      if(to&&file.size!==to-from)throw new Error('Tải chưa đủ dữ liệu.');
      return file;
    }catch(error){last=error;await new Promise(resolve=>setTimeout(resolve,500*(retry+1)));}
  }
  throw last;
}
async function digest(blobs,sha){
  const hash=await createSHA256();
  hash.init();
  for(const blob of blobs){
    const stream=blob.stream().getReader();
    for(;;){
      const {done,value}=await stream.read();
      if(done)break;
      hash.update(value);
    }
  }
  return hash.digest()===sha;
}
async function asset(cache,url,sha,signal){
  const key='/__weights/'+sha;
  const stored=await cache.match(key);
  const file=stored?await stored.blob():await download(url,0,0,signal);
  if(!await digest([file],sha)){
    await cache.delete(key);
    throw new Error('Tệp giọng đọc chưa hợp lệ. Hãy tải lại.');
  }
  if(!stored)await cache.put(key,new Response(file));
  return file;
}
export async function prepare(progress,signal){
  const estimate=await navigator.storage.estimate?.().catch(()=>null);
  if(estimate?.quota && estimate.quota<1400000000){
    throw new DOMException('Không đủ chỗ để lưu mô hình.', 'QuotaExceededError');
  }
  const cache=await caches.open(CACHE);
  let cursor=0,bytes=0;
  const parts=[],keys=[];
  async function getParts(){
    for(;;){
      signal.throwIfAborted();
      const n=cursor++,start=n*slice,end=Math.min(start+slice,size);
      if(start>=size)break;
      const key='/__weights/qwen-91cad51-'+n;
      keys[n]=key;
      const original=await cache.match(key);
      const file=original?await original.blob():await download(qwen,start,end,signal);
      if(!original)await cache.put(key,new Response(file));
      parts[n]=file;bytes+=file.size;
      progress('Qwen · '+Math.round(bytes/1e6)+' / 1.117 MB');
    }
  }
  await Promise.all(Array.from({length:3},getParts));
  progress('Kiểm tra tính toàn vẹn của mô hình…');
  if(!await digest(parts,'6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e')){
    await Promise.all(keys.map(key=>cache.delete(key)));
    throw new Error('Bản tải Qwen bị lỗi. Hãy thử lại.');
  }
  progress('Tải và kiểm tra giọng đọc tiếng Anh…');
  const [tts,config,wasm,data]=await Promise.all([
    asset(cache,voice,'6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22',signal),
    asset(cache,voice+'.json','141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860',signal),
    asset(cache,phonemes+'wasm','b777cd107a91d2bcc6a1ea46f2c26a662a7407394fe84589198aeaa83dd7a9d6',signal),
    asset(cache,phonemes+'data','29f1025eb23a5b5c192cd14a6efbce4509402ff265405072ee6f7d1a09b78f8c',signal),
  ]);
  const root=await navigator.storage.getDirectory();
  const directory=await root.getDirectoryHandle('piper',{create:true});
  for(const [ext,source] of [['',tts],['.json',config]]){
    const file=await directory.getFileHandle('en_US-ljspeech-medium.onnx'+ext,{create:true});
    const writer=await file.createWritable();
    await writer.write(source);
    await writer.close();
  }
  return {model:new Blob(parts),wasm:new Blob([wasm],{type:'application/wasm'}),data};
}
