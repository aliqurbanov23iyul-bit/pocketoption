import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('http://127.0.0.1:3228/')
await p.getByTestId('buy-btn').waitFor({timeout:5500});await p.evaluate(()=>document.fonts.ready)
for(const [width,height] of [[1861,883],[1275,686],[375,812],[1024,768]]){await p.setViewportSize({width,height});await p.waitForTimeout(420);await p.mouse.move(4,300)
console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.body.scrollHeight,...['canvas','[data-testid=buy-btn]','[data-testid=asset-switcher-btn]'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height]})]))
await p.screenshot({path:'po'+width+'.png'})}
}finally{await b.close()}
