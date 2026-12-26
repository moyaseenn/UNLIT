/**
 * What Glim says about a slip that has been proved: which line, what happened
 * there on the night that went wrong, with the real values in it.
 *
 * `say` tells what the machine did. It never names the sign or the word that
 * belongs there instead, because finding that is the player's part. `more`
 * says what the piece of the language does. What only Java can do wrong, or
 * does in another way, is told in slip-words-java.ts.
 */
import { seenText } from './compare'
import { follow } from './evidence'
import type { JavaSlip, SlipName } from './mini/graft'
import { Bound, Dict, Fn, lettersOf, Native, Real, Seq, type Value } from './mini/machine'
import type { Rehearsal, Slip } from './mini/slips'
import { walk, type At, type Stmt } from './mini/tree'
import { printed, rowsOf, short, source, tick, type Case, type Finding, type Ways } from './say'
import { ASKS, counted, DOES, firstDone, isPrint, kindWord, leaverAbove, LIMITS, loopAround, nameIn, NEEDLESS, often, question, result, rival, sharedKind, SIGNS, statementOn, sum, type Look, type Row, type Told } from './slip-look'
import { IN_JAVA, ONLY_JAVA } from './slip-words-java'

const BRACES = 'The `{ }` around a line decide when it runs.'

/** `print(bells)` inside `for bell in bells`: all of them, where the one in my hand was meant. */
function wholeOfIt(k: Look): Told | undefined {
  const all = k.slip.watch
  let loop: Stmt | undefined
  walk(k.tree, { stmt: (s, _b, _i, around) => { if (s.line === k.slip.at.line) loop = [...around, s].findLast(a => a.k === 'for') } })
  if (all.k !== 'name' || loop?.k !== 'for' || loop.target.k !== 'name' || loop.iter.k !== 'name' || loop.iter.id !== all.id) return undefined
  const one = loop.target.id
  return { species: 'wrong-jar', say: `${k.L} takes \`${all.id}\`, and that is all of them. \`${one}\` is one of them.`, more: `Every time round, \`${one}\` is the next one. Work with that.` }
}

