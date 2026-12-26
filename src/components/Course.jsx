import {useState} from 'react';
import {ArrowRight, CheckCircle2, ClipboardCheck} from 'lucide-react';
import {LEVELS} from '../lib/storage.js';
import {useStudio,SKILLS,names,forBand,taskId} from '../studio.js';

export default function Course(){
  const {s,args,update}=useStudio();
  const skill=SKILLS.includes(args[0])?args[0]:'listening';
  const [level,pick]=useState(LEVELS.includes(args[1])?args[1]:s.track[skill]);
  const units=forBand(level);
  return <div className="content wide stack">
    <div className="row"><h1>Lộ trình học</h1><a href="#assess" className="link"><ClipboardCheck/>Đầu vào</a></div>
    <p>Chọn bậc riêng cho từng kỹ năng. Số bên cạnh mỗi bậc là số chủ đề có thể học.</p>
    <div className="seg">{SKILLS.map(k=><a href={'#course/'+k} aria-current={k===skill?'page':undefined} key={k} className="chip">{names[k]} · {s.track[k]}</a>)}</div>
    <div className="seg">{LEVELS.map(b=><button key={b} onClick={()=>pick(b)} aria-pressed={level===b}>{b} · {forBand(b).length}</button>)}</div>
    <div className="notice stack">
      <div><b>{level==='A0'?'A0 · Làm quen trước A1':level+' · '+names[skill]}</b> · {units.length} chủ đề {['C1','C2'].includes(level)?'mẫu chuyên sâu':'thực hành'}</div>
      <span>{({A0:'Tập nghe từ khóa, chào hỏi và viết câu đầu tiên.',A1:'Giao tiếp trong các tình huống quen thuộc.',A2:'Nối ý và xử lý giao dịch thường ngày.',B1:'Kể trải nghiệm và đề xuất giải pháp.',B2:'Đưa ra lý do và cân nhắc các mặt của vấn đề.',C1:'Diễn đạt có sắc thái và đánh giá lập luận.',C2:'Phân tích hàm ý, tổng hợp và chuyển đổi văn phong.'})[level]} Đây là hướng luyện tập, không phải chứng chỉ CEFR.</span>
      {level!==s.track[skill] && <button className="secondary" onClick={()=>update({...s,track:{...s.track,[skill]:level}})}>Dùng {level} cho kỹ năng {names[skill]}</button>}
    </div>
    <div className="grid2">{units.map((u,i)=>{
      const done=s.sessions.some(x=>x.id===taskId(u,skill));
      return <a className="panel pad stack selectable" key={u.id} href={'#lesson/'+u.id+'/'+skill}>
        <div className="row eyebrow"><span>{names[skill]} {i+1} · {u.min} phút</span>{done?<CheckCircle2 aria-label="Đã luyện"/>:<ArrowRight/>}</div>
        <h2 lang="en">{u.theme}</h2><p>{u.objectiveVi}</p>
      </a>;
    })}</div>
  </div>;
}
