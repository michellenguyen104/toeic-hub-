// Từ vựng theo từng đề: #tv, #tv-<test>-<part>-<số danh sách> (bộ 2026), #tv-2024-<test>-<part>-<số danh sách>. Dữ liệu: lists.json, mỗi mục [từ, nghĩa trong đề, có trong mấy đề, câu ví dụ riêng nếu câu trong từ điển lệch nghĩa]
let LISTS=null,listP=null,tvHide=false;
const getJ=u=>fetch(u).then(r=>{if(!r.ok)throw Error();return r.json()});
const loadLists=()=>listP||=Promise.all([getJ('lists.json?v=8'),getJ('capdo.json?v=2')]).then(([d,c])=>{d.lv=c;return LISTS=d}).catch(()=>{listP=null;throw Error('Không mở được danh sách từ. Bạn kiểm tra mạng rồi tải lại trang.')});
// Các bộ đề theo năm. Đường dẫn của bộ 2026 không ghi năm, các bộ khác có năm, ví dụ "2024-", ở trước số test
const SETS=['2026','2024','2023','lv'];
// Bộ theo cấp độ (lv): 4 cấp, mỗi cấp nhiều danh sách 25–30 từ, đường dẫn #tv-lv-<cấp>-<số>. Dữ liệu ở capdo.json: lists[cấp] = các danh sách [từ, nghĩa], days[cấp] = [Day đầu, Day cuối] của từng danh sách, theme[Day] = chủ đề
const LVO=['c','t','8','9'],LVN={c:'Cơ bản',t:'Trọng tâm',8:'Mục tiêu 800',9:'Mục tiêu 900'},LVD={c:'Từ quen thuộc, nền tảng để học tiếp',t:'Từ hay ra nhất, học kèm từ cùng họ và cụm từ',8:'Từ cần cho mức 800 điểm',9:'Từ khó hơn, dành cho mức 900 điểm'},LVC={c:'pt5',t:'pt6',8:'pt7',9:'pt8'};
const setName=y=>y=='lv'?'Theo cấp độ':y,setTitle=y=>y=='lv'?'Từ vựng theo cấp độ':'Từ vựng '+y;
const cutId=id=>{const v=id.match(/^lv-([ct89])-(\d+)$/);if(v)return {y:'lv',t:'',p:v[1],k:+v[2]};const m=id.match(/^(?:(20\d\d)-)?(\d+)-([567])-(\d+)$/);return m&&{y:m[1]||SETS[0],t:m[2],p:m[3],k:+m[4]}};
const rowsOf=c=>c.y=='lv'?LISTS?.lv?.lists?.[c.p]?.[c.k-1]:LISTS?.[c.y]?.[c.t]?.[c.p]?.[c.k-1];
const listName=(id,y)=>{const c=cutId(id);if(c.y=='lv')return `${y?'Cấp độ - ':''}${LVN[c.p]} - Danh sách ${c.k}`;return `${y?`${c.y} - `:''}Test ${c.t} - Part ${c.p}${LISTS[c.y][c.t][c.p].length>1?'.'+c.k:''}`};
// Danh sách đang học, lấy từ đường dẫn #tv-, #flash- hoặc #test-
const studyList=()=>{const id=location.hash.replace(/^#(tv|flash|test)-/,''),c=cutId(id),L=c&&rowsOf(c);if(!L)return null;
 return {id,...c,name:listName(id),rows:L,words:L.map(x=>x[0]),vi:new Map(L.map(x=>[x[0],x[1]])),ex:new Map(L.filter(x=>x[3]).map(x=>[x[0],[x[3]]])),back:`<a href="#tv-${id}">${listName(id,1)}</a>`}};
const pre=y=>y==SETS[0]?'':y+'-';
const allLists=y=>y=='lv'?LVO.flatMap(p=>LISTS.lv.lists[p].map((_,i)=>`lv-${p}-${i+1}`)):Object.keys(LISTS[y]).flatMap(t=>['5','6','7'].flatMap(p=>LISTS[y][t][p].map((_,i)=>`${pre(y)}${t}-${p}-${i+1}`)));
let tvSet=SETS[0],lichFrom=''; // lichFrom: danh sách vừa mở từ trang Lịch ôn từ, để có đường quay lại
// Kí hiệu từ loại viết tắt tiếng Anh; phr = phrase (cụm từ)
const AB2={n:'n',v:'v',a:'adj',r:'adv',p:'prep',pr:'pron',c:'conj',d:'det',np:'n phr',vp:'v phr',ap:'adj phr',rp:'adv phr',pp:'prep phr',ph:'phr'},ABO=Object.keys(AB2),abOf=p=>p.split(',').map(x=>AB2[x]).join(', ');
V.tv=async()=>{const my=run;if(!LISTS||!DICT){app.innerHTML=head('Từ vựng')+'<p class="mut">Đang mở danh sách từ…</p>';await Promise.all([loadLists(),loadDict()]);if(my!=run)return}
 const S=studyList();if(S)return listPage(S);
 const y0=location.hash.slice(4);if(SETS.includes(y0))tvSet=y0;tvIndex()};
// Trang chọn đề (bố cục Toàn cảnh, cô Michelle chọn 17/12/2026): 10 test là 10 hàng, Part 5, 6, 7 là ba cột màu, mỗi ô là một danh sách
const PN={5:'Điền từ vào câu',6:'Điền từ vào đoạn',7:'Đọc hiểu'},PS=['5','6','7'],sum=L=>L.reduce((s,x)=>s+x.length,0);
function tvIndex(){if(tvSet=='lv')return tvLevels();const y=tvSet,A=LISTS[y],T=Object.keys(A),nW=t=>sum(Object.values(A[t]).flat());
 app.innerHTML=`${head('Từ vựng '+y,'',`${T.reduce((s,t)=>s+nW(t),0).toLocaleString('vi-VN')} từ và cụm từ. Bấm một ô để học, mỗi ô 25–30 từ.`)}<div class="tvs">${pills('Chọn bộ',SETS.map(x=>[x,setName(x)]),y)}</div>
 <section class="card ly2"><div class="hd" aria-hidden="true"><span></span>${PS.map(p=>`<b class="pt${p}">Part ${p}<small>${PN[p]}</small></b>`).join('')}</div>${T.map(t=>`<div class="rw"><h2>Test ${t}<small>${nW(t)} từ</small></h2>${PS.map(p=>`<div class="pt${p}">${A[t][p].map((L,i)=>{const n=A[t][p].length>1?`${p}.${i+1}`:p;return `<a href="#tv-${pre(y)}${t}-${p}-${i+1}" aria-label="Test ${t} - Part ${n}, ${L.length} từ">${n}</a>`}).join('')}</div>`).join('')}</div>`).join('')}</section>`;
 tvPills()}
const tvPills=()=>app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{tvSet=b.dataset.p;history.replaceState(null,'','#tv-'+tvSet);const k=scrollY;tvIndex();scrollTo(0,k);$('[data-p][aria-checked=true]').focus({preventScroll:true})});
// Bộ theo cấp độ: mỗi cấp một khung màu, mỗi ô là một danh sách, ghi Day và chủ đề của từ trong danh sách
function tvLevels(){const C=LISTS.lv,n=p=>sum(C.lists[p]),all=LVO.reduce((s,p)=>s+n(p),0),dd=([a,b])=>a==b?`Day ${a}`:`Day ${a}–${b}`;
 app.innerHTML=`${head(setTitle('lv'),'',`${all.toLocaleString('vi-VN')} từ và cụm từ, chia 4 cấp từ dễ đến khó, xếp theo chủ đề. Mỗi danh sách 25–30 từ.`)}<div class="tvs">${pills('Chọn bộ',SETS.map(x=>[x,setName(x)]),'lv')}</div>
 ${LVO.map(p=>`<section class="card cdl ${LVC[p]}"><div class="lvh"><h2>${LVN[p]}<small>${n(p).toLocaleString('vi-VN')} từ, ${C.lists[p].length} danh sách</small></h2><p>${LVD[p]}</p></div><div class="lvg">${C.lists[p].map((L,i)=>{const d=C.days[p][i];return `<a href="#tv-lv-${p}-${i+1}" aria-label="${LVN[p]} - Danh sách ${i+1}, ${dd(d)}, ${L.length} từ"><b>${i+1}</b><span>${dd(d)}<small>${C.theme[d[0]]}${C.theme[d[1]]!=C.theme[d[0]]?', '+C.theme[d[1]]:''}</small></span></a>`}).join('')}</div></section>`).join('')}`;
 tvPills()}
