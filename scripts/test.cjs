const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const maps=JSON.parse(fs.readFileSync('src/common/maps.js','utf8').replace('export default ',''))
const modules=['journal','motion','navigation','statistics'].map(name=>
 fs.readFileSync('src/common/'+name+'.js','utf8').replace(/^export .*$/gm,'')).join('\n')
const source=modules+'\n'+fs.readFileSync('src/pages/index/index.ux','utf8').split('<script>')[1].split('</script>')[0].replace(/^import .*$/gm,'').replace('export default','const page =')
const db={}
let broken=false, date=[2026,11,15,15]
const storage={
  get(o){o.success(db[o.key]||o.default)},
  set(o){if(broken)return o.fail();db[o.key]=o.value;o.success()}
}
class Clock extends Date {
  constructor(...a){super(...(a.length?a:date))}
}
function open(){
 const p=vm.runInNewContext(source+'\npage',{maps,storage,Date:Clock,setTimeout:()=>1,clearTimeout:()=>{}})
 Object.assign(p,p.private);p.onInit();return p
}
let p=open()
assert.equal(p.stars.length,0)
assert.equal(p.mode,"atlas");p.home();p.primary();p.choose(0);p.setLevel(0);p.save()
p=open()
assert.equal(p.records[15],'00')
p.home();p.primary();p.move(-1);p.setLevel(2);p.save()
assert.equal(p.stars.length,1);assert.equal(p.records[15],'72')
p.stopFlight();p.hub();p.openDays();p.detail(16);assert.equal(p.mode,'days')
p.detail(14);assert.equal(p.mode,'days')
p.detail(15);assert.equal(p.mode,"memory");p.home();p.primary();broken=true;p.save();assert.equal(p.mode,'error');assert.equal(p.records[15],'72')
p.records[14]='31'
broken=false;p.retry();assert.equal(p.lines.length,1)
db['mood.2024.2']='{"29":"11"}';p.load(2024,1,'atlas');p.calendar();assert.equal(p.cells.filter(c=>c.visible).length,29)
p.detail(29);assert.equal(p.mode,"memory");p.back();p.turn(-1);p.turn(-1)
assert.equal(p.year,2023);assert.equal(p.month,11)
p.turn(1);p.turn(1);assert.equal(p.stars.length,1)
p.load(2025,1,'atlas');p.calendar();assert.equal(p.cells.filter(c=>c.visible).length,28)
db['mood.2023.2']='bad';p.load(2023,1,'atlas');assert.equal(p.mode,'error')
for(let m=0;m<12;m++){
 p.load(2024,m,'atlas');p.calendar()
 assert.equal(maps[m].length,p.cells.filter(c=>c.visible).length)
 p.records={}
 for(const {d} of p.cells.filter(c=>c.visible)) p.records[d]='22'
 for(const view of ['home','atlas']){
  p.showSky(view)
  assert.equal(p.stars.length,maps[m].length)
  assert.equal(p.lines.length,maps[m].length-1)
  const seen=new Set()
  for(const item of [...p.lines,...p.stars]){
   assert.ok(fs.existsSync('src'+item.src),item.src)
   assert.ok(item.x>=0 && item.y>=0 && item.x+(item.size||item.w)<=336 && item.y+(item.size||item.h)<=236)
   if(item.size)seen.add([item.x,item.y].join())
  }
  assert.equal(seen.size,maps[m].length)
 }
}
console.log('Passed: persistence, edits, future dates, retry, corrupt data, leap year, rollover, 12 maps and assets')
p.load(2025,11,'atlas')
for(let i=1;i<=31;i++) p.records[i]=String(i%8)+'1'
p.review()
for(let i=0;i<8;i++) {
  const item=p.stats.find(v=>v.id===i)
  assert.equal(item.name,p.moods[i])
  assert.equal(item.color,p.colors[i])
  p.inspect(i)
  const n=i===0?3:4
  assert.ok(p.hint.includes(n+' 天'))
  assert.equal(p.cells.filter(c=>c.bg===item.color).length,n)
  p.detail(12);p.back()
  assert.equal(p.filter,i)
  p.swipe({direction:'down'})
  assert.equal(p.mode,'review')
}
p.home();p.review();p.inspect(4)
assert.ok(p.hint.includes('0 天'))
p.detail(16);assert.equal(p.mode,'days')
p.detail(14);assert.equal(p.mode,'memory');p.choose(5);p.save();assert.equal(p.records[14],'31');p.back();p.home();p.primary();p.save()
assert.ok(p.flying);assert.equal(p.stars.find(s=>s.day===14).src,'/common/s3.png')
assert.ok(p.notice.includes('已更新'))
p.calendar();assert.equal(p.notice,'')
console.log('Passed: 8 review filters, counts, empty matches, cancel, future dates and saved light')
p.back();p.review()
assert.equal(p.stats.length,8)
assert.equal(p.stats.reduce((sum,s)=>sum+s.count,0),2)
assert.equal(p.stats[0].id,3)
assert.equal(p.stats[1].id,7)
p.inspect(3);assert.equal(p.filter,3);assert.equal(p.fromReview,true)
p.detail(14);p.back();assert.equal(p.filter,3)
p.back();assert.equal(p.mode,'review')
p.back();assert.equal(p.mode,'hub');p.home()
p.turn(-1);p.review();assert.ok(p.stats.every(s=>s.width===0))
p.inspect(1);assert.equal(p.filter,-1)
p.detail(4);assert.equal(p.mode,'days');p.home();p.primary();p.save()
assert.ok(p.flying);p.onHide();assert.equal(p.flying,false)
p.review();assert.equal(p.stats[0].count,1);assert.equal(p.stats[0].width,150)
console.log('Passed: review, ties, zero month, drill-down and flight cleanup')
// Simulate storage that completes after another tap.
let pending
storage.set=o=>{pending=o}
p.home();p.primary();p.choose(5);p.setLevel(1);p.save()
const first=pending
p.save();p.back();p.choose(1);p.setLevel(2)
assert.equal(pending,first);assert.equal(p.mode,'pick');assert.equal(p.saving,true)
assert.equal(p.choice,5);assert.equal(p.strength,1)
pending.success()
assert.equal(p.records[15],'51');assert.equal(p.saving,false)
p.home();p.primary();p.save();pending.fail()
assert.equal(p.mode,'error');assert.equal(p.saving,false);assert.equal(p.flying,false)
p.retry();pending.success();assert.equal(p.mode,'atlas')
console.log('Passed: no double save, locked selection, delayed storage and retry')
let clock=0,callback
class FrameClock extends Clock {static now(){return clock}}
const model=vm.runInNewContext(source+'\npage',{maps,storage,Date:FrameClock,setTimeout:cb=>{callback=cb;return 1},clearTimeout:()=>{}})
Object.assign(model,model.private)
for(let m=0;m<12;m++){
 model.year=2024;model.month=m;model.records={}
 for(let i=1;i<=maps[m].length;i++)model.records[i]='21'
 for(const view of ['home','atlas']){
  model.showSky(view)
  for(const s of model.stars){
   model.day=s.day;clock=0;model.fly()
   assert.equal(model.ox,96);assert.equal(model.oy,69)
   for(clock=100;clock<=900;clock+=100){
    callback()
    assert.ok(model.ox>=0 && model.ox+model.diameter<=336)
    assert.ok(model.oy>=0 && model.oy+model.diameter<=480)
   }
   assert.equal(model.ox+5,s.x+s.size/2)
   assert.equal(model.ringX+20,model.ox+5);assert.equal(model.ringY+20,model.oy+5)
   assert.equal(model.oy+5,102+s.y+s.size/2)
   callback();assert.equal(model.flying,false)
  }
 }
}
console.log('Passed: 732 simulated home and atlas flight paths for leap year')
let reads=0
storage.get=o=>{reads++;o.success(db[o.key]||o.default)}
storage.set=o=>{db[o.key]=o.value;o.success()}
const y=open()
assert.equal(reads,1)
y.annual()
assert.equal(y.mode,'year');assert.equal(y.total,2);assert.equal(y.planets.length,12)
assert.equal(reads,12)
y.visit(11);y.annual();assert.equal(reads,12)
y.home();y.primary();y.toggle();y.save()
assert.ok(y.shower);assert.equal(y.records[15],'72!')
assert.ok(y.stars.some(s=>s.src==='/common/fav7.png'))
y.stopFlight();y.annual();assert.equal(y.favCount,1);assert.equal(reads,12)
y.favorites();assert.equal(y.keeps[0].d,15)
y.revisit(11,15);assert.equal(y.special,true);y.back();assert.equal(y.mode,'favorites')
y.revisit(11,15);y.toggle();y.save();assert.equal(y.records[15],'72!');y.home();y.primary();y.toggle();y.save();assert.equal(y.records[15],'72')
y.stopFlight();y.annual();assert.equal(y.favCount,0)
y.home();y.wish();y.wish();assert.equal(y.shower,false);y.wish();assert.equal(y.shower,true)
y.onHide();assert.equal(y.shower,false)
for(let m=0;m<12;m++){
 const entries={}
 for(let i=1;i<=maps[m].length;i++) entries[i]='31!'
 db['mood.2024.'+(m+1)]=JSON.stringify(entries)
}
reads=0;y.openYear(2024);assert.equal(reads,12)
assert.equal(y.favCount,366);assert.equal(y.total,366)
y.favorites();assert.equal(y.keeps.length,5);assert.equal(y.sheets,74)
y.showSheet(73);assert.equal(y.keeps.length,1);assert.equal(y.keeps[0].d,1)
y.openYear(2024);y.visit(1);assert.equal(y.stars.length,29)
for(let m=0;m<12;m++){
 y.openYear(2024);y.visit(m)
 assert.equal(y.scene,'/common/season'+[3,3,0,0,0,1,1,1,2,2,2,3][m]+'.jpg')
}
assert.equal(reads,12)
y.openYear(2023);assert.equal(y.mode,'error')
delete db['mood.2023.2'];y.retry();assert.equal(y.mode,'year')
assert.equal(y.total,0)
console.log('Passed: legacy records, favorites, 366 markers, 74 pages, seasons, meteor triggers, retry; 12 reads cold, 0 additional reads for all 12 cached months')
const delayed=[]
storage.get=o=>delayed.push(o)
const z=open()
delayed.shift().success('{}')
z.annual()
assert.equal(z.mode,'wait')
const stale=delayed.shift()
z.swipe({direction:'down'})
assert.equal(z.mode,'atlas')
stale.success('{"3":"21!"}')
assert.equal(z.mode,'atlas')
assert.equal(delayed.length,0)
storage.get=o=>o.success('{}')
z.openYear(2025)
assert.equal(z.total,0)
z.visit(2)
date=[2025,2,1]
for(let d=1;d<=7;d++){
 date[2]=d;z.home();z.primary();z.choose(3);z.save()
 assert.equal(z.shower,d===7)
}
z.stopFlight();z.annual();assert.equal(z.total,7);assert.equal(z.planets[2].fill,z.colors[3])
z.visit(2);z.home();z.primary();z.save();assert.equal(z.shower,false)
date=[2026,11,15];z.stopFlight();z.annual();z.yearStep(1);z.yearStep(1);assert.equal(z.viewYear,2026)
console.log('Passed: cancelled year load, stale callbacks, seven-day meteor, cache refresh, future-year guard')
const icon=require('pngjs').PNG.sync.read(fs.readFileSync('src'+require('../src/manifest.json').icon))
assert.equal(icon.width,144);assert.equal(icon.height,144)
for(let y=0;y<144;y++)for(let x=0;x<144;x++){
 const r=Math.hypot(x-71.5,y-71.5),a=icon.data[(y*144+x)*4+3]
 if(r>72.71)assert.equal(a,0)
 if(r<71.29)assert.equal(a,255)
}
console.log('Passed: circular launcher icon, opaque center and transparent corners')
// v0.4.1 applied an opacity animation to the persistent node. Vela could
// leave it invisible after playback even though the mood was saved.
const template=fs.readFileSync('src/pages/index/index.ux','utf8').split('</template>')[0]
const savedImage=template.match(/<image [^>]*for="{{skyStars}}"[^>]*>/)[0]
assert.doesNotMatch(savedImage,/opacity|animation|effect|flying|spark/)
assert.match(template,/<image if="{{landing}}" class="spark"/)
const regression=open()
for(const view of ['home','atlas']){
 for(const special of [false,true]){
  regression.showSky(view)
  if(view==='atlas') regression.home()
  regression.edit(15)
  if(regression.special!==special) regression.toggle()
  regression.move(1)
  regression.save()
  assert.ok(regression.flying)
  const snapshot=JSON.stringify(regression.stars)
  regression.stopFlight()
  assert.equal(JSON.stringify(regression.stars),snapshot)
  assert.equal(regression.stars.find(s=>s.day===15).src,'/common/'+(special?'fav':'s')+regression.choice+'.png')
  regression.showSky(view)
  assert.equal(JSON.stringify(regression.stars),snapshot)
 }
}
console.log('Passed: saved star is independent of temporary effects on home and atlas')
// Check the rendered subset before, at, and after contact (including favorites).
for(const view of ['home','atlas']){
 for(const rec of [{15:'00'},{13:'11',14:'22',15:'71!',16:'30',17:'50'}]){
  model.year=2026;model.month=11;model.day=15;model.records=rec
  model.choice=+rec[15][0];clock=0
  model.showSky(view,true)
  const visible=()=>model.todayStar?.day===15 && !model.flying && !model.zooming
  const remaining=model.stars.length-1
  const expectedLines=remaining?2:0
  for(clock of [0,300,800,899]){
    callback()
    assert.equal(visible(),false)
    assert.equal(model.skyStars.length,remaining)
    assert.equal(model.skyLines.length,expectedLines)
    assert.equal(model.landing,false)
    assert.equal(model.flying,true)
  }
  clock=900;callback()
  assert.equal(model.flying,false);assert.equal(model.landing,true)
  assert.equal(visible(),true);assert.equal(model.skyLines.length+model.todayLines.length,model.lines.length)
  const stale=callback
  callback();assert.equal(model.landing,false);assert.ok(visible())
  model.showSky(view,true)
  stale();assert.ok(model.flying);assert.ok(!visible())
  const lateStep=callback
  model.onHide();assert.ok(visible());assert.equal(model.flying,false)
  model.onShow();model.showSky(view,true)
  clock+=1500;lateStep();assert.ok(!visible())
  callback();assert.ok(visible())
  model.clearNotice()
 }
}
console.log('Passed: contact at 900ms, neighbor lines, empty sky, hide/resume, stale frames')
// 0.5.0 navigation and weekly summary, including a sparse month and a tie.
const sample={'mood.2026.12':'{"8":"71","9":"51","14":"00!","15":"02"}'}
storage.get=o=>o.success(sample[o.key] || '{}')
const journal=open();journal.home()
assert.equal(journal.hero,'/common/orb0.png')
assert.equal(journal.feeling,'开心')
journal.primary()
assert.equal(journal.strength,2)
journal.cycle();assert.equal(journal.strength,0)
journal.back();journal.review()
assert.equal(journal.visibleStats.length,3)
assert.equal(journal.week.length,7)
assert.equal(journal.week[0].d,9)
assert.equal(journal.week[1].name,'—')
assert.ok(journal.summary.includes('开心'))
journal.hub();journal.collection();assert.equal(journal.mode,'favorites')
assert.equal(journal.keeps[0].d,14)
journal.revisit(11,14);assert.equal(journal.mode,'memory');journal.save();assert.equal(journal.records[14],'00!');journal.back();journal.back()
assert.equal(journal.mode,'hub');journal.review()
journal.turn(-1);assert.equal(journal.visibleStats.length,0)
assert.equal(journal.mode,'review')
journal.inspect(-1);journal.back();assert.equal(journal.mode,'review')
journal.turn(1);journal.back();journal.openDays()
journal.turn(-1);assert.equal(journal.mode,'days')
journal.back();assert.equal(journal.mode,'hub');journal.load(2026,10,'atlas')
journal.annual();journal.yearStep(-1);journal.back()
assert.equal(journal.mode,'atlas');assert.equal(journal.year,2026)
assert.equal(journal.month,10)
journal.home();assert.equal(journal.records[14],'00!')
journal.load(2026,10,'atlas');journal.records={1:'11',2:'31'};journal.review()
assert.ok(!journal.summary.includes('最常'))
console.log('Passed: Today, intensity cycling, week gaps, ties, collection and month navigation')
// Only the sky opens the year picker. Other views keep their own month controls.
journal.load(2026,11,'atlas')
journal.annual();journal.yearStep(-1);journal.swipe({direction:'down'})
assert.equal(journal.mode,'atlas');assert.equal(journal.month,11);assert.equal(journal.year,2026)
journal.annual();journal.yearStep(-1);journal.visit(1)
assert.equal(journal.mode,'atlas');assert.equal(journal.month,1);assert.equal(journal.year,2025)
journal.swipe({direction:'up'})
assert.equal(journal.mode,'atlas');assert.equal(journal.month,11);assert.equal(journal.year,2026)
journal.hub();journal.review();journal.inspect(0);journal.turn(-1)
assert.equal(journal.filter,0);assert.equal(journal.fromReview,true)
journal.back();assert.equal(journal.mode,'review')
assert.equal(template.match(/class="period" onclick="annual"/g).length,1)
assert.doesNotMatch(template,/class="arrow" onclick="(turn|yearStep)/)
console.log('Passed: date picker return, cross-year selection and filtered calendar')
// The sky is passive. Only a vertical swipe opens today's detail.
assert.doesNotMatch(savedImage,/onclick/)
assert.match(template,/onswipe="swipe"/)
for(const records of [{},{14:'11'},{14:'11',15:'02!'}]){
  clock=0
  storage.get=o=>o.success(JSON.stringify(records))
  model.onInit()
  model.hidden=false
  model.year=2026;model.month=11;model.records=records
  model.showSky('atlas')
  model.edit(15);model.swipe({direction:'down'})
  assert.equal(model.mode,'atlas');assert.equal(model.zooming,false)
  const star=model.stars.find(s=>s.day===15)
  const fixedStars=model.skyStars,fixedLines=model.skyLines
  model.swipe({direction:'up'})
  assert.ok(model.zooming)
  assert.equal(model.hero,star?'/common/orb0.png':'/common/moon.png')
  if(star){
    assert.equal(model.ox+model.diameter/2,star.x+star.size/2)
    assert.equal(model.oy+model.diameter/2,102+star.y+star.size/2)
    assert.ok(!model.skyStars.some(s=>s.day===15))
  }
  const interrupted=callback
  model.onHide();model.onShow();interrupted()
  assert.equal(model.skyOpacity,1);assert.equal(model.skyStars.length+Number(!!model.todayStar),model.stars.length)
  model.swipe({direction:'up'})
  clock=180;callback()
  assert.ok(model.skyOpacity>0 && model.skyOpacity<.5)
  assert.equal(model.homeOpacity,0)
  clock=360;callback()
  assert.equal(model.skyOpacity,0);assert.ok(model.homeOpacity>0 && model.homeOpacity<1)
  clock=484;callback();assert.ok(model.diameter>162)
  clock=620;callback()
  assert.equal(model.mode,'home')
  assert.equal(model.logged,!!star)
  assert.equal(model.diameter,162);assert.equal(model.ox,87);assert.equal(model.oy,96)
  assert.equal(model.homeOffset,0);assert.equal(model.homeOpacity,1)
  for(const route of ['swipe','back']){
    if(route!=='swipe'){model.swipe({direction:'up'});clock+=620;callback()}
    if(route==='swipe') model.swipe({direction:'down'})
    else model[route]()
    assert.ok(model.zooming && !model.opening)
    assert.equal(model.diameter,162)
    clock+=230;callback()
    assert.ok(model.diameter<162 && model.skyOpacity>0)
    assert.equal(model.homeOpacity,0)
    clock+=260;callback()
    assert.equal(model.mode,'atlas');assert.equal(model.zooming,false)
    assert.equal(model.skyOpacity,1);assert.equal(model.skyStars.length+Number(!!model.todayStar),model.stars.length)
    if(star){
      assert.equal(model.ox,star.x);assert.equal(model.oy,102+star.y)
      assert.equal(model.diameter,star.size)
    }
    assert.equal(model.skyStars,fixedStars);assert.equal(model.skyLines,fixedLines)
    model.swipe({direction:'down'});assert.equal(model.mode,'atlas')
  }
  model.swipe({direction:'up'});clock+=330;callback()
  const frame=()=>[model.ox,model.oy,model.diameter,model.skyOpacity,model.starOpacity,model.homeOpacity]
  const midpoint=frame(),stale=callback
  model.swipe({direction:'down'});assert.deepEqual(frame(),midpoint)
  clock+=120;stale();assert.deepEqual(frame(),midpoint)
  callback()
  const reversed=frame()
  assert.ok(reversed[2]<midpoint[2])
  model.swipe({direction:'up'});assert.deepEqual(frame(),reversed)
  model.primary();model.review();model.annual();model.turn(-1)
  assert.equal(model.mode,'atlas');assert.equal(model.month,11)
  clock+=650;callback()
  assert.equal(model.mode,'home')
  model.back();clock+=180;callback()
  const late=callback
  model.onHide();clock+=600;late();model.onShow()
  assert.equal(model.mode,'atlas');assert.equal(model.skyOpacity,1)
  assert.equal(model.skyStars.length+Number(!!model.todayStar),model.stars.length)
}
let writes=0
storage.set=o=>{writes++;o.fail()}
for(const retry of [false,true]){
  date=[2026,11,31]
  const midnight=open()
  midnight.home();midnight.primary()
  if(retry) midnight.save()
  const before=writes
  date=[2027,0,1]
  if(retry) midnight.retry()
  else midnight.save()
  assert.equal(writes,before);assert.equal(midnight.mode,'atlas')
  assert.equal(midnight.year,2027)
}
console.log('Passed: passive sky, swipe, moon and orb positions, interrupted zoom, midnight save and retry')
// Sample all map anchors, including the edge stars, at typical band frame intervals.
for(let m=0;m<12;m++){
  for(let d=1;d<=maps[m].length;d++){
    date=[2024,m,d]
    model.year=2024;model.month=m;model.records={[d]:'42!'}
    model.showSky('atlas')
    const star=model.stars[0]
    model.swipe({direction:'up'})
    assert.equal(model.todayStar.src,star.src)
    assert.equal(model.hero,'/common/orb4.png')
    for(const duration of [620,490]){
      if(duration===490) model.back()
      const start=clock
      for(let ms=0;ms<duration;ms+=32){
        clock=start+ms;callback()
        assert.ok(model.ox>=0 && model.ox+model.diameter<=336)
        assert.ok(model.oy>=0 && model.oy+model.diameter<=480)
        assert.ok(model.skyStars.length===0)
        assert.ok(model.orbOpacity>=0 && model.orbOpacity<=1)
      }
      clock=start+duration;callback()
    }
    assert.equal(model.mode,'atlas')
    assert.equal(model.ox,star.x);assert.equal(model.oy,102+star.y)
    assert.equal(model.skyStars.length,0);assert.equal(model.todayStar.src,star.src)
  }
}
console.log('Passed: 366 round trips, all map anchors, scale, bounds and star handoff')
date=[2026,11,26]
model.year=2026;model.month=11;model.records={}
for(let i=1;i<=26;i++) model.records[i]='11'
model.records[2]='32!'
model.showSky('atlas')
const groups=[model.skyStars,model.skyLines,model.lights]
assert.deepEqual(groups.map(g=>g.length),[25,24,25])
assert.equal(model.todayStar.day,26)
for(let i=0;i<model.skyStars.length;i++){
  const s=model.skyStars[i],light=model.lights[i]
  assert.equal(light.x+light.outer/2,s.x+s.size/2)
  assert.equal(light.y+light.outer/2,s.y+s.size/2)
  assert.equal(light.rim==='#ffdf89',s.day===2)
}
function checkFade(opening,duration){
  const start=clock
  let previous=opening?1:0,steps=0
  model.swipe({direction:opening?'up':'down'})
  assert.equal(model.starOpacity,previous)
  for(let t=32;t<duration;t+=32){
    clock=start+t;callback()
    const alpha=model.starOpacity
    assert.ok(alpha>=0 && alpha<=1)
    assert.ok(opening?alpha<=previous:alpha>=previous)
    if(alpha!==previous) steps++
    previous=alpha
  }
  clock=start+duration;callback()
  assert.ok(steps>=10)
  assert.equal(model.starOpacity,opening?0:1)
  assert.equal(model.mode,opening?'home':'atlas')
  assert.equal(model.skyStars,groups[0]);assert.equal(model.skyLines,groups[1]);assert.equal(model.lights,groups[2])
}
checkFade(true,740);checkFade(false,640)
model.swipe({direction:'up'});clock+=300;callback()
const partial=model.starOpacity
assert.ok(partial>0 && partial<1)
model.back();assert.equal(model.starOpacity,partial)
clock+=100;callback();assert.ok(model.starOpacity>partial)
model.onHide();model.onShow()
assert.equal(model.starOpacity,1);assert.equal(model.mode,'atlas')
assert.equal(new Set([...model.skyStars,model.todayStar].map(s=>s.day)).size,26)
console.log('Passed: all dense sky lights fade both ways, reverse and resume at original positions')
// The system and swipe events may be delivered in either order.
for(const mode of ['atlas','home','hub']){
 for(const source of ['system','swipe']){
  const nav=open()
  let exits=0
  nav.$app={exit(){exits++}}
  nav.mode=mode
  nav.canNext=true
  nav.swipe({direction:'left'});assert.equal(exits,0)
  if(source==='system') assert.equal(nav.onBackPress(),true)
  else nav.swipe({direction:'right'})
  assert.equal(exits,1);assert.equal(nav.mode,mode)
  nav.swipe({direction:'right'});nav.onBackPress()
  assert.equal(exits,1)
 }
}
for(const flag of ['zooming','flying','landing','saving','crossing']){
 const nav=open()
 let exits=0
 nav.$app={exit(){exits++}}
 nav[flag]=true;nav.swipe({direction:'right'});assert.equal(exits,1)
}
assert.match(template,/onlongpress="exitSky"/)
date=[2026,11,26]
storage.get=o=>o.success(o.key==='mood.2026.12'?'{"10":"32!","26":"01!"}':'{}')
for(const first of ['swipe','system']){
 const nav=open()
 let exits=0
 nav.$app={exit(){exits++}}
 const right=()=>nav.swipe({direction:'right'})
 function go(expected){
  if(first==='swipe'){right();assert.equal(nav.onBackPress(),true)}
  else {assert.equal(nav.onBackPress(),true);right()}
  assert.equal(nav.mode,expected)
  assert.equal(exits,0)
 }
 nav.annual();go('atlas')
 nav.home();nav.primary();nav.choose(7);go('home')
 assert.equal(nav.records[26],'01!')
 nav.hub();nav.review();nav.inspect(3);nav.detail(10)
 go('days');assert.equal(nav.filter,3);go('review');go('hub')
 nav.collection();nav.revisit(11,10);go('favorites');go('hub')
 nav.openDays();nav.detail(10);right();assert.equal(nav.mode,'days')
 right();assert.equal(nav.mode,'hub');assert.equal(exits,0)
 right();assert.equal(exits,1)
}
const locked=open()
locked.home();locked.primary();locked.saving=true
locked.swipe({direction:'right'});assert.equal(locked.mode,'pick')
console.log('Passed: root exit, nested back, paired events, rapid swipes, edit cancellation and saving lock')
// Run the three-screen flow against a saved month, including today's favorite.
date=[2026,11,26]
storage.get=o=>o.success(o.key==='mood.2026.12'?'{"10":"32","26":"01!"}':'{}')
model.onInit()
function advance(ms){clock+=ms;callback()}
function gesture(direction,ms){
  model.swipe({direction})
  if(ms) advance(ms)
}
gesture('up',620)
assert.equal(model.mode,'home');assert.match(model.reflection,/适中.*特别日/)
gesture('up',155);assert.equal(model.crossing,true)
assert.ok(model.hubAlpha>0 && model.orbOpacity<1)
advance(155)
assert.equal(model.mode,'hub');assert.equal(model.monthCount,2)
model.openDays();model.detail(26)
assert.equal(model.mode,'memory')
const beforeWrite=writes
model.save();assert.equal(writes,beforeWrite)
gesture('down');assert.equal(model.mode,'days')
gesture('down');assert.equal(model.mode,'hub')
model.collection();model.revisit(11,26)
assert.equal(model.mode,'memory');model.save();assert.equal(writes,beforeWrite)
model.back();assert.equal(model.mode,'favorites')
model.favoriteYear(-1);assert.equal(model.viewYear,2025)
model.back();assert.equal(model.mode,'hub');assert.equal(model.year,2026)
gesture('down',320);assert.equal(model.mode,'home');assert.equal(model.oy,96)
gesture('down',490);assert.equal(model.mode,'atlas')
model.browse(-1);advance(55);assert.ok(model.monthAlpha>0 && model.monthAlpha<1)
advance(55);advance(170);assert.equal(model.month,10);assert.equal(model.monthAlpha,1)
gesture('up',170);assert.equal(model.month,11);assert.equal(model.mode,'atlas')
assert.equal(model.zooming,false)
gesture('up',620);model.primary();assert.equal(model.mode,'pick')
model.back();assert.equal(model.mode,'home')
console.log('Passed: 0.7 navigation, read-only today in history, year reset, transitions and month return')
// Directional transitions also run when the destination is already cached.
function panel(direction){
  assert.equal(Math.sign(model.panelY),direction)
  assert.ok(model.panelAlpha<.3)
  advance(130)
  assert.ok(model.panelAlpha>.3 && model.panelAlpha<1)
  advance(130)
  assert.equal(model.panelAlpha,1);assert.equal(Math.abs(model.panelY),0)
}
panel(-1)
model.primary();panel(1)
gesture('down');panel(-1);assert.equal(model.mode,'home')
gesture('up',320);model.review();panel(1)
model.inspect(0);panel(1)
model.detail(26);panel(1)
for(const view of ['days','review','hub']){
  gesture('down');panel(-1);assert.equal(model.mode,view)
}
model.collection();panel(1)
model.revisit(11,26);panel(1)
gesture('down');panel(-1);assert.equal(model.mode,'favorites')
gesture('down');panel(-1);assert.equal(model.mode,'hub')
gesture('down',320);gesture('down',490)
model.annual();panel(1)
gesture('down');panel(-1);assert.equal(model.mode,'atlas')
console.log('Passed: vertical entry and return for picker, statistics, calendar, detail, favorites and year')
// A dense sky should survive navigation without rebuilding its hidden widgets.
date=[2026,11,26]
const dense={}
for(let d=1;d<=26;d++) dense[d]=String(d%8)+(d%3)+(d%5===1?'!':'')
const fixture={'mood.2026.12':JSON.stringify(dense),'mood.2026.11':'{"4":"01!","30":"22"}'}
storage.get=o=>o.success(fixture[o.key] || '{}')
storage.set=o=>{fixture[o.key]=o.value;o.success()}
const fast=open()
const stableStars=fast.skyStars,stableLights=fast.lights,stableLines=fast.skyLines
fast.home();fast.hub();fast.openDays()
const slots=fast.cells
fast.turn(-1)
assert.equal(fast.cells,slots)
assert.equal(slots[30].visible,false)
assert.equal(slots[3].edge,2)
assert.equal(slots[29].color,fast.colors[2])
fast.turn(1)
assert.equal(slots[30].visible,true)
assert.equal(slots[3].edge,0)
fast.back();fast.review()
const oldWeek=fast.week
fast.turn(-1)
assert.equal(fast.week,oldWeek)
assert.equal(fast.week[6].d,30)
assert.equal(fast.visibleStats.length,2)
fast.turn(1);fast.back();fast.back()
assert.equal(fast.skyStars,stableStars)
assert.equal(fast.skyLines,stableLines)
assert.equal(fast.lights,stableLights)
fast.clearNotice();fast.primary();fast.choose(5);fast.save()
assert.equal(fast.skyStars,stableStars)
assert.equal(fast.lights,stableLights)
assert.equal(fast.todayStar.src,'/common/fav5.png')
assert.ok(fast.flying && !fast.skyLines.some(l=>l.end===26))
fast.stopFlight()
assert.ok(!fast.flying && fast.todayLines.some(l=>l.end===26))
assert.equal(fast.skyLines,stableLines)
fast.home();fast.hub();fast.openDays()
assert.equal(fast.cells[25].color,fast.colors[5])
console.log('Passed: stable dense sky, calendar slots, week labels, changed record and landing')

// Delayed cross-year reads must never change the selected month under a tap.
date=[2027,0,1]
const deferred=[]
storage.get=o=>o.key==='mood.2027.1'?o.success('{"1":"01"}'):deferred.push(o)
const pendingPage=open()
pendingPage.home();pendingPage.hub();pendingPage.openDays();pendingPage.turn(-1)
assert.equal(pendingPage.mode,'days')
assert.equal(pendingPage.year,2027)
pendingPage.detail(1)
deferred.shift().success('{"1":"31!"}')
assert.equal(pendingPage.mode,'memory')
assert.equal(pendingPage.choice,0)
pendingPage.back();pendingPage.turn(-1)
deferred.shift().fail()
assert.equal(pendingPage.mode,'error')
pendingPage.retry();deferred.shift().success('{"31":"52!"}')
assert.equal(pendingPage.mode,'days')
assert.equal(pendingPage.year,2026)
assert.equal(pendingPage.cells[30].edge,2)
pendingPage.back();pendingPage.review();pendingPage.turn(-1)
pendingPage.inspect(0)
deferred.shift().success('{"7":"71"}')
assert.equal(pendingPage.mode,'days')
assert.equal(pendingPage.filter,0)
assert.equal(pendingPage.year,2027)
assert.equal(pendingPage.records[1],'01')
console.log('Passed: delayed month reads, navigation cancellation, cross-year failure and retry')
