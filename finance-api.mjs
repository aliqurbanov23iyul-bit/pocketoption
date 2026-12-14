import { DatabaseSync } from 'node:sqlite'
import { methods } from './src/components/account/catalog.ts'

const db = new DatabaseSync(process.env.QT_HISTORY_DB || 'demo-history.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS entries (id INTEGER PRIMARY KEY, method INTEGER NOT NULL, amount INTEGER NOT NULL, time INTEGER NOT NULL)')
const list = db.prepare('SELECT * FROM entries ORDER BY id DESC')
const total = db.prepare('SELECT 1000 + coalesce(sum(amount),0) AS available FROM entries')
const insert = db.prepare('INSERT INTO entries(method,amount,time) VALUES(?,?,?)')

export async function financeApi(req,res) {
  const send = (code,data) => {
    res.writeHead(code, {'Content-Type':'application/json','Cache-Control':'no-store'})
    res.end(JSON.stringify(data))
  }
  if (req.url === '/api/health') return send(200,{mode:'demo',currency:'AZN',database:db.isOpen})
  if (req.url !== '/api/history') return send(404,{error:'Unknown route'})
  if (req.method === 'POST') {
    if (req.headers.origin !== 'http://' + req.headers.host || req.headers['content-type'] !== 'application/json') return send(403,{error:'Invalid origin or type'})
    let body=''
    for await (const chunk of req) {
      body += chunk
      if(body.length>1024) return send(413,{error:'Too large'})
    }
    let input
    try { input=JSON.parse(body) } catch { return send(400,{error:'Invalid JSON'}) }
    const {method,amount}=input || {}
    if(!Number.isInteger(method) || !methods[method] || !Number.isSafeInteger(amount) ||
      (amount>=0 ? amount<methods[method].min || amount>10000 : -amount<17 || -amount>total.get().available))
      return send(422,{error:'Invalid method or amount'})
    insert.run(method,amount,Date.now())
  } else if(req.method!=='GET') return send(405,{error:'Unsupported method'})
  send(200,list.all().map(row=>({...row,id:'SIM-'+row.id,method:methods[row.method]})))
}
