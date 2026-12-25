import './ui/page' // first, before anybody measures the page
import './ui/fonts.css'
import './stage/stage.css'
import './ui/hud.css'
import './ui/small.css'
import { sound } from './audio'
import { Game } from './game/game'
import { sorry } from './ui/sorry'

const view = document.getElementById('view') as HTMLCanvasElement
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
