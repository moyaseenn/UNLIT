/**
 * Which line never got its turn, and because of what.
 *
 * Every word of such a line is right, so looking at it helps nobody: it stands
 * one step too far in, one too far out, or below a question that always gets its
 * yes first. When a wish breaks, every piece of the
 * program that could stand somewhere else is put there and tried on the same
 * nights. If the wish holds then, that is what it was, and what happened to the
 * line on the broken night gets told. So it's never a guess about anybody.
 *
 * site.ts tries it in the page and tools/words/builds.mts outside of it.
 */
import type { Broken, Run, Test } from '../content/build'

interface Row { n: number; in: number; word: string; text: string }
const rows = (code: string): Row[] => code.split('\n').flatMap((t, i) => {
  const text = t.trim()
  return text && !text.startsWith('#') ? [{ n: i + 1, in: t.search(/\S/), word: /^\w+/.exec(text)?.[0] ?? '', text }] : []
})
/** `else` and its like belong to the question above them and never move alone. */
const goesOn = (r: Row | undefined): boolean => !!r && /^(?:elif|else|except|finally)$/.test(r.word)
const leaves = (r: Row | undefined): boolean => !!r && /^(?:return|break|continue)$/.test(r.word)
/** The line this one belongs to, or -1 at the left edge. */
const above = (all: Row[], i: number): number => { for (let k = i - 1; k >= 0; k--) if (all[k]!.in < all[i]!.in) return k; return -1 }

/** One piece of the program in another place: `line` is where it begins, `head` the line it's inside of, or should be, or the question that has to wait for this one. */
export interface Shift { line: number; head: number; way: 'in' | 'out' | 'below'; code: string }

/** Every place a piece could have been meant for, those first that are the likeliest: what never had its turn, and of that the last thing written. */
export function shifts(code: string, turns: ReadonlyMap<number, number> = new Map()): Shift[] {
  const all = rows(code), lines = code.split('\n'), out: Shift[] = []
  const put = (from: number, to: number, by: number): string => lines.map((t, i) => (i + 1 < from || i + 1 > to || !t.trim() ? t : by < 0 ? t.slice(-by) : ' '.repeat(by) + t)).join('\n')
  for (const [i, r] of all.entries()) {
    const before = all[i - 1]
    // The first line of a block can't leave it. And whoever wrote the same line into every branch meant to.
    if (!before || before.in < r.in || goesOn(r) || (turns.get(r.n) && all.some(x => x !== r && x.text === r.text))) continue
    // Too far in: from here to the end of its block, out to where one of the lines around it begins.
    let end = i
    while (all[end + 1] && all[end + 1]!.in >= r.in) end++
    const next = all[end + 1]
    for (let k = above(all, i); k >= 0; k = above(all, k)) {
      const head = all[k]!
      if (next && (next.in > head.in || (next.in === head.in && goesOn(next)))) continue
      out.push({ line: r.n, head: head.n, way: 'in', code: put(r.n, all[end]!.n, head.in - r.in) })
    }
  }
  for (const [i, r] of all.entries()) {
    const before = all[i - 1]
    if (!before || before.in <= r.in || goesOn(r) || r.word === 'def') continue
    // Too far out: this one piece, into the block that ends right above it.
    let last = i
    while (all[last + 1] && (all[last + 1]!.in > r.in || (all[last + 1]!.in === r.in && goesOn(all[last + 1])))) last++
    // (what stands behind a function doesn't belong into a corner of it)
    const inside = (k: number): boolean => { for (let h = above(all, above(all, k)); h >= 0 && all[h]!.in >= r.in; h = above(all, h)) if (all[h]!.word === 'def') return true; return false }
    for (let k = i - 1; k >= 0 && all[k]!.in > r.in; k = above(all, k)) if (!leaves(all[k]) && !inside(k)) out.push({ line: r.n, head: all[above(all, k)]!.n, way: 'out', code: put(r.n, all[last]!.n, all[k]!.in - r.in) })
  }
  // Too late: an `elif` that ought to be asked before one of the questions above it.
  for (const [i, r] of all.entries()) {
    if (r.word !== 'if') continue
    const heads = [i]
    let end = i + 1
    for (; end < all.length && (all[end]!.in > r.in || (all[end]!.in === r.in && /^(?:elif|else)$/.test(all[end]!.word))); end++) if (all[end]!.in === r.in) heads.push(end)
    const starts = heads.map(k => all[k]!.n), stop = all[end]?.n ?? lines.length + 1
    const block = starts.map((from, k) => lines.slice(from - 1, (starts[k + 1] ?? stop) - 1))
    for (let j = 1; j < heads.length; j++) for (let to = j - 1; to >= 0 && all[heads[j]!]!.word === 'elif'; to--) {
      const order = block.map((_, k) => k).filter(k => k !== j)
      order.splice(to, 0, j)
      const text = order.flatMap((k, at) => block[k]!.map((t, q) => (q ? t : t.replace(/^(\s*)(?:if|elif)\b/, `$1${at ? 'elif' : 'if'}`))))
      out.push({ line: starts[j]!, head: starts[to]!, way: 'below', code: [...lines.slice(0, starts[0]! - 1), ...text, ...lines.slice(stop - 1)].join('\n') })
    }
  }
  const late = (s: Shift): number => (s.way === 'in' ? (turns.get(s.line) ? 2 : 0) : s.way === 'below' ? (turns.get(s.line) ? 4 : 1) : 3)
  return out.sort((a, b) => late(a) - late(b) || b.line - a.line)
}

