import {useState} from 'react'
export function Broadcast({count,connected}:{count:number,connected:boolean}){
 const [text,setText]=useState(''),[busy,setBusy]=useState(false),[result,setResult]=useState('')
 async function send(){
 if(!text.trim()||busy||!window.confirm(count+' abunəçiyə Telegram mesajı göndərilsin?'))return
 setBusy(true)
 const id=crypto.randomUUID()
 try{
 let pending=0
 do{
 const response=await fetch('/api/broadcast',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,text:text.trim()})})
 const data=await response.json()
 if(!response.ok)throw Error(data.error)
 pending=data.pending
 setResult('Çatdırıldı: '+data.sent+' · Xəta: '+data.failed+' · Gözləyir: '+pending+' · Təsdiqsiz: '+data.unknown)
 }while(pending>0)
 setText('')
 }catch{setResult('Göndərişin nəticəsi tam təsdiqlənmədi. Təkrar göndərməzdən əvvəl yoxlayın.')}
 finally{setBusy(false)}
 }
 return <section className="bg-[#0B1221] border border-slate-800 rounded-xl p-5 space-y-3">
 <h2 className="font-semibold">Abunəçilərə mesaj · {count} nəfər</h2>
 <p className="text-sm text-slate-400">Botda /subscribe yazanlara göndərilir. Göndəriş bitənədək səhifəni açıq saxlayın.</p>
 <textarea value={text} onChange={e=>setText(e.target.value)} disabled={busy} maxLength={3000} placeholder="Test mesajı" className="w-full p-3 rounded-lg bg-[#070B14] text-white border border-slate-700"/>
 <button disabled={!connected||!count||busy||!text.trim()} onClick={send} className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50">{busy?'Göndərilir…':'Bütün abunəçilərə göndər'}</button>
 <p role="status">{result}</p></section>
}
