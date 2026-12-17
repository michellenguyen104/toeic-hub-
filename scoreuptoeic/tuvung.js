// Từ vựng theo từng đề: #tv, #tv-<test>-<part>-<số danh sách> (bộ 2026), #tv-2024-<test>-<part>-<số danh sách>. Dữ liệu: lists.json, mỗi mục [từ, nghĩa trong đề, có trong mấy đề, câu ví dụ riêng nếu câu trong từ điển lệch nghĩa]
let LISTS=null,listP=null,tvHide=false;const tvOpen=new Set(['2026-1','2024-1']);
const loadLists=()=>listP||=fetch('lists.json?v=4').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>LISTS=d).catch(()=>{listP=null;throw Error('Không mở được danh sách từ. Bạn kiểm tra mạng rồi tải lại trang.')});
// Hai bộ đề: 2026 và 2024. Đường dẫn của bộ 2026 không ghi năm, bộ 2024 có "2024-" ở trước số test
const SETS=['2026','2024'];
const cutId=id=>{const m=id.match(/^(?:(20\d\d)-)?(\d+)-([567])-(\d+)$/);return m&&{y:m[1]||SETS[0],t:m[2],p:m[3],k:+m[4]}};
const listName=(id,y)=>{const c=cutId(id);return `${y?`Bộ ${c.y} - `:''}Test ${c.t} - Part ${c.p}${LISTS[c.y][c.t][c.p].length>1?` - Danh sách ${c.k}`:''}`};
// Danh sách đang học, lấy từ đường dẫn #tv-, #flash- hoặc #test-
const studyList=()=>{const id=location.hash.replace(/^#(tv|flash|test)-/,''),c=cutId(id),L=c&&LISTS?.[c.y]?.[c.t]?.[c.p]?.[c.k-1];if(!L)return null;
 return {id,...c,name:listName(id),rows:L,words:L.map(x=>x[0]),vi:new Map(L.map(x=>[x[0],x[1]])),ex:new Map(L.filter(x=>x[3]).map(x=>[x[0],[x[3]]])),back:`<a href="#tv-${id}">${listName(id,1)}</a>`}};
const pre=y=>y==SETS[0]?'':y+'-';
const allLists=y=>Object.keys(LISTS[y]).flatMap(t=>['5','6','7'].flatMap(p=>LISTS[y][t][p].map((_,i)=>`${pre(y)}${t}-${p}-${i+1}`)));
let tvSet=SETS[0];
V.tv=async()=>{const my=run;if(!LISTS||!DICT){app.innerHTML=head('Từ vựng theo test')+'<p class="mut">Đang mở danh sách từ…</p>';await Promise.all([loadLists(),loadDict()]);if(my!=run)return}
 const S=studyList();if(S)return listPage(S);
 const y0=location.hash.slice(4);if(SETS.includes(y0))tvSet=y0;tvIndex()};
function tvIndex(){const y=tvSet,cnt=L=>L.reduce((s,x)=>s+x.length,0),n=Object.values(LISTS[y]).flatMap(t=>Object.values(t)).reduce((s,L)=>s+cnt(L),0);
 app.innerHTML=`${head('Từ vựng theo test','',`${n.toLocaleString('vi-VN')} từ và cụm từ hay gặp trong 10 test Reading của bộ ${y}, chia theo Part 5, 6, 7.`)}<div class="tvs">${pills('Chọn bộ đề',SETS.map(x=>[x,'Bộ '+x]),y)}</div><div class="groups one">${Object.entries(LISTS[y]).map(([t,P])=>`<details class="card fd tvt" data-t="${y}-${t}" ${tvOpen.has(y+'-'+t)?'open':''}><summary><span class="ic" aria-hidden="true">${t}</span><span class="ft">Test ${t}<small>${cnt(P[5])+cnt(P[6])+cnt(P[7])} từ và cụm từ</small></span></summary><div>${['5','6','7'].map(p=>`<div class="lr"><span class="nm"><b>Part ${p}</b></span><div class="sets">${P[p].map((L,i)=>`<a href="#tv-${pre(y)}${t}-${p}-${i+1}">${P[p].length>1?`Danh sách ${i+1}`:'Học từ'}<small>${L.length} từ</small></a>`).join('')}</div></div>`).join('')}</div></details>`).join('')}</div>`;
 app.querySelectorAll('.tvt').forEach(d=>d.ontoggle=()=>tvOpen[d.open?'add':'delete'](d.dataset.t));
 app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{tvSet=b.dataset.p;history.replaceState(null,'','#tv-'+tvSet);tvIndex();$('[data-p][aria-checked=true]').focus({preventScroll:true})})};
