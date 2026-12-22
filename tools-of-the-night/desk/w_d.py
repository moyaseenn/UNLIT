def beats(hears, start, goal):
    seen = [start]; ring = [start]; n = 0
    while ring:
        if goal in ring: return n
        new = []
        for h in ring:
            for o in hears[h]:
                if o not in seen:
                    seen.append(o); new.append(o)
        ring = new; n += 1
    return -1
def answer(h, a, b):
    x, y = beats(h, a, b), beats(h, b, a)
    return -1 if -1 in (x, y) else x + y
