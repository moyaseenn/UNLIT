# Model answers for the CS 066 lessons, written by hand.
#
# Each block starts with a marker line, "#@ <skill>/<step>", and runs to the
# next marker. tools/deck/extract.mjs uses a block in place of the answer the
# old game stored, which was often right but hard to read. The fresh version of
# a step (five places later) is built from the same block with its new names.
#
# Style: the shape each lesson teaches, one thing per line, whole words for
# names. The structure lessons check how the work is done, so those answers
# follow the named technique.

#@ 66-json/0
import json

def gate(text):
    data = json.loads(text)
    return data.get("gate", "unknown")

#@ 66-json/1
import json

def ready(text):
    names = []
    for flight in json.loads(text):
        if flight["ready"]:
            names.append(flight["name"])
    return names

#@ 66-json/2
import json

def board(text):
    counts = {}
    for gate, count in json.loads(text)["updates"]:
        if count is None:
            counts.pop(gate, None)
        else:
            counts[gate] = count
    return counts

#@ 66-json/3
import json

def playlist(text):
    totals = {}
    for song in json.loads(text)["songs"]:
        artist = song["artist"]
        totals[artist] = totals.get(artist, 0) + song["seconds"]
    return totals

#@ 66-functional/4
def catalog(prices, discount):
    return [price - discount for price in prices if price >= discount]

#@ 66-stacks/0
def undo(route, n):
    left = route[:]
    undone = []
    while left and len(undone) < n:
        undone.append(left.pop())
    return undone

#@ 66-stacks/1
def route(events):
    stops = []
    for event in events:
        if event == "UNDO":
            if stops:
                stops.pop()
        else:
            stops.append(event)
    return stops

#@ 66-stacks/4
def trunk(bottom_up, count):
    left = bottom_up[:]
    while count > 0 and left:
        left.pop()
        count -= 1
    return left

#@ 66-queues/0
from collections import deque

def served(events):
    waiting = deque()
    names = []
    for event in events:
        if event == "GO":
            if waiting:
                names.append(waiting.popleft())
        else:
            waiting.append(event)
    return names

#@ 66-queues/1
from collections import deque

def rejected(events, limit):
    waiting = deque()
    names = []
    for event in events:
        if event == "GO":
            if waiting:
                waiting.popleft()
        elif len(waiting) < limit:
            waiting.append(event)
        else:
            names.append(event)
    return names

#@ 66-queues/3
from collections import deque

def mic(names, turns):
    line = deque(names)
    for turn in range(1, turns + 1):
        if not line:
            return []
        person = line.popleft()
        if turn % 3 != 0:
            line.append(person)
    return list(line)

#@ 66-queues/4
from collections import deque

def bakery(events):
    waiting = deque()
    for event in events:
        if event == "NEXT":
            if waiting:
                waiting.popleft()
        else:
            waiting.append(event)
    return list(waiting)

#@ 66-memo/4
def routes(n, closed, memo):
    if n < 0 or n in closed:
        return 0
    if n == 0:
        return 1
    if n not in memo:
        memo[n] = routes(n - 1, closed, memo) + routes(n - 2, closed, memo)
    return memo[n]

#@ 66-sorts/3
def by_time(row):
    return row["time"]

def ranking(rows):
    names = []
    for row in sorted(rows, key=by_time):
        names.append(row["name"])
    return names

#@ 66-quick/0
def group(times, pivot):
    before = []
    equal = []
    after = []
    for time in times:
        if time < pivot:
            before.append(time)
        elif time == pivot:
            equal.append(time)
        else:
            after.append(time)
    return [before, equal, after]

#@ 66-quick/2
def quick_sort(row):
    if len(row) < 2:
        return [row, []]
    pivot = row[0]
    low = [x for x in row if x < pivot]
    ties = [x for x in row if x == pivot]
    high = [x for x in row if x > pivot]
    left, left_pivots = quick_sort(low)
    right, right_pivots = quick_sort(high)
    return [left + ties + right, [pivot] + left_pivots + right_pivots]

#@ 66-heap/1
class BinaryHeap:
    def __init__(self):
        self._heap = []

    def _perc_up(self, i):
        heap = self._heap
        while i > 0:
            parent = (i - 1) // 2
            if heap[parent] <= heap[i]:
                break
            heap[parent], heap[i] = heap[i], heap[parent]
            i = parent

    def insert(self, item):
        self._heap.append(item)
        self._perc_up(len(self._heap) - 1)

