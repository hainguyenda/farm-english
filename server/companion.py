"""Start a strictly loopback-only local coach. No public listener or tunnel."""
import argparse
import secrets
import uvicorn
from pairing import Pairing, PREVIEW, PRODUCTION, DEV

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--site', choices=['preview','main','dev'], default='preview')
    target = {'preview': PREVIEW, 'main': PRODUCTION, 'dev': DEV}[parser.parse_args().site]
    print('Đang nạp gia sư trên máy này…', flush=True)
    from app import app
    code = ''.join(secrets.choice('0123456789') for _ in range(10))
    app.state.paired = True
    app.middleware('http')(Pairing(target, code).check)
    print(f'Mở {target}/#coach rồi chọn Ghép nối máy này.\nMã một lần (5 phút): {code}\n'
          'Giữ cửa sổ này mở khi luyện. Đóng và mở lại để nhận mã mới.', flush=True)
    uvicorn.run(app, host='127.0.0.1', port=8765, access_log=False, proxy_headers=False)
