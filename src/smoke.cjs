const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve('docs/index.html')).href
;(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await br.newPage({viewport:{width:1370,height:910},reducedMotion:'reduce'})
 page.setDefaultTimeout(2200)
 page.on('pageerror',e=>console.log('err',e.stack));page.on('console',msg=>{if(msg.type()==='error')console.log('CONSOLE',msg.text().slice(0,300))})
 await page.goto(url); await page.waitForTimeout(100)
 await page.screenshot({path:"preview.png"})
 console.log(await page.locator('.paper').count(),await page.title())
 for(let h of ['paper-08','paper-19','p1','p6','handoff','map','framework','cup','notes','pair-a9-b3','shelf']){
 await page.evaluate(x=>location.hash=x,h);await page.waitForTimeout(110);console.log(h,await page.evaluate(()=>[document.title,document.querySelector('iframe')?.contentDocument?.querySelector('h1')?.innerText||document.querySelector('h1')?.innerText,document.querySelector('iframe')?.contentWindow?.inside]))
 }
 }finally{await br.close()}
})()
