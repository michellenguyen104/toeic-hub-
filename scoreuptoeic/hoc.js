// Học từ trong giỏ từ vựng: #flash (thẻ ghi nhớ) và #test (ôn tập, kiểm tra). Nạp trước vocab.js vì vocab.js khởi động trang.
const mixUp=L=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bagWords=src=>[...basket.values()].filter(x=>Object.hasOwn(DICT.w,x.word)&&(src=='all'||!!x.learned==(src=='old'))).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(x=>x.word);
const mark1=async(w,v)=>{const x=basket.get(w);if(!x||!!x.learned==v)return;await Store.setWord(w,v);x.learned=v;bagCount()};
const back='<a href="#words">Giỏ từ vựng</a>';
// Chuẩn bị: cần đăng nhập, có từ điển, có từ trong giỏ
async function studyReady(hash,title){const my=run;if(!user){after=hash;location.hash='login';return 0}
 if(!DICT){app.innerHTML=head(title,back)+'<p class="mut">Đang mở từ điển…</p>';await loadDict();if(my!=run)return 0}
 if(!bagWords('all').length){app.innerHTML=head(title,back)+'<section class="card"><p style="margin:0">Giỏ đang trống. Khi làm bài hoặc đọc lý thuyết, chạm vào từ chưa biết rồi bấm “Thêm vào giỏ”.</p></section>';return 0}return 1}
const srcs=()=>[['new','Đang học'],['old','Đã thuộc'],['all','Tất cả']].map(([k,t])=>[k,t,bagWords(k).length]);
const pills=(name,L,on)=>`<div class="pl" role="radiogroup" aria-label="${name}">${L.map(([v,t,n])=>`<button role="radio" data-p="${v}" aria-checked="${v==on}" ${n===0?'disabled':''}>${t}${n==null?'':` (${n})`}</button>`).join('')}</div>`;
const saveErr=x=>{const e=$('#er');if(e)e.textContent='Chưa lưu được vào giỏ. '+x.message};

let flashDir='en';
V.flash=async()=>{if(!await studyReady('flash','Flashcard'))return;
 let src=bagWords('new').length?'new':'all',list,i,open,res;
 const deal=L=>{list=L;i=0;open=false;res={};draw()},start=()=>deal(mixUp(bagWords(src)));
 const flip=()=>{open=!open;const c=$('.fc');c.classList.toggle('open',open);c.querySelector('.f1').setAttribute('aria-hidden',open);c.querySelector('.f2').setAttribute('aria-hidden',!open);$('#fl').textContent=open?c.querySelector('.f2').textContent.trim():''};
 const move=d=>{if(i+d<0)return;i+=d;open=false;draw()};
 const say=w=>()=>speak(w,'en-US');
 function draw(){const n=list.length;
  const top=`${head('Flashcard',back)}<div class="quiz"><div class="fo">${pills('Chọn từ',srcs(),src)}<button id="fd">Mặt trước: ${flashDir=='en'?'tiếng Anh':'nghĩa tiếng Việt'}</button></div>`;
  if(i>=n){const no=list.filter(w=>res[w]!==true),ok=n-no.length;
   app.innerHTML=`${top}<div class="card"><h2>Bạn đã xem hết ${n} thẻ</h2><p class="mut" style="margin:6px 0 18px">Đã thuộc ${ok} từ, chưa thuộc ${no.length} từ.</p><div class="row">${no.length?`<button class="pri" id="fa">Học lại ${no.length} từ chưa thuộc</button>`:''}<button id="fs">Học lại cả ${n} thẻ</button><a class="btn" href="#test">Ôn tập - Kiểm tra</a></div></div></div>`;
   if($('#fa'))$('#fa').onclick=()=>deal(mixUp(no));$('#fs').onclick=()=>deal(mixUp(list));return tools()}
  const w=list[i],d=DICT.w[w],E=d[5][0],A=`<b class="fw" lang="en">${esc(w)}</b><span class="mut">${posName(d[0])}</span><span class="fi">/${esc(d[2])}/</span>`,B=`<b class="fv">${esc(d[1])}</b>`,X=`${d[4][0]?`<span><b lang="en">${esc(d[4][0][0])}</b>: ${esc(d[4][0][1])}</span>`:''}${E?`<i lang="en">${hl(E[0],w)}</i>`:''}`;
  app.innerHTML=`${top}<div class="qt"><p>Thẻ ${i+1}/${n}</p><span class="mut sm">Bấm vào thẻ để lật</span></div><button class="fc" aria-label="Lật thẻ"><span class="face f1">${flashDir=='en'?A:B}</span><span class="face f2" aria-hidden="true">${flashDir=='en'?B:A}${X}</span></button><p id="fl" class="vh" aria-live="polite"></p>
   <div class="fb"><button class="ib" id="fp" aria-label="Thẻ trước" ${i?'':'disabled'}>${ic('prev')}</button><button id="fn" class="no">Chưa thuộc</button><button id="fy" class="pri">Đã thuộc</button>${window.speechSynthesis?`<button class="ib" id="fh" aria-label="Nghe phát âm" title="Nghe phát âm">${ic('sound')}</button>`:''}</div><p id="er" class="sm bad" role="status"></p><p class="mut sm kb">Bàn phím: phím cách để lật, mũi tên trái là chưa thuộc, mũi tên phải là đã thuộc.</p></div>`;
  $('.fc').onclick=flip;$('#fp').onclick=()=>move(-1);if($('#fh'))$('#fh').onclick=say(w);
  const put=v=>()=>{res[w]=v;move(1);mark1(w,v).catch(saveErr);$('.fc')?.focus({preventScroll:true})};$('#fn').onclick=put(false);$('#fy').onclick=put(true);tools()}
 function tools(){app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{src=b.dataset.p;start()});$('#fd').onclick=()=>{flashDir=flashDir=='en'?'vi':'en';open=false;draw()}}
 start()};
