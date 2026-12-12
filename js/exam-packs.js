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
const ieltsAudio='Welcome to the campus photography workshop. The session takes place on Saturday in the media centre. Please arrive at nine fifteen. The registration fee is twelve pounds, and participants should bring a camera and a notebook.';
export const IELTS_LISTEN=[
{ id:'il-01',kind:'fill',transcript:ieltsAudio,stem:'Workshop location: the ______ centre. ONE WORD ONLY.',expected:'media',accept:['media'],skill:'筆記填空'},
{ id:'il-02',kind:'fill',transcript:ieltsAudio,stem:'Arrival time: ______. A NUMBER / TIME.',expected:'9:15',accept:['9:15','09:15','9.15','09.15','nine fifteen'],skill:'筆記填空'},
{ id:'il-03',kind:'fill',transcript:ieltsAudio,stem:'Registration fee: £______. A NUMBER.',expected:'12',accept:['12','twelve'],skill:'筆記填空'},
{ id:'il-04',kind:'fill',transcript:ieltsAudio,stem:'Bring a camera and a ______. ONE WORD ONLY.',expected:'notebook',accept:['notebook'],skill:'筆記填空'}
];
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
q('tl-03','What is the main point of the talk?',['All plants require the same amount of water','Plant growth depends on several environmental factors','Soil quality does not affect growth','Temperature is irrelevant'],1,'Light, water and temperature are all factors.','Listen to an Academic Talk',{kind:'listening',transcript:'Plant growth is influenced by several environmental conditions. Light provides energy for photosynthesis, but water availability and temperature also affect how efficiently plants grow. When researchers compare growth rates, they need to control these factors.'})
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
