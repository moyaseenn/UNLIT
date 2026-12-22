/**
 * Git only: the folder as a photographer's album, on the rope over the code.
 * A commit is a photograph, a second branch is a second row, a branch's name is
 * a tag on its newest photograph, and yours is the bright one. Under them lie the
 * sheets that wait and the sheets that stand in the next picture.
 *
 * Everything here is what the engine's folder really looks like after a command.
 */
import type { RepoView } from '../engine/types'
import type { Moment } from './script'
import type { Stage } from './stage'

const INK = '#120a2a'
/** the picture's own room, in tenths of the stage's unit */
const W = 400
const H = 300
/** a photograph with its white edge. Three of them hang large, up to five hang small. */
const PHOTO = { w: 116, h: 100, step: 130 }
const MOST = 5
const ROW = 118
const SKIES = ['#5a5bb0', '#3f8f94', '#b0587a', '#c47a3d', '#6a4fa0', '#4a7f5a']

const esc = (s: string): string => s.replace(/[&<>]/g, c => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'))
const text = (x: number, y: number, size: number, fill: string, s: string, font: string, more = ''): string =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${fill}" ${more}>${esc(s)}</text>`
const outline = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"`

/** as many lines as the wall can hold and still be read */
const WALL = 9

/**
 * What stands on the wall: the tabs opened, and never more lines than the wall has.
 * A comparison of several files keeps what a person has to read, the names of the
 * files and the lines that went and came. All of them are Git's own lines.
 */
export function onWall(said: string): string {
  const all = said.replace(/\t/g, '  ').replace(/\n+$/, '').split('\n')
  const drops = [/^\s*$|^index /, /^diff --git |^--- |^@@ /, /^ /]
  let on = all
  for (const drop of all.some(l => l.startsWith('diff --git ')) ? drops : drops.slice(0, 1)) if (on.length > WALL) on = on.filter(l => !drop.test(l))
  return on.slice(0, WALL).join('\n')
}

/**
 * The last thing Git said. When it did everything and had nothing to say: the names it now has in hand, or its newest picture.
 * After a wrong decision about a proposal the proposal itself stays up, because that is what has to be read again.
 */
export function lastSaid(moments: readonly Moment[], done: boolean): string {
  const decision = /^You (approved|asked for changes)/
  for (let i = moments.length - 1; i >= 0; i--) if (moments[i]!.screen.trim() && (done || !decision.test(moments[i]!.screen))) return onWall(moments[i]!.screen)
  if (!done) return ''
  const repo = moments.at(-1)?.repo
  const chosen = repo?.files.filter(f => f.state === 'staged' || f.state === 'both').map(f => f.name) ?? []
  return chosen.join('\n') || repo?.commits.at(-1)?.msg || repo?.branch || ''
}

export class Album {
  readonly el = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  private seen = new Set<string>()

  constructor(private stage: Stage) {
    this.el.setAttribute('class', 'album')
    this.el.setAttribute('viewBox', `0 0 ${W} ${H}`)
    this.el.setAttribute('aria-hidden', 'true')
    stage.el.append(this.el)
    this.place()
  }

  place(): void {
    const { u, wire } = this.stage.plan
    this.el.style.width = `${(W / 10) * u}px`
    this.el.style.height = `${(H / 10) * u}px`
    this.el.style.left = `${wire.x1 - (W / 10) * u}px`
    this.el.style.top = `${wire.y0}px`
  }

  remove(): void {
    this.el.remove()
  }

  draw(repo: RepoView, quick = false): void {
    const commits = repo.commits.slice(-MOST)
    const at = new Map(commits.map((c, i) => [c.id, i]))
    // The upper row is the one main hangs on. Whatever is only on another branch hangs below it.
    const upper = new Set<string>()
    const byId = new Map(repo.commits.map(c => [c.id, c]))
    const top = repo.refs['main'] ?? repo.refs['origin/main'] ?? repo.refs[repo.branch ?? '']
    for (let id = top; id && byId.has(id); id = byId.get(id)!.parents[0]) upper.add(id)
    const low = commits.some(c => !upper.has(c.id))
    const lane = (id: string): number => (upper.has(id) || !low ? 0 : 1)
    const size = commits.length > 3 || low ? Math.min(0.78, (W / PHOTO.step) / Math.max(3, commits.length)) : 1
    const spot = (id: string): { x: number; y: number } => ({ x: W / size - (commits.length - at.get(id)!) * PHOTO.step + 8, y: 14 + lane(id) * ROW })

    let out = ''
    for (const c of commits) {
      const b = spot(c.id)
      if (!c.parents.length) continue
      for (const p of c.parents) {
        const a = at.has(p) ? spot(p) : { x: b.x - PHOTO.step, y: b.y }
        const d = `M${a.x + PHOTO.w / 2} ${a.y + 6}Q${(a.x + b.x + PHOTO.w) / 2} ${Math.max(a.y, b.y) + 20} ${b.x + PHOTO.w / 2} ${b.y + 6}`
        out += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f6e7c6" stroke-width="2.6" stroke-linecap="round"/>`
      }
    }
    for (const c of commits) {
      const { x, y } = spot(c.id)
      const seed = parseInt(c.id.slice(0, 4), 16) || 0
      const fresh = !this.seen.has(c.id) && !quick
      const sky = SKIES[seed % SKIES.length]!
      const roof = 14 + (seed % 9)
      const words = c.msg.split(' ')
      const lines: string[] = ['']
      for (const w of words) (lines.at(-1)! + ' ' + w).trim().length > 10 ? lines.push(w) : (lines[lines.length - 1] = `${lines.at(-1)} ${w}`.trim())
      const tilt = ((seed >> 4) % 5) - 2
      out += `<g transform="translate(${x} ${y})"><g class="${fresh ? 'snap' : ''}"><g transform="rotate(${tilt} ${PHOTO.w / 2} 0)">
<path d="M0 0h${PHOTO.w}v${PHOTO.h}h-${PHOTO.w}Z" fill="${c.who === 'mate' ? '#cfe6ff' : '#fdf0d2'}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M7 7h${PHOTO.w - 14}v46h-${PHOTO.w - 14}Z" fill="${sky}"/>
<path d="M${30 + (seed % 20)} 53V${roof + 14}l20-${roof - 4} 20 ${roof - 4}v${39 - roof}Z" fill="${INK}"/><path d="M${44 + (seed % 20)} 39h11v10h-11Z" fill="#ffd35c"/>
${lines.slice(0, 2).map((l, i) => text(PHOTO.w / 2, (lines.length > 1 ? 71 : 80) + i * 19, 20.5, '#1a1034', l, 'Unlit Hand', 'text-anchor="middle"')).join('')}
<path d="M${PHOTO.w / 2 - 5} -10h10l-1.8 23h-6.4Z" fill="#d98a4b" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></g></g>${this.tags(repo, c.id, W / size - x)}</g>`
      if (!quick) this.seen.add(c.id)
    }
    if (!commits.length && repo.branch) {
      const x = W - PHOTO.step + 8
      out += `<g transform="translate(${x} 14)"><path d="M0 0h${PHOTO.w}v${PHOTO.h}h-${PHOTO.w}Z" fill="rgba(18,10,42,.55)" stroke="#8f92d6" stroke-width="2.6" stroke-dasharray="7 6"/>${text(PHOTO.w / 2, 62, 21, '#d9d2ff', 'no photo', 'Unlit Hand', 'text-anchor="middle"')}${text(PHOTO.w / 2, 84, 21, '#d9d2ff', 'yet', 'Unlit Hand', 'text-anchor="middle"')}${tag(5, 8, repo.branch, true)}</g>`
    }
    this.el.innerHTML = `<g transform="scale(${size.toFixed(3)})">${out}</g>${this.sheets(repo)}`
  }

  /** The names that point at a photograph: yours, the others, and the ones far away. A long one begins further left, so that it ends inside the picture. */
  private tags(repo: RepoView, id: string, room: number): string {
    const names = Object.keys(repo.refs).filter(n => repo.refs[n] === id)
    const mine = names.filter(n => n === repo.branch)
    return [...mine, ...names.filter(n => n !== repo.branch)].map((n, i) => tag(Math.min(4, room - tagWidth(n) - 9), 7 + i * 23, n, n === repo.branch)).join('')
  }

  /** What lies in the folder and is not in the newest picture as it is now. */
  private sheets(repo: RepoView): string {
    const plain = repo.branch === null && !repo.commits.length
    const wait = repo.files.filter(f => f.state === 'new' || f.state === 'changed' || f.state === 'both' || f.state === 'gone' || f.state === 'conflict')
    const next = repo.files.filter(f => f.state === 'staged' || f.state === 'both')
    const list = (x: number, name: string, files: RepoView['files'], fill: string): string => {
      const y = H - files.length * 23
      return text(x, y - 11, 18, fill, name, 'Unlit Voice', `font-weight="600" ${outline}`) + files.map((f, i) => sheetRow(x, y + i * 23, f, fill)).join('')
    }
    let out = ''
    if (wait.length) out += list(4, plain ? 'a plain folder' : wait.some(f => f.state === 'conflict') ? 'painted twice' : 'waiting', wait, plain ? '#d9d2ff' : '#ffb59e')
    if (next.length) out += list(206, 'in the next picture', next, '#ffd35c')
    if (!wait.length && !next.length && !plain) out += text(4, H - 8, 18, '#d9d2ff', 'nothing waiting', 'Unlit Voice', `font-weight="600" ${outline}`)
    return out
  }
}

const tagWidth = (name: string): number => name.length * 10.2 + 12

function tag(x: number, y: number, name: string, mine: boolean): string {
  const w = tagWidth(name)
  const far = name.startsWith('origin/')
  return `<path d="M${x} ${y}h${w}l6 9.5-6 9.5h-${w}Z" fill="${mine ? '#ffd35c' : far ? '#9fd4ff' : '#d9d2ff'}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>${text(x + 6, y + 15, 17, '#1a1034', name, 'Unlit Code', 'font-weight="720"')}`
}

/** One file: a plus is new, two lines are changed, a cross is gone or painted twice. */
function sheetRow(x: number, y: number, f: RepoView['files'][number], fill: string): string {
  const pen = `stroke="${INK}" stroke-width="2.2"`
  const mark = f.state === 'new' ? `<path d="M${x + 7} ${y + 1}v9M${x + 2.5} ${y + 5.5}h9" ${pen}/>` : f.state === 'gone' || f.state === 'conflict' ? `<path d="M${x + 3} ${y + 1}l8 9M${x + 11} ${y + 1}l-8 9" ${pen}/>` : `<path d="M${x + 3} ${y + 3}h8M${x + 3} ${y + 8}h6" ${pen}/>`
  return `<path d="M${x} ${y - 3}h10l4 4v13h-14Z" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${mark}${text(x + 20, y + 11, 18.5, '#fff6e2', f.name, 'Unlit Code', `font-weight="640" ${outline} ${f.state === 'gone' ? 'text-decoration="line-through"' : ''}`)}`
}