addEventListener('keydown',e=>{if(location.hash!='#flash'||e.ctrlKey||e.metaKey||e.altKey||!$('.fc'))return;if(e.key=='ArrowLeft')$('#fn').click();else if(e.key=='ArrowRight')$('#fy').click();else if(e.key==' '&&!e.target.closest('button,a,input')){e.preventDefault();$('.fc').click()}});

// Các nghĩa riêng lẻ của một từ, để đáp án nhiễu không trùng nghĩa
const senses=w=>DICT.w[w][1].toLowerCase().split(/[;,()]/).map(x=>x.trim()).filter(Boolean);
const clash=(a,b)=>a==b||(DICT.g.find(g=>g.includes(a))||[]).includes(b)||senses(a).some(x=>senses(b).some(y=>x.includes(y)||y.includes(x)));
let common=null;
function decoys(w,n){common??=Object.keys(DICT.w).filter(x=>DICT.w[x][4].length&&x.length>3);const p=DICT.w[w][0].split(',')[0],out=[];
 for(const L of [mixUp(bagWords('all')),mixUp(common)])for(const x of L){if(out.length>=n)return out;if(DICT.w[x][0].split(',')[0]==p&&![w,...out].some(y=>clash(x,y)))out.push(x)}
 for(const x of mixUp(common)){if(out.length>=n)break;if(![w,...out].some(y=>clash(x,y)))out.push(x)}return out}
