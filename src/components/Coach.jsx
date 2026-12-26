import Connect from './Connect.jsx';
import {processor,providerName,clearContext} from '../lib/connection.js';
import {useState,useRef,useEffect} from 'react';
import {Volume2,VolumeX,Square,Languages,Lightbulb,AudioLines,RotateCcw,PhoneOff,MessagesSquare} from 'lucide-react';
import {useStudio} from '../studio.js';
import {hasLocalModel} from '../lib/ai.js';
import {askCoach,tutor} from '../lib/conversation.js';
import {recordConversation} from '../engine/analytics.js';
import {writingReview} from '../engine/study.js';
import {SCENES,guided,scriptedLine,LEVELS,TURNS} from '../content/conversations.js';
import {Speed,usePlayer,VoiceInput} from './Audio.jsx';

export default function Coach(){
  const {s,update,server}=useStudio();
  const [device,setDevice]=useState(false);
  const [script,setScript]=useState(false);
  const [id,choose]=useState('chat');
  const [level,setLevel]=useState(s.track.speaking);
  const [session,start]=useState(null);
  const [auto,setAuto]=useState(true);
  const [feedback,setFeedback]=useState(s.settings.feedback);
  useEffect(()=>{if(!server)hasLocalModel().then(setDevice);},[server]);
  const ai=server?'server':device?'device':null;
  const mode=script||!ai?'script':ai;
  const scenes=mode==='script'?guided:SCENES;
  const scene=scenes.find(x=>x.id===id)||scenes[0];
  if(session)return <Room {...session} leave={()=>start(null)}/>;
  return <div className="content stack">
    <div className="row"><h1>Phòng luyện nói</h1><a href="#home" className="link">Về hôm nay</a></div>
    <Connect/>
    <section className="panel pad stack">
      <div className="seg">
        <button disabled={!ai} aria-pressed={mode!=='script'} onClick={()=>setScript(false)}>AI Conversation</button>
        <button aria-pressed={mode==='script'} onClick={()=>{setScript(true);if(!guided.includes(scene))choose('cafe');}}>Theo kịch bản</button>
      </div>
      <p role="status">{server===null?'Đang kiểm tra kết nối…':mode==='server'?providerName(server)+' · Hỏi tiếp theo ý bạn. '+(server==='browser'?'Máy xử lý tại chỗ, có thể mất hơn một phút mỗi lượt.':'Tùy CPU, mỗi lượt có thể mất vài giây đến hơn một phút.'):mode==='device'?'AI có sẵn trên thiết bị · Góp ý bằng tiếng Anh.':(ai?'':'Chưa có mô hình AI khả dụng. ')+'4 kịch bản miễn phí, mỗi bài 5 lượt có sẵn. Câu hỏi cố định, không dùng AI hội thoại.'}</p>
      <div className="grid2">
        <label className="field">Chủ đề
          <select value={scene.id} onChange={e=>choose(e.target.value)}>{scenes.map(x=><option key={x.id} value={x.id}>{x.id==='chat'&&mode==='script'?'Một ngày của bạn':x.title}</option>)}</select>
        </label>
        <label className="field">Bậc luyện nói
          <select value={level} onChange={e=>setLevel(e.target.value)}>{LEVELS.map(b=><option key={b}>{b}</option>)}</select>
        </label>
      </div>
      <div className="notice">{mode==='script'&&scene.id==='chat'?'Kể lại các hoạt động trong ngày.':scene.goal}</div>
      <div className="row"><b>Góp ý</b><div className="seg">{[['end','Cuối buổi'],['turn','Sau từng lượt']].map(([key,label])=>
        <button key={key} aria-pressed={feedback===key} onClick={()=>setFeedback(key)}>{label}</button>)}</div></div>
      <label className="inline"><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/>Gửi ngay khi dừng micro</label>
      <small>{server?'Âm thanh và câu cần đọc được xử lý trên '+processor(server)+'. '+(mode==='server'?'Gia sư nhận tối đa 16 cặp câu gần nhất trong buổi. ':''):'Dịch vụ giọng nói của trình duyệt có thể nhận âm thanh và văn bản. '}Ứng dụng chỉ lưu số lượt và thời gian, không lưu ghi âm hay nội dung trò chuyện. Tránh chia sẻ thông tin nhạy cảm.</small>
      <button className="primary" disabled={server===null} onClick={()=>{
        update(x=>({...x,settings:{...x.settings,feedback}}));start({scene,level,mode,auto,feedback});
      }}><AudioLines/>Bắt đầu trò chuyện</button>
    </section>
  </div>;
}

