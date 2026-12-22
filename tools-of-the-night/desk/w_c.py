def trace(lines, start, coins):
    been = [start]
    while True:
        left = {s: p for s, p in lines[been[-1]].items() if s not in been}
        if not left: return been
        s = min(left, key=left.get)
        if left[s] > coins: return been
        coins -= left[s]; been.append(s)
