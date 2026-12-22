src=open('/private/tmp/claude-501/s/257038339302/scratchpad/ed_ml.py').read().split("go('ml-features.ts'")[0]
exec(src)
go('ml-features.ts',[
("three spoons of salt in each. One is not tasted.","three spoons of salt in each. Nobody tasted the second."),
("log: 'the new one'","log: 'the new stick'"),
])
go('ml-split.ts',[
('drums = {"Ana": {{2|1..9}}, "Bo": {{8|1..9}}, "Cy": 5}','band = [["Ana", {{2|1..9}}], ["Bo", {{8|1..9}}], ["Cy", 5]]'),
('rest = [drums[name] for name in drums if name != out]','rest = [songs for name, songs in band if name != out]'),
])
