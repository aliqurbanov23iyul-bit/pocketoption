import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{const p=await b.newPage({viewport:{width:1500,height:800},deviceScaleFactor:.55})
await p.goto('http://127.0.0.1:3228/')
await p.getByTestId('buy-btn').waitFor({timeout:5000})
await p.waitForTimeout(550)
await p.getByTestId('chart-workspace').screenshot({path:'summit.png',timeout:5000})}finally{await b.close()}
