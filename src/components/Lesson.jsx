import {processor} from '../lib/connection.js';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft, ArrowRight, BookmarkPlus, Check, Volume2} from 'lucide-react';
import {useStudio,names,catalog,SKILLS,nextTask} from '../studio.js';
import {finishLesson,savePhrase,recordProblem,writingReview,checkedFeedback} from '../engine/study.js';
import {compareSpeech} from '../lib/score.js';
import {usePlayer,Listen,VoiceInput} from './Audio.jsx';
import {request} from '../lib/ai.js';

export function Phrase({phrase}){
  const {s,update}=useStudio();
  const player=usePlayer();
  const saved=Object.values(s.srs.cards).some(c=>c.en.toLowerCase()===phrase.en.toLowerCase());
  return <div className="phrase">
    <div className="row">
      <b lang="en">{phrase.en}</b>
      <div className="inline">
        <button className="iconBtn" aria-label={'Nghe '+phrase.en} onClick={()=>player.playing?player.stop():player.play(phrase.en)}><Volume2 size={18}/></button>
        <button className="iconBtn" disabled={saved} aria-label={saved?'Đã lưu':'Lưu '+phrase.en} onClick={()=>update(x=>savePhrase(x,phrase))}>{saved?<Check size={18}/>:<BookmarkPlus size={18}/>}</button>
      </div>
    </div>
    <p>{phrase.vi}</p>{phrase.ex && <small lang="en">{phrase.ex}</small>}
    {player.error && <p role="alert">{player.error}</p>}
  </div>;
}

export function Choice({question,onResult,locked=false}) {
  const [picked,setPicked]=useState(null);
  return <div className="stack">
    <h3 lang="en">{question.q}</h3>
    {question.options.map((o,i)=><button className={'option '+(picked==null?'':i===question.answer?'correct':i===picked?'wrong':'')}
      key={i} disabled={picked!==null || locked} onClick={()=>{setPicked(i);onResult(i===question.answer,i);}}>
      <b>{String.fromCharCode(65+i)}</b><span lang="en">{o}</span>{picked!==null && i===question.answer && <Check size={18}/>}
    </button>)}
    {picked!==null && <div role="status" className={picked===question.answer?'good':'alert'}><b>{picked===question.answer?'Chính xác. ':'Đáp án đúng là '+question.options[question.answer]+'. '}</b>{question.why}</div>}
  </div>;
}

function QuestionStep({step,done,report}){
  const player=usePlayer();
  const [heard,setHeard]=useState(0);
  const [shown,show]=useState(false);
  const listen=step.type==='listening';
  const q=step.question;
  return <>
    {listen && <>
      <p>Nghe trước khi chọn. Nếu cần, bạn có thể xem lời thoại và luyện lại.</p>
      <Listen player={player} text={step.audio} onHeard={()=>setHeard(n=>n+1)} label={heard?'Nghe lại':'Nghe đoạn thoại'}/>
      {(heard>0||player.error) && <button className="link" onClick={()=>show(true)}>Xem lời thoại</button>}
      {(shown||done) && <div className="notice" lang="en">{step.audio}</div>}
    </>}
    {step.type==='reading' && <>
      <p className="passage" lang="en">{step.unit.passage}</p>
      <details><summary>Từ trong ngữ cảnh</summary>
        {Object.entries(step.unit.gloss||{}).map(([k,v])=><p key={k}><b>{k}</b> · {v}</p>)}
        {step.unit.phrases.slice(0,2).map(p=><Phrase key={p.id} phrase={p}/>)}
      </details>
    </>}
    {step.type==='grammar' && <p>Chọn cách diễn đạt đúng trong tình huống vừa học.</p>}
    <Choice question={q} locked={listen&&!heard&&!shown} onResult={(correct,i)=>{
      report({correct,assessed:step.type!=='grammar',assisted:shown||heard>1,tag:listen?'gist':step.type==='grammar'?'word-order':'reading-inference',
        problem:{question:q.q,answer:q.options[q.answer],wrong:q.options[i],why:q.why,options:q.options,context:step.audio||step.unit.passage}});
    }}/>
  </>;
}

