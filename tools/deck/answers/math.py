# Model answers for the linear algebra lessons, written by hand.
#
# Each block starts with a marker line, "#@ <skill>/<step>", and runs to the
# next marker. tools/deck/extract.mjs uses a block in place of the answer the
# old game stored, which was often right but hard to read. The fresh version of
# a step (five places later) is built from the same block with its new names.
#
# Single letters are kept where they are the letters of the mathematics.

#@ math-vectors/2
def blend(a, u, b, v):
    return [a * x + b * y for x, y in zip(u, v)]

#@ math-vectors/3
def remaining(total, first):
    return [t - f for t, f in zip(total, first)]

#@ math-vectors/4
def merge(a, b):
    return [x + y for x, y in zip(a, b)]

#@ math-shape/1
def read(A, row, col):
    return A[row - 1][col - 1]

#@ math-systems/2
def family(p, q, t):
    x = q - p * t
    return [x, t]

#@ math-systems/4
def prices(total, books, pens, pen_cost):
    book_price = (total - pen_cost) / books
    pen_price = pen_cost / pens
    return [book_price, pen_price]

#@ math-spaces/3
def closed_example(u, v):
    x = u[0] + v[0]
    y = u[1] + v[1]
    return x == 0 or y == 0

#@ math-spaces/4
def balanced(weights, x):
    total = 0
    for weight, value in zip(weights, x):
        total += weight * value
    return total == 0

#@ math-rank/0
def rank(R):
    count = 0
    for row in R:
        if any(row):
            count += 1
    return count

#@ math-rank/1
def sizes(n, pivots):
    return [len(pivots), n - len(pivots)]

#@ math-rank/2
def basis(A, pivots):
    columns = []
    for j in pivots:
        columns.append([row[j] for row in A])
    return columns

#@ math-rank/3
def independent(R, n):
    rank = 0
    for row in R:
        if any(row):
            rank += 1
    return rank == n

#@ math-rank/4
def dimension(echelon):
    count = 0
    for row in echelon:
        if any(row):
            count += 1
    return count

#@ math-nullspace/1
def kernel_line(p, q):
    return [-p, -q, 1]

#@ math-nullspace/2
def kernel_basis(a, b):
    return [[-a, 1, 0], [-b, 0, 1]]

#@ math-nullspace/3
def shift(x, v, t):
    return [a + t * b for a, b in zip(x, v)]

#@ math-nullspace/4
def silent(M, signals):
    for row in M:
        total = sum([a * b for a, b in zip(row, signals)])
        if total != 0:
            return False
    return True

#@ math-reduction/0
def pick(A, start, col):
    for i in range(start, len(A)):
        if A[i][col] != 0:
            return i
    return -1

#@ math-reduction/4
def usable(A, j):
    for i, row in enumerate(A):
        if row[j] != 0:
            return i
    return -1

#@ math-eliminate/2
def particular(R, n):
    x = [0] * n
    for row in R:
        if any(row[:n]):
            pivot = row[:n].index(1)
            x[pivot] = row[n]
        elif row[n] != 0:
            return None
    return x

#@ math-eliminate/4
def isolate(equations, sensor):
    last = equations[-1]
    pivot_row = [x / last[sensor] for x in last]
    result = []
    for row in equations[:-1]:
        k = row[sensor]
        result.append([x - k * p for x, p in zip(row, pivot_row)])
    result.append(pivot_row)
    return result

#@ math-maps/0
def matrix(u, v):
    return [[x, y] for x, y in zip(u, v)]

#@ math-maps/3
def image(u, v, x, y):
    return [a * x + b * y for a, b in zip(u, v)]

#@ math-diagonal/0
def diagonal(values, x):
    return [k * number for k, number in zip(values, x)]

#@ math-diagonal/4
def channels(scales, color):
    return [scale * part for scale, part in zip(scales, color)]

#@ math-curves/0
def features(xs):
    return [[1, x, x * x] for x in xs]

