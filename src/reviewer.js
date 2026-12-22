// A small, transparent per-case nearest-neighbour model. Each aspect has
// several prototypes. Downweight language common to many of the prototypes.
function fitReviewer(task){
  const stop=new Set('a an the of in to on for or and is are be it its that this was will would should must i we they use with by as at my have all both if can there then each i am it hai hain ki ka ke ko se kar main karunga aur ek me so'.split(' '))
  function tokens(t){
    return t.toLowerCase().replace(/(\d),(?=\d{3})/g,'$1').replace(/count\s*\(\s*\*\s*\)/g,'count star').replace(/%/g,' percent ').match(/[a-z]+|\d+/g)?.filter(w=>!stop.has(w)).map(w=>w.length>4?w.replace(/ies$/,'y').replace(/(ss|ch|sh|bus|x)es$/,'$1').replace(/([^s])s$/,'$1').replace(/^bu$/,'bus'):w)||[]
  }
  const examples=task.rubric.map(([,hint,phrases])=>phrases.split('|').map(tokens))
  const docs=examples.flat()
  const idf=new Map()
  for(const d of docs)for(const w of new Set(d))idf.set(w,(idf.get(w)||0)+1)
  const weight=w=>1+Math.log((1+docs.length)/(1+(idf.get(w)||0)))
  function vector(words){
    const out=new Map()
    for(const w of words)out.set(w,weight(w))
    for(let j=1;j<words.length;j++)out.set(words[j-1]+' '+words[j],1.7)
    return {words,out,norm:Math.hypot(...out.values())||1}
  }
  const fitted=examples.map(a=>a.map(vector))
  return text=>{
    const sentences=text.slice(0,1800).split(/(?:[!?;\n।]+|\.(?=\s|$))/).filter(x=>x.trim())
    const spans=[]
    for(const sentence of sentences){
      const t=tokens(sentence)
      for(let i=0;i<t.length;i+=4)spans.push(vector(t.slice(i,i+9)))
    }
    return fitted.map(set=>{
      let best=0,evidence=[]
      for(const doc of set)for(const v of spans){
        const overlap=[...new Set(doc.words.filter(w=>v.out.has(w)))]
        if(overlap.length<Math.min(2,doc.words.length))continue
        if(doc.words.length===1&&doc.words[0].length<5)continue
        let dot=0
        doc.out.forEach((weight,w)=>{dot+=weight*(v.out.get(w)||0)})
        const score=dot/(doc.norm*v.norm)
        if(score>best){best=score;evidence=overlap}
      }
      const matched=text.toLowerCase().match(/[a-z]+|[0-9,]+/g)||[]
      return {found:best>=.31,terms:evidence.map(w=>matched.find(original=>tokens(original)[0]===w)||w)}
    })
  }
}
function nextDate(day=new Date()){
  const date=new Date(day)
  date.setDate(date.getDate()+7)
  return date
}
function scheduleFile(task,origin,now=new Date()){
  const format=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
  const when=nextDate(now)
  const date=[when.getFullYear(),String(when.getMonth()+1).padStart(2,'0'),String(when.getDate()).padStart(2,'0')].join('')
  const target=origin?origin+'/interview?case='+task.id+'&round=2':'Open StudentPulse Interview Lab and choose Round 2.'
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudentPulse AI//Practice//EN','BEGIN:VEVENT','UID:'+task.id+'-'+date+'@studentpulse.local','DTSTAMP:'+format(now),'DTSTART;VALUE=DATE:'+date,'SUMMARY:Retry '+task.title+' in StudentPulse AI','DESCRIPTION:'+target,'END:VEVENT','END:VCALENDAR']
  return lines.map(l=>l.replace(/(.{70})(?=.)/g,'$1\r\n ')).join('\r\n')+'\r\n'
}
