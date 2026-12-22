def clock(seconds):
    return f"{seconds // 60}:{seconds % 60:02d}"

def show(songs):
    place = 1
    total = 0
    for name, seconds in songs:
        print(f"{place:2d}  {clock(seconds)}  {name}")
        place = place + 1
        total = total + seconds
    print("All of it:", clock(total))

show(songs)