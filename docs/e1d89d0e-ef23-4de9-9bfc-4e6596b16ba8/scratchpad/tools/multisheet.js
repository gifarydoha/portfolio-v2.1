// one row per site: up to 4 shots at 400x250
const sharp=require('sharp'),fs=require('fs'),path=require('path');const [out,...dirs]=process.argv.slice(2);const W=400,H=250;
(async()=>{const comp=[];let r=0;for(const d of dirs){const f=fs.readdirSync(d).filter(x=>x.endsWith('.jpg')&&!x.startsWith('sheet')).sort().slice(0,4);f.forEach((x,i)=>comp.push({file:path.join(d,x),left:i*W,top:r*H}));r++}
const c=[];for(const x of comp)c.push({input:await sharp(x.file).resize(W,H).toBuffer(),left:x.left,top:x.top});
await sharp({create:{width:W*4,height:H*r,channels:3,background:'#000'}}).composite(c).jpeg({quality:68}).toFile(out)})();
