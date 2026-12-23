// Từ điển (chạm vào từ) và giỏ từ vựng. Nạp sau app.js và khởi động trang ở dòng cuối.
// Nguồn phiên âm: ipa-dict (MIT) và Britfone © Jose Llarena (MIT). Nghĩa và ví dụ soạn riêng cho website.
let DICT=null,dictP=null,basket=new Map();
const loadDict=()=>dictP||=fetch('dict.json?v=14').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>DICT=d).catch(()=>{dictP=null;throw Error('Không tải được từ điển. Bạn kiểm tra mạng rồi thử lại.')});
const POS={n:'danh từ',v:'động từ',a:'tính từ',r:'trạng từ',p:'giới từ',pr:'đại từ',c:'liên từ',d:'từ hạn định',np:'cụm danh từ',vp:'cụm động từ',ap:'cụm tính từ',rp:'cụm trạng từ',pp:'cụm giới từ',ph:'cụm từ'};
const posName=p=>p.split(',').map(x=>POS[x]||'').filter(Boolean).join(', ');
const baseOf=w=>{w=w.toLowerCase().replace(/’/g,"'").replace(/^[-']+|[-']+$/g,'');const has=x=>Object.hasOwn(DICT.w,x),f=x=>has(x)?x:Object.hasOwn(DICT.f,x)?DICT.f[x]:'';return f(w)||f(w.replace(/'s$|s'$/,''))};
// Chữ không dấu mà tiếng Việt cũng có: không gạch chân khi nằm giữa câu tiếng Việt
const BOTH=new Set('a an am and ban bay be bo but by can cam cho chi chia co come con cu cut day do dot du em gian gi go ha hai han hang hat ho hay hop in it ki la lay len lo long lot man me mua my nam nay ng no now nhanh noi nho on ong per pin ra ray run sale sai sang sau so song soap tai tam tan ten test the theo thu thang tham tin to top tra trong tu tung van vay ve vi vo xe xin xa long sung thing tong dung than thank theme then kem an mai may mang men mong tap tim tin tho cao bang'.split(' '));
const VIET=/[À-ÃÈ-ÊÌÍÒ-ÕÙÚÝà-ãè-êìíò-õùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/;
const ZONE='.psg,.o6,.sen:not(.noq),.ch.done,.why,.rv,article';
function markWords(root){if(!DICT)return;const z=root.matches?.(ZONE)||root.closest?.(ZONE)?[root]:[...root.querySelectorAll(ZONE)];
 for(const el of z){const t=[],W=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.w,a,button,summary,svg,.o,.tag')||!/[A-Za-z]{2}|\b[aAI]\b/.test(n.data)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  while(W.nextNode())t.push(W.currentNode);
  for(const n of t){const vi=VIET.test(n.data),f=document.createDocumentFragment();let at=0,hit=0;
   for(const m of n.data.matchAll(/(?<![\p{L}\p{M}\d])[A-Za-z](?:[A-Za-z'’-]*[A-Za-z])?(?![\p{L}\p{M}\d])/gu)){const x=m[0].toLowerCase();const quoted=(n.data.slice(0,m.index).match(/["“”]/g)||[]).length%2;if(x=='s'||/^\.m\b/.test(n.data.slice(m.index+1))&&x.length==1||/[ap]\.$/.test(n.data.slice(0,m.index))&&x=='m'||vi&&!quoted&&(BOTH.has(x)||x.length<3)||!baseOf(x))continue;
    f.append(n.data.slice(at,m.index));const s=document.createElement('span');s.className='w';s.textContent=m[0];f.append(s);at=m.index+m[0].length;hit=1}
   if(hit){f.append(n.data.slice(at));n.replaceWith(f)}}}}
let marking=0;
const watchWords=()=>new MutationObserver(()=>{if(marking||!app.querySelector(ZONE))return;marking=1;loadDict().then(()=>markWords(app)).catch(()=>{}).finally(()=>setTimeout(()=>marking=0))}).observe(app,{childList:true,subtree:true});

const findWords=(t,n)=>{const s=t.trim().toLowerCase(),b=baseOf(s);return [...new Set([...(b?[b]:[]),...Object.keys(DICT.w).filter(w=>w.startsWith(s)).sort()])].slice(0,n)};
const speak=(w,l)=>{const u=new SpeechSynthesisUtterance(w);u.lang=l;u.rate=.9;const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')==l);if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)};
const norm=s=>s.toLowerCase().replace(/[^a-z' -]/g,' ').split(/\s+/).map(w=>baseOf(w)||w).join(' ');
// Không để lộ câu đang làm mà chưa trả lời
const hiddenNow=()=>{const S=new Set;if(quiz&&!quiz.done&&location.hash.startsWith('#quiz'))quiz.qs.forEach((q,i)=>{if(quiz.lim||quiz.doan||quiz.ans[i]==null)S.add(q[0].replace(/_{2,}/,q[1][q[2]]))});return S};
let dcFrom=null;
const AB={n:'n',v:'v',a:'adj',r:'adv',p:'prep',pr:'pron',c:'conj',d:'det'};
// Tô đậm từ đang tra trong câu ví dụ
const hl0=(t,b)=>{const B=b.includes(' ')?b.split(' ').filter(x=>x.length>2||/^(up|on|in|of|to|at|by)$/.test(x)).map(x=>baseOf(x)||x):0,P=t.split(/([A-Za-z][A-Za-z'’-]*)/);let lo=-1;if(B){const n=P.map(x=>/^[A-Za-z]/.test(x)?baseOf(x)||x.toLowerCase():0);lo=n.findIndex((x,i)=>x==B[0]&&B.every(y=>n.slice(i,i+b.split(' ').length*2+2).includes(y)))}return P.map((x,i)=>/^[A-Za-z]/.test(x)&&(B?lo>=0&&i>=lo&&i<lo+b.split(' ').length*2+2&&B.includes(baseOf(x)||x.toLowerCase()):baseOf(x)==b)?`<b>${esc(x)}</b>`:esc(x)).join('')};
// Từ ở dạng số nhiều hoặc đã chia mà từ điển chưa có: dò theo phần đầu của từ
const hl=(t,b)=>{const h=hl0(t,b);if(h.includes('<b>'))return h;const R=b.toLowerCase().split(/[^a-zé'’-]+/).filter(x=>x.length>3||/^(up|on|in|of|to|for)$/.test(x)).map(x=>x.length>4?x.slice(0,Math.max(4,x.length-2)):x);return t.split(/([A-Za-zé][A-Za-zé'’-]*)/).map(x=>{const y=x.toLowerCase();return /^[a-zé]/.test(y)&&R.some(r=>r.length<4?y==r:y.startsWith(r)&&y.length<r.length+6)?`<b>${esc(x)}</b>`:esc(x)}).join('')};
// Phần word family, collocation và mẹo: dùng cho thẻ nghĩa và mặt sau flashcard
const famOf=b=>(DICT.g.find(g=>g.includes(b))||[]).filter(x=>x!=b),tipOf=b=>Object.hasOwn(DICT.t,b)?DICT.t[b]:'',sayBtns=window.speechSynthesis?(l,n)=>`<button class="ib say" data-l="${l}" aria-label="Nghe giọng ${n}" title="Nghe giọng ${n}">${ic('sound')}</button>`:()=>'';
const secs=(fam,C,tip)=>`${fam.length?`<h3>Word family</h3><ul class="fam">${fam.map(x=>`<li><button data-w="${esc(x)}" aria-label="Xem từ ${esc(x)}"><b lang="en">${esc(x)}</b><i>${DICT.w[x][0].split(',').map(p=>AB[p]||'').filter(Boolean).join(', ')}</i><span>${esc(DICT.w[x][1])}</span></button></li>`).join('')}</ul>`:''}
 ${C.length?`<h3>Collocation và phrasal verb hay gặp</h3><ul class="col2">${C.map(([a,v,on])=>`<li class="${on?'now':''}"><b lang="en">${esc(a)}</b><span>${esc(v)}${on?' (có trong câu này)':''}</span></li>`).join('')}</ul>`:''}
 ${tip?`<div class="tipx"><h3>Mẹo TOEIC</h3><p>${esc(tip).replace(/\*([^*]+)\*/g,'<b lang="en">$1</b>')}</p></div>`:''}`;
function closeWord(back){const c=$('#dc');if(!c)return;c.remove();document.querySelectorAll('.w.on').forEach(e=>e.classList.remove('on'));if(back&&dcFrom?.isConnected)dcFrom.focus?.({preventScroll:true})}
function openWord(shown,el){const b=baseOf(shown);if(!b)return;closeWord();dcFrom=el;const [pos,vi,us,uk,col,ex]=DICT.w[b],hide=hiddenNow(),E=ex.find(e=>!hide.has(e[0])),fam=famOf(b),tip=tipOf(b);
 const ctx=el?.closest('.sen,.rv,li,p')?.textContent||'',cn=' '+norm(ctx)+' ',C=col.map(([a,v])=>[a,v,ctx&&a.includes(' ')&&cn.includes(' '+norm(a)+' ')]).sort((x,y)=>y[2]-x[2]);
 const say=sayBtns;
 const c=document.createElement('div');c.id='dc';c.setAttribute('role','dialog');c.setAttribute('aria-label','Nghĩa của từ '+b);c.tabIndex=-1;
 c.innerHTML=`<div class="dh"><div><h2 lang="en">${esc(b)}</h2><span class="mut sm">${posName(pos)}</span></div><button class="ib" id="dx" aria-label="Đóng">${ic('close')}</button></div>
 <div class="ipa"><span>US ${us?`<b>/${esc(us)}/</b>`:''}${say('en-US','Mỹ')}</span><span>UK ${uk?`<b>/${esc(uk)}/</b>`:''}${say('en-GB','Anh')}</span></div>
 <p class="vi">${esc(vi)}</p>
 ${secs(fam,C,tip)}
 ${E?`<h3>Câu ví dụ</h3><p class="exs" lang="en">${hl(E[0],b)}</p>`:ex.length?'<p class="mut sm">Câu ví dụ sẽ hiện sau khi bạn trả lời câu này.</p>':''}
 <div class="df"><span id="dmsg" class="sm" role="status"></span><span id="dbtn"></span></div>`;
 document.body.append(c);el?.classList?.contains('w')&&el.classList.add('on');
 const btn=()=>{$('#dbtn').innerHTML=!user?'<a class="btn pri" href="#login">Đăng nhập để lưu từ</a>':basket.has(b)?`<button id="dadd">${ic('check')}Đã có trong giỏ</button>`:`<button id="dadd" class="pri">${ic('bag')}Thêm vào giỏ</button>`;if($('#dadd'))$('#dadd').onclick=async()=>{const had=basket.has(b);$('#dadd').disabled=true;try{had?await dropWord(b):await keepWord(b);$('#dmsg').textContent=had?'Đã bỏ khỏi giỏ.':'Đã thêm.'}catch(x){$('#dmsg').textContent=x.message}btn();$('#dadd').focus({preventScroll:true});if(location.hash=='#words')V.words()}};btn();
 if(!user)$('#dbtn a').onclick=()=>{after=location.hash.slice(1);closeWord()};
 c.querySelectorAll('.say').forEach(s=>s.onclick=()=>speak(b,s.dataset.l));$('#dx').onclick=()=>closeWord(1);c.querySelectorAll('.fam button').forEach(x=>x.onclick=()=>openWord(x.dataset.w,dcFrom));
 // Thẻ nghĩa hiện ngay dưới từ vừa chạm (hoặc ngay trên nếu phía dưới không đủ chỗ) và cuộn theo trang
 const r=el?el.getClientRects()[0]||el.getBoundingClientRect():{left:innerWidth/2-180,top:innerHeight/4,bottom:innerHeight/4},G=8,nav=innerWidth<=960?$('.side nav')?.getBoundingClientRect():null,end=nav&&nav.top>innerHeight/2?nav.top:innerHeight,dn=end-r.bottom-G*2,up=r.top-G*2,h=c.offsetHeight,under=h<=dn||dn>=up,H=Math.max(200,Math.min(h,under?dn:up));
 c.style.maxHeight=H+'px';c.style.left=scrollX+Math.max(12,Math.min(r.left-12,document.documentElement.clientWidth-c.offsetWidth-12))+'px';c.style.top=scrollY+(under?r.bottom+G:Math.max(G,r.top-G-H))+'px';
 c.focus({preventScroll:true})}
const keepWord=async w=>{await Store.addWord(w);basket.set(w,{word:w,learned:false,created_at:new Date().toISOString()});bagCount()};
const dropWord=async w=>{await Store.delWord(w);basket.delete(w);bagCount()};
const bagCount=()=>{const n=[...basket.values()].filter(x=>!x.learned).length;document.querySelectorAll('.cnt').forEach(e=>{e.textContent=n;e.hidden=!n})};
const loadBasket=async()=>{basket=new Map();if(!user)return;try{for(const x of await Store.words())basket.set(x.word,x)}catch(e){console.error(e)}};

let wTab='new',wHide=false;
let wSel=new Set(),wMsg='';
V.words=async()=>{const my=run;if(!user){after='words';location.hash='login';return}if(!DICT){app.innerHTML=head('Giỏ từ vựng')+'<p class="mut">Đang mở từ điển…</p>';await loadDict();if(my!=run)return}await loadMy();if(my!=run)return;
 const inPlan=new Set([...MYL.values()].flatMap(l=>l.words.map(x=>x[0])));
 const all=[...basket.values()].filter(x=>Object.hasOwn(DICT.w,x.word)).sort((a,b)=>b.created_at.localeCompare(a.created_at)),A=all.filter(x=>!x.learned),B=all.filter(x=>x.learned);
 const keepQ=$('#wq')?.value||'';
 app.innerHTML=`${head('Giỏ từ vựng','','Những từ bạn đã lưu để ôn lại. Chạm vào từ để xem đầy đủ.')}
 <section class="card"><div class="find" style="margin:0"><label for="wq" class="vh">Tra từ</label>${ic('find')}<input id="wq" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tra từ tiếng Anh, ví dụ: deadline"></div><div id="wr" aria-live="polite"></div></section>
 ${all.length?`<div class="st2"><a class="card" href="#flash"><span class="ic">${ic('cards')}</span><span><b>Flashcard</b><small>Lật thẻ để nhớ từ và nghĩa</small></span></a><a class="card" href="#test"><span class="ic">${ic('check')}</span><span><b>Ôn tập - Kiểm tra</b><small>Trắc nghiệm và Đúng / Sai</small></span></a><a class="card" href="#game"><span class="ic">${ic('play')}</span><span><b>Trò chơi</b><small>Nối từ, điền câu, nghe viết, xếp chữ…</small></span></a></div>`:''}
 <section class="card"><div class="wt"><div class="row" role="group" aria-label="Lọc từ"><button data-t="new" aria-pressed="${wTab=='new'}">Đang học (${A.length})</button><button data-t="old" aria-pressed="${wTab=='old'}">Đã thuộc (${B.length})</button></div>${all.length?`<div class="row"><button id="wh" aria-pressed="${wHide}">${wHide?'Hiện nghĩa':'Che nghĩa để tự kiểm tra'}</button><button id="wc">Sao chép cho Quizlet</button></div>`:''}</div><p id="wm" class="mut sm" role="status">${wMsg}</p>
 ${(wTab=='new'?A:B).length?`<div class="wsb"><label class="wsa"><input type="checkbox" id="wsa" ${(wTab=='new'?A:B).every(x=>wSel.has(x.word))?'checked':''}> Chọn tất cả</label><button id="wsp" class="link">Chọn các từ đã có trong lịch ôn</button><span class="mut sm" id="wsn"></span><span class="wsr"><button id="wsl" class="pri">${ic('cal')}Đưa vào Lịch ôn từ</button><button id="wsd" class="dg">${ic('bin')}Xóa từ đã chọn</button><button id="wsx" class="dg">${ic('bin')}Xóa tất cả</button></span></div><ul class="wl wls">${(wTab=='new'?A:B).map(x=>{const d=DICT.w[x.word];return `<li data-w="${esc(x.word)}"><label class="wsc"><input type="checkbox" data-s="${esc(x.word)}" ${wSel.has(x.word)?'checked':''} aria-label="Chọn ${esc(x.word)}"></label><button class="wn" lang="en"><b>${esc(x.word)}</b><span>${d[2]?`/${esc(d[2])}/`:''}</span>${inPlan.has(x.word)?'<em class="tag">Đã có trong lịch ôn</em>':''}</button><div class="wv">${wHide?`<button class="wp">Xem nghĩa</button>`:''}<span ${wHide?'hidden':''}>${esc(d[1])}</span></div><div class="row"><button class="wk">${x.learned?'Học lại':'Đã thuộc'}</button><button class="ib wd" aria-label="Bỏ ${esc(x.word)} khỏi giỏ" title="Bỏ khỏi giỏ">${ic('bin')}</button></div></li>`}).join('')}</ul>`:`<p style="margin:8px 0 0">${all.length?(wTab=='new'?'Bạn đã thuộc hết các từ trong giỏ.':'Chưa có từ nào được đánh dấu đã thuộc.'):'Giỏ đang trống. Khi làm bài hoặc đọc lý thuyết, chạm vào từ chưa biết rồi bấm “Thêm vào giỏ”.'}</p>`}</section>`;
 const q=$('#wq'),find=()=>{const s=q.value.trim().toLowerCase();if(!s){$('#wr').innerHTML='';return}const L=findWords(s,6);
  $('#wr').innerHTML=L.length?`<ul class="wl">${L.map(w=>`<li class="s" data-w="${esc(w)}"><button class="wn" lang="en"><b>${esc(w)}</b><span>${DICT.w[w][2]?`/${esc(DICT.w[w][2])}/`:''}</span></button><div class="wv">${esc(DICT.w[w][1])}</div></li>`).join('')}</ul>`:'<p class="mut" style="margin:14px 0 0">Từ điển chưa có từ này. Từ điển gồm các từ trong bài tập, lý thuyết và danh sách từ vựng theo test.</p>'};
 q.value=keepQ;q.oninput=find;if(keepQ)find();
 app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{wTab=b.dataset.t;wSel.clear();wMsg='';V.words()});
 // Chọn nhiều từ: đưa vào Lịch ôn từ (tạo danh sách trong Từ vựng của bạn) hoặc xóa khỏi giỏ
 const cur=wTab=='new'?A:B,cnt=()=>{const n=cur.filter(x=>wSel.has(x.word)).length;if($('#wsn'))$('#wsn').textContent=n?`Đã chọn ${n} từ`:'';['#wsl','#wsd'].forEach(s=>{if($(s))$(s).disabled=!n});if($('#wsa'))$('#wsa').checked=n&&n==cur.length};cnt();wMsg='';
 app.querySelectorAll('[data-s]').forEach(c=>c.onchange=()=>{c.checked?wSel.add(c.dataset.s):wSel.delete(c.dataset.s);cnt()});
 if($('#wsa'))$('#wsa').onchange=e=>{cur.forEach(x=>e.target.checked?wSel.add(x.word):wSel.delete(x.word));app.querySelectorAll('[data-s]').forEach(c=>c.checked=e.target.checked);cnt()};
 if($('#wsp'))$('#wsp').onclick=()=>{wSel.clear();cur.forEach(x=>{if(inPlan.has(x.word))wSel.add(x.word)});app.querySelectorAll('[data-s]').forEach(c=>c.checked=wSel.has(c.dataset.s));cnt();if(!wSel.size)$('#wm').textContent='Chưa có từ nào trong giỏ đã được đưa vào lịch ôn.'};
 if($('#wsl'))$('#wsl').onclick=async e=>{const W=cur.filter(x=>wSel.has(x.word)).map(x=>[x.word,DICT.w[x.word][1]]);if(!W.length)return;e.target.disabled=true;const d=new Date(),nm=`Từ trong giỏ ${d.getDate()}/${d.getMonth()+1}`,parts=[];for(let i=0;i<W.length;i+=40)parts.push(W.slice(i,i+40));
  try{for(const [i,ws] of parts.entries()){const r=await Store.saveMyList({title:parts.length>1?`${nm} (${i+1})`:nm,words:ws});MYL.set(+r.id,r)}wMsg=`Đã đưa ${W.length} từ vào Lịch ôn từ (danh sách "${esc(nm)}" trong mục Từ vựng của bạn). <a href="#lich-my">Mở Lịch ôn từ để xếp lịch</a>. <span class="wsq">Muốn làm list mới? <button class="link" id="wsm">Xóa ${W.length} từ này khỏi giỏ</button> hoặc bỏ chọn vài từ muốn giữ rồi bấm "Xóa từ đã chọn".</span>`;V.words()}catch(x){e.target.disabled=false;$('#wm').textContent='Chưa lưu được. '+x.message}};
 const del=async(W,e)=>{if(!W.length||!confirm(`Xóa ${W.length} từ khỏi giỏ? Các danh sách trong Lịch ôn từ vẫn giữ nguyên.`))return;if(e)e.target.disabled=true;
  try{for(const w of W){await dropWord(w);wSel.delete(w)}wMsg=`Đã xóa ${W.length} từ khỏi giỏ.${basket.size?'':' Giỏ đã trống, bạn có thể bắt đầu lưu list mới.'}`;V.words()}catch(x){$('#wm').textContent='Chưa xóa xong. '+x.message;V.words()}};
 if($('#wsd'))$('#wsd').onclick=e=>del(cur.filter(x=>wSel.has(x.word)).map(x=>x.word),e);
 if($('#wsx'))$('#wsx').onclick=e=>del(cur.map(x=>x.word),e);
 if($('#wsm'))$('#wsm').onclick=e=>del(cur.filter(x=>wSel.has(x.word)).map(x=>x.word),e);
 if($('#wh'))$('#wh').onclick=()=>{wHide=!wHide;V.words()};
 if($('#wc'))$('#wc').onclick=async()=>{const L=wTab=='new'?A:B;try{await navigator.clipboard.writeText(L.map(x=>`${x.word}\t${DICT.w[x.word][1]}${DICT.w[x.word][2]?` /${DICT.w[x.word][2]}/`:''}`).join('\n'));$('#wm').textContent=`Đã sao chép ${L.length} từ. Vào Quizlet, tạo học phần, chọn Nhập rồi dán.`}catch{$('#wm').textContent='Trình duyệt không cho sao chép.'}};
 const tryDo=async f=>{try{await f();V.words()}catch(x){$('#wm').textContent=x.message}};
 app.onclickWords=e=>{const li=e.target.closest('.wl li');if(!li)return;const w=li.dataset.w;if(e.target.closest('.wn'))openWord(w,e.target.closest('.wn'));else if(e.target.closest('.wk'))tryDo(async()=>{const x=basket.get(w);await Store.setWord(w,!x.learned);x.learned=!x.learned;bagCount()});else if(e.target.closest('.wd'))tryDo(()=>dropWord(w));else if(e.target.closest('.wp')){e.target.closest('.wp').nextElementSibling.hidden=false;e.target.closest('.wp').remove()}}};

app.addEventListener('click',e=>{const w=e.target.closest('.w');if(w){e.stopPropagation();if(w.classList.contains('on'))return closeWord();try{localStorage.setItem('tra-tu','1')}catch{}document.querySelectorAll('.hint').forEach(h=>h.remove());return openWord(w.textContent,w)}if(location.hash=='#words')app.onclickWords?.(e)});
document.addEventListener('pointerdown',e=>{if($('#dc')&&!e.target.closest('#dc,.w,.wn')){closeWord();/* chạm để đóng thẻ thì không chọn luôn đáp án */if(e.target.closest('button.opt')){const stop=x=>{x.stopPropagation();x.preventDefault()};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,{capture:true}),600)}}});
addEventListener('keydown',e=>{if(e.key=='Escape')closeWord(1)});
addEventListener('hashchange',()=>closeWord());
document.addEventListener('pointerdown',e=>{if($('#hr')&&!e.target.closest('.bento .find,#dc'))$('#hr').innerHTML=''});
const hint=()=>{try{if(localStorage.getItem('tra-tu'))return ''}catch{}return '<p class="hint mut sm">Chạm vào từ tiếng Anh để xem nghĩa.</p>'};
watchWords();
(async()=>{try{user=await Store.init();await refresh()}catch(x){console.error(x);app.innerHTML=`<div><div class="msg" role="alert">${esc(x.message)}</div></div>`;return}if(DEMO&&!location.hash)history.replaceState(null,'','#welcome');route()})();
