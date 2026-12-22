const go = "wait 900; until document.body.innerText.includes('Go on'); wait 600; key Enter; wait 1200; roll 24; key Control+Enter;"
export default [
  { name: 'hello', lot: '65-strings', climb: 0, dpr: 1, steps: 'wait 1400; roll 24; key Enter; until window.game.stage.flame.shown; wait 1600; key Enter; wait 700; type HELLO; wait 400; key Enter; wait 9500; cut' },
  { name: 'rocks', lot: '65-strings', climb: 2, dpr: 1.5, code: `print("ROCKS")\nprint('"GO WEST"')`, steps: `${go} wait 12500; cut` },
  { name: 'cards', lot: '65-conditions', climb: 1, dpr: 1, steps: `through document.querySelector('.ticket'); roll 24; wait 1200; key ArrowDown; wait 900; key ArrowDown; wait 900; key ArrowUp; wait 900; key Enter; wait 7000; cut` },
  { name: 'walk', lot: '65-strings', dpr: 1, ruler: false, walk: 'wait 900; roll 24; down ArrowRight; wait 3600; up ArrowRight; wait 600; down ArrowLeft; wait 1200; up ArrowLeft; wait 400; cut' },
  { name: 'esc', lot: '65-strings', climb: 0, dpr: 1, steps: "wait 1400; key Enter; until window.game.stage.flame.shown; wait 1600; key Enter; wait 900; roll 24; wait 200; key Escape; wait 900; key Escape; wait 3200; cut" },
  { name: 'wrong', lot: '65-strings', climb: 1, dpr: 1.5, code: 'print("HI)', steps: `${go} wait 9000; cut` },
  { name: 'corner', lot: '65-first', climb: 0, dpr: 2, ruler: false, steps: "wait 1400; key Enter; until window.game.stage.flame.shown; wait 2600; file .cache/corner.js; shot a-as-it-is; eval vary('uBare', () => 0); wait 300; shot b-no-naked-flame; eval vary('uLantern', v => v.clone().set(0, -999, 0, 0.01)); wait 300; shot c-no-lantern; eval vary('uLampN', () => 0); wait 300; shot d-no-street-lamps; eval vary('uTown', () => 0); wait 300; shot e-no-town; eval vary('uFlame', v => v.clone().set(0, -999, 0)); wait 300; shot f-flame-far-away" },
  { name: 'lamps', lot: '65-first', climb: 2, dpr: 1, code: `# 21
guests = 7
each = 3
print("sweets", guests * each)`, steps: `${go} wait 14000; cut` },
  { name: 'ferry', lot: '65-names', climb: 0, dpr: 1, ruler: false, steps: "wait 1400; key Enter; until window.game.stage.flame.shown; wait 3500; roll 24; wait 3000; cut" },
  { name: 'stop', lot: '65-names', climb: 2, dpr: 1, steps: "through document.querySelector('.tickets:not(.done) .ticket'); wait 900; shot q; key 1; until window.game.stage.glim.up && !document.querySelector('.tickets:not(.done) .ticket') && window.game.stage.flame.y > window.game.stage.editor.box(1).y1 + 6; wait 1800; shot a; eval window.game.stage.glim.text; wait 900; shot b" },
  { name: 'door5', lot: '65-booleans', dpr: 1, ruler: false, walk: "wait 900; eval [window.game.world.body.x, window.game.busy, window.game.scene, window.game.world.lot(window.game.world.island.lots.findIndex(l => l.id === '65-booleans')).s]; down ArrowRight; wait 3000; eval window.game.world.body.x; wait 3000; eval window.game.world.body.x; wait 6000; eval window.game.world.body.x; up ArrowRight; shot a" },
  { name: 'or', lot: '65-booleans', climb: 1, dpr: 1, code: `print(flag == "red" or flag == "blue")`, steps: `${go} wait 9000; cut` },
  { name: 'last', lot: '65-variables', climb: 3, dpr: 1, steps: "wait 1200; key Enter; wait 700; roll 24; wait 3200; cut" },
  { name: 'paper', lot: '65-strings', climb: 0, dpr: 1, ruler: false, steps: "wait 1500; shot a; eval (() => { const k = window.game.world.ink, u = k.shared, n = u.uLampN.value; return JSON.stringify([n, u.uLampS.value.slice(0, n + 1).map(v => [v.x, v.y]), u.uLamp.value.slice(0, n + 1).map(v => [v.x, v.y, v.z, v.w].map(q => +q.toFixed(2))), k.level, u.uZone.value.slice(12).map(v => [v.x, v.y, v.z, v.w]), u.uHush.value, u.uDusk && u.uDusk.value]) })()" },
  { name: 'roof', lot: '65-strings', climb: 3, dpr: 1, ruler: false, steps: "roll 12; wait 5200; cut" },
  { name: 'turn', lot: '65-strings', dpr: 1, ruler: false, walk: "wait 900; roll 12; open 65-strings,3; wait 4600; cut" },
  { name: 'close', lot: '65-strings', climb: 0, dpr: 2, ruler: false, steps: "wait 1400; key Enter; until window.game.stage.flame.shown; wait 1900; shot a; key Enter; wait 700; type HELLO; wait 500; shot b; key Enter; wait 1300; shot c; wait 1100; shot d; wait 1500; shot e" },
  { name: 'loop', lot: '65-loops', climb: 2, dpr: 1, code: `for hour in range(1, last + 1):
    if hour == nap:
        print("222")
    else:
        print(hour)`, steps: `${go} wait 13000; cut` },
  { name: 'cat', lot: '65-names', climb: 0, dpr: 1, ruler: false, steps: "wait 1400; key Enter; until window.game.stage.flame.shown; wait 2600; roll 24; key Enter; wait 13000; cut" },
  { name: 'pink', lot: '65-names', dpr: 1, ruler: false, walk: "wait 900; eval window.set = v => (window.game.world.ink.shared.tStrips.value.image.data[(3 * 32 + 2) * 4 + 3] = v, window.game.world.ink.shared.tStrips.value.needsUpdate = true, v); eval window.at = (x, f) => (window.game.world.put(window.game.world.lot(window.game.world.island.lots.findIndex(l => l.id === '65-names')).s + x, window.game.world.lot(window.game.world.island.lots.findIndex(l => l.id === '65-names')).y + f * 6.2), [x, f]); eval [0, 1].map(k => (window.game.world.light(window.game.world.island.lots.findIndex(l => l.id === '65-names'), k + 1, false), k)); eval window.at(3.2, 2); wait 900; down ArrowLeft; wait 260; up ArrowLeft; wait 1300; shot a; eval window.set(130); wait 400; shot a_old; down ArrowLeft; wait 420; up ArrowLeft; wait 1300; shot b_old; eval window.set(7); wait 400; shot b; eval window.at(2.2, 1); wait 900; down ArrowLeft; wait 260; up ArrowLeft; wait 1300; shot c; eval window.set(130); wait 400; shot c_old; eval window.at(3.4, 0); wait 900; down ArrowLeft; wait 260; up ArrowLeft; wait 1300; shot d_old; eval window.set(7); wait 400; shot d; eval window.at(3.2, 2); wait 700; down ArrowLeft; wait 200; up ArrowLeft; wait 700; roll 12; wait 300; down Space; wait 200; up Space; down ArrowLeft; wait 900; up ArrowLeft; wait 900; cut" },
  { name: 'pink2', lot: '65-names', dpr: 1, ruler: false, walk: "wait 900; eval window.set = v => (window.game.world.ink.shared.tStrips.value.image.data[(3 * 32 + 2) * 4 + 3] = v, window.game.world.ink.shared.tStrips.value.needsUpdate = true, v); eval window.at = (x, f) => (window.game.world.put(window.game.world.lot(window.game.world.island.lots.findIndex(l => l.id === '65-names')).s + x, window.game.world.lot(window.game.world.island.lots.findIndex(l => l.id === '65-names')).y + f * 6.2), [x, f]); eval [0, 1].map(k => (window.game.world.light(window.game.world.island.lots.findIndex(l => l.id === '65-names'), k + 1, false), k)); eval window.at(3.4, 2.15); wait 1200; down ArrowLeft; wait 160; up ArrowLeft; wait 1500; shot g; eval window.set(130); wait 120; shot g_old; eval window.set(7); wait 60; roll 12; down Space; wait 170; up Space; wait 900; cut" },
  { name: 'loop2', lot: '65-loops', climb: 2, dpr: 1, code: `for hour in range(1, 14):
    if hour == nap:
        print("222")
    else:
        print(hour)`, steps: `${go} wait 17000; cut` },
  { name: 'map', lot: '65-names', dpr: 1, ruler: false, walk: "wait 1800; eval (window.game.book.see('name'), 1); key m; wait 7000; shot a; key ArrowRight; wait 1500; shot b" },
]
