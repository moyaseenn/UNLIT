/**
 * A small file system in memory, in the shape isomorphic-git expects.
 *
 * One run of a Git exercise needs a home folder, a project, and sometimes a
 * second repository standing in for the one on a server. All of it lives here
 * and disappears after the run. Contents are never changed in place, so a
 * finished starting folder can be copied in microseconds and used again.
 */

interface FileNode {
  data: Uint8Array
  /** milliseconds; always later than the write before it */
  time: number
  serial: number
}
interface FolderNode {
  names: Map<string, Node>
  time: number
  serial: number
}
type Node = FileNode | FolderNode

const isFolder = (node: Node): node is FolderNode => 'names' in node

class FileError extends Error {
  constructor(
    readonly code: 'ENOENT' | 'ENOTDIR' | 'EISDIR' | 'EEXIST' | 'ENOTEMPTY' | 'EINVAL',
    path: string,
  ) {
    super(`${code}: ${path}`)
  }
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

const split = (path: string): string[] => path.split('/').filter(part => part && part !== '.')

export class Files {
  private root: FolderNode = { names: new Map(), time: 0, serial: 0 }
  // Git decides whether a file may have changed from its time and serial
  // number, so both have to move on every single write.
  private ticks = 1_788_285_600_000
  private serials = 0

  copy(): Files {
    const twin = new Files()
    const clone = (folder: FolderNode): FolderNode => ({
      ...folder,
      names: new Map([...folder.names].map(([name, node]) => [name, isFolder(node) ? clone(node) : node])),
    })
    twin.root = clone(this.root)
    twin.ticks = this.ticks
    twin.serials = this.serials
    return twin
  }

  private find(path: string): Node | undefined {
    let node: Node = this.root
    for (const part of split(path)) {
      if (!isFolder(node)) throw new FileError('ENOTDIR', path)
      const next = node.names.get(part)
      if (!next) return undefined
      node = next
    }
    return node
  }

  private folder(path: string): FolderNode {
    const node = this.find(path)
    if (!node) throw new FileError('ENOENT', path)
    if (!isFolder(node)) throw new FileError('ENOTDIR', path)
    return node
  }

  private put(path: string, node: Omit<FileNode, 'time' | 'serial'> | Omit<FolderNode, 'time' | 'serial'>): void {
    const parts = split(path)
    const name = parts.pop()
    if (!name) throw new FileError('EEXIST', path)
    this.folder(parts.join('/')).names.set(name, { ...node, time: ++this.ticks, serial: ++this.serials } as Node)
  }

  exists(path: string): boolean {
    try {
      return this.find(path) !== undefined
    } catch {
      return false
    }
  }

  isFolder(path: string): boolean {
    const node = this.exists(path) ? this.find(path) : undefined
    return node !== undefined && isFolder(node)
  }

  makeFolder(path: string): void {
    let at = ''
    for (const part of split(path)) {
      at += '/' + part
      if (!this.exists(at)) this.put(at, { names: new Map() })
    }
  }

  /** Names in a folder, sorted the way ls sorts them. */
  list(path: string): string[] {
    return [...this.folder(path).names.keys()].sort()
  }

  bytes(path: string): Uint8Array | null {
    const node = this.exists(path) ? this.find(path) : undefined
    return node && !isFolder(node) ? node.data : null
  }

  read(path: string): string | null {
    const data = this.bytes(path)
    return data && decoder.decode(data)
  }

  write(path: string, content: string | Uint8Array): void {
    const old = this.find(path)
    if (old && isFolder(old)) throw new FileError('EISDIR', path)
    // The library may reuse the array it handed over, so keep a copy of it.
    this.put(path, { data: typeof content === 'string' ? encoder.encode(content) : Uint8Array.from(content) })
  }

  remove(path: string): void {
    const parts = split(path)
    const name = parts.pop()
    if (name && this.exists(parts.join('/'))) this.folder(parts.join('/')).names.delete(name)
  }

  private stat(path: string) {
    const node = this.find(path)
    if (!node) throw new FileError('ENOENT', path)
    const folder = isFolder(node)
    return {
      size: folder ? 0 : node.data.length,
      mode: folder ? 0o040000 : 0o100644,
      mtimeMs: node.time,
      ctimeMs: node.time,
      ino: node.serial,
      dev: 1,
      uid: 1,
      gid: 1,
      isFile: () => !folder,
      isDirectory: () => folder,
      isSymbolicLink: () => false,
    }
  }

  /**
   * What isomorphic-git calls. It looks for an own property named `promises`,
   * and for errors that carry Node's codes.
   */
  readonly port = {
    promises: {
      readFile: async (path: string, options?: string | { encoding?: string }) => {
        const node = path === undefined ? undefined : this.find(path)
        if (!node) throw new FileError('ENOENT', path)
        if (isFolder(node)) throw new FileError('EISDIR', path)
        const encoding = typeof options === 'string' ? options : options?.encoding
        return encoding ? decoder.decode(node.data) : node.data
      },
      writeFile: async (path: string, content: string | Uint8Array) => this.write(path, content),
      unlink: async (path: string) => {
        if (!this.find(path)) throw new FileError('ENOENT', path)
        this.remove(path)
      },
      readdir: async (path: string) => this.list(path),
      mkdir: async (path: string) => {
        if (this.find(path)) throw new FileError('EEXIST', path)
        this.put(path, { names: new Map() })
      },
      rmdir: async (path: string) => {
        if (this.folder(path).names.size) throw new FileError('ENOTEMPTY', path)
        this.remove(path)
      },
      rm: async (path: string) => this.remove(path),
      stat: async (path: string) => this.stat(path),
      lstat: async (path: string) => this.stat(path),
      // There are no links in the practice folders.
      readlink: async (path: string): Promise<string> => {
        throw new FileError('EINVAL', path)
      },
      symlink: async (_target: string, path: string): Promise<void> => {
        throw new FileError('EINVAL', path)
      },
    },
  }
}
