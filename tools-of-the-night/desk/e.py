def two(n):
    return n[:2]
calls = [6, 1, 4, 3]
for n in sorted(two(calls)):
    dark(n)
for n in two(sorted(calls)):
    dark(n)
