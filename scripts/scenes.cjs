// Compile the four equal panels into one opaque, screen-sized texture per season.
const {PNG}=require('pngjs'),fs=require('fs'),{execFileSync}=require('child_process')
const tmp=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'starjournal-'))
const out='src/common/'
let seed=137
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function save(p,name){
 const src=tmp+'/'+name+'.png'
 fs.writeFileSync(src,PNG.sync.write(p))
 execFileSync('sips',['-s','format','jpeg','-s','formatOptions','74',src,'--out',out+name+'.jpg'])
 fs.unlinkSync(src)
}
function glow(p,x,y,size,color){
 const r=Math.ceil(2*size)
 for(let i=Math.max(0,Math.floor(x)-r);i<=Math.min(335,Math.ceil(x)+r);i++)
 for(let j=Math.max(0,Math.floor(y)-r);j<=Math.min(479,Math.ceil(y)+r);j++){
  const a=Math.exp(-((i-x)**2+(j-y)**2)/(size*size)),idx=(j*336+i)*4
  for(let k=0;k<3;k++) p.data[idx+k]=Math.min(255,p.data[idx+k]+a*color[k])
 }
}
const sheet=PNG.sync.read(fs.readFileSync('design/四季.png'))
for(let i=0;i<4;i++){
 const p=new PNG({width:336,height:480})
 for(let y=0;y<480;y++)for(let x=0;x<336;x++){
  const u=(i%2?527:2)+x*519/336,v=(i>1?752:2)+y*744/480
  const dest=(y*336+x)*4
  for(let k=0;k<3;k++){
   let sum=0
   for(let a=0;a<2;a++)for(let b=0;b<2;b++)sum+=sheet.data[((Math.floor(v)+a)*sheet.width+Math.floor(u)+b)*4+k]
   const depth=Math.max(0,1-Math.abs(y-406)/68)
   p.data[dest+k]=Math.min(255,sum*.25*(1-.34*depth)+[3,13,30][k]*Math.sin(y/480*Math.PI))
  }
  p.data[dest+3]=255
 }
 for(let j=0;j<120;j++)glow(p,336*random(),330*random(),.45+random()*.54,[80,102,127])
 save(p,'season'+i)
}
const galaxy=new PNG({width:336,height:480})
for(let i=0;i<336*480;i++)galaxy.data.set([4,10,30,255],i*4)
glow(galaxy,168,210,140,[9,17,39])
for(let i=0;i<15000;i++){
 const r=random()**.7*185,t=3.6*r/100+(i%3)*Math.PI*2/3+(random()+random()-1)*1.05
 const a=r*Math.cos(t),b=r*Math.sin(t)*.62
 const x=168+.88*a+.48*b,y=209-.48*a+.88*b
 const c=random()**5*(1-r/225)
 glow(galaxy,x,y,random()<.035?4:.65, [85*c,102*c,180*c])
}
for(let i=0;i<550;i++)glow(galaxy,336*random(),480*random(),.4+random()*.7,[96,116,160])
save(galaxy,'galaxy')
fs.rmdirSync(tmp)
