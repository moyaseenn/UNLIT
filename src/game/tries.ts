/**
 * What the programs with a wrong line are tried with at the gates. Most of them use a name they don't
 * make themselves (`tide`, `tree`), so here are a few values for each: `give` runs before the program,
 * and it's shown over it. Every one of these makes the wrong line and the right one say different things
 * at least once (tools/watch/moths.mjs plays them all). By gate and eye, the first eye is 0.
 */
export interface Try { give: string; /** what's written over the program when `give` is too long to read */ says?: string }

export const TRIES: Record<string, Try[]> = {
  'saltwick-1/1': [{ give: 'n = 5' }, { give: 'n = 1' }],
  'saltwick-1/3': [{ give: 'tide = 4' }, { give: 'tide = 15' }, { give: 'tide = 10' }],
  'saltwick-5/1': [{ give: 'people = 9' }, { give: 'people = 8' }],
  'saltwick-5/3': [{ give: 'with open("page.txt", "w") as f:\n    f.write("INK\\ntea\\nINK\\n")', says: 'page.txt has three lines: INK, tea, INK' }],
  'saltwick-6/0': [{ give: 'words = ["4", "tea", "5"]' }],
  'deepwick-1/2': [{ give: 'pages = 16' }, { give: 'pages = 1' }],
  'deepwick-1/4': [{ give: 'text = \'{"coins": null}\'' }, { give: 'text = \'{"coins": 7}\'' }],
  'deepwick-2/1': [{ give: 'new = "spoon"' }],
  'deepwick-2/4': [{ give: 'calls, here = [9, 2, 7, 4], 3' }, { give: 'calls, here = [1, 8, 5], 6' }],
  'deepwick-5/1': [{ give: 'tree = [5, [], [8, [], []]]' }, { give: 'tree = [5, [2, [], []], []]' }],
  'deepwick-5/3': [{ give: 'beds = [(1, "Ana"), (2, "Bo")]' }],
  'deepwick-6/1': [{ give: 'ovens = [[5, 5], [20]]' }, { give: 'ovens = [[3], [4, 4]]' }],
  'deepwick-6/2': [{ give: 'tunnels = [[1, 2], [3], [], []]' }],
  'deepwick-6/3': [{ give: 'caves = [[1, 2], [], []]' }],
  'foxwick-2/2': [{ give: 'came, missed = 4, 1' }, { give: 'came, missed = 0, 0' }],
  'foxwick-2/3': [{ give: 'coins, fade = [8, 8, 8], 0.5' }],
  'starwick-1/2': [{ give: 'wires, keys = [[1, 2], [0, 3]], [4, 5]' }],
  'starwick-1/4': [{ give: 'A, B = [[1, 2], [3, 4]], [[5, 0], [1, 2]]' }],
  'starwick-2/0': [{ give: 'top, low = [2, 4], [6, 5]' }],
  'starwick-2/4': [{ give: 'rows, i, j = [[1, 2], [0, 1]], 1, 1' }],
  'starwick-3/3': [{ give: 'left, right, n = 8, 0, 3' }],
  'starwick-4/1': [{ give: 'dots, m = [(1, 3), (2, 2)], 2' }],
  'starwick-4/3': [{ give: 'x, h = 3, 1\ndef high(x):\n    return x * x', says: 'x is 3, h is 1, and high(x) gives x * x' }],
  'dawnwick-1/0': [{ give: 'row = [3, 8, 11]' }],
  'dawnwick-1/3': [{ give: 'trams = [(10, 12), (15, 13)]' }, { give: 'trams = [(8, 8), (9, 14)]' }],
  'dawnwick-2/2': [{ give: 'home, group = 4, [2, 6, 10]' }, { give: 'home, group = 4, []' }],
  'dawnwick-2/4': [{ give: 'w, x, truth = 1, 2, 1' }, { give: 'w, x, truth = 1, 2, -1' }],
  'dawnwick-3/0': [{ give: 'w, x, y, rate = 1, 2, 6, 0.1' }, { give: 'w, x, y, rate = 5, 1, 3, 0.5' }],
  'dawnwick-3/3': [{ give: 'sounds, keep = [4, 0, 2], 0.5' }],
}
