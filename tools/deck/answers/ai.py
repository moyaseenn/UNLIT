# Model answers for the artificial intelligence lessons, written by hand.
#
# Each block starts with a marker line, "#@ <skill>/<step>", and runs to the
# next marker. tools/deck/extract.mjs uses a block in place of the answer the
# old game stored, which was often right but hard to read. The fresh version of
# a step (five places later) is built from the same block with its new names.

#@ ai-climb/2
def peak(signal, start):
    i = start
    moves = 0
    while True:
        best = i
        for j in (i - 1, i + 1):
            if 0 <= j < len(signal) and signal[j] > signal[best]:
                best = j
        if best == i:
            return [i, moves]
        i = best
        moves += 1

#@ ai-climb/3
def restart(signal, starts):
    peaks = []
    for i in starts:
        while True:
            best = i
            for j in (i - 1, i + 1):
                if 0 <= j < len(signal) and signal[j] > signal[best]:
                    best = j
            if best == i:
                break
            i = best
        peaks.append(signal[i])
    if not peaks:
        return None
    return max(peaks)

#@ ai-q/1
def q_step(old, reward, future, gamma, rate):
    target = reward
    if future:
        target += gamma * max(future)
    return old + rate * (target - old)

#@ ai-q/3
def revise(q, move, gamma, rate):
    state, action, reward, next_state = move
    target = reward
    if next_state is not None:
        target += gamma * max(q[next_state])
    q[state][action] += rate * (target - q[state][action])
    return q

#@ ai-bayes/2
def forecast(prior, readings):
    rain = prior
    dry = 1 - prior
    for if_rain, if_dry in readings:
        rain *= if_rain
        dry *= if_dry
    if rain + dry == 0:
        return None
    return rain / (rain + dry)

#@ ai-bayes/4
def accepted(fault, pass_good, pass_bad):
    good = (1 - fault) * pass_good
    broken = fault * pass_bad
    return [good, broken]

#@ ai-plan/0
def jumps(level, cap):
    levels = []
    for jump in (1, 3):
        if level + jump <= cap:
            levels.append(level + jump)
    return levels

#@ ai-frontier/0
def cheapest(plans):
    if not plans:
        return -1
    fuel = [spent for spent, estimate in plans]
    return fuel.index(min(fuel))
