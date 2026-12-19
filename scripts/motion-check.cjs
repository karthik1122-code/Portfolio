const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function run(b,width,ref){
 const height=width===390?844:900,id=(ref?'ref':'ku')+width
 const p=await b.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390})
 const log=[],wait=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'captures/'+id+n+'.jpg',quality:86})
 p.on('pageerror',e=>log.push(e.message.slice(0,120)))
 p.on('console',m=>{if(m.type()==='error')log.push(m.text().slice(0,120))})
 p.on('response',r=>{if(r.status()>=400)log.push([r.status(),r.url().split('?')[0]])})
 try{
 await p.goto(ref?'https://rekhchandsahu.com/':'https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'})
 for(let i=0;i<0;i++){await wait(i?310:2400);await shot('opening'+i)}
 await wait(7000);await shot('hero')
 const points=ref?['.case-card','.case-card-title','#more-projects-title','#home-about-title','footer']:['.browse-work','.work-name','.research-list h3','#story-title','#experience-title','#skills-title','footer.terminal']
 for(const [i,s] of points.entries()){
 const n=p.locator(s).first()
 if(!await n.count())continue
 await n.evaluate(el=>window.scrollBy({top:el.getBoundingClientRect().top-innerHeight*.28,behavior:'instant'}))
 await wait(225);await shot(i+'mid');await wait(1050);await shot(i+'end')
 log.push(await n.evaluate(el=>[el.innerText.slice(0,32),document.body.scrollWidth,Math.round(el.getBoundingClientRect().top)]))
 }
 await p.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await wait(1000);await shot('end')
 if(!ref){
 log.push(await p.locator(".hx-figures").ariaSnapshot(),await p.locator(".hx-lede").ariaSnapshot(),await p.getByRole("heading").allTextContents())
 const paths=await p.evaluate(()=>[...new Set([...document.links].filter(a=>a.origin===location.origin).map(a=>a.pathname))])
 for(const path of paths){const r=await p.request.get(new URL(path,p.url()).href);log.push([path,r.status()])}
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 log.push(await p.evaluate(async()=> (await axe.run({runOnly:['wcag2a','wcag2aa','wcag21aa']})).violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary.slice(0,185)])])))
 await p.emulateMedia({reducedMotion:"reduce"});await wait(900)
 log.push(await p.evaluate(async()=> (await axe.run({runOnly:['wcag2a','wcag2aa','wcag21aa']})).violations.map(v=>[v.id,v.nodes.length])))
 }
 }catch(e){log.push(e.message.slice(0,220))}
 fs.writeFileSync('captures/'+id+'.json',JSON.stringify(log));await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{for(const ref of [false])await Promise.all([390,1440].map(w=>run(b,w,ref)))}finally{await b.close()}})()
