# A rule that stumbles finds nothing, and the next one has a look. python3 .cache/patch23.py <root>, after patch18, next-steps.ts and patch19
import sys
root = sys.argv[1] + '/src/engine/explain/'
def edit(name, pairs):
    p = root + name; s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (name, s.count(a), a[:90]); s = s.replace(a, b)
    open(p, 'w').write(s); print(name, 'ok')
edit('look.ts', [("export type Rule = (k: Look) => Finding | undefined\n", """export type Rule = (k: Look) => Finding | undefined
export const stumbled: string[] = []
/** A rule that stumbles over a program nobody has thought of finds nothing: nobody's game stands still because of it. tests/explain/ten.test.ts hears about it. */
export function quietly<T>(name: string, rule: () => T | undefined): T | undefined { try { return rule() } catch (e) { stumbled.push(`${name}: ${String(e)}`); return undefined } }
/** What the first of these rules finds that finds anything. */
export function ask(rules: readonly Rule[], k: Look): Finding | undefined { for (const rule of rules) { const found = quietly(rule.name, () => rule(k)); if (found) return found } return undefined }
""")])
edit('shape.ts', [("  for (const rule of RULES) { const found = rule(k); if (found) return found }\n  return plain(k)!\n", "  return ask(RULES, k) ?? plain(k)!\n"),
  ("  return andAdds(k) ?? printInside(k) ?? lone(k) ?? plainly(k) ?? (r.slip", "  return ask([andAdds, printInside, lone, plainly], k) ?? (r.slip")])
edit('shape.ts', [("import { bare, finding, firstRow, isList,", "import { ask, bare, finding, firstRow, isList,")])
edit('python-errors.ts', [("import { bare } from './look'", "import { bare, quietly } from './look'"),
  ("    const told = m && tell({ ...t, m, L:", "    const told = m && quietly(species, () => tell({ ...t, m, L:"),
  ("indent: l => indentOf(rows[l - 1] ?? '') })\n    // Some errors come", "indent: l => indentOf(rows[l - 1] ?? '') }))\n    // Some errors come")])
