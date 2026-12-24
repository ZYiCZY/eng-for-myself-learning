// ECU original TOEIC-style reading practice, written for this site. Not official or published test questions.
// The first option in every row is the correct one; toeic-reading.js puts it in its place on screen.
// Item ids are kept in learning records: add new ids, never change or reuse an old one.

// [id, sentence, correct, wrong, wrong, wrong, explanation, skill]
export const PART5_ROWS=[
['001','Ms. Ortega asked that the contract ______ to her assistant by noon.','be sent','being sent','will send','has sent','ask that 後面用原形動詞；合約是「被寄出」，所以是 be sent。','被動語態'],
['002','The renovated lobby is ______ brighter than it was before.','noticeably','noticeable','notice','noticing','修飾比較級 brighter 要用副詞 noticeably（明顯地）。','詞性'],
['003','Customers ______ orders exceed €50 will receive free shipping.','whose','who','which','whom','後面接名詞 orders，表示「顧客的訂單」，用所有格 whose。','關係詞'],
['004','______ arriving at the plant, visitors must sign in at the security desk.','Upon','Into','Among','Toward','upon + V-ing 表示「一……就……」。','介系詞'],
['005','Mr. Dahl completed the entire inventory by ______.','himself','him','his','he','by oneself = 獨自完成。','代名詞'],
['006','The board will vote on the merger ______ all shareholders have been notified.','once','upon','later','soon','後面是完整子句，要用連接詞 once（一旦）。','連接詞'],
['007','Sales of portable heaters rose ______ during the unusually cold spring.','sharply','sharp','sharpen','sharpness','rose 是動詞，用副詞 sharply 修飾，表示大幅上升。','詞性'],
['008','The technician recommended ______ the filter every three months.','replacing','to replace','replace','replaced','recommend 後面直接接動名詞。','動名詞'],
['009','Not only ______ the deadline, but they also came in under budget.','did the contractors meet','the contractors met','the contractors did meet','met the contractors','Not only 放句首，主句要倒裝：did + 主詞 + 原形動詞。','倒裝'],
['010','The warranty is valid ______ the product has not been altered.','provided that','regardless of','in addition to','on behalf of','provided that = 只要、條件是，後面接子句；其他三個只能接名詞。','條件句'],
['011','The new policy applies to full-time and part-time employees ______.','alike','like','likely','likeness','A and B alike = A 和 B 都一樣。','字彙搭配'],
['012','Ms. Tran is highly ______ of the team’s efforts to cut waste.','appreciative','appreciation','appreciate','appreciably','is highly 後面要形容詞；be appreciative of = 感謝、賞識。','詞性'],
['013','The shuttle runs every fifteen minutes ______ peak hours.','during','while','when','among','peak hours 是名詞片語，用介系詞 during。','介系詞'],
['014','By the time the inspectors arrive, the crew ______ the wiring.','will have finished','finished','has finished','finishing','by the time + 現在式表示未來時間點，主句用未來完成式。','時態'],
['015','Any employee ______ to attend the seminar should notify a supervisor.','wishing','wishes','wished','wish','主要動詞是 should notify，所以這裡用現在分詞修飾 employee，等於 who wishes。','分詞'],
['016','We regret to inform you that the position has ______ been filled.','already','yet','still','soon','has already been filled = 已經補人了；yet 用在否定或疑問。','時態'],
['017','The hotel is conveniently ______ within walking distance of the station.','situated','situating','situation','situate','be situated = 位於。conveniently 修飾過去分詞 situated。','分詞'],
['018','The finance department has asked for a ______ of last quarter’s travel costs.','breakdown','breakthrough','breakup','breakage','breakdown of costs = 費用明細；breakthrough 是突破。','字彙搭配'],
['019','Due to ______ demand, the theater has added two more performances.','overwhelming','overwhelmed','overwhelm','overwhelmingly','需求「多到招架不住」，用主動意味的 overwhelming 修飾 demand。','詞性'],
['020','The editor made only ______ changes to the manuscript, so it was ready for print within a day.','minor','minority','eventual','mutual','一天就能付印，表示只有小幅修改 minor changes。','字彙搭配'],
['021','Please ______ the enclosed form and return it in the prepaid envelope.','complete','compete','complement','comply','complete a form = 填好表格；comply 要接 with。','字彙搭配'],
['022','Rent payments must be received ______ the fifth day of each month.','no later than','as well as','as far as','rather than','no later than = 最晚不超過。','字彙搭配'],
['023','______ its small size, the scanner processes forty pages a minute.','Despite','Although','Even','Nevertheless','its small size 是名詞片語，用 Despite；Although 要接子句。','連接詞'],
['024','The committee is made up of members from ______ department.','every','all','several','most','department 是單數，只有 every 能接單數名詞。','限定詞'],
['025','Of the four proposals, Ms. Lin’s was the ______.','most persuasive','more persuasive','persuasively','persuade','四個之中最……，用最高級。','比較級'],
['026','Passengers are reminded to keep their boarding passes with them ______.','at all times','by the time','from time','all the times','at all times = 隨時。','字彙搭配'],
['027','The factory has reduced its water use ______ nearly thirty percent.','by','at','on','with','reduce ... by 30% 表示「減少了」三成，by 表示差距。','介系詞'],
['028','Had the shipment been labeled correctly, it ______ to the wrong branch.','would not have gone','will not go','had not gone','does not go','Had + 主詞 + p.p. 是省略 if 的過去假設，主句用 would have p.p.。','條件句'],
['029','The survey results will be kept strictly ______.','confidential','confident','confidentially','confidence','keep + 受詞 + 形容詞的被動；confidential 是保密，confident 是有自信。','詞性'],
['030','Mr. Osei has ______ experience managing overseas accounts.','extensive','extent','extensively','extend','修飾名詞 experience 用形容詞 extensive（豐富的）。','詞性'],
['031','The new software makes it easier ______ expense reports.','to submit','submitting','submitted','submission','make it + 形容詞 + to V，it 是虛受詞。','不定詞'],
['032','Only employees with a valid badge are ______ to enter the laboratory.','authorized','authorizing','authority','authorization','be authorized to V = 獲准做某事。','被動語態'],
['033','Interest in the workshop was so great ______ a second session was scheduled.','that','than','as','which','so + 形容詞 + that = 如此……以致於……。','連接詞'],
['034','The museum’s east wing, ______ was damaged in the storm, will reopen in May.','which','that','where','what','逗號後的補充子句用 which，不能用 that。','關係詞'],
['035','Ms. Keller will ______ the role of regional director in January.','assume','presume','consume','assure','assume a role = 接任職務。','字彙搭配'],
['036','The company offers ______ rates to customers who book in advance.','discounted','discounting','to discount','discounts','價格是「被打折的」，用過去分詞 discounted。','分詞'],
['037','Neither the manager nor the assistants ______ aware of the schedule change.','were','was','is','being','neither A nor B 的動詞跟靠近的 B 一致，assistants 是複數。','主詞動詞一致'],
['038','Please handle the glass panels with ______.','care','careful','carefully','cared','with 後面接名詞；with care = carefully。','詞性'],
['039','The deadline is approaching, ______ the team is confident that it will finish on time.','yet','nor','unless','or','前後語意轉折，yet = but。','連接詞'],
['040','The restaurant’s menu changes ______, depending on which ingredients are in season.','frequently','frequent','frequency','frequented','changes 在這裡是動詞，用副詞修飾。','詞性'],
['041','______ who has purchased the older model may exchange it for store credit.','Anyone','Whoever','Those','Others','has 是單數，用 Anyone who；Those who 要接 have；Whoever 不能再加 who。','代名詞'],
['042','Mr. Abbas spoke ______ on behalf of the small-business owners.','persuasively','persuasive','persuasion','persuade','spoke 是動詞，用副詞修飾。','詞性'],
['043','The printer will be out of service ______ further notice.','until','by','since','during','until further notice = 直到另行通知，是公告常見用語。','介系詞'],
['044','The two companies signed a ______ beneficial agreement.','mutually','mutual','mutuality','more mutual','修飾形容詞 beneficial 用副詞；mutually beneficial = 互惠的。','詞性'],
['045','The marketing plan needs ______ before it is shown to the client.','revising','revise','revises','to revise','need + V-ing 帶有被動意思，等於 needs to be revised。','動名詞'],
['046','The outlet store sells last season’s items at a ______ of their original price.','fraction','faction','friction','function','at a fraction of the price = 只要原價的一小部分。','字彙搭配'],
['047','All of the equipment ______ inspected twice a year.','is','are','have','being','equipment 不可數，用單數動詞 is。','主詞動詞一致'],
['048','The speaker’s remarks were brief ______ informative.','but','so','nor','than','簡短「但」內容豐富，兩個形容詞用 but 連接。','連接詞'],
['049','Employees may work from home ______ they have a stable Internet connection.','as long as','as well as','such as','in case of','as long as + 子句 = 只要。','條件句'],
['050','The architect ______ designed the city library will speak on Thursday.','who','whose','whom','which','先行詞是人，在子句裡當主詞，用 who。','關係詞'],
['051','The cost of the repairs was ______ higher than we had estimated.','slightly','slight','slighted','slightest','修飾比較級 higher 用副詞 slightly。','比較級'],
['052','If the parcel ______ by Friday, please call our help desk.','has not arrived','will not arrive','would not arrive','not arriving','if 條件子句用現在式或現在完成式代替未來，不用 will。','條件句'],
['053','The store manager is in charge of ______ new cashiers.','training','train','trained','trains','of 後面接動名詞 training。','動名詞'],
['054','Due to road work, drivers should take an ______ route to the airport.','alternate','alternately','alternation','alternated','修飾名詞 route 用形容詞；alternate route = 替代路線。','詞性'],
['055','The clerk could not find any record ______ the reservation.','of','to','at','by','a record of something = 某事的紀錄。','介系詞'],
['056','The seminar was ______ informative that several attendees asked for the slides.','so','such','very','too','so + 形容詞 + that；such 後面要接名詞。','連接詞'],
['057','Mr. Ito’s flight was canceled, so he joined the meeting ______.','remotely','remote','remoteness','remotest','修飾動詞 joined 用副詞 remotely（遠端地）。','詞性'],
['058','The firm plans to ______ into two new markets next year.','expand','expend','expose','explain','expand into a market = 拓展到新市場；expend 是花費。','字彙搭配'],
['059','______ the new ventilation system was installed, air quality in the workshop has improved.','Since','Until','Unless','While','主句是現在完成式，since + 過去式表示「自從」。','時態'],
['060','Applicants must have at least three years of ______ work experience.','relevant','relevantly','relevance','relate','修飾名詞片語 work experience 用形容詞。','詞性'],
['061','The results of the audit were ______ with the accountant’s own findings.','consistent','consisting','consistently','consist','be consistent with = 與……一致。','詞性'],
['062','Ms. Novak prefers to respond to complaints in person ______ by e-mail.','rather than','in spite of','even though','as soon as','prefer A rather than B，A 和 B 都是方式（in person／by e-mail）。','連接詞'],
['063','The contract will be renewed automatically unless ______ party objects in writing.','either','both','all','few','party 是單數；either party = 任何一方。','限定詞'],
['064','The cafeteria will close early ______ the staff meeting.','because of','because','in order','so that','the staff meeting 是名詞片語，用 because of。','連接詞'],
['065','The ______ of the old bridge took longer than the engineers had predicted.','restoration','restore','restorative','restored','The ... of 中間要名詞 restoration（修復）。','詞性'],
['066','Our representatives are available to ______ any questions you may have.','address','respond','reply','talk','address a question = 處理問題，直接接受詞；respond 和 reply 要加 to。','字彙搭配'],
['067','New recruits ______ a two-week orientation before starting their regular duties.','undergo','underline','undermine','underlie','undergo training = 接受訓練；undermine 是破壞。','字彙搭配'],
['068','______ of the rooms in the east building has its own balcony.','Each','All','Both','Most','動詞 has 是單數，只有 Each of 接單數動詞。','主詞動詞一致'],
['069','The orchestra’s performance was met with ______ applause.','enthusiastic','enthusiast','enthusiastically','enthuse','修飾名詞 applause 用形容詞。','詞性'],
['070','The city council approved the plan ______ several residents raised concerns about noise.','even though','in spite of','regardless of','as well as','後面是完整子句，用 even though；其他三個接名詞。','連接詞'],
['071','The consultant’s report identified several areas ______ costs could be lowered.','where','which','what','whom','後面句子完整，用關係副詞 where = in which。','關係詞'],
['072','Tickets are nonrefundable; they may, ______, be transferred to another person.','however','although','despite','whereas','兩邊有逗號的插入位置只能放副詞 however。','連接詞'],
['073','The board praised Ms. Rossi for her ______ to detail.','attention','attentive','attend','attentively','her 後面要名詞；attention to detail = 注重細節。','詞性'],
['074','The company has ______ to announce who will lead the new division.','yet','already','ever','soon','have yet to V = 還沒有做某事。','時態'],
['075','The package was sent to an ______ address and returned to the warehouse.','incomplete','incompletely','incompletion','incompleteness','修飾名詞 address 用形容詞。','詞性'],
['076','Workers ______ the night shift receive additional pay.','on','among','into','onto','on the night shift = 上夜班的。','介系詞'],
['077','The manual explains how to ______ the machine if it overheats.','shut down','run out','take after','fall behind','shut down = 關機；take after 是長得像。','字彙搭配'],
['078','The longer the project is delayed, the ______ it will cost.','more','most','much','many','the + 比較級, the + 比較級 = 越……越……。','比較級'],
['079','Having ______ the figures twice, the accountant signed the statement.','checked','check','checking','checks','Having + p.p. 表示先完成的動作。','分詞'],
['080','The gallery will display works by local artists, many of ______ are still students.','whom','who','them','which','介系詞 of 後面指人用 whom；用 them 會讓兩個句子沒有連接。','關係詞']
];

