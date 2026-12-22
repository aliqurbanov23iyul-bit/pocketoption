import {db,transaction,check,hash,audit} from '../server/db.mjs'
import {session} from '../server/auth.mjs'
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 try{
 check(req.method==='POST'&&req.headers.origin==='https://'+req.headers.host&&req.headers['content-type']==='application/json','Origin',403)
 const {id,text}=req.body||{}
 check(typeof id==='string'&&/^[0-9a-f-]{36}$/.test(id)&&typeof text==='string'&&text.trim()&&text.length<=3000)
 const rows=await transaction(async q=>{
 const u=await session(q,{token:hash(req.cookies?.['__Host-qt-admin']||''),ip:req.headers['x-real-ip']||'—'},true)
 check(u,'Giriş tələb olunur',401)
 const [tg]=await q("select data from qt_events where kind='telegram'")
 check(process.env.TELEGRAM_PAUSED !== '1','Bot müvəqqəti dayandırılıb',503)
 check(tg?.data.connected&&process.env.TELEGRAM_BOT_TOKEN,'Bot bağlıdır')
 const added=await q('insert into qt_tg_batches(id,creator,body) values($1,$2,$3) on conflict do nothing returning id',id,u.name,text)
 if(added.length){
 await q('insert into qt_tg_delivery(batch,chat_id) select $1,chat_id from qt_tg_subscribers',id)
 await audit(q,u,'Telegram',id,'Abunəçilərə test mesajı',text.slice(0,160))
 }else check((await q('select id from qt_tg_batches where id=$1 and creator=$2 and body=$3',id,u.name,text)).length)
 return q("update qt_tg_delivery set state='sending' where batch=$1 and chat_id in (select chat_id from qt_tg_delivery where batch=$1 and state='pending' limit 10) returning chat_id",id)
 })
 for(const x of rows){
 const [current]= (await db.query("select 1 from qt_tg_delivery where batch=$1 and chat_id=$2 and state='sending'",[id,x.chat_id])).rows
 if(!current)continue
 let sent=false
 try{
 const result=await fetch('https://api.telegram.org/bot'+process.env.TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:x.chat_id,text:'[QT · Simulyasiya]\n'+text+'\n\nAbunəlikdən çıxmaq üçün /stop'}),signal:AbortSignal.timeout(4500)})
 sent=(await result.json()).ok===true
 }catch{}
 await transaction(q=>q('update qt_tg_delivery set state=$3 where batch=$1 and chat_id=$2',id,x.chat_id,sent?'sent':'failed'))
 }
 const [stats]=await transaction(q=>q("select count(*) filter(where state='sent')::int as sent,count(*) filter(where state='failed')::int as failed,count(*) filter(where state='pending')::int as pending,count(*) filter(where state='sending')::int as unknown from qt_tg_delivery where batch=$1",id))
 res.json(stats)
 }catch(e){res.status(e.status||500).json({error:e.status?e.message:'Göndəriş xətası'})}
}

