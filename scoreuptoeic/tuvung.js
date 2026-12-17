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
// Bố cục trang Từ vựng. Kiểu '0' đang dùng trên website; 1-4 là gợi ý, chỉ hiện ở bản xem thử để cô Michelle chọn
let tvLook='1';
const LOOKS=[['1','1. Hai cột'],['2','2. Toàn cảnh'],['3','3. Kệ sách'],['4','4. Đường lên trăng'],['0','Kiểu đang dùng']];
const pickLook=()=>`<div class="lkp"><b>Chọn bố cục trang</b><div class="pl" role="radiogroup" aria-label="Chọn bố cục trang">${LOOKS.map(([v,n])=>`<button role="radio" data-k="${v}" aria-checked="${v==tvLook}">${n}</button>`).join('')}</div></div>`;
const PN={5:'Điền từ vào câu',6:'Điền từ vào đoạn',7:'Đọc hiểu'},some=(L,n)=>L.slice(0,n).map(x=>esc(x[0])).join(', '),cntW=L=>L.reduce((s,x)=>s+x.length,0),inTest=T=>cntW(Object.values(T).flat());
const each=(y,t,f)=>['5','6','7'].map(p=>f(p,LISTS[y][t][p].map((L,i)=>({L,id:`${pre(y)}${t}-${p}-${i+1}`,nm:LISTS[y][t][p].length>1?`${p}.${i+1}`:p})))).join('');
const tests=y=>Object.keys(LISTS[y]),inYear=y=>tests(y).reduce((s,t)=>s+inTest(LISTS[y][t]),0),num=n=>n.toLocaleString('vi-VN');
const yearTabs=y=>pills('Chọn năm',SETS.map(x=>[x,x]),y);
// Danh sách của một test: ba cột theo part, hoặc từng dòng kèm nút học nhanh
const cols=(y,t)=>`<div class="lk1">${each(y,t,(p,X)=>`<div class="card pt${p}"><h3>Part ${p}<small>${PN[p]}</small></h3><ul>${X.map(x=>`<li><a href="#tv-${x.id}"><b>${x.nm}</b><span lang="en">${some(x.L,3)}…</span><em>${x.L.length} từ</em></a></li>`).join('')}</ul></div>`)}</div>`;
const lines=(y,t)=>`<div class="lk4">${each(y,t,(p,X)=>`<div class="pt${p}"><h3><span>Part ${p}</span>${PN[p]}</h3><ul>${X.map(x=>`<li><a class="nm" href="#tv-${x.id}"><b>${x.nm}</b><span><span lang="en">${some(x.L,5)}…</span><small>${x.L.length} từ</small></span></a><a class="btn" href="#flash-${x.id}">${ic('cards')}Flashcard</a><a class="btn" href="#test-${x.id}">${ic('check')}Kiểm tra</a></li>`).join('')}</ul></div>`)}</div>`;
// Vị trí 10 ngôi sao (phần trăm) trên máy tính và điện thoại, điểm cuối là mặt trăng
const SKY=[[5,82],[14,66],[24,78],[33,58],[43,70],[52,50],[62,62],[70,42],[79,52],[86,34],[94,17]],SKYM=[[12,90],[38,86],[64,91],[88,80],[66,70],[40,74],[14,67],[31,54],[57,58],[84,47],[82,26]];
const line=(P,c)=>`<svg class="${c}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${P.map(p=>p.join()).join(' ')}"/></svg>`;
const dust=[...Array(46).keys()].map(i=>`<circle cx="${(i*61.8)%100}%" cy="${(i*37.7+i*i*3)%100}%" r="${1+i%3*.5}" opacity="${.3+i%5*.14}"/>`).join('');
const LAY={
 0:(y,t)=>{const A=LISTS[y][t];return `${head('Từ vựng '+y,'',`${num(inYear(y))} từ và cụm từ hay gặp trong 10 test Reading, chia theo Part 5, 6, 7.`)}<div class="tvs">${yearTabs(y)}</div>
 <div class="tvh" role="radiogroup" aria-label="Chọn test">${tests(y).map(x=>`<button role="radio" data-t="${x}" aria-checked="${x==t}"><span>Test</span><b>${x}</b></button>`).join('')}</div>
 <section class="card tvp"><h2>Test ${t}</h2><p class="mut sm">${inTest(A)} từ và cụm từ</p><div class="tvc">${each(y,t,(p,X)=>`<div><h3>Part ${p}</h3><div class="sets">${X.map(x=>`<a href="#tv-${x.id}">${X.length>1?x.nm:'Học từ'}<small>${x.L.length} từ</small></a>`).join('')}</div></div>`)}</div></section>`},
 1:(y,t)=>`${head('Từ vựng '+y,'','Chọn test, rồi bấm một danh sách để học.')}<div class="ly1"><aside class="card">${yearTabs(y)}<div class="tsl" role="radiogroup" aria-label="Chọn test">${tests(y).map(x=>`<button role="radio" data-t="${x}" aria-checked="${x==t}"><b>Test ${x}</b><small>${inTest(LISTS[y][x])} từ</small></button>`).join('')}</div></aside><section><h2>Test ${t}<small>${inTest(LISTS[y][t])} từ và cụm từ</small></h2>${cols(y,t)}</section></div>`,
 2:y=>`${head('Từ vựng '+y,'',`${num(inYear(y))} từ và cụm từ. Bấm một ô để học, mỗi ô 25–30 từ.`)}<div class="tvs">${yearTabs(y)}</div><section class="card ly2"><div class="hd" aria-hidden="true"><span></span>${['5','6','7'].map(p=>`<b class="pt${p}">Part ${p}<small>${PN[p]}</small></b>`).join('')}</div>${tests(y).map(t=>`<div class="rw"><h2>Test ${t}</h2>${each(y,t,(p,X)=>`<div class="pt${p}">${X.map(x=>`<a href="#tv-${x.id}" aria-label="Test ${t} - Part ${x.nm}, ${x.L.length} từ">${x.nm}</a>`).join('')}</div>`)}</div>`).join('')}</section>`,
 3:(y,t)=>`${head('Từ vựng','','Chọn một cuốn, mở test muốn học.')}<div class="bks3" role="radiogroup" aria-label="Chọn năm">${SETS.map((x,i)=>`<button class="b${i}" role="radio" data-p="${x}" aria-checked="${x==y}"><b>${x}</b><span>${num(inYear(x))} từ<br>10 test Reading</span></button>`).join('')}</div><div class="acs">${tests(y).map(x=>`<details class="card" name="tst" data-d="${x}" ${x==t?'open':''}><summary><b>Test ${x}</b><span class="mut sm">${inTest(LISTS[y][x])} từ</span><span class="mini" aria-hidden="true">${each(y,x,(p,X)=>X.map(()=>`<i class="pt${p}"></i>`).join(''))}</span></summary>${lines(y,x)}</details>`).join('')}</div>`,
 4:(y,t)=>`<section class="sky"><svg class="ds" aria-hidden="true" fill="#fff">${dust}</svg>${line(SKY,'ln d')}${line(SKYM,'ln m')}<svg class="mo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fbe3a0"/><g fill="#eac873"><circle cx="35" cy="38" r="9"/><circle cx="62" cy="60" r="12"/><circle cx="62" cy="28" r="5"/><circle cx="34" cy="68" r="6"/></g></svg><div class="tp0"><h1>Từ vựng ${y}</h1>${yearTabs(y)}</div><div role="radiogroup" aria-label="Chọn test">${tests(y).map((x,i)=>`<button role="radio" data-t="${x}" aria-checked="${x==t}" aria-label="Test ${x}" style="--x:${SKY[i][0]}%;--y:${SKY[i][1]}%;--mx:${SKYM[i][0]}%;--my:${SKYM[i][1]}%"><b>${x}</b></button>`).join('')}</div></section><section><h2 class="sk2">Test ${t}<small>${inTest(LISTS[y][t])} từ và cụm từ</small></h2>${cols(y,t)}</section>`};
// Trang chọn đề
function tvIndex(){const y=tvSet,t=tvTest[y];
 app.innerHTML=(DEMO?pickLook():'')+LAY[DEMO?tvLook:'0'](y,t);
 const pick=(sel,f)=>app.querySelectorAll(sel).forEach(b=>b.onclick=()=>{f(b);const k=scrollY;tvIndex();scrollTo(0,k);$(sel+'[aria-checked=true]').focus({preventScroll:true})});
 pick('[data-p]',b=>{tvSet=b.dataset.p;history.replaceState(null,'','#tv-'+tvSet)});pick('[data-t]',b=>tvTest[tvSet]=b.dataset.t);if(DEMO)pick('[data-k]',b=>tvLook=b.dataset.k);
 app.querySelectorAll('details[data-d]').forEach(d=>d.ontoggle=()=>{if(d.open)tvTest[tvSet]=d.dataset.d})}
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