#@ math-curves/1
def curve(coefs, xs):
    c, b, a = coefs
    return [c + b * x + a * x * x for x in xs]

#@ math-curves/2
def interpolate(left, center, right):
    b = (right - left) / 2
    a = (left + right) / 2 - center
    return [center, b, a]

#@ math-curves/3
def exact(pairs, coefs):
    c, b, a = coefs
    for x, y in pairs:
        if c + b * x + a * x * x != y:
            return False
    return True

#@ math-curves/4
def brake_rows(speeds):
    return [[s * s, s] for s in speeds]

#@ math-fourier/0
def cosine(y):
    return (y[0] - y[2]) / 2

#@ math-fourier/1
def decompose(y):
    a, b, c, d = y
    constant = (a + b + c + d) / 4
    cosine = (a - c) / 2
    sine = (b - d) / 2
    alternating = (a - b + c - d) / 4
    return [constant, cosine, sine, alternating]

#@ math-fourier/2
def rebuild(mean, cos, sin, alt):
    return [
        mean + cos + alt,
        mean + sin - alt,
        mean - cos + alt,
        mean - sin - alt,
    ]

#@ math-fourier/3
def smooth(y):
    wave = [1, -1, 1, -1]
    k = sum([a * b for a, b in zip(y, wave)]) / 4
    return [a - k * b for a, b in zip(y, wave)]

#@ math-fourier/4
def rhythm(y):
    return (y[1] - y[3]) / 2

#@ math-compress/0
def outer(u, v):
    grid = []
    for x in u:
        grid.append([x * y for y in v])
    return grid

#@ math-compress/2
def saving(rows, cols, k):
    return rows * cols - k * (rows + cols + 1)

#@ math-compress/3
def matches(A, u, v):
    grid = []
    for x in u:
        grid.append([x * y for y in v])
    return A == grid

#@ math-compress/4
def invoice(quantities, prices):
    table = []
    for quantity in quantities:
        table.append([quantity * price for price in prices])
    return table

#@ math-pca/0
def encode(point, mean, axis):
    score = 0
    for x, m, a in zip(point, mean, axis):
        score += (x - m) * a
    return score

#@ math-pca/1
def decode(score, mean, axis):
    return [m + score * a for m, a in zip(mean, axis)]

#@ math-pca/3
def lost(point, mean, axis):
    centered = [x - m for x, m in zip(point, mean)]
    score = sum([c * a for c, a in zip(centered, axis)])
    left = [c - score * a for c, a in zip(centered, axis)]
    return sum([d * d for d in left])

#@ math-pca/4
def shift(baseline, samples, direction):
    scores = []
    for sample in samples:
        score = 0
        for x, b, d in zip(sample, baseline, direction):
            score += (x - b) * d
        scores.append(score)
    return scores

#@ math-rates-of-change/1
def local(left, right, h):
    return (right - left) / (2 * h)

#@ math-rates-of-change/2
def derivative(a, b, c, x):
    return 2 * a * x + b

#@ math-rates-of-change/3
def cube(x, h):
    after = (x + h) ** 3
    before = (x - h) ** 3
    return (after - before) / (2 * h)

#@ math-descent/0
def step(value, slope, rate):
    return value - rate * slope

#@ math-descent/1
def update(w, target, rate):
    slope = 2 * (w - target)
    return w - rate * slope

#@ math-descent/2
def adjust(w, b, x, y, rate):
    error = w * x + b - y
    w_slope = 2 * error * x
    b_slope = 2 * error
    return [w - rate * w_slope, b - rate * b_slope]

#@ math-descent/3
def better(w, target, rate):
    slope = 2 * (w - target)
    new_w = w - rate * slope
    return (new_w - target) ** 2 < (w - target) ** 2

#@ math-descent/4
def tune(settings, slopes, rate):
    return [value - rate * slope for value, slope in zip(settings, slopes)]
