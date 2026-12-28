// Lộ trình học (#plan): chọn chặng, chọn cách học, đặt lịch học trong tuần, rồi học theo từng buổi (xem dạng lịch tuần, thẻ hoặc danh sách).
// Chuỗi ngày học (streak): mỗi ngày có làm bài, học từ hay chơi trò chơi đều được tính. Nạp sau focus.js, trước vocab.js.
const STAGES={
 1:{n:'TOEIC Nền tảng',goal:'450+',learn:'Nắm chắc các điểm ngữ pháp hay ra ở Part 5 và 6 ở mức cơ bản, học khoảng 1.700 từ vựng nền tảng theo 8 chủ đề công sở, làm quen với đề tổng hợp.',fit:'Học viên mất gốc hoặc mới bắt đầu luyện TOEIC.'},
 2:{n:'TOEIC Trung cấp',goal:'650+',learn:'Luyện ngữ pháp với câu dài và nhiều bẫy hơn, thêm khoảng 2.000 từ vựng mức 650–800, luyện Part 6 và đề tổng hợp có bấm giờ.',fit:'Học viên đã có nền tảng, muốn lên 650+.'},
 3:{n:'TOEIC Nâng cao',goal:'750+',learn:'Xử lý câu khó và bẫy tinh vi ở Part 5, 6, khoảng 950 từ vựng mức 900, luyện đề sát đề thi thật.',fit:'Học viên đã đạt khoảng 650, muốn bứt phá lên 750–900.'}};
const ROUTES={
 xen:['Ngữ pháp và từ vựng xen kẽ','Xen kẽ một bài ngữ pháp với một danh sách từ vựng, rải đều các đề tổng hợp.','Học viên muốn tiến bộ đều cả ngữ pháp lẫn từ vựng.'],
 ngu:['Tập trung ngữ pháp','Lần lượt từng chủ điểm ngữ pháp Part 5, Part 6, xen đề tổng hợp để luyện tốc độ.','Học viên sắp thi, cần chắc ngữ pháp để không mất điểm Part 5, 6.'],
 tu:['Tập trung từ vựng','Học lần lượt các danh sách từ vựng theo chủ đề, mỗi danh sách học bằng flashcard, ôn tập và trò chơi.','Học viên đã chắc ngữ pháp nhưng hay vấp từ mới.']};
const DUR=[30,60,90,120,150,180,270],WDN=['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','CN'],MILES=[3,7,14,30,60,100];
let SP=null,SPof=null,SD=null,PW=null,spView=(()=>{try{return localStorage.getItem('scoreup-planview')}catch{}})()||'grid',spWeek=null;
const loadSP=async(force)=>{if(!user){SP=null;SD=new Set();SPof=null;return}if(SPof==user.id&&!force)return;const [p,d,a]=await Promise.all([Store.studyPlan().catch(()=>null),Store.studyDays().catch(()=>[]),Store.attempts(user.id).catch(()=>[])]);
 SP=p;SPof=user.id;SD=new Set([...d,...a.map(x=>iso(new Date(x.created_at)))]);spA=a};
let spA=[];
// Ghi nhận hôm nay có học (gọi khi nộp bài, học từ, chơi trò chơi, làm kiểm tra)
function touchDay(){if(!user||teacher())return;const t=today(),k='scoreup-day-'+user.id;try{if(localStorage.getItem(k)==t)return;localStorage.setItem(k,t)}catch{}SD?.add(t);Store.addStudyDay(t).catch(()=>{try{localStorage.removeItem(k)}catch{}})}
const streakOf=S=>{let n=0,d=today();if(!S.has(d))d=plus(d,-1);while(S.has(d)){n++;d=plus(d,-1)}let best=0,run=0,prev=null;[...S].sort().forEach(x=>{run=prev&&plus(prev,1)==x?run+1:1;best=Math.max(best,run);prev=x});return {n,best:Math.max(best,n),today:S.has(today())}};

