// Trò chơi và bài luyện từ vựng (#game, #game-<danh sách>) và Kiểm tra đầu giờ (#check của giáo viên, #kt-<mã> của học viên).
// Nạp sau tuvung.js và lich.js, trước vocab.js.

// ---------- Trò chơi cho học viên ----------
// Ba cấp: mỗi cấp đổi số mạng, số đáp án, thời gian, tốc độ rơi, số cặp thẻ, số bóng bay, số gợi ý
const GLV={
 1:{n:'Cấp 1',t:'Khởi động',d:'5 mạng, 3 đáp án, không vội',lives:5,opt:3,sec:20,hint:3,pairs:4,speed:90,q:10,fall3:12,race:7.5,rise:11},
 2:{n:'Cấp 2',t:'Tăng tốc',d:'3 mạng, 4 đáp án, có đồng hồ, nhanh hơn',lives:3,opt:4,sec:12,hint:2,pairs:6,speed:60,q:12,fall3:8.5,race:5.5,rise:8},
 3:{n:'Cấp 3',t:'Thử thách',d:'2 mạng, 4 đáp án dễ nhầm, rất nhanh',lives:2,opt:4,sec:9,hint:1,pairs:8,speed:45,q:15,fall3:6,race:4,rise:6}};
const GAMES=[
 ['ship','Phi thuyền 3D','Bắn hạ thiên thạch mang nghĩa đúng','Phản xạ','gk1'],
 ['race','Đua xe 3D','Lái xe vào cổng có nghĩa đúng','Phản xạ','gk9'],
 ['pop','Bóng bay 3D','Bấm quả bóng có từ đúng trước khi nó bay mất','Hiểu nghĩa','gk3'],
 ['tower','Leo tháp','Trả lời đúng để xây tháp, có quyền trợ giúp','Hiểu nghĩa','gk2'],
 ['match','Nối nhanh','Nối từ với nghĩa trong từng lượt','Phản xạ','gk5'],
 ['cloze','Điền vào câu','Chọn từ cho chỗ trống trong câu','Ngữ cảnh','gk6'],
 ['listen','Nghe và chọn','Nghe phát âm, chọn đúng từ','Nghe','gk7'],
 ['speed','Đua tốc độ','Trả lời liên tục, chuỗi đúng nhân điểm','Phản xạ','gk4']];
// Hình nhỏ cho từng trò (SVG tự vẽ)
const GICO={
 ship:'<path d="M12 2c3 3 4 7 4 11l3 3v3l-4-2-1 3h-4l-1-3-4 2v-3l3-3c0-4 1-8 4-11Z"/><circle cx="12" cy="9" r="1.6"/>',
 race:'<path d="M5 16l1.5-5h11L19 16M4 16h16v3H4zM8 11l1.5-3h5L16 11"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
 pop:'<ellipse cx="9" cy="8" rx="4" ry="5"/><ellipse cx="16" cy="10" rx="3.5" ry="4.3"/><path d="M9 13c0 4-1 6 1 9M16 14.3c0 3 1 5-1 7.7"/>',
 rain:'<path d="M12 4c-3 4-5 6.5-5 9a5 5 0 0 0 10 0c0-2.5-2-5-5-9Z"/><path d="M5 3v3M19 5v3M4 17v2M20 15v2"/>',
 tower:'<path d="M6 21h12M8 21V9h8v12M10 9V5h4v4M12 2v3M11 13h2M11 17h2"/>',
 balloon:'<ellipse cx="12" cy="9" rx="5.5" ry="6.5"/><path d="M12 15.5l-1 1.5h2zM12 17c0 2-2 2.5-1 5"/>',
 memory:'<rect x="3" y="4" width="8" height="11" rx="1.5"/><rect x="13" y="9" width="8" height="11" rx="1.5"/><path d="M7 8v3M17 13v3"/>',
 match:'<circle cx="5" cy="7" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="19" cy="17" r="2"/><path d="M7 7l10 10M7 17 17 7"/>',
 cloze:'<path d="M3 7h5M16 7h5M3 12h18M3 17h7"/><rect x="9" y="4.5" width="6" height="5" rx="1"/>',
 listen:'<path d="M4 10v4h3l4 4V6L7 10H4Z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
 scramble:'<rect x="3" y="8" width="5" height="8" rx="1"/><rect x="9.5" y="5" width="5" height="8" rx="1"/><rect x="16" y="10" width="5" height="8" rx="1"/>',
 speed:'<circle cx="12" cy="13" r="8"/><path d="M12 13l4-4M12 3v2M9 3h6"/>'};
const gsvg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${GICO[k]}</svg>`;
const RANKS=[[0,'Tân binh'],[300,'Người học chăm'],[900,'Chiến binh từ vựng'],[2000,'Cao thủ'],[4000,'Bậc thầy TOEIC']];
const gameSrc=()=>{const S=studyList();if(S)return {S,words:S.words,mean:w=>S.vi.get(w)||DICT.w[w][1],bk:S.back,id:S.id,ex:w=>S.ex.get(w)||DICT.w[w][5][0]};
 const W=bagWords('all');return {S:null,words:W,mean:w=>DICT.w[w][1],bk:back,id:'bag',ex:w=>DICT.w[w][5][0]}};
const gnorm=s=>s.toLowerCase().normalize('NFC').replace(/[’`]/g,"'").replace(/[^a-z0-9' -]/g,'').replace(/\s+/g,' ').trim();
const singleWord=w=>/^[a-z]{4,12}$/.test(w);
// Lưu điểm, kỷ lục, kinh nghiệm (XP) trong trình duyệt, riêng cho từng tài khoản
const gKey=()=>'scoreup-game-'+(user?.id||'khach');
const gData=()=>{try{return JSON.parse(localStorage.getItem(gKey())||'null')||{xp:0,best:{}}}catch{return {xp:0,best:{}}}};
const gSave=d=>{try{localStorage.setItem(gKey(),JSON.stringify(d))}catch{}};
const gPref=(k,v)=>{try{if(v===undefined)return localStorage.getItem('scoreup-'+k);localStorage.setItem('scoreup-'+k,v)}catch{}};
const rankOf=xp=>{let i=0;RANKS.forEach((r,j)=>{if(xp>=r[0])i=j});const nx=RANKS[i+1];return {name:RANKS[i][1],i,next:nx,pct:nx?Math.round((xp-RANKS[i][0])/(nx[0]-RANKS[i][0])*100):100}};
// Âm thanh ngắn (tự tạo, không tải file), tắt được
let AC=null;const sfx=k=>{if(gPref('sfx')=='0')return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const N={ok:[[660,.08],[880,.12]],no:[[200,.18],[150,.22]],combo:[[660,.07],[880,.07],[1100,.14]],win:[[523,.12],[659,.12],[784,.12],[1046,.3]],pop:[[300,.06]],tick:[[900,.03]]}[k];let t=AC.currentTime;
 N.forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=k=='no'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.85})}catch{}};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let gameKind='',gLv=+(gPref('glv')||1)||1,GP=null;
V.game=async()=>{const my=run,h=location.hash.slice(1);
 if(h!='game'){await Promise.all([loadLists(),loadDict()]);await Promise.all([loadProg(),loadMy()]);if(my!=run)return;if(!studyList()){location.hash='tv';return}}
 else{if(!user){after='game';location.hash='login';return}if(!DICT){await loadDict();if(my!=run)return}
  if(bagWords('all').length<4){app.innerHTML=head('Trò chơi từ vựng',back)+'<section class="card"><p style="margin:0">Giỏ cần ít nhất 4 từ để chơi. Bạn có thể chơi ngay trong từng danh sách ở trang Từ vựng.</p><a class="btn pri" href="#tv" style="margin-top:14px">Mở trang Từ vựng</a></section>';return}}
 gameKind='';gameHub()};
