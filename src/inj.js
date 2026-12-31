// 超音波導引注射：目標、針的建議、dextrose 泡法。要改建議或加目標就改這裡，改完 node build.js
// 目標格式：'中文|輸出英文|筆記章節|來源:針號:長度:備註;來源:...'
//   針號 22-25 = 範圍，25/27 = 只有這兩種；長度沒寫單位 = 吋，2-3.5 = 範圍；沒寫就留空
//   來源 M = Malanga 2014，R = Resteghini 2017，J = Jacobson 4e，其餘寫論文
//   筆記章節 = 作者注射筆記的節次（檢查用），不是來自那裡的留空
const INJSRC = {M:'Malanga',R:'Resteghini',J:'Jacobson'};
const INJ = {
 neck:[
  '枕大神經 GON|greater occipital nerve||Lam 2024:25/27:2',
  '頸交感鏈／迷走神經|cervical sympathetic chain / vagus nerve||Lam 2026:25/27:2:27G 較舒服，但阻力大、要推慢',
  '頸椎小面關節|cervical facet joint||',
  '頸神經根 SNRB|cervical nerve root||'],
 shoulder:[
  '盂肱關節|glenohumeral joint|1|M:22-25:2-3.5:依體型;R:21:2:或 spinal needle',
  '肩峰下滑囊|subacromial-subdeltoid bursa|2|M:25:1.5;R:21:2',
  '二頭肌長頭腱鞘|long head of biceps tendon sheath|5|M:23-25:1.5-2:體型大用 spinal needle;R:23:1',
  '肩鎖關節|AC joint|3|M:25:1.5;R:25:1',
  '旋轉肌附著點|rotator cuff enthesis||Seven 2017:27::dextrose 用',
  '鈣化灌洗|calcific tendinitis barbotage||J:20::trocar 針，含 stylet',
  '肩胛上神經|suprascapular nerve|7|M:22:2.5-3.5;R:21:2',
  '喙突下滑囊|subcoracoid bursa|6|M:25:1.5-2',
  '胸鎖關節|SC joint|4|M:25:1.5;R:25:1'],
 elbow:[
  '網球肘 CET 周邊|common extensor tendon, peritendinous|2|M:22-25:1.5;R:23:1',
  '網球肘 CET 穿刺|common extensor tendon fenestration|2|M:18-20:1.5-3:局麻先用 25G 1.5"',
  '高爾夫球肘 CFT 周邊|common flexor tendon, peritendinous|3|M:22-25:1.5;R:23:1',
  '高爾夫球肘 CFT 穿刺|common flexor tendon fenestration|3|M:18-20:1.5:局麻先用 25G 1.5"',
  '肘關節|elbow joint|1|M:25:1.5;R:23:1',
  '尺神經（肘）|ulnar nerve at elbow|8|M:25:1.5',
  '橈神經深支 PIN|deep branch of radial nerve|8|M:22-25:2-3.5',
  '正中神經（旋前圓肌）|median nerve at pronator teres|8|M:25-27:1.5-2',
  '遠端二頭肌腱／滑囊|distal biceps tendon / bicipitoradial bursa|4|M:25:2:注射;M:18:2:抽吸;R:23:1',
  '遠端三頭肌腱|distal triceps tendon, peritendinous|5|M:22-25:1.5-2',
  'UCL 穿刺|UCL fenestration|6|M:20-22:1.5',
  '鷹嘴滑囊|olecranon bursa|7|M:18:1.5:抽吸;R:23:1'],
 wrist:[
  '腕隧道|median nerve at carpal tunnel|18|M:22-25:1-1.5;R:25:1',
  '第一背腔（媽媽手）|1st dorsal compartment|8|M:25:1.5;R:25:1',
  'A1 滑車（板機指）|A1 pulley|15|M:25-30:1-1.5;R:25:1',
  '拇指 CMC|1st CMC joint|4|M:25:1.5;R:25:1',
  '橈腕關節|radiocarpal joint|1|M:25-27:1-1.5;R:23:1',
  'DRUJ|distal radioulnar joint|2|M:25-27:1-1.5',
  '舟月關節|scapholunate joint|3|M:25:1.5',
  'STT|STT joint|5|M:25:1.5',
  'IP／MCP|finger IP / MCP joint|6|M:25-30:0.5-1',
  '腱鞘囊腫|ganglion cyst|7|M:18-22:1.5:抽吸，局麻 25G;R:16::內容物黏稠時',
  '第二背腔|2nd dorsal compartment|9|M:25:1.5',
  '交叉症候群|intersection syndrome|10|M:25:1.5:近端交叉;M:22-30:0.5-1.5:遠端交叉',
  '第三背腔 EPL|3rd dorsal compartment|11|M:23-25:1.5',
  '第四背腔 EDC|4th dorsal compartment|12|M:23-25:1.5',
  '第五背腔 EDM|5th dorsal compartment|13|M:25-30:1-1.5',
  '第六背腔 ECU|6th dorsal compartment (ECU)|14|M:25-30:1-1.5',
  'FCR 腱鞘|FCR tendon sheath|16|M:25:1.5',
  'FDS／FDP 腱鞘|common flexor tendon sheath at wrist|17|M:27:1.25;M:25:1.5',
  '橈神經淺支|superficial radial nerve|19|M:25:1.5'],
 back:[
  '小面關節／MBB|lumbar facet joint / medial branch||Chen 2011:21/23::長針；作者偏好 21G，較不會彎',
  '多裂肌|multifidus||',
  '薦髂關節|SI joint|髖8|M:23-25:3.5',
  '梨狀肌|piriformis|髖10|M:22:3.5',
  'ESPB|erector spinae plane||',
  'QL|quadratus lumborum plane||',
  '尾骶硬膜外|caudal epidural space||',
  '胸椎小面關節|thoracic facet joint||Stulc 2011:22:3.5:脊椎針',
  '肋橫突關節|costotransverse joint||Deimel 2013:22:2.5:脊椎針',
  '上背筋膜平面|upper back interfascial plane||Fuchs 2024:20:80-100mm:2-in-1，鈍針;Modi 2023:22:3.5:5-in-1，脊椎針'],
 hip:[
  '髖關節|hip joint|1|M:22-25:3.5;R:22::spinal needle',
  '大轉子滑囊|greater trochanteric bursa|4|M:22-25:2-3.5;R:22',
  '臀中／小肌腱穿刺|gluteus medius / minimus tendon fenestration|5|M:20:3.5;J:20',
  '梨狀肌|piriformis|10|M:22:3.5',
  '薦髂關節|SI joint|8|M:23-25:3.5',
  '坐骨滑囊／腿後肌起點|ischial bursa / hamstring origin|6|M:22:3:皮膚局麻 27G 1.5";R:22',
  '腿後肌起點穿刺|hamstring origin fenestration|7|M:22:3',
  '髂腰肌滑囊|iliopsoas bursa|3|M:20-22:3.5;R:22::spinal needle',
  '內收肌腱周邊|adductor tendon, peritendinous|11|M:22-25:1.5-2',
  '內收肌腱穿刺|adductor tendon fenestration|11|M:18-20:2-3',
  '股外側皮神經 LFCN|lateral femoral cutaneous nerve|13|M:25:1.5-2',
  '坐骨神經（臀下）|sciatic nerve, subgluteal|13|M:22-25:2-3',
  '股神經|femoral nerve|13|M:22:1.5-3',
  '閉孔神經|obturator nerve|13|M:22:3.5',
  '閉孔內肌|obturator internus|10|M:22:3.5',
  '唇旁囊腫|hip paralabral cyst|2|M:18-22:2.5-3.5:抽吸',
  '恥骨聯合|pubic symphysis|9|M:22:1.5'],
 knee:[
  '膝關節|knee joint|1|M:22:1.5:小積液;M:18-21::大積液;R:21:2',
  '鵝足滑囊|pes anserine bursa|13|M:25:1.5;R:25:1',
  "Baker's cyst|Baker's cyst|2|M:18-21::抽吸;R:21",
  '髕腱穿刺|patellar tendon fenestration|6|M:18-22::有鈣化用 18G',
  '髕腱高容量|patellar tendon, high-volume injection|6|R:23:1.25:接延長管',
  'MCL／TCL 滑囊|MCL / TCL bursa|14|M:25:1.5-2;R:25:1',
  '髂脛束遠端|distal iliotibial band|9|M:25;R:23:1.25',
  '髕前滑囊|prepatellar bursa|7|M:18::抽吸',
  '髕下滑囊|infrapatellar bursa|8|M:25;R:25:1',
  '膕肌腱|popliteus tendon|10|M:22-25;R:25:1',
  '半膜肌遠端|distal semimembranosus tendon|12|M:22-25:1.5-2',
  '股四頭肌腱穿刺|distal quadriceps tendon fenestration|5|M:20::Quincke 針',
  '半月板旁囊腫|parameniscal cyst|3|M:18-20::抽吸，局麻 27G',
  '近端脛腓關節|proximal tibiofibular joint|4|R:25:1',
  '隱神經|saphenous nerve|15|M:25:2-3',
  '共同腓神經|common peroneal nerve|15|M:25:2',
  '脛神經（膕窩）|tibial nerve at popliteal fossa|15|M:22:2'],
 ankle:[
  '足底筋膜周邊|plantar fascia, perifascial|13|M:22::皮膚局麻 27G',
  '足底筋膜內|plantar fascia, intrafascial|13|M:18::peppering；皮膚局麻 27G',
  '踝關節|tibiotalar joint|1|M:22:1.5;R:23',
  '阿基里斯腱周邊|Achilles paratenon|11|M:27:1.25;M:25:1.5',
  '阿基里斯腱內|Achilles tendon, intratendinous|11|M:27:1.25:中段，dextrose;M:25:2:止點，dextrose 或 PRP',
  '阿基里斯腱高容量|Achilles tendon, high-volume injection|11|R:23:1.25:接延長管',
  '跟骨後滑囊|retrocalcaneal bursa|12|M:25:1.5;R:23',
  '脛後肌腱鞘|posterior tibial tendon sheath|9|M:25-27:1.5',
  '腓骨肌腱鞘|peroneal tendon sheath|8|M:25:1.5;R:23',
  '跗骨竇|sinus tarsi|4|M:25:1.5;R:23',
  '距下關節|subtalar joint|3|M:22/25:1.5',
  '遠端脛腓／AITFL|distal tibiofibular joint / AITFL|2|M:25:1.5',
  '中足關節|midfoot joint|5|M:25:1.5;R:23',
  'MTP 關節|MTP joint|6|M:25:1.5',
  '趾間關節|toe IP joint|6|M:25:1',
  '籽骨|metatarsosesamoid joint|6|M:27:1.25',
  "Morton 神經瘤|Morton's neuroma|15|M:25-27:1.25-1.5;R:25",
  '脛神經（跗管）|tibial nerve at tarsal tunnel|14|M:22:1.5-2',
  '隱神經（踝）|saphenous nerve at ankle|14|M:22:1.5-2',
  '腓腸神經|sural nerve|14|M:25:1.5',
  '脛前肌腱鞘|tibialis anterior tendon sheath|7|M:25:1.5',
  'FHL 腱鞘|FHL tendon sheath|10|M:25:1.5;R:23'],
};
const MIDLINE = new Set(['pubic symphysis','caudal epidural space']);
const GAUGES = [16,18,20,21,22,23,24,25,26,27,30];
// 輸出文字, 毫米
const LENS = [['0.5 inch',13],['1 inch',25],['1.25 inch',32],['1.5 inch',38],['2 inch',50],['2.5 inch',64],['3 inch',76],['3.5 inch',89],['60 mm',60],['70 mm',70],['80 mm',80],['100 mm',100]];
const INJDRUG = ['類固醇＋局麻|corticosteroid + local anesthetic','Dextrose|dextrose','PRP|PRP','玻尿酸|hyaluronic acid','生理食鹽水|normal saline','局麻|local anesthetic','只抽吸|aspiration only'];
const injParse = s => {const [zh,en,sec,src] = s.split('|');return {zh,en,sec,src:(src||'').split(';').filter(Boolean).map(x => {const [w,g,l,n] = x.split(':');
 const gs = !g?[]:g.includes('/')?g.split('/').map(Number):(([a,b]) => GAUGES.filter(v => v>=a&&v<=(b||a)))(g.split('-').map(Number));
 const mm = /mm$/.test(l||''),[a,b] = (l||'').replace('mm','').split('-').map(Number);
 const ls = !l?[]:LENS.filter(([t]) => mm===/mm$/.test(t)&&parseFloat(t)>=a&&parseFloat(t)<=(b||a)).map(x => x[0]);
 return {w:INJSRC[w]||w,g,l,mm,n:n||'',gs,ls}})}};

