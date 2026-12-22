/**
 * How people type when they talk. Every row says what is written and what it
 * means. Add to it whenever somebody writes something he does not know.
 */

const table = (rows: string): Map<string, string> =>
  new Map(rows.trim().split(/\s*[\n;]\s*/).map(row => row.split(/\s*:\s*/) as [string, string]))

/** One written word, and the words it stands for. */
export const SHORT = table(`
  dont: do not; doesnt: does not; dosnt: does not; dosent: does not; doesent: does not; didnt: did not; dident: did not
  isnt: is not; aint: is not; arent: are not; wasnt: was not; werent: were not; hasnt: has not; havent: have not; hadnt: had not
  cant: can not; cannot: can not; couldnt: can not; wont: will not; wouldnt: will not; shouldnt: should not; mustnt: must not; neednt: need not
  its: it is; thats: that is; theres: there is; hes: he is; shes: she is; theyre: they are; youre: you are; whos: who is; whats: what is
  im: i am; ive: i have; youve: you have; youll: you will; itll: it will; id: i would; lets: let; gets: get
  u: you; ur: your; r: are; ya: you; yall: you; em: them; ppl: people; sb: somebody; smth: something; sth: something; nobodys: nobody is
  bc: because; bcs: because; bcuz: because; bcz: because; cuz: because; coz: because; cos: because; cause: because; becuz: because; becouse: because; beacause: because
  gotta: must; gonna: will; wanna: want to; gimme: give me; lemme: let me; tryna: try to; hafta: must; shoulda: should
  aswell: too; alot: a lot; abit: a bit; everytime: every time; eachtime: every time; everyones: everyone is; noone: nobody; infront: in front; incase: in case; atleast: at least
  wich: which; whith: with; evry: every; ovr: over; undr: under; wen: when; wat: what; wht: what; tht: that; dat: that; da: the; teh: the; hte: the; thx: thanks; ok: okay; nr: number; num: number; nums: numbers
  yr: year; yrs: years; yo: year old; loose: lose; looses: lose; loosing: lose; exept: except; thru: through; til: until; till: until; w: with; wo: without; nvm: no; nope: no; yep: yes; yeah: yes; yup: yes
  zero: 0; two: 2; three: 3; four: 4; five: 5; six: 6; seven: 7; eight: 8; nine: 9; ten: 10; eleven: 11; twelve: 12; thirteen: 13; fourteen: 14; fifteen: 15; twenty: 20
  1st: first; 2nd: second; 3rd: third; 4th: fourth; 5th: fifth; 6th: sixth; 7th: seventh; 8th: eighth; 9th: ninth; 10th: tenth
`)

/** Words whose other forms look different. Everything regular (pays, paying) is worked out in tidy.ts. */
export const FORMS = table(`
  is: be; are: be; am: be; was: be; were: be; been: be; being: be; does: do; did: do; done: do; doing: do; has: have; had: have; having: have
  got: get; gotten: get; went: go; paid: pay; gave: give; given: give; took: take; taken: take; made: make; kept: keep; lost: lose; left: leave; said: say; told: tell
  wrote: write; written: write; shown: show; saw: see; seen: see; heard: hear; came: come; ran: run; began: begin; begun: begin; stood: stand; put: put; threw: throw; thrown: throw
  forgot: forget; forgotten: forget; thought: think; knew: know; known: know; meant: mean; held: hold; brought: bring; sent: send; built: build; fell: fall; fallen: fall; broke: break; broken: break
  grew: grow; grown: grow; lit: light; rang: rang; rung: ring; sat: sit; bought: buy; sold: sell; stuck: stuck; shrank: shrink; shrunk: shrink; hid: hide; hidden: hide; stole: steal; swapped: swap; tied: tie
  me: me; him: him; children: child; kids: child; kid: child; men: man; people: people; persons: people; person: people; guy: man; guys: people; myself: me
  could: can; would: will; shall: will; might: may; numbers: number; higher: higher; lower: lower; latest: last; an: a
`)

/** A few words that mean one thing together. They are looked for after everything else is done. */
export const IDIOMS = table(`
  have to: must; need to: must; have got to: must; be suppose to: must; suppose to: must; ought to: must; should: must; better: must; have get to: must
  every single: every; each: every; all the time: every time; again and again: every time; over and over again: every time; over and over: every time; time and time again: every time
  one time: once; a single time: once; one single time: once; 1 time: once; no one: nobody; not any: no; any more: anymore; for ever: forever; for good: forever; on and on: forever
  as well: too; also: too; right now: now; at the moment: now; so that: so; that be why: so; which mean: so; this mean: so; that mean: so; that way: so; therefore: so; and then: then
  or else: otherwise; else: otherwise; if not: ifnot; instead of: insteadof; rather than: insteadof; and not: insteadof; as soon as: when; in front of: before; ahead of: before; prior to: before
  do not: not; do no: no; not only: notonly; not just: notonly; not simply: notonly; not merely: notonly; no matter: whether; not matter: whether; why not: why
  kind of: a; sort of: a; a bit: a; a lot of: many; a lot: many; and so on: a; and stuff: a; and all that: a; or something: a; you know: a; i mean: a; i think: a; i guess: a; and up: and more; or higher: and more; or more: and more; or older: and more; or above: and more
  the same as: same as; be equal to: same as; equal to: same as; equal: same; equals: same; identical to: same as; identical: same; all but: except; everything but: except; everyone but: except; anything but: except; apart from: except; other than: except
`)
