import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {audit} from '../stage/dsh-project-manager/scripts/check.mjs'
const load = name => readFileSync(new URL(`../demo/.planning/2026-12-14-export/${name}.md`,import.meta.url),'utf8')
const result = audit(load('task_plan'), load('progress'))
assert.equal(result.ready,false)
assert.equal(result.phases.length,2)
assert.match(result.next,/T02/)
assert.ok(result.errors.length && result.errors.every(s=>s.includes('阶段 2')))
assert.ok(load('findings').trim())
console.log('Demo recovery passed')
