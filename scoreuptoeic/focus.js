// Đồng hồ tập trung kiểu "trồng cây": nút nổi ở góc màn hình, chọn loại cây và số phút, cây lớn dần theo thời gian.
// Rời trang quá lâu (nếu bật chế độ nghiêm túc) thì cây héo. Trạng thái lưu trong trình duyệt nên đổi trang hay tải lại vẫn chạy tiếp.
// Nạp sau game.js (dùng sfx), trước vocab.js.
const TREES=[['pine','Cây thông'],['apple','Cây táo'],['sakura','Hoa anh đào'],['cactus','Xương rồng'],['bamboo','Cây tre'],['sun','Hướng dương']];
const FMIN=[10,15,25,45,60],FKEY='scoreup-focus',AWAY=15;
let FS=(()=>{try{return JSON.parse(localStorage.getItem(FKEY)||'null')}catch{return null}})()||{st:'idle',sp:'pine',min:25,strict:true,mini:false,open:false};
const fsave=()=>{try{localStorage.setItem(FKEY,JSON.stringify(FS))}catch{}};
const gKeyF=()=>'scoreup-garden-'+(user?.id||'khach');
const garden=()=>{try{return JSON.parse(localStorage.getItem(gKeyF())||'[]')}catch{return []}};
const plant=(ok)=>{const G=garden();G.push({s:FS.sp,m:FS.min,d:new Date().toISOString(),ok});try{localStorage.setItem(gKeyF(),JSON.stringify(G.slice(-500)))}catch{}};
const left=()=>FS.st=='run'?Math.max(0,(FS.end-Date.now())/1000):FS.st=='pause'?FS.rest:FS.min*60;
const prog=()=>FS.st=='done'?1:FS.st=='dead'?(FS.p||.5):1-left()/(FS.min*60);
const mmss=s=>{s=Math.ceil(s);return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};