/** `total = total + 1` in a loop, on a night that needs all of them added up. */
function counts(k: Look): Told | undefined {
  const rows = rowsOf(k.c.code), at = Number(/\d+/.exec(k.L)?.[0] ?? 0), row = (rows[at - 1] ?? '').replace(/#.*|\/\/.*/, '')
  if (!/^\s*([A-Za-z_]\w*)\s*(?:\+=\s*1|=\s*\1\s*\+\s*1|=\s*1\s*\+\s*\1|\+\+)\s*;?\s*$/.test(row)) return undefined
  const edge = row.search(/\S/), loop = rows.slice(0, at - 1).findLast(r => /^\s*(?:for|while)\b/.test(r) && r.search(/\S/) < edge); if (!loop) return undefined
  const one = /^\s*for\s+(\w+)\s+in\b/.exec(loop)?.[1] ?? /^\s*for\s*\(\s*\w+\s+(\w+)\s*:/.exec(loop)?.[1]
  return { species: 'wrong-hook', say: `${k.L} adds \`1\` in each round. That counts them, and this night needs them added up.`, more: one ? `Every time round, \`${one}\` is the next one. Add that, and they add up.` : 'Adding up the things and counting the things are two different jobs.' }
}

const TELL: Record<Exclude<SlipName, JavaSlip>, Row> = {
  // Questions
  edge: ['edge', k => {
    const op = k.slip.was!, one = op[0]!
    return { ...question(() => LIMITS[op])(k), fix: k.java ? `9 ${one} 9    // false\n9 ${one}= 9   // true` : `9 ${one} 9    # False\n9 ${one}= 9   # True` }
  }],
  flip: ['mirror-wing', k => {
    const { was } = k.slip
    if (was === 'not' || was === '!') return { say: `\`${was}\` on ${k.l} turns yes into no and no into yes. Tonight the plain answer was the one that fits.`, more: `Read the line without \`${was}\`, then with it.` }
    if (/^(true|false)$/i.test(was ?? '')) return { say: `${k.L} says \`${was}\`, and on this night that is the wrong one of the two.`, more: 'Think of when I get to that line, and what the answer is by then.' }
    if (was === 'return') return { say: [`${k.L} gives ${k.gave}. The question on it comes out the wrong way round.`, `The question on ${k.l} comes out the wrong way round.`], more: 'Read the line with the values in it, and say the answer out loud.' }
    return question(() => (was && ASKS[was] ? `\`${was}\` asks ${ASKS[was]}. Read the line with the values in it.` : 'Read the question with the values in it, then see which road the answer opens.'))(k)
  }],
  test: ['crossed-sign', question(k => {
    const { was, now } = k.slip
    return was && now ? [`\`${was}\` asks ${ASKS[was]}. \`${now}\` asks ${ASKS[now]}.`, `\`${was}\` asks ${ASKS[was]}.`] : 'Read the question with the values in it.'
  })],
  logic: ['wrong-hinge', k => {
    const op = k.slip.was!, and = op === 'and' || op === '&&', yes = k.m.gave[0] !== undefined && k.m.truth(k.m.gave[0])
    const why = and ? (yes ? 'Every answer was yes, so all of it was yes.' : 'One answer was no, so all of it was no.') : yes ? 'One yes was enough.' : 'Every answer was no, so all of it was no.'
    return { say: `${k.L} joins its questions with \`${op}\`. ${why}`, more: k.java ? '`&&` needs a yes on every side. `||` needs only one yes.' : '`and` needs a yes on every side. `or` needs only one yes.',
      fix: k.java ? 'true && false   // false\ntrue || false   // true' : 'True and False   # False\nTrue or False    # True' }
  }],
  clause: ['wrong-hinge', k => {
    const { watch, was } = k.slip, plain = watch.k === 'lit' || watch.k === 'num' || watch.k === 'str' || watch.k === 'items'
    return { say: [plain ? `${k.L} goes on with \`${was}\` and ${k.code}. That part gave the answer tonight.` : `${k.L} also asks ${k.code}. That part changed the answer tonight.`, `${k.L} asks one question more than this night needs.`], more: 'Cover that part with a finger and read what is left of the line.' }
  }],
  half: ['wrong-hinge', k => ({
    say: [`${k.L} has ${k.code} on its own beside \`${k.slip.was}\`. That is half a question, and it counts as yes.`, `One side of \`${k.slip.was}\` on ${k.l} is only half a question. That counts as yes.`],
    more: 'Anything that is not empty and not `0` counts as yes. Write a whole question on each side.', fix: /^\s*(?:if|elif|while)\b/.test(rowsOf(k.c.code)[k.slip.at.line - 1] ?? '') ? 'if day == "Sat" or day == "Sun":' : k.slip.was === 'and' ? 'print(n > 2 and n < 9)' : 'print(day == "Sat" or day == "Sun")',
  })],
  zero: ['forgotten-corner', k => {
    const v = k.value(k.m.gave.find(v => v !== null && !k.m.truth(v)))
    return { say: [`${k.L} asks only ${k.code}. Tonight that is ${v}, and ${v} counts as no.`, `${k.L} asks only ${k.code}, and what it is tonight counts as no.`], more: '`0`, empty text, an empty list and `None` all count as no. Ask the exact question.', fix: 'if guest is not None:' }
  }],
  case: ['tall-letter', k => {
    if (k.slip.now === 'letters') return { say: `${k.L} looks for ${k.code}, letter for letter. Tonight that word comes with other capitals.`, more: 'To me a capital and a small letter are two different letters.' }
    const { now, was, watch } = k.slip, spaces = now === 'strip', raw = was ? k.given(was) : k.m.gave[0], breaks = spaces && typeof raw === 'string' && /\n$/.test(raw)
    const told = { ...(spaces && { species: 'wide-gap' }), fix: spaces ? '" tom ".strip()   # "tom"' : '"Tom".lower()   # "tom"' }
    const more = breaks ? '`\\n` is a line break, and it counts like a letter. `.strip()` cuts it off.' : spaces ? 'A space is a letter like any other to me. `.strip()` cuts the ones at the ends.' : 'To me a capital and a small letter are two different letters.'
    if (watch.k === 'cmp') return { ...told, more, say: [`${k.L} compares ${k.parts[0]} with ${k.parts[1]}. ${spaces ? 'Spaces' : 'Capitals'} count, so to me they differ.`, `${k.L} compares two texts. ${spaces ? 'Spaces' : 'Capitals'} count, so to me they differ.`] }
    if (watch.k === 'set') return { ...told, more, say: `${k.L} takes the text as it comes. The spaces around it stay on.` }
    const id = was ?? nameIn(watch), v = k.value(raw), how = breaks ? 'with the line break at its end' : spaces ? 'with its spaces' : 'letter for letter'
    return { ...told, more, say: [id && v && `\`${id}\` is ${v} tonight, and I used it ${how}.`, v && `${k.L} gives ${v}, and I used it ${how}.`, `${k.L} uses a text ${how}.`] }
  }],

  // Sums
  sign: ['crossed-sign', k => {
    const { now, watch, was } = k.slip
    if (was === 'name') return { say: [k.gave && `${k.L} uses ${k.code}, and tonight that is ${k.gave}. The number is right, and the mark in front of it is not.`, `The mark in front of ${k.code} on ${k.l} is the wrong one tonight.`], more: 'A number below zero brings its own minus with it.' }
    if (now === 'abs') return { say: [`${k.L} works out ${sum(k)} and gets ${k.gave}, below zero.`, `${k.L} works out ${k.code}, and tonight that is below zero.`], more: 'A difference falls below zero when the bigger number stands second.' }
    if (watch.k === 'un' && was === '+') return { say: `${k.L} has a \`+\` in front of ${k.parts[0] ?? 'the value'}. Nothing changes by that.`, more: 'A minus in front turns the number round to the other side of zero. A plus leaves it as it is.' }
    if (watch.k === 'un') return { say: `${k.L} puts a minus in front of ${k.parts[0] ?? 'the value'}.`, more: 'A minus in front turns the number round to the other side of zero.' }
    return { say: [`${k.L} works out ${sum(k)} and gets ${result(k)}.`, `${k.L} works out ${k.code}. Follow that sum with tonight's values.`], more: was === '**' ? '`5 ** 2` is `5 * 5`, a number times itself. A single `*` multiplies two numbers.' : SIGNS }
  }],
  cut: ['cut-coin', k => {
    const { was, now } = k.slip, cuts = k.java || was === '//'
    if (was === '+1') return { say: `${k.L} adds \`1\` every time, also when nothing is left over.`, more: 'One more is needed only when something is left over. `%` gives what is left over.' }
    if (now === 'up') return { say: [`${k.L} works out ${sum(k)} and gets ${result(k)}. What is left over is dropped, and tonight it counts.`, `${k.L} divides and drops what is left over. Tonight it counts.`], more: '`//` goes down to a whole number. What is left over may need one more.' }
    return { say: [`${k.L} works out ${sum(k)} and gets ${result(k)}. ${cuts ? 'The part after the point is dropped.' : 'The part after the point stays.'}`, `${k.L} divides, and ${cuts ? 'drops the part after the point' : 'keeps the part after the point'}.`],
      more: k.java ? 'Two whole numbers give a whole number. With one decimal in the sum, the rest stays.' : '`/` keeps the part after the point. `//` drops it.', fix: k.java ? '7 / 2     // 3\n7.0 / 2   // 3.5' : '7 / 2    # 3.5\n7 // 2   # 3' }
  }],
  swap: ['mirror-wing', k => {
    const { was, now, watch } = k.slip
    if (was === '( )') {
      const fn = k.m.seen[0]?.[0], own = fn instanceof Bound ? fn.fn : fn, names = own instanceof Fn ? own.params.map(p => p.name).filter(n => n !== 'self') : [], [, a, b] = k.parts
      return { say: [names.length > 1 && a && b && `${k.L} hands over ${a} first and ${b} second. They go to \`${names[0]}\` and \`${names[1]}\`.`, a && b && `${k.L} hands over ${a} first and ${b} second.`, `${k.L} hands over its two values in the wrong order.`], more: 'The first value goes to the first name, the second value to the second name.' }
    }
    if (was === 'params' && watch.k === 'def') return { say: [`${k.L} takes its values in the order ${watch.params.map(p => tick(p.name)).join(', ')}. They are handed over in another order.`, `${k.L} takes its values in another order than they are handed over.`], more: 'The first value goes to the first name, the second value to the second name.' }
    if (was === '[ ]') return { say: [`${k.L} reads ${k.code}. The first bracket picks the row, the second the place in it.`, `On ${k.l} the first bracket picks the row, the second the place in it.`], more: 'Row first, then the place along the row.' }
    if (was === 'targets' && watch.k === 'items') return { say: [`${k.L} gives the first value to ${k.text(watch.xs[0]!)} and the second to ${k.text(watch.xs[1]!)}.`, `${k.L} hands out the values in the wrong order.`], more: 'Values are handed out from left to right, one for each name.' }
    if (now && was) return { say: `On ${k.l}, \`${was}\` and \`${now}\` stand in each other's place.`, more: 'Read the line out loud with the values in it, and listen for the one that sounds wrong.' }
    if (was === 'items' || was === 'print') return { say: [`In ${k.code} on ${k.l}, two things stand in each other's place.`, `On ${k.l}, two things stand in each other's place.`], more: 'I take them from left to right, exactly as they stand.' }
    return { say: [`${k.L} works out ${sum(k)} and gets ${result(k)}. The order counts here.`, `${k.L} works out ${k.code}. The order counts here.`], more: `With \`${was}\`, the first number is the one you start from.` }
  }],
  group: ['shuffler', k => {
    const e = k.slip.watch
    if (k.slip.was === 'late' && e.k === 'call' && e.args[0]) return { say: [`${k.L} works out ${k.text(e.args[0])} first, and ${k.text(e.fn)} gets the result.`, `${k.L} hands over the whole sum at once.`], more: 'A function gets whatever stands inside its brackets, worked out to the end.' }
    const logic = e.k === 'bool' || (e.k === 'un' && e.op === 'not'), first = e.k === 'bin' ? firstDone(e) : e.k === 'bool' ? e.xs.find(x => x.k === 'bool' || x.k === 'un') : undefined
    return { ...(logic && { species: 'wrong-hinge' }), say: [first && first !== e && `${k.L} works out ${k.text(first)} first, and then the rest.`, `${k.L} works out its parts in another order than this night needs.`],
      more: logic ? (k.java ? 'Brackets go first, then `!`, then `&&`, then `||`.' : 'What stands in `( )` goes first, then `not`, then `and`, then `or`.') : 'What stands in `( )` goes first, then `*` and `/`, then `+` and `-`.', ...(!logic && { fix: k.java ? '2 + 3 * 4     // 14\n(2 + 3) * 4   // 20' : '2 + 3 * 4     # 14\n(2 + 3) * 4   # 20' }) }
  }],
  term: ['crossed-sign', k => ({ say: [`${k.L} works out ${sum(k)}. One of those two has no place on this night.`, `${k.L} puts one thing too many into ${k.code}.`], more: 'Work tonight out in your head, and see which of the two you never need.' })],
  step: ['wrong-hook', k => ({
    say: [k.gave && (k.slip.watch.k === 'name' ? `${k.L} uses ${k.code} as it is, and tonight that is ${k.gave}. One step is missing before it fits.` : `${k.L} works out ${k.code} and gets ${k.gave}. One step is missing after that.`), `${k.L} stops one step before the end of the sum.`],
    more: 'Work tonight out in your head and count your steps. Then count the steps in the line.',
  })],
  piece: ['wrong-hook', k => {
    const heads = new Set<number>()
    walk(k.tree, { stmt: s => { if (s.k === 'def') heads.add(s.line) } })
    const { now, was, at } = k.slip, id = now!, used = new RegExp(`(?<![\\w.])${id}(?!\\w)`, 'g'), rows = rowsOf(k.c.code), inRow = [...(rows[at.line - 1] ?? '').matchAll(used)].length
    const nowhere = rows.every((r, i) => heads.has(i + 1) || !new RegExp(used.source).test(r)) && k.given(id) !== undefined, more = 'Say the sum in words, then look for each of those words in the line.'
    if (was === 'part') return { say: [`${k.L} uses ${k.code}, and leaves out \`${id}\`.`, `${k.L} leaves out \`${id}\`.`], more }
    // `bag <= 20 and box <= 20`, and the two belong together
    if (inRow && was === 'used +' && k.slip.watch.k === 'name' && k.slip.watch.id !== id) return { say: `${k.L} looks at ${k.code} alone in one place. Tonight it needs ${k.code} and \`${id}\` together there.`, more: 'Say the order in your own words. Then look for each of those words in the line.' }
    return { say: inRow ? `${k.L} uses \`${id}\` ${often(inRow)}. For tonight that is one time too few.` : nowhere ? `\`${id}\` ${k.c.value ? 'is handed in' : 'hangs up there tonight'}, and no line uses it.` : `${k.L} leaves out \`${id}\`, and this night needs it there.`, more }
  }],

  // Counting and places
  off: ['miscount', k => {
    const by = k.slip.now === '+' ? 'one too few' : 'one too many', { watch } = k.slip
    return { say: [watch.k === 'num' ? `${k.L} works with ${k.code}. That is ${by}.` : watch.k === 'name' && k.gave && `${k.code} is ${k.gave} on ${k.l}. That is ${by}.`, k.gave && `${k.L} gets ${k.gave} from ${k.code}. That is ${by}.`, `What ${k.l} works out is ${by}.`], more: watch.k === 'num' ? 'Work tonight out in your head, and see which number you need in that place.' : 'Write down the first and the last one you need, and count them with a finger.' }
  }],
  range: ['miscount', k => {
    const n = counted(k), { now } = k.slip
    const turn = !n || !now ? '' : now === '0,1' ? `\`${n.to}\` never gets a turn.` : now === '-1,0' ? `\`${n.from - 1}\` never gets a turn.` : now === '1,0' ? `\`${n.from}\` is one too many.` : now === '0,-1' ? `\`${n.to - 1}\` is one too many.`
      : now === '1,1' ? 'Each of them is one too small.' : now === '-1,-1' ? 'Each of them is one too big.' : now === '0,' ? 'The ones before that never get a turn.' : ''
    return { say: [n && `${k.code} on ${k.l} gives ${n.list}. ${turn}`, `${k.code} on ${k.l} does not count where this night needs it.`, `The \`range\` on ${k.l} does not count where this night needs it.`], more: '`range(a, b)` starts at `a` and stops one before `b`.', fix: 'range(5)      # 0, 1, 2, 3, 4\nrange(1, 5)   # 1, 2, 3, 4' }
  }],
  place: ['miscount', k => ({ say: [k.parts[1] && k.gave && `${k.L} looks in place ${k.parts[1]} and finds ${k.gave}. That is one place too ${k.slip.now === '+' ? 'early' : 'late'}.`, `${k.L} looks one place too ${k.slip.now === '+' ? 'early' : 'late'}.`], more: 'Places start at `0`. The first thing is in place `0`, the second in place `1`.' })],
  slice: ['miscount', k => ({ say: [k.slip.watch.k === 'for' ? `The loop on ${k.l} walks through every one, and this night leaves one out at the ${k.slip.now === 'a+' ? 'start' : 'end'}.` : k.gave && `${k.L} cuts out ${k.code} and gets ${k.gave}.`, `${k.L} cuts ${k.code} in the wrong place.`, `${k.L} cuts in the wrong place.`], more: '`[a:b]` starts at place `a` and stops one before place `b`. Places start at `0`.', fix: '"lamp"[0:2]   # "la"' })],
  number: ['wrong-hook', k => ({ say: `${k.L} works with ${k.code}, and that number does not fit this night.`, more: 'Work tonight out in your head, and see which number you need in that place.' })],
  word: ['nearly', k => {
    const { was, now } = k.slip, tall = was!.toLowerCase() === now!.toLowerCase()
    return { ...(tall && { species: 'tall-letter' }), say: `${k.L} says \`${was}\` in quotes. \`${now}\` was needed there.${tall ? ' Only the capitals differ.' : ''}`, more: tall ? 'To me a capital and a small letter are two different letters.' : 'A word in quotes has to fit letter by letter. Put the two side by side and compare them.' }
  }],
  start: ['wrong-hook', k => {
    const { was, now, watch } = k.slip, id = watch.k === 'set' ? k.text(watch.targets[0]!) : 'it'
    if (watch.k === 'call') return { species: 'miscount', say: `${k.L} begins every new key at \`${was}\`.`, more: 'The second value in `.get()` is what a new key starts with.' }
    if (now === 'first' || now === 'None' || rival(k)) {
      const stays = was && (String(k.c.bad.got ?? k.c.bad.gotText) === was)
      return { species: 'forgotten-corner', say: [stays && `${k.L} starts ${id} at \`${was}\`. Nothing tonight gets past \`${was}\`, so it stays.`, was && `${k.L} starts ${id} at \`${was}\`, and that takes part as if it were a real value.`, `${k.L} gives ${id} a start that takes part as if it were a real value.`], more: 'A best so far can start from the first real value.' }
    }
    return { say: [was && `${k.L} starts ${id} at \`${was}\`, and everything after that builds on it.`, `${k.L} starts from the wrong value.`], more: 'Think of a night with nothing to go through. Then the start is the answer.' }
  }],
  frozen: ['frozen-answer', k => (k.slip.now === '[ ]'
    ? { say: [`${k.L} looks in place ${k.code} in every round. The loop moves on, and that place does not.`], more: 'The name behind `for` is the one that changes from round to round.' }
    : counts(k) ?? { say: [`${k.L} says ${k.code}. It says ${k.code} every night, whatever I am given.`, `${k.L} has a value typed into it, so it is the same every night.`], more: 'The names you are given change from night to night. A typed value never does.' })],
  quoted: ['name-tag', k => {
    const { was, watch } = k.slip, more = 'Quotes mean say exactly this. Without them, a name gives its value.'
    if (was === 'value') return { say: [`${k.L} gives the value of ${k.code}, ${k.gave}. The sign has the word itself there.`, `${k.L} gives the value of ${k.code}. The sign has the word itself there.`], more }
    if (watch.k === 'str' && /^(None|True|False|null|true|false)$/.test(watch.v)) return { say: `${k.L} has ${k.code} in quotes. That is a text that looks like \`${watch.v}\`, and not \`${watch.v}\` itself.`, more: [`${k.java ? '`null`, `true` and `false`' : '`None`, `True` and `False`'} are values of their own, and stand without quotes.`, ...(k.java ? [] : ['`True` and `False` stand without quotes.', 'It has to stand there without quotes.'])] }
    if (watch.k !== 'str') return { say: `${k.L} has names inside quotes. So I say the words, not their values.`, more }
    return { say: /^(int|float|str|bool|list|tuple|dict|set)$/.test(watch.v) ? `${k.L} has ${k.code} in quotes. That is a word, and the kind of value itself stands without quotes.` : `${k.L} has ${k.code} in quotes. So I say the word, not its value.`, more }
  }],
  name: ['wrong-hook', k => wholeOfIt(k) ?? ({ say: [k.gave && `${k.L} uses ${k.code}, and tonight that is ${k.gave}. This night needs another one there.`, `${k.L} uses ${k.code}. This night needs another one there.`], more: 'Say in words what each name stands for. Then read the line with those words in it.' })],
  item: ['wrong-hook', k => {
    const { was, watch } = k.slip, place: Told = { say: '', more: 'A place is a number, counted from `0`. The thing in that place is something else.', ...(!k.java && { fix: 'names = ["Ana", "Bo"]\nnames[1]   # "Bo"' }) }
    if (was === 'place') return { ...place, say: [k.gave && `${k.L} uses ${k.code}, and tonight that is ${k.gave}. That is the place, not the thing in it.`, `${k.L} uses the place, not the thing in it.`] }
    if (was === 'thing') return { ...place, say: [k.gave && `${k.L} gives ${k.gave}, the thing itself. Its place was needed.`, `${k.L} gives the thing itself. Its place was needed.`] }
    if (was === 'item') {
      const byKey = k.m.seen[0]?.[0] instanceof Dict, what = byKey ? 'The key itself' : 'The place'
      return { ...place, ...(byKey && { more: `A ${k.java ? 'map' : 'dictionary'} finds a value by its key. The key and the value are two different things.`, ...(!k.java && { fix: 'ages = {"Bo": 9}\nages["Bo"]   # 9' }) }),
        say: [k.gave && k.parts[1] && `${k.L} uses ${k.code}, which is ${k.gave}. ${what} was needed, and that is ${k.parts[1]}.`, `${k.L} uses the thing in the place, not the place.`] }
    }
    if (was === 'part' && watch.k === 'sub') return { say: [k.gave && `${k.L} takes one part, ${k.code}, which is ${k.gave}. All of it was needed.`, `${k.L} takes one part where all of it was needed.`], more: 'Square brackets pick one thing out. Without them you have all of it.' }
    return { say: [k.gave && `${k.L} uses all of ${k.code}, which is ${k.gave}. One thing out of it was needed.`, `${k.L} uses all of ${k.code}. One thing out of it was needed.`], more: 'Square brackets pick one thing out, and places start at `0`.' }
  }],
  firsts: ['wrong-handle', k => ({ say: [`${k.code} on ${k.l} finds the first one that is equal. Tonight some come up more than once.`, `\`.index()\` on ${k.l} finds the first one that is equal. Tonight some come up more than once.`], more: 'A loop over the places, `for i in range(len(row))`, always knows where it is.' })],

  // Loops, and lines in the wrong place
  echo: ['paper-echo', k => ({ say: k.times ? `${k.L} is inside the loop, so I printed ${often(k.times)}${k.times > 1 ? ', once in every round it came by' : ''}.` : `${k.L} is inside the loop. Tonight the loop had nothing to go through, so nothing was printed.`,
    more: 'Below the loop, level with its first word, a line runs once, when the loop is done.', fix: 'for n in [1, 2]:\n    coins += n\nprint(coins)' })],
  early: ['early-bird', k => {
    const s = k.slip.watch
    if (s.k === 'try') return { say: `The \`try\` on ${k.l} is around the whole loop. The first error ends the loop, and the other rounds never come.`, more: 'Inside the loop, a `try` deals with one round, and the next one still comes.' }
    const word = s.k === 'break' ? 'break' : s.k === 'return' ? 'return' : k.java ? 'throw' : 'raise', loop = loopAround(k), rounds = loop ? k.m.ran.get(loop.body[0]!) ?? 0 : 0
    return { say: rounds === 1 ? `${k.L} is inside the loop, so \`${word}\` ended it in the very first round.` : `${k.L} is inside the loop, so \`${word}\` ended it before every round had its turn.`,
      more: word === 'break' ? '`break` ends the whole loop at once.' : `\`${word}\` ends the whole function at once, loop and all.` }
  }],
  late: ['round-rider', k => ({ say: k.slip.was === 'continue' ? `${k.L} skips one round and the loop goes on. Tonight a later round changed the answer.` : `After the yes on ${k.l} the loop goes on, and a later round changed the answer.`, more: '`continue` skips the rest of one round. `break` ends the loop.' })],
  reset: ['forgetter', k => {
    const id = nameIn(k.slip.watch)
    return { say: [id && `${k.L} is inside the loop, so \`${id}\` starts over in every round.`, `${k.L} is inside the loop, so it happens again in every round.`], more: 'What should happen once stands above the loop, level with its first word.' }
  }],
  kept: ['stale-loaf', k => {
    const id = nameIn(k.slip.watch)
    return { say: [id && `${k.L} sets \`${id}\` once. After that it keeps whatever the last round left in it.`, `${k.L} runs once, and every round needs it.`], more: 'What every round needs fresh stands inside the loop, at its top.' }
  }],
  again: ['long-shadow', k => ({ say: `${k.L} works out \`${k.slip.was}\` once, with the values of that moment. A later change does not reach back to it.`, more: 'I keep the answer, not the sum. When something in it changes, the sum has to be done again.', fix: 'a = 2\nb = a * 10   # 20\na = 3        # b is still 20' })],
  partner: ['stale-loaf', k => ({ say: `${k.L} moves \`${k.slip.was}\` on. No line in the loop moves \`${k.slip.now}\`, so it stays where it is.`, more: 'Follow both names through two rounds, and write down their values.' })],
  inside: ['wrong-room', k => ({ say: k.slip.was === 'loop' ? (k.times ? `${k.L} is inside the loop, so it ran ${often(k.times)}.` : `${k.L} is inside the loop, and tonight the loop never got to it.`) : `${k.L} belongs to the \`${k.slip.was}\` above it, so it runs only on that road.`,
    more: k.java ? BRACES : 'How far in a line stands decides when it runs. `Backspace` at its start takes it back.' })],
  outside: ['wrong-room', k => ({ say: k.slip.was === 'none' ? `${k.L} runs on every road, also after the yes on line ${k.slip.now}.` : k.slip.was === 'loop' ? `${k.L} stands below the loop, so it ran once, after the last round.` : `${k.L} does not belong to the \`${k.slip.was}\` above it, so it runs on every road.`, more: k.java ? BRACES : 'How far in a line stands decides when it runs. Four spaces at its start push it in.' })],
  order: ['stale-loaf', k => {
    const up = k.slip.now === 'up'
    const left = up && !k.times && leaverAbove(k)
    // The question above said yes and left, so this one was never asked.
    const first = up && !k.times && k.slip.watch.k === 'if' && statementOn(k, Number(k.slip.was))
    if (first && first.k === 'if' && k.m.ran.get(first.body[0]!)) return { species: 'second-question', say: `Line ${first.line} said yes first, so I never got to the question on line ${k.slip.at.line}.`, more: 'I take the first yes. Put the question that is hardest to pass at the top.' }
    if (left) return { species: 'early-bird', say: `Line ${left.line} gives back a value, and that ends the function. Line ${k.slip.at.line} never got its turn.`, more: '`return` ends the function at once. Nothing below it on that road runs.' }
    if (isPrint(k.slip.watch)) return { species: 'shuffler', say: `${k.L} prints too ${up ? 'late' : 'early'}. What I print first stands first.`, more: 'Put the lines in the order the sign has.' }
    return { say: k.slip.was === String(k.slip.at.line) ? `The steps on ${k.l} run from left to right. Tonight that is the wrong order.` : `${k.L} runs ${up ? 'after' : 'before'} line ${k.slip.was}. Tonight that is the wrong way round.`, more: 'Walk down the lines and write each value beside its name as it changes.' }
  }],
  extra: ['wrong-room', k => (isPrint(k.slip.watch) ? { species: 'folded-line', say: [k.shown !== undefined && `${k.L} prints ${printed(k.shown)}, and this sign has no line for that.`, `${k.L} prints something this sign has no line for.`], more: `Every \`${k.java ? 'println' : 'print'}\` makes a line of its own${k.shown === '' ? ', also one with nothing in its brackets' : ''}.` }
    : { say: `${k.L} does something this night does not ask for, and the answer changes.`, more: 'Read the program without that line, then with it.' })],

  // Roads
  elif: ['second-question', k => ({ say: `The \`if\` on ${k.l} asks again, even when the one above it said yes.`, more: k.java ? '`else if` asks only when everything above it said no.' : '`elif` asks only when everything above it said no.' })],
  chain: ['second-question', k => ({ say: `The question on ${k.l} is never asked when the one above it says yes.`, more: k.java ? '`else if` waits for a no. A new `if` always asks.' : '`elif` waits for a no. A new `if` always asks.' })],
  first: ['second-question', k => ({ say: `${k.L} said yes first, so I never asked the questions below it.`, more: 'I take the first yes. Put the question that is hardest to pass at the top.' })],
  once: ['second-question', k => {
    const s = k.slip.watch as Stmt & { body: Stmt[] }, n = k.m.ran.get(s.body[0]!) ?? 0
    return { say: k.slip.was === 'if' ? `The \`if\` on ${k.l} asks one time. Tonight there was more left to do after that.` : `The \`while\` on ${k.l} kept asking and went in ${often(n)}. This night needs it only once.`, more: '`if` goes in once. `while` goes in again and again until the answer is no.' }
  }],
  special: ['forgotten-corner', k => {
    const alone = k.gave === tick(short(k.c.bad.gotText)), needs = tick(short(k.c.bad.wantText))
    return { say: [k.slip.was === 'negative' ? k.gave && `${k.L} gives ${k.gave}, and that is below zero. This night does not go below \`0\`.` : k.gave && (alone ? `Tonight I left at ${k.l} with ${k.gave}. ${needs} was needed.` : `Tonight I left at ${k.l} with ${k.gave}. That road needs another answer.`), `Tonight I left at ${k.l}, and that road needs its own answer.`], more: ['Ask about this night first, with an `if`, and give it a `return` of its own.', 'Ask about this night first, with an `if` of its own.'] }
  }],

  // Saving and sharing
  wiped: ['forgetter', k => {
    const s = k.slip.watch, t = s.k === 'set' ? k.text(s.targets[0]!) : 'it'
    if (k.slip.was === 'traded' && s.k === 'set') return { species: 'stale-loaf', say: [`${k.L} puts ${k.text(s.x)} into ${t}, so the old ${t} is gone. The line below it copies the new one back.`, `${k.L} overwrites ${t}. The line below it copies the new value back.`], more: 'To trade two values, one of them has to wait under a third name.', fix: k.java ? 'int old = a;\na = b;\nb = old;' : 'a, b = b, a' }
    const best = k.slip.now === 'max' || k.slip.now === 'min'
    return { say: [k.last && (best ? `${k.L} saves ${k.last} in ${t}, even though the old one was ${k.slip.now === 'max' ? 'bigger' : 'smaller'}.` : `${k.L} saves ${k.last} in ${t}, and what was there before is gone.`), `${k.L} saves over what was there before.`], more: best ? 'Compare the new one with the old one before you save it.' : '`=` throws the old value away. `+=` adds to it.' }
  }],
  grow: ['stale-loaf', k => {
    const [old, by] = (k.m.seen.find(([a]) => a !== 0 && a !== '' && !(a instanceof Seq && !a.xs.length)) ?? k.m.seen[0] ?? []).map(k.value)
    return { say: [old && by && `${k.L} adds ${by} to ${old}, the value from before.`, `${k.L} adds to the value from before.`], more: '`+=` adds to the old value. `=` puts a new one in its place.' }
  }],
  count: ['wrong-hook', k => {
    const s = k.slip.watch, plus = s.k === 'aug' && /^\+=?$/.test(s.op), more = 'Adding up the things and counting the things are two different jobs.'
    if (k.slip.was !== 'one') return { say: [k.parts[1] && `${k.L} adds ${k.parts[1]}, the value itself. Counting adds \`1\` each time.`, `${k.L} adds the value itself. Counting adds \`1\` each time.`], more }
    const counted = counts(k); if (counted) return counted
    return { species: 'frozen-answer', say: `${k.L} ${plus ? 'adds `1`' : 'works with `1`'} every time, whatever I am given.`, more: 'The names you are given change from night to night. A typed value never does.' }
  }],
  shared: ['twin', k => {
    const { was, now, watch } = k.slip, what = sharedKind(k)
    const say: Ways = was === 'append' ? `${k.L} puts the ${what} itself in, not a copy. Whatever changes it later changes it there too.`
      : was === 'given' ? `\`${now}\` was handed in, and this program changed it. Outside, it has changed too.`
      : was === 'default' ? `The first line of \`${watch.k === 'def' ? watch.name : 'it'}\` makes its ${what} one time, and every call uses that same one.`
      : was === 'class' ? [nameIn(watch) && `${k.L} makes one \`${nameIn(watch)}\` for the whole class, so all the objects share it.`, `${k.L} makes one ${what} for the whole class.`]
      : was === 'pair' ? `${k.L} gives several names to one single ${what}. What goes in under one name is there under all of them.`
      : was === 'rows' ? `${k.L} copies the outer list. The rows inside are still the very same rows.`
      : `${k.L} ties a second name to the same ${what}. What changes under one name changes under both.`
    if (k.java) return { say }
    const own: Record<string, Omit<Told, 'say'>> = {
      default: { more: 'What stands behind the `=` in a `def` is made once, when I read that line. Made inside the function, it is new for every call.', fix: 'def wave(bag=None):\n    if bag is None:\n        bag = []' },
      class: { more: 'What each object needs for itself is made in `__init__`, with `self.` in front.', fix: 'def __init__(self):\n    self.coins = []' },
      rows: { more: 'A new outer list is not enough. Each row in it needs a copy as well.', fix: '[list(row) for row in grid]' },
    }
    return { say, ...(own[was ?? ''] ?? { more: '`b = a` makes no copy. `b = a.copy()` does.', fix: 'b = a.copy()' }) }
  }],
  floor: ['twin', k => ({ say: `The loop on ${k.l} walks along a list while a line inside it changes that list, so some things are skipped.`, more: 'Walk along a copy, and change the real one.', fix: 'for n in list(row):' })],
  unkept: ['dropped-result', k => {
    const x = k.slip.watch, tool = x.k === 'call' && x.fn.k === 'attr' && lettersOf(k.m.gave[0]) !== undefined
    // `total + n` on a line of its own: the new value has a home, and nobody took it there
    const home = x.k === 'bin' ? (x.l.k === 'name' ? x.l.id : x.r.k === 'name' ? x.r.id : '') : ''
    if (home && !k.java) return { say: [`${k.L} works out ${k.code}, and then it is gone. Nothing new goes into \`${home}\`.`, `${k.L} works something out, and then it is gone. Nothing new goes into \`${home}\`.`], more: [`Begin the line with \`${home} =\`. Then the new value goes in there.`], fix: home === 'coins' ? 'total = total + 5' : 'coins = coins + 5' }
    return { say: [`${k.L} works out ${k.code}, and nobody saves what comes back.`, `Nobody saves what comes back on ${k.l}.`], ...(tool ? { more: 'A text never changes. Its tools hand back a new one.', fix: k.java ? 'word = word.trim();' : 'word = word.strip()' } : { more: 'What a function gives back is gone, unless a name on the left of `=` keeps it.', fix: k.java ? 'total = twice(total);' : 'total = twice(total)' }) }
  }],

  // Rows, tools and kinds
  end: ['mirror-wing', k => {
    if (/\d/.test(k.slip.was!)) return { species: 'frozen-answer', say: `${k.L} always takes place \`${k.slip.was}\`. Where the last one stands changes with how long the row is.`, more: k.java ? 'The last one stands one place before the length.' : '`[-1]` is the last one, however long the row is.' }
    const last = k.slip.was === 'last', w = k.slip.watch, puts = w.k === 'call' && w.fn.k === 'attr' && /append|insert|add/.test(w.fn.name)
    return { say: puts ? `${k.L} puts the new one at the ${last ? 'end' : 'front'}.` : [k.gave && `${k.L} takes the ${last ? 'last' : 'first'} one, ${k.gave}.`, `${k.L} takes the ${last ? 'last' : 'first'} one.`],
      more: puts ? 'A row has two ends. Say which one new things come in at, and which one they leave from.' : ['`[0]` is the first and `[-1]` is the last. `.pop()` takes the last, `.pop(0)` the first.', '`[0]` is the first, and `[-1]` is the last.', 'The first one stands in place `0`.'] }
  }],
  peek: ['wrong-handle', k => ({ say: [k.gave && `${k.L} looks at ${k.gave} and leaves it where it is.`, `${k.L} looks at one thing and leaves it where it is.`], more: 'Square brackets only look. `.pop()` takes the thing out.' })],
  upside: ['mirror-wing', k => {
    const { was, watch } = k.slip, kw = watch.k === 'call' && watch.kw.some(([n]) => n === 'reverse')
    if (was && /max|min/.test(was)) return { say: [k.gave && `${k.L} takes the ${/max/.test(was) ? 'biggest' : 'smallest'}, ${k.gave}.`, `${k.L} takes the ${/max/.test(was) ? 'biggest' : 'smallest'}.`], more: '`max` takes the biggest and `min` the smallest.' }
    if (was === 'sorted' || was === '.sort') return { say: `${k.L} sorts from ${kw ? 'big to small' : 'small to big'}. This night needs the other way.`, more: 'Sorting goes from small to big, unless `reverse=True` turns it round.' }
    return { say: `${k.L} goes ${was === 'back' ? 'from back to front' : 'from front to back'}. This night needs the other way.`, more: 'Say the first thing I should take, then look at which one I take first.' }
  }],
  tool: ['wrong-handle', k => {
    const { was, now } = k.slip as { was: string; now: string }, say = (t: string) => `\`${t}()\``
    return { ...(/^\.?(int|float|round|floor|ceil)$/.test(was) && { species: 'cut-coin' }), say: [k.gave && k.gave !== '`None`' && `${k.L} uses ${say(was)}, which gave ${k.gave}.`, DOES[was] && `${k.L} uses ${say(was)}. That ${DOES[was]}.`, `${k.L} uses ${say(was)}, and that does something else than this night needs.`], more: DOES[was] && DOES[now] ? `${say(was)} ${DOES[was]}. ${say(now)} ${DOES[now]}.` : `Two tools have names that sound alike. ${say(was)} is the other one.` }
  }],
  needless: ['wrong-handle', k => ({ species: NEEDLESS[k.slip.was!] ?? 'wrong-handle', say: [k.gave && `\`${k.slip.was}()\` on ${k.l} turned it into ${k.gave}. What it was before fits this night.`, `\`${k.slip.was}()\` on ${k.l} changes a value that was fine before.`], more: 'Read the line from the inside out, and write down the value after each tool.' })],
  default: ['wrong-key', k => ({ say: [k.parts[1] && `${k.L} asks for ${k.parts[1]}, and there is nothing under that key tonight.`, `${k.L} asks for a key that is not there tonight.`], more: '`.get(key, 0)` gives `0` when the key is not there.' })],
  paper: ['paper-number', k => {
    const { was, now, watch } = k.slip
    if (watch.k === 'cmp') {
      if (was === 'text') return { say: [`${k.L} compares ${k.parts[0]} with ${k.parts[1]}. Both are texts, so I went letter by letter.`, `${k.L} compares two texts, letter by letter.`], more: 'As texts, `"10"` comes before `"9"`, because `1` comes before `9`.' }
      const pair = k.m.seen.find(([a, b]) => kindWord(a) !== kindWord(b)) ?? k.m.seen[0] ?? [], [a, b] = pair
      return { say: [`${k.L} compares ${k.value(a)}, ${kindWord(a)}, with ${k.value(b)}, ${kindWord(b)}.`, `${k.L} compares two different kinds of value.`], more: 'A text is never the same as a number, even when they look alike.' }
    }
    const row = rowsOf(k.c.code)[k.slip.at.line - 1] ?? '', number = (v: Value | undefined) => typeof v === 'number' || v instanceof Real, id = was === '[ ]' ? nameIn(watch) : was, v = (was && was !== '[ ]' ? k.given(was) : undefined) ?? k.m.gave[0], value = k.value(v)
    const from = watch.k === 'set' || watch.k === 'call' ? /\b(input|split|readline)\s*\(/.exec(source(k.c.code, watch))?.[1] : undefined, whose = { input: 'What somebody types', split: 'What `.split()` gives', readline: 'What stands in a file' }[from ?? '']
    if (whose && now !== 'str' && !number(v)) return { say: [id && value && `${k.L} saves ${value} as \`${id}\`. ${whose} is always a text, even when it is made of digits.`, `${whose} on ${k.l} is always a text, even when it is made of digits.`], more: '`+` glues texts together and adds numbers up. `int()` makes a number.' }
    return { ...(number(v) && now !== 'str' && { species: 'cut-coin' }), say: [id && value && `\`${id}\` is ${value} tonight. That is ${kindWord(v)}, and ${k.l} uses it as it is.`, value && `${k.L} gives ${value}. That is ${kindWord(v)}, and another kind was needed.`, `${k.L} uses the wrong kind of value.`],
      more: number(v) && now !== 'str' ? 'A whole number and a decimal are two kinds. `int()` makes a whole number, `float()` a decimal.' : now === 'str' ? '`+` adds numbers up and glues texts together. `str()` makes a text.' : `${/\*/.test(row) && !/\+/.test(row) ? '`*` repeats a text and multiplies numbers.' : /\+/.test(row) ? '`+` glues texts together and adds numbers up.' : 'Digits in quotes are text.'} \`int()\` makes a number.` }
  }],
  box: ['wrong-jar', k => {
    const v = k.m.gave[0], round = v instanceof Seq && v.kind === 'tuple'
    if (kindWord(v) === 'something else') return { say: [k.gave && `${k.L} gives ${k.gave}. That is a row nobody has walked through yet, and a list was needed.`, `${k.L} gives a row that nobody has walked through yet. A list was needed.`], more: '`list()` walks through it once and makes a list of what it finds.', fix: 'list(range(3))   # [0, 1, 2]' }
    return { say: [k.gave && `${k.L} makes ${kindWord(v)}, ${k.gave}. ${round ? 'A list was needed.' : 'Another kind was needed.'}`, `${k.L} makes the wrong kind of row.`], more: 'Square brackets make a list. Parentheses make a tuple.' }
  }],
  whole: ['wrong-hook', k => ({ say: [k.gave && `${k.L} gives all of it, ${k.gave}. How many there are was needed.`, `${k.L} gives all of it. How many there are was needed.`], more: ['`len()` counts the things in a list or the letters in a text.', '`len` counts them. The row goes in between its `(` and `)`.'], fix: 'print(len(cups))' })],
  unsorted: ['shuffler', k => {
    const id = k.slip.was, v = id ? k.value(k.given(id)) : k.gave
    return { say: [id && v && `\`${id}\` is ${v} tonight, and nothing puts it in order.`, v && `${k.L} uses ${v} in the order it came.`, `${k.L} uses the things in the order they came.`], more: '`sorted()` gives a new list, from small to big.' }
  }],
  format: ['wide-gap', k => {
    const { was, now } = k.slip
    return { ...(/f$/.test(now!) && { species: 'cut-coin' }), say: [k.gave && `${k.L} writes ${k.gave} ${was ? `the way \`:${was}\` says` : 'as it is'}. The night needs it written another way.`, `${k.L} writes a value another way than this night needs.`], more: '`:02d` fills up with zeros to two places. `:.2f` writes two places after the point.', fix: 'f"{7:02d}"     # 07\nf"{2.5:.2f}"   # 2.50' }
  }],

  kind: ['unsaid-warning', k => ({
    say: `${k.L} ${k.java ? 'throws' : 'raises'} a \`${k.slip.was}\`. Whoever called tonight is ready for another kind of error.`, more: 'The kind says what went wrong. Look at what each kind is for, and at which one was asked for.',
  })],

  object: ['lookalike', k => {
    const [a, b] = k.m.seen[0] ?? [], x = k.value(a), y = k.value(b), what = k.java ? 'one single object' : 'one and the same thing', twice = x && x === y && (!k.java || lettersOf(a) !== undefined)
    return {
      say: [twice && `${k.L} asks with \`${k.slip.was}\` if both are ${what}. They are two, and both ${k.java ? 'say' : 'are'} ${x}.`, `${k.L} asks with \`${k.slip.was}\` if both are ${what}, not if they ${k.java ? 'say the same' : 'are equal'}.`],
      ...(k.java ? { more: '`==` compares the objects. `.equals()` compares what is in them.', fix: 'word.equals("yes")' } : { more: '`==` asks if two values are equal. `is` belongs in front of `None`.', fix: '[1] == [1]   # True\n[1] is [1]   # False' }),
    }
  }],

  // Giving back
  shouted: ['shouter', k => (k.slip.was === 'road' ? { say: [`${k.L} prints ${k.code}. A print is not handed back, so whoever called got \`None\`.`, `${k.L} prints its answer. A print is not handed back, so whoever called got \`None\`.`], more: '`return` hands a value to whoever called. `print` only shows it on the sign.', fix: 'return n * 2' } : k.slip.was === 'twice' ? { say: [`${k.L} prints what ${k.code} gives back, and that is \`None\`. The function has a \`print\` of its own.`, `${k.L} prints what a call gives back, and that is \`None\`. The function has a \`print\` of its own.`], more: 'A function that prints needs no `print` around it. Call it on a line of its own.', fix: 'wave()' } : { say: [k.c.bad.printed && `${k.L} prints ${tick(short(k.c.bad.printed.trim()))}. A print is not handed back, so the call got \`None\`.`, `${k.L} prints. A print is not handed back, so the call got \`None\`.`], more: 'Here the sign shows what comes back. `print` hands nothing back, and `return` does.', fix: 'def twice(n):\n    return n * 2' })],
  nothing: ['dead-end', k => ({ say: `The function ends with ${k.l}, and no \`return\` came before that. The call got \`None\`.`, more: rowsOf(k.c.code).some(r => /^\s*return\b/.test(r)) ? 'Walk every road through the function, and see that each one ends in a `return`.' : '`return` hands the answer to whoever called.', ...(!rowsOf(k.c.code).some(r => /^\s*return\b/.test(r)) && { fix: 'def twice(n):\n    return n * 2' }) })],
}

const JOINTS: Record<string, string> = { and: '&&', or: '||', not: '!' }
const isJava = (name: SlipName): name is JavaSlip => name in ONLY_JAVA

/** The same name once more on that line would light every night. That is proved, and it tells nobody where it went wrong. */
export function onceMore(c: Case, { slip, was, now, at, watch, file }: Slip): boolean {
  return slip === 'piece' && was !== 'part' && !file && new RegExp(`(?<![\\w.])${now}(?!\\w)`).test(rowsOf(c.code)[at.line - 1] ?? '') && !(was === 'used +' && watch.k === 'name' && watch.id !== now)
}

export function slipFinding(c: Case, r: Rehearsal, slip: Slip): Finding {
  const code = slip.file ? c.files[slip.file] ?? '' : c.code, m = slip.as.machine, where = slip.file ? ` of \`${slip.file}\`` : ''
  // The run is over. A little more room, so that values can still be written out.
  m.steps = 20_000
  const value = (v: Value | undefined): string | undefined => {
    if (v === undefined || v instanceof Native || v instanceof Fn || v instanceof Bound) return undefined
    try { return tick(short(m.repr(v).replace(/<class '([\w.]+)'>/g, '$1'))) } catch { return undefined }
  }
  const text = (at: At) => tick(short(source(code, at), 30)), { watch, at } = slip, java = c.lang === 'java', [species, tell] = isJava(slip.slip) ? ONLY_JAVA[slip.slip] : TELL[slip.slip]
  // The tree calls them `and`, `or` and `not` in both languages.
  const sign = (word: string | undefined) => (java && word ? JOINTS[word] ?? word : word)
  const k: Look = {
    c, slip: { ...slip, was: sign(slip.was), now: sign(slip.now) }, m, java, L: `Line ${at.line}${where}`, l: `line ${at.line}${where}`, code: text(at), text, value,
    get shown() { const row = follow(c).rows.findIndex(r => r.line === at.line); return row < 0 ? undefined : rowsOf(seenText(c.bad.gotText))[row] },
    gave: value(m.gave[0]), last: value(m.gave.at(-1)), parts: (m.seen[0] ?? []).map(value), times: m.ran.get(watch as Stmt) ?? 0, given: name => r.room.given(c.bad.index, name), tree: r.room.trees.get(slip.file) ?? [],
  }
  const told = { ...tell(k), ...(java && IN_JAVA[slip.slip]?.(k)) }
  return { species: told.species ?? species, say: told.say, line: at.line, ...(at.endLine === at.line && { span: [at.col, at.end] }), ...(told.more && { more: told.more }), ...(told.fix && { fix: told.fix }), ...(slip.file && { file: slip.file }) }
}
