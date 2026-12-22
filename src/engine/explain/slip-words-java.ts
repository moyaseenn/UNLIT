/**
 * What Glim says about the slips that only Java has, and about the ones that
 * look different there: a `for` with three parts, `.equals()`, whole numbers
 * that lose their rest.
 */
import type { JavaSlip, SlipName } from './mini/graft'
import { Bound, lettersOf } from './mini/machine'
import { walk } from './mini/tree'
import { nameIn, result, sum, type Look, type Row, type Told } from './slip-look'

/** the thing in front of the dot, and what stands in the brackets */
function sides(k: Look, last = false): (string | undefined)[] {
  const [fn, ...args] = (last ? k.m.seen.at(-1) : k.m.seen[0]) ?? []
  return [fn instanceof Bound ? k.value(fn.self) : undefined, ...args.map(k.value)]
}
const toolOf = (k: Look): string => (k.slip.watch.k === 'call' && k.slip.watch.fn.k === 'attr' ? k.slip.watch.fn.name : '')
const castOf = (k: Look): string => (k.slip.watch.k === 'cast' ? `\`(${k.slip.watch.type})\`` : 'the cast')
/** the name that a `for` counts with, for the value it starts from */
function countsIn(k: Look): string | undefined {
  let id: string | undefined
  walk(k.tree, { stmt: s => { if (s.k === 'loop' && s.init[0]?.k === 'set' && s.init[0].x === k.slip.watch) id = nameIn(s.init[0]) } })
  return id
}

/** Slips that Python has no room for. */
export const ONLY_JAVA: Record<JavaSlip, Row> = {
  wrapped: ['wrong-jar', k => ({
    say: [`${k.L} works out ${sum(k)} and gets ${result(k)}. An \`int\` has no room for the real answer.`, `What ${k.l} works out does not fit in an \`int\`, so it runs over.`],
    more: 'An `int` goes up to `2147483647` and then starts again far below zero. A `long` has much more room.', fix: 'long far = 100000L * 100000;',
  })],
  through: ['second-question', k => ({
    say: `The \`case\` that ends on ${k.l} has no \`break\`. So I walked on into the \`case\` below it.`, more: '`break` leaves the `switch`. Without it I run on through every line below.', fix: 'case 1:\n    word = "one";\n    break;',
  })],
  self: ['wrong-hook', k => ({
    say: `${k.L} saves \`${k.slip.was}\` into itself. The \`${k.slip.was}\` that belongs to the object stays as it was.`, more: 'When two names are the same, the nearer one wins. `this.` in front means the one of the object.', fix: 'this.size = size;',
  })],
  above: ['forgetter', k => ({
    say: `\`${k.slip.was}\` stands in for the one in the class above. What that one does never happens here.`, more: '`super.` in front of a call runs the method of the class above.', fix: 'super.start();',
  })],
  hash: ['lookalike', k => {
    const { was, now } = k.slip, more = 'A `HashMap` and a `HashSet` ask for `hashCode()` first, and only then for `equals()`. Both have to agree.'
    if (was === 'type') return { say: `The \`equals\` on ${k.l} takes a \`${now}\`, so it stands beside the real one. The real one takes any \`Object\`.`, more: 'Maps, sets and lists only ever call the `equals` that takes an `Object`.', fix: 'public boolean equals(Object other) {' }
    return { say: was === 'none' ? `${k.L} says when two are equal. Without a \`hashCode\` beside it, a map or a set never gets as far as asking.` : `The \`hashCode\` on ${k.l} gives different numbers for two things that are equal.`, more }
  }],
}

const LOOP = 'for (int i = 0; i < 3; i++)   // 0, 1, 2'
const WHOLE = 'Two whole numbers give a whole number.'

/** How far a `for` with three parts goes. */
function rounds(k: Look, too: 'few' | 'many'): Told {
  const end = k.slip.watch.k === 'cmp' ? k.value(k.m.seen.at(-1)?.[1]) : undefined
  return { say: [end && `The loop on ${k.l} goes on while ${k.code}, and tonight the limit is ${end}. That is one round too ${too}.`, `The loop on ${k.l} does one round too ${too}.`], more: 'The middle part is asked before every round. The first no ends the loop.', fix: LOOP }
}