const testSet={kind:'mix',src:'',n:'10'};
V.test=async()=>{if(!await studyReady('test','Ôn tập - Kiểm tra'))return;const S=testSet;if(!bagWords(S.src||'new').length)S.src='all';S.src||='new';
 let Q,i,ans;
 const make=words=>{Q=mixUp(words).map((w,j)=>{const vi=DICT.w[w][1],tf=S.kind=='tf'||(S.kind=='mix'&&j%2==1);
   if(tf){const yes=Math.random()<.5,m=yes?vi:DICT.w[decoys(w,1)[0]][1];return {w,tf,m,o:['Đúng','Sai'],k:yes?0:1}}
   const rev=Math.random()<.5,L=mixUp([w,...decoys(w,3)]);return {w,rev,o:L.map(x=>rev?x:DICT.w[x][1]),k:L.indexOf(w)}});i=0;ans=[];draw()};
 function setup(){const tot=bagWords(S.src).length,N=[['10','10 câu'],['20','20 câu'],['all',`Tất cả (${tot} từ)`]].filter(([v])=>v=='all'||+v<tot);if(!N.some(x=>x[0]==S.n))S.n=N[0][0];
  app.innerHTML=`${head('Ôn tập - Kiểm tra',back)}<div class="quiz"><div class="card"><h2 class="sl">Dạng câu hỏi</h2>${pills('Dạng câu hỏi',[['mc','Trắc nghiệm'],['tf','Đúng / Sai'],['mix','Trộn cả hai']],S.kind)}<h2 class="sl">Từ để kiểm tra</h2>${pills('Từ để kiểm tra',srcs(),S.src)}${N.length>1?`<h2 class="sl">Số câu</h2>${pills('Số câu',N,S.n)}`:`<p class="mut" style="margin:18px 0 0">Bài kiểm tra có ${tot} câu, mỗi từ một câu.</p>`}<button class="pri" id="go" style="margin-top:24px">Bắt đầu</button></div></div>`;
  app.querySelectorAll('.pl').forEach((g,x)=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{S[['kind','src','n'][x]]=b.dataset.p;setup();app.querySelectorAll('.pl')[x].querySelector('[aria-checked=true]').focus({preventScroll:true})}));
  $('#go').onclick=()=>{const L=mixUp(bagWords(S.src));make(S.n=='all'?L:L.slice(0,+S.n));scrollTo(0,0)}}
 function draw(){const q=Q[i],a=ans[i],n=Q.length,d=DICT.w[q.w],E=d[5][0];
  const ask=q.tf?`<p class="mut">Nghĩa này đúng hay sai?</p><p class="tq"><b lang="en">${esc(q.w)}</b><span>${esc(q.m)}</span></p>`:q.rev?`<p class="mut">Từ nào có nghĩa là:</p><p class="tq"><b>${esc(d[1])}</b></p>`:`<p class="mut">Chọn nghĩa đúng của từ:</p><p class="tq"><b lang="en">${esc(q.w)}</b></p>`;
  app.innerHTML=`${head('Ôn tập - Kiểm tra',back)}<div class="quiz"><div class="card"><div class="bub" role="img" aria-label="Câu ${i+1} trên ${n}">${Q.map((x,j)=>`<i class="${ans[j]==null?(j==i?'now':''):ans[j]==x.k?'ok':'no'}"></i>`).join('')}</div><p class="mut" style="margin:0 0 12px">Câu ${i+1}/${n}</p>${ask}${choices(q.o,q.k,a)}<div aria-live="polite">${a==null?'':`<div class="why"><span class="${a==q.k?'ans':'bad'}">${a==q.k?'Chính xác!':'Chưa đúng.'}</span><p class="gt"><b lang="en">${esc(q.w)}</b> /${esc(d[2])}/: ${esc(d[1])}</p>${E?`<p class="ng" lang="en">${hl(E[0],q.w)}</p>`:''}</div><div style="margin-top:20px"><button class="pri" id="nx">${i+1<n?'Câu tiếp theo':'Xem kết quả'}</button></div>`}</div></div></div>`;
  app.querySelectorAll('button.opt').forEach(b=>b.onclick=()=>{ans[i]=+b.dataset.j;draw();$('#nx').focus({preventScroll:true});$('#nx').scrollIntoView({block:'nearest'})});
  if($('#nx'))$('#nx').onclick=()=>{i++;scrollTo(0,0);i<n?draw():done()}}
 function done(){const bad=Q.filter((q,j)=>ans[j]!=q.k).map(q=>q.w),good=Q.map(q=>q.w).filter(w=>!bad.includes(w)),up=good.filter(w=>!basket.get(w)?.learned),down=bad.filter(w=>basket.get(w)?.learned),p=Math.round(good.length/Q.length*100);
  app.innerHTML=`${head('Kết quả ôn tập',back)}<div class="quiz"><div class="card"><div class="big">${good.length}/${Q.length}</div><h2 style="margin:0 0 16px">${p>=85?'Rất tốt, bạn nhớ từ rất chắc!':p>=65?'Khá ổn, ôn lại vài từ sai nhé':'Xem lại flashcard rồi kiểm tra lần nữa nhé'}</h2><div class="row">${bad.length?`<button class="pri" id="rb">Ôn lại ${bad.length} từ sai</button>`:''}<button id="ra">Kiểm tra lượt mới</button><a class="btn" href="#flash">Học flashcard</a></div>
   ${up.length||down.length?`<div class="mv">${up.length?`<button id="mu">Đánh dấu ${up.length} từ đúng là đã thuộc</button>`:''}${down.length?`<button id="md">Chuyển ${down.length} từ sai về Đang học</button>`:''}</div>`:''}<p id="er" class="sm" role="status"></p></div>
   ${bad.length?`<div class="card"><h2>Từ cần ôn lại</h2><ul class="wl">${bad.map(w=>`<li class="s"><button class="wn" data-w="${esc(w)}" lang="en"><b>${esc(w)}</b><span>/${esc(DICT.w[w][2])}/</span></button><div class="wv">${esc(DICT.w[w][1])}</div></li>`).join('')}</ul></div>`:''}</div>`;
  if($('#rb'))$('#rb').onclick=()=>make(bad);$('#ra').onclick=setup;app.querySelectorAll('.wn').forEach(b=>b.onclick=()=>openWord(b.dataset.w,b));
  const mv=(id,L,v,t)=>{if($(id))$(id).onclick=async e=>{e.target.disabled=true;try{for(const w of L)await mark1(w,v);e.target.remove();$('#er').textContent=t}catch(x){e.target.disabled=false;saveErr(x)}}};mv('#mu',up,true,`Đã chuyển ${up.length} từ sang mục Đã thuộc.`);mv('#md',down,false,`Đã chuyển ${down.length} từ về mục Đang học.`)}
 setup()};
