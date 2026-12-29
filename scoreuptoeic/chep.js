// Dictation (#chep): nghe từng câu trong đề ScoreUp tự soạn rồi chép lại. Ba cách học như Dictation bên Talkroot: Nghe chép, Nghe check, Nghe full.
// Nội dung: chep/nc-<đề>.json (câu, nghĩa, mốc giây), do cong-cu/cat-cau.py tạo ra. Audio và ảnh dùng chung với Luyện đề: luyende/<đề>/.
// Nạp sau luubai.js và chep-so.js, trước vocab.js. Không sửa file khác: mục menu và lời nhắc được gắn từ đây.
(()=>{
const VER=2,DE=[[1,'ScoreUp 2027 Test 1'],[2,'ScoreUp 2027 Test 2']],SP=[.75,.85,.9,1,1.25],LAP=[[0,'Tắt'],[1,'1 lần'],[2,'2 lần'],[3,'3 lần'],[5,'5 lần'],[10,'10 lần'],[99,'Không giới hạn']];
const PT={1:['Mô tả tranh','Mỗi bài 3 tranh'],2:['Hỏi đáp','Mỗi bài 5 câu hỏi kèm đáp án'],3:['Hội thoại','Mỗi bài một đoạn hội thoại'],4:['Bài nói','Mỗi bài một bài nói']};
const CD=[['chep','Nghe chép'],['check','Nghe check'],['full','Nghe full']],TT={moi:'Chưa làm',dang:'Đang làm dở',xong:'Đã làm'};
const sv=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,PAUSE=sv('<path d="M8.500 5.500v13M15.500 5.500v13"/>'),NEXT=sv('<path d="M9.500 5.500 16 12l-6.500 6.500"/>');

// ---- Dữ liệu ----
const C={},get=async t=>C[t]??=await fetch(`chep/nc-${t}.json?v=${VER}`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{throw Error('Không tải được bài Dictation. Bạn kiểm tra mạng rồi tải lại trang nhé.')});
const tenDe=t=>DE.find(d=>d[0]==t)?.[1]||'Đề '+t,ma=(t,b)=>`${t}-${b.k}`,cauSo=b=>b.a==b.z?`câu ${b.a}`:`câu ${b.a} đến ${b.z}`,tenBai=b=>b.ten||`${PT[b.p][0]}, ${cauSo(b)}`;
const tim=async id=>{const m=/^(\d+)-(\d+-\d+)$/.exec(id||'');if(!m||!DE.some(d=>d[0]==m[1]))return null;const D=await get(+m[1]),b=D.bai.find(b=>b.k==m[2]);return b?{t:+m[1],b,D}:null};
const giong=v=>`${v[0]=='W'?'Nữ':'Nam'}, giọng ${v.slice(2)=='Br'?'Anh':'Mỹ'}`,nhan=(b,c)=>b.p==1?`Câu ${c.n}, ý ${c.nh}`:b.p==2?`Câu ${c.n}, ${c.nh=='Q'?'câu hỏi':'đáp án '+c.nh}`:'';
const dau=b=>{let h=5381;for(const c of b.cau.map(c=>c.t).join('|'))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)}; // lời đã sửa thì không ghép bài dở cũ vào

// ---- Lưu bài làm (cùng cách với Luyện đề) ----
// Kết quả ghi vào máy trước, rồi gửi lên bảng dictation_results. Gửi không được thì nằm hàng chờ, tự gửi lại khi có mạng, mỗi 30 giây và mỗi lần mở web.
// cid giữ cho một bài gửi lại nhiều lần vẫn chỉ thành một dòng. Bài đang dở chép lên dictation_progress để đổi máy vẫn làm tiếp và giáo viên xem được.
// Hai bảng nằm trong dictation.sql; chạy xong đặt CONFIG.dictation = true. Chưa bật thì hàng chờ giữ nguyên trên máy, bật lên là tự gửi.
const uid=()=>user?.id||'khach',kS=id=>`chep-lam-${uid()}-${id}`,kR=()=>'chep-kq-'+uid(),kO=()=>'chep-cho-'+uid(),kX=()=>'chep-xong-'+uid();
const MEM={},rd=(k,d)=>{if(k in MEM)return structuredClone(MEM[k]);try{const v=localStorage.getItem(k);if(v!=null)return JSON.parse(v)??d}catch{}return d};
const wr=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));delete MEM[k]}catch{v==null?delete MEM[k]:MEM[k]=structuredClone(v)}}; // máy đầy hoặc không cho lưu: giữ tạm khi trang còn mở
const server=()=>LIVE&&!!CONFIG.dictation,hv=()=>!!user&&!teacher(),TB=n=>Store.sb.from('dictation_'+n);
const uu=()=>self.crypto?.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^Math.random()*16>>c/4).toString(16));
const cho=()=>rd(kO(),[]).length;
let fl0=null;const flush=()=>fl0??=(async()=>{let er=null;try{if(!server()||!hv())return;const u=uid();for(const r of rd(kO(),[])){if(uid()!=u)break;try{chk(await TB('results').upsert(r,{onConflict:'cid',ignoreDuplicates:true}));wr('chep-cho-'+u,rd('chep-cho-'+u,[]).filter(y=>y.cid!=r.cid))}catch(x){er=x}}}finally{fl0=null}if(er)throw er})();
const luuKq=async r=>{const x={...r,user_id:uid(),cid:uu(),done_at:new Date().toISOString()};wr(kR(),[...rd(kR(),[]),x].slice(-120));if(LIVE)wr(kO(),[...rd(kO(),[]),x]);touchDay();await flush()};
const lai=()=>{if(LIVE&&hv()&&cho())flush().catch(()=>{}).then(noiLuu)};
addEventListener('online',lai);setInterval(lai,3e4);setTimeout(lai,4e3);
let ban=false,S=null,X=null; // ban: có thay đổi chưa chép lên máy chủ; S: bài đang làm; X: {t,b,id} bài đang mở
const luu=()=>{if(!S||!X||!hv())return;S.u=Math.max(Date.now(),(rd(kX(),{})[X.id]||0)+1);wr(kS(X.id),S);ban=true};
const day=async()=>{if(!ban||!server()||!hv()||!S||!X)return;ban=false;const m=X.id;try{chk(await TB('progress').upsert({user_id:uid(),bai:m,state:S,updated_at:new Date(S.u).toISOString()},{onConflict:'user_id,bai'}))}catch{ban=true}};
setInterval(day,15e3);document.addEventListener('visibilitychange',()=>{if(document.hidden)day()});
const bo=id=>{ban=false;wr(kS(id),null);wr(kX(),{...rd(kX(),{}),[id]:Date.now()});if(server()&&hv())TB('progress').delete().eq('user_id',uid()).eq('bai',id).then(()=>{},()=>{})};
const keo=async()=>{if(!server()||!hv())return;try{const D=rd(kX(),{});for(const r of chk(await TB('progress').select('bai,state').eq('user_id',uid()))){const u=r.state?.u||0;if(u<=(D[r.bai]||0))bo(r.bai);else if(u>(rd(kS(r.bai))?.u||0))wr(kS(r.bai),r.state)}}catch{}};
const doDang=()=>{const p=kS(''),L=[];try{for(const k of Object.keys(localStorage))if(k.startsWith(p))L.push(k.slice(p.length))}catch{}for(const k in MEM)if(k.startsWith(p))L.push(k.slice(p.length));return [...new Set(L)].map(id=>[id,rd(kS(id))]).filter(x=>x[1]&&soXong(x[1])).sort((a,b)=>b[1].u-a[1].u)};
const soXong=s=>Math.max(Object.values(s.c||{}).filter(x=>x.r||x.g?.trim()).length,Object.keys(s.k||{}).length);
// Bản xem thử, vai giáo viên: vài kết quả mẫu, kèm bài thật bạn vừa làm ở vai học viên
const MAU=[['s2','1-3-32',.86,1],['s3','1-1-1',.95,2],['s4','1-3-32',.62,2],['s5','1-2-7',.74,3]];
const mauR=()=>MAU.map(([u,id,q,d],i)=>({cid:'mau'+i,user_id:u,test:+id[0],bai:id,mode:'chep',mau:q,seconds:600+i*140,done_at:new Date(Date.now()-d*864e5).toISOString()}));
const dayDu=async r=>{if(r.answers&&!r.mau)return r;if(server()&&!r.mau&&!r.answers)return {...r,...chk(await TB('results').select('answers').eq('cid',r.cid).single())};
 const f=await tim(r.bai);let h=7;const A=f.b.cau.map((c,i)=>{const w=c.t.replace(/[.,?!]/g,'').split(' ');const g=w.filter((x,j)=>{h=(h*31+j+i*3)%101;return h/101<r.mau||x.length>5}).join(' ').toLowerCase(),z=ChepSo.cham(c.t,g);return {g,d:z.d,n:z.n,x:z.thua}});return {...r,...diem(A),answers:A}};
