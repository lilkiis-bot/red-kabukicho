/* 컷 다듬기 편집기: 브러시·지우개(내가 그린 것만)·스포이드·색 조정. 저장은 이 브라우저(IndexedDB)에. */
(()=>{
const css=`
.p img.ov{position:absolute;left:0;top:0;width:100%;height:auto;pointer-events:none;display:none}
.p img.ov.on{display:block}
.edit{position:absolute;right:56px;top:8px;z-index:3;width:40px;height:40px;border-radius:50%;border:1px solid #555;background:rgba(0,0,0,.6);color:#ccc;font-size:18px;line-height:1;cursor:pointer}
body:not(.dev) .edit{display:none!important}
#artEd{position:fixed;inset:0;z-index:50;background:#141218;display:none;flex-direction:column;color:#eee;font:14px "Nanum Gothic",sans-serif;user-select:none;-webkit-user-select:none}
#artEd.on{display:flex}
#artEd .top,#artEd .tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px;background:#1d1a22;border-bottom:1px solid #2c2833}
#artEd .tools{border-top:1px solid #2c2833;border-bottom:0}
#artEd button,#artEd select{min-height:38px;min-width:38px;padding:0 10px;border-radius:8px;border:1px solid #444;background:#26222c;color:#eee;font:14px "Nanum Gothic";cursor:pointer}
#artEd button.on{border-color:#ffd34d;background:#3a2e00;color:#ffe9a0}
#artEd button.pri{border-color:#e3243b;background:#3a0b14;color:#ffd5db;font-weight:700}
#artEd .sp{flex:1}
#artEd .stage{flex:1;overflow:auto;position:relative;background:#0b0a0d}
#artEd .wrap{position:relative;margin:8px auto;touch-action:none}
#artEd .wrap.hand{touch-action:auto;cursor:grab}
#artEd .wrap canvas{position:absolute;left:0;top:0;width:100%;height:100%}
#artEd label{display:flex;align-items:center;gap:4px;font-size:12px;color:#bbb}
#artEd input[type=range]{width:90px}
#artEd input.sz{width:140px}
#artEd input[type=color]{width:42px;height:38px;border:0;background:none;padding:0}
#artEd .sw{display:flex;gap:4px}
#artEd .sw i{width:22px;height:22px;border-radius:50%;border:1px solid #666;display:block;cursor:pointer}
#artEd .adj{display:none;flex-wrap:wrap;gap:10px;padding:8px;background:#1d1a22;border-top:1px solid #2c2833}
#artEd .adj.on{display:flex}
#artEd .cur{position:absolute;pointer-events:none;border:1px solid rgba(255,255,255,.8);box-shadow:0 0 0 1px rgba(0,0,0,.6);border-radius:50%;transform:translate(-50%,-50%);display:none}
#artEd .ttl{font-weight:700;color:#ffd5db}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---- 저장소 ---- */
let dbp;const db=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('ep1-art',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const get=async k=>{const d=await db();return new Promise(r=>{const q=d.transaction('a').objectStore('a').get(k);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})};
const put=async(k,v)=>{const d=await db();return new Promise(r=>{const t=d.transaction('a','readwrite');t.objectStore('a').put(v,k);t.oncomplete=()=>r()})};
const DEF={b:100,c:100,s:100,h:0,f:0};
const fstr=a=>{a=a||DEF;return `brightness(${a.b}%) contrast(${a.c}%) saturate(${a.s}%) hue-rotate(${a.h}deg)`};
const fileOf=im=>decodeURIComponent((im.getAttribute('src')||'').split('/').pop());

/* ---- 페이지 위에 다듬은 결과 보여주기 ---- */
const urls=new Map();
async function apply(im){const f=fileOf(im),ov=im.parentElement.querySelector('img.ov');const r=await get(f);
 if(fileOf(im)!==f)return;
 im.style.filter=r&&r.adj?fstr(r.adj):'';im.style.transform=r&&r.adj&&r.adj.f?'scaleX(-1)':'';
 if(urls.has(ov)){URL.revokeObjectURL(urls.get(ov));urls.delete(ov)}
 if(r&&r.draw){const u=URL.createObjectURL(r.draw);urls.set(ov,u);ov.src=u;ov.classList.add('on')}else{ov.removeAttribute('src');ov.classList.remove('on')}}
document.querySelectorAll('img.cand').forEach(im=>{const sec=im.closest('section');
 const ov=document.createElement('img');ov.className='ov';ov.alt='';im.after(ov);
 const b=document.createElement('button');b.type='button';b.className='edit';b.textContent='✏';b.title='이 컷 다듬기';sec.appendChild(b);
 b.addEventListener('click',e=>{e.stopPropagation();openEd(im)});
 new MutationObserver(()=>apply(im)).observe(im,{attributes:true,attributeFilter:['src']});apply(im)});

/* ---- 편집기 ---- */
const ed=document.createElement('div');ed.id='artEd';ed.innerHTML=`
<div class="top"><button data-a="cancel">취소</button><span class="ttl"></span><span class="sp"></span>
<button data-a="undo" title="뒤로 (두 손가락 탭)">↶ 뒤로</button><button data-a="redo" title="앞으로">↷ 앞으로</button>
<button data-a="zo">−</button><span class="zl">100%</span><button data-a="zi">+</button>
<button data-a="clear">그림 지우기</button><button data-a="dl">PNG 저장</button><button data-a="save" class="pri">저장</button></div>
<div class="stage"><div class="wrap"><canvas class="cb"></canvas><canvas class="cd"></canvas><canvas class="cs"></canvas><div class="cur"></div></div></div>
<div class="adj">
<label>밝기<input type="range" data-j="b" min="30" max="200" value="100"></label>
<label>대비<input type="range" data-j="c" min="30" max="200" value="100"></label>
<label>채도<input type="range" data-j="s" min="0" max="250" value="100"></label>
<label>색조<input type="range" data-j="h" min="-180" max="180" value="0"></label>
<button data-a="adjreset">조정 초기화</button></div>
<div class="tools">
<button data-t="brush" class="on">🖌 브러시</button><button data-t="erase">🧽 지우개</button><button data-t="pick">💧 스포이드</button><button data-t="hand">✋ 이동</button><button data-a="adj">🎨 색 조정</button><button data-a="flip">↔ 좌우 반전</button>
<select class="pre" title="브러시 종류"><option value="pen">펜</option><option value="brush" selected>붓</option><option value="air">에어브러시</option><option value="marker">마커(곱하기)</option><option value="glow">빛(스크린)</option></select>
<input type="color" class="col" value="#e3243b"><span class="sw"></span>
<label>크기<button data-a="szm">−</button><input type="range" class="sz" min="1" max="160" value="14"><button data-a="szp">+</button><b class="szv">14</b></label>
<label>불투명<input type="range" class="op" min="5" max="100" value="90"></label>
<label>부드럽게<input type="range" class="so" min="0" max="40" value="1"></label>
<label>합성<select class="bl"><option value="source-over">보통</option><option value="multiply">곱하기</option><option value="screen">스크린</option><option value="overlay">오버레이</option><option value="color">색상</option></select></label>
<label><input type="checkbox" class="pr" checked>필압</label>
</div>`;
document.body.appendChild(ed);
const $=s=>ed.querySelector(s),stage=$('.stage'),wrap=$('.wrap'),cb=$('.cb'),cd=$('.cd'),cs=$('.cs'),cur=$('.cur');
const bx=cb.getContext('2d'),dx=cd.getContext('2d'),sx=cs.getContext('2d');
let W=0,H=0,file='',img=null,adj={...DEF},tool='brush',zoom=1,fitW=0,undo=[],redo=[],dirty=false;
const PRE={pen:{sz:4,op:100,so:0,bl:'source-over'},brush:{sz:14,op:90,so:1,bl:'source-over'},air:{sz:70,op:22,so:22,bl:'source-over'},marker:{sz:26,op:55,so:0,bl:'multiply'},glow:{sz:30,op:60,so:10,bl:'screen'}};
const swatches=JSON.parse(localStorage.getItem('ep1-sw')||'["#e3243b","#111111","#ffffff","#8a0f1f","#f3d2c1","#2b2f4a"]');
function drawSw(){$('.sw').innerHTML='';swatches.slice(0,8).forEach(c=>{const i=document.createElement('i');i.style.background=c;i.title=c;i.onclick=()=>{$('.col').value=c};$('.sw').appendChild(i)})}
function addSw(c){const k=swatches.indexOf(c);if(k>=0)swatches.splice(k,1);swatches.unshift(c);swatches.length=Math.min(swatches.length,8);localStorage.setItem('ep1-sw',JSON.stringify(swatches));drawSw()}
drawSw();
function setZoom(z){zoom=Math.max(.5,Math.min(6,z));const w=Math.round(fitW*zoom);wrap.style.width=w+'px';wrap.style.height=Math.round(w*H/W)+'px';$('.zl').textContent=Math.round(zoom*100)+'%'}
function paintBase(){bx.clearRect(0,0,W,H);bx.drawImage(img,0,0,W,H);cb.style.filter=fstr(adj);cb.style.transform=adj.f?'scaleX(-1)':''}
/* 색 조정을 픽셀에 직접 적용 (사파리 포함 어디서나 같게) */
function adjPixels(id,a){const d=id.data,B=a.b/100,C=a.c/100,S=a.s/100,h=a.h*Math.PI/180,co=Math.cos(h),si=Math.sin(h);
 const m=[.213+.787*co-.213*si,.715-.715*co-.715*si,.072-.072*co+.928*si,.213-.213*co+.143*si,.715+.285*co+.140*si,.072-.072*co-.283*si,.213-.213*co-.787*si,.715-.715*co+.715*si,.072+.928*co+.072*si];
 const sm=[.213+.787*S,.715-.715*S,.072-.072*S,.213-.213*S,.715+.285*S,.072-.072*S,.213-.213*S,.715-.715*S,.072+.928*S];
 for(let i=0;i<d.length;i+=4){let r=d[i]/255*B,g=d[i+1]/255*B,b=d[i+2]/255*B;r=(r-.5)*C+.5;g=(g-.5)*C+.5;b=(b-.5)*C+.5;
  let r2=sm[0]*r+sm[1]*g+sm[2]*b,g2=sm[3]*r+sm[4]*g+sm[5]*b,b2=sm[6]*r+sm[7]*g+sm[8]*b;
  r=m[0]*r2+m[1]*g2+m[2]*b2;g=m[3]*r2+m[4]*g2+m[5]*b2;b=m[6]*r2+m[7]*g2+m[8]*b2;
  d[i]=Math.max(0,Math.min(255,r*255));d[i+1]=Math.max(0,Math.min(255,g*255));d[i+2]=Math.max(0,Math.min(255,b*255))}return id}
function merged(){const t=document.createElement('canvas');t.width=W;t.height=H;const c=t.getContext('2d');c.save();if(adj.f){c.translate(W,0);c.scale(-1,1)}c.drawImage(img,0,0,W,H);c.restore();
 const same=adj.b===100&&adj.c===100&&adj.s===100&&adj.h===0;if(!same)c.putImageData(adjPixels(c.getImageData(0,0,W,H),adj),0,0);c.drawImage(cd,0,0);return t}
async function openEd(im){W=0;file=fileOf(im);img=new Image();img.src=im.getAttribute('src');await img.decode().catch(()=>{});
 W=img.naturalWidth;H=img.naturalHeight;[cb,cd,cs].forEach(c=>{c.width=W;c.height=H});
 const r=await get(file);adj={...DEF,...(r&&r.adj||{})};
 ed.querySelectorAll('[data-j]').forEach(s=>s.value=adj[s.dataset.j]);
 paintBase();dx.clearRect(0,0,W,H);sx.clearRect(0,0,W,H);
 if(r&&r.draw){const bm=await createImageBitmap(r.draw);dx.drawImage(bm,0,0)}
 undo=[];redo=[];dirty=false;$('.ttl').textContent=file;
 ed.classList.add('on');document.body.style.overflow='hidden';
 fitW=Math.min(stage.clientWidth-16,(stage.clientHeight-16)*W/H);if(fitW<200)fitW=stage.clientWidth-16;setZoom(1);setTool('brush')}
function close(){ed.classList.remove('on');document.body.style.overflow=''}
function setTool(t){tool=t;ed.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));wrap.classList.toggle('hand',t==='hand');cur.style.display='none'}
const snap=()=>{undo.push(dx.getImageData(0,0,W,H));if(undo.length>40)undo.shift();redo=[];dirty=true};

/* 획 그리기 */
let down=false,last=null,pid=null;
const pt=e=>{const r=wrap.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height,p:(e.pointerType==='pen'&&$('.pr').checked)?Math.max(.08,e.pressure||.5):1}};
const scale=()=>W/wrap.getBoundingClientRect().width;
let dab=null;
function makeDab(size,soft,col){const r=Math.ceil(size/2)+1,c=document.createElement('canvas');c.width=c.height=r*2;const x=c.getContext('2d');
 const g=x.createRadialGradient(r,r,0,r,r,r);const hard=Math.max(0,1-soft/40);g.addColorStop(0,col);g.addColorStop(Math.min(.99,hard),col);g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,r*2,r*2);return c}
function dabs(ctx,a,b,size){const step=Math.max(1,size*.12),L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(L/step));
 for(let i=1;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,p=a.p+(b.p-a.p)*t,s=Math.max(1,size*p);ctx.globalAlpha=.35;ctx.drawImage(dab,x-s/2,y-s/2,s,s)}ctx.globalAlpha=1}
function seg(ctx,a,b,size){if(ctx===sx&&dab)return dabs(ctx,a,b,size);ctx.lineCap='round';ctx.lineJoin='round';const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/Math.max(1,size/4)));
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,pa=a.p+(b.p-a.p)*t0;ctx.lineWidth=Math.max(.5,size*pa);ctx.beginPath();ctx.moveTo(a.x+(b.x-a.x)*t0,a.y+(b.y-a.y)*t0);ctx.lineTo(a.x+(b.x-a.x)*t1,a.y+(b.y-a.y)*t1);ctx.stroke()}}
function hex(r,g,b){return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('')}
function pick(p){const c=merged().getContext('2d');
 const d=c.getImageData(Math.min(W-1,Math.max(0,p.x|0)),Math.min(H-1,Math.max(0,p.y|0)),1,1).data;const h=hex(d[0],d[1],d[2]);$('.col').value=h;addSw(h)}
wrap.addEventListener('pointerdown',e=>{if(tool==='hand'||!W||g)return;e.preventDefault();const p=pt(e);
 if(tool==='pick'){pick(p);setTool('brush');return}
 if(down)return;down=true;pid=e.pointerId;wrap.setPointerCapture(pid);snap();last=p;
 const size=+$('.sz').value;
 if(tool==='erase'){dx.save();dx.globalCompositeOperation='destination-out';dx.strokeStyle='#000';dx.globalAlpha=+$('.op').value/100;seg(dx,p,{...p,x:p.x+.01},size);dx.restore()}
 else{sx.clearRect(0,0,W,H);sx.strokeStyle=$('.col').value;cs.style.opacity=+$('.op').value/100;const so=+$('.so').value;dab=so?makeDab(size,so,$('.col').value):null;cs.style.mixBlendMode=$('.bl').value==='source-over'?'normal':$('.bl').value;seg(sx,p,{...p,x:p.x+.01},size)}});
wrap.addEventListener('pointermove',e=>{const r=wrap.getBoundingClientRect();
 if(tool==='brush'||tool==='erase'){const s=+$('.sz').value/scale();cur.style.display='block';cur.style.width=cur.style.height=s+'px';cur.style.left=(e.clientX-r.left)+'px';cur.style.top=(e.clientY-r.top)+'px'}
 if(!down||e.pointerId!==pid||g)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];const size=+$('.sz').value;
 for(const ev of evs){const p=pt(ev);
  if(tool==='erase'){dx.save();dx.globalCompositeOperation='destination-out';dx.strokeStyle='#000';dx.globalAlpha=+$('.op').value/100;seg(dx,last,p,size);dx.restore()}
  else seg(sx,last,p,size);last=p}});
wrap.addEventListener('pointerleave',()=>{cur.style.display='none'});
function end(e){if(!down||(e&&e.pointerId!==pid))return;down=false;
 if(tool==='brush'){dx.save();dx.globalAlpha=+$('.op').value/100;dx.globalCompositeOperation=$('.bl').value;dx.drawImage(cs,0,0);dx.restore();sx.clearRect(0,0,W,H);addSw($('.col').value)}}
wrap.addEventListener('pointerup',end);wrap.addEventListener('pointercancel',end);

/* 휠로 확대(위=확대, 아래=축소), 커서 위치 기준 */
function zoomAt(z,cx,cy){const r=wrap.getBoundingClientRect(),fx=(cx-r.left)/r.width,fy=(cy-r.top)/r.height;setZoom(z);const r2=wrap.getBoundingClientRect();stage.scrollLeft+=r2.left+fx*r2.width-cx;stage.scrollTop+=r2.top+fy*r2.height-cy}
stage.addEventListener('wheel',e=>{if(!W)return;e.preventDefault();zoomAt(zoom*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY)},{passive:false});
/* 두 손가락: 벌리기=확대, 끌기=이동, 짧게 탭=뒤로 */
const T=new Map();let g=null;
wrap.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;T.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(T.size===2){if(down){down=false;sx.clearRect(0,0,W,H);if(undo.length)dx.putImageData(undo.pop(),0,0)}
  const [a,b]=[...T.values()];g={t:Date.now(),moved:false,d0:Math.hypot(a.x-b.x,a.y-b.y),z0:zoom,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2}}},true);
wrap.addEventListener('pointermove',e=>{if(!T.has(e.pointerId))return;T.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(g&&T.size===2){const [a,b]=[...T.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;
  if(Math.abs(d-g.d0)>12||Math.hypot(cx-g.cx,cy-g.cy)>12)g.moved=true;
  if(g.moved){zoomAt(g.z0*d/g.d0,cx,cy);stage.scrollLeft-=cx-g.cx;stage.scrollTop-=cy-g.cy;g.cx=cx;g.cy=cy}}},true);
const tup=e=>{if(!T.has(e.pointerId))return;T.delete(e.pointerId);
 if(g&&T.size===0){if(!g.moved&&Date.now()-g.t<400)ed.querySelector('[data-a=undo]').click();g=null}};
wrap.addEventListener('pointerup',tup,true);wrap.addEventListener('pointercancel',tup,true);
/* 버튼들 */
ed.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
 if(b.dataset.t){setTool(b.dataset.t);return}
 const a=b.dataset.a;
 if(a==='cancel'){close()}
 else if(a==='undo'&&undo.length){redo.push(dx.getImageData(0,0,W,H));dx.putImageData(undo.pop(),0,0);dirty=true}
 else if(a==='redo'&&redo.length){undo.push(dx.getImageData(0,0,W,H));dx.putImageData(redo.pop(),0,0);dirty=true}
 else if(a==='szm'||a==='szp'){const v=+$('.sz').value,n=a==='szp'?Math.min(160,Math.round(v*1.25)+1):Math.max(1,Math.round(v/1.25));$('.sz').value=n;$('.szv').textContent=n}
 else if(a==='zi')setZoom(zoom*1.25);else if(a==='zo')setZoom(zoom/1.25);
 else if(a==='flip'){undo=[];redo=[];dirty=true;const t=document.createElement('canvas');t.width=W;t.height=H;const c=t.getContext('2d');c.translate(W,0);c.scale(-1,1);c.drawImage(cd,0,0);dx.clearRect(0,0,W,H);dx.drawImage(t,0,0);adj.f=adj.f?0:1;paintBase()}
 else if(a==='clear'){snap();dx.clearRect(0,0,W,H)}
 else if(a==='adj')$('.adj').classList.toggle('on'),b.classList.toggle('on');
 else if(a==='adjreset'){adj={...DEF,f:adj.f};ed.querySelectorAll('[data-j]').forEach(s=>s.value=adj[s.dataset.j]);paintBase();dirty=true}
 else if(a==='dl'){const t=merged();
  t.toBlob(bl=>{const u=URL.createObjectURL(bl),l=document.createElement('a');l.href=u;l.download=file.replace(/\.\w+$/,'')+'_다듬음.png';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},'image/png')}
 else if(a==='save'){await saveClose()}});
async function saveClose(){if(!W){close();return}const empty=!dx.getImageData(0,0,W,H).data.some((v,i)=>i%4===3&&v);
  const blob=empty?null:await new Promise(r=>cd.toBlob(r,'image/png'));
  const same=adj.b===100&&adj.c===100&&adj.s===100&&adj.h===0&&!adj.f;
  await put(file,(blob||!same)?{draw:blob,adj}:null);
  document.querySelectorAll('img.cand').forEach(im=>{if(fileOf(im)===file)apply(im)});dirty=false;close()}
ed.querySelectorAll('[data-j]').forEach(s=>s.addEventListener('input',()=>{adj[s.dataset.j]=+s.value;paintBase();dirty=true}));
$('.pre').addEventListener('change',e=>{const p=PRE[e.target.value];$('.sz').value=p.sz;$('.op').value=p.op;$('.so').value=p.so;$('.bl').value=p.bl;$('.szv').textContent=p.sz;setTool('brush')});
$('.sz').addEventListener('input',e=>$('.szv').textContent=e.target.value);
/* 편집기 안의 탭은 개발자 모드 6번 탭에 세지 않게 */
ed.addEventListener('click',e=>e.stopPropagation());
document.addEventListener('keydown',e=>{if(!ed.classList.contains('on'))return;
 if(e.key==='Escape'){e.preventDefault();saveClose().then(()=>document.body.classList.remove('dev'));return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();ed.querySelector(e.shiftKey?'[data-a=redo]':'[data-a=undo]').click()}
 else if(e.key==='b')setTool('brush');else if(e.key==='e')setTool('erase');else if(e.key==='i')setTool('pick');else if(e.key===' ')setTool('hand');
 else if(e.key==='['){$('.sz').value=Math.max(1,+$('.sz').value-2);$('.szv').textContent=$('.sz').value}else if(e.key===']'){$('.sz').value=+$('.sz').value+2;$('.szv').textContent=$('.sz').value}});
})();