// ---------- dextrose 泡法
// ds 原液 %, dex 目標 %, ls lidocaine 原液 %, lido 目標 %, vol 總量 mL, dil 稀釋液
const DIL = {NS:['生理食鹽水','normal saline',0],SW:['注射用水','sterile water',0],D5:['D5W','D5W',5]};
const r2 = x => Math.round(x*100)/100;
function mixCalc(m) {
 const V = +m.vol,ds = +m.ds,T = +m.dex,L = +m.lido||0,ls = +m.ls,e = DIL[m.dil][2];
 if (!(V>0)||!(T>0)||L<0) return {err:'請輸入目標濃度和總量'};
 const l = L*V/ls;
 if (l>=V) return {err:`${ls}% lidocaine 要 ${r2(l)} mL，已經超過總量，請降低局麻濃度`};
 const max = ds*(V-l)/V;let d,cap = false;
 if (T>max+1e-9) {d = V-l;cap = true}
 else if (ds===e&&T<ds*(V-l)/V-1e-9) return {err:`原液和稀釋液都是 D5W，調不到 ${T}%，請改用生理食鹽水或注射用水`};
 else d = ds===e?V-l:(T*V-e*(V-l))/(ds-e);
 if (d<-1e-9) return {err:`用 D5W 稀釋，最低只能到 ${r2(e*(V-l)/V)}%，請改用生理食鹽水或注射用水`};
 const n = Math.max(0,V-r2(l)-r2(d));
 return {d:r2(d),l:r2(l),n:r2(n),V:r2(V),dex:r2((d*ds+n*e)/V),lido:r2(L*1000)/1000,mg:r2(l*ls*10),cap,max:r2(max)};
}
const RCP_SRC = '配方整理自系統性回顧 Bae 等 2021（Anesth Pain Med）';
const RECIPE = [
 {n:'關節內 25%',dex:25,lido:.5,vol:10,ds:50,t:'膝關節內打 6 mL；第 1、5、9 週各一次',s:'Rabago 2013，膝退化。'+RCP_SRC},
 {n:'韌帶附著點 15%',dex:15,lido:.2,vol:22.5,ds:50,t:'膝周圍壓痛的韌帶、肌腱附著點，每點 0.5 mL，最多 15 個入針點',s:'Rabago 2013，膝退化。'+RCP_SRC},
 {n:'旋轉肌附著點 25%',dex:25,lido:.1,vol:10,ds:50,t:'主要注射點 1–3 mL；第 0、1、2 個月。總量 10 mL 是我設的，請依點數調整',s:'Bertrand 2016，旋轉肌腱病變。'+RCP_SRC},
 {n:'肌腱內 25%',dex:25,lido:.5,vol:4,ds:50,t:'阿基里斯腱總量 2–4 mL，每點 0.5 mL 以內',s:'作者的踝足部筆記（Malanga Ch92）'},
 {n:'足底筋膜 15%',dex:15,lido:.125,vol:2,ds:50,t:'內側足跟 in-plane 進針，在筋膜內穿刺 5 次；間隔 2 週共 2 次',s:'Kim & Lee 2014。'+RCP_SRC},
 {n:'腰薦韌帶 20%',dex:20,lido:.2,vol:30,ds:50,t:'每點 3 mL，最多 10 點；每 2 週一次共 6 次',s:'Yelland 2004，慢性下背痛。'+RCP_SRC},
 {n:'內收肌／恥骨 12.5%',dex:12.5,lido:.5,vol:10,ds:50,t:'恥骨上的腹肌與內收肌附著點，每月一次。總量是我設的',s:'Topol 等，整理自 Hauser 等 2016 系統性回顧'},
 {n:'手指小關節 10%',dex:10,lido:.075,vol:10,ds:50,t:'DIP、PIP、拇指 CMC，每處 0.5 mL，27G；每 2 個月。總量是我設的',s:'Reeves & Hassanein 2000。'+RCP_SRC},
 {n:'神經解套 D5W',dex:5,lido:0,vol:10,ds:5,t:'直接抽 D5W，不用泡。腕隧道的研究用 5 mL 或 10 mL；作者的筆記一般寫 5–10 mL',s:'作者的 MSK-UE 與注射筆記'},
];
