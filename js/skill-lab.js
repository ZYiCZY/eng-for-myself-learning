import {VARIANT_ITEMS,FAMILY_LABELS,familyFor,familyReviewPlan,selectPart5} from './toeic-variants.js?v=1';
import {TR5,TR6,TR7,NEW_FAMILIES,lastSeen,setSeen,leastSeen} from './toeic-reading.js?v=20261224-toeic1';
import { EXTRA_PACKS } from './exam-packs.js?v=20261218-rc5.4.2-listening';
// Original practice items; not official TOEIC questions or score conversion.
const q=(id,stem,options,answer,why,skill)=>({id,stem,options,answer,why,skill});
export const P5=[
q('p5-01','The updated schedule will be sent to all employees ______.',['automatic','automatically','automation','automate'],1,'修飾動詞 will be sent 用副詞 automatically。','詞性'),
q('p5-02','______ the heavy rain, all deliveries arrived on time.',['Although','Because','Despite','While'],2,'Despite + 名詞片語；Although + 完整子句。','連接詞'),
q('p5-03','Each of the applicants ______ required to submit two references.',['are','have','were','is'],3,'Each 是單數主詞；each of + 複數名詞不改變主詞的單數。','主動詞一致'),
q('p5-04','The hotel offers complimentary breakfast ______ guests staying two or more nights.',['for','during','among','until'],0,'offer something for/to someone；此處 for 表示適用對象。complimentary = free。','介系詞'),
q('p5-05','Please contact the supplier if you require ______ information.',['far','further','furthest','furthermore'],1,'further information = additional information；further 在此為形容詞。','詞性與搭配'),
q('p5-06','The report was accurate; ______, it was submitted after the deadline.',['therefore','moreover','however','similarly'],2,'內容準確但逾期，前後轉折用 however。','轉折'),
q('p5-07','Neither of the two proposed locations ______ enough parking space.',['provide','providing','have provided','provides'],3,'正式文法題中 neither of + 複數名詞作單數主詞，且本句缺完整動詞。','不定代名詞'),
q('p5-08','The team is responsible for ______ the equipment before the event.',['inspecting','inspect','inspected','inspection'],0,'for 是介系詞，接動名詞 inspecting；後面直接接受詞 the equipment。','動名詞'),
q('p5-09','We have not received ______ confirmation from the venue.',['some','any','many','several'],1,'否定句常用 any；confirmation 在此可作不可數名詞。','限定詞'),
q('p5-10','The new printer is considerably ______ than the previous model.',['efficient','efficiency','more efficient','most efficient'],2,'than 引導比較，considerably 修飾比較級 more efficient。','比較級'),
q('p5-11','Employees must complete the training ______ they are given access to the system.',['unless','despite','because of','before'],3,'先完成訓練，再取得權限：before + 子句。','連接詞'),
q('p5-12','The company plans to ______ additional funds to staff training next year.',['allocate','expenditure','liable','exempt'],0,'allocate funds to = 分配資金給……；plan to + 原形動詞。','字彙搭配'),
q("p5-13","The archive contains ______ information about the original contract.",["many","several","a great deal of","a few"],2,"information 不可數；a great deal of = much。","不可數名詞"),
q("p5-14","______ of the two printers is available, so please use the one upstairs.",["Neither","Each","Both","Every"],0,"後句要求改用樓上印表機，因此兩台皆不可用；neither of + 複數名詞。","不定代名詞"),
q("p5-15","You may choose ______ of the three available appointment times suits you best.",["whenever","whichever","whatever","wherever"],1,"whichever of the three = 三個選項中任何一個；suits 是從句動詞。","關係代名詞"),
q("p5-16","The museum is closed for repairs; ______, visitors cannot access the exhibition.",["nevertheless","similarly","therefore","instead"],2,"閉館造成無法參觀，therefore = as a result。","因果連接副詞"),
q("p5-17","There is scarcely ______ time left to revise the presentation.",["many","some","few","any"],3,"scarcely any = almost no；time 在此不可數。","限定詞"),
q("p5-18","The revised policy is ______ easier to understand than the previous one.",["very","much","most","too"],1,"much 可修飾比較級 easier；very 修飾原級。","比較級"),
q("p5-19","All applications must be reviewed ______ before a decision is made.",["care","careful","carefully","carefulness"],2,"副詞 carefully 修飾 reviewed。","詞性"),
q("p5-20","The manager was ______ with the quality of the final report.",["satisfy","satisfactory","satisfaction","satisfied"],3,"be satisfied with = be pleased with；人感到滿意。","分詞形容詞"),
q("p5-21","The committee will not approve the proposal ______ the budget is revised.",["unless","despite","during","because of"],0,"unless = if ... not；除非預算修訂，否則不核准。","條件句"),
q("p5-22","______ of the documents has been signed; all three still need approval.",["Both","None","Several","Each"],1,"all three still need approval 表示三份皆未簽；none of。","不定代名詞"),
q("p5-23","The supplier has agreed to ______ the delivery fee for damaged items.",["refundable","refund","refunded","refunds"],1,"agree to + 原形動詞；refund = give money back。","動詞搭配"),
q("p5-24","The team had limited resources; ______, it completed the project on schedule.",["therefore","consequently","nevertheless","for instance"],2,"資源有限卻準時完成；nevertheless = even so。","轉折")
,...VARIANT_ITEMS];
const p6={title:'A Change to the Training Schedule',docs:[['Internal email','To: All staff\nSubject: Friday training\n\nOur scheduled workshop has been postponed because the instructor is unavailable. It will now take place on Monday at 10 a.m. in Room 302. (1) ______, the registration deadline remains Friday at noon.\n\nPlease complete the online form (2) ______ you have not already done so. Participants who have registered do not need to register again. (3) ______\n\nFor additional questions, contact the training coordinator. We appreciate your (4) ______.']],items:[
q('p6-01','(1) ______',['However','Therefore','Similarly','For example'],0,'時間改了，但報名期限不變，轉折用 However。','段落轉折'),
q('p6-02','(2) ______',['despite','if','during','unless of'],1,'if you have not already done so = 如果尚未填表。','條件句'),
q('p6-03','(3) Which sentence fits best?',['The building was built in 1992.','The instructor prefers tea.','Your existing registration will be transferred to the new date.','The workshop ended yesterday.'],2,'承接已報名者不需重報，說明報名會移至新日期。','句子插入'),
q('p6-04','(4) ______',['understand','understandable','understood','understanding'],3,'your 後需名詞；appreciate your understanding = 感謝體諒。','詞性')
]};
const p7a={title:'The Room That Changed',docs:[['Email 1 · 8:45 a.m.','From: Nina, Event Coordinator\nTo: Project Team\n\nTomorrow’s supplier briefing starts at 10 a.m. in Conference Room B. Please bring the revised cost estimate. Lunch will be provided for registered attendees.'],['Email 2 · 3:10 p.m.','From: Facilities Office\nTo: Project Team\n\nConference Room B will be closed tomorrow for maintenance. The briefing has been moved to Room D. Its start time and other arrangements are unchanged. Anyone with dietary requirements should notify Nina by 5 p.m. today.']],items:[
q('p7-01','Where should the team attend the briefing?',['Room B','Room D','Facilities Office','The lunch area'],1,'第二封信更新地點；Room D 是最新安排。','跨篇定位'),
q('p7-02','What should participants still bring?',['A registration form','A maintenance report','The revised cost estimate','A lunch menu'],2,'第一封的 revised cost estimate，第二封說其他安排不變。','跨篇定位'),
q('p7-03','Who should be contacted about dietary requirements?',['The supplier','The maintenance team','All registered attendees','Nina'],3,'第二封信明確要求通知 Nina。','細節')
]};
const p7b={title:'The Missing Delivery',docs:[['Order confirmation','Order #4817 — Greenleaf Office Supplies\nItem: 20 desk lamps\nDelivery: 12 June\nContact: Olivia Chen\nA delivery fee of £12 has been paid.'],['Customer email · 12 June','Dear Greenleaf,\nOnly 15 lamps arrived this morning. We need all 20 for a training room opening on 15 June. Please send the missing items before then.\nOlivia'],['Supplier reply · 13 June','Dear Olivia,\nWe apologise for the shortage. The remaining five lamps will arrive on 14 June at no additional charge. We will also refund the original delivery fee within five business days.']],items:[
q('p7-04','How many lamps were missing?',['5','12','15','20'],0,'訂 20，收到 15，缺 5；第三篇也確認 remaining five。','跨篇數量'),
q('p7-05','When will the remaining lamps arrive?',['12 June','14 June','15 June','Five business days later'],1,'退款需要五個工作日，補貨則是 14 June。','日期辨析'),
q('p7-06','What additional action will Greenleaf take?',['Cancel the order','Charge another delivery fee','Refund £12','Postpone the opening'],2,'第一篇運費 £12，第三篇承諾退原運費。','跨篇定位')
]};
const p7c={title:"The Library Booking Mix-up",docs:[["Booking confirmation","Your study room reservation is for Tuesday, 19 January, from 2 to 4 p.m. in Room 204. Six seats are included. Please check in at the reception desk at least ten minutes before the reservation."],["Library notice","Due to a scheduled inspection, Room 204 will be unavailable on Tuesday. Your booking has been transferred to Room 310 at the same time. The replacement room has eight seats. Reception check-in is still required."]],items:[
q("p7-07","Where will the group study?",["Room 204","Room 310","Reception","The inspection office"],1,"transferred to Room 310 = moved to Room 310；第二篇更新地點。","跨篇定位"),
q("p7-08","By what time should the group check in?",["1:50 p.m.","2:00 p.m.","2:10 p.m.","4:00 p.m."],0,"第一篇要求至少提前十分鐘；第二篇時間不變，因此 1:50。","跨篇時間"),
q("p7-09","What is an advantage of the replacement room?",["It is available longer.","It requires no check-in.","It has more seats.","It has a lower fee."],2,"原六席、新八席；more seats 是跨篇比較。","跨篇推論")
]};
const p7d={title:"The Conference Registration",docs:[["Event webpage","Early registration for the Northbridge Research Conference costs £45 until 4 February. The standard fee is £60. A printed programme is included. Workshops require a separate reservation, but there is no extra fee."],["Email to registered attendees","Thank you for registering on 2 February. The printed programme has been replaced by a digital edition. To reserve the data analysis workshop, complete the online form by 10 February. Places are limited."],["Workshop confirmation","Your reservation for Data Analysis has been confirmed. Bring a laptop. The session begins at 11 a.m. in Hall C."]],items:[
q("p7-10","How much did the recipient pay for conference registration?",["£15","£45","£60","£105"],1,"2 February 在 early registration 截止日前，因此 £45。","跨篇日期與價格"),
q("p7-11","What has changed since the event webpage was published?",["The workshop fee","The conference date","The registration price","The programme format"],3,"printed programme → digital edition；格式改變。","同義改寫"),
q("p7-12","What should the recipient bring to Hall C?",["A printed programme","A receipt","A laptop","An application form"],2,"第三篇確認工作坊並要求帶 laptop。","細節定位")
]};

