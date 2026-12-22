def far(guess):
    if guess > secret:
        return guess - secret
    return secret - guess

def lights(away):
    dark = (away + 9) // 10
    row = ""
    for n in range(10 - dark):
        row = row + "*"
    return row

def answer(guess):
    if guess < secret:
        print("HIGHER", lights(far(guess)))
    else:
        print("LOWER", lights(far(guess)))

left = 7
while left > 0:
    guess = int(input())
    left = left - 1
    if guess == secret:
        print("OPEN")
        break
    answer(guess)

if guess != secret:
    print("SHUT")