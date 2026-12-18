// Generated from apps/vscode/src/skill/checkEntry.ts. Do not edit.
import { readFileSync as e, writeFileSync as t } from "node:fs";
import { parseArgs as n } from "node:util";
// src/model/text.ts
var r = 11.5, i = 11.5, a = {
	normal: [
		31,
		32,
		44,
		67,
		61,
		92,
		90,
		26,
		34,
		34,
		47,
		77,
		25,
		45,
		25,
		44,
		61,
		61,
		61,
		61,
		61,
		61,
		61,
		61,
		61,
		61,
		25,
		25,
		77,
		77,
		77,
		51,
		107,
		73,
		65,
		70,
		79,
		57,
		55,
		77,
		80,
		30,
		40,
		65,
		53,
		101,
		84,
		85,
		63,
		85,
		67,
		60,
		59,
		77,
		70,
		105,
		67,
		62,
		64,
		34,
		43,
		34,
		77,
		47,
		31,
		58,
		66,
		52,
		66,
		59,
		36,
		66,
		64,
		28,
		28,
		56,
		28,
		97,
		64,
		66,
		66,
		66,
		39,
		48,
		38,
		64,
		54,
		81,
		52,
		55,
		51,
		34,
		27,
		34,
		77
	],
	bold: [
		31,
		37,
		56,
		67,
		65,
		98,
		96,
		33,
		42,
		42,
		51,
		80,
		31,
		46,
		31,
		50,
		65,
		65,
		65,
		65,
		65,
		65,
		65,
		65,
		65,
		65,
		31,
		31,
		80,
		80,
		80,
		50,
		107,
		79,
		72,
		70,
		83,
		60,
		59,
		80,
		86,
		36,
		50,
		73,
		58,
		108,
		89,
		85,
		69,
		85,
		74,
		63,
		66,
		81,
		75,
		113,
		74,
		68,
		68,
		42,
		49,
		42,
		80,
		47,
		36,
		61,
		70,
		54,
		70,
		61,
		43,
		70,
		68,
		32,
		32,
		63,
		32,
		103,
		68,
		69,
		70,
		70,
		45,
		50,
		44,
		68,
		61,
		90,
		62,
		61,
		54,
		42,
		37,
		42,
		80
	]
}, o = 32, s = 126, c = {
	normal: .6,
	bold: .65,
	mono: .605
}, l = 1, u = 1.4, d = 127744, f = 126976, p = 131072, m = 183984, h = 1.03, g = 8205, _ = 65039, v = /\p{Emoji_Presentation}/u;
function y(e, t) {
	let n = e.codePointAt(0) ?? 0;
	return t !== "mono" && n >= o && n <= s ? a[t][n - o] / 100 : n >= 8203 && n <= 8207 || n >= 8234 && n <= 8238 || n >= 8288 && n <= 8303 || n >= 65024 && n <= 65039 || n === 65279 || n >= 917504 && n <= 917999 ? 0 : n >= p ? n >= m ? h : l : n >= f && n < d && (n < 127462 || n > 127487) ? u : x(e) ? n >= d || n < 11264 && v.test(e) ? u : l : c[t];
}
function b(e, t, n = "normal") {
	let r = 0, i = 0, a = !1, o = !1, s = !1, c = !1;
	for (let t of e) {
		let e = t.codePointAt(0) ?? 0, d = y(t, n), f = d === u;
		e === _ ? (d = s ? -i : i > 0 ? Math.max(0, u - i) : 0, f = !0) : (a && e >= 127995 && e <= 127999 || o && f || c && e === 8419) && (d = 0, f = !0), r += d, s = o && d === l && e < 11264, c = e === _, o = a && e === g, a = f, i = f ? u : d;
	}
	return r * t;
}
function x(e) {
	if (S(e)) return !0;
	let t = e.codePointAt(0) ?? 0;
	return t === 165 || t === 169 || t === 174 || t === 183 || t === 215 || t === 247 || t >= 8192 && t <= 11263 || t >= 12288 && t <= 12351 || t >= 65024 && t <= 65135;
}
function S(e) {
	let t = e.codePointAt(0) ?? 0;
	return t >= 4352 && t <= 4447 || t >= 11904 && t <= 42191 || t >= 44032 && t <= 55203 || t >= 63744 && t <= 64255 || t >= 65072 && t <= 65103 || t >= 65280 && t <= 65376 || t >= 65504 && t <= 65510 || t >= 127744;
}
var C = /\p{White_Space}/u, w = /\P{White_Space}/u;
function T(e) {
	return !w.test(e);
}
function E(e) {
	let t = e.length;
	for (; t > 0 && C.test(e.charAt(t - 1));) t--;
	return t === e.length ? e : e.slice(0, t);
}
function D(e) {
	let t = e.length;
	for (; t > 0 && e.charAt(t - 1) !== "\n" && C.test(e.charAt(t - 1));) t--;
	return t === e.length ? e : e.slice(0, t);
}
function O(e, t) {
	let n = e.replace(/\r\n?/g, "\n").replace(/\t/g, "  ").split("\n"), r = (e) => e !== void 0 && T(e);
	if (t?.stripAllOuterBlankLines) {
		for (; r(n[0]);) n.shift();
		for (; r(n[n.length - 1]);) n.pop();
	} else n.length > 1 && (r(n[0]) && n.shift(), r(n[n.length - 1]) && n.pop());
	let i = n.map(E), a = 1e400;
	for (let e of i) {
		if (e.length === 0) continue;
		let t = /^ */.exec(e)?.[0].length ?? 0;
		t < a && (a = t);
	}
	return !Number.isFinite(a) || a === 0 ? i.join("\n") : i.map((e) => e.length > 0 ? e.slice(a) : "").join("\n");
}
function k(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = 1;
	for (let t = 0; t < n; t++) e.charCodeAt(t) === 10 && r++;
	return r;
}
// src/model/types.ts
var A = /* @__PURE__ */ "server.container.function.runtime.database.cache.queue.storage.lb.firewall.cdn.cloud.building.router.hub.wifi.external.auth.ai.api.mail.monitor.schedule.search.logic.webhook.payment.key.dns.shield.stream.event.nat.registry.warehouse.vault.audit.gateway.endpoint.nosql.workflow.pipeline.alert.region.network.account.screen.modal.browser.desktop.mobile.terminal.device.printer.chat.sheet.file.user.users.bot".split(".");
function j(e) {
	return A.includes(e);
}
var M = [
	"red",
	"orange",
	"yellow",
	"green",
	"teal",
	"blue",
	"purple",
	"pink",
	"gray"
];
function N(e) {
	return M.includes(e);
}
var P = "none", F = [
	"title",
	"group",
	"node",
	"step",
	"desc",
	"focus",
	"state",
	"animate",
	"static",
	"true",
	"false"
], I = ["solid", "dashed"];
function ee(e) {
	return I.includes(e);
}
var te = ["border"];
function ne(e) {
	return te.includes(e);
}
function re(e, t) {
	return `${e}->${t}`;
}
function L(e, t, n) {
	let r = "";
	if (n > 1) for (let e = t + 1; e > 0; e = Math.floor((e - 1) / 26)) r = String.fromCharCode(97 + (e - 1) % 26) + r;
	return `${e + 1}${r}`;
}
var R = {
	node: {
		icon: "icon",
		sub: "string",
		badge: "string",
		visible: "bool",
		color: "color",
		mount: "mount"
	},
	group: {
		icon: "icon",
		color: "color",
		border: "border"
	},
	state: {
		badge: "string",
		visible: "bool",
		color: "stateColor"
	},
	animate: {
		icon: "icon",
		color: "color",
		parallel: "bool",
		desc: "string",
		code: "string"
	},
	static: { color: "color" }
}, z = {
	node: /* @__PURE__ */ new Set([
		"badge",
		"visible",
		"color"
	]),
	group: /* @__PURE__ */ new Set(["color"])
}, ie = {
	"-->": {
		style: "solid",
		direction: "forward"
	},
	"..>": {
		style: "dashed",
		direction: "forward"
	},
	"<->": {
		style: "solid",
		direction: "bidirectional"
	},
	"<.>": {
		style: "dashed",
		direction: "bidirectional"
	},
	"<--": {
		style: "solid",
		direction: "forward",
		response: !0
	},
	"<..": {
		style: "dashed",
		direction: "forward",
		response: !0
	}
}, ae = new Set(F);
// src/dsl/suggest.ts
function oe(e, t) {
	let n, r = 3, i = e.toLowerCase();
	for (let e of t) {
		let t = e.length <= 3 ? 1 : 2, a = se(i, e);
		a <= t && a < r && (n = e, r = a);
	}
	return n;
}
function se(e, t) {
	let n = Array.from({ length: t.length + 1 }, (e, t) => t);
	for (let r = 1; r <= e.length; r++) {
		let i = n[0] ?? 0, a = r;
		n[0] = a;
		for (let o = 1; o <= t.length; o++) {
			let s = n[o] ?? 0, c = e[r - 1] === t[o - 1] ? 0 : 1;
			a = Math.min(s + 1, a + 1, i + c), n[o] = a, i = s;
		}
	}
	return n[t.length] ?? 0;
}
// ../../node_modules/@lezer/common/dist/index.js
var ce = 1024, B = 0, V = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, H = class {
	constructor(e = {}) {
		this.id = B++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
			throw Error("This node type doesn't define a deserialize function");
		}), this.combine = e.combine || null;
	}
	add(e) {
		if (this.perNode) throw RangeError("Can't add per-node props to node types");
		return typeof e != "function" && (e = ue.match(e)), (t) => {
			let n = e(t);
			return n === void 0 ? null : [this, n];
		};
	}
};
H.closedBy = new H({ deserialize: (e) => e.split(" ") }), H.openedBy = new H({ deserialize: (e) => e.split(" ") }), H.group = new H({ deserialize: (e) => e.split(" ") }), H.isolate = new H({ deserialize: (e) => {
	if (e && e != "rtl" && e != "ltr" && e != "auto") throw RangeError("Invalid value for isolate: " + e);
	return e || "auto";
} }), H.contextHash = new H({ perNode: !0 }), H.lookAhead = new H({ perNode: !0 }), H.mounted = new H({ perNode: !0 });
var U = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[H.mounted.id];
	}
}, le = Object.create(null), ue = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : le, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
		if (t.props) {
			for (let e of t.props) if (Array.isArray(e) || (e = e(i)), e) {
				if (e[0].perNode) throw RangeError("Can't store a per-node prop on a node type");
				n[e[0].id] = e[1];
			}
		}
		return i;
	}
	prop(e) {
		return this.props[e.id];
	}
	get isTop() {
		return (this.flags & 1) > 0;
	}
	get isSkipped() {
		return (this.flags & 2) > 0;
	}
	get isError() {
		return (this.flags & 4) > 0;
	}
	get isAnonymous() {
		return (this.flags & 8) > 0;
	}
	is(e) {
		if (typeof e == "string") {
			if (this.name == e) return !0;
			let t = this.prop(H.group);
			return t ? t.indexOf(e) > -1 : !1;
		}
		return this.id == e;
	}
	static match(e) {
		let t = Object.create(null);
		for (let n in e) for (let r of n.split(" ")) t[r] = e[n];
		return (e) => {
			for (let n = e.prop(H.group), r = -1; r < (n ? n.length : 0); r++) {
				let i = t[r < 0 ? e.name : n[r]];
				if (i) return i;
			}
		};
	}
};
ue.none = new ue("", Object.create(null), 0, 8);
var de = class e {
	constructor(e) {
		this.types = e;
		for (let t = 0; t < e.length; t++) if (e[t].id != t) throw RangeError("Node type ids should correspond to array positions when creating a node set");
	}
	extend(...t) {
		let n = [];
		for (let e of this.types) {
			let r = null;
			for (let n of t) {
				let t = n(e);
				if (t) {
					r ||= Object.assign({}, e.props);
					let n = t[1], i = t[0];
					i.combine && i.id in r && (n = i.combine(r[i.id], n)), r[i.id] = n;
				}
			}
			n.push(r ? new ue(e.name, r, e.id, e.flags) : e);
		}
		return new e(n);
	}
}, fe = /* @__PURE__ */ new WeakMap(), pe = /* @__PURE__ */ new WeakMap(), W;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(W ||= {});
var G = class e {
	constructor(e, t, n, r, i) {
		if (this.type = e, this.children = t, this.positions = n, this.length = r, this.props = null, i && i.length) {
			this.props = Object.create(null);
			for (let [e, t] of i) this.props[typeof e == "number" ? e : e.id] = t;
		}
	}
	toString() {
		let e = U.get(this);
		if (e && !e.overlay) return e.tree.toString();
		let t = "";
		for (let e of this.children) {
			let n = e.toString();
			n && (t && (t += ","), t += n);
		}
		return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (t.length ? "(" + t + ")" : "") : t;
	}
	cursor(e = 0) {
		return new we(this.topNode, e);
	}
	cursorAt(e, t = 0, n = 0) {
		let r = new we(fe.get(this) || this.topNode);
		return r.moveTo(e, t), fe.set(this, r._tree), r;
	}
	get topNode() {
		return new _e(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = he(fe.get(this) || this.topNode, e, t, !1);
		return fe.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = he(pe.get(this) || this.topNode, e, t, !0);
		return pe.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return Ce(this, e, t);
	}
	iterate(e) {
		let { enter: t, leave: n, from: r = 0, to: i = this.length } = e, a = e.mode || 0, o = (a & W.IncludeAnonymous) > 0;
		for (let e = this.cursor(a | W.IncludeAnonymous);;) {
			let a = !1;
			if (e.from <= i && e.to >= r && (!o && e.type.isAnonymous || t(e) !== !1)) {
				if (e.firstChild()) continue;
				a = !0;
			}
			for (; a && n && (o || !e.type.isAnonymous) && n(e), !e.nextSibling();) {
				if (!e.parent()) return;
				a = !0;
			}
		}
	}
	prop(e) {
		return e.perNode ? this.props ? this.props[e.id] : void 0 : this.type.prop(e);
	}
	get propValues() {
		let e = [];
		if (this.props) for (let t in this.props) e.push([+t, this.props[t]]);
		return e;
	}
	balance(t = {}) {
		return this.children.length <= 8 ? this : ke(ue.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(ue.none, t, n, r)));
	}
	static build(e) {
		return Ee(e);
	}
};
G.empty = new G(ue.none, [], [], 0);
var K = class e {
	constructor(e, t) {
		this.buffer = e, this.index = t;
	}
	get id() {
		return this.buffer[this.index - 4];
	}
	get start() {
		return this.buffer[this.index - 3];
	}
	get end() {
		return this.buffer[this.index - 2];
	}
	get size() {
		return this.buffer[this.index - 1];
	}
	get pos() {
		return this.index;
	}
	next() {
		this.index -= 4;
	}
	fork() {
		return new e(this.buffer, this.index);
	}
}, q = class e {
	constructor(e, t, n) {
		this.buffer = e, this.length = t, this.set = n;
	}
	get type() {
		return ue.none;
	}
	toString() {
		let e = [];
		for (let t = 0; t < this.buffer.length;) e.push(this.childString(t)), t = this.buffer[t + 3];
		return e.join(",");
	}
	childString(e) {
		let t = this.buffer[e], n = this.buffer[e + 3], r = this.set.types[t], i = r.name;
		if (/\W/.test(i) && !r.isError && (i = JSON.stringify(i)), e += 4, n == e) return i;
		let a = [];
		for (; e < n;) a.push(this.childString(e)), e = this.buffer[e + 3];
		return i + "(" + a.join(",") + ")";
	}
	findChild(e, t, n, r, i) {
		let { buffer: a } = this, o = -1;
		for (let s = e; s != t && !(me(i, r, a[s + 1], a[s + 2]) && (o = s, n > 0)); s = a[s + 3]);
		return o;
	}
	slice(t, n, r) {
		let i = this.buffer, a = new Uint16Array(n - t), o = 0;
		for (let e = t, s = 0; e < n;) {
			a[s++] = i[e++], a[s++] = i[e++] - r;
			let n = a[s++] = i[e++] - r;
			a[s++] = i[e++] - t, o = Math.max(o, n);
		}
		return new e(a, o, this.set);
	}
};
function me(e, t, n, r) {
	switch (e) {
		case -2: return n < t;
		case -1: return r >= t && n < t;
		case 0: return n < t && r > t;
		case 1: return n <= t && r > t;
		case 2: return r > t;
		case 4: return !0;
	}
}
function he(e, t, n, r) {
	for (; e.from == e.to || (n < 1 ? e.from >= t : e.from > t) || (n > -1 ? e.to <= t : e.to < t);) {
		let t = !r && e instanceof _e && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : W.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof _e && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var ge = class {
	cursor(e = 0) {
		return new we(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = ve(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return ve(this, e, t, n);
	}
	resolve(e, t = 0) {
		return he(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return he(this, e, t, !0);
	}
	matchContext(e) {
		return ye(this.parent, e);
	}
	enterUnfinishedNodesBefore(e) {
		let t = this.childBefore(e), n = this;
		for (; t;) {
			let e = t.lastChild;
			if (!e || e.to != t.to) break;
			e.type.isError && e.from == e.to ? (n = t, t = e.prevSibling) : t = e;
		}
		return n;
	}
	get node() {
		return this;
	}
	get next() {
		return this.parent;
	}
}, _e = class e extends ge {
	constructor(e, t, n, r) {
		super(), this._tree = e, this.from = t, this.index = n, this._parent = r;
	}
	get type() {
		return this._tree.type;
	}
	get name() {
		return this._tree.type.name;
	}
	get to() {
		return this.from + this._tree.length;
	}
	nextChild(t, n, r, i, a = 0) {
		for (let o = this;;) {
			for (let { children: s, positions: c } = o._tree, l = n > 0 ? s.length : -1; t != l; t += n) {
				let l = s[t], u = c[t] + o.from, d;
				if (a & W.EnterBracketed && l instanceof G && (d = U.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || me(i, r, u, u + l.length)) {
					if (l instanceof q) {
						if (a & W.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new xe(new be(o, l, t, u), null, e);
					} else if (a & W.IncludeAnonymous || !l.type.isAnonymous || Te(l)) {
						let s;
						if (!(a & W.IgnoreMounts) && (s = U.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
						let c = new e(l, u, t, o);
						return a & W.IncludeAnonymous || !c.type.isAnonymous ? c : c.nextChild(n < 0 ? l.children.length - 1 : 0, n, r, i, a);
					}
				}
			}
			if (a & W.IncludeAnonymous || !o.type.isAnonymous || (t = o.index >= 0 ? o.index + n : n < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o)) return null;
		}
	}
	get firstChild() {
		return this.nextChild(0, 1, 0, 4);
	}
	get lastChild() {
		return this.nextChild(this._tree.children.length - 1, -1, 0, 4);
	}
	childAfter(e) {
		return this.nextChild(0, 1, e, 2);
	}
	childBefore(e) {
		return this.nextChild(this._tree.children.length - 1, -1, e, -2);
	}
	prop(e) {
		return this._tree.prop(e);
	}
	enter(t, n, r = 0) {
		let i;
		if (!(r & W.IgnoreOverlays) && (i = U.get(this._tree)) && i.overlay) {
			let a = t - this.from, o = r & W.EnterBracketed && i.bracketed;
			for (let { from: t, to: r } of i.overlay) if ((n > 0 || o ? t <= a : t < a) && (n < 0 || o ? r >= a : r > a)) return new e(i.tree, i.overlay[0].from + this.from, -1, this);
		}
		return this.nextChild(0, 1, t, n, r);
	}
	nextSignificantParent() {
		let e = this;
		for (; e.type.isAnonymous && e._parent;) e = e._parent;
		return e;
	}
	get parent() {
		return this._parent ? this._parent.nextSignificantParent() : null;
	}
	get nextSibling() {
		return this._parent && this.index >= 0 ? this._parent.nextChild(this.index + 1, 1, 0, 4) : null;
	}
	get prevSibling() {
		return this._parent && this.index >= 0 ? this._parent.nextChild(this.index - 1, -1, 0, 4) : null;
	}
	get tree() {
		return this._tree;
	}
	toTree() {
		return this._tree;
	}
	toString() {
		return this._tree.toString();
	}
};
function ve(e, t, n, r) {
	let i = e.cursor(), a = [];
	if (!i.firstChild()) return a;
	if (n != null) {
		for (let e = !1; !e;) if (e = i.type.is(n), !i.nextSibling()) return a;
	}
	for (;;) {
		if (r != null && i.type.is(r)) return a;
		if (i.type.is(t) && a.push(i.node), !i.nextSibling()) return r == null ? a : [];
	}
}
function ye(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var be = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, xe = class e extends ge {
	get name() {
		return this.type.name;
	}
	get from() {
		return this.context.start + this.context.buffer.buffer[this.index + 1];
	}
	get to() {
		return this.context.start + this.context.buffer.buffer[this.index + 2];
	}
	constructor(e, t, n) {
		super(), this.context = e, this._parent = t, this.index = n, this.type = e.buffer.set.types[e.buffer.buffer[n]];
	}
	child(t, n, r) {
		let { buffer: i } = this.context, a = i.findChild(this.index + 4, i.buffer[this.index + 3], t, n - this.context.start, r);
		return a < 0 ? null : new e(this.context, this, a);
	}
	get firstChild() {
		return this.child(1, 0, 4);
	}
	get lastChild() {
		return this.child(-1, 0, 4);
	}
	childAfter(e) {
		return this.child(1, e, 2);
	}
	childBefore(e) {
		return this.child(-1, e, -2);
	}
	prop(e) {
		return this.type.prop(e);
	}
	enter(t, n, r = 0) {
		if (r & W.ExcludeBuffers) return null;
		let { buffer: i } = this.context, a = i.findChild(this.index + 4, i.buffer[this.index + 3], n > 0 ? 1 : -1, t - this.context.start, n);
		return a < 0 ? null : new e(this.context, this, a);
	}
	get parent() {
		return this._parent || this.context.parent.nextSignificantParent();
	}
	externalSibling(e) {
		return this._parent ? null : this.context.parent.nextChild(this.context.index + e, e, 0, 4);
	}
	get nextSibling() {
		let { buffer: t } = this.context, n = t.buffer[this.index + 3];
		return n < (this._parent ? t.buffer[this._parent.index + 3] : t.buffer.length) ? new e(this.context, this._parent, n) : this.externalSibling(1);
	}
	get prevSibling() {
		let { buffer: t } = this.context, n = this._parent ? this._parent.index + 4 : 0;
		return this.index == n ? this.externalSibling(-1) : new e(this.context, this._parent, t.findChild(n, this.index, -1, 0, 4));
	}
	get tree() {
		return null;
	}
	toTree() {
		let e = [], t = [], { buffer: n } = this.context, r = this.index + 4, i = n.buffer[this.index + 3];
		if (i > r) {
			let a = n.buffer[this.index + 1];
			e.push(n.slice(r, i, a)), t.push(0);
		}
		return new G(this.type, e, t, this.to - this.from);
	}
	toString() {
		return this.context.buffer.childString(this.index);
	}
};
function Se(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof _e && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new J(i, n);
}
var J = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return Se(this.heads);
	}
};
function Ce(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof _e ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = U.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new _e(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(he(o, t, n, !1));
		}
	}
	return i ? Se(i) : r;
}
var we = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~W.EnterBracketed, e instanceof _e) this.yieldNode(e);
		else {
			this._tree = e.context.parent, this.buffer = e.context;
			for (let t = e._parent; t; t = t._parent) this.stack.unshift(t.index);
			this.bufferNode = e, this.yieldBuf(e.index);
		}
	}
	yieldNode(e) {
		return e ? (this._tree = e, this.type = e.type, this.from = e.from, this.to = e.to, !0) : !1;
	}
	yieldBuf(e, t) {
		this.index = e;
		let { start: n, buffer: r } = this.buffer;
		return this.type = t || r.set.types[r.buffer[e]], this.from = n + r.buffer[e + 1], this.to = n + r.buffer[e + 2], !0;
	}
	yield(e) {
		return e ? e instanceof _e ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
	}
	toString() {
		return this.buffer ? this.buffer.buffer.childString(this.index) : this._tree.toString();
	}
	enterChild(e, t, n) {
		if (!this.buffer) return this.yield(this._tree.nextChild(e < 0 ? this._tree._tree.children.length - 1 : 0, e, t, n, this.mode));
		let { buffer: r } = this.buffer, i = r.findChild(this.index + 4, r.buffer[this.index + 3], e, t - this.buffer.start, n);
		return i < 0 ? !1 : (this.stack.push(this.index), this.yieldBuf(i));
	}
	firstChild() {
		return this.enterChild(1, 0, 4);
	}
	lastChild() {
		return this.enterChild(-1, 0, 4);
	}
	childAfter(e) {
		return this.enterChild(1, e, 2);
	}
	childBefore(e) {
		return this.enterChild(-1, e, -2);
	}
	enter(e, t, n = this.mode) {
		return this.buffer ? n & W.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, n));
	}
	parent() {
		if (!this.buffer) return this.yieldNode(this.mode & W.IncludeAnonymous ? this._tree._parent : this._tree.parent);
		if (this.stack.length) return this.yieldBuf(this.stack.pop());
		let e = this.mode & W.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
		return this.buffer = null, this.yieldNode(e);
	}
	sibling(e) {
		if (!this.buffer) return this._tree._parent ? this.yield(this._tree.index < 0 ? null : this._tree._parent.nextChild(this._tree.index + e, e, 0, 4, this.mode)) : !1;
		let { buffer: t } = this.buffer, n = this.stack.length - 1;
		if (e < 0) {
			let e = n < 0 ? 0 : this.stack[n] + 4;
			if (this.index != e) return this.yieldBuf(t.findChild(e, this.index, -1, 0, 4));
		} else {
			let e = t.buffer[this.index + 3];
			if (e < (n < 0 ? t.buffer.length : t.buffer[this.stack[n] + 3])) return this.yieldBuf(e);
		}
		return n < 0 && this.yield(this.buffer.parent.nextChild(this.buffer.index + e, e, 0, 4, this.mode));
	}
	nextSibling() {
		return this.sibling(1);
	}
	prevSibling() {
		return this.sibling(-1);
	}
	atLastNode(e) {
		let t, n, { buffer: r } = this;
		if (r) {
			if (e > 0) {
				if (this.index < r.buffer.buffer.length) return !1;
			} else for (let e = 0; e < this.index; e++) if (r.buffer.buffer[e + 3] < this.index) return !1;
			({index: t, parent: n} = r);
		} else ({index: t, _parent: n} = this._tree);
		for (; n; {index: t, _parent: n} = n) if (t > -1) for (let r = t + e, i = e < 0 ? -1 : n._tree.children.length; r != i; r += e) {
			let e = n._tree.children[r];
			if (this.mode & W.IncludeAnonymous || e instanceof q || !e.type.isAnonymous || Te(e)) return !1;
		}
		return !0;
	}
	move(e, t) {
		if (t && this.enterChild(e, 0, 4)) return !0;
		for (;;) {
			if (this.sibling(e)) return !0;
			if (this.atLastNode(e) || !this.parent()) return !1;
		}
	}
	next(e = !0) {
		return this.move(1, e);
	}
	prev(e = !0) {
		return this.move(-1, e);
	}
	moveTo(e, t = 0) {
		for (; (this.from == this.to || (t < 1 ? this.from >= e : this.from > e) || (t > -1 ? this.to <= e : this.to < e)) && this.parent(););
		for (; this.enterChild(1, e, t););
		return this;
	}
	get node() {
		if (!this.buffer) return this._tree;
		let e = this.bufferNode, t = null, n = 0;
		if (e && e.context == this.buffer) e: for (let r = this.index, i = this.stack.length; i >= 0;) {
			for (let a = e; a; a = a._parent) if (a.index == r) {
				if (r == this.index) return a;
				t = a, n = i + 1;
				break e;
			}
			r = this.stack[--i];
		}
		for (let e = n; e < this.stack.length; e++) t = new xe(this.buffer, t, this.stack[e]);
		return this.bufferNode = new xe(this.buffer, t, this.index);
	}
	get tree() {
		return this.buffer ? null : this._tree._tree;
	}
	iterate(e, t) {
		for (let n = 0;;) {
			let r = !1;
			if (this.type.isAnonymous || e(this) !== !1) {
				if (this.firstChild()) {
					n++;
					continue;
				}
				this.type.isAnonymous || (r = !0);
			}
			for (;;) {
				if (r && t && t(this), r = this.type.isAnonymous, !n) return;
				if (this.nextSibling()) break;
				this.parent(), n--, r = !0;
			}
		}
	}
	matchContext(e) {
		if (!this.buffer) return ye(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return ye(this._tree, e, r);
			let a = n[t.buffer[this.stack[i]]];
			if (!a.isAnonymous) {
				if (e[r] && e[r] != a.name) return !1;
				r--;
			}
		}
		return !0;
	}
};
function Te(e) {
	return e.children.some((e) => e instanceof q || !e.type.isAnonymous || Te(e));
}
function Ee(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = ce, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new K(t, t.length) : t, s = n.types, c = 0, l = 0;
	function u(e, t, _, v, y, b) {
		let { id: x, start: S, end: C, size: w } = o;
		if (w < 0) {
			if (o.next(), w == -1) {
				let t = i[x];
				_.push(t), v.push(S - e);
				return;
			}
			if (w == -3) {
				c = x;
				return;
			}
			if (w == -4) {
				l = x;
				return;
			}
			throw RangeError(`Unrecognized record size: ${w}`);
		}
		let T = s[x], E, D, O = S - e;
		if (C - S <= r && (D = h(o.pos - t, y))) {
			let t = new Uint16Array(D.size - D.skip), r = o.pos - D.size, i = t.length;
			for (; o.pos > r;) i = g(D.start, t, i);
			E = new q(t, C - D.start, n), O = D.start - e;
		} else {
			let e = l, t = c, s = o.pos - w;
			o.next();
			let h = [], g = [], _ = x >= a ? x : -1, v = 0, y = C, D = e;
			for (; o.pos > s;) _ >= 0 && o.id == _ && o.size >= 0 ? (o.end <= y - r && (p(h, g, S, v, o.end, y, _, D, c), v = h.length, y = o.end, D = l), o.next()) : b > 2500 ? d(S, s, h, g) : (_ >= 0 && o.size == -1 && i[o.id].type == n.types[_] && (v < h.length && p(h, g, S, v, o.end, y, _, D, c), v = h.length + 1, y = o.start, D = l), u(S, s, h, g, _, b + 1));
			if (_ >= 0 && v > 0 && v < h.length && p(h, g, S, v, S, y, _, D, c), h.reverse(), g.reverse(), _ > -1 && v > 0) {
				let e = f(T);
				E = ke(T, h, g, 0, h.length, 0, C - S, e, e);
			} else E = m(T, h, g, C - S, e - C, t);
		}
		_.push(E), v.push(O);
	}
	function d(e, t, i, a) {
		let s = [], c = 0, l = -1;
		for (; o.pos > t;) {
			let { id: e, start: t, end: n, size: i } = o;
			if (i > 4) o.next();
			else if (l > -1 && t < l) break;
			else l < 0 && (l = n - r), s.push(e, t, n), c++, o.next();
		}
		if (c) {
			let t = new Uint16Array(c * 4), r = s[s.length - 2];
			for (let e = s.length - 3, n = 0; e >= 0; e -= 3) t[n++] = s[e], t[n++] = s[e + 1] - r, t[n++] = s[e + 2] - r, t[n++] = n;
			i.push(new q(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e) {
		return (t, n, r) => {
			let i = 0, a = t.length - 1, o, s;
			if (a >= 0 && (o = t[a]) instanceof G) {
				if (!a && o.type == e && o.length == r) return o;
				(s = o.prop(H.lookAhead)) && (i = n[a] + o.length + s - r);
			}
			let c = 0;
			for (let e = 0; e < t.length; e++) if (t[e] instanceof G) {
				c = t[e].prop(H.contextHash) ?? 0;
				break;
			}
			return m(e, t, n, r, i, c);
		};
	}
	function p(e, t, r, i, a, o, s, c, l) {
		let u = [], d = [];
		for (; e.length > i;) u.push(e.pop()), d.push(t.pop() + r - a);
		e.push(m(n.types[s], u, d, o - a, c - o, l)), t.push(a - r);
	}
	function m(e, t, n, r, i, a, o) {
		if (a) {
			let e = [H.contextHash, a];
			o = o ? [e].concat(o) : [e];
		}
		if (i > 25) {
			let e = [H.lookAhead, i];
			o = o ? [e].concat(o) : [e];
		}
		return new G(e, t, n, r, o);
	}
	function h(e, t) {
		let n = o.fork(), i = 0, s = 0, c = 0, l = n.end - r, u = {
			size: 0,
			start: 0,
			skip: 0
		};
		e: for (let r = n.pos - e; n.pos > r;) {
			let e = n.size;
			if (n.id == t && e >= 0) {
				u.size = i, u.start = s, u.skip = c, c += 4, i += 4, n.next();
				continue;
			}
			let o = n.pos - e;
			if (e < 0 || o < r || n.start < l) break;
			let d = n.id >= a ? 4 : 0, f = n.start;
			for (n.next(); n.pos > o;) {
				if (n.size < 0) {
					if (n.size == -3 || n.size == -4) d += 4;
					else break e;
				} else n.id >= a && (d += 4);
				n.next();
			}
			s = f, i += e, c += d;
		}
		return (t < 0 || i == e) && (u.size = i, u.start = s, u.skip = c), u.size > 4 ? u : void 0;
	}
	function g(e, t, n) {
		let { id: r, start: i, end: s, size: u } = o;
		if (o.next(), u >= 0 && r < a) {
			let a = n;
			if (u > 4) {
				let r = o.pos - (u - 4);
				for (; o.pos > r;) n = g(e, t, n);
			}
			t[--n] = a, t[--n] = s - e, t[--n] = i - e, t[--n] = r;
		} else u == -3 ? c = r : u == -4 && (l = r);
		return n;
	}
	let _ = [], v = [];
	for (; o.pos > 0;) u(e.start || 0, e.bufferStart || 0, _, v, -1, 0);
	let y = e.length ?? (_.length ? v[0] + _[0].length : 0);
	return new G(s[e.topID], _.reverse(), v.reverse(), y);
}
var De = /* @__PURE__ */ new WeakMap();
function Oe(e, t) {
	if (!e.isAnonymous || t instanceof q || t.type != e) return 1;
	let n = De.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof G)) {
				n = 1;
				break;
			}
			n += Oe(e, r);
		}
		De.set(t, n);
	}
	return n;
}
function ke(e, t, n, r, i, a, o, s, c) {
	let l = 0;
	for (let n = r; n < i; n++) l += Oe(e, t[n]);
	let u = Math.ceil(l * 1.5 / 8), d = [], f = [];
	function p(t, n, r, i, o) {
		for (let s = r; s < i;) {
			let r = s, l = n[s], m = Oe(e, t[s]);
			for (s++; s < i; s++) {
				let n = Oe(e, t[s]);
				if (m + n >= u) break;
				m += n;
			}
			if (s == r + 1) {
				if (m > u) {
					let e = t[r];
					p(e.children, e.positions, 0, e.children.length, n[r] + o);
					continue;
				}
				d.push(t[r]);
			} else {
				let i = n[s - 1] + t[s - 1].length - l;
				d.push(ke(e, t, n, r, s, l, i, null, c));
			}
			f.push(l + o - a);
		}
	}
	return p(t, n, r, i, 0), (s || c)(d, f, o);
}
var Ae = class {
	startParse(e, t, n) {
		return typeof e == "string" && (e = new je(e)), n = n ? n.length ? n.map((e) => new V(e.from, e.to)) : [new V(0, 0)] : [new V(0, e.length)], this.createParse(e, t || [], n);
	}
	parse(e, t, n) {
		let r = this.startParse(e, t, n);
		for (;;) {
			let e = r.advance();
			if (e) return e;
		}
	}
}, je = class {
	constructor(e) {
		this.string = e;
	}
	get length() {
		return this.string.length;
	}
	chunk(e) {
		return this.string.slice(e);
	}
	get lineChunks() {
		return !1;
	}
	read(e, t) {
		return this.string.slice(e, t);
	}
};
new H({ perNode: !0 });
// ../../node_modules/@lezer/lr/dist/index.js
var Me = class e {
	constructor(e, t, n, r, i, a, o, s, c, l = 0, u) {
		this.p = e, this.stack = t, this.state = n, this.reducePos = r, this.pos = i, this.score = a, this.buffer = o, this.bufferBase = s, this.curContext = c, this.lookAhead = l, this.parent = u;
	}
	toString() {
		return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
	}
	static start(t, n, r = 0) {
		let i = t.parser.context;
		return new e(t, [], n, r, r, 0, [], 0, i ? new Ne(i, i.start) : null, 0, null);
	}
	get context() {
		return this.curContext ? this.curContext.context : null;
	}
	pushState(e, t) {
		this.stack.push(this.state, t, this.bufferBase + this.buffer.length), this.state = e;
	}
	reduce(e) {
		let t = e >> 19, n = e & 65535, { parser: r } = this.p, i = this.reducePos < this.pos - 25 && this.setLookAhead(this.pos), a = r.dynamicPrecedence(n);
		if (a && (this.score += a), t == 0) {
			n < r.minRepeatTerm && this.reducePos < this.pos && (this.reducePos = this.pos), this.pushState(r.getGoto(this.state, n, !0), this.reducePos), n < r.minRepeatTerm && this.storeNode(n, this.reducePos, this.reducePos, i ? 8 : 4, !0), this.reduceContext(n, this.reducePos);
			return;
		}
		let o = this.stack.length - (t - 1) * 3 - (e & 262144 ? 6 : 0), s = o ? this.stack[o - 2] : this.p.ranges[0].from;
		n < r.minRepeatTerm && s == this.reducePos && this.reducePos < this.pos && (this.reducePos = this.pos);
		let c = this.reducePos - s;
		c >= 2e3 && !this.p.parser.nodeSet.types[n]?.isAnonymous && (s == this.p.lastBigReductionStart ? (this.p.bigReductionCount++, this.p.lastBigReductionSize = c) : this.p.lastBigReductionSize < c && (this.p.bigReductionCount = 1, this.p.lastBigReductionStart = s, this.p.lastBigReductionSize = c));
		let l = o ? this.stack[o - 1] : 0, u = this.bufferBase + this.buffer.length - l;
		if (n < r.minRepeatTerm || e & 131072) {
			let e = r.stateFlag(this.state, 1) ? this.pos : this.reducePos;
			this.storeNode(n, s, e, u + 4, !0);
		}
		if (e & 262144) this.state = this.stack[o];
		else {
			let e = this.stack[o - 3];
			this.state = r.getGoto(e, n, !0);
		}
		for (; this.stack.length > o;) this.stack.pop();
		this.reduceContext(n, s);
	}
	storeNode(e, t, n, r = 4, i = !1) {
		if (e == 0 && (!this.stack.length || this.stack[this.stack.length - 1] < this.buffer.length + this.bufferBase)) {
			let e = this.buffer.length;
			if (e > 0 && this.buffer[e - 4] == 0 && this.buffer[e - 1] > -1) {
				if (t == n) return;
				if (this.buffer[e - 2] >= t) {
					this.buffer[e - 2] = n;
					return;
				}
			}
		}
		if (!i || this.pos == n) this.buffer.push(e, t, n, r);
		else {
			let i = this.buffer.length;
			if (i > 0 && (this.buffer[i - 4] != 0 || this.buffer[i - 1] < 0)) {
				let e = !1;
				for (let t = i; t > 0 && this.buffer[t - 2] > n; t -= 4) if (this.buffer[t - 1] >= 0) {
					e = !0;
					break;
				}
				if (e) for (; i > 0 && this.buffer[i - 2] > n;) this.buffer[i] = this.buffer[i - 4], this.buffer[i + 1] = this.buffer[i - 3], this.buffer[i + 2] = this.buffer[i - 2], this.buffer[i + 3] = this.buffer[i - 1], i -= 4, r > 4 && (r -= 4);
			}
			this.buffer[i] = e, this.buffer[i + 1] = t, this.buffer[i + 2] = n, this.buffer[i + 3] = r;
		}
	}
	shift(e, t, n, r) {
		if (e & 131072) this.pushState(e & 65535, this.pos);
		else if (e & 262144) this.pos = r, this.shiftContext(t, n), t <= this.p.parser.maxNode && this.buffer.push(t, n, r, 4);
		else {
			let i = e, { parser: a } = this.p;
			this.pos = r;
			let o = a.stateFlag(i, 1);
			!o && (r > n || t <= a.maxNode) && (this.reducePos = r), this.pushState(i, o ? n : Math.min(n, this.reducePos)), this.shiftContext(t, n), t <= a.maxNode && this.buffer.push(t, n, r, 4);
		}
	}
	apply(e, t, n, r) {
		e & 65536 ? this.reduce(e) : this.shift(e, t, n, r);
	}
	useNode(e, t, n) {
		let r = this.p.reused.length - 1;
		(r < 0 || this.p.reused[r] != e) && (this.p.reused.push(e), r++);
		let i = this.reducePos = this.pos = n + e.length;
		this.pushState(t, n), this.buffer.push(r, n, i, -1), this.curContext && this.updateContext(this.curContext.tracker.reuse(this.curContext.context, e, this, this.p.stream, this.pos - e.length));
	}
	split() {
		let t = this, n = t.buffer.length;
		for (n && t.buffer[n - 4] == 0 && (n -= 4); n > 0 && t.buffer[n - 2] > t.reducePos;) n -= 4;
		let r = t.buffer.slice(n), i = t.bufferBase + n;
		for (; t && i == t.bufferBase;) t = t.parent;
		return new e(this.p, this.stack.slice(), this.state, this.reducePos, this.pos, this.score, r, i, this.curContext, this.lookAhead, t);
	}
	recoverByDelete(e, t) {
		let n = e <= this.p.parser.maxNode;
		n && this.storeNode(e, this.pos, t, 4), this.storeNode(0, this.pos, t, n ? 8 : 4), this.pos = this.reducePos = t, this.score -= 190;
	}
	canShift(e) {
		for (let t = new Pe(this);;) {
			let n = this.p.parser.stateSlot(t.state, 4) || this.p.parser.hasAction(t.state, e);
			if (n == 0) return !1;
			if (!(n & 65536)) return !0;
			t.reduce(n);
		}
	}
	recoverByInsert(e) {
		if (this.stack.length >= 300) return [];
		let t = this.p.parser.nextStates(this.state);
		if (t.length > 8 || this.stack.length >= 120) {
			let n = [];
			for (let r = 0, i; r < t.length; r += 2) (i = t[r + 1]) != this.state && this.p.parser.hasAction(i, e) && n.push(t[r], i);
			if (this.stack.length < 120) for (let e = 0; n.length < 8 && e < t.length; e += 2) {
				let r = t[e + 1];
				n.some((e, t) => t & 1 && e == r) || n.push(t[e], r);
			}
			t = n;
		}
		let n = [];
		for (let e = 0; e < t.length && n.length < 4; e += 2) {
			let r = t[e + 1];
			if (r == this.state) continue;
			let i = this.split();
			i.pushState(r, this.pos), i.storeNode(0, i.pos, i.pos, 4, !0), i.shiftContext(t[e], this.pos), i.reducePos = this.pos, i.score -= 200, n.push(i);
		}
		return n;
	}
	forceReduce() {
		let { parser: e } = this.p, t = e.stateSlot(this.state, 5);
		if (!(t & 65536)) return !1;
		if (!e.validAction(this.state, t)) {
			let n = t >> 19, r = t & 65535, i = this.stack.length - n * 3;
			if (i < 0 || e.getGoto(this.stack[i], r, !1) < 0) {
				let e = this.findForcedReduction();
				if (e == null) return !1;
				t = e;
			}
			this.storeNode(0, this.pos, this.pos, 4, !0), this.score -= 100;
		}
		return this.reducePos = this.pos, this.reduce(t), !0;
	}
	findForcedReduction() {
		let { parser: e } = this.p, t = [], n = (r, i) => {
			if (!t.includes(r)) return t.push(r), e.allActions(r, (t) => {
				if (!(t & 393216)) {
					if (t & 65536) {
						let n = (t >> 19) - i;
						if (n > 1) {
							let r = t & 65535, i = this.stack.length - n * 3;
							if (i >= 0 && e.getGoto(this.stack[i], r, !1) >= 0) return n << 19 | 65536 | r;
						}
					} else {
						let e = n(t, i + 1);
						if (e != null) return e;
					}
				}
			});
		};
		return n(this.state, 0);
	}
	forceAll() {
		for (; !this.p.parser.stateFlag(this.state, 2);) if (!this.forceReduce()) {
			this.storeNode(0, this.pos, this.pos, 4, !0);
			break;
		}
		return this;
	}
	get deadEnd() {
		if (this.stack.length != 3) return !1;
		let { parser: e } = this.p;
		return e.data[e.stateSlot(this.state, 1)] == 65535 && !e.stateSlot(this.state, 4);
	}
	restart() {
		this.storeNode(0, this.pos, this.pos, 4, !0), this.state = this.stack[0], this.stack.length = 0;
	}
	sameState(e) {
		if (this.state != e.state || this.stack.length != e.stack.length) return !1;
		for (let t = 0; t < this.stack.length; t += 3) if (this.stack[t] != e.stack[t]) return !1;
		return !0;
	}
	get parser() {
		return this.p.parser;
	}
	dialectEnabled(e) {
		return this.p.parser.dialect.flags[e];
	}
	shiftContext(e, t) {
		this.curContext && this.updateContext(this.curContext.tracker.shift(this.curContext.context, e, this, this.p.stream, t));
	}
	reduceContext(e, t) {
		this.curContext && this.updateContext(this.curContext.tracker.reduce(this.curContext.context, e, this, this.p.stream, t));
	}
	emitContext() {
		let e = this.buffer.length - 1;
		(e < 0 || this.buffer[e] != -3) && this.storeNode(this.curContext.hash, this.reducePos, this.reducePos, -3, !0);
	}
	emitLookAhead() {
		let e = this.buffer.length - 1;
		(e < 0 || this.buffer[e] != -4) && this.buffer.push(this.lookAhead, this.pos, this.pos, -4);
	}
	updateContext(e) {
		if (e != this.curContext.context) {
			let t = new Ne(this.curContext.tracker, e);
			t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
		}
	}
	setLookAhead(e) {
		return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
	}
	close() {
		this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
	}
}, Ne = class {
	constructor(e, t) {
		this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
	}
}, Pe = class {
	constructor(e) {
		this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
	}
	reduce(e) {
		let t = e & 65535, n = e >> 19;
		n == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (n - 1) * 3;
		let r = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
		this.state = r;
	}
}, Fe = class e {
	constructor(e, t, n) {
		this.stack = e, this.pos = t, this.index = n, this.buffer = e.buffer, this.index == 0 && this.maybeNext();
	}
	static create(t, n = t.bufferBase + t.buffer.length) {
		return new e(t, n, n - t.bufferBase);
	}
	maybeNext() {
		let e = this.stack.parent;
		e != null && (this.index = this.stack.bufferBase - e.bufferBase, this.stack = e, this.buffer = e.buffer);
	}
	get id() {
		return this.buffer[this.index - 4];
	}
	get start() {
		return this.buffer[this.index - 3];
	}
	get end() {
		return this.buffer[this.index - 2];
	}
	get size() {
		return this.buffer[this.index - 1];
	}
	next() {
		this.index -= 4, this.pos -= 4, this.index == 0 && this.maybeNext();
	}
	fork() {
		return new e(this.stack, this.pos, this.index);
	}
};
function Ie(e, t = Uint16Array) {
	if (typeof e != "string") return e;
	let n = null;
	for (let r = 0, i = 0; r < e.length;) {
		let a = 0;
		for (;;) {
			let t = e.charCodeAt(r++), n = !1;
			if (t == 126) {
				a = 65535;
				break;
			}
			t >= 92 && t--, t >= 34 && t--;
			let i = t - 32;
			if (i >= 46 && (i -= 46, n = !0), a += i, n) break;
			a *= 46;
		}
		n ? n[i++] = a : n = new t(a);
	}
	return n;
}
var Le = class {
	constructor() {
		this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
	}
}, Re = new Le(), ze = class {
	constructor(e, t) {
		this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = Re, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
	}
	resolveOffset(e, t) {
		let n = this.range, r = this.rangeIndex, i = this.pos + e;
		for (; i < n.from;) {
			if (!r) return null;
			let e = this.ranges[--r];
			i -= n.from - e.to, n = e;
		}
		for (; t < 0 ? i > n.to : i >= n.to;) {
			if (r == this.ranges.length - 1) return null;
			let e = this.ranges[++r];
			i += e.from - n.to, n = e;
		}
		return i;
	}
	clipPos(e) {
		if (e >= this.range.from && e < this.range.to) return e;
		for (let t of this.ranges) if (t.to > e) return Math.max(e, t.from);
		return this.end;
	}
	peek(e) {
		let t = this.chunkOff + e, n, r;
		if (t >= 0 && t < this.chunk.length) n = this.pos + e, r = this.chunk.charCodeAt(t);
		else {
			let t = this.resolveOffset(e, 1);
			if (t == null) return -1;
			if (n = t, n >= this.chunk2Pos && n < this.chunk2Pos + this.chunk2.length) r = this.chunk2.charCodeAt(n - this.chunk2Pos);
			else {
				let e = this.rangeIndex, t = this.range;
				for (; t.to <= n;) t = this.ranges[++e];
				this.chunk2 = this.input.chunk(this.chunk2Pos = n), n + this.chunk2.length > t.to && (this.chunk2 = this.chunk2.slice(0, t.to - n)), r = this.chunk2.charCodeAt(0);
			}
		}
		return n >= this.token.lookAhead && (this.token.lookAhead = n + 1), r;
	}
	acceptToken(e, t = 0) {
		let n = t ? this.resolveOffset(t, -1) : this.pos;
		if (n == null || n < this.token.start) throw RangeError("Token end out of bounds");
		this.token.value = e, this.token.end = n;
	}
	acceptTokenTo(e, t) {
		this.token.value = e, this.token.end = t;
	}
	getChunk() {
		if (this.pos >= this.chunk2Pos && this.pos < this.chunk2Pos + this.chunk2.length) {
			let { chunk: e, chunkPos: t } = this;
			this.chunk = this.chunk2, this.chunkPos = this.chunk2Pos, this.chunk2 = e, this.chunk2Pos = t, this.chunkOff = this.pos - this.chunkPos;
		} else {
			this.chunk2 = this.chunk, this.chunk2Pos = this.chunkPos;
			let e = this.input.chunk(this.pos), t = this.pos + e.length;
			this.chunk = t > this.range.to ? e.slice(0, this.range.to - this.pos) : e, this.chunkPos = this.pos, this.chunkOff = 0;
		}
	}
	readNext() {
		return this.next = this.chunkOff >= this.chunk.length && (this.getChunk(), this.chunkOff == this.chunk.length) ? -1 : this.chunk.charCodeAt(this.chunkOff);
	}
	advance(e = 1) {
		for (this.chunkOff += e; this.pos + e >= this.range.to;) {
			if (this.rangeIndex == this.ranges.length - 1) return this.setDone();
			e -= this.range.to - this.pos, this.range = this.ranges[++this.rangeIndex], this.pos = this.range.from;
		}
		return this.pos += e, this.pos >= this.token.lookAhead && (this.token.lookAhead = this.pos + 1), this.readNext();
	}
	setDone() {
		return this.pos = this.chunkPos = this.end, this.range = this.ranges[this.rangeIndex = this.ranges.length - 1], this.chunk = "", this.next = -1;
	}
	reset(e, t) {
		if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = Re, this.pos != e) {
			if (this.pos = e, e == this.end) return this.setDone(), this;
			for (; e < this.range.from;) this.range = this.ranges[--this.rangeIndex];
			for (; e >= this.range.to;) this.range = this.ranges[++this.rangeIndex];
			e >= this.chunkPos && e < this.chunkPos + this.chunk.length ? this.chunkOff = e - this.chunkPos : (this.chunk = "", this.chunkOff = 0), this.readNext();
		}
		return this;
	}
	read(e, t) {
		if (e >= this.chunkPos && t <= this.chunkPos + this.chunk.length) return this.chunk.slice(e - this.chunkPos, t - this.chunkPos);
		if (e >= this.chunk2Pos && t <= this.chunk2Pos + this.chunk2.length) return this.chunk2.slice(e - this.chunk2Pos, t - this.chunk2Pos);
		if (e >= this.range.from && t <= this.range.to) return this.input.read(e, t);
		let n = "";
		for (let r of this.ranges) {
			if (r.from >= t) break;
			r.to > e && (n += this.input.read(Math.max(r.from, e), Math.min(r.to, t)));
		}
		return n;
	}
}, Be = class {
	constructor(e, t) {
		this.data = e, this.id = t;
	}
	token(e, t) {
		let { parser: n } = t.p;
		He(this.data, e, t, this.id, n.data, n.tokenPrecTable);
	}
};
Be.prototype.contextual = Be.prototype.fallback = Be.prototype.extend = !1;
var Ve = class {
	constructor(e, t, n) {
		this.precTable = t, this.elseToken = n, this.data = typeof e == "string" ? Ie(e) : e;
	}
	token(e, t) {
		let n = e.pos, r = 0;
		for (;;) {
			let n = e.next < 0, i = e.resolveOffset(1, 1);
			if (He(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
Ve.prototype.contextual = Be.prototype.fallback = Be.prototype.extend = !1;
function He(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	e: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || We(n, t.token.value, i, a))) {
				t.acceptToken(n);
				break;
			}
		}
		let r = t.next, l = 0, u = e[o + 2];
		if (t.next < 0 && u > l && e[n + u * 3 - 3] == 65535) o = e[n + u * 3 - 1];
		else {
			for (; l < u;) {
				let i = l + u >> 1, a = n + i + (i << 1), s = e[a], c = e[a + 1] || 65536;
				if (r < s) u = i;
				else if (r >= c) l = i + 1;
				else {
					o = e[a + 2], t.advance();
					continue e;
				}
			}
			break;
		}
	}
}
function Ue(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function We(e, t, n, r) {
	let i = Ue(n, r, t);
	return i < 0 || Ue(n, r, e) < i;
}
var Ge = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), Ke = null;
function qe(e, t, n) {
	let r = e.cursor(W.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var Je = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? qe(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? qe(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
			this.trees.push(e.tree), this.start.push(-e.offset), this.index.push(0), this.nextStart = this.safeFrom;
		} else this.nextStart = 1e9;
	}
	nodeAt(e) {
		if (e < this.nextStart) return null;
		for (; this.fragment && this.safeTo <= e;) this.nextFragment();
		if (!this.fragment) return null;
		for (;;) {
			let t = this.trees.length - 1;
			if (t < 0) return this.nextFragment(), null;
			if (e < this.safeFrom) return null;
			let n = this.trees[t], r = this.index[t];
			if (r == n.children.length) {
				this.trees.pop(), this.start.pop(), this.index.pop();
				continue;
			}
			let i = n.children[r], a = this.start[t] + n.positions[r];
			if (a > e) return this.nextStart = a, null;
			if (i instanceof G) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(H.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, Ye = class {
	constructor(e, t) {
		this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((e) => new Le());
	}
	getActions(e) {
		let t = 0, n = null, { parser: r } = e.p, { tokenizers: i } = r, a = r.stateSlot(e.state, 3), o = e.curContext ? e.curContext.hash : 0, s = 0;
		for (let r = 0; r < i.length; r++) {
			if (!(1 << r & a)) continue;
			let c = i[r], l = this.tokens[r];
			if ((!n || c.fallback) && ((c.contextual || l.start != e.pos || l.mask != a || l.context != o) && (this.updateCachedToken(l, c, e), l.mask = a, l.context = o), l.lookAhead > l.end + 25 && (s = Math.max(l.lookAhead, s)), l.value != 0)) {
				let r = t;
				if (l.extended > -1 && (t = this.addActions(e, l.extended, l.end, t)), t = this.addActions(e, l.value, l.end, t), !c.extend && (n = l, t > r)) break;
			}
		}
		for (; this.actions.length > t;) this.actions.pop();
		return s && e.setLookAhead(s), !n && e.pos == this.stream.end && (n = new Le(), n.value = e.p.parser.eofTerm, n.start = n.end = e.pos, t = this.addActions(e, n.value, n.end, t)), this.mainToken = n, this.actions;
	}
	getMainToken(e) {
		if (this.mainToken) return this.mainToken;
		let t = new Le(), { pos: n, p: r } = e;
		return t.start = n, t.end = Math.min(n + 1, r.stream.end), t.value = n == r.stream.end ? r.parser.eofTerm : 0, t;
	}
	updateCachedToken(e, t, n) {
		let r = this.stream.clipPos(n.pos);
		if (t.token(this.stream.reset(r, e), n), e.value > -1) {
			let { parser: t } = n.p;
			for (let r = 0; r < t.specialized.length; r++) if (t.specialized[r] == e.value) {
				let i = t.specializers[r](this.stream.read(e.start, e.end), n);
				if (i >= 0 && n.p.parser.dialect.allows(i >> 1)) {
					i & 1 ? e.extended = i >> 1 : e.value = i >> 1;
					break;
				}
			}
		} else e.value = 0, e.end = this.stream.clipPos(r + 1);
	}
	putAction(e, t, n, r) {
		for (let t = 0; t < r; t += 3) if (this.actions[t] == e) return r;
		return this.actions[r++] = e, this.actions[r++] = t, this.actions[r++] = n, r;
	}
	addActions(e, t, n, r) {
		let { state: i } = e, { parser: a } = e.p, { data: o } = a;
		for (let e = 0; e < 2; e++) for (let s = a.stateSlot(i, e ? 2 : 1);; s += 3) {
			if (o[s] == 65535) {
				if (o[s + 1] == 1) s = et(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction(et(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction(et(o, s + 1), t, n, r));
		}
		return r;
	}
}, Xe = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new ze(t, r), this.tokens = new Ye(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [Me.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new Je(n, e.minRepeatTerm) : null;
	}
	get parsedPos() {
		return this.minStackPos;
	}
	advance() {
		let e = this.stacks, t = this.minStackPos, n = this.stacks = [], r, i;
		if (this.bigReductionCount > 300 && e.length == 1) {
			let [t] = e;
			for (; t.forceReduce() && t.stack.length && t.stack[t.stack.length - 2] >= this.lastBigReductionStart;);
			this.bigReductionCount = this.lastBigReductionSize = 0;
		}
		for (let a = 0; a < e.length; a++) {
			let o = e[a];
			for (;;) {
				if (this.tokens.mainToken = null, o.pos > t) n.push(o);
				else if (this.advanceStack(o, n, e)) continue;
				else {
					r || (r = [], i = []), r.push(o);
					let e = this.tokens.getMainToken(o);
					i.push(e.value, e.end);
				}
				break;
			}
		}
		if (!n.length) {
			let e = r && tt(r);
			if (e) return Ge && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw Ge && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return Ge && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
		}
		if (this.recovering) {
			let e = this.recovering == 1 ? 1 : this.recovering * 3;
			if (n.length > e) for (n.sort((e, t) => t.score - e.score); n.length > e;) n.pop();
			n.some((e) => e.reducePos > t) && this.recovering--;
		} else if (n.length > 1) {
			e: for (let e = 0; e < n.length - 1; e++) {
				let t = n[e];
				for (let r = e + 1; r < n.length; r++) {
					let i = n[r];
					if (t.sameState(i) || t.buffer.length > 500 && i.buffer.length > 500) {
						if ((t.score - i.score || t.buffer.length - i.buffer.length) > 0) n.splice(r--, 1);
						else {
							n.splice(e--, 1);
							continue e;
						}
					}
				}
			}
			n.length > 12 && (n.sort((e, t) => t.score - e.score), n.splice(12, n.length - 12));
		}
		this.minStackPos = n[0].pos;
		for (let e = 1; e < n.length; e++) n[e].pos < this.minStackPos && (this.minStackPos = n[e].pos);
		return null;
	}
	stopAt(e) {
		if (this.stoppedAt != null && this.stoppedAt < e) throw RangeError("Can't move stoppedAt forward");
		this.stoppedAt = e;
	}
	tryReuse(e, t, n, r) {
		if (!n) return null;
		let i = e.curContext && e.curContext.tracker.strict, a = i ? e.curContext.hash : 0;
		for (; n;) {
			let o = this.parser.nodeSet.types[n.type.id] == n.type ? this.parser.getGoto(e.state, n.type.id) : -1;
			if (o > -1 && n.length && (!i || (n.prop(H.contextHash) || 0) == a)) return e.useNode(n, o, t), n;
			if (n.children.length == 0 || n.positions[0] > 0) break;
			let s = n.children[0];
			if (s instanceof G && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = Ge ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return Ge && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), Ge && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), Ge && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return Ze(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = Ge ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), Ge && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (Ge && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) Ge && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) Ge && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), Ge && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), Ze(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), G.build({
			buffer: Fe.create(e),
			nodeSet: this.parser.nodeSet,
			topID: this.topTerm,
			maxBufferLength: this.parser.bufferLength,
			reused: this.reused,
			start: this.ranges[0].from,
			length: e.pos - this.ranges[0].from,
			minRepeatType: this.parser.minRepeatTerm
		});
	}
	stackID(e) {
		let t = (Ke ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || Ke.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function Ze(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var Qe = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, $e = class e extends Ae {
	constructor(e) {
		if (super(), this.wrappers = [], e.version != 14) throw RangeError(`Parser version (${e.version}) doesn't match runtime version (14)`);
		let t = e.nodeNames.split(" ");
		this.minRepeatTerm = t.length;
		for (let n = 0; n < e.repeatNodeCount; n++) t.push("");
		let n = Object.keys(e.topRules).map((t) => e.topRules[t][1]), r = [];
		for (let e = 0; e < t.length; e++) r.push([]);
		function i(e, t, n) {
			r[e].push([t, t.deserialize(String(n))]);
		}
		if (e.nodeProps) for (let t of e.nodeProps) {
			let e = t[0];
			typeof e == "string" && (e = H[e]);
			for (let n = 1; n < t.length;) {
				let r = t[n++];
				if (r >= 0) i(r, e, t[n++]);
				else {
					let a = t[n + -r];
					for (let o = -r; o > 0; o--) i(t[n++], e, a);
					n++;
				}
			}
		}
		this.nodeSet = new de(t.map((t, i) => ue.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = ce;
		let a = Ie(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map(nt), this.states = Ie(e.states, Uint32Array), this.data = Ie(e.stateData), this.goto = Ie(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new Be(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new Xe(this, e, t, n);
		for (let i of this.wrappers) r = i(r, e, t, n);
		return r;
	}
	getGoto(e, t, n = !1) {
		let r = this.goto;
		if (t >= r[0]) return -1;
		for (let i = r[t + 1];;) {
			let t = r[i++], a = t & 1, o = r[i++];
			if (a && n) return o;
			for (let n = i + (t >> 1); i < n; i++) if (r[i] == e) return o;
			if (a) return -1;
		}
	}
	hasAction(e, t) {
		let n = this.data;
		for (let r = 0; r < 2; r++) for (let i = this.stateSlot(e, r ? 2 : 1), a;; i += 3) {
			if ((a = n[i]) == 65535) {
				if (n[i + 1] == 1) a = n[i = et(n, i + 2)];
				else if (n[i + 1] == 2) return et(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return et(n, i + 1);
		}
		return 0;
	}
	stateSlot(e, t) {
		return this.states[e * 6 + t];
	}
	stateFlag(e, t) {
		return (this.stateSlot(e, 0) & t) > 0;
	}
	validAction(e, t) {
		return !!this.allActions(e, (e) => e == t || null);
	}
	allActions(e, t) {
		let n = this.stateSlot(e, 4), r = n ? t(n) : void 0;
		for (let n = this.stateSlot(e, 1); r == null; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = et(this.data, n + 2);
				else break;
			}
			r = t(et(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = et(this.data, n + 2);
				else break;
			}
			if (!(this.data[n + 2] & 1)) {
				let e = this.data[n + 1];
				t.some((t, n) => n & 1 && t == e) || t.push(this.data[n], e);
			}
		}
		return t;
	}
	configure(t) {
		let n = Object.assign(Object.create(e.prototype), this);
		if (t.props && (n.nodeSet = this.nodeSet.extend(...t.props)), t.top) {
			let e = this.topRules[t.top];
			if (!e) throw RangeError(`Invalid top rule name ${t.top}`);
			n.top = e;
		}
		return t.tokenizers && (n.tokenizers = this.tokenizers.map((e) => {
			let n = t.tokenizers.find((t) => t.from == e);
			return n ? n.to : e;
		})), t.specializers && (n.specializers = this.specializers.slice(), n.specializerSpecs = this.specializerSpecs.map((e, r) => {
			let i = t.specializers.find((t) => t.from == e.external);
			if (!i) return e;
			let a = Object.assign(Object.assign({}, e), { external: i.to });
			return n.specializers[r] = nt(a), a;
		})), t.contextTracker && (n.context = t.contextTracker), t.dialect && (n.dialect = this.parseDialect(t.dialect)), t.strict != null && (n.strict = t.strict), t.wrap && (n.wrappers = n.wrappers.concat(t.wrap)), t.bufferLength != null && (n.bufferLength = t.bufferLength), n;
	}
	hasWrappers() {
		return this.wrappers.length > 0;
	}
	getName(e) {
		return this.termNames ? this.termNames[e] : String(e <= this.maxNode && this.nodeSet.types[e].name || e);
	}
	get eofTerm() {
		return this.maxNode + 1;
	}
	get topNode() {
		return this.nodeSet.types[this.top[1]];
	}
	dynamicPrecedence(e) {
		let t = this.dynamicPrecedences;
		return t == null ? 0 : t[e] || 0;
	}
	parseDialect(e) {
		let t = Object.keys(this.dialects), n = t.map(() => !1);
		if (e) for (let r of e.split(" ")) {
			let e = t.indexOf(r);
			e >= 0 && (n[e] = !0);
		}
		let r = null;
		for (let e = 0; e < t.length; e++) if (!n[e]) for (let n = this.dialects[t[e]], i; (i = this.data[n++]) != 65535;) (r ||= new Uint8Array(this.maxTerm + 1))[i] = 1;
		return new Qe(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function et(e, t) {
	return e[t] | e[t + 1] << 16;
}
function tt(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function nt(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var rt = {
	__proto__: null,
	title: 10,
	group: 16,
	like: 21,
	desc: 34,
	true: 44,
	false: 46,
	node: 58,
	step: 62,
	focus: 70,
	state: 74,
	animate: 78,
	code: 89,
	static: 96
}, it = $e.deserialize({
	version: 14,
	states: ".pQYQPOOOOQO'#Dh'#DhOOQO'#D_'#D_QYQPOOOhQPO'#C_OmQPO'#CxOrQPO'#CcOwQPO'#CzOOQO-E7]-E7]OOQO,58y,58yO|QPO,59dO!hQPO,58}O!vQPO,59fOOQO'#Cg'#CgO!{QPO'#CjOOQO1G/O1G/OO#WQPO1G/OO#oQPO'#CwO#zQPO'#CeOOQO1G.i1G.iO!qQPO1G.iO!nQPO1G.iO$PQPO1G.iO$mQPO'#C|OOQO1G/Q1G/QOOQO'#Cl'#ClO$tQPO'#CkOOQO,59U,59UO$yQPO,59UOOQO7+$j7+$jOOQO'#Da'#DaO%RQPO,59cOOQO,59c,59cOOQO,59P,59POOQO7+$T7+$TO!qQPO7+$TO!nQPO7+$TOOQO'#Dj'#DjOOQO'#Db'#DbO%^QPO,59hOOQO,59h,59hO%eQPO'#C}O%jQPO'#DOO%oQPO'#DQO%tQPO'#DSO%yQPO'#D]O&OQPO,59VO&dQPO1G.pO&oQPO1G.pOOQO1G.p1G.pOOQO-E7_-E7_OOQO1G.}1G.}OOQO<<Go<<GoO!qQPO<<GoOOQO-E7`-E7`OOQO1G/S1G/SOOQO,59i,59iO&wQPO,59jO'`QPO,59lO'eQPO,59nO'jQPO,59wOOQO'#Di'#DiOOQO1G.q1G.qOOQO'#Cq'#CqOOQO,59z,59zOOQO7+$[7+$[O'oQPO7+$[OOQO-E7^-E7^OOQOAN=ZAN=ZO'zQPO'#DcO(PQPO1G/UOOQO1G/W1G/WO(hQPO1G/YO(mQPO1G/cOOQO<<Gv<<GvP(rQPO'#D`OOQO,59},59}OOQO-E7a-E7aO(zQPO7+$tO)iQPO7+$}O*TQPO'#DVO*YQPO'#DWOOQO<<H`<<H`O*eQPO<<H`O*|QPO<<H`OOQO<<Hi<<HiO+TQPO<<HiOOQO,59q,59qOOQO'#Dd'#DdO+lQPO,59rOOQO,59r,59rO+wQPO'#DXOOQOAN=zAN=zO,SQPOAN=zOOQOAN>TAN>TOOQO-E7b-E7bOOQO1G/^1G/^OOQO'#DZ'#DZO,kQPO,59sOOQO,59s,59sO,yQPO,59sOOQOG23fG23fOOQO1G/_1G/_O-RQPO1G/_OOQO7+$y7+$y",
	stateData: "-a~O!ZOSPOS~OTSOWUOmTOoVO~OUXO~OSYO~OSZO~OU[O~OU]O]^OTlaWlamlaola!Xlaila~OU]OYbO]^OjaO~OjgO~OSiO[kOaiO~O]^OTliWlimlioli!Xliili~OWUOipOmTO~OSqO~OU]O]^OjaO~OayOszOu{Ow|O!Q}O~OixO~P$[Ob!OO~O[!ROh!PO~OWUOi!TOmTO~Oi!XO~P$[OU!YO~OS!ZO~OS![O~OS!]O~OS!^O~OS!_OU!_Oc!_Od!_Of!aOg!aO~OSiO[!cOaiO~O[!cOh!dO~Oh!gOarairasraurawra!Qra~O]^O~Ox!jO~Ox!kO~OSiO[!lOaiO~OS!nO~Oh!gOariirisriuriwri!Qri~OS!pO~OS!qO~OSiOaiO~O]^Ob!rOj!sOavqivqsvquvqwvq!Qvq~O]^Ob!rOa!Pqi!Pqs!Pqu!Pqw!Pq!Q!Pq~OU!yO~OayOi!|O|!}O~Oj!sOavyivysvyuvywvy!Qvy~O]^O~P*eO]^Oa!Pyi!Pys!Pyu!Pyw!Py!Q!Py~OayOi#SO|!}O~OS#TOU#UO!O#VO~Oj!sOav!Riv!Rsv!Ruv!Rwv!R!Qv!R~O!O#YOa{ai{a|{a~OU#ZO!O#YO~O!O#[Oa{ii{i|{i~O",
	goto: "&O!_PPP!`PPP!dP!lP!oPP!x#i#qPPPP#wPPPPP#z!dP!`P$Z$^$fP$fP$fPP$j$p$bP$zP$fP$}%T%Z%a%g%mPPP%s%w%zTPORSPORTnaoRfZQ`YQeZRtfQ_YQdZQm`SsefQ!VtQ!i![Q!u!pQ!w!qQ#P!vR#Q!xQl^V!b!P!d!mXj^!P!d!mR!_!OQcZUrdefS!UstR!f!VRh[SugwT!z!s!{TugwQ!v!pR!x!qQ!t!pS#O!u!vR#X#PR#W!}QRORWRQ!QlR!e!QQoaR!SoQwgR!WwQ!h!ZR!o!hQ!{!sR#R!{TQORR!`!OTvgw",
	nodeNames: "⚠ LineComment Document Title Identifier title String Group group Like like Label ] [ Attributes Attribute AttrName desc : Number Color Boolean true false , } { GroupBody Node node Step step StepBody Desc Focus focus State state Animate animate Arrow EdgeLabel AnimateBody Code code CodeLang CodeFence Static static",
	maxTerm: 60,
	nodeProps: [[
		"openedBy",
		12,
		"[",
		25,
		"{"
	], [
		"closedBy",
		13,
		"]",
		26,
		"}"
	]],
	skippedNodes: [0, 1],
	repeatNodeCount: 6,
	tokenData: "*z~RkX^!vpq!vrs#kst%_|}%y}!O&O!O!P&}!P!Q'T!Q![&d![!]'r!^!_'w!c!}(d!}#O(u#P#Q(z#R#S(d#S#T)P#T#o(d#o#p*p#q#r*u#y#z!v$f$g!v#BY#BZ!v$IS$I_!v$I|$JO!v$JT$JU!v$KV$KW!v&FU&FV!v~!{Y!Z~X^!vpq!v#y#z!v$f$g!v#BY#BZ!v$IS$I_!v$I|$JO!v$JT$JU!v$KV$KW!v&FU&FV!v~#nWOY#kZr#krs$Ws#O#k#O#P$]#P;'S#k;'S;=`%X<%lO#k~$]OU~~$`RO;'S#k;'S;=`$i;=`O#k~$lXOY#kZr#krs$Ws#O#k#O#P$]#P;'S#k;'S;=`%X;=`<%l#k<%lO#k~%[P;=`<%l#k~%bR!Q![%k!c!}%k#T#o%k~%pRd~!Q![%k!c!}%k#T#o%k~&OOh~~&RQ}!O&X!Q![&d~&[P!`!a&_~&dOx~~&iQc~!O!P&o!Q![&d~&rP!Q![&u~&zPc~!Q![&u~'QP!O!P&X~'WP!P!Q'Z~'`SP~OY'ZZ;'S'Z;'S;=`'l<%lO'Z~'oP;=`<%l'Z~'wOb~~'zQ}!O(Q!O!P(Z~(TQ}!O&_!`!a&_~(^Q!O!P&_!`!a&_~(iSS~!Q![(d!c!}(d#R#S(d#T#o(d~(zO]~~)PO[~~)SP#S#T)V~)YP#S#T)]~)`TO#S)]#S#T)o#T;'S)];'S;=`*j<%lO)]~)rTO#S)]#S#T*R#T;'S)];'S;=`*j<%lO)]~*UTO#S)]#S#T*e#T;'S)];'S;=`*j<%lO)]~*jO!O~~*mP;=`<%l)]~*uOj~~*zOi~",
	tokenizers: [0],
	topRules: { Document: [0, 2] },
	specialized: [{
		term: 4,
		get: (e) => rt[e] || -1
	}],
	tokenPrec: 0
}), at = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function ot(e) {
	return it.parse(e);
}
function st(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function ct(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if (at.has(t.name)) return t;
	return null;
}
function Y(e, t) {
	return e.slice(t.from, t.to);
}
function lt(e) {
	let t = [], n = e.length >= 2 && e.endsWith("\""), r = e.slice(1, n ? -1 : void 0), i = "";
	for (let e = 0; e < r.length; e++) {
		let n = r[e];
		if (n !== "\\") {
			i += n;
			continue;
		}
		let a = r.codePointAt(e + 1), o = a === void 0 ? void 0 : String.fromCodePoint(a);
		switch (o) {
			case "\"":
				i += "\"";
				break;
			case "\\":
				i += "\\";
				break;
			case "n":
				i += "\n";
				break;
			case "t":
				i += "	";
				break;
			default: t.push({
				offset: e + 1,
				sequence: `\\${o ?? ""}`
			}), i += `\\${o ?? ""}`;
		}
		e += o?.length ?? 1;
	}
	return {
		value: i,
		invalid: t
	};
}
function ut(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return O(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var dt = {
	string: "\"...\"",
	bool: "true | false",
	color: M.join(" | "),
	stateColor: [...M, P].join(" | "),
	icon: A.join(" | "),
	border: I.join(" | "),
	mount: te.join(" | ")
};
function ft(e, t, n) {
	let { value: r, invalid: i } = lt(Y(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function pt(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = R[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = ct(s);
			if (!t || !c || t.from === t.to) continue;
			let l = Y(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = mt(e, l, u, c, r);
			d !== void 0 && i.set(l, {
				value: d,
				node: c
			});
		}
	}
	return {
		entries: i,
		get: (e) => i.get(e),
		value: (e) => i.get(e)?.value
	};
}
function mt(e, t, n, r, i) {
	let a = Y(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: dt[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? ft(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : ht(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? gt(a, r, i) : o();
		case "border": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return ee(e) ? e : o();
		}
		case "mount": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return ne(e) ? e : o();
		}
	}
}
function ht(e, t, n, r) {
	let i = e.toLowerCase();
	if (N(i)) return i;
	if (n && i === "none") return P;
	let a = n ? [...M, P] : M;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : oe(e, a)) ?? "",
		names: a.join(", ")
	});
}
function gt(e, t, n) {
	let r = e.toLowerCase();
	if (j(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: oe(e, A) ?? ""
	});
}
// src/dsl/likeRules.ts
function _t(e, t) {
	let n = (t, n) => {
		for (let r = e.get(n); r !== void 0; r = e.get(r)) if (r === t) return !0;
		return !1;
	}, r = (e) => e.id === e.target || n(e.id, e.target) || n(e.target, e.id), i = new Set(t.filter((e) => !r(e)).map((e) => e.id)), a = (t) => {
		for (let n = e.get(t); n !== void 0; n = e.get(n)) if (i.has(n)) return n;
	}, o = /* @__PURE__ */ new Map();
	for (let [t, n] of e) {
		if (n === void 0) continue;
		let e = o.get(n);
		e ? e.push(t) : o.set(n, [t]);
	}
	let s = /* @__PURE__ */ new Map(), c = (e, t) => {
		let r = /* @__PURE__ */ new Set(), i = [e];
		for (; i.length > 0;) {
			let e = i.pop();
			if (r.has(e)) continue;
			if (r.add(e), e === t || n(e, t)) return !0;
			let a = s.get(e);
			a !== void 0 && i.push(a);
			for (let t of o.get(e) ?? []) i.push(t);
		}
		return !1;
	}, l = /* @__PURE__ */ new Set(), u = () => (s.clear(), t.map((e, t) => {
		if (r(e)) return { reason: "relation" };
		let n = a(e.id);
		if (n !== void 0) return {
			reason: "inside-copy",
			copy: n
		};
		let i = a(e.target);
		if (i !== void 0) return {
			reason: "target-in-copy",
			copy: i
		};
		if (l.has(t) || c(e.target, e.id)) return { reason: "circle" };
		s.set(e.id, e.target);
	})), d = () => s.size === i.size && [...s.keys()].every((e) => i.has(e)), f = u();
	for (let e = 0; e < t.length; e++) {
		if (d()) return f;
		i = new Set(s.keys()), f = u();
	}
	if (d()) return f;
	let p = t.map((e) => t.flatMap((t, i) => !r(t) && t.id !== e.id && (n(t.id, e.id) || n(t.id, e.target)) ? [i] : []));
	for (;;) {
		let e = t.map((e, t) => r(e) || l.has(t) ? -1 : 0), n = () => {
			for (let t = !0; t;) t = !1, e.forEach((n, r) => {
				if (n !== 0) return;
				let i = p[r].map((t) => e[t]);
				if (i.includes(1)) e[r] = -1;
				else if (i.every((e) => e === -1)) e[r] = 1;
				else return;
				t = !0;
			});
		};
		n();
		for (let t = e.indexOf(0); t >= 0; t = e.indexOf(0)) {
			e[t] = 1;
			for (let n of p[t]) e[n] === 0 && (e[n] = -1);
			n();
		}
		if (i = new Set(t.filter((t, n) => e[n] === 1).map((e) => e.id)), f = u(), d()) return f;
		f.forEach((t, n) => {
			(t === void 0 ? e[n] !== 1 : t.reason === "circle") && l.add(n);
		});
	}
}
// src/dsl/sourceMap.ts
function vt(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var yt = {
	style: "solid",
	direction: "forward"
}, bt = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, xt = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function St(e, t) {
	let n = [], r = t.filter((e) => e.code === "syntax-error").map((e) => e.from).sort((e, t) => e - t), i = 0, a = 0, o = !1;
	for (let t of e.split("\n")) {
		let e = a + t.length, s = t.replace(/\r$/, ""), c = bt.test(s), l = c || o ? null : xt.exec(s), u = l && !ae.has(l[1] ?? "") ? l : null, d = s.replace(/\/\/.*$/, "").trim();
		for (d && (o = /(?:^|\s)(?:animate|static)$/.test(d)); i < r.length && r[i] < a;) i++;
		let f = i < r.length && r[i] <= e;
		if ((c || u) && f) {
			let t = /^\S+/.exec(s.trimStart())?.[0] ?? "", r = u?.[0]?.trim().replace(/\s+/g, " ") ?? "";
			n.push({
				start: a,
				end: e,
				error: {
					code: "syntax-error",
					severity: "error",
					from: a + (s.length - s.trimStart().length),
					to: a + s.trimEnd().length,
					args: c ? {
						token: t,
						hint: "v1-header"
					} : {
						token: t,
						hint: "v1-edge",
						title: r
					}
				}
			});
		}
		a = e + 1;
	}
	return n;
}
function Ct(e) {
	let t = new wt(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = St(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new wt(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var wt = class {
	text;
	diagnostics = [];
	elements = /* @__PURE__ */ new Map();
	stepRanges = [];
	references = [];
	stateChecks = [];
	likeChecks = [];
	doc = {
		title: "",
		groups: [],
		nodes: [],
		steps: []
	};
	titleSeen = !1;
	reportFn = (e, t, n, r = {}) => {
		this.report(e, t, n, r);
	};
	constructor(e) {
		this.text = e;
	}
	run() {
		let e = ot(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of st(e)) switch (t.name) {
			case "Title":
				this.readTitle(t);
				break;
			case "Group":
				this.readGroup(t, void 0);
				break;
			case "Node":
				this.readNode(t, void 0);
				break;
			case "Step": this.readStep(t);
		}
		return this.doc.steps.length === 0 && this.report("missing-step", "error", {
			from: 0,
			to: 0
		}), this.resolveReferences(), this.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to), {
			document: this.doc,
			diagnostics: this.diagnostics,
			sourceMap: {
				elements: this.elements,
				steps: this.stepRanges
			}
		};
	}
	collectSyntaxErrors(e) {
		let t = /* @__PURE__ */ new Set(), n = e.cursor(), r = E(this.text).length;
		do {
			if (!n.type.isError || t.has(n.from)) continue;
			if (t.add(n.from), n.from >= r) {
				if (t.size > 1) continue;
				let e = this.text.length;
				this.report("unexpected-eof", "error", {
					from: e,
					to: e
				});
				continue;
			}
			let e = n.to > n.from ? Y(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", i = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", a = n.node.prevSibling, o = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && a?.name === "String" && e.startsWith("\"") && !this.text.slice(a.to, n.from).includes("\n") ? Y(this.text, a) : void 0;
			this.report("syntax-error", "error", {
				from: n.from,
				to: Math.max(n.to, n.from + e.length)
			}, o === void 0 ? { token: i(e) } : {
				token: i(e),
				hint: "code-title",
				title: `"${i(o.slice(1, -1))}"`
			});
		} while (n.next());
	}
	readTitle(e) {
		let t = e.getChild("String");
		t && (this.titleSeen && this.report("duplicate-title", "warning", e), this.titleSeen = !0, this.doc.title = this.readString(t));
	}
	readGroup(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = Y(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "group"), a = {
			id: r,
			label: this.readChildString(e, "Label") ?? r
		};
		t && (a.parentId = t);
		let o = i.value("icon");
		o !== void 0 && (a.icon = o);
		let s = i.value("color");
		s !== void 0 && (a.color = s);
		let c = i.value("border");
		c !== void 0 && (a.border = c);
		let l = e.getChild("Like")?.getChild("Identifier") ?? void 0, u = l ? Y(this.text, l) : void 0;
		l && u !== void 0 && this.references.push({
			id: u,
			range: vt(l),
			allowed: ["group"]
		});
		let d = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: vt(n)
		});
		d && (this.doc.groups.push(a), l && u !== void 0 && this.likeChecks.push({
			group: a,
			target: u,
			range: vt(l)
		}));
		let f = e.getChild("GroupBody");
		if (!f) return;
		let p = d ? r : t;
		for (let e of st(f)) e.name === "Group" ? this.readGroup(e, p) : e.name === "Node" && this.readNode(e, p);
	}
	readNode(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = Y(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "node"), a = {
			id: r,
			label: this.readChildString(e, "Label") ?? r,
			icon: i.value("icon") ?? "server",
			visible: i.value("visible") ?? !0
		};
		t && (a.parentId = t);
		let o = i.value("sub");
		o !== void 0 && (a.sub = o);
		let s = i.value("badge");
		s !== void 0 && (a.badge = s);
		let c = i.value("color");
		c !== void 0 && (a.color = c);
		let l = i.get("mount");
		l !== void 0 && (t ? a.mount = l.value : this.report("attribute-not-applicable", "warning", l.node, {
			name: "mount",
			kind: "node"
		})), this.declare({
			kind: "node",
			id: r,
			from: e.from,
			to: e.to,
			idRange: vt(n)
		}) && this.doc.nodes.push(a);
	}
	readStep(e) {
		let t = {
			index: this.doc.steps.length,
			title: this.readChildString(e) ?? "",
			description: "",
			focus: [],
			states: [],
			animations: [],
			statics: []
		}, n = e.getChild("StepBody");
		for (let e of n ? st(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = Y(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: vt(n),
						allowed: ["node", "group"]
					});
				}
				break;
			case "State":
				this.readState(e, t);
				break;
			case "Animate":
				this.readAnimate(e, t);
				break;
			case "Static": this.readStatic(e, t);
		}
		t.description = this.readDescList(n).join("\n"), this.stepRanges.push({
			from: e.from,
			to: e.to
		}), this.doc.steps.push(t);
	}
	readState(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = Y(this.text, n), i = e.getChild("Attributes"), a = this.readAttributes(i, "state");
		i && i.getChildren("Attribute").length === 0 && this.report("empty-state", "warning", e);
		let o = { target: r }, s = a.value("visible");
		s !== void 0 && (o.visible = s);
		let c = a.value("badge");
		c !== void 0 && (o.badge = c);
		let l = a.value("color");
		l !== void 0 && (o.color = l), t.states.push(o), this.references.push({
			id: r,
			range: vt(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = Y(this.text, i), o = ie[a] ?? yt, [s, c] = "response" in o ? [r, n] : [n, r], l = Y(this.text, s), u = Y(this.text, c);
		l === u && (o.direction === "bidirectional" || "response" in o) && this.report("invalid-self-arrow", "error", i, {
			arrow: a,
			suggestion: o.style === "dashed" ? "..>" : "-->"
		});
		let d = this.readAttributes(e.getChild("Attributes"), t), f = this.readChildString(e, "EdgeLabel"), p = {
			from: l,
			to: u,
			ends: [vt(s), vt(c)],
			style: o.style,
			direction: o.direction,
			attrs: d
		};
		return "response" in o && (p.response = !0), f !== void 0 && !T(f) && (p.label = f), p;
	}
	readStatic(e, t) {
		let n = this.readConnection(e, "static");
		if (!n) return;
		let r = {
			from: n.from,
			to: n.to,
			style: n.style,
			direction: n.direction
		};
		n.response && (r.response = !0), n.label !== void 0 && (r.label = n.label);
		let i = n.attrs.value("color");
		i !== void 0 && (r.color = i), t.statics.push(r), this.referToEnds(n, r);
	}
	referToEnds(e, t) {
		let n = ["node", "group"];
		this.references.push({
			id: e.from,
			range: e.ends[0],
			allowed: n,
			line: t
		}, {
			id: e.to,
			range: e.ends[1],
			allowed: n,
			line: t
		});
	}
	readAnimate(e, t) {
		let n = this.readConnection(e, "animate");
		if (!n) return;
		let { attrs: r } = n, i = {
			from: n.from,
			to: n.to,
			style: n.style,
			direction: n.direction,
			parallel: r.value("parallel") ?? !1
		};
		n.response && (i.response = !0), n.label !== void 0 && (i.label = n.label);
		let a = r.value("color");
		a !== void 0 && (i.color = a);
		let o = r.value("icon");
		o !== void 0 && (i.icon = o);
		let s = [], c = r.value("desc");
		c !== void 0 && c.length > 0 && s.push(c);
		let l = e.getChild("AnimateBody");
		s.push(...this.readDescList(l)), s.length > 0 && (i.description = s.join("\n"));
		let u = !1, d, f = r.get("code");
		if (f !== void 0 && (u = !0, T(f.value) || (d = { body: f.value })), l) for (let e of st(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i), this.referToEnds(n, i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = ut(Y(this.text, r))) : n && (a = this.readString(n)), a === void 0 || T(a)) return;
		let o = { body: a };
		return t && (o.lang = Y(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return ft(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of st(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return pt(this.text, e, t, this.reportFn);
	}
	declare(e) {
		return this.elements.has(e.id) ? (this.report("duplicate-id", "error", e.idRange ?? e, { id: e.id }), !1) : (this.elements.set(e.id, e), !0);
	}
	resolveReferences() {
		let e = /* @__PURE__ */ new Set();
		for (let t of this.references) {
			let n = this.elements.get(t.id);
			if (!n) this.report("undefined-reference", "error", t.range, { id: t.id });
			else if (!t.allowed.includes(n.kind)) this.report("reference-kind-mismatch", "error", t.range, {
				id: t.id,
				actual: n.kind,
				expected: t.allowed.join("|")
			});
			else continue;
			t.line && e.add(t.line);
		}
		if (e.size > 0) for (let t of this.doc.steps) t.animations = t.animations.filter((t) => !e.has(t)), t.statics = t.statics.filter((t) => !e.has(t));
		for (let e of this.stateChecks) {
			let t = this.elements.get(e.target);
			if (!t) continue;
			let n = z[t.kind];
			for (let [r, i] of e.attrs) n.has(r) || this.report("attribute-not-applicable", "warning", i.node, {
				name: r,
				kind: t.kind
			});
		}
		if (this.likeChecks.length > 0) {
			let e = this.likeChecks.filter((e) => this.elements.get(e.target)?.kind === "group"), t = _t(new Map(this.doc.groups.map((e) => [e.id, e.parentId])), e.map((e) => ({
				id: e.group.id,
				target: e.target
			}))), n = (e, t) => {
				this.report("invalid-like", "warning", e.range, {
					id: e.group.id,
					target: e.target,
					reason: t.reason,
					...t.copy === void 0 ? {} : { copy: t.copy }
				});
			};
			e.forEach((e, r) => {
				let i = t[r];
				i?.reason === "relation" && n(e, i);
			}), e.forEach((e, r) => {
				let i = t[r];
				i === void 0 ? e.group.like = e.target : i.reason !== "relation" && n(e, i);
			});
		}
	}
	report(e, t, n, r = {}) {
		this.diagnostics.push({
			code: e,
			severity: t,
			from: n.from,
			to: n.to,
			args: r
		});
	}
}, Tt = {
	ja: {
		"syntax-error": "構文エラー: \"{token}\" は解釈できません{hint}",
		"unexpected-eof": "入力が途中で終わっています（\"}\" や \"]\" の閉じ忘れの可能性があります）",
		"missing-step": "step が1つも定義されていません（少なくとも1つの step が必要です）",
		"duplicate-title": "title は1回だけ指定できます",
		"duplicate-id": "ID \"{id}\" は既に使われています",
		"undefined-reference": "\"{id}\" は定義されていません",
		"reference-kind-mismatch": "\"{id}\" は{actual}です（{expected}を指定してください）",
		"unknown-attribute": "属性 \"{name}\" は{owner}では使えません",
		"duplicate-attribute": "属性 \"{name}\" が重複しています（無視されなかった最後の値が使われます）",
		"invalid-attribute-value": "属性 \"{name}\" の値が不正です（期待: {expected}）",
		"unknown-icon": "アイコン \"{icon}\" は存在しません{suggestion}",
		"invalid-color": "色 \"{value}\" は不正です{suggestion}（使用可: {names}）",
		"invalid-self-arrow": "自己ループに矢印 \"{arrow}\" は使えません{suggestion}",
		"invalid-escape": "エスケープシーケンス \"{sequence}\" は使えません（使用可: \\\" \\\\ \\n \\t）",
		"attribute-not-applicable": "属性 \"{name}\" は{kind}には適用されません",
		"empty-state": "state に属性が指定されていません",
		"duplicate-code": "code は1つの animate に1つだけ指定できます（空でない最後のものが使われます）",
		"invalid-like": "グループ \"{id}\" の like に \"{target}\" は指定できません（{reason}）"
	},
	en: {
		"syntax-error": "Syntax error: unexpected \"{token}\"{hint}",
		"unexpected-eof": "Unexpected end of input (a closing \"}\" or \"]\" may be missing)",
		"missing-step": "At least one step is required",
		"duplicate-title": "title can only be specified once",
		"duplicate-id": "ID \"{id}\" is already in use",
		"undefined-reference": "\"{id}\" is not defined",
		"reference-kind-mismatch": "\"{id}\" is {actual} (expected {expected})",
		"unknown-attribute": "Attribute \"{name}\" is not allowed on {owner}",
		"duplicate-attribute": "Duplicate attribute \"{name}\" (the last value that is not ignored is used)",
		"invalid-attribute-value": "Invalid value for attribute \"{name}\" (expected {expected})",
		"unknown-icon": "Unknown icon \"{icon}\"{suggestion}",
		"invalid-color": "Invalid color \"{value}\"{suggestion}. Use one of: {names}",
		"invalid-self-arrow": "Arrow \"{arrow}\" cannot form a self-loop{suggestion}",
		"invalid-escape": "Invalid escape sequence \"{sequence}\" (allowed: \\\" \\\\ \\n \\t)",
		"attribute-not-applicable": "Attribute \"{name}\" does not apply to {kind}",
		"empty-state": "state has no attributes",
		"duplicate-code": "Only one code block is allowed per animate (the last one that is not empty is used)",
		"invalid-like": "Group \"{id}\" cannot use like \"{target}\" ({reason})"
	}
}, Et = {
	ja: {
		relation: "自分自身・親・子孫は指定不可",
		"inside-copy": "like が効いている \"{copy}\" の中には書けません。\"{copy}\" の中は、like 先の中に書かれた like も含めて、like 先と同じ並びになります",
		"target-in-copy": "\"{target}\" は like が効いている \"{copy}\" の中にあります。\"{copy}\" の like 先の中の、対応するグループを指定してください",
		circle: "like をたどると元のグループに戻ってしまいます"
	},
	en: {
		relation: "cannot reference itself, an ancestor, or a descendant",
		"inside-copy": "it is inside \"{copy}\", which is drawn like another group and takes the whole inside of that group, its likes included",
		"target-in-copy": "\"{target}\" is inside \"{copy}\", which is drawn like another group: name the matching group of the original instead",
		circle: "the likes would turn in a circle"
	}
}, Dt = {
	ja: {
		node: "ノード",
		group: "グループ",
		state: "state",
		animate: "animate",
		static: "static",
		"group id": "グループID"
	},
	en: {
		node: "a node",
		group: "a group",
		state: "a state",
		animate: "an animate",
		static: "a static",
		"group id": "group id"
	}
}, Ot = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(Tt.en);
var kt = {
	ja: {
		"code-title": "。1行形式の code にはタイトルを付けられません。{title} がタイトルなら消すか、タイトルを残すならコードを ``` の行で囲んでください",
		"v1-header": "。.dav v2 にヘッダはありません。この行を消してください",
		"v1-edge": "。v2 では接続を step の中に書きます。パケットが通るなら animate {title}、通らないなら static {title}"
	},
	en: {
		"code-title": ". A one-line code takes no title: if {title} is one, remove it, or put the code between lines of ``` to keep it",
		"v1-header": ". A .dav v2 file has no header: remove this line",
		"v1-edge": ". In v2 a connection is written inside a step: animate {title} when a packet travels it, static {title} when none does"
	}
}, At = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function jt(e, t = "en") {
	return Tt[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		if (r === "suggestion") return i ? Ot[t].replace("{value}", i) : "";
		if (r === "hint") return (kt[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "");
		if (r === "reason") {
			let n = Et[t];
			return (n[i] ?? n.relation).replaceAll("{copy}", () => e.args.copy ?? "").replaceAll("{target}", () => e.args.target ?? "");
		}
		return At.has(r) ? i.split(/\s*\|\s*/).map((e) => Dt[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var Mt = "  ", Nt = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), Pt = {
	Group: {
		body: "GroupBody",
		emptySuffix: " {}"
	},
	Step: {
		body: "StepBody",
		emptySuffix: " {}"
	},
	Animate: {
		body: "AnimateBody",
		emptySuffix: ""
	}
}, Ft = /* @__PURE__ */ new Set([
	"Title",
	"Group",
	"Node",
	"Step",
	"Desc",
	"Focus",
	"State",
	"Animate",
	"Static",
	"Code"
]);
function It(e, t) {
	let n = !1;
	return t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n;
}
function Lt(e) {
	let t = ot(e);
	if (It(e, t)) return e;
	let n = [];
	new Rt(e, n).block(t.topNode, 0);
	let r = e.includes("\r\n") ? "\r\n" : "\n";
	return n.length > 0 ? `${n.join(r)}${r}` : "";
}
var Rt = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = Mt.repeat(t), r = -1, i = !0;
		for (let a of st(e)) {
			let e = a.name === "LineComment";
			if (!e && !Ft.has(a.name)) continue;
			let o = Bt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${Y(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + Y(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = Mt.repeat(t);
		if (zt(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(Pt, e.name) ? Pt[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !Nt.has(e.name)), o = i !== null && st(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of st(e)) if (t(r)) switch (r.name) {
			case "Attributes":
				n.push(this.attributes(r));
				break;
			case "EdgeLabel": {
				let e = r.getChild("String");
				n.push(`: ${e ? Y(this.text, e) : "\"\""}`);
				break;
			}
			case "Label":
				n.push(Y(this.text, r));
				break;
			case "Like": {
				let e = r.getChild("Identifier");
				n.push(e ? `like ${Y(this.text, e)}` : Y(this.text, r));
				break;
			}
			case ",": {
				let e = n[n.length - 1];
				e !== void 0 && (n[n.length - 1] = `${e},`);
				break;
			}
			default: n.push(Y(this.text, r));
		}
		return n.join(" ");
	}
	attributes(e) {
		return `[${e.getChildren("Attribute").map((e) => {
			let t = e.getChild("AttrName"), n = ct(e);
			return `${t ? Y(this.text, t) : ""}: ${n ? Y(this.text, n) : ""}`;
		}).join(", ")}]`;
	}
	code(e, t) {
		let n = e.getChild("CodeLang"), r = e.getChild("String"), i = e.getChild("CodeFence"), a = ["code"];
		n && a.push(Y(this.text, n)), r && a.push(Y(this.text, r)), i ? (a.push("```"), this.lines.push(`${t}${a.join(" ")}`), this.fenceBody(i, t)) : this.lines.push(`${t}${a.join(" ")}`);
	}
	verbatimCode(e, t) {
		let n = e.getChild("CodeFence");
		if (!n) {
			this.verbatim(e, t);
			return;
		}
		let r = D(Y(this.text, {
			from: e.from,
			to: n.from
		})), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = ut(Y(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(Y(this.text, e), e.from, t, Vt(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = Ht(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
		for (let r of e.matchAll(/([^\n]*?)(\r?\n|$)/g)) {
			let e = r[1] ?? "", s = t + (r.index ?? 0), c = [], l = 0;
			for (let t = e.indexOf("\r"); t >= 0; t = e.indexOf("\r", t + 1)) a(s + t) && (c.push(e.slice(l, t)), l = t + 1);
			let [u = "", ...d] = [...c, e.slice(l)];
			if (o) this.lines.push(n + E(u)), o = !1;
			else if (a(s)) this.lines.push(E(u));
			else {
				let e = E(u.startsWith(i) ? u.slice(i.length) : u.trimStart());
				this.lines.push(e ? n + e : "");
			}
			for (let e of d) this.lines.push(E(e));
			if (!r[2]) break;
		}
	}
	lineAt(e) {
		let t = this.text.lastIndexOf("\n", e - 1) + 1, n = this.text.indexOf("\n", e);
		return this.text.slice(t, n < 0 ? void 0 : n);
	}
	appendToLastLine(e) {
		let t = this.lines.length - 1, n = this.lines[t];
		n === void 0 ? this.lines.push(e.trimStart()) : this.lines[t] = n + e;
	}
};
function zt(e) {
	for (let t of st(e)) if (t.name === "LineComment" || !Nt.has(t.name) && zt(t)) return !0;
	return !1;
}
function Bt(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function Vt(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...Vt(n));
	return t;
}
function Ht(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function Ut(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function Wt(e) {
	return e.filter((e) => e.parentId === void 0);
}
function Gt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function Kt(e) {
	let t = Gt(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function qt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Jt = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function Yt(e, t) {
	return e <= t ? Jt(e, t) : Jt(t, e);
}
function Xt(e, t, n, r, i, a, o, s) {
	let c = Yt(t, n), l = e.get(c);
	l || (l = {
		key: c,
		from: t,
		to: n,
		seenForward: !1,
		seenBackward: !1,
		seenSolid: !1,
		animated: !1
	}, e.set(c, l)), t === n ? l.seenForward = !0 : i === "bidirectional" ? (l.seenForward = !0, l.seenBackward = !0) : l.from === t && l.to === n ? l.seenForward = !0 : l.seenBackward = !0, r === "solid" && (l.seenSolid = !0), a === "animate" ? (l.animated = !0, o !== void 0 && o.trim().length > 0 && l.animateLabel === void 0 && (l.animateLabel = o)) : (s !== void 0 && (l.staticColor = s), o !== void 0 && (l.staticLabel = o));
}
function Zt(e, t = re(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function Qt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) Xt(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) Xt(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Zt(e));
}
function $t(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e.animations) Xt(n, t.from, t.to, t.style, t.direction, "animate", t.label);
	for (let t of e.statics) Xt(n, t.from, t.to, t.style, t.direction, "static", t.label, t.color);
	return [...n.values()].map((e) => {
		let n = { ...Zt(e, t.get(e.key) ?? re(e.from, e.to)) };
		return e.staticColor !== void 0 && (n.staticColor = e.staticColor), e.staticLabel !== void 0 && (n.staticLabel = e.staticLabel), e.animateLabel !== void 0 && (n.animateLabel = e.animateLabel), n;
	});
}
function en(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/routerHook.ts
var tn;
function nn(e) {
	tn = e;
}
function rn() {
	return tn;
}
function an(e, t, n) {
	return t.length, {
		take: (r) => tn?.(e, t[r], n),
		done: () => void 0
	};
}
// src/scene/crossings.ts
var on = 212;
function sn(e, t, n) {
	return (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x);
}
function cn(e, t, n, r) {
	return sn(e, t, n) * sn(e, t, r) < 0 && sn(n, r, e) * sn(n, r, t) < 0;
}
function ln(e) {
	let t = [], n = 0, r = 0, i = 0, a = 0;
	for (let o of e) {
		if (!("points" in o.path)) continue;
		let e = o.path.points;
		if (e.length === 0) continue;
		let s = e[0], c = s.x, l = s.x, u = s.y, d = s.y;
		n += Math.max(0, e.length - 2), r += Math.max(0, e.length - 4);
		for (let t = 1; t < e.length; t++) {
			let n = e[t - 1], r = e[t];
			r.x < c && (c = r.x), r.x > l && (l = r.x), r.y < u && (u = r.y), r.y > d && (d = r.y), i += Math.hypot(r.x - n.x, r.y - n.y) / on, r.x < n.x && (a += (n.x - r.x) / on);
		}
		t.push({
			from: o.from,
			to: o.to,
			pts: e,
			x0: c,
			x1: l,
			y0: u,
			y1: d
		});
	}
	let o = 0, s = 0;
	for (let e = 0; e < t.length; e++) {
		let n = t[e], r = n.pts;
		for (let i = e + 1; i < t.length; i++) {
			let e = t[i];
			if (n.x1 < e.x0 || e.x1 < n.x0 || n.y1 < e.y0 || e.y1 < n.y0) continue;
			let a = 0;
			if ((e.from === n.from || e.from === n.to) && a++, (e.to === n.from || e.to === n.to) && a++, a === 2) continue;
			let c = 0, l = e.pts;
			for (let t = 1; t < r.length; t++) {
				let n = r[t - 1], i = r[t], a = n.y === i.y, o = n.x === i.x, s = Math.min(n.x, i.x), u = Math.max(n.x, i.x), d = Math.min(n.y, i.y), f = Math.max(n.y, i.y);
				if (!(u < e.x0 || s > e.x1 || f < e.y0 || d > e.y1)) for (let e = 1; e < l.length; e++) {
					let t = l[e - 1], r = l[e];
					if (a) {
						if (t.y === r.y) continue;
						if (t.x === r.x) {
							t.x > s && t.x < u && n.y > Math.min(t.y, r.y) && n.y < Math.max(t.y, r.y) && c++;
							continue;
						}
					} else if (o) {
						if (t.x === r.x) continue;
						if (t.y === r.y) {
							n.x > Math.min(t.x, r.x) && n.x < Math.max(t.x, r.x) && t.y > d && t.y < f && c++;
							continue;
						}
					}
					cn(n, i, t, r) && c++;
				}
			}
			a === 0 ? o += c : s += c;
		}
	}
	return {
		crossings: o,
		sharedCrossings: s,
		railBends: n,
		railWinds: r,
		railLen: Math.round(i * 1e3) / 1e3,
		railLeft: Math.round(a * 1e3) / 1e3,
		y1: Math.log(o + 1) + Math.log(n + 1)
	};
}
// src/layout/metrics.ts
var un = {
	width: 112,
	height: 118
}, dn = {
	width: 54,
	height: 44
}, fn = {
	x: 40,
	y: 40
}, pn = {
	width: 160,
	height: 40
}, mn = 16;
function hn(e, t) {
	let n = Math.max(b(e, 14, "bold"), t ? b(t, i) : 0), r = Math.ceil((n - un.width) / mn);
	return Math.min(176, un.width + mn * Math.max(0, r));
}
function gn(e) {
	if (!e) return 0;
	let t = Math.min(188, b(e, r)) + vn - (un.width - 44);
	return Math.max(0, Math.ceil(t / mn)) * mn;
}
var _n = (e) => e > 1 ? 24 * e + 8 : 0, vn = 28;
function yn(e, t = !1) {
	return Math.ceil(b(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function bn(e, t = !1) {
	let n = Math.min(350, yn(e, t));
	return Math.ceil(n / 2) * 2;
}
function xn(e, t, n = !1) {
	let r = Math.max(40, t - 14 - (n ? 22 : 0) - 4);
	return b(e, 16) > r ? 38 : 18;
}
function X(e, t) {
	let n = t === "screen" || t === "modal" ? dn : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function Sn() {
	return Object.create(null);
}
function Cn(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function wn(e) {
	let t = e[0];
	if (!t) return {
		...fn,
		width: 0,
		height: 0
	};
	let n = t.x, r = t.y, i = t.x + t.width, a = t.y + t.height;
	for (let t = 1; t < e.length; t++) {
		let o = e[t];
		o && (n = Math.min(n, o.x), r = Math.min(r, o.y), i = Math.max(i, o.x + o.width), a = Math.max(a, o.y + o.height));
	}
	return {
		x: n,
		y: r,
		width: i - n,
		height: a - r
	};
}
// src/layout/flow/networkSimplex.ts
function Tn(e, t, n, r, i, a, o = !1) {
	let s = En(e, t, n, r, i), c = Dn(s, o);
	if (!c || e <= 1 || s.m === 0) return c;
	let l = On(s, c);
	if (!l) return c;
	new kn(s, c, l).improve(a);
	let u = 1e400;
	for (let t = 0; t < e; t++) c[t] < u && (u = c[t]);
	for (let t = 0; t < e; t++) c[t] = c[t] - u;
	return c;
}
function En(e, t, n, r, i) {
	let a = t.length, o = Int32Array.from(t), s = Int32Array.from(n), c = new Int32Array(e + 1);
	for (let e = 0; e < a; e++) c[o[e] + 1] = c[o[e] + 1] + 1, c[s[e] + 1] = c[s[e] + 1] + 1;
	for (let t = 0; t < e; t++) c[t + 1] = c[t + 1] + c[t];
	let l = new Int32Array(2 * a), u = c.slice(0, e);
	for (let e = 0; e < a; e++) {
		let t = o[e], n = s[e];
		l[u[t]] = e, u[t] = u[t] + 1, l[u[n]] = e, u[n] = u[n] + 1;
	}
	return {
		nv: e,
		m: a,
		tail: o,
		head: s,
		len: Float64Array.from(r),
		weight: Float64Array.from(i),
		start: c,
		inc: l
	};
}
function Dn(e, t) {
	let { nv: n, m: r, tail: i, head: a, len: o, start: s, inc: c } = e, l = new Float64Array(n), u = new Int32Array(n);
	for (let e = 0; e < r; e++) u[a[e]] = u[a[e]] + 1;
	let d = new Int32Array(n), f = 0;
	for (let e = 0; e < n; e++) u[e] === 0 && (d[f++] = e);
	let p = f;
	for (let e = 0; e < f; e++) {
		let t = d[e];
		for (let e = s[t]; e < s[t + 1]; e++) {
			let n = c[e];
			if (i[n] !== t) continue;
			let r = a[n], s = l[t] + o[n];
			s > l[r] && (l[r] = s), u[r] = u[r] - 1, u[r] === 0 && (d[f++] = r);
		}
	}
	if (f < n) {
		if (t) return null;
		l.fill(0);
		for (let e = 0;; e++) {
			let t = !1;
			for (let e = 0; e < r; e++) {
				let n = l[i[e]] + o[e];
				n > l[a[e]] + 1e-6 && (l[a[e]] = n, t = !0);
			}
			if (!t) break;
			if (e >= n) return null;
		}
	}
	for (let e = 0; e < p; e++) {
		let t = d[e];
		if (t === 0 || s[t] === s[t + 1]) continue;
		let n = 1e400;
		for (let e = s[t]; e < s[t + 1]; e++) {
			let t = c[e];
			n = Math.min(n, l[a[t]] - o[t]);
		}
		l[t] = n;
	}
	return l;
}
function On(e, t) {
	let { nv: n, m: r, tail: i, head: a, len: o, start: s, inc: c } = e, l = (e) => t[a[e]] - t[i[e]] - o[e], u = new Uint8Array(n), d = new Uint8Array(r), f = new Int32Array(n), p = new Int32Array(r), m = new Int32Array(n), h = 0, g = 1;
	u[0] = 1;
	let _ = [0], v = new Uint8Array(n);
	for (let e = 1;; e++) {
		for (; _.length > 0;) {
			let e = _.pop(), t = !v[e];
			v[e] = 1;
			for (let n = s[e]; n < s[e + 1]; n++) {
				let r = c[n], o = i[r] === e ? a[r] : i[r];
				u[o] || (l(r) === 0 ? (u[o] = 1, d[r] = 1, f[g++] = o, _.push(o)) : t && (p[h++] = r));
			}
		}
		if (g >= n) return d;
		let r = -1, o = 1e400, y = 0;
		for (let e = 0; e < h; e++) {
			let t = p[e];
			if (u[i[t]] === u[a[t]]) continue;
			p[y++] = t;
			let n = l(t);
			(n < o || n === o && t < r) && (o = n, r = t);
		}
		if (h = y, r < 0) return;
		let b = u[i[r]] ? o : -o;
		for (let e = 0; e < g; e++) {
			let n = f[e];
			t[n] = t[n] + b;
		}
		let x = [];
		for (let t = 0; t < h; t++) {
			let n = p[t];
			if (l(n) !== 0) continue;
			let r = u[i[n]] ? i[n] : a[n];
			m[r] !== e && (m[r] = e, x.push(r));
		}
		x.sort((e, t) => e - t);
		for (let e of x) _.push(e);
	}
}
var kn = class {
	net;
	x;
	par;
	parEdge;
	depth;
	child;
	next;
	prev;
	cut;
	list;
	constructor(e, t, n) {
		this.net = e, this.x = t;
		let { nv: r, m: i } = e;
		this.par = new Int32Array(r).fill(-1), this.parEdge = new Int32Array(r).fill(-1), this.depth = new Int32Array(r), this.child = new Int32Array(r).fill(-1), this.next = new Int32Array(r).fill(-1), this.prev = new Int32Array(r).fill(-1), this.cut = new Float64Array(i), this.list = new Int32Array(r), this.hang(n);
	}
	hang(e) {
		let { tail: t, head: n, weight: r, start: i, inc: a, nv: o } = this.net, { par: s, parEdge: c, cut: l, list: u } = this, d = 1;
		for (let r = 0; r < d; r++) {
			let o = u[r];
			for (let r = i[o]; r < i[o + 1]; r++) {
				let i = a[r];
				if (!e[i] || i === c[o]) continue;
				let s = t[i] === o ? n[i] : t[i];
				this.attach(s, o, i), this.place(s), u[d++] = s;
			}
		}
		for (let e = o - 1; e > 0; e--) {
			let o = u[e], d = c[o], f = t[d] === o, p = r[d];
			for (let e = i[o]; e < i[o + 1]; e++) {
				let i = a[e];
				if (i === d) continue;
				let u = t[i] === o, m = u === f;
				p += m ? r[i] : -r[i];
				let h = u ? n[i] : t[i];
				if (s[h] === o && c[h] === i) {
					let e = l[i];
					p += m ? -e : e;
				}
			}
			l[d] = p;
		}
	}
	attach(e, t, n) {
		let { child: r, next: i, prev: a } = this, o = r[t];
		this.par[e] = t, this.parEdge[e] = n, a[e] = -1, i[e] = o, o >= 0 && (a[o] = e), r[t] = e;
	}
	detach(e) {
		let { child: t, next: n, prev: r } = this, i = r[e], a = n[e];
		i >= 0 ? n[i] = a : t[this.par[e]] = a, a >= 0 && (r[a] = i);
	}
	place(e) {
		let { tail: t, len: n } = this.net, r = this.par[e], i = this.parEdge[e], a = n[i];
		this.x[e] = this.x[r] + (t[i] === r ? a : -a), this.depth[e] = this.depth[r] + 1;
	}
	below(e) {
		let { list: t, child: n, next: r } = this;
		t[0] = e;
		let i = 1;
		for (let e = 0; e < i; e++) for (let a = n[t[e]]; a >= 0; a = r[a]) t[i++] = a;
		return i;
	}
	improve(e) {
		let { nv: t, tail: n, head: r, len: i, start: a, inc: o } = this.net, { x: s, par: c, parEdge: l, depth: u, cut: d, list: f } = this, p = new Int32Array(t), m = 1;
		for (let h = 1; h <= e; h++) {
			let e = m;
			for (; e < t && d[l[e]] >= -1e-9;) e++;
			if (e >= t) return;
			m = e;
			let g = l[e], _ = this.below(e);
			for (let e = 0; e < _; e++) p[f[e]] = h;
			let v = r[g] === e, y = 2 * _ <= t, b = -1, x = 1e400;
			for (let e = 0; e < (y ? _ : t); e++) {
				let t = y ? f[e] : e;
				if (y || p[t] !== h) for (let e = a[t]; e < a[t + 1]; e++) {
					let t = o[e], a = n[t], c = r[t], l = p[a] === h;
					if (l !== v || l === (p[c] === h)) continue;
					let u = s[c] - s[a] - i[t];
					(u < x || u === x && t < b) && (x = u, b = t);
				}
			}
			if (b < 0) return;
			let S = d[g], C = n[b], w = r[b], T = p[C] === h ? C : w, E = T === C ? w : C;
			for (; C !== w;) {
				let e = u[C] >= u[w], t = e ? C : w, r = l[t];
				d[r] = d[r] + (n[r] === t === e ? S : -S), m = Math.min(m, t), e ? C = c[t] : w = c[t];
			}
			d[b] = -S, d[g] = 0, this.rehang(T, E, b, e);
		}
	}
	rehang(e, t, n, r) {
		let i = e, a = t, o = n;
		for (;;) {
			let e = this.par[i], t = this.parEdge[i];
			if (this.detach(i), this.attach(i, a, o), i === r) break;
			a = i, o = t, i = e;
		}
		let s = this.below(e);
		for (let e = 0; e < s; e++) this.place(this.list[e]);
	}
}, An = un.width, jn = un.height, Mn = 16, Nn = 16 + un.width / 2, Pn = {
	gapFlowX: 36,
	gapPeerY: 14,
	gapFlowY: 44,
	gapPeerX: 36,
	gapBox: 32,
	gapLinked: 64,
	mainAlign: 600,
	staticDir: .5,
	mu: 1.8,
	leftFix: 8,
	leftPer: 3,
	upFix: 3,
	upPer: 1,
	ahead: 1,
	aheadFix: 200,
	aheadPer: 5,
	aheadStatic: .2,
	starts: [
		{
			ahead: 0,
			upFix: .5,
			upPer: .5
		},
		{
			ahead: 0,
			mu: 1.5,
			cross: .5,
			block: 1
		},
		{
			cross: 6,
			block: 10,
			flowTurn: 4
		},
		{
			aheadFix: 1.5,
			block: 1
		}
	],
	strict: [{
		aheadFix: 1e3,
		mu: 1
	}, {
		aheadFix: 1e3,
		cross: 1
	}],
	estimate: {
		length: .11,
		turn: .3,
		met: .5,
		crossed: .7,
		beside: .4,
		flowTurn: .2
	},
	drawMost: 4,
	area: .02,
	flowTurn: 1,
	block: 4,
	dead: .12,
	cross: 3,
	strip: 4,
	wide: 8,
	tall: 1.15,
	fitW: 2200,
	fitH: 1375,
	fold: 1,
	fit: 80,
	likeStack: 1e6,
	round: 1,
	settle: 12,
	settleTries: 48,
	settlePlaces: 3,
	settleGain: .05,
	settleDraw: 6,
	drawnOn: 2,
	effort: 1e6,
	shake: 3e6,
	wFlow: 1,
	wBack: 1,
	wStatic: .7,
	rounds: 2,
	fullSearchKids: 4
};
// src/layout/flow/piles.ts
function Fn(e, t, n) {
	let r = [n];
	for (let e = t[n]; e >= 0; e = t[e]) r.push(e);
	let i = r[r.length - 1], a = /* @__PURE__ */ new Map(), o = (t) => {
		if (a.set(t, t), e.isGroup[t]) for (let n of e.kids[t]) o(n);
	};
	o(i);
	for (let t = r.length - 2; t >= 0; t--) {
		let n = In(e, r[t + 1], r[t]), i = /* @__PURE__ */ new Map();
		for (let [e, t] of a) {
			let r = n.get(t);
			r !== void 0 && i.set(e, r);
		}
		a = i;
	}
	return {
		root: i,
		parts: a
	};
}
function In(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = (t, n) => {
		r.set(t, n);
		let a = (e.followers.get(t) ?? []).find((e) => e.target === n);
		for (let n of a ? e.kids[t] : []) {
			let e = a?.map.get(n);
			e !== void 0 && i(n, e);
		}
	};
	return i(t, n), r;
}
function Ln(e, t) {
	let n = new Int32Array(e.n).fill(-1);
	for (let [t, r] of e.followers) for (let e of r) n[e.target] = t;
	let r = Vn(e), i = [], a = [], o = [], s = new Uint8Array(Math.max(1, e.edges.length));
	for (let { members: c, written: l } of Wn(e)) {
		let u = l && t && !Gn(e, n, c, r.serial);
		for (let [e, t] of Rn(c)) u ? a.push([e, t]) : r.sameStage(e, t) && i.push([e, t]);
		u && o.push(c), (u || i.some(([e]) => c.includes(e))) && Kn(e, new Set(c), s);
	}
	let c = qn(e, n, o), l = (e) => e.map((e, t) => t), u = (t) => e.parent[o[t][0]];
	return {
		leadOf: n,
		peers: zn(e),
		copies: i,
		alike: a,
		piles: o,
		pilePairs: Rn(l(o)).filter(([e, t]) => u(e) === u(t)),
		columns: c,
		columnPairs: Rn(l(c)).filter(([e, t]) => c[e].box === c[t].box),
		free: s
	};
}
function Rn(e) {
	return e.flatMap((t, n) => e.slice(n + 1).map((e) => [t, e]));
}
function zn(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of e.followers) {
		let i = [{
			box: n,
			fromLead: new Map(e.kids[n].map((e) => [e, e])),
			written: !0
		}, ...r.map((e) => ({
			box: e.target,
			fromLead: e.map,
			written: e.written
		}))];
		for (let e of i) {
			let n = t.get(e.box) ?? [];
			for (let t of i) {
				if (t === e) continue;
				let r = /* @__PURE__ */ new Map();
				for (let [n, i] of e.fromLead) {
					let e = t.fromLead.get(n);
					e !== void 0 && r.set(i, e);
				}
				n.push({
					box: t.box,
					to: r,
					written: e.written && t.written
				});
			}
			t.set(e.box, n);
		}
	}
	return t;
}
var Bn = (e) => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;
function Vn(e) {
	let { n: t } = e, n = Array.from({ length: t }, () => []), r = new Uint8Array(t);
	for (let t of e.edges) t.kind === 0 && Bn(t) && (r[t.cv] = 1);
	let i = Array.from({ length: t }, () => /* @__PURE__ */ new Set());
	for (let [t, n] of e.feeds) i[n].add(t);
	let a = Array.from({ length: t }, () => []);
	for (let t of e.edges) t.kind !== 1 && Bn(t) && (t.kind === 0 && !t.reply && a[t.cv].push(t.cu), t.kind !== 0 && r[t.cv] || n[t.cv].push(t.cu));
	let o = new Int32Array(t).fill(-1), s = (e) => {
		if (o[e] >= 0) return o[e];
		o[e] = 0;
		let t = 0;
		for (let r of n[e]) t = Math.max(t, s(r) + 1);
		return o[e] = t, t;
	}, c = (e, t) => {
		let n = /* @__PURE__ */ new Set([e]);
		for (let e of n) for (let r of a[e]) {
			if (r === t) return !0;
			n.add(r);
		}
		return !1;
	}, l = (e, t) => [...i[e]].some((e) => e !== t && i[t].has(e));
	return {
		serial: (e, t) => !l(e, t) && (c(e, t) || c(t, e)),
		sameStage: (e, t) => l(e, t) || s(e) === s(t)
	};
}
function Hn(e, t, n, r = !1) {
	let i = new Map(e.kids[n].map((e) => [e, e])), a = n;
	for (let n = t[a]; n >= 0; n = t[a]) {
		let t = (e.followers.get(n) ?? []).find((e) => e.target === a);
		if (r && !t?.written) break;
		let o = /* @__PURE__ */ new Map();
		for (let [e, n] of t?.map ?? []) o.set(n, e);
		i = Un(i, o), a = n;
	}
	let o = [], s = (t, n) => {
		o.push(n);
		for (let i of e.followers.get(t) ?? []) (!r || i.written) && s(i.target, Un(n, i.map));
	};
	return s(a, i), o;
}
function Un(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = t.get(i);
		e !== void 0 && n.set(r, e);
	}
	return n;
}
function Wn(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set();
	for (let r of e.twinPairs) {
		if (!r.siblings) continue;
		let e = t.get(r.a) ?? [r.a];
		e.push(r.b), t.set(r.a, e), r.written && n.add(r.a);
	}
	let r = /* @__PURE__ */ new Map();
	for (let t of e.twinPairs) {
		if (t.siblings || !t.written) continue;
		let n = `${t.a} ${e.parent[t.b]}`;
		r.set(n, [...r.get(n) ?? [], t.b]);
	}
	for (let e of r.values()) {
		if (e.length < 2) continue;
		let r = -1 - e[0];
		t.set(r, e), n.add(r);
	}
	return [...t].map(([e, t]) => ({
		members: t.sort((e, t) => e - t),
		written: n.has(e)
	}));
}
function Gn(e, t, n, r) {
	let i = Hn(e, t, e.parent[n[0]], !0);
	for (let t of i) {
		let r = n.map((e) => t.get(e) ?? -1);
		if (r.some((t) => t < 0 || e.phantom[t]) || !r.some((t) => e.likeOf[t] >= 0)) continue;
		let i = new Map(n.map((e, t) => [e, r[t]]));
		n.sort((e, t) => i.get(e) - i.get(t));
		break;
	}
	return Rn(n).every(([t, n]) => i.every((i) => {
		let a = i.get(t), o = i.get(n);
		return a === void 0 || o === void 0 || e.phantom[a] || e.phantom[o] ? !0 : r(a, o);
	}));
}
function Kn(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	for (let [n, o] of e.edges.entries()) {
		if (!Bn(o) || t.has(o.cu) === t.has(o.cv)) continue;
		let [e, s] = t.has(o.cv) ? [o.cu, o.cv] : [o.cv, o.cu];
		r.set(e, [...r.get(e) ?? [], n]), i.set(e, (i.get(e) ?? /* @__PURE__ */ new Set()).add(s)), o.kind === 0 && o.cu === e && a.add(e);
	}
	for (let [t, o] of r) if (!(a.has(t) || i.get(t).size < 2)) for (let t of o) e.edges[t].kind >= 2 && (n[t] = 1);
}
function qn(e, t, n) {
	let r = [];
	for (let i of n) for (let n of Hn(e, t, e.parent[i[0]])) {
		let a = i.map((e) => n.get(e));
		if (a.some((e) => e === void 0)) continue;
		let o = a.map((n) => Fn(e, t, n)), s = o[0];
		if (o.some((e) => e.root !== s.root)) continue;
		let c = [];
		for (let [t, n] of s.parts) for (let { parts: r } of o.slice(1)) {
			let i = r.get(t);
			i !== void 0 && i !== n && (c.push(2 * n, 2 * i), e.isGroup[n] && c.push(2 * n + 1, 2 * i + 1));
		}
		let l = e.parent[a[0]];
		r.push({
			box: l,
			members: a,
			vars: Int32Array.from(c)
		});
	}
	return r;
}
// src/layout/flow/alignment.ts
var Jn = 1, Yn = 3, Xn = 50, Zn = jn, Qn = An, $n = Mn, er = Nn, tr = {
	flow: 300,
	other: 100,
	along: .25,
	box: 20,
	whole: 5,
	near: 1,
	twins: 60,
	folded: 1e7
}, nr = 20, rr = 60;
function ir(e) {
	let { m: t } = e, n = t.twinPairs.filter((t) => e.has(t.a) && e.has(t.b)), r = n.filter((e) => e.written || t.inLike[e.a] === 1 || t.inLike[e.b] === 1).map((e) => new Map([...In(t, e.a, e.b)].map(([e, t]) => [t, e]))), i = t.edges.filter((t) => e.has(t.u) && e.has(t.v)).map((t) => [
		t.u,
		t.v,
		ar(e, t)
	]), a = i.length;
	for (let e = 0; e < i.length && i.length < 64 * (a + 1); e++) {
		let [t, n, a] = i[e];
		for (let e of r) {
			let r = e.get(t), o = e.get(n);
			r !== void 0 && o !== void 0 && i.push([
				r,
				o,
				a
			]);
		}
	}
	return {
		copyMaps: r,
		copyLines: i.slice(a),
		pairs: or(e, n)
	};
}
function ar(e, t) {
	return t.kind === 0 ? t.main ? e.prm.mainAlign : tr.flow : tr.other;
}
function or(e, t) {
	let { m: n } = e, r = (e) => {
		let t = 0;
		for (let r = e; r > 0; r = n.parent[r]) t++;
		return t;
	}, i = new Set(e.alike.map(([e, t]) => Math.min(e, t) * n.n + Math.max(e, t))), a = [...t].sort((e, t) => r(t.a) - r(e.a)).map((t) => ({
		tp: t,
		...sr(e, t),
		piled: i.has(Math.min(t.a, t.b) * n.n + Math.max(t.a, t.b))
	})), o = (t, n) => [t.tp.a, t.tp.b].some((t) => [
		n.tp.a,
		n.tp.b,
		n.root
	].some((n) => t !== n && e.inside(t, n))), s = [];
	for (; a.length > 0;) {
		let e = a.findIndex((e) => a.every((t) => t === e || !o(t, e)));
		s.push(...a.splice(Math.max(0, e), 1));
	}
	return s;
}
function sr(e, { a: t, b: n }) {
	let { m: r } = e, i = Fn(r, e.leadOf, t), a = Fn(r, e.leadOf, n), o = [];
	if (i.root === a.root && i.root !== t) {
		let e = (t) => {
			for (let n of r.kids[t]) o.push([
				n,
				i.parts.get(n) ?? -1,
				a.parts.get(n) ?? -1
			]), r.isGroup[n] && e(n);
		};
		return e(i.root), {
			root: i.root,
			parts: o
		};
	}
	let s = (e, t) => {
		let n = (r.followers.get(e) ?? []).find((e) => e.target === t);
		if (n) for (let t of r.kids[e]) {
			let e = n.map.get(t) ?? -1;
			o.push([
				t,
				t,
				e
			]), r.isGroup[t] && e >= 0 && s(t, e);
		}
	};
	return s(t, n), {
		root: t,
		parts: o
	};
}
function cr(e, t, n, r) {
	e.withLabels = !0, e.copyMaps = n.copyMaps;
	let i = new dr(e, t, n, r, !0).solve() ?? new dr(e, t, n, r, !1).solve();
	return e.copyMaps = void 0, e.withLabels = !1, i;
}
var lr = class e {
	anchor;
	off;
	constructor(e, t = new Float64Array(e.length)) {
		this.anchor = e, this.off = t;
	}
	copy() {
		return new e(this.anchor.slice(), this.off.slice());
	}
	tie(e, t, n) {
		let { anchor: r, off: i } = this, a = r[e], o = r[t], s = i[t] + n;
		if (a === o) return Math.abs(i[e] - s) < 1e-6;
		let c = s - i[e];
		for (let e = 0; e < r.length; e++) r[e] === a && (r[e] = o, i[e] = i[e] + c);
		return !0;
	}
}, ur = (e) => Int32Array.from({ length: e }, (e, t) => t), dr = class {
	eng;
	list;
	kinship;
	columns;
	n;
	places;
	across;
	down;
	rules;
	dropped;
	pullsAcross;
	pullsDown;
	folded = /* @__PURE__ */ new Set();
	rulesDown;
	circle;
	constructor(e, t, n, r, i) {
		this.eng = e, this.list = t, this.kinship = n, this.columns = i;
		let { m: a } = e;
		this.n = a.n;
		let o = () => new Float64Array(a.n);
		this.places = {
			left: o(),
			right: o(),
			top: o(),
			bottom: o()
		};
		for (let n of t) {
			let t = a.parent[n];
			n !== 0 && e.bandOf[n] && e.layered[t] && e.orient[t] >= 2 && this.folded.add(t);
		}
		let s = this.pinsInLine(r), c = i ? e.columnRep(s) : s;
		this.columns = c !== s, this.across = new lr(c ? c.slice() : ur(2 * a.n)), this.down = new lr(ur(2 * a.n));
		let { cons: l, circle: u } = e.rulesX(0, t, r, c);
		this.circle = u === !0, this.rules = l, this.dropped = new Uint8Array(l.tail.length), this.pullsAcross = this.pulls(!1), this.pullsDown = this.pulls(!0);
	}
	pinsInLine(e) {
		if (!e || e.size === 0) return;
		let { eng: t } = this, n = ur(2 * this.n);
		for (let r of e) for (let e of [0, 1]) {
			let [i, ...a] = t.pinsOn(r, e);
			for (let e of a) n[2 * e] = 2 * i;
		}
		return n;
	}
	solve() {
		if (!(this.columns && this.circle) && (this.settle(this.across, this.down) || !this.columns)) {
			this.holdIn() && this.settle(this.across, this.down);
			for (let e of this.kinship.pairs) this.makeAlike(e);
			return this.drawBorders(), this.places;
		}
	}
	pulls(e) {
		let { eng: t } = this, { m: n } = t, r = {
			tail: [],
			head: [],
			len: [],
			pull: [],
			onGroup: new Float64Array(this.n),
			held: new Uint8Array(this.n),
			count: 2 * this.n
		}, i = (e, t, n, i) => {
			r.tail.push(e), r.head.push(t), r.len.push(n), r.pull.push(i);
		}, a = (a, o, s) => {
			let c = n.isGroup[o] && !n.isGroup[a] ? o : n.isGroup[a] && !n.isGroup[o] ? a : -1, l = c === o ? a : o;
			if (c > 0 && !t.inside(l, c)) {
				let [n, a, o, u, d] = e ? [
					2,
					3,
					Xn,
					Xn + $n,
					Zn - Xn + $n
				] : [
					0,
					1,
					Qn / 2,
					er,
					er
				], f = r.count++, p = r.count++;
				i(f, 2 * l, 0, 0), i(f, 2 * c, o - nr - (t.hasPin(c, n) ? u : 0), s), i(p, 2 * l, 0, s), i(p, 2 * c + 1, o + nr + (t.hasPin(c, a) ? d : 0), 0), r.onGroup[c] = r.onGroup[c] + s;
				return;
			}
			let u = r.count++;
			i(u, 2 * a, 0, s), i(u, 2 * o, 0, s);
		};
		for (let [r, i] of n.edges.entries()) {
			if (!t.has(i.u) || !t.has(i.v) || !e && !t.rowsOfGroups[i.lca] && t.isTurn(r)) continue;
			let n = t.rel(i.cu, i.cv), o = (n === Jn || n === Yn) === e;
			a(i.u, i.v, o ? tr.along * ar(t, i) : ar(t, i));
		}
		for (let r of n.twinPairs) if (r.siblings && t.has(r.a) && t.has(r.b) && this.stacked(r) !== e) for (let [e, t] of r.nodes) a(e, t, tr.twins);
		for (let [e, t, n] of this.kinship.copyLines) a(e, t, n);
		return r;
	}
	holdIn() {
		let { eng: e, list: t, places: n } = this, { m: r } = e, i = !1, a = (n, a, o, s) => {
			for (let c of t) {
				if (!n.onGroup[c]) continue;
				let t = r.kids[c].filter((t) => e.has(t));
				if (t.length === 0) continue;
				let l = Math.max(...t.map((e) => o[e])) - Math.min(...t.map((e) => a[e]));
				o[c] - a[c] - l <= s + rr || (n.held[c] = 1, i = !0);
			}
		};
		return a(this.pullsAcross, n.left, n.right, 2 * $n), a(this.pullsDown, n.top, n.bottom, 2 * $n + 18), i;
	}
	stacked({ a: e, b: t }) {
		let n = this.eng.rel(e, t);
		return n === Jn || n === Yn;
	}
	minimize(e, t, { anchor: n, off: r }, i) {
		let a = t === this.pullsDown, o = 2 * this.n, s = [], c = [], l = [], u = [];
		for (let o = 0; o < e.tail.length; o++) {
			if (e.soft[o] && this.dropped[o]) continue;
			let d = e.tail[o], f = e.head[o], p = e.len[o] + r[d] - r[f];
			if (n[d] === n[f]) {
				if (p <= 1e-6) continue;
				if (!i || !e.soft[o]) return;
				i.push(o);
			} else if (s.push(n[d]), c.push(n[f]), l.push(p), e.extent[o]) {
				let e = d >> 1;
				!a && this.folded.has(e) ? u.push(tr.folded) : e === 0 ? u.push(tr.whole) : u.push(tr.box + (t.held[e] ? t.onGroup[e] : 0));
			} else u.push(e.nearBorder[o] ? tr.near : 0);
		}
		for (let e = 0; e < t.tail.length; e++) {
			let i = t.head[e];
			s.push(t.tail[e]), c.push(n[i]), l.push(t.len[e] - r[i]), u.push(t.pull[e]);
		}
		let d = new Int32Array(t.count).fill(-1), f = 0, p = (e) => (d[e] < 0 && (d[e] = f++), d[e]);
		p(0);
		let m = s.map(p), h = c.map(p), g = Tn(f, m, h, l, u, 4 * f + 200, !i);
		if (!g) return;
		let _ = new Float64Array(o);
		for (let e = 0; e < o; e++) {
			let t = d[n[e]];
			t >= 0 && (_[e] = g[t] + r[e]);
		}
		let v = _[0];
		for (let e = 0; e < o; e++) _[e] = _[e] - v;
		return _;
	}
	settle(e, t, n) {
		let { eng: r, list: i, places: a } = this, { m: o } = r, s = this.minimize(this.rules, this.pullsAcross, e, n);
		if (!s) return !1;
		let c = new Float64Array(this.n), l = new Float64Array(this.n);
		for (let e of i) c[e] = s[2 * e], l[e] = o.isGroup[e] ? s[2 * e + 1] : s[2 * e] + Qn;
		let u = Float64Array.from(i, (e) => {
			if (e === 0 || !o.isGroup[e]) return 0;
			let { l: t, r: n } = r.renderedSpanX(e, c, l);
			return n - t;
		});
		this.rulesDown?.widths.every((e, t) => e === u[t]) || (this.rulesDown = {
			widths: u,
			rules: r.consY(i, c, l)
		});
		let d = this.minimize(this.rulesDown.rules, this.pullsDown, t);
		if (!d) return !1;
		for (let e of i) a.left[e] = c[e], a.right[e] = l[e], a.top[e] = d[2 * e], a.bottom[e] = o.isGroup[e] ? d[2 * e + 1] : d[2 * e] + Zn;
		return !0;
	}
	makeAlike(e) {
		let { tp: t, root: n, parts: r, piled: i } = e, a = t.siblings && !i;
		a && this.tie(e, !0, !0) || this.tie(e, !1, !0) || n === t.a && r.every(([, , e]) => e >= 0) && (a && this.tie(e, !0, !1) || this.tie(e, !1, !1)) || (t.written ? this.giveUpFor(e) : a && this.lineUp(e));
	}
	lineUp({ tp: e }) {
		let t = this.across.copy(), n = this.down.copy(), r = this.stacked(e) ? t : n;
		for (let t of [0, 1]) if (!r.tie(2 * e.b + t, 2 * e.a + t, 0)) return;
		this.settle(t, n) && (this.across = t, this.down = n);
	}
	tie({ tp: e, root: t, parts: n }, r, i) {
		let { left: a, right: o, top: s, bottom: c } = this.places, l = this.across.copy(), u = this.down.copy(), d = (e) => (e & 1 ? o : a)[e >> 1], f = (e) => (e & 1 ? c : s)[e >> 1], p = !0, m = !0, h = (e, t, n) => {
			p &&= l.tie(e, t, n), m &&= Math.abs(d(e) - d(t) - n) < 1e-6;
		}, g = (e, t, n) => {
			p &&= u.tie(e, t, n), m &&= Math.abs(f(e) - f(t) - n) < 1e-6;
		};
		r && (this.stacked(e) ? h : g)(2 * e.b, 2 * e.a, 0);
		let _ = i ? t : e.b;
		for (let n of t === e.a ? [e.a, e.b] : [
			t,
			e.a,
			e.b
		]) h(2 * n + 1, 2 * n, d(2 * _ + 1) - d(2 * _)), g(2 * n + 1, 2 * n, f(2 * _ + 1) - f(2 * _));
		let v = (e, t, n) => {
			for (let r of [0, 1]) h(2 * e + r, 2 * t, d(2 * n + r) - d(2 * _)), g(2 * e + r, 2 * t, f(2 * n + r) - f(2 * _));
		};
		for (let [r, a, o] of n) t !== e.a && v(r, t, r), a >= 0 && v(a, e.a, i ? r : o), o >= 0 && v(o, e.b, i ? r : o);
		let y = [];
		if (!p || !m && !this.settle(l, u, e.written ? y : void 0)) return !1;
		for (let e of y) this.dropped[e] = 1;
		return this.across = l, this.down = u, !0;
	}
	giveUpFor(e) {
		let { rules: t, dropped: n, eng: r } = this, { a: i, b: a } = e.tp, { anchor: o } = this.across, s = (e) => r.inside(e >> 1, i) || r.inside(e >> 1, a), c = (e) => s(e) || o[e] === o[2 * i] || o[e] === o[2 * a];
		for (let r of [s, c]) {
			let i = [];
			for (let e = 0; e < t.tail.length; e++) t.soft[e] && !n[e] && (r(t.tail[e]) || r(t.head[e])) && i.push(e);
			if (i.length !== 0) {
				for (let e of i) n[e] = 1;
				if (this.tie(e, !1, !0)) return;
				for (let e of i) n[e] = 0;
			}
		}
	}
	drawBorders() {
		let { eng: e, list: t } = this, { left: n, right: r, top: i, bottom: a } = this.places;
		for (let o of t) {
			if (o === 0 || !e.pinsOf[o]) continue;
			let { l: t, r: s, lefts: c, rights: l } = e.renderedSpanX(o, n, r);
			c.length > 0 && (n[o] = t), l.length > 0 && (r[o] = s);
			for (let e of c) n[e] = t - Qn / 2;
			for (let e of l) n[e] = s - Qn / 2;
			let u = e.pinsOn(o, 2), d = e.pinsOn(o, 3), f = Math.min(...u.map((e) => i[e])), p = Math.max(...d.map((e) => i[e]));
			for (let e of u) i[e] = f;
			for (let e of d) i[e] = p;
			u.length > 0 && (i[o] = f + Xn), d.length > 0 && (a[o] = p + Xn);
		}
	}
};
// src/layout/flow/order.ts
function fr(e, t, n) {
	for (let r = 1; r < t; r++) {
		let t = e[r], i = n[t], a = r - 1;
		for (; a >= 0 && n[e[a]] > i;) e[a + 1] = e[a], a--;
		e[a + 1] = t;
	}
}
function pr(e, t, n, r) {
	let i = 0;
	for (let a = 1; a < t; a++) {
		let t = e[a], o = n[t], s = a - 1;
		for (; s >= 0 && n[e[s]] > o;) if (e[s + 1] = e[s], s--, ++i > r) return e[s + 1] = t, !1;
		e[s + 1] = t;
	}
	return !0;
}
function mr(e, t, n, r) {
	for (; n - t > 16;) {
		let i = t + n >> 1;
		if (r[e[i]] < r[e[t]]) {
			let n = e[t];
			e[t] = e[i], e[i] = n;
		}
		if (r[e[n]] < r[e[t]]) {
			let r = e[t];
			e[t] = e[n], e[n] = r;
		}
		if (r[e[n]] < r[e[i]]) {
			let t = e[i];
			e[i] = e[n], e[n] = t;
		}
		let a = r[e[i]], o = t, s = n;
		for (;;) {
			do
				o++;
			while (r[e[o]] < a);
			do
				s--;
			while (r[e[s]] > a);
			if (o >= s) break;
			let t = e[o];
			e[o] = e[s], e[s] = t;
		}
		s - t < n - s ? (mr(e, t, s, r), t = s + 1) : (mr(e, s + 1, n, r), n = s);
	}
	for (let i = t + 1; i <= n; i++) {
		let n = e[i], a = r[n], o = i - 1;
		for (; o >= t && r[e[o]] > a;) e[o + 1] = e[o], o--;
		e[o + 1] = n;
	}
}
function hr(e, t, n) {
	t <= 24 ? fr(e, t, n) : mr(e, 0, t - 1, n);
}
function gr(e, t) {
	let n = Math.max(1, Math.min(t, e.length)), r = [], i = 0;
	for (let t = 0; t < n; t++) {
		let a = Math.floor(e.length / n) + +(t < e.length % n);
		r.push(e.slice(i, i + a)), i += a;
	}
	return r;
}
function _r(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) for (let n of e) t.push(n);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	return {
		P: t,
		M: n
	};
}
function vr(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) t.push(e);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) n.push(r);
	return {
		P: t,
		M: n
	};
}
// src/layout/flow/estimate.ts
var yr = 50, br = An, xr = 212, Sr = br + 36, Cr = 70, wr = 10, Tr = {
	length: .16,
	turn: .25,
	met: 2,
	crossed: .8,
	shared: .4,
	beside: .5
}, Er = 4, Dr = 20, Or = 4, kr = 3, Ar = [
	0,
	2,
	2,
	3
], jr = 1, Mr = 2, Nr = 4, Pr = 8, Fr = class {
	m;
	down;
	downY;
	downX;
	across;
	acrossX;
	acrossY;
	nNodes = 0;
	left;
	top;
	u;
	v;
	flow;
	ax;
	ay;
	bx;
	by;
	span;
	kindAt;
	kindSize;
	laid;
	x1;
	y1;
	x2;
	y2;
	near;
	nNear = 0;
	nWays = 0;
	cost;
	length;
	met;
	wx1;
	wy1;
	wx2;
	wy2;
	leaves;
	arrives;
	pieces;
	level;
	at;
	lo;
	hi;
	inOrder;
	crossed = 0;
	beside = 0;
	comesIn;
	leadsOn;
	constructor(e) {
		this.m = e;
		let { n: t } = e, n = Math.max(1, e.edges.length), r = Dr * n, i = () => new Float64Array(t), a = () => new Float64Array(n), o = () => new Float64Array(r);
		this.down = new Int32Array(t), this.downY = i(), this.downX = i(), this.across = new Int32Array(t), this.acrossX = i(), this.acrossY = i(), this.left = i(), this.top = i(), this.u = new Int32Array(n), this.v = new Int32Array(n), this.flow = new Uint8Array(n), this.ax = a(), this.ay = a(), this.bx = a(), this.by = a(), this.span = a(), this.kindAt = new Int32Array(Or * n), this.kindSize = new Uint8Array(Or * n), this.laid = new Int32Array(n), this.x1 = a(), this.y1 = a(), this.x2 = a(), this.y2 = a(), this.near = new Int32Array(n), this.cost = o(), this.length = o(), this.met = new Int32Array(r), this.wx1 = o(), this.wy1 = o(), this.wx2 = o(), this.wy2 = o(), this.leaves = new Uint8Array(r), this.arrives = new Uint8Array(r), this.pieces = new Uint8Array(r), this.level = new Uint8Array(Er * r), this.at = new Float64Array(Er * r), this.lo = new Float64Array(Er * r), this.hi = new Float64Array(Er * r), this.inOrder = new Int32Array(r), this.comesIn = new Uint8Array(t), this.leadsOn = new Uint8Array(t);
	}
	asks(e, t) {
		this.setNodes(e);
		let n = 0, r = this.setLines(e, (e) => {
			n += e;
		});
		for (let e = 0; e < 2; e++) for (let e = 0; e < r; e++) this.lay(e, r);
		let { laid: i, comesIn: a, leadsOn: o, x1: s, y1: c, x2: l, y2: u } = this, d = 0, f = 0, p = 0, m = 0;
		for (let e = 0; e < r; e++) {
			let t = i[e], h = this.u[e], g = this.v[e];
			n += this.length[t];
			let _ = this.pieces[t] - 1;
			d += _ + Math.max(0, _ - 2), f += this.met[t], this.flow[e] && (o[h] = o[h] | this.leaves[t], a[g] = a[g] | this.arrives[t]);
			let v = this.wx1[t], y = this.wy1[t], b = this.wx2[t], x = this.wy2[t];
			for (let n = e + 1; n < r; n++) s[n] >= b || l[n] <= v || c[n] >= x || u[n] <= y || this.share(e, n) || (this.compare(t, n), p += this.crossed, m += this.beside);
		}
		let h = 0;
		for (let e = 0; e < this.nNodes; e++) {
			let t = this.down[e], n = a[t], r = o[t];
			n && r && (n & r) === 0 && h++, a[t] = 0, o[t] = 0;
		}
		return t.length * n / xr + t.turn * d + t.met * f + t.crossed * p + t.beside * m + t.flowTurn * h;
	}
	setNodes(e) {
		let { m: t, left: n, top: r, down: i, downX: a, downY: o, across: s, acrossX: c, acrossY: l } = this, u = 0;
		for (let a = 1; a < t.n; a++) {
			if (t.isGroup[a]) continue;
			let o = e.nodes[t.ids[a]];
			o && (n[a] = o.x + (o.width - br) / 2, r[a] = o.y, i[u] = a, s[u++] = a);
		}
		hr(i, u, r), hr(s, u, n);
		for (let e = 0; e < u; e++) {
			let t = i[e], u = s[e];
			o[e] = r[t], a[e] = n[t], c[e] = n[u], l[e] = r[u];
		}
		this.nNodes = u;
	}
	setLines(e, t) {
		let { m: n, span: r } = this, i = [];
		for (let [a, { u: o, v: s }] of n.edges.entries()) {
			let c = (n.isGroup[o] ? e.groups : e.nodes)[n.ids[o]], l = (n.isGroup[s] ? e.groups : e.nodes)[n.ids[s]];
			if (!c || !l) continue;
			let u = c.x + c.width / 2, d = n.isGroup[o] ? c.y + c.height / 2 : c.y + yr, f = l.x + l.width / 2, p = n.isGroup[s] ? l.y + l.height / 2 : l.y + yr, m = Math.abs(u - f) + Math.abs(d - p);
			n.isGroup[o] || n.isGroup[s] ? t(m) : (r[i.length] = m, i.push([
				a,
				u,
				d,
				f,
				p
			]));
		}
		let a = i.map((e, t) => t).sort((e, t) => r[e] - r[t]), o = a.map((e) => r[e]);
		for (let [e, t] of a.entries()) {
			let [a, s, c, l, u] = i[t], { u: d, v: f, kind: p } = n.edges[a];
			this.u[e] = d, this.v[e] = f, this.flow[e] = +(p === 0), this.ax[e] = s, this.ay[e] = c, this.bx[e] = l, this.by[e] = u, r[e] = o[e], this.x1[e] = 1e400;
		}
		return this.laid.fill(-1, 0, i.length), this.kindAt.fill(-1, 0, Or * i.length), this.nWays = 0, i.length;
	}
	share(e, t) {
		let { u: n, v: r } = this;
		return n[e] === n[t] || n[e] === r[t] || r[e] === n[t] || r[e] === r[t];
	}
	add(e, t, n) {
		let { level: r, at: i, lo: a, hi: o } = this, s = this.nWays++, c = n.length / 2, l = e, u = t, d = 0, f = e, p = t, m = e, h = t;
		for (let e = 0; e < c; e++) {
			let t = n[2 * e], c = n[2 * e + 1], g = Er * s + e, _ = u === c;
			r[g] = +!!_, i[g] = _ ? u : l, a[g] = _ ? Math.min(l, t) : Math.min(u, c), o[g] = _ ? Math.max(l, t) : Math.max(u, c), d += Math.abs(t - l) + Math.abs(c - u);
			let v = _ ? l < t ? jr : Mr : u < c ? Nr : Pr;
			e === 0 && (this.leaves[s] = v), this.arrives[s] = v, l = t, u = c, f = Math.min(f, l), p = Math.min(p, u), m = Math.max(m, l), h = Math.max(h, u);
		}
		this.pieces[s] = c, this.length[s] = d, this.cost[s] = Tr.length * d / xr + Tr.turn * (c - 1), this.met[s] = -1, this.wx1[s] = f, this.wy1[s] = p, this.wx2[s] = m, this.wy2[s] = h;
	}
	waysOf(e, t) {
		let n = this.ax[e], r = this.ay[e], i = this.bx[e], a = this.by[e], o = Math.abs(i - n), s = Math.abs(a - r), c = (e) => this.add(n, r, [
			n,
			e,
			i,
			e,
			i,
			a
		]), l = (e) => this.add(n, r, [
			e,
			r,
			e,
			a,
			i,
			a
		]), u = this.nWays;
		if (t === 0) s <= 4 ? this.add(n, r, [i, r]) : o <= 4 ? this.add(n, r, [n, a]) : (this.add(n, r, [
			i,
			r,
			i,
			a
		]), this.add(n, r, [
			n,
			a,
			i,
			a
		]));
		else if (t === 1 && s > 4 && o > 4) {
			if (l((n + i) / 2), o > Sr + 48) {
				let e = Math.sign(i - n) * Cr;
				l(n + e), l(i - e);
			}
			if (c((r + a) / 2), s > 260) {
				let e = Math.sign(a - r) * Cr;
				c(r + e), c(a - e);
			}
		} else if (t === 2) o > 4 && (c(Math.min(r, a) - Cr), c(Math.max(r, a) + Cr)), s > 4 && (l(Math.min(n, i) - Cr), l(Math.max(n, i) + Cr));
		else if (t === kr) for (let e of [-70, Cr]) for (let t of [-70, Cr]) this.add(n, r, [
			n,
			r + t,
			i + e,
			r + t,
			i + e,
			a,
			i,
			a
		]), this.add(n, r, [
			n + e,
			r,
			n + e,
			a + t,
			i,
			a + t,
			i,
			a
		]);
		let { inOrder: d, cost: f } = this;
		for (let e = u; e < this.nWays; e++) {
			let t = e;
			for (; t > u && f[d[t - 1]] > f[e]; t--) d[t] = d[t - 1];
			d[t] = e;
		}
		this.kindAt[Or * e + t] = u, this.kindSize[Or * e + t] = this.nWays - u;
	}
	lay(e, t) {
		this.setNear(e, t), this.laid[e] < 0 && (this.waysOf(e, 0), this.laid[e] = this.inOrder[this.kindAt[Or * e]]);
		let { cost: n, inOrder: r, kindAt: i, kindSize: a } = this, o = Tr.length * this.span[e] / xr, s = this.laid[e], c = this.costOf(e, s, 1e400);
		for (let t = 0; t < Or; t++) {
			let l = o + Tr.turn * Ar[t];
			if (t === kr ? c <= l : c < l - 1e-9) break;
			let u = Or * e + t;
			i[u] < 0 && this.waysOf(e, t);
			let d = i[u], f = d + a[u];
			for (let t = d; t < f; t++) {
				let i = r[t];
				if (n[i] >= c) break;
				if (i === s) continue;
				let a = this.costOf(e, i, c);
				a >= c || (c = a, s = i);
			}
		}
		this.laid[e] = s, this.x1[e] = this.wx1[s] - wr, this.y1[e] = this.wy1[s] - wr, this.x2[e] = this.wx2[s] + wr, this.y2[e] = this.wy2[s] + wr;
	}
	setNear(e, t) {
		let { near: n, x1: r, y1: i, x2: a, y2: o } = this, s = this.ax[e], c = this.ay[e], l = this.bx[e], u = this.by[e], d = Math.min(s, l) - Cr, f = Math.max(s, l) + Cr, p = Math.min(c, u) - Cr, m = Math.max(c, u) + Cr, h = 0;
		for (let s = 0; s < t; s++) r[s] >= f || a[s] <= d || i[s] >= m || o[s] <= p || s === e || (n[h++] = s);
		this.nNear = h;
	}
	costOf(e, t, n) {
		let { near: r, nNear: i, x1: a, y1: o, x2: s, y2: c } = this;
		this.met[t] < 0 && (this.met[t] = this.meets(t, this.u[e], this.v[e]));
		let l = this.cost[t] + Tr.met * this.met[t], u = this.wx1[t], d = this.wy1[t], f = this.wx2[t], p = this.wy2[t];
		for (let m = 0; m < i && l < n; m++) {
			let n = r[m];
			a[n] >= f || s[n] <= u || o[n] >= p || c[n] <= d || (this.compare(t, n), (this.crossed !== 0 || this.beside !== 0) && (l += this.share(e, n) ? Tr.shared * this.crossed : Tr.crossed * this.crossed + Tr.beside * this.beside));
		}
		return l;
	}
	compare(e, t) {
		let { level: n, at: r, lo: i, hi: a } = this, o = Er * e + this.pieces[e], s = this.laid[t], c = Er * s, l = c + this.pieces[s], u = this.x1[t], d = this.x2[t], f = this.y1[t], p = this.y2[t], m = 0, h = 0;
		for (let t = Er * e; t < o; t++) {
			let e = n[t], o = r[t], s = i[t], g = a[t];
			if (e === 1) {
				if (o <= f || o >= p || s >= d || g <= u) continue;
			} else if (o <= u || o >= d || s >= p || g <= f) continue;
			for (let t = c; t < l; t++) {
				let c = r[t];
				if (e !== n[t]) {
					if (c <= s + 2 || c >= g - 2) continue;
					o > i[t] + 2 && o < a[t] - 2 && m++;
				} else if (o - c < wr && c - o < wr) {
					let e = i[t], n = a[t];
					(g < n ? g : n) - (s > e ? s : e) > 12 && h++;
				}
			}
		}
		this.crossed = m, this.beside = h;
	}
	meets(e, t, n) {
		let { down: r, downX: i, downY: a, across: o, acrossX: s, acrossY: c } = this, l = Er * e + this.pieces[e], u = 0;
		for (let d = Er * e; d < l; d++) {
			let e = this.at[d], l = this.lo[d], f = this.hi[d];
			if (this.level[d]) for (let o = Ir(a, this.nNodes, e - yr - 44); o < this.nNodes && !(a[o] >= e - yr + 44); o++) {
				let e = i[o];
				e + br > l + 8 && e < f - 8 && r[o] !== t && r[o] !== n && u++;
			}
			else for (let r = Ir(s, this.nNodes, e - br / 2 - 40); r < this.nNodes && !(s[r] >= e - br / 2 + 40); r++) {
				let e = c[r];
				e + 100 > l + 8 && e < f - 8 && o[r] !== t && o[r] !== n && u++;
			}
		}
		return u;
	}
};
function Ir(e, t, n) {
	let r = 0, i = t;
	for (; r < i;) {
		let t = r + i >> 1;
		e[t] <= n ? r = t + 1 : i = t;
	}
	return r;
}
var Lr = /* @__PURE__ */ new WeakMap();
function Rr(e, t, n) {
	let r = Lr.get(e);
	return r || (r = new Fr(e), Lr.set(e, r)), r.asks(t, n);
}
// src/layout/flow/judge.ts
function zr(e, t) {
	let n = e.finish();
	return {
		layout: n,
		...ii(e.m, n, t),
		unlike: e.unlike,
		stats: Br(e),
		eng: e,
		restore: e.keep()
	};
}
function Br(e) {
	return {
		unstacked: e.unstacked() + e.misdrawn,
		astray: e.astray
	};
}
function Vr(e, t, n) {
	if (n) {
		let n = t.x + t.width / 2 - (e.x + e.width / 2);
		return n < -44 || n <= 44 && t.y < e.y - 44;
	}
	return t.x + t.width <= e.x + 1 || t.y + t.height <= e.y + 1 && t.x < e.x + e.width - 1;
}
function Hr(e, t) {
	return (e.unstacked ?? 0) - (t.unstacked ?? 0) || (e.astray ?? 0) - (t.astray ?? 0);
}
var Ur = 6, Wr = .1, Gr = .25, Kr = .3, qr = .5, Jr = ({ over: e, tracks: t, turned: n, down: r, unlike: i }) => Ur * (e - 1) + Wr * t + Gr * n + Kr * r + qr * i;
function Yr(e) {
	let { crossings: t, sharedCrossings: n, zonesPassed: r, railBends: i, railWinds: a, railLen: o } = e.lines, { flowTurns: s = 0 } = e.lines;
	return t + r + .5 * n + .25 * (i + a + s) + .1 * o + Jr(e);
}
var Xr = (e) => ({
	misread: e.lines.misread ?? 0,
	cost: Yr(e)
}), Zr = (e, t, n) => e.misread < t.misread || e.misread === t.misread && e.cost < t.cost - n;
function Qr({ lines: e, over: t }) {
	return {
		misread: e.misread ?? 0,
		crossings: e.crossings,
		sharedCrossings: e.sharedCrossings,
		bends: e.railBends,
		length: e.railLen,
		against: e.flowAgainst ?? 0,
		over: t
	};
}
function $r(e, t) {
	let n = 1e400, r = 1e400, i = -1e400, a = -1e400;
	for (let t of [...Object.values(e.nodes), ...Object.values(e.groups)]) n = Math.min(n, t.x), r = Math.min(r, t.y), i = Math.max(i, t.x + t.width), a = Math.max(a, t.y + t.height);
	if (i < n) return .5;
	let o = (i - n) / t.fitW, s = (a - r) / t.fitH;
	return Math.max(.5, s, o < 1 ? 1 - .5 * (1 - o) / .30000000000000004 : o);
}
var ei = 12;
function ti(e) {
	let t = (e) => (e.sort((e, t) => e - t), e.filter((t, n) => n === 0 || t - e[n - 1] > ei).length), n = Object.values(e.nodes);
	return t(n.map((e) => e.x + e.width / 2)) + t(n.map((e) => e.y));
}
function ni(e, t) {
	let n = /* @__PURE__ */ new Map(), r = 0;
	for (let { u: r, v: i, kind: a } of e.edges) {
		if (a !== 0) continue;
		let o = t.nodes[e.ids[i]] ?? t.groups[e.ids[i]];
		if (!o) continue;
		let s = {
			x: o.x + o.width / 2,
			y: o.y + o.height / 2,
			kept: 1
		}, c = n.get(r) ?? [];
		for (let e of c) {
			let t = s.y - e.y;
			(Math.abs(t) > ei ? t > 0 : s.x >= e.x) && (s.kept = Math.max(s.kept, e.kept + 1));
		}
		c.push(s), n.set(r, c);
	}
	for (let e of n.values()) r += e.length - Math.max(...e.map((e) => e.kept));
	return r;
}
function ri(e, t) {
	let n = 0;
	for (let { u: r, v: i, kind: a } of e.edges) {
		if (a !== 0) continue;
		let o = t.nodes[e.ids[r]], s = t.nodes[e.ids[i]];
		o && s && s.y - o.y > Math.abs(s.x + s.width / 2 - o.x - o.width / 2) && n++;
	}
	return n;
}
var ii = (e, t, n) => ({
	over: $r(t, n),
	tracks: ti(t),
	turned: ni(e, t),
	down: ri(e, t)
});
function ai(e, t, n) {
	return Rr(e, t.layout, n.estimate) + Jr(t);
}
// src/layout/likeGroups.ts
function oi(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function si(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var ci = /* @__PURE__ */ new WeakMap();
function li(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function ui(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	for (let s = 0; s < e.groups.length; s++) {
		let c = e.groups[s];
		t.set(c.id, c), n.set(c.id, s), r.set(c.id, []), i.set(c.id, []), a.set(c.id, []), o.set(c.id, [c.id]);
	}
	for (let n of e.groups) if (n.parentId !== void 0 && t.has(n.parentId)) {
		i.get(n.parentId)?.push(n.id);
		for (let e = n.parentId; e !== void 0; e = t.get(e)?.parentId) o.get(e)?.push(n.id);
	}
	let s = /* @__PURE__ */ new Map();
	for (let n = 0; n < e.nodes.length; n++) {
		let i = e.nodes[n];
		if (s.set(i.id, i), i.parentId !== void 0 && t.has(i.parentId)) {
			r.get(i.parentId)?.push(i);
			for (let e = i.parentId; e !== void 0; e = t.get(e)?.parentId) a.get(e)?.push(i);
		}
	}
	let c = /* @__PURE__ */ new Map(), l = (e, t, n) => {
		if (e === t) return;
		let r = `${e}\0${t}`, i = c.get(r);
		i ? n && (i.animate = !0) : c.set(r, {
			from: e,
			to: t,
			animate: n
		});
	};
	for (let t of e.steps) {
		for (let e of t.animations) l(e.from, e.to, !0), e.direction === "bidirectional" && l(e.to, e.from, !0);
		for (let e of t.statics) l(e.from, e.to, !1), e.direction === "bidirectional" && l(e.to, e.from, !1);
	}
	let u = [...c.values()], d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
	for (let e of u) oi(d, e.from, e), oi(f, e.to, e);
	let p = /* @__PURE__ */ new Map(), m = (e, t) => {
		let n = p.get(e);
		n ? n.add(t) : p.set(e, /* @__PURE__ */ new Set([t]));
	};
	for (let n of e.groups) n.like !== void 0 && t.has(n.like) && (m(n.id, n.like), m(n.like, n.id));
	return {
		groupById: t,
		nodeById: s,
		groupDeclIdx: n,
		directNodes: r,
		childGroups: i,
		descNodes: a,
		descGroups: o,
		outByNode: d,
		inByNode: f,
		writtenPeers: p,
		scopes: /* @__PURE__ */ new Map(),
		neighbors: /* @__PURE__ */ new Map()
	};
}
function di(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function fi(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function pi(e, t, n) {
	if (e === 0 || t === 0) return [];
	if (e <= 8 && t <= 8) {
		let r = -1, i = -1e400, a = 1e400, o = 1e400, s = [], c = new Int32Array(e).fill(-1), l = (u, d, f, p, m, h) => {
			let g = 0;
			for (let e = 0; e < t; e++) d & 1 << e || g++;
			if (f + Math.min(e - u, g) < r) return;
			if (u === e) {
				if (f > r || f === r && (p > i || p === i && (m < a || m === a && h < o))) {
					r = f, i = p, a = m, o = h, s = [];
					for (let t = 0; t < e; t++) {
						let e = c[t];
						e >= 0 && s.push([t, e]);
					}
				}
				return;
			}
			let _ = n[u];
			for (let e = 0; e < t; e++) {
				if (d & 1 << e) continue;
				let t = _[e];
				if (t === -1e400) continue;
				let n = 0;
				for (let t = 0; t < u; t++) c[t] > e && n++;
				c[u] = e, l(u + 1, d | 1 << e, f + 1, p + t, m + n, h + Math.abs(u - e));
			}
			c[u] = -1, l(u + 1, d, f, p, m, h);
		};
		return l(0, 0, 0, 0, 0, 0), s;
	}
	let r = [];
	for (let i = 0; i < e; i++) {
		let e = n[i];
		for (let n = 0; n < t; n++) {
			let t = e[n];
			t !== -1e400 && r.push({
				r: i,
				c: n,
				s: t
			});
		}
	}
	r.sort((e, t) => t.s - e.s || Math.abs(e.r - e.c) - Math.abs(t.r - t.c) || e.r - t.r || e.c - t.c);
	let i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = [];
	for (let e of r) i.has(e.r) || a.has(e.c) || (i.add(e.r), a.add(e.c), o.push([e.r, e.c]));
	return o.sort((e, t) => e[0] - t[0]), o;
}
var mi = "__like_slot", hi = 1e5;
function gi(e, t) {
	let n = e.scopes.get(t);
	if (n === void 0) {
		let r = new Set((e.descNodes.get(t) ?? []).map((e) => e.id));
		n = {
			nodes: r,
			all: /* @__PURE__ */ new Set([...r, ...e.descGroups.get(t) ?? []])
		}, e.scopes.set(t, n);
	}
	return n;
}
function _i(e, t, n) {
	let r = n === void 0 ? t : `${t}\0${n}`, i = e.neighbors.get(r);
	if (i === void 0) {
		let a = gi(e, n ?? t).all;
		i = /* @__PURE__ */ new Set();
		for (let n of gi(e, t).all) {
			for (let t of e.outByNode.get(n) ?? []) a.has(t.to) || i.add(`out:${t.to}`);
			for (let t of e.inByNode.get(n) ?? []) a.has(t.from) || i.add(`in:${t.from}`);
		}
		e.neighbors.set(r, i);
	}
	return i;
}
function vi(e, t, n) {
	for (let r of e.outByNode.get(t) ?? []) n("out", r.to, r.animate);
	for (let r of e.inByNode.get(t) ?? []) n("in", r.from, r.animate);
}
function yi(e, t) {
	e.set(t, (e.get(t) ?? 0) + 1);
}
function bi(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) for (let e of n) t.add(e);
	return t;
}
function xi(e, t) {
	let n = 0;
	for (let r of e) t.has(r) && n++;
	return n;
}
function Si(e, t, n) {
	let r = n === void 0 ? -1 : e.indexOf(n);
	e.splice(r >= 0 ? r + 1 : e.length, 0, t);
}
function Ci(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		for (let n of e.nodeSlots) yi(t, n.icon);
		for (let t of e.childGroupSlots) n(t);
	};
	return n(e), t;
}
function wi(e, t) {
	let n = 0, r = 0;
	for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
		let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
		n += Math.min(a, o), r += Math.max(a, o);
	}
	return [r === 0 ? 0 : n / r, n];
}
function Ti(e, t) {
	let [n, r] = wi(e, t);
	return {
		score: Math.round(n * 1e3) + (e.size === 0 && t.size === 0 ? 10 : 0),
		apart: e.size > 0 && t.size > 0 && r === 0
	};
}
function Ei(e, t) {
	return t ? `${e}\0${t}` : e;
}
function Di(e, t, n) {
	let r = {
		slotId: `${mi}_n_${e.nodeSlotCount++}`,
		icon: n.icon.toLowerCase(),
		...n.mount ? { mount: n.mount } : {},
		memberNodes: /* @__PURE__ */ new Map([[t, n.id]])
	};
	return e.nodeSlotByActual.set(n.id, r), r;
}
function Oi(e, t, n) {
	let { idx: r } = e, i = {
		slotId: `${mi}_g_${e.groupSlotCount++}`,
		memberGroups: /* @__PURE__ */ new Map([[t, n]]),
		childGroupSlots: [],
		nodeSlots: []
	};
	for (let a of r.directNodes.get(n) ?? []) i.nodeSlots.push(Di(e, t, a));
	for (let a of r.childGroups.get(n) ?? []) i.childGroupSlots.push(Oi(e, t, a));
	return i;
}
function ki(e, t, n, r) {
	let i = t.map((e) => Ci(e)), a = n.map((t) => si(e.descNodes.get(t) ?? [])), o = t.map((t) => bi([...t.memberGroups.values()].map((t) => _i(e, t)))), s = n.map((t) => _i(e, t)), c = t.map((t) => bi([...t.memberGroups].map(([t, n]) => _i(e, n, t)))), l = n.map((t) => _i(e, t, r));
	return t.map((t, r) => {
		let u = [...t.memberGroups.values()], d = i[r], f = u.map((t) => e.groupById.get(t)?.icon).filter((e) => e !== void 0);
		return n.map((t, n) => {
			let i = e.writtenPeers.get(t);
			if (i !== void 0 && u.some((e) => i.has(e))) return hi;
			let p = a[n], m = Ti(d, p);
			if (m.apart && xi(s[n], o[r]) === 0) return -1e400;
			let h = e.groupById.get(t)?.icon, g = h && f.length > 0 ? f.includes(h) ? 40 : -20 : 0, _ = xi(l[n], c[r]);
			return m.score + _ * 50 + g;
		});
	});
}
function Ai(e, t, n, r, i) {
	n.memberGroups.set(t, r), i.push([n, r]);
	let a = n.childGroupSlots, o = e.idx.childGroups.get(r) ?? [];
	if (o.length === 0) return;
	if (a.length === 0) {
		for (let n of o) a.push(Oi(e, t, n));
		return;
	}
	let s = pi(a.length, o.length, ki(e.idx, a, o, t)), c = /* @__PURE__ */ new Map();
	for (let [e, t] of s) c.set(t, a[e]);
	for (let [n, r] of s) Ai(e, t, a[n], o[r], i);
	for (let n = 0; n < o.length; n++) {
		if (c.has(n)) continue;
		let r = Oi(e, t, o[n]), i;
		for (let e = n - 1; e >= 0 && i === void 0; e--) i = c.get(e);
		Si(a, r, i);
	}
}
function ji(e, t) {
	let { idx: n } = e, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o = !0;
	for (let [s, c] of t.memberNodes) {
		let t = gi(n, s), l = o;
		o = !1, vi(n, c, (o, s, c) => {
			if (!t.all.has(s)) {
				let e = `${o}:${s}`;
				r.set(e, !!r.get(e) || c);
				return;
			}
			if (!t.nodes.has(s)) return;
			let u = e.nodeSlotByActual.get(s);
			if (u && i.add(`${o}:${u.slotId}`), l) {
				let e = n.nodeById.get(s)?.icon.toLowerCase();
				e && yi(a, `${o}:${e}`);
			}
		});
	}
	return {
		outside: r,
		partners: i,
		icons: a
	};
}
function Mi(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	return vi(e, n, (n, a, o) => {
		if (!t.all.has(a)) {
			let e = `${n}:${a}`;
			r.set(e, !!r.get(e) || o);
		} else if (t.nodes.has(a)) {
			let t = e.nodeById.get(a)?.icon.toLowerCase();
			t && yi(i, `${n}:${t}`);
		}
	}), {
		outside: r,
		icons: i
	};
}
function Ni(e, t, n, r, i, a) {
	let o = 0;
	for (let [e, t] of a.outside) {
		let n = r.outside.get(e);
		n !== void 0 && (o += n === t ? 30 : 20);
	}
	vi(e, i, (e, i) => {
		if (!t.nodes.has(i)) return;
		let a = n.get(i);
		a && r.partners.has(`${e}:${a.slotId}`) && (o += 30);
	});
	for (let e of /* @__PURE__ */ new Set([...r.icons.keys(), ...a.icons.keys()])) {
		let t = r.icons.get(e) ?? 0, n = a.icons.get(e) ?? 0;
		o += Math.min(t, n) * 10 - Math.abs(t - n) * 6;
	}
	return o;
}
function Pi(e, t, n) {
	let { idx: r } = e, i = gi(r, t), a = /* @__PURE__ */ new Map(), o = [];
	for (let [t, s] of n) {
		let n = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
		for (let e of t.nodeSlots) oi(n, Ei(e.icon, e.mount), e);
		for (let e of r.directNodes.get(s) ?? []) oi(c, Ei(e.icon.toLowerCase(), e.mount), e);
		for (let [t, s] of c) {
			let c = n.get(t);
			c && c.length !== 0 && (c.length === 1 && s.length === 1 ? a.set(s[0].id, c[0]) : o.push({
				slots: c,
				nodes: s,
				slotLines: c.map((t) => ji(e, t)),
				nodeLines: s.map((e) => Mi(r, i, e.id))
			}));
		}
	}
	for (let e = 0; e < 2; e++) for (let e of o) {
		let { slots: t, nodes: n } = e, o = e.slotLines.map((t) => n.map((n, o) => Ni(r, i, a, t, n.id, e.nodeLines[o]))), s = pi(t.length, n.length, o);
		for (let e of n) a.delete(e.id);
		for (let [e, r] of s) a.set(n[r].id, t[e]);
	}
	return a;
}
function Fi(e, t, n, r) {
	for (let [i, a] of n) {
		let n = e.idx.directNodes.get(a) ?? [];
		for (let a = 0; a < n.length; a++) {
			let o = n[a], s = r.get(o.id);
			if (s) {
				s.memberNodes.set(t, o.id), e.nodeSlotByActual.set(o.id, s);
				continue;
			}
			let c;
			for (let t = a - 1; t >= 0 && c === void 0; t--) c = e.nodeSlotByActual.get(n[t].id);
			Si(i.nodeSlots, Di(e, t, o), c);
		}
	}
}
function Ii(e, t) {
	let n = {
		idx: e,
		nodeSlotByActual: /* @__PURE__ */ new Map(),
		groupSlotCount: 0,
		nodeSlotCount: 0
	}, r = t[0], i = Oi(n, r, r);
	for (let e of t.slice(1)) {
		let t = [];
		Ai(n, e, i, e, t), Fi(n, e, t, Pi(n, e, t));
	}
	return {
		rootSlot: i,
		nodeSlotByActual: n.nodeSlotByActual
	};
}
function Li(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e) => {
		let t = e;
		for (; n.get(t) !== void 0 && n.get(t) !== t;) t = n.get(t);
		let r = e;
		for (; r !== t;) {
			let e = n.get(r);
			n.set(r, t), r = e;
		}
		return t;
	}, i = (e, t) => {
		let i = r(e), a = r(t);
		i !== a && n.set(a, i);
	}, a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
	for (let r of e.groups) {
		if (r.like === void 0) continue;
		let e = r.like;
		t.groupById.has(e) && (e === r.id || di(t.groupById, r.id, e) || di(t.groupById, e, r.id) || (n.has(r.id) || n.set(r.id, r.id), n.has(e) || n.set(e, e), i(r.id, e), a.add(r.id), o.set(e, (o.get(e) ?? 0) + 1)));
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of n.keys()) oi(s, r(e), e);
	let c = [];
	for (let e of s.values()) {
		if (e.length < 2) continue;
		let n = e.filter((n) => !e.some((e) => e !== n && di(t.groupById, e, n)));
		if (n.length < 2) continue;
		n.sort((e, n) => {
			let r = +!!a.has(e), i = +!!a.has(n);
			if (r !== i) return r - i;
			let s = o.get(e) ?? 0, c = o.get(n) ?? 0;
			return s === c ? (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0) : c - s;
		});
		let [r, ...i] = n;
		i.sort((e, n) => (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0));
		let s = [r, ...i], l = s.map((e) => fi(t.groupById, e));
		c.push({
			members: s,
			maxDepth: Math.max(...l),
			depth: Math.min(...l)
		});
	}
	return c;
}
function Ri(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		for (let a = 0; a < t.length; a++) {
			if (r === a) continue;
			let o = t[a];
			if (o.depth >= i.depth) continue;
			let s = /* @__PURE__ */ new Set(), c = !0;
			for (let t of i.members) {
				let n = o.members.find((n) => di(e.groupById, n, t));
				if (!n || s.has(n)) {
					c = !1;
					break;
				}
				s.add(n);
			}
			if (c) {
				n.add(r);
				break;
			}
		}
	}
	return t.filter((e, t) => !n.has(t));
}
function zi(e) {
	if (!li(e)) return [];
	let t = ci.get(e);
	if (t !== void 0) return t;
	let n = ui(e), r = Ri(n, Li(e, n));
	r.sort((e, t) => t.maxDepth - e.maxDepth || (n.groupDeclIdx.get(e.members[0]) ?? 0) - (n.groupDeclIdx.get(t.members[0]) ?? 0));
	let i = [];
	for (let e of r) {
		let t = n.groupById.get(e.members[0])?.parentId ?? null, r = e.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === t), a = Ii(n, e.members);
		i.push({
			id: e.members[0],
			members: e.members,
			isParallelSiblings: r,
			mapping: a
		});
	}
	return ci.set(e, i), i;
}
// src/layout/flow/alike.ts
function Bi() {
	let e = /* @__PURE__ */ new Map(), t = (t) => {
		let n = t;
		for (let t = e.get(n); t !== void 0 && t !== n; t = e.get(n)) n = t;
		for (let r = t; r !== n;) {
			let t = e.get(r);
			e.set(r, n), r = t;
		}
		return n;
	};
	return {
		of: t,
		join: (n, r) => {
			let i = t(n), a = t(r);
			e.set(i, i), e.set(a, i);
		},
		ids: () => e.keys()
	};
}
function Vi(e, t) {
	let n = [], r = [], i = Bi(), a = /* @__PURE__ */ new Map(), o, s = (t) => {
		o ??= Ui(e);
		let n = /* @__PURE__ */ new Map();
		for (let e of t) for (let [t, r] of o.get(e) ?? []) r > (n.get(t) ?? 0) && n.set(t, r);
		return n;
	}, c = (e) => {
		let t = i.of(e);
		return [e, ...[...i.ids()].filter((n) => n !== e && i.of(n) === t)];
	}, l = zi(e);
	for (let e of l) Hi(e.mapping.rootSlot, i);
	for (let e of l) Gi(e, n, a, r, i, (e, t) => Ti(s(c(e)), s(t.flatMap(c))));
	return r.length > 0 && Ki(e, t, n, i, (e, t) => Ti(s(c(e)), s(c(t)))), {
		phantomSpecs: n,
		likeLinks: r,
		kinOf: i.of
	};
}
function Hi(e, t) {
	let n;
	for (let r of e.memberGroups.values()) n === void 0 ? n = r : t.join(n, r);
	for (let n of e.childGroupSlots) Hi(n, t);
}
function Ui(e) {
	let t = new Map(e.groups.map((e) => [e.id, e.parentId])), n = /* @__PURE__ */ new Map();
	for (let r of e.nodes) {
		let e = r.icon.toLowerCase();
		for (let i = r.parentId, a = 0; i !== void 0 && a <= t.size; i = t.get(i), a++) {
			let t = n.get(i);
			t || (t = /* @__PURE__ */ new Map(), n.set(i, t)), t.set(e, (t.get(e) ?? 0) + 1);
		}
	}
	return n;
}
function Wi(e, t, n) {
	let r = [];
	for (let i = 0; i < e; i++) for (let e = 0; e < t; e++) {
		let { score: t, apart: a } = n(i, e);
		a || r.push([
			t,
			i,
			e
		]);
	}
	r.sort((e, t) => t[0] - e[0] || e[1] - t[1] || e[2] - t[2]);
	let i = Array(e).fill(-1), a = /* @__PURE__ */ new Set();
	for (let [, e, t] of r) i[e] !== -1 || a.has(t) || (i[e] = t, a.add(t));
	return i;
}
function Gi(e, t, n, r, i, a) {
	let o = e.members, s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = new Map(o.map((e) => [e, 0])), u = /* @__PURE__ */ new Set(), d = (e) => (n.get(e.parentId) ?? []).filter((t) => !u.has(t.id) && t.group === e.group && t.icon === e.icon && t.mount === e.mount), f = (e, r) => {
		let i = r?.id ?? e.id;
		if (!r) {
			t.push(e);
			let r = n.get(e.parentId);
			r ? r.push(e) : n.set(e.parentId, [e]);
		}
		return u.add(i), i;
	}, p = (t, n, r) => ({
		id: `\u0000like:${e.id}:${t.slotId}:${n}`,
		group: !0,
		parentId: r,
		icon: ""
	}), m = /* @__PURE__ */ new Map(), h = (e, t) => {
		for (let n of o) {
			let r = e.childGroupSlots.filter((e) => !e.memberGroups.has(n));
			if (r.length === 0) continue;
			let i = t.get(n), o = d(p(e, n, i));
			o.length !== 0 && Wi(r.length, o.length, (e, t) => a(o[t].id, [...r[e].memberGroups.values()])).forEach((e, t) => {
				e >= 0 && m.set(`${r[t].slotId} ${n}`, o[e]);
			});
		}
	}, g = (t, n) => {
		let r = /* @__PURE__ */ new Map();
		for (let e of o) {
			let a = t.memberGroups.get(e);
			if (a === void 0) {
				let r = n ? s.get(n.slotId).get(e) : e;
				a = f(p(t, e, r), m.get(`${t.slotId} ${e}`));
			}
			r.set(e, a), i.join(r.get(o[0]), a);
		}
		s.set(t.slotId, r), h(t, r);
		for (let n of t.nodeSlots) {
			let t = /* @__PURE__ */ new Map();
			for (let a of o) {
				let s = n.memberNodes.get(a);
				if (s === void 0) {
					let t = {
						id: `\u0000like:${e.id}:${n.slotId}:${a}`,
						group: !1,
						parentId: r.get(a),
						icon: n.icon,
						...n.mount ? { mount: n.mount } : {}
					};
					s = f(t, d(t)[0]);
				} else l.set(a, l.get(a) + 1);
				t.set(a, s), i.join(t.get(o[0]), s);
			}
			c.set(n.slotId, t);
		}
		for (let e of t.childGroupSlots) g(e, t);
	};
	g(e.mapping.rootSlot, void 0);
	let _ = o[0];
	for (let e of o) l.get(e) > l.get(_) && (_ = e);
	for (let t of o) {
		if (t === _) continue;
		let n = {
			leader: _,
			follower: t,
			boxes: [],
			nodes: []
		}, i = (e) => {
			let r = s.get(e.slotId), a = [];
			for (let n of e.childGroupSlots) {
				let e = s.get(n.slotId);
				a.push([e.get(_), e.get(t)]);
			}
			for (let r of e.nodeSlots) {
				let e = c.get(r.slotId);
				a.push([e.get(_), e.get(t)]), n.nodes.push([e.get(_), e.get(t)]);
			}
			n.boxes.push({
				a: r.get(_),
				b: r.get(t),
				kids: a
			});
			for (let t of e.childGroupSlots) i(t);
		};
		i(e.mapping.rootSlot), r.push(n);
	}
}
function Ki(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = (e, t) => {
		let n = o.get(e);
		n ? n.push(t) : o.set(e, [t]);
	};
	for (let t of e.groups) a.has(t.id) || (a.set(t.id, {
		group: !0,
		icon: ""
	}), t.parentId !== void 0 && s(t.parentId, t.id));
	for (let t of e.nodes) a.has(t.id) || (a.set(t.id, {
		group: !1,
		icon: t.icon,
		...t.mount ? { mount: t.mount } : {}
	}), t.parentId !== void 0 && s(t.parentId, t.id));
	for (let e of n) a.has(e.id) || (a.set(e.id, e), s(e.parentId, e.id));
	let c = /* @__PURE__ */ new Map();
	for (let e of r.ids()) {
		if (!a.get(e)?.group) continue;
		let t = r.of(e), n = c.get(t);
		n ? n.push(e) : c.set(t, [e]);
	}
	let l = n.length, u = 8 * (t + l) + 64, d = [...c.keys()], f = !0, p = new Set(n.map((e) => e.id));
	for (let e = 0; e < d.length && f; e++) {
		let t = c.get(d[e]);
		if (!t || t.length < 2) continue;
		Ji(t, o, a, p, r, c, d, i);
		let m = (e) => {
			let t = /* @__PURE__ */ new Map();
			for (let n of o.get(e) ?? []) {
				let e = r.of(n), i = t.get(e);
				i ? i.push(n) : t.set(e, [n]);
			}
			return t;
		}, h = /* @__PURE__ */ new Map();
		for (let e of t) for (let [t, n] of m(e)) n.length > (h.get(t)?.length ?? 0) && h.set(t, n);
		for (let e of t) {
			let t = m(e);
			for (let [i, o] of h) {
				for (let m = t.get(i)?.length ?? 0; m < o.length && f; m++) {
					if (n.length - l >= u) {
						f = !1;
						break;
					}
					let t = o[m], h = a.get(t), g = `\u0000like:+:${e}:${t}`;
					for (; a.has(g);) g += "+";
					let _ = {
						id: g,
						group: h.group,
						parentId: e,
						icon: h.group ? "" : h.icon.toLowerCase(),
						...h.mount ? { mount: h.mount } : {}
					};
					if (n.push(_), a.set(_.id, _), p.add(_.id), s(e, _.id), r.join(t, _.id), h.group) {
						let e = c.get(i);
						e ? e.push(_.id) : c.set(i, [t, _.id]), d.push(i);
					}
				}
				if (!f) break;
			}
			if (!f) break;
		}
	}
	f || (n.length = l);
}
var qi = "\0group";
function Ji(e, t, n, r, i, a, o, s) {
	let c = /* @__PURE__ */ new Map();
	for (let a of e) for (let e of t.get(a) ?? []) {
		let t = i.of(e), o = c.get(t);
		if (!o) {
			let r = n.get(e);
			o = {
				kind: r?.group ? qi : `${r?.icon.toLowerCase()}\u0000${r?.mount ?? ""}`,
				boxes: /* @__PURE__ */ new Set(),
				empty: !1
			}, c.set(t, o);
		}
		o.boxes.add(a), r.has(e) && (o.empty = !0);
	}
	let l = (e, t) => [...t.boxes].some((t) => e.boxes.has(t)), u = (e, t, n) => {
		i.join(e.root, t);
		for (let t of n) e.boxes.add(t);
		let r = a.get(t);
		if (r) {
			let n = a.get(e.root);
			n ? n.push(...r) : a.set(e.root, [...r]), a.delete(t), o.push(e.root);
		}
	}, d = [], f = [];
	for (let [e, t] of c) {
		if (t.kind === qi) {
			t.empty && f.push({
				root: e,
				boxes: new Set(t.boxes)
			});
			continue;
		}
		let n = t.empty ? d.find((e) => e.kind === t.kind && c.get(e.root).empty && ![...t.boxes].some((t) => e.boxes.has(t))) : void 0;
		n ? u(n, e, t.boxes) : d.push({
			root: e,
			kind: t.kind,
			boxes: new Set(t.boxes)
		});
	}
	let p = [];
	for (let e = 1; e < f.length; e++) {
		let t = f[e];
		for (let n = 0; n < e; n++) {
			let r = f[n];
			if (l(r, t)) continue;
			let { score: i, apart: a } = s(t.root, r.root);
			a || p.push([
				i,
				n,
				e
			]);
		}
	}
	p.sort((e, t) => t[0] - e[0] || e[2] - t[2] || e[1] - t[1]);
	let m = f.map((e, t) => t), h = (e) => {
		let t = e;
		for (; m[t] !== t;) t = m[t];
		return t;
	};
	for (let [, e, t] of p) {
		let n = h(e), r = h(t);
		if (n === r) continue;
		let i = f[Math.min(n, r)], a = f[Math.max(n, r)];
		l(i, a) || (m[Math.max(n, r)] = Math.min(n, r), u(i, a.root, a.boxes));
	}
}
function Yi(e, t, n) {
	let r = {
		followers: /* @__PURE__ */ new Map(),
		isFollower: new Uint8Array(e.n),
		inLike: new Uint8Array(e.n),
		twinPairs: []
	};
	return Zi(e, t, r), Qi(e, r, Xi(e.n, e.parent, n, r.twinPairs)), r;
}
function Xi(e, t, n, r) {
	let i = new Int32Array(e);
	for (let t = 0; t < e; t++) i[t] = t;
	let a = (e) => {
		let t = e;
		for (; i[t] !== t;) t = i[t];
		return t;
	}, o = (e, t) => {
		let n = a(e), r = a(t);
		n !== r && (i[Math.max(n, r)] = Math.min(n, r));
	};
	for (let e of n) e.lca === 0 && e.cu !== 0 && e.cv !== 0 && o(e.cu, e.cv);
	let s = (e) => {
		let n = e;
		for (; t[n] > 0;) n = t[n];
		return n;
	};
	for (let e of r) {
		if (!e.written) continue;
		let t = s(e.a), n = s(e.b);
		t !== n && o(t, n);
	}
	let c = new Int32Array(e);
	for (let t = 0; t < e; t++) c[t] = a(t);
	return c;
}
function Zi(e, t, n) {
	let { n: r, ids: i, index: a, isGroup: o, parent: s, kids: c } = e, { likeLinks: l, kinOf: u } = t, { followers: d, isFollower: f, inLike: p, twinPairs: m } = n, h = new Int32Array(r);
	for (let e = 0; e < r; e++) h[e] = l.length > 0 ? a.get(u(i[e])) ?? e : e;
	let g = new Int32Array(r).fill(-1), _ = (e, t) => {
		for (let n = t, i = 0; n >= 0 && i <= r; n = g[n], i++) if (n === e) return !0;
		return !1;
	}, v = (e, t, n) => {
		let r = d.get(e) ?? [];
		r.push({
			target: t,
			map: n,
			written: !0
		}), d.set(e, r), f[t] = 1, g[t] = e, p[e] = 1, p[t] = 1;
	}, y = (e) => {
		let t = [], n = e.nodes.map(([e, t]) => [a.get(e), a.get(t)]), r = e.boxes.map((e) => ({
			a: a.get(e.a),
			b: a.get(e.b),
			map: new Map(e.kids.map(([e, t]) => [a.get(e), a.get(t)]))
		})), i = !0;
		for (let e = 0; e < r.length && i; e++) {
			let { a, b: s, map: l } = r[e], u = c[a], d = c[s];
			if (l.size < u.length) {
				let e = new Set(l.values());
				for (let t of u) {
					if (l.has(t)) continue;
					let a = d.find((n) => h[n] === h[t] && !e.has(n));
					if (a === void 0 || o[a] !== o[t]) {
						i = !1;
						break;
					}
					l.set(t, a), e.add(a), o[t] ? r.push({
						a: t,
						b: a,
						map: /* @__PURE__ */ new Map()
					}) : n.push([t, a]);
				}
			}
			(l.size !== u.length || l.size !== d.length) && (i = !1), t.push({
				a,
				b: s,
				map: l
			});
		}
		return i ? {
			pairs: t,
			nodes: n
		} : void 0;
	}, b = (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) {
			t.set(n.b, n.a);
			for (let [e, r] of n.map) t.set(r, e);
		}
		for (let n of e) {
			let e = n.b;
			if (!f[e]) continue;
			let r = g[e], i = d.get(r), a = i.findIndex((t) => t.target === e), o = i[a];
			i.splice(a, 1), i.length === 0 && d.delete(r), f[e] = 0, g[e] = -1;
			let c = t.get(r) ?? r, l = n.a, u = c !== l && !f[l] && !_(l, c);
			if (u) {
				let e = /* @__PURE__ */ new Map();
				for (let [n, r] of o.map) e.set(t.get(n) ?? n, t.get(r));
				v(c, l, e);
			}
			let p = m.findIndex((t) => t.written && t.a === r && t.b === e);
			if (p < 0) continue;
			if (!u) {
				m.splice(p, 1);
				continue;
			}
			let h = m[p];
			h.a = c, h.b = l, h.nodes = h.nodes.map(([e, n]) => [t.get(e) ?? e, t.get(n)]), h.siblings = s[c] === s[l];
		}
	};
	for (let e of l) {
		let t = y(e);
		if (t === void 0) continue;
		b(t.pairs);
		for (let e of t.pairs) _(e.b, e.a) || v(e.a, e.b, e.map);
		let n = a.get(e.leader), r = a.get(e.follower);
		m.push({
			a: n,
			b: r,
			nodes: t.nodes,
			siblings: s[n] === s[r],
			written: !0
		});
	}
}
function Qi(e, t, n) {
	let { n: r, isGroup: i, kids: a, phantom: o, mounted: s, iconOf: c, flowIdx: l } = e, { followers: u, isFollower: d, inLike: f, twinPairs: p } = t, m = Array(r).fill(""), h = new Int32Array(r), g = (e) => {
		if (!i[e]) {
			m[e] = `n:${c[e]}${s[e] ? ":m" : ""}`, h[e] = 1;
			return;
		}
		let t = [];
		for (let n of a[e]) g(n), t.push(m[n]), h[e] = h[e] + h[n];
		m[e] = `g(${t.sort().join(",")})`;
	};
	g(0);
	let _ = (e, t) => m[e] < m[t] ? -1 : m[e] > m[t] ? 1 : e - t, v = (e, t) => {
		let n = /* @__PURE__ */ new Set([e]), r = [e];
		for (let e = 0; e < r.length; e++) for (let [i, a] of u) if (!n.has(i) && a.some((t) => t.target === r[e])) {
			if (i === t) return !0;
			n.add(i), r.push(i);
		}
		return !1;
	}, y = (e, t, n) => {
		if (!i[e]) {
			n.push([e, t]);
			return;
		}
		if (d[t] || v(e, t)) return;
		let r = [...a[e]].sort(_), o = [...a[t]].sort(_), s = /* @__PURE__ */ new Map();
		for (let e = 0; e < r.length; e++) s.set(r[e], o[e]);
		let c = u.get(e) ?? [];
		c.push({
			target: t,
			map: s,
			written: !1
		}), u.set(e, c), d[t] = 1;
		for (let e = 0; e < r.length; e++) y(r[e], o[e], n);
	}, b = (e) => {
		let t = a[e].filter((e) => i[e] && h[e] >= 2 && !d[e] && !f[e] && !o[e]), r = /* @__PURE__ */ new Map();
		for (let i of t) {
			let t = e === 0 ? `${n[i]}:${m[i]}` : m[i], a = r.get(t) ?? [];
			a.push(i), r.set(t, a);
		}
		for (let e of r.values()) {
			if (e.length < 2) continue;
			e.sort((e, t) => l[e] - l[t] || e - t);
			let t = e[0];
			for (let n = 1; n < e.length; n++) {
				let r = [];
				y(t, e[n], r), p.push({
					a: t,
					b: e[n],
					nodes: r,
					siblings: !0,
					written: !1
				});
			}
		}
		for (let t of a[e]) i[t] && b(t);
	};
	b(0);
}
function $i(e, t, n) {
	ea(t.followers, n), ta(e, t, n);
}
function ea(e, t) {
	let { titleEnd: n, minW: r } = t, i = /* @__PURE__ */ new Map();
	for (let [t, n] of e) for (let e of n) i.set(e.target, t);
	let a = (e) => {
		let t = e;
		for (let e = i.get(t); e !== void 0; e = i.get(t)) t = e;
		return t;
	}, o = /* @__PURE__ */ new Map();
	for (let [t, n] of e) {
		let e = a(t), r = o.get(e) ?? {
			members: [e],
			written: !1
		};
		for (let e of n) r.members.push(e.target), e.written && (r.written = !0);
		o.set(e, r);
	}
	let s = (e) => {
		let t = -1e400, i = -1e400;
		for (let a of e) t = Math.max(t, n[a]), i = Math.max(i, r[a]);
		for (let a of e) n[a] = t, r[a] = i;
	};
	for (let [t, n] of e) o.get(a(t)).written || s([t, ...n.map((e) => e.target)]);
	for (let e of o.values()) e.written && s(e.members);
}
function ta(e, t, n) {
	let { n: r, isGroup: i, kids: a } = e, { followers: o, inLike: s } = t, { loop: c, labelNeed: l, linked: u, boxLinked: d } = n, f = (e, t) => e < t ? e * r + t : t * r + e, p = !0;
	for (; p;) {
		p = !1;
		for (let [e, t] of o) {
			if (!s[e]) continue;
			let n = t.filter((e) => e.written);
			if (n.length === 0) continue;
			for (let t of a[e]) for (let e of n) {
				let n = e.map.get(t);
				if (n === void 0 || c[n] === c[t]) continue;
				let r = Math.max(c[t], c[n]);
				c[t] = r, c[n] = r, p = !0;
			}
			let r = a[e];
			for (let e = 0; e < r.length; e++) {
				let t = r[e];
				for (let i = e + 1; i < r.length; i++) {
					let e = r[i], a = f(t, e);
					for (let r of n) {
						let n = r.map.get(t), i = r.map.get(e);
						if (n === void 0 || i === void 0) continue;
						let o = f(n, i);
						for (let e of [u, d]) e.has(o) !== e.has(a) && (e.add(a), e.add(o), p = !0);
					}
				}
			}
			if (l.size === 0) continue;
			let o = a[e].filter((e) => !i[e]);
			for (let e = 0; e < o.length; e++) {
				let t = o[e];
				for (let r = e + 1; r < o.length; r++) {
					let e = o[r];
					for (let r of n) {
						let n = r.map.get(t), i = r.map.get(e);
						if (n === void 0 || i === void 0) continue;
						let a = l.get(f(n, i)) ?? 0, o = l.get(f(t, e)) ?? 0;
						a !== o && (l.set(f(t, e), Math.max(a, o)), l.set(f(n, i), Math.max(a, o)), p = !0);
					}
				}
			}
		}
	}
}
// src/layout/flow/arrangement.ts
var na = 1, ra = 3, ia = 0, aa = 2, oa = class {
	m;
	prm;
	P;
	M;
	pp;
	pm;
	layered;
	orient;
	ranks;
	active;
	rootIso;
	piece;
	pieces = [];
	pieceLined = [];
	memb;
	membId = 0;
	allListed = !1;
	names;
	withLabels = !1;
	oneRow = [];
	used = 0;
	pinSide;
	bandOf;
	rowHead;
	rowTail;
	rowsOfGroups;
	isoOf;
	pinsOf;
	columnLive;
	yDirty;
	xDirty;
	activeStamp = 0;
	leadOf;
	peers;
	copies;
	alike;
	piles;
	free;
	pilePairs;
	columns;
	columnPairs;
	constructor(e, t) {
		this.m = e, this.names = e, this.prm = t;
		let n = e.n;
		this.P = Array.from({ length: n }, () => []), this.M = Array.from({ length: n }, () => []), this.pp = new Int32Array(n), this.pm = new Int32Array(n), this.layered = new Uint8Array(n), this.orient = new Uint8Array(n), this.ranks = Array.from({ length: n }, () => []), this.active = new Uint8Array(n).fill(1), this.memb = new Int32Array(n), this.yDirty = new Uint8Array(n).fill(1), this.xDirty = new Uint8Array(n).fill(1), this.bandOf = new Int32Array(n), this.rowHead = new Uint8Array(n), this.rowTail = new Uint8Array(n), this.rowsOfGroups = new Uint8Array(n), this.isoOf = Array(n).fill(void 0);
		let r = Ln(e, t.likeStack > 0);
		this.leadOf = r.leadOf, this.peers = r.peers, this.copies = r.copies, this.alike = r.alike, this.piles = r.piles, this.free = r.free, this.pilePairs = r.pilePairs, this.columns = r.columns, this.columnPairs = r.columnPairs, this.columnLive = new Uint8Array(this.columns.length), this.pinSide = new Int8Array(n).fill(-1), this.pinsOf = Array(n).fill(void 0), this.placeOnBorders(), this.rootIso = new Uint8Array(n), this.piece = new Int32Array(n).fill(-1), this.cutPieces(), this.usePiece(0);
	}
	placeOnBorders() {
		let { m: e } = this, t = !1;
		for (let n = 1; n < e.n; n++) {
			if (!e.mounted[n]) continue;
			t = !0;
			let r = e.parent[n], i = 0, a = 0;
			for (let t of e.edges) t.kind === 0 && (t.v === n && !this.inside(t.u, r) && i++, t.u === n && !this.inside(t.v, r) && a++);
			this.pinSide[n] = +(a > i);
			let o = this.pinsOf[r] ?? [];
			o.push(n), this.pinsOf[r] = o;
		}
		for (let t of this.pinsOf) t?.sort((t, n) => e.flowIdx[t] - e.flowIdx[n] || t - n);
		if (!t || e.followers.size === 0) return;
		let n = new Uint8Array(e.n), r = (t) => {
			if (n[t]) return;
			n[t] = 1;
			let i = this.pinsOf[t];
			for (let n of e.followers.get(t) ?? []) {
				let e = this.pinsOf[n.target];
				if (n.written && i && e) {
					let t = /* @__PURE__ */ new Map();
					i.forEach((e, r) => {
						let i = n.map.get(e);
						i !== void 0 && t.set(i, r);
					}), e.sort((e, n) => (t.get(e) ?? i.length) - (t.get(n) ?? i.length));
				}
				r(n.target);
			}
		};
		for (let t of e.followers.keys()) e.isFollower[t] || r(t);
	}
	cutPieces() {
		let { m: e } = this, t = Xi(e.n, e.parent, e.edges, e.twinPairs), n = /* @__PURE__ */ new Map();
		for (let r of e.kids[0]) {
			let e = t[r];
			n.set(e, [...n.get(e) ?? [], r]);
		}
		let r = (t) => t.some((t) => e.connected[t]), i = (e) => r(e) ? e.length > 1 ? 0 : 1 : 2;
		this.pieces = [...n.values()].sort((t, n) => {
			let r = i(t), a = i(n);
			return r === a ? r < 2 ? t[0] - n[0] : e.ids[t[0]] < e.ids[n[0]] ? -1 : 1 : r - a;
		}), this.pieceLined = this.pieces.map(r), this.pieces.forEach((e, t) => {
			for (let n of e) this.piece[n] = t;
		});
		let a = this.pieces.map(() => []), o = this.pieces.map(() => []);
		for (let { u: t, v: n } of e.edges) a[this.pieceOf(t)].push(t), o[this.pieceOf(t)].push(n);
		this.oneRow = a.map((e, t) => {
			let n = new Set(o[t]), r = new Set(e.filter((e) => !n.has(e)));
			return new Set(e).size === e.length && n.size === e.length && r.size === 1;
		});
	}
	dirtyYGroup(e) {
		let t = this.m.parent, n = this.yDirty, r = this.xDirty;
		for (let i = e; i >= 0 && (!n[i] || !r[i]); i = t[i]) n[i] = 1, r[i] = 1;
	}
	setActive(e, t) {
		this.active[e] !== t && (this.active[e] = t, this.activeStamp++);
	}
	inside(e, t) {
		let n = this.m;
		return n.tin[t] <= n.tin[e] && n.tout[e] <= n.tout[t];
	}
	pinsOn(e, t) {
		return (this.pinsOf[e] ?? []).filter((e) => this.pinSide[e] === t && this.active[e]);
	}
	hasPin(e, t) {
		let n = this.pinsOf[e];
		if (!n) return !1;
		for (let e of n) if (this.pinSide[e] === t) return !0;
		return !1;
	}
	arranges(e) {
		return this.leadOf[e] === -1;
	}
	reindex(e) {
		let t = e;
		for (; this.leadOf[t] >= 0;) t = this.leadOf[t];
		this.index(t);
	}
	index(e) {
		let t = this.P[e], n = this.M[e], r = this.pinsOf[e];
		if (r) {
			let e = [], i = [], a = [], o = [];
			for (let t of r) {
				let n = this.pinSide[t];
				(n === 0 ? i : n === 1 ? a : n === 2 ? e : o).push(t);
			}
			let s = 0;
			for (let t of e) this.pp[t] = s++;
			for (let e of i) this.pp[e] = s++;
			for (let e of t) this.pp[e] = s++;
			for (let e of a) this.pp[e] = s++;
			for (let e of o) this.pp[e] = s++;
			s = 0;
			for (let e of o) this.pm[e] = s++;
			for (let e = i.length - 1; e >= 0; e--) this.pm[i[e]] = s++;
			for (let e of n) this.pm[e] = s++;
			for (let e = a.length - 1; e >= 0; e--) this.pm[a[e]] = s++;
			for (let t of e) this.pm[t] = s++;
		} else {
			for (let e = 0; e < t.length; e++) this.pp[t[e]] = e;
			for (let e = 0; e < n.length; e++) this.pm[n[e]] = e;
		}
		this.dirtyYGroup(e);
		let i = this.m.followers.get(e);
		if (i) for (let a of i) {
			let i = (e) => a.map.get(e);
			if (r) for (let e of r) {
				let t = a.map.get(e);
				t !== void 0 && this.pinSide[t] >= 0 && (this.pinSide[t] = this.pinSide[e]);
			}
			this.layered[a.target] = this.layered[e], this.orient[a.target] = this.orient[e];
			for (let e of t) {
				let t = i(e);
				this.bandOf[t] = this.bandOf[e], this.rowHead[t] = this.rowHead[e], this.rowTail[t] = this.rowTail[e];
			}
			this.rowsOfGroups[a.target] = this.rowsOfGroups[e], this.isoOf[a.target] = this.isoOf[e]?.map(i), this.ranks[a.target] = this.ranks[e].map((e) => e.map(i)), this.P[a.target] = t.map(i), this.M[a.target] = n.map(i), this.index(a.target);
		}
	}
	get asPlaced() {
		let { pp: e, pm: t, layered: n, orient: r, pinSide: i, bandOf: a, rowHead: o, rowTail: s } = this;
		return [
			e,
			t,
			n,
			r,
			i,
			a,
			o,
			s
		];
	}
	signature() {
		return this.asPlaced.map((e) => e.join()).join(";");
	}
	keep() {
		let e = (e) => e.map((e) => e.slice()), t = e(this.P), n = e(this.M), r = this.ranks.map(e), i = this.isoOf.map((e) => e?.slice()), a = [...this.asPlaced, this.rowsOfGroups], o = a.map((e) => e.slice());
		return () => {
			for (let a = 0; a < t.length; a++) this.P[a] = t[a].slice(), this.M[a] = n[a].slice(), this.ranks[a] = e(r[a]), this.isoOf[a] = i[a]?.slice();
			a.forEach((e, t) => {
				e.set(o[t]);
			}), this.yDirty.fill(1), this.xDirty.fill(1);
		};
	}
	rel(e, t) {
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? ia : na : this.pm[t] < this.pm[e] ? aa : ra;
	}
	unstacked() {
		if (this.alike.length === 0) return 0;
		let e = new Set(this.boxesOf(0)), t = 0;
		for (let [n, r] of this.alike) e.has(n) && e.has(r) && this.rel(n, r) !== na && t++;
		return t + this.crossed((t) => e.has(t));
	}
	inOrder(e, t) {
		let n = -1;
		for (let r of e) if (t(r)) {
			if (n >= 0 && this.rel(n, r) !== na) return !1;
			n = r;
		}
		return !0;
	}
	leftRing(e, t, n, r) {
		let i = e.length, a = [], o = new Int32Array(i), s = 0, c = (e, t) => {
			let n = a[e];
			n ? n.push(t) : a[e] = [t], o[t] = o[t] + 1, s++;
		};
		for (let [i, a] of t) {
			if (!n[i] || !n[a]) continue;
			let t = !1, o = !1;
			for (let n of e[i]) if (r(n)) {
				for (let i of e[a]) {
					if (!r(i)) continue;
					let e = this.rel(n, i);
					e === ia ? t = !0 : e === aa && (o = !0);
				}
				if (t && o) break;
			}
			t && c(i, a), o && c(a, i);
		}
		if (s < 2) return;
		let l = [];
		for (let e = 0; e < i; e++) o[e] === 0 && l.push(e);
		for (let e = 0; e < l.length; e++) for (let t of a[l[e]] ?? []) o[t] = o[t] - 1, o[t] === 0 && l.push(t);
		if (l.length === i) return;
		let u = new Uint8Array(i * i);
		for (let e = 0; e < i; e++) {
			let t = [...a[e] ?? []];
			for (; t.length > 0;) {
				let n = t.pop();
				if (!u[e * i + n]) {
					u[e * i + n] = 1;
					for (let e of a[n] ?? []) t.push(e);
				}
			}
		}
		return u;
	}
	crossed(e) {
		if (this.pilePairs.length === 0) return 0;
		let t = this.piles.map((t) => this.inOrder(t, e)), n = this.leftRing(this.piles, this.pilePairs, t, e);
		if (!n) return 0;
		let r = this.piles.length, i = 0;
		for (let [e, t] of this.pilePairs) n[e * r + t] && n[t * r + e] && i++;
		return i;
	}
	liveColumns(e) {
		let t = this.columnLive, n = !1;
		for (let r = 0; r < this.columns.length; r++) {
			let i = this.columns[r];
			t[r] = e(i.box) && this.inOrder(i.members, e) ? 1 : 0, t[r] && (n = !0);
		}
		if (!n || this.columnPairs.length === 0) return n;
		let r = this.leftRing(this.columns.map((e) => e.members), this.columnPairs, t, e);
		if (!r) return !0;
		let i = this.columns.length;
		n = !1;
		for (let e = 0; e < i; e++) r[e * i + e] && (t[e] = 0), t[e] && (n = !0);
		return n;
	}
	stackLike() {
		if (this.alike.length === 0) return !1;
		let e = this.m, t = new Set(this.boxesOf(0)), n = /* @__PURE__ */ new Map();
		for (let [e, r] of this.alike) {
			if (!t.has(e) || !t.has(r)) continue;
			let i = n.get(r);
			i ? i.push(e) : n.set(r, [e]);
		}
		let r = !1;
		for (let t of [...n.keys()].sort((e, t) => e - t)) {
			let i = n.get(t);
			if (i.every((e) => this.rel(e, t) === na)) continue;
			let a = e.parent[t];
			if (this.layered[a] || !this.arranges(a)) continue;
			let o = this.P[a], s = this.M[a], c = o.indexOf(t), l = s.indexOf(t);
			if (c < 0 || l < 0) continue;
			o.splice(c, 1), s.splice(l, 1);
			let u = 0, d = s.length;
			for (let e of i) u = Math.max(u, o.indexOf(e) + 1), d = Math.min(d, s.indexOf(e));
			o.splice(u, 0, t), s.splice(d, 0, t), this.reindex(a), r = !0;
		}
		return r;
	}
	stackRuns() {
		if (this.piles.length === 0) return !1;
		let e = this.m, t = new Set(this.boxesOf(0)), n = (e) => t.has(e), r = /* @__PURE__ */ new Set(), i = this.piles.length, a = this.piles.map((e) => this.inOrder(e, n)), o = this.leftRing(this.piles, this.pilePairs, a, n);
		for (let e = 0; e < i; e++) (!a[e] || o?.[e * i + e]) && r.add(e);
		let s = !1;
		for (let t of [...r].sort((e, t) => e - t)) {
			let r = this.piles[t].filter(n), i = e.parent[r[0]];
			if (r.length < 2 || this.layered[i] || !this.arranges(i)) continue;
			let a = new Set(r), o = r[0];
			for (let [e, t] of [[this.P[i], r], [this.M[i], [...r].reverse()]]) {
				let n = 0;
				for (let t of e) {
					if (t === o) break;
					a.has(t) || n++;
				}
				let r = e.filter((e) => !a.has(e));
				r.splice(n, 0, ...t), e.length = 0, e.push(...r);
			}
			this.reindex(i), s = !0;
		}
		return s;
	}
	setLayered(e) {
		let t = this.ranks[e], n = this.orient[e];
		for (let e of t) for (let t of e) this.bandOf[t] = 0, this.rowHead[t] = 0, this.rowTail[t] = 0;
		let r;
		if (n === 1) r = vr(t);
		else {
			let e = gr(t, n);
			if (e.length > 1) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let e of n) for (let n of e) this.bandOf[n] = t;
				for (let e of n[0]) this.rowHead[e] = 1;
				for (let e of n[n.length - 1]) this.rowTail[e] = 1;
			}
			r = _r(e);
		}
		let i = this.isoOf[e];
		this.P[e] = i ? [...r.P, ...i] : r.P, this.M[e] = i ? [...i, ...r.M] : r.M, this.reindex(e);
	}
	usePiece(e) {
		for (let t of this.m.kids[0]) {
			let n = this.piece[t] === e;
			this.rootIso[t] = +!n, this.setActive(t, +!!n);
		}
		this.dirtyYGroup(0), this.used = e;
	}
	pieceOf(e) {
		if (e === 0) return this.used;
		let t = e;
		for (; this.m.parent[t] > 0;) t = this.m.parent[t];
		return this.piece[t];
	}
	anyInUse(e) {
		return e.some(([e]) => this.pieceOf(e) === this.used);
	}
	isRow(e) {
		let { m: t } = this;
		if (!this.oneRow[this.pieceOf(e)] || this.alike.some(([n]) => t.parent[n] === e)) return !1;
		let n = new Set(this.coreKids(e).filter((e) => t.connected[e]));
		return t.edges.filter((t) => t.lca === e && t.cu !== t.cv && n.has(t.cu)).length === n.size - 1;
	}
	coreKids(e) {
		let t = this.kidsOf(e);
		return this.pinsOf[e] ? t.filter((e) => this.pinSide[e] < 0) : t;
	}
	kidsOf(e) {
		let t = this.m.kids[e];
		return e === 0 ? t.filter((e) => !this.rootIso[e]) : t;
	}
	setMembers(e) {
		this.allListed = !1, this.membId++;
		for (let t of e) this.memb[t] = this.membId;
	}
	has(e) {
		return this.memb[e] === this.membId;
	}
	boxesOf(e) {
		let t = this.m, n = [], r = [e];
		for (; r.length > 0;) {
			let e = r.pop();
			if (n.push(e), t.isGroup[e]) for (let n of t.kids[e]) this.active[n] && r.push(n);
		}
		return n;
	}
	isTurn(e) {
		let { eLca: t, eCu: n, eCv: r } = this.m, i = t[e], a = n[e], o = r[e];
		return this.layered[i] === 1 && this.orient[i] >= 2 && this.bandOf[o] === this.bandOf[a] + 1 && this.rowTail[a] === 1 && this.rowHead[o] === 1;
	}
	variants(e) {
		return !this.arranges(e) || this.rowsOfGroups[e] || this.orient[e] >= 2 ? [-1] : this.layered[e] && this.mayTurn(e) ? [0, 1] : [-1];
	}
	mayTurn(e) {
		return this.m.kids[e].length > 1 && !this.isRow(e);
	}
	setVariant(e, t) {
		t < 0 || this.orient[e] === t || (this.orient[e] = t, this.setLayered(e));
	}
	takeOut(e, t) {
		let n = this.P[e], r = this.M[e], i = n.indexOf(t), a = r.indexOf(t);
		return n.splice(i, 1), r.splice(a, 1), {
			i,
			j: a,
			v: this.layered[t] ? this.orient[t] : -1
		};
	}
	putAt(e, t, { i: n, j: r, v: i }) {
		this.setVariant(t, i), this.P[e].splice(n, 0, t), this.M[e].splice(r, 0, t), this.reindex(e);
	}
}, sa = 1, ca = 3, la = 0, ua = jn, da = An, fa = Mn, pa = 32, ma = 44, ha = Nn, ga = 2, _a = 24, va = 8, ya = class extends oa {
	verifyCaches;
	sweepTurnMark;
	sweepStamp = 0;
	lean = !1;
	copyMaps;
	curHasSweepTurn = !1;
	lastSolveFast = !1;
	lastCostValid = !1;
	constructor(e, t, n) {
		super(e, t), this.verifyCaches = n, this.sweepTurnMark = new Int32Array(Math.max(1, e.edges.length));
	}
	alikePairs(e, t) {
		let n = this.m, r = [];
		for (let i = e; i > 0; i = n.parent[i]) {
			let a = this.peers.get(i);
			if (!a) continue;
			let o = [];
			for (let e = t; e !== i; e = n.parent[e]) o.push(e);
			o.reverse();
			for (let t of a) {
				let n = t.to, a = i === e ? t.box : -1, s = -1;
				for (let t of o) {
					let r = n?.get(t);
					if (r === void 0) {
						s = -1;
						break;
					}
					t === e && (a = r), s = r, n = this.peers.get(t)?.find((e) => e.box === r)?.to;
				}
				a > 0 && s > 0 && this.has(a) && this.has(s) && r.push([a, s]);
			}
		}
		return r;
	}
	renderedSpanX(e, t, n) {
		let r = this.pinsOf[e], i = [], a = [];
		if (r && e > 0) for (let e of r) {
			if (!this.active[e]) continue;
			let t = this.pinSide[e];
			t === 0 ? i.push(e) : t === 1 && a.push(e);
		}
		let o = t[e], s = n[e], c = o, l = s;
		if (i.length > 0) {
			let e = t[i[0]];
			for (let n = 1; n < i.length; n++) {
				let r = t[i[n]];
				r < e && (e = r);
			}
			c = e + da / 2;
		}
		if (a.length > 0) {
			let e = t[a[0]];
			for (let n = 1; n < a.length; n++) {
				let r = t[a[n]];
				r > e && (e = r);
			}
			l = e + da / 2;
		}
		let u = e === 0 ? 0 : this.names.minW[e];
		if (l - c < u) {
			let e = s - (a.length > 0 ? ha : 0);
			if (a.length > 0 && l < e && (l = Math.min(e, c + u)), l - c < u && i.length > 0) {
				let e = o + ha;
				c = Math.max(e, l - u);
			}
		}
		return {
			l: c,
			r: l,
			lefts: i,
			rights: a
		};
	}
	columnRep(e) {
		if (this.columns.length === 0 || !this.liveColumns((e) => this.has(e))) return e;
		let t = 2 * this.m.n, n = new Int32Array(t);
		for (let r = 0; r < t; r++) n[r] = e ? e[r] : r;
		let r = (e) => {
			let t = e;
			for (; n[t] !== t;) t = n[t];
			return t;
		};
		for (let e = 0; e < this.columns.length; e++) {
			if (!this.columnLive[e]) continue;
			let t = this.columns[e].vars;
			for (let e = 0; e < t.length; e += 2) {
				let i = t[e], a = t[e + 1];
				if (!this.has(i >> 1) || !this.has(a >> 1)) continue;
				let o = r(i), s = r(a);
				o !== s && (n[s] = o);
			}
		}
		for (let e = 0; e < t; e++) n[e] = r(e);
		return n;
	}
	textsPast(e) {
		return this.withLabels ? this.names.over[e] : 0;
	}
	gapX(e, t, n) {
		let r = this.m;
		if (r.isGroup[t] || r.isGroup[n]) return r.boxLinked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapLinked : Math.max(this.prm.gapBox, this.textsPast(t) + this.textsPast(n) + _a);
		let i = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
		if (!this.withLabels) return i;
		let a = this.textsPast(t) + this.textsPast(n) + _a;
		return Math.max(i, a, this.names.labelNeed.get(t < n ? t * r.n + n : n * r.n + t) ?? 0);
	}
	gapY(e, t, n) {
		let r = this.m;
		if (r.isGroup[t] || r.isGroup[n]) return r.boxLinked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapLinked : this.prm.gapBox;
		let i = t < n ? t * r.n + n : n * r.n + t, a = (this.layered[e] ? this.orient[e] === 1 || this.bandOf[t] !== this.bandOf[n] : r.linked.has(i)) ? this.prm.gapFlowY : this.prm.gapPeerY;
		return this.withLabels ? Math.max(a, this.names.stopsNeed.get(i) ?? 0) : a;
	}
	shareRules(e) {
		let t = this.copyMaps;
		if (!t || t.length === 0 || this.lean) return;
		let n = 2 * this.m.n, r = e.tail.length, i = /* @__PURE__ */ new Map();
		for (let t = 0; t < r; t++) {
			if (e.soft[t]) continue;
			let r = e.tail[t] * n + e.head[t], a = e.len[t];
			a > (i.get(r) ?? -1e400) && i.set(r, a);
		}
		for (let r = 0; r < e.tail.length; r++) {
			if (e.soft[r]) continue;
			let a = e.tail[r], o = e.head[r], s = e.len[r];
			for (let r of t) {
				let t = r.get(a >> 1), c = r.get(o >> 1);
				if (t === void 0 || c === void 0) continue;
				let l = 2 * t + (a & 1), u = 2 * c + (o & 1), d = l * n + u;
				(i.get(d) ?? -1e400) >= s || (i.set(d, s), e.tail.push(l), e.head.push(u), e.len.push(s), e.nearBorder.push(0), e.extent.push(0), e.soft.push(0));
			}
		}
		if (e.tail.length === r) return;
		let a = new Int32Array(n), o = [], s = 0, c = new Uint8Array(n);
		for (let t = 0; t < e.tail.length; t++) {
			if (e.soft[t]) continue;
			let n = e.tail[t], r = e.head[t];
			if (n === r) continue;
			a[r] = a[r] + 1;
			let i = o[n];
			i ? i.push(r) : o[n] = [r], c[n] || (c[n] = 1, s++), c[r] || (c[r] = 1, s++);
		}
		let l = [];
		for (let e = 0; e < n; e++) c[e] && a[e] === 0 && l.push(e);
		for (let e = 0; e < l.length; e++) for (let t of o[l[e]] ?? []) a[t] = a[t] - 1, a[t] === 0 && l.push(t);
		l.length !== s && (e.tail.length = r, e.head.length = r, e.len.length = r, e.nearBorder.length = r, e.extent.length = r, e.soft.length = r);
	}
	consX(e, t) {
		let n = this.m, r = {
			tail: [],
			head: [],
			len: [],
			nearBorder: [],
			extent: [],
			soft: []
		}, i = this.lean, a = (e, t, n, a = 0, o = 0) => {
			r.tail.push(e), r.head.push(t), r.len.push(n), i || (r.nearBorder.push(a), r.extent.push(o), r.soft.push(0));
		};
		for (let r of e) {
			if (!n.isGroup[r]) continue;
			let e = r === 0 ? 0 : fa, i = [];
			for (let e of n.kids[r]) this.active[e] && i.push(e);
			let o = r === 0 ? 0 : Math.max(this.withLabels ? this.names.minW[r] : 0, i.length === 0 ? pn.width + 2 * fa : 0), s = this.withLabels && this.hasPin(r, 0) ? ha : 0, c = this.withLabels && this.hasPin(r, 1) ? ha : 0, l = !!(this.withLabels && t?.has(r)), u = -1, d = -1;
			if (l) {
				let e = this.pinsOf[r];
				if (e) for (let t of e) {
					if (!this.active[t]) continue;
					let e = this.pinSide[t];
					e === 0 && u < 0 ? u = t : e === 1 && d < 0 && (d = t);
				}
			}
			a(2 * r, 2 * r + 1, o > 0 ? o + s + c : 0, 0, 1);
			for (let t of i) {
				let i = r === 0 ? this.textsPast(t) : Math.max(e, this.textsPast(t) + va);
				a(2 * r, 2 * t, i, 1), n.isGroup[t] ? a(2 * t + 1, 2 * r + 1, e) : a(2 * t, 2 * r + 1, da + i);
				let o = this.pinSide[t];
				if (this.withLabels && o >= 2) {
					let n = o === 2 ? this.names.titleEnd[r] + pa - ma : 0, i = Math.max(ma, ma + n), f = s + i - da / 2;
					f > e && a(2 * r, 2 * t, f);
					let p = c + ma + da / 2;
					p > da + e && a(2 * t, 2 * r + 1, p), l && (u >= 0 && a(2 * u, 2 * t, i), d >= 0 && a(2 * t, 2 * d, ma));
				}
			}
			for (let e = 0; e < i.length; e++) for (let t = e + 1; t < i.length; t++) {
				let o = i[e], s = i[t], c = this.rel(o, s);
				c === la ? n.isGroup[o] ? a(2 * o + 1, 2 * s, this.gapX(r, o, s)) : a(2 * o, 2 * s, da + this.gapX(r, o, s)) : c === ga && (n.isGroup[s] ? a(2 * s + 1, 2 * o, this.gapX(r, o, s)) : a(2 * s, 2 * o, da + this.gapX(r, o, s)));
			}
		}
		return r;
	}
	consY(e, t, n) {
		let r = this.m, i = {
			tail: [],
			head: [],
			len: [],
			nearBorder: [],
			extent: [],
			soft: []
		}, a = this.lean, o = (e, t, n, r = 0, o = 0) => {
			i.tail.push(e), i.head.push(t), i.len.push(n), a || (i.nearBorder.push(r), i.extent.push(o), i.soft.push(0));
		};
		for (let i of e) {
			if (!r.isGroup[i]) continue;
			let e = i === 0 ? 0 : fa, a = 18;
			if (i === 0) a = 0;
			else if (this.withLabels) {
				let { l: e, r: o } = this.renderedSpanX(i, t, n), s = o - e;
				if (a = xn(this.names.labels[i], s, r.hasIcon[i] === 1), r.inLike[i] && this.peers.has(i)) {
					let e = /* @__PURE__ */ new Set([i]), t = [i];
					for (let n = 0; n < t.length; n++) for (let i of this.peers.get(t[n]) ?? []) {
						if (!i.written || e.has(i.box) || !this.has(i.box)) continue;
						e.add(i.box), t.push(i.box);
						let n = xn(this.names.labels[i.box], s, r.hasIcon[i.box] === 1);
						n > a && (a = n);
					}
				}
			}
			let s = [];
			for (let e of r.kids[i]) this.active[e] && s.push(e);
			let c = i === 0 ? 0 : s.length === 0 ? a + 2 * fa + pn.height : 0;
			o(2 * i, 2 * i + 1, c, 0, 1);
			for (let t of s) o(2 * i, 2 * t, e + a + r.loop[t], 1), r.isGroup[t] ? o(2 * t + 1, 2 * i + 1, e) : o(2 * t, 2 * i + 1, ua + e);
			for (let e = 0; e < s.length; e++) for (let t = e + 1; t < s.length; t++) {
				let n = s[e], a = s[t], c = this.rel(n, a);
				if (c === sa) {
					let e = this.gapY(i, n, a) + r.loop[a];
					r.isGroup[n] ? o(2 * n + 1, 2 * a, e) : o(2 * n, 2 * a, ua + e);
				} else if (c === ca) {
					let e = this.gapY(i, n, a) + r.loop[n];
					r.isGroup[a] ? o(2 * a + 1, 2 * n, e) : o(2 * a, 2 * n, ua + e);
				}
			}
		}
		return this.withLabels && this.shareRules(i), i;
	}
	rulesX(e, t, n, r) {
		let i = this.m, a = this.consX(t, n), o = this.lean, s = (e, t, n) => {
			a.tail.push(e), a.head.push(t), a.len.push(n), o || (a.nearBorder.push(0), a.extent.push(0), a.soft.push(0));
		}, c = [], l = [], u = [], d = this.prm.ahead > 0, f = ++this.sweepStamp, p = !1;
		this.lastSolveFast = !1, this.lastCostValid = !1, this.setMembers(t);
		let m = i.rulesEdges[e];
		for (let e = 0; e < m.length; e++) {
			let t = m[e], n = i.edges[t];
			if (!this.has(n.u) || !this.has(n.v)) continue;
			let r = this.rel(n.cu, n.cv);
			if (r !== sa && r !== ca) continue;
			if (this.withLabels) {
				let e = r === sa ? n.v : n.u, t = r === sa ? n.cv : n.cu;
				for (let n = t === e ? 0 : i.parent[e]; n > 0; n = i.parent[n]) {
					let r = this.names.titleEnd[n] + 10 - da / 2 + (this.hasPin(n, 0) ? ha : 0);
					if (r > fa) {
						s(2 * n, 2 * e, r);
						for (let [t, i] of this.alikePairs(n, e)) s(2 * t, 2 * i, r);
					}
					if (n === t) break;
				}
			}
			let a = n.lca;
			this.layered[a] && this.orient[a] >= 2 && this.bandOf[n.cv] > this.bandOf[n.cu] ? this.isTurn(t) && (this.sweepTurnMark[t] = f, p = !0) : n.kind === 0 ? (d && !n.work ? l : c).push(t) : n.kind !== 1 && !this.free[t] && u.push(t);
		}
		this.curHasSweepTurn = p;
		for (let e of l) c.push(e);
		for (let e of u) c.push(e);
		this.withLabels && this.shareRules(a);
		let h = 2 * i.n, g = a.tail.length, _ = (e) => r ? r[e] : e, v = new Int32Array(h + 1), y = new Int32Array(h);
		for (let e = 0; e < g; e++) {
			let t = _(a.tail[e]), n = _(a.head[e]);
			t !== n && (v[t + 1] = v[t + 1] + 1, y[n] = y[n] + 1);
		}
		for (let e = 0; e < h; e++) v[e + 1] = v[e + 1] + v[e];
		let b = new Int32Array(v[h]);
		{
			let e = v.slice(0, h);
			for (let t = 0; t < g; t++) {
				let n = _(a.tail[t]);
				n !== _(a.head[t]) && (b[e[n]] = t, e[n] = e[n] + 1);
			}
		}
		let x = new Float64Array(h);
		{
			let e = [];
			for (let n of t) r && r[2 * n] !== 2 * n || y[2 * n] !== 0 || e.push(2 * n), i.isGroup[n] && (!r || r[2 * n + 1] === 2 * n + 1) && y[2 * n + 1] === 0 && e.push(2 * n + 1);
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let t = v[n]; t < v[n + 1]; t++) {
					let r = b[t], i = _(a.head[r]), o = x[n] + a.len[r];
					o > x[i] && (x[i] = o), y[i] = y[i] - 1, y[i] === 0 && e.push(i);
				}
			}
		}
		let S = !this.withLabels && this.columns.length > 0 && this.liveColumns((e) => this.has(e));
		if (c.length > 0 || S) {
			let t = [], n = new Int32Array(h), l = 0, u = [], f = (e, r) => {
				l++, u.length = 0, u.push(e), n[e] = l;
				let i = x[r];
				for (; u.length > 0;) {
					let e = u.pop();
					for (let t = v[e]; t < v[e + 1]; t++) {
						let e = _(a.head[b[t]]);
						if (e === r) return !0;
						n[e] !== l && (n[e] = l, x[e] <= i && u.push(e));
					}
					let o = t[e];
					if (o) for (let e = 0; e < o.length; e += 2) {
						let t = o[e];
						if (t === r) return !0;
						n[t] !== l && (n[t] = l, x[t] <= i && u.push(t));
					}
				}
				return !1;
			}, p = (e, n = 1e400) => {
				let r = [e], i = n;
				for (; r.length > 0;) {
					if (--i < 0) return i;
					let e = r.pop(), n = x[e];
					for (let t = v[e]; t < v[e + 1]; t++) {
						let e = b[t], i = _(a.head[e]);
						x[i] < n + a.len[e] && (x[i] = n + a.len[e], r.push(i));
					}
					let o = t[e];
					if (o) for (let e = 0; e < o.length; e += 2) {
						let t = o[e], i = n + o[e + 1];
						x[t] < i && (x[t] = i, r.push(t));
					}
				}
				return i;
			};
			if (S) {
				let n = [];
				for (let e = 0; e < this.columns.length; e++) {
					if (!this.columnLive[e]) continue;
					let r = this.columns[e].vars;
					for (let e = 0; e < r.length; e += 2) {
						let i = r[e], a = r[e + 1];
						if (this.has(i >> 1) && this.has(a >> 1)) {
							n.push(i, a);
							for (let [e, n] of [[i, a], [a, i]]) {
								let r = t[e];
								r ? r.push(n, 0) : t[e] = [n, 0];
							}
						}
					}
				}
				let r = x.slice(), a = 4 * (h + 1) * (h + n.length + 1);
				for (let e = 0; e < n.length && a >= 0; e += 2) {
					let t = n[e], r = n[e + 1];
					x[t] < x[r] ? (x[t] = x[r], a = p(t, a)) : x[r] < x[t] && (x[r] = x[t], a = p(r, a));
				}
				if (a < 0) {
					if (this.verifyCaches) throw Error(`the columns of ${i.ids[e] || "the root"} turn in a circle`);
					x.set(r), t.length = 0;
				}
			}
			let m = r ? 4 * (h + 1) * (h + a.tail.length + 1) : 1e400;
			for (let e of c) {
				let n = i.edges[e], r = _(2 * n.u), c = _(2 * n.v);
				if (r === c || x[c] <= x[r] && f(c, r)) continue;
				let l = d && n.work && this.rel(n.cu, n.cv) === ca ? da + this.prm.gapFlowX : 0;
				s(2 * n.u, 2 * n.v, l), o || (a.soft[a.soft.length - 1] = 1);
				let u = t[r];
				if (u || (u = [], t[r] = u), u.push(c, l), x[c] < x[r] + l && (x[c] = x[r] + l, m = p(c, m), m < 0)) return {
					cons: a,
					x,
					circle: !0
				};
			}
		}
		return {
			cons: a,
			x
		};
	}
	longest(e) {
		let t = 2 * this.m.n, n = new Float64Array(t), r = e.tail.length, i = new Int32Array(t + 1), a = new Int32Array(t);
		for (let t = 0; t < r; t++) i[e.tail[t] + 1] = i[e.tail[t] + 1] + 1, a[e.head[t]] = a[e.head[t]] + 1;
		for (let e = 0; e < t; e++) i[e + 1] = i[e + 1] + i[e];
		let o = new Int32Array(r), s = i.slice(0, t);
		for (let t = 0; t < r; t++) {
			let n = e.tail[t];
			o[s[n]] = t, s[n] = s[n] + 1;
		}
		let c = [];
		for (let t = 0; t < r; t++) {
			let n = e.tail[t];
			a[n] === 0 && s[n] > 0 && (c.push(n), s[n] = -1);
		}
		for (let t = 0; t < c.length; t++) {
			let r = c[t];
			for (let t = i[r]; t < i[r + 1]; t++) {
				let i = o[t], s = e.head[i], l = n[r] + e.len[i];
				l > n[s] && (n[s] = l), a[s] = a[s] - 1, a[s] === 0 && c.push(s);
			}
		}
		return n;
	}
}, ba = 50, xa = jn, Sa = An, Ca = 48, wa = Mn, Ta = class extends ya {
	gx;
	gr;
	gy;
	gb;
	intGapY;
	fastX;
	yH;
	yRel;
	yOrdBuf;
	xW;
	xRel;
	xHasIn;
	xEdgeH;
	xEdgeL;
	vOwner;
	vStart;
	vEnd;
	listBuf;
	boxSt;
	listLen = 0;
	flowBuf;
	tripBuf;
	stillBuf;
	rxX;
	rxMark;
	rxReachStamp = 0;
	rxSt;
	rxInSt;
	rxRaiseStamp = 0;
	rxExtraHead;
	rxExtraMark;
	rxExtraTo;
	rxExtraLen;
	rxExtraNext;
	rxExtraStamp = 0;
	nodesBuf;
	byYId;
	byYTop;
	byYLeft;
	byXId;
	byXLeft;
	byXTop;
	nNodes = 0;
	nodeYLo;
	nodeYHi;
	nodeXLo;
	nodeXHi;
	lastSolveS = -1;
	lastSolveLen = -1;
	filledStamp = -1;
	listNodes = 0;
	emptyBuf;
	nEmpty = 0;
	nodeIndexDirty = !1;
	pendingRebuild = !1;
	pendingNN = 0;
	pendingStamp = 0;
	pendingSortY = !1;
	pendingSortX = !1;
	nodeMark;
	nodeStamp = 0;
	evals = 0;
	constructor(e, t, n) {
		super(e, t, n?.verifyCaches === !0);
		let r = e.n, i = 2 * r;
		this.gx = new Float64Array(r), this.gr = new Float64Array(r), this.gy = new Float64Array(r), this.gb = new Float64Array(r), this.intGapY = n?.intGapY !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowY) && Number.isInteger(t.gapPeerY);
		let a = Math.min(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX), o = Math.max(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX);
		this.fastX = n?.fastX !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowX) && Number.isInteger(t.gapPeerX) && a >= 0 && Sa + a >= o, this.yH = new Float64Array(r), this.yRel = new Float64Array(r), this.yOrdBuf = new Int32Array(r), this.xW = new Float64Array(r), this.xRel = new Float64Array(r), this.xHasIn = new Uint8Array(r), this.xEdgeH = Array(r).fill(void 0), this.xEdgeL = Array(r).fill(void 0), this.vOwner = new Int32Array(i), this.vStart = new Int32Array(i), this.vEnd = new Int32Array(i);
		for (let t = 0; t < r; t++) e.isGroup[t] ? (this.vOwner[2 * t] = t, t > 0 && (this.vOwner[2 * t + 1] = e.parent[t])) : this.vOwner[2 * t] = e.parent[t];
		this.listBuf = new Int32Array(r), this.boxSt = new Int32Array(r), this.emptyBuf = new Int32Array(r);
		let s = Math.max(1, e.edges.length);
		this.flowBuf = new Int32Array(s), this.tripBuf = new Int32Array(s), this.stillBuf = new Int32Array(s), this.rxX = new Float64Array(i), this.rxMark = new Int32Array(i), this.rxSt = new Int32Array(i), this.rxInSt = new Int32Array(i), this.rxExtraHead = new Int32Array(i), this.rxExtraMark = new Int32Array(i);
		let c = this.columns.reduce((e, t) => e + t.vars.length, 0);
		this.rxExtraTo = new Int32Array(s + c), this.rxExtraLen = new Float64Array(s + c), this.rxExtraNext = new Int32Array(s + c), this.nodeMark = new Int32Array(r), this.nodesBuf = new Int32Array(r), this.byYId = new Int32Array(r), this.byYTop = new Float64Array(r), this.byYLeft = new Float64Array(r), this.byXId = new Int32Array(r), this.byXLeft = new Float64Array(r), this.byXTop = new Float64Array(r), this.nodeYLo = new Int32Array(r), this.nodeYHi = new Int32Array(r), this.nodeXLo = new Int32Array(r), this.nodeXHi = new Int32Array(r);
	}
	ensureXCap(e, t) {
		let n = this.xEdgeH[e];
		if (n && n.length >= t) return;
		let r = n ? n.length * 2 : 16;
		for (; r < t;) r *= 2;
		this.xEdgeH[e] = new Int32Array(r), this.xEdgeL[e] = new Float64Array(r);
	}
	updateX(e) {
		let t = this.m, n = t.kids[e], r = this.active, i = t.isGroup, a = this.xDirty;
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			r[t] && i[t] && a[t] && this.updateX(t);
		}
		let o = this.yOrdBuf, s = this.pp, c = 0;
		for (let e = n.length - 1; e >= 0; e--) {
			let t = n[e];
			if (!r[t]) continue;
			let i = s[t], a = c - 1;
			for (; a >= 0 && s[o[a]] > i;) o[a + 1] = o[a], a--;
			o[a + 1] = t, c++;
		}
		let l = e === 0 ? 0 : wa, u = this.xW, d = this.vStart, f = this.vEnd, p = 2 * e, m = p + 1;
		if (c === 0) {
			let t = e === 0 ? 0 : pn.width + 2 * wa;
			u[e] = t, d[p] = 0, t > 0 ? (this.ensureXCap(e, 1), this.xEdgeH[e][0] = m, this.xEdgeL[e][0] = t, f[p] = 1) : f[p] = 0, a[e] = 0;
			return;
		}
		this.ensureXCap(e, (c * (c - 1) >> 1) + 2 * c);
		let h = this.xEdgeH[e], g = this.xEdgeL[e], _ = 0, v = this.xRel, y = this.xHasIn;
		for (let e = 0; e < c; e++) v[o[e]] = l, y[e] = 0;
		let b = this.pm, x = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX, S = this.prm.gapBox, C = this.prm.gapLinked, w = t.boxLinked, T = t.n, E = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = v[t] + (n ? u[t] : Sa), a = r + l;
			a > E && (E = a);
			let s = n ? 2 * t + 1 : 2 * t, p = _;
			d[s] = p;
			let D = b[t], O = 0x7fffffff;
			for (let a = e + 1; a < c; a++) {
				let e = o[a], s = b[e];
				if (D >= s || s > O) continue;
				O = s, y[a] = 1;
				let c = n || i[e] ? w.has(t < e ? t * T + e : e * T + t) ? C : S : x;
				h[_] = 2 * e, g[_] = n ? c : Sa + c, _++;
				let l = r + c;
				l > v[e] && (v[e] = l);
			}
			_ === p && (h[_] = m, g[_] = n ? l : Sa + l, _++), f[s] = _;
		}
		d[p] = _;
		for (let e = 0; e < c; e++) y[e] || (h[_] = 2 * o[e], g[_] = l, _++);
		f[p] = _, u[e] = E, a[e] = 0;
	}
	fillBoxes(e) {
		let t = this.m, n = t.isGroup, r = t.kids, i = this.active, a = this.listBuf, o = this.boxSt, s = this.memb;
		if (this.lastSolveFast && e === this.lastSolveS && this.filledStamp === this.activeStamp) return this.verifyCaches && this.verifyBoxes(e), !0;
		let c = ++this.membId, l = this.lastSolveFast && e === this.lastSolveS, u = this.lastSolveLen, d = this.emptyBuf, f = 0, p = 0, m = 0, h = 0;
		for (o[m++] = e; m > 0;) {
			let t = o[--m];
			if (l && (h >= u || a[h] !== t) && (l = !1), a[h++] = t, s[t] = c, n[t]) {
				let n = r[t], a = m;
				for (let e = 0; e < n.length; e++) {
					let t = n[e];
					i[t] && (o[m++] = t);
				}
				m === a && t !== e && (d[f++] = t);
			} else p++;
		}
		return h !== u && (l = !1), this.listLen = h, this.listNodes = p, this.nEmpty = f, this.allListed = h === t.tout[e] - t.tin[e] + 1 >> 1, this.filledStamp = this.activeStamp, l;
	}
	verifyBoxes(e) {
		let t = this.m, n = this.boxesOf(e), r = n.filter((e) => !t.isGroup[e]).length, i = n.filter((n) => n !== e && t.isGroup[n] && !t.kids[n].some((e) => this.active[e])), a = Array.from(this.listBuf.subarray(0, this.listLen)), o = Array.from(this.emptyBuf.subarray(0, this.nEmpty));
		if (a.length !== n.length || a.some((e, t) => e !== n[t] || this.memb[e] !== this.membId) || r !== this.listNodes || this.allListed !== (n.length === t.tout[e] - t.tin[e] + 1 >> 1) || o.length !== i.length || o.some((e, t) => e !== i[t])) throw Error(`fillBoxes kept the boxes of ${t.ids[e] || "the root"} after they changed`);
	}
	rulesXFast(e, t) {
		let n = this.m, r = n.isGroup, i = n.parent, a = this.listBuf, o = this.rxX;
		this.xDirty[e] && this.updateX(e);
		let s = this.xW, c = this.xRel;
		o[2 * e] = 0, o[2 * e + 1] = s[e];
		for (let e = 1; e < t; e++) {
			let t = a[e], n = o[2 * i[t]] + c[t];
			o[2 * t] = n, r[t] && (o[2 * t + 1] = n + s[t]);
		}
		let l = 0, u = 0;
		if (this.columns.length > 0 && (l = ++this.rxExtraStamp, u = this.tieColumns(e, o, l), u < 0)) {
			for (let e = 1; e < t; e++) {
				let t = a[e], n = o[2 * i[t]] + c[t];
				o[2 * t] = n, r[t] && (o[2 * t + 1] = n + s[t]);
			}
			o[2 * e + 1] = s[e], l = ++this.rxExtraStamp, u = 0;
		}
		let d = ++this.sweepStamp, f = !1, p = this.sweepTurnMark, m = n.rulesEdges[e], h = n.eU, g = n.eV, _ = n.eCu, v = n.eCv, y = n.eLca, b = n.eKind, x = this.memb, S = this.membId, C = this.pp, w = this.pm, T = this.layered, E = this.orient, D = this.bandOf, O = this.rowTail, k = this.rowHead, A = this.free, j = this.flowBuf, M = this.tripBuf, N = this.stillBuf, P = n.eWork, F = this.prm.ahead > 0, I = Sa + this.prm.gapFlowX, ee = 0, te = 0, ne = 0, re = !1, L = this.allListed;
		for (let e = 0; e < m.length; e++) {
			let t = m[e], n = _[t], r = v[t];
			if (C[n] < C[r] ? w[n] < w[r] : w[r] < w[n]) continue;
			let i = h[t], a = g[t];
			if (!L && (x[i] !== S || x[a] !== S)) continue;
			let s = y[t];
			if (T[s] && E[s] >= 2 && D[r] > D[n]) D[r] === D[n] + 1 && O[n] === 1 && k[r] === 1 && (p[t] = d, f = !0);
			else {
				let e = b[t];
				if (e === 0) {
					let e = o[2 * i];
					F && P[t] === 0 ? M[te++] = t : (j[ee++] = t, F && C[r] < C[n] && (e += I)), o[2 * a] < e && (re = !0);
				} else if (e !== 1 && !A[t]) {
					N[ne++] = t;
					let e = o[2 * i];
					F && P[t] === 1 && C[r] < C[n] && (e += I), o[2 * a] < e && (re = !0);
				}
			}
		}
		if (this.curHasSweepTurn = f, !re) return o;
		for (let e = 0; e < te; e++) j[ee++] = M[e];
		for (let e = 0; e < ne; e++) j[ee++] = N[e];
		l === 0 && (l = ++this.rxExtraStamp);
		for (let t = 0; t < ee; t++) {
			let n = j[t], r = 2 * h[n], i = 2 * g[n], a = C[v[n]] < C[_[n]], s = F && P[n] === 1 && a ? I : 0;
			o[i] <= o[r] && this.leadsTo(i, r, e, l) || (this.addRule(u++, r, i, s, l), o[i] < o[r] + s && (o[i] = o[r] + s, this.raise(i, e, l)));
		}
		return o;
	}
	addRule(e, t, n, r, i) {
		this.rxExtraTo[e] = n, this.rxExtraLen[e] = r, this.rxExtraNext[e] = this.rxExtraMark[t] === i ? this.rxExtraHead[t] : -1, this.rxExtraMark[t] = i, this.rxExtraHead[t] = e;
	}
	leadsTo(e, t, n, r) {
		let { rxX: i, rxMark: a, rxSt: o, xEdgeH: s, vOwner: c, vStart: l, vEnd: u } = this, { rxExtraHead: d, rxExtraMark: f, rxExtraTo: p, rxExtraNext: m } = this, h = ++this.rxReachStamp, g = i[t], _ = 0;
		for (o[_++] = e, a[e] = h; _ > 0;) {
			let e = o[--_];
			if (e !== 2 * n + 1) {
				let n = u[e], r = s[c[e]];
				for (let s = l[e]; s < n; s++) {
					let e = r[s];
					if (e === t) return !0;
					a[e] !== h && (a[e] = h, i[e] <= g && (o[_++] = e));
				}
			}
			if (f[e] === r) for (let n = d[e]; n !== -1; n = m[n]) {
				let e = p[n];
				if (e === t) return !0;
				a[e] !== h && (a[e] = h, i[e] <= g && (o[_++] = e));
			}
		}
		return !1;
	}
	raise(e, t, n, r = 1e400) {
		let { rxX: i, rxSt: a, rxInSt: o, xEdgeH: s, xEdgeL: c, vOwner: l, vStart: u, vEnd: d } = this, { rxExtraHead: f, rxExtraMark: p, rxExtraTo: m, rxExtraLen: h, rxExtraNext: g } = this, _ = ++this.rxRaiseStamp, v = r, y = 0;
		for (a[y++] = e, o[e] = _; y > 0;) {
			if (--v < 0) return v;
			let e = a[--y];
			o[e] = 0;
			let r = i[e];
			if (e !== 2 * t + 1) {
				let t = l[e], n = s[t], f = c[t], p = d[e];
				for (let t = u[e]; t < p; t++) {
					let e = n[t], s = r + f[t];
					i[e] >= s || (i[e] = s, o[e] !== _ && (o[e] = _, a[y++] = e));
				}
			}
			if (p[e] === n) for (let t = f[e]; t !== -1; t = g[t]) {
				let e = m[t], n = r + h[t];
				i[e] >= n || (i[e] = n, o[e] !== _ && (o[e] = _, a[y++] = e));
			}
		}
		return v;
	}
	updateY(e) {
		let t = this.m, n = t.kids[e], r = this.active, i = t.isGroup, a = this.yDirty;
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			r[t] && i[t] && a[t] && this.updateY(t);
		}
		let o = this.yOrdBuf, s = this.pp, c = 0;
		for (let e = n.length - 1; e >= 0; e--) {
			let t = n[e];
			if (!r[t]) continue;
			let i = s[t], a = c - 1;
			for (; a >= 0 && s[o[a]] > i;) o[a + 1] = o[a], a--;
			o[a + 1] = t, c++;
		}
		let l = e === 0 ? 0 : wa, u = e === 0 ? 0 : 18, d = this.yH;
		if (c === 0) {
			d[e] = e === 0 ? 0 : u + 2 * wa + pn.height, a[e] = 0;
			return;
		}
		let f = this.yRel, p = t.loop, m = l + u;
		for (let e = 0; e < c; e++) {
			let t = o[e];
			f[t] = m + p[t];
		}
		let h = this.layered[e] !== 0, g = this.orient[e], _ = this.prm.gapFlowY, v = this.prm.gapPeerY, y = this.prm.gapBox, b = this.prm.gapLinked, x = this.bandOf, S = this.pm, C = t.n, w = t.boxLinked, T = t.linked, E = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = f[t] + (n ? d[t] : xa), a = r + l;
			a > E && (E = a);
			let s = S[t];
			for (let a = e + 1; a < c; a++) {
				let e = o[a];
				if (s < S[e]) continue;
				let c;
				c = n || i[e] ? w.has(t < e ? t * C + e : e * C + t) ? b : y : h ? g === 1 || x[t] !== x[e] ? _ : v : T.has(t < e ? t * C + e : e * C + t) ? _ : v;
				let l = r + c + p[e];
				l > f[e] && (f[e] = l);
			}
		}
		d[e] = E, a[e] = 0;
	}
	tieColumns(e, t, n) {
		let { memb: r, membId: i } = this;
		if (!this.liveColumns((e) => r[e] === i)) return 0;
		let a = [];
		for (let [e, { vars: t }] of this.columns.entries()) if (this.columnLive[e]) for (let e = 0; e < t.length; e += 2) {
			let n = t[e], o = t[e + 1];
			r[n >> 1] === i && r[o >> 1] === i && a.push(n, o);
		}
		for (let e = 0; e < a.length; e += 2) this.addRule(e, a[e], a[e + 1], 0, n), this.addRule(e + 1, a[e + 1], a[e], 0, n);
		let o = 4 * (t.length + 1) * (t.length + a.length + 1);
		for (let r = 0; r < a.length; r += 2) {
			let i = a[r], s = a[r + 1];
			if (t[i] === t[s]) continue;
			let c = t[i] < t[s] ? i : s;
			if (t[c] = Math.max(t[i], t[s]), o = this.raise(c, e, n, o), !(o >= 0)) {
				if (this.verifyCaches) throw Error(`the columns of ${this.m.ids[e] || "the root"} turn in a circle`);
				return -1;
			}
		}
		return a.length;
	}
	solve(e) {
		let t = this.m, n = t.isGroup, r = t.phantom, i = this.gx, a = this.gr, o = this.gy, s = this.gb;
		if (!this.withLabels && this.fastX && this.intGapY) {
			let c = this.fillBoxes(e), l = this.listLen, u = this.listBuf, d = this.rulesXFast(e, l), f = !c;
			for (let e = 0; e < l; e++) {
				let t = u[e], r = d[2 * t];
				n[t] ? (i[t] = r, a[t] = d[2 * t + 1]) : (!f && i[t] !== r && (f = !0), i[t] = r, a[t] = r + Sa);
			}
			let p = !c;
			if (c) {
				this.yDirty[e] && this.updateY(e);
				let r = this.yH, i = this.yRel, a = t.parent;
				o[e] = 0, s[e] = r[e];
				for (let e = 1; e < l; e++) {
					let t = u[e], c = o[a[t]] + i[t];
					n[t] ? (o[t] = c, s[t] = c + r[t]) : (!p && o[t] !== c && (p = !0), o[t] = c, s[t] = c + xa);
				}
				if (!f && !p) {
					this.curHasSweepTurn && (this.lastCostValid = !1), this.evals++;
					return;
				}
				this.lastCostValid = !1, p && (this.pendingSortY = !0), f && (this.pendingSortX = !0), this.nodeIndexDirty = !0, this.evals++;
				return;
			}
			this.lastCostValid = !1, this.lastSolveS = e, this.lastSolveLen = l, this.lastSolveFast = !0;
			let m = this.nodesBuf, h = 0;
			this.nodeStamp++;
			let g = this.nodeStamp, _ = this.nodeMark;
			this.yDirty[e] && this.updateY(e);
			let v = this.yH, y = this.yRel, b = t.parent;
			o[e] = 0, s[e] = v[e];
			for (let e = 1; e < l; e++) {
				let t = u[e], i = o[b[t]] + y[t];
				o[t] = i, n[t] ? s[t] = i + v[t] : (s[t] = i + xa, r[t] || (m[h++] = t, _[t] = g));
			}
			this.pendingRebuild = !0, this.pendingNN = h, this.pendingStamp = g, this.nodeIndexDirty = !0, this.evals++;
			return;
		}
		this.lastCostValid = !1, this.lastSolveFast = !1;
		let c = this.nodesBuf, l = 0;
		this.nodeStamp++;
		let u = this.nodeStamp, d = this.nodeMark, f = this.boxesOf(e);
		this.listLen = f.length;
		for (let e = 0; e < f.length; e++) this.listBuf[e] = f[e];
		this.lean = !0;
		let p = this.rulesX(e, f).x, m = p[2 * e];
		for (let e of f) i[e] = p[2 * e] - m, a[e] = n[e] ? p[2 * e + 1] - m : p[2 * e] - m + Sa;
		if (!this.withLabels && this.intGapY) {
			this.lean = !1, this.yDirty[e] && this.updateY(e);
			let i = this.yH, a = this.yRel, p = t.parent;
			o[e] = 0, s[e] = i[e];
			for (let e = 1; e < f.length; e++) {
				let t = f[e], m = o[p[t]] + a[t];
				o[t] = m, n[t] ? s[t] = m + i[t] : (s[t] = m + xa, r[t] || (c[l++] = t, d[t] = u));
			}
		} else {
			let t = this.consY(f, i, a);
			this.lean = !1;
			let p = this.longest(t), m = p[2 * e];
			for (let e of f) o[e] = p[2 * e] - m, s[e] = n[e] ? p[2 * e + 1] - m : p[2 * e] - m + xa, !n[e] && !r[e] && (c[l++] = e, d[e] = u);
		}
		this.rebuildNodeIndex(l, u), this.nodeIndexDirty = !1, this.pendingRebuild = !1, this.pendingSortY = !1, this.pendingSortX = !1, this.evals++;
	}
	ensureNodeIndex() {
		if (this.nodeIndexDirty) {
			if (this.pendingRebuild) this.rebuildNodeIndex(this.pendingNN, this.pendingStamp);
			else {
				let e = this.nNodes, t = this.gx, n = this.gy;
				if (this.pendingSortY) fr(this.byYId, e, n), this.indexByY(e);
				else if (this.pendingSortX) {
					let n = this.byYId, r = this.byYLeft;
					for (let i = 0; i < e; i++) r[i] = t[n[i]];
				}
				if (this.pendingSortX) fr(this.byXId, e, t), this.indexByX(e);
				else if (this.pendingSortY) {
					let t = this.byXId, r = this.byXTop;
					for (let i = 0; i < e; i++) r[i] = n[t[i]];
				}
			}
			this.nodeIndexDirty = !1, this.pendingRebuild = !1, this.pendingSortY = !1, this.pendingSortX = !1;
		}
	}
	rebuildNodeIndex(e, t) {
		let n = this.gx, r = this.gy, i = this.nodesBuf, a = this.nodeMark, o = this.byYId, s = this.byXId, c = e === this.nNodes;
		for (let n = 0; c && n < e; n++) c = a[o[n]] === t;
		if (c) fr(o, e, r), fr(s, e, n);
		else {
			for (let t = 0; t < e; t++) {
				let e = i[t];
				o[t] = e, s[t] = e;
			}
			this.nNodes = e, hr(o, e, r), hr(s, e, n);
		}
		this.indexByY(e), this.indexByX(e);
	}
	indexByY(e) {
		let t = this.gx, n = this.gy, r = this.byYId, i = this.byYTop, a = this.byYLeft, o = this.nodeYLo, s = this.nodeYHi;
		for (let o = 0; o < e; o++) {
			let e = r[o];
			i[o] = n[e], a[o] = t[e];
		}
		let c = 0, l = 0, u = NaN;
		for (let t = 0; t < e; t++) {
			let n = r[t], a = i[t];
			if (a !== u) {
				u = a;
				let t = a + ba, n = t - xa + 8, r = t - 8;
				for (; c < e && i[c] <= n;) c++;
				for (; l < e && i[l] < r;) l++;
			}
			o[n] = c, s[n] = l;
		}
	}
	indexByX(e) {
		let t = this.gx, n = this.gy, r = this.byXId, i = this.byXLeft, a = this.byXTop, o = this.nodeXLo, s = this.nodeXHi;
		for (let o = 0; o < e; o++) {
			let e = r[o];
			i[o] = t[e], a[o] = n[e];
		}
		let c = 0, l = 0, u = NaN;
		for (let t = 0; t < e; t++) {
			let n = r[t], a = i[t];
			if (a !== u) {
				u = a;
				let t = a + Sa / 2, n = t - Sa / 2 - Ca, r = t - Sa / 2 + Ca;
				for (; c < e && i[c] <= n;) c++;
				for (; l < e && i[l] < r;) l++;
			}
			o[n] = c, s[n] = l;
		}
	}
	over(e) {
		let t = this.gr[e] - this.gx[e], n = this.gb[e] - this.gy[e];
		return Math.max(1, t / this.prm.fitW, n / this.prm.fitH);
	}
}, Ea = 1, Da = 3, Oa = 50, ka = 0, Aa = jn, Z = An, ja = 48, Ma = Z / 2 - ja, Na = 2, Pa = 19, Fa = class extends Ta {
	areaBuf;
	wayBuf;
	wayNodes;
	segMinX;
	segAy;
	segBy;
	segMaxX;
	ordBuf;
	pMinX;
	pMaxX;
	pMinY;
	pMaxY;
	pAy;
	pBy;
	pDx;
	pDy;
	pC;
	lastSegS = -1;
	lastSegN = -1;
	lastCostS = -1;
	ways = {
		blocks: 0,
		crossings: 0,
		back: 0
	};
	backBuf;
	lower;
	constructor(e, t, n) {
		super(e, t, n);
		let r = e.n, i = Math.max(1, e.edges.length);
		this.lower = Float64Array.from(e.edges, (t) => Math.abs(e.loop[t.u] - e.loop[t.v])), this.areaBuf = new Float64Array(r), this.wayBuf = new Uint8Array(r), this.wayNodes = new Int32Array(r), this.ordBuf = new Int32Array(i), this.segMinX = new Float64Array(i), this.segAy = new Float64Array(i), this.segBy = new Float64Array(i), this.segMaxX = new Float64Array(i), this.pMinX = new Float64Array(i), this.pMaxX = new Float64Array(i), this.pMinY = new Float64Array(i), this.pMaxY = new Float64Array(i), this.pAy = new Float64Array(i), this.pBy = new Float64Array(i), this.pDx = new Float64Array(i), this.pDy = new Float64Array(i), this.pC = new Float64Array(i), this.backBuf = new Int32Array(i);
	}
	directionCost(e, t, n, r) {
		if (this.free[e]) return 0;
		let i = t < -8;
		if (!i && r !== Da) return 0;
		let { m: a, prm: o } = this, s = Z + o.gapFlowX, c = Aa + o.gapFlowY, l = a.eKind[e];
		if (o.ahead > 0 && l !== 3) {
			if (a.eWork[e] === 0) return 0;
			if (i || t < s / 2) return this.astrayCost(l, i ? -t / s : Math.abs(n) / c);
		}
		let u = 0;
		return i && (u += o.leftFix + o.leftPer * -t / s), r === Da && (u += o.upFix + o.upPer * Math.abs(n) / c), l === 0 ? u : o.staticDir * u;
	}
	astrayCost(e, t) {
		let { ahead: n, aheadFix: r, aheadPer: i, aheadStatic: a } = this.prm;
		return n * (e === 0 ? 1 : a) * (r + i * t);
	}
	cost(e, t = 1e400) {
		let { prm: n, ways: r } = this, i = this.roomCost(e);
		if (i > t) return this.giveUp(e, t);
		let a = this.lengthCost(e, i, t);
		if (a > t) return this.giveUp(e, t);
		if (!this.lastCostValid || this.lastCostS !== e || this.curHasSweepTurn) {
			let i = (e, t) => t / e + 1e-6, o = this.straightLines(e, i(n.block, t - a)), s = a + n.block * r.blocks;
			if (s > t || (r.crossings = n.cross > 0 ? this.crossings(e, o.across, i(n.cross, t - s)) : 0, s + n.cross * r.crossings > t)) return this.giveUp(e, t);
			r.back = o.back > 0 ? this.roundabout(o.back, o.across) : 0;
		}
		return this.lastCostValid = this.lastSolveFast && !this.curHasSweepTurn, this.lastCostS = e, a + n.block * r.blocks + n.cross * r.crossings + r.back;
	}
	giveUp(e, t) {
		if (this.lastCostValid = !1, this.verifyCaches) {
			let n = this.cost(e);
			if (this.lastCostValid = !1, n <= t) {
				let r = this.m.ids[e] || "the diagram";
				throw Error(`the cost of ${r} was given up at ${t}, but it is ${n}`);
			}
		}
		return 1e400;
	}
	roomCost(e) {
		let { prm: t, gx: n, gr: r, gy: i, gb: a } = this, o = Z + t.gapFlowX, s = Aa + t.gapFlowY, c = r[e] - n[e], l = a[e] - i[e], u = t.dead * this.unusedRoom(e) / (o * s) + t.area * (c / o + t.mu * l / s);
		if (e === 0 && (l > 0 && c > t.fitW && c / l > t.wide && (u += t.strip * (c / l - t.wide)), c > 0 && l > 1.2 * t.fitH && l / c > t.tall && (u += t.strip * 3 * (l / c - t.tall))), t.likeStack > 0) {
			for (let [e, r] of this.alike) this.has(e) && this.has(r) && (this.rel(e, r) === Ea ? u += Math.abs(n[e] - n[r]) / o : u += t.likeStack);
			this.pilePairs.length > 0 && (u += t.likeStack * this.crossed((e) => this.has(e)));
		}
		return u;
	}
	unusedRoom(e) {
		if (!this.lastSolveFast) return this.deadRoom(e);
		if (this.listLen <= 1) return 0;
		let { gx: t, gr: n, gy: r, gb: i } = this, a = (e) => (n[e] - t[e]) * (i[e] - r[e]), o = a(e) - this.listNodes * (Z * Aa);
		for (let e = 0; e < this.nEmpty; e++) o -= a(this.emptyBuf[e]);
		if (this.verifyCaches && o !== this.deadRoom(e)) throw Error(`the unused room of ${this.m.ids[e]} is ${o}, box by box ${this.deadRoom(e)}`);
		return o;
	}
	lengthCost(e, t, n) {
		let r = t, i = this.m, a = this.prm, o = Z + a.gapFlowX, s = Aa + a.gapFlowY, { eU: c, eV: l, eCu: u, eCv: d, eKind: f, eWork: p, eW: m } = i, { gx: h, gr: g, gy: _, gb: v, memb: y, pp: b, pm: x, lower: S, sweepTurnMark: C } = this, w = this.wayBuf, T = this.wayNodes, E = 0, D = i.subtreeEdges[e], O = i.subtreeEdgeMask[e], k = this.allListed, A = this.membId, j = this.sweepStamp, M = this.curHasSweepTurn, N = a.ahead > 0, P = a.mu;
		for (let e = 0; e < D.length && r <= n; e++) {
			let t = D[e], n = O[e], i = c[t], a = l[t], F = M && C[t] === j;
			if (n === Pa) {
				if (!k && (y[i] !== A || y[a] !== A)) continue;
				let e = f[t], n = u[t], c = d[t], l = b[n] < b[c] ? x[n] < x[c] ? ka : Ea : x[c] < x[n] ? Na : Da;
				if (e === 0) {
					let e = l === Ea || l === Da ? 2 : 1;
					w[i] === 0 && (T[E++] = i), w[i] = w[i] | e << 2, w[a] === 0 && (T[E++] = a), w[a] = w[a] | e;
				}
				let p = h[a] - h[i], g = _[a] - _[i];
				r += m[t] * ((F ? 0 : Math.abs(p)) / o + (Math.abs(g) <= S[t] ? 0 : P * Math.abs(g) / s)), e !== 1 && !F && (r += this.directionCost(t, p, g, l));
				continue;
			}
			if ((n & 3) != 3 || !k && (y[i] !== A || y[a] !== A)) continue;
			let I = !!(n & 4), ee = !!(n & 8), te = I ? (h[i] + g[i]) / 2 : h[i] + Z / 2, ne = I ? (_[i] + v[i]) / 2 : _[i] + Oa, re = ee ? (h[a] + g[a]) / 2 : h[a] + Z / 2, L = ee ? (_[a] + v[a]) / 2 : _[a] + Oa, R = re - te, z = L - ne, ie = f[t];
			if (N && ie === 0 && p[t] === 1 && n & 16 && !this.isTurn(t)) {
				let e = g[a] <= h[i] + 1, t = v[a] <= _[i] + 1;
				e ? r += this.astrayCost(ie, -R / o) : t && h[a] < g[i] - 1 && (r += this.astrayCost(ie, -z / s));
			}
			r += m[t] * ((F ? 0 : Math.abs(R)) / o + P * Math.abs(z) / s);
		}
		for (let e = 0; e < E; e++) {
			let t = w[T[e]];
			w[T[e]] = 0, t & 3 && t >> 2 && !(t & 3 & t >> 2) && (r += a.flowTurn);
		}
		return r;
	}
	straightLines(e, t) {
		this.ensureNodeIndex();
		let { m: n, ways: r, gx: i, gy: a, memb: o, segMinX: s, segAy: c, segMaxX: l, segBy: u, sweepTurnMark: d } = this, { eU: f, eV: p, eBack: m } = n, h = this.prm.round > 0 && n.hasBack, g = this.fastX && this.intGapY, _ = n.subtreeEdges[e], v = n.subtreeEdgeMask[e], y = 0, b = 0;
		r.blocks = 0;
		for (let e = 0; e < _.length && r.blocks <= t; e++) {
			if (v[e] !== Pa) continue;
			let t = _[e], n = f[t], x = p[t];
			if (!this.allListed && (o[n] !== this.membId || o[x] !== this.membId) || this.curHasSweepTurn && d[t] === this.sweepStamp) continue;
			if (h && m[t] === 1) {
				this.backBuf[b++] = t;
				continue;
			}
			let S = i[n] + Z / 2, C = a[n] + Oa, w = i[x] + Z / 2, T = a[x] + Oa, E = g ? this.blockedFast(n, x, S, C, w, T) : this.blocked(n, x, S, C, w, T);
			E > 0 && (r.blocks += 1 + .25 * (E - 1));
			let D = S <= w;
			s[y] = D ? S : w, c[y] = D ? C : T, l[y] = D ? w : S, u[y] = D ? T : C, y++;
		}
		return {
			across: y,
			back: b
		};
	}
	crossings(e, t, n) {
		if (t < 2) return 0;
		let { ordBuf: r, segMinX: i, segAy: a, segMaxX: o, segBy: s } = this;
		if (t === this.lastSegN && e === this.lastSegS) pr(r, t, i, 4 * t) || mr(r, 0, t - 1, i);
		else {
			for (let e = 0; e < t; e++) r[e] = e;
			hr(r, t, i), this.lastSegS = e, this.lastSegN = t;
		}
		let { pMinX: c, pMaxX: l, pMinY: u, pMaxY: d, pAy: f, pBy: p, pDx: m, pDy: h, pC: g } = this;
		for (let e = 0; e < t; e++) {
			let t = r[e], n = i[t], _ = o[t], v = a[t], y = s[t], b = _ - n, x = y - v;
			c[e] = n, l[e] = _, u[e] = Math.min(v, y), d[e] = Math.max(v, y), f[e] = v, p[e] = y, m[e] = b, h[e] = x, g[e] = x * n - b * v;
		}
		let _ = 0;
		for (let e = 0; e < t - 1 && _ <= n; e++) {
			let n = l[e];
			if (c[e + 1] >= n) continue;
			let r = u[e], i = d[e], a = c[e], o = f[e], s = p[e], v = m[e], y = h[e];
			if (y === 0) {
				for (let s = e + 1; s < t && !(c[s] >= n); s++) {
					if ((d[s] - r) * (i - u[s]) <= 0) continue;
					let e = h[s], t = m[s] * o - e * a + g[s];
					t * (t - e * v) < 0 && _++;
				}
				continue;
			}
			let b = g[e];
			for (let x = e + 1; x < t; x++) {
				let e = c[x];
				if (e >= n) break;
				if ((d[x] - r) * (i - u[x]) <= 0 || (v * f[x] - y * e + b) * (v * p[x] - y * l[x] + b) >= 0) continue;
				let t = m[x], S = h[x], C = g[x];
				(t * o - S * a + C) * (t * s - S * n + C) < 0 && _++;
			}
		}
		return _;
	}
	roundabout(e, t) {
		let { m: n, prm: r, gx: i, gy: a, segMinX: o, segAy: s, segBy: c, segMaxX: l } = this, u = Aa + r.gapFlowY, d = (e, n, r) => {
			let i = 0;
			for (let a = 0; a < t; a++) {
				let t = s[a], u = c[a];
				if ((t - e) * (u - e) >= 0) continue;
				let d = o[a], f = d + (e - t) / (u - t) * (l[a] - d);
				f > n && f < r && i++;
			}
			return i;
		}, f = (e, n, r) => {
			let i = Math.min(n, r), a = Math.max(n, r), u = 0;
			for (let n = 0; n < t; n++) {
				let t = o[n], r = l[n];
				if (t >= e || r <= e) continue;
				let d = s[n], f = d + (e - t) / (r - t) * (c[n] - d);
				f > i && f < a && u++;
			}
			return u;
		}, p = (e, t) => (e > 0 ? r.block * (1 + .25 * (e - 1)) : 0) + r.cross * t, m = 0;
		for (let t = 0; t < e; t++) {
			let e = this.backBuf[t], o = n.eU[e], s = n.eV[e], c = i[o] + Z / 2, l = a[o] + Oa, h = i[s] + Z / 2, g = a[s] + Oa, _ = Math.min(c, h), v = Math.max(c, h), y = (e) => p(this.hitV(o, s, c, l, e) + this.hitH(o, s, e, _, v) + this.hitV(o, s, h, e, g), f(c, l, e) + d(e, _, v) + f(h, e, g)), b = y(l);
			if (b > 0 && l !== g && (b = Math.min(b, y(g))), b > 0 && _ !== v) {
				let e = Math.min(l, g) - Oa - 8, t = Math.max(l, g) - Oa + Aa + 8;
				b = Math.min(b, 2 * r.mu * (Oa + 8) / u + y(e), 2 * r.mu * (Aa - Oa + 8) / u + y(t));
			}
			m += b;
		}
		return m;
	}
	blockedFast(e, t, n, r, i, a) {
		let o = a - r;
		if (Math.abs(o) <= 8) {
			let t = this.nodeYLo[e], r = this.nodeYHi[e];
			if (r - t <= 2) return 0;
			let a = Math.min(n, i) - (Z - Ma), o = Math.max(n, i) - Ma, s = this.byYLeft, c = -2;
			for (let e = t; e < r; e++) {
				let t = s[e];
				(t - a) * (o - t) > 0 && c++;
			}
			return c;
		}
		let s = Math.abs(n - i);
		if (s <= 8) {
			let t = this.nodeXLo[e], n = this.nodeXHi[e];
			if (n - t <= 2) return 0;
			let i = Math.min(r, a) - (Aa - 8), o = Math.max(r, a) - 8, s = this.byXTop, c = -2;
			for (let e = t; e < n; e++) {
				let t = s[e];
				(t - i) * (o - t) > 0 && c++;
			}
			return c;
		}
		let c = Oa - Aa + 8, l = Oa - 8, u = o > c && o < l ? 2 : 1, d = -o > c && -o < l ? 2 : 1, f = s < ja ? 2 : 1, p = Math.min(n, i) - (Z - Ma), m = Math.max(n, i) - Ma, h = Math.min(r, a) - (Aa - 8), g = Math.max(r, a) - 8, _ = this.byYLeft, v = this.byXTop, y = this.nodeYLo, b = this.nodeYHi, x = this.nodeXLo, S = this.nodeXHi, C = 0, w = y[e], T = b[e];
		if (T - w > u) {
			C = -u;
			for (let e = w; e < T; e++) {
				let t = _[e];
				(t - p) * (m - t) > 0 && C++;
			}
		}
		let E = x[t], D = S[t];
		if (D - E > f) {
			C -= f;
			for (let e = E; e < D; e++) {
				let t = v[e];
				(t - h) * (g - t) > 0 && C++;
			}
		}
		if (C === 0) return 0;
		let O = 0, k = x[e], A = S[e];
		if (A - k > f) {
			O = -f;
			for (let e = k; e < A; e++) {
				let t = v[e];
				if ((t - h) * (g - t) > 0 && ++O >= C) return C;
			}
		}
		let j = y[t], M = b[t];
		if (M - j > d) {
			O -= d;
			for (let e = j; e < M; e++) {
				let t = _[e];
				if ((t - p) * (m - t) > 0 && ++O >= C) return C;
			}
		}
		return O;
	}
	hitH(e, t, n, r, i) {
		this.ensureNodeIndex();
		let a = this.byYTop, o = this.byYLeft, s = this.byYId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Aa + 8, f = n - 8, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + Ma || l >= r + (Z - Ma)) continue;
			let i = s[n];
			i !== e && i !== t && h++;
		}
		return h;
	}
	hitV(e, t, n, r, i) {
		this.ensureNodeIndex();
		let a = this.byXLeft, o = this.byXTop, s = this.byXId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Z + Ma, f = n - Ma, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 8 || l >= r + (Aa - 8)) continue;
			let i = s[n];
			i !== e && i !== t && h++;
		}
		return h;
	}
	blocked(e, t, n, r, i, a) {
		if (Math.abs(r - a) <= 8) return this.hitH(e, t, r, n, i);
		if (Math.abs(n - i) <= 8) return this.hitV(e, t, n, r, a);
		let o = this.hitH(e, t, r, n, i) + this.hitV(e, t, i, r, a);
		if (o === 0) return 0;
		let s = this.hitV(e, t, n, r, a);
		if (s >= o) return o;
		let c = s + this.hitH(e, t, a, n, i);
		return Math.min(o, c);
	}
	deadRoom(e) {
		let t = this.m.isGroup, n = this.m.parent, r = this.gx, i = this.gr, a = this.gy, o = this.gb, s = this.areaBuf, c = this.listBuf, l = this.listLen;
		for (let e = 0; e < l; e++) s[c[e]] = 0;
		for (let t = 0; t < l; t++) {
			let l = c[t];
			if (l === e) continue;
			let u = n[l];
			s[u] = s[u] + (i[l] - r[l]) * (o[l] - a[l]);
		}
		let u = 0;
		for (let e = 0; e < l; e++) {
			let n = c[e];
			t[n] && s[n] !== 0 && (u += (i[n] - r[n]) * (o[n] - a[n]) - s[n]);
		}
		return u;
	}
	evaluate(e, t = 1e400) {
		return this.solve(e), this.cost(e, t);
	}
}, Ia = (e) => Math.round(e * 1e6), La = class {
	most;
	limit;
	skip;
	kept = [];
	constructor(e, t = 1e400, n) {
		this.most = e, this.limit = t, this.skip = n;
	}
	offer(e, t) {
		if (e >= this.limit - 1e-9 || this.skip?.(e)) return;
		let n = this.kept.length;
		for (; n > 0 && e < this.kept[n - 1].cost;) n--;
		this.kept.splice(n, 0, {
			cost: e,
			what: t
		}), this.kept.length > this.most && this.kept.pop(), this.kept.length === this.most && (this.limit = this.kept[this.most - 1].cost);
	}
}, Ra = 12, za = class extends Fa {
	lines = 0;
	works;
	constructor(e, t, n) {
		super(e, t, n);
		let r = e.ids.map(() => []);
		for (let { lca: t, kind: n, work: i, cu: a, cv: o } of e.edges) n === 0 && i && a !== o && r[t]?.push([a, o]);
		this.works = r;
	}
	leadBack(e, t) {
		if (this.prm.ahead <= 0) return 0;
		let n = 0;
		for (let [r, i] of this.works[e]) t(i, r) && n++;
		return n;
	}
	foldToFit(e, t, n, r) {
		let i = this.orient[e], a = this.ranks[e].length, o = this.followersOutside(e, t), s = -1, c = r + this.apartInFollowers(o) + this.prm.fit * n;
		for (let r = 1; r <= Math.min(a, Ra); r++) {
			this.orient[e] = r === 1 ? 0 : r, this.setLayered(e);
			let i = this.evaluate(t) + this.apartInFollowers(o), a = this.over(t);
			a < n - 1e-6 && i + this.prm.fit * a < c - 1e-6 && (c = i + this.prm.fit * a, s = this.orient[e]);
		}
		return this.orient[e] = s >= 0 ? s : i, this.setLayered(e), s >= 0;
	}
	followersOutside(e, t) {
		if (this.alike.length === 0 || !this.m.followers.has(e)) return;
		let n = /* @__PURE__ */ new Set(), r = [e];
		for (; r.length > 0;) for (let e of this.m.followers.get(r.pop()) ?? []) n.has(e.target) || (n.add(e.target), r.push(e.target));
		for (let e of n) this.inside(e, t) && n.delete(e);
		let i = this.m.parent;
		return this.alike.some(([e]) => n.has(i[e])) ? n : void 0;
	}
	apartInFollowers(e) {
		let t = this.prm;
		if (!e || t.likeStack <= 0) return 0;
		let n = this.m.parent, r = (t) => e.has(n[t]), i = 0;
		for (let [e, t] of this.alike) r(e) && this.rel(e, t) !== 1 && i++;
		return t.likeStack * (i + this.crossed(r));
	}
	candidates(e, t, n, r) {
		let i = n.length;
		if (r) {
			let e = [];
			for (let t = i; t >= 0; t--) e.push(t);
			return e;
		}
		let a = /* @__PURE__ */ new Set([i, 0]), o = this.m;
		for (let r of o.edges) {
			if (r.lca !== e) continue;
			let i = r.cu === t ? r.cv : r.cv === t ? r.cu : -1;
			if (i < 0) continue;
			let o = n.indexOf(i);
			o < 0 || (a.add(o), a.add(o + 1));
		}
		return [...a].sort((e, t) => t - e);
	}
	tryPlaces(e, t, n, r, i, a) {
		let o = this.P[e], s = this.M[e], c = o.length < this.prm.fullSearchKids, l = this.candidates(e, t, o, c), u = this.candidates(e, t, s, c), d = new Map(o.map((e, t) => [e, t])), f = new Map(s.map((e, t) => [e, t])), p = (n, r) => this.leadBack(e, (e, i) => e === t ? n <= d.get(i) && r <= f.get(i) : i === t && n > d.get(e) && r > f.get(e)), m = a ? p(a.i, a.j) : Math.min(...l.flatMap((e) => u.map((t) => p(e, t))));
		this.setActive(t, 1);
		for (let c of this.variants(t)) {
			this.setVariant(t, c);
			let d = a !== void 0 && (c < 0 || c === a.v);
			for (let f of l) {
				o.splice(f, 0, t);
				for (let o of u) {
					if (d && f === a.i && o === a.j || p(f, o) > m) continue;
					s.splice(o, 0, t), this.reindex(e);
					let l = this.evaluate(n, r.limit);
					s.splice(o, 1), l < r.limit && r.offer(l, i({
						i: f,
						j: o,
						v: c
					}));
				}
				o.splice(f, 1);
			}
		}
	}
	flowOrder(e, t) {
		let n = this.m, r = new Map(t.map((e) => [e, 0])), i = new Map(t.map((e) => [e, []]));
		for (let t of n.edges) t.lca === e && t.kind !== 1 && t.cu !== t.cv && r.has(t.cu) && r.has(t.cv) && (i.get(t.cu).push(t.cv), r.set(t.cv, r.get(t.cv) + 1));
		let a = (e, t) => n.flowIdx[e] - n.flowIdx[t] || e - t, o = new Set(t), s = [];
		for (; o.size > 0;) {
			let e = [...o].filter((e) => r.get(e) <= 0).sort(a), t = e.length > 0 ? e[0] : [...o].sort(a)[0];
			o.delete(t), s.push(t);
			for (let e of i.get(t)) r.set(e, r.get(e) - 1);
		}
		return s;
	}
	stagesOf(e, t) {
		let n = this.m, r = new Map(t.map((e, t) => [e, t])), i = new Map(t.map((e) => [e, []])), a = new Map(t.map((e) => [e, []]));
		for (let t of n.edges) {
			if (t.lca !== e || t.kind === 1 || t.cu === t.cv) continue;
			let n = r.get(t.cu), o = r.get(t.cv);
			n === void 0 || o === void 0 || n >= o || (i.get(t.cu).push(t.cv), a.get(t.cv).push(t.cu));
		}
		let o = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = 0;
			for (let n of a.get(e)) t = Math.max(t, o.get(n) + 1);
			o.set(e, t);
		}
		let s = Math.max(0, ...o.values()) + 1, c = Array.from({ length: s }, () => []);
		for (let e of t) c[o.get(e)].push(e);
		let l = /* @__PURE__ */ new Map(), u = (e) => {
			for (let t = 0; t < e.length; t++) l.set(e[t], t);
		};
		for (let e of c) u(e);
		let d = (e, t) => {
			for (let n of t) {
				let t = /* @__PURE__ */ new Map();
				for (let r of n) {
					let n = e.get(r);
					t.set(r, n.length === 0 ? l.get(r) : n.reduce((e, t) => e + l.get(t), 0) / n.length);
				}
				n.sort((e, n) => t.get(e) - t.get(n) || r.get(e) - r.get(n)), u(n);
			}
		};
		return d(a, c), d(i, [...c].reverse()), d(a, c), c;
	}
	arrangeFree(e) {
		let t = this.m, n = this.coreKids(e);
		this.layered[e] = 0, this.rowsOfGroups[e] = 0, this.isoOf[e] = void 0;
		let r = this.flowOrder(e, n.filter((e) => t.connected[e])), i = n.filter((e) => !t.connected[e]);
		for (let e of n) this.setActive(e, 0);
		this.dirtyYGroup(e), this.P[e] = [], this.M[e] = [];
		let a = 0;
		if (this.isRow(e)) {
			for (let e of r) this.setActive(e, 1);
			this.P[e] = [...r], this.M[e] = [...r], this.reindex(e), a = this.evaluate(e);
		} else for (let t of r) {
			let n = new La(1);
			this.tryPlaces(e, t, e, n, (e) => e);
			let [r] = n.kept;
			r && (this.putAt(e, t, r.what), a = r.cost);
		}
		let o = {
			P: this.P[e],
			M: this.M[e],
			cost: a
		}, s = !1;
		if (r.length > 2) {
			let t = this.stagesOf(e, r), n = (t) => {
				this.P[e] = [...t.P], this.M[e] = [...t.M], this.reindex(e);
				let n = this.evaluate(e);
				n < o.cost - 1e-6 && Object.assign(o, t, { cost: n });
			};
			if (t.length >= 2 && t.length < r.length && (n(_r([t])), n(vr(t))), t.length >= 2 && t.length === r.length) {
				this.P[e] = [...o.P], this.M[e] = [...o.M], this.reindex(e), this.solve(e);
				let n = this.over(e);
				n > 1 + 1e-6 && (this.lines++, s = this.prm.fold > 0 && this.foldStages(e, e, t, n, o.cost));
			}
		}
		for (let e of n) this.setActive(e, 1);
		s || (this.P[e] = [...o.P, ...i], this.M[e] = [...i, ...o.M]), this.reindex(e);
	}
	foldStages(e, t, n, r, i) {
		let a = this.P[e], o = this.M[e], s = n.flat().filter((e) => this.variants(e).length > 1).map((e) => [e, this.orient[e]]);
		for (let [e] of s) this.setVariant(e, 0);
		if (this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = n, this.isoOf[e] = this.coreKids(e).filter((e) => !this.m.connected[e]), this.orient[e] = 0, this.foldToFit(e, t, r, i)) return !0;
		this.layered[e] = 0, this.rowsOfGroups[e] = 0, this.isoOf[e] = void 0;
		for (let [e, t] of s) this.setVariant(e, t);
		return this.P[e] = a, this.M[e] = o, this.reindex(e), !1;
	}
	arrangeLayered(e) {
		let t = this.m, n = [...this.coreKids(e)].sort((e, n) => t.flowIdx[e] - t.flowIdx[n] || e - n), r = new Set(n), i = new Map(n.map((e) => [e, []])), a = new Int32Array(t.n).fill(-1);
		for (let [e, o] of n.entries()) {
			a[o] = e;
			let n = [o];
			for (; n.length > 0;) {
				let s = n.pop();
				for (let c of t.dag[s]) a[c] !== e && (a[c] = e, n.push(c), r.has(c) && i.get(c).push(o));
			}
		}
		let o = /* @__PURE__ */ new Map();
		for (let e of [...n].sort((e, n) => t.grank[e] - t.grank[n])) {
			let t = 0;
			for (let n of i.get(e)) t = Math.max(t, (o.get(n) ?? 0) + 1);
			o.set(e, t);
		}
		let s = Math.max(0, ...o.values()) + 1, c = Array.from({ length: s }, () => []);
		for (let e of n) c[o.get(e)].push(e);
		if (this.ranks[e] = c, this.layered[e] = 1, this.orient[e] = 0, this.setLayered(e), e === 0 && this.mayTurn(e)) {
			let t = 0, n = this.evaluate(e);
			for (let r of this.variants(e)) {
				if (r <= 0) continue;
				this.orient[e] = r, this.setLayered(e);
				let i = this.evaluate(e);
				i < n && (n = i, t = r);
			}
			this.orient[e] = t, this.setLayered(e);
		}
		if (c.every((e) => e.length === 1) && c.length * (An + this.prm.gapFlowX) + 2 * Mn > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && c.every((e) => e.length === 1)) {
			let t = this.evaluate(e), n = this.over(e);
			n > 1 + 1e-6 && this.foldToFit(e, e, n, t);
		}
	}
	arrangeRoot() {
		this.coreKids(0).every((e) => !this.m.isGroup[e]) ? this.arrangeLayered(0) : this.arrangeFree(0);
	}
	arrangeAll() {
		let e = this.m, t = new Uint8Array(e.n), n = (r) => {
			if (t[r]) return;
			t[r] = 1;
			for (let t of e.kids[r]) e.isGroup[t] && n(t);
			if (!this.arranges(r)) {
				n(this.leadOf[r]);
				return;
			}
			let i = this.coreKids(r);
			i.length === 0 ? this.reindex(r) : i.every((t) => !e.isGroup[t]) ? this.arrangeLayered(r) : this.arrangeFree(r);
		};
		n(0);
	}
	foldIfTooLarge(e) {
		if (this.prm.fold <= 0 || this.layered[e]) return !1;
		let t = this.m, n = this.coreKids(e);
		if (n.length <= 2) return !1;
		let r = this.flowOrder(e, n.filter((e) => t.connected[e]));
		if (r.length <= 2) return !1;
		let i = this.stagesOf(e, r);
		if (i.length < 2 || i.length !== r.length) return !1;
		let a = this.evaluate(0), o = this.over(0);
		return o <= 1 + 1e-6 ? !1 : this.foldStages(e, 0, i, o, a);
	}
	otherStages(e, t) {
		let n = this.ranks[e], r = n.findIndex((e) => e.includes(t)), i = n[r].indexOf(t), a = n[r].length === 1, o = n.map((e) => e.filter((e) => e !== t)).filter((e) => e.length > 0), s = [];
		for (let e = 0; e < o.length; e++) for (let n = 0; n <= o[e].length; n++) {
			if (!a && e === r && n === i) continue;
			let c = o.map((e) => e.slice());
			c[e].splice(n, 0, t), s.push(c);
		}
		for (let e = 0; e <= o.length; e++) {
			if (a && e === r) continue;
			let n = o.map((e) => e.slice());
			n.splice(e, 0, [t]), s.push(n);
		}
		return s;
	}
	*partsIn(e, t) {
		let n = (e) => !t || t.has(e);
		if (this.coreKids(e).length > 0 && !(this.orient[e] >= 2) && (this.layered[e] && !this.rowsOfGroups[e] && n(e) && (yield (t) => this.turn(e, t)), !this.rowsOfGroups[e] && !this.isRow(e))) for (let t of this.childrenInTurn(e)) n(t) && (this.layered[e] ? yield (n) => this.placesInStages(e, t, n) : yield (n) => this.placesFree(e, t, n));
		for (let t of this.pinsOf[e] ?? []) n(t) && (yield (n) => this.otherSides(e, t, n));
	}
	childrenInTurn(e) {
		if (!this.layered[e]) return this.P[e].filter((e) => this.m.connected[e]);
		let t = new Set(this.m.edges.filter((e) => e.main).map((e) => e.v)), n = this.ranks[e].flat();
		return [...n.filter((e) => !t.has(e)), ...n.filter((e) => t.has(e))];
	}
	arranged() {
		let e = [], t = [0];
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			this.kidsOf(r).length > 0 && this.arranges(r) && e.push(r);
			for (let e of this.kidsOf(r)) this.m.isGroup[e] && t.push(e);
		}
		return e;
	}
	improveAll(e = this.prm.rounds) {
		let t = this.arranged();
		for (let n = 0; n < e; n++) {
			let e = !1;
			for (let n of t) {
				let t = this.evaluate(0);
				for (let r of this.partsIn(n)) {
					let n = new La(1, t - 1e-6);
					r(n);
					let [i] = n.kept;
					i && (i.what.apply(), t = i.cost, e = !0);
				}
				this.foldIfTooLarge(n) && (e = !0);
			}
			if (!e) break;
		}
	}
	moves(e, t, n = /* @__PURE__ */ new Set(), r) {
		let i = this.evaluate(0), a = /* @__PURE__ */ new Set([...n, Ia(0)]), o = new La(e);
		for (let e of this.arranged()) for (let n of this.partsIn(e, r)) {
			let e = new La(t, o.limit, (e) => a.has(Ia(e - i)));
			n(e);
			for (let { cost: t, what: n } of e.kept) a.has(Ia(t - i)) || (a.add(Ia(t - i)), o.offer(t, n));
		}
		return o.kept.map(({ cost: e, what: t }) => ({
			...t,
			more: Ia(e - i)
		}));
	}
	around(e) {
		let { parent: t, kids: n, edges: r } = this.m, i = new Set(e), a = new Set(e), o = (e) => {
			for (let n = e; n > 0; n = t[n]) a.add(n);
		};
		for (let r of e) {
			o(r);
			for (let e of n[r]) a.add(e);
			if (r > 0) for (let e of n[t[r]]) a.add(e);
		}
		let s = (e) => {
			let n = e;
			for (; n > 0 && !i.has(n);) n = t[n];
			return i.has(n);
		};
		for (let { u: e, v: t } of r) (s(e) || s(t)) && (o(e), o(t));
		return a;
	}
	tryEach(e, t) {
		for (let n of e) n.apply(), t.offer(this.evaluate(0, t.limit), n);
	}
	turn(e, t) {
		let n = this.orient[e], r = (t) => {
			this.orient[e] = t, this.setLayered(e);
		}, [i] = this.variants(e).filter((e) => e >= 0 && e !== n);
		i !== void 0 && (this.tryEach([{
			part: e,
			apply: () => r(i)
		}], t), r(n));
	}
	otherSides(e, t, n) {
		let r = this.pinSide[t], i = (n) => {
			this.pinSide[t] = n, this.reindex(e);
		}, a = [
			0,
			1,
			2,
			3
		].filter((e) => e !== r);
		this.tryEach(a.map((e) => ({
			part: t,
			apply: () => i(e)
		})), n), i(r);
	}
	placesFree(e, t, n) {
		let r = this.takeOut(e, t);
		this.tryPlaces(e, t, 0, n, (n) => ({
			part: t,
			apply: () => {
				this.takeOut(e, t), this.putAt(e, t, n);
			}
		}), r), this.putAt(e, t, r);
	}
	placesInStages(e, t, n) {
		let r = this.ranks[e], i = (t) => {
			this.ranks[e] = t, this.setLayered(e);
		}, a = (t) => {
			if (this.orient[e] !== 0) return 0;
			let n = new Map(t.flatMap((e, t) => e.map((e) => [e, t])));
			return this.leadBack(e, (e, t) => n.get(e) < n.get(t));
		}, o = a(r), s = [...this.otherStages(e, t), ...this.chainsMoved(e, t)].filter((e) => a(e) <= o);
		this.tryEach(s.map((n) => ({
			part: t,
			apply: () => i(n),
			stages: e
		})), n), i(r);
	}
	chainsMoved(e, t) {
		let n = this.ranks[e], r = new Map(n.flatMap((e, t) => e.map((e) => [e, t]))), i = this.m.edges.filter((t) => t.lca === e && t.work && t.cu !== t.cv), a = [];
		for (let e of [-1, 1]) {
			let o = /* @__PURE__ */ new Set([t]);
			for (let t of o) for (let n of i) {
				let [i, a] = e < 0 ? [n.cu, n.cv] : [n.cv, n.cu];
				i === t && r.has(a) && o.add(a);
			}
			let s = [...o].map((t) => r.get(t) + e);
			if (o.size < 2 || Math.min(...s) < 0 || Math.max(...s) >= n.length) continue;
			let c = n.map((e) => e.filter((e) => !o.has(e))), l = n.map((t, r) => (n[r - e] ?? []).filter((e) => o.has(e)));
			for (let e of [!0, !1]) {
				let t = c.map((t, n) => {
					let r = l[n];
					return e ? [...r, ...t] : [...t, ...r];
				});
				a.push(t.filter((e) => e.length > 0));
			}
		}
		return a;
	}
}, Ba = class extends za {
	misdrawn = 0;
	unlike = 0;
	astray = 0;
	amiss = 0;
	kinship = [];
	bordersAmiss(e, t) {
		let { m: n } = this;
		return e.filter((e) => {
			let r = e === 0 ? void 0 : this.pinsOf[e];
			if (!r) return !1;
			let i = Va(t, e), a = yn(this.names.labels[e], n.hasIcon[e] === 1) - 12;
			return r.some((e) => {
				if (!this.active[e] || n.phantom[e]) return !1;
				let r = t.left[e] + An / 2 - i.x, o = t.top[e] + 50 - i.y, s = this.pinSide[e];
				return s < 2 ? o < -.5 || o > i.height + .5 : r < (s === 2 ? Math.max(44, a + 32) : 44) - .5 || i.width - r < 43.5;
			});
		});
	}
	misdrawnAlike(e) {
		let { m: t } = this, n = (e, t) => Math.abs(e - t) < .5, r = (e) => e.width >= .5 && e.height >= .5, i = 0;
		this.unlike = 0;
		for (let a of t.twinPairs) {
			if (!this.has(a.a) || !this.has(a.b)) continue;
			let o = Va(e, a.a), s = Va(e, a.b), c = r(o) && r(s);
			for (let [r, i] of In(t, a.a, a.b)) {
				if (!this.has(r) || !this.has(i) || t.phantom[r] || t.phantom[i]) continue;
				let a = Va(e, r), l = Va(e, i);
				c &&= n(a.x - o.x, l.x - s.x) && n(a.y - o.y, l.y - s.y) && n(a.width, l.width) && n(a.height, l.height);
			}
			c || (a.written ? i++ : this.unlike++);
		}
		for (let [t, a] of this.alike) {
			if (!this.has(t) || !this.has(a) || this.rel(t, a) !== 1) continue;
			let o = Va(e, t), s = Va(e, a);
			(!(r(o) && r(s) && n(o.x, s.x) && n(o.width, s.width)) || o.y + o.height > s.y + .5) && i++;
		}
		return i;
	}
	linesAstray(e) {
		let { m: t } = this;
		if (this.prm.ahead <= 0) return 0;
		let n = 0;
		for (let [r, { u: i, v: a, work: o, kind: s }] of t.edges.entries()) {
			if (!o || s !== 0 || !this.has(i) || !this.has(a) || this.isTurn(r) || this.inside(i, a) || this.inside(a, i)) continue;
			let c = !t.isGroup[i] && !t.isGroup[a];
			Vr(Va(e, i), Va(e, a), c) && n++;
		}
		return n;
	}
	finish(e = !1) {
		let { m: t } = this, n = this.boxesOf(0);
		this.setMembers(n);
		let r = this.kinship[this.used] ?? ir(this);
		this.kinship[this.used] = r;
		let i = cr(this, n, r), a = /* @__PURE__ */ new Set(), o = (e) => {
			if (a.has(e)) return;
			a.add(e);
			for (let n of t.followers.get(e) ?? []) this.has(n.target) && o(n.target);
			let n = this.leadOf[e];
			n >= 0 && this.has(n) && o(n);
		};
		for (; e;) {
			let e = a.size;
			for (let e of this.bordersAmiss(n, i)) o(e);
			if (a.size === e) break;
			i = cr(this, n, r, a);
		}
		this.amiss = this.bordersAmiss(n, i).length, this.misdrawn = this.misdrawnAlike(i), this.astray = this.linesAstray(i);
		let s = Sn(), c = Sn();
		for (let e of n) {
			if (e === 0 || t.phantom[e]) continue;
			let { x: n, y: r, width: a, height: o } = Va(i, e), l = {
				x: fn.x + n,
				y: fn.y + r,
				width: a,
				height: o
			}, u = this.names.ids[e];
			if (t.isGroup[e]) c[u] = l;
			else {
				let t = this.names.over[e];
				s[u] = {
					...l,
					x: l.x - t,
					width: An + 2 * t,
					height: jn
				};
			}
		}
		return {
			nodes: s,
			groups: c
		};
	}
};
function Va({ left: e, right: t, top: n, bottom: r }, i) {
	return {
		x: e[i],
		y: n[i],
		width: t[i] - e[i],
		height: r[i] - n[i]
	};
}
// src/layout/flow/model.ts
function Ha(e, t) {
	let n = [""], r = /* @__PURE__ */ new Map();
	for (let t of e.groups) r.has(t.id) || (r.set(t.id, n.length), n.push(t.id));
	let i = n.length;
	for (let t of e.nodes) r.has(t.id) || (r.set(t.id, n.length), n.push(t.id));
	let a = Vi(e, n.length), { phantomSpecs: o } = a, s = n.length;
	for (let e of o) r.has(e.id) || (r.set(e.id, n.length), n.push(e.id));
	let c = n.length, l = new Uint8Array(c), u = new Int32Array(c), d = new Uint8Array(c), f = new Uint8Array(c), p = Array.from({ length: c }, () => []), m = Array(c).fill(""), h = new Uint8Array(c), g = new Float64Array(c), _ = new Float64Array(c), v = Array(c).fill("");
	l[0] = 1, u[0] = -1;
	for (let t of e.groups) {
		let e = r.get(t.id);
		e >= i || (l[e] = 1, u[e] = t.parentId === void 0 ? 0 : r.get(t.parentId) ?? 0, m[e] = t.label, h[e] = t.icon === void 0 ? 0 : 1, g[e] = bn(t.label, t.icon !== void 0), _[e] = yn(t.label, t.icon !== void 0) - 12);
	}
	for (let t of e.nodes) {
		let e = r.get(t.id);
		e < i || (u[e] = t.parentId === void 0 ? 0 : r.get(t.parentId) ?? 0, v[e] = t.icon, t.mount === "border" && u[e] > 0 && (f[e] = 1));
	}
	for (let e of o) {
		let t = r.get(e.id);
		t < s || (d[t] = 1, l[t] = +!!e.group, u[t] = r.get(e.parentId) ?? 0, v[t] = e.icon, e.mount === "border" && u[t] > 0 && (f[t] = 1));
	}
	for (let e = 1; e < c; e++) p[u[e]].push(e);
	let y = new Int32Array(c).fill(-1);
	for (let t of e.groups) {
		let e = r.get(t.id), n = t.like === void 0 ? void 0 : r.get(t.like);
		e < i && n !== void 0 && l[n] && (y[e] = n);
	}
	let b = new Int32Array(c), x = new Int32Array(c);
	{
		let e = 0, t = (n) => {
			b[n] = e++;
			for (let e of p[n]) t(e);
			x[n] = e++;
		};
		t(0);
	}
	let S = (e) => {
		let t = 0;
		for (let n = e; n > 0; n = u[n]) t++;
		return t;
	}, C = Array.from({ length: c }, () => []), w = new Int32Array(c), T = 0, E = (e, t) => {
		if (e === t) return !0;
		T++;
		let n = [e];
		for (w[e] = T; n.length > 0;) {
			let e = n.pop();
			for (let r of C[e]) {
				if (r === t) return !0;
				w[r] !== T && (w[r] = T, n.push(r));
			}
		}
		return !1;
	}, D = (e, t) => {
		let n = new Int32Array(c).fill(-1), r = [e];
		n[e] = e;
		for (let e = 0; e < r.length && n[t] === -1; e++) {
			let t = r[e];
			for (let e of C[t]) n[e] === -1 && (n[e] = t, r.push(e));
		}
		if (n[t] === -1) return [e, t];
		let i = [t];
		for (let r = t; r !== e; r = n[r]) i.push(n[r]);
		return i.reverse();
	}, O = [], k = [], A = new Uint8Array(c), j = (e, t) => {
		let n = e, r = t, i = S(n), a = S(r), o = n, s = r;
		for (; i > a;) o = n, n = u[n], i--;
		for (; a > i;) s = r, r = u[r], a--;
		for (; n !== r;) o = n, s = r, n = u[n], r = u[r];
		return [
			n,
			o,
			s
		];
	}, M = (e, n, r, { work: i = !1, reply: a = !1 } = {}) => {
		let [o, s, c] = j(e, n), l = r === 0 ? t.wFlow : r === 2 ? t.wStatic : t.wBack, u = r === 0 && !A[e];
		u && (A[e] = 1), k.push({
			u: e,
			v: n,
			kind: r,
			w: l,
			lca: o,
			cu: s,
			cv: c,
			main: u,
			work: i,
			reply: a
		});
	}, N = (e, t) => e < t ? e * c + t : t * c + e, P = (e) => {
		let t = r.get(e.from), n = r.get(e.to);
		return t === void 0 || n === void 0 || t === n ? void 0 : [t, n];
	}, F = /* @__PURE__ */ new Map(), I = [], ee = /* @__PURE__ */ new Set(), te = [];
	for (let t of e.steps) for (let e of t.animations) {
		let t = P(e);
		if (!t) continue;
		let [n, r] = t, i = N(n, r);
		F.has(i) || F.set(i, void 0), e.response ? te.push([r, n]) : (I.push([n, r]), e.direction === "bidirectional" && ee.add(i));
	}
	for (let [e, t] of I) {
		let n = N(e, t);
		ee.has(n) || F.get(n) || (E(t, e) ? (O.push({
			u: e,
			v: t,
			way: D(t, e)
		}), F.set(n, () => M(e, t, 1))) : (F.set(n, () => M(e, t, 0, { work: !0 })), C[e].push(t)));
	}
	for (let [e, t] of I) {
		let n = N(e, t);
		if (F.get(n)) continue;
		let r = E(t, e), [i, a] = r ? [t, e] : [e, t];
		F.set(n, () => M(i, a, 0, { reply: r })), C[i].push(a);
	}
	let ne = (e, t) => {
		let [n, r] = E(t, e) ? [t, e] : [e, t];
		return C[n].push(r), () => M(n, r, 3);
	};
	for (let [e, t] of te) {
		let n = N(e, t);
		F.get(n) || F.set(n, ne(e, t));
	}
	for (let e of F.values()) e?.();
	for (let t of e.steps) for (let e of t.statics) {
		let t = P(e);
		if (!t) continue;
		let [n, r] = t, i = N(n, r);
		F.has(i) || (F.set(i, void 0), e.response ? ne(r, n)() : E(r, n) ? (O.push({
			u: n,
			v: r,
			way: D(r, n)
		}), M(r, n, 2), C[r].push(n)) : (M(n, r, 2, { work: e.direction !== "bidirectional" }), C[n].push(r)));
	}
	let re = [];
	for (let t of e.steps) for (let e of [...t.animations, ...t.statics]) {
		let t = r.get(e.from), n = r.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let i = [[t, n]];
		(e.direction === "bidirectional" || e.response) && i.push([n, t]);
		for (let [e, t] of i) {
			let [n, r, i] = j(e, t);
			r !== i && r !== n && i !== n && re.push([r, i]);
		}
	}
	let L = new Int32Array(c);
	{
		let e = new Int32Array(c);
		for (let t = 0; t < c; t++) for (let n of C[t]) e[n] = e[n] + 1;
		let t = [];
		for (let n = 0; n < c; n++) e[n] === 0 && t.push(n);
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			for (let n of C[r]) L[n] < L[r] + 1 && (L[n] = L[r] + 1), e[n] = e[n] - 1, e[n] === 0 && t.push(n);
		}
	}
	let R = new Float64Array(c).fill(1e400), z = new Uint8Array(c);
	{
		let e = 0;
		for (let t of k) R[t.u] === 1e400 && (R[t.u] = e++), R[t.v] === 1e400 && (R[t.v] = e++), z[t.u] = 1, z[t.v] = 1;
		for (let e = 0; e < c; e++) R[e] === 1e400 && (R[e] = 1e6 + e);
		let t = (e) => {
			for (let n of p[e]) t(n), R[n] < R[e] && (R[e] = R[n]), z[n] && (z[e] = 1);
		};
		t(0);
	}
	let ie = /* @__PURE__ */ new Map(), ae = /* @__PURE__ */ new Map(), oe = (e, t, n) => {
		let i = r.get(t.from), a = r.get(t.to);
		if (n === 0 || i === void 0 || a === void 0 || i === a) return;
		let o = i < a ? i * c + a : a * c + i;
		e.set(o, Math.max(n, e.get(o) ?? 0));
	};
	for (let { animations: t, statics: n } of e.steps) {
		for (let e of [...t, ...n]) oe(ie, e, gn(e.label));
		let e = (e, t) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from;
		for (let n of t) oe(ae, n, _n(t.filter((t) => e(n, t)).length));
	}
	let se = new Float64Array(c);
	for (let t of e.nodes) {
		let e = r.get(t.id);
		e !== void 0 && (se[e] = (hn(t.label, t.sub) - An) / 2);
	}
	let ce = /* @__PURE__ */ new Set(), B = /* @__PURE__ */ new Set();
	for (let e of k) ce.add(e.u < e.v ? e.u * c + e.v : e.v * c + e.u), (l[e.u] || l[e.v]) && e.cu !== e.lca && e.cv !== e.lca && B.add(e.cu < e.cv ? e.cu * c + e.cv : e.cv * c + e.cu);
	let V = new Float64Array(c);
	for (let t of en(e)) {
		let e = r.get(t);
		e !== void 0 && (V[e] = 30);
	}
	let H = {
		n: c,
		ids: n,
		index: r,
		isGroup: l,
		parent: u,
		kids: p,
		phantom: d,
		mounted: f,
		iconOf: v,
		flowIdx: R
	}, U = Yi(H, a, k), { followers: le, isFollower: ue, inLike: de, twinPairs: fe } = U;
	for (let e = !0; e;) {
		e = !1;
		for (let [t, n] of le) for (let r of n) if (r.written) {
			z[r.target] && !z[t] && (z[t] = 1, e = !0);
			for (let [t, n] of r.map) z[n] && !z[t] && (z[t] = 1, e = !0);
		}
		if (e) {
			for (let e = 1; e < c; e++) if (z[e]) for (let t = u[e]; t > 0 && !z[t]; t = u[t]) z[t] = 1;
		}
	}
	$i(H, U, {
		titleEnd: _,
		minW: g,
		loop: V,
		labelNeed: ie,
		linked: ce,
		boxLinked: B
	});
	let pe = Array.from({ length: c }, () => []), W = Array.from({ length: c }, () => []), G = Array.from({ length: c }, () => []), K = new Int32Array(c), q = new Uint8Array(c), me = new Int32Array(c);
	for (let e = 0; e < k.length; e++) {
		let t = k[e];
		if (!l[t.u] && !l[t.v] && t.cu !== t.lca && t.cv !== t.lca) for (let n = t.lca; n >= 0; n = u[n]) pe[n].push(e);
		let n = e + 1, r = 0;
		for (let e = u[t.u]; e >= 0; e = u[e]) K[e] === n ? q[e] = q[e] | 1 : (K[e] = n, q[e] = 1, me[r++] = e);
		for (let e = u[t.v]; e >= 0; e = u[e]) K[e] === n ? q[e] = q[e] | 2 : (K[e] = n, q[e] = 2, me[r++] = e);
		let i = (l[t.u] ? 4 : 0) | (l[t.v] ? 8 : 0) | (t.cu !== t.lca && t.cv !== t.lca ? 16 : 0);
		for (let t = 0; t < r; t++) {
			let n = me[t];
			W[n].push(e), G[n].push(q[n] | i);
		}
	}
	let he = pe.map((e) => Int32Array.from(e)), ge = W.map((e) => Int32Array.from(e)), _e = G.map((e) => Uint8Array.from(e)), ve = k.length, ye = new Int32Array(ve), be = new Int32Array(ve), xe = new Int32Array(ve), Se = new Int32Array(ve), J = new Int32Array(ve), Ce = new Uint8Array(ve), we = new Uint8Array(ve), Te = new Uint8Array(ve), Ee = new Float64Array(ve);
	for (let e = 0; e < ve; e++) {
		let t = k[e];
		ye[e] = t.u, be[e] = t.v, xe[e] = t.cu, Se[e] = t.cv, J[e] = t.lca, Ce[e] = t.kind, we[e] = +!!t.work, Te[e] = +((t.kind === 1 || t.kind === 3) && !l[t.u] && !l[t.v]), Ee[e] = t.w;
	}
	return {
		n: c,
		ids: n,
		isGroup: l,
		parent: u,
		kids: p,
		tin: b,
		tout: x,
		edges: k,
		feeds: re,
		flowIdx: R,
		grank: L,
		minW: g,
		labels: m,
		hasIcon: h,
		loop: V,
		connected: z,
		dag: C,
		titleEnd: _,
		followers: le,
		isFollower: ue,
		inLike: de,
		likeOf: y,
		twinPairs: fe,
		phantom: d,
		labelNeed: ie,
		stopsNeed: ae,
		over: se,
		mounted: f,
		linked: ce,
		boxLinked: B,
		closing: O,
		rulesEdges: he,
		subtreeEdges: ge,
		subtreeEdgeMask: _e,
		eU: ye,
		eV: be,
		eCu: xe,
		eCv: Se,
		eLca: J,
		eKind: Ce,
		eWork: we,
		eBack: Te,
		hasBack: Te.includes(1),
		eW: Ee
	};
}
// src/layout/flow/settle.ts
var Ua = 40, Wa = 10, Ga = 4, Ka = 40, qa = .25, Ja = class {
	engines;
	tried = 0;
	taken = 0;
	drawn = 0;
	lines;
	from;
	constructor(e) {
		this.engines = e;
		let [t] = e;
		this.lines = (t?.m.edges.filter(({ u: e, v: n }) => t.has(e) && t.has(n)).length ?? 0) + 10, this.from = this.evals();
	}
	evals() {
		return this.engines.reduce((e, t) => e + t.evals, 0);
	}
	done() {
		return ((this.tried + Ua * this.drawn) * this.lines + this.evals() - this.from) * this.lines;
	}
}, Ya = (e, t) => ai(e.eng.m, e, t);
function Xa(e, t, n) {
	e.apply();
	let r = zr(t.eng, n);
	return Hr(r.stats, t.stats) <= 0 ? r : void 0;
}
function Za(e) {
	let t = /* @__PURE__ */ new Set();
	return e.filter(({ layout: e }) => {
		let n = JSON.stringify(e);
		return !t.has(n) && (t.add(n), !0);
	});
}
var Qa = (e, t) => ({
	picture: e,
	asks: Ya(e, t),
	tried: /* @__PURE__ */ new Set(),
	ended: !1
}), $a = (e, t) => Hr(e.picture.stats, t.picture.stats) || e.asks - t.asks;
function eo(e, t) {
	let n = e.map((e) => Qa(e, t)), r = new Ja(e.map(({ eng: e }) => e)), i = /* @__PURE__ */ new Map(), a = 0;
	for (let e = -1; a < t.settle && r.taken > e; a++) {
		({taken: e} = r), n.sort($a);
		let a = new Set(Za(n.map(({ picture: e }) => e)));
		n = n.filter(({ picture: e }) => a.has(e));
		let [o, ...s] = n, { unstacked: c, astray: l } = o.picture.stats;
		for (let e of [o, ...s]) {
			let n = e === o || c + l > 0 ? Wa * t.effort : t.effort;
			!e.ended && r.done() < n && to(e, t, r, i);
		}
	}
	n.sort($a);
	let { tried: o, taken: s } = r;
	return {
		pictures: n.map((e) => e.picture),
		settled: {
			rounds: a,
			tried: o,
			taken: s
		}
	};
}
function to(e, t, n, r, i) {
	e.picture.restore(), e.ended = !0;
	let a = /* @__PURE__ */ new Set(), { settleTries: o, settlePlaces: s } = t;
	for (let c of e.picture.eng.moves(o, s, e.tried, i)) {
		if (c.stages !== void 0 && a.has(c.stages)) continue;
		n.tried++;
		let { eng: o, stats: s } = e.picture, l = (n) => {
			let r = Hr(n.stats, s);
			return r < 0 || r === 0 && n.asks < e.asks - t.settleGain;
		};
		c.apply();
		let u = o.signature(), d = r.get(u), f;
		if ((!d || l(d)) && (f = zr(o, t), d = {
			stats: f.stats,
			asks: Ya(f, t)
		}, r.set(u, d)), f && l(d)) {
			if (e.picture = f, e.asks = d.asks, e.ended = !1, c.stages !== void 0 && a.add(c.stages), i) for (let e of o.around([c.part])) i.add(e);
			n.taken++;
		} else e.tried.add(c.more), e.picture.restore();
	}
}
function no(e, t, n, r) {
	let i = t[0], a = {
		misread: 1e400,
		cost: 1e400
	}, o = [], s = /* @__PURE__ */ new Set(), c = new Ja([i.eng]), l = [], u = (e, t) => {
		let n = r(e.map(({ layout: e }) => e)), u = !1;
		try {
			for (let [r, d] of e.entries()) {
				let e = n.take(r);
				if (!e) break;
				c.drawn++, s.add(JSON.stringify(d.layout));
				let f = {
					...d,
					lines: e
				}, p = Xr(f);
				t || l.push({
					picture: d,
					asked: p
				});
				let m = Zr(p, a, qa);
				if (o.push({
					...Qr(f),
					taken: m
				}), m && (i = d, a = p, u = !0, t)) break;
			}
		} finally {
			n.done();
		}
		return u;
	}, d = ({ stats: e }) => Hr(e, t[0].stats) <= 0, f = Za([e, ...t]).slice(1).filter(d).slice(0, n.drawMost), p = 0, m = (e) => {
		let t = /* @__PURE__ */ new Set();
		for (let r = !0; r && c.done() < e; p++) {
			i.restore();
			let e = new Set(s), a = [];
			for (let r of i.eng.moves(n.settleTries, n.settlePlaces, t)) {
				c.tried++;
				let o = Xa(r, i, n), s = o ? JSON.stringify(o.layout) : "";
				o && !e.has(s) ? (e.add(s), a.push({
					picture: o,
					asks: Ya(o, n)
				})) : t.add(r.more), i.restore();
			}
			a.sort((e, t) => e.asks - t.asks), r = u(a.slice(0, n.settleDraw).map(({ picture: e }) => e), !0), r && c.taken++;
		}
	}, h = u(d(e) ? [e, ...f] : f, !1), g = (e, t) => e.asked.misread - t.asked.misread || e.asked.cost - t.asked.cost, _ = {
		picture: i,
		asked: a
	}, v = h && n.settle > 0 ? [_, ...l.filter(({ picture: e }) => e !== _.picture).sort(g)].slice(0, Math.max(1, n.drawnOn)) : [_], y, b = {
		rounds: 0,
		taken: 0,
		tried: 0
	};
	for (let [e, t] of v.entries()) {
		i = t.picture, a = t.asked, h && n.settle > 0 && m(e === 0 ? n.effort : c.done() + n.effort);
		let o = io(i, a, n, r, s);
		b.rounds += o.shaken.rounds, b.taken += o.shaken.taken, b.tried += o.shaken.tried, (!y || Zr(o.asked, y.asked, qa)) && (y = o);
	}
	let { tried: x, taken: S } = c, { picture: C } = y;
	return {
		picture: C,
		judged: o,
		settled: {
			rounds: p,
			tried: x,
			taken: S
		},
		shaken: b
	};
}
function* ro() {
	for (let e = 7;;) e = (e * 0x41c64e6d + 12345) % 0x80000000, yield e / 0x80000000;
}
function io(e, t, n, r, i) {
	let a = e, o = t, { eng: s } = e, c = ro(), l = new Ja([s]), u = /* @__PURE__ */ new Map(), d = {
		rounds: 0,
		taken: 0
	}, f = [], p, m = n.settle > 0 ? n.shake : 0;
	for (let e = 0; e < Ka && l.done() < m && (d.rounds++, a.restore(), p !== a && (f = s.moves(n.settleTries, n.settlePlaces)), p = a, f.length !== 0); e++) {
		let t = [], p = /* @__PURE__ */ new Set();
		for (let e = Math.floor(c.next().value * Ga); e >= 0; e--) {
			let { part: e, stages: n, apply: r } = f[Math.floor(c.next().value * f.length)];
			n !== void 0 && p.has(n) || (n !== void 0 && p.add(n), r(), t.push(e));
		}
		let m = Qa(zr(s, n), n);
		l.tried++;
		let h = s.around(t), g = new Set([...h].filter((e) => !t.includes(e)));
		to(m, n, l, u, g);
		for (let e of g) h.add(e);
		for (m.ended = !1; !m.ended;) to(m, n, l, u, h);
		let { picture: _ } = m, v = JSON.stringify(_.layout);
		if (i.has(v) || Hr(_.stats, a.stats) > 0) continue;
		i.add(v);
		let y = r([_.layout]), b = y.take(0);
		if (y.done(), l.drawn++, !b) break;
		let x = Xr({
			..._,
			lines: b
		});
		Zr(x, o, 1e-6) && (a = _, o = x, e = -1, d.taken++);
	}
	let h = Zr(o, t, qa);
	return {
		picture: h ? a : e,
		asked: h ? o : t,
		shaken: {
			...d,
			tried: l.tried
		}
	};
}
// src/layout/flow2d.ts
function ao(e) {
	let t = Ha(e, Pn);
	return t.closing.map(({ u: e, v: n, way: r }) => ({
		from: t.ids[e],
		to: t.ids[n],
		loop: r.map((e) => t.ids[e])
	}));
}
function oo(e, t = {}, n) {
	let r = {
		...Pn,
		...t
	}, i = co(e), a = Ha(i, r), o = {}, s = (e, t) => uo(new Ba(a, {
		...e,
		...t
	}, n), e, t), c = lo(r, s), { evals: l, lines: u, copies: d, alike: f, pieceLined: p } = c.eng;
	if (Object.assign(o, {
		evals: l,
		lines: u,
		copies: d.length,
		alike: f.length
	}), p[0] && rn()) {
		let { prm: e } = c.eng, t = Za([c, ...r.starts.map((t) => s(e, t))]), n = [];
		for (let { kind: e, u: t, v: r } of a.edges) e === 0 && n.push([a.ids[t], a.ids[r]]);
		let l = eo(t, r);
		if (l.pictures[0]?.stats.astray && r.strict.length > 0) {
			let t = eo(Za(r.strict.map((t) => s(e, t))), r);
			l.pictures = Za([...l.pictures, ...t.pictures]).sort((e, t) => Hr(e.stats, t.stats));
		}
		let u = no(c, l.pictures, r, (e) => an(i, e, n));
		o.settled = {
			from: t.length,
			...l.settled,
			drawn: u.settled,
			shaken: u.shaken
		}, o.judged = u.judged, c = u.picture;
	}
	return {
		picture: c,
		prm: r,
		options: n,
		noted: o
	};
}
function so({ picture: e, prm: t, options: n, noted: r }, i, a) {
	let o = Ha(i, t);
	e.restore();
	let s = { ...r }, c = po(e.eng, () => new Ba(o, { ...t }, n), o, s);
	return a && Object.assign(a, s), c;
}
function co(e) {
	let t = new Map([...e.groups, ...e.nodes].map(({ id: e }, t) => [e, `${t}`])), n = (e) => t.get(e) ?? e, r = (e) => ({
		...e,
		id: n(e.id),
		...e.parentId === void 0 ? {} : { parentId: n(e.parentId) }
	}), i = ({ label: e, ...t }) => ({
		...t,
		from: n(t.from),
		to: n(t.to)
	});
	return {
		...e,
		groups: e.groups.map((e) => ({
			...r(e),
			label: "Group name",
			...e.like === void 0 ? {} : { like: n(e.like) }
		})),
		nodes: e.nodes.map((e) => ({
			...r(e),
			label: "Node name",
			sub: "Description"
		})),
		steps: e.steps.map((e) => ({
			...e,
			animations: e.animations.map(i),
			statics: e.statics.map(i)
		}))
	};
}
function lo(e, t) {
	let n = t({
		...e,
		fold: 0
	});
	if (e.fold <= 0 || n.over <= 1 + 1e-6 || n.eng.lines === 0) return n;
	let r = t(e);
	return Hr(r.stats, n.stats) <= 0 && r.over < n.over - 1e-6 ? r : n;
}
function uo(e, t, n) {
	return e.arrangeAll(), n ? e.improveAll(1) : fo(e), Object.assign(e.prm, t), zr(e, t);
}
function fo(e) {
	e.improveAll(), e.stackLike() && e.improveAll(), e.unstacked() > 0 && e.stackRuns() && e.improveAll();
}
function po(e, t, n, r) {
	let i = {
		unstacked: 0,
		astray: 0
	}, a = (e) => {
		e.names = n;
		let t = e.finish(), { unstacked: r, astray: a } = Br(e);
		return i.unstacked += r, i.astray += a, e.amiss > 0 ? e.finish(!0) : t;
	}, o = e.pieceLined[0] === !0, s = o ? a(e) : {
		nodes: Sn(),
		groups: Sn()
	}, c = +!!o, l = e, u = [];
	if (c < e.pieces.length) {
		l = t(), l.names = n, l.arrangeAll();
		for (let e = c; e < l.pieces.length; e++) l.usePiece(e), l.arrangeRoot(), fo(l), u.push(a(l));
	}
	let d = [
		"left",
		"right",
		"top",
		"bottom"
	], { m: f } = e, p = /* @__PURE__ */ new Map();
	for (let t = 1; t < f.n; t++) {
		let r = t;
		for (; f.parent[r] > 0;) r = f.parent[r];
		let i = (o && e.piece[r] === 0 ? e : l).pinSide[t];
		i >= 0 && p.set(n.ids[t], d[i]);
	}
	return Object.assign(r, i, { mountSides: p }), mo(s, u);
}
function mo(e, t) {
	if (t.length === 0) return e;
	let n = {
		nodes: Object.assign(Sn(), e.nodes),
		groups: Object.assign(Sn(), e.groups)
	}, r = 1e400, i = -1e400, a = -1e400;
	for (let e of [...Object.values(n.nodes), ...Object.values(n.groups)]) r = Math.min(r, e.x), i = Math.max(i, e.x + e.width), a = Math.max(a, e.y + e.height);
	let o = r === 1e400, s = o ? fn.x : r, c = o ? fn.y : a + 44, l = o ? 1800 : Math.max(1800, i - r), u = s, d = c;
	for (let e of t) {
		let t = 0, r = 0;
		for (let n of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.max(t, n.x + n.width - fn.x), r = Math.max(r, n.y + n.height - fn.y);
		u > s && u + t > s + l && (u = s, c = d + 44, d = c);
		let i = u - fn.x, a = c - fn.y;
		for (let [t, r] of Object.entries(e.nodes)) n.nodes[t] = {
			...r,
			x: r.x + i,
			y: r.y + a
		};
		for (let [t, r] of Object.entries(e.groups)) n.groups[t] = {
			...r,
			x: r.x + i,
			y: r.y + a
		};
		d = Math.max(d, c + r), u += t + 80;
	}
	return n;
}
// src/layout/links.ts
var ho = /* @__PURE__ */ new WeakMap();
function go(e) {
	let t = ho.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of Qt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return ho.set(e, r), r;
}
function _o(e, t) {
	let n = [], r = t.nodes, i = t.groups;
	for (let t = 0; t < e.length; t++) {
		let a = e[t], o = a[0], s = a[1], c = r[o], l = r[s], u = c ?? i?.[o], d = l ?? i?.[s];
		u && d && n.push({
			from: o,
			to: s,
			ax: u.x + u.width * .5,
			ay: c ? u.y + 50 : u.y + u.height * .5,
			bx: d.x + d.width * .5,
			by: l ? d.y + 50 : d.y + d.height * .5
		});
	}
	return n;
}
function vo(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function yo(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function bo(e, t) {
	return vo(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * vo(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && vo(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * vo(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
// src/layout/index.ts
function xo() {
	return globalThis.__davFlowParams ?? {};
}
function So(e) {
	return JSON.stringify([
		e.groups.map((e) => [
			e.id,
			e.parentId,
			e.label,
			e.icon,
			e.like
		]),
		e.nodes.map((e) => [
			e.id,
			e.parentId,
			e.icon,
			e.mount,
			e.visible,
			hn(e.label, e.sub)
		]),
		e.steps.map((e) => [e.animations.map((e) => [
			e.from,
			e.to,
			e.direction,
			e.response === !0,
			e.from === e.to ? 0 : gn(e.label)
		]), e.statics.map((e) => [
			e.from,
			e.to,
			e.response === !0,
			gn(e.label)
		])]),
		xo()
	]);
}
function Co(e) {
	return JSON.stringify(e.steps.map((e) => [e.animations.map((e) => e.style), e.statics.map((e) => [e.style, e.direction])]));
}
function wo(e) {
	return `${So(e)}\n${Co(e)}`;
}
var To;
function Eo(e) {
	let t = wo(e);
	return To?.key !== t && (To = {
		key: t,
		layout: Oo(e)
	}), To.layout;
}
var Do;
function Oo(e) {
	let t = wo(co(e));
	return Do?.key !== t && (Do = {
		key: t,
		flow: oo(e, xo())
	}), so(Do.flow, e);
}
// src/scene/geometry.ts
var ko = (e) => "points" in e, Ao = 82, jo = 16, Mo = 84, No = 18;
function Po(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = Mo + t * No, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(Ao), o = i(jo), s = Lo(e, n, a, 1), c = Lo(e, n, o, 1);
	return {
		p0: s,
		p1: {
			x: s.x + a.x * r,
			y: s.y + a.y * r
		},
		p2: {
			x: c.x + o.x * r,
			y: c.y + o.y * r
		},
		p3: c
	};
}
var Fo = 22;
function Io(e, t = !0, n = !0, r = Mo) {
	let i = t ? 1 : -1, a = n ? -1 : 1, o = {
		x: t ? e.x + e.width : e.x,
		y: n ? e.y : e.y + e.height
	}, s = {
		x: o.x - i * Fo,
		y: o.y
	}, c = {
		x: o.x,
		y: o.y - a * Fo
	};
	return {
		p0: s,
		p1: {
			x: s.x,
			y: s.y + a * r
		},
		p2: {
			x: c.x + i * r,
			y: c.y
		},
		p3: c
	};
}
function Lo(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var Ro = 9, zo = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function Bo(e, t, n) {
	let r = zo(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function Vo(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var Ho = 32;
function Uo(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= Ho; e++) {
		let n = Vo(i, t, e / Ho);
		i.length += zo(a, n), r.push(i.length), a = n;
	}
	return i;
}
function Wo(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? Qo((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / Ho;
		}
	}
	return 0;
}
var Go = /* @__PURE__ */ new WeakMap();
function Ko(e) {
	let t = Go.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: zo(i, t)
			});
			break;
		}
		let s = Math.min(Ro, zo(o, t) / 2, zo(t, a) / 2), c = Bo(t, o, s), l = Bo(t, a, s);
		r.push({
			from: i,
			to: c,
			length: zo(i, c)
		}), r.push(Uo(c, t, l)), i = l;
	}
	return Go.set(e, r), r;
}
function qo(e) {
	return ko(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function Jo(e) {
	if (!ko(e)) return {
		start: e.p0,
		end: e.p3
	};
	let t = e.points[0] ?? {
		x: 0,
		y: 0
	};
	return {
		start: t,
		end: e.points[e.points.length - 1] ?? t
	};
}
function Yo(e, t) {
	return ko(e) ? Xo(e, t) : Zo(e, t);
}
function Xo(e, t) {
	let n = Ko(e), r = Qo(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? Vo(e, e.via, Wo(e, r)) : Bo(e.from, e.to, r);
		r -= e.length;
	}
	return Jo(e).end;
}
function Zo(e, t) {
	let n = Qo(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function Qo(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function $o(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function es(e, t, n) {
	if (n.width <= 0 || n.height <= 0) return !1;
	let r = n.x, i = n.y, a = r + n.width, o = i + n.height, s = t.x - e.x, c = t.y - e.y, l = 0, u = 1;
	if (Math.abs(s) < 1e-9) {
		if (!(e.x >= r && e.x <= a)) return !1;
	} else {
		let t = (r - e.x) / s, n = (a - e.x) / s, i = s > 0 ? t : n, o = s > 0 ? n : t;
		if (i > l && (l = i), o < u && (u = o), l > u) return !1;
	}
	if (Math.abs(c) < 1e-9) {
		if (!(e.y >= i && e.y <= o)) return !1;
	} else {
		let t = (i - e.y) / c, n = (o - e.y) / c, r = c > 0 ? t : n, a = c > 0 ? n : t;
		if (r > l && (l = r), a < u && (u = a), l > u) return !1;
	}
	return !0;
}
// src/scene/readings.ts
var ts = .05, ns = 1, rs = 24;
function is(e) {
	let t = [];
	for (let n = 1; n < e.points.length; n++) {
		let r = e.points[n - 1], i = e.points[n];
		Math.abs(r.y - i.y) < ts && Math.abs(r.x - i.x) >= ts ? t.push({
			axis: "h",
			at: r.y,
			lo: Math.min(r.x, i.x),
			hi: Math.max(r.x, i.x),
			sign: i.x > r.x ? 1 : -1,
			rail: e
		}) : Math.abs(r.x - i.x) < ts && Math.abs(r.y - i.y) >= ts && t.push({
			axis: "v",
			at: r.x,
			lo: Math.min(r.y, i.y),
			hi: Math.max(r.y, i.y),
			sign: i.y > r.y ? 1 : -1,
			rail: e
		});
	}
	return t;
}
function as(e, t) {
	return t === e.sign ? {
		from: e.rail.from,
		to: e.rail.to
	} : e.rail.bothWays ? {
		from: e.rail.to,
		to: e.rail.from
	} : void 0;
}
function os(e) {
	return [...new Set(ss(e).map(({ says: e }) => e))].sort();
}
function ss(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) t.add(`${n.style}|${n.from}>${n.to}`), n.bothWays && t.add(`${n.style}|${n.to}>${n.from}`);
	let n = /* @__PURE__ */ new Map();
	for (let t of e) for (let e of is(t)) {
		let t = `${e.axis}${e.at.toFixed(1)}`, r = n.get(t) ?? [];
		r.push(e), n.set(t, r);
	}
	let r = [];
	for (let [e, i] of n) {
		let n = {
			axis: e[0],
			at: i[0].at
		}, a = (e, t, i) => {
			r.push({
				says: e,
				first: t.rail,
				later: i.rail,
				line: n
			});
		};
		i.sort((e, t) => e.lo - t.lo);
		let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
		for (let [e, t] of i.entries()) {
			let n = s.get(t.rail.style);
			n && t.lo <= n.end + ts ? (n.end = Math.max(n.end, t.hi), o.set(t, n.line)) : (s.set(t.rail.style, {
				end: t.hi,
				line: e
			}), o.set(t, e));
		}
		for (let n = 0; n < i.length; n++) {
			let r = i[n];
			for (let s = n + 1; s < i.length; s++) {
				let n = i[s];
				if (r.rail === n.rail) continue;
				let c = Math.min(r.hi, n.hi) - n.lo > ns;
				if (r.rail.style !== n.rail.style) {
					c && a(`${r.rail.id} and ${n.rail.id}, of two styles, lie on line ${e}`, r, n);
					continue;
				}
				if (o.get(r) !== o.get(n) || (r.rail.from === n.rail.from || r.rail.from === n.rail.to || r.rail.to === n.rail.from || r.rail.to === n.rail.to) && !c) continue;
				let l = !1;
				for (let i of [1, -1]) for (let [o, s] of [[r, n], [n, r]]) {
					let n = as(o, i), c = as(s, i);
					if (!n || !c) continue;
					l = !0;
					let u = i === 1 ? o.lo : o.hi;
					((i === 1 ? s.hi : s.lo) - u) * i <= ns || n.from === c.to || t.has(`${r.rail.style}|${n.from}>${c.to}`) || a(`${n.from} --> ${c.to} is not written: ${o.rail.id} comes onto line ${e} and ${s.rail.id} leaves it further on`, o, s);
				}
				!l && c && a(`${r.rail.id} and ${n.rail.id}, heading against each other, lie on line ${e}`, r, n);
			}
		}
	}
	return r.push(...cs(e, t)), r;
}
function cs(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.to) ?? [];
		e.push(t), n.set(t.to, e);
	}
	let r = [];
	for (let i of e) for (let e of n.get(i.from) ?? []) if (e !== i && e.style === i.style && e.from !== i.to && !t.has(`${e.style}|${e.from}>${i.to}`)) for (let t of is(e)) for (let n of is(i)) {
		if (t.axis !== n.axis || Math.abs(t.at - n.at) > ts || t.sign !== n.sign) continue;
		let a = t.sign === 1 ? n.lo - t.hi : t.lo - n.hi;
		if (a < -.05 || a > rs) continue;
		let o = `${t.axis}${t.at.toFixed(1)}`;
		r.push({
			says: `${e.from} --> ${i.to} is not written: ${e.id} and ${i.id} pass ${i.from} on line ${o}`,
			first: e,
			later: i,
			line: {
				axis: t.axis,
				at: t.at
			}
		});
	}
	return r;
}
// src/scene/routeGrid.ts
var ls = 8, us = 12, ds = 5, fs = 10, ps = 2.5, ms = 1.25, hs = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
});
function gs(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= fs ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
	}
	let n = t.map((e) => e[0]), r = [];
	for (let e = 0; e < n.length; e++) {
		let t = n[e];
		r.push(t);
		let i = n[e + 1];
		if (i === void 0) continue;
		let a = i - t;
		if (a >= 36) {
			let e = a >= 64 ? 2 : 1, n = a / (e + 1);
			for (let i = 1; i <= e; i++) r.push(t + n * i);
		}
	}
	return r;
}
function _s(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = hs(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - ls, !1], [e.area.x + e.area.width + ls, !1]), e.labelArea && i.push([e.labelArea.x - ls, !1], [e.labelArea.x + e.labelArea.width + ls, !1]), a.push([e.badge.y, !1], [e.area.y - ls, !1], [e.area.y + e.area.height + ls, !1]);
	});
	for (let e of t) for (let t of [-12, us]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
	let o = (e, t) => {
		let n = [...new Set(e)].sort((e, t) => e - t);
		for (let e = 0; e + 1 < n.length; e++) {
			let r = n[e], i = n[e + 1], a = i - r;
			a >= 12 && a <= 24 && t.push([(r + i) / 2, !1]);
		}
	};
	o(t.flatMap((e) => [e.rect.x, e.rect.x + e.rect.width]), i), o(t.flatMap((e) => [e.rect.y, e.rect.y + e.rect.height]), a);
	for (let e of n) i.push([e.x - 6, !1], [e.x + e.width + 6, !1]), a.push([e.y - 6, !1], [e.y + e.height + 6, !1]);
	return {
		xs: gs(i),
		ys: gs(a)
	};
}
function vs(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = hs(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
		if (i.some((e) => t.x > e.x - 4 && t.x < e.x + e.width + 4)) for (let e of [[-10, -11], [10, 11]]) for (let n of e) {
			let e = t.x + n;
			if (!i.some((t) => e > t.x - 4 && e < t.x + t.width + 4)) {
				r.add(e);
				break;
			}
		}
		return {
			xs: r,
			ys: /* @__PURE__ */ new Set([t.y])
		};
	});
	for (let n of t) {
		let t = e[n.from], i = e[n.to];
		if (t.groupBorder || i.groupBorder) continue;
		let a = hs(t), o = hs(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function ys(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function bs(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
var xs = 3.5;
function Ss(e) {
	return {
		x: e.x,
		y: e.y,
		width: e.width,
		height: e.height + xs
	};
}
function Cs(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, ys(a, t.x) - 1);
	for (let f = Math.max(0, ys(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = p > t.y && !(i?.ys.has(p) ?? !1), h = m && (r?.ys.has(p) ?? !1), g = f < c - 1 && o[f + 1] > t.y;
		for (let o = d; o < s; o++) {
			let c = a[o];
			if (c >= l) break;
			let u = f * s + o;
			m && o < s - 1 && a[o + 1] > t.x && bs(e.level, u, n, h), g && c > t.x && !(i?.xs.has(c) ?? !1) && bs(e.upright, u, n, r?.xs.has(c) ?? !1);
		}
	}
}
function ws(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let s of o) {
		let o = t[s].rect, c = o.x + o.width, l = o.y + o.height, u = Math.max(0, ys(n, o.x) - 1);
		for (; u < i - 1 && (n[u] + n[u + 1]) / 2 <= o.x;) u++;
		let d = u;
		for (; d < i - 1 && (n[d] + n[d + 1]) / 2 < c;) d++;
		let f = ys(n, o.x), p = f;
		for (; p < i && n[p] < c;) p++;
		for (let t = Math.max(0, ys(r, o.y) - 1); t < a; t++) {
			let n = r[t];
			if (n >= l) break;
			let c = t * i;
			if (u < d && n > o.y && e.level.zone.fill(s, c + u, c + d), f < p && t < a - 1) {
				let i = (n + r[t + 1]) / 2;
				i > o.y && i < l && e.upright.zone.fill(s, c + f, c + p);
			}
		}
	}
}
function Ts(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, ys(n, o.x) - 1);
		for (let s = ys(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function Es(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, ys(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, ys(t, p - ds - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + ds) break;
				if (!(Math.abs(a - p) >= ds)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
var Ds = (e) => ({
	block: new Int32Array(e).fill(-1),
	door: new Uint8Array(e),
	zone: new Int16Array(e).fill(-1),
	use: new Uint8Array(e),
	nearUse: new Uint16Array(e),
	routes: Array(e),
	badge: new Uint8Array(e),
	border: new Uint8Array(e),
	plainBase: new Float64Array(e),
	fullBase: new Float64Array(e),
	unrelCrowd: new Float64Array(e),
	unrelCrowdDirty: new Uint8Array(e)
}), Os = { current: void 0 }, ks = -1, As = 0, js, Ms = [], Ns = [], Ps = [];
function Fs(e, t) {
	for (let n of t) e[n] = void 0;
	t.length = 0;
}
function Is(e, t, n, r) {
	let i = e.block.subarray(0, t), a = e.door.subarray(0, t), o = e.zone.subarray(0, t), s = e.use.subarray(0, t), c = e.nearUse.subarray(0, t), l = e.badge.subarray(0, t), u = e.border.subarray(0, t), d = e.unrelCrowdDirty.subarray(0, t);
	return n && (i.fill(-1), a.fill(0), o.fill(-1), s.fill(0), c.fill(0), l.fill(0), u.fill(0), d.fill(0), Fs(e.routes, r)), {
		block: i,
		door: a,
		zone: o,
		use: s,
		nearUse: c,
		routes: e.routes,
		badge: l,
		border: u,
		plainBase: e.plainBase.subarray(0, t),
		fullBase: e.fullBase.subarray(0, t),
		unrelCrowd: e.unrelCrowd.subarray(0, t),
		unrelCrowdDirty: d
	};
}
function Ls(e) {
	return {
		level: Ds(e),
		upright: Ds(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function Rs(e, t) {
	if (!t) return Ls(e);
	let n = Os.current, r = !0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			...Ls(t)
		}, Os.current = n, ks = -1, As = 0, Ms.length = Ns.length = Ps.length = 0, r = !1;
	}
	let i = n.vertexUse.subarray(0, e), a = n.vertexDirs.subarray(0, e), o = n.vertexStraightH.subarray(0, e), s = n.vertexStraightV.subarray(0, e);
	return r && (i.fill(0), a.fill(0), o.fill(0), s.fill(0), Fs(n.vertexRoutes, Ps)), {
		level: Is(n.level, e, r, Ms),
		upright: Is(n.upright, e, r, Ns),
		vertexUse: i,
		vertexDirs: a,
		vertexStraightH: o,
		vertexStraightV: s,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function zs(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 10 && (t[n] = 1);
	return t;
}
function Bs(e, t, n, r, i = !1) {
	let a = vs(e, r, n), { xs: o, ys: s } = _s(e, t, n, a), c = o.length * s.length, l = zs(s), u = zs(o), d = Rs(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
	if (!i || ks !== m || As < c) {
		for (let e = 0; e < h; e++) {
			let t = e * m;
			for (let n = 0; n < m; n++) f[t + n] = n, p[t + n] = e;
		}
		i && (ks = m, As = c);
	}
	let g = {
		xs: o,
		ys: s,
		W: m,
		H: h,
		level: d.level,
		upright: d.upright,
		nearRow: l,
		nearCol: u,
		vertexUse: d.vertexUse,
		vertexDirs: d.vertexDirs,
		vertexStraightH: d.vertexStraightH,
		vertexStraightV: d.vertexStraightV,
		pToX: f,
		pToY: p,
		vertexRoutes: d.vertexRoutes,
		ports: a,
		xIndex: new Map(o.map((e, t) => [e, t])),
		yIndex: new Map(s.map((e, t) => [e, t]))
	};
	i && (js = g);
	let _ = {
		xs: /* @__PURE__ */ new Set(),
		ys: /* @__PURE__ */ new Set()
	};
	e.forEach((e, t) => {
		e.groupBorder || (_.xs.add(e.station.x + e.station.width / 2), _.ys.add(e.station.y + e.station.height / 2), Cs(g, Ss(e.area), t, g.ports[t]), e.labelArea && Cs(g, Ss(e.labelArea), t, g.ports[t]));
	});
	for (let e of n) Cs(g, e, -2), Cs(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	ws(g, t), Ts(g, e), Es(g, t);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * ms : r;
			S[n] = i, C[n] = x[n] === 1 ? i * ps : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * ps : t;
		}
	}
	return g;
}
var Vs = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, Hs = (e, t, n) => e << 4 | t << 2 | n, Us = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Ws(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = Us(r, n) - Us(o === a ? s : o, n), u = n;
	for (let t = i(); t !== -1; t = i()) {
		let n = e[t >> 2], r = -1;
		if (n) {
			for (let e = 0; e < n.length; e++) if (n[e] >> 4 === c) {
				r = n[e];
				break;
			}
		}
		if (r < 0) return !1;
		let i = t & 3, a = i + 2 & 3, o = (r >> 2 & 3) + 2 & 3, s = o === u ? r & 3 : o;
		if (a !== s) return Math.sign(Us(a, u) - Us(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function Gs(e, t, n, r) {
	return t !== (e + 2 & 3) && r !== (n + 2 & 3) && !(e === n && t === r || e === r && t === n);
}
function Ks(e, t, n, r, i, a, o) {
	let s = r;
	return Ws(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + Vs(n[s - 1], n[s], i) : -1));
}
function qs(e, t, n) {
	n > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
}
function Js(e, t, n, r, i) {
	i > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), qs(e, t, i);
	let a = n ? r.pToY[t] : r.pToX[t], o = n ? r.W : 1, s = n ? r.nearRow : r.nearCol;
	a > 0 && s[a - 1] === 1 && qs(e, t - o, i), s[a] === 1 && qs(e, t + o, i);
}
function Ys(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c } = e, l = e === js, u = 0;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (Js(h, g, m, e, 1), n >= 0) {
			let e = h.routes[g];
			e ? e.push(n) : (h.routes[g] = [n], l && (m ? Ms : Ns).push(g));
			let t = Vs(f, p, r);
			if (d > 0) {
				let e = Hs(n, u, t), r = c[f];
				if (r ? r.push(e) : (c[f] = [e], l && Ps.push(f)), i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (u + 2 & 3) | 1 << t, u === t) {
					let e = u & 1 ? s : o;
					e[f] = Math.min(255, e[f] + 1);
				}
			}
			u = t;
		}
	}
}
function Xs(e, t, n) {
	let { vertexUse: r, vertexDirs: i, vertexStraightH: a, vertexStraightV: o, vertexRoutes: s } = e;
	for (let c = 0; c + 1 < t.length; c++) {
		let l = t[c], u = t[c + 1], d = Math.abs(l - u) === 1, f = d ? e.level : e.upright, p = Math.min(l, u), m = f.routes[p];
		if (m) {
			let e = m.indexOf(n);
			e !== -1 && m.splice(e, 1), m.length === 0 && (f.routes[p] = void 0);
		}
		if (Js(f, p, d, e, -1), c > 0) {
			let e = s[l];
			if (e) {
				let t = 0, c = 0, u = 0;
				for (let r = e.length - 1; r >= 0; r--) {
					let i = e[r];
					if (i >> 4 === n) e.splice(r, 1);
					else {
						let e = i >> 2 & 3, n = i & 3;
						t |= 1 << (e + 2 & 3) | 1 << n, e === n && (e & 1 ? u++ : c++);
					}
				}
				r[l] = Math.min(255, e.length), i[l] = t, a[l] = c, o[l] = u, e.length === 0 && (s[l] = void 0);
			}
		}
	}
}
// src/scene/routeSearch.ts
var Zs = 300, Qs = 3, $s = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], ec = 6, tc = .75, nc = 480, rc = 3, ic = nc / 2, ac = 1, oc = .5, sc = 30, cc = 40, lc = 55, uc = 18, dc = 180, fc = 2, pc = [
	1,
	0,
	-1,
	0
], mc = [
	0,
	1,
	0,
	-1
], hc = 0, gc = 1, _c = 2, vc = 3, yc = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) yc[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
var bc = 0, xc = 0, Sc = 0, Cc = /* @__PURE__ */ new Float64Array(), wc = /* @__PURE__ */ new Int32Array(), Tc = /* @__PURE__ */ new Uint8Array(), Ec = 0, Dc = /* @__PURE__ */ new Float32Array(), Oc = /* @__PURE__ */ new Uint32Array(), kc = /* @__PURE__ */ new Uint32Array(), Ac = /* @__PURE__ */ new Uint32Array(), jc = /* @__PURE__ */ new Uint32Array(), Mc = /* @__PURE__ */ new Uint32Array(), Nc = /* @__PURE__ */ new Uint32Array(), Pc = /* @__PURE__ */ new Uint32Array(), Fc = /* @__PURE__ */ new Uint32Array(), Ic = /* @__PURE__ */ new Float64Array(), Lc = /* @__PURE__ */ new Float64Array(), Rc = /* @__PURE__ */ new Uint32Array(), zc = /* @__PURE__ */ new Uint32Array(), Bc = /* @__PURE__ */ new Uint32Array(), Vc = /* @__PURE__ */ new Uint8Array(), Hc = /* @__PURE__ */ new Float64Array(), Uc = /* @__PURE__ */ new Uint32Array(), Wc = /* @__PURE__ */ new Float64Array(), Gc = 0, Kc = /* @__PURE__ */ new Float64Array(), qc = 0, Jc = /* @__PURE__ */ new Uint8Array(), Yc = /* @__PURE__ */ new Float64Array(), Xc = /* @__PURE__ */ new Uint32Array(), Zc = 0, Qc = /* @__PURE__ */ new Uint8Array(), $c = /* @__PURE__ */ new Float64Array(), el = /* @__PURE__ */ new Uint32Array(), tl = /* @__PURE__ */ new Float64Array(32768);
tl[0] = -1e400;
var nl = /* @__PURE__ */ new Int32Array(32768), rl = 0, il = 0, al = 0, ol = -1, sl = 0, cl = -1, ll = .5, ul = 0, dl = -1, fl = 0, pl = -1, ml = 0, hl = -1, gl = 0, _l = -1;
function vl(e, t, n, r, i) {
	e > Sc && (Cc = new Float64Array(e), wc = new Int32Array(e), Tc = new Uint8Array(e), Sc = e), t > Ec && (Dc = new Float32Array(t * 2), Oc = new Uint32Array(t * 2), kc = new Uint32Array(t), Ac = new Uint32Array(t), jc = new Uint32Array(t), Mc = new Uint32Array(t), Nc = new Uint32Array(t), Pc = new Uint32Array(t), Fc = new Uint32Array(t), Ic = new Float64Array(t), Lc = new Float64Array(t), Rc = new Uint32Array(t), zc = new Uint32Array(t), Bc = new Uint32Array(t), Vc = new Uint8Array(t), Hc = new Float64Array(t), Uc = new Uint32Array(t), Wc = new Float64Array(t * 4), Ec = t), n + 1 > Gc && (Kc = new Float64Array(n + 1), Gc = n + 1), r > qc && (Jc = new Uint8Array(r), Yc = new Float64Array(r), Xc = new Uint32Array(r), qc = r), i > Zc && (Qc = new Uint8Array(i), $c = new Float64Array(i), el = new Uint32Array(i), Zc = i);
}
function yl() {
	return bc >= 0xfffffff0 && (Oc.fill(0), kc.fill(0), Ac.fill(0), jc.fill(0), Mc.fill(0), Nc.fill(0), Pc.fill(0), Fc.fill(0), Xc.fill(0), el.fill(0), Rc.fill(0), zc.fill(0), Bc.fill(0), Uc.fill(0), bc = 0), ++bc;
}
function bl() {
	return xc >= 252 && (Tc.fill(0), xc = 0), xc += 4;
}
function xl() {
	let e = tl.length * 2, t = new Float64Array(e);
	t.set(tl);
	let n = new Int32Array(e);
	n.set(nl), tl = t, nl = n;
}
function Sl(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
function Cl(e) {
	let t = [];
	for (let n = e; n !== -1; n = wc[n]) t.push(n >> 2);
	return t.reverse();
}
var wl = (e) => e === "solid" ? 1 : e === "dashed" ? 2 : 0, Tl = (e) => e === "in" ? 2 : +(e === "out"), El = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o = !1;
	#s = !1;
	#c = /* @__PURE__ */ new Map();
	#l;
	#u;
	#d = 0;
	#f;
	#p;
	#m;
	#h = 0;
	#g;
	#_;
	#v;
	#y;
	#b;
	#x;
	constructor(e, t, n, r) {
		vl(e.W * e.H * 4, e.W * e.H, n, e.W, e.H), this.#e = e, this.#t = t, this.#n = r, this.#r = Uint8Array.from(r, (e) => wl(e.style)), this.#i = Uint8Array.from(r, (e) => Tl(Mu(e, !1))), this.#a = Uint8Array.from(r, (e) => Tl(Mu(e, !0))), this.#l = t.map(() => []);
		for (let [e, t] of r.entries()) this.#l[t.from]?.push(e), t.to !== t.from && this.#l[t.to]?.push(e);
		this.#u = Array(r.length), this.#f = new Float64Array(r.length), this.#p = new Int32Array(r.length), this.#m = new Int32Array(r.length), this.#g = new Uint8Array(r.length), this.#_ = new Uint8Array(t.length * 4), this.#v = new Uint8Array(t.length * 4), this.#y = new Uint8Array(t.length * 4), this.#b = Array(t.length * 2), this.#x = new Float64Array(t.length * 2).fill(-1);
	}
	put(e, t) {
		Ys(this.#e, t, e), this.#u[e] = t, this.#S(e, t, 1);
	}
	avoid(e, t, n) {
		let r = this.#n[e], i = this.#c.get(r) ?? [];
		i.some((e) => e.level === t && e.line === n) || i.push({
			level: t,
			line: n
		}), this.#c.set(r, i);
	}
	take(e, t) {
		Xs(this.#e, t, e), this.#u[e] = void 0, this.#S(e, t, -1);
	}
	#S(e, t, n) {
		let r = this.#n[e];
		if (t.length < 2) return;
		let i = this.#e.W, a = r.from * 4 + Vs(t[0], t[1], i), o = r.to * 4 + (Vs(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
			let r = e[t] ?? 0;
			e[t] = n > 0 ? Math.min(255, r + 1) : r > 0 ? r - 1 : 0;
		};
		s(this.#_, a), s(this.#y, a), s(this.#_, o), s(this.#v, o);
	}
	#C(e, t) {
		let n = e * 4, r = this.#_, i = t ? this.#y : this.#v, a = 0;
		for (let e = 0; e < 4; e++) {
			let t = r[n + e], o = Math.min(t, 7), s = t >= 3 && i[n + e] > 0 ? 8 : 0;
			a = a << 4 | o | s;
		}
		return a;
	}
	#w(e, t, n) {
		if (!this.#o || !n.style) return 0;
		let r = Tl(Mu(n, t));
		if (r === 0) return 0;
		let i = this.#l[e];
		if (!i) return 0;
		let a = this.#g, o = this.#u, s = this.#i, c = this.#a, l = this.#e.W, u = 0;
		for (let t = 0; t < i.length; t++) {
			let n = i[t];
			if (a[n] < 3) continue;
			let d = o[n];
			if (!d || d.length < 2) continue;
			let f = this.#n[n];
			f.from === e && s[n] === r && (u |= 1 << Vs(d[0], d[1], l)), f.to === e && c[n] === r && (u |= 1 << (Vs(d[d.length - 2], d[d.length - 1], l) + 2 & 3));
		}
		return u;
	}
	#T(e, t, n = 0) {
		let r = 0;
		if (n !== 0) {
			let i = e * 4;
			for (let e = 0; e < 4; e++) n & 1 << e && this.#_[i + e] >= 3 && (t ? this.#y : this.#v)[i + e] === 0 && (r |= 1 << e);
		}
		let i = e * 2 + +!!t, a = r << 16 | this.#C(e, t), o = this.#b[i];
		if (o && this.#x[i] === a) return o;
		let { ports: s, xIndex: c, yIndex: l, xs: u, ys: d, W: f, H: p, level: m, upright: h } = this.#e, g = this.#t[e], _;
		if (g.groupBorder) {
			let n = g.groupBorder, i = n.x + n.width, a = n.y + n.height, o = n.x + n.width / 2, s = n.y + n.height / 2;
			_ = /* @__PURE__ */ new Map();
			let v = (n, i, a, o) => {
				let s = n + pc[a], c = i + mc[a];
				if (s < 0 || c < 0 || s >= f || c >= p) return;
				let l = !(a & 1), u = l ? m : h, d = l ? i * f + Math.min(n, s) : Math.min(i, c) * f + n;
				if (u.block[d] === -2) return;
				let g = t ? a + 2 & 3 : a, v = i * f + n, y = _.get(v) ?? (/* @__PURE__ */ new Float64Array(4)).fill(1e400), b = e * 4 + a, x = r & 1 << a ? 0 : this.#_[b] ?? 0, S = $s[Math.min($s.length - 1, x)] ?? 0;
				y[g] = Math.min(y[g], o * .02 + S), _.set(v, y);
			}, y = c.get(n.x), b = c.get(i), x = l.get(n.y), S = l.get(a);
			for (let e = 0; e < p; e++) {
				let t = d[e];
				t < n.y + 18 || t > a - 12 || (y !== void 0 && v(y, e, _c, Math.abs(t - s)), b !== void 0 && v(b, e, hc, Math.abs(t - s)));
			}
			for (let e = 0; e < f; e++) {
				let t = u[e];
				t < n.x + 14 || t > i - 14 || (x !== void 0 && v(e, x, vc, Math.abs(t - o)), S !== void 0 && v(e, S, gc, Math.abs(t - o)));
			}
		} else {
			let n = hs(g);
			_ = /* @__PURE__ */ new Map();
			let i = (i, a, o) => {
				let s = c.get(i), u = l.get(a);
				if (s === void 0 || u === void 0) return;
				let d = (/* @__PURE__ */ new Float64Array(4)).fill(1e400);
				for (let s of o) {
					let o = 0;
					g.hasLoop && (t && s === gc || !t && s === vc) && (o += cc);
					let c = t ? s + 2 & 3 : s;
					if ((g.mountedAxis === "x" && (c === vc || c === gc) || g.mountedAxis === "y" && (c === _c || c === hc)) && (o += lc), !(r & 1 << c)) {
						let n = e * 4 + c, r = this.#_[n] ?? 0;
						o += $s[Math.min($s.length - 1, r)] ?? 0, (t ? this.#y[n] ?? 0 : this.#v[n] ?? 0) > 0 && r >= 3 && (o += ec);
					}
					d[s] = (Math.abs(i - n.x) + Math.abs(a - n.y)) * fc + o;
				}
				_.set(u * f + s, d);
			};
			for (let t of s[e]?.ys ?? []) t !== n.y && i(n.x, t, [0, 2]);
			for (let t of s[e]?.xs ?? []) t !== n.x && i(t, n.y, [1, 3]);
			i(n.x, n.y, [
				0,
				1,
				2,
				3
			]);
		}
		return this.#b[i] = _, this.#x[i] = a, _;
	}
	#E(e, t, n, r) {
		let { W: i, pToX: a, pToY: o, nearRow: s, nearCol: c } = this.#e, l = t === 0 ? s : c, u = t === 0 ? o[n] : a[n], d = t === 0 ? i : 1, f = e.use[n], p = e.routes[n], m = this.#g, h = 0, g = 0, _ = 0;
		if (p) {
			if (r) for (let e = 0; e < p.length; e++) {
				let t = m[p[e]];
				t >= 3 ? g++ : t !== 0 && h++;
			}
			_ = p.length - h - g;
		}
		let v = (t) => {
			let n = e.routes[t];
			if (n) {
				if (!r && !p) _ += n.length;
				else if (p) for (let e = 0; e < n.length; e++) {
					let t = n[e];
					r && m[t] !== 0 || p.includes(t) || _++;
				}
				else for (let e = 0; e < n.length; e++) m[n[e]] === 0 && _++;
			}
		};
		u > 0 && l[u - 1] === 1 && v(n - d), l[u] === 1 && v(n + d);
		let y = _ <= 2 ? _ * .35 : .7 + (_ - 2) * .65;
		return p ? r ? (h <= 3 ? h * .06 : .18 + (h - 3) * .25) + y : y : (f <= 2 ? f * .05 : .1 + (f - 2) * .5) + y;
	}
	#D(e, t, n) {
		let r = this.#E(e, t, n, !1);
		return e.unrelCrowd[n] = r, e.unrelCrowdDirty[n] = 0, r;
	}
	#O(e, t, n) {
		let r = t === 0 ? Rc : zc, i = t === 0 ? Ic : Lc;
		if (r[n] === this.#d) return i[n];
		let a = this.#E(e, t, n, !0);
		return r[n] = this.#d, i[n] = a, a;
	}
	#k(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return rl = 0, il = 0, 0;
		let s = this.#g, c = wc, l = n + 2 & 3, u = r < 0, d = r === n, f = u ? 0 : yc[r << 2 | n], p = 0, m = 0, h = 0;
		for (let t = 0; t < o.length; t++) {
			let g = o[t], _ = g >> 4, v = s[_];
			if (v === 2) continue;
			let y = (g >> 2 & 3) + 2 & 3, b = g & 3;
			if (!u && (r === y || r === b)) continue;
			if (l !== y && l !== b) {
				if (d && b === (y + 2 & 3) && (p += v === 0 ? 1 : oc, p > i)) return p;
				continue;
			}
			if (v === 3 && l === y || v === 4 && l === b) continue;
			let x = f - yc[(y === l ? b : y) << 2 | n], S = n, C = c[e], w = 9;
			for (; C !== -1;) {
				let e = a[C >> 2], t = -1;
				if (e) for (let n = 0; n < e.length; n++) {
					let r = e[n];
					if (r >> 4 === _) {
						t = r;
						break;
					}
				}
				if (t < 0) break;
				let n = C & 3, r = n + 2 & 3, i = (t >> 2 & 3) + 2 & 3, o = i === S ? t & 3 : i;
				if (r !== o) {
					w = yc[r << 2 | S] - yc[o << 2 | S];
					break;
				}
				S = n, C = c[C];
			}
			if (w !== 9) {
				let e = v === 0 ? 1 : oc;
				if (u) w >= 0 && (m += e), w <= 0 && (h += e);
				else if ((w > 0 ? 1 : w < 0 ? -1 : 0) != (x > 0 ? 1 : x < 0 ? -1 : 0) && (p += e, p > i)) return p;
			}
		}
		return u && (rl = m, il = h), p;
	}
	#A(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === vc) return n >= c && n - (c + 2) < uc;
			if (r === gc) return n <= i.y && i.y - 2 - n < uc;
		}
		if (s) {
			if (r === _c) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < uc;
			}
			if (r === hc) return t <= i.x && i.x - 2 - t < uc;
		}
		return !1;
	}
	#j(e) {
		let t = yl();
		this.#d = t;
		let n = this.#g, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = wl(e.style), u = Tl(Mu(e, !1)), d = Tl(Mu(e, !0));
		for (let e = 0; e < r.length; e++) {
			let { from: t, to: f } = r[e];
			if (t === s && f === c || t === c && f === s) n[e] = 2;
			else if (t === s || t === c || f === s || f === c) {
				let r = a[e], p = o[e], m = t === s && u !== 0 && r === u || f === c && d !== 0 && p === d, h = t === c && d !== 0 && r === d || f === s && u !== 0 && p === u, g = l !== 0 && i[e] === l && (m || h);
				n[e] = g ? m ? 3 : 4 : 1;
			} else n[e] = 0;
		}
		let f = Kc;
		f.fill(Qs, 0, Gc), e.contained !== !0 && (f[0] = 1);
		for (let t of e.home) t + 1 < f.length && (f[t + 1] = 1);
		let { W: p, pToX: m, pToY: h, nearRow: g, nearCol: _ } = this.#e, v = kc, y = Ac, b = jc, x = Mc, S = Fc, C = Xc, w = el, T = this.#u, E = !1, D = (e) => {
			if (e) for (let r = 0; r < e.length; r++) {
				let i = e[r], a = T[i];
				if (!a) continue;
				let o = n[i] >= 3;
				o && (E = !0);
				for (let e = 0; e + 1 < a.length; e++) {
					let n = a[e], r = a[e + 1];
					e > 0 && (b[n] = t);
					let i = Math.abs(n - r) === 1, s = Math.min(n, r);
					if (i) {
						v[s] = t, o && (x[s] = t, C[m[s]] = t);
						let e = h[s];
						e > 0 && g[e - 1] === 1 && (v[s - p] = t), g[e] === 1 && (v[s + p] = t);
					} else {
						y[s] = t, o && (S[s] = t, w[h[s]] = t);
						let e = m[s];
						e > 0 && _[e - 1] === 1 && (y[s - 1] = t), _[e] === 1 && (y[s + 1] = t);
					}
				}
			}
		};
		D(this.#l[s]), c !== s && D(this.#l[c]), this.#o = E;
		let O = this.#c.get(e);
		this.#s = O !== void 0;
		for (let { level: e, line: n } of O ?? []) {
			let r = this.#e.H;
			if (e) for (let e = 0; e + 1 < p; e++) Nc[n * p + e] = t;
			else for (let e = 0; e + 1 < r; e++) Pc[e * p + n] = t;
		}
		return t;
	}
	#M(e, t, n) {
		let { run: r, starts: i, goals: a, startX: o, startY: s, goalX: c, goalY: l } = n;
		if (t.length < 2) return 1e400;
		let u = this.#e, { xs: d, ys: f, W: p, vertexUse: m, vertexRoutes: h } = u, g = this.#t[e.from], _ = this.#t[e.to], v = _.groupBorder, y = t[0], b = Vs(y, t[1], p), x = i.get(y)?.[b] ?? 1e400;
		if (!Number.isFinite(x)) return 1e400;
		let S = Kc, C = this.#g, w = b, T = -1, E = t.length - 1;
		for (let n = 0; n < E; n++) {
			let i = t[n], y = t[n + 1], b = Vs(i, y, p), D = i / p | 0, O = i - D * p, k = y / p | 0, A = y - k * p, j = !(b & 1), M = j ? u.level : u.upright, N = j ? D * p + Math.min(O, A) : Math.min(D, k) * p + O, P = M.block[N];
			if (P === -2 || P >= 0 && (P !== e.from && P !== e.to || M.door[N] === 0)) return 1e400;
			let F = Math.abs(j ? d[A] - d[O] : f[k] - f[D]), I = S[M.zone[N] + 1], ee = j ? D === s && g.mountedAxis !== "y" || D === l && _.mountedAxis !== "y" : O === o && g.mountedAxis !== "x" || O === c && _.mountedAxis !== "x", te = M.border[N] === 1 && !ee, ne = (this.#o && (j ? Mc : Fc)[N] === r ? tc : 1) * (this.#s && (j ? Nc : Pc)[N] === r ? rc : 1), re = M.zone[N];
			n > 0 && re !== T && (x += this.#N(T, re)), T = re;
			let L = F * I * (M.badge[N] === 1 ? ms : 1) * (te ? ps : 1) * ne * (M.nearUse[N] === 0 ? 1 : 1 + this.#O(M, +!j, N));
			if (n > 0 && b !== w) {
				L += Zs;
				let t = d[O], n = f[D];
				this.#A(e.to, t, n, b) && (L += dc), this.#A(e.from, t, n, w + 2 & 3) && (L += dc);
			}
			if (n > 0 && m[i] !== 0) {
				let e = h[i];
				if (e) {
					let r = w + 2 & 3, i = b === w, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = C[s >> 4];
						if (c === 2) continue;
						let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
						c === 0 && Gs(r, b, l, u) && (a += ac), b !== l && b !== u && (c === 3 && r === l || c === 4 && r === u || (r !== l && r !== u ? i && u === (l + 2 & 3) : Ks(h, s, t, n, p, w, b)) && (a += c === 0 ? 1 : oc));
					}
					L += nc * a;
				}
			}
			let R = a.get(y)?.[b] ?? 1e400;
			if (n === E - 1 && !Number.isFinite(R)) return 1e400;
			Number.isFinite(R) && (L += R + (!v && b === vc ? sc : 0)), n === 0 && !g.groupBorder && b === gc && (L += sc), x += L, w = b;
		}
		return x;
	}
	#N(e, t) {
		return Kc[e + 1] > 1 || Kc[t + 1] > 1 ? ic : 0;
	}
	#P(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = hs(n), a = hs(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0;
		return {
			run: this.#j(e),
			starts: this.#T(e.from, !1, this.#w(e.from, !1, e)),
			goals: this.#T(e.to, !0, this.#w(e.to, !0, e)),
			startX: o,
			startY: s,
			goal: a,
			goalX: c,
			goalY: l
		};
	}
	find(e, t) {
		let n = this.#n[e], r = this.#P(n), i = t ? this.#M(n, t, r) : 1e400;
		if (t && i <= this.#f[e] + 1e-6 && !this.#F(e)) return;
		let a = this.#H(n, r, i - 1e-7);
		return this.#f[e] = a < 0 ? i : Cc[a], a >= 0 && (this.#p[e] = ++this.#h), this.#m[e] = this.#h, a < 0 ? void 0 : Cl(a);
	}
	costOf(e, t) {
		let n = this.#n[e];
		return this.#M(n, t, this.#P(n));
	}
	#F(e) {
		let { from: t, to: n } = this.#n[e], r = this.#m[e];
		return [t, n].some((e) => this.#l[e]?.some((e) => this.#g[e] >= 3 && this.#p[e] > r));
	}
	#I(e, t, n, r) {
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = Uc, m = Wc, h = Qc, g = Jc, _ = Yc, v = $c;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = this.#o, b = Xc, x = el, S = (e, n, r, i, a, o) => {
			if (!y) {
				for (let t = 0; t < r; t++) {
					let r = n[t];
					e[t] = r < a ? a - r : r > o ? r - o : 0;
				}
				return;
			}
			let s = Sl(n, a), c = Sl(n, o + 1e-9) - 1;
			for (let t = Math.max(0, s); t <= Math.min(r - 1, c); t++) e[t] = 0;
			for (let o = Math.min(r - 1, s - 1); o >= 0; o--) {
				let c = n[o], l = o + 1 < r ? n[o + 1] : a, u = Math.min(l, a) - c, d = o + 1 < s ? e[o + 1] : 0;
				e[o] = d + (i[o] === t ? u * tc : u);
			}
			for (let a = Math.max(0, c + 1); a < r; a++) {
				let r = n[a], s = a > 0 ? n[a - 1] : o, l = r - Math.max(s, o), u = a - 1 > c ? e[a - 1] : 0;
				e[a] = u + (a > 0 && i[a - 1] === t ? l * tc : l);
			}
		};
		f ? (S(_, i, o, b, f.x, f.x + f.width), S(v, a, s, x, f.y, f.y + f.height)) : (S(_, i, o, b, r.x, r.x), S(v, a, s, x, r.y, r.y));
		let C = s, w = -1, T = o, E = -1, D = 1e400;
		for (let [e, r] of n) {
			p[e] = t;
			let n = e * 4, i = r[0], a = r[1], o = r[2], s = r[3];
			m[n] = i, m[n + 1] = a, m[n + 2] = o, m[n + 3] = s;
			let u = l[e], d = c[e], y = Math.min(i, a, o, s);
			if (f) y < D && (D = y);
			else {
				let e = y - (_[d] + v[u]);
				e < D && (D = e);
			}
			Number.isFinite(i) && (h[u] = 1, u < C && (C = u), u > w && (w = u)), Number.isFinite(a) && (g[d] = 1, d < T && (T = d), d > E && (E = d));
		}
		(!Number.isFinite(D) || D < 0) && (D = 0);
		let O = (e) => e.groupBorder ? [
			o,
			-1,
			s,
			-1
		] : [
			Sl(i, e.station.x - 20),
			Sl(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			Sl(a, e.station.y - 20),
			Sl(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[ul, dl, fl, pl] = O(u), [ml, hl, gl, _l] = O(d), al = C, ol = w, sl = T, cl = E, ll = D;
	}
	#L(e, t, n, r, i, a) {
		let { pToX: o, pToY: s } = this.#e, c = Cc, l = wc, u = Tc, d = Qc, f = Jc, p = Yc, m = $c, h = al, g = ol, _ = sl, v = cl, y = ll, b = 0;
		for (let [x, S] of e) {
			let e = s[x], C = o[x], w = p[C] + m[e] + y;
			for (let o = 0; o < 4; o++) {
				let s = S[o];
				if (!Number.isFinite(s)) continue;
				let p = w;
				if (!r) {
					let r = o === hc ? d[e] === 1 && t >= C ? 0 : v >= C ? 1 : 2 : o === _c ? d[e] === 1 && t <= C ? 0 : _ <= C ? 1 : 2 : o === gc ? f[C] === 1 && n >= e ? 0 : g >= e ? 1 : 2 : f[C] === 1 && n <= e ? 0 : h <= e ? 1 : 2;
					p += r * Zs;
				}
				let m = s + p;
				if (m > a) continue;
				let y = x * 4 + o;
				c[y] = s, l[y] = -1, u[y] = i, b + 1 >= tl.length && xl();
				let T = tl, E = nl, D = ++b, O = D >> 1, k = T[O];
				for (; k > m;) T[D] = k, E[D] = E[O], D = O, O = D >> 1, k = T[O];
				T[D] = m, E[D] = y;
			}
		}
		return b;
	}
	#R(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? kc : Ac)[t] === n ? (e === 0 ? Rc : zc)[t] === n ? (e === 0 ? Ic : Lc)[t] : this.#O(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#D(r, e, t);
	}
	#z(e, t, n, r) {
		let i = e << 1 | n;
		if (Oc[i] === r) return Dc[i];
		let a = 0, o = this.#e.vertexRoutes[e];
		if (o) {
			let e = this.#g;
			for (let n = 0; n < o.length; n++) {
				let r = o[n], i = e[r >> 4];
				if (i === 2) continue;
				let s = (r >> 2 & 3) + 2 & 3, c = r & 3;
				t !== s && t !== c && c === (s + 2 & 3) && (a += i === 0 ? 1 : oc);
			}
		}
		return Oc[i] = r, Dc[i] = a, Dc[i];
	}
	#B(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#A(t, o, s, a) && (c += dc), this.#A(e, o, s, i) && (c += dc), c;
	}
	#V(e, t, n) {
		let r = this.#e.vertexRoutes[e];
		if (!r) return 0;
		let i = this.#g, a = t + 2 & 3, o = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			i[t >> 4] === 0 && Gs(a, n, (t >> 2 & 3) + 2 & 3, t & 3) && o++;
		}
		return o;
	}
	#H(e, t, n) {
		let { run: r, starts: i, goals: a, startX: o, startY: s, goal: c, goalX: l, goalY: u } = t, d = this.#e, { W: f, vertexUse: p, pToX: m, pToY: h } = d, g = this.#t[e.from], _ = this.#t[e.to], v = !!_.groupBorder, y = !!g.groupBorder;
		this.#I(e, r, a, c);
		let b = Cc, x = wc, S = Tc, C = bl(), w = C + 2, T = Uc, E = Kc, D = Qc, O = Jc, k = Yc, A = $c, j = al, M = ol, N = sl, P = cl, F = ll, I = n, ee = d.level.block, te = d.level.zone, ne = d.level.plainBase, re = d.level.fullBase, L = d.level.nearUse, R = d.upright.block, z = d.upright.zone, ie = d.upright.plainBase, ae = d.upright.fullBase, oe = d.upright.nearUse, se = this.#o, ce = this.#s, B = g.mountedAxis === "y" ? -1 : s, V = _.mountedAxis === "y" ? -1 : u, H = g.mountedAxis === "x" ? -1 : o, U = _.mountedAxis === "x" ? -1 : l, le = e.from, ue = e.to, de = f - 1, fe = d.H - 1, pe = (e, t) => e >= ul && e <= dl && t >= fl && t <= pl || e >= ml && e <= hl && t >= gl && t <= _l, W = this.#L(i, l, u, v, C, I), G = tl, K = nl, q = G.length;
		for (; W > 0 && !(G[1] > I);) {
			let e = K[1], t = W--;
			if (t > 1) {
				let e = G[t], n = K[t];
				G[t] = 1e400;
				let r = 1, i = W >> 1;
				for (; r <= i;) {
					let t = r << 1, n = t + Number(G[t + 1] < G[t]), i = G[n];
					if (i >= e) break;
					G[r] = i, K[r] = K[n], r = n;
				}
				G[r] = e, K[r] = n;
			}
			let n = S[e];
			if (n & 1) continue;
			S[e] = n + 1;
			let i = e >> 2, a = h[i], o = m[i], s = e & 3, c = b[e], g = n === C;
			if (!g && (v || (s & 1 ? a === u : o === l)) && T[i] === r && Number.isFinite(Wc[i * 4 + s])) return e;
			let _ = s + 2 & 3, me = s & 1 ? z[s === gc ? i - f : i] : te[s === hc ? i - 1 : i], he = a === B || a === V, ge = o === H || o === U, _e = g ? 0 : p[i], ve = !1, ye = pe(o, a), be = g ? s + 1 : 4;
			for (let t = g ? s : 0; t < be; t++) {
				if (t === _) continue;
				let n = o, m = a, h, B, V, H = t & 1;
				if (H === 0) {
					if (t === hc) {
						if (o >= de) continue;
						n = o + 1, h = i + 1, B = i;
					} else {
						if (o <= 0) continue;
						n = o - 1, h = i - 1, B = i - 1;
					}
					let e = ee[B];
					if (e !== -1 && (e === -2 || e !== le && e !== ue || d.level.door[B] === 0)) continue;
					V = (he ? ne[B] : re[B]) * E[te[B] + 1], se && Mc[B] === r && (V *= tc), ce && Nc[B] === r && (V *= rc);
				} else {
					if (t === gc) {
						if (a >= fe) continue;
						m = a + 1, h = i + f, B = i;
					} else {
						if (a <= 0) continue;
						m = a - 1, h = i - f, B = i - f;
					}
					let e = R[B];
					if (e !== -1 && (e === -2 || e !== le && e !== ue || d.upright.door[B] === 0)) continue;
					V = (ge ? ie[B] : ae[B]) * E[z[B] + 1], se && Fc[B] === r && (V *= tc), ce && Pc[B] === r && (V *= rc);
				}
				let U = 0, be = H === 0 ? te[B] : z[B];
				be !== me && !g && (U += this.#N(me, be)), t !== s && (U += Zs, ye && (U += this.#B(le, ue, o, a, _, t)));
				let xe = 0, Se = !1;
				if ((v || (H === 0 ? n === l : m === u)) && T[h] === r) {
					let e = Wc[h * 4 + t];
					Number.isFinite(e) && (xe = e + (!v && t === vc ? sc : 0), Se = !0);
				}
				g && !y && t === gc && (xe += sc);
				let J = c + (V + U + xe), Ce = h << 2 | t, we = S[Ce] >= C ? b[Ce] : 1e400;
				if (we <= J) continue;
				if (Bc[h] === r && !Se && !pe(n, m)) {
					let e = J - Hc[h] - Zs;
					if (e >= 0) {
						let t = Vc[h], n = t & 1 ? z[t === gc ? h - f : h] : te[t === hc ? h - 1 : h];
						if (e >= (p[h] === 0 ? 0 : nc) + (n === be ? 0 : ic)) continue;
					}
				}
				let Te = 0;
				!v && !Se && (Te = (H === 0 ? t === hc ? D[a] === 1 && l >= n ? 0 : P >= n ? 1 : 2 : D[a] === 1 && l <= n ? 0 : N <= n ? 1 : 2 : t === gc ? O[o] === 1 && u >= m ? 0 : M >= m ? 1 : 2 : O[o] === 1 && u <= m ? 0 : j <= m ? 1 : 2) * Zs);
				let Ee = Se ? 0 : k[n] + A[m] + F + Te;
				if (J + Ee > I) continue;
				if ((H === 0 ? L[B] : oe[B]) !== 0) {
					let e = H === 0 ? d.level : d.upright, t = (H === 0 ? kc : Ac)[B] !== r && e.unrelCrowdDirty[B] === 0 ? e.unrelCrowd[B] : this.#R(H, B, r);
					if (V *= 1 + t, J = c + (V + U + xe), J >= we || J + Ee > I) continue;
				}
				if (_e !== 0) {
					let n = d.vertexDirs[i];
					if (n !== 0) {
						let a = d.vertexStraightH[i], o = d.vertexStraightV[i], l = _e < 255 && _e === a + o, u = 1 << _, f;
						if (t === s && (l || (n & u) === 0)) {
							let e = H === 0 ? o : a;
							f = e === 0 && _e < 255 ? 0 : jc[i] === r ? this.#z(i, t, H, r) : e;
						} else if ((n & u) === 0) f = 0;
						else if (l) ve ||= (this.#k(e, i, s, -1, 0), !0), f = t === (s + 3 & 3) ? rl : il;
						else {
							let n = Math.min(I - Ee, we);
							f = this.#k(e, i, s, t, (n - J) / nc + 1e-9);
						}
						if (t !== s && !l && (f += ac * this.#V(i, s, t)), f > 0 && (J = c + (V + U + nc * f + xe), J >= we || J + Ee > I)) continue;
					}
				}
				Se && J + 1e-6 < I && (I = J + 1e-6);
				let De = J + Ee;
				S[Ce] = w, b[Ce] = J, x[Ce] = e, (Bc[h] !== r || J < Hc[h]) && (Bc[h] = r, Hc[h] = J, Vc[h] = t), W + 1 >= q && (xl(), G = tl, K = nl, q = G.length);
				let Oe = ++W, ke = Oe >> 1, Ae = G[ke];
				for (; Ae > De;) G[Oe] = Ae, K[Oe] = K[ke], Oe = ke, ke = Oe >> 1, Ae = G[ke];
				G[Oe] = De, K[Oe] = Ce;
			}
		}
		return -1;
	}
}, Dl = 48;
function Ol(e, t = Dl, n = 76) {
	if (e.length === 0) return {
		x: 0,
		y: 0,
		width: 400,
		height: 300
	};
	let r = Math.min(...e.map((e) => e.x)) - t, i = Math.min(...e.map((e) => e.y)) - t - n, a = Math.max(...e.map((e) => e.x + e.width)) + t, o = Math.max(...e.map((e) => e.y + e.height)) + t;
	return {
		x: r,
		y: i,
		width: a - r,
		height: o - i
	};
}
// src/scene/routeSpread.ts
var kl = 10, Al = 18, jl = 28, Ml = 30, Nl = 4, Pl = 40, Fl = 76, Il = 96, Ll = 18, Rl = 20, zl = 3.5, Bl = 5, Vl = .5, Hl = 6, Ul = 4, Wl = (e, t) => e < 0 || e === t ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Gl(e, t, n, r, i) {
	let a = e.length, o = t.length, s = t[r] === e[n] ? 1 : -1, c = s === 1 ? r : r + 1, l = n, u = c;
	for (; l > 0;) {
		let n = u - s;
		if (n < 0 || n >= o || t[n] !== e[l - 1]) break;
		l--, u = n;
	}
	let d = n + 1, f = c + s;
	for (; d + 1 < a;) {
		let n = f + s;
		if (n < 0 || n >= o || t[n] !== e[d + 1]) break;
		d++, f = n;
	}
	let p = (e, t, n) => t >= 0 && t < n.length ? Vs(e, n[t], i) : -1, m = e[d], h = Vs(e[d - 1], m, i), g = Wl(p(m, d + 1, e), h) - Wl(p(m, f + s, t), h), _ = e[l], v = Vs(e[l + 1], _, i), y = Wl(p(_, u - s, t), v) - Wl(p(_, l - 1, e), v), b = Math.sign(g), x = Math.sign(y), S = b !== 0 && x !== 0 && b !== x ? b * .1 : b && x ? b * 2 : b || x || -1;
	return {
		lo: l,
		hi: d,
		left: S
	};
}
function Kl(e, t, n, r) {
	if (!t) return;
	let i = !1, a = 1e400;
	for (let t of r) {
		if (t.groupBorder) continue;
		let r = t.station.x + t.station.width / 2;
		if (Math.abs(n - r) > t.station.width / 2) continue;
		let o = t.station.y + t.station.height / 2, s = Math.abs(n - r) < 1;
		for (let n of e) if (n.pt) {
			if (Math.abs(n.hi - o) < 1 && n.lo < o - .5) return;
			s && Math.abs(n.lo - o) < 1 && n.hi > o + .5 && (i = !0, t.area.width < a && (a = t.area.width));
		}
	}
	return i && a > Pl ? a : void 0;
}
function ql(e, t, n, r) {
	for (let i of r) {
		let r = i.station.x + i.station.width / 2, a = i.station.y + i.station.height / 2;
		if (t && Math.abs(n - r) < 1 && e.some((e) => e.lo < a - .5 && Math.abs(e.hi - a) < 1)) return "negative";
		if (!t && Math.abs(n - a) < 1 && e.some((e) => e.hi > r + .5 && Math.abs(e.lo - r) < 1)) return "positive";
	}
}
function Jl(e, t) {
	for (let n of e.st) {
		let e = n.e;
		if (e) for (let n of t.st) {
			let t = n.e;
			if (t && (e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to)) return !0;
		}
	}
	return !1;
}
function Yl(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i], o = i * n;
		for (let s = 0; s < n; s++) {
			let c = t[o + s];
			if (i === s || c === 0 || Math.abs(c) >= Vl) continue;
			let l = e[s];
			if (Jl(a, l)) continue;
			let u = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === s || !Jl(e[r], l)) continue;
				let n = t[o + r];
				Math.abs(n) >= Vl && (u += Math.sign(n));
			}
			u !== 0 && r.push([
				i,
				s,
				Math.sign(u) * Math.abs(c)
			]);
		}
	}
	for (let [e, i, a] of r) t[e * n + i] = a, t[i * n + e] = -a;
}
function Xl(e, t) {
	return !(e.al && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.ah && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.al && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.ah && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function Zl(e) {
	let t = 1e400, n = -1e400, r = 0, i = !1;
	for (let a of e) a.lo < t && (t = a.lo), a.hi > n && (n = a.hi), r += a.ln, a.pt && (i = !0);
	return {
		st: e,
		lo: t,
		hi: n,
		ln: r / e.length,
		pt: i
	};
}
function Ql(e, t, n, r, i, a) {
	let o = e.length, s = /* @__PURE__ */ new Map(), c = (e, t, n, r) => {
		let i = s.get(e);
		i || (i = {
			h: t,
			rr: n,
			is: [],
			th: 0,
			sp: 0,
			cx: 0,
			cy: 0
		}, s.set(e, i)), i.is.push(r);
	};
	for (let t = 0; t < o; t++) {
		let n = e[t].e;
		if (!n?.style) continue;
		let r = +(n.style === "dashed"), i = Mu(n, !1), a = Mu(n, !0);
		if (i !== "none") {
			let e = +(i === "in");
			c((n.from * 2 + e) * 2 + r, n.from, e, t);
		}
		if (a !== "none" && (n.to !== n.from || a !== i)) {
			let e = +(a === "in");
			c((n.to * 2 + e) * 2 + r, n.to, e, t);
		}
	}
	let l = [];
	for (let n of s.values()) {
		if (n.is.length < 2) continue;
		let r = 1e400, i = -1e400;
		for (let t of n.is) {
			let a = e[t];
			a.lo < r && (r = a.lo), a.hi > i && (i = a.hi), a.e && (a.e.from === n.h && a.as || a.e.to === n.h && a.ae) && (n.th = 1);
		}
		let a = t[n.h];
		n.sp = i - r, a && (n.cx = a.station.x + a.station.width / 2, n.cy = a.station.y + a.station.height / 2), l.push(n);
	}
	if (l.length === 0) return e.map((e) => ({
		st: [e],
		lo: e.lo,
		hi: e.hi,
		ln: e.ln,
		pt: e.pt
	}));
	l.sort((e, t) => t.is.length - e.is.length || t.th - e.th || t.sp - e.sp || e.cx - t.cx || e.cy - t.cy || e.rr - t.rr);
	let u = (e, t, n, r) => r === 0 || t.to === n ? e.td : -e.td, d = (t, n, r, i) => {
		let a = e[t], o = e[n], s = a.e, c = o.e;
		return !!s && !!c && a.r !== o.r && !(s.from === c.from && s.to === c.to || s.from === c.to && s.to === c.from) && u(a, s, r, i) === u(o, c, r, i) && Xl(a, o);
	}, f = (t, n, r, i) => {
		let a = e[t], o = e[n];
		return Math.min(a.hi, o.hi) - Math.max(a.lo, o.lo) > .5 && d(t, n, r, i);
	}, p = new Uint8Array(o), m = new Uint8Array(o), h = new Uint8Array(o), g = [], _ = new Int32Array(o).fill(-1);
	for (let e of l) {
		let t = e.is.filter((e) => !p[e]);
		if (t.length < 2) continue;
		m.fill(0), h.fill(0);
		for (let e of t) m[e] = 1;
		let n = (t, n) => {
			for (let r = 0; r < o; r++) {
				if (r === t || r === n || m[r] && d(t, r, e.h, e.rr) && d(n, r, e.h, e.rr)) continue;
				let a = i(t, r);
				if (Math.abs(a) < Vl) continue;
				let o = i(n, r);
				if (Math.abs(o) >= Vl && Math.sign(a) !== Math.sign(o)) return !0;
			}
			return !1;
		};
		for (let r of t) {
			if (h[r]) continue;
			let i = [r];
			h[r] = 1;
			for (let r = 0; r < i.length; r++) {
				let a = i[r];
				for (let r of t) !h[r] && f(a, r, e.h, e.rr) && i.every((t) => d(t, r, e.h, e.rr) && !n(t, r)) && (h[r] = 1, i.push(r));
			}
			if (i.length >= 2) {
				for (let e of i) p[e] = 1, _[e] = g.length;
				g.push(i);
			}
		}
	}
	if (g.length > 0) {
		let t = Array.from({ length: o }, () => []);
		for (let e of l) for (let n of e.is) t[n].push(e);
		let a = (t, n) => Math.max(e[t].lo, e[n].lo) - Math.min(e[t].hi, e[n].hi) >= Al, s = (e, n) => t[e].some((t) => t.is.includes(n) && d(e, n, t.h, t.rr)), c = (e, t, i) => n.has((e * r + t) * 2 + +(i === "dashed")), u = (t, n) => {
			let r = e[t], i = e[n], a = r.e, o = i.e;
			return !!a?.style && !!o && a.style === o.style && r.td === i.td && !a.bothWays && !o.bothWays && c(a.from, o.to, a.style) && c(o.from, a.to, a.style) && Xl(r, i);
		}, m = (t, n) => {
			let r = e[t], i = e[n], a = r.td === 1 ? r.lo < i.lo : r.hi > i.hi, o = (a ? r : i).e, s = (a ? i : r).e;
			return !!o?.style && !!s && (o.from === s.from || o.to === s.to || c(o.from, s.to, o.style));
		}, h = (e, t, n) => {
			for (let r = 0; r < o; r++) {
				if (n.has(r)) continue;
				let a = i(e, r);
				if (Math.abs(a) < Vl) continue;
				let o = i(t, r);
				if (Math.abs(o) >= Vl && Math.sign(a) !== Math.sign(o)) return !0;
			}
			return !1;
		};
		for (let t = !0; t;) {
			t = !1;
			for (let n of l) for (let r of n.is) for (let i of n.is) {
				if (i <= r) continue;
				let o = _[r], c = _[i];
				if (o < 0 && c < 0 || o >= 0 && o === c || !f(r, i, n.h, n.rr)) continue;
				let l = o >= 0 ? g[o] : [r], d = c >= 0 ? g[c] : [i];
				if (!l.every((e) => d.every((t) => s(e, t) || u(e, t) || a(e, t) && m(e, t)))) continue;
				let v = [...l, ...d], y = e[r].td;
				if (!v.every((t) => e[t].td === y && !e[t].e?.bothWays) || h(r, i, new Set(v))) continue;
				let b = o >= 0 ? o : c;
				o >= 0 && c >= 0 && (g[c] = []), g[b] = v;
				for (let e of v) _[e] = b, p[e] = 1;
				t = !0;
			}
		}
	}
	let v = [];
	for (let t of g) {
		if (t.length < 2) continue;
		let n = a();
		v.push(Zl(t.map((t) => {
			let r = e[t];
			return r.tk = n, r;
		})));
	}
	for (let t = 0; t < o; t++) if (!p[t]) {
		let n = e[t];
		v.push({
			st: [n],
			lo: n.lo,
			hi: n.hi,
			ln: n.ln,
			pt: n.pt
		});
	}
	return v;
}
var $l = /* @__PURE__ */ new Float64Array(256);
function eu(e, t, n, r, i, a, o, s, c) {
	let { up: l, fx: u } = e, d = (e) => {
		let d = e.length;
		if (d < 2) return;
		for (let t = 0; t < d; t++) e[t].gi = t;
		let f = d * d;
		$l.length < f && ($l = new Float64Array(Math.max(f, $l.length * 2)));
		let p = $l;
		p.fill(9, 0, f);
		let m = (n, r) => {
			if (n === r) return 0;
			let i = n * d + r, a = p[i];
			return a === 9 && (a = t(e[n], e[r], l), p[i] = a, p[r * d + n] = a === 0 ? 0 : -a), a;
		}, h = Ql(e, n, i, a, m, c);
		for (let e of h) if (e.st.length > 1) for (let t of e.st) t.sh = !0;
		let g = h.length;
		if (g < 2) return;
		let _ = new Float64Array(g * g);
		for (let e = 0; e < g; e++) {
			let t = h[e].st;
			for (let n = e + 1; n < g; n++) {
				let r = 0, i = 0, a = 0, o = 0;
				for (let e of t) for (let t of h[n].st) {
					let n = m(e.gi, t.gi);
					n !== 0 && (Math.abs(n) >= Vl ? (r += n, i++) : (a += n, o++));
				}
				let s = i > 0 && r !== 0 ? r : o > 0 ? a / o : 0;
				_[e * g + n] = s, _[n * g + e] = s === 0 ? 0 : -s;
			}
		}
		Yl(h, _, g);
		let v = Array.from({ length: g }, (e, t) => t), y = [];
		for (; v.length > 0;) {
			let e = 0, t = -1, n = 1e400, r = 1e400;
			for (let i = 0; i < v.length; i++) {
				let a = v[i], o = a * g, s = 0, c = 0;
				for (let e of v) {
					if (a === e) continue;
					let t = _[o + e];
					t > 0 && (s += t), c += t;
				}
				let l = h[a], u = t >= 0 ? h[t] : void 0;
				(s < n - 1e-9 || Math.abs(s - n) <= 1e-9 && (c < r - 1e-9 || Math.abs(c - r) <= 1e-9 && u && (l.ln - u.ln || l.lo - u.lo) < 0)) && (e = i, t = a, n = s, r = c);
			}
			v.splice(e, 1), y.push(t);
		}
		for (let e = 0; e < g; e++) {
			let e = !1;
			for (let t = 0; t + 1 < g; t++) {
				let n = y[t], r = y[t + 1];
				_[n * g + r] > 1e-9 && (y[t] = r, y[t + 1] = n, e = !0);
			}
			if (!e) break;
		}
		let b = y.map((e) => h[e]), x = new Int32Array(g), S = 0, C = !1;
		for (let e = 0; e < g; e++) {
			let t = b[e];
			t.pt && (C = !0);
			let n = 0;
			for (let r = 0; r < e; r++) {
				let e = b[r];
				Math.min(t.hi, e.hi) - Math.max(t.lo, e.lo) > -.5 && (n = Math.max(n, x[r] + 1));
			}
			x[e] = n, n > S && (S = n);
		}
		if (S === 0) return;
		let w = r.length > 0 ? ql(e, l, u, r) : void 0, T = C && !w ? Kl(e, l, u, n) : void 0, E = T === void 0 ? 0 : Math.min(Il, T), D = w ? Math.min(Rl, Math.max(Ll, S * Nl)) : T === void 0 ? C ? Math.min(Pl, Math.max(jl, S * Nl)) : Math.max(Ml, S * Nl) : Math.min(E, Math.max(Math.min(Fl, E), S * Nl)), O = Math.min(kl, D / S), k = 0;
		if (!w) {
			let t = -D, r = D, i = 1e400, a = -1e400;
			for (let t of e) t.lo < i && (i = t.lo), t.hi > a && (a = t.hi);
			i += 1, --a;
			let c = (e, n, o = n) => {
				let s = l ? e.y : e.x, c = s + (l ? e.height : e.width);
				if (a <= s || i >= c) return;
				let d = l ? e.x : e.y, f = d + (l ? e.width : e.height);
				f <= u ? t = Math.max(t, f + (l ? n : o) - u) : d >= u && (r = Math.min(r, d - n - u));
			};
			for (let e of n) e.groupBorder || (c(e.area, 1.5, xs), e.labelArea && c(e.labelArea, 1.5, xs));
			let d = (e) => {
				e < u ? t = Math.max(t, e + Bl - u) : e > u && (r = Math.min(r, e - Bl - u));
			};
			for (let { rect: e } of o) {
				let t = l ? e.y : e.x;
				if (a <= t || i >= t + (l ? e.height : e.width)) continue;
				let n = l ? e.x : e.y;
				d(n), d(n + (l ? e.width : e.height));
			}
			for (let e of s) c(e, 2);
			if (C && T === void 0) {
				let i = (e, n) => {
					if (!e || e.groupBorder) return;
					if (l) {
						let t = e.station.y + e.station.height / 2;
						if (Math.abs(n.lo - t) < 1 && n.hi > t + .5) return;
					}
					let i = (l ? e.station.x : e.station.y) + 2, a = (l ? e.station.x + e.station.width : e.station.y + e.station.height) - 2;
					u >= i - 1 && u <= a + 1 && (t = Math.max(t, i - u), r = Math.min(r, a - u));
				};
				for (let t of e) t.pt && t.e && (t.as && i(n[t.e.from], t), t.ae && i(n[t.e.to], t));
			}
			if (r - t >= S * (zl + .05)) {
				O = Math.max(zl, Math.min(O, (r - t) / S));
				let e = S * O / 2;
				-e < t ? k = t + e : e > r && (k = r - e);
			}
		}
		for (let e = 0; e < g; e++) {
			let t = x[e], n = w === "negative" ? (t - S) * O : w === "positive" ? t * O : (t - S / 2) * O + k;
			for (let t of b[e].st) t.o = n, t.sh = !0;
		}
	};
	if (e.st.length < 2) return;
	e.st.sort((e, t) => e.lo - t.lo);
	let f = [], p = -1e400;
	for (let t of e.st) t.lo < p - .5 ? f.push(t) : (f.length >= 2 && d(f), f = [t]), t.hi > p && (p = t.hi);
	f.length >= 2 && d(f);
}
function tu(e, t) {
	let n = [0];
	for (let r = 0; r + 1 < e.length; r++) n.push(n[r] + t[r]);
	let r = [];
	for (let t = 0; t < e.length; t++) {
		let i = e[t] - n[t], a = 1;
		for (; r.length > 0;) {
			let e = r[r.length - 1];
			if (e.sum / e.count <= i / a) break;
			i += e.sum, a += e.count, r.pop();
		}
		r.push({
			sum: i,
			count: a
		});
	}
	let i = [];
	for (let { sum: e, count: t } of r) for (let r = 0; r < t; r++) i.push(e / t + n[i.length]);
	return i;
}
function nu(e, t, n, r) {
	let i = 0, a = e.lo + (e.a0?.o ?? 0), o = e.hi + (e.a1?.o ?? 0), s = n.lo + (n.a0?.o ?? 0), c = n.hi + (n.a1?.o ?? 0), l = (e, t, n, r, a, o) => {
		t !== void 0 && e > n + .5 && e < r - .5 && (i += o * Math.sign(t - a));
	};
	l(a, e.l0, s, c, r, 1), l(o, e.l1, s, c, r, 1), l(s, n.l0, a, o, t, -1), l(c, n.l1, a, o, t, -1);
	let u = (e, n, a, o) => {
		if (Math.abs(e - n) > .5 || a === void 0 || o === void 0) return;
		let s = Math.sign(a - r), c = Math.sign(o - t);
		s !== 0 && c !== 0 && s !== c && (i += s);
	};
	return u(a, s, e.l0, n.l0), u(o, c, e.l1, n.l1), i;
}
function ru(e, t) {
	let n = [];
	for (let r of e) {
		if (r.up !== t) continue;
		let e;
		for (let t of r.st) if (t.tk > 0) {
			e ??= /* @__PURE__ */ new Map();
			let n = e.get(t.tk);
			n ? n.push(t) : e.set(t.tk, [t]);
		} else n.push({
			st: [t],
			r: t.r,
			rs: void 0,
			fx: r.fx,
			lo: t.lo,
			hi: t.hi
		});
		if (e) for (let t of e.values()) {
			let e = 1e400, i = -1e400, a = /* @__PURE__ */ new Set();
			for (let n of t) n.lo < e && (e = n.lo), n.hi > i && (i = n.hi), a.add(n.r);
			n.push({
				st: t,
				r: -1,
				rs: a,
				fx: r.fx,
				lo: e,
				hi: i
			});
		}
	}
	return n;
}
function iu(e, t) {
	if (!e.rs && !t.rs) return e.r === t.r;
	if (!e.rs) return t.rs.has(e.r);
	if (!t.rs) return e.rs.has(t.r);
	for (let n of e.rs) if (t.rs.has(n)) return !0;
	return !1;
}
function au(e) {
	let t = (e, t, n, r) => {
		let i = 0;
		for (let a of e.st) for (let e of n.st) i += nu(a, t, e, r);
		return Math.sign(i);
	};
	for (let n of [!1, !0]) {
		let r = ru(e, n), i = r.length;
		if (i < 2) continue;
		let a = (e) => e.fx + e.st[0].o, o = new Int32Array(i), s = (e) => {
			let t = e;
			for (; o[t] !== t;) t = o[t];
			return o[e] = t, t;
		};
		for (let e = 0; e < Ul; e++) {
			r.sort((e, t) => a(e) - a(t) || e.fx - t.fx || e.lo - t.lo);
			for (let e = 0; e < i; e++) o[e] = e;
			let e = [];
			for (let t = 0; t < i; t++) {
				let n = r[t], c = a(n);
				for (let l = t + 1; l < i; l++) {
					let i = r[l], u = a(i) - c;
					if (u > kl + .01) break;
					Math.min(n.hi, i.hi) - Math.max(n.lo, i.lo) <= Hl || iu(n, i) || (o[s(l)] = s(t), n.fx !== i.fx && u < kl - .01 && e.push(t));
				}
			}
			if (e.length === 0) break;
			let n = new Set(e.map(s)), c = /* @__PURE__ */ new Map();
			for (let e = 0; e < i; e++) {
				let t = s(e);
				if (!n.has(t)) continue;
				let r = c.get(t);
				r ? r.push(e) : c.set(t, [e]);
			}
			for (let e of c.values()) {
				for (let n = 0; n < e.length; n++) {
					let n = !1;
					for (let i = 1; i < e.length; i++) {
						let o = e[i], s = r[o], c = -1;
						for (let n = i - 1; n >= 0; n--) {
							let i = r[e[n]];
							if (i.fx === s.fx) break;
							let o = t(i, a(i), s, a(s));
							if (o < 0) break;
							o > 0 && (c = n);
						}
						c >= 0 && (e.splice(i, 1), e.splice(c, 0, o), n = !0);
					}
					if (!n) break;
				}
				let n = e.map((e) => a(r[e]));
				tu(n, e.slice(0, -1).map((t, i) => {
					let a = r[t], o = r[e[i + 1]];
					return a.fx === o.fx ? n[i + 1] - n[i] : kl;
				})).forEach((t, n) => {
					let i = r[e[n]], a = t - i.fx;
					for (let e of i.st) e.o = a, e.sh = !0;
				});
			}
		}
	}
}
var ou = 300, su = 2 * kl, cu = 40, lu = 20, uu = Al, du = 24, fu = 20, pu = 10, mu = 14, hu = 8, gu = 12, _u = 6, vu = 42, yu = [[
	0,
	0,
	0
]];
function bu(e, t, n, r) {
	let i = [];
	for (let [e, n] of t.entries()) n.groupBorder || (i.push([
		n.area,
		hu,
		"solid",
		e
	]), n.labelArea && i.push([
		n.labelArea,
		hu,
		"solid",
		e
	]));
	for (let e of r) i.push([
		e,
		_u,
		"solid"
	]);
	for (let e of n) i.push([
		e.rect,
		gu,
		"zone"
	]);
	i.push([
		Ol(i.map((e) => e[0]), vu, 0),
		0,
		"box"
	]);
	let a = (e) => e.fx + e.st[0].o, o = (e) => [Math.min(...e.st.map((e) => e.lo + (e.a0?.o ?? 0))), Math.max(...e.st.map((e) => e.hi + (e.a1?.o ?? 0)))], s = (e) => e.st.some((e) => e.pt), c = (e) => e.st.flatMap((e) => [...e.e && e.as ? [e.e.from] : [], ...e.e && e.ae ? [e.e.to] : []]), l = (e) => e.st[0].e?.style, u = (e, t) => e.st.some((e) => e.a0 !== void 0 && Math.abs(e.lo + e.a0.o - t) <= .5 || e.a1 !== void 0 && Math.abs(e.hi + e.a1.o - t) <= .5), d = (e, t, n) => {
		if (n >= ou) return !0;
		let r = Math.max(e.span[0], t.span[0]), i = r + n;
		return n > 0 && u(e.item, r) && u(t.item, r) && u(e.item, i) && u(t.item, i);
	}, f = (e, t) => {
		let n = 0;
		for (let r of e.st) for (let e of t.st) {
			let t = r.lo + (r.a0?.o ?? 0), i = r.hi + (r.a1?.o ?? 0), a = e.lo + (e.a0?.o ?? 0), o = e.hi + (e.a1?.o ?? 0), s = Math.max(t, a), c = Math.min(i, o);
			if (c - s <= Hl) continue;
			let l = t < s - .5, u = i > c + .5, d = a < s - .5, f = o > c + .5;
			l !== u && d !== l && f !== u && (n = Math.max(n, c - s));
		}
		return n;
	};
	for (let n of [!1, !0]) {
		let r = ru(e, n).map((e) => ({
			item: e,
			span: o(e)
		})).sort((e, t) => a(e.item) - a(t.item)), u = e.flatMap((e) => e.up === n ? [] : e.st.map((t) => ({
			t,
			pos: e.fx + t.o
		}))), p = new Map(u.map(({ t: e, pos: t }) => [e, t])), m = (e, o, s = !1) => {
			let { item: l, span: [f, m] } = e, h = a(l), g = (e) => o * (e - h), _ = (e) => {
				let t = g(e.lo + (e.a0?.o ?? 0)), n = g(e.hi + (e.a1?.o ?? 0));
				return t <= n ? [t, n] : [n, t];
			}, v = (e, n) => l.st.some((r) => [r.a0, r.a1].some((i) => {
				if (!i || !r.e || g(Su(i, r)) <= n) return !1;
				let a = t[i === r.a0 == (r.td === 1) ? r.e.from : r.e.to].station, o = a.x + a.width / 2, s = a.y + a.height / 2;
				return o > e.x && o < e.x + e.width && s > e.y && s < e.y + e.height;
			})), y = 1e400, b = s ? c(l) : [];
			for (let e of b) {
				let { station: r, groupBorder: i } = t[e];
				if (i) {
					let e = n ? i.x : i.y, t = e + (n ? i.width : i.height);
					y = Math.min(y, g(l.fx) + pu), y = Math.min(y, Math.max(g(e), g(t)) - gu);
				} else {
					let e = n ? r.x + r.width / 2 : r.y + r.height / 2;
					y = Math.min(y, g(e) + pu);
				}
			}
			let x = [], S = c(l);
			for (let [e, t, r, a] of i) {
				let i = r === "zone", o = n ? e.y : e.x, s = o + (n ? e.height : e.width);
				if (s < f - t || o > m + t) continue;
				let c = g(n ? e.x : e.y), l = g(n ? e.x + e.width : e.y + e.height), u = Math.min(c, l);
				if (r === "solid" && u < 0 && Math.max(c, l) > 0 && Math.min(s, m) - Math.max(o, f) > .5 && !S.includes(a)) {
					y = Math.min(y, 0);
					continue;
				}
				let d = u < 0 ? Math.max(c, l) : u;
				i && u >= 0 && o <= f - t && s >= m + t && v(e, u + t) && (x.push(u), d = Math.max(c, l)), d >= 0 && (y = Math.min(y, d - t));
			}
			for (let e of l.st) for (let r of [e.a0, e.a1]) {
				if (!r?.pt || !e.e) continue;
				let i = r === e.a0 == (e.td === 1), a = (r === e.a0 ? e.lo : e.hi) + r.o, o = r.a0 === e ? r.hi : r.lo, s = Eu(n ? {
					x: o,
					y: a
				} : {
					x: a,
					y: o
				}, n ? {
					x: h,
					y: a
				} : {
					x: a,
					y: h
				}, t[i ? e.e.from : e.e.to]), c = g(n ? s.x : s.y), l = i && !e.e.bothWays ? uu : du;
				c > 0 && (y = Math.min(y, c - l));
			}
			for (let t of r) {
				let n = g(a(t.item)), r = Math.min(m, t.span[1]) - Math.max(f, t.span[0]);
				n > .01 && r > 0 && (y = Math.min(y, n - (d(e, t, r) ? cu : kl)), b.length > 0 && c(t.item).some((e) => b.includes(e)) && (y = Math.min(y, n - mu)));
			}
			for (let { t: e, pos: t } of u) {
				if (t < f - .5 || t > m + .5) continue;
				let n = g(e.lo + (e.a0?.o ?? 0)), r = g(e.hi + (e.a1?.o ?? 0)), i = Math.max(n, r), a = Math.min(n, r);
				i > .01 && (y = Math.min(y, (a < .01 ? i : a) - uu));
			}
			for (let e of l.st) for (let t of [e.a0, e.a1]) {
				let n = t && p.get(t);
				if (!t || n === void 0 || g(Su(t, e)) >= 0) continue;
				let r = t.e?.style, i = Cu(u.flatMap(({ t: e, pos: t }) => e.e?.style === r && Math.abs(t - n) < .5 ? [_(e)] : []));
				for (let { t: e, pos: t } of u) {
					let a = Math.abs(t - n);
					if (e.e?.style !== r || a < .5 || a >= su || l.st.some((t) => t.a0 === e || t.a1 === e)) continue;
					let [o, s] = _(e);
					if (s <= 0) continue;
					let c = fu - i.reduce((e, [t, n]) => e + wu(t, n, o, s), 0);
					if (c < 0) continue;
					let u = Math.max(0, o);
					for (let [e, t] of [...i.filter(([, e]) => e > u), [s, s]]) {
						let n = Math.min(e, s) - u;
						if (n > c) {
							y = Math.min(y, u + c);
							break;
						}
						if (c -= Math.max(0, n), u = Math.max(u, t), u >= s) break;
					}
				}
			}
			let C = [[
				0,
				Math.max(0, y),
				0
			]];
			for (let e of x) {
				let t = e - gu, n = e + gu;
				C = C.flatMap(([e, r, i]) => {
					let a = [];
					return e <= t && a.push([
						e,
						Math.min(r, t),
						i
					]), r >= n && a.push([
						Math.max(e, n),
						r,
						i + 1
					]), a;
				});
			}
			return C[0]?.[0] === 0 ? C : [...yu, ...C];
		}, h = [];
		r.forEach((e, t) => {
			for (let n = t + 1; n < r.length; n++) {
				let t = r[n], i = a(t.item) - a(e.item);
				if (i >= su) break;
				if (!(i <= .5 || l(e.item) !== l(t.item) || iu(e.item, t.item))) {
					if (!s(e.item) || !s(t.item)) {
						let n = Math.min(e.span[1], t.span[1]) - Math.max(e.span[0], t.span[0]);
						d(e, t, n) && h.push([
							e,
							t,
							n,
							!1
						]);
					} else {
						let n = f(e.item, t.item);
						n > 0 && h.push([
							e,
							t,
							n,
							!0
						]);
					}
				}
			}
		}), h.sort((e, t) => t[2] - e[2]);
		for (let [e, t, , n] of h) {
			let [r, i] = a(e.item) <= a(t.item) ? [e, t] : [t, e], o = a(i.item) - a(r.item);
			if (o >= su) continue;
			let c = cu - o, [l, u] = xu(n || !s(r.item) ? m(r, -1, n) : yu, n || !s(i.item) ? m(i, 1, n) : yu, c);
			if (!(o + l + u < lu)) {
				for (let e of r.item.st) e.o -= l;
				for (let e of i.item.st) e.o += u;
			}
		}
	}
}
function xu(e, t, n) {
	let r = (e, [t, n]) => Math.min(Math.max(e, t), n), i = [0, 0], a;
	for (let o of e) for (let e of t) {
		let t = r(n - r(n / 2, e), o), s = r(n - t, e), c = t + s, l = [
			n - Math.min(c, n),
			o[2] + e[2],
			c,
			Math.abs(t - s)
		];
		(!a || Tu(l, a)) && (i = [t, s], a = l);
	}
	return i;
}
function Su(e, t) {
	return e.a0 === t ? e.hi + (e.a1?.o ?? 0) : e.lo + (e.a0?.o ?? 0);
}
function Cu(e) {
	let t = [];
	for (let [n, r] of [...e].sort((e, t) => e[0] - t[0])) {
		let e = t[t.length - 1];
		e && n <= e[1] ? e[1] = Math.max(e[1], r) : t.push([n, r]);
	}
	return t;
}
function wu(e, t, n, r) {
	return Math.max(0, Math.min(t, r) - Math.max(e, n));
}
function Tu(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n] - t[n];
		if (r < -1e-9) return !0;
		if (r > 1e-9) return !1;
	}
	return !1;
}
function Eu(e, t, n) {
	let r = e.x === t.x, i = Math.sign(r ? t.y - e.y : t.x - e.x);
	if (n.groupBorder) return r ? {
		x: e.x,
		y: e.y + i * 2
	} : {
		x: e.x + i * 2,
		y: e.y
	};
	let a = n.station.x + n.station.width / 2, o = n.station.y + n.station.height / 2;
	if (r && i > 0) return {
		x: e.x,
		y: n.area.y + n.area.height + 2
	};
	let s = r ? e.x - a : e.y - o, c = (r ? n.station.height : n.station.width) / 2, l = (n.station.width === n.station.height ? Math.sqrt(Math.max(c * c - s * s, 0)) : c) + 2;
	return r ? {
		x: e.x,
		y: o + i * l
	} : {
		x: a + i * l,
		y: e.y
	};
}
function Du(e) {
	let t = new Int32Array(e.length);
	for (let n = 1; n < e.length; n++) {
		let r = e[n - 1], i = e[n];
		t[n] = i - r < .2 && i.toFixed(1) === r.toFixed(1) ? t[n - 1] : n;
	}
	return t;
}
function Ou(e, t, n, r, i, a, o, s) {
	let c = n[r], l = n[r + 1], u = c.x === l.x, d = u ? c.x : c.y, f = n[r - 1], p = n[r + 2], m = f ? u ? f.x : f.y : void 0, h = p ? u ? p.x : p.y : void 0, g = u ? c.y : c.x, _ = u ? l.y : l.x, v = g <= _, y = r === 0, b = r + 2 === n.length, x = y && !!t?.bothWays;
	return {
		r: e,
		e: t,
		lo: v ? g : _,
		hi: v ? _ : g,
		fx: i,
		k0: a,
		li: o,
		xi: s,
		ln: (m === void 0 ? 0 : Math.sign(m - d)) + (h === void 0 ? 0 : Math.sign(h - d)),
		l0: v ? m : h,
		l1: v ? h : m,
		a0: void 0,
		a1: void 0,
		pt: y || b,
		as: y,
		ae: b,
		al: v ? x : b,
		ah: v ? b : x,
		td: v ? 1 : -1,
		tk: 0,
		o: 0,
		sh: !1,
		gi: 0
	};
}
function ku(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n.a0 = n.td === 1 ? e[t - 1] : e[t + 1], n.a1 = n.td === 1 ? e[t + 1] : e[t - 1];
	}
}
function Au(e, t, n, r, i, a, o, s, c, l) {
	let u = s.filter((e) => e.hasLoop && !e.groupBorder), d = s.length + 1, f = /* @__PURE__ */ new Set();
	for (let e of o.values()) {
		if (!e.style) continue;
		let t = +(e.style === "dashed");
		f.add((e.from * d + e.to) * 2 + t), e.bothWays && f.add((e.to * d + e.from) * 2 + t);
	}
	let p = 1, m = () => p++;
	for (let e of i) eu(e, a, s, u, f, d, c, l, m);
	au(i), bu(i, s, c, l);
	let h = /* @__PURE__ */ new Map();
	for (let i = 0; i < e.length; i++) {
		let a = r[i], o = n[i];
		if (!a || o.length === 0) continue;
		let c = t[i], l = c.map((e, t) => {
			let n = e.x, r = e.y;
			if (t > 0) {
				let i = o[t - 1];
				c[t - 1].x === e.x ? n = e.x + i.o : r = e.y + i.o;
			}
			if (t < o.length) {
				let i = o[t];
				e.x === c[t + 1].x ? n = e.x + i.o : r = e.y + i.o;
			}
			return {
				x: n,
				y: r
			};
		}), u = l.length - 1;
		l[0] = Eu(l[0], l[1], s[a.from]), l[u] = Eu(l[u], l[u - 1], s[a.to]), h.set(e[i], {
			points: l,
			shared: o.map((e) => e.sh)
		});
	}
	return h;
}
function ju(e, t, n, r, i = [], a = []) {
	let { xs: o, ys: s, W: c } = t, l = new Map(n.map((e) => [e.id, e])), u = Du(o), d = Du(s), f = Array(o.length), p = Array(s.length), m = [], h = [], g = [], _ = [], v = [], y = [];
	for (let [t, n] of e) {
		let e = h.length, r = l.get(t);
		h.push(t), g.push(n), y.push(r);
		let i = [], a = [], b = [], x = [];
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			if (e === 0 || e + 1 === n.length || t - n[e - 1] !== n[e + 1] - t) {
				let n = t / c | 0, r = t - n * c;
				i.push(e), a.push(r), b.push(n), x.push({
					x: o[r],
					y: s[n]
				});
			}
		}
		_.push(x);
		let S = [];
		for (let t = 0; t + 1 < x.length; t++) {
			let n = x[t], o = x[t + 1], s = n.x === o.x, c = a[t], l = b[t], h = a[t + 1], g = b[t + 1], _ = Ou(e, r, x, t, s ? c : l, i[t], s ? Math.min(l, g) : Math.min(c, h), s ? Math.max(l, g) : Math.max(c, h));
			S.push(_);
			let v = s ? u[c] : d[l], y = s ? f : p, C = y[v];
			C ? C.st.push(_) : (C = {
				up: s,
				fx: s ? n.x : n.y,
				st: [_]
			}, y[v] = C, m.push(C));
		}
		ku(S), v.push(S);
	}
	return Au(h, _, v, y, m, (e, t, n) => {
		if (e.r === t.r || e.fx !== t.fx) return 0;
		let r = Math.max(e.li, t.li);
		if (r >= Math.min(e.xi, t.xi)) return 0;
		let i = e.r > t.r, a = i ? t : e, o = i ? e : t, s = a.td === 1 ? a.k0 + (r - a.li) : a.k0 + (a.xi - r - 1), l = o.td === 1 ? o.k0 + (r - o.li) : o.k0 + (o.xi - r - 1), { left: u } = Gl(g[a.r], g[o.r], s, l, c), d = (n ? a.td === -1 : a.td === 1) ? u : -u;
		return i ? -d : d;
	}, l, r, i, a);
}
// src/scene/route.ts
function Mu(e, t) {
	let n = t ? e.bundleTo : e.bundleFrom;
	return e.bothWays ? n ?? "none" : n ?? (t ? "in" : "out");
}
var Nu = 3, Pu = 4;
function Fu(e, t) {
	let n = hs(e[t.from]), r = hs(e[t.to]);
	return Math.abs(n.x - r.x) + Math.abs(n.y - r.y);
}
function Iu(e, t, n, r) {
	let i = Bs(e, t, n, r, !0), a = new El(i, e, t.length, r), o = r.map((t) => Fu(e, t)), s = [...r.keys()].sort((e, t) => o[e] - o[t]), c = /* @__PURE__ */ new Map();
	for (let e of s) {
		let t = a.find(e);
		t && (a.put(e, t), c.set(e, t));
	}
	let l = !0;
	for (let e = 0; l && e < Nu; e++) {
		l = !1;
		for (let [e, t] of c) {
			a.take(e, t);
			let n = a.find(e, t);
			a.put(e, n ?? t), n && (c.set(e, n), l = !0);
		}
	}
	let u = () => ju(new Map([...c].map(([e, t]) => [r[e].id, t])), i, r, e, t, n), d = u(), f = new Map(r.map((e, t) => [e.id, t]));
	for (let e = 0; e < Pu; e++) {
		let e = ss(Lu(d, r));
		if (e.length === 0) break;
		let t = !1;
		for (let { first: n, later: o, line: s } of e) {
			let l = s.axis === "h", p = zu(i, l, s.at);
			for (let i of p < 0 ? [] : [o, n]) {
				let n = f.get(i.id), o = c.get(n);
				if (!o) continue;
				a.take(n, o), a.avoid(n, l, p);
				let s = a.find(n);
				if (s) {
					c.set(n, s);
					let i = u();
					if (ss(Lu(i, r)).length < e.length) {
						a.put(n, s), d = i, t = !0;
						break;
					}
				}
				c.set(n, o), a.put(n, o);
			}
			if (t) break;
		}
		if (!t) break;
	}
	return d;
}
function Lu(e, t) {
	return t.flatMap((t) => {
		let n = e.get(t.id);
		if (!n) return [];
		let { id: r, from: i, to: a, style: o = "solid", bothWays: s = !1 } = t;
		return [{
			id: r,
			from: `${i}`,
			to: `${a}`,
			style: o,
			bothWays: s,
			points: n.points
		}];
	});
}
var Ru = 24;
function zu(e, t, n) {
	let r = t ? e.ys : e.xs, i = -1;
	for (let e = 0; e < r.length; e++) {
		let t = Math.abs(r[e] - n);
		t <= Ru && (i < 0 || t < Math.abs(r[i] - n)) && (i = e);
	}
	return i;
}
// src/scene/text.ts
var Bu = 94, Vu = 86;
function Hu(e, t) {
	return t ? [e + Vu, e + Vu + 15 + 14] : [e + Bu, e + Bu + 17];
}
var Uu = (e) => e === " " || e === "\n" || S(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function Wu(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var Gu = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), Ku = 12, qu = /^[([{（「『【〈《〔]+$/, Ju = "([{（「『【〈《〔", Yu = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, Xu = (e) => e === " " || e === "\n", Zu = (e) => e.trim().replace(/\s+/g, (e) => e.includes("\n") ? "\n" : " ");
function Qu(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !Xu(r) && !qu.test(t)) {
			let e = t.length;
			for (; e > 1 && Ju.includes(t.charAt(e - 1));) e--;
			if (e < t.length) return [t.slice(0, e), t.slice(e)];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !Xu(t) && !Xu(e) && Yu.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) qu.test(e) ? i += e : i ? (Xu(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
var $u;
function ed(e) {
	return typeof Intl.Segmenter == "function" ? ($u ??= new Intl.Segmenter(void 0, { granularity: "grapheme" }), Array.from($u.segment(e), (e) => e.segment)) : [...e];
}
function td(e, t, n, r = "normal", i = b) {
	if (i(e, t, r) <= n) return e;
	let a = ed(e), o = 0, s = a.length;
	for (; s - o > 1;) {
		let e = o + s >> 1;
		i(`${a.slice(0, e).join("")}…`, t, r) > n ? s = e : o = e;
	}
	let c = a.slice(0, o).join("");
	return `${r === "mono" ? c : c.trimEnd()}…`;
}
function nd(e, t, n, r = 3, i = "normal", a = b) {
	let o = Zu(e);
	if (!o) return [];
	let s = [], c = "", l, u = 0, d = 0, f = "", p = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = Wu(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && d === 1 && !Gu.has(f);
			(l === "other" || u >= Ku || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && p(), c += e, u++, d = r === "hiragana" ? l === "hiragana" ? d + 1 : l === "kanji" ? 1 : 2 : 0, f = e, l = r;
		} else Uu(e) ? (p(), s.push(e), l = void 0) : (l !== "other" && p(), c += e, l = "other");
	}
	p();
	let m = Qu(s), h = [], g = "";
	for (let e = 0; e < m.length; e++) {
		let o = m[e] ?? "";
		if (!g && o === " ") continue;
		if (g && o !== "\n") {
			let r = 0;
			for (; e + r < m.length && m[e + r] !== "\n";) r++;
			let o = (r) => a(g + m.slice(e, e + r).join(""), t, i) <= n, s = 0, c = r + 1;
			for (let e = 1; s < r; e *= 2) {
				let t = Math.min(r, s + e);
				if (!o(t)) {
					c = t;
					break;
				}
				s = t;
			}
			for (; c - s > 1 && c <= r;) {
				let e = s + c >> 1;
				o(e) ? s = e : c = e;
			}
			if (s > 0) {
				g += m.slice(e, e + s).join(""), e += s - 1;
				continue;
			}
		}
		let s = g + o;
		if (o === "\n" || g && a(s, t, i) > n) {
			if (h.length + 1 >= r) {
				let r = (g + m.slice(e).join("")).trim().replace(/\n/g, " ");
				return h.push(td(r, t, n, i, a)), h;
			}
			h.push(td(g.trimEnd(), t, n, i, a)), g = o === " " || o === "\n" ? "" : o;
		} else g = s;
	}
	return g.trim() && h.push(td(g.trim(), t, n, i, a)), h;
}
function rd(e, t, n, r, i = "normal", a = b) {
	let o = Zu(e);
	return o ? r <= 1 && !o.includes("\n") ? td(o, t, n, i, a) !== o : !o.includes("\n") && a(o, t, i) <= n ? !1 : id(o, nd(o, t, n, r, i, a)) : !1;
}
function id(e, t) {
	return t.join("").replace(/\s+/g, "") !== e.replace(/\s+/g, "");
}
// src/scene/paint.ts
var ad = {
	fg: "var(--dav-fg)",
	bg: "var(--dav-bg)",
	muted: "var(--dav-muted)",
	panel: "var(--dav-panel)",
	border: "var(--dav-border)",
	borderStrong: "var(--dav-border-strong)",
	accent: "var(--dav-accent)",
	accentText: "var(--dav-accent-text)",
	onAccent: "var(--dav-on-accent)",
	nodeBg: "var(--dav-node-bg)",
	edge: "var(--dav-edge)",
	codeBg: "var(--dav-code-bg)",
	codeHeadBg: "var(--dav-code-head-bg)",
	codeKey: "var(--dav-code-key)",
	codeStr: "var(--dav-code-str)",
	codeNum: "var(--dav-code-num)",
	codeKw: "var(--dav-code-kw)",
	codePunc: "var(--dav-code-punc)"
}, Q = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function od(e, t = !1) {
	return Math.max(40, e - Q.inset - (t ? Q.iconOffset : 0) - Q.endGap);
}
ad.panel;
// src/scene/rails.ts
var sd = 20, cd = 12, ld = 96;
function ud(e, t = X(e.rect, e.icon)) {
	let n = Math.max(t.width + 24, ld), r = t.y - cd;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
function dd(e) {
	let t = Yo(e, .5), n = t.y > e.p0.y;
	return {
		x: t.x,
		y: n ? t.y + sd + r : t.y - sd,
		anchor: "middle"
	};
}
function fd(e, t, n) {
	let r = Ld(e, t), i = ef + 1, a = r.x;
	for (let { route: e } of n) e.points.forEach((n, o) => {
		let s = e.points[o + 1];
		!s || n.x !== s.x || n.x <= r.x - i || n.x >= t.x || Math.max(n.y, s.y) <= r.y || Math.min(n.y, s.y) >= r.y + r.height || (a = Math.max(a, n.x + i));
	});
	return a === r.x ? t : {
		...t,
		x: t.x + a - r.x
	};
}
var pd = [
	84,
	56,
	40
];
function md(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = [], c = [];
	for (let l of e) {
		let e = t.get(l);
		if (!e) continue;
		let u = t.get(n.get(l) ?? ""), d = new Set(qt(n, l)), f = [
			...[...t].flatMap(([e, t]) => d.has(e) ? [] : [t]),
			...r.map((e) => ud(e)),
			...i,
			...c
		], p = (e) => !u || e.x >= u.x && e.y >= u.y && e.x + e.width <= u.x + u.width && e.y + e.height <= u.y + u.height, m = [...d].flatMap((e) => t.get(e) ?? []), h = a.get(l), g = (e, t = !0) => {
			if (!h) return !0;
			let n = Ld(h, dd(e));
			return (!t || p(n)) && !f.some((e) => Cn(n, e)) && !s.some((e) => e.x > n.x - 4 && e.x < n.x + n.width + 4 && e.y > n.y - 4 && e.y < n.y + n.height + 4) && m.every((e) => !Cn(n, e) || n.x >= e.x && n.y >= e.y && n.x + n.width <= e.x + e.width && n.y + n.height <= e.y + e.height);
		}, _ = (t, n = !0) => {
			let r = Array.from({ length: 25 }, (e, n) => Yo(t, n / 24)), i = r.map((e) => e.x), a = r.map((e) => e.y), o = Math.min(...i) - 4, c = Math.min(...a) - 4, l = {
				x: o,
				y: c,
				width: Math.max(...i) + 4 - o,
				height: Math.max(...a) + 4 - c
			}, u = r.filter((t) => t.x < e.x || t.x > e.x + e.width || t.y < e.y || t.y > e.y + e.height);
			return (!n || p(l)) && !f.some((e) => u.some((t) => t.x > e.x - 4 && t.x < e.x + e.width + 4 && t.y > e.y - 4 && t.y < e.y + e.height + 4)) && !u.some((e) => s.some((t) => Math.hypot(e.x - t.x, e.y - t.y) < 8));
		}, v = pd.flatMap((t) => [
			[!0, !0],
			[!1, !0],
			[!0, !1],
			[!1, !1]
		].map(([n, r]) => Io(e, n, r, t))), y = v.find((e) => _(e) && g(e)) ?? v.find((e) => _(e) && g(e, !1)) ?? v.find((e) => _(e, !1) && g(e, !1)) ?? v.find((e) => _(e)) ?? v.find((e) => _(e, !1)) ?? Io(e);
		o.set(l, y);
		for (let e = 0; e <= 24; e++) s.push(Yo(y, e / 24));
		h && c.push(Ld(h, dd(y)));
	}
	return o;
}
var hd = 10;
function gd(e, t, n, r, i) {
	let a = [];
	for (let o of e) {
		let e = t[n.get(o) ?? -1], s = e ? void 0 : r.get(o), c = e ? X(e.rect, e.icon) : s, l = e && c ? Po(c, 0) : i.get(o);
		if (!c || !l) continue;
		let u = Array.from({ length: 25 }, (e, t) => Yo(l, t / 24)), d = u.map((e) => e.x), f = u.map((e) => e.y), p = Math.max(Math.min(...d) - hd, c.x + c.width / 2 + 1), m = Math.min(...f) - hd, h = Math.max(...d) + hd, g = Math.min(Math.max(...f) + hd, c.y + c.height / 2 - 1);
		if (s) {
			let e = s, t = Math.min(...d) - hd, n = Math.min(...f) - hd, r = Math.max(...d) + hd, i = Math.max(...f) + hd, o = Math.max(n, e.y), c = Math.min(i, e.y + e.height), l = [
				{
					x: t,
					y: n,
					width: r - t,
					height: e.y - n
				},
				{
					x: t,
					y: e.y + e.height,
					width: r - t,
					height: i - e.y - e.height
				},
				{
					x: t,
					y: o,
					width: e.x - t,
					height: c - o
				},
				{
					x: e.x + e.width,
					y: o,
					width: r - e.x - e.width,
					height: c - o
				}
			];
			a.push(...l.filter((e) => e.width > 0 && e.height > 0));
		} else a.push({
			x: p,
			y: m,
			width: h - p,
			height: g - m
		});
	}
	return a;
}
var _d = /* @__PURE__ */ new Map(), vd = /* @__PURE__ */ new Map();
function yd(e) {
	let t = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, n = vd.get(t);
	if (n) return n;
	let r = nd(e.label, 14, e.rect.width, 2, "bold"), a = 0;
	for (let e = 0; e < r.length; e++) {
		let t = b(r[e], 14, "bold");
		t > a && (a = t);
	}
	let o = {
		labelW: a,
		subW: e.sub ? b(e.sub, i) : 0,
		wrapped: r.length > 1
	};
	return vd.size > 4096 && vd.clear(), vd.set(t, o), o;
}
function bd(e, t, n) {
	let r = `${e}\0${t ?? ""}\0${n}`, i = _d.get(r);
	if (i === void 0) {
		let { labelW: a, subW: o } = yd({
			label: e,
			sub: t,
			rect: { width: n }
		});
		i = Math.min(n, Math.max(ld, a + 8, o > 0 ? o + 8 : 0)), _d.size > 4096 && _d.clear(), _d.set(r, i);
	}
	return i;
}
function xd(e, t = ud(e), n = X(e.rect, e.icon)) {
	let r = n.y + n.height, i = Math.min(e.rect.width, Math.max(t.width, bd(e.label, e.sub, e.rect.width)));
	return {
		x: n.x + n.width / 2 - i / 2,
		y: r,
		width: i,
		height: t.y + t.height - r
	};
}
function Sd(e) {
	let t = X(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = yd(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function Cd(e) {
	let t = X(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, Sd(e)];
}
var wd = .8;
function Td(e) {
	return {
		x: e.x + 2,
		y: e.y + r * .19999999999999996,
		width: e.width - 4,
		height: r
	};
}
function Ed(e) {
	let { x: t, y: n, width: r } = e.rect, { labelW: a, subW: o, wrapped: s } = yd(e), [c, l] = Hu(n, s), u = Math.min(o, r);
	return [
		X(e.rect, e.icon),
		{
			x: t + (r - a) / 2,
			y: c - 14 * wd,
			width: a,
			height: 14 + (s ? 15 : 0)
		},
		{
			x: t + (r - u) / 2,
			y: l - i * wd,
			width: u,
			height: i
		}
	].filter((e) => e.width > 0);
}
function Dd(e, t) {
	let n = e.icon ? X(e.rect, e.icon) : e.rect, r = t.icon ? X(t.rect, t.icon) : t.rect, i = {
		x: n.x + n.width / 2,
		y: n.y + n.height / 2
	}, a = {
		x: r.x + r.width / 2,
		y: r.y + r.height / 2
	}, o = a.x - i.x, s = a.y - i.y, c = Math.hypot(o, s) || 1, l = (e, t) => {
		if (!t) return e.width / 2 + 2;
		let n = Math.abs(o) > 1e-6 ? e.width / 2 / Math.abs(o / c) : 1e400, r = Math.abs(s) > 1e-6 ? e.height / 2 / Math.abs(s / c) : 1e400;
		return Math.min(n, r) + 2;
	}, u = (e, t) => ({
		x: e.x + o / c * t,
		y: e.y + s / c * t
	});
	return { points: [u(i, l(n, !e.icon)), u(a, -l(r, !t.icon))] };
}
function Od(e, t, n = !1) {
	let r = n ? Q.iconOffset : 0, i = od(t.width, n), a = nd(e, Q.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => b(e, Q.size))) : Math.min(b(e, Q.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + Q.inset - 4,
		y: t.y + Q.baseline - Q.size - 2,
		width: c + 8,
		height: Q.size + 10 + (o - 1) * Q.lineHeight
	};
}
function kd(e) {
	return {
		x: e.x + 4,
		y: e.y + 2 + Q.size * .19999999999999996,
		width: e.width - 8,
		height: e.height - 10
	};
}
var Ad = /* @__PURE__ */ new WeakMap();
function jd(e, t) {
	let n = Ad.get(t.groups);
	if (n?.d === e) return n.r;
	let r = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [Od(e.label, n, !!e.icon)] : [];
	});
	return Ad.set(t.groups, {
		d: e,
		r
	}), r;
}
var Md = 25, Nd = 20, Pd = 8;
function Fd(e) {
	if (!e.badge) return [];
	let t = X(e.rect, e.icon), n = b(td(e.badge, 11, 120, "bold"), 11, "bold") + 16, r = t.x + t.width / 2, i = e.badgeBeside;
	return [{
		x: i === void 0 ? r - n / 2 : r + i.offset - (i.right ? 0 : n),
		y: t.y - Md,
		width: n,
		height: Nd
	}];
}
function Id(e, t, n = X(e.rect, e.icon)) {
	return {
		x: t.x,
		y: n.y - Md - Pd,
		width: t.width,
		height: 28
	};
}
function Ld(e, t) {
	let n = b(td(e, r, 188), r);
	return {
		x: (t.anchor === "middle" ? t.x - n / 2 : t.anchor === "start" ? t.x : t.x - n) - 2,
		y: t.y - r,
		width: n + 4,
		height: r * 1.3
	};
}
var Rd = 7, zd = 30, Bd = 15, Vd = 20, Hd = 28, Ud = 2, Wd = 6, Gd = 5, Kd = 2, qd = 220, Jd = 160, Yd = 60, Xd = 4, Zd = 3e4, Qd = 2, $d = [
	.5,
	.35,
	.65,
	.2,
	.8,
	.27,
	.73,
	.12,
	.88,
	.42,
	.58
], ef = 11;
function tf(e, t, n, r, i, a, o) {
	if (e > t + .5 && e < n - .5) return qd;
	if (r ? e <= i : e >= a) {
		let t = r ? i - e : e - a;
		if (t < o) return Jd;
		if (t <= o + Xd) return Yd;
	}
	return 0;
}
function nf(e, t, n, i, a = [], o = []) {
	let s = i.flatMap((e) => e.points.slice(0, -1).flatMap((t, n) => {
		let r = e.points[n + 1];
		return r ? [{
			rail: e,
			a: t,
			b: r
		}] : [];
	})), c = o.map((e) => ({
		x: e.x - Bd,
		y: e.y - Bd,
		width: 30,
		height: 30
	})), l = (e) => {
		let t = 0;
		for (let n = 0; n + 1 < e.points.length; n++) {
			let r = e.points[n], i = e.points[n + 1];
			t += Math.hypot(i.x - r.x, i.y - r.y);
		}
		return t;
	}, u = e.flatMap((e, t) => e ? [{
		i: t,
		len: l(e.rail)
	}] : []).sort((e, t) => e.len - t.len || e.i - t.i).map((e) => e.i), d = [], f = [...n], p = r * 1.2, m = Array(e.length).fill(void 0);
	for (let n of u) {
		let i = e[n];
		if (!i) continue;
		let o = b(td(i.label, r, 188), r), l = i.rail.points.slice(0, -1).flatMap((e, t) => {
			let n = i.rail.points[t + 1];
			if (!n) return [];
			let r = Math.hypot(n.x - e.x, n.y - e.y), a = r >= o + 16, s = !!i.shared[t], c = !s && a, l = s && a;
			return [{
				p: e,
				q: n,
				length: r,
				fitsUnshared: c,
				fitsShared: l,
				fitCost: c ? 0 : l ? 2 : 4
			}];
		}).sort((e, t) => Number(t.fitsUnshared) - Number(e.fitsUnshared) || Number(t.fitsShared) - Number(e.fitsShared) || t.length - e.length), u, h = 1e400, g = (e, n, l, p, m, g) => {
			if (l >= h) return;
			let _ = {
				x: n - 2,
				y: e.y - r,
				width: o + 4,
				height: r * 1.3
			}, v = l;
			for (let e of t) if (Cn(_, e) && (v += 300, v >= h)) return;
			for (let e of d) if (Cn(_, e) && (v += 200, v >= h)) return;
			let y = Td(_);
			for (let e of f) if (Cn(y, e) && (v += Zd, v >= h)) return;
			for (let e of c) if (Cn(_, e) && (v += 60, v >= h)) return;
			let b = $o(_, Ud), x = _.x + _.width, S = _.y + _.height, C = _.x + _.width / 2, w = _.y + _.height / 2, { x: T, y: E } = p.p, D = w < E, O = C < T, k = m ? Math.max(0, D ? E - S : _.y - E) : Math.max(0, O ? T - x : _.x - T), A = Math.min(E, w), j = Math.max(E, w), M = Math.min(T, C), N = Math.max(T, C);
			for (let e of s) if (e.rail === i.rail) {
				if (es(e.a, e.b, _) && (v += 15, v >= h)) return;
			} else {
				if (es(e.a, e.b, b) && (v += es(e.a, e.b, _) ? 120 : 30, v >= h)) return;
				if (m && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > _.x && Math.min(e.a.x, e.b.x) < x) {
					if (v += tf(e.a.y, A, j, D, _.y, S, k), v >= h) return;
				} else if (g && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > _.y && Math.min(e.a.y, e.b.y) < S && (v += tf(e.a.x, M, N, O, _.x, x, k), v >= h)) return;
			}
			for (let e of a) if (es(e.a, e.b, b) && (v += es(e.a, e.b, _) ? Gd : Kd, v >= h)) return;
			u = {
				spot: e,
				box: _,
				cost: v
			}, h = v;
		};
		for (let e of l) {
			if (e.fitCost >= h) break;
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = $d.map((t) => ({
				x: e.p.x + (e.q.x - e.p.x) * t,
				y: e.p.y + (e.q.y - e.p.y) * t,
				extraCost: 0,
				isMid: t === .5
			}));
			if (n || r) {
				let t = n ? e.p.y : e.p.x, r = n ? Math.min(e.p.x, e.q.x) : Math.min(e.p.y, e.q.y), c = n ? Math.max(e.p.x, e.q.x) : Math.max(e.p.y, e.q.y), u = (n ? o : p) / 2, d = n ? t - 36 : t - o - 24, f = n ? t + 36 : t + o + 24, m = /* @__PURE__ */ new Set(), h = (e) => {
					if (e < r + 4 || e > c - 4) return;
					let i = Math.round(e * 2);
					m.has(i) || (m.add(i), l.push(n ? {
						x: e,
						y: t,
						extraCost: .5,
						isMid: !1
					} : {
						x: t,
						y: e,
						extraCost: .5,
						isMid: !1
					}));
				}, g = [], _ = (e, t) => {
					let i = n ? e.x : e.y, a = n ? t.x : t.y;
					if (Math.abs(i - a) >= .5 || i <= r || i >= c) return;
					let o = n ? e.y : e.x, s = n ? t.y : t.x;
					Math.max(o, s) < d || Math.min(o, s) > f || (g.push(i), h(i - Wd - u), h(i + Wd + u));
				};
				for (let e of s) e.rail !== i.rail && _(e.a, e.b);
				for (let e of a) _(e.a, e.b);
				if (g.length > 0) {
					let e = [
						r,
						...g.sort((e, t) => e - t),
						c
					];
					for (let t = 0; t + 1 < e.length; t++) h((e[t] + e[t + 1]) / 2);
				}
				h(r + u + Wd), h(c - u - Wd);
			}
			let d = (t, i, a) => g(t, i, a, e, n, r);
			for (let { x: n, y: r, extraCost: i, isMid: a } of l) {
				for (let a of [
					Rd,
					13,
					19
				]) {
					let s = e.fitCost + i + (a === Rd ? 0 : a === 13 ? 1 : 2);
					if (t) d({
						x: n,
						y: r - a,
						anchor: "middle"
					}, n - o / 2, s), d({
						x: n,
						y: r + a + p * .8,
						anchor: "middle"
					}, n - o / 2, s);
					else {
						let e = r + p * .3;
						d({
							x: n + a,
							y: e,
							anchor: "start"
						}, n + a, s), d({
							x: n - a,
							y: e,
							anchor: "end"
						}, n - a - o, s);
					}
				}
				if (t && d({
					x: n,
					y: r - zd,
					anchor: "middle"
				}, n - o / 2, e.fitCost + i + 8), t && a && c.length > 0) {
					let t = Math.max(e.fitCost, 2);
					d({
						x: n,
						y: r - Vd,
						anchor: "middle"
					}, n - o / 2, t), d({
						x: n,
						y: r + Hd,
						anchor: "middle"
					}, n - o / 2, t);
				}
				if (u?.cost === 0) break;
			}
			if (u?.cost === 0) break;
		}
		u && (d.push(u.box), f.push(Td(u.box)), m[n] = u.spot);
	}
	return m;
}
var rf, af;
function of(e) {
	af = e;
}
function sf(e) {
	let t = 0x811c9dc5, n = 0x9747b28c;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 0x5bd1e995);
	}
	return `${(t >>> 0).toString(36)}.${(n >>> 0).toString(36)}`;
}
var cf = /* @__PURE__ */ new WeakMap();
function lf(e) {
	let t = cf.get(e);
	if (t) return t;
	let n = Qt(e), r = Ut(e.groups), i = Ut(e.nodes), a = new Map(e.nodes.map((e) => [e.id, e])), o = en(e), s = /* @__PURE__ */ new Map(), c = (e, t, n) => {
		let r = s.get(e);
		r || (r = /* @__PURE__ */ new Map(), s.set(e, r)), r.set(t, (r.get(t) ?? 0) | (n ? 2 : 1));
	};
	for (let e of n) {
		let t = Yt(e.from, e.to);
		c(t, e.from, e.direction === "bidirectional"), c(t, e.to, !0);
	}
	let l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = (e, t, n) => {
		let r = e.get(t);
		n && (!r || n.length > r.length) && e.set(t, n);
	}, f = /* @__PURE__ */ new Map();
	for (let t of e.steps) {
		for (let e of $t(t, f)) {
			let t = Yt(e.from, e.to);
			c(t, e.from, e.direction === "bidirectional"), c(t, e.to, !0);
		}
		if (o.size > 0) {
			for (let e of t.statics) e.from === e.to && (d(l, e.from, e.label), d(u, e.from, e.label));
			for (let e of t.animations) e.from === e.to && d(u, e.from, e.label);
		}
	}
	let p = /* @__PURE__ */ new Map();
	for (let t of e.groups) p.set(t.id, qt(r, r.get(t.id)).length);
	return t = {
		c: n,
		gp: r,
		np: i,
		dn: a,
		lp: o,
		ll: l,
		la: u,
		em: s,
		gd: p
	}, cf.set(e, t), t;
}
function uf(e) {
	return lf(e).c;
}
function df(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function ff(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${df(e.station)}|${df(e.area)}|${df(e.labelArea)}|${+!!e.hasLoop}|${df(e.badge)}|${df(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${df(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(df),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.bundleFrom ?? ""}:${e.bundleTo ?? ""}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function pf(...e) {
	let t = ff(...e), n = af;
	n && (af = void 0);
	let r = n ? sf(t) : "";
	if (rf?.key !== t) {
		let i = n?.[r];
		rf = {
			key: t,
			found: i ? new Map(Object.entries(i).map(([e, [t, n]]) => [e, {
				points: Array.from({ length: t.length / 2 }, (e, n) => ({
					x: t[2 * n],
					y: t[2 * n + 1]
				})),
				shared: [...n].map((e) => e === "1")
			}])) : Iu(...e)
		};
	}
	return rf.found;
}
function mf(e, t, n, r) {
	let i = lf(e), a = new Map(n.map((e, t) => [e.id, t])), o = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [{
			id: e.id,
			rect: n
		}] : [];
	}), s = new Map(o.map((e, t) => [e.id, t])), c = new Map(o.map((e) => [e.id, e.rect])), { gp: l, np: u, dn: d, lp: f, em: p } = i, m = [];
	for (let e of r) for (let t of [e.from, e.to]) {
		if (a.has(t)) continue;
		let e = c.get(t);
		e && (a.set(t, n.length + m.length), m.push({
			id: t,
			rect: e
		}));
	}
	let h = /* @__PURE__ */ new Map(), g = (e) => {
		let t = h.get(e);
		if (t) return t;
		let n = c.has(e) ? l.get(e) : u.get(e);
		return t = qt(l, n).flatMap((e) => s.get(e) ?? []), h.set(e, t), t;
	}, _ = [], v = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = a.get(e.from), r = a.get(e.to);
		if (n === void 0 || r === void 0) return;
		let i = `c${t}`, o = Yt(e.from, e.to), s = p.get(o), c = s?.get(e.from) === 3, l = s?.get(e.to) === 3, u = g(e.from), d = g(e.to), f = new Set(d), m = u.find((e) => f.has(e)), h = m === void 0 ? /* @__PURE__ */ new Set([...u, ...d]) : /* @__PURE__ */ new Set([...u.slice(0, u.indexOf(m) + 1), ...d.slice(0, d.indexOf(m) + 1)]);
		_.push({
			id: i,
			from: n,
			to: r,
			home: h,
			contained: m !== void 0,
			bothWays: e.direction === "bidirectional",
			style: e.style,
			...c ? { bundleFrom: "none" } : {},
			...l ? { bundleTo: "none" } : {}
		}), v.set(o, {
			conn: e,
			id: i
		});
	});
	let y = jd(e, t), b = md(new Set([...f].filter((e) => c.has(e))), c, l, n, y, i.la), x = f.size > 0 ? gd(f, n, a, c, b) : [], S = [];
	for (let [e, t] of i.ll) {
		let r = n[a.get(e) ?? -1];
		r && S.push(Ld(t, dd(Po(X(r.rect, r.icon), 0))));
	}
	for (let [e, t] of b) {
		let n = i.la.get(e);
		n && S.push(Ld(n, dd(t)));
	}
	let C = [...n.map((e) => {
		let n = X(e.rect, e.icon), r = ud(e, n), i, a = d.get(e.id);
		if (a?.mount === "border" && a.parentId) {
			let e = t.groups[a.parentId];
			if (e) {
				let t = n.x + n.width / 2, r = n.y + n.height / 2;
				Math.abs(t - e.x) <= 1.5 || Math.abs(t - (e.x + e.width)) <= 1.5 ? i = "x" : (Math.abs(r - e.y) <= 1.5 || Math.abs(r - (e.y + e.height)) <= 1.5) && (i = "y");
			}
		}
		return {
			station: n,
			area: r,
			labelArea: xd(e, r, n),
			hasLoop: f.has(e.id),
			badge: Id(e, r, n),
			...i ? { mountedAxis: i } : {}
		};
	}), ...m.map((e) => ({
		station: e.rect,
		area: e.rect,
		badge: e.rect,
		groupBorder: e.rect,
		...f.has(e.id) ? { hasLoop: !0 } : {}
	}))], w = o.map((e) => ({
		rect: e.rect,
		depth: i.gd.get(e.id) ?? 0
	})), T = [
		...y,
		...x,
		...S
	], E = pf(C, w, T, _), D = /* @__PURE__ */ new Map(), O = (e) => {
		let t = a.get(e);
		if (t === void 0) return;
		if (t < n.length) return n[t];
		let r = m[t - n.length];
		return r ? {
			id: r.id,
			rect: r.rect
		} : void 0;
	};
	for (let [e, { conn: t, id: n }] of v) {
		let r = E.get(n);
		if (r) D.set(e, {
			canonFrom: t.from,
			canonTo: t.to,
			route: { points: r.points },
			shared: r.shared
		});
		else {
			let n = O(t.from), r = O(t.to);
			n && r && D.set(e, {
				canonFrom: t.from,
				canonTo: t.to,
				route: Dd(n, r),
				shared: []
			});
		}
	}
	return {
		rails: D,
		le: {
			n,
			g: o,
			w: T,
			d: [...y.map(kd), ...S.map(Td)]
		},
		groupRects: c,
		loopNodes: f,
		groupLoops: b
	};
}
var hf = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = mf(e, t, n, r ?? uf(e));
	}
	railOf(e, t) {
		if (e.id === t.id) return e.icon ? Po(X(e.rect, e.icon), 0) : this.#e.groupLoops.get(e.id) ?? Io(e.rect);
		let n = this.#e.rails.get(Yt(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : qo(n.route) : Dd(e, t);
	}
	attachLabels(e, t, n = [], r = []) {
		if (!e.some((e) => e.label)) return;
		let i = new Map(t.map((e) => [e.id, e])), a = [], o = [], s = [], c = e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = i.get(e.from), n = t ? Po(X(t.rect, t.icon), 0) : this.#e.groupLoops.get(e.from);
					if (n) {
						e.labelAt = fd(e.label, dd(n), this.#e.rails.values());
						let t = Ld(e.label, e.labelAt);
						o.push(t), s.push(Td(t));
					}
				}
				return;
			}
			if (!("points" in e.path) || (a.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(Yt(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
			return {
				label: e.label,
				rail: e.path,
				shared: n
			};
		});
		if (!this.#e.sw && this.#e.le) {
			let { n: e, g: t, w: n, d: r } = this.#e.le;
			this.#e.sw = [...e.flatMap(Cd), ...n], this.#e.sd = r, this.#e.gb = t.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
				let [i, a, o, s] = [
					{
						x: e,
						y: t
					},
					{
						x: e + n,
						y: t
					},
					{
						x: e + n,
						y: t + r
					},
					{
						x: e,
						y: t + r
					}
				];
				return [
					{
						a: i,
						b: a
					},
					{
						a,
						b: o
					},
					{
						a: o,
						b: s
					},
					{
						a: s,
						b: i
					}
				];
			}), delete this.#e.le;
		}
		for (let e of t) {
			if (!e.visible) continue;
			s.push(...Ed(e));
			let t = Fd(e);
			o.push(...t), s.push(...t);
		}
		for (let e of r) o.push($o(e, Qd)), s.push(e);
		let l = this.#e.sw ?? [], u = nf(c, o.length > 0 ? [...l, ...o] : l, [...this.#e.sd ?? [], ...s], a, this.#e.gb ?? [], n);
		e.forEach((e, t) => {
			let n = u[t];
			n && (e.labelAt = n);
		});
	}
}, gf = /* @__PURE__ */ new WeakMap();
function _f(e, t) {
	return !e || !t ? 0 : e.y === t.y ? e.x === t.x ? 0 : e.x < t.x ? 1 : 2 : e.y < t.y ? 4 : 8;
}
function vf(e, t) {
	return e.some((n, r) => {
		let i = e[r + 1];
		return i !== void 0 && Math.max(n.x, i.x) > t.x && Math.min(n.x, i.x) < t.x + t.width && Math.max(n.y, i.y) > t.y && Math.min(n.y, i.y) < t.y + t.height;
	});
}
function yf(e, t, n) {
	let r = [], i = /* @__PURE__ */ new Map();
	for (let n of e.nodes) {
		let e = t.nodes[n.id];
		if (!e) continue;
		let a = {
			id: n.id,
			label: n.label,
			icon: n.icon,
			rect: e,
			visible: n.visible,
			focused: !1,
			dimmed: !1,
			...n.color ? { accent: n.color } : {},
			...n.mount === "border" ? { mounted: !0 } : {},
			...n.sub ? { sub: n.sub } : {},
			...n.badge ? { badge: n.badge } : {}
		};
		r.push(a), i.set(n.id, a);
	}
	let a = /* @__PURE__ */ new Map(), o = new Map(e.nodes.map((e) => [e.id, e.parentId]));
	for (let n of e.groups) {
		let e = t.groups[n.id];
		e && a.set(n.id, {
			id: n.id,
			rect: e
		}), o.set(n.id, n.parentId);
	}
	of(void 0);
	let s = uf(e), c = new hf(e, t, r, s), l = (e) => {
		let t = i.get(e);
		if (t) return {
			endpoint: t,
			visible: t.visible
		};
		let n = a.get(e);
		if (n) return {
			endpoint: n,
			visible: !0
		};
	}, u = [], d = [];
	for (let e of s) {
		let t = l(e.from), n = l(e.to);
		if (!t || !n || !t.visible || !n.visible) continue;
		let r = c.railOf(t.endpoint, n.endpoint);
		if (u.push({
			from: e.from,
			to: e.to,
			path: r
		}), "points" in r) {
			let t = e.direction === "bidirectional";
			d.push({
				...e,
				bothWays: t,
				points: r.points
			});
		}
	}
	let f = 0, p = 0;
	if (n) {
		let e = gf.get(n);
		e || (e = new Set(n.map(([e, t]) => `${e} > ${t}`)), gf.set(n, e));
		let t = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
		for (let n of u) {
			if (!("points" in n.path)) continue;
			let i = e.has(`${n.from} > ${n.to}`);
			if (!i && !e.has(`${n.to} > ${n.from}`)) continue;
			let a = i ? n.path.points : [...n.path.points].reverse();
			for (let e = 1; e < a.length; e++) {
				let t = a[e - 1], n = a[e];
				t && n && (f += Math.max(0, t.x - n.x) + Math.max(0, t.y - n.y));
			}
			let [o, s] = i ? [n.from, n.to] : [n.to, n.from], c = a.length - 1;
			r.set(o, (r.get(o) ?? 0) | _f(a[0], a[1])), t.set(s, (t.get(s) ?? 0) | _f(a[c - 1], a[c]));
		}
		for (let [e, n] of t) {
			let t = r.get(e);
			t && i.has(e) && (n & t) === 0 && p++;
		}
	}
	let m = 0;
	for (let { from: e, to: t, path: n } of u) {
		if (!("points" in n)) continue;
		let r = /* @__PURE__ */ new Set();
		for (let n of [e, t]) for (let e = n; e; e = o.get(e)) r.add(e);
		for (let { id: e, rect: t } of a.values()) !r.has(e) && vf(n.points, t) && m++;
	}
	return {
		...ln(u),
		zonesPassed: m,
		misread: os(d).length,
		...n ? {
			flowAgainst: f,
			flowTurns: p
		} : {}
	};
}
// src/scene/registerLayoutEvaluator.ts
nn(yf);
// src/scene/stepState.ts
function bf(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	for (let e of t?.states ?? []) n.set(e.target, {
		...n.get(e.target),
		...e
	});
	for (let e of [...t?.animations ?? [], ...t?.statics ?? []]) r.add(e.from), r.add(e.to);
	let a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map();
	for (let t of e.nodes) {
		let e = n.get(t.id);
		a.add(t.id), (r.has(t.id) || (e?.visible ?? t.visible)) && o.add(t.id);
		let i = e?.badge === void 0 ? t.badge : e.badge;
		i && s.set(t.id, i);
	}
	let c = (e) => !a.has(e) || o.has(e);
	for (let e of t?.focus ?? []) c(e) && i.add(e);
	for (let e of t?.states ?? []) e.visible !== !1 && c(e.target) && i.add(e.target);
	for (let e of r) i.add(e);
	return {
		overrides: n,
		shown: o,
		badges: s,
		emphasized: i
	};
}
function xf(e) {
	let t = [];
	for (let n of e) n.parallel && t.length > 0 ? t[t.length - 1] = t.at(-1) + 1 : t.push(1);
	return t.length < 2 ? e.map(() => void 0) : t.flatMap((e, t) => Array.from({ length: e }, (n, r) => L(t, r, e)));
}
// src/skill/lines.ts
function Sf(t) {
	return e(t, "utf8").replace(/^﻿/, "");
}
function Cf(e) {
	return e instanceof Error && "code" in e && typeof e.code == "string" && e.code.startsWith("ERR_PARSE_ARGS_");
}
function wf(e, t) {
	try {
		process.exitCode = t();
	} catch (t) {
		if (!Cf(t)) throw t;
		console.error(t.message.split(". ")[0]), console.error(e), process.exitCode = 2;
	}
}
var Tf = (e) => e.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, (e) => /^\t+$/.test(e) ? e : " ");
function Ef(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${k(e, n)}:${r}`;
}
function Df(e, t, n) {
	return Tf(`${e}:${Ef(t, n.from)}: ${n.severity} ${n.code}: ${jt(n)}`);
}
// src/skill/outline.ts
var Of = (e) => e.response ? e.style === "dashed" ? "<.." : "<--" : e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", kf = (e) => e.response ? `${e.to} ${Of(e)} ${e.from}` : `${e.from} ${Of(e)} ${e.to}`, Af = 1, jf = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function Mf(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
function Nf(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function Pf(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${Mf(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var Ff = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], If = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, Lf = (e, t) => If(e.y, e.height, t.y, t.height), Rf = (e, t) => If(e.x, e.width, t.x, t.width);
function zf(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => Lf(n, e.rect)), o = r.filter((e) => Rf(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + Af), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - Af), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + Af), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - Af), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${Pf(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${Ff(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${Pf(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${Ff(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
		s && d(s, "right of"),
		c && d(c, "left of"),
		l && f(l, "below", "under"),
		u && f(u, "above", "over")
	].filter((e) => !!e);
	if (p.length > 0) return p.join("; ");
	let m = (e) => ({
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}), h = m(n), g = i(r, (e) => Math.hypot(m(e).x - h.x, m(e).y - h.y));
	if (!g) return "";
	let _ = m(g.rect);
	return `${h.y < _.y ? "above" : "below"} and ${h.x < _.x ? "left" : "right"} of ${g.name}`;
}
function Bf(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			x: Math.round(n.x),
			y: Math.round(n.y)
		}] : [];
	}), i = Nf(r.map((e) => e.x)), a = Nf(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${jf(i.length, "column")} x ${jf(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function Vf(e) {
	if (!li(e)) return [];
	let t = zi(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function Hf(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), r = n[0];
	if (!r || n.length !== e.members.length || n.some((e, t) => n.some((n, r) => t < r && Cn(e, n)))) return "unaligned";
	let i = (e, t) => Math.abs(e - t) <= Af;
	return n.every((e) => i(e.y, r.y) && i(e.height, r.height)) ? "aligned row" : n.every((e) => i(e.x, r.x) && i(e.width, r.width)) ? "aligned column" : "unaligned";
}
function Uf(e, t) {
	let n = Vf(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = Hf(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function Wf(e) {
	if (e.nodes.length === 0) return [];
	let t = Eo(e), n = [], r = Wt(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []), o = {
		xs: Nf(a.map((e) => e.x)),
		ys: Nf(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = Bf(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${jf(o.xs.length, "column")} x ${jf(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = Ut(e.groups), s = (t) => e.nodes.filter((e) => qt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? Bf(r, t.nodes, o) : void 0, c = `zone ${i(e)} (${e.id})`;
			return [{
				id: e.id,
				title: c,
				name: i(e),
				rect: n,
				zone: e,
				grid: a,
				xs: a?.xs ?? [],
				ys: a?.ys ?? []
			}];
		}), ...e.nodes.filter((e) => e.parentId === void 0).flatMap((e) => {
			let n = t.nodes[e.id];
			if (!n) return [];
			let [r, i] = [Math.round(n.x), Math.round(n.y)], a = `node ${e.id}, outside every zone, column ${o.xs.indexOf(r) + 1}, row ${o.ys.indexOf(i) + 1}`;
			return [{
				id: e.id,
				title: a,
				name: e.id,
				rect: n,
				xs: [r],
				ys: [i]
			}];
		})].sort((e, t) => e.rect.x - t.rect.x || e.rect.y - t.rect.y);
		for (let e of c) {
			let t = zf(e, c);
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${t ? `: ${t}` : ""}`);
		}
		for (let t of c) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let o of e.groups) {
					if (o.id === t.zone.id || !qt(a, o.id).includes(t.zone.id)) continue;
					let c = s(o.id).flatMap((e) => r.columnOf.get(e.id) ?? []), l = s(o.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (c.length === 0) continue;
					let u = e.groups.find((e) => e.id === o.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${Mf(c, "column")}, ${Mf(l, "row")}`);
				}
			}
		}
	}
	let s = Kt(e), c = Gt(e.groups), l = (e) => s.get(e) ?? c.get(e), u = (t) => {
		let n = t === void 0 ? void 0 : e.groups.find((e) => e.id === t);
		return n ? i(n) : void 0;
	}, d = Ut(e.groups), f = Ut(e.nodes), p = (t, n) => {
		let r = (e) => qt(d, d.has(e) ? d.get(e) : f.get(e)), i = r(n).includes(t) ? t : r(t).includes(n) ? n : void 0;
		return i === void 0 ? void 0 : e.groups.find((e) => e.id === i);
	};
	for (let r of Qt(e)) {
		let [e] = _o([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let a = Math.round(e.bx - e.ax), o = Math.round(e.by - e.ay), s = a > 0 ? "right" : "left", c = p(r.from, r.to), d = c ? `inside ${i(c)}` : Math.abs(o) < Af ? `${s}, level` : Math.abs(a) < Af ? `straight ${o > 0 ? "down" : "up"}` : `${o > 0 ? "down" : "up"} and ${s}`, [f, m] = [l(r.from), l(r.to)], [h, g] = [u(f), u(m)];
		h !== void 0 && h === g && ([h, g] = [`${h} (${f})`, `${g} (${m})`]);
		let _ = f === m ? "" : h && g ? `, from ${h} into ${g}` : g ? `, into ${g}` : `, out of ${h}`;
		n.push(`${r.from} ${Of(r)} ${r.to}: ${d}${_}`);
	}
	return n.push(...Uf(e, t)), n;
}
// src/skill/layoutReport.ts
var Gf = 4, Kf = 1.5, qf = 3, Jf = 10, Yf = (e) => new Set(e.map(Math.round)).size, Xf = (e) => Yf(e.map((e) => e.x)), Zf = (e) => Yf(e.map((e) => e.y)), Qf = (e) => `${Xf(e)} x ${Zf(e)}`, $f = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function ep(e, t) {
	let n = Kt(e), r = Gt(e.groups), i = Wt(e.groups), a = new Map([...i.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, i.length + t])]), o = (e) => a.get(e) ?? 0, s = new Map(i.map((e) => [e.id, `"${e.label || e.id}"`])), c = (e) => s.get(e) ?? e, l = (e) => {
		let t = (e) => n.get(e) ?? r.get(e) ?? e, [i = "", a = ""] = [t(e.from), t(e.to)].sort((e, t) => o(e) - o(t));
		return {
			key: Jt(i, a),
			rank: [o(i), o(a)],
			text: i === a ? c(i) : `${c(i)}–${c(a)}`
		};
	}, u = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [l(e), l(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Jt(t.key, r.key), a = u.get(i);
		a ? a.count++ : u.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...u.values()].sort((e, t) => t.count - e.count);
}
function tp(e, t, n) {
	let r = e.find((e) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from), i = r ? Of(r) : "-->";
	return `${t.from} ${i} ${t.to} points back: it closes the loop ${t.loop.join(" → ")}, which the lines before it set out, so it does not set where the two stand. ${t.from} stands in column ${n(t.from)}, and ${t.to} in column ${n(t.to)}.`;
}
function np(e) {
	let t = 0, n = 0, r = 0, i = (a, o) => {
		o || r++;
		for (let r of a.nodeSlots) t++, r.memberNodes.size < e.members.length && n++;
		for (let e of a.childGroupSlots) i(e, !1);
	};
	return i(e.mapping.rootSlot, !0), {
		nodes: t,
		empty: n,
		subgroups: r
	};
}
function rp(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = Eo(e), n = Qt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = wn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = _o(go(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !yo(e, t) && bo(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? Of(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${$f(o, s)}), ${Xf(i)} columns x ${Zf(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = Ut(e.groups), h = (t) => e.nodes.filter((e) => qt(m, e.parentId).includes(t)), g = Wt(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0);
	g.length > 0 && p.push(`layout: zones, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${Qf(t)}`).join(", ")}`);
	let _ = Vf(e);
	if (_.length > 0) {
		let e = _.map((e) => {
			let n = np(e), r = Hf(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = ep(e, l), n = t.slice(Jf), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, Jf).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * Kf && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let n = e.nodes.filter((e) => e.parentId === t.id).flatMap((e) => r(e.id));
		n.length >= Gf && Xf(n) === 1 && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${n.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => Math.round(e.x)))].sort((e, t) => e - t), b = (e) => y.indexOf(Math.round(t.nodes[e]?.x ?? NaN)) + 1;
	for (let r of ao(e)) t.nodes[r.from] && t.nodes[r.to] && v.push({
		code: "back-edge",
		message: tp(n, r, b)
	});
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, qf).join("; ")}${f > qf ? "; and more" : ""}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var $ = b, ip = 14, ap = 16, op = 414, sp = 180, cp = 2, lp = 4, up = 4, dp = 202, fp = {
	withLabel: 54,
	bare: 26
}, pp = 18, mp = 15, hp = 12.5, gp = 440, _p = 15;
function vp(e) {
	let t = O(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => td(e, hp, gp, "mono", $)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? td(o, hp, 412, "mono", $) : "", c = s ? 30 : 0, l = (e) => $(e, hp, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + lp + 26,
		height: c + 21 + (r.length - 1) * 19 + _p
	};
}
function yp(e, t, n) {
	let r = nd(e, 14, t, up, "normal", $), i = r.length;
	if (e.includes("\n") || i < 2 || id(e, r) || n >= t) return r;
	let a = r, o = n, s = t;
	for (let t = 0; t < 8; t++) {
		let t = (o + s) / 2, n = nd(e, 14, t, up, "normal", $);
		n.length <= i && !id(e, n) ? (a = n, s = t) : o = t;
	}
	return a;
}
var bp = .25;
function xp(e, t) {
	let n = nd(e, 14, t, up, "normal", $);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => $(e[e.length - 1] ?? "", 14, "normal") < bp * t;
	if (!r(n)) return n;
	for (let i = t - 6; i >= Math.max(dp, t * .55); i -= 6) {
		let t = nd(e, 14, i, up, "normal", $);
		if (t.length !== n.length || id(e, t)) break;
		if (!r(t)) return t;
	}
	return n;
}
var Sp = (e) => e.reduce((e, t) => Math.max(e, $(t, 14, "normal")), 0);
function Cp(e, t, n) {
	let r = t > 0 ? (e ? fp.withLabel : fp.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + pp
	};
	let i = r === void 0 ? ap : r + mp;
	return {
		offsetY: i,
		height: i + n + ap
	};
}
function wp(e) {
	let t = Tp(e), n = e.code ? O(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: id(e.description ?? "", t?.descLines ?? []),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function Tp(e) {
	let t = e.stopLabel !== void 0, n = Ep.get(e);
	if (n && n.by === $ && n.label === e.label && n.description === e.description && n.code === e.code && n.numbered === t) return n.card;
	let r = Dp(e);
	return Ep.set(e, {
		by: $,
		label: e.label,
		description: e.description,
		code: e.code,
		numbered: t,
		card: r
	}), r;
}
var Ep = /* @__PURE__ */ new WeakMap();
function Dp(e) {
	let t = e.code ? vp(e.code) : void 0, n = e.label ? td(e.label, 15, op, "bold", $) : "", r = n ? $(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + cp : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : ip, l = (e) => Math.max(t ? sp : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? Sp(e) + cp : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(op, s - cp);
		u = yp(e.description, t, dp), u = xp(e.description, Math.max(s - cp, Sp(u)));
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = Cp(n !== "", u.length, t?.height), p = l(u), m = {
		halfW: p / 2,
		height: f,
		padX: c,
		label: n,
		descLines: u,
		numberRoom: i,
		bodyIndent: a
	};
	return t && (m.code = {
		header: t.header,
		headerHeight: t.headerHeight,
		lines: t.lines,
		offsetY: d,
		width: p - a - c * 2,
		height: t.height
	}), m;
}
// src/scene/textCuts.ts
var Op = (e, t, n, r) => td(e, t, n, r) !== e;
function kp(e, t) {
	let n = [];
	for (let t of e.nodes) rd(t.label, 14, 176, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && Op(t.sub, 11.5, 176) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && Op(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && rd(r.label, Q.size, od(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		let { overrides: r, shown: i } = bf(e, t);
		for (let [e, { badge: a }] of r) a && i.has(e) && Op(a, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e,
			text: a
		});
		for (let e of t.statics) e.label && Op(e.label, 11.5, 188) && n.push({
			kind: "static-label",
			step: t.index,
			from: e.from,
			to: e.to,
			text: e.label
		});
		let a = xf(t.animations);
		for (let [e, r] of t.animations.entries()) {
			let i = {
				step: t.index,
				from: r.from,
				to: r.to
			}, o = a[e], s = wp(o === void 0 ? r : {
				...r,
				stopLabel: o
			});
			s.label && r.label && n.push({
				kind: "packet-label",
				...i,
				text: r.label
			}), s.description && r.description && n.push({
				kind: "packet-desc",
				...i,
				text: r.description
			}), s.codeLines > 0 && n.push({
				kind: "code-lines",
				...i,
				lines: s.codeLines
			});
			for (let e of s.wideCodeLines) n.push({
				kind: "code-width",
				...i,
				line: e
			});
		}
	}
	return n;
}
// src/skill/review.ts
var Ap = 3, jp = (e) => `step ${e.index + 1} "${e.title}"`, Mp = (e) => `animate ${kf(e)}`;
function Np(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${jp(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${t ? kf(t) : `${e.from} --> ${e.to}`} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function Pp(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${jp(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${jp(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${jp(t)}: ${Mp(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${jp(t)}: ${Mp(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= Ap && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? Eo(e) : void 0;
	for (let t of kp(e, i)) n("text-cut", Np(t, e));
	return t;
}
// src/skill/check.ts
var Fp = "Usage: node dav-check.mjs [--write] [--detail] [--map] [--] <file.dav>...", Ip = 0, Lp = 1, Rp = 2;
function zp(e, n, r, i) {
	let a = Sf(e);
	if (n) {
		let n = Lt(a);
		n !== a && (t(e, n), a = n);
	}
	let { document: o, diagnostics: s } = Ct(a), c = (e) => console.log(Tf(e));
	for (let t of s) c(Df(e, a, t));
	let l = r && s.length === 0 ? Pp(o) : [];
	for (let t of l) c(`${e}: hint ${t.code}: ${t.message}`);
	if (r && s.length === 0) {
		let { summary: t, notes: n } = rp(o);
		for (let n of t) c(`${e}: ${n}`);
		for (let t of n) c(`${e}: note ${t.code}: ${t.message}`);
	}
	if (i && s.length === 0) for (let t of Wf(o)) c(`${e}: map: ${t}`);
	if (s.length === 0 && l.length === 0) {
		let { nodes: t, steps: n } = o, r = Qt(o);
		c(`${e}: ok (${t.length} nodes, ${r.length} edges, ${n.length} steps)`);
	}
	return s.length === 0 && l.length === 0;
}
function Bp(e, t = Fp, r = t, i = (e) => e) {
	let { values: a, positionals: o } = n({
		args: [...e],
		allowPositionals: !0,
		options: {
			write: { type: "boolean" },
			detail: { type: "boolean" },
			map: { type: "boolean" },
			help: {
				type: "boolean",
				short: "h"
			}
		}
	});
	if (a.help) return console.log(r), Ip;
	let s = i(o);
	if (s.length === 0) return console.error(t), Rp;
	let c = !0, l = !1;
	for (let e of s) try {
		let { write: t = !1, detail: n = !1, map: r = !1 } = a;
		zp(e, t, n, r) || (c = !1);
	} catch (t) {
		console.error(`${e}: ${t instanceof Error ? t.message : String(t)}`), l = !0;
	}
	return l ? Rp : c ? Ip : Lp;
}
// src/skill/checkEntry.ts
wf(Fp, () => Bp(process.argv.slice(2)));
