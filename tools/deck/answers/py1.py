# Model answers for the CS 065 lessons, written by hand.
#
# Each block starts with a marker line, "#@ <skill>/<step>", and runs to the
# next marker. tools/deck/extract.mjs uses a block in place of the answer the
# old game stored, which was often right but hard to read. The fresh version of
# a step (five places later) is built from the same block with its new names.
#
# Style: only what the lessons have taught by then, one thing per line, whole
# words for names.

#@ 65-strings/3
print(city)
print("DELIVERED")

#@ 65-conversion/3
total = int(count) * int(weight)
print(str(total) + "kg")

#@ 65-conditions/3
if cancelled:
    print("CLOSED")
elif seats == 0:
    print("FULL")
else:
    print("BOOK")

#@ 65-loops/1
count = 0
for reading in visibility:
    if reading < minimum:
        count += 1
print(count)

#@ 65-loops/2
total = 0
for post in range(1, last + 1, 2):
    total += post
print(total)

#@ 65-loops/3
overtime = 0
for day in hours:
    if day > limit:
        overtime += day - limit
print(overtime)

#@ 65-loops/4
total = opening
for tip in tips:
    if tip > 0:
        total += tip
print(total)

#@ 65-text/3
def initials(name):
    letters = ""
    for word in name.split():
        letters += word[0].upper()
    return letters

#@ 65-tuples/3
def position(moves):
    x = 0
    y = 0
    for dx, dy in moves:
        x += dx
        y += dy
    return (x, y)

#@ 65-grids/2
def outage(grid):
    for row in range(len(grid)):
        for column in range(len(grid[row])):
            if grid[row][column] == 0:
                return [row, column]
    return []

#@ 65-records/1
def total(text, depot):
    amount = 0
    for line in text.splitlines():
        if line:
            name, count = line.split(",")
            if name == depot:
                amount += int(count)
    return amount

#@ 65-records/2
def report(rows):
    lines = []
    for name, count in rows:
        lines.append(name + "," + str(count))
    return "\n".join(lines)

#@ 65-records/3
def roster(text):
    names = []
    for line in text.splitlines():
        if line:
            last, first = line.split(",")
            names.append(first + " " + last)
    return "\n".join(names)

#@ 65-format/2
def clock(start, delta):
    minutes = (start + delta) % 1440
    return f"{minutes // 60:02d}:{minutes % 60:02d}"

#@ 65-history/2
def versions(base, events):
    local = base
    hosted = base
    for event in events:
        if event == "COMMIT":
            local += 1
        else:
            hosted = local
    return [local, hosted]

#@ 65-history/3
def pending(events):
    count = 0
    for event in events:
        if event == "COMMIT":
            count += 1
        else:
            count = 0
    return count

#@ 65-errors/1
def rescue(fields):
    numbers = []
    for field in fields:
        try:
            numbers.append(int(field))
        except ValueError:
            continue
    return numbers

#@ 65-errors/3
def groups(total, size):
    try:
        items = int(total)
        group = int(size)
    except ValueError:
        return None
    if items < 0 or group <= 0:
        return None
    return items // group

#@ 65-strings/5
print("SKY")

#@ 65-strings/6
print("UP")
print("AWAY")

#@ 65-strings/7
print(platform)

#@ 65-strings/8
print(band)
print("ENCORE")

#@ 65-strings/9
print("WEATHER")
print(forecast)

#@ 65-strings/10
print("TRAIL")

#@ 65-strings/11
print("PINE")
print("LAKE")

#@ 65-strings/12
print(station)

#@ 65-strings/13
print(station)
print("RAIN")

#@ 65-strings/14
print("STATION")
print(station)
