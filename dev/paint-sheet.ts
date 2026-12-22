// Where the packed sheet of painted strips lies: in the game it is one of the big files (public/assets/paint), in a painter's try-out copy it lies next to the code, so that nobody paints into the real game by accident.
const near = '/src/render/paint/strips.webp', here = await fetch(near, { method: 'HEAD' }).then(r => r.ok && /webp|octet/.test(r.headers.get('content-type') ?? ''), () => false)
export const strips = here ? near : '/assets/paint/strips.webp'
