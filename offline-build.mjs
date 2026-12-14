import {readFileSync as read, writeFileSync as write} from 'node:fs'
const html=read('dist/index.html','utf8')
const bundle=ext=>read('dist'+html.match(new RegExp('"(\/assets\/[^"]+\\.'+ext+')"'))[1],'utf8')
write('dist/offline.js','"use strict";\n'+bundle('js').replaceAll('`/assets/','`./dist/assets/').replaceAll('`/account/','`./dist/account/'))
write('dist/offline.css',bundle('css').replaceAll('url(/assets/','url(./assets/').replaceAll('url(/account/','url(./account/'))
write('AC.html',html.replace(/<script .*<\/script>/,'<script defer src="./dist/offline.js"></script>').replace(/crossorigin href="[^"]+"/,'href="./dist/offline.css"'))
