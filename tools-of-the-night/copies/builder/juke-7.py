def clock(seconds):
    return f"{seconds // 60}:{seconds % 60:02d}"

def line(place, name, seconds):
    return f"{place:2d}  {clock(seconds)}  {name}"

def show(songs):
    place = 1
    total = 0
    last = ""
    for name, seconds in songs:
        star = ""
        if name == last:
            star = " *"
        print(line(place, name, seconds) + star)
        place = place + 1
        total = total + seconds
        last = name
    print("All of it:", clock(total))

def find(songs, piece):
    found = 0
    place = 1
    for name, seconds in songs:
        if piece.strip().lower() in name.lower():
            print(line(place, name, seconds))
            found = found + 1
        place = place + 1
    if found == 0:
        print("NOT HERE")

def add(songs):
    name = input().strip()
    seconds = int(input())
    while seconds <= 0:
        seconds = int(input())
    songs.append((name, seconds))

def where(songs, wanted):
    places = []
    place = 0
    for name, seconds in songs:
        if name.lower() == wanted.strip().lower():
            places.append(place)
        place = place + 1
    if places == []:
        return -1
    if len(places) == 1:
        return places[0]
    print("It is there", len(places), "times. Which place?")
    return int(input()) - 1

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
        elif word == "sort":
            before.append(songs.copy())
            songs.sort()
        elif word == "find":
            find(songs, input())
        elif word == "undo":
            if before == []:
                print("There is nothing left to undo.")
            else:
                songs = before.pop()
        else:
            print("I do not know that word.")

listen(songs)