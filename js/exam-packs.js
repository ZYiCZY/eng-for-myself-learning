// Small original exam and British pragmatics practice packs. No official questions.
const q=(id,stem,options,answer,why,skill,extra={})=>({id,stem,options,answer,why,skill,...extra});
const scene=(id,dialogue,stem,options,answer,why,skill)=>q(id,stem,options,answer,why,skill,{docs:[['Conversation',dialogue]]});
export const BRITISH=[
scene('br-01','The kettle has exploded. Oliver looks at the pieces.\nOliver: Well, that is slightly inconvenient.','What is Oliver doing?',['Describing a tiny problem literally','Understating a serious problem for humour','Asking for help','Complimenting the kettle'],1,'slightly inconvenient 是刻意輕描淡寫。語氣可能帶有乾式幽默。','Understatement'),
scene('br-02','Lily arrives at a picnic during a downpour.\nBen: Lovely weather for it.','What is the likely meaning in this context?',['The weather is perfect','Ben wants a weather report','The rain is unpleasant; he is being ironic','Ben is leaving the country'],2,'字面是讚美天氣，但下大雨的情境讓它成為反諷。不是只看單字就能判定。','Sarcasm'),
scene('br-03','Friend: Fancy a cuppa?\nYou want some tea.','Choose a natural informal response.',['Go on, then. Cheers.','I hereby accept your beverage.','I am afraid I must decline.','Perhaps you could send an invoice.'],0,'Fancy a cuppa? = Would you like a cup of tea? Go on, then 可自然接受。','Casual conversation'),
scene('br-04','A colleague asks you to work this Sunday. You cannot.','Which response is polite and gives an alternative?',['No. Never.','That is out of the question.','I am afraid I cannot do Sunday, but Saturday works for me.','I am knackered, mate.'],2,'I’m afraid + 子句可柔化拒絕，再提出替代方案。此處語氣適合一般工作情境。','Polite refusal'),
scene('br-05','Maya: I have been working since six this morning. I am absolutely knackered.','What does knackered mean?',['Very pleased','Very tired','Very wealthy','Very punctual'],1,'knackered = exhausted。英式非正式用語，正式寫作改用 exhausted。','Slang'),
scene('br-06','Ben bought forty tea towels instead of four.\nLily: Brilliant. We can open a towel museum.','What does Brilliant suggest here?',['Literal praise for a museum plan','An invitation to a museum','She wants to buy a towel','Playful sarcasm about the mistake'],3,'Brilliant 可是真心讚美，也可因反差而反諷；此處是後者。','Sarcasm'),
scene('br-07','A friend invites you to a loud party. You prefer to stay home.','Which is a soft informal refusal?',['I think I will give it a miss, thanks.','I am sorry, I have already been there.','Go on, then. Count me in.','You really should cancel the party.'],0,'give it a miss = decide not to go or take part。友善非正式。','Polite refusal'),
scene('br-08','Ruth: You can have Friday off if you cover Saturday.\nMaya: Fair enough.','What does Fair enough communicate?',['A demand for money','An insult','Acceptance that the suggestion is reasonable','A complaint about weather'],2,'Fair enough = that seems reasonable。也可能只是承認對方觀點，不一定表示熱烈認同。','Natural responses'),
scene('br-09','A teammate has fixed your laptop.\nYou: Cheers for sorting that out.','What are you communicating?',['Thanks for resolving the problem','An invitation to a toast only','A request to sort files alphabetically','A complaint about the laptop'],0,'Cheers for ... = thanks for ...；sort something out = resolve it。口語用法。','Everyday phrases'),
scene('br-10','Ben: I missed the last train. I am gutted.','How is Ben feeling?',['Excited','Extremely disappointed','Sleepy','Confident'],1,'gutted = very disappointed。適合朋友間表達，不建議放入正式報告。','Slang'),
scene('br-11','At a café, your friend says, “I am sorted, thanks.” after you offer another drink.','What is the likely meaning?',['They want another drink','They want to order alphabetically','They have everything they need','They cannot find their wallet'],2,'I’m sorted = I have what I need / everything is arranged。','Natural responses'),
scene('br-12','Your manager says, “Could you possibly send the revised report by noon?”','What is this?',['A statement about a past report','A joke that cannot be understood','A refusal to receive a report','A softened request'],3,'Could you possibly ...? 是委婉請求，並非問抽象可能性。','Politeness')
];
const ieltsPassage='In a fictional university study, 60 volunteers completed a vocabulary task. Half reviewed the words immediately, while the other half reviewed them two days later. Both groups took a final test one week after the initial session. The delayed-review group achieved a higher average score. The researchers cautioned that the study did not examine whether the effect persisted beyond one week. The participants were recruited from a single university.';
const tf=['True','False','Not given'];
export const IELTS_READING=[
q('ir-01','The study involved 60 volunteers.',tf,0,'文中直接支持。','True / False / Not given',{docs:[['Reading passage · fictional study',ieltsPassage]]}),
q('ir-02','Both groups reviewed the words immediately.',tf,1,'一組立即複習，另一組兩天後複習，與原文矛盾。','True / False / Not given',{docs:[['Reading passage · fictional study',ieltsPassage]]}),
q('ir-03','The participants were all studying psychology.',tf,2,'只說來自同一所大學，沒有說科系；Not given 不等於 False。','True / False / Not given',{docs:[['Reading passage · fictional study',ieltsPassage]]}),
q('ir-04','The researchers measured the effect for six months.',tf,1,'原文說沒有研究一週以後的效果。','True / False / Not given',{docs:[['Reading passage · fictional study',ieltsPassage]]}),
q('ir-05','The delayed-review group scored higher on average.',tf,0,'achieved a higher average score。','True / False / Not given',{docs:[['Reading passage · fictional study',ieltsPassage]]})
];
IELTS_READING.forEach((item,i)=>{const [quote,paraphrase,why]=[["60 volunteers completed a vocabulary task.","involved = included","原文明確說60人。"],["Half reviewed the words immediately, while the other half reviewed them two days later.","immediately = straight away","只有一半立即複習。"],["The participants were recruited from a single university.","recruited = selected to participate","只知道學校，科系沒有提供。"],["The researchers cautioned that the study did not examine whether the effect persisted beyond one week.","persisted = continued","六個月的測量與一週限制矛盾。"],["The delayed-review group achieved a higher average score.","achieved = obtained","原文直接支持平均成績較高。"]][i];item.evidence=[[0,quote]];item.paraphrase=paraphrase;item.why=why;item.distractors=['原文支持才選 True。','原文有相反資訊才選 False。','資訊不足才選 Not given。'];});
IELTS_READING.push(...[
  {
    "id": "ir-06",
    "stem": "Before September, visitors needed a reservation to use a study room.",
    "options": [
      "True",
      "False",
      "Not given"
    ],
    "answer": 1,
    "why": "原文直接否定需要預約。",
    "skill": "True / False / Not given",
    "docs": [
      [
        "Reading passage · fictional policy",
        "A fictional municipal library introduced a reservation system for its study rooms in September. Previously, visitors could occupy any vacant room without booking. Under the new arrangement, rooms may be reserved online for up to two hours per day. Visitors without internet access can request a reservation at reception. The library kept two rooms available exclusively for walk-in users. During the first month, staff recorded fewer disputes over room availability than in August. However, they did not collect information about changes in overall visitor numbers. The library plans to review the policy after six months before deciding whether to extend it to other branches."
      ]
    ],
    "evidence": [
      [
        0,
        "Previously, visitors could occupy any vacant room without booking."
      ]
    ],
    "paraphrase": "without booking = without making a reservation",
    "distractors": [
      "原文支持才選 True。",
      "原文有相反資訊才選 False。",
      "原文不足以判斷才選 Not given。"
    ]
  },
  {
    "id": "ir-07",
    "stem": "A visitor can reserve a room at reception.",
    "options": [
      "True",
      "False",
      "Not given"
    ],
    "answer": 0,
    "why": "原文提供櫃台預約途徑。",
    "skill": "True / False / Not given",
    "docs": [
      [
        "Reading passage · fictional policy",
        "A fictional municipal library introduced a reservation system for its study rooms in September. Previously, visitors could occupy any vacant room without booking. Under the new arrangement, rooms may be reserved online for up to two hours per day. Visitors without internet access can request a reservation at reception. The library kept two rooms available exclusively for walk-in users. During the first month, staff recorded fewer disputes over room availability than in August. However, they did not collect information about changes in overall visitor numbers. The library plans to review the policy after six months before deciding whether to extend it to other branches."
      ]
    ],
    "evidence": [
      [
        0,
        "Visitors without internet access can request a reservation at reception."
      ]
    ],
    "paraphrase": "request a reservation = ask to book",
    "distractors": [
      "原文支持才選 True。",
      "原文有相反資訊才選 False。",
      "原文不足以判斷才選 Not given。"
    ]
  },
  {
    "id": "ir-08",
    "stem": "The total number of library visitors increased in September.",
    "options": [
      "True",
      "False",
      "Not given"
    ],
    "answer": 2,
    "why": "沒有總人數變化資料，不能推論增加或減少。",
    "skill": "True / False / Not given",
    "docs": [
      [
        "Reading passage · fictional policy",
        "A fictional municipal library introduced a reservation system for its study rooms in September. Previously, visitors could occupy any vacant room without booking. Under the new arrangement, rooms may be reserved online for up to two hours per day. Visitors without internet access can request a reservation at reception. The library kept two rooms available exclusively for walk-in users. During the first month, staff recorded fewer disputes over room availability than in August. However, they did not collect information about changes in overall visitor numbers. The library plans to review the policy after six months before deciding whether to extend it to other branches."
      ]
    ],
    "evidence": [
      [
        0,
        "However, they did not collect information about changes in overall visitor numbers."
      ]
    ],
    "paraphrase": "overall visitor numbers = total number of visitors",
    "distractors": [
      "原文支持才選 True。",
      "原文有相反資訊才選 False。",
      "原文不足以判斷才選 Not given。"
    ]
  },
  {
    "id": "ir-09",
    "stem": "All study rooms are reserved exclusively through the online system.",
    "options": [
      "True",
      "False",
      "Not given"
    ],
    "answer": 1,
    "why": "兩間保留給現場使用者，與 all 矛盾。",
    "skill": "True / False / Not given",
    "docs": [
      [
        "Reading passage · fictional policy",
        "A fictional municipal library introduced a reservation system for its study rooms in September. Previously, visitors could occupy any vacant room without booking. Under the new arrangement, rooms may be reserved online for up to two hours per day. Visitors without internet access can request a reservation at reception. The library kept two rooms available exclusively for walk-in users. During the first month, staff recorded fewer disputes over room availability than in August. However, they did not collect information about changes in overall visitor numbers. The library plans to review the policy after six months before deciding whether to extend it to other branches."
      ]
    ],
    "evidence": [
      [
        0,
        "The library kept two rooms available exclusively for walk-in users."
      ]
    ],
    "paraphrase": "exclusively = only",
    "distractors": [
      "原文支持才選 True。",
      "原文有相反資訊才選 False。",
      "原文不足以判斷才選 Not given。"
    ]
  },
  {
    "id": "ir-10",
    "stem": "Staff recorded fewer disagreements about room availability after the change.",
    "options": [
      "True",
      "False",
      "Not given"
    ],
    "answer": 0,
    "why": "原文支持爭議減少。",
    "skill": "True / False / Not given",
    "docs": [
      [
        "Reading passage · fictional policy",
        "A fictional municipal library introduced a reservation system for its study rooms in September. Previously, visitors could occupy any vacant room without booking. Under the new arrangement, rooms may be reserved online for up to two hours per day. Visitors without internet access can request a reservation at reception. The library kept two rooms available exclusively for walk-in users. During the first month, staff recorded fewer disputes over room availability than in August. However, they did not collect information about changes in overall visitor numbers. The library plans to review the policy after six months before deciding whether to extend it to other branches."
      ]
    ],
    "evidence": [
      [
        0,
        "During the first month, staff recorded fewer disputes over room availability than in August."
      ]
    ],
    "paraphrase": "disputes = disagreements",
    "distractors": [
      "原文支持才選 True。",
      "原文有相反資訊才選 False。",
      "原文不足以判斷才選 Not given。"
    ]
  },
  {
    "id": "ir-11",
    "stem": "The library has already decided to extend the policy to other branches.",
    "options": [
      "True",
      "False",
      "Not given"
    ],
    "answer": 1,
    "why": "原文表示尚未決定，與 has already decided 矛盾。",
    "skill": "True / False / Not given",
    "docs": [
      [
        "Reading passage · fictional policy",
        "A fictional municipal library introduced a reservation system for its study rooms in September. Previously, visitors could occupy any vacant room without booking. Under the new arrangement, rooms may be reserved online for up to two hours per day. Visitors without internet access can request a reservation at reception. The library kept two rooms available exclusively for walk-in users. During the first month, staff recorded fewer disputes over room availability than in August. However, they did not collect information about changes in overall visitor numbers. The library plans to review the policy after six months before deciding whether to extend it to other branches."
      ]
    ],
    "evidence": [
      [
        0,
        "The library plans to review the policy after six months before deciding whether to extend it to other branches."
      ]
    ],
    "paraphrase": "review before deciding = assess first, then decide",
    "distractors": [
      "原文支持才選 True。",
      "原文有相反資訊才選 False。",
      "原文不足以判斷才選 Not given。"
    ]
  }
]);
const ieltsAudio='Welcome to the campus photography workshop. The session takes place on Saturday in the media centre. Please arrive at nine fifteen. The registration fee is twelve pounds, and participants should bring a camera and a notebook.';
export const IELTS_LISTEN=[
{ id:'il-01',kind:'fill',transcript:ieltsAudio,stem:'Workshop location: the ______ centre. ONE WORD ONLY.',expected:'media',accept:['media'],skill:'筆記填空'},
{ id:'il-02',kind:'fill',transcript:ieltsAudio,stem:'Arrival time: ______. A NUMBER / TIME.',expected:'9:15',accept:['9:15','09:15','9.15','09.15','nine fifteen'],skill:'筆記填空'},
{ id:'il-03',kind:'fill',transcript:ieltsAudio,stem:'Registration fee: £______. A NUMBER.',expected:'12',accept:['12','twelve'],skill:'筆記填空'},
{ id:'il-04',kind:'fill',transcript:ieltsAudio,stem:'Bring a camera and a ______. ONE WORD ONLY.',expected:'notebook',accept:['notebook'],skill:'筆記填空'}
];
IELTS_LISTEN.forEach((q,i)=>Object.assign(q,[{answerType:'spelling',paraphrase:'location = place',evidence:'The session takes place on Saturday in the media centre.'},{answerType:'time',paraphrase:'arrival time = time to arrive',evidence:'Please arrive at nine fifteen.'},{answerType:'number',paraphrase:'registration fee = cost of signing up',evidence:'The registration fee is twelve pounds, and participants should bring a camera and a notebook.'},{answerType:'spelling',paraphrase:'bring = take with you',evidence:'The registration fee is twelve pounds, and participants should bring a camera and a notebook.'}][i]));
IELTS_LISTEN.push(...[{"id":"il-05","kind":"fill","transcript":"Good morning. This is the Riverside language centre. Our evening course starts on the seventeenth of March. The introductory session is in the reception hall. The course costs eighty-five pounds, including materials. Please bring your membership card. The coordinator is Ms Bennett, spelled B E N N E T T. If you cannot attend, email us at least two days before the session.","stem":"Course begins: ______ March. ONE NUMBER ONLY.","expected":"17","accept":["17","17th","seventeenth"],"answerType":"number","paraphrase":"starts on = begins on","evidence":"Our evening course starts on the seventeenth of March.","skill":"數字與日期"},{"id":"il-06","kind":"fill","transcript":"Good morning. This is the Riverside language centre. Our evening course starts on the seventeenth of March. The introductory session is in the reception hall. The course costs eighty-five pounds, including materials. Please bring your membership card. The coordinator is Ms Bennett, spelled B E N N E T T. If you cannot attend, email us at least two days before the session.","stem":"Introductory session: the ______ hall. ONE WORD ONLY.","expected":"reception","accept":["reception"],"answerType":"spelling","paraphrase":"introductory = first","evidence":"The introductory session is in the reception hall.","skill":"拼字與詞彙"},{"id":"il-07","kind":"fill","transcript":"Good morning. This is the Riverside language centre. Our evening course starts on the seventeenth of March. The introductory session is in the reception hall. The course costs eighty-five pounds, including materials. Please bring your membership card. The coordinator is Ms Bennett, spelled B E N N E T T. If you cannot attend, email us at least two days before the session.","stem":"Course fee: £______. ONE NUMBER ONLY.","expected":"85","accept":["85","eighty-five","eighty five"],"answerType":"number","paraphrase":"costs = fee is","evidence":"The course costs eighty-five pounds, including materials.","skill":"數字與日期"},{"id":"il-08","kind":"fill","transcript":"Good morning. This is the Riverside language centre. Our evening course starts on the seventeenth of March. The introductory session is in the reception hall. The course costs eighty-five pounds, including materials. Please bring your membership card. The coordinator is Ms Bennett, spelled B E N N E T T. If you cannot attend, email us at least two days before the session.","stem":"Bring your ______ card. ONE WORD ONLY.","expected":"membership","accept":["membership"],"answerType":"spelling","paraphrase":"bring = take with you","evidence":"Please bring your membership card.","skill":"拼字與詞彙"},{"id":"il-09","kind":"fill","transcript":"Good morning. This is the Riverside language centre. Our evening course starts on the seventeenth of March. The introductory session is in the reception hall. The course costs eighty-five pounds, including materials. Please bring your membership card. The coordinator is Ms Bennett, spelled B E N N E T T. If you cannot attend, email us at least two days before the session.","stem":"Coordinator surname: ______. ONE WORD ONLY.","expected":"Bennett","accept":["Bennett"],"answerType":"spelling","paraphrase":"surname = family name","evidence":"The coordinator is Ms Bennett, spelled B E N N E T T.","skill":"拼字與詞彙"},{"id":"il-10","kind":"fill","transcript":"Good morning. This is the Riverside language centre. Our evening course starts on the seventeenth of March. The introductory session is in the reception hall. The course costs eighty-five pounds, including materials. Please bring your membership card. The coordinator is Ms Bennett, spelled B E N N E T T. If you cannot attend, email us at least two days before the session.","stem":"Notice required: at least ______ days. ONE NUMBER ONLY.","expected":"2","accept":["2","two"],"answerType":"number","paraphrase":"at least = no fewer than","evidence":"If you cannot attend, email us at least two days before the session.","skill":"數字與日期"}]);
const notice='Library Notice\nFrom 4 March, the east entrance will be closed for repairs. Students may use the west entrance between 8 a.m. and 10 p.m. Book returns remain available at both entrances. For assistance, email library staff.';
const passage='In urban areas, trees can reduce local temperatures by providing shade and releasing water vapour. However, the cooling effect varies with species, soil moisture and the layout of surrounding buildings. A city planning team should therefore assess local conditions before choosing where to plant trees. A single measurement taken in one park cannot establish the cooling effect across an entire city.';
export const TOEFL_READING=[
{ id:'tr-01',kind:'text',stem:'Complete the missing letters: Researchers need reliable evi_____ (5 letters) before drawing conclusions.',expected:'dence',accept:['dence','evidence'],skill:'Complete the Words'},
{ id:'tr-02',kind:'text',stem:'Complete the missing letters: The results were con____ent (4 letters) across all three trials.',expected:'sist',accept:['sist','consistent'],skill:'Complete the Words'},
q('tr-03','Which entrance should students use to enter the library?',['East','West','Both','Neither'],1,'The west entrance remains open.','Read in Daily Life',{docs:[['Campus notice',notice]]}),
q('tr-04','What remains available at the east entrance?',['Reading rooms','Book returns','Staff offices','New books'],1,'Book returns remain available at both entrances.','Read in Daily Life',{docs:[['Campus notice',notice]]}),
q('tr-05','Why should the planning team assess local conditions?',['Trees never provide shade','Cities have identical conditions','Cooling varies with several factors','Water vapour increases all temperatures'],2,'The cooling effect varies with species, moisture and building layout.','Read an Academic Passage',{docs:[['Academic passage',passage]]}),
q('tr-06','What is the author’s caution about one park measurement?',['It cannot establish a citywide effect','It proves every tree is effective','It measures species only','It must be discarded'],0,'單一測量不能推廣到整個城市。','Read an Academic Passage',{docs:[['Academic passage',passage]]})
];
export const TOEFL_LISTEN=[
q('tl-01','Choose the most appropriate response.',['Sure, I can send it this afternoon.','The seminar is held in Room 204 next week.','No, I already submitted my own assignment.','Yes, yesterday’s lecture lasted two hours.'],0,'對方要求寄出 notes；回應能否寄送才切題。','Listen and Choose a Response',{kind:'listening',transcript:'Could you email me the notes from yesterday’s seminar?'}),
q('tl-02','What should students do before entering the lab?',['Print a report','Collect a visitor badge','Bring lunch','Cancel their reservation'],1,'Students must collect a badge at reception.','Listen to an Announcement',{kind:'listening',transcript:'Attention, students attending the chemistry demonstration. Please collect a visitor badge from reception before entering the laboratory. The demonstration begins at ten o’clock.'}),
q('tl-03','What is the main point of the talk?',['All plants require the same amount of water','Plant growth depends on several environmental factors','Soil quality does not affect growth','Temperature is irrelevant'],1,'Light, water and temperature are all factors.','Listen to an Academic Talk',{kind:'listening',transcript:'Plant growth is influenced by several environmental conditions. Light provides energy for photosynthesis, but water availability and temperature also affect how efficiently plants grow. When researchers compare growth rates, they need to control these factors.'}),
q('tl-04','Why does the student visit the academic advisor?',['To complain about a noisy study room','To request permission to enroll in a full seminar','To submit a late scholarship form','To change her major to economics'],1,'學生說 the urban ecology seminar is listed as full，想詢問是否能加簽或排候補。','Campus Conversation',{kind:'listening',transcript:'Hi Professor Miller, I was hoping to get into your urban ecology seminar this semester, but the online portal shows it is already full. Is there any chance you are accepting a waitlist or signing override forms for senior students?'}),
q('tl-05','According to the announcement, what changed about the library hours?',['The library will close earlier on Fridays','Study rooms can no longer be reserved online','The third floor will stay open until midnight during finals week','Only graduate students may enter after nine'],2,'廣播明確說明 during finals week, the third-floor quiet zone will stay open until midnight。','Campus Announcement',{kind:'listening',transcript:'Attention, library patrons. Starting Monday for finals week, the third-floor quiet study zone will remain open until midnight, two hours later than usual. Please remember to reserve group study rooms through the student app at least one hour in advance.'}),
q('tl-06','What does the marine biology professor say helps coral reefs recover after warming events?',['Complete isolation from ocean currents','Heat-tolerant algae and reduced local pollution','Artificial lighting installed near the shore','Higher salt levels in coastal water'],1,'教授指出 heat-tolerant algae 與 reducing local runoff pollution 都有助珊瑚復原。','Academic Lecture · Marine Biology',{kind:'listening',transcript:'When ocean temperatures spike, corals often expel the microscopic algae that give them energy, a process called bleaching. Yet recent field studies show that not every reef responds identically. Reefs that host more heat-tolerant strains of algae—and face less local runoff pollution—recover significantly faster once water temperatures normalize.'}),
q('tl-07','What caution does the psychology lecturer emphasize about multitasking?',['It works best when listening to music','Switching rapidly between tasks actually reduces accuracy and slows completion','It improves long-term memory for complex texts','Only younger adults experience attention loss'],1,'講者說明大腦並非同時處理，而是快速切換，反而降低正確率並拉長完成時間。','Academic Lecture · Cognitive Psychology',{kind:'listening',transcript:'Many students believe they can read an academic chapter while replying to text messages without losing focus. In cognitive psychology, however, what we call multitasking is really rapid task-switching. Each switch carries a measurable cognitive cost, slowing down overall completion time and increasing subtle comprehension errors.'})
];
export const TOEFL_BUILD=[
{id:'tb-01',kind:'text',stem:'Arrange the chunks into a sentence: [the library] [could you tell me] [closes] [when]',expected:'Could you tell me when the library closes?',accept:['could you tell me when the library closes','could you tell me when the library closes?'],skill:'Build a Sentence'},
{id:'tb-02',kind:'text',stem:'Arrange the chunks: [the experiment] [because] [was postponed] [the equipment failed]',expected:'The experiment was postponed because the equipment failed.',accept:['the experiment was postponed because the equipment failed','because the equipment failed the experiment was postponed','because the equipment failed, the experiment was postponed'],skill:'Build a Sentence'},
{id:'tb-03',kind:'text',stem:'Arrange the chunks: [will receive] [students who register early] [a confirmation email]',expected:'Students who register early will receive a confirmation email.',accept:['students who register early will receive a confirmation email'],skill:'Build a Sentence'}
];
const COLLOCATIONS=[
q('co-01','The company needs to ____ a decision before Friday.',['do','make','take up','pay'],1,'make a decision = decide。','搭配詞'),
q('co-02','Please ____ attention to the change in the schedule.',['make','give up','pay','take off'],2,'pay attention to = notice carefully。','搭配詞'),
q('co-03','The researchers ____ an experiment to test their hypothesis.',['conducted','committed','caught','delivered'],0,'conduct an experiment = carry out an experiment。','搭配詞'),
q('co-04','We need to ____ the deadline if the equipment arrives late.',['catch','meet up','give','extend'],3,'extend a deadline = give more time。','搭配詞'),
q('co-05','“The bank will charge a fee.” What does charge mean?',['Run forward','Ask someone to pay','Power a battery','Accuse someone of a crime'],1,'charge 在 fee 的語境是收費。','一字多義'),
q('co-06','“I need to charge my phone.” What does charge mean?',['Ask for payment','Accuse someone','Put electrical energy into it','Run forward'],2,'charge a phone = recharge its battery。','一字多義'),
q('co-07','“The shop runs a loyalty programme.” What does runs mean?',['Operates','Moves quickly on foot','Flows','Extends in length'],0,'run a business/programme = operate。','一字多義'),
q('co-08','“The ticket is valid until Friday.” What does valid mean?',['Expensive','Unusual','Returned','Officially acceptable or usable'],3,'valid ticket = usable ticket within its conditions。','一字多義')
];
export const EXTRA_PACKS={collocation:COLLOCATIONS,british:BRITISH,ieltsReading:IELTS_READING,ieltsListening:IELTS_LISTEN,toeflReading:TOEFL_READING,toeflListening:TOEFL_LISTEN,toeflBuild:TOEFL_BUILD};
