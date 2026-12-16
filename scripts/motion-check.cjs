const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
require('fs').mkdirSync('captures',{recursive:true})
async function scan(b,width,quiet=false){
const mobile=width<=390,id=width+(quiet?'-quiet':'')
const p=await b.newPage({viewport:{width,height:mobile?844:820},isMobile:mobile,hasTouch:mobile,reducedMotion:quiet?'reduce':'no-preference'})
p.setDefaultTimeout(8500)
const wait=ms=>p.waitForTimeout(ms),shot=k=>p.screenshot({path:'captures/'+id+'-'+k+'.jpg',quality:91})
const act=async el=>mobile?el.tap():el.click()
const loc=s=>p.locator(s)
try{
for(let i=0;i<30;i++){
await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded',timeout:30000})
if(await loc('.story-link').count())break
await wait(3500)
}
p.on('pageerror',e=>{console.log(id,e.message);process.exitCode=1})
await wait(4100);await shot('hero')
await act(loc('.story-link'));await wait(2600);await shot('story')
const fig=loc('.city-print')
const box=await fig.boundingBox()
console.log(id,box,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('.quick').offsetHeight,scrollY]))
assert(box.y>=0&&box.y<400)
assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
const light=p.getByRole('button',{name:'Streetlight'})
await act(light);await wait(500)
assert.equal(await light.getAttribute('aria-pressed'),'false')
assert.equal(await loc('.light-beam').evaluate(e=>getComputedStyle(e).opacity),'0')
await shot('off')
await act(light);await wait(500)
assert.equal(await loc('.light-beam').evaluate(e=>getComputedStyle(e).opacity),'1')
await loc('.personal').screenshot({path:'captures/'+id+'-full.jpg',quality:94})
await loc('.mast .markword').click();await wait(1800)
assert(await p.evaluate(()=>scrollY<5))
console.log(id,'pass')
}catch(e){console.log(id,e.stack.slice(0,700));await shot('failure');process.exitCode=1}
finally{await p.close()}
}
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{await Promise.all([360,390,1024,1280].map(w=>scan(b,w)).concat(scan(b,390,true)))}finally{await b.close()}})()
