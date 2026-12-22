// Số liệu từ 30 đề Reading (2023, 2024, 2026) và thẻ "Nhớ nhanh" đầu mỗi chủ điểm. Nạp sau theory.js, trước app.js.
// sao: 3 = đề nào cũng có, 2 = vài đề gặp một lần, 1 = ít gặp, 0 = gần như không hỏi trực tiếp. p5, p6: số câu trung bình mỗi đề.
// muc: sao của từng mục trong toolkit.js (theo thứ tự). them: các mục gom vào "Đọc thêm". nho: [dấu hiệu, chọn gì, ví dụ].
// Trong dấu hiệu, dấu _ là chỗ trống.
window.TOMTAT={
wordforms:{sao:3,p5:8,p6:1.5,muc:{1:3,2:3,3:3,4:2,5:3,6:3,14:3,15:2},them:[0,7,8,9,10,11,12,13],nho:[
['a / the / our + _','danh từ','the <b>delivery</b>, our <b>assurance</b>'],
['a / the + _ + danh từ','tính từ','a <b>reliable</b> printer'],
['be, remain, become + _','tính từ','The plan is <b>effective</b>.'],
['S + _ + V, be + _ + V3, have + _ + V3','trạng từ','She <b>promptly</b> replied. It is <b>clearly</b> marked.'],
['_ + tính từ','trạng từ','a <b>highly</b> skilled team'],
['câu chưa có động từ chia thì','động từ','The firm <b>seeks</b> new staff.'],
['V + tân ngữ + _','trạng từ','We shipped it <b>quickly</b>.']]},
vocab1:{sao:3,p5:5,p6:3,muc:{0:3,1:3,2:3},nho:[
['động từ: nhìn tân ngữ ngay sau _','từ hay đi với tân ngữ đó','<b>meet</b> a deadline, <b>host</b> an event'],
['động từ: nhìn giới từ sau _','động từ đi với giới từ đó','<b>comply</b> with, <b>refrain</b> from'],
['danh từ: nhìn động từ và tính từ trước _','cụm quen thuộc','place an <b>order</b>, a full <b>refund</b>'],
['còn hai đáp án','đọc lại cả câu, tìm từ gợi ý','for customers → discount, order, refund']]},
vocab2:{sao:3,p5:5,p6:2,muc:{0:3,1:3,2:3},nho:[
['tính từ: nhìn danh từ sau _','từ tả được danh từ đó','<b>affordable</b> prices, <b>heavy</b> traffic'],
['tính từ + giới từ','cụm cố định','<b>eligible</b> for, <b>familiar</b> with, <b>responsible</b> for'],
['trạng từ: nhìn động từ','từ tả cách làm','work <b>closely</b>, rise <b>sharply</b>'],
['trạng từ: nhìn thì của câu','recently + đã xảy ra, currently + đang','has <b>recently</b> opened, is <b>currently</b> closed'],
['trước con số','nearly, almost, approximately','<b>nearly</b> 200 guests']]},
collocations:{sao:3,p5:3,p6:1,muc:{},nho:[
['động từ + danh từ','học cả cụm','make a <b>reservation</b>, place an <b>order</b>'],
['tính từ + danh từ','học cả cụm','<b>high</b> demand, <b>tight</b> deadline'],
['trạng từ + tính từ','học cả cụm','<b>highly</b> recommended, <b>fully</b> booked'],
['danh từ + danh từ','danh từ đầu thường số ít','<b>customer</b> service, <b>delivery</b> date']]},
phrasal:{sao:1,p5:0.4,p6:0.3,muc:{},nho:[
['động từ + up / out / off …','nhớ nghĩa cả cụm','<b>carry out</b> = thực hiện'],
['tân ngữ là it, them','đứng giữa cụm tách được','fill <b>it</b> out, call <b>them</b> back'],
['cụm ba từ','không tách','look forward to, run out of']]},
conjunctions:{sao:3,p5:4,p6:1,muc:{0:3,2:2,3:3,4:2,5:2,6:3,7:2,9:1},them:[1,8,10],nho:[
['_ + S + V','liên từ: although, because, while, until, once, so that','<b>Although</b> it rained, …'],
['_ + danh từ / V-ing','giới từ: despite, because of, instead of','<b>Despite</b> the rain, …'],
['_ , + câu mới','trạng từ nối: however, therefore','…; <b>however</b>, it rained.'],
['A _ B cùng loại','and, but, or, rather than, as well as','by train <b>rather than</b> by bus'],
['có neither, either, both, not only','nor, or, and, but also','<b>neither</b> late <b>nor</b> early']]},
prepositions:{sao:3,p5:2.5,p6:0.7,muc:{0:3,1:3,2:2,3:3,4:3},nho:[
['hạn chót','by','Pay <b>by</b> Friday.'],
['kéo dài đến','until','open <b>until</b> 9 P.M.'],
['khoảng thời gian','for, within, over','<b>within</b> two days, <b>over</b> the next year'],
['+ sự kiện','during, before, after, following','<b>following</b> the meeting'],
['giờ / ngày / tháng, năm','at / on / in','<b>at</b> noon, <b>on</b> May 5, <b>in</b> June'],
['tăng, giảm bao nhiêu','by','fell <b>by</b> 10 percent'],
['từ 3 trở lên / giữa 2','among / between','<b>among</b> the winners']]},
tenses:{sao:3,p5:1.2,p6:1.3,muc:{0:3,1:3,2:3,3:2},nho:[
['last week, ago, yesterday','quá khứ đơn','We <b>opened</b> last week.'],
['since, for, over the past …','hiện tại hoàn thành','Sales <b>have risen</b> since May.'],
['next month, soon, tomorrow','tương lai','The store <b>will open</b> soon.'],
['every day, usually','hiện tại đơn','The bus <b>leaves</b> every hour.'],
['before / by the time + quá khứ','quá khứ hoàn thành','They <b>had left</b> before noon.'],
['Part 6: không có dấu hiệu trong câu','nhìn ngày tháng và các câu bên cạnh','Thư ngày 3/5 nói về ngày 10/5 → <b>will</b>']]},
passive:{sao:2,p5:0.6,p6:0.4,muc:{0:2,1:2,2:2},nho:[
['sau _ có tân ngữ','chủ động','They <b>repaired</b> the roof.'],
['sau _ không có tân ngữ, hoặc có by','bị động: be + V3','The roof <b>was repaired</b> by them.'],
['must, will, can + _','be + V3','must <b>be signed</b>'],
['is / are + _ (đang làm)','being + V3','is <b>being cleaned</b>']]},
verbforms:{sao:3,p5:1,p6:0.4,muc:{1:3,0:2,3:2},them:[2],nho:[
['chỉ mục đích (để …)','to V','Call us <b>to reserve</b> a seat.'],
['want, plan, decide, agree, promise + _','to V','plan <b>to expand</b>'],
['allow, ask, encourage + người + _','to V','allow staff <b>to work</b> at home'],
['giới từ + _','V-ing','by <b>hiring</b>, before <b>signing</b>'],
['enjoy, avoid, consider, finish + _','V-ing','avoid <b>parking</b> here'],
['let, make, help + người + _','V nguyên mẫu','let us <b>know</b>'],
['request, recommend that + S + _','V nguyên mẫu','request that he <b>attend</b>']]},
sva:{sao:1,p5:0.2,p6:0.1,muc:{0:1},nho:[
['of, in, with … chen giữa','bỏ qua, chia theo danh từ đầu','The <b>list</b> of names <b>is</b> here.'],
['each, every, one of','số ít','One of the keys <b>is</b> missing.'],
['a number of / the number of','số nhiều / số ít','A number of guests <b>are</b> here.']]},
pronouns:{sao:3,p5:1.7,p6:0.5,muc:{0:3,1:3,2:2,5:2,6:2,4:1,7:1},them:[3,8],nho:[
['_ + danh từ','her, their, its, our','<b>her</b> presentation'],
['_ + động từ','she, they, we','because <b>she</b> is away'],
['động từ / giới từ + _','her, them, us','send it to <b>them</b>'],
['by _ , hoặc S làm cho chính S','himself, themselves','by <b>themselves</b>'],
['_ who + động từ số ít / số nhiều','anyone / those','<b>Anyone</b> who wants, <b>Those</b> who want'],
['so sánh: … than _ of','that / those','prices lower than <b>those</b> of']]},
nouns:{sao:2,p5:0.7,p6:0.2,muc:{1:2,2:2,0:1,13:2},them:[3,4,5,6,7,8,9,10,11,12],nho:[
['_ + danh từ số ít','each, every, another','<b>each</b> room'],
['_ + danh từ số nhiều','many, several, various, few, both','<b>several</b> rooms'],
['_ + danh từ không đếm được','much, little','<b>much</b> information'],
['_ of the + số nhiều','some, most, all, none, each','<b>most</b> of the rooms']]},
relatives:{sao:2,p5:0.4,p6:0.1,muc:{0:2,1:2},nho:[
['người + _ + động từ','who','workers <b>who</b> travel'],
['vật + _ + động từ','which, that','a hall <b>which</b> was built in 1950'],
['_ + danh từ + động từ','whose','a firm <b>whose</b> sales rose'],
['nơi chốn + _ + câu đủ','where','the city <b>where</b> he works']]},
comparisons:{sao:2,p5:0.4,p6:0.1,muc:{0:2},nho:[
['than','-er, more','<b>higher</b> than last year'],
['the / our / its + _ + trong một nhóm','-est, most','the <b>widest</b> selection in town'],
['as _ as','nguyên mẫu','as <b>quickly</b> as possible'],
['_ + so sánh hơn','much, even, far','<b>much</b> easier']]},
participles:{sao:2,p5:0.7,p6:0.4,muc:{0:2,1:2,2:1,3:1,4:2},nho:[
['_ + danh từ, danh từ bị tác động','V3','<b>limited</b> time, an <b>updated</b> list'],
['_ + danh từ, danh từ tự làm','V-ing','a <b>leading</b> maker, <b>growing</b> demand'],
['danh từ + _ , câu đã có động từ','V-ing (chủ động), V3 (bị động)','staff <b>working</b> here, items <b>ordered</b> online'],
['người / vật gây cảm xúc','V3 / V-ing','<b>satisfied</b> customers, <b>exciting</b> news']]},
nounclauses:{sao:1,p5:0.3,p6:0.1,muc:{1:1,2:1},them:[0,3],nho:[
['_ + động từ, nghĩa “bất cứ ai”','whoever','<b>Whoever</b> arrives first …'],
['_ comes first','whichever','ten years, <b>whichever</b> comes first'],
['say, assure, note + _ + câu đủ','that','assured us <b>that</b> it was safe'],
['không chắc … hay không','whether','unclear <b>whether</b> he will come']]},
transitions:{sao:3,p5:0.2,p6:6,muc:{0:3,1:2,2:3},nho:[
['câu sau trái ý câu trước','However, Nevertheless','Giá cao. <b>However</b>, khách vẫn đông.'],
['câu sau là kết quả','Therefore, As a result','Kho hết hàng. <b>Therefore</b>, đơn sẽ trễ.'],
['câu sau thêm ý','In addition, Furthermore','Có phòng gym. <b>In addition</b>, có hồ bơi.'],
['câu sau là ví dụ','For example','Có nhiều ưu đãi. <b>For example</b>, …'],
['nếu không làm thì …','Otherwise','Hãy đăng ký sớm. <b>Otherwise</b>, bạn sẽ hết chỗ.'],
['chọn câu chèn vào đoạn','tìm this, these, it, they và chủ đề chung','… two new rooms. <b>Both</b> have projectors.']]},
modals:{sao:0,muc:{},nho:[['can, must, should, will + _','V nguyên mẫu','must <b>submit</b>'],['sau _ có by / không có tân ngữ','be + V3','must <b>be submitted</b>']]},
conditionals:{sao:0,muc:{},nho:[['If + hiện tại đơn, S + _','will + V','If it rains, we <b>will</b> stay.'],['If + quá khứ đơn, S + _','would + V','If I had time, I <b>would</b> go.'],['If + had V3, S + _','would have + V3','If we had known, we <b>would have</b> called.']]},
reported:{sao:0,muc:{},nho:[['said that + S + _','lùi một thì','She said she <b>was</b> busy.'],['told / asked + người + _','to V','He asked us <b>to wait</b>.']]},
mix:{sao:3,p5:30,muc:{}},
part6:{sao:3,p6:16,muc:{},nho:[
['4 đáp án là từ nối','đọc câu trước, rồi đọc câu sau','Kho hết hàng. <b>Therefore</b>, đơn sẽ trễ.'],
['4 đáp án là thì','ngày tháng và các câu bên cạnh','Thư ngày 18/8 nói về ngày 1/9 → <b>will become</b>'],
['4 đáp án là cả câu','tìm this, these, them, it và chủ đề chung','… on the wall. Please read <b>them</b>.'],
['4 đáp án là từ vựng','tìm từ gợi ý ở câu bên cạnh','… ten percent less → you <b>qualify</b> for this offer'],
['4 đáp án cùng gốc từ','nhìn từ đứng trước và sau, như Part 5','at no <b>additional</b> cost']]}
};
