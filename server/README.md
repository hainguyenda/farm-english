# Optional local Qwen3 coach

The web app on Vercel runs without Python. Its opt-in browser path uses Whisper tiny.en, Qwen2.5 1.5B and Piper LJ Speech in WebAssembly. The steps below are for a developer who wants the separate Qwen3 4B companion on their own computer. Do not use a public tunnel, port forward, proxy or LAN listener.

## Local setup

From the repository root on Linux with Python 3.12, install the dependencies in an isolated environment. The model download uses about 2.7 GB in a sibling directory. It checks file digests before use. See [sources and licenses](../MODELS.md).

    python3 -m venv ../.venv
    ../.venv/bin/python -m pip install --only-binary=:all: --extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cpu llama-cpp-python==0.3.38
    ../.venv/bin/python -m pip install -r server/requirements.txt
    ../.venv/bin/python server/models.py
    ../.venv/bin/python server/companion.py --site preview

Open the [branch Preview](https://farm-english-git-feature-english-studio-kai-nguyen1.vercel.app/#coach) on this computer. Use “Ghép nối máy này”, enter the terminal code and allow local network access if the browser asks. A browser policy can block this feature. Use browser inference instead in that case. Closing the process ends the session. Restart to generate a new code after refreshing the page, signing out or disconnecting.

The default listener accepts only 127.0.0.1:8765 and the single allowed origin. Use --site dev for http://127.0.0.1:4173 or --site main only after the Studio release at https://farm-english.vercel.app. Never share the code. It expires after five minutes or five wrong attempts. All inference requires a bearer session held in memory for at most eight hours. This assumes a trusted personal computer. Other programs running locally can inspect local traffic.

## Data flow and tests

- MediaRecorder → /api/stt → Whisper base.en int8. The UI limits audio to 55 seconds. PyAV decodes it in memory.
- Scenario, CEFR level and up to 16 recent pairs → /api/conversation → Qwen3 4B Instruct 2507 Q4_K_M via llama.cpp. Context limits shorten the history. /api/help uses the current task.
- Text and rate → /api/tts → Piper LJ Speech medium. The app stores aggregate speaking metrics locally. No server transcript database, audio files or access log.
- Run ../.venv/bin/python -m unittest discover -s server to check pairing. For local same-origin development only, run npm ci, npm run build and ../.venv/bin/python server/app.py on 127.0.0.1:3000. This separate development server has no pairing and must stay on the trusted machine. Run npm run e2e against it. The suite uses synthetic speech, real MediaRecorder and default browser playback policy. It cannot validate physical microphones or speakers.