function listPage(S){tvOpen.add(S.y+'-'+S.t);tvSet=S.y;const A=allLists(S.y),i=A.indexOf(S.id),go=(j,t)=>A[j]?`<a class="btn" href="#tv-${A[j]}">${t}: ${listName(A[j])}</a>`:'';
 const addBtn=w=>!user?'':`<button class="ib ta" aria-pressed="${basket.has(w)}" aria-label="${basket.has(w)?'Bỏ':'Lưu'} ${esc(w)} ${basket.has(w)?'khỏi':'vào'} giỏ" title="${basket.has(w)?'Bỏ khỏi giỏ':'Thêm vào giỏ'}">${ic(basket.has(w)?'check':'bag')}</button>`;
 app.innerHTML=`${head(S.name,`<a href="#tv-${S.y}">Từ vựng - Bộ ${S.y}</a>`,`${S.rows.length} từ và cụm từ. Chạm vào từ để xem đầy đủ.`)}
 <div class="st2"><a class="card" href="#flash-${S.id}"><span class="ic">${ic('cards')}</span><span><b>Flashcard</b><small>Lật thẻ để nhớ từ và nghĩa</small></span></a><a class="card" href="#test-${S.id}"><span class="ic">${ic('check')}</span><span><b>Ôn tập - Kiểm tra</b><small>Trắc nghiệm và Đúng / Sai</small></span></a></div>
 <section class="card"><div class="wt"><button id="wh" aria-pressed="${tvHide}">${tvHide?'Hiện nghĩa':'Che nghĩa để tự kiểm tra'}</button><button id="wc">Sao chép cho Quizlet</button></div><p id="wm" class="mut sm" role="status"></p>
 <ul class="wl tvl ${user?'':'g'}">${S.rows.map(([w,v,n,x])=>{const d=DICT.w[w],E=x?[x]:d[5][0];return `<li data-w="${esc(w)}"><button class="wn" lang="en"><b>${esc(w)}</b><span>${d[2]?`/${esc(d[2])}/`:''}</span></button><div class="wv">${tvHide?'<button class="wp">Xem nghĩa</button>':''}<div ${tvHide?'hidden':''}><i>${posName(d[0])}</i> ${esc(v)}${n>3?`<em class="tag">Gặp ở ${n} test</em>`:''}${E?`<p lang="en">${hl(E[0],w)}</p>`:''}</div></div>${addBtn(w)}</li>`}).join('')}</ul></section>
 <div class="row">${go(i-1,'Trước')}${go(i+1,'Tiếp')}</div>`;
 $('#wh').onclick=()=>{tvHide=!tvHide;const y=scrollY;listPage(S);scrollTo(0,y)};
 $('#wc').onclick=async()=>{try{await navigator.clipboard.writeText(S.rows.map(([w,v])=>`${w}\t${v}${DICT.w[w][2]?` /${DICT.w[w][2]}/`:''}`).join('\n'));$('#wm').textContent=`Đã sao chép ${S.rows.length} từ. Vào Quizlet, tạo học phần, chọn Nhập rồi dán.`}catch{$('#wm').textContent='Trình duyệt không cho sao chép.'}};
 $('.tvl').onclick=async e=>{const li=e.target.closest('li'),w=li?.dataset.w,b=e.target.closest('button');if(!w||!b)return;
  if(b.matches('.wn'))openWord(w,b);else if(b.matches('.wp')){b.nextElementSibling.hidden=false;b.remove()}
  else if(b.matches('.ta')){b.disabled=true;try{basket.has(w)?await dropWord(w):await keepWord(w);b.outerHTML=addBtn(w);li.querySelector('.ta').focus({preventScroll:true})}catch(x){b.disabled=false;$('#wm').textContent=x.message}}}}
