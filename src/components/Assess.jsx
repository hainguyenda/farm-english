import {processor} from '../lib/connection.js';
import {useState} from 'react';
import {SKILLS,names,useStudio} from '../studio.js';
import {usePlayer,Listen,VoiceInput} from './Audio.jsx';
import {Choice} from './Lesson.jsx';
import {writingReview} from '../engine/study.js';

const tasks={
  listening:[
    ['Two coffees and a tea, please.','How many drinks?',['One','Two','Three'],2,'Hai cà phê cộng một trà là ba đồ uống.'],
    ['The seven fifteen train has been cancelled. Please take the seven fifty from platform three.','When is the next train?',['7:50','7:15','3:15'],0,'Chuyến 7:15 đã hủy. Phân biệt fifteen và fifty.'],
    ['I could sign on Friday, provided legal clears the last clause. Otherwise, we’re looking at next week.','What could delay the signature?',['A holiday','A pending review','A missing price'],1,'Provided diễn tả điều kiện cần có để ký vào thứ Sáu.'],
  ],
  reading:[
    ['Open Monday to Saturday. Closed on Sunday.','When can you visit?',['Saturday','Sunday'],0,'Cửa hàng mở đến hết thứ Bảy.'],
    ['Bring your own cup and we’ll take 20p off your drink.','What does “take 20p off” mean?',['Add a fee','Give a discount','Return a cup'],1,'Take an amount off nghĩa là giảm số tiền phải trả.'],
    ['While the proposal is sound, I would hesitate to roll it out before we have heard from the night shift.','What is implied?',['Launch immediately','Reject it','Consult more staff first'],2,'Người viết ủng hộ ý tưởng nhưng muốn hỏi thêm nhân viên ca đêm.'],
  ],
  speaking:[
    ['Introduce yourself by name.','Nêu tên theo cách tự nhiên.',/\b(i am|i['’]?m|my name is|my name['’]s|call me|this is)\s+[a-z]/i],
    ['What did you do yesterday?','Kể một việc đã qua, dùng thì quá khứ.',/\b(I|we)\b.+\b(went|played|worked|watched|did|had|saw|ate|was|were|read|studied|met|took|visited|cooked|[a-z]{3,}ed)\b/i],
    ['Would you rather live in a city or in the countryside? Why?','Nêu lựa chọn và lý do.',/\b(city|town|countryside|country|rural|urban|village|both)\b.*\b(because|since|as|so|for one thing)\b.+\w/i],
  ],
  writing:[
    ['Tell a friend where you live.','Dùng một câu nêu nơi ở.',/\b(i live in|i am based in|my home is in|i['’]m in|i live near)\s+\S/i],
    ['Invite a colleague to lunch. Suggest a day.','Lời mời có thời gian cụ thể.',/^(?=[\s\S]*\b(lunch|eat)\b)(?=[\s\S]*\b(today|tomorrow|[a-z]+day|weekend)\b)[\s\S]*(join|let['’]s|would|want|can we|how about|shall)/i],
    ['Email your manager to ask for a later meeting and explain why.','Đề nghị lịch sự, kèm lý do dời lịch.',/^(?=[\s\S]*\b(could|would|please|possible)\b)(?=[\s\S]*\b(later|move|delay|reschedule|postpone|push)\b)[\s\S]*(because|due to|since|conflict|appointment|unable|have to|can['’]t)/i],
  ],
};
function Item({skill,task,finish}){
  const player=usePlayer();
  const [heard,setHeard]=useState(false);
  const [result,set]=useState(null);
  const [draft,write]=useState('');
  const [text,q,options,answer,why]=task;
  const free=['speaking','writing'].includes(skill);
  function check(value){
    const problem=writingReview(value).issues[0];
    set({ok:options.test(value)&&!problem,value,problem});
  }
  return <section className="panel pad stack">
    {skill==='reading'&&<p lang="en" className="passage">{text}</p>}
    {skill==='listening'&&<Listen player={player} label="Nghe câu hỏi" text={text} onHeard={()=>setHeard(true)}/>}
    {!free?<Choice question={{q,options,answer,why}} locked={!heard&&skill==='listening'} onResult={ok=>set({ok})}/>:<>
      <h2 lang="en">{text}</h2><p>{q}</p>
      {!result && (skill==='speaking'?<VoiceInput onlyVoice player={player} label="Nộp câu trả lời" onSend={check}/>:<>
        <textarea lang="en" value={draft} maxLength={700} aria-label="Bài viết" onChange={e=>write(e.target.value)}/>
        <button className="primary" disabled={!draft.trim()} onClick={()=>check(draft)}>Nộp câu trả lời</button>
      </>)}
      {result&&<div className="notice" role="status"><p lang="en">{result.value}</p>
        {result.ok?'Nhận ra cấu trúc cần luyện.':result.problem?.why||'Chưa nhận ra mẫu diễn đạt mục tiêu. Cách nói khác vẫn có thể đúng.'}</div>}
    </>}
    {result&&<button className="primary" onClick={()=>finish(result.ok)}>Tiếp tục</button>}
  </section>;
}
export default function Assess(){
  const {s,update,today,server}=useStudio();
  const [step,set]=useState(-1);
  const [scores,mark]=useState({});
  const skill=SKILLS[Math.floor(step/3)];
  const submit=ok=>{
    mark({...scores,[skill]:[...(scores[skill]||[]),ok]});
    set(step+1);
  };
  const result={};
  for(const k of SKILLS){
    const responses=scores[k]||[];
    if(responses.length===3){
      const score=responses.filter(Boolean).length;
      result[k]={score,band:['A0','A1','A2','B1'][score],date:today};
    }
  }
  const apply=()=>{
    const track={...s.track};
    for(const k in result)track[k]=result[k].band;
    update({...s,track,assessment:{...s.assessment,...result},tests:[...s.tests,{date:today,label:'Đầu vào · '+Object.keys(result).map(k=>names[k]+' '+track[k]).join(', '),result}]});
    location.hash='course';
  };
  return <div className="content stack">
    <div className="row"><h1>Kiểm tra đầu vào</h1><a className="link" href="#home">Bỏ qua</a></div>
    <p>3 câu mỗi kỹ năng · Gợi ý điểm bắt đầu A0–B1. Phần nói và viết chỉ dò một số cấu trúc trong câu, có thể bỏ sót cách diễn đạt khác. Không chấm phát âm hay cấp chứng chỉ.</p>
    {step<0?<section className="panel pad stack">
      <h2>Chọn điểm xuất phát</h2>
      <p>Có thể bỏ qua từng kỹ năng để giữ nguyên lộ trình. Chỉ áp dụng thay đổi khi bạn đồng ý ở cuối bài. Bạn có thể tự chọn bậc cao hơn trong Lộ trình.</p>
      <p>Phần nói cần micro. {server?'Âm thanh được nhận dạng trên '+processor(server)+'.':'Trình duyệt có thể gửi âm thanh tới dịch vụ nhận dạng.'} Ứng dụng không lưu ghi âm.</p>
      <button className="primary" onClick={()=>set(0)}>Bắt đầu đánh giá</button>
    </section>:skill?<>
      <div className="row"><b>{names[skill]} · Câu {step%3+1}/3</b><button className="link" onClick={()=>set(step+3-step%3)}>Bỏ qua phần {names[skill]}</button></div>
      <progress value={step} max={12} aria-label="Tiến trình đánh giá"/>
      <Item key={step} skill={skill} task={tasks[skill][step%3]} finish={submit}/>
    </>:<section className="panel pad stack">
      <h2>Lộ trình đề xuất</h2>
      {SKILLS.map(k=><div className="row" key={k}><b>{names[k]}</b><span>{result[k]?result[k].score+'/3 · Thử '+result[k].band:'Giữ nguyên '+s.track[k]}</span></div>)}
      <p>Đây là khảo sát nhanh bằng một số câu mẫu. Nếu thấy quá dễ hoặc quá khó, hãy đổi bậc trong Lộ trình.</p>
      {!!Object.keys(result).length&&<button className="primary" onClick={apply}>Áp dụng đề xuất</button>}
      <a className="secondary" href="#course">Giữ lộ trình hiện tại</a>
    </section>}
  </div>;
}
