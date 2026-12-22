import re,json,subprocess
from stories import S
LY='/mnt/project-files/alphabet-animation/무레카_프롬프트_알파벳챈트송_코러스반복판_A-Z.md'
def lyrics():
    t=open(LY,encoding='utf8').read();out={}
    for m in re.finditer(r'^## ([A-Z]) [a-z]\s+·\s+제목:\s*(.+?)\n(.*?)(?=^## |\Z)',t,re.S|re.M):
        L,title,body=m.group(1),m.group(2).strip(),m.group(3)
        blk=re.search(r'```\n(.*?)```',body,re.S)
        if not blk: continue
        verse=[];chorus=[];sec=''
        for ln in blk.group(1).splitlines():
            ln=ln.strip()
            if not ln: continue
            if ln.startswith('['):
                sec='c' if 'Chorus' in ln else ('v' if 'Verse' in ln else '');continue
            if ln.startswith('('): continue
            tgt=chorus if sec=='c' else verse if sec=='v' else None
            if tgt is not None and ln not in tgt: tgt.append(ln)
        out[L]=dict(title=title,verse=verse,chorus=chorus)
    return out
def build():
    ly=lyrics()
    subprocess.run(['node','mouth_dump.js'],check=True)
    mo=json.load(open('/tmp/mouths.json'))
    d={}
    for L in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
        s=S[L]
        assert len(s['p'])==5 and len(s['q'])==3,L
        d[L]=dict(title=ly[L]['title'],verse=ly[L]['verse'],chorus=ly[L]['chorus'],story=dict(t=s['t'],k=s['k'],p=s['p'],q=s['q']),mouth=mo[L])
    return d
if __name__=='__main__':
    d=build();print(len(json.dumps(d))//1024,'KB');print(d['A']['chorus'],d['Z']['verse'],d['X']['chorus'])
