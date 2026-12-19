const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{await Promise.all([1440,390].map(async width=>{
const height=width===390?844:900
const p=await b.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
const selectors=['.hx-claim em','.browse-work > span','.research-list > h3','.manifesto h2','#story-title','#experience-title','.sheet h3','#skills-title','.terminal h2']
await p.addInitScript(list=>{
 window.hits={}
 function frame(){
 for(const s of list){
 const el=document.querySelector(s)
 if(el && /rgba?\((142|37),/.test(getComputedStyle(el).textShadow))window.hits[s]=true
 }
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
},selectors)
await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'})
await p.waitForTimeout(5800)
const data=[]
for(const [i,s] of selectors.entries()){
 if(i)await p.locator(s).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await p.waitForTimeout(800)
 data.push(await p.locator(s).first().evaluate(el=>[el.innerText,getComputedStyle(el).textShadow,document.body.scrollWidth]))
 if([1,6,8].includes(i))await p.screenshot({path:'captures/'+width+'-'+i+'.jpg'})
}
const hits=await p.evaluate(()=>window.hits)
await p.emulateMedia({reducedMotion:'reduce'})
await p.reload({waitUntil:'domcontentloaded'})
await p.waitForTimeout(1500)
for(const s of selectors){
 await p.locator(s).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await p.waitForTimeout(400)
}
const reduced=await p.evaluate(()=>window.hits)
fs.writeFileSync('captures/'+width+'.json',JSON.stringify({errors,data,hits,reduced}))
}))}finally{await b.close()}
})()