const stars=n=>`<span class="gst" aria-label="${n} sao">${[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=n?'on':''}" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>`).join('')}</span>`;
function gameHub(){if(GP)GP.over=true;const G=gameSrc(),D=gData(),R=rankOf(D.xp),L=GLV[gLv];
 app.innerHTML=`${head('Trò chơi từ vựng',G.bk,`${G.words.length} từ. Chọn cấp độ rồi chọn trò chơi.`)}
 <section class="card grk"><div class="grk1"><span class="grb">${R.i+1}</span><div><b>${R.name}</b><small>${D.xp} XP${R.next?`, còn ${R.next[0]-D.xp} XP để lên "${R.next[1]}"`:''}</small><div class="gbar"><i style="width:${R.pct}%"></i></div></div></div><button id="snd" class="sndb" aria-pressed="${gPref('sfx')!='0'}">${ic('sound')}${gPref('sfx')=='0'?'Âm thanh: tắt':'Âm thanh: bật'}</button></section>
 <div class="glv" role="radiogroup" aria-label="Cấp độ trò chơi">${[1,2,3].map(v=>`<button role="radio" aria-checked="${v==gLv}" data-lv="${v}" class="${LVC[v]}"><b>${GLV[v].n}: ${GLV[v].t}</b><small>${GLV[v].d}</small></button>`).join('')}</div>
 <div class="gms">${GAMES.map(([k,t,d,sk,c])=>{const b=D.best[k+'-'+gLv];return `<button class="card gm ${c}" data-g="${k}"><span class="gic">${gsvg(k)}</span><span class="gtx"><b>${t}</b><small>${d}</small><span class="gtg"><span class="tag">${sk}</span>${b?stars(b.st)+`<span class="mut sm">Kỷ lục ${b.s}</span>`:'<span class="mut sm">Chưa chơi ở cấp này</span>'}</span></span></button>`}).join('')}</div>`;
 app.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{gLv=+b.dataset.lv;gPref('glv',gLv);gameHub();$(`[data-lv="${gLv}"]`).focus()});
 $('#snd').onclick=()=>{gPref('sfx',gPref('sfx')=='0'?'1':'0');gameHub();$('#snd').focus();sfx('ok')};
 app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{gameKind=b.dataset.g;scrollTo(0,0);runGame()});tilt(app)}

// ---- Khung chung của một lượt chơi ----
function runGame(){if(GP)GP.over=true;const G=gameSrc(),k=gameKind,L=GLV[gLv],[,T]=GAMES.find(x=>x[0]==k);
 const P=GP={G,k,lv:gLv,L,lives:L.lives,score:0,combo:0,maxc:0,good:[],bad:[],n:0,total:0,t0:Date.now(),over:false,my:run,timers:[],noLives:false};
 P.alive=()=>!P.over&&P.my==run;
 P.later=(f,ms)=>{const t=setTimeout(()=>{if(P.alive())f()},ms);P.timers.push(t)};
 P.every=(f,ms)=>{const t=setInterval(()=>{if(!P.alive())return clearInterval(t);f()},ms);P.timers.push(t);return t};
 P.stop=()=>{P.timers.forEach(t=>{clearTimeout(t);clearInterval(t)});P.timers=[]};
 P.top=`${head(`${T} <span class="glvt ${LVC[gLv]}">${L.n}</span>`,`<a href="#${location.hash.slice(1)}" id="gback">Các trò chơi</a>`)}`;
 P.hud=()=>`<div class="ghud" id="hud">${P.noLives?'':`<span class="ghp" aria-label="Còn ${P.lives} mạng">${Array.from({length:L.lives},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<P.lives?'on':''}" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg>`).join('')}</span>`}<span class="gsc"><b id="gsc">${P.score}</b> điểm</span>${P.combo>=2?`<span class="gcb">Chuỗi ${P.combo} · x${mult(P.combo)}</span>`:''}${P.total?`<span class="gpr"><i style="width:${Math.min(100,P.n/P.total*100)}%"></i></span>`:''}</div>`;
 P.upd=()=>{const h=$('#hud');if(h)h.outerHTML=P.hud()};
 P.bind=()=>{const b=$('#gback');if(b)b.onclick=e=>{e.preventDefault();P.over=true;P.stop();gameKind='';gameHub()}};
 P.hit=(w,el,bonus=0)=>{P.combo++;P.maxc=Math.max(P.maxc,P.combo);const pts=Math.max(5,10+bonus)*mult(P.combo);P.score+=pts;P.good.push(w);sfx(P.combo%5==0?'combo':'ok');pop(el,'+'+pts,1);P.upd()};
 P.miss=(w,el)=>{P.combo=0;if(w)P.bad.push(w);sfx('no');if(el){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')}if(!P.noLives){P.lives--;if(P.lives<=0){P.upd();P.later(()=>gameEnd(P,true),900);return false}}P.upd();return true};
 GAME[k](P,G,L)}
const mult=c=>c>=10?4:c>=6?3:c>=3?2:1;
function pop(el,txt,ok){if(!el||calm())return;const r=el.getBoundingClientRect(),s=document.createElement('span');s.className='gpop'+(ok?'':' no');s.textContent=txt;s.style.left=r.left+r.width/2+'px';s.style.top=r.top+scrollY+'px';document.body.append(s);setTimeout(()=>s.remove(),900)}
// Nổ mảnh 3D khi bắn trúng từ
function burst(sp,d){if(calm())return;for(let i=0;i<14;i++){const p=document.createElement('i');p.className='pt3 h'+d.h;const a=Math.random()*Math.PI*2,r=60+Math.random()*90;p.style.transform=`translate(-50%,-50%) translate3d(${d.x}px,${d.y}px,${d.z||0}px)`;sp.append(p);
 requestAnimationFrame(()=>{p.style.transform=`translate(-50%,-50%) translate3d(${d.x+Math.cos(a)*r}px,${d.y+Math.sin(a)*r}px,${(d.z||0)+(Math.random()*2-1)*200}px) rotateX(${Math.random()*720}deg) rotateY(${Math.random()*720}deg)`;p.style.opacity=0});setTimeout(()=>p.remove(),700)}}
// Thẻ trò chơi nghiêng theo chuột
function tilt(root){if(calm()||matchMedia('(hover:none)').matches)return;root.querySelectorAll('.gm').forEach(c=>{c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateX(${-y*10}deg) rotateY(${x*12}deg) translateZ(6px)`};c.onpointerleave=()=>c.style.transform=''})}
function confetti(){if(calm())return;const c=document.createElement('canvas'),x=c.getContext('2d');c.className='gcf';c.width=innerWidth;c.height=innerHeight;document.body.append(c);
 const col=['#0d7684','#6a4fc0','#ee7680','#f2b84b','#3aa36b'],Q=Array.from({length:140},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,v:2+Math.random()*4,a:Math.random()*6,s:5+Math.random()*6,c:col[Math.floor(Math.random()*5)]}));let f=0;
 (function go(){x.clearRect(0,0,c.width,c.height);Q.forEach(p=>{p.y+=p.v;p.a+=.1;x.save();x.translate(p.x+Math.sin(p.a)*8,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++f<170)requestAnimationFrame(go);else c.remove()})()}
// Kết thúc: sao, điểm, XP, từ cần ôn
function gameEnd(P,dead,st){if(P.over)return;P.over=true;P.stop();typeof touchDay=='function'&&touchDay();const G=P.G,good=[...new Set(P.good)],bad=[...new Set(P.bad)],all=new Set([...good,...bad]);
 if(G.S){good.filter(w=>!bad.includes(w)).forEach(w=>markKnown(G.id,w,true));bad.forEach(w=>markKnown(G.id,w,false))}
 const acc=all.size?good.filter(w=>!bad.includes(w)).length/all.size:0;
 if(st==null)st=dead?(acc>=.6?1:0):acc>=.9?3:acc>=.7?2:acc>=.4?1:0;
 const D=gData(),key=P.k+'-'+P.lv,old=D.best[key],rec=!old||P.score>old.s,xp=Math.round(P.score*(1+(P.lv-1)*.5)),R0=rankOf(D.xp);D.xp+=xp;D.best[key]={s:Math.max(P.score,old?.s||0),st:Math.max(st,old?.st||0)};gSave(D);const R=rankOf(D.xp);
 const sec=Math.round((Date.now()-P.t0)/1000);if(st>=2){sfx('win');confetti()}
 app.innerHTML=`${P.top}<div class="quiz"><div class="card gend"><p class="gmsg">${dead?'Hết mạng rồi!':['Cố lên, chơi lại nhé!','Khá lắm!','Giỏi quá!','Xuất sắc!'][st]}</p>${stars(st)}<div class="big">${P.score}<small> điểm</small></div>
  <div class="gfacts"><span><b>${good.filter(w=>!bad.includes(w)).length}/${all.size}</b> từ đúng</span><span><b>${P.maxc}</b> chuỗi dài nhất</span><span><b>${clock(sec)}</b></span><span><b>+${xp}</b> XP</span></div>
  ${rec&&P.score?'<p class="nb">Kỷ lục mới ở '+GLV[P.lv].n+'!</p>':''}${R.i>R0.i?`<p class="nb">Lên hạng: ${R.name}!</p>`:''}
  <div class="row" style="justify-content:center;margin-top:18px"><button class="pri" id="again">Chơi lại</button>${P.lv<3&&st>=2?`<button class="pri" id="up">Lên ${GLV[P.lv+1].n}</button>`:''}${P.lv>1&&st<1?`<button id="down">Thử ${GLV[P.lv-1].n}</button>`:''}<button id="other">Trò khác</button></div></div>
  ${bad.length?`<div class="card"><h2>Từ cần ôn lại</h2><ul class="wl">${bad.map(w=>`<li class="s"><button class="wn" data-w="${esc(w)}" lang="en"><b>${esc(w)}</b><span>${DICT.w[w][2]?`/${esc(DICT.w[w][2])}/`:''}</span></button><div class="wv">${esc(G.mean(w))}</div></li>`).join('')}</ul></div>`:''}</div>`;
 P.bind();$('#again').onclick=runGame;$('#other').onclick=()=>{gameKind='';gameHub()};
 if($('#up'))$('#up').onclick=()=>{gLv++;gPref('glv',gLv);runGame()};if($('#down'))$('#down').onclick=()=>{gLv--;gPref('glv',gLv);runGame()};
 app.querySelectorAll('.wn').forEach(b=>b.onclick=()=>openWord(b.dataset.w,b))}
// Thanh thời gian cho mỗi câu; hết giờ gọi out()
function qTimer(P,sec,out){if(!sec)return {stop(){},left:()=>0};const t0=Date.now();let done=false;
 const id=P.every(()=>{const l=1-(Date.now()-t0)/(sec*1000),bar=$('#qt');if(bar){bar.style.width=Math.max(0,l*100)+'%';bar.classList.toggle('hot',l<.3)}if(l<=0&&!done){done=true;clearInterval(id);out()}},100);
 return {stop(){done=true;clearInterval(id)},left:()=>Math.max(0,sec-(Date.now()-t0)/1000)}}
const qbar=sec=>sec?'<div class="gtm"><i id="qt"></i></div>':'';
// Câu trắc nghiệm dùng chung: trả về đúng/sai qua done
function mcq(P,w,{prompt,rev,n,sec},done){const L=mixUp([w,...decoys(w,(n||P.L.opt)-1)]),G=P.G;
 app.innerHTML=`${P.top}<div class="quiz"><div class="card gq">${P.hud()}${qbar(sec)}${prompt}<div class="ch">${L.map((x,j)=>`<button class="opt" data-j="${j}"><span class="o">${'ABCD'[j]}</span><span ${rev?'lang="en"':''}>${esc(rev?x:G.mean(x))}</span></button>`).join('')}</div></div></div>`;P.bind();
 let T,ended=false;const fin=(j,b)=>{if(ended)return;ended=true;T.stop();const ok=j!=null&&L[j]==w;app.querySelectorAll('.opt').forEach((x,m)=>{x.disabled=true;if(L[m]==w)x.classList.add('ok');else if(m==j)x.classList.add('no')});
  if(ok)P.hit(w,b,Math.round(T.left()));else if(!P.miss(w,$('.gq')))return;P.later(()=>done(ok),ok?650:1500)};
 T=qTimer(P,sec,()=>fin(null));app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>fin(+b.dataset.j,b))}
// Ô gõ từ dùng chung
function typeQ(P,w,{prompt,sec,hint},done){const G=P.G;let used=0;
 app.innerHTML=`${P.top}<div class="quiz"><div class="card gq">${P.hud()}${qbar(sec)}${prompt}<form id="tf" class="tyf"><label class="vh" for="ty">Gõ từ tiếng Anh</label><input id="ty" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Gõ từ tiếng Anh"><button class="pri">Kiểm tra</button>${hint?`<button type="button" id="hn">Gợi ý (${hint})</button>`:''}<button type="button" id="sk">Bỏ qua</button></form><p class="ghint" id="hh" lang="en"></p><div id="fb" aria-live="polite"></div></div></div>`;P.bind();
 const inp=$('#ty');inp.focus();let ended=false,T;
 const fin=ok=>{if(ended)return;ended=true;T.stop();inp.disabled=true;$('#tf').querySelectorAll('button').forEach(b=>b.disabled=true);
  $('#fb').innerHTML=`<div class="why"><span class="${ok?'ans':'bad'}">${ok?'Chính xác!':'Đáp án:'}</span> <b lang="en">${esc(w)}</b>${DICT.w[w][2]?` /${esc(DICT.w[w][2])}/`:''}: ${esc(G.mean(w))}</div>`;
  if(ok)P.hit(w,inp,Math.round(T.left())-used*3);else if(!P.miss(w,$('.gq')))return;P.later(()=>done(ok),ok?900:2000)};
 T=qTimer(P,sec,()=>fin(false));
 $('#tf').onsubmit=e=>{e.preventDefault();if(inp.value.trim())fin(gnorm(inp.value)==gnorm(w))};$('#sk').onclick=()=>fin(false);
 if($('#hn'))$('#hn').onclick=e=>{if(used>=hint)return;used++;const n=Math.ceil(w.length*used/(hint+1));$('#hh').textContent=w.slice(0,n)+w.slice(n).replace(/[a-z]/gi,'_ ');e.target.textContent=`Gợi ý (${hint-used})`;if(used>=hint)e.target.disabled=true;sfx('pop')}}
// Chạy một dãy câu
function seq(P,W,ask){P.total=W.length;let i=0;const next=()=>{if(!P.alive())return;if(i>=W.length)return gameEnd(P,false);const w=W[i++];P.n=i-1;ask(w,()=>{P.n=i;next()})};next()}
const posTxt=w=>abOf(DICT.w[w][0]);

// ---- Đồ họa 3D: three.js (giấy phép MIT), file three.min.js chỉ tải khi mở trò 3D ----
let T3=null;
const load3=async()=>T3||(T3=await import('./three.min.js'));
const gl3=()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch{return false}};
// Chữ vẽ lên ảnh để gắn vào cảnh 3D, tự xuống dòng khi dài
function tex(text,{bg='rgba(255,255,255,.94)',fg='#10313a',size=44,pad=22,r=24}={}){const c=document.createElement('canvas'),x=c.getContext('2d'),f=`700 ${size}px "Plus Jakarta Sans",system-ui,sans-serif`;x.font=f;
 const lines=[];let cur='';for(const w of String(text).split(' ')){const t=cur?cur+' '+w:w;if(x.measureText(t).width>520&&cur){lines.push(cur);cur=w}else cur=t}lines.push(cur);
 c.width=Math.ceil(Math.max(...lines.map(l=>x.measureText(l).width))+pad*2);c.height=Math.ceil(lines.length*size*1.25+pad*2);x.font=f;
 x.fillStyle=bg;x.beginPath();x.roundRect(0,0,c.width,c.height,r);x.fill();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';lines.forEach((l,i)=>x.fillText(l,c.width/2,pad+size*1.25*(i+.5)));
 const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return {t,a:c.width/c.height,n:lines.length}}
function label(text,o={},h=.9){const {t,a,n}=tex(text,o),s=new T3.Sprite(new T3.SpriteMaterial({map:t,transparent:true,depthWrite:false}));const y=h*(n>1?n*.8:1);s.scale.set(y*a,y,1);return s}
// Khung chung: tạo cảnh, máy quay, vòng lặp vẽ, dọn dẹp khi rời trò
async function stage3(P,html,setup){
 if(!gl3()){app.innerHTML=P.top+'<section class="card"><p>Máy này chưa chạy được đồ họa 3D. Bạn chọn trò khác nhé.</p></section>';P.bind();return}
 app.innerHTML=`${P.top}<div class="quiz g3w"><div class="card gq">${P.hud()}<p class="g3q" id="g3q" aria-live="polite"></p><div class="g3" id="g3"><p class="g3l">Đang tải đồ họa 3D…</p></div>${html}</div></div>`;P.bind();
 try{await load3()}catch{const b=$('#g3');if(b)b.innerHTML='<p class="g3l">Không tải được đồ họa 3D. Bạn kiểm tra mạng rồi thử lại nhé.</p>';return}
 if(!P.alive())return;
 const box=$('#g3');box.innerHTML='';const R=new T3.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(2,devicePixelRatio));R.outputColorSpace=T3.SRGBColorSpace;R.domElement.setAttribute('aria-hidden','true');box.append(R.domElement);
 const S=new T3.Scene(),C=new T3.PerspectiveCamera(60,1,.1,500);
 const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()};fit();const ro=new ResizeObserver(fit);ro.observe(box);
 const ray=new T3.Raycaster(),m=new T3.Vector2();
 const G3={S,C,R,box,fx:[],pick(e,objs){const r=R.domElement.getBoundingClientRect();m.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(m,C);return ray.intersectObjects(objs,true)[0]},shake:0};
 const keys=[];G3.key=f=>{const h=e=>{if(!P.alive())return removeEventListener('keydown',h);if(e.target.closest?.('input,textarea'))return;f(e)};addEventListener('keydown',h);keys.push(h)};
 const tick=setup(G3);let last=performance.now();const base=C.position.clone();
 const loop=now=>{if(!P.alive()){ro.disconnect();keys.forEach(h=>removeEventListener('keydown',h));S.traverse(o=>{o.geometry?.dispose();[].concat(o.material||[]).forEach(mt=>{mt.map?.dispose();mt.dispose()})});R.dispose();return}
  const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const f of [...G3.fx]){f.life+=dt;const p=f.pt.geometry.attributes.position;for(let i=0;i<p.count;i++){const v=f.v[i];v.y-=9*dt;p.setXYZ(i,p.getX(i)+v.x*dt,p.getY(i)+v.y*dt,p.getZ(i)+v.z*dt)}p.needsUpdate=true;f.pt.material.opacity=Math.max(0,1-f.life/.9);if(f.life>.9){S.remove(f.pt);f.pt.geometry.dispose();f.pt.material.dispose();G3.fx.splice(G3.fx.indexOf(f),1)}}
  tick(dt,now);if(G3.shake>0&&!calm()){G3.shake-=dt;C.position.x+=(Math.random()-.5)*.25;C.position.y+=(Math.random()-.5)*.25}
  R.render(S,C);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
// Nổ mảnh
function boom3(G3,pos,color,n=40){const g=new T3.BufferGeometry(),p=new Float32Array(n*3),v=[];for(let i=0;i<n;i++){p.set([pos.x,pos.y,pos.z],i*3);v.push(new T3.Vector3(Math.random()-.5,Math.random()-.2,Math.random()-.5).normalize().multiplyScalar(4+Math.random()*7))}
 g.setAttribute('position',new T3.BufferAttribute(p,3));const pt=new T3.Points(g,new T3.PointsMaterial({color,size:.45,transparent:true}));G3.S.add(pt);G3.fx.push({pt,v,life:0})}
// Nút trả lời bên dưới khung 3D (bấm được, đọc được bằng trình đọc màn hình)
const g3btns=(O,txt,en)=>O.map((x,k)=>`<button class="opt" data-k="${k}"><span class="o">${k+1}</span><span ${en?'lang="en"':''}>${esc(txt?txt(x):x)}</span></button>`).join('');

const GAME={
// 1. Phi thuyền 3D: thiên thạch mang nghĩa bay tới, bắn trúng thiên thạch có nghĩa đúng
ship(P,G,L){const W=mixUp(G.words).slice(0,L.q);P.total=W.length;
 stage3(P,`<div class="ch g3c" id="g3c"></div>`,G3=>{const {S,C}=G3;S.background=new T3.Color('#060a20');S.fog=new T3.Fog('#060a20',45,120);
  C.position.set(0,2.4,9);C.lookAt(0,1.2,-20);
  S.add(new T3.AmbientLight('#8fa0ff',1.1));const sun=new T3.DirectionalLight('#ffffff',2.4);sun.position.set(6,9,7);S.add(sun);const rim=new T3.PointLight('#29d3e6',30,40);rim.position.set(-6,3,0);S.add(rim);
  const sg=new T3.BufferGeometry(),sp=new Float32Array(1800*3);for(let i=0;i<1800;i++)sp.set([(Math.random()-.5)*180,(Math.random()-.5)*100,-Math.random()*220+10],i*3);sg.setAttribute('position',new T3.BufferAttribute(sp,3));const stars=new T3.Points(sg,new T3.PointsMaterial({color:'#ffffff',size:.28}));S.add(stars);
  const planet=new T3.Mesh(new T3.SphereGeometry(14,32,24),new T3.MeshStandardMaterial({color:'#6a4fc0',roughness:.8}));planet.position.set(-38,14,-140);S.add(planet);
  const ring=new T3.Mesh(new T3.TorusGeometry(21,1.2,8,64),new T3.MeshStandardMaterial({color:'#f2b33d',roughness:.6}));ring.position.copy(planet.position);ring.rotation.x=1.2;S.add(ring);
  const ship=new T3.Group(),hm=new T3.MeshStandardMaterial({color:'#e8eef4',metalness:.55,roughness:.3}),am=new T3.MeshStandardMaterial({color:'#0d9fb3',metalness:.4,roughness:.35});
  const body=new T3.Mesh(new T3.ConeGeometry(.6,2.6,18),hm);body.rotation.x=-Math.PI/2;ship.add(body);
  const wing=new T3.Mesh(new T3.BoxGeometry(3.4,.14,1),am);wing.position.z=.55;ship.add(wing);
  const fin=new T3.Mesh(new T3.BoxGeometry(.12,.8,.8),am);fin.position.set(0,.45,.9);ship.add(fin);
  const cab=new T3.Mesh(new T3.SphereGeometry(.38,16,12),new T3.MeshStandardMaterial({color:'#7fe3ff',metalness:.2,roughness:.1,emissive:'#0b5566'}));cab.position.set(0,.28,-.2);cab.scale.z=1.6;ship.add(cab);
  const flame=new T3.Mesh(new T3.ConeGeometry(.32,1.2,12),new T3.MeshBasicMaterial({color:'#ffb347'}));flame.rotation.x=Math.PI/2;flame.position.z=1.9;ship.add(flame);
  ship.scale.setScalar(.7);ship.position.set(0,-.6,3);S.add(ship);
  const cols=['#9a7b62','#7b8a99','#9a6578','#62947f'];let rocks=[],lasers=[],i=-1,busy=false,aim=0;const D=58,spd=D/L.fall3;
  const round=()=>{rocks.forEach(r=>S.remove(r.g));rocks=[];busy=false;i++;P.n=i;P.upd();if(i>=W.length){P.later(()=>gameEnd(P,false),500);return}
   const w=W[i],O=mixUp([w,...decoys(w,L.opt-1)]),n=O.length;$('#g3q').innerHTML=`Bắn thiên thạch mang nghĩa của <b lang="en">${esc(w)}</b> <button class="sayb" id="say" aria-label="Nghe từ">${ic('sound')}</button>`;$('#say').onclick=()=>speak(w,'en-US');
   O.forEach((x,k)=>{const g=new T3.Group(),geo=new T3.IcosahedronGeometry(1.25,1),pa=geo.attributes.position;for(let j=0;j<pa.count;j++){const f=.82+Math.random()*.3;pa.setXYZ(j,pa.getX(j)*f,pa.getY(j)*f,pa.getZ(j)*f)}geo.computeVertexNormals();
    const rock=new T3.Mesh(geo,new T3.MeshStandardMaterial({color:cols[k%4],roughness:.95,flatShading:true}));g.add(rock);const lb=label(`${k+1}. ${G.mean(x)}`,{size:40},1.5);lb.position.y=2.5;g.add(lb);
    g.position.set((k-(n-1)/2)*Math.min(4.4,15/n),.6+(k%2)*1.4,-D-Math.random()*4);S.add(g);rocks.push({g,rock,x,k,spin:new T3.Vector3(Math.random()*1.6,Math.random()*1.6,0)})});
   $('#g3c').innerHTML=g3btns(O,x=>G.mean(x));$('#g3c').querySelectorAll('.opt').forEach(b=>b.onclick=()=>fire(+b.dataset.k))};
  const fire=k=>{if(busy)return;const r=rocks.find(r=>r.k==k&&!r.dead);if(!r)return;const w=W[i],ok=r.x==w,p=r.g.position.clone(),b=$(`#g3c [data-k="${k}"]`);aim=Math.max(-3,Math.min(3,p.x*.5));
   const ln=new T3.Mesh(new T3.CylinderGeometry(.06,.06,1,6),new T3.MeshBasicMaterial({color:ok?'#7dffb2':'#ff6b7d'}));const a=ship.position.clone(),mid=a.clone().add(p).multiplyScalar(.5);ln.position.copy(mid);ln.scale.y=a.distanceTo(p);ln.lookAt(p);ln.rotateX(Math.PI/2);S.add(ln);lasers.push({ln,life:0});
   r.dead=true;S.remove(r.g);boom3(G3,p,ok?'#ffd36b':'#ff6b7d');if(b){b.disabled=true;b.classList.add(ok?'ok':'no')}sfx(ok?'ok':'no');
   if(ok){busy=true;P.hit(w,b,Math.round(-p.z/8));$('#g3c').querySelectorAll('.opt').forEach(x=>x.disabled=true);P.later(round,700)}else P.miss(w,null)};
  G3.R.domElement.onpointerdown=e=>{const h=G3.pick(e,rocks.filter(r=>!r.dead).map(r=>r.g));if(h){let o=h.object;while(o.parent&&!rocks.some(r=>r.g==o))o=o.parent;const r=rocks.find(r=>r.g==o);if(r)fire(r.k)}};
  G3.key(e=>{const n=+e.key;if(n>=1&&n<=rocks.length)fire(n-1)});
  round();
  return (dt,now)=>{const sp=stars.geometry.attributes.position;for(let j=0;j<sp.count;j++){let z=sp.getZ(j)+dt*30;if(z>12)z-=230;sp.setZ(j,z)}sp.needsUpdate=true;planet.rotation.y+=dt*.05;
   flame.scale.set(1,.8+Math.random()*.5,1);ship.position.x+=(aim-ship.position.x)*Math.min(1,dt*5);ship.rotation.z=(ship.position.x-aim)*.25;ship.position.y=-.6+Math.sin(now/500)*.15;
   for(const l of [...lasers]){l.life+=dt;l.ln.material.opacity=1-l.life/.25;l.ln.material.transparent=true;if(l.life>.25){S.remove(l.ln);lasers.splice(lasers.indexOf(l),1)}}
   for(const r of rocks){if(r.dead)continue;r.g.position.z+=spd*dt;r.rock.rotation.x+=r.spin.x*dt;r.rock.rotation.y+=r.spin.y*dt;
    if(r.g.position.z>1&&r.x==W[i]&&!busy){busy=true;G3.shake=.4;boom3(G3,ship.position,'#ff8a5b');rocks.forEach(q=>q.dead=true);rocks.forEach(q=>S.remove(q.g));$('#g3c').querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.querySelector('span:last-child').textContent==G.mean(W[i]))x.classList.add('ok')});if(P.miss(W[i],null))P.later(round,1300)}}}})},
