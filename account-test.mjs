import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const target=process.env.SHOTS||'account-shots'
mkdirSync(target,{recursive:true})
const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
const p=await b.newPage({viewport:{width:1363,height:936}})
const errors=[],q=s=>p.locator(s),tap=async s=>q(s).first().click(),wait=ms=>p.waitForTimeout(ms)
const snap=async n=>{await wait(360);await p.screenshot({path:target+'/'+n+'.jpg',quality:85});console.log(n)}
const name=async n=>p.getByRole('button',{name:n,exact:n!=='Dəstək'}).first().click()
const tab=async i=>q('.fm-tabs button').nth(i).click()
const measure=async s=>{let r=await q(s).first().boundingBox();console.log(s,r);return r}
p.setDefaultTimeout(12500)
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:3228/'))errors.push(r.url())})
try{
await p.goto('http://127.0.0.1:3228/',{timeout:45000});await p.getByTestId('buy-btn').waitFor();await p.evaluate(()=>document.fonts.ready)
await snap('00-closed')
await tap('[data-photo]');await snap('01-profile');assert.equal((await measure('.pm')).width,440)
await name('Balansı gizlət');await snap('02-mask');assert.match(await p.getByTestId('virtual-balance').innerText(),/••/);await name('Balansı göstər')
for(const [i,s] of ['Tərəqqiniz','Bugünkü Statistika','Azərbaycan'].entries()){await name(s);await snap('03-fold'+i);await name(s)}
for(const s of ['Başlanğıc','Doğrulama','Dəstək']){await name(s);await snap('04-'+s);await name('Geri')}
await name('Parametrlər');await snap('05-settings')
for(let i=0;i<7;i++){await q('.pm-setting').nth(i).click();await snap('06-setting'+i);if(i===0){await q('.pm-scroll').evaluate(e=>e.scrollTop=e.scrollHeight);await snap('07-languages-bottom')}
if(i===3){await tap('.pm-switch');assert.equal(await q('.pm-switch').first().getAttribute('aria-checked'),'true')}
if(i===6){await tap('.pm-switch');await tap('.pm-switch')}
await name('Geri')}
await name('Profil panelini bağla');await wait(400)
await name('Maliyyə');await snap('08-finance');assert.equal((await measure('.fm-menu button')).width,340)
await q('.fm-menu button').first().hover();await snap('09-hover')
await tap('.fm-menu button');await snap('10-deposit');await measure('.fm-tile')
await q('.fm-tile').first().hover();await wait(350);assert.equal(await q('.fm-tile').first().evaluate(e=>getComputedStyle(e).borderColor),'rgb(0, 154, 249)')
for(let i=0;i<2;i++){await q('.fm-network>button').nth(i).click();await snap('11-network'+i);await q('.fm-network>button').nth(i).click()}
assert.equal(new Set(await q('.fm-tile').evaluateAll(a=>a.map(e=>e.dataset.method))).size,54)
await tap('[title="Siyahı şəklində"]');await q('.fm-tools input').fill('Bitcoin');await snap('12-search')
await tap('[data-method="37"]');await snap('13-detail');await q('.fm-input input').first().fill('-1');assert(await q('.fm-primary').isDisabled());await q('.fm-input input').first().fill('100');await tap('.fm-primary');await snap('14-process');await q('.fm-empty .lucide-copy-check').waitFor();await snap('15-result')
await tab(1);await snap('16-safe');await tab(2);await snap('17-withdraw');await tap('.fm-link');await snap('18-locked');await tap('.fm-link');await q('.fm-input input').fill('90');await tap('.fm-primary');await q('.fm-empty .lucide-copy-check').waitFor()
await tab(3);await snap('19-history');assert.equal(await q('tbody tr').count(),2)
for(let i=0;i<4;i++){await q('.fm-filters>button').nth(i).click();assert.equal(await q('tbody tr').count(),[1,1,0,2][i])}
await tap('.fm-filters [aria-expanded]');await snap('20-calendar');await name('Bu gün');await name('Tətbiq edin')
await tab(4);for(let i=0;i<3;i++){await q('.fm-filters>button').nth(i).click();await snap('21-cash'+i)}
await tab(5);await snap('22-promo');await q('.fm-promo input').fill('DEMO');await name('Yoxlayın')
await tap('.fm-top>button:last-child');await wait(300)
for(const width of [390,768,1861]){await p.setViewportSize({width,height:width===390?844:883});await tap('[data-photo]');await snap('23-profile'+width);await tap('.pm-balance button');await wait(400);await snap('24-deposit'+width);assert(await q('.fm-page').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await tap('.fm-top>button:last-child');await wait(300)}
console.log(errors);assert.deepEqual(errors,[])
}finally{console.log('errors',errors);await b.close()}
