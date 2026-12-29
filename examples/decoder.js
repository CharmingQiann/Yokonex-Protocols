// 只解析已有的通知或数据字段。无蓝牙与网络接口。
function readReport(role,hex){
 if(role==='吸奶器 · 通知流')return readBreastStream(hex)
 const raw=hex.replace(/\s+/g,'').toUpperCase()
 if(!/^(?:[A-F0-9]{2}){2,64}$/.test(raw)) throw Error('请提供 2 至 64 个完整的十六进制字节')
 const b=raw.match(/../g).map(n=>parseInt(n,16)),p=raw.slice(0,4),q=raw.slice(0,6)
 const u=i=>(256*b[i]+b[i+1]),check=(n)=>{
   if(b.length!==n)throw Error('长度应为 '+n+' B')
   if((b.slice(0,-1).reduce((a,x)=>a+x,0)&255)!==b[n-1])throw Error('SUM8 不符')
 }
 const bat=i=>{if(b[i]>100)throw Error('电量超出 0–100');return {电量百分比:b[i]}}
 const pct=i=>({原始电量:b[i],显示百分比:Math.min(100,Math.round(b[i]*100/90))})
 const bad=()=>{throw Error('未收录该角色的此类上报，请核对设备与数据方向')}
 // 6063 的游戏状态入口只消费部分字段，和标准帧的完整性检查分开。
 if(role==='TD / FJB 游戏状态'){
  const tail=i=>({未解释尾部:raw.slice(i*2),校验:'游戏分支未检查 SUM8，仅提取字段'})
  if(p==='3510'&&b.length>=7)return {modelCode:raw.slice(4,6),firmwareVersion:raw.slice(6,8),rawParameters:b.slice(4,7),...tail(7)}
  if(q==='351301'&&b.length>=4)return {battery:b[3],...tail(4)}
  bad()
 }
 if(role==='电击器 · 游戏状态'){
  if(p!=='3571'||b.length<5)bad()
  check(b.length)
  if(b[2]===1||b[2]===2)return {[b[2]===1?'contactA':'contactB']:b[3]}
  if(b[2]===4)return {battery:b[3]}
  if(b[2]===5&&b.length>=6)return {steps:u(3)}
  if(b[2]===7&&b[3]<=1)return {light:b[3]===1}
  bad()
 }
 // 只能确认触发时机的包保留未知部分，不把应用估算频率解释成设备载荷。
 if(role==='TD / FJB 标准' && p==='3514')return {事件:'播放节拍',未解释尾部:raw.slice(4),校验:'只确认前缀'}
 if(b.length<3)bad()
 if(role==='签名授权锁'){
  if(p==='3611'){check(4);return bat(2)}
  if(p==='3601'){check(4);return {设备异常码:b[2]}}
  if(p==='3640'){check(10);return {状态原值:b[8],说明:'仅字段解析，未核验连接或授权结果'}}
  // 不显示设备地址或会话字段，不用单帧判断机械状态。
  if(p==='3613'){check(5);return {未定义数据:raw.slice(4,8),说明:'无法从此分支确认是版本号'}}
  if(p==='3602'){check(25);return {类型:'设备会话信息',说明:'身份与会话字段已省略'}}
  if(p==='3641'){
   check(27)
   const names=['已下发待确认','应用显示成功','授权签名无效','授权失效','设备或会话不匹配','不支持','未完成','无效指令','忙']
   return {操作类型:b[24],结果码:b[25],应用含义:b[24]===1?(names[b[25]]||'未知结果'):'操作类型未确认',说明:'未关联会话，不确认机械状态'}
  }
 }
 if(role==='电击器'){
  if(p==='3613'){check(5);return {硬件:b[2],软件:b[3]}}
  if(p!=='3571')bad()
  const n={1:9,2:9,3:5,4:5,5:6,6:16,7:5,85:5}[b[2]]
  if(!n)bad();check(n)
  switch(b[2]){
   case 1:case 2:return {通道:b[2]===1?'A':'B',连接:b[3],开关:b[4],强度原值:u(5),模式:b[7]}
   case 3:return {马达状态:b[3]}
   case 4:return bat(3)
   case 5:return {步数:u(3)}
   case 6:{
    const signed=i=>(u(i)<<16)>>16
    return {有符号加速度原值:[3,5,7].map(signed),陀螺仪原码:[9,11,13].map(u),有符号陀螺仪原值:[9,11,13].map(signed)}
   }
   case 7:if(b[3]>1)throw Error('灯状态异常');return {灯:b[3]}
   case 85:return {异常码:b[3]}
  }
 }
 if(role==='训练器'){
  if(q==='3571F0')return {事件:'训练页计数',说明:'第二训练页暂停时忽略此事件',未解释尾部:raw.slice(6),校验:'只确认前缀'}
  if((q==='357107'||q==='357108')&&b.length>=7){
   const green=q==='357107'
   return {第一组:u(3),第二组:u(5),页面数组:green?'kps':'jls',曲线颜色:green?'绿色':'红色',曲线读数:u(5),每路缓存点数上限:100,未解释尾部:raw.slice(14),校验:'按页面最少读取字段，单位与尾部未确认'}
  }
  if(q==='357101'){check(9);return {连接:b[3],开关:b[4],强度原值:u(5),模式:b[7]}}
  if(q==='357102'){check(5);return {马达状态:b[3]}}
  if(q==='357155'){check(5);return {异常码:b[3]}}
  if(q==='357103'){check(5);return bat(3)}
  if(q==='357104'){check(6);return {压力原值:u(3)}}
  if(q==='357105'){check(5);const x=b[3];return {原值:x,厘米:Math.round(10*Math.max(0,Math.min(16,x>=106?8*(148-x)/42:8+8*(106-x)/70)))/10}}
 }
 if(role==='TD / FJB 标准'){
  if(p==='3510'){check(10);return {型号:b[2],版本:b[3],模式数量:b.slice(4,7)}}
  if(q==='351301'){check(5);return bat(3)}
 }
 // 泵系只解释已知字段，不假定所有通知都包含相同的尾部校验。
 if(['V3 泵','V3 口塞'].includes(role)){
  const m=role==='V3 口塞',note={校验:'仅提取字段，未确认尾部格式'}
  if(p==='3514')return {...pct(2),未解释尾部:raw.slice(6),...note}
  if(p==='3515'&&b.length>=7){
   const a=u(m?4:2),v=u(m?2:4)
   return {挤压:a,压力:v,温度原值:b[6],水温显示摄氏度:b[6],页面事件:m?'_mouth_pump_update':'_update_kps',事件字段:{a,b:v,wen:b[6]},未解释尾部:raw.slice(14),...note}
  }
  if(p==='3516'&&m&&b.length>=4)return {计时原值:u(2),未解释尾部:raw.slice(8),...note}
  if(p==='3513'&&!m&&b.length>=5)return {气路状态:b[2],气路等级:b[3],水路等级:b[4],未解释尾部:raw.slice(10),...note}
 }
 if(role==='泵 V1 / V2 已解析内容'&&b.length===16){
  if(raw.startsWith('BF0FB001'))return {气路状态:b[4],水路状态:b[5],依据:'一代规范，V2 未实测'}
  if(raw.startsWith('BF0FB003'))return pct(4)
  if(raw.startsWith('BF0FB002'))return {挤压:u(4),压力:u(6)}
 }
 // 页面事件检查与共享接收器分开。这里只比较字节条件，无连接上下文。
 if(role==='豌豆荚 · 页面通知'){
  if(b[0]!==54)bad()
  check(b.length)
  if(p==='3633'&&b.length>=7)return {页面事件:'_wdj_data_update',数据原值:u(2),未解释区:raw.slice(8,-2),符合共享解析条件:b.length===7&&u(4)===0}
  if(p==='3611'&&b.length>=4)return {页面电量原值:b[2],符合共享解析条件:b.length===4&&b[2]<=100}
  bad()
 }
 if(['豌豆荚','吸奶器'].includes(role)){
  const both=role==='吸奶器',side=both?{侧标记:raw.slice(0,2),应用侧名:b[0]===54?'左':'右'}:{}
  if(b[0]!==54&&!(both&&b[0]===55))bad()
  const n=(both?{1:4,17:4,18:4,19:5,34:7,50:8,51:7}:{1:4,17:4,18:4,32:7,34:5,50:8,51:7})[b[1]]
  if(!n)bad();check(n)
  const pressure=i=>{if(u(i)>30000)throw Error('原始压力超出解析范围');return u(i)/1000}
  switch(b[1]){
   case 1:return {...side,异常码:b[2]}
   case 17:return {...side,...bat(2)}
   case 18:if(both&&![0,255].includes(b[2]))throw Error('灯状态异常');return {...side,灯亮:b[2]===255}
   case 19:return {...side,硬件:b[2],固件:b[3]}
   case 32:return {电路:b[2],回路显示:['未检测','放电中','已检测'][b[2]]||'未知',工作:b[3]===255,强度原值:b[4],模式:b[5]}
   case 34:return both?{...side,振动:b[2],摆动:b[3],目标压力kPa:pressure(4)}:{吸力:b[2],振动:b[3]}
   case 50:if(both&&b.slice(4,7).some(Boolean))throw Error('压力保留位非零');return both?{...side,未校准压力kPa:pressure(2)}:{压力原值:u(2)}
   case 51:if(!both&&u(4))throw Error('共享解析器要求保留位为零');return both?{...side,ADC:u(2)*65536+u(4)}:{夹力原值:u(2),原始夹紧力显示gf:u(2)}
  }
 }
 bad()
}
// 3b7c 先检查帧边界，再检查字段。竖线分隔同一连接的多次通知。
function readBreastStream(hex){
 if(hex.length>4096)throw Error('通知流最多 4096 个字符')
 const sizes={1:4,17:4,18:4,19:5,34:7,50:8,51:7}
 const buf=[],reports=[]
 let skipped=0,rejected=0
 for(const chunk of hex.split('|')){
  const raw=chunk.replace(/\s+/g,'')
  if(!/^(?:[A-Fa-f0-9]{2})+$/.test(raw))throw Error('每段应包含完整的十六进制字节')
  buf.push(...raw.match(/../g).map(x=>parseInt(x,16)))
  while(buf.length>=3){
   const n=sizes[buf[1]]
   if(![54,55].includes(buf[0])||!n){buf.shift();skipped++;continue}
   if(buf.length<n)break
   const frame=buf.slice(0,n)
   const sum=frame.slice(0,-1).reduce((x,y)=>x+y,0)&255
   if(sum!==frame[n-1]||(frame[1]===50&&frame.slice(4,7).some(Boolean))){
    buf.shift();skipped++;continue
   }
   buf.splice(0,n)
   // 电量、灯态、压力越界时已消费完整候选帧，避免把载荷重新当作帧头。
   if((frame[1]===17&&frame[2]>100)||(frame[1]===18&&![0,255].includes(frame[2]))){
    rejected++;continue
   }
   const i=frame[1]===50?2:frame[1]===34?4:null
   if(i!==null&&256*frame[i]+frame[i+1]>30000){rejected++;continue}
   reports.push(readReport('吸奶器',frame.map(x=>x.toString(16).padStart(2,'0')).join('')))
  }
 }
 return {报告:reports,有效帧数:reports.length,跳过字节数:skipped,字段越界帧数:rejected,待续字节数:buf.length}
}
if(typeof module!=='undefined')module.exports=readReport