// Danh sách bài của một lộ trình: k = g (ngữ pháp), p (Part 6), m (đề tổng hợp), v (danh sách từ)
function spUnits(stage,route){const L=+stage,G=[],M=[];
 for(const t of QT){if(['mix','phrasal','collocations','part7'].includes(t.id))continue;if(L>1&&!TOMTAT[t.id]?.sao)continue;for(let s=1;s<=t.sets;s++)G.push({k:t.id=='part6'?'p':'g',t:t.id,l:L,s})}
 for(let s=1;s<=nS('mix');s++)M.push({k:'m',t:'mix',l:L,s});
 const V=allLists('lv').filter(id=>id.startsWith(`lv-${L}-`)).map(id=>({k:'v',id}));
 let U=route=='tu'?V:route=='ngu'?G:[];
 if(route=='xen'){let i=0,j=0;while(i<G.length||j<V.length){if(j>=V.length||(i<G.length&&i/G.length<=j/V.length))U.push(G[i++]);else U.push(V[j++])}}
 if(route!='tu'){const N=U.length;for(let j=M.length-1;j>=0;j--)U.splice(Math.round((j+1)*N/(M.length+1)),0,M[j])}
 return U.map((u,i)=>({...u,n:i+1}))}
const spInfo=u=>u.k=='v'?{tag:'Từ vựng',c:'v',title:listName(u.id,1).replace(/^Hacker - /,''),href:'#tv-'+u.id}:u.k=='m'?{tag:'Luyện đề',c:'m',title:`Đề tổng hợp Part 5 - Bài ${u.s}`,href:`#quiz-mix-${u.l}-${u.s}`}:{tag:u.k=='p'?'Part 6':'Ngữ pháp',c:u.k,title:`${tname(u.t)} - Bài ${u.s}`,href:`#quiz-${u.t}-${u.l}-${u.s}`};
function spStar(u){if(u.k=='v'){const p=Math.max(0,pctOf(u.id));return p>=80?3:p>=50?2:p>0?1:0}const L=spA.filter(a=>a.topic==u.t&&a.level==u.l&&a.set_no==u.s);if(!L.length)return 0;const b=best(L);return b>=80?3:b>=60?2:1}
const spDone=u=>u.k=='v'?Math.max(0,pctOf(u.id))>=50:spStar(u)>0;
// Ngày học: các ngày trong tuần đã chọn, tính từ ngày bắt đầu trong số ngày đã chọn
function spDays(P){const out=[];for(let i=0;i<P.duration;i++){const d=plus(P.start_day,i),[y,m,dd]=d.split('-').map(Number),w=(new Date(y,m-1,dd).getDay()+6)%7;if(P.weekdays.includes(w))out.push(d)}return out}
function spSessions(P){const U=spUnits(P.stage,P.route),D=spDays(P);if(!D.length)return {U,S:[],per:0};const per=Math.ceil(U.length/D.length),S=[];for(let i=0;i*per<U.length;i++)S.push({no:i+1,day:D[i]||D.at(-1),units:U.slice(i*per,i*per+per)});return {U,S,per}}
const dmy=d=>{const [y,m,dd]=d.split('-');return `${dd}/${m}/${y}`},wdOf=d=>{const [y,m,dd]=d.split('-').map(Number);return (new Date(y,m-1,dd).getDay()+6)%7};
const dLong=d=>{const [y,m,dd]=d.split('-').map(Number);return `${WDN[wdOf(d)]}, ${dd} Thg ${m}`};
const trophy=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4v1a3 3 0 0 0 3 3M17 5h3v1a3 3 0 0 1-3 3M12 12v4M8 20h8M9 16h6l1 4H8l1-4Z"/></svg>`;
const flame=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-5 3-6.5.3 2 1.2 3 2.5 3.5C11 8 11 5 12 2Z"/></svg>`;
const hexN=(n,st)=>`<span class="hex ${st}"><b>${String(n).padStart(2,'0')}</b><small>BÀI</small></span>`;

