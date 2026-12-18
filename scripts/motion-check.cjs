const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390})
 const shot=name=>p.screenshot({path:'captures/'+width+name+'.jpg',quality:85})
 const wait=t=>p.waitForTimeout(t)
 await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'})
 await wait(6000)
 const entries=p.locator('.work-entry')
 if(await entries.count()!==8)throw Error('missing entries')
 const labs=entries.nth(4)
 const stats=[]
 const target=entries.nth(1).locator('.cover')
 const pos=[]
 for(const [j,f] of [0.77,0.5,0.23,0.77].entries()){
 await target.evaluate((n,f)=>{const r=n.getBoundingClientRect();window.scrollBy(0,r.top+r.height/2-innerHeight*f)},f)
 await wait(1550);await shot('motion'+j)
 pos.push(await target.evaluate(n=>[new DOMMatrix(getComputedStyle(n.querySelector('.print-travel')).transform).m42,n.querySelector('video').currentTime]))
 }
 stats.push(pos)
 if(pos[2][0]-pos[0][0]<10||Math.abs(pos[0][0]-pos[3][0])>4)throw Error('motion '+JSON.stringify(pos))
 if(width===390&&pos[1][1]===0)throw Error('touch playback '+JSON.stringify(pos))
 for(let i=0;i<8;i++){
 const entry=entries.nth(i)
 await entry.evaluate(n=>n.scrollIntoView({block:'center'}))
 await wait(1650)
 const frame=entry.locator('.cover')
 await frame.screenshot({path:'captures/'+width+'print'+i+'.jpg',quality:92})
 if(width===1440){await frame.hover();await wait(1100)}
 const result=await frame.evaluate(n=>[n.dataset.film,n.querySelector('video').currentTime,n.querySelector('img').naturalWidth,n.querySelector('.print-art')?.getBoundingClientRect().width])
 stats.push(result)
 await shot('hover'+i)
 await p.mouse.move(0,0)
 }
 stats.push(await p.evaluate(()=>[document.body.scrollWidth,...Array.from(document.querySelectorAll('.work-entry')).map(n=>[n.offsetWidth,n.querySelector('img').naturalWidth])]))
 fs.writeFileSync('captures/'+width+'.json',JSON.stringify(stats))
 await entries.first().locator('button').click();await wait(1300);await shot('case')
 await p.keyboard.press('Escape');await wait(1400)
 await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'});await wait(5500)
 for(const [slug,sel] of [['tinygpt','#facts dd'],['evalkit','#result .summary']]){
 const link=p.locator('.work-entry > a[href*="'+slug+'"]')
 if(width===390)await link.tap();else await link.click()
 await p.waitForSelector(sel,{timeout:15000})
 await wait(900)
 await shot(slug)
 fs.writeFileSync('captures/'+width+slug+'.txt',await p.locator(sel.split(' ')[0]).innerText())
 if(slug==='tinygpt'){await p.goBack({waitUntil:'domcontentloaded'});await wait(5400);await labs.evaluate(n=>n.scrollIntoView({block:'center'}));await wait(1300)}
 }
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([1440,390].map(w=>test(b,w)))}finally{await b.close()}})()
