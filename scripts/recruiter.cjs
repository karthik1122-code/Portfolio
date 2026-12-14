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
if(await p.locator('.engineer').count())break
await p.waitForTimeout(4000)
}
await p.waitForTimeout(4500)
await p.screenshot({path:'captures/hero'+width+'.jpg'})
console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelectorAll('.demo-links a').length]))
await p.locator('.proof button').click()
await p.getByText('RecoverFlow',{exact:true}).filter({visible:true}).first().waitFor()
await p.keyboard.press('Escape');await p.waitForTimeout(1200)
await p.locator('.quick button').click();await p.waitForTimeout(1800)
await p.screenshot({path:'captures/work'+width+'.jpg'})
}))}finally{await b.close()}
})()
