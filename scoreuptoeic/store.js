// Nơi lưu dữ liệu: Supabase (thật) hoặc trình duyệt (xem thử)
const LIVE=!!(CONFIG.supabaseUrl&&CONFIG.supabaseKey),DEMO=!LIVE&&!!CONFIG.preview;
const VI=m=>{m=String(m||'');
  if(/invalid login/i.test(m))return 'Email hoặc mật khẩu chưa đúng.';
  if(/already registered|already exists/i.test(m))return 'Email này đã có tài khoản. Bạn hãy đăng nhập.';
  if(/not confirmed/i.test(m))return 'Tài khoản chưa xác nhận email. Bạn kiểm tra hộp thư hoặc nhắn giáo viên.';
  if(/password/i.test(m))return 'Mật khẩu chưa đạt yêu cầu, cần ít nhất 8 ký tự.';
  if(/rate limit/i.test(m))return 'Thao tác quá nhiều lần. Bạn đợi ít phút rồi thử lại.';
  if(/fetch|network|load failed|timed? ?out|offline|connection/i.test(m))return 'Không kết nối được. Bạn kiểm tra mạng rồi thử lại.';
  return 'Có lỗi xảy ra: '+m};
const viet=m=>/[À-ỹ]/.test(m)?m:VI(m); // thông báo đã là tiếng Việt thì giữ nguyên
const chk=r=>{if(r.error)throw Error(VI(r.error.message));return r.data};
const loadJs=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('Không tải được thư viện đăng nhập. Bạn tải lại trang nhé.'));document.head.append(s)});

const Live={sb:null,
 async init(){await loadJs('supabase.js');
  this.sb=supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey);const {data}=await this.sb.auth.getSession();return data.session?this.me(data.session.user.id):null},
 async me(id){return chk(await this.sb.from('profiles').select('*').eq('id',id).single())},
 async login(email,password){const d=chk(await this.sb.auth.signInWithPassword({email,password}));return this.me(d.user.id)},
 async signup(email,password,full_name,class_code){const d=chk(await this.sb.auth.signUp({email,password,options:{data:{full_name,class_code}}}));if(d.session)return this.me(d.user.id);try{return await this.login(email,password)}catch{return null}},
 async logout(){await this.sb.auth.signOut()},
 // Tài khoản đang đăng nhập trên trình duyệt này (mọi tab dùng chung)
 async who(){const {data}=await this.sb.auth.getSession();return data.session?.user.id||''},
 // Lưu lượt làm bài; nếu máy chủ từ chối cột đáp án đã chọn (chosen) thì vẫn lưu điểm, chỉ bỏ phần đó
 async save(a){const r=await this.sb.from('attempts').insert(a);if(r.error&&a.chosen&&r.status>=400&&r.status<500){const{chosen,...b}=a;return chk(await this.sb.from('attempts').insert(b))}chk(r)},
 // Supabase trả tối đa 1000 dòng mỗi lần nên phải đọc từng trang
 async words(){let out=[];for(let i=0;;i+=1000){const d=chk(await this.sb.from('vocab').select('word,learned,created_at').eq('user_id',user.id).order('created_at').order('word').range(i,i+999));out=out.concat(d);if(d.length<1000)return out}},
 async addWord(word){const r=await this.sb.from('vocab').insert({word});if(r.error&&r.error.code!='23505')chk(r)},
 async setWord(word,learned){chk(await this.sb.from('vocab').update({learned}).eq('user_id',user.id).eq('word',word))},
 async delWord(word){chk(await this.sb.from('vocab').delete().eq('user_id',user.id).eq('word',word))},
 // Kiểm tra đầu giờ: giáo viên tạo bài có mã, học viên nộp một lần
 async createCheck(c){chk(await this.sb.from('vocab_checks').insert({code:c.code,title:c.title,questions:c.questions,seconds:c.seconds}))},
 async checks(){return chk(await this.sb.from('vocab_checks').select('id,code,title,open,created_at').order('created_at',{ascending:false}).limit(20))},
 async check(code){return chk(await this.sb.from('vocab_checks').select('*').eq('code',code).maybeSingle())},
 async closeCheck(id){chk(await this.sb.from('vocab_checks').update({open:false}).eq('id',id))},
 async checkResults(id){return chk(await this.sb.from('vocab_check_results').select('*').eq('check_id',id))},
 async myCheckResult(id){return chk(await this.sb.from('vocab_check_results').select('*').eq('check_id',id).eq('user_id',user.id).maybeSingle())},
 async submitCheck(r){chk(await this.sb.from('vocab_check_results').insert(r))},
 // Danh sách từ học viên tự tạo
 async myLists(){return chk(await this.sb.from('my_lists').select('id,title,words,updated_at').eq('user_id',user.id).order('id'))},
 async saveMyList(r){const q=this.sb.from('my_lists');return chk(await (r.id?q.update({title:r.title,words:r.words,updated_at:new Date().toISOString()}).eq('id',r.id):q.insert({title:r.title,words:r.words})).select('id,title,words,updated_at').single())},
 async delMyList(id){chk(await this.sb.from('my_lists').delete().eq('id',id))},
 // Lộ trình học và chuỗi ngày học
 async studyPlan(){return chk(await this.sb.from('study_plans').select('*').eq('user_id',user.id).maybeSingle())},
 async saveStudyPlan(p){return chk(await this.sb.from('study_plans').upsert({...p,user_id:user.id,created_at:new Date().toISOString()}).select('*').single())},
 async studyDays(){return chk(await this.sb.from('study_days').select('day').eq('user_id',user.id).order('day',{ascending:false}).limit(400)).map(r=>r.day)},
 async addStudyDay(d){chk(await this.sb.from('study_days').upsert({day:d},{onConflict:'user_id,day',ignoreDuplicates:true}))},
 async studyPlansAll(){return chk(await this.sb.from('study_plans').select('*'))},
 async studyDaysAll(){let out=[];for(let i=0;;i+=1000){const d=chk(await this.sb.from('study_days').select('user_id,day').gte('day',new Date(Date.now()-120*864e5).toISOString().slice(0,10)).range(i,i+999));out=out.concat(d);if(d.length<1000)return out}},
 // Giáo viên xem lịch ôn và danh sách tự tạo của cả lớp
 async plansAll(){let out=[];for(let i=0;;i+=1000){const d=chk(await this.sb.from('review_plan').select('*').range(i,i+999));out=out.concat(d);if(d.length<1000)return out}},
 async myListsAll(){return chk(await this.sb.from('my_lists').select('id,user_id,title,words'))},
 async progress(){let out=[];for(let i=0;;i+=1000){const d=chk(await this.sb.from('list_progress').select('list_id,known,updated_at').eq('user_id',user.id).range(i,i+999));out=out.concat(d);if(d.length<1000)return out}},
 async setProgress(r){chk(await this.sb.from('list_progress').upsert({list_id:r.list_id,known:r.known,updated_at:r.updated_at},{onConflict:'user_id,list_id'}))},
 async plan(){return chk(await this.sb.from('review_plan').select('list_id,days,done').eq('user_id',user.id))},
 async setPlan(rows){chk(await this.sb.from('review_plan').upsert(rows,{onConflict:'user_id,list_id'}))},
 async attempts(uid){let out=[];for(let i=0;;i+=1000){let q=this.sb.from('attempts').select('*').order('id').range(i,i+999);if(uid)q=q.eq('user_id',uid);const d=chk(await q);out=out.concat(d);if(d.length<1000)return out}},
 async students(){let out=[];for(let i=0;;i+=1000){const d=chk(await this.sb.from('profiles').select('*').eq('role','student').order('id').range(i,i+999));out=out.concat(d);if(d.length<1000)return out}}
};

