/* Verify every "ready" LLD topic's code examples.
 *
 * For each topic in src/lib/lld.js, writes the Java / Python / Go / TypeScript /
 * C++ sources to a temp dir, compiles + runs each, and asserts that all five
 * produce output byte-for-byte identical to the topic's stored `output`.
 *
 *   node scripts/verify-lld.mjs              # verify all
 *
 * Requires: java+javac (17+), python3, go, node (22+, for --experimental-strip-types), g++.
 */
import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const here = dirname(fileURLToPath(import.meta.url))
const LLD = resolve(here, '../src/lib/lld.js')
const WORK = mkdtempSync(resolve(tmpdir(), 'lld-verify-'))
const { TOPICS, LANGS } = await import(pathToFileURL(LLD).href)

const FILE = { Java: 'Main.java', Python: 'm.py', Go: 'm.go', TypeScript: 'm.ts', 'C++': 'm.cpp' }

function run(lang, dir) {
  const opt = { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
                env: { ...process.env, GOFLAGS: '', GOTOOLCHAIN: 'local' } }
  switch (lang) {
    case 'Python':     return execFileSync('python3', ['m.py'], opt)
    case 'TypeScript': return execFileSync('node', ['--experimental-strip-types', 'm.ts'], opt)
    case 'Go':         return execFileSync('go', ['run', 'm.go'], opt)
    case 'Java':       execFileSync('javac', ['Main.java'], opt); return execFileSync('java', ['-cp', '.', 'Main'], opt)
    case 'C++':        execFileSync('g++', ['-std=c++17', '-O1', '-o', 'bin', 'm.cpp'], opt); return execFileSync('./bin', [], opt)
    default: throw new Error('unknown language ' + lang)
  }
}

const norm = (s) => s.replace(/\s+$/, '')
let pass = 0, fail = 0

for (const [section, list] of Object.entries(TOPICS)) {
  for (const t of list) {
    if (t.status !== 'ready' || !t.code) continue
    const expected = norm(t.output)
    const mismatches = []
    for (const lang of LANGS) {
      if (!t.code[lang]) { mismatches.push([lang, 'MISSING']); continue }
      const dir = resolve(WORK, `${section}-${t.key}-${lang.replace(/\W/g, '')}`)
      rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
      writeFileSync(resolve(dir, FILE[lang]), t.code[lang])
      let out
      try { out = norm(run(lang, dir)) }
      catch (e) { out = 'ERROR: ' + String(e.stderr || e.message).split('\n').slice(0, 4).join(' | ') }
      if (out !== expected) mismatches.push([lang, out])
    }
    if (mismatches.length === 0) { pass++; console.log(`PASS  ${section}/${t.key}`) }
    else {
      fail++; console.log(`FAIL  ${section}/${t.key}`)
      console.log(`  expected: ${JSON.stringify(expected)}`)
      for (const [lang, out] of mismatches) console.log(`  ${lang}: ${JSON.stringify(out)}`)
    }
  }
}

rmSync(WORK, { recursive: true, force: true })
console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