V.plan=async()=>{const my=run;if(!user){after='plan';location.hash='login';return}if(teacher())return location.hash='planlop';
 app.innerHTML=head('Lộ trình học')+'<p class="mut">Đang tải lộ trình…</p>';await Promise.all([loadLists(),loadProg()]);await loadSP(true);if(my!=run)return;
 if(!SP||PW){PW=PW||{step:1,stage:'1',route:'xen',dur:90,wd:[0,2,4],start:today()};return spWizard()}spLearn()};

// ---- Tạo lộ trình: 4 bước ----
function spWizard(){const W=PW,steps=['Chọn chặng','Cách học','Lịch học','Xác nhận'];
 const bar=`<ol class="spst" aria-label="Các bước">${steps.map((s,i)=>`<li class="${i+1==W.step?'on':i+1<W.step?'dn':''}" ${i+1==W.step?'aria-current="step"':''}><span>${i+1}</span>${s}</li>`).join('')}</ol>`;let body='';
 if(W.step==1)body=`<h2 class="sph">Bạn muốn học chặng nào?</h2><div class="spc3" role="radiogroup" aria-label="Chọn chặng">${Object.entries(STAGES).map(([k,s])=>{const U=spUnits(k,'xen'),g=U.filter(u=>u.k=='g'||u.k=='p').length,v=U.filter(u=>u.k=='v').length,m=U.filter(u=>u.k=='m').length;
   return `<button class="card spcard lv${k}" role="radio" aria-checked="${W.stage==k}" data-st="${k}"><span class="spgo">Mục tiêu ${s.goal}</span><b>Chặng: ${s.n}</b><p><strong>Chặng này bạn sẽ học:</strong> ${s.learn}</p><p><strong>Bao gồm:</strong> ${g} bài ngữ pháp Level ${k}, ${v} danh sách từ vựng Level ${k}, ${m} đề tổng hợp.</p><p><strong>Phù hợp với:</strong> ${s.fit}</p><p><strong>Thời gian học tiêu chuẩn:</strong> 90 ngày, khoảng 1 giờ mỗi ngày.</p></button>`}).join('')}</div>`;
 else if(W.step==2)body=`<h2 class="sph">Chọn cách học cho chặng ${STAGES[W.stage].n}</h2><div class="spc3" role="radiogroup" aria-label="Chọn cách học">${Object.entries(ROUTES).map(([k,[n,how,fit]])=>`<button class="card spcard" role="radio" aria-checked="${W.route==k}" data-rt="${k}"><b>${n}</b><span class="spu">${spUnits(W.stage,k).length} bài</span><p><strong>Trình tự:</strong> ${how}</p><p><strong>Phù hợp với:</strong> ${fit}</p></button>`).join('')}</div>`;
 else if(W.step==3)body=`<h2 class="sph">Thiết lập lịch học</h2><section class="card spset"><p class="spl">Thời gian học dự kiến</p><div class="spdur" role="radiogroup" aria-label="Thời gian học dự kiến">${DUR.map(d=>`<button role="radio" aria-checked="${W.dur==d}" data-du="${d}">${d} ngày</button>`).join('')}</div>
   <div class="spl2"><p class="spl">Lịch học trong tuần</p><label class="spall"><input type="checkbox" id="spall" ${W.wd.length==7?'checked':''}> Tất cả</label></div><div class="spwd" role="group" aria-label="Các ngày học trong tuần">${WDN.map((n,i)=>`<button aria-pressed="${W.wd.includes(i)}" data-wd="${i}">${n}</button>`).join('')}</div>
   <label class="spl" for="spsd">Ngày bắt đầu</label><input type="date" id="spsd" value="${W.start}" min="${plus(today(),-30)}"><p id="spm" class="spm" role="status"></p></section>`;
 else{const P={stage:+W.stage,route:W.route,weekdays:W.wd,duration:W.dur,start_day:W.start},{U,S,per}=spSessions(P),end=S.at(-1)?.day,days=spDays(P).length;
  body=`<h2 class="sph">Xác nhận lộ trình</h2><section class="card spok"><dl><div><dt>Chặng</dt><dd>${STAGES[W.stage].n} (mục tiêu ${STAGES[W.stage].goal})</dd></div><div><dt>Cách học</dt><dd>${ROUTES[W.route][0]}</dd></div><div><dt>Số buổi học</dt><dd>${S.length} buổi</dd></div><div><dt>Lịch học trong tuần</dt><dd>${W.wd.length==7?'Mỗi ngày':W.wd.map(i=>WDN[i]).join(', ')}</dd></div><div><dt>Ngày bắt đầu</dt><dd>${W.start==today()?'Hôm nay':dmy(W.start)}</dd></div></dl>
   <dl><div><dt>Tổng số bài</dt><dd>${U.length} bài</dd></div><div><dt>Số bài mỗi buổi<small>Khoảng ${per*15}–${per*20} phút mỗi buổi</small></dt><dd>${per} bài</dd></div><div><dt>Ngày hoàn thành dự kiến</dt><dd>${end?dmy(end):'–'}</dd></div></dl>
   ${per>5?`<p class="spwarn">Mỗi buổi ${per} bài là khá nặng. Bạn có thể chọn thêm ngày học trong tuần hoặc kéo dài thời gian học.</p>`:''}${days>S.length?`<p class="mut sm">Lộ trình xong sớm hơn ${days-S.length} buổi so với số ngày học đã chọn.</p>`:''}
   <p class="mut sm">Lộ trình được tính dựa trên số bài của chặng và các ngày học bạn chọn. Bạn có thể đổi chặng hoặc lập lại lịch bất cứ lúc nào.</p></section>`}
 app.innerHTML=`${head('Lộ trình học',SP?'<a href="#plan" id="spcancel">Về lộ trình đang học</a>':'',SP?'':'Lập lộ trình học riêng cho bạn chỉ trong 4 bước. Web sẽ chia bài vào từng buổi và nhắc bạn mỗi ngày.')}${bar}${body}
  <div class="row spnav">${W.step>1?`<button id="spb">${W.step==4?'Điều chỉnh lại':'Quay lại'}</button>`:''}<button class="pri" id="spn">${W.step==4?'Khởi tạo lộ trình':'Tiếp tục'}</button></div>`;
 const re=()=>{const k=scrollY;spWizard();scrollTo(0,k)};
 app.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{W.stage=b.dataset.st;re()});app.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{W.route=b.dataset.rt;re()});
 app.querySelectorAll('[data-du]').forEach(b=>b.onclick=()=>{W.dur=+b.dataset.du;re()});
 app.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{const i=+b.dataset.wd;W.wd=W.wd.includes(i)?W.wd.filter(x=>x!=i):[...W.wd,i].sort();re();$(`[data-wd="${i}"]`).focus()});
 if($('#spall'))$('#spall').onchange=e=>{W.wd=e.target.checked?[0,1,2,3,4,5,6]:[];re()};if($('#spsd'))$('#spsd').onchange=e=>{if(e.target.value)W.start=e.target.value};
 if($('#spcancel'))$('#spcancel').onclick=e=>{e.preventDefault();PW=null;spLearn()};
 if($('#spb'))$('#spb').onclick=()=>{W.step=W.step==4?3:W.step-1;scrollTo(0,0);spWizard()};
 $('#spn').onclick=async e=>{if(W.step==3&&!W.wd.length){$('#spm').textContent='Bạn chọn ít nhất một ngày học trong tuần nhé.';return}if(W.step<4){W.step++;scrollTo(0,0);return spWizard()}
  e.target.disabled=true;try{SP=await Store.saveStudyPlan({stage:+W.stage,route:W.route,weekdays:W.wd,duration:W.dur,start_day:W.start});PW=null;scrollTo(0,0);spLearn()}catch(x){e.target.disabled=false;alert('Chưa lưu được lộ trình. '+x.message)}}}