// Giỏ từ khi chưa nối máy chủ: giữ trong trình duyệt
const bagIn=k=>({bag:null,_g(){if(!this.bag)try{this.bag=JSON.parse(localStorage.getItem(k)||'null')}catch{}return this.bag||=[...(this.first||[])]},_p(){try{localStorage.setItem(k,JSON.stringify(this.bag))}catch{}},
 async words(){return this._g().map(x=>({...x}))},async addWord(word){if(!this._g().some(x=>x.word==word))this.bag.push({word,learned:false,created_at:new Date().toISOString()});this._p()},async setWord(w,l){const x=this._g().find(x=>x.word==w);if(x)x.learned=l;this._p()},async delWord(w){this.bag=this._g().filter(x=>x.word!=w);this._p()}});
// Tiến độ từng danh sách từ khi chưa nối máy chủ: giữ trong trình duyệt
const progIn=(k,first=()=>[])=>({async progress(){let L=null;try{L=JSON.parse(localStorage.getItem(k)||'null')}catch{}return this._pg||=L||first()},async setProgress(r){const L=await this.progress(),i=L.findIndex(x=>x.list_id==r.list_id);i<0?L.push(r):L[i]=r;try{localStorage.setItem(k,JSON.stringify(L))}catch{}}});
// Kiểm tra đầu giờ khi chưa nối máy chủ (bản xem thử): lưu trong trình duyệt, có sẵn một bài mẫu đã có vài bạn nộp
const checkIn=k=>({_ck(){if(!this.ckd){try{this.ckd=JSON.parse(localStorage.getItem(k)||'null')}catch{}}if(!this.ckd){const Q=makeCheck(['1-5-1','1-5-2'],10,'mix');this.ckd={C:[{id:1,code:'DEMO1',title:'Kiểm tra mẫu: 2026 - Test 1 - Part 5',questions:Q,seconds:20,open:true,created_at:new Date(Date.now()-36e5).toISOString()}],R:[['s2',9],['s3',6],['s4',8],['s5',10]].map(([u,s],j)=>({check_id:1,user_id:u,score:s,total:10,wrong:Q.slice(0,10-s).map(q=>q.w),seconds:90+j*25,created_at:new Date().toISOString()}))}}return this.ckd},_ckp(){try{localStorage.setItem(k,JSON.stringify(this.ckd))}catch{}},
 async createCheck(c){const d=this._ck();d.C.unshift({...c,id:Date.now(),open:true,created_at:new Date().toISOString()});this._ckp()},
 async checks(){return this._ck().C},async check(code){return this._ck().C.find(c=>c.code==code)||null},
 async closeCheck(id){const c=this._ck().C.find(c=>c.id==id);if(c)c.open=false;this._ckp()},
 async checkResults(id){return this._ck().R.filter(r=>r.check_id==id)},async myCheckResult(id){return this._ck().R.find(r=>r.check_id==id&&r.user_id==user.id)||null},
 async submitCheck(r){this._ck().R.push({...r,user_id:user.id,created_at:new Date().toISOString()});this._ckp()}});
