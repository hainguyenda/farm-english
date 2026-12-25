import {describe, it, expect, vi, afterEach} from 'vitest';
import {KEY,PREVIOUS,defaultState,load,migrate,parseImport,save,serialize,restore} from '../src/lib/storage.js';
const previous = {version:2, profile:{english:{band:'A2'}}, plots:[], gold:37, inventory:['x'], farm:{exp:300},
  settings:{rate:0.75,accent:'en-GB'}, ai:{key:'test-dummy',level:'B1'}, attempts:[{date:'2026-02-03',score:0.6}],
  mistakes:{article:{n:3,ex:[]}}, conversations:{'2026-02-03':{voice:3,typed:2}}, tests:[{date:'2026-01-31'}],
  srs:{cards:{tea:{id:'tea',en:'tea',vi:'trà',S:2,due:4234}}}, vocab:[{w:'Tea'}, {w:'water',vi:'nước'}]};
function mockStorage() {
  const map = new Map([[PREVIOUS,JSON.stringify(previous)]]);
  vi.stubGlobal('localStorage',{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)});
  return map;
}
afterEach(()=>vi.unstubAllGlobals());
describe('Studio migration',()=>{
  it('keeps original and scheduling history and removes all game data',()=>{
    const map=mockStorage();
    const s=load();
    expect(s.track.listening).toBe('A2');
    expect(s.settings.rate).toBe(0.75);
    expect(s.srs.cards.tea.due).toBe(4234);
    expect(Object.keys(s.srs.cards)).toHaveLength(2);
    for(const k of ['attempts','tests','conversations','mistakes'])expect(s[k]).toEqual(previous[k]);
    expect(save(s)).toBe(true);
    expect(load()).toEqual(s);
    expect(map.get(PREVIOUS)).toBe(JSON.stringify(previous));
    expect(map.get(KEY)).not.toMatch(/test-dummy|inventory|plots|gold|farm/);
  });
  it('round trips and leaves a restore point',()=>{
    const map=mockStorage();
    const imported=parseImport(JSON.stringify(previous));save(defaultState());restore(imported);
    expect(load()).toEqual(imported);
    expect(parseImport(map.get(KEY+'-before-import')).attempts).toHaveLength(0);
    expect(serialize(migrate(previous))).not.toContain('test-dummy');
  });
  it('refuses invalid or future saves and never overwrites an unreadable save',()=>{
    for(const data of [{}, {...previous,version:4},{...previous,vocab:[null]}, {...previous,days:{a:4}}, {...previous,mistakes:{article:null}}, {...previous,reports:{a:{learned:23}}}, {...previous,corrections:[{options:{}}]}])
      expect(()=>parseImport(JSON.stringify(data))).toThrow();
    const map=mockStorage();map.set(KEY,'bad');expect(save(load())).toBe(false);expect(map.get(KEY)).toBe('bad');
  });
});