/** What is said another way in Java. Whatever a row leaves out stays as slip-words.ts has it. */
export const IN_JAVA: Partial<Record<SlipName, (k: Look) => Partial<Told> | undefined>> = {
  range: k => {
    const { was, now } = k.slip, by = now === '-' ? -1 : 1
    if (was === 'from') {
      const v = k.m.gave[0], id = countsIn(k), start = id && typeof v === 'number' && `${k.L} starts \`${id}\` at \`${v}\``
      return { say: [start && (by < 0 ? `${start}, so \`${(v as number) - 1}\` never gets a turn.` : `${start}. That first round is one too many.`), `The loop on ${k.l} starts one step too ${by < 0 ? 'late' : 'early'}.`], more: 'The first part in the brackets says where the counting starts.', fix: LOOP }
    }
    return rounds(k, by > 0 ? 'few' : 'many')
  },
  // The limit of a loop decides how many rounds there are.
  edge: k => {
    let loop = false
    walk(k.tree, { stmt: s => { loop ||= s.k === 'loop' && s.test === k.slip.watch } })
    return loop ? { species: 'miscount', ...rounds(k, k.slip.now!.length > 1 ? 'few' : 'many') } : undefined
  },
  place: k => {
    const early = k.slip.now === '+', tool = toolOf(k), [, x, from] = sides(k), side = `one place too ${early ? 'early' : 'late'}`
    if (/ndexOf$/.test(tool)) return { say: [from && `${k.L} starts to look for ${x} at place ${from}. That is ${side}.`, `${k.L} starts to look ${side}.`], more: '`.indexOf(x, from)` looks in place `from` itself as well.' }
    if (/^(get|charAt|)$/.test(tool)) return undefined
    return { say: [x && `${k.L} works on place ${x}. That is ${side}.`, `${k.L} works ${side}.`] }
  },
  slice: k => ({
    say: [k.gave && `${k.L} cuts out ${k.code} and gets ${k.gave}.`, k.gave && `${k.L} cuts out ${k.gave}, and that is the wrong piece.`, `${k.L} cuts in the wrong place.`],
    more: '`.substring(a, b)` starts at place `a` and stops one before place `b`. Places start at `0`.', fix: '"lamp".substring(0, 2)   // "la"',
  }),
  cut: k => {
    const { was, now, watch } = k.slip, inner = watch.k === 'cast' ? watch.x : undefined
    if (was === 'late') return { say: [`${k.L} divides first, and the rest is dropped. When ${castOf(k)} comes, only ${k.gave} is left.`, `${k.L} divides first and drops the rest. ${castOf(k)} comes too late.`], more: `${WHOLE} One of them has to be a decimal before the division.`, fix: '(double) 7 / 2     // 3.5\n(double) (7 / 2)   // 3.0' }
    if (was?.startsWith('(')) return { say: [inner && k.gave && `${k.L} puts ${castOf(k)} in front of ${k.text(inner)}. What comes out is ${k.gave}.`, `${castOf(k)} on ${k.l} changes the number.`], more: was === '(int)' ? '`(int)` cuts off everything after the point. It never goes to the nearest one.' : `${castOf(k)} turns a number into another kind.`, fix: '(int) 3.9         // 3\nMath.round(3.9)   // 4' }
    if (now === 'below') return { species: 'forgotten-corner', say: [`${k.L} works out ${sum(k)} and gets ${result(k)}. Below zero, \`${was}\` does not go on the way it does above.`, `${k.L} uses \`${was}\` on a number below zero.`], more: was === '%' ? 'With a number below zero, `%` gives one below zero as well. `Math.floorMod()` never does.' : '`/` cuts towards zero. `Math.floorDiv()` always goes down.', fix: was === '%' ? '-1 % 7                 // -1\nMath.floorMod(-1, 7)   // 6' : '-7 / 2                 // -3\nMath.floorDiv(-7, 2)   // -4' }
    if (now === 'up' || now === 'near') return { more: `${WHOLE} What is left over may need one more.`, fix: '7 / 2   // 3\n7 % 2   // 1 left over' }
    return undefined
  },
  group: k => {
    const { watch } = k.slip
    if (watch.k !== 'bin' || watch.op !== '+' || lettersOf(k.m.gave[0]) === undefined) return undefined
    return {
      species: 'paper-number', say: [k.gave && `${k.L} goes from left to right and gets ${k.gave}. Once there is a text, every \`+\` glues.`, `${k.L} goes from left to right. Once there is a text, every \`+\` glues.`],
      more: 'Brackets go first. A sum in its own brackets is added up before it is glued on.', fix: '"n" + 1 + 2     // "n12"\n"n" + (1 + 2)   // "n3"',
    }
  },
  case: k => {
    const spaces = k.slip.now === 'strip', what = spaces ? 'Spaces' : 'Capitals', [a, b] = sides(k)
    return {
      ...(toolOf(k) === 'equals' && { say: [a && b && `${k.L} compares ${a} with ${b}. ${what} count, so to me they differ.`, `${k.L} compares two texts. ${what} count, so to me they differ.`] }),
      ...(spaces && { more: 'A space is a letter like any other to me. `.trim()` cuts the ones at the ends.' }), fix: spaces ? '" tom ".trim()   // "tom"' : '"Tom".toLowerCase()   // "tom"',
    }
  },
  upside: k => {
    const was = k.slip.was ?? '', [a, b, c] = sides(k), [x, y] = was === '.compare' ? [b, c] : [a, b]
    if (was.startsWith('.compareTo') || was === '.compare') return { say: [x && y && `${k.L} compares ${x} with ${y}. The two stand the wrong way round for this night.`, `${k.L} compares two things that stand the wrong way round for this night.`], more: 'In a sort, `a.compareTo(b)` puts the small one first, and `b.compareTo(a)` the big one.' }
    return /sort|omparing/.test(was) ? { say: `The order that ${k.l} makes is the wrong way round for this night.`, more: 'Sorting goes from small to big. `.reversed()` turns an order round.' } : undefined
  },
  wiped: k => {
    const { watch, now } = k.slip, [, key, v] = sides(k, true), best = now === 'max' || now === 'min'
    if (watch.k !== 'call') return undefined
    return {
      say: [key && v && (best ? `${k.L} puts ${v} under ${key}, even though the old one was ${now === 'max' ? 'bigger' : 'smaller'}.` : `${k.L} puts ${v} under ${key}, and what was there before is gone.`), `${k.L} puts a new value over the old one.`],
      ...(!best && { more: '`.put()` throws the old value away. `.getOrDefault(key, 0)` tells what it was.' }),
    }
  },
  item: k => {
    const [, n] = sides(k)
    return k.slip.was === 'removed' ? { say: [n && `${k.L} takes out whatever stands in place ${n}, not the number ${n} itself.`, `${k.L} takes out a place, not a number.`], more: '`.remove()` takes a whole number for a place. `Integer.valueOf(3)` makes it a thing to look for.' } : undefined
  },
  order: k => {
    const { was, watch } = k.slip
    if (was !== '++' || watch.k !== 'assign') return undefined
    const id = k.text(watch.target)
    return { say: watch.old ? `${k.L} uses ${id} first and changes it after that.` : `${k.L} changes ${id} first and uses it after that.`, more: '`i++` gives the old number. `++i` gives the new one.' }
  },
  once: k => {
    const { was } = k.slip, more = '`while` asks before every round. `do` runs one round and asks after it.'
    return was === 'late' ? { say: `The \`while\` on ${k.l} asks before the first round. Tonight that is a no at once, so nothing inside runs.`, more }
      : was === 'do' ? { say: `The \`do\` on ${k.l} runs one round before it asks anything. Tonight that round is one too many.`, more } : undefined
  },
  shared: k => {
    const { was, watch } = k.slip, id = nameIn(watch)
    if (was === 'static') return { say: [id && `\`${id}\` on ${k.l} is \`static\`. There is only one of it, and all the objects share it.`, `What ${k.l} makes is \`static\`, so all the objects share it.`], more: 'Without `static`, every object gets one of its own.' }
    return { ...(was === 'kept' && { say: `${k.L} keeps the very list it was given, not a copy. Whoever handed it over can still change it.` }), more: 'A second name is no copy. `new ArrayList<>(old)` makes one.', fix: 'List<String> mine = new ArrayList<>(old);' }
  },
  tool: k => {
    const { was } = k.slip, more = '`println` ends the line, and `print` does not.'
    return was === '.print' ? { species: 'folded-line', say: `${k.L} uses \`print\`, so whatever comes next stays on the same line.`, more }
      : was === '.println' ? { species: 'folded-line', say: `${k.L} uses \`println\`, so the line ends right there.`, more } : undefined
  },
  end: k => (k.slip.watch.k === 'call' || /\d/.test(k.slip.was!) ? undefined : { more: 'Place `0` is the first. The last one stands in place `length - 1`.' }),
  start: k => (k.slip.watch.k === 'call' ? { more: 'The second value in `.getOrDefault()` is what a new key starts with.' } : undefined),
  again: () => ({ fix: 'int a = 2;\nint b = a * 10;   // 20\na = 3;            // b is still 20' }),
  inside: () => ({ more: 'The braces decide when a line runs. What stands between `{` and `}` belongs together.' }),
  outside: () => ({ more: 'The braces decide when a line runs. What stands between `{` and `}` belongs together.' }),
  reset: () => ({ more: 'What should happen once stands above the loop, in front of its first brace.' }),
  echo: () => ({ more: 'Below the closing brace of the loop, a line runs once, when the loop is done.', fix: 'for (int n : row) {\n    total += n;\n}\nSystem.out.println(total);' }),
  needless: k => (/Set$/.test(k.slip.was ?? '') ? { say: [k.gave && `${k.L} puts them into a \`${k.slip.was}\` and gets ${k.gave}. A set keeps each thing only once.`, `${k.L} makes a \`${k.slip.was}\`, and a set keeps each thing only once.`], more: 'A list keeps everything that is put in, also the same thing twice.' } : undefined),
  format: k => {
    const mark = /%([-0,+]*)(\d+)?(?:\.(\d+))?/, { was = '', now = '' } = k.slip, [, flags = '', width = '', places] = mark.exec(was)!, other = mark.exec(now)!, n = places ?? '6'
    if ((places ?? '6') !== (other[3] ?? '6')) return { species: 'cut-coin', say: `${k.L} writes the number with \`${was}\`. That gives ${n === '0' ? 'no place' : `${n} place${n === '1' ? '' : 's'}`} after the point.`, more: 'The number behind the point in `%.2f` says how many places there are.', fix: 'String.format("%.2f", 2.5)   // "2.50"' }
    if (width !== (other[2] ?? '')) return { say: `${k.L} uses \`${was}\`. That fills up with ${flags.includes('0') ? 'zeros' : 'spaces'} until it is ${width} wide.`, more: 'The number behind `%` says how wide the piece is at least.', fix: 'String.format("%4d", 7)   // "   7"' }
    return { say: `${k.L} uses \`${was}\`. That fills up with ${flags.includes('0') ? 'zeros in front' : flags.includes('-') ? 'spaces behind it' : 'spaces in front of it'}.`, more: '`%5d` puts the spaces in front, `%-5d` behind, and `%05d` puts zeros in front.', fix: 'String.format("%04d", 7)   // "0007"' }
  },
  frozen: k => (k.slip.now === '[ ]' ? { more: 'The name that counts the rounds is the one that changes from round to round.' } : undefined),
}
