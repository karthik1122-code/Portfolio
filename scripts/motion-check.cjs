const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
require('fs').mkdirSync('captures',{recursive:true})
async function scan(b,width){
const mobile=width<760
const p=await b.newPage({viewport:{width,height:mobile?844:820},isMobile:mobile,hasTouch:mobile})
p.setDefaultTimeout(7500)
const wait=ms=>p.waitForTimeout(ms),shot=k=>p.screenshot({path:'captures/'+width+'-'+k+'.jpg',quality:88})
const act=async el=>mobile?el.tap():el.click()
const loc=s=>p.locator(s)
p.on('pageerror',e=>{console.log(width,e.message);process.exitCode=1})
try{
for(let i=0;i<32;i++){
await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded',timeout:30000})
if(await loc('.mobile-menu').count() && (!mobile || await p.evaluate(()=>Array.from(document.styleSheets).some(s=>{try{return Array.from(s.cssRules).some(r=>r.cssText.includes('dirhead + .links')||r.cssText.includes('dirhead+.links'))}catch{return false}})))&&await loc('.markword img').evaluate(e=>e.complete&&e.naturalWidth>0))break
await wait(3500)
}
await wait(4400);await shot('hero')
assert.equal(await loc('.mobile-menu').isVisible(),mobile)
assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
if(mobile){
await act(loc('.mobile-menu'));await wait(550);await shot('menu')
assert.equal(await loc('.directory .dirhead + .links button').count(),7)
await act(loc('.directory .dirhead button'));await wait(450)
await act(loc('.mast [aria-label="Projects"]'));await wait(500);await shot('picker')
await act(loc('.projectPicker section button'));await wait(1700)
}
await loc('.print').first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
await wait(1350);await shot('gallery')
const items=await loc('.print,.more button').all();assert.equal(items.length,5)
for(const el of items){
await act(el);await wait(900)
const name=await loc('#study-name').innerText()
await act(p.getByRole('button',{name:/View full screenshot/}))
const v=loc('dialog[open] dialog[open]')
await v.locator('img').evaluate(e=>e.decode())
await act(v.getByRole('button',{name:'Zoom in'}))
await wait(250)
assert(await v.locator('img').evaluate(e=>e.clientWidth>e.parentElement.clientWidth))
if(name==='DocuMind')await shot('zoom')
await act(v.getByRole('button',{name:'Zoom out'}))
if(mobile)await act(v.getByRole('button',{name:/Close/}));else await p.keyboard.press('Escape')
assert.equal(await loc('dialog[open]').count(),1)
await act(loc('dialog[open] header button').first());await wait(900)
console.log(width,name,'ok')
}
}catch(e){console.log(width,e.stack.slice(0,800));await shot('failure');process.exitCode=1}
finally{await p.close()}
}
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{await Promise.all([360,390,1280].map(w=>scan(b,w)))}finally{await b.close()}})()
