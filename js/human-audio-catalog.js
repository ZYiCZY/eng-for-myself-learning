// Human recordings only. Commons metadata reviewed 2026-12-12; MP3 transcodes listed completed.
const licenses={pd:['Public domain (author release)','https://commons.wikimedia.org/wiki/Template:PD-self'],cc0:['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],by:['CC BY 3.0 US','https://creativecommons.org/licenses/by/3.0/us/'],sa:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/']};
function commons(id,text,accent,file,hash,speaker,credit,lic,kind='word',ipa='',extra={}){
 const name=encodeURIComponent(file),dir=hash[0]+'/'+hash+'/'+name;
 return {id,text,accent,speaker,credit,license:licenses[lic][0],licenseUrl:licenses[lic][1],mirror:'./assets/human-audio/'+id+'.mp3',rawMirror:'https://raw.githubusercontent.com/ZYiCZY/eng-for-myself-learning/main/assets/human-audio/'+id+'.mp3',source:'Wikimedia Commons',sourceUrl:'https://commons.wikimedia.org/wiki/File:'+name,url:'https://upload.wikimedia.org/wikipedia/commons/transcoded/'+dir+'/'+name+'.mp3',fallback:'https://upload.wikimedia.org/wikipedia/commons/'+dir,kind,ipa,pos:'',sense:'',human:true,status:'source-reviewed',...extra};
}
const judith='Judith Franck (London, England)',shtooka='Association Shtooka; Judith Franck',dv='Dvortygirl';
export const HUMAN_AUDIO=[
commons('schedule-gb','schedule','en-GB','En-uk-schedule.ogg','ba','Soundguys (RP)', 'Soundguys','cc0','word','/ˈʃɛdjuːl/ or /ˈskɛdjuːl/'),
commons('schedule-us','schedule','en-US','En-us-schedule.ogg','14',dv,dv,'sa','word','/ˈskedʒuːl/'),
commons('discrepancy-us','discrepancy','en-US','En-us-discrepancy.ogg','f5',dv,dv,'sa','word','/dɪˈskrepənsi/',{pos:'noun'}),
commons('assess-us','assess','en-US','En-us-assess.ogg','39',dv,dv,'sa','word','/əˈses/',{pos:'verb'}),
commons('revenue-us','revenue','en-US','En-us-revenue.ogg','da',dv,dv,'sa','word','/ˈrevənuː/',{pos:'noun'}),
commons('evidence-us','evidence','en-US','En-us-evidence.ogg','c5',dv,dv,'sa','word','/ˈevɪdəns/',{pos:'noun'}),
commons('confidential-us','confidential','en-US','En-us-confidential.ogg','95','Neskaya','Neskaya','sa','word','/ˌkɑːnfɪˈdenʃəl/',{pos:'adjective'}),
commons('complimentary-us','complimentary','en-US','En-us-complimentary.ogg','c2','DroEsperanto','DroEsperanto','pd','word','/ˌkɑːmpləˈmentəri/',{pos:'adjective'}),
commons('hello-gb','hello','en-GB','En-uk-hello.ogg','48',judith,shtooka,'by','word','/həˈləʊ/'),
commons('how-gb','How are you?','en-GB','En-uk-How_are_you.ogg','6e',judith,shtooka,'by','phrase'),
commons('how-us','How are you?','en-US','En-us-how_are_you.ogg','0a',dv,dv,'sa','phrase'),
commons('thanks-gb','Thank you','en-GB','En-uk-thank_you.ogg','96',judith,shtooka,'by','phrase'),
commons('thanks-us','Thank you','en-US','En-us-thank_you_1.ogg','bc','Mx. Granger','Mx. Granger; volume adjusted by 雞雞 on Commons','cc0','phrase'),
commons('morning-gb','Good morning','en-GB','En-uk-good_morning.ogg','2d',judith,shtooka,'by','phrase'),
commons('northwind-gb','The North Wind and the Sun','en-GB','Recording_of_speaker_of_British_English_(Received_Pronunciation).ogg','ca','RP speaker; personal name not supplied','International Phonetic Association; P. Roach','sa','listening','',{duration:36,transcriptUrl:'https://commons.wikimedia.org/wiki/TimedText:Recording_of_speaker_of_British_English_(Received_Pronunciation).ogg.en-gb.srt',excerpt:'The North Wind and the Sun were disputing which was the stronger, when a traveller came along wrapped in a warm cloak.',transcriptNote:'完整逐字稿請開啟 Commons 英式字幕（CC BY-SA）；此處僅顯示開頭節選。'})
];
export const HUMAN_LESSONS=[{id:'northwind',audioId:'northwind-gb',title:'The North Wind and the Sun · 英式原聲',desc:'約 36 秒，RP 真人故事朗讀。非官方考題。',questions:[
{q:'What were the Wind and the Sun arguing about?',opts:['Who was stronger','Where to travel','How to make a cloak'],a:0,why:'兩者正在爭論誰更強。'},
{q:'What did the traveller do when the Wind blew harder?',opts:['Removed his cloak','Held his cloak closer','Ran away'],a:1,why:'風吹得越強，旅人越緊裹外衣。'},
{q:'Who finally made the traveller remove his cloak?',opts:['The Wind','Another traveller','The Sun'],a:2,why:'陽光使旅人感到溫暖，於是脫去外衣。'}
]}];
