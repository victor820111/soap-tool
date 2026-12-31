// 用法：node build.js  → 產生 rehab-soap.html（單一檔案，離線可用）
const fs=require('fs'),path=require('path'),p=f=>path.join(__dirname,f);
const T=new Map();
for(const l of fs.readFileSync(p('build/cdc2023/icd10cm-order-2023.txt'),'latin1').split(/\r?\n/))if(l&&l[14]==='1')T.set(l.slice(6,13).trim(),l.slice(77).trim());
const share=(a,b,m)=>{let i=0;while(i<m&&i<a.length&&i<b.length&&a[i]===b[i])i++;return i};
let c='',n='';const icd=[...T].map(([x,y])=>{const i=share(c,x,7),j=share(n,y,1295);c=x;n=y;return i.toString(36)+x.slice(i)+'\t'+j.toString(36).padStart(2,'0')+y.slice(j)}).join('\n');
const dx=[];let g='';
for(const l of fs.readFileSync(p('src/dx.txt'),'utf8').split(/\r?\n/)){if(!l||l[0]==='#')continue;if(l[0]==='@'){g=l.slice(1);continue}
 const f=l.split('|'),cs=f[3].split(',');cs.forEach((x,i)=>{const nm=T.get(x.replace('.',''));if(!nm)throw Error('代碼不存在或不可申報: '+x);if(cs.length>1&&!nm.toLowerCase().includes(['right','left','bilateral'][i]))throw Error('左右側不符: '+x+' '+nm)});dx.push([...f,g])}
if(new Set(dx.map(d=>d[1])).size!==dx.length)throw Error('英文簡稱重複');
let h=fs.readFileSync(p('src/app.html'),'utf8');const put=(k,v)=>{if(!h.includes(k))throw Error(k);h=h.replace(k,()=>v)};
const cfg=fs.readFileSync(p('src/config.js'),'utf8'),how=['how.js','en.js','sense.js','para.js','zh.js','inj.js','label.js'].map(f=>fs.readFileSync(p('src/'+f),'utf8')).join('\n');
{const C=new Function(cfg+how+';return {REGIONS,HOW,NOTED,SUG,GAPS,INJ,injParse,RECIPE,mixCalc,COMMON,PRESETS,SHORT,PREN,dxShort}')(),bad=[],used=new Set();
 for(const R of C.REGIONS){const N=R.tests.map(t=>t.split('|')[0]);for(const n of N){const k=C.HOW[R.id+':'+n]?R.id+':'+n:n;used.add(k);if(!C.HOW[k])bad.push(R.id+' 缺做法: '+n)}
  for(const [,ts] of C.SUG[R.id]||[])for(const t of ts)if(!N.includes(t))bad.push(R.id+' 建議了不存在的檢查: '+t)}
 for(const k of [...Object.keys(C.HOW),...C.NOTED])if(!used.has(k))bad.push('沒有用到: '+k);for(const r in C.INJ){const s=new Set();for(const l of C.INJ[r]){const x=C.injParse(l);if(s.has(x.en))bad.push('注射目標重複: '+x.en);s.add(x.en);for(const c of x.src)if((c.g&&!c.gs.length)||(c.l&&!c.ls.length))bad.push('針號或長度沒有對應按鈕: '+l)}}
 for(const r of C.RECIPE){const m=C.mixCalc({ls:1,dil:'NS',...r});if(m.err||m.cap)bad.push('泡法配不出來: '+r.n)}
 const S=require('./test/s.test.js')(new Set(dx.map(d=>d[1])));bad.push(...S.bad);console.log(S.n,'S-text cases');require('child_process').execFileSync(process.execPath,[p('test/para.test.js')],{stdio:'inherit'});for(const f of ['test/zh.test.js'])require('child_process').execFileSync(process.execPath,[p(f)],{stdio:'inherit'});
 { // 看診畫面的短標籤：不能對到不存在的選項，同一列不能縮成一樣，診斷也不能重複
  const all=new Set(),chk=(w,L)=>{if(!Array.isArray(L))return;const s=new Map();for(const x of L)if(typeof x==='string'&&x.includes('|')){const e=x.split('|')[1];all.add(e);const l=C.SHORT[e]||e;if(s.has(l)&&s.get(l)!==e)bad.push('短標籤重複 '+w+': '+l);s.set(l,e)}};
  for(const k in C.COMMON)chk(k,C.COMMON[k]);for(const R of C.REGIONS){for(const k in R)if(!['tests','rom','sel','extra'].includes(k))chk(R.id+'.'+k,R[k]);if(R.romq)chk(R.id+'.romq',C.COMMON.romq.concat(R.romq));
   const s=new Set();for(const d of dx)if(R.dx.includes(d[4])){const l=C.dxShort({en:d[1],r:d[4]},R);if(s.has(l))bad.push('診斷短標籤重複 '+R.id+': '+l);s.add(l)}}
  for(const k in C.SHORT)if(!all.has(k))bad.push('短標籤沒有用到: '+k);for(const p of C.PRESETS)if(!C.PREN[p.n])bad.push('範本缺英文名: '+p.n)}
 if(bad.length)throw Error(bad.join('\n'));console.log(used.size,'exam how-tos')}
put('/*CONFIG*/',cfg+'\n'+how);put('/*DX*/[]','[\n'+dx.map(d=>JSON.stringify(d)).join(',\n')+']');put('/*ICD*/',icd);
{const d=new Date(),z=x=>String(x).padStart(2,'0');put('/*VER*/',`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`)}
fs.writeFileSync(p('rehab-soap.html'),h);console.log(T.size,'codes,',dx.length,'common dx,',(h.length/1e6).toFixed(2),'MB');
