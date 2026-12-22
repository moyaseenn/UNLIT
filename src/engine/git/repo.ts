/**
 * One repository: reading its whole state at once, and the few changes that
 * every command is built from.
 *
 * Commits, trees and files are real Git objects, written and read by
 * isomorphic-git. Refs, settings and the index are read straight from the
 * files Git keeps them in, because one picture of everything is needed after
 * each command and these repositories hold only a handful of files.
 */

// Before the library, which expects to find a global Buffer.
import { Bytes } from './buffer'
import {
  add,
  commit,
  hashBlob,
  init,
  merge,
  readBlob,
  readCommit,
  readTree,
  remove,
  resetIndex,
  setConfig,
  updateIndex,
  writeRef,
} from 'isomorphic-git'
import type { Files } from './files'
import { weave } from './weave'

export interface Person {
  name: string
  email: string
  /** seconds */
  time: number
}

export interface Commit {
  id: string
  parents: string[]
  message: string
  author: Person
  /** when it was saved, in seconds. An amended commit keeps its author's older time */
  time: number
  /** every file in this version: path to blob id */
  tree: ReadonlyMap<string, string>
  /** ids of the tree objects, so a push can carry them along */
  trees: string[]
}

/** The versions Git keeps of a file that both sides changed. */
export interface Unmerged {
  base?: string
  ours?: string
  theirs?: string
}

/** Everything about a repository at one moment. Never changed after it is made. */
export interface State {
  /** null when HEAD points straight at a commit */
  branch: string | null
  /** null before the first commit */
  head: string | null
  branches: ReadonlyMap<string, string>
  /** 'origin/main' to commit */
  tracking: ReadonlyMap<string, string>
  /** the staging area: path to blob id */
  index: ReadonlyMap<string, string>
  unmerged: ReadonlyMap<string, Unmerged>
  /** the files in the folder, named the way Git would name their content */
  work: ReadonlyMap<string, string>
  /** the commit being merged in */
  merging: string | null
  /** what the last fetch brought */
  fetched: string | null
  config: ReadonlyMap<string, string>
  /** every commit that can be reached from here */
  history: ReadonlyMap<string, Commit>
}

// Objects are named after their content, so what was read once stays true for
// every repository and every run.
const commits = new Map<string, Commit>()
const texts = new Map<string, string>()
const names = new Map<string, string>()

/** The text behind a blob id. Every id in a State has been read. */
export function textOf(id: string): string {
  const text = texts.get(id)
  if (text === undefined) throw new Error(`file ${id} was never read`)
  return text
}

/** The id Git would store this text under. */
async function nameOf(text: string): Promise<string> {
  let id = names.get(text)
  if (id === undefined) {
    id = (await hashBlob({ object: text })).oid
    names.set(text, id)
    texts.set(id, text)
  }
  return id
}

/** The files in a folder: path to blob id. A folder with its own repository counts as one name. */
export async function contents(files: Files, dir: string): Promise<Map<string, string>> {
  const out = new Map<string, string>()
  const walk = async (at: string, name: string): Promise<void> => {
    for (const part of files.list(at)) {
      if (part === '.git') continue
      const path = `${at}/${part}`
      const full = name + part
      if (!files.isFolder(path)) out.set(full, await nameOf(files.read(path)!))
      else if (files.exists(path + '/.git')) out.set(full + '/', await nameOf(''))
      else await walk(path, full + '/')
    }
  }
  await walk(dir, '')
  return out
}

const decoder = new TextDecoder()

/** A person and a moment, the way the library takes them. */
const stamp = ({ name, email, time }: Person) => ({ name, email, timestamp: time, timezoneOffset: 0 })

/** Settings from Git's own format, keyed 'section.name' or 'section.part.name'. */
export function readConfig(text: string): Map<string, string> {
  const out = new Map<string, string>()
  let section = ''
  for (const line of text.split('\n')) {
    const head = /^\s*\[(\S+?)(?:\s+"(.*)")?\]/.exec(line)
    if (head) {
      section = head[1]!.toLowerCase() + (head[2] === undefined ? '' : '.' + head[2])
      continue
    }
    const pair = /^\s*([\w-]+)\s*=\s*(.*?)\s*$/.exec(line)
    if (pair) out.set(section + '.' + pair[1]!.toLowerCase(), pair[2]!)
  }
  return out
}

/**
 * The staging area file. isomorphic-git reads it too, but shows no way to see
 * the three versions of a file in conflict, which `git status` needs.
 */
function readIndex(data: Uint8Array | null): [Map<string, string>, Map<string, Unmerged>] {
  const files = new Map<string, string>()
  const unmerged = new Map<string, Unmerged>()
  if (!data) return [files, unmerged]
  const raw = Bytes.from(data)
  let at = 12
  for (let left = raw.readUInt32BE(8); left > 0; left--) {
    const id = raw.toString('hex', at + 40, at + 60)
    const flags = raw.readUInt16BE(at + 60)
    const start = at + (flags & 0x4000 ? 64 : 62)
    const end = raw.indexOf(0, start)
    const path = raw.toString('utf8', start, end)
    const stage = (flags >> 12) & 3
    if (stage === 0) files.set(path, id)
    else {
      const versions = unmerged.get(path) ?? {}
      versions[(['base', 'ours', 'theirs'] as const)[stage - 1]!] = id
      unmerged.set(path, versions)
    }
    // Entries are padded with 1 to 8 zero bytes to a multiple of 8.
    at += Math.floor((end - at + 8) / 8) * 8
  }
  return [files, unmerged]
}