export function Writing({unit,report,assessment=false}) {
  const {server}=useStudio();
  const [text,setText]=useState('');
  const [review,setReview]=useState(null);
  const [ai,setAI]=useState(null);
  const [busy,setBusy]=useState(false);
  const controller=useRef(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  const task=unit.writing;
  const submit=()=>{
    const result=writingReview(text.trim());
    setReview(result);
    const issue=result.issues[0];
    report({correct:!issue,tag:issue?.tag,problem:issue && {question:task.prompt,answer:issue.right,wrong:issue.said,why:issue.why},text:text.trim()});
  };
  const improve=async()=>{
    setBusy(true);
    controller.current=new AbortController();
    try {setAI(checkedFeedback(text,await request('help',{task:'writing',level:unit.band,question:task.prompt,text},controller.current.signal,95000)));}
    catch(e){if(!controller.current.signal.aborted)setAI({error:e.message});}
    finally{setBusy(false);}
  };
  return <>
    <h3 lang={task.promptEn?"en":"vi"}>{task.promptEn||task.prompt}</h3><p>Tiêu chí · {task.criteria}</p>
    <textarea lang="en" aria-label="Bài viết" rows={5} maxLength={1800} placeholder="Write in English…" value={text} disabled={!!review} onChange={e=>setText(e.target.value)}/>
    {!review && <button className="primary" disabled={!/[a-z]{2}/i.test(text)} onClick={submit}>{assessment?'Nộp câu trả lời':'Xem góp ý'}</button>}
    {review && <div className="stack">
      {!!review.issues.length && <div className="alert stack">
        {review.issues.map((x,i)=><div key={i}><b>{x.said} → {x.right}</b><br/>{x.why}</div>)}
        <div><b>Bản đã sửa</b><p lang="en">{review.rewrite}</p></div>
      </div>}
      {!review.issues.length && <p className="notice">Chưa thấy lỗi trong các mẫu ngữ pháp đã kiểm tra. Hãy đối chiếu ý và giọng điệu với bài mẫu.</p>}
      <div><b>Cách viết tham khảo</b><p className="passage" lang="en">{task.sample}</p></div>
      {server && !assessment && <>
        <small>Nếu chọn AI, bài viết được gửi đến mô hình trên {processor(server)} để góp ý, không lưu bản nháp.</small>
        <button className="secondary" disabled={busy} onClick={improve}>{busy?'Đang đọc bài viết…':'Nhờ AI sửa bài của tôi'}</button>
        {ai && <div role="status" className="notice">{ai.error||ai.tip}<p lang="en">{ai.natural}</p></div>}
      </>}
      {!assessment && <button disabled={busy} className="secondary" onClick={()=>{setReview(null);setAI(null);report(null);}}>Viết lại</button>}
    </div>}
  </>;
}

function Spoken({step,report}) {
  const player=usePlayer();
  const [result,setResult]=useState(null);
  const [active,setActive]=useState(false);
  const repeat=step.type==='shadow';
  const [hint,setHint]=useState(false);
  const prompt=repeat?step.unit.shadow:step.question.prompt;
  function submit(text,seconds){
    const issues=writingReview(text).issues;
    const match=repeat?compareSpeech(prompt,text):null;
    setResult({text,issues,seconds,match});
    report({seconds,typed:!seconds,assisted:hint,correct:repeat?match.score>=.8:!issues.length,tag:repeat?'missing-words':issues[0]?.tag,
      problem:repeat?{question:'Nhắc lại câu mẫu',answer:prompt,why:'Nghe chậm và nhắc lại theo từng cụm.'}:issues.length?{question:prompt,answer:step.question.sample,why:issues[0].why}:null});
  }
  return <>
    <p>{repeat?'Nghe và đồng thời nhắc lại câu mẫu.':'Trả lời theo ý bạn trong tình huống này. Thử thêm một lý do hoặc hỏi lại.'}</p>
    <h2 lang="en">{prompt}</h2>
    {!active && <Listen player={player} text={prompt} label="Nghe mẫu"/>}
    {!repeat && !result && <button className="link" onClick={()=>setHint(true)}>{hint?step.question.sample:'Xem gợi ý'}</button>}
    {!result ? <VoiceInput player={player} onSend={submit} onActive={setActive} label="Kiểm tra"/> :
      <div className="stack">
        <div className="notice"><b>{result.seconds?'Máy nghe được':'Bạn đã nhập'}</b><p lang="en">{result.text}</p>
          {result.match && <p>Khớp từ trong câu mẫu {Math.round(result.match.score*100)}%. Đây là đối chiếu văn bản, không chấm phát âm.</p>}
        </div>
        {result.issues.map((i,j)=><p key={j} className="alert">{i.said} → {i.right} · {i.why}</p>)}
        {!repeat && <p>Thử so sánh với câu trả lời mẫu <b lang="en">{step.question.sample}</b></p>}
        <button className="secondary" onClick={()=>{setResult(null);report(null);}}>Thử lại</button>
      </div>}
  </>;
}

export default function Lesson(){
  const {s,update,args}=useStudio();
  const unit=catalog.find(u=>u.id===args[0])||catalog[0];
  const skill=SKILLS.includes(args[1])?args[1]:'listening';
  const [n,advance]=useState(0);
  const [answers,setAnswers]=useState([]);
  const exercises={
    listening:unit.listening.map(q=>({type:'listening',question:q,audio:q.text||unit.audio})),
    reading:unit.reading.map(q=>({type:'reading',question:q})),
    writing:[{type:'writing'}],
    speaking:[{type:'shadow'},...unit.speaking.map(q=>({type:'speaking',question:q}))],
  }[skill];
  const steps=[...exercises,{type:'grammar',question:unit.grammar}];
  const step=steps[n];
  const back='#course/'+skill+'/'+unit.band;
  const report=r=>{
    setAnswers(prev=>{const next=prev.slice();next[n]=r;return next;});
    if(r && !r.correct && r.problem) update(x=>recordProblem(x,{...r.problem,id:unit.id+skill+n,unitId:unit.id,skill,tag:r.tag||'task-incomplete'}));
  };
  const next=()=>{
    if(n===steps.length-1)update(x=>finishLesson(x,unit,skill,answers));
    advance(n+1);
  };
  const following=nextTask(s);
  return <div className="content stack">
    <div className="row"><a className="link" href={back}><ArrowLeft/>Lộ trình</a><span className="badge">{unit.band} · {names[skill]}</span></div>
    <div className="stack"><h1 lang="en">{unit.theme}</h1>
      <p>{unit.objectiveVi}</p>
      <details><summary>Cách luyện {names[skill].toLowerCase()} hiệu quả</summary>
        <p>{({
          listening:'Lượt đầu, tập trung vào người nói và tình huống. Lượt hai, bắt từ khóa hoặc con số. Khi mở lời thoại, hãy tìm cụm từ làm bằng chứng cho đáp án.',
          speaking:'Nghe mẫu, chia theo cụm nghĩa rồi nói đuổi sát nhịp. Khi trả lời tự do, đổi ít nhất một chi tiết theo trải nghiệm của bạn.',
          reading:'Đọc lướt để tìm ý chính. Đọc lại câu trước và sau từ mới, đoán nghĩa rồi kiểm tra bằng chi tiết trong bài.',
          writing:'Xác định người nhận và mục đích. Viết ý chính trước, thêm ví dụ hoặc lời đề nghị rồi kiểm tra thì, giới từ và giọng điệu.'
        })[skill]}</p>
      </details>
      <progress aria-label="Tiến trình bài" value={n} max={steps.length}/>
    </div>
    {step?<section className="panel pad stack" key={n}>
      <div className="eyebrow">{n+1} / {steps.length} · {({shadow:'Nói đuổi',speaking:'Phản xạ',grammar:'Ngữ pháp'})[step.type]||names[skill]}</div>
      {step.type==='writing'?<Writing unit={unit} report={report}/>:skill==='speaking'&&step.type!=='grammar'?<Spoken step={{...step,unit}} report={report}/>:<QuestionStep step={{...step,unit}} done={!!answers[n]} report={report}/>}
      {answers[n] && <button className="primary" onClick={next}>{n===steps.length-1?'Hoàn thành bài':'Tiếp tục'} <ArrowRight/></button>}
    </section>:<div className="panel pad stack">
      <h2>Đã hoàn thành bài {names[skill]}</h2>
      <p>{answers.filter(r=>r.correct).length===answers.length?'Ôn lại các cụm từ dưới đây để ghi nhớ lâu hơn.':'Các điểm cần luyện lại đã được ghi vào sổ lỗi.'}</p>
      <div className="actions">
        <a className="primary" href={'#lesson/'+following.unit.id+'/'+following.skill}>Luyện {names[following.skill]} <ArrowRight/></a>
        <a href="#review/errors" className="secondary">Ôn lỗi</a>
        <a href="#home" className="link">Về hôm nay</a>
      </div>
    </div>}
    <div className="panel pad stack">
      <h2>Cụm từ trong bài</h2>
      {unit.phrases.map(p=><Phrase key={p.id} phrase={p}/>)}
      <a className="link" href="#coach">Đóng vai và trò chuyện <ArrowRight/></a>
    </div>
  </div>;
}
