import { todayKey } from '../lib/util.js';
import { newCard } from './srs.js';
import { recordTags } from './mistakes.js';
import { findIssues } from './grading.js';

export function savePhrase(s,phrase) {
  if(Object.values(s.srs.cards).some(c=>c.en.toLowerCase()===phrase.en.toLowerCase()))return s;
  return {...s,srs:{cards:{...s.srs.cards,[phrase.id]:newCard(phrase)}}};
}

export function finishLesson(s,unit,skill,results,date=todayKey()) {
  const id=unit.id+'/'+skill;
  const history={id, date, skill, band:unit.band, title:unit.theme,
    questions:results.filter(r=>r.assessed).length,
    correct:results.filter(r=>r.assessed && r.correct).length,
    voice:results.filter(r=>r.seconds>0).length,
    typed:results.filter(r=>r.typed).length,
    assisted:results.some(r=>r.assisted)};
  const count=results.reduce((a,r)=>a+(r.seconds || 0),0);
  const speak={...s.time.speak};
  if(count)speak[date]=(speak[date]||0)+count;
  return {...s, time:{...s.time,speak}, sessions:[...s.sessions,history],
    days:{...s.days,[date]:[...new Set([...(s.days[date]||[]),id])]}};
}

// Save prompts and the correct examples, never microphone transcripts or user drafts.
export function recordProblem(s,entry) {
  const old=s.corrections.find(x=>x.id===entry.id);
  const next={...entry,fixed:false,count:(old?.count||0)+1,date:todayKey()};
  const mistakes=recordTags(s.mistakes,{tags:[entry.tag],correct:false,date:next.date,example:{wrong:entry.question,right:entry.answer,date:next.date}});
  return {...s,mistakes,corrections:[next,...s.corrections.filter(x=>x.id!==entry.id)]};
}

export function writingReview(text) {
  const found=findIssues(text);
  const issues=found.filter(x=>x.tag!=='third-person-s'||!found.some(y=>y.tag==='past-simple'&&x.said===y.said));
  const checks=[
    [/\bdiscuss about\b/i,'discuss','Sau discuss dùng trực tiếp tân ngữ.'],
    [/\blook forward to hear\b/i,'look forward to hearing','To là giới từ trong look forward to, nên theo sau là danh từ hoặc động từ thêm -ing.'],
    [/\bdepend of\b/i,'depend on','Depend kết hợp với giới từ on.'],
    [/\bmore better\b/i,'better','Better đã là dạng so sánh hơn của good.'],
    [/\bwould like (go|order|have|buy|change|visit|book|know)\b/i,'would like to $1','Sau would like, dùng to và động từ nguyên mẫu.'],
  ];
  for(const [pattern,right,why] of checks) {
    const hit=text.match(pattern);
    if(hit)issues.push({tag:'collocation',corrected:text.replace(pattern,right),said:hit[0],right:hit[0].replace(pattern,right),why});
  }
  return {issues,rewrite:issues.reduce((out,x)=>out.replace(x.said,x.right),text)};
}

// A fluent rewrite can still change the facts. Preserve explicit temporal
// references and numbers, and reject rewrites that leave a known error in place.
export function checkedFeedback(original, ai){
  if(!ai||typeof ai.natural!=='string'||typeof ai.tip!=='string')throw new Error('Chưa đọc được góp ý. Hãy thử lại.');
  const anchors=s=>(s.toLowerCase().match(/\b(?:\d+(?:[.:]\d+)?|yesterday|today|tomorrow|tonight|(?:last|next) (?:night|week|month|year)|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g)||[]).sort().join('|');
  const local=writingReview(original);
  const remaining=writingReview(ai.natural).issues;
  const conflict=local.issues.some(i=>remaining.some(j=>j.tag===i.tag))
    || anchors(original)!==anchors(ai.natural)
    || (!original.includes('?')&&ai.natural.includes('?')&&!/^(can|could|do|does|would|will|how|when|who|why|where|what|are|is)\b/i.test(original));
  if(!conflict)return ai;
  return {
    tip:'Bản AI có thể đổi ý hoặc còn lỗi. '+(local.issues.length?'Dùng gợi ý theo quy tắc bên dưới.':'Giữ nguyên câu của bạn để đối chiếu.'),
    natural:local.rewrite,source:'rules'
  };
}
