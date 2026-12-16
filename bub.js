/* 말풍선 편집 (개발자 모드): 끌어서 옮기기, 모서리 끌어서 크기(글자도 같이), 글꼴, 더블클릭으로 대사 고치기. 이 브라우저에 저장. */
(()=>{
const FONTS=[['기본',''],['나눔고딕','"Nanum Gothic"'],['고운돋움','"Gowun Dodum"'],['도현','"Do Hyeon"'],['주아','"Jua"'],['블랙한산스','"Black Han Sans"'],['나눔펜','"Nanum Pen Script"'],['개구','"Gaegu"'],['동해독도','"East Sea Dokdo"'],['나눔명조','"Nanum Myeongjo"'],['본명조','"Noto Serif KR"'],['유지보쿠(일본어)','"Yuji Boku"']];
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Jua&family=Nanum+Pen+Script&family=Gaegu:wght@400;700&family=East+Sea+Dokdo&family=Nanum+Myeongjo:wght@400;800&family=Noto+Serif+KR:wght@400;700&display=swap';document.head.appendChild(lk);
const css=`
.b{width:max-content;font-size:calc(3cqw*var(--s,1));padding:calc(2.33cqw*var(--s,1)) calc(3.67cqw*var(--s,1));max-width:min(96%,calc(62%*var(--s,1)))}
.b.think{font-size:calc(2.83cqw*var(--s,1))}
.b::after{width:2.67cqw;height:2.67cqw;bottom:-1.33cqw}
.b.think::after{width:1.67cqw;height:1.67cqw;bottom:-3cqw}
.b .rh{display:none}
.b.mono{border:0;border-radius:0;background:none;box-shadow:none;font-family:"Gowun Dodum";font-weight:400;font-size:calc(2.83cqw*var(--s,1));padding:calc(1.67cqw*var(--s,1)) calc(5cqw*var(--s,1));isolation:isolate;filter:drop-shadow(1.5px 0 0 #111) drop-shadow(-1.5px 0 0 #111) drop-shadow(0 1.5px 0 #111) drop-shadow(0 -1.5px 0 #111)}\n.b.mono::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(255,255,255,.96);clip-path:polygon(0 50%,calc(3cqw*var(--s,1)) 0,calc(100% - 3cqw*var(--s,1)) 0,100% 50%,calc(100% - 3cqw*var(--s,1)) 100%,calc(3cqw*var(--s,1)) 100%)}\n.b.mono::after{display:none}
body.dev .addb{display:block}
.addb{display:none;position:absolute;left:56px;top:8px;z-index:3;height:40px;padding:0 10px;border-radius:20px;border:1px solid #555;background:rgba(0,0,0,.6);color:#ddd;font-size:15px;cursor:pointer}
body.dev .b{cursor:move;touch-action:none;z-index:4}
body.dev .b.sel{outline:2px dashed #ffd34d;outline-offset:4px}
body.dev .b .rh{display:block;position:absolute;right:-10px;bottom:-10px;width:22px;height:22px;border-radius:50%;background:#ffd34d;border:2px solid #111;cursor:nwse-resize;touch-action:none}
.b .tx[contenteditable=true]{outline:none;cursor:text;background:rgba(255,230,120,.35)}
#bubBar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:40;display:none;gap:6px;align-items:center;padding:6px 8px;border-radius:10px;background:rgba(20,18,24,.95);border:1px solid #444;font:13px "Nanum Gothic";color:#ddd}
body.dev #bubBar.on{display:flex}
#bubBar button,#bubBar select{min-height:36px;min-width:36px;padding:0 8px;border-radius:7px;border:1px solid #555;background:#26222c;color:#eee;font:13px "Nanum Gothic";cursor:pointer}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const KEY='ep1-bub11';const S=JSON.parse(localStorage.getItem(KEY)||'{}');const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const dev=()=>document.body.classList.contains('dev');
const bar=document.createElement('div');bar.id='bubBar';
bar.innerHTML=`<select class="ff">${FONTS.map(([n,v])=>`<option value='${v}'>${n}</option>`).join('')}</select><button data-a="sm">가−</button><button data-a="lg">가+</button><button data-a="bd"><b>굵게</b></button><button data-a="th">말→생각→독백</button><button data-a="rs">원래대로</button><button data-a="del">🗑</button><button data-a="x">✕</button>`;
document.body.appendChild(bar);
let sel=null;
const secs=[...document.querySelectorAll('main > section.p')];
const all=[];const secOf={};
function wrapB(b,id){b.dataset.id=id;const tx=document.createElement('span');tx.className='tx';while(b.firstChild)tx.appendChild(b.firstChild);b.appendChild(tx);
 const rh=document.createElement('span');rh.className='rh';rh.contentEditable='false';b.appendChild(rh);
 b._orig={style:b.getAttribute('style')||'',html:tx.innerHTML};all.push(b);paint(b);hook(b)}
secs.forEach((sec,si)=>{const im=sec.querySelector('img.cand');const base=im?im.dataset.k:'s'+si;secOf[base]=sec;sec.dataset.bk=base;
 sec.querySelectorAll(':scope > .b').forEach((b,bi)=>wrapB(b,base+'#'+bi))});
function addB(id){const o=S[id];const sec=secOf[id.split('+')[0]];if(!sec)return;const b=document.createElement('div');b.className='b'+(o.think?' think':'')+(o.mono?' mono':'');b.textContent=o.text||'';
 b.setAttribute('style','left:30%;top:40%');sec.appendChild(b);wrapB(b,id);return b}
function paint(b){const o=S[b.dataset.id];b.setAttribute('style',b._orig.style);const tx=b.querySelector('.tx');tx.innerHTML=b._orig.html;if(!o)return;
 if(o.hide){b.style.display='none'}
 if(o.think!=null)b.classList.toggle('think',!!o.think);if(o.mono!=null)b.classList.toggle('mono',!!o.mono);
 if(o.l!=null){b.style.left=o.l+'%';b.style.top=o.t+'%';b.style.right='auto';b.style.bottom='auto'}
 if(o.s)b.style.setProperty('--s',o.s);if(o.f)b.style.fontFamily=o.f;if(o.w)b.style.fontWeight=o.w;if(o.text!=null)tx.innerText=o.text}
const rec=b=>S[b.dataset.id]||(S[b.dataset.id]={});
function select(b){if(sel)sel.classList.remove('sel');sel=b;if(b){b.classList.add('sel');const o=S[b.dataset.id]||{};bar.querySelector('.ff').value=o.f||'';bar.classList.add('on')}else bar.classList.remove('on')}
/* 옮기기·크기 */
function hook(b){const tx=b.querySelector('.tx'),rh=b.querySelector('.rh');
 b.addEventListener('pointerdown',e=>{if(!dev()||tx.isContentEditable)return;e.preventDefault();e.stopPropagation();select(b);
  const sec=b.closest('section'),R=sec.getBoundingClientRect(),r=b.getBoundingClientRect();
  const resize=e.target===rh;const sx=e.clientX,sy=e.clientY,l0=r.left-R.left,t0=r.top-R.top,w0=r.width,s0=+(getComputedStyle(b).getPropertyValue('--s')||1)||1;
  b.setPointerCapture(e.pointerId);let moved=false;
  const mv=ev=>{const dxp=ev.clientX-sx,dyp=ev.clientY-sy;if(Math.abs(dxp)+Math.abs(dyp)>3)moved=true;const o=rec(b);
   if(resize){const s=Math.max(.5,Math.min(3,s0*(w0+dxp)/w0));o.s=+s.toFixed(3);b.style.setProperty('--s',o.s)}
   else{o.l=+((l0+dxp)/R.width*100).toFixed(2);o.t=+((t0+dyp)/R.height*100).toFixed(2);b.style.left=o.l+'%';b.style.top=o.t+'%';b.style.right='auto';b.style.bottom='auto'}};
  const up=()=>{b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);if(moved)save()};
  b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)});
 b.addEventListener('click',e=>{if(dev())e.stopPropagation()});
 /* 더블클릭(모바일은 두 번 탭)으로 대사 고치기 */
 let lt=0;const startEdit=()=>{select(b);tx.contentEditable='true';tx.focus();const rg=document.createRange();rg.selectNodeContents(tx);const s=getSelection();s.removeAllRanges();s.addRange(rg)};
 b.addEventListener('dblclick',e=>{if(!dev())return;e.preventDefault();startEdit()});
 b.addEventListener('pointerup',e=>{if(!dev()||e.pointerType==='mouse')return;const n=Date.now();if(n-lt<350)startEdit();lt=n});
 const done=()=>{if(!tx.isContentEditable)return;tx.contentEditable='false';const v=tx.innerText.replace(/\n+$/,'');const o=rec(b);o.text=v;save()};
 tx.addEventListener('blur',done);
 tx.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();tx.blur()}if(e.key==='Escape'){tx.blur()}})}

document.addEventListener('pointerdown',e=>{if(sel&&!e.target.closest('.b')&&!e.target.closest('#bubBar'))select(null)});
bar.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b||!sel)return;const o=rec(sel),a=b.dataset.a;
 if(a==='sm'||a==='lg'){o.s=+Math.max(.5,Math.min(3,(o.s||1)*(a==='lg'?1.1:1/1.1))).toFixed(3);sel.style.setProperty('--s',o.s)}
 else if(a==='bd'){o.w=o.w==='800'?'400':'800';sel.style.fontWeight=o.w}
 else if(a==='rs'){if(S[sel.dataset.id]&&S[sel.dataset.id].add){S[sel.dataset.id]={add:1,text:S[sel.dataset.id].text};paint(sel)}else{delete S[sel.dataset.id];paint(sel)}}
 else if(a==='th'){const cur=sel.classList.contains('mono')?2:sel.classList.contains('think')?1:0,n=(cur+1)%3;o.think=n===1;o.mono=n===2;sel.classList.toggle('think',o.think);sel.classList.toggle('mono',o.mono)}
 else if(a==='del'){if(o.add){delete S[sel.dataset.id];sel.remove()}else{o.hide=1;sel.style.display='none'}select(null);save();return}
 else if(a==='x'){select(null);return}
 save()});
bar.querySelector('.ff').addEventListener('change',e=>{if(!sel)return;const o=rec(sel);o.f=e.target.value;sel.style.fontFamily=o.f;save()});
/* 말풍선 추가 */
Object.keys(S).filter(k=>S[k].add).forEach(addB);
secs.forEach(sec=>{if(sec.getAttribute('aria-label')==='제목')return;const btn=document.createElement('button');btn.type='button';btn.className='addb';btn.textContent='💬+';btn.title='말풍선 추가';sec.appendChild(btn);
 btn.addEventListener('click',e=>{e.stopPropagation();const base=sec.dataset.bk;let n=1;while(S[base+'+'+n])n++;const id=base+'+'+n;S[id]={add:1,text:'대사',l:30,t:40};save();const b=addB(id);select(b);
  const tx=b.querySelector('.tx');tx.contentEditable='true';tx.focus();const rg=document.createRange();rg.selectNodeContents(tx);const sl=getSelection();sl.removeAllRanges();sl.addRange(rg)})});
/* 내보내기: 하단 바에 버튼 */
const cp=document.getElementById('cp');if(cp){const x=document.createElement('button');x.type='button';x.textContent='말풍선 변경 복사';cp.after(x);
 x.addEventListener('click',async()=>{const t='말풍선 변경:\n'+JSON.stringify(S);try{await navigator.clipboard.writeText(t);x.textContent='복사됨'}catch{prompt('말풍선 변경',t)}})}
})();
