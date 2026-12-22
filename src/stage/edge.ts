/**
 * `else:` and `elif rain:` belong right under their `if`. But Enter keeps a line pushed in, so the word lands under the `print` of the road before, and
 * whoever types a whole program by hand gets a staircase. A real editor puts such a line where it belongs the moment its `:` is there, and so does this one.
 */
const OPENS: Record<string, RegExp> = {
  else: /^\s*(?:if|elif|for|while|try|except)\b/,
  elif: /^\s*(?:if|elif)\b/,
  except: /^\s*(?:try|except)\b/,
  finally: /^\s*(?:try|except|else)\b/,
}

/** `rows`: the lines above it. `row`: the line so far, before the `:`. How far in it should start, or null when it stands right or when there's nothing it could belong to. */
export function edgeOf(rows: readonly string[], row: string): number | null {
  const [, spaces = '', word = ''] = /^(\s+)(else|elif|except|finally)\b/.exec(row) ?? [], opens = OPENS[word]
  if (!opens || (/^(?:else|finally)$/.test(word) && row.trim() !== word)) return null
  let edge = spaces.length
  for (const r of rows.toReversed()) {
    const at = r.search(/\S/)
    if (at < 0 || at > edge) continue
    if (opens.test(r)) return at === spaces.length ? null : at
    edge = at - 1 // a line that stands here and opens nothing. What it belongs to starts further out
  }
  return null
}
