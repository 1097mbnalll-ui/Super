const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true,userAgent:devices['iPhone 14'].userAgent});
// لا نحسب زيارة: نمنع أي كتابة للخادم
await c.route('**/*workers.dev/**',r=>/\/(hit|ev|cart-ping|mine|push|order)/.test(r.request().url())?r.abort():r.continue());
await c.addInitScript(()=>{localStorage.setItem('ohod-intro','1')});
const p=await c.newPage();await p.goto('http://127.0.0.1:8841/index.html');await p.waitForTimeout(6000);
await p.screenshot({path:'five/s-home.png'});
await p.mouse.wheel(0,900);await p.waitForTimeout(1200);await p.screenshot({path:'five/s-home2.png'});
for(const [n,h] of [['bakery','bakery'],['veg','veg']]){await p.evaluate(x=>{try{go('cat',x)}catch(e){}},h);await p.waitForTimeout(1800);await p.screenshot({path:`five/s-${n}.png`})}
await b.close()})()
