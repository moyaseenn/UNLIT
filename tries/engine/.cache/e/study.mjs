// src/render/paint/names.ts
const defs = [
	{
		name: "plank",
		kind: "strip",
		rows: 2,
		ends: "endWood",
		edge: 0,
		cut: .02,
		sheen: 1
	},
	{
		name: "post",
		kind: "strip",
		rows: 2,
		ends: "endWood",
		edge: 0,
		cut: .02,
		sheen: 1
	},
	{
		name: "board",
		kind: "strip",
		rows: 2,
		ends: "endPaint",
		edge: 1,
		shine: .05,
		cut: .012,
		sheen: 1
	},
	{
		name: "stone",
		kind: "strip",
		rows: 2,
		ends: "endStone",
		edge: 2,
		cut: .01,
		sheen: .4
	},
	{
		name: "blocks",
		kind: "course",
		rows: 2,
		high: .46,
		cut: .01,
		sheen: .4
	},
	{
		name: "cobble",
		kind: "field",
		rows: 1,
		long: 10,
		high: 5,
		cut: .012,
		sheen: .6,
		quiet: .75
	},
	{
		name: "tile",
		kind: "course",
		rows: 4,
		high: .26,
		cut: .01,
		sheen: .7
	},
	{
		name: "plaster",
		kind: "field",
		rows: 1,
		long: 5,
		high: 2.5
	},
	{
		name: "brick",
		kind: "field",
		rows: 1,
		long: 5,
		high: 2.5,
		cut: .01,
		sheen: .4
	},
	{
		name: "metal",
		kind: "field",
		rows: 1,
		ends: "endMetal",
		edge: 3,
		shine: 1
	},
	{
		name: "skin",
		kind: "field",
		rows: 1,
		edge: 3,
		shine: .3,
		cut: .006,
		sheen: .6
	},
	{
		name: "rope",
		kind: "field",
		rows: 1,
		cut: .012,
		sheen: 1
	},
	{
		name: "cloth",
		kind: "field",
		rows: 1,
		ends: "endCloth"
	},
	{
		name: "weave",
		kind: "field",
		rows: 1,
		cut: .008,
		sheen: .5,
		quiet: .6
	},
	{
		name: "endWood",
		kind: "over",
		rows: 4
	},
	{
		name: "endPaint",
		kind: "over",
		rows: 4
	},
	{
		name: "endStone",
		kind: "over",
		rows: 2
	},
	{
		name: "endMetal",
		kind: "over",
		rows: 2
	},
	{
		name: "endCloth",
		kind: "over",
		rows: 1
	},
	{
		name: "edge",
		kind: "over",
		rows: 8
	},
	{
		name: "marks",
		kind: "mark",
		rows: 1
	},
	{
		name: "foot",
		kind: "mark",
		rows: 4
	}
];
/** Layers used in a second way. planks, boards: many of them side by side on one flat face, with their joints drawn, for walls, floors, doors that are only one surface. clear: round glass you can look through, it draws its own black border. */
const again = [
	{
		name: "planks",
		of: "plank",
		kind: "course",
		rows: 2,
		high: .3,
		edge: 0,
		cut: .02,
		sheen: 1
	},
	{
		name: "boards",
		of: "board",
		kind: "course",
		rows: 2,
		high: .3,
		edge: 1,
		shine: .05,
		cut: .012,
		sheen: 1
	},
	{
		name: "clear",
		of: "skin",
		kind: "glass",
		rows: 1
	}
];
Object.fromEntries([...defs, ...again].map((d, i) => [d.name, 64 + i]));
defs.length;
defs.findIndex((d) => d.name === "edge");
// src/world/pieces.ts
const sub$1 = (a, b) => [
	a[0] - b[0],
	a[1] - b[1],
	a[2] - b[2]
];
const add$1 = (a, b, k = 1) => [
	a[0] + b[0] * k,
	a[1] + b[1] * k,
	a[2] + b[2] * k
];
const dot$1 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross$1 = (a, b) => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0]
];
const len$1 = (a) => Math.hypot(...a);
const norm$1 = (a) => {
	const l = len$1(a) || 1;
	return [
		a[0] / l,
		a[1] / l,
		a[2] / l
	];
};
/** Edges that look this way are the pale, worn ones: up, to the left and a little to us, where the moon stands. */
const PALE = norm$1([
	-.45,
	.8,
	.35
]);
const DEG$1 = Math.PI / 180;
const NONE = .4;
/** faces that meet at less than this are one side; round things may turn faster, if their strips are about equally wide */
const FLAT = Math.cos(15 * DEG$1);
const ROUND = Math.cos(53 * DEG$1);
const cache = /* @__PURE__ */ new WeakMap();
function study(S, crease = 50) {
	const was = cache.get(S);
	if (was) return was;
	const T = S.p.length / 3, ids = /* @__PURE__ */ new Map(), id = S.p.map((q) => {
		const k = `${Math.round(q[0] * 1e3)},${Math.round(q[1] * 1e3)},${Math.round(q[2] * 1e3)}`;
		let i = ids.get(k);
		if (i === void 0) ids.set(k, i = ids.size);
		return i;
	});
	const F = [], area = [];
	for (let t = 0; t < T; t++) {
		const c = cross$1(sub$1(S.p[t * 3 + 1], S.p[t * 3]), sub$1(S.p[t * 3 + 2], S.p[t * 3]));
		F.push(norm$1(c));
		area.push(len$1(c) / 2);
	}
	const at = /* @__PURE__ */ new Map(), links = [];
	for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) {
		const i = id[t * 3 + e], j = id[t * 3 + (e + 1) % 3];
		if (i === j) continue;
		const k = Math.min(i, j) * 1e6 + Math.max(i, j), l = at.get(k);
		if (l) {
			for (const o of l) {
				const ot = Math.floor(o / 3);
				if (ot !== t) links.push({
					a: ot,
					b: t,
					i,
					j,
					turn: dot$1(F[ot], F[t]),
					ea: o % 3,
					eb: e
				});
			}
			l.push(t * 3 + e);
		} else at.set(k, [t * 3 + e]);
	}
	const up = Array.from({ length: T }, (_, i) => i), root = (i) => {
		while (up[i] !== i) {
			up[i] = up[up[i]];
			i = up[i];
		}
		return i;
	};
	const across = (t, e) => {
		const a = S.uv[t * 3 + e], b = S.uv[t * 3 + (e + 1) % 3];
		return Math.abs(a[0] - b[0]) < .35 * Math.abs(a[1] - b[1]);
	};
	const same = (l) => {
		const u = S.uv, a = [l.a * 3 + l.ea, l.a * 3 + (l.ea + 1) % 3], b = [l.b * 3 + (l.eb + 1) % 3, l.b * 3 + l.eb];
		return Math.hypot(u[a[0]][0] - u[b[0]][0], u[a[0]][1] - u[b[0]][1]) + Math.hypot(u[a[1]][0] - u[b[1]][0], u[a[1]][1] - u[b[1]][1]) < .02;
	};
	for (const l of links) if (l.turn > FLAT) up[root(l.a)] = root(l.b);
	const widthOf = (t, l, A) => {
		const d = norm$1(sub$1(S.p[l.a === t ? l.a * 3 + l.ea : l.b * 3 + l.eb], S.p[l.a === t ? l.a * 3 + (l.ea + 1) % 3 : l.b * 3 + (l.eb + 1) % 3])), o = cross$1(F[t], d);
		let lo = 1e9, hi = -1e9;
		for (const f of A.get(root(t))) for (let k = 0; k < 3; k++) {
			const q = dot$1(S.p[f * 3 + k], o);
			lo = Math.min(lo, q);
			hi = Math.max(hi, q);
		}
		return hi - lo;
	};
	const flats = /* @__PURE__ */ new Map();
	for (let t = 0; t < T; t++) {
		const r = root(t), l = flats.get(r);
		if (l) l.push(t);
		else flats.set(r, [t]);
	}
	const soft = [];
	for (const l of links) {
		if (l.turn <= ROUND || root(l.a) === root(l.b)) continue;
		const a = widthOf(l.a, l, flats), b = widthOf(l.b, l, flats);
		if (Math.max(a, b) < 2.3 * Math.min(a, b) && (!across(l.a, l.ea) || !across(l.b, l.eb))) soft.push([l.a, l.b]);
	}
	for (const [a, b] of soft) up[root(a)] = root(b);
	const groups = /* @__PURE__ */ new Map();
	for (let t = 0; t < T; t++) {
		const r = root(t), l = groups.get(r);
		if (l) l.push(t);
		else groups.set(r, [t]);
	}
	const near = /* @__PURE__ */ new Map(), n = [], cr = Math.cos(crease * DEG$1);
	id.forEach((k, i) => {
		const l = near.get(k);
		if (l) l.push(i);
		else near.set(k, [i]);
	});
	for (let i = 0; i < S.p.length; i++) {
		const f = Math.floor(i / 3);
		let s = [
			0,
			0,
			0
		];
		for (const j of near.get(id[i])) {
			const e = Math.floor(j / 3);
			if (dot$1(F[f], F[e]) > cr) s = add$1(s, F[e], area[e]);
		}
		n.push(norm$1(s));
	}
	const sides = [], of = new Array(T), border = /* @__PURE__ */ new Map();
	for (const tris of groups.values()) {
		let s = [
			0,
			0,
			0
		], A = 0;
		for (const t of tris) {
			s = add$1(s, F[t], area[t]);
			A += area[t];
			of[t] = sides.length;
		}
		const flat = len$1(s) / (A || 1);
		sides.push({
			tris,
			kind: flat < .5 ? "round" : "flat",
			wide: 0,
			n: norm$1(s),
			v0: 0,
			high: 1
		});
	}
	for (const l of links) {
		const a = of[l.a], b = of[l.b];
		if (a === b) continue;
		for (const [m, o, t, e] of [[
			a,
			b,
			l.a,
			l.ea
		], [
			b,
			a,
			l.b,
			l.eb
		]]) {
			const x = border.get(m);
			const y = {
				l,
				mine: t,
				e,
				other: o
			};
			if (x) x.push(y);
			else border.set(m, [y]);
		}
	}
	sides.forEach((s, i) => {
		let L = 0, A = 0;
		for (const b of border.get(i) ?? []) L += len$1(sub$1(S.p[b.mine * 3 + b.e], S.p[b.mine * 3 + (b.e + 1) % 3]));
		for (const t of s.tris) A += area[t];
		s.wide = L ? 2 * A / L : 9;
	});
	sides.forEach((s, i) => {
		const b = border.get(i) ?? [];
		if (s.kind === "round" || !b.length) return;
		if (b.filter((x) => {
			const o = x.l.a === x.mine ? [x.l.b, x.l.eb] : [x.l.a, x.l.ea];
			return across(o[0], o[1]) && !same(x.l);
		}).length > b.length * .8 && s.kind === "flat") {
			s.kind = "end";
			return;
		}
		const big = b.filter((x) => sides[x.other].wide > s.wide * 1.8).length;
		if (s.wide < .2 && big > 0) s.kind = "edge";
	});
	sides.forEach((s, i) => {
		if (s.kind !== "edge" && s.kind !== "flat") return;
		const b = border.get(i) ?? [];
		if (s.wide < .16 && b.some((x) => sides[x.other].kind === "end") && b.filter((x) => {
			const o = x.l.a === x.mine ? [x.l.b, x.l.eb] : [x.l.a, x.l.ea];
			return sides[x.other].kind === "end" || across(o[0], o[1]) && !same(x.l);
		}).length > b.length * .6) s.kind = "end";
	});
	const top = new Array(S.p.length).fill(99), bot = new Array(S.p.length).fill(99), seg = (q, a, b) => {
		const d = sub$1(b, a), t = Math.max(0, Math.min(1, dot$1(sub$1(q, a), d) / (dot$1(d, d) || 1)));
		return len$1(sub$1(q, add$1(a, d, t)));
	};
	const thin = (k) => .05 * Math.max(0, 1 - Math.abs(k - .08) / .22);
	sides.forEach((s, i) => {
		const b = border.get(i) ?? [];
		if (s.kind === "end") return;
		if (s.kind === "round") {
			let A = 0, L = 0;
			let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
			for (const t of s.tris) {
				A += area[t];
				for (let k = 0; k < 3; k++) {
					const q = S.uv[t * 3 + k];
					u0 = Math.min(u0, q[0]);
					u1 = Math.max(u1, q[0]);
					w0 = Math.min(w0, q[1]);
					w1 = Math.max(w1, q[1]);
				}
			}
			L = Math.max(.01, u1 - u0);
			const R = Math.min((w1 - w0) / (2 * Math.PI), A / L / (2 * Math.PI)) || .05;
			for (const t of s.tris) {
				const g = grain(S, t);
				for (let k = 0; k < 3; k++) {
					const q = t * 3 + k, flat = (v) => norm$1(sub$1(v, [
						g[0] * dot$1(v, g),
						g[1] * dot$1(v, g),
						g[2] * dot$1(v, g)
					])), a = Math.acos(Math.max(-1, Math.min(1, dot$1(flat(n[q]), flat(PALE)))));
					top[q] = R * a;
					bot[q] = R * (Math.PI - a);
				}
			}
			return;
		}
		const E = b.filter((x) => sides[x.other].kind !== "end").map((x) => {
			const o = sides[x.other], a = S.p[x.mine * 3 + x.e], c = S.p[x.mine * 3 + (x.e + 1) % 3], f = F[x.l.a === x.mine ? x.l.b : x.l.a], out = sub$1(f, F[x.mine]), hollow = dot$1(out, cross$1(norm$1(sub$1(c, a)), F[x.mine])) < 0;
			return {
				a,
				c,
				o: x.other,
				big: o.wide,
				k: hollow ? -1 : dot$1(norm$1(add$1(s.kind === "edge" ? s.n : F[x.mine], s.kind === "edge" ? s.n : f)), PALE),
				hollow
			};
		});
		if (!E.length) return;
		if (s.kind === "edge") {
			const most = Math.max(...E.map((x) => x.big)), outer = E.filter((x) => x.big < most * .75), use = outer.length ? outer : E.filter((x) => dot$1(norm$1(sub$1(x.c, x.a)), norm$1(sub$1(E[0].c, E[0].a))) > .3);
			for (const t of s.tris) for (let k = 0; k < 3; k++) {
				const q = t * 3 + k, P = S.p[q], w = dot$1(n[q], PALE) * .5 + dot$1(F[t], PALE) * .5, d = Math.min(...use.map((x) => seg(P, x.a, x.c)));
				if (w > .08) {
					top[q] = d + thin(w);
					bot[q] = NONE;
				} else {
					bot[q] = d + thin(w);
					top[q] = NONE;
				}
			}
			return;
		}
		const lo = [], hi = [];
		let v0 = 1e9, v1 = -1e9, along = 0, cross_ = 0;
		for (const t of s.tris) for (let k = 0; k < 3; k++) {
			const v = S.uv[t * 3 + k][1];
			v0 = Math.min(v0, v);
			v1 = Math.max(v1, v);
		}
		const W = v1 - v0;
		if (W < .001) return;
		b.filter((x) => sides[x.other].kind !== "end").forEach((x, j) => {
			const a = S.uv[x.mine * 3 + x.e], c = S.uv[x.mine * 3 + (x.e + 1) % 3], l = Math.hypot(a[0] - c[0], a[1] - c[1]), m = ((a[1] + c[1]) / 2 - v0) / W;
			if (Math.abs(a[1] - c[1]) > Math.abs(a[0] - c[0])) {
				cross_ += l;
				return;
			}
			if (m < .12) {
				lo.push(E[j]);
				along += l;
			} else if (m > .88) {
				hi.push(E[j]);
				along += l;
			} else cross_ += l * 3;
		});
		if (along < cross_ * 1.2) return;
		const mean = (l) => {
			let k = 0, w = 0;
			for (const x of l) {
				const d = len$1(sub$1(x.a, x.c));
				k += x.k * d;
				w += d;
			}
			return w ? k / w : void 0;
		}, a = mean(lo), c = mean(hi), extra = (l) => {
			const o = l.find((x) => sides[x.o].kind === "edge");
			return o ? sides[o.o].wide * .9 : 0;
		}, ex = [extra(lo), extra(hi)];
		const pale = Math.max(a ?? -9, c ?? -9), dark = Math.min(a ?? 9, c ?? 9), pl = pale > .08 ? pale === a ? 0 : 1 : -1, dk = dark <= .08 ? dark === a ? 0 : 1 : -1;
		for (const t of s.tris) for (let k = 0; k < 3; k++) {
			const q = t * 3 + k, v = S.uv[q][1], d = [v - v0 + ex[0], v1 - v + ex[1]];
			top[q] = pl < 0 ? Math.max(NONE, W) : d[pl];
			bot[q] = dk < 0 ? Math.max(NONE, W) : d[dk];
		}
	});
	const end = Array.from({ length: T }, (_, t) => sides[of[t]].kind === "end");
	let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, flat = 0;
	for (let t = 0; t < T; t++) if (!end[t]) for (let k = 0; k < 3; k++) {
		const q = S.uv[t * 3 + k];
		u0 = Math.min(u0, q[0]);
		u1 = Math.max(u1, q[0]);
		v0 = Math.min(v0, q[1]);
		v1 = Math.max(v1, q[1]);
	}
	for (const s of sides) {
		const l = s.tris.map((t) => {
			const a = S.uv[t * 3][1], b = S.uv[t * 3 + 1][1], c = S.uv[t * 3 + 2][1];
			return [Math.min(a, b, c), Math.max(a, b, c)];
		}).sort((x, y) => x[0] - y[0]);
		let end_ = l[0][1], gap = 0, low = end_;
		for (const [a, b] of l) {
			if (a - end_ > gap) {
				gap = a - end_;
				low = end_;
			}
			end_ = Math.max(end_, b);
		}
		s.v0 = l[0][0];
		s.high = end_ - s.v0;
		if (gap > s.high * .3) {
			s.high -= gap;
			s.cut = [low + gap / 2, gap];
		}
		if (s.kind === "flat") flat = Math.max(flat, s.high);
	}
	const out = {
		sides,
		of,
		n,
		top,
		bot,
		end,
		ends: end.some((x) => x),
		u0,
		u1,
		v0,
		v1,
		flat
	};
	cache.set(S, out);
	return out;
}
/** which way the paper's u runs on this face */
function grain(S, t) {
	const a = S.p[t * 3], e = sub$1(S.p[t * 3 + 1], a), f = sub$1(S.p[t * 3 + 2], a), q = S.uv[t * 3], r = S.uv[t * 3 + 1], s = S.uv[t * 3 + 2], x = r[0] - q[0], y = r[1] - q[1], z = s[0] - q[0], w = s[1] - q[1], d = x * w - z * y;
	if (Math.abs(d) < 1e-9) return [
		1,
		0,
		0
	];
	return norm$1([
		(e[0] * w - f[0] * y) / d,
		(e[1] * w - f[1] * y) / d,
		(e[2] * w - f[2] * y) / d
	]);
}
// ../tower/house/src/math.ts
const add = (a, b) => [
	a[0] + b[0],
	a[1] + b[1],
	a[2] + b[2]
];
const sub = (a, b) => [
	a[0] - b[0],
	a[1] - b[1],
	a[2] - b[2]
];
const mul = (a, k) => [
	a[0] * k,
	a[1] * k,
	a[2] * k
];
/** a + b*k */
const mad = (a, b, k) => [
	a[0] + b[0] * k,
	a[1] + b[1] * k,
	a[2] + b[2] * k
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0]
];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => {
	const l = len(a) || 1;
	return [
		a[0] / l,
		a[1] / l,
		a[2] / l
	];
};
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const smooth = (a, b, x) => {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
/** A seeded dice: r() 0..1, r.f(a,b) between, r.s(a) plus or minus a, r.pick(list) */
function dice(seed) {
	let h = 0x6a09e667;
	for (const c of String(seed)) {
		h = Math.imul(h ^ c.charCodeAt(0), 0xcc9e2d51);
		h = h << 13 | h >>> 19;
	}
	let a = h >>> 0;
	const r = (() => {
		a = a + 0x6d2b79f5 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	});
	r.f = (x, y) => x + (y - x) * r();
	r.s = (x) => (r() * 2 - 1) * x;
	r.pick = (l) => l[Math.floor(r() * l.length)];
	r.int = (x, y) => Math.floor(r.f(x, y + 1));
	for (let i = 0; i < 4; i++) r();
	return r;
}
/** Smooth noise along a line, about -1..1 */
function wave(seed) {
	const r = dice("w" + seed), t = Array.from({ length: 256 }, () => r() * 2 - 1);
	return (x) => {
		const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f);
		return t[i & 255] * (1 - s) + t[i + 1 & 255] * s;
	};
}
// ../tower/house/src/cam.ts
const W = 1600;
const H = 1280;
/** a plane by its normal and distance; ex runs right along it, ey up */
function plane(n, o) {
	n = norm(n);
	const ex = norm(cross([
		0,
		1,
		0
	], n));
	return {
		n,
		o,
		ex,
		ey: cross(n, ex)
	};
}
var Cam = class {
	M;
	T;
	f;
	eye;
	constructor(yaw, pitch, roll, tx, ty, dist, f) {
		const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
		const X = [
			cy,
			0,
			-sy
		], Y = [
			-sp * sy,
			cp,
			-sp * cy
		], Z = [
			cp * sy,
			sp,
			cp * cy
		];
		this.M = [
			[
				cr * X[0] - sr * Y[0],
				cr * X[1] - sr * Y[1],
				cr * X[2] - sr * Y[2]
			],
			[
				sr * X[0] + cr * Y[0],
				sr * X[1] + cr * Y[1],
				sr * X[2] + cr * Y[2]
			],
			Z
		];
		this.T = [
			tx,
			ty,
			-dist
		];
		this.f = f;
		this.eye = [
			0,
			1,
			2
		].map((i) => -(this.M[0][i] * tx + this.M[1][i] * ty - this.M[2][i] * dist));
	}
	/** world point -> place in the 1600 x 1280 picture, and how far in front of the eye */
	pic(p) {
		const M = this.M, T = this.T, x = dot(M[0], p) + T[0], y = dot(M[1], p) + T[1], z = -(dot(M[2], p) + T[2]);
		return [
			W / 2 + this.f * x / z,
			H / 2 - this.f * y / z,
			z
		];
	}
	/** the line of sight through a place in the picture */
	sight(px, py) {
		const a = (px - W / 2) / this.f, b = -(py - H / 2) / this.f, M = this.M;
		return [
			0,
			1,
			2
		].map((i) => M[0][i] * a + M[1][i] * b - M[2][i]);
	}
	/** the point of a plane that is seen at (px, py); `out` steps off the plane towards its front */
	on(p, px, py, out = 0) {
		const d = this.sight(px, py);
		return add(this.eye, mul(d, (p.o + out - dot(p.n, this.eye)) / dot(p.n, d)));
	}
	/** the point at depth z seen at (px, py) */
	deep(px, py, z) {
		const d = this.sight(px, py);
		return add(this.eye, mul(d, (z - this.eye[2]) / d[2]));
	}
	/** the point at height y seen at (px, py) */
	level(px, py, y) {
		const d = this.sight(px, py);
		return add(this.eye, mul(d, (y - this.eye[1]) / d[1]));
	}
	/** the front (or back) of an upright cylinder around (ax, az) seen at (px, py) */
	round(px, py, r, ax = 0, az = 0, back = false) {
		const d = this.sight(px, py), ox = this.eye[0] - ax, oz = this.eye[2] - az, a = d[0] ** 2 + d[2] ** 2, b = 2 * (ox * d[0] + oz * d[2]), c = ox * ox + oz * oz - r * r;
		const q = Math.sqrt(Math.max(0, b * b - 4 * a * c));
		return add(this.eye, mul(d, (-b + (back ? q : -q)) / (2 * a)));
	}
	/** the closest point to an upright axis along the line of sight: its distance is the radius of a silhouette seen there */
	rim(px, py, ax = 0, az = 0) {
		const d = this.sight(px, py), ox = this.eye[0] - ax, oz = this.eye[2] - az, t = -(ox * d[0] + oz * d[2]) / (d[0] ** 2 + d[2] ** 2), p = add(this.eye, mul(d, t));
		return {
			r: Math.hypot(p[0] - ax, p[2] - az),
			y: p[1],
			p
		};
	}
	/** the point of the upright plane through an axis at `deg` (from +z towards +x) seen at (px, py): how far out, how high */
	fan(px, py, deg, ax = 0, az = 0) {
		const a = deg * DEG, n = [
			Math.cos(a),
			0,
			-Math.sin(a)
		], p = this.on({
			n,
			o: n[0] * ax + n[2] * az,
			ex: n,
			ey: n
		}, px, py);
		return {
			r: (p[0] - ax) * Math.sin(a) + (p[2] - az) * Math.cos(a),
			y: p[1],
			p
		};
	}
	toEye(p) {
		return norm(sub(this.eye, p));
	}
};
new Cam(.0455469277, -.0650014141, .00180490515, -1.14812219, -3.97622793, 25.816787, 2808.34059);
new Cam(.0475103867, .172272288, .000860794717, -.710497809, -3.36441422, 35.1438329, 2808.0946);
new Cam(-.867808943, .172421662, .00186577513, -.347406288, -3.41424614, 34.8386768, 2808.09097);
new Cam(-.412733079, .175517943, .00081257911, -.29518093, -3.38423101, 35.0356728, 2808.05765);
// ../tower/house/src/shape.ts
var Shape = class {
	p = [];
	uv = [];
	g = [];
	hull = true;
	tri(a, b, c, ua, ub, uc, g = 0, out) {
		const n = cross(sub(b, a), sub(c, a));
		if (len(n) < 1e-9) return;
		if (out && dot(n, out) < 0) {
			[b, c] = [c, b];
			[ub, uc] = [uc, ub];
		}
		this.p.push(a, b, c);
		this.uv.push(ua, ub, uc);
		this.g.push(g, g, g);
	}
	/** a, b, c, d go round the face */
	quad(a, b, c, d, ua, ub, uc, ud, g = 0, out) {
		if (len(sub(a, c)) <= len(sub(b, d))) {
			this.tri(a, b, c, ua, ub, uc, g, out);
			this.tri(a, c, d, ua, uc, ud, g, out);
		} else {
			this.tri(a, b, d, ua, ub, ud, g, out);
			this.tri(b, c, d, ub, uc, ud, g, out);
		}
	}
	fan(l, u, g = 0, out) {
		for (let i = 1; i + 1 < l.length; i++) this.tri(l[0], l[i], l[i + 1], u[0], u[i], u[i + 1], g, out);
	}
	add(o, du = 0, dv = 0) {
		o.p.forEach((q, i) => {
			this.p.push(q);
			this.uv.push([o.uv[i][0] + du, o.uv[i][1] + dv]);
			this.g.push(o.g[i]);
		});
		return this;
	}
	/** corner normals: faces of one group that meet at less than `crease` degrees are blended, big faces count more */
	normals(crease = 60) {
		const key = (q) => `${Math.round(q[0] * 2e3)},${Math.round(q[1] * 2e3)},${Math.round(q[2] * 2e3)}`;
		const F = [], at = /* @__PURE__ */ new Map(), c = Math.cos(crease * Math.PI / 180);
		for (let i = 0; i < this.p.length; i += 3) F.push(cross(sub(this.p[i + 1], this.p[i]), sub(this.p[i + 2], this.p[i])));
		const U = F.map(norm);
		this.p.forEach((q, i) => {
			const k = key(q);
			const l = at.get(k);
			if (l) l.push(i);
			else at.set(k, [i]);
		});
		const n = [], push = [];
		this.p.forEach((q, i) => {
			const f = i / 3 | 0;
			let s = [
				0,
				0,
				0
			];
			const l = at.get(key(q));
			for (const j of l) {
				const e = j / 3 | 0;
				if (this.g[j] === this.g[i] && dot(U[f], U[e]) > c) s = add(s, F[e]);
			}
			n.push(norm(s));
			const uniq = [];
			for (const j of l) {
				const e = U[j / 3 | 0];
				if (!uniq.some((x) => dot(x, e) > .995)) uniq.push(e);
			}
			let v = norm(uniq.reduce((a, b) => add(a, b), [
				0,
				0,
				0
			]));
			const low = Math.min(...uniq.map((e) => dot(v, e)));
			push.push(mul(v, Math.min(1.6, 1 / Math.max(.35, low))));
		});
		return {
			n,
			push
		};
	}
};
/**
* Pulls a cross-section along a path. sec: corners of the section (x across the front, y towards the viewer).
* iv0: the corner where v = 0. capA/capB: how far the ends are chamfered (0 = straight), false = open.
* front: first and last corner of the front edge, the ends fold out from there.
*/
function sweep(S, sec, st, o = {}) {
	const N = sec.length, iv0 = o.iv0 ?? 0, closed = o.closed ?? true, last = closed ? N : N - 1;
	const turn = Math.sign(sec.reduce((a, q, i) => {
		const r = sec[(i + 1) % N];
		return a + q[0] * r[1] - r[0] * q[1];
	}, 0)) || 1;
	const pt = (s, j) => {
		let [x, y] = sec[j % N];
		if (s.off) {
			const d = s.off(x, y, j % N);
			x += d[0];
			y += d[1];
		}
		return mad(mad(s.c, s.x, x * (s.kx ?? 1)), s.y, y * (s.ky ?? 1));
	};
	let v;
	if (o.v) v = o.v;
	else {
		v = [0];
		for (let j = 0; j < N; j++) v.push(v[j] + Math.hypot(sec[(j + 1) % N][0] - sec[j][0], sec[(j + 1) % N][1] - sec[j][1]));
		const z = v[iv0];
		v = v.map((q) => q - z);
	}
	const u = [o.u0 ?? 0];
	for (let i = 1; i < st.length; i++) u.push(st[i].u ?? u[i - 1] + len(sub(st[i].c, st[i - 1].c)));
	for (let i = 0; i + 1 < st.length; i++) for (let j = 0; j < last; j++) {
		const a = pt(st[i], j), b = pt(st[i + 1], j), c = pt(st[i + 1], j + 1), d = pt(st[i], j + 1), e = sec[(j + 1) % N], f = sec[j % N];
		const face = add(mul(st[i].x, (e[1] - f[1]) * turn), mul(st[i].y, (f[0] - e[0]) * turn));
		S.quad(a, b, c, d, [u[i], v[j]], [u[i + 1], v[j]], [u[i + 1], v[j + 1]], [u[i], v[j + 1]], o.g ? o.g(j) : 0, face);
	}
	const cap = (s, inner, uu, dir, ch) => {
		const out = norm(sub(s.c, inner.c)), [f0] = o.front ?? [iv0, iv0 + 1], yf = sec[f0 % N][1], x0 = sec[f0 % N][0], sg = Math.sign(sec[(o.front ?? [iv0, iv0 + 1])[1] % N][0] - x0) || 1;
		const uvOf = (x, y, extra) => [uu + dir * (extra + (yf - y)), v[f0] + (x - x0) * sg];
		const ring = sec.map((_, j) => pt(s, j)), cen = s.c;
		if (ch > 0) {
			const w = Math.max(...sec.map((q) => Math.abs(q[0]))), h = Math.max(...sec.map((q) => Math.abs(q[1]))), kx = Math.max(.1, 1 - ch / w), ky = Math.max(.1, 1 - ch / h);
			const s2 = {
				...s,
				c: mad(s.c, out, ch),
				kx: (s.kx ?? 1) * kx,
				ky: (s.ky ?? 1) * ky
			}, r2 = sec.map((_, j) => pt(s2, j));
			for (let j = 0; j < N; j++) {
				const k = (j + 1) % N;
				const m = mul(add(add(ring[j], ring[k]), add(r2[j], r2[k])), .25);
				const isF = v[j] >= v[f0] - 1e-6 && v[j + 1] <= v[f0] + Math.abs(sec[(o.front ?? [iv0, iv0 + 1])[1] % N][0] - x0) + 1e-6;
				const A = isF ? [uu, v[j]] : uvOf(sec[j][0], sec[j][1], 0), B = isF ? [uu, v[j + 1]] : uvOf(sec[k][0], sec[k][1], 0);
				S.quad(ring[j], ring[k], r2[k], r2[j], A, B, uvOf(sec[k][0] * kx, sec[k][1] * ky, ch), uvOf(sec[j][0] * kx, sec[j][1] * ky, ch), o.capG ?? 0, add(sub(m, cen), mul(out, ch)));
			}
			S.fan(r2, sec.map((q) => uvOf(q[0] * kx, q[1] * ky, ch)), o.capG ?? 0, out);
		} else S.fan(ring, sec.map((q) => uvOf(q[0], q[1], 0)), o.capG ?? 0, out);
	};
	if (closed && o.capA !== false) cap(st[0], st[1], u[0], -1, o.capA ?? 0);
	if (closed && o.capB !== false) cap(st[st.length - 1], st[st.length - 2], u[u.length - 1], 1, o.capB ?? 0);
	return {
		L: u[u.length - 1],
		v
	};
}
/** a round section with n corners, starting at the back */
function roundSec(r, n, turn = 0) {
	return {
		sec: Array.from({ length: n }, (_, i) => {
			const a = -TAU / 4 + turn + (i + .5) / n * TAU;
			return [-Math.cos(a) * r, Math.sin(a) * r];
		}),
		iv0: Math.floor(n / 2) - 1,
		front: [Math.floor(n / 2) - 1, Math.floor(n / 2)]
	};
}
/** stations along a path: x = up x tangent (across), y = towards the viewer side `face` */
function along(path, face, k) {
	return path.map((c, i) => {
		const t = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), f = typeof face === "function" ? face(i) : face;
		const x = norm(cross(f, t)), y = norm(cross(t, x));
		const s = k ? k(i / (path.length - 1), i) : 1;
		return {
			c,
			x: mul(x, -1),
			y,
			kx: typeof s === "number" ? s : s[0],
			ky: typeof s === "number" ? s : s[1]
		};
	});
}
/** a smooth curve through points (Catmull-Rom), n steps between two of them */
function curve(p, n) {
	const out = [];
	for (let i = 0; i + 1 < p.length; i++) {
		const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
		for (let k = 0; k < n; k++) {
			const t = k / n, t2 = t * t, t3 = t2 * t;
			out.push([
				0,
				1,
				2
			].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
		}
	}
	out.push(p[p.length - 1]);
	return out;
}
// ../tower/house/src/build.ts
const pieces = [];
function put(name, S, col, o = {}) {
	const p = {
		name,
		S,
		col,
		ink: .055,
		crease: 50,
		...o
	};
	pieces.push(p);
	return p;
}
/** Turned on a lathe: rings [radius, height] from the bottom up, n flat sides. The paper: u goes round (at the widest ring), v goes up along the profile. */
function lathe(rings, n, turn = 0, ax = 0, az = 0, o = {}) {
	const S = new Shape(), R = Math.max(...rings.map((r) => r[0])), a0 = o.from ?? 0, a1 = o.to ?? 360, m = Math.round(n * (a1 - a0) / 360);
	const v = [0];
	for (let j = 1; j < rings.length; j++) v.push(v[j - 1] + Math.hypot(rings[j][0] - rings[j - 1][0], rings[j][1] - rings[j - 1][1]));
	const P = (i, j) => {
		const a = (turn + a0 + i * 360 / n) * DEG, w = o.wob ? o.wob(i % n, j) : [0, 0], r = rings[j][0] + w[0];
		return [
			ax + r * Math.sin(a),
			rings[j][1] + w[1],
			az + r * Math.cos(a)
		];
	};
	const U = (i) => (a0 + i * 360 / n) * DEG * R;
	for (let i = 0; i < m; i++) for (let j = 0; j + 1 < rings.length; j++) {
		if (o.skip?.(turn + a0 + (i + .5) * 360 / n, (rings[j][1] + rings[j + 1][1]) / 2)) continue;
		const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
		const up = sub(rings[j + 1][0] + rings[j + 1][1] > -1e9 ? mul(add(c, d), .5) : c, mul(add(a, b), .5)), side = sub(b, a), nrm = cross(side, up);
		S.quad(a, b, c, d, [U(i), v[j]], [U(i + 1), v[j]], [U(i + 1), v[j + 1]], [U(i), v[j + 1]], 0, len(nrm) > 1e-9 ? nrm : void 0);
	}
	const cap = (j, dir) => {
		const l = Array.from({ length: m }, (_, i) => P(i, j)), r = rings[j][0], y0 = v[j] + dir * r;
		S.fan(l, l.map((_, i) => {
			const a = (a0 + i * 360 / n) * DEG;
			return [Math.sin(a) * r, y0 - dir * Math.cos(a) * r];
		}), 1, [
			0,
			dir,
			0
		]);
	};
	if (o.capTop) cap(rings.length - 1, 1);
	if (o.capBottom) cap(0, -1);
	return S;
}
/** A round (n-sided) rod along a path; r may change along the way. */
function rod(path, r, n = 8, o = {}) {
	const S = new Shape(), R = typeof r === "number" ? r : Math.max(...Array.from({ length: 9 }, (_, i) => r(i / 8))), { sec, iv0, front } = roundSec(R, n, o.turn ?? 0);
	const st = along(path, o.face ?? [
		0,
		0,
		1
	], (t) => (typeof r === "number" ? r : r(t)) / R), e = o.end ?? .02, [ea, eb] = Array.isArray(e) ? e : [e, e];
	sweep(S, sec, st, {
		iv0,
		front,
		capA: ea,
		capB: eb
	});
	return S;
}
/** cuts an outline into triangles by clipping ears */
function tris(p) {
	const turned = p.reduce((a, q, i) => {
		const r = p[(i + 1) % p.length];
		return a + q[0] * r[1] - r[0] * q[1];
	}, 0) < 0, l = p.map((_, i) => i);
	if (turned) l.reverse();
	const out = [], X = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
	let guard = 0;
	while (l.length > 3 && guard++ < 4e3) {
		let done = false, best = -1, bq = -1;
		for (let i = 0; i < l.length; i++) {
			const a = l[(i + l.length - 1) % l.length], b = l[i], c = l[(i + 1) % l.length], k = X(p[a], p[b], p[c]);
			if (k <= 1e-12) continue;
			if (l.some((q) => q !== a && q !== b && q !== c && X(p[a], p[b], p[q]) >= -1e-12 && X(p[b], p[c], p[q]) >= -1e-12 && X(p[c], p[a], p[q]) >= -1e-12)) continue;
			const L = Math.max(Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]), Math.hypot(p[c][0] - p[b][0], p[c][1] - p[b][1]), Math.hypot(p[a][0] - p[c][0], p[a][1] - p[c][1])), q = k / (L * L);
			if (q > bq) {
				bq = q;
				best = i;
			}
		}
		if (best >= 0) {
			const i = best;
			out.push([
				l[(i + l.length - 1) % l.length],
				l[i],
				l[(i + 1) % l.length]
			]);
			l.splice(i, 1);
			done = true;
		}
		if (!done) l.splice(0, 1);
	}
	if (l.length === 3) out.push([
		l[0],
		l[1],
		l[2]
	]);
	return out;
}
/** an eight-sided bolt head sitting on a surface: a low dome with a flat rim */
function bolt(c, n, r, h = r * .6, sides = 8, turn = .4) {
	const S = new Shape();
	n = norm(n);
	const x = norm(cross(Math.abs(n[1]) > .9 ? [
		0,
		0,
		1
	] : [
		0,
		1,
		0
	], n)), y = cross(n, x);
	const ring = (k, z) => Array.from({ length: sides }, (_, i) => {
		const a = turn + i / sides * TAU;
		return add(mad(c, n, z), add(mul(x, Math.cos(a) * r * k), mul(y, Math.sin(a) * r * k)));
	});
	const uv = (k, i) => {
		const a = turn + i / sides * TAU;
		return [Math.cos(a) * r * k, Math.sin(a) * r * k];
	};
	const L = [
		[
			1,
			-.05,
			1.35
		],
		[
			1,
			h * .35,
			1
		],
		[
			.62,
			h * .85,
			.62
		],
		[
			0,
			h,
			0
		]
	], R = L.slice(0, 3).map(([k, z]) => ring(k, z));
	for (let q = 0; q < 2; q++) for (let i = 0; i < sides; i++) {
		const j = (i + 1) % sides;
		S.quad(R[q][i], R[q][j], R[q + 1][j], R[q + 1][i], uv(L[q][2], i), uv(L[q][2], i + 1), uv(L[q + 1][2], i + 1), uv(L[q + 1][2], i), 0, add(n, mul(sub(R[q][i], c), 1 / r)));
	}
	const top = mad(c, n, h);
	for (let i = 0; i < sides; i++) S.tri(R[2][i], R[2][(i + 1) % sides], top, uv(.62, i), uv(.62, i + 1), [0, 0], 0, n);
	return S;
}
// ../tower/tower/src/kit.ts
const matOf = /* @__PURE__ */ new Map();
const GRAY = {
	"painted plank": "#8f9aa0",
	"bare wood": "#a89a86",
	iron: "#6f7478",
	brass: "#b3a270",
	glass: "#c9d2cf",
	"clear glass": "#dfe6e2",
	cloth: "#7d6f66",
	rope: "#a39a88",
	porcelain: "#d9d6cc",
	plaster: "#c4b9a5",
	stone: "#8d8a84",
	ivory: "#ddd3bb",
	paper: "#d8d0bc",
	feather: "#d5d6d2",
	leather: "#80604a"
};
/** puts one named piece into the tower */
function part(name, mat, S, o = {}) {
	if (matOf.has(name)) throw new Error("two pieces are called " + name);
	matOf.set(name, mat);
	return put(name, S, GRAY[mat], {
		ink: .06,
		crease: /wood|plank|ivory/.test(mat) ? 38 : 50,
		...o
	});
}
/** the same shape somewhere else; its paper stays as it is */
const moved = (S, f) => {
	const o = new Shape();
	o.p = S.p.map(f);
	o.uv = S.uv.slice();
	o.g = S.g.slice();
	return o;
};
const turnX = (a) => {
	const c = Math.cos(a * DEG), s = Math.sin(a * DEG);
	return (p) => [
		p[0],
		p[1] * c - p[2] * s,
		p[1] * s + p[2] * c
	];
};
const turnY = (a) => {
	const c = Math.cos(a * DEG), s = Math.sin(a * DEG);
	return (p) => [
		p[0] * c + p[2] * s,
		p[1],
		-p[0] * s + p[2] * c
	];
};
const turnZ = (a) => {
	const c = Math.cos(a * DEG), s = Math.sin(a * DEG);
	return (p) => [
		p[0] * c - p[1] * s,
		p[0] * s + p[1] * c,
		p[2]
	];
};
const shift = (q) => (p) => add(p, q);
/** one after the other, the first one first */
const then = (...f) => (p) => f.reduce((q, g) => g(q), p);
/** upright plane facing the reader, `z` in front of the wall; its s is x, its t is y */
const FACE = plane([
	0,
	0,
	1
], 0);
plane([
	1,
	0,
	0
], 0);
/** the ground, seen from above: corners are [x, -z], so minus is towards the reader */
const FLOOR = {
	n: [
		0,
		1,
		0
	],
	o: 0,
	ex: [
		1,
		0,
		0
	],
	ey: [
		0,
		0,
		-1
	]
};
/** a smooth closed or open line through points in the plane */
const bendy = (l, n = 4, closed = false) => {
	const out = [], N = l.length, g = (i) => closed ? l[(i + N) % N] : l[Math.max(0, Math.min(N - 1, i))];
	for (let i = 0; i < (closed ? N : N - 1); i++) {
		const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
		for (let k = 0; k < n; k++) {
			const t = k / n, t2 = t * t, t3 = t2 * t;
			out.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
		}
	}
	if (!closed) out.push(l[N - 1]);
	return out;
};
// ../tower/tower/src/forms.ts
/**
* A piece of timber along a path: a plank, a post, a bent beam. `w` across the front, `d` deep, its front looking towards `face`.
* u runs along the grain, v = 0 at the front's first edge, the sides fold out from there.
*/
function wood(path, w, d, face, o = {}) {
	const r = dice(o.seed ?? "wood"), n0 = path.length - 1, m = o.m ?? 3, e = Math.min(o.edge ?? .05, w * .3, d * .45), S = new Shape(), cr = o.crooked ?? 0;
	const chip = o.chip === void 0 ? [.05, .05] : Array.isArray(o.chip) ? o.chip : [o.chip, o.chip];
	const st = path.map((c, i) => {
		const t = i / n0, T = norm(sub(path[Math.min(n0, i + 1)], path[Math.max(0, i - 1)])), f = typeof face === "function" ? face(t) : face;
		let x = norm(cross(T, f)), y = norm(cross(x, T));
		if (o.twist) {
			const a = o.twist * (t - .5) * DEG, X = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
			y = add(mul(y, Math.cos(a)), mul(x, -Math.sin(a)));
			x = X;
		}
		return {
			c,
			T,
			x,
			y,
			t,
			W: w * (o.wide?.(t) ?? 1),
			D: d * (o.deep?.(t) ?? 1),
			l: r.s(cr),
			r: r.s(cr),
			z: r.s(cr * .7)
		};
	});
	const sec = [
		{
			a: 0,
			b: -1,
			ea: 0,
			eb: 0,
			front: false
		},
		{
			a: -1,
			b: -1,
			ea: 1,
			eb: 0,
			front: false
		},
		{
			a: -1,
			b: -1,
			ea: 0,
			eb: 1,
			front: false
		},
		{
			a: -1,
			b: 1,
			ea: 0,
			eb: -1,
			front: false
		}
	];
	for (let j = 0; j <= m; j++) sec.push({
		a: -1 + 2 * j / m,
		b: 1,
		ea: j === 0 ? 1 : j === m ? -1 : 0,
		eb: 0,
		front: true
	});
	sec.push({
		a: 1,
		b: 1,
		ea: 0,
		eb: -1,
		front: false
	}, {
		a: 1,
		b: -1,
		ea: 0,
		eb: 1,
		front: false
	}, {
		a: 1,
		b: -1,
		ea: -1,
		eb: 0,
		front: false
	});
	const N = sec.length, cutAt = [0, 1].map(() => [r.s(1), r.s(.7)]), rough = [0, 1].map(() => Array.from({ length: N }, () => r.s(.35))), jag = (k, j) => cutAt[k][0] * sec[j].a * .7 + cutAt[k][1] * sec[j].b * .5 + rough[k][j];
	/** point j of station i; `inn` pulls it inwards for the chamfer at the ends */
	const pt = (i, j, inn = 0) => {
		const s = st[i], q = sec[j % N], hw = s.W / 2 - inn, hd = s.D / 2 - inn;
		let a = q.a * hw + q.ea * e, b = q.b * hd + q.eb * e + (o.keep ? (d - s.D) / 2 : 0);
		a += q.a < 0 ? s.l * -q.a : s.r * q.a;
		if (q.front) b += s.z + (o.belly ?? 0) * (1 - q.a * q.a);
		for (const [at, side, deep, long] of o.nicks ?? []) if (side * q.a > .5) a -= side * deep * clamp(1 - Math.abs(s.t - at) / long * 2);
		let p = mad(mad(s.c, s.x, a), s.y, b);
		if (i === 0 || i === n0) {
			const k = i ? 1 : 0;
			p = mad(p, s.T, (i ? 1 : -1) * (chip[k] * jag(k, j % N) + inn));
		}
		return p;
	};
	const mid = n0 >> 1, v = [0];
	for (let j = 0; j < N; j++) v.push(v[j] + len(sub(pt(mid, j + 1), pt(mid, j))));
	const v0 = v[4];
	const u = [o.u0 ?? 0];
	for (let i = 1; i <= n0; i++) u.push(u[i - 1] + len(sub(st[i].c, st[i - 1].c)));
	for (let i = 0; i < n0; i++) for (let j = 0; j < N; j++) {
		const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), D = pt(i, j + 1);
		S.quad(a, b, c, D, [u[i], v[j] - v0], [u[i + 1], v[j] - v0], [u[i + 1], v[j + 1] - v0], [u[i], v[j + 1] - v0], 0, sub(mul(add(add(a, b), add(c, D)), .25), mul(add(st[i].c, st[i + 1].c), .5)));
	}
	const ee = Math.min(e, Math.min(w, d) * .22);
	for (const [i, side] of [[0, -1], [n0, 1]]) {
		const s = st[i], ring = sec.map((_, j) => pt(i, j)), R = sec.map((_, j) => pt(i, j, ee)), out = mul(s.T, side), c = mul(ring.reduce((a, b) => add(a, b), [
			0,
			0,
			0
		]), 1 / N), cc = mul(R.reduce((a, b) => add(a, b), [
			0,
			0,
			0
		]), 1 / N);
		const uv = (p, x) => {
			const q = sub(p, s.c);
			return [u[i] + side * (x + (s.D / 2 - dot(q, s.y))), dot(q, s.x) + s.W / 2];
		};
		for (let j = 0; j < N; j++) {
			const h = (j + 1) % N;
			S.quad(ring[j], ring[h], R[h], R[j], uv(ring[j], 0), uv(ring[h], 0), uv(R[h], ee), uv(R[j], ee), 0, add(mul(out, .5), norm(sub(mul(add(ring[j], ring[h]), .5), c))));
			S.tri(R[j], R[h], cc, uv(R[j], ee), uv(R[h], ee), uv(cc, ee), 1, out);
		}
	}
	return S;
}
/** a straight plank from a to b; bow moves its middle line */
const plank = (a, b, w, d, face, o = {}) => {
	const n = o.n ?? 3;
	return wood(Array.from({ length: n + 1 }, (_, i) => {
		const t = i / n, p = [
			mix(a[0], b[0], t),
			mix(a[1], b[1], t),
			mix(a[2], b[2], t)
		];
		return o.bow ? add(p, o.bow(t)) : p;
	}), w, d, face, o);
};
const N2 = (x, y) => {
	const l = Math.hypot(x, y) || 1;
	return [x / l, y / l];
};
/** A flat shape cut out of thick stuff with a round front edge and a smaller round back edge: brackets, buttons, plates. Outline [s, t] on a plane, grain in degrees. */
function loaf(p, pts, z0, z1, round = .08, o = {}) {
	if (pts.reduce((a, q, i) => {
		const r = pts[(i + 1) % pts.length];
		return a + q[0] * r[1] - r[0] * q[1];
	}, 0) < 0) pts = [...pts].reverse();
	const S = new Shape(), n = pts.length, g = (o.grain ?? 0) * DEG, cg = Math.cos(g), sg = Math.sin(g), steps = o.steps ?? 2, back = Math.min(round * .6, (z1 - z0) * .3);
	const at = (q, z) => add(add(mul(p.n, p.o + z), mul(p.ex, q[0])), mul(p.ey, q[1])), uv = (q) => [q[0] * cg + q[1] * sg, -q[0] * sg + q[1] * cg];
	const inn = pts.map((q, i) => {
		const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], e = N2(q[0] - a[0], q[1] - a[1]), f = N2(b[0] - q[0], b[1] - q[1]), m = N2(-e[1] - f[1], e[0] + f[0]), c = Math.max(.45, -m[0] * e[1] + m[1] * e[0]);
		return [m[0] / c, m[1] / c];
	}), ins = (d) => pts.map((q, i) => [q[0] + inn[i][0] * d, q[1] + inn[i][1] * d]);
	const rings = [
		{
			l: ins(back),
			z: z0,
			v: z1 - z0 + back
		},
		{
			l: pts,
			z: z0 + back,
			v: z1 - z0 - back
		},
		{
			l: pts,
			z: z1 - round,
			v: round
		}
	];
	for (let k = 1; k <= steps; k++) {
		const a = k / steps * 90 * DEG;
		rings.push({
			l: ins(round * (1 - Math.cos(a))),
			z: z1 - round + round * Math.sin(a),
			v: round * (1 - k / steps)
		});
	}
	for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) {
		const j = (i + 1) % n, A = rings[k], B = rings[k + 1], e = N2(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]), o3 = add(add(mul(p.ex, e[1]), mul(p.ey, -e[0])), mul(p.n, k === 0 ? -.6 : k < 2 ? 0 : .3 + k * .3)), off = (q, v) => uv([q[0] + e[1] * v, q[1] - e[0] * v]);
		S.quad(at(A.l[i], A.z), at(A.l[j], A.z), at(B.l[j], B.z), at(B.l[i], B.z), off(pts[i], A.v), off(pts[j], A.v), off(pts[j], B.v), off(pts[i], B.v), 0, o3);
	}
	const F = rings[rings.length - 1], B = rings[0];
	for (const [a, b, c] of tris(F.l)) S.tri(at(F.l[a], z1), at(F.l[b], z1), at(F.l[c], z1), uv(F.l[a]), uv(F.l[b]), uv(F.l[c]), 0, p.n);
	for (const [a, b, c] of tris(B.l)) S.tri(at(B.l[a], z0), at(B.l[b], z0), at(B.l[c], z0), uv(B.l[a]), uv(B.l[b]), uv(B.l[c]), 0, mul(p.n, -1));
	return S;
}
/** A rope or a cable along a path, round, with small lumps you can feel in the outline. */
function cord(path, r, o = {}) {
	const S = new Shape(), n = path.length - 1, k = o.sides ?? 7, w = wave(o.seed ?? "cord"), R = (t) => typeof r === "number" ? r : r(t);
	let X = [
		1,
		0,
		0
	];
	const fr = path.map((c, i) => {
		const T = norm(sub(path[Math.min(n, i + 1)], path[Math.max(0, i - 1)])), q = sub(X, mul(T, dot(X, T)));
		X = len(q) < .2 ? norm(cross(Math.abs(T[2]) > .9 ? [
			0,
			1,
			0
		] : [
			0,
			0,
			1
		], T)) : norm(q);
		return {
			c,
			x: X,
			y: cross(T, X),
			T
		};
	}), us = [0];
	for (let i = 1; i <= n; i++) us.push(us[i - 1] + len(sub(path[i], path[i - 1])));
	const pt = (i, j) => {
		const f = fr[i], a = j % k / k * TAU, q = R(i / n) * (1 + (o.lump ?? 0) * w(i * 1.7 + j % k * 3.1));
		return add(f.c, add(mul(f.x, Math.cos(a) * q), mul(f.y, Math.sin(a) * q)));
	}, per = TAU * R(.5) / k;
	for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) S.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), [us[i], j * per], [us[i + 1], j * per], [us[i + 1], (j + 1) * per], [us[i], (j + 1) * per], 0, sub(mul(add(pt(i, j), pt(i + 1, j + 1)), .5), mul(add(fr[i].c, fr[i + 1].c), .5)));
	for (const [i, s] of [[0, -1], [n, 1]]) {
		const f = fr[i], c = mad(f.c, f.T, s * R(i / n) * .35);
		for (let j = 0; j < k; j++) S.tri(pt(i, j), pt(i, j + 1), c, [us[i], j * per], [us[i], (j + 1) * per], [us[i] + s * .1, (j + .5) * per], 0, mul(f.T, s));
	}
	return S;
}
/** a wire wound round a line from a to b: `turns` times, `R` wide, `r` thick */
const coil = (a, b, R, r, turns, o = {}) => {
	const T = norm(sub(b, a)), X = norm(cross(Math.abs(T[1]) > .9 ? [
		0,
		0,
		1
	] : [
		0,
		1,
		0
	], T)), Y = cross(T, X), n = Math.round(turns * (o.per ?? 8)), at = (t) => typeof R === "number" ? R : R(t);
	return cord(Array.from({ length: n + 1 }, (_, i) => {
		const t = i / n, w = (o.from ?? 0) * DEG + t * turns * TAU;
		return add([
			mix(a[0], b[0], t),
			mix(a[1], b[1], t),
			mix(a[2], b[2], t)
		], add(mul(X, Math.cos(w) * at(t)), mul(Y, Math.sin(w) * at(t))));
	}), r, { sides: o.sides ?? 5 });
};
/** A thin thing with two sides: cloth, lace, a rug. P(u, v) with u and v from 0 to 1; t = how thick. The paper is in metres, u along the cloth. */
function cloth(P, nu, nv, t, size) {
	const S = new Shape(), g = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => P(i / nu, j / nv)));
	const nn = g.map((c, i) => c.map((_, j) => norm(cross(sub(g[Math.min(nu, i + 1)][j], g[Math.max(0, i - 1)][j]), sub(g[i][Math.max(0, j - 1)], g[i][Math.min(nv, j + 1)])))));
	const at = (i, j, s) => mad(g[i][j], nn[i][j], s * t / 2), uv = (i, j) => [i / nu * size[0], j / nv * size[1]];
	for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const s of [1, -1]) S.quad(at(i, j, s), at(i + 1, j, s), at(i + 1, j + 1, s), at(i, j + 1, s), uv(i, j), uv(i + 1, j), uv(i + 1, j + 1), uv(i, j + 1), 0, mul(nn[i][j], s));
	const edge = (a, b, o) => S.quad(at(...a, 1), at(...b, 1), at(...b, -1), at(...a, -1), uv(...a), uv(...b), uv(...b), uv(...a), 0, o);
	for (let i = 0; i < nu; i++) {
		edge([i, 0], [i + 1, 0], sub(g[i][0], g[i][1]));
		edge([i, nv], [i + 1, nv], sub(g[i][nv], g[i][nv - 1]));
	}
	for (let j = 0; j < nv; j++) {
		edge([0, j], [0, j + 1], sub(g[0][j], g[1][j]));
		edge([nu, j], [nu, j + 1], sub(g[nu][j], g[nu - 1][j]));
	}
	return S;
}
/** A stuffed thing along a line: a leather pad, a bolster. Every station says where its middle is, how far it goes to both sides (w) and up and down (h); flat < 1 makes it squarer, 1 is an ellipse. */
function stuffed(st, n = 16, square = [.5, .7]) {
	const S = new Shape(), m = st.length - 1, p = (v, e) => Math.sign(v) * Math.abs(v) ** e;
	const P = (i, j) => {
		const s = st[i], a = j % n / n * TAU;
		return add(s.c, add(mul(s.side, p(Math.cos(a), square[0]) * s.w), mul(s.up, p(Math.sin(a), square[1]) * s.h)));
	};
	const u = [0];
	for (let i = 1; i <= m; i++) u.push(u[i - 1] + len(sub(st[i].c, st[i - 1].c)));
	const v = [0], q = m >> 1;
	for (let j = 0; j < n; j++) v.push(v[j] + len(sub(P(q, j + 1), P(q, j))));
	for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) S.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [u[i], v[j]], [u[i + 1], v[j]], [u[i + 1], v[j + 1]], [u[i], v[j + 1]], 0, sub(mul(add(P(i, j), P(i + 1, j + 1)), .5), mul(add(st[i].c, st[i + 1].c), .5)));
	for (const [i, s] of [[0, -1], [m, 1]]) {
		const T = mul(norm(sub(st[Math.min(m, i + 1)].c, st[Math.max(0, i - 1)].c)), s), c = mad(st[i].c, T, st[i].h * .5);
		for (let j = 0; j < n; j++) S.tri(P(i, j), P(i, j + 1), c, [u[i], v[j]], [u[i], v[j + 1]], [u[i] + s * st[i].h, (v[j] + v[j + 1]) / 2], 0, T);
	}
	return S;
}
// ../tower/tower/src/tower.ts
const Z = [
	0,
	0,
	1
];
const UP = [
	0,
	1,
	0
];
const LEFT = bendy([
	[-3.16, .5],
	[-3.6, 1.4],
	[-4.04, 2.7],
	[-4.02, 4.2],
	[-3.72, 5.8],
	[-3.56, 7.2],
	[-3.64, 8.5],
	[-3.62, 9.3],
	[-3.3, 10.04],
	[-2.5, 10.42]
], 5);
const RIGHT_ = bendy([
	[4.64, .76],
	[5.1, 1.6],
	[5.1, 2.6],
	[4.42, 3.9],
	[3.7, 5.2],
	[3.38, 6.7],
	[3.4, 7.9],
	[3.44, 9],
	[3.22, 9.9],
	[2.56, 10.33],
	[1.6, 10.42]
], 5);
/** a line you can ask: where is it after s metres, which way is out, where is it at a height */
function rail(l, side) {
	const s = [0];
	for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
	const all = s[s.length - 1], find = (q) => {
		let i = 1;
		while (i < s.length - 1 && s[i] < q) i++;
		return i;
	};
	const at = (q) => {
		const i = find(q), t = (q - s[i - 1]) / (s[i] - s[i - 1]);
		return [mix(l[i - 1][0], l[i][0], t), mix(l[i - 1][1], l[i][1], t)];
	};
	const out = (q) => {
		const a = at(Math.max(0, q - .25)), b = at(Math.min(all, q + .25)), x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y);
		return side < 0 ? [-y / d, x / d] : [y / d, -x / d];
	};
	const x = (y) => {
		for (let i = 1; i < l.length; i++) if (l[i][1] >= y) {
			const t = (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1]);
			return mix(l[i - 1][0], l[i][0], t);
		}
		return l[l.length - 1][0];
	};
	const up = (y) => {
		for (let i = 1; i < l.length; i++) if (l[i][1] >= y) return mix(s[i - 1], s[i], (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1]));
		return all;
	};
	return {
		all,
		at,
		out,
		x,
		up,
		side
	};
}
/** how much fuller the front is at a height: most at the hip */
const hip = (y) => Math.exp(-(((y - 2.1) / 1.5) ** 2));
const L = rail(LEFT, -1);
const R = rail(RIGHT_, 1);
/** how the box gets smaller to the back and swells a little in between */
const deep = (p, z) => {
	const t = clamp(-z / 3.6), k = 1 + .035 * Math.sin(t * Math.PI) - .07 * t * t;
	return [
		.35 + (p[0] - .35) * k,
		.3 + (p[1] - .3) * (1 + .012 * Math.sin(t * Math.PI) - .03 * t * t),
		z
	];
};
function strakes(r, name, cuts) {
	const d = dice(name);
	for (let k = 0; k + 1 < cuts.length; k++) {
		const a = cuts[k] * r.all, b = cuts[k + 1] * r.all, m = (a + b) / 2, P = r.at(a), Q = r.at(b), n = r.out(m), w = Math.hypot(Q[0] - P[0], Q[1] - P[1]) + .16, tip = 5.5 + d.s(1.6), up = [-n[1] * r.side, n[0] * r.side];
		const f = add(mul([
			n[0],
			n[1],
			0
		], Math.cos(tip * DEG)), mul([
			up[0],
			up[1],
			0
		], Math.sin(tip * DEG))), c = r.at(m), out = .02 + d.s(.025), z0 = -3.5 + d.s(.12), z1 = -.06 + d.s(.05), tilt = d.s(.05);
		part(name + k, "painted plank", wood([
			0,
			1,
			2,
			3,
			4
		].map((i) => {
			const z = mix(z0, z1, i / 4), t = (i / 4 - .5) * tilt;
			return deep([c[0] + n[0] * out + up[0] * t, c[1] + n[1] * out + up[1] * t], z);
		}), w, .24, f, {
			seed: name + k,
			edge: .06,
			crooked: .025,
			chip: .05,
			belly: .03,
			twist: d.s(2)
		}));
	}
}
strakes(L, "left", [
	0,
	.085,
	.185,
	.28,
	.385,
	.485,
	.58,
	.68,
	.775,
	.865,
	.985
]);
strakes(R, "right", [
	0,
	.09,
	.18,
	.285,
	.385,
	.48,
	.585,
	.69,
	.785,
	.88,
	.985
]);
{
	const ring = (k, q) => [...LEFT.filter((_, i) => i % 5 === 0), ...[...RIGHT_].reverse().filter((_, i) => i % 5 === 0)].map((p) => {
		const c = deep(p, k);
		return [.35 + (c[0] - .35) * q, 5 + (c[1] - 5) * q];
	});
	part("back", "bare wood", loaf(FACE, ring(-3.4, .965), -3.62, -3.36, .08, { grain: 90 }));
	part("inside", "plaster", loaf(FACE, ring(-1, .93), -3.3, -1.15, .02));
	part("crown", "bare wood", plank([
		-3.1,
		10.2,
		-1.75
	], [
		2.7,
		10.2,
		-1.75
	], 3.3, .34, UP, {
		seed: "crown",
		n: 1,
		m: 1
	}));
	part("floor", "bare wood", plank([
		-3.4,
		.68,
		-1.6
	], [
		4.6,
		.94,
		-1.6
	], 3.5, .24, UP, { seed: "floor" }));
}
const SPEAKER = {
	x: -1.08,
	y: 4.06,
	r: 2.22
};
const DIAL = {
	x: .24,
	y: 7.36,
	r: 2.5
};
const PORT = {
	x: 2.56,
	y: 5.62,
	r: .8
};
const DOOR = {
	x: 3.42,
	y: 1.5,
	r: 1.18
};
const HOLES = [
	{
		...SPEAKER,
		r: 1.98
	},
	{
		...DIAL,
		r: 2.26,
		half: true
	},
	{
		...PORT,
		r: .66
	},
	{
		...DOOR,
		r: 1.12
	}
];
/** fewer corners where the line is straight anyway */
function lean(l, tol) {
	if (l.length < 3) return l;
	const a = l[0], b = l[l.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
	let m = 0, k = 0;
	l.forEach((p, i) => {
		const q = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / d;
		if (q > m) {
			m = q;
			k = i;
		}
	});
	return m <= tol ? [a, b] : [...lean(l.slice(0, k + 1), tol).slice(0, -1), ...lean(l.slice(k), tol)];
}
/** one row of boards. fr: where the joints are, 0 = left edge, 1 = right edge; bow: how far each joint bends sideways; crack: one joint that has opened */
function front(name, fr, bow, y0, y1, crack) {
	const d = dice(name), open = (i, y) => .02 + (crack?.i === i ? crack.wide * Math.exp(-(((y - crack.y) / .75) ** 2)) : 0);
	const edges = fr.map((f, i) => {
		const w = wave(name + i), inn = i === 0 ? .2 : i === fr.length - 1 ? -.2 : 0;
		return (y) => mix(L.x(y), R.x(y), f) + inn + (inn ? 0 : bow[i] * Math.sin(clamp((y - y0) / (y1 - y0)) * Math.PI) + .03 * w(y * .6));
	});
	for (let k = 0; k + 1 < fr.length; k++) {
		const runs = [];
		let run = [], bitten = false;
		const lo = y0 + d.s(.07), hi = y1 + d.s(.07);
		for (let i = 0, n = Math.round((hi - lo) / .07); i <= n; i++) {
			const y = mix(lo, hi, i / n);
			let a = edges[k](y) + open(k, y), b = edges[k + 1](y) - open(k + 1, y);
			for (const h of HOLES) {
				const q = h.r * h.r - (y - h.y) ** 2;
				if (q <= 0 || h.half && y < h.y - .3) continue;
				const w = Math.sqrt(q), l = h.x - w, r = h.x + w;
				if (r <= a || l >= b) continue;
				bitten = true;
				if (l - a >= b - r) b = Math.max(a, l);
				else a = Math.min(b, r);
			}
			if (b - a > .1) run.push([
				y,
				a,
				b
			]);
			else if (run.length) {
				runs.push(run);
				run = [];
			}
		}
		if (run.length) runs.push(run);
		if (!bitten) {
			const n = 7, r = runs[0], g = (t) => r[Math.round(t * (r.length - 1))], w0 = g(.5)[2] - g(.5)[1], z = -.07 + d.s(.03), sw = d.s(.03);
			part(name + k, "painted plank", wood(Array.from({ length: 8 }, (_, i) => {
				const [y, a, b] = g(i / n);
				return [
					(a + b) / 2,
					y,
					z + .09 * hip(y) + sw * Math.sin(i / n * Math.PI)
				];
			}), w0, .26, Z, {
				seed: name + k,
				wide: (t) => (g(t)[2] - g(t)[1]) / w0,
				edge: .055,
				crooked: .012,
				chip: .05,
				belly: .025,
				twist: d.s(4),
				m: 2
			}));
			continue;
		}
		runs.filter((r) => r[r.length - 1][0] - r[0][0] > .2).forEach((r, j) => {
			const pts = [...lean(r.map(([y, , b]) => [b, y]), .014), ...lean(r.map(([y, a]) => [a, y]), .014).reverse()], cy = (r[0][0] + r[r.length - 1][0]) / 2, cx = (r[0][1] + r[0][2]) / 2, z = .05 + d.s(.045) + .06 * hip(cy);
			part(name + k + (runs.length > 1 ? "abc"[j] : ""), "painted plank", moved(loaf(FACE, pts, -.24, 0, .055, { grain: 90 }), then(shift([
				-cx,
				-cy,
				0
			]), turnX(d.s(.6)), turnY(d.s(1.8)), shift([
				cx,
				cy,
				z
			]))));
		});
	}
}
front("low", [
	0,
	.09,
	.245,
	.345,
	.505,
	.62,
	.78,
	.865,
	1
], [
	0,
	.05,
	-.07,
	.08,
	.05,
	.17,
	.1,
	-.06,
	0
], .72, 6.98, {
	i: 5,
	y: 4.55,
	wide: .075
});
front("high", [
	0,
	.12,
	.3,
	.385,
	.56,
	.66,
	.84,
	1
], [
	0,
	.07,
	-.05,
	.06,
	-.08,
	.05,
	-.06,
	0
], 7.1, 10.4);
part("patch", "bare wood", plank([
	.98,
	4.18,
	.2
], [
	2.02,
	4.98,
	.21
], .34, .1, Z, {
	seed: "patch",
	n: 3,
	edge: .03,
	crooked: .02,
	chip: .07,
	bow: (t) => [
		0,
		.03 * Math.sin(t * 3),
		.015 * Math.sin(t * 3)
	],
	nicks: [[
		.7,
		1,
		.05,
		.2
	]]
}));
for (const [i, x, y] of [
	[
		0,
		1.13,
		4.24
	],
	[
		1,
		1.2,
		4.42
	],
	[
		2,
		1.86,
		4.88
	]
]) part("patch-nail" + i, "iron", bolt([
	x,
	y,
	.26
], Z, .055));
function beam(name, r, a, b, w, o = {}) {
	const n = o.n ?? 6;
	part(name, "bare wood", wood(Array.from({ length: n + 1 }, (_, i) => {
		const s = mix(a, b, i / n), p = r.at(s), q = r.out(s), k = o.inn ?? w * .42;
		return [
			p[0] - q[0] * k,
			p[1] - q[1] * k,
			(o.z ?? .1) + .11 * hip(p[1])
		];
	}), w, o.d ?? .6, Z, {
		seed: name,
		edge: .09,
		crooked: .035,
		chip: .06,
		belly: .03,
		...o
	}));
}
beam("frame-left-low", L, .02, L.up(5.05), .62, {
	wide: (t) => 1.08 - .16 * t + .05 * Math.sin(t * 9),
	nicks: [[
		.62,
		-1,
		.1,
		.16
	]]
});
beam("frame-left-high", L, L.up(4.95), L.up(8.72), .56, {
	z: .07,
	wide: (t) => .96 + .09 * Math.sin(t * 5 + 1),
	nicks: [[
		.4,
		1,
		.07,
		.2
	]]
});
beam("frame-left-shoulder", L, L.up(8.6), L.all - .1, .6, {
	z: .07,
	n: 7,
	wide: (t) => 1.08 - .14 * t
});
beam("frame-right-low", R, .02, R.up(3.6), .66, {
	z: .08,
	wide: (t) => 1.06 - .12 * t,
	nicks: [[
		.3,
		1,
		.08,
		.2
	]]
});
beam("frame-right-high", R, R.up(3.45), R.up(8.3), .56, {
	z: .06,
	n: 7,
	wide: (t) => 1.02 + .07 * Math.sin(t * 7 + 2),
	nicks: [[
		.7,
		1,
		.09,
		.12
	]]
});
beam("frame-right-shoulder", R, R.up(8.18), R.all - .06, .6, {
	z: .07,
	n: 7,
	wide: (t) => 1.06 - .1 * t
});
/** an iron cuff bent round a beam, with two fat bolts */
function cuff(name, r, y, w, z, h = .34, tilt = 0) {
	const s = r.up(y), p = r.at(s), q = r.out(s), k = .26, c = [
		p[0] - q[0] * k,
		p[1] - q[1] * k,
		z
	], x = norm([
		Math.abs(q[0]),
		Math.sign(q[0]) * q[1] + tilt,
		0
	]), a = w / 2 + .03;
	const l = [
		[-a, -.45],
		[-a, .2],
		[-a + .09, .33],
		[a - .09, .33],
		[a, .2],
		[a, -.45]
	], n = [
		[-1, 0],
		[-1, .15],
		[-.4, 1],
		[.4, 1],
		[1, .15],
		[1, 0]
	];
	part(name, "iron", wood(l.map(([u, v]) => add(add(c, mul(x, u)), [
		0,
		0,
		v
	])), h, .06, (t) => {
		const i = Math.min(5, Math.round(t * 5));
		return add(mul(x, n[i][0]), [
			0,
			0,
			n[i][1]
		]);
	}, {
		seed: name,
		edge: .02,
		crooked: .012,
		chip: 0,
		m: 1
	}), { crease: 50 });
	for (const u of [-.12, .13]) part(name + (u > 0 ? "-b" : "-a"), "iron", bolt(add(add(c, mul(x, u)), [
		0,
		0,
		.35
	]), Z, .075));
}
cuff("cuff-left-low", L, 5, .62, .1);
cuff("cuff-left-high", L, 9.13, .6, .07, .3, .08);
cuff("cuff-right-low", R, 5.56, .57, .06, .3, -.05);
cuff("cuff-right-high", R, 8.24, .58, .06, .3);
part("frame-top", "bare wood", plank([
	-2.1,
	10.14,
	.08
], [
	1.75,
	10.16,
	.08
], .5, .6, Z, {
	seed: "ft",
	edge: .08,
	crooked: .03,
	n: 4
}));
part("frame-foot", "bare wood", wood([
	[
		-3.4,
		.84,
		.12
	],
	[
		-2.2,
		.76,
		.14
	],
	[
		-.9,
		.78,
		.13
	],
	[
		.4,
		.84,
		.14
	],
	[
		1.34,
		.9,
		.12
	]
], .56, .56, Z, {
	seed: "foot",
	edge: .1,
	crooked: .035,
	chip: .09,
	nicks: [[
		.55,
		1,
		.09,
		.14
	]]
}));
/** a ring made of bent pieces like a wheel, seen from the front. Angles in degrees, 0 = up, clockwise */
function rim(name, mat, c, r, joints, w, z0, z1, o = {}) {
	const d = dice(name), N = o.open ? joints.length - 1 : joints.length;
	for (let k = 0; k < N; k++) {
		const a = joints[k], b = joints[(k + 1) % joints.length] + (k + 1 >= joints.length ? 360 : 0), n = Math.max(3, Math.round((b - a) / 14)), rr = r + d.s(w * .06), ww = w * (1 + d.s(.07)), lift = d.s(.03), slip = d.s(w * .05) * Math.min(1, r / 2);
		part(name + k, mat, wood(Array.from({ length: n + 1 }, (_, i) => {
			const t = i / n, q = mix(a - .6, b + .6, t) * DEG, R = rr + slip * (t - .5) * 2;
			return [
				c.x + Math.sin(q) * R,
				c.y + Math.cos(q) * R,
				(z0 + z1) / 2 + lift
			];
		}), ww, z1 - z0, Z, {
			seed: name + k,
			edge: w * .17,
			crooked: .018,
			chip: .035,
			belly: .02,
			...o
		}));
	}
}
/** a round thing turned on a lathe, lying with its axis to the reader; rings are [r, z] */
const dish = (rings, n, c, z = 0, turn = 0) => moved(lathe(rings, n, turn), then(turnX(90), shift([
	c.x,
	c.y,
	z
])));
{
	const S = SPEAKER;
	rim("speaker-rim", "bare wood", S, 2.03, [
		-38,
		62,
		158,
		236
	], .5, .04, .66);
	part("speaker-lip", "brass", dish([
		[1.8, .1],
		[1.81, .36],
		[1.74, .45],
		[1.66, .4],
		[1.64, .2]
	], 36, S), { twoSided: true });
	part("speaker-roll", "cloth", dish([
		[1.7, .08],
		[1.68, .2],
		[1.6, .28],
		[1.5, .26],
		[1.42, .15],
		[1.4, .06]
	], 36, S), { twoSided: true });
	part("speaker-cone", "cloth", dish([
		[1.44, .08],
		[1.27, -.07],
		[1.21, -.05],
		[1.05, -.2],
		[.99, -.18],
		[.83, -.34],
		[.77, -.32],
		[.52, -.56]
	], 36, S), {
		twoSided: true,
		crease: 26
	});
	part("speaker-cap", "cloth", dish([
		[.6, -.52],
		[.56, -.38],
		[.42, -.22],
		[.22, -.13],
		[0, -.1]
	], 24, S));
	const y0 = S.y - 1.62, d = dice("sun"), px = S.x + .04, sun = (r, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
		const a = (-90 + 180 * i / n) * DEG;
		return [px + Math.sin(a) * r, y0 + Math.cos(a) * r * .94];
	});
	part("sun", "bare wood", loaf(FACE, [
		...sun(.86),
		[px + .54, y0 - .16],
		[px - .46, y0 - .16]
	], .12, .6, .13, { steps: 3 }));
	part("sun-heart", "bare wood", loaf(FACE, [
		...sun(.5, 10),
		[px + .32, y0 - .05],
		[px - .26, y0 - .05]
	], .52, .69, .09, { steps: 2 }));
	for (const [i, far] of [
		1.36,
		1.72,
		1.5,
		1.78,
		1.56,
		1.66,
		1.4
	].entries()) {
		const a = (-73 + 24.3 * i + d.s(2.4)) * DEG, ux = Math.sin(a), uy = Math.cos(a), z = .34 + d.s(.03);
		part("ray" + i, "bare wood", plank([
			px + ux * .7,
			y0 + uy * .7,
			z
		], [
			px + ux * far,
			y0 + uy * far,
			z + .03
		], .36 + d.s(.02), .27, Z, {
			seed: "ray" + i,
			n: 3,
			edge: .07,
			wide: (t) => .72 + .55 * t,
			crooked: .018,
			chip: .02,
			belly: .03,
			twist: d.s(6)
		}));
	}
	part("sun-wire", "iron", cord(Array.from({ length: 13 }, (_, i) => {
		const a = (-84 + 14 * i) * DEG;
		return [
			px + Math.sin(a) * 1.16,
			y0 + Math.cos(a) * 1.16,
			.17
		];
	}), .045, { sides: 5 }));
}
{
	const D = DIAL;
	rim("dial-arch", "bare wood", D, 2.27, [
		-91,
		-47,
		6,
		44,
		91
	], .46, -.04, .36, { open: true });
	part("dial-lip", "brass", moved(rod(Array.from({ length: 21 }, (_, i) => {
		const a = (-90 + 9 * i) * DEG;
		return [
			D.x + Math.sin(a) * 2.03,
			D.y + Math.cos(a) * 2.03,
			.2
		];
	}), .075, 6), (p) => p));
	const half = (r, n = 16) => Array.from({ length: n + 1 }, (_, i) => {
		const a = (-90 + 180 * i / n) * DEG;
		return [D.x + Math.sin(a) * r, D.y + Math.cos(a) * r];
	});
	{
		const S = new Shape(), rs = [
			2.06,
			1.7,
			1.2,
			.56
		], bow = (r) => .1 + .15 * (1 - (r / 2.06) ** 2), P = (r, i) => {
			const q = half(r)[i];
			return [
				q[0],
				q[1],
				bow(r)
			];
		}, uv = (r, i) => {
			const q = half(r)[i];
			return [q[0] - D.x + 2.06, D.y + 2.06 - q[1]];
		};
		for (let k = 0; k + 1 < rs.length; k++) for (let i = 0; i < 16; i++) S.quad(P(rs[k], i), P(rs[k], i + 1), P(rs[k + 1], i + 1), P(rs[k + 1], i), uv(rs[k], i), uv(rs[k], i + 1), uv(rs[k + 1], i + 1), uv(rs[k + 1], i), 0, Z);
		part("dial-glass", "glass", S, { ink: 0 });
	}
	part("dial-moon", "brass", loaf(FACE, half(.6, 12), .06, .34, .1, { steps: 3 }));
	part("dial-hub", "brass", dish([
		[.26, .3],
		[.26, .4],
		[.21, .47],
		[.09, .51],
		[0, .52]
	], 12, {
		x: D.x,
		y: D.y + .16
	}));
	const a = 38 * DEG;
	part("needle", "iron", plank([
		D.x - Math.sin(a) * .36,
		D.y + .16 - Math.cos(a) * .36,
		.42
	], [
		D.x + Math.sin(a) * 1.2,
		D.y + .16 + Math.cos(a) * 1.2,
		.38
	], .17, .07, Z, {
		seed: "needle",
		edge: .02,
		wide: (t) => 1.5 - 1.1 * t,
		chip: 0,
		n: 3
	}));
}
part("sill-back", "bare wood", wood([
	[
		-5.18,
		7.015000000000001,
		.3
	],
	[
		-3.6,
		7.0200000000000005,
		.31
	],
	[
		-1.7,
		7.015000000000001,
		.3
	],
	[
		.2,
		7.01,
		.31
	],
	[
		2,
		7,
		.3
	],
	[
		3.28,
		6.98,
		.28
	]
], .86, .36, UP, {
	seed: "sill1",
	edge: .07,
	keep: true,
	deep: (t) => .9 + .09 * Math.sin(t * 11),
	crooked: .02,
	chip: .07,
	m: 3,
	nicks: [[
		.93,
		-1,
		.12,
		.1
	]]
}));
part("sill-front", "bare wood", wood([
	[
		-5.27,
		7.0200000000000005,
		1.13
	],
	[
		-4.1,
		7.025,
		1.12
	],
	[
		-2.8,
		7.0200000000000005,
		1.13
	],
	[
		-1.58,
		7.0200000000000005,
		1.1
	]
], .76, .35, UP, {
	seed: "sill2",
	edge: .08,
	keep: true,
	n: 6,
	deep: (t) => .93 + .09 * Math.sin(t * 9 + 1),
	crooked: .022,
	chip: .09,
	m: 3,
	nicks: [[
		.36,
		-1,
		.07,
		.12
	]]
}));
part("sill-end", "bare wood", wood([
	[
		-1.72,
		7,
		.92
	],
	[
		-.4,
		7,
		.9
	],
	[
		1,
		6.99,
		.88
	],
	[
		2.72,
		6.97,
		.84
	]
], .34, .24, UP, {
	seed: "sill3",
	edge: .06,
	crooked: .02,
	chip: .06
}));
for (const [i, x] of [-4.62, -2.52].entries()) {
	const q = [
		[[
			x,
			7.206,
			.82
		], UP],
		[[
			x + .01,
			7.206,
			1.46
		], UP],
		[[
			x + .015,
			7.140000000000001,
			1.535
		], [
			0,
			.5,
			1
		]],
		[[
			x + .02,
			6.91,
			1.535
		], [
			0,
			-.3,
			1
		]],
		[[
			x + .02,
			6.865,
			1.44
		], [
			0,
			-1,
			.2
		]]
	];
	part("sill-strap" + i, "iron", wood(q.map((a) => a[0]), .2, .035, (t) => q[Math.round(t * 4)][1], {
		seed: "ss" + i,
		edge: .01,
		chip: 0,
		m: 1
	}));
	part("sill-strap-bolt" + i, "iron", bolt([
		x + .02,
		7,
		1.55
	], Z, .065));
}
/** a knee: a bent piece of tree that carries a ledge. a = foot on the wall, b = under the ledge, c = where it wants to bend to */
const knee = (name, a, c, b, w, d, face, o = {}) => part(name, "bare wood", wood(Array.from({ length: 6 }, (_, i) => {
	const t = i / 5, u = 1 - t;
	return [
		0,
		1,
		2
	].map((k) => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]);
}), w, d, face, {
	seed: name,
	edge: .07,
	crooked: .025,
	chip: .05,
	...o
}));
knee("knee-left", [
	-3.78,
	5.05,
	.3
], [
	-3.95,
	6.35,
	.3
], [
	-5,
	6.95,
	.3
], .42, .5, Z, { wide: (t) => 1.2 - .45 * Math.sin(t * Math.PI) });
knee("knee-front", [
	-3.44,
	5.5,
	.26
], [
	-3.44,
	6.42,
	.42
], [
	-3.46,
	6.92,
	1.36
], .4, .42, [
	-1,
	0,
	0
], {
	wide: (t) => .8 + .5 * t,
	deep: (t) => .72 + .34 * t
});
{
	const d = dice("keys"), x0 = 1.68, w = .705;
	for (let i = 0; i < 5; i++) {
		const x = x0 + w * (i + .5), z1 = i === 2 ? 1.24 : 1.5 + d.s(.03), yaw = d.s(.014), sag = d.s(.014);
		part("key" + i, "ivory", wood([
			[
				x - yaw,
				3.338,
				-.12
			],
			[
				x,
				3.342,
				.5
			],
			[
				x,
				3.34,
				1
			],
			[
				x + yaw,
				3.335 + sag,
				z1
			]
		], .6549999999999999, .53, UP, {
			seed: "key" + i,
			edge: .075,
			crooked: .006,
			chip: .01,
			m: 4,
			belly: -.012
		}));
	}
	part("key-tray", "bare wood", wood([
		[
			1.52,
			2.93,
			.5
		],
		[
			2.8,
			2.89,
			.5
		],
		[
			4,
			2.9,
			.51
		],
		[
			5.24,
			2.95,
			.5
		]
	], 1.1, .32, UP, {
		seed: "tray",
		edge: .08,
		crooked: .025,
		chip: .06,
		m: 3
	}));
	part("key-cheek", "bare wood", loaf(plane([
		1,
		0,
		0
	], 1.4), [
		[.1, 2.7],
		[.1, 3.8],
		[-.42, 3.8],
		[-1.05, 3.62],
		[-1.3, 3.36],
		[-1.22, 3.02],
		[-.86, 2.68]
	], 0, .24, .07, { grain: 0 }));
	part("key-strut", "iron", rod(curve([
		[
			4.86,
			1.9,
			.28
		],
		[
			5.02,
			2.2,
			.3
		],
		[
			4.96,
			2.55,
			.3
		],
		[
			5.12,
			2.96,
			.32
		]
	], 4), .085, 7));
	part("key-strut-foot", "iron", bolt([
		4.84,
		1.86,
		.4
	], [
		0,
		0,
		1
	], .15));
}
{
	const d = dice("lid"), row = (name, x0, x1, z, w, t, o = {}) => part(name, "bare wood", wood([
		0,
		1,
		2,
		3,
		4
	].map((i) => [
		mix(x0, x1, i / 4),
		10.768 - t / 2 + d.s(.006),
		z + d.s(.012)
	]), w, t, UP, {
		seed: name,
		edge: .08,
		crooked: .018,
		chip: .08,
		m: 3,
		...o
	}));
	row("lid-front", -3.1, 3.12, 1.24, .56, .32, {
		edge: .1,
		nicks: [[
			.24,
			-1,
			.07,
			.06
		], [
			.71,
			-1,
			.05,
			.1
		]]
	});
	row("lid-two", -3.22, 3.08, .64, .6, .32);
	row("lid-three", -3.12, 3.2, -.02, .7, .42);
	row("lid-four", -3.26, 3.1, -.78, .78, .4);
	row("lid-five", -3.14, 3.18, -1.64, .88, .42);
	row("lid-six", -3.22, 3.08, -2.58, .96, .4);
	row("lid-seven", -3.12, 3.12, -3.42, .7, .42);
	part("lid-neck", "bare wood", wood([
		[
			-2.72,
			10.22,
			.4
		],
		[
			-1.2,
			10.3,
			.42
		],
		[
			.4,
			10.27,
			.41
		],
		[
			2.5,
			10.24,
			.4
		]
	], .5, .42, [
		0,
		.5,
		1
	], {
		seed: "neck",
		edge: .12,
		crooked: .02,
		chip: .05
	}));
	knee("lid-knee-one", [
		-2.62,
		9.35,
		.36
	], [
		-2.62,
		10.05,
		.5
	], [
		-2.66,
		10.48,
		1.3
	], .36, .4, [
		-1,
		0,
		0
	], { wide: (t) => 1.1 - .3 * Math.sin(t * Math.PI) });
	knee("lid-knee-two", [
		-1.6,
		9.72,
		.3
	], [
		-1.6,
		10.2,
		.5
	], [
		-1.62,
		10.48,
		1.2
	], .32, .36, [
		-1,
		0,
		0
	], { wide: (t) => 1.1 - .3 * Math.sin(t * Math.PI) });
}
{
	/** the bands lean to the reader: the higher, the further out */
	const slope = (y) => clamp((y - 6) / 8.4) * 1.45, arch = curve([
		[
			-5.36,
			8.3,
			0
		],
		[
			-5.66,
			9.9,
			0
		],
		[
			-5.26,
			11.8,
			0
		],
		[
			-3.75,
			13.45,
			0
		],
		[
			-1.3,
			14.12,
			0
		],
		[
			1.2,
			14.1,
			0
		],
		[
			3.6,
			13.42,
			0
		],
		[
			5.2,
			11.86,
			0
		],
		[
			5.78,
			9.8,
			0
		],
		[
			5.6,
			8.1,
			0
		],
		[
			5.42,
			6.9,
			0
		]
	], 4);
	for (const [k, z] of [["front", -.98], ["back", -2.34]]) part("band-" + k, "iron", cord(arch.map(([x, y]) => [
		x,
		y,
		z + slope(y)
	]), (t) => .19 + .05 * Math.sin(t * Math.PI), {
		sides: 8,
		seed: k
	}));
	for (const [k, x, y, b] of [
		[
			"a",
			-5.44,
			8.66,
			-.98
		],
		[
			"b",
			-5.44,
			8.66,
			-2.34
		],
		[
			"c",
			5.47,
			7.2,
			-.98
		],
		[
			"d",
			5.47,
			7.2,
			-2.34
		]
	]) part("collar-" + k, "brass", moved(lathe([
		[.24, -.2],
		[.33, -.16],
		[.34, .04],
		[.3, .1],
		[.24, .12]
	], 10), then(turnZ(x < 0 ? 11 : -7), shift([
		x,
		y,
		b + slope(y)
	]))));
	{
		const at = (x) => {
			return [
				x,
				14.225 - .16 * Math.max(0, Math.abs(x) - .95) ** 1.7,
				.13 - .34 * smooth(.95, 2, Math.abs(x))
			];
		}, seam = (x) => Math.exp(-(((Math.abs(x) - .66) / .1) ** 2)), xs = [
			-2.24,
			-2.12,
			-1.86,
			-1.5,
			-1.12,
			-.84,
			-.73,
			-.66,
			-.59,
			-.44,
			0,
			.44,
			.59,
			.66,
			.73,
			.84,
			1.12,
			1.5,
			1.86,
			2.12,
			2.24
		];
		part("pad", "leather", stuffed(xs.map((x, i) => {
			const end = Math.min(i, xs.length - 1 - i), k = end === 0 ? .72 : end === 1 ? .93 : 1, w = 1.37 - .5 * smooth(.98, 2, Math.abs(x)) - .07 * seam(x);
			return {
				c: add(at(x), [
					0,
					-.02 * seam(x),
					0
				]),
				w: w * k,
				h: (.175 - .02 * seam(x)) * k,
				side: Z,
				up: norm([
					Math.sign(x) * .27 * Math.max(0, Math.abs(x) - .95) ** .7 * 1.7,
					1,
					0
				])
			};
		}), 16, [.3, .62]), { crease: 60 });
		part("pad-seam", "rope", cord([
			-1.98,
			-1.4,
			-.95,
			-.66,
			-.3,
			.3,
			.66,
			.95,
			1.4,
			1.98
		].map((x) => {
			const a = at(x), w = 1.375 - .5 * smooth(.98, 2, Math.abs(x)) - .07 * seam(x);
			return [
				x,
				a[1] + .02,
				a[2] + w
			];
		}), .028, { sides: 4 }));
		for (const [i, x] of [-1.22, 1.24].entries()) part("pad-button" + i, "brass", bolt([
			x,
			at(x)[1] + .02,
			at(x)[2] + 1.37 - .5 * smooth(.98, 2, Math.abs(x)) - .01
		], Z, .09));
		part("pad-thread", "rope", cord([
			[
				.02,
				14.25,
				1.49
			],
			[
				.05,
				14.2,
				1.56
			],
			[
				.03,
				14.1,
				1.57
			],
			[
				.07,
				14.03,
				1.55
			]
		], .014, { sides: 3 }));
	}
	for (const [n, x, y, side, tip, r] of [[
		"left",
		-4.16,
		8.4,
		-1,
		12,
		1.62
	], [
		"right",
		4.2,
		6.66,
		1,
		-7,
		1.62
	]]) {
		const put = then(turnZ(-90 * side + tip), turnY(side * 9), shift([
			x,
			y,
			-1.62
		])), m = (S) => moved(S, put);
		part("cushion-" + n, "leather", m(lathe([
			[r * .5, -.3],
			[r * .86, -.28],
			[r * .99, -.1],
			[r * 1.02, .14],
			[r * .98, .36],
			[r * .88, .48],
			[r * .7, .5]
		], 28, 6)));
		part("cup-" + n, "iron", m(lathe([
			[r * .84, .42],
			[r * .95, .5],
			[r * .97, .66],
			[r * .96, .98],
			[r * .9, 1.1],
			[r * .74, 1.2],
			[r * .72, 1.25],
			[r * .56, 1.32],
			[r * .3, 1.37],
			[0, 1.38]
		], 28)));
		part("cup-ring-" + n, "brass", m(lathe([
			[r * .95, .74],
			[r * 1.02, .76],
			[r * 1.02, .88],
			[r * .95, .9]
		], 28)));
		const f = (a) => put([
			Math.cos(a) * r * 1.13,
			.82,
			Math.sin(a) * r * 1.13
		]);
		part("fork-" + n, "iron", cord(Array.from({ length: 13 }, (_, i) => f((side < 0 ? 180 : 0) * DEG + (-90 + 15 * i) * DEG)), .1, { sides: 6 }));
		for (const [q, a] of [["a", -90], ["b", 90]]) part("fork-" + n + "-bolt-" + q, "brass", bolt(put([
			0,
			.82,
			Math.sin(a * DEG) * r * 1.16
		]), norm(sub(put([
			0,
			.82,
			Math.sin(a * DEG) * 9
		]), put([
			0,
			.82,
			0
		]))), .2));
	}
}
{
	const J = then(turnZ(-64), shift([
		4.16,
		4.42,
		-.6
	])), m = (S) => moved(S, J);
	part("jack-socket", "brass", m(lathe([
		[.38, -.12],
		[.4, .1],
		[.33, .19],
		[.2, .2]
	], 14)));
	part("jack", "iron", m(lathe([
		[.13, .1],
		[.13, .26],
		[.25, .3],
		[.27, .4],
		[.25, .74],
		[.17, .86],
		[.12, 1.08],
		[0, 1.1]
	], 14)));
	part("jack-cord", "cloth", cord(curve([
		J([
			0,
			1.04,
			0
		]),
		[
			5.36,
			4.42,
			-.68
		],
		[
			5.62,
			4.18,
			-.9
		],
		[
			5.5,
			3.92,
			-1.16
		],
		[
			5.12,
			4.02,
			-1.36
		],
		[
			4.78,
			4.5,
			-1.5
		]
	], 4), .11, { sides: 7 }));
}
const bulbAt = [
	0,
	14.36,
	-.62
];
part("bulb-cup", "brass", moved(lathe([
	[.5, 0],
	[.52, .1],
	[.44, .16],
	[.42, .3],
	[.47, .36],
	[.41, .42],
	[.41, .52],
	[.46, .58],
	[.4, .64],
	[.4, .74],
	[.44, .8],
	[.38, .88]
], 18, 0), then(turnZ(3), shift(bulbAt))));
part("bulb-stem", "porcelain", moved(lathe([
	[.16, .8],
	[.13, 1.1],
	[.06, 1.24],
	[0, 1.26]
], 8), then(turnZ(3), shift(bulbAt))));
part("bulb-wire", "brass", moved(cord([
	[-.05, 1.2],
	[-.26, 1.62],
	[-.2, 1.86],
	[-.1, 1.6],
	[0, 1.88],
	[.1, 1.6],
	[.2, 1.86],
	[.26, 1.62],
	[.05, 1.2]
].map(([x, y]) => [
	x,
	y,
	0
]), .028, { sides: 4 }), then(turnZ(3), shift(bulbAt))));
part("bulb", "clear glass", moved(lathe([
	[.36, .82],
	[.42, 1],
	[.6, 1.22],
	[.74, 1.5],
	[.77, 1.74],
	[.7, 2],
	[.52, 2.22],
	[.3, 2.36],
	[.12, 2.42],
	[.08, 2.5],
	[0, 2.54]
], 20, 0), then(turnZ(3), shift(bulbAt))));
function valve(name, x, z, r, h, tilt, sock) {
	const f = then(turnZ(tilt), shift([
		x,
		10.760000000000002,
		z
	])), m = (S) => moved(S, f), k = (t) => sock + h * t;
	part(name + "-cup", "brass", m(lathe([
		[r * 1.06, 0],
		[r * 1.12, .06],
		[r * 1.16, sock - .3],
		[r * 1.34, sock - .24],
		[r * 1.36, sock - .06],
		[r * 1.24, sock],
		[r * .9, sock - .06]
	], 20)));
	part(name + "-glass", "clear glass", m(lathe([
		[r * .98, k(-.05)],
		[r, k(.06)],
		[r, k(.66)],
		[r * .94, k(.77)],
		[r * .74, k(.87)],
		[r * .42, k(.94)],
		[r * .17, k(.965)],
		[r * .12, k(1)],
		[0, k(1.02)]
	], 20)));
	part(name + "-plate", "iron", m(moved(lathe([
		[.001, k(.1)],
		[r * .5, k(.1)],
		[r * .54, k(.13)],
		[r * .54, k(.56)],
		[r * .5, k(.59)],
		[.001, k(.59)]
	], 10, 18), ([a, b, c]) => [
		a * 1.15,
		b,
		c * .7
	])));
	part(name + "-wings", "iron", m(plank([
		-r * .8,
		k(.34),
		0
	], [
		r * .8,
		k(.34),
		0
	], h * .4, .07, Z, {
		seed: name,
		edge: .02,
		chip: 0,
		n: 1,
		m: 1
	})));
	part(name + "-disc", "porcelain", m(lathe([
		[.001, k(.64)],
		[r * .7, k(.64)],
		[r * .7, k(.675)],
		[.001, k(.675)]
	], 14)));
	part(name + "-heater", "brass", m(coil([
		0,
		k(.6),
		r * .1
	], [
		0,
		k(.78),
		r * .1
	], r * .22, r * .05, 2.2, { per: 8 })));
	part(name + "-cap", "iron", m(lathe([
		[r * .24, k(.95)],
		[r * .26, k(1.05)],
		[r * .18, k(1.09)],
		[0, k(1.1)]
	], 10)));
	return f([
		0,
		k(1.09),
		0
	]);
}
{
	const a = valve("valve-one", -.72, -1.45, .6, 1.78, 2.5, 1.2), b = valve("valve-two", .78, -1.7, .48, 1.36, -4, 1), c = valve("valve-three", 1.86, -1.35, .38, 1, 5, .82);
	const hop = (name, a, b, sag) => {
		const n = 54;
		part(name, "iron", cord(Array.from({ length: 55 }, (_, i) => {
			const t = i / n, w = t * 9 * TAU, k = .1 * Math.min(1, Math.min(t, 1 - t) * 8);
			return [
				mix(a[0], b[0], t),
				mix(a[1], b[1], t) + sag * 4 * t * (1 - t) + Math.cos(w) * k,
				mix(a[2], b[2], t) + Math.sin(w) * k
			];
		}), .03, { sides: 3 }));
	};
	hop("spring-one", a, b, -.12);
	hop("spring-two", b, c, .2);
}
{
	const a = [
		2.72,
		10.8,
		-2.5
	], p = (t) => [
		a[0] + 2.45 * t + .5 * t ** 3,
		a[1] + 6 * t - .9 * t ** 3.2,
		a[2] + .5 * t
	];
	part("aerial-foot", "iron", moved(lathe([
		[.5, 0],
		[.5, .16],
		[.36, .26],
		[.3, .46],
		[.16, .56],
		[0, .58]
	], 14), shift([
		a[0],
		a[1] - .04,
		a[2]
	])));
	for (const [i, [t0, t1, r]] of [
		[
			.02,
			.4,
			.2
		],
		[
			.38,
			.68,
			.145
		],
		[
			.66,
			.88,
			.1
		],
		[
			.86,
			1,
			.065
		]
	].entries()) part("aerial" + i, "iron", cord([
		0,
		1,
		2,
		3
	].map((k) => p(mix(t0, t1, k / 3))), (t) => r * (t > .97 ? 1.12 : 1), { sides: 8 }));
	part("aerial-tip", "brass", moved(lathe([
		[0, -.16],
		[.12, -.12],
		[.17, 0],
		[.12, .12],
		[0, .16]
	], 9), shift(p(1.02))));
	const g = p(1.02), G = then(turnY(-32), shift([
		g[0] - .02,
		g[1] + .14,
		g[2]
	])), m = (S) => moved(S, G);
	part("gull-body", "feather", m(moved(lathe([
		[0, -.52],
		[.13, -.46],
		[.29, -.24],
		[.35, .04],
		[.31, .28],
		[.17, .46],
		[0, .52]
	], 11), then(turnZ(64), shift([
		0,
		.5,
		0
	])))));
	part("gull-head", "feather", m(moved(lathe([
		[0, -.21],
		[.15, -.15],
		[.21, 0],
		[.16, .14],
		[0, .21]
	], 9), shift([
		-.44,
		.88,
		0
	]))));
	part("gull-beak", "bare wood", m(moved(lathe([
		[.075, 0],
		[.07, .1],
		[.03, .27],
		[0, .3]
	], 6), then(turnZ(100), shift([
		-.6,
		.87,
		0
	])))));
	for (const z of [-1, 1]) part("gull-wing" + (z > 0 ? 1 : 0), "feather", m(moved(lathe([
		[0, -.42],
		[.13, -.34],
		[.2, -.06],
		[.17, .24],
		[.07, .5],
		[0, .62]
	], 8), ([x, y, c]) => then(turnZ(-104), shift([
		.14,
		.56,
		z * .3
	]))([
		x,
		y,
		c * .35
	]))));
	part("gull-tail", "feather", m(plank([
		.36,
		.34,
		0
	], [
		.8,
		.24,
		0
	], .22, .07, UP, {
		seed: "tail",
		edge: .02,
		chip: 0,
		n: 1,
		m: 1
	})));
	for (const z of [-.1, .1]) part("gull-leg" + (z > 0 ? 1 : 0), "bare wood", m(rod([[
		.02,
		.22,
		z
	], [
		0,
		0,
		z * .6
	]], .03, 4)));
}
{
	const D = DOOR;
	part("door-ring", "brass", dish([
		[1.06, -.3],
		[1.06, .28],
		[1.1, .37],
		[1.2, .4],
		[1.27, .34],
		[1.3, .2],
		[1.31, .02]
	], 34, D), { twoSided: true });
	const n = 48, rib = (i, j) => [j >= 1 && j <= 3 ? i % 4 < 2 ? .03 : -.045 : 0, 0], swing = then(shift([
		-1.02,
		0,
		0
	]), turnY(15), shift([
		D.x + 1.02,
		D.y,
		.16
	])), hang = (S) => moved(S, swing);
	part("door-knob", "brass", hang(moved(lathe([
		[.9, -.02],
		[1, .02],
		[1, .24],
		[.95, .42],
		[.87, .5],
		[.78, .52],
		[.72, .46],
		[.45, .48],
		[0, .49]
	], n, 0, 0, 0, { wob: rib }), turnX(90))));
	const nose = [
		[-.17, -.7],
		[-.09, -.8],
		[.09, -.8],
		[.17, -.7],
		[.2, -.28],
		[.23, .18],
		[.19, .55],
		[.08, .86],
		[0, .92],
		[-.08, .86],
		[-.19, .55],
		[-.23, .18],
		[-.2, -.28]
	], a = 24 * DEG;
	part("door-bar", "brass", hang(loaf(FACE, nose.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), .42, .76, .12, { steps: 3 })));
	for (const [k, y] of [["a", .62], ["b", -.6]]) {
		part("hinge-" + k, "iron", cord([
			[
				D.x + 1.14,
				D.y + y - .2,
				.42
			],
			[
				D.x + 1.14,
				D.y + y,
				.42
			],
			[
				D.x + 1.14,
				D.y + y + .2,
				.42
			]
		], .12, { sides: 8 }));
		part("hinge-leaf-" + k, "iron", plank([
			D.x + 1.16,
			D.y + y,
			.43
		], [
			D.x + 1.66,
			D.y + y + .03,
			.43
		], .2, .08, Z, {
			seed: "h" + k,
			edge: .025,
			chip: .02,
			n: 1
		}));
	}
	part("door-step", "stone", loaf(FLOOR, [
		[2.36, -.2],
		[2.3, -.96],
		[2.46, -1.12],
		[3.3, -1.18],
		[4.1, -1.12],
		[4.28, -.92],
		[4.26, -.2]
	], 0, .23, .09, { grain: 0 }));
	part("door-step-two", "stone", loaf(FLOOR, [
		[2.62, -.1],
		[2.58, -.62],
		[2.72, -.76],
		[3.86, -.78],
		[4.04, -.62],
		[4.02, -.1]
	], .18, .4, .07, { grain: 0 }));
}
{
	const W = PORT;
	rim("port-rim", "bare wood", W, .74, [
		12,
		100,
		196,
		290
	], .27, -.04, .34, { n: 5 });
	part("port-glass", "glass", dish([
		[.66, .04],
		[.4, .09],
		[0, .11]
	], 20, W), { ink: 0 });
	part("port-bar-up", "bare wood", plank([
		W.x - .02,
		W.y - .64,
		.16
	], [
		W.x + .03,
		W.y + .64,
		.16
	], .12, .12, Z, {
		seed: "pb",
		edge: .03,
		chip: 0
	}));
	part("port-bar-across", "bare wood", plank([
		W.x - .64,
		W.y + .05,
		.17
	], [
		W.x + .64,
		W.y + .02,
		.17
	], .11, .11, Z, {
		seed: "pc",
		edge: .03,
		chip: 0
	}));
	const C = {
		x: 1.34,
		y: 5.8
	}, n = 32, tip = (S) => moved(S, then(turnX(90), turnY(-14), shift([
		C.x,
		C.y,
		.2
	])));
	part("port-cap", "brass", tip(lathe([
		[.6, -.04],
		[.64, .02],
		[.63, .16],
		[.56, .24],
		[.46, .26],
		[.42, .22],
		[0, .24]
	], n, 0, 0, 0, { wob: (i, j) => [j >= 1 && j <= 2 ? i % 4 < 2 ? .02 : -.03 : 0, 0] })));
	part("port-cap-bar", "brass", moved(loaf(FACE, [
		[-.1, -.42],
		[.1, -.42],
		[.13, .1],
		[.05, .5],
		[-.05, .5],
		[-.13, .1]
	].map(([x, y]) => [x * .87 + y * .5, -x * .5 + y * .87]), .2, .42, .07), then(turnY(-14), shift([
		C.x,
		C.y,
		.2
	]))));
	part("port-hinge", "iron", plank([
		1.72,
		5.76,
		.27
	], [
		2,
		5.72,
		.3
	], .18, .1, Z, {
		seed: "ph",
		edge: .03,
		chip: .02,
		n: 1
	}));
	part("port-sill", "bare wood", plank([
		1.9,
		4.74,
		.2
	], [
		3.36,
		4.72,
		.2
	], .16, .42, Z, {
		seed: "ps",
		edge: .05,
		chip: .05,
		crooked: .012
	}));
	part("port-pot", "plaster", moved(lathe([
		[0, 0],
		[.13, 0],
		[.15, .04],
		[.19, .24],
		[.23, .26],
		[.23, .33],
		[.17, .33],
		[.15, .28],
		[0, .28]
	], 12), shift([
		2.94,
		4.8,
		.16
	])));
}
{
	const foot = (name, x, z, h) => part(name, "bare wood", moved(lathe([
		[.3, 0],
		[.4, .04],
		[.47, .18],
		[.45, .32],
		[.33, .42],
		[.28, .48],
		[.38, .53],
		[.42, h],
		[.36, h + .04]
	], 14, 11, 0, 0, { capTop: true }), then(turnZ(4), shift([
		x,
		0,
		z
	]))));
	foot("foot-right", 4.9, .02, .8);
	foot("foot-right-back", 4, -2.9, .8);
	foot("foot-left-back", -3, -2.9, .62);
	{
		const d = dice("quay"), row = (name, xs, z0, z1) => {
			for (let i = 0; i + 1 < xs.length; i++) {
				const a = xs[i] + .035, b = xs[i + 1] - .035, q = () => d.s(.07), y = .012 + d() * .03;
				part(name + i, "stone", loaf(FLOOR, [
					[a + q() + .1, -z1 + q()],
					[(a + b) / 2, -z1 + q()],
					[b + q() - .1, -z1 + q()],
					[b, -z1 + .16],
					[b + q() * .4, -z0],
					[a + q() * .4, -z0],
					[a, -z1 + .16]
				], -.16, y, .04, { steps: 1 }));
			}
		};
		row("quay-front", [
			-5.5,
			-4.1,
			-2.2,
			-.7,
			.9,
			2,
			4.5,
			5.6
		], -.1, 1.2);
		row("quay-back", [
			-5.1,
			-2.6,
			.1,
			2.7,
			5.3
		], -3.9, -.17);
	}
	const book = (name, w, d, h, f, spine) => {
		const box = (x0, x1, z0, z1, a, b, r) => moved(loaf(FLOOR, [
			[x0, -z1],
			[x1, -z1],
			[x1, -z0],
			[x0, -z0]
		], a, b, r, { steps: 1 }), f);
		part(name + "-under", "cloth", box(-w / 2, w / 2, -d / 2, d / 2, 0, .055, .02));
		part(name + "-over", "cloth", box(-w / 2 + .02, w / 2 + .01, -d / 2, d / 2 + .01, h - .055, h, .02));
		part(name + "-pages", "paper", box(-w / 2 + .07, w / 2 - .07, -d / 2 + (spine < 0 ? .02 : .07), d / 2 - (spine > 0 ? .02 : .07), .05, h - .05, .01));
		part(name + "-spine", "cloth", moved(wood([
			[
				-w / 2 + .005,
				h / 2,
				spine * (d / 2 - .02)
			],
			[
				0,
				h / 2,
				spine * (d / 2 - .02)
			],
			[
				w / 2 - .005,
				h / 2,
				spine * (d / 2 - .02)
			]
		], h, .1, [
			0,
			0,
			spine
		], {
			seed: name,
			edge: .03,
			chip: 0,
			belly: .045,
			m: 4
		}), f), { crease: 60 });
	};
	book("book-low", 2.3, 1.45, .33, then(turnY(-2), shift([
		-3.16,
		.03,
		-.16
	])), 1);
	book("book-high", 1.86, 1.3, .24, then(turnY(7), turnZ(1.5), shift([
		-3,
		.36,
		-.16
	])), -1);
}
{
	const f = then(shift([
		.62,
		0,
		0
	]), turnZ(-6), shift([
		-1.86,
		1,
		0
	]));
	part("plate", "brass", moved(loaf(FACE, [
		[-.74, -.13],
		[-.68, -.19],
		[.68, -.19],
		[.74, -.13],
		[.74, .13],
		[.68, .19],
		[-.68, .19],
		[-.74, .13]
	], .4, .48, .03, { steps: 1 }), f));
	part("plate-screw", "iron", bolt(f([
		-.62,
		0,
		.48
	]), Z, .055));
}
{
	part("cable", "cloth", cord(curve([
		[
			-3.6,
			1.55,
			-1.3
		],
		[
			-4.05,
			1.35,
			-1.1
		],
		[
			-4.4,
			.55,
			-.7
		],
		[
			-4.5,
			.16,
			-.1
		],
		[
			-4.72,
			.3,
			.22
		],
		[
			-4.7,
			1.3,
			.3
		],
		[
			-4.62,
			3.2,
			.3
		],
		[
			-4.72,
			5,
			.3
		],
		[
			-4.66,
			6,
			.32
		],
		[
			-4.86,
			6.36,
			.36
		],
		[
			-5.05,
			6.05,
			.4
		],
		[
			-5,
			5.5,
			.4
		]
	], 3), .15, {
		sides: 8,
		lump: .04
	}));
	const P = [
		-4.98,
		5.5,
		.4
	], m = (S) => moved(S, then(turnZ(-5), shift(P)));
	part("plug", "iron", m(lathe([
		[0, .04],
		[.15, .02],
		[.17, -.12],
		[.24, -.2],
		[.25, -.3],
		[.38, -.44],
		[.42, -.62],
		[.42, -.92],
		[.36, -1],
		[0, -1]
	], 18)));
	for (const x of [-.17, .17]) part("plug-pin" + (x > 0 ? 1 : 0), "brass", m(moved(lathe([
		[.075, 0],
		[.075, -.36],
		[.05, -.42],
		[0, -.43]
	], 8), shift([
		x,
		-.98,
		0
	]))));
	part("plug-rope", "rope", coil([
		-4.72,
		6.42,
		.32
	], [
		-4.98,
		6.1,
		.4
	], .3, .06, 3.2, { per: 9 }));
	part("plug-rope-tail", "rope", cord(curve([
		[
			-4.6,
			6.2,
			.55
		],
		[
			-4.5,
			5.9,
			.62
		],
		[
			-4.56,
			5.55,
			.58
		]
	], 4), .055, { sides: 6 }));
}
{
	const X0 = -2.92, X1 = 2.9, n = 55, bow = (x) => {
		const k = (x - X0) / 5.82 * 11 % 1;
		return Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2));
	}, w = wave("doily");
	const corner = (x) => Math.max(0, 1 - Math.abs(x + 2.16) / .86) * .95, low = (x) => 10.62 - .17 * bow(x) - corner(x), top = 10.788;
	part("doily", "cloth", cloth((u, v) => {
		const x = mix(X0, X1, u), f = .035 * w(x * 2.1), k = Math.round(v * 6);
		if (k <= 1) return [
			x + (k ? 0 : .02 * w(x)),
			top,
			k ? 1.44 : -.5 + .3 * bow(x)
		];
		if (k === 2) return [
			x,
			10.758000000000001,
			1.52
		];
		const t = (k - 3) / 3;
		return [
			x + corner(x) * t * .1 * w(x),
			mix(10.688, low(x), t),
			1.55 + f * t + .04 * corner(x) * Math.sin(t * 5)
		];
	}, n, 6, .035, [5.82, 3]));
}
{
	const C = then(turnY(-24), shift([
		-2.3,
		10.780000000000001,
		-1.2
	])), m = (S) => moved(S, C), box = (x0, x1, z0, z1, a, b, r, steps = 3) => loaf(FLOOR, [
		[x0, -z1 + .1],
		[x0 + .1, -z1],
		[x1 - .1, -z1],
		[x1, -z1 + .1],
		[x1, -z0],
		[x0, -z0]
	], a, b, r, { steps });
	part("chair-seat", "cloth", m(box(-.66, .66, -.6, .6, .26, .62, .07, 2)));
	part("chair-cushion", "cloth", m(moved(box(-.52, .52, -.5, .74, .58, .92, .15), turnX(3))));
	part("chair-back", "cloth", m(moved(loaf(FACE, bendy([
		[-.62, .5],
		[-.7, 1.3],
		[-.66, 1.86],
		[-.3, 2.16],
		[.12, 2.2],
		[.52, 2.02],
		[.72, 1.66],
		[.7, 1.1],
		[.64, .5]
	], 2), -.2, .2, .16, { steps: 3 }), then(turnX(-13), shift([
		0,
		.02,
		-.36
	])))));
	{
		const f = then(turnY(16), shift([
			.8,
			1.24,
			.3
		])), t = (S) => m(moved(S, f));
		part("tiny-radio", "bare wood", t(loaf(FACE, [
			[-.26, 0],
			[.26, 0],
			[.26, .32],
			[.2, .39],
			[-.2, .39],
			[-.26, .32]
		], -.12, .12, .035, { steps: 2 })));
		part("tiny-ear", "cloth", t(moved(lathe([
			[.14, .1],
			[.13, .14],
			[.06, .125],
			[0, .12]
		], 12), then(turnX(90), shift([
			-.08,
			.19,
			0
		])))));
		for (const y of [.12, .25]) part("tiny-knob" + (y > .2 ? 1 : 0), "brass", t(moved(lathe([
			[.045, .1],
			[.045, .16],
			[0, .165]
		], 7), then(turnX(90), shift([
			.16,
			y,
			0
		])))));
		part("tiny-aerial", "iron", t(rod([[
			.17,
			.38,
			-.05
		], [
			.36,
			.82,
			-.05
		]], .016, 4)));
	}
	for (const [k, x, h] of [[
		"l",
		-.8,
		0
	], [
		"r",
		.8,
		.05
	]]) {
		part("chair-side-" + k, "cloth", m(box(x - .15, x + .15, -.62, .58, .26, .98 + h, .06, 1)));
		part("chair-roll-" + k, "cloth", m(moved(lathe([
			[0, .76],
			[.1, .77],
			[.2, .73],
			[.235, .64],
			[.225, .1],
			[.2, -.5],
			[.1, -.56],
			[0, -.56]
		], 12), then(turnX(90), shift([
			x,
			.98 + h,
			0
		])))));
		part("chair-wing-" + k, "cloth", m(moved(loaf(plane([
			1,
			0,
			0
		], x * .86 - .08), [
			[.5, 1.1],
			[.52, 1.9],
			[.32, 2.02],
			[.08, 1.86],
			[-.02, 1.5],
			[-.1, 1.1]
		], 0, .17, .06, { steps: 2 }), then(turnX(-6), shift([
			0,
			-.04,
			0
		])))));
		part("chair-leg-" + k, "bare wood", m(moved(lathe([
			[.05, 0],
			[.1, .16],
			[.12, .3]
		], 7), shift([
			x * .86,
			0,
			.46
		]))));
	}
}
// .cache/e/study.ts
let T = 0;
const rows = [];
const t0 = performance.now();
for (const p of pieces) {
	const t = performance.now(), n = p.S.p.length / 3;
	T += n;
	const q = study(p.S, p.crease);
	const ms = performance.now() - t;
	rows.push([
		p.name + " (" + matOf.get(p.name) + ")",
		n,
		+ms.toFixed(1),
		q.sides.length + " sides: " + [
			"flat",
			"edge",
			"round",
			"end"
		].map((k) => k + " " + q.sides.filter((s) => s.kind === k).length).join(", ") + " flat " + q.flat.toFixed(2)
	]);
	if (performance.now() - t0 > 4e4) {
		console.log("too slow, stopped at", p.name, n);
		break;
	}
}
rows.sort((a, b) => b[2] - a[2]);
console.log(pieces.length, "pieces", T, "triangles", Math.round(performance.now() - t0), "ms");
for (const r of rows.slice(0, 14)) console.log(r.join(" | "));
console.log("...");
for (const r of rows.filter((_, i) => i % 9 === 0).slice(0, 30)) console.log(r.join(" | "));
export {};
