// 4x3 grid of a site's shots at 480x300
const sharp=require('sharp'),fs=require('fs'),path=require('path');const dir=process.argv[2];const pick=process.argv[3]?process.argv[3].split(','):null;
(async()=>{let fs_=fs.readdirSync(dir).filter(f=>f.endsWith('.jpg')&&!f.startsWith('sheet')).sort();if(pick)fs_=fs_.filter(f=>pick.some(p=>f.startsWith(p)));fs_=fs_.slice(0,12);
const W=480,H=300,C=4;const comp=[];for(let i=0;i<fs_.length;i++){comp.push({input:await sharp(path.join(dir,fs_[i])).resize(W,H).toBuffer(),left:(i%C)*W,top:Math.floor(i/C)*H})}
await sharp({create:{width:W*C,height:H*Math.ceil(fs_.length/C),channels:3,background:'#000'}}).composite(comp).jpeg({quality:70}).toFile(path.join(dir,'sheet.jpg'));console.log(dir,fs_.join(' '))})();
