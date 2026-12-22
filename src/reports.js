function pairedReport(rows){
 const pairs=rows.filter(r=>r.b!==null)
 const n=pairs.length,base={n,starts:rows.length,missing:rows.length-n}
 if(n<10)return {...base,withheld:true}
 const total=mask=>[1,2,4,8].filter(bit=>mask&bit).length
 const changes=pairs.map(r=>total(r.b)-total(r.a)).sort((a,b)=>a-b)
 const count=fn=>pairs.filter(fn).length
 const gaps=[1,2,4,8].map((bit,i)=>({i,
  persistent:count(r=>!(r.a&bit)&&!(r.b&bit)),
  newMiss:count(r=>(r.a&bit)&&!(r.b&bit)),
  resolved:count(r=>!(r.a&bit)&&(r.b&bit))
 })).sort((a,b)=>b.persistent-a.persistent||b.newMiss-a.newMiss)
 return {...base,gaps,median:(changes[Math.floor(n/2)]+changes[Math.floor((n-1)/2)])/2,
 up:changes.filter(x=>x>0).length,down:changes.filter(x=>x<0).length,same:changes.filter(x=>x===0).length}
}
function formatClass(rows,slug){
 return ['case,code,first_mask,second_mask',...rows.map(r=>[slug,r.code,r.a,r.b??''].join(','))].join('\r\n')+'\r\n'
}
function parseClass(text,slug){
 const lines=text.trim().split(/\r?\n/)
 const error='Use a StudentPulse CSV for this case. Check for invalid or duplicate codes and marks.'
 if(lines.shift()!=='case,code,first_mask,second_mask'||!lines.length||lines.length>100)throw Error(error)
 const ids=new Set()
 return lines.map(l=>{
   const [name,id,x,y,...rest]=l.split(',')
   const code=id?.padStart(3,'0'),mask=/^(?:[0-9]|1[0-5])$/
   if(name!==slug||!/^\d{1,3}$/.test(id)||+id<1||+id>100||ids.has(code)||rest.length||!mask.test(x)||(y!==''&&!mask.test(y)))throw Error(error)
   ids.add(code)
   return {code,a:+x,b:y===''?null:+y}
 })
}
function campusQuote(n){
 if(!Number.isInteger(n)||n<1||n>400)return null
 const groups=Math.ceil(n/100)
 return {groups,rupees:groups*25000,perStudent:groups*25000/n,plan:['Pilot','Double','Triple','Programme'][groups-1]}
}
