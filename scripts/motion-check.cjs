const {chromium}=require('playwright-core')
require('fs').mkdirSync('captures',{recursive:true})
async function scan(browser,name,url,width) {
 const height=width===390?844:820
 const page=await browser.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390})
 const id=name+width
 const wait=ms=>page.waitForTimeout(ms)
 const shot=async label=>page.screenshot({path:'captures/'+id+'-'+label+'.jpg',quality:78,timeout:8000})
 const go=async y=>page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y)
 page.on('pageerror',e=>console.log(id,'error',e.message.slice(0,130)))
 page.on('response',r=>{if(r.status()>=400)console.log(id,r.status(),r.url().split('?')[0].slice(0,110))})
 try {
 page.setDefaultTimeout(6500)
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000})
 if(name==='ku')for(let n=0;n<28 && !await page.locator('.copy-contact').count();n++){await wait(4000);await page.reload({waitUntil:'domcontentloaded',timeout:30000})}
 if(name==='ku')await page.locator('.copy-contact').waitFor({state:'attached'})
 await wait(900);await shot('intro')
 await wait(4700);await shot('hero')
 console.log(id,await page.evaluate(()=>[document.title,innerWidth,document.body.scrollWidth,document.documentElement.scrollHeight]))
 await page.mouse.move(230,400)
 for(let i=0;i<12;i++){await page.mouse.wheel(0,115);await wait(45)};await wait(1900);await shot('work')
 if(name==='ku'){
 for(const selector of ['.print','.lab-stage','.bio','.record','.skill-line']){
 const el=page.locator(selector).first()
 await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
 await wait(1050)
 if(width>390)await el.hover({timeout:3000}).catch(()=>{})
 await wait(700);await shot(selector.slice(1));if(selector==='.print')console.log(id,'video',await el.evaluate(e=>Array.from(e.querySelectorAll('video'),v=>[v.paused,v.currentTime])))
 }
 }
 if(name==='ds'&&width>390){
 for(let i=0;i<10;i++){await page.mouse.wheel(0,100);await wait(50)}
 await wait(1600);await shot('work')
 }
 if(name==='ds')for(let i=0;i<50;i++){await page.mouse.wheel(0,240);await wait(30)}
 await page.mouse.wheel(0,60000);await go(99999);await wait(2600)
 for(const [i,offset] of [0,170,415,580,780,580,415,170,0].entries()){
 await go(await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight)-offset)
 await wait(420)
 if([0,2,4].includes(i))await shot('bottom'+i)
 if(name==='ku')console.log(id,offset,await page.evaluate(()=>[scrollY,...['.terminal','.signature','.footerlinks'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top)),getComputedStyle(document.querySelector('.signature .ink')).clipPath]))
 }
 if(name==='ku'){
 const copy=page.locator('.copy-contact')
 await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(url).origin})
 if(width===390)await copy.tap();else await copy.click()
 await wait(550);await shot('copied')
 if(!((await copy.innerText()).includes('Copied'))||await page.evaluate(async()=>await navigator.clipboard.readText()!==document.querySelector('.address a').textContent))throw Error('copy failed')
 console.log(id,'copy passed',await page.evaluate(()=>[document.body.scrollWidth,document.querySelector('.terminal h2').getBoundingClientRect().top]))
 await page.getByRole('button',{name:/Back to top/}).click({timeout:3000})
 await wait(580);await shot('transition');await wait(1300)
 console.log(id,'top',await page.evaluate(()=>scrollY))
 await page.locator('.work-stack').click({timeout:3500});await wait(950)
 if(await page.locator('#study-name').innerText()!=='RecoverFlow')throw Error('featured project mismatch')
 await page.keyboard.press('Escape');await wait(950)
 await page.locator('.browse-work button').click()
 await page.locator('.index-types button').last().waitFor()
 await wait(600);await shot('index')
 await page.locator('.index-types button').last().click();await wait(550);console.log(id,'labs',await page.locator('.entry').count())
 await page.keyboard.press('Escape'); await wait(300)
 for(const el of await page.locator('.print,.more button').all()){
 await el.click({timeout:4000});await wait(1050);const study=await page.locator('#study-name').textContent({timeout:2000})
 console.log(id,'study',study,await page.evaluate(()=>{const d=document.querySelector('dialog[open]');return d.scrollWidth-d.clientWidth}))
 if(study==='DocuMind')await shot('study')
 await page.getByRole('tab',{name:'Architecture'}).click()
 await wait(600)
 const route=page.getByRole('list',{name:'Request path'})
 if(await route.locator('li').count()!==4)throw Error('missing architecture')
 if(study==='DocuMind'){await route.evaluate(e=>e.scrollIntoView({block:'center'}));await wait(600);await shot('route')}
 await page.getByRole('tab',{name:'Product UI'}).click()
 await page.keyboard.press('Escape');await wait(850)
 }
 for(const lab of ['tinygpt','evalkit']){
 await page.goto(url+'labs/'+lab+'/');await wait(1200)
 await page.locator(lab==='tinygpt'?'#step':'#swap').click({timeout:3500});await wait(600);await shot(lab)
 console.log(id,lab,await page.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#count,.summary strong')?.textContent]))
 }
 for(const path of ['projects','about','labs/','contact','projects/documind','skills','stage']){
 const res=await page.goto(url+path);await wait(1400);console.log(id,path,res.status(),page.url(),await page.title())
 }
 }
 }catch(e){process.exitCode=1;console.log(id,e.stack.slice(0,680))}finally{await page.close()}
}
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{await Promise.all([1280,390].map(width=>Promise.all(Object.entries({ku:'https://karthikuppari.vercel.app/',ds:'https://dennissnellenberg.com/',rs:'https://rekhchandsahu.com/'}).map(([name,url])=>scan(browser,name,url,width)))))}finally{await browser.close()}
})()
