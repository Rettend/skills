import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const review = process.argv.includes('--review')
const today = new Date().toISOString().slice(0, 10)
const failures: string[] = []
let skills = 0
let dated = 0

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return []
    const path = resolve(directory, entry.name)
    return entry.isDirectory() ? files(path) : [path]
  })
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

for (const path of files(root).filter(path => path.endsWith('.md'))) {
  const name = relative(root, path).replaceAll('\\', '/')
  const text = readFileSync(path, 'utf8')
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)?.[1] ?? ''
  let metadata: Record<string, unknown> = {}
  try {
    if (frontmatter) {
      const parsed = Bun.YAML.parse(frontmatter)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Expected a mapping')
      metadata = parsed as Record<string, unknown>
    }
  } catch {
    failures.push(`${name}: invalid YAML frontmatter`)
  }

  if (name.endsWith('/SKILL.md')) {
    skills++
    const id = name.split('/').at(-2)!
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 64) failures.push(`${name}: invalid skill ID`)
    for (const field of ['name', 'description']) {
      const value = metadata[field]
      if (typeof value !== 'string' || !value.trim()) failures.push(`${name}: ${field} must be a nonempty string`)
    }
  }

  const reviewed = metadata.reviewed
  const after = metadata.review_after
  if (reviewed !== undefined || after !== undefined) {
    dated++
    if (typeof reviewed !== 'string' || typeof after !== 'string' || !validDate(reviewed) || !validDate(after) || after <= reviewed) {
      failures.push(`${name}: invalid review dates`)
    } else if (review) {
      console.log(`${after <= today ? 'Due' : 'Next'} ${after}: ${name} (reviewed ${reviewed})`)
    }
  } else if (/^skills\/project\/references\//.test(name)) {
    failures.push(`${name}: stack reference needs review dates`)
  }

  // Inline Markdown links are the project's link convention; skip fenced examples.
  const prose = text.replace(/```[\s\S]*?```/g, '')
  for (const match of prose.matchAll(/\[[^\]]*\]\(([^\s)]+)\)/g)) {
    const target = match[1]!
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) continue
    const local = decodeURIComponent(target.split(/[?#]/)[0]!)
    if (local && !existsSync(resolve(dirname(path), local))) failures.push(`${name}: broken link ${target}`)
  }
}

if (skills === 0) failures.push('No skills found')
if (review) console.log('Review upstream sources and run the documented checks before changing review dates.')
if (failures.length) {
  console.error(failures.join('\n'))
  process.exitCode = 1
} else {
  console.log(`Checked ${skills} skills and ${dated} dated references.`)
}
