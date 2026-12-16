const {chromium}=require('playwright-core')
require('fs').mkdirSync('captures')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{await Promise.all([360,390,1280].flatMap(width=>Object.entries({ku:'karthikuppari.vercel.app',}).map(async ([code,domain])=>{
const p=await b.newPage({viewport:{width,height:width===360?740:width===390?844:820},isMobile:width<760,hasTouch:width<760})
p.setDefaultTimeout(7000)
for(let i=0;i<30;i++){
await p.goto('https://'+domain+'/',{waitUntil:'domcontentloaded',timeout:30000})
if(code!=='ku'||await p.locator('.feature-actions').count())break
await p.waitForTimeout(4000)
}
await p.waitForTimeout(5300)
await p.screenshot({path:'captures/'+code+width+'-hero.jpg'})
if(code!=='ku')return
if(width<760){
const nav=await p.locator('.mast').boundingBox(),role=await p.locator('.role').boundingBox()
if(nav.y+nav.height>role.y)throw Error('nav overlap')
}
const pos=async()=>Math.round((await p.locator('.feature-actions').boundingBox()).y+await p.evaluate(()=>scrollY))
const initial=await pos()
if(width<760){
 const c=await p.context().newCDPSession(p)
 const r=await p.locator('.work-stack').boundingBox()
 for(const x of [260,225,180,120,80]) {
 await c.send('Input.dispatchTouchEvent',{type:x===260?'touchStart':'touchMove',touchPoints:[{x,y:r.y+r.height/2}]})
 await p.waitForTimeout(40)
 }
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
}else{
 await p.locator('.work-stack').focus()
 await p.keyboard.press('ArrowRight')
}
await p.waitForTimeout(550)
if(!(await p.locator('.feature-actions a').last().getAttribute('href')).endsWith('documind'))throw Error('swipe or keyboard')
if(width>=760)await p.keyboard.press('ArrowLeft')
if(width<760)await p.locator('.feature-controls button').first().tap()
await p.waitForTimeout(500)
for(const [dir,slug] of [['Next','documind'],['Next','agentgate'],['Next','recoverflow'],['Previous','agentgate']]){
const el=p.locator('.feature-controls button[aria-label^="'+dir+'"]')
if(width<760)await el.tap();else await el.click()
await p.waitForTimeout(650)
if(Math.abs(await pos()-initial)>2)throw Error('layout shift')
if(!(await p.locator('.feature-actions a').last().getAttribute('href')).endsWith(slug))throw Error('source mismatch')
if(!(await p.locator('.proof a').first().getAttribute('href')).includes(slug))throw Error('demo mismatch')
if(!(await p.locator('.work-stack img:last-child').getAttribute('src')).includes(slug))throw Error('cover mismatch')
}
await p.locator('.work-stack').click()
await p.locator('#study-name').waitFor()
if((await p.locator('#study-name').innerText()).trim()!=='AgentGate')throw Error('study mismatch')
})))}finally{await b.close()}
})()
