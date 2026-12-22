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

def listen(songs):
    while True:
        word = input().strip().lower()
        if word == "show":
            show(songs)
        elif word == "stop":
            break
        else:
            print("I do not know that word.")

listen(songs)