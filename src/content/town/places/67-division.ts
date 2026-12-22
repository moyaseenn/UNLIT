import type { Place } from '../../town'

export const place: Place = {
  id: '67-division',
  name: 'The Weighbridge',
  kind: 'weighbridge',
  features: ['an iron plate in the road, big enough for a loaded cart', 'a hand as long as a man on a round dial, with no marks between the tonnes', 'a heap of leftovers by the door, sorted by size'],
  alive: 'the plate sinks a little when you step on it and the long hand jumps to the next whole number',
  gift: 'lift',
  owner: { name: 'Holt', look: { build: 'broad', head: 'helmet', extra: 'beard' }, habit: 'does not believe in halves' },
  idea: 'Divide whole numbers and keep the rest',
  arrive: 'Step on the plate. You weigh one. Everybody weighs one.',
  lit: 'Seven and a half. I said it. Tell nobody.',
  another: {
    code: 'int cargo = front + back - empty;\nSystem.out.println(cargo / 1000);\nSystem.out.println(cargo % 1000);\nSystem.out.println(cargo / 1000.0);',
    line: 4,
    says: 'One point in one number keeps the half. I always forgot where to put it.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'System.out.println(«             »);\nSystem.out.println(«             »);',
        checks: [
          { setup: 'int tonnes = 11;\nint cart = 4;', want: '2\n3' },
          { setup: 'int tonnes = 12;\nint cart = 4;', want: '3\n0' },
          { setup: 'int tonnes = 3;\nint cart = 5;', want: '0\n3' },
          { setup: 'int tonnes = 20;\nint cart = 6;', want: '3\n2' },
          { setup: 'int tonnes = 0;\nint cart = 7;', want: '0\n0' },
        ],
        answers: [
          'System.out.println(tonnes / cart);\nSystem.out.println(tonnes % cart);',
          'int full = tonnes / cart;\nSystem.out.println(full);\nSystem.out.println(tonnes - full * cart);',
        ],
        wrong: [
          { code: 'System.out.println(tonnes // cart);\nSystem.out.println(tonnes % cart);', slip: 'writes two slashes, and here all that follows them is a note' },
          { code: 'System.out.println(tonnes / cart)\nSystem.out.println(tonnes % cart)', slip: 'leaves the semicolon off, so the line never ends' },
          { code: 'System.out.println(tonnes % cart);\nSystem.out.println(tonnes / cart);', slip: 'puts the leftovers on top and the carts below' },
        ],
      },
      ask: 'A load of coal. Full carts only, please. I count wholes.',
      job: '`tonnes` came in and each cart takes `cart` tonnes. Show how many carts get full. On the next line, show the tonnes that stay in the yard.',
      given: { tonnes: 'coal on the plate', cart: 'what one cart takes' },
      opener: {
        kind: 'toy',
        code: 'int load = {{5|1..12}};\nint cart = {{2|2..5}};\nSystem.out.println("#".repeat(load / cart));\nSystem.out.println(load % cart);',
        goal: '###\n2',
        ask: 'Three full carts, and two tonnes left over.',
      },
      tell: ['Here I am told what everything is. `int` is a whole number.', 'Whole by whole makes a whole. What is over falls off, without a sound.'],
      scrap: {
        code: 'int eggs = 17;\nint box = 6;\nSystem.out.println(eggs / box);\nSystem.out.println(eggs % box);',
        notes: [
          'In Saltwick I needed two slashes for this. Here one does it, and two make a note nobody reads.',
          '`/` counts the full ones, `%` says what is over. Every line ends with a semicolon or nothing runs.',
          'System.out.println(___ / ___);\nSystem.out.println(___ % ___);',
        ],
      },
      deep: '`System.out.println(x);` is what `print(x)` was in Saltwick, one line on the sign. `int` in front of a name says that only whole numbers may hang there. Divide one whole number by another and you get a whole number again. Nothing is rounded. 11 by 4 is 2, and so is 8 by 4.',
      done: 'Two carts. The rest joins its friends on the heap.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'int load = 9;\nint wheels = 4;', want: '2.25' },
          { setup: 'int load = 8;\nint wheels = 4;', want: '2.0' },
          { setup: 'int load = 1;\nint wheels = 4;', want: '0.25' },
          { setup: 'int load = 7;\nint wheels = 2;', want: '3.5' },
          { setup: 'int load = 15;\nint wheels = 6;', want: '2.5' },
        ],
        answers: [
          'System.out.println((double) load / wheels);',
          'double each = load;\nSystem.out.println(each / wheels);',
          'System.out.println(1.0 * load / wheels);',
        ],
        wrong: [
          { code: 'System.out.println(load / wheels);', slip: 'divides whole by whole, so the quarter rolls off the bridge' },
          { code: 'System.out.println((double) (load / wheels));', slip: 'drops the rest first, and then turns what is left into a double' },
          { code: 'double each = load / wheels;\nSystem.out.println(each);', slip: 'hands it to a double when the quarter is gone already' },
        ],
      },
      ask: 'A wheel broke. Two each, I said. It was more than two.',
      job: 'A cart of `load` tonnes stands on `wheels` wheels. Show exactly what one wheel carries. Nothing falls off this time, and a whole answer still has its point, as in `2.0`.',
      given: { load: 'tonnes on the cart', wheels: 'wheels that carry it' },
      opener: {
        kind: 'carry',
        code: 'int soup = 7;\nint bowls = 2;\ndouble late = soup / bowls;\ndouble early = (double) soup / bowls;\nSystem.out.println(late);\nSystem.out.println(early);',
        stops: [
          { line: 3, pick: 'value' },
          { line: 4, pick: 'value' },
        ],
      },
      tell: ['`double` is a number with a point. Watch when the half goes missing.', 'I divide first and hang it up after. The label came too late.'],
      scrap: {
        code: 'int steps = 5;\nint legs = 2;\nSystem.out.println(steps / legs);\nSystem.out.println((double) steps / legs);',
        notes: [
          'The half is lost while I divide. A bigger lantern afterwards does not bring it back.',
          'One of the two needs a point before they meet. `(double)` in front of a name lends it one.',
          'System.out.println((double) ___ / ___);',
        ],
      },
      deep: 'When both sides are whole, the answer is whole. As soon as one of them has a point, the answer has one too. `(double) load` gives you the same number with a point, for this one time. Put the brackets around the whole sum and it is too late, the rest is gone already.',
      done: 'Two and a quarter. That poor wheel.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'int people = 13;\nint most = 5;', want: '3' },
          { setup: 'int people = 10;\nint most = 5;', want: '2' },
          { setup: 'int people = 1;\nint most = 6;', want: '1' },
          { setup: 'int people = 0;\nint most = 4;', want: '0' },
          { setup: 'int people = 9;\nint most = 8;', want: '2' },
          { setup: 'int people = 24;\nint most = 8;', want: '3' },
        ],
        answers: [
          'System.out.println((people + most - 1) / most);',
          'System.out.println((int) Math.ceil((double) people / most));',
          'int full = people / most;\nint rest = people % most;\nSystem.out.println(full + (rest + most - 1) / most);',
        ],
        wrong: [
          { code: 'System.out.println(people / most);', slip: 'counts only the full rides, so somebody waits downstairs all night' },
          { code: 'System.out.println(people / most + 1);', slip: 'sends the lift up once more with nobody in it' },
          { code: 'System.out.println(-(-people / most));', slip: 'uses the old minus trick, but here the rest falls off toward zero' },
        ],
      },
      ask: 'The lift to my roof. Nobody gets left at the bottom.',
      job: 'The lift takes `most` people at once and `people` want to go up. Show how many rides it takes until everybody is up. The last ride may be nearly empty. Nobody there means `0`.',
      given: { people: 'who wants to go up', most: 'how many fit in the lift' },
      opener: { kind: 'set', ask: 'One person, room for six. How many rides?' },
      trap: '67.number.divide',
      tell: ['Night three, and nobody has written anything. What should the sign say?', 'One person is still a ride.'],
      scrap: {
        code: 'int jam = 9;\nint glass = 4;\nSystem.out.println(jam / glass);\nSystem.out.println((jam + 3) / glass);',
        notes: [
          'What falls off is a person this time. A started ride has to count like a full one.',
          'I put almost one more load on before I divide. A started one tips over, a full one does not.',
          'System.out.println((people + ___ - ___) / ___);',
        ],
      },
      deep: 'With room for 5, add 4 before you divide. 10 people become 14, and 14 by 5 is still 2. But 11 become 15, and that is 3. So one single person too many is enough for another ride, and an even number stays as it is. The brackets make the adding happen first.',
      done: 'All up. The last one rode alone and sang.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      checks: [
        { setup: 'int front = 4300;\nint back = 5250;\nint empty = 2050;', want: '7\n500\n7.5' },
        { setup: 'int front = 3000;\nint back = 3000;\nint empty = 2000;', want: '4\n0\n4.0' },
        { setup: 'int front = 1100;\nint back = 1150;\nint empty = 2000;', want: '0\n250\n0.25' },
        { setup: 'int front = 9040;\nint back = 7960;\nint empty = 4875;', want: '12\n125\n12.125' },
        { setup: 'int front = 1000;\nint back = 1000;\nint empty = 2000;', want: '0\n0\n0.0' },
      ],
      answers: [
        'int cargo = front + back - empty;\nSystem.out.println(cargo / 1000);\nSystem.out.println(cargo % 1000);\nSystem.out.println((double) cargo / 1000);',
        'double cargo = front + back - empty;\nint tonnes = (front + back - empty) / 1000;\nSystem.out.println(tonnes);\nSystem.out.println(front + back - empty - tonnes * 1000);\nSystem.out.println(cargo / 1000);',
      ],
      wrong: [
        { code: 'System.out.println(front + back - empty / 1000);\nSystem.out.println((front + back - empty) % 1000);\nSystem.out.println((front + back - empty) / 1000.0);', slip: 'divides only the empty cart, because dividing goes first' },
        { code: 'int cargo = front + back - empty;\nSystem.out.println(cargo / 1000);\nSystem.out.println(cargo % 1000);\nSystem.out.println((double) (cargo / 1000));', slip: 'makes a double out of tonnes that are whole already' },
        { code: 'int cargo = front + back;\nSystem.out.println(cargo / 1000);\nSystem.out.println(cargo % 1000);\nSystem.out.println((double) cargo / 1000);', slip: 'sells the cart along with what is in it' },
      ],
    },
    ask: 'Longer than my bridge. Front wheels first, then the back ones.',
    job: 'All weights are in kilos. The cargo is `front` and `back` together, without the `empty` cart. Show its full tonnes, then the kilos left over, then the exact tonnes. A tonne is `1000` kilos.',
    given: { front: 'kilos under the front wheels', back: 'kilos under the back wheels', empty: 'what the cart weighs alone' },
    done: 'Seven and. And. Give me a moment.',
  },
  returns: [
    {
      who: 'A night cyclist',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int pedal = 44;\nint wheel = 16;\nint turns = 3;', want: '8\n8.25' },
          { setup: 'int pedal = 30;\nint wheel = 10;\nint turns = 1;', want: '3\n3.0' },
          { setup: 'int pedal = 32;\nint wheel = 40;\nint turns = 1;', want: '0\n0.8' },
          { setup: 'int pedal = 42;\nint wheel = 12;\nint turns = 5;', want: '17\n17.5' },
          { setup: 'int pedal = 48;\nint wheel = 16;\nint turns = 0;', want: '0\n0.0' },
        ],
        answers: ['int teeth = pedal * turns;\nSystem.out.println(teeth / wheel);\nSystem.out.println((double) teeth / wheel);', 'System.out.println(pedal * turns / wheel);\nSystem.out.println(1.0 * pedal * turns / wheel);'],
        wrong: [
          { code: 'System.out.println(pedal / wheel * turns);\nSystem.out.println((double) pedal * turns / wheel);', slip: 'loses three quarters of a turn, three times over' },
          { code: 'int teeth = pedal * turns;\nSystem.out.println(teeth / wheel);\nSystem.out.println((double) (teeth / wheel));', slip: 'gives the exact answer after the rest has fallen off' },
        ],
      },
      ask: 'I pedal and pedal. How far round does the wheel go?',
      job: 'One turn of the pedals pulls `pedal` teeth of chain. The wheel goes round once for `wheel` teeth. After `turns` turns of the pedals, show the full rounds of the wheel, then the exact number.',
      given: { pedal: 'teeth on the pedal gear', wheel: 'teeth on the wheel gear', turns: 'how often the pedals went round' },
      done: 'So the hill was the problem. Not me. Good.',
    },
    {
      who: 'A toll keeper',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int coins = 47;', want: '2\n1\n2' },
          { setup: 'int coins = 40;', want: '2\n0\n0' },
          { setup: 'int coins = 19;', want: '0\n3\n4' },
          { setup: 'int coins = 0;', want: '0\n0\n0' },
          { setup: 'int coins = 104;', want: '5\n0\n4' },
        ],
        answers: ['System.out.println(coins / 20);\nSystem.out.println(coins % 20 / 5);\nSystem.out.println(coins % 5);', 'int rest = coins % 20;\nSystem.out.println(coins / 20);\nSystem.out.println(rest / 5);\nSystem.out.println(rest % 5);'],
        wrong: [
          { code: 'System.out.println(coins / 20);\nSystem.out.println(coins / 5);\nSystem.out.println(coins % 5);', slip: 'fills the bags with coins that are in the boxes already' },
          { code: 'System.out.println(coins / 20);\nSystem.out.println(coins % 20);\nSystem.out.println(coins % 5);', slip: 'counts loose coins where bags were asked for' },
        ],
      },
      ask: 'I put it all in one pocket. My coat hangs crooked.',
      job: 'A box holds `20` coins, a bag holds `5`. Fill as many boxes as you can from `coins`, then bags. Show the boxes, the bags and the loose coins, one under the other.',
      given: { coins: 'everything in the pocket' },
      done: 'Look at that. I can stand up straight.',
    },
    {
      who: 'A choir leader',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int singers = 14;\nint row = 6;', want: '3\n4' },
          { setup: 'int singers = 12;\nint row = 6;', want: '2\n0' },
          { setup: 'int singers = 1;\nint row = 5;', want: '1\n4' },
          { setup: 'int singers = 29;\nint row = 10;', want: '3\n1' },
          { setup: 'int singers = 0;\nint row = 8;', want: '0\n0' },
        ],
        answers: ['int rows = (singers + row - 1) / row;\nSystem.out.println(rows);\nSystem.out.println(rows * row - singers);', 'int rows = (int) Math.ceil((double) singers / row);\nint places = rows * row;\nSystem.out.println(rows);\nSystem.out.println(places - singers);'],
        wrong: [
          { code: 'int rows = singers / row;\nSystem.out.println(rows);\nSystem.out.println(singers % row);', slip: 'leaves two singers without a bench' },
          { code: 'int rows = singers / row + 1;\nSystem.out.println(rows);\nSystem.out.println(rows * row - singers);', slip: 'carries one more bench up the stairs for nobody' },
          { code: 'int rows = (singers + row - 1) / row;\nSystem.out.println(rows);\nSystem.out.println(row - singers % row);', slip: 'finds a whole empty bench when every seat is taken' },
        ],
      },
      ask: 'Everybody sits. The gaps are for coats, so count those too.',
      job: 'A bench has room for `row`, and `singers` people sit down, filling one bench after the other. Show how many benches they need, then how many places stay empty.',
      given: { singers: 'people who want to sit', row: 'places on one bench' },
      done: 'Four coats. Then somebody sings with theirs on.',
    },
  ],
}