// Blank n in the text belongs to row n. [correct, wrong, wrong, wrong, explanation, skill]; "S" marks the sentence question.
export const PART6_SETS=[
{id:'parking',title:'Parking garage repairs',docs:[['Memo',`To: All Brightwell Tower tenants
From: Building Management
Subject: Parking garage

The lower level of the parking garage will be closed from March 3 to March 14 while the drainage system is (1) ______. During this period, tenants with lower-level permits may park in the outdoor lot on Fenton Street at no charge. (2) ______. Please display it on your dashboard at all times.

We expect the work to be completed on schedule. (3) ______, heavy rain could cause a short delay. If the reopening date changes, we will notify tenants (4) ______ e-mail and post a notice in the lobby.`]],qs:[
['replaced','replacing','replacement','replaces','系統是「被更換」，while the system is replaced。','被動語態'],
['S','A temporary pass is available at the front desk.','The lot was sold to a private company last year.','Lower-level permits will cost more next year.','The drainage system was installed ten years ago.','下一句說 display it on your dashboard，it 要指能放在儀表板的東西，也就是臨時停車證。','句子插入'],
['However','Therefore','For example','Similarly','前句說會準時，後句說可能延誤，語氣轉折。','段落轉折'],
['by','on','to','from','by e-mail = 用電子郵件。','介系詞']]},
{id:'subscription',title:'Magazine renewal letter',docs:[['Letter',`Dear Mr. Falk,

Your subscription to Coastal Gardening will end with the May issue. We hope you have enjoyed our articles as much as we have enjoyed (1) ______ them.

If you renew before April 30, you will receive two additional issues free of charge. (2) ______. Simply return the enclosed card or visit our Web site.

Beginning in June, every issue will include a special section on container plants, (3) ______ was requested by many of our readers. We are certain that you will find it useful, (4) ______ you have a large garden or a small balcony.

Sincerely,
Ines Marchetti, Circulation Manager`]],qs:[
['producing','produce','produced','to produce','enjoy 後面接動名詞。','動名詞'],
['S','Renewing takes only a few minutes.','We are sorry that you canceled your order.','The May issue has already sold out.','Our office will be closed in April.','下一句 Simply return the card... 說明做法很簡單，前面接「續訂只要幾分鐘」最順。','句子插入'],
['which','that','it','what','逗號後補充說明前面的專欄，用 which。','關係詞'],
['whether','either','unless','although','whether A or B = 不論 A 還是 B。','連接詞']]},
{id:'bakery',title:'A bakery opens its second shop',docs:[['Article',`LINDFORD (October 9) — Hanley’s Bakery, a downtown favorite for more than twenty years, will open a second location next month. The new shop, on Garrison Avenue, will be nearly twice as (1) ______ as the original and will include seating for forty customers.

Owner Petra Hanley said the decision was not made (2) ______. “We looked at the numbers for three years before we signed the lease,” she explained. (3) ______. “People were lining up outside in the rain,” she said.

The new location will (4) ______ around fifteen people, most of them from the neighborhood. Interested applicants can find details on the bakery’s Web site.`]],qs:[
['large','larger','largest','largely','as + 原級形容詞 + as。','比較級'],
['quickly','quick','quicker','quickness','修飾動詞 was made 用副詞。','詞性'],
['S','What finally convinced her was the crowd on weekend mornings.','The original shop will close at the end of the year.','She has never worked in a bakery before.','Rain is expected again next weekend.','後面引用說客人冒雨排隊，前面應該提到人潮。','句子插入'],
['employ','employs','employing','be employed','will + 原形動詞；店「雇用」人，用主動。','時態']]},
{id:'conference-room',title:'New room booking system',docs:[['E-mail',`To: All staff
From: Joon Baek, Office Services
Subject: Booking meeting rooms

Starting Monday, meeting rooms must be reserved through the new online calendar. Paper sign-up sheets will no longer be (1) ______.

To make a reservation, log in with your employee number, select a room, and choose a time. You will receive a confirmation message (2) ______. If you do not see it within five minutes, please check your spam folder.

(3) ______. A room that is still empty fifteen minutes after the start time will be released to other staff. We ask, therefore, that you cancel any booking you do not (4) ______ to use.`]],qs:[
['accepted','accepting','acceptable to','acceptance','紙本登記表「不再被接受」，用被動。','被動語態'],
['shortly','shorten','short','shortage','receive 是動詞，用副詞 shortly（很快）。','詞性'],
['S','Please also remember to arrive on time.','The old calendar was popular with staff.','Employee numbers are printed on your badge.','The meeting rooms were painted last month.','下一句講十五分鐘沒人就釋出，前面提醒準時最合理。','句子插入'],
['intend','pretend','extend','attend','intend to use = 打算使用。','字彙搭配']]},
{id:'recall',title:'Kettle recall notice',docs:[['Notice',`NOTICE TO CUSTOMERS

Orwell Home is voluntarily recalling its SteamLine 200 electric kettle. In a small number of cases, the handle may become loose (1) ______ repeated use. No injuries have been reported.

The recall affects kettles (2) ______ between January and June of this year. The production date is printed on the base. (3) ______.

Customers who own an affected kettle should stop using it immediately and return it to any Orwell Home store. You may choose a replacement or a full refund. A receipt is not (4) ______. We apologize for the inconvenience and thank you for your cooperation.`]],qs:[
['after','while','because','although','repeated use 是名詞片語，用介系詞 after。','介系詞'],
['manufactured','manufacturing','manufacture','were manufactured','affects 已是主要動詞，用過去分詞修飾 kettles。','分詞'],
['S','Products made in other months are not affected.','The kettle comes in three colors.','Stores will be closed on public holidays.','Our new model will be released soon.','前面說明受影響的月份和查日期的方法，接著說其他月份不受影響。','句子插入'],
['necessary','necessarily','necessity','necessitate','is not 後面用形容詞當補語。','詞性']]},
{id:'volunteer',title:'Thank-you message to volunteers',docs:[['E-mail',`Dear volunteers,

Thank you for making this year’s Riverside Cleanup our most successful (1) ______. More than 180 people took part, and together we removed over two tons of waste from the riverbank.

(2) ______. A selection will appear on our Web site next week. If you would prefer not to be shown, please let us know by Friday.

We are already planning next year’s event and would welcome your suggestions. A short survey is attached; it should take (3) ______ more than five minutes. (4) ______ who complete it will be entered in a drawing for a picnic basket.

Warm regards,
Amara Diallo`]],qs:[
['yet','still','already','ever since','最高級 + yet = 到目前為止最……的。','字彙搭配'],
['S','Our photographer took many pictures during the day.','The river is about forty kilometers long.','The event was canceled because of the weather.','Waste collection takes place every Tuesday.','下一句 a selection will appear... 和 not to be shown 指的是照片。','句子插入'],
['no','not','none','nothing','no more than = 不超過。','限定詞'],
['Those','They','Whoever','Anyone','complete 是複數動詞，用 Those who。','代名詞']]},
{id:'hotel-policy',title:'Late checkout information',docs:[['Web page',`LATE CHECKOUT AT THE ALDER HOTEL

Our standard checkout time is 11:00 A.M. Guests who need more time may request a late checkout, (1) ______ to availability. Requests should be made at the front desk no later than 8:00 P.M. on the evening before (2) ______.

A fee of $25 applies to checkouts between 11:00 A.M. and 2:00 P.M. (3) ______. Members of our rewards program are exempt from both charges.

If your room is not available for a late checkout, you are welcome to leave your luggage with us and (4) ______ use of the garden lounge until your departure.`]],qs:[
['subject','subjective','subjected','subjecting','subject to availability = 視是否有空房而定。','字彙搭配'],
['departure','depart','departed','departs','before 後面接名詞 departure。','詞性'],
['S','After 2:00 P.M., the full nightly rate will be charged.','Breakfast is served in the dining room.','The front desk is open twenty-four hours a day.','The hotel was built in 1964.','後面說 both charges，代表前面講了兩種收費。','句子插入'],
['make','do','take','give','make use of = 使用。','字彙搭配']]},
{id:'job-offer',title:'A job offer',docs:[['Letter',`Dear Ms. Sorensen,

We are pleased to offer you the position of assistant buyer at Tolland Fabrics. The interview panel was particularly (1) ______ by your knowledge of sustainable materials.

Your starting date will be September 1. On your first day, please report to Human Resources, (2) ______ you will receive your identification card and a tour of the building. (3) ______.

Please sign the enclosed agreement and return it by August 10. If we have not received it by then, we will assume that you have (4) ______ the offer.

Yours sincerely,
Gareth Pugh`]],qs:[
['impressed','impressive','impressing','impression','人「感到印象深刻」，be impressed by。','分詞'],
['where','which','when','whose','指人資部門這個地點，用 where。','關係詞'],
['S','Your manager, Ms. Adeyemi, will then show you to your desk.','The position has been open since last year.','We will interview three more candidates.','Sustainable fabrics are becoming more expensive.','then 接在「領證、參觀」之後，按照第一天的順序。','句子插入'],
['declined','accepted','delivered','extended','沒有收到簽回的合約，就當作婉拒 declined。','字彙搭配']]},
{id:'library-app',title:'City library launches an app',docs:[['Press release',`FOR IMMEDIATE RELEASE

The Marlow City Library has launched a free mobile application that allows members to search the catalog, renew loans, and reserve study rooms. The app was developed (1) ______ a team of students at Marlow Technical College.

“Our members had been asking for this for years,” said head librarian Dina Farouk. (2) ______, the library’s Web site was difficult to use on a small screen.

The app is available now for all major phones. (3) ______. Members who do not own a smartphone can continue to use the self-service machines, which will remain in (4) ______ at all branches.`]],qs:[
['by','into','until','of','被動語態用 by 表示動作者。','被動語態'],
['Previously','Instead','Otherwise','Accordingly','說明有 App 以前的情況，用 Previously。','段落銜接'],
['S','To log in, users need only their library card number.','The college was founded in 1950.','Study rooms are no longer available.','The library is looking for a new head librarian.','前面說可以下載，接著說明怎麼登入最順。','句子插入'],
['operation','operate','operational','operator','remain in operation = 繼續運作。','詞性']]},
{id:'energy',title:'Saving energy at work',docs:[['Newsletter',`GREEN CORNER

Last year, our offices spent eleven percent less on electricity than the year before. This improvement is (1) ______ the result of small changes in daily habits. Staff now switch off monitors at night, and the heating is lowered on weekends.

There is still more we can do. (2) ______. Closing the blinds on sunny afternoons, (3) ______, keeps rooms cool without air conditioning.

If you have an idea for saving energy, send it to the Green Team. The best suggestion each month will be (4) ______ in this newsletter, and its author will receive a gift card.`]],qs:[
['largely','large','larger','largest','修飾 the result of，用副詞 largely（主要是）。','詞性'],
['S','Some of the easiest steps cost nothing at all.','Electricity prices were lower ten years ago.','The Green Team has decided to stop its work.','Air conditioning was installed in every room.','後面舉拉百葉窗的例子，是不花錢的簡單做法。','句子插入'],
['for instance','in contrast','as a result','even so','後句是前句的例子。','段落銜接'],
['featured','featuring','feature','features','建議「被刊登」，will be + p.p.。','被動語態']]}
];

