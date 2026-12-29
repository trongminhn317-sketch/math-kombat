// Mọi sự kiện, mọi nhân vật: không tham số tiếng nào được là NaN. Chạy: node tools/test-sound.mjs
import { EV } from '../js/core/const.js'; import { Sfx } from '../js/audio/sfx.js'; import { newMatch } from '../js/core/sim.js';
// mọi tham số tiếng phải là số hữu hạn, với cả 8 nhân vật
let bad=new Set(); const chk=(w,a)=>{const go=(x)=>{if(typeof x==='number'&&!Number.isFinite(x))bad.add(w+' '+cur);else if(Array.isArray(x))x.forEach(go);else if(x&&typeof x==='object')Object.values(x).forEach(go)};a.forEach(go)}; let cur='';
const s=new Proxy({c:{currentTime:1}},{get:(t,k)=>k in t?t[k]:(...a)=>{chk(String(k),a);return ()=>{}}}); let fx; try{fx=new Sfx(s)}catch(e){console.log(e.message)}
let n=0; for(let c=0;c<8;c++){const g=newMatch({c0:c,c1:(c+1)%8,seed:3,stage:0,maxW:2}); for(const [k,t] of Object.entries(EV)) for(let a=0;a<21;a++) for(let b=0;b<7;b++){cur=`${k} a${a} b${b} c${c}`; try{fx.event(g,{t,p:0,a,b,c:30,d:1},0);n++}catch(e){bad.add('LOI '+k+' c'+c+' '+e.message)}}}
console.log(`${n} lần phát, ${bad.size} lỗi`, [...bad].slice(0, 20)); process.exit(bad.size ? 1 : 0);
