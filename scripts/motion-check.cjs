const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function visit(b,name,w){
const h=w===390?844:900,id=name+w
const p=await b.newPage({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,reducedMotion:'no-preference'})
const wait=t=>p.waitForTimeout(t),shot=l=>p.screenshot({path:'captures/'+id+'-'+l+'.jpg',quality:78})
const stats=[]
try{
await p.goto('https://'+name+'/',{waitUntil:'domcontentloaded',timeout:45000})
await wait(6500);await shot('hero')
const ku=name.startsWith('karthik')
const steps=ku?['.fx','.work-story','.more','.systems','.skills']:Array.from({length:12},(_,i)=>i)
for(let i of steps){
await p.mouse.move(2,2)
if(ku)await p.locator(i).first().evaluate(n=>n.scrollIntoView({block:'center'}))
else for(let k=0;k<(i===0?24:4);k++){await p.mouse.wheel(0,220);await wait(42)}
await wait(800);await shot('s'+i)
if(w>390){
 await p.mouse.move(ku?350:505,430,{steps:6});await wait(550);await shot('h'+i)
 await p.mouse.move(ku?415:620,465,{steps:5});await wait(450);await shot('m'+i)
}
stats.push([i,await p.evaluate(()=>[scrollY,...Array.from(document.querySelectorAll('video')).filter(n=>!n.paused&&n.getBoundingClientRect().bottom>0&&n.getBoundingClientRect().top<innerHeight).map(n=>n.currentTime)])])
}
for(let k=0;k<70;k++){await p.mouse.wheel(0,240);await wait(32)};await wait(2500);await shot('footer')
}catch(e){console.log(id,e.message.slice(0,200))}
fs.writeFileSync('captures/'+id+'.json',JSON.stringify(stats));await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});await Promise.all(['dennissnellenberg.com'].flatMap(n=>[1440].map(w=>visit(b,n,w))));await b.close()})()
