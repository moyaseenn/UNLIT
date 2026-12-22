cd /Users/yaseenmo/Developer/unlit
printf 'def report(days):\n    return [days[0], max(days)]\n' | node tools/words/try.mts 65-workshop floor2 -
printf 'def report(days):\n    first = days[0]\n    days.sort()\n    return [first, days[-1]]\n' | node tools/words/try.mts 65-workshop floor2 -
printf 'def coats(tickets):\n    total = 0\n    for t in tickets:\n        try:\n            total += int(t[-1])\n        except ValueError:\n            continue\n    return total\n' | node tools/words/try.mts 65-errors return1 -
