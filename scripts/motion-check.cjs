const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
const urls=['https://cognispace-sigma.vercel.app','https://recoverflow-ten.vercel.app/app.html','https://documind-opal-alpha.vercel.app/app','https://agentgate-lake.vercel.app','https://spendlog-e525.onrender.com',...['labs/tinygpt/','labs/evalkit/','#play'].map(u=>'https://karthikuppari.vercel.app/'+u)]
async function test(b,url,i){
const p=await b.newPage({reducedMotion:'reduce'});p.setDefaultTimeout(9000)
const logs=[]
p.on('pageerror',e=>logs.push(e.message))
p.on('response',r=>{if(r.status()>=400||['xhr','fetch'].includes(r.request().resourceType()))logs.push([r.status(),new URL(r.url()).pathname])})
const text=()=>p.locator('body').innerText(),wait=ms=>p.waitForTimeout(ms)
let first=''
try{
 await p.goto(url,{timeout:65000,waitUntil:'domcontentloaded'});await wait(3200)
 first=await text()
 if(i===0||i===4){
 const demo=p.locator('button:visible,a:visible').filter({hasText:/demo|guest|try free/i}).first()
 if(await demo.count())await demo.click()
 }
 if(i===2){await p.fill('#q','How can I tell if response headers have been sent?');await p.click('#go')}
 if(i===3)await p.click('#send')
 if(i===5)await p.click('#generate')
 if(i===6)await p.click('#swap')
 if(i===7){const button=p.locator('dialog button').filter({hasText:/search|retrieve|run/i}).first();if(await button.count())await button.click()}
 await wait(5000)
}catch(e){logs.push(e.message.slice(0,120))}
const last=await text()
fs.writeFileSync('captures/'+i+'.json',JSON.stringify({first,last,logs,url:p.url()}))
await p.screenshot({path:'captures/'+i+'.jpg'})
await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all(urls.map((u,i)=>test(b,u,i)))}finally{await b.close()}})()
