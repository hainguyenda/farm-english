import {endpoint,connected,inBrowser} from './connection.js';
// Providers never receive learner profile data, local storage or credentials.
export async function request(path, data, signal, timeout=45000) {
  const audio = data instanceof Blob;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort',cancel);
  const slowCPU=connected()==='browser'||connected()==='paired';
  const timer = setTimeout(cancel,slowCPU?Math.max(timeout,180000):timeout);
  try {
    if(connected()==='browser')return await inBrowser(path,data,controller.signal);
    const r = await endpoint(path,{method:'POST',signal:controller.signal, cache:'no-store',
      headers:{'Content-Type':audio ? data.type : 'application/json'},body:audio ? data : JSON.stringify(data)});
    if (!r.ok) throw new Error(({401:'Đã hết phiên ghép nối. Hãy kết thúc buổi và kết nối lại.',429:'Máy chủ đang bận. Thử lại sau vài giây.',422:'Chưa nghe rõ. Hãy nói lại gần micro hơn.',413:'Câu quá dài. Hãy thử câu ngắn hơn.'})[r.status] || 'Chưa kết nối được với gia sư. Hãy thử lại.');
    return path==='tts' ? await r.blob() : await r.json();
  } catch (e) {
    if (signal?.aborted) throw e;
    if (controller.signal.aborted) throw new Error('Phản hồi lâu hơn dự kiến. Vui lòng thử lại.');
    if (e instanceof TypeError || e instanceof SyntaxError) throw new Error('Kết nối bị gián đoạn. Kiểm tra mạng và thử lại.');
    throw e;
  } finally { clearTimeout(timer); signal?.removeEventListener('abort',cancel); }
}

const options = { expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}] };
export async function hasLocalModel(){
  try {return await globalThis.LanguageModel?.availability(options)==='available';} catch {return false;}
}
export async function onDevice(system, input, signal) {
  const model = await globalThis.LanguageModel.create({...options,signal,initialPrompts:[{role:'system',content:system}]});
  try { return await model.prompt(input,{signal}); } finally { model.destroy(); }
}
