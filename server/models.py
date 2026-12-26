"""Fetch the exact public weights used for this preview. Never run on client startup."""
import hashlib
import urllib.request
from pathlib import Path

DEST = Path(__file__).resolve().parents[2] / 'models'
WHISPER = 'Systran/faster-whisper-base.en/resolve/main/'
PIPER = 'rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/medium/'
FILES = {
    'qwen.gguf': ('unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf',
                  '3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597'),
    'en_US-ljspeech-medium.onnx': (PIPER + 'en_US-ljspeech-medium.onnx',
                                 '6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22'),
    'en_US-ljspeech-medium.onnx.json': (PIPER + 'en_US-ljspeech-medium.onnx.json',
                                      '141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860'),
    'whisper/config.json': (WHISPER + 'config.json', 'f3bc3821e9fc76a27bae538e11ae5b677dcdd352b4600429ce7951d398569aeb'),
    'whisper/model.bin': (WHISPER + 'model.bin', '2a166925539a16005f14ff328359f9b9adb9dc4fb631bb3b227526862e93e2ef'),
    'whisper/tokenizer.json': (WHISPER + 'tokenizer.json', '929c5252409436dce1b38a75d1abbcb5e132d170d8e324e4e04ed915fa2d22df'),
    'whisper/vocabulary.txt': (WHISPER + 'vocabulary.txt', 'ff77588746d3a2595d32ab5b69ffd7b95ce2441ac57533cb66fc3eb575a115cf')
}


def verify(path, digest):
    with path.open('rb') as f:
        if hashlib.file_digest(f, 'sha256').hexdigest() != digest:
            raise ValueError(f'Checksum mismatch for {path.name}')


if __name__ == '__main__':
    for name, (source, sha) in FILES.items():
        path = DEST / name
        path.parent.mkdir(parents=True, exist_ok=True)
        if path.exists():
            verify(path, sha)
        else:
            temp = path.with_suffix(path.suffix + '.partial')
            urllib.request.urlretrieve('https://huggingface.co/' + source, temp)
            verify(temp, sha)
            temp.replace(path)
        print('Verified', name)
