/**
 * The few places where the stage has to know how a language is written down.
 *
 * Python programs are loose lines. Java wants every line to stand inside something:
 * a few loose lines are the inside of a method, and lines with a `main` of their own
 * are the inside of `Main`. Whatever is put around them goes on the first line, so
 * line 3 of the program on the wall stays line 3.
 */
import type { Lang, Mode } from '../engine/types'

/** How to run a finished program that belongs to no job. */
export function loose(lang: Lang, code: string): { mode: Mode; code: string } {
  if (lang === 'git') return { mode: 'git', code }
  if (lang !== 'java') return { mode: 'stdout', code }
  if (/\bclass\s+Main\b/.test(code)) return { mode: 'java-file', code }
  if (/\bstatic\s+void\s+main\s*\(/.test(code)) return { mode: 'java-file', code: `import java.util.*; public class Main {${code}\n}` }
  return { mode: 'body', code }
}

/** A line that puts something on the sign. */
export const say = (lang: Lang, what: string): string => (lang === 'java' ? `System.out.println(${what});` : `print(${what})`)

/** Does this line give a value to a name? `tide = 4`, or `int tide = 4;` */
export const names = (line: string): boolean => /^\s*(?:[A-Za-z_][\w<>[\]]*\s+)?[A-Za-z_]\w*\s*=[^=]/.test(line)
