const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function run(b,w,reduce=false){
const p=await b.newPage({viewport:{width:w,height:w===390?844:900},isMobile:w===390,hasTouch:w===390,reducedMotion:reduce?'reduce':'no-preference'})
p.setDefaultTimeout(4200)
p.on('pageerror',e=>console.log('ERROR',e.message))
await p.goto('https://karthikuppari.vercel.app/')
const wait=ms=>p.waitForTimeout(ms)
await wait(4600)
await p.screenshot({path:'captures/'+w+'-hero.jpg'})
const cards=await p.locator('.exhibit').all()
if(cards.length!==11)throw Error('card count '+cards.length)
for(const [i,c] of cards.entries()){
 const slug=await c.getAttribute('data-film')
 await c.evaluate(n=>n.scrollIntoView({block:'center'}))
 await wait(1100)
 try{
 if(!reduce) await c.screenshot({path:"captures/"+w+"-crop"+i+".jpg"})
 if(w!==390)await c.hover()
 await wait(800)
 const result=await c.evaluate(n=>{
 const v=n.querySelector('video'),r=n.getBoundingClientRect()
 return [Math.round(r.width),Math.round(r.height),Math.min(...Array.from(n.querySelectorAll('img')).filter(x=>x.offsetWidth).map(x=>x.naturalWidth)),v.currentTime,v.paused,document.documentElement.scrollWidth]})
 console.log('CHECK',w,reduce,slug,...result)
 if(!reduce)await p.screenshot({path:'captures/'+w+'-'+i+'.jpg'})
 if(result[1]<100||!result[2]||result[5]>w||((w===390||reduce)?!result[4]:!result[3]))process.exitCode=1
 await p.mouse.move(1,1);await wait(120)
 if(!await c.locator('video').evaluate(v=>v.paused))throw Error('did not pause')
 }catch(e){console.log('ERROR',slug,e.message.slice(0,120));process.exitCode=1}
}
await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([run(b,1440),run(b,390),run(b,1440,true)])}finally{await b.close()}})()
