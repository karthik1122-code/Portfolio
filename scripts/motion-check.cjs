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
const scroll=async(s,y=140)=>{await loc(s).evaluate((n,y)=>scrollBy(0,n.getBoundingClientRect().top-y),y);await wait(1300)}
const band=loc('.history-band > div')
const read=()=>band.evaluate(n=>getComputedStyle(n).transform)
const folder=loc('.hx-folder')
const pos=()=>folder.evaluate(n=>n.getBoundingClientRect().top)
const y=await pos();await wait(650)
const y2=await pos()
console.log('FLOAT',id,y,y2)
if(quiet?y!==y2:y===y2)throw Error('folder motion')
if(!mobile&&!quiet){
 const insert=loc('.hx-folder figure')
 const angle=()=>insert.evaluate(n=>getComputedStyle(n).transform)
 const initial=await angle()
 await folder.hover();await wait(700)
 if(initial===await angle())throw Error('folder hover')
 await shot('fan');await p.mouse.move(2,2)
}
if(!quiet){
 await scroll('.history-band',300)
 const before=await read()
 await wait(650)
 console.log('AUTO',id,before,await read(),await loc('.history-band em').evaluate(n=>getComputedStyle(n).color))
 if(before===await read()) throw Error('stationary band')
 await shot('marquee')
}
if(!mobile&&!quiet){
 await scroll('.history-band',710)
 const start=await read()
 await p.mouse.wheel(0,550);await wait(1700);const mid=await read()
 await p.mouse.wheel(0,600);await wait(1700);const end=await read()
 await p.mouse.wheel(0,-570);await wait(1700)
 console.log('WHEEL',start,mid,end,await read())
}
for(const s of ['.fx','.work-story','.systems','.architecture','.history','.skills','.terminal']){
 await scroll(s); await shot(s.slice(1))
 if(s==='.fx'){
   const art=loc('.fx-art img')
   const src=await art.getAttribute('src')
   for(const action of ['Next','Previous']){
     const button=loc('button[aria-label="'+action+' project"]')
     if(mobile)await button.tap();else await button.click()
     await wait(550)
     if(!await art.evaluate(n=>n.naturalWidth>0)||((src===await art.getAttribute('src'))!==(action==='Previous')))throw Error('featured '+action)
   }
 }
}
if(!mobile){
 await scroll('.skills')
 await loc('.skill-line').hover();await wait(600)
 await shot('hover')
 for(const row of await p.locator('.skill-line').all()){
   await row.hover()
   await wait(360)
   const slug=await row.getAttribute('data-preview')
   const match=await p.locator('.world .peek').evaluate((n,slug)=>{
     const img=n.querySelector('[data-cover="'+slug+'"]')
     return n.dataset.shown==='true'&&img.naturalWidth>0&&Number(getComputedStyle(img).opacity)>.9
   },slug)
   if(match===quiet)throw Error('skill preview '+slug)
 }
 console.log('HOVER',await loc('.peek').evaluate(n=>[n.getBoundingClientRect().toJSON(),getComputedStyle(n).opacity]))
 if(!quiet){await scroll(".history-band",300);await shot("marquee")}
 console.log(id,'preview',await loc('.peek').getAttribute('data-shown'),'band',await read())
}
await p.mouse.move(1,1)
await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
const report=await p.evaluate(async()=>{
const sizes={},tiny=[]
for(const e of document.querySelectorAll('body *')){
 const r=e.getBoundingClientRect()
 if(!r.width||!r.height||getComputedStyle(e).visibility==='hidden')continue
 if(e.matches('a,button,summary')&&(r.width<43.9||r.height<43.9))tiny.push([e.className,e.innerText.slice(0,24),Math.round(r.width),Math.round(r.height)])
 if([...e.childNodes].some(t=>t.nodeType===3&&t.textContent.trim())){
 const size=getComputedStyle(e).fontSize
 const key=(e.closest('[class]')?.className||'')+' '+e.tagName+' '+e.innerText.slice(0,12)
 ;(sizes[size]??=new Set()).add(key)
 }}
const ax=await axe.run({runOnly:['color-contrast']})
return [document.documentElement.scrollWidth,tiny,Object.fromEntries(Object.entries(sizes).map(([k,v])=>[k,[...v].slice(0,15)])),ax.violations.flatMap(v=>v.nodes.map(n=>[n.target,n.failureSummary]))]})
fs.writeFileSync('captures/'+id+'.json',JSON.stringify(report))
console.log(id,report[0],report[1].length,Object.keys(report[2]).length,report[3].length)
await p.keyboard.press('Control+k');await wait(650)
if(!mobile)await loc('.entry').hover()
await wait(550);await shot('index')
if(!mobile&&!quiet){
 await loc('.directory input').fill('tinygpt')
 await p.mouse.move(1,1); await loc('.entry').hover();await wait(500)
 await shot('filtered')
 if(await loc('.directory .peek').getAttribute('data-shown')!=='true')throw Error('filtered preview')
}
if(errors.length)throw Error(errors.join(' '))
if(report[0]!==width||report[1].length||report[3].length)throw Error('responsive checks failed')
}
Promise.all([1440,390,1440,390].map(async(w,i)=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await scan(b,w,i>=2)}finally{await b.close()}})).catch(e=>{console.error(e);process.exitCode=1})
