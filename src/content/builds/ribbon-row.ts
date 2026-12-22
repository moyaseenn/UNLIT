import type { Json } from '../../engine/types'
import type { Broken, BuildPlan, Night, Run, Test } from '../build'

type Song = [name: string, seconds: number]
/** A song hangs there as a pair, the way The Shoe Shop keeps its boxes. */
const hung = (songs: Song[]): Json => songs.map(([name, seconds]) => ({ '()': [name, seconds] }))
const night = (songs: Song[], typed?: string[]): Night => ({ values: { songs: hung(songs) }, ...(typed && { typed }) })
const clock = (n: number): string => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
const small = (s: string): string => s.trim().toLowerCase()

const TONIGHT: Song[] = [['Wet Shoes', 200], ['Soup', 72], ['Last Tram', 140], ['Blue Door', 185]]
const ONE: Song[] = [['Salt', 65]]
const THREE: Song[] = [['Salt', 65], ['Last Tram', 140], ['Gull', 119]]
const ELEVEN: Song[] = [['Rain', 60], ['Salt', 65], ['Gull', 119], ['Soup', 72], ['Blue Door', 185], ['Stairs', 204], ['Wet Shoes', 200], ['Moth', 47], ['Last Tram', 140], ['Harbour', 241], ['Umbrella', 9]]