const allR=async()=>{const loc=rd(kR(),[]);if(server()){let out=[];for(let i=0;;i+=1000){const d=chk(await TB('results').select('user_id,cid,test,bai,mode,score,total,pct,seconds,done_at').order('id',{ascending:false}).range(i,i+999));out=out.concat(d);if(d.length<1000)break}if(teacher())return out;const c=new Set(out.map(r=>r.cid));return [...out,...loc.filter(r=>!c.has(r.cid))]}
 if(!teacher())return loc;return DEMO?[...rd('chep-kq-s1',[]),...await Promise.all(mauR().map(dayDu))]:[]};
const allP=async()=>{if(!teacher())return[];if(server())return chk(await TB('progress').select('user_id,bai,state,updated_at').order('updated_at',{ascending:false}).limit(500));
 return DEMO?Object.keys(localStorage).filter(k=>k.startsWith('chep-lam-s1-')).map(k=>({user_id:'s1',bai:k.slice(12),state:rd(k),updated_at:new Date(rd(k).u||Date.now()).toISOString()})):[]};
const pctOf=a=>a.n?Math.floor(a.d/(a.n+(a.x||0))*100):0,diem=A=>({score:A.filter(a=>a.n&&a.d==a.n&&!a.x).length,total:A.length,pct:Math.round(A.reduce((s,a)=>s+pctOf(a),0)/A.length)});

// ---- Âm thanh: một thẻ audio, tải trọn file rồi tua đúng tới câu, để cắt câu chuẩn và mạng chập chờn vẫn nghe tiếp được ----
const BL={},IM='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
const tai=u=>BL[u]??=fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(e=>{delete BL[u];throw e});
let au=null,the=0,raf=0,tm=0,phatDang=false,loiAu='';
const dung=()=>{the++;cancelAnimationFrame(raf);clearTimeout(tm);clearTimeout(tmLap);if(au)au.pause();if(phatDang){phatDang=false;nutPhat()}};
const cho1=(a,ev)=>new Promise((ok,no)=>{a.addEventListener(ev,ok,{once:true});a.addEventListener('error',()=>no(0),{once:true})});
async function doan(u,s,e,o={}){dung();const me=the,a=au??=new Audio;phatDang=true;loiAu='';nutPhat();
 try{if(a.dataset.u!=u){a.src=IM;a.play().catch(()=>{});bao('Đang tải âm thanh…');const v=await tai(u);if(me!=the)return;bao('');a.src=v;a.dataset.u='';a.load();if(a.readyState<1)await cho1(a,'loadedmetadata');if(me!=the)return;a.dataset.u=u}
  a.defaultPlaybackRate=a.playbackRate=o.toc||1;a.currentTime=s;await a.play();if(me!=the)return a.pause()}
 catch(x){if(me!=the)return;phatDang=false;nutPhat();return bao(x?.name=='NotAllowedError'?'Bấm nút phát để nghe nhé.':'Chưa tải được âm thanh. Bạn kiểm tra mạng rồi bấm phát lại nhé.')}
 const het=()=>{if(me!=the)return;dung();o.tien?.(1);o.het?.()},nhip=()=>{if(me!=the)return;if(a.currentTime>=e||a.ended)return het();o.tien?.(Math.max(0,(a.currentTime-s)/(e-s)));raf=requestAnimationFrame(nhip)};nhip();
 // Trang bị ẩn thì khung hình ngừng chạy, nên có thêm đồng hồ để vẫn dừng đúng câu
 const canh=()=>{if(me!=the)return;const c=(e-a.currentTime)/a.playbackRate*1000;c<=5?het():tm=setTimeout(canh,Math.max(20,c))};canh()}