const READING_TRANSFER_SETS=[
  {
    "title": "The Changed Collection Point",
    "docs": [
      [
        "Order confirmation",
        "Your order will be ready for collection at the Riverside branch from 9 a.m. on Friday. Bring your confirmation email and photo ID."
      ],
      [
        "Customer notice",
        "The Riverside branch is temporarily closed. Friday collections will take place at the Market Street branch instead. Collection hours and identification requirements remain unchanged."
      ]
    ],
    "items": [
      {
        "id": "p7-13",
        "stem": "Where should customers collect their orders?",
        "options": [
          "Riverside branch",
          "Market Street branch",
          "At home",
          "Head office"
        ],
        "answer": 1,
        "skill": "跨篇定位",
        "why": "正確：新地點",
        "paraphrase": "take place at = happen at",
        "evidence": [
          [
            1,
            "Friday collections will take place at the Market Street branch instead."
          ]
        ],
        "distractors": [
          "原地點已取消",
          "正確：新地點",
          "未提及宅配",
          "未提及總部"
        ]
      },
      {
        "id": "p7-14",
        "stem": "What must customers present?",
        "options": [
          "A receipt only",
          "A membership card",
          "A confirmation email and photo ID",
          "A new order form"
        ],
        "answer": 2,
        "skill": "跨篇定位",
        "why": "正確：原要求不變",
        "paraphrase": "remain unchanged = stay the same",
        "evidence": [
          [
            0,
            "Bring your confirmation email and photo ID."
          ],
          [
            1,
            "Collection hours and identification requirements remain unchanged."
          ]
        ],
        "distractors": [
          "未要求只帶收據",
          "未提及會員卡",
          "正確：原要求不變",
          "無須重新訂購"
        ]
      },
      {
        "id": "p7-15",
        "stem": "What is the earliest collection time?",
        "options": [
          "8 a.m.",
          "9 a.m.",
          "Noon",
          "5 p.m."
        ],
        "answer": 1,
        "skill": "跨篇時間",
        "why": "正確：時間未變",
        "paraphrase": "from 9 a.m. = starting at 9 a.m.",
        "evidence": [
          [
            0,
            "Your order will be ready for collection at the Riverside branch from 9 a.m. on Friday."
          ],
          [
            1,
            "Collection hours and identification requirements remain unchanged."
          ]
        ],
        "distractors": [
          "早於開放時間",
          "正確：時間未變",
          "不是最早時間",
          "不是最早時間"
        ]
      }
    ]
  },
  {
    "title": "The Workshop Waiting List",
    "docs": [
      [
        "Event listing",
        "The photography workshop costs £35, including equipment hire. Applications close on 10 March. Participants must be at least 18 years old."
      ],
      [
        "Email from organiser",
        "Thank you for applying on 8 March. The workshop is currently full, but your name has been added to the waiting list. If a place becomes available, we will contact you. Do not pay until you receive a confirmed place."
      ]
    ],
    "items": [
      {
        "id": "p7-16",
        "stem": "What is the applicant's current status?",
        "options": [
          "Confirmed",
          "On a waiting list",
          "Rejected for late application",
          "Already paid"
        ],
        "answer": 1,
        "skill": "同義改寫",
        "why": "正確：候補",
        "paraphrase": "a place becomes available = a seat opens up",
        "evidence": [
          [
            1,
            "The workshop is currently full, but your name has been added to the waiting list."
          ]
        ],
        "distractors": [
          "尚未確認",
          "正確：候補",
          "8 March 未逾期",
          "尚不應付款"
        ]
      },
      {
        "id": "p7-17",
        "stem": "When should the applicant pay?",
        "options": [
          "Immediately",
          "On 10 March",
          "After receiving confirmation",
          "After the workshop"
        ],
        "answer": 2,
        "skill": "細節定位",
        "why": "正確：確認後付款",
        "paraphrase": "until = before that point, not yet",
        "evidence": [
          [
            1,
            "Do not pay until you receive a confirmed place."
          ]
        ],
        "distractors": [
          "與指示相反",
          "報名截止非付款日",
          "正確：確認後付款",
          "未說課後付款"
        ]
      },
      {
        "id": "p7-18",
        "stem": "What does the fee cover?",
        "options": [
          "Travel",
          "Equipment hire",
          "Lunch",
          "Accommodation"
        ],
        "answer": 1,
        "skill": "細節定位",
        "why": "正確：器材租借",
        "paraphrase": "including = with ... included",
        "evidence": [
          [
            0,
            "The photography workshop costs £35, including equipment hire."
          ]
        ],
        "distractors": [
          "未包含交通",
          "正確：器材租借",
          "未提午餐",
          "未提住宿"
        ]
      }
    ]
  }
];
const LEGACY_READING_META=[["update","has been moved = has been transferred",[[1,"The briefing has been moved to Room D."]],["舊地點","正確：新地點","寄件單位非地點","午餐區不是會議地點"]],["update","unchanged = stay the same",[[0,"Please bring the revised cost estimate."],[1,"Its start time and other arrangements are unchanged."]],["未要求報名表","維修不是攜帶要求","正確：原要求保留","未要求菜單"]],["detail","notify = tell / inform",[[1,"Anyone with dietary requirements should notify Nina by 5 p.m. today."]],["供應商非聯絡人","維修組非聯絡人","與會者非指定聯絡人","正確：Nina"]],["quantity","shortage = not enough",[[0,"Item: 20 desk lamps"],[1,"Only 15 lamps arrived this morning."],[2,"The remaining five lamps will arrive on 14 June at no additional charge."]],["正確：20 − 15","12 是運費數字","15 是已收到數量","20 是原訂數量"]],["time","remaining = still left",[[2,"The remaining five lamps will arrive on 14 June at no additional charge."]],["首次送貨日期","正確：補貨日期","訓練室開放日期","退款時限"]],["quantity","refund = give money back",[[0,"A delivery fee of £12 has been paid."],[2,"We will also refund the original delivery fee within five business days."]],["訂單繼續履行","補貨不額外收費","正確：退原運費","開幕並未延期"]],["update","transferred to = moved to",[[1,"Your booking has been transferred to Room 310 at the same time."]],["舊房間","正確：新房間","報到處非閱讀地點","未提及此辦公室"]],["time","at least = no less than",[[0,"from 2 to 4 p.m. in Room 204."],[0,"Please check in at the reception desk at least ten minutes before the reservation."],[1,"Your booking has been transferred to Room 310 at the same time."]],["正確：2:00 減十分鐘","預約開始時間","已晚於開始時間","預約結束時間"]],["quantity","replacement = substitute",[[0,"Six seats are included."],[1,"The replacement room has eight seats."]],["時段不變","仍需報到","正確：八席比六席多","未提及費用"]],["quantity","early registration = signing up in advance",[[0,"Early registration for the Northbridge Research Conference costs £45 until 4 February."],[1,"Thank you for registering on 2 February."]],["兩種費率差額","正確：2 月 2 日適用早鳥價","標準費率","不需合計兩種費率"]],["update","digital edition = electronic version",[[0,"A printed programme is included."],[1,"The printed programme has been replaced by a digital edition."]],["未改工作坊費用","未提日期改變","未宣布價格調整","正確：紙本改電子"]],["detail","bring = take with you",[[2,"Bring a laptop."]],["已改電子版","未要求收據","正確：筆電","未要求申請表"]]];
const READING_FAMILIES={update:'跨篇更新與同義改寫',detail:'細節與條件定位',quantity:'數量、費用與比較',time:'時間與日期辨析',...NEW_FAMILIES};
const BASE_READING_SETS=[p7a,p7b,p7c,p7d,...READING_TRANSFER_SETS].map((set,si)=>({...set,items:set.items.map((q,qi)=>{const m=LEGACY_READING_META[si*3+qi];return m?{...q,family:m[0],paraphrase:m[1],evidence:m[2],distractors:m[3]}:{...q,family:['update','update','time','detail','time','detail'][si*3+qi-12]};})}));
export const READING_SETS=[...BASE_READING_SETS,...[
  {
    "title": "The Museum Group Visit",
    "docs": [
      [
        "Group booking",
        "The museum offers guided tours for groups of ten or more. Your group of 14 has booked a tour for 11 a.m. on Saturday. The group rate is £8 per person. Please arrive 15 minutes early and use the east entrance. Individual tickets normally cost £12."
      ],
      [
        "Visitor update",
        "Owing to repairs, the east entrance will be inaccessible on Saturday. Groups should enter through the courtyard. The tour itself will begin as scheduled. Visitors may leave large bags at reception without charge."
      ]
    ],
    "items": [
      {
        "id": "p7-19",
        "stem": "Where should the group enter?",
        "options": [
          "East entrance",
          "Courtyard",
          "Gift shop",
          "Reception"
        ],
        "answer": 1,
        "family": "update",
        "skill": "跨篇定位",
        "why": "正確：改走庭院",
        "paraphrase": "inaccessible = cannot be entered",
        "evidence": [
          [
            1,
            "Groups should enter through the courtyard."
          ]
        ],
        "distractors": [
          "原入口關閉",
          "正確：改走庭院",
          "未提及商店入口",
          "寄放行李處"
        ]
      },
      {
        "id": "p7-20",
        "stem": "How much will the group pay for the tour?",
        "options": [
          "£96",
          "£112",
          "£120",
          "£168"
        ],
        "answer": 1,
        "family": "quantity",
        "skill": "跨篇數量",
        "why": "正確：14 × 8",
        "paraphrase": "group rate = price for each group member",
        "evidence": [
          [
            0,
            "Your group of 14 has booked a tour for 11 a.m. on Saturday."
          ],
          [
            0,
            "The group rate is £8 per person."
          ]
        ],
        "distractors": [
          "不是14乘8",
          "正確：14 × 8",
          "不是適用費率",
          "使用一般票價"
        ]
      },
      {
        "id": "p7-21",
        "stem": "When should the group arrive?",
        "options": [
          "10:30 a.m.",
          "10:45 a.m.",
          "11:00 a.m.",
          "11:15 a.m."
        ],
        "answer": 1,
        "family": "time",
        "skill": "日期辨析",
        "why": "正確：11:00減15分鐘",
        "paraphrase": "as scheduled = at the original time",
        "evidence": [
          [
            0,
            "Please arrive 15 minutes early and use the east entrance."
          ],
          [
            1,
            "The tour itself will begin as scheduled."
          ],
          [
            0,
            "Your group of 14 has booked a tour for 11 a.m. on Saturday."
          ]
        ],
        "distractors": [
          "早於要求時間，非指定報到時間",
          "正確：11:00減15分鐘",
          "活動開始時間",
          "晚於開始時間"
        ]
      }
    ]
  },
  {
    "title": "The Bookshop Subscription",
    "docs": [
      [
        "Subscription page",
        "Annual members receive a 10% discount on books purchased in store. The membership costs £24 and renews automatically unless cancelled. Members can also attend monthly author talks without paying an admission fee, but advance reservations are required."
      ],
      [
        "Member email",
        "Dear Alex, your membership expires on 30 April. From 1 May, the annual fee will increase to £30. Existing benefits will remain available. To prevent renewal, submit the cancellation form no later than 25 April. Simply replying to this message will not cancel your membership."
      ]
    ],
    "items": [
      {
        "id": "p7-22",
        "stem": "What will change on 1 May?",
        "options": [
          "The book discount",
          "The membership fee",
          "The talk admission fee",
          "The reservation policy"
        ],
        "answer": 1,
        "family": "update",
        "skill": "跨篇定位",
        "why": "正確：年費提高",
        "paraphrase": "increase = go up",
        "evidence": [
          [
            1,
            "From 1 May, the annual fee will increase to £30."
          ],
          [
            1,
            "Existing benefits will remain available."
          ]
        ],
        "distractors": [
          "折扣不變",
          "正確：年費提高",
          "講座免費權益保留",
          "預約規則未變"
        ]
      },
      {
        "id": "p7-23",
        "stem": "What must Alex do to stop the renewal?",
        "options": [
          "Reply to the email",
          "Attend an author talk",
          "Submit a cancellation form",
          "Return purchased books"
        ],
        "answer": 2,
        "family": "detail",
        "skill": "細節定位",
        "why": "正確：提交表單",
        "paraphrase": "prevent renewal = stop membership renewing",
        "evidence": [
          [
            1,
            "To prevent renewal, submit the cancellation form no later than 25 April."
          ]
        ],
        "distractors": [
          "明說回信無效",
          "與取消無關",
          "正確：提交表單",
          "沒有退書要求"
        ]
      },
      {
        "id": "p7-24",
        "stem": "How much more will the annual membership cost?",
        "options": [
          "£4",
          "£6",
          "£10",
          "£30"
        ],
        "answer": 1,
        "family": "quantity",
        "skill": "跨篇數量",
        "why": "正確：30−24",
        "paraphrase": "annual fee = yearly cost",
        "evidence": [
          [
            0,
            "The membership costs £24 and renews automatically unless cancelled."
          ],
          [
            1,
            "From 1 May, the annual fee will increase to £30."
          ]
        ],
        "distractors": [
          "差額不符",
          "正確：30−24",
          "10是折扣百分比",
          "30是新年費"
        ]
      }
    ]
  },
  {
    "title": "The Community Course",
    "docs": [
      [
        "Course advertisement",
        "A six-week evening course in digital photography begins on 6 September. Classes meet every Monday from 6 to 8 p.m. The course fee includes access to editing software, but participants must provide their own cameras. Applications must be received by 27 August."
      ],
      [
        "Message to applicants",
        "We have added a second class on Wednesdays because of high demand. Monday enrolments remain valid. Applicants who prefer Wednesday should contact the coordinator by 30 August. Switching classes is free of charge, subject to availability. Please do not purchase software separately."
      ]
    ],
    "items": [
      {
        "id": "p7-25",
        "stem": "What has been added?",
        "options": [
          "An extra class",
          "A new camera",
          "A software fee",
          "A longer course"
        ],
        "answer": 0,
        "family": "update",
        "skill": "跨篇定位",
        "why": "正確：週三增班",
        "paraphrase": "high demand = many people want it",
        "evidence": [
          [
            1,
            "We have added a second class on Wednesdays because of high demand."
          ]
        ],
        "distractors": [
          "正確：週三增班",
          "相機需自備",
          "軟體已含",
          "課程長度未變"
        ]
      },
      {
        "id": "p7-26",
        "stem": "What must participants supply themselves?",
        "options": [
          "Editing software",
          "A camera",
          "A classroom",
          "A registration fee for switching"
        ],
        "answer": 1,
        "family": "detail",
        "skill": "細節定位",
        "why": "正確：自備相機",
        "paraphrase": "provide their own = bring their own",
        "evidence": [
          [
            0,
            "The course fee includes access to editing software, but participants must provide their own cameras."
          ]
        ],
        "distractors": [
          "軟體已含",
          "正確：自備相機",
          "不需提供教室",
          "換班免費"
        ]
      },
      {
        "id": "p7-27",
        "stem": "What is the deadline for requesting a different class?",
        "options": [
          "6 September",
          "27 August",
          "30 August",
          "Every Monday"
        ],
        "answer": 2,
        "family": "time",
        "skill": "日期辨析",
        "why": "正確：換班截止",
        "paraphrase": "by = no later than",
        "evidence": [
          [
            1,
            "Applicants who prefer Wednesday should contact the coordinator by 30 August."
          ]
        ],
        "distractors": [
          "開課日期",
          "原報名截止",
          "正確：換班截止",
          "上課日"
        ]
      }
    ]
  }
]];
READING_SETS.push({
  "title": "The Annual Training Programme",
  "docs": [
    [
      "Staff email",
      "From: Hannah Patel, Training Manager\nTo: Department supervisors\nSubject: Customer service training\n\nOur annual training takes place on 18 November. Each department may nominate up to four employees. The morning session begins at 9:30 a.m. and covers handling complaints. The afternoon session covers telephone communication. Please send nominations by 5 November. Employees who completed the equivalent course in June are exempt from the morning session, but must attend the afternoon session."
    ],
    [
      "Venue notice",
      "Because the main auditorium is undergoing maintenance, the morning session will take place in Room 205. The afternoon session will remain in the main auditorium, which will reopen at noon. Complimentary lunch will be served in the cafeteria between 12:00 and 1:00 p.m. Participants with dietary restrictions should contact reception by 12 November."
    ],
    [
      "Supervisor's message",
      "Hi Hannah,\nI nominated three employees on 3 November: Maya, Daniel and Sophie. Maya completed the equivalent course in June. Daniel has a dietary restriction and will contact reception tomorrow, 10 November. Sophie has requested annual leave on 18 November, so please replace her with Oliver if possible.\nThanks, James"
    ]
  ],
  "items": [
    {
      "id": "p7-28",
      "stem": "Where should Oliver go for the morning session if his nomination is accepted?",
      "options": [
        "Main auditorium",
        "Room 205",
        "Cafeteria",
        "Reception"
      ],
      "answer": 1,
      "family": "update",
      "skill": "跨篇定位",
      "why": "正確：上午改至205室",
      "paraphrase": "take place = be held",
      "evidence": [
        [
          1,
          "the morning session will take place in Room 205."
        ],
        [
          2,
          "please replace her with Oliver if possible."
        ]
      ],
      "distractors": [
        "下午地點",
        "正確：上午改至205室",
        "午餐地點",
        "飲食需求聯絡處"
      ]
    },
    {
      "id": "p7-29",
      "stem": "What is indicated about Maya?",
      "options": [
        "She need not attend either session.",
        "She must attend only the morning session.",
        "She must attend the afternoon session.",
        "She has requested annual leave."
      ],
      "answer": 2,
      "family": "detail",
      "skill": "細節定位",
      "why": "正確：下午仍須參加",
      "paraphrase": "exempt from = not required to do",
      "evidence": [
        [
          0,
          "Employees who completed the equivalent course in June are exempt from the morning session, but must attend the afternoon session."
        ],
        [
          2,
          "Maya completed the equivalent course in June."
        ]
      ],
      "distractors": [
        "下午仍必須參加",
        "上午免修",
        "正確：下午仍須參加",
        "請假的是Sophie"
      ]
    },
    {
      "id": "p7-30",
      "stem": "What is the latest date for Daniel to report his dietary restriction?",
      "options": [
        "5 November",
        "10 November",
        "12 November",
        "18 November"
      ],
      "answer": 2,
      "family": "time",
      "skill": "日期辨析",
      "why": "正確：飲食需求截止日",
      "paraphrase": "by = no later than",
      "evidence": [
        [
          1,
          "Participants with dietary restrictions should contact reception by 12 November."
        ],
        [
          2,
          "Daniel has a dietary restriction and will contact reception tomorrow, 10 November."
        ]
      ],
      "distractors": [
        "提名期限",
        "預計聯絡日而非最後期限",
        "正確：飲食需求截止日",
        "活動日期"
      ]
    },
    {
      "id": "p7-31",
      "stem": "If Oliver replaces Sophie, how many additional employees could the department nominate within its quota?",
      "options": [
        "None",
        "One",
        "Two",
        "Three"
      ],
      "answer": 1,
      "family": "quantity",
      "skill": "跨篇數量",
      "why": "正確：替換後仍三人，4−3=1",
      "paraphrase": "up to = no more than",
      "evidence": [
        [
          0,
          "Each department may nominate up to four employees."
        ],
        [
          2,
          "I nominated three employees on 3 November: Maya, Daniel and Sophie."
        ],
        [
          2,
          "please replace her with Oliver if possible."
        ]
      ],
      "distractors": [
        "三人尚未達上限",
        "正確：替換後仍三人，4−3=1",
        "會超出四人上限",
        "會超出四人上限"
      ]
    }
  ]
});
const ALL_READING=[...READING_SETS,...TR7];
const readingIndex=new Map(ALL_READING.flatMap(set=>set.items.map(q=>[q.id,{family:q.family,group:set.title}])));
export function readingReviewPlan(history={},now=Date.now()){
 const plans=new Map();
 const rows=Object.values(history).filter(r=>r?.mode==='part7'&&readingIndex.has(r.questionId)&&typeof r.correct==='boolean'&&Number.isFinite(Date.parse(r.at))).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
 for(const r of rows){const {family,group}=readingIndex.get(r.questionId),at=Date.parse(r.at);let p=plans.get(family);
 if(!r.correct){plans.set(family,{stage:0,due:at+86400000,used:[group],status:'waiting'});continue;}
 if(p&&p.stage<3&&at>=p.due&&!r.hint&&!p.used.includes(group)){p.stage++;p.used.push(group);p.due=p.stage===3?0:at+[1,3,7][p.stage]*86400000;}
 }
 for(const p of plans.values())p.status=p.stage===3?'verified':p.due<=now?'due':'waiting';return plans;
}
export const LISTEN=[
{title:'The delayed train',transcript:'Attention, passengers travelling to London. The 9:20 service has been delayed by twenty minutes. Please remain on platform four. Passengers with connecting trains should speak to a member of staff.',items:[
q('ls-01','When is the train now expected to depart?',['9:00','9:20','9:40','10:20'],2,'9:20 延遲二十分鐘，預計 9:40。','時間'),
q('ls-02','What should passengers with connecting trains do?',['Change platforms','Speak to a member of staff','Buy another ticket','Wait outside'],1,'connecting trains 的旅客應詢問工作人員。','細節')]},
{title:'A message from the office',transcript:'Hello, this is Maya from the recruitment team. I am calling to confirm your interview on Thursday at half past two. Please bring a copy of your CV. If you need to reschedule, email us by Wednesday afternoon.',items:[
q('ls-03','Why is Maya calling?',['To cancel a meeting','To confirm an interview','To offer a job','To request payment'],1,'confirm your interview 是來電目的。','主旨'),
q('ls-04','What should the listener bring?',['A passport','A laptop','A copy of their CV','A payment receipt'],2,'bring a copy of your CV = 帶履歷副本。','細節')]},
{title:'Research seminar',transcript:'Good afternoon, everyone. Our research seminar will focus on the effects of sleep on memory. Participants will complete a short test before and after a rest period. The results will help us evaluate whether the rest period improves recall.',items:[
q('ls-05','What is the topic of the seminar?',['Sleep and memory','Financial planning','Computer networks','Travel habits'],0,'effects of sleep on memory。','主旨'),
q('ls-06','Why will participants take two tests?',['To select a research assistant','To compare memory before and after rest','To check their attendance','To measure travel time'],1,'before and after a rest period，評估休息是否改善回想。','推論')]}
];
export const DICTATION=[
['dt-01','Please submit the revised report before Friday.'],
['dt-02','The organisation refused to disclose the confidential information.'],
['dt-03','The meeting has been postponed until further notice.'],
['dt-04','Although the evidence was limited, the researchers continued their investigation.'],
['dt-05','The company will allocate additional resources to employee training.'],
['dt-06','There is a discrepancy between the two financial records.']
];
const KEY='ecu_skill_practice_v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normal=x=>String(x??'').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
const tokens=x=>normal(x).match(/[a-z0-9]+(?:'[a-z]+)?/g)||[];
export function compareDictation(expected,typed){
 const a=tokens(expected),b=tokens(typed),dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=0;i<=a.length;i++)dp[i][0]=i;for(let j=0;j<=b.length;j++)dp[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+Number(a[i-1]!==b[j-1]));
 let i=a.length,j=b.length;const changes=[];
 while(i||j){if(i&&j&&a[i-1]===b[j-1]){changes.push({kind:'match',expected:a[--i],actual:b[--j]});}
 else if(i&&j&&dp[i][j]===dp[i-1][j-1]+1){changes.push({kind:'replace',expected:a[--i],actual:b[--j]});}
 else if(i&&dp[i][j]===dp[i-1][j]+1){changes.push({kind:'missing',expected:a[--i],actual:''});}
 else{changes.push({kind:'extra',expected:'',actual:b[--j]});}}
 return {correct:dp[a.length][b.length]===0,accuracy:Math.max(0,Math.round((1-dp[a.length][b.length]/Math.max(1,a.length))*100)),changes:changes.reverse()};
}
export function practiceHistory(storage=localStorage){try{const data=JSON.parse(storage.getItem(KEY)||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{};}catch{return {};}}
export function savePractice(record,storage=localStorage){try{const all=practiceHistory(storage);all[record.id]=record;storage.setItem(KEY,JSON.stringify(all));return true;}catch{return false;}}
const shuffle=a=>{const v=[...a];for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]];}return v;};
const attach=(set,kind)=>set.items.map(z=>({...z,kind,group:set.title,docs:set.docs,transcript:set.transcript}));
export function reviewPlan(history={},mode,now=Date.now()){
 const groups=new Map();
 for(const r of Object.values(history||{})){
  if(!r||r.mode!==mode||typeof r.questionId!=='string'||typeof r.correct!=='boolean'||!Number.isFinite(Date.parse(r.at)))continue;
  if(!groups.has(r.questionId))groups.set(r.questionId,[]);
  groups.get(r.questionId).push(r);
 }
 const plan=new Map();
 for(const [id,rows] of groups){
  rows.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  let stage=-1,due=0,active=false;
  for(const r of rows){
   const at=Date.parse(r.at);
   if(!r.correct){active=true;stage=0;due=at+86400000;}
   else if(active&&at>=due&&!r.hint){
    stage++;
    if(stage>=3){active=false;due=0;}
    else due=at+[1,3,7][stage]*86400000;
   }
  }
  plan.set(id,{status:active?(due<=now?'due':'waiting'):'mastered',due,stage});
 }
 return plan;
}
export function makePractice(mode,store,history=practiceHistory()){
 const latest=new Map(Object.values(history).sort((a,b)=>String(a.at).localeCompare(String(b.at))).map(a=>[a.questionId,a.correct]));
 const prioritise=list=>shuffle(list).sort((a,b)=>Number(latest.get(b.id)===false)-Number(latest.get(a.id)===false));
 let items=[],target=0;
 if(EXTRA_PACKS[mode])items=EXTRA_PACKS[mode].map(x=>({...x}));
 if(mode==='listenWord'){const now=Date.now();items=shuffle(store.getMasterVocabulary().filter(w=>/^[a-z][a-z'-]{1,30}$/i.test(w.word))).sort((a,b)=>Number(b.state?.seen&&b.state.dueAt<=now)-Number(a.state?.seen&&a.state.dueAt<=now)).slice(0,8).map(w=>({id:'sound:'+w.key,kind:'fill',stem:'請寫下聽到的單字。',transcript:w.word,expected:w.word,accept:[w.word],skill:'聽音辨字'}));}
 const plan=reviewPlan(history,mode);
 const rank=id=>{const p=plan.get(id);return !p?1:p.status==='due'?0:p.status==='mastered'?2:3;};
 const priority=(a,b)=>rank(a.id)-rank(b.id)||(plan.get(a.id)?.due||0)-(plan.get(b.id)?.due||0);
 if(mode==='part5'){items=selectPart5([...P5,...TR5],history,plan,shuffle);target=300;}
 const seen=lastSeen(history);
 if(mode==='part6'){const due=set=>set.items.some(q=>rank(q.id)===0);items=attach(leastSeen([p6,...TR6],seen).sort((a,b)=>Number(due(b))-Number(due(a)))[0],'reading');target=240;}
 if(mode==='part7'){
 const readingPlan=readingReviewPlan(history);
 const transferCount=set=>set.items.filter(q=>{const p=readingPlan.get(q.family);return p?.status==='due'&&!p.used.includes(set.title);}).length;
 const score=set=>Math.min(...set.items.map(x=>rank(x.id)));
 const dueCount=set=>set.items.filter(x=>rank(x.id)===0).length;
 const chosen=[];let count=0;
 for(const set of shuffle(ALL_READING).sort((a,b)=>Number(transferCount(b)>0)-Number(transferCount(a)>0)||score(a)-score(b)||transferCount(b)-transferCount(a)||dueCount(b)-dueCount(a)||setSeen(a,seen)-setSeen(b,seen))){if(count>=6)break;chosen.push(set);count+=set.items.length;}
 items=chosen.flatMap(set=>attach(set,'reading'));target=items.length*80;
 }
 if(mode==='listening'){items=LISTEN.flatMap(s=>attach(s,'listening'));target=0;}
 if(mode==='dictation')items=prioritise(DICTATION.map(([id,expected])=>({id,expected,kind:'dictation',skill:'聽寫'}))).slice(0,5);
 if(mode==='recall'){const now=Date.now();const rank=w=>w.state?.seen&&w.state.dueAt<=now?3:w.state?.seen&&w.state.level<=1?2:!w.state?.seen?1:0;items=shuffle(store.getMasterVocabulary().filter(w=>w.word&&w.zh&&w.en&&/^[a-z][a-z '-]{1,40}$/i.test(w.word))).sort((a,b)=>rank(b)-rank(a)).slice(0,10).map(w=>({id:'word:'+w.key,expected:w.word,word:w.word,kind:'recall',skill:'主動回想',zh:w.zh,en:w.en,pos:w.pos}));}
 return {mode,items,index:0,result:null,results:[],hint:false,plays:0,target,started:Date.now(),questionStarted:Date.now(),finishedAt:0,sessionId:'skill-'+Date.now()+'-'+Math.random().toString(36).slice(2,9)};
}
export function classifyListeningAnswer(q,input,correct){
 if(correct)return 'correct';
 const typed=normal(input);
 if(q.answerType==='number'||q.answerType==='time')return 'number-time-review';
 if(typed.split(/\s+/).length>1)return 'word-limit-review';
 if(q.answerType==='spelling')return 'spelling-word-review';
 return 'answer-review';
}
export function gradePractice(s,input,now=Date.now()){
 if(!s||s.result||s.index>=s.items.length)return null;const q=s.items[s.index];
 let result;
 if(q.kind==='dictation'){if(typeof input!=='string'||!input.trim()||input.length>1500)return null;result=compareDictation(q.expected,input);}
 else if(['text','fill'].includes(q.kind)){if(typeof input!=='string'||!input.trim()||input.length>1500)return null;const clean=x=>normal(x).replace(/[.!?]+$/,'').replace(/,\s*/g,' ');result={correct:(q.accept||[q.expected]).some(x=>clean(input)===clean(x))};}
 else if(q.kind==='recall'){if(typeof input!=='string'||!input.trim()||input.length>1500)return null;result={correct:normal(input)===normal(q.expected)};}
 else{if(!Number.isInteger(input)||input<0||input>=q.options.length)return null;result={correct:input===q.answer};}
 if(s.mode==='ieltsListening')result.reviewCategory=classifyListeningAnswer(q,input,result.correct);
 s.result={...result,input,hint:s.hint};
 const record={id:s.sessionId+'-'+s.index,questionId:q.id,mode:s.mode,skill:q.skill,correct:result.correct,hint:s.hint,plays:s.plays,at:new Date(now).toISOString()};
 if(s.mode==='part5'){record.family=familyFor(q.id);if(Number.isFinite(s.questionStarted))record.seconds=Math.max(0,Math.round((now-s.questionStarted)/1000));}
 if(s.mode==='ieltsListening'){record.reviewCategory=result.reviewCategory;if(Number.isFinite(s.questionStarted))record.seconds=Math.max(0,Math.round((now-s.questionStarted)/1000));}
 if(s.mode==='ieltsReading'&&Number.isFinite(s.questionStarted))record.seconds=Math.max(0,Math.round((now-s.questionStarted)/1000));
 if(s.mode==='part7'){record.family=q.family;if(Number.isFinite(s.questionStarted))record.seconds=Math.max(0,Math.round((now-s.questionStarted)/1000));}
 if(result.accuracy!==undefined)record.accuracy=result.accuracy;
 s.results.push(record);return record;
}
export function advancePractice(s,now=Date.now()){
 if(!s?.result)return false;s.index++;s.questionStarted=now;s.result=null;s.hint=false;s.plays=0;s.draft='';s.rated=null;if(s.index>=s.items.length)s.finishedAt=now;return true;
}
const MODES={british:['British English Club · 情境挑戰','12 個真實生活語境 · 🇬🇧 英式','幽默、反諷、俚語、委婉拒絕'],ieltsReading:['Academic Reading · T/F/NG','11 題','證據定位、False vs Not given'],ieltsListening:['Listening · 筆記填空','10 題 · 🇬🇧 英式','時間、費用與字詞拼寫'],toeflReading:['Reading · 2026 題型','6 題','Complete the Words、生活及學術閱讀'],toeflListening:['Listening · 2026 美式聽力','7 題 · 🇺🇸 美式口音','校園對話、公告、海洋與心理學講座'],toeflBuild:['Writing · Build a Sentence','3 題','重組句子'],listenWord:['聽音辨字','最多 8 詞','聽英語拼寫單字'],collocation:['搭配詞與一字多義','8 題','用語境分辨同一單字不同用法'],part5:['Part 5 · 句子填空','10 題｜5 分鐘建議目標','文法、詞性、連接詞、字彙'],part6:['Part 6 · 段落填空','每次一篇 4 題｜4 分鐘建議目標','連貫與句子插入'],part7:['Part 7 · 文章閱讀','6–10 題｜依題數計時','單篇、雙篇、三篇，附原文證據'],listening:['Blind Listening · 盲聽','3 組音訊／6 題','不先顯示原文'],dictation:['Dictation · 聽寫','5 句／輪','漏字、錯字、額外字詞比對'],recall:['Word Summoning · 拼字召喚','最多 10 詞／輪','優先到期與不熟詞彙']};
export function readingStats(records=[]){
 const rows=records.filter(r=>r?.mode==='part7'&&typeof r.correct==='boolean'&&readingIndex.has(r.questionId));
 return Object.entries(READING_FAMILIES).map(([id,label])=>{
 const group=rows.filter(r=>readingIndex.get(r.questionId).family===id);
 const timed=group.filter(r=>Number.isFinite(r.seconds)&&r.seconds>=0);
 return {id,label,count:group.length,correct:group.filter(r=>r.correct).length,timed:timed.length,average:timed.length?Math.round(timed.reduce((n,r)=>n+r.seconds,0)/timed.length):null};
 });
}
function readingStatsPanel(records){
 return '<details class="card"><summary>閱讀速度與正確率</summary><p class="small muted">依實際作答統計，包含重測；耗時含閱讀及作答、不含答後解析，並非純閱讀速度。</p>'+readingStats(records).map(x=>'<p class="small"><strong>'+esc(x.label)+'</strong> · '+(x.count?x.correct+'/'+x.count+'（'+Math.round(100*x.correct/x.count)+'%）':'尚無紀錄')+' · '+(x.average===null?'尚無計時':x.average+' 秒／題（'+x.timed+' 筆）')+'</p>').join('')+'</details>';
}
export function renderSkillLab(view,s,store){
 const modes=view==='listening'?['listening','dictation']:view==='recall'?['recall','listenWord','collocation']:view==='british'?['british']:view==='ielts'?['ieltsReading','ieltsListening']:view==='toefl'?['toeflReading','toeflListening','toeflBuild']:['part5','part6','part7'];
 const title=view==='british'?'British English Club 英式英文俱樂部':view==='ielts'?'IELTS Academic 雅思訓練中心':view==='toefl'?'TOEFL iBT 托福訓練中心':view==='listening'?'Listening Lab 聽力實驗室':view==='recall'?'Word Summoning 詞彙召喚':'TOEIC Reading Rescue 多益閱讀救援';
 const picture=view==='british'?'everyday-stories':view==='ielts'||view==='toefl'?'editorial-lab':view==='listening'?'the-experiment':view==='recall'?'game-arena':'press-editorial';
 const savedHistory=practiceHistory(),history=Object.values(savedHistory).filter(x=>x&&modes.includes(x.mode));
 const reviewCount=mode=>[...reviewPlan(savedHistory,mode).values()].filter(x=>x.status==='due').length;
 const reviewNote=view==='toeic'||modes.includes('part5')?'<p class="small muted">錯題重測：Part 5 到期 '+reviewCount('part5')+' 題 · Part 7 到期 '+reviewCount('part7')+' 題。依到期、新題、已練習題排序；未到期提前答對不推進排程。錯題從 1 天重新開始，到期答對且無提示後依序 3 天、7 天重測。</p>':'';
 const familyPanel=modes.includes('part5')?'<details class="card" id="part5FamilyReview"><summary>文法觀念重測 · 1 / 3 / 7 天</summary><p class="small muted">不同句子驗證同觀念；同原題、提前答對或提示作答不推進。沒有紀錄的觀念不宣稱掌握。</p>'+Object.entries(FAMILY_LABELS).map(([id,label])=>{const p=familyReviewPlan(savedHistory).get(id);return '<p class="small"><strong>'+esc(label)+'</strong> · '+(!p?'尚未觀察':p.status==='verified'?'完成三階段變形重測':p.status==='observed'?'已有作答，未啟動重測':(p.status==='due'?'到期':'等待')+' · '+p.stage+'/3 階段 · '+new Date(p.due).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'}))+'</p>';}).join('')+'</details>':'';
 const readingPanel=modes.includes('part7')?'<details class="card"><summary>閱讀技巧重測 · 1 / 3 / 7 天</summary><p class="small muted">到期、無提示、不同文章組答對才推進；文章不足時維持待重測。</p>'+Object.entries(READING_FAMILIES).map(([id,label])=>{const p=readingReviewPlan(savedHistory).get(id);return '<p class="small">'+esc(label)+' · '+(!p?'未啟動重測':p.status==='verified'?'完成三階段':(p.status==='due'?'到期':'等待')+' · '+p.stage+'/3 · '+new Date(p.due).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'}))+'</p>';}).join('')+'</details>':'';
 const hero='<section class="hero-card hero-poster learning-hero" style="--hero-img:url(./assets/posters/'+picture+'.webp)"><div class="eyebrow">SKILL STUDIO · '+esc(view.toUpperCase())+'</div><h1>'+title+'</h1><p>原創練習 · 本機保存進度</p></section>';
 if(!s||!modes.includes(s.mode))return hero+'<section class="card"><div class="row between"><h2>選擇挑戰</h2><span class="tag neutral">已作答 '+history.length+' 次</span></div><div class="skill-grid">'+modes.map(m=>'<button type="button" class="skill-mode" data-skill-start="'+m+'"><span class="eyebrow">'+esc(MODES[m][1])+'</span><strong>'+esc(MODES[m][0])+'</strong><small>'+esc(MODES[m][2])+'</small><span class="skill-cta">開始挑戰 →</span></button>').join('')+'</div>'+reviewNote+familyPanel+readingPanel+(modes.includes('part7')?readingStatsPanel(history):'')+(view==='recall'?'<button type="button" class="btn primary" data-match-start>詞義配對魔法陣 · 6 組 →</button>':'')+'<p class="small muted">多益與考試練習為原創自編題。聽力與聽寫優先播放合法真人錄音；尚無真人檔的題目會自動切換為瀏覽器合成語音（非真人）朗讀，也可隨時跳過。</p></section>';
 if(s.index>=s.items.length){
 const total=s.results.length,correct=s.results.filter(x=>x.correct).length,unassisted=s.results.filter(x=>x.correct&&!x.hint).length;
 const scripts=[...new Map(s.items.filter(x=>x.transcript).map(x=>[x.group,x.transcript]))];
 const errors=s.results.filter(x=>!x.correct);
 const times=s.results.filter(x=>Number.isFinite(x.seconds));const speed=['part5','part7','ieltsReading'].includes(s.mode)&&times.length?'<p class="small muted">已答題目平均用時 '+Math.round(times.reduce((n,x)=>n+x.seconds,0)/times.length)+' 秒（含作答前停留、不含答案解析）</p>':'';
 return hero+'<section class="card"><div class="eyebrow">MISSION COMPLETE</div><h2>本輪挑戰完成</h2><div class="skill-results"><div><small>正確</small><strong>'+correct+'/'+total+'</strong></div><div><small>無提示正確</small><strong>'+unassisted+'/'+total+'</strong></div><div><small>經過時間</small><strong>'+Math.round((s.finishedAt-s.started)/1000)+' 秒</strong></div></div>'+ (s.mode==='dictation'?'<p>平均字詞準確率：'+Math.round(s.results.reduce((n,x)=>n+(x.accuracy||0),0)/Math.max(1,total))+'%</p>':'') +speed+(s.mode==='part7'?readingStatsPanel(s.results):'')+'<h3>本輪需加強</h3><p>'+esc(errors.length?errors.map(x=>x.skill).join('、'):'本輪沒有錯題')+'</p>'+scripts.map(([t,v])=>'<details class="skill-document"><summary>'+esc(t)+' · 逐字稿</summary><p>'+esc(v)+'</p></details>').join('')+'<div class="row mt-md"><button class="btn primary" data-skill-start="'+s.mode+'">再挑戰</button><button class="btn" data-skill-exit>返回大廳</button></div></section>';
 }
 const q=s.items[s.index],r=s.result, isText=['recall','dictation','fill','text'].includes(q.kind);
 const docs=(q.docs||[]).map(([t,v])=>'<article class="skill-document"><div class="row between"><h3>'+esc(t)+'</h3><button type="button" class="btn sm" data-speak="'+esc(v)+'">🔊 朗讀</button></div><div>'+esc(v)+'</div></article>').join('');
 const sound=['listening','dictation','fill'].includes(q.kind)?'<div class="skill-audio"><strong>LISTEN FIRST</strong><p>優先播放合法真人錄音；若本題尚未收錄真人檔，按播放會自動以瀏覽器合成語音（非真人）朗讀。逐字稿於作答後揭曉。</p><div class="row"><button type="button" class="btn primary" data-skill-play>▶ 播放音訊</button><button type="button" class="btn" data-act="stopSpeak">停止</button>'+(!r?'<button type="button" class="btn" data-skill-skip>跳過本題 →</button>':'')+'</div><label class="small">播放速度 <select id="skillRateSelect" class="field"><option value="0.75" '+(s.audioRate===0.75?'selected':'')+'>0.75×</option><option value="0.92" '+(!s.audioRate||s.audioRate===0.92?'selected':'')+'>0.92×</option><option value="1.05" '+(s.audioRate===1.05?'selected':'')+'>1.05×</option></select></label><small class="muted" id="skillPlays">本題已播放：'+s.plays+' 次</small></div>':'';
 const prompt=q.kind==='recall'?'<div class="skill-clue"><span class="tag">'+esc(q.pos||'Vocabulary')+'</span><h3>'+esc(q.en)+'</h3><p>'+esc(q.zh)+'</p>'+(s.hint?'<p>提示：'+esc(q.expected[0])+' 開頭，'+q.expected.length+' 個字元。</p>':'')+'</div>':q.kind==='dictation'?'<h3>請輸入聽到的完整句子。</h3>':'<h3>'+esc(q.stem)+'</h3>';
 const controls=isText?'<label for="skillInput" class="small">你的英文答案</label><textarea id="skillInput" class="field" rows="'+(q.kind==='dictation'?3:2)+'" autocomplete="off" autocapitalize="off" spellcheck="false" '+(r?'disabled':'')+' placeholder="Type in English...">'+esc(r?.input??s.draft??'')+'</textarea>'+(!r?'<div class="row mt-sm">'+(q.kind==='recall'&&!s.hint?'<button class="btn" data-skill-hint>召喚提示</button>':'')+'<button class="btn primary" data-skill-submit>確認答案</button></div>':''):
 '<div class="stack">'+q.options.map((o,i)=>'<button class="btn skill-option '+(r&&i===q.answer?'skill-correct':r&&i===r.input?'skill-wrong':'')+'" data-skill-choice="'+i+'" '+(r?'disabled':'')+'>'+(r&&i===q.answer?'✓ ':r&&i===r.input?'✕ ':'')+String.fromCharCode(65+i)+'. '+esc(o)+'</button>').join('')+'</div>';
 const readingEvidence=r&&['part7','ieltsReading'].includes(s.mode)&&q.evidence?'<section class="skill-document"><h3>Evidence Locator · 原文證據</h3>'+q.evidence.map(([i,quote])=>'<p><strong>'+esc(q.docs[i][0])+'</strong> · '+esc(quote)+'</p>').join('')+(q.paraphrase?'<h3>Paraphrase · 同義改寫</h3><p>'+esc(q.paraphrase)+'</p>':'')+(q.distractors?'<h3>Distractor Analysis · 選項辨析</h3>'+q.distractors.map((reason,i)=>'<p>'+String.fromCharCode(65+i)+'. '+esc(reason)+'</p>').join(''):'')+'</section>':'';
 const listeningEvidence=r&&s.mode==='ieltsListening'&&q.evidence?'<section class="skill-document"><h3>Listening Evidence · 聽力證據</h3><p>'+esc(q.evidence)+'</p><h3>Paraphrase · 同義替換</h3><p>'+esc(q.paraphrase)+'</p>'+(!r.correct?'<p class="small">建議檢查：'+esc(({ 'number-time-review':'數字／時間辨識與格式','word-limit-review':'字數限制或多填文字','spelling-word-review':'拼字或聽錯單字','answer-review':'答案辨識'})[r.reviewCategory]||'答案辨識')+'。僅依答案分類，不能確定實際錯因。</p>':'')+'<details><summary>完整逐字稿</summary><p>'+esc(q.transcript)+'</p></details></section>':'';
 const feedback=r?'<div class="callout '+(r.correct?'ok':'bad')+' mt-md"><strong>'+(r.correct?'✓ 答對了':'✕ 需要再練習')+'</strong>'+(q.kind==='dictation'?'<p>'+esc(q.expected)+'</p><p>字詞準確率 '+r.accuracy+'%（忽略大小寫及標點）</p><div class="dictation-diff">'+r.changes.map(c=>'<span class="diff-'+c.kind+'">'+esc(c.kind==='match'?c.expected:c.kind==='missing'?'漏：'+c.expected:c.kind==='extra'?'多：'+c.actual:c.actual+' → '+c.expected)+'</span>').join('')+'</div>':q.kind==='recall'?'<p>答案：<strong>'+esc(q.expected)+'</strong></p><p>熟練度自評（可不評）：</p><div class="row">'+['不熟','認得','熟悉','會使用'].map((x,i)=>'<button type="button" class="btn sm '+(s.rated===i?'selected':'')+'" data-skill-rate="'+i+'" '+(s.rated!==null&&s.rated!==undefined?'disabled':'')+'>'+x+'</button>').join('')+'</div>':['fill','text'].includes(q.kind)?'<p>參考答案：<strong>'+esc(q.expected)+'</strong></p><p class="small muted">固定答案比對；合理但未收錄的表達可能不被接受。</p>':'<p>'+esc(q.why)+'</p>')+'</div><button class="btn primary mt-sm" data-skill-next>下一題 →</button>':'';
 return hero+'<section class="card"><div class="row between"><div><div class="eyebrow">'+esc(MODES[s.mode][0])+'</div><h2>第 '+(s.index+1)+' / '+s.items.length+' 題</h2></div><button type="button" class="btn sm" data-skill-exit>結束本輪</button></div><div class="journey-bar"><span style="width:'+Math.round(s.index/s.items.length*100)+'%"></span></div>'+(s.target?'<p class="small muted">建議時間 '+Math.round(s.target/60)+' 分鐘 · 已用 <span id="skillElapsed">'+Math.floor((Date.now()-s.started)/1000)+'</span> 秒（不強制交卷）</p>':'')+docs+sound+prompt+controls+readingEvidence+listeningEvidence+feedback+'</section>';
}

// Two-column matching. Incorrect pairs remain available to retry.
export function makeMatch(store){
 const ranked=shuffle(store.getMasterVocabulary().filter(w=>w.word&&w.en&&w.en.length<=130&&w.en.toLowerCase().trim()!==w.word.toLowerCase().trim())).sort((a,b)=>Number(b.state?.seen&&b.state.dueAt<=Date.now())-Number(a.state?.seen&&a.state.dueAt<=Date.now()));
 const selected=[],meanings=new Set();for(const w of ranked){const m=w.en.toLowerCase().trim();if(!meanings.has(m)){meanings.add(m);selected.push({id:w.key,word:w.word,en:w.en});}if(selected.length===6)break;}
 if(selected.length<4)return null;
 return {words:shuffle(selected),definitions:shuffle(selected),matched:[],word:null,definition:null,attempts:[],first:Object.create(null),feedback:'',id:'match-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)};
}
export function gradeMatch(s,now=Date.now()){
 if(!s?.word||!s.definition||s.matched.includes(s.word)||s.matched.includes(s.definition)||!s.words.some(w=>w.id===s.word)||!s.definitions.some(w=>w.id===s.definition))return null;
 const correct=s.word===s.definition,key=s.word,record={id:s.id+'-'+s.attempts.length,questionId:'match:'+key,mode:'matching',skill:'英英詞義配對',correct,hint:false,plays:0,at:new Date(now).toISOString()};
 if(!Object.hasOwn(s.first,key))s.first[key]=correct;
 s.attempts.push(record);if(correct)s.matched.push(key);s.feedback=correct?'配對成功！':'這兩個不相符，再試一次。';s.word=null;s.definition=null;return record;
}
export function renderMatch(s){
 const first=Object.values(s.first).filter(Boolean).length,done=s.matched.length===s.words.length;
 const btn=(w,type)=>'<button type="button" class="btn match-choice '+(s.matched.includes(w.id)?'matched':s[type]===w.id?'selected':'')+'" data-match-'+type+'="'+esc(w.id)+'" aria-pressed="'+(s[type]===w.id)+'" '+(s.matched.includes(w.id)?'disabled':'')+'>'+esc(type==='word'?w.word:w.en)+(s.matched.includes(w.id)?' ✓':'')+'</button>';
 return '<section class="hero-card hero-poster learning-hero" style="--hero-img:url(./assets/posters/game-arena.webp)"><div class="eyebrow">LEXICON · THE MATCHING SPELL</div><h1>詞義配對魔法陣</h1><p>左側英文單字，右側簡單英文解釋。配對成功後鎖定；錯誤可重試，不會假裝已掌握。</p></section><section class="card"><div class="row between"><h2>'+s.matched.length+' / '+s.words.length+' 組配對</h2><button class="btn sm" data-match-exit>返回詞彙遊戲</button></div><div class="journey-bar"><span style="width:'+Math.round(s.matched.length/s.words.length*100)+'%"></span></div>'+(done?'<h3>魔法陣完成！</h3><p>第一次配對正確：'+first+' / '+s.words.length+' · 累計嘗試 '+s.attempts.length+' 次</p><button class="btn primary" data-match-start>新的魔法陣</button>':'<div class="match-board"><div class="stack"><h3>WORDS</h3>'+s.words.map(w=>btn(w,'word')).join('')+'</div><div class="stack"><h3>MEANINGS</h3>'+s.definitions.map(w=>btn(w,'definition')).join('')+'</div></div><button class="btn primary" data-match-check '+(!s.word||!s.definition?'disabled':'')+'>連結符文 →</button><p role="status" class="small muted">'+esc(s.feedback||'各選一個單字及解釋，再確認配對。')+'</p>')+'</section>';
}
