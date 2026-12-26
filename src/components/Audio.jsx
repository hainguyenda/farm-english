import {processor} from '../lib/connection.js';
import {useState,useRef,useEffect,useCallback} from 'react';
import {Mic, Square, Volume2, Send, Keyboard} from 'lucide-react';
import {canRecord,capture,playVoice} from '../lib/voice.js';
import {useStudio} from '../studio.js';

// Only one player (lesson, phrase, review or coach) may own output.
let stopOutput=null;
let recording=null;

export function usePlayer(initial) {
  const {s,server}=useStudio();
  const [rate,setRate]=useState(initial || s.settings.rate);
  const [playing,setPlaying]=useState(false);
  const [error,setError]=useState('');
  const active=useRef(null);
  const stop=useCallback(()=>{
    active.current?.abort();
    active.current=null;
    if(stopOutput===stop)stopOutput=null;
    setPlaying(false);
  },[]);
  useEffect(()=>{
    const hide=()=>{if(document.hidden)stop();};
    document.addEventListener('visibilitychange',hide);
    return ()=>{document.removeEventListener('visibilitychange',hide);stop();};
  },[stop]);
  const play=async(text, speed=rate)=>{
    if(recording)return false;
    stopOutput?.();stopOutput=stop;setError('');
    const controller=new AbortController();
    active.current=controller;
    setPlaying(true);
    try {
      await playVoice(text,server,s.settings.accent,speed,controller.signal);
      return !controller.signal.aborted;
    }catch{
      if(!controller.signal.aborted)setError('Không phát được. Bấm nghe lại, kiểm tra loa hoặc dùng phần chữ.');
      return false;
    }finally{if(active.current===controller)stop();}
  };
  return {rate,setRate,playing,error,play,stop};
}

export function Speed({player}) {
  return <select aria-label="Tốc độ đọc" value={player.rate} onChange={e=>{player.stop();player.setRate(Number(e.target.value));}}>
    {[0.75,0.85,0.9,1,1.1,1.15,1.25].map(x=><option key={x} value={x}>{x}×</option>)}
  </select>;
}
export function Listen({player,text,onHeard=()=>{},label='Nghe'}) {
  return <div className="stack">
    <div className="actions">
      <button className="primary" onClick={async()=>{if(player.playing)player.stop();else if(await player.play(text))onHeard();}}>
        {player.playing?<><Square/>Dừng đọc</>:<><Volume2/>{label}</>}
      </button>
      <Speed player={player}/>
    </div>
    {player.error && <p role="alert" className="alert">{player.error}</p>}
  </div>;
}

