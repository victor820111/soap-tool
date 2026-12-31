// 中文 S → 英文。只有整小句每個字都認得才轉；認不得、否認範圍不清楚、或轉完症狀有無對不起來，就整小句保留原文
// zhEn(原文) 回傳 {en:英文, left:[沒轉的原文], n:轉了幾小句}
const ZNUM = '(?:\\d+(?:\\.\\d+)?(?:\\s*[-~到至]\\s*\\d+)?|[一二兩三四五六七八九十]+)';
const zdig = {一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
const znum = s => {s = s.trim();if (/^\d/.test(s)) return s.replace(/\s*[-~到至]\s*/,'-');if (/^[一二兩三四五六七八九]{2}$/.test(s)) return zdig[s[1]]===zdig[s[0]]+1?zdig[s[0]]+'-'+zdig[s[1]]:null;
 const m = /^([一二兩三四五六七八九])?十([一二三四五六七八九])?$/.exec(s);if (m) return String((m[1]?zdig[m[1]]:1)*10+(m[2]?zdig[m[2]]:0));return zdig[s]?String(zdig[s]):null};
const ZUNIT = {分鐘:'minute',小時:'hour',天:'day',日:'day',週:'week',周:'week',個星期:'week',星期:'week',個禮拜:'week',禮拜:'week',個月:'month',年:'year'};
const zalt = o => Object.keys(o).sort((a,b) => b.length-a.length).map(x => x.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')).join('|');
const ZU = zalt(ZUNIT),ZDUR = '(?:(?:大概|大約|約)?(?:半年|半個月|半天|一個半月|一年半|兩年半|(?:好幾|幾)(?:'+ZU+')|(?:快|將近)?'+ZNUM+'\\s*(?:多|個多)?\\s*(?:'+ZU+')多?)(?:左右)?)';
const zdur = s => {const ab = /^(大概|大約|約)|左右$/;if (ab.test(s)) {const d = zdur(s.replace(/^(大概|大約|約)/,'').replace(/左右$/,''));return d&&'about '+d}const fix = {半年:'6 months',半個月:'2 weeks',半天:'half a day',一個半月:'1.5 months',一年半:'1.5 years',兩年半:'2.5 years'};if (fix[s]) return fix[s];
 let m = new RegExp('^(?:好幾|幾)('+ZU+')$').exec(s);if (m) return 'several '+ZUNIT[m[1]]+'s';
 m = new RegExp('^(快|將近)?('+ZNUM+')\\s*(個多|多)?\\s*('+ZU+'|月)(多)?$').exec(s);if (!m) return null;const n = znum(m[2]),u = ZUNIT[m[4]]||(m[4]==='月'&&'month');return n&&u?(m[1]?'almost ':m[3]||m[5]?'over ':'')+n+' '+u+(n==='1'?'':'s'):null};
const ZSIDE = {右側:'right',左側:'left',右邊:'right',左邊:'left',右:'right',左:'left',雙側:'bilateral',兩側:'bilateral',兩邊:'bilateral',雙:'bilateral',兩:'bilateral','right':'right','left':'left','R':'right','L':'left'};
const ZLOC = {外側:'lateral',內側:'medial',前側:'anterior',前面:'anterior',前方:'anterior',後側:'posterior',後面:'posterior',後方:'posterior'};
const ZPART = {肩膀:'shoulder',肩部:'shoulder',肩關節:'shoulder',肩:'shoulder',肩頸:'neck and shoulder',脖子:'neck',頸部:'neck',頸椎:'neck',頸:'neck',肩胛骨:'scapular',肩胛:'scapular',上背部:'upper back',上背:'upper back',背部:'back',背:'back',下背部:'low back',下背:'low back',腰部:'low back',尾椎:'coccyx',尾骨:'coccyx',虎口:'first web space',腰:'low back',
 手肘:'elbow',肘部:'elbow',肘:'elbow',手腕:'wrist',腕部:'wrist',腕:'wrist',手臂:'arm',上臂:'upper arm',前臂:'forearm',手掌:'palm',手背:'dorsal hand',手指:'finger',手:'hand',大拇指:'thumb',拇指:'thumb',食指:'index finger',中指:'middle finger',無名指:'ring finger',小指:'little finger',
 臀部:'buttock',屁股:'buttock',臀:'buttock',鼠蹊部:'groin',鼠蹊:'groin',髖關節:'hip',髖部:'hip',髖:'hip',大腿:'thigh',膝蓋:'knee',膝關節:'knee',膝:'knee',小腿:'calf',腳踝:'ankle',踝關節:'ankle',踝:'ankle',腳跟:'heel',足跟:'heel',腳底:'sole',足底:'sole',腳背:'dorsal foot',腳趾:'toe',大腳趾:'big toe',大拇趾:'big toe',腳掌:'foot',腳底板:'sole',後腳跟:'posterior heel',
 下肢:'lower limb',上肢:'upper limb',shoulder:'shoulder',neck:'neck',elbow:'elbow',wrist:'wrist',hip:'hip',knee:'knee',ankle:'ankle'};
const ZFOOT = {腳:'leg',腿:'leg'};
const ZSYM = {疼痛:'pain',痛:'pain',不舒服:'discomfort',痠痛:'soreness',酸痛:'soreness',痠:'soreness',酸:'soreness',悶痛:'dull pain',刺痛:'stabbing pain',抽痛:'throbbing pain',灼熱感:'burning sensation',灼熱:'burning sensation',麻木:'numbness',麻麻的:'numbness',發麻:'numbness',麻:'numbness',無力:'weakness',沒力:'weakness',沒有力氣:'weakness',沒力氣:'weakness',僵硬:'stiffness',卡卡的:'stiffness',卡卡:'stiffness',緊繃:'tightness',很緊:'tightness',腫脹:'swelling',腫起來:'swelling',腫:'swelling',瘀青:'bruising',pain:'pain',numbness:'numbness',weakness:'weakness',stiffness:'stiffness',swelling:'swelling',soreness:'soreness'};
const ZITEM = {外傷:'trauma',受傷:'injury',跌倒:'falls',撞到:'trauma',扭傷:'sprain',扭到:'sprain',發燒:'fever',發冷:'chills',畏寒:'chills',體重減輕:'weight loss',體重下降:'weight loss',變瘦:'weight loss',放射痛:'radiating pain',放射:'radiation',大小便失禁:'bowel/bladder incontinence',大小便異常:'bowel/bladder dysfunction',大小便問題:'bowel/bladder dysfunction',尿失禁:'urinary incontinence',會陰麻:'saddle numbness',會陰部麻:'saddle numbness',晨僵:'morning stiffness',夜間痛:'night pain',頭痛:'headache',頭暈:'dizziness',胸痛:'chest pain',喘:'dyspnea',走路不穩:'unsteady gait',紅腫:'redness and swelling',軟腳:'giving way',卡住:'locking',彈響:'clicking',喀喀聲:'clicking',聲音:'clicking',脫臼:'dislocation',癌症:'cancer',癌症病史:'history of cancer'};
const ZDIS = {第二型糖尿病:'type 2 DM',糖尿病:'DM',高血壓:'HTN',高血脂:'hyperlipidemia',痛風:'gout',骨質疏鬆:'osteoporosis',骨鬆:'osteoporosis',心臟病:'heart disease',慢性腎病:'CKD',腎臟病:'CKD',中風:'stroke',氣喘:'asthma',類風濕性關節炎:'RA',類風濕關節炎:'RA',類風濕:'RA',僵直性脊椎炎:'AS',甲狀腺亢進:'hyperthyroidism',甲狀腺低下:'hypothyroidism',癌症:'cancer',乳癌:'breast cancer',肺癌:'lung cancer',大腸癌:'colon cancer',攝護腺癌:'prostate cancer',B肝:'hepatitis B',DM:'DM',HTN:'HTN'};
const ZTRIG = {抬手:'overhead activity',手抬高:'overhead activity',手舉高:'overhead activity',舉手:'overhead activity',舉高:'overhead activity',抬高:'overhead activity',手往後:'reaching behind back',手背後:'reaching behind back',手伸到背後:'reaching behind back',扣內衣:'fastening bra behind back',穿衣服:'dressing',梳頭:'combing hair',側睡:'side-lying',睡右邊:'lying on right side',睡左邊:'lying on left side',右側睡:'lying on right side',左側睡:'lying on left side',壓到:'direct pressure',按壓:'pressing',
 提重物:'carrying heavy objects',拿重物:'carrying heavy objects',搬重物:'heavy lifting',提東西:'carrying objects',拿東西:'carrying objects',擰毛巾:'wringing towels',扭毛巾:'wringing towels',轉門把:'turning doorknobs',開瓶蓋:'opening jars',抓握:'gripping',抓東西:'gripping',握拳:'making a fist',用力握:'gripping',打字:'typing',用電腦:'computer use',滑手機:'phone use',抱小孩:'carrying a child',騎車:'riding',騎機車:'riding a scooter',開車:'driving',投球:'throwing',打球:'playing ball',打羽球:'playing badminton',打網球:'playing tennis',做家事:'housework',
 彎腰:'bending forward',前彎:'bending forward',後仰:'bending backward',往後仰:'bending backward',久坐:'prolonged sitting',坐久:'prolonged sitting',坐久了:'prolonged sitting',久站:'prolonged standing',站久:'prolonged standing',站久了:'prolonged standing',久走:'prolonged walking',走久:'prolonged walking',走久了:'prolonged walking',走路:'walking',翻身:'turning over in bed',起床:'getting out of bed',起身:'standing up',站起來:'standing up',坐到站:'sit to stand',咳嗽:'coughing',打噴嚏:'sneezing',抬頭:'looking up',仰頭:'looking up',低頭:'looking down',轉頭:'turning the head',轉脖子:'turning the head',
 上樓:'going upstairs',上樓梯:'going upstairs',下樓:'going downstairs',下樓梯:'going downstairs',上下樓:'going up and down stairs',上下樓梯:'going up and down stairs',爬樓梯:'climbing stairs',蹲下:'squatting',蹲:'squatting',跪:'kneeling',跪下:'kneeling',跑步:'running',跑:'running',跳:'jumping',踩地:'weight bearing',踩:'weight bearing',站整天:'prolonged standing',投籃:'shooting a basketball',手握緊:'gripping',拿水壺:'lifting a kettle',拿杯子:'holding a cup',盤腿:'cross-legged sitting',久坐站起來:'standing up after prolonged sitting',久坐起來:'standing up after prolonged sitting',坐著:'sitting',站著:'standing',手往後伸:'reaching behind back',寫字:'writing',切菜:'chopping',洗頭:'washing hair',游泳:'swimming',重訓:'weight training',深呼吸:'deep breathing',睡覺壓到:'lying on it',側睡壓到:'side-lying',下樓和久坐站起來:'going downstairs and standing up after sitting',墊腳:'tiptoeing',踮腳:'tiptoeing',翹腳:'crossing legs',穿襪子:'putting on socks',穿鞋:'putting on shoes',穿鞋襪:'putting on shoes and socks',活動:'activity',動:'movement',用力:'exertion',運動:'exercise',工作:'work',天氣冷:'cold weather',變天:'weather change'};
const ZREL = {休息:'rest',熱敷:'heat',冰敷:'icing',吃止痛藥:'pain medication',止痛藥:'pain medication',吃藥:'medication',貼藥布:'topical patches',貼布:'topical patches',按摩:'massage',復健:'rehabilitation',做復健:'rehabilitation',坐下:'sitting',坐下來:'sitting',坐著:'sitting',躺下:'lying down',躺著:'lying down',平躺:'lying down',彎腰:'bending forward',甩手:'shaking the hand',甩一甩:'shaking the hand',甩一甩手:'shaking the hand',站起來:'standing up',動一動:'movement',活動:'activity',伸展:'stretching',拉筋:'stretching',走一走:'walking',針灸:'acupuncture',打針:'injection'};
const ZTX = {復健:'rehabilitation',針灸:'acupuncture',推拿:'manual therapy',整骨:'manipulation',電療:'electrotherapy',震波:'ESWT',體外震波:'ESWT',PRP:'PRP injection',類固醇:'steroid injection',葡萄糖:'dextrose injection',玻尿酸:'hyaluronic acid injection',針:'injection',手術:'surgery',刀:'surgery',止痛藥:'pain medication',中醫:'traditional Chinese medicine treatment',X光:'X-ray',MRI:'MRI',核磁共振:'MRI',超音波:'ultrasound'};
const ZMED = {阿斯匹靈:'aspirin',抗凝血劑:'anticoagulants',抗凝血藥:'anticoagulants',抗血小板藥:'antiplatelet agents',止痛藥:'pain medication',類固醇:'steroids',血壓藥:'antihypertensives',高血壓藥:'antihypertensives',糖尿病藥:'DM medication',安眠藥:'hypnotics',肌肉鬆弛劑:'muscle relaxants'};
const ZADV = {都:'',有一點:'mild',有點:'mild',有些:'mild',稍微:'mild',微微:'mild',輕微:'mild',很:'severe',非常:'severe',超:'severe',劇烈:'severe',一直:'constant',持續:'constant',偶爾:'occasional',有時候會:'occasional',有時會:'occasional',有時候:'occasional',有時:'occasional',常常:'frequent',經常:'frequent',常:'frequent',會:'',都會:'',也會:'',還會:'',覺得:'',感覺:'',有:'',也:'',還:''};
const zlist = (S,o) => S.split(/、|和|跟|及|與|或是|或|,|又|還有/).filter(Boolean).map(x => o[x.trim()]);
const ZL = o => '(?:'+zalt(o)+')(?:(?:、|和|跟|及|與|或是|或|還有)(?:'+zalt(o)+'))*';
const ZP = {...ZPART,...ZFOOT},zP1 = '(?:'+zalt(ZSIDE)+')?\\s*(?:'+zalt(ZLOC)+')?\\s*(?:手(?:的|部)?(?=大?拇指|食指|中指|無名指|小指))?(?:'+zalt(ZP)+')(?:到(?:'+zalt({拇指:1,食指:1,中指:1,無名指:1,小指:1})+'))?\\s*(?:的)?(?:'+zalt(ZLOC)+')?';
const zpart = s => {const m = new RegExp('^('+zalt(ZSIDE)+')?\\s*('+zalt(ZLOC)+')?\\s*(?:手(?:的|部)?(?=大?拇指|食指|中指|無名指|小指))?('+zalt(ZP)+')(?:到(拇指|食指|中指|無名指|小指))?\\s*(?:的)?('+zalt(ZLOC)+')?$').exec(s.trim());if (!m||(m[2]&&m[5])) return null;
 return [m[1]&&ZSIDE[m[1]],ZLOC[m[2]||m[5]],ZP[m[3]]+(m[4]?' to '+ZPART[m[4]]:'')].filter(Boolean).join(' ')};
const zparts = s => {const a = s.replace(/([腳足])跟(?=$|[^左右雙兩])/g,'$1踵').split(/、|和|跟|及|與/).map(x => zpart(x.replace('踵','跟')));return a.includes(null)?null:a.join(' and ')};
const ZPL = zP1+'(?:(?:、|和|跟|及|與)'+zP1+')*',ZS = '(?:'+zalt(ZSYM)+')(?:(?:、|和|跟|及|與|又|或)?(?:'+zalt(ZSYM)+'))*',ZA = '(?:'+zalt(ZADV)+')*';
const zsyms = s => {const o = [],r = new RegExp('^(?:、|和|跟|及|與|又|或)?('+zalt(ZSYM)+')');while (s) {const m = r.exec(s);if (!m) return null;o.push(ZSYM[m[1]]);s = s.slice(m[0].length)}return [...new Set(o)]};
const zadv = s => {const o = [],r = new RegExp('^('+zalt(ZADV)+')');while (s) {const m = r.exec(s);if (!m) return null;if (ZADV[m[1]]) o.push(ZADV[m[1]]);s = s.slice(m[0].length)}return o.length>1?null:o[0]||''};
const zj = a => a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const zcc = (p,a,s) => {const P = p?zparts(p):'',A = zadv(a||''),S = zsyms(s);return P===null||A===null||!S?null:[A,P,zj(S)].filter(Boolean).join(' ')};
const zno = a => a.includes(undefined)||a.includes(null)?null:a.map(x => 'no '+x).join(', ');
const ZW = '(?:的時候|的時侯|時候|時|後|就|會|都|也|還|容易|特別|更|比較|最|很|有點|都|起來)*',ZNEG = '(?:沒有|沒|無|否認|不會|並沒有|並無)',ZNO2 = '(?:什麼|任何|特別的?)?',ZD = '(?:已經|有|持續)*';
// [規則, 轉法, 1=否認句]
const ZPH = [
 ['(?:手|手臂)?(?:沒辦法|無法|不能|很難)(?:往後|伸到背後|摸到背後)(?:扣內衣)?|手(?:還是)?(?:沒辦法|無法)摸到背後','limited reaching behind back'],['(?:覺得|感覺|會|有點)*(?:肩膀|膝蓋|腳踝|關節)?不穩','instability'],['(?:以前|曾經?)?脫臼過','previous dislocation'],['(?:走路)?像?踩棉花','unsteady gait'],
 ['扣(?:鈕扣|釦子|扣子)(?:很|有點)?(?:困難|不順)|扣(?:鈕扣|釦子|扣子)越來越不順','difficulty buttoning'],['(?:兩手|雙手|手)(?:變)?笨拙','hand clumsiness'],['脖子轉不過去','limited neck rotation'],['(?:整天|長時間|長期|常常?)(?:用|打|看)電腦','prolonged computer use'],['(?:常|會|平常)*打(?:羽球)','plays badminton'],['(?:常|會|平常)*打網球','plays tennis'],
 ['(?:右手|左手)?(?:大拇指|中指|無名指|環指|食指|小指|手指)會(?:卡住|彈一下)',m => {const p = zparts(m[0].replace(/會.*/,'').replace('環指','無名指').replace(/^(右|左)手(?=.)/,'$1'));return p&&p+' triggering'}],['(?:會)?彈一下','triggering'],
 ['(?:啪一聲|聽到啪一聲)','popping sound'],['(?:馬上|立刻)腫(?:起來)?','immediate swelling'],['(?:走路)?會?軟腳','giving way'],['墊不起來|(?:之後)?不能墊腳','unable to tiptoe'],['穿襪子(?:很)?困難','difficulty putting on socks'],['盤腿會卡','catching with cross-legged sitting'],['走久會跛','limping after prolonged walking'],['走路(?:會)?跛','limping'],
 ['(?:最近)?尿不(?:太)?出來','urinary retention'],['會陰(?:部)?麻麻的','saddle numbness'],['(?:不明原因)體重(?:減輕|下降)(\\d+)\\s*公斤',m => 'unexplained weight loss of '+m[1]+' kg'],['體重(\\d+)\\s*公斤',m => 'body weight '+m[1]+' kg'],['以前(?:有)?乳癌','history of breast cancer'],['落枕','stiff neck'],
 ['走路(?:要|用|需要)拐杖','walks with a cane'],['走路(?:要|用|需要)助行器','walks with a walker'],['(?:喝水|吃東西|吃飯)會嗆(?:到)?',m => 'choking when '+(/喝/.test(m[0])?'drinking':'eating')],['(?:右手|左手|手)會抖',m => (/右/.test(m[0])?'right ':/左/.test(m[0])?'left ':'')+'hand tremor'],['動作變慢','slowness of movement'],['走小碎步','shuffling gait'],['(?:說話|講話)不(?:太)?清楚','unclear speech'],['頭暈想吐','dizziness and nausea'],
 ['睡不(?:太)?好|晚上睡不好','poor sleep'],['腳會抽筋','leg cramps'],['早產','preterm birth'],['足月','full-term birth'],['新手媽媽','new mother'],['抽菸','smoker'],['沒有抽菸|不抽菸','non-smoker'],['洗腎','on dialysis'],['裝(?:有)?心律調節器','pacemaker'],['(?:右邊|左邊)?嘴角?歪(?:掉)?',m => (/右/.test(m[0])?'right ':/左/.test(m[0])?'left ':'')+'facial droop'],['眼睛閉不起來','unable to close the eye'],['(?:運動|活動)(?:完|後)(?:會|就|比較)*好(?:一點)?','better with activity'],['還是抬不起來','limited arm elevation'],
 ['(?:目前)?沒(?:有)?(?:在)?吃藥','not taking any medication'],['做過復健(?:都|也)?沒(?:有)?(?:效果?|改善)','previous rehabilitation without improvement'],['打過針(?:都|也)?沒(?:有)?(?:效果?|改善)','previous injection without improvement'],['沒(?:有)?聽到(?:啪一聲|聲音)','no popping sound',1],['(右|左)(?:邊|手|腳|側)比較(?:嚴重|痛)',m => 'worse on the '+ZSIDE[m[1]]+' side'],['(右|左)邊比(右|左)邊(?:嚴重|痛)',m => m[1]===m[2]?null:ZSIDE[m[1]]+' side worse than '+ZSIDE[m[2]]],
 ['(?:整天|長時間|長期|常常?)?(?:低頭)滑手機','frequent phone use with neck flexion'],['搬重物(?:之)?後開始','started after heavy lifting'],['(?:跌倒|摔倒)(?:之)?後開始','started after a fall'],['彎曲受限','limited flexion'],['伸直受限','limited extension'],['(?:之前|以前)?(?:跌倒|摔倒)過','previous fall'],
 ['梳頭(?:很)?困難','difficulty combing hair'],['搬重物(?:之)?後閃到','strain after heavy lifting'],['側睡(?:時)?會痛醒','waking with pain when side-lying'],['有(?:在)?冰敷','icing'],['角度(?:有)?進步','improved ROM'],['早上會卡住','morning locking'],['(?:脖子)?轉頭受限','limited neck rotation'],['(?:走路)(?:要|用|需要)四腳拐','walks with a quad cane'],['吞嚥(?:正常|沒問題)','no dysphagia',1],['體重沒有?(?:減輕|下降|變輕)','no weight loss',1],['(?:晚上|半夜)痛到睡不著','night pain interfering with sleep'],['(?:晚上|半夜)(?:偶爾|有時候?)會?痛','occasional night pain'],['睡醒(?:之)?後開始','started after waking up'],['跌坐(?:之)?後開始','started after a fall onto the buttocks'],
 ['('+ZPL+')(?:開刀|手術)(?:之)?後('+ZDUR+')',m => {const p = zparts(m[1]),d = zdur(m[2]);return p&&d&&d+' after '+p+' surgery'}],['('+ZPL+')(?:會|都會|一直)*(麻|痛)到('+ZPL+')',m => {const p = zparts(m[1]),q = zparts(m[3]);return p&&q&&p+' '+ZSYM[m[2]]+' radiating to '+q}],['(?:抬|舉)(?:手)?(?:有)?困難','limited arm elevation'],['早上(?:特別|比較)卡','worse stiffness in the morning'],['蹲廁所站不起來','difficulty rising from squatting'],['(?:早上起來|早上)?踩地板?那一下最痛','pain with the first step in the morning'],['常(?:常)?扭到腳踝','recurrent ankle sprains'],['半夜要起來甩手','wakes at night to shake the hand'],['小便(?:正常|沒問題)','no urinary symptoms',1],['沒有嗆(?:到|咳)','no choking',1],['(?:沒有|無)過膝','no radiation below the knee',1],['沒有懷孕','not pregnant',1],
];
const ZR = [
 ...ZPH.map(([s,e,n]) => [s,typeof e==='string'?() => e:e,n]),
 ['(\\d{1,3}\\s*(?:y\\/?o)?\\s*[FM])\\s+(?=[\\u3400-\\u9fff])',m => m[1]],['(昨天|今天|前天|上週)?(?:早上|晚上|半夜)?突然('+zP1+')('+ZA+')(劇痛|'+zalt(ZSYM)+')',m => {const c = m[4]==='劇痛'?(zpart(m[2])?'severe '+zpart(m[2])+' pain':null):zcc(m[2],m[3],m[4]),w = m[1]?{昨天:'yesterday',今天:'today',前天:'2 days ago',上週:'last week'}[m[1]]:'';return c&&(w?c+' started suddenly '+w:c+' with sudden onset')}],
 ['(?:昨天|今天|前天)?(?:搬重物|彎腰)?閃到腰',m => 'low back strain'+(/搬/.test(m[0])?' after heavy lifting':'')+(/昨/.test(m[0])?' yesterday':/今/.test(m[0])?' today':/前/.test(m[0])?' 2 days ago':'')],
 ['('+ZDUR+')(?:前)?(?:開刀|手術|動手術)',m => {const d = zdur(m[1]);return d&&/前/.test(m[0])?'surgery '+d+' ago':null}],
 ['產後('+ZDUR+')',m => {const d = zdur(m[1]);return d&&d+' postpartum'}],['(右側|左側)(偏癱)('+ZDUR+')',m => {const d = zdur(m[3]);return d&&ZSIDE[m[1]]+' hemiplegia for '+d}],
 ['('+ZPL+')扭傷('+ZDUR+')?',m => {const p = zparts(m[1]),d = m[2]&&zdur(m[2]);return p&&d!==null?p+' sprain'+(d?' '+d+' ago':''):null}],
 ['('+ZNUM+')次脫臼',m => znum(m[1])&&'dislocation x '+znum(m[1])],['打過('+ZNUM+')次('+zalt(ZTX)+')',m => znum(m[1])&&'previous '+ZTX[m[2]]+' x '+znum(m[1])],['('+zalt(ZSIDE)+')?('+zalt(ZPART)+')退化',m => (m[1]?ZSIDE[m[1]]+' ':'')+ZPART[m[2]]+' osteoarthritis'],
 ['('+ZNUM+')歲(半)?的?(阿伯|阿公|阿嬤|阿姨|先生|太太|小姐)',m => m[2]?null:znum(m[1])+' y/o '+(/嬤|姨|太|姐/.test(m[3])?'female':'male')],['今年('+ZNUM+')歲',m => znum(m[1])&&znum(m[1])+' y/o'],
 ['打籃球(?:的時候|時)?(?:落地)?扭到('+zP1+')',m => {const p = zpart(m[1]);return p&&p+' sprain while playing basketball'}],
 ['('+zP1+')(紅腫熱痛)('+ZDUR+')?',m => {const p = zpart(m[1]),d = m[3]?zdur(m[3]):'';return p&&d!==null?p+' redness, swelling, warmth and pain'+(d?' for '+d:''):null}],['(?:沒有|無)紅腫熱痛?',() => 'no redness, no swelling, no warmth',1],
 ['('+ZNUM+')\\s*歲\\s*(?:的)?\\s*(女性|男性|女士|男士|女生|男生|女|男|F|M)?',m => {const n = znum(m[1]);return n&&!/-/.test(n)?n+' y/o'+(m[2]?/女|F/.test(m[2])?' female':' male':''):null}],
 ['(女性|男性|女|男)\\s*('+ZNUM+')\\s*歲',m => {const n = znum(m[2]);return n&&n+' y/o '+(/女/.test(m[1])?'female':'male')}],
 ['(?:主訴)?('+ZPL+')('+ZA+')('+ZS+')(?:'+ZD+'('+ZDUR+')(?:了|左右)*)?',m => {const c = zcc(m[1],m[2],m[3]),d = m[4]&&zdur(m[4]);return c&&d!==null?c+(d?' for '+d:''):null}],
 ['('+ZPL+')('+ZA+')('+ZS+')(?:'+ZD+'('+ZDUR+')(?:了|左右)*)?,?(?:會|並|而且)?(?:傳到|放射到|延伸到|痛到|麻到|電到|傳至|延伸至|放射至)('+ZPL+')',m => {const c = zcc(m[1],m[2],m[3]),d = m[4]&&zdur(m[4]),p = zparts(m[5]);return c&&p&&d!==null?c+(d?' for '+d:'')+', radiating to '+p:null}],
 ['(?:會)?(?:傳到|放射到|延伸到|痛到|電到|傳至|延伸至|放射至)('+ZPL+')',m => {const p = zparts(m[1]);return p&&'radiating to '+p}],
 ['(?:不會|沒有)(?:傳到|放射到|延伸到|痛到|傳至|延伸至|放射至)('+ZPL+')',m => {const p = zparts(m[1]);return p&&'no radiation to '+p},1],
 ['('+ZA+')('+ZS+')(?:'+ZD+'('+ZDUR+')(?:了|左右)*)?',m => {const c = zcc('',m[1],m[2]),d = m[3]&&zdur(m[3]);return c&&d!==null?c+(d?' for '+d:''):null}],
 ['(?:已經|持續|病程)?('+ZDUR+')了?',m => {const d = zdur(m[1]);return d&&'for '+d}],
 ['(?:從)?('+ZDUR+')前(?:開始|發生)$',m => {const d = zdur(m[1]);return d&&'started '+d+' ago'}],
 ['(?:從)?(?:('+ZDUR+')前|(昨天|今天|上週|上個月|去年))開始(?:會|有)?('+ZPL+')('+ZA+')('+ZS+')',m => {const c = zcc(m[3],m[4],m[5]),d = m[1]&&zdur(m[1]);return c&&d!==null?c+' started '+(d?d+' ago':{昨天:'yesterday',今天:'today',上週:'last week',上個月:'last month',去年:'last year'}[m[2]]):null}],
 ['(?:從)?(昨天|今天|上週|上個月|去年)(?:開始)$',m => 'started '+{昨天:'yesterday',今天:'today',上週:'last week',上個月:'last month',去年:'last year'}[m[1]]],
 ['(?:'+ZDUR+'前|昨天|今天|前天|上週|上個月)?(?:不小心)?(?:跌倒|摔倒|滑倒|車禍|扭到|受傷)(?:'+ZPL+')?(?!後|過)',m => {const s = m[0],t = new RegExp('^(?:('+ZDUR+')前|(昨天|今天|前天|上週|上個月))').exec(s),w = t?t[1]?(zdur(t[1])||'?')+' ago':{昨天:'yesterday',今天:'today',前天:'2 days ago',上週:'last week',上個月:'last month'}[t[2]]:'';if (/\?/.test(w)) return null;
  const e = /扭到(.*)$/.exec(s);if (e) {if (!e[1]) return 'sprain'+(w?' '+w:'');const p = zparts(e[1]);return p&&p+' sprain'+(w?' '+w:'')}if (!/(跌倒|摔倒|滑倒|車禍|受傷)$/.test(s)) return null;return (/車禍/.test(s)?'traffic accident':/受傷/.test(s)?'injury':'fell')+(w?' '+w:'')}],
 ['(跌倒|摔倒|滑倒|車禍|扭到|受傷|搬重物|運動|打球|打羽球|打網球|跑步|手術|開刀|產後|中風)(?:之)?(?:後)?(?:開始|就)?(?:出現)?('+ZPL+')('+ZA+')('+ZS+')(?:'+ZD+'('+ZDUR+')(?:了|左右)*)?',m => {if (!/後/.test(m[0].slice(0,m[1].length+2))) return null;const c = zcc(m[2],m[3],m[4]),d = m[5]&&zdur(m[5]);return c&&d!==null?c+(d?' for '+d:'')+' after '+{跌倒:'a fall',摔倒:'a fall',滑倒:'a fall',車禍:'a traffic accident',扭到:'a sprain',受傷:'an injury',搬重物:'heavy lifting',運動:'exercise',打球:'playing ball',打羽球:'playing badminton',打網球:'playing tennis',跑步:'running',手術:'surgery',開刀:'surgery',產後:'childbirth',中風:'stroke'}[m[1]]:null}],
 ['('+ZL(ZTRIG)+')'+ZW+'(?:更|比較|最|很|會)?(?:痛|疼痛|不舒服|加重|嚴重|惡化|更痛|痠|痠痛)',m => {const a = zlist(m[1],ZTRIG);return a.includes(undefined)?null:(/後/.test(m[0].slice(m[1].length))?'worse after ':'worse with ')+zj(a)}],
 ['('+ZL(ZTRIG)+')'+ZW+'(麻|無力|沒力|卡卡|僵硬)',m => {const a = zlist(m[1],ZTRIG);return a.includes(undefined)?null:ZSYM[m[2]]+' with '+zj(a)}],
 ['('+ZL(ZTRIG)+')(?:的時候|時|都|也)*(?:不會|不|沒有)(痛|麻|不舒服)',m => {const a = zlist(m[1],ZTRIG);return a.includes(undefined)?null:'no '+ZSYM[m[2]]+' with '+a.join(' or ')},1],
 ['('+ZL(ZTRIG)+')(?:的時候|時|後)?(?:會|就)?('+ZPL+')('+ZA+')('+ZS+')',m => {const a = zlist(m[1],ZTRIG),c = zcc(m[2],m[3],m[4]);return a.includes(undefined)||!c?null:c+' with '+zj(a)}],
 ['('+ZL(ZREL)+')(?:一下|之後|後|就|會|有|可以|能|稍微)*(?:比較|稍微)?(?:好一點|好一些|好轉|好|改善|緩解|減輕|舒服|舒服一點)',m => {const a = zlist(m[1],ZREL);return a.includes(undefined)?null:'better with '+zj(a)}],
 ['('+ZL(ZREL)+')(?:後|也|都)*(?:沒有|沒|無)(?:什麼|明顯)?(?:效果?|改善|用|幫助|好轉)',m => {const a = zlist(m[1],ZREL);return a.includes(undefined)?null:'no relief with '+a.join(' or ')},1],
 ['(?:晚上|半夜|夜間|睡覺|睡覺時)(?:會|有時會|常常?|都會|也會)*痛醒',() => 'night pain waking from sleep'],['(?:晚上|半夜|夜間)(?:會|都會|也會|睡覺會|也)*痛',() => 'night pain'],['(?:晚上|夜間)(?:更|比較|最|特別)(?:痛|嚴重)',() => 'worse at night'],['(?:早上|早晨)(?:更|比較|最|特別)(?:痛|嚴重)',() => 'worse in the morning'],
 ['(?:晚上|半夜|夜間|睡覺時?)(?:會|常常?|都會|也會)*麻醒',() => 'numbness waking from sleep at night'],['(?:晚上|半夜|夜間)(?:不會|沒有|都不會)痛醒?',() => 'no night pain',1],['(?:不會|沒有)(?:半夜|晚上|夜間)?痛醒',() => 'no night pain',1],['(?:休息|不動|靜止|靜止不動)(?:時|的時候)?(?:也|還是|都|仍)*(?:會)?痛',() => 'rest pain'],['(?:休息|不動|靜止)(?:時|的時候)?(?:都|就)?(?:不會|不|沒有)痛',() => 'no rest pain',1],
 ['(?:早上|起床|早上起床|早上起來)(?:時|會|都會|後)*(?:僵硬|卡卡的?|很?僵)(?:'+ZD+'('+ZDUR+'))?',m => {const d = m[1]&&zdur(m[1]);return d===null?null:'morning stiffness'+(d?' for '+d:'')}],['晨僵(?:'+ZD+'('+ZDUR+'))',m => {const d = zdur(m[1]);return d&&'morning stiffness for '+d}],
 ['(?:早上|起床|下床|早上下床|早上起床)?(?:的)?第一步(?:會|最|特別|就|很)*痛',() => 'first-step pain in the morning'],
 ['(?:早上|起床|下床|早上下床|早上起床|剛下床)(?:的)?(?:第一步)(?:會|時)?('+ZPL+')('+ZA+')('+ZS+')',m => {const c = zcc(m[1],m[2],m[3]);return c&&c+' with the first step in the morning'}],['(外側|內側|前側|後側)('+ZS+')',m => {const a = zsyms(m[2]);return a&&ZLOC[m[1]]+' '+zj(a)}],['(?:還)?(?:可以|能|會)(?:自己)?(?:走路|走|踩地)',() => 'able to walk'],
 ['(?:走路?|站)\\s*('+ZDUR+')(?:左右)?(?:就|會|要|得|需要|必須)*(?:休息|坐下|坐下來休息|停下來)',m => {const d = zdur(m[1]);return d&&/minute|hour/.test(d)?'needs rest after '+(m[0][0]==='站'?'standing':'walking')+' for '+d:null}],
 ['(?:目前|現在|疼痛|疼痛指數|痛|大概|約|VAS|NRS|:|\\s)*('+ZNUM+')\\s*(?:分|\\/\\s*10)(?!鐘)',m => {const n = znum(m[1]);return n&&n.split('-').every(x => +x<=10)?'VAS '+n+'/10':null}],['(?:VAS|NRS)\\s*:?\\s*(\\d+(?:\\s*[-~到]\\s*\\d+)?)',m => {const n = znum(m[1]);return n.split('-').every(x => +x<=10)?'VAS '+n+'/10':null}],
 ['(?:目前|也|都|並)*'+ZNEG+ZNO2+'('+ZL({...ZITEM,...ZSYM})+')(?:的)?(?:情形|情況|問題|症狀|現象|過)?',m => zno(zlist(m[1],{...ZITEM,...ZSYM})),1],
 [ZNEG+'(?:很)?明顯的?('+ZL({...ZITEM,...ZSYM})+')',m => zno(zlist(m[1],{...ZITEM,...ZSYM}).map((x,i) => x&&(i?'':'obvious ')+x)),1],
 ['('+ZPL+')(?:也|都|目前)*(?:不會|沒有|不|沒)('+ZL(ZSYM)+')',m => {const p = zparts(m[1]),a = zlist(m[2],ZSYM);return p&&zno(a.map(x => x&&p+' '+x))},1],
 [ZNEG+ZNO2+'('+ZPL+')('+ZS+')',m => {const p = zparts(m[1]),a = zsyms(m[2]);return p&&a&&zno(a.map((x,i) => (i?'':p+' ')+x))},1],
 ['大小便(?:都|也)?(?:正常|沒問題|沒有問題|沒有異常|無異常)',() => 'no bowel/bladder dysfunction',1],['走路(?:都|也)?(?:正常|沒問題|沒有問題|很穩)',() => 'no gait disturbance',1],
 ['(?:有|會|還有|合併|伴隨)*('+ZL(ZITEM)+')(?:的)?(?:情形|情況|問題|症狀|現象)?',m => {const a = zlist(m[1],ZITEM);return a.includes(undefined)||/^(聲音|癌症)$/.test(m[1])&&!/^有/.test(m[0])?null:a.join(', ')}],
 ['(?:有|過去有|以前有|本身有|病史:?|過去病史:?)*('+ZL(ZDIS)+')(?:病史|的病史)?',m => {const a = zlist(m[1],ZDIS);return a.includes(undefined)?null:'history of '+a.join(', ')}],
 ['(?:有)?('+zalt(ZDIS)+')(?:病史)?(?:已經|有)?('+ZDUR+')了?',m => {const d = zdur(m[2]);return d&&'history of '+ZDIS[m[1]]+' for '+d}],
 [ZNEG+ZNO2+'('+ZL(ZDIS)+')(?:病史|的病史)?',m => zno(zlist(m[1],ZDIS)),1],['(?:沒有|無)(?:慢性病|過去病史|特殊病史|其他病史|其他疾病)',() => 'no significant past medical history',1],
 ['(?:沒有|無|否認)(?:已知)?(?:的)?(?:藥物|食物)?過敏(?:史)?',m => /食物/.test(m[0])?'no known food allergy':'NKDA',1],['對?(盤尼西林|NSAID|阿斯匹靈|止痛藥)(?:會)?過敏',m => 'allergy to '+{盤尼西林:'penicillin',NSAID:'NSAID',阿斯匹靈:'aspirin',止痛藥:'pain medication'}[m[1]]],
 ['(?:有在|有|目前|正在|長期|平常)*(?:吃|服用|使用)('+ZL(ZMED)+')',m => {const a = zlist(m[1],ZMED);return a.includes(undefined)?null:(/長期/.test(m[0])?'long-term use of ':'taking ')+zj(a)}],['(?:沒有|沒|無)(?:在)?(?:吃|服用|使用)('+ZL(ZMED)+')',m => zno(zlist(m[1],ZMED)),1],
 ['(?:之前|以前|曾經?|有|已經|在外院)*(?:做過|打過|看過|吃過|開過|照過|接受過|做了|打了)('+zalt(ZTX)+')\\s*(?:('+ZNUM+')\\s*次)?',m => {const n = m[2]&&znum(m[2]);return n===null?null:'previous '+ZTX[m[1]]+(n?' x '+n:'')}],['(?:沒有|沒|未)(?:做過|打過|看過|開過|照過|接受過)('+zalt(ZTX)+')',m => 'no previous '+ZTX[m[1]],1],
 ['(?:有|稍微|比較|已經|症狀)*(?:改善|好轉|進步|好一點了?|好多了|比較好了?)(?:很多|一些|一點)?',m => /很多|好多/.test(m[0])?'much improved':/一些|一點|稍微/.test(m[0])?'slightly improved':'improved'],['(?:都|症狀)*(?:沒有|沒)(?:什麼|明顯)?(?:改善|好轉|進步)',() => 'no improvement',1],['(?:跟上次|和上次|症狀)?(?:差不多|沒有變化|沒變化)',() => 'no change'],
 ['(?:症狀)?(?:越來越|愈來愈)(?:痛|嚴重|厲害|糟)',() => 'progressive worsening'],['(?:慢慢|漸漸|逐漸)(?:開始|出現|發生|痛起來)(?:的)?',() => 'insidious onset'],['突然(?:開始|發生|發作|痛起來)(?:的)?',() => 'acute onset'],['時好時壞|反反覆覆',() => 'on and off'],
 ['(右|左)?(?:手)?(?:抬|舉)不(?:起來|高|上去)',m => 'limited '+(m[1]?ZSIDE[m[1]]+' ':'')+'arm elevation'],['蹲不下去?',() => 'difficulty squatting'],['(膝蓋|手肘)?(?:伸|打)不直',m => 'unable to fully extend'+(m[1]?' the '+ZPART[m[1]]:'')],['(?:踩|走路)?不能踩地|無法踩地|不能負重|無法負重',() => 'unable to bear weight'],['(?:走路)(?:會)?(?:不穩|晃)',() => 'unsteady gait'],
 ['慣用(右|左)手|(右|左)手慣用|(右|左)撇子',m => ZSIDE[m[1]||m[2]||m[3]]+' hand dominant'],
].map(([s,f,n]) => ({r:new RegExp('^(?:'+s+')','i'),f,n}));
const ZBUT = /^(但是|但|不過|可是|只是|而且|並且|然後|另外|也有|目前|現在|還有)/;
// 整小句拆成幾個認得的單位；否認後面緊接「會、有、就、痛…」時範圍不清楚，不轉
function zclause(c) {
 const memo = new Map(),go = (i,neg) => {if (i>=c.length) return [];const k = i+'|'+neg;if (memo.has(k)) return memo.get(k);memo.set(k,null);let best = null,s = c.slice(i);const sp = /^\s+/.exec(s);if (sp) return go(i+sp[0].length,neg);
  const b = ZBUT.exec(s);if (b&&i+b[0].length<c.length) {const q = go(i+b[0].length,false);if (q) best = q}
  if (neg&&!/^(也|還)?(都)?(沒有|無|不會)/.test(s)&&/^(會|有|就|也|還|卻|都|痛|麻|痠|酸|腫|無力|沒力)/.test(s)) {memo.set(k,best);return best}
  for (const R of ZR) {const m = R.r.exec(s);if (!m||!m[0]) continue;const e = R.f(m);if (!e) continue;const q = go(i+m[0].length,!!R.n);if (q&&(!best||q.length+1<best.length)) best = [e,...q]}
  memo.set(k,best);return best};
 const q = go(0,false);return q&&q.length>1&&q.some(x => /^for /.test(x))?null:q}
const ZLAB = {嚴重度:1,目前幾分:1,病程:1,加重因素:1,緩解因素:1,藥物過敏:1,過去病史:1,夜間痛:1,放射:1,怎麼發生:1};
function zlabel(k,v) {
 const yes = /^(有|會|是|\+|\(\+\))$/.test(v),no = /^(無|沒有|沒|不會|否|否認|-|\(-\))$/.test(v);
 if (k==='夜間痛'||k==='放射') return yes?{夜間痛:'night pain',放射:'radiating pain'}[k]:no?{夜間痛:'no night pain',放射:'no radiation'}[k]:null;
 if (k==='藥物過敏') return no?'NKDA':null;if (k==='過去病史') return no?'no significant past medical history':(zclause(v)||[]).join(', ')||null;
 if (k==='加重因素'||k==='緩解因素') {const o = k==='加重因素'?ZTRIG:ZREL,a = v.split(/[、,和跟]/).map(x => o[x.trim()]);return a.includes(undefined)?null:(k==='加重因素'?'worse with ':'better with ')+zj(a)}
 if (/^\d+(\s*-\s*\d+)?$/.test(v)&&/幾分|嚴重度/.test(k)) return zclause('VAS '+v)[0];const q = zclause(v);return q&&q.join(', ')}
// 左右、數字、症狀有無都要和原文一致
const zside = s0 => {const s = s0.replace(/左右/g,'');return [(s.match(/右|\bright\b|\bR\b/gi)||[]).length>0,(s.match(/左|\bleft\b|\bL\b/gi)||[]).length>0].join()};
const zsame = (z,e) => {const a = sense(z).h,b = sense(e).h;for (const k in b) if (b[k]&&a[k]&&b[k]!==a[k]) return false;return zside(z)===zside(e)};
const ZNO = /^(no|unable to)\b|\b(denies|without)\b|\(-\)/i;
let zlast = null;
function zhEn(raw) {
 if (zlast&&zlast.raw===raw) return zlast;const cjk = /[\u3400-\u9fff]/,left = [],lines = [],B = {...ZITEM,...ZSYM,...ZDIS},LI = new RegExp('^('+ZL(B)+')$');let n = 0;
 if (!cjk.test(raw)) return {raw,en:raw,left,n};
 for (const line of FW(raw).split(/[\n。]+/)) {
  const L = /^\s*([\u3400-\u9fff、A-Z0-9 ]{1,12}?)\s*:\s*(.*)$/.exec(line);
  if (L&&cjk.test(L[1])&&!/^(主訴|現況|病史|過去病史)$/.test(L[1])) {const v = L[2].trim();if (!v) continue;let e = ZLAB[L[1]]?zlabel(L[1],v):null;const w = B[L[1]]||ZITEM[L[1]];
   if (!e&&w) e = /^(有|會|是|\+|\(\+\))$/.test(v)?w:/^(無|沒有|沒|不會|否|否認|-|\(-\))$/.test(v)?'no '+w:null;
   if (e&&zsame(line,e)) {lines.push(e);n++} else left.push(line.trim());continue}
  const o = [];let ch = null;                                  // ch：否認或「沒有」起頭、還可能往下列舉的一串
  const push = (e,s) => {if (o.length) o.push(s===';'?'; ':ZNO.test(o[o.length-1].split(', ').pop())&&!ZNO.test(e)&&s!=='en'?'. ':', ');o.push(e)};
  const back = c => {const had = ch.raw.length;o.length = ch.at;n -= ch.n;left.push(ch.raw.concat(c).join('，'));ch = had&&ch.strong?{at:o.length,n:0,raw:[],strong:0,off:1}:null};
  let sep = '',pe = false;
  for (const m of line.matchAll(/([^,;]*)([,;]|$)/g)) {const c = m[1].trim(),sp = sep;sep = m[2];if (!c) continue;
   if (!cjk.test(c)) {if (ch&&!ch.off&&!/\b(no|denies|without)\b|\([+-]\)|\d/i.test(c)) {back(c);continue}push(c,sp===';'?';':pe?'en':'');pe = true;ch = null;continue}
   pe = false;
   const it = LI.exec(c);
   if (ch&&!ch.off&&it) {const e = ch.strong&&zno(zlist(it[1],B));if (e) {push(e);ch.raw.push(c);ch.n++;n++}else back(c);continue}
   const q = zclause(c),pos = q&&q.filter(x => !ZNO.test(x)),e = q&&pos.concat(q.filter(x => ZNO.test(x))).join(', ');
   if (q&&zsame(c,e)) {const at = o.length;push(e,sp);n++;ch = ZNO.test(q[q.length-1])&&!pos.length&&/^(目前|也|都|並)*(否認|沒有|沒|無)/.test(c)?{at,n:1,raw:[c],strong:/^否認/.test(c)}:null;continue}
   if (ch&&ch.strong&&!/有|會/.test(c)) {back(c);continue}
   ch = null;left.push(c)}
  if (o.length) lines.push(o.join(''))}
 let en = lines.join('. ');for (let i = 0;i<6;i++) en = en.replace(/\b(worse|better) with ([^,.;]+), \1 with /g,'$1 with $2 and ');
 // 整段再核對一次，對不起來就全部保留原文
 if (n&&!zsame(raw,en+'\n'+left.join('。'))) return zlast = {raw,en:'',left:[raw.trim()],n:0,amb:1};
 return zlast = {raw,en,left,n}}
// S 用這個：中文先轉英文再排段落；t = 沒轉的原文，接在後面
function paraZ(t) {const z = zhEn(t);if (!z.n) return paraS(t);const P = paraS(z.en),k = z.left.join('。').replace(/[。；;，,\s]+$/,'');return k?{...P,t:k+'。'}:P}
