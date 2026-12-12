"""
כיווץ קבצי שיעורים בתיקיית הדרייב, במקום (אותו מזהה קובץ, אותו קישור).
שמע: MP3 מונו 48kbps (מתאים לדיבור, בלי הבדל נשמע). וידאו: H.264 עד 720p.
קובץ שכבר נבדק מסומן appProperties.shrunk=1 ולא נבדק שוב.
"""
import io, json, os, subprocess, sys, tempfile, time
import google.auth
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload, MediaIoBaseDownload

ROOT = '18uJlCZZkHguhFFU22jaV9WQaZzT9EmmZ'
DEFAULT_SINCE = '2026-12-12T00:00:00Z'   # הקבצים הישנים כבר דחוסים (~32kbps)
SINCE = os.environ.get('SINCE') or DEFAULT_SINCE
DRY = (os.environ.get('DRY_RUN') or '').lower() == 'true'
DEADLINE = time.time() + 5.3 * 3600

creds, _ = google.auth.default(scopes=['https://www.googleapis.com/auth/drive'])
drive = build('drive', 'v3', credentials=creds, cache_discovery=False)

def all_folders():
    ids, todo = {ROOT}, [ROOT]
    while todo:
        batch, todo = todo[:40], todo[40:]
        q = '(' + ' or '.join(f"'{i}' in parents" for i in batch) + ") and mimeType='application/vnd.google-apps.folder' and trashed=false"
        tok = None
        while True:
            r = drive.files().list(q=q, fields='nextPageToken,files(id)', pageSize=1000, pageToken=tok).execute()
            for f in r['files']:
                if f['id'] not in ids:
                    ids.add(f['id']); todo.append(f['id'])
            tok = r.get('nextPageToken')
            if not tok: break
    return ids

def candidates(folders):
    q = (f"trashed=false and createdTime > '{SINCE}' and (mimeType contains 'audio/' or mimeType contains 'video/') "
         "and not appProperties has { key='shrunk' and value='1' }")
    tok, out = None, []
    while True:
        r = drive.files().list(q=q, pageSize=1000, pageToken=tok,
                               fields='nextPageToken,files(id,name,mimeType,size,parents,modifiedTime)').execute()
        out += [f for f in r['files'] if set(f.get('parents', [])) & folders]
        tok = r.get('nextPageToken')
        if not tok: return out

def probe(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', path],
                       capture_output=True, text=True)
    return json.loads(r.stdout or '{}')

def mark(f, extra=None):
    props = {'shrunk': '1'}; props.update(extra or {})
    if not DRY:
        drive.files().update(fileId=f['id'], body={'appProperties': props, 'modifiedTime': f['modifiedTime']}).execute()

def handle(f):
    size = int(f.get('size') or 0)
    with tempfile.TemporaryDirectory() as d:
        src = os.path.join(d, 'in')
        with open(src, 'wb') as fh:
            dl = MediaIoBaseDownload(fh, drive.files().get_media(fileId=f['id']), chunksize=32 * 1024 * 1024)
            done = False
            while not done: _, done = dl.next_chunk()
        info = probe(src)
        streams = info.get('streams', [])
        has_video = any(s.get('codec_type') == 'video' and s.get('disposition', {}).get('attached_pic') != 1 for s in streams)
        a = next((s for s in streams if s.get('codec_type') == 'audio'), None)
        if not a:
            print('  אין שמע – מדלג'); mark(f); return
        br = int(info.get('format', {}).get('bit_rate') or 0)
        name = f['name']
        if has_video:
            out = os.path.join(d, 'out.mp4'); mime = 'video/mp4'
            cmd = ['ffmpeg', '-y', '-v', 'error', '-i', src, '-vf', "scale='min(1280,iw)':-2", '-c:v', 'libx264', '-crf', '28',
                   '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', out]
            newname = os.path.splitext(name)[0] + '.mp4'
        else:
            ch = int(a.get('channels') or 1)
            if a.get('codec_name') == 'mp3' and ch == 1 and br and br <= 72000:
                print(f'  כבר קטן ({br//1000}kbps)'); mark(f); return
            out = os.path.join(d, 'out.mp3'); mime = 'audio/mpeg'
            cmd = ['ffmpeg', '-y', '-v', 'error', '-i', src, '-vn', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame',
                   '-b:a', '48k', '-map_metadata', '0', out]
            newname = os.path.splitext(name)[0] + '.mp3'
        subprocess.run(cmd, check=True)
        new = os.path.getsize(out)
        print(f'  {size/1e6:.1f}MB → {new/1e6:.1f}MB')
        if new > size * 0.85:
            print('  החיסכון קטן – משאיר את המקור'); mark(f); return
        if DRY: return
        drive.files().update(fileId=f['id'], media_body=MediaFileUpload(out, mimetype=mime, resumable=True),
                             body={'name': newname, 'mimeType': mime, 'modifiedTime': f['modifiedTime'],
                                   'appProperties': {'shrunk': '1', 'origBytes': str(size)}}).execute()

def main():
    folders = all_folders()
    files = candidates(folders)
    print(f'{len(folders)} תיקיות, {len(files)} קבצים לבדיקה (מאז {SINCE}){" – בדיקה בלבד" if DRY else ""}')
    saved = 0
    for i, f in enumerate(files, 1):
        if time.time() > DEADLINE:
            print('נגמר הזמן לריצה הזו, ממשיכים בריצה הבאה'); break
        print(f'[{i}/{len(files)}] {f["name"]}')
        try:
            handle(f)
        except Exception as e:
            print('  שגיאה:', e)
    print('סיום')

if __name__ == '__main__':
    main()
