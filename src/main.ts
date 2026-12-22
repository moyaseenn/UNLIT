import './ui/fonts.css'
import './stage/stage.css'
import './ui/hud.css'
import './ui/small.css'
import { sound } from './audio'
import { Game } from './game/game'
import { hanging } from './stage/paper'

const view = document.getElementById('view') as HTMLCanvasElement
/** Something is wrong before there is a town to say it in. So a paper comes down in front of the night sky, and a key on a board does what can be done about it. */
const sorry = (text: string, key?: { does: string; run(): void }): void => {
  const box = document.createElement('div'), paper = document.createElement('div'), words = document.createElement('b')
  box.className = 'meet asks sorry'; box.setAttribute('role', 'alert'); paper.className = 'paper'; paper.innerHTML = '<svg></svg><div class="in"></div>'
  words.textContent = text; paper.lastElementChild!.append(words); box.append(paper)
  if (key) {
    const board = document.createElement('div'), b = document.createElement('button'); board.className = 'does board'; b.type = 'button'; b.innerHTML = '<span class="cap">Enter</span> <span></span>'
    b.lastElementChild!.textContent = key.does; b.addEventListener('click', key.run); addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat) key.run() }); board.append(b); box.append(board)
  }
  document.body.append(box)
  const draw = (): void => { paper.firstElementChild!.innerHTML = hanging(paper.offsetWidth, paper.offsetHeight, 59, innerHeight / 100) }
  draw(); addEventListener('resize', draw); void document.fonts.ready.then(draw)
}

if (!document.createElement('canvas').getContext('webgl2')) {
  sorry('This browser can’t draw UNLIT. Try a newer Chrome, Edge, Firefox or Safari, and check that hardware acceleration is switched on in its settings.')
} else {
  const game = new Game(view)
  // For the test tools, which play the game from outside.
  Object.assign(window, { game, sound, ready: true })
  game.start().catch((e: unknown) => {
    console.error(e)
    sorry('Something broke while the town was being built. Your lights are safe.', { does: 'Build it again', run: () => location.reload() })
  })
}
