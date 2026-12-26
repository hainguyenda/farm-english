import {useState,useEffect,useRef} from 'react';
import {useStudio} from '../studio.js';
import {connectable,disconnect,pair,install,connected,providerName,removeModels} from '../lib/connection.js';

export default function Connect(){
  const {server,setServer}=useStudio();
  const [code,setCode]=useState('');
  const [status,setStatus]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const operation=useRef(null);
  useEffect(()=>()=>operation.current?.abort(),[]);
  if(server===null||server==='server')return null;
  async function start(action){
    const ctrl=new AbortController();
    operation.current=ctrl;
    setBusy(true);setError('');setStatus('Đang chuẩn bị…');
    try{
      if(action==='browser')await install(setStatus,ctrl.signal);
      else if(action==='pair')await pair(code.trim(),ctrl.signal);
      else if(action==='remove')await removeModels();
      else await disconnect();
      if(!ctrl.signal.aborted){
        setServer(connected()||false);
        setStatus(action==='remove'?'Đã xóa bộ mô hình lưu trên trang này.':'');
      }
    }catch(e){
      if(!ctrl.signal.aborted){
        setStatus('');
        if(e.name==='QuotaExceededError'||/quota/i.test(e.message)){
          setError('Không đủ chỗ lưu mô hình. Hãy dùng cửa sổ thường, để trống ít nhất 3 GB và thử lại. Tránh xóa dữ liệu trang vì bạn có thể mất tiến độ.');
        }else{
          setError(action==='browser'?'Không nạp được mô hình. Kiểm tra bộ nhớ, mạng rồi thử lại. '+e.message:e.message);
        }
      }
    }finally{
      ctrl.abort();
      setCode('');setBusy(false);operation.current=null;
    }
  }
  if(server)return <div className="notice row"><b>{providerName(server)}</b><button onClick={()=>start('close')} className="link">Ngắt kết nối</button></div>;
  return <section className="panel pad stack">
    <h2>Chọn cách chạy gia sư AI</h2>
    <p>Máy tính có thể tự chạy Qwen2.5 1.5B, Whisper và Piper. Không cần khóa API. Lần đầu tải khoảng 1,3 GB từ Hugging Face, jsDelivr và trang này. Các máy chủ tải tệp sẽ nhận địa chỉ IP của bạn. Âm thanh và câu trả lời được xử lý trong trình duyệt.</p>
    <small>Nên dùng cửa sổ thường của Chrome hoặc Edge trên máy tính có RAM từ 8 GB, còn trống 3 GB. Lần đầu có thể mất hơn 10 phút để tải. Tùy máy, mỗi lượt có thể chờ 15–90 giây hoặc lâu hơn. Cần bấm nạp lại sau khi tải lại trang, trình duyệt sẽ dùng bộ nhớ đệm nếu còn.</small>
    {connectable()?<button className="primary" disabled={busy} onClick={()=>start('browser')}>Nạp AI trên thiết bị</button>:<p>Thiết bị chưa hỗ trợ đủ bộ nhớ hoặc công nghệ cần thiết. Có thể dùng máy tính hoặc chọn kịch bản.</p>}
    {busy&&<button className="link" onClick={()=>{operation.current?.abort();setStatus('Đã hủy. Khi nạp lại, các phần đã tải xong sẽ được dùng tiếp.');}}>Hủy</button>}
    <details>
      <summary>Ghép nối máy này · Qwen3 4B</summary>
      <div className="stack">
        <p>Dành cho máy đã cài gia sư cá nhân. Khởi động dịch vụ gia sư trên cùng máy tính và nhập mã hiển thị trong cửa sổ đó. Cho phép truy cập mạng cục bộ khi trình duyệt hỏi. Phiên kết thúc khi tải lại trang, tắt chương trình hoặc sau 8 giờ.</p>
        <label className="field">Mã dùng một lần<input inputMode="numeric" autoComplete="off" type="password" maxLength={10} value={code} onChange={e=>setCode(e.target.value)}/></label>
        <button className="secondary" disabled={busy||code.length!==10} onClick={()=>start('pair')}>Kết nối</button>
      </div>
    </details>
    <details><summary>Dung lượng và giấy phép</summary>
      <p>Qwen2.5 và Whisper tiny.en ONNX theo Apache 2.0. Giọng Piper LJ Speech dùng dữ liệu public domain. <a className="link" href="https://github.com/hainguyenda/farm-english/blob/feature/english-studio/MODELS.md" target="_blank" rel="noreferrer">Xem nguồn</a></p>
      <button className="link" disabled={busy} onClick={()=>start('remove')}>Xóa bộ mô hình đã tải</button>
    </details>
    {status&&<p role="status">{status}</p>}{error&&<p className="alert" role="alert">{error}</p>}
  </section>;
}
