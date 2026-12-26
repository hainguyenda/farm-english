"""Exercise the actual companion middleware without starting the model runtime."""
import json
import unittest

from starlette.requests import Request
from starlette.responses import Response

from pairing import Pairing, HOST, PREVIEW, PRODUCTION


class TestCompanion(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.guard = Pairing(PREVIEW, '0123456789')

    async def send(self, path='/api/status', method='GET', host=HOST, origin=PREVIEW, **more):
        headers = dict(host=host, origin=origin, **more)
        req = Request(dict(type='http', method=method, path=path, scheme='http', query_string=b'',
                           headers=[(k.encode(), v.encode()) for k,v in headers.items()]))
        async def accepted(_):
            return Response(status_code=200)
        return await self.guard.check(req, accepted)

    async def pair(self, code='0123456789'):
        return await self.send('/api/pair', 'POST', **{'x-studio-code': code})

    async def test_one_origin_only(self):
        with self.assertRaises(ValueError):
            Pairing('https://other.invalid', '0000000000')
        for origin in [PRODUCTION, 'null', PREVIEW + '.invalid', '']:
            r = await self.send(origin=origin, method='OPTIONS')
            self.assertEqual(r.status_code, 403)
            self.assertNotIn('access-control-allow-origin', r.headers)
        self.assertEqual((await self.send(host='example.invalid:8765')).status_code, 403)
        r = await self.send(method='OPTIONS')
        self.assertEqual(r.status_code, 204)
        self.assertEqual(r.headers['access-control-allow-origin'], PREVIEW)

    async def test_single_use_and_revocation(self):
        self.assertEqual((await self.send()).status_code, 401)
        r = await self.pair()
        self.assertEqual(r.headers['cache-control'], 'no-store')
        token = 'Bearer ' + json.loads(r.body)['session']
        self.assertEqual((await self.pair()).status_code, 410)
        self.assertEqual((await self.send(authorization='wrong')).status_code, 401)
        self.assertEqual((await self.send(authorization=token, origin=PRODUCTION)).status_code, 403)
        self.assertEqual((await self.send(authorization=token)).status_code, 200)
        self.assertEqual((await self.send('/unexpected', authorization=token)).status_code, 404)
        self.assertEqual((await self.send('/api/disconnect','POST',authorization=token)).status_code, 204)
        self.assertEqual((await self.send(authorization=token)).status_code, 401)
        self.assertEqual((await self.pair()).status_code, 410)

    async def test_attempt_limit(self):
        for _ in range(5):
            self.assertEqual((await self.pair('wrong')).status_code, 403)
        self.assertEqual((await self.pair()).status_code, 410)

    async def test_code_and_session_expire(self):
        self.guard.deadline = 0
        self.assertEqual((await self.pair()).status_code, 410)
        self.setUp()
        token = 'Bearer ' + json.loads((await self.pair()).body)['session']
        self.guard.deadline = 0
        self.assertEqual((await self.send(authorization=token)).status_code, 401)
