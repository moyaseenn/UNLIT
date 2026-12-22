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

def answer(guess, said):
    word = "LOWER"
    if guess < secret:
        word = "HIGHER"
    if said % 3 == 0:
        if word == "HIGHER":
            word = "LOWER"
        else:
            word = "HIGHER"
    print(word, lights(far(guess)))

def spell(word):
    for letter in word:
        print(letter, end=" ")
    print()

def goodbye(number):
    for n in range(3, 0, -1):
        print(n)
    print(number // 10, "tens and", number % 10)

left = 7
last = 0
said = 0
while left > 0:
    guess = int(input())
    if guess == 0:
        break
    said = said + 1
    if guess == secret:
        break
    if guess == last:
        print("SULK")
        left = left - 2
    else:
        answer(guess, said)
        left = left - 1
    last = guess

if guess == secret:
    print("OPEN", said)
    spell(word)
else:
    print("SHUT")
    goodbye(secret)