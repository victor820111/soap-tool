// S 判讀測試：[部位, 文字, 應該判為有, 應該判為否認, 建議第一名(可省), 追問要出現(可省)]
const fs=require('fs'),p=require('path').join(__dirname,'../src/');
const {sense,ddx,asks,flags,DXR,ASK,CON,SAID,SAIDEN,CONEN,ENL,ASKDONE,DONEEN,GAPKEY,REDKEY}=new Function(fs.readFileSync(p+'en.js','utf8')+'\n'+fs.readFileSync(p+'sense.js','utf8')+';return {sense,ddx,asks,flags,DXR,ASK,CON,SAID,SAIDEN,CONEN,ENL,ASKDONE,DONEEN,GAPKEY,REDKEY}')();
const T=[
 ['shoulder','右肩痛三個月，抬手會痛，晚上會痛醒，無外傷','pain overhead night','trauma','Shoulder impingement syndrome','夜間痛的型態'],
 ['shoulder','左肩膀卡卡的半年了，手沒辦法往後扣內衣，抬不高，有糖尿病','stiff behind limit dm','','Adhesive capsulitis','被動活動度'],
 ['shoulder','68歲 跌倒後右手抬不起來 沒力 晚上痛','trauma weak limit night','','Rotator cuff tear'],
 ['shoulder','昨天半夜突然右肩劇痛，沒有受傷，沒發燒','sudden severe night','trauma fever','Calcific tendinitis of shoulder','鈣化病史'],
 ['shoulder','R shoulder pain x 3m, worse with overhead activity, night pain(+), trauma(-), numbness(-)','pain overhead night','trauma numb','Shoulder impingement syndrome'],
 ['shoulder','肩膀不穩，以前脫臼過三次，投球會痛','give disl throwx','','Shoulder instability'],
 ['shoulder','右肩痛，手不會麻，脖子不痛','pain','numb neckp'],
 ['neck','脖子痛傳到右手，中指會麻，抬頭更痛，走路正常，大小便正常','rad arm numb ext','gait bb','Cervical radiculopathy','手放頭上'],
 ['neck','手麻兩年，扣鈕扣越來越不順，走路像踩棉花','numb clum gait','','Cervical spondylosis with myelopathy'],
 ['neck','落枕三天，脖子轉不過去，否認手麻、無力','wry','numb weak','Neck strain'],
 ['neck','Neck pain radiating to L arm with numbness, denies clumsiness, gait disturbance, or bowel/bladder dysfunction.','rad arm numb','clum bb','Cervical radiculopathy'],
 ['neck','肩頸很緊，整天用電腦，沒有手麻','desk','numb','Myofascial pain syndrome'],
 ['elbow','右手肘外側痛一個月，擰毛巾會痛，打羽球','lat grip racq','','Lateral epicondylitis'],
 ['elbow','小指跟無名指麻，手肘彎久更麻','d45 numb','','Ulnar neuropathy / cubital tunnel syndrome'],
 ['elbow','內側痛，投球時痛，無麻','med throwx','numb','Medial epicondylitis'],
 ['wrist','雙手大拇指到中指麻，半夜會麻醒，甩一甩會好','numb d13 nnumb shake','','Carpal tunnel syndrome','小指麻'],
 ['wrist','產後三個月，抱小孩時大拇指側手腕痛，不會麻','baby thumb pain','numb','De Quervain tenosynovitis'],
 ['wrist','右手中指會卡住，早上特別卡，要扳開','trig','','Trigger finger, middle'],
 ['wrist','跌倒撐地後小指側手腕痛，轉門把會痛','trauma ulnar twist','','TFCC injury'],
 ['wrist','手腕背側一顆腫塊兩年，不痛不癢','lump','pain','Ganglion cyst of wrist'],
 ['back','下背痛2個月，久坐會痛，傳到右小腿，腳沒力，大小便正常','sit rad leg weak','bb','Lumbar radiculopathy','無力的範圍'],
 ['back','72歲，走十分鐘腳就痠麻，坐下來就好，站久也痛','leg claud numb','','Lumbar spinal stenosis with neurogenic claudication'],
 ['back','昨天搬重物閃到腰，彎腰很痛，腳不會麻','sprain flex','numb','Low back strain'],
 ['back','28歲男，早上腰會僵一小時，動一動會好，晚上會痛醒','mstiff move night','','Ankylosing spondylitis'],
 ['back','78歲阿嬤，跌坐後腰痛，翻身起床特別痛，骨質疏鬆','trauma turn op','','Osteoporotic vertebral compression fracture'],
 ['back','腰痛，最近尿不出來，會陰麻麻的','bb saddle','','','大小便異常的時間'],
 ['back','LBP for 2 wks after lifting heavy box. No fever, weight loss, or trauma. No radiation.','sprain','fever wl trauma rad','Low back strain'],
 ['back','Low back pain radiating to left leg below the knee, numbness (+), weakness (-), incontinence (-)','rad leg numb','weak bb','Lumbar radiculopathy'],
 ['back','否認外傷，發燒，體重下降，腰痛三週後仰會痛','ext','trauma fever wl'],
 ['back','下背痛三週，不明原因體重減輕5公斤，以前乳癌','wl ca'],
 ['hip','62歲，左鼠蹊痛一年，穿襪子困難，走路不會痛','groin shoes','','Hip osteoarthritis'],
 ['hip','右髖外側痛，側睡壓到會痛，上樓痛，鼠蹊不痛','lat sidelie stairs','groin','Trochanteric bursitis'],
 ['hip','40歲，長期吃類固醇，髖部痛兩個月','ster','','Avascular necrosis of femoral head'],
 ['hip','大腿外側麻一個月，沒有腰痛','lat numb','','Meralgia paresthetica'],
 ['knee','65 y/o female, both knees pain for 2 years, worse on stairs and squatting, no trauma','stairs squat','trauma','Knee osteoarthritis'],
 ['knee','打籃球落地扭到右膝，啪一聲，馬上腫起來，走路會軟腳','sprain pop swell give','','ACL injury'],
 ['knee','左膝內側痛，會卡住伸不直，蹲下痛，沒有腫','med lock squat','swell','Medial meniscus tear'],
 ['knee','膝蓋前面痛，下樓和久坐站起來會痛，22歲','ant stairs sit','','Patellofemoral pain syndrome'],
 ['knee','跑步五公里後膝外側痛','run lat','','Iliotibial band syndrome'],
 ['knee','昨天膝蓋突然又紅又腫又熱，有痛風','sudden red swell goutx','','Gout of knee','過去發作'],
 ['ankle','早上下床第一步腳跟痛，走一走會好','first heel','','Plantar fasciitis'],
 ['ankle','昨天踩空翻船，左腳踝外側腫，不能踩地','sprain lat swell nobear','','Ankle sprain'],
 ['ankle','打羽球突然啪一聲，後腳跟痛，墊不起來','pop aheel sudden','','Achilles tendon strain / rupture','墊腳'],
 ['ankle','大腳趾紅腫熱痛兩天，喝酒後','mtp red swell alc','','Gout of ankle and foot'],
 ['ankle','常常扭到腳踝，覺得不穩','recur sprain give','','Ankle instability'],
 ['ankle','R ankle sprain 3 days ago, able to walk, swelling (+), ecchymosis (+)','sprain swell','nobear?','Ankle sprain'],
 ['neuro','左側中風三個月，走路要拐杖，喝水會嗆，沒有跌倒','stroke choke','trauma'],
 ['neuro','翻身時天旋地轉幾秒鐘，耳朵不會鳴','spin vert','','BPPV'],
 ['neuro','右手會抖，動作變慢，走小碎步','tremor slow','',"Parkinson's disease"],
 ['peds','2歲3個月，不太會說話，叫他都不理，會排車車','sdelay social stereo','','Autism spectrum disorder'],
 ['peds','1歲半還不會走路，早產','mdelay','','Delayed milestone'],
 ['peds','3歲，只會說單字，叫名字會回頭，社交正常','','social'],
 ['peds','小二，上課坐不住，不專心','hyper inatt','','ADHD, combined type'],
 // 第一輪沒看過的句子，修正後留作回歸測試
 ['back','阿伯腰痠背痛好幾年，最近右腳一直麻到腳底，走沒幾步就要坐下來休息，沒有大小便失禁，開過刀','claud leg numb','bb','Lumbar spinal stenosis with neurogenic claudication'],
 ['shoulder','左肩打球後痛2週，投籃時特別痛，睡覺壓到會醒，吃止痛藥有好一點','overhead sidelie night','','Shoulder impingement syndrome'],
 ['shoulder','五十肩復健10次，角度有進步，手還是沒辦法摸到背後，晚上比較不會痛了','behind','night','Adhesive capsulitis'],
 ['knee','兩邊膝蓋退化，打過三次玻尿酸，蹲廁所站不起來，早上僵硬十分鐘就好','squat mstiff !goutx !claud !nobear','','Knee osteoarthritis'],
 ['neck','車禍後脖子痛一個月，頭暈想吐，手沒有麻，睡不好','trauma vert !night','numb','Neck strain'],
 ['wrist','洗碗工，兩手麻，騎機車會麻，半夜要起來甩手，小指比較不會','numb nnumb shake','d45','Carpal tunnel syndrome'],
 ['ankle','腳底板痛三個月，站整天會痛，早上起來踩地板那一下最痛','first heel','','Plantar fasciitis'],
 ['hip','屁股痛坐久會麻到大腿後面，沒有過膝，咳嗽不會痛','butt sit numb','below cough','Piriformis syndrome / sciatic nerve lesion'],
 ['back','55F LBP 6M, VAS 6, radiate to R calf, worse w/ sitting, SLR +, no bowel/bladder issue, denies fever/BW loss','rad leg a50','bb fever wl','Lumbar radiculopathy'],
 ['knee','72M OA knee bil. s/p L TKR 3 mo ago, stiffness, ROM limited, no fever, wound ok','stiff a65','fever','S/P total knee arthroplasty'],
 ['shoulder','R shoulder pain after fall 1 wk ago, cannot lift arm, weakness+, numbness-, X-ray no fracture','weak trauma','numb','Rotator cuff tear'],
 ['neuro','右側偏癱兩個月，會走但不穩，說話不清楚，沒有嗆到，左手慣用','stroke hemi speech','choke','Hemiplegia following cerebral infarction'],
 ['peds','四歲男生，講話別人聽不懂，會看人會互動，走路會墊腳尖','artic','','Phonological disorder'],
 ['back','沒有外傷就突然腰痛，發燒兩天，畏寒，洗腎','sudden fever pain','trauma'],
 ['back','抽菸喝酒，腰痛沒有傳到腳','pain alc','rad leg'],
 ['hip','跌倒後左髖痛不能走','trauma nobear !claud',''],
 ['back','不是很痛，只是麻，腳會抽筋','numb','pain'],
 // 第二輪沒看過的句子
 ['back','腰痛一週，咳嗽跟打噴嚏會電到左腳大拇趾，躺著比較好，沒發燒沒外傷，沒大小便失禁','rad leg cough','fever trauma bb','Lumbar radiculopathy'],
 ['neck','脖子跟左邊肩胛骨痛，左手食指麻，否認走路不穩及大小便失禁','arm numb d13','gait bb','Cervical radiculopathy'],
 ['wrist','右手腕橈側痛，新手媽媽，大拇指往下彎會痛','thumb !rad','','De Quervain tenosynovitis'],
 ['wrist','左手環指早上彎下去伸不直，會彈一下','trig','','Trigger finger, ring'],
 ['hip','左邊屁股側面痛，睡左邊會痛醒，爬樓梯痛，不會傳到腳','sidelie lat butt stairs','rad','Trochanteric bursitis'],
 ['hip','右腹股溝痛，盤腿會卡，58歲，走久會跛','groin shoes a50','','Hip osteoarthritis'],
 ['knee','右膝痛兩年，上下樓梯痛，蹲不下去，無紅腫熱，無卡住，體重90公斤','stairs squat !wl','swell red lock','Knee osteoarthritis'],
 ['ankle','打籃球踩到別人的腳，右腳踝腫瘀青，可以走','sprain swell !nobear','','Ankle sprain'],
 ['ankle','腳掌前面像踩到石頭，第三四趾麻','fore numb !sprain','','Morton neuroma'],
 ['peds','足月，18個月還不會走，會叫爸爸媽媽，聽力正常','mdelay !slow','','Delayed milestone'],
 ['back','No leg pain, no numbness, no weakness. LBP after gym 3d ago, worse on bending forward','pain flex','leg numb weak'],
 ['wrist','小指麻：不會，拇指到中指麻','d13 numb','d45'],
 ['back','裝心律調節器，洗腎，對盤尼西林過敏，沒有懷孕','pace ckd alg','preg'],
 // 第三輪沒看過的句子
 ['back','彎腰搬瓦斯桶後腰突然卡住，直不起來，三天了，腳不會麻也沒有無力','sprain sudden flex','leg numb weak','Low back strain'],
 ['back','腰痛十年，早上硬硬的要一小時才鬆，運動後比較好，今年30歲','mstiff move','','Ankylosing spondylitis'],
 ['neck','兩手笨拙，扣鈕扣困難，走路像踩棉花','clum gait','','Cervical spondylosis with myelopathy'],
 ['elbow','木工，右手肘外側痛，扭毛巾、拿水壺會痛，兩個月','grip !sprain','','Lateral epicondylitis'],
 ['hip','喝酒多年，右髖痛，走路跛，吃過類固醇','alc !ster','','Avascular necrosis of femoral head'],
 ['knee','左膝後面緊緊的有一包，蹲下去更緊','post lump squat','','Baker cyst'],
 ['knee','不能久走，膝蓋前面痛，坐電影院久了起來會痛','ant sit','','Patellofemoral pain syndrome'],
 ['ankle','打羽球時後腳跟像被踢一下，之後不能墊腳','pop aheel','','Achilles tendon strain / rupture'],
 ['neuro','右邊嘴角歪掉，眼睛閉不起來，昨天開始，手腳沒有無力','face','weak',"Bell's palsy"],
 ['peds','兩歲半，叫名字不太理人，不看人，只會排車子','social stereo','','Autism spectrum disorder'],
 ['back','LBP w/ L leg numbness x 3 months, denies weakness, bowel/bladder intact, better lying down','leg numb','weak bb','Lumbar radiculopathy'],
 ['ankle','L ankle inversion injury yesterday, unable to bear weight, swelling','inversion nobear swell','','Ankle sprain'],
 // 「緊」的各種說法
 ['shoulder','55F 右肩痛三個月，慢慢越來越緊，手沒辦法往後扣內衣，晚上會痛醒，7分，沒有外傷，手不麻，有糖尿病','stiff behind night dm','trauma numb','Adhesive capsulitis'],
 ['shoulder','左肩愈來愈緊，舉不高','stiff','','Adhesive capsulitis'],
 ['shoulder','肩膀很緊，動不了','stiff',''],
 ['shoulder','肩膀越來越硬','stiff',''],
 ['neck','脖子緊繃，手不麻','stiff','numb'],
 ['shoulder','肩膀痛，不會緊','pain','stiff'],
 ['shoulder','肩膀不會越來越緊，只有痛','pain','stiff'],
 ['back','最近很緊張，越來越緊張，腰痛','pain !stiff',''],
 ['wrist','手握緊會痛，情況不要緊','grip !stiff',''],
 ['elbow','手肘有一顆，越來越硬','lump !stiff',''],
 // 否認與標記的各種寫法
 ['knee','腫(+) 發燒(-) 外傷(-)','swell','fever trauma'],['knee','(-) fever, (+) swelling','swell','fever'],['knee','外傷：無，腫：有','swell','trauma'],
 ['knee','沒有腫也沒有發燒','','swell fever'],['knee','沒有外傷但是晚上會痛醒','night','trauma'],['knee','無外傷、發燒、體重下降，晚上會痛','night','trauma fever wl'],
 ['back','不小心跌倒，腰不太痛，腳沒有無力','trauma','weak'],['back','腳沒力，不是麻','weak','numb'],['back','媽媽有乳癌，自己沒有癌症病史','','ca'],
 ['back','休息也會痛，躺著不動也痛','rest',''],['back','大小便沒有異常，感覺正常','','bb'],['shoulder','打過針沒效，復健沒改善，還是抬不起來','limit',''],
 ['back','無麻無力無發燒','','numb weak fever'],['back','Atraumatic LBP, afebrile, non-radiating','pain?','trauma fever rad'],['back','Pain at night but no fever','night','fever'],
 ['back','Associated: leg numbness (+), bowel / bladder dysfunction (-).\nDenied: major trauma, unexplained BW loss, fever, history of cancer, constant night pain.','numb leg','bb trauma wl fever ca night'],
 ['knee','Red flags (+): fever.\nNo radiation.\nPMH: DM.','fever dm','rad'],
];
const FL=[['back','尿不出來，會陰麻',1],['back','大小便正常，會陰不會麻',0],['neck','扣鈕扣變笨',1],['neck','走路正常，手不會麻',0],['knee','膝蓋腫痛，發燒39度',1],['knee','膝蓋腫，沒發燒',0],['ankle','扭到後不能踩地',1],['ankle','扭到，可以走',0],['shoulder','左肩痛合併胸悶',1],['shoulder','沒有胸痛',0],['wrist','摔車手撐地，手腕腫，鼻煙窩壓痛',1],['wrist','跌倒撐地，鼻煙窩不痛',0],['ankle','打羽球時後腳跟像被踢一下，之後不能墊腳',1],['back','扭毛巾時腰痛',0],['shoulder','Bilateral shoulder stiffness in the morning, 70 y/o',1],['back','腰痛，以前乳癌',1],['back','腰痛，否認癌症、體重下降',0],['peds','原本會叫媽媽，現在倒退',1]];
const EA=[
 ['elbow','Little finger numbness','屈肘時的麻',''],['elbow','Little finger numbness, worse with elbow bending, office worker','','屈肘時的麻 慣用手與工作'],
 ['shoulder','R shoulder stiffness, DM','被動活動度 血糖控制',''],['shoulder','R shoulder stiffness, PROM limited, DM, A1c 7.2','','被動活動度 血糖控制'],['shoulder','R shoulder night pain','夜間痛的型態',''],['shoulder','Night pain when sleeping on R side','','夜間痛的型態'],
 ['neck','Neck pain radiating to R arm','手放頭上',''],['neck','Neck pain radiating to R arm, relieved w/ hand on head','','手放頭上'],
 ['back','LBP radiating to R leg','放射範圍 久坐、咳嗽的影響',''],['back','LBP radiating to R foot, cough (-), sitting (+)','','放射範圍 久坐、咳嗽的影響'],['back','Neurogenic claudication','行走距離',''],['back','Neurogenic claudication after 3 blocks','','行走距離'],
 ['wrist','R hand numbness','夜間與甩手 小指麻',''],['wrist','R hand numbness, wakes at night, relieved by shaking, pinky spared','','夜間與甩手 小指麻'],
 ['knee','R knee swelling after twisting injury','腫起時間 受傷當下',''],['knee','R knee swelling right away after twisting, XR no fx','','腫起時間 受傷當下'],
 ['ankle','R ankle sprain, severe pain','扭傷方向',''],['ankle','R ankle sprain, inversion','','扭傷方向'],['ankle','L heel pain','走動後變化',''],['ankle','L heel pain, better after walking','','走動後變化'],
 ['back','LBP since yesterday, fever, worse with cough, urinary incontinence','發燒 大小便異常的時間',''],['back','LBP, urinary retention since this morning','','大小便異常的時間'],['neck','Gradual onset neck pain x 3 mo, hand clumsiness','脊髓症狀進展',''],['neck','Hand clumsiness getting worse x 2 mo','','脊髓症狀進展'],
 ['knee','R knee pain, gradual onset, swelling','腫起時間',''],['ankle','Sudden pop at Achilles, pain on push off','墊腳',''],['ankle','Sudden pop at Achilles, unable to single heel raise','','墊腳'],['shoulder','s/p R TKA, hx of breast CA, L shoulder pain','癌症史',''],
 ['shoulder','R shoulder pain, on warfarin','抗凝血藥',''],['shoulder','R shoulder pain, on warfarin, INR 2.1','','抗凝血藥'],
];
module.exports=dxNames=>{const bad=[];let n=0;
 for(const [,d,f,,need] of DXR){if(d!=='TRIG'&&dxNames&&!dxNames.has(d))bad.push('DXR 診斷不在 dx.txt: '+d);for(const k of [...Object.keys(f),...(need||'').split('|')])if(k&&!CON[k]&&!['a50','a65','young'].includes(k))bad.push('DXR 概念不存在: '+k)}
 for(const [,,d] of SAID.concat(SAIDEN))if(dxNames&&!dxNames.has(d))bad.push('SAID 診斷不在 dx.txt: '+d);
 for(const k in CONEN)if(!CON[k])bad.push('CONEN 概念不存在: '+k);
 for(const m of [ASKDONE,GAPKEY,REDKEY])for(const v of Object.values(m))for(const k of v.split(' '))if(!CON[k])bad.push('對照表概念不存在: '+k);
 for(const m of [ASKDONE,DONEEN])for(const k in m)if(!ASK.some(a=>a[3]===k))bad.push('追問名稱不存在: '+k);
 for(const a of ASK)if(!ENL[a[3]])bad.push('追問沒有英文標題: '+a[3]);
 for(const a of ASK)for(const k of a[1].split('|'))if(!CON[k]&&!['a50','a65','young'].includes(k))bad.push('ASK 概念不存在: '+k);
 for(const [r,t,pos,neg,dx,ask] of T.concat(require('./en.cases.js'))){const S=sense(t),L=s=>(s||'').split(' ').filter(x=>x&&!x.endsWith('?'));n++;
  for(const k of L(pos)){if(k[0]==='!'){if(S.h[k.slice(1)])bad.push(`[${r}] 不該讀到 ${k.slice(1)}：${t}`);continue}if(!(k in S.h)&&!['a50','a65','young'].includes(k))bad.push('測試概念不存在 '+k);else if(!S.has(k))bad.push(`[${r}] 漏掉「有」${k}：${t}\n     pos=${S.pos.replace(/\n/g,' / ')}  neg=${S.neg.replace(/\n/g,' / ')}`)}
  for(const k of L(neg))if(!S.no(k))bad.push(`[${r}] 應為否認 ${k}（得到 ${S.h[k]||'沒讀到'}）：${t}\n     pos=${S.pos.replace(/\n/g,' / ')}  neg=${S.neg.replace(/\n/g,' / ')}`);
  if(dx){const d=ddx(S,r);if(!d[0]||!dx.split('|').includes(d[0].dx))bad.push(`[${r}] 建議應為 ${dx}，得到 ${d.map(x=>x.dx+'+'+x.n).join(' | ')||'無'}：${t}`)}
  if(ask&&!asks(S,r,t).some(x=>x.k===ask))bad.push(`[${r}] 沒有追問「${ask}」：${t}（有 ${asks(S,r,t).map(x=>x.k)}）`)}
 // 英文追問：[分頁, 句子, 要問, 不要再問]
 for(const [r,t,yes,no] of EA){n++;const k=asks(sense(t),r,t).map(x=>x.k);for(const x of (yes||'').split(' '))if(x&&!k.includes(x))bad.push(`[${r}] 沒有追問「${x}」：${t}（有 ${k}）`);for(const x of (no||'').split(' '))if(x&&k.includes(x))bad.push(`[${r}] 已回答還追問「${x}」：${t}`)}
 for(const [r,t,e] of FL){n++;if(!!flags(sense(t),r).length!==!!e)bad.push(`警示應為 ${e}：[${r}] ${t}`)}
 return {n,bad}};
module.exports.T=T;
if(require.main===module){const r=module.exports();console.log(r.bad.join('\n'));console.log(r.n,'cases,',r.bad.length,'problems')}
