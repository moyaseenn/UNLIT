/**
 * One evening with Comma, from hello to done. The scene asks `now` what he is
 * waiting for, hands over what the player typed, and gets beats to act out.
 *
 * He has it when four things are true. No wrong idea fits the runs he was shown.
 * He was told what is so, and why, in words that say it. The player foretold
 * two runs. And he did two other jobs alone.
 */
import { Ends } from './ends'
import { Voice, type Line } from './lines'
import { Mind } from './mind'
import { sameOutcome, shown } from './outcome'
import { stepsOf, wrongLines } from './program'
import { Reader, type Part, type Reading } from './reader'
import type { Idea, Job, Run, Runner, Slip, Step } from './types'

/** What he is waiting for. */
export type Now =
  /** What will the program on his wings say, and which line makes it wrong? */
  | { wait: 'call'; run: Run; wings: string }
  /** A run, and what should come out. */
  | { wait: 'show' }
  /** A sentence or two of the player's own. */
  | { wait: 'rule' | 'why'; asks: string }
  /** The end of his sentence. */
  | { wait: 'end'; start: string }
  /** What happens on this line? */
  | { wait: 'step'; wings: string; run: Run; step: Step }
  | { wait: 'done' | 'later' }

/** One thing for the scene to show, in order. */
export type Beat = {
  says?: string
  /** He writes this on his wings. */
  wings?: string
  /** The wall lights up. `fell`: something else should have come out. */
  ran?: { run: Run; out: string; want: string; fell: boolean }
  /** These words of the player go up on his wall. */
  pins?: string
}

/** So many sentences may miss before he starts his own and has them finished. */
const MISSES = 3
/** So many runs have to be foretold. */
const CALLS = 2
/** So many messages without any meaning, and he is too tired to go on. */
const PATIENCE = 8

export class Lesson {
  now: Now = { wait: 'show' }
  /** What he was told, in the player's words. */
  readonly held = new Map<Part, string>()
  /** Runs foretold right. */
  readonly foretold = new Set<Run>()
  /** Sentences he did not follow, or that were not so. */
  missed = 0

  private beats: Beat[] = []
  private readonly mind: Mind
  private readonly reader: Reader
  private readonly voice = new Voice()
  private readonly ends: Ends
  private readonly slip: Slip
  private tired = 0
  private jobsDone = 0
  /** What to do with the next call, run or step. */
  private then: () => Promise<void> | void = () => {}
  private walk: Step[] = []

  /** `house`: every text the player may have read about this, so that he notices a copy. */
  constructor(readonly idea: Idea, private readonly runner: Runner, house: string[] = []) {
    this.mind = new Mind(idea.job, runner)
    this.reader = new Reader(idea, house)
    this.ends = new Ends([idea.job, ...idea.fresh], this.reader)
    this.slip = this.mind.beliefs[0]!.slip!
  }

  /** The examples on his string. */
  get string() {
    return this.mind.string
  }

  hello(): Promise<Beat[]> {
    return this.act(() => {
      this.says(this.idea.wants)
      this.says(this.idea.job.wish)
      this.wings(this.slip.code, 'mine')
      this.ask(this.slip.code, this.slip.shows, () => this.wantRun())
    })
  }

  /** What his program will say, and the line that makes it wrong. */
  call(value: string, line?: number): Promise<Beat[]> {
    return this.act(async () => {
      if (this.now.wait !== 'call') return
      const { run, wings } = this.now
      const job = this.jobs.find(j => j.right === wings || j.slips.some(s => s.code === wings))!
      const ran = await this.runner.run(wings, run)
      const good = line === undefined || wings === job.right || wrongLines(wings, job.right).includes(line)
      if (good && sameOutcome(value, ran)) this.foretold.add(run)
      await this.light(job, wings, run)
      await this.then()
    })
  }

  /** A run and what comes out of it. */
  show(run: Run, gives: string): Promise<Beat[]> {
    return this.act(async () => {
      if (this.now.wait !== 'show') return
      const truth = await this.mind.truth(run).catch(() => undefined)
      if (!truth || (truth.error && truth.error !== 'TimeLimit')) {
        this.say('cannotRun')
        this.says(`\`${this.idea.job.runs.find(r => !this.string.some(e => e.run === r)) ?? this.slip.shows}\``)
        return
      }
      if (this.mind.clear) return this.caught(run)
      const acts = this.mind.acts!
      const mine = await this.runner.run(acts.code, run)
      const take = () => this.take(run, gives)
      if (this.foretold.size < CALLS && !this.foretold.has(run) && !sameOutcome(gives, mine)) this.ask(acts.code, run, take)
      else await take()
    })
  }

