def spread(hears, start):
    order = []
    line = [start]
    while line:
        h = line.pop(0)
        if h in order:
            continue
        order.append(h)
        line += hears[h]
    return order
