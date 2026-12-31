// S 文字判讀：純關鍵字規則，不連網。改完 node build.js，會自動跑 test/s.test.js
// 1) sNorm 把口語、縮寫換成統一寫法  2) sSplit 把「有」和「否認」分開  3) 概念表 CON 抓症狀
// 4) ASK 追問、DXR 可能診斷、FLAG 警示 都只看判讀結果
const FW = s => s.replace(/[\uff01-\uff5e]/g,c => String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/\u3000/g,' ').replace(/[–—−]/g,'-').replace(/[’‘]/g,"'");
// 口語 → 統一寫法。避免「無力、不穩、無名指」裡的「無、不」被當成否認
const IDIOM = [
 [/不明原因(的)?(?=體重|變瘦|發燒)/g,''],[/(沒有?|無)(什麼|任何|特別|明顯)*(原因|誘因)|不明原因|不知道?(為什麼|怎麼)[^,，。;；\n]{0,3}|沒做什麼/g,'漸進'],
 [/不小心|不只|不但|不止|無時無刻|有沒有|沒關係|不好意思/g,''],[/不時|不斷|不停|停不下來/g,'一直'],[/不自主/g,'自動'],[/無名指/g,'環指'],
 [/家裡?人(說|覺得|發現)|(媽媽|爸爸|家屬|老師|太太|先生)(說|覺得|發現|表示|擔心)/g,''],
 [/越來越(沒力|無力|沒有力)/g,'漸進性weak'],[/(完全|都|幾乎|有點|比較|很|好)?(無力感?|沒力氣?|沒有力氣?|使不(上|出)力|出不了力|沒什麼力氣?|軟弱)/g,' weak '],
 [/(兩|雙)?(腳|腿|膝蓋?)(會|突然|常|容易)*(軟掉?|無法支撐)|軟腳|腿軟/g,'軟腳'],
 [/不(太|是很|大)?穩定?/g,'晃'],[/(站|走)(路)?(不|沒辦法)(太|很)?(直|正)/g,'走路歪'],
 [/不(會|太|覺得|感覺)?(很|太)?緊(繃)?(?!張|急|握)/g,'不會僵硬'],[/(越來越|愈來愈|越變越)(緊繃|緊|卡)(?!張|急|握|住)/g,'越來越僵硬'],[/(很|好|有點|有些|覺得|感覺|變|蠻|滿|非常|超)緊(繃)?(?!張|急|握)/g,'$1僵硬'],[/緊繃|緊緊/g,'僵硬'],
 [/不能(太)?久走/g,'走一下就要休息'],[/不能(太)?久站/g,'久站痛'],[/走(路)?沒(幾步|多久|多遠|幾分鐘)/g,'走幾步'],[/站不(太)?起來/g,'起身困難'],[/(走|站)不(太)?(遠|久)/g,'$1一下就要休息'],[/(說話|講話|口齒|咬字|發音)?[^,，。\n]{0,3}(不(太)?清(楚|晰)?|聽不懂)/g,'說話含糊'],
 [/不(太)?舒服|不適/g,'悶痛'],[/不動(也|都|還是|就)(會)?/g,'靜止時'],
 [/(手)?(抬|舉)不(太)?(起來?|高|上去|動)|(沒辦法|無法|不能|不太能|不敢|很難)(把)?(手)?(往上)?(抬|舉)(高|手|起來?)*/g,'抬手受限'],
 [/(扣)不(太)?(起來?|好|到|住)|(沒辦法|無法|不能|很難)扣/g,'扣子受限'],
 [/(睡)不(太)?(好|著|飽|安穩)|(沒辦法|無法|不能|很難)(入)?睡/g,'睡眠受限'],
 [/(沒辦法|無法|不能|不太能|不敢|很難|不太敢)(再)?(側睡|翻身|彎腰|伸直|出力|用力|負重|踩地?|走路?|站|坐|蹲|跪|握|彎|轉|跑|跳)/g,'$3受限'],
 [/(蹲|跪|走|站|坐|彎|伸|握|轉|踩|踮|墊)不(太)?(下去|下|起來|直|緊|住|了|動|到|好)/g,'$1受限'],
 [/(還|都|仍)?不(太|大)?會(自己)?(走路?|站|坐|爬|翻身)(?!.{0,2}(痛|麻|晃))/g,'動作落後$4'],[/(還|都|仍)?不(太|大)?(會|愛|肯)(說話?|講話?|叫人|叫(爸|媽)[^,，。]?)/g,'說話慢'],
 [/(沒有?|無)(什麼|明顯|太大)?(改善|效果?|好轉|用|幫助|進步)/g,'效果差'],[/沒(有)?(感覺|知覺)/g,'麻木'],
 [/(大小便|小便|尿|大便)(都)?(解不(太)?出來?|排不出來?|不出來|困難|憋不住|控制不(住|了)|失控)|(尿|解|排)不(太)?(出來?|乾淨)|憋不住(尿)?|控制不住(大小便|尿)|漏尿|尿失禁|大便失禁/g,'大小便異常'],
 [/記不(住|得|起來)|認不(得|出)/g,'記憶差'],[/叫(他|她|名字)?(都|常)?(不|沒)(太)?(會)?(理|回應?|應)[^,，。]{0,2}/g,'社交差'],[/(不|沒有?)(太)?(看人|跟人(互動|玩)|理人|眼神接觸|眼神)/g,'社交差'],
 [/待不住|靜不下來/g,'過動'],[/不(太)?專心|(沒辦法|無法|不能)專心/g,'分心'],
 [/沒辦法|無法|不能|不太能|很難/g,'難以'],[/\bnon-?radiat\w*/gi,'no radiation'],[/\b(a|non-?)traumatic\b/gi,'no trauma'],[/\bafebrile\b/gi,'no fever'],[/\bw\/o\b/gi,'without'],[/\bnot only\b/gi,''],
 [/\b(no|not|without|poor|little|minimal)\s+(significant\s+|much\s+|obvious\s+)?(improve\w*|better|relief|response|effect)/gi,'poor response'],
 [/\b(can ?not|can't|unable to|not able to|could ?n[o']t|difficulty( in| with)?|hard to)\b/gi,'limited '],
];
const sNorm = raw => {let t = labLine(FW(raw));for (const [a,b] of EN0) t = t.replace(a,b);for (const [a,b] of IDIOM) t = t.replace(a,b);
 return enMarks(t).replace(/(^|[,;。\n]|\.[ \t])[ \t]*\(([+-])\)[ \t]*([^,;。.\n(]+)/gm,'$1$3 ($2)')      // (-) fever → fever (-)
  .replace(/\(\s*([+-])\s*(ve)?\s*\)/g,' ($1), ')};
const NEGW = '否認|denie[sd]|deny(?:ing)?|並無|沒有|沒|無|未曾|未|從不|不會|不是|不|\\bno\\b|\\bnot\\b|\\bnil\\b|\\bwithout\\b|\\bnever\\b|\\bneg(?:ative)? for\\b|\\bnor\\b|\\bfree of\\b|n\'t\\b';
const NEG = new RegExp('('+NEGW+')','i'), STRONG = /否認|denie[sd]|deny|negative for|neg for|free of/i;
const TURN = /但是?|不過|可是|只是|只有|只會|反而|而是|卻|就(?!是)|突然|忽然|\bbut\b|\bhowever\b|\bexcept\b|\bonly\b|有(?!點沒)|會/i;
// without 後面的 with／for 是另一件事：without trauma for 3 months with night pain
const TURNW = new RegExp(TURN.source+'|\\bwith\\b|\\bfor\\b|\\bsince\\b','i');
const GONE = /\b(resolved|subsided|disappeared|(is|are|was) gone)\b\s*(\w+\s*){0,3}$|(消失|不見)了?$/i;
const SYM = /痛|痠|酸|麻|weak|僵|腫|卡|晃|pain|sore|ache|numb|stiff|swell|swollen|tight/i;
const NORMAL = /正常|沒問題|無異狀|\bnormal\b|\bintact\b|\bWNL\b|\bunremarkable\b|\bok(ay)?\b|\bfine\b(?! motor)/i, ABN = /不正常|不太正常|異常|\babnormal/i;
const NOPROB = /(沒有?|無|\bno\b|\bwithout\b)\s*(什麼|任何|明顯|特別|太大|\s)*(異常|問題|困難|改變|障礙|issues?|problems?|difficult\w*|abnormal\w*|changes?)/i;
// 回傳 {pos, neg}：同一句內用逗號接起來，句子之間用換行
function sSplit(raw) {
 const P = [],N = [];
 for (const sent of sNorm(raw).split(/[。;\n!?]+|\.(?!\d)/)) {
  let carry = '';const p = [],n = [];
  for (const m of sent.matchAll(/([^,、]+)([,、]|$)/g)) {
   const s = m[1].trim(),sep = m[2];if (!s) continue;let ok = '';
   const mark = /\(([+-])\)\s*$/.exec(s);
   if (mark) {(mark[1]==='+'?p:n).push(s.slice(0,mark.index).trim());carry = '';continue}
   if (NOPROB.test(s)||(NORMAL.test(s)&&!ABN.test(s))) {n.push(s);carry = '';continue}
   const colon = /^(.{1,24}?|.{1,45}?(?=\s*:))\s*:?\s*(無|沒有|否認|不會|沒|否|\bno\b|\bnone\b|\bnil\b|\bdenied\b|\bneg(ative)?\b|\(-\))\s*$/i.exec(s);
   if (colon&&!NEG.test(colon[1])) {n.push(colon[1]);carry = '';continue}
   if (GONE.test(s)&&!NEG.test(s)) {n.push(s);carry = '';continue}
   // 否認後面用頓號、or、逗號列舉的項目繼續算否認
   if (carry&&!NEG.test(s)&&!/(^|[^沒])有|會|\bbut\b|但/i.test(s)&&!ENPOS.test(s)&&(carry==='strong'||carry==='list'||/^\s*(and |or |nor |或|和|及)/i.test(s)||(NOUNEN.test(s)&&!(/^\s*(dm|htn)\s*$/i.test(s)&&!/\b(dm|htn|ckd)\b/i.test(n[n.length-1]||''))))) {n.push(s);if (sep!=='、'&&carry==='list') carry = 'soft';continue}
   let rest = s,g = 0;carry = '';
   while (rest&&g++<6) {
    const a = NEG.exec(rest);if (!a) {p.push(rest);break}
    const pre = rest.slice(0,a.index),after = rest.slice(a.index+a[0].length),t = (/without/i.test(a[0])?TURNW:TURN).exec(after.replace(/沒有|不會|沒會/g,'〇〇')),scope = t?after.slice(0,t.index):after;
    // 「晚上不會痛醒」整段算否認；「右肩痛沒有外傷」只否認外傷
    if (!scope.trim()&&pre.trim()&&pre.length<16) n.push(pre);
    else if (pre.trim()) {if (SYM.test(scope)&&!SYM.test(pre)&&!/跌|摔|撞|扭|fall|fell|injur/i.test(pre)&&pre.length<16) n.push(pre+scope);else {p.push(pre);n.push(scope)}} else n.push(scope);
    if (!t) {carry = STRONG.test(a[0])?'strong':sep==='、'?'list':'soft';break}
    rest = after.slice(t.index).replace(/^(但是?|不過|可是|只是|而是|卻|but|however)/i,'')}
  }
  if (p.length) P.push(p.join(','));if (n.length) N.push(n.join(','))}
 return {pos:P.join('\n'),neg:N.join('\n')};
}
const FAM = /家族|(爸|媽|父|母|哥|弟|姊|姐|妹|阿公|阿嬤)[^,\n]{0,6}(有|得|也|中風|癌|糖尿)|\bfamily history|\b(grand)?(mother|father)\b|\bsiblings?\b|\b(brother|sister)s?\b/i;
// 概念：鍵:[顯示名稱, 規則, 1=不列在「讀到」]
const CON = {
 pain:['痛',/痛|痠|酸|\bLBP\b|\bpain|\bsore|\bach(e|es|ing)\b|tender/i,1],numb:['麻',/麻(?!煩|將|藥|醉)|刺刺|蟻走|numb|tingl|paresthes/i],weak:['無力',/weak|掉東西|東西[^,]{0,2}掉|dropping (things|objects)/i],
 stiff:['僵硬',/僵|卡卡|(肩|頸|脖|關節|膝|腰|背|手指|踝|筋|肌肉)[^,\n塊顆包粒]{0,6}(越來越|愈來愈)硬|stiff|\btight/i],swell:['腫',/腫(?!瘤|塊)|積水|積液|抽(過)?水|swell|swollen|effusion/i],
 night:['夜間痛',/(夜|晚上|半夜|凌晨|睡)[^,\n]{0,7}(痛|痠|醒(?!來))|痛(到|得)?[^,\n]{0,3}(醒|睡)|night[^,\n]{0,8}pain|pain[^,\n]{0,12}(at|during the) night|nocturnal pain|(awak|woken|wak(e|es|ing|en\w*)\s+((him|her|me|pt|the patient)\s+)?(up\s+)?(at|in the|during|from|by|due|because|with pain|several|every|\d))(?![^,\n]{0,22}(numb|tingl))/i],
 rest:['休息也痛',/(休息|靜止|躺著)(時|也|還|都|仍|會|就)*[^,\n]{0,2}痛|rest pain|pain[^,\n]{0,6}at rest/i],
 trauma:['外傷／跌倒',/外傷|跌|摔|撞|車禍|滑倒|受傷|trauma|\bfalls?\b|\bfell\b|injur|accident|\bMVA\b/i],sprain:['扭到／拉傷',/扭(?!曲|毛巾|開|瓶|乾)|搬[^,\n]{1,6}(後|時)[^,\n]{0,8}(突然|卡|閃|痛)|拉傷|閃到|翻船|踩空|踩到別人|搬(重|東西|家|貨)|sprain|strain(?!ing)|lift(ed|ing) (a )?heavy/i],
 insid:['慢慢發生',/漸進(?!性weak)|慢慢|漸漸|逐漸|insidious|gradual/i,1],sudden:['突然發生',/突然|忽然|一早起來就|sudden|acute onset/i],overuse:['過度使用',/過度使用|一直重複|重複(性)?(動作|使用|工作)|跑量|overuse|repetitive/i],severe:['劇痛',/劇痛|痛死|受不了|(9|10|九|十)\s*(分(?!鐘)|\/\s*10)|severe pain|excruciat/i],
 overhead:['抬手痛／受限',/抬手|舉手|抬高|舉高|抬(起來)?(會|就|時)|手(一)?(抬|舉)|過頭|梳頭|曬衣|投籃|殺球|扣球|overhead|elevat|(rais|lift|abduct)\w* (the |his |her )?(arm|shoulder)|shoulder (abduction|flexion)/i],
 limit:['抬手受限',/抬手受限|只能(抬|舉)到|limited[^,\n]{0,20}(rom|abduct|elevat|rais|lift)/i,1],behind:['手背後困難',/背後|內衣|反手|擦屁股|後口袋|behind[^,\n]{0,10}back|back pocket/i],
 sidelie:['側睡會痛',/側睡|睡(左|右|患|痛|那)(邊|側)|壓到[^,\n]{0,5}(痛|醒)|side-?lying|lying on/i],grip:['抓握痛',/抓|握|毛巾|提(重|東西|水|菜)|拿(東西|杯|鍋|重)|轉(門把|鑰匙)|開瓶|\bgrip|towel|doorknob|\bjars?\b/i],
 rad:['放射',/放射|傳到|傳下|延伸|竄|電(到|下去)|(痛|麻|痠)(到|下)(手|腳|小腿|大腿|屁股|臀|膝|前臂|背|去)|往(下(?!彎|壓|蹲)|手|腳|腿|臂|前臂)[^,\n]{0,3}(痛|麻|傳|竄|電|跑)|radiat|shoot(s|ing)|referred/i],
 leg:['腿部症狀',/(小腿|大腿|腿|腳(?!踝|跟|底|趾|背))[^,\n]{0,7}(麻|痛|痠|weak|抽)|(麻|痛|痠|傳|竄|射|延伸|電)[^,\n]{0,5}(腿|腳(?!踝|跟|底))|\b(leg|thigh|calf)\b[^,\n]{0,10}(pain|numb|weak)|(pain|numbness|weakness|radiat\w*)[^,\n]{0,25}\b(legs?|calf|foot|thigh|RLE|LLE|BLE)\b|sciati|坐骨神經/i],
 below:['過膝',/小腿|腳背|腳底|腳趾|到腳(?!踝)|過膝|below[^,\n]{0,5}knee|\bcalf\b|\bfoot\b|\btoes?\b/i,1],
 arm:['手臂症狀',/(手|手臂|前臂|上臂|手指|指頭)[^,\n]{0,6}(麻|weak|電|竄|刺)|(麻|傳|竄|射|延伸|電)[^,\n]{0,5}(手|臂|指)|\b(arm|hand|finger)s?\b[^,\n]{0,10}(pain|numb|weak|tingl)|(numbness|weakness|tingling|radiat\w*)[^,\n]{0,25}\b(arms?|hands?|fingers?|forearm|RUE|LUE|BUE)\b/i],
 clum:['手變笨',/精細|扣(子|鈕|釦)|筷|寫字[^,\n]{0,3}(醜|變|受限)|手[^,\n]{0,3}笨|clums|dexterity|\bbuttons?\b/i],gait:['走路不穩',/走路?[^,\n]{0,4}(晃|怪|歪|飄)|踩棉花|步態(異常|晃)|常跌|unstead|unstable gait|imbalance|abnormal gait|stagger/i],
 bb:['大小便異常',/大小便(異常|受限|失)|失禁|尿滯留|大小便[^,\n]{0,3}(怪|變)|incontinen|urin\w* retention|(bowel|bladder)[^,\n]{0,14}(dysfunction|problem|change|loss|incont)|dysfunction/i],saddle:['會陰麻',/(會陰|胯下|肛門|鞍)[^,\n]{0,4}(麻|木)|saddle/i],
 claud:['走一段要休息',/(走|站)(路)?[^,\n]{0,10}(要休息|要坐|得坐|要蹲|就要停)|跛行|(坐下|蹲下|彎腰)(來|休息)?[^,\n]{0,3}(好|緩|舒服|減輕)|claudicat|reliev\w* (by|with) (sitting|bending|flexion)|better (with|when) sitting/i],
 sit:['久坐痛',/久坐|坐久|坐[^,\n]{1,6}久|坐(超過|太)|prolonged sitting|sitting/i,1],stand:['久站痛',/久站|站久|prolonged standing|standing/i,1],stairs:['樓梯痛',/樓|stairs?\b/i],squat:['蹲跪痛',/蹲(?!下[^,]{0,3}(好|緩))|跪|squat|kneel/i],
 flex:['彎腰痛',/彎腰(?![^,\n]{0,3}(好|舒服|緩))|前彎|洗臉|bend(ing)? (forward|over)|flexion pain/i],ext:['後仰痛',/後仰|往後(仰|彎)|仰頭|抬頭|\b(neck|back|lumbar|trunk|spin(e|al)|cervical|hyper|with|on|by|and|flexion|\/)[ \/-]*extension|\barching|look(ing)? up/i],
 cough:['咳嗽用力會痛',/咳|噴嚏|cough|sneez|valsalva/i],turn:['翻身會痛',/翻身|turning (in|over)|rolling over/i],mstiff:['晨僵',/晨僵|(早上|起床|早晨)[^,\n]{0,8}(僵|卡|緊|硬)|morning stiff|stiff\w*[^,\n]{0,15}morning/i],move:['活動後改善',/(運動|活動)(後|完)?[^,\n]{0,5}(好|緩|改善|舒服)|動(一動|了|起來)[^,\n]{0,4}(好|緩|舒服)|better with (activity|movement|exercise)/i],
 first:['第一步痛',/第一步|(早上|起床|早晨)[^,\n]{0,5}踩|(剛)?下床[^,\n]{0,5}痛|剛起來[^,\n]{0,4}(走|踩)|first step/i],lock:['卡住',/卡住|鎖住|卡到|伸受限|卡死|lock(ing|ed|s)?\b|catching/i],give:['軟腳／不穩',/軟腳|軟掉|(膝|踝|肩|關節)[^,\n]{0,5}晃|(^|[,\n]|覺得|感覺|有點|會)晃|giv(ing|es|e) way|buckl|instab|unstable/i],
 pop:['啪一聲',/啪|像?被(人)?(踢|打)(到)?(一下|一腳)|(斷|裂)掉的(聲音|感覺)|\bpop(ped)?\b/i],click:['彈響',/喀|彈響|響聲|有聲音|click|snapp/i,1],
 trig:['扳機現象',/(手指|拇指|指頭|食指|中指|環指|小指|指)[^,\n]{0,6}(卡|彈|扳)|[扳板]機|(會|就)彈一下|trigger(ing|ed|s)?\b(?!\s*(points?|by|factors?))/i],nnumb:['夜間麻醒',/(夜|晚上|半夜|睡)[^,\n]{0,7}(麻|甩)|麻[^,\n]{0,2}醒|nocturnal (numb|paresth)|numb[^,\n]{0,12}night/i],shake:['甩手會好',/甩|flick|shak(e|ing)/i],
 d45:['4、5 指',/小指|環指|(4|四)[、,和 ]?(5|五)\s*指|ring finger|little finger|pinky|(4th|5th)(?![^,\n]{0,14}\btoes?)/i],d13:['1-3 指',/(大)?拇指[^,\n]{0,4}(到|、|和|跟|食)|食指|中指|前三指|(1|一)\s*[-到至]\s*(3|三)\s*指|first three|index finger|middle finger|1st to 3rd/i],
 thumb:['拇指側',/拇指|橈側|虎口|\bthumb|radial (side|wrist|styloid)/i],baby:['抱小孩',/抱(小孩|嬰|孩子|寶寶|小朋友)|坐月子|產後|剛生(完)?|postpartum|newborn|(lift|carry|hold)\w* (a |the |her |his )?(child|baby)/i],
 ulnar:['尺側',/小指側|尺側|ulnar (side|wrist)|fovea/i],twist:['扭轉痛',/毛巾|門把|轉(手)?腕|轉瓶蓋|開瓶|twist/i,1],lump:['腫塊',/腫塊|一顆|一粒|一包(?!菸|煙|藥)|凸(起|出)|突起|囊腫|\blumps?\b|\bmass\b|ganglion/i],
 throwx:['投擲痛',/投(球|擲|籃)|丟球|扣殺|發球|throw|pitch|serv(e|ing)/i],disl:['脫臼',/脫臼|脫位|掉出來|dislocat|subluxat/i],racq:['球拍運動',/網球|羽球|桌球|高爾夫|球拍|tennis|badminton|golf/i],run:['跑步',/跑步?|慢跑|馬拉松|\brun(ning|s|ner)?\b|jog/i],jump:['跳躍',/跳|籃球|排球|jump|basketball|volleyball/i],
 ant:['前側',/前側|前面|正前|膝蓋骨|髕|\banterior\b|\bfront\b|peripatellar/i,1],post:['後側',/後側|後面|膕|\bposterior\b|back of/i,1],med:['內側',/內側|內踝|\bmedial\b|\binner\b/i,1],lat:['外側',/外側|側面|外踝|\blateral\b|\bouter\b/i,1],
 groin:['鼠蹊',/鼠蹊|腹股溝|鼠膝|胯下|跨下|髖前|groin/i],butt:['臀部',/屁股|臀|buttock/i],heel:['足底／跟底',/腳底|足底|腳跟(?!後)|足跟(?!後)|跟底|plantar|\bheel\b|sole/i,1],aheel:['足跟後',/(腳|足)跟後|後(腳|足)?跟|阿基里斯|posterior heel|achilles/i],fore:['前足',/前足|前腳掌|腳掌前|[二三四]趾|蹠|forefoot|metatars/i,1],
 mtp:['大腳趾關節',/大(腳|拇)趾|大腳(拇)?指|first MTP|1st MTP|big toe|great toe/i],red:['紅熱',/紅|發燙|熱熱|\bred(ness)?\b|\bwarm(th)?\b(?! (compress|pack|bath|shower|water))|erythema/i],shoes:['穿鞋襪困難',/穿(鞋|襪|褲)|翹腳|盤腿|(putting on|wear)\w* (shoes|socks)|shoes \/ socks/i],flat:['扁平足',/扁平|足弓(塌|垮)|flat ?f(oo|ee)t|pes planus/i],recur:['反覆發生',/反覆|常(常)?扭|又扭|以前(就)?扭|recurrent|repeated/i],
 nobear:['無法負重',/(踩|走|負重|站)(路|地)?受限|limited\s+(walk|bear|stand)\w*|non-?weight/i],inversion:['內翻',/內翻|翻船|inversion|rolled/i,1],
 head:['頭痛',/頭痛|headache|migraine/i],neckp:['頸部症狀',/頸|脖|落枕|\bneck\b|cervical/i,1],wry:['落枕',/落枕|stiff neck|(脖|頸)[^,\n]{0,5}(轉受限|轉不)/i],desk:['久坐電腦',/電腦|低頭|滑手機|打字|computer|desk/i],cold:['手冰冷',/冰冷|手冷|變(白|紫)|cold hand|pallor|cyan/i],trigpt:['激痛點',/激痛點|硬塊|一條(筋)?很緊|trigger point|taut band/i],
 fever:['發燒',/發燒|發冷|畏寒|fever|chills/i],wl:['體重下降',/體重[^,\n]{0,5}(降|減|掉|輕|少)|變瘦|瘦了|weight loss|bw loss|lost weight/i],ca:['癌症史',/癌|惡性|化療|放療|cancer|malignan|carcinoma|metasta/i],ster:['長期類固醇',/(長期|一直|每天)[^,\n]{0,5}類固醇|類固醇[^,\n]{0,3}(好幾|多|\d)\s*年|美國仙丹|chronic steroid|long-?term (steroid|prednis)/i],ivdu:['靜脈毒癮',/毒癮|吸毒|IV drug|IVDU/i],steru:['用過類固醇',/(吃|用|打|服用)(過|了)?[^,\n]{0,4}類固醇|steroid (use|history)/i,1],alc:['喝酒',/喝酒|酗酒|飲酒|alcohol|drink(er|ing)/i],
 dm:['糖尿病',/糖尿|血糖高|\bDM\b|\bT2DM\b|diabet/i],op:['骨鬆',/骨鬆|骨質疏鬆|osteopor/i],goutx:['痛風史',/痛風|(高尿酸|尿酸[^,\n]{0,3}(高|\d))|\bgout/i],ac:['抗凝血／抗血小板',/抗凝|抗血小板|阿斯匹靈|aspirin|warfarin|coumadin|clopidogrel|plavix|eliquis|xarelto|apixaban|rivaroxaban|dabigatran|edoxaban|\bDOAC|\bNOAC|anticoag|antiplatelet/i],
 calf:['小腿腫痛',/小腿[^,\n]{0,5}腫|calf (swell|tender|pain)|swollen calf/i,1],chest:['胸痛或喘',/胸(口)?(痛|悶)|喘|chest (pain|tight)|dyspn|short(ness)? of breath/i],face:['嘴歪',/嘴[^,\n]{0,4}(歪|斜)|臉歪|口眼歪斜|顏面神經|facial (palsy|droop|weakness)/i],speech:['說話困難',/含糊|口齒|大舌頭|失語|說話(困難|受限|慢)|slurred|aphasi|dysarthr/i],stroke:['中風',/中風|腦梗|腦出血|偏癱|半身不遂|stroke|\bCVA\b|hemipleg|hemipar/i],sci:['脊髓損傷',/脊髓損傷|截癱|\bSCI\b|spinal cord injury/i],
 chron:['病程以年計',/([\d一二兩三四五六七八九十幾]|多|好幾)\s*年(?!紀|輕|級)|很久|多年|\d+\s*(years?|yrs?)\b(?![ -]?old)/i,1],snuff:['鼻煙窩壓痛',/鼻煙窩|snuff ?box/i],
 pace:['電子裝置',/節律器|(心律|心臟)調節器|去顫器|電子耳|pacemaker|\bICD\b|\bDBS\b/i],preg:['懷孕',/懷孕|孕婦|pregnan/i],ckd:['慢性腎病',/洗腎|透析|腎(臟)?病|腎衰竭|腎功能(不|差)|\bCKD\b|\bESRD\b|dialysis/i],metal:['體內金屬',/鋼釘|鋼板|骨釘|鐵片|人工關節|\bORIF\b|metal implant|\bT[KH][RA]\b/i],alg:['藥物過敏',/過敏(?!性)|allerg/i],
 heavy:['沉重感',/沉重|重重的|手很重/],
 hemi:['偏癱',/偏癱|半身不遂|(右|左)(側|半邊|手腳)[^,\n]{0,4}weak|hemipl|hemipar/i],
 tremor:['顫抖',/抖|顫|tremor/i],slow:['動作變慢',/動作(變)?(慢|遲)|小碎步|起步困難|bradykin|shuffl|slowness/i],vert:['頭暈目眩',/暈|眩|天旋地轉|vertigo|dizz/i],spin:['姿勢變換時暈',/(翻身|躺下|起床|抬頭|轉頭)[^,\n]{0,6}(暈|眩)|天旋地轉|position\w* (vertigo|dizz)/i],choke:['嗆咳',/嗆|吞受限|吞嚥困難|chok|dysphag/i],
 mdelay:['動作發展慢',/動作[^,\n]{0,3}(落後|遲緩)|delayed (motor|walking)|motor delay/i],sdelay:['語言慢',/說話慢|語言[^,\n]{0,3}(慢|落後|遲緩)|講話慢|delayed speech|speech delay|language delay/i],social:['社交互動差',/社交差|社交[^,\n]{0,4}(差|困難|弱)|poor social|poor eye contact|response to name/i],stereo:['固著或重複行為',/固著|轉圈|排(東西|車|積木)|重複(性)?行為|stereotyp|restricted interest/i],hyper:['過動',/過動|坐受限|衝動|hyperact|impuls/i],inatt:['注意力差',/分心|注意力|inatten|distract/i],artic:['咬字不清',/含糊|咬字|構音|臭奶呆|發音(不|錯)|unclear articulation|misarticul/i],tilt:['歪頭',/歪頭|斜頸|頭(歪|偏)|torticollis|head tilt/i],shape:['頭型不對稱',/頭型|頭(扁|不對稱)|plagioceph|asymmetric head/i],scol:['側彎',/側彎|高低肩|scolio/i],regr:['能力倒退',/倒退|能力[^,\n]{0,3}退|regress/i],
};
// 「大小便正常」這類說法：只在否認區比對
const NORM = {gait:/走路|步態|gait|ambulat/i,bb:/大小便|大便|小便|排尿|bowel|bladder|urinat/i,social:/社交|互動/,numb:/感覺|sensation/i,sdelay:/語言|說話/,mdelay:/動作/,weak:/力氣|肌力|strength|power/i,shoes:/穿襪/};
// 只在兒童分頁列出
// 只在相關分頁列出的項目，避免「2-4 趾麻」在踝足頁顯示成腿部症狀
const ONLYIN = {flex:'back neck hip',stairs:'back hip knee ankle neuro',leg:'back hip neuro',arm:'neck shoulder elbow wrist neuro',claud:'back hip neuro',ext:'neck back',d45:'neck shoulder elbow wrist',d13:'neck shoulder elbow wrist',thumb:'wrist elbow neck',trig:'wrist',grip:'elbow wrist neck shoulder neuro',nobear:'back hip knee ankle neuro',limit:'shoulder',behind:'shoulder',clum:'neck back neuro peds elbow wrist shoulder',mtp:'ankle'};
const PEDSK = new Set(['mdelay','sdelay','social','stereo','hyper','inatt','artic','tilt','shape','scol','regr']);
const ageOf = t => {const m = /(\d{1,3})[\s-]*(?:歲|y\/?o\b|y\.o\.|years?[ -]old|yr\.?[ -]old)/i.exec(FW(t));const n = /^\s*(\d{2})\s*\/?\s*[FM]\b(?!\s*\/)/i.exec(FW(t))||/\b(\d{2})\s*\/?\s*F\b|\b(\d{2})\s*\/\s*M\b|\b[FM]\s*\/\s*(\d{2})\b|\bage[d]?\s*:?\s*(\d{1,2})\b|(?:^|[,;.\n])\s*(\d{2})\s*M\b(?=\s*(?:[,;.\n]|$))/.exec(FW(t));return m?+m[1]:n?+(n[1]||n[2]||n[3]||n[4]||n[5]):null};
function sense(raw) {
 const {pos,neg} = sSplit(raw),h = {},age = ageOf(raw);
 const hit = (k,t) => CON[k][1].test(t)||(CONEN[k]&&CONEN[k].test(t));
 const pf = pos.split('\n').map(l => l.split(',').filter(s => !FAM.test(s)).join(',')).join('\n');
 for (const k in CON) h[k] = hit(k,pf)?'+':hit(k,neg)||(NORM[k]&&NORM[k].test(neg))?'-':'';
 if (h.numb==='+'&&h.night==='+'&&h.shake==='+') h.nnumb = '+';
 if (h.numb==='+'&&/worse[^,\n]{0,12}night|night[^,\n]{0,12}worse/i.test(pf)) h.nnumb = '+';
 if (age!==null) {if (age>=50) h.a50 = '+';if (age>=65) h.a65 = '+';if (age<45&&age>=10) h.young = '+'}
 return {pos:pf,neg,h,age,has:k => h[k]==='+',no:k => h[k]==='-'};
}
// ---------- 追問：[部位('' = 全部骨骼肌肉), 需要的概念(| = 任一), 已回答的寫法, 標題, 問句]
const ASK = [
 ['','weak',/越來越|持續weak|突然weak|踮|垂足|哪個動作|progressive|sudden/i,'無力的範圍','哪個動作沒力？突然還是越來越差？'],
 ['','numb',/指|內側|外側|後面|前面|大腿|小腿|calf|thigh|整(隻|條)|一直麻|間歇|持續|腳背|腳底|dermatome|intermittent|constant|digit|finger/i,'麻的範圍','麻在哪一面、哪幾指？一直麻還是偶爾？'],
 ['','night',/壓到|側睡|翻身|靜止|休息也|lying|rest pain/i,'夜間痛的型態','翻身壓到才痛，還是不動也痛？'],
 ['','trauma',/(當下|馬上|後)[^,\n]{0,6}(走|動|抬)|X ?光|x-?ray|拍片|骨折|fracture|負重|bear/i,'受傷當下','怎麼受傷的？當下還能動或走嗎？照過 X 光嗎？'],
 ['','fever',/\d\d(\.\d)?\s*(度|°|℃)|咳|感染|infect/i,'發燒','幾度、幾天？關節有沒有紅腫？最近有感染或打針嗎？'],
 ['','wl',/公斤|\bkg\b/i,'體重下降','多久瘦幾公斤？有沒有刻意減重？'],
 ['','ca',/期|stage|追蹤|轉移|metasta/i,'癌症史','哪一種、第幾期？現在還在追蹤嗎？'],
 ['','ac',/INR|停藥|腎功能/i,'抗凝血藥','吃哪一種？要打針的話先確認。'],
 ['','dm',/a1c|血糖\s*\d|控制(得)?(好|不)/i,'血糖控制','最近 HbA1c 多少？（打類固醇前先問）'],
 ['neck','arm|numb|rad',/抬手|放頭上|abduction relief/i,'手放頭上','把手放頭上會比較舒服嗎？（會的話支持神經根）'],
 ['neck','clum|gait',/多久前開始|惡化|越來越|progress/i,'脊髓症狀進展','手變笨或走不穩多久了？有沒有越來越差？'],
 ['neck','head',/眼|噁心|單側|後腦|nausea|photo|occip/i,'頭痛的位置','從後頸往上痛嗎？單側？有沒有噁心、怕光？'],
 ['shoulder','stiff|limit|behind',/別人(幫忙)?|被動|passive/i,'被動活動度','別人幫忙抬也抬不高嗎？（是的話偏五十肩）'],
 ['shoulder','weak',/突然|跌|受傷|sudden|trauma|fall|fell/i,'無力發生經過','受傷後突然抬不起來嗎？（要排除旋轉肌全層撕裂）'],
 ['shoulder','sudden|severe',/鈣化|calcif/i,'鈣化病史','以前照過 X 光或超音波說有鈣化嗎？'],
 ['shoulder','disl|give',/第幾次|\d\s*次|first|recurr/i,'脫臼次數','第一次脫臼是什麼時候？總共幾次？'],
 ['elbow','d45|numb',/屈肘|彎(著)?手肘|手(內在)?肌|elbow flexion/i,'屈肘時的麻','講電話、睡覺彎手肘時更麻嗎？虎口有沒有凹下去？'],
 ['elbow','grip|lat',/慣用|工作|球|handed|work/i,'慣用手與工作','是慣用手嗎？工作或運動要重複抓握嗎？'],
 ['wrist','numb',/甩|夜|晚上|flick|night/i,'夜間與甩手','晚上會麻醒嗎？甩手會好嗎？'],
 ['wrist','numb',/小指|little|5th|4、5/i,'小指麻','小指會麻嗎？（會的話要想尺神經或頸椎）'],
 ['wrist','trig',/早上|扳開|另一(隻)?手|morning/i,'卡住的程度','早上比較卡嗎？要用另一隻手扳開嗎？哪一指？'],
 ['wrist','ulnar',/撐地|跌|扭|fall/i,'尺側痛的原因','有沒有撐地或扭到？轉手腕會喀嗎？'],
 ['wrist','mstiff',/兩手|雙手|對稱|MCP|PIP|bilateral/i,'其他關節','兩手都會嗎？哪幾個關節腫？僵多久？'],
 ['back','leg|rad',/過膝|小腿|腳背|腳底|below|calf|foot|toe/i,'放射範圍','痛或麻有超過膝蓋嗎？到腳背（L5）還是腳底外側（S1）？'],
 ['back','leg|rad',/咳|噴嚏|久坐|cough|sneez|sitting/i,'久坐、咳嗽的影響','久坐、咳嗽時會更痛嗎？（會的話偏椎間盤）'],
 ['back','claud',/公尺|分鐘|公里|\d+\s*m\b|meter|\bmins?\b|minute/i,'行走距離','走多遠要停？站著休息就會好，還是要坐下或彎腰？（站著就好要想血管性）'],
 ['back','bb|saddle',/昨天|今天|小時|hour|today/i,'大小便異常的時間','什麼時候開始？擦拭會陰有感覺嗎？（疑似馬尾，當天處理）'],
 ['back','mstiff',/動(一動|了)|改善|activity|exercise/i,'活動後變化','動一動會改善嗎？有沒有眼睛發炎、乾癬或家族史？'],
 ['back','a65|op',/變矮|壓迫|跌|height/i,'壓迫性骨折','最近有跌坐或搬重物嗎？有變矮嗎？翻身起床特別痛嗎？'],
 ['hip','groin',/翹腳|穿(鞋|襪)|socks|shoes/i,'翹腳、穿襪','翹腳、穿襪子會痛嗎？（會的話偏關節內）'],
 ['hip','lat|sidelie',/側睡|單腳|lying/i,'側睡與單腳站','側睡壓到會痛嗎？單腳站 30 秒會痛嗎？'],
 ['knee','swell',/馬上|立刻|隔天|小時|hour|immediate/i,'腫起時間','受傷後幾小時內就腫嗎？（很快腫要想關節內出血）'],
 ['knee','lock',/伸直|伸受限|扳|extend/i,'卡住情形','是卡住伸不直，還是只有聲音？'],
 ['knee','give',/轉|下樓|pivot|stairs/i,'軟腳時機','轉身時軟（偏韌帶），還是下樓時軟（偏股四頭肌）？'],
 ['neuro','face',/額頭|抬眉|皺眉|forehead|brow/i,'額頭皺紋','抬眉時額頭皺得起來嗎？（皺得起來偏中樞，先排除中風）'],
 ['ankle','sprain|trauma',/內翻|外翻|翻船|inver|\bever[st]/i,'扭傷方向','往內翻還是往外翻？'],
 ['ankle','heel|first',/走(一走|幾步|一下)[^,\n]{0,5}(好|緩)|(with|after) walking/i,'走動後變化','走一走會好、站久又痛嗎？（典型足底筋膜炎）'],
 ['ankle','pop|aheel',/墊腳|踮|heel raise/i,'墊腳','單腳墊腳做得到嗎？（做不到要排除阿基里斯腱斷裂）'],
 ['ankle|knee','red|goutx',/第一次|以前|發作過|previous/i,'過去發作','以前這樣紅腫過嗎？有沒有痛風或最近大餐、喝酒？'],
];
// ---------- 可能診斷：[部位, dx.txt 的英文簡稱, {概念:分數}, 門檻, 必要概念(任一)]
const DXR = [
 ['neck','Cervical spondylosis with myelopathy',{clum:3,gait:2,bb:1,weak:1,numb:1,a50:1},4,'clum|gait'],
 ['neck','Cervical radiculopathy',{arm:3,rad:1,numb:1,weak:1,ext:1},3,'arm|rad'],
 ['neck','Thoracic outlet syndrome',{d45:1,overhead:2,cold:2,heavy:2,numb:1},4,'overhead|cold|heavy'],
 ['neck','Neck strain',{wry:3,sprain:2,trauma:2,stiff:1,sudden:1,neckp:1},3,'wry|sprain|trauma'],
 ['neck','Cervicogenic headache',{head:3,neckp:1},4,'head'],
 ['neck','Myofascial pain syndrome',{trigpt:3,desk:2,stiff:1},2],
 ['shoulder','Adhesive capsulitis',{limit:2,stiff:2,behind:2,night:1,dm:1,insid:1,trauma:-1},3,'limit|stiff|behind'],
 ['shoulder','Rotator cuff tear',{weak:3,trauma:1,overhead:1,night:1,a50:1},4,'weak'],
 ['shoulder','Rotator cuff tear',{trauma:2,limit:2,a50:1,stiff:-2,behind:-1},3,'trauma'],
 ['shoulder','Shoulder impingement syndrome',{overhead:2,sidelie:1,night:1,lat:1,overuse:1},2,'overhead'],
 ['shoulder','Calcific tendinitis of shoulder',{sudden:2,severe:2,night:1,trauma:-2},4,'sudden|severe'],
 ['shoulder','Bicipital tendinitis',{ant:2,grip:1,throwx:1},3,'ant'],
 ['shoulder','Shoulder instability',{disl:3,give:2,throwx:1},3,'disl|give'],
 ['shoulder','Cervical radiculopathy',{neckp:2,numb:1,arm:2},3,'arm|numb'],
 ['elbow','Lateral epicondylitis',{lat:2,grip:2,overuse:1,racq:1,med:-2},2,'lat|grip'],
 ['elbow','Medial epicondylitis',{med:3,grip:1,racq:1,throwx:1},3,'med'],
 ['elbow','Ulnar neuropathy / cubital tunnel syndrome',{d45:2,numb:2,weak:1},3,'d45'],
 ['elbow','Olecranon bursitis',{swell:2,lump:2,post:2},4,'swell|lump'],
 ['wrist','Carpal tunnel syndrome',{numb:2,d13:2,nnumb:2,shake:2,d45:-2},4,'numb'],
 ['wrist','De Quervain tenosynovitis',{thumb:2,baby:2,pain:1,trig:-3,numb:-2},3,'thumb|baby'],
 ['wrist','TRIG',{trig:3},3,'trig'],
 ['wrist','TFCC injury',{ulnar:3,twist:1,trauma:1},3,'ulnar'],
 ['wrist','Ganglion cyst of wrist',{lump:3},3,'lump'],
 ['wrist','Thumb CMC osteoarthritis',{thumb:2,a50:1,twist:2,trig:-3,baby:-2},4,'thumb'],
 ['wrist','Ulnar neuropathy / cubital tunnel syndrome',{d45:2,numb:2},4,'d45'],
 ['back','Lumbar radiculopathy',{leg:3,below:1,numb:1,weak:1,cough:1,sit:1,flex:1,claud:-1},4,'leg|rad'],
 ['back','Lumbar spinal stenosis with neurogenic claudication',{claud:4,leg:1,a50:1,stand:1,chron:1},4,'claud'],
 ['back','Osteoporotic vertebral compression fracture',{a65:2,trauma:2,op:2,turn:1,ster:1,severe:1},4,'trauma|op'],
 ['back','Low back strain',{sprain:3,sudden:1,flex:1,leg:-2},3,'sprain'],
 ['back','Ankylosing spondylitis',{mstiff:3,move:2,young:1,night:1,a50:-2},4,'mstiff'],
 ['back','Lumbar spondylolysis',{ext:3,young:2,run:1,jump:1,leg:-1},5,'ext'],
 ['back','Lumbar spondylosis',{ext:2,stand:1,a50:1,leg:-1},3],
 ['back','Sacroiliac joint sprain',{butt:2,turn:2,baby:1,below:-2},3,'butt|turn'],
 ['hip','Hip osteoarthritis',{groin:2,shoes:2,stiff:1,a50:2,stairs:1},4,'groin|shoes'],
 ['hip','Trochanteric bursitis',{lat:2,sidelie:2,stairs:1,groin:-2},3,'lat|sidelie'],
 ['hip','Avascular necrosis of femoral head',{ster:3,steru:2,alc:2,groin:1},3,'ster|steru|alc'],
 ['hip','Femoroacetabular impingement',{groin:2,young:2,squat:1,sit:1},4,'groin'],
 ['hip','Piriformis syndrome / sciatic nerve lesion',{butt:2,sit:2,leg:1},4,'butt'],
 ['hip','Meralgia paresthetica',{lat:2,numb:3},5,'numb'],
 ['knee','ACL injury',{pop:2,give:2,sprain:1,trauma:1,swell:1},4,'pop|give'],
 ['knee','Medial meniscus tear',{lock:3,med:1,sprain:1,click:1,swell:1,squat:1},4,'lock|click'],
 ['knee','Knee osteoarthritis',{a50:2,stairs:1,squat:1,stiff:1,insid:1,med:1,swell:1,chron:1,click:1,young:-3},3,'a50|insid|stiff|chron'],
 ['knee','Patellofemoral pain syndrome',{ant:2,stairs:1,squat:1,sit:1,young:1},3,'ant|stairs'],
 ['knee','Iliotibial band syndrome',{lat:2,run:2},4,'lat'],
 ['knee','Patellar tendinitis',{jump:2,ant:2},4,'jump'],
 ['knee','Baker cyst',{post:2,swell:1,lump:2,squat:1},3,'post'],
 ['knee','Gout of knee',{goutx:2,red:2,sudden:1,swell:1},4,'red|goutx'],
 ['ankle','Achilles tendon strain / rupture',{pop:3,aheel:2,weak:1,sudden:1,inversion:-2,sprain:-1},4,'pop'],
 ['ankle','Plantar fasciitis',{first:3,heel:2,stand:1,aheel:-2},3,'first|heel'],
 ['ankle','Ankle sprain',{sprain:3,inversion:2,lat:1,swell:1,trauma:1},3,'sprain|inversion'],
 ['ankle','Ankle instability',{recur:3,give:2,sprain:1},3,'recur|give'],
 ['ankle','Achilles tendinitis',{aheel:3,run:1,pop:-3},3,'aheel'],
 ['ankle','Gout of ankle and foot',{red:2,mtp:2,goutx:2,sudden:1,swell:1},4,'red|goutx'],
 ['ankle','Posterior tibial tendinitis',{med:2,flat:2},4,'med'],
 ['ankle','Morton neuroma',{fore:2,numb:2},4,'fore'],
 ['ankle','Tarsal tunnel syndrome',{heel:1,numb:3},4,'numb'],
 ['neuro',"Bell's palsy",{face:3,stroke:-3},3,'face'],["neuro","Parkinson's disease",{tremor:2,slow:2,gait:1},4,'tremor|slow'],['neuro','BPPV',{spin:3,vert:1},4,'spin'],
 ['neuro','Hemiplegia following cerebral infarction',{stroke:1,hemi:2,weak:2},3,'stroke'],['neuro','Dysarthria following cerebral infarction',{stroke:1,speech:2},3,'speech'],['neuro','Dysphagia following cerebral infarction',{stroke:1,choke:2},3,'choke'],
 ['peds','Autism spectrum disorder',{social:3,stereo:2,sdelay:1},4,'social'],['peds','Expressive language disorder',{sdelay:3,social:-2},3,'sdelay'],['peds','Delayed milestone',{mdelay:3},3,'mdelay'],['peds','ADHD, combined type',{hyper:3,inatt:1},3,'hyper'],['peds','ADHD, inattentive type',{inatt:3,hyper:-3},3,'inatt'],
 ['peds','Phonological disorder',{artic:3},3,'artic'],['peds','Congenital muscular torticollis',{tilt:3},3,'tilt'],['peds','Plagiocephaly',{shape:3},3,'shape'],['peds','Adolescent idiopathic scoliosis',{scol:3},3,'scol'],
];
// 直接寫出診斷名稱：[部位, 寫法, dx.txt 英文簡稱]
const SAID = [
 ['neck',/椎間盤|HIVD|\bHNP\b/i,'Cervical HIVD'],['neck',/狹窄|stenosis/i,'Cervical spinal stenosis'],['neck',/退化|骨刺|spondylosis/i,'Cervical spondylosis'],['neck',/胸廓出口|\bTOS\b|thoracic outlet/i,'Thoracic outlet syndrome'],['neck',/神經根|radiculopathy/i,'Cervical radiculopathy'],['neck',/脊髓病變|myelopathy|\bCSM\b/i,'Cervical spondylosis with myelopathy'],['neck|back|shoulder',/肌筋膜|\bMPS\b|myofascial/i,'Myofascial pain syndrome'],
 ['shoulder',/五十肩|冰凍肩|沾黏|frozen shoulder|adhesive capsulitis/i,'Adhesive capsulitis'],['shoulder',/旋轉肌[^,\n]{0,4}(撕裂|斷|破)|cuff (tear|rupture)|\bRCT\b/i,'Rotator cuff tear'],['shoulder',/夾擠|impingement/i,'Shoulder impingement syndrome'],['shoulder',/鈣化|calcific/i,'Calcific tendinitis of shoulder'],['shoulder',/退化|\bOA\b|osteoarth/i,'Shoulder osteoarthritis'],['shoulder',/\bSLAP\b/,'SLAP lesion'],
 ['elbow',/網球肘|tennis elbow|lateral epicond/i,'Lateral epicondylitis'],['elbow',/高爾夫球?肘|golfer|medial epicond/i,'Medial epicondylitis'],['elbow',/肘隧道|cubital/i,'Ulnar neuropathy / cubital tunnel syndrome'],
 ['wrist',/腕隧道|\bCTS\b|carpal tunnel/i,'Carpal tunnel syndrome'],['wrist',/媽媽手|de ?quervain/i,'De Quervain tenosynovitis'],['wrist',/TFCC|三角(纖維)?軟骨/i,'TFCC injury'],
 ['back',/椎間盤|HIVD|\bHNP\b/i,'Lumbar HIVD'],['back',/坐骨神經痛|sciatica/i,'Sciatica'],['back',/狹窄|stenosis|\bLSS\b/i,'Lumbar spinal stenosis with neurogenic claudication'],['back',/滑脫|spondylolisthesis/i,'Lumbar spondylolisthesis'],['back',/壓迫性骨折|compression (fracture|fx)|\bVCF\b/i,'Osteoporotic vertebral compression fracture'],['back',/僵直性|ankylosing/i,'Ankylosing spondylitis'],['back',/退化|骨刺|spondylosis/i,'Lumbar spondylosis'],['back',/側彎|scoliosis/i,'Scoliosis'],
 ['hip',/退化|\bOA\b|osteoarth/i,'Hip osteoarthritis'],['hip',/梨狀肌|piriformis/i,'Piriformis syndrome / sciatic nerve lesion'],['hip',/大轉子|\bGTPS\b|trochanteric/i,'Trochanteric bursitis'],['hip',/股骨頭[^,\n]{0,4}壞死|\bAVN\b|\bONFH\b|avascular/i,'Avascular necrosis of femoral head'],['hip',/人工髖|\bTH[RA]\b/i,'S/P total hip arthroplasty'],
 ['knee',/人工膝|\bTK[RA]\b/i,'S/P total knee arthroplasty'],['knee',/退化|\bOA\b|osteoarth/i,'Knee osteoarthritis'],['knee',/半月板|menisc/i,'Medial meniscus tear'],['knee',/前?十字韌帶|\bACL\b/i,'ACL injury'],['knee',/\bPCL\b/i,'PCL injury'],['knee',/鵝足|pes anser/i,'Pes anserine bursitis'],['knee',/貝克|baker|膕窩囊腫/i,'Baker cyst'],['knee',/髕骨軟化|chondromalacia/i,'Chondromalacia patellae'],
 ['ankle',/足底筋膜|plantar fasci/i,'Plantar fasciitis'],['ankle',/扁平足|flat ?foot|pes planus/i,'Acquired flat foot'],['ankle',/拇趾外翻|hallux valgus/i,'Hallux valgus'],['ankle',/神經瘤|morton/i,'Morton neuroma'],['ankle',/跗隧道|tarsal tunnel/i,'Tarsal tunnel syndrome'],['ankle',/垂足|foot drop/i,'Foot drop'],
 ['neuro',/巴金森|帕金森|parkinson/i,"Parkinson's disease"],['neuro',/顏面神經|bell'?s? palsy/i,"Bell's palsy"],['neuro',/耳石|\bBPPV\b/i,'BPPV'],
 ['peds',/自閉|\bASD\b|autis/i,'Autism spectrum disorder'],['peds',/\bADHD\b/i,'ADHD, combined type'],
];
const TRIGF = [[/拇指|thumb/i,'Trigger thumb'],[/食指|index/i,'Trigger finger, index'],[/中指|middle/i,'Trigger finger, middle'],[/環指|ring/i,'Trigger finger, ring'],[/小指|little|pinky/i,'Trigger finger, little']];
const CNAME = {a50:'50 歲以上',a65:'65 歲以上',young:'年輕',pain:'痛',insid:'慢慢發生',limit:'抬手受限',below:'過膝',sit:'久坐',stand:'久站',ant:'前側',post:'後側',med:'內側',lat:'外側',heel:'足底',fore:'前足',click:'彈響',twist:'扭轉痛',inversion:'內翻',neckp:'頸部症狀'};
const cname = k => CNAME[k]||CON[k][0];
function ddx(S,r) {
 const out = [];
 for (const [rg,dx,f,min,need] of DXR) {if (rg!==r||(need&&!need.split('|').some(S.has))) continue;
  let n = 0;const why = [];for (const k in f) if (S.has(k)) {n += f[k];if (f[k]>0) why.push(cname(k))}
  if (n<min) continue;let d = dx;if (dx==='TRIG') {const x = TRIGF.find(x => x[0].test(S.pos));if (!x) continue;d = x[1]}
  const o = out.find(x => x.dx===d);if (!o) out.push({dx:d,n:n-min,why});else if (o.n<n-min) {o.n = n-min;o.why = why}}
 for (const [rg,re,d] of SAID.concat(SAIDEN)) {const m = rg.split('|').includes(r)&&re.exec(S.pos);if (!m) continue;const w = `寫到「${m[0]}」`,v = /^S\/P/.test(d)?10:9,i = out.findIndex(o => o.dx===d);if (i>=0) {if (!/^寫到/.test(out[i].why[0])) {out[i].n += v;out[i].why.unshift(w)}} else out.push({dx:d,n:v,why:[w]})}
 return out.sort((a,b) => b.n-a.n).slice(0,4)}
const asks = (S,r,raw) => {const t = sNorm(raw);return r==='neuro'||r==='peds'?[]:ASK.filter(([rg,need,done,k]) => (!rg||rg.split('|').includes(r))&&need.split('|').some(S.has)&&!done.test(t)&&!(DONEEN[k]&&(DONEEN[k].test(raw)||DONEEN[k].test(t)))&&!(ASKDONE[k]||'').split(' ').some(c => c&&S.h[c])&&!FW(raw).includes(FW(k)+':')&&!FW(raw).includes(ENL[k]+':')).map(a => ({k:a[3],q:a[4],own:!!a[0]})).sort((a,b) => b.own-a.own)};
// ---------- 警示：[部位('' = 全部), 條件, 文字]
const FLAG = [
 ['back',S => S.has('bb')||S.has('saddle'),'大小便異常或會陰麻：需緊急排除馬尾症候群'],
 ['neck',S => S.has('bb')||S.has('clum')||S.has('gait'),'手變笨、走路不穩或大小便異常：需排除脊髓病變'],
 ['back',S => S.has('ca')||S.has('wl')||S.has('fever'),'背痛合併癌症史、體重下降或發燒：需排除轉移或感染'],
 ['shoulder|elbow|wrist|hip|knee|ankle',S => S.has('fever')&&(S.has('swell')||S.has('red')||S.has('pain')),'發燒合併關節痛：需排除感染性關節炎'],
 ['hip|knee|ankle',S => (S.has('trauma')||S.has('sprain'))&&S.has('nobear'),'受傷後無法負重：先排除骨折'],
 ['ankle|knee|neuro',S => S.has('calf'),'小腿腫痛：需排除深部靜脈栓塞'],
 ['ankle',S => S.has('pop')&&(S.has('aheel')||S.has('calf')||S.has('weak')),'聽到啪一聲：需排除阿基里斯腱斷裂'],
 ['shoulder|neck|back',S => S.has('chest'),'合併胸痛或喘：需排除心肺問題'],
 ['neck|shoulder|elbow|wrist|back|hip|knee|ankle',S => S.has('face')||(S.has('sudden')&&S.has('speech')),'嘴歪或突然說話困難：需排除急性中風'],
 ['wrist',S => S.has('snuff')&&(S.has('trauma')||S.has('sprain')),'外傷加鼻煙窩壓痛：需排除舟狀骨骨折，X 光正常也要追蹤'],
 ['shoulder|hip|neck',S => S.has('a50')&&S.has('mstiff')&&/雙|兩(邊|側|肩)|bilateral/i.test(S.pos),'50 歲以上兩側晨僵：考慮風濕性多肌痛症，查 ESR、CRP'],
 ['peds',S => S.has('regr'),'發展能力倒退：需轉介兒童神經科評估'],
];
const flags = (S,r) => FLAG.filter(([rg,f]) => rg.split('|').includes(r)&&f(S)).map(x => x[2]);
