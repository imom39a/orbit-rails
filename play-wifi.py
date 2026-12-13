#!/usr/bin/env python3
"""Opt-in home Wi-Fi play. Only the game bundle is shared. Ctrl+C stops it."""
import http.server
import ipaddress
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent
assets = {p:root/p for p in [
    'index.html', 'course.js', 'style.css', 'three.min.js',
    'touch.png', 'icon.svg', 'fredoka-latin-600-normal.woff2'
]}
assets.update({'voice/'+p.name:p for p in (root/'voice').glob('*.mp3')})
addresses = json.loads(subprocess.check_output(['ip','-j','-4','address','show','up']))
interfaces = [a for dev in addresses if dev['ifname'].startswith(('wl','en','eth'))
              for a in dev['addr_info'] if a['scope']=='global' and ipaddress.ip_address(a['local']).is_private]
if not interfaces:
    raise SystemExit('Connect this computer to a private home network first.')
addr=interfaces[0]
host=addr['local']
port=int(os.environ.get('ORBIT_PORT', '8785'))
network=ipaddress.ip_network(f"{host}/{addr['prefixlen']}",strict=False)
prefix='/'+secrets.token_urlsafe(16)+'/'

class Game(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
    def send_head(self):
        path=urlsplit(self.path).path
        if self.headers.get('Host')!=f'{host}:{port}' or not path.startswith(prefix):
            return self.send_error(404)
        asset=assets.get(path[len(prefix):] or 'index.html')
        if not asset or not asset.is_file() or asset.is_symlink():
            return self.send_error(404)
        size=asset.stat().st_size
        first,last=0,size-1
        # Safari requests byte ranges for audio playback.
        header=self.headers.get('Range','')
        if header:
            try:
                units,span=header.split('=')
                lo,hi=span.split('-')
                if units!='bytes':raise ValueError()
                first=int(lo) if lo else max(0,size-int(hi))
                last=min(int(hi),last) if lo and hi else last
                if not 0<=first<=last<size:raise ValueError()
            except ValueError:
                return self.send_error(416)
        self.send_response(206 if header else 200)
        if header:self.send_header('Content-Range',f'bytes {first}-{last}/{size}')
        self.send_header('Accept-Ranges','bytes')
        self.send_header('Content-Type',self.guess_type(str(asset)))
        self.send_header('Content-Length',str(last-first+1))
        self.send_header('Referrer-Policy','no-referrer')
        self.end_headers()
        import io
        return io.BytesIO(asset.read_bytes()[first:last+1])

class Local(http.server.ThreadingHTTPServer):
    def verify_request(self,request,client_address):
        return ipaddress.ip_address(client_address[0]) in network

with Local((host,port),Game) as server:
    url=f'http://{host}:{port}{prefix}'
    print(url,flush=True)
    if shutil.which('qrencode'):
        subprocess.run(['qrencode','-t','ANSIUTF8',url])
    print('Scan on the same trusted Wi-Fi. Keep this window open. Ctrl+C stops sharing.')
    print(f'If blocked, inbound TCP {port} needs permission from your device on {network}.')
    print('This launcher makes no firewall changes.')
    try:server.serve_forever()
    except KeyboardInterrupt:pass
