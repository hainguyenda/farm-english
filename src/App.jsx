import {connected} from './lib/connection.js';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LayoutGrid, LibraryBig, MessagesSquare, Layers, ChartNoAxesColumn, Settings2, ArrowRight, ArrowUpRight, ChevronRight, Goal, BookOpenCheck, ClipboardCheck, AudioLines, CalendarDays, CirclePlay, NotebookPen } from 'lucide-react';
import { load, save, todayKey } from './lib/storage.js';
import { addDays } from './lib/util.js';
import { Studio, useStudio, SKILLS, names, nextTask, unitFor, due } from './studio.js';
import { City, SkillArt } from './components/Artwork.jsx';
import './index.css';

const routes = {
  home: Home,
  course: lazy(() => import('./components/Course.jsx')),
  coach: lazy(() => import('./components/Coach.jsx')),
  review: lazy(() => import('./components/Review.jsx')),
  progress: lazy(() => import('./components/Progress.jsx')),
  settings: lazy(() => import('./components/Settings.jsx')),
  lesson: lazy(() => import('./components/Lesson.jsx')),
  assess: lazy(() => import('./components/Assess.jsx')),
};
const navigation = [
  ['home','Hôm nay',LayoutGrid], ['course','Lộ trình',LibraryBig],
  ['coach','Hội thoại',MessagesSquare], ['review','Ôn tập',Layers], ['progress','Tiến bộ',ChartNoAxesColumn],
];
const path = () => location.hash.slice(1) || 'home';

export default function App() {
  const [s, update] = useState(load);
  const [route, setRoute] = useState(path);
  const [error, setError] = useState(false);
  const [today, setToday] = useState(todayKey);
  const [server, setServer] = useState(null);
  const main = useRef(null);
  const [page, ...args] = route.split('/');
  const Page = Object.hasOwn(routes,page) ? routes[page] : Home;
  useEffect(() => { setError(!save(s)); }, [s]);
  useEffect(() => {
    const change = () => { setRoute(path()); window.scrollTo(0,0); main.current?.focus({preventScroll:true}); };
    const tick = () => setToday(todayKey());
    const timer = setInterval(tick,60000);
    window.addEventListener('hashchange',change);
    window.addEventListener('focus',tick);
    return () => { window.removeEventListener('hashchange',change); window.removeEventListener('focus',tick); clearInterval(timer); };
  }, []);
  useEffect(() => {
    if(connected()){setServer(connected());return;}
    if(location.hostname.endsWith('.vercel.app')){setServer(false);return;}
    const controller=new AbortController();
    let active=true;
    const timer=setTimeout(()=>controller.abort(),8000);
    fetch('/api/status', { cache:'no-store',signal:controller.signal })
      .then(r => r.ok && r.json()).then(x => {if(active)setServer(connected()||(x?.localCoach?'server':false));})
      .catch(() => {if(active)setServer(connected()||false);}).finally(()=>clearTimeout(timer));
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  }, [route]);
  const immersive = ['lesson','assess','coach'].includes(page);
  return <Studio.Provider value={{s,update,args,today,server,setServer}}>
    <a href="#content" className="skip" onClick={e => {e.preventDefault(); main.current.focus();}}>Đến nội dung</a>
    <header className="top"><div className="bar">
      <a className="brand" href="#home"><img src="/icon.svg" width="37" height="37" alt=""/>English Studio</a>
      <nav aria-label="Chính" className={immersive?'immersive':''}>{navigation.map(([to,label,Icon]) =>
        <a key={to} href={'#'+to} aria-current={(to===page || (to==='course' && page==='lesson'))?'page':undefined}>
          <Icon size={19}/>{label}
        </a>)}</nav>
      <a href="#settings" className="iconBtn" aria-label="Cài đặt" aria-current={page==='settings'?'page':undefined}><Settings2 size={21}/></a>
    </div></header>
    <main id="content" tabIndex={-1} ref={main}>
      {error && <p className="alert" role="alert">Không thể đọc hoặc lưu tiến độ trên thiết bị. Bản cũ vẫn được giữ. Hãy kiểm tra dung lượng và sao lưu trong Cài đặt.</p>}
      <Suspense fallback={<p role="status">Đang mở bài…</p>}><Page key={route}/></Suspense>
    </main>
  </Studio.Provider>;
}

