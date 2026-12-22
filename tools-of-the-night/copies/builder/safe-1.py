guess = int(input())
if guess == secret:
    print("OPEN")
elif guess < secret:
    print("HIGHER")
else:
    print("LOWER")