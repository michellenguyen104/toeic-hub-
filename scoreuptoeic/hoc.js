// Học từ trong giỏ từ vựng: #flash (thẻ ghi nhớ) và #test (ôn tập, kiểm tra). Nạp trước vocab.js vì vocab.js khởi động trang.
const mixUp=L=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bagWords=src=>[...basket.values()].filter(x=>Object.hasOwn(DICT.w,x.word)&&(src=='all'||!!x.learned==(src=='old'))).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(x=>x.word);
const mark1=async(w,v)=>{const x=basket.get(w);if(!x||!!x.learned==v)return;await Store.setWord(w,v);x.learned=v;bagCount()};
const back='<a href="#words">Giỏ từ vựng</a>';
// Chuẩn bị: cần đăng nhập, có từ điển, có từ trong giỏ
async function studyReady(hash,title){const my=run;
 if(location.hash!='#'+hash){await Promise.all([loadLists(),loadDict()]);if(my!=run)return 0;if(studyList())return 1;location.hash='tv';return 0}
 if(!user){after=hash;location.hash='login';return 0}
 if(!DICT){app.innerHTML=head(title,back)+'<p class="mut">Đang mở từ điển…</p>';await loadDict();if(my!=run)return 0}
 if(!bagWords('all').length){app.innerHTML=head(title,back)+'<section class="card"><p style="margin:0">Giỏ đang trống. Khi làm bài hoặc đọc lý thuyết, chạm vào từ chưa biết rồi bấm “Thêm vào giỏ”.</p></section>';return 0}return 1}
const srcs=()=>[['new','Đang học'],['old','Đã thuộc'],['all','Tất cả']].map(([k,t])=>[k,t,bagWords(k).length]);
const pills=(name,L,on)=>`<div class="pl" role="radiogroup" aria-label="${name}">${L.map(([v,t,n])=>`<button role="radio" data-p="${v}" aria-checked="${v==on}" ${n===0?'disabled':''}>${t}${n==null?'':` (${n})`}</button>`).join('')}</div>`;
const saveErr=x=>{const e=$('#er');if(e)e.textContent='Chưa lưu được vào giỏ. '+x.message};

