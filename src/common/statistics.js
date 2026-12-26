function summarize(records,moods,colors){
  const counts=moods.map(()=>0)
  let total=0
  for(const day in records){counts[+records[day][0]]++;total++}
  const max=Math.max(1,...counts)
  const stats=moods.map((name,id)=>({
    id:id,name:name,count:counts[id],color:colors[id],width:Math.round(150*counts[id]/max)
  })).sort((a,b)=>b.count-a.count || a.id-b.id)
  return {total:total,stats:stats,top:stats[0].count>stats[1].count?stats[0]:null}
}
function yearSummary(cache,year,t,colors){
  const planets=[],marks=[]
  let total=0
  for(let m=0;m<12;m++){
    const data=cache[m]||{},counts=[0,0,0,0,0,0,0,0]
    let top=-1,best=0
    for(const d in data){
      const v=data[d],id=+v[0]
      total++
      counts[id]++
      if(counts[id]>best){best=counts[id];top=id}
      if(v[2]==='!') marks.push(m*32+Number(d))
    }
    const future=year===t.y && m>t.m
    const angle=(m+1)*Math.PI/6
    planets.push({label:m+1,x:Math.round(145+119*Math.sin(angle)),y:Math.round(104-101*Math.cos(angle)),
      fill:top<0?'#12254a':colors[top],ink:top>=0?'#06132e':future?'#697b9a':'#d6e6ff',
      edge:top>=0?'#f4f9ff':future?'#253554':'#6783b6'})
  }
  marks.sort((a,b)=>b-a)
  return {marks:marks,total:total,planets:planets}
}
export { summarize, yearSummary }
