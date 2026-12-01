import { execFileSync } from 'node:child_process'

const unformatted = execFileSync('gofmt', ['-l', 'scripts/hash.go'], {
  encoding: 'utf8',
}).trim()
if (unformatted) {
  console.error(`Go files need formatting: ${unformatted}`)
  process.exit(1)
}