const bao=t=>{loiAu=t;const e=$('#chtb');if(e)e.textContent=t};
const file=i=>`luyende/${X.t}/${X.b.f[X.b.cau[i].f||0]}.mp3`;

// ---- Màn hình học ----
let cd='chep',lap=0,con=0,tmLap=0,hienNghia=true,anChu=false,muc=.5,laiDs=null,sec0=0,cham1=Date.now();
const n=()=>X.b.cau.length,cau=()=>X.b.cau[S.i],o=()=>S.c[S.i]??={},toc=()=>{const v=+rd('chep-toc',1);return SP.includes(v)?v:1};
const xongC=i=>cd=='check'?!!S.k[i]:!!S.c[i]?.r;
const nutPhat=()=>{const b=$('#chpl');if(b){b.innerHTML=phatDang?PAUSE:ic('play');b.setAttribute('aria-label',phatDang?'Dừng':'Phát câu này');b.classList.toggle('on',phatDang)}};
const tien=f=>{const b=$('#chbar');if(b&&document.activeElement!=b)b.value=Math.round(f*1000)};
function nghe(tu=0,tuLap){if(!tuLap){con=lap;if(cd!='full'){const x=o();x.ng=(x.ng||0)+1;const d=$('#chln');if(d)d.textContent=x.ng;luu()}}const i=S.i,c=cau();toFull();
 doan(file(i),tu||c.s,c.e,{toc:toc(),tien:f=>tien(tu?(tu-c.s+f*(c.e-tu))/(c.e-c.s):f),het:()=>{toFull();if(!$('.chp')||S.i!=i)return;
  if(cd=='full'){if(i+1<n()){tmLap=setTimeout(()=>{S.i=i+1;nho();nghe(0,1)},180);return}if(con>0){con--;tmLap=setTimeout(()=>{S.i=0;nho();nghe(0,1)},900)}return}
  if(con>0&&!xongC(i)){con--;tmLap=setTimeout(()=>nghe(0,1),1000)}}})}
const tuNao=(c,k)=>{const j=k+1<c.w.length?c.w[k+1]:c.e;doan(file(X.b.cau.indexOf(c)),Math.max(c.s,c.w[k]-.04),Math.min(c.e,j+.03),{toc:Math.min(1,toc())})};

function khung(){const {t,b}=X;app.innerHTML=`<div class="chp">${head(esc(tenBai(b)),'<a href="#chep">Dictation</a>',`${esc(tenDe(t))}, Part ${b.p}, ${cauSo(b)}`)}
 <div class="chsg" role="group" aria-label="Cách học">${CD.map(([k,x])=>`<button type="button" data-cd="${k}" aria-pressed="${k==cd}">${x}</button>`).join('')}</div>
 <div class="chg"><div class="chm"><section class="card chpy" id="chpy" aria-label="Trình phát"></section><section class="card chcu" id="chcu"></section></div><aside class="chs" id="chs"></aside></div>${teacher()?'<p class="mut sm">Tài khoản giáo viên làm thử nên không lưu bài.</p>':''}</div>`;
 document.querySelectorAll('[data-cd]').forEach(x=>x.onclick=()=>{if(cd==x.dataset.cd)return;dung();cd=x.dataset.cd;S.m=cd;wr('chep-cd',cd);document.querySelectorAll('[data-cd]').forEach(y=>y.setAttribute('aria-pressed',y==x));ve()});ve()}
function ve(){X.kq=0;may();the2();ben()}
// Trình phát
function may(){const c=cau(),lb=nhan(X.b,c);$('#chpy').innerHTML=`<div class="cht"><b id="chso">${cd=='full'?'Cả bài, câu':'Câu'} ${S.i+1}/${n()}</b><span>${lb?lb+' · ':''}${giong(c.v)}</span></div>
 <input type="range" id="chbar" min="0" max="1000" value="0" aria-label="Vị trí trong câu, kéo để nghe từ chỗ đó">
 <div class="chdk"><div class="chn"><button type="button" class="ib" id="chpr" aria-label="Câu trước" ${S.i?'':'disabled'}>${ic('prev')}</button><button type="button" id="chpl" class="chpl"></button><button type="button" class="ib" id="chnx" aria-label="Câu sau" ${S.i+1<n()?'':'disabled'}>${NEXT}</button></div>
 <div class="chse"><label>Tốc độ<select id="chtc">${SP.map(v=>`<option value="${v}" ${v==toc()?'selected':''}>${v}x</option>`).join('')}</select></label><label>Tự lặp<select id="chlp">${LAP.map(([v,x])=>`<option value="${v}" ${v==lap?'selected':''}>${x}</option>`).join('')}</select></label></div></div>
 <p class="mut sm cht2">${cd=='full'?'':`Đã nghe <b id="chln">${S.c[S.i]?.ng||0}</b> lần. `}<span id="chtb" role="status">${esc(loiAu)}</span></p>`;nutPhat();
 $('#chpl').onclick=()=>phatDang?(dung(),toFull(),tien(0)):nghe();$('#chpr').onclick=()=>toi(S.i-1);$('#chnx').onclick=()=>toi(S.i+1);
 $('#chtc').onchange=e=>{wr('chep-toc',+e.target.value);if(phatDang)nghe(0,1)};$('#chlp').onchange=e=>{lap=con=+e.target.value;wr('chep-lap',lap);if(lap&&!phatDang)nghe()};
 $('#chbar').onchange=e=>{const c=cau();nghe(c.s+(c.e-c.s)*Math.min(.97,e.target.value/1000));e.target.blur()}}
