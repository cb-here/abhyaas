import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(root, process.argv[2] ?? '../cbhere/support_agent_ai')
const chapters = join(root, 'src/content/support-agent/chapters')

const NEVER = [/seed\.py$/, /\.env/]

const PRIVATE = [
  ['an email address', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
  ['a phone number', /(?<!\d)[6-9]\d{9}(?!\d)/],
  ['an API key', /\bsk-[\w-]{16,}/],
  ['a database URL with a password', /postgres\w*(\+\w+)?:\/\/[^\s"']+:[^\s"']+@/]
]

const paths = new Set()

for (const file of readdirSync(chapters)) {
  const text = readFileSync(join(chapters, file), 'utf8')

  for (const [, path] of text.matchAll(/['"]((?:app|migrations|tests|playground)\/[^'"\s]+\.py)['"]/g)) paths.add(path)
}

const problems = []
const files = {}

for (const path of [...paths].sort()) {
  if (NEVER.some(rule => rule.test(path))) {
    problems.push(`${path}: this file is private, remove it from the chapter`)
    continue
  }

  let code

  try {
    code = readFileSync(join(source, path), 'utf8')
  } catch {
    problems.push(`${path}: not found in ${source}`)
    continue
  }

  for (const [what, rule] of PRIVATE) if (rule.test(code)) problems.push(`${path}: contains ${what}`)

  files[path] = code.trimEnd()
}

if (problems.length) {
  console.error(`Nothing was written.\n${problems.map(p => `  - ${p}`).join('\n')}`)
  process.exit(1)
}

const synced = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

writeFileSync(join(root, 'src/content/support-agent/code.json'), `${JSON.stringify({ synced, files }, null, 2)}\n`)
console.log(`Copied ${Object.keys(files).length} files.`)
