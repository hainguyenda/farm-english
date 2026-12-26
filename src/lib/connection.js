// No persistent identifiers or credentials. Only connect to loopback on explicit action.
const host='http://127.0.0.1:8765/api/';
let session='', engine=null;
export const connected=()=>engine?'browser':session?'paired':null;
export function providerName(mode){
  return mode==='paired'?'Qwen3 4B · Máy đã ghép nối':mode==='browser'?'Qwen2.5 1.5B · Trong trình duyệt':'Qwen3 4B · Máy chủ riêng';
}
export const processor=mode=>mode==='paired'?'máy đã ghép nối':mode==='browser'?'trình duyệt này':'máy chủ riêng';
export function endpoint(path,options){
  const local=!!session;
  return fetch((local?host:'/api/')+path,{...options,...(local?{
    mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    headers:{...options.headers,Authorization:'Bearer '+session},
  }:{})});
}
export async function pair(code,signal){
  if(connected())throw new Error('Hãy ngắt kết nối hiện tại.');
  let reply;
  try{
    reply=await fetch(host+'pair',{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',
      referrerPolicy:'no-referrer',redirect:'error',headers:{'X-Studio-Code':code},signal});
  }catch{throw new Error('Chưa kết nối được. Mở gia sư trên cùng máy và cho phép trang truy cập mạng cục bộ.');}
  if(!reply.ok)throw new Error(reply.status===410?'Mã hết hạn hoặc đã dùng. Mở lại gia sư để nhận mã mới.':'Kiểm tra mã và địa chỉ web đã chọn trên máy.');
  const data=await reply.json();
  if(typeof data.session!=='string'||data.session.length!==43)throw new Error('Phản hồi ghép nối không hợp lệ.');
  if(signal.aborted)return;
  session=data.session;
}
export async function install(progress,signal){
  if(connected())throw new Error('Hãy ngắt kết nối hiện tại.');
  progress('Đang kiểm tra bộ nhớ và tải phần đầu của Qwen…');
  const {loadEngine}=await import('./browserEngine.js');
  const next=await loadEngine(progress,signal);
  if(signal.aborted){next.close();return;}
  engine=next;
}
export async function disconnect(){
  const task=session?endpoint('disconnect',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(3000)}):null;
  session='';
  engine?.close();
  engine=null;
  if(task)await task.catch(()=>{});
}
export function inBrowser(path,data,signal){
  return engine?.run(path,data,signal);
}
export function connectable(){
  return !!(globalThis.crossOriginIsolated && globalThis.WebAssembly && navigator.storage?.getDirectory && globalThis.caches &&
    (Reflect.get(navigator,'deviceMemory')||8)>=8 && navigator.hardwareConcurrency>=2);
}
export function clearContext(){engine?.clear();}
export async function removeModels(){
  await caches.delete('es-models-1');
  await caches.delete('es-asr-1');
  const root=await navigator.storage.getDirectory();
  const dir=await root.getDirectoryHandle('piper',{create:true});
  for(const ext of ['', '.json'])await dir.removeEntry('en_US-ljspeech-medium.onnx'+ext).catch(e=>{if(e.name!=='NotFoundError')throw e;});
}
