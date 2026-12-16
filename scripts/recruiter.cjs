const {chromium}=require('playwright-core')
require('fs').mkdirSync('captures')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{await Promise.all([390,1280].map(async width=>{
const p=await b.newPage({viewport:{width,height:width===390?844:820},isMobile:width===390,hasTouch:width===390})
p.on('pageerror',e=>{console.log(e.message);process.exitCode=1})
p.setDefaultTimeout(6000)
for(let i=0;i<35;i++){
await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded',timeout:25000})
if(await p.evaluate(()=>innerWidth<760?getComputedStyle(document.querySelector('.mast')).top==='0px':getComputedStyle(document.querySelector('.engineer')).maxWidth==='1360px'))break
await p.waitForTimeout(4000)
}
await p.waitForTimeout(4500)
await p.screenshot({path:'captures/hero'+width+'.jpg'})
if(width===390){
const nav=await p.locator('.mast').boundingBox(),role=await p.locator('.role').boundingBox()
if(nav.y+nav.height>role.y)throw Error('nav overlap')
await p.locator('.mast [aria-label="Projects"]').tap()
await p.locator('.projectPicker[open]').waitFor()
const picker=await p.locator('.projectPicker').boundingBox()
if(picker.y<nav.y+nav.height)throw Error('picker overlap')
}
}))}finally{await b.close()}
})()
