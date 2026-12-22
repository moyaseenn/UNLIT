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
/** a photograph with its white edge, and how many of them are shown */
const PHOTO = { w: 88, h: 78, step: 100 }
const MOST = 4
const SKIES = ['#5a5bb0', '#3f8f94', '#b0587a', '#c47a3d', '#6a4fa0', '#4a7f5a']

const esc = (s: string): string => s.replace(/[&<>]/g, c => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'))
const text = (x: number, y: number, size: number, fill: string, s: string, font: string, more = ''): string =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${fill}" ${more}>${esc(s)}</text>`
const outline = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"`

/** What stands on the wall: the tabs opened, and never more lines than the wall has. */
export function onWall(said: string): string {
  const all = said.replace(/\t/g, '  ').replace(/\n+$/, '').split('\n')
  return (all.length > 9 ? all.filter(l => l.trim() && !l.startsWith('index ')) : all).join('\n')
}

/** The last thing Git said. When it had nothing to say, the names it now has in hand, or its newest picture. */
export function lastSaid(moments: readonly Moment[]): string {
  for (let i = moments.length - 1; i >= 0; i--) if (moments[i]!.screen.trim()) return onWall(moments[i]!.screen)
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
    const spot = (id: string): { x: number; y: number } => ({ x: W - (commits.length - at.get(id)!) * PHOTO.step + 6, y: 14 + lane(id) * 92 })

    let out = ''
    for (const c of commits) {
      const b = spot(c.id)
      if (!c.parents.length) continue
      for (const p of c.parents) {
        const a = at.has(p) ? spot(p) : { x: b.x - PHOTO.step, y: b.y }
        const d = `M${a.x + PHOTO.w / 2} ${a.y + 6}Q${(a.x + b.x + PHOTO.w) / 2} ${Math.max(a.y, b.y) + 16} ${b.x + PHOTO.w / 2} ${b.y + 6}`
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
      for (const w of words) (lines.at(-1)! + ' ' + w).trim().length > 13 ? lines.push(w) : (lines[lines.length - 1] = `${lines.at(-1)} ${w}`.trim())
      const tilt = ((seed >> 4) % 5) - 2
      out += `<g transform="translate(${x} ${y})"><g class="${fresh ? 'snap' : ''}"><g transform="rotate(${tilt} ${PHOTO.w / 2} 0)">
<path d="M0 0h${PHOTO.w}v${PHOTO.h}h-${PHOTO.w}Z" fill="${c.who === 'mate' ? '#cfe6ff' : '#fdf0d2'}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M6 6h${PHOTO.w - 12}v36h-${PHOTO.w - 12}Z" fill="${sky}"/>
<path d="M${20 + (seed % 14)} 42V${roof + 10}l16-${roof - 6} 16 ${roof - 6}v${32 - roof}Z" fill="${INK}"/><path d="M${31 + (seed % 14)} 31h9v8h-9Z" fill="#ffd35c"/>
${lines.slice(0, 2).map((l, i) => text(PHOTO.w / 2, (lines.length > 1 ? 56 : 63) + i * 15, 16.5, '#1a1034', l, 'Unlit Hand', 'text-anchor="middle"')).join('')}
<path d="M${PHOTO.w / 2 - 4} -9h8l-1.5 20h-5Z" fill="#d98a4b" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g></g>${this.tags(repo, c.id)}</g>`
      if (!quick) this.seen.add(c.id)
    }
    if (!commits.length && repo.branch) {
      const x = W - PHOTO.step + 6
      out += `<g transform="translate(${x} 14)"><path d="M0 0h${PHOTO.w}v${PHOTO.h}h-${PHOTO.w}Z" fill="rgba(18,10,42,.55)" stroke="#8f92d6" stroke-width="2.6" stroke-dasharray="7 6"/>${text(PHOTO.w / 2, 60, 16.5, '#d9d2ff', 'no photo yet', 'Unlit Hand', 'text-anchor="middle"')}${tag(4, 6, repo.branch, true)}</g>`
    }
    this.el.innerHTML = out + this.sheets(repo)
  }

  /** The names that point at a photograph: yours, the others, and the ones far away. */
  private tags(repo: RepoView, id: string): string {
    const names = Object.keys(repo.refs).filter(n => repo.refs[n] === id)
    const mine = names.filter(n => n === repo.branch)
    return [...mine, ...names.filter(n => n !== repo.branch)].map((n, i) => tag(3, 5 + i * 18, n, n === repo.branch)).join('')
  }

  /** What lies in the folder and is not in the newest picture as it is now. */
  private sheets(repo: RepoView): string {
    const plain = repo.branch === null && !repo.commits.length
    const wait = repo.files.filter(f => f.state === 'new' || f.state === 'changed' || f.state === 'both' || f.state === 'gone' || f.state === 'conflict')
    const next = repo.files.filter(f => f.state === 'staged' || f.state === 'both')
    const list = (x: number, name: string, files: RepoView['files'], fill: string): string => {
      const y = H - files.length * 19
      return text(x, y - 9, 15, fill, name, 'Unlit Voice', `font-weight="600" ${outline}`) + files.map((f, i) => sheetRow(x, y + i * 19, f, fill)).join('')
    }
    let out = ''
    if (wait.length) out += list(4, plain ? 'a plain folder' : wait.some(f => f.state === 'conflict') ? 'painted twice' : 'waiting', wait, plain ? '#d9d2ff' : '#ffb59e')
    if (next.length) out += list(206, 'in the next picture', next, '#ffd35c')
    if (!wait.length && !next.length && !plain) out += text(4, H - 8, 15, '#d9d2ff', 'nothing waiting', 'Unlit Voice', `font-weight="600" ${outline}`)
    return out
  }
}

function tag(x: number, y: number, name: string, mine: boolean): string {
  const w = name.length * 8.1 + 12
  const far = name.startsWith('origin/')
  return `<path d="M${x} ${y}h${w}l5 7.5-5 7.5h-${w}Z" fill="${mine ? '#ffd35c' : far ? '#9fd4ff' : '#d9d2ff'}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${text(x + 6, y + 12, 13.4, '#1a1034', name, 'Unlit Code', 'font-weight="720"')}`
}

function sheetRow(x: number, y: number, f: RepoView['files'][number], fill: string): string {
  const mark = f.state === 'new' ? `<path d="M${x + 6} ${y - 1}v8M${x + 2} ${y + 3}h8" stroke="${INK}" stroke-width="2"/>` : f.state === 'gone' || f.state === 'conflict' ? `<path d="M${x + 2.5} ${y - 1}l7 8M${x + 9.5} ${y - 1}l-7 8" stroke="${INK}" stroke-width="2"/>` : `<path d="M${x + 2.5} ${y + 1}h7M${x + 2.5} ${y + 5}h5" stroke="${INK}" stroke-width="1.8"/>`
  return `<path d="M${x} ${y - 4}h9l3 3v11h-12Z" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${mark}${text(x + 18, y + 8, 15, '#fff6e2', f.name, 'Unlit Code', `font-weight="640" ${outline} ${f.state === 'gone' ? 'text-decoration="line-through"' : ''}`)}`
}