// 2. Đua xe 3D: lái vào cổng có nghĩa đúng
race(P,G,L){const W=mixUp(G.words).slice(0,L.q);P.total=W.length;
 stage3(P,`<div class="ch g3c g3lane" id="g3c"></div><p class="mut sm g3tip">Đổi làn bằng phím ← → hoặc bấm nút làn bên dưới.</p>`,G3=>{const {S,C}=G3;S.background=new T3.Color('#9fd6ee');S.fog=new T3.Fog('#bfe3f0',60,170);
  S.add(new T3.HemisphereLight('#ffffff','#5b8f4a',1.6));const sun=new T3.DirectionalLight('#fff6e0',2);sun.position.set(-10,20,8);S.add(sun);
  const n=L.opt,LW=3.8,RW=n*LW+1.6;
  const grass=new T3.Mesh(new T3.PlaneGeometry(300,400),new T3.MeshStandardMaterial({color:'#6fbf5c'}));grass.rotation.x=-Math.PI/2;grass.position.z=-150;S.add(grass);
  const road=new T3.Mesh(new T3.PlaneGeometry(RW,400),new T3.MeshStandardMaterial({color:'#3d4650',roughness:.9}));road.rotation.x=-Math.PI/2;road.position.set(0,.01,-150);S.add(road);
  const dm=new T3.MeshBasicMaterial({color:'#ffffff'}),dashes=[];for(let l=1;l<n;l++)for(let z=0;z<30;z++){const d=new T3.Mesh(new T3.BoxGeometry(.18,.02,2.2),dm);d.position.set(-RW/2+.8+l*LW,.03,10-z*7);S.add(d);dashes.push(d)}
  const edge=new T3.MeshStandardMaterial({color:'#e0505f'}),eb=[];for(const s of [-1,1])for(let z=0;z<60;z++){const b=new T3.Mesh(new T3.BoxGeometry(.35,.25,1.6),z%2?edge:new T3.MeshStandardMaterial({color:'#ffffff'}));b.position.set(s*(RW/2+.2),.12,10-z*3.5);S.add(b);eb.push(b)}
  const trees=[],tm=new T3.MeshStandardMaterial({color:'#2f8a4a',flatShading:true}),trm=new T3.MeshStandardMaterial({color:'#7a5232'});
  for(let z=0;z<26;z++)for(const s of [-1,1]){const t=new T3.Group(),c=new T3.Mesh(new T3.ConeGeometry(1.4,3.6,7),tm);c.position.y=3;t.add(c);const tr=new T3.Mesh(new T3.CylinderGeometry(.25,.3,1.4,6),trm);tr.position.y=.7;t.add(tr);t.position.set(s*(RW/2+3+Math.random()*7),0,10-z*8-Math.random()*4);S.add(t);trees.push(t)}
  const car=new T3.Group(),cm=new T3.MeshStandardMaterial({color:'#e0505f',metalness:.4,roughness:.35});const cb=new T3.Mesh(new T3.BoxGeometry(1.8,.6,3.2),cm);cb.position.y=.6;car.add(cb);
  const top=new T3.Mesh(new T3.BoxGeometry(1.4,.5,1.6),new T3.MeshStandardMaterial({color:'#9fdcff',metalness:.2,roughness:.1}));top.position.set(0,1.12,.2);car.add(top);
  const wm=new T3.MeshStandardMaterial({color:'#1d232a'});for(const [x,z] of [[-.95,-1],[.95,-1],[-.95,1.05],[.95,1.05]]){const wh=new T3.Mesh(new T3.CylinderGeometry(.38,.38,.32,16),wm);wh.rotation.z=Math.PI/2;wh.position.set(x,.38,z);car.add(wh)}
  car.position.set(0,0,3);S.add(car);
  const laneX=k=>-RW/2+.8+LW*(k+.5);let lane=Math.floor(n/2),gate=null,i=-1,v=90/L.race,boost=0;
  C.position.set(0,4.2,10.5);C.lookAt(0,1,-12);
  const setLane=k=>{lane=Math.max(0,Math.min(n-1,k));$('#g3c').querySelectorAll('.opt').forEach((b,j)=>b.classList.toggle('on',j==lane));sfx('tick')};
  const round=()=>{if(gate){gate.parts.forEach(o=>S.remove(o))}gate=null;i++;P.n=i;P.upd();if(i>=W.length){P.later(()=>gameEnd(P,false),500);return}
   const w=W[i],O=mixUp([w,...decoys(w,n-1)]);$('#g3q').innerHTML=`Lái vào cổng có nghĩa của <b lang="en">${esc(w)}</b> <button class="sayb" id="say" aria-label="Nghe từ">${ic('sound')}</button>`;$('#say').onclick=()=>speak(w,'en-US');
   const parts=[],z0=-95,pm=new T3.MeshStandardMaterial({color:'#f2b33d'});
   O.forEach((x,k)=>{const {t,a,n:nl}=tex(G.mean(x),{size:46,bg:'#ffffff',r:12}),h=nl>1?1.9:1.3,pw=Math.min(LW-.3,h*a),pl=new T3.Mesh(new T3.PlaneGeometry(pw,Math.min(h,pw/a)),new T3.MeshBasicMaterial({map:t}));pl.position.set(laneX(k),3.1,z0);S.add(pl);parts.push(pl)});
   for(let k=0;k<=n;k++){const post=new T3.Mesh(new T3.BoxGeometry(.3,4.2,.3),pm);post.position.set(-RW/2+.8+LW*k,2.1,z0-.1);S.add(post);parts.push(post)}
   const beam=new T3.Mesh(new T3.BoxGeometry(n*LW+.3,.35,.35),pm);beam.position.set(laneX((n-1)/2),4.2,z0-.1);S.add(beam);parts.push(beam);
   gate={parts,O,w,z:z0};$('#g3c').innerHTML=g3btns(O,x=>G.mean(x));$('#g3c').querySelectorAll('.opt').forEach(b=>b.onclick=()=>setLane(+b.dataset.k));setLane(lane)};
  G3.key(e=>{if(e.key=='ArrowLeft'||e.key=='a'){e.preventDefault();setLane(lane-1)}else if(e.key=='ArrowRight'||e.key=='d'){e.preventDefault();setLane(lane+1)}else{const k=+e.key;if(k>=1&&k<=n)setLane(k-1)}});
  let sx=null;G3.R.domElement.onpointerdown=e=>{sx=e.clientX};G3.R.domElement.onpointerup=e=>{if(sx==null)return;const d=e.clientX-sx;if(Math.abs(d)>30)setLane(lane+(d>0?1:-1));else{const r=G3.R.domElement.getBoundingClientRect();setLane(lane+(e.clientX-r.left<r.width/2?-1:1))}sx=null};
  round();
  return (dt,now)=>{const sp=(v+boost)*dt;boost=Math.max(0,boost-dt*12);
   for(const d of dashes){d.position.z+=sp;if(d.position.z>12)d.position.z-=210}for(const b of eb){b.position.z+=sp;if(b.position.z>12)b.position.z-=210}for(const t of trees){t.position.z+=sp;if(t.position.z>14)t.position.z-=208}
   const tx=laneX(lane);car.position.x+=(tx-car.position.x)*Math.min(1,dt*9);car.rotation.y=(car.position.x-tx)*.12;car.position.y=Math.abs(Math.sin(now/90))*.04;
   C.position.x+=(car.position.x*.6-C.position.x)*Math.min(1,dt*3);
   if(gate&&!gate.done){gate.z+=sp;gate.parts.forEach(o=>o.position.z+=sp);
    if(gate.z>=car.position.z-1.4){gate.done=true;const k=Math.round((car.position.x+RW/2-.8)/LW-.5),ok=gate.O[k]==gate.w,b=$(`#g3c [data-k="${k}"]`);
     $('#g3c').querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(gate.O[j]==gate.w)x.classList.add('ok');else if(j==k)x.classList.add('no')});
     boom3(G3,new T3.Vector3(laneX(k),2.5,car.position.z-2),ok?'#ffd36b':'#ff6b7d');
     if(ok){boost=40;P.hit(gate.w,b,Math.round(v/3));P.later(round,700)}else{G3.shake=.5;if(P.miss(gate.w,null))P.later(round,1300)}}}
   if(gate&&gate.done)gate.parts.forEach(o=>o.position.z+=sp)}})},
