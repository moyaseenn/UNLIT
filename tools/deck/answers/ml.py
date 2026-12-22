# Model answers for the machine learning lessons, written by hand.
#
# Each block starts with a marker line, "#@ <skill>/<step>", and runs to the
# next marker. tools/deck/extract.mjs uses a block in place of the answer the
# old game stored, which was often right but hard to read. The fresh version of
# a step (five places later) is built from the same block with its new names.
#
# Dot products are written as loops, the way the lessons walk through them.

#@ ml-nearest/1
def nearest(train, point):
    best = None
    answer = None
    for x, y, label in train:
        distance = (x - point[0]) ** 2 + (y - point[1]) ** 2
        if best is None or distance < best:
            best = distance
            answer = label
    return answer

#@ ml-nearest/3
def calibrated(rows, point, scales):
    best = None
    answer = None
    for x, y, label in rows:
        across = (x - point[0]) / scales[0]
        up = (y - point[1]) / scales[1]
        distance = across ** 2 + up ** 2
        if best is None or distance < best:
            best = distance
            answer = label
    return answer

#@ ml-nearest/4
def nearby(a, b, radius):
    total = 0
    for x, y in zip(a, b):
        total += (x - y) ** 2
    return total <= radius ** 2

#@ ml-estimate/0
def estimate(train, x, k):
    ranked = sorted(train, key=lambda row: abs(row[0] - x))
    minutes = [row[1] for row in ranked[:k]]
    return sum(minutes) / k

#@ ml-estimate/1
def weighted(rows):
    total = 0
    weights = 0
    for distance, minutes in rows:
        weight = 1 / distance
        total += weight * minutes
        weights += weight
    return total / weights

#@ ml-estimate/4
def rent(leases, area, count):
    if not leases:
        return None
    ranked = sorted(leases, key=lambda lease: abs(lease[1] - area))
    prices = [lease[0] for lease in ranked[:count]]
    return sum(prices) / len(prices)

#@ ml-error/0
def mae(actual, guesses):
    if not actual:
        return None
    misses = [abs(a - g) for a, g in zip(actual, guesses)]
    return sum(misses) / len(misses)

#@ ml-error/1
def mse(rows):
    if not rows:
        return None
    squares = [(guess - actual) ** 2 for actual, guess in rows]
    return sum(squares) / len(rows)

#@ ml-error/3
def weighted_error(rows):
    total = 0
    parcels = 0
    for actual, predicted, count in rows:
        total += abs(actual - predicted) * count
        parcels += count
    if parcels == 0:
        return None
    return total / parcels

#@ ml-error/4
def timing(notes):
    gaps = []
    for planned, played in notes:
        if played is not None:
            gaps.append(abs(played - planned))
    if not gaps:
        return None
    return sum(gaps) / len(gaps)

#@ ml-alert/0
def alerts(scores, cutoff):
    flagged = []
    for i, score in enumerate(scores):
        if score >= cutoff:
            flagged.append(i)
    return flagged

#@ ml-alert/1
def counts(rows):
    hits = rows.count([1, 1])
    false_alarms = rows.count([0, 1])
    misses = rows.count([1, 0])
    quiet = rows.count([0, 0])
    return [hits, false_alarms, misses, quiet]

#@ ml-forest/0
def hard(votes):
    if not votes:
        return None
    if votes.count(1) > votes.count(0):
        return 1
    return 0

#@ ml-forest/1
def soft(probs):
    if not probs:
        return None
    if sum(probs) / len(probs) >= 0.5:
        return 1
    return 0

#@ ml-forest/2
def forest(trees, winds):
    result = []
    for wind in winds:
        total = 0
        for cut, left, right in trees:
            if wind <= cut:
                total += left
            else:
                total += right
        result.append(total / len(trees))
    return result

#@ ml-forest/4
def consensus(tags):
    day = tags.count("day")
    night = tags.count("night")
    if day > night:
        return "day"
    if night > day:
        return "night"
    return None

#@ ml-cluster/0
def center(points):
    if not points:
        return None
    xs = [x for x, y in points]
    ys = [y for x, y in points]
    return [sum(xs) / len(xs), sum(ys) / len(ys)]

#@ ml-cluster/4
def meeting(rows, group):
    easts = []
    norths = []
    for name, east, north in rows:
        if name == group:
            easts.append(east)
            norths.append(north)
    if not easts:
        return None
    return [sum(easts) / len(easts), sum(norths) / len(norths)]

#@ ml-linear/0
def dot(a, b):
    total = 0
    for x, y in zip(a, b):
        total += x * y
    return total

