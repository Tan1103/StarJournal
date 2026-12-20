// Procedural light sprites and paths for small screens without canvas.
const {PNG}=require('pngjs'), fs=require('fs')
const root='src/common/'
const segments=new Map()
function writeAsset(file,data){
  if(process.argv.includes('--missing-only') && fs.existsSync(file)) return
  fs.writeFileSync(file,data)
}
function png(name,w,h,pixel) {
  const p=new PNG({width:w,height:h})
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const rgba=pixel(x,y)
    for(let k=0;k<4;k++) p.data[(y*w+x)*4+k]=Math.max(0,Math.min(255,Math.round(rgba[k])))
  }
  const bytes=PNG.sync.write(p)
  if(name==='segment'){
    const signature=bytes.toString('base64')
    if(segments.has(signature)) return segments.get(signature)
    const id=segments.size
    segments.set(signature,id)
    writeAsset(root+'l'+id+'.png',bytes)
    return id
  }
  writeAsset(root+name+'.png',bytes)
}
const colors=['ffbe53','ff91b6','67e5ea','7aefb0','b998ff','659eff','ff7657','bdcce0']
colors.forEach((hex,i)=>{
  const rgb=hex.match(/../g).map(n=>parseInt(n,16))
  png('orb'+i,144,144,(x,y)=>{
    let u=x-72,v=y-72,r=Math.hypot(u,v),t=r/47
    let noise=Math.sin(u*.13+Math.sin(v*.09)*2)+Math.sin(v*.28+Math.sin(u*.2))+Math.sin((u+v)*.09+Math.cos(v*.24)*2)
    // Diffuse surface, cool shadow, upper-left reflection and a thin luminous rim.
    const z=Math.sqrt(Math.max(0,1-t*t))
    const diffuse=.74+.20*z-.0036*(u+v)
    const gleam=Math.exp(-((u+19)**2/210+(v+24)**2/122))
    const light=.14+.036*noise+.44*gleam+.46*t**10+.14*Math.max(0,(u+v)/60)
    const body=rgb.map(c=>c*diffuse*(1-light)+255*light)
    return t<=1?[...body,255]:[...rgb,195*Math.exp(-(r-47)*.13)]
  })
  png('s'+i,40,40,(x,y)=>{
    const d=Math.hypot(x-19.5,y-19.5)
    const ray=Math.exp(-(Math.min(Math.abs(x-19.5),Math.abs(y-19.5))**2)/1.1-d*d/52)
    return [...rgb.map(c=>c+(255-c)*Math.exp(-d*d/6)),255*Math.min(1,1.4*Math.exp(-d*d/8)+.43*Math.exp(-d*d/103)+.33*ray)]
  })
})
// Circular launcher mark. Supersample the silhouette and keep the outer pixels transparent.
function iconPixel(x,y) {
  const r=Math.hypot(x-72,y-72)
  if(r>72) return [0,0,0,0]
  const glow=(a,b,s)=>Math.exp(-((x-a)**2+(y-b)**2)/s)
  const blue=glow(36,23,5200), violet=glow(120,126,3600)
  const light=glow(87,52,690), rim=Math.exp((r-72)/2)
  const star=(cx,cy,w,h)=>Math.pow(Math.abs((x-cx)/w),.65)+Math.pow(Math.abs((y-cy)/h),.65)<1
  if(star(88,53,24,27)) return [255,248-(y-26)*1.25,193-(y-26)*2.2,255]
  if(star(112,77,9,10)) return [255,241,191,255]
  // A tilted, wide crescent with softly rounded tips.
  const moon=Math.hypot(x-70,y-73)-45, cut=40-Math.hypot(x-89,y-55)
  const blend=Math.max(0,1-Math.abs(moon-cut)/6)
  if(Math.max(moon,cut)+1.5*blend*blend<0) {
    const t=Math.pow((y-28)/91,2)
    return [255-103*t,255-33*t,255,255]
  }
  return [22+17*blue+85*violet+56*light+22*rim,34+108*blue+21*violet+48*light+28*rim,117+117*blue+123*violet+25*light+29*rim,255]
}
png('icon',144,144,(x,y)=>{
  const rgba=[0,0,0,0]
  let n=0
  for(let j=0;j<4;j++) for(let i=0;i<4;i++){
    const pixel=iconPixel(x+(i+.5)/4,y+(j+.5)/4)
    if(!pixel[3])continue
    for(let c=0;c<3;c++)rgba[c]+=pixel[c]
    n++
  }
  if(n)for(let c=0;c<3;c++)rgba[c]/=n
  rgba[3]=255*n/16
  return rgba
})
const paths=[
'50 2 61 31 86 18 70 44 99 50 70 56 86 82 61 69 50 98 39 69 14 82 30 56 1 50 30 44 14 18 39 31 50 2',
'50 94 9 51 4 31 10 15 25 8 40 12 50 24 60 12 75 8 90 15 96 31 91 51 50 94',
'48 96 48 59 24 57 7 30 32 33 48 59 55 34 70 14 94 7 88 31 73 45 50 50',
'50 52 30 19 5 10 9 42 24 55 12 71 18 91 39 81 50 52 61 81 82 91 88 71 76 55 91 42 95 10 70 19 50 52 50 75',
'50 30 63 6 77 13 72 36 94 31 98 51 73 60 87 78 68 91 50 70 32 91 13 78 27 60 2 51 6 31 28 36 23 13 37 6 50 30',
'5 52 17 32 39 27 62 40 77 43 82 22 98 16 96 36 82 48 95 63 78 60 58 72 45 85 47 69 23 70 9 64 5 52',
'50 2 61 26 85 15 74 39 98 50 74 61 85 85 61 74 50 98 39 74 15 85 26 61 2 50 26 39 15 15 39 26 50 2',
'2 78 17 66 29 44 45 24 62 15 80 18 94 33 79 28 65 31 59 43 65 54 84 63 98 77 76 74 59 81 38 73 19 82 2 78',
'50 97 50 72 17 78 21 63 1 43 24 45 19 24 39 38 50 3 61 38 81 24 76 45 99 43 79 63 83 78 50 72',
'72 5 47 8 26 22 15 46 19 70 37 89 60 94 81 85 93 68 73 73 51 62 44 43 50 21 72 5',
'20 56 18 40 29 22 47 15 66 19 81 35 83 53 74 71 54 83 34 78 20 56 4 68 10 75 39 65 72 48 97 26 85 24 76 28',
// December: leaping deer
'6 90 23 65 31 50 18 40 34 43 58 42 71 29 67 15 55 10 53 2 56 11 65 9 68 2 67 15 78 20 93 24 87 29 80 29 77 44 91 55 76 69 83 56 70 54 56 65 37 61 20 83 6 90'
]
const maps=paths.map((str,m)=>{
  const n=[31,29,31,30,31,30,31,31,30,31,30,31][m]
  let points=str.match(/\d+ \d+/g).map(pair=>pair.split(' ').map(Number))
  while(points.length<n){
    let at=1,max=0
    points.slice(1).forEach(([x,y],i)=>{
      let d=Math.hypot(x-points[i][0],y-points[i][1])
      if(d>max){max=d;at=i+1}
    })
    points.splice(at,0,points[at].map((v,j)=>(v+points[at-1][j])/2))
  }
  // Move repeated junctions to the middle of their next edge for distinct dates.
  if(points[0].join()==points[n-1].join()) points[n-1]=points[0].map((v,j)=>(v+points[n-2][j])/2)
  points=points.map(([x,y])=>[Math.round(39+2.58*x),Math.round(8+2.12*y)])
  // Junctions can occur twice in a path. Keep each dated light visible.
  points.forEach((p,i)=>{
    for(let r=0;r<44;r+=2) for(let j=0;j<20;j++){
      const x=Math.round(p[0]+r*Math.cos(j*.314)),y=Math.round(p[1]+r*Math.sin(j*.314))
      if(x<22||x>314||y<20||y>216)continue
      if(points.slice(0,i).every(([u,v])=>Math.hypot(x-u,y-v)>=13)){
        points[i]=[x,y];return
      }
    }
  })
  return points.map(([x,y],i)=>{
    if(!i)return [x,y]
    const [a,b]=points[i-1],w=Math.abs(x-a)+3,h=Math.abs(y-b)+3
    const line=png('segment',w,h,(u,v)=>{
      const dx=x-a,dy=y-b
      const d=Math.abs((u-1+Math.min(0,dx))*dy-(v-1+Math.min(0,dy))*dx)/Math.hypot(dx,dy)
      return [184,218,255,145*Math.max(0,1-d)]
    })
    return [x,y,Math.min(x,a)-1,Math.min(y,b)-1,w,h,line]
  })
})
writeAsset(root+'maps.js','export default '+JSON.stringify(maps)+'\n')

