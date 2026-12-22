// Trò chơi và bài luyện từ vựng (#game, #game-<danh sách>) và Kiểm tra đầu giờ (#check của giáo viên, #kt-<mã> của học viên).
// Nạp sau tuvung.js và lich.js, trước vocab.js.

// ---------- Trò chơi cho học viên ----------
const GAMES=[
 ['match','box','Nối từ','Nối từ tiếng Anh với nghĩa, càng nhanh càng tốt'],
 ['cloze','book','Điền vào câu','Chọn từ đúng cho chỗ trống trong câu ví dụ'],
 ['listen','sound','Nghe và viết','Nghe phát âm rồi gõ lại từ'],
 ['spell','chat','Gõ từ theo nghĩa','Nhìn nghĩa tiếng Việt, gõ từ tiếng Anh'],
 ['scramble','redo','Xếp chữ','Sắp xếp các chữ cái thành từ đúng'],
 ['speed','clock','Thử thách 60 giây','Trả lời nhanh nhất có thể trong 60 giây']];
const gameSrc=()=>{const S=studyList();if(S)return {S,words:S.words,mean:w=>S.vi.get(w)||DICT.w[w][1],bk:S.back,id:S.id,ex:w=>S.ex.get(w)||DICT.w[w][5][0]};
 const W=bagWords('all');return {S:null,words:W,mean:w=>DICT.w[w][1],bk:back,id:'bag',ex:w=>DICT.w[w][5][0]}};