  untie(place: number): Promise<Beat[]> {
    return this.act(() => {
      this.mind.untie(place)
      if (this.mind.acts) this.wings(this.mind.acts.code, 'change')
    })
  }

  /** A sentence, the end of one, or what happens on a line, whatever he is waiting for. */
  tell(text: string): Promise<Beat[]> {
    return this.act(async () => {
      if (this.now.wait === 'end') return this.finished(text)
      if (this.now.wait === 'step') return this.stepped(text)
      if (this.now.wait === 'show' && !this.mind.clear) return this.overheard(text)
      if (this.now.wait === 'rule' || this.now.wait === 'why') return this.heard(this.reader.read(text, this.now.wait), this.now.wait, text)
    })
  }

  // ---- his program ----

  private async take(run: Run, gives: string): Promise<void> {
    const before = this.mind.acts
    await this.mind.show(run, gives)
    if (!this.mind.acts) await this.settle()
    const acts = this.mind.acts!
    if (acts === before) this.say('fits')
    else this.wings(acts.code, 'change')
    if (this.mind.clear) {
      this.say('clear')
      this.next()
    } else this.wantRun()
  }

  /** Two examples that cannot both be so. He runs them, and keeps what really comes out. */
  private async settle(): Promise<void> {
    this.say('clash')
    for (const { run, gives } of [...this.string]) {
      const truth = await this.mind.truth(run)
      if (sameOutcome(gives, truth)) continue
      await this.light(this.idea.job, this.idea.job.right, run)
      await this.mind.show(run, shown(truth))
    }
  }

  private wantRun(): void {
    this.say('show')
    this.now = { wait: 'show' }
  }

  // ---- his ears ----

  /** Asks for whatever is still missing. */
  private next(): void {
    const part = (['rule', 'why'] as const).find(p => !this.held.has(p))
    if (part && this.missed < MISSES) this.question(part)
    else if (this.foretold.size < CALLS) this.askBefore()
    else if (part) this.startSentence()
    else this.alone()
  }

  private question(part: Part, asks = this.idea[part].asks): void {
    this.says(asks)
    this.now = { wait: part, asks }
  }

  /** Words that come while he is still busy with runs. He keeps them if they are right. */
  private overheard(text: string): void {
    const reading = this.reader.read(text, this.held.has('rule') ? 'why' : 'rule')
    if (reading.junk) return this.junk(reading.junk)
    this.hold(reading, text)
    this.wantRun()
  }

  private heard(reading: Reading, asked: Part, text: string): Promise<void> | void {
    if (reading.junk) {
      this.junk(reading.junk)
      if (this.now.wait !== 'later') this.now = { wait: asked, asks: this.idea[asked].asks }
      return
    }
    if (this.hold(reading, text)) return this.next()
    this.missed++
    if (reading.rule === 'wrong' || reading.why === 'wrong') return this.believe(reading.rule === 'wrong' ? 'rule' : 'why')
    if (reading.rule === 'both' || reading.why === 'both') return this.again('both')
    if (reading.fix) return this.slipNextDoor()
    if (reading.asks && this.missed < MISSES) {
      this.say('half')
      return this.question(asked, reading.asks)
    }
    return this.lost()
  }

  /** Keeps what was said right. Nothing counts from a message that also says something wrong. */
  private hold(reading: Reading, text: string): boolean {
    if ([reading.rule, reading.why].some(verdict => verdict === 'wrong' || verdict === 'both')) return false
    const fresh = (['rule', 'why'] as const).filter(part => reading[part] === 'right' && !this.held.has(part))
    fresh.forEach(part => this.held.set(part, text.trim()))
    if (fresh.length) this.say(this.held.size > 1 ? 'why' : 'rule')
    return fresh.length > 0
  }

  private junk(kind: NonNullable<Reading['junk']>): void {
    this.say(kind)
    if (++this.tired >= PATIENCE) this.giveUp()
  }

  /** He was told something that is not so. He does it at once, and falls. */
  private async believe(part: Part): Promise<void> {
    this.held.delete(part)
    this.wings(this.slip.code, 'believe')
    await this.light(this.idea.job, this.slip.code, this.slip.shows)
    this.next()
  }

  private again(line: Line): void {
    this.held.clear()
    this.say(line)
    this.next()
  }