function toi(i,im){if(i<0||i>=n())return;dung();S.i=i;luu();if(X.kq)X.kq=0;if(cd=='full')nho();else ve();if(!im)nghe();vao()}
const vao=()=>{if(cd=='chep'&&matchMedia('(hover:hover)').matches)$('#chgo:not(:disabled)')?.focus({preventScroll:true})};
// Danh sách câu bên cạnh
function ben(){const D=X.b.cau.filter((_,i)=>xongC(i)).length,b=X.b,c=cau();
 $('#chs').innerHTML=`${b.anh?`<figure class="card chim"><img src="luyende/${X.t}/${b.anh[c.f||0]}" alt="Ảnh câu ${c.n}" width="900" height="600"><figcaption class="mut sm">Ảnh câu ${c.n}</figcaption></figure>`:''}
 <section class="card chds"><div class="ct"><h2>Các câu</h2><span class="mut sm">${cd=='full'?`${n()} câu`:`xong ${D}/${n()}`}</span></div><div class="chl">${b.cau.map((c,i)=>{const r=cd=='chep'?S.c[i]?.r:0,k=cd=='full'?'':cd=='check'?S.k[i]?'r':'':r?r.d==r.n&&!r.x?'r':'w':S.c[i]?.g?.trim()?'h':'';return `<button type="button" data-i="${i}" class="${k}" ${i==S.i?'aria-current="true"':''} aria-label="Câu ${i+1}${k=='r'?', đã xong':k=='w'?', chép chưa đúng hết':k=='h'?', đang chép':''}">${i+1}</button>`}).join('')}</div>${cd=='chep'?'<p class="lgc"><span class="r">Đúng hết</span><span class="w">Chưa đúng hết</span></p>':''}</section>`;
 document.querySelectorAll('.chl [data-i]').forEach(x=>x.onclick=()=>toi(+x.dataset.i))}
function the2(){cd=='chep'?veChep():cd=='check'?veCheck():veFull()}

// ---- Nghe chép ----
const KHEN=['Chính xác, bạn chép đúng cả câu!','Đúng hết rồi, tai nghe tốt lắm!','Chuẩn từng từ!','Tuyệt, không sai từ nào!'];
const dong=O=>O.map(x=>x.t=='ok'?`<span>${esc(x.a)}</span>`:x.t=='sai'?`<span class="chsai"><s>${esc(x.b)}</s> <b>${esc(x.a)}</b></span>`:x.t=='thieu'?`<span class="chth"><b>${esc(x.a)}</b></span>`:`<span class="chdu"><s>${esc(x.b)}</s></span>`).join(' ');
const chu=O=>{const h=t=>O.some(x=>x.t==t);return `<p class="lgc sm">${h('sai')?'<span class="chsai"><s>gõ sai</s> <b>sửa lại</b></span>':''}${h('thieu')?'<span class="chth"><b>còn thiếu</b></span>':''}${h('thua')?'<span class="chdu"><s>gõ thừa</s></span>':''}</p>`};
const goiY=w=>w.replace(/[A-Za-z0-9’']+/g,m=>m[0]+m.slice(1).replace(/[A-Za-z0-9]/g,'_'));
const dapAn=c=>`<div class="chda"><p class="psg" lang="en">${esc(c.t)}</p><p class="mut">${esc(c.vi)}</p></div>`;
function veChep(){const c=cau(),x=o(),r=x.r,W=c.t.split(' '),L=x.lat||[],khungG=!r&&(x.gy||L.length);
 $('#chcu').innerHTML=`${c.ten&&!r?`<p class="chten">Tên riêng: <b lang="en">${c.ten.map(esc).join(', ')}</b></p>`:''}${khungG?`<p class="chkg" lang="en" aria-label="Gợi ý">${W.map((w,j)=>L.includes(j)?`<b>${esc(w)}</b>`:`<span>${x.gy?esc(goiY(w)):'<i style="--l:'+Math.max(2,w.replace(/[^\w]/g,'').length)+'"></i>'}</span>`).join(' ')}</p>`:''}
 <label for="chgo" class="chlb">Gõ lại câu bạn nghe được</label><textarea id="chgo" rows="2" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done" ${r?'disabled':''}>${esc(x.g||'')}</textarea>
 ${r?'':`<div class="row chb"><button type="button" class="pri" id="chkt">Kiểm tra</button><button type="button" id="chgy" ${x.gy?'disabled':''}>Gợi ý chữ đầu</button><button type="button" id="chl1">Mở 1 từ</button><button type="button" class="link" id="chbo">Xem đáp án</button></div><p class="mut sm chph">Enter: kiểm tra. Esc: nghe lại. Viết hoa và dấu câu không tính.</p>`}
 <div id="chkq" aria-live="polite">${r?kqCau(c,x):''}</div>`;
 const g=$('#chgo');g.oninput=()=>{x.g=g.value;S.started=1;luu()};g.onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing){e.preventDefault();kiem()}};
 g.onfocus=()=>document.body.classList.add('chgo');g.onblur=()=>document.body.classList.remove('chgo');
 if(r)return nutKq();$('#chkt').onclick=()=>kiem();$('#chgy').onclick=()=>{x.gy=1;luu();veChep();vao()};$('#chbo').onclick=()=>kiem(1);
 $('#chl1').onclick=()=>{const c2=W.map((_,j)=>j).filter(j=>!L.includes(j)),da=new Set(ChepSo.cham(c.t,x.g||'').O.filter(q=>q.a).map((q,j)=>q.t=='ok'?j:-1)),ch=c2.filter(j=>!da.has(j)),j=(ch.length?ch:c2)[0];if(j==null)return;x.lat=[...L,j];luu();veChep();tuNao(c,j);vao()}}
function kqCau(c,x){const r=x.r,O=ChepSo.cham(c.t,x.g||'').O,het=r.d==r.n&&!r.x,cuoi=X.b.cau.every((_,i)=>S.c[i]?.r);
 return `<div class="chfb ${het?'good':'bad'}"><b>${x.bo?'Đáp án đây, bạn nghe lại vài lần nhé.':het?KHEN[S.i%KHEN.length]:`Đúng ${r.d}/${r.n} từ${r.x?`, thừa ${r.x} từ`:''}.`}</b></div>${x.bo||het?'':`<p class="chdg" lang="en">${dong(O)}</p>${chu(O)}`}${dapAn(c)}<div class="row chb"><button type="button" class="pri" id="chti">${cuoi?'Xem kết quả':'Câu tiếp theo'}</button><button type="button" id="chng">${ic('sound')}Nghe lại</button><button type="button" id="chl2">Làm lại câu này</button></div>`}
