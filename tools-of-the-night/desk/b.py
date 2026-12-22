def patience(left, right, tries):
    for f in tries:
        total = 0
        for i in range(len(left)):
            total += left[i] * f ** i
        if total > right[0]:
            return f