/** What gets said about it: at once, on "Why?", and on "What helps?". `line` is where the moth sits. */
export interface Told { line: number; species: string; say: string; why: string; help: string }

const inside = (h: Row): string => (h.word === 'def' ? `inside \`${/^def\s+(\w+)/.exec(h.text)?.[1] ?? 'it'}\` on line ${h.n}` : `inside the \`${h.word}\` on line ${h.n}`)
const times = (n: number): string => (n === 1 ? 'only once' : n === 2 ? 'twice' : `${n} times`)

/** What happened to a piece that stood in the wrong place. `turns` says how often each line had its turn on the broken night. */
export function tell(code: string, s: Shift, turns: ReadonlyMap<number, number>): Told {
  const all = rows(code), i = all.findIndex(r => r.n === s.line), r = all[i]!, h = all.find(x => x.n === s.head)!, n = turns.get(r.n) ?? 0, L = `Line ${r.n}`
  const first = (x: Row): number => { const k = all.indexOf(x), b = all[k + 1]; return b && b.in > x.in ? (turns.get(b.n) ?? 0) : 0 }
  if (s.way === 'below') return {
    line: r.n, species: 'wrong-room',
    say: n || !first(h) ? `When line ${h.n} gets a yes, I never come as far as line ${r.n}.` : `${L} never got its turn. Line ${h.n} got a yes first, and after a yes I skip the rest.`,
    why: 'I ask from the top down, and the first yes wins. An `elif` is only asked when everything above it got a no.',
    help: `Which of the two gets a yes less often, line ${h.n} or line ${r.n}? That one has to be asked first.`,
  }
  const loop = h.word === 'for' || h.word === 'while', branch = h.word === 'if' || h.word === 'elif' || h.word === 'else'
  if (s.way === 'out') return {
    line: r.n, species: 'wrong-room',
    say: loop ? `${L} got its turn only once, after everything. It stands outside the \`${h.word}\` on line ${h.n}.` : `${L} came all the same. It stands ${inside(h).replace(/^inside/, 'outside')}.`,
    why: loop ? `Only what begins further right than line ${h.n} goes round with it.` : `Only what begins further right than line ${h.n} waits for it.`,
    help: `Two lines that belong together begin at the same place, one right under the other. Where does the line above line ${r.n} begin?`,
  }
  const edge = h.in ? `as far left as line ${h.n}` : 'at the left edge'
  const help = `Everything that begins further right than line ${h.n} belongs to it. ${loop ? `What comes once, at the end, begins ${edge}.` : branch ? `What has to happen ${h.in ? 'every time' : 'on every night'} begins ${edge}.` : `What comes after it begins ${edge}.`}`
  // the question that opened instead: an `else` and an `elif` only get their turn when all those above them got a no
  const k = all.indexOf(h), chain: Row[] = []
  for (let j = k - 1; j >= 0 && all[j]!.in >= h.in && branch; j--) if (all[j]!.in === h.in) { if (!/^(?:if|elif)$/.test(all[j]!.word)) break; chain.push(all[j]!); if (all[j]!.word === 'if') break }
  const open = h.word === 'if' ? undefined : chain.find(q => first(q) > 0)
  let up = i - 1
  while (up > k && all[up]!.in > r.in) up--
  const gone = up > k && leaves(all[up]) ? all[up] : undefined
  if (!n) return {
    line: r.n, species: gone ? 'early-bird' : 'wrong-room',
    say: gone ? `${L} never got its turn. Line ${gone.n} says \`${gone.word}\`, and with that I am gone.` : `${L} never got its turn. It stands ${inside(h)}.`,
    why: gone ? `${L} begins as far in as line ${gone.n}, so it still stands ${inside(h)}. Nothing in there comes after a \`${gone.word}\`.`
      : h.word === 'for' ? 'There was nothing to go through on this night, so I never went in.'
      : h.word === 'while' ? `The question on line ${h.n} got a no right away, so I never went in.`
      : h.word === 'def' ? (first(h) ? 'I was in there, and I left before I came that far.' : 'What stands in a function waits until somebody calls it, and nobody did.')
      : open ? (h.word === 'else' ? `Line ${open.n} got a yes, so I went in there. An \`else\` only opens when everything above it got a no.` : `Line ${open.n} got a yes before that. So line ${h.n} was never even asked.`)
      : `The question on line ${h.n} got a no, so I walked past everything inside it.`,
    help,
  }
  if (loop && r.word === 'return') { const rounds = first(h); return {
    line: r.n, species: 'early-bird',
    say: `${L} says \`return\` ${inside(h)}, so I was gone after ${rounds < 2 ? 'the first round' : `round ${rounds}`}.`,
    why: 'A `return` leaves at once, no matter how many are still waiting for their turn.', help,
  } }
  if (loop) return {
    line: r.n, species: 'paper-echo', say: `${L} got its turn ${times(n)}. It stands ${inside(h)}.`,
    why: h.word === 'for' ? 'What stands inside goes round with it, once for every one of them.' : 'What stands inside goes round with it, every time.', help,
  }
  const asked = branch ? Math.max(n, turns.get((chain.at(-1) ?? h).n) ?? 0) : n
  return {
    line: r.n, species: 'wrong-room', say: `${L} got its turn ${asked > n ? `${n} out of ${asked} times` : times(n)}. It stands ${inside(h)}.`,
    why: h.word === 'else' ? 'An `else` only opens when everything above it got a no.' : branch ? 'What stands inside only happens when the question gets a yes.' : 'What stands in a function happens whenever somebody calls it, and at no other time.', help,
  }
}

