const {chromium}=require('playwright');const fs=require('fs');const DUR=28,FPS=30,W=4;const arg=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/c.html');await p.evaluate(()=>init());return p};
if(arg){const p=await mk();for(const t of arg.split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:`vt_${t}.png`})}}
else{fs.mkdirSync('vf',{recursive:true});let n=+(process.env.A||0);const T=+(process.env.B||DUR*FPS);await Promise.all([...Array(W)].map(async()=>{const p=await mk();while(n<T){const i=n++;await p.evaluate(t=>render(t),i/FPS);await p.screenshot({path:`vf/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93})}}))}
await b.close()})()
