import {useState} from 'react';
import {ArrowRight, Check, Volume2} from 'lucide-react';
import {useStudio,due,unitFor} from '../studio.js';
import {review} from '../engine/srs.js';
import {tagVi,recordTags} from '../engine/mistakes.js';
import {todayKey} from '../lib/util.js';
import {Phrase} from './Lesson.jsx';
import {usePlayer} from './Audio.jsx';

function ErrorList(){
  const {s,update}=useStudio();
  const [show,setShow]=useState('');
  const pending=s.corrections.filter(x=>!x.fixed);
  const old=Object.entries(s.mistakes).filter(([,m])=>m.n>0);
  function close(x,verified=false) {
    update(prev=>({...prev,corrections:prev.corrections.map(e=>e.id===x.id?{...e,fixed:true}:e),
      mistakes:verified?recordTags(prev.mistakes,{tags:[x.tag],correct:true,date:todayKey()}):prev.mistakes}));
    setShow('');
  }
  return <>
    <h2>Cần luyện lại · {pending.length}</h2>
    {pending.length===0 && <p>Không còn câu đang chờ sửa. Bạn có thể xem lại lịch sử lỗi bên dưới.</p>}
    {pending.map(x=><section className="panel pad stack" key={x.id}>
      <span className="eyebrow">{tagVi(x.tag)} · {x.date}</span>
      {x.context && <p lang="en">{x.context}</p>}
      <h3>{x.question}</h3>
      {x.wrong && <p>Lần trước · {x.wrong}</p>}
      {x.options&&show!==x.id&&<div className="stack">
        {x.options.map((opt,i)=><button key={i} className="option" lang="en" onClick={()=>opt===x.answer?close(x,true):setShow(x.id)}>{opt}</button>)}
      </div>}
      {show!==x.id?<button className="secondary" onClick={()=>setShow(x.id)}>Đã thử lại · Xem đáp án</button>:<>
        <div className="notice"><b>{x.answer}</b><p>{x.why}</p></div>
        <div className="actions"><button className="primary" onClick={()=>close(x)}><Check/>Đã hiểu</button>
          <a className="secondary" href={'#lesson/'+x.unitId+'/'+x.skill}>Làm lại bài</a></div>
      </>}
    </section>)}
    {old.length>0 && <div className="panel pad stack"><h2>Lịch sử lỗi</h2>{old.map(([tag,m])=>
      <details key={tag}><summary>{tagVi(tag)} · {m.n} lần</summary>{m.ex?.map((e,i)=><p key={i}>{e.wrong} → {e.right}</p>)}</details>)}</div>}
  </>;
}

function Cards(){
  const {s,update}=useStudio();
  const [flip,setFlip]=useState(false);
  const player=usePlayer();
  const queue=due(s).sort((a,b)=>a.due-b.due);
  const card=queue[0];
  function grade(n){
    player.stop();
    update(p=>({...p,srs:{cards:{...p.srs.cards,[card.id]:review(card,n)}}}));
    setFlip(false);
  }
  const saved=Object.values(s.srs.cards);
  return <>
    <section className="panel pad stack">
      <div className="row"><h2>{queue.length} thẻ cần ôn</h2><span className="badge">Lặp lại ngắt quãng</span></div>
      {card ? <>
        <p>Hãy nói cụm từ tiếng Anh, rồi lật thẻ để kiểm tra.</p>
        <h2>{card.vi||card.en}</h2>
        {!flip?<button className="primary" onClick={()=>setFlip(true)}>Lật thẻ</button>:<>
          <div className="row"><h2 lang="en">{card.en}</h2><button className="iconBtn" aria-label="Nghe cụm từ" onClick={()=>player.play(card.en)}><Volume2/></button></div>
          {player.error && <p className="alert">{player.error}</p>}<p lang="en">{card.ex}</p><p>{card.exVi}</p>
          <div className="actions">{['Quên · 10 phút','Khó','Nhớ','Dễ'].map((l,i)=><button className={i===2?'primary':'secondary'} key={l} onClick={()=>grade(i+1)}>{l}</button>)}</div>
        </>}
      </>:<p>Chưa có thẻ đến hạn. Lưu cụm từ trong bài hoặc chọn một gợi ý dưới đây.</p>}
    </section>
    <h2>{saved.length?'Đã lưu · '+saved.length:'Gợi ý từ bài nghe'}</h2>
    <div className="panel pad stack">
      {(saved.length?saved:unitFor(s,'listening').phrases).map(p=><div key={p.id}><Phrase phrase={p}/>{!!p.due && <small>Ôn lại {new Date(p.due).toLocaleString('vi-VN')}</small>}</div>)}
      <a className="link" href="#course">Học thêm cụm từ <ArrowRight/></a>
    </div>
  </>;
}
export default function Review(){
  const {args}=useStudio();
  const errors=args[0]==='errors';
  return <div className="content stack">
    <h1>Ôn tập</h1>
    <div className="seg"><a aria-current={!errors?'page':undefined} className="chip" href="#review">Từ vựng</a><a className="chip" href="#review/errors" aria-current={errors?'page':undefined}>Sổ lỗi cá nhân</a></div>
    {errors?<ErrorList/>:<Cards/>}
  </div>;
}
