// Lines to say aloud, one friend at a time. The recordings are the friends’ own settled voices from the study site (computer voices, not people).
// level (e easy, n natural, h challenge), line, Chinese, one thing to listen for, file
export const VOICES='../assets/neural-audio/characters/';
export const LINES={
 Harry:[
  ["e","Yeah, that works. See you then.","好，可以啊，到時候見。","See you 連成 “see-you”，then 輕輕收尾。","harry-v5-03j03mwgqyeu.mp3"],
  ["e","I'm free. How about the cinema?","我有空，去看電影怎麼樣？","How about 連成 “how-wabout”，重音在 cinema 的第一個音節。","harry-v5-0mnc4rrvacpu.mp3"],
  ["n","That chair's yours. I'll put the kettle on.","那張椅子給妳坐，我去燒水。","put the kettle on 的重音在 kettle，put the 要輕。","harry-v5-1brnlpjwgm916.mp3"],
  ["n","All right. But no blaming me for the ending.","好吧，但結局不好不能怪我。","blaming me 要連著唸，ending 才是重點。","harry-v5-1eyzqbbz9s517.mp3"],
  ["h","There's a late screening at the cinema. I thought we might go, if you're up for it.","電影院有晚場，妳想的話我們可以去。","up for it 連成 “up-forit”，it 的 t 可以很輕。","harry-v5-0uttqufudtd2a.mp3"],
  ["h","I keep putting off straightening those frames, and somehow it makes the room feel more like home.","我一直懶得把相框擺正，結果反而更像家。","在 frames 後面停一下，putting off 連成 “puttin-goff”。","harry-v5-0s1d145ielf2o.mp3"]],
 Ron:[
  ["e","Yeah, count me in!","好，算我一份！","count me in 三個字連著唸，重音在 in。","ron-v5-088kaoo60rmh.mp3"],
  ["e","Yeah, obviously. Is there food?","當然。有吃的嗎？","問句 Is there food? 的語調往上。","ron-v5-1j2r2hw21k2u.mp3"],
  ["n","As long as there's food, I'm in.","有吃的我就去。","As long as 唸得快又輕，food 拉長一點。","ron-v5-0kcgi6jedh5v.mp3"],
  ["n","Why is everyone suddenly an expert on my breakfast?","怎麼每個人突然都是我早餐的專家？","suddenly an expert 連著唸，expert 重音在前面。","ron-v5-1ngkzdxjevf1e.mp3"],
  ["h","Hypothetically, if someone bought twelve jars of jam by mistake, could they return them?","假設有人不小心買了十二罐果醬，可以退嗎？","Hypothetically 的重音在 THET，後面停一下。","ron-v5-0tb5j6omd622f.mp3"],
  ["h","It's not arguing, it's strategic biscuit allocation.","這不是吵架，是策略性的餅乾分配。","對比句：not arguing 降，strategic 再抬高。","ron-v5-131frvym5ec1f.mp3"]],
 Hermione:[
  ["e","No problem. I'll save it for you.","沒問題，我幫妳留著。","save it for you 連著唸，for 很輕。","hermione-v5-1q8vm2ltl3fw.mp3"],
  ["e","I can make time. Have you had lunch yet?","我可以挪時間。妳吃午餐了嗎？","can 要輕輕帶過，make time 才是重點。","hermione-v5-1i6rr1x70jz13.mp3"],
  ["n","Went in for one book. Came out with four.","本來只要借一本，出來時抱了四本。","one 和 four 是對比，要唸得清楚。","hermione-v5-1b48k3ydbgw14.mp3"],
  ["n","Of course. Tell me properly, from the beginning.","當然。從頭好好說給我聽。","properly 唸成三個音節 PROP-er-ly。","hermione-v5-0nd7ilndebd1b.mp3"],
  ["h","I've found a rather intriguing discrepancy between the two articles. Fancy helping me investigate?","我發現兩篇文章有個很有意思的矛盾，要幫我查嗎？","discrepancy 重音在 CREP，intriguing 重音在 TRI。","hermione-v5-0z39czxpxav2p.mp3"],
  ["h","Exactly. The second author cites a report that doesn't actually support the claim.","沒錯，第二位作者引用的報告其實不支持那個說法。","support the claim 一口氣說完，claim 往下收。","hermione-v5-0v6kzi28nig29.mp3"]],
 Draco:[
  ["e","Seven. I'll see you at the cinema afterwards.","七點，之後電影院見。","I’ll 只要輕輕一個音，afterwards 重音在前面。","draco-v5-0m47wl6joek18.mp3"],
  ["e","Better now. What are you up to?","現在好多了。妳在做什麼？","up to 連成 “up-tuh”。","draco-v5-0zv9vw0eiwuu.mp3"],
  ["n","Coffee? Unless you've got something considerably more important to do.","喝咖啡嗎？除非妳有重要得多的事。","considerably 重音在 SID，語氣平平的才像他。","draco-v5-1y6y5372w5l1x.mp3"],
  ["n","I walked straight into that one, didn't I?","我自己往坑裡跳了，對吧？","didn’t I 的語調往下，是確認不是真的問。","draco-v5-1fz607cjnp615.mp3"],
  ["h","I'll knock first. Contrary to popular belief, I do possess manners.","我會先敲門。雖然大家不信，我還是有禮貌的。","強調 do：I DO possess manners。","draco-v5-18ormyudxqg1u.mp3"],
  ["h","I'll wait. Try not to interpret that as a precedent.","我會等。別把這當成慣例。","precedent 重音在第一個音節 PRESS。","draco-v5-16kmyvkrz621f.mp3"]],
 Luke:[
  ["e","Sure. Let me know when.","好啊，再跟我說時間。","Let me 連成 “lemme”，know 拉長。","luke-v5-0f5s9pqzu00m.mp3"],
  ["e","Anytime. See you later.","隨時都行，待會見。","later 的 t 美式會像很輕的 d。","luke-v5-0ssld3o6i0qm.mp3"],
  ["n","Always. What's going on?","一直都在。怎麼了？","going on 連成 “going-gon”。","luke-v5-0ib5ilhj8qfn.mp3"],
  ["n","Some days you just want to be home.","有些日子就只想待在家。","want to 輕輕帶過，home 是重點。","luke-v5-1j9ev78zhruy.mp3"],
  ["h","Keeping the evening free. In case anyone needs me.","晚上空下來了，怕有人需要我。","In case anyone 連成 “in-casany-one”。","luke-v5-0c2phutmuef1d.mp3"],
  ["h","Every scratch on that leather trunk has a story — and half of them start with someone ignoring my warning.","那只皮箱的每道刮痕都有故事，一半是有人不聽我的警告。","在 story 後面停，half of them 連成 “haff-uvem”。","luke-v5-0snkgvth9vf2x.mp3"]],
 Eddie:[
  ["e","Of course. What time?","當然。幾點？","Of course 的 of 幾乎聽不見。","eddie-v5-1beygsa5pw4k.mp3"],
  ["e","I can make that work. Where?","我可以安排。在哪裡？","make that work 重音在 work。","eddie-v5-09lv0yrysw1r.mp3"],
  ["n","A sensible approach. Thank you.","明智的做法，謝謝。","approach 重音在後面。","eddie-v5-1ysh42ibc78u.mp3"],
  ["n","I'd appreciate a little less drama, for once.","偶爾少一點戲劇性，我會很感激。","I’d 很輕，less drama 說清楚。","eddie-v5-03jvno2je6c18.mp3"],
  ["h","The headline is a little misleading. We need to distinguish evidence from speculation.","標題有點誤導，要把證據和猜測分開。","distinguish 重音在 TING，evidence 和 speculation 對比。","eddie-v5-1i90802jo802d.mp3"],
  ["h","Every clause in an estate ledger matters — miss one word today, and you spend three months untangling the consequences.","莊園帳冊的每一條都要緊，今天漏看一個字，就要花三個月收拾後果。","破折號那裡停一拍，consequences 重音在 CON。","eddie-v5-0tcjv0a1i183a.mp3"]],
 Freddy:[
  ["e","Absolutely. I have an idea.","當然，我有個主意。","have an idea 連成 “ha-va-nidea”。","freddy-v5-002kvp4sq3aq.mp3"],
  ["e","Right. That's probably wise.","對，這樣大概比較明智。","probably 口語常唸成 “prob-ly”。","freddy-v5-0m9t0jprwy7r.mp3"],
  ["n","A minor administrative complication. Nothing serious.","一點行政上的小麻煩，不嚴重。","administrative 重音在 MIN，越輕描淡寫越好。","freddy-v5-09kzdiafxcc1g.mp3"],
  ["n","Right. Small problem. Nothing we can't sort out.","好，有個小問題。沒有我們解決不了的。","sort out 連成 “sor-tout”，can’t 要清楚。","freddy-v5-08wpwl3tm8t1b.mp3"],
  ["h","I've devised an entirely legitimate solution to our predicament. I need a second opinion.","我想出了一個完全合法的解決辦法，需要聽聽別人的意見。","legitimate 最後唸 “mit”，重音在 JIT。","freddy-v5-0jodjecsqgq2g.mp3"],
  ["h","Well, when you put it like that, it does sound rather suspicious.","嗯，妳這樣一說，聽起來確實有點可疑。","強調 does，表示不得不承認。","freddy-v5-10bsc78v6pe1s.mp3"]],
 Percy:[
  ["e","Sure! Just text me when you're free.","好啊！妳有空傳訊息給我。","text me 的 t 很輕，free 拉長。","percy-v5-1mnm0v5ea9nz.mp3"],
  ["e","Sweet. This is gonna be fun.","讚，一定很好玩。","gonna 是 going to 的口語，寫作業時不要用。","percy-v5-0lau5eqi3a0r.mp3"],
  ["n","Okay, so there's a boardwalk festival tonight. You in?","今晚海邊步道有活動，妳要去嗎？","You in? 兩個字往上揚。","percy-v5-0yhkvxuqxq01h.mp3"],
  ["n","Fries, a completely questionable playlist, and excellent company.","薯條、很可疑的歌單，還有最棒的同伴。","列舉時前兩項往上，最後一項往下。","percy-v5-0iq1di5rm2r1s.mp3"],
  ["h","Hey, my improvisation has occasionally been successful.","嘿，我的臨場發揮偶爾也會成功。","improvisation 重音在 ZAY，occasionally 重音在 CAY。","percy-v5-0x3yrwumss81i.mp3"],
  ["h","That cove around the headland has the calmest water at sunset. Wanna walk down once the light turns gold?","岬角那邊的小海灣日落時最平靜，等光變金色要不要走過去？","calmest 的 l 不發音，wanna 是口語的 want to。","percy-v5-1wolwl0d77u2w.mp3"]],
 Annabeth:[
  ["e","Sure. Tell me where and when.","好，跟我說時間和地點。","where and when 的 and 只剩 “n”。","annabeth-v5-18b3vx932dns.mp3"],
  ["e","Taking a break. What about you?","休息一下。妳呢？","What about you 重音在 you。","annabeth-v5-0hicsrrv68xu.mp3"],
  ["n","That's why we're making a plan before we leave.","所以我們才要先計畫再出門。","before we leave 往下收。","annabeth-v5-1lhjauzyde51a.mp3"],
  ["n","The plan was perfectly good until people got involved.","計畫本來很完美，直到有人加入。","perfectly good 說得肯定一點，笑點在 people。","annabeth-v5-0jvjguxpzpf1h.mp3"],
  ["h","The map is misleading. We should establish a route before we set off.","這張地圖會誤導人，出發前該先定好路線。","set off 連成 “se-toff”，美式 t 會變輕。","annabeth-v5-1902gxrj6751w.mp3"],
  ["h","Look at the joinery. Whoever built this understood weight.","看那個接榫，做的人很懂重量。","joinery 三個音節，weight 要停得穩。","annabeth-v5-1ajlyg3zx151l.mp3"]],
 Susie:[
  ["e","Sure. Keep it brief and tell me what happened.","好，簡短說發生了什麼事。","Keep it brief 連成 “kee-pit-brief”。","susie-v5-0sgz875urgj19.mp3"],
  ["e","Yeah, I can do later. Text me the time.","晚一點可以，把時間傳給我。","can 很輕，later 是重點。","susie-v5-1hrfv1lpnrb12.mp3"],
  ["n","If it's not in writing, don't count on it.","沒有白紙黑字，就別指望。","count on it 連成 “coun-ton-it”。","susie-v5-1m6socqsx4o15.mp3"],
  ["n","Busy, but nothing I can't handle. You alright?","很忙，但還應付得來。妳還好嗎？","You alright? 是英式問候，往上揚就好。","susie-v5-161mbyalkow19.mp3"],
  ["h","Precisely. Never sign a clause you can’t explain in one plain sentence.","沒錯。不能用一句白話解釋的條款，就不要簽。","在 clause 後面稍停，one plain sentence 每個字都清楚。","susie-v5-1efjw8dj2xf1y.mp3"],
  ["h","Half of London mistakes volume for authority. Keep your voice calm, land your final consonants cleanly, and everyone listens.","半個倫敦把音量當權威。聲音沉穩，字尾子音說清楚，大家就會聽。","這句就是在練字尾：calm、cleanly、listens。","susie-v5-08e51yfn08h3g.mp3"]]
};
