#!/usr/bin/env python3
"""
Which way of choosing the next job leaves a player with the most after 60 days?

Plain Python 3, nothing to install.   python3 docs/research/scheduler-sim.py            (the report)
                                      python3 docs/research/scheduler-sim.py --quick    (a fast look)

HOW IT IS KEPT HONEST
- The simulated player's memory is NOT the memory model any scheduler uses. Players forget by an
  ACT-R sum of traces (Pavlik & Anderson: a review that comes while the memory is still strong leaves a
  trace that fades faster). The schedulers believe in FSRS-7 or in fixed days.
- Its five constants were fitted so that a skill learned once and never seen again is used correctly
  0.73 / 0.54 / 0.41 of the time after 1 / 7 / 30 days. ALEKS measured about 0.72 / 0.62 / 0.58 for
  maths; we sit lower on purpose, because an empty file is harder than one maths item.
- Every scheduler has the same players, the same evenings, the same minutes, the same lessons, and every
  job really exercises the older skills inside it, whether the scheduler knows that or not.
- Constants of ours were chosen on tuning seeds (0-39). The report runs on seeds from 10000 up and
  on worlds bent against us.
Everything about the players is an assumption, written down here. It is not data about real people.
"""
import copy, math, random, sys, time
from multiprocessing import Pool
from statistics import mean, median, stdev

# ------------------------------------------------------------------ the world
COURSES = [('base', 60), ('65', 150), ('67', 120), ('ai', 110), ('math', 110), ('ml', 100), ('66', 150)]
DISTRICT = 40          # one big final per this many skills
FINAL_SKILLS = 22      # how many different skills one final needs
FINAL_SLACK = 2        # how many of them may be broken and still be repaired alone
DAYS, AWAY = 60, 21    # days of play, then days without any play before the late finals

WORLD = dict(          # the normal world; the report also bends these
    a=.0287, c=.1414, s=.1866, tau=.0147, h=.02398,  # the memory, see above
    tau_player=.06, tau_skill=.08, a_player=.008,    # how much players and skills differ
    embedded=.7,       # how strong a trace an older skill gets when it is only used inside a bigger job
    diagnosis=.75,     # how often the game names the skill that really broke
    luck=.05,          # program passes although a skill in it is broken
    slip=.05,          # typo: program fails although every skill is there
    mix_share=.25,     # share of skills that have a twin people take them for
    mix=.35,           # how often the twin is used instead before anybody showed the difference
    play=.7,           # chance that an evening is played at all
    map_error=0.,      # share of the game's skill map that is wrong (the player follows the true one)
)


