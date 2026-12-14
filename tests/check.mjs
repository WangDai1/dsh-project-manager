import assert from 'node:assert/strict'
import {audit} from '../stage/dsh-project-manager/scripts/check.mjs'
const plan='### Phase 1: 导出\n- **Status:** complete\n## Next Step\n交付'
const ok='- VERIFY 1 PASS | node test.js 2/2'
assert.equal(audit(plan,ok).ready,true)
for(const [p,l] of [['',ok],[plan+'\n'+plan,ok],[plan,''],[plan,ok+'\n- VERIFY 1 FAIL | 重测失败'],[plan.replace('complete','pending'),ok],[plan.replace('complete','unknown'),ok],[plan,ok.replace('node test.js 2/2',' ')],[plan.replace('交付',''),ok],[plan,ok+'\n- VERIFY 1 STALE | 修改代码']]) assert.equal(audit(p,l).ready,false)
console.log('10 checks passed')