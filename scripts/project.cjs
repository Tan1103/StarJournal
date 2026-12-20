// The toolkit scans nested projects for system features. Stage only Star Journal.
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname,'..')
fs.mkdirSync(path.join(root,'.local'),{recursive:true})
const stage = fs.mkdtempSync(path.join(root,'.local','starjournal-'))
process.on('exit',()=>fs.rmSync(stage,{recursive:true,force:true}))
for (const item of ['src','package.json','sign']) {
  const source=path.join(root,item)
  if(fs.existsSync(source)) fs.cpSync(source,path.join(stage,item),{recursive:true})
}
const modules=path.join(stage,'node_modules')
if(!fs.existsSync(modules)) fs.symlinkSync(path.join(root,'node_modules'),modules,'dir')
const task=process.argv[2]
const args=task==='start' ? [path.join(root,'scripts/start.cjs')] : [path.join(root,'node_modules/aiot-toolkit/lib/bin.js'),task]
const result=spawnSync(process.execPath,[...args,...process.argv.slice(3)],{cwd:stage,stdio:'inherit'})
if(result.status!==0) process.exit(result.status || 1)
if(task!=='start'){
  const name=fs.readdirSync(path.join(stage,'dist')).find(n=>n.endsWith('.'+require('../package.json').version+'.rpk') && n.includes('.'+(task==='build'?'debug':'release')+'.'))
  if(!name) throw Error('未生成星绪安装包')
  fs.mkdirSync(path.join(root,'dist'),{recursive:true})
  fs.copyFileSync(path.join(stage,'dist',name),path.join(root,'dist',name))
  fs.cpSync(path.join(stage,'build'),path.join(root,'build'),{recursive:true})
}