// 3. Bóng bay 3D: bóng bay mang từ tiếng Anh bay lên, bấm vào quả có nghĩa đúng
pop(P,G,L){const W=mixUp(G.words).slice(0,L.q);P.total=W.length;
 stage3(P,`<div class="ch g3c" id="g3c"></div>`,G3=>{const {S,C}=G3;S.background=new T3.Color('#8fd0f0');S.fog=new T3.Fog('#cfeefa',30,90);
  S.add(new T3.HemisphereLight('#ffffff','#7fb069',1.7));const sun=new T3.DirectionalLight('#ffffff',2.2);sun.position.set(6,12,10);S.add(sun);
  C.position.set(0,1,13);C.lookAt(0,1.5,0);
  const ground=new T3.Mesh(new T3.CircleGeometry(80,40),new T3.MeshStandardMaterial({color:'#7cc463'}));ground.rotation.x=-Math.PI/2;ground.position.y=-6;S.add(ground);
  const clouds=[],cmt=new T3.MeshStandardMaterial({color:'#ffffff',roughness:1});for(let c=0;c<9;c++){const g=new T3.Group();for(let s=0;s<4;s++){const b=new T3.Mesh(new T3.SphereGeometry(1.2+Math.random()*1.2,14,10),cmt);b.position.set(s*1.5-2.2,Math.random()*.6,Math.random()-.5);g.add(b)}g.position.set(-35+c*9+Math.random()*4,7+Math.random()*7,-25-Math.random()*20);S.add(g);clouds.push(g)}
  const hues=['#e0505f','#2f7fd1','#f2b33d','#3aa36b','#8a63d2','#ff7fb0'];let bs=[],i=-1,busy=false;const H0=-8,H1=10,rise=(H1-H0)/L.rise;
  const round=()=>{bs.forEach(b=>S.remove(b.g));bs=[];busy=false;i++;P.n=i;P.upd();if(i>=W.length){P.later(()=>gameEnd(P,false),500);return}
   const w=W[i],O=mixUp([w,...decoys(w,L.opt-1)]),n=O.length;$('#g3q').innerHTML=`Bấm vào quả bóng có từ mang nghĩa: <b>${esc(G.mean(w))}</b>`;
   O.forEach((x,k)=>{const g=new T3.Group(),col=hues[(i+k)%hues.length],m=new T3.MeshStandardMaterial({color:col,roughness:.22,metalness:.05}),ball=new T3.Mesh(new T3.SphereGeometry(1.25,28,20),m);ball.scale.y=1.18;g.add(ball);
    const knot=new T3.Mesh(new T3.ConeGeometry(.22,.35,10),m);knot.position.y=-1.55;g.add(knot);
    const str=new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3(0,-1.7,0),new T3.Vector3(.25,-2.6,0),new T3.Vector3(-.2,-3.5,0),new T3.Vector3(.1,-4.4,0)]),new T3.LineBasicMaterial({color:'#5a6b70'}));g.add(str);
    const lb=label(`${k+1}. ${x}`,{size:42},1.05);lb.position.set(0,0,1.45);g.add(lb);
    g.position.set((k-(n-1)/2)*Math.min(3.4,12/n),H0-k*1.1-Math.random(),Math.random()*1.5-.75);S.add(g);bs.push({g,x,k,ph:Math.random()*6})});
   $('#g3c').innerHTML=g3btns(O,null,1);$('#g3c').querySelectorAll('.opt').forEach(b=>b.onclick=()=>hit(+b.dataset.k))};
  const hit=k=>{if(busy)return;const b=bs.find(b=>b.k==k&&!b.dead);if(!b)return;const w=W[i],ok=b.x==w,btn=$(`#g3c [data-k="${k}"]`);b.dead=true;S.remove(b.g);boom3(G3,b.g.position,ok?'#ffd36b':'#ff6b7d',50);sfx('pop');
   if(btn){btn.disabled=true;btn.classList.add(ok?'ok':'no')}if(ok){busy=true;P.hit(w,btn,Math.round((H1-b.g.position.y)));$('#g3c').querySelectorAll('.opt').forEach(x=>x.disabled=true);P.later(round,700)}else P.miss(w,null)};
  G3.R.domElement.onpointerdown=e=>{const h=G3.pick(e,bs.filter(b=>!b.dead).map(b=>b.g));if(h){let o=h.object;while(o.parent&&!bs.some(b=>b.g==o))o=o.parent;const b=bs.find(b=>b.g==o);if(b)hit(b.k)}};
  G3.key(e=>{const n=+e.key;if(n>=1&&n<=bs.length)hit(n-1)});
  round();
  return (dt,now)=>{clouds.forEach(c=>{c.position.x+=dt*.8;if(c.position.x>45)c.position.x=-45});
   for(const b of bs){if(b.dead)continue;b.g.position.y+=rise*dt;b.g.position.x+=Math.sin(now/700+b.ph)*dt*.4;b.g.rotation.z=Math.sin(now/600+b.ph)*.08;
    if(b.g.position.y>H1&&b.x==W[i]&&!busy){busy=true;$('#g3c').querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.querySelector('span:last-child').textContent==W[i])x.classList.add('ok')});if(P.miss(W[i],null))P.later(round,1300)}}}})},
