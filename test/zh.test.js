// 中文轉英文測試。症狀有無、左右、數字要和原文一致；認不得的要原字留下
const fs=require('fs'),p=require('path').join(__dirname,'../src/');
const m=new Function(['en.js','sense.js','para.js','zh.js'].map(f=>fs.readFileSync(p+f,'utf8')).join('\n')+';return {paraZ,prender,pshort,sense,zhEn}')();
const v=process.argv.includes('-v'),show=t=>{const x=m.paraZ(t);return ((x.b?m.pshort(m.prender(x.b)):x.raw)+(x.t?'\n'+x.t:'')).replace(/\n/g,' / ')};
let bad=0,n=0,l=0,c=0;const F=(...a)=>{bad++;console.log('ZH FAIL',...a)};
const T=require('./s.test.js').T.map(x=>x[1]).filter(t=>/[\u3400-\u9fff]/.test(t));
const chk=t=>{const z=m.zhEn(t),o=show(t),a=m.sense(t).h,b=m.sense(o).h;c++;n+=z.n;l+=z.left.length;if(v)console.log(t.replace(/\n/g,' / ')+'\n  → '+o);
 for(const k in b)if(a[k]&&b[k]&&a[k]!==b[k])F('有無相反 '+k+' '+a[k]+'>'+b[k],t,'→',o);
 for(const [zh,en] of [['右','right'],['左','left']])if(new RegExp('\\b'+en+'\\b').test(o)&&!new RegExp(zh+'|\\b'+en[0]+'\\b|雙|兩|'+en,'i').test(t))F('多出左右',t,o);
 for(const x of z.left)for(const y of x.split(/[，。]/))if(!o.replace(/\s/g,'').replace(/：/g,':').replace(/，/g,',').includes(y.replace(/\s/g,'')))F('原文不見',y,o)};
T.forEach(chk);
// [輸入, 必須出現, 不可出現]
const K=[
['右肩痛三個月，抬手會痛，晚上痛醒，沒有外傷',/right shoulder pain x 3 mo.*night pain.*Denies trauma/i,/[\u3400-\u9fff]/],
['沒有外傷會麻',/^沒有外傷會麻。?$/,/Denies/],['右肩痛，沒有外傷但會麻',/numbness.*Denies trauma/,/Denies.*numb/],['沒有外傷，發燒',/^沒有外傷，發燒。?$/,/[Ff]ever/],
['否認外傷，發燒，右肩痛會麻',/Denies trauma or fever/,/Denies.*numb/],['否認外傷，搬瓦斯桶',/否認外傷，搬瓦斯桶/,/Denies/],
['搬瓦斯桶後閃到，右膝痛',/Right knee pain.*搬瓦斯桶後閃到/,/strain/],['右膝痛十二天',/12 days/],['左膝痛二十年',/Left.*20 yrs/],['右膝痛兩三個月',/2-3 mo/],['右膝痛一年半',/1\.5 yrs/],['右膝痛半年',/6 mo/],
['右肩痛7-8分',/VAS 7-8\/10/],['走路十分鐘要休息',/10 min/,/VAS/],['右邊不痛，左邊痛',/右邊不痛/],['右膝不會痛，左膝痛',/[Ll]eft knee pain.*Denies right knee pain/],['沒有藥物過敏',/NKDA/],['R shoulder pain，沒有外傷',/right shoulder pain.*Denies trauma/i,/[\u3400-\u9fff]/],
['no trauma，晚上會痛',/night pain/i,/Denies.*night/],['denies trauma; night pain (+)，右肩痛',/night pain/i,/Denies.*night/],['媽媽有糖尿病',/媽媽有糖尿病/,/DM/],['懷疑中風',/懷疑中風/,/stroke/],['右肩不太痛了',/右肩不太痛了/,/pain/],['右肩以前痛',/右肩以前痛/,/pain/],['沒有很痛',/沒有很痛/,/pain/],['右肩痛好了',/右肩痛好了/,/pain/],['左腳跟痛半年，早上第一步最痛',/[Ll]eft heel pain/,/左/],['右肩痛約三週',/about 3 wks/],['右肩痛，最近又痛',/最近又痛/],['沒有吃藥',/Not taking/i,/[Dd]enies/],['阿公說右手舉不高',/阿公說右手舉不高/],['腳跟膝蓋痛',/^腳跟膝蓋痛/],['右肩痛一週，昨天開始抬不起來',/昨天開始抬不起來/,/yesterday/],['昨天開始右肩痛',/right shoulder pain started yesterday/i],['打網球後會痛',/after playing tennis/],['雙腳底麻一年，糖尿病十年',/x 1 yr\b/,/x 1 yr x 10/],['痛風',/gout/,/pain/],['不只右肩痛',/不只右肩痛/,/pain/]];
for(const [t,y,no] of K){chk(t);const o=show(t);if(!y.test(o)||no&&no.test(o))F(t,'→',o)}
console.log(c+' 句中文轉英文，轉了 '+n+' 小句，保留原文 '+l+' 小句（'+Math.round(100*n/(n+l))+'%），'+bad+' 個問題');if(bad)process.exitCode=1;