export class Repo {
  readonly fs: Files['port']

  constructor(
    readonly files: Files,
    /** the .git folder, or the repository itself when it has no project folder */
    readonly gitdir: string,
    /** the project folder; empty for a repository on the server */
    readonly dir = '',
  ) {
    this.fs = files.port
  }

  static async create(files: Files, dir: string, branch: string, bare = false): Promise<Repo> {
    files.makeFolder(dir)
    const repo = bare ? new Repo(files, dir) : new Repo(files, dir + '/.git', dir)
    await init({ fs: files.port, gitdir: repo.gitdir, defaultBranch: branch, ...(bare ? { bare } : { dir }) })
    return repo
  }

  private get at() {
    return { fs: this.fs, gitdir: this.gitdir }
  }
  private get here() {
    return { ...this.at, dir: this.dir }
  }

  private refs(folder: string): Map<string, string> {
    const out = new Map<string, string>()
    const walk = (at: string, name: string): void => {
      for (const part of this.files.list(at)) {
        const path = `${at}/${part}`
        const full = name ? `${name}/${part}` : part
        if (this.files.isFolder(path)) walk(path, full)
        else out.set(full, this.files.read(path)!.trim())
      }
    }
    const root = `${this.gitdir}/refs/${folder}`
    if (this.files.isFolder(root)) walk(root, '')
    return out
  }

  branches(): Map<string, string> {
    return this.refs('heads')
  }

  private async tree(id: string, name: string, files: Map<string, string>, trees: string[]): Promise<void> {
    trees.push(id)
    for (const entry of (await readTree({ ...this.at, oid: id })).tree) {
      const path = name + entry.path
      if (entry.type === 'tree') await this.tree(entry.oid, path + '/', files, trees)
      else {
        files.set(path, entry.oid)
        await this.load(entry.oid)
      }
    }
  }

  private async load(id: string): Promise<void> {
    if (!texts.has(id)) texts.set(id, decoder.decode((await readBlob({ ...this.at, oid: id })).blob))
  }

  /** Reads a commit and everything before it into `history`. */
  private async reach(id: string, history: Map<string, Commit>): Promise<void> {
    for (const todo = [id]; todo.length; ) {
      const next = todo.pop()!
      if (history.has(next)) continue
      let found = commits.get(next)
      if (!found) {
        const { commit: raw } = await readCommit({ ...this.at, oid: next })
        const tree = new Map<string, string>()
        const trees: string[] = []
        await this.tree(raw.tree, '', tree, trees)
        found = {
          id: next,
          parents: raw.parent,
          message: raw.message.trimEnd(),
          author: { name: raw.author.name, email: raw.author.email, time: raw.author.timestamp },
          time: raw.committer.timestamp,
          tree,
          trees,
        }
        commits.set(next, found)
      }
      history.set(next, found)
      todo.push(...found.parents)
    }
  }

  async state(): Promise<State> {
    const headText = this.files.read(this.gitdir + '/HEAD')!.trim()
    const branch = headText.startsWith('ref: ') ? headText.slice('ref: refs/heads/'.length) : null
    const branches = this.branches()
    const head = branch === null ? headText : (branches.get(branch) ?? null)
    const tracking = this.refs('remotes')
    const merging = this.files.read(this.gitdir + '/MERGE_HEAD')?.trim() ?? null
    const fetched = this.files.read(this.gitdir + '/FETCH_HEAD')?.slice(0, 40) || null
    const [index, unmerged] = readIndex(this.files.bytes(this.gitdir + '/index'))
    const history = new Map<string, Commit>()
    for (const id of [...branches.values(), ...tracking.values(), head, merging, fetched]) if (id) await this.reach(id, history)
    for (const id of index.values()) await this.load(id)
    for (const versions of unmerged.values()) for (const id of Object.values(versions)) await this.load(id as string)
    const config = readConfig(this.files.read(this.gitdir + '/config') ?? '')
    const work = this.dir ? await contents(this.files, this.dir) : new Map<string, string>()
    return { branch, head, branches, tracking, index, unmerged, work, merging, fetched, config, history }
  }

  /** The files of a commit that was made a moment ago. */
  async reached(id: string): Promise<ReadonlyMap<string, string>> {
    const history = new Map<string, Commit>()
    await this.reach(id, history)
    return history.get(id)!.tree
  }

  /** Writes versions into the folder and leaves the staging area alone. */
  putAll(files: Iterable<readonly [path: string, blob: string]>): void {
    for (const [path, blob] of files) if (!path.endsWith('/')) this.put(path, textOf(blob))
  }

