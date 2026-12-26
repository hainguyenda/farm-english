import { request } from './ai.js';
import { createRecognizer, speakLines, stopSpeaking, sttSupported } from './speech.js';

export function canRecord(server) {
  return server ? !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder) : sttSupported();
}

// A new recording always requires a user gesture. Nothing is written to disk.
export async function capture(server, lang, signal, onInterim, onStop) {
  if (!server) {
    let recognizer;
    const result = new Promise((resolve,reject) => {
      recognizer = createRecognizer({lang,continuous:true,onInterim,
        onResult:t=>t ? resolve(t) : reject(new Error('Chưa nghe rõ. Hãy thử lại.')),
        onError:()=>reject(new Error('Nhận diện giọng nói không khả dụng. Kiểm tra quyền micro và kết nối mạng.'))});
      recognizer.start();
      signal.addEventListener('abort',()=>recognizer.abort(),{once:true});
    });
    return { stop:()=>recognizer.stop(),result };
  }
  const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
  const release=()=>stream.getTracks().forEach(t=>t.stop());
  if(signal.aborted){release();throw new Error('Đã dừng');}
  try {
    const recorder = new MediaRecorder(stream);
    const chunks=[];
    const stop=()=>{if(recorder.state!=='inactive') recorder.stop();release();};
    const result = new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onerror=()=>{release();reject(new Error('Micro bị ngắt. Hãy thử lại.'));};
      recorder.onstop=async()=>{
        release();
        if(signal.aborted){reject(new Error('Đã dừng'));return;}
        onStop();
        try {
          const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});
          if(!blob.size)throw new Error('Chưa nghe rõ. Hãy thử lại.');
          const {text}=await request('stt',blob,signal,20000);
          if(!text?.trim())throw new Error('Chưa nghe rõ. Hãy thử lại.');
          resolve(text.trim());
        }catch(e){reject(e);}
      };
      signal.addEventListener('abort',stop,{once:true});
    });
    recorder.start();
    return {result,stop};
  }catch(e){release();throw e;}
}

export async function playVoice(text,server,lang,rate,signal) {
  if(!server){
    let failed=false;
    const stop=()=>stopSpeaking();
    signal.addEventListener('abort',stop,{once:true});
    try {
      const ended=await speakLines([{t:text}],{lang,rate,onAudioError:()=>{failed=true;}});
      if(!ended||failed) throw new Error('Không đọc được câu này trên trình duyệt.');
    } finally { signal.removeEventListener('abort',stop); }
    return;
  }
  const sound=await request('tts',{text,rate},signal,20000);
  if(signal.aborted)return;
  const url=URL.createObjectURL(sound);
  const audio=new Audio(url);
  if(server==='browser')audio.playbackRate=rate;
  try{
    await new Promise((resolve,reject)=>{
      audio.onended=resolve;
      audio.onerror=reject;
      signal.addEventListener('abort',()=>{audio.pause();resolve();},{once:true});
      audio.play().catch(reject);
    });
  }finally{URL.revokeObjectURL(url);}
}