// 2. Leo tháp: câu khó dần, quyền trợ giúp 50:50, gợi ý, nghe
tower(P,G,L){const W=mixUp(G.words).slice(0,L.q),life={f50:1,hint:L.hint>=2?1:0,ear:L.hint>=3?1:0};P.total=W.length;let i=0;P.T3=[];
 const step=()=>{if(!P.alive())return;if(i>=W.length)return gameEnd(P,false);const w=W[i],kind=i%3,ex=G.ex(w),cz=kind==2&&ex&&hl(ex[0],w).includes('<b>'),rev=kind==1||cz,O=mixUp([w,...decoys(w,L.opt-1)]);
  const bh=Math.max(14,Math.min(26,300/W.length)),tw=`<div class="t3" aria-label="Tháp: đã xây ${P.good.length} tầng"><div class="t3s" style="--bh:${bh}px">${'<div class="t3g"></div>'}${P.T3.map((ok,j)=>`<div class="blk3 ${ok?'':'cr'} ${j==P.T3.length-1&&P.T3new?'nw':''}" style="--j:${j};--c:${['#0d7684','#6a4fc0','#d0632b','#2f7fd1','#3a8f5b','#c2557f'][j%6]}"><i class="fr"></i><i class="rt"></i><i class="lf"></i><i class="bk"></i><i class="tp"></i></div>`).join('')}</div><p class="t3n">Tầng ${P.good.length}/${W.length}</p></div>`;P.T3new=false;
  const pr=cz?`<p class="mut">Chọn từ cho chỗ trống:</p><p class="sen" lang="en">${hl(ex[0],w).replace(/<b>.*?<\/b>/,'<span class="gap"></span>')}</p>`:rev?`<p class="mut">Từ nào có nghĩa là:</p><p class="tq"><b>${esc(G.mean(w))}</b></p>`:`<p class="mut">Nghĩa của từ:</p><p class="tq"><b lang="en">${esc(w)}</b> <span class="mut sm">${posTxt(w)}</span></p>`;
  app.innerHTML=`${P.top}<div class="quiz twq"><div class="card gq">${P.hud()}${qbar(L.sec)}<p class="glab">Tầng ${i+1}/${W.length}</p>${pr}<div class="ch">${O.map((x,j)=>`<button class="opt" data-j="${j}"><span class="o">${'ABCD'[j]}</span><span ${rev?'lang="en"':''}>${esc(rev?x:G.mean(x))}</span></button>`).join('')}</div>
   <div class="lfl"><button id="f50" ${life.f50?'':'disabled'}>50:50</button><button id="lh" ${life.hint?'':'disabled'}>Gợi ý chữ đầu</button><button id="le" ${life.ear?'':'disabled'}>${ic('sound')}Nghe từ</button></div><p class="ghint" id="hh"></p></div>${tw}</div>`;P.bind();
  let ended=false;const T=qTimer(P,L.sec,()=>fin(null));
  const fin=(j,b)=>{if(ended)return;ended=true;T.stop();const ok=j!=null&&O[j]==w;app.querySelectorAll('.opt').forEach((x,m)=>{x.disabled=true;if(O[m]==w)x.classList.add('ok');else if(m==j)x.classList.add('no')});
   if(ok){P.hit(w,b,(i+1)*2);P.T3.push(1);P.T3new=true}else{if(P.T3.length)$('.t3s .blk3:last-child')?.classList.add('shk');if(!P.miss(w,$('.gq')))return}i++;P.n=i;P.later(step,ok?750:1600)};
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>fin(+b.dataset.j,b));
  $('#f50').onclick=e=>{life.f50=0;e.target.disabled=true;sfx('pop');mixUp(O.map((x,j)=>j).filter(j=>O[j]!=w)).slice(0,O.length-2).forEach(j=>{const b=$(`.opt[data-j="${j}"]`);b.disabled=true;b.classList.add('gone')})};
  $('#lh').onclick=e=>{life.hint=0;e.target.disabled=true;sfx('pop');$('#hh').textContent=`Từ đúng bắt đầu bằng "${w[0]}", có ${w.length} ký tự (${posTxt(w)})`};
  $('#le').onclick=e=>{life.ear=0;e.target.disabled=true;speak(w,'en-US')}};step()},