#@ ml-linear/1
def times(rows, w, b):
    result = []
    for row in rows:
        total = b
        for x, weight in zip(row, w):
            total += x * weight
        result.append(total)
    return result

#@ ml-linear/2
def project(point, center, axis):
    total = 0
    for x, c, a in zip(point, center, axis):
        total += (x - c) * a
    return total

#@ ml-linear/3
def winner(x, models):
    best = None
    answer = None
    for name, weights, bias in models:
        score = bias
        for feature, weight in zip(x, weights):
            score += feature * weight
        if best is None or score > best:
            best = score
            answer = name
    return answer

#@ ml-perceptron/0
def classify(x, w, b):
    score = b
    for feature, weight in zip(x, w):
        score += feature * weight
    if score >= 0:
        return 1
    return -1

#@ ml-perceptron/1
def correct(w, b, x, y):
    guess = -1
    if w * x + b >= 0:
        guess = 1
    if guess != y:
        w += y * x
        b += y
    return [w, b]

#@ ml-perceptron/2
def epoch(rows):
    w = b = mistakes = 0
    for x, y in rows:
        guess = -1
        if w * x + b >= 0:
            guess = 1
        if guess != y:
            w += y * x
            b += y
            mistakes += 1
    return [w, b, mistakes]

#@ ml-perceptron/3
def passes(rows, cap):
    w = b = passes_run = 0
    while passes_run < cap:
        passes_run += 1
        clean = True
        for x, y in rows:
            guess = -1
            if w * x + b >= 0:
                guess = 1
            if guess != y:
                w += y * x
                b += y
                clean = False
        if clean:
            break
    return [passes_run, w, b]

#@ ml-perceptron/4
def priority(readings, weights, offset):
    score = offset
    for reading, weight in zip(readings, weights):
        score += reading * weight
    if score > 0:
        return "urgent"
    return "routine"

#@ ml-fit/0
def gradient(w, b, x, y):
    error = w * x + b - y
    return [error * x, error]

#@ ml-fit/1
def update(w, b, rows, rate):
    w_slope = 0
    b_slope = 0
    for x, y in rows:
        error = w * x + b - y
        w_slope += error * x
        b_slope += error
    count = len(rows)
    return [w - rate * w_slope / count, b - rate * b_slope / count]

#@ ml-fit/2
def fit(rows, rate, steps, query):
    w = b = 0
    for _ in range(steps):
        w_slope = 0
        b_slope = 0
        for x, y in rows:
            e = w * x + b - y
            w_slope += e * x
            b_slope += e
        w -= rate * w_slope / len(rows)
        b -= rate * b_slope / len(rows)
    return [w, b, w * query + b]

#@ ml-fit/3
def loss(rows, w, b):
    total = 0
    for x, y in rows:
        total += (w * x + b - y) ** 2 / 2
    return total / len(rows)

def slope(rows, w, b, h):
    after = loss(rows, w + h, b)
    before = loss(rows, w - h, b)
    return (after - before) / (2 * h)

#@ ml-fit/4
def ink_slopes(pages, ink, weight, bias):
    error = weight * pages + bias - ink
    return [error, error * pages]

#@ ml-hidden/0
def neuron(x, w, b):
    score = b
    for value, weight in zip(x, w):
        score += value * weight
    return max(0, score)

#@ ml-hidden/1
def layer(x, weights, biases):
    outputs = []
    for row, bias in zip(weights, biases):
        score = bias
        for value, weight in zip(x, row):
            score += value * weight
        outputs.append(max(0, score))
    return outputs

#@ ml-hidden/2
def backward(x, w, v, y):
    h = max(0, w * x)
    error = v * h - y
    dv = error * h
    dw = 0
    if w * x > 0:
        dw = error * v * x
    return [dw, dv]

#@ ml-hidden/3
def network(x, hidden, bias):
    total = bias
    for w, b, v in hidden:
        h = max(0, w * x + b)
        total += v * h
    return total

#@ ml-hidden/4
def glow(inputs, weights, threshold):
    score = -threshold
    for value, weight in zip(inputs, weights):
        score += value * weight
    return max(0, score)

#@ ml-filter/0
def edges(signal):
    changes = []
    for i in range(1, len(signal)):
        changes.append(signal[i] - signal[i - 1])
    return changes

#@ ml-filter/1
def scan(signal, kernel, stride):
    size = len(kernel)
    scores = []
    for start in range(0, len(signal) - size + 1, stride):
        window = signal[start:start + size]
        total = 0
        for reading, weight in zip(window, kernel):
            total += reading * weight
        scores.append(total)
    return scores