// ---- Trang học theo lộ trình ----
function spLearn(){const P=SP,{U,S}=spSessions(P),T=today(),done=U.filter(spDone).length;
 const st=s=>{const d=s.units.filter(spDone).length;return d==s.units.length?'ok':s.day==T?'now':s.day<T?(d?'part':'late'):'next'};
 const sNow=S.find(s=>st(s)!='ok'&&s.day<=T)||S.find(s=>st(s)!='ok'),sOk=S.filter(s=>st(s)=='ok').length,STK=streakOf(SD);
 const tro=s=>{const n=s.units.reduce((a,u)=>a+spStar(u),0);return Math.round(n/s.units.length)};
 const stTxt=s=>{const k=st(s);return k=='ok'?'Đã hoàn thành':k=='now'?'Hôm nay':k=='late'?`Trễ ${gapDays(s.day,T)} ngày`:k=='part'?'Đang học dở':`Dự kiến ${dLong(s.day)}`};
 const uLine=u=>{const i=spInfo(u),s=spStar(u),d=spDone(u);return `<li class="${d?'ok':s?'part':''}"><a href="${i.href}">${esc(i.title)}</a><span class="sptag t${i.c}">${i.tag}</span></li>`};
 let view='';
 if(spView=='grid'){let mo='';view=`<div class="spgrid">${S.map(s=>{const m=s.day.slice(0,7),sep=m!=mo?(mo=m,`<p class="spmo"><span>Tháng ${+m.slice(5)} năm ${m.slice(0,4)}</span></p>`):'';return `${sep}<article class="spses ${st(s)}" ${s==sNow?'id="spcur"':''}><header><span class="spb">Buổi ${s.no}${st(s)=='ok'?ic('check'):''}</span><span class="spd">${dLong(s.day)}</span><span class="sptr">${trophy}${tro(s)}/3</span></header><ul>${s.units.map(uLine).join('')}</ul><p class="spstat">${stTxt(s)}</p></article>`}).join('')}</div>`}
 else if(spView=='list'){let mo='';view=`<div class="splist">${S.map(s=>{const m=s.day.slice(0,7),sep=m!=mo?(mo=m,`<p class="spmo"><span>Tháng ${+m.slice(5)} năm ${m.slice(0,4)}</span></p>`):'';return `${sep}<section class="spblk ${st(s)}" ${s==sNow?'id="spcur"':''}><header><span class="spb">Buổi ${s.no}${st(s)=='ok'?ic('check'):''}</span><span class="spd">${dLong(s.day)} · ${stTxt(s)}</span><span class="sptr">${trophy}${tro(s)}/3</span></header>${s.units.map(u=>{const i=spInfo(u),x=spStar(u),d=spDone(u);return `<a class="spu1" href="${i.href}">${hexN(u.n,d?'ok':x?'part':'')}<span class="spt"><b>${esc(i.title)}</b><small><span class="sptag t${i.c}">${i.tag}</span> ${stars(x)} ${x}/3</small></span><span class="spgo2">${d?'Ôn lại':'Học ngay'}</span></a>`}).join('')}</section>`}).join('')}</div>`}
 else{const d0=spWeek||(()=>{const d=sNow?.day||T;return plus(d,-wdOf(d))})();spWeek=d0;const wk=[0,1,2,3,4,5,6].map(i=>plus(d0,i)),[y,m]=d0.split('-');
  view=`<div class="spwk"><div class="spwkh"><button class="ib" id="spwp" aria-label="Tuần trước">${ic('prev')}</button><button class="ib" id="spwn" aria-label="Tuần sau"><span style="display:inline-block;transform:scaleX(-1)">${ic('prev')}</span></button><b>Tháng ${+m} năm ${y}</b><button class="link" id="spwt">Tuần này</button></div><div class="spwkg">${wk.map(d=>{const ss=S.filter(s=>s.day==d);return `<div class="spday ${d==T?'tdy':''}"><p class="spdh"><span>${WDN[wdOf(d)]}</span><b>${+d.slice(8)}</b></p>${ss.map(s=>`<div class="spdc ${st(s)}"><span class="spb">Buổi ${s.no}${st(s)=='ok'?ic('check'):''}</span>${s.units.map(u=>{const i=spInfo(u),x=spStar(u),dn=spDone(u);return `<a class="spu2" href="${i.href}">${hexN(u.n,dn?'ok':x?'part':'')}<span class="sptag t${i.c}">${i.tag}</span><span class="spt2">${esc(i.title)}</span><span class="sptr">${trophy}${x}/3</span></a>`}).join('')}</div>`).join('')||'<p class="spfree">Nghỉ</p>'}</div>`}).join('')}</div></div>`}
 const wk7=[0,1,2,3,4,5,6].map(i=>plus(plus(T,-wdOf(T)),i));
 app.innerHTML=`${head('Lộ trình học','',`Chặng ${esc(STAGES[P.stage].n)} · ${ROUTES[P.route][0]}`)}
 <div class="splay"><div>
  <section class="card sptop"><div class="sptt"><h2>${esc(STAGES[P.stage].n)}<button class="ib" id="spi" aria-expanded="false" aria-controls="spinfo" aria-label="Thông tin lộ trình">i</button></h2><div class="spvw" role="group" aria-label="Kiểu xem">${[['week','cal','Lịch tuần'],['grid','box','Dạng thẻ'],['list','book','Danh sách']].map(([k,i,t])=>`<button class="ib" data-vw="${k}" aria-pressed="${spView==k}" aria-label="${t}" title="${t}">${ic(i)}</button>`).join('')}</div><button id="spchg">${ic('redo')}Đổi chặng</button></div>
   <div id="spinfo" hidden class="spinfo"><p>${STAGES[P.stage].learn}</p><p>Lịch học: ${P.weekdays.length==7?'mỗi ngày':P.weekdays.map(i=>WDN[i]).join(', ')}, từ ${dmy(P.start_day)}, ${P.duration} ngày. Ngày hoàn thành dự kiến: ${S.at(-1)?dmy(S.at(-1).day):'–'}.</p></div>
   <div class="spsum"><span><b>${sOk}/${S.length}</b> buổi đã xong</span><span><b>${done}/${U.length}</b> bài</span><span class="pbar big"><i style="width:${U.length?Math.round(done/U.length*100):0}%"></i></span>${sNow?`<a class="btn pri" href="#spcur" id="spjump">${sNow.day<T?'Học tiếp':'Học hôm nay'}: Buổi ${sNow.no}</a>`:'<span class="tag">Đã hoàn thành lộ trình!</span>'}</div></section>
  ${view}</div>
  <aside class="card spstk"><div class="spfl ${STK.today?'on':''}">${flame}<b>${STK.n}</b></div><h2>Giữ chuỗi mỗi ngày, điểm số đi xa</h2><p class="mut sm" style="text-align:center">${STK.today?'Hôm nay bạn đã học rồi, chuỗi được giữ.':STK.n?'Học một bài hôm nay để giữ chuỗi nhé!':'Học một bài hôm nay để bắt đầu chuỗi.'} Chuỗi dài nhất: ${STK.best} ngày.</p>
   <div class="spw7" aria-label="Tuần này">${wk7.map(d=>`<span class="${SD.has(d)?'on':''} ${d==T?'tdy':''}" title="${dLong(d)}">${flame}<small>${WDN[wdOf(d)].replace('Thứ ','T')}</small></span>`).join('')}</div>
   <ol class="sprule"><li>Làm bất kỳ bài tập, bài kiểm tra hay học một danh sách từ vựng.</li><li>Duy trì chuỗi bằng việc học mỗi ngày, dù chỉ 10 phút.</li><li>Mở khóa các mốc mới theo số ngày liên tiếp.</li></ol>
   <div class="spmile">${MILES.map(n=>`<span class="${STK.best>=n?'on':''}"><b>${n}</b><small>ngày</small></span>`).join('')}</div></aside></div>`;
 app.querySelectorAll('[data-vw]').forEach(b=>b.onclick=()=>{spView=b.dataset.vw;try{localStorage.setItem('scoreup-planview',spView)}catch{}spLearn();$(`[data-vw="${spView}"]`).focus()});
 $('#spi').onclick=e=>{const o=$('#spinfo').hidden;$('#spinfo').hidden=!o;e.currentTarget.setAttribute('aria-expanded',o)};
 $('#spchg').onclick=()=>{if(!confirm('Đổi chặng sẽ lập lại lộ trình từ đầu. Các bài bạn đã làm vẫn được giữ và tính là đã xong. Tiếp tục?'))return;PW={step:1,stage:String(P.stage),route:P.route,dur:P.duration,wd:[...P.weekdays],start:today()};scrollTo(0,0);spWizard()};
 if($('#spjump'))$('#spjump').onclick=e=>{e.preventDefault();if(spView=='week'){spWeek=null;spLearn()}$('#spcur')?.scrollIntoView({behavior:calm()?'auto':'smooth',block:'center'})};
 if($('#spwp'))$('#spwp').onclick=()=>{spWeek=plus(spWeek,-7);spLearn()};if($('#spwn'))$('#spwn').onclick=()=>{spWeek=plus(spWeek,7);spLearn()};if($('#spwt'))$('#spwt').onclick=()=>{spWeek=plus(T,-wdOf(T));spLearn()}}

