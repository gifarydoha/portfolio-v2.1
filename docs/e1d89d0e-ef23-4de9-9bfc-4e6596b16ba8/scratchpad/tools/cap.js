const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const OUT=process.argv[2];const mode=process.argv[3];const list=JSON.parse(process.argv[4]);
const args=['--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-gpu','--autoplay-policy=no-user-gesture-required'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function one(b,[id,url]){const dir=path.join(OUT,id);fs.mkdirSync(dir,{recursive:true});
 const full=mode==='full';const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,...(full?{recordVideo:{dir,size:{width:1280,height:800}}}:{})});
 const p=await ctx.newPage();const info={id,url,shots:[]};let n=0;const shot=async(tag)=>{const f=`${String(++n).padStart(2,'0')}-${tag}.jpg`;try{await p.screenshot({path:path.join(dir,f),type:'jpeg',quality:60,timeout:15000});info.shots.push(f)}catch(e){info.err=(info.err||'')+' shot:'+e.message.slice(0,80)}};
 try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})}catch(e){info.err='goto:'+e.message.slice(0,120)}
 await sleep(full?9000:6000);await shot('load');
 for(const re of [/^(enter|start|explore|begin|continue|skip|accept|got it|allow|accept all|enter site|discover)/i]){try{const el=p.getByRole('button',{name:re}).first();if(await el.isVisible({timeout:1500})){await el.click({timeout:3000});info.clicked=true;await sleep(4000);await shot('after-enter')}}catch{}}
 for(const [x,y] of [[300,300],[1100,250],[720,650]]){await p.mouse.move(x,y,{steps:25});await sleep(500)}await shot('mouse');
 const steps=full?9:3;
 for(let i=0;i<steps;i++){
   if(full&&i===1){for(let k=0;k<4;k++){await p.mouse.wheel(0,240);await sleep(60)}for(let f=0;f<6;f++){await sleep(220);await shot('burst'+f)}}
   else{for(let k=0;k<6;k++){await p.mouse.wheel(0,150);await sleep(80)}await sleep(1600);await shot('scroll'+i)}}
 info.meta=await p.evaluate(()=>{const q=s=>[...document.querySelectorAll(s)].map(e=>e.innerText.trim().replace(/\s+/g,' ')).filter(Boolean).slice(0,8);
  const scripts=[...document.scripts].map(s=>s.src).filter(Boolean);const all=scripts.join(' ');
  const res=performance.getEntriesByType('resource');const kb=Math.round(res.reduce((a,r)=>a+(r.transferSize||0),0)/1024);
  const fonts=[...new Set([...document.querySelectorAll('h1,h2,p,a,body')].map(e=>getComputedStyle(e).fontFamily.split(',')[0]))].slice(0,6);
  return {title:document.title,h:q('h1,h2,h3'),canvas:document.querySelectorAll('canvas').length,
   libs:{three:!!window.THREE||/three/i.test(all),gsap:!!window.gsap||/gsap/i.test(all),lenis:!!window.lenis||!!document.querySelector('.lenis,html.lenis'),pixi:!!window.PIXI,next:!!window.next||!!document.getElementById('__next'),nuxt:!!window.__NUXT__||!!window.$nuxt,webflow:!!window.Webflow},
   resources:res.length,transferKB:kb,fonts,docH:document.documentElement.scrollHeight}}).catch(e=>({err:e.message}));
 await ctx.close();if(full){const v=fs.readdirSync(dir).find(f=>f.endsWith('.webm'));if(v)fs.renameSync(path.join(dir,v),path.join(dir,'recording.webm'))}
 fs.writeFileSync(path.join(dir,'info.json'),JSON.stringify(info,null,1));console.log(id,info.shots.length,'shots',info.err||'',JSON.stringify(info.meta).slice(0,400));}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args});const conc=mode==='full'?1:3;const q=[...list];
 await Promise.all(Array.from({length:conc},async()=>{while(q.length){const it=q.shift();try{await one(b,it)}catch(e){console.log(it[0],'FAIL',e.message.slice(0,150))}}}));await b.close()})();
