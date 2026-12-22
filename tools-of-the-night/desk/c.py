def tonight(paths, last, fade):
    out = []
    for p in paths:
        best = 0
        for t, s in p:
            best = max(best, t + fade * last[s])
        out.append(best)
    return out
