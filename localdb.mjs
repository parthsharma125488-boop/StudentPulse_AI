import{DatabaseSync}from'node:sqlite'
import {readFileSync}from'node:fs'
export function localdb(){
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync('drizzle/0000_launch.sql','utf8'))
 db.exec(readFileSync('drizzle/0001_inquiry_track.sql','utf8'))
 function prepare(sql){const st=db.prepare(sql)
 function method(p=[]){return {
  bind(...a){return method(a)},first(){return st.get(...p)||null},all(){return {results:st.all(...p)}},run(){const r=st.run(...p);return {meta:{changes:r.changes}}}
 }}return method()}
 return {prepare,async batch(list){return list.map(x=>x.run())}}
}
