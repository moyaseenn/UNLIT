window.__pos = () => { const b = game.world.body; return +b.x.toFixed(2) + ' / ' + +b.y.toFixed(2) + ' vy ' + (+b.vy).toFixed(1) }
