const sharp=require('sharp');const [out,...ims]=process.argv.slice(2);const W=800,H=450;
(async()=>{const comp=[];for(let i=0;i<ims.length;i++){const b=await sharp(ims[i]).resize(W,H,{fit:'contain',background:'#000'}).toBuffer();comp.push({input:b,left:(i%2)*W,top:Math.floor(i/2)*H})}
await sharp({create:{width:W*2,height:H*Math.ceil(ims.length/2),channels:3,background:'#000'}}).composite(comp).jpeg({quality:75}).toFile(out)})();
