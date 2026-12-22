left = 7
while left > 0:
    guess = int(input())
    left = left - 1
    if guess == secret:
        print("OPEN")
        break
    elif guess < secret:
        print("HIGHER")
    else:
        print("LOWER")

if guess != secret:
    print("SHUT")