#@ 66-heap/2
class BinaryHeap:
    def __init__(self):
        self._heap = []

    def _get_min_child(self, i):
        heap = self._heap
        left = 2 * i + 1
        right = left + 1
        if left >= len(heap):
            return None
        if right < len(heap) and heap[right] < heap[left]:
            return right
        return left

    def _perc_down(self, i):
        heap = self._heap
        child = self._get_min_child(i)
        while child is not None and heap[child] < heap[i]:
            heap[i], heap[child] = heap[child], heap[i]
            i = child
            child = self._get_min_child(i)

    def delete(self):
        if not self._heap:
            return None
        first = self._heap[0]
        last = self._heap.pop()
        if self._heap:
            self._heap[0] = last
            self._perc_down(0)
        return first

#@ 66-heap/3
class BinaryHeap:
    def __init__(self):
        self._heap = []

    def heapify(self, values):
        self._heap = values[:]
        heap = self._heap
        for i in range(len(heap) // 2 - 1, -1, -1):
            while 2 * i + 1 < len(heap):
                child = 2 * i + 1
                if child + 1 < len(heap) and heap[child + 1] < heap[child]:
                    child += 1
                if heap[i] <= heap[child]:
                    break
                heap[child], heap[i] = heap[i], heap[child]
                i = child

#@ 66-heap/4
class BinaryHeap:
    def __init__(self):
        self._heap = []

    def change(self, i, rank):
        heap = self._heap
        before = heap[i]
        heap[i] = rank
        while i > 0 and heap[i] < heap[(i - 1) // 2]:
            parent = (i - 1) // 2
            heap[parent], heap[i] = heap[i], heap[parent]
            i = parent
        while 2 * i + 1 < len(heap):
            child = 2 * i + 1
            if child + 1 < len(heap) and heap[child + 1] < heap[child]:
                child += 1
            if heap[i] <= heap[child]:
                break
            heap[child], heap[i] = heap[i], heap[child]
            i = child
        return before

#@ 66-network/2
class Graph:
    def __init__(self):
        self.vertices = {}

    def add_edge(self, from_vert, to_vert, weight=0):
        for key in [from_vert, to_vert]:
            if key not in self.vertices:
                self.vertices[key] = Vertex(key)
        start = self.vertices[from_vert]
        end = self.vertices[to_vert]
        start.set_neighbor(end, weight)

#@ 66-network/3
def ticket(fares, path):
    cost = {}
    for start, end, price in fares:
        cost[(start, end)] = price
    total = 0
    for i in range(1, len(path)):
        leg = (path[i - 1], path[i])
        if leg not in cost:
            return None
        total += cost[leg]
    return total

#@ 66-dfs/4
def tour(doors, colors, start):
    seen = set()
    found = []

    def visit(room):
        if room in seen:
            return
        seen.add(room)
        found.append(colors[room])
        for door in doors[room]:
            visit(door)

    visit(start)
    return found

#@ 66-parallel/2
def delays(waves):
    elapsed = 0
    idle = 0
    for wave in waves:
        longest = max(wave, default=0)
        elapsed += longest
        for time in wave:
            idle += longest - time
    return [elapsed, idle]

#@ 66-dijkstra/2
import heapq

def dijkstra(roads, start):
    dist = [None] * len(roads)
    dist[start] = 0
    waiting = [(0, start)]
    order = []
    while waiting:
        cost, stop = heapq.heappop(waiting)
        if cost != dist[stop]:
            continue
        order.append(stop)
        for other, road in roads[stop]:
            total = cost + road
            if dist[other] is None or total < dist[other]:
                dist[other] = total
                heapq.heappush(waiting, (total, other))
    return [dist, order]

#@ 66-dijkstra/3
import heapq

def route(roads, start, end):
    dist = [None] * len(roads)
    dist[start] = 0
    prior = {}
    waiting = [(0, start)]
    while waiting:
        cost, stop = heapq.heappop(waiting)
        if cost != dist[stop]:
            continue
        for other, road in roads[stop]:
            total = cost + road
            if dist[other] is None or total < dist[other]:
                dist[other] = total
                prior[other] = stop
                heapq.heappush(waiting, (total, other))
    if dist[end] is None:
        return [None, []]
    path = [end]
    while path[-1] != start:
        path.append(prior[path[-1]])
    path.reverse()
    return [dist[end], path]

#@ 66-dijkstra/4
import heapq

def deliver(roads, depot, limit):
    for row in roads:
        for stop, minutes in row:
            if minutes < 0:
                return None
    dist = {depot: 0}
    waiting = [(0, depot)]
    while waiting:
        spent, stop = heapq.heappop(waiting)
        if spent != dist[stop]:
            continue
        for other, minutes in roads[stop]:
            total = spent + minutes
            if total <= limit and (other not in dist or total < dist[other]):
                dist[other] = total
                heapq.heappush(waiting, (total, other))
    return sorted([stop for stop in dist if stop != depot])
