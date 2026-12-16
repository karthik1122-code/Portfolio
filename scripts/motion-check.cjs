const {chromium}=require('playwright-core')
require('fs').mkdirSync('captures',{recursive:true})
async function scan(browser,name,url,width) {
 const height=width<=390?844:820
 const page=await browser.newPage({viewport:{width,height},isMobile:width<=390,hasTouch:width<=390})
 const id=name+width
 const wait=ms=>page.waitForTimeout(ms)
 const shot=async label=>page.screenshot({path:'captures/'+id+'-'+label+'.jpg',quality:78,timeout:8000})
 const go=async y=>page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y)
 page.on('pageerror',e=>console.log(id,'error',e.message.slice(0,130)))
 page.on('response',r=>{if(r.status()>=400)console.log(id,r.status(),r.url().split('?')[0].slice(0,110))})
 try {
 page.setDefaultTimeout(6500)
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000})
 for(let n=0;n<22 && !await page.locator('.work-story').count();n++){await wait(4000);await page.reload({waitUntil:'domcontentloaded',timeout:30000})}
 await page.locator('.work-story').first().waitFor({state:'attached'})
 await wait(900);await shot('intro')
 await wait(4700);await shot('hero')
 console.log(id,await page.evaluate(()=>[document.title,innerWidth,document.body.scrollWidth,document.documentElement.scrollHeight]))
 await page.locator('.quick button').click()
 await wait(1600);await shot('work')
 if(await page.locator('.work-story').count()!==5)throw Error('Missing story')
 await page.locator('.browse-work button').click()
 await page.locator('.index-types button').last().waitFor()
 await wait(600);await shot('index')
 await page.locator('.index-types button').last().click();await wait(550);console.log(id,'labs',await page.locator('.entry').count())
 await page.keyboard.press('Escape'); await wait(300)
 for(const [i,row] of (await page.locator('.work-story').all()).entries()){
 const el=row.locator(i%2?'.story-actions button':'.project-window')
 await row.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
 await wait(1700)
 await shot('story'+i)
 const bounds=await row.evaluate(e=>[e.scrollWidth-e.clientWidth,document.body.scrollWidth-innerWidth,e.offsetHeight])
 console.log(id,i,bounds)
 if(bounds[0]>2||bounds[1]>2)throw Error('Story overflow')
 if(i===0&&width>390){await el.hover();await wait(900);await shot('hover')}

 await el.click({timeout:4000});await wait(1050);const study=await page.locator('#study-name').textContent({timeout:2000})
 console.log(id,'study',study,await page.evaluate(()=>{const d=document.querySelector('dialog[open]');return d.scrollWidth-d.clientWidth}))
 if(study!==(await row.locator('h3').innerText()).trim())throw Error('Wrong project');if(study==='DocuMind')await shot('study')
 await page.getByRole('tab',{name:'Architecture'}).click()
 await wait(600)
 const route=page.getByRole('list',{name:'Request path'})
 if(await route.locator('li').count()!==4)throw Error('missing architecture')
 if(study==='DocuMind'){await route.evaluate(e=>e.scrollIntoView({block:'center'}));await wait(600);await shot('route')}
 await page.getByRole('tab',{name:'Product UI'}).click()
 await page.keyboard.press('Escape');await wait(850)
 }
 await page.locator('.lab-stage').first().evaluate(e=>e.scrollIntoView({block:'center'}))
 await wait(1100);await shot('labs')
 await go(99999);await wait(1600);await shot('footer')
 await page.getByRole('button',{name:/Back to top/}).click()
 await wait(2000);if(await page.evaluate(()=>scrollY)>5)throw Error('back to top failed')
 }catch(e){process.exitCode=1;console.log(id,e.stack.slice(0,680))}finally{await page.close()}
}
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{await Promise.all([1280,390,360].map(width=>Promise.all(Object.entries({ku:'https://karthikuppari.vercel.app/'}).map(([name,url])=>scan(browser,name,url,width)))))}finally{await browser.close()}
})()