function DailyGoal() {
  const {s,today} = useStudio();
  const day = (new Date().getDay()+6)%7;
  const n = (s.days[today] || []).length;
  const ratio = Math.min(n/s.goal,1);
  return <section className="panel goal">
    <div className="row"><h2>Mục tiêu hôm nay</h2><a href="#settings" aria-label="Đổi mục tiêu" className="iconBtn"><Goal size={20}/></a></div>
    <div className="goalBody">
      <div className="ring" style={{'--amount':ratio*360+'deg'}}><strong>{Math.round(ratio*100)}%</strong></div>
      <div><b>{n} / {s.goal} bài</b><p>{ratio===1?'Đã đạt mục tiêu': 'Còn '+(s.goal-n)+' bài hôm nay'}</p></div>
    </div>
    <div className="week">{['T2','T3','T4','T5','T6','T7','CN'].map((d,i)=>{
      const date = addDays(today,i-day);
      const done = !!s.days[date]?.length;
      return <span key={d} className={(i===day?'now ':'')+(done?'studied':'')} aria-label={d+(done?' đã học':'')}>{d}<i>{done?'✓':new Date(date+'T12:00:00').getDate()}</i></span>;
    })}</div>
  </section>;
}

function Home() {
  const {s,server} = useStudio();
  const { skill, unit } = nextTask(s);
  const review = due(s).length;
  const mistakes = s.corrections.filter(x => !x.fixed).length;
  return <>
    <div className="row heading">
      <h1>Học hôm nay</h1>
      <div className="date"><CalendarDays size={17}/>{new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'})}</div>
    </div>
    <div className="heroGrid">
      <section className="hero">
        <City/>
        <div className="intro">
          <span className="badge"><BookOpenCheck size={16}/>{unit.band} · {names[skill]} · {unit.min || 5} phút</span>
          <h2 lang="en">{unit.theme}</h2>
          <p>{unit.objectiveVi.replace('Hôm nay bạn sẽ có thể ','').replace(/^./u,x=>x.toUpperCase())}</p>
          <a className="primary" href={'#lesson/'+unit.id+'/'+skill}>{s.sessions.length?'Học tiếp':'Bắt đầu học'}<ArrowRight size={18}/></a>
        </div>
      </section>
      <DailyGoal/>
    </div>
    <div className="row sectionTitle"><h2>Luyện theo kỹ năng</h2><a className="link" href="#course">Xem lộ trình <ChevronRight size={16}/></a></div>
    <div className="skills">{SKILLS.map((k,i) =>
      <a href={'#course/'+k} key={k} className={'panel skill skill'+i}>
        <SkillArt index={i}/><div><h3>{names[k]}</h3><p>{unitFor(s,k).band} · {['Listening','Speaking','Reading','Writing'][i]}</p></div><ArrowUpRight size={17}/>
      </a>)}</div>
    <div className="extras">
      <a className="coachCard" href="#coach">
        <div className="wave" aria-hidden="true">{[9,23,35,17,53,84,31,68,28,37,85,114,54,80,40,17,39,24,13].map((h,i)=><i key={i} style={{height:h}}/>)}</div>
        <span className="badge"><AudioLines size={16}/> {server?"AI Conversation":"Phòng luyện nói"}</span>
        <h2>Trò chuyện tiếng Anh</h2>
        <p>{server?'Luyện nói với gia sư AI và nhận góp ý.':'Chọn tình huống và cách luyện phù hợp.'}</p>
        <span className="start"><CirclePlay size={19}/> Vào phòng nói</span>
      </a>
      <section className="panel shortcuts">
        <a href="#review"><span className="tile teal"><Layers/></span><div><h3>Từ vựng & ôn tập</h3><p>{review ? review+' thẻ cần ôn':'Học cụm từ trong ngữ cảnh'}</p></div><ChevronRight/></a>
        <a href="#review/errors"><span className="tile orange"><NotebookPen/></span><div><h3>Sổ lỗi cá nhân</h3><p>{mistakes ? mistakes+' câu cần luyện lại':'Xem lại và sửa lỗi'}</p></div><ChevronRight/></a>
        <a href="#assess"><span className="tile purple"><ClipboardCheck/></span><div><h3>Kiểm tra đầu vào</h3><p>Tùy chọn · 4 kỹ năng</p></div><ChevronRight/></a>
      </section>
    </div>
  </>;
}
