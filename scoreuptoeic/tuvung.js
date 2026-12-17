// Từ vựng theo từng đề: #tv (10 test), #tv-<test>-<part>-<số danh sách>. Dữ liệu: lists.json, mỗi mục [từ, nghĩa trong đề, có trong mấy đề, câu ví dụ riêng nếu câu trong từ điển lệch nghĩa]
let LISTS=null,listP=null,tvHide=false;const tvOpen=new Set(['1']);
const loadLists=()=>listP||=fetch('lists.json?v=2').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>LISTS=d).catch(()=>{listP=null;throw Error('Không mở được danh sách từ. Bạn kiểm tra mạng rồi tải lại trang.')});
// Danh sách đang học, lấy từ đường dẫn #tv-, #flash- hoặc #test-<test>-<part>-<số>
const studyList=()=>{const m=location.hash.match(/^#(?:tv|flash|test)-(\d+)-([567])-(\d+)$/),L=m&&LISTS?.[m[1]]?.[m[2]]?.[m[3]-1];if(!L)return null;
 const id=m.slice(1,4).join('-'),name=`Test ${m[1]} - Part ${m[2]}${LISTS[m[1]][m[2]].length>1?` - Danh sách ${m[3]}`:''}`;
 return {id,t:m[1],name,rows:L,words:L.map(x=>x[0]),vi:new Map(L.map(x=>[x[0],x[1]])),ex:new Map(L.filter(x=>x[3]).map(x=>[x[0],[x[3]]])),back:`<a href="#tv-${id}">${name}</a>`}};
const allLists=()=>Object.keys(LISTS).flatMap(t=>['5','6','7'].flatMap(p=>LISTS[t][p].map((_,i)=>`${t}-${p}-${i+1}`)));
const listName=id=>{const [t,p,k]=id.split('-');return `Test ${t} - Part ${p}${LISTS[t][p].length>1?` - Danh sách ${k}`:''}`};
V.tv=async()=>{const my=run;if(!LISTS||!DICT){app.innerHTML=head('Từ vựng theo test')+'<p class="mut">Đang mở danh sách từ…</p>';await Promise.all([loadLists(),loadDict()]);if(my!=run)return}
 const S=studyList();if(S)return listPage(S);
 const n=Object.values(LISTS).flatMap(t=>Object.values(t)).flat(2).length,cnt=L=>L.reduce((s,x)=>s+x.length,0);
 app.innerHTML=`${head('Từ vựng theo test','',`${n.toLocaleString('vi-VN')} từ và cụm từ hay gặp trong 10 test Reading, chia theo Part 5, 6, 7.`)}<div class="groups one">${Object.entries(LISTS).map(([t,P])=>`<details class="card fd tvt" data-t="${t}" ${tvOpen.has(t)?'open':''}><summary><span class="ic" aria-hidden="true">${t}</span><span class="ft">Test ${t}<small>${cnt(P[5])+cnt(P[6])+cnt(P[7])} từ và cụm từ</small></span></summary><div>${['5','6','7'].map(p=>`<div class="lr"><span class="nm"><b>Part ${p}</b></span><div class="sets">${P[p].map((L,i)=>`<a href="#tv-${t}-${p}-${i+1}">${P[p].length>1?`Danh sách ${i+1}`:'Học từ'}<small>${L.length} từ</small></a>`).join('')}</div></div>`).join('')}</div></details>`).join('')}</div>`;
 app.querySelectorAll('.tvt').forEach(d=>d.ontoggle=()=>tvOpen[d.open?'add':'delete'](d.dataset.t))};
function listPage(S){tvOpen.add(S.t);const A=allLists(),i=A.indexOf(S.id),go=(j,t)=>A[j]?`<a class="btn" href="#tv-${A[j]}">${t}: ${listName(A[j])}</a>`:'';
 const addBtn=w=>!user?'':`<button class="ib ta" aria-pressed="${basket.has(w)}" aria-label="${basket.has(w)?'Bỏ':'Lưu'} ${esc(w)} ${basket.has(w)?'khỏi':'vào'} giỏ" title="${basket.has(w)?'Bỏ khỏi giỏ':'Thêm vào giỏ'}">${ic(basket.has(w)?'check':'bag')}</button>`;
 app.innerHTML=`${head(S.name,'<a href="#tv">Từ vựng theo test</a>',`${S.rows.length} từ và cụm từ. Chạm vào từ để xem đầy đủ.`)}
 <div class="st2"><a class="card" href="#flash-${S.id}"><span class="ic">${ic('cards')}</span><span><b>Flashcard</b><small>Lật thẻ để nhớ từ và nghĩa</small></span></a><a class="card" href="#test-${S.id}"><span class="ic">${ic('check')}</span><span><b>Ôn tập - Kiểm tra</b><small>Trắc nghiệm và Đúng / Sai</small></span></a></div>
 <section class="card"><div class="wt"><button id="wh" aria-pressed="${tvHide}">${tvHide?'Hiện nghĩa':'Che nghĩa để tự kiểm tra'}</button><button id="wc">Sao chép cho Quizlet</button></div><p id="wm" class="mut sm" role="status"></p>
 <ul class="wl tvl ${user?'':'g'}">${S.rows.map(([w,v,n,x])=>{const d=DICT.w[w],E=x?[x]:d[5][0];return `<li data-w="${esc(w)}"><button class="wn" lang="en"><b>${esc(w)}</b><span>${d[2]?`/${esc(d[2])}/`:''}</span></button><div class="wv">${tvHide?'<button class="wp">Xem nghĩa</button>':''}<div ${tvHide?'hidden':''}><i>${posName(d[0])}</i> ${esc(v)}${n>3?`<em class="tag">Gặp ở ${n} test</em>`:''}${E?`<p lang="en">${hl(E[0],w)}</p>`:''}</div></div>${addBtn(w)}</li>`}).join('')}</ul></section>
 <div class="row">${go(i-1,'Trước')}${go(i+1,'Tiếp')}</div>`;
 $('#wh').onclick=()=>{tvHide=!tvHide;const y=scrollY;listPage(S);scrollTo(0,y)};
 $('#wc').onclick=async()=>{try{await navigator.clipboard.writeText(S.rows.map(([w,v])=>`${w}\t${v}${DICT.w[w][2]?` /${DICT.w[w][2]}/`:''}`).join('\n'));$('#wm').textContent=`Đã sao chép ${S.rows.length} từ. Vào Quizlet, tạo học phần, chọn Nhập rồi dán.`}catch{$('#wm').textContent='Trình duyệt không cho sao chép.'}};
 $('.tvl').onclick=async e=>{const li=e.target.closest('li'),w=li?.dataset.w,b=e.target.closest('button');if(!w||!b)return;
  if(b.matches('.wn'))openWord(w,b);else if(b.matches('.wp')){b.nextElementSibling.hidden=false;b.remove()}
  else if(b.matches('.ta')){b.disabled=true;try{basket.has(w)?await dropWord(w):await keepWord(w);b.outerHTML=addBtn(w);li.querySelector('.ta').focus({preventScroll:true})}catch(x){b.disabled=false;$('#wm').textContent=x.message}}}}