const gnorm=s=>s.toLowerCase().normalize('NFC').replace(/[’`]/g,"'").replace(/[^a-z0-9' -]/g,'').replace(/\s+/g,' ').trim();
const singleWord=w=>/^[a-z]{4,12}$/.test(w);
let gameKind='';
V.game=async()=>{const my=run,h=location.hash.slice(1);
 if(h!='game'){await Promise.all([loadLists(),loadDict()]);await loadProg();if(my!=run)return;if(!studyList()){location.hash='tv';return}}
 else{if(!user){after='game';location.hash='login';return}if(!DICT){await loadDict();if(my!=run)return}
  if(bagWords('all').length<4){app.innerHTML=head('Trò chơi từ vựng',back)+'<section class="card"><p style="margin:0">Giỏ cần ít nhất 4 từ để chơi. Bạn có thể chơi ngay trong từng danh sách ở trang Từ vựng.</p><a class="btn pri" href="#tv" style="margin-top:14px">Mở trang Từ vựng</a></section>';return}}
 gameKind='';gameHub()};
function gameHub(){const G=gameSrc();
 app.innerHTML=`${head('Trò chơi từ vựng',G.bk,`${G.words.length} từ. Đổi trò chơi để học không nhàm chán.`)}<div class="gms">${GAMES.map(([k,i,t,d])=>`<button class="card gm" data-g="${k}"><span class="ic">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div>`;
 app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{gameKind=b.dataset.g;scrollTo(0,0);runGame()})}
function runGame(){const G=gameSrc(),t0=Date.now(),k=gameKind,T=GAMES.find(x=>x[0]==k)[2],top=`${head(T,`<a href="#${location.hash.slice(1)}" id="gback">Các trò chơi</a>`)}`;
 const gb=()=>{const b=$('#gback');if(b)b.onclick=e=>{e.preventDefault();stop();gameKind='';gameHub()}};let tick=null;const stop=()=>{clearInterval(tick);tick=null};
 const mark=(w,v)=>{if(G.S)markKnown(G.id,w,v)};
 const finish=(good,bad,extra='')=>{stop();good=[...new Set(good)];bad=[...new Set(bad)].filter(w=>!good.includes(w)||true);good.forEach(w=>mark(w,!bad.includes(w)));bad.forEach(w=>mark(w,false));
  const sec=Math.round((Date.now()-t0)/1000);
  app.innerHTML=`${top}<div class="quiz"><div class="card"><div class="big">${extra||`${good.filter(w=>!bad.includes(w)).length}/${new Set([...good,...bad]).size}`}</div><p class="mut" style="margin:-6px 0 16px">Thời gian: ${clock(sec)}</p><div class="row"><button class="pri" id="again">Chơi lại</button><button id="other">Chọn trò khác</button><a class="btn" href="#flash${G.S?'-'+G.id:''}">Học flashcard</a></div></div>${bad.length?`<div class="card"><h2>Từ cần ôn lại</h2><ul class="wl">${bad.map(w=>`<li class="s"><button class="wn" data-w="${esc(w)}" lang="en"><b>${esc(w)}</b><span>${DICT.w[w][2]?`/${esc(DICT.w[w][2])}/`:''}</span></button><div class="wv">${esc(G.mean(w))}</div></li>`).join('')}</ul></div>`:''}</div>`;gb();
  $('#again').onclick=runGame;$('#other').onclick=()=>{gameKind='';gameHub()};app.querySelectorAll('.wn').forEach(b=>b.onclick=()=>openWord(b.dataset.w,b))};
 const W=mixUp(G.words);
 // 1. Nối từ: mỗi lượt 6 cặp
 if(k=='match'){const R=[];for(let i=0;i<W.length;i+=6)R.push(W.slice(i,i+6));if(R.length>1&&R.at(-1).length<3)R.at(-2).push(...R.pop());let r=0,sel=null,miss=0;const bad=new Set();
  const draw=()=>{const P=R[r],L=mixUp(P),Rt=mixUp(P);
   app.innerHTML=`${top}<div class="quiz"><div class="card"><div class="qt"><p>Lượt ${r+1}/${R.length}. Bấm một từ rồi bấm nghĩa của nó.</p><div id="tm">${ic('clock')}<b></b></div></div><div class="mt"><div>${L.map(w=>`<button class="mx" data-s="l" data-w="${esc(w)}" lang="en">${esc(w)}</button>`).join('')}</div><div>${Rt.map(w=>`<button class="mx" data-s="r" data-w="${esc(w)}">${esc(G.mean(w))}</button>`).join('')}</div></div><p class="mut sm" id="mm">Sai: ${miss}</p></div></div>`;gb();
   app.querySelectorAll('.mx').forEach(b=>b.onclick=()=>{if(b.disabled)return;if(!sel||sel.dataset.s==b.dataset.s){app.querySelectorAll('.mx.on').forEach(x=>x.classList.remove('on'));sel=b;b.classList.add('on');return}
    if(sel.dataset.w==b.dataset.w){[sel,b].forEach(x=>{x.classList.remove('on');x.classList.add('ok');x.disabled=true});sel=null;if(![...app.querySelectorAll('.mx')].some(x=>!x.disabled)){r++;setTimeout(()=>r<R.length?draw():finish(G.words,[...bad]),350)}}
    else{miss++;bad.add(sel.dataset.s=='l'?sel.dataset.w:b.dataset.w);[sel,b].forEach(x=>{x.classList.add('no');setTimeout(()=>x.classList.remove('no','on'),450)});sel=null;$('#mm').textContent='Sai: '+miss}})};
  tick=setInterval(()=>{const e=$('#tm b');if(e)e.textContent=clock(Math.round((Date.now()-t0)/1000))},500);draw();return}
 // 2–5: mỗi trò 10 câu
 const ask=(pool,make)=>{const Q=pool.slice(0,10);let i=0,good=[],bad=[];
  const next=()=>{if(i>=Q.length)return finish(good,bad);make(Q[i],v=>{(v?good:bad).push(Q[i]);i++},i,Q.length,next)};next()};
 const shell=(i,n,body)=>`${top}<div class="quiz"><div class="card"><p class="mut" style="margin:0 0 12px">Câu ${i+1}/${n}</p>${body}<div id="fb" aria-live="polite"></div></div></div>`;
 const reveal=(w,ok,next,extra='')=>{const d=DICT.w[w];$('#fb').innerHTML=`<div class="why"><span class="${ok?'ans':'bad'}">${ok?'Chính xác!':'Chưa đúng.'}</span><p class="gt"><b lang="en">${esc(w)}</b>${d[2]?` /${esc(d[2])}/`:''}: ${esc(G.mean(w))}</p>${extra}</div><div style="margin-top:18px"><button class="pri" id="nx">Tiếp</button></div>`;$('#nx').onclick=()=>{scrollTo(0,0);next()};$('#nx').focus({preventScroll:true})};
 const typing=(w,i,n,prompt,done,next,hint)=>{app.innerHTML=shell(i,n,`${prompt}<form id="tf" class="tyf"><label class="vh" for="ty">Gõ từ tiếng Anh</label><input id="ty" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Gõ từ tiếng Anh"><button class="pri">Kiểm tra</button><button type="button" id="hn">Gợi ý</button><button type="button" id="sk">Bỏ qua</button></form><p class="mut sm" id="hh"></p>`);gb();
  let h=0;const f=$('#tf'),inp=$('#ty');inp.focus();const end=ok=>{inp.disabled=true;f.querySelectorAll('button').forEach(b=>b.disabled=true);done(ok);reveal(w,ok,next)};
  f.onsubmit=e=>{e.preventDefault();if(!inp.value.trim())return;end(gnorm(inp.value)==gnorm(w))};$('#sk').onclick=()=>end(false);
  $('#hn').onclick=()=>{h=Math.min(w.length,h+1);$('#hh').textContent='Gợi ý: '+w.slice(0,h)+w.slice(h).replace(/[a-z]/gi,'_ ')}};
 if(k=='cloze'){const P=W.filter(w=>{const e=G.ex(w),m=e&&hl(e[0],w).match(/<b>(.*?)<\/b>/);return m&&m[1].split(/\s+/).length>=w.split(' ').length&&!/<b>/.test(hl(e[0],w).replace(/<b>.*?<\/b>/,''))});if(P.length<4){app.innerHTML=top+'<section class="card"><p>Danh sách này chưa đủ câu ví dụ để chơi. Bạn chọn trò khác nhé.</p></section>';gb();return}
  ask(P,(w,done,i,n,next)=>{const E=G.ex(w),s=hl(E[0],w).replace(/<b>.*?<\/b>/,'<span class="gap" role="img" aria-label="chỗ trống"></span>'),L=mixUp([w,...decoys(w,3)]);
   app.innerHTML=shell(i,n,`<p class="mut">Chọn từ phù hợp với chỗ trống (từ có thể đổi dạng trong câu):</p><p class="sen" lang="en">${s}</p>${E[1]?`<p class="mut sm">${esc(E[1])}</p>`:''}<div class="ch">${L.map((x,j)=>`<button class="opt" data-j="${j}"><span class="o">${'ABCD'[j]}</span><span lang="en">${esc(x)}</span></button>`).join('')}</div>`);gb();
   app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,ok=L[j]==w;app.querySelectorAll('.opt').forEach((x,m)=>{x.disabled=true;if(L[m]==w)x.classList.add('ok');else if(m==j)x.classList.add('no')});done(ok);reveal(w,ok,next,`<p class="ng" lang="en">${hl(E[0],w)}</p>`)})});return}
 if(k=='listen'){if(!('speechSynthesis' in window)){app.innerHTML=top+'<section class="card"><p>Trình duyệt này không phát âm được. Bạn chọn trò khác nhé.</p></section>';gb();return}
  ask(W,(w,done,i,n,next)=>{typing(w,i,n,`<p class="mut">Bấm loa để nghe rồi gõ lại từ (${w.split(' ').length>1?'cụm ':''}${w.replace(/[a-z]/gi,'_').length} ký tự):</p><div class="row" style="margin:0 0 14px"><button class="pri" id="sp">${ic('sound')}Nghe giọng Mỹ</button><button id="sp2">${ic('sound')}Giọng Anh</button></div>`,done,next);
   $('#sp').onclick=()=>speak(w,'en-US');$('#sp2').onclick=()=>speak(w,'en-GB');setTimeout(()=>speak(w,'en-US'),250)});return}
 if(k=='spell'){ask(W,(w,done,i,n,next)=>typing(w,i,n,`<p class="mut">Gõ từ tiếng Anh có nghĩa là:</p><p class="tq"><b>${esc(G.mean(w))}</b><span class="mut sm">${abOf(DICT.w[w][0])}, ${w.length} ký tự, bắt đầu bằng "${esc(w[0])}"</span></p>`,done,next));return}
 if(k=='scramble'){const P=W.filter(singleWord);if(P.length<3){app.innerHTML=top+'<section class="card"><p>Danh sách này ít từ đơn để xếp chữ. Bạn chọn trò khác nhé.</p></section>';gb();return}
  ask(P,(w,done,i,n,next)=>{let L=mixUp([...w]);while(L.join('')==w&&w.length>1)L=mixUp([...w]);const pick=[];
   const draw=()=>{app.innerHTML=shell(i,n,`<p class="mut">Xếp các chữ thành từ có nghĩa:</p><p class="tq"><b>${esc(G.mean(w))}</b></p><div class="sc1" lang="en">${[...w].map((_,j)=>`<span>${pick[j]!=null?esc(L[pick[j]]):''}</span>`).join('')}</div><div class="sc2">${L.map((c,j)=>`<button data-c="${j}" ${pick.includes(j)?'disabled':''} lang="en">${esc(c)}</button>`).join('')}</div><div class="row"><button id="bk">Xóa chữ cuối</button><button id="sk">Bỏ qua</button></div>`);gb();
    app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{pick.push(+b.dataset.c);if(pick.length==w.length){const ok=pick.map(j=>L[j]).join('')==w;draw();app.querySelectorAll('.sc2 button,#bk,#sk').forEach(x=>x.disabled=true);$('.sc1').classList.add(ok?'ok':'no');done(ok);reveal(w,ok,next)}else draw()});
    $('#bk').onclick=()=>{pick.pop();draw()};$('#sk').onclick=()=>{app.querySelectorAll('.sc2 button,#bk,#sk').forEach(x=>x.disabled=true);done(false);reveal(w,false,next)}};draw()});return}
 // 6. Thử thách 60 giây
 if(k=='speed'){const key='scoreup-best-'+G.id;let best=0;try{best=+localStorage.getItem(key)||0}catch{}let score=0,j=0,streak=0;const good=[],bad=[],end=Date.now()+60000;
  const q=()=>{const w=W[j++%W.length],rev=Math.random()<.5,L=mixUp([w,...decoys(w,3)]);
   app.innerHTML=`${top}<div class="quiz"><div class="card"><div class="qt"><p>Điểm: <b>${score}</b>${streak>2?` <span class="tag">Chuỗi ${streak}</span>`:''}${best?` <span class="mut sm">Kỷ lục: ${best}</span>`:''}</p><div id="tm" class="${end-Date.now()<15000?'hot':''}">${ic('clock')}<b>${clock(Math.ceil((end-Date.now())/1000))}</b></div></div>${rev?`<p class="mut">Từ nào có nghĩa là:</p><p class="tq"><b>${esc(G.mean(w))}</b></p>`:`<p class="mut">Nghĩa của từ:</p><p class="tq"><b lang="en">${esc(w)}</b></p>`}<div class="ch">${L.map((x,m)=>`<button class="opt" data-j="${m}"><span class="o">${'ABCD'[m]}</span><span ${rev?'lang="en"':''}>${esc(rev?x:G.mean(x))}</span></button>`).join('')}</div></div></div>`;gb();
   app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=L[+b.dataset.j]==w;if(ok){score++;streak++;good.push(w)}else{streak=0;bad.push(w)}b.classList.add(ok?'ok':'no');setTimeout(()=>{if(Date.now()<end)q()},ok?180:500)})};
  tick=setInterval(()=>{const left=Math.ceil((end-Date.now())/1000),e=$('#tm b');if(e)e.textContent=clock(left);if(left<=15)$('#tm')?.classList.add('hot');if(left<=0){if(score>best)try{localStorage.setItem(key,score)}catch{}finish(good,bad,`${score} điểm${score>best&&score?'<small class="nb">Kỷ lục mới!</small>':''}`)}},250);q();return}}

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
 const Q=c.questions,ans=[],t0=Date.now();let i=0,tick=null,left=0;
 app.innerHTML=`${head('Kiểm tra từ vựng','<a href="#tv">Từ vựng</a>')}<section class="card"><h2>${esc(c.title)}</h2><p>${Q.length} câu${c.seconds?`, mỗi câu ${c.seconds} giây, hết giờ tự sang câu sau`:''}. Bạn chỉ nộp được một lần.</p><button class="pri" id="go">Bắt đầu</button></section>`;
 const draw=()=>{const q=Q[i];app.innerHTML=`${head('Kiểm tra từ vựng')}<div class="quiz"><div class="card"><div class="qt"><p>Câu ${i+1}/${Q.length}</p>${c.seconds?`<div id="tm">${ic('clock')}<b>${left}</b></div>`:''}</div>${q.rev?`<p class="mut">Từ nào có nghĩa là:</p><p class="tq"><b>${esc(q.q)}</b></p>`:`<p class="mut">Chọn nghĩa đúng của từ:</p><p class="tq"><b lang="en">${esc(q.q)}</b></p>`}<div class="ch">${q.o.map((x,j)=>`<button class="opt" data-j="${j}"><span class="o">${'ABCD'[j]}</span><span ${q.rev?'lang="en"':''}>${esc(x)}</span></button>`).join('')}</div></div></div>`;
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ans[i]=+b.dataset.j;nx()})};
 const nx=()=>{clearInterval(tick);i++;if(i<Q.length)go();else submit()};
 const go=()=>{left=c.seconds;draw();if(c.seconds)tick=setInterval(()=>{left--;const e=$('#tm b');if(e)e.textContent=left;if(left<=5)$('#tm')?.classList.add('hot');if(left<=0)nx()},1000)};
 const submit=async(st)=>{const wrong=Q.filter((q,j)=>ans[j]!=q.k).map(q=>q.w),r={check_id:c.id,score:Q.length-wrong.length,total:Q.length,wrong,seconds:Math.round((Date.now()-t0)/1000)};
  app.innerHTML=`${head('Kết quả kiểm tra')}<div class="quiz"><div class="card"><div class="big">${r.score}/${r.total}</div><div id="sv"><p class="mut">Đang nộp bài…</p></div></div><div class="card"><h2>Đáp án</h2><ul class="wl">${Q.map((q,j)=>`<li class="s"><span class="${ans[j]==q.k?'ans':'bad'}">${ans[j]==q.k?ic('check'):ic('x')}</span><button class="wn" data-w="${esc(q.w)}" lang="en"><b>${esc(q.w)}</b></button><div class="wv">${esc(q.rev?q.q:q.o[q.k])}</div></li>`).join('')}</ul></div></div>`;
  app.querySelectorAll('.wn').forEach(b=>b.onclick=()=>openWord(b.dataset.w,b));
  const save=async()=>{try{await Store.submitCheck(r);$('#sv').innerHTML='<p class="mut">Đã nộp. Giáo viên đã thấy kết quả của bạn.</p>'}catch(x){$('#sv').innerHTML=`<div class="msg">Chưa nộp được. ${esc(x.message)}</div><button class="pri" id="rs">Nộp lại</button>`;$('#rs').onclick=save}};save()};
 $('#go').onclick=()=>{scrollTo(0,0);go()}};
// Ô nhập mã, đặt ở trang Từ vựng và trang Tổng quan của học viên
const ktForm=()=>user&&!teacher()?`<form class="ktf" id="ktf"><label for="ktc">Nhập mã kiểm tra</label><input id="ktc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="VD: K7M2Q"><button class="pri">Vào làm bài</button></form>`:'';
const ktBind=()=>{const f=$('#ktf');if(f)f.onsubmit=e=>{e.preventDefault();const v=$('#ktc').value.trim().toUpperCase();if(/^[A-Z0-9]{5}$/.test(v))location.hash='kt-'+v;else $('#ktc').setCustomValidity('Mã gồm 5 chữ hoặc số'),$('#ktc').reportValidity()}};
