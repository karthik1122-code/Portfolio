const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function check(b,w,quiet=false){
const p=await b.newPage({viewport:{width:w,height:w===390?844:900},isMobile:w===390,hasTouch:w===390,reducedMotion:quiet?'reduce':'no-preference'})
await p.goto('https://karthikuppari.vercel.app/')
await p.waitForTimeout(4600)
if(await p.locator('.more video,.poster').count()||await p.locator('.lab-still').count()!==2)throw Error('unexpected media')
const frames=[]
for(const y of [340,20,-260,340]){
 await p.locator('.more').evaluate((n,y)=>scrollBy(0,n.getBoundingClientRect().top-y),y)
 await p.waitForTimeout(1300)
 frames.push(await p.locator('.lab-still').evaluateAll(ns=>ns.map(n=>[getComputedStyle(n).clipPath,n.querySelector('img').naturalWidth,n.clientHeight])))
 await p.screenshot({path:'captures/'+w+'-'+quiet+'-'+y+'.jpg'})
}
console.log(w,quiet,JSON.stringify(frames))
if(frames.some(row=>row.some(c=>!c[1]||!c[2]))||w===1440&&!quiet&&frames[0][0][0]===frames[2][0][0])throw Error('lab state')
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([check(b,1440),check(b,390),check(b,1440,true)])}finally{await b.close()}})()
