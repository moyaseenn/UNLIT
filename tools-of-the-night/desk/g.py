def whose(houses, spot, steep):
    best = houses[0]
    def far(h):
        return ((h[0] - spot[0]) ** 2 + (steep * (h[1] - spot[1])) ** 2) ** 0.5
    for h in houses:
        if far(h) < far(best):
            best = h
    return best[2]
