const sharp=require('sharp'),fs=require('fs'),path=require('path');
const [src,out]=process.argv.slice(2);
function km(px,k=7,it=12){let c=[];for(let i=0;i<k;i++)c.push(px[Math.floor(i*px.length/k)].slice());let a=new Array(px.length);
for(let t=0;t<it;t++){for(let i=0;i<px.length;i++){let b=0,bd=1e9;for(let j=0;j<k;j++){const d=(px[i][0]-c[j][0])**2+(px[i][1]-c[j][1])**2+(px[i][2]-c[j][2])**2;if(d<bd){bd=d;b=j}}a[i]=b}
const s=c.map(()=>[0,0,0,0]);for(let i=0;i<px.length;i++){const q=s[a[i]];q[0]+=px[i][0];q[1]+=px[i][1];q[2]+=px[i][2];q[3]++}c=s.map((q,j)=>q[3]?[q[0]/q[3],q[1]/q[3],q[2]/q[3]]:c[j]);}
const n=c.map(()=>0);a.forEach(x=>n[x]++);return c.map((x,j)=>({hex:'#'+x.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),pct:Math.round(100*n[j]/px.length)})).sort((p,q)=>q.pct-p.pct)}
(async()=>{const files=fs.readdirSync(src).filter(f=>/\.(jpe?g|png)$/i.test(f)&&!f.includes('(1)')).sort();const res={};let i=0;
for(const f of files){i++;const id=String(i).padStart(2,'0');const img=sharp(path.join(src,f),{limitInputPixels:false});const m=await img.metadata();
await sharp(path.join(src,f),{limitInputPixels:false}).resize(900).jpeg({quality:72}).toFile(path.join(out,id+'.jpg'));
const thirds=[];for(const [top,h] of [[0,.33],[.33,.34],[.67,.33]]){const {data}=await sharp(path.join(src,f),{limitInputPixels:false}).resize(120,80,{fit:'fill'}).extract({left:0,top:Math.floor(top*80),width:120,height:Math.floor(h*80)}).raw().removeAlpha().toBuffer({resolveWithObject:true});const px=[];for(let p=0;p<data.length;p+=3)px.push([data[p],data[p+1],data[p+2]]);thirds.push(km(px,5))}
res[id]={file:f,size:m.width+'x'+m.height,top:thirds[0],mid:thirds[1],bottom:thirds[2]};}
fs.writeFileSync(path.join(out,'palettes.json'),JSON.stringify(res,null,1));
for(const [id,r] of Object.entries(res))console.log(id,r.size,r.file.slice(0,60),'\n  sky/top:',r.top.map(x=>x.hex+' '+x.pct).join(', '),'\n  mid    :',r.mid.map(x=>x.hex+' '+x.pct).join(', '),'\n  ground :',r.bottom.map(x=>x.hex+' '+x.pct).join(', '));})();
