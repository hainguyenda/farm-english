import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCENES, guided, scriptedLine, TURNS } from '../src/content/conversations.js';
import { conversationPrompt, readReply, askCoach, tutor } from '../src/lib/conversation.js';
import { hasLocalModel, request } from '../src/lib/ai.js';
import { recordConversation, conversationTotals } from '../src/engine/analytics.js';
import { defaultState, migrate } from '../src/lib/storage.js';
import { capture } from '../src/lib/voice.js';
afterEach(() => vi.unstubAllGlobals());

const pair={question:SCENES[0].lines[0][0],answer:"I'd like a coffee."};
const input={sceneId:'cafe',level:'A1',pairs:[pair]};
const line={reply:'What size?'};
const mockFetch=(data,status=200)=>{
  const call=vi.fn(async()=>Response.json(data,{status}));
  vi.stubGlobal('fetch',call);
  return call;
};
describe('Speaking coach',()=>{
  it('retains every guided line including translation and hint',()=>{
    expect(guided).toHaveLength(4);
    expect(SCENES).toHaveLength(8);
    for(const scene of guided){
      expect(scene.lines).toHaveLength(TURNS+1);
      for(let i=0;i<=TURNS;i++){
        const {reply,vi,hint}=scriptedLine(scene,i);
        expect(reply && vi).toBeTruthy();
        expect(!!hint).toBe(i<TURNS);
      }
    }
  });
  it('keeps chronological turns beyond five separate from instructions with bounded context',()=>{
    const pairs=Array.from({length:25},(_,i)=>({...pair,answer:'Coffee '+i}));
    const prompt=conversationPrompt({...input,pairs});
    expect(prompt.data.pairs).toEqual(pairs.slice(-16));
    expect(prompt.system).toContain('A1');
    expect(prompt.system).not.toContain('Coffee 24');
  });
  it('rejects unknown scenes, malformed history, excessive text or empty output',()=>{
    for(const bad of [{level:'XX'},{sceneId:'unknown'},{pairs:[]},{pairs:[null]},
      {pairs:[{...pair,answer:'   '}]},{pairs:[{...pair,answer:'x'.repeat(501)}]}]){
      expect(()=>conversationPrompt({...input,...bad})).toThrow();
    }
    expect(()=>readReply({reply:{}})).toThrow();
    expect(()=>readReply({reply:' '})).toThrow();
  });
  it('only sends the selected conversation payload to the same origin',async()=>{
    const send=mockFetch(line);
    expect(await askCoach({...input,pairs:[{...pair,review:{private:true}}]},'server')).toEqual(line.reply);
    const [url,options]=send.mock.calls[0];
    expect(url).toBe('/api/conversation');
    expect(JSON.parse(options.body)).toEqual(input);
    expect(options.headers.Authorization).toBeUndefined();
    expect(options.cache).toBe('no-store');
  });
  it.each(['gemini','openai'])('never forwards a legacy %s credential or model',async provider=>{
    const send=mockFetch({...line,key:'private'});
    expect(await askCoach({...input,key:'private',provider,model:'ignored'},'server')).toBe(line.reply);
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual(input);
    expect(send.mock.calls[0][0]).toBe('/api/conversation');
  });
  it('keeps built-in AI local and releases the model',async()=>{
    const send=mockFetch({});
    const destroy=vi.fn();
    vi.stubGlobal('LanguageModel',{availability:async()=>'available',create:async()=>({destroy,prompt:async()=>line.reply})});
    expect(await hasLocalModel()).toBe(true);
    expect(await askCoach(input,'device',new AbortController().signal)).toBe(line.reply);
    expect(send).not.toHaveBeenCalled();
    expect(destroy).toHaveBeenCalledOnce();
  });
  it('does not download on-device models',async()=>{
    const create=vi.fn();
    vi.stubGlobal('LanguageModel',{availability:async()=>'downloadable',create});
    expect(await hasLocalModel()).toBe(false);expect(create).not.toHaveBeenCalled();
  });
  it('persists only aggregates and counts mic time separately',()=>{
    const state=defaultState();delete state.conversations;
    const before=migrate(state);
    const voice=recordConversation(before,3.5,'2026-01-01');
    const typed=recordConversation(voice,0,'2026-01-02');
    expect(conversationTotals(typed.conversations,'2026-01-01','2026-01-02')).toEqual({voice:1,typed:1});
    expect(conversationTotals(typed.conversations,'2026-01-02','2026-01-02')).toEqual({voice:0,typed:1});
    expect(typed.time.speak).toEqual({'2026-01-01':3.5});
    expect(typed.attempts).toEqual([]);
    expect(typed.profile).toEqual(before.profile);
    expect(before.time.speak).toEqual({});
  });
  it('never sends guided or invalid input to the AI',async()=>{
    const send=mockFetch(line);
    await expect(askCoach(input,'script')).rejects.toThrow();
    await expect(askCoach({...input,pairs:[]},'server')).rejects.toThrow();
    expect(send).not.toHaveBeenCalled();
  });
  it.each([[429,'bận'],[503,'kết nối'],[403,'kết nối'],[422,'nghe rõ'],[413,'dài']])('maps %i to a useful message without disclosing provider details',async(status,message)=>{
    mockFetch({error:'provider secret'},status);
    await expect(askCoach(input,'server')).rejects.toThrow(message);
  });
  it('fails safely on unusable output',async()=>{
    mockFetch({});
    await expect(askCoach(input,'server')).rejects.toThrow('trả lời');
  });
  it('gives feedback only on the requested turn',async()=>{
    const send=mockFetch({tip:'Good',natural:'A coffee, please.'});
    await tutor('server','feedback','A1',{...pair,seconds:20,private:'x'});
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({task:'feedback',level:'A1',question:pair.question,text:pair.answer});
  });
  it('aborts a stalled request',async()=>{
    vi.stubGlobal('fetch',(_,o)=>new Promise((resolve,reject)=>o.signal.addEventListener('abort',()=>reject(new Error('cancel')))));
    await expect(request('conversation',input,null,5)).rejects.toThrow('lâu hơn');
  });
  it('immediately releases a late microphone grant after leaving',async()=>{
    const stop=vi.fn();
    vi.stubGlobal('navigator',{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop}]})}});
    const c=new AbortController();
    const x=capture(true,'en-US',c.signal);
    c.abort();
    await expect(x).rejects.toThrow();
    expect(stop).toHaveBeenCalledOnce();
  });
});