// Một hàng trong danh sách từ: từ, từ loại, nghĩa, ví dụ và nút (nếu có)
const wordRow=(addBtn=()=>'')=>([w,v,n,x,xv])=>{const d=DICT.w[w],E=x?[x,xv]:d[5][0];return `<li data-w="${esc(w)}"><button class="wn" lang="en"><b>${esc(w)}</b><span>${d[2]?`/${esc(d[2])}/`:''}</span></button><abbr class="ab" title="${posName(d[0])}">${abOf(d[0])}</abbr><div class="wv">${tvHide?'<button class="wp">Xem nghĩa</button>':''}<span class="m">${esc(v)}</span>${n>3?`<em class="tag">Gặp ở ${n} test</em>`:''}</div>${E?`<div class="wx"><p lang="en">${hl(E[0],w)}</p>${E[1]?`<p class="m">${esc(E[1])}</p>`:''}</div>`:'<div class="wx"></div>'}${addBtn(w)}</li>`};
function listPage(S){tvSet=S.y;const A=allLists(S.y),i=A.indexOf(S.id),go=(j,t)=>A[j]?`<a class="btn" href="#tv-${A[j]}">${t}: ${listName(A[j])}</a>`:'';
 const addBtn=w=>!user?'':`<button class="ib ta" aria-pressed="${basket.has(w)}" aria-label="${basket.has(w)?'Bỏ':'Lưu'} ${esc(w)} ${basket.has(w)?'khỏi':'vào'} giỏ" title="${basket.has(w)?'Bỏ khỏi giỏ':'Thêm vào giỏ'}">${ic(basket.has(w)?'check':'bag')}</button>`;
 app.innerHTML=`${head(S.name,lichFrom==S.id?`<a href="#lich-${S.y}">Về lịch ôn từ</a>`:`<a href="#tv-${S.y}">${setTitle(S.y)}</a>`,`${S.rows.length} từ và cụm từ. Chạm vào từ để xem đầy đủ.`)}
 <div class="st2"><a class="card" href="#flash-${S.id}"><span class="ic">${ic('cards')}</span><span><b>Flashcard</b><small>Lật thẻ để nhớ từ và nghĩa</small></span></a><a class="card" href="#test-${S.id}"><span class="ic">${ic('check')}</span><span><b>Ôn tập - Kiểm tra</b><small>Trắc nghiệm và Đúng / Sai</small></span></a></div>
 <section class="card"><div class="wt"><button id="wh" aria-pressed="${tvHide}">${tvHide?'Hiện nghĩa':'Che nghĩa để tự kiểm tra'}</button><button id="wc">Sao chép cho Quizlet</button></div><p id="wm" class="mut sm" role="status"></p>
 <div class="tvr ${user?'':'g'}" aria-hidden="true"><span>Từ vựng</span><span>Loại</span><span>Nghĩa</span><span>Ví dụ</span></div>
 <ul class="wl tvl ${user?'':'g'} ${tvHide?'hid':''}">${S.rows.map(wordRow(addBtn)).join('')}</ul><p class="mut sm abk">${[...new Set(S.rows.flatMap(r=>DICT.w[r[0]][0].split(',')))].sort((a,b)=>ABO.indexOf(a)-ABO.indexOf(b)).map(p=>`<b>${AB2[p]}</b> ${POS[p]}`).join(', ')}.</p></section>
 <div class="row">${go(i-1,'Trước')}${go(i+1,'Tiếp')}</div>`;
 $('#wh').onclick=()=>{tvHide=!tvHide;const y=scrollY;listPage(S);scrollTo(0,y)};
 $('#wc').onclick=async()=>{try{await navigator.clipboard.writeText(S.rows.map(([w,v])=>`${w}\t${v}${DICT.w[w][2]?` /${DICT.w[w][2]}/`:''}`).join('\n'));$('#wm').textContent=`Đã sao chép ${S.rows.length} từ. Vào Quizlet, tạo học phần, chọn Nhập rồi dán.`}catch{$('#wm').textContent='Trình duyệt không cho sao chép.'}};
 $('.tvl').onclick=async e=>{const li=e.target.closest('li'),w=li?.dataset.w,b=e.target.closest('button');if(!w||!b)return;
  if(b.matches('.wn'))openWord(w,b);else if(b.matches('.wp')){li.classList.add('show');b.remove()}
  else if(b.matches('.ta')){b.disabled=true;try{basket.has(w)?await dropWord(w):await keepWord(w);b.outerHTML=addBtn(w);li.querySelector('.ta').focus({preventScroll:true})}catch(x){b.disabled=false;$('#wm').textContent=x.message}}}}
