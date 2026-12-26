"""One origin and one short-lived browser session per local teacher process."""
import secrets
import time
from fastapi import Response
from fastapi.responses import JSONResponse

HOST = '127.0.0.1:8765'
PREVIEW = 'https://farm-english-git-feature-english-studio-kai-nguyen1.vercel.app'
PRODUCTION = 'https://farm-english.vercel.app'
DEV = 'http://127.0.0.1:4173'


class Pairing:
    def __init__(self, origin, code):
        if origin not in (PREVIEW, PRODUCTION, DEV):
            raise ValueError('Choose the approved Studio preview, production or local build')
        self.origin = origin
        self.code = code
        self.deadline = time.monotonic() + 300
        self.remaining = 5
        self.session = None

    async def check(self, request, call_next):
        if request.headers.get('host') != HOST or request.headers.get('origin') != self.origin:
            return Response(status_code=403)
        headers = {'Cache-Control': 'no-store', 'Vary': 'Origin',
                   'Access-Control-Allow-Origin': self.origin}
        if request.method == 'OPTIONS':
            headers.update({'Access-Control-Allow-Headers': 'authorization, content-type, x-studio-code',
                            'Access-Control-Allow-Methods': 'POST, GET',
                            'Access-Control-Allow-Private-Network': 'true'})
            return Response(status_code=204, headers=headers)
        path = request.url.path
        if path == '/api/pair' and request.method == 'POST':
            if self.session or time.monotonic() >= self.deadline or self.remaining <= 0:
                return Response(status_code=410, headers=headers)
            self.remaining -= 1
            supplied = request.headers.get('x-studio-code', '').encode()
            if not secrets.compare_digest(supplied, self.code.encode()):
                return Response(status_code=403, headers=headers)
            self.code = ''
            self.session = secrets.token_urlsafe(32)
            self.deadline = time.monotonic() + 8 * 3600
            return JSONResponse({'session': self.session}, headers=headers)
        bearer = request.headers.get('authorization', '').encode()
        if (not self.session or time.monotonic() >= self.deadline or
                not secrets.compare_digest(bearer, ('Bearer ' + self.session).encode())):
            return Response(status_code=401, headers=headers)
        if path == '/api/disconnect' and request.method == 'POST':
            self.session = None
            self.remaining = 0
            return Response(status_code=204, headers=headers)
        if path not in ('/api/status', '/api/conversation', '/api/help', '/api/stt', '/api/tts'):
            return Response(status_code=404, headers=headers)
        response = await call_next(request)
        response.headers.update(headers)
        return response
