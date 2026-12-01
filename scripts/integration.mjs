import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

if (!process.env.TEST_DATABASE_URL)
  throw new Error('TEST_DATABASE_URL is required')
const target = new URL(process.env.TEST_DATABASE_URL)
if (
  !['127.0.0.1', 'localhost', '::1'].includes(target.hostname) ||
  !target.pathname.endsWith('_test')
)
  throw new Error('Only a loopback database ending in _test is allowed')
const backend = process.env.BURROW_PATH
if (!backend) throw new Error('BURROW_PATH is required')
const revision = spawnSync('git', ['rev-parse', 'HEAD'], {
  cwd: backend,
  encoding: 'utf8',
})
if (
  revision.status !== 0 ||
  revision.stdout.trim() !== '21aa1bbdbe0b4a516fdcf02c6bb3b9dab1dabf76'
)
  throw new Error(
    'BURROW_PATH must point to the verified JAM-12 backend revision',
  )
for (const [cmd, args, cwd] of [
  [
    'go',
    [
      'test',
      '-count=1',
      './internal/auth',
      './internal/articles',
      '-run',
      'Integration',
    ],
    backend,
  ],
  [
    'node',
    ['scripts/browser.mjs'],
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  ],
  [
    'node',
    ['scripts/live.mjs'],
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  ],
]) {
  const result = spawnSync(cmd, args, {
    cwd,
    env: process.env,
    stdio: 'inherit',
  })
  if (result.error || result.status !== 0) process.exit(result.status || 1)
}
