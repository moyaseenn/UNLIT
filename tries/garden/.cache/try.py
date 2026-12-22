# puts another climber into my copy of the tower's file:  python3 .cache/try.py A
import sys
G = '/Users/yaseenmo/Developer/unlit-try/garden/'
UP = '[-4.62, 0.02, -0.2], [-4.5, 0.55, -0.1], [-4.22, 1.15], [-4.02, 1.75], [-3.98, 2.3], [-3.9, 2.8], [-3.88, 3.3], [-3.96, 3.8], [-3.96, 4.25]'
TRY = {
    # one stem: over the iron strap, up along the bent bracket, and its end hangs down beside the cable
    'A': 'm.vine([' + UP + ', [-3.86, 4.7], [-3.74, 5.15], [-3.76, 5.6], [-3.9, 6.0], [-4.12, 6.32], [-4.36, 6.56]], { rad: 0.065, size: 1.15, leaves: 3.8, twin: 0.4, hang: [{ at: 1, long: 0.95, to: -0.4 }], left: [[-4.35, 3.4], [-4.7, 5.4]], right: [-3.6, 0], seed: 11 })',
    # a fork: the old stem ends at the strap, a second one leaves it below and goes over the bracket
    'B': 'm.vine([' + UP + ', [-3.9, 4.7], [-3.92, 5.0]], { rad: 0.065, size: 1.15, leaves: 3.8, twin: 0.5, hang: [{ at: 1, long: 0.55, to: -0.5 }], left: [-4.35, 3.4], right: [-3.6, 0], seed: 11 })\n'
         '  m.vine([[-3.95, 4.1], [-3.84, 4.65], [-3.72, 5.1], [-3.74, 5.55], [-3.88, 5.98], [-4.12, 6.34], [-4.42, 6.6]], { rad: 0.05, size: 0.95, leaves: 3.4, twin: 0, hang: [{ at: 1, long: 0.8, to: -0.4 }], left: [-4.75, 5], right: [-3.56, 0], seed: 4 })',
}
s = open(G + '.cache/plants-tower-before.ts').read()
i = s.index('  m.vine(')
j = s.index('\n', i)
open(G + 'tower/tower/src/plants.ts', 'w').write(s[:i] + '  ' + TRY[sys.argv[1]] + s[j:])
print('version', sys.argv[1])