export function VoiceInput({player,onSend,disabled=false,auto=false,onlyVoice=false,onActive=()=>{},initial='',label='Gửi',children=null}) {
  const {s,server}=useStudio();
  const supported=canRecord(server);
  const [draft,setDraft]=useState(initial);
  const [mode,setMode]=useState(supported && (onlyVoice || s.settings.inputMode!=='typing')?'mic':'text');
  const [status,setStatus]=useState('');
  const [seconds,setSeconds]=useState(0);
  const [error,setError]=useState('');
  const session=useRef(null);
  const activeRef=useRef(onActive);activeRef.current=onActive;
  useEffect(()=>{
    function end(){
      const x=session.current;
      if(!x)return;
      session.current=null;
      if(recording===x)recording=null;
      clearTimeout(x.timer);clearTimeout(x.guard);x.controller.abort();
      activeRef.current(false);
    }
    const pause=()=>{if(document.hidden){end();setStatus('');}};
    document.addEventListener('visibilitychange',pause);
    return ()=>{end();document.removeEventListener('visibilitychange',pause);};
  },[]);
  function stop(x) {
    if(!x?.rec || x.end)return;
    x.end=Date.now();
    setStatus('Đang nhận diện…');
    x.rec.stop();
    x.guard=setTimeout(()=>{
      if(x!==session.current)return;
      session.current=null;recording=null;x.controller.abort();setError('Chưa nhận diện được. Hãy thử lại.');
      setStatus('');activeRef.current(false);
    },(server==='browser'||server==='paired')?90000:22000);
  }
  async function toggle(){
    if(session.current){stop(session.current);return;}
    stopOutput?.();setError('');
    const x={controller:new AbortController()};
    recording=x;session.current=x;activeRef.current(true);setStatus('Đang mở micro…');
    try {
      x.rec=await capture(server,s.settings.accent,x.controller.signal,text=>{if(session.current===x)setDraft(text);},
        ()=>{if(session.current===x)setStatus('Đang nhận diện…');});
      if(session.current!==x){x.rec.result.catch(()=>{});return;}
      x.start=Date.now();setStatus('Đang nghe…');setSeconds(0);
      x.timer=setTimeout(()=>stop(x),55000);
      const text=await x.rec.result;
      if(session.current!==x)return;
      const duration=Math.max(0.1,((x.end || Date.now())-x.start)/1000);
      recording=null;setDraft(text);setSeconds(duration);
      if(auto && text.length<=500)onSend(text,duration);
    } catch(e){
      if(session.current===x)setError(e.name==='NotAllowedError'?'Hãy cho phép dùng micro trong trình duyệt, hoặc chuyển sang gõ.':
        e.name==='NotFoundError'?'Không tìm thấy micro. Bạn có thể nhập tay.':e.message);
    } finally {
      clearTimeout(x.timer);clearTimeout(x.guard);
      if(session.current===x){session.current=null;recording=null;setStatus('');activeRef.current(false);}
    }
  }
  const valid=draft.trim() && draft.length<=500 && !status && !disabled && (!onlyVoice||seconds);
  return <div className="stack inputBlock">
    {children}
    {mode==='mic' && <small>{server?'Giọng nói được nhận dạng trên '+processor(server)+'.':'Dịch vụ trình duyệt có thể nhận âm thanh để chuyển thành chữ.'} Ứng dụng không lưu bản thu.</small>}
    {error && <p role="alert" className="alert">{error}</p>}
    {status && status!=='Đang nghe…' && <button className="link" onClick={()=>{
      const x=session.current;
      if(!x)return;
      session.current=null;recording=null;clearTimeout(x.guard);clearTimeout(x.timer);
      x.controller.abort();setStatus('');activeRef.current(false);
    }}>Hủy nhận dạng</button>}
    {!supported && <small>Trình duyệt này chưa hỗ trợ thu giọng nói.{onlyVoice?' Có thể bỏ qua phần này.':' Hãy gõ câu trả lời.'}</small>}
    {mode==='mic' && <div className="actions">
      <button type="button" className={'primary '+(status?'record':'')} disabled={disabled||player.playing||!!status && status!=='Đang nghe…'} onClick={toggle}>
        {status?<><Square/>{status==='Đang nghe…'?'Dừng micro':status}</>:<><Mic/>{draft?'Nói lại':'Bật micro'}</>}
      </button>
      {!onlyVoice && <button className="secondary" disabled={!!status||disabled} onClick={()=>setMode('text')}><Keyboard/>Nhập tay</button>}
      <small role="status">{status || (player.playing?'Đang phát âm thanh':auto?'Dừng micro để gửi câu.':'Nói xong, dừng micro để kiểm tra.')}</small>
    </div>}
    {(mode==='text'||draft) && <div className="replyBox">
      <textarea aria-label="Câu trả lời" rows={2} lang="en" placeholder="Your answer…" value={draft}
        readOnly={!!status||disabled||onlyVoice} onChange={e=>{setDraft(e.target.value);setSeconds(0);}}
        onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();if(valid)onSend(draft.trim(),seconds);}}}/>
      <div className="actions">
        {mode==='text' && supported && <button aria-label="Dùng micro" className="secondary" onClick={()=>setMode('mic')}><Mic/></button>}
        <button className="primary" disabled={!valid} onClick={()=>onSend(draft.trim(),seconds)}><Send/>{label}</button>
      </div>
    </div>}
    {draft.length>500 && <p className="alert">Hãy rút ngắn câu trả lời còn 500 ký tự.</p>}
  </div>;
}