const keTiep=()=>{for(let k=1;k<=n();k++){const i=(S.i+k)%n();if(!xongC(i))return i}return -1};
function nutKq(){$('#chti').onclick=()=>{const i=keTiep();i<0?ketThuc():toi(i)};if($('#chng'))$('#chng').onclick=()=>nghe();$('#chl2').onclick=()=>{if(cd=='check'){delete S.k[S.i];delete S.kl[S.i]}else{const x=o();S.c[S.i]={lan:x.lan||1,ng:x.ng};}luu();ve();nghe();vao()}}
function kiem(xem){const x=o(),c=cau();if(!xem&&!(x.g||'').trim()){bao('Bạn gõ những gì nghe được trước nhé.');return $('#chgo').focus()}
 dung();const z=ChepSo.cham(c.t,x.g||'');x.r=xem?{d:0,n:z.n,x:0}:{d:z.d,n:z.n,x:z.thua};if(xem)x.bo=1;x.lan=(x.lan||0)+1;S.started=1;luu();document.body.classList.remove('chgo');veChep();ben();$('#chti').focus({preventScroll:true});$('#chkq').scrollIntoView({block:'nearest'})}

// ---- Nghe check: che bớt từ, chạm để mở. Không chấm điểm, học viên tự so ----
const NHE=new Set('a an the of to in on at for and or but is are am was were be been i you he she it we they my your our his her its their me us them this that do does did with from by as if so not can will would could should have has had there'.split(' '));
const che=c=>{const W=c.t.split(' ').map((w,i)=>({i,w:w.toLowerCase().replace(/[^a-z0-9']/g,'')})).filter(x=>x.w),k=muc>=1?W.length:Math.max(1,Math.round(muc*W.length));return new Set(W.sort((a,b)=>NHE.has(a.w)-NHE.has(b.w)||b.w.length-a.w.length||a.i-b.i).slice(0,k).map(x=>x.i))};
function veCheck(){const c=cau(),A=che(c),D=S.k[S.i],L=S.kl[S.i]||[];
 $('#chcu').innerHTML=`<div class="chmu" role="group" aria-label="Che bao nhiêu từ"><span>Che</span>${[.3,.5,1].map(m=>`<button type="button" data-m="${m}" aria-pressed="${m==muc}">${m*100}%</button>`).join('')}</div>${D?'':'<p class="mut sm">Nghe câu, đoán thầm từ bị che, rồi chạm vào ô để xem mình nghe đúng không.</p>'}
 <p class="chch" lang="en">${c.t.split(' ').map((w,j)=>{if(!A.has(j)||D||L.includes(j))return A.has(j)?`<b>${esc(w)}</b>`:esc(w);const m=w.match(/^(.*?)([.,?!:;]*)$/);return `<button type="button" data-o="${j}" style="--l:${Math.max(2,m[1].length)}" aria-label="Từ thứ ${j+1} đang che, chạm để mở"></button>${esc(m[2])}`}).join(' ')}</p>
 ${D?`${dapAn(c)}<div class="row chb"><button type="button" class="pri" id="chti">${keTiep()<0?'Xem kết quả':'Câu tiếp theo'}</button><button type="button" id="chng">${ic('sound')}Nghe lại</button><button type="button" id="chl2">Làm lại câu này</button></div>`:`<div class="row chb"><button type="button" id="chmh">Mở hết</button></div>`}`;
 document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{muc=+b.dataset.m;wr('chep-muc',muc);delete S.kl[S.i];veCheck()});
 const mo=J=>{S.kl[S.i]=[...new Set([...L,...J])];S.started=1;if([...A].every(j=>S.kl[S.i].includes(j)))S.k[S.i]=1;luu();veCheck();ben();if(S.k[S.i])$('#chti').focus({preventScroll:true})};
 document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;mo([j]);tuNao(c,j)});if($('#chmh'))$('#chmh').onclick=()=>{dung();mo([...A])};if(D)nutKq()}

// ---- Nghe full ----
function veFull(){$('#chcu').innerHTML=`<div class="chmu"><button type="button" id="chhn" aria-pressed="${hienNghia}">Hiện nghĩa</button><button type="button" id="chac" aria-pressed="${anChu}">Ẩn chữ</button></div><p class="mut sm">Bấm nút phát để nghe liền cả bài, hoặc bấm số để nghe từ câu đó.</p>
 <ol class="chf ${anChu?'an':''}">${X.b.cau.map((c,i)=>`<li data-f="${i}"><button type="button" aria-label="Nghe từ câu ${i+1}">${i+1}</button><div><p class="psg" lang="en">${esc(c.t)}</p>${hienNghia?`<p class="mut sm">${esc(c.vi)}</p>`:''}</div></li>`).join('')}</ol>`;
 $('#chhn').onclick=()=>{hienNghia=!hienNghia;veFull()};$('#chac').onclick=()=>{anChu=!anChu;veFull()};document.querySelectorAll('.chf li>button').forEach(b=>b.onclick=()=>toi(+b.parentElement.dataset.f));toFull()}
const toFull=()=>{if(cd!='full')return;document.querySelectorAll('.chf li').forEach(l=>{const h=+l.dataset.f==S.i;l.classList.toggle('h',h);if(h&&phatDang)l.scrollIntoView({block:'nearest'})})};
const nho=()=>{may();ben();toFull()};

// ---- Kết quả cả bài ----
let saved='';const noiLuu=()=>{saved=teacher()?'Tài khoản giáo viên làm thử nên không lưu bài.':!server()?(DEMO?'Bản xem thử: bài làm lưu trên trình duyệt này.':'Bài làm được lưu trên máy này.'):cho()?'Chưa gửi được bài. Bài đang giữ trên máy này và sẽ tự gửi lại khi có mạng. <button type="button" class="link" id="chgl">Gửi lại ngay</button>':'Đã lưu bài làm, giáo viên xem được.';
 const e=$('#chsv');if(e){e.innerHTML=saved;if($('#chgl'))$('#chgl').onclick=ev=>{ev.target.textContent='Đang gửi…';flush().catch(()=>{}).then(noiLuu)}}};
function ketThuc(){dung();const chep=cd=='chep',A=chep?X.b.cau.map((_,i)=>{const x=S.c[i]||{},r=x.r||{d:0,n:1,x:0};return {g:(x.g||'').slice(0,400),d:r.d,n:r.n,x:r.x,...(x.bo?{bo:1}:{}),...(x.gy?{gy:1}:{}),...(x.lat?.length?{mo:x.lat.length}:{}),lan:x.lan||1,ng:x.ng||0}}):null,z=chep?diem(A):{score:n(),total:n(),pct:100},T=S;
 if(hv()){luuKq({test:X.t,bai:X.id,mode:cd,...z,answers:A,seconds:Math.min(86400,Math.round(S.sec||0))}).catch(()=>{}).then(noiLuu);bo(X.id)}
 S=moi();S.m=cd;if(!chep)S.c=T.c;else S.k=T.k,S.kl=T.kl;if(hv()&&soXong(S))luu(); // cách học kia đang dở thì giữ lại
 X.kq=1;const L=X.D.bai,j=L.indexOf(X.b),nx=L[j+1],sai=chep?A.map((a,i)=>a.d==a.n&&!a.x?-1:i).filter(i=>i>=0):[];scrollTo(0,0);
 app.innerHTML=`<div class="quiz chkq">${head('Kết quả','<a href="#chep">Dictation</a>',`${esc(tenDe(X.t))}, ${esc(tenBai(X.b))}`)}<div class="card">${chep?`<div class="big">${z.score}/${z.total}</div><p>câu chép đúng hết, trung bình đúng ${z.pct}% số từ.</p><h2>${z.pct>=95?'Rất tốt, bạn nghe rõ gần hết rồi!':z.pct>=75?'Khá ổn, nghe lại vài câu bên dưới nhé':'Bạn đã làm xong, nghe thêm vài lần sẽ quen tai hơn'}</h2>`:`<h2>Bạn đã nghe check xong ${n()} câu</h2><p>Thử chuyển sang Nghe chép để gõ lại cả câu nhé.</p>`}<p class="mut" id="chsv">Đang lưu…</p>
 <div class="row chb">${sai.length&&sai.length<n()?'<button type="button" class="pri" id="chsa">Làm lại câu chưa đúng</button>':''}${nx?`<a class="btn ${sai.length&&sai.length<n()?'':'pri'}" href="#chep-${ma(X.t,nx)}">Bài tiếp theo</a>`:''}<button type="button" id="chla">${chep?'Làm lại cả bài':'Sang Nghe chép'}</button><button type="button" id="chfu">Nghe full</button><a class="btn" href="#chep">Về danh sách</a></div></div>${chep?`<section class="card"><h2>Từng câu</h2>${tungCau(X.b,A)}</section>`:''}</div>`;noiLuu();ngheCau();
 const vaoLai=(k,f)=>()=>{cd=k;f?.();S.m=cd;wr('chep-cd',cd);khung();scrollTo(0,0);if(cd!='full'){nghe();vao()}};
 if($('#chsa'))$('#chsa').onclick=vaoLai('chep',()=>{S.c={};A.forEach((a,i)=>{if(!sai.includes(i))S.c[i]=T.c[i];else S.c[i]={lan:a.lan}});S.i=sai[0];luu()});
 $('#chla').onclick=vaoLai('chep',()=>{if(chep)S.c={};S.i=0});$('#chfu').onclick=vaoLai('full',()=>{S.i=0})}
const tungCau=(b,A)=>`<ol class="chtc">${b.cau.map((c,i)=>{const a=A[i]||{g:'',d:0,n:1},het=a.n&&a.d==a.n&&!a.x,O=ChepSo.cham(c.t,a.g||'').O,g=[a.bo&&'xem đáp án',a.gy&&'gợi ý chữ đầu',a.mo&&`mở ${a.mo} từ`,a.lan>1&&`làm ${a.lan} lần`,a.ng&&`nghe ${a.ng} lần`].filter(Boolean).join(', ');
 return `<li><span class="tag ${het?'':'n'}">${a.bo?'–':pctOf(a)+'%'}</span><div><p lang="en">${a.bo||!a.g?`<span class="mut">${a.bo?'':'Chưa gõ. '}</span>${esc(c.t)}`:het?esc(c.t):dong(O)}</p>${g?`<p class="mut sm">${g}</p>`:''}</div><button type="button" class="ib" data-ng="${i}" aria-label="Nghe câu ${i+1}">${ic('sound')}</button></li>`}).join('')}</ol>`;
const ngheCau=()=>document.querySelectorAll('[data-ng]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ng,c=X.b.cau[i];doan(file(i),c.s,c.e,{toc:toc()})});

// ---- Danh sách bài ----
let de=0,pt='',tt='';
async function trang(my){const L0=teacher()?[]:(await keo(),doDang());let R=[],W=[],er='';try{R=await allR();W=await allP()}catch(e){er=e.message;if(!teacher())R=rd(kR(),[])}const nhanBai=async id=>{const f=await tim(id).catch(()=>null);return f?`${tenDe(f.t)}, ${tenBai(f.b)}`:id};
 de=DE.some(d=>d[0]==(de||+rd('chep-de',1)))?de||+rd('chep-de',1):1;const D=await get(de);if(my!=run)return;R.sort((a,b)=>b.done_at.localeCompare(a.done_at));
 const best=id=>R.filter(r=>r.bai==id&&r.mode=='chep').reduce((m,r)=>Math.max(m,r.pct),-1),ck=id=>R.some(r=>r.bai==id),half=Object.fromEntries(L0),tr=id=>half[id]?'dang':!teacher()&&ck(id)?'xong':'moi';
 const st=teacher()?await Store.students():[],ten=u=>st.find(s=>s.id==u)?.full_name||'–',Tn={};for(const id of new Set([...R.slice(0,200),...W].map(r=>r.bai).concat(L0.map(x=>x[0]))))Tn[id]=await nhanBai(id);if(my!=run)return;
 app.innerHTML=`${head('Dictation','','Nghe từng câu tiếng Anh rồi chép lại. Lời thoại và audio lấy từ đề do ScoreUp tự soạn.')}
 ${LIVE&&hv()&&cho()?'<div class="card chcard"><p id="chsv"></p></div>':''}
 ${L0.length?`<section class="card chcard"><div class="ct"><h2>Đang làm dở</h2></div>${L0.slice(0,3).map(([id,s])=>`<div class="chdo"><p><b>${esc(Tn[id])}</b><br><span class="mut sm">Đã làm ${soXong(s)} câu, ${when(s.u)}</span></p><a class="btn" href="#chep-${id}">Làm tiếp</a></div>`).join('')}</section>`:''}
 <details class="card chla"><summary>Dictation là gì, học thế nào?</summary><div><ul><li><b>Nghe chép:</b> nghe rồi gõ lại cả câu, web chỉ ra từ sai, từ thiếu và từ thừa.</li><li><b>Nghe check:</b> câu hiện sẵn nhưng che bớt từ, bạn đoán thầm rồi chạm để xem.</li><li><b>Nghe full:</b> nghe liền cả bài, có chữ và nghĩa.</li></ul><p>Dictation hiện hết lời thoại của đề, nên bạn làm đề trong Luyện đề trước rồi hãy nghe chép.</p></div></details>
 <div class="card chlo"><div class="chsg" role="group" aria-label="Chọn đề">${DE.map(([id,x])=>`<button type="button" data-de="${id}" aria-pressed="${id==de}">${esc(x.replace('ScoreUp 2027 ',''))}</button>`).join('')}</div><div class="chsg" role="group" aria-label="Chọn Part">${['',1,2,3,4].map(p=>`<button type="button" data-pt="${p}" aria-pressed="${p==pt}">${p?'Part '+p:'Tất cả'}</button>`).join('')}</div>${teacher()?'':`<label class="chtt">Tình trạng<select id="chtt"><option value="">Tất cả</option>${Object.entries(TT).map(([k,v])=>`<option value="${k}" ${k==tt?'selected':''}>${v}</option>`).join('')}</select></label>`}</div>
 <div id="chli" aria-live="polite"></div>
 ${er?`<p class="msg">${esc(er)}</p>`:''}
 ${W.length?`<section class="card"><div class="ct"><h2>Học viên đang làm dở</h2></div><div class="scroll"><table><tbody>${W.slice(0,50).map(r=>`<tr><td>${esc(ten(r.user_id))}</td><td>${esc(Tn[r.bai])}</td><td>đã làm ${soXong(r.state||{})} câu</td><td>${when(r.updated_at)}</td><td>${r.state?.c&&Object.values(r.state.c).some(x=>x.r)?`<a href="#chep-do-${esc(r.user_id)}-${r.bai}">Xem từng câu</a>`:''}</td></tr>`).join('')}</tbody></table></div></section>`:''}
 ${R.length||teacher()?`<section class="card"><div class="ct"><h2>${teacher()?'Bài đã nộp':'Bài đã làm'}</h2></div>${teacher()&&R.length?`<label class="chtt">Học viên<select id="chhv"><option value="">Tất cả</option>${[...new Set(R.map(r=>r.user_id))].map(u=>`<option value="${esc(u)}">${esc(ten(u))}</option>`).join('')}</select></label>`:''}<div id="chbd"></div></section>`:''}
 <p class="mut sm">Giọng đọc là giọng máy.</p>`;if($('#chsv'))noiLuu();
 const li=()=>{const B=D.bai.filter(b=>(!pt||b.p==pt)&&(!tt||tr(ma(de,b))==tt));$('#chli').innerHTML=[1,2,3,4].map(p=>{const L=B.filter(b=>b.p==p);return L.length?`<section class="chpt"><h2>Part ${p}: ${PT[p][0]} <small class="mut">${PT[p][1]}</small></h2><div class="chgr">${L.map(b=>{const id=ma(de,b),s=tr(id),m=best(id);return `<a class="card chba cp${p}" href="#chep-${id}"><b>${esc(b.ten||cauSo(b).replace(/^c/,'C'))}</b><small>${b.ten?`${cauSo(b).replace(/^c/,'C')} · `:''}${b.cau.length} ${p==1||p==2?'câu nghe':'câu'}</small>${teacher()?'':`<span class="chst ${s}">${s=='xong'?ic('check'):''}${s=='xong'?m>=0?`Cao nhất ${m}%`:'Đã nghe check':s=='dang'?`${m>=0?`Cao nhất ${m}%, đang`:'Đang'} làm ${soXong(half[id])}/${b.cau.length}`:TT.moi}</span>`}</a>`}).join('')}</div></section>`:''}).join('')||'<p class="card mut">Không có bài nào khớp. Bạn bấm Tất cả để xem lại.</p>'};li();
 document.querySelectorAll('[data-de]').forEach(b=>b.onclick=()=>{de=+b.dataset.de;wr('chep-de',de);const y=scrollY;V.chep().then(()=>scrollTo(0,y))});document.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{pt=b.dataset.pt;document.querySelectorAll('[data-pt]').forEach(x=>x.setAttribute('aria-pressed',x==b));li()});if($('#chtt'))$('#chtt').onchange=e=>{tt=e.target.value;li()};
 let het=0;const bd=()=>{const u=$('#chhv')?.value,A=R.filter(r=>!u||r.user_id==u),H=het?200:teacher()?20:6;$('#chbd').innerHTML=A.length?`<div class="scroll"><table><thead><tr>${teacher()?'<th>Học viên</th>':''}<th>Lúc</th><th>Bài</th><th>Câu đúng hết</th><th>Số từ đúng</th><th></th></tr></thead><tbody>${A.slice(0,H).map(r=>`<tr>${teacher()?`<td>${esc(ten(r.user_id))}</td>`:''}<td>${when(r.done_at)}</td><td>${esc(Tn[r.bai]||r.bai)}</td>${r.mode=='check'?'<td colspan="2">Nghe check, xong</td><td></td>':`<td>${r.score}/${r.total}</td><td>${r.pct}%</td><td><a href="#chep-xem-${r.cid}">Xem từng câu</a></td>`}</tr>`).join('')}</tbody></table></div>${A.length>H&&!het?`<button type="button" id="chxt">Xem thêm</button>`:''}`:'<p class="mut">Chưa có học viên nào nộp bài.</p>';if($('#chxt'))$('#chxt').onclick=()=>{het=1;bd()}};if($('#chbd'))bd();if($('#chhv'))$('#chhv').onchange=bd}
// Xem lại từng câu của một bài đã nộp hoặc đang dở
async function xem(my,r,do1){const f=r&&await tim(r.bai);if(my!=run)return;if(!f)return location.hash='chep';const A=do1?f.b.cau.map((_,i)=>{const x=r.state.c?.[i]||{};return {g:x.g,d:x.r?.d||0,n:x.r?.n||0,x:x.r?.x,bo:x.bo,gy:x.gy,mo:x.lat?.length,lan:x.lan,ng:x.ng}}):(r=await dayDu(r)).answers||[];
 const st=teacher()?await Store.students():[];if(my!=run)return;X={...f,id:r.bai};S=null;const z=do1?null:diem(A);
 app.innerHTML=`<div class="quiz">${head(teacher()?esc(st.find(s=>s.id==r.user_id)?.full_name||'Học viên'):'Xem lại bài','<a href="#chep">Dictation</a>',`${esc(tenDe(f.t))}, ${esc(tenBai(f.b))}, ${when(r.done_at||r.updated_at)}`)}<section class="card"><h2>${do1?'Đang làm dở':`Đúng hết ${z.score}/${z.total} câu, trung bình ${z.pct}% số từ`}</h2>${tungCau(f.b,A)}</section></div>`;ngheCau()}

const moi=()=>({v:1,h:dau(X.b),m:cd,i:0,c:{},k:{},kl:{},sec:0});
V.chep=async()=>{const my=run,h=location.hash.slice(1);dung();day();S=X=null;document.body.classList.remove('chgo');app.dataset.w='wide';if(!user){after=h;location.hash='login';return}
 if(h=='chep')return trang(my);let m;
 if((m=/^chep-xem-(.+)$/.exec(h))){app.dataset.w='read';const r=(await allR()).find(r=>r.cid==m[1]);if(my!=run)return;return xem(my,r)}
 if((m=/^chep-do-(.+)-(\d+-\d+-\d+)$/.exec(h))&&teacher()){app.dataset.w='read';const r=(await allP()).find(r=>r.user_id==m[1]&&r.bai==m[2]);if(my!=run)return;return xem(my,r,1)}
 const id=h.slice(5),f=await tim(id);if(my!=run)return;if(!f)return location.hash='chep';await keo();if(my!=run)return;
 X={...f,id};app.dataset.w='mid';cd=rd('chep-cd','chep');if(!CD.some(x=>x[0]==cd))cd='chep';lap=+rd('chep-lap',0);muc=+rd('chep-muc',.5);anChu=false;loiAu='';const s=hv()?rd(kS(id)):null;S=s&&s.h==dau(X.b)?s:moi();ban=S==s&&!!s; /* lần trước có thể chưa kịp chép lên máy chủ */ if(S.m&&s)cd=S.m;S.i=Math.min(S.i||0,n()-1);S.kl??={};
 khung();for(const x of f.b.f)tai(`luyende/${f.t}/${x}.mp3`).catch(()=>{});vao()};
PAGEW.chep='wide';
// Thời gian làm: chỉ đếm khi trang đang mở và có thao tác trong 2 phút gần nhất
for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{cham1=Date.now()},true);
setInterval(()=>{if(S&&X&&!X.kq&&!document.hidden&&(phatDang||Date.now()-cham1<12e4))S.sec=(S.sec||0)+1},1000);
addEventListener('keydown',e=>{if(e.key!='Escape'||!S||!X||X.kq||!$('.chp')||$('#dc')||$('#mega:not([hidden])'))return;e.preventDefault();nghe()});
addEventListener('hashchange',()=>{day();dung()},true);addEventListener('pagehide',()=>{day()});

// ---- Mục menu, bảng "Thêm" trên điện thoại, lời nhắc ở Tổng quan ----
const o0=chrome;chrome=function(){o0();const nav=$('#nav'),tv=nav?.querySelector('a[href="#tv"]');if(!user||!tv||$('#chnv'))return;const on=/^#chep\b/.test(location.hash);tv.insertAdjacentHTML('afterend',`<a href="#chep" id="chnv" class="dk ${on?'on':''}" ${on?'aria-current="page"':''}>${ic('sound')}<span>Dictation</span></a>`)};
const m0=moreOpen;moreOpen=function(){m0();const s=$('#mega .shd');if(!s||!user)return;s.insertAdjacentHTML('afterend','<div id="chmr"><p class="mgh">Luyện nghe</p><ul><li><a href="#chep">Dictation: nghe và chép lại</a></li></ul></div>');megaLinks($('#chmr'))};
const h0=V.home;V.home=function(...a){const r=h0.apply(V,a);$('#chnh')?.remove();if((location.hash.slice(1)||'home')=='home'&&hv()&&$('.dash')){const my=run,L=doDang();if(L.length)tim(L[0][0]).then(f=>{if(!f||my!=run||!$('.dash')||$('#chnh'))return;$('.dash').insertAdjacentHTML('beforebegin',`<section class="card chcard" id="chnh"><div class="chdo"><p><b>Dictation đang làm dở: ${esc(tenBai(f.b))}</b><br><span class="mut sm">Đã làm ${soXong(L[0][1])}/${f.b.cau.length} câu, ${when(L[0][1].u)}</span></p><a class="btn" href="#chep-${L[0][0]}">Làm tiếp</a></div></section>`)}).catch(()=>{})}return r};
})();