// Questions: [type, stem, correct, wrong, wrong, wrong, explanation, [quotes from the passage]].
export const PART7_SETS=[
{id:'chat-samples',title:'Text-message chain',docs:[['Text-message chain',`Rosa Lind (9:42 A.M.)
Hi, Tomas. I’m at the Verano Hotel with the fabric samples, but the client isn’t here.

Tomas Beck (9:44 A.M.)
Really? The meeting is at ten in the Orchid Room, on the second floor.

Rosa Lind (9:45 A.M.)
I’m on the second floor now. There’s a wedding party setting up in that room.

Tomas Beck (9:46 A.M.)
Let me call the front desk.

Tomas Beck (9:51 A.M.)
They moved us to the Fern Room, next to the lobby. The client was told when she checked in this morning.

Rosa Lind (9:52 A.M.)
That explains it. Heading down now.`]],qs:[
['infer','At 9:52 A.M., what does Ms. Lind most likely mean when she writes, “That explains it”?','She understands why the client was not there.','She knows why the samples were late.','She agrees that the hotel is too crowded.','She has read the instructions for the meeting.','她原本不懂客戶為什麼沒出現；知道換了房間、客戶早就收到通知後才明白。',['the client isn’t here','The client was told when she checked in this morning.']],
['detail','Where will the meeting take place?','In the Fern Room','In the Orchid Room','At the front desk','In Mr. Beck’s office','飯店把會議改到大廳旁的 Fern Room。',['They moved us to the Fern Room, next to the lobby.']]]},
{id:'notice-pool',title:'Notice at a fitness center',docs:[['Notice',`ATTENTION, MEMBERS

The swimming pool at Kestrel Fitness will be closed for its yearly inspection from Monday, June 8, through Wednesday, June 10. The gym, sauna, and café will keep their usual hours.

During the closure, members may swim at our Holt Road branch by showing their Kestrel card at reception. Please note that Holt Road does not provide towels, so bring your own.

Evening water-exercise classes scheduled for those three days will not be held. Participants will automatically receive a credit on their next monthly bill.`]],qs:[
['detail','What are members who swim at Holt Road advised to do?','Bring their own towels','Reserve a lane in advance','Pay an additional fee','Arrive before the evening','Holt Road 不提供毛巾，要自備。',['Holt Road does not provide towels, so bring your own']],
['detail','What will happen to people enrolled in the canceled classes?','They will be charged less next month.','They will be moved to morning classes.','They will attend class at Holt Road.','They will receive a free café voucher.','receive a credit on the next bill = 下個月帳單會少收錢。',['Participants will automatically receive a credit on their next monthly bill.']]]},
{id:'ad-movers',title:'Advertisement for a moving company',docs:[['Advertisement',`SWIFT & STEADY OFFICE MOVERS

Moving your business should not mean losing a week of work. We pack on Friday evening, move on Saturday, and have your desks and computers ready by Monday morning.

• Free visit and written estimate
• Reusable plastic crates, so there are no cardboard boxes to throw away
• Insurance included in every quote

Mention this advertisement before August 31 and we will store up to ten crates for one month at no cost. We serve businesses within 80 kilometers of Port Alden. We regret that we do not handle private homes.`]],qs:[
['infer','What does the company emphasize about its service?','It causes little interruption to work.','It is the cheapest in Port Alden.','It has operated for many years.','It is available every day of the week.','第一段強調週五打包、週一就能上班，不會耽誤一週工作。',['Moving your business should not mean losing a week of work.']],
['detail','What can customers receive by mentioning the advertisement?','Free storage for a limited time','A reduced price for full insurance','Free cardboard boxes','A second estimate','可以免費寄放最多十個箱子一個月。',['we will store up to ten crates for one month at no cost']]]},
{id:'invoice-print',title:'Invoice',docs:[['Invoice',`BLUE HARBOR PRINTING — INVOICE 20718

Bill to: Castellan Dental Clinic
Order date: April 2        Delivery date: April 9

Appointment cards (1,000)            $60.00
Folded brochures (500)               $210.00
Window sign (1)                      $95.00
Rush charge                          waived
Delivery                             $15.00
TOTAL                                $380.00

Payment is due within 30 days of delivery. A 2 percent discount applies to invoices paid within 10 days of delivery.

Note: The brochures were reprinted at our expense because of a color error in the first batch. Thank you for your patience.`]],qs:[
['infer','What is suggested about the brochures?','They were printed incorrectly at first.','They were delivered to the wrong clinic.','They were ordered after the window sign.','They cost more than originally quoted.','第一批顏色有錯，由印刷廠自費重印。',['The brochures were reprinted at our expense because of a color error in the first batch.']],
['time','By what date must the clinic pay to receive the discount?','April 19','April 12','April 30','May 9','4 月 9 日送達，10 天內付款才有折扣，也就是 4 月 19 日前。',['Delivery date: April 9','invoices paid within 10 days of delivery']]]},
{id:'memo-dress',title:'Memo about a photo day',docs:[['Memo',`To: Customer-facing staff
From: Leila Haddad, Communications
Date: February 11

A photographer will visit our Dunmore office on February 18 to take new pictures for the company Web site. Each person will need about five minutes. A sign-up sheet is on the door of Room 6; please choose a time by the end of this week.

Solid colors work best on camera, so please avoid stripes and small patterns. If you were hired within the last three months, your badge photo is recent enough to use, and you do not need to take part.

Staff at other branches will be photographed in March.`]],qs:[
['main','What is the purpose of the memo?','To prepare staff for a photo session','To introduce a new dress code','To announce a change of Web site address','To welcome newly hired employees','整篇在說明拍照的時間、登記方式和穿著建議。',['A photographer will visit our Dunmore office on February 18']],
['infer','Who does NOT need to sign up for a time?','A Dunmore receptionist hired in January','A Dunmore sales agent hired two years ago','A Dunmore clerk who dislikes stripes','A Dunmore cashier with an old badge photo','三個月內到職的人可以用識別證照片；備忘錄是 2 月 11 日，1 月到職符合。',['If you were hired within the last three months','you do not need to take part']]]},

{id:'email-catering',title:'E-mail about a catering order',docs:[['E-mail',`From: Noor Rahman
To: orders@greentablecatering.example
Subject: Order 5521
Date: May 6

Hello,

I am writing about the lunch order I placed for our staff training day on May 14. I originally asked for 40 sandwich boxes. Since then, eight more people have registered, so I would like to increase the order accordingly. Please make six of the additional boxes vegetarian.

I would also like to know whether you can deliver half an hour earlier than we agreed. The morning session will now finish at 11:45, and we would like the food to be on the tables by then. The original delivery time was noon.

Finally, could you send the revised invoice to our accounts department rather than to me? The address is accounts@lyndenlabs.example.

Thank you,
Noor Rahman`]],qs:[
['main','Why did Ms. Rahman write the e-mail?','To make changes to an existing order','To complain about a delivery that came late','To ask for a list of menu items','To cancel a training event','她要加量、改送達時間、改寄發票，都是修改原訂單。',['I would like to increase the order accordingly']],
['number','How many boxes does Ms. Rahman need in total?','48','40','46','54','原本 40 盒，多 8 人，共 48 盒；六盒素食包含在加量裡。',['I originally asked for 40 sandwich boxes.','eight more people have registered']],
['time','What delivery time does Ms. Rahman request?','11:30 A.M.','11:45 A.M.','12:00 noon','12:30 P.M.','原訂中午，提早半小時就是 11:30；11:45 是上午場結束時間。',['deliver half an hour earlier than we agreed','The original delivery time was noon.']]]},
{id:'web-museum',title:'Museum membership page',docs:[['Web page',`TAMSIN MARITIME MUSEUM — MEMBERSHIP

Join today and enjoy a full year of free admission.

INDIVIDUAL ($45): Free entry for one adult and a 10 percent discount in the museum shop.
HOUSEHOLD ($80): Free entry for two adults and up to four children, plus the shop discount.
PATRON ($150): All household benefits, plus invitations to exhibition previews and one guided boat tour for two.

Members of all levels receive our quarterly magazine by mail. Student memberships are available at half the individual price; proof of enrollment is required.

Memberships begin on the day of purchase and cannot be refunded. If you bought a regular ticket today, bring it to the information desk before you leave, and its price will be taken off your membership fee.`]],qs:[
['detail','What is available only to patron members?','Entry to exhibition previews','A ten percent discount in the shop','A quarterly magazine','Free entry for children','展覽預覽只列在 PATRON；雜誌是所有會員都有。',['All household benefits, plus invitations to exhibition previews']],
['number','How much does a student membership cost?','$22.50','$40.00','$45.00','$75.00','是個人會員 45 美元的一半。',['INDIVIDUAL ($45)','Student memberships are available at half the individual price']],
['infer','What is indicated about regular tickets?','Their cost can be applied to a membership.','They can be exchanged at the museum shop.','They are valid for one year.','They are sold only at the information desk.','當天買的票，票價可以抵會員費。',['its price will be taken off your membership fee']]]},
{id:'article-ferry',title:'Article about a ferry route',docs:[['Article',`Ferry Service Returns to Elder Bay

ELDER BAY (July 2) — For the first time in nine years, visitors will be able to reach Elder Bay by water. Norvik Lines will begin daily service from Carrow on July 20, using a 120-seat electric vessel.

The previous route ended when the wooden pier was judged unsafe. The town finished building a concrete replacement in April, with two-thirds of the cost covered by a regional transportation grant.

Shop owners are optimistic. “The drive around the bay takes ninety minutes, and people get tired of it,” said Colm Reyes, who runs a bookstore near the harbor. “The boat takes twenty-five.” Mr. Reyes plans to stay open two hours later on summer evenings.

Tickets go on sale July 10. Residents of Elder Bay will pay a reduced fare all year.`]],qs:[
['detail','Why did the earlier ferry service stop?','The pier was no longer safe.','The vessel was too small.','Few residents of the town used it.','A grant was not approved.','舊碼頭被判定不安全，航線才停駛。',['The previous route ended when the wooden pier was judged unsafe.']],
['infer','What does Mr. Reyes expect?','More customers in the evening','Higher costs for his store','A shorter summer season','Competition from new bookstores','他打算夏天晚上多開兩小時，代表預期晚上有更多客人。',['plans to stay open two hours later on summer evenings']],
['time','When can people first ride the new ferry?','On July 20','On July 2','On July 10','In April','7 月 20 日開航；7 月 10 日只是開始賣票。',['Norvik Lines will begin daily service from Carrow on July 20','Tickets go on sale July 10.']]]},
{id:'letter-tenant',title:'Letter to a tenant',docs:[['Letter',`Dear Ms. Whitcombe,

Thank you for reporting the leak beneath your kitchen sink. Our plumber, Mr. Sato, inspected it on Tuesday and tightened the connection as a temporary measure. However, the pipe itself is worn and must be replaced.

Mr. Sato can do the work on either Thursday morning or Friday afternoon. The water in your apartment will be off for about two hours. You do not have to be at home, as he can collect a key from my office, but please empty the cabinet under the sink beforehand.

Because the damage is the result of normal wear, you will not be billed. Please call me at 555-0142 to tell me which time you prefer.

Sincerely,
Edmund Hale
Property Manager, Rowan Court`]],qs:[
['detail','What is Ms. Whitcombe asked to do before the repair?','Clear out a cabinet','Turn off the water','Buy a new pipe','Leave a key with a neighbor','要先把水槽下的櫃子清空。',['please empty the cabinet under the sink beforehand']],
['vocab','The word “worn” in paragraph 1 is closest in meaning to','damaged by use','dressed in','missing','too narrow','後文說 normal wear（正常耗損），worn 是用舊了、磨損。',['the pipe itself is worn and must be replaced','the damage is the result of normal wear']],
['infer','What is indicated about the cost of the repair?','The tenant will not have to pay it.','It will be added to next month’s rent.','It depends on the day chosen.','It was paid on Tuesday.','you will not be billed = 不會向你收費。',['you will not be billed']]]},
{id:'instructions-coffee',title:'Instructions for an office coffee machine',docs:[['Instructions',`USING THE FONTE 3 COFFEE MACHINE

1. Check that the water tank is at least half full. Use filtered water only.
2. Place your cup on the tray and press the button for the size you want.
3. Wait until the light turns green before removing the cup.

CARE
Empty the tray at the end of each day. On Fridays, the last person to leave should run the cleaning cycle, which takes six minutes. Cleaning tablets are kept in the drawer to the left of the sink.

PROBLEMS
A yellow light means the machine needs more beans. A red light means it must be repaired; do not try to open the machine yourself. Switch it off, attach an “Out of Order” sign, and inform Mr. Jarvis in Facilities.`]],qs:[
['detail','What should be done once a week?','The cleaning cycle should be run.','The tray should be emptied.','The water filter should be replaced.','The beans should be ordered.','週五要跑清潔程序；盤子是每天倒。',['On Fridays, the last person to leave should run the cleaning cycle']],
['detail','What does a yellow light indicate?','Coffee beans should be added.','The drink is ready to be taken.','The tank is half full.','A repair is needed.','黃燈是缺豆子；綠燈是完成，紅燈是要維修。',['A yellow light means the machine needs more beans.']],
['detail','What are users told NOT to do?','Open the machine when the light is red','Fill the tank with filtered water only','Switch the machine off','Contact Facilities','紅燈時不要自己打開機器。',['do not try to open the machine yourself']]]},
{id:'form-feedback',title:'Customer comment form',docs:[['Comment form',`HALDEN RAIL — TELL US ABOUT YOUR JOURNEY

Name: Oskar Lindqvist
Train: 8:05 A.M., Halden to Fairmere        Date: November 12
Reason for travel: ☐ Leisure  ☒ Work  ☐ Other

Comments:
I take this train twice a week and it is normally excellent. On November 12, however, the heating in Car 4 was not working, and the temperature was close to freezing. Your conductor, Ms. Abara, handled the situation very well. She moved passengers to other cars, brought hot drinks, and apologized to everyone in person.

I am not asking for a refund. I would simply like to know that the car will be checked before the winter gets colder, and I hope that Ms. Abara’s supervisor will hear about her kindness.`]],qs:[
['infer','What is suggested about Mr. Lindqvist?','He travels regularly for his job.','He was riding the train for the first time.','He has complained to Halden Rail before.','He works for a heating company.','勾選 Work，又說一週搭兩次。',['☒ Work','I take this train twice a week and it is normally excellent.']],
['detail','What problem does he describe?','A train car was very cold.','A train arrived late.','A conductor was impolite.','A seat had been sold twice.','第四節車廂暖氣壞了，接近零度。',['the heating in Car 4 was not working']],
['detail','What does he want Halden Rail to do?','Inspect the car','Return his money','Offer more hot drinks','Add another morning train','他明說不要退款，只希望車廂檢查過。',['I would simply like to know that the car will be checked']]]},

{id:'article-remote',title:'Article about shared offices',docs:[['Article',`Small Towns, Shared Desks

When the shoe factory in Pell closed, its brick building stood empty for six years. — [1] — Today, it is full again, but the people inside are not making shoes. They are accountants, translators, and software designers who rent desks by the month.

The project, called The Last, was started by Agnes Moreau, a former factory manager. — [2] — She borrowed the money to install fast Internet, repaired the roof with the help of volunteers, and opened with just nine members. Now there are seventy-four.

“Many of our members used to spend two hours a day on the road to the city,” Ms. Moreau says. — [3] — According to a recent survey, members buy lunch in Pell three times a week on average, and two cafés have opened near the building since last spring.

Not everything has been smooth. The old windows let in cold air, and heating bills are high. — [4] — Ms. Moreau hopes to replace them next year with support from a national fund for historic buildings.`]],qs:[
['main','What is the article mainly about?','A new use for an old building','The history of shoemaking in Pell','A shortage of office workers','The cost of repairing cafés','舊鞋廠變成共享辦公室。',['Today, it is full again, but the people inside are not making shoes.']],
['detail','What is mentioned about Ms. Moreau?','She once worked at the factory.','She rents a desk to design software.','She lives in the city.','She owns two cafés.','她以前是工廠主管。',['Agnes Moreau, a former factory manager']],
['infer','What is suggested about local businesses?','They have benefited from the project.','They paid for most of the building’s new roof.','They have moved to the city.','They dislike the new members.','會員常在鎮上吃午餐，還新開了兩家咖啡館。',['two cafés have opened near the building since last spring']],
['insert','In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? “Now they spend that time, and their money, here.”','[3]','[1]','[2]','[4]','that time 指前一句每天通勤的兩小時，後面接在鎮上消費的調查。',['Many of our members used to spend two hours a day on the road to the city']]]},
{id:'chat-launch',title:'Online chat discussion',docs:[['Online chat',`Mina Castellanos (2:03 P.M.)
Thanks for joining. The trade fair opens in Lisbon in nine days. Where are we?

Dev Kapoor (2:04 P.M.)
The display stand arrived this morning. One side panel is scratched, but the supplier is sending another by courier tomorrow.

Mina Castellanos (2:05 P.M.)
Good. And the product catalogs?

Hanna Voss (2:07 P.M.)
The printer needs our final files by five o’clock today. I’m still waiting for the price list from Sales.

Mina Castellanos (2:08 P.M.)
That’s cutting it close. Dev, can you help?

Dev Kapoor (2:09 P.M.)
I have a meeting with Sales in ten minutes. I’ll get it from Mr. Oyelaran while I’m there and send it straight to Hanna.

Hanna Voss (2:10 P.M.)
Perfect. I only need twenty minutes to add it.

Mina Castellanos (2:12 P.M.)
Great. One last thing: only two of us have hotel rooms. Hanna, please book a third one near the fairgrounds today.`]],qs:[
['main','What are the writers mainly discussing?','Preparations for a trade fair','A complaint from a supplier','A new price policy','The results of a sales meeting','討論展位、型錄、住宿，都是參展準備。',['The trade fair opens in Lisbon in nine days.']],
['infer','At 2:08 P.M., what does Ms. Castellanos most likely mean when she writes, “That’s cutting it close”?','There is very little time left.','The catalog should be made shorter.','The printer is located nearby.','The prices are too low.','五點要交檔案，價目表卻還沒到，時間很趕。',['The printer needs our final files by five o’clock today.']],
['detail','What will Mr. Kapoor do next?','Obtain a document from a colleague','Repair a scratch on the display panel','Visit the printing company','Reserve a hotel room','他開會時會向業務部的 Oyelaran 拿價目表。',['I’ll get it from Mr. Oyelaran while I’m there']],
['infer','How many people will most likely travel to Lisbon?','Three','Two','Four','Nine','已有兩間房，還要再訂第三間。',['only two of us have hotel rooms','please book a third one']]]},
{id:'policy-travel',title:'Business travel policy',docs:[['Company policy',`VANTORO GROUP — TRAVEL EXPENSES (revised January)

Booking. Flights and trains must be booked through the travel desk at least fourteen days before departure. Tickets bought independently will be reimbursed only if the travel desk is closed or the trip is an emergency.

Meals. Staff may claim up to $55 per day. Receipts are required for any single meal over $20. If a client pays for a meal, reduce your claim for that day by $15.

Hotels. The limit is $160 per night, or $210 in the cities listed in Appendix B. Managers may approve a higher rate when a conference is held at the hotel itself.

Claims. Submit your form within ten working days of your return. Claims submitted later will be paid with the following month’s salary. Claims more than ninety days old will not be paid.`]],qs:[
['detail','When may employees be repaid for tickets they buy themselves?','When the trip is urgent','When the ticket costs less than $55','When a client requests the trip','When the flight is longer than fourteen hours','只有訂票櫃台沒開或緊急出差才可以。',['only if the travel desk is closed or the trip is an emergency']],
['number','What is the most an employee can claim for food on a day when a client pays for lunch?','$40','$15','$20','$55','每日上限 55 美元，客戶請一餐要減 15，剩 40。',['Staff may claim up to $55 per day.','reduce your claim for that day by $15']],
['infer','What is suggested about the cities in Appendix B?','Hotels there tend to be more expensive.','They are close to the main office.','Most client conferences are held there.','Staff must travel there by train.','那些城市的住宿上限比較高，代表房價較貴。',['The limit is $160 per night, or $210 in the cities listed in Appendix B.']],
['detail','What will happen to a claim submitted thirty working days after a trip?','It will be paid the next month.','It will be refused.','It will be reduced by $15.','It will be sent to a manager for approval.','超過十個工作天會併入下個月薪水；超過九十天才不付。',['Claims submitted later will be paid with the following month’s salary.']]]},
{id:'press-hospital',title:'Press release from a manufacturer',docs:[['Press release',`TARVO MEDICAL NAMES NEW HEAD OF DESIGN

HELMSTAD, March 16 — Tarvo Medical, a maker of hospital beds and examination tables, today announced that Dr. Yuki Arden will become its head of design on April 6. She succeeds Willem Prast, who is retiring after thirty-one years with the company.

Dr. Arden trained as a nurse before studying engineering. — [1] — At her previous employer, Celion, she led the team behind the Quiet Bed, whose motors are almost silent. The product won two industry awards and is now used in over 300 hospitals. — [2] —

“Good equipment should be invisible to the patient,” Dr. Arden said. “I learned that on night shifts, long before I learned to draw.” — [3] —

Mr. Prast will remain as an adviser until the end of June to ensure a smooth handover. — [4] — Tarvo, which employs 640 people, plans to introduce a new line of children’s beds in the autumn.`]],qs:[
['main','What is the purpose of the press release?','To announce an appointment','To advertise a new bed','To report on an award ceremony','To describe a company merger','宣布新的設計主管上任。',['Dr. Yuki Arden will become its head of design on April 6']],
['infer','What is suggested about Dr. Arden?','Her nursing experience influences her designs.','She worked with Mr. Prast on the Quiet Bed.','She founded Celion.','She will retire in June.','她說設計理念是在上夜班時學到的。',['Dr. Arden trained as a nurse before studying engineering.','I learned that on night shifts, long before I learned to draw.']],
['vocab','The word “smooth” in paragraph 4 is closest in meaning to','trouble-free','flat and even','well-mannered','quiet','a smooth handover = 順利的交接，沒有問題。',['to ensure a smooth handover']],
['insert','In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? “She says that this unusual background helps her understand what hospital staff need.”','[1]','[2]','[3]','[4]','this unusual background 指前一句「先當護理師再念工程」。',['Dr. Arden trained as a nurse before studying engineering.']]]},
{id:'email-venue',title:'E-mail about a delayed renovation',docs:[['E-mail',`To: Festival committee
From: Beatriz Nolan
Subject: Venue update
Date: August 19

Dear all,

I spoke with the manager of Corbett Hall this morning. The new stage lighting will not be ready until September 25, a week after our opening concert. — [1] — I therefore looked for alternatives, and there are two.

St. Brannock’s Church is free on our dates and has wonderful sound, but it seats only 180. We have already sold 230 tickets. — [2] — The college theater seats 400 and is available on the first night only. It would cost $300 more than Corbett Hall.

My recommendation is to hold the opening concert at the college and keep the remaining five concerts, which begin on September 26, at Corbett Hall as planned. — [3] — The manager there has offered to lower our rental fee by ten percent because of the trouble, and this would cover most of the extra cost.

I need to give the college an answer by Friday. — [4] — Please let me know your thoughts by Thursday noon.

Beatriz`]],qs:[
['detail','What problem does Ms. Nolan report?','A venue will not be ready in time.','Too few concert tickets have been sold.','A performer has canceled.','A rental fee has increased.','Corbett Hall 的燈光要到 9 月 25 日才好，比開幕音樂會晚一週。',['The new stage lighting will not be ready until September 25, a week after our opening concert.']],
['infer','Why is St. Brannock’s Church not suitable?','It does not have enough seats.','It is too expensive.','The quality of its sound is poor.','It is already booked.','教堂只有 180 個座位，已經賣了 230 張票。',['it seats only 180','We have already sold 230 tickets.']],
['number','How many concerts will the festival include?','Six','Two','Four','Five','開幕一場，加上其餘五場，共六場。',['hold the opening concert at the college and keep the remaining five concerts']],
['insert','In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? “That rules it out, unless we refund fifty people.”','[2]','[1]','[3]','[4]','180 個座位、已售 230 張，差的正好是 50 人。',['We have already sold 230 tickets.']]]},

{id:'d-workshop',title:'Workshop schedule and e-mail',docs:[['Schedule',`KIRBY BUSINESS CENTER — SPRING WORKSHOPS

Writing Clear Reports        April 4     Room 12     Instructor: P. Lam
Budgets Made Simple         April 11    Room 9      Instructor: S. Ivanova
Speaking with Confidence    April 18    Room 12     Instructor: R. Adomako
Managing Small Teams        April 25    Room 15     Instructor: P. Lam

All workshops run from 1:00 P.M. to 4:30 P.M. The fee is $70 per workshop. Register for three or more and pay $60 each. Room 15 has space for 14 people; all other rooms hold 30. Payment is due one week before each workshop.`],['E-mail',`To: Kirby Business Center
From: Lucia Brandt
Date: March 28
Subject: Registration

Hello,

I would like to register for every workshop except the one on budgets, since I took a similar course last year. I understand that the workshop on teams fills up quickly. If there is no space left, please put me on the waiting list and register me for the other two anyway.

I will be coming directly from work on April 18 and may arrive about fifteen minutes late. Would you kindly let the instructor know?

Many thanks,
Lucia Brandt`]],qs:[
['cross','How much will Ms. Brandt pay if she gets into all the workshops she wants?','$180','$120','$210','$240','四個工作坊扣掉預算課，剩三個；報三個以上每個 60 美元，共 180。',['I would like to register for every workshop except the one on budgets','Register for three or more and pay $60 each.']],
['cross','Who should be told that Ms. Brandt may be late?','R. Adomako','P. Lam','S. Ivanova','The center’s manager','4 月 18 日的講師是 R. Adomako。',['I will be coming directly from work on April 18 and may arrive about fifteen minutes late.','Speaking with Confidence    April 18    Room 12     Instructor: R. Adomako']],
['cross','What is most likely the reason that the workshop on teams fills up quickly?','It is held in a smaller room.','It is less expensive.','It is taught by two instructors.','It is offered on a weekend.','帶團隊的課在 Room 15，只能坐 14 人。',['Managing Small Teams        April 25    Room 15','Room 15 has space for 14 people']],
['detail','Why does Ms. Brandt not want to attend Budgets Made Simple?','She has already studied the topic.','She is busy on that day.','She thinks the fee is too expensive.','She has met the instructor.','她去年上過類似的課。',['since I took a similar course last year']],
['time','When must payment for Writing Clear Reports be received?','By March 28','By April 4','By April 11','By April 18','4 月 4 日上課，提前一週付款就是 3 月 28 日。',['Writing Clear Reports        April 4','Payment is due one week before each workshop.']]]},
{id:'d-review',title:'Product page and customer review',docs:[['Product page',`TREKLITE 40 BACKPACK — $118

• Holds 40 liters; weighs only 1.1 kilograms
• Padded sleeve for a laptop of up to 15 inches
• Rain cover stored in the bottom pocket
• Available in slate, moss, and rust
• Five-year guarantee on zippers and seams

Orders over $100 are shipped free. Returns are accepted within 60 days if the item is unused. To make a claim under the guarantee, send a photograph of the damage to care@treklite.example; you do not need to mail the bag.`],['Customer review',`★★★★☆  “Almost perfect”
Posted by Jonas W. on October 3

I bought the moss one in June for a three-week trip and have carried it nearly every day since. It is light, comfortable, and fits under an airplane seat. My 16-inch laptop does not fit in the sleeve, which I should have checked, so I carry it in the main section.

In September, the zipper on the front pocket broke. I followed the steps on the Web site, and a new bag was at my door four days later. I was even told to keep the old one, which my brother has repaired and now uses. That kind of service is rare. I would give five stars if the rain cover were a brighter color; it is hard to see at night.`]],qs:[
['cross','What did Jonas W. most likely do in September?','He e-mailed a picture of the broken zipper.','He mailed his damaged backpack to the company.','He bought a second backpack.','He repaired the zipper himself.','他照網站步驟申請保固，步驟就是寄損壞照片。',['I followed the steps on the Web site','send a photograph of the damage to care@treklite.example']],
['cross','What is indicated about the shipping of Jonas W.’s original order?','It was free of charge.','It took four days.','It was sent to his brother.','It was delayed until September.','背包 118 美元，超過 100 美元免運；四天是換貨的時間。',['TREKLITE 40 BACKPACK — $118','Orders over $100 are shipped free.']],
['cross','Why does the laptop not fit in the sleeve?','It is larger than the size listed.','The sleeve is already full of other things.','The sleeve was damaged.','The padding is too thick.','隔層最大 15 吋，他的是 16 吋。',['Padded sleeve for a laptop of up to 15 inches','My 16-inch laptop does not fit in the sleeve']],
['detail','What does Jonas W. dislike about the backpack?','The color of the rain cover','The weight of the bag','The number of pockets','The price','他說雨罩顏色不夠亮，晚上不容易看到。',['I would give five stars if the rain cover were a brighter color']],
['infer','What does Jonas W. praise most strongly?','The way the company handled his problem','The strength of the zippers and the seams','The choice of colors','The speed of the Web site','他說 That kind of service is rare。',['That kind of service is rare.']]]},
{id:'d-lease',title:'Advertisement and e-mail about office space',docs:[['Advertisement',`OFFICES TO LET — THE GRANARY, WEXTON

Unit A   Ground floor   55 square meters   $1,150 per month
Unit B   First floor     55 square meters   $1,020 per month
Unit C   First floor     80 square meters   $1,480 per month
Unit D   Second floor   110 square meters  $1,900 per month

Rent includes heating, water, and cleaning of shared areas. Electricity is billed separately. There is no elevator at present; one will be installed next spring. Two parking spaces come with Units C and D. Minimum lease: one year.
Contact: Fiona Teague, teague@wextonproperty.example`],['E-mail',`To: Fiona Teague
From: Marcus Oyelowo
Date: October 14
Subject: The Granary

Dear Ms. Teague,

Thank you for showing me around yesterday. The building has a great deal of character, and my colleagues loved the photos.

We are a team of six and would be comfortable in 55 square meters. As several of our clients have difficulty with stairs, only one of the units would work for us before the elevator is in place. We would like to take it from December 1.

I have two questions. First, could a parking space be added for an extra fee? Second, would the owner consider a six-month lease? We may need a larger office by next summer.

Kind regards,
Marcus Oyelowo`]],qs:[
['cross','Which unit does Mr. Oyelowo want to rent?','Unit A','Unit B','Unit C','Unit D','55 平方公尺又不用爬樓梯，只有一樓的 Unit A。',['Unit A   Ground floor   55 square meters','several of our clients have difficulty with stairs']],
['cross','What request does Mr. Oyelowo make that differs from the advertised terms?','A shorter lease','A lower rent','A later payment date','A separate water bill','廣告說最短一年，他想租六個月。',['Minimum lease: one year.','would the owner consider a six-month lease']],
['detail','What cost is NOT included in the rent?','Electricity','Heating','Water','Cleaning of shared areas','電費另計。',['Electricity is billed separately.']],
['infer','What did Mr. Oyelowo do on October 13?','He visited the building.','He signed a lease.','He met his clients.','He hired a sixth employee.','信是 10 月 14 日寫的，說 yesterday 參觀過。',['Date: October 14','Thank you for showing me around yesterday.']],
['vocab','In the e-mail, the word “character” in paragraph 1 is closest in meaning to','charm','a person in a story','a written symbol','honesty','形容建築 has a great deal of character，是有特色、有味道。',['The building has a great deal of character']]]},
{id:'d-delivery',title:'Notice and e-mail about a delivery change',docs:[['Notice',`PELLINGTON FARM BOXES — WINTER CHANGES

From December 1, delivery days will change as follows:

North district: Tuesday (was Monday)
East district: Wednesday (no change)
South district: Thursday (was Tuesday)
West district: Friday (was Thursday)

To change or skip a box, tell us by 6:00 P.M. two days before your delivery day. There will be no deliveries from December 24 to January 2. Customers who leave out their empty crates for collection will receive $1 off the next box.`],['E-mail',`To: Pellington Farm Boxes
From: Greta Simms
Date: December 7
Subject: My box this week

Hello,

I live on Alder Street and have ordered the medium vegetable box since the summer. I read that my delivery has moved from Tuesday to Thursday. That suits me, as I now work at home on Thursdays.

This week, though, I have guests, and I would like to change to the large box, just once. Please also leave out the mushrooms, because one of my guests is allergic to them.

By the way, I put out three crates last week, but only two were taken. Could the driver collect the other one this time?

Thank you,
Greta Simms`]],qs:[
['cross','In which district does Ms. Simms live?','South','North','East','West','只有南區是從週二改到週四。',['my delivery has moved from Tuesday to Thursday','South district: Thursday (was Tuesday)']],
['cross','By when must Ms. Simms request the large box?','Tuesday at 6:00 P.M.','Monday at 6:00 P.M.','Wednesday at 6:00 P.M.','Thursday at 6:00 P.M.','她是週四送貨，兩天前就是週二晚上六點。',['tell us by 6:00 P.M. two days before your delivery day','South district: Thursday']],
['detail','Why does Ms. Simms ask for no mushrooms?','A guest cannot eat them.','She already has some at home.','They were not fresh last time.','They are out of season.','客人對香菇過敏。',['one of my guests is allergic to them']],
['infer','What is indicated about Ms. Simms’s change to a large box?','It is for one delivery only.','It will begin in January.','It will save her money.','It was suggested by the driver.','just once = 只有這一次。',['I would like to change to the large box, just once']],
['detail','What does Ms. Simms want the driver to do?','Pick up an empty crate','Ring the doorbell','Leave the box with a neighbor','Arrive before noon','上週有一個空箱沒收走。',['Could the driver collect the other one this time?']]]},
{id:'d-award',title:'Article and letter about a design award',docs:[['Article',`Finalists Named for Regional Design Prize

The Ostrava Foundation has named four finalists for this year’s Everyday Design Prize, which honors useful objects that cost less than $50 to buy.

They are a folding step stool by Anton Reik; a water bottle with a built-in filter by Salma Idris; a lamp made from recycled fishing nets by the Coral Studio; and a set of labels for people with poor eyesight by Jude Fennimore.

The winner, chosen by a panel of five judges, will receive $10,000 and will be announced at a dinner on May 22. Visitors to the City Design Center can see all four objects from May 1 and vote for their favorite. The object with the most votes will win the separate Public Prize of $2,000.`],['Letter',`May 25

Dear Ms. Idris,

Congratulations once again. The judges were unanimous: your design solves a common problem simply and beautifully. It was also a pleasure to see you accept two awards on the same evening, something that has never happened before in the history of the prize.

As we discussed at the dinner, we would like to include your work in our traveling exhibition, which will visit six cities from September. Could you lend us three examples by August 1? We will pay for shipping and insurance.

I have enclosed a short agreement. Please sign and return one copy.

Yours sincerely,
Viktor Hale
Director, Ostrava Foundation`]],qs:[
['cross','What did Ms. Idris design?','A water bottle','A step stool','A lamp','A set of labels','文章列出她的作品是內建濾心的水瓶。',['a water bottle with a built-in filter by Salma Idris']],
['cross','How much prize money did Ms. Idris most likely receive?','$12,000','$2,000','$10,000','$14,000','她同晚拿兩個獎：評審獎 10,000 加公眾獎 2,000。',['you accept two awards on the same evening','will receive $10,000','the separate Public Prize of $2,000']],
['detail','What is a requirement for objects entered for the prize?','They must be inexpensive.','They must be made from recycled materials.','They must be sold in six cities.','They must be made by one person.','售價要低於 50 美元。',['useful objects that cost less than $50 to buy']],
['detail','What does Mr. Hale ask Ms. Idris to do?','Provide samples of her work','Pay for insurance','Give a speech in six different cities','Choose the next judges','請她八月一日前借出三件作品。',['Could you lend us three examples by August 1?']],
['vocab','In the letter, the word “unanimous” in paragraph 1 is closest in meaning to','in complete agreement','unknown to the public','very surprised','slow to decide','unanimous = 全體一致同意。',['The judges were unanimous']]]},

{id:'t-hotel',title:'Web page, e-mail, and reply about a group booking',docs:[['Web page',`LARKSPUR INN — MEETING PACKAGES

HALF DAY ($32 per person): Room for four hours, coffee, and one snack
FULL DAY ($48 per person): Room for eight hours, coffee, two snacks, and lunch
OVERNIGHT ($135 per person): Full Day package plus dinner, a guest room, and breakfast

Groups of 20 or more receive one free place. A projector is included; microphones are $25 a day. The Lake Room holds 24 people, and the Garden Room holds 50.`],['E-mail',`To: events@larkspurinn.example
From: Priya Menon, Dalby Insurance
Date: January 12
Subject: Meeting on February 20

Hello,

We would like to book a room for our annual planning meeting on February 20. There will be 22 of us. We will start at nine and finish at five, and we will need lunch but no guest rooms. Two members of the group cannot eat dairy products.

Our director has a soft voice, so we will also need one microphone. If possible, we would like a room with a view of the water.

Best wishes,
Priya Menon`],['E-mail',`To: Priya Menon
From: Callum Reid
Date: January 13
Subject: RE: Meeting on February 20

Dear Ms. Menon,

Thank you for your message. The room you would like is available on February 20, and I have reserved it for you until January 20. It looks directly onto the lake.

Our chef will prepare dairy-free dishes for two people. As a returning customer, you will not be charged for the microphone.

To confirm, please pay a deposit of $200 by January 20. The rest can be paid on the day.

Regards,
Callum Reid`]],qs:[
['cross','Which package will Ms. Menon’s group most likely choose?','Full Day','Half Day','Overnight','A combination of two packages','九點到五點是八小時、要午餐、不住宿，符合 Full Day。',['We will start at nine and finish at five, and we will need lunch but no guest rooms.','Room for eight hours, coffee, two snacks, and lunch']],
['cross','How many people will Dalby Insurance pay for?','21','20','22','24','22 人符合 20 人以上送一位，付 21 人。',['There will be 22 of us.','Groups of 20 or more receive one free place.']],
['cross','How much will the group save on equipment?','$25','$32','$48','$200','麥克風原本一天 25 美元，回覆說不收費。',['microphones are $25 a day','you will not be charged for the microphone']],
['infer','What is suggested about Dalby Insurance?','It has used the inn before.','It is located near the lake.','It will hold a second meeting.','It has 50 employees.','returning customer = 回頭客。',['As a returning customer']],
['detail','What must Ms. Menon do by January 20?','Make a partial payment','Send a complete list of guests','Choose a menu','Pay the full amount','要先付 200 美元訂金，其餘當天付。',['please pay a deposit of $200 by January 20']]]},
{id:'t-job',title:'Job posting, application, and interview schedule',docs:[['Job posting',`STORE MANAGER — FERNLEY BOOKS, EASTGATE BRANCH

Fernley Books is looking for a manager for its new Eastgate branch, opening in July.

Requirements:
• At least three years of retail experience, including one year supervising staff
• Good knowledge of stock-control software
• Willingness to work two weekends per month

A second language is an advantage. Send a résumé and the names of two references to jobs@fernleybooks.example by April 15.`],['E-mail',`To: jobs@fernleybooks.example
From: Tobias Renner
Date: April 9
Subject: Store manager, Eastgate

Dear Hiring Manager,

I would like to apply for the position at your Eastgate branch. I have worked in shops for six years, the last two as assistant manager at Quill & Co., where I lead a team of five and place all orders using StockPoint. I grew up speaking German and English.

My résumé is attached. My first reference is my current manager, Ms. Odile Kramer. I will send you the name of the second by the end of the week, as I am waiting for his permission.

I look forward to hearing from you.

Tobias Renner`],['Schedule',`INTERVIEWS — EASTGATE STORE MANAGER
Thursday, April 24, Head Office, Room 3

9:30    Carmen Diaz
10:15   Tobias Renner
11:00   Break
11:15   Ivy Colton
12:00   Samuel Achebe

Panel: Ms. Fernley, Mr. Dunn, Ms. Yoo
Note: Mr. Dunn must leave by 11:00. Ms. Pereira, who manages the Riverside branch, will replace him for the later interviews. Each candidate should present a five-minute plan for the opening week.`]],qs:[
['cross','What advantage does Mr. Renner have over the basic requirements?','He speaks two languages.','He has managed a branch in July.','He has worked for Fernley Books.','He can work every weekend.','第二語言是加分項，他會德語和英語。',['A second language is an advantage.','I grew up speaking German and English.']],
['cross','What was missing from Mr. Renner’s application on April 9?','The name of a second reference','A résumé','Proof of his experience in retail','His current employer’s name','要兩位推薦人，他當時只給了一位。',['the names of two references','I will send you the name of the second by the end of the week']],
['infer','What is StockPoint most likely?','Computer software','A bookstore','A training course','A delivery company','他用 StockPoint 下訂單，職缺要求庫存軟體能力。',['place all orders using StockPoint','Good knowledge of stock-control software']],
['cross','Who will most likely interview Ms. Colton?','Ms. Fernley, Ms. Pereira, and Ms. Yoo','Ms. Fernley, Mr. Dunn, and Ms. Yoo','Mr. Dunn and Ms. Pereira only','Ms. Kramer and Ms. Yoo','她是 11:15，Mr. Dunn 已經離開，由 Ms. Pereira 代替。',['11:15   Ivy Colton','Mr. Dunn must leave by 11:00.','will replace him for the later interviews']],
['detail','What are candidates asked to prepare?','A short presentation','A writing sample','A list of books','A letter from a manager','每位要報告五分鐘的開幕週計畫。',['Each candidate should present a five-minute plan for the opening week.']]]},
{id:'t-tour',title:'Brochure, e-mail, and text message about a tour',docs:[['Brochure',`ISLE OF CARRICK DAY TOURS

Tour 1  Lighthouse Walk      3 hours   $30   easy
Tour 2  Seabird Cliffs        5 hours   $45   difficult; good boots needed
Tour 3  Harbor and History   2 hours   $20   easy; indoors if it rains
Tour 4  Sunset Kayaking      3 hours   $60   moderate; ages 14 and over

All tours leave from the visitor center. Groups are limited to twelve. If we cancel a tour because of the weather, you may choose a full refund or a place on another tour.`],['E-mail',`To: bookings@carricktours.example
From: Ellen Marsh
Date: July 1
Subject: Family tour on July 8

Hello,

I would like to book a tour on July 8 for two adults and two children, aged 9 and 12. The children love being outdoors and would be disappointed by a museum. However, my husband is recovering from a knee injury, so nothing difficult, please.

Is lunch included, or should we bring our own?

Thank you,
Ellen Marsh`],['Text message',`From: Carrick Tours
To: Ellen Marsh
July 8, 7:40 A.M.

Good morning. Because of strong winds, we have had to cancel your tour today. We are very sorry! Places are open on this afternoon’s indoor tour at 2:00. It costs less than the tour you booked, and we would return the difference. Or, if you prefer, we can refund the full amount. Please reply by 11:00 this morning. — Bridget`]],qs:[
['cross','Which tour did Ms. Marsh most likely book?','Tour 1','Tour 2','Tour 3','Tour 4','要戶外、不難、孩子 9 歲和 12 歲：Tour 2 太難，Tour 4 要滿 14 歲，Tour 3 在室內，剩 Tour 1。',['Lighthouse Walk      3 hours   $30   easy','nothing difficult, please','ages 14 and over']],
['cross','If the family takes the afternoon tour, how much money will be returned in total?','$40','$10','$20','$80','30 和 20 差 10 美元，四個人共 40。',['we would return the difference','two adults and two children','$20   easy; indoors if it rains']],
['cross','Why might the children not enjoy the afternoon tour?','It takes place indoors.','It is too long.','It requires good boots.','It is for adults only.','孩子喜歡戶外，下午的行程是室內的。',['The children love being outdoors and would be disappointed by a museum.','this afternoon’s indoor tour at 2:00']],
['detail','What does Ms. Marsh ask about in her e-mail?','Food','Parking','Group size','Clothing','她問有沒有含午餐。',['Is lunch included, or should we bring our own?']],
['time','By when should Ms. Marsh respond to Bridget?','11:00 A.M.','7:40 A.M.','2:00 P.M.','The end of the day','簡訊請她上午 11 點前回覆。',['Please reply by 11:00 this morning.']]]},
{id:'t-printer',title:'Purchase order, e-mail, and policy',docs:[['Purchase order',`HOLLIS SCHOOL SUPPLIES — ORDER 80346
Customer: Merton Primary School        Order date: September 1

Item                        Quantity    Unit price    Total
Desk chairs, blue           30          $24.00        $720.00
Whiteboard, large           2           $85.00        $170.00
Storage boxes               12          $6.00         $72.00
Reading lamps               10          $19.00        $190.00
                                        Order total   $1,152.00
Expected delivery: September 10`],['E-mail',`To: service@hollis.example
From: Rhona Beattie, Merton Primary School
Date: September 14
Subject: Order 80346

Hello,

Our order arrived on September 12, two days later than expected, but in time for the new term. Unfortunately, there are two problems. All of the chairs are green. We can live with that, as the children seem to like them. More seriously, one of the whiteboards has a long crack and cannot be used.

I have attached a photograph. Please send a replacement as soon as you can. We would also like to order five more reading lamps at the same price.

Regards,
Rhona Beattie`],['Policy',`HOLLIS — IF SOMETHING GOES WRONG

Damaged items: Tell us within 7 days of delivery and include a photograph. We will send a new item free of charge within 3 working days.

Wrong items: You may return them at our expense. If you decide to keep them, we will take 15 percent off their price.

Late deliveries: If your order is more than 3 days late, we will refund the delivery charge.

Repeat orders: Prices are guaranteed for 30 days after your original order date.`]],qs:[
['cross','How much money will the school probably receive back for the chairs?','$108','$72','$168','$720','收到錯的顏色但決定留下，退 15%：720 × 0.15 = 108。',['All of the chairs are green. We can live with that','we will take 15 percent off their price','$24.00        $720.00']],
['cross','Why will the school NOT receive a refund of the delivery charge?','The order was only two days late.','The school did not send a photograph.','The delivery was free.','The request was made after 7 days.','晚三天以上才退運費，這次只晚兩天。',['two days later than expected','If your order is more than 3 days late']],
['cross','What will Ms. Beattie most likely pay for the additional lamps?','$95','$19','$114','$190','9 月 14 日還在 30 天保證期內，單價 19 × 5 = 95。',['five more reading lamps at the same price','Prices are guaranteed for 30 days after your original order date.','Reading lamps               10          $19.00']],
['vocab','In the e-mail, the phrase “live with” in paragraph 1 is closest in meaning to','accept','share a home with','repair','remember','顏色不對但可以接受，live with = 將就、接受。',['We can live with that, as the children seem to like them.']],
['detail','What is wrong with one of the whiteboards?','It is cracked.','It is too small.','It is the wrong color.','It was not delivered.','白板有一條長裂痕。',['one of the whiteboards has a long crack and cannot be used']]]}
];