  put(path: string, text: string): void {
    const parts = path.split('/')
    if (parts.length > 1) this.files.makeFolder(this.dir + '/' + parts.slice(0, -1).join('/'))
    this.files.write(`${this.dir}/${path}`, text)
  }

  /** Stages files as they are now, a deleted file included. */
  async stage(paths: Iterable<string>): Promise<void> {
    for (const filepath of paths) {
      if (this.files.exists(`${this.dir}/${filepath}`)) await add({ ...this.here, filepath })
      else await remove({ ...this.here, filepath })
    }
  }

  async untrack(paths: Iterable<string>): Promise<void> {
    for (const filepath of paths) await remove({ ...this.here, filepath })
  }

  /** Puts files in the staging area back to how a commit has them. */
  async unstage(paths: Iterable<string>, id: string | null): Promise<void> {
    for (const filepath of paths) {
      // A file in conflict has three entries, and all of them have to go first.
      await remove({ ...this.here, filepath })
      if (id) await resetIndex({ ...this.here, filepath, ref: id })
    }
  }

  /** Stages a version that is already stored, whatever the folder holds. */
  async stageAs(filepath: string, oid: string): Promise<void> {
    await updateIndex({ ...this.here, filepath, oid, add: true, force: true })
  }

  /** Makes the staging area and the folder hold these versions. `undefined` deletes. */
  async restore(files: Iterable<[path: string, blob: string | undefined]>): Promise<void> {
    for (const [path, blob] of files) {
      if (blob === undefined) this.files.remove(`${this.dir}/${path}`)
      else this.put(path, textOf(blob))
      await this.stage([path])
    }
  }

  async commit(message: string, parent: string[], author: Person, committer: Person): Promise<string> {
    return commit({ ...this.here, message, parent, author: stamp(author), committer: stamp(committer) })
  }

  /**
   * Joins two commits that both have something new. The commit is made but no
   * branch moves. Returns null when a file needs a person to decide; its three
   * versions then stand in the staging area and both texts in the folder.
   */
  async join(ours: string, theirs: string, name: string, message: string, who: Person): Promise<string | null> {
    const person = stamp(who)
    try {
      const made = await merge({
        ...this.here,
        ours,
        theirs,
        message,
        author: person,
        committer: person,
        fastForward: false,
        noUpdateBranch: true,
        abortOnConflict: false,
        mergeDriver: ({ contents }) => {
          const { text, clean } = weave(contents[0]!, contents[1]!, contents[2]!, name)
          return { mergedText: text, cleanMerge: clean }
        },
      })
      return made.oid!
    } catch (error) {
      if ((error as { code?: string }).code === 'MergeConflictError') return null
      throw error
    }
  }

  /** 'refs/heads/main' and the like. */
  async point(ref: string, id: string): Promise<void> {
    await writeRef({ ...this.at, ref, value: id, force: true })
  }

  drop(ref: string): void {
    this.files.remove(`${this.gitdir}/${ref}`)
  }

  /** Moves HEAD to a branch, whether or not it has a commit yet. */
  async enter(branch: string): Promise<void> {
    await writeRef({ ...this.at, ref: 'HEAD', value: 'refs/heads/' + branch, symbolic: true, force: true })
  }

  /** Moves whatever HEAD stands for: the current branch, or HEAD itself. */
  async move(state: State, id: string): Promise<void> {
    await this.point(state.branch === null ? 'HEAD' : 'refs/heads/' + state.branch, id)
  }

  mergeNotes(id: string | null, message = ''): void {
    if (id) {
      this.files.write(this.gitdir + '/MERGE_HEAD', id + '\n')
      this.files.write(this.gitdir + '/MERGE_MSG', message + '\n')
    } else {
      this.drop('MERGE_HEAD')
      this.drop('MERGE_MSG')
    }
  }

  /** Git writes down what the last fetch brought, the part to merge first. */
  fetchNotes(lines: readonly string[]): void {
    this.files.write(this.gitdir + '/FETCH_HEAD', lines.map(line => line + '\n').join(''))
  }

  get mergeMessage(): string {
    return (this.files.read(this.gitdir + '/MERGE_MSG') ?? '').trimEnd()
  }

  async set(key: string, value: string | undefined): Promise<void> {
    await setConfig({ ...this.at, path: key, value })
  }

  /** Copies a commit and everything it needs from another repository. */
  receive(from: Repo, id: string, history: ReadonlyMap<string, Commit>): void {
    const copy = (object: string): void => {
      const path = `/objects/${object.slice(0, 2)}/${object.slice(2)}`
      if (this.files.exists(this.gitdir + path)) return
      this.files.makeFolder(`${this.gitdir}/objects/${object.slice(0, 2)}`)
      this.files.write(this.gitdir + path, from.files.bytes(from.gitdir + path)!)
    }
    for (const todo = [id]; todo.length; ) {
      const next = history.get(todo.pop()!)!
      copy(next.id)
      next.trees.forEach(copy)
      for (const blob of next.tree.values()) copy(blob)
      todo.push(...next.parents)
    }
  }
}