class World:
    """800 skills, what each needs, what each one's program uses, and which get mixed up."""
    def __init__(self, seed, w):
        r = random.Random(seed * 7919 + 1)
        self.w, self.course, self.start = w, [], {}
        for name, n in COURSES:
            self.start[name] = len(self.course)
            self.course += [name] * n
        self.n = n = len(self.course)
        self.needs, self.uses, self.hard = [[] for _ in range(n)], [{} for _ in range(n)], []
        links = {'65': ['base'], '67': ['65'], 'ai': ['65'], 'math': ['base'], 'ml': ['math', '65'], '66': ['65']}
        size = dict(COURSES)
        for k in range(n):
            c = self.course[k]; s0 = self.start[c]; at = k - s0
            self.hard.append(r.gauss(0, w['tau_skill']))
            need = set()
            if at:
                for _ in range(r.choice([1, 2, 2, 3])): need.add(r.randrange(max(s0, k - 15), k))
            for other in links.get(c, []):                      # bridges to earlier courses and to school maths
                if r.random() < (1 if at == 0 else .18):
                    reach = size[other] if other == 'base' else int(size[other] * min(1, .5 + at / 100))
                    need.add(self.start[other] + r.randrange(reach))
            self.needs[k] = sorted(need)
            use = {}
            for p in need:
                if r.random() < .7: use[p] = r.uniform(.5, 1)   # a direct need is not always exercised (Skycak)
            pool = [q for p in need for q in self.uses[p]]
            for q in r.sample(pool, min(len(pool), 3)): use.setdefault(q, r.uniform(.3, .8))
            if c in ('67', 'ai', 'ml', '66', '65') and at > 20:  # the everyday words of code turn up everywhere
                for _ in range(2): use.setdefault(self.start['65'] + min(int(r.expovariate(.08)), 60), r.uniform(.3, .8))
            use.pop(k, None)
            self.uses[k] = use
        self.twin = {}
        for k in range(n - 12):
            if k not in self.twin and r.random() < w['mix_share'] / 2 * 1.1:
                j = k + r.randrange(2, 12)
                if j not in self.twin and self.course[j] == self.course[k]: self.twin[k], self.twin[j] = j, k
        self.finals = []
        for name, size_ in COURSES[1:]:
            s0 = self.start[name]
            for d in range(0, size_ - DISTRICT // 2, DISTRICT): self.finals.append(list(range(s0 + d, min(s0 + size_, s0 + d + DISTRICT))))


def misdrawn(W, seed):
    """The map as we drew it by hand: links forgotten, links invented, weights off, twins not noticed."""
    e = W.w['map_error']
    if not e: return W
    r = random.Random(seed * 13 + 9); M = copy.copy(W); M.uses, M.needs = [], []
    for k in range(W.n):
        use = {q: clamp(v + r.gauss(0, e / 2), .1, 1) for q, v in W.uses[k].items() if r.random() > e}
        for _ in W.uses[k]:
            if k > 5 and r.random() < e: use.setdefault(r.randrange(max(0, k - 60), k), r.uniform(.3, 1))
        M.uses.append(use); M.needs.append([q for q in W.needs[k] if r.random() > e / 2])
    M.twin = dict(x for k, j in W.twin.items() if k < j and r.random() > e for x in ((k, j), (j, k)))
    return M


class Player:
    """The truth. No scheduler may look in here."""
    def __init__(self, world, kind, seed):
        self.W, w = world, world.w
        self.r = r = random.Random(seed * 104729 + 5)
        self.tau = w['tau'] + r.gauss(0, w['tau_player'])
        self.a = max(.005, w['a'] + r.gauss(0, w['a_player']))
        self.pace = math.exp(r.gauss(0, .15))
        self.tr = [[] for _ in range(world.n)]
        self.told = {k: 0.0 for k in world.twin}     # how well the difference to the twin is understood
        have = {'newcomer': {'base': .6}, 'student': {'base': .95, '65': .8, '66': .5, 'math': .3, '67': .1}}[kind]
        for k in range(world.n):
            depth = (k - world.start[world.course[k]]) / dict(COURSES)[world.course[k]]
            p = have.get(world.course[k], 0)
            if p and r.random() < min(1, p * (1.25 - .5 * depth)):
                self.tr[k] = [(-r.uniform(60, 300), r.uniform(2, 14), self.a + .06)]
                if k in self.told: self.told[k] = .5

    def m(self, k, t):
        w = self.W.w
        x = sum(u * max(1, 86400 * w['h'] * (t - q)) ** -d for q, u, d in self.tr[k] if t > q)
        return math.log(x) if x > 0 else -9.

    def knows(self, k, t):
        return 1 / (1 + math.exp(max(-40, min(40, (self.tau + self.W.hard[k] - self.m(k, t)) / self.W.w['s']))))

    def mixed(self, k, t):
        j = self.W.twin.get(k)
        return 0 if j is None or not self.tr[j] else self.W.w['mix'] * (1 - self.told[k]) * self.knows(j, t)

    def can(self, k, t): return self.knows(k, t) * (1 - self.mixed(k, t))

    def trace(self, k, t, u):
        self.tr[k].append((t, u, self.a + (self.W.w['c'] * math.exp(self.m(k, t)) if self.tr[k] else 0)))

    def lesson(self, k, t):
        """Learning something new. Returns minutes and whether it was done at once, without any teaching."""
        r = self.r
        if self.tr[k] and r.random() < self.can(k, t):         # "I know this one": straight to the beacon
            self.trace(k, t, 1); mins, first = 3, True
        else:
            weak = [p for p in self.W.needs[k] if r.random() > self.knows(p, t)]
            u = .55 ** len(weak)                               # what is missing underneath makes it stick less
            for i in range(3): self.trace(k, t + i * .003, u)
            mins, first = 8 + 2 * len(weak), False
        for q, w in self.W.uses[k].items():
            if r.random() < w and self.tr[q]: self.trace(q, t, self.W.w['embedded'])
        return mins * self.pace, first

    def job(self, targets, t, contrast=False):
        """One whole program. Returns minutes, passed, skills the game blames, skills that ran, slow or not, skills used."""
        r, w = self.r, self.W.w
        need = dict.fromkeys(targets, 1.)
        for k in targets:
            for q, v in self.W.uses[k].items():
                if q not in need and r.random() < v: need[q] = w['embedded']
        broke, swapped, ms = [], set(), []
        for q in need:
            if r.random() < self.mixed(q, t): broke.append(q); swapped.add(q)
            elif r.random() > self.knows(q, t): broke.append(q)
            ms.append(self.knows(q, t))
        mins = (2 + .5 * len(need)) * (1 + .6 * (1 - min(ms))) * math.exp(r.gauss(0, .15))
        slow = mins > (2 + .5 * len(need)) * 1.35
        slip = not broke and r.random() < w['slip']
        passed = not broke or r.random() < w['luck']
        if slip: mins += 1
        blamed = []
        for q in need:
            if q in broke:
                self.trace(q, t, .8 * need[q])
                if not passed:
                    mins += 2.5
                    blamed.append(q if r.random() < w['diagnosis'] else r.choice(list(need)))
            else: self.trace(q, t, need[q])
        for q in need:                                         # the difference to the twin
            if q in self.told:
                step = .4 if contrast and q in targets else (.2 if q in swapped and not passed else .05)
                self.told[q] += (1 - self.told[q]) * step
        named = [q for q in blamed if q in swapped and r.random() < .8]
        return mins * self.pace, passed, set(blamed), named, slow or slip, need


# ------------------------------------------------------------------ FSRS-7, defaults of open-spaced-repetition, read Dec 21, 2026
F = [0.1104, 2.2395, 3.9221, 11.7841, 6.1686, 0.6457, 3.6807, 1.9795, 0.0, 1.3826, 0.7024, 0.5999, 0.8146, 0.6398, 1.0,
     1.3207, 0.6707, 3.8668, 0.4416, 0.0934, 1.8631, 0.6162, 1.0869, 0.1567, 0.0801, 0.2421, 0.9464, 0.1433, 0.7145,
     0.0, 0.5667, 0.3734, 0.5333, 0.3048]
clamp = lambda x, a, b: a if x < a else b if x > b else x
D4 = F[4] - math.exp(3 * F[5]) + 1


def f_start(g): return (F[g - 1], .8 * F[g - 1], clamp(F[4] - math.exp(F[5] * (g - 1)) + 1, 1, 10))


def f_recall(st, days):
    sl, ss, d = st; t = max(0., days)
    ds = F[23] * ss ** (F[33] - .3); rs = (1 + (F[25] ** (-1 / ds) - 1) * t / ss) ** -ds
    dl = F[24]; rl = (1 + (F[26] ** (-1 / dl) - 1) * t / sl * math.exp((F[32] - .3) * (d - 5))) ** -dl
    ws = F[27] * ss ** -F[29]; wl = F[28] * sl ** F[30] * math.exp((F[31] - .5) * (d - 5))
    return (ws * rs + wl * rl) / (ws + wl), rs


def f_next(st, days, g):
    sl, ss, d = st; R, rs = f_recall(st, days); out = []
    for a, s, r in ((7, sl, R), (15, ss, rs)):
        if g == 1: out.append(min(s, F[a + 3] * ((s + 1) ** F[a + 4] - 1) * math.exp((1 - r) * F[a + 5])))
        else: out.append(s * (1 + math.exp(F[a] - 1.5) * (11 - d) * s ** -F[a + 1] * (math.exp((1 - r) * F[a + 2]) - 1)
                         * (F[a + 6] if g == 2 else 1) * (F[a + 7] if g == 4 else 1)))
    sl, ss = (clamp(x, 1e-4, 36500) for x in out)
    if g == 1: ss = min(ss, .8 * sl)
    d2 = clamp(.01 * D4 + .99 * (d - F[6] * (g - 3) * (10 - d) / 9 * (R + .1 if g == 1 else 1)), 1, 10)
    return sl, ss, d2


# ------------------------------------------------------------------ the schedulers we compare with
class Road:
    """New things in the order of the road, whatever is missing underneath first. Nothing ever returns."""
    name = 'never brings anything back'
    def __init__(self, world, kind): self.W, self.seen, self.at = world, {}, 60
    def evening(self, t): self.done = set()
    def new(self):
        while self.at < self.W.n and self.at in self.seen: self.at += 1
        if self.at >= self.W.n: return None
        k = self.at
        while True:
            low = [p for p in self.W.needs[k] if p not in self.seen]
            if not low: return k
            k = low[0]
    def due(self, t): return []
    def pick(self, t):
        for k in self.due(t):
            if k not in self.done: self.done.add(k); return 'job', [k], False
        k = self.new()
        return ('lesson', k, False) if k is not None else None
    def learned(self, k, t, first): self.seen[k] = t
    def result(self, targets, t, out): pass


class Fixed(Road):
    def __init__(self, world, kind, gaps, cap=999, name=None):
        super().__init__(world, kind); self.gaps, self.cap = gaps, cap
        self.name = name or 'fixed ' + '-'.join(map(str, gaps)) + ' days'; self.next = {}
    def due(self, t):
        if len(self.done) >= self.cap: return []
        return sorted((k for k, (d, _) in self.next.items() if d <= t + .5), key=lambda k: self.next[k][0])
    def learned(self, k, t, first): self.seen[k] = t; self.next[k] = (t + self.gaps[0], 0)
    def result(self, targets, t, out):
        k = targets[0]; i = self.next[k][1]
        i = i + 1 if out[1] else 0                             # a miss starts again, as in a Leitner box
        if i >= len(self.gaps): del self.next[k]
        else: self.next[k] = (self.seen[k] + self.gaps[i] if out[1] and self.seen[k] + self.gaps[i] > t else t + (self.gaps[i] - (self.gaps[i - 1] if i else 0)), i)
        if not out[1]: self.seen[k] = t


class Fsrs(Road):
    """Plain FSRS-7: every skill is a card, the whole program's pass or fail is the grade of that one card."""
    def __init__(self, world, kind, want=.9, s0=None):
        super().__init__(world, kind); self.want, self.s0, self.st, self.last = want, s0, {}, {}
    def evening(self, t):
        super().evening(t); q = [(f_recall(self.st[k], t - self.last[k])[0], k) for k in self.st]
        self.list = [k for r, k in sorted(q) if r < self.want]
    def due(self, t): return self.list
    def learned(self, k, t, first): self.seen[k] = t; self.st[k] = f_start(4 if first else 3) if first or not self.s0 else (self.s0, .8 * self.s0, 5.); self.last[k] = t
    def result(self, targets, t, out):
        k = targets[0]; self.st[k] = f_next(self.st[k], t - self.last[k], 1 if not out[1] else 2 if out[4] else 3); self.last[k] = t


# ------------------------------------------------------------------ ours
class Lamplighter:
    """
    FSRS-7 as the memory of one skill, and around it what flashcards don't have: credit and blame inside a whole
    program, reviews hidden in new things, twins, a way in for somebody who already knows some of it, and one
    question that decides everything: which job adds most, per minute, to what they can still do in H days?
    """
    C = dict(H=30, k=4., price=.12, gate=.65, inner=.8, eta=0., evidence=6., bridge=True, deep=2, twin=.35, twin_gain=.45, probes=5, near=1,
             floor=.9, share=.9, graph=True, blame=True, s0=.4, rest=True)

    def __init__(self, world, kind, name='ours', **c):
        self.W, self.name, self.c = world, name, {**self.C, **c}
        self.st, self.last, self.shift = {}, {}, 0.0           # shift: how far this player is from what FSRS-7 expects, in log odds
        self.conf = {k: self.c['twin'] for k in world.twin}
        self.sure = set()                                      # skills the player has shown, not only been believed to have
        self.order = list(range(60, world.n)); self.probed = {}; self.spent = [0, 0]

    # --- belief
    def start(self, first): return f_start(4) if first else (self.c['s0'], .8 * self.c['s0'], 5.)

    def tune(self, r):
        """What FSRS-7 says, moved to where this player really is."""
        r = clamp(r, .001, .999); return 1 / (1 + (1 - r) / r * math.exp(-self.shift))

    def R(self, k, t): return self.tune(f_recall(self.st[k], t - self.last[k])[0]) if k in self.st else 0.
    def worth(self, st, days): return self.tune(f_recall(st, days)[0]) ** self.c['k']

    def gain(self, k, t):
        """What a job with skill k in it adds to what k is still worth H days from now."""
        if k in self.memo: return self.memo[k]
        st, el, H = self.st[k], t - self.last[k], self.c['H']
        r = self.tune(f_recall(st, el)[0])
        g = r * self.worth(f_next(st, el, 3), H) + (1 - r) * self.worth(f_next(st, el, 1), H) - self.worth(st, H + el)
        self.memo[k] = (r, max(0., g)); return self.memo[k]

    def credit(self, k, t, c, g=3):
        """A share c of one full review, 0..1: stability moves that share of the way, and so does the clock."""
        if k not in self.st: return
        el = t - self.last[k]; a, b = self.st[k], f_next(self.st[k], el, g)
        self.st[k] = tuple(math.exp((1 - c) * math.log(x) + c * math.log(y)) for x, y in zip(a, b))
        self.last[k] = t - (1 - c) * el; self.memo.pop(k, None)

    # --- the way in
    def believe(self, k, t, depth=0):
        """k worked, so what it is built on is very likely there too. Believed, not proven: due early."""
        for q in set(self.W.needs[k]) | set(self.W.uses[k]):
            if q not in self.st and depth < self.c['deep']:
                self.st[q] = f_start(3); self.last[q] = t - 7; self.believe(q, t, depth + 1)

    def probe(self):
        """At the start of each new course, up to five jobs, each halving what is still open."""
        for name, size in COURSES[1:]:
            s0 = self.W.start[name]
            if all(k in self.st for k in range(s0, s0 + size)): continue
            lo, hi, n = self.probed.get(name, (0, size, 0))
            if n >= self.c['probes'] or hi - lo < 6: return None
            return name, s0 + (lo + hi) // 2, (lo, hi, n)
        return None

    def probe_result(self, p, ok, t):
        name, k, (lo, hi, n) = p; at = k - self.W.start[name]
        if ok: self.st[k] = f_start(4); self.last[k] = t; self.sure.add(k); self.believe(k, t); lo = at + 1
        else: hi = at
        self.probed[name] = (lo, hi, n + 1)

    # --- choosing
    def evening(self, t): self.memo, self.done, self.fresh, self.spent = {}, set(), set(), [0, 0]

    def open_lessons(self, t):
        """The next few things on the road whose footing holds. A missing or shaky need is what comes instead."""
        out = []
        districts = set()
        for k in self.order:
            if k in self.st: continue
            d = (self.W.course[k], (k - self.W.start[self.W.course[k]]) // DISTRICT); districts.add(d)
            if len(districts) > self.c['near']: break
            stack, seen = [k], set()
            while stack:
                q = stack.pop()
                if q in seen: continue
                seen.add(q); low = [p for p in self.W.needs[q] if p not in self.st]
                if low: stack += low
                elif q not in out: out.append(q)
            if len(out) > 12: break
        return out

    def pick(self, t):
        c, best, top = self.c, None, 0
        p = self.probe() if c['probes'] else None
        if p: return ('probe', p, False)
        for k in self.st:                                      # jobs that bring something back
            if k in self.done or k in self.fresh: continue
            r, g = self.gain(k, t)
            if r > c['floor']: continue
            val, n, low, bad = g, 1, r, 1 - r
            for q, w in self.W.uses[k].items():
                n += w
                if q in self.st and c['graph']:
                    rq, gq = self.gain(q, t); val += c['inner'] * w * gq; low = min(low, rq); bad += w * (1 - rq)
            val /= (2 + .5 * n) * (1 + .6 * (1 - low)) + 2.5 * bad
            if val > top: best, top = ('job', [k], False), val
        for k, j in self.W.twin.items():                       # both twins in one job
            if k < j and k in self.st and j in self.st and k not in self.done and k not in self.fresh and j not in self.fresh and c['twin_gain']:
                (r1, g1), (r2, g2) = self.gain(k, t), self.gain(j, t)
                val = (g1 + g2 + c['twin_gain'] * (self.conf[k] * r2 + self.conf[j] * r1)) / (5 + 2.5 * (2 - r1 - r2))
                if val > top and self.conf[k] + self.conf[j] > .3: best, top = ('job', [k, j], True), val
        if not (self.spent[0] > c['share'] * 60 and self.spent[1] == 0):
            for i, k in enumerate(self.open_lessons(t)):       # new things, and what they bring back on the way
                val = c['price']; bad = 0
                for q in self.W.needs[k]:
                    r, g = self.gain(q, t)
                    val *= 1 if r >= c['gate'] else .5; bad += 1 - r
                for q, w in self.W.uses[k].items():
                    if q in self.st and c['graph']: val += c['inner'] * w * self.gain(q, t)[1]
                val /= 8 + 2 * bad
                if val * (1 - .01 * i) > top: best, top = ('lesson', k, False), val
        if best is None:                                       # nothing is worth it: the next new thing, or go and play
            o = self.open_lessons(t); best = ('lesson', o[0], False) if o else None
        if best and best[0] == 'job': self.done.update(best[1])
        return best

    # --- learning about the player
    def learned(self, k, t, first):
        self.st[k] = self.start(first); self.last[k] = t; self.sure.add(k); self.memo.pop(k, None)
        if self.c['rest']: self.fresh.add(k)                   # nothing comes back the evening it was met
        if first and self.c['probes']: self.believe(k, t)
        if self.c['graph']:
            for q, w in self.W.uses[k].items(): self.credit(q, t, self.c['inner'] * w)

    def result(self, targets, t, out):
        _, ok, blamed, named, slow, used = out
        c = self.c
        if not c['blame']:                                     # as a flashcard would: the target gets it all
            named, blamed = [], set(targets)
        here = [q for q in used if q in self.st and (c['graph'] or q in targets)]
        before = {q: self.R(q, t) for q in here}
        full = lambda q: 1 if q in targets else c['inner']
        if ok:                                                 # it ran: everybody in it gets credit, the guests a bit less
            for q in here:
                self.credit(q, t, full(q), 2 if slow and q in targets else 3); self.sure.add(q)
                if q in self.conf: self.conf[q] *= .95
            who = {}
        else:                                                  # it broke. Who was it? Shaky before, and near where it broke
            odds = {q: (1 - before[q] + .02) * (c['evidence'] if q in blamed else 1) for q in here}
            tot = sum(odds.values()) or 1
            who = {q: min(1, odds[q] / tot * max(1, len(blamed))) for q in here}
            for q in here:
                if q in named: self.conf[q] = min(1, self.conf.get(q, c['twin']) + .2); self.credit(q, t, .5); who[q] = 0
                elif who[q] > .4 and q not in self.sure and c['bridge']:   # only believed, and it isn't there: teach it
                    del self.st[q]; self.memo.pop(q, None); self.order.insert(0, q)
                elif who[q] > .4: self.credit(q, t, who[q], 1)
                else: self.credit(q, t, (1 - who[q]) * full(q) * .7)
        for q in here: self.shift += c['eta'] * ((1 - who.get(q, 0)) - before.get(q, 0)) * (1 if q in targets else .5)
        self.shift = clamp(self.shift, -2.5, 2.5)
        if len(targets) == 2:
            for q in targets: self.conf[q] *= .6 if ok else .9


# ------------------------------------------------------------------ one player, 60 days
def play(make, kind, seed, w, minutes):
    W = World(seed, w); P = Player(W, kind, seed); S = make(misdrawn(W, seed), kind)
    P.r = random.Random(seed * 31 + 7); cal = random.Random(seed * 17 + 3)
    spent = back = 0.; bad = n = 0; returns, seen_on, nights, new = {}, {}, 0, 0
    for day in range(DAYS):
        if cal.random() > w['play']: continue
        t, left = day + .8, minutes * cal.uniform(.6, 1.4)
        S.evening(t); nights += 1
        while left > 0:
            x = S.pick(t)
            if not x: break
            how, what, contrast = x
            if how == 'lesson':
                m, first = P.lesson(what, t); S.learned(what, t, first); b = 0; new += 1; seen_on[what] = [day]
            elif how == 'probe':
                k = what[1]; ok = P.r.random() < P.can(k, t) * math.prod(1 - v * (1 - P.knows(q, t)) for q, v in W.uses[k].items())
                if ok:
                    for q, v in W.uses[k].items():
                        if P.tr[q] and P.r.random() < v: P.trace(q, t, w['embedded'])
                    P.trace(k, t, 1)
                m = 3.; b = 0; S.probe_result(what, ok, t)
            else:
                out = P.job(what, t, contrast); S.result(what, t, out); m = b = out[0]; n += 1; bad += not out[1]
                for q in what: seen_on.setdefault(q, []).append(day)
            left -= m; spent += m; back += b; t += m / 1440
            if hasattr(S, 'spent'): S.spent[1 if how == 'lesson' else 0] += m
    def look(T):
        p = [P.can(k, T) for k in range(W.n)]
        r = random.Random(seed + 11); fin = 0
        for f in W.finals:
            q = [p[k] for k in r.sample(f, min(FINAL_SKILLS, len(f)))]
            dist = [1.] + [0.] * FINAL_SLACK                    # chance of 0, 1, 2 broken skills
            for x in q: dist = [dist[i] * x + (dist[i - 1] * (1 - x) if i else 0) for i in range(FINAL_SLACK + 1)]
            fin += sum(dist)
        return sum(p), sum(x >= .8 for x in p), fin
    a, b = look(DAYS), look(DAYS + AWAY)
    return dict(held=a[0], firm=a[1], final=a[2], held2=b[0], firm2=b[1], final2=b[2], minutes=spent, back=back, miss=bad / max(1, n), met=sum(bool(x) for x in P.tr),
                nights=nights, new=new, old=n, gaps=[[b - a for a, b in zip(d, d[1:])] for d in seen_on.values() if d[0] < 25])


NONE = lambda W, k: Road(W, k)
RIVALS = {
    'nothing returns': NONE,
    'design today (2-5-12, 3 a night)': lambda W, k: Fixed(W, k, [2, 5, 12], 3, 'today'),
    'fixed 1-3-7-14-28': lambda W, k: Fixed(W, k, [1, 3, 7, 14, 28]),
    'FSRS-7 at 90%': lambda W, k: Fsrs(W, k, .9),
    'FSRS-7 at 85%': lambda W, k: Fsrs(W, k, .85),
    'FSRS-7 at 80%': lambda W, k: Fsrs(W, k, .8),
    'FSRS-7 at 90%, start refitted': lambda W, k: Fsrs(W, k, .9, .4),
}


def one(a):
    name, over, kind, seed, w, minutes = a
    return play(RIVALS[name] if over is None else (lambda W, k: Lamplighter(W, k, **over)), kind, seed, w, minutes)


def table(rows, kind, w, minutes, seeds, pool):
    res = {}
    for name, over in rows:
        res[name] = pool.map(one, [(name, over, kind, s, w, minutes) for s in seeds], chunksize=4)
    print(f"  {'':34s} {'held d60':>9s} {'held d81':>9s} {'firm d81':>9s} {'finals d60':>10s} {'finals d81':>10s} {'minutes':>8s} {'on old':>7s} {'missed':>7s} {'met':>5s}")
    for name, xs in res.items():
        f = lambda k: mean(x[k] for x in xs)
        print(f"  {name:34s} {f('held'):9.0f} {f('held2'):9.0f} {f('firm2'):9.0f} {f('final'):10.2f} {f('final2'):10.2f} {f('minutes'):8.0f} {f('back')/f('minutes'):7.0%} {f('miss'):7.0%} {f('met'):5.0f}")
    return res


OURS = {'ours': {}}
PARTS = {
    'ours, no credit for skills inside': dict(graph=False),
    'ours, target takes all the blame': dict(blame=False),
    'ours, no twins side by side': dict(twin_gain=0),
    'ours, no way in (road from start)': dict(probes=0),
    'ours, first lesson graded Good': dict(s0=3.9221),
    'ours, learns a shift per player': dict(eta=.08),
    'ours, more new things (price .5)': dict(price=.5),
}
BENT = {
    'using a skill inside a bigger job teaches nothing': dict(embedded=0.),
    'it teaches less than half as much': dict(embedded=.3),
    'the game names the broken skill only 4 times in 10': dict(diagnosis=.4),
    'nobody ever mixes anything up': dict(mix_share=0., mix=0.),
    'both forget much faster': dict(tau=.10),
    'both forget much slower': dict(tau=-.10),
    'they play 1 evening in 3': dict(play=.33),
    'a third of our skill map is wrong': dict(map_error=.33),
}


def against(res, a, b, key='final2'):
    d = [x[key] - y[key] for x, y in zip(res[a], res[b])]
    return f"{a} minus {b}: {mean(d):+.2f} finals (standard error {stdev(d) / len(d) ** .5:.2f}), ahead for {mean(x > 0 for x in d):.0%} of players"


if __name__ == '__main__':
    quick = '--quick' in sys.argv; began = time.time()
    print('held = sum of the chances that each skill works (rewards knowing a little of a lot)\nfirm = skills that work at least 8 times in 10 (what the client asked for)\n'
          f'finals = sum of the chances of passing the {sum((n + DISTRICT // 2 - 1) // DISTRICT for _, n in COURSES[1:])} finals, each {FINAL_SKILLS} skills of one street, at most {FINAL_SLACK} broken\n'
          'd60 = the last evening, d81 = three weeks later without playing. "on old" = share of minutes on things met before')
    n, m = (12, 6) if quick else (100, 40)
    with Pool() as pool:
        for kind in ('newcomer', 'student'):
            print(f'\n== {kind}, 60 minutes an evening, 7 evenings in 10, {n} players')
            res = table([(x, None) for x in RIVALS] + [(k, v) for k, v in {**OURS, **PARTS}.items()], kind, WORLD, 60, range(10000, 10000 + n), pool)
            for b in ('FSRS-7 at 85%', 'FSRS-7 at 90%', 'fixed 1-3-7-14-28', 'design today (2-5-12, 3 a night)'): print('  ', against(res, 'ours', b))
        print('\n== what an evening of 60 minutes looks like with ours')
        for kind in ('newcomer', 'student'):
            xs = pool.map(one, [('ours', {}, kind, s, WORLD, 60) for s in range(40000, 40000 + m)])
            per = lambda k: sum(x[k] for x in xs) / sum(x['nights'] for x in xs)
            print(f" {kind}: {per('new'):.1f} new skills and {per('old'):.1f} jobs about old ones. Days between visits, for skills met before day 25:")
            for i in range(6):
                g = sorted(d[i] for x in xs for d in x['gaps'] if len(d) > i); every = sum(1 for x in xs for d in x['gaps'])
                print(f"   return {i + 1}: happened for {len(g) / every:.0%}, middle half {g[len(g) // 4]} to {g[len(g) * 3 // 4]} days, median {median(g)}")
        print('\n== fewer or more minutes an evening')
        for mins in (30, 40, 50, 90):
            for kind in ('newcomer', 'student'):
                print(f' {kind}, {mins} minutes'); table([('FSRS-7 at 90%', None), ('FSRS-7 at 85%', None), ('ours', {})], kind, WORLD, mins, range(20000, 20000 + m), pool)
        print('\n== worlds bent against us')
        for what, bend in BENT.items():
            for kind in ('newcomer', 'student'):
                print(f' {what} ({kind})')
                res = table([('fixed 1-3-7-14-28', None), ('FSRS-7 at 90%', None), ('FSRS-7 at 85%', None), ('ours', {})], kind, {**WORLD, **bend}, 60, range(30000, 30000 + m), pool)
                for b in ('FSRS-7 at 85%', 'FSRS-7 at 90%'): print('  ', against(res, 'ours', b), '|', against(res, 'ours', b, 'firm2').replace('finals', 'firm skills'))
    print(f'\n{time.time() - began:.0f} seconds')
