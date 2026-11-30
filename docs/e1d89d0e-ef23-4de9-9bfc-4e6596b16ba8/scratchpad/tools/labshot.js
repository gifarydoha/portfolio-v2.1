const {chromium}=require('playwright');const path=require('path');
const OUT=process.argv[2];const tag=process.argv[3]||'r1';const q=process.argv[4]||'';
const args=['--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-gpu'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args});const p=await b.newPage({viewport:{width:1440,height:900}});
const errs=[];p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text().slice(0,300))});p.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,300)));
for(let i=0;i<20;i++){try{await p.goto('http://localhost:5180/'+q,{waitUntil:'load',timeout:20000});break}catch{await sleep(1000)}}
await sleep(6000);
const fps=async()=>p.evaluate(()=>new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(Math.round(n/2))};requestAnimationFrame(f)}));
const stops=[['hero',0],['work','#work'],['mid',0.52],['road','#experience'],['contact',1]];
for(const [name,t] of stops){
 await p.evaluate(t=>{const l=window.__lenis;const max=document.documentElement.scrollHeight-innerHeight;
   if(typeof t==='number')l.scrollTo(t*max,{immediate:true});else{const el=document.querySelector(t);l.scrollTo(el.offsetTop+el.offsetHeight/2-innerHeight/2,{immediate:true})}},t);
 await p.mouse.move(900,700);await sleep(3500);
 const f=await fps();await p.screenshot({path:path.join(OUT,`${tag}-${name}.jpg`),type:'jpeg',quality:80});console.log(name,'fps',f);}
console.log(errs.slice(0,15).join('\n'));await b.close()})();
