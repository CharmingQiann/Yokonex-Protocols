const readReport = require('./decoder.js')
// 同一条合成通知按两个设备角色解析，不建立设备连接。
const sample = '35 15 00 01 01 02 19'
for (const role of ['V3 泵','V3 口塞']) {
  console.log(role, readReport(role, sample))
}
