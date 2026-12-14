import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{let p=await b.newPage({viewport:{width:1862,height:888}})
p.setDefaultTimeout(4000)
await p.goto('http://127.0.0.1:3228/')
await p.getByTestId('buy-btn').waitFor()
await p.waitForTimeout(500)
for(const side of ['Left','Right']){
let a=p.locator('[data-rail='+side+']')
console.log(await a.boundingBox())
await a.screenshot({path:side+'.png'})
let selector=await a.getAttribute('aria-label')
let toggle=p.locator('aside[aria-label="'+selector+'"] button').last()
await toggle.click();await p.waitForTimeout(300);console.log(await a.count());await toggle.click();await p.waitForTimeout(300);console.log(await a.count())
}}finally{await b.close()}
