import {readFileSync,lstatSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export function audit(plan,log){
 const errors=[], phases=[], latest=new Map()
 let phase
 for(const line of plan.split(/\r?\n/)){
  if(/^#{1,3} /.test(line)) phase=null
  if(/^### Phase/.test(line)){
   const m=line.match(/^### Phase ([1-9]\d*):\s*\S/)
   if(!m||phases.some(p=>p.id===m[1])){errors.push('阶段编号重复或格式异常');continue}
   phase={id:m[1],status:[]}; phases.push(phase)
  }
  if(phase&&line.startsWith('- **Status:**'))phase.status.push(line.slice(13).trim())
 }
 for(const line of log.split(/\r?\n/))if(line.startsWith('- VERIFY ')){
  const m=line.match(/^- VERIFY ([1-9]\d*) (PASS|FAIL|STALE) \| (\S.*)$/)
  if(!m||!phases.some(p=>p.id===m[1]))errors.push('验证行异常或无对应阶段')
  else latest.set(m[1],m[2])
 }
 const next=plan.match(/^## Next Step[ \t]*\r?\n(?:[ \t]*\r?\n)*([^#\r\n].*)/m)?.[1].trim()
 if(!next)errors.push('缺少下一步')
 if(!phases.length)errors.push('缺少阶段')
 if(/^\s*- \[ \]/m.test(plan))errors.push('有未勾选项')
 for(const {id,status} of phases){
  if(status.length!==1||status[0]!=='complete')errors.push(`阶段 ${id} 未完成或状态异常`)
  if(latest.get(id)!=='PASS')errors.push(`阶段 ${id} 缺少有效通过记录`)
 }
 return {ready:!errors.length,next,phases,errors}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const id=process.argv[2]
  if(!/^[a-z0-9][a-z0-9-]{0,95}$/.test(id??''))throw Error('需要计划 ID')
  const dir='.planning/'+id
  for(const p of ['.planning',dir])if(!lstatSync(p).isDirectory())throw Error('目录异常')
  const texts=['task_plan','progress','findings'].map(n=>{const p=`${dir}/${n}.md`;if(!lstatSync(p).isFile())throw Error(p);return readFileSync(p,'utf8')})
  const result=audit(...texts); console.log(JSON.stringify(result));process.exitCode=result.ready?0:1
 }catch(e){console.error(e.message);process.exitCode=2}
}
