import { hanging } from '../stage/paper'

/** Something is wrong before there is a town to say it in. So a paper comes down in front of the night sky, and a key on a board does what can be done about it. */
export function sorry(text: string, key?: { does: string; run(): void }): void {
  const box = document.createElement('div'), paper = document.createElement('div'), words = document.createElement('b')
  box.className = 'meet asks sorry'; box.setAttribute('role', 'alert'); paper.className = 'paper'; paper.innerHTML = '<svg></svg><div class="in"></div>'
  words.textContent = text; paper.lastElementChild!.append(words); box.append(paper)
  if (key) {
    const board = document.createElement('div'), b = document.createElement('button'); board.className = 'does board'; b.type = 'button'; b.innerHTML = '<span class="cap">Enter</span> <span></span>'
    b.lastElementChild!.textContent = key.does; b.addEventListener('click', key.run); addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat) key.run() }); board.append(b); box.append(board)
  }
  document.body.append(box)
  const draw = (): void => {
    // the paper is as wide as its longest line, so there's the same air on both sides of the words
    paper.style.width = ''; const around = paper.offsetWidth - words.offsetWidth, r = document.createRange(); r.selectNodeContents(words)
    const all = [...r.getClientRects()], wide = Math.max(...all.map(q => q.right)) - Math.min(...all.map(q => q.left)); if (all.length) paper.style.width = `${Math.ceil(wide) + 2 + around}px`
    paper.firstElementChild!.innerHTML = hanging(paper.offsetWidth, paper.offsetHeight, 59, innerHeight / 100)
  }
  draw(); addEventListener('resize', draw); void document.fonts.ready.then(draw)
}
