/**
 * Asks the real Git on this computer what it says to the lines in cases.ts, and
 * writes that to replies.json. Run it again after a new Git comes out.
 *
 *   node tests/git/record.mjs      (on a Mac)
 *
 * Every line gets a throwaway folder that holds the same files, byte for byte,
 * as the engine has at that moment. Git runs there with settings of its own and
 * cannot see the repository around it.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const path = file => fileURLToPath(new URL(file, import.meta.url))
const load = async file => (await runnerImport(path(file), { logLevel: 'error' })).module
const [{ cases }, { worldOf }, { perform }, { split }] = await Promise.all(
  ['cases.ts', '../../src/engine/git/world.ts', '../../src/engine/git/commands/index.ts', '../../src/engine/git/words.ts'].map(load),
)

/** Copies the engine's folders to the disk, with addresses that lead to the copy. */
function unpack(files, root, at = '') {
  mkdirSync(root + at, { recursive: true })
  for (const name of files.list(at || '/')) {
    const from = `${at}/${name}`
    if (files.isFolder(from)) unpack(files, root, from)
    else writeFileSync(root + from, name === 'config' ? files.read(from).replaceAll('= /home/you', `= ${root}/home/you`) : files.bytes(from))
  }
}

/** Runs one line as if a person had typed it: `script` gives Git a terminal, so its lines come in the order a person sees. */
function ask(root, { cwd, time }, args) {
  const clock = `${time + 60} +0000`
  const { stdout } = spawnSync('script', ['-q', '/dev/null', 'git', ...args], {
    cwd: root + cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    env: {
      PATH: process.env.PATH,
      HOME: `${root}/home/you`,
      LC_ALL: 'C',
      GIT_PAGER: 'cat',
      GIT_CONFIG_NOSYSTEM: '1',
      GIT_CEILING_DIRECTORIES: `${root}/home:${root}`,
      GIT_MERGE_AUTOEDIT: 'no',
      // Takes the message as it is, where Git would open an editor.
      GIT_EDITOR: 'true',
      GIT_AUTHOR_DATE: clock,
      GIT_COMMITTER_DATE: clock,
      GIT_CONFIG_COUNT: '2',
      GIT_CONFIG_KEY_0: 'init.defaultBranch',
      GIT_CONFIG_VALUE_0: 'main',
      GIT_CONFIG_KEY_1: 'color.ui',
      GIT_CONFIG_VALUE_1: 'false',
    },
  })
  // The terminal first shows that nobody is typing. A line that draws over itself leaves only its last state.
  const lines = stdout.replace('^D\b\b', '').replaceAll('\r\n', '\n').split('\n')
  return lines.map(line => line.split('\r').pop()).join('\n').replaceAll(root, '').trimEnd()
}

// Git answers with real paths, and the temporary folder of a Mac is a link.
const home = realpathSync(mkdtempSync(join(tmpdir(), 'unlit-git-')))
const replies = []
try {
  for (const [exercise, before, line] of cases) {
    const computer = await worldOf(exercise)
    for (const text of before ? before.split('\n') : []) {
      for (const command of split(text)) {
        const { refusal } = await perform(computer, command)
        if (refusal) throw refusal
      }
    }
    const root = join(home, String(replies.length))
    unpack(computer.files, root)
    if (computer.previous) {
      // Git reads the place before this one out of its diary, which the engine does not keep.
      const [id, logs] = ['0'.repeat(40), `${root}${computer.cwd}/.git/logs`]
      mkdirSync(logs, { recursive: true })
      writeFileSync(`${logs}/HEAD`, `${id} ${id} You <you@example.com> ${computer.time} +0000\tcheckout: moving from ${computer.previous} to here\n`)
    }
    const [, ...args] = split(line)[0].words.map(word => word.text)
    replies.push(ask(root, computer, args))
  }
  const version = spawnSync('git', ['--version'], { encoding: 'utf8' }).stdout.trim()
  writeFileSync(path('replies.json'), JSON.stringify({ version, replies }, null, 1) + '\n')
  console.log(`${replies.length} replies from ${version}`)
} finally {
  rmSync(home, { recursive: true, force: true })
}
