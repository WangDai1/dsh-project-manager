import {createHash} from 'node:crypto'
import * as fs from 'node:fs'
import {homedir} from 'node:os'
import {join, dirname, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const names = ['dsh-project-manager', 'planning-with-files', 'prd-manager']
const marker = '.dsh-project-manager.sha256'
const usage = `node install.mjs install|update|uninstall [--root <技能目录>]
默认 ~/.agents/skills。更新和卸载仅处理此安装器管理且内容未改动的技能。
旧版移动到技能目录同级的 .dsh-backup-*。更新使用当前仓库的 stage 内容。`
const stat = p => fs.lstatSync(p, {throwIfNoEntry:false})

// Include empty directories and file names, not just concatenated file bytes.
function digest(dir, installed = false) {
  const hash = createHash('sha256')
  function visit(path, prefix) {
    if (!stat(path)?.isDirectory()) throw Error(`需要普通目录 ${path}`)
    for (const name of fs.readdirSync(path).sort()) {
      const file = join(path, name), info = fs.lstatSync(file)
      if (!prefix && name === marker && installed) continue
      const key = prefix + name
      if (info.isDirectory()) {
        hash.update(JSON.stringify([key, 'dir']))
        visit(file, key + '/')
      } else if (info.isFile()) {
        hash.update(JSON.stringify([key, info.size])).update(fs.readFileSync(file))
      } else throw Error(`链接或特殊文件 ${file}`)
    }
  }
  visit(dir, '')
  if (!stat(join(dir,'SKILL.md'))?.isFile()) throw Error(`缺少 SKILL.md ${dir}`)
  return hash.digest('hex')
}

function check(dir, name) {
  const tag = join(dir, marker)
  if (!stat(dir)?.isDirectory() || !stat(tag)?.isFile()) throw Error(`未托管的同名目录或安装缺失 ${dir}`)
  const hash = digest(dir, true)
  if (fs.readFileSync(tag,'utf8') !== `${name} ${hash}\n`) throw Error(`保留本地改动 ${dir}`)
  return hash
}

export function run(args) {
  const [action, flag, value] = args
  if (args.length === 1 && action === '--help') return usage
  if (!['install','update','uninstall'].includes(action) ||
      !(args.length === 1 || (args.length === 3 && flag === '--root' && value.trim() && !value.startsWith('--')))) throw Error(usage)
  const root = resolve(value ?? join(homedir(),'.agents','skills'))
  const parent = dirname(root)
  if (root === parent || (stat(root) && !stat(root).isDirectory())) throw Error(`技能目录异常 ${root}`)
  const stage = join(import.meta.dirname, 'stage')
  if (action !== 'uninstall' && !stat(stage)?.isDirectory()) throw Error(`缺少普通目录 ${stage}`)
  const jobs = names.map(name => {
    const target = join(root,name), source = join(stage,name)
    if (action === 'install' && stat(target)) throw Error(`同名目录已存在 ${target}`)
    const old = action === 'install' ? null : check(target,name)
    const next = action === 'uninstall' ? null : digest(source)
    return {name,target,source,old,next}
  }).filter(job => job.old !== job.next)
  if (!jobs.length) return `已是当前版本 ${root}`
  if (action === 'install') fs.mkdirSync(root,{recursive:true})
  const temp = action === 'uninstall' ? null : fs.mkdtempSync(join(parent,'.dsh-stage-'))
  let backup
  const undo = []
  const move = (from,to) => {
    if (stat(to)) throw Error(`目标已存在 ${to}`)
    fs.renameSync(from,to)
  }
  try {
    if (temp) for (const {name,source,next} of jobs) {
      const copy = join(temp,name)
      fs.cpSync(source,copy,{recursive:true,force:false,errorOnExist:true})
      fs.writeFileSync(join(copy,marker),`${name} ${next}\n`,{flag:'wx'})
      check(copy,name)
    }
    if (action !== 'install') backup = fs.mkdtempSync(join(parent,'.dsh-backup-'))
    for (const {name,target,old} of jobs) {
      if (backup) {
        const saved = join(backup,name)
        move(target,saved)
        undo.push(() => move(saved,target))
        if (check(saved,name) !== old) throw Error(`安装内容已变动 ${name}`)
      }
      if (temp) {
        const copy = join(temp,name)
        move(copy,target)
        undo.push(() => move(target,copy))
      }
    }
  } catch (error) {
    const failures = []
    for (const rollback of undo.reverse()) {
      try { rollback() } catch (e) { failures.push(e.message) }
    }
    throw Error([error.message, ...failures, backup, temp].filter(Boolean).join('\n'))
  }
  if (temp) fs.rmdirSync(temp)
  return `${action} ${jobs.map(j=>j.name).join(', ')} @ ${root}` + (backup ? `\nBackup: ${backup}` : '')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { console.log(run(process.argv.slice(2))) }
  catch (error) { console.error(error.message); process.exitCode = 1 }
}
