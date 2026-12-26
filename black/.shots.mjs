import { createRequire } from 'module'; import { execSync } from 'child_process';
let pw; for (const b of [execSync('npm root -g').toString().trim(), '/home/user/node_modules']) { try { pw = createRequire(b + '/x.js')('playwright'); break; } catch {} }
const [,,url,out,w,h,...steps]=process.argv;const br=await pw.chromium.launch({args:['--no-sandbox']});const m=+w<800;const c=await br.newContext({viewport:{width:+w,height:+h},isMobile:m,hasTouch:m});await c.route('**/visit.js*',r=>r.abort());
await c.addInitScript(()=>{try{localStorage.setItem('amz.w',JSON.stringify({b2:{t:70,d:197,at:2},s1:{t:40,d:163,at:1}}))}catch(e){}});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
let i=0;for(const s of steps){await p.evaluate(s=>{const [q,o]=s.split('@');const y=/^\d/.test(q)?+q:document.querySelector(q).getBoundingClientRect().top+pageYOffset+(+o||0);scrollTo(0,y)},s);await p.waitForTimeout(900);await p.screenshot({path:out+(i++)+'.jpg',type:'jpeg',quality:64})}
console.log(out,await p.evaluate(()=>[document.documentElement.scrollHeight,document.documentElement.scrollWidth-innerWidth]));await br.close();
