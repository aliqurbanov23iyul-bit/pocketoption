import {createHmac,timingSafeEqual} from 'node:crypto'
import {transaction} from '../server/db.mjs'
export const secretFor=token=>createHmac('sha256',token).update('qt-telegram-webhook-v1').digest('hex')
export async function reply(message,q){
 const id=String(message.chat.id)
 const cmd=(message.text||'').trim().split(/[@\s]/)[0].toLowerCase()
 if(cmd==='/stop'){
 await q('delete from qt_tg_subscribers where chat_id=$1',id)
 return 'Abunəlik dayandırıldı. Yenidən qoşulmaq üçün /subscribe yazın.'
 }
 const [cfg]=await q("select data from qt_events where kind='telegram'")
 if(!cfg?.data.connected)return 'Bot müvəqqəti dayandırılıb.'
 if(cmd==='/subscribe'){
 await q('insert into qt_tg_subscribers(chat_id) values($1) on conflict do nothing',id)
 return 'QT simulyatorunun test bildirişlərinə abunə oldunuz. Dayandırmaq üçün /stop yazın.'
 }
 if(cmd==='/test')return '✅ Bot işləyir. Bu, sınaq mesajıdır.'
 if(cmd==='/status')return (await q('select 1 from qt_tg_subscribers where chat_id=$1',id)).length?'Abunəlik aktivdir. /stop':'Abunə deyilsiniz. /subscribe'
 return ['Salam! QT simulyatoruna xoş gəldiniz.','Real pul istifadə edilmir.','/test — botu yoxla','/subscribe — test bildirişlərinə abunə ol','/status — abunəliyi yoxla','/stop — abunəlikdən çıx'].join('\n')
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const token=process.env.TELEGRAM_BOT_TOKEN
 const key=Buffer.from(req.headers['x-telegram-bot-api-secret-token']||'')
 if(req.method!=='POST'||!token||key.length!==64||!timingSafeEqual(key,Buffer.from(secretFor(token))))return res.status(403).end()
 const {update_id,message:m}=req.body||{}
 if(!Number.isSafeInteger(update_id)||m?.chat?.type!=='private'||!Number.isSafeInteger(m.chat.id)||m.from?.id!==m.chat.id||m.from?.is_bot||!m.text||m.date*1000<Date.now()-300000)return res.status(200).end()
 const text=await transaction(async q=>{
 const added=await q('insert into qt_tg_updates(id) values($1) on conflict do nothing returning id',update_id)
 if(!added.length)return null
 await q("delete from qt_tg_updates where received<now()-interval '1 day'")
 return reply(m,q)
 })
 if(!text)return res.status(200).end()
 return res.json({method:'sendMessage',chat_id:m.chat.id,text})
}
