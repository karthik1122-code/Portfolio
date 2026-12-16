const {chromium}=require('playwright-core')
require('fs').mkdirSync('captures')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{await Promise.all([390,1280].flatMap(width=>Object.entries({ku:'karthikuppari.vercel.app',rs:'rekhchandsahu.com',ds:'dennissnellenberg.com'}).map(async ([code,domain])=>{
const p=await b.newPage({viewport:{width,height:width===390?844:820},isMobile:width===390,hasTouch:width===390})
p.setDefaultTimeout(7000)
for(let i=0;i<30;i++){
await p.goto('https://'+domain+'/',{waitUntil:'domcontentloaded',timeout:30000})
if(code!=='ku'||await p.locator('.feature-controls').count())break
await p.waitForTimeout(4000)
}
await p.waitForTimeout(5300)
await p.screenshot({path:'captures/'+code+width+'-hero.jpg'})
if(code!=='ku')return
if(width===390){
const nav=await p.locator('.mast').boundingBox(),role=await p.locator('.role').boundingBox()
if(nav.y+nav.height>role.y)throw Error('nav overlap')
}
for(const [dir,slug] of [['Next','documind'],['Next','agentgate'],['Next','recoverflow'],['Previous','agentgate']]){
const el=p.locator('.feature-controls button[aria-label^="'+dir+'"]')
if(width===390)await el.tap();else await el.click()
await p.waitForTimeout(650)
if(!(await p.locator('.proof a').getAttribute('href')).includes(slug))throw Error('demo mismatch')
if(!(await p.locator('.work-stack img:last-child').getAttribute('src')).includes(slug))throw Error('cover mismatch')
}
await p.locator('.work-stack').click()
await p.locator('#study-name').waitFor()
if((await p.locator('#study-name').innerText()).trim()!=='AgentGate')throw Error('study mismatch')
})))}finally{await b.close()}
})()
