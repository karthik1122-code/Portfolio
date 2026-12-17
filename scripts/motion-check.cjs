const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function scan(b,width,quiet=false){
const mobile=width===390,id=width+(quiet?'-quiet':'')
const p=await b.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:quiet?'reduce':'no-preference'})
p.setDefaultTimeout(4000)
const wait=ms=>p.waitForTimeout(ms),shot=k=>p.screenshot({path:'captures/'+id+'-'+k+'.jpg',quality:82})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
const r=await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'})
if(!r.ok()||!p.url().startsWith('https://karthikuppari.vercel.app/'))throw Error(p.url())
console.log('LIVE',p.url(),id,r.status())
await p.evaluate(()=>{
window.trace=[]
const measure=()=>{
 const el=document.querySelector('.hx-claim em')
 if(el)window.trace.push([getComputedStyle(el).transform,getComputedStyle(el.closest('b')).transform,getComputedStyle(document.querySelector('.opening-panels i')).transform])
 if(window.trace.length<360)requestAnimationFrame(measure)
}
measure()
})
await wait(5500)
const frames=await p.evaluate(()=>[0,1,2].map(i=>new Set(window.trace.map(t=>t[i])).size))
console.log('JITTER LIFT CURTAIN',id,frames)
if(frames.some(v=>quiet?v>1:v<2))throw Error('opening motion '+frames)
await shot('hero')
const loc=s=>p.locator(s).first()
const report=await p.evaluate(()=>({
 folder:!!document.querySelector('.hx-folder'),
 width:document.documentElement.scrollWidth,
 headline:document.querySelector('.hx-claim').innerText,
 bottom:document.querySelector('.hx-figures').getBoundingClientRect().bottom,
 overflow:[...document.querySelectorAll('.hx-claim b,.hx-figures,.hx-pills')].some(el=>el.getBoundingClientRect().right>innerWidth+1)
}))
console.log('HERO',id,JSON.stringify(report))
if(errors.length||report.folder||report.width!==width||report.overflow||!report.headline.includes('numbers hold up'))throw Error('hero check failed '+errors)
}
Promise.all([1440,390,1440,390].map(async(w,i)=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await scan(b,w,i>=2)}finally{await b.close()}})).catch(e=>{console.error(e);process.exitCode=1})