// Lộ trình học khi chưa nối máy chủ: lưu trong trình duyệt; bản xem thử có sẵn vài ngày học để thấy chuỗi
const spIn=(k,seed)=>({_sp(){try{return JSON.parse(localStorage.getItem(k)||'null')||{p:null,d:seed?[1,2,3,5,6].map(n=>new Date(Date.now()-n*864e5).toLocaleDateString('sv')):[]}}catch{return {p:null,d:[]}}},_spw(x){try{localStorage.setItem(k,JSON.stringify(x))}catch{}},
 async studyPlan(){return this._sp().p},async saveStudyPlan(p){const x=this._sp();x.p={...p,user_id:user.id};this._spw(x);return x.p},async studyDays(){return this._sp().d},async addStudyDay(d){const x=this._sp();if(!x.d.includes(d))x.d.push(d);this._spw(x)},
 async studyPlansAll(){const p=this._sp().p;return [...(p?[{...p,user_id:'s1'}]:[]),{user_id:'s2',stage:1,route:'xen',weekdays:[0,2,4],duration:90,start_day:new Date(Date.now()-20*864e5).toLocaleDateString('sv')},{user_id:'s3',stage:2,route:'ngu',weekdays:[0,1,2,3,4],duration:60,start_day:new Date(Date.now()-10*864e5).toLocaleDateString('sv')}]},
 async studyDaysAll(){return [...this._sp().d.map(day=>({user_id:'s1',day})),...[0,1,2,3].map(n=>({user_id:'s2',day:new Date(Date.now()-n*864e5).toLocaleDateString('sv')})),{user_id:'s3',day:new Date(Date.now()-3*864e5).toLocaleDateString('sv')}]}});
// Danh sách tự tạo khi chưa nối máy chủ: lưu trong trình duyệt
const myIn=k=>({async myLists(){let L=null;try{L=JSON.parse(localStorage.getItem(k)||'null')}catch{}return this._my||=L||[]},_myp(){try{localStorage.setItem(k,JSON.stringify(this._my))}catch{}},
 async saveMyList(r){const L=await this.myLists(),x={id:r.id||Math.max(0,...L.map(x=>x.id))+1,title:r.title,words:r.words,updated_at:new Date().toISOString()},i=L.findIndex(y=>y.id==x.id);i<0?L.push(x):L[i]=x;this._myp();return x},
 async delMyList(id){const L=await this.myLists();this._my=L.filter(x=>x.id!=id);this._myp()}});