// ---- Giáo viên: lộ trình và chuỗi ngày học của cả lớp (#planlop) ----
V.planlop=async()=>{if(!teacher())return V.plan();const my=run;app.innerHTML=head('Lộ trình học của lớp')+'<p class="mut">Đang tải…</p>';let st,P,D,A;
 try{[st,P,D,A]=await Promise.all([Store.students(),Store.studyPlansAll(),Store.studyDaysAll(),Store.attempts(),loadLists()])}catch(x){app.innerHTML=head('Lộ trình học của lớp')+`<div class="msg">${esc(x.message)}</div>`;return}if(my!=run)return;
 const T=today(),rows=st.map(s=>{const p=P.find(x=>x.user_id==s.id),S=new Set([...D.filter(d=>d.user_id==s.id).map(d=>d.day),...A.filter(a=>a.user_id==s.id).map(a=>iso(new Date(a.created_at)))]),k=streakOf(S);let info=null;
  if(p){const {U,S:ss}=spSessions(p),mine=A.filter(a=>a.user_id==s.id),dn=u=>u.k!='v'&&mine.some(a=>a.topic==u.t&&a.level==u.l&&a.set_no==u.s),due=ss.filter(x=>x.day<=T),gu=U.filter(u=>u.k!='v');
   info={stage:STAGES[p.stage].n,route:ROUTES[p.route][0],due:due.length,total:ss.length,g:gu.filter(dn).length,gt:gu.length,late:due.filter(x=>!x.units.filter(u=>u.k!='v').every(dn)).length}}return {s,k,info}}).sort((a,b)=>(b.info?.late??-1)-(a.info?.late??-1));
 app.innerHTML=`${head('Lộ trình học của lớp','','Học viên nào đã lập lộ trình, đang học chặng nào, chuỗi ngày học hiện tại.')}<section class="card"><div class="scroll"><table><thead><tr><th>Học viên</th><th>Chặng</th><th>Bài ngữ pháp đã làm</th><th>Buổi đến hạn còn thiếu bài</th><th>Chuỗi ngày học</th></tr></thead><tbody>${rows.map(({s,k,info})=>`<tr><td><a href="#student-${esc(s.id)}">${esc(s.full_name)}</a></td><td>${info?`${esc(info.stage)}<br><small class="mut">${esc(info.route)}</small>`:'<span class="tag n">Chưa lập lộ trình</span>'}</td><td>${info?`${info.g}/${info.gt}`:'–'}</td><td>${info?(info.late?`<span class="tag bad">${info.late} buổi</span>`:'<span class="tag">Đúng tiến độ</span>'):'–'}</td><td><span class="spfl sm ${k.today?'on':''}">${flame}${k.n} ngày</span></td></tr>`).join('')}</tbody></table></div><p class="mut sm" style="margin:12px 0 0">Phần từ vựng của lộ trình xem chi tiết ở mục Lịch ôn từ và tiến độ từng danh sách.</p></section>`};
