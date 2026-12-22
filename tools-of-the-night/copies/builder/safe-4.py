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
last = 0
while left > 0:
    guess = int(input())
    if guess == 0 or guess == secret:
        break
    if guess == last:
        print("SULK")
        left = left - 2
    else:
        answer(guess)
        left = left - 1
    last = guess

if guess == secret:
    print("OPEN")
else:
    print("SHUT")