// Lịch ôn từ khi chưa nối máy chủ
const planIn=(k,first=()=>[])=>({async plan(){let L=null;try{L=JSON.parse(localStorage.getItem(k)||'null')}catch{}return this._pl||=L||first()},async setPlan(rows){const L=await this.plan();for(const r of rows){const i=L.findIndex(x=>x.list_id==r.list_id);i<0?L.push(r):L[i]=r}try{localStorage.setItem(k,JSON.stringify(L))}catch{}}});
const demoPlan=()=>['5-1','6-1','7-1','7-2','7-3'].map((x,j)=>{const n=8-j*2;return {list_id:'1-'+x,days:GAP.map(g=>plus(today(),g-n)),done:GAP.map(g=>g<n&&!(j==2&&g==3))}});
const demoProg=()=>[['1-5-1',.45,2],['1-6-1',1,3],['1-7-1',.8,1],['2-5-1',.2,5],['lv-1-a-1',.6,4]].map(([id,f,d])=>({list_id:id,known:null,f,updated_at:new Date(Date.now()-d*864e5).toISOString()}));
const Demo={...spIn('scoreup-demo-sp',1),...myIn('scoreup-demo-my'),...checkIn('scoreup-demo-checks'),...progIn('scoreup-demo-prog',demoProg),...bagIn('scoreup-demo-words'),...planIn('scoreup-demo-plan',demoPlan),first:[['reimburse',1],['deadline',2],['postpone',3],['warranty',4],['invoice',6]].map(([word,d],i)=>({word,learned:i>3,created_at:new Date(Date.now()-d*864e5).toISOString()})),k:'mayxanh-demo',mine:[],role:'student',
 people:[['s1','Nguyễn Minh Anh','TOEIC01'],['s2','Trần Gia Bảo','TOEIC01'],['s3','Lê Thu Hà','TOEIC01'],['s4','Phạm Quốc Huy','TOEIC01'],['s5','Võ Ngọc Lan','TOEIC02'],['s6','Đặng Tuấn Kiệt','TOEIC02']].map(([id,full_name,class_code])=>({id,full_name,class_code,role:'student'})),
 async init(){try{const d=JSON.parse(localStorage.getItem(this.k)||'{}');this.mine=d.mine||[];this.role=d.role||'student'}catch{}
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,now=Date.now();this.seed=[];
  this.people.forEach((p,pi)=>{const n=[9,14,5,0,11,3][pi],base=[.72,.85,.6,0,.78,.5][pi];
   for(let i=0;i<n;i++){const total=20,t=['wordforms','prepositions','conjunctions','collocations','phrasal'][Math.floor(rnd()*5)],level=rnd()<.75?1:2,set_no=1+Math.floor(rnd()*2),score=Math.min(20,Math.max(5,Math.round(20*(base+(rnd()-.4)*.25))));
    const wrong=new Set;while(wrong.size<total-score)wrong.add((set_no-1)*20+Math.floor(rnd()*rnd()*20));
    this.seed.push({user_id:p.id,topic:t,level,set_no,score,total,wrong:[...wrong],chosen:[...wrong].map(()=>Math.floor(rnd()*4)),seconds:240+Math.floor(rnd()*500),created_at:new Date(now-(n-i)*864e5*1.3-rnd()*4e7).toISOString()})}});
  return this.user()},
 user(){return this.role=='teacher'?{id:'t',full_name:'Giáo viên',role:'teacher'}:this.people[0]},
 put(){try{localStorage.setItem(this.k,JSON.stringify({mine:this.mine,role:this.role}))}catch{}},
 async save(a){this.mine.push({...a,user_id:'s1',created_at:new Date().toISOString()});this.put()},
 async attempts(uid){const all=[...this.seed,...this.mine];return uid?all.filter(a=>a.user_id==uid):all},
 async students(){return this.people},async logout(){},
 // Lịch ôn mẫu của các học viên trong bản xem thử: mỗi bạn một kiểu (đúng lịch, trễ, chưa xếp)
 async plansAll(){const mine=(await this.plan()).map(r=>({...r,user_id:'s1'})),L=[...mine];[[6,1,0],[3,4,2],[0,0,0],[8,0,1],[2,6,3]].forEach(([n,late,skip],k)=>{const u='s'+(k+2);for(let j=0;j<n;j++){const st=-(n-j)*2+late,days=GAP.map(g=>plus(today(),st+g)),done=days.map((d,i)=>gapDays(today(),d)<0&&!(i>=skip&&skip&&j==n-1)&&!(late&&j>=n-2&&gapDays(today(),d)>-late-1));L.push({user_id:u,list_id:`${1+Math.floor(j/3)}-${['5','6','7'][j%3]}-1`,days,done})}});return L},
 async myListsAll(){return (await this.myLists()).map(x=>({...x,user_id:'s1'}))}
};
// Chưa nối Supabase: làm bài bình thường, kết quả chỉ nằm trên máy người học
const Local={...spIn('scoreup-sp'),...myIn('scoreup-my'),async plansAll(){return []},async myListsAll(){return []},...progIn('scoreup-prog'),async checks(){return []},async check(){return null},async myCheckResult(){return null},async submitCheck(){throw Error('Cần đăng nhập trên website thật để nộp bài.')},...bagIn('scoreup-words'),...planIn('scoreup-plan'),k:'michelle-local',mine:[],
 async init(){try{this.mine=JSON.parse(localStorage.getItem(this.k)||'[]')}catch{}return {id:'me',full_name:'Bạn',role:'student'}},
 async save(a){this.mine.push({...a,user_id:'me',created_at:new Date().toISOString()});try{localStorage.setItem(this.k,JSON.stringify(this.mine))}catch{}},
 async attempts(){return this.mine},async students(){return []},async logout(){}};
const Store=LIVE?Live:DEMO?Demo:Local;