// Học theo danh sách của test: lưu các từ chưa nhớ vào giỏ để ôn sau
const toBag=L=>{const n=L.filter(w=>!basket.has(w)).length;return n&&user?`<div class="mv"><button id="tb">Lưu ${n} từ chưa nhớ vào giỏ</button></div><p id="er" class="sm" role="status"></p>`:''};
const bagBtn=L=>{const b=$('#tb');if(b)b.onclick=async()=>{const N=L.filter(w=>!basket.has(w));b.disabled=true;try{for(const w of N)await keepWord(w);b.remove();$('#er').textContent=`Đã lưu ${N.length} từ vào giỏ.`}catch(x){b.disabled=false;saveErr(x)}}};
let flashDir='en',PIC=null,picP;
// Tranh minh họa (Fluent Emoji và Flat Color Icons, giấy phép MIT). Không tải được thì thẻ vẫn dùng bình thường.
const loadPic=()=>picP||=fetch('tranh.json?v=2').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>PIC=d).catch(()=>{picP=null});
const picOf=w=>PIC&&Object.hasOwn(PIC.w,w)?`<span class="tr" aria-hidden="true">${PIC.w[w].map(i=>{const [n,s]=PIC.s[i];return `<img alt="" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}">${s}</svg>`).replace(/'/g,'%27')}">`}).join('')}</span>`:'';
// Danh sách từ của bộ đang học, hiện bên dưới flashcard
const cardList=(S,L)=>{const rows=S?S.rows:L.map(w=>[w,DICT.w[w][1]]);return `<section class="card cl"><div class="wt"><h2>Từ trong danh sách (${rows.length})</h2><button id="wh" aria-pressed="${tvHide}">${tvHide?'Hiện nghĩa':'Che nghĩa'}</button></div><div class="tvr g" aria-hidden="true"><span>Từ vựng</span><span>Loại</span><span>Nghĩa</span><span>Ví dụ</span></div><ul class="wl tvl g ${tvHide?'hid':''}">${rows.map(wordRow()).join('')}</ul></section>`};
V.flash=async()=>{if(!await studyReady('flash','Flashcard'))return;const my=run;await Promise.race([loadPic(),new Promise(r=>setTimeout(r,2500))]);if(my!=run)return;
 const S=studyList(),pick=s=>S?S.words:bagWords(s),mean=w=>S?.vi.get(w)||DICT.w[w][1],bk=S?S.back:back;
 let more0;let src=bagWords('new').length?'new':'all',list,i,open,res,all;
 const deal=L=>{list=L;i=0;open=false;res={};draw()},start=()=>deal(mixUp(all=pick(src)));
 const flip=()=>{open=!open;const c=$('.fc'),f=c.querySelector('.f1'),k=c.querySelector('.f2');c.classList.toggle('open',open);if(open)more0();f.inert=open;k.inert=!open;(open?k.querySelector('.bks'):f).focus({preventScroll:true})};
 const move=d=>{if(i+d<0)return;i+=d;open=false;draw()};
 const say=w=>()=>speak(w,'en-US');
 function draw(){const n=list.length;
  const top=`${head('Flashcard',bk)}<div class="quiz">${S?'':`<div class="fo">${pills('Chọn từ',srcs(),src)}</div>`}`;
  if(i>=n){const no=list.filter(w=>res[w]!==true),ok=n-no.length;
   app.innerHTML=`${top}<div class="card"><h2>Bạn đã xem hết ${n} thẻ</h2><p class="mut" style="margin:6px 0 18px">Đã thuộc ${ok} từ, chưa thuộc ${no.length} từ.</p><div class="row">${no.length?`<button class="pri" id="fa">Học lại ${no.length} từ chưa thuộc</button>`:''}<button id="fs">Học lại cả ${n} thẻ</button><a class="btn" href="#test${S?'-'+S.id:''}">Ôn tập - Kiểm tra</a></div>${S?toBag(no):''}</div></div>`;if(S)bagBtn(no);
   if($('#fa'))$('#fa').onclick=()=>deal(mixUp(no));$('#fs').onclick=()=>deal(mixUp(list));return tools()}
  const w=list[i],d=DICT.w[w],E=S?.ex.get(w)||d[5][0],ph=d=>`${d[2]?`<span>US <b>/${esc(d[2])}/</b></span>`:''}${d[3]?`<span>UK <b>/${esc(d[3])}/</b></span>`:''}`,ab=`<abbr title="${posName(d[0])}">${abOf(d[0])}</abbr>`,
   A=flashDir=='en'?`<span class="fh"><b class="fw" lang="en">${esc(w)}</b>${ab}</span><span class="fi">${ph(d)}</span>`:`<b class="fv">${esc(mean(w))}</b>`,more=secs(famOf(w),d[4].map(([a,v])=>[a,v]),tipOf(w)),
   pc=picOf(w),
   B=`${pc}<div class="bks" tabindex="0" role="group" aria-label="Nghĩa và ví dụ"><div class="bk1"><div class="fh"><b lang="en">${esc(w)}</b>${ab}</div><div class="ipa"><span>US ${d[2]?`<b>/${esc(d[2])}/</b>`:''}${sayBtns('en-US','Mỹ')}</span><span>UK ${d[3]?`<b>/${esc(d[3])}/</b>`:''}${sayBtns('en-GB','Anh')}</span></div><p class="vi">${esc(mean(w))}</p>${E?`<h3>Câu ví dụ</h3><p class="exs" lang="en">${hl(E[0],w)}</p>${E[1]?`<p class="exv">${esc(E[1])}</p>`:''}`:''}</div>${more.trim()?`<div class="bk2">${more}</div>`:''}</div>`;
  app.innerHTML=`${top}<div class="qt"><p>Thẻ ${i+1}/${n}</p><button id="fd">Mặt trước: ${flashDir=='en'?'tiếng Anh':'nghĩa tiếng Việt'}</button></div><div class="fc"><button class="face f1" aria-label="Lật thẻ: ${esc(flashDir=='en'?w:mean(w))}">${A}</button><div class="face f2 ${pc?'pic':''}" tabindex="-1" role="group" aria-label="Mặt sau" inert>${B}</div></div>
   <div class="fb"><button class="ib" id="fp" aria-label="Thẻ trước" ${i?'':'disabled'}>${ic('prev')}</button><button id="fn" class="no">Chưa thuộc</button><button id="fy" class="pri">Đã thuộc</button>${window.speechSynthesis?`<button class="ib" id="fh" aria-label="Nghe phát âm" title="Nghe phát âm">${ic('sound')}</button>`:''}</div><p id="er" class="sm bad" role="status"></p></div>`;
  const K=$('.bks'),mo=()=>K.classList.toggle('mo',K.scrollHeight-K.clientHeight-K.scrollTop>12);K.onscroll=mo;more0=mo;app.querySelectorAll('.f2 .say').forEach(s=>s.onclick=()=>speak(w,s.dataset.l));app.querySelectorAll('.f2 .fam button').forEach(x=>x.onclick=()=>openWord(x.dataset.w,x));
  $('.fc').onclick=e=>{if(!e.target.closest('.f2 button')&&!getSelection().toString())flip()};$('#fp').onclick=()=>move(-1);if($('#fh'))$('#fh').onclick=say(w);
  const put=v=>()=>{res[w]=v;move(1);mark1(w,v).catch(saveErr);$('.f1')?.focus({preventScroll:true})};$('#fn').onclick=put(false);$('#fy').onclick=put(true);tools()}
 const low=()=>{app.insertAdjacentHTML('beforeend',cardList(S,all));$('#wh').onclick=()=>{tvHide=!tvHide;$('.cl').remove();low();$('#wh').focus({preventScroll:true})};
  $('.cl .tvl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('.wn'))openWord(b.closest('li').dataset.w,b);else{b.closest('li').classList.add('show');b.remove()}}};
 function tools(){low();app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{src=b.dataset.p;start()});if($('#fd'))$('#fd').onclick=()=>{flashDir=flashDir=='en'?'vi':'en';open=false;draw()}}
 start()};
addEventListener('keydown',e=>{if(!/^#flash(-|$)/.test(location.hash)||e.ctrlKey||e.metaKey||e.altKey||!$('.fc'))return;if(e.key=='ArrowLeft')$('#fn').click();else if(e.key=='ArrowRight')$('#fy').click();else if(e.key==' '&&!e.target.closest('button,a,input')){e.preventDefault();$('.fc').click()}});

// Các nghĩa riêng lẻ của một từ, để đáp án nhiễu không trùng nghĩa
const senses=w=>(DICT.w[w][1]+';'+(studyList()?.vi.get(w)||'')).toLowerCase().split(/[;,()]/).map(x=>x.trim()).filter(Boolean);
const clash=(a,b)=>a==b||a.includes(b)||b.includes(a)||(DICT.g.find(g=>g.includes(a))||[]).includes(b)||senses(a).some(x=>senses(b).some(y=>x.includes(y)||y.includes(x)));
let common=null;
function decoys(w,n){common??=Object.keys(DICT.w).filter(x=>DICT.w[x][4].length&&x.length>3&&!x.includes(' '));const p=DICT.w[w][0].split(',')[0],out=[];
 const S=studyList();for(const L of S?[mixUp(S.words)]:[mixUp(bagWords('all')),mixUp(common)])for(const x of L){if(out.length>=n)return out;if(DICT.w[x][0].split(',')[0]==p&&![w,...out].some(y=>clash(x,y)))out.push(x)}
 for(const x of mixUp(S?S.words:common)){if(out.length>=n)break;if(![w,...out].some(y=>clash(x,y)))out.push(x)}return out}
const testSet={kind:'mix',src:'',n:'10'};
V.test=async()=>{if(!await studyReady('test','Ôn tập - Kiểm tra'))return;const S=testSet,T=studyList(),pick=s=>T?T.words:bagWords(s),mean=w=>T?.vi.get(w)||DICT.w[w][1],bk=T?T.back:back;if(!bagWords(S.src||'new').length)S.src='all';S.src||='new';
 let Q,i,ans;
 const make=words=>{Q=mixUp(words).map((w,j)=>{const vi=mean(w),tf=S.kind=='tf'||(S.kind=='mix'&&j%2==1);
   if(tf){const yes=Math.random()<.5,m=yes?vi:mean(decoys(w,1)[0]);return {w,tf,m,o:['Đúng','Sai'],k:yes?0:1}}
   const rev=Math.random()<.5,L=mixUp([w,...decoys(w,3)]);return {w,rev,o:L.map(x=>rev?x:mean(x)),k:L.indexOf(w)}});i=0;ans=[];draw()};
 function setup(){const tot=pick(S.src).length,N=[['10','10 câu'],['20','20 câu'],['all',`Tất cả (${tot} từ)`]].filter(([v])=>v=='all'||+v<tot);if(!N.some(x=>x[0]==S.n))S.n=N[0][0];
  app.innerHTML=`${head('Ôn tập - Kiểm tra',bk)}<div class="quiz"><div class="card"><h2 class="sl">Dạng câu hỏi</h2>${pills('Dạng câu hỏi',[['mc','Trắc nghiệm'],['tf','Đúng / Sai'],['mix','Trộn cả hai']],S.kind)}${T?'':`<h2 class="sl">Từ để kiểm tra</h2>${pills('Từ để kiểm tra',srcs(),S.src)}`}${N.length>1?`<h2 class="sl">Số câu</h2>${pills('Số câu',N,S.n)}`:`<p class="mut" style="margin:18px 0 0">Bài kiểm tra có ${tot} câu, mỗi từ một câu.</p>`}<button class="pri" id="go" style="margin-top:24px">Bắt đầu</button></div></div>`;
  app.querySelectorAll('.pl').forEach((g,x)=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{S[(T?['kind','n']:['kind','src','n'])[x]]=b.dataset.p;setup();app.querySelectorAll('.pl')[x].querySelector('[aria-checked=true]').focus({preventScroll:true})}));
  $('#go').onclick=()=>{const L=mixUp(pick(S.src));make(S.n=='all'?L:L.slice(0,+S.n));scrollTo(0,0)}}
 function draw(){const q=Q[i],a=ans[i],n=Q.length,d=DICT.w[q.w],E=T?.ex.get(q.w)||d[5][0];
  const ask=q.tf?`<p class="mut">Nghĩa này đúng hay sai?</p><p class="tq"><b lang="en">${esc(q.w)}</b><span>${esc(q.m)}</span></p>`:q.rev?`<p class="mut">Từ nào có nghĩa là:</p><p class="tq"><b>${esc(mean(q.w))}</b></p>`:`<p class="mut">Chọn nghĩa đúng của từ:</p><p class="tq"><b lang="en">${esc(q.w)}</b></p>`;
  app.innerHTML=`${head('Ôn tập - Kiểm tra',bk)}<div class="quiz"><div class="card"><div class="bub" role="img" aria-label="Câu ${i+1} trên ${n}">${Q.map((x,j)=>`<i class="${ans[j]==null?(j==i?'now':''):ans[j]==x.k?'ok':'no'}"></i>`).join('')}</div><p class="mut" style="margin:0 0 12px">Câu ${i+1}/${n}</p>${ask}${choices(q.o,q.k,a)}<div aria-live="polite">${a==null?'':`<div class="why"><span class="${a==q.k?'ans':'bad'}">${a==q.k?'Chính xác!':'Chưa đúng.'}</span><p class="gt"><b lang="en">${esc(q.w)}</b>${d[2]?` /${esc(d[2])}/`:''}: ${esc(mean(q.w))}</p>${E?`<p class="ng" lang="en">${hl(E[0],q.w)}</p>`:''}</div><div style="margin-top:20px"><button class="pri" id="nx">${i+1<n?'Câu tiếp theo':'Xem kết quả'}</button></div>`}</div></div></div>`;
  app.querySelectorAll('button.opt').forEach(b=>b.onclick=()=>{ans[i]=+b.dataset.j;draw();$('#nx').focus({preventScroll:true});$('#nx').scrollIntoView({block:'nearest'})});
  if($('#nx'))$('#nx').onclick=()=>{i++;scrollTo(0,0);i<n?draw():done()}}
 function done(){const bad=Q.filter((q,j)=>ans[j]!=q.k).map(q=>q.w),good=Q.map(q=>q.w).filter(w=>!bad.includes(w)),up=T?[]:good.filter(w=>!basket.get(w)?.learned),down=T?[]:bad.filter(w=>basket.get(w)?.learned),p=Math.round(good.length/Q.length*100);
  app.innerHTML=`${head('Kết quả ôn tập',bk)}<div class="quiz"><div class="card"><div class="big">${good.length}/${Q.length}</div><h2 style="margin:0 0 16px">${p>=85?'Rất tốt, bạn nhớ từ rất chắc!':p>=65?'Khá ổn, ôn lại vài từ sai nhé':'Xem lại flashcard rồi kiểm tra lần nữa nhé'}</h2><div class="row">${bad.length?`<button class="pri" id="rb">Ôn lại ${bad.length} từ sai</button>`:''}<button id="ra">Kiểm tra lượt mới</button><a class="btn" href="#flash${T?'-'+T.id:''}">Học flashcard</a></div>${T?toBag(bad):''}
   ${up.length||down.length?`<div class="mv">${up.length?`<button id="mu">Đánh dấu ${up.length} từ đúng là đã thuộc</button>`:''}${down.length?`<button id="md">Chuyển ${down.length} từ sai về Đang học</button>`:''}</div>`:''}${T?'':'<p id="er" class="sm" role="status"></p>'}</div>
   ${bad.length?`<div class="card"><h2>Từ cần ôn lại</h2><ul class="wl">${bad.map(w=>`<li class="s"><button class="wn" data-w="${esc(w)}" lang="en"><b>${esc(w)}</b><span>${DICT.w[w][2]?`/${esc(DICT.w[w][2])}/`:''}</span></button><div class="wv">${esc(mean(w))}</div></li>`).join('')}</ul></div>`:''}</div>`;if(T)bagBtn(bad);
  if($('#rb'))$('#rb').onclick=()=>make(bad);$('#ra').onclick=setup;app.querySelectorAll('.wn').forEach(b=>b.onclick=()=>openWord(b.dataset.w,b));
  const mv=(id,L,v,t)=>{if($(id))$(id).onclick=async e=>{e.target.disabled=true;try{for(const w of L)await mark1(w,v);e.target.remove();$('#er').textContent=t}catch(x){e.target.disabled=false;saveErr(x)}}};mv('#mu',up,true,`Đã chuyển ${up.length} từ sang mục Đã thuộc.`);mv('#md',down,false,`Đã chuyển ${down.length} từ về mục Đang học.`)}
 setup()};