png('meteor',82,48,(x,y)=>{
  const d=Math.abs(42-.49*x-y)
  const head=Math.hypot(x-6,y-39)
  return [200,232,255,Math.exp(-head*head/13)*180+(x>=6?Math.max(0,1-d)*190*(1-x/82):0)]
})

png('ripple',72,72,(x,y)=>{
  const r=Math.hypot(x-35.5,y-35.5)
  return [206,237,255,175*Math.exp(-((r-26)**2)/2)+74*Math.exp(-((r-26)**2)/26)]
})
png('moon',120,120,(x,y)=>{
  const r=Math.hypot(x-59,y-61)
  const inner=Math.hypot(x-73,y-48)
  const dust=Math.hypot(x-87,y-32)
  const glow=Math.exp(-r*r/1750)
  const ray=Math.exp(-Math.abs(x-87)*Math.abs(y-32)/1.6-dust*dust/65)
  const crescent=Math.max(0,Math.min(1,34-r,inner-31))
  return [164+80*crescent+90*ray,211+27*crescent+40*ray,255,255*Math.min(1,.2*glow+ray+.93*crescent)]
})
// Embed the golden orbit in the existing star sprite to avoid a second widget per favorite.
colors.forEach((_,i)=>{
 const p=PNG.sync.read(fs.readFileSync(root+'s'+i+'.png'))
 png('fav'+i,40,40,(x,y)=>{
   const u=x-19.5,v=y-19.5
   const a=Math.exp(-((Math.hypot(u,v)-11.5)**2)/.9)
   const b=Math.exp(-((u-9)**2+(v+7)**2)/4)
   const idx=(y*40+x)*4
   return a+b>.09?[255,219,139,196*a+245*b]:p.data.slice(idx,idx+4)
 })
})
