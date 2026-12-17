// Từ vựng theo từng đề: #tv, #tv-<test>-<part>-<số danh sách> (bộ 2026), #tv-2024-<test>-<part>-<số danh sách>. Dữ liệu: lists.json, mỗi mục [từ, nghĩa trong đề, có trong mấy đề, câu ví dụ riêng nếu câu trong từ điển lệch nghĩa]
let LISTS=null,listP=null,tvHide=false;const tvTest={2026:'1',2024:'1',2023:'1'};
const loadLists=()=>listP||=fetch('lists.json?v=8').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>LISTS=d).catch(()=>{listP=null;throw Error('Không mở được danh sách từ. Bạn kiểm tra mạng rồi tải lại trang.')});
// Các bộ đề theo năm. Đường dẫn của bộ 2026 không ghi năm, các bộ khác có năm, ví dụ "2024-", ở trước số test
const SETS=['2026','2024','2023'];
const cutId=id=>{const m=id.match(/^(?:(20\d\d)-)?(\d+)-([567])-(\d+)$/);return m&&{y:m[1]||SETS[0],t:m[2],p:m[3],k:+m[4]}};
const listName=(id,y)=>{const c=cutId(id);return `${y?`${c.y} - `:''}Test ${c.t} - Part ${c.p}${LISTS[c.y][c.t][c.p].length>1?'.'+c.k:''}`};
// Danh sách đang học, lấy từ đường dẫn #tv-, #flash- hoặc #test-
const studyList=()=>{const id=location.hash.replace(/^#(tv|flash|test)-/,''),c=cutId(id),L=c&&LISTS?.[c.y]?.[c.t]?.[c.p]?.[c.k-1];if(!L)return null;
 return {id,...c,name:listName(id),rows:L,words:L.map(x=>x[0]),vi:new Map(L.map(x=>[x[0],x[1]])),ex:new Map(L.filter(x=>x[3]).map(x=>[x[0],[x[3]]])),back:`<a href="#tv-${id}">${listName(id,1)}</a>`}};
const pre=y=>y==SETS[0]?'':y+'-';
const allLists=y=>Object.keys(LISTS[y]).flatMap(t=>['5','6','7'].flatMap(p=>LISTS[y][t][p].map((_,i)=>`${pre(y)}${t}-${p}-${i+1}`)));
let tvSet=SETS[0],lichFrom=''; // lichFrom: danh sách vừa mở từ trang Lịch ôn từ, để có đường quay lại
// Kí hiệu từ loại viết tắt tiếng Anh; phr = phrase (cụm từ)
const AB2={n:'n',v:'v',a:'adj',r:'adv',p:'prep',pr:'pron',c:'conj',d:'det',np:'n phr',vp:'v phr',ap:'adj phr',rp:'adv phr',pp:'prep phr',ph:'phr'},ABO=Object.keys(AB2),abOf=p=>p.split(',').map(x=>AB2[x]).join(', ');
V.tv=async()=>{const my=run;if(!LISTS||!DICT){app.innerHTML=head('Từ vựng')+'<p class="mut">Đang mở danh sách từ…</p>';await Promise.all([loadLists(),loadDict()]);if(my!=run)return}
 const S=studyList();if(S)return listPage(S);
 const y0=location.hash.slice(4);if(SETS.includes(y0))tvSet=y0;tvIndex()};
// Các kiểu trình bày danh sách của một test. Kiểu '0' đang dùng trên website; 1-4 là các gợi ý, chỉ hiện ở bản xem thử để cô Michelle chọn
let tvLook='1';
const LOOKS=[['1','1. Ba cột'],['2','2. Thẻ có từ mẫu'],['3','3. Lộ trình'],['4','4. Bảng học nhanh'],['0','Kiểu đang dùng']];
const pickLook=()=>`<div class="lkp"><b>Chọn kiểu trình bày</b><div class="pl" role="radiogroup" aria-label="Chọn kiểu trình bày">${LOOKS.map(([v,n])=>`<button role="radio" data-k="${v}" aria-checked="${v==tvLook}">${n}</button>`).join('')}</div></div>`;
const PN={5:'Điền từ vào câu',6:'Điền từ vào đoạn',7:'Đọc hiểu'},some=(L,n)=>L.slice(0,n).map(x=>esc(x[0])).join(', ');
const each=(T,t,y,f)=>['5','6','7'].map(p=>f(p,T[p].map((L,i)=>({L,id:`${pre(y)}${t}-${p}-${i+1}`,nm:T[p].length>1?`${p}.${i+1}`:p})))).join('');
const LOOK={
 0:(T,t,y,n)=>`<section class="card tvp"><h2>Test ${t}</h2><p class="mut sm">${n} từ và cụm từ</p><div class="tvc">${each(T,t,y,(p,X)=>`<div><h3>Part ${p}</h3><div class="sets">${X.map(x=>`<a href="#tv-${x.id}">${X.length>1?x.nm:'Học từ'}<small>${x.L.length} từ</small></a>`).join('')}</div></div>`)}</div></section>`,
 1:(T,t,y,n)=>`<section class="lk1" aria-label="Test ${t}">${each(T,t,y,(p,X)=>`<div class="card pt${p}"><h2>Part ${p}<small>${PN[p]}</small></h2><ul>${X.map(x=>`<li><a href="#tv-${x.id}"><b>${x.nm}</b><span lang="en">${some(x.L,3)}…</span><em>${x.L.length} từ</em></a></li>`).join('')}</ul></div>`)}</section>`,
 2:(T,t,y,n)=>`<section class="lk2" aria-label="Test ${t}">${each(T,t,y,(p,X)=>X.map(x=>`<a class="card pt${p}" href="#tv-${x.id}"><span class="pt">Part ${p}</span><b>${x.nm}</b><ul lang="en">${x.L.slice(0,4).map(w=>`<li>${esc(w[0])}</li>`).join('')}</ul><em>${x.L.length} từ</em></a>`).join(''))}</section>`,
 3:(T,t,y,n)=>{let k=0;return `<section class="card lk3"><h2>Test ${t}</h2><p class="mut sm">${n} từ và cụm từ. Học lần lượt từ trái sang phải, từ trên xuống.</p>${each(T,t,y,(p,X)=>`<div class="pt${p}"><h3>Part ${p}<small>${PN[p]}</small></h3><ol>${X.map(x=>`<li><a href="#tv-${x.id}"><i>${++k}</i><b>${x.nm}</b><small>${x.L.length} từ</small></a></li>`).join('')}</ol></div>`)}</section>`},
 4:(T,t,y,n)=>`<section class="card lk4"><h2>Test ${t}</h2><p class="mut sm">${n} từ và cụm từ</p>${each(T,t,y,(p,X)=>`<div class="pt${p}"><h3><span>Part ${p}</span>${PN[p]}</h3><ul>${X.map(x=>`<li><a class="nm" href="#tv-${x.id}"><b>${x.nm}</b><span><span lang="en">${some(x.L,5)}…</span><small>${x.L.length} từ</small></span></a><a class="btn" href="#flash-${x.id}">${ic('cards')}Flashcard</a><a class="btn" href="#test-${x.id}">${ic('check')}Kiểm tra</a></li>`).join('')}</ul></div>`)}</section>`};
// Trang chọn đề: hàng năm, hàng 10 test, rồi ba phần của test đang chọn xếp hàng dọc
function tvIndex(){const y=tvSet,t=tvTest[y],A=LISTS[y],cnt=L=>L.reduce((s,x)=>s+x.length,0),all=t=>cnt(Object.values(A[t]).flat()),n=Object.keys(A).reduce((s,t)=>s+all(t),0);
 app.innerHTML=`${head('Từ vựng '+y,'',`${n.toLocaleString('vi-VN')} từ và cụm từ hay gặp trong 10 test Reading, chia theo Part 5, 6, 7.`)}<div class="tvs">${pills('Chọn năm',SETS.map(x=>[x,x]),y)}</div>
 <div class="tvh" role="radiogroup" aria-label="Chọn test">${Object.keys(A).map(x=>`<button role="radio" data-t="${x}" aria-checked="${x==t}"><span>Test</span><b>${x}</b></button>`).join('')}</div>
 ${DEMO?pickLook():''}${LOOK[DEMO?tvLook:'0'](A[t],t,y,all(t))}`;
 const pick=(sel,f)=>app.querySelectorAll(sel).forEach(b=>b.onclick=()=>{f(b);const k=scrollY;tvIndex();scrollTo(0,k);$(sel+'[aria-checked=true]').focus({preventScroll:true})});
 pick('[data-p]',b=>{tvSet=b.dataset.p;history.replaceState(null,'','#tv-'+tvSet)});pick('[data-t]',b=>tvTest[tvSet]=b.dataset.t);if(DEMO)pick('[data-k]',b=>tvLook=b.dataset.k)}
// Một hàng trong danh sách từ: từ, từ loại, nghĩa, ví dụ và nút (nếu có)
const wordRow=(addBtn=()=>'')=>([w,v,n,x,xv])=>{const d=DICT.w[w],E=x?[x,xv]:d[5][0];return `<li data-w="${esc(w)}"><button class="wn" lang="en"><b>${esc(w)}</b><span>${d[2]?`/${esc(d[2])}/`:''}</span></button><abbr class="ab" title="${posName(d[0])}">${abOf(d[0])}</abbr><div class="wv">${tvHide?'<button class="wp">Xem nghĩa</button>':''}<span class="m">${esc(v)}</span>${n>3?`<em class="tag">Gặp ở ${n} test</em>`:''}</div>${E?`<div class="wx"><p lang="en">${hl(E[0],w)}</p>${E[1]?`<p class="m">${esc(E[1])}</p>`:''}</div>`:'<div class="wx"></div>'}${addBtn(w)}</li>`};
function listPage(S){tvTest[S.y]=S.t;tvSet=S.y;const A=allLists(S.y),i=A.indexOf(S.id),go=(j,t)=>A[j]?`<a class="btn" href="#tv-${A[j]}">${t}: ${listName(A[j])}</a>`:'';
 const addBtn=w=>!user?'':`<button class="ib ta" aria-pressed="${basket.has(w)}" aria-label="${basket.has(w)?'Bỏ':'Lưu'} ${esc(w)} ${basket.has(w)?'khỏi':'vào'} giỏ" title="${basket.has(w)?'Bỏ khỏi giỏ':'Thêm vào giỏ'}">${ic(basket.has(w)?'check':'bag')}</button>`;
 app.innerHTML=`${head(S.name,lichFrom==S.id?`<a href="#lich-${S.y}">Về lịch ôn từ</a>`:`<a href="#tv-${S.y}">Từ vựng ${S.y}</a>`,`${S.rows.length} từ và cụm từ. Chạm vào từ để xem đầy đủ.`)}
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
