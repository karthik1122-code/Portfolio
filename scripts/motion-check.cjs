const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{await Promise.all([1440,390].map(async width=>{
const height=width===390?844:900
const p=await b.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'})
await p.waitForTimeout(5300)
const data=[]
for(const [i,f] of [1.1,.82,.35,-2,.82,1.1,-2].entries()){
await p.evaluate(f=>window.scrollBy({top:document.querySelector('footer.terminal').getBoundingClientRect().top-innerHeight*f,behavior:'instant'}),f)
await p.waitForTimeout(430)
data.push(await p.evaluate(()=>[scrollY,document.body.scrollWidth,...['.terminal h2 b','.closemark span','.terminal .address','.footerlinks'].map(s=>getComputedStyle(document.querySelector(s)).opacity)]))
if([2,3,4].includes(i))await p.screenshot({path:'captures/'+width+'-'+i+'.jpg'})
}
fs.writeFileSync('captures/'+width+'.json',JSON.stringify({errors,data}))
}))}finally{await b.close()}
})()
