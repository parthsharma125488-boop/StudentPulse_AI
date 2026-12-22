import { readFileSync as read, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
const files={}
for(const path of ['media','src']){
  for(const n of readdirSync(path)){
    if(n.endsWith('.mjs'))continue
    let ext=n.split('.').pop()
    let type={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',txt:'text/plain',md:'text/plain; charset=utf-8',csv:'text/csv; charset=utf-8',xml:'application/xml',mp4:'video/mp4',pdf:'application/pdf',zip:'application/zip',webp:'image/webp'}[ext]
    if(type)files['/'+n]=[type,read(path+'/'+n).toString('base64')]
  }
}
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js','const files='+JSON.stringify(files)+';\n'+read('src/questions.mjs','utf8')+'\n'+read('src/worker.mjs','utf8'))
console.log('Assets',Object.keys(files).length)
