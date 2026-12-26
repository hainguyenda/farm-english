// Separate workers keep the two ONNX runtime versions isolated.
let model;
self.onmessage=async({data:{id,kind,input}})=>{
  try{
    let output;
    if(kind==='setup-tts'){
      const {TtsSession}=await import('@mintplex-labs/piper-tts-web');
      const {default:wasm}=await import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url');
      model=await TtsSession.create({voiceId:'en_US-ljspeech-medium',
        wasmPaths:{onnxWasm:{wasm:new URL(wasm,location.href).href},piperWasm:URL.createObjectURL(input.wasm),piperData:URL.createObjectURL(input.data)}});
      const test=await model.predict('Ready.');
      if(test.size<2000)throw new Error('Giọng đọc chưa sẵn sàng.');
    }else if(kind==='setup-stt'){
      const {env,pipeline}=await import('@huggingface/transformers');
      const {default:wasm}=await import('../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm?url');
      env.allowLocalModels=false;
      env.backends.onnx.wasm.wasmPaths={wasm:new URL(wasm,location.href).href};
      env.backends.onnx.wasm.numThreads=Math.min(3,navigator.hardwareConcurrency||1);
      env.useBrowserCache=false;
      env.useCustomCache=true;
      env.customCache=await caches.open('es-asr-1');
      model=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny.en',{
        revision:'794207fec2761281fe63a23a94b7e9f53a4efbc1',device:'wasm',dtype:'q8'});
    }else if(kind==='tts'){
      output=await model.predict(input.text);
    }else{
      const result=await model(input,{chunk_length_s:25,stride_length_s:4,do_sample:false});
      output={text:result.text.trim()};
    }
    self.postMessage({id,output});
  }catch(error){
    self.postMessage({id,error:kind.startsWith('setup')?String(error.message).slice(0,180):'Không xử lý được âm thanh.'});
  }
};