#@ ml-filter/2
def clouds(grid):
    if len(grid) < 2 or len(grid[0]) < 2:
        return []
    result = []
    for top, bottom in zip(grid, grid[1:]):
        row = []
        for j in range(len(top) - 1):
            above = top[j] + top[j + 1]
            below = bottom[j] + bottom[j + 1]
            row.append(above - below)
        result.append(row)
    return result

#@ ml-filter/3
def pool_edges(signal):
    edges = []
    for i in range(1, len(signal)):
        edges.append(signal[i] - signal[i - 1])
    strongest = []
    for i in range(0, len(edges) - 1, 2):
        strongest.append(max(edges[i], edges[i + 1]))
    return strongest

#@ ml-filter/4
def smooth(samples):
    result = []
    for i in range(1, len(samples) - 1):
        sides = 0.25 * samples[i - 1] + 0.25 * samples[i + 1]
        result.append(sides + 0.5 * samples[i])
    return result

#@ ml-sequence/0
def encode(vocab, token):
    code = []
    for word in vocab:
        if word == token:
            code.append(1)
        else:
            code.append(0)
    return code

#@ ml-sequence/1
def states(signals, carry):
    h = 0
    history = []
    for x in signals:
        h = max(0, x + carry * h)
        history.append(h)
    return history

#@ ml-sequence/2
def tune_output(signals, carry, w, y, rate):
    h = 0
    for x in signals:
        h = max(0, x + carry * h)
    slope = (w * h - y) * h
    w -= rate * slope
    return [h, w, w * h]

#@ ml-sequence/3
def journeys(stream, carry):
    result = []
    h = 0
    count = 0
    for x in stream:
        if x is None:
            if count > 0:
                result.append(h)
            h = 0
            count = 0
        else:
            h = max(0, x + carry * h)
            count += 1
    if count > 0:
        result.append(h)
    return result

#@ ml-sequence/4
def beat_codes(sounds, beats):
    codes = []
    for beat in beats:
        code = []
        for name in sounds:
            if name == beat:
                code.append(1)
            else:
                code.append(0)
        codes.append(code)
    return codes

#@ ml-attention/0
def mix(weights, values):
    total = 0
    for weight, value in zip(weights, values):
        total += weight * value
    return total

#@ ml-attention/1
import math

def softmax(scores):
    top = max(scores)
    amounts = [math.exp(score - top) for score in scores]
    total = sum(amounts)
    return [amount / total for amount in amounts]

#@ ml-attention/2
def attend(tokens, i):
    import math
    query = tokens[i][0]
    seen = tokens[:i + 1]
    top = max([query * key for key, value in seen])
    total = 0
    weights = 0
    for key, value in seen:
        weight = math.exp(query * key - top)
        total += weight * value
        weights += weight
    return total / weights

#@ ml-attention/3
import math

def masked(rows):
    kept = []
    for score, value, available in rows:
        if available:
            kept.append([score, value])
    if not kept:
        return None
    top = max([score for score, value in kept])
    total = 0
    weights = 0
    for score, value in kept:
        weight = math.exp(score - top)
        total += weight * value
        weights += weight
    return total / weights

#@ ml-attention/4
def paint(mixes):
    total_red = 0
    total_blue = 0
    for share, red, blue in mixes:
        total_red += share * red
        total_blue += share * blue
    return [total_red, total_blue]

#@ ml-final/0
def benchmark(train, test):
    guess = 0
    if train.count(1) > train.count(0):
        guess = 1
    return [guess, test.count(guess)]

#@ ml-final/1
def select(train, valid):
    ones = 0
    for wind, delay in train:
        ones += delay
    base = 0
    if ones > len(train) - ones:
        base = 1
    base_misses = 0
    near_misses = 0
    for wind, delay in valid:
        best = train[0]
        for row in train:
            if abs(row[0] - wind) < abs(best[0] - wind):
                best = row
        if best[1] != delay:
            near_misses += 1
        if base != delay:
            base_misses += 1
    if near_misses < base_misses:
        return "near"
    return "base"

#@ ml-final/2
def guess(train, x, k):
    rows = sorted(train, key=lambda r: abs(r[0] - x))
    chosen = rows[:k] if k else rows
    votes = sum(y for _, y in chosen)
    return int(2 * votes > len(chosen))

def misses(train, rows, k):
    count = 0
    for wind, delay in rows:
        if guess(train, wind, k) != delay:
            count += 1
    return count

def trial(train, valid, test):
    best = 0
    fewest = misses(train, valid, 0)
    for k in [1, 3]:
        count = misses(train, valid, k)
        if count < fewest:
            fewest = count
            best = k
    return [best, fewest, misses(train, test, best)]