  /** Told only what to type, he types it here and does it wrong at the next house. */
  private async slipNextDoor(): Promise<void> {
    const job = this.idea.fresh[(this.missed - 1) % this.idea.fresh.length]!
    this.say('fix')
    await this.light(job, job.slips[0]!.code, job.slips[0]!.shows)
    this.next()
  }

  /** Four ways to show what he did understand, one after the other. The fourth is startSentence. */
  private async lost(): Promise<void> {
    this.say('lost')
    if (this.missed === 1) {
      this.wings(this.slip.code, 'likeThis')
      await this.light(this.idea.job, this.slip.code, this.slip.shows)
      this.next()
    } else if (this.missed === 2) {
      this.wings(this.slip.code, 'catch')
      this.now = { wait: 'show' }
    } else {
      this.wings(this.slip.code, 'walk')
      this.walk = stepsOf(await this.runner.run(this.slip.code, this.slip.shows))
      this.step()
    }
  }

  /** The run that was asked for with "give me one where it goes wrong". */
  private async caught(run: Run): Promise<void> {
    const fell = await this.light(this.idea.job, this.slip.code, run)
    this.say(fell ? 'there' : 'works')
    if (fell) this.next()
  }

  private step(): void {
    const step = this.walk.shift()
    if (!step) return this.next()
    this.now = { wait: 'step', wings: this.slip.code, run: this.slip.shows, step }
  }

  private stepped(text: string): void {
    if (this.now.wait !== 'step') return
    const { step } = this.now
    if (!sameOutcome(text, { out: step.is, steps: [] })) this.says(`\`${step.is}\``)
    this.step()
  }

  // ---- foretelling, finishing sentences, and the jobs he does alone ----

  /** Too few runs were foretold, so he brings out how he had it before. */
  private askBefore(): void {
    const runs = this.idea.job.runs.filter(run => !this.foretold.has(run))
    this.wings(this.slip.code, 'before')
    this.ask(this.slip.code, runs[this.tired++ % runs.length]!, () => (this.tired >= PATIENCE ? this.giveUp() : this.next()))
  }

  private ask(wings: string, run: Run, then: () => Promise<void> | void): void {
    this.say(this.jobsDone || wings !== this.slip.code ? 'watch' : 'call')
    this.then = then
    this.now = { wait: 'call', run, wings }
  }

  private startSentence(): void {
    this.say('finish')
    this.now = { wait: 'end', start: this.ends.start }
  }

  private finished(text: string): void {
    const how = this.ends.end(text)
    if (how === 'enough') {
      for (const [part, words] of this.ends.said) this.held.set(part, words)
      return this.next()
    }
    if (how === 'tired') return this.giveUp()
    this.say(how === 'right' ? 'start' : how === 'wrong' ? 'lost' : 'short')
    this.now = { wait: 'end', start: this.ends.start }
  }

  /** Two jobs in other clothes. He does them right, because the words came with him. */
  private alone(): void {
    const job = this.idea.fresh[this.jobsDone]!
    this.say('alone')
    this.says(job.wish)
    this.wings(job.right)
    this.ask(job.right, job.slips[0]!.shows, async () => {
      for (const run of job.runs) if (await this.light(job, job.right, run, true)) return this.giveUp()
      if (++this.jobsDone < 2) return this.alone()
      this.beats.push({ pins: this.held.get('rule') })
      this.says(this.idea.got)
      this.now = { wait: 'done' }
    })
  }

  private giveUp(): void {
    this.say('later')
    this.now = { wait: 'later' }
  }

  // ---- what the scene gets ----

  private get jobs(): Job[] {
    return [this.idea.job, ...this.idea.fresh]
  }

  private async act(move: () => Promise<void> | void): Promise<Beat[]> {
    this.beats = []
    await move()
    return this.beats
  }

  private says(says: string): void {
    this.beats.push({ says })
  }

  private say(line: Line): void {
    this.says(this.voice.say(line))
  }

  private wings(wings: string, line?: Line): void {
    this.beats.push({ ...(line ? { says: this.voice.say(line) } : {}), wings })
  }

  /** Runs a program on the wall. Says whether he fell. */
  private async light(job: Job, code: string, run: Run, quiet = false): Promise<boolean> {
    const [ran, right] = await Promise.all([this.runner.run(code, run), this.runner.run(job.right, run)])
    const fell = !sameOutcome(shown(right), ran)
    if (!quiet || fell) this.beats.push({ ran: { run, out: shown(ran), want: shown(right), fell } })
    return fell
  }
}
