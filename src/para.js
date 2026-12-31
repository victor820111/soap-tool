// 把 S 排成有順序的英文段落。只重排和補上主詞、連接詞，不加也不減內容。
// paraS(原文) 回傳 {b:分類後的內容}；核對不過就回傳 {raw:原文}
const PBODY = '(?:lateral |medial |posterior |anterior |upper |lower |ring |middle |index |little |radial |ulnar |outer |inner |big |great )*(?:shoulders?|arms?|hands?|fingers?|thumbs?|wrists?|elbows?|forearms?|necks?|trap\\w*|scapula\\w*|back|buttocks?|hips?|groin|thighs?|legs?|knees?|calf|calves|shins?|ankles?|foot|feet|heels?|soles?|toes?|side|eye|face|facial|limbs?|hemi\\w+|body|cheek|leg)\\b';
const PEXP = [
 [/\b([RL])[ \t]*([><])[ \t]*([RL])\b/g,(m,a,o,b) => ({R:'right',L:'left'}[a])+' '+o+' '+({R:'right',L:'left'}[b])],
 [/\bw\/o[ \t]*/gi,'without '],[/\bw\/[ \t]*/gi,'with '],[/\bc\/o[ \t]*:?[ \t]*/gi,''],[/\b(h\/o|hx of)\b/gi,'history of'],[/\bPMHx?\b[ \t]*:?[ \t]*/g,'history of '],[/\bs\/p\b/gi,'status post'],[/\bhx\b/gi,'history'],[/\bB\/B\b/g,'bowel/bladder'],[/\bsx\b/gi,'symptoms'],[/\bd\/t\b/gi,'due to'],
 [/\bwt\b\.?/gi,'weight'],[/\bCA\b/g,'cancer'],[/\s*(?:-+>|→)\s*/g,' radiating to '],[/\b(\d+(?:\.\d+)?)[ \t]*(?:wks?|weeks?)\b\.?(?=[ \t]*([a-z,;.\n(]|$))/g,(m,n) => n+(n==='1'?' week':' weeks')],[/\b(\d+(?:\.\d+)?)[ \t]*(?:mos?|months?)\b\.?(?=[ \t]*([a-z,;.\n(]|$))(?![ \t]*(old|girl|boy))/g,(m,n) => n+(n==='1'?' month':' months')],[/\b(\d+(?:\.\d+)?)[ \t]*yrs?\b\.?(?=[ \t]*([a-z,;.\n(]|$))(?![ \t]*old)/g,(m,n) => n+(n==='1'?' year':' years')],
 [/\bx[ \t]*(?=(~|about )?\d+(\.\d+)?[ \t]*(day|week|month|year)s?\b)/gi,'for '],[new RegExp('\\bR[ \\t]+(?='+PBODY+')','g'),'right '],[new RegExp('\\bL[ \\t]+(?='+PBODY+')','g'),'left '],[new RegExp('\\b(?:bil|bilat)\\b\\.?[ \\t]+(?='+PBODY+')','gi'),'bilateral '],
 [/(^|[^\w\-\/])(?:R|Rt|RT)\b\.?(?![ \t]*[>\/<=&+-])(?![ \t]*spine)(?=[ \t]+[\w]|[ \t]*[,;.)\n]|[ \t]*$)/gm,'$1right'],[/(^|[^\w\-\/])(?:L|Lt|LT)\b\.?(?![ \t]*[>\/<=&+-])(?![ \t]*spine)(?=[ \t]+[\w]|[ \t]*[,;.)\n]|[ \t]*$)/gm,'$1left'],
 [/ c (?=[A-Za-z])/g,' with '],[/↑[ \t]*(?=with|when|on|by|after)/g,'worse '],[/↓[ \t]*(?=with|when|on|by|after)/g,'decreased '],[/\b(pain|soreness|stiffness|numbness|swelling)[ \t]+-[ \t]+(?=\d+ (day|week|month|year))/gi,'$1 for '],
 [/&/g,'and'],[/\blat\.[ \t]/gi,'lateral '],[/\bpost\.[ \t]/gi,'posterior '],[/\bant\.[ \t]/gi,'anterior '],
];
const pexp = t => {for (const [a,b] of PEXP) t = t.replace(a,b);return t.replace(/[ \t]+/g,' ')};
const PSYM = new RegExp('^(?:mild |moderate |severe |slight |some |occasional |intermittent |constant |bilateral |right |left )*'+NM+NW+'(?: (?:over|in|of|at) [\\w \\-/]{3,40})?$','i');
const PDIS = /^(?:(?:type 2|type 1|chronic|old) )?(DM|T2DM|HTN|CKD|CAD|COPD|asthma|gout|osteoporosis|hypothyroidism|hyperthyroidism|hyperlipidemia|HLD|dyslipidemia|SLE|RA|AS|BPH|GERD|Af|AF|hepatitis B|stroke|CVA)\b(?!.*\b(no|denie|pain|suspect|r\/o)\b)/;
const pand = (a,w) => a.length<2?a.join(''):a.length===2?a.join(' '+(w||'and')+' '):a.slice(0,-1).join(', ')+', '+(w||'and')+' '+a[a.length-1];
const pcap = s => s.replace(/^[a-z]/,c => c.toUpperCase());
const plow = s => /^[A-Z][a-z]/.test(s)&&!/^(Parkinson|Bell|Broca|Finkelstein|Tinel|Phalen|Lachman|Eliquis|Prolia|Madopar|Achilles|Baker)/.test(s)?s[0].toLowerCase()+s.slice(1):s;
const pdot = s => pcap(s.trim()).replace(/[ ,;:]+$/,'').replace(/([^.!?])$/,'$1.');
const newB = () => ({who:'',cc:[],dur:'',pre:[],onset:[],more:[],sev:[],desc:[],agg:[],assoc:[],neg:[],mid:[],pmh:[],hx:[],hist:[]});
const ORDINAL = n => /^(8|11-|18-)/.test(n)?'An':'A';
const PJOB = '(?:housewife|homemaker|teacher|student|dancer|runner|painter|carpenter|driver|farmer|nurse|engineer|cook|chef|gymnast|athlete|(?:tennis|volleyball|basketball|badminton|golf|baseball|soccer) player|baseball pitcher|(?:office|construction|factory) worker|new mother)';
function pwho(c) {
 let m = /^(\d{1,2}) ?y ?(?:(\d{1,2}) ?m)?(?:[ ,]*(boy|girl|infant|child))?$/i.exec(c);
 if (m&&(m[2]||m[3])) return m[2]?`${m[1]}-year-${m[2]}-month-old ${m[3]?m[3].toLowerCase():'child'}`:`${m[1]}-year-old ${m[3].toLowerCase()}`;
 if (m = new RegExp('^(\\d{2}) ?(M|F) ('+PJOB+')$','i').exec(c)) return `${m[1]}-year-old ${/m/i.test(m[2])?'male':'female'} ${m[3].toLowerCase()}`;
 m = /^(\d{1,3})[ ]*\/?[ ]*(M|F)$/.exec(c)||/^(\d{1,3})[ ]*(?:y\/?o|yo|y\.o\.|years?[ -]old|yrs?[ -]old)[ ,]*(M|F|male|female|man|woman|boy|girl|gentleman|lady)?$/i.exec(c);
 if (m) return `${m[1]}-year-old ${/^m$/i.test(m[2]||'')?'male':/^f$/i.test(m[2]||'')?'female':m[2]?m[2].toLowerCase():'patient'}`;
 m = /^(\d{1,2})[ -]*(?:m\/?o|months?[ -]old|months?|mo)[ ,]*(M|F|male|female|boy|girl|infant)?$/i.exec(c);
 return m?`${m[1]}-month-old ${/^m$/i.test(m[2]||'')?'boy':/^f$/i.test(m[2]||'')?'girl':m[2]?m[2].toLowerCase():'child'}`:''}
// 追問標題 + 回答
function plabel(k,a,B) {
 const l = k.toLowerCase(),no = /^(no|none|nil|denied|denies|negative|\(?-\)?)\.?$/i.test(a),yes = /^(yes|\(?\+\)?|positive)\.?$/i.test(a),bad = /^(no|not|none|yes|unknown|n\/a|normal|ok|only|can|un|able)\b/i.test(a);
 if (/^(worse|worsened|aggravated|better|relieved|improved)\b/i.test(a)) return void B.agg.push('are '+plow(a));
 if (/^(aggravated|relieved) by$/.test(l)&&!bad) return void B.agg.push('are '+l+' '+plow(a));
 if (l==='onset'&&!bad) return void B.desc.push('Onset: '+a);
 if (/^(radiation extent|radiation|numbness area|fingers involved)$/.test(l)&&!bad&&!/\b(is|are|above|when)\b/i.test(a)) return void B.desc.push((l[0]==='r'?'The radiation ':'The numbness ')+(/^(to|into|down|from)\b/i.test(a)?'extends ':'involves ')+plow(a));
 if (l==='duration'&&!bad&&!B.dur) return void (B.dur = /^(for|since)\b/i.test(a)?a:'for '+a);
 if (/^(nrs|current nrs)$/.test(l)&&/^\d/.test(a)) return void B.sev.push(`${/^c/.test(l)?'Current pain':'Pain'} severity is NRS ${/\//.test(a)?a:a.replace(/^(\d+(?:\.\d)?(?:-\d+)?)/,'$1/10')}`);
 if (l==='character'&&!bad) return void B.desc.push('The pain is described as '+plow(a));
 if (l==='location'&&!bad) return void B.desc.push('Location: '+plow(a));
 if (l==='pmh'&&!bad) return void B.pmh.push(a);
 if (l==='hba1c'&&/^\d/.test(a)) return void B.hist.push('HbA1c is '+a);
 if (l==='walking distance'&&/^(about |~|<|only )?\d/.test(a)) return void B.agg.push('Walking distance is '+a);
 if (l==='current meds'&&!bad) return void B.hist.push('Current medications include '+a);
 if (l==='prior treatment'&&!bad) return void B.hist.push('Prior treatment includes '+plow(a));
 const H = /pmh|meds|allerg|treatment|hba1c|anticoag|history|work|adl|dominant|handed|family|birth|school|caregiver|calcif/.test(l)?B.hist:B.mid;
 if (no&&!/\//.test(k)&&PSYM.test(k)) return void B.neg.push(l);
 H.push(`${k}: ${yes?'yes':no?'no':a}`)}
const PCONT = /^(and|or|but|which|especially|particularly|then|so|while|when|after|before|now|even|also|with|without|as|because|until|lasting|lasts|due|except|mainly|mostly|e\.g\.)\b/i;
const PVERB = /^(fell|slipped|twisted|rolled|woke|hit|felt|feels|heard|had|has|tried|was|is|noticed|started|received|took|takes|underwent|walks|uses|needs|cannot|can't|can|could|unable|able|drops|drinks|keeps|bumped|sprained|refuses|lives|works|plays|sleeps|never|no longer|does|doesn't|do|did|didn't|prefers|ambulates|chokes|follows|points|understands|says|lines up|knows|wakes|awakens|leans|limps|limped|repeats|bent|stutters|interrupts|sits|status post|on|under|taking|allergic|scheduled|waiting)\b/i;
function pclause(c,B,S) {
 let m;
 if (c==='') return;
 if (!B.who&&(m = pwho(c))&&(!B.cc.length||!/^\d+ ?(months?|mo)$/i.test(c))) {B.who = m;return}
 if (!B.who&&(m = /^(\d{2} ?\/? ?(?:M|F)|\d{1,3}[ -]*(?:y\/?o|years?[ -]old|months?[ -]old|m\/o)(?: (?:M|F|male|female|man|woman|boy|girl))?)[ ]+(?:with )?(.+)$/.exec(c))&&pwho(m[1])) {B.who = pwho(m[1]);return pclause(m[2],B,S)}
 if (new RegExp('^'+PJOB+'$','i').test(c)) return void B.mid.push('The patient is '+(/^[aeiou]/i.test(c)?'an ':'a ')+plow(c));
 if (m = /^(?:f\/u|follow[- ]?up)\b(.*)$/i.exec(c)) return void B.pre.push('The patient returns for follow up'+m[1]);
 if (/^(status post|s\/p)\b/i.test(c)&&!B.cc.length) return void B.pre.push('The patient is '+plow(c));
 if (/^radiat(es|ing|ed)? /i.test(c)) return void B.desc.push(c.replace(/^radiat\w*/i,'Symptoms radiate'));
 // 主訴開頭是單一形容詞：Red, hot, swollen toe
 if (B.cc.length===1&&/^((red|hot|warm|painful|swollen|tender|stiff)(, )?)+$/i.test(B.cc[0])) return void (B.cc[0] += ', '+c);
 if (/^NKD?A$/.test(c)) return void B.hist.push('No known drug allergy');
 if (m = /^(VAS|NRS)[ :=]*(\d+(?:\.\d)?(?:[ ]*-[ ]*\d+)?)(\/10)?( .*)?$/i.exec(c)) return void B.sev.push(`Pain severity is ${m[1].toUpperCase()} ${m[2]}/10${m[4]||''}`);
 if (/^\d+(-\d+)?\/10$/.test(c)) return void B.sev.push('Pain severity is '+c);
 if (/^for (about |~|the past )?[\w.]+ (day|week|month|year)s?$/i.test(c)&&!B.dur&&B.cc.length) return void (B.dur = c);
 if (B.cc.length&&(m = /^(insidious|gradual|sudden|acute|abrupt)( onset)?$/i.exec(c))) return void B.onset.push(m[1].toLowerCase()+' onset');
 if (B.cc.length&&/^progressive$/i.test(c)) return void B.onset.push('a progressive course');
 if (m = /^(improves|worsens|eases|increases|decreases|improve|worsen)\b(.*)$/i.exec(c)) return void B.agg.push(m[1].toLowerCase().replace(/s$/,'')+m[2]);
 if (/^(not )?(worse|worsened|aggravated|exacerbated|better|relieved)\b/i.test(c)||/^(increased|decreased|improved|alleviated|eased|induced|triggered|resolved) (with|by|on|when|after|while|during)\b/i.test(c)) return void B.agg.push('are '+plow(c));
 if (m = /^(?:no|denie[sd]|deny|without|neg(?:ative)? for)[ ]+(.+)$/i.exec(c)) {
  const r = m[1].replace(/^(any|obvious) /i,'');
  if (r.split(' ').length<=9&&!/\b(but|with|for|since|however|after|is|are|was|has|had|better|worse|when|yet|words?|contact|response|improvement|relief|longer|more|to|on|off|other|red flags?)\b/i.test(r)) {for (const x of r.replace(/\b(bowel|bladder|bowels|urinary|fecal|hand|finger) or (?=bowel|bladder|foot|fecal|hand)/gi,'$1\u0002').split(/ or | nor |, /)) if (x.trim()) B.neg.push(plow(x.trim().replace(/\u0002/g,' or ')));return}
  return void B.mid.push(/^denie/i.test(c)?'The patient '+plow(c):c)}
 if (m = /^(.{3,45}?)[ ]*\(-\)$/.exec(c)) {if (PSYM.test(m[1])) return void B.neg.push(plow(m[1]));return void B.mid.push(c)}
 if (S.neg) return void B.neg.push(plow(c));
 const plus = /^(.{2,45}?)[ ]*\(\+\)$/.exec(c),q = plus?plus[1]:c;
 if (PDIS.test(q)) return void B.pmh.push(q);
 if (m = /^history of (.+)$/i.exec(q)) return void (PDIS.test(m[1])?B.pmh:B.hx).push(m[1]);
 if (plus&&!B.cc.length&&!B.mid.length&&!B.pre.length&&!B.assoc.length&&PSYM.test(q)) return void B.cc.push(plow(q));
 if (PSYM.test(q)&&!/\bno\b/i.test(q)&&!/\b(normal|intact|ok|full)$/i.test(q)&&!/^cough/i.test(q)&&(B.cc.length||B.mid.length||B.pre.length||B.assoc.length)) return void B.assoc.push(plow(q));
 if (plus&&!PSYM.test(q)) return void B.more.push(c);
 if (/^on and off$/i.test(c)&&B.cc.length) return void B.onset.push('an on and off course');
 if (/^denie[sd]\b/i.test(c)) return void B.mid.push('The patient '+plow(c));
 if (/^hit by /i.test(c)) return void B.mid.push('The patient was '+plow(c));
 if (/^(constant|intermittent)$/i.test(c)) return void B.agg.push('are '+plow(c));
 if (B.cc.length&&/^on and off /i.test(c)) return void B.agg.push('are '+plow(c));
 if (/^still (has|have|feels|had)\b/i.test(c)) return void B.mid.push('The patient '+plow(c));
 if (/^(not|still (not|tight|stiff|painful|swollen|sore|weak|limited|numb|unable)) ?/i.test(c)) return void B.mid.push('The patient is '+plow(c));
 if (B.cc.length&&!B.dur&&/^(about |~)?\d+(\.\d+)? (day|week|month|year)s?$/i.test(c)) return void (B.dur = 'for '+c);
 if (m = /^(.{3,40}?) (normal|ok|okay|intact|full|limited|improving|spared|involved|good|fair|unremarkable)$/i.exec(c)) if (/\w/.test(m[1])&&!/^(sleeps|walks|eats|hears|sees)$/i.test(m[1])&&!/\b(is|are|was|has|:)\b/.test(m[1])) return void B.mid.push(`${m[1]} ${/(s|and .*)$/.test(m[1])&&!/ss$|is$/.test(m[1])?'are':'is'} ${m[2]}`);
 if (m = /^(.{3,40}?) (resolved|subsided|persists?)$/i.exec(c)) return void B.mid.push(/persist/i.test(m[2])?c:`${m[1]} has ${m[2]}`);
 if (PVERB.test(c)) return void (/^(tried|status post|on|under|taking|takes|received|underwent|allergic|works|lives|scheduled|waiting)\b/i.test(c)?B.hist:B.mid).push('The patient '+(/^(unable|able|status post|on|under|taking|allergic|scheduled|waiting)\b/i.test(c)?'is ':'')+plow(c));
 if (!B.cc.length&&!B.mid.length&&!/\b(she|he|pt|patient|is|are|was|has|had|feels?|hurts?|wakes?|gives?|gave|locks?|pops|keeps?|cannot|can't|shows?|says|developed|started|comes|catches|woke|slips|deviates?|shoots?|persists?|swells?|aggravates?|fluctuates?|complains?|improves?|improved|healed|never|look|lasts)\b/i.test(c)&&!/:|^(GA|ROM|XR|X-ray|MRI|SLR)\b/.test(c)&&!/^(no|not|without)\b/i.test(c)) return void B.cc.push(plow(c));
 if (/^(no|not|without|pt|patient|she|he|there|since)\b/i.test(c)||/:|\?$/.test(c)||/\b(is|are|was|were|has|had|feels?|hurts?|wakes?|gives?|gave|locks?|pops|cannot|can't|shows?|developed|started|gets?|deviates?|shoots?|swells?|aggravates?|aggravated by|fluctuates?|complains?|slips|denies|denied|reports?)\b/i.test(c)) return void B.mid.push(c);
 if (/\b(pain|soreness|swelling|numbness|weakness|stiffness|tightness|tingling|difficulty|limitation|clumsiness|awakening|ecchymosis|crepitus|bruis(e|ing)|redness|gait|speech|hemiplegia|dysphagia|dysarthria|constipation|limping|instability|tremor)\b/i.test(c)&&!/\bno\b/i.test(c)&&c.split(' ').length<=10&&!/^(relief|prev|swollen|stiff)|\b(after PRP|improved|resolved|persists?|normal|intact|ok)\b/i.test(c)) return void B.assoc.push(plow(c));
 B.more.push(plow(c))}
function pparse(t) {
 const B = newB();
 for (const line of enMarks(t).replace(/  +/g,' ').split('\n')) {
  const l = line.trim().replace(/^[-*•·][ ]+/,'');if (!l) continue;
  const m = /^([A-Za-z0-9][^:.,;]{0,44}?)[ ]*:[ ]*(.*)$/.exec(l);
  if (m&&Object.values(ENL).includes(m[1])) {if (m[2]) {
    // 回答後面若另起一句，分開處理
    const p = m[2].split(/\.(?=[ ]+[A-Z])/);plabel(m[1],pexp(p[0]).trim().replace(/\.$/,''),B);p.slice(1).forEach(x => psent(x,B))}
   continue}
  for (const s of l.replace(/\([^()]*\)/g,x => x.replace(/,/g,'\u0003').replace(/\.(?=[ ,\u0003])/g,'\u0001')).replace(/\b(Dr|vs|approx|e\.g|i\.e|lat|med|ant|post|bil|bilat|Rt|Lt)\.(?= )/gi,'$1\u0001').split(/[;]|\.(?!\d)(?=\s|$)/)) psent(s.replace(/\u0001/g,'.'),B)}
 for (const k in B) if (k!=='amb') B[k] = Array.isArray(B[k])?B[k].map(x => x.replace(/\u0003/g,',')):B[k].replace(/\u0003/g,',');
 return B}
function psent(s,B) {
 s = pexp(s).trim();if (!s) return;
 const raw = s.split(/,(?!\d)[ ]*/).map(x => x.trim()).filter(Boolean),out = [];
 let neg = false;
 // 先決定哪些逗號只是同一件事的延續
 for (const c of raw) {const p = out[out.length-1];
  const last = c.replace(/^(or|and|nor) /i,''),listNeg = p&&p.neg&&!/^(no|denie|without)/i.test(c)&&last.split(' ').length<6&&!/\b(ok|good|normal|well|intact|full|sleeps|is|are|has|can|persists?)\b/i.test(last)&&(PSYM.test(last)||/^(denie|deny)/i.test(p.root||p.c))&&sSplit(s).neg.toLowerCase().includes(last.split(' ').pop().toLowerCase())&&!sSplit(s).pos.toLowerCase().includes(last.split(' ').pop().toLowerCase()),cont = p&&!listNeg&&(PCONT.test(c)||(/^not \w+ing$/i.test(c)&&/reliev|resolv|better|worse/i.test(p.c))||(/^(not )?(worse|aggravated|better|relieved)/i.test(p.c)&&/^(?!morning|evening)\w+ing\b/i.test(c)&&c.split(' ').length<6));
  // 「without A, B or C」連在同一句，不拆
  if (p&&!p.neg&&/\b(without|no|not) [^,]*$/i.test(p.c)&&!/^(no|not|denie)/i.test(c)&&(PSYM.test(last)||NOUNEN.test(last))&&!PDIS.test(last)) {p.c += ', '+c;continue}
  // 「no A, B」：句首就是否認、寫 denies、或後面有 or 才確定 B 也是否認；疾病名不跟著否認；其他不明確就不重排
  if (listNeg&&/^(denie|deny)/i.test(p.root||p.c)&&/\b(after|when|while|since|for|in|on|over|with)\b|\d/i.test(last)&&!raw.slice(raw.indexOf(c)).some(x => /(^|\s)(or|nor)\s/i.test(x))) B.amb = 1;
  if (listNeg&&!/^(denie|deny)/i.test(p.root||p.c)) {
   const cl = raw.slice(raw.indexOf(c)).some(x => /(^|\s)(or|nor)\s/i.test(x)),dis = PDIS.test(last)&&!PDIS.test((p.root||p.c).replace(/^(no|without) /i,''));
   if (dis&&!cl) {neg = false;out.push({c,neg:false});continue}
   if (!cl&&raw[0]!==(p.root||p.c)) B.amb = 1}
  if (cont) {p.c += ', '+c;continue}
  neg = /^(no|denie[sd]|deny|without)\b/i.test(c);
  if (listNeg) out.push({c:last,neg:true,li:true,root:p.root||p.c})
  else out.push({c,neg})}
 for (const x of out) pclause(x.c,B,{neg:!!x.li})}
// 連續的 The patient … 合成一句
function pgrp(a) {const o = [],g = [];const fl = () => {if (g.length) o.push('The patient '+(g.some(x => /,| and /.test(x))&&g.length>1?g.join('; '):pand(g)));g.length = 0};
 for (const x of a) {if (/^The patient (?!is an? )/.test(x)) g.push(x.slice(12));else {fl();o.push(x)}}fl();return o}
function prender(B) {
 const P1 = [],P2 = [],P3 = [],W = B.who?`${ORDINAL(B.who)} ${B.who}`:'The patient';
 const tail = (B.dur?' '+B.dur:'')+(B.onset.length?', with '+pand(B.onset):'');
 P1.push(...B.pre);
 if (B.cc.length) P1.push(`${W} presents with ${pand(B.cc)}${tail}`);
 else {if (B.who) P1.push(/ patient$/.test(B.who)?'The patient is '+B.who.replace(/-/g,' ').replace(/(year|month) old patient/,'$1s old'):'The patient is '+(/^An /.test(W)?'an ':'a ')+B.who);if (tail) P1.push(B.dur?'Symptoms have been present '+B.dur+(B.onset.length?', with '+pand(B.onset):''):'Onset: '+pand(B.onset))}
 P1.push(...B.sev,...B.desc);
 const ag = B.agg.filter(x => !/^[A-Z]/.test(x));if (ag.length) P1.push('Symptoms '+pand(ag));P1.push(...B.agg.filter(x => /^[A-Z]/.test(x)));
 // 沒有主訴時（例如「3 週前跌倒」），先寫經過再寫症狀
 const as = B.assoc.length?[(B.cc.length||B.pre.length?'Associated symptoms':'Symptoms')+' include '+pand(B.assoc)]:[],md = pgrp(B.mid);
 P1.push(...(B.cc.length?[...as,...md]:[...md,...as]));
 if (B.more.length) P1.push((P1.length?'Also noted: ':'')+(B.more.some(x => /,/.test(x))?B.more.join('; '):pand(B.more)));
 if (B.neg.length) P2.push('The patient denies '+pand([...new Set(B.neg.map(x => x==='bowel/bladder'?x+' symptoms':x))],'or'));
 if (B.pmh.length) P3.push('Past medical history includes '+pand(B.pmh));if (B.hx.length) P3.push('The patient has a history of '+pand(B.hx));P3.push(...pgrp(B.hist));
 return [P1,P2,P3].map(p => p.map(pdot).join(' ')).filter(Boolean).join('\n')}
// 核對：有／否認一致、數字與長字都還在
const PSKIP = /^(denies|denied|deny|without|negative|onset|obvious|with|month|months|week|weeks|year|years|history|male|female|and|nkda|extent|effect|duration|character|aggravated|location|current|numbness|area|involved)$/;
function pcheck(a,b) {
 const x = sense(a).h,y = sense(b).h,bad = [];
 for (const k in x) if ((x[k]||'')!==(y[k]||'')) bad.push(k+':'+(x[k]||'0')+'>'+(y[k]||'0'));
 const nb = b.match(/\d+(\.\d+)?/g)||[];for (const n of a.match(/\d+(\.\d+)?/g)||[]) {const i = nb.indexOf(n);if (i<0) bad.push('num '+n);else nb.splice(i,1)}
 const lb = ' '+b.toLowerCase().replace(/[^a-z']+/g,' ')+' ';for (const w of pexp(a).toLowerCase().replace(/[^a-z']+/g,' ').split(' ')) if (w.length>3&&!PSKIP.test(w)&&!lb.includes(' '+w.slice(0,Math.max(4,w.length-3)))) bad.push('word '+w);
 // 兩三個字母的縮寫（RA、OA、HA…）也不能掉
 for (const w of pexp(a).match(/\b[A-Z]{2,3}\b/g)||[]) if (!new RegExp('\\b'+w+'\\b','i').test(b)) bad.push('abbr '+w);
 return bad}
// 逐項核對：列在「有」的，原文不能是否認；列在否認的，原文要是否認
function pitems(s,b) {const x = sense(s).h,bad = [],f = (a,w) => {for (const i of a) {const h = sense('has '+i.replace(/\b(normal|intact|ok)\b.*/i,'')).h;for (const k in h) if (h[k]==='+'&&x[k]&&x[k]!==w&&!(k==='weak'&&/limb/.test(i))&&!/^(pain|leg|below|arm|neckp|med|lat|ant|post|groin|butt|heel|mtp)$/.test(k)) bad.push(`${i} ${k}:${x[k]}`)}};
 f(b.assoc,'+');f(b.cc.filter(i => !/\b(without|no)\b/i.test(i)),'+');f(b.neg,'-');return bad}
function paraS(t) {
 const s = t.split('\n').filter(l => !/^[A-Za-z0-9][^:\n]{0,44}:[ \t]*$/.test(l)).join('\n').trim();
 if (!s) return {b:newB()};
 if (/[\u3400-\u9fff]/.test(s)) return {raw:t.trim()};
 const b = pparse(s),bad = pcheck(s,prender(b)).concat(b.amb||/\?[ \t]*(yes|no|\([+-]\))\b/i.test(s)?['否認範圍不明確']:[],pitems(s,b));
 if (!bad.length) return {b};
 // 重排會改變意思時，保留原順序，只補標點並展開縮寫
 const c = s.split('\n').map(l => pexp(l).trim().split(/\.(?=\s+[A-Za-z])/).map(pdot).join(' ')).join(' ');
 return pcheck(s,c).length?{raw:t.trim(),bad}:{raw:c,bad,lite:1}}
// ---- 精簡寫法：同樣順序，去掉 The patient… 這類套語，改用病歷常用縮寫 ----
const SHEAD = [
 [/^An? (\d+)-year-old (male|female) (\w+(?: \w+)?) presents with /,(m,n,s,j) => n+(s==='male'?'M':'F')+' '+j+' with '],
 [/^An? (\d+)-year-old (male|female) presents with /,(m,n,s) => n+(s==='male'?'M':'F')+' with '],
 [/^An? (\d+)-(year|month)-old (?:patient |(\w+) )?(.*?)presents with /,(m,n,u,w,r) => n+(u==='year'?' y/o ':' m/o ')+(w?w+' ':'')+r+'with '],
 [/^The patient is an? (\d+)-(year|month)-old (male|female)\b/,(m,n,u,s) => n+(u==='year'?'':' m/o ')+(s==='male'?'M':'F')],[/^The patient is an? (\d+)-(year|month)-old /,(m,n,u) => n+(u==='year'?' y/o ':' m/o ')],
 [/^The patient is (\d+) (year|month)s old/,(m,n,u) => n+(u==='year'?' y/o':' m/o')],
 [/^An? (\d+)-year-(\d+)-month-old (\w+) presents with /,(m,y,n,w) => y+'y'+n+'m '+w+' with '],
 [/^The patient presents with /,''],[/^The patient returns for follow up/,'F/u'],[/^The patient denies /,'Denies '],[/^The patient has a history of /,'Hx of '],
 [/^The patient is an? /,''],[/^The patient (is|was) /,''],[/^The patient /,''],
 [/^Pain severity is /,''],[/^Current pain severity is /,'Current '],[/^The pain is described as /,'Character: '],[/^The (radiation|numbness) (?:involves|extends) /,(m,x) => pcap(x)+': '],
 [/^Symptoms have been present (for )?/,'Duration: '],[/^Symptoms radiate /,'Radiates '],[/^Symptoms (are |(?=improve))/,''],[/^(Associated symptoms|Symptoms) include /,(m,x) => x[0]==='A'?'Associated: ':'Symptoms: '],
 [/^Also noted: /,'Also: '],[/^Past medical history includes /,'PMH: '],[/^Previous treatment includes /,'Prior tx: '],[/^Current medications include /,'Meds: '],[/^No previous treatment/,'No prior tx'],
 [/^The affected side is /,'Side: '],[/^No known drug allergy/,'NKDA'],[/^Follow-up visit/,'F/u'],
];
const SABBR = [
 [/, with an on and off course/g,', on and off'],[/, with a progressive course/g,', progressive'],[/, with (\w+ onset)/g,', $1'],
 [/\b(\d+(?:\.\d+)?) (week|month|year)(s?)\b(?! old)/g,(m,n,u,s) => n+' '+({week:'wk',month:'mo',year:'yr'}[u])+(u==='month'?'':s)],
 [/\bfor (?=(about |~)?\d+(\.\d+)? (days?|wks?|mo|yrs?)\b)/g,'x '],
 [/\bbowel\/bladder\b/gi,'B/B'],[/\bhistory of cancer\b/gi,'hx of CA'],[/\bstatus post\b/gi,'s/p'],[/\bhistory of\b/gi,'hx of'],[/\bweight loss\b/gi,'wt loss'],[/\bBW loss\b/g,'wt loss'],[/\bIV drug use\b/g,'IVDU'],[/\bneurologic deficit\b/gi,'neuro deficit'],
 
];
// 同一句否認裡，已否認 night pain 就不必再列 constant night pain
function sdeny(s) {
 if (!/^Denies /.test(s)) return s;
 const a = s.slice(7).replace(/\.$/,'').split(/, or |, | or /),seen = new Set(a),o = [];
 for (const x of a) {const y = x.replace(/^(major|unexplained|chronic|constant|obvious) /,'');if ((y!==x&&seen.has(y))||o.includes(x)) continue;o.push(x)}
 return 'Denies '+pand(o,'or')+'.'}
const STPL = /^(patient|presents|pain|severity|described|symptoms|symptom|include|includes|present|been|have|associated|noted|also|past|medical|history|previous|treatment|current|medications|affected|side|known|drug|allergy|returns|follow|visit|denies|with|course|male|female|year|years|month|months|week|weeks|right|left|status|post|bowel|bladder|weight|cancer|involves|extends|major|unexplained|chronic|constant|obvious|neurologic|character|that|is)$/;
function pshort(full) {
 return full.split('\n').map(l => {
  const S = [];
  for (let s of l.split(/\.\s+(?=[A-Z])/)) {
   s = s.replace(/\.$/,'');const o = s,sev = /^Pain severity is /.test(s),sym = /^Symptoms are /.test(s);
   for (const [a,b] of SHEAD) if (a.test(s)) {s = s.replace(a,b);break}
   if (sym) s = s.replace(/,? and are (?=\w)|, are (?=\w)/g,'; ');
   for (const [a,b] of SABBR) s = s.replace(a,b);
   s = sdeny(pdot(s));
   if (scheck(o,s,sev||/^The pain is described/.test(o))) s = pdot(o);
   else if (sev&&S.length===1&&!/:/.test(S[0])) {S[0] = S[0].replace(/\.$/,', ')+s;continue}
   S.push(s)}
  return S.join(' ')}).join('\n')}
// 每一句縮短後再核對一次，有出入就用完整句
function scheck(a,b,sev) {
 const e = pexp(b),x = sense(a).h,y = sense(b).h;
 for (const k of new Set([...Object.keys(x),...Object.keys(y)])) if (!(sev&&/^(pain|vas)$/.test(k))&&(x[k]||'')!==(y[k]||'')&&!(/^Denies /.test(b)&&x[k]==='-'&&!y[k]&&b.split(',').length<a.split(',').length)) return k;
 if ((a.match(/\d+(\.\d+)?/g)||[]).join()!==(b.match(/\d+(\.\d+)?/g)||[]).join()) return 'num';
 const lb = ' '+e.toLowerCase().replace(/[^a-z']+/g,' ')+' ';
 for (const w of a.toLowerCase().replace(/[^a-z']+/g,' ').split(' ')) if (w.length>3&&!STPL.test(w)&&!lb.includes(' '+w.slice(0,4))) return w;
 for (const [r,q] of [[/\bright\b/gi,/\b(right|R)\b/gi],[/\bleft\b/gi,/\b(left|L)\b/gi]]) if ((a.match(r)||[]).length>(b.match(q)||[]).length) return 'side';
 return ''}
