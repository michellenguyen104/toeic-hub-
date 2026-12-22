// Nơi lưu dữ liệu: Supabase (thật) hoặc trình duyệt (xem thử)
const LIVE=!!(CONFIG.supabaseUrl&&CONFIG.supabaseKey),DEMO=!LIVE&&!!CONFIG.preview;
const VI=m=>{m=String(m||'');
  if(/invalid login/i.test(m))return 'Email hoặc mật khẩu chưa đúng.';
  if(/already registered|already exists/i.test(m))return 'Email này đã có tài khoản. Bạn hãy đăng nhập.';
  if(/not confirmed/i.test(m))return 'Tài khoản chưa xác nhận email. Bạn kiểm tra hộp thư hoặc nhắn giáo viên.';
  if(/password/i.test(m))return 'Mật khẩu chưa đạt yêu cầu, cần ít nhất 8 ký tự.';
  if(/rate limit/i.test(m))return 'Thao tác quá nhiều lần. Bạn đợi ít phút rồi thử lại.';
  if(/fetch|network/i.test(m))return 'Không kết nối được. Bạn kiểm tra mạng rồi thử lại.';
  return 'Có lỗi xảy ra: '+m};
const chk=r=>{if(r.error)throw Error(VI(r.error.message));return r.data};
const loadJs=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('Không tải được thư viện đăng nhập. Bạn tải lại trang nhé.'));document.head.append(s)});

const Live={sb:null,
 async init(){await loadJs('supabase.js');
  this.sb=supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey);const {data}=await this.sb.auth.getSession();return data.session?this.me(data.session.user.id):null},
 async me(id){return chk(await this.sb.from('profiles').select('*').eq('id',id).single())},
 async login(email,password){const d=chk(await this.sb.auth.signInWithPassword({email,password}));return this.me(d.user.id)},
 async signup(email,password,full_name,class_code){const d=chk(await this.sb.auth.signUp({email,password,options:{data:{full_name,class_code}}}));if(d.session)return this.me(d.user.id);try{return await this.login(email,password)}catch{return null}},
 async logout(){await this.sb.auth.signOut()},
 async save(a){chk(await this.sb.from('attempts').insert(a))},
 // Supabase trả tối đa 1000 dòng mỗi lần nên phải đọc từng trang
 async words(){let out=[];for(let i=0;;i+=1000){const d=chk(await this.sb.from('vocab').select('word,learned,created_at').eq('user_id',user.id).order('created_at').order('word').range(i,i+999));out=out.concat(d);if(d.length<1000)return out}},
 async addWord(word){const r=await this.sb.from('vocab').insert({word});if(r.error&&r.error.code!='23505')chk(r)},
 async setWord(word,learned){chk(await this.sb.from('vocab').update({learned}).eq('user_id',user.id).eq('word',word))},
 async delWord(word){chk(await this.sb.from('vocab').delete().eq('user_id',user.id).eq('word',word))},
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
// Lịch ôn từ khi chưa nối máy chủ
const planIn=(k,first=()=>[])=>({async plan(){let L=null;try{L=JSON.parse(localStorage.getItem(k)||'null')}catch{}return this._pl||=L||first()},async setPlan(rows){const L=await this.plan();for(const r of rows){const i=L.findIndex(x=>x.list_id==r.list_id);i<0?L.push(r):L[i]=r}try{localStorage.setItem(k,JSON.stringify(L))}catch{}}});
const demoPlan=()=>['5-1','6-1','7-1','7-2','7-3'].map((x,j)=>{const n=8-j*2;return {list_id:'1-'+x,days:GAP.map(g=>plus(today(),g-n)),done:GAP.map(g=>g<n&&!(j==2&&g==3))}});
const demoProg=()=>[['1-5-1',.45,2],['1-6-1',1,3],['1-7-1',.8,1],['2-5-1',.2,5],['lv-1-a-1',.6,4]].map(([id,f,d])=>({list_id:id,known:null,f,updated_at:new Date(Date.now()-d*864e5).toISOString()}));
const Demo={...progIn('scoreup-demo-prog',demoProg),...bagIn('scoreup-demo-words'),...planIn('scoreup-demo-plan',demoPlan),first:[['reimburse',1],['deadline',2],['postpone',3],['warranty',4],['invoice',6]].map(([word,d],i)=>({word,learned:i>3,created_at:new Date(Date.now()-d*864e5).toISOString()})),k:'mayxanh-demo',mine:[],role:'student',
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
 async students(){return this.people},async logout(){}
};
// Chưa nối Supabase: làm bài bình thường, kết quả chỉ nằm trên máy người học
const Local={...progIn('scoreup-prog'),...bagIn('scoreup-words'),...planIn('scoreup-plan'),k:'michelle-local',mine:[],
 async init(){try{this.mine=JSON.parse(localStorage.getItem(this.k)||'[]')}catch{}return {id:'me',full_name:'Bạn',role:'student'}},
 async save(a){this.mine.push({...a,user_id:'me',created_at:new Date().toISOString()});try{localStorage.setItem(this.k,JSON.stringify(this.mine))}catch{}},
 async attempts(){return this.mine},async students(){return []},async logout(){}};
const Store=LIVE?Live:DEMO?Demo:Local;
