/**
 * Long-lived helper processes that run puzzle programs, so that proving
 * thousands of puzzles takes seconds. One JSON job per line goes in and one
 * JSON answer per line comes back.
 */
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { createInterface } from 'node:readline'

type Job = Record<string, unknown>
interface Waiting {
  job: Job
  done: (answer: Record<string, unknown>) => void
  late?: NodeJS.Timeout
}

/** A program that runs this long never ends. */
const PATIENCE = 300_000

export class Pool {
  private readonly hands: { proc: ChildProcessWithoutNullStreams; busy: Map<number, Waiting> }[] = []
  private readonly queue: Waiting[] = []
  private next = 1

  constructor(command: string, args: string[], size: number) {
    process.on('exit', () => this.hands.forEach(h => h.proc.kill()))
    for (let i = 0; i < size; i++) {
      const proc = spawn(command, args)
      const hand = { proc, busy: new Map<number, Waiting>() }
      createInterface({ input: proc.stdout }).on('line', line => {
        const { id, ...answer } = JSON.parse(line) as { id: number }
        const waiting = hand.busy.get(id)
        hand.busy.delete(id)
        clearTimeout(waiting?.late)
        waiting?.done(answer)
        this.feed()
      })
      proc.stderr.on('data', (d: Buffer) => process.stderr.write(d))
      proc.on('exit', code => {
        if (hand.busy.size) throw new Error(`${command} stopped (${code}) with ${hand.busy.size} jobs open`)
      })
      this.hands.push(hand)
    }
  }

  private feed(): void {
    for (const hand of this.hands) {
      // Two at a time keeps a worker busy while its last answer is on the way.
      while (hand.busy.size < 2 && this.queue.length) {
        const waiting = this.queue.shift()!
        const id = this.next++
        hand.busy.set(id, waiting)
        waiting.late = setTimeout(() => {
          throw new Error(`no answer after ${PATIENCE / 1000} seconds: ${JSON.stringify(waiting.job).slice(0, 600)}`)
        }, PATIENCE)
        hand.proc.stdin.write(JSON.stringify({ ...waiting.job, id }) + '\n')
      }
    }
  }

  ask<T>(job: Job): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push({
        job,
        done: answer => {
          if ('fault' in answer) reject(new Error(`${String(answer.fault)} in ${JSON.stringify(job).slice(0, 300)}`))
          else resolve(answer as T)
        },
      })
      this.feed()
    })
  }

  close(): void {
    for (const hand of this.hands) hand.proc.stdin.end()
  }
}