function Feedback({turn}){
  const {issues,rewrite}=writingReview(turn.answer);
  return <div className="notice stack">
    {issues.map((item,i)=><div key={i}><b>{item.said} → {item.right}</b><br/>{item.why}</div>)}
    {turn.review?<div>{turn.review.tip}<p lang="en"><strong>{turn.review.natural}</strong></p></div>:
      issues.length?<b lang="en">{rewrite}</b>:<span>Chưa phát hiện lỗi theo các mẫu cơ bản. Thử nối thêm một chi tiết hoặc lý do.</span>}
    {turn.sample && <span>Ví dụ · <b lang="en">{turn.sample}</b></span>}
    {turn.warning && <span role="alert">{turn.warning}</span>}
  </div>;
}

function Room({scene,level,mode,auto,feedback,leave}){
  const {update,server}=useStudio();
  const player=usePlayer(({A0:0.75,A1:0.85,A2:0.9,B1:1,B2:1,C1:1.1,C2:1.15})[level]);
  const script=mode==='script';
  const [history,setHistory]=useState([]);
  const [question,ask]=useState(scene.lines[0][0]);
  const [busy,setBusy]=useState('');
  const [error,setError]=useState('');
  const [helper,setHelper]=useState('');
  const [pending,setPending]=useState(null);
  const [active,setActive]=useState(false);
  const [ended,setEnded]=useState(false);
  const [muted,setMuted]=useState(false);
  const [attempt,setAttempt]=useState(0);
  const controller=useRef(null);
  const silent=useRef(false);
  const last=history.at(-1);
  const done=script && history.length===TURNS;
  const initial=useRef(()=>player.play(scene.lines[0][0]));
  useEffect(()=>{
    initial.current();
    return ()=>{controller.current?.abort();clearContext();};
  },[]);
  function cancel(){
    controller.current?.abort();player.stop();setBusy('');setError('');setHelper('');
  }
  function begin(label){
    cancel();controller.current=new AbortController();setBusy(label);
    return controller.current.signal;
  }
  async function review(list,index,signal){
    const answer=list[index];
    try {answer.review=await tutor(mode,'feedback',level,answer,signal);answer.warning='';}
    catch(e){answer.warning=e.message;}
    if(!signal.aborted)setHistory([...list]);
  }
  function getReview(list,index){
    const signal=begin('Đang xem lại câu trả lời…');
    const copies=list.map(x=>({...x}));
    review(copies,index,signal).finally(()=>{if(!signal.aborted)setBusy('');});
  }
  async function send(answer,seconds){
    if(busy)return;
    const turn={question,answer,seconds,sample:script?scriptedLine(scene,history.length).hint:''};
    const list=[...history,turn];
    const signal=begin(server==='browser'?'AI đang xử lý trên máy, có thể cần hơn một phút…':'Đang suy nghĩ…');
    setPending(turn);
    try {
      const reply=script?scriptedLine(scene,list.length).reply:await askCoach({sceneId:scene.id,level,pairs:list},mode,signal);
      if(signal.aborted)return;
      update(x=>recordConversation(x,seconds));
      setPending(null);ask(reply);setHistory(list);setAttempt(n=>n+1);
      if(!silent.current)player.play(reply);
      if(!script && feedback==='turn'){
        setBusy('Đang góp ý…');
        await review(list.map(x=>({...x})),list.length-1,signal);
      }
    } catch(e){if(!signal.aborted)setError(e.message);}
    finally {if(!signal.aborted)setBusy('');}
  }
  async function help(task){
    if(script){
      const line=scriptedLine(scene,history.length);
      setHelper(task==='hint'?line.hint:line.vi);return;
    }
    const signal=begin(task==='hint'?'Đang tìm gợi ý…':'Đang dịch…');
    try {
      const data=await tutor(mode,task,level,{question},signal);
      if(!signal.aborted)setHelper(data.text);
    } catch(e){if(!signal.aborted)setError(e.message);}
    finally {if(!signal.aborted)setBusy('');}
  }
  function finish(){
    cancel();setEnded(true);setActive(false);
    if(!script&&last&&!last.review)getReview(history,history.length-1);
  }
  function retry(i){
    cancel();setPending(null);setEnded(false);setActive(false);
    setHistory(history.slice(0,i));ask(history[i].question);setAttempt(n=>n+1);
    if(!muted)player.play(history[i].question);
  }
  const title=scene.id==='chat'&&script?'Một ngày của bạn':scene.title;
  const label=script?'Kịch bản':mode==='server'?server==='browser'?'Qwen2.5 · AI':'Qwen3 · AI':'AI thiết bị';
  const controls=<div className="actions">
    <button className="secondary" disabled={active||muted} onClick={()=>player.playing?player.stop():player.play(question)}>{player.playing?<><Square/>Dừng đọc</>:<><Volume2/>Nghe lại</>}</button>
    <Speed player={player}/>
    <button className="iconBtn" aria-label={muted?'Bật âm':'Tắt âm'} onClick={()=>{silent.current=!muted;setMuted(!muted);player.stop();}}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button>
  </div>;
  if(ended)return <div className="content stack">
    <h1>Xem lại buổi nói</h1>
    <p>{history.filter(x=>x.seconds).length} lượt micro · {history.filter(x=>!x.seconds).length} lượt gõ · {title}</p>
    <small>Góp ý dựa trên văn bản, có thể sai nếu nhận dạng nhầm. Không chấm phát âm. Khi rời màn hình này, nội dung buổi nói sẽ bị xóa.</small>
    <div className="actions"><button className="primary" onClick={leave}>Kết thúc và xóa hội thoại</button><a href="#home" className="secondary">Về hôm nay</a></div>
    {busy&&<p role="status">{busy}</p>}
    {history.map((turn,i)=><section className="panel pad stack" key={i}>
      <div className="eyebrow">Lượt {i+1} · {turn.seconds?'Micro':'Nhập tay'}</div>
      <b lang="en">{turn.question}</b><p lang="en">{turn.answer}</p>
      <Feedback turn={turn}/>
      <div className="actions">
        {!script&&!turn.review&&<button className="secondary" disabled={!!busy} onClick={()=>getReview(history,i)}>Góp ý AI</button>}
        <button className="link" onClick={()=>retry(i)}><RotateCcw/>Luyện lại từ đây</button>
      </div>
    </section>).reverse()}
  </div>;
  return <div className="content stack">
    <div className="row"><h1>{title}</h1><button className="secondary endCall" onClick={finish}><PhoneOff/>Kết thúc</button></div>
    <section className="panel pad stack">
      <div className="row"><span className="eyebrow">{label} · {level}</span><small>{history.length}{script?'/5':''} lượt</small></div>
      {last && <div className="bubble" lang="en">{last.answer}</div>}
      {feedback==='turn'&&last&&<>
        <Feedback turn={last}/>
        <button className="link" disabled={active} onClick={()=>retry(history.length-1)}><RotateCcw/>Thử lại lượt vừa rồi</button>
      </>}
      <div className="coachLine"><span className="tile purple"><MessagesSquare size={23}/></span><h2 lang="en" aria-live="polite">{question}</h2></div>
      {controls}
      {player.error&&<p role="alert" className="alert">{player.error}</p>}
      {!done&&!pending&&<div className="actions">
        <button className="link" disabled={active||!!busy} onClick={()=>help('hint')}><Lightbulb/>Gợi ý</button>
        {mode!=='device'&&<button className="link" disabled={active||!!busy} onClick={()=>help('translate')}><Languages/>Dịch câu này</button>}
      </div>}
      {helper&&<div role="status" className="notice">{helper}</div>}
      {pending&&<p className="bubble" lang="en">{pending.answer}</p>}
      {busy&&<div className="row"><span role="status">{busy}</span><button className="link" onClick={()=>{cancel();setPending(null);}}>Hủy</button></div>}
      {error&&<div role="alert" className="alert">{error}</div>}
      {pending&&!busy&&<div className="actions"><button className="primary" onClick={()=>send(pending.answer,pending.seconds)}>Thử gửi lại</button><button className="secondary" onClick={()=>{setPending(null);setError('');}}>Sửa câu</button></div>}
      {done?<button className="primary" onClick={finish}>Xem lại buổi nói</button>:<div hidden={!!pending}>
        <VoiceInput key={attempt} player={player} auto={auto} onActive={setActive} onSend={send} disabled={!!busy}/>
      </div>}
    </section>
    {history.length>0&&<details><summary>Hội thoại trong buổi này</summary>{history.map((x,i)=><div key={i} lang="en" className="past"><b>{x.question}</b><p>{x.answer}</p></div>)}</details>}
    <small>{script?'Câu hỏi cố định.':'Gia sư có thể nhầm.'} Micro chỉ bật theo yêu cầu và tự dừng sau 55 giây. Không lưu nội dung khi rời buổi.</small>
  </div>;
}
