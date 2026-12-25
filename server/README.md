# Private CPU preview

This is a single-user evaluation server for a private environment. It binds all interfaces on port 3000 for the authenticated Cloud preview. Keep it behind access controls. There is no public tenant isolation or production capacity plan. No key, gateway, purchased API or browser model download is required. The preview has four CPU cores and 16 GiB of RAM.

## Reproduce locally

From the repository root on Linux with Python 3.13, Node and Chromium, in an isolated environment:

    npm ci
    npm run build
    python3 -m venv ../.venv
    ../.venv/bin/python -m pip install --only-binary=:all: --extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cpu llama-cpp-python==0.3.38
    ../.venv/bin/python -m pip install -r server/requirements.txt
    ../.venv/bin/python server/models.py
    ../.venv/bin/python server/app.py

The explicit download step verifies hashes against the tested files. Allow about 2.7 GB for weights under the sibling models directory, plus the Python environment and build tools. The phone only receives the web UI and requested audio. The web app checks /api/status. A static build can run independently, with browser speech support and guided scripts. It uses the browser LanguageModel only if already available. The deployment on Vercel does not contain the CPU backend.

## Data flow

- Browser MediaRecorder → same-origin /api/stt → [Whisper base.en](https://huggingface.co/Systran/faster-whisper-base.en), int8 via faster-whisper. Decode in memory with PyAV. English only. Max 55 seconds in the UI.
- The selected scenario, CEFR setting and up to 16 ordered question/answer pairs → /api/conversation → [Qwen3 4B Instruct 2507](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF), Q4_K_M via llama.cpp. Older pairs are pruned when the context fills. /api/help uses the current question and answer only. Model access is serialized.
- Text and rate → /api/tts → [Piper Lessac medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium), US English WAV. One synthetic voice. Review upstream voice, package and model licensing before distributing weights or launching a public service.
- API routes bypass the service worker. No transcript database, temporary audio files or application request logging. Audio and turns are processed in RAM. Only aggregate room metrics are saved locally. Browser speech fallbacks can use vendor services. The model can mishear names, change viewpoint, repeat itself or give incorrect feedback. Never derive pronunciation scores from ASR text.

## Verification

Run npm run lint, npm run typecheck, npm test, then npm run e2e against the running full build. Set CHROMIUM_PATH if Chromium is elsewhere. Test files use an audio stream made from actual synthesized speech instead of a hardware microphone. The five-turn test checks native MediaRecorder, production HTTP handlers, model context, end of audio playback and storage. The denial and network failure scenarios inject errors deliberately. Local QA evidence is summarized in the changelog.

Before public release, select approved hosting, define retention and access policies, measure concurrent workloads and validate licensing. This branch does not provision any paid service.