// Vẽ cây: p từ 0 (hạt mầm) đến 1 (cây trưởng thành); dead = cây héo
function treeSVG(sp,p,dead,size=160){p=Math.max(0,Math.min(1,p));const g=Math.max(.18,p),c=dead?{l:'#a39a86',d:'#857c69',t:'#7a6a55',f:'#b8ae99',x:'#9c927c'}:null;
 const leaf=c?c.l:'#4caf6a',dark=c?c.d:'#2e8a4e',trunk=c?c.t:'#8a5a34';let body='';
 if(p<.12){body=`<path d="M60 96v-10" stroke="${dark}" stroke-width="3" stroke-linecap="round"/><path d="M60 88c-8-2-12-8-12-14 8 0 12 6 12 14Z" fill="${leaf}"/><path d="M60 86c6-2 10-8 10-13-7 0-10 6-10 13Z" fill="${dark}"/>`}
 else{const s=`transform="translate(60 98) scale(${g}) translate(-60 -98)"`;
  if(sp=='pine')body=`<g ${s}><rect x="56" y="76" width="8" height="22" rx="2" fill="${trunk}"/><path d="M60 14 34 52h52Z" fill="${dark}"/><path d="M60 30 28 70h64Z" fill="${leaf}"/><path d="M60 46 24 86h72Z" fill="${dark}"/>${p>.95&&!dead?'<circle cx="60" cy="14" r="3.5" fill="#f2b33d"/>':''}</g>`;
  else if(sp=='apple')body=`<g ${s}><path d="M56 98V66c0-4-6-10-10-12M64 98V64c0-4 6-9 9-10" stroke="${trunk}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="60" cy="44" r="28" fill="${leaf}"/><circle cx="42" cy="56" r="16" fill="${dark}"/><circle cx="78" cy="56" r="16" fill="${dark}"/><circle cx="60" cy="34" r="16" fill="${c?c.x:'#5cc07a'}"/>${p>.75&&!dead?[[48,40],[70,32],[76,58],[52,60],[62,48]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#e0505f"/>`).join(''):''}</g>`;
  else if(sp=='sakura')body=`<g ${s}><path d="M60 98V62M60 74 44 58M60 68l18-14" stroke="${c?c.t:'#6b4632'}" stroke-width="6" fill="none" stroke-linecap="round"/>${[[60,40,22],[38,52,15],[82,48,16],[48,30,13],[74,30,13]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c?(i%2?c.l:c.f):i%2?'#f6a6c1':'#fbc4d6'}"/>`).join('')}${p>.8&&!dead?[[52,44],[66,36],[40,54],[80,50],[60,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join(''):''}</g>`;
  else if(sp=='cactus')body=`<g ${s}><rect x="50" y="34" width="20" height="64" rx="10" fill="${leaf}"/>${p>.4?`<path d="M50 70h-8a6 6 0 0 1-6-6V52" stroke="${leaf}" stroke-width="10" fill="none" stroke-linecap="round"/>`:''}${p>.6?`<path d="M70 62h8a6 6 0 0 0 6-6V44" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/>`:''}<path d="M56 44v40M64 40v44" stroke="${dark}" stroke-width="1.5" opacity=".5"/>${p>.9&&!dead?'<circle cx="60" cy="32" r="6" fill="#ee7680"/><circle cx="60" cy="32" r="2.5" fill="#f2b33d"/>':''}</g>`;
  else if(sp=='bamboo')body=`<g ${s}>${[[50,26],[62,16],[72,34]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="7" height="${98-y}" rx="3" fill="${i==1?dark:leaf}"/>${[0,1,2,3].map(k=>`<rect x="${x-1}" y="${y+12+k*18}" width="9" height="3" rx="1" fill="${c?c.t:'#2a6f3f'}"/>`).join('')}`).join('')}<path d="M57 30c10-8 18-8 24-6-8 6-16 8-24 6ZM50 40c-10-6-16-4-22 0 8 4 14 4 22 0ZM79 46c8-6 14-6 18-4-6 5-12 6-18 4Z" fill="${leaf}"/></g>`;
  else body=`<g ${s}><path d="M60 98V40" stroke="${dark}" stroke-width="5" stroke-linecap="round"/><path d="M60 78c-14 0-22-8-24-16 12-2 20 4 24 16ZM60 66c14 0 22-8 24-16-12-2-20 4-24 16Z" fill="${leaf}"/>${p>.7?`<g>${Array.from({length:12},(_,i)=>`<ellipse cx="60" cy="22" rx="5" ry="11" fill="${c?c.f:'#f7c530'}" transform="rotate(${i*30} 60 34)"/>`).join('')}<circle cx="60" cy="34" r="10" fill="${c?c.t:'#7a4a1c'}"/></g>`:`<circle cx="60" cy="38" r="6" fill="${leaf}"/>`}</g>`}
 return `<svg viewBox="0 0 120 112" width="${size}" height="${size*112/120}" aria-hidden="true"><ellipse cx="60" cy="100" rx="38" ry="8" fill="${dead?'#b9ae96':'#8a6a45'}"/><ellipse cx="60" cy="98" rx="34" ry="6" fill="${dead?'#cfc5ad':'#a77d50'}"/>${body}</svg>`}

// Nút nổi và bảng điều khiển
const fbox=document.createElement('div');fbox.id='focus';document.body.append(fbox);
function fdraw(){const st=FS.st,run=st=='run'||st=='pause',sp=TREES.find(t=>t[0]==FS.sp)||TREES[0],G=garden(),td=new Date().toDateString(),today=G.filter(x=>x.ok&&new Date(x.d).toDateString()==td),mins=today.reduce((a,x)=>a+x.m,0);
 const pill=`<button class="fpill ${FS.mini?'mini':''} ${st}" id="fpill" aria-expanded="${FS.open}" aria-controls="fpanel" aria-label="${run?`Đồng hồ tập trung: còn ${Math.ceil(left()/60)} phút. Bấm để mở`:'Mở đồng hồ tập trung'}"><span class="fpt">${treeSVG(FS.sp,run||st=='done'?prog():.6,st=='dead',34)}</span>${FS.mini?'':`<span class="fpx">${run?mmss(left()):st=='done'?'Xong!':st=='dead'?'Cây héo':'Tập trung'}</span>`}</button>`;
 let body='';
 if(st=='idle')body=`<p class="fh">Chọn cây</p><div class="ftr" role="radiogroup" aria-label="Chọn loại cây">${TREES.map(([k,n])=>`<button role="radio" aria-checked="${k==FS.sp}" data-sp="${k}" title="${n}">${treeSVG(k,1,false,46)}<span>${n}</span></button>`).join('')}</div>
  <p class="fh">Thời gian học</p><div class="fmn" role="radiogroup" aria-label="Số phút">${FMIN.map(m=>`<button role="radio" aria-checked="${m==FS.min}" data-m="${m}">${m} phút</button>`).join('')}<label class="fcu">Tự chọn<input id="fcm" type="number" min="1" max="180" inputmode="numeric" value="${FMIN.includes(FS.min)?'':FS.min}" placeholder="phút"></label></div>
  <label class="fsw"><input type="checkbox" id="fst" ${FS.strict?'checked':''}><span>Nghiêm túc: rời trang quá ${AWAY} giây thì cây héo</span></label>
  <button class="pri fgo" id="fgo">Trồng ${sp[1].toLowerCase()} trong ${FS.min} phút</button>`;
 else body=`<div class="fbig ${st}">${treeSVG(FS.sp,prog(),st=='dead',170)}</div>
  ${run?`<p class="ftime" id="ftime">${mmss(left())}</p><p class="fsub">${st=='pause'?'Đang tạm dừng':`${sp[1]} đang lớn. Cứ tập trung học nhé!`}</p><div class="row fct"><button id="fpa">${st=='pause'?'Tiếp tục':'Tạm dừng'}</button><button id="fgv" class="dg">Bỏ cuộc</button></div>`
  :st=='done'?`<p class="fend">Bạn đã trồng được một ${sp[1].toLowerCase()} sau ${FS.min} phút tập trung!</p><div class="row fct"><button class="pri" id="fnew">Trồng cây mới</button></div>`
  :`<p class="fend">${FS.why||'Cây đã héo.'} Lần sau cố gắng hơn nhé!</p><div class="row fct"><button class="pri" id="fnew">Trồng lại</button></div>`}`;
 const gd=G.filter(x=>x.ok).slice(-12);
 fbox.innerHTML=`${pill}<section class="fpanel" id="fpanel" ${FS.open?'':'hidden'} aria-label="Đồng hồ tập trung"><div class="fhd"><b>Đồng hồ tập trung</b><button class="ib" id="fmi" aria-label="${FS.mini?'Hiện số giờ trên nút':'Thu nút nhỏ lại, ẩn số giờ'}" title="${FS.mini?'Hiện số giờ':'Ẩn số giờ'}">${FS.mini?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.8M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a10 10 0 0 0 4.3-1"/></svg>'}</button><button class="ib" id="fcl" aria-label="Đóng bảng đồng hồ">${ic('close')}</button></div>
  <div class="fbd">${body}</div><p class="fst" role="status" aria-live="polite" id="fmsg"></p>
  <div class="fgd"><p class="mut sm">Hôm nay: <b>${today.length} cây</b>, ${mins} phút tập trung. Tổng cộng ${G.filter(x=>x.ok).length} cây.</p>${gd.length?`<div class="fgr" aria-hidden="true">${gd.map(x=>treeSVG(x.s,1,false,30)).join('')}</div>`:''}</div></section>`;
 fbind()}
function fmsg(t){const m=$('#fmsg');if(m)m.textContent=t}
function fbind(){$('#fpill').onclick=()=>{FS.open=!FS.open;fsave();fdraw();if(FS.open)$('#fpanel button,#fpanel input')?.focus()};
 $('#fcl').onclick=()=>{FS.open=false;fsave();fdraw();$('#fpill').focus()};
 $('#fmi').onclick=()=>{FS.mini=!FS.mini;fsave();fdraw();$('#fmi').focus()};
 fbox.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{FS.sp=b.dataset.sp;fsave();fdraw();$(`[data-sp="${FS.sp}"]`).focus()});
 fbox.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{FS.min=+b.dataset.m;fsave();fdraw();$(`[data-m="${FS.min}"]`).focus()});
 if($('#fcm'))$('#fcm').onchange=e=>{const v=Math.round(+e.target.value);if(v>=1&&v<=180){FS.min=v;fsave();fdraw();$('#fcm').focus()}else if(e.target.value)fmsg('Chọn từ 1 đến 180 phút.')};
 if($('#fst'))$('#fst').onchange=e=>{FS.strict=e.target.checked;fsave()};
 if($('#fgo'))$('#fgo').onclick=()=>{FS.st='run';FS.end=Date.now()+FS.min*60000;FS.away=null;fsave();fdraw();fmsg(`Bắt đầu ${FS.min} phút tập trung.`);sfx?.('ok')};
 if($('#fpa'))$('#fpa').onclick=()=>{if(FS.st=='run'){FS.rest=left();FS.st='pause'}else{FS.end=Date.now()+FS.rest*1000;FS.st='run'}fsave();fdraw();$('#fpa').focus()};
 if($('#fgv'))$('#fgv').onclick=()=>{if(!confirm('Bỏ cuộc thì cây sẽ héo. Bạn chắc chứ?'))return;die('Bạn đã bỏ cuộc giữa chừng.')};
 if($('#fnew'))$('#fnew').onclick=()=>{FS.st='idle';fsave();fdraw();$('#fgo')?.focus()}}
function die(why){FS.p=prog();FS.st='dead';FS.why=why;FS.open=true;plant(false);fsave();fdraw();sfx?.('no')}
function done(){FS.st='done';FS.open=true;plant(true);fsave();fdraw();try{sfx?.('win');confetti?.()}catch{}fmsg('Hết giờ! Bạn đã trồng xong một cây.')}
// Đếm giờ: cập nhật số trên nút và trong bảng mỗi giây, vẽ lại cây khi lớn thêm một nấc
let fStage=-1;setInterval(()=>{if(FS.st!='run')return;const l=left();if(l<=0)return done();const t=mmss(l),x=$('#fpill .fpx');if(x)x.textContent=t;const y=$('#ftime');if(y)y.textContent=t;
 const s=Math.floor(prog()*40);if(s!=fStage){fStage=s;const b=$('.fbig');if(b)b.innerHTML=treeSVG(FS.sp,prog(),false,170);const q=$('#fpill .fpt');if(q)q.innerHTML=treeSVG(FS.sp,prog(),false,34)}},1000);
// Chế độ nghiêm túc: rời trang (đổi tab, thu nhỏ trình duyệt) quá lâu thì cây héo
document.addEventListener('visibilitychange',()=>{if(FS.st!='run'||!FS.strict)return;if(document.hidden){FS.away=Date.now();fsave()}else if(FS.away){const s=(Date.now()-FS.away)/1000;FS.away=null;fsave();if(s>AWAY&&left()>0)die(`Bạn đã rời trang ${Math.round(s)} giây nên cây bị héo.`);else fmsg('Mừng bạn quay lại, cây vẫn đang lớn.')}});
addEventListener('keydown',e=>{if(e.key=='Escape'&&FS.open&&fbox.contains(document.activeElement)){FS.open=false;fsave();fdraw();$('#fpill').focus()}});
// Tải lại trang giữa chừng: đã hết giờ thì tính là xong; rời trang (đóng tab) quá lâu thì héo
if(FS.st=='run'){if(FS.strict&&FS.away&&(Date.now()-FS.away)/1000>AWAY&&FS.end>FS.away+AWAY*1000)setTimeout(()=>die('Bạn đã rời trang quá lâu nên cây bị héo.'),0);else if(left()<=0)setTimeout(done,0)}
fdraw();
