// Tự lưu bài: giữ bài đang làm dở và kết quả chưa gửi được ngay trên máy học viên, riêng cho từng tài khoản.
// Nạp sau game.js, trước vocab.js. Bốn ngăn trong trình duyệt, <id> là mã tài khoản:
//   scoreup-lam-<id>  bài đang làm dở       scoreup-cho-<id>  kết quả đang chờ gửi       scoreup-tu-<id>  tiến độ từ vựng đang chờ gửi       scoreup-kt-<id>  bài kiểm tra đầu giờ đang làm
const LB=(()=>{
 const mem={},key=(n,u)=>`scoreup-${n}-${u}`; // mem: dùng tạm khi trình duyệt không cho lưu
 const get=(n,u,d)=>{const k=key(n,u);if(k in mem)return structuredClone(mem[k]);try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch{return d}};
 const put=(n,u,v)=>{const k=key(n,u);try{if(Object.keys(v).length)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k);delete mem[k]}catch{mem[k]=structuredClone(v)}};
 const me=()=>user&&!teacher()?user.id:'';
 // Dấu của bộ câu hỏi: câu hỏi đã được sửa thì không ghép đáp án cũ vào nữa
 const mark=q=>{let h=5381;for(const c of JSON.stringify(q))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
 const count=a=>a.filter(x=>x!=null).length,now=()=>Date.now();

 // ---- 1. Bài đang làm dở ----
 const whole=z=>!z.lim&&!z.doan&&count(z.ans)==z.qs.length; // dạng xem đáp án ngay: chọn hết là xong, không đổi được nữa
 const recOf=z=>{const off=from(TP(z.id),z.s),w=z.qs.map((q,i)=>z.ans[i]!=q[2]?i:-1).filter(i=>i>=0);
  return {topic:z.id,level:z.l,set_no:z.s,score:z.qs.length-w.length,total:z.qs.length,wrong:w.map(i=>i+off),chosen:w.map(i=>z.ans[i]??-1),seconds:Math.max(0,Math.min(z.lim?z.lim*60:86400,Math.round((now()-z.t0)/1000)))}};
 const snap=()=>{const u=me(),z=quiz;if(!u||!z||z.done||!z.qs||location.hash.slice(1)!='quiz-'+z.k||!count(z.ans))return;
  if(whole(z)&&!z.box){z.rec=recOf(z);z.box=add(u,'bai',z.rec)}
  const D=get('lam',u,{});D[z.k]={h:z.h||=mark(z.qs),n:z.qs.length,lim:z.lim,i:z.i,g:z.g||0,ans:Array.from(z.ans,x=>x??null),flag:[...(z.flag||[])],used:now()-z.t0,at:now(),box:z.box,rec:z.rec};
  const K=Object.keys(D).sort((a,b)=>D[b].at-D[a].at);for(const k of K.slice(40))delete D[k];
  put('lam',u,D);if(z.box&&!z.sent){z.sent=1;flush().catch(()=>{})}};
 const drop=k=>{const u=me();if(!u)return;const D=get('lam',u,{});delete D[k];put('lam',u,D)};
 const draft=(k,qs)=>{const u=me(),d=u&&get('lam',u,{})[k];if(!d)return null;if(d.h==mark(qs))return d;drop(k);return null};
 const load=(z,d)=>{z.lim=d.lim;z.i=d.i;z.g=d.g;z.ans=d.ans.map(x=>x??undefined);z.flag=new Set(d.flag);z.t0=now()-d.used;z.box=d.box;z.rec=d.rec;z.sent=1;z.h=d.h};
 const ago=t=>new Date(t).toDateString()==new Date().toDateString()?'hôm nay lúc '+new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}):'lúc '+when(t);
 // Màn hình hỏi: làm tiếp hay làm lại từ đầu
 const ask=(d,h,go,again)=>{const c=count(d.ans),all=c==d.n,end=!!d.box;
  app.innerHTML=`<div class="quiz">${h}<section class="card" id="lb"><h2>${end?'Bạn đã làm xong bài này':'Bạn đang làm dở bài này'}</h2><p style="margin:8px 0 6px">Đã làm <b>${c}/${d.n} câu</b>, ${ago(d.at)}.${all&&!end?' Bạn chỉ còn bấm "Nộp bài".':''}</p>${d.lim?`<p class="mut">Còn ${clock(Math.ceil(d.lim*60-d.used/1000))}. Đồng hồ đã dừng khi bạn rời trang và chạy lại khi bạn làm tiếp.</p>`:''}<div class="row" style="margin-top:18px"><button class="pri" id="lbt">${end?'Xem kết quả':'Làm tiếp'}</button><button id="lbl">Làm lại từ đầu</button></div></section></div>`;
  $('#lbt').onclick=()=>{scrollTo(0,0);go()};$('#lbl').onclick=()=>{if(!end&&!confirm(`Bỏ ${c} câu đã làm và bắt đầu lại từ đầu?`))return;scrollTo(0,0);again()}};

 // ---- 2. Kết quả chờ gửi ----
 // Mỗi kết quả vào ngăn chờ trước rồi mới gửi, gửi xong mới lấy ra. try: đã thử gửi lúc nào, fin: lần thử đó đã kết thúc hẳn; trước khi gửi lại thì xem máy chủ đã nhận chưa để không bị trùng.
 const WAIT=20000;let busy=null,timer=0,last={};
 const add=(u,kind,rec,name)=>{const L=get('cho',u,[]),id=now().toString(36)+Math.random().toString(36).slice(2,7);
  L.push({id,kind,rec,name,day:today(),at:now(),after:Math.max(0,...mine.map(a=>+a.id||0))});put('cho',u,L);return id};
 const waiting=(u=me())=>u?get('cho',u,[]):[],has=(u,id)=>waiting(u).some(x=>x.id==id),open=(u=me())=>waiting(u).filter(x=>!x.no);
 const SHUT='Giáo viên đã đóng bài kiểm tra này nên web không nhận nữa. Bạn chụp màn hình kết quả gửi giáo viên nhé.';
 const same=(a,b)=>['topic','level','set_no','score','total','seconds'].every(k=>a[k]==b[k])&&(a.wrong||[]).join()==(b.wrong||[]).join();
 const edit=(u,id,f)=>put('cho',u,get('cho',u,[]).flatMap(x=>x.id==id?f(x)||[]:[x]));
 const landed=async(x,u)=>x.kind=='kt'?!!await Store.myCheckResult(x.rec.check_id):(await Store.attempts(u)).filter(a=>+a.id>x.after&&same(a,x.rec)).length>(x.twin||0);
 const late=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('Mạng đang chậm.')),WAIT))]);
 // Đúng tài khoản mới gửi: hai bạn dùng chung máy, tab kia có thể đã đăng nhập tài khoản khác
 const right=async u=>{if(!Store.who)return;const id=await Store.who();if(id==u)return;throw Error(id?'Máy này vừa đăng nhập tài khoản khác ở tab khác. Bạn đăng nhập lại tài khoản của mình nhé.':'Bạn kiểm tra mạng hoặc đăng nhập lại nhé.')};
 const work=async u=>{let sent=0,wait=0;
  for(const {id} of waiting(u)){const x=waiting(u).find(y=>y.id==id);if(!x||x.no||me()!=u)continue;
   if(x.try&&!x.fin&&now()-x.try<WAIT){wait=WAIT;last[id]='Đang chờ máy chủ trả lời.';continue}
   try{await late(right(u));if(!(x.try&&await late(landed(x,u)))){edit(u,id,y=>({...y,try:now(),fin:0}));
     let over=1;try{await late(x.kind=='kt'?Store.submitCheck(x.rec):Store.save(x.rec)).catch(e=>{over=e.message!='Mạng đang chậm.';throw e})}finally{edit(u,id,y=>over?{...y,fin:1}:{...y,try:now()})}}
    edit(u,id,()=>null);delete last[id];sent=1;put('cho',u,waiting(u).map(y=>y.kind=='bai'&&x.kind=='bai'&&same(y.rec,x.rec)&&y.after==x.after?{...y,twin:(y.twin||0)+1}:y));
    x.day==today()?touchDay():Store.addStudyDay(x.day).catch(()=>{})}
   catch(e){const no=x.kind=='kt'&&/row-level/.test(e.message);last[id]=no?SHUT:viet(e.message);if(no)edit(u,id,y=>({...y,no:1}))}}
  if(sent&&me()==u)try{mine=await Store.attempts(u)}catch{}
  await words(u);
  clearTimeout(timer);if(open(u).length||Object.keys(get('tu',u,{})).length)timer=setTimeout(()=>flush().catch(()=>{}),wait+(wait?500:60000))};
 // Mỗi lúc chỉ một tab gửi, để hai tab không gửi cùng một bài
 const flush=()=>{const u=me();if(!u)return Promise.resolve();const go=()=>navigator.locks?navigator.locks.request('scoreup-gui',()=>work(u)):work(u);
  const p=(busy||Promise.resolve()).catch(()=>{}).then(go);busy=p;return p.finally(()=>{if(busy==p)busy=null;note()})};
 // Gửi một bài và báo kết quả; chưa gửi được thì báo lỗi, bài vẫn nằm trong ngăn chờ
 const send=async(u,id)=>{if(waiting(u).find(x=>x.id==id)?.no)throw Error(SHUT);if(has(u,id))await flush();if(has(u,id))throw Error(last[id]||'Bạn kiểm tra mạng nhé.')};
 const KEEP='<br>Bài của bạn vẫn được giữ trên máy này và sẽ tự gửi lại khi có mạng. Bạn đừng đăng xuất hay xóa dữ liệu trình duyệt trước lúc đó nhé.';

 // Bài kiểm tra đầu giờ đang làm: nhớ câu đang làm, đáp án và lúc hết giờ của câu đó
 const kt=(id,v)=>{const u=me(),K=get('kt',u,{});if(v===undefined)return K[id];if(v)K[id]=v;else delete K[id];put('kt',u,K)};

 // ---- 3. Tiến độ từ vựng (Flashcard, Ôn tập - Kiểm tra) ----
 const word=r=>{const u=me();if(!u||!LIVE)return;const T=get('tu',u,{});T[r.list_id]=r;put('tu',u,T)};
 const words=async u=>{const T=get('tu',u,{}),K=Object.keys(T);if(!K.length||me()!=u)return;
  try{await late(right(u));const S=new Map((await late(Store.progress0())).map(r=>[r.list_id,r]));
   for(const k of K){const r=T[k];if(!(Date.parse(S.get(k)?.updated_at)>Date.parse(r.updated_at)))await late(Store.setProgress0(r));wordOk(u,r)}}catch(e){console.error(e)}};
 const wordOk=(u,r)=>{const T=get('tu',u,{});if(T[r.list_id]?.updated_at==r.updated_at){delete T[r.list_id];put('tu',u,T)}};
 if(LIVE){Store.progress0=Store.progress;Store.setProgress0=Store.setProgress;
 Store.setProgress=async r=>{const u=me();await right(u);await Store.setProgress0(r);wordOk(u,r)};
 Store.progress=async()=>{const L=await Store.progress0(),T=get('tu',me(),{});return [...L.filter(r=>!(T[r.list_id]&&Date.parse(T[r.list_id].updated_at)>=Date.parse(r.updated_at))),...Object.values(T).filter(t=>!L.some(r=>r.list_id==t.list_id&&Date.parse(r.updated_at)>Date.parse(t.updated_at)))]}}

 // ---- 4. Nhắc trên trang Tổng quan ----
 const nameOf=x=>x.kind=='kt'?esc(x.name||'Kiểm tra từ vựng'):`${tname(x.rec.topic)} - Level ${x.rec.level} - Bài ${x.rec.set_no}`;
 let all=false;
 function note(){$('#lbh')?.remove();if((location.hash.slice(1)||'home')!='home'||!me()||!$('.dash'))return;const u=me(),D=get('lam',u,{}),W=waiting(u),
   K=Object.keys(D).filter(k=>!D[k].box&&QT.some(t=>t.id==k.split('-')[0])).sort((a,b)=>D[b].at-D[a].at);if(!K.length&&!W.length)return;
  // Gọn trên điện thoại: chỉ hiện mục mới nhất, phần còn lại mở bằng "Xem thêm"
  const line=(t,s,b)=>`<div class="row" style="flex-wrap:nowrap;justify-content:space-between;padding:6px 0"><span style="line-height:1.35"><b>${t}</b><br><span class="mut sm">${s}</span></span>${b?`<span style="flex:none">${b}</span>`:''}</div>`,
   dr=(k,h='')=>{const [t,l,s]=k.split('-');return line(`${h}${tname(t)} - Level ${l} - Bài ${s}`,`Đã làm ${count(D[k].ans)}/${D[k].n} câu, ${ago(D[k].at)}`,`<a class="btn" href="#quiz-${k}">Làm tiếp</a>`)},
   why=x=>esc(x.no?SHUT:last[x.id]||'Đang chờ gửi.'),res=(x,h='',b='')=>line(h+nameOf(x),`${x.rec.score}/${x.rec.total}, ${ago(x.at)}. ${why(x)}`,x.no?`<button data-lbx="${x.id}">Bỏ nhắc</button>`:b),
   go=W.some(x=>!x.no)?'<button class="pri" id="lbg">Gửi lại</button>':'',R=W.length>1?W:[],more=R.length+Math.max(0,K.length-1);
  $('.dash').insertAdjacentHTML('beforebegin',`<section class="card" id="lbh" style="margin-bottom:14px;padding:10px 18px">${W.length==1?res(W[0],'Kết quả chưa gửi được: ',go):W.length?line(`${W.length} kết quả chưa gửi được`,why(W.find(x=>!x.no)||W[0]),go):''}${K.length?dr(K[0],'Bài đang làm dở: '):''}${more?`<button class="link sm" id="lbm" aria-expanded="${all}">${all?'Thu gọn':`Xem thêm ${more} bài`}</button>${all?R.map(x=>res(x)).join('')+K.slice(1).map(k=>dr(k)).join(''):''}`:''}</section>`);
  if($('#lbm'))$('#lbm').onclick=()=>{all=!all;note();$('#lbm')?.focus({preventScroll:true})};
  document.querySelectorAll('[data-lbx]').forEach(b=>b.onclick=()=>{edit(u,b.dataset.lbx,()=>null);note()});
  if($('#lbg'))$('#lbg').onclick=e=>{e.target.disabled=true;e.target.textContent='Đang gửi…';flush().catch(()=>{})}}
 const home=V.home;V.home=function(...a){const r=home.apply(V,a);note();return r};

 // ---- 5. Lúc nào thì lưu ----
 // Sau mỗi lần bấm hoặc chọn đáp án, khi rời trang, và mỗi 5 giây để giữ đúng đồng hồ
 for(const e of ['click','change'])document.addEventListener(e,()=>snap());
 addEventListener('pagehide',snap);setInterval(()=>{if(!document.hidden)snap()},5000);
 const back=async()=>{if(document.hidden)return snap();if(!user)return;
  // Tab khác vừa đăng nhập tài khoản khác: tải lại trang để không lẫn bài của hai bạn
  if(Store.who){const id=await Store.who().catch(()=>0);if(id&&user&&id!=user.id){snap();quiz=null;return location.reload()}}
  if(open().length)flush().catch(()=>{})};
 document.addEventListener('visibilitychange',back);addEventListener('focus',back);addEventListener('online',()=>flush().catch(()=>{}));
 // Vừa mở trang hoặc vừa đăng nhập: gửi nốt bài còn chờ
 let seen='';addEventListener('hashchange',()=>start());const start=()=>{const u=me();if(u==seen)return;seen=u;if(u)flush().catch(()=>{})};setInterval(start,1500);
 // Đăng xuất khi còn bài chưa gửi thì hỏi lại
 document.addEventListener('click',e=>{if(!e.target.closest?.('#out'))return;snap();const n=open().length;if(n&&!confirm(`Còn ${n} kết quả chưa gửi tới giáo viên. Nếu đăng xuất, kết quả chỉ được gửi khi bạn đăng nhập lại trên máy này. Bạn vẫn muốn đăng xuất?`)){e.stopImmediatePropagation();e.preventDefault()}},true);
 return {get,put,me,add,has,send,snap,drop,draft,load,ask,recOf,word,kt,KEEP,SHUT,onSent:(u,id,on,f)=>{const t=setInterval(()=>{if(!on())return clearInterval(t);if(!has(u,id)){clearInterval(t);f()}},1000)}}})();
