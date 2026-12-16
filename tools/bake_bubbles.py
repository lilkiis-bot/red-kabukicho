import re,json,html,sys
S=json.loads(sys.argv[1])
import os;P=os.environ.get('IDX',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'index.html'));h=open(P).read()
def add(id,o):
    global h
    k=id.split('+')[0]
    m=re.search(r'<section class="p[^"]*"><img class="cand" data-k="%s".*?</section>'%re.escape(k),h,re.S)
    if not m: print('NO SECTION',id);return
    sec=m.group(0);bs=list(re.finditer(r'\n <div class="b[^"]*" style="[^"]*">.*?</div>',sec))
    pos=bs[-1].end() if bs else re.search(r'<img [^>]*>',sec).end()
    cls=['b']+(['think'] if o.get('think') else [])+(['mono'] if o.get('mono') else [])
    st=f'left:{o.get("l",30)}%;top:{o.get("t",40)}%'+(f';--s:{o["s"]}' if 's' in o else '')+(f';font-family:{o["f"]}' if o.get('f') else '')
    nb=f'\n <div class="{" ".join(cls)}" style="{st}">{html.escape(o.get("text",""),quote=False)}</div>'
    print(id,'ADD',nb.strip());h=h.replace(sec,sec[:pos]+nb+sec[pos:])
items=sorted(S.items(),key=lambda kv:('+' in kv[0], -int(kv[0].split('#')[1]) if '#' in kv[0] else 0))
for id,o in items:
    if '+' in id:
        if not o.get('hide'): add(id,o)
        continue
    k,i=id.split('#');i=int(i)
    m=re.search(r'<section class="p[^"]*"><img class="cand" data-k="%s".*?</section>'%re.escape(k),h,re.S)
    sec=m.group(0)
    bs=list(re.finditer(r'\n <div class="b([^"]*)" style="([^"]*)">(.*?)</div>',sec))
    b=bs[i];cls=b.group(1).split();style=b.group(2);text=b.group(3)
    if o.get('hide'): nb='';print(id,'removed');sec2=sec[:b.start()]+sec[b.end():];h=h.replace(sec,sec2);continue
    if 'l' in o:
        style=re.sub(r'(^|;)\s*(left|right|top|bottom):[^;]*','',style).strip(';')
        style=f'left:{o["l"]}%;top:{o["t"]}%;'+style
    if 's' in o: style=re.sub(r';?--s:[^;]*','',style)+f';--s:{o["s"]}'
    if o.get('f'): style+=f';font-family:{o["f"]}'
    if o.get('w'): style+=f';font-weight:{o["w"]}'
    for c in ('think','mono'):
        if c in o:
            if o[c] and c not in cls: cls.append(c)
            if not o[c] and c in cls: cls.remove(c)
    if 'text' in o: text=html.escape(o['text'],quote=False).replace('\n','<br>')
    style=re.sub(';+',';',style).strip(';')
    nb=f'\n <div class="{" ".join(["b"]+cls)}" style="{style}">{text}</div>'
    print(id,'=>',nb.strip())
    h=h.replace(sec,sec[:b.start()]+nb+sec[b.end():])
open(P,'w').write(h)
