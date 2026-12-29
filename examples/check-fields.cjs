const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const {groups, recordCount} = JSON.parse(read('reference/tx.json'))
const {devices} = JSON.parse(read('reference/devices.json'))
const source = JSON.parse(read('reference/evidence.json'))
const names = new Map(devices.map(d=>[d.name,d.transmitSection]))
const seen = new Set()
const summary = read('Bluetooth/TX.md')
let n=0
// 规格中的固定长度与发送字段逐个核对，变长记录只能在段末有动态载荷。
const sizes={
 LOCK:[4,4,3,90,16,16,16],
 ELE:[10,10,12,null,4,4,4,4,4,4,5,5,9,8],
 OS:[3,5,6,16,16,5,5,6,6],
 PUMP:[16,16,16,16,16,16,6,6,6,6],
 TRAINER:[7,8,4,4,4,10],
 PEA:[4,4,5,8,10,null,8,null,4,null,4],
 BREAST:[4,4,8,null,4,null,4]
}
for(const [key,group] of Object.entries(groups)){
 const doc=read('Bluetooth/'+group.title+'.md')
 assert.deepEqual(group.records.map(r=>r.bytes),sizes[key]||[],key)
 for(const id of group.modules)assert(id in source.offsets7 || id===source.extra7.id,id)
 for(const r of group.records){
  n++
  assert(doc.includes(r.command)&&summary.includes(r.command))
  assert(r.broadcastNames.length>0)
  for(const name of r.broadcastNames){assert.equal(names.get(name),key);seen.add(name)}
  let at=0
  for(const f of r.fields){
   assert.equal(f.offset,at===null?'末位':at)
   assert(f.meaning.length)
   if(typeof f.width==='number'){
    assert(Number.isInteger(f.width)&&f.width>0)
    if(at!==null)at+=f.width
    else assert.equal(f.meaning,'SUM8')
   }else{
    assert(at!==null&&r.notes.length>0)
    at=null
   }
  }
  assert.equal(at,r.bytes)
  if(r.format==='sum')assert.equal(r.fields.at(-1).meaning,'SUM8')
  if(['enc16','opaque','pad16'].includes(r.format))assert.equal(r.bytes,16)
 }
}
assert.equal(n,recordCount)
assert.equal(names.size,25)
assert.equal(seen.size,names.size)
console.log('通过字段检查',n,'条记录，',seen.size,'个广播名')
// 直接核对离线页中的 JSON，不执行页面脚本。
const {records,recordCount:rxCount}=JSON.parse(read('reference/rx.json'))
const page=read('examples/index.html')
const data=JSON.parse(page.split('const data=')[1].split('const $=id=>')[0])
assert.equal(records.length,rxCount)
// 网页同时保存结构化字段和显示文本，两者都要与发送清单一致。
function fieldLabel({offset, width, meaning}) {
 let range
 if(offset==='末位')range='末字节'
 else if(typeof width!=='number')range=offset+' 起'
 else range=width===1?String(offset):offset+'–'+(offset+width-1)
 return '['+range+'] '+meaning
}
const expectedTx=Object.entries(groups).flatMap(([section,group])=>
 group.records.map(r=>({
  ...r,section,group:group.title,
  detail:r.fields.map(fieldLabel).join('，'),
  length:r.bytes===null?'变长':r.bytes+' B'
 }))
)
assert.deepEqual(data.transmit,expectedTx)
assert.deepEqual(data.refs,source.official)
assert.deepEqual(data.receive,records)
assert.deepEqual(data.devices,devices)
// 只按已核实的广播名匹配产品，不能将同一协议分支的其他设备也标为该产品。
const {lockProducts}=JSON.parse(read('reference/devices.json'))
assert.deepEqual(data.lockProducts,lockProducts)
for(const [name,product] of Object.entries(lockProducts.modelMapping)){
 const item=devices.find(d=>d.name===name)
 assert.equal(item.section,'LOCK')
 assert.equal(item.product+(item.variant||''),product)
 assert(lockProducts.mappingSource[name])
}
assert.deepEqual(data.cases,source.tests.examples)
assert(page.includes(read('examples/decoder.js').trim()))
const rxdoc=read('Bluetooth/RX.md')
const rxSeen=new Set(), unique=new Set()
for(const r of records){
 const id=r.role+'/'+r.prefix
 assert(!unique.has(id),id)
 unique.add(id)
 assert(rxdoc.includes(r.fields))
 assert(rxdoc.includes(r.validation))
 assert(read(r.doc).includes('RX.md'))
 assert(r.models.length>0)
 for(const name of r.models){assert.equal(names.get(name),r.section);rxSeen.add(name)}
 const size=Number(String(r.length).replace('≥',''))
 assert(Number.isInteger(size)&&size>=2)
 for(const match of r.fields.matchAll(/\[(\d+)(?:–(\d+))?\]/g)){
  assert(Number(match[2]||match[1])<size,id)
 }
}
assert.equal(rxSeen.size,names.size)
console.log('通过接收定义检查',rxCount,'条记录，',rxSeen.size,'个广播名')
// 同一个编号在不同资源中可能指向不同代码。网页位置须与安装包索引一致。
const cross=JSON.parse(read(source.crossPlatformEvidence))
assert.equal(cross.pairs.length,75)
assert.equal(Object.keys(data.pairs).length,cross.pairs.length)
for(const row of cross.pairs){
 const {a,i,script}=row
 assert.deepEqual(data.pairs[a.id],{id:i.id,span:i.span,aa:a.span,file:script})
 for(const s of [a,i]){
  assert(s.span[0]>=0 && s.span[1]>s.span[0])
  assert(/^[a-f0-9]{64}$/.test(s.sha256))
 }
 if(source.offsets7[a.id])assert.deepEqual(source.offsets7[a.id],a.span)
}
for(const section of data.sections)for(const key of section.ids){
 assert(data.pairs[key] || key===cross.androidOnlyCandidate.android.id,key)
}
for(const {name} of devices){
 const matches=cross.broadcastLiterals[name]
 assert(matches?.a.length && matches?.i.length,name)
}
assert.deepEqual(source.tests,JSON.parse(require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'test.cjs')])))
console.log('通过双端模块、广播名和样例一致性检查')