/** What hangs on the board at every `show` when somebody types all this, for a machine that can do everything up to piece `at`. */
function evening(songs: Song[], typed: string[] = ['show', 'stop'], at = 6): { songs: Song[]; after: string[] }[] {
  const boards: { songs: Song[]; after: string[] }[] = [], before: Song[][] = [], say = [...typed]
  let now = [...songs], after: string[] = []
  const where = (): number => {
    const name = small(say.shift() ?? ''), places = now.flatMap(([n], i) => (small(n) === name ? [i] : []))
    after.push(name)
    if (at < 6 || places.length < 2) return places[0] ?? -1
    const at1 = say.shift() ?? ''
    after.push(at1)
    return Number(at1) - 1
  }
  const change = (next: Song[]): void => { before.push(now); now = next }
  for (;;) {
    const word = small(say.shift() ?? 'stop')
    if (word === 'stop') return boards
    if (word === 'show') { boards.push({ songs: now, after }); after = []; continue }
    after.push(word)
    if (word === 'add') {
      const name = (say.shift() ?? '').trim()
      let seconds = Number(say.shift())
      while (seconds <= 0) seconds = Number(say.shift())
      after.push(name)
      change([...now, [name, seconds]])
    } else if (word === 'drop' || word === 'first') {
      const i = where()
      if (i >= 0) change(word === 'drop' ? now.filter((_, k) => k !== i) : [now[i]!, ...now.filter((_, k) => k !== i)])
    } else if (word === 'undo') now = before.pop() ?? now
    else if (word === 'sort') change([...now].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
    else if (word === 'find') say.shift()
  }
}

interface Row { place: number; time: string; rest: string; line: string }
const row = (line: string): Row | null => {
  const m = /^\D*?(\d+)\b[^\d:]*?(\d+:\d\d)(?!\d)(.*)$/.exec(line)
  return m && { place: Number(m[1]), time: m[2]!, rest: m[3]!, line }
}
/** The rows it put up, one board after the other. A place that is not bigger than the one above starts a new one. */
function boards(lines: string[]): Row[][] {
  const all: Row[][] = []
  let last: Row | null = null
  for (const line of lines) {
    const r = row(line)
    if (r) { if (last && r.place > last.place) all.at(-1)!.push(r); else all.push([r]) }
    last = r
  }
  return all
}

/** An evening: the songs that hang there, and what he types. Before it listens nobody types, it just puts the list up. */
type Eve = [songs: Song[], typed?: string[]]
/** What he typed since the last board, short enough for one sentence. */
const typedIn = (after: string[]): string => (after.length ? `He typed ${after.slice(-3).join(', ')}. ` : '')

/** The first evening where one of the boards doesn't hold what it should. */
async function hang(run: Run, list: Eve[], at: number): Promise<Broken | null> {
  for (const [songs, typed = ['show', 'stop']] of list) {
    const n = at ? night(songs, typed) : night(songs), { lines } = await run(n), got = boards(lines), want = evening(songs, typed, at)
    const bad = (says: string, why?: string): Broken => ({ night: n, says, ...(why && { why }) })
    for (const [k, { songs: w, after }] of want.entries()) {
      const rows = got[k] ?? []
      if (!rows.length && w.length) return bad(k ? `${typedIn(after)}The list should come again. It came ${got.length === 1 ? 'once' : `${got.length} times`}.` : at ? `He typed ${typed.slice(0, typed.findIndex(t => small(t) === 'show') + 1).slice(-3).join(', ')}. The list should come now, and it does not.` : 'There is no row with a place, a length like `3:05` and a name.')
      for (const [i, [name, seconds]] of w.entries()) {
        const r = rows[i]
        if (!r) return bad(`${typedIn(after)}${w.length} songs should stand there. I see ${rows.length}, and ${name} is not one of them.`)
        if (r.place !== i + 1) return bad(`${name} stands at place ${i + 1}. Its row says ${r.place}.`)
        if (!r.rest.includes(name)) return bad(`${typedIn(after)}Place ${i + 1} should be ${name}. It says \`${r.rest.trim().slice(0, 14) || 'nothing'}\`.`)
        if (r.time !== clock(seconds)) return bad(`${name} takes ${seconds} seconds, that is ${clock(seconds)}. The row says ${r.time}.`)
      }
      if (rows.length > w.length) return bad(`${typedIn(after)}${w.length} ${w.length === 1 ? 'song' : 'songs'} should stand there. It is ${rows.length} rows.`)
    }
    if (got.length > want.length) return bad(`The list should come ${want.length === 1 ? 'once' : `${want.length} times`}. It came ${got.length === 2 ? 'twice' : `${got.length} times`}.`)
  }
  return null
}
const holds = (...list: Eve[]): Test => (run, _code, at) => hang(run, list, at)
const NOT = /not here/i
const others = (lines: string[]): string[] => lines.filter(l => !row(l))

// ---- the program, twice, one piece at a time ----

const clock1 = `def clock(seconds):
    return f"{seconds // 60}:{seconds % 60:02d}"
`
const show1 = `def show(songs):
    place = 1
    total = 0
    for name, seconds in songs:
        print(f"{place:2d}  {clock(seconds)}  {name}")
        place = place + 1
        total = total + seconds
    print("All of it:", clock(total))
`
const one1 = `${clock1}
${show1}
show(songs)`

const length2 = `def length(seconds):
    minutes = seconds // 60
    rest = seconds % 60
    return f"{minutes}:{rest:02d}"
`
const board2 = `def board(songs):
    total = 0
    for i in range(len(songs)):
        name, seconds = songs[i]
        total += seconds
        print(f"{i + 1:3d} {length(seconds)} {name}")
    return total
`
const one2 = `${length2}
${board2}
print(f"Together {length(board(songs))}")`

const listen = (more = '', first = '', last = 'print("I do not know that word.")'): string => `def listen(songs):
${first}    while True:
        word = input().strip().lower()
        if word == "show":
            show(songs)
        elif word == "stop":
            break
${more}        else:
            ${last}

listen(songs)`
const two1 = `${clock1}
${show1}
${listen()}`

const say2 = `def show(songs):
    total = board(songs)
    print(f"Together {length(total)}")
`
const two2 = `${length2}
${board2}
${say2}
word = ""
while word != "stop":
    word = input().lower().strip()
    if word == "show":
        show(songs)
    elif word != "stop":
        print("Say show or stop, please.")`

const add1 = `def add(songs):
    name = input().strip()
    seconds = int(input())
    while seconds <= 0:
        seconds = int(input())
    songs.append((name, seconds))
`
const three1 = `${clock1}
${show1}
${add1}
${listen(`        elif word == "add":
            add(songs)
`)}`
const song2 = `def new_song():
    name = input().strip()
    while True:
        seconds = int(input())
        if seconds > 0:
            return name, seconds
`
const loop2 = (more: string, before = ''): string => `${before}word = ""
while word != "stop":
    word = input().lower().strip()
    if word == "show":
        show(songs)
${more}    elif word != "stop":
        print("I beg your pardon?")`
const three2 = `${length2}
${board2}
${say2}
${song2}
${loop2(`    elif word == "add":
        songs.append(new_song())
`)}`

const where1 = `def where(songs, wanted):
    place = 0
    for name, seconds in songs:
        if name.lower() == wanted.strip().lower():
            return place
        place = place + 1
    return -1
`
const drop1 = `def drop(songs):
    place = where(songs, input())
    if place == -1:
        print("NOT HERE")
    else:
        songs.pop(place)
`
const first1 = `def first(songs):
    place = where(songs, input())
    if place == -1:
        print("NOT HERE")
    else:
        song = songs.pop(place)
        songs.insert(0, song)
`
const four1 = `${clock1}
${show1}
${add1}
${where1}
${drop1}
${first1}
${listen(`        elif word == "add":
            add(songs)
        elif word == "drop":
            drop(songs)
        elif word == "first":
            first(songs)
`)}`
const same2 = `def place_of(songs, wanted):
    for i in range(len(songs)):
        name, seconds = songs[i]
        if name.lower() == wanted.lower().strip():
            return i
    return -1
`
const take2 = `def take(songs, i, front):
    song = songs[i]
    rest = songs[:i] + songs[i + 1:]
    if front:
        rest.insert(0, song)
    return rest
`
const four2 = `${length2}
${board2}
${say2}
${song2}
${same2}
${take2}
${loop2(`    elif word == "add":
        songs.append(new_song())
    elif word == "drop" or word == "first":
        i = place_of(songs, input())
        if i >= 0:
            songs = take(songs, i, word == "first")
        else:
            print("NOT HERE")
`)}`

// from here on a function says whether anything changed, or the copy is made only when something will
const dropped = drop1.replace('def drop(songs):', 'def drop(songs, before):').replace('        songs.pop', '        before.append(songs.copy())\n        songs.pop')
const fronted = first1.replace('def first(songs):', 'def first(songs, before):').replace('        song = ', '        before.append(songs.copy())\n        song = ')
const undone = `        elif word == "undo":
            if before == []:
                print("There is nothing left to undo.")
            else:
                songs = before.pop()
`
const words5 = `        elif word == "add":
            before.append(songs.copy())
            add(songs)
        elif word == "drop":
            drop(songs, before)
        elif word == "first":
            first(songs, before)
${undone}`
const five1 = `${clock1}
${show1}
${add1}
${where1}
${dropped}
${fronted}
${listen(words5, '    before = []\n')}`
const more5 = `    elif word == "add":
        before.append(songs)
        songs = songs + [new_song()]
    elif word == "drop" or word == "first":
        i = place_of(songs, input())
        if i >= 0:
            before.append(songs)
            songs = take(songs, i, word == "first")
        else:
            print("NOT HERE")
    elif word == "undo":
        if len(before) > 0:
            songs = before.pop()
        else:
            print("That was all of it.")
`
const five2 = `${length2}
${board2}
${say2}
${song2}
${same2}
${take2}
${loop2(more5, 'before = []\n')}`

const line6 = `def line(place, name, seconds):
    return f"{place:2d}  {clock(seconds)}  {name}"
`
const show6 = `def show(songs):
    place = 1
    total = 0
    last = ""
    for name, seconds in songs:
        star = ""
        if name == last:
            star = " *"
        print(line(place, name, seconds) + star)
        place = place + 1
        total = total + seconds
        last = name
    print("All of it:", clock(total))
`
const find6 = `def find(songs, piece):
    found = 0
    place = 1
    for name, seconds in songs:
        if piece.strip().lower() in name.lower():
            print(line(place, name, seconds))
            found = found + 1
        place = place + 1
    if found == 0:
        print("NOT HERE")
`
const words6 = words5.replace('        elif word == "undo":', `        elif word == "sort":
            before.append(songs.copy())
            songs.sort()
        elif word == "find":
            find(songs, input())
        elif word == "undo":`)
const six1 = `${clock1}
${line6}
${show6}
${find6}
${add1}
${where1}
${dropped}
${fronted}
${listen(words6, '    before = []\n')}`
const board6 = `def row(songs, i):
    name, seconds = songs[i]
    text = f"{i + 1:3d} {length(seconds)} {name}"
    if i > 0:
        before, other = songs[i - 1]
        if before == name:
            text = text + "*"
    return text

def show(songs):
    total = 0
    for i in range(len(songs)):
        print(row(songs, i))
        name, seconds = songs[i]
        total += seconds
    print(f"Together {length(total)}")

def find(songs, piece):
    rows = []
    for i in range(len(songs)):
        name, seconds = songs[i]
        if piece.lower().strip() in name.lower():
            rows.append(row(songs, i))
    if rows == []:
        rows.append("NOT HERE")
    for text in rows:
        print(text)
`
const more6 = more5.replace('    elif word == "undo":', `    elif word == "sort":
        before.append(songs)
        songs = sorted(songs)
    elif word == "find":
        find(songs, input())
    elif word == "undo":`)
const six2 = `${length2}
${board6}
${song2}
${same2}
${take2}
${loop2(more6, 'before = []\n')}`

const which7 = `def where(songs, wanted):
    places = []
    place = 0
    for name, seconds in songs:
        if name.lower() == wanted.strip().lower():
            places.append(place)
        place = place + 1
    if places == []:
        return -1
    if len(places) == 1:
        return places[0]
    print("It is there", len(places), "times. Which place?")
    return int(input()) - 1
`
const seven1 = six1.replace(where1, which7)
const same7 = `def place_of(songs, wanted):
    count = 0
    for i in range(len(songs)):
        name, seconds = songs[i]
        if name.lower() == wanted.lower().strip():
            count += 1
            found = i
    if count == 0:
        return -1
    if count > 1:
        found = int(input()) - 1
    return found
`
const seven2 = six2.replace(same2, same7)

const TRAMS: Song[] = [['Last Tram', 140], ['Salt', 65], ['Last Tram', 140], ['Gull', 119]]
/** what he types on an evening at the desk, piece by piece */
const HIS: string[][] = [
  [],
  ['show', 'louder', 'SHOW', 'stop'],
  ['show', 'add', 'Stairs', '0', '204', 'show', 'stop'],
  ['show', 'first', 'last tram', 'show', 'drop', 'Soup', 'show', 'drop', 'Moon', 'stop'],
  ['show', 'drop', 'soup', 'show', 'undo', 'show', 'undo', 'stop'],
  ['show', 'sort', 'show', 'undo', 'add', 'Blue Door', '185', 'show', 'find', 'o', 'stop'],
  ['add', 'soup', '72', 'show', 'drop', 'soup', '5', 'show', 'stop'],
]

export const build: BuildPlan = {
  id: 'build-65-4',
  title: 'The Jukebox With an Undo',
  kind: 'a music box as high as a house, with steel discs in a rack, that keeps a list and takes things back',
  owner: { name: 'Rosalba', look: { build: 'round', head: 'curls', extra: 'shawl' }, habit: 'hums the song she wanted while another one is playing' },
  lines: 95,
  uses: {
    '65.text.clean': 1, '65.text.find': 0.6, '65.bool.guard': 0.6, '65.list.neighbour': 1, '65.list.where': 1, '65.list.sort': 0.6, '65.tuple.fixed': 0.6, '65.tuple.many': 1, '65.tuple.answer': 0.6,
    '65.mem.copy': 1, '65.mem.func': 1, '65.fmt.pad': 1, '65.fmt.columns': 1, '65.ask.menu': 1, '65.split.main': 1, '65.scope.pass': 1,
  },
  given: {
    songs: { is: 'each song, and its seconds', tonight: hung(TONIGHT), turns: [hung(ONE), hung(THREE), hung(TONIGHT), hung(TRAMS)] },
  },
  arrive: 'My brother picks the songs, I pick the order. We need a referee.',
  slices: [
    {
      ask: 'Put our songs on the board. In order, with how long they take.',
      guess: {
        night: { songs: hung(ONE) },
        asks: 'Salt takes 65 seconds. How do you write that length on the board, with a `:` in it?',
        want: ['1:05'],
        walk: '60 seconds are one minute, and 5 are left over. A single 5 gets a 0 in front, so 1:05.',
        came: r => row(r.lines[0] ?? '')?.time,
      },
      from: { step: '65-format/beacon', idea: 'Whole hours first, then what is left over, and `:02d` puts the 0 in front.', has: /:02d/, code: 'def sunrise(minutes):\n    return f"Sunrise {minutes // 60:02d}:{minutes % 60:02d}"' },
      wishes: [
        {
          name: 'A row each',
          says: 'A row for every song. Its place, how long it takes, and its name.',
          job: 'Each song in `songs` gets a row. First its place, from 1. Then its length in minutes and seconds, like `3:05`. Then its name.',
          test: holds([TONIGHT], [ONE], [THREE]),
        },
        {
          name: 'Straight',
          says: 'And straight, please. With ten songs it always goes crooked.',
          job: 'All the `:` stand exactly below each other, and so do the names. Also when the places go up to 10 and more.',
          test: async (run, _code, at) => {
            const bad = await hang(run, [[ELEVEN]], at)
            if (bad) return bad
            const n = at ? night(ELEVEN, ['show', 'stop']) : night(ELEVEN), rows = boards((await run(n)).lines)[0]!, colon = rows.map(r => r.line.indexOf(r.time) + r.time.indexOf(':'))
            const k = colon.findIndex(c => c !== colon[0])
            return k < 0 ? null : { night: n, says: `From row ${k + 1} on the \`:\` stands further ${colon[k]! > colon[0]! ? 'right' : 'left'} than in row 1.`, why: 'A number like 10 takes more room than 9. Give every place the same room, wide enough for two digits.' }
          },
        },
        {
          name: 'In all',
          says: 'And under it, how long we have to stand each other.',
          job: 'Below the last row comes one more line, with the length of all songs together, like `9:57`. With no song at all that is `0:00`.',
          test: async (run, _code, at) => {
            for (const songs of [TONIGHT, ONE, ELEVEN, []]) {
              const n = at ? night(songs, ['show', 'stop']) : night(songs), { lines } = await run(n), sum = songs.reduce((a, [, s]) => a + s, 0), last = lines.findLastIndex(l => row(l)), end = lines.slice(last + 1).find(l => /\d+:\d\d/.test(l))
              if (!end) return { night: n, says: `Below the rows there should be one more length, ${clock(sum)}. There is none.` }
              if (!new RegExp(`(?<!\\d)${clock(sum)}(?!\\d)`).test(end)) return { night: n, says: `Together they take ${sum} seconds, that is ${clock(sum)}. It says \`${end.trim().slice(0, 22)}\`.` }
            }
            return null
          },
        },
      ],
      help: [
        'Soup takes 72 seconds. How many whole minutes are in there, and how many seconds are left?',
        'You need that length for every song, and once more for all of them together. So let a function of your own work it out.',
        'Write a function that takes seconds and hands back `1:12`. Print it for 72 first, and for 65 next.',
      ],
      answers: [one1, one2],
      wrong: [
        { code: one1.replace('{seconds % 60:02d}', '{seconds % 60}'), wish: 1, slip: 'writes 1:5 for 65 seconds, because a single digit has no 0 in front' },
        { code: one1.replace('place = 1', 'place = 0'), wish: 1, slip: 'starts counting at 0, but nobody has a place 0' },
        { code: one1.replace('{place:2d}', '{place}'), wish: 2, slip: 'leaves no room for a second digit, so row 10 slips to the right' },
        { code: one1.replace('        total = total + seconds\n    print', '        total = seconds\n    print'), wish: 3, slip: 'keeps only the last length, not all of them together' },
        { code: one1.replace('    print("All of it:", clock(total))', '    print("All of it:", total)'), wish: 3, slip: 'shows the seconds of all songs, not minutes and seconds' },
        { code: one1.replace('    print("All of it:", clock(total))', '        print("All of it:", clock(total))'), wish: 1, turn: 11, slip: 'says how long all of it takes after every single song' },
      ],
      done: 'Straight as a church. Now he can see that mine are shorter.',
      show: [{ songs: hung(THREE) }],
    },
    {
      ask: 'Vito wants to talk to it. He types, it listens. Until he says stop.',
      guess: {
        night: { songs: hung(THREE) },
        typed: ['SHOW', 'louder', 'stop', 'show'],
        asks: 'He types SHOW, then louder, then stop, and then show again. How often does the list come?',
        want: ['1', 'one', 'once', 'one time'],
        walk: 'SHOW counts as show. It does not know louder. After stop nobody listens any more. So it comes once.',
        came: r => boards(r.lines).length,
      },
      from: { step: '65-text/floor2', idea: 'Spaces off, all letters small, and two ways to write a word are one.', has: /\.strip\(\)\s*\.lower\(\)|\.lower\(\)\s*\.strip\(\)/, code: 'for label in labels:\n    if label.strip().lower() == name.strip().lower():\n        total += 1' },
      wishes: [
        {
          name: 'show, stop',
          says: 'show puts the list up. stop ends it. In between it listens, all evening.',
          job: 'The list does not come by itself any more. The program reads a word, again and again. `show` puts the list up, each time. After `stop` nothing more gets read.',
          test: holds([THREE, ['show', 'stop']], [THREE, ['show', 'show', 'stop', 'show']], [ONE, ['stop', 'show']]),
        },
        {
          name: 'Shouting',
          says: 'He shouts. SHOW, Show, with spaces around it. It is all the same word.',
          job: 'Capital or small letters make no difference, and neither do spaces before or after. ` SHOW ` counts as `show`, and `Stop` as `stop`.',
          test: holds([THREE, ['SHOW', 'stop']], [THREE, [' Show ', 'show', ' STOP', 'show']]),
        },
        {
          name: 'Nonsense',
          says: 'He talks nonsense too. Answer him nicely, and listen on.',
          job: 'Any other word gets one line as an answer, in your own words. Then the program reads the next word, as if nothing had happened.',
          test: async (run, _code, at) => {
            for (const word of ['dance', 'louder', 'shows']) {
              const n = night(THREE, [word, 'show', 'stop']), { lines } = await run(n), first = lines.findIndex(l => row(l))
              if (!first) return { night: n, says: `He typed \`${word}\`, and nobody answered him.` }
              const bad = await hang(run, [[THREE, [word, 'show', 'stop']]], at)
              if (bad) return bad
            }
            return null
          },
        },
      ],
      help: [
        'He types show, show, stop. What happens again each time? And what has to happen for it to be over?',
        'It goes round as long as it likes. In there it reads one word, cleans it, and asks which one it is. Three roads, one for each.',
        'Let it read one word and print it back, again and again. When `stop` ends that, put the list in.',
      ],
      answers: [two1, two2],
      wrong: [
        { code: two1.replace('\nlisten(songs)', '\nshow(songs)\nlisten(songs)'), wish: 4, slip: 'still puts the list up at the start, before anybody has said a word' },
        { code: two1.replace('input().strip().lower()', 'input().strip()'), wish: 5, slip: 'hears only small letters, so SHOW is nonsense' },
        { code: two1.replace('input().strip().lower()', 'input().lower()'), wish: 5, slip: 'forgets the spaces around the word' },
        { code: two1.replace('        else:\n            print("I do not know that word.")\n', ''), wish: 6, slip: 'says nothing at all when it does not know a word' },
        { code: two1.replace('            print("I do not know that word.")', '            print("I do not know that word.")\n            break'), wish: 6, slip: 'gives up after the first nonsense and hears nothing more' },
      ],
      done: 'He said please to it. He has never said please to me.',
      show: [{ songs: hung(ONE) }],
    },
    {
      ask: 'Now he wants to put songs in. His songs. All of them.',
      guess: {
        night: { songs: hung(ONE) },
        typed: ['add', 'Gull', '0', '119', 'show', 'stop'],
        asks: 'Only Salt is there, 1:05. He adds Gull, says 0 seconds, then 119. How long is all of it?',
        want: ['3:04'],
        walk: 'A song of 0 seconds is no song, so it asks again. 65 and 119 are 184 seconds. That is 3:04.',
        came: r => /\d+:\d\d/.exec(others(r.lines).at(-1) ?? '')?.[0],
      },
      from: { step: '65-tuples/floor1', idea: 'Two things in round brackets are one thing now, and stay together.', has: /\(\s*[^()]*,[^()]*\)/, code: 'row, column = place\nprint((row + up, column + across))' },
      wishes: [
        {
          name: 'add',
          says: 'When he types add, he says the name next. And then how many seconds.',
          job: 'After `add` it reads a name, then the seconds. The new song goes to the end of the list. Spaces around the name go, its capitals stay.',
          test: async (run, code, at) => {
            const bad = await holds([THREE, ['add', 'Stairs', '204', 'show', 'stop']], [ONE, ['show', 'ADD', 'Blue Door', '185', 'add', 'Rain', '60', 'show', 'stop']], [[], ['add', 'Moth', '47', 'show', 'stop']])(run, code, at)
            if (bad) return bad
            const n = night(ONE, ['add', '  Rain ', '60', 'show', 'stop']), [salt, rain] = boards((await run(n)).lines)[0] ?? [], from = (r: Row | undefined, name: string): number => (r ? r.line.indexOf(name) - r.line.indexOf(r.time) : 0)
            return from(salt, 'Salt') === from(rain, 'Rain') ? null : { night: n, says: 'He typed two spaces in front of Rain. Now that name does not stand below the other one.', why: 'What somebody types keeps every space. Cut them off before the name goes into the list.' }
          },
        },
        {
          name: 'No zero',
          says: 'He says 0 seconds, to be funny. Ask him again until it is a song.',
          job: 'When the seconds are 0 or less, it reads the seconds again, until they are more than 0. It does not read the name again.',
          test: holds([THREE, ['add', 'Rain', '0', '60', 'show', 'stop']], [ONE, ['add', 'Gull', '-5', '0', '-1', '119', 'show', 'stop']]),
        },
      ],
      help: [
        'He types add, Gull, 119. That is three times Enter. How often does your program have to listen?',
        'First the name, then the seconds. As long as the seconds make no sense, only they are read again. A song in the list is a pair.',
        'Read the name and the seconds, and print the two in round brackets. When that looks like one of `songs`, put it in the list.',
      ],
      answers: [three1, three2],
      wrong: [
        { code: three1.replace('    songs.append((name, seconds))', '    songs.insert(0, (name, seconds))'), wish: 7, slip: 'puts the new song at the front' },
        { code: three1.replace('    name = input().strip()\n', '    name = input()\n'), wish: 7, slip: 'keeps the spaces he typed around the name' },
        { code: three1.replace('    while seconds <= 0:', '    if seconds <= 0:'), wish: 8, slip: 'asks a second time, but believes whatever comes then' },
        { code: three1.replace('    while seconds <= 0:', '    while seconds < 0:'), wish: 8, slip: 'takes a song of 0 seconds, because 0 is not below 0' },
        { code: three1.replace('    songs.append((name, seconds))', '    songs = songs + [(name, seconds)]'), wish: 7, slip: 'makes a new list inside the function, and the old one never hears of it' },
      ],
      done: 'His first song, and it is the longest. Of course it is.',
      show: [{ songs: hung(THREE) }],
    },
    {
      ask: 'I want to throw his out. And put mine at the front.',
      guess: {
        night: { songs: hung(THREE) },
        typed: ['first', 'gull', 'drop', 'salt', 'show', 'stop'],
        asks: 'Salt, Last Tram, Gull. He types first, gull, then drop, salt. Which song has place 2?',
        want: ['last tram', 'the last tram', 'tram'],
        walk: 'Gull jumps to the front. Gull, Salt, Last Tram. Then Salt goes, and Last Tram moves up to place 2.',
        came: r => THREE.find(([n]) => boards(r.lines)[0]?.[1]?.rest.includes(n))?.[0],
      },
      from: { step: '65-listmethods/floor0', idea: 'Where is it? And when it is nowhere, a number that can never be a place.', has: /return\s+-1\b/, code: 'def find_seat(row, name):\n    if name in row:\n        return row.index(name)\n    return -1' },
      wishes: [
        {
          name: 'drop',
          says: 'drop, then a name. That one goes, and the others move up.',
          job: 'After `drop` it reads a name. That song leaves the list, the others keep their order. Capitals and spaces around the name do not matter.',
          test: holds([THREE, ['drop', 'Salt', 'show', 'stop']], [TONIGHT, ['drop', ' last tram', 'show', 'drop', 'WET SHOES', 'show', 'stop']], [ONE, ['drop', 'salt', 'show', 'stop']]),
        },
        {
          name: 'first',
          says: 'first, then a name. That one jumps to the front.',
          job: 'After `first` it reads a name. That song goes to place 1, and the others keep their order behind it. Its length goes with it.',
          test: holds([THREE, ['first', 'gull', 'show', 'stop']], [TONIGHT, ['first', 'last tram', 'first', 'SOUP', 'show', 'first', 'soup', 'show', 'stop']]),
        },
        {
          name: 'Not here',
          says: 'And when he wants one that is not there, say NOT HERE.',
          job: 'When no song has that name, `drop` and `first` answer `NOT HERE`, and the list stays as it is. When there is one, nobody says that.',
          test: async (run, _code, at) => {
            for (const typed of [['drop', 'Moon', 'show', 'stop'], ['first', 'tram', 'show', 'stop'], ['drop', 'Gull', 'show', 'stop'], ['first', 'gull', 'show', 'stop']]) {
              const n = night(THREE, typed), { lines } = await run(n), said = lines.some(l => NOT.test(l)), there = small(typed[1]!) === 'gull'
              if (!said && !there) return { night: n, says: `He typed ${typed[0]}, ${typed[1]}. There is no song called that, and nobody said NOT HERE.` }
              if (said && there) return { night: n, says: `He typed ${typed[0]}, ${typed[1]}. It is there, and still it says NOT HERE.` }
              const bad = await hang(run, [[THREE, typed]], at)
              if (bad) return bad
            }
            return null
          },
        },
      ],
      help: [
        'He types gull, and in the list it is Gull, 119. What do you have to do to both before you compare them?',
        'Both words begin the same way, by looking for the place of a name. Write that once, and let it say -1 when there is none.',
        'Write a function that takes the list and a name and hands back the place. Print it for gull, and for moon.',
      ],
      answers: [four1, four2],
      wrong: [
        { code: four1.replace('name.lower() == wanted.strip().lower()', 'name == wanted.strip()'), wish: 9, slip: 'finds a song only when every capital is right' },
        { code: four1.replace('            return place\n        place = place + 1\n    return -1', '            return place\n        place = place + 1\n        return -1'), wish: 9, turn: 26, slip: 'looks at the first song only, because the `return` for nothing stands inside the loop' },
        { code: four1.replace('songs.insert(0, song)', 'songs.append(song)'), wish: 10, slip: 'sends the song to the end instead of the front' },
        { code: four1.replace('        song = songs.pop(place)\n        songs.insert(0, song)', '        songs.insert(0, songs[place])'), wish: 10, slip: 'puts it in front and forgets to take it out behind, so it is there twice' },
        { code: four1.replace('    if place == -1:\n        print("NOT HERE")\n    else:\n        songs.pop(place)', '    songs.pop(place)'), wish: 11, slip: 'takes the last song when the name is not there, because -1 is a place too' },
      ],
      done: 'Mine is first now. Do not tell him how that works.',
      show: [{ songs: hung(THREE) }],
    },
    {
      ask: 'He dropped my song. A mistake, he says. Can it take that back?',
      guess: {
        night: { songs: hung(THREE) },
        typed: ['drop', 'salt', 'drop', 'moon', 'undo', 'show', 'stop'],
        asks: 'Three songs. He drops Salt, then Moon, which is not there. Then one undo. How many songs are there?',
        want: ['3', 'three'],
        walk: 'Salt goes, 2 are left. Moon was never there, so nothing changed. The undo brings Salt back, 3.',
        came: r => boards(r.lines)[0]?.length ?? 0,
      },
      from: { step: '65-listmethods/beacon', idea: 'A copy is a list of its own. What happens to one leaves the other alone.', has: /\.copy\(\)|\[\s*:\s*\]/, code: 'new = tonight.copy()\nif sad in new:\n    new.insert(new.index(sad), film)\nreturn new' },
      wishes: [
        {
          name: 'undo',
          says: 'undo. The last thing he did never happened.',
          job: '`undo` takes back the last `add`, `drop` or `first`. After it the list is as it was before, with every song in its old place.',
          test: async (run, code, at) => {
            const bad = await holds([THREE, ['drop', 'last tram', 'undo', 'show', 'stop']], [THREE, ['first', 'gull', 'undo', 'show', 'stop']], [THREE, ['add', 'Rain', '60', 'undo', 'show', 'stop']])(run, code, at)
            return bad && !bad.why && /\.append\(\s*(\w+)\s*\)/.test(code) && !/\.copy\(\)|\[\s*:\s*\]|list\(/.test(code) ? { ...bad, why: 'A list you put away is still the same list. When the one changes, so does the other. Put away a copy.' } : bad
          },
        },
        {
          name: 'All the way',
          says: 'And again, and again. Back to how it was before he touched it.',
          job: 'Every `undo` goes one change further back, as many as there were. With nothing left to take back it answers with a line, and the list stays.',
          test: async (run, code, at) => {
            const bad = await holds(
              [THREE, ['drop', 'salt', 'first', 'gull', 'undo', 'show', 'undo', 'show', 'stop']],
              [TONIGHT, ['add', 'Rain', '60', 'first', 'rain', 'drop', 'soup', 'undo', 'undo', 'undo', 'show', 'stop']],
              [THREE, ['drop', 'gull', 'undo', 'undo', 'show', 'stop']],
              [THREE, ['drop', 'gull', 'undo', 'drop', 'salt', 'undo', 'show', 'stop']],
            )(run, code, at)
            if (bad) return bad
            const n = night(THREE, ['undo', 'show', 'stop']), { lines } = await run(n)
            return lines.findIndex(l => row(l)) ? null : { night: n, says: 'He typed undo with nothing to take back, and nobody answered him.' }
          },
        },
        {
          name: 'Only changes',
          says: 'Looking is not doing. show and NOT HERE do not count.',
          job: '`undo` skips everything that changed nothing, so `show`, words it does not know, and a `drop` or `first` that said `NOT HERE`.',
          test: holds([THREE, ['drop', 'salt', 'drop', 'moon', 'undo', 'show', 'stop']], [THREE, ['drop', 'salt', 'show', 'dance', 'undo', 'show', 'stop']], [THREE, ['first', 'gull', 'first', 'moon', 'first', 'rain', 'undo', 'show', 'stop']]),
        },
      ],
      help: [
        'He drops Salt and types undo. What would you have to know from before, so you can put everything back?',
        'Before anything changes, put the whole list away. Every undo takes out the one you put away last. A list that keeps lists.',
        'Put a copy away before every `add`, and let `undo` fetch the last one. When that works, do the same for the others.',
      ],
      answers: [five1, five2],
      wrong: [
        { code: five1.replaceAll('songs.copy()', 'songs'), wish: 12, slip: 'puts the same list away again and again, and it changes along' },
        { code: five1.replace('        before.append(songs.copy())\n        songs.pop', '        songs.pop').replace('        elif word == "drop":\n', '        elif word == "drop":\n            before.append(songs.copy())\n'), wish: 14, slip: 'puts a copy away before it knows whether the song is there' },
        { code: five1.replace('songs = before.pop()', 'songs = before[-1]'), wish: 13, slip: 'looks at the last copy and leaves it there, so the next undo finds it again' },
        { code: five1.replace('songs = before.pop()', 'songs = before.pop(0)'), wish: 13, slip: 'takes the oldest copy, so one undo goes all the way back' },
        { code: five1.replace('            if before == []:\n                print("There is nothing left to undo.")\n            else:\n                songs = before.pop()', '            if before != []:\n                songs = before.pop()'), wish: 13, slip: 'says nothing when there is nothing to take back' },
        { code: five1.replace('            before.append(songs.copy())\n            add(songs)', '            add(songs)\n            before.append(songs.copy())'), wish: 12, slip: 'puts the copy away when the song is already in it' },
      ],
      done: 'It took it back. If only my whole week worked like that.',
      show: [{ songs: hung(THREE) }],
    },
    {
      ask: 'A few small things. He has twelve songs called something with rain.',
      guess: {
        night: { songs: hung([['Salt', 65], ['Gull', 119], ['Gull', 119], ['Gull', 119], ['Soup', 72]]) },
        typed: ['show', 'stop'],
        asks: 'Salt, Gull, Gull, Gull, Soup. A song right after itself gets a star. How many stars?',
        want: ['2', 'two'],
        walk: 'The first Gull comes after Salt, so no star. The second and the third come after Gull. Two stars.',
        came: r => r.lines.filter(l => l.includes('*')).length,
      },
      from: { step: '65-lists/floor2', idea: 'Start with the second one, and everybody has somebody before it.', has: /range\(\s*1\s*,/, code: 'for i in range(1, len(beads)):\n    if beads[i] == beads[i - 1]:\n        places.append(i)' },
      wishes: [
        {
          name: 'sort',
          says: 'sort. By name, like in a phone book. And undo brings my order back.',
          job: '`sort` puts the songs in order by their names, from A to Z. That is a change like any other, so `undo` takes it back.',
          test: holds([TONIGHT, ['sort', 'show', 'stop']], [THREE, ['sort', 'show', 'undo', 'show', 'stop']], [ELEVEN, ['drop', 'salt', 'sort', 'undo', 'undo', 'show', 'stop']]),
        },
        {
          name: 'find',
          says: 'find, then a piece of a name. Tram, say. Show me only those.',
          job: 'After `find` it reads a piece of a name. It shows only the rows with that piece in the name, with their real places. When there is none, `NOT HERE`.',
          test: async run => {
            for (const [songs, piece] of [[TONIGHT, 'tram'], [ELEVEN, 'S'], [ELEVEN, ' rain'], [THREE, 'moon'], [TONIGHT, 'o']] as [Song[], string][]) {
              const n = night(songs, ['find', piece, 'stop']), { lines } = await run(n), rows = boards(lines).flat(), want = songs.flatMap(([name], i) => (small(name).includes(small(piece)) ? [{ name, place: i + 1 }] : []))
              const missing = want.find(w => !rows.some(r => r.place === w.place && r.rest.includes(w.name))), extra = rows.find(r => !want.some(w => r.rest.includes(w.name)))
              if (missing) return { night: n, says: `He looks for \`${piece.trim()}\`. ${missing.name} at place ${missing.place} has that in it, and it is not shown.` }
              if (extra) return { night: n, says: `He looks for \`${piece.trim()}\`. There is no \`${piece.trim()}\` in \`${extra.rest.trim().slice(0, 12)}\`.` }
              if (rows.length > want.length) return { night: n, says: `He looks for \`${piece.trim()}\`. One of the rows is there more than once.` }
              if (!want.length !== lines.some(l => NOT.test(l))) return { night: n, says: want.length ? `He looks for \`${piece.trim()}\`. It is there, and still it says NOT HERE.` : `Nothing has \`${piece.trim()}\` in it, and nobody said NOT HERE.` }
            }
            return null
          },
        },
        {
          name: 'The star',
          says: 'The same song right after itself? Put a star behind it, so I see it coming.',
          job: 'When a song has the same name as the one just above it, its row ends with `*`. The first of them has none.',
          test: async (run, _code, at) => {
            for (const songs of [[['Salt', 65], ['Gull', 119], ['Gull', 119], ['Gull', 119], ['Soup', 72]], [['Soup', 72], ['Salt', 65], ['Soup', 72]], [['Rain', 60], ['Rain', 60]]] as Song[][]) {
              const bad = await hang(run, [[songs]], at)
              if (bad) return bad
              const n = night(songs, ['show', 'stop']), rows = boards((await run(n)).lines)[0] ?? []
              for (const [i, r] of rows.entries()) {
                const star = i > 0 && songs[i]![0] === songs[i - 1]![0]
                if (r.line.includes('*') !== star) return { night: n, says: star ? `Place ${i + 1} is ${songs[i]![0]}, and so is place ${i}. There should be a \`*\` behind it.` : `Place ${i + 1} is ${songs[i]![0]}, and just above it is ${i ? songs[i - 1]![0] : 'nothing'}. So no star.` }
              }
            }
            return null
          },
        },
      ],
      help: [
        'Salt, Gull, Gull. When you stand at the third one, what do you have to look at besides itself?',
        'Three small jobs. `sort` is a change, so what comes first? `find` shows rows you can already make. The star only needs the name from the row above.',
        'Begin with the one that is easiest for you. Take the line that makes a row into a function of its own, then `find` is short.',
      ],
      answers: [six1, six2],
      wrong: [
        { code: six1.replace('            before.append(songs.copy())\n            songs.sort()', '            songs.sort()'), wish: 15, slip: 'puts nothing away before it sorts, so there is no way back' },
        { code: six1.replace('piece.strip().lower() in name.lower()', 'piece.strip() in name'), wish: 16, slip: 'finds a piece only when the capitals are right' },
        { code: six1.replace('            found = found + 1\n        place = place + 1', '            found = found + 1\n            place = place + 1'), wish: 16, slip: 'counts the places only when it finds something' },
        { code: six1.replace('        last = name\n', '').replace('            star = " *"\n', '            star = " *"\n            last = name\n'), wish: 17, turn: 15, slip: 'remembers the song above only when it already was the same' },
        { code: six1.replace('        if name == last:', '        if name != last:'), wish: 17, slip: 'puts a star behind every song that is new' },
      ],
      done: 'A star. So that is why the week felt so long.',
      show: [{ songs: hung(TRAMS) }],
    },
  ],
  change: {
    ask: 'Now we both put Last Tram in. He says drop, and mine goes. Mine.',
    guess: {
      night: { songs: hung(TRAMS) },
      typed: ['drop', 'last tram', '3', 'show', 'stop'],
      asks: 'Last Tram, Salt, Last Tram, Gull. He types drop, last tram, and then 3. Which song has place 1?',
      want: ['last tram', 'the last tram', 'tram'],
      walk: 'It is there twice, so he says which one, the third. Only that one goes, and place 1 is still Last Tram.',
      came: r => TRAMS.find(([n]) => boards(r.lines)[0]?.[0]?.rest.includes(n))?.[0],
    },
    from: { step: '65-maps/floor2', idea: 'Collect every one that fits. Then you know how many there are.', has: /\.append\(/, code: 'out = []\nfor name in book:\n    if book[name] == number:\n        out.append(name)' },
    wishes: [
      {
        name: 'Which one',
        says: 'When a song is there twice, it has to ask him which one.',
        job: 'When a name is there more than once, `drop` and `first` read one more thing, the place, like `3`. That song it is. With one or none everything stays as before.',
        test: holds(
          [TRAMS, ['drop', 'last tram', '3', 'show', 'stop']],
          [TRAMS, ['drop', 'LAST TRAM', '1', 'show', 'drop', 'last tram', 'show', 'stop']],
          [TRAMS, ['first', 'last tram', '3', 'show', 'undo', 'show', 'stop']],
          [[['Rain', 60], ['Gull', 119], ['Rain', 75], ['Salt', 65], ['Rain', 90]], ['first', 'rain', '5', 'show', 'drop', 'rain', '4', 'show', 'stop']],
        ),
      },
    ],
    help: [
      'Where in your program do you look for a name? And what does it do as soon as it has found one?',
      'It stops at the first one it finds. Let it go through to the end and collect every place. How many you have decides what happens next.',
      'Change only the function that looks for the place. Let it hand back a list first, print that for last tram, and count it.',
    ],
    answers: [seven1, seven2],
    wrong: [
      { code: seven1.replace('return int(input()) - 1', 'return int(input())'), wish: 18, slip: 'takes his 3 as it is, but the list starts counting at 0' },
      { code: seven1.replace('    if len(places) == 1:\n        return places[0]\n', ''), wish: 9, slip: 'asks for a place even when there is only one' },
      { code: seven1.replace('    print("It is there", len(places), "times. Which place?")\n    return int(input()) - 1', '    return places[-1]'), wish: 18, slip: 'takes the last one without asking him' },
    ],
    done: 'His is out, mine is in. This machine and I will be friends.',
    show: [{ songs: hung(THREE) }],
  },
  talks: { is: 'what Vito types', next: (_lines, said, piece) => HIS[piece]?.[said.length] ?? null },
  toy: 'Both of you type into the same machine, and undo starts the arguments.',
  sister: {
    code: `def listen():
    bag = []
    before = []
    while True:
        word = input().strip().lower()
        if word == "stop":
            return bag
        elif word == "put":
            before.append(bag.copy())
            bag.append(input())
        elif word == "undo" and before != []:
            bag = before.pop()
        else:
            print("Say put, undo or stop.")

print(listen())`,
    says: 'A bag for the market. You can put things in it, and take back that you did.',
  },
  lit: 'It plays. We still do not agree, but in order now.',
}
