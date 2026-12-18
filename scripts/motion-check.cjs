const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function visit(b,name,w){
const h=w===390?844:900,id=name+w
const p=await b.newPage({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,reducedMotion:'no-preference'})
const wait=t=>p.waitForTimeout(t),shot=l=>p.screenshot({path:'captures/'+id+'-'+l+'.jpg',quality:78})
const stats=[]
try{
await p.goto('https://'+name+'/',{waitUntil:'domcontentloaded',timeout:45000})
await wait(6500);await shot('hero');stats.push(await p.evaluate(()=>[document.documentElement.scrollWidth,getComputedStyle(document.querySelector('.more')).paddingTop,getComputedStyle(document.querySelector('.more a:last-child img')).filter]))
const ku=name.startsWith('karthik')
const steps=[]
for(let i of steps){
await p.mouse.move(2,2)
if(ku)await p.locator(i).first().evaluate(n=>n.scrollIntoView({block:'center'}))
else if(w>390&&name.startsWith('dennis')){for(let k=0;k<(i===0?24:4);k++){await p.mouse.wheel(0,220);await wait(42)}}else await p.mouse.wheel(0,Math.round(h*.74))
await wait(1250);await shot('s'+i)
if(w>390){
 await p.mouse.move(ku?350:505,430,{steps:6});await wait(850);await shot('h'+i)
 await p.mouse.move(ku?415:620,465,{steps:5});await wait(450);await shot('m'+i)
}
stats.push([i,await p.evaluate(()=>[scrollY,...Array.from(document.querySelectorAll('video')).filter(n=>!n.paused&&n.getBoundingClientRect().bottom>0&&n.getBoundingClientRect().top<innerHeight).map(n=>n.currentTime)])])
}
if(ku){
 const lab=p.locator('.more')
 await lab.evaluate(n=>scrollBy(0,n.getBoundingClientRect().top-(innerWidth>760?334:120)))
 await wait(1300)
 for(const [j,d] of [0,110,100,240,-450].entries()){
 if(d)await p.mouse.wheel(0,d)
 await wait(1150)
 await shot('lab'+j)
 stats.push(await p.locator('.lab-still img').evaluateAll(ns=>ns.map(n=>[n.currentSrc,n.naturalWidth,getComputedStyle(n.parentElement).clipPath,Math.round(n.getBoundingClientRect().top)])))
 }}
 for(let k=0;k<65;k++){await p.mouse.wheel(0,280);await wait(20)};await wait(2500);await shot('footer')
}catch(e){console.log(id,e.message.slice(0,200))}
fs.writeFileSync('captures/'+id+'.json',JSON.stringify(stats));await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});await Promise.all(['karthikuppari.vercel.app'].flatMap(n=>[1440,390].map(w=>visit(b,n,w))));await b.close()})()
