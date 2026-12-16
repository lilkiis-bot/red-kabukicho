"""'효과음 변경' JSON을 index.html에 반영. id: 컷키~n = 그 컷 섹션의 n번째 .sfx, 컷키*n = 추가된 효과음.
섹션 키는 img.cand의 data-k, 그림 없는 칸은 's'+섹션번호(main > section.p 순서, 제목=0).
사용: python3 bake_sfx.py '<json>'"""
import sys,re,json
import os;P=os.environ.get('IDX',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'index.html'));h=open(P,encoding='utf-8').read()
S=json.loads(sys.argv[1])
a=h.index('<main');b=h.index('</main>');main=h[a:b]
secs=list(re.finditer(r'<section class="p[^"]*"[^>]*>.*?</section>',main,re.S))
keys=[]
for i,m in enumerate(secs):
  k=re.search(r'data-k="([^"]+)"',m.group(0));keys.append(k.group(1) if k else 's%d'%i)
def setp(style,k,v):
  parts=[x for x in style.split(';') if x.strip() and x.split(':')[0].strip()!=k]
  if v is not None:parts.append('%s:%s'%(k,v))
  return ';'.join(parts)
def apply(style,o):
  if o.get('l') is not None:
    for k in('left','top','right','bottom'):style=setp(style,k,None)
    style=setp(style,'position','absolute');style=setp(style,'left','%s%%'%o['l']);style=setp(style,'top','%s%%'%o['t'])
  m=re.search(r'(?:^|;)\s*transform:([^;]*)',style)
  if m:style=setp(style,'transform',None);style=setp(style,'--pre',m.group(1).strip())
  if m and '--r' not in style:style=setp(style,'--r','0deg')
  if o.get('z'):style=setp(style,'--z',o['z'])
  if o.get('r') is not None:style=setp(style,'--r','%sdeg'%o['r'])
  if o.get('c'):style=setp(style,'color',o['c'])
  if o.get('f'):style=setp(style,'font-family',o['f'].replace('"',"'"))
  return style
out=main;shift=0
for i,m in enumerate(secs):
  sec=m.group(0);k=keys[i];n=[-1]
  def rep(mm):
    n[0]+=1;o=S.get('%s~%d'%(k,n[0]))
    if not o:return mm.group(0)
    if o.get('hide'):print(k,n[0],'삭제');return ''
    style=apply(mm.group(2),o);text=mm.group(3) if o.get('text') is None else o['text'].replace('\n','<br>')
    print(k,n[0],'=>',style,text);return '<span class="%s" style="%s">%s</span>'%(mm.group(1),style,text)
  new=re.sub(r'<span class="(sfx[^"]*)" style="([^"]*)">(.*?)</span>',rep,sec,flags=re.S)
  # 스타일 없는 sfx도 처리
  adds=[(kk,o) for kk,o in S.items() if kk.startswith(k+'*') and o.get('add')]
  for kk,o in adds:
    style=apply('',dict(o,l=o.get('l',30),t=o.get('t',40)))
    new=new[:new.rindex('</section>')]+' <span class="sfx" style="%s">%s</span>\n</section>'%(style,o.get('text',''));print(kk,'추가',style)
  out=out.replace(sec,new,1)
h=h[:a]+out+h[b:];open(P,'w',encoding='utf-8').write(h)
