#!/usr/bin/env python3
"""Opt-in home Wi-Fi play. Only the game bundle is shared. Ctrl+C stops it."""
import http.server
import ipaddress
import json
import os
from pathlib import Path
import secrets
import shutil
import socket
import time
import subprocess
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent
assets = {p:root/p for p in [
    'index.html', 'course.js', 'lab.js', 'style.css', 'three.min.js',
    'factory.js', 'factory-lines.js', 'factory-view.js', 'factory-ui.js', 'factory.css',
    'atlas.css', 'atlas.js', 'worlds.js', 'galaxy.js', 'challenges.js', 'pip.js',
    'touch.png', 'icon.svg', 'fredoka-latin-600-normal.woff2'
]}
assets.update({'voice/'+p.name:p for p in (root/'voice').glob('*.mp3')})
profile=os.environ.get('ORBIT_HOME_PROFILE')
port=int(os.environ.get('ORBIT_PORT', '8785'))
prefix='/'+(os.environ.get('ORBIT_PATH') or secrets.token_urlsafe(16))+'/'
local_name=socket.gethostname().split('.')[0].lower()+'.local'

def binding():
    """Only serve a persistent game on the configured NetworkManager profile."""
    device=None
    if profile:
        active=subprocess.check_output(
            ['nmcli','-t','-f','UUID,DEVICE','connection','show','--active'],
            text=True,timeout=5)
        device=next((line.split(':',1)[1] for line in active.splitlines()
                     if line.startswith(profile+':')),None)
        if not device:
            return None
    addresses=json.loads(subprocess.check_output(
        ['ip','-j','-4','address','show','up'],timeout=5))
    for dev in addresses:
        if device and dev['ifname']!=device:
            continue
        if not device and not dev['ifname'].startswith(('wl','en','eth')):
            continue
        for a in dev['addr_info']:
            interface=ipaddress.ip_interface(f"{a['local']}/{a['prefixlen']}")
            if a['scope']=='global' and interface.ip.is_private:
                return str(interface.ip),interface.network
    return None

class Game(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
    def send_head(self):
        path=urlsplit(self.path).path
        if self.headers.get('Host','').lower() not in self.server.hosts or not path.startswith(prefix):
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
        return ipaddress.ip_address(client_address[0]) in self.network

    def service_actions(self):
        if profile and time.monotonic()>=self.check_at:
            self.check_at=time.monotonic()+5
            if binding()!=self.bound:
                # Let the context manager close the old listener before rebinding.
                raise NetworkChanged

class NetworkChanged(Exception):
    pass

def main():
    while True:
        bound=binding()
        if not bound:
            if not profile:
                raise SystemExit('Connect this computer to a private home network first.')
            time.sleep(5)
            continue
        host,network=bound
        with Local((host,port),Game) as server:
            server.bound=bound
            server.network=network
            server.hosts={f'{host}:{port}',f'{local_name}:{port}'}
            server.check_at=time.monotonic()+5
            if not profile:
                url=f'http://{host}:{port}{prefix}'
                print(url,flush=True)
                if shutil.which('qrencode'):
                    subprocess.run(['qrencode','-t','ANSIUTF8',url])
                print('Scan on the same trusted Wi-Fi. Ctrl+C stops sharing.')
                print(f'Inbound TCP {port} needs permission from your device on {network}.')
            try:
                server.serve_forever()
            except NetworkChanged:
                continue

if __name__=='__main__':
    try:
        main()
    except KeyboardInterrupt:
        pass
