import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Hush',
  epithet: 'who ate the harbour\'s voice',
  hello: 'You read out loud. I do not care for that.',
  bye: 'Say it again. I had forgotten the sound.',
  pattern: 'a mouth on each wing, sewn shut with stars',
  eyes: [
    {
      lesson: '65-names',
      read: 'perch = 3\ndark(1)\ndark(perch)\ndark(5)',
      hit: { kind: 'throw', code: 'print("word")', claim: 'I say any word you give me.', truth: 'print(word)', values: ['"SEA"', '"word"', '"HUSH"'] },
    },
    {
      lesson: '65-variables',
      read: 'n = 2\ndark(n)\nn = n + 3\ndark(n)\ndark(n - 1)',
      hit: { kind: 'mend', code: 'n = n + 1\nprint(n * 2)', line: 1, right: 'n = n - 1', should: 'Take one away from n, then show twice that.' },
    },
    {
      lesson: '65-booleans',
      read: 'n = 4\nif n > 4:\n    dark(0)\n    dark(1)\nelse:\n    dark(5)\n    dark(6)\ndark(n)',
      hit: { kind: 'throw', code: 'print(age > 12)', claim: 'I say True from 12 up.', truth: 'print(age >= 12)', values: ['11', '12', '13'] },
    },
    {
      lesson: '65-conditions',
      read: 'n = 6\nif n < 3:\n    dark(0)\nelif n < 9:\n    dark(2)\n    dark(3)\nelif n < 12:\n    dark(4)\nelse:\n    dark(5)\ndark(6)',
      hit: {
        kind: 'mend',
        code: 'if tide > 10:\n    print("LOW")\nelse:\n    print("HIGH")',
        line: 1,
        right: 'if tide < 10:',
        should: 'Say LOW when tide is below 10, and HIGH from 10 up.',
      },
    },
  ],
}