/** Both in one breath: what was wrong on that night, and which line it was. When that gets long, only one sentence of the night stays, the last one if it says enough. Its lanterns hang there and say the same. */
export function together(night: string, line: string): string {
  const words = (t: string): number => t.trim().split(/\s+/).length, at = /^.*?[^.]\.\s+(?=[A-Z])/.exec(night)?.[0].length ?? 0
  const short = [night.slice(at), night.slice(0, at)].find(t => words(t) > 5)
  return `${words(night) + words(line) > 26 && short ? short.trim() : night} ${line}`.trim()
}

/** Without trying anything: a line right under a `return` that nobody ever comes to, and a function nobody calls. */
export function idleTurn(code: string): Told | null {
  const all = rows(code)
  for (const [i, r] of all.entries()) {
    const up = all[i - 1]
    if (up && leaves(up) && up.in === r.in && !goesOn(r)) return {
      line: r.n, species: 'early-bird', say: `Line ${r.n} never gets its turn. Line ${up.n} says \`${up.word}\`, and with that I am gone.`,
      why: `Both begin at the same place, so line ${r.n} comes after the \`${up.word}\`. And after that nothing comes.`, help: `Does it have to happen first? Then it stands above line ${up.n}. Does it belong to something else? Then it begins further left.`,
    }
  }
  for (const r of all) {
    const name = /^def\s+(\w+)/.exec(r.text)?.[1]
    if (name && (code.match(new RegExp(`\\b${name}\\b`, 'g')) ?? []).length < 2) return {
      line: r.n, species: 'sleepwalker', say: `Line ${r.n} teaches me \`${name}\`, and no line ever calls it. So nothing in it happened.`,
      why: 'A function waits until somebody says its name, with `( )` behind it.', help: `Where do you need what \`${name}\` does? There goes its name, with \`( )\` behind it.`,
    }
  }
  return null
}

/** How far a program gets with a wish: on which of its nights it breaks, or that it holds. */
async function reach(test: Test, code: string, at: number, run: (code: string) => Run): Promise<number> {
  let n = 0
  const go = run(code)
  try {
    return (await test(async night => { n++; return go(night) }, code, at)) ? n : Infinity
  } catch {
    return n // it stopped with an error there
  }
}

/**
 * The piece whose place was wrong, told for the broken night. A place counts when the whole wish holds with it. One that only helps on the broken night
 * counts when the line never had its turn there: then both things are true, it never came, and with it this night is right. `kept`: what held before and
 * has to go on holding, or a line could look right in a corner where it does nothing at all.
 */
export async function misplaced(o: { code: string; test: Test; at: number; bad: Broken; turns: ReadonlyMap<number, number>; run(code: string): Run; late?(): boolean; kept?: readonly Test[] }): Promise<Told | null> {
  const { code, test, at, turns } = o, all = shifts(code, turns)
  if (!all.length) return idleTurn(code)
  const was = await reach(test, code, at, o.run)
  let half: Shift | undefined, most = was
  for (const s of all) {
    if (o.late?.()) break
    const n = await reach(test, s.code, at, o.run)
    if (n === Infinity) {
      let fine = true
      for (const t of o.kept ?? []) if ((await reach(t, s.code, at, o.run)) !== Infinity) { fine = false; break }
      if (fine) return tell(code, s, turns)
      continue
    }
    if (n > most && s.way === 'in' && !turns.get(s.line)) { most = n; half = s }
  }
  return half ? tell(code, half, turns) : idleTurn(code)
}
