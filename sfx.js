/* 효과음 편집 (개발자 모드): 끌어서 옮기기, 크기·회전·색·글꼴, 더블클릭으로 글자 고치기, 삭제, 추가. 이 브라우저에 저장. */
(()=>{
const FONTS=[['기본',''],['블랙한산스','"Black Han Sans"'],['도현','"Do Hyeon"'],['주아','"Jua"'],['동해독도','"East Sea Dokdo"'],['나눔펜','"Nanum Pen Script"'],['개구','"Gaegu"'],['고운돋움','"Gowun Dodum"'],['나눔명조','"Nanum Myeongjo"'],['유지보쿠(일본어)','"Yuji Boku"']];
const COLORS=['#e3243b','#ff9aa8','#ffffff','#111111','#ffd34d','#7fd6ff'];
const css=`
.sfx{transform:var(--pre,) rotate(var(--r,-6deg)) scale(var(--z,1))}
body.dev .sfx{cursor:move;touch-action:none;z-index:5}
body.dev .sfx.sel{outline:2px dashed #ffd34d;outline-offset:6px}
.sfx [contenteditable=true]{outline:none;cursor:text;background:rgba(255,230,120,.35)}
.addf{display:none;position:absolute;left:120px;top:8px;z-index:3;height:40px;padding:0 10px;border-radius:20px;border:1px solid #555;background:rgba(0,0,0,.6);color:#ddd;font-size:15px;cursor:pointer}
body.dev .addf{display:block}
#sfxBar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:40;display:none;flex-wrap:wrap;justify-content:center;gap:6px;align-items:center;max-width:96vw;padding:6px 8px;border-radius:10px;background:rgba(20,18,24,.95);border:1px solid #444;font:13px "Nanum Gothic";color:#ddd}
body.dev #sfxBar.on{display:flex}
#sfxBar button,#sfxBar select{min-height:36px;min-width:36px;padding:0 8px;border-radius:7px;border:1px solid #555;background:#26222c;color:#eee;font:13px "Nanum Gothic";cursor:pointer}
#sfxBar input[type=color]{width:36px;height:36px;padding:0;border:1px solid #555;border-radius:7px;background:none}
#sfxBar i{display:inline-block;width:24px;height:24px;border-radius:50%;border:2px solid #555;cursor:pointer}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const KEY='ep1-sfx5';const S=JSON.parse(localStorage.getItem(KEY)||'{}');const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const dev=()=>document.body.classList.contains('dev');
const bar=document.createElement('div');bar.id='sfxBar';
bar.innerHTML=`<select class="ff">${FONTS.map(([n,v])=>`<option value='${v}'>${n}</option>`).join('')}</select><button data-a="sm">작게</button><button data-a="lg">크게</button><button data-a="rl">↺</button><button data-a="rr">↻</button>${COLORS.map(c=>`<i data-c="${c}" style="background:${c}"></i>`).join('')}<input type="color" class="col" title="색 고르기"><button data-a="rs">원래대로</button><button data-a="del">🗑</button><button data-a="x">✕</button>`;
document.body.appendChild(bar);
let sel=null;const secs=[...document.querySelectorAll('main > section.p')];const secOf={};
const rec=f=>S[f.dataset.id]||(S[f.dataset.id]={});
const baseR=f=>{const v=getComputedStyle(f).getPropertyValue('--r').trim();return v?parseFloat(v):-6};
function paint(f){const o=S[f.dataset.id];f.setAttribute('style',f._orig.style);f.querySelector('.tx').innerHTML=f._orig.html;f.style.display='';if(!o)return;
 if(o.hide){f.style.display='none';return}
 if(o.l!=null){f.style.position='absolute';f.style.left=o.l+'%';f.style.top=o.t+'%';f.style.right='auto';f.style.bottom='auto'}
 if(o.z)f.style.setProperty('--z',o.z);if(o.r!=null)f.style.setProperty('--r',o.r+'deg');
 if(o.c){f.style.color=o.c}if(o.f)f.style.fontFamily=o.f;if(o.text!=null)f.querySelector('.tx').innerText=o.text}
function wrap(f,id){f.dataset.id=id;const it=f.style.transform;if(it){f.style.removeProperty('transform');f.style.setProperty('--pre',it);if(!f.style.getPropertyValue('--r'))f.style.setProperty('--r','0deg')}const tx=document.createElement('span');tx.className='tx';while(f.firstChild)tx.appendChild(f.firstChild);f.appendChild(tx);
 f._orig={style:f.getAttribute('style')||'',html:tx.innerHTML};paint(f);hook(f)}
secs.forEach((sec,si)=>{const im=sec.querySelector('img.cand');const base=im?im.dataset.k:'s'+si;secOf[base]=sec;
 sec.querySelectorAll('.sfx').forEach((f,i)=>wrap(f,base+'~'+i))});
function select(f){if(sel)sel.classList.remove('sel');sel=f;if(f){f.classList.add('sel');const o=S[f.dataset.id]||{};bar.querySelector('.ff').value=o.f||'';bar.classList.add('on');const bb=document.getElementById('bubBar');if(bb)bb.classList.remove('on')}else bar.classList.remove('on')}
function hook(f){const tx=f.querySelector('.tx');
 f.addEventListener('pointerdown',e=>{if(!dev()||tx.isContentEditable)return;e.preventDefault();e.stopPropagation();select(f);
  const sec=f.closest('section'),R=sec.getBoundingClientRect(),r=f.getBoundingClientRect();
  // 회전·확대 전 기준 위치(offset)로 계산
  const sx=e.clientX,sy=e.clientY;const ol=f.offsetLeft,ot=f.offsetTop;f.setPointerCapture(e.pointerId);let moved=false;
  const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;if(!moved)return;const o=rec(f);
   o.l=+((ol+dx)/R.width*100).toFixed(2);o.t=+((ot+dy)/R.height*100).toFixed(2);f.style.position='absolute';f.style.left=o.l+'%';f.style.top=o.t+'%';f.style.right='auto';f.style.bottom='auto'};
  const up=()=>{f.removeEventListener('pointermove',mv);f.removeEventListener('pointerup',up);f.removeEventListener('pointercancel',up);if(moved)save()};
  f.addEventListener('pointermove',mv);f.addEventListener('pointerup',up);f.addEventListener('pointercancel',up)});
 f.addEventListener('click',e=>{if(dev())e.stopPropagation()});
 let lt=0;const startEdit=()=>{select(f);tx.contentEditable='true';tx.focus();const rg=document.createRange();rg.selectNodeContents(tx);const s=getSelection();s.removeAllRanges();s.addRange(rg)};
 f.addEventListener('dblclick',e=>{if(!dev())return;e.preventDefault();e.stopPropagation();startEdit()});
 f.addEventListener('pointerup',e=>{if(!dev()||e.pointerType==='mouse')return;const n=Date.now();if(n-lt<350)startEdit();lt=n});
 tx.addEventListener('blur',()=>{if(!tx.isContentEditable)return;tx.contentEditable='false';rec(f).text=tx.innerText.replace(/\n+$/,'');save()});
 tx.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();tx.blur()}if(e.key==='Escape')tx.blur()})}
document.addEventListener('pointerdown',e=>{if(sel&&!e.target.closest('.sfx')&&!e.target.closest('#sfxBar'))select(null)});
bar.addEventListener('pointerdown',e=>e.stopPropagation());
bar.addEventListener('click',e=>{e.stopPropagation();if(!sel)return;const o=rec(sel);
 const sw=e.target.closest('i[data-c]');if(sw){o.c=sw.dataset.c;sel.style.color=o.c;save();return}
 const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 if(a==='sm'||a==='lg'){o.z=+Math.max(.3,Math.min(5,(o.z||1)*(a==='lg'?1.15:1/1.15))).toFixed(3);sel.style.setProperty('--z',o.z)}
 else if(a==='rl'||a==='rr'){const r=(o.r!=null?o.r:baseR(sel))+(a==='rr'?5:-5);o.r=r;sel.style.setProperty('--r',r+'deg')}
 else if(a==='rs'){const id=sel.dataset.id;if(S[id]&&S[id].add){S[id]={add:1,text:S[id].text,l:S[id].l,t:S[id].t}}else delete S[id];paint(sel)}
 else if(a==='del'){if(o.add){delete S[sel.dataset.id];sel.remove()}else{o.hide=1;sel.style.display='none'}select(null);save();return}
 else if(a==='x'){select(null);return}
 save()});
bar.querySelector('.col').addEventListener('input',e=>{if(!sel)return;const o=rec(sel);o.c=e.target.value;sel.style.color=o.c;save()});
bar.querySelector('.ff').addEventListener('change',e=>{if(!sel)return;const o=rec(sel);o.f=e.target.value;sel.style.fontFamily=o.f;save()});
/* 효과음 추가 */
function addF(id){const o=S[id];const sec=secOf[id.split('*')[0]];if(!sec)return;const f=document.createElement('span');f.className='sfx';f.textContent=o.text||'';
 f.setAttribute('style','position:absolute;left:30%;top:40%');sec.appendChild(f);wrap(f,id);return f}
Object.keys(S).filter(k=>S[k].add).forEach(addF);
secs.forEach(sec=>{if(sec.getAttribute('aria-label')==='제목')return;const base=Object.keys(secOf).find(k=>secOf[k]===sec);
 const btn=document.createElement('button');btn.type='button';btn.className='addf';btn.textContent='💥+';btn.title='효과음 추가';sec.appendChild(btn);
 btn.addEventListener('click',e=>{e.stopPropagation();let n=1;while(S[base+'*'+n])n++;const id=base+'*'+n;S[id]={add:1,text:'쾅',l:30,t:40};save();const f=addF(id);select(f);
  const tx=f.querySelector('.tx');tx.contentEditable='true';tx.focus();const rg=document.createRange();rg.selectNodeContents(tx);const sl=getSelection();sl.removeAllRanges();sl.addRange(rg)})});
})();
