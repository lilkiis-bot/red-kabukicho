/* 변경사항 전체 복사: ★코멘트·삭제·말풍선·그림(합친 JPG)을 한 번에 */
(()=>{
const cp=document.getElementById('cp');if(!cp)return;
cp.style.display='none';cp.nextElementSibling&&cp.nextElementSibling.textContent==='말풍선 변경 복사'&&(cp.nextElementSibling.style.display='none');
const x=document.createElement('button');x.type='button';x.textContent='변경사항 전체 복사';cp.after(x);
const J=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch{return{}}};
const DEF={b:100,c:100,s:100,h:0,f:0};
function adjPixels(id,a){const d=id.data,B=a.b/100,C=a.c/100,S=a.s/100,h=a.h*Math.PI/180,co=Math.cos(h),si=Math.sin(h);
 const m=[.213+.787*co-.213*si,.715-.715*co-.715*si,.072-.072*co+.928*si,.213-.213*co+.143*si,.715+.285*co+.140*si,.072-.072*co-.283*si,.213-.213*co-.787*si,.715-.715*co+.715*si,.072+.928*co+.072*si];
 const sm=[.213+.787*S,.715-.715*S,.072-.072*S,.213-.213*S,.715+.285*S,.072-.072*S,.213-.213*S,.715-.715*S,.072+.928*S];
 for(let i=0;i<d.length;i+=4){let r=d[i]/255*B,g=d[i+1]/255*B,b=d[i+2]/255*B;r=(r-.5)*C+.5;g=(g-.5)*C+.5;b=(b-.5)*C+.5;
  let r2=sm[0]*r+sm[1]*g+sm[2]*b,g2=sm[3]*r+sm[4]*g+sm[5]*b,b2=sm[6]*r+sm[7]*g+sm[8]*b;
  r=m[0]*r2+m[1]*g2+m[2]*b2;g=m[3]*r2+m[4]*g2+m[5]*b2;b=m[6]*r2+m[7]*g2+m[8]*b2;
  d[i]=Math.max(0,Math.min(255,r*255));d[i+1]=Math.max(0,Math.min(255,g*255));d[i+2]=Math.max(0,Math.min(255,b*255))}return id}
const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
function allArt(){return new Promise(res=>{const q=indexedDB.open('ep1-art',1);q.onupgradeneeded=()=>q.result.createObjectStore('a');
 q.onerror=()=>res([]);q.onsuccess=()=>{const d=q.result,out=[];let t;try{t=d.transaction('a')}catch{res([]);return}
  const c=t.objectStore('a').openCursor();c.onsuccess=()=>{const k=c.result;if(k){out.push([k.key,k.value]);k.continue()}else res(out)};c.onerror=()=>res(out)}})}
async function bake(file,v){const a=Object.assign({},DEF,v.adj||{});const same=a.b===100&&a.c===100&&a.s===100&&a.h===0&&!a.f;if(same&&!v.draw)return null;
 const im=await load('img/'+file);if(!im)return null;const W=im.naturalWidth,H=im.naturalHeight;
 const t=document.createElement('canvas');t.width=W;t.height=H;const c=t.getContext('2d');c.save();if(a.f){c.translate(W,0);c.scale(-1,1)}c.drawImage(im,0,0,W,H);c.restore();
 if(!(a.b===100&&a.c===100&&a.s===100&&a.h===0))c.putImageData(adjPixels(c.getImageData(0,0,W,H),a),0,0);
 if(v.draw){const u=URL.createObjectURL(v.draw);const o=await load(u);URL.revokeObjectURL(u);if(o)c.drawImage(o,0,0,W,H)}
 return t.toDataURL('image/jpeg',.88)}
x.addEventListener('click',async()=>{x.textContent='모으는 중…';
 const notes=J('ep1-notes'),del=J('ep1-del6'),bub=J('ep1-bub12');
 const keys=[...document.querySelectorAll('img.cand')].map(im=>im.dataset.k);
 const star=keys.filter(k=>notes[k]&&notes[k].s).map(k=>'★'+k+': '+(notes[k].c||'').trim());
 const shown=new Set([...document.querySelectorAll('img.cand')].map(im=>decodeURIComponent((im.getAttribute('src')||'').split('/').pop())));
 const art={};for(const [f,v] of await allArt()){if(!v||!shown.has(f))continue;const d=await bake(f,v);if(d)art[f]=d}
 let t='변경사항 전체';const pk=window.__picks?window.__picks():[];if(pk.length)t+='\n\n고른 후보: '+pk.join(', ');if(star.length)t+='\n\n'+star.join('\n');const dl=Object.keys(del);if(dl.length)t+='\n\n삭제: '+dl.join(', ');
 if(Object.keys(bub).length)t+='\n\n말풍선 변경:\n'+JSON.stringify(bub);
 const sfx=J('ep1-sfx6');if(Object.keys(sfx).length)t+='\n\n효과음 변경:\n'+JSON.stringify(sfx);
 const an=Object.keys(art);if(an.length)t+='\n\n그림 ('+an.join(', ')+'):\n'+JSON.stringify(art);
 const file=()=>{const b=new Blob([t],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='ep1-변경사항.txt';document.body.appendChild(a);a.click();a.remove()};
 const big=t.length>300000||an.length>0;if(big)file();
 try{await navigator.clipboard.writeText(t);x.textContent=big?'그림이 있어 파일로 저장했어요. 파일을 올려 주세요':'복사됨'}catch{if(!big)file();x.textContent='파일로 저장됨 (ep1-변경사항.txt)'}
 setTimeout(()=>x.textContent='변경사항 전체 복사',4000)});
})();
/* 후보 바꾸기(개발자 모드): 사진을 누르면 data-list 후보가 차례로 바뀜. 고른 번호는 이 브라우저에 저장 */
(()=>{
const PK='ep1-pick6';const P=JSON.parse(localStorage.getItem(PK)||'{}');
const st=document.createElement('style');st.textContent=`.pk{display:none;position:absolute;left:8px;bottom:8px;z-index:3;padding:3px 9px;border-radius:12px;background:rgba(0,0,0,.7);color:#ffd34d;font:700 13px "Nanum Gothic";pointer-events:none}body.dev .pk{display:block}body.dev img.cand{cursor:pointer}`;document.head.appendChild(st);
document.querySelectorAll('img.cand').forEach(im=>{const L=im.dataset.list.split(',');if(L.length<2)return;const k=im.dataset.k;
 const pk=document.createElement('span');pk.className='pk';im.closest('section').appendChild(pk);
 const show=()=>{const i=(P[k]||0)%L.length;im.src='img/'+L[i];pk.textContent=(i+1)+' / '+L.length};show();
 im.addEventListener('click',e=>{if(!document.body.classList.contains('dev'))return;e.stopPropagation();P[k]=((P[k]||0)+1)%L.length;if(!P[k])delete P[k];localStorage.setItem(PK,JSON.stringify(P));show()})});
const bar=document.querySelector('.bar');if(bar){const v=document.createElement('button');v.type='button';v.textContent='감상 모드로';bar.appendChild(v);v.addEventListener('click',e=>{e.stopPropagation();document.body.classList.remove('dev')})}
window.__picks=()=>{const out=[];document.querySelectorAll('img.cand').forEach(im=>{const k=im.dataset.k;if(P[k])out.push(k+' '+(P[k]+1)+'번')});return out};
})();
