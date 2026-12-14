import assert from 'node:assert/strict'
import * as fs from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

const tmp = fs.mkdtempSync(join(import.meta.dirname,'.dsh-install-'))
try {
  const root = join(tmp,'技能 测试'), source = join(tmp,'stage')
  const installer = join(tmp,'install.mjs')
  fs.copyFileSync(join(import.meta.dirname,'..','install.mjs'),installer)
  fs.cpSync(join(import.meta.dirname,'..','stage'),source,{recursive:true})
  const {run} = await import(pathToFileURL(installer).href)
  const go = action => run([action,'--root',root])
  const names = ['dsh-project-manager','planning-with-files','prd-manager']
  const file = join('prd-manager','SKILL.md'), local = join(root,file)
  assert.throws(()=>run(['install','--root']))
  assert.throws(()=>go('invalid'))
  fs.mkdirSync(join(root,'prd-manager'),{recursive:true})
  fs.writeFileSync(local,'user')
  for (const action of ['install','update','uninstall']) assert.throws(()=>go(action))
  assert.equal(fs.readFileSync(local,'utf8'),'user')
  assert.equal(fs.existsSync(join(root,names[0])),false)
  fs.renameSync(join(root,'prd-manager'),join(tmp,'user'))
  go('install')
  assert.deepEqual(fs.readdirSync(root).sort(),names)
  assert.throws(()=>go('install'))
  assert.match(go('update'),/已是当前版本/)
  const original = fs.readFileSync(local,'utf8')
  fs.appendFileSync(local,'edit')
  fs.appendFileSync(join(source,file),'upgrade')
  for (const action of ['update','uninstall']) assert.throws(()=>go(action),/本地改动/)
  assert.equal(fs.readFileSync(local,'utf8'),original+'edit')
  fs.writeFileSync(local,original)
  const saved = go('update').split('Backup: ')[1]
  assert.equal(fs.readFileSync(join(saved,file),'utf8'),original)
  assert.equal(fs.readFileSync(local,'utf8'),original+'upgrade')
  const extra = join(root,'planning-with-files','custom')
  fs.mkdirSync(extra)
  assert.throws(()=>go('uninstall'),/本地改动/)
  fs.rmdirSync(extra)
  const backup = go('uninstall').split('Backup: ')[1]
  assert.deepEqual(fs.readdirSync(root),[])
  assert.deepEqual(fs.readdirSync(backup).sort(),names)
  assert.equal(fs.readFileSync(join(backup,file),'utf8'),original+'upgrade')
  console.log('Installer checks passed')
} finally {
  fs.rmSync(tmp,{recursive:true,force:true})
}
