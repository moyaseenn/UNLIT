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

def add(songs):
    name = input().strip()
    seconds = int(input())
    while seconds <= 0:
        seconds = int(input())
    songs.append((name, seconds))

def where(songs, wanted):
    place = 0
    for name, seconds in songs:
        if name.lower() == wanted.strip().lower():
            return place
        place = place + 1
    return -1

def drop(songs, before):
    place = where(songs, input())
    if place == -1:
        print("NOT HERE")
    else:
        before.append(songs.copy())
        songs.pop(place)

def first(songs, before):
    place = where(songs, input())
    if place == -1:
        print("NOT HERE")
    else:
        before.append(songs.copy())
        song = songs.pop(place)
        songs.insert(0, song)

def listen(songs):
    before = []
    while True:
        word = input().strip().lower()
        if word == "show":
            show(songs)
        elif word == "stop":
            break
        elif word == "add":
            before.append(songs.copy())
            add(songs)
        elif word == "drop":
            drop(songs, before)
        elif word == "first":
            first(songs, before)
        elif word == "undo":
            if before == []:
                print("There is nothing left to undo.")
            else:
                songs = before.pop()
        else:
            print("I do not know that word.")

listen(songs)