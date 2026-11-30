const {chromium}=require('playwright');
(async()=>{for(const args of [['--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-gpu'],['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist']]){
const b=await chromium.launch({channel:'chrome',headless:true,args});const p=await b.newPage();
const r=await p.evaluate(()=>{const c=document.createElement('canvas');const g=c.getContext('webgl2');if(!g)return 'no webgl2';const e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)});
console.log(args.join(' '),'=>',r);await b.close()}})();
