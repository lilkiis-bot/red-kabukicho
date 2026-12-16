"""사용자가 보낸 '변경사항 전체' 텍스트(파일 경로)를 index.html에 반영.
- 말풍선 변경 → bake_bubbles.py
- 그림 → img/<컷>_<다음번호>.jpg 로 저장하고 data-list 맨 앞에
- ★ 코멘트·삭제는 출력만 (사람이 판단해서 처리)
사용: python3 bake_all.py <텍스트파일>"""
import sys,re,json,base64,os,glob,subprocess
import os
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t=open(sys.argv[1],encoding='utf-8').read()
m=re.search(r'말풍선 변경:\n(\{[^\n]*\})',t)
if m:subprocess.run(['python3',os.path.join(os.path.dirname(__file__),'bake_bubbles.py'),m.group(1)],check=True)
m=re.search(r'효과음 변경:\n(\{[^\n]*\})',t)
if m:subprocess.run(['python3',os.path.join(os.path.dirname(__file__),'bake_sfx.py'),m.group(1)],check=True)
h=open(D+'/index.html',encoding='utf-8').read()
m=re.search(r'고른 후보: ([^\n]*)',t)
if m:
  for k,n in re.findall(r'(\S+) (\d+)번',m.group(1)):
    pat=re.compile(r'(data-k="%s" data-list=")([^"]*)(" src="img/)[^"]*"'%re.escape(k))
    def rp(mm,n=int(n)):
      L=mm.group(2).split(',');c=L[n-1];L=[c]+[x for x in L if x!=c]
      return mm.group(1)+','.join(L[:2])+mm.group(3)+c+'"'
    h,c=pat.subn(rp,h);print('후보',k,n,c)
  open(D+'/index.html','w',encoding='utf-8').write(h)
m=re.search(r'그림 \([^)]*\):\n(\{.*\})',t,re.S)
h=open(D+'/index.html',encoding='utf-8').read();new=[]
if m:
  for f,u in json.loads(m.group(1)).items():
    k=f.rsplit('_',1)[0];n=max(int(re.search(r'_(\d+)\.jpg$',x).group(1)) for x in glob.glob(f'{D}/img/{k}_*.jpg'))+1
    nf=f'{k}_{n}.jpg';open(f'{D}/img/{nf}','wb').write(base64.b64decode(u.split(',',1)[1]))
    pat=re.compile(r'(data-k="%s" data-list=")([^"]*)(" src="img/)[^"]*"'%re.escape(k))
    h,c=pat.subn(lambda mm:mm.group(1)+nf+','+mm.group(2).split(',')[0]+mm.group(3)+nf+'"',h);new.append((f,nf,c))
  open(D+'/index.html','w',encoding='utf-8').write(h)
print('그림:',new)
for l in t.splitlines():
  if l.startswith('★') or l.startswith('삭제:'):print(l)
