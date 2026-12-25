import { createContext, useContext } from 'react';
import { CORE_SKILLS, SKILL_VI } from './engine/cefr.js';
import { todayKey } from './lib/util.js';
import { course } from './content/course.js';
import { isDue } from './engine/srs.js';

export const Studio = createContext(null);
export const useStudio = () => useContext(Studio);
export const SKILLS = CORE_SKILLS;
export const names = SKILL_VI;
export const catalog = course;
export const forBand = band => catalog.filter(u => u.band === band);
export const due = s => Object.values(s.srs.cards).filter(c => c.state === 'new' || isDue(c));
export const taskId = (u,k) => u.id + '/' + k;
export const unitFor = (s,k) => {
  const list = forBand(s.track[k]);
  const slots = list.length ? list : forBand('A1');
  const count = u => s.sessions.filter(x => x.id === taskId(u,k)).length;
  const offset = s.learn.unitProgress[s.track[k]] || 0;
  const rotated = [...slots.slice(offset%slots.length), ...slots.slice(0,offset%slots.length)];
  return rotated.sort((a,b) => count(a) - count(b))[0];
};
export function nextTask(s) {
  const done = s.days[todayKey()] || [];
  const recent = s.sessions.slice(-8);
  function priority(k) {
    const n = recent.filter(a => a.skill === k).length;
    const misses = s.corrections.filter(a => a.skill === k && !a.fixed).length;
    return (done.some(t => t.endsWith('/'+k)) ? 100 : 0) + n*2 - Math.min(2,misses);
  }
  const skill = [...SKILLS].sort((a,b) => priority(a)-priority(b))[0];
  return { skill, unit: unitFor(s,skill) };
}
