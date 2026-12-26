import {useStudio,SKILLS,names} from '../studio.js';
import {addDays} from '../lib/util.js';
import {conversationTotals} from '../engine/analytics.js';
import {buildDailyReport} from '../engine/report.js';

export default function Progress(){
  const {s,today}=useStudio();
  const from=addDays(today,-6);
  const chat=conversationTotals(s.conversations,from,today);
  const days=Object.keys(s.days).filter(d=>d>=from&&d<=today);
  const report=buildDailyReport(s,today);
  return <div className="content stack">
    <div className="row"><h1>Tiến bộ</h1><a href="#assess" className="link">Đánh giá lại</a></div>
    <section className="panel pad stack">
      <h2>7 ngày qua</h2>
      <div className="chart">{Array.from({length:7},(_,i)=>{
        const d=addDays(from,i),n=s.days[d]?.length || 0;
        return <div key={d}><b>{n}</b><span style={{height:Math.min(n*18,90)+3,background:n?'var(--primary)':'var(--line)'}}/><small>{d.slice(8)}/{d.slice(5,7)}</small></div>;
      })}</div>
      <p>{days.length} ngày có bài hoàn tất · Phòng nói có {chat.voice} lượt micro, {chat.typed} lượt nhập tay.</p>
    </section>
    <h2>Bốn kỹ năng</h2>
    <div className="grid2">{SKILLS.map(k=>{
      const list=s.sessions.filter(x=>x.skill===k);
      const questions=list.filter(x=>!x.assisted);
      const count=questions.reduce((a,x)=>a+x.questions,0);
      const ok=questions.reduce((a,x)=>a+x.correct,0);
      const old=s.attempts.filter(x=>x.skill===k);
      const voice=list.reduce((a,x)=>a+x.voice,0);
      return <section className="panel pad stack" key={k}>
        <div className="row"><h3>{names[k]}</h3><a href={'#course/'+k} className="link">Lộ trình {s.track[k]}</a></div>
        <p>{list.length} lượt hoàn thành · {new Set(list.map(x=>x.id)).size} chủ đề</p>
        <p>{k==='speaking'?voice+' lượt luyện bằng micro':k==='writing'?list.length+' bài viết đã xem góp ý':count?ok+'/'+count+' câu đúng không trợ giúp':'Chưa có câu làm độc lập'}</p>
        {old.length>0 && <small>Đã nhập {old.length} lượt làm bài trước đây</small>}
        <small>{s.assessment[k]?.band?'Đầu vào ước tính · '+s.assessment[k].band:'Chưa có đánh giá mới'}</small>
      </section>;
    })}</div>
    <div className="notice">Bậc học là gợi ý theo từng kỹ năng. Số lần luyện, gõ văn bản và độ khớp lời thoại không xác nhận năng lực phát âm hay cấp chứng chỉ CEFR.</div>
    <section className="panel pad stack">
      <h2>Lịch sử học</h2>
      {!s.sessions.length && <p>Hoàn thành bài đầu tiên để xem lịch sử tại đây.</p>}
      {s.sessions.slice(-15).reverse().map((x,i)=><p key={i}>{x.date} · {names[x.skill]} · {x.title}</p>)}
      {s.attempts.length>0&&<details><summary>Lượt luyện từ bản cũ ({s.attempts.length})</summary>
        {s.attempts.slice(-50).reverse().map((a,i)=><p key={i}>{a.date} · {names[a.skill]||a.skill||'Bài tập'}{a.unitId?' · '+a.unitId:''}{typeof a.correct==='boolean'?(a.correct?' · Đúng':' · Cần ôn'):''}</p>)}
        {s.attempts.length>50&&<small>Hiển thị 50 lượt gần nhất. Bản sao lưu giữ đủ lịch sử.</small>}
      </details>}
      <details><summary>Đánh giá và báo cáo đã lưu ({s.tests.length+Object.keys(s.reports).length})</summary>
        {s.tests.slice().reverse().map((x,i)=><p key={i}>{x.date} · {x.label||x.themeVi||x.band||'Kiểm tra'}</p>)}
        {Object.entries(s.reports).map(([d,r])=><p key={d}>{d} · {r.learned?.join(' ')||'Báo cáo cũ'}</p>)}
        {!report.empty && <p>Hôm nay · {report.good.join(' ')}</p>}
      </details>
      <a className="link" href="#settings">Sao lưu và khôi phục</a>
    </section>
  </div>;
}
