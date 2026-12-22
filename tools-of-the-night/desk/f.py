def weighted(rows):
    s = [1 / d for d, m in rows]
    return sum(m / d for d, m in rows) / sum(s)
