import {expect,it} from 'vitest';
import {course} from '../src/content/course.js';
import {LEVELS,defaultState} from '../src/lib/storage.js';
import {finishLesson,writingReview,checkedFeedback,savePhrase,recordProblem} from '../src/engine/study.js';
import {nextTask,forBand} from '../src/studio.js';

it('publishes real tasks in each band, with all answers and explanations',()=>{
  expect(LEVELS.map(k=>forBand(k).length)).toEqual([3,7,9,3,3,2,2]);
  expect(new Set(course.map(x=>x.id)).size).toBe(course.length);
  for(const u of course){
    for(const key of ['theme','objectiveVi','passage','audio','shadow'])expect(u[key]?.trim(),u.id+' '+key).toBeTruthy();
    for(const key of ['listening','reading','speaking','phrases'])expect(u[key].length).toBeGreaterThan(0);
    for(const key of ['prompt','criteria','sample'])expect(u.writing[key]).toBeTruthy();
    for(const turn of u.speaking)expect(turn.prompt&&turn.sample).toBeTruthy();
    for(const q of [...u.listening,...u.reading,u.grammar]){
      expect(q.options.every(Boolean)).toBe(true);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options[q.answer]&&q.q&&q.why).toBeTruthy();
    }
  }
});
it('repetition does not increase daily credit, placement or voice statistics',()=>{
  const s=defaultState(),u=course[0];
  const result=[{typed:true,correct:true,text:'a private answer'}];
  const twice=finishLesson(finishLesson(s,u,'speaking',result),u,'speaking',result);
  expect(twice.sessions).toHaveLength(2);
  expect(twice.sessions[0].voice).toBe(0);
  expect(twice.sessions[0].correct).toBe(0);
  expect(JSON.stringify(twice)).not.toContain('private answer');
  expect(Object.values(twice.days)[0]).toHaveLength(1);
  expect(twice.track).toEqual(s.track);
  expect(nextTask(twice).skill).not.toBe('speaking');
});
it('prioritises missed skills and deduplicates cards',()=>{
  const state=defaultState();
  const s=recordProblem(state,{id:'a',tag:'article',skill:'writing',question:'one?',answer:'a book'});
  expect(nextTask(s).skill).toBe('writing');
  const phrase=course[0].phrases[0];
  expect(Object.keys(savePhrase(savePhrase(s,phrase),phrase).srs.cards)).toHaveLength(1);
});
it('explains and corrects collocations while preserving the rest of a sentence',()=>{
  const result=writingReview('I look forward to hear from you.');
  expect(result.issues[0].why).toContain('giới từ');
  expect(result.rewrite).toBe('I look forward to hearing from you.');
});
it('does not replace a past experience with a new present-tense story',()=>{
  const review=checkedFeedback('I go to London yesterday.',{tip:'bad advice',natural:"I'm in London now. What would you like to talk about?"});
  expect(review.natural).toBe('I went to London yesterday.');
  expect(review.tip).not.toContain('bad advice');
  expect(writingReview('She go yesterday.').rewrite).toBe('She went yesterday.');
});
it('protects dates and figures but keeps a compatible model correction',()=>{
  expect(checkedFeedback('I need 4 tickets.',{tip:'wrong',natural:'I need 5 tickets.'}).source).toBe('rules');
  const ok={tip:'Giữ nguyên thời gian.',natural:'I went there yesterday.'};
  expect(checkedFeedback('I go there yesterday.',ok)).toEqual(ok);
});