// 5. Nối nhanh: nhiều lượt, mỗi lượt vài cặp
match(P,G,L){const W=mixUp(G.words).slice(0,L.pairs*3),R=[];for(let i=0;i<W.length;i+=L.pairs)R.push(W.slice(i,i+L.pairs));if(R.length>1&&R.at(-1).length<3)R.at(-2).push(...R.pop());P.total=W.length;let r=0,sel=null;
 const draw=()=>{const Q=R[r],A=mixUp(Q),B=mixUp(Q),t0=Date.now();
  app.innerHTML=`${P.top}<div class="quiz"><div class="card gq">${P.hud()}${qbar(L.sec>15?0:L.sec*Q.length/2)}<p class="glab">Lượt ${r+1}/${R.length}. Bấm một từ rồi bấm nghĩa của nó.</p><div class="mt"><div>${A.map(w=>`<button class="mx" data-s="l" data-w="${esc(w)}" lang="en">${esc(w)}</button>`).join('')}</div><div>${B.map(w=>`<button class="mx" data-s="r" data-w="${esc(w)}">${esc(G.mean(w))}</button>`).join('')}</div></div></div></div>`;P.bind();
  const T=qTimer(P,L.sec>15?0:L.sec*Q.length/2,()=>{app.querySelectorAll('.mx:not([disabled])[data-s=l]').forEach(b=>P.bad.push(b.dataset.w));if(P.miss(null,$('.gq'))){r++;r<R.length?draw():gameEnd(P,false)}});
  app.querySelectorAll('.mx').forEach(b=>b.onclick=()=>{if(b.disabled)return;if(!sel||sel.dataset.s==b.dataset.s){app.querySelectorAll('.mx.on').forEach(x=>x.classList.remove('on'));sel=b;b.classList.add('on');return}
   if(sel.dataset.w==b.dataset.w){[sel,b].forEach(x=>{x.classList.remove('on');x.classList.add('ok');x.disabled=true});P.n++;P.hit(b.dataset.w,b);sel=null;if(![...app.querySelectorAll('.mx')].some(x=>!x.disabled)){T.stop();r++;P.later(()=>r<R.length?draw():gameEnd(P,false),450)}}
   else{const w=sel.dataset.s=='l'?sel.dataset.w:b.dataset.w;[sel,b].forEach(x=>{x.classList.add('no');setTimeout(()=>x.classList.remove('no','on'),450)});sel=null;P.miss(w,null)}})};draw()},
// 6. Điền vào câu
cloze(P,G,L){const W=mixUp(G.words.filter(w=>{const e=G.ex(w),m=e&&hl(e[0],w).match(/<b>(.*?)<\/b>/);return m&&m[1].split(/\s+/).length>=w.split(' ').length})).slice(0,L.q);
 if(W.length<4){app.innerHTML=P.top+'<section class="card"><p>Danh sách này chưa đủ câu ví dụ để chơi. Bạn chọn trò khác nhé.</p></section>';P.bind();return}
 seq(P,W,(w,next)=>{const E=G.ex(w),s=hl(E[0],w).replace(/<b>.*?<\/b>/,'<span class="gap" role="img" aria-label="chỗ trống"></span>'),pr=`<p class="mut">Chọn từ cho chỗ trống (từ có thể đổi dạng trong câu):</p><p class="sen" lang="en">${s}</p>${E[1]&&P.lv==1?`<p class="mut sm">${esc(E[1])}</p>`:''}`;
  mcq(P,w,{prompt:pr,rev:1,sec:P.lv>1?L.sec+4:0},next)})},
// Nghe rồi chọn từ đúng (cấp 2, 3 có đồng hồ, cấp 3 không có nút nghe chậm)
listen(P,G,L){if(!('speechSynthesis' in window)){app.innerHTML=P.top+'<section class="card"><p>Trình duyệt này không phát âm được. Bạn chọn trò khác nhé.</p></section>';P.bind();return}
 seq(P,mixUp(G.words).slice(0,L.q),(w,next)=>{const btn=`<div class="row" style="margin:0 0 14px"><button class="pri" id="sp">${ic('sound')}Nghe lại</button>${P.lv<3?`<button id="sp2">${ic('sound')}Nghe chậm</button>`:''}</div>`;
  mcq(P,w,{prompt:`<p class="mut">Nghe và chọn từ bạn nghe được:</p>${btn}`,rev:1,sec:P.lv>1?L.sec+5:0},next);
  $('#sp').onclick=()=>speak(w,'en-US');if($('#sp2'))$('#sp2').onclick=()=>{const u=new SpeechSynthesisUtterance(w);u.lang='en-US';u.rate=.55;speechSynthesis.cancel();speechSynthesis.speak(u)};setTimeout(()=>speak(w,'en-US'),300)})},
// 9. Đua tốc độ: hết giờ thì dừng, chuỗi đúng nhân điểm, sai không mất mạng mà bị trừ giờ
speed(P,G,L){P.noLives=true;const W=mixUp(G.words);let j=0,end=Date.now()+L.speed*1000;
 const q=()=>{if(!P.alive())return;const w=W[j++%W.length],rev=Math.random()<.5,O=mixUp([w,...decoys(w,L.opt-1)]);P.n=j;
  app.innerHTML=`${P.top}<div class="quiz"><div class="card gq">${P.hud()}<div class="spd"><span id="tm">${clock(Math.ceil((end-Date.now())/1000))}</span><span class="mut sm">Sai bị trừ ${P.lv+1} giây</span></div>${rev?`<p class="mut">Từ nào có nghĩa là:</p><p class="tq"><b>${esc(G.mean(w))}</b></p>`:`<p class="mut">Nghĩa của từ:</p><p class="tq"><b lang="en">${esc(w)}</b></p>`}<div class="ch">${O.map((x,m)=>`<button class="opt" data-j="${m}"><span class="o">${'ABCD'[m]}</span><span ${rev?'lang="en"':''}>${esc(rev?x:G.mean(x))}</span></button>`).join('')}</div></div></div>`;P.bind();
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=O[+b.dataset.j]==w;app.querySelectorAll('.opt').forEach(x=>x.disabled=true);b.classList.add(ok?'ok':'no');if(ok)P.hit(w,b);else{P.miss(w,$('.gq'));end-=(P.lv+1)*1000;pop($('#tm'),`-${P.lv+1}s`,0)}P.later(q,ok?200:600)})};
 P.every(()=>{const l=Math.ceil((end-Date.now())/1000),e=$('#tm');if(e){e.textContent=clock(Math.max(0,l));e.classList.toggle('hot',l<=10)}if(l<=0){const n=new Set(P.good).size;gameEnd(P,false,P.score>=L.speed*6?3:P.score>=L.speed*3?2:n?1:0)}},250);q()}};

// ---------- Kiểm tra đầu giờ ----------
const ckSet={y:SETS[0],ids:new Set(),n:10,kind:'mix',sec:20};
const rowsOfId=id=>rowsOf(cutId(id))||[];
// Tạo câu hỏi: rev = cho nghĩa, chọn từ; còn lại cho từ, chọn nghĩa. Đáp án nhiễu lấy trong các danh sách đã chọn, ưu tiên cùng từ loại
function makeCheck(ids,n,kind){const vi=new Map(ids.flatMap(id=>rowsOfId(id)).map(r=>[r[0],r[1]])),pool=[...vi.keys()],W=mixUp(pool).slice(0,n),m=w=>vi.get(w)||DICT.w[w][1];
 const dec=w=>{const p=DICT.w[w][0].split(',')[0],out=[];for(const L of [mixUp(pool),mixUp(Object.keys(DICT.w).filter(x=>DICT.w[x][4].length&&!x.includes(' ')))])for(const x of L){if(out.length>=3)return out;if(DICT.w[x][0].split(',')[0]==p&&![w,...out].some(y=>clash(x,y)))out.push(x)}return out};
 return W.map((w,j)=>{const rev=kind=='rev'||(kind=='mix'&&j%2==1),L=mixUp([w,...dec(w)]);return {w,rev,q:rev?m(w):w,o:L.map(x=>rev?x:m(x)),k:L.indexOf(w)}})}
const newCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
V.check=async()=>{if(!teacher())return location.hash='home';const my=run,code=location.hash.slice(7);app.innerHTML=head('Kiểm tra đầu giờ')+'<p class="mut">Đang mở…</p>';await Promise.all([loadLists(),loadDict()]);if(my!=run)return;
 if(code)return checkLive(code);checkSetup()};
// Bảng chọn danh sách: hàng là test (hoặc chủ đề), cột là Part 5/6/7 (hoặc Level 1/2/3), mỗi ô một nút
function ckTable(S){const y=S.y,lv=y=='lv',cols=lv?LVO:['5','6','7'],rows=lv?LISTS.lv.topics.map(t=>[t[0],t[1]]):Object.keys(LISTS[y]).map(t=>[t,'Test '+t]);
 const ids=(r,c)=>lv?LISTS.lv.lists[c][r].map((_,i)=>`lv-${c}-${r}-${i+1}`):LISTS[y][r][c].map((_,i)=>`${y==SETS[0]?'':y+'-'}${r}-${c}-${i+1}`);
 const lab=(c,i,n)=>lv?String(i+1):n>1?`${c}.${i+1}`:c;
 return `<div class="scroll"><table class="cktb ${lv?'lv':''}"><thead><tr><th>${lv?'Chủ đề':'Test'}</th>${cols.map(c=>`<th class="${lv?LVC[c]:'pt'+c}">${lv?'Level '+c:'Part '+c}</th>`).join('')}</tr></thead><tbody>${rows.map(([r,nm])=>{const all=cols.flatMap(c=>ids(r,c)),on=all.filter(id=>S.ids.has(id)).length;
  return `<tr><th><button class="ckr" data-row="${all.join(' ')}" aria-pressed="${on==all.length}" title="Chọn cả hàng">${esc(nm)}${on?`<small>${on} đã chọn</small>`:''}</button></th>${cols.map(c=>{const L=ids(r,c);return `<td class="${lv?LVC[c]:'pt'+c}">${L.map((id,i)=>`<button class="ckb" data-id="${id}" aria-pressed="${S.ids.has(id)}" aria-label="${esc(listName(id,1))}">${lab(c,i,L.length)}</button>`).join('')}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div>`}
function checkSetup(){const S=ckSet,ids=allLists(S.y),nW=[...S.ids].reduce((s,id)=>s+rowsOfId(id).length,0);
 app.innerHTML=`${head('Kiểm tra đầu giờ','','Chọn danh sách từ, rồi trình chiếu trên lớp hoặc tạo mã cho học viên làm trên điện thoại.')}
 <section class="card ck"><h2 class="sl">1. Chọn danh sách từ</h2>${pills('Chọn bộ',SETS.map(x=>[x,setName(x)]),S.y)}${S.ids.size?`<div class="ckd"><p>Đã chọn <b>${S.ids.size} danh sách, ${nW} từ</b>${S.fold?`: ${[...S.ids].map(id=>esc(listName(id,1))).join('; ')}`:''}</p><button class="${S.fold?'':'pri'}" id="fold">${S.fold?'Mở bảng để chọn lại':'Xong, thu gọn bảng'}</button><button class="link" id="clr">Bỏ chọn hết</button></div>`:'<p class="mut sm">Bấm ô để chọn danh sách, bấm tên hàng để chọn cả hàng. Có thể chọn ở nhiều bộ.</p>'}${S.fold&&S.ids.size?'':ckTable(S)}
 <h2 class="sl" id="ckn">2. Số câu</h2><div class="pl" role="radiogroup" aria-label="Số câu">${[10,15,20].map(v=>`<button role="radio" data-n="${v}" aria-checked="${v==S.n}" ${nW&&v>nW?'disabled':''}>${v} câu</button>`).join('')}</div>
 <h2 class="sl">3. Dạng câu hỏi</h2><div class="pl" role="radiogroup" aria-label="Dạng câu hỏi">${[['mix','Trộn hai dạng'],['word','Cho từ, chọn nghĩa'],['rev','Cho nghĩa, chọn từ']].map(([v,t])=>`<button role="radio" data-k="${v}" aria-checked="${v==S.kind}">${t}</button>`).join('')}</div>
 <h2 class="sl">4. Thời gian mỗi câu</h2><div class="pl" role="radiogroup" aria-label="Thời gian mỗi câu">${[[10,'10 giây'],[20,'20 giây'],[30,'30 giây'],[0,'Không giới hạn']].map(([v,t])=>`<button role="radio" data-s="${v}" aria-checked="${v==S.sec}">${t}</button>`).join('')}</div>
 <div class="row" style="margin-top:24px"><button class="pri" id="cs" ${nW<4?'disabled':''}>${ic('play')}Trình chiếu trên lớp</button><button id="cc" ${nW<4?'disabled':''}>Tạo mã cho học viên</button></div><p id="cm" class="mut sm" role="status"></p></section>
 <section class="card"><div class="ct"><h2>Các bài đã tạo</h2></div><div id="cl"><p class="mut">Đang tải…</p></div></section>`;
 const re=()=>{const k=scrollY;checkSetup();scrollTo(0,k)};
 app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{S.y=b.dataset.p;S.fold=false;re()});
 app.querySelectorAll('.ckb').forEach(b=>b.onclick=()=>{const id=b.dataset.id;S.ids.has(id)?S.ids.delete(id):S.ids.add(id);re();$(`.ckb[data-id="${id}"]`)?.focus({preventScroll:true})});
 app.querySelectorAll('.ckr').forEach(b=>b.onclick=()=>{const L=b.dataset.row.split(' '),all=L.every(id=>S.ids.has(id));L.forEach(id=>all?S.ids.delete(id):S.ids.add(id));re();$(`.ckr[data-row="${b.dataset.row}"]`)?.focus({preventScroll:true})});
 if($('#fold'))$('#fold').onclick=()=>{S.fold=!S.fold;checkSetup();const t=S.fold?$('#ckn'):$('.cktb');if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY-(S.fold?90:160)});$('#fold')?.focus({preventScroll:true})};
 if($('#clr'))$('#clr').onclick=()=>{S.ids.clear();S.fold=false;re()};
 for(const [a,f] of [['n','n'],['k','kind'],['s','sec']])app.querySelectorAll(`[data-${a}]`).forEach(b=>b.onclick=()=>{S[f]=a=='k'?b.dataset[a]:+b.dataset[a];re()});
 const Q=()=>makeCheck([...S.ids],Math.min(S.n,nW),S.kind),title=()=>`Kiểm tra ${new Date().toLocaleDateString('vi-VN')}: ${[...S.ids].map(id=>listName(id,1)).join('; ')}`.slice(0,200);
 $('#cs').onclick=()=>present({title:title(),questions:Q(),seconds:S.sec},()=>checkSetup());
 $('#cc').onclick=async e=>{e.target.disabled=true;try{const c={code:newCode(),title:title(),questions:Q(),seconds:S.sec};await Store.createCheck(c);location.hash='check-'+c.code}catch(x){e.target.disabled=false;$('#cm').textContent='Chưa tạo được. '+x.message}};
 Store.checks().then(L=>{const e=$('#cl');if(!e)return;e.innerHTML=L.length?`<table><thead><tr><th>Mã</th><th>Bài</th><th class="hide">Lúc tạo</th><th>Trạng thái</th></tr></thead><tbody>${L.map(c=>`<tr><td><a href="#check-${c.code}"><b>${c.code}</b></a></td><td>${esc(c.title)}</td><td class="hide">${when(c.created_at)}</td><td>${c.open?'<span class="tag">Đang mở</span>':'<span class="tag n">Đã đóng</span>'}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Chưa có bài nào.</p>'}).catch(x=>{const e=$('#cl');if(e)e.innerHTML=`<p class="mut">${esc(x.message)}</p>`})}
// Trình chiếu: chữ to, đếm ngược, bấm để hiện đáp án
function present(c,back){const Q=c.questions;let i=0,show=false,tick=null,left=0;
 const stop=()=>{clearInterval(tick);tick=null};
 const draw=()=>{const q=Q[i];
  app.innerHTML=`<div class="pr"><div class="prh"><span>Câu ${i+1}/${Q.length}</span>${c.seconds?`<span id="pt" class="prt">${left}</span>`:''}<button id="px">Thoát trình chiếu</button></div><div class="card prc"><p class="mut">${q.rev?'Từ nào có nghĩa là:':'Nghĩa của từ:'}</p><p class="prq" ${q.rev?'':'lang="en"'}>${esc(q.q)}</p><div class="pro">${q.o.map((x,j)=>`<div class="${show?(j==q.k?'ok':'dim'):''}"><b>${'ABCD'[j]}</b><span ${q.rev?'lang="en"':''}>${esc(x)}</span></div>`).join('')}</div>${show?`<p class="prw" lang="en"><b>${esc(q.w)}</b>${DICT.w[q.w]?.[2]?` /${esc(DICT.w[q.w][2])}/`:''}</p>`:''}<div class="row" style="justify-content:center;margin-top:22px">${i?'<button id="pp">Câu trước</button>':''}${show?`<button class="pri" id="pn">${i+1<Q.length?'Câu tiếp theo':'Xem lại tất cả từ'}</button>`:'<button class="pri" id="ps">Hiện đáp án</button>'}</div></div></div>`;
  $('#px').onclick=()=>{stop();back()};if($('#ps'))$('#ps').onclick=()=>{stop();show=true;draw()};if($('#pp'))$('#pp').onclick=()=>{i--;go()};if($('#pn'))$('#pn').onclick=()=>{i++;i<Q.length?go():summary()}};
 const go=()=>{stop();show=false;left=c.seconds;draw();if(c.seconds)tick=setInterval(()=>{left--;const e=$('#pt');if(e){e.textContent=left;e.classList.toggle('hot',left<=5)}if(left<=0){stop();show=true;draw()}},1000)};
 const summary=()=>{stop();app.innerHTML=`<div class="pr"><div class="prh"><span>Đáp án cả bài</span><button id="px">Thoát trình chiếu</button></div><div class="card"><ol class="prs">${Q.map(q=>`<li><b lang="en">${esc(q.w)}</b><span>${esc(q.rev?q.q:q.o[q.k])}</span></li>`).join('')}</ol></div></div>`;$('#px').onclick=back};
 scrollTo(0,0);go()}
// Giáo viên xem bài đã giao: mã to để chiếu lên, bảng kết quả tự cập nhật
async function checkLive(code){const my=run;let c;try{c=await Store.check(code)}catch(x){app.innerHTML=head('Kiểm tra đầu giờ','<a href="#check">Tất cả bài</a>')+`<div class="msg">${esc(x.message)}</div>`;return}if(my!=run)return;
 if(!c){app.innerHTML=head('Kiểm tra đầu giờ','<a href="#check">Tất cả bài</a>')+'<section class="card"><p>Không tìm thấy bài có mã này.</p></section>';return}
 const st=await Store.students(),nm=new Map(st.map(s=>[s.id,s]));if(my!=run)return;
 const url=location.href.split('#')[0]+'#kt-'+c.code;
 const draw=async()=>{let R=[];try{R=await Store.checkResults(c.id)}catch{}if(my!=run||!location.hash.startsWith('#check-'))return;
  const n=c.questions.length,miss={};R.forEach(r=>r.wrong.forEach(w=>miss[w]=(miss[w]||0)+1));const top=Object.entries(miss).sort((a,b)=>b[1]-a[1]).slice(0,8),avg=R.length?Math.round(R.reduce((s,r)=>s+r.score/r.total,0)/R.length*100):0;
  app.innerHTML=`${head(esc(c.title),'<a href="#check">Tất cả bài</a>')}<div class="ckh"><section class="card ckc"><p class="mut">Học viên vào trang Từ vựng, bấm "Nhập mã kiểm tra" và gõ:</p><p class="ckcode">${c.code}</p><p class="mut sm">Hoặc mở link: <a href="${url}">${esc(url)}</a></p><div class="row" style="justify-content:center"><button id="pv">${ic('play')}Trình chiếu câu hỏi</button>${c.open?'<button id="cl2">Đóng bài</button>':'<span class="tag n">Đã đóng, học viên không nộp được nữa</span>'}</div></section>
   <section class="card"><div class="tiles">${tile(0,'people','Đã nộp',R.length)}${tile(2,'star','Điểm trung bình',R.length?avg+'%':'–')}</div>${top.length?`<h3 style="margin:16px 0 8px">Từ cả lớp hay sai</h3><ul class="ckm">${top.map(([w,k])=>`<li><b lang="en">${esc(w)}</b><span class="tag n">${k} bạn sai</span></li>`).join('')}</ul>`:''}</section></div>
   <section class="card"><div class="ct"><h2>Kết quả từng bạn</h2><span class="mut sm">Tự cập nhật mỗi 5 giây</span></div>${R.length?`<div class="scroll"><table><thead><tr><th>Học viên</th><th>Điểm</th><th class="hide">Thời gian</th><th>Từ sai</th></tr></thead><tbody>${R.sort((a,b)=>b.score-a.score||a.seconds-b.seconds).map(r=>`<tr><td>${esc(nm.get(r.user_id)?.full_name||'Học viên')}</td><td><span class="tag ${r.score/r.total<.65?'n':''}">${r.score}/${r.total}</span></td><td class="hide">${clock(r.seconds)}</td><td lang="en">${r.wrong.map(esc).join(', ')||'–'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Chưa có bạn nào nộp bài.</p>'}</section>`;
  $('#pv').onclick=()=>{clearInterval(live);present(c,()=>checkLive(code))};
  if($('#cl2'))$('#cl2').onclick=async e=>{e.target.disabled=true;try{await Store.closeCheck(c.id);c.open=false;draw()}catch(x){e.target.disabled=false}}};
 await draw();const live=setInterval(()=>{if(run!=my||!location.hash.startsWith('#check-'))return clearInterval(live);draw()},5000)}
// Học viên làm bài bằng mã
V.kt=async()=>{const my=run,code=location.hash.slice(4).toUpperCase();if(!user){after='kt-'+code;location.hash='login';return}
 app.innerHTML=head('Kiểm tra từ vựng')+'<p class="mut">Đang mở bài…</p>';await Promise.all([loadLists(),loadDict()]);let c;try{c=await Store.check(code)}catch(x){c=null}if(my!=run)return;
 if(!c||!c.open){app.innerHTML=head('Kiểm tra từ vựng','<a href="#tv">Từ vựng</a>')+`<section class="card"><p>${c?'Bài kiểm tra này đã đóng.':`Không tìm thấy bài có mã <b>${esc(code)}</b>. Bạn kiểm tra lại mã với giáo viên nhé.`}</p>${ktForm()}</section>`;ktBind();return}
 let mineR=null;try{mineR=await Store.myCheckResult(c.id)}catch{}if(my!=run)return;
 if(mineR){app.innerHTML=head('Kiểm tra từ vựng','<a href="#tv">Từ vựng</a>')+`<section class="card"><h2>${esc(c.title)}</h2><p>Bạn đã nộp bài này: <b>${mineR.score}/${mineR.total}</b>.</p>${mineR.wrong.length?`<p class="mut">Từ cần ôn: <span lang="en">${mineR.wrong.map(esc).join(', ')}</span></p>`:''}</section>`;return}
 const Q=c.questions,D=teacher()?null:LB.kt(c.id),ans=(D?.ans||[]).map(x=>x??undefined);let t0=D?.t0||Date.now(),i=D?.i||0,end=D?.end||0,tick=null,left=0;const mem=()=>teacher()||LB.kt(c.id,{i,ans:Array.from(ans,x=>x??null),t0,end});
 app.innerHTML=`${head('Kiểm tra từ vựng','<a href="#tv">Từ vựng</a>')}<section class="card"><h2>${esc(c.title)}</h2><p>${Q.length} câu${c.seconds?`, mỗi câu ${c.seconds} giây, hết giờ tự sang câu sau`:''}. Bạn chỉ nộp được một lần.</p>${D?`<p><b>Bạn đang làm dở, đã tới câu ${Math.min(i+1,Q.length)}/${Q.length}.</b></p>`:''}<button class="pri" id="go">${D?'Làm tiếp':'Bắt đầu'}</button></section>`;
 const draw=()=>{const q=Q[i];app.innerHTML=`${head('Kiểm tra từ vựng')}<div class="quiz"><div class="card"><div class="qt"><p>Câu ${i+1}/${Q.length}</p>${c.seconds?`<div id="tm">${ic('clock')}<b>${left}</b></div>`:''}</div>${q.rev?`<p class="mut">Từ nào có nghĩa là:</p><p class="tq"><b>${esc(q.q)}</b></p>`:`<p class="mut">Chọn nghĩa đúng của từ:</p><p class="tq"><b lang="en">${esc(q.q)}</b></p>`}<div class="ch">${q.o.map((x,j)=>`<button class="opt" data-j="${j}"><span class="o">${'ABCD'[j]}</span><span ${q.rev?'lang="en"':''}>${esc(x)}</span></button>`).join('')}</div></div></div>`;
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ans[i]=+b.dataset.j;nx()})};
 const nx=()=>{clearInterval(tick);i++;end=0;if(i<Q.length)go();else submit()};
 const go=()=>{end||=Date.now()+c.seconds*1000;left=c.seconds&&Math.max(0,Math.min(c.seconds,Math.ceil((end-Date.now())/1000)));mem();draw();if(c.seconds)tick=setInterval(()=>{left--;const e=$('#tm b');if(e)e.textContent=left;if(left<=5)$('#tm')?.classList.add('hot');if(left<=0)nx()},1000)};
 const submit=async(st)=>{const wrong=Q.filter((q,j)=>ans[j]!=q.k).map(q=>q.w),r={check_id:c.id,score:Q.length-wrong.length,total:Q.length,wrong,seconds:Math.round((Date.now()-t0)/1000)},box=teacher()?'':LB.add(LB.me(),'kt',r,c.title);LB.kt(c.id,null);
  app.innerHTML=`${head('Kết quả kiểm tra')}<div class="quiz"><div class="card"><div class="big">${r.score}/${r.total}</div><div id="sv"><p class="mut">Đang nộp bài…</p></div></div><div class="card"><h2>Đáp án</h2><ul class="wl">${Q.map((q,j)=>`<li class="s"><span class="${ans[j]==q.k?'ans':'bad'}">${ans[j]==q.k?ic('check'):ic('x')}</span><button class="wn" data-w="${esc(q.w)}" lang="en"><b>${esc(q.w)}</b></button><div class="wv">${esc(q.rev?q.q:q.o[q.k])}</div></li>`).join('')}</ul></div></div>`;
  app.querySelectorAll('.wn').forEach(b=>b.onclick=()=>openWord(b.dataset.w,b));
  const u=LB.me(),ok=()=>{if($('#sv'))$('#sv').innerHTML='<p class="mut">Đã nộp. Giáo viên đã thấy kết quả của bạn.</p>'},save=async()=>{try{await(box?LB.send(u,box):Store.submitCheck(r));ok()}catch(x){if(!$('#sv'))return;const shut=x.message==LB.SHUT;$('#sv').innerHTML=`<div class="msg">Chưa nộp được. ${esc(x.message)}${shut||!box?'':LB.KEEP}</div>${shut?'':'<button class="pri" id="rs">Nộp lại</button>'}`;if(shut)return;$('#rs').onclick=save;if(box){const my=run;LB.onSent(u,box,()=>my==run,ok)}}};save()};
 $('#go').onclick=()=>{scrollTo(0,0);if(!D)t0=Date.now();i<Q.length?go():submit()}};
// Ô nhập mã, đặt ở trang Từ vựng và trang Tổng quan của học viên
const ktForm=()=>user&&!teacher()?`<form class="ktf" id="ktf"><label for="ktc">Nhập mã kiểm tra</label><input id="ktc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="VD: K7M2Q"><button class="pri">Vào làm bài</button></form>`:'';
const ktBind=()=>{const f=$('#ktf');if(f)f.onsubmit=e=>{e.preventDefault();const v=$('#ktc').value.trim().toUpperCase();if(/^[A-Z0-9]{5}$/.test(v))location.hash='kt-'+v;else $('#ktc').setCustomValidity('Mã gồm 5 chữ hoặc số'),$('#ktc').reportValidity()}};
