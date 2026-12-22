def keep(old, new):
    a = old[0][1] / old[0][0] if old[0][0] else 0
    b = new[0][1] / new[0][0] if new[0][0] else 0
    return "NEW" if b < a else "OLD"
