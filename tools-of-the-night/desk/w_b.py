def cheapest(lines, a, b):
    options = {}
    if b in lines[a]:
        options[lines[a][b]] = [a, b]
    for mid in lines[a]:
        if b in lines[mid]:
            options[lines[a][mid] + lines[mid][b]] = [a, mid, b]
    return options[min(options)] if options else []
