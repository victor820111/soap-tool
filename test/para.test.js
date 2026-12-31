// S 段落測試：核對不過的會退回原文，這裡看比例與結果。node test/para.test.js [-v]
const fs=require('fs'),p=require('path').join(__dirname,'../src/');
const m=new Function(['en.js','sense.js','para.js'].map(f=>fs.readFileSync(p+f,'utf8')).join('\n')+';return {paraS,prender,pshort,sense}')();
const C=require('./en.cases.js');let ok=0;const v=process.argv.includes('-v');
for(const [r,t] of C){const x=m.paraS(t);if(x.b){ok++;if(v)console.log('\n['+r+'] '+t.replace(/\n/g,' / ')+'\n→ '+m.prender(x.b))}else console.log((x.lite?'LITE':'RAW')+' ['+r+'] '+t.replace(/\n/g,' / ')+'\n   '+x.bad.join(' ')+(x.lite?'\n   → '+x.raw:''))}
console.log(ok+'/'+C.length+' 排成段落');

// 意思不能變：[輸入, 必須出現, 不可出現]
const K=[
['LBP, no trauma, night pain',/no trauma, night pain/,/denies/],
['R knee pain, no swelling, locking',/no swelling, locking/,/denies/],
['Knee pain, denies trauma, swelling after walking',/denies trauma, swelling after walking/,/or swelling/],
['LBP; denies weakness, numbness in L foot',/numbness in left foot/,/or numbness/],
['R knee pain, L knee no pain',/left knee no pain/,/symptoms include left knee/],
['60M, R shoulder pain, no injury, HTN',/history includes HTN/,/injury or HTN/],
['R knee pain, denied DM, HTN',/denies DM or HTN/,/history includes/],
['LBP, no weakness, numbness (+)',/symptoms include numbness/,/or numbness/],
['LBP, denied fever, night pain (+)',/symptoms include night pain/,/or night pain/],
['Hx of RA, no DM',/history includes RA/,/includes DM/],
['R knee pain, no swelling or locking, giving way (+)',/denies swelling or locking/,/denies.*giving/],
['右肩痛三個月，無外傷',/^右肩痛三個月，無外傷$/,/patient/],
['R shoulder pain x 3 mo, progressive',/right shoulder pain for 3 months/,/\bR\b/]];
let kb=0;for(const [t,y,n] of K){const x=m.paraS(t),o=x.b?m.prender(x.b):x.raw;if(!y.test(o)||n.test(o)){kb++;console.log('FAIL '+t+'\n → '+o)}}
console.log(K.length+' 句意思核對，'+kb+' 個問題');if(kb||ok<C.length*.95)process.exitCode=1;

// 精簡寫法：整份再判讀一次，症狀有無和數字都要和完整句相同
let sb=0,fl=0,sl=0;for(const [r,t] of C){const x=m.paraS(t);if(!x.b)continue;const f=m.prender(x.b),s=m.pshort(f);fl+=f.length;sl+=s.length;const a=m.sense(f).h,b=m.sense(s).h;
 for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(a[k]!==b[k]){sb++;console.log('SHORT '+k+':'+a[k]+'>'+b[k]+' '+s)}
 if((f.match(/\b(right|left)\b/gi)||[]).length!==(s.match(/\b(right|left)\b/gi)||[]).length||/(^|[^\w-])[RL] (?!spine)[a-z]/.test(s)){sb++;console.log('SHORT side '+s)}
 const nu=z=>(z.match(/\d+(\.\d+)?/g)||[]).sort().join();if(nu(f)!==nu(s)){sb++;console.log('SHORT num '+s)}}
const D=m.pshort('The patient denies weight loss, night pain, unexplained BW loss, or constant night pain.');if(D!=='Denies wt loss or night pain.'){sb++;console.log(D)}
console.log('精簡後長度 '+Math.round(sl/fl*100)+'%，'+sb+' 個問題');if(sb)process.exitCode=1;
