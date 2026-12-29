// Chấm nghe chép: so câu học viên gõ với câu gốc. Không tính viết hoa, dấu câu, gạch nối.
// Chấp nhận dạng rút gọn và dạng đủ (she's = she is, can't = cannot), số viết bằng chữ hay chữ số (thirty-five dollars = $35), Mỹ và Anh (color = colour).
// Dùng: ChepSo.cham(câu gốc, câu gõ) -> {O:[{t:'ok'|'sai'|'thieu'|'thua', a:'chữ gốc', b:'chữ đã gõ'}], d: số từ đúng, n: tổng số từ, thua: số từ thừa, pct, het}
const ChepSo=(()=>{
 const V={colour:'color',colours:'colors',coloured:'colored',centre:'center',centres:'centers',theatre:'theater',favour:'favor',favourite:'favorite',neighbour:'neighbor',neighbours:'neighbors',labour:'labor',harbour:'harbor',grey:'gray',programme:'program',programmes:'programs',travelling:'traveling',travelled:'traveled',cancelled:'canceled',jewellery:'jewelry',metre:'meter',metres:'meters',litre:'liter',tyre:'tire',tyres:'tires',cheque:'check',catalogue:'catalog',organise:'organize',apologise:'apologize',apologising:'apologizing',realise:'realize',recognise:'recognize',
  mister:'mr',miss:'ms',mizz:'ms',doctor:'dr',okay:'ok',hm:'hmm',hmmm:'hmm',mm:'hmm',mmm:'hmm',um:'hmm',ohh:'oh','&':'and',cannot:'can not',alright:'all right',gonna:'going to',wanna:'want to'};
 const G={"can't":'can not',"won't":'will not',"shan't":'shall not',"let's":'let us',"i'm":'i am',"ma'am":'madam'};
 const O1='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),T1={twenty:20,thirty:30,forty:40,fourty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
 const TH={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,eighteenth:18,nineteenth:19,twentieth:20,thirtieth:30};
 const val=w=>/^\d+$/.test(w)?w:O1.includes(w)?String(O1.indexOf(w)):w in T1?String(T1[w]):null;
 // Một chữ hiển thị -> các mẩu chuẩn. cum: chữ có nháy hoặc gạch nối, viết liền cũng nhận (dont, fulltime)
 const chuan=s=>{const out=[];s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[’‘`´]/g,"'").replace(/[–—]/g,' - ').replace(/\bweb[ -]site/gi,'website').replace(/\bper cent\b/gi,'percent').replace(/\bany more\b/gi,'anymore').replace(/([$£€])\s+(?=\d)/g,'$1').replace(/(\d)\s+%/g,'$1%').replace(/\be[ -]+mail/gi,'email');
  for(const w of s.trim().split(/\s+/)){let k=w.toLowerCase().replace(/\be-mail/g,'email');const het=/[.,?!;:]["')”]*$/.test(w);
   k=k.replace(/^[^a-z0-9$£€&']+|[^a-z0-9%']+$/g,'').replace(/^'+|'+$/g,'');if(!k)continue;
   const T=[],put=x=>T.push(x);let m;
   for(let p of k.split(/[-/]+/)){if(!p)continue;let tien='',pt=0;
    if((m=p.match(/^[$£€](.+)$/))){p=m[1];tien=1}if(/%$/.test(p)){p=p.slice(0,-1);pt=1}
    if((m=p.match(/^(\d+)(st|nd|rd|th)$/)))put('#'+m[1]+'th');
    else if(/^\d[\d.,:h]*$/.test(p)){let q=p.replace(/[.,:h]+$/,'');if(/^\d{1,2}[:.h]\d\d$/.test(q))q=q.replace(/[:.h]/,'').replace(/^(\d{1,2})00$/,'$1');q.replace(/[.,:h]/g,'')&&put(q.replace(/[.,:h]/g,''))}
    else if((m=p.match(/^(\d+)([a-z]+)$/))){put(m[1]);put(m[2])}
    else{p=p.replace(/\./g,'');if(p in G)G[p].split(' ').forEach(put);else if(p in V)V[p].split(' ').forEach(put);
     else if((m=p.match(/^(\w+)n't$/))){put(m[1]);put('not')}
     else if((m=p.match(/^(\w+)'(re|ve|ll|s|d)$/))){(m[1] in V?V[m[1]].split(' '):[m[1]]).forEach(put);put({re:'are',ve:'have',ll:'will',s:"'s",d:"'d"}[m[2]])}
     else put(p.replace(/'/g,''))}
    if(tien)put('dollars');if(pt)put('percent')}
   if(T.length)out.push({w,T,het,lien:k.replace(/[^a-z0-9]/g,'')})}
  return out};
 // Gộp các chữ chỉ số đứng liền nhau thành một mẩu '#số': thirty five, 35, six eighteen, five five five oh one...
 const gop=(W,goc)=>{const M=[];W.forEach((x,i)=>x.T.forEach((k,j)=>M.push({k,i,cuoi:j==x.T.length-1,het:x.het&&j==x.T.length-1})));
  const R=[],so=j=>M[j]&&(val(M[j].k)!=null||/^#?\d/.test(M[j].k));
  for(let j=0;j<M.length;){const a=M[j].k,mo=(a=='a')&&/^(hundred|thousand)$/.test(M[j+1]?.k||'');
   if(!(val(a)!=null||mo||a in TH&&a!='second'||/^#\d/.test(a))){
    if(a=='second'){R.push({k:'#2th',tu:[M[j].i]});j++;continue}
    R.push({k:a,tu:[M[j].i]});j++;continue}
   let kq='',cur=null,ex=null,e=j,th=false; // cur: số đang cộng dồn, kq: phần đã chốt
   const chot=()=>{if(cur!=null){kq+=ex!=null?String(ex):String(cur)}cur=null;ex=null};
   for(;e<M.length;e++){const k=M[e].k,v=val(k);let ok=true;
    if(k=='a'&&e==j&&mo){cur=1}
    else if(k=='hundred'&&cur!=null){const t=Math.floor(cur/1000)*1000;cur=t+(cur-t||1)*100;ex=null}
    else if(k=='thousand'&&cur!=null){cur=(cur||1)*1000;ex=null}
    else if(k=='and'&&cur!=null&&cur>=100&&/00$/.test(String(cur))&&so(e+1)&&!M[e-1].het&&ex==null){}
    else if(k in TH&&(e==j||cur!=null&&cur%10==0)){cur=(cur||0)+TH[k];th=true}
    else if(/^#\d+th$/.test(k)&&e==j){cur=+k.slice(1,-2);th=true}
    else if((k=='oh'||k=='o')&&e>j&&so(e+1)){chot();kq+='0'}
    else if(v!=null){const n=+v,l=v.length;
     if(/^\d/.test(k)){if(cur!=null)chot();cur=n;ex=v}                                     // chữ số: nối vào phần trước
     else if(cur!=null&&ex==null&&(cur%100==0&&cur>=100||cur%10==0&&cur%100>=20&&n<10&&n>0))cur+=n    // two hundred (and) five, thirty five
     else{if(cur!=null)chot();cur=n}}
    else ok=false;
    if(!ok)break;if(th||M[e].het&&goc){e++;break}}
   if(cur==null&&!kq){R.push({k:a,tu:[M[j].i]});j++;continue}
   chot();const tu=[...new Set(M.slice(j,e).map(x=>x.i))];R.push({k:'#'+kq+(th?'th':''),tu});j=Math.max(e,j+1)}
  return R};

 const giong=(a,b)=>a==b||a=="'s"&&(b=='is'||b=='has')||b=="'s"&&(a=='is'||a=='has')||a=="'d"&&(b=='would'||b=='had')||b=="'d"&&(a=='would'||a=='had')||a=='dollar'&&b=='dollars'||a=='dollars'&&b=='dollar'&&0;
 // Nhóm viết liền: các mẩu [i, j) của cùng một chữ có nháy hoặc gạch nối
 const nhom=(W,R)=>{const N=[];W.forEach((x,i)=>{const L=R.map((r,j)=>r.tu.includes(i)?j:-1).filter(j=>j>=0);if(L.length&&L.every(j=>R[j].tu.length==1))N.push({a:L[0],b:L[L.length-1]+1,c:x.lien})});return N};
 const cham=(goc,go)=>{const A=chuan(goc),B=chuan(go),X=gop(A,1),Y=gop(B,0),n=X.length,m=Y.length,NA=nhom(A,X),NB=nhom(B,Y);
  const D=Array.from({length:n+1},()=>new Array(m+1).fill(1e9)),P=Array.from({length:n+1},()=>new Array(m+1).fill(null));D[0][0]=0;
  const di=(i,j,c,p)=>{if(c<D[i][j]-1e-9){D[i][j]=c;P[i][j]=p}};
  // Chữ gõ gần giống thì ghép cặp với đúng chữ gốc đó, để phần sửa dễ đọc
  const xa=(a,b)=>{a=a.replace(/^[#']/,'');b=b.replace(/^[#']/,'');const L=Math.max(a.length,b.length)||1,v=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let t=v[0];v[0]=i;for(let j=1;j<=b.length;j++){const u=v[j];v[j]=Math.min(v[j]+1,v[j-1]+1,t+(a[i-1]!=b[j-1]));t=u}}return v[b.length]/L};
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const c=D[i][j];if(c>=1e9)continue;
   if(i<n)di(i+1,j,c+1,[i,j,'thieu']);if(j<m)di(i,j+1,c+1,[i,j,'thua']);
   if(i<n&&j<m)giong(X[i].k,Y[j].k)?di(i+1,j+1,c,[i,j,'ok']):di(i+1,j+1,c+1.02+.9*xa(X[i].k,Y[j].k),[i,j,'sai']);
   for(const g of NA)if(g.a==i)for(const h of NB)if(h.a==j&&g.c==h.c)di(g.b,h.b,c,[i,j,'ok'])}
  const S=[];for(let i=n,j=m;i||j;){const [a,b,t]=P[i][j];S.push([t,a,i,b,j]);i=a;j=b}S.reverse();
  // Gom về từng chữ hiển thị
  const tt=A.map(()=>'ok'),thay=A.map(()=>[]),them=[];let truoc=-1;const chuB=(b,j)=>[...new Set(Y.slice(b,j).flatMap(y=>y.tu))];const dungB=new Set;
  for(const [t,a,i,b,j] of S)if(t=='ok')chuB(b,j).forEach(x=>dungB.add(x));
  for(const [t,a,i,b,j] of S){const w=[...new Set(X.slice(a,i).flatMap(x=>x.tu))];
   if(t=='thieu')w.forEach(x=>{if(tt[x]!='sai')tt[x]='thieu'});
   else if(t=='sai'){w.forEach(x=>tt[x]='sai');thay[w[0]].push(...chuB(b,j))}
   else if(t=='thua')them.push([truoc,chuB(b,j)]);
   if(w.length)truoc=w[w.length-1]}
  // Chữ đúng một nửa (she thay cho she's): coi là gõ sai chữ đó
  A.forEach((x,i)=>{if(tt[i]=='ok')return;const L=X.map((r,j)=>r.tu.includes(i)?j:-1).filter(j=>j>=0);
   if(L.length>1)for(const [t,a,e,b,j] of S)if(t=='ok'&&a>=L[0]&&e<=L[L.length-1]+1){tt[i]='sai';thay[i].push(...chuB(b,j))}});
  const O=[],raB=new Set,chu=L=>{const N=[...new Set(L)].filter(x=>!raB.has(x)).sort((p,q)=>p-q);N.forEach(x=>raB.add(x));return N.map(x=>B[x].w).join(' ')};let thua=0;
  const nho=at=>them.filter(t=>t[0]==at).forEach(([,L])=>{const N=L.filter(x=>!raB.has(x)&&!dungB.has(x));if(N.length){thua+=N.length;O.push({t:'thua',b:chu(N)})}});
  nho(-1);A.forEach((x,i)=>{const b=tt[i]=='sai'?chu(thay[i]):'';O.push(tt[i]=='sai'?b?{t:'sai',a:x.w,b}:{t:'thieu',a:x.w}:{t:tt[i],a:x.w});nho(i)});
  const d=O.filter(o=>o.t=='ok').length,N=A.length;return {O,d,n:N,thua,pct:N?Math.floor(d/(N+thua)*100):0,het:d==N&&!thua}};
 return {cham,chuan}})();
if(typeof module!='undefined')module.exports=ChepSo;
