function now() {
  const d = new Date()
  return { y:d.getFullYear(), m:d.getMonth(), d:d.getDate(), w:d.getDay() }
}
function key(y,m) { return 'mood.' + y + '.' + (m+1) }
function days(y,m) { return new Date(y,m+1,0).getDate() }
function isToday(y,m,d){
  const t=now()
  return y===t.y && m===t.m && d===t.d
}
function writeToday(storage,y,m,d,records,value,success,fail,expired){
  if(!isToday(y,m,d)) return expired()
  const next=Object.assign({},records)
  next[d]=value
  storage.set({key:key(y,m),value:JSON.stringify(next),success:()=>success(next),fail:fail})
}
function decode(raw,y,m){
  const data=JSON.parse(raw || '{}')
  if(!data || typeof data!=='object' || Array.isArray(data)) throw new Error("Invalid month")
  const n=days(y,m)
  for(const k in data){
    if(!/^[1-9][0-9]?$/.test(k) || +k>n || typeof data[k]!=='string' || !/^[0-7][0-2]!?$/.test(data[k])) throw new Error("Invalid month")
  }
  return data
}
export { now, key, days, isToday, writeToday, decode }
