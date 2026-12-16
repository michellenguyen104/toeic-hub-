// Phần tóm tắt của từng chủ điểm. Phần chi tiết nằm trong toolkit.js. quiz:false = chỉ có lý thuyết, chưa có bài tập.
const T=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const EX=(...a)=>`<ul class="ex">${a.map(([e,v])=>`<li>${e}<span>${v}</span></li>`).join('')}</ul>`;
window.TOPICS=[
{id:'tenses',per:15,sets:1,fq:'khoảng 1–2 câu',name:'Các thì trong tiếng Anh',short:'Tìm mốc thời gian, chọn đúng thì',
html:`<h3>Các thì hay gặp trong Part 5</h3>${T(['Thì','Công thức','Dấu hiệu'],[
['Hiện tại đơn','S + V(s/es)','every day, usually, often'],
['Hiện tại tiếp diễn','am/is/are + V-ing','now, right now, at the moment'],
['Quá khứ đơn','S + V2/-ed','yesterday, last week, ago'],
['Quá khứ tiếp diễn','was/were + V-ing','when + quá khứ đơn, while'],
['Hiện tại hoàn thành','have/has + V3','since, for, so far, already'],
['Hiện tại hoàn thành tiếp diễn','have/has been + V-ing','since/for, việc vẫn chưa xong'],
['Quá khứ hoàn thành','had + V3','by the time + quá khứ đơn'],
['Tương lai đơn','will + V','tomorrow, next week'],
['Tương lai hoàn thành','will have + V3','by + mốc tương lai']])}
<h3>Ví dụ</h3>${EX(['The manager <b>checks</b> the report every Monday.','Quản lý kiểm tra báo cáo mỗi thứ Hai.'],['She <b>has worked</b> here since 2020.','Cô ấy làm ở đây từ năm 2020.'],['By next month, we <b>will have opened</b> two stores.','Trước tháng tới, chúng tôi sẽ mở xong hai cửa hàng.'])}
<h3>Bẫy thường gặp</h3><ul><li>Sau <b>when, after, as soon as, before</b> nói về tương lai: dùng hiện tại đơn, không dùng will.</li><li>Sau <b>recommend / request / insist / suggest that + S</b> (nghĩa yêu cầu, đề nghị): động từ để nguyên mẫu, kể cả với he/she/it.</li><li><b>since</b> + mốc thời gian, <b>for</b> + khoảng thời gian.</li></ul>`,
tip:'Đọc câu, khoanh mốc thời gian trước, rồi mới nhìn 4 đáp án.'},
{id:'passive',per:15,sets:1,fq:'dưới 1 câu',name:'Câu bị động',short:'Chủ ngữ làm hay bị tác động?',
html:`<h3>Công thức chung: be + V3</h3>${T(['Thì','Chủ động','Bị động'],[
['Hiện tại đơn','checks','is/are checked'],['Quá khứ đơn','checked','was/were checked'],['Tương lai','will check','will be checked'],['Tiếp diễn','is checking','is being checked'],['Hoàn thành','has checked','has been checked'],['Khuyết thiếu','must check','must be checked'],['Tương lai hoàn thành','will have checked','will have been checked']])}
<h3>Ví dụ</h3>${EX(['The rooms <b>are cleaned</b> every day.','Các phòng được dọn mỗi ngày.'],['The contract <b>is being reviewed</b> now.','Hợp đồng đang được xem xét.'],['We <b>had</b> the sign <b>repaired</b>.','Chúng tôi thuê người sửa bảng hiệu.'])}
<h3>Bẫy thường gặp</h3><ul><li>Sau chỗ trống <b>có tân ngữ</b>: thường là chủ động. Có <b>by + người</b>: thường là bị động.</li><li><b>have + vật + V3</b>: nhờ hoặc thuê người khác làm.</li><li>It is important that / request that + S + <b>be + V3</b>.</li></ul>`,
tip:'Nhìn ngay sau chỗ trống: có danh từ làm tân ngữ thì nghĩ đến chủ động trước.'},
{id:'sva',per:15,sets:1,fq:'dưới 1 câu',name:'Hòa hợp chủ ngữ và động từ',short:'Tìm chủ ngữ thật, bỏ phần chen giữa',
html:`<h3>Quy tắc cần nhớ</h3>${T(['Chủ ngữ','Động từ'],[
['Danh từ số ít, không đếm được','số ít'],['Every / Each + N số ít','số ít'],['One of the + N số nhiều','số ít'],['The number of + N số nhiều','số ít'],['A number of + N số nhiều','số nhiều'],['V-ing làm chủ ngữ','số ít'],['either … or, neither … nor','theo chủ ngữ gần động từ nhất'],['A, along with / as well as B','theo A']])}
<h3>Ví dụ</h3>${EX(['The manager of the two stores <b>is</b> here.','Người quản lý của hai cửa hàng đang ở đây.'],['A number of guests <b>have</b> arrived.','Nhiều khách đã đến.'],['The number of guests <b>has</b> increased.','Số lượng khách đã tăng.'])}
<h3>Bẫy thường gặp</h3><ul><li>Cụm giới từ (of, in, from, with…) chen giữa chủ ngữ và động từ không quyết định cách chia.</li><li>“Every” dịch là “mọi” nhưng vẫn là số ít.</li></ul>`,
tip:'Gạch bỏ mọi cụm giới từ và cụm giữa hai dấu phẩy, chủ ngữ thật sẽ hiện ra.'},
{id:'wordforms',per:20,sets:2,fq:'khoảng 7–8 câu',name:'Từ loại',short:'Danh từ, động từ, tính từ, trạng từ',
html:`<h3>Vị trí và đuôi từ</h3>${T(['Từ loại','Đứng ở đâu','Đuôi hay gặp'],[
['Danh từ','sau a/an/the, sở hữu, tính từ; trước of','-tion, -ment, -ness, -ity, -ance'],['Tính từ','trước danh từ; sau be, seem, become, remain','-ful, -able, -ive, -ous, -al, -ent'],['Trạng từ','bổ nghĩa động từ, tính từ, phân từ, cả câu','-ly'],['Động từ','sau chủ ngữ, sau to, sau can/will','-ize, -ify, -en, -ate']])}
<h3>Ví dụ</h3>${EX(['a <b>reliable</b> supplier','tính từ đứng trước danh từ'],['the <b>reliability</b> of the supplier','danh từ giữa the và of'],['The system works <b>reliably</b>.','trạng từ bổ nghĩa cho works'])}
<h3>Bẫy thường gặp</h3><ul><li>Sau <b>seem, become, remain, look</b> là tính từ, không phải trạng từ.</li><li><b>make / keep / find + tân ngữ + tính từ</b>.</li><li>Không phải từ nào đuôi -ly cũng là trạng từ: friendly, costly, timely là tính từ.</li></ul>`,
tip:'Dạng này thường làm được mà không cần dịch: chỉ cần nhìn từ đứng trước và sau chỗ trống.'},
{id:'nouns',per:15,sets:1,fq:'dưới 1 câu',name:'Danh từ, mạo từ, lượng từ',short:'Đếm được hay không đếm được?',
html:`<h3>Từ nào đi với danh từ nào</h3>${T(['Đi với','Từ dùng'],[
['N đếm được số ít','a/an, each, every, this, that'],['N đếm được số nhiều','many, several, few, a few, these, those, a number of'],['N không đếm được','much, little, a little, an amount of'],['Cả số nhiều và không đếm được','some, all, most, a lot of']])}
<h3>Danh từ không đếm được hay ra</h3><p>information, equipment, furniture, advice, luggage, baggage, machinery, software, merchandise, research, feedback, stationery, paperwork.</p>
<h3>Ví dụ</h3>${EX(['We need <b>some information</b>.','Không viết “an information” hay “informations”.'],['<b>Each employee</b> has a badge.','Each + danh từ số ít.'])}
<h3>Bẫy thường gặp</h3><ul><li><b>a little / a few</b>: có một ít (đủ dùng). <b>little / few</b>: hầu như không có.</li><li><b>a/an</b> chọn theo <b>âm</b>, không theo chữ: an hour, a university.</li></ul>`,
tip:'Nhìn danh từ sau chỗ trống trước: có -s không, có đếm được không.'},
{id:'pronouns',per:15,sets:1,fq:'khoảng 1–2 câu',name:'Đại từ',short:'he, him, his, himself và those who',
html:`<h3>Bảng đại từ</h3>${T(['Chủ ngữ','Tân ngữ','Sở hữu + N','Đại từ sở hữu','Phản thân'],[['I','me','my','mine','myself'],['you','you','your','yours','yourself'],['he','him','his','his','himself'],['she','her','her','hers','herself'],['it','it','its','–','itself'],['we','us','our','ours','ourselves'],['they','them','their','theirs','themselves']])}
<h3>Ví dụ</h3>${EX(['Ms. Kim wrote the report <b>herself</b>.','Cô Kim tự viết báo cáo.'],['<b>Those who</b> arrive late must wait.','Những người đến trễ phải chờ.'],['Our prices are lower than <b>those of</b> other stores.','Giá của chúng tôi thấp hơn giá của các cửa hàng khác.'])}
<h3>Bẫy thường gặp</h3><ul><li><b>by + phản thân</b> = một mình.</li><li><b>that of</b> thay N số ít, <b>those of</b> thay N số nhiều trong câu so sánh.</li><li>Anyone + cụm phân từ, nhưng Whoever + động từ đã chia.</li></ul>`,
tip:'Có danh từ ngay sau chỗ trống thì chọn my, his, her, their.'},
{id:'prepositions',per:20,sets:2,fq:'khoảng 2–3 câu',name:'Giới từ',short:'in, on, at, by, until và cụm cố định',
html:`<h3>Thời gian và nơi chốn</h3>${T(['Giới từ','Thời gian','Nơi chốn'],[['at','giờ: at 9 a.m., at noon','điểm: at the door'],['on','thứ, ngày: on Monday, on May 5','bề mặt, tầng: on the second floor'],['in','tháng, năm, mùa, buổi: in June','không gian, thành phố: in London'],['by','hạn chót: by Friday','cạnh: by the window'],['until','kéo dài đến: until 6 p.m.','–'],['during','+ danh từ: during the break','–']])}
<h3>Cụm cố định hay ra</h3><p>responsible <b>for</b>, interested <b>in</b>, capable <b>of</b>, familiar <b>with</b>, in charge <b>of</b>, succeed <b>in</b>, apologize <b>for</b>, insist <b>on</b>, committed <b>to</b>, dedicated <b>to</b>, accustomed <b>to</b>, look forward <b>to</b>, object <b>to</b>.</p>
<h3>Ví dụ</h3>${EX(['Please reply <b>by</b> Friday.','Trả lời muộn nhất là thứ Sáu.'],['The store is open <b>until</b> 9 p.m.','Cửa hàng mở đến 9 giờ tối.'])}
<h3>Bẫy thường gặp</h3><ul><li>“on Friday morning” chứ không phải “in Friday morning”.</li><li>committed to, look forward to, object to + <b>V-ing</b>.</li></ul>`,
tip:'Học giới từ theo cả cụm, mỗi ngày 5 cụm, đừng học từng từ lẻ.'},
{id:'conjunctions',per:20,sets:2,fq:'khoảng 3–4 câu',name:'Liên từ và từ nối',short:'because, although, despite, however',
html:`<h3>Theo sau là gì?</h3>${T(['Nghĩa','+ S + V','+ danh từ / V-ing','Trạng từ nối (; …,)'],[['Nguyên nhân','because, since, as','because of, due to','–'],['Đối lập','although, even though','despite, in spite of','however, nevertheless'],['Kết quả','so','–','therefore, as a result'],['Mục đích','so that','–','–'],['Điều kiện','if, unless','–','otherwise'],['Cùng lúc','while','during','meanwhile']])}
<h3>Cặp liên từ</h3><p>either … or, neither … nor, both … and, not only … but also.</p>
<h3>Ví dụ</h3>${EX(['<b>Although</b> it rained, the event continued.','Mặc dù trời mưa, sự kiện vẫn tiếp tục.'],['<b>Despite</b> the rain, the event continued.','Bất chấp cơn mưa, sự kiện vẫn tiếp tục.'])}
<h3>Bẫy thường gặp</h3><ul><li>because / because of và although / despite cùng nghĩa, khác ngữ pháp.</li><li>However không nối trực tiếp hai mệnh đề chỉ bằng dấu phẩy.</li></ul>`,
tip:'Bước 1: sau chỗ trống là mệnh đề hay danh từ? Bước 2: hai vế cùng chiều hay ngược chiều?'},
{id:'modals',per:10,sets:1,fq:'',name:'Động từ khuyết thiếu',short:'must, have to, should, may, could',
html:TOOLKIT.modals,tip:'Ngay sau modal là động từ nguyên mẫu. Thấy -s, -ed, -ing hoặc to ở đáp án thì loại trước (trừ have to, need to, ought to).'},
{id:'relatives',per:15,sets:1,fq:'dưới 1 câu',name:'Mệnh đề quan hệ',short:'who, which, whose, where và dạng rút gọn',
html:`<h3>Chọn đại từ quan hệ</h3>${T(['Từ','Thay cho','Theo sau'],[['who','người','động từ'],['whom','người (tân ngữ)','S + V'],['which','vật','động từ hoặc S + V'],['that','người, vật','không dùng sau dấu phẩy và giới từ'],['whose','sở hữu','danh từ'],['where / when','nơi chốn / thời gian','mệnh đề đủ S + V + O'],['what','= the thing that','không có danh từ đứng trước']])}
<h3>Rút gọn</h3>${EX(['employees who work here → employees <b>working</b> here','chủ động: dùng V-ing'],['the report which was sent → the report <b>sent</b>','bị động: dùng V3'])}
<h3>Bẫy thường gặp</h3><ul><li>Chỗ trống + danh từ không có mạo từ: nghĩ đến <b>whose</b>.</li><li>where và which: mệnh đề sau đã đủ thành phần thì dùng where, còn thiếu thì dùng which.</li><li>Câu đã có động từ chính thì chỗ trống là dạng rút gọn.</li></ul>`,
tip:'Đếm động từ chính trong câu trước khi chọn giữa V-ing, V3 và động từ đã chia.'},
{id:'conditionals',per:10,sets:1,fq:'',name:'Câu điều kiện',short:'If loại 0, 1, 2, 3 và đảo ngữ',
html:`<h3>Bốn loại câu điều kiện</h3>${T(['Loại','Vế If','Vế chính','Dùng khi'],[['0','hiện tại đơn','hiện tại đơn','thói quen, sự thật'],['1','hiện tại đơn','will + V','có thể xảy ra'],['2','quá khứ đơn (were)','would + V','trái với hiện tại'],['3','had + V3','would have + V3','trái với quá khứ']])}
<h3>Đảo ngữ</h3>${EX(['<b>Should</b> you need help, please call us.','Nếu bạn cần giúp đỡ, vui lòng gọi. (loại 1)'],['<b>Were</b> I you, I would accept.','Nếu tôi là bạn, tôi sẽ nhận. (loại 2)'],['<b>Had</b> we known, we would have come.','Nếu biết, chúng tôi đã đến. (loại 3)'])}
<h3>Bẫy thường gặp</h3><ul><li>Không dùng will/would trong vế If của các dạng trên.</li><li><b>unless</b> = if … not.</li><li><b>wish + had V3</b>: tiếc về chuyện đã qua.</li></ul>`,
tip:'Chỉ cần xác định thì của một vế là suy ra vế còn lại.'},
{id:'reported',per:10,sets:1,fq:'',name:'Câu tường thuật',short:'Lùi thì, đổi từ chỉ thời gian, if/whether',
html:TOOLKIT.reported,tip:'Tìm động từ tường thuật (said, asked, announced). Nếu ở quá khứ, kiểm tra việc lùi thì trước.'},
{id:'verbforms',per:15,sets:1,fq:'khoảng 1 câu',name:'V-ing, to V và V nguyên mẫu',short:'decide to do, finish doing, let do',
html:`<h3>Theo sau động từ nào</h3>${T(['Dạng','Dùng sau'],[['to V','decide, plan, agree, promise, offer, refuse, hope, expect'],['V-ing','finish, enjoy, avoid, postpone, suggest, consider, delay; mọi giới từ'],['tân ngữ + to V','ask, tell, allow, encourage, remind, require'],['tân ngữ + V','let, make, have'],['V nguyên mẫu','can, must, should, may, will']])}
<h3>Ví dụ</h3>${EX(['They <b>agreed to sign</b> the contract.','Họ đồng ý ký hợp đồng.'],['We <b>look forward to meeting</b> you.','Chúng tôi mong được gặp bạn.'],['The manager <b>let us leave</b> early.','Quản lý cho chúng tôi về sớm.'])}
<h3>Bẫy thường gặp</h3><ul><li>to là <b>giới từ</b> trong look forward to, be used to, be committed to, object to: theo sau là V-ing.</li><li>spend time, have difficulty, be busy + <b>V-ing</b>.</li><li>too … to V, … enough to V, It takes … to V.</li></ul>`,
tip:'Nhìn từ ngay trước chỗ trống: giới từ thì gần như luôn là V-ing.'},
{id:'comparisons',per:10,sets:1,fq:'dưới 1 câu',name:'So sánh',short:'Hơn, nhất, bằng và so sánh kép',
html:`<h3>Ba dạng cơ bản</h3>${T(['Dạng','Tính từ ngắn','Tính từ dài','Dấu hiệu'],[['Bằng','as fast as','as useful as','as … as'],['Hơn','faster than','more useful than','than'],['Nhất','the fastest','the most useful','the, ever, in/of + nhóm']])}
<h3>Dạng nâng cao</h3>${EX(['<b>The more</b> you practice, <b>the better</b> you become.','Càng luyện tập, bạn càng giỏi.'],['This model is <b>twice as fast as</b> the old one.','Mẫu này nhanh gấp đôi mẫu cũ.'],['<b>Of the two</b> plans, this is <b>the better</b>.','Trong hai kế hoạch, cái này tốt hơn.'])}
<h3>Bẫy thường gặp</h3><ul><li>Nhấn mạnh so sánh hơn bằng <b>much, far, even, a lot</b>, không dùng very.</li><li><b>by far</b> + so sánh nhất.</li><li>Bất quy tắc: good – better – best, bad – worse – worst, little – less – least.</li></ul>`,
tip:'Thấy than thì chọn so sánh hơn. Thấy as thì giữ nguyên tính từ.'},
{id:'vocab1',per:20,sets:1,fq:'khoảng 5–6 câu',name:'Từ vựng: danh từ và động từ',short:'4 đáp án cùng từ loại, khác nghĩa',html:'',tip:''},
{id:'vocab2',per:20,sets:1,fq:'khoảng 5 câu',name:'Từ vựng: tính từ và trạng từ',short:'Tìm dấu hiệu nghĩa trong câu',html:'',tip:''},
{id:'nounclauses',per:10,sets:1,fq:'dưới 1 câu',rd:1,name:'Mệnh đề danh từ',short:'that, whether, what, whoever',html:'',tip:''},
{id:'participles',per:15,sets:1,fq:'dưới 1 câu',rd:1,name:'Phân từ và câu rút gọn',short:'boring hay bored, Located in, If stored',html:'',tip:''},
{id:'transitions',per:15,sets:1,fq:'',rd:1,name:'Từ nối trong đoạn văn (Part 6)',short:'however, therefore, instead và câu chèn',html:'',tip:''},
{id:'mix',per:30,sets:3,fq:'',name:'Đề tổng hợp Part 5',short:'30 câu trộn đủ dạng theo tỉ lệ đề thật',html:'',tip:''},
{id:'phrasal',per:20,sets:3,fq:'',name:'Phrasal verbs',short:'Cụm động từ theo 8 tình huống công sở',
html:'<p>Học theo từng tình huống. Cột ghi chú cho biết cụm có tách được không, rất quan trọng cho Part 5 và 6.</p>',tip:'Với cụm tách được, đại từ luôn đứng giữa: fill it out, call it off.'},
{id:'collocations',per:20,sets:5,fq:'',name:'Collocations',short:'Cụm từ đi với nhau theo 12 chủ đề',
html:'<p>Học cả cụm, đọc to ví dụ, rồi tự đặt một câu tương tự để nhớ lâu hơn.</p>',tip:'Thấy 4 đáp án cùng từ loại và nghĩa gần nhau, hãy nghĩ đến collocation.'}
];
window.LEVELS=[{n:1,name:'Nền tảng',goal:'Mục tiêu 450+'},{n:2,name:'Trung cấp',goal:'Mục tiêu 650+'},{n:3,name:'Nâng cao',goal:'Mục tiêu 750+'}];
