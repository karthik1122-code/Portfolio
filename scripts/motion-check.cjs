const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390})
 const shot=name=>p.screenshot({path:'captures/'+width+name+'.jpg',quality:85})
 const wait=t=>p.waitForTimeout(t)
 await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'})
 await wait(6000)
 const labs=p.locator('.more')
 await labs.evaluate(n=>n.scrollIntoView({block:'center'}));await wait(170);await shot('opening');await wait(1500)
 if(await labs.locator('.project-letter').count()!==14)throw Error('lab letters missing')
 if(width===1440){
 await labs.locator('a').first().hover()
 await wait(90)
 await shot('jitter')
 await p.mouse.move(0,0)
 await wait(700)
 }
 await shot('start')
 await p.mouse.wheel(0,1000);await wait(1600)
 await labs.evaluate(n=>n.scrollIntoView({block:'center'}))
 await wait(165);await shot('return');await wait(1500)
 if(await labs.locator('.lab-arrow').count()!==2)throw Error('missing arrows')
 await shot('back')
 for(const [slug,sel] of [['tinygpt','#facts dd'],['evalkit','#result .summary']]){
 const link=p.locator('.more a[href*="'+slug+'"]')
 if(width===390)await link.tap();else await link.click()
 await p.waitForSelector(sel,{timeout:15000})
 await wait(900)
 await shot(slug)
 fs.writeFileSync('captures/'+width+slug+'.txt',await p.locator(sel.split(' ')[0]).innerText())
 if(slug==='tinygpt'){await p.goBack({waitUntil:'domcontentloaded'});await wait(5400);await labs.evaluate(n=>n.scrollIntoView({block:'center'}));await wait(1300)}
 }
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([1440,390].map(w=>test(b,w)))}finally{await b.close()}})()
