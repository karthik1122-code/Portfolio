const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert')
fs.mkdirSync('captures',{recursive:true})
async function check(b,width){
const mobile=width===390,p=await b.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile})
const log=[],tap=el=>mobile?el.tap():el.click(),wait=ms=>p.waitForTimeout(ms),shot=id=>p.screenshot({path:'captures/'+width+id+'.jpg'})
p.on('pageerror',e=>log.push('ERROR '+e.message))
p.setDefaultTimeout(6000)
try{
await p.goto('https://recoverflow-ten.vercel.app/',{waitUntil:'domcontentloaded',timeout:45000});await wait(1600)
for(let i=0;i<2;i++){await tap(p.locator('#themeToggle'));log.push(await p.locator('html').getAttribute('data-theme'))}
for(const el of await p.locator('a[href="#demo"]').all()){
 if(!await el.isVisible())continue
 await tap(el);await wait(2700);log.push([await el.innerText(),Math.round((await p.locator('#demo').boundingBox()).y)])
}
for(const [i,code] of ['HUMAN GATE','EXCEPTION QUEUE','NO CONSENT','HIGH VALUE REVIEW'].entries()){
 const el=p.locator('[data-case]').nth(i)
 await tap(el);await p.waitForFunction(v=>document.querySelector('#verdict').textContent===v,code)
 assert.equal(await el.getAttribute('aria-pressed'),'true')
 log.push([await el.innerText(),code,await p.locator('#reason').innerText()])
 await p.locator("#demo").evaluate(e=>e.scrollIntoView({behavior:"instant",block:"center"}));await wait(300);await shot(i)
}
for(const lang of ['hi','en']){
 await tap(p.locator('[data-lang='+lang+']'));await wait(2900)
 const msg=await p.locator('#bubble').innerText();assert(msg.includes(lang==='hi'?'aapka':'your'));log.push(lang)
}
log.push(await p.evaluate(()=>[innerWidth,document.body.scrollWidth,document.documentElement.scrollWidth]))
}catch(e){log.push('FAIL '+e.message.slice(0,360));await shot('fail')}
fs.writeFileSync('captures/'+width+'.json',JSON.stringify(log));await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([390,1440].map(w=>check(b,w)))}finally{await b.close()}})()
