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
function L(e) {
	return I.includes(e);
}
var R = ["border"];
function z(e) {
	return R.includes(e);
}
function B(e, t) {
	return `${e}->${t}`;
}
function V(e, t, n) {
	let r = "";
	if (n > 1) for (let e = t + 1; e > 0; e = Math.floor((e - 1) / 26)) r = String.fromCharCode(97 + (e - 1) % 26) + r;
	return `${e + 1}${r}`;
}
var H = {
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
}, U = {
	node: /* @__PURE__ */ new Set([
		"badge",
		"visible",
		"color"
	]),
	group: /* @__PURE__ */ new Set(["color"])
}, W = {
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
}, G = new Set(F);
// src/dsl/suggest.ts
function K(e, t) {
	let n, r = 3, i = e.toLowerCase();
	for (let e of t) {
		let t = e.length <= 3 ? 1 : 2, a = q(i, e);
		a <= t && a < r && (n = e, r = a);
	}
	return n;
}
function q(e, t) {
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
var J = 1024, ee = 0, te = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, Y = class {
	constructor(e = {}) {
		this.id = ee++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
			throw Error("This node type doesn't define a deserialize function");
		}), this.combine = e.combine || null;
	}
	add(e) {
		if (this.perNode) throw RangeError("Can't add per-node props to node types");
		return typeof e != "function" && (e = Z.match(e)), (t) => {
			let n = e(t);
			return n === void 0 ? null : [this, n];
		};
	}
};
Y.closedBy = new Y({ deserialize: (e) => e.split(" ") }), Y.openedBy = new Y({ deserialize: (e) => e.split(" ") }), Y.group = new Y({ deserialize: (e) => e.split(" ") }), Y.isolate = new Y({ deserialize: (e) => {
	if (e && e != "rtl" && e != "ltr" && e != "auto") throw RangeError("Invalid value for isolate: " + e);
	return e || "auto";
} }), Y.contextHash = new Y({ perNode: !0 }), Y.lookAhead = new Y({ perNode: !0 }), Y.mounted = new Y({ perNode: !0 });
var ne = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[Y.mounted.id];
	}
}, X = Object.create(null), Z = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : X, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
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
			let t = this.prop(Y.group);
			return t ? t.indexOf(e) > -1 : !1;
		}
		return this.id == e;
	}
	static match(e) {
		let t = Object.create(null);
		for (let n in e) for (let r of n.split(" ")) t[r] = e[n];
		return (e) => {
			for (let n = e.prop(Y.group), r = -1; r < (n ? n.length : 0); r++) {
				let i = t[r < 0 ? e.name : n[r]];
				if (i) return i;
			}
		};
	}
};
Z.none = new Z("", Object.create(null), 0, 8);
var re = class e {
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
			n.push(r ? new Z(e.name, r, e.id, e.flags) : e);
		}
		return new e(n);
	}
}, ie = /* @__PURE__ */ new WeakMap(), ae = /* @__PURE__ */ new WeakMap(), oe;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(oe ||= {});
var se = class e {
	constructor(e, t, n, r, i) {
		if (this.type = e, this.children = t, this.positions = n, this.length = r, this.props = null, i && i.length) {
			this.props = Object.create(null);
			for (let [e, t] of i) this.props[typeof e == "number" ? e : e.id] = t;
		}
	}
	toString() {
		let e = ne.get(this);
		if (e && !e.overlay) return e.tree.toString();
		let t = "";
		for (let e of this.children) {
			let n = e.toString();
			n && (t && (t += ","), t += n);
		}
		return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (t.length ? "(" + t + ")" : "") : t;
	}
	cursor(e = 0) {
		return new xe(this.topNode, e);
	}
	cursorAt(e, t = 0, n = 0) {
		let r = new xe(ie.get(this) || this.topNode);
		return r.moveTo(e, t), ie.set(this, r._tree), r;
	}
	get topNode() {
		return new pe(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = de(ie.get(this) || this.topNode, e, t, !1);
		return ie.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = de(ae.get(this) || this.topNode, e, t, !0);
		return ae.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return be(this, e, t);
	}
	iterate(e) {
		let { enter: t, leave: n, from: r = 0, to: i = this.length } = e, a = e.mode || 0, o = (a & oe.IncludeAnonymous) > 0;
		for (let e = this.cursor(a | oe.IncludeAnonymous);;) {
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
		return this.children.length <= 8 ? this : Ee(Z.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(Z.none, t, n, r)));
	}
	static build(e) {
		return Ce(e);
	}
};
se.empty = new se(Z.none, [], [], 0);
var ce = class e {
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
}, le = class e {
	constructor(e, t, n) {
		this.buffer = e, this.length = t, this.set = n;
	}
	get type() {
		return Z.none;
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
		for (let s = e; s != t && !(ue(i, r, a[s + 1], a[s + 2]) && (o = s, n > 0)); s = a[s + 3]);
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
function ue(e, t, n, r) {
	switch (e) {
		case -2: return n < t;
		case -1: return r >= t && n < t;
		case 0: return n < t && r > t;
		case 1: return n <= t && r > t;
		case 2: return r > t;
		case 4: return !0;
	}
}
function de(e, t, n, r) {
	for (; e.from == e.to || (n < 1 ? e.from >= t : e.from > t) || (n > -1 ? e.to <= t : e.to < t);) {
		let t = !r && e instanceof pe && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : oe.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof pe && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var fe = class {
	cursor(e = 0) {
		return new xe(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = me(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return me(this, e, t, n);
	}
	resolve(e, t = 0) {
		return de(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return de(this, e, t, !0);
	}
	matchContext(e) {
		return he(this.parent, e);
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
}, pe = class e extends fe {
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
				if (a & oe.EnterBracketed && l instanceof se && (d = ne.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || ue(i, r, u, u + l.length)) {
					if (l instanceof le) {
						if (a & oe.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new _e(new ge(o, l, t, u), null, e);
					} else if (a & oe.IncludeAnonymous || !l.type.isAnonymous || Se(l)) {
						let s;
						if (!(a & oe.IgnoreMounts) && (s = ne.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
						let c = new e(l, u, t, o);
						return a & oe.IncludeAnonymous || !c.type.isAnonymous ? c : c.nextChild(n < 0 ? l.children.length - 1 : 0, n, r, i, a);
					}
				}
			}
			if (a & oe.IncludeAnonymous || !o.type.isAnonymous || (t = o.index >= 0 ? o.index + n : n < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o)) return null;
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
		if (!(r & oe.IgnoreOverlays) && (i = ne.get(this._tree)) && i.overlay) {
			let a = t - this.from, o = r & oe.EnterBracketed && i.bracketed;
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
function me(e, t, n, r) {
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
function he(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var ge = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, _e = class e extends fe {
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
		if (r & oe.ExcludeBuffers) return null;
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
		return new se(this.type, e, t, this.to - this.from);
	}
	toString() {
		return this.context.buffer.childString(this.index);
	}
};
function ve(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof pe && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new ye(i, n);
}
var ye = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return ve(this.heads);
	}
};
function be(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof pe ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = ne.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new pe(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(de(o, t, n, !1));
		}
	}
	return i ? ve(i) : r;
}
var xe = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~oe.EnterBracketed, e instanceof pe) this.yieldNode(e);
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
		return e ? e instanceof pe ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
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
		return this.buffer ? n & oe.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, n));
	}
	parent() {
		if (!this.buffer) return this.yieldNode(this.mode & oe.IncludeAnonymous ? this._tree._parent : this._tree.parent);
		if (this.stack.length) return this.yieldBuf(this.stack.pop());
		let e = this.mode & oe.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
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
			if (this.mode & oe.IncludeAnonymous || e instanceof le || !e.type.isAnonymous || Se(e)) return !1;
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
		for (let e = n; e < this.stack.length; e++) t = new _e(this.buffer, t, this.stack[e]);
		return this.bufferNode = new _e(this.buffer, t, this.index);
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
		if (!this.buffer) return he(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return he(this._tree, e, r);
			let a = n[t.buffer[this.stack[i]]];
			if (!a.isAnonymous) {
				if (e[r] && e[r] != a.name) return !1;
				r--;
			}
		}
		return !0;
	}
};
function Se(e) {
	return e.children.some((e) => e instanceof le || !e.type.isAnonymous || Se(e));
}
function Ce(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = J, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new ce(t, t.length) : t, s = n.types, c = 0, l = 0;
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
			E = new le(t, C - D.start, n), O = D.start - e;
		} else {
			let e = l, t = c, s = o.pos - w;
			o.next();
			let h = [], g = [], _ = x >= a ? x : -1, v = 0, y = C, D = e;
			for (; o.pos > s;) _ >= 0 && o.id == _ && o.size >= 0 ? (o.end <= y - r && (p(h, g, S, v, o.end, y, _, D, c), v = h.length, y = o.end, D = l), o.next()) : b > 2500 ? d(S, s, h, g) : (_ >= 0 && o.size == -1 && i[o.id].type == n.types[_] && (v < h.length && p(h, g, S, v, o.end, y, _, D, c), v = h.length + 1, y = o.start, D = l), u(S, s, h, g, _, b + 1));
			if (_ >= 0 && v > 0 && v < h.length && p(h, g, S, v, S, y, _, D, c), h.reverse(), g.reverse(), _ > -1 && v > 0) {
				let e = f(T);
				E = Ee(T, h, g, 0, h.length, 0, C - S, e, e);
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
			i.push(new le(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e) {
		return (t, n, r) => {
			let i = 0, a = t.length - 1, o, s;
			if (a >= 0 && (o = t[a]) instanceof se) {
				if (!a && o.type == e && o.length == r) return o;
				(s = o.prop(Y.lookAhead)) && (i = n[a] + o.length + s - r);
			}
			let c = 0;
			for (let e = 0; e < t.length; e++) if (t[e] instanceof se) {
				c = t[e].prop(Y.contextHash) ?? 0;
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
			let e = [Y.contextHash, a];
			o = o ? [e].concat(o) : [e];
		}
		if (i > 25) {
			let e = [Y.lookAhead, i];
			o = o ? [e].concat(o) : [e];
		}
		return new se(e, t, n, r, o);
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
	return new se(s[e.topID], _.reverse(), v.reverse(), y);
}
var we = /* @__PURE__ */ new WeakMap();
function Te(e, t) {
	if (!e.isAnonymous || t instanceof le || t.type != e) return 1;
	let n = we.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof se)) {
				n = 1;
				break;
			}
			n += Te(e, r);
		}
		we.set(t, n);
	}
	return n;
}
function Ee(e, t, n, r, i, a, o, s, c) {
	let l = 0;
	for (let n = r; n < i; n++) l += Te(e, t[n]);
	let u = Math.ceil(l * 1.5 / 8), d = [], f = [];
	function p(t, n, r, i, o) {
		for (let s = r; s < i;) {
			let r = s, l = n[s], m = Te(e, t[s]);
			for (s++; s < i; s++) {
				let n = Te(e, t[s]);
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
				d.push(Ee(e, t, n, r, s, l, i, null, c));
			}
			f.push(l + o - a);
		}
	}
	return p(t, n, r, i, 0), (s || c)(d, f, o);
}
var De = class {
	startParse(e, t, n) {
		return typeof e == "string" && (e = new Oe(e)), n = n ? n.length ? n.map((e) => new te(e.from, e.to)) : [new te(0, 0)] : [new te(0, e.length)], this.createParse(e, t || [], n);
	}
	parse(e, t, n) {
		let r = this.startParse(e, t, n);
		for (;;) {
			let e = r.advance();
			if (e) return e;
		}
	}
}, Oe = class {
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
new Y({ perNode: !0 });
// ../../node_modules/@lezer/lr/dist/index.js
var ke = class e {
	constructor(e, t, n, r, i, a, o, s, c, l = 0, u) {
		this.p = e, this.stack = t, this.state = n, this.reducePos = r, this.pos = i, this.score = a, this.buffer = o, this.bufferBase = s, this.curContext = c, this.lookAhead = l, this.parent = u;
	}
	toString() {
		return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
	}
	static start(t, n, r = 0) {
		let i = t.parser.context;
		return new e(t, [], n, r, r, 0, [], 0, i ? new Ae(i, i.start) : null, 0, null);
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
		for (let t = new je(this);;) {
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
			let t = new Ae(this.curContext.tracker, e);
			t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
		}
	}
	setLookAhead(e) {
		return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
	}
	close() {
		this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
	}
}, Ae = class {
	constructor(e, t) {
		this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
	}
}, je = class {
	constructor(e) {
		this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
	}
	reduce(e) {
		let t = e & 65535, n = e >> 19;
		n == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (n - 1) * 3;
		let r = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
		this.state = r;
	}
}, Me = class e {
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
function Ne(e, t = Uint16Array) {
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
var Pe = class {
	constructor() {
		this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
	}
}, Fe = new Pe(), Ie = class {
	constructor(e, t) {
		this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = Fe, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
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
		if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = Fe, this.pos != e) {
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
}, Le = class {
	constructor(e, t) {
		this.data = e, this.id = t;
	}
	token(e, t) {
		let { parser: n } = t.p;
		ze(this.data, e, t, this.id, n.data, n.tokenPrecTable);
	}
};
Le.prototype.contextual = Le.prototype.fallback = Le.prototype.extend = !1;
var Re = class {
	constructor(e, t, n) {
		this.precTable = t, this.elseToken = n, this.data = typeof e == "string" ? Ne(e) : e;
	}
	token(e, t) {
		let n = e.pos, r = 0;
		for (;;) {
			let n = e.next < 0, i = e.resolveOffset(1, 1);
			if (ze(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
Re.prototype.contextual = Le.prototype.fallback = Le.prototype.extend = !1;
function ze(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	e: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || Ve(n, t.token.value, i, a))) {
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
function Be(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function Ve(e, t, n, r) {
	let i = Be(n, r, t);
	return i < 0 || Be(n, r, e) < i;
}
var He = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), Ue = null;
function We(e, t, n) {
	let r = e.cursor(oe.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var Ge = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? We(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? We(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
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
			if (i instanceof se) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(Y.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, Ke = class {
	constructor(e, t) {
		this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((e) => new Pe());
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
		return s && e.setLookAhead(s), !n && e.pos == this.stream.end && (n = new Pe(), n.value = e.p.parser.eofTerm, n.start = n.end = e.pos, t = this.addActions(e, n.value, n.end, t)), this.mainToken = n, this.actions;
	}
	getMainToken(e) {
		if (this.mainToken) return this.mainToken;
		let t = new Pe(), { pos: n, p: r } = e;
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
				if (o[s + 1] == 1) s = Ze(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction(Ze(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction(Ze(o, s + 1), t, n, r));
		}
		return r;
	}
}, qe = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Ie(t, r), this.tokens = new Ke(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [ke.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new Ge(n, e.minRepeatTerm) : null;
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
			let e = r && Qe(r);
			if (e) return He && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw He && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return He && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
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
			if (o > -1 && n.length && (!i || (n.prop(Y.contextHash) || 0) == a)) return e.useNode(n, o, t), n;
			if (n.children.length == 0 || n.positions[0] > 0) break;
			let s = n.children[0];
			if (s instanceof se && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = He ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return He && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), He && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), He && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return Je(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = He ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), He && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (He && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) He && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) He && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), He && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), Je(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), se.build({
			buffer: Me.create(e),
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
		let t = (Ue ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || Ue.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function Je(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var Ye = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, Xe = class e extends De {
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
			typeof e == "string" && (e = Y[e]);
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
		this.nodeSet = new re(t.map((t, i) => Z.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = J;
		let a = Ne(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map($e), this.states = Ne(e.states, Uint32Array), this.data = Ne(e.stateData), this.goto = Ne(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new Le(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new qe(this, e, t, n);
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
				if (n[i + 1] == 1) a = n[i = Ze(n, i + 2)];
				else if (n[i + 1] == 2) return Ze(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return Ze(n, i + 1);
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
				if (this.data[n + 1] == 1) n = Ze(this.data, n + 2);
				else break;
			}
			r = t(Ze(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = Ze(this.data, n + 2);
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
			return n.specializers[r] = $e(a), a;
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
		return new Ye(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function Ze(e, t) {
	return e[t] | e[t + 1] << 16;
}
function Qe(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function $e(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var et = {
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
}, tt = Xe.deserialize({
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
		get: (e) => et[e] || -1
	}],
	tokenPrec: 0
}), nt = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function rt(e) {
	return tt.parse(e);
}
function it(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function at(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if (nt.has(t.name)) return t;
	return null;
}
function Q(e, t) {
	return e.slice(t.from, t.to);
}
function ot(e) {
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
function st(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return O(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var ct = {
	string: "\"...\"",
	bool: "true | false",
	color: M.join(" | "),
	stateColor: [...M, P].join(" | "),
	icon: A.join(" | "),
	border: I.join(" | "),
	mount: R.join(" | ")
};
function lt(e, t, n) {
	let { value: r, invalid: i } = ot(Q(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function ut(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = H[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = at(s);
			if (!t || !c || t.from === t.to) continue;
			let l = Q(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = dt(e, l, u, c, r);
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
function dt(e, t, n, r, i) {
	let a = Q(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: ct[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? lt(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : ft(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? pt(a, r, i) : o();
		case "border": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return L(e) ? e : o();
		}
		case "mount": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return z(e) ? e : o();
		}
	}
}
function ft(e, t, n, r) {
	let i = e.toLowerCase();
	if (N(i)) return i;
	if (n && i === "none") return P;
	let a = n ? [...M, P] : M;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : K(e, a)) ?? "",
		names: a.join(", ")
	});
}
function pt(e, t, n) {
	let r = e.toLowerCase();
	if (j(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: K(e, A) ?? ""
	});
}
// src/dsl/likeRules.ts
function mt(e, t) {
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
function ht(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var gt = {
	style: "solid",
	direction: "forward"
}, _t = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, vt = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function yt(e, t) {
	let n = [], r = t.filter((e) => e.code === "syntax-error").map((e) => e.from).sort((e, t) => e - t), i = 0, a = 0, o = !1;
	for (let t of e.split("\n")) {
		let e = a + t.length, s = t.replace(/\r$/, ""), c = _t.test(s), l = c || o ? null : vt.exec(s), u = l && !G.has(l[1] ?? "") ? l : null, d = s.replace(/\/\/.*$/, "").trim();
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
function bt(e) {
	let t = new xt(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = yt(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new xt(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var xt = class {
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
		let e = rt(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of it(e)) switch (t.name) {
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
			let e = n.to > n.from ? Q(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", i = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", a = n.node.prevSibling, o = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && a?.name === "String" && e.startsWith("\"") && !this.text.slice(a.to, n.from).includes("\n") ? Q(this.text, a) : void 0;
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
		let r = Q(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "group"), a = {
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
		let l = e.getChild("Like")?.getChild("Identifier") ?? void 0, u = l ? Q(this.text, l) : void 0;
		l && u !== void 0 && this.references.push({
			id: u,
			range: ht(l),
			allowed: ["group"]
		});
		let d = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: ht(n)
		});
		d && (this.doc.groups.push(a), l && u !== void 0 && this.likeChecks.push({
			group: a,
			target: u,
			range: ht(l)
		}));
		let f = e.getChild("GroupBody");
		if (!f) return;
		let p = d ? r : t;
		for (let e of it(f)) e.name === "Group" ? this.readGroup(e, p) : e.name === "Node" && this.readNode(e, p);
	}
	readNode(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = Q(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "node"), a = {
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
			idRange: ht(n)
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
		for (let e of n ? it(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = Q(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: ht(n),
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
		let r = Q(this.text, n), i = e.getChild("Attributes"), a = this.readAttributes(i, "state");
		i && i.getChildren("Attribute").length === 0 && this.report("empty-state", "warning", e);
		let o = { target: r }, s = a.value("visible");
		s !== void 0 && (o.visible = s);
		let c = a.value("badge");
		c !== void 0 && (o.badge = c);
		let l = a.value("color");
		l !== void 0 && (o.color = l), t.states.push(o), this.references.push({
			id: r,
			range: ht(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = Q(this.text, i), o = W[a] ?? gt, [s, c] = "response" in o ? [r, n] : [n, r], l = Q(this.text, s), u = Q(this.text, c);
		l === u && (o.direction === "bidirectional" || "response" in o) && this.report("invalid-self-arrow", "error", i, {
			arrow: a,
			suggestion: o.style === "dashed" ? "..>" : "-->"
		});
		let d = this.readAttributes(e.getChild("Attributes"), t), f = this.readChildString(e, "EdgeLabel"), p = {
			from: l,
			to: u,
			ends: [ht(s), ht(c)],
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
		if (f !== void 0 && (u = !0, T(f.value) || (d = { body: f.value })), l) for (let e of it(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i), this.referToEnds(n, i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = st(Q(this.text, r))) : n && (a = this.readString(n)), a === void 0 || T(a)) return;
		let o = { body: a };
		return t && (o.lang = Q(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return lt(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of it(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return ut(this.text, e, t, this.reportFn);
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
			let n = U[t.kind];
			for (let [r, i] of e.attrs) n.has(r) || this.report("attribute-not-applicable", "warning", i.node, {
				name: r,
				kind: t.kind
			});
		}
		if (this.likeChecks.length > 0) {
			let e = this.likeChecks.filter((e) => this.elements.get(e.target)?.kind === "group"), t = mt(new Map(this.doc.groups.map((e) => [e.id, e.parentId])), e.map((e) => ({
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
}, St = {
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
}, Ct = {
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
}, wt = {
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
}, Tt = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(St.en);
var Et = {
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
}, Dt = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function Ot(e, t = "en") {
	return St[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		if (r === "suggestion") return i ? Tt[t].replace("{value}", i) : "";
		if (r === "hint") return (Et[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "");
		if (r === "reason") {
			let n = Ct[t];
			return (n[i] ?? n.relation).replaceAll("{copy}", () => e.args.copy ?? "").replaceAll("{target}", () => e.args.target ?? "");
		}
		return Dt.has(r) ? i.split(/\s*\|\s*/).map((e) => wt[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var kt = "  ", At = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), jt = {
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
}, Mt = /* @__PURE__ */ new Set([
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
function Nt(e, t) {
	let n = !1;
	return t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n;
}
function Pt(e) {
	let t = rt(e);
	if (Nt(e, t)) return e;
	let n = [];
	new Ft(e, n).block(t.topNode, 0);
	let r = e.includes("\r\n") ? "\r\n" : "\n";
	return n.length > 0 ? `${n.join(r)}${r}` : "";
}
var Ft = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = kt.repeat(t), r = -1, i = !0;
		for (let a of it(e)) {
			let e = a.name === "LineComment";
			if (!e && !Mt.has(a.name)) continue;
			let o = Lt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${Q(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + Q(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = kt.repeat(t);
		if (It(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(jt, e.name) ? jt[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !At.has(e.name)), o = i !== null && it(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of it(e)) if (t(r)) switch (r.name) {
			case "Attributes":
				n.push(this.attributes(r));
				break;
			case "EdgeLabel": {
				let e = r.getChild("String");
				n.push(`: ${e ? Q(this.text, e) : "\"\""}`);
				break;
			}
			case "Label":
				n.push(Q(this.text, r));
				break;
			case "Like": {
				let e = r.getChild("Identifier");
				n.push(e ? `like ${Q(this.text, e)}` : Q(this.text, r));
				break;
			}
			case ",": {
				let e = n[n.length - 1];
				e !== void 0 && (n[n.length - 1] = `${e},`);
				break;
			}
			default: n.push(Q(this.text, r));
		}
		return n.join(" ");
	}
	attributes(e) {
		return `[${e.getChildren("Attribute").map((e) => {
			let t = e.getChild("AttrName"), n = at(e);
			return `${t ? Q(this.text, t) : ""}: ${n ? Q(this.text, n) : ""}`;
		}).join(", ")}]`;
	}
	code(e, t) {
		let n = e.getChild("CodeLang"), r = e.getChild("String"), i = e.getChild("CodeFence"), a = ["code"];
		n && a.push(Q(this.text, n)), r && a.push(Q(this.text, r)), i ? (a.push("```"), this.lines.push(`${t}${a.join(" ")}`), this.fenceBody(i, t)) : this.lines.push(`${t}${a.join(" ")}`);
	}
	verbatimCode(e, t) {
		let n = e.getChild("CodeFence");
		if (!n) {
			this.verbatim(e, t);
			return;
		}
		let r = D(Q(this.text, {
			from: e.from,
			to: n.from
		})), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = st(Q(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(Q(this.text, e), e.from, t, Rt(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = zt(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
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
function It(e) {
	for (let t of it(e)) if (t.name === "LineComment" || !At.has(t.name) && It(t)) return !0;
	return !1;
}
function Lt(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function Rt(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...Rt(n));
	return t;
}
function zt(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function Bt(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function Vt(e) {
	return e.filter((e) => e.parentId === void 0);
}
function Ht(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function Ut(e) {
	let t = Ht(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function Wt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Gt = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function Kt(e, t) {
	return e <= t ? Gt(e, t) : Gt(t, e);
}
function qt(e, t, n, r, i, a, o, s) {
	let c = Kt(t, n), l = e.get(c);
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
function Jt(e, t = B(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function Yt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) qt(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) qt(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Jt(e));
}
function Xt(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/routerHook.ts
var Zt;
function Qt(e) {
	Zt = e;
}
function $t() {
	return Zt;
}
function en(e, t, n) {
	return t.length, {
		take: (r) => Zt?.(e, t[r], n),
		done: () => void 0
	};
}
// src/scene/crossings.ts
var tn = 212;
function nn(e, t, n) {
	return (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x);
}
function rn(e, t, n, r) {
	return nn(e, t, n) * nn(e, t, r) < 0 && nn(n, r, e) * nn(n, r, t) < 0;
}
var an = 8, on = (e) => Math.round(e * an), sn = (e, t) => on(e) * 33554432 + on(t);
function cn(e) {
	let t = 0, n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = r.y === i.y;
		if (!e && r.x !== i.x) {
			t += Math.hypot(i.x - r.x, i.y - r.y);
			continue;
		}
		let a = e ? 2 * on(r.y) : 2 * on(r.x) + 1, [o, s] = e ? [r.x, i.x] : [r.y, i.y], c = o < s ? [o, s] : [s, o], l = n.get(a);
		l ? l.push(c) : n.set(a, [c]);
	}
	for (let e of n.values()) {
		e.length > 1 && e.sort((e, t) => e[0] - t[0]);
		let n = -1e400;
		for (let [r, i] of e) i > n && (t += i - Math.max(r, n)), n = Math.max(n, i);
	}
	return t;
}
var ln = (e, t) => t.x > e.x ? 1 : t.x < e.x ? 2 : t.y > e.y ? 4 : t.y < e.y ? 8 : 0;
function un(e, t) {
	let n = [], r = (e, t) => Math.abs(e.x - t.x) < 1 / an && Math.abs(e.y - t.y) < 1 / an, i = r(e[0], t[0]) ? e[0] : void 0;
	for (let a = 1; a < e.length; a++) {
		let o = e[a - 1], s = e[a], c = o.y === s.y;
		if (!c && o.x !== s.x) continue;
		let l = (e) => c ? e.x : e.y, u = (e) => Math.abs(c ? e.y - o.y : e.x - o.x), d = Math.sign(l(s) - l(o)), f = [];
		for (let e = 1; e < t.length; e++) {
			let n = t[e - 1], r = t[e];
			if (u(n) >= 1 / an || u(r) >= 1 / an || (l(r) - l(n)) * d <= 0) continue;
			let i = Math.max(l(o) * d, l(n) * d), a = Math.min(l(s) * d, l(r) * d);
			a - i >= 1 && f.push([i * d, a * d]);
		}
		f.sort((e, t) => (e[0] - t[0]) * d);
		for (let [e, t] of f) {
			let a = (e) => c ? {
				x: e,
				y: o.y
			} : {
				x: o.x,
				y: e
			};
			i && r(i, a(e)) || n.push(a(e)), i = a(t);
		}
	}
	return n;
}
function dn(e) {
	let t = [], n = [], r = 0, i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
	for (let o of e) {
		if (!("points" in o.path)) continue;
		let e = o.path.points;
		if (e.length === 0) continue;
		let s = e[0], c = s.x, l = s.x, u = s.y, d = s.y, f = 0;
		for (let t = 1; t < e.length; t++) {
			let r = e[t - 1], o = e[t];
			o.x < c && (c = o.x), o.x > l && (l = o.x), o.y < u && (u = o.y), o.y > d && (d = o.y), n.push([r, o]), f += Math.abs(o.x - r.x) + Math.abs(o.y - r.y);
			let s = e[t + 1];
			if (s) {
				let e = sn(o.x, o.y) * 16 + (ln(o, r) | ln(o, s));
				i.add(e), t > 2 && a.add(e);
			}
		}
		r += Math.max(0, f / tn - 3);
		let p = o.bothWays ? void 0 : o.style;
		t.push({
			from: o.from,
			to: o.to,
			pts: e,
			line: p,
			x0: c,
			x1: l,
			y0: u,
			y1: d
		});
	}
	let o = /* @__PURE__ */ new Map();
	for (let e = 0; e < t.length; e++) {
		let n = t[e], r = n.pts;
		for (let i = e + 1; i < t.length; i++) {
			let e = t[i];
			if (n.x1 < e.x0 || e.x1 < n.x0 || n.y1 < e.y0 || e.y1 < n.y0) continue;
			let a = 0;
			if ((e.from === n.from || e.from === n.to) && a++, (e.to === n.from || e.to === n.to) && a++, a === 2) continue;
			let s = (e, t) => {
				let n = sn(e, t);
				a === 0 ? o.set(n, !0) : o.has(n) || o.set(n, !1);
			};
			if (n.line !== void 0 && n.line === e.line && (n.from === e.from || n.to === e.to)) {
				let [t, r] = n.from === e.from ? [n.pts, e.pts] : [[...n.pts].reverse(), [...e.pts].reverse()];
				for (let { x: e, y: n } of un(t, r)) s(e, n);
			}
			let c = e.pts;
			for (let t = 1; t < r.length; t++) {
				let n = r[t - 1], i = r[t], a = n.y === i.y, o = n.x === i.x, l = Math.min(n.x, i.x), u = Math.max(n.x, i.x), d = Math.min(n.y, i.y), f = Math.max(n.y, i.y);
				if (!(u < e.x0 || l > e.x1 || f < e.y0 || d > e.y1)) for (let e = 1; e < c.length; e++) {
					let t = c[e - 1], r = c[e];
					if (a) {
						if (t.y === r.y) continue;
						if (t.x === r.x) {
							t.x > l && t.x < u && n.y > Math.min(t.y, r.y) && n.y < Math.max(t.y, r.y) && s(t.x, n.y);
							continue;
						}
					} else if (o) {
						if (t.x === r.x) continue;
						if (t.y === r.y) {
							n.x > Math.min(t.x, r.x) && n.x < Math.max(t.x, r.x) && t.y > d && t.y < f && s(n.x, t.y);
							continue;
						}
					}
					if (rn(n, i, t, r)) {
						let e = nn(t, r, n) / (nn(t, r, n) - nn(t, r, i));
						s(n.x + e * (i.x - n.x), n.y + e * (i.y - n.y));
					}
				}
			}
		}
	}
	let s = 0;
	for (let e of o.values()) e && s++;
	let c = (e) => Math.round(e / tn * 1e3) / 1e3;
	return {
		crossings: s,
		sharedCrossings: o.size - s,
		railBends: i.size,
		railWinds: a.size,
		railLong: r,
		railLen: c(cn(n)),
		railLeft: c(cn(n.filter(([e, t]) => t.x < e.x))),
		y1: Math.log(s + 1) + Math.log(i.size + 1)
	};
}
// src/layout/metrics.ts
var fn = {
	width: 112,
	height: 118
}, pn = {
	width: 54,
	height: 44
}, mn = {
	x: 40,
	y: 40
}, hn = {
	width: 160,
	height: 40
}, gn = 16;
function _n(e, t) {
	let n = Math.max(b(e, 14, "bold"), t ? b(t, i) : 0), r = Math.ceil((n - fn.width) / gn);
	return Math.min(176, fn.width + gn * Math.max(0, r));
}
function vn(e) {
	if (!e) return 0;
	let t = Math.min(188, b(e, r)) + bn - (fn.width - 44);
	return Math.max(0, Math.ceil(t / gn)) * gn;
}
var yn = (e) => e > 1 ? 24 * e + 8 : 0, bn = 28;
function xn(e, t = !1) {
	return Math.ceil(b(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function Sn(e, t = !1) {
	let n = Math.min(350, xn(e, t));
	return Math.ceil(n / 2) * 2;
}
function Cn(e) {
	return b(e, 16);
}
function wn(e, t, n = !1) {
	return e > Math.max(40, t - 14 - (n ? 22 : 0) - 4) ? 38 : 18;
}
function Tn(e, t) {
	let n = t === "screen" || t === "modal" ? pn : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function En() {
	return Object.create(null);
}
function Dn(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function On(e) {
	let t = e[0];
	if (!t) return {
		...mn,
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
// src/layout/likeGroups.ts
function kn(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function An(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var jn = /* @__PURE__ */ new WeakMap();
function Mn(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function Nn(e) {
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
	for (let e of u) kn(d, e.from, e), kn(f, e.to, e);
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
function Pn(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function Fn(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function In(e, t, n) {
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
var Ln = "__like_slot", Rn = 1e5;
function zn(e, t) {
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
function Bn(e, t, n) {
	let r = n === void 0 ? t : `${t}\0${n}`, i = e.neighbors.get(r);
	if (i === void 0) {
		let a = zn(e, n ?? t).all;
		i = /* @__PURE__ */ new Set();
		for (let n of zn(e, t).all) {
			for (let t of e.outByNode.get(n) ?? []) a.has(t.to) || i.add(`out:${t.to}`);
			for (let t of e.inByNode.get(n) ?? []) a.has(t.from) || i.add(`in:${t.from}`);
		}
		e.neighbors.set(r, i);
	}
	return i;
}
function Vn(e, t, n) {
	for (let r of e.outByNode.get(t) ?? []) n("out", r.to, r.animate);
	for (let r of e.inByNode.get(t) ?? []) n("in", r.from, r.animate);
}
function Hn(e, t) {
	e.set(t, (e.get(t) ?? 0) + 1);
}
function Un(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) for (let e of n) t.add(e);
	return t;
}
function Wn(e, t) {
	let n = 0;
	for (let r of e) t.has(r) && n++;
	return n;
}
function Gn(e, t, n) {
	let r = n === void 0 ? -1 : e.indexOf(n);
	e.splice(r >= 0 ? r + 1 : e.length, 0, t);
}
function Kn(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		for (let n of e.nodeSlots) Hn(t, n.icon);
		for (let t of e.childGroupSlots) n(t);
	};
	return n(e), t;
}
function qn(e, t) {
	let n = 0, r = 0;
	for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
		let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
		n += Math.min(a, o), r += Math.max(a, o);
	}
	return [r === 0 ? 0 : n / r, n];
}
function Jn(e, t) {
	let [n, r] = qn(e, t);
	return {
		score: Math.round(n * 1e3) + (e.size === 0 && t.size === 0 ? 10 : 0),
		apart: e.size > 0 && t.size > 0 && r === 0
	};
}
function Yn(e, t) {
	return t ? `${e}\0${t}` : e;
}
function Xn(e, t, n) {
	let r = {
		slotId: `${Ln}_n_${e.nodeSlotCount++}`,
		icon: n.icon.toLowerCase(),
		...n.mount ? { mount: n.mount } : {},
		memberNodes: /* @__PURE__ */ new Map([[t, n.id]])
	};
	return e.nodeSlotByActual.set(n.id, r), r;
}
function Zn(e, t, n) {
	let { idx: r } = e, i = {
		slotId: `${Ln}_g_${e.groupSlotCount++}`,
		memberGroups: /* @__PURE__ */ new Map([[t, n]]),
		childGroupSlots: [],
		nodeSlots: []
	};
	for (let a of r.directNodes.get(n) ?? []) i.nodeSlots.push(Xn(e, t, a));
	for (let a of r.childGroups.get(n) ?? []) i.childGroupSlots.push(Zn(e, t, a));
	return i;
}
function Qn(e, t, n, r) {
	let i = t.map((e) => Kn(e)), a = n.map((t) => An(e.descNodes.get(t) ?? [])), o = t.map((t) => Un([...t.memberGroups.values()].map((t) => Bn(e, t)))), s = n.map((t) => Bn(e, t)), c = t.map((t) => Un([...t.memberGroups].map(([t, n]) => Bn(e, n, t)))), l = n.map((t) => Bn(e, t, r));
	return t.map((t, r) => {
		let u = [...t.memberGroups.values()], d = i[r], f = u.map((t) => e.groupById.get(t)?.icon).filter((e) => e !== void 0);
		return n.map((t, n) => {
			let i = e.writtenPeers.get(t);
			if (i !== void 0 && u.some((e) => i.has(e))) return Rn;
			let p = a[n], m = Jn(d, p);
			if (m.apart && Wn(s[n], o[r]) === 0) return -1e400;
			let h = e.groupById.get(t)?.icon, g = h && f.length > 0 ? f.includes(h) ? 40 : -20 : 0, _ = Wn(l[n], c[r]);
			return m.score + _ * 50 + g;
		});
	});
}
function $n(e, t, n, r, i) {
	n.memberGroups.set(t, r), i.push([n, r]);
	let a = n.childGroupSlots, o = e.idx.childGroups.get(r) ?? [];
	if (o.length === 0) return;
	if (a.length === 0) {
		for (let n of o) a.push(Zn(e, t, n));
		return;
	}
	let s = In(a.length, o.length, Qn(e.idx, a, o, t)), c = /* @__PURE__ */ new Map();
	for (let [e, t] of s) c.set(t, a[e]);
	for (let [n, r] of s) $n(e, t, a[n], o[r], i);
	for (let n = 0; n < o.length; n++) {
		if (c.has(n)) continue;
		let r = Zn(e, t, o[n]), i;
		for (let e = n - 1; e >= 0 && i === void 0; e--) i = c.get(e);
		Gn(a, r, i);
	}
}
function er(e, t) {
	let { idx: n } = e, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o = !0;
	for (let [s, c] of t.memberNodes) {
		let t = zn(n, s), l = o;
		o = !1, Vn(n, c, (o, s, c) => {
			if (!t.all.has(s)) {
				let e = `${o}:${s}`;
				r.set(e, !!r.get(e) || c);
				return;
			}
			if (!t.nodes.has(s)) return;
			let u = e.nodeSlotByActual.get(s);
			if (u && i.add(`${o}:${u.slotId}`), l) {
				let e = n.nodeById.get(s)?.icon.toLowerCase();
				e && Hn(a, `${o}:${e}`);
			}
		});
	}
	return {
		outside: r,
		partners: i,
		icons: a
	};
}
function tr(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	return Vn(e, n, (n, a, o) => {
		if (!t.all.has(a)) {
			let e = `${n}:${a}`;
			r.set(e, !!r.get(e) || o);
		} else if (t.nodes.has(a)) {
			let t = e.nodeById.get(a)?.icon.toLowerCase();
			t && Hn(i, `${n}:${t}`);
		}
	}), {
		outside: r,
		icons: i
	};
}
function nr(e, t) {
	let n = 0;
	for (let [r, i] of t.outside) {
		let t = e.outside.get(r);
		t !== void 0 && (n += t === i ? 30 : 20);
	}
	for (let r of /* @__PURE__ */ new Set([...e.icons.keys(), ...t.icons.keys()])) {
		let i = e.icons.get(r) ?? 0, a = t.icons.get(r) ?? 0;
		n += Math.min(i, a) * 10 - Math.abs(i - a) * 6;
	}
	return n;
}
function rr(e, t, n, r) {
	let i = 0;
	return Vn(e, r, (e, r) => {
		let a = t.get(r);
		a && n.partners.has(`${e}:${a.slotId}`) && (i += 30);
	}), i;
}
function ir(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let { slots: i, nodes: a, slotLines: o, alone: s } of t) {
		let t = new Map(i.map((e, t) => [e, t]));
		for (let [i, { id: c }] of a.entries()) r.set(c, () => {
			let r = n.get(c);
			if (!r) return 0;
			let a = t.get(r), l = rr(e, n, o[a], c);
			return s[a][i] + l;
		});
	}
	let i = (e, t) => {
		e !== void 0 && (t ? n.set(e, t) : n.delete(e));
	};
	for (;;) {
		let a = 0, o;
		for (let { slots: s, nodes: c } of t) {
			let t = new Map(c.map(({ id: e }) => [n.get(e), e]));
			for (let { id: l } of c) {
				let c = n.get(l);
				for (let n of s) {
					if (n === c) continue;
					let s = t.get(n), u = new Set(s === void 0 ? [l] : [l, s]);
					for (let t of [...u]) Vn(e, t, (e, t) => u.add(t));
					let d = 0;
					for (let e of u) d -= r.get(e)?.() ?? 0;
					i(l, n), i(s, c);
					for (let e of u) d += r.get(e)?.() ?? 0;
					i(l, c), i(s, n), d <= a || (a = d, o = () => {
						i(l, n), i(s, c);
					});
				}
			}
		}
		if (!o) return;
		o();
	}
}
function ar(e, t, n) {
	let { idx: r } = e, i = zn(r, t), a = /* @__PURE__ */ new Map(), o = [];
	for (let [t, s] of n) {
		let n = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
		for (let e of t.nodeSlots) kn(n, Yn(e.icon, e.mount), e);
		for (let e of r.directNodes.get(s) ?? []) kn(c, Yn(e.icon.toLowerCase(), e.mount), e);
		for (let [t, s] of c) {
			let c = n.get(t);
			if (c && c.length !== 0) {
				if (c.length === 1 && s.length === 1) a.set(s[0].id, c[0]);
				else {
					let t = c.map((t) => er(e, t)), n = s.map((e) => tr(r, i, e.id)), a = t.map((e) => n.map((t) => nr(e, t)));
					o.push({
						slots: c,
						nodes: s,
						slotLines: t,
						alone: a
					});
				}
			}
		}
	}
	for (let { slots: e, nodes: t, slotLines: n, alone: i } of o) {
		let o = n.map((e, n) => t.map(({ id: t }, o) => i[n][o] + rr(r, a, e, t)));
		for (let [n, r] of In(e.length, t.length, o)) a.set(t[r].id, e[n]);
	}
	return ir(r, o, a), a;
}
function or(e, t, n, r) {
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
			Gn(i.nodeSlots, Xn(e, t, o), c);
		}
	}
}
function sr(e, t) {
	let n = {
		idx: e,
		nodeSlotByActual: /* @__PURE__ */ new Map(),
		groupSlotCount: 0,
		nodeSlotCount: 0
	}, r = t[0], i = Zn(n, r, r);
	for (let e of t.slice(1)) {
		let t = [];
		$n(n, e, i, e, t), or(n, e, t, ar(n, e, t));
	}
	return {
		rootSlot: i,
		nodeSlotByActual: n.nodeSlotByActual
	};
}
function cr(e, t) {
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
		t.groupById.has(e) && (e === r.id || Pn(t.groupById, r.id, e) || Pn(t.groupById, e, r.id) || (n.has(r.id) || n.set(r.id, r.id), n.has(e) || n.set(e, e), i(r.id, e), a.add(r.id), o.set(e, (o.get(e) ?? 0) + 1)));
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of n.keys()) kn(s, r(e), e);
	let c = [];
	for (let e of s.values()) {
		if (e.length < 2) continue;
		let n = e.filter((n) => !e.some((e) => e !== n && Pn(t.groupById, e, n)));
		if (n.length < 2) continue;
		n.sort((e, n) => {
			let r = +!!a.has(e), i = +!!a.has(n);
			if (r !== i) return r - i;
			let s = o.get(e) ?? 0, c = o.get(n) ?? 0;
			return s === c ? (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0) : c - s;
		});
		let [r, ...i] = n;
		i.sort((e, n) => (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0));
		let s = [r, ...i], l = s.map((e) => Fn(t.groupById, e));
		c.push({
			members: s,
			maxDepth: Math.max(...l),
			depth: Math.min(...l)
		});
	}
	return c;
}
function lr(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		for (let a = 0; a < t.length; a++) {
			if (r === a) continue;
			let o = t[a];
			if (o.depth >= i.depth) continue;
			let s = /* @__PURE__ */ new Set(), c = !0;
			for (let t of i.members) {
				let n = o.members.find((n) => Pn(e.groupById, n, t));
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
function ur(e) {
	if (!Mn(e)) return [];
	let t = jn.get(e);
	if (t !== void 0) return t;
	let n = Nn(e), r = lr(n, cr(e, n));
	r.sort((e, t) => t.maxDepth - e.maxDepth || (n.groupDeclIdx.get(e.members[0]) ?? 0) - (n.groupDeclIdx.get(t.members[0]) ?? 0));
	let i = [];
	for (let e of r) {
		let t = n.groupById.get(e.members[0])?.parentId ?? null, r = e.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === t), a = sr(n, e.members);
		i.push({
			id: e.members[0],
			members: e.members,
			isParallelSiblings: r,
			mapping: a
		});
	}
	return jn.set(e, i), i;
}
// src/layout/flow/alike.ts
function dr() {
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
function fr(e, t) {
	let n = [], r = [], i = dr(), a = /* @__PURE__ */ new Map(), o, s = (t) => {
		o ??= mr(e);
		let n = /* @__PURE__ */ new Map();
		for (let e of t) for (let [t, r] of o.get(e) ?? []) r > (n.get(t) ?? 0) && n.set(t, r);
		return n;
	}, c = (e) => {
		let t = i.of(e);
		return [e, ...[...i.ids()].filter((n) => n !== e && i.of(n) === t)];
	}, l = ur(e);
	for (let e of l) pr(e.mapping.rootSlot, i);
	for (let e of l) gr(e, n, a, r, i, (e, t) => Jn(s(c(e)), s(t.flatMap(c))));
	return r.length > 0 && _r(e, t, n, i, (e, t) => Jn(s(c(e)), s(c(t)))), {
		phantomSpecs: n,
		likeLinks: r,
		kinOf: i.of
	};
}
function pr(e, t) {
	let n;
	for (let r of e.memberGroups.values()) n === void 0 ? n = r : t.join(n, r);
	for (let n of e.childGroupSlots) pr(n, t);
}
function mr(e) {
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
function hr(e, t, n) {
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
function gr(e, t, n, r, i, a) {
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
			o.length !== 0 && hr(r.length, o.length, (e, t) => a(o[t].id, [...r[e].memberGroups.values()])).forEach((e, t) => {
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
function _r(e, t, n, r, i) {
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
		yr(t, o, a, p, r, c, d, i);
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
var vr = "\0group";
function yr(e, t, n, r, i, a, o, s) {
	let c = /* @__PURE__ */ new Map();
	for (let a of e) for (let e of t.get(a) ?? []) {
		let t = i.of(e), o = c.get(t);
		if (!o) {
			let r = n.get(e);
			o = {
				kind: r?.group ? vr : `${r?.icon.toLowerCase()}\u0000${r?.mount ?? ""}`,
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
		if (t.kind === vr) {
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
function br(e, t, n) {
	let r = {
		followers: /* @__PURE__ */ new Map(),
		isFollower: new Uint8Array(e.n),
		inLike: new Uint8Array(e.n),
		twinPairs: []
	};
	return Sr(e, t, r), Cr(e, r, xr(e.n, e.parent, n, r.twinPairs)), r;
}
function xr(e, t, n, r) {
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
function Sr(e, t, n) {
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
function Cr(e, t, n) {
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
function wr(e, t, n) {
	Tr(t.followers, n), Er(e, t, n);
}
function Tr(e, t) {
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
function Er(e, t, n) {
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
// src/layout/flow/params.ts
var Dr = fn.width, Or = fn.height, kr = 16, Ar = {
	gapFlowX: 36,
	gapPeerY: 14,
	gapFlowY: 44,
	gapPeerX: 36,
	gapBox: 32,
	gapLinked: 64,
	mainAlign: 3e3,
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
		crossed: .42,
		beside: .24,
		flowTurn: .2,
		zones: 1,
		shared: .3,
		against: .3
	},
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
	shake: 1,
	wFlow: 1,
	wBack: 1,
	wStatic: .7,
	rounds: 2,
	fullSearchKids: 4
};
function jr(e, t) {
	let n = [""], r = /* @__PURE__ */ new Map();
	for (let t of e.groups) r.has(t.id) || (r.set(t.id, n.length), n.push(t.id));
	let i = n.length;
	for (let t of e.nodes) r.has(t.id) || (r.set(t.id, n.length), n.push(t.id));
	let a = fr(e, n.length), { phantomSpecs: o } = a, s = n.length;
	for (let e of o) r.has(e.id) || (r.set(e.id, n.length), n.push(e.id));
	let c = n.length, l = new Uint8Array(c), u = new Int32Array(c), d = new Uint8Array(c), f = new Uint8Array(c), p = Array.from({ length: c }, () => []), m = Array(c).fill(""), h = new Uint8Array(c), g = new Float64Array(c), _ = new Float64Array(c), v = Array(c).fill("");
	l[0] = 1, u[0] = -1;
	for (let t of e.groups) {
		let e = r.get(t.id);
		e >= i || (l[e] = 1, u[e] = t.parentId === void 0 ? 0 : r.get(t.parentId) ?? 0, m[e] = t.label, h[e] = t.icon === void 0 ? 0 : 1, g[e] = Sn(t.label, t.icon !== void 0), _[e] = xn(t.label, t.icon !== void 0) - 12);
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
	}, O = [], k = [], A = (e, t) => {
		let n = e, r = t, i = S(n), a = S(r), o = n, s = r;
		for (; i > a;) o = n, n = u[n], i--;
		for (; a > i;) s = r, r = u[r], a--;
		for (; n !== r;) o = n, s = r, n = u[n], r = u[r];
		return [
			n,
			o,
			s
		];
	}, j = (e, n, r, { work: i = !1, reply: a = !1 } = {}) => {
		let [o, s, c] = A(e, n), l = r === 0 ? t.wFlow : r === 2 ? t.wStatic : t.wBack;
		k.push({
			u: e,
			v: n,
			kind: r,
			w: l,
			lca: o,
			cu: s,
			cv: c,
			main: !1,
			work: i,
			reply: a
		});
	}, M = (e, t) => e < t ? e * c + t : t * c + e, N = (e) => {
		let t = r.get(e.from), n = r.get(e.to);
		return t === void 0 || n === void 0 || t === n ? void 0 : [t, n];
	}, P = /* @__PURE__ */ new Map(), F = [], I = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Map(), R = [];
	for (let t of e.steps) for (let e of t.animations) {
		let t = N(e);
		if (!t) continue;
		let [n, r] = t, i = M(n, r);
		if (P.has(i) || P.set(i, void 0), e.response) {
			R.push([r, n]);
			continue;
		}
		let a = e.direction === "bidirectional";
		F.push([
			n,
			r,
			a
		]), a && I.add(i), L.has(i) || L.set(i, n);
	}
	for (let [e, t, n] of F) {
		let r = M(e, t);
		if (n || P.get(r)) continue;
		let i = I.has(r);
		i && L.get(r) !== e || (E(t, e) ? i || (O.push({
			u: e,
			v: t,
			way: D(t, e)
		}), P.set(r, () => j(e, t, 1))) : (P.set(r, () => j(e, t, 0, { work: !i })), C[e].push(t)));
	}
	for (let [e, t] of F) {
		let n = M(e, t);
		if (P.get(n)) continue;
		let r = E(t, e), [i, a] = r ? [t, e] : [e, t];
		P.set(n, () => j(i, a, 0, { reply: r })), C[i].push(a);
	}
	let z = (e, t) => {
		let [n, r] = E(t, e) ? [t, e] : [e, t];
		return C[n].push(r), () => j(n, r, 3);
	};
	for (let [e, t] of R) {
		let n = M(e, t);
		P.get(n) || P.set(n, z(e, t));
	}
	for (let e of P.values()) e?.();
	for (let t of e.steps) for (let e of t.statics) {
		let t = N(e);
		if (!t) continue;
		let [n, r] = t, i = M(n, r);
		P.has(i) || (P.set(i, void 0), e.response ? z(r, n)() : E(r, n) ? (O.push({
			u: n,
			v: r,
			way: D(r, n)
		}), j(r, n, 2), C[r].push(n)) : (j(n, r, 2, { work: e.direction !== "bidirectional" }), C[n].push(r)));
	}
	let B = [];
	for (let t of e.steps) for (let e of [...t.animations, ...t.statics]) {
		let t = r.get(e.from), n = r.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let i = [[t, n]];
		(e.direction === "bidirectional" || e.response) && i.push([n, t]);
		for (let [e, t] of i) {
			let [n, r, i] = A(e, t);
			r !== i && r !== n && i !== n && B.push([r, i]);
		}
	}
	let V = new Int32Array(c);
	{
		let e = new Int32Array(c);
		for (let t = 0; t < c; t++) for (let n of C[t]) e[n] = e[n] + 1;
		let t = [];
		for (let n = 0; n < c; n++) e[n] === 0 && t.push(n);
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			for (let n of C[r]) V[n] < V[r] + 1 && (V[n] = V[r] + 1), e[n] = e[n] - 1, e[n] === 0 && t.push(n);
		}
	}
	let H = new Float64Array(c).fill(1e400), U = new Uint8Array(c);
	{
		let e = 0;
		for (let t of k) H[t.u] === 1e400 && (H[t.u] = e++), H[t.v] === 1e400 && (H[t.v] = e++), U[t.u] = 1, U[t.v] = 1;
		for (let e = 0; e < c; e++) H[e] === 1e400 && (H[e] = 1e6 + e);
		let t = (e) => {
			for (let n of p[e]) t(n), H[n] < H[e] && (H[e] = H[n]), U[n] && (U[e] = 1);
		};
		t(0);
	}
	let W = /* @__PURE__ */ new Map(), G = /* @__PURE__ */ new Map(), K = (e, t, n) => {
		let i = r.get(t.from), a = r.get(t.to);
		if (n === 0 || i === void 0 || a === void 0 || i === a) return;
		let o = i < a ? i * c + a : a * c + i;
		e.set(o, Math.max(n, e.get(o) ?? 0));
	};
	for (let { animations: t, statics: n } of e.steps) {
		for (let e of [...t, ...n]) K(W, e, vn(e.label));
		let e = (e, t) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from;
		for (let n of t) K(G, n, yn(t.filter((t) => e(n, t)).length));
	}
	let q = new Float64Array(c);
	for (let t of e.nodes) {
		let e = r.get(t.id);
		e !== void 0 && (q[e] = (_n(t.label, t.sub) - Dr) / 2);
	}
	let J = /* @__PURE__ */ new Set(), ee = /* @__PURE__ */ new Set();
	for (let e of k) J.add(e.u < e.v ? e.u * c + e.v : e.v * c + e.u), (l[e.u] || l[e.v]) && e.cu !== e.lca && e.cv !== e.lca && ee.add(e.cu < e.cv ? e.cu * c + e.cv : e.cv * c + e.cu);
	let te = new Float64Array(c);
	for (let t of Xt(e)) {
		let e = r.get(t);
		e !== void 0 && (te[e] = 30);
	}
	let Y = {
		n: c,
		ids: n,
		index: r,
		isGroup: l,
		parent: u,
		kids: p,
		phantom: d,
		mounted: f,
		iconOf: v,
		flowIdx: H
	}, ne = br(Y, a, k), { followers: X, isFollower: Z, inLike: re, twinPairs: ie } = ne;
	for (let e = !0; e;) {
		e = !1;
		for (let [t, n] of X) for (let r of n) if (r.written) {
			U[r.target] && !U[t] && (U[t] = 1, e = !0);
			for (let [t, n] of r.map) U[n] && !U[t] && (U[t] = 1, e = !0);
		}
		if (e) {
			for (let e = 1; e < c; e++) if (U[e]) for (let t = u[e]; t > 0 && !U[t]; t = u[t]) U[t] = 1;
		}
	}
	wr(Y, ne, {
		titleEnd: _,
		minW: g,
		loop: te,
		labelNeed: W,
		linked: J,
		boxLinked: ee
	});
	let ae = new Uint8Array(c * c);
	for (let [e, t] of [[J, 1], [ee, 2]]) for (let n of e) {
		let e = Math.floor(n / c), r = n % c;
		ae[e * c + r] = ae[e * c + r] | t, ae[r * c + e] = ae[r * c + e] | t;
	}
	let oe = Array.from({ length: c }, () => []), se = Array.from({ length: c }, () => []), ce = Array.from({ length: c }, () => []), le = new Int32Array(c), ue = new Uint8Array(c), de = new Int32Array(c);
	for (let e = 0; e < k.length; e++) {
		let t = k[e];
		if (!l[t.u] && !l[t.v] && t.cu !== t.lca && t.cv !== t.lca) for (let n = t.lca; n >= 0; n = u[n]) oe[n].push(e);
		let n = e + 1, r = 0;
		for (let e = u[t.u]; e >= 0; e = u[e]) le[e] === n ? ue[e] = ue[e] | 1 : (le[e] = n, ue[e] = 1, de[r++] = e);
		for (let e = u[t.v]; e >= 0; e = u[e]) le[e] === n ? ue[e] = ue[e] | 2 : (le[e] = n, ue[e] = 2, de[r++] = e);
		let i = (l[t.u] ? 4 : 0) | (l[t.v] ? 8 : 0) | (t.cu !== t.lca && t.cv !== t.lca ? 16 : 0);
		for (let t = 0; t < r; t++) {
			let n = de[t];
			se[n].push(e), ce[n].push(ue[n] | i);
		}
	}
	let fe = oe.map((e) => Int32Array.from(e)), pe = se.map((e) => Int32Array.from(e)), me = ce.map((e) => Uint8Array.from(e));
	Mr(k, c);
	let he = k.length, ge = new Int32Array(he), _e = new Int32Array(he), ve = new Int32Array(he), ye = new Int32Array(he), be = new Int32Array(he), xe = new Uint8Array(he), Se = new Uint8Array(he), Ce = new Uint8Array(he), we = new Float64Array(he);
	for (let e = 0; e < he; e++) {
		let t = k[e];
		ge[e] = t.u, _e[e] = t.v, ve[e] = t.cu, ye[e] = t.cv, be[e] = t.lca, xe[e] = t.kind, Se[e] = +!!t.work, Ce[e] = +((t.kind === 1 || t.kind === 3) && !l[t.u] && !l[t.v]), we[e] = t.w;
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
		feeds: B,
		flowIdx: H,
		grank: V,
		minW: g,
		labels: m,
		hasIcon: h,
		loop: te,
		connected: U,
		dag: C,
		titleEnd: _,
		followers: X,
		isFollower: Z,
		inLike: re,
		likeOf: y,
		twinPairs: ie,
		phantom: d,
		labelNeed: W,
		stopsNeed: G,
		over: q,
		mounted: f,
		linked: J,
		boxLinked: ee,
		pairs: ae,
		closing: O,
		rulesEdges: fe,
		subtreeEdges: pe,
		subtreeEdgeMask: me,
		eU: ge,
		eV: _e,
		eCu: ve,
		eCv: ye,
		eLca: be,
		eKind: xe,
		eWork: Se,
		eBack: Ce,
		hasBack: Ce.includes(1),
		eW: we
	};
}
function Mr(e, t) {
	let n = Array.from({ length: t }, () => []);
	for (let { u: t, v: r, kind: i } of e) i === 0 && n[t].push(r);
	let r = new Int32Array(t), i = (e) => {
		if (r[e]) return r[e];
		let t = /* @__PURE__ */ new Set([e]), i = [e];
		for (; i.length > 0;) for (let e of n[i.pop()]) t.has(e) || (t.add(e), i.push(e));
		return r[e] = t.size, t.size;
	}, a = Array(t);
	for (let t of e) {
		if (t.main = !1, t.kind !== 0) continue;
		let e = a[t.u];
		(!e || i(t.v) > i(e.v)) && (a[t.u] = t);
	}
	for (let e of a) e && (e.main = !0);
}
// src/layout/flow/networkSimplex.ts
var Nr = class {
	nodes;
	edges;
	outStart;
	outEdge;
	outHead;
	inStart;
	inEdge;
	inTail;
	fillOut;
	fillIn;
	indeg;
	queue;
	taken;
	members;
	front;
	seedMark;
	walked;
	par;
	parEdge;
	depth;
	child;
	next;
	prev;
	cut;
	list;
	mark;
	found;
	low;
	open;
	isOpen;
	at;
	way;
	part;
	parts;
	partStart;
	constructor(e, t) {
		this.nodes = e, this.edges = t, this.outStart = new Int32Array(e + 1), this.outEdge = new Int32Array(t), this.outHead = new Int32Array(t), this.inStart = new Int32Array(e + 1), this.inEdge = new Int32Array(t), this.inTail = new Int32Array(t), this.fillOut = new Int32Array(e), this.fillIn = new Int32Array(e), this.indeg = new Int32Array(e), this.queue = new Int32Array(e), this.taken = new Uint8Array(e), this.members = new Int32Array(e), this.front = new Int32Array(t), this.seedMark = new Int32Array(e), this.walked = new Uint8Array(e), this.par = new Int32Array(e), this.parEdge = new Int32Array(e), this.depth = new Int32Array(e), this.child = new Int32Array(e), this.next = new Int32Array(e), this.prev = new Int32Array(e), this.cut = new Float64Array(t), this.list = new Int32Array(e), this.mark = new Int32Array(e), this.found = new Int32Array(e), this.low = new Int32Array(e), this.open = new Int32Array(e), this.isOpen = new Uint8Array(e), this.at = new Int32Array(e), this.way = new Int32Array(e), this.part = new Int32Array(e), this.parts = new Int32Array(e), this.partStart = new Int32Array(e + 1);
	}
}, Pr = new Nr(64, 256);
function Fr(e, t) {
	return (e > Pr.nodes || t > Pr.edges) && (Pr = new Nr(Math.max(e, 2 * Pr.nodes), Math.max(t, 2 * Pr.edges))), Pr;
}
function Ir(e, t, n, r, i, a) {
	let o = Fr(e, t.length), s = Lr(e, t, n, r, i, o), c = Rr(s, o);
	if (!c || e <= 1 || s.m === 0 || !Br(s, c, o)) return c;
	new Vr(s, c, o).improve(a);
	let l = 1e400;
	for (let t = 0; t < e; t++) c[t] < l && (l = c[t]);
	for (let t = 0; t < e; t++) c[t] = c[t] - l;
	return c;
}
function Lr(e, t, n, r, i, { outStart: a, outEdge: o, outHead: s, inStart: c, inEdge: l, inTail: u, fillOut: d, fillIn: f, indeg: p }) {
	let m = t.length, h = t instanceof Int32Array ? t : Int32Array.from(t), g = n instanceof Int32Array ? n : Int32Array.from(n);
	a.fill(0, 0, e + 1), c.fill(0, 0, e + 1);
	for (let e = 0; e < m; e++) {
		let t = h[e] + 1, n = g[e] + 1;
		a[t] = a[t] + 1, c[n] = c[n] + 1;
	}
	for (let t = 0; t < e; t++) {
		let e = a[t], n = c[t], r = a[t + 1], i = c[t + 1];
		p[t] = i, d[t] = e, f[t] = n, a[t + 1] = e + r, c[t + 1] = n + i;
	}
	for (let e = 0; e < m; e++) {
		let t = h[e], n = g[e], r = d[t];
		o[r] = e, s[r] = n, d[t] = r + 1;
		let i = f[n];
		l[i] = e, u[i] = t, f[n] = i + 1;
	}
	return {
		nv: e,
		m,
		tail: h,
		head: g,
		len: r instanceof Float64Array ? r : Float64Array.from(r),
		weight: i instanceof Float64Array ? i : Float64Array.from(i),
		outStart: a,
		outEdge: o,
		outHead: s,
		inStart: c,
		inEdge: l,
		inTail: u
	};
}
function Rr(e, t) {
	let { indeg: n, queue: r } = t, { nv: i, len: a, outStart: o, outEdge: s, outHead: c } = e, l = new Float64Array(i), u = 0;
	for (let e = 0; e < i; e++) n[e] === 0 && (r[u++] = e);
	let d = u;
	for (let e = 0; e < u; e++) {
		let t = r[e], i = l[t], d = o[t + 1];
		for (let e = o[t]; e < d; e++) {
			let t = s[e], o = c[e], d = i + a[t];
			d > l[o] && (l[o] = d);
			let f = n[o] - 1;
			n[o] = f, f === 0 && (r[u++] = o);
		}
	}
	if (u < i && !zr(e, l, t)) return null;
	for (let e = 0; e < d; e++) {
		let t = r[e], n = o[t], i = o[t + 1];
		if (t === 0 || n === i) continue;
		let u = 1e400;
		for (let e = n; e < i; e++) u = Math.min(u, l[c[e]] - a[s[e]]);
		l[t] = u;
	}
	return l;
}
function zr(e, t, n) {
	let { nv: r, len: i, outStart: a, outEdge: o, outHead: s } = e, { indeg: c, found: l, low: u, open: d, isOpen: f, at: p, way: m, part: h, parts: g, partStart: _ } = n;
	l.fill(0, 0, r), f.fill(0, 0, r);
	let v = 0, y = 0, b = 0, x = 0;
	for (let e = 0; e < r; e++) {
		if (c[e] === 0 || l[e]) continue;
		let t = 0;
		for (m[t++] = e, l[e] = ++v, u[e] = v, d[y++] = e, f[e] = 1, p[e] = a[e]; t > 0;) {
			let e = m[t - 1], n = p[e];
			if (n < a[e + 1]) {
				p[e] = n + 1;
				let r = s[n];
				l[r] ? f[r] && l[r] < u[e] && (u[e] = l[r]) : (l[r] = ++v, u[r] = v, d[y++] = r, f[r] = 1, p[r] = a[r], m[t++] = r);
			} else {
				if (t--, t > 0) {
					let n = m[t - 1];
					u[e] < u[n] && (u[n] = u[e]);
				}
				if (u[e] === l[e]) {
					for (_[b] = x;;) {
						let t = d[--y];
						if (f[t] = 0, h[t] = b, g[x++] = t, t === e) break;
					}
					b++;
				}
			}
		}
	}
	_[b] = x;
	for (let e = b - 1; e >= 0; e--) {
		let n = _[e], r = _[e + 1], c = r - n;
		for (let l = 0;; l++) {
			let u = !1;
			for (let c = n; c < r; c++) {
				let n = g[c], r = t[n], l = a[n + 1];
				for (let c = a[n]; c < l; c++) {
					let n = s[c];
					if (h[n] !== e) continue;
					let a = r + i[o[c]];
					a > t[n] + 1e-6 && (t[n] = a, u = !0);
				}
			}
			if (!u) break;
			if (l >= c) return !1;
		}
		for (let c = n; c < r; c++) {
			let n = g[c], r = t[n], l = a[n + 1];
			for (let c = a[n]; c < l; c++) {
				let n = s[c];
				if (h[n] === e) continue;
				let a = r + i[o[c]];
				a > t[n] && (t[n] = a);
			}
		}
	}
	return !0;
}
function Br(e, t, n) {
	let { nv: r, tail: i, head: a, len: o, outStart: s, outEdge: c, outHead: l, inStart: u, inEdge: d, inTail: f } = e, { taken: p, members: m, par: h, parEdge: g, front: _, seedMark: v, walked: y, list: b, queue: x } = n;
	p.fill(0, 0, r), v.fill(0, 0, r), y.fill(0, 0, r);
	let S = 0, C = 1;
	p[0] = 1, m[0] = 0;
	let w = 0;
	b[w++] = 0;
	for (let e = 1;; e++) {
		for (; w > 0;) {
			let e = b[--w], n = !y[e];
			y[e] = 1;
			let r = t[e], i = s[e], a = s[e + 1], v = u[e], x = u[e + 1];
			for (; i < a || v < x;) {
				let s = i < a && (v >= x || c[i] <= d[v]), u, y, T;
				if (s) {
					if (u = c[i], y = l[i], i++, p[y]) continue;
					T = t[y] - r - o[u];
				} else {
					if (u = d[v], y = f[v], v++, p[y]) continue;
					T = r - t[y] - o[u];
				}
				T === 0 ? (p[y] = 1, h[y] = e, g[y] = u, m[C++] = y, b[w++] = y) : n && (_[S++] = u);
			}
		}
		if (C >= r) return !0;
		let n = -1, T = 1e400, E = 0;
		for (let e = 0; e < S; e++) {
			let r = _[e], s = i[r], c = a[r];
			if (p[s] === p[c]) continue;
			_[E++] = r;
			let l = t[c] - t[s] - o[r];
			(l < T || l === T && r < n) && (T = l, n = r);
		}
		if (S = E, n < 0) return !1;
		let D = p[i[n]] ? T : -T;
		for (let e = 0; e < C; e++) {
			let n = m[e];
			t[n] = t[n] + D;
		}
		let O = 0;
		for (let n = 0; n < S; n++) {
			let r = _[n], s = i[r], c = a[r];
			if (t[c] - t[s] - o[r] !== 0) continue;
			let l = p[s] ? s : c;
			if (v[l] === e) continue;
			v[l] = e;
			let u = O++;
			for (; u > 0 && x[u - 1] > l;) x[u] = x[u - 1], u--;
			x[u] = l;
		}
		for (let e = 0; e < O; e++) b[w++] = x[e];
	}
}
var Vr = class {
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
	mark;
	constructor(e, t, n) {
		this.net = e, this.x = t;
		let { nv: r, m: i } = e;
		this.par = n.par, this.parEdge = n.parEdge, this.par[0] = -1, this.parEdge[0] = -1, this.depth = n.depth.fill(0, 0, r), this.child = n.child.fill(-1, 0, r), this.next = n.next.fill(-1, 0, r), this.prev = n.prev.fill(-1, 0, r), this.cut = n.cut.fill(0, 0, i), this.list = n.list, this.mark = n.mark.fill(0, 0, r), this.hang(n.members);
	}
	hang(e) {
		let { tail: t, weight: n, outStart: r, outEdge: i, outHead: a, inStart: o, inEdge: s, inTail: c, nv: l } = this.net, { par: u, parEdge: d, cut: f } = this;
		for (let t = 1; t < l; t++) {
			let n = e[t];
			this.attach(n, u[n], d[n]), this.place(n);
		}
		for (let p = l - 1; p > 0; p--) {
			let l = e[p], m = d[l], h = t[m] === l, g = n[m], _ = r[l], v = r[l + 1], y = o[l], b = o[l + 1];
			for (; _ < v || y < b;) {
				let e = _ < v && (y >= b || i[_] <= s[y]), t, r, o;
				if (e ? (t = i[_], r = a[_], _++, o = !0) : (t = s[y], r = c[y], y++, o = r === l), t === m) continue;
				let p = o === h;
				if (g += p ? n[t] : -n[t], u[r] === l && d[r] === t) {
					let e = f[t];
					g += p ? -e : e;
				}
			}
			f[m] = g;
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
		let { nv: t, tail: n, head: r, len: i, outStart: a, outEdge: o, outHead: s, inStart: c, inEdge: l, inTail: u } = this.net, { x: d, par: f, parEdge: p, depth: m, cut: h, list: g, mark: _ } = this, v = 1;
		for (let y = 1; y <= e; y++) {
			let e = v;
			for (; e < t && h[p[e]] >= -1e-9;) e++;
			if (e >= t) return;
			v = e;
			let b = p[e], x = this.below(e);
			for (let e = 0; e < x; e++) _[g[e]] = y;
			let S = r[b] === e, C = 2 * x <= t, w = -1, T = 1e400;
			if (C) {
				if (S) for (let e = 0; e < x; e++) {
					let t = g[e], n = d[t], r = a[t + 1];
					for (let e = a[t]; e < r; e++) {
						let t = s[e];
						if (_[t] === y) continue;
						let r = o[e], a = d[t] - n - i[r];
						(a < T || a === T && r < w) && (T = a, w = r);
					}
				}
				else for (let e = 0; e < x; e++) {
					let t = g[e], n = d[t], r = c[t + 1];
					for (let e = c[t]; e < r; e++) {
						let t = u[e];
						if (_[t] === y) continue;
						let r = l[e], a = n - d[t] - i[r];
						(a < T || a === T && r < w) && (T = a, w = r);
					}
				}
			} else if (S) for (let e = 0; e < t; e++) {
				if (_[e] === y) continue;
				let t = d[e], n = c[e + 1];
				for (let r = c[e]; r < n; r++) {
					let e = u[r];
					if (_[e] !== y) continue;
					let n = l[r], a = t - d[e] - i[n];
					(a < T || a === T && n < w) && (T = a, w = n);
				}
			}
			else for (let e = 0; e < t; e++) {
				if (_[e] === y) continue;
				let t = d[e], n = a[e + 1];
				for (let r = a[e]; r < n; r++) {
					let e = s[r];
					if (_[e] !== y) continue;
					let n = o[r], a = d[e] - t - i[n];
					(a < T || a === T && n < w) && (T = a, w = n);
				}
			}
			if (w < 0) return;
			let E = h[b], D = n[w], O = r[w], k = _[D] === y ? D : O, A = k === D ? O : D;
			for (; D !== O;) {
				let e = m[D] >= m[O], t = e ? D : O, r = p[t];
				h[r] = h[r] + (n[r] === t === e ? E : -E), v = Math.min(v, t), e ? D = f[t] : O = f[t];
			}
			h[w] = -E, h[b] = 0, this.rehang(k, A, w, e, x);
		}
	}
	rehang(e, t, n, r, i) {
		if (e === r) {
			let e = this.x[r], a = this.depth[r];
			if (this.detach(r), this.attach(r, t, n), this.place(r), Object.is(this.x[r], e)) {
				let e = this.depth[r] - a;
				if (e !== 0) {
					let { list: t, depth: n } = this;
					for (let r = 1; r < i; r++) {
						let i = t[r];
						n[i] = n[i] + e;
					}
				}
			} else {
				let { list: e } = this;
				for (let t = 1; t < i; t++) this.place(e[t]);
			}
			return;
		}
		let a = e, o = t, s = n;
		for (;;) {
			let e = this.par[a], t = this.parEdge[a];
			if (this.detach(a), this.attach(a, o, s), a === r) break;
			o = a, s = t, a = e;
		}
		let c = this.below(e);
		for (let e = 0; e < c; e++) this.place(this.list[e]);
	}
};
// src/layout/flow/piles.ts
function Hr(e, t, n) {
	let r = [n];
	for (let e = t[n]; e >= 0; e = t[e]) r.push(e);
	let i = r[r.length - 1], a = /* @__PURE__ */ new Map(), o = (t) => {
		if (a.set(t, t), e.isGroup[t]) for (let n of e.kids[t]) o(n);
	};
	o(i);
	for (let t = r.length - 2; t >= 0; t--) {
		let n = Ur(e, r[t + 1], r[t]), i = /* @__PURE__ */ new Map();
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
function Ur(e, t, n) {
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
function Wr(e, t) {
	let n = new Int32Array(e.n).fill(-1);
	for (let [t, r] of e.followers) for (let e of r) n[e.target] = t;
	let r = Jr(e), i = [], a = [], o = [], s = new Uint8Array(Math.max(1, e.edges.length));
	for (let { members: c, written: l } of Zr(e)) {
		let u = l && t && !Qr(e, n, c, r.serial);
		for (let [e, t] of Gr(c)) u ? a.push([e, t]) : r.sameStage(e, t) && i.push([e, t]);
		u && o.push(c), (u || i.some(([e]) => c.includes(e))) && $r(e, new Set(c), s);
	}
	let c = ei(e, n, o), l = (e) => e.map((e, t) => t), u = (t) => e.parent[o[t][0]];
	return {
		leadOf: n,
		peers: Kr(e),
		copies: i,
		alike: a,
		piles: o,
		pilePairs: Gr(l(o)).filter(([e, t]) => u(e) === u(t)),
		columns: c,
		columnPairs: Gr(l(c)).filter(([e, t]) => c[e].box === c[t].box),
		free: s
	};
}
function Gr(e) {
	return e.flatMap((t, n) => e.slice(n + 1).map((e) => [t, e]));
}
function Kr(e) {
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
var qr = (e) => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;
function Jr(e) {
	let { n: t } = e, n = Array.from({ length: t }, () => []), r = new Uint8Array(t);
	for (let t of e.edges) t.kind === 0 && qr(t) && (r[t.cv] = 1);
	let i = Array.from({ length: t }, () => /* @__PURE__ */ new Set());
	for (let [t, n] of e.feeds) i[n].add(t);
	let a = Array.from({ length: t }, () => []);
	for (let t of e.edges) t.kind !== 1 && qr(t) && (t.kind === 0 && !t.reply && a[t.cv].push(t.cu), t.kind !== 0 && r[t.cv] || n[t.cv].push(t.cu));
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
function Yr(e, t, n, r = !1) {
	let i = new Map(e.kids[n].map((e) => [e, e])), a = n;
	for (let n = t[a]; n >= 0; n = t[a]) {
		let t = (e.followers.get(n) ?? []).find((e) => e.target === a);
		if (r && !t?.written) break;
		let o = /* @__PURE__ */ new Map();
		for (let [e, n] of t?.map ?? []) o.set(n, e);
		i = Xr(i, o), a = n;
	}
	let o = [], s = (t, n) => {
		o.push(n);
		for (let i of e.followers.get(t) ?? []) (!r || i.written) && s(i.target, Xr(n, i.map));
	};
	return s(a, i), o;
}
function Xr(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = t.get(i);
		e !== void 0 && n.set(r, e);
	}
	return n;
}
function Zr(e) {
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
function Qr(e, t, n, r) {
	let i = Yr(e, t, e.parent[n[0]], !0);
	for (let t of i) {
		let r = n.map((e) => t.get(e) ?? -1);
		if (r.some((t) => t < 0 || e.phantom[t]) || !r.some((t) => e.likeOf[t] >= 0)) continue;
		let i = new Map(n.map((e, t) => [e, r[t]]));
		n.sort((e, t) => i.get(e) - i.get(t));
		break;
	}
	return Gr(n).every(([t, n]) => i.every((i) => {
		let a = i.get(t), o = i.get(n);
		return a === void 0 || o === void 0 || e.phantom[a] || e.phantom[o] ? !0 : r(a, o);
	}));
}
function $r(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	for (let [n, o] of e.edges.entries()) {
		if (!qr(o) || t.has(o.cu) === t.has(o.cv)) continue;
		let [e, s] = t.has(o.cv) ? [o.cu, o.cv] : [o.cv, o.cu];
		r.set(e, [...r.get(e) ?? [], n]), i.set(e, (i.get(e) ?? /* @__PURE__ */ new Set()).add(s)), o.kind === 0 && o.cu === e && a.add(e);
	}
	for (let [t, o] of r) if (!(a.has(t) || i.get(t).size < 2)) for (let t of o) e.edges[t].kind >= 2 && (n[t] = 1);
}
function ei(e, t, n) {
	let r = [];
	for (let i of n) for (let n of Yr(e, t, e.parent[i[0]])) {
		let a = i.map((e) => n.get(e));
		if (a.some((e) => e === void 0)) continue;
		let o = a.map((n) => Hr(e, t, n)), s = o[0];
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
// src/layout/flow/grid.ts
var ti = 1, ni = 3, ri = 50, ii = Or, ai = Dr, oi = kr, si = 32, ci = 44, li = 24, ui = 8, di = {
	flow: 300,
	other: 100,
	along: .25,
	box: 20,
	whole: 5,
	near: 1,
	twins: 60,
	folded: 1e7
}, fi = [];
function pi(e, t) {
	if (e.length >= t) return e;
	let n = new Int32Array(Math.max(t, 2 * e.length));
	return n.set(e), n;
}
function mi(e, t) {
	if (e.length >= t) return e;
	let n = new Float64Array(Math.max(t, 2 * e.length));
	return n.set(e), n;
}
function hi(e, t, n, r) {
	let i = t[n], a = t[r], o = Math.max(i, a, e[n], e[r]);
	return e[n] = o, e[r] = o, Math.abs(i - a) > 1e-9;
}
var gi = class {
	tail = /* @__PURE__ */ new Int32Array(512);
	head = /* @__PURE__ */ new Int32Array(512);
	len = /* @__PURE__ */ new Float64Array(512);
	pull = /* @__PURE__ */ new Float64Array(512);
	count = 0;
	soft = [];
	vars = 0;
	up = /* @__PURE__ */ new Int32Array(256);
	off = /* @__PURE__ */ new Float64Array(256);
	at = 0;
	id = /* @__PURE__ */ new Int32Array(256);
	rt = /* @__PURE__ */ new Int32Array(512);
	rh = /* @__PURE__ */ new Int32Array(512);
	rl = /* @__PURE__ */ new Float64Array(512);
	rw = /* @__PURE__ */ new Float64Array(512);
	first = /* @__PURE__ */ new Int32Array(256);
	next = /* @__PURE__ */ new Int32Array(512);
	seen = /* @__PURE__ */ new Int32Array(256);
	stamp = 0;
	nodes = 0;
	edges = 0;
	kept = 0;
	stack = [];
	begin(e) {
		this.count = 0, this.soft.length = 0, this.vars = 0;
		for (let t = 0; t < e; t++) this.variable();
	}
	variable() {
		let e = this.vars++;
		return this.up = pi(this.up, this.vars), this.off = mi(this.off, this.vars), this.up[e] = e, this.off[e] = 0, e;
	}
	rule(e, t, n, r = 0) {
		let i = this.count++;
		return i >= this.tail.length && (this.tail = pi(this.tail, i + 1), this.head = pi(this.head, i + 1), this.len = mi(this.len, i + 1), this.pull = mi(this.pull, i + 1)), this.tail[i] = e, this.head[i] = t, this.len[i] = n, this.pull[i] = r, i;
	}
	weigh(e, t) {
		this.pull[e] = t;
	}
	ask(e, t, n) {
		this.soft.push(e, t, n);
	}
	find(e) {
		let { up: t, off: n } = this, r = e, i = 0;
		for (; t[r] !== r;) i += n[r], r = t[r];
		let a = e, o = i;
		for (; t[a] !== a;) {
			let e = t[a], i = n[a];
			t[a] = r, n[a] = o, o -= i, a = e;
		}
		return this.at = i, r;
	}
	tie(e, t, n) {
		let r = this.find(e), i = this.at, a = this.find(t), o = this.at;
		return r === a ? Math.abs(i - o - n) < 1e-6 : (this.up[r] = a, this.off[r] = o + n - i, !0);
	}
	ties() {
		return {
			up: this.up.slice(0, this.vars),
			off: this.off.slice(0, this.vars)
		};
	}
	untie({ up: e, off: t }) {
		this.up.set(e), this.off.set(t);
	}
	reach(e, t) {
		let { first: n, next: r, rh: i, seen: a, stack: o } = this, s = ++this.stamp;
		for (o.length = 0, o.push(e), a[e] = s; o.length > 0;) {
			let e = o.pop();
			for (let c = n[e]; c >= 0; c = r[c]) {
				let e = i[c];
				if (e === t) return !0;
				a[e] !== s && (a[e] = s, o.push(e));
			}
		}
		return !1;
	}
	reduce() {
		let { tail: e, head: t, len: n, pull: r, soft: i, vars: a } = this, o = this.count + i.length / 3;
		this.id = pi(this.id, a), this.rt = pi(this.rt, o), this.rh = pi(this.rh, o), this.rl = mi(this.rl, o), this.rw = mi(this.rw, o);
		let { id: s, rt: c, rh: l, rl: u, rw: d } = this;
		s.fill(-1, 0, a);
		let f = 0, p = 0;
		this.kept = 0;
		for (let i = 0; i < this.count; i++) {
			let a = this.find(e[i]), o = this.at, m = this.find(t[i]), h = n[i] + o - this.at;
			if (a === m) {
				if (h > 1e-6) return !1;
			} else s[a] < 0 && (s[a] = f++), s[m] < 0 && (s[m] = f++), c[p] = s[a], l[p] = s[m], u[p] = h, d[p] = r[i], p++;
		}
		if (i.length > 0) {
			this.first = pi(this.first, a), this.next = pi(this.next, o), this.seen = pi(this.seen, a);
			let { first: e, next: t } = this;
			e.fill(-1, 0, a);
			for (let n = 0; n < p; n++) {
				let r = c[n];
				t[n] = e[r], e[r] = n;
			}
			for (let n = 0; n < i.length; n += 3) {
				let r = this.find(i[n]), a = this.at, o = this.find(i[n + 1]), m = i[n + 2] + a - this.at;
				if (r === o) {
					m <= 1e-6 && this.kept++;
					continue;
				}
				s[r] < 0 && (s[r] = f++), s[o] < 0 && (s[o] = f++);
				let h = s[r], g = s[o];
				this.reach(g, h) || (c[p] = h, l[p] = g, u[p] = m, d[p] = 0, t[p] = e[h], e[h] = p, p++, this.kept++);
			}
		}
		return this.nodes = f, this.edges = p, !0;
	}
	holds() {
		if (!this.reduce()) return -1;
		let { rt: e, rh: t, rl: n, nodes: r, edges: i } = this, a = new Float64Array(r);
		for (let o = 0; o <= r; o++) {
			let r = !1;
			for (let o = 0; o < i; o++) {
				let i = a[e[o]] + n[o];
				i > a[t[o]] + 1e-9 && (a[t[o]] = i, r = !0);
			}
			if (!r) return this.kept;
		}
		return -1;
	}
	solve() {
		if (!this.reduce()) return;
		let { id: e, rt: t, rh: n, rl: r, rw: i, vars: a, nodes: o, edges: s } = this, c = Ir(o, t.subarray(0, s), n.subarray(0, s), r.subarray(0, s), i.subarray(0, s), 4 * o + 200);
		if (!c) return;
		let l = new Float64Array(a);
		for (let t = 0; t < a; t++) {
			let n = e[this.find(t)];
			l[t] = (n >= 0 ? c[n] : 0) + this.at;
		}
		return l;
	}
}, _i = class {
	eng;
	n;
	likes = [];
	likeDepth = [];
	copyLines = [];
	kin = [];
	inLine = /* @__PURE__ */ new Map();
	inMember;
	nameWidths = /* @__PURE__ */ new Map();
	on;
	kidsOf;
	inOrder;
	lo;
	hi;
	boxVars = 0;
	sooner;
	hangs;
	off;
	cols = new gi();
	rows = new gi();
	c0;
	c1;
	r0;
	r1;
	columns = 0;
	lines = 0;
	fromCells = !1;
	constructor(e) {
		this.eng = e;
		let { m: t, leadOf: n } = e, r = t.n;
		this.n = r, this.on = new Uint8Array(r), this.kidsOf = Array(r).fill(fi), this.inOrder = Array(r).fill(fi), this.lo = new Int32Array(r), this.hi = new Int32Array(r), this.sooner = new Uint8Array(r), this.hangs = new Uint8Array(r), this.off = new Uint8Array(r), this.c0 = new Int32Array(r), this.c1 = new Int32Array(r), this.r0 = new Int32Array(r), this.r1 = new Int32Array(r), this.inMember = new Uint8Array(r);
		let i = new Int32Array(r), a = [0];
		for (let e = 0; e < a.length; e++) {
			let n = a[e];
			for (let e of t.kids[n]) i[e] = i[n] + 1, this.inMember[e] = t.inLike[e] || this.inMember[n] ? 1 : 0, a.push(e);
		}
		let o = new Set(e.alike.map(([e, t]) => Math.min(e, t) * r + Math.max(e, t)));
		for (let { a: e, b: n, siblings: a, written: s } of t.twinPairs) {
			if (!a || o.has(Math.min(e, n) * r + Math.max(e, n))) continue;
			let t = i[e];
			this.inLine.set(t, [...this.inLine.get(t) ?? [], [
				e,
				n,
				s
			]]);
		}
		let s = new Uint8Array(r);
		for (let e = a.length - 1; e > 0; e--) {
			let n = a[e];
			t.inLike[n] && (s[n] = 1), s[n] && (s[t.parent[n]] = 1);
		}
		let c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), u = [];
		for (let e = 1; e < r; e++) n[e] >= 0 && u.push(e);
		u.sort((e, t) => i[t] - i[e] || e - t);
		for (let e of u) {
			let { root: a, parts: o } = Hr(t, n, e), u = [...o].filter(([e]) => e !== a);
			this.likes.push({
				group: e,
				root: a,
				parts: u
			}), this.likeDepth.push(i[e]);
			let d = new Map(u.map(([e, t]) => [t, e]));
			for (let [n, { u: i, v: a }] of t.edges.entries()) {
				let t = d.get(i), o = d.get(a);
				if (t === void 0 || o === void 0 || t === o) continue;
				let s = (n * r + t) * r + o;
				l.has(s) || (l.add(s), this.copyLines.push({
					edge: n,
					group: e,
					u: t,
					v: o
				}));
			}
			let f = n[e], p = (t.followers.get(f) ?? []).some((t) => t.target === e && t.written);
			if (p || !s[f] && !s[e]) for (let [n, i] of Ur(t, f, e)) t.isGroup[n] && !c.has(n * r + i) && (c.add(n * r + i), this.kin.push([
				n,
				i,
				p
			]));
		}
	}
	places(e) {
		this.fromCells = !1, this.cells(e);
		let t = this.n, n = {
			left: new Float64Array(t),
			right: new Float64Array(t),
			top: new Float64Array(t),
			bottom: new Float64Array(t)
		};
		return this.across(e, n), this.down(e, n), n;
	}
	placesFromCells(e, t) {
		this.fromCells = !0, this.cellsFromSnap(e, t);
		let n = this.n, r = {
			left: new Float64Array(n),
			right: new Float64Array(n),
			top: new Float64Array(n),
			bottom: new Float64Array(n)
		};
		return this.across(e, r), this.down(e, r), r;
	}
	extractCells(e) {
		let t = this.n, n = new Int32Array(t).fill(-1), r = new Int32Array(t).fill(-1), i = this.eng.pinSide.slice();
		for (let t of e) this.kidsOf[t].length === 0 && (n[t] = this.c0[t], r[t] = this.r0[t]);
		return {
			col: n,
			row: r,
			side: i
		};
	}
	spans() {
		return {
			c0: this.c0,
			c1: this.c1,
			r0: this.r0,
			r1: this.r1,
			on: this.on
		};
	}
	endsFreeCells(e) {
		let { eng: t, on: n, r0: r, r1: i } = this, { m: a } = t;
		for (let o = e; o > 0; o = a.parent[o]) if (a.inLike[o]) {
			for (let e of t.peers.get(o) ?? []) if (e.written && n[e.box] && a.parent[e.box] === a.parent[o] && r[e.box] > i[o]) return !1;
		}
		return !0;
	}
	cellsFromSnap(e, t) {
		let { eng: n, n: r, on: i, kidsOf: a, sooner: o, hangs: s, off: c, c0: l, c1: u, r0: d, r1: f } = this, { m: p } = n;
		i.fill(0);
		for (let t of e) i[t] = 1;
		let m = e.length === r, h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map();
		for (let n of e) {
			let e = fi;
			p.isGroup[n] && (e = p.kids[n], m || (e = e.filter((e) => i[e]))), a[n] = e, o[n] = 0, s[n] = 0, c[n] = 0, e.length === 0 && (h.set(t.col[n], 0), g.set(t.row[n], 0));
		}
		let _ = (e) => {
			let t = [...e.keys()].sort((e, t) => e - t);
			for (let n = 0; n < t.length; n++) e.set(t[n], n);
			return t.length;
		};
		this.columns = _(h), this.lines = _(g);
		for (let n = e.length - 1; n >= 0; n--) {
			let r = e[n], i = a[r];
			if (i.length === 0) {
				let e = h.get(t.col[r]), n = g.get(t.row[r]);
				l[r] = e, u[r] = e, d[r] = n, f[r] = n;
				continue;
			}
			let o = 1e400, s = -1, c = 1e400, p = -1;
			for (let e of i) l[e] < o && (o = l[e]), u[e] > s && (s = u[e]), d[e] < c && (c = d[e]), f[e] > p && (p = f[e]);
			l[r] = o, u[r] = s, d[r] = c, f[r] = p;
		}
		let v = !1;
		for (let t of e) {
			if (t === 0 || p.phantom[t]) continue;
			let e = a[t], n = !1, r = !1;
			for (let t of e) p.phantom[t] ? n = !0 : r = !0;
			if (n && r && this.endsFreeCells(t)) {
				o[t] = 1, v = !0;
				for (let t of e) {
					if (!p.phantom[t]) continue;
					let n = !1;
					for (let r of e) if (!p.phantom[r] && d[r] > f[t]) {
						n = !0;
						break;
					}
					n || (s[t] = 1);
				}
			}
		}
		if (!v) return;
		let y = new Int32Array(r).fill(-1);
		for (let t of e) {
			if (!o[t]) continue;
			let e = -1;
			for (let n of a[t]) !s[n] && f[n] > e && (e = f[n]);
			y[t] = e;
		}
		for (let t of e) {
			if (t === 0) continue;
			let e = p.parent[t], n = s[t] === 1 && d[t] > y[e];
			c[t] = c[e] === 1 || n ? 1 : 0;
		}
		for (let t = e.length - 1; t >= 0; t--) {
			let n = e[t], r = a[n];
			if (r.length === 0) continue;
			let i = 1e400, l = -1;
			for (let e of r) (!c[e] || c[n]) && (d[e] < i && (i = d[e]), !(o[n] && s[e]) && f[e] > l && (l = f[e]));
			l >= 0 && (d[n] = i, f[n] = l);
		}
	}
	pullOf(e) {
		return e.kind === 0 ? e.main ? this.eng.prm.mainAlign : di.flow : di.other;
	}
	rules(e, t, n, r) {
		let { eng: i, n: a, on: o, lo: s, hi: c, kidsOf: l, inOrder: u, sooner: d, hangs: f } = this, { m: p, prm: m, pm: h } = i;
		e.begin(this.boxVars);
		let g = new Int32Array(a).fill(-1), _ = new Float64Array(a), v = new Uint8Array(a);
		for (let r of t) {
			let t = l[r];
			if (t.length === 0) continue;
			g[r] = e.rule(s[r], c[r], 0);
			let a = n && d[r] === 1;
			for (let n of t) e.rule(s[r], s[n], 0, di.near), a && f[n] || e.rule(c[n], c[r], 0), i.bandOf[n] && i.layered[r] && i.orient[r] >= 2 && (v[r] = 1);
			let p = u[r], m = n && this.inMember[r] === 1;
			for (let t = 0; t < p.length; t++) {
				let r = p[t], i = h[r], a = n ? -1 : 1e400;
				for (let o = t + 1; o < p.length; o++) {
					let t = p[o], l = h[t];
					(n ? l > i || l < a : l < i || l > a) || (a = l, e.rule(c[r], s[t], 1), m && this.belowPlaces(e, r, t));
				}
			}
			let _ = r === 0 ? void 0 : i.pinsOf[r];
			if (!_) continue;
			let y = n ? 2 : 0, b = !1, x = !1;
			for (let e of _) {
				if (!o[e]) continue;
				let t = i.pinSide[e];
				t === y ? b = !0 : t === y + 1 && (x = !0);
			}
			for (let t of _) {
				if (!o[t]) continue;
				let l = i.pinSide[t];
				l === y ? e.tie(s[t], s[r], 0) : l === y + 1 ? a && f[t] || e.tie(s[t], c[r], 0) : n || (b && e.rule(s[r], s[t], 1), x && e.rule(s[t], c[r], 1));
			}
		}
		if (r) {
			let n = i.columnRep();
			for (let r of n ? t : fi) for (let t of [0, 1]) {
				let i = n[2 * r + t];
				i !== 2 * r + t && e.tie((t ? c : s)[r], (i & 1 ? c : s)[i >> 1], 0);
			}
		}
		let y = (t, n, r) => {
			let a = p.isGroup[n] && !p.isGroup[t] ? n : p.isGroup[t] && !p.isGroup[n] ? t : -1, o = a === n ? t : n;
			if (a > 0 && !i.inside(o, a)) {
				let t = e.variable(), n = e.variable();
				e.rule(t, s[o], 0), e.rule(t, s[a], 0, r), e.rule(n, s[o], 0, r), e.rule(n, c[a], 0), _[a] = _[a] + r;
				return;
			}
			let l = e.variable();
			e.rule(l, s[t], 0, r), e.rule(l, s[n], 0, r);
		}, b = new Float64Array(p.edges.length);
		for (let [e, t] of p.edges.entries()) {
			if (!o[t.u] || !o[t.v] || !n && !i.rowsOfGroups[t.lca] && i.isTurn(e)) continue;
			let r = i.rel(t.cu, t.cv);
			b[e] = (r === ti || r === ni) === n ? di.along * this.pullOf(t) : this.pullOf(t), y(t.u, t.v, b[e]);
		}
		for (let e of p.twinPairs) {
			if (!e.siblings || !o[e.a] || !o[e.b]) continue;
			let t = i.rel(e.a, e.b);
			if ((t === ti || t === ni) !== n) for (let [t, n] of e.nodes) o[t] && o[n] && y(t, n, di.twins);
		}
		for (let { edge: e, group: t, u: n, v: r } of this.copyLines) {
			let i = b[e];
			i > 0 && o[t] && o[n] && o[r] && y(n, r, i);
		}
		for (let r of t) {
			let t = g[r];
			t < 0 || (!n && v[r] ? e.weigh(t, di.folded) : r === 0 ? e.weigh(t, di.whole) : e.weigh(t, di.box + _[r]));
		}
		if (n) return;
		let x = m.ahead > 0, S = [], C = [], w = [];
		for (let e of p.rulesEdges[0]) {
			let t = p.edges[e];
			if (!o[t.u] || !o[t.v]) continue;
			let n = i.rel(t.cu, t.cv);
			if (n !== ti && n !== ni) continue;
			let r = t.lca;
			if (!(i.layered[r] && i.orient[r] >= 2 && i.bandOf[t.cv] > i.bandOf[t.cu])) {
				if (t.kind === 0) {
					if (x && t.work && n === ti) continue;
					(x && !t.work ? C : S).push(e);
				} else t.kind !== 1 && !i.free[e] && w.push(e);
			}
		}
		for (let t of [
			S,
			C,
			w
		]) for (let n of t) {
			let t = p.edges[n], r = x && t.work && i.rel(t.cu, t.cv) === ni;
			e.ask(s[t.u], s[t.v], +!!r);
		}
	}
	belowPlaces(e, t, n) {
		let { m: r } = this.eng;
		if (r.isGroup[t] && !r.phantom[t]) for (let i of this.kidsOf[t]) this.hangs[i] ? e.rule(this.hi[i], this.lo[n], 1) : r.isGroup[i] && !r.phantom[i] && this.belowPlaces(e, i, n);
	}
	lineUp(e) {
		let { eng: t, on: n, lo: r, cols: i, rows: a } = this, o = (this.inLine.get(e) ?? []).filter(([e, t]) => n[e] && n[t]);
		if (o.length === 0) return;
		let s = i.holds();
		if (s < 0 || a.holds() < 0) return;
		let c = ([e, n]) => {
			let o = t.rel(e, n), s = o === ti || o === ni ? i : a;
			return s.tie(r[n], r[e], 0), s;
		}, l = [i.ties(), a.ties()];
		for (let e of o) c(e);
		let u = o.every(([, , e]) => e) ? 0 : s;
		if (!(i.holds() >= u && a.holds() >= 0)) {
			i.untie(l[0]), a.untie(l[1]);
			for (let e of o) {
				let t = [i.ties(), a.ties()], n = c(e), r = n.holds();
				r >= (n === i && !e[2] ? s : 0) ? n === i && (s = r) : (i.untie(t[0]), a.untie(t[1]));
			}
		}
	}
	solved() {
		let e = this.cols.solve(), t = e && this.rows.solve();
		return e && t ? [e, t] : void 0;
	}
	cells(e) {
		let { eng: t, n, on: r, lo: i, hi: a, kidsOf: o, inOrder: s, sooner: c, hangs: l, cols: u, rows: d } = this, { m: f, pp: p, pm: m } = t;
		r.fill(0);
		for (let t of e) r[t] = 1;
		let h = e.length === n, g = 0;
		for (let t of e) {
			let e = fi;
			f.isGroup[t] && (e = f.kids[t], h || (e = e.filter((e) => r[e]))), o[t] = e, s[t] = e.length > 1 ? e.slice().sort((e, t) => p[e] - p[t]) : e, i[t] = g++, a[t] = e.length > 0 ? g++ : i[t], c[t] = 0, l[t] = 0;
		}
		this.boxVars = g;
		for (let n of e) {
			if (n === 0 || f.phantom[n]) continue;
			let e = o[n], r = !1, i = !1;
			for (let t of e) f.phantom[t] ? r = !0 : i = !0;
			if (r && i && t.endsFree(n)) {
				c[n] = 1;
				for (let t of e) {
					if (!f.phantom[t]) continue;
					let n = !1;
					for (let r of e) f.phantom[r] || p[t] < p[r] && m[t] > m[r] && (n = !0);
					n || (l[t] = 1);
				}
			}
		}
		this.rules(u, e, !1, !0), this.rules(d, e, !0, !1);
		let _ = u.solve();
		_ ||= (this.rules(u, e, !1, !1), u.solve());
		let v = d.solve();
		if (!_ || !v) throw Error("the cells of the arrangement cannot be worked out");
		let { likes: y, likeDepth: b } = this;
		for (let e = 0; e < y.length;) {
			let t = b[e], n = [u.ties(), d.ties()], a = !0, o = !1;
			for (; e < y.length && b[e] === t; e++) {
				let { group: t, root: n, parts: s } = y[e];
				if (r[t] && r[n]) {
					o = !0;
					for (let [e, o] of s) {
						if (!r[e] || !r[o]) continue;
						let s = _[i[e]] - _[i[n]], c = v[i[e]] - v[i[n]];
						a &&= u.tie(i[e], i[n], s), a &&= u.tie(i[o], i[t], s), a &&= d.tie(i[e], i[n], c), a &&= d.tie(i[o], i[t], c);
					}
				}
			}
			if (!o) continue;
			let s;
			a && (this.lineUp(t), s = this.solved()), s ? [_, v] = s : (u.untie(n[0]), d.untie(n[1]));
		}
		let { off: x, c0: S, c1: C, r0: w, r1: T } = this, E = (e, t) => Math.round(e[t]);
		for (let t of e) {
			let e = t === 0 ? 0 : f.parent[t], n = l[t] === 1 && E(v, i[t]) > E(v, a[e]);
			x[t] = t > 0 && (x[e] === 1 || n) ? 1 : 0;
		}
		let D = /* @__PURE__ */ new Map(), O = /* @__PURE__ */ new Map();
		for (let t of e) o[t].length > 0 || (D.set(E(_, i[t]), 0), O.set(E(v, i[t]), 0));
		let k = (e) => {
			let t = [...e.keys()].sort((e, t) => e - t);
			for (let n = 0; n < t.length; n++) e.set(t[n], n);
			return t.length;
		};
		this.columns = k(D), this.lines = k(O);
		for (let t = e.length - 1; t >= 0; t--) {
			let n = e[t], r = o[n];
			if (r.length === 0) {
				S[n] = D.get(E(_, i[n])), C[n] = S[n], w[n] = O.get(E(v, i[n])), T[n] = w[n];
				continue;
			}
			let a = 1e400, s = -1, u = 1e400, d = -1;
			for (let e of r) a = Math.min(a, S[e]), s = Math.max(s, C[e]), (!x[e] || x[n]) && (u = Math.min(u, w[e]), c[n] && l[e] || (d = Math.max(d, T[e])));
			S[n] = a, C[n] = s, w[n] = u, T[n] = d;
		}
	}
	nameWidth(e) {
		let t = this.eng.names.labels[e], n = this.nameWidths.get(t);
		return n === void 0 && (n = Cn(t), this.nameWidths.set(t, n)), n;
	}
	gapX(e, t, n) {
		let { m: r, prm: i, names: a } = this.eng;
		if (r.isGroup[e] || r.isGroup[t]) return r.pairs[e * r.n + t] & 2 ? i.gapLinked : i.gapBox;
		if (!n) return i.gapFlowX;
		let o = a.over[e] + a.over[t] + li, s = a.labelNeed.get(e < t ? e * r.n + t : t * r.n + e) ?? 0;
		return Math.max(i.gapFlowX, o, s);
	}
	gapY(e, t, n) {
		let { eng: r } = this, { m: i, prm: a, names: o } = r;
		if (i.isGroup[t] || i.isGroup[n]) return i.pairs[t * i.n + n] & 2 ? a.gapLinked : a.gapBox;
		let s = (this.fromCells ? i.pairs[t * i.n + n] & 1 : r.layered[e] ? r.orient[e] === 1 || r.bandOf[t] !== r.bandOf[n] : i.pairs[t * i.n + n] & 1) ? a.gapFlowY : a.gapPeerY;
		return Math.max(s, o.stopsNeed.get(t < n ? t * i.n + n : n * i.n + t) ?? 0);
	}
	linesAt(e, t, { from: n, to: r, far: i }, a) {
		let o = new Float64Array(e);
		for (let s = 0;; s++) {
			let c = new Int32Array(e + 1);
			for (let e of r) c[e + 1] = c[e + 1] + 1;
			for (let t = 0; t < e; t++) c[t + 1] = c[t + 1] + c[t];
			let l = c.slice(0, e), u = new Int32Array(r.length);
			for (let e = 0; e < r.length; e++) {
				let t = r[e];
				u[l[t]] = e, l[t] = l[t] + 1;
			}
			for (let r = 1; r < e; r++) {
				let e = o[r - 1] + t;
				for (let t = c[r]; t < c[r + 1]; t++) {
					let r = u[t], a = o[n[r]] + i[r];
					a > e && (e = a);
				}
				o[r] = e;
			}
			let d = !1;
			for (let [e, t, c] of s < 16 ? a : []) for (let a = 0; a < c; a++) {
				let s = o[e + a + 1] - o[e + a], c = o[t + a + 1] - o[t + a];
				if (Math.abs(s - c) < 1e-6) continue;
				let l = s < c ? e : t;
				n.push(l + a), r.push(l + a + 1), i.push(Math.max(s, c)), d = !0;
			}
			if (!d) return o;
		}
	}
	kinHere() {
		let { on: e, c0: t, c1: n } = this;
		return this.kin.filter(([r, i]) => e[r] && e[i] && n[r] - t[r] === n[i] - t[i]);
	}
	across(e, t) {
		let { eng: n, n: r, on: i, kidsOf: a, c0: o, c1: s } = this, { m: c, names: l, prm: u } = n, { left: d, right: f } = t, p = new Float64Array(r), m = new Float64Array(r), h = new Float64Array(r), g = new Float64Array(r), _ = new Uint8Array(r);
		for (let t of e) {
			let e = t === 0 ? void 0 : n.pinsOf[t];
			if (e) for (let r of e) {
				if (!i[r]) continue;
				let e = n.pinSide[r];
				e < 2 && (_[t] = _[t] | (e === 0 ? 1 : 2));
			}
		}
		let v = /* @__PURE__ */ new Map();
		for (let e of c.rulesEdges[0]) {
			let t = c.edges[e];
			if (!i[t.u] || !i[t.v]) continue;
			let r;
			if (this.fromCells) {
				if (this.r1[t.cu] < this.r0[t.cv]) r = ti;
				else if (this.r1[t.cv] < this.r0[t.cu]) r = ni;
				else continue;
			} else if (r = n.rel(t.cu, t.cv), r !== ti && r !== ni) continue;
			let a = r === ti ? t.v : t.u, o = r === ti ? t.cv : t.cu;
			for (let e = o === a ? 0 : c.parent[a]; e > 0; e = c.parent[e]) {
				let t = l.titleEnd[e] + 10 - ai / 2;
				if (t > oi) {
					let n = v.get(e);
					n ? n.push([a, t]) : v.set(e, [[a, t]]);
				}
				if (e === o) break;
			}
		}
		let y = this.kinHere(), b = [];
		{
			let t = new Float64Array(r), n = new Float64Array(r), i = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
			for (let r = e.length - 1; r >= 0; r--) {
				let u = e[r], d = a[u];
				if (d.length === 0) c.isGroup[u] && (t[u] = Math.max(0, hn.width + 2 * oi - ai) / 2), n[u] = ai + t[u];
				else {
					i.clear(), l.clear();
					for (let e of d) if (o[e] === o[u] && (t[u] = Math.max(t[u], oi + t[e])), s[e] === s[u] && (n[u] = Math.max(n[u], n[e] + oi)), a[e].length !== 0) for (let r of [!1, !0]) {
						if (_[e] & (r ? 2 : 1)) continue;
						let a = r ? l : i, c = r ? s[e] * 65536 + n[e] : o[e] * 65536 + t[e], u = a.get(c);
						u === void 0 ? a.set(c, e) : b.push([
							u,
							e,
							r
						]);
					}
				}
			}
		}
		let x = (e) => _[e] & 1 ? -ai / 2 : p[e], S = (e, t) => t === 2 ? Math.max(ci, l.titleEnd[e] + si) : ci, C = () => {
			for (let t = e.length - 1; t > 0; t--) {
				let r = e[t], i = a[r];
				if (i.length === 0) {
					let e = c.isGroup[r] ? Math.max(l.minW[r], hn.width + 2 * oi) : ai;
					p[r] = Math.max(h[r], (e - ai) / 2), m[r] = Math.max(g[r], ai + (e - ai) / 2);
					continue;
				}
				let u = h[r], d = g[r];
				for (let e of i) {
					let t = Math.max(oi, l.over[e] + ui);
					o[e] === o[r] && (u = Math.max(u, t + p[e])), s[e] === s[r] && (d = Math.max(d, m[e] + t));
					let i = n.pinSide[e];
					i >= 2 && o[e] === o[r] && (u = Math.max(u, S(r, i) - ai / 2));
				}
				if (!(_[r] & 1)) for (let [e, t] of v.get(r) ?? []) o[e] === o[r] && (u = Math.max(u, t));
				if (p[r] = u, s[r] === o[r]) {
					let e = l.minW[r];
					_[r] & 2 ? p[r] = Math.max(u, e - ai / 2) : d = Math.max(d, e - x(r));
				}
				m[r] = d;
			}
		};
		for (let e = 0; e <= r; e++) {
			C();
			let e = !1;
			for (let [t, n] of y) hi(h, p, t, n) && (e = !0), hi(g, m, t, n) && (e = !0);
			for (let [t, n, r] of b) (r ? hi(g, m, t, n) : hi(h, p, t, n)) && (e = !0);
			if (!e) break;
		}
		let w = {
			from: [],
			to: [],
			far: []
		}, T = (e, t, n) => {
			t <= e || (w.from.push(e), w.to.push(t), w.far.push(n));
		};
		for (let t of e) {
			let e = a[t];
			if (e.length === 0) continue;
			let r = o[t];
			if (t > 0) {
				let i = x(t);
				for (let a of e) {
					let e = n.pinSide[a];
					e >= 2 && T(r, o[a], S(t, e) - ai / 2 - i);
				}
				for (let [e, n] of v.get(t) ?? []) T(r, o[e], n - i);
				let a = _[t] & 2 ? ai / 2 : m[t];
				T(r, s[t], l.minW[t] - i - a);
				for (let n of e) {
					let e = Math.max(oi, l.over[n] + ui);
					T(r, o[n], p[n] + e - i), T(s[n], s[t], m[n] + e - a);
				}
			}
			for (let t = 0; t < e.length; t++) {
				let r = e[t];
				for (let i = t + 1; i < e.length; i++) {
					let t = e[i], a = s[r] < o[t];
					if (!a && s[t] >= o[r]) continue;
					let c = a ? r : t, l = a ? t : r, u;
					if (this.fromCells) u = this.r0[r] <= this.r1[t] && this.r0[t] <= this.r1[r];
					else {
						let e = n.rel(r, t);
						u = e !== ti && e !== ni;
					}
					let d = this.gapX(r, t, u);
					T(s[c], o[l], m[c] + d + p[l]);
				}
			}
		}
		let E = [];
		for (let [e, t, n] of y) {
			let r = s[e] - o[e], i = Math.abs(o[e] - o[t]);
			(n || i === 0 || i > r) && E.push([
				o[e],
				o[t],
				r
			]);
		}
		let D = this.linesAt(this.columns, ai + u.gapFlowX, w, E);
		for (let t of e) {
			let e = D[o[t]];
			if (a[t].length === 0) {
				d[t] = e - p[t], f[t] = e + m[t];
				continue;
			}
			let n = D[s[t]];
			d[t] = _[t] & 1 ? e + ai / 2 : e - p[t], f[t] = _[t] & 2 ? n + ai / 2 : n + m[t];
		}
	}
	down(e, t) {
		let { eng: n, n: r, on: i, kidsOf: a, c0: o, c1: s, r0: c, r1: l, off: u, sooner: d, hangs: f } = this, { m: p, prm: m } = n, { left: h, right: g, top: _, bottom: v } = t, y = new Float64Array(r), b = new Float64Array(r), x = new Float64Array(r), S = new Float64Array(r), C = this.kinHere().filter(([e, t]) => !u[e] && !u[t]), w = new Float64Array(r);
		for (let t of e) {
			if (t === 0 || !p.isGroup[t]) continue;
			let e = g[t] - h[t];
			w[t] = wn(this.nameWidth(t), e, p.hasIcon[t] === 1);
		}
		let T = (e) => p.loop[e] + y[e], E = () => {
			for (let t = e.length - 1; t > 0; t--) {
				let n = e[t];
				if (u[n]) continue;
				let r = a[n];
				if (r.length === 0) {
					let e = p.isGroup[n] ? w[n] + 2 * oi + hn.height : ii;
					b[n] = Math.max(S[n], e);
					continue;
				}
				let i = oi + w[n], o = x[n], s = S[n];
				for (let e of r) u[e] || (c[e] === c[n] && (o = Math.max(o, i + T(e))), l[e] === l[n] && !(d[n] && f[e]) && (s = Math.max(s, b[e] + oi)));
				y[n] = o, b[n] = s;
			}
		}, D = (e) => l[e] - c[e];
		for (let e = 0; e <= r; e++) {
			E();
			let e = !1;
			for (let [t, n] of C) hi(x, y, t, n) && (e = !0), D(t) === D(n) && hi(S, b, t, n) && (e = !0);
			if (!e) break;
		}
		let O = {
			from: [],
			to: [],
			far: []
		}, k = (e, t, n) => {
			t <= e || (O.from.push(e), O.to.push(t), O.far.push(n));
		};
		for (let t of e) {
			let e = a[t];
			if (t > 0 && !u[t] && e.length > 0) {
				let r = !1, a = !1;
				for (let e of n.pinsOf[t] ?? []) {
					if (!i[e] || u[e]) continue;
					let o = n.pinSide[e];
					o === 2 ? r = !0 : o === 3 && !(d[t] && f[e]) && (a = !0);
				}
				let o = r ? -ri : y[t], s = a ? ri : b[t], p = oi + w[t];
				for (let r of e) u[r] || n.pinSide[r] >= 2 || (k(c[t], c[r], p + T(r) - o), d[t] && f[r] || k(l[r], l[t], b[r] + oi - s));
			}
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				if (!u[r]) for (let i = n + 1; i < e.length; i++) {
					let n = e[i];
					if (u[n] || s[r] < o[n] || s[n] < o[r]) continue;
					let a = l[r] < c[n];
					if (!a && l[n] >= c[r]) continue;
					let d = a ? r : n, f = a ? n : r;
					k(l[d], c[f], b[d] + this.gapY(t, d, f) + T(f));
				}
			}
		}
		let A = [];
		for (let [e, t, n] of C) {
			let r = c[e] <= l[t] && c[t] <= l[e];
			(n || c[e] === c[t] || !r) && A.push([
				c[e],
				c[t],
				Math.min(D(e), D(t))
			]);
		}
		let j = this.linesAt(this.lines, ii + m.gapPeerY, O, A);
		for (let t of e) {
			if (u[t]) continue;
			let e = j[c[t]];
			a[t].length === 0 ? (_[t] = e, v[t] = e + b[t]) : (_[t] = e - y[t], v[t] = j[l[t]] + b[t]);
		}
		for (let t of e) {
			let e = t === 0 || u[t] ? void 0 : n.pinsOf[t];
			if (e) for (let r of e) {
				if (!i[r] || u[r]) continue;
				let e = n.pinSide[r];
				e === 2 ? _[t] = _[r] + ri : e === 3 && !(d[t] && f[r]) && (v[t] = _[r] + ri);
			}
		}
	}
};
// src/layout/flow/order.ts
function vi(e, t, n) {
	for (let r = 1; r < t; r++) {
		let t = e[r], i = n[t], a = r - 1;
		for (; a >= 0 && n[e[a]] > i;) e[a + 1] = e[a], a--;
		e[a + 1] = t;
	}
}
function yi(e, t, n, r) {
	let i = 0;
	for (let a = 1; a < t; a++) {
		let t = e[a], o = n[t], s = a - 1;
		for (; s >= 0 && n[e[s]] > o;) if (e[s + 1] = e[s], s--, ++i > r) return e[s + 1] = t, !1;
		e[s + 1] = t;
	}
	return !0;
}
function bi(e, t, n, r) {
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
		s - t < n - s ? (bi(e, t, s, r), t = s + 1) : (bi(e, s + 1, n, r), n = s);
	}
	for (let i = t + 1; i <= n; i++) {
		let n = e[i], a = r[n], o = i - 1;
		for (; o >= t && r[e[o]] > a;) e[o + 1] = e[o], o--;
		e[o + 1] = n;
	}
}
function xi(e, t, n) {
	t <= 24 ? vi(e, t, n) : bi(e, 0, t - 1, n);
}
function Si(e, t) {
	let n = Math.max(1, Math.min(t, e.length)), r = [], i = 0;
	for (let t = 0; t < n; t++) {
		let a = Math.floor(e.length / n) + +(t < e.length % n);
		r.push(e.slice(i, i + a)), i += a;
	}
	return r;
}
function Ci(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) for (let n of e) t.push(n);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	return {
		P: t,
		M: n
	};
}
function wi(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) t.push(e);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) n.push(r);
	return {
		P: t,
		M: n
	};
}
// src/layout/flow/estimate.ts
var Ti = 50, Ei = Dr, Di = 212, Oi = Ei + 36, ki = 70, Ai = 10, ji = {
	length: .16,
	turn: .25,
	met: 2,
	crossed: .8,
	shared: .4,
	beside: .5,
	zone: .8
}, Mi = 12, Ni = 4, Pi = 4, Fi = 20, Ii = 5, Li = 3, Ri = 4, zi = [
	0,
	2,
	2,
	2,
	3
], Bi = 5, Vi = 31, Hi = 1, Ui = 2, Wi = 4, Gi = 8, Ki = 5, qi = 9, Ji = 1 << 20, Yi = 65536, Xi = class {
	m;
	passes;
	down;
	downY;
	downX;
	across;
	acrossX;
	acrossY;
	nNodes = 0;
	left;
	top;
	centerX;
	centerY;
	nodeDownLo;
	nodeDownHi;
	nodeAcrossLo;
	nodeAcrossHi;
	bandsValid = !1;
	u;
	v;
	flow;
	ax;
	ay;
	bx;
	by;
	span;
	edgeOf;
	far;
	order;
	kindAt;
	kindSize;
	laid;
	x1;
	y1;
	x2;
	y2;
	nearWay;
	nearShared;
	nearX1;
	nearY1;
	nearX2;
	nearY2;
	nearFrom;
	nearTo;
	nearPiece;
	nNear = 0;
	pass0Start;
	pass0Len;
	pass0Ways;
	pass0Used = 0;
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
	piece;
	inOrder;
	corners = /* @__PURE__ */ new Float64Array(8);
	comesIn;
	leadsOn;
	zones;
	inZone;
	zx1;
	zy1;
	zx2;
	zy2;
	zHas;
	zoned;
	reachX1;
	reachY1;
	reachX2;
	reachY2;
	reachAt;
	reachSize;
	reachZones;
	reachUsed = 0;
	line = 0;
	place;
	bits;
	endAx;
	endAy;
	endBx;
	endBy;
	borderX = 0;
	borderY = 0;
	keptBits = /* @__PURE__ */ new Int32Array();
	keptCounts = /* @__PURE__ */ new Float64Array();
	chain = /* @__PURE__ */ new Int32Array();
	nKept = 0;
	last = /* @__PURE__ */ new Map();
	entry = 0;
	boxBlame;
	boxBeside;
	wantBlame = !1;
	constructor(e, t = 2) {
		this.m = e, this.passes = t;
		let { n } = e, r = Math.max(1, e.edges.length), i = [];
		for (let t = 1; t < n; t++) e.isGroup[t] && i.push(t);
		this.zones = Int32Array.from(i);
		let a = i.length;
		this.inZone = new Uint8Array(n * a);
		for (let t = 1; t < n; t++) for (let n = t; n > 0; n = e.parent[n]) {
			let e = i.indexOf(n);
			e >= 0 && (this.inZone[t * a + e] = 1);
		}
		this.zx1 = new Float64Array(a), this.zy1 = new Float64Array(a), this.zx2 = new Float64Array(a), this.zy2 = new Float64Array(a), this.zHas = new Uint8Array(a);
		let o = (Fi + 4 * a) * r, s = () => new Float64Array(n), c = () => new Float64Array(r), l = () => new Float64Array(o);
		this.down = new Int32Array(n), this.downY = s(), this.downX = s(), this.across = new Int32Array(n), this.acrossX = s(), this.acrossY = s(), this.left = s(), this.top = s(), this.centerX = s(), this.centerY = s(), this.nodeDownLo = new Int32Array(n), this.nodeDownHi = new Int32Array(n), this.nodeAcrossLo = new Int32Array(n), this.nodeAcrossHi = new Int32Array(n), this.u = new Int32Array(r), this.v = new Int32Array(r), this.flow = new Uint8Array(r), this.ax = c(), this.ay = c(), this.bx = c(), this.by = c(), this.span = c(), this.edgeOf = new Int32Array(r), this.far = c(), this.endAx = c(), this.endAy = c(), this.endBx = c(), this.endBy = c(), this.order = new Int32Array(r), this.kindAt = new Int32Array(Ii * r), this.kindSize = new Uint8Array(Ii * r), this.laid = new Int32Array(r), this.x1 = c(), this.y1 = c(), this.x2 = c(), this.y2 = c(), this.nearWay = new Int32Array(r), this.nearShared = new Uint8Array(r), this.nearX1 = c(), this.nearY1 = c(), this.nearX2 = c(), this.nearY2 = c(), this.nearFrom = new Int32Array(r), this.nearTo = new Int32Array(r), this.nearPiece = new Float64Array(16 * r), this.pass0Start = new Int32Array(r), this.pass0Len = new Int32Array(r), this.pass0Ways = new Int32Array(Math.min(Yi, Math.max(1, Math.floor(r * (r - 1) / 2)))), this.cost = l(), this.length = l(), this.met = new Int32Array(o), this.zoned = new Int32Array(o), this.reachX1 = c(), this.reachY1 = c(), this.reachX2 = c(), this.reachY2 = c(), this.reachAt = new Int32Array(r), this.reachSize = new Int32Array(r), this.reachZones = new Int32Array(r * a), this.wx1 = l(), this.wy1 = l(), this.wx2 = l(), this.wy2 = l(), this.leaves = new Uint8Array(o), this.arrives = new Uint8Array(o), this.pieces = new Uint8Array(o), this.piece = new Float64Array(16 * o), this.inOrder = new Int32Array(o), this.comesIn = new Uint8Array(n), this.leadsOn = new Uint8Array(n), this.place = new Float64Array(Ki * n), this.bits = new Int32Array(this.place.buffer), this.boxBlame = new Float64Array(n), this.boxBeside = new Int32Array(n);
	}
	asksWithBlame(e, t) {
		this.setPlace(e), this.wantBlame = !0, this.boxBlame.fill(0), this.boxBeside.fill(0);
		let n = this.entry;
		if (this.entry = this.nKept, this.entry >= this.chain.length) {
			this.wantBlame = !1;
			let n = this.asks(e, t);
			return this.wantBlame = !0, this.count(), this.wantBlame = !1, {
				asks: n,
				blame: this.boxBlame.slice(),
				beside: this.boxBeside.slice()
			};
		}
		this.count(), this.wantBlame = !1;
		let r = this.keptCounts, i = qi * this.entry, a = t.length * r[i] / Di + t.turn * r[i + 1] + t.met * r[i + 2] + t.crossed * r[i + 3] + t.beside * r[i + 4] + t.flowTurn * r[i + 5] + t.zones * r[i + 6] + t.shared * r[i + 7] + t.against * r[i + 8] / Di;
		return this.entry = n, {
			asks: a,
			blame: this.boxBlame.slice(),
			beside: this.boxBeside.slice()
		};
	}
	asks(e, t) {
		let n = this.setPlace(e);
		this.recall(n) || (this.count(), this.keep(n));
		let r = this.keptCounts, i = qi * this.entry;
		return t.length * r[i] / Di + t.turn * r[i + 1] + t.met * r[i + 2] + t.crossed * r[i + 3] + t.beside * r[i + 4] + t.flowTurn * r[i + 5] + t.zones * r[i + 6] + t.shared * r[i + 7] + t.against * r[i + 8] / Di;
	}
	setPlace(e) {
		let { m: t, place: n, bits: r } = this;
		for (let r = 0; r < t.n; r++) {
			let i = (t.isGroup[r] ? e.groups : e.nodes)[t.ids[r]], a = Ki * r;
			i ? (n[a] = 1, n[a + 1] = i.x, n[a + 2] = i.y, n[a + 3] = i.width, n[a + 4] = i.height) : n.fill(0, a, a + Ki);
		}
		let i = 0;
		for (let e = 0; e < r.length; e++) i = Math.imul(i ^ r[e], 0x9e3779b1), i ^= i >>> 15;
		return i & 0x3fffffff;
	}
	recall(e) {
		let { bits: t } = this, n = t.length;
		for (let r = this.last.get(e) ?? -1; r >= 0; r = this.chain[r]) {
			let e = this.keptBits, i = 0, a = n * r;
			for (; i < n && e[a + i] === t[i];) i++;
			if (i === n) return this.entry = r, !0;
		}
		(this.nKept + 1) * n > Ji && (this.nKept = 0, this.last.clear());
		let r = this.nKept;
		if (r >= this.chain.length) {
			let e = Math.min(Math.max(64, 2 * this.chain.length), Math.max(1, Math.floor(Ji / n))), t = new Int32Array(e * n);
			t.set(this.keptBits), this.keptBits = t;
			let r = new Float64Array(e * qi);
			r.set(this.keptCounts), this.keptCounts = r;
			let i = new Int32Array(e);
			i.set(this.chain), this.chain = i;
		}
		return this.entry = r, !1;
	}
	keep(e) {
		let t = this.nKept++;
		this.keptBits.set(this.bits, this.bits.length * t), this.chain[t] = this.last.get(e) ?? -1, this.last.set(e, t);
	}
	count() {
		this.setNodes(), this.setZones();
		let e = this.setLines(), t = 0;
		this.pass0Used = 0, this.reachUsed = 0;
		for (let t = 0; t < this.passes; t++) for (let n = 0; n < e; n++) this.lay(n, e, t);
		let { laid: n, comesIn: r, leadsOn: i, x1: a, y1: o, x2: s, y2: c, piece: l } = this, u = 0, d = 0, f = 0, p = 0, m = 0, h = 0, g = 0;
		for (let _ = 0; _ < e; _++) {
			let v = n[_], y = this.u[_], b = this.v[_], x = this.length[v];
			t += x + 2 * Math.max(0, x - 3 * Di);
			let S = this.pieces[v] - 1;
			u += S + Math.max(0, S - 2);
			let C = this.met[v];
			d += C, this.zoned[v] < 0 && (this.zoned[v] = this.zonesOf(v, y, b));
			let w = this.zoned[v];
			if (m += w, this.wantBlame) {
				let e = .5 * C + 1 * w + .3 * Math.max(0, S - 1) + (x > 3 * Di ? .3 * (x - 3 * Di) / Di : 0);
				e > 0 && (this.boxBlame[y] = this.boxBlame[y] + e, this.boxBlame[b] = this.boxBlame[b] + e);
			}
			if (this.flow[_]) {
				i[y] = i[y] | this.leaves[v], r[b] = r[b] | this.arrives[v];
				let e = this.ax[_], t = this.ay[_];
				for (let n = 0; n < this.pieces[v]; n++) {
					let r = Pi * (Ni * v + n), i = l[r + 2], a = l[r + 3];
					if (l[r] === 1) {
						let t = e === i ? a : i;
						t < e && (g += e - t), e = t;
					} else {
						let e = t === i ? a : i;
						e < t && (g += t - e), t = e;
					}
				}
			}
			let T = this.wx1[v], E = this.wy1[v], D = this.wx2[v], O = this.wy2[v];
			for (let t = _ + 1; t < e; t++) {
				if (a[t] >= D || s[t] <= T || o[t] >= O || c[t] <= E) continue;
				let e = this.u[t], r = this.v[t], i = +(y === e || y === r) + +(b === e || b === r);
				if (i === 2) continue;
				let l = this.common(16 * v, Pi * (Ni * v + this.pieces[v]), n[t], a[t], o[t], s[t], c[t]);
				if (i === 1) {
					let t = l >> Bi;
					if (h += t, this.wantBlame && t > 0) {
						let n = .3 * t;
						this.boxBlame[y] = this.boxBlame[y] + n, this.boxBlame[b] = this.boxBlame[b] + n, this.boxBlame[e] = this.boxBlame[e] + n, this.boxBlame[r] = this.boxBlame[r] + n;
					}
					continue;
				}
				let u = l >> Bi, d = l & Vi;
				if (f += u, p += d, this.wantBlame && (u > 0 || d > 0)) {
					let t = .55 * u + .4 * d;
					this.boxBlame[y] = this.boxBlame[y] + t, this.boxBlame[b] = this.boxBlame[b] + t, this.boxBlame[e] = this.boxBlame[e] + t, this.boxBlame[r] = this.boxBlame[r] + t, d > 0 && (this.boxBeside[y] = this.boxBeside[y] + d, this.boxBeside[b] = this.boxBeside[b] + d, this.boxBeside[e] = this.boxBeside[e] + d, this.boxBeside[r] = this.boxBeside[r] + d);
				}
			}
		}
		let _ = 0;
		for (let e = 0; e < this.nNodes; e++) {
			let t = this.down[e], n = r[t], a = i[t];
			n && a && (n & a) === 0 && _++, r[t] = 0, i[t] = 0;
		}
		let v = this.keptCounts, y = qi * this.entry;
		v[y] = t, v[y + 1] = u, v[y + 2] = d, v[y + 3] = f, v[y + 4] = p, v[y + 5] = _, v[y + 6] = m, v[y + 7] = h, v[y + 8] = g;
	}
	setZones() {
		let { zones: e, place: t, zx1: n, zy1: r, zx2: i, zy2: a, zHas: o } = this;
		for (let s = 0; s < e.length; s++) {
			let c = Ki * e[s];
			o[s] = +!!t[c], n[s] = t[c + 1], r[s] = t[c + 2], i[s] = t[c + 1] + t[c + 3], a[s] = t[c + 2] + t[c + 4];
		}
	}
	reachOf(e) {
		let { zones: t, inZone: n, zx1: r, zy1: i, zx2: a, zy2: o, zHas: s, reachZones: c } = this, l = t.length, u = this.ax[e], d = this.ay[e], f = this.bx[e], p = this.by[e], m = this.u[e] * l, h = this.v[e] * l, g = Math.min(u, f) - ki, _ = Math.max(u, f) + ki, v = Math.min(d, p) - ki, y = Math.max(d, p) + ki, b = g, x = _, S = v, C = y, w = this.reachUsed, T = w;
		for (let e = 0; e < l; e++) {
			if (!s[e] || n[m + e] || n[h + e]) continue;
			c[T++] = e;
			let t = r[e], l = i[e], u = a[e], d = o[e];
			u <= g || t >= _ || d <= v || l >= y || (b = Math.min(b, t - Mi - 1), x = Math.max(x, u + Mi + 1), S = Math.min(S, l - Mi - 1), C = Math.max(C, d + Mi + 1));
		}
		let E = w;
		for (let e = w; e < T; e++) {
			let t = c[e];
			a[t] <= b || r[t] >= x || o[t] <= S || i[t] >= C || (c[E++] = t);
		}
		this.reachX1[e] = b, this.reachY1[e] = S, this.reachX2[e] = x, this.reachY2[e] = C, this.reachAt[e] = w, this.reachSize[e] = E - w, this.reachUsed = E;
	}
	zonesNear(e) {
		let { zx1: t, zy1: n, zx2: r, zy2: i, piece: a, reachZones: o } = this, s = this.reachAt[this.line], c = s + this.reachSize[this.line];
		if (s === c) return 0;
		let l = this.wx1[e], u = this.wy1[e], d = this.wx2[e], f = this.wy2[e], p = 16 * e, m = p + Pi * this.pieces[e], h = 0;
		for (let e = s; e < c; e++) {
			let s = o[e], c = t[s], g = r[s];
			if (d <= c || l >= g) continue;
			let _ = n[s], v = i[s];
			if (!(f <= _ || u >= v)) for (let e = p; e < m; e += Pi) {
				let t = a[e + 1], n = a[e + 2], r = a[e + 3];
				if (a[e] === 1 ? t > _ && t < v && r > c && n < g : t > c && t < g && r > _ && n < v) {
					h++;
					break;
				}
			}
		}
		return h;
	}
	zonesOf(e, t, n) {
		let { zones: r, inZone: i, zx1: a, zy1: o, zx2: s, zy2: c, zHas: l, piece: u } = this, d = r.length, f = Pi * (Ni * e + this.pieces[e]), p = 0;
		for (let r = 0; r < d; r++) {
			if (!l[r] || i[t * d + r] || i[n * d + r]) continue;
			let m = a[r], h = o[r], g = s[r], _ = c[r];
			if (!(this.wx2[e] <= m || this.wx1[e] >= g) && !(this.wy2[e] <= h || this.wy1[e] >= _)) for (let t = 16 * e; t < f; t += Pi) {
				let e = u[t + 1], n = u[t + 2], r = u[t + 3];
				if (u[t] === 1 ? e > h && e < _ && r > m && n < g : e > m && e < g && r > h && n < _) {
					p++;
					break;
				}
			}
		}
		return p;
	}
	setNodes() {
		let { m: e, place: t, left: n, top: r, centerX: i, centerY: a, down: o, downX: s, downY: c, across: l, acrossX: u, acrossY: d, nodeDownLo: f, nodeDownHi: p, nodeAcrossLo: m, nodeAcrossHi: h } = this, g = 0;
		for (let s = 1; s < e.n; s++) {
			let c = Ki * s;
			if (e.isGroup[s] || !t[c]) continue;
			let u = t[c + 1], d = t[c + 2], f = t[c + 3];
			n[s] = u + (f - Ei) / 2, r[s] = d, i[s] = u + f / 2, a[s] = d + Ti, o[g] = s, l[g++] = s;
		}
		xi(o, g, r), xi(l, g, n);
		for (let e = 0; e < g; e++) {
			let t = o[e], i = l[e];
			c[e] = r[t], s[e] = n[t], u[e] = n[i], d[e] = r[i];
		}
		this.nNodes = g;
		let _ = !0, v = 0, y = 0, b = -1e400;
		for (let e = 0; e < g; e++) {
			let t = o[e], n = a[t];
			if (!(n >= b)) {
				_ = !1;
				break;
			}
			if (n !== b) {
				b = n;
				let e = n - Ti - 44, t = n - Ti + 44;
				for (; v < g && c[v] <= e;) v++;
				for (; y < g && c[y] < t;) y++;
			}
			f[t] = v, p[t] = y;
		}
		if (_) {
			let e = 0, t = 0, n = -1e400;
			for (let r = 0; r < g; r++) {
				let a = l[r], o = i[a];
				if (!(o >= n)) {
					_ = !1;
					break;
				}
				if (o !== n) {
					n = o;
					let r = o - Ei / 2 - 40, i = o - Ei / 2 + 40;
					for (; e < g && u[e] <= r;) e++;
					for (; t < g && u[t] < i;) t++;
				}
				m[a] = e, h[a] = t;
			}
		}
		this.bandsValid = _;
	}
	setLines() {
		let { m: e, place: t, span: n, edgeOf: r, order: i, far: a, endAx: o, endAy: s, endBx: c, endBy: l } = this, u = 0, d = !1;
		for (let n = 0; n < e.edges.length; n++) {
			let { u: f, v: p } = e.edges[n], m = Ki * f, h = Ki * p;
			if (!t[m] || !t[h]) continue;
			let g = t[m + 1] + t[m + 3] / 2, _ = e.isGroup[f] ? t[m + 2] + t[m + 4] / 2 : t[m + 2] + Ti, v = t[h + 1] + t[h + 3] / 2, y = e.isGroup[p] ? t[h + 2] + t[h + 4] / 2 : t[h + 2] + Ti;
			e.isGroup[f] && (this.onBorder(m, v, y), g = this.borderX, _ = this.borderY), e.isGroup[p] && (this.onBorder(h, g, _), v = this.borderX, y = this.borderY);
			let b = Math.abs(g - v) + Math.abs(_ - y);
			Number.isNaN(b) && (d = !0), r[u] = n, a[u] = b, i[u] = u, o[u] = g, s[u] = _, c[u] = v, l[u] = y, u++;
		}
		if (d) {
			let e = Array.from(i.subarray(0, u)).sort((e, t) => a[e] - a[t]);
			i.set(e);
		} else vi(i, u, a);
		for (let t = 0; t < u; t++) {
			let u = i[t], { u: d, v: f, kind: p } = e.edges[r[u]];
			this.u[t] = d, this.v[t] = f, this.flow[t] = +(p === 0), this.ax[t] = o[u], this.ay[t] = s[u], this.bx[t] = c[u], this.by[t] = l[u], n[t] = a[u], this.x1[t] = 1e400;
		}
		return this.laid.fill(-1, 0, u), this.kindAt.fill(-1, 0, Ii * u), this.nWays = 0, u;
	}
	onBorder(e, t, n) {
		let { place: r } = this, i = r[e + 1], a = r[e + 2], o = i + r[e + 3], s = a + r[e + 4];
		if (t <= i || t >= o || n <= a || n >= s) {
			this.borderX = Math.min(Math.max(t, i), o), this.borderY = Math.min(Math.max(n, a), s);
			return;
		}
		let c = t - i, l = o - t, u = n - a, d = s - n, f = Math.min(c, l, u, d);
		this.borderX = f === c ? i : f === l ? o : t, this.borderY = f === u ? a : f === d ? s : n;
	}
	add(e, t, n, r, i, a = 0, o = 0, s = 0, c = 0, l = 0, u = 0) {
		let { corners: d } = this;
		d[0] = r, d[1] = i, d[2] = a, d[3] = o, d[4] = s, d[5] = c, d[6] = l, d[7] = u, this.through(e, t, n);
	}
	through(e, t, n) {
		let { piece: r, corners: i } = this, a = this.nWays++, o = e, s = t, c = 0, l = e, u = t, d = e, f = t;
		for (let e = 0; e < n; e++) {
			let t = i[2 * e], n = i[2 * e + 1], p = Pi * (Ni * a + e), m = s === n;
			r[p] = +!!m, r[p + 1] = m ? s : o, r[p + 2] = m ? Math.min(o, t) : Math.min(s, n), r[p + 3] = m ? Math.max(o, t) : Math.max(s, n), c += Math.abs(t - o) + Math.abs(n - s);
			let h = m ? o < t ? Hi : Ui : s < n ? Wi : Gi;
			e === 0 && (this.leaves[a] = h), this.arrives[a] = h, o = t, s = n, l = Math.min(l, o), u = Math.min(u, s), d = Math.max(d, o), f = Math.max(f, s);
		}
		this.pieces[a] = n, this.length[a] = c, this.cost[a] = ji.length * c / Di + ji.turn * (n - 1), this.met[a] = -1, this.zoned[a] = -1, this.wx1[a] = l, this.wy1[a] = u, this.wx2[a] = d, this.wy2[a] = f;
	}
	waysOf(e, t) {
		let n = this.ax[e], r = this.ay[e], i = this.bx[e], a = this.by[e], o = Math.abs(i - n), s = Math.abs(a - r), c = this.nWays;
		if (t === 0) s <= 4 ? this.add(n, r, 1, i, r) : o <= 4 ? this.add(n, r, 1, n, a) : (this.add(n, r, 2, i, r, i, a), this.add(n, r, 2, n, a, i, a));
		else if (t === 1 && s > 4 && o > 4) {
			if (this.overX(e, (n + i) / 2), o > Oi + 48) {
				let t = Math.sign(i - n) * ki;
				this.overX(e, n + t), this.overX(e, i - t);
			}
			if (this.overY(e, (r + a) / 2), s > 260) {
				let t = Math.sign(a - r) * ki;
				this.overY(e, r + t), this.overY(e, a - t);
			}
		} else if (t === 2) o > 4 && (this.overY(e, Math.min(r, a) - ki), this.overY(e, Math.max(r, a) + ki)), s > 4 && (this.overX(e, Math.min(n, i) - ki), this.overX(e, Math.max(n, i) + ki));
		else if (t === Li) {
			let { zones: t, inZone: c, zx1: l, zy1: u, zx2: d, zy2: f, zHas: p } = this, m = t.length, h = this.u[e], g = this.v[e], _ = Math.min(n, i) - ki, v = Math.max(n, i) + ki, y = Math.min(r, a) - ki, b = Math.max(r, a) + ki;
			for (let t = 0; t < m; t++) {
				if (!p[t] || c[h * m + t] || c[g * m + t]) continue;
				let n = l[t], r = u[t], i = d[t], a = f[t];
				i <= _ || n >= v || a <= y || r >= b || (s > 4 && (this.overX(e, n - Mi), this.overX(e, i + Mi)), o > 4 && (this.overY(e, r - Mi), this.overY(e, a + Mi)));
			}
		} else if (t === Ri) for (let e = -70; e <= ki; e += 140) for (let t = -70; t <= ki; t += 140) this.add(n, r, 4, n, r + t, i + e, r + t, i + e, a, i, a), this.add(n, r, 4, n + e, r, n + e, a + t, i, a + t, i, a);
		let { inOrder: l, cost: u } = this;
		for (let e = c; e < this.nWays; e++) {
			let t = e;
			for (; t > c && u[l[t - 1]] > u[e]; t--) l[t] = l[t - 1];
			l[t] = e;
		}
		this.kindAt[Ii * e + t] = c, this.kindSize[Ii * e + t] = this.nWays - c;
	}
	overY(e, t) {
		let n = this.ax[e], r = this.bx[e];
		this.add(n, this.ay[e], 3, n, t, r, t, r, this.by[e]);
	}
	overX(e, t) {
		let n = this.ay[e], r = this.by[e];
		this.add(this.ax[e], n, 3, t, n, t, r, this.bx[e], r);
	}
	lay(e, t, n) {
		n === 0 && this.reachOf(e), this.line = e, this.setNear(e, n === 0 ? e : t);
		let r = this.nNear;
		if (n === 0) {
			if (this.pass0Used + r <= this.pass0Ways.length) {
				let t = this.pass0Used;
				this.pass0Start[e] = t, this.pass0Len[e] = r;
				for (let e = 0; e < r; e++) this.pass0Ways[t + e] = this.nearWay[e];
				this.pass0Used = t + r;
			} else this.pass0Start[e] = -1;
			this.waysOf(e, 0), this.laid[e] = this.inOrder[this.kindAt[Ii * e]];
		} else {
			let t = this.pass0Start[e];
			if (t >= 0 && this.pass0Len[e] === r) {
				let e = !0;
				for (let n = 0; n < r; n++) if (this.pass0Ways[t + n] !== this.nearWay[n]) {
					e = !1;
					break;
				}
				if (e) return;
			}
		}
		let { cost: i, inOrder: a, kindAt: o, kindSize: s } = this, c = ji.length * this.span[e] / Di, l = this.laid[e], u = this.costOf(e, l, 1e400);
		for (let t = 0; t < Ii; t++) {
			let n = c + ji.turn * zi[t];
			if (t === Ri ? u <= n : u < n - 1e-9) break;
			let r = Ii * e + t;
			o[r] < 0 && this.waysOf(e, t);
			let d = o[r], f = d + s[r];
			for (let t = d; t < f; t++) {
				let n = a[t];
				if (i[n] >= u) break;
				if (n === l) continue;
				let r = this.costOf(e, n, u);
				r >= u || (u = r, l = n);
			}
		}
		this.laid[e] = l, this.x1[e] = this.wx1[l] - Ai, this.y1[e] = this.wy1[l] - Ai, this.x2[e] = this.wx2[l] + Ai, this.y2[e] = this.wy2[l] + Ai;
	}
	setNear(e, t) {
		let { x1: n, y1: r, x2: i, y2: a, laid: o, u: s, v: c, pieces: l, piece: u, nearWay: d, nearShared: f, nearX1: p, nearY1: m, nearX2: h, nearY2: g, nearFrom: _, nearTo: v, nearPiece: y } = this, b = s[e], x = c[e], S = this.reachX1[e], C = this.reachX2[e], w = this.reachY1[e], T = this.reachY2[e], E = 0, D = 0;
		for (let O = 0; O < t; O++) {
			if (O === e || !(n[O] < C && i[O] > S) || !(r[O] < T && a[O] > w)) continue;
			let t = o[O], k = s[O], A = c[O], j = +(b === k || b === A || x === k || x === A), M = j ? 0 : Ai, N = 16 * t, P = N + Pi * l[t], F = D, I = 1e400, L = 1e400, R = -1e400, z = -1e400;
			for (let e = N; e < P; e += Pi) {
				let t = u[e + 2], n = u[e + 3];
				if (!(n - t > 4)) continue;
				let r = u[e], i = u[e + 1], a, o, s, c;
				r === 1 ? (a = t + 2, s = n - 2, o = i - M, c = i + M) : (a = i - M, s = i + M, o = t + 2, c = n - 2), a < C && s > S && o < T && c > w && (a < I && (I = a), o < L && (L = o), s > R && (R = s), c > z && (z = c), y[D] = r, y[D + 1] = i, y[D + 2] = t, y[D + 3] = n, D += Pi);
			}
			D !== F && (d[E] = t, f[E] = j, p[E] = I, m[E] = L, h[E] = R, g[E] = z, _[E] = F, v[E] = D, E++);
		}
		this.nNear = E;
	}
	costOf(e, t, n) {
		let { nNear: r, nearShared: i, nearX1: a, nearY1: o, nearX2: s, nearY2: c, nearFrom: l, nearTo: u } = this;
		this.met[t] < 0 && (this.met[t] = this.meets(t, this.u[e], this.v[e])), this.zoned[t] < 0 && (this.zoned[t] = this.zonesNear(t));
		let d = this.cost[t] + ji.met * this.met[t] + ji.zone * this.zoned[t];
		if (d >= n || r === 0) return d;
		let f = this.wx1[t], p = this.wy1[t], m = this.wx2[t], h = this.wy2[t], g = 16 * t, _ = g + Pi * this.pieces[t];
		for (let e = 0; e < r && d < n; e++) {
			let t = a[e], n = s[e];
			if (t >= m || n <= f) continue;
			let r = o[e], v = c[e];
			if (r >= h || v <= p) continue;
			let y = i[e], b = this.commonNear(g, _, l[e], u[e], y, t, r, n, v);
			if (b === 0) continue;
			let x = b >> Bi;
			d += y ? ji.shared * x : ji.crossed * x + ji.beside * (b & Vi);
		}
		return d;
	}
	commonNear(e, t, n, r, i, a, o, s, c) {
		let { piece: l, nearPiece: u } = this, d = 0, f = 0;
		for (let p = e; p < t; p += Pi) {
			let e = l[p], t = l[p + 1], m = l[p + 2], h = l[p + 3];
			if (e === 1) {
				if (t <= o || t >= c || m >= s || h <= a) continue;
			} else if (t <= a || t >= s || m >= c || h <= o) continue;
			if (i) for (let i = n; i < r; i += Pi) {
				if (e === u[i]) continue;
				let n = u[i + 1];
				n <= m + 2 || n >= h - 2 || t > u[i + 2] + 2 && t < u[i + 3] - 2 && d++;
			}
			else for (let i = n; i < r; i += Pi) {
				let n = u[i + 1];
				if (e !== u[i]) {
					if (n <= m + 2 || n >= h - 2) continue;
					t > u[i + 2] + 2 && t < u[i + 3] - 2 && d++;
				} else if (t - n < Ai && n - t < Ai) {
					let e = u[i + 2], t = u[i + 3];
					Math.min(h, t) - Math.max(m, e) > 12 && f++;
				}
			}
		}
		return d << Bi | f;
	}
	common(e, t, n, r, i, a, o) {
		let { piece: s } = this, c = 16 * n, l = Pi * (Ni * n + this.pieces[n]), u = 0, d = 0;
		for (let n = e; n < t; n += Pi) {
			let e = s[n], t = s[n + 1], f = s[n + 2], p = s[n + 3];
			if (e === 1) {
				if (t <= i || t >= o || f >= a || p <= r) continue;
			} else if (t <= r || t >= a || f >= o || p <= i) continue;
			for (let n = c; n < l; n += Pi) {
				let r = s[n + 1];
				if (e !== s[n]) {
					if (r <= f + 2 || r >= p - 2) continue;
					t > s[n + 2] + 2 && t < s[n + 3] - 2 && u++;
				} else if (t - r < Ai && r - t < Ai) {
					let e = s[n + 2], t = s[n + 3];
					Math.min(p, t) - Math.max(f, e) > 12 && d++;
				}
			}
		}
		return u << Bi | d;
	}
	meets(e, t, n) {
		let { down: r, downX: i, downY: a, across: o, acrossX: s, acrossY: c, centerX: l, centerY: u, nodeDownLo: d, nodeDownHi: f, nodeAcrossLo: p, nodeAcrossHi: m, bandsValid: h, nNodes: g, piece: _ } = this, v = Pi * (Ni * e + this.pieces[e]), y = 0;
		for (let b = 16 * e; b < v; b += Pi) {
			let e = _[b + 1], v = _[b + 2], x = _[b + 3];
			if (_[b]) {
				let o = h ? e === u[t] ? t : e === u[n] ? n : -1 : -1;
				if (o >= 0) {
					let e = f[o];
					for (let a = d[o]; a < e; a++) {
						let e = i[a];
						e + Ei > v + 8 && e < x - 8 && r[a] !== t && r[a] !== n && y++;
					}
				} else for (let o = Zi(a, g, e - Ti - 44); o < g && !(a[o] >= e - Ti + 44); o++) {
					let e = i[o];
					e + Ei > v + 8 && e < x - 8 && r[o] !== t && r[o] !== n && y++;
				}
			} else {
				let r = h ? e === l[t] ? t : e === l[n] ? n : -1 : -1;
				if (r >= 0) {
					let e = m[r];
					for (let i = p[r]; i < e; i++) {
						let e = c[i];
						e + 100 > v + 8 && e < x - 8 && o[i] !== t && o[i] !== n && y++;
					}
				} else for (let r = Zi(s, g, e - Ei / 2 - 40); r < g && !(s[r] >= e - Ei / 2 + 40); r++) {
					let e = c[r];
					e + 100 > v + 8 && e < x - 8 && o[r] !== t && o[r] !== n && y++;
				}
			}
		}
		return y;
	}
};
function Zi(e, t, n) {
	let r = 0, i = t;
	for (; r < i;) {
		let t = r + i >> 1;
		e[t] <= n ? r = t + 1 : i = t;
	}
	return r;
}
var Qi = /* @__PURE__ */ new WeakMap(), $i = /* @__PURE__ */ new WeakMap();
function ea(e) {
	Qi.delete(e), $i.delete(e);
}
function ta(e, t, n) {
	let r = Qi.get(e);
	return r || (r = new Xi(e, 2), Qi.set(e, r)), r.asks(t, n);
}
function na(e, t, n) {
	let r = $i.get(e);
	return r || (r = new Xi(e, 1), $i.set(e, r)), r.asks(t, n);
}
function ra(e, t, n) {
	let r = $i.get(e);
	return r || (r = new Xi(e, 1), $i.set(e, r)), r.asksWithBlame(t, n);
}
// src/layout/flow/judge.ts
function ia(e, t) {
	let n = e.finish();
	return {
		layout: n,
		...Ya(e.m, n, t),
		unlike: e.unlike,
		stats: aa(e),
		eng: e,
		restore: e.keep()
	};
}
function aa(e) {
	return {
		unstacked: e.unstacked() + e.misdrawn,
		astray: e.astray
	};
}
function oa(e, t, n) {
	if (n) {
		if (t.y >= e.y + e.height) return !1;
		let n = t.x + t.width / 2 - (e.x + e.width / 2);
		return n < -44 || n <= 44 && t.y < e.y - 44;
	}
	return t.y >= e.y + e.height - 1 ? !1 : t.x + t.width <= e.x + 1 || t.y + t.height <= e.y + 1 && t.x < e.x + e.width - 1;
}
function sa(e, t) {
	return (e.unstacked ?? 0) - (t.unstacked ?? 0) || (e.astray ?? 0) - (t.astray ?? 0);
}
var ca = 12, la = 5, ua = .3, da = .25, fa = .3, pa = .5, ma = .5, ha = ({ over: e, room: t, tracks: n, turned: r, parted: i, down: a, unlike: o }) => ca * (e - 1) + la * t + ua * n + da * r + ma * i + fa * a + pa * o;
function ga(e) {
	let { crossings: t, sharedCrossings: n, zonesPassed: r, railBends: i, railWinds: a, railLen: o, railLong: s } = e.lines, { flowTurns: c = 0 } = e.lines;
	return .6 * t + r + .3 * n + .25 * (i + a + c) + .1 * o + .2 * s + .3 * ((e.lines.flowAgainst ?? 0) / 212) + ha(e);
}
var _a = (e) => ({
	misread: e.lines.misread ?? 0,
	cost: ga(e)
}), va = (e, t, n) => e.misread < t.misread || e.misread === t.misread && e.cost < t.cost - n;
function ya({ lines: e, over: t }) {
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
function ba(e, t, n = Sa(e)) {
	if (!n) return .5;
	let r = n.width / t.fitW, i = n.height / t.fitH;
	return Math.max(.5, i, r < 1 ? 1 - .5 * (1 - r) / .30000000000000004 : r);
}
function xa(e, t, n = Sa(e)) {
	return n ? n.width * n.height / (t.fitW * t.fitH) : 0;
}
function Sa(e) {
	let t = 1e400, n = 1e400, r = -1e400, i = -1e400;
	for (let a of [e.nodes, e.groups]) for (let e in a) {
		let o = a[e];
		t = Math.min(t, o.x), n = Math.min(n, o.y), r = Math.max(r, o.x + o.width), i = Math.max(i, o.y + o.height);
	}
	return r < t ? void 0 : {
		width: r - t,
		height: i - n
	};
}
var Ca = 12, wa = /* @__PURE__ */ new Float64Array(64), Ta = /* @__PURE__ */ new Float64Array(64);
function Ea(e) {
	let t = 0;
	for (let n in e.nodes) {
		let r = e.nodes[n];
		t === wa.length && (wa = Da(wa), Ta = Da(Ta)), wa[t] = r.x + r.width / 2, Ta[t] = r.y, t++;
	}
	let n = (e) => {
		e.sort();
		let t = 0;
		for (let n = 0; n < e.length; n++) (n === 0 || e[n] - e[n - 1] > Ca) && t++;
		return t;
	};
	return n(wa.subarray(0, t)) + n(Ta.subarray(0, t));
}
function Da(e) {
	let t = new Float64Array(2 * e.length);
	return t.set(e), t;
}
function Oa(e, t) {
	let { from: n, to: r, ways: i } = Aa(e), a = [], o = [], s = [], c = [], l = Array(i).fill(-1), u = Array(i).fill(0), d = Array(i).fill(0);
	for (let e = 0; e < n.length; e++) {
		let i = r[e], f = t.nodes[i] ?? t.groups[i];
		if (!f) continue;
		let p = n[e], m = f.x + f.width / 2, h = f.y + f.height / 2, g = 1;
		for (let e = l[p]; e >= 0; e = c[e]) {
			let t = h - o[e];
			(Math.abs(t) > Ca ? t > 0 : m >= a[e]) && (g = Math.max(g, s[e] + 1));
		}
		c.push(l[p]), l[p] = a.length, a.push(m), o.push(h), s.push(g), u[p] = u[p] + 1, d[p] = Math.max(d[p], g);
	}
	let f = 0;
	for (let e = 0; e < i; e++) f += u[e] - d[e];
	return f;
}
var ka = /* @__PURE__ */ new WeakMap();
function Aa(e) {
	let t = ka.get(e);
	if (t) return t;
	let n = {
		from: [],
		to: [],
		ways: 0
	}, r = /* @__PURE__ */ new Map(), i = (e, t) => {
		let i = r.get(e);
		i === void 0 && (i = r.size, r.set(e, i)), n.from.push(i), n.to.push(t);
	}, a = /* @__PURE__ */ new Set();
	for (let { v: t, kind: n, work: r } of e.edges) n === 0 && r && a.add(t);
	let o = /* @__PURE__ */ new Set();
	for (let { u: t, v: n, kind: r, work: s } of e.edges) r === 0 && s && (!a.has(t) && !o.has(t) && (o.add(t), i(-1, e.ids[t])), i(t, e.ids[n]));
	return n.ways = r.size, ka.set(e, n), n;
}
function ja(e, t) {
	let n = 0;
	for (let r of La(e).fans) n += Ma(e, t, Fa(e, t, r)) - 1;
	return n;
}
function Ma(e, t, n) {
	let r = [], i = [];
	for (let a of n) {
		let n = Na(e, t, a);
		n && (r.push(n.x + n.width / 2), i.push(n.y + n.height / 2));
	}
	return Math.max(1, Math.min(Pa(r), Pa(i)));
}
var Na = (e, t, n) => t.nodes[e.ids[n]] ?? t.groups[e.ids[n]];
function Pa(e) {
	e.sort((e, t) => e - t);
	let t = 0;
	for (let n = 0; n < e.length; n++) (n === 0 || e[n] - e[n - 1] > Ca) && t++;
	return t;
}
var Fa = (e, t, { to: n, aside: r }) => Ma(e, t, r) < Ma(e, t, n) ? r : n, Ia = /* @__PURE__ */ new WeakMap();
function La(e) {
	let t = Ia.get(e);
	if (t) return t;
	let n = Array.from({ length: e.n }, () => /* @__PURE__ */ new Set());
	for (let { u: t, v: r, kind: i, work: a } of e.edges) i === 0 && a && n[t].add(r);
	let r = {
		fans: [],
		of: new Int32Array(e.edges.length).fill(-1)
	};
	for (let [t, i] of n.entries()) {
		let a = /* @__PURE__ */ new Map();
		for (let t of i) {
			let r = !1;
			for (let e of i) e !== t && n[e].has(t) && (r = !0);
			if (r) continue;
			let o = e.parent[t], s = a.get(o);
			s ? s.push(t) : a.set(o, [t]);
		}
		for (let i of a.values()) {
			if (i.length < 3) continue;
			for (let [n, { u: a, v: o, kind: s, work: c }] of e.edges.entries()) a === t && s === 0 && c && i.includes(o) && (r.of[n] = r.fans.length);
			let a = e.edges.find((e) => e.main && e.u === t)?.v, o = a !== void 0 && n[a].size > 0;
			r.fans.push({
				from: t,
				to: i,
				aside: o ? i.filter((e) => e !== a) : i
			});
		}
	}
	return Ia.set(e, r), r;
}
function Ra(e, t) {
	let { fans: n } = La(e);
	return n.map((n) => {
		let r = Na(e, t, n.from), i = Fa(e, t, n);
		if (!r || Ma(e, t, i) > 1) return;
		let a = -1, o = 1e400;
		for (let n of i) {
			let i = Na(e, t, n);
			if (!i) continue;
			let s = Math.abs(i.x + i.width / 2 - r.x - r.width / 2) + Math.abs(i.y + i.height / 2 - r.y - r.height / 2);
			s < o && (o = s, a = n);
		}
		return [a, ...n.to.filter((e) => !i.includes(e))];
	});
}
var za = /* @__PURE__ */ new Int32Array(64), Ba = /* @__PURE__ */ new Int32Array(64), Va = /* @__PURE__ */ new Int32Array(64);
function Ha(e, t) {
	za.length < e.n && (za = new Int32Array(e.n), Ba = new Int32Array(e.n), Va = new Int32Array(e.n));
	let n = 0, r = 0, { of: i } = La(e), a = Ra(e, t);
	for (let [o, { u: s, v: c, kind: l, work: u, lca: d }] of e.edges.entries()) {
		if (l !== 0 || !u) continue;
		let f = a[i[o]];
		if (f && !f.includes(c)) continue;
		let p = t.nodes[e.ids[s]], m = t.nodes[e.ids[c]];
		if (!p || !m) continue;
		let h = Math.abs(m.x + m.width / 2 - p.x - p.width / 2);
		p.y - m.y > h ? n++ : (za[d] === 0 && Ba[d] === 0 && (Va[r++] = d), m.y - p.y > h ? za[d] = za[d] + 1 : Ba[d] = Ba[d] + 1);
	}
	for (let e = 0; e < r; e++) {
		let t = Va[e];
		n += Math.min(za[t], Ba[t] + 1), za[t] = 0, Ba[t] = 0;
	}
	return n;
}
var Ua = /* @__PURE__ */ new WeakMap();
function Wa(e) {
	let t = Ua.get(e);
	if (t) return t;
	let n = Array.from({ length: e.n }, () => []), r = new Uint8Array(e.n);
	for (let { u: t, v: i, kind: a, work: o } of e.edges) a !== 0 || !o || e.isGroup[t] || e.isGroup[i] || (n[t].push(i), r[i] = 1);
	let i = {
		starts: [],
		reach: []
	}, a = new Int32Array(e.n).fill(-1);
	for (let t = 0; t < e.n; t++) {
		if (r[t] || n[t].length === 0) continue;
		let e = [], o = [t];
		for (a[t] = t; o.length > 0;) for (let r of n[o.pop()]) a[r] !== t && (a[r] = t, e.push(r), o.push(r));
		i.starts.push(t), i.reach.push(Int32Array.from(e));
	}
	return Ua.set(e, i), i;
}
function Ga(e, t, n) {
	let { starts: r, reach: i } = Wa(e), a = Or + n.gapFlowY, o = 0;
	for (let n = 0; n < r.length; n++) {
		let s = t.nodes[e.ids[r[n]]];
		if (!s) continue;
		let c = s.y;
		for (let r of i[n]) {
			let n = t.nodes[e.ids[r]];
			n && n.y < c && (c = n.y);
		}
		s.y - c > Ca && (o += (s.y - c) / a);
	}
	return o;
}
var Ka = /* @__PURE__ */ new WeakMap();
function qa(e) {
	let t = Ka.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map();
	for (let { cu: t, cv: r, kind: i, work: a } of e.edges) i === 0 && a && (e.isGroup[t] || e.isGroup[r]) && n.set(t * e.n + r, (n.get(t * e.n + r) ?? 0) + 1);
	let r = [];
	for (let [t, i] of n) {
		let a = Math.floor(t / e.n), o = t % e.n;
		(n.get(o * e.n + a) ?? 0) < i && r.push({
			from: a,
			to: o,
			lines: i
		});
	}
	return Ka.set(e, r), r;
}
function Ja(e, t) {
	let n = 0;
	for (let { from: r, to: i, lines: a } of qa(e)) {
		let o = Na(e, t, r), s = Na(e, t, i);
		o && s && s.y + s.height <= o.y + 1 && (n += a);
	}
	return n;
}
var Ya = (e, t, n) => {
	let r = Sa(t);
	return {
		over: ba(t, n, r),
		room: xa(t, n, r),
		tracks: Ea(t),
		turned: Oa(e, t),
		parted: ja(e, t),
		down: Ha(e, t) + Ga(e, t, n) + Ja(e, t)
	};
};
function Xa(e, t, n) {
	return ta(e, t.layout, n.estimate) + ha(t);
}
// src/layout/flow/arrangement.ts
var Za = 1, Qa = 3, $a = 0, eo = 2, to = new TextDecoder("utf-16le", { ignoreBOM: !0 }), no = class {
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
	placedArrays;
	keptArrays;
	sigUnits;
	gridCells = void 0;
	cellSigUnits;
	constructor(e, t) {
		this.m = e, this.names = e, this.prm = t;
		let n = e.n;
		this.P = Array.from({ length: n }, () => []), this.M = Array.from({ length: n }, () => []), this.pp = new Int32Array(n), this.pm = new Int32Array(n), this.layered = new Uint8Array(n), this.orient = new Uint8Array(n), this.ranks = Array.from({ length: n }, () => []), this.active = new Uint8Array(n).fill(1), this.memb = new Int32Array(n), this.yDirty = new Uint8Array(n).fill(1), this.xDirty = new Uint8Array(n).fill(1), this.bandOf = new Int32Array(n), this.rowHead = new Uint8Array(n), this.rowTail = new Uint8Array(n), this.rowsOfGroups = new Uint8Array(n), this.isoOf = Array(n).fill(void 0);
		let r = Wr(e, t.likeStack > 0);
		this.leadOf = r.leadOf, this.peers = r.peers, this.copies = r.copies, this.alike = r.alike, this.piles = r.piles, this.free = r.free, this.pilePairs = r.pilePairs, this.columns = r.columns, this.columnPairs = r.columnPairs, this.columnLive = new Uint8Array(this.columns.length), this.pinSide = new Int8Array(n).fill(-1), this.placedArrays = [
			this.pp,
			this.pm,
			this.layered,
			this.orient,
			this.pinSide,
			this.bandOf,
			this.rowHead,
			this.rowTail
		], this.keptArrays = [...this.placedArrays, this.rowsOfGroups], this.sigUnits = n < 53248 ? new Uint16Array(this.placedArrays.length * n) : void 0, this.cellSigUnits = n < 53248 ? new Uint16Array(3 * n) : void 0, this.pinsOf = Array(n).fill(void 0), this.placeOnBorders(), this.rootIso = new Uint8Array(n), this.piece = new Int32Array(n).fill(-1), this.cutPieces(), this.usePiece(0);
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
		let { m: e } = this, t = xr(e.n, e.parent, e.edges, e.twinPairs), n = /* @__PURE__ */ new Map();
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
	arranges(e) {
		return this.leadOf[e] === -1;
	}
	setGridCells(e) {
		this.gridCells = e, e && this.pinSide.set(e.side);
	}
	reindex(e) {
		this.gridCells = void 0;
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
	signature() {
		let e = this.m.n;
		if (this.gridCells) {
			let { col: t, row: n, side: r } = this.gridCells, i = this.cellSigUnits;
			if (!i) return `G:${t.join()}|${n.join()}|${r.join()}`;
			let a = 0;
			for (let n = 0; n < e; n++) i[a++] = t[n] + 2;
			for (let t = 0; t < e; t++) i[a++] = n[t] + 2;
			for (let t = 0; t < e; t++) i[a++] = r[t] + 2;
			return `G${to.decode(i)}`;
		}
		let t = this.placedArrays, n = this.sigUnits;
		if (!n) return t.map((e) => e.join()).join(";");
		let r = 0;
		for (let i = 0; i < t.length; i++) {
			let a = t[i];
			for (let t = 0; t < e; t++) n[r++] = a[t] + 1;
		}
		return to.decode(n);
	}
	keep() {
		let e = this.kept();
		return () => this.take(e);
	}
	kept() {
		let { P: e, M: t, ranks: n, isoOf: r } = this, i = this.keptArrays, a = this.m.n, o = new Int32Array(i.length * a);
		for (let e = 0; e < i.length; e++) o.set(i[e], e * a);
		let s = 0;
		for (let i = 0; i < a; i++) {
			s += 4 + e[i].length + t[i].length + (r[i]?.length ?? 0);
			for (let e of n[i]) s += 1 + e.length;
		}
		let c = new Int32Array(s), l = 0, u = (e) => {
			c[l++] = e.length;
			for (let t = 0; t < e.length; t++) c[l++] = e[t];
		};
		for (let i = 0; i < a; i++) {
			u(e[i]), u(t[i]);
			let a = n[i];
			c[l++] = a.length;
			for (let e of a) u(e);
			let o = r[i];
			o ? u(o) : c[l++] = -1;
		}
		if (this.gridCells) {
			let { col: e, row: t, side: n } = this.gridCells;
			return {
				lists: c,
				arrays: o,
				cells: {
					col: e.slice(),
					row: t.slice(),
					side: n.slice()
				}
			};
		}
		return {
			lists: c,
			arrays: o
		};
	}
	take({ lists: e, arrays: t, cells: n }) {
		let r = (t, n, r) => {
			if (t.length !== r) return !1;
			for (let i = 0; i < r; i++) if (t[i] !== e[n + i]) return !1;
			return !0;
		}, i = (t, n) => Array.from(e.subarray(t, t + n)), a = 0;
		for (let t = 0; t < this.P.length; t++) {
			let n = !1, o = e[a++];
			r(this.P[t], a, o) || (this.P[t] = i(a, o), n = !0), a += o, o = e[a++], r(this.M[t], a, o) || (this.M[t] = i(a, o), n = !0), a += o;
			let s = e[a++], c = this.ranks[t], l = a, u = c.length === s;
			for (let t = 0; t < s; t++) o = e[a++], u && !r(c[t], a, o) && (u = !1), a += o;
			if (!u) {
				let r = [];
				for (let t = 0, n = l; t < s; t++) o = e[n++], r.push(i(n, o)), n += o;
				this.ranks[t] = r, n = !0;
			}
			o = e[a++];
			let d = this.isoOf[t];
			(o < 0 ? d !== void 0 : d === void 0 || !r(d, a, o)) && (this.isoOf[t] = o < 0 ? void 0 : i(a, o), n = !0), o > 0 && (a += o), n && this.dirtyYGroup(t);
		}
		let { m: o, keptArrays: s } = this, { n: c, parent: l, isGroup: u } = o, d = 0;
		for (let e = 0; e < s.length; e++) {
			let n = s[e];
			for (let e = 0; e < c; e++) {
				let r = t[d++];
				n[e] !== r && (n[e] = r, u[e] ? this.dirtyYGroup(e) : l[e] >= 0 && this.dirtyYGroup(l[e]));
			}
		}
		n ? this.setGridCells({
			col: n.col.slice(),
			row: n.row.slice(),
			side: n.side.slice()
		}) : this.gridCells = void 0;
	}
	rel(e, t) {
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? $a : Za : this.pm[t] < this.pm[e] ? eo : Qa;
	}
	unstacked() {
		if (this.alike.length === 0) return 0;
		let e = new Set(this.boxesOf(0)), t = 0;
		for (let [n, r] of this.alike) e.has(n) && e.has(r) && this.rel(n, r) !== Za && t++;
		return t + this.crossed((t) => e.has(t));
	}
	inOrder(e, t) {
		let n = -1;
		for (let r of e) if (t(r)) {
			if (n >= 0 && this.rel(n, r) !== Za) return !1;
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
					e === $a ? t = !0 : e === eo && (o = !0);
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
			if (i.every((e) => this.rel(e, t) === Za)) continue;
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
		if (n === 1) r = wi(t);
		else {
			let e = Si(t, n);
			if (e.length > 1) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let e of n) for (let n of e) this.bandOf[n] = t;
				for (let e of n[0]) this.rowHead[e] = 1;
				for (let e of n[n.length - 1]) this.rowTail[e] = 1;
			}
			r = Ci(e);
		}
		let i = this.isoOf[e];
		this.P[e] = i ? [...r.P, ...i] : r.P, this.M[e] = i ? [...i, ...r.M] : r.M, this.reindex(e);
	}
	usePiece(e) {
		this.gridCells = void 0;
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
}, ro = 1, io = 3, ao = 0, oo = Or, so = Dr, co = kr, lo = 2, uo = class extends no {
	verifyCaches;
	sweepTurnMark;
	sweepStamp = 0;
	curHasSweepTurn = !1;
	lastSolveFast = !1;
	lastCostValid = !1;
	ruleStart;
	ruleInto;
	ruleFill;
	ruleSeen;
	ruleSeenStamp = 0;
	ruleOut = /* @__PURE__ */ new Int32Array(64);
	constructor(e, t, n) {
		super(e, t), this.verifyCaches = n, this.sweepTurnMark = new Int32Array(Math.max(1, e.edges.length));
		let r = 2 * e.n;
		this.ruleStart = new Int32Array(r + 1), this.ruleInto = new Int32Array(r), this.ruleFill = new Int32Array(r), this.ruleSeen = new Int32Array(r);
	}
	endsFree(e) {
		let t = this.m;
		for (let n = e; n > 0; n = t.parent[n]) if (t.inLike[n]) {
			for (let e of this.peers.get(n) ?? []) if (e.written && this.has(e.box) && t.parent[e.box] === t.parent[n] && this.rel(n, e.box) === ro) return !1;
		}
		return !0;
	}
	columnRep() {
		if (this.columns.length === 0 || !this.liveColumns((e) => this.has(e))) return;
		let e = 2 * this.m.n, t = new Int32Array(e);
		for (let n = 0; n < e; n++) t[n] = n;
		let n = (e) => {
			let n = e;
			for (; t[n] !== n;) n = t[n];
			return n;
		};
		for (let e = 0; e < this.columns.length; e++) {
			if (!this.columnLive[e]) continue;
			let r = this.columns[e].vars;
			for (let e = 0; e < r.length; e += 2) {
				let i = r[e], a = r[e + 1];
				if (!this.has(i >> 1) || !this.has(a >> 1)) continue;
				let o = n(i), s = n(a);
				o !== s && (t[s] = o);
			}
		}
		for (let r = 0; r < e; r++) t[r] = n(r);
		return t;
	}
	gapX(e, t, n) {
		let r = this.m;
		return r.isGroup[t] || r.isGroup[n] ? r.pairs[t * r.n + n] & 2 ? this.prm.gapLinked : this.prm.gapBox : this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
	}
	gapY(e, t, n) {
		let r = this.m;
		return r.isGroup[t] || r.isGroup[n] ? r.pairs[t * r.n + n] & 2 ? this.prm.gapLinked : this.prm.gapBox : (this.layered[e] ? this.orient[e] === 1 || this.bandOf[t] !== this.bandOf[n] : r.pairs[t * r.n + n] & 1) ? this.prm.gapFlowY : this.prm.gapPeerY;
	}
	consX(e) {
		let t = this.m, n = {
			tail: [],
			head: [],
			len: []
		}, r = (e, t, r) => {
			n.tail.push(e), n.head.push(t), n.len.push(r);
		};
		for (let n of e) {
			if (!t.isGroup[n]) continue;
			let e = n === 0 ? 0 : co, i = [];
			for (let e of t.kids[n]) this.active[e] && i.push(e);
			r(2 * n, 2 * n + 1, n > 0 && i.length === 0 ? hn.width + 2 * co : 0);
			for (let a of i) r(2 * n, 2 * a, e), t.isGroup[a] ? r(2 * a + 1, 2 * n + 1, e) : r(2 * a, 2 * n + 1, so + e);
			for (let e = 0; e < i.length; e++) for (let a = e + 1; a < i.length; a++) {
				let o = i[e], s = i[a], c = this.rel(o, s);
				c === ao ? t.isGroup[o] ? r(2 * o + 1, 2 * s, this.gapX(n, o, s)) : r(2 * o, 2 * s, so + this.gapX(n, o, s)) : c === lo && (t.isGroup[s] ? r(2 * s + 1, 2 * o, this.gapX(n, o, s)) : r(2 * s, 2 * o, so + this.gapX(n, o, s)));
			}
		}
		return n;
	}
	consY(e) {
		let t = this.m, n = {
			tail: [],
			head: [],
			len: []
		}, r = (e, t, r) => {
			n.tail.push(e), n.head.push(t), n.len.push(r);
		};
		for (let n of e) {
			if (!t.isGroup[n]) continue;
			let e = n === 0 ? 0 : co, i = n === 0 ? 0 : 18, a = [];
			for (let e of t.kids[n]) this.active[e] && a.push(e);
			let o = n === 0 ? 0 : a.length === 0 ? i + 2 * co + hn.height : 0;
			r(2 * n, 2 * n + 1, o);
			for (let o of a) r(2 * n, 2 * o, e + i + t.loop[o]), t.isGroup[o] ? r(2 * o + 1, 2 * n + 1, e) : r(2 * o, 2 * n + 1, oo + e);
			for (let e = 0; e < a.length; e++) for (let i = e + 1; i < a.length; i++) {
				let o = a[e], s = a[i], c = this.rel(o, s);
				if (c === ro) {
					let e = this.gapY(n, o, s) + t.loop[s];
					t.isGroup[o] ? r(2 * o + 1, 2 * s, e) : r(2 * o, 2 * s, oo + e);
				} else if (c === io) {
					let e = this.gapY(n, o, s) + t.loop[o];
					t.isGroup[s] ? r(2 * s + 1, 2 * o, e) : r(2 * s, 2 * o, oo + e);
				}
			}
		}
		return n;
	}
	rulesX(e, t) {
		let n = this.m, r = this.consX(t), i = [], a = [], o = [], s = this.prm.ahead > 0, c = ++this.sweepStamp, l = !1;
		this.lastSolveFast = !1, this.lastCostValid = !1, this.setMembers(t);
		let u = n.rulesEdges[e];
		for (let e = 0; e < u.length; e++) {
			let t = u[e], r = n.edges[t];
			if (!this.has(r.u) || !this.has(r.v)) continue;
			let d = this.rel(r.cu, r.cv);
			if (d !== ro && d !== io) continue;
			let f = r.lca;
			this.layered[f] && this.orient[f] >= 2 && this.bandOf[r.cv] > this.bandOf[r.cu] ? this.isTurn(t) && (this.sweepTurnMark[t] = c, l = !0) : r.kind === 0 ? (s && !r.work ? a : i).push(t) : r.kind !== 1 && !this.free[t] && o.push(t);
		}
		this.curHasSweepTurn = l;
		for (let e of a) i.push(e);
		for (let e of o) i.push(e);
		let d = 2 * n.n, f = r.tail.length, p = this.ruleStart.fill(0), m = this.ruleInto.fill(0);
		for (let e = 0; e < f; e++) {
			let t = r.tail[e], n = r.head[e];
			t !== n && (p[t + 1] = p[t + 1] + 1, m[n] = m[n] + 1);
		}
		for (let e = 0; e < d; e++) p[e + 1] = p[e + 1] + p[e];
		this.ruleOut.length < p[d] && (this.ruleOut = new Int32Array(Math.max(p[d], 2 * this.ruleOut.length)));
		let h = this.ruleOut;
		{
			let e = this.ruleFill;
			for (let t = 0; t < d; t++) e[t] = p[t];
			for (let t = 0; t < f; t++) {
				let n = r.tail[t];
				n !== r.head[t] && (h[e[n]] = t, e[n] = e[n] + 1);
			}
		}
		let g = new Float64Array(d);
		{
			let e = [];
			for (let r of t) m[2 * r] === 0 && e.push(2 * r), n.isGroup[r] && m[2 * r + 1] === 0 && e.push(2 * r + 1);
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let t = p[n]; t < p[n + 1]; t++) {
					let i = h[t], a = r.head[i], o = g[n] + r.len[i];
					o > g[a] && (g[a] = o), m[a] = m[a] - 1, m[a] === 0 && e.push(a);
				}
			}
		}
		let _ = this.columns.length > 0 && this.liveColumns((e) => this.has(e));
		if (i.length > 0 || _) {
			let t = [], a = this.ruleSeen, o = 0, c = [], l = (e, n) => {
				o = ++this.ruleSeenStamp, c.length = 0, c.push(e), a[e] = o;
				let i = g[n];
				for (; c.length > 0;) {
					let e = c.pop();
					for (let t = p[e]; t < p[e + 1]; t++) {
						let e = r.head[h[t]];
						if (e === n) return !0;
						a[e] !== o && (a[e] = o, g[e] <= i && c.push(e));
					}
					let s = t[e];
					if (s) for (let e = 0; e < s.length; e += 2) {
						let t = s[e];
						if (t === n) return !0;
						a[t] !== o && (a[t] = o, g[t] <= i && c.push(t));
					}
				}
				return !1;
			}, u = (e, n = 1e400) => {
				let i = [e], a = n;
				for (; i.length > 0;) {
					if (--a < 0) return a;
					let e = i.pop(), n = g[e];
					for (let t = p[e]; t < p[e + 1]; t++) {
						let e = h[t], a = r.head[e];
						g[a] < n + r.len[e] && (g[a] = n + r.len[e], i.push(a));
					}
					let o = t[e];
					if (o) for (let e = 0; e < o.length; e += 2) {
						let t = o[e], r = n + o[e + 1];
						g[t] < r && (g[t] = r, i.push(t));
					}
				}
				return a;
			};
			if (_) {
				let r = [];
				for (let e = 0; e < this.columns.length; e++) {
					if (!this.columnLive[e]) continue;
					let n = this.columns[e].vars;
					for (let e = 0; e < n.length; e += 2) {
						let i = n[e], a = n[e + 1];
						if (this.has(i >> 1) && this.has(a >> 1)) {
							r.push(i, a);
							for (let [e, n] of [[i, a], [a, i]]) {
								let r = t[e];
								r ? r.push(n, 0) : t[e] = [n, 0];
							}
						}
					}
				}
				let i = g.slice(), a = 4 * (d + 1) * (d + r.length + 1);
				for (let e = 0; e < r.length && a >= 0; e += 2) {
					let t = r[e], n = r[e + 1];
					g[t] < g[n] ? (g[t] = g[n], a = u(t, a)) : g[n] < g[t] && (g[n] = g[t], a = u(n, a));
				}
				if (a < 0) {
					if (this.verifyCaches) throw Error(`the columns of ${n.ids[e] || "the root"} turn in a circle`);
					g.set(i), t.length = 0;
				}
			}
			for (let e of i) {
				let r = n.edges[e], i = 2 * r.u, a = 2 * r.v;
				if (i === a || g[a] <= g[i] && l(a, i)) continue;
				let o = s && r.work && this.rel(r.cu, r.cv) === io ? so + this.prm.gapFlowX : 0, c = t[i];
				c || (c = [], t[i] = c), c.push(a, o), g[a] < g[i] + o && (g[a] = g[i] + o, u(a));
			}
		}
		return g;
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
}, fo = 50, po = Or, mo = Dr, ho = 48, go = kr, _o = 16, vo = class extends uo {
	gx;
	gr;
	gy;
	gb;
	intGapY;
	fastX;
	yH;
	yRel;
	yOrdBuf;
	ordAt;
	xW;
	xRel;
	xHasIn;
	xArenaH;
	xArenaL;
	xGroupBase;
	xGroupCap;
	xArenaUsed = 0;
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
		this.fastX = n?.fastX !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowX) && Number.isInteger(t.gapPeerX) && a >= 0 && mo + a >= o, this.yH = new Float64Array(r), this.yRel = new Float64Array(r), this.yOrdBuf = new Int32Array(r), this.ordAt = new Int32Array(2 * r + 2), this.xW = new Float64Array(r), this.xRel = new Float64Array(r), this.xHasIn = new Uint8Array(r);
		let s = Math.min(65536, Math.max(64, 8 * r));
		this.xArenaH = new Int32Array(s), this.xArenaL = new Float64Array(s), this.xGroupBase = new Int32Array(r), this.xGroupCap = new Int32Array(r), this.vStart = new Int32Array(i), this.vEnd = new Int32Array(i), this.listBuf = new Int32Array(r), this.boxSt = new Int32Array(r), this.emptyBuf = new Int32Array(r);
		let c = Math.max(1, e.edges.length);
		this.flowBuf = new Int32Array(c), this.tripBuf = new Int32Array(c), this.stillBuf = new Int32Array(c), this.rxX = new Float64Array(i), this.rxMark = new Int32Array(i);
		let l = 1;
		for (; l < i + 1;) l <<= 1;
		this.rxSt = new Int32Array(l), this.rxInSt = new Int32Array(i), this.rxExtraHead = new Int32Array(i), this.rxExtraMark = new Int32Array(i);
		let u = this.columns.reduce((e, t) => e + t.vars.length, 0);
		this.rxExtraTo = new Int32Array(c + u), this.rxExtraLen = new Float64Array(c + u), this.rxExtraNext = new Int32Array(c + u), this.nodeMark = new Int32Array(r), this.nodesBuf = new Int32Array(r), this.byYId = new Int32Array(r), this.byYTop = new Float64Array(r), this.byYLeft = new Float64Array(r), this.byXId = new Int32Array(r), this.byXLeft = new Float64Array(r), this.byXTop = new Float64Array(r), this.nodeYLo = new Int32Array(r), this.nodeYHi = new Int32Array(r), this.nodeXLo = new Int32Array(r), this.nodeXHi = new Int32Array(r);
	}
	ensureXSlice(e, t) {
		let n = this.xGroupCap[e];
		if (n >= t) return this.xGroupBase[e];
		let r = this.m.kids[e].length, i = r === 0 ? 1 : Math.floor(r * (r - 1) / 2) + 2 * r, a = i <= 262144 ? Math.max(t, i) : Math.max(t, 2 * n, 16), o = this.xArenaUsed, s = o + a;
		if (s > this.xArenaH.length) {
			let e = this.xArenaH.length * 2;
			for (; e < s;) e *= 2;
			let t = new Int32Array(e);
			t.set(this.xArenaH.subarray(0, o)), this.xArenaH = t;
			let n = new Float64Array(e);
			n.set(this.xArenaL.subarray(0, o)), this.xArenaL = n;
		}
		return this.xGroupBase[e] = o, this.xGroupCap[e] = a, this.xArenaUsed = s, o;
	}
	updateX(e) {
		let t = this.m, n = t.kids[e], r = this.active, i = t.isGroup, a = this.xDirty;
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			r[t] && i[t] && a[t] && this.updateX(t);
		}
		let o = this.yOrdBuf, s = this.activeInOrder(n), c = e === 0 ? 0 : go, l = this.xW, u = this.vStart, d = this.vEnd, f = 2 * e, p = f + 1;
		if (s === 0) {
			let t = e === 0 ? 0 : hn.width + 2 * go;
			if (l[e] = t, t > 0) {
				let n = this.ensureXSlice(e, 1);
				this.xArenaH[n] = p, this.xArenaL[n] = t, u[f] = n, d[f] = n + 1;
			} else u[f] = 0, d[f] = 0;
			a[e] = 0;
			return;
		}
		let m = this.ensureXSlice(e, Math.floor(s * (s - 1) / 2) + 2 * s), h = this.xArenaH, g = this.xArenaL, _ = m, v = this.xRel, y = this.xHasIn;
		for (let e = 0; e < s; e++) v[o[e]] = c, y[e] = 0;
		let b = this.pm, x = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX, S = this.prm.gapBox, C = this.prm.gapLinked, w = t.pairs, T = t.n, E = 0;
		for (let e = 0; e < s; e++) {
			let t = o[e], n = i[t] !== 0, r = v[t] + (n ? l[t] : mo), a = r + c;
			a > E && (E = a);
			let f = n ? 2 * t + 1 : 2 * t, m = _;
			u[f] = m;
			let D = b[t], O = t * T, k = 0x7fffffff;
			for (let t = e + 1; t < s; t++) {
				let e = o[t], a = b[e];
				if (D >= a || a > k) continue;
				k = a, y[t] = 1;
				let s = n || i[e] ? w[O + e] & 2 ? C : S : x;
				h[_] = 2 * e, g[_] = n ? s : mo + s, _++;
				let c = r + s;
				c > v[e] && (v[e] = c);
			}
			_ === m && (h[_] = p, g[_] = n ? c : mo + c, _++), d[f] = _;
		}
		u[f] = _;
		for (let e = 0; e < s; e++) y[e] || (h[_] = 2 * o[e], g[_] = c, _++);
		d[f] = _, l[e] = E, a[e] = 0;
	}
	activeInOrder(e) {
		let t = this.yOrdBuf, n = this.pp, r = this.active, i = 0, a = -1, o = 0;
		if (e.length >= _o) for (let t = 0; t < e.length; t++) {
			let i = e[t];
			if (!r[i]) continue;
			let s = n[i];
			s > a && (a = s), s < o && (o = s);
		}
		if (a < 0 || o < 0 || a + 2 > this.ordAt.length) {
			for (let a = e.length - 1; a >= 0; a--) {
				let o = e[a];
				if (!r[o]) continue;
				let s = n[o], c = i - 1;
				for (; c >= 0 && n[t[c]] > s;) t[c + 1] = t[c], c--;
				t[c + 1] = o, i++;
			}
			return i;
		}
		let s = this.ordAt;
		s.fill(0, 0, a + 2);
		for (let t = 0; t < e.length; t++) {
			let i = e[t];
			if (!r[i]) continue;
			let a = n[i] + 1;
			s[a] = s[a] + 1;
		}
		for (let e = 1; e <= a + 1; e++) s[e] = s[e] + s[e - 1];
		for (let a = e.length - 1; a >= 0; a--) {
			let o = e[a];
			if (!r[o]) continue;
			let c = n[o];
			t[s[c]] = o, s[c] = s[c] + 1, i++;
		}
		return i;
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
		let d = ++this.sweepStamp, f = !1, p = this.sweepTurnMark, m = n.rulesEdges[e], h = n.eU, g = n.eV, _ = n.eCu, v = n.eCv, y = n.eLca, b = n.eKind, x = this.memb, S = this.membId, C = this.pp, w = this.pm, T = this.layered, E = this.orient, D = this.bandOf, O = this.rowTail, k = this.rowHead, A = this.free, j = this.flowBuf, M = this.tripBuf, N = this.stillBuf, P = n.eWork, F = this.prm.ahead > 0, I = mo + this.prm.gapFlowX, L = 0, R = 0, z = 0, B = !1, V = this.allListed;
		for (let e = 0; e < m.length; e++) {
			let t = m[e], n = _[t], r = v[t];
			if (C[n] < C[r] ? w[n] < w[r] : w[r] < w[n]) continue;
			let i = h[t], a = g[t];
			if (!V && (x[i] !== S || x[a] !== S)) continue;
			let s = y[t];
			if (T[s] && E[s] >= 2 && D[r] > D[n]) D[r] === D[n] + 1 && O[n] === 1 && k[r] === 1 && (p[t] = d, f = !0);
			else {
				let e = b[t];
				if (e === 0) {
					let e = o[2 * i];
					F && P[t] === 0 ? M[R++] = t : (j[L++] = t, F && C[r] < C[n] && (e += I)), o[2 * a] < e && (B = !0);
				} else if (e !== 1 && !A[t]) {
					N[z++] = t;
					let e = o[2 * i];
					F && P[t] === 1 && C[r] < C[n] && (e += I), o[2 * a] < e && (B = !0);
				}
			}
		}
		if (this.curHasSweepTurn = f, !B) return o;
		for (let e = 0; e < R; e++) j[L++] = M[e];
		for (let e = 0; e < z; e++) j[L++] = N[e];
		l === 0 && (l = ++this.rxExtraStamp);
		for (let t = 0; t < L; t++) {
			let n = j[t], r = 2 * h[n], i = 2 * g[n], a = C[v[n]] < C[_[n]], s = F && P[n] === 1 && a ? I : 0;
			o[i] <= o[r] && this.leadsTo(i, r, e, l) || (this.addRule(u++, r, i, s, l), o[i] < o[r] + s && (o[i] = o[r] + s, this.raiseInf(i, e, l)));
		}
		return o;
	}
	addRule(e, t, n, r, i) {
		this.rxExtraTo[e] = n, this.rxExtraLen[e] = r, this.rxExtraNext[e] = this.rxExtraMark[t] === i ? this.rxExtraHead[t] : -1, this.rxExtraMark[t] = i, this.rxExtraHead[t] = e;
	}
	leadsTo(e, t, n, r) {
		let { rxX: i, rxMark: a, rxSt: o, xArenaH: s, vStart: c, vEnd: l } = this, { rxExtraHead: u, rxExtraMark: d, rxExtraTo: f, rxExtraNext: p } = this, m = ++this.rxReachStamp, h = i[t], g = 2 * n + 1, _ = 0;
		for (o[_++] = e, a[e] = m; _ > 0;) {
			let e = o[--_];
			if (e !== g) {
				let n = l[e];
				for (let r = c[e]; r < n; r++) {
					let e = s[r];
					if (e === t) return !0;
					a[e] !== m && (a[e] = m, i[e] <= h && (o[_++] = e));
				}
			}
			if (d[e] === r) for (let n = u[e]; n !== -1; n = p[n]) {
				let e = f[n];
				if (e === t) return !0;
				a[e] !== m && (a[e] = m, i[e] <= h && (o[_++] = e));
			}
		}
		return !1;
	}
	raiseInf(e, t, n) {
		let { rxX: r, rxSt: i, rxInSt: a, xArenaH: o, xArenaL: s, vStart: c, vEnd: l } = this, { rxExtraHead: u, rxExtraMark: d, rxExtraTo: f, rxExtraLen: p, rxExtraNext: m } = this, h = i.length - 1, g = 2 * t + 1, _ = ++this.rxRaiseStamp, v = 0, y = 1;
		for (i[0] = e, a[e] = _; v !== y;) {
			let e = i[v];
			v = v + 1 & h, a[e] = 0;
			let t = r[e];
			if (e !== g) {
				let n = l[e];
				for (let l = c[e]; l < n; l++) {
					let e = o[l], n = t + s[l];
					r[e] >= n || (r[e] = n, a[e] !== _ && (a[e] = _, i[y] = e, y = y + 1 & h));
				}
			}
			if (d[e] === n) for (let n = u[e]; n !== -1; n = m[n]) {
				let e = f[n], o = t + p[n];
				r[e] >= o || (r[e] = o, a[e] !== _ && (a[e] = _, i[y] = e, y = y + 1 & h));
			}
		}
	}
	raise(e, t, n, r = 1e400) {
		let { rxX: i, rxSt: a, rxInSt: o, xArenaH: s, xArenaL: c, vStart: l, vEnd: u } = this, { rxExtraHead: d, rxExtraMark: f, rxExtraTo: p, rxExtraLen: m, rxExtraNext: h } = this, g = a.length - 1, _ = 2 * t + 1, v = ++this.rxRaiseStamp, y = r, b = 0, x = 1;
		for (a[0] = e, o[e] = v; b !== x;) {
			if (--y < 0) return y;
			let e = a[b];
			b = b + 1 & g, o[e] = 0;
			let t = i[e];
			if (e !== _) {
				let n = u[e];
				for (let r = l[e]; r < n; r++) {
					let e = s[r], n = t + c[r];
					i[e] >= n || (i[e] = n, o[e] !== v && (o[e] = v, a[x] = e, x = x + 1 & g));
				}
			}
			if (f[e] === n) for (let n = d[e]; n !== -1; n = h[n]) {
				let e = p[n], r = t + m[n];
				i[e] >= r || (i[e] = r, o[e] !== v && (o[e] = v, a[x] = e, x = x + 1 & g));
			}
		}
		return y;
	}
	updateY(e) {
		let t = this.m, n = t.kids[e], r = this.active, i = t.isGroup, a = this.yDirty;
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			r[t] && i[t] && a[t] && this.updateY(t);
		}
		let o = this.yOrdBuf, s = this.activeInOrder(n), c = e === 0 ? 0 : go, l = e === 0 ? 0 : 18, u = this.yH;
		if (s === 0) {
			u[e] = e === 0 ? 0 : l + 2 * go + hn.height, a[e] = 0;
			return;
		}
		let d = this.yRel, f = t.loop, p = c + l;
		for (let e = 0; e < s; e++) {
			let t = o[e];
			d[t] = p + f[t];
		}
		let m = this.layered[e] !== 0, h = this.orient[e], g = this.prm.gapFlowY, _ = this.prm.gapPeerY, v = this.prm.gapBox, y = this.prm.gapLinked, b = this.bandOf, x = this.pm, S = t.pairs, C = t.n, w = 0;
		for (let e = 0; e < s; e++) {
			let t = o[e], n = i[t] !== 0, r = d[t] + (n ? u[t] : po), a = r + c;
			a > w && (w = a);
			let l = x[t], p = t * C;
			for (let a = e + 1; a < s; a++) {
				let e = o[a];
				if (l < x[e]) continue;
				let s;
				s = n || i[e] ? S[p + e] & 2 ? y : v : m ? h === 1 || b[t] !== b[e] ? g : _ : S[p + e] & 1 ? g : _;
				let c = r + s + f[e];
				c > d[e] && (d[e] = c);
			}
		}
		u[e] = w, a[e] = 0;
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
		if (this.fastX && this.intGapY) {
			let c = this.fillBoxes(e), l = this.listLen, u = this.listBuf, d = this.rulesXFast(e, l), f = !c;
			for (let e = 0; e < l; e++) {
				let t = u[e], r = d[2 * t];
				n[t] ? (i[t] = r, a[t] = d[2 * t + 1]) : (!f && i[t] !== r && (f = !0), i[t] = r, a[t] = r + mo);
			}
			let p = !c;
			if (c) {
				this.yDirty[e] && this.updateY(e);
				let r = this.yH, i = this.yRel, a = t.parent;
				o[e] = 0, s[e] = r[e];
				for (let e = 1; e < l; e++) {
					let t = u[e], c = o[a[t]] + i[t];
					n[t] ? (o[t] = c, s[t] = c + r[t]) : (!p && o[t] !== c && (p = !0), o[t] = c, s[t] = c + po);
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
				o[t] = i, n[t] ? s[t] = i + v[t] : (s[t] = i + po, r[t] || (m[h++] = t, _[t] = g));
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
		let p = this.rulesX(e, f), m = p[2 * e];
		for (let e of f) i[e] = p[2 * e] - m, a[e] = n[e] ? p[2 * e + 1] - m : p[2 * e] - m + mo;
		if (this.intGapY) {
			this.yDirty[e] && this.updateY(e);
			let i = this.yH, a = this.yRel, p = t.parent;
			o[e] = 0, s[e] = i[e];
			for (let e = 1; e < f.length; e++) {
				let t = f[e], m = o[p[t]] + a[t];
				o[t] = m, n[t] ? s[t] = m + i[t] : (s[t] = m + po, r[t] || (c[l++] = t, d[t] = u));
			}
		} else {
			let t = this.longest(this.consY(f)), i = t[2 * e];
			for (let e of f) o[e] = t[2 * e] - i, s[e] = n[e] ? t[2 * e + 1] - i : t[2 * e] - i + po, !n[e] && !r[e] && (c[l++] = e, d[e] = u);
		}
		this.rebuildNodeIndex(l, u), this.nodeIndexDirty = !1, this.pendingRebuild = !1, this.pendingSortY = !1, this.pendingSortX = !1, this.evals++;
	}
	ensureNodeIndex() {
		if (this.nodeIndexDirty) {
			if (this.pendingRebuild) this.rebuildNodeIndex(this.pendingNN, this.pendingStamp);
			else {
				let e = this.nNodes, t = this.gx, n = this.gy;
				if (this.pendingSortY) vi(this.byYId, e, n), this.indexByY(e);
				else if (this.pendingSortX) {
					let n = this.byYId, r = this.byYLeft;
					for (let i = 0; i < e; i++) r[i] = t[n[i]];
				}
				if (this.pendingSortX) vi(this.byXId, e, t), this.indexByX(e);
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
		if (c) vi(o, e, r), vi(s, e, n);
		else {
			for (let t = 0; t < e; t++) {
				let e = i[t];
				o[t] = e, s[t] = e;
			}
			this.nNodes = e, xi(o, e, r), xi(s, e, n);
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
				let t = a + fo, n = t - po + 8, r = t - 8;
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
				let t = a + mo / 2, n = t - mo / 2 - ho, r = t - mo / 2 + ho;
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
}, yo = 1, bo = 3, xo = 50, So = 0, Co = Or, wo = Dr, To = 48, Eo = wo / 2 - To, Do = 2, Oo = 19, ko = class extends vo {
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
		if (!i && r !== bo) return 0;
		let { m: a, prm: o } = this, s = wo + o.gapFlowX, c = Co + o.gapFlowY, l = a.eKind[e];
		if (o.ahead > 0 && l !== 3) {
			if (a.eWork[e] === 0) return 0;
			if (r !== yo && (i || t < s / 2)) return this.astrayCost(l, i ? -t / s : Math.abs(n) / c);
		}
		let u = 0;
		return i && (u += o.leftFix + o.leftPer * -t / s), r === bo && (u += o.upFix + o.upPer * Math.abs(n) / c), l === 0 ? u : o.staticDir * u;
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
			r.back = o.back > 0 ? this.roundabout(o.back, o.across, n.cross > 0 && o.across >= 2) : 0;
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
		let { prm: t, gx: n, gr: r, gy: i, gb: a } = this, o = wo + t.gapFlowX, s = Co + t.gapFlowY, c = r[e] - n[e], l = a[e] - i[e], u = t.dead * this.unusedRoom(e) / (o * s) + t.area * (c / o + t.mu * l / s);
		if (e === 0 && (l > 0 && c > t.fitW && c / l > t.wide && (u += t.strip * (c / l - t.wide)), c > 0 && l > 1.2 * t.fitH && l / c > t.tall && (u += t.strip * 3 * (l / c - t.tall))), t.likeStack > 0) {
			for (let [e, r] of this.alike) this.has(e) && this.has(r) && (this.rel(e, r) === yo ? u += Math.abs(n[e] - n[r]) / o : u += t.likeStack);
			this.pilePairs.length > 0 && (u += t.likeStack * this.crossed((e) => this.has(e)));
		}
		return u;
	}
	unusedRoom(e) {
		if (!this.lastSolveFast) return this.deadRoom(e);
		if (this.listLen <= 1) return 0;
		let { gx: t, gr: n, gy: r, gb: i } = this, a = (e) => (n[e] - t[e]) * (i[e] - r[e]), o = a(e) - this.listNodes * (wo * Co);
		for (let e = 0; e < this.nEmpty; e++) o -= a(this.emptyBuf[e]);
		if (this.verifyCaches && o !== this.deadRoom(e)) throw Error(`the unused room of ${this.m.ids[e]} is ${o}, box by box ${this.deadRoom(e)}`);
		return o;
	}
	lengthCost(e, t, n) {
		let r = t, i = this.m, a = this.prm, o = wo + a.gapFlowX, s = Co + a.gapFlowY, { eU: c, eV: l, eCu: u, eCv: d, eKind: f, eWork: p, eW: m } = i, { gx: h, gr: g, gy: _, gb: v, memb: y, pp: b, pm: x, lower: S, sweepTurnMark: C } = this, w = this.wayBuf, T = this.wayNodes, E = 0, D = i.subtreeEdges[e], O = i.subtreeEdgeMask[e], k = this.allListed, A = this.membId, j = this.sweepStamp, M = this.curHasSweepTurn, N = a.ahead > 0, P = a.mu;
		for (let e = 0; e < D.length && r <= n; e++) {
			let t = D[e], n = O[e], i = c[t], a = l[t], F = M && C[t] === j;
			if (n === Oo) {
				if (!k && (y[i] !== A || y[a] !== A)) continue;
				let e = f[t], n = u[t], c = d[t], l = b[n] < b[c] ? x[n] < x[c] ? So : yo : x[c] < x[n] ? Do : bo;
				if (e === 0) {
					let e = l === yo || l === bo ? 2 : 1;
					w[i] === 0 && (T[E++] = i), w[i] = w[i] | e << 2, w[a] === 0 && (T[E++] = a), w[a] = w[a] | e;
				}
				let p = h[a] - h[i], g = _[a] - _[i];
				r += m[t] * ((F ? 0 : Math.abs(p)) / o + (Math.abs(g) <= S[t] ? 0 : P * Math.abs(g) / s)), e !== 1 && !F && (r += this.directionCost(t, p, g, l));
				continue;
			}
			if ((n & 3) != 3 || !k && (y[i] !== A || y[a] !== A)) continue;
			let I = !!(n & 4), L = !!(n & 8), R = I ? (h[i] + g[i]) / 2 : h[i] + wo / 2, z = I ? (_[i] + v[i]) / 2 : _[i] + xo, B = L ? (h[a] + g[a]) / 2 : h[a] + wo / 2, V = L ? (_[a] + v[a]) / 2 : _[a] + xo, H = B - R, U = V - z, W = f[t];
			if (N && W === 0 && p[t] === 1 && n & 16 && !this.isTurn(t)) {
				let e = g[a] <= h[i] + 1 && _[a] < v[i] - 1, t = v[a] <= _[i] + 1;
				e ? r += this.astrayCost(W, -H / o) : t && h[a] < g[i] - 1 && (r += this.astrayCost(W, -U / s));
			}
			r += m[t] * ((F ? 0 : Math.abs(H)) / o + P * Math.abs(U) / s);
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
			if (v[e] !== Oo) continue;
			let t = _[e], n = f[t], x = p[t];
			if (!this.allListed && (o[n] !== this.membId || o[x] !== this.membId) || this.curHasSweepTurn && d[t] === this.sweepStamp) continue;
			if (h && m[t] === 1) {
				this.backBuf[b++] = t;
				continue;
			}
			let S = i[n] + wo / 2, C = a[n] + xo, w = i[x] + wo / 2, T = a[x] + xo, E = g ? this.blockedFast(n, x, S, C, w, T) : this.blocked(n, x, S, C, w, T);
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
		if (t === this.lastSegN && e === this.lastSegS) yi(r, t, i, 4 * t) || bi(r, 0, t - 1, i);
		else {
			for (let e = 0; e < t; e++) r[e] = e;
			xi(r, t, i), this.lastSegS = e, this.lastSegN = t;
		}
		let { pMinX: c, pMaxX: l, pMinY: u, pMaxY: d, pAy: f, pBy: p, pDx: m, pDy: h, pC: g } = this;
		for (let e = 0; e < t; e++) {
			let t = r[e], n = i[t], _ = o[t], v = a[t], y = s[t], b = _ - n, x = y - v;
			c[e] = n, l[e] = _, u[e] = Math.min(v, y), d[e] = Math.max(v, y), f[e] = v, p[e] = y, m[e] = b, h[e] = x, g[e] = x * n - b * v;
		}
		let _ = 0;
		for (let e = 0; e < t - 1 && _ <= n; e++) {
			let r = l[e];
			if (c[e + 1] >= r) continue;
			let i = u[e], a = d[e], o = c[e], s = f[e], v = p[e], y = m[e], b = h[e];
			if (b === 0) {
				for (let l = e + 1; l < t && !(c[l] >= r); l++) {
					if (d[l] <= i || u[l] >= a) continue;
					let e = h[l], t = m[l] * s - e * o + g[l];
					if (t * (t - e * y) < 0 && ++_ > n) return _;
				}
				continue;
			}
			let x = g[e], S = this.lastSolveFast, C = e + 1;
			if (S) for (; C < t && c[C] === o; C++) {
				if (l[C] === r) {
					if ((s - f[C]) * (v - p[C]) < 0 && ++_ > n) return _;
					continue;
				}
				if (d[C] <= i || u[C] >= a || y * (f[C] - s) * (y * p[C] - b * l[C] + x) >= 0) continue;
				let e = m[C], t = h[C], c = g[C];
				if ((e * s - t * o + c) * (e * v - t * r + c) < 0 && ++_ > n) return _;
			}
			for (; C < t; C++) {
				let e = c[C];
				if (e >= r) break;
				if (d[C] <= i || u[C] >= a || (y * f[C] - b * e + x) * (y * p[C] - b * l[C] + x) >= 0) continue;
				let t = m[C], S = h[C], w = g[C];
				if ((t * s - S * o + w) * (t * v - S * r + w) < 0 && ++_ > n) return _;
			}
		}
		return _;
	}
	roundabout(e, t, n) {
		let { m: r, prm: i, gx: a, gy: o, segMinX: s, segAy: c, segBy: l, segMaxX: u, pMinX: d, pMaxX: f, pMinY: p, pMaxY: m, pAy: h, pBy: g } = this, _ = Co + i.gapFlowY, v = (e, r, i, a) => {
			if (a <= 0) return 0;
			let o = 0;
			if (n) {
				for (let n = 0; n < t; n++) {
					let t = d[n];
					if (t >= i) break;
					let s = f[n];
					if (s <= r) continue;
					let c = h[n], l = g[n];
					if (c <= e && l <= e || c >= e && l >= e) continue;
					let u = t + (e - c) / (l - c) * (s - t);
					if (u > r && u < i && ++o >= a) return o;
				}
				return o;
			}
			for (let n = 0; n < t; n++) {
				let t = c[n], d = l[n];
				if (t <= e && d <= e || t >= e && d >= e) continue;
				let f = s[n], p = f + (e - t) / (d - t) * (u[n] - f);
				if (p > r && p < i && ++o >= a) return o;
			}
			return o;
		}, y = (e, r, i, a) => {
			if (r === i || a <= 0) return 0;
			let o = Math.min(r, i), _ = Math.max(r, i), v = 0;
			if (n) {
				for (let n = 0; n < t; n++) {
					let t = d[n];
					if (t >= e) break;
					let r = f[n];
					if (r <= e || m[n] <= o || p[n] >= _) continue;
					let i = h[n], s = i + (e - t) / (r - t) * (g[n] - i);
					if (s > o && s < _ && ++v >= a) return v;
				}
				return v;
			}
			for (let n = 0; n < t; n++) {
				let t = s[n], r = u[n];
				if (t >= e || r <= e) continue;
				let i = c[n], d = i + (e - t) / (r - t) * (l[n] - i);
				if (d > o && d < _ && ++v >= a) return v;
			}
			return v;
		}, b = i.cross, x = i.block, S = 0;
		for (let t = 0; t < e; t++) {
			let e = this.backBuf[t], n = r.eU[e], s = r.eV[e], c = a[n] + wo / 2, l = o[n] + xo, u = a[s] + wo / 2, d = o[s] + xo, f = Math.min(c, u), p = Math.max(c, u), m = (e, t, r) => {
				if (t >= r) return r;
				let i = this.hitV(n, s, c, l, e) + this.hitH(n, s, e, f, p) + this.hitV(n, s, u, e, d), a = t + (i > 0 ? x * (1 + .25 * (i - 1)) : 0);
				if (a >= r) return r;
				if (b <= 0) return a;
				let o = Math.ceil((r - a) / b - 1e-12), m = y(c, l, e, o);
				return m >= o || (m += v(e, f, p, o - m), m >= o) ? r : (m += y(u, e, d, o - m), a + b * m);
			}, h = m(l, 0, 1e400);
			if (h > 0 && l !== d && (h = Math.min(h, m(d, 0, h))), h > 0 && f !== p) {
				let e = Math.min(l, d) - xo - 8, t = Math.max(l, d) - xo + Co + 8;
				h = Math.min(h, m(e, 2 * i.mu * (xo + 8) / _, h)), h = Math.min(h, m(t, 2 * i.mu * (Co - xo + 8) / _, h));
			}
			S += h;
		}
		return S;
	}
	blockedFast(e, t, n, r, i, a) {
		let o = a - r;
		if (Math.abs(o) <= 8) {
			let t = this.nodeYLo[e], r = this.nodeYHi[e];
			if (r - t <= 2) return 0;
			let a = Math.min(n, i) - (wo - Eo), o = Math.max(n, i) - Eo, s = this.byYLeft, c = -2;
			for (let e = t; e < r; e++) {
				let t = s[e];
				t > a && t < o && c++;
			}
			return c;
		}
		let s = Math.abs(n - i);
		if (s <= 8) {
			let t = this.nodeXLo[e], n = this.nodeXHi[e];
			if (n - t <= 2) return 0;
			let i = Math.min(r, a) - (Co - 8), o = Math.max(r, a) - 8, s = this.byXTop, c = -2;
			for (let e = t; e < n; e++) {
				let t = s[e];
				t > i && t < o && c++;
			}
			return c;
		}
		let c = xo - Co + 8, l = xo - 8, u = o > c && o < l ? 2 : 1, d = -o > c && -o < l ? 2 : 1, f = s < To ? 2 : 1, p = Math.min(n, i) - (wo - Eo), m = Math.max(n, i) - Eo, h = Math.min(r, a) - (Co - 8), g = Math.max(r, a) - 8, _ = this.byYLeft, v = this.byXTop, y = this.nodeYLo, b = this.nodeYHi, x = this.nodeXLo, S = this.nodeXHi, C = 0, w = y[e], T = b[e];
		if (T - w > u) {
			C = -u;
			for (let e = w; e < T; e++) {
				let t = _[e];
				t > p && t < m && C++;
			}
		}
		let E = x[t], D = S[t];
		if (D - E > f) {
			C -= f;
			for (let e = E; e < D; e++) {
				let t = v[e];
				t > h && t < g && C++;
			}
		}
		if (C === 0) return 0;
		let O = 0, k = x[e], A = S[e];
		if (A - k > f) {
			O = -f;
			for (let e = k; e < A; e++) {
				let t = v[e];
				if (t > h && t < g && ++O >= C) return C;
			}
		}
		let j = y[t], M = b[t];
		if (M - j > d) {
			O -= d;
			for (let e = j; e < M; e++) {
				let t = _[e];
				if (t > p && t < m && ++O >= C) return C;
			}
		}
		return O;
	}
	hitH(e, t, n, r, i) {
		this.ensureNodeIndex();
		let a = this.byYTop, o = this.byYLeft, s = this.byYId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Co + 8, f = n - 8, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + Eo || l >= r + (wo - Eo)) continue;
			let i = s[n];
			i !== e && i !== t && h++;
		}
		return h;
	}
	hitV(e, t, n, r, i) {
		this.ensureNodeIndex();
		let a = this.byXLeft, o = this.byXTop, s = this.byXId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - wo + Eo, f = n - Eo, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 8 || l >= r + (Co - 8)) continue;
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
}, Ao = class {
	last = /* @__PURE__ */ new Map();
	prior = /* @__PURE__ */ new Int32Array(256);
	costs = /* @__PURE__ */ new Float64Array(256);
	exact = /* @__PURE__ */ new Uint8Array(256);
	starts = /* @__PURE__ */ new Int32Array(257);
	keys = /* @__PURE__ */ new Uint16Array(16384);
	count = 0;
	find(e, t, n) {
		let { prior: r, starts: i, keys: a } = this;
		for (let o = this.last.get(n) ?? -1; o >= 0; o = r[o]) {
			let n = i[o];
			if (i[o + 1] - n !== t) continue;
			let r = 0;
			for (; r < t && a[n + r] === e[r];) r++;
			if (r === t) return o;
		}
		return -1;
	}
	get used() {
		return this.starts[this.count];
	}
	add(e, t, n, r, i) {
		let a = this.count;
		if (a + 1 >= this.costs.length) {
			let e = 2 * this.costs.length;
			this.prior = jo(this.prior, new Int32Array(e)), this.costs = jo(this.costs, new Float64Array(e)), this.exact = jo(this.exact, new Uint8Array(e)), this.starts = jo(this.starts, new Int32Array(e + 1));
		}
		let o = this.starts[a];
		if (o + t > this.keys.length) {
			let e = 2 * this.keys.length;
			for (; o + t > e;) e *= 2;
			this.keys = jo(this.keys, new Uint16Array(e));
		}
		let s = this.keys;
		for (let n = 0; n < t; n++) s[o + n] = e[n];
		return this.starts[a + 1] = o + t, this.prior[a] = this.last.get(n) ?? -1, this.last.set(n, a), this.costs[a] = r, this.exact[a] = +!!i, this.count = a + 1, a;
	}
};
function jo(e, t) {
	return t.set(e), t;
}
var Mo = class {
	most;
	units;
	now = new Ao();
	old;
	constructor(e, t) {
		this.most = e, this.units = t;
	}
	find(e, t, n) {
		let r = this.now.find(e, t, n);
		if (r >= 0 || !this.old) return r;
		let i = this.old.find(e, t, n);
		return i < 0 ? -1 : this.add(e, t, n, this.old.costs[i], this.old.exact[i] === 1);
	}
	add(e, t, n, r, i) {
		return (this.now.count >= this.most || this.now.used + t > this.units) && (this.old = this.now, this.now = new Ao()), this.now.add(e, t, n, r, i);
	}
	cost(e) {
		return this.now.costs[e];
	}
	exact(e) {
		return this.now.exact[e] === 1;
	}
	set(e, t, n) {
		this.now.costs[e] = t, this.now.exact[e] = +!!n;
	}
	clear() {
		this.now = new Ao(), this.old = void 0;
	}
}, No = (e) => Math.round(e * 1e6), Po = class {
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
}, Fo = 12, Io = 1 << 19, Lo = class extends ko {
	lines = 0;
	works;
	known;
	knownPrm;
	keyBuf;
	keyHash = 0;
	stageOf;
	inStage;
	stageStamp = 0;
	constructor(e, t, n) {
		super(e, t, n);
		let r = e.ids.map(() => []);
		for (let { lca: t, kind: n, work: i, cu: a, cv: o } of e.edges) n === 0 && i && a !== o && r[t]?.push([a, o]);
		this.works = r, this.keyBuf = new Uint16Array(6 * e.n + 1), this.stageOf = new Int32Array(e.n), this.inStage = new Int32Array(e.n), this.known = new Mo(Math.max(256, Math.floor(Io / (e.n + 1))), Io);
	}
	evaluateKnown(e, t) {
		if (!this.fastX || !this.intGapY) return this.evaluate(e, t);
		let n = this.knownKey(e);
		if (n < 0) return this.evaluate(e, t);
		let { known: r, keyBuf: i, keyHash: a } = this, o = r.find(i, n, a);
		if (o >= 0 && (r.exact(o) || t <= r.cost(o))) {
			let n = r.cost(o), i = r.exact(o) && n <= t ? n : 1e400;
			return this.verifyCaches && this.verifyKnown(e, t, n, r.exact(o)), this.evals++, i;
		}
		let s = this.evaluate(e, t), c = Number.isFinite(s);
		return o >= 0 ? r.set(o, c ? s : t, c) : r.add(i, n, a, c ? s : t, c), s;
	}
	knownKey(e) {
		let { pp: t, pm: n, active: r, layered: i, orient: a, bandOf: o, rowHead: s, rowTail: c } = this, l = this.m.n;
		if (l > 65536) return -1;
		let u = this.keyBuf, d = 0, f = 0;
		if (u[d++] = e, l <= 256) for (let e = 0; e < l; e++) {
			let r = t[e], i = n[e];
			f |= (r | i) << 8, u[d++] = r | i << 8;
		}
		else for (let e = 0; e < l; e++) {
			let r = t[e], i = n[e];
			f |= r | i, u[d++] = r, u[d++] = i;
		}
		for (let e = 0; e < l; e++) {
			let t = r[e] ^ 1 | i[e] << 1 | s[e] << 2 | c[e] << 3;
			(t !== 0 || a[e] !== 0 || o[e] !== 0) && (u[d++] = e, u[d++] = t, u[d++] = a[e], f |= o[e], u[d++] = o[e]);
		}
		if (f >>> 16) return -1;
		let p = -0x7ee3623b;
		for (let e = 0; e < d; e++) p = Math.imul(p ^ u[e], 16777619);
		return this.keyHash = p & 0x3fffffff, d;
	}
	forget() {
		this.known.clear(), ea(this.m);
	}
	knownFor() {
		let e = this.prm, t = this.knownPrm;
		(t === void 0 || e.ahead !== t.ahead || e.aheadFix !== t.aheadFix || e.upFix !== t.upFix || e.upPer !== t.upPer || e.mu !== t.mu || e.block !== t.block || e.cross !== t.cross || e.flowTurn !== t.flowTurn || e.gapFlowX !== t.gapFlowX || e.gapPeerY !== t.gapPeerY || e.gapFlowY !== t.gapFlowY || e.gapPeerX !== t.gapPeerX || e.gapBox !== t.gapBox || e.gapLinked !== t.gapLinked || e.mainAlign !== t.mainAlign || e.staticDir !== t.staticDir || e.leftFix !== t.leftFix || e.leftPer !== t.leftPer || e.aheadPer !== t.aheadPer || e.aheadStatic !== t.aheadStatic || e.area !== t.area || e.dead !== t.dead || e.strip !== t.strip || e.wide !== t.wide || e.tall !== t.tall || e.fitW !== t.fitW || e.fitH !== t.fitH || e.fold !== t.fold || e.fit !== t.fit || e.likeStack !== t.likeStack || e.round !== t.round || e.wFlow !== t.wFlow || e.wBack !== t.wBack || e.wStatic !== t.wStatic || e.rounds !== t.rounds || e.fullSearchKids !== t.fullSearchKids || e.settle !== t.settle || e.settleTries !== t.settleTries || e.settlePlaces !== t.settlePlaces || e.settleGain !== t.settleGain || e.shake !== t.shake || e.starts !== t.starts || e.strict !== t.strict || e.estimate !== t.estimate) && (this.known.clear(), this.knownPrm = { ...e });
	}
	verifyKnown(e, t, n, r) {
		let i = this.evals, a = this.evaluate(e, t);
		if (this.evals = i, !(r ? a === n || a === 1e400 && n > t : a > t)) throw Error(`a cost known as ${n} (exact: ${r}) was worked out as ${a}`);
	}
	leadBack(e, t) {
		if (this.prm.ahead <= 0) return 0;
		let n = 0;
		for (let [r, i] of this.works[e]) t(i, r) && n++;
		return n;
	}
	foldToFit(e, t, n, r) {
		let i = this.orient[e], a = this.ranks[e].length, o = this.followersOutside(e, t), s = -1, c = r + this.apartInFollowers(o) + this.prm.fit * n;
		for (let r = 1; r <= Math.min(a, Fo); r++) {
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
		this.setActive(t, 1), this.knownFor();
		for (let c of this.variants(t)) {
			this.setVariant(t, c);
			let d = a !== void 0 && (c < 0 || c === a.v);
			for (let f of l) {
				o.splice(f, 0, t);
				for (let o of u) {
					if (d && f === a.i && o === a.j || p(f, o) > m) continue;
					s.splice(o, 0, t), this.reindex(e);
					let l = this.evaluateKnown(n, r.limit);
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
			let n = new Po(1);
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
			if (t.length >= 2 && t.length < r.length && (n(Ci([t])), n(wi(t))), t.length >= 2 && t.length === r.length) {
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
		if (c.every((e) => e.length === 1) && c.length * (Dr + this.prm.gapFlowX) + 2 * kr > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && c.every((e) => e.length === 1)) {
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
					let n = new Po(1, t - 1e-6);
					r(n);
					let [i] = n.kept;
					i && (i.what.apply(), t = i.cost, e = !0);
				}
				this.foldIfTooLarge(n) && (e = !0);
			}
			if (!e) break;
		}
	}
	moves(e = /* @__PURE__ */ new Set(), t, n = 1e400, r = 1e400) {
		let i = this.evaluate(0), a = /* @__PURE__ */ new Set([...e, No(0)]), o = new Po(n);
		for (let e of this.arranged()) for (let n of this.partsIn(e, t)) {
			let e = new Po(r, o.limit, (e) => a.has(No(e - i)));
			n(e);
			for (let { cost: t, what: n } of e.kept) a.has(No(t - i)) || (a.add(No(t - i)), o.offer(t, n));
		}
		return o.kept.map(({ cost: e, what: t }) => ({
			...t,
			more: No(e - i)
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
	make(e) {
		"turn" in e ? (this.orient[e.turn] = e.to, this.setLayered(e.turn)) : "pin" in e ? (this.pinSide[e.pin] = e.side, this.reindex(e.of)) : "child" in e ? (this.takeOut(e.of, e.child), this.putAt(e.of, e.child, e.place)) : (this.ranks[e.of] = e.stages, this.setLayered(e.of));
	}
	moveOf(e, t, n) {
		let r = {
			part: e,
			how: t,
			apply: () => this.make(t)
		};
		return n !== void 0 && (r.stages = n), r;
	}
	tryEach(e, t) {
		this.knownFor();
		for (let n of e) n.apply(), t.offer(this.evaluateKnown(0, t.limit), n);
	}
	turn(e, t) {
		let n = this.orient[e], r = (t) => {
			this.orient[e] = t, this.setLayered(e);
		}, [i] = this.variants(e).filter((e) => e >= 0 && e !== n);
		i !== void 0 && (this.tryEach([this.moveOf(e, {
			turn: e,
			to: i
		})], t), r(n));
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
		this.tryEach(a.map((n) => this.moveOf(t, {
			pin: t,
			of: e,
			side: n
		})), n), i(r);
	}
	placesFree(e, t, n) {
		let r = this.takeOut(e, t);
		this.tryPlaces(e, t, 0, n, (n) => this.moveOf(t, {
			child: t,
			of: e,
			place: n
		}), r), this.putAt(e, t, r);
	}
	placesInStages(e, t, n) {
		let r = this.ranks[e], i = (t) => {
			this.ranks[e] = t, this.setLayered(e);
		}, a = (t) => {
			if (this.orient[e] !== 0 || this.prm.ahead <= 0) return 0;
			let { stageOf: n, inStage: r } = this, i = ++this.stageStamp;
			for (let e = 0; e < t.length; e++) for (let a of t[e]) n[a] = e, r[a] = i;
			return this.leadBack(e, (e, t) => r[e] === i && r[t] === i && n[e] < n[t]);
		}, o = a(r), s = [...this.otherStages(e, t), ...this.chainsMoved(e, t)].filter((e) => a(e) <= o);
		this.tryEach(s.map((n) => this.moveOf(t, {
			stages: n,
			of: e
		}, e)), n), i(r);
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
}, Ro = class extends Lo {
	misdrawn = 0;
	unlike = 0;
	astray = 0;
	grid;
	endsFree(e) {
		return this.gridCells && this.grid ? this.grid.endsFreeCells(e) : super.endsFree(e);
	}
	isLockedGroup(e) {
		return this.isRow(e) || this.orient[e] >= 2 || this.rowsOfGroups[e] === 1;
	}
	unstacked() {
		if (this.gridCells && this.grid) {
			if (this.alike.length === 0) return 0;
			let { c0: e, c1: t, r0: n, r1: r, on: i } = this.grid.spans(), a = 0;
			for (let [o, s] of this.alike) i[o] && i[s] && (r[o] >= n[s] || e[o] !== e[s] || t[o] !== t[s]) && a++;
			return a;
		}
		return super.unstacked();
	}
	extractCells() {
		let e = this.boxesOf(0);
		return this.grid || this.finish(), this.grid.extractCells(e);
	}
	misdrawnAlike(e) {
		let { m: t } = this, n = (e, t) => Math.abs(e - t) < .5, r = (e) => e.width >= .5 && e.height >= .5, i = 0;
		this.unlike = 0;
		for (let a of t.twinPairs) {
			if (!this.has(a.a) || !this.has(a.b)) continue;
			let o = zo(e, a.a), s = zo(e, a.b), c = r(o) && r(s);
			for (let [r, i] of Ur(t, a.a, a.b)) {
				if (!this.has(r) || !this.has(i) || t.phantom[r] || t.phantom[i]) continue;
				let a = zo(e, r), l = zo(e, i), u = a.height < l.height ? r : i;
				c &&= n(a.x - o.x, l.x - s.x) && n(a.y - o.y, l.y - s.y) && n(a.width, l.width) && (n(a.height, l.height) || this.holdsEmptyPlace(u) && this.endsFree(u));
			}
			c || (a.written ? i++ : this.unlike++);
		}
		for (let [t, a] of this.alike) {
			if (!this.has(t) || !this.has(a)) continue;
			if (this.gridCells && this.grid) {
				let { r0: e, r1: n } = this.grid.spans();
				if (n[t] >= e[a]) continue;
			} else if (this.rel(t, a) !== 1) continue;
			let o = zo(e, t), s = zo(e, a);
			(!(r(o) && r(s) && n(o.x, s.x) && n(o.width, s.width)) || o.y + o.height > s.y + .5) && i++;
		}
		return i;
	}
	holdsEmptyPlace(e) {
		let { m: t } = this;
		return t.isGroup[e] ? t.kids[e].some((e) => this.active[e] && (t.phantom[e] === 1 || this.holdsEmptyPlace(e))) : !1;
	}
	linesAstray(e) {
		let { m: t } = this;
		if (this.prm.ahead <= 0) return 0;
		let n = 0;
		for (let [r, { u: i, v: a, work: o, kind: s }] of t.edges.entries()) {
			if (!o || s !== 0 || !this.has(i) || !this.has(a) || (!this.gridCells || this.isLockedGroup(t.eLca[r])) && this.isTurn(r) || this.inside(i, a) || this.inside(a, i)) continue;
			let c = !t.isGroup[i] && !t.isGroup[a];
			oa(zo(e, i), zo(e, a), c) && n++;
		}
		return n;
	}
	finish() {
		let { m: e } = this, t = this.boxesOf(0);
		this.setMembers(t), this.lastSolveFast = !1, this.lastCostValid = !1, this.grid ??= new _i(this);
		let n = this.gridCells ? this.grid.placesFromCells(t, this.gridCells) : this.grid.places(t);
		this.misdrawn = this.misdrawnAlike(n), this.astray = this.linesAstray(n);
		let r = 1e400, i = 1e400;
		for (let a of t) {
			if (a === 0 || e.phantom[a]) continue;
			let t = e.isGroup[a] ? 0 : this.names.over[a];
			r = Math.min(r, n.left[a] - t), i = Math.min(i, n.top[a] - e.loop[a]);
		}
		let a = En(), o = En();
		for (let s of t) {
			if (s === 0 || e.phantom[s]) continue;
			let { x: t, y: c, width: l, height: u } = zo(n, s), d = {
				x: mn.x + t - r,
				y: mn.y + c - i,
				width: l,
				height: u
			}, f = this.names.ids[s];
			if (e.isGroup[s]) o[f] = d;
			else {
				let e = this.names.over[s];
				a[f] = {
					...d,
					x: d.x - e,
					width: Dr + 2 * e,
					height: Or
				};
			}
		}
		return {
			nodes: a,
			groups: o
		};
	}
};
function zo({ left: e, right: t, top: n, bottom: r }, i) {
	return {
		x: e[i],
		y: n[i],
		width: t[i] - e[i],
		height: r[i] - n[i]
	};
}
// src/layout/flow/gz.ts
var Bo = {
	saBase: 75e3,
	sa: 400,
	chainShakes: 0,
	chain: 4,
	margin: 2,
	saAll: 1,
	saCarry: 12,
	wave1: 8,
	wave2: 0,
	evals: .12,
	taps: 0,
	apart: 1,
	phases: 3,
	keep: 4,
	drRounds: -1,
	drDraws: 8,
	work: [120, 2.2],
	shares: [
		.44,
		.27,
		.29
	],
	cjMode: "sym",
	symCorner: 1,
	h4d: 1,
	mw7: 1
}, $ = (() => {
	let e = Bo;
	try {
		let t = globalThis.process?.env?.GZ;
		return t ? {
			...e,
			...JSON.parse(t)
		} : { ...e };
	} catch {
		return { ...e };
	}
})();
// src/layout/flow/gridState.ts
function Vo(e, t, n) {
	return e.tin[n] <= e.tin[t] && e.tout[t] <= e.tout[n];
}
function Ho(e, t, n) {
	for (let r = n; t[r] >= 0; r = t[r]) {
		let n = t[r];
		if (!(e.followers.get(n) ?? []).find((e) => e.target === r)?.written) return !1;
	}
	return !0;
}
function Uo(e, t = !1) {
	let { m: n, prm: r, leadOf: i } = e, a = n.n, o = e.boxesOf(0), s = new Uint8Array(a);
	for (let e of o) s[e] = 1;
	let c = new Int32Array(a), l = [0];
	for (let e = 0; e < l.length; e++) {
		let t = l[e];
		for (let e of n.kids[t]) c[e] = c[t] + 1, l.push(e);
	}
	let u = Array.from({ length: a }, () => []), d = Array.from({ length: a }, () => []), f = Array.from({ length: a }, () => []), p = new Uint8Array(a), m = new Uint8Array(a), h = [], g = [], _ = !1, v = 0;
	for (let e of o) if (n.isGroup[e]) {
		let t = n.kids[e].filter((e) => s[e] === 1);
		u[e] = t, t.length === 0 && e > 0 ? (m[e] = 1, h.push(e)) : g.push(e);
	} else m[e] = 1, h.push(e), n.phantom[e] || v++, n.mounted[e] && (p[e] = 1, _ = !0);
	for (let t of g) {
		let n = u[t];
		for (let e of n) p[e] ? f[t].push(e) : d[t].push(e);
		let r = t > 0 ? e.pinsOf[t] : void 0;
		if (r && f[t].length > 1) {
			let e = new Map(r.map((e, t) => [e, t]));
			f[t].sort((t, n) => (e.get(t) ?? 0) - (e.get(n) ?? 0));
		}
	}
	let y = Int32Array.from([...g].sort((e, t) => c[e] - c[t] || e - t)), b = Int32Array.from([...g].sort((e, t) => c[t] - c[e] || e - t)), x = Int32Array.from(h), S = Array.from({ length: a }, () => []);
	for (let e of h) S[e] = [e];
	for (let e of b) {
		let t = [];
		for (let n of u[e]) for (let e of S[n]) t.push(e);
		S[e] = t;
	}
	let C = S.map((e) => Int32Array.from(e)), w = [], T = new Uint8Array(a), E = new Uint8Array(a), D = [];
	for (let e of o) e > 0 && i[e] >= 0 && D.push(e);
	D.sort((e, t) => c[t] - c[e] || e - t);
	for (let e of D) {
		let { root: t, parts: r } = Hr(n, i, e);
		if (!s[t]) continue;
		let a = Ho(n, i, e), o = [], l = [];
		for (let [e, t] of r) s[e] && s[t] && (o.push([e, t]), m[e] && m[t] && l.push([e, t]), T[t] = 1, E[e] = 1);
		E[t] = 1, w.push({
			follower: e,
			root: t,
			depth: c[e],
			written: a,
			leafPairs: l,
			allPairs: o
		});
	}
	let O = /* @__PURE__ */ new Map();
	for (let e of w) {
		let t = O.get(e.root);
		t ? t.push(e) : O.set(e.root, [e]);
	}
	let k = new Uint8Array(a);
	for (let t of g) e.isLockedGroup(t) && (k[t] = 1);
	let A = new Uint8Array(a);
	for (let e of o) n.connected[e] && (A[e] = 1);
	for (let e of w) for (let [t, n] of e.allPairs) A[n] && (A[t] = 1);
	let j = [], M = [], N = /* @__PURE__ */ new Set();
	for (let e of n.twinPairs) if (s[e.a] && s[e.b]) {
		if (e.written) for (let [t, r] of Ur(n, e.a, e.b)) {
			if (!s[t] || !s[r] || !n.isGroup[t] || !n.isGroup[r]) continue;
			let e = Math.min(t, r) * a + Math.max(t, r);
			N.has(e) || (N.add(e), j.push([t, r]));
		}
		else {
			let t = [];
			for (let [r, i] of Ur(n, e.a, e.b)) s[r] && s[i] && !n.phantom[r] && !n.phantom[i] && t.push([r, i]);
			M.push({
				a: e.a,
				b: e.b,
				parts: t
			});
		}
	}
	let P = [];
	for (let [t, n] of e.alike) s[t] && s[n] && P.push([t, n]);
	let F = [];
	for (let t of e.piles) {
		let e = t.filter((e) => s[e] === 1);
		e.length >= 2 && F.push(e);
	}
	let I = /* @__PURE__ */ new Map();
	for (let e of F) for (let t of e) I.set(t, e);
	let L = (e) => {
		let t = [...e];
		for (let e = 0; e < t.length; e++) t.push(...u[t[e]]);
		return Int32Array.from(t);
	}, R = Array.from({ length: a }, () => []), z = new Int32Array(a).fill(-1);
	for (let e of y) {
		let r = /* @__PURE__ */ new Set(), i = [];
		for (let a of d[e]) {
			let o = t ? void 0 : I.get(a);
			if (o) {
				if (r.has(o)) continue;
				r.add(o);
				let t = o.filter((t) => n.parent[t] === e && !p[t]), a = [];
				for (let e of t) for (let t of C[e]) a.push(t);
				let s = i.length;
				for (let e of t) z[e] = s;
				i.push({
					id: s,
					parent: e,
					members: t,
					leaves: Int32Array.from(a),
					boxes: L(t),
					isGroupUnit: !0
				});
			} else {
				let t = i.length;
				z[a] = t, i.push({
					id: t,
					parent: e,
					members: [a],
					leaves: C[a],
					boxes: L([a]),
					isGroupUnit: !m[a]
				});
			}
		}
		R[e] = i;
	}
	let B = new Uint8Array(a);
	for (let e of F) for (let t of e) B[t] = 1;
	let V = /* @__PURE__ */ new Map();
	if (t) for (let e of F) {
		let t = n.parent[e[0]], r = e.map((e) => z[e]).filter((e) => e >= 0);
		if (r.length < 2) continue;
		let i = V.get(t) ?? [];
		i.push(r), V.set(t, i);
	}
	let H = [], U = Array.from({ length: a }, () => []), W = new Uint8Array(n.edges.length);
	for (let e = 0; e < n.edges.length; e++) {
		let t = n.edges[e];
		s[t.u] && s[t.v] && t.u !== t.v && (H.push(e), U[t.u].push(e), U[t.v].push(e), t.kind === 0 && t.work && !Vo(n, t.u, t.v) && !Vo(n, t.v, t.u) && (W[e] = 1));
	}
	let G = Int32Array.from(H), K = U.map((e) => Int32Array.from(e)), q = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map(), ee = Array(a), te = Array(a);
	for (let e of y) {
		let t = R[e].length;
		if (t < 2) continue;
		let r = new Int32Array(t * t), i = new Int32Array(t * t);
		for (let a of H) {
			let o = n.edges[a];
			if (o.lca !== e) continue;
			let s = z[o.cu], c = z[o.cv];
			if (s < 0 || c < 0 || s === c) continue;
			let l = o.kind === 0 ? 3 : 1;
			i[s * t + c] = i[s * t + c] + l, i[c * t + s] = i[c * t + s] + l, o.kind === 0 && o.work && (r[s * t + c] = r[s * t + c] + 1);
		}
		let a = Array.from({ length: t }, () => []);
		for (let e = 0; e < t; e++) {
			for (let n = 0; n < t; n++) {
				if (e === n) continue;
				let o = i[e * t + n];
				if (o <= 0) continue;
				let s = r[e * t + n] - r[n * t + e];
				a[e].push({
					to: n,
					weight: o,
					flowDir: s
				});
			}
			a[e].sort((e, t) => t.weight - e.weight || e.to - t.to);
		}
		q.set(e, r), J.set(e, a), te[e] = r;
		let o = new Int32Array(t + 1), s = [];
		for (let e = 0; e < t; e++) {
			for (let t of a[e]) s.push(t.to, t.weight);
			o[e + 1] = s.length;
		}
		ee[e] = {
			at: o,
			to: Int32Array.from(s)
		};
	}
	let Y = new Int32Array(b.length + 1), ne = [];
	for (let e = 0; e < b.length; e++) ne.push(...u[b[e]]), Y[e + 1] = ne.length;
	let X = [], Z = [], re = [], ie = [];
	for (let e of y) {
		if (e > 0 && T[e] || k[e]) continue;
		let t = d[e], n = t.some((e) => A[e] === 1);
		e > 0 && t.length >= 2 && t.every((e) => m[e] === 1) && n && X.push(e), R[e].length >= 2 && Z.push(e);
	}
	for (let e of h) T[e] || (p[e] ? ie.push(e) : !n.phantom[e] && A[e] && !k[n.parent[e]] && re.push(e));
	let ae = /* @__PURE__ */ new Set();
	for (let e of w) ae.add(n.parent[e.follower]);
	let oe = Int32Array.from([...ae].sort((e, t) => c[t] - c[e] || e - t)), se = Array.from({ length: a }, () => /* @__PURE__ */ new Int32Array()), ce = Array.from({ length: a }, () => /* @__PURE__ */ new Int32Array());
	for (let e of g) {
		let t = d[e], r = [], i = [];
		for (let e = 0; e < t.length; e++) {
			let a = t[e];
			m[a] === 1 && !n.phantom[a] && (i.push(a), T[a] || r.push(a));
		}
		se[e] = Int32Array.from(r), ce[e] = Int32Array.from(i);
	}
	let le = new Uint8Array(a);
	for (let e of X) le[e] = 1;
	let ue = new Int32Array(Z.length), de = 0;
	for (let e = 0; e < Z.length; e++) {
		let t = Z[e], n = R[t].length, r = t === 0 ? 4 : c[t] === 1 ? 2 : 1, i = C[t].length, a = ($.mw7 ?? 1) !== 0 && t > 0 && i > 4 ? Math.min(2.5, Math.sqrt(i / 4)) : 1;
		de += Math.max(1, Math.round(n * r * a)), ue[e] = de;
	}
	let fe = Array(a);
	for (let e of g) {
		if (k[e]) continue;
		let t = d[e], r = t.length;
		if (r < 2) continue;
		let i = /* @__PURE__ */ new Map();
		for (let e = 0; e < r; e++) i.set(t[e], e);
		let a = Array.from({ length: r }, () => []), o = Array.from({ length: r }, () => []), s = new Int32Array(r), c = Array.from({ length: r }, () => []), l = /* @__PURE__ */ new Set(), u = (e, t, n) => {
			if (e === t || (c[e].push(t), c[t].push(e), !n)) return;
			let i = e * r + t;
			l.has(i) || (l.add(i), a[e].push(t), o[t].push(e), s[t] = s[t] + 1);
		};
		for (let e = 0; e < r; e++) {
			let r = t[e], a = K[r];
			for (let t = 0; t < a.length; t++) {
				let o = n.edges[a[t]];
				if (o.u !== r) continue;
				let s = i.get(o.v);
				s !== void 0 && u(e, s, o.kind === 0 && o.work);
			}
		}
		let f = O.get(e);
		if (f) for (let e of f) {
			let t = /* @__PURE__ */ new Map();
			for (let [n, r] of e.allPairs) {
				let e = i.get(n);
				e !== void 0 && t.set(r, e);
			}
			for (let [e, r] of t) {
				let i = K[e];
				for (let a = 0; a < i.length; a++) {
					let o = n.edges[i[a]];
					if (o.u !== e) continue;
					let s = t.get(o.v);
					s !== void 0 && u(r, s, o.kind === 0 && o.work);
				}
			}
		}
		let p = new Int32Array(r), m = [], h = s.slice();
		for (let e = 0; e < r; e++) h[e] === 0 && m.push(e);
		let g = [];
		for (let e = 0; e < m.length; e++) {
			let t = m[e];
			g.push(t);
			let n = p[t];
			for (let e of a[t]) n + 1 > p[e] && (p[e] = n + 1), h[e] = h[e] - 1, h[e] === 0 && m.push(e);
		}
		if (g.length < r) for (let e = 0; e < r; e++) h[e] > 0 && g.push(e);
		let _ = 0;
		for (let e = 0; e < r; e++) p[e] > _ && (_ = p[e]);
		if (_ > 0) for (let e = g.length - 1; e >= 0; e--) {
			let t = g[e];
			if (o[t].length > 0 || a[t].length === 0) continue;
			let n = _;
			for (let e of a[t]) p[e] - 1 < n && (n = p[e] - 1);
			n > p[t] && (p[t] = n);
		}
		let v = new Int32Array(r + 1), y = 0;
		for (let e = 0; e < r; e++) v[e] = y, y += c[e].length;
		v[r] = y;
		let b = new Int32Array(y);
		for (let e = 0; e < r; e++) {
			let t = c[e], n = v[e];
			for (let e = 0; e < t.length; e++) b[n + e] = t[e];
		}
		let x = _ + 1, S = new Int32Array(x);
		for (let e = 0; e < r; e++) S[p[e]] = S[p[e]] + 1;
		let C = new Int32Array(x + 1);
		for (let e = 0; e < x; e++) C[e + 1] = C[e] + S[e];
		let w = C.slice(0, x), T = new Int32Array(r);
		for (let e = 0; e < r; e++) {
			let t = p[e], n = w[t];
			T[n] = e, w[t] = n + 1;
		}
		fe[e] = {
			rank: p,
			maxRank: _,
			adjAt: v,
			adjList: b,
			stageAt: C,
			stageNodes: T
		};
	}
	let pe = [], me = [], he = /* @__PURE__ */ new Map(), ge = (e, t) => {
		let n = he.get(e);
		n === void 0 && (n = he.size, he.set(e, n)), pe.push(n), me.push(t);
	}, _e = new Uint8Array(a);
	for (let e of H) {
		let t = n.edges[e];
		t.kind === 0 && t.work && (_e[t.v] = 1);
	}
	let ve = new Uint8Array(a);
	for (let e of H) {
		let t = n.edges[e];
		t.kind === 0 && t.work && (!_e[t.u] && !ve[t.u] && (ve[t.u] = 1, ge(-1, t.u)), ge(t.u, t.v));
	}
	let ye = Array.from({ length: a }, () => /* @__PURE__ */ new Set());
	for (let e of H) {
		let t = n.edges[e];
		t.kind === 0 && t.work && ye[t.u].add(t.v);
	}
	let be = [], xe = new Int32Array(n.edges.length).fill(-1);
	for (let e = 0; e < a; e++) {
		let t = ye[e];
		if (t.size < 3) continue;
		let r = /* @__PURE__ */ new Map();
		for (let e of t) {
			let i = !1;
			for (let n of t) n !== e && ye[n].has(e) && (i = !0);
			if (i) continue;
			let a = n.parent[e], o = r.get(a);
			o ? o.push(e) : r.set(a, [e]);
		}
		for (let t of r.values()) {
			if (t.length < 3) continue;
			let r = be.length;
			for (let i of H) {
				let a = n.edges[i];
				a.u === e && a.kind === 0 && a.work && t.includes(a.v) && (xe[i] = r);
			}
			let i = n.edges.find((t) => t.main && t.u === e && s[t.v])?.v, a = i !== void 0 && ye[i].size > 0 ? t.filter((e) => e !== i) : t;
			be.push({
				from: e,
				to: Int32Array.from(t),
				aside: Int32Array.from(a)
			});
		}
	}
	let Se = Array.from({ length: a }, () => []), Ce = new Uint8Array(a);
	for (let e of H) {
		let t = n.edges[e];
		t.kind !== 0 || !t.work || n.isGroup[t.u] || n.isGroup[t.v] || (Se[t.u].push(t.v), Ce[t.v] = 1);
	}
	let we = [], Te = [], Ee = new Int32Array(a).fill(-1);
	for (let e = 0; e < a; e++) {
		if (!s[e] || Ce[e] || Se[e].length === 0) continue;
		let t = [], n = [e];
		for (Ee[e] = e; n.length > 0;) {
			let r = n.pop();
			for (let i of Se[r]) Ee[i] !== e && (Ee[i] = e, t.push(i), n.push(i));
		}
		we.push(e), Te.push(Int32Array.from(t));
	}
	let De = /* @__PURE__ */ new Map();
	for (let e of H) {
		let t = n.edges[e];
		if (t.kind === 0 && t.work && (n.isGroup[t.cu] || n.isGroup[t.cv])) {
			let e = t.cu * a + t.cv;
			De.set(e, (De.get(e) ?? 0) + 1);
		}
	}
	let Oe = [];
	for (let [e, t] of De) {
		let n = Math.floor(e / a), r = e % a;
		(De.get(r * a + n) ?? 0) < t && Oe.push({
			from: n,
			to: r,
			lines: t
		});
	}
	let ke = new Int32Array(n.edges.length), Ae = new Int32Array(n.edges.length);
	for (let e = 0; e < n.edges.length; e++) {
		let t = n.edges[e], r = t.kind === 0 ? 0 : t.kind === 2 ? 1 : 2;
		ke[e] = t.u * 4 + r, Ae[e] = t.v * 4 + r;
	}
	return {
		m: n,
		n: a,
		list: o,
		active: s,
		depth: c,
		isLeaf: m,
		leaves: x,
		groupsDeep: b,
		groupsShallow: y,
		kids: u,
		coreKids: d,
		pinsOf: f,
		isPin: p,
		subLeaves: C,
		writtenLikes: w,
		writtenByRoot: O,
		inWrittenFollower: T,
		inWrittenLeader: E,
		writtenTwinSpans: j,
		softTwinPairs: M,
		alikePairs: P,
		piles: F,
		unitsOf: R,
		apart: t,
		piled: B,
		pileUnits: V,
		unitIdxOf: z,
		activeEdges: G,
		edgesOfBox: K,
		leafGroups: X,
		macroGroups: Z,
		movableNodes: re,
		movablePins: ie,
		writtenFollowerParents: oe,
		coreLeafSibs: se,
		coreLeafKids: ce,
		isLeafGroup: le,
		macroGroupCumW: ue,
		macroGroupTotalW: de,
		leafDag: fe,
		lockedGroups: k,
		connected: A,
		unitFlow: q,
		unitAdj: J,
		unitNear: ee,
		unitFlowOf: te,
		kidAt: Y,
		kidList: Int32Array.from(ne),
		branchFrom: Int32Array.from(pe),
		branchTo: Int32Array.from(me),
		branchWays: he.size,
		fans: be,
		edgeFan: xe,
		reachStarts: Int32Array.from(we),
		reachTargets: Te,
		asksWork: Oe,
		edgeSrcTrunk: ke,
		edgeDstTrunk: Ae,
		edgeIsWork: W,
		hasPins: _,
		realNodes: v,
		pitchX: Dr + r.gapFlowX,
		pitchY: Or + r.gapPeerY,
		fitW: r.fitW,
		fitH: r.fitH,
		ahead: r.ahead
	};
}
var Wo = /* @__PURE__ */ new Int32Array(64), Go = /* @__PURE__ */ new Int32Array(64), Ko = /* @__PURE__ */ new Int32Array(64), qo = /* @__PURE__ */ new Int32Array(64), Jo = /* @__PURE__ */ new Int32Array(64), Yo = /* @__PURE__ */ new Int32Array(64), Xo = /* @__PURE__ */ new Int32Array(4096), Zo = 0, Qo = /* @__PURE__ */ new Uint8Array(128), $o = /* @__PURE__ */ new Uint8Array(128), es = /* @__PURE__ */ new Int32Array(128), ts = /* @__PURE__ */ new Int32Array(128), ns = /* @__PURE__ */ new Int32Array(128), rs = /* @__PURE__ */ new Int32Array(128), is = /* @__PURE__ */ new Int32Array(128), as = /* @__PURE__ */ new Int32Array(128), os = /* @__PURE__ */ new Int32Array(128), ss = /* @__PURE__ */ new Int32Array(128), cs = 0, ls = class e {
	meta;
	col;
	row;
	side;
	c0;
	c1;
	r0;
	r1;
	cols = 0;
	rows = 0;
	constructor(e) {
		this.meta = e;
		let t = e.n;
		this.col = new Int32Array(t).fill(-1), this.row = new Int32Array(t).fill(-1), this.side = new Int8Array(t).fill(-1), this.c0 = new Int32Array(t).fill(0), this.c1 = new Int32Array(t).fill(-1), this.r0 = new Int32Array(t).fill(0), this.r1 = new Int32Array(t).fill(-1);
	}
	static fromSnap(t, n) {
		let r = new e(t);
		return r.col.set(n.col), r.row.set(n.row), r.side.set(n.side), r.recomputeSpans(), r;
	}
	clone() {
		let t = new e(this.meta);
		return t.copyFrom(this), t;
	}
	copyFrom(e) {
		this.col.set(e.col), this.row.set(e.row), this.side.set(e.side), this.c0.set(e.c0), this.c1.set(e.c1), this.r0.set(e.r0), this.r1.set(e.r1), this.cols = e.cols, this.rows = e.rows;
	}
	snap() {
		return {
			col: this.col.slice(),
			row: this.row.slice(),
			side: this.side.slice()
		};
	}
	hash() {
		let { leaves: e } = this.meta, { col: t, row: n, side: r } = this, i = 0xdeadbeef, a = 0x41c6ce57;
		for (let o = 0; o < e.length; o++) {
			let s = e[o], c = t[s] + 64 << 12 ^ n[s] + 64 << 3 ^ r[s] + 2;
			i = Math.imul(i ^ c, 0x9e3779b1), a = Math.imul(a ^ c, 0x5f356495);
		}
		return i = Math.imul(i ^ i >>> 16, 0x85ebca6b) ^ Math.imul(a ^ a >>> 13, 0xc2b2ae35), a = Math.imul(a ^ a >>> 16, 0x85ebca6b) ^ Math.imul(i ^ i >>> 13, 0xc2b2ae35), 4294967296 * (2097151 & a) + (i >>> 0);
	}
	recomputeSpans() {
		let { leaves: e, groupsDeep: t, kidAt: n, kidList: r } = this.meta, { col: i, row: a, c0: o, c1: s, r0: c, r1: l } = this;
		for (let t = 0; t < e.length; t++) {
			let n = e[t], r = i[n], u = a[n];
			o[n] = r, s[n] = r, c[n] = u, l[n] = u;
		}
		for (let e = 0; e < t.length; e++) {
			let i = t[e], a = 1 << 29, u = -536870912, d = 1 << 29, f = -536870912, p = n[e + 1];
			for (let t = n[e]; t < p; t++) {
				let e = r[t], n = o[e], i = s[e], p = c[e], m = l[e];
				n < a && (a = n), i > u && (u = i), p < d && (d = p), m > f && (f = m);
			}
			o[i] = a, s[i] = u, c[i] = d, l[i] = f;
		}
		this.cols = s[0] + 1, this.rows = l[0] + 1;
	}
	respan(e) {
		let { kids: t, m: n } = this.meta, { c0: r, c1: i, r0: a, r1: o } = this;
		for (let s = e;; s = n.parent[s]) {
			let e = t[s], n = 1 << 29, c = -536870912, l = 1 << 29, u = -536870912;
			for (let t = 0; t < e.length; t++) {
				let s = e[t], d = r[s], f = i[s], p = a[s], m = o[s];
				d < n && (n = d), f > c && (c = f), p < l && (l = p), m > u && (u = m);
			}
			if (r[s] = n, i[s] = c, a[s] = l, o[s] = u, s === 0) break;
		}
		this.cols = i[0] + 1, this.rows = o[0] + 1;
	}
	pinUp(e) {
		this.alignPins(e);
		let { col: t, row: n, c0: r, c1: i, r0: a, r1: o } = this;
		for (let s of this.meta.pinsOf[e]) r[s] = i[s] = t[s], a[s] = o[s] = n[s];
		this.respan(e);
	}
	shiftLeaves(e, t, n) {
		if (t === 0 && n === 0) return;
		let { col: r, row: i } = this;
		for (let a = 0; a < e.length; a++) {
			let o = e[a];
			r[o] = r[o] + t, i[o] = i[o] + n;
		}
	}
	shiftBoxes(e, t, n) {
		if (t === 0 && n === 0) return;
		this.shiftLeaves(e.leaves, t, n);
		let { boxes: r } = e, { c0: i, c1: a, r0: o, r1: s } = this;
		for (let e = 0; e < r.length; e++) {
			let c = r[e];
			i[c] = i[c] + t, a[c] = a[c] + t, o[c] = o[c] + n, s[c] = s[c] + n;
		}
	}
	alignPins(e) {
		let t = this.meta.pinsOf[e];
		if (!t || t.length === 0) return;
		let { coreKids: n, edgesOfBox: r, m: i } = this.meta, { col: a, row: o, side: s, c0: c, c1: l, r0: u, r1: d } = this, f = n[e], p = 1 << 29, m = -536870912, h = 1 << 29, g = -536870912;
		for (let e of f) c[e] < p && (p = c[e]), l[e] > m && (m = l[e]), u[e] < h && (h = u[e]), d[e] > g && (g = d[e]);
		if (f.length === 0) {
			p = 0, m = 0, h = 0, g = 0;
			for (let e of t) if (a[e] >= 0) {
				p = m = a[e], h = g = o[e];
				break;
			}
		}
		let _ = [
			[],
			[],
			[],
			[]
		];
		for (let e of t) {
			let t = s[e];
			_[t >= 0 && t <= 3 ? t : 0].push(e);
		}
		let v = (e, t) => {
			let n = r[e], a = 0, o = 0, s = 0, f = 0;
			for (let r = 0; r < n.length; r++) {
				let p = i.edges[n[r]], m = p.u === e ? p.v : p.u, h = t ? (u[m] + d[m]) * .5 : (c[m] + l[m]) * .5;
				Number.isFinite(h) && h > -268435456 && (s += h, f++, p.kind === 0 && p.work && (a += h, o++));
			}
			return o > 0 ? a / o : f > 0 ? s / f : t ? (h + g) * .5 : (p + m) * .5;
		}, y = (e, t, n, r) => {
			if (e.length === 0) return [];
			let i = [...e].sort((e, t) => v(e, r) - v(t, r) || e - t), s = Array(i.length);
			for (let e = 0; e < i.length; e++) {
				let a = i[e], o = Math.round(v(a, r)), c = Math.max(t, Math.min(n, o));
				s[e] = e === 0 ? c : Math.max(c, s[e - 1] + 1);
			}
			let c = s[s.length - 1];
			if (c > n) {
				let e = Math.min(c - n, s[0] - t);
				if (e > 0) for (let t = 0; t < s.length; t++) s[t] = s[t] - e;
			}
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				r ? o[t] = s[e] : a[t] = s[e];
			}
			return s;
		}, b = g, x = h;
		for (let e of [0, 1]) {
			let t = _[e];
			if (t.length === 0) continue;
			let n = e === 0 ? p - 1 : m + 1;
			for (let e of t) a[e] = n;
			let r = y(t, h, g, !0);
			for (let e of r) e < x && (x = e), e > b && (b = e);
		}
		for (let e of [2, 3]) {
			let t = _[e];
			if (t.length === 0) continue;
			let n = e === 2 ? x - 1 : b + 1;
			for (let e of t) o[e] = n;
			let r = y(t, p, m, !1), i = r[r.length - 1];
			if (i > m && _[1].length > 0) for (let e of _[1]) a[e] = i + 1;
		}
	}
	syncWrittenLike() {
		let { writtenLikes: e, piles: t } = this.meta;
		if (e.length === 0 && t.length === 0) return;
		this.recomputeSpans();
		let { col: n, row: r, side: i, c0: a, r0: o, r1: s } = this, c = !1;
		for (let t = 0; t < e.length; t++) {
			let s = e[t], l = a[s.root], u = o[s.root], d = a[s.follower], f = o[s.follower], p = s.leafPairs, m = !1;
			for (let e = 0; e < p.length; e++) {
				let t = p[e], a = t[0], o = t[1], s = d + (n[a] - l), c = f + (r[a] - u), h = i[a];
				(n[o] !== s || r[o] !== c || i[o] !== h) && (n[o] = s, r[o] = c, i[o] = h, m = !0);
			}
			m && (c = !0, t + 1 < e.length && this.recomputeSpans());
		}
		c && this.recomputeSpans();
		let l = !1;
		for (let e = 0; e < t.length; e++) {
			let n = t[e], r = n[0], i = a[r], c = s[r] + 1;
			for (let e = 1; e < n.length; e++) {
				let t = n[e], r = i - a[t], u = o[t] - c, d = this.meta.apart && u > 0 ? 0 : -u;
				(r !== 0 || d !== 0) && (this.shiftLeaves(this.meta.subLeaves[t], r, d), l = !0), c = s[t] + d + 1;
			}
		}
		l && this.recomputeSpans();
	}
	shiftUnitInLegalize(e, t, n, r) {
		this.shiftBoxes(e[t], n, r), Wo[t] = Wo[t] + n, Go[t] = Go[t] + n, Ko[t] = Ko[t] + r, qo[t] = qo[t] + r;
	}
	shiftAllInLegalize(e, t, n, r, i) {
		if (r !== 0 && t && Jo[n] >= 0) {
			let a = t[Jo[n]];
			for (let t = 0; t < a.length; t++) this.shiftUnitInLegalize(e, a[t], r, 0);
			i !== 0 && this.shiftUnitInLegalize(e, n, 0, i);
		} else this.shiftUnitInLegalize(e, n, r, i);
	}
	straightenPilesInLegalize(e, t, n, r) {
		if (!t) return !1;
		let i = !1;
		for (let a = 0; a < t.length; a++) {
			let o = t[a], s = o.indexOf(n);
			s < 0 && (s = o.indexOf(r)), s < 0 && (s = 0);
			let c = Wo[o[s]];
			for (let t = 0; t < o.length; t++) {
				let n = o[t];
				Wo[n] !== c && (this.shiftUnitInLegalize(e, n, c - Wo[n], 0), i = !0);
			}
			for (let t = s + 1; t < o.length; t++) {
				let n = qo[o[t - 1]] + 1 - Ko[o[t]];
				n > 0 && (this.shiftUnitInLegalize(e, o[t], 0, n), i = !0);
			}
			for (let t = s - 1; t >= 0; t--) {
				let n = qo[o[t]] + 1 - Ko[o[t + 1]];
				n > 0 && (this.shiftUnitInLegalize(e, o[t], 0, -n), i = !0);
			}
		}
		return i;
	}
	legalizeGroup(e, t = -1, n = -1, r = !1) {
		let i = this.meta.unitsOf[e], a = (this.meta.pinsOf[e]?.length ?? 0) > 0;
		if (!i || i.length <= 1) return a ? (r ? this.pinUp(e) : (this.alignPins(e), this.recomputeSpans()), !0) : (r || this.recomputeSpans(), !0);
		let o = i.length, s = this.meta.unitFlowOf[e];
		o > Wo.length && (Wo = new Int32Array(2 * o), Go = new Int32Array(2 * o), Ko = new Int32Array(2 * o), qo = new Int32Array(2 * o), Jo = new Int32Array(2 * o), Yo = new Int32Array(2 * o));
		let c = Wo, l = Go, u = Ko, d = qo;
		r || this.recomputeSpans(), this.boundUnits(i);
		let f = this.meta.pileUnits.get(e), p = f ? Jo : void 0, m = f ? Yo : void 0;
		if (f && p && m) {
			p.fill(-1, 0, o);
			for (let e = 0; e < f.length; e++) {
				let t = f[e];
				for (let n = 0; n < t.length; n++) p[t[n]] = e, m[t[n]] = n;
			}
		}
		let h = this.straightenPilesInLegalize(i, f, t, n);
		for (let e = 0; e < 8; e++) {
			let e = !1;
			for (let r = 0; r < o; r++) {
				let a = c[r], h = l[r], g = u[r], _ = d[r];
				for (let v = r + 1; v < o; v++) {
					let y = c[v];
					if (h < y) continue;
					let b = l[v];
					if (b < a) continue;
					let x = u[v];
					if (_ < x) continue;
					let S = d[v];
					if (S < g) continue;
					let C = r === t || r === n, w = v === t || v === n, T = h + 1 - y, E = _ + 1 - x, D = b + 1 - a, O = S + 1 - g, k = s ? s[r * o + v] : 0, A = s ? s[v * o + r] : 0, j = A > k ? 3.5 : 0, M = A > k ? 2.5 : .05, N = k > A ? 4 : .2, P = k > A ? 3.5 : .25, F = v, I = T, L = 0, R = 1e9, z = 0;
					if ((C || !w) && (z = T + j, z < R && (R = z), z = E + M, z < R && (R = z, I = 0, L = E), z = D + N, z < R && (R = z, I = -D, L = 0), z = O + P, z < R && (R = z, I = 0, L = -O)), (w || !C) && (z = D + (N + .1), z < R && (R = z, F = r, I = D, L = 0), z = O + (P + .1), z < R && (R = z, F = r, I = 0, L = O), z = T + (j + .1), z < R && (R = z, F = r, I = -T, L = 0), z = E + (M + .1), z < R && (R = z, F = r, I = 0, L = -E)), p && m && p[r] >= 0 && p[r] === p[v]) {
						let e = m[r] < m[v] ? v : r, i = e === v ? r : v, a = d[i] + 1 - u[e];
						I = 0, e === t || e === n && i !== t ? (F = i, L = -a) : (F = e, L = a);
					}
					this.shiftAllInLegalize(i, f, F, I, L), e = !0, (F === r || I !== 0 && p && p[r] >= 0) && (a = c[r], h = l[r], g = u[r], _ = d[r]);
				}
			}
			if (this.straightenPilesInLegalize(i, f, t, n) && (e = !0), !e) break;
			h = !0;
		}
		let g = this.meta.unitNear[e];
		if (g) {
			let e = g.at, r = g.to;
			for (let a = 0; a < 2; a++) {
				let a = !1;
				for (let s = 0; s < o; s++) {
					if (s === t || s === n) continue;
					let m = e[s + 1];
					if (m === e[s]) continue;
					let h = l[s] - c[s], g = d[s] - u[s], _ = 0, v = 0, y = 0;
					for (let t = e[s]; t < m; t += 2) {
						let e = r[t], n = r[t + 1];
						_ += n * ((c[e] + l[e]) * .5), v += n * ((u[e] + d[e]) * .5), y += n;
					}
					if (y === 0) continue;
					let b = (c[s] + l[s]) * .5, x = (u[s] + d[s]) * .5, S = Math.round(_ / y - h * .5), C = Math.round(v / y - g * .5), w = f && p && p[s] >= 0 ? f[p[s]] : void 0, T = w !== void 0 && (w.includes(t) || w.includes(n));
					if (S !== c[s] && !T) {
						let e = -268435456, t = 1 << 28;
						for (let n = 0; n < (w ? w.length : 1); n++) {
							let r = w ? w[n] : s, i = u[r], a = d[r];
							for (let n = 0; n < o; n++) if (!(n === r || w && p && p[n] === p[s]) && !(u[n] > a || i > d[n])) {
								if (l[n] < c[r]) {
									let t = l[n] + 1;
									t > e && (e = t);
								} else if (c[n] > l[r]) {
									let e = c[n] - 1 - (l[r] - c[r]);
									e < t && (t = e);
								}
							}
						}
						let n = Math.max(e, Math.min(t, S));
						n !== c[s] && Math.abs(n + h * .5 - _ / y) < Math.abs(b - _ / y) - .1 && (this.shiftAllInLegalize(i, f, s, n - c[s], 0), a = !0);
					}
					if (C !== u[s]) {
						let e = c[s], t = l[s], n = -268435456, r = 1 << 28;
						for (let i = 0; i < o; i++) if (i !== s && !(c[i] > t || e > l[i])) {
							if (d[i] < u[s]) {
								let e = d[i] + 1;
								e > n && (n = e);
							} else if (u[i] > d[s]) {
								let e = u[i] - 1 - g;
								e < r && (r = e);
							}
						}
						let f = Math.max(n, Math.min(r, C));
						f !== u[s] && Math.abs(f + g * .5 - v / y) < Math.abs(x - v / y) - .1 && (this.shiftUnitInLegalize(i, s, 0, f - u[s]), a = !0);
					}
				}
				if (!a) break;
				h = !0;
			}
		}
		h && this.respan(e), a && (this.pinUp(e), this.boundUnits(i));
		for (let e = 0; e < o; e++) for (let t = e + 1; t < o; t++) if (l[e] >= c[t] && l[t] >= c[e] && d[e] >= u[t] && d[t] >= u[e]) return !1;
		return !0;
	}
	boundUnits(e) {
		let { c0: t, c1: n, r0: r, r1: i } = this;
		for (let a = 0; a < e.length; a++) {
			let o = e[a].members, s = 1 << 29, c = -536870912, l = 1 << 29, u = -536870912;
			for (let e = 0; e < o.length; e++) {
				let a = o[e];
				t[a] < s && (s = t[a]), n[a] > c && (c = n[a]), r[a] < l && (l = r[a]), i[a] > u && (u = i[a]);
			}
			Wo[a] = s, Go[a] = c, Ko[a] = l, qo[a] = u;
		}
	}
	legalizeFrom(e, t = -1, n = -1) {
		let { m: r, writtenLikes: i } = this.meta;
		if (!this.legalizeGroup(e, t, n)) return !1;
		let a = this.meta.inWrittenLeader[e] === 1;
		for (let t = e; t > 0;) {
			let e = r.parent[t];
			this.meta.inWrittenLeader[e] === 1 && (a = !0);
			let n = this.meta.unitIdxOf[t];
			if (!this.legalizeGroup(e, n, -1, !0)) return !1;
			t = e;
		}
		if (i.length > 0 && (a || e === 0)) {
			this.syncWrittenLike();
			let e = this.meta.writtenFollowerParents;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (!this.legalizeGroup(n, -1, -1, !0)) return !1;
				for (let e = n; e > 0;) {
					let t = r.parent[e];
					if (!this.legalizeGroup(t, -1, -1, !0)) return !1;
					e = t;
				}
			}
			return this.syncWrittenLike(), this.compressEmpty(!0), !0;
		}
		return this.compressEmpty(!0), !0;
	}
	compressEmpty(e = !1) {
		let { leaves: t, writtenTwinSpans: n, writtenLikes: r } = this.meta, { col: i, row: a, c0: o, c1: s, r0: c, r1: l } = this, u = 1 << 29, d = -536870912, f = 1 << 29, p = -536870912;
		for (let e = 0; e < t.length; e++) {
			let n = t[e], r = i[n], o = a[n];
			r < u && (u = r), r > d && (d = r), o < f && (f = o), o > p && (p = o);
		}
		if (u > d) return;
		if (u !== 0 || f !== 0) {
			for (let e = 0; e < t.length; e++) {
				let n = t[e];
				i[n] = i[n] - u, a[n] = a[n] - f;
			}
			d -= u, p -= f, e ? this.shiftSpans(-u, -f) : this.recomputeSpans();
		} else e || this.recomputeSpans();
		let m = d + 1, h = p + 1;
		m > Qo.length && (Qo = new Uint8Array(m * 2), es = new Int32Array(m * 2)), h > $o.length && ($o = new Uint8Array(h * 2), ts = new Int32Array(h * 2));
		let g = Qo, _ = $o;
		g.fill(0, 0, m), _.fill(0, 0, h);
		for (let e = 0; e < t.length; e++) {
			let n = t[e];
			g[i[n]] = 1, _[a[n]] = 1;
		}
		if (n.length > 0 || r.length > 0) {
			let e = !0;
			for (let t = 0; t < 6 && e; t++) {
				e = !1;
				for (let t = 0; t < n.length; t++) {
					let r = n[t], i = r[0], a = r[1], u = s[i] - o[i];
					if (u === s[a] - o[a]) {
						let t = o[i], n = o[a];
						for (let r = 0; r <= u; r++) g[t + r] !== g[n + r] && (g[t + r] = 1, g[n + r] = 1, e = !0);
					}
					let d = l[i] - c[i];
					if (d === l[a] - c[a]) {
						let t = c[i], n = c[a];
						for (let r = 0; r <= d; r++) _[t + r] !== _[n + r] && (_[t + r] = 1, _[n + r] = 1, e = !0);
					}
				}
				for (let t = 0; t < r.length; t++) {
					let n = r[t];
					if (n.written) continue;
					let i = n.root, a = n.follower, u = s[i] - o[i];
					if (u === s[a] - o[a]) {
						let t = o[i], n = o[a];
						for (let r = 0; r <= u; r++) g[t + r] !== g[n + r] && (g[t + r] = 1, g[n + r] = 1, e = !0);
					}
					let d = l[i] - c[i];
					if (d === l[a] - c[a]) {
						let t = c[i], n = c[a];
						for (let r = 0; r <= d; r++) _[t + r] !== _[n + r] && (_[t + r] = 1, _[n + r] = 1, e = !0);
					}
				}
			}
		}
		let v = es, y = 0;
		for (let e = 0; e < m; e++) g[e] && (v[e] = y++);
		let b = ts, x = 0;
		for (let e = 0; e < h; e++) _[e] && (b[e] = x++);
		if (y < m || x < h) {
			for (let e = 0; e < t.length; e++) {
				let n = t[e];
				i[n] = v[i[n]], a[n] = b[a[n]];
			}
			let { list: e } = this.meta;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				o[n] = v[o[n]], s[n] = v[s[n]], c[n] = b[c[n]], l[n] = b[l[n]];
			}
			this.cols = s[0] + 1, this.rows = l[0] + 1;
		}
	}
	shiftSpans(e, t) {
		let { list: n } = this.meta, { c0: r, c1: i, r0: a, r1: o } = this;
		for (let s = 0; s < n.length; s++) {
			let c = n[s];
			r[c] = r[c] + e, i[c] = i[c] + e, a[c] = a[c] + t, o[c] = o[c] + t;
		}
		this.cols = i[0] + 1, this.rows = o[0] + 1;
	}
	alignNodesToPartners(e = -1) {
		let { meta: t } = this, { m: n, coreLeafKids: r, inWrittenFollower: i, edgesOfBox: a, pinsOf: o, writtenLikes: s, leafGroups: c } = t, l = e >= 0 ? 1 : c.length, u = !1;
		for (let d = 0; d < l; d++) {
			let l = e >= 0 ? e : c[d];
			if (l > 0 && i[l]) continue;
			let f = r[l], p = f.length;
			if (p === 0) continue;
			let m = o[l].length > 0, h = l > 0 ? n.parent[l] : -1, g = 0, _ = Math.max(this.cols - 1, this.c1[l]), v = 0, y = Math.max(this.rows - 1, this.r1[l]);
			if (h >= 0) {
				let e = this.c0[l], n = this.c1[l], r = this.r0[l], i = this.r1[l];
				if (m || s.length > 0) g = e, _ = n, v = r, y = i;
				else {
					g = h === 0 ? 0 : this.c0[h], _ = h === 0 ? Math.max(this.cols - 1, n) : this.c1[h], v = h === 0 ? 0 : this.r0[h], y = h === 0 ? Math.max(this.rows - 1, i) : this.r1[h];
					let a = t.kids[h];
					for (let t = 0; t < a.length; t++) {
						let o = a[t];
						if (o !== l) {
							if (this.r0[o] <= i && r <= this.r1[o]) {
								if (this.c1[o] < e) {
									let e = this.c1[o] + 1;
									e > g && (g = e);
								}
								if (this.c0[o] > n) {
									let e = this.c0[o] - 1;
									e < _ && (_ = e);
								}
							}
							if (this.c0[o] <= n && e <= this.c1[o]) {
								if (this.r1[o] < r) {
									let e = this.r1[o] + 1;
									e > v && (v = e);
								}
								if (this.r0[o] > i) {
									let e = this.r0[o] - 1;
									e < y && (y = e);
								}
							}
						}
					}
					let s = o[h];
					if (s.length > 0) for (let e = 0; e < s.length; e++) {
						let t = this.side[s[e]];
						t === 0 ? g = Math.max(g, this.c0[h] + 1) : t === 1 ? _ = Math.min(_, this.c1[h] - 1) : t === 2 ? v = Math.max(v, this.r0[h] + 1) : t === 3 && (y = Math.min(y, this.r1[h] - 1));
					}
				}
			}
			if (p > os.length) {
				let e = p * 2;
				os = new Int32Array(e), ss = new Int32Array(e), as = new Int32Array(e);
			}
			let b = Math.max(this.rows, this.cols, y, _) + 4;
			if (b > ns.length) {
				let e = Math.max(b * 2, ns.length * 2);
				ns = new Int32Array(e), rs = new Int32Array(e), is = new Int32Array(e);
			}
			let x = ++cs, S = 0;
			for (let e = 0; e < p; e++) {
				let t = this.row[f[e]];
				if (!(t < 0)) {
					if (t >= ns.length) {
						let e = (t + 16) * 2, n = new Int32Array(e), r = new Int32Array(e), i = new Int32Array(e);
						n.set(ns), r.set(rs), i.set(is), ns = n, rs = r, is = i;
					}
					is[t] === x ? (os[rs[t]] = e, rs[t] = e) : (is[t] = x, ns[t] = e, rs[t] = e, as[S++] = t), os[e] = -1;
				}
			}
			for (let e = 0; e < S; e++) {
				let r = as[e], i = 0;
				for (let e = ns[r]; e >= 0; e = os[e]) ss[i++] = f[e];
				for (let e = 1; e < i; e++) {
					let t = ss[e], n = this.col[t], r = e - 1;
					for (; r >= 0 && this.col[ss[r]] > n;) ss[r + 1] = ss[r], r--;
					ss[r + 1] = t;
				}
				for (let e = 0; e < i; e++) {
					let r = ss[e], o = a[r];
					if (o.length === 0) continue;
					let s = 0, c = 0, l = g, d = _, f = this.row[r];
					for (let e = 0; e < o.length; e++) {
						let i = o[e], a = n.edges[i], u = a.u === r ? a.v : a.u, p = Math.round((this.c0[u] + this.c1[u]) * .5);
						if (Math.round((this.r0[u] + this.r1[u]) * .5) !== f) {
							let e = a.kind === 0 ? 3 : 1;
							s += e * p, c += e;
						}
						if (t.edgeIsWork[i]) {
							if (a.v === r && f <= this.r1[a.u]) {
								let e = f < this.r0[a.u] ? this.c1[a.u] + 1 : this.c0[a.u];
								e > l && (l = e);
							} else if (a.u === r && this.r0[a.v] <= f) {
								let e = this.r1[a.v] < f ? this.c0[a.v] - 1 : this.c1[a.v];
								e < d && (d = e);
							}
						}
					}
					if (c === 0) continue;
					let p = e > 0 ? this.col[ss[e - 1]] + 1 : g, m = e + 1 < i ? this.col[ss[e + 1]] - 1 : _, h = l > p ? l : p, v = d < m ? d : m;
					if (h > v) continue;
					let y = Math.round(s / c), b = y < h ? h : y > v ? v : y;
					b !== this.col[r] && (this.col[r] = b, u = !0);
				}
			}
			x = ++cs, S = 0;
			for (let e = 0; e < p; e++) {
				let t = this.col[f[e]];
				if (!(t < 0)) {
					if (t >= ns.length) {
						let e = (t + 16) * 2, n = new Int32Array(e), r = new Int32Array(e), i = new Int32Array(e);
						n.set(ns), r.set(rs), i.set(is), ns = n, rs = r, is = i;
					}
					is[t] === x ? (os[rs[t]] = e, rs[t] = e) : (is[t] = x, ns[t] = e, rs[t] = e, as[S++] = t), os[e] = -1;
				}
			}
			for (let e = 0; e < S; e++) {
				let r = as[e], i = 0;
				for (let e = ns[r]; e >= 0; e = os[e]) ss[i++] = f[e];
				for (let e = 1; e < i; e++) {
					let t = ss[e], n = this.row[t], r = e - 1;
					for (; r >= 0 && this.row[ss[r]] > n;) ss[r + 1] = ss[r], r--;
					ss[r + 1] = t;
				}
				for (let e = 0; e < i; e++) {
					let r = ss[e], o = a[r];
					if (o.length === 0) continue;
					let s = 0, c = 0, l = v, d = y, f = this.col[r];
					for (let e = 0; e < o.length; e++) {
						let i = o[e], a = n.edges[i], u = a.u === r ? a.v : a.u, p = Math.round((this.c0[u] + this.c1[u]) * .5), m = Math.round((this.r0[u] + this.r1[u]) * .5);
						if (p !== f) {
							let e = a.kind === 0 ? 3 : 1;
							s += e * m, c += e;
						}
						if (t.edgeIsWork[i]) {
							if (a.v === r && f <= this.c1[a.u]) {
								let e = f < this.c0[a.u] ? this.r1[a.u] + 1 : this.r0[a.u];
								e > l && (l = e);
							} else if (a.u === r && this.c0[a.v] <= f) {
								let e = this.c1[a.v] < f ? this.r0[a.v] - 1 : this.r1[a.v];
								e < d && (d = e);
							}
						}
					}
					if (c === 0) continue;
					let p = e > 0 ? this.row[ss[e - 1]] + 1 : v, m = e + 1 < i ? this.row[ss[e + 1]] - 1 : y, h = l > p ? l : p, g = d < m ? d : m;
					if (h > g) continue;
					let _ = Math.round(s / c), b = _ < h ? h : _ > g ? g : _;
					b !== this.row[r] && (this.row[r] = b, u = !0);
				}
			}
		}
		return u && (this.recomputeSpans(), s.length > 0 && this.syncWrittenLike(), this.compressEmpty(!0)), u;
	}
	insertLine(e, t, n, r = -1, i) {
		let { m: a, leaves: o, writtenLikes: s, writtenTwinSpans: c } = this.meta, l = e ? this.r0 : this.c0, u = e ? this.r1 : this.c1, d = /* @__PURE__ */ new Set([t]);
		if (r > 0 && c.length > 0) for (let e = a.parent[r]; e > 0; e = a.parent[e]) for (let [n, r] of c) n === e && t >= l[n] && t <= u[n] + 1 ? d.add(l[r] + (t - l[n])) : r === e && t >= l[r] && t <= u[r] + 1 && d.add(l[n] + (t - l[r]));
		if (s.length > 0) {
			let e = !0;
			for (let t = 0; t < 8 && e; t++) {
				e = !1;
				for (let t of s) {
					let n = t.root, r = t.follower;
					for (let t of [...d]) {
						if (t > l[n] && t <= u[n]) {
							let i = l[r] + (t - l[n]);
							d.has(i) || (d.add(i), e = !0);
						}
						if (t > l[r] && t <= u[r]) {
							let i = l[n] + (t - l[r]);
							d.has(i) || (d.add(i), e = !0);
						}
					}
				}
			}
		}
		let f = [...d].sort((e, t) => e - t), p = e ? this.row : this.col;
		for (let e = 0; e < o.length; e++) {
			let t = o[e];
			if (i?.has(t)) continue;
			let r = 0, a = p[t];
			for (let e = 0; e < f.length && f[e] <= a; e++) r += n;
			r > 0 && (p[t] = a + r);
		}
	}
	validate(e = -1) {
		let { leaves: t, groupsShallow: n, kids: r, isPin: i, pinsOf: a, writtenLikes: o, alikePairs: s, m: c } = this.meta, { col: l, row: u, side: d, c0: f, c1: p, r0: m, r1: h } = this, g = this.cols + 1, _ = g * (this.rows + 1);
		_ > Xo.length && (Xo = new Int32Array(2 * _));
		let v = ++Zo;
		for (let e = 0; e < t.length; e++) {
			let n = t[e], r = l[n], i = u[n];
			if (r < 0 || i < 0) return `neg cell ${n}`;
			let a = i * g + r;
			if (Xo[a] === v) return `dup cell ${r},${i}`;
			Xo[a] = v;
		}
		let y = (e) => {
			let t = r[e], n = t.length;
			for (let r = 0; r < n; r++) {
				let i = t[r], a = f[i], o = p[i], s = m[i], c = h[i];
				for (let l = r + 1; l < n; l++) {
					let n = t[l];
					if (o >= f[n] && p[n] >= a && c >= m[n] && h[n] >= s) return `overlap ${i} and ${n} in ${e}`;
				}
			}
			let o = a[e];
			if (o.length > 0 && e > 0) {
				let r = 0, a = f[e], s = p[e], c = m[e], g = h[e];
				for (let e = 0; e < o.length; e++) {
					let t = o[e], n = d[t];
					if (n === 0) {
						if (r |= 1, l[t] !== a) return `left pin ${t} off c0`;
					} else if (n === 1) {
						if (r |= 2, l[t] !== s) return `right pin ${t} off c1`;
					} else if (n === 2) {
						if (r |= 4, u[t] !== c) return `top pin ${t} off r0`;
					} else if (n === 3) {
						if (r |= 8, u[t] !== g) return `bot pin ${t} off r1`;
					} else return `bad pin side ${t}`;
				}
				for (let e = 0; e < n; e++) {
					let n = t[e], o = i[n] ? d[n] : -1;
					if (r & 1 && o !== 0 && f[n] === a) return `box ${n} on left pin col`;
					if (r & 2 && o !== 1 && p[n] === s) return `box ${n} on right pin col`;
					if (r & 4 && o !== 2 && m[n] === c) return `box ${n} on top pin row`;
					if (r & 8 && o !== 3 && h[n] === g) return `box ${n} on bot pin row`;
				}
			}
			return "";
		};
		if (e >= 0 && o.length === 0) for (let t = e;; t = c.parent[t]) {
			let e = y(t);
			if (e !== "") return e;
			if (t === 0) break;
		}
		else for (let e = 0; e < n.length; e++) {
			let t = y(n[e]);
			if (t !== "") return t;
		}
		for (let e = 0; e < o.length; e++) {
			let t = o[e];
			if (!t.written) continue;
			let n = f[t.root], r = m[t.root], i = f[t.follower], a = m[t.follower];
			if (p[t.root] - n !== p[t.follower] - i || h[t.root] - r !== h[t.follower] - a) return `like span mismatch ${t.root} vs ${t.follower}`;
			let s = t.leafPairs;
			for (let e = 0; e < s.length; e++) {
				let t = s[e], o = t[0], c = t[1];
				if (l[o] - n !== l[c] - i || u[o] - r !== u[c] - a || d[o] !== d[c]) return `like part mismatch ${o} vs ${c}`;
			}
		}
		for (let e = 0; e < s.length; e++) {
			let t = s[e], n = t[0], r = t[1];
			if (h[n] >= m[r] || f[n] !== f[r] || p[n] !== p[r]) return `unstacked ${n} above ${r}`;
		}
		return "";
	}
}, us = class {
	s;
	constructor(e) {
		this.s = e | 0 || 0x6d2b79f5;
	}
	u32() {
		let e = this.s;
		return e ^= e << 13, e ^= e >>> 17, e ^= e << 5, this.s = e, e >>> 0;
	}
	int(e) {
		return e <= 1 ? 0 : this.u32() % e;
	}
	next() {
		return this.u32() / 4294967296;
	}
}, ds = /* @__PURE__ */ new Float64Array(64), fs = /* @__PURE__ */ new Float64Array(64), ps = /* @__PURE__ */ new Float64Array(64), ms = /* @__PURE__ */ new Float64Array(64), hs = /* @__PURE__ */ new Float64Array(64), gs = /* @__PURE__ */ new Int32Array(64), _s = /* @__PURE__ */ new Int32Array(64), vs = /* @__PURE__ */ new Int32Array(64), ys = /* @__PURE__ */ new Int32Array(64);
function bs(e) {
	if (e <= hs.length) return;
	let t = e * 2;
	ds = new Float64Array(t), fs = new Float64Array(t), ps = new Float64Array(t), ms = new Float64Array(t), hs = new Float64Array(t), gs = new Int32Array(t), _s = new Int32Array(t), vs = new Int32Array(t), ys = new Int32Array(t);
}
function xs(e, t, n, r = 0, i = !0) {
	let { meta: a } = e, { m: o, coreKids: s, edgesOfBox: c } = a, l = s[t], u = l.length;
	if (u === 0 || a.lockedGroups[t]) return;
	let d = Number.isFinite(e.c0[t]) && e.c1[t] >= e.c0[t] ? e.c0[t] : 0, f = Number.isFinite(e.r0[t]) && e.r1[t] >= e.r0[t] ? e.r0[t] : 0;
	if (u === 1) {
		let n = l[0];
		e.col[n] = d, e.row[n] = f, e.c0[n] = e.c1[n] = d, e.r0[n] = e.r1[n] = f, e.alignPins(t);
		return;
	}
	let p = a.leafDag[t];
	if (!p) return;
	let { maxRank: m, adjAt: h, adjList: g, stageAt: _, stageNodes: v } = p;
	bs(u);
	let y = ds, b = fs, x = ps, S = ms;
	if (y.fill(0, 0, u), b.fill(0, 0, u), x.fill(0, 0, u), S.fill(0, 0, u), i) for (let r = 0; r < u; r++) {
		let i = l[r], a = c[i], s = 0, u = 0, p = 0, m = 0;
		for (let r = 0; r < a.length; r++) {
			let c = o.edges[a[r]], l = c.u === i ? c.v : c.u;
			if (Vo(o, l, t)) continue;
			let h = (e.c0[l] + e.c1[l]) * .5, g = (e.r0[l] + e.r1[l]) * .5;
			if (!Number.isFinite(h) || h < -0x8000000) continue;
			let _ = c.kind === 0 ? 3 : 1.5, v = n === 0 ? g - f : h - d, y = n === 0 ? h - d : g - f;
			s += _ * v, u += _, p += _ * y, m += _;
		}
		y[r] = s, b[r] = u, x[r] = p, S[r] = m;
	}
	let C = hs;
	for (let e = 0; e < u; e++) {
		let t = b[e], n = o.flowIdx[l[e]] * 1e-4 + e * 1e-6;
		C[e] = t > 0 ? y[e] / t : e * .5 + n;
	}
	for (let e = 0; e < 4; e++) for (let e = 0; e < u; e++) {
		let t = y[e] + .08 * (o.flowIdx[l[e]] % 32), n = b[e] + .08, r = h[e + 1];
		for (let i = h[e]; i < r; i++) t += C[g[i]], n += 1;
		C[e] = t / n;
	}
	let w = gs, T = _s;
	if (m === 0) {
		let e = vs;
		for (let t = 0; t < u; t++) e[t] = t;
		let t = n === 0 && (r >= u || r === 0 && u <= 4), i = (e, n) => {
			let r = S[e] > 0 ? x[e] / S[e] : 0, i = S[n] > 0 ? x[n] / S[n] : 0;
			if (t) {
				if (Math.abs(r - i) > .05) return r - i;
				let t = C[e] - C[n];
				if (Math.abs(t) > .05) return t;
			} else {
				let t = C[e] - C[n];
				if (Math.abs(t) > .05) return t;
				if (Math.abs(r - i) > .05) return r - i;
			}
			return o.flowIdx[l[e]] - o.flowIdx[l[n]] || e - n;
		};
		for (let t = 1; t < u; t++) {
			let n = e[t], r = t - 1;
			for (; r >= 0 && i(e[r], n) > 0;) e[r + 1] = e[r], r--;
			e[r + 1] = n;
		}
		let a = r > 0 ? Math.max(1, Math.min(u, r)) : Math.max(1, Math.ceil(Math.sqrt(u)));
		for (let t = 0; t < u; t++) {
			let r = e[t];
			n === 0 ? (w[r] = t % a, T[r] = Math.floor(t / a)) : (T[r] = t % a, w[r] = Math.floor(t / a));
		}
	} else {
		let e = m + 1, t = 1;
		for (let n = 0; n < e; n++) {
			let e = _[n + 1] - _[n];
			e > t && (t = e);
		}
		let i = vs;
		for (let t = 0; t < e; t++) {
			let e = _[t], n = _[t + 1];
			for (let t = e; t < n; t++) i[t] = v[t];
			for (let t = e + 1; t < n; t++) {
				let n = i[t], r = C[n], a = o.flowIdx[l[n]], s = t - 1;
				for (; s >= e;) {
					let e = i[s], t = C[e];
					if (t > r || t === r && (o.flowIdx[l[e]] > a || o.flowIdx[l[e]] === a && e > n)) i[s + 1] = e, s--;
					else break;
				}
				i[s + 1] = n;
			}
		}
		if (n === 0 && r >= 2 && r < e && t <= 2) for (let n = 0; n < e; n++) {
			let e = Math.floor(n / r), a = n % r, o = _[n], s = _[n + 1];
			for (let n = o; n < s; n++) {
				let r = i[n];
				w[r] = a, T[r] = e * t + (n - o);
			}
		}
		else {
			let r = 1e400, a = -1e400;
			for (let e = 0; e < u; e++) {
				let t = C[e];
				t < r && (r = t), t > a && (a = t);
			}
			let o = a - r, s = ys;
			for (let a = 0; a < e; a++) {
				let e = _[a], c = _[a + 1] - e;
				if (c === t || t === 1) for (let e = 0; e < c; e++) s[e] = e;
				else {
					for (let n = 0; n < c; n++) {
						let a = i[e + n], l = o > 1e-6 ? (C[a] - r) / o * (t - 1) : n * (t - 1) / Math.max(1, c - 1), u = Math.max(0, Math.min(t - 1, Math.round(l)));
						n > 0 && u <= s[n - 1] && (u = s[n - 1] + 1), s[n] = u;
					}
					if (s[c - 1] - (t - 1) > 0) for (let e = c - 1; e >= 0; e--) {
						let n = t - 1 - (c - 1 - e);
						s[e] > n && (s[e] = n);
					}
				}
				for (let t = 0; t < c; t++) {
					let r = i[e + t];
					n === 0 ? (w[r] = a, T[r] = s[t]) : (T[r] = a, w[r] = s[t]);
				}
			}
		}
	}
	for (let t = 0; t < u; t++) {
		let n = l[t], r = d + w[t], i = f + T[t];
		e.col[n] = r, e.row[n] = i, e.c0[n] = e.c1[n] = r, e.r0[n] = e.r1[n] = i;
	}
	e.alignPins(t);
}
function Ss(e, t, n, r = 0) {
	let { meta: i } = e;
	return !i.inWrittenFollower[t] && (xs(e, t, n, r, !0), e.legalizeFrom(i.m.parent[t], i.unitIdxOf[t], -1));
}
function Cs(e, t) {
	let n = 1 << 29, r = -536870912, i = 1 << 29, a = -536870912;
	for (let o of t.members) e.c0[o] < n && (n = e.c0[o]), e.c1[o] > r && (r = e.c1[o]), e.r0[o] < i && (i = e.r0[o]), e.r1[o] > a && (a = e.r1[o]);
	return {
		c0: n,
		c1: r,
		r0: i,
		r1: a
	};
}
var ws = /* @__PURE__ */ new Int32Array(64), Ts = /* @__PURE__ */ new Int32Array(64), Es = /* @__PURE__ */ new Int32Array(64), Ds = /* @__PURE__ */ new Int32Array(64), Os = /* @__PURE__ */ new Int32Array(64), ks = /* @__PURE__ */ new Int32Array(64), As = /* @__PURE__ */ new Int32Array(64), js = /* @__PURE__ */ new Int32Array(64), Ms = /* @__PURE__ */ new Int32Array(64), Ns = /* @__PURE__ */ new Int32Array(64), Ps = /* @__PURE__ */ new Int32Array(64), Fs = /* @__PURE__ */ new Int32Array(64), Is = /* @__PURE__ */ new Int32Array(64), Ls = /* @__PURE__ */ new Uint8Array(4096), Rs = /* @__PURE__ */ new Uint8Array(4096);
function zs(e) {
	if (e > Os.length) {
		let t = e * 2;
		ws = new Int32Array(t), Ts = new Int32Array(t), Es = new Int32Array(t), Ds = new Int32Array(t), Os = new Int32Array(t), ks = new Int32Array(t), As = new Int32Array(t), js = new Int32Array(t), Ms = new Int32Array(t), Ns = new Int32Array(t), Ps = new Int32Array(t), Fs = new Int32Array(t), Is = new Int32Array(t);
	}
	if (e * e > Ls.length) {
		let t = e * e * 2;
		Ls = new Uint8Array(t), Rs = new Uint8Array(t);
	}
}
function Bs(e, t, n, r, i) {
	let a = ws, o = Ts, s = Es, c = Ds;
	a.fill(0, 0, e);
	for (let n = 0; n < e; n++) {
		let r = n * e;
		for (let n = 0; n < e; n++) t[r + n] && (a[n] = a[n] + 1);
	}
	let l = 0;
	for (let t = 0; t < e; t++) a[t] === 0 && (o[l++] = t);
	for (let n = 0; n < l; n++) {
		let r = o[n] * e;
		for (let n = 0; n < e; n++) {
			if (!t[r + n]) continue;
			let e = a[n] - 1;
			a[n] = e, e === 0 && (o[l++] = n);
		}
	}
	if (l < e) return !1;
	s.fill(0, 0, e);
	let u = 0;
	for (let r = 0; r < e; r++) {
		let i = o[r], a = s[i] + n[i];
		a > u && (u = a);
		let c = i * e, l = a + 1;
		for (let n = 0; n < e; n++) t[c + n] && l > s[n] && (s[n] = l);
	}
	for (let r = e - 1; r >= 0; r--) {
		let i = o[r], a = n[i], s = u - a, l = i * e;
		for (let n = 0; n < e; n++) if (t[l + n]) {
			let e = c[n] - a - 1;
			e < s && (s = e);
		}
		c[i] = s;
	}
	for (let a = 0; a < e; a++) {
		let s = o[a], l = 0;
		for (let r = 0; r < e; r++) if (t[r * e + s]) {
			let e = i[r] + n[r] + 1;
			e > l && (l = e);
		}
		let u = r[s], d = c[s];
		i[s] = u < l ? l : u > d ? d : u;
	}
	return !0;
}
function Vs(e, t, n, r) {
	let i = Is, a = 0;
	for (let o = 0; o < e; o++) o !== t && (i[a++] = n[o] - r[o]);
	for (let e = 1; e < a; e++) {
		let t = i[e], n = e - 1;
		for (; n >= 0 && i[n] > t;) i[n + 1] = i[n], n--;
		i[n + 1] = t;
	}
	return i[a - 1 >> 1];
}
function Hs(e, t, n, r, i) {
	let { meta: a } = e, o = a.unitsOf[t], s = o.length;
	if (s < 2 || n === r || n >= s || r >= s) return !1;
	zs(s);
	let c = Os, l = ks, u = As, d = js, f = e.c0, p = e.c1, m = e.r0, h = e.r1;
	for (let e = 0; e < s; e++) {
		let t = o[e].members, n = 1 << 29, r = -536870912, i = 1 << 29, a = -536870912;
		for (let e = 0; e < t.length; e++) {
			let o = t[e];
			f[o] < n && (n = f[o]), p[o] > r && (r = p[o]), m[o] < i && (i = m[o]), h[o] > a && (a = h[o]);
		}
		c[e] = n, l[e] = i, u[e] = r - n, d[e] = a - i;
	}
	let g = Ls, _ = Rs;
	g.fill(0, 0, s * s), _.fill(0, 0, s * s);
	for (let e = 0; e < s; e++) {
		if (e === n) continue;
		let t = c[e], r = l[e], i = u[e], a = d[e];
		for (let o = e + 1; o < s; o++) {
			if (o === n) continue;
			let f = c[o], p = l[o], m = f - t - i, h = t - f - u[o], v = (m > h ? m : h) - 1, y = p - r - a, b = r - p - d[o], x = (y > b ? y : b) - 1;
			if (v < 0 && x < 0) return !1;
			v >= 0 && (x < 0 || v >= x) ? t < f ? g[e * s + o] = 1 : g[o * s + e] = 1 : r < p ? _[e * s + o] = 1 : _[o * s + e] = 1;
		}
	}
	if (n >= 0) {
		let e = n * s, t = r * s;
		for (let i = 0; i < s; i++) i !== n && i !== r && (g[e + i] = g[t + i], g[i * s + n] = g[i * s + r], _[e + i] = _[t + i], _[i * s + n] = _[i * s + r]);
		i === 0 ? g[t + n] = 1 : i === 1 ? _[t + n] = 1 : i === 2 ? g[e + r] = 1 : _[e + r] = 1;
	}
	let v = a.pileUnits.get(t);
	if (v) for (let e = 0; e < v.length; e++) {
		let t = v[e], r = t.includes(n);
		for (let e = 0; e < s; e++) {
			if (t.includes(e)) continue;
			let i = 0, a = 0;
			if (r) i = g[n * s + e], a = g[e * s + n];
			else for (let n = 0; n < t.length; n++) {
				let r = t[n];
				i |= g[r * s + e], a |= g[e * s + r];
			}
			for (let n = 0; n < t.length; n++) {
				let r = t[n];
				g[r * s + e] = i, g[e * s + r] = a;
			}
		}
		for (let e = 0; e < t.length; e++) {
			let n = t[e];
			for (let r = e + 1; r < t.length; r++) {
				let e = t[r];
				_[n * s + e] = 1, _[e * s + n] = 0, g[n * s + e] = 0, g[e * s + n] = 0;
			}
		}
	}
	let y = 1 << 29, b = 1 << 29;
	for (let e = 0; e < s; e++) e !== n && (c[e] < y && (y = c[e]), l[e] < b && (b = l[e]));
	let x = Ms, S = Ns;
	for (let e = 0; e < s; e++) x[e] = c[e] - y, S[e] = l[e] - b;
	if (n >= 0) {
		let e = o[n], t = e.members, i = 0, s = 0, c = 0;
		for (let n = 0; n < e.leaves.length; n++) {
			let r = e.leaves[n], o = a.edgesOfBox[r];
			for (let e = 0; e < o.length; e++) {
				let n = a.m.edges[o[e]], l = n.u === r ? n.v : n.u, u = !1;
				for (let e = 0; e < t.length; e++) if (Vo(a.m, l, t[e])) {
					u = !0;
					break;
				}
				if (u) continue;
				let d = n.kind === 0 ? 2 : 1;
				i += d * ((f[l] + p[l]) * .5), s += d * ((m[l] + h[l]) * .5), c += d;
			}
		}
		x[n] = c > 0 ? Math.round(i / c - u[n] * .5) - y : x[r], S[n] = c > 0 ? Math.round(s / c - d[n] * .5) - b : S[r];
	}
	if (v && n >= 0) for (let e = 0; e < v.length; e++) {
		let t = v[e];
		if (t.includes(n)) {
			let e = x[n];
			for (let n = 0; n < t.length; n++) x[t[n]] = e;
		}
	}
	let C = Ps, w = Fs;
	if (!Bs(s, g, u, x, C) || !Bs(s, _, d, S, w)) return !1;
	let T = Vs(s, n, C, x), E = Vs(s, n, w, S), D = !1;
	for (let t = 0; t < s; t++) {
		let n = C[t] - T + y - c[t], r = w[t] - E + b - l[t];
		(n !== 0 || r !== 0) && (e.shiftLeaves(o[t].leaves, n, r), D = !0);
	}
	return D ? e.legalizeFrom(t, n, n >= 0 ? r : -1) : !1;
}
function Us(e, t, n, r = -1) {
	let { leaves: i } = e.meta, { col: a, row: o } = e;
	for (let e = 0; e < i.length; e++) {
		let s = i[e];
		if (s !== r && a[s] === t && o[s] === n) return s;
	}
	return -1;
}
function Ws(e, t) {
	let { meta: n } = e;
	if (n.movableNodes.length === 0) return !1;
	let r = n.movableNodes[t.int(n.movableNodes.length)], i = n.m.parent[r], a = e.col[r], o = e.row[r], s = a, c = o, l = n.edgesOfBox[r];
	if (l.length > 0 && t.int(10) < 5) {
		let u = n.m.edges[l[t.int(l.length)]], d = u.u === r ? u.v : u.u, f = Math.round((e.c0[d] + e.c1[d]) * .5), p = Math.round((e.r0[d] + e.r1[d]) * .5), m = t.int(3);
		if (m === 0) c = p, s = a + (t.int(3) - 1);
		else if (m === 1) s = f, c = o + (t.int(3) - 1);
		else {
			let e = t.int(4);
			s = f + (e === 0 ? 1 : e === 1 ? -1 : 0), c = p + (e === 2 ? 1 : e === 3 ? -1 : 0);
		}
		let h = e.c0[i], g = e.c1[i], _ = e.r0[i], v = e.r1[i];
		i > 0 && (s = Math.max(h - 1, Math.min(g + 1, s)), c = Math.max(_ - 1, Math.min(v + 1, c)));
	} else {
		let e = t.int(5) - 2, n = t.int(5) - 2;
		s = a + e, c = o + n;
	}
	if (s === a && c === o) return !1;
	let u = Us(e, s, c, r);
	if (u >= 0 && n.m.parent[u] === i && !n.isPin[u] && !n.inWrittenFollower[u] && !n.m.phantom[u]) return e.col[r] = s, e.row[r] = c, e.col[u] = a, e.row[u] = o, e.c0[r] = e.c1[r] = s, e.r0[r] = e.r1[r] = c, e.c0[u] = e.c1[u] = a, e.r0[u] = e.r1[u] = o, n.writtenLikes.length > 0 ? (e.syncWrittenLike(), e.validate() === "") : !0;
	let d = e.c0[i], f = e.c1[i], p = e.r0[i], m = e.r1[i], h = n.pinsOf[i].length > 0, g = n.writtenLikes.length > 0;
	if (e.col[r] = s, e.row[r] = c, u < 0 && !h && !g && s >= d && s <= f && c >= p && c <= m && s >= 0 && c >= 0) {
		e.c0[r] = e.c1[r] = s, e.r0[r] = e.r1[r] = c;
		let t = n.kids[i], a = !1;
		for (let i = 0; i < t.length; i++) {
			let o = t[i];
			if (!(o === r || n.isLeaf[o]) && s >= e.c0[o] && s <= e.c1[o] && c >= e.r0[o] && c <= e.r1[o]) {
				a = !0;
				break;
			}
		}
		if (!a) return e.recomputeSpans(), e.compressEmpty(!0), e.validate(i) === "";
	}
	return e.legalizeFrom(i, n.unitIdxOf[r], -1) ? e.validate(i) === "" : !1;
}
function Gs(e, t) {
	let { meta: n } = e;
	if (n.movableNodes.length < 2) return !1;
	let r = n.movableNodes[t.int(n.movableNodes.length)], i = n.m.parent[r], a = n.coreLeafSibs[i], o = a.length;
	if (o < 2) return !1;
	let s = -1;
	for (let e = 0; e < o; e++) if (a[e] === r) {
		s = e;
		break;
	}
	let c = t.int(s >= 0 ? o - 1 : o), l = a[s >= 0 && c >= s ? c + 1 : c], u = e.col[r], d = e.row[r], f = e.col[l], p = e.row[l];
	e.col[r] = f, e.row[r] = p, e.col[l] = u, e.row[l] = d, e.c0[r] = e.c1[r] = f, e.r0[r] = e.r1[r] = p, e.c0[l] = e.c1[l] = u, e.r0[l] = e.r1[l] = d;
	let m = n.pinsOf[i].length > 0;
	return n.writtenLikes.length > 0 ? (e.syncWrittenLike(), m && (e.alignPins(i), e.recomputeSpans(), e.syncWrittenLike()), e.validate() === "") : !m || (e.alignPins(i), e.recomputeSpans(), e.validate(i) === "");
}
function Ks(e, t) {
	let { meta: n } = e, r = n.macroGroups;
	if (r.length === 1) return r[0];
	let i = t.int(n.macroGroupTotalW), a = n.macroGroupCumW;
	for (let e = 0; e < r.length; e++) if (i < a[e]) return r[e];
	return r[0];
}
function qs(e, t) {
	let { meta: n } = e;
	if (n.macroGroups.length === 0) return !1;
	let r = Ks(e, t), i = n.unitsOf[r], a = i.length;
	if (a < 2) return !1;
	let o = t.int(a), s = i[o], c = n.unitAdj.get(r)?.[o] ?? [], l, u = 0;
	if (c.length > 0 && t.int(10) < 7) {
		let e = c[t.int(c.length)];
		l = e.to, u = e.flowDir;
	} else l = t.int(a - 1), l >= o && l++;
	let d = i[l], f = Cs(e, s), p = Cs(e, d), m = f.c1 - f.c0, h = f.r1 - f.r0, g;
	g = u > 0 && t.int(4) < 3 ? t.int(2) === 0 ? 2 : 3 : u < 0 && t.int(4) < 3 ? t.int(2) === 0 ? 0 : 1 : t.int(4);
	let _ = t.int(3), v, y;
	g === 0 ? (v = p.c1 + 1, y = _ === 0 ? p.r0 : _ === 1 ? Math.round((p.r0 + p.r1 - h) * .5) : p.r1 - h) : g === 1 ? (y = p.r1 + 1, v = _ === 0 ? p.c0 : _ === 1 ? Math.round((p.c0 + p.c1 - m) * .5) : p.c1 - m) : g === 2 ? (v = p.c0 - 1 - m, y = _ === 0 ? p.r0 : _ === 1 ? Math.round((p.r0 + p.r1 - h) * .5) : p.r1 - h) : (y = p.r0 - 1 - h, v = _ === 0 ? p.c0 : _ === 1 ? Math.round((p.c0 + p.c1 - m) * .5) : p.c1 - m);
	let b = v - f.c0, x = y - f.r0;
	if (b === 0 && x === 0 || (e.shiftLeaves(s.leaves, b, x), !e.legalizeFrom(r, o, l))) return !1;
	if (t.int(2) === 0) {
		let t = s.members[0];
		if (n.isLeafGroup[t] && (xs(e, t, e.c1[t] - e.c0[t] >= e.r1[t] - e.r0[t] ? 0 : 1, 0, !0), !e.legalizeFrom(r, o, l))) return !1;
		e.alignNodesToPartners(-1);
	}
	return e.validate() === "";
}
function Js(e, t) {
	let { meta: n } = e;
	if (n.macroGroups.length === 0) return !1;
	let r = Ks(e, t), i = n.unitsOf[r].length;
	if (i < 2) return !1;
	let a = t.int(i), o = n.unitAdj.get(r)?.[a] ?? [], s, c = 0;
	if (o.length > 0 && t.int(10) < 7) {
		let e = o[t.int(o.length)];
		s = e.to, c = e.flowDir;
	} else s = t.int(i - 1), s >= a && s++;
	let l;
	return l = c > 0 && t.int(4) < 3 ? t.int(2) === 0 ? 2 : 3 : c < 0 && t.int(4) < 3 ? t.int(2) === 0 ? 0 : 1 : t.int(4), Hs(e, r, a, s, l) && e.validate(r) === "";
}
function Ys(e, t) {
	let { meta: n } = e;
	if (n.macroGroups.length === 0) return !1;
	let r = Ks(e, t), i = n.unitsOf[r], a = i.length;
	if (a < 2) return !1;
	let o = t.int(a), s = t.int(a - 1);
	s >= o && s++;
	let c = i[o], l = i[s], u = Cs(e, c), d = Cs(e, l);
	return e.shiftLeaves(c.leaves, d.c0 - u.c0, d.r0 - u.r0), e.shiftLeaves(l.leaves, u.c0 - d.c0, u.r0 - d.r0), e.legalizeFrom(r, o, s) ? e.validate(r) === "" : !1;
}
function Xs(e, t) {
	let { meta: n } = e;
	if (n.leafGroups.length === 0) return !1;
	let r = n.leafGroups[t.int(n.leafGroups.length)], i = n.coreKids[r].length, a = e.c1[r] - e.c0[r] + 1, o = e.r1[r] - e.r0[r] + 1, s = t.int(4), c, l = 0;
	return s === 0 ? (c = +(a >= o), l = 1 + t.int(Math.min(i, Math.max(2, Math.ceil(Math.sqrt(i)) + 1)))) : s === 1 ? (c = 0, l = i) : s === 2 ? (c = a >= o ? 0 : 1, l = 0) : (c = t.int(2) === 0 ? 0 : 1, l = 1 + t.int(i)), Ss(e, r, c, l) ? (e.alignNodesToPartners(r), e.validate(r) === "") : !1;
}
function Zs(e, t) {
	let { meta: n } = e;
	if (n.macroGroups.length === 0) return !1;
	let r = Ks(e, t), i = n.unitsOf[r], a = t.int(i.length), o = i[a], s = Cs(e, o), c = (s.c0 + s.c1) * .5, l = (s.r0 + s.r1) * .5, u = 0, d = 0, f = 0, p = o.members;
	for (let t = 0; t < o.leaves.length; t++) {
		let r = o.leaves[t], i = n.edgesOfBox[r];
		for (let t = 0; t < i.length; t++) {
			let a = n.m.edges[i[t]], o = a.u === r ? a.v : a.u, s = !1;
			for (let e = 0; e < p.length; e++) if (Vo(n.m, o, p[e])) {
				s = !0;
				break;
			}
			if (s) continue;
			let c = a.kind === 0 ? 2 : 1;
			u += c * ((e.c0[o] + e.c1[o]) * .5), d += c * ((e.r0[o] + e.r1[o]) * .5), f += c;
		}
	}
	if (f === 0) return !1;
	let m = u / f, h = d / f, g = m > c + .5 ? 1 : m < c - .5 ? -1 : 0, _ = h > l + .5 ? 1 : h < l - .5 ? -1 : 0;
	if (g === 0 && _ === 0) return !1;
	let v = t.int(2) === 0 ? g : 0, y = v === 0 || t.int(2) === 0 ? _ : 0;
	return v === 0 && y === 0 || (e.shiftLeaves(o.leaves, v, y), !e.legalizeFrom(r, a, -1)) ? !1 : e.validate(r) === "";
}
function Qs(e, t) {
	let { meta: n } = e;
	if (n.movablePins.length === 0) return !1;
	let r = n.movablePins[t.int(n.movablePins.length)], i = (e.side[r] + 1 + t.int(3)) % 4;
	e.side[r] = i;
	let a = n.m.parent[r];
	return e.alignPins(a), e.legalizeFrom(a, -1, -1) ? e.validate(a) === "" : !1;
}
function $s(e, t) {
	let { meta: n } = e;
	if (n.leafGroups.length === 0) return !1;
	let r = t.int(3) === 0 ? -1 : n.leafGroups[t.int(n.leafGroups.length)];
	return e.alignNodesToPartners(r) ? e.validate(r) === "" : !1;
}
function ec(e, t, n = -1) {
	let { meta: r } = e;
	if (n >= 0) {
		if (t.int(100) < n && r.macroGroups.length > 0) {
			let n = t.int(38);
			return n < Math.round(($.saCarry ?? 0) * 38 / 38) ? Js(e, t) : n < 24 ? qs(e, t) : n < 34 ? Ys(e, t) : Zs(e, t);
		}
		let i = t.int(62);
		return r.movablePins.length > 0 && i < 4 ? Qs(e, t) : i < 30 && r.movableNodes.length > 0 ? Ws(e, t) : i < 44 && r.movableNodes.length >= 2 ? Gs(e, t) : i < 56 && r.leafGroups.length > 0 ? Xs(e, t) : r.leafGroups.length > 0 ? $s(e, t) : Ws(e, t);
	}
	let i = t.int(100);
	return r.movablePins.length > 0 && i < 4 ? Qs(e, t) : i < 30 && r.movableNodes.length > 0 ? Ws(e, t) : i < 44 && r.movableNodes.length >= 2 ? Gs(e, t) : i < 44 + ($.saCarry ?? 0) && r.macroGroups.length > 0 ? Js(e, t) : i < 68 && r.macroGroups.length > 0 ? qs(e, t) : i < 78 && r.macroGroups.length > 0 ? Ys(e, t) : i < 90 && r.leafGroups.length > 0 ? Xs(e, t) : i < 96 && r.leafGroups.length > 0 ? $s(e, t) : r.macroGroups.length > 0 ? Zs(e, t) : Ws(e, t);
}
// src/layout/flow/cellJudge.ts
var tc = 212, nc = $.wCross ?? .35, rc = $.wShared ?? .15, ic = $.wZone ?? .95, ac = $.wBend ?? .46, oc = $.wLen ?? .05, sc = $.wLong ?? .27, cc = $.wAgainst ?? .45, lc = $.wTurn ?? .19, uc = $.corner ?? 1.4, dc = $.gX ?? 44, fc = $.gY ?? 24, pc = $.gBX ?? 56, mc = $.gBY ?? 52, hc = $.gBX2 ?? 16, gc = $.gBY2 ?? 28, _c = $.wHit ?? .7, vc = .02, yc = $.wInOut ?? .02, bc = $.wCrowd ?? .02, xc = 12, Sc = 5, Cc = .3, wc = .25, Tc = .5, Ec = .3, Dc = .5, Oc = { cells: 0 };
function kc(e, t) {
	return e.unstacked - t.unstacked || e.astray - t.astray || e.cost - t.cost;
}
function Ac(e, t) {
	return e < 0 ? 0 : e > 0 ? 1 : t < 0 ? 2 : 3;
}
function jc(e) {
	return e ^ 1;
}
function Mc(e) {
	if (e) return e;
	let t = $.cjMode;
	return t === "sym" || t === "t4" || t === "vanilla" ? t : "vanilla";
}
var Nc = class e {
	mode;
	symCorner;
	t4SyncEvery;
	meta;
	E;
	n;
	stepPxX;
	stepPxY;
	lineU;
	lineV;
	lineSrc;
	lineDst;
	lineFlow;
	lineWorkFlow;
	lineIsWork;
	lineLca;
	lineFan;
	lineLeafEnds;
	parentOf;
	workU;
	workV;
	nWork;
	incStart;
	incList;
	nz;
	zoneBoxes;
	capCells = 0;
	capLat = 0;
	leafGrid = /* @__PURE__ */ new Int32Array();
	latOwner = /* @__PURE__ */ new Int32Array();
	baseLatOwner = /* @__PURE__ */ new Int32Array();
	hHead = /* @__PURE__ */ new Int32Array();
	vHead = /* @__PURE__ */ new Int32Array();
	hcHead = /* @__PURE__ */ new Int32Array();
	vcHead = /* @__PURE__ */ new Int32Array();
	borderX = /* @__PURE__ */ new Int32Array(64);
	borderY = /* @__PURE__ */ new Int32Array(64);
	colX = /* @__PURE__ */ new Float64Array(64);
	rowY = /* @__PURE__ */ new Float64Array(64);
	edgeX = /* @__PURE__ */ new Uint8Array();
	edgeY = /* @__PURE__ */ new Uint8Array();
	edgeW = 0;
	sizedC = -1;
	sizedR = -1;
	sizedSpans;
	poolCap = 8192;
	poolEdge = /* @__PURE__ */ new Int32Array(8192);
	poolCell = /* @__PURE__ */ new Int32Array(8192);
	poolVert = /* @__PURE__ */ new Uint8Array(8192);
	poolPrev = /* @__PURE__ */ new Int32Array(8192);
	poolNext = /* @__PURE__ */ new Int32Array(8192);
	poolFree = /* @__PURE__ */ new Int32Array(8192);
	poolEdgeNext = /* @__PURE__ */ new Int32Array(8192);
	freeTop = 0;
	edgeSlotHead;
	edgeOrder;
	edgeRank;
	edgeSpan;
	wayPts;
	waySegs;
	wayOutFace;
	wayInFace;
	wayCost;
	totSelfCost = 0;
	totCrossInt = 0;
	totCrossCorner = 0;
	totSharedInt = 0;
	totSharedCorner = 0;
	savedTotSelf = 0;
	savedTotCrossInt = 0;
	savedTotCrossCorner = 0;
	savedTotSharedInt = 0;
	savedTotSharedCorner = 0;
	remEdgeCost;
	reInsertedCount = 0;
	remFloorSum = 0;
	faceIn;
	faceOut;
	faceFlowIn;
	faceFlowOut;
	candPts = /* @__PURE__ */ new Int32Array(8);
	bestPts = /* @__PURE__ */ new Int32Array(8);
	zoneMark;
	zoneStamp = 1;
	edgeAncMark;
	ancStamp = 1;
	crossMark;
	crossKind;
	crossStamp = 1;
	_leBestCost = 0;
	_leBestSelf = 0;
	_leBestSegs = 1;
	_leMyRank = 0;
	_leU = 0;
	_leV = 0;
	_leIsFlow = !1;
	_leSrcTrunk = 0;
	_leDstTrunk = 0;
	_leAncMark = 0;
	_lastSelfCost = 0;
	_lastCrossInt = 0;
	_lastCrossCorner = 0;
	_lastSharedInt = 0;
	_lastSharedCorner = 0;
	_leBestCrossInt = 0;
	_leBestCrossCorner = 0;
	_leBestSharedInt = 0;
	_leBestSharedCorner = 0;
	colSeen = /* @__PURE__ */ new Int32Array(256);
	rowSeen = /* @__PURE__ */ new Int32Array(256);
	shapeStamp = 1;
	downArr;
	sideArr;
	boxList;
	branchXs;
	branchYs;
	branchKept;
	branchBefore;
	branchLast;
	branchTold;
	branchMost;
	fanVals = /* @__PURE__ */ new Int32Array(64);
	fanKeep0;
	fanKeep1;
	baseCost;
	baseFloor;
	trialFloor;
	floorMark;
	floorStamp = 1;
	modFloorK;
	modFloorCnt = 0;
	floorMode = 0;
	trialFloorNeedsSync = !1;
	baseFloorSum = 0;
	trialFloorSum = 0;
	limitHard = 1e400;
	limitSoft = 1e400;
	guess = 0;
	floorNow = 0;
	cut = !1;
	told;
	hasBase = !1;
	baseC = 0;
	baseR = 0;
	baseLW = 0;
	baseLH = 0;
	originC = 0;
	originR = 0;
	baseOriginC = 0;
	baseOriginR = 0;
	baseLeafCol;
	baseLeafRow;
	baseGroupSpan;
	baseTotalWayCost = 0;
	commitsSinceSync = 0;
	dirtyMark;
	dirtyStamp = 1;
	dirtyList;
	movedLeaf;
	movedList;
	movedTrialCell;
	movedBaseCell;
	movedCountLast = 0;
	_incGroupChanged = !1;
	_zMinX = 0;
	_zMaxX = 0;
	_zMinY = 0;
	_zMaxY = 0;
	oldCellsBuf = /* @__PURE__ */ new Int32Array(256);
	oldVertBuf = /* @__PURE__ */ new Uint8Array(256);
	_sampDC = /* @__PURE__ */ new Int32Array(9);
	_sampDR = /* @__PURE__ */ new Int32Array(9);
	undoEdges;
	undoCount = 0;
	savedPts;
	savedSegs;
	savedOutFace;
	savedInFace;
	savedCost;
	savedRank;
	savedSpan;
	savedOrder;
	savedTotalWayCost = 0;
	trialActive = !1;
	trialWasFull = !1;
	scratchAlt;
	strideLW = 0;
	strideLH = 0;
	curC = 0;
	curR = 0;
	gridCols = 0;
	gridRows = 0;
	curLW = 0;
	curLH = 0;
	curTotW = 0;
	curTotH = 0;
	eux = 0;
	euy = 0;
	evx = 0;
	evy = 0;
	_rulesOut = {
		unstacked: 0,
		astray: 0
	};
	_toldOut = {
		unstacked: 0,
		astray: 0,
		shapeCost: 0
	};
	evalCount = 0;
	fullEvalCount = 0;
	incEvalCount = 0;
	cutAtOnce = 0;
	cutLaying = 0;
	relaidEdgesTotal = 0;
	constructor(e, t) {
		this.mode = Mc(t), this.symCorner = ($.symCorner ?? 1) !== 0, this.t4SyncEvery = Math.max(1, $.t4Sync ?? 64), this.meta = e, this.n = e.n, this.E = e.activeEdges.length;
		let n = (t) => e.m.edges[t];
		this.lineU = Int32Array.from({ length: this.E }, (t, r) => n(e.activeEdges[r]).u), this.lineV = Int32Array.from({ length: this.E }, (t, r) => n(e.activeEdges[r]).v), this.lineSrc = Int32Array.from({ length: this.E }, (t, n) => e.edgeSrcTrunk[e.activeEdges[n]]), this.lineDst = Int32Array.from({ length: this.E }, (t, n) => e.edgeDstTrunk[e.activeEdges[n]]), this.lineFlow = Uint8Array.from({ length: this.E }, (t, r) => +(n(e.activeEdges[r]).kind === 0)), this.lineWorkFlow = Uint8Array.from({ length: this.E }, (t, r) => {
			let i = n(e.activeEdges[r]);
			return i.kind === 0 && i.work ? 1 : 0;
		}), this.lineIsWork = Uint8Array.from({ length: this.E }, (t, n) => e.edgeIsWork[e.activeEdges[n]]), this.lineLca = Int32Array.from({ length: this.E }, (t, r) => n(e.activeEdges[r]).lca), this.lineFan = Int32Array.from({ length: this.E }, (t, n) => e.edgeFan[e.activeEdges[n]]), this.lineLeafEnds = Uint8Array.from({ length: this.E }, (t, r) => {
			let i = n(e.activeEdges[r]);
			return +(!e.m.isGroup[i.u] && !e.m.isGroup[i.v]);
		}), this.parentOf = Int32Array.from(e.m.parent);
		let r = [];
		for (let e = 0; e < this.E; e++) this.lineIsWork[e] && r.push(e);
		this.workU = Int32Array.from(r, (e) => this.lineU[e]), this.workV = Int32Array.from(r, (e) => this.lineV[e]), this.nWork = r.length;
		let i = Array.from({ length: this.n }, () => []);
		for (let e = 0; e < this.E; e++) i[this.lineU[e]].push(e), i[this.lineV[e]].push(e);
		this.incStart = new Int32Array(this.n + 1);
		let a = 0;
		for (let e = 0; e < this.n; e++) this.incStart[e] = a, a += i[e].length;
		this.incStart[this.n] = a, this.incList = new Int32Array(a);
		for (let e = 0; e < this.n; e++) {
			let t = i[e], n = this.incStart[e];
			for (let e = 0; e < t.length; e++) this.incList[n + e] = t[e];
		}
		let o = e.groupsShallow;
		this.nz = Math.max(0, o.length - 1), this.zoneBoxes = new Int32Array(this.nz);
		for (let e = 0; e < this.nz; e++) this.zoneBoxes[e] = o[e + 1];
		let s = o.length > 1;
		this.stepPxX = (Dr + (s ? 62 : 36)) * .5, this.stepPxY = (Or + (s ? 72 : 22)) * .5, this.sizedSpans = new Int32Array(4 * o.length).fill(-1), this.edgeOrder = new Int32Array(this.E), this.edgeRank = new Int32Array(this.E), this.edgeSpan = new Int32Array(this.E);
		for (let e = 0; e < this.E; e++) this.edgeOrder[e] = e, this.edgeRank[e] = e;
		this.wayPts = new Int32Array(this.E * 8), this.waySegs = new Int8Array(this.E), this.wayOutFace = new Int8Array(this.E).fill(-1), this.wayInFace = new Int8Array(this.E).fill(-1), this.wayCost = new Float64Array(this.E), this.edgeSlotHead = new Int32Array(this.E).fill(-1), this.remEdgeCost = new Float64Array(this.E), this.baseCost = new Float64Array(this.E), this.baseFloor = new Float64Array(this.E), this.trialFloor = new Float64Array(this.E), this.floorMark = new Int32Array(this.E), this.modFloorK = new Int32Array(this.E), this.faceIn = new Int32Array(this.n * 4), this.faceOut = new Int32Array(this.n * 4), this.faceFlowIn = new Int32Array(this.n * 4), this.faceFlowOut = new Int32Array(this.n * 4), this.zoneMark = new Int32Array(this.n), this.edgeAncMark = new Int32Array(this.n), this.crossMark = new Int32Array(this.E), this.crossKind = new Uint8Array(this.E), this.downArr = new Int32Array(this.n), this.sideArr = new Int32Array(this.n), this.boxList = new Int32Array(this.n);
		let c = e.branchFrom.length;
		this.branchXs = new Float64Array(c), this.branchYs = new Float64Array(c), this.branchKept = new Int32Array(c), this.branchBefore = new Int32Array(c), this.branchLast = new Int32Array(e.branchWays), this.branchTold = new Int32Array(e.branchWays), this.branchMost = new Int32Array(e.branchWays), this.fanKeep0 = new Int32Array(e.fans.length).fill(-1), this.fanKeep1 = new Int32Array(e.fans.length).fill(-1), this.baseLeafCol = new Int32Array(this.n), this.baseLeafRow = new Int32Array(this.n), this.baseGroupSpan = new Int32Array(4 * this.nz).fill(-1), this.dirtyMark = new Int32Array(this.E), this.dirtyList = new Int32Array(this.E), this.movedLeaf = new Uint8Array(this.n), this.movedList = new Int32Array(this.n), this.movedTrialCell = new Int32Array(this.n), this.movedBaseCell = new Int32Array(this.n), this.undoEdges = new Int32Array(this.E), this.savedPts = new Int32Array(this.E * 8), this.savedSegs = new Int8Array(this.E), this.savedOutFace = new Int8Array(this.E), this.savedInFace = new Int8Array(this.E), this.savedCost = new Float64Array(this.E), this.savedRank = new Int32Array(this.E), this.savedSpan = new Int32Array(this.E), this.savedOrder = new Int32Array(this.E), this.resetPool();
	}
	resetPool() {
		this.freeTop = this.poolCap;
		for (let e = 0; e < this.poolCap; e++) this.poolFree[e] = this.poolCap - 1 - e;
	}
	growPool() {
		let e = this.poolCap, t = e * 2, n = (e) => {
			let n = new Int32Array(t);
			return n.set(e), n;
		}, r = (e) => {
			let n = new Uint8Array(t);
			return n.set(e), n;
		};
		this.poolEdge = n(this.poolEdge), this.poolCell = n(this.poolCell), this.poolVert = r(this.poolVert), this.poolPrev = n(this.poolPrev), this.poolNext = n(this.poolNext), this.poolEdgeNext = n(this.poolEdgeNext);
		let i = new Int32Array(t);
		i.set(this.poolFree);
		for (let n = e; n < t; n++) i[this.freeTop++] = n;
		this.poolFree = i, this.poolCap = t;
	}
	ensureLattice(e, t, n = !1) {
		let r = this.mode === "vanilla" ? 0 : 6, i = 2 * (e + r) + 1, a = 2 * (t + r) + 1, o = i, s = a;
		n && this.strideLW >= i && this.strideLH >= a ? (o = this.strideLW, s = this.strideLH) : (o = i + 8, s = a + 8, this.strideLW = o, this.strideLH = s);
		let c = this.mode === "vanilla" ? e : o - 1 >> 1, l = this.mode === "vanilla" ? t : s - 1 >> 1, u = c * l;
		u > this.capCells && (this.capCells = Math.max(u, this.capCells * 2, 512), this.leafGrid = new Int32Array(this.capCells));
		let d = o * s;
		if (d > this.capLat && (this.capLat = Math.max(d, this.capLat * 2, 2048), this.latOwner = new Int32Array(this.capLat), this.baseLatOwner = new Int32Array(this.capLat), this.hHead = new Int32Array(this.capLat).fill(-1), this.vHead = new Int32Array(this.capLat).fill(-1), this.mode === "sym" && this.symCorner && (this.hcHead = new Int32Array(this.capLat).fill(-1), this.vcHead = new Int32Array(this.capLat).fill(-1))), e + 2 > this.borderX.length) {
			let t = Math.max(e + 2, this.borderX.length * 2);
			this.borderX = new Int32Array(t), this.colX = new Float64Array(t);
		}
		if (t + 2 > this.borderY.length) {
			let e = Math.max(t + 2, this.borderY.length * 2);
			this.borderY = new Int32Array(e), this.rowY = new Float64Array(e);
		}
		this.curC = e, this.curR = t, this.gridCols = c, this.gridRows = l, this.curLW = o, this.curLH = s;
	}
	clearBorders(e, t) {
		let n = e + 1, r = n * (t + 1);
		this.edgeX.length < r ? (this.edgeX = new Uint8Array(r * 2), this.edgeY = new Uint8Array(r * 2)) : (this.edgeX.fill(0, 0, r), this.edgeY.fill(0, 0, r)), this.edgeW = n;
	}
	addBorders(e, t, n, r) {
		let { edgeX: i, edgeY: a, edgeW: o, borderX: s, borderY: c } = this, l = s[e], u = s[t + 1];
		for (let a = n, s = n * o; a <= r; a++, s += o) {
			let n = ++i[s + e];
			n > l && (l = n);
			let r = ++i[s + t + 1];
			r > u && (u = r);
		}
		s[e] = l, s[t + 1] = u;
		let d = c[n], f = c[r + 1], p = n * o, m = (r + 1) * o;
		for (let n = e; n <= t; n++) {
			let e = ++a[p + n];
			e > d && (d = e);
			let t = ++a[m + n];
			t > f && (f = t);
		}
		c[n] = d, c[r + 1] = f;
	}
	zonesStand(e, t, n) {
		let { groupsShallow: r } = this.meta, { c0: i, c1: a, r0: o, r1: s } = e, c = this.sizedSpans, l = t === this.sizedC && n === this.sizedR;
		for (let e = 1, t = 0; e < r.length; e++, t += 4) {
			let n = r[e], u = i[n], d = a[n], f = o[n], p = s[n];
			(c[t] !== u || c[t + 1] !== d || c[t + 2] !== f || c[t + 3] !== p) && (l = !1, c[t] = u, c[t + 1] = d, c[t + 2] = f, c[t + 3] = p);
		}
		return this.sizedC = t, this.sizedR = n, l;
	}
	sizeUp(e) {
		let t = Math.max(1, e.cols), n = Math.max(1, e.rows);
		if (this.zonesStand(e, t, n)) return;
		if (t + 2 > this.borderX.length) {
			let e = Math.max(t + 2, this.borderX.length * 2);
			this.borderX = new Int32Array(e), this.colX = new Float64Array(e);
		}
		if (n + 2 > this.borderY.length) {
			let e = Math.max(n + 2, this.borderY.length * 2);
			this.borderY = new Int32Array(e), this.rowY = new Float64Array(e);
		}
		let { groupsShallow: r } = this.meta, { c0: i, c1: a, r0: o, r1: s } = e, { borderX: c, borderY: l, colX: u, rowY: d } = this;
		c.fill(0, 0, t + 1), l.fill(0, 0, n + 1), this.clearBorders(t, n);
		for (let e = 1; e < r.length; e++) {
			let t = r[e], n = i[t], c = a[t], l = o[t], u = s[t];
			c < n || u < l || this.addBorders(n, c, l, u);
		}
		u[0] = c[0] * 18;
		for (let e = 1; e < t; e++) {
			let t = c[e];
			u[e] = u[e - 1] + Dr + (t > 0 ? pc + (t - 1) * hc : dc);
		}
		d[0] = l[0] * 32;
		for (let e = 1; e < n; e++) {
			let t = l[e];
			d[e] = d[e - 1] + Or + (t > 0 ? mc + (t - 1) * gc : fc);
		}
		this.curTotW = u[t - 1] + Dr + c[t] * 18, this.curTotH = d[n - 1] + Or + l[n] * 16;
	}
	buildGeometry(e, t = !1, n = !1) {
		let r = Math.max(1, e.cols), i = Math.max(1, e.rows);
		this.ensureLattice(r, i, t), t || (this.mode === "vanilla" ? (this.originC = 0, this.originR = 0) : (this.originC = -3, this.originR = -3));
		let { leaves: a, groupsShallow: o } = this.meta, { col: s, row: c, c0: l, c1: u, r0: d, r1: f } = e, p = this.curLW, m = this.curLH, h = this.gridCols, g = this.gridRows, _ = this.originC, v = this.originR;
		this.leafGrid.fill(-1, 0, h * g);
		for (let e = 0; e < a.length; e++) {
			let t = a[e];
			this.leafGrid[(c[t] - v) * h + (s[t] - _)] = t;
		}
		this.latOwner.fill(0, 0, p * m);
		for (let e = 1; e < o.length; e++) {
			let t = o[e], n = l[t], r = u[t], i = d[t], a = f[t];
			if (r < n || a < i) continue;
			let s = 2 * (n - _) + 1, c = 2 * (r - _) + 1, m = 2 * (i - v) + 1, h = 2 * (a - v) + 1;
			for (let e = m; e <= h; e++) {
				let n = e * p;
				for (let e = s; e <= c; e++) this.latOwner[n + e] = t;
			}
		}
		n || this.sizeUp(e);
	}
	edgeEndpoints(e, t) {
		let n = this.lineU[t], r = this.lineV[t], i = this.originC * 2, a = this.originR * 2, o = e.c0[n] + e.c1[n], s = e.r0[n] + e.r1[n], c = e.c0[r] + e.c1[r], l = e.r0[r] + e.r1[r];
		this.eux = (o | 1) + ((o & 1) << 1) - i, this.euy = (s | 1) + ((s & 1) << 1) - a, this.evx = (c | 1) + ((c & 1) << 1) - i, this.evy = (l | 1) + ((l & 1) << 1) - a;
	}
	edgeFloor(e, t) {
		let n = this.lineU[t], r = this.lineV[t], i = (e.c0[r] + e.c1[r] + 1 & -2) - (e.c0[n] + e.c1[n] + 1 & -2), a = (e.r0[r] + e.r1[r] + 1 & -2) - (e.r0[n] + e.r1[n] + 1 & -2), o = (i < 0 ? -i : i) * (this.stepPxX / tc), s = (a < 0 ? -a : a) * (this.stepPxY / tc), c = o + s, l = (this.mode === "sym" ? oc : oc - .05) * c;
		return c > 3 && (l += sc * (c - 3)), this.lineFlow[t] && (i < 0 && (l += cc * o), a < 0 && (l += cc * s)), i !== 0 && a !== 0 && (l += ac), l;
	}
	floors(e, t) {
		let n = 0, { lineU: r, lineV: i, lineFlow: a } = this, { c0: o, c1: s, r0: c, r1: l } = e, u = this.stepPxX / tc, d = this.stepPxY / tc, f = this.mode === "sym" ? oc : oc - .05;
		for (let e = 0; e < this.E; e++) {
			let p = r[e], m = i[e], h = (o[m] + s[m] + 1 & -2) - (o[p] + s[p] + 1 & -2), g = (c[m] + l[m] + 1 & -2) - (c[p] + l[p] + 1 & -2), _ = (h < 0 ? -h : h) * u, v = (g < 0 ? -g : g) * d, y = _ + v, b = f * y;
			y > 3 && (b += sc * (y - 3)), a[e] && (h < 0 && (b += cc * _), g < 0 && (b += cc * v)), h !== 0 && g !== 0 && (b += ac), t[e] = b, n += b;
		}
		return n;
	}
	computeTrialFloors(e) {
		if (this.mode !== "vanilla" && this.hasBase) {
			let { leaves: t } = this.meta, n = 0;
			for (let r = 0; r < t.length; r++) {
				let i = t[r];
				if ((e.col[i] !== this.baseLeafCol[i] || e.row[i] !== this.baseLeafRow[i]) && (this.movedList[n++] = i, n > 8)) break;
			}
			if (n === 0) return this.trialFloorNeedsSync &&= (this.trialFloor.set(this.baseFloor), !1), this.modFloorCnt = 0, this.floorMode = 1, this.trialFloorSum = this.baseFloorSum, this.trialFloorSum;
			if (n <= 8) {
				this.trialFloorNeedsSync &&= (this.trialFloor.set(this.baseFloor), !1);
				let t = ++this.floorStamp, r = this.baseFloorSum, i = 0, { parentOf: a, incStart: o, incList: s, floorMark: c, baseFloor: l, trialFloor: u, modFloorK: d } = this;
				for (let f = 0; f < n; f++) for (let n = this.movedList[f]; n > 0; n = a[n]) {
					let a = o[n + 1];
					for (let f = o[n]; f < a; f++) {
						let n = s[f];
						if (c[n] === t) continue;
						c[n] = t;
						let a = this.edgeFloor(e, n);
						r += a - l[n], u[n] = a, d[i++] = n;
					}
				}
				return this.modFloorCnt = i, this.floorMode = 1, this.trialFloorSum = r, r;
			}
		}
		return this.trialFloorSum = this.floors(e, this.trialFloor), this.floorMode = 2, this.trialFloorSum;
	}
	undoTrialFloors() {
		if (this.floorMode === 1) {
			let { modFloorK: e, trialFloor: t, baseFloor: n } = this;
			for (let r = 0; r < this.modFloorCnt; r++) {
				let i = e[r];
				t[i] = n[i];
			}
			this.modFloorCnt = 0, this.floorMode = 0;
		} else this.floorMode === 2 && (this.trialFloorNeedsSync = !0, this.floorMode = 0);
	}
	commitTrialFloors(e) {
		if (this.floorMode === 1) {
			let { modFloorK: e, trialFloor: t, baseFloor: n } = this;
			for (let r = 0; r < this.modFloorCnt; r++) {
				let i = e[r];
				n[i] = t[i];
			}
			this.baseFloorSum = this.trialFloorSum, this.modFloorCnt = 0, this.floorMode = 0;
		} else this.floorMode === 2 ? (this.baseFloor.set(this.trialFloor), this.baseFloorSum = this.trialFloorSum, this.trialFloorNeedsSync = !1, this.floorMode = 0) : (this.baseFloorSum = this.floors(e, this.baseFloor), this.trialFloor.set(this.baseFloor), this.trialFloorNeedsSync = !1);
	}
	rulesOf(e) {
		let { alikePairs: t, ahead: n } = this.meta, { c0: r, c1: i, r0: a, r1: o } = e, s = 0;
		for (let e = 0; e < t.length; e++) {
			let n = t[e], c = n[0], l = n[1];
			(o[c] >= a[l] || r[c] !== r[l] || i[c] !== i[l]) && s++;
		}
		let c = 0;
		if (n > 0) {
			let e = this.workU, t = this.workV, n = this.nWork;
			for (let s = 0; s < n; s++) {
				let n = e[s], l = t[s];
				a[l] > o[n] || (i[l] < r[n] || r[l] <= i[n] && o[l] < a[n]) && c++;
			}
		}
		return this._rulesOut.unstacked = s, this._rulesOut.astray = c, this._rulesOut;
	}
	shapeLowerBound() {
		let { fitW: e, fitH: t } = this.meta, n = this.curTotW / e, r = this.curTotH / t, i = Math.max(.5, r, n < 1 ? 1 - .5 * (1 - n) / .30000000000000004 : n), a = this.curTotW * this.curTotH / (e * t);
		return xc * (i - 1) + Sc * a;
	}
	computeShapeAndRules(e, t) {
		let { meta: n, colX: r, rowY: i } = this, { m: a, leaves: o, softTwinPairs: s, fitW: c, fitH: l } = n, { col: u, row: d, c0: f, c1: p, r0: m, r1: h } = e, g = t ?? this.rulesOf(e), _ = this.curTotW / c, v = this.curTotH / l, y = Math.max(.5, v, _ < 1 ? 1 - .5 * (1 - _) / .30000000000000004 : _), b = this.curTotW * this.curTotH / (c * l), x = ++this.shapeStamp, S = 0, C = this.colSeen, w = this.rowSeen;
		for (let e = 0; e < o.length; e++) {
			let t = o[e];
			if (a.isGroup[t] || a.phantom[t]) continue;
			let n = u[t], r = d[t];
			C[n] !== x && (C[n] = x, S++), w[r] !== x && (w[r] = x, S++);
		}
		let { branchFrom: T, branchTo: E, branchWays: D } = n, O = 0;
		if (D > 0) {
			this.branchLast.fill(-1), this.branchTold.fill(0), this.branchMost.fill(0);
			for (let e = 0; e < T.length; e++) {
				let t = E[e], n = T[e], r = (f[t] + p[t]) * .5, i = (m[t] + h[t]) * .5, a = 1;
				for (let e = this.branchLast[n]; e >= 0; e = this.branchBefore[e]) {
					let t = i - this.branchYs[e];
					(Math.abs(t) > .01 ? t > 0 : r >= this.branchXs[e]) && this.branchKept[e] + 1 > a && (a = this.branchKept[e] + 1);
				}
				this.branchBefore[e] = this.branchLast[n], this.branchLast[n] = e, this.branchXs[e] = r, this.branchYs[e] = i, this.branchKept[e] = a, this.branchTold[n] = this.branchTold[n] + 1, a > this.branchMost[n] && (this.branchMost[n] = a);
			}
			for (let e = 0; e < D; e++) O += this.branchTold[e] - this.branchMost[e];
		}
		let k = this.fanVals, A = (e, t) => {
			let n = e.length;
			if (n <= 1) return 1;
			for (let r = 0; r < n; r++) {
				let n = e[r];
				k[r] = t ? m[n] + h[n] : f[n] + p[n];
			}
			for (let e = 1; e < n; e++) {
				let t = k[e], n = e - 1;
				for (; n >= 0 && k[n] > t;) k[n + 1] = k[n], n--;
				k[n + 1] = t;
			}
			let r = 1;
			for (let e = 1; e < n; e++) k[e] !== k[e - 1] && r++;
			return r;
		}, j = 0, { fans: M } = n;
		for (let e = 0; e < M.length; e++) {
			let t = M[e], n = Math.min(A(t.aside, !1), A(t.aside, !0)), r = Math.min(A(t.to, !1), A(t.to, !0)), i = n < r ? t.aside : t.to, a = n < r ? n : r;
			if (j += a - 1, a <= 1) {
				let n = (f[t.from] + p[t.from]) * .5, r = (m[t.from] + h[t.from]) * .5, a = -1, o = 1e400;
				for (let e = 0; e < i.length; e++) {
					let t = i[e], s = Math.abs((f[t] + p[t]) * .5 - n) + Math.abs((m[t] + h[t]) * .5 - r);
					s < o && (o = s, a = t);
				}
				this.fanKeep0[e] = a;
				let s = -1;
				if (t.to.length > i.length) for (let e = 0; e < t.to.length; e++) {
					let n = t.to[e], r = !1;
					for (let e = 0; e < i.length; e++) if (i[e] === n) {
						r = !0;
						break;
					}
					if (!r) {
						s = n;
						break;
					}
				}
				this.fanKeep1[e] = s;
			} else this.fanKeep0[e] = -2, this.fanKeep1[e] = -2;
		}
		let N = 0, P = 0, { downArr: F, sideArr: I, boxList: L, lineU: R, lineV: z, lineWorkFlow: B, lineLeafEnds: V, lineLca: H, lineFan: U, fanKeep0: W, fanKeep1: G } = this;
		for (let e = 0; e < this.E; e++) {
			if (!B[e] || !V[e]) continue;
			let t = R[e], n = z[e], a = U[e];
			if (a >= 0) {
				let e = W[a];
				if (e >= -1 && n !== e && n !== G[a]) continue;
			}
			let o = r[u[t]], s = i[d[t]], c = r[u[n]], l = i[d[n]], f = Math.abs(c - o);
			if (s - l > f) {
				N++;
				continue;
			}
			let p = H[e];
			F[p] === 0 && I[p] === 0 && (L[P++] = p), l - s > f ? F[p] = F[p] + 1 : I[p] = I[p] + 1;
		}
		for (let e = 0; e < P; e++) {
			let t = L[e];
			N += Math.min(F[t], I[t] + 1), F[t] = 0, I[t] = 0;
		}
		let { reachStarts: K, reachTargets: q } = n;
		for (let e = 0; e < K.length; e++) {
			let t = d[K[e]], n = t, r = q[e];
			for (let e = 0; e < r.length; e++) {
				let t = d[r[e]];
				t < n && (n = t);
			}
			t > n && (N += t - n);
		}
		let { asksWork: J } = n;
		for (let e = 0; e < J.length; e++) {
			let t = J[e];
			h[t.to] < m[t.from] && (N += t.lines);
		}
		let ee = 0;
		for (let e = 0; e < s.length; e++) {
			let t = s[e], n = f[t.a], r = m[t.a], i = f[t.b], a = m[t.b], o = p[t.a] - n === p[t.b] - i;
			if (o) for (let e = 0; e < t.parts.length; e++) {
				let s = t.parts[e], c = s[0], l = s[1];
				if (f[c] - n !== f[l] - i || m[c] - r !== m[l] - a || p[c] - f[c] !== p[l] - f[l]) {
					o = !1;
					break;
				}
			}
			o || ee++;
		}
		return this._toldOut.unstacked = g.unstacked, this._toldOut.astray = g.astray, this._toldOut.shapeCost = xc * (y - 1) + Sc * b + Cc * S + wc * O + Tc * j + Ec * N + Dc * ee, this._toldOut;
	}
	foresee(e, t) {
		return this.sizeUp(e), this.computeTrialFloors(e), this.computeShapeAndRules(e, t);
	}
	weighSA(e, t, n, r, i, a) {
		let o = this.rulesOf(e);
		this.sizeUp(e);
		let s = this.computeTrialFloors(e), c = this.baseTotalWayCost + s - this.baseFloorSum + i, l = this.shapeLowerBound(), u = t + n - r * o.astray - 100 * o.unstacked - l;
		if (s > u + 1e-6 || c > u + a) {
			this.cutAtOnce++, this.undoTrialFloors();
			return;
		}
		let d = this.computeShapeAndRules(e, o), f = t + n - r * d.astray - 100 * d.unstacked - d.shapeCost;
		return this.weighPrepared(e, d, f, s, c, a);
	}
	weighPart(e, t, n, r, i, a, o, s) {
		let c = this.rulesOf(e);
		if (!i && (c.unstacked > t || c.unstacked === t && c.astray > n)) return;
		this.sizeUp(e);
		let l = this.computeTrialFloors(e), u = this.baseTotalWayCost + l - this.baseFloorSum + o, d = 1e400;
		if (i ? d = r + 12 * n + 100 * t - a - 12 * c.astray - 100 * c.unstacked - this.shapeLowerBound() : c.unstacked === t && c.astray === n && (d = r - a - this.shapeLowerBound()), l > d + 1e-6 || u > d + s) {
			this.cutAtOnce++, this.undoTrialFloors();
			return;
		}
		let f = this.computeShapeAndRules(e, c), p = 1e400;
		return i ? p = r + 12 * n + 100 * t - a - 12 * f.astray - 100 * f.unstacked - f.shapeCost : f.unstacked === t && f.astray === n && (p = r - a - f.shapeCost), this.weighPrepared(e, f, p, l, u, s);
	}
	weigh(e, t, n, r, i) {
		let a = this.trialFloorSum, o = this.baseTotalWayCost + a - this.baseFloorSum + r;
		return this.weighPrepared(e, t, n, a, o, i);
	}
	weighPrepared(e, t, n, r, i, a) {
		let o = n + 1e-6, s = n + a;
		if (r > o || i > s) {
			this.cutAtOnce++, this.undoTrialFloors();
			return;
		}
		this.limitHard = o, this.limitSoft = s, this.guess = i, this.floorNow = r, this.told = t, this.cut = !1;
		let c = this.evalTrial(e);
		if (this.told = void 0, this.limitHard = this.limitSoft = 1e400, this.cut) this.cutLaying++;
		else return c;
	}
	insertEdgeRank(e) {
		let t = this.lineU[e], n = this.lineV[e], r = this.lineWorkFlow[e], i = this.waySegs[e], a = e * 8, o = this.curLW, s = this.wayOutFace[e], c = this.wayInFace[e];
		if (s >= 0) {
			let e = t * 4 + s;
			this.faceOut[e] = this.faceOut[e] + 1, r && (this.faceFlowOut[e] = this.faceFlowOut[e] + 1);
		}
		if (c >= 0) {
			let e = n * 4 + c;
			this.faceIn[e] = this.faceIn[e] + 1, r && (this.faceFlowIn[e] = this.faceFlowIn[e] + 1);
		}
		let { wayPts: l, hHead: u, vHead: d } = this, f = -1;
		for (let t = 0; t < i; t++) {
			let n = l[a + t * 2], r = l[a + t * 2 + 1], i = l[a + (t + 1) * 2], s = l[a + (t + 1) * 2 + 1];
			if (r === s) {
				let t = i > n ? i - n : n - i;
				if (t <= 1) continue;
				for (; this.freeTop < t;) this.growPool();
				let a = i > n ? 1 : -1, s = r * o, { poolEdge: c, poolCell: l, poolVert: d, poolPrev: p, poolNext: m, poolEdgeNext: h, poolFree: g } = this;
				for (let r = 1; r < t; r++) {
					let t = s + n + a * r, i = g[--this.freeTop];
					c[i] = e, l[i] = t, d[i] = 0;
					let o = u[t];
					p[i] = -1, m[i] = o, o >= 0 && (p[o] = i), u[t] = i, h[i] = f, f = i;
				}
			} else {
				let t = s > r ? s - r : r - s;
				if (t <= 1) continue;
				for (; this.freeTop < t;) this.growPool();
				let i = s > r ? 1 : -1, { poolEdge: a, poolCell: c, poolVert: l, poolPrev: u, poolNext: p, poolEdgeNext: m, poolFree: h } = this;
				for (let s = 1; s < t; s++) {
					let t = (r + i * s) * o + n, g = h[--this.freeTop];
					a[g] = e, c[g] = t, l[g] = 1;
					let _ = d[t];
					u[g] = -1, p[g] = _, _ >= 0 && (u[_] = g), d[t] = g, m[g] = f, f = g;
				}
			}
		}
		this.edgeSlotHead[e] = f;
	}
	removeEdgeRank(e) {
		let t = this.lineU[e], n = this.lineV[e], r = this.lineWorkFlow[e], i = this.wayOutFace[e], a = this.wayInFace[e];
		if (i >= 0) {
			let e = t * 4 + i;
			this.faceOut[e] = this.faceOut[e] - 1, r && (this.faceFlowOut[e] = this.faceFlowOut[e] - 1);
		}
		if (a >= 0) {
			let e = n * 4 + a;
			this.faceIn[e] = this.faceIn[e] - 1, r && (this.faceFlowIn[e] = this.faceFlowIn[e] - 1);
		}
		let { poolEdgeNext: o, poolCell: s, poolPrev: c, poolNext: l, poolVert: u, hHead: d, vHead: f, poolFree: p } = this;
		for (let t = this.edgeSlotHead[e]; t >= 0;) {
			let e = o[t], n = s[t], r = c[t], i = l[t];
			u[t] ? (r >= 0 ? l[r] = i : f[n] = i, i >= 0 && (c[i] = r)) : (r >= 0 ? l[r] = i : d[n] = i, i >= 0 && (c[i] = r)), p[this.freeTop++] = t, t = e;
		}
		this.edgeSlotHead[e] = -1;
	}
	symLinesCostNow() {
		return this.totSelfCost + nc * (this.totCrossInt + uc * this.totCrossCorner) + rc * (this.totSharedInt + uc * this.totSharedCorner);
	}
	insertEdgeSymFast(e, t, n, r, i, a) {
		let o = this.lineU[e], s = this.lineV[e], c = this.lineWorkFlow[e], l = this.waySegs[e], u = e * 8, d = this.curLW, f = this.symCorner, p = this.wayOutFace[e], m = this.wayInFace[e];
		if (p >= 0) {
			let e = o * 4 + p;
			this.faceOut[e] = this.faceOut[e] + 1, c && (this.faceFlowOut[e] = this.faceFlowOut[e] + 1);
		}
		if (m >= 0) {
			let e = s * 4 + m;
			this.faceIn[e] = this.faceIn[e] + 1, c && (this.faceFlowIn[e] = this.faceFlowIn[e] + 1);
		}
		let { wayPts: h, hHead: g, vHead: _, hcHead: v, vcHead: y } = this, b = -1;
		for (let t = 0; t < l; t++) {
			let n = h[u + t * 2], r = h[u + t * 2 + 1], i = h[u + (t + 1) * 2], a = h[u + (t + 1) * 2 + 1];
			if (n !== i || r !== a) {
				if (f && t > 0) {
					for (; this.freeTop < 1;) this.growPool();
					let t = r * d + n, i = r === a, { poolEdge: o, poolCell: s, poolVert: c, poolPrev: l, poolNext: u, poolEdgeNext: f, poolFree: p } = this, m = p[--this.freeTop];
					o[m] = e, s[m] = t, c[m] = i ? 2 : 3;
					let h = i ? v : y, g = h[t];
					l[m] = -1, u[m] = g, g >= 0 && (l[g] = m), h[t] = m, f[m] = b, b = m;
				}
				if (r === a) {
					let t = i > n ? i - n : n - i;
					if (t <= 1) continue;
					for (; this.freeTop < t;) this.growPool();
					let a = i > n ? 1 : -1, o = r * d, { poolEdge: s, poolCell: c, poolVert: l, poolPrev: u, poolNext: f, poolEdgeNext: p, poolFree: m } = this;
					for (let r = 1; r < t; r++) {
						let t = o + n + a * r, i = m[--this.freeTop];
						s[i] = e, c[i] = t, l[i] = 0;
						let d = g[t];
						u[i] = -1, f[i] = d, d >= 0 && (u[d] = i), g[t] = i, p[i] = b, b = i;
					}
				} else {
					let t = a > r ? a - r : r - a;
					if (t <= 1) continue;
					for (; this.freeTop < t;) this.growPool();
					let i = a > r ? 1 : -1, { poolEdge: o, poolCell: s, poolVert: c, poolPrev: l, poolNext: u, poolEdgeNext: f, poolFree: p } = this;
					for (let a = 1; a < t; a++) {
						let t = (r + i * a) * d + n, m = p[--this.freeTop];
						o[m] = e, s[m] = t, c[m] = 1;
						let h = _[t];
						l[m] = -1, u[m] = h, h >= 0 && (l[h] = m), _[t] = m, f[m] = b, b = m;
					}
				}
			}
		}
		if (this.edgeSlotHead[e] = b, !a) return 0;
		let x = this.wayCost[e];
		return this.totSelfCost += x, this.totCrossInt += t, this.totCrossCorner += n, this.totSharedInt += r, this.totSharedCorner += i, x + nc * (t + uc * n) + rc * (r + uc * i);
	}
	removeEdgeSymNoCount(e) {
		let t = this.lineU[e], n = this.lineV[e], r = this.lineWorkFlow[e], i = this.wayOutFace[e], a = this.wayInFace[e];
		if (i >= 0) {
			let e = t * 4 + i;
			this.faceOut[e] = this.faceOut[e] - 1, r && (this.faceFlowOut[e] = this.faceFlowOut[e] - 1);
		}
		if (a >= 0) {
			let e = n * 4 + a;
			this.faceIn[e] = this.faceIn[e] - 1, r && (this.faceFlowIn[e] = this.faceFlowIn[e] - 1);
		}
		let { poolEdgeNext: o, poolCell: s, poolPrev: c, poolNext: l, poolVert: u, hHead: d, vHead: f, hcHead: p, vcHead: m, poolFree: h } = this;
		for (let t = this.edgeSlotHead[e]; t >= 0;) {
			let e = o[t], n = s[t], r = c[t], i = l[t], a = u[t];
			a === 0 ? (r >= 0 ? l[r] = i : d[n] = i, i >= 0 && (c[i] = r)) : a === 1 ? (r >= 0 ? l[r] = i : f[n] = i, i >= 0 && (c[i] = r)) : a === 2 ? (r >= 0 ? l[r] = i : p[n] = i, i >= 0 && (c[i] = r)) : (r >= 0 ? l[r] = i : m[n] = i, i >= 0 && (c[i] = r)), h[this.freeTop++] = t, t = e;
		}
		this.edgeSlotHead[e] = -1;
	}
	removeEdgeSym(e) {
		let t = this.lineU[e], n = this.lineV[e], r = this.lineWorkFlow[e], i = this.lineSrc[e], a = this.lineDst[e], o = this.symCorner, s = this.wayOutFace[e], c = this.wayInFace[e];
		if (s >= 0) {
			let e = t * 4 + s;
			this.faceOut[e] = this.faceOut[e] - 1, r && (this.faceFlowOut[e] = this.faceFlowOut[e] - 1);
		}
		if (c >= 0) {
			let e = n * 4 + c;
			this.faceIn[e] = this.faceIn[e] - 1, r && (this.faceFlowIn[e] = this.faceFlowIn[e] - 1);
		}
		let { poolEdgeNext: l, poolEdge: u, poolCell: d, poolPrev: f, poolNext: p, poolVert: m, hHead: h, vHead: g, hcHead: _, vcHead: v, poolFree: y, lineU: b, lineV: x, lineSrc: S, lineDst: C, crossMark: w, crossKind: T } = this, E = ++this.crossStamp, D = 0, O = 0, k = 0, A = 0;
		for (let r = this.edgeSlotHead[e]; r >= 0;) {
			let s = l[r], c = d[r], j = f[r], M = p[r], N = m[r];
			if (N === 0) {
				j >= 0 ? p[j] = M : h[c] = M, M >= 0 && (f[M] = j);
				let r = g[c];
				if (r >= 0) for (let o = r; o >= 0; o = p[o]) {
					let r = u[o];
					r !== e && w[r] !== E && i !== S[r] && a !== C[r] && (w[r] = E, T[r] = 1, b[r] === t || b[r] === n || x[r] === t || x[r] === n ? k++ : D++);
				}
				if (o) {
					let r = _[c];
					if (r >= 0) for (let o = r; o >= 0; o = p[o]) {
						let r = u[o];
						if (r === e || i === S[r] || a === C[r]) continue;
						let s = b[r] === t || b[r] === n || x[r] === t || x[r] === n;
						w[r] === E ? T[r] === 1 && (T[r] = 2, s ? (k--, A++) : (D--, O++)) : (w[r] = E, T[r] = 2, s ? A++ : O++);
					}
				}
			} else if (N === 1) {
				j >= 0 ? p[j] = M : g[c] = M, M >= 0 && (f[M] = j);
				let r = h[c];
				if (r >= 0) for (let o = r; o >= 0; o = p[o]) {
					let r = u[o];
					r !== e && w[r] !== E && i !== S[r] && a !== C[r] && (w[r] = E, T[r] = 1, b[r] === t || b[r] === n || x[r] === t || x[r] === n ? k++ : D++);
				}
				if (o) {
					let r = v[c];
					if (r >= 0) for (let o = r; o >= 0; o = p[o]) {
						let r = u[o];
						if (r === e || i === S[r] || a === C[r]) continue;
						let s = b[r] === t || b[r] === n || x[r] === t || x[r] === n;
						w[r] === E ? T[r] === 1 && (T[r] = 2, s ? (k--, A++) : (D--, O++)) : (w[r] = E, T[r] = 2, s ? A++ : O++);
					}
				}
			} else if (N === 2) {
				j >= 0 ? p[j] = M : _[c] = M, M >= 0 && (f[M] = j);
				let r = h[c];
				if (r >= 0) for (let o = r; o >= 0; o = p[o]) {
					let r = u[o];
					if (r === e || i === S[r] || a === C[r]) continue;
					let s = b[r] === t || b[r] === n || x[r] === t || x[r] === n;
					w[r] === E ? T[r] === 1 && (T[r] = 2, s ? (k--, A++) : (D--, O++)) : (w[r] = E, T[r] = 2, s ? A++ : O++);
				}
			} else {
				j >= 0 ? p[j] = M : v[c] = M, M >= 0 && (f[M] = j);
				let r = g[c];
				if (r >= 0) for (let o = r; o >= 0; o = p[o]) {
					let r = u[o];
					if (r === e || i === S[r] || a === C[r]) continue;
					let s = b[r] === t || b[r] === n || x[r] === t || x[r] === n;
					w[r] === E ? T[r] === 1 && (T[r] = 2, s ? (k--, A++) : (D--, O++)) : (w[r] = E, T[r] = 2, s ? A++ : O++);
				}
			}
			y[this.freeTop++] = r, r = s;
		}
		this.edgeSlotHead[e] = -1;
		let j = this.wayCost[e];
		return this.totSelfCost -= j, this.totCrossInt -= D, this.totCrossCorner -= O, this.totSharedInt -= k, this.totSharedCorner -= A, j + nc * (D + uc * O) + rc * (k + uc * A);
	}
	scoreCandidateRank(e, t, n, r, i, a, o, s, c) {
		let l = this.candPts, u = this.curLW, d = this.gridCols, { leafGrid: f, latOwner: p, hHead: m, vHead: h, stepPxX: g, stepPxY: _, lineU: v, lineV: y, lineSrc: b, lineDst: x, parentOf: S, edgeRank: C, crossMark: w, poolEdge: T, poolNext: E, edgeAncMark: D, zoneMark: O } = this, k = e - 1, A = ac * (k + (k > 2 ? k - 2 : 0));
		if (A >= c) return 1e9;
		let j = 0, M = 0, N = e;
		for (let t = 0; t < e; t++) {
			let e = l[t * 2 + 2] - l[t * 2], n = l[t * 2 + 3] - l[t * 2 + 1];
			if (n === 0) {
				let t = e < 0 ? -e : e;
				N += t;
				let n = t * g;
				j += n, e < 0 && (M += n);
			} else {
				let e = n < 0 ? -n : n;
				N += e;
				let t = e * _;
				j += t, n < 0 && (M += t);
			}
		}
		let P = j / tc, F = A + (oc - .05) * P + (P > 3 ? sc * (P - 3) : 0) + (i ? M / tc * cc : 0) - 1e-9;
		if (F >= c) return 1e9;
		let I = ++this.zoneStamp, L = ++this.crossStamp;
		Oc.cells += N;
		let R = .05 * P, z = 0, B = 0, V = 0, H = 0, U = 0, W = 0, G = 0, K = 0;
		for (let k = 0; k < e; k++) {
			let e = l[k * 2], j = l[k * 2 + 1], M = l[(k + 1) * 2], N = l[(k + 1) * 2 + 1];
			if (e === M && j === N) continue;
			if (k > 0) {
				let i = j * u + e;
				if ((e & 1) == 1 && (j & 1) == 1) {
					let t = f[(j >> 1) * d + (e >> 1)];
					if (t >= 0 && t !== n && t !== r && (H++, A + _c * H >= c)) return 1e9;
				}
				let l = p[i];
				if (l > 0 && D[l] !== s) {
					let e = l, t = S[e];
					for (; t > 0 && D[t] !== s;) e = t, t = S[e];
					O[e] !== I && (O[e] = I, V++);
				}
				let g = j === N ? m[i] : h[i];
				if (g >= 0) for (let e = g; e >= 0; e = E[e]) {
					let i = T[e];
					C[i] >= t || w[i] === L || a !== b[i] && o !== x[i] && (w[i] = L, v[i] === n || v[i] === r || y[i] === n || y[i] === r ? W += uc : U += uc);
				}
			}
			if (j === N) {
				let l = M - e, _ = l < 0 ? -l : l, k = _ * g;
				if (z += k, i && l < 0 && (B += k), _ <= 1) continue;
				let N = l > 0 ? 1 : -1, P = j * u, F = (j & 1) == 1, q = (j >> 1) * d;
				for (let i = 1; i < _; i++) {
					let l = e + N * i, u = P + l;
					if (F && (l & 1) == 1) {
						let e = f[q + (l >> 1)];
						if (e >= 0 && e !== n && e !== r && (H++, A + _c * H >= c)) return 1e9;
					}
					let d = p[u];
					if (d !== K && d > 0 && D[d] !== s) {
						K = d;
						let e = d, t = S[e];
						for (; t > 0 && D[t] !== s;) e = t, t = S[e];
						O[e] !== I && (O[e] = I, V++);
					}
					let g = h[u];
					if (g >= 0) for (let e = g; e >= 0; e = E[e]) {
						let i = T[e];
						C[i] >= t || w[i] === L || a !== b[i] && o !== x[i] && (w[i] = L, v[i] === n || v[i] === r || y[i] === n || y[i] === r ? W++ : U++);
					}
					if (G < R) {
						let e = m[u];
						if (e >= 0) for (let n = e; n >= 0; n = E[n]) {
							let e = T[n];
							if (!(C[e] >= t) && (a === b[e] || o === x[e])) {
								G += vc;
								break;
							}
						}
					}
				}
			} else {
				let l = N - j, g = l < 0 ? -l : l, k = g * _;
				if (z += k, i && l < 0 && (B += k), g <= 1) continue;
				let M = l > 0 ? 1 : -1, P = (e & 1) == 1, F = e >> 1;
				for (let i = 1; i < g; i++) {
					let l = j + M * i, g = l * u + e;
					if (P && (l & 1) == 1) {
						let e = f[(l >> 1) * d + F];
						if (e >= 0 && e !== n && e !== r && (H++, A + _c * H >= c)) return 1e9;
					}
					let _ = p[g];
					if (_ !== K && _ > 0 && D[_] !== s) {
						K = _;
						let e = _, t = S[e];
						for (; t > 0 && D[t] !== s;) e = t, t = S[e];
						O[e] !== I && (O[e] = I, V++);
					}
					let k = m[g];
					if (k >= 0) for (let e = k; e >= 0; e = E[e]) {
						let i = T[e];
						C[i] >= t || w[i] === L || a !== b[i] && o !== x[i] && (w[i] = L, v[i] === n || v[i] === r || y[i] === n || y[i] === r ? W++ : U++);
					}
					if (G < R) {
						let e = h[g];
						if (e >= 0) for (let n = e; n >= 0; n = E[n]) {
							let e = T[n];
							if (!(C[e] >= t) && (a === b[e] || o === x[e])) {
								G += vc;
								break;
							}
						}
					}
				}
			}
			let P = nc * U + rc * W + ic * V + _c * H;
			if (A + P + z / tc * .05 >= c || F + P >= c) return 1e9;
		}
		let q = z / tc, J = q > 3 ? q - 3 : 0, ee = B / tc, te = G < .05 * q ? G : .05 * q;
		return nc * U + rc * W + ic * V + A + oc * q + sc * J + cc * ee + _c * H - te;
	}
	scoreCandidateSym(e, t, n, r, i, a, o, s) {
		let c = this.candPts, l = this.curLW, u = this.gridCols, d = this.symCorner, { leafGrid: f, latOwner: p, hHead: m, vHead: h, hcHead: g, vcHead: _, stepPxX: v, stepPxY: y, lineU: b, lineV: x, lineSrc: S, lineDst: C, parentOf: w, crossMark: T, crossKind: E, poolEdge: D, poolNext: O, edgeAncMark: k, zoneMark: A } = this, j = e - 1, M = ac * (j + (j > 2 ? j - 2 : 0));
		if (M >= s) return 1e9;
		let N = 0, P = 0, F = e;
		for (let t = 0; t < e; t++) {
			let e = c[t * 2 + 2] - c[t * 2], n = c[t * 2 + 3] - c[t * 2 + 1];
			if (n === 0) {
				let t = e < 0 ? -e : e;
				F += t;
				let n = t * v;
				N += n, e < 0 && (P += n);
			} else {
				let e = n < 0 ? -n : n;
				F += e;
				let t = e * y;
				N += t, n < 0 && (P += t);
			}
		}
		let I = N / tc, L = M + oc * I + (I > 3 ? sc * (I - 3) : 0) + (r ? P / tc * cc : 0) - 1e-9;
		if (L >= s) return 1e9;
		let R = ++this.zoneStamp, z = ++this.crossStamp;
		Oc.cells += F;
		let B = 0, V = 0, H = 0, U = 0, W = 0, G = 0, K = 0;
		for (let r = 0; r < e; r++) {
			let e = c[r * 2], v = c[r * 2 + 1], y = c[(r + 1) * 2], j = c[(r + 1) * 2 + 1];
			if (e !== y || v !== j) {
				if (r > 0) {
					let r = v * l + e;
					if ((e & 1) == 1 && (v & 1) == 1) {
						let r = f[(v >> 1) * u + (e >> 1)];
						if (r >= 0 && r !== t && r !== n && (V++, L + _c * V >= s)) return 1e9;
					}
					let c = p[r];
					if (c > 0 && k[c] !== o) {
						let e = c, t = w[e];
						for (; t > 0 && k[t] !== o;) e = t, t = w[e];
						A[e] !== R && (A[e] = R, B++);
					}
					if (d) {
						let e = v === j ? m[r] : h[r];
						if (e >= 0) for (let r = e; r >= 0; r = O[r]) {
							let e = D[r];
							if (i === S[e] || a === C[e]) continue;
							let o = b[e] === t || b[e] === n || x[e] === t || x[e] === n;
							T[e] === z ? E[e] === 1 && (E[e] = 2, o ? (W--, G++) : (H--, U++)) : (T[e] = z, E[e] = 2, o ? G++ : U++);
						}
					}
				}
				if (v === j) {
					let r = y - e, c = r < 0 ? -r : r;
					if (c <= 1) continue;
					let m = r > 0 ? 1 : -1, _ = v * l, j = (v & 1) == 1, M = (v >> 1) * u;
					for (let r = 1; r < c; r++) {
						let c = e + m * r, l = _ + c;
						if (j && (c & 1) == 1) {
							let e = f[M + (c >> 1)];
							if (e >= 0 && e !== t && e !== n && (V++, L + _c * V >= s)) return 1e9;
						}
						let u = p[l];
						if (u !== K && u > 0 && k[u] !== o) {
							K = u;
							let e = u, t = w[e];
							for (; t > 0 && k[t] !== o;) e = t, t = w[e];
							A[e] !== R && (A[e] = R, B++);
						}
						let v = h[l];
						if (v >= 0) for (let e = v; e >= 0; e = O[e]) {
							let r = D[e];
							T[r] !== z && i !== S[r] && a !== C[r] && (T[r] = z, E[r] = 1, b[r] === t || b[r] === n || x[r] === t || x[r] === n ? W++ : H++);
						}
						if (d) {
							let e = g[l];
							if (e >= 0) for (let r = e; r >= 0; r = O[r]) {
								let e = D[r];
								if (i === S[e] || a === C[e]) continue;
								let o = b[e] === t || b[e] === n || x[e] === t || x[e] === n;
								T[e] === z ? E[e] === 1 && (E[e] = 2, o ? (W--, G++) : (H--, U++)) : (T[e] = z, E[e] = 2, o ? G++ : U++);
							}
						}
					}
				} else {
					let r = j - v, c = r < 0 ? -r : r;
					if (c <= 1) continue;
					let h = r > 0 ? 1 : -1, g = (e & 1) == 1, y = e >> 1;
					for (let r = 1; r < c; r++) {
						let c = v + h * r, j = c * l + e;
						if (g && (c & 1) == 1) {
							let e = f[(c >> 1) * u + y];
							if (e >= 0 && e !== t && e !== n && (V++, L + _c * V >= s)) return 1e9;
						}
						let M = p[j];
						if (M !== K && M > 0 && k[M] !== o) {
							K = M;
							let e = M, t = w[e];
							for (; t > 0 && k[t] !== o;) e = t, t = w[e];
							A[e] !== R && (A[e] = R, B++);
						}
						let N = m[j];
						if (N >= 0) for (let e = N; e >= 0; e = O[e]) {
							let r = D[e];
							T[r] !== z && i !== S[r] && a !== C[r] && (T[r] = z, E[r] = 1, b[r] === t || b[r] === n || x[r] === t || x[r] === n ? W++ : H++);
						}
						if (d) {
							let e = _[j];
							if (e >= 0) for (let r = e; r >= 0; r = O[r]) {
								let e = D[r];
								if (i === S[e] || a === C[e]) continue;
								let o = b[e] === t || b[e] === n || x[e] === t || x[e] === n;
								T[e] === z ? E[e] === 1 && (E[e] = 2, o ? (W--, G++) : (H--, U++)) : (T[e] = z, E[e] = 2, o ? G++ : U++);
							}
						}
					}
				}
				if (L + (nc * (H + uc * U) + rc * (W + uc * G)) + ic * B + _c * V >= s) return 1e9;
			}
		}
		let q = M + oc * I + (I > 3 ? sc * (I - 3) : 0) + (r ? P / tc * cc : 0) + ic * B + _c * V;
		return this._lastSelfCost = q, this._lastCrossInt = H, this._lastCrossCorner = U, this._lastSharedInt = W, this._lastSharedCorner = G, q + nc * (H + uc * U) + rc * (W + uc * G);
	}
	_try1(e, t, n, r) {
		let i = this.candPts;
		i[0] = e, i[1] = t, i[2] = n, i[3] = r;
		let a = this.mode === "sym" ? this.scoreCandidateSym(1, this._leU, this._leV, this._leIsFlow, this._leSrcTrunk, this._leDstTrunk, this._leAncMark, this._leBestCost) : this.scoreCandidateRank(1, this._leMyRank, this._leU, this._leV, this._leIsFlow, this._leSrcTrunk, this._leDstTrunk, this._leAncMark, this._leBestCost);
		if (a < this._leBestCost) {
			this._leBestCost = a, this._leBestSelf = this._lastSelfCost, this._leBestCrossInt = this._lastCrossInt, this._leBestCrossCorner = this._lastCrossCorner, this._leBestSharedInt = this._lastSharedInt, this._leBestSharedCorner = this._lastSharedCorner, this._leBestSegs = 1;
			let i = this.bestPts;
			i[0] = e, i[1] = t, i[2] = n, i[3] = r;
		}
	}
	_try2(e, t, n, r, i, a) {
		let o = this.candPts;
		o[0] = e, o[1] = t, o[2] = n, o[3] = r, o[4] = i, o[5] = a;
		let s = this.mode === "sym" ? this.scoreCandidateSym(2, this._leU, this._leV, this._leIsFlow, this._leSrcTrunk, this._leDstTrunk, this._leAncMark, this._leBestCost) : this.scoreCandidateRank(2, this._leMyRank, this._leU, this._leV, this._leIsFlow, this._leSrcTrunk, this._leDstTrunk, this._leAncMark, this._leBestCost);
		if (s < this._leBestCost) {
			this._leBestCost = s, this._leBestSelf = this._lastSelfCost, this._leBestCrossInt = this._lastCrossInt, this._leBestCrossCorner = this._lastCrossCorner, this._leBestSharedInt = this._lastSharedInt, this._leBestSharedCorner = this._lastSharedCorner, this._leBestSegs = 2;
			let o = this.bestPts;
			o[0] = e, o[1] = t, o[2] = n, o[3] = r, o[4] = i, o[5] = a;
		}
	}
	_try3(e, t, n, r, i, a, o, s) {
		let c = this.candPts;
		c[0] = e, c[1] = t, c[2] = n, c[3] = r, c[4] = i, c[5] = a, c[6] = o, c[7] = s;
		let l = this.mode === "sym" ? this.scoreCandidateSym(3, this._leU, this._leV, this._leIsFlow, this._leSrcTrunk, this._leDstTrunk, this._leAncMark, this._leBestCost) : this.scoreCandidateRank(3, this._leMyRank, this._leU, this._leV, this._leIsFlow, this._leSrcTrunk, this._leDstTrunk, this._leAncMark, this._leBestCost);
		if (l < this._leBestCost) {
			this._leBestCost = l, this._leBestSelf = this._lastSelfCost, this._leBestCrossInt = this._lastCrossInt, this._leBestCrossCorner = this._lastCrossCorner, this._leBestSharedInt = this._lastSharedInt, this._leBestSharedCorner = this._lastSharedCorner, this._leBestSegs = 3;
			let c = this.bestPts;
			c[0] = e, c[1] = t, c[2] = n, c[3] = r, c[4] = i, c[5] = a, c[6] = o, c[7] = s;
		}
	}
	layEdge(e, t) {
		let n = this.lineU[t], r = this.lineV[t];
		this.edgeEndpoints(e, t);
		let i = this.eux, a = this.euy, o = this.evx, s = this.evy, c = this.lineFlow[t] === 1, l = ++this.ancStamp, u = this.parentOf;
		for (let e = n; e > 0; e = u[e]) this.edgeAncMark[e] = l;
		for (let e = r; e > 0; e = u[e]) this.edgeAncMark[e] = l;
		this._leMyRank = this.edgeRank[t], this._leU = n, this._leV = r, this._leIsFlow = c, this._leSrcTrunk = this.lineSrc[t], this._leDstTrunk = this.lineDst[t], this._leAncMark = l, this._leBestCost = 1e400, this._leBestSelf = 0, this._leBestCrossInt = 0, this._leBestCrossCorner = 0, this._leBestSharedInt = 0, this._leBestSharedCorner = 0, this._leBestSegs = 1;
		let d = this.curLW, f = 2 * (0 - this.originC), p = f + 2 * this.curC + 1, m = 2 * (0 - this.originR), h = m + 2 * this.curR + 1, g = this.bestPts, _ = (Math.abs(o - i) * this.stepPxX + Math.abs(s - a) * this.stepPxY) / tc, v = c ? ((o < i ? (i - o) * this.stepPxX : 0) + (s < a ? (a - s) * this.stepPxY : 0)) / tc : 0, y = oc * _ + sc * (_ > 3 ? _ - 3 : 0) + cc * v;
		if (i === o && a === s) this._leBestCost = 0, this._leBestSelf = 0, this._leBestSegs = 1, g[0] = i, g[1] = a, g[2] = o, g[3] = s;
		else if (a === s) this._try1(i, a, o, s), this._leBestCost > y + .2 && (a - 1 >= m && this._try3(i, a, i, a - 1, o, a - 1, o, s), a + 1 < h && this._try3(i, a, i, a + 1, o, a + 1, o, s));
		else if (i === o) this._try1(i, a, o, s), this._leBestCost > y + .2 && (i - 1 >= f && this._try3(i, a, i - 1, a, i - 1, s, o, s), i + 1 < p && this._try3(i, a, i + 1, a, i + 1, s, o, s));
		else if (this._try2(i, a, o, a, o, s), this._leBestCost > y + ac + .02 && this._try2(i, a, i, s, o, s), this._leBestCost > y + ac * 2 + .02) {
			let e = o > i ? 1 : -1, t = s > a ? 1 : -1, n = i + e, r = o - e, c = i + o >> 1, l = (c < f ? f : c >= p ? p - 1 : c) & -2;
			if (this._try3(i, a, n, a, n, s, o, s), this._leBestCost > y + ac * 2 + .02 && r !== n && this._try3(i, a, r, a, r, s, o, s), this._leBestCost > y + ac * 2 + .02 && l !== n && l !== r && this._try3(i, a, l, a, l, s, o, s), this._leBestCost > y + ac * 2 + .02) {
				let e = a + t, n = s - t, r = a + s >> 1, c = (r < m ? m : r >= h ? h - 1 : r) & -2;
				this._try3(i, a, i, e, o, e, o, s), this._leBestCost > y + ac * 2 + .02 && n !== e && this._try3(i, a, i, n, o, n, o, s), this._leBestCost > y + ac * 2 + .02 && c !== e && c !== n && this._try3(i, a, i, c, o, c, o, s);
			}
		}
		if (this._leBestCost > y + ac * 2 + .5 && (i !== o || a !== s)) {
			let t = this.latOwner[a * d + o], n = this.latOwner[s * d + i], r = this.latOwner[(a + s >> 1) * d + (i + o >> 1)], c = -1, g = -1;
			for (let d = 0; d < 3; d++) {
				let _ = d === 0 ? t : d === 1 ? n : r;
				if (_ <= 0 || this.edgeAncMark[_] === l) continue;
				let v = _, y = u[v];
				for (; y > 0 && this.edgeAncMark[y] !== l;) v = y, y = u[v];
				if (v === c || v === g) continue;
				c < 0 ? c = v : g < 0 && (g = v);
				let b = 2 * (e.c0[v] - this.originC), x = 2 * (e.c1[v] - this.originC) + 2, S = 2 * (e.r0[v] - this.originR), C = 2 * (e.r1[v] - this.originR) + 2;
				b >= f && b < p && this._try3(i, a, b, a, b, s, o, s), x >= f && x < p && this._try3(i, a, x, a, x, s, o, s), S >= m && S < h && this._try3(i, a, i, S, o, S, o, s), C >= m && C < h && this._try3(i, a, i, C, o, C, o, s);
			}
		}
		let b = this._leBestSegs, x = t * 8;
		for (let e = 0; e < (b + 1) * 2; e++) this.wayPts[x + e] = g[e];
		if (this.waySegs[t] = b, this.wayCost[t] = this.mode === "sym" ? this._leBestSelf : this._leBestCost, i === o && a === s) this.wayOutFace[t] = -1, this.wayInFace[t] = -1;
		else {
			this.wayOutFace[t] = Ac(g[2] - g[0], g[3] - g[1]);
			let e = (b - 1) * 2;
			this.wayInFace[t] = jc(Ac(g[e + 2] - g[e], g[e + 3] - g[e + 1]));
		}
	}
	runFullPass0(e, t) {
		this.fullEvalCount++;
		let n = this.E, r = this.curLW, i = this.curLH;
		this.hHead.fill(-1, 0, r * i), this.vHead.fill(-1, 0, r * i), this.mode === "sym" && this.symCorner && (this.hcHead.fill(-1, 0, r * i), this.vcHead.fill(-1, 0, r * i)), this.faceIn.fill(0), this.faceOut.fill(0), this.faceFlowIn.fill(0), this.faceFlowOut.fill(0), this.edgeSlotHead.fill(-1), this.resetPool();
		for (let t = 0; t < n; t++) this.edgeEndpoints(e, t), this.edgeSpan[t] = Math.abs(this.evx - this.eux) + Math.abs(this.evy - this.euy), this.edgeOrder[t] = t;
		let a = this.edgeOrder, o = this.edgeSpan;
		for (let e = 1; e < n; e++) {
			let t = a[e], n = o[t], r = e - 1;
			for (; r >= 0 && (o[a[r]] > n || o[a[r]] === n && a[r] > t);) a[r + 1] = a[r], r--;
			a[r + 1] = t;
		}
		for (let e = 0; e < n; e++) this.edgeRank[a[e]] = e;
		if (this.mode === "sym") {
			this.totSelfCost = 0, this.totCrossInt = 0, this.totCrossCorner = 0, this.totSharedInt = 0, this.totSharedCorner = 0;
			let r = t ? t.trialFloorSum : 0;
			for (let i = 0; i < n; i++) {
				let n = a[i];
				if (this.layEdge(e, n), this.insertEdgeSymFast(n, this._leBestCrossInt, this._leBestCrossCorner, this._leBestSharedInt, this._leBestSharedCorner, !0), t && (r -= t.trialFloor[n], this.symLinesCostNow() + r > t.limitHard)) return t.cut = !0, this.relaidEdgesTotal += i + 1, this.symLinesCostNow();
			}
			return this.relaidEdgesTotal += n, this.symLinesCostNow();
		}
		let s = 0;
		for (let r = 0; r < n; r++) {
			let n = a[r];
			if (this.layEdge(e, n), this.insertEdgeRank(n), s += this.wayCost[n], t?.overRank(n, this.wayCost[n])) return this.relaidEdgesTotal += r + 1, s;
		}
		return this.relaidEdgesTotal += n, s;
	}
	computePortCost() {
		let { leaves: e } = this.meta, { faceIn: t, faceOut: n, faceFlowIn: r, faceFlowOut: i } = this, a = 0;
		for (let o = 0; o < e.length; o++) {
			let s = e[o] * 4, c = -1, l = -1;
			for (let e = 0; e < 4; e++) {
				let o = t[s + e], u = n[s + e];
				o > 0 && u > 0 && (a += yc);
				let d = o + u;
				d > 4 && (a += bc * (d - 4)), r[s + e] > 0 && c === -1 && (c = e), i[s + e] > 0 && l === -1 && (l = e);
			}
			c >= 0 && l >= 0 && c >> 1 != l >> 1 && (a += lc);
		}
		return a;
	}
	overRank(e, t) {
		let n = this.trialFloor[e];
		return this.floorNow += t - n, this.guess += t - (this.baseCost[e] + n - this.baseFloor[e]), this.floorNow <= this.limitHard && this.guess <= this.limitSoft ? !1 : (this.cut = !0, !0);
	}
	saveBaseSpans(e) {
		let t = this.originC, n = this.originR;
		for (let r = 0, i = 0; r < this.nz; r++, i += 4) {
			let a = this.zoneBoxes[r];
			this.baseGroupSpan[i] = e.c0[a] - t, this.baseGroupSpan[i + 1] = e.c1[a] - t, this.baseGroupSpan[i + 2] = e.r0[a] - n, this.baseGroupSpan[i + 3] = e.r1[a] - n;
		}
	}
	layAll(e, t) {
		this.buildGeometry(e, !1, !0);
		let n = this.runFullPass0(e, t);
		if (t.cut) return;
		this.baseTotalWayCost = n;
		let r = this.computePortCost(), { unstacked: i, astray: a, shapeCost: o } = t.told;
		return {
			unstacked: i,
			astray: a,
			cost: n + r + o,
			linesCost: n,
			shapeCost: o,
			portCost: r
		};
	}
	setBase(e) {
		this.evalCount++, this.trialActive = !1, this.commitsSinceSync = 0, this.buildGeometry(e, !1, !1);
		let t = this.runFullPass0(e), n = this.computePortCost(), { unstacked: r, astray: i, shapeCost: a } = this.computeShapeAndRules(e);
		return this.hasBase = !0, this.baseC = this.curC, this.baseR = this.curR, this.baseLW = this.curLW, this.baseLH = this.curLH, this.baseOriginC = this.originC, this.baseOriginR = this.originR, this.baseTotalWayCost = t, this.mode !== "sym" && this.baseCost.set(this.wayCost.subarray(0, this.E)), this.baseFloorSum = this.floors(e, this.baseFloor), this.trialFloor.set(this.baseFloor), this.trialFloorNeedsSync = !1, this.floorMode = 0, this.baseLeafCol.set(e.col), this.baseLeafRow.set(e.row), this.saveBaseSpans(e), this.baseLatOwner.set(this.latOwner.subarray(0, this.curLW * this.curLH)), {
			unstacked: r,
			astray: i,
			cost: t + n + a,
			linesCost: t,
			shapeCost: a,
			portCost: n
		};
	}
	evalTrial(e) {
		if (this.evalCount++, !this.hasBase) {
			let t = this.setBase(e);
			return this.trialActive = !1, t;
		}
		return this.mode === "vanilla" ? this.evalTrialVanilla(e) : this.evalTrialFast(e);
	}
	evalTrialVanilla(t) {
		let n = Math.max(1, t.cols), r = Math.max(1, t.rows), { leaves: i } = this.meta, a = 0, o = 2 * n + 1 <= this.baseLW && 2 * r + 1 <= this.baseLH;
		if (o) {
			this.movedLeaf.fill(0);
			for (let e = 0; e < i.length; e++) {
				let n = i[e];
				(t.col[n] !== this.baseLeafCol[n] || t.row[n] !== this.baseLeafRow[n]) && (this.movedLeaf[n] = 1, a++);
			}
		}
		if (!(o && this.E > 0 && a > 0 && a * 3 <= Math.max(6, i.length))) return this.fullEvalCount++, this.trialActive = !0, this.trialWasFull = !0, this.scratchAlt ??= new e(this.meta, this.mode), this.told ? this.scratchAlt.layAll(t, this) ?? Pc : this.scratchAlt.setBase(t);
		this.incEvalCount++, this.trialActive = !0, this.trialWasFull = !1, this.undoCount = 0, this.savedTotalWayCost = this.baseTotalWayCost, this.savedOrder.set(this.edgeOrder), this.savedRank.set(this.edgeRank), this.savedSpan.set(this.edgeSpan);
		let s = this.baseLW, c = this.baseLH;
		this.buildGeometry(t, !0, this.told !== void 0);
		let l = ++this.dirtyStamp, u = 0, d = (e) => {
			this.dirtyMark[e] !== l && (this.dirtyMark[e] = l, this.dirtyList[u++] = e);
		}, f = (e) => {
			for (let t = this.hHead[e]; t >= 0; t = this.poolNext[t]) d(this.poolEdge[t]);
			for (let t = this.vHead[e]; t >= 0; t = this.poolNext[t]) d(this.poolEdge[t]);
		};
		for (let e = 0; e < i.length; e++) {
			let n = i[e];
			if (!this.movedLeaf[n]) continue;
			let r = this.baseLeafCol[n], a = this.baseLeafRow[n], o = t.col[n], c = t.row[n];
			f((2 * a + 1) * s + (2 * r + 1)), f((2 * c + 1) * s + (2 * o + 1));
		}
		for (let e = 0; e < this.E; e++) {
			this.edgeEndpoints(t, e);
			let n = this.eux, r = this.euy, i = this.evx, a = this.evy, o = e * 8, s = this.waySegs[e];
			(n !== this.wayPts[o] || r !== this.wayPts[o + 1] || i !== this.wayPts[o + s * 2] || a !== this.wayPts[o + s * 2 + 1]) && (d(e), this.edgeSpan[e] = Math.abs(i - n) + Math.abs(a - r));
		}
		let p = s * c, { latOwner: m, baseLatOwner: h, hHead: g, vHead: _ } = this;
		for (let e = 0; e < p; e++) m[e] !== h[e] && (g[e] >= 0 || _[e] >= 0) && f(e);
		let v = this.edgeOrder, y = this.edgeSpan, b = !1;
		for (let e = 1; e < this.E; e++) {
			let t = v[e], n = y[t], r = e - 1;
			if (y[v[r]] > n || y[v[r]] === n && v[r] > t) {
				for (b = !0; r >= 0 && (y[v[r]] > n || y[v[r]] === n && v[r] > t);) v[r + 1] = v[r], r--;
				v[r + 1] = t;
			}
		}
		if (b) {
			for (let e = 0; e < this.E; e++) this.edgeRank[v[e]] = e;
			for (let e = 0; e < u; e++) {
				let t = this.dirtyList[e];
				for (let e = this.edgeSlotHead[t]; e >= 0; e = this.poolEdgeNext[e]) {
					let t = this.poolCell[e], n = this.poolVert[e] ? this.hHead[t] : this.vHead[t];
					for (let e = n; e >= 0; e = this.poolNext[e]) d(this.poolEdge[e]);
				}
			}
		}
		let x = this.baseTotalWayCost, S = 0;
		for (let e = 0; e < this.E; e++) {
			let n = v[e];
			if (this.dirtyMark[n] !== l) continue;
			S++, this.undoEdges[this.undoCount++] = n;
			let r = n * 8;
			for (let e = 0; e < 8; e++) this.savedPts[r + e] = this.wayPts[r + e];
			this.savedSegs[n] = this.waySegs[n], this.savedOutFace[n] = this.wayOutFace[n], this.savedInFace[n] = this.wayInFace[n], this.savedCost[n] = this.wayCost[n];
			let i = 0;
			for (let e = this.edgeSlotHead[n]; e >= 0; e = this.poolEdgeNext[e]) {
				if (i >= this.oldCellsBuf.length) {
					let e = new Int32Array(this.oldCellsBuf.length * 2);
					e.set(this.oldCellsBuf), this.oldCellsBuf = e;
					let t = new Uint8Array(this.oldVertBuf.length * 2);
					t.set(this.oldVertBuf), this.oldVertBuf = t;
				}
				this.oldCellsBuf[i] = this.poolCell[e], this.oldVertBuf[i] = this.poolVert[e], i++;
			}
			let a = this.wayCost[n];
			if (this.removeEdgeRank(n), this.layEdge(t, n), this.insertEdgeRank(n), x += this.wayCost[n] - a, this.told && this.overRank(n, this.wayCost[n])) return this.relaidEdgesTotal += S, Pc;
			let o = this.waySegs[n] === this.savedSegs[n];
			if (o) {
				let e = (this.waySegs[n] + 1) * 2;
				for (let t = 0; t < e; t++) if (this.wayPts[r + t] !== this.savedPts[r + t]) {
					o = !1;
					break;
				}
			}
			if (!o) {
				for (let t = 0; t < i; t++) {
					let n = this.oldCellsBuf[t], r = this.oldVertBuf[t] ? this.hHead[n] : this.vHead[n];
					for (let t = r; t >= 0; t = this.poolNext[t]) {
						let n = this.poolEdge[t];
						this.edgeRank[n] > e && d(n);
					}
				}
				for (let t = this.edgeSlotHead[n]; t >= 0; t = this.poolEdgeNext[t]) {
					let n = this.poolCell[t], r = this.poolVert[t] ? this.hHead[n] : this.vHead[n];
					for (let t = r; t >= 0; t = this.poolNext[t]) {
						let n = this.poolEdge[t];
						this.edgeRank[n] > e && d(n);
					}
				}
			}
		}
		this.relaidEdgesTotal += S, this.baseTotalWayCost = x;
		let C = this.computePortCost(), { unstacked: w, astray: T, shapeCost: E } = this.told ?? this.computeShapeAndRules(t);
		return {
			unstacked: w,
			astray: T,
			cost: x + C + E,
			linesCost: x,
			shapeCost: E,
			portCost: C
		};
	}
	evalTrialFast(t) {
		let n = Math.max(1, t.cols), r = Math.max(1, t.rows), { leaves: i } = this.meta, a = i.length, o = 0, s = 0;
		if (a >= 3) {
			let e = a < 9 ? a : 9, n = this._sampDC, r = this._sampDR;
			for (let o = 0; o < e; o++) {
				let s = i[o * (a - 1) / (e - 1) | 0];
				n[o] = t.col[s] - this.baseLeafCol[s], r[o] = t.row[s] - this.baseLeafRow[s];
			}
			let c = 0;
			for (let t = 0; t < e; t++) {
				let i = 0, a = n[t], l = r[t];
				for (let t = 0; t < e; t++) n[t] === a && r[t] === l && i++;
				i > c && (c = i, o = a, s = l);
			}
			c < 2 && (o = 0, s = 0);
		}
		let c = this.baseOriginC + o, l = this.baseOriginR + s, u = 0 - c >= 0 && 2 * (n - c) + 1 <= this.baseLW && 0 - l >= 0 && 2 * (r - l) + 1 <= this.baseLH, d = 0;
		if (u) for (let e = 0; e < a; e++) {
			let n = i[e];
			(t.col[n] - this.baseLeafCol[n] !== o || t.row[n] - this.baseLeafRow[n] !== s) && (this.movedList[d++] = n);
		}
		if (!(u && this.E > 0 && d > 0 && d * 3 <= Math.max(6, a))) return this.fullEvalCount++, this.trialActive = !0, this.trialWasFull = !0, this.scratchAlt ??= new e(this.meta, this.mode), this.told ? this.scratchAlt.layAll(t, this) ?? Pc : this.scratchAlt.setBase(t);
		this.incEvalCount++, this.trialActive = !0, this.trialWasFull = !1, this.undoCount = 0, this.reInsertedCount = 0, this.movedCountLast = d, this.savedTotalWayCost = this.baseTotalWayCost, this.mode === "sym" && (this.savedTotSelf = this.totSelfCost, this.savedTotCrossInt = this.totCrossInt, this.savedTotCrossCorner = this.totCrossCorner, this.savedTotSharedInt = this.totSharedInt, this.savedTotSharedCorner = this.totSharedCorner), this.originC = c, this.originR = l, this.curC = n, this.curR = r, this.told || this.sizeUp(t);
		let f = this.baseLW, p = this.gridCols, m = c, h = l, g = this.baseOriginC, _ = this.baseOriginR, v = ++this.dirtyStamp, y = 0, { dirtyMark: b, dirtyList: x, hHead: S, vHead: C, hcHead: w, vcHead: T, poolNext: E, poolEdge: D } = this, O = this.mode === "sym" && this.symCorner, k = (e) => {
			b[e] !== v && (b[e] = v, x[y++] = e);
		}, A = (e) => {
			for (let t = S[e]; t >= 0; t = E[t]) k(D[t]);
			for (let t = C[e]; t >= 0; t = E[t]) k(D[t]);
			if (O) {
				for (let t = w[e]; t >= 0; t = E[t]) k(D[t]);
				for (let t = T[e]; t >= 0; t = E[t]) k(D[t]);
			}
		};
		for (let e = 0; e < d; e++) {
			let t = this.movedList[e], n = this.baseLeafCol[t] - g, r = this.baseLeafRow[t] - _, i = r * p + n;
			this.movedBaseCell[e] = i, this.leafGrid[i] === t && (this.leafGrid[i] = -1), A((2 * r + 1) * f + (2 * n + 1));
		}
		for (let e = 0; e < d; e++) {
			let n = this.movedList[e], r = t.col[n] - m, i = t.row[n] - h, a = i * p + r;
			this.movedTrialCell[e] = a, this.leafGrid[a] = n, A((2 * i + 1) * f + (2 * r + 1));
			let o = this.incStart[n + 1];
			for (let e = this.incStart[n]; e < o; e++) k(this.incList[e]);
		}
		let j = !1, M = 1 << 29, N = -536870912, P = 1 << 29, F = -536870912;
		for (let e = 0, n = 0; e < this.nz; e++, n += 4) {
			let r = this.zoneBoxes[e], i = t.c0[r] - m, a = t.c1[r] - m, o = t.r0[r] - h, s = t.r1[r] - h, c = this.baseGroupSpan[n], l = this.baseGroupSpan[n + 1], u = this.baseGroupSpan[n + 2], d = this.baseGroupSpan[n + 3];
			if (i !== c || a !== l || o !== u || s !== d) {
				j = !0;
				let e = this.incStart[r + 1];
				for (let t = this.incStart[r]; t < e; t++) k(this.incList[t]);
				let t = 2 * (i < c ? i : c) + 1, n = 2 * (a > l ? a : l) + 1, f = 2 * (o < u ? o : u) + 1, p = 2 * (s > d ? s : d) + 1;
				t < M && (M = t), n > N && (N = n), f < P && (P = f), p > F && (F = p);
			}
		}
		if (this._incGroupChanged = j, j) {
			let { latOwner: e, baseLatOwner: n } = this;
			for (let t = P; t <= F; t++) {
				let n = t * f;
				for (let t = M; t <= N; t++) e[n + t] = 0;
			}
			let r = this.meta.groupsShallow;
			for (let n = 1; n < r.length; n++) {
				let i = r[n], a = 2 * (t.c0[i] - m) + 1, o = 2 * (t.c1[i] - m) + 1, s = 2 * (t.r0[i] - h) + 1, c = 2 * (t.r1[i] - h) + 1;
				if (o < M || a > N || c < P || s > F) continue;
				let l = a < M ? M : a, u = o > N ? N : o, d = s < P ? P : s, p = c > F ? F : c;
				for (let t = d; t <= p; t++) {
					let n = t * f;
					for (let t = l; t <= u; t++) e[n + t] = i;
				}
			}
			for (let t = P; t <= F; t++) {
				let r = t * f;
				for (let t = M; t <= N; t++) {
					let i = r + t;
					e[i] !== n[i] && (S[i] >= 0 || C[i] >= 0 || O && (w[i] >= 0 || T[i] >= 0)) && A(i);
				}
			}
			this._zMinX = M, this._zMaxX = N, this._zMinY = P, this._zMaxY = F;
		}
		if (this.mode === "sym") {
			for (let e = 0; e < y; e++) {
				let n = x[e];
				this.edgeEndpoints(t, n), this.edgeSpan[n] = Math.abs(this.evx - this.eux) + Math.abs(this.evy - this.euy);
			}
			for (let e = 1; e < y; e++) {
				let t = x[e], n = this.edgeSpan[t], r = e - 1;
				for (; r >= 0 && (this.edgeSpan[x[r]] > n || this.edgeSpan[x[r]] === n && x[r] > t);) x[r + 1] = x[r], r--;
				x[r + 1] = t;
			}
			let e = 0;
			for (let t = 0; t < y; t++) {
				let n = x[t];
				this.undoEdges[this.undoCount++] = n;
				let r = n * 8;
				for (let e = 0; e < 8; e++) this.savedPts[r + e] = this.wayPts[r + e];
				this.savedSegs[n] = this.waySegs[n], this.savedOutFace[n] = this.wayOutFace[n], this.savedInFace[n] = this.wayInFace[n], this.savedCost[n] = this.wayCost[n], this.told && (e += this.trialFloor[n]);
			}
			for (let e = y - 1; e >= 0; e--) this.remEdgeCost[e] = this.removeEdgeSym(x[e]);
			this.remFloorSum = e;
			for (let e = 0; e < y; e++) {
				let n = x[e];
				this.layEdge(t, n);
				let r = this.insertEdgeSymFast(n, this._leBestCrossInt, this._leBestCrossCorner, this._leBestSharedInt, this._leBestSharedCorner, !0);
				if (this.reInsertedCount = e + 1, this.told) {
					let t = this.trialFloor[n];
					this.remFloorSum -= t;
					let i = this.symLinesCostNow() + this.remFloorSum;
					if (this.guess += r - (this.remEdgeCost[e] + t - this.baseFloor[n]), i > this.limitHard || this.guess > this.limitSoft) return this.cut = !0, this.relaidEdgesTotal += e + 1, Pc;
				}
			}
			this.relaidEdgesTotal += y;
			let n = this.symLinesCostNow();
			this.baseTotalWayCost = n;
			let r = this.computePortCost(), { unstacked: i, astray: a, shapeCost: o } = this.told ?? this.computeShapeAndRules(t);
			return {
				unstacked: i,
				astray: a,
				cost: n + r + o,
				linesCost: n,
				shapeCost: o,
				portCost: r
			};
		}
		let I = this.edgeRank;
		for (let e = 1; e < y; e++) {
			let t = x[e], n = I[t], r = e - 1;
			for (; r >= 0 && I[x[r]] > n;) x[r + 1] = x[r], r--;
			x[r + 1] = t;
		}
		let L = this.baseTotalWayCost;
		for (let e = 0; e < y; e++) {
			let n = x[e];
			this.undoEdges[this.undoCount++] = n;
			let r = n * 8;
			for (let e = 0; e < 8; e++) this.savedPts[r + e] = this.wayPts[r + e];
			this.savedSegs[n] = this.waySegs[n], this.savedOutFace[n] = this.wayOutFace[n], this.savedInFace[n] = this.wayInFace[n], this.savedCost[n] = this.wayCost[n];
			let i = this.wayCost[n];
			if (this.removeEdgeRank(n), this.layEdge(t, n), this.insertEdgeRank(n), L += this.wayCost[n] - i, this.told && this.overRank(n, this.wayCost[n])) return this.relaidEdgesTotal += e + 1, Pc;
		}
		this.relaidEdgesTotal += y, this.baseTotalWayCost = L;
		let R = this.computePortCost(), { unstacked: z, astray: B, shapeCost: V } = this.told ?? this.computeShapeAndRules(t);
		return {
			unstacked: z,
			astray: B,
			cost: L + R + V,
			linesCost: L,
			shapeCost: V,
			portCost: R
		};
	}
	commitTrial(e) {
		if (!this.trialActive) return this;
		if (this.trialActive = !1, this.trialWasFull) {
			let t = this.scratchAlt;
			return t.scratchAlt = this, this.floorMode = 0, this.trialFloorNeedsSync = !0, t.hasBase = !0, t.trialActive = !1, t.trialWasFull = !1, t.commitsSinceSync = 0, t.baseC = t.curC, t.baseR = t.curR, t.baseLW = t.curLW, t.baseLH = t.curLH, t.baseOriginC = t.originC, t.baseOriginR = t.originR, t.baseLeafCol.set(e.col), t.baseLeafRow.set(e.row), t.saveBaseSpans(e), t.baseLatOwner.set(t.latOwner.subarray(0, t.curLW * t.curLH)), t.mode === "sym" ? t.baseTotalWayCost = t.symLinesCostNow() : t.baseCost.set(t.wayCost.subarray(0, t.E)), t.baseFloorSum = t.floors(e, t.baseFloor), t.trialFloor.set(t.baseFloor), t.trialFloorNeedsSync = !1, t.floorMode = 0, t.undoCount = 0, t;
		}
		if (this.mode === "t4" && (this.commitsSinceSync++, this.commitsSinceSync >= this.t4SyncEvery)) return this.setBase(e), this;
		if (this.hasBase = !0, this.baseC = this.curC, this.baseR = this.curR, this.baseLW = this.curLW, this.baseLH = this.curLH, this.baseOriginC = this.originC, this.baseOriginR = this.originR, this.baseLeafCol.set(e.col), this.baseLeafRow.set(e.row), this.mode === "vanilla") this.baseLatOwner.set(this.latOwner.subarray(0, this.curLW * this.curLH)), this.baseCost.set(this.wayCost.subarray(0, this.E));
		else {
			if (this.saveBaseSpans(e), this._incGroupChanged) {
				let e = this.curLW;
				for (let t = this._zMinY; t <= this._zMaxY; t++) {
					let n = t * e;
					for (let e = this._zMinX; e <= this._zMaxX; e++) this.baseLatOwner[n + e] = this.latOwner[n + e];
				}
			}
			if (this.mode === "sym") this.baseTotalWayCost = this.symLinesCostNow();
			else for (let e = 0; e < this.undoCount; e++) {
				let t = this.undoEdges[e];
				this.baseCost[t] = this.wayCost[t];
			}
		}
		return this.commitTrialFloors(e), this.undoCount = 0, this.reInsertedCount = 0, this;
	}
	abortTrial(e) {
		if (this.undoTrialFloors(), this.trialActive && (this.trialActive = !1, !this.trialWasFull)) {
			if (this.mode === "vanilla") {
				for (let e = this.undoCount - 1; e >= 0; e--) this.removeEdgeRank(this.undoEdges[e]);
				for (let e = 0; e < this.undoCount; e++) {
					let t = this.undoEdges[e], n = t * 8;
					for (let e = 0; e < 8; e++) this.wayPts[n + e] = this.savedPts[n + e];
					this.waySegs[t] = this.savedSegs[t], this.wayOutFace[t] = this.savedOutFace[t], this.wayInFace[t] = this.savedInFace[t], this.wayCost[t] = this.savedCost[t], this.insertEdgeRank(t);
				}
				this.edgeOrder.set(this.savedOrder), this.edgeRank.set(this.savedRank), this.edgeSpan.set(this.savedSpan), this.baseTotalWayCost = this.savedTotalWayCost, this.undoCount = 0;
			} else {
				for (let e = 0; e < this.movedCountLast; e++) this.leafGrid[this.movedTrialCell[e]] = -1;
				for (let e = 0; e < this.movedCountLast; e++) this.leafGrid[this.movedBaseCell[e]] = this.movedList[e];
				if (this._incGroupChanged) {
					let e = this.baseLW;
					for (let t = this._zMinY; t <= this._zMaxY; t++) {
						let n = t * e;
						for (let e = this._zMinX; e <= this._zMaxX; e++) this.latOwner[n + e] = this.baseLatOwner[n + e];
					}
				}
				if (this.originC = this.baseOriginC, this.originR = this.baseOriginR, this.curC = this.baseC, this.curR = this.baseR, this.mode === "sym") {
					for (let e = this.reInsertedCount - 1; e >= 0; e--) this.removeEdgeSymNoCount(this.undoEdges[e]);
					for (let e = 0; e < this.undoCount; e++) {
						let t = this.undoEdges[e], n = t * 8;
						for (let e = 0; e < 8; e++) this.wayPts[n + e] = this.savedPts[n + e];
						this.waySegs[t] = this.savedSegs[t], this.wayOutFace[t] = this.savedOutFace[t], this.wayInFace[t] = this.savedInFace[t], this.wayCost[t] = this.savedCost[t], this.insertEdgeSymFast(t, 0, 0, 0, 0, !1);
					}
					this.totSelfCost = this.savedTotSelf, this.totCrossInt = this.savedTotCrossInt, this.totCrossCorner = this.savedTotCrossCorner, this.totSharedInt = this.savedTotSharedInt, this.totSharedCorner = this.savedTotSharedCorner, this.baseTotalWayCost = this.savedTotalWayCost, this.undoCount = 0, this.reInsertedCount = 0;
				} else {
					for (let e = this.undoCount - 1; e >= 0; e--) this.removeEdgeRank(this.undoEdges[e]);
					for (let e = 0; e < this.undoCount; e++) {
						let t = this.undoEdges[e], n = t * 8;
						for (let e = 0; e < 8; e++) this.wayPts[n + e] = this.savedPts[n + e];
						this.waySegs[t] = this.savedSegs[t], this.wayOutFace[t] = this.savedOutFace[t], this.wayInFace[t] = this.savedInFace[t], this.wayCost[t] = this.savedCost[t], this.insertEdgeRank(t);
					}
					this.baseTotalWayCost = this.savedTotalWayCost, this.undoCount = 0;
				}
			}
		}
	}
	evalScratch(e) {
		return this.hasBase = !1, this.trialActive = !1, this.setBase(e);
	}
	verifyAlgebraicDrift() {
		let e = 0;
		for (let t = 0; t < this.E; t++) e += this.wayCost[t];
		let t = 0, n = 0, r = 0, i = 0, a = this.symCorner, { poolEdge: o, poolNext: s, poolCell: c, poolVert: l, hHead: u, vHead: d, hcHead: f, vcHead: p, lineU: m, lineV: h, lineSrc: g, lineDst: _, crossMark: v, crossKind: y } = this;
		for (let e = 0; e < this.E; e++) {
			let b = ++this.crossStamp, x = m[e], S = h[e], C = g[e], w = _[e];
			for (let T = this.edgeSlotHead[e]; T >= 0; T = this.poolEdgeNext[T]) {
				let E = c[T], D = l[T];
				if (D === 0 || D === 1) {
					let c = D === 0 ? d[E] : u[E];
					for (let n = c; n >= 0; n = s[n]) {
						let i = o[n];
						i !== e && v[i] !== b && C !== g[i] && w !== _[i] && (v[i] = b, y[i] = 1, m[i] === x || m[i] === S || h[i] === x || h[i] === S ? r++ : t++);
					}
					if (a) {
						let a = D === 0 ? f[E] : p[E];
						for (let c = a; c >= 0; c = s[c]) {
							let a = o[c];
							if (a === e || C === g[a] || w === _[a]) continue;
							let s = m[a] === x || m[a] === S || h[a] === x || h[a] === S;
							v[a] === b ? y[a] === 1 && (y[a] = 2, s ? (r--, i++) : (t--, n++)) : (v[a] = b, y[a] = 2, s ? i++ : n++);
						}
					}
				} else {
					let a = D === 2 ? u[E] : d[E];
					for (let c = a; c >= 0; c = s[c]) {
						let a = o[c];
						if (a === e || C === g[a] || w === _[a]) continue;
						let s = m[a] === x || m[a] === S || h[a] === x || h[a] === S;
						v[a] === b ? y[a] === 1 && (y[a] = 2, s ? (r--, i++) : (t--, n++)) : (v[a] = b, y[a] = 2, s ? i++ : n++);
					}
				}
			}
		}
		return {
			dSelf: Math.abs(e - this.totSelfCost),
			dCrossInt: Math.abs(t / 2 - this.totCrossInt),
			dCrossCorner: Math.abs(n / 2 - this.totCrossCorner),
			dSharedInt: Math.abs(r / 2 - this.totSharedInt),
			dSharedCorner: Math.abs(i / 2 - this.totSharedCorner)
		};
	}
}, Pc = {
	unstacked: 0,
	astray: 0,
	cost: 1e400,
	linesCost: 0,
	shapeCost: 0,
	portCost: 0
}, Fc = .03, Ic = "other", Lc = (e) => {
	globalThis.__GZ_LOG?.push(e);
}, Rc = (e) => {
	let t = globalThis.__GZ_CNT ??= {};
	t[e] = (t[e] ?? 0) + 1;
};
function zc(e) {
	let { m: t, groupsShallow: n, unitsOf: r, movableNodes: i, movablePins: a, inWrittenFollower: o, leafGroups: s, edgesOfBox: c } = e, l = new Set(s), u = [], d = /* @__PURE__ */ new Map();
	for (let t = 0; t < n.length; t++) {
		let i = n[t];
		if (i > 0 && o[i] || e.lockedGroups[i]) continue;
		let a = r[i];
		for (let t of a) {
			if (!t.isGroupUnit) continue;
			let n = t.members[0];
			if (o[n] && !(e.apart && e.piled[n])) continue;
			let r = u.length, a = !o[n] && !e.lockedGroups[n] && l.has(n);
			u.push({
				id: r,
				kind: "unit",
				box: n,
				parent: i,
				unit: t,
				leaves: t.leaves,
				isLeafGroup: a
			});
			for (let e of t.members) d.set(e, r);
		}
	}
	for (let e of i) {
		let n = u.length, r = t.parent[e];
		u.push({
			id: n,
			kind: "node",
			box: e,
			parent: r,
			leaves: Int32Array.from([e]),
			isLeafGroup: !1
		}), d.set(e, n);
	}
	for (let e of a) {
		let n = u.length, r = t.parent[e];
		u.push({
			id: n,
			kind: "pin",
			box: e,
			parent: r,
			leaves: Int32Array.from([e]),
			isLeafGroup: !1
		}), d.set(e, n);
	}
	return {
		parts: u,
		aroundOf: u.map((n) => {
			let r = /* @__PURE__ */ new Set([n.id]), i = (e) => {
				let n = d.get(e);
				if (n !== void 0 && r.add(n), e > 0) {
					let n = d.get(t.parent[e]);
					n !== void 0 && r.add(n);
				}
			};
			for (let t of e.kids[n.parent]) i(t);
			if (n.parent > 0 && i(n.parent), n.kind === "unit" && n.unit) for (let t of n.unit.members) for (let n of e.kids[t]) i(n);
			for (let e = 0; e < n.leaves.length; e++) {
				let r = n.leaves[e], a = c[r];
				for (let e = 0; e < a.length; e++) {
					let n = t.edges[a[e]];
					i(n.u === r ? n.v : n.u);
				}
			}
			return [...r].sort((e, t) => e - t);
		})
	};
}
function Bc(e, t) {
	let n = 1 << 29, r = -536870912, i = 1 << 29, a = -536870912;
	for (let o of t.members) e.c0[o] < n && (n = e.c0[o]), e.c1[o] > r && (r = e.c1[o]), e.r0[o] < i && (i = e.r0[o]), e.r1[o] > a && (a = e.r1[o]);
	return {
		c0: n,
		c1: r,
		r0: i,
		r1: a
	};
}
function Vc(e, t, n, r = -1) {
	let { leaves: i } = e.meta, { col: a, row: o } = e;
	for (let e = 0; e < i.length; e++) {
		let s = i[e];
		if (s !== r && a[s] === t && o[s] === n) return s;
	}
	return -1;
}
function Hc(e, t) {
	return e.unstacked === t.unstacked ? e.astray === t.astray ? e.cost < t.cost - Fc : e.astray < t.astray : e.unstacked < t.unstacked;
}
function Uc(e, t, n, r, i, a = !1) {
	let { meta: o } = t, { m: s } = o, c = /* @__PURE__ */ new Set([t.hash()]), l = 0, u = () => {
		if (l >= r) return;
		let e = n.hash();
		c.has(e) || n.validate() === "" && (c.add(e), l++, i());
	}, d = () => {
		let e = n.hash();
		c.has(e) || n.validate() === "" && (c.add(e), Ic = "carry", i(), Ic = "other");
	};
	if (e.kind === "pin") {
		let i = e.box, a = e.parent, s = t.side[i], c = t.col[i], d = t.row[i], f = t.c0[a], p = t.c1[a], m = t.r0[a], h = t.r1[a];
		for (let e = 0; e < 4 && l < r; e++) e !== s && (n.copyFrom(t), n.side[i] = e, n.alignPins(a), n.legalizeFrom(a, -1, -1) && u());
		let g = s < 2, _ = g ? m : f, v = g ? h : p;
		for (let e = _; e <= v && l < r; e++) e !== (g ? d : c) && (n.copyFrom(t), g ? n.row[i] = e : n.col[i] = e, n.recomputeSpans(), o.inWrittenLeader[a] && n.syncWrittenLike(), u());
		return;
	}
	if (e.kind === "node") {
		let i = e.box, c = e.parent, d = t.col[i], f = t.row[i], p = t.c0[c], m = t.c1[c], h = t.r0[c], g = t.r1[c], _ = o.inWrittenLeader[i] === 1 || o.inWrittenLeader[c] === 1, v = o.pinsOf[c].length > 0, y = o.kids[c], b = (e, r) => {
			if ((e !== d || r !== f) && !(e < 0 || r < 0) && !(Vc(t, e, r, i) >= 0)) {
				if (n.copyFrom(t), n.col[i] = e, n.row[i] = r, !_ && !v && e >= p && e <= m && r >= h && r <= g) {
					n.c0[i] = n.c1[i] = e, n.r0[i] = n.r1[i] = r;
					let t = !1;
					for (let a = 0; a < y.length; a++) {
						let s = y[a];
						if (!(s === i || o.isLeaf[s]) && e >= n.c0[s] && e <= n.c1[s] && r >= n.r0[s] && r <= n.r1[s]) {
							t = !0;
							break;
						}
					}
					if (!t) {
						n.recomputeSpans(), n.compressEmpty(!0), u();
						return;
					}
				}
				n.legalizeFrom(c, o.unitIdxOf[i], -1) && u();
			}
		}, x = o.edgesOfBox[i], S = /* @__PURE__ */ new Set(), C = (e, t) => {
			if (l >= r) return;
			let n = (t + 256) * 1024 + (e + 256);
			S.has(n) || (S.add(n), b(e, t));
		};
		for (let e = 0; e < x.length && l < r; e++) {
			let n = s.edges[x[e]], r = n.u === i ? n.v : n.u, a = Math.round((t.c0[r] + t.c1[r]) * .5), o = Math.round((t.r0[r] + t.r1[r]) * .5);
			C(a, f), C(d, o), C(a, Math.max(h, Math.min(g, o))), C(Math.max(p, Math.min(m, a)), o);
		}
		let w = o.coreKids[c];
		for (let e = 0; e < w.length && l < r; e++) {
			let r = w[e];
			r === i || !o.isLeaf[r] || o.m.phantom[r] || o.inWrittenFollower[r] || (n.copyFrom(t), n.col[i] = t.col[r], n.row[i] = t.row[r], n.col[r] = d, n.row[r] = f, n.recomputeSpans(), _ && n.syncWrittenLike(), v && (n.alignPins(c), n.recomputeSpans(), _ && n.syncWrittenLike()), u());
		}
		let T = Math.max(0, Math.max(h - 1, f - 2)), E = Math.min(g + 1, f + 2), D = Math.max(0, Math.max(p - 1, d - 3)), O = Math.min(m + 1, d + 3);
		for (let e = T; e <= E && l < r; e++) for (let t = D; t <= O && l < r; t++) C(t, e);
		if (!a && l < r && c > 0) {
			let e = /* @__PURE__ */ new Set([i]), a = [d, d + 1];
			p < d && a.push(p), m + 1 > d + 1 && a.push(m + 1);
			for (let o = 0; o < a.length && l < r; o++) {
				let r = a[o];
				n.copyFrom(t), n.insertLine(!1, r, 1, i, e), n.col[i] = r, n.row[i] = f, n.recomputeSpans(), _ && n.syncWrittenLike(), v && (n.alignPins(c), n.recomputeSpans(), _ && n.syncWrittenLike()), n.compressEmpty(), u();
			}
			let o = [f, f + 1];
			h < f && o.push(h), g + 1 > f + 1 && o.push(g + 1);
			for (let a = 0; a < o.length && l < r; a++) {
				let r = o[a];
				n.copyFrom(t), n.insertLine(!0, r, 1, i, e), n.col[i] = d, n.row[i] = r, n.recomputeSpans(), _ && n.syncWrittenLike(), v && (n.alignPins(c), n.recomputeSpans(), _ && n.syncWrittenLike()), n.compressEmpty(), u();
			}
		}
		return;
	}
	let f = e.unit, p = e.parent, m = e.box, h = Bc(t, f), g = h.c1 - h.c0, _ = h.r1 - h.r0, v = o.unitsOf[p], y = o.inWrittenLeader[m] === 1 || o.inWrittenLeader[p] === 1;
	if (o.softTwinPairs.length > 0 && l < r) for (let e of o.softTwinPairs) {
		let r = e.a === m, i = e.b === m;
		if (!r && !i) continue;
		let a = r ? e.b : e.a, s = t.c0[a], c = t.r0[a], l = t.c0[m], d = t.r0[m];
		n.copyFrom(t);
		let h = !1;
		for (let [i, a] of e.parts) {
			let e = r ? a : i, u = r ? i : a;
			if (!o.isLeaf[e] || !o.isLeaf[u]) continue;
			let f = l + (t.col[e] - s), p = d + (t.row[e] - c);
			(n.col[u] !== f || n.row[u] !== p || n.side[u] !== t.side[e]) && (n.col[u] = f, n.row[u] = p, n.side[u] = t.side[e], h = !0);
		}
		h && (n.recomputeSpans(), (y || o.piled[f.members[0]]) && n.syncWrittenLike(), n.legalizeFrom(p, f.id, -1) && u());
	}
	let b = o.subLeaves[m], x = t.c0[m], S = t.c1[m], C = t.r0[m], w = t.r1[m], T = S - x, E = w - C;
	if ((() => {
		if (o.lockedGroups[m] || o.inWrittenFollower[m]) return !1;
		let e = o.coreKids[m];
		if (e.length > 0 && e.every((e) => !o.connected[e])) return !1;
		for (let e = 0; e < b.length; e++) if (o.isPin[b[e]]) return !1;
		return !0;
	})() && T + E > 0 && l < r) {
		if (!o.piled[f.members[0]] && !a) {
			let e = new Set(f.leaves);
			n.copyFrom(t), n.insertLine(!1, x, E + 1, m, e), n.insertLine(!0, C, T + 1, m, e);
			for (let e = 0; e < b.length; e++) {
				let r = b[e];
				n.col[r] = x + (t.row[r] - C), n.row[r] = C + (t.col[r] - x);
			}
			n.recomputeSpans(), y && n.syncWrittenLike(), n.compressEmpty(), u();
		}
		if (l < r) {
			n.copyFrom(t);
			for (let e = 0; e < b.length; e++) {
				let r = b[e];
				n.col[r] = x + (t.row[r] - C), n.row[r] = C + (t.col[r] - x);
			}
			n.recomputeSpans(), (y || o.piled[f.members[0]]) && n.syncWrittenLike(), n.legalizeFrom(p, f.id, -1) && u();
		}
	}
	if (e.isLeafGroup && l < r) {
		let e = o.coreKids[m], i = e.length, s = o.pinsOf[m].length > 0, c = [
			[0, 0],
			[1, 0],
			[0, i],
			[1, i]
		];
		if (i >= 4) {
			let e = Math.ceil(i / 2);
			c.push([0, e], [1, e]);
		}
		for (let [e, i] of c) {
			if (l >= r) break;
			if (n.copyFrom(t), Ss(n, m, e, i)) {
				if (n.alignNodesToPartners(m), o.piled[f.members[0]] && (n.syncWrittenLike(), !n.legalizeFrom(p, f.id, -1))) continue;
				u();
			}
		}
		if (!s && i > 2 && l < r) {
			let s = [...e].sort((e, n) => t.col[e] - t.col[n] || t.row[e] - t.row[n]), c = new Set(f.leaves);
			for (let e = 1; e <= Math.min(4, i) && l < r; e++) {
				let d = Math.ceil(i / e);
				for (let h of [!0, !1]) {
					if (l >= r) break;
					let g = h ? d : Math.ceil(i / e), _ = h ? Math.ceil(i / d) : e;
					n.copyFrom(t), !o.piled[f.members[0]] && !a && (n.insertLine(!1, x, g, m, c), n.insertLine(!0, C, _, m, c));
					for (let t = 0; t < i; t++) {
						let r = s[t], i = h ? Math.floor(t / d) : t % e, a = h ? t % d : Math.floor(t / e);
						n.col[r] = x + a, n.row[r] = C + i;
					}
					n.recomputeSpans(), (y || o.piled[f.members[0]]) && n.syncWrittenLike(), !o.piled[f.members[0]] && !a ? (n.compressEmpty(), u()) : n.legalizeFrom(p, f.id, -1) && u();
				}
			}
		}
	}
	let D = o.unitAdj.get(p)?.[f.id] ?? [], O = D.length > 0 ? D.slice(0, 6).map((e) => e.to) : v.map((e) => e.id).filter((e) => e !== f.id).slice(0, 4), k = /* @__PURE__ */ new Set();
	if ($.carry && v.length >= 2) {
		let e = D.map((e) => e.to);
		for (let t of v) t.id !== f.id && !e.includes(t.id) && e.push(t.id);
		let r = $.carryMost ?? 48, i = 0;
		for (let a of e) for (let e = 0; e < 4 && i < r; e++) i++, n.copyFrom(t), Hs(n, p, f.id, a, e) && d();
		f.id === 0 && (n.copyFrom(t), Hs(n, p, -1, 0, 0) && d());
	}
	let A = (e, i, a) => {
		if (l >= r || e === h.c0 && i === h.r0) return;
		let o = (i + 512) * 2048 + (e + 512);
		k.has(o) || (k.add(o), n.copyFrom(t), n.shiftLeaves(f.leaves, e - h.c0, i - h.r0), n.legalizeFrom(p, f.id, a) && u());
	};
	for (let e of O) {
		if (l >= r) break;
		let n = Bc(t, v[e]), i = Math.round((n.r0 + n.r1 - _) * .5), a = Math.round((n.c0 + n.c1 - g) * .5);
		A(n.c1 + 1, n.r0, e), A(n.c1 + 1, i, e), A(n.c0, n.r1 + 1, e), A(a, n.r1 + 1, e), A(n.c0 - 1 - g, n.r0, e), A(n.c0, n.r0 - 1 - _, e);
	}
	for (let e of O) {
		if (l >= r) break;
		let i = v[e], a = Bc(t, i);
		n.copyFrom(t), n.shiftLeaves(f.leaves, a.c0 - h.c0, a.r0 - h.r0), n.shiftLeaves(i.leaves, h.c0 - a.c0, h.r0 - a.r0), n.legalizeFrom(p, f.id, e) && u();
	}
	for (let [e, i] of [
		[1, 0],
		[-1, 0],
		[0, 1],
		[0, -1],
		[2, 0],
		[-2, 0],
		[0, 2],
		[0, -2],
		[1, 1],
		[-1, -1],
		[1, -1],
		[-1, 1]
	]) {
		if (l >= r) break;
		n.copyFrom(t), n.shiftLeaves(f.leaves, e, i), n.recomputeSpans(), n.validate() === "" ? (y && n.syncWrittenLike(), n.compressEmpty(), u()) : n.legalizeFrom(p, f.id, -1) && u();
	}
	if (!a && l < r && v.length >= 2) {
		let e = t.c0[p], i = t.c1[p], a = t.r0[p], o = t.r1[p], s = new Set(f.leaves), c = [
			e,
			Math.round((e + i) * .5),
			i + 1
		], d = [
			a,
			Math.round((a + o) * .5),
			o + 1
		];
		for (let e of c) {
			if (l >= r) break;
			n.copyFrom(t), n.insertLine(!1, e, g + 1, m, s), n.shiftLeaves(f.leaves, e - h.c0, 0), n.recomputeSpans(), y && n.syncWrittenLike(), n.compressEmpty(), u();
		}
		for (let e of d) {
			if (l >= r) break;
			n.copyFrom(t), n.insertLine(!0, e, _ + 1, m, s), n.shiftLeaves(f.leaves, 0, e - h.r0), n.recomputeSpans(), y && n.syncWrittenLike(), n.compressEmpty(), u();
		}
	}
}
var Wc = $.saWhole === 1, Gc = $.saMargin ?? $.margin ?? 1e400, Kc = $.margin ?? 1e400;
function qc(e, t, n, r, i, a, o, s) {
	let c, l = n, u = "";
	return Uc(e, t, i, a, () => {
		s.tried++;
		let e = r.weighPart(i, l.unstacked, l.astray, l.cost, o, Fc, n.portCost, Kc);
		r.abortTrial(t), e && (o ? e.cost + 12 * e.astray + 100 * e.unstacked < l.cost + 12 * l.astray + 100 * l.unstacked - Fc && (c = i.clone(), l = e, u = Ic) : Hc(e, l) && (c = i.clone(), l = e, u = Ic));
	}), c && Rc(`took ${e.kind} ${u}`), c ? {
		st: c,
		score: l
	} : void 0;
}
function Jc(e, t, n) {
	let { meta: r } = t, i = e.parent;
	if (e.kind === "pin") {
		let r = e.box;
		return t.side[r] = (t.side[r] + 1 + n.int(3)) % 4, t.alignPins(i), t.legalizeFrom(i, -1, -1) && t.validate() === "";
	}
	if (e.kind === "node") {
		let a = e.box, o = r.coreKids[i].filter((e) => e !== a && r.isLeaf[e] && !r.m.phantom[e] && !r.inWrittenFollower[e]);
		if (o.length > 0 && n.int(2) === 0) {
			let e = o[n.int(o.length)], s = t.col[a], c = t.row[a];
			return t.col[a] = t.col[e], t.row[a] = t.row[e], t.col[e] = s, t.row[e] = c, t.recomputeSpans(), r.inWrittenLeader[i] && t.syncWrittenLike(), t.validate() === "";
		}
		let s = n.int(5) - 2, c = n.int(5) - 2;
		return s === 0 && c === 0 ? !1 : (t.col[a] = t.col[a] + s, t.row[a] = t.row[a] + c, t.legalizeFrom(i, r.unitIdxOf[a], -1) && t.validate() === "");
	}
	let a = e.unit, o = r.unitsOf[i], s = o.length;
	if (e.isLeafGroup && n.int(3) === 0) {
		let i = e.box, a = r.coreKids[i].length;
		return Ss(t, i, n.int(2) === 0 ? 0 : 1, 1 + n.int(a)) && t.validate() === "";
	}
	if (s < 2) return !1;
	let c = r.unitAdj.get(i)?.[a.id] ?? [], l = c.length > 0 && n.int(4) < 3 ? c[n.int(c.length)].to : (() => {
		let e = n.int(s - 1);
		return e >= a.id && e++, e;
	})(), u = o[l], d = Bc(t, a), f = Bc(t, u), p = d.c1 - d.c0, m = d.r1 - d.r0;
	if (n.int(3) === 0) return t.shiftLeaves(a.leaves, f.c0 - d.c0, f.r0 - d.r0), t.shiftLeaves(u.leaves, d.c0 - f.c0, d.r0 - f.r0), t.legalizeFrom(i, a.id, l) && t.validate() === "";
	let h = n.int(4), g = f.c1 + 1, _ = f.r0;
	return h === 1 ? (g = f.c0, _ = f.r1 + 1) : h === 2 ? (g = f.c0 - 1 - p, _ = f.r0) : h === 3 && (g = f.c0, _ = f.r0 - 1 - m), t.shiftLeaves(a.leaves, g - d.c0, _ - d.r0), t.legalizeFrom(i, a.id, l) && t.validate() === "";
}
function Yc(e, t, n, r, i, a, o, s = !1) {
	let { parts: c, work: l, counter: u, maxTries: d } = e, { judge: f } = e, p = t, m = n, h = 0;
	f.setBase(p);
	for (let e = 0; e < i && u.tried < d; e++) {
		let t = 0, n = s && e === 0;
		for (let i = 0; i < r.length && u.tried < d; i++) {
			let s = r[i];
			if (e === 0 && o?.has(s)) continue;
			let d = qc(c[s], p, m, f, l, a, n, u);
			d && (p = d.st, m = d.score, f.setBase(p), t++, h++);
		}
		if (t > 0 && (l.copyFrom(p), l.alignNodesToPartners(-1) && l.validate() === "")) {
			u.tried++;
			let e = f.evalTrial(l);
			Hc(e, m) ? (f = f.commitTrial(l), p = l.clone(), m = e, h++) : f.abortTrial(p);
		}
		if (t === 0) break;
	}
	return {
		st: p,
		score: m,
		taken: h
	};
}
function Xc(e, t, n, r, i) {
	let { parts: a, aroundOf: o } = zc(e);
	if (a.length === 0) return;
	let s = new Nc(e), c = t.clone(), l = { tried: 0 }, u = new us(Math.imul(n + 1, 0x9e3779b1) ^ 0x9e3779b9), d = a.filter((e) => e.kind === "unit").map((e) => e.id), f = a.map((e) => e.id), p = t.clone(), m = [];
	for (let t = 0; t < r; t++) {
		let r;
		if (t === 0 && d.length > 0) r = d[n % d.length];
		else {
			let e = d.length > 0 && u.int(10) < 7 ? d : f;
			r = e[u.int(e.length)];
		}
		if (m.includes(r)) continue;
		let i = a[r], o = p.clone(), s = !1;
		for (let t = 0; t < 4 && !s; t++) {
			p.copyFrom(o);
			let t = e.unitsOf[i.parent];
			if (i.kind === "unit" && i.unit && t.length >= 2 && u.int(4) < ($.lotCarry ?? 2)) {
				let e = u.int(t.length - 1);
				e >= i.unit.id && e++, s = Hs(p, i.parent, i.unit.id, e, u.int(4)) && p.validate() === "";
			} else s = Jc(i, p, u);
		}
		s ? m.push(r) : p.copyFrom(o);
	}
	if (m.length === 0 || p.hash() === t.hash()) return;
	let h = /* @__PURE__ */ new Set();
	for (let e of m) for (let t of o[e]) h.add(t);
	let g = [...h].sort((e, t) => e - t), _ = s.setBase(p);
	l.tried++;
	let v = Yc({
		parts: a,
		judge: s,
		work: c,
		counter: l,
		maxTries: i.maxTries
	}, p, _, g, i.rounds, i.most, new Set(m), !0);
	return {
		st: v.st,
		score: v.score,
		tried: l.tried
	};
}
var Zc = 570, Qc = .72, $c = $.taps ?? 0, el = $.tapFrom ?? .6;
function tl(e, t, n, r) {
	let { parts: i, aroundOf: a } = zc(e), o = new Nc(e), s = [], c = $c > 0 ? /* @__PURE__ */ new Set() : void 0, l = t.clone(), u = new us(n), d = { tried: 0 }, f = 0, p = r.maxTries, m = t.clone(), h = o.setBase(m);
	if (i.length === 0) return {
		elites: [{
			snap: m.snap(),
			score: h,
			hash: m.hash()
		}],
		tried: 0,
		taken: 0,
		shakenTried: 0,
		shakenTaken: 0
	};
	let g = [{
		snap: m.snap(),
		score: h,
		hash: m.hash()
	}], _ = (e, t) => {
		let n = e.hash();
		return g.some((e) => e.hash === n) ? !1 : g.length < r.maxElites ? (g.push({
			snap: e.snap(),
			score: t,
			hash: n
		}), g.sort((e, t) => kc(e.score, t.score)), !0) : kc(t, g[g.length - 1].score) < 0 && (g[g.length - 1] = {
			snap: e.snap(),
			score: t,
			hash: n
		}, g.sort((e, t) => kc(e.score, t.score)), !0);
	}, v = (e, t, n, r, a, s, c = !1) => {
		let u = Yc({
			parts: i,
			judge: o,
			work: l,
			counter: d,
			maxTries: p
		}, e, t, n, r, a, s, c);
		return f += u.taken, u;
	}, y = i.map((e) => e.id);
	if ((r.anneal ?? (n & 1) == 1) && r.maxTries >= 1e3) {
		let t = r.saSteps ?? Math.floor(r.maxTries * .35);
		r.saSteps !== void 0 && (p = 1e400);
		let n = m.clone(), i = n.clone(), a = h, l = n.hash();
		o.setBase(n);
		let g = 2.6 * ($.t0 ?? 1), b = .08 * ($.t1 ?? 1), x = (b / g) ** (1 / Math.max(1, t)), S = r.saTemp ?? g, C = Math.max(1, Math.floor(t * (1 - el) / Math.max(1, $c))), w = Math.min(t, r.saStop ?? t), T = r.saStride ?? 1, E = T === 1 ? x : x ** T, D = r.saFrom ?? 0, [O, k] = $.work ?? [0, 0], A = r.saWork === void 0 ? void 0 : t * r.saWork * (O + k * e.activeEdges.length), j = Oc.cells, M = 0, N = 0;
		for (let e = D; e < w && d.tried < p; e += T) {
			if (A !== void 0) {
				M++;
				let n = (M * Zc + Oc.cells - j) / A;
				if (n >= 1) break;
				e = D + (w - D) * n, S = g * (b / g) ** (e / t * Qc);
			}
			let r = e / t, p = r < .7 ? 2.2 + 10 * r : 30, v = a.cost + p * a.astray + 100 * a.unstacked;
			if (!ec(n, u, $.zHi === void 0 ? -1 : Math.round($.zHi + (($.zLo ?? $.zHi) - $.zHi) * r))) {
				n.copyFrom(i);
				continue;
			}
			let y = n.hash();
			if (y === l) continue;
			d.tried++;
			let x = -Math.max(1e-6, S) * Math.log(Math.max(1e-300, u.next())), O = Wc ? o.evalTrial(n) : o.weighSA(n, v, x, p, a.portCost, Gc);
			O && O.cost + p * O.astray + 100 * O.unstacked <= v + x ? (o = o.commitTrial(n), i.copyFrom(n), a = O, l = y, f++, Hc(O, h) && (m.copyFrom(n), h = O, _(m, h))) : (o.abortTrial(i), n.copyFrom(i)), S *= E, $c > 0 && c && r >= el && (A === void 0 ? Math.floor(e / C) !== Math.floor((e - T) / C) : Math.floor(e / C) !== N) && a.unstacked === 0 && (N = Math.floor(e / C), c.has(l) || (c.add(l), s.push(n.snap())));
		}
		if (w < t) return {
			elites: [{
				snap: n.snap(),
				score: a,
				hash: n.hash()
			}],
			tried: d.tried,
			taken: f,
			shakenTried: 0,
			shakenTaken: 0,
			temp: S
		};
		r.saSteps !== void 0 && (p = d.tried + r.maxTries);
		let P = v(n, a, y, 4, r.partMost, void 0, !0);
		Hc(P.score, h) ? (m = P.st, h = P.score, _(m, h)) : P.score.unstacked === 0 && P.score.astray <= h.astray && _(P.st, P.score);
	}
	Lc({
		seed: n,
		at: "sa",
		tried: d.tried,
		cost: h.cost,
		astray: h.astray
	});
	let b = v(m, h, y, r.maxSettleRounds, r.partMost);
	m = b.st, h = b.score, _(m, h), Lc({
		seed: n,
		at: "settled",
		tried: d.tried,
		cost: h.cost,
		astray: h.astray
	});
	let x = i.filter((e) => e.kind === "unit").map((e) => e.id), S = new Int32Array(i.length), C = 0, w = 0, T = 0;
	for (let e = 0; e < r.shakes && d.tried < p; e++) {
		let t = d.tried, s = C < Math.ceil(r.shakes * .5) && i.length >= 4 ? 2 : 1, c = m.clone(), l = [];
		for (let e = 0; e < s; e++) {
			let t = x.length > 0 && (e === 0 || u.int(10) < 7) ? x : y, n = t[u.int(t.length)];
			if (t.length > 1) {
				let e = t[u.int(t.length)];
				S[e] < S[n] && (n = e);
			}
			let r = c.clone(), a = !1;
			for (let e = 0; e < 4; e++) if (c.copyFrom(r), Jc(i[n], c, u)) {
				a = !0;
				break;
			}
			a ? (l.push(n), S[n] = S[n] + 1) : c.copyFrom(r);
		}
		if (l.length === 0) {
			C++;
			continue;
		}
		let f = /* @__PURE__ */ new Set();
		for (let e of l) for (let t of a[e]) f.add(t);
		let p = [...f].sort((e, t) => e - t), g = new Set(l), b = o.setBase(c);
		d.tried++;
		let E = v(c, b, p, 3, r.shakeMost, g, !0);
		w += d.tried - t, Hc(E.score, h) ? (m = E.st, h = E.score, _(m, h), T++, C = 0, Lc({
			seed: n,
			at: `shake ${e}`,
			tried: d.tried,
			cost: h.cost,
			astray: h.astray
		})) : (E.score.unstacked === 0 && E.score.astray <= h.astray && _(E.st, E.score) && T++, C++);
	}
	if (d.tried < p) {
		let e = v(m, h, y, 2, r.partMost);
		Hc(e.score, h) && (m = e.st, h = e.score, _(m, h));
	}
	return Lc({
		seed: n,
		at: "end",
		tried: d.tried,
		cost: h.cost,
		astray: h.astray
	}), {
		elites: g,
		tried: d.tried,
		taken: f,
		shakenTried: w,
		shakenTaken: T,
		taps: s
	};
}
function nl({ over: e, room: t, tracks: n, turned: r, parted: i, down: a, unlike: o }) {
	return 12 * (e - 1) + 5 * t + .3 * n + .25 * r + .5 * i + .3 * a + .5 * o;
}
function rl(e, t, n) {
	e.setGridCells(t.snap());
	let r = e.finish(), i = {
		...Ya(e.m, r, n),
		unlike: e.unlike
	}, a = aa(e), o = na(e.m, r, n.estimate) + nl(i);
	return {
		unstacked: a.unstacked,
		astray: a.astray,
		asks: o
	};
}
function il(e, t, n, r, i, a, o, s, c, l = !1, u = !1) {
	let d = [];
	return Uc(e, t, i, a, () => {
		c.tried++;
		let e = r.evalTrial(i);
		r.abortTrial(t), e.unstacked > n.unstacked || !l && e.astray > n.astray || e.astray === n.astray && e.cost > n.cost + s || (d.length < o ? (d.push({
			st: i.clone(),
			score: e
		}), d.sort((e, t) => kc(e.score, t.score))) : kc(e, d[d.length - 1].score) < 0 && (d[d.length - 1] = {
			st: i.clone(),
			score: e
		}, d.sort((e, t) => kc(e.score, t.score))));
	}, u), d;
}
function al(e, t, n, r, i) {
	let { parts: a, aroundOf: o } = zc(t), s = new Nc(t), c = n.clone(), l = { tried: 0 }, u = 0, d = 0, f = n.clone(), p = rl(e, f, r);
	if (u++, a.length === 0) return {
		st: f,
		asks: p.asks,
		unstacked: p.unstacked,
		astray: p.astray,
		cellTried: 0,
		pass0Tried: u,
		taken: 0,
		shakenTried: 0,
		shakenTaken: 0
	};
	let m = (e, t) => {
		let n = sa(e, t);
		return n < 0 || n === 0 && e.asks < t.asks - .05;
	}, h = (t, n, f, p, h) => {
		let g = t, _ = n, v = s.setBase(g), y = [...f];
		for (let t = 0; t < p && u < i.maxPass0Evals && y.length > 0; t++) {
			let n = 0, p = g.cols, b = g.rows, x = /* @__PURE__ */ new Set();
			for (let f = 0; f < y.length && u < i.maxPass0Evals; f++) {
				let p = y[f];
				if (t === 0 && h?.has(p)) continue;
				let b = a[p], S = b.kind === "unit" ? Math.max(i.topK + 1, 4) : i.topK, C = b.kind === "unit" ? i.partMost : Math.min(i.partMost, 14), w = il(b, g, v, s, c, C, S, 6.5, l, g.cols > 0 && _.astray > 0), T, E = _;
				for (let t of w) {
					if (u >= i.maxPass0Evals) break;
					let n = rl(e, t.st, r);
					u++, m(n, E) && (T = t.st, E = n);
				}
				if (T) {
					g = T, _ = E, v = s.setBase(g), n++, d++;
					for (let e of o[p]) x.add(e);
				}
			}
			if (n > 0 && u < i.maxPass0Evals && (c.copyFrom(g), c.alignNodesToPartners(-1) && c.validate() === "")) {
				let t = rl(e, c, r);
				if (u++, m(t, _)) {
					g = c.clone(), _ = t, v = s.setBase(g), d++;
					for (let e of f) x.add(e);
				}
			}
			if (n === 0) break;
			y = g.cols !== p || g.rows !== b ? [...f] : f.filter((e) => x.has(e));
		}
		return {
			st: g,
			px: _
		};
	}, g = a.map((e) => e.id);
	if (($.h4d ?? 1) === 0) {
		let e = h(f, p, g, i.rounds);
		f = e.st, p = e.px;
	} else {
		let t = (t) => {
			e.setGridCells(t.snap());
			let n = e.finish(), i = ra(e.m, n, r.estimate), a = 0;
			for (let e = 0; e < i.beside.length; e++) a += i.beside[e];
			return {
				blame: i.blame,
				beside: i.beside,
				totalBeside: a
			};
		}, n = (e, t, n) => {
			let r = a[e], i = 0, o = 0;
			for (let e = 0; e < r.leaves.length; e++) {
				let a = r.leaves[e];
				i += t[a], o += n[a];
			}
			let s = Math.sqrt(Math.max(1, r.leaves.length));
			return {
				b: i / s,
				bs: o / s
			};
		}, { blame: h, beside: g } = t(f), _ = s.setBase(f), v = 0, y = Array(a.length), b = [];
		for (let e = 0; e < a.length; e++) {
			let t = a[e], r = t.kind === "unit" ? Math.min(i.partMost, 22) : 14, o = il(t, f, _, s, c, r, 2, 4, l, p.astray > 0, t.kind !== "unit");
			if (o.length === 0) continue;
			y[e] = o;
			let u = o[0], d = (u.score.unstacked - _.unstacked) * 200 + (u.score.astray - _.astray) * 15 + (u.score.cost - _.cost), { b: m, bs: v } = n(e, h, g), x = d - .35 * m - .9 * v;
			b.push({
				pid: e,
				prio: x,
				kind: t.kind,
				bs: v
			});
		}
		b.sort((e, t) => e.prio - t.prio || e.pid - t.pid);
		let x = /* @__PURE__ */ new Map();
		for (let e of b) x.set(e.pid, {
			prio: e.prio,
			bs: e.bs
		});
		let S = b.filter((e) => e.kind === "unit").map((e) => e.pid), C = b.filter((e) => e.kind !== "unit").map((e) => e.pid), w = [], T = 0, E = 0;
		for (; T < S.length || E < C.length;) if (T < S.length && w.push(S[T++]), E < C.length && w.push(C[E++]), E < C.length) {
			let e = x.get(C[E]);
			e && (e.bs > 0 || e.prio < -.2) && w.push(C[E++]);
		}
		let D = (t, n, h) => {
			let g = /* @__PURE__ */ new Set();
			for (let b = 0; b < t.length && u < n; b++) {
				let x = t[b], S = a[x], C;
				if (h && v === 0 && y[x]) C = y[x];
				else {
					let e = S.kind === "unit" ? Math.min(i.partMost, 22) : 14;
					C = il(S, f, _, s, c, e, 2, 4, l, f.cols > 0 && p.astray > 0, S.kind !== "unit");
				}
				let w, T = p;
				for (let t = 0; t < C.length && !(u >= n); t++) {
					let n = C[t];
					if (t > 0 && n.score.astray === _.astray && n.score.cost > _.cost + 1.5) break;
					let i = rl(e, n.st, r);
					u++, m(i, T) && (w = n.st, T = i);
				}
				if (w) {
					f = w, p = T, _ = s.setBase(f), v++, d++;
					for (let e of o[x]) g.add(e);
				}
			}
			return g;
		}, O = D(w, i.maxPass0Evals, !0);
		for (let e = 1; e < i.rounds && O.size > 0 && u < i.maxPass0Evals; e++) O = D(w.filter((e) => O.has(e)), i.maxPass0Evals, !1);
		if (u < i.maxPass0Evals + 1 && (c.copyFrom(f), c.alignNodesToPartners(-1) && c.validate() === "")) {
			let t = rl(e, c, r);
			u++, m(t, p) && (f = c.clone(), p = t, _ = s.setBase(f), d++);
		}
		let k = t(f);
		if (k.totalBeside > 0) {
			let e = a.filter((e) => e.kind !== "unit" && k.beside[e.box] > 0).sort((e, t) => k.beside[t.box] - k.beside[e.box] || k.blame[t.box] - k.blame[e.box] || e.id - t.id).map((e) => e.id);
			e.length > 0 && D(e, u + Math.min(10, e.length * 2), !1);
		}
	}
	let _ = a.filter((e) => e.kind === "unit").map((e) => e.id), v = new us(i.seed ?? 7919), y = i.shakes ?? 10, b = 0, x = 0, S = 0;
	for (; u + 16 < i.maxPass0Evals && a.length >= 3 && b < y;) {
		b++;
		let t = l.tried, n = u, i = f.clone(), y = b <= 5 && a.length >= 4 ? 2 : 1, C = [];
		for (let e = 0; e < y; e++) {
			let t = _.length > 0 && (e === 0 || v.int(10) < 7) ? _ : g, n = t[v.int(t.length)], r = i.clone(), o = !1;
			for (let e = 0; e < 4; e++) if (i.copyFrom(r), Jc(a[n], i, v)) {
				o = !0;
				break;
			}
			o ? C.push(n) : i.copyFrom(r);
		}
		if (C.length === 0) continue;
		let w = /* @__PURE__ */ new Set();
		for (let e of C) for (let t of o[e]) w.add(t);
		let T = [...w].sort((e, t) => e - t), E = new Set(C), D = i, O = s.setBase(D);
		for (let e = 0; e < 2; e++) {
			let t = 0;
			for (let n of T) {
				if (e === 0 && E.has(n)) continue;
				let r = qc(a[n], D, O, s, c, 20, e === 0, l);
				r && (D = r.st, O = r.score, s.setBase(D), t++);
			}
			if (t === 0) break;
		}
		if (O.unstacked > p.unstacked || O.astray > p.astray) {
			x += l.tried - t;
			continue;
		}
		let k = rl(e, D, r);
		if (u++, m(k, p)) {
			f = D, p = k, d++, S++;
			let e = h(f, p, T, 2);
			f = e.st, p = e.px;
		} else if (sa(k, p) === 0 && k.asks < p.asks + 5) {
			let e = h(D, k, T, 2, E);
			m(e.px, p) && (f = e.st, p = e.px, d++, S++);
		}
		x += l.tried - t + (u - n);
	}
	return {
		st: f,
		asks: p.asks,
		unstacked: p.unstacked,
		astray: p.astray,
		cellTried: l.tried,
		pass0Tried: u,
		taken: d,
		shakenTried: x,
		shakenTaken: S
	};
}
function ol(e, t, n, r, i = 8, a) {
	let o = a?.parts;
	if (o || (o = zc(e).parts, a && (a.parts = o)), o.length === 0) return {
		scanned: [],
		tried: 0
	};
	let s, c, l, u, d;
	a && a.snap === t && a.base && a.work && a.judge && a.baseSc ? (s = a.base, c = a.work, l = a.judge, u = a.baseSc, d = a.baseHash) : (s = ls.fromSnap(e, t), c = s.clone(), l = new Nc(e), u = l.setBase(s), d = s.hash(), a && (a.snap = t, a.base = s, a.work = c, a.judge = l, a.baseSc = u, a.baseHash = d));
	let f = { tried: 0 }, p = [], m = /* @__PURE__ */ new Set([d]);
	for (let e = r; e < o.length; e += i) {
		let t = o[e], r = t.kind === "unit" ? 18 : 12, i = il(t, s, u, l, c, r, 2, n, f, !1, !0);
		for (let t of i) {
			let n = t.st.hash();
			m.has(n) || (m.add(n), p.push({
				part: e,
				snap: t.st.snap(),
				score: t.score,
				hash: n
			}));
		}
	}
	return {
		scanned: p,
		tried: f.tried
	};
}
function sl(e, t, n, r, i, a, o) {
	let { parts: s } = zc(t);
	if (s.length === 0) return {
		cands: [],
		tried: 0
	};
	let c = new Nc(t), l = n.clone(), u = c.setBase(n), d = { tried: 0 }, f = [], p = /* @__PURE__ */ new Set([n.hash()]);
	for (let e = o ?? 0; e < s.length; e += o === void 0 ? 1 : 8) {
		let t = s[e], r = il(t, n, u, c, l, t.kind === "unit" ? 18 : 12, 2, a, d, !1, !0);
		for (let e of r) {
			let t = e.st.hash();
			p.has(t) || (p.add(t), f.push({
				st: e.st,
				score: e.score,
				hash: t
			}));
		}
	}
	f.sort((e, t) => kc(e.score, t.score));
	let m = f.slice(0, o === void 0 ? Math.max(i * 3, 20) : Math.max(i, 6)), h = [];
	for (let t of m) {
		let n = rl(e, t.st, r);
		d.tried++, h.push({
			st: t.st,
			unstacked: n.unstacked,
			astray: n.astray,
			asks: n.asks
		});
	}
	return h.sort((e, t) => sa(e, t) || e.asks - t.asks), {
		cands: h.slice(0, i).map(({ st: e, asks: t }) => ({
			st: e,
			asks: t
		})),
		tried: d.tried
	};
}
// src/layout/flow/gridStarts.ts
var cl = [
	{
		pull: "heavy-down",
		beam: 8,
		aspectBias: 1
	},
	{
		pull: "none",
		beam: 8,
		aspectBias: 1
	},
	{
		pull: "right",
		beam: 8,
		aspectBias: 1.15
	},
	{
		pull: "down",
		beam: 8,
		aspectBias: .9
	},
	{
		pull: "heavy-right",
		beam: 8,
		aspectBias: 1.05
	},
	{
		pull: "flow-right",
		beam: 12,
		aspectBias: 1
	}
], ll = [
	{
		rightBias: .45,
		targetAspect: 1.7,
		leafOrient: 0,
		orderMode: 0,
		alignBonus: .7,
		flowWeight: 12
	},
	{
		rightBias: .1,
		targetAspect: 1.4,
		leafOrient: 0,
		orderMode: 1,
		alignBonus: .9,
		flowWeight: 12
	},
	{
		rightBias: -.3,
		targetAspect: 1.15,
		leafOrient: 1,
		orderMode: 0,
		alignBonus: .7,
		flowWeight: 12
	},
	{
		rightBias: .75,
		targetAspect: 2.1,
		leafOrient: 2,
		orderMode: 1,
		alignBonus: .6,
		flowWeight: 12
	},
	{
		rightBias: .2,
		targetAspect: 1.55,
		leafOrient: 2,
		orderMode: 2,
		alignBonus: 1,
		flowWeight: 10
	}
];
function ul(e, t) {
	return e.c1 >= t.c0 && t.c1 >= e.c0 && e.r1 >= t.r0 && t.r1 >= e.r0;
}
function dl(e, t, n, r, i, a, o, s) {
	let c = (e, t, n, r, i, a) => (n - e) * (a - t) - (r - t) * (i - e), l = c(e, t, n, r, i, a), u = c(e, t, n, r, o, s);
	if (l >= 0 && u >= 0 || l <= 0 && u <= 0) return !1;
	let d = c(i, a, o, s, e, t), f = c(i, a, o, s, n, r);
	return d > 0 && f < 0 || d < 0 && f > 0;
}
function fl(e, t, n, r, i) {
	let a = Math.min(e, n), o = Math.max(e, n), s = Math.min(t, r), c = Math.max(t, r);
	if (o <= i.c0 || a >= i.c1 || c <= i.r0 || s >= i.r1) return !1;
	let l = (e + n) * .5, u = (t + r) * .5;
	return l >= i.c0 && l <= i.c1 && u >= i.r0 && u <= i.r1 || dl(e, t, n, r, i.c0, i.r0, i.c1, i.r1) || dl(e, t, n, r, i.c0, i.r1, i.c1, i.r0);
}
function pl(e, t) {
	let n = t.clone();
	for (let n of e.leafGroups) xs(t, n, t.c1[n] - t.c0[n] >= t.r1[n] - t.r0[n] ? 0 : 1, 0, !0);
	t.recomputeSpans();
	let r = (t) => {
		e.writtenLikes.length > 0 && t.syncWrittenLike();
		for (let n = 0; n < e.groupsDeep.length; n++) {
			let r = e.groupsDeep[n];
			if (!(r > 0 && e.inWrittenFollower[r])) {
				if (!t.legalizeGroup(r, -1, -1)) return !1;
				e.writtenByRoot.has(r) && t.syncWrittenLike();
			}
		}
		if (e.writtenLikes.length > 0) {
			t.syncWrittenLike();
			for (let n = 0; n < e.groupsDeep.length; n++) {
				let r = e.groupsDeep[n];
				if (!t.legalizeGroup(r, -1, -1)) return !1;
			}
			t.syncWrittenLike();
		}
		return t.compressEmpty(), t.validate() === "";
	};
	if (!r(t) && (t.copyFrom(n), !r(t))) return;
	let i = t.clone();
	return i.alignNodesToPartners(-1) && i.validate() === "" && t.copyFrom(i), t.validate() === "" ? t : void 0;
}
function ml(e, t, n) {
	let r = n.length;
	for (let r of n) {
		if (r.members.length <= 1) continue;
		t.recomputeSpans();
		let n = r.members[0], i = t.c0[n], a = t.r1[n] + 1;
		for (let n = 1; n < r.members.length; n++) {
			let o = r.members[n], s = i - t.c0[o], c = a - t.r0[o];
			t.shiftLeaves(e.subLeaves[o], s, c), a = t.r1[o] + c + 1;
		}
	}
	t.recomputeSpans();
	let i = new Int32Array(r), a = new Int32Array(r);
	for (let e = 0; e < r; e++) {
		let r = n[e], o = 1 << 29, s = -536870912, c = 1 << 29, l = -536870912;
		for (let e of r.members) t.c0[e] < o && (o = t.c0[e]), t.c1[e] > s && (s = t.c1[e]), t.r0[e] < c && (c = t.r0[e]), t.r1[e] > l && (l = t.r1[e]);
		t.shiftLeaves(r.leaves, -o, -c), i[e] = s - o, a[e] = l - c;
	}
	return {
		uw: i,
		uh: a
	};
}
function hl(e, t, n) {
	let r = new ls(e);
	r.side.set(t);
	let { m: i, groupsDeep: a, coreKids: o, unitsOf: s, unitFlow: c, unitAdj: l, isLeaf: u, inWrittenFollower: d } = e;
	for (let t = 0; t < e.leaves.length; t++) {
		let n = e.leaves[t];
		r.col[n] = 0, r.row[n] = 0, r.c0[n] = r.c1[n] = 0, r.r0[n] = r.r1[n] = 0;
	}
	let f = (t) => {
		let n = e.writtenByRoot.get(t);
		if (!n) return;
		r.recomputeSpans();
		let i = r.c0[t], a = r.r0[t];
		for (let e of n) for (let [t, n] of e.leafPairs) r.col[n] = r.col[t] - i, r.row[n] = r.row[t] - a, r.side[n] = r.side[t];
		r.recomputeSpans();
	};
	for (let t = 0; t < a.length; t++) {
		let p = a[t];
		if (p > 0 && d[p]) continue;
		let m = o[p];
		if (p > 0 && m.length >= 2 && m.every((e) => u[e] === 1)) {
			xs(r, p, n.leafOrient === 2 ? m.length >= 5 ? 0 : 1 : n.leafOrient, 0, !1), r.recomputeSpans(), f(p);
			continue;
		}
		let h = s[p], g = h.length;
		if (g === 0) {
			r.alignPins(p), r.recomputeSpans(), f(p);
			continue;
		}
		let { uw: _, uh: v } = ml(e, r, h);
		if (g === 1) {
			r.alignPins(p), r.recomputeSpans(), f(p);
			continue;
		}
		let y = c.get(p), b = l.get(p), x = new Int32Array(g), S = new Int32Array(g), C = new Int32Array(g).fill(1 << 29);
		for (let e = 0; e < g; e++) {
			let t = h[e];
			for (let n = 0; n < t.leaves.length; n++) {
				let r = i.flowIdx[t.leaves[n]];
				r < C[e] && (C[e] = r);
			}
			if (b) for (let t of b[e]) S[e] = S[e] + t.weight;
			if (y) for (let t = 0; t < g; t++) e !== t && y[t * g + e] > y[e * g + t] && (x[e] = x[e] + 1);
		}
		let w = [], T = new Uint8Array(g);
		if (n.orderMode === 2) {
			let e = Array.from({ length: g }, (e, t) => t).sort((e, t) => S[t] - S[e] || C[e] - C[t]);
			for (w.push(e[0]), T[e[0]] = 1; w.length < g;) {
				let t = -1, n = -1;
				for (let r of e) {
					if (T[r]) continue;
					let e = 0;
					if (b) for (let t of b[r]) T[t.to] && (e += t.weight);
					e > n && (n = e, t = r);
				}
				w.push(t), T[t] = 1;
			}
		} else {
			let e = x.slice();
			for (; w.length < g;) {
				let t = -1;
				for (let r = 0; r < g; r++) {
					if (T[r]) continue;
					if (t < 0) {
						t = r;
						continue;
					}
					let i = e[r] === 0 ? 0 : 1, a = e[t] === 0 ? 0 : 1;
					i === a ? n.orderMode === 1 && S[r] !== S[t] ? S[r] > S[t] && (t = r) : C[r] < C[t] && (t = r) : i < a && (t = r);
				}
				if (w.push(t), T[t] = 1, y) for (let n = 0; n < g; n++) !T[n] && y[t * g + n] > y[n * g + t] && (e[n] = Math.max(0, e[n] - 1));
			}
		}
		let E = Array(g).fill(void 0), D = [], O = [], k = 0, A = _[w[0]], j = 0, M = v[w[0]], N = w[0];
		E[N] = {
			c0: 0,
			c1: A,
			r0: 0,
			r1: M
		}, D.push(N);
		for (let e = 1; e < g; e++) {
			let t = w[e], i = _[t], a = v[t], o = /* @__PURE__ */ new Set(), s = [], c = (e, t) => {
				let n = (t + 2048) * 8192 + (e + 2048);
				o.has(n) || (o.add(n), s.push([e, t]));
			}, l = (b ? b[t] : []).filter((e) => E[e.to] !== void 0), u = l.length > 0 ? l.map((e) => e.to) : D;
			for (let e of u) {
				let t = E[e], n = Math.round((t.r0 + t.r1 - a) * .5), r = Math.round((t.c0 + t.c1 - i) * .5);
				c(t.c1 + 1, t.r0), c(t.c1 + 1, n), c(t.c1 + 1, t.r1 - a), c(t.c0, t.r1 + 1), c(r, t.r1 + 1), c(t.c1 - i, t.r1 + 1), c(t.c0 - 1 - i, t.r0), c(t.c0 - 1 - i, n), c(t.c0, t.r0 - 1 - a), c(r, t.r0 - 1 - a);
			}
			c(A + 1, j), c(k, M + 1), c(A + 1, Math.round((j + M - a) * .5)), c(Math.round((k + A - i) * .5), M + 1);
			let d = A + 1, f = j, p = 1e400;
			for (let e = 0; e < s.length; e++) {
				let [r, o] = s[e], c = {
					c0: r,
					c1: r + i,
					r0: o,
					r1: o + a
				}, u = !1;
				for (let e = 0; e < D.length; e++) if (ul(c, E[D[e]])) {
					u = !0;
					break;
				}
				if (u) continue;
				let m = r + i * .5, h = o + a * .5, g = 0, _ = 0, v = 0, y = 0, b = 0;
				for (let e = 0; e < l.length; e++) {
					let r = l[e], i = E[r.to], a = (i.c0 + i.c1) * .5, o = (i.r0 + i.r1) * .5, s = m - a, u = h - o;
					g += r.weight * (Math.abs(s) + Math.abs(u)), (Math.abs(s) < .51 || Math.abs(u) < .51) && (v += n.alignBonus * r.weight), g -= n.rightBias * r.weight * (Math.abs(s) > Math.abs(u) ? .35 : -.35);
					for (let e = 0; e < O.length; e++) {
						let [n, i, s, c, l, u, d] = O[e];
						l !== t && u !== t && l !== r.to && u !== r.to && dl(m, h, a, o, n, i, s, c) && (y += 2.2 * Math.min(r.weight, d));
					}
					for (let e = 0; e < D.length; e++) {
						let t = D[e];
						t !== r.to && fl(m, h, a, o, E[t]) && (b += 3);
					}
					r.flowDir < 0 ? !(c.r0 > i.r1) && (c.c1 < i.c0 || c.r1 < i.r0 && c.c0 <= i.c1) && (_ += n.flowWeight * Math.abs(r.flowDir)) : r.flowDir > 0 && !(i.r0 > c.r1) && (i.c1 < c.c0 || i.r1 < c.r0 && i.c0 <= c.c1) && (_ += n.flowWeight * Math.abs(r.flowDir));
				}
				let x = Math.min(k, c.c0), S = Math.max(A, c.c1), C = Math.min(j, c.r0), w = Math.max(M, c.r1), T = S - x + 1, N = w - C + 1, P = T * N, F = T / Math.max(1, N), I = Math.abs(Math.log(Math.max(.25, F / n.targetAspect))) * 3, L = g + y + b + _ - v + .22 * P + I;
				L < p && (p = L, d = r, f = o);
			}
			r.shiftLeaves(h[t].leaves, d, f);
			let m = {
				c0: d,
				c1: d + i,
				r0: f,
				r1: f + a
			};
			E[t] = m, D.push(t);
			let g = d + i * .5, y = f + a * .5;
			for (let e of l) {
				let n = E[e.to];
				O.push([
					g,
					y,
					(n.c0 + n.c1) * .5,
					(n.r0 + n.r1) * .5,
					t,
					e.to,
					e.weight
				]);
			}
			k = Math.min(k, m.c0), A = Math.max(A, m.c1), j = Math.min(j, m.r0), M = Math.max(M, m.r1);
		}
		r.recomputeSpans(), r.alignPins(p), r.recomputeSpans(), f(p);
	}
	return pl(e, r);
}
function gl(e, t, n, r, i) {
	let a = new ls(e);
	a.side.set(t);
	let { groupsDeep: o, coreKids: s, unitsOf: c, unitFlow: l, unitAdj: u, isLeaf: d, inWrittenFollower: f } = e;
	for (let t = 0; t < e.leaves.length; t++) {
		let n = e.leaves[t];
		a.col[n] = 0, a.row[n] = 0, a.c0[n] = a.c1[n] = 0, a.r0[n] = a.r1[n] = 0;
	}
	let p = (t) => {
		let n = e.writtenByRoot.get(t);
		if (!n) return;
		a.recomputeSpans();
		let r = a.c0[t], i = a.r0[t];
		for (let e of n) for (let [t, n] of e.leafPairs) a.col[n] = a.col[t] - r, a.row[n] = a.row[t] - i, a.side[n] = a.side[t];
		a.recomputeSpans();
	};
	for (let t = 0; t < o.length; t++) {
		let m = o[t];
		if (m > 0 && f[m]) continue;
		let h = s[m];
		if (m > 0 && h.length >= 2 && h.every((e) => d[e] === 1)) {
			xs(a, m, r === 2 ? h.length >= 5 ? 0 : 1 : r, 0, !1), a.recomputeSpans(), p(m);
			continue;
		}
		let g = c[m], _ = g.length;
		if (_ === 0) {
			a.alignPins(m), a.recomputeSpans(), p(m);
			continue;
		}
		let { uw: v, uh: y } = ml(e, a, g);
		if (_ === 1) {
			a.alignPins(m), a.recomputeSpans(), p(m);
			continue;
		}
		let b = l.get(m), x = u.get(m), S = new Int32Array(_);
		if (b) for (let e = 0; e < _; e++) {
			let e = !1;
			for (let t = 0; t < _; t++) for (let n = 0; n < _; n++) t !== n && b[t * _ + n] > b[n * _ + t] && S[t] + 1 > S[n] && (S[n] = S[t] + 1, e = !0);
			if (!e) break;
		}
		let C = new Float64Array(_), w = new Float64Array(_), T = new Int32Array(_ + 1);
		for (let e = 0; e < _; e++) {
			let t = S[e], r = T[t];
			T[t] = r + 1, i ? (C[e] = r * 3, w[e] = t * 3) : (C[e] = t * 3.2 * n, w[e] = r * 3);
		}
		for (let e = 0; e < 28; e++) for (let e = 0; e < _; e++) {
			let t = .05 * C[e], r = .05 * w[e], a = .05, o = x ? x[e] : [];
			for (let s = 0; s < o.length; s++) {
				let c = o[s], l = c.to, u = c.weight, d = (v[e] + v[l] + 2) * .55, f = (y[e] + y[l] + 2) * .55, p = C[l], m = w[l];
				c.flowDir > 0 ? i ? m -= f : p -= d * n : c.flowDir < 0 && (i ? m += f : p += d * n), t += u * p, r += u * m, a += u;
			}
			for (let n = 0; n < _; n++) {
				if (n === e) continue;
				let i = C[e] - C[n], a = w[e] - w[n], o = (v[e] + v[n] + 2) * .55, s = (y[e] + y[n] + 2) * .55;
				if (Math.abs(i) < o && Math.abs(a) < s) {
					let e = o - Math.abs(i), n = s - Math.abs(a);
					e < n ? t += (i >= 0 ? e : -e) * .7 : r += (a >= 0 ? n : -n) * .7;
				}
			}
			C[e] = t / a, w[e] = r / a;
		}
		let E = Array.from({ length: _ }, (e, t) => t).sort((e, t) => S[e] - S[t] || C[e] - C[t] || w[e] - w[t]), D = Array(_).fill(void 0), O = [];
		for (let e = 0; e < _; e++) {
			let t = E[e], n = v[t], r = y[t], i = Math.round(C[t] - n * .5), o = Math.round(w[t] - r * .5), s = [[i, o]], c = /* @__PURE__ */ new Set([(o + 2048) * 8192 + (i + 2048)]), l = (e, t) => {
				let n = (t + 2048) * 8192 + (e + 2048);
				c.has(n) || (c.add(n), s.push([e, t]));
			};
			for (let e of O) {
				let t = D[e];
				l(t.c1 + 1, o), l(t.c1 + 1, t.r0), l(i, t.r1 + 1), l(t.c0, t.r1 + 1), l(t.c0 - 1 - n, o), l(i, t.r0 - 1 - r);
			}
			let u = i, d = o, f = 1e400;
			for (let [e, a] of s) {
				let s = {
					c0: e,
					c1: e + n,
					r0: a,
					r1: a + r
				}, c = !1;
				for (let e of O) if (ul(s, D[e])) {
					c = !0;
					break;
				}
				if (c) continue;
				let l = Math.abs(e - i) + Math.abs(a - o), p = x ? x[t] : [];
				for (let e of p) {
					let t = D[e.to];
					t && (e.flowDir < 0 ? s.r0 <= t.r1 && (s.c1 < t.c0 || s.r1 < t.r0 && s.c0 <= t.c1) && (l += 25) : e.flowDir > 0 && t.r0 <= s.r1 && (t.c1 < s.c0 || t.r1 < s.r0 && t.c0 <= s.c1) && (l += 25));
				}
				l < f && (f = l, u = e, d = a);
			}
			if (!Number.isFinite(f)) {
				let e = 0;
				for (let t of O) e = Math.max(e, D[t].c1);
				u = e + 1, d = o;
			}
			a.shiftLeaves(g[t].leaves, u, d), D[t] = {
				c0: u,
				c1: u + n,
				r0: d,
				r1: d + r
			}, O.push(t);
		}
		a.recomputeSpans(), a.alignPins(m), a.recomputeSpans(), p(m);
	}
	return pl(e, a);
}
function _l(e, t, n) {
	if (n === 0) {
		let n = ls.fromSnap(e, t);
		return n.validate() !== "" && n.legalizeFrom(0, -1, -1), n;
	}
	let r;
	if (r = n >= 1 && n <= 6 ? Sl(e, t.side, cl[n - 1]) : n === 7 ? gl(e, t.side, 1.4, 0, !1) : n === 8 ? gl(e, t.side, 1, 2, !1) : hl(e, t.side, ll[(n - 9) % ll.length]), r && r.validate() === "") return r;
	let i = ls.fromSnap(e, t);
	return i.validate() !== "" && i.legalizeFrom(0, -1, -1), i;
}
var vl = -32e3;
function yl(e) {
	let t = new Int16Array(e.segs.length);
	return e.segLen > 0 && t.set(e.segs.subarray(0, e.segLen)), {
		col: e.col.slice(),
		row: e.row.slice(),
		c0: e.c0.slice(),
		c1: e.c1.slice(),
		r0: e.r0.slice(),
		r1: e.r1.slice(),
		side: e.side.slice(),
		placed: e.placed.slice(),
		finished: e.finished.slice(),
		bbC0: e.bbC0,
		bbC1: e.bbC1,
		bbR0: e.bbR0,
		bbR1: e.bbR1,
		hasAny: e.hasAny,
		segs: t,
		segLen: e.segLen,
		edgeCost: e.edgeCost,
		score: e.score
	};
}
function bl(e, t, n, r, i, a, o, s) {
	let c = t === r;
	return c === (a === s) ? !1 : c ? i > Math.min(e, n) && i < Math.max(e, n) && t > Math.min(a, s) && t < Math.max(a, s) : e > Math.min(i, o) && e < Math.max(i, o) && a > Math.min(t, r) && a < Math.max(t, r);
}
function xl(e, t, n, r, i, a, o, s) {
	return t === r ? t < o || t > s ? !1 : Math.max(e, n) >= i && Math.min(e, n) <= a : e < i || e > a ? !1 : Math.max(t, r) >= o && Math.min(t, r) <= s;
}
function Sl(e, t, n) {
	let { m: r, n: i, isLeaf: a, inWrittenFollower: o, unitsOf: s, unitFlow: c, pinsOf: l, kids: u, edgesOfBox: d } = e, f = /* @__PURE__ */ new Map();
	for (let t of e.writtenLikes) f.set(t.follower, t);
	let p = new Uint8Array(i), m = new Uint8Array(i), h = new Uint8Array(i), g = new Uint8Array(i), _ = new Uint8Array(i), v = new Uint8Array(i), y = new Uint8Array(i);
	y.fill(1);
	for (let e = 1; e < i; e++) {
		let n = l[e];
		if (n.length === 0) continue;
		let r = 0, i = 0, a = 0, o = 0;
		for (let e of n) {
			let n = t[e];
			n === 0 ? r++ : n === 1 ? i++ : n === 2 ? a++ : n === 3 && o++;
		}
		r > 0 && (p[e] = 1), i > 0 && (m[e] = 1), a > 0 && (h[e] = 1), o > 0 && (g[e] = 1), v[e] = Math.max(1, r, i), _[e] = Math.max(1, a, o);
	}
	for (let t of e.piles) if (t.length >= 2) {
		let e = t[0];
		o[e] || (y[e] = t.length);
	}
	let b = [], x = new Uint8Array(i), S = new Int32Array(i).fill(1 << 29), C = (t) => {
		let n = [];
		for (let i of e.writtenLikes) Vo(r, i.follower, t) && !Vo(r, i.root, t) && n.push(i.root);
		return n;
	}, w = /* @__PURE__ */ new Map(), T = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Map();
	for (let t of e.groupsShallow) for (let e of s[t]) {
		let t = /* @__PURE__ */ new Set(), n = 0, i = 1 << 29;
		for (let n of e.members) for (let e of C(n)) t.add(e);
		for (let t = 0; t < e.leaves.length; t++) {
			let a = e.leaves[t];
			n += d[a].length;
			let o = r.flowIdx[a];
			o < i && (i = o);
		}
		w.set(e, [...t]), T.set(e, n), E.set(e, i);
	}
	let D = (e, t) => {
		let n = [e];
		for (; n.length > 0;) {
			let e = n.pop();
			x[e] = 1, S[e] === 1 << 29 && (S[e] = t);
			for (let t of u[e]) n.push(t);
		}
	}, O = (e) => {
		let t = s[e], n = t.length, i = c.get(e), u = new Uint8Array(n);
		for (let s = n; s > 0; s--) {
			let s = -1, c = 2, p = -1, m = 1 << 29, h = 1 << 29, g = -1;
			for (let e = 0; e < n; e++) {
				if (u[e]) continue;
				let a = t[e], o = w.get(a), l = 0;
				for (let e = 0; e < o.length; e++) if (!x[o[e]]) {
					l = 1;
					break;
				}
				let f = 0;
				for (let e = 0; e < a.leaves.length; e++) {
					let t = a.leaves[e], n = d[t];
					for (let e = 0; e < n.length; e++) {
						let i = r.edges[n[e]], a = i.u === t ? i.v : i.u;
						x[a] && (i.kind === 0 ? f += i.v === t ? 2.5 : 1.5 : f += 1);
					}
				}
				let _ = 0;
				if (i) for (let t = 0; t < n; t++) !u[t] && t !== e && i[t * n + e] > i[e * n + t] && _++;
				let v = E.get(a), y = T.get(a), b = !1;
				if (s < 0) b = !0;
				else if (l !== c) b = l < c;
				else {
					let e = f > 0;
					if (e !== p > 0) b = e;
					else if (e) {
						let e = f - (_ > 0 ? .9 : 0), t = p - (m > 0 ? .9 : 0);
						Math.abs(e - t) > 1e-6 ? b = e > t : _ === m ? v === h ? y !== g && (b = y > g) : b = v < h : b = _ < m;
					} else _ === m ? v === h ? y !== g && (b = y > g) : b = v < h : b = _ < m;
				}
				b && (s = e, c = l, p = f, m = _, h = v, g = y);
			}
			u[s] = 1;
			let _ = t[s], v = _.members[0];
			if (_.members.length === 1) {
				if (o[v]) {
					let t = f.get(v);
					if (t) {
						let n = b.length;
						b.push({
							kind: "stampCopy",
							follower: v,
							root: t.root,
							parent: e,
							stackedUnder: -1
						}), D(v, n);
					}
				} else if (a[v]) {
					let t = b.length;
					b.push({
						kind: "leaf",
						leaf: v,
						parent: e
					}), x[v] = 1, S[v] = t;
				} else {
					let e = b.length;
					S[v] = e, O(v), b.push({
						kind: "finishGroup",
						g: v
					}), x[v] = 1;
					for (let e of l[v]) x[e] = 1, S[e] = b.length - 1;
				}
			} else if (o[v]) {
				let t = f.get(v);
				if (t) {
					let n = b.length;
					b.push({
						kind: "stampPile",
						members: _.members,
						root: t.root,
						parent: e
					});
					for (let e of _.members) D(e, n);
				}
			} else {
				S[v] = b.length, O(v), b.push({
					kind: "finishGroup",
					g: v
				}), x[v] = 1;
				for (let e of l[v]) x[e] = 1, S[e] = b.length - 1;
				for (let t = 1; t < _.members.length; t++) {
					let n = _.members[t], r = b.length;
					b.push({
						kind: "stampCopy",
						follower: n,
						root: v,
						parent: e,
						stackedUnder: _.members[t - 1]
					}), D(n, r);
				}
			}
		}
	};
	O(0);
	let k = /* @__PURE__ */ new Map();
	for (let t of e.groupsShallow) {
		let i = s[t], a = i.length;
		if (a < 2) continue;
		let o = new Int8Array(a * a);
		if (n.pull !== "none") {
			let s = new Int32Array(a * a), c = new Int32Array(a * a);
			for (let n = 0; n < e.activeEdges.length; n++) {
				let i = r.edges[e.activeEdges[n]];
				if (i.lca !== t) continue;
				let o = e.unitIdxOf[i.cu], l = e.unitIdxOf[i.cv];
				o < 0 || l < 0 || o === l || (s[o * a + l] = s[o * a + l] + 1, s[l * a + o] = s[l * a + o] + 1, i.kind === 0 && (c[o * a + l] = c[o * a + l] + 1, c[l * a + o] = c[l * a + o] + 1));
			}
			let l = i.map((e) => {
				let t = 1 << 29;
				for (let n of e.members) S[n] < t && (t = S[n]);
				return t;
			});
			for (let e = 0; e < a; e++) {
				let t = -1, r = 0;
				for (let n = 0; n < a; n++) {
					if (e === n || l[n] <= l[e]) continue;
					let i = s[e * a + n];
					i > r && (r = i, t = n);
				}
				for (let r = 0; r < a; r++) {
					if (e === r || l[r] <= l[e]) continue;
					let i = s[e * a + r];
					if (i <= 0) continue;
					let u = 0;
					n.pull === "right" ? u = 1 : n.pull === "down" ? u = 2 : n.pull === "heavy-down" ? u = r === t ? 2 : 1 : n.pull === "heavy-right" ? u = r === t ? 1 : 2 : n.pull === "flow-right" && (u = c[e * a + r] * 2 >= i ? 1 : 2), o[e * a + r] = u;
				}
			}
		}
		k.set(t, o);
	}
	let A = new Float32Array(i), j = new Float32Array(i);
	for (let t = 0; t < e.activeEdges.length; t++) {
		let n = r.edges[e.activeEdges[t]], i = k.get(n.lca);
		if (!i) continue;
		let a = s[n.lca].length, o = e.unitIdxOf[n.cu], c = e.unitIdxOf[n.cv];
		if (o < 0 || c < 0 || o === c) continue;
		let l = n.kind === 0 ? 1.4 : .9;
		if (S[n.u] < S[n.v]) {
			let e = i[o * a + c];
			e === 1 ? A[n.u] = A[n.u] + l : e === 2 && (j[n.u] = j[n.u] + l);
		} else if (S[n.v] < S[n.u]) {
			let e = i[c * a + o];
			e === 1 ? A[n.v] = A[n.v] + l : e === 2 && (j[n.v] = j[n.v] + l);
		}
	}
	let M = (e, t) => {
		let n = e.c0[t], r = e.c1[t], i = e.r0[t], a = e.r1[t];
		if (!e.finished[t]) {
			n -= p[t], r += m[t], i -= h[t], a += g[t];
			let e = _[t], o = v[t];
			r - n + 1 < e && (r = n + e - 1), a - i + 1 < o && (a = i + o - 1);
			let s = y[t];
			s > 1 && (a = i + s * (a - i + 1) - 1);
		}
		return [
			n,
			r,
			i,
			a
		];
	}, N = (e, t, n, i, a, o) => {
		let s = t, c = n, l = i, d = a, f = o;
		for (; s > 0;) {
			e.placed[s] && (e.c0[s] < c && (c = e.c0[s]), e.c1[s] > l && (l = e.c1[s]), e.r0[s] < d && (d = e.r0[s]), e.r1[s] > f && (f = e.r1[s]));
			let t = c, n = l, i = d, a = f;
			if (!e.finished[s]) {
				t -= p[s], n += m[s], i -= h[s], a += g[s];
				let e = _[s], r = v[s];
				n - t + 1 < e && (n = t + e - 1), a - i + 1 < r && (a = i + r - 1);
				let o = y[s];
				o > 1 && (a = i + o * (a - i + 1) - 1);
			}
			let o = r.parent[s], b = u[o];
			for (let r = 0; r < b.length; r++) {
				let o = b[r];
				if (o === s || !e.placed[o]) continue;
				let [c, l, u, d] = M(e, o);
				if (n >= c && l >= t && a >= u && d >= i) return !1;
			}
			c = t, l = n, d = i, f = a, s = o;
		}
		return !0;
	}, P = (e, t, n, i) => {
		e.col[t] = n, e.row[t] = i, e.c0[t] = e.c1[t] = n, e.r0[t] = e.r1[t] = i, e.placed[t] = 1, e.finished[t] = 1;
		let a = r.parent[t];
		for (; a > 0;) e.placed[a] ? (n < e.c0[a] && (e.c0[a] = n), n > e.c1[a] && (e.c1[a] = n), i < e.r0[a] && (e.r0[a] = i), i > e.r1[a] && (e.r1[a] = i)) : (e.placed[a] = 1, e.c0[a] = e.c1[a] = n, e.r0[a] = e.r1[a] = i), a = r.parent[a];
		e.hasAny ? (n < e.bbC0 && (e.bbC0 = n), n > e.bbC1 && (e.bbC1 = n), i < e.bbR0 && (e.bbR0 = i), i > e.bbR1 && (e.bbR1 = i)) : (e.hasAny = !0, e.bbC0 = e.bbC1 = n, e.bbR0 = e.bbR1 = i);
	}, F = (e, t, n, r, i, a, o) => {
		if (t === r && n === i) return;
		if (e.segLen + 6 > e.segs.length) {
			let t = new Int16Array(e.segs.length * 2 + 64);
			t.set(e.segs), e.segs = t;
		}
		let s = e.segLen;
		e.segs[s] = t, e.segs[s + 1] = n, e.segs[s + 2] = r, e.segs[s + 3] = i, e.segs[s + 4] = a, e.segs[s + 5] = o, e.segLen = s + 6;
	}, I = (e, t) => a[t] ? e.col[t] : Math.round((e.c0[t] + e.c1[t]) * .5), L = (e, t) => a[t] ? e.row[t] : Math.round((e.r0[t] + e.r1[t]) * .5), R = (e, t, n, i) => {
		let o = [t], s = /* @__PURE__ */ new Set();
		for (; o.length > 0;) {
			let t = o.pop();
			if (e.placed[t]) {
				s.add(t), a[t] && (e.col[t] = e.col[t] + n, e.row[t] = e.row[t] + i), e.c0[t] = e.c0[t] + n, e.c1[t] = e.c1[t] + n, e.r0[t] = e.r0[t] + i, e.r1[t] = e.r1[t] + i;
				for (let e of u[t]) o.push(e);
			}
		}
		let c = r.parent[t];
		for (; c > 0;) {
			let t = 1 << 29, n = -536870912, i = 1 << 29, a = -536870912;
			for (let r of u[c]) e.placed[r] && (e.c0[r] < t && (t = e.c0[r]), e.c1[r] > n && (n = e.c1[r]), e.r0[r] < i && (i = e.r0[r]), e.r1[r] > a && (a = e.r1[r]));
			t <= n && (e.c0[c] = t, e.c1[c] = n, e.r0[c] = i, e.r1[c] = a), c = r.parent[c];
		}
		let l = 1 << 29, d = -536870912, f = 1 << 29, p = -536870912;
		for (let t of u[0]) e.placed[t] && (e.c0[t] < l && (l = e.c0[t]), e.c1[t] > d && (d = e.c1[t]), e.r0[t] < f && (f = e.r0[t]), e.r1[t] > p && (p = e.r1[t]));
		l <= d && (e.bbC0 = l, e.bbC1 = d, e.bbR0 = f, e.bbR1 = p);
		for (let t = 0; t < e.segLen; t += 6) {
			let n = e.segs[t + 4], r = e.segs[t + 5];
			(s.has(n) || s.has(r)) && (e.segs[t] = I(e, n), e.segs[t + 1] = L(e, n), e.segs[t + 2] = I(e, r), e.segs[t + 3] = L(e, r));
		}
	}, z = (e, t, n, i, o, s) => {
		let c = r.edges[t], l = I(e, s), d = L(e, s), f = c.u === n, p = f ? i : l, m = f ? o : d, h = f ? l : i, g = f ? d : o, _ = Math.abs(i - l) + Math.abs(o - d), v = .45 * _ + (_ > 3 ? .55 * (_ - 3) : 0);
		c.kind === 0 && (!(g > m) && (h < p || g < m && h <= p) && (v += 60), c.work && (h < p && (v += 2.8), g < m && (v += 1.5)));
		let y = (t, r, f) => {
			let p = f * 1.1, m = e.segs, h = e.segLen, g = i, _ = o, v = t, y = r, b = g !== v || _ !== y, x = t, S = r, C = l, w = d, T = x !== C || S !== w;
			for (let e = 0; e < h; e += 6) {
				let t = m[e + 4], r = m[e + 5];
				if (t === n || r === n || t === s || r === s) continue;
				let i = m[e], a = m[e + 1], o = m[e + 2], c = m[e + 3];
				b && bl(g, _, v, y, i, a, o, c) && (p += 3.2), T && bl(x, S, C, w, i, a, o, c) && (p += 3.2);
			}
			let E = u[c.lca];
			for (let t = 0; t < E.length; t++) {
				let n = E[t];
				if (n === c.cu || n === c.cv || !e.placed[n]) continue;
				let r = e.c0[n], i = e.c1[n], o = e.r0[n], s = e.r1[n];
				(b && xl(g, _, v, y, r, i, o, s) || T && xl(x, S, C, w, r, i, o, s)) && (p += a[n] ? 1.8 : 4.2);
			}
			return p;
		};
		if (i === l || o === d) return {
			cost: v + y(l, d, 0),
			mx: l,
			my: d
		};
		let b = y(l, o, 1), x = y(i, d, 1);
		return b <= x ? {
			cost: v + b,
			mx: l,
			my: o
		} : {
			cost: v + x,
			mx: i,
			my: d
		};
	}, B = (t, r, i, a, o) => {
		let s = Math.max(1, r - t + 1), c = Math.max(1, a - i + 1), l = s * e.pitchX, u = c * e.pitchY, d = l / (e.fitW * n.aspectBias), f = u / e.fitH, p = Math.max(.5, f, d < 1 ? 1 - .5 * (1 - d) / (1 - .7) : d), m = l * u / (e.fitW * e.fitH);
		return 12 * (p - 1) + 5 * m + .3 * (s + c) + .25 * o;
	}, V = (t) => {
		let n = 0;
		for (let r = 1; r < e.groupsShallow.length; r++) {
			let i = e.groupsShallow[r];
			t.placed[i] && (n += t.c1[i] - t.c0[i] + (t.r1[i] - t.r0[i]));
		}
		return n;
	}, H = (e, t) => {
		let n = -0x7ee3623b;
		for (let r = 0; r < t.length; r++) {
			let i = t[r];
			n = Math.imul(n ^ e.col[i] - e.bbC0 + 128, 16777619), n = Math.imul(n ^ e.row[i] - e.bbR0 + 128, 16777619);
		}
		return n | 0;
	}, U = [{
		col: new Int16Array(i).fill(vl),
		row: new Int16Array(i).fill(vl),
		c0: new Int16Array(i).fill(vl),
		c1: new Int16Array(i).fill(vl),
		r0: new Int16Array(i).fill(vl),
		r1: new Int16Array(i).fill(vl),
		side: t.slice(),
		placed: new Uint8Array(i),
		finished: new Uint8Array(i),
		bbC0: 0,
		bbC1: 0,
		bbR0: 0,
		bbR1: 0,
		hasAny: !1,
		segs: new Int16Array(Math.max(128, e.activeEdges.length * 12)),
		segLen: 0,
		edgeCost: 0,
		score: 0
	}], W = [], G = n.beam, K = (e) => {
		if (e.length === 0) return U;
		e.sort((e, t) => e.score - t.score);
		let t = [], n = /* @__PURE__ */ new Set(), r = Math.ceil(G / 2), i = [];
		for (let a of e) {
			let e = H(a, W);
			n.has(e) || (n.add(e), t.length < r ? t.push(a) : i.push(a));
		}
		let a = new Set(t.map((e) => e.bbR1 - e.bbR0 + 1));
		for (let e of i) {
			if (t.length >= G) break;
			let n = e.bbR1 - e.bbR0 + 1;
			a.has(n) || (a.add(n), t.push(e));
		}
		for (let e of i) {
			if (t.length >= G) break;
			t.includes(e) || t.push(e);
		}
		return t;
	};
	for (let t = 0; t < b.length; t++) {
		let n = b[t];
		if (n.kind === "leaf") {
			let t = n.leaf, i = n.parent;
			if (W.push(t), !U[0]?.hasAny) {
				for (let e of U) P(e, t, 0, 0), e.score = B(0, 0, 0, 0, 0);
				continue;
			}
			let a = d[t], o = [];
			for (let e = 0; e < a.length; e++) {
				let n = a[e], i = r.edges[n], s = i.u === t ? i.v : i.u;
				U[0]?.placed[s] && o.push({
					ei: n,
					other: s,
					flowFromOther: i.kind === 0 && i.v === t
				});
			}
			let c = t;
			for (; r.parent[c] > 0 && !U[0]?.placed[r.parent[c]];) c = r.parent[c];
			let l = r.parent[c], f = e.unitIdxOf[c], _ = k.get(l), v = s[l].length, y = [], b = A[t], x = j[t];
			for (let n = 0; n < U.length; n++) {
				let a = U[n], d = /* @__PURE__ */ new Set(), S = [], C = (e, n) => {
					let r = (n + 1024) * 4096 + (e + 1024);
					d.has(r) || (d.add(r), N(a, t, e, e, n, n) && S.push([e, n]));
				}, w = (e, n, r, i, o) => {
					let s = e + r, c = n + i;
					for (let e = 0; e < o; e++) {
						let e = (c + 1024) * 4096 + (s + 1024);
						if (!d.has(e) && N(a, t, s, s, c, c)) {
							d.add(e), S.push([s, c]);
							return;
						}
						s += r, c += i;
					}
				}, T = i > 0 && a.placed[i] === 1, E = T ? a.c0[i] : a.bbC0, D = T ? a.c1[i] : a.bbC1, O = T ? a.r0[i] : a.bbR0, k = T ? a.r1[i] : a.bbR1;
				for (let e = 0; e < o.length; e++) {
					let { other: t, flowFromOther: n } = o[e], r = I(a, t), i = L(a, t);
					w(r, i, 1, 0, 14), w(r, i, 0, 1, 14), n || (w(r, i, -1, 0, 10), w(r, i, 0, -1, 10)), T && (C(r, O), C(r, k), C(r, k + 1), C(r, O - 1), C(E, i), C(D, i), C(D + 1, i), C(E - 1, i));
				}
				if (T) {
					if ((D - E + 1) * (k - O + 1) <= 30) for (let e = O - 1; e <= k + 1; e++) for (let t = E - 1; t <= D + 1; t++) C(t, e);
					else {
						for (let e = E - 1; e <= D + 1; e++) C(e, O - 1), C(e, O), C(e, k), C(e, k + 1);
						for (let e = O; e <= k; e++) C(E - 1, e), C(E, e), C(D, e), C(D + 1, e);
					}
				} else {
					let e = u[l];
					for (let t = 0; t < e.length; t++) {
						let n = e[t];
						if (n === c || !a.placed[n]) continue;
						let [r, i, o, s] = M(a, n), l = Math.round((o + s) * .5), u = Math.round((r + i) * .5), d = p[c] + 1, f = h[c] + 1;
						C(i + d, o + h[c]), C(i + d, l), C(i + d, s), C(r + p[c], s + f), C(u, s + f), C(i, s + f), C(r - 1 - m[c], o), C(r, o - 1 - g[c]);
					}
				}
				let A = p[c] + 1, j = h[c] + 1;
				if (C(a.bbC1 + A, a.bbR0 + j), C(a.bbC1 + A, Math.round((a.bbR0 + a.bbR1) * .5)), C(a.bbC0 + A, a.bbR1 + j), C(Math.round((a.bbC0 + a.bbC1) * .5), a.bbR1 + j), S.length === 0) for (let e = 1; e <= 32 && S.length === 0; e++) C(a.bbC1 + e, a.bbR0), C(a.bbC0, a.bbR1 + e);
				let H = a;
				if (S.length === 0 && T) {
					let e = i;
					for (; r.parent[e] > 0;) e = r.parent[e];
					let n = yl(a), o = n.bbC1 + 2 - n.c0[e];
					R(n, e, o, 0), H = n;
					let s = n.c1[i], c = n.r0[i], l = n.r1[i], u = n.c0[i];
					for (let [e, r] of [
						[s + 1, c],
						[u, l + 1],
						[s + 1, l],
						[n.bbC1 + 2, c]
					]) if (N(n, t, e, e, r, r)) {
						S.push([e, r]);
						break;
					}
				}
				let W = S;
				if (!T && c !== t && e.subLeaves[c].length >= 2 && S.length > 1) {
					let e = S.filter(([e, n]) => N(H, t, e, e + 1, n, n) || N(H, t, e, e, n, n + 1) || N(H, t, e - 1, e, n, n) || N(H, t, e, e, n - 1, n));
					e.length > 0 && (W = e);
				}
				let G = V(H), K = [], q = 0, J = H.bbC0, ee = H.bbR0, te = [];
				if (!T && f >= 0) {
					let t = e.unitAdj.get(l)?.[f] ?? [], n = s[l], r = -1;
					for (let e of t) {
						let t = n[e.to].members[0];
						if (!H.placed[t]) continue;
						let i = H.c0[t], a = H.c1[t], o = H.r0[t], s = H.r1[t];
						if (te.push({
							midC: (i + a) * .5,
							midR: (o + s) * .5,
							c0: i,
							c1: a,
							r0: o,
							r1: s,
							w: e.weight,
							flowDir: e.flowDir
						}), _ && e.weight > r) {
							let t = _[e.to * v + f];
							t !== 0 && (r = e.weight, q = t, J = a, ee = s);
						}
					}
				}
				for (let e = 0; e < W.length; e++) {
					let [n, r] = W[e], a = 0;
					for (let e = 0; e < o.length; e++) {
						let { ei: i, other: s } = o[e];
						a += z(H, i, t, n, r, s).cost;
					}
					if (te.length > 0 && c !== t) for (let e = 0; e < te.length; e++) {
						let t = te[e];
						a += .25 * t.w * (Math.abs(n - t.midC) + Math.abs(r - t.midR)), (t.flowDir < 0 && r <= t.r1 && (n < t.c0 || r < t.r0 && n <= t.c1) || t.flowDir > 0 && t.r0 <= r && (t.c1 < n || t.r1 < r && t.c0 <= n)) && (a += 14 * Math.abs(t.flowDir));
					}
					if (T) {
						let e = H.c1[i], t = H.r1[i], o = Math.max(n, e), s = Math.max(r, t);
						b > 0 && (a += .55 * b * (o - n)), x > 0 && (a += .55 * x * (s - r));
					} else q === 1 ? n <= J && (a += 4) : q === 2 && r <= ee && (a += 4);
					let s = Math.min(n, H.bbC0), l = Math.max(n, H.bbC1), u = Math.min(r, H.bbR0), d = Math.max(r, H.bbR1), f = 0;
					if (T) {
						let e = H.c0[i], t = H.c1[i], a = H.r0[i], o = H.r1[i];
						f = Math.max(t, n) - Math.min(e, n) - (t - e) + (Math.max(o, r) - Math.min(a, r) - (o - a));
					}
					let p = H.edgeCost + a + B(s, l, u, d, G + f);
					K.push({
						c: n,
						r,
						deltaEdge: a,
						total: p
					});
				}
				K.sort((e, t) => e.total - t.total);
				let Y = Math.min(4, K.length);
				for (let e = 0; e < Y; e++) {
					let n = K[e], r = yl(H);
					P(r, t, n.c, n.r);
					for (let e = 0; e < o.length; e++) {
						let { ei: i, other: a } = o[e], s = z(H, i, t, n.c, n.r, a), c = I(H, a), l = L(H, a);
						F(r, n.c, n.r, s.mx, s.my, t, a), F(r, s.mx, s.my, c, l, t, a);
					}
					r.edgeCost = H.edgeCost + n.deltaEdge, r.score = n.total, y.push(r);
				}
			}
			U = K(y);
		} else if (n.kind === "finishGroup") {
			let e = n.g, t = l[e];
			if (t.length === 0) {
				for (let t of U) t.finished[e] = 1;
				continue;
			}
			for (let e of t) W.push(e);
			for (let n of U) {
				let i = n.placed[e] ? n.c0[e] : n.bbC1 + 1, a = n.placed[e] ? n.c1[e] : i, o = n.placed[e] ? n.r0[e] : n.bbR0, s = n.placed[e] ? n.r1[e] : o, c = /* @__PURE__ */ new Map();
				for (let e of t) {
					let t = n.side[e], l = c.get(t);
					l || (l = /* @__PURE__ */ new Set(), c.set(t, l));
					let u = d[e], f = 0, p = 0;
					for (let i = 0; i < u.length; i++) {
						let a = r.edges[u[i]], o = a.u === e ? a.v : a.u;
						n.placed[o] && (f += t < 2 ? n.row[o] : n.col[o], p++);
					}
					let m = Math.round(p > 0 ? f / p : t < 2 ? (o + s) * .5 : (i + a) * .5);
					m = t < 2 ? Math.max(o, Math.min(s, m)) : Math.max(i, Math.min(a, m));
					let h = 0;
					for (; l.has(m);) h = h <= 0 ? -h + 1 : -h, m += h;
					l.add(m);
					let g = t === 0 ? i - 1 : t === 1 ? a + 1 : m, _ = t === 2 ? o - 1 : t === 3 ? s + 1 : m;
					for (let t = 0; t < u.length; t++) {
						let i = u[t], a = r.edges[i], o = a.u === e ? a.v : a.u;
						if (!n.placed[o]) continue;
						let s = z(n, i, e, g, _, o);
						n.edgeCost += s.cost, F(n, g, _, s.mx, s.my, e, o), F(n, s.mx, s.my, I(n, o), L(n, o), e, o);
					}
					P(n, e, g, _);
				}
				n.finished[e] = 1, n.score = n.edgeCost + B(n.bbC0, n.bbC1, n.bbR0, n.bbR1, V(n));
			}
		} else if (n.kind === "stampCopy") {
			let { follower: e, root: t, parent: i, stackedUnder: a } = n, o = f.get(e);
			if (!o) continue;
			for (let [, e] of o.leafPairs) W.push(e);
			let s = (n, i, a) => {
				let s = n.c0[t], c = n.r0[t];
				for (let [e, t] of o.leafPairs) {
					let o = i + (n.col[e] - s), l = a + (n.row[e] - c);
					n.side[t] = n.side[e];
					let u = d[t];
					for (let e = 0; e < u.length; e++) {
						let i = u[e], a = r.edges[i], s = a.u === t ? a.v : a.u;
						if (!n.placed[s]) continue;
						let c = z(n, i, t, o, l, s);
						n.edgeCost += c.cost, F(n, o, l, c.mx, c.my, t, s), F(n, c.mx, c.my, I(n, s), L(n, s), t, s);
					}
					P(n, t, o, l);
				}
				for (let [, e] of o.allPairs) n.finished[e] = 1;
				n.finished[e] = 1, n.score = n.edgeCost + B(n.bbC0, n.bbC1, n.bbR0, n.bbR1, V(n));
			};
			if (a >= 0) for (let e of U) s(e, e.c0[a], e.r1[a] + 1);
			else {
				let n = [];
				for (let r of U) {
					let a = r.c1[t] - r.c0[t], o = r.r1[t] - r.r0[t], c = /* @__PURE__ */ new Set(), l = [], d = (t, n) => {
						let i = (n + 1024) * 4096 + (t + 1024);
						c.has(i) || (c.add(i), N(r, e, t, t + a, n, n + o) && l.push([t, n]));
					}, f = u[i];
					for (let t of f) {
						if (t === e || !r.placed[t]) continue;
						let [n, i, s, c] = M(r, t);
						d(i + 1, s), d(n, c + 1), d(n - 1 - a, s), d(n, s - 1 - o);
					}
					if (d(r.bbC1 + 1, r.bbR0), d(r.bbC0, r.bbR1 + 1), l.length === 0) for (let e = 1; e <= 40 && l.length === 0; e++) d(r.bbC1 + e, r.bbR0), d(r.bbC0, r.bbR1 + e);
					let p = [];
					for (let [e, t] of l.slice(0, 12)) {
						let n = yl(r);
						s(n, e, t), p.push(n);
					}
					p.sort((e, t) => e.score - t.score);
					for (let e of p.slice(0, 3)) n.push(e);
				}
				U = K(n);
			}
		} else if (n.kind === "stampPile") {
			let { members: e, root: t, parent: r } = n;
			for (let t of e) {
				let e = f.get(t);
				if (e) for (let [, t] of e.leafPairs) W.push(t);
			}
			let i = [];
			for (let n of U) {
				let a = n.c1[t] - n.c0[t], o = n.r1[t] - n.r0[t], s = e.length * (o + 1) - 1, c = e[0], l = [], d = /* @__PURE__ */ new Set(), p = (e, t) => {
					let r = (t + 1024) * 4096 + (e + 1024);
					d.has(r) || (d.add(r), N(n, c, e, e + a, t, t + s) && l.push([e, t]));
				};
				for (let t of u[r]) {
					if (e.includes(t) || !n.placed[t]) continue;
					let [r, i, o, c] = M(n, t);
					p(i + 1, o), p(r, c + 1), p(r - 1 - a, o), p(r, o - 1 - s);
				}
				if (p(n.bbC1 + 1, n.bbR0), p(n.bbC0, n.bbR1 + 1), l.length === 0) for (let e = 1; e <= 48 && l.length === 0; e++) p(n.bbC1 + e, n.bbR0), p(n.bbC0, n.bbR1 + e);
				let m = [], h = n.c0[t], g = n.r0[t];
				for (let [t, r] of l.slice(0, 8)) {
					let i = yl(n);
					for (let a = 0; a < e.length; a++) {
						let s = e[a], c = f.get(s);
						if (!c) continue;
						let l = r + a * (o + 1);
						for (let [e, r] of c.leafPairs) {
							let a = t + (n.col[e] - h), o = l + (n.row[e] - g);
							i.side[r] = n.side[e], P(i, r, a, o);
						}
						for (let [, e] of c.allPairs) i.finished[e] = 1;
						i.finished[s] = 1;
					}
					i.score = i.edgeCost + B(i.bbC0, i.bbC1, i.bbR0, i.bbR1, V(i)), m.push(i);
				}
				m.sort((e, t) => e.score - t.score);
				for (let e of m.slice(0, 2)) i.push(e);
			}
			U = K(i);
		}
	}
	let q = new Nc(e), J, ee;
	for (let t = 0; t < Math.min(4, U.length); t++) {
		let n = U[t], i = new ls(e);
		i.side.set(n.side);
		let a = 1 << 29, s = 1 << 29;
		for (let t = 0; t < e.leaves.length; t++) {
			let r = e.leaves[t];
			n.col[r] < a && (a = n.col[r]), n.row[r] < s && (s = n.row[r]);
		}
		for (let t = 0; t < e.leaves.length; t++) {
			let r = e.leaves[t];
			i.col[r] = n.col[r] - a, i.row[r] = n.row[r] - s;
		}
		if (i.recomputeSpans(), e.writtenLikes.length > 0 && i.syncWrittenLike(), i.validate() !== "") {
			for (let t = 0; t < e.groupsDeep.length; t++) {
				let n = e.groupsDeep[t];
				if (!(n > 0 && o[n])) {
					if (!i.legalizeGroup(n, -1, -1)) break;
					e.writtenByRoot.has(n) && i.syncWrittenLike();
				}
			}
			e.writtenLikes.length > 0 && i.syncWrittenLike();
		}
		if (i.compressEmpty(), i.validate() !== "") continue;
		let c = q.setBase(i), u = i.clone();
		for (let t of e.leafGroups) {
			let n = e.coreKids[t];
			if (n.length < 2) continue;
			let a = l[t].length > 0, o = e.inWrittenLeader[t] === 1, s = i.c0[t], f = i.c1[t], p = i.r0[t], m = i.r1[t];
			u.copyFrom(i);
			let h = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Set(), _ = [...n].sort((e, t) => r.flowIdx[e] - r.flowIdx[t]), v = !0;
			for (let e of _) {
				let n = d[e], i = 0, a = 0, o = 0;
				for (let s = 0; s < n.length; s++) {
					let c = r.edges[n[s]], l = c.u === e ? c.v : c.u;
					if (r.parent[l] === t && !h.has(l)) continue;
					let d = Math.round((u.c0[l] + u.c1[l]) * .5), f = Math.round((u.r0[l] + u.r1[l]) * .5), p = r.parent[l] === t ? 1 : 2.2;
					i += p * d, a += p * f, o += p;
				}
				let c = o > 0 ? i / o : (s + f) * .5, l = o > 0 ? a / o : (p + m) * .5, _ = u.col[e], y = u.row[e], b = 1e400;
				for (let i = p; i <= m; i++) for (let a = s; a <= f; a++) {
					let o = i * 4096 + a;
					if (g.has(o)) continue;
					let s = Math.abs(a - c) + Math.abs(i - l);
					for (let o = 0; o < n.length; o++) {
						let c = r.edges[n[o]];
						if (c.kind !== 0) continue;
						let l = c.u === e ? c.v : c.u;
						if (r.parent[l] === t && !h.has(l)) continue;
						let d = Math.round((u.c0[l] + u.c1[l]) * .5), f = Math.round((u.r0[l] + u.r1[l]) * .5);
						c.u === l && c.v === e ? !(i > f) && (a < d || i < f && a <= d) && (s += 50) : c.u === e && c.v === l && !(f > i) && (d < a || f < i && d <= a) && (s += 50);
					}
					s < b && (b = s, _ = a, y = i);
				}
				if (!Number.isFinite(b)) {
					v = !1;
					break;
				}
				u.col[e] = _, u.row[e] = y, u.c0[e] = u.c1[e] = _, u.r0[e] = u.r1[e] = y, h.add(e), g.add(y * 4096 + _);
			}
			if (v && (u.recomputeSpans(), a && u.alignPins(t), o && u.syncWrittenLike(), u.compressEmpty(), u.validate() === "")) {
				let e = q.evalTrial(u);
				kc(e, c) < 0 ? (q = q.commitTrial(u), i.copyFrom(u), c = e) : q.abortTrial(i);
			}
		}
		(!ee || kc(c, ee) < 0) && (ee = c, J = i);
	}
	return J;
}
// src/layout/flow/jobs.ts
function Cl(e) {
	let t = /* @__PURE__ */ new Set();
	return e.filter(({ print: e }) => !t.has(e) && (t.add(e), !0));
}
var wl = (e) => ({
	key: `draw ${e.print}`,
	kind: "draw",
	picture: e
});
// src/layout/flow/doer.ts
function Tl(e) {
	let t = JSON.stringify(e), n = 0xdeadbeef, r = 0x41c6ce57;
	for (let e = 0; e < t.length; e++) {
		let i = t.charCodeAt(e);
		n = Math.imul(n ^ i, 0x9e3779b1), r = Math.imul(r ^ i, 0x5f356495);
	}
	return n = Math.imul(n ^ n >>> 16, 0x85ebca6b) ^ Math.imul(r ^ r >>> 13, 0xc2b2ae35), r = Math.imul(r ^ r >>> 16, 0x85ebca6b) ^ Math.imul(n ^ n >>> 13, 0xc2b2ae35), 4294967296 * (2097151 & r) + (n >>> 0);
}
function* El() {
	for (let e = 7;;) e = (e * 0x41c64e6d + 12345) % 0x80000000, yield e / 0x80000000;
}
var Dl = [], Ol = El();
function kl(e) {
	for (; Dl.length <= e;) Dl.push(Array.from({ length: 3 }, () => Ol.next().value));
	return Dl[e];
}
var Al = 1e5, jl = (e) => e.asks + 10 * e.stats.astray + 200 * e.stats.unstacked, Ml = class {
	bare;
	prm;
	fold;
	options;
	first;
	m;
	eng;
	flow = [];
	finished = /* @__PURE__ */ new Map();
	finishedMost;
	shaken;
	round;
	count = {
		tried: 0,
		taken: 0
	};
	gridMeta;
	apartMeta;
	firstCellsCache;
	drawnScanCache;
	constructor(e, t, n, r, i, a, o) {
		this.bare = e, this.prm = t, this.fold = n, this.options = r, this.first = a, this.m = i ?? jr(e, t), this.eng = new Ro(this.m, {
			...t,
			fold: n
		}, r), a && this.eng.take(a), o && (this.firstCellsCache = o), this.finishedMost = Math.ceil(Al / this.m.n);
		for (let { kind: e, u: t, v: n } of this.m.edges) e === 0 && this.flow.push([this.m.ids[t], this.m.ids[n]]);
	}
	get given() {
		let { bare: e, prm: t, fold: n, options: r, first: i, firstCellsCache: a } = this;
		return {
			bare: e,
			prm: t,
			fold: n,
			options: r,
			...i ? { first: i } : {},
			...a ? { firstCells: a } : {}
		};
	}
	do(e) {
		let t = {
			tried: 0,
			taken: 0
		};
		switch (this.count = t, e.kind) {
			case "start": return {
				picture: this.start(e.at, e.strict),
				count: t
			};
			case "list": return {
				listed: this.list(e.kept),
				count: t
			};
			case "try": {
				let n = this.try(e);
				return n ? {
					picture: n,
					count: t
				} : { count: t };
			}
			case "draw": return {
				lines: this.draw(e.picture.layout),
				count: t
			};
			case "moves": return {
				moved: this.moves(e),
				count: t
			};
			case "lot": return {
				...this.lot(e),
				count: t
			};
			case "gridStart": return {
				picture: this.gridStart(e.first, e.slot),
				count: t
			};
			case "gridChain": {
				let { pictures: n, shaken: r, temp: i } = this.gridChain(e);
				return i === void 0 ? {
					pictures: n,
					count: t,
					shaken: r
				} : {
					pictures: n,
					count: t,
					shaken: r,
					temp: i
				};
			}
			case "gridPolish": {
				let { picture: n, shaken: r } = this.gridPolish(e);
				return {
					picture: n,
					count: t,
					shaken: r
				};
			}
			case "gridDrawnCands": return {
				pictures: this.gridDrawnCands(e),
				count: t
			};
			case "gridDrawnScan": return {
				scanned: this.gridDrawnScan(e),
				count: t
			};
			case "gridDrawnEval": return {
				evaluated: this.gridDrawnEval(e),
				count: t
			};
			case "gridLot": return {
				...this.gridLot(e),
				count: t
			};
		}
	}
	ensureApartMeta() {
		return $.apart ? (this.apartMeta ||= Uo(this.eng, !0), this.apartMeta) : this.ensureGridMeta();
	}
	ensureGridMeta() {
		return this.gridMeta ||= Uo(this.eng), this.gridMeta;
	}
	handOverGrid(e, t, n) {
		return this.handOverSnap(e.snap(), t, n);
	}
	handOverSnap(e, t, n) {
		let { eng: r, prm: i } = this;
		r.setGridCells(e);
		let a = r.finish(), o = {
			...Ya(r.m, a, i),
			unlike: r.unlike
		}, s = aa(r), c = r.kept(), l = n ?? na(r.m, a, i.estimate) + (12 * (o.over - 1) + 5 * o.room + .3 * o.tracks + .25 * o.turned + .5 * o.parted + .3 * o.down + .5 * o.unlike);
		return {
			layout: a,
			...o,
			stats: s,
			kept: c,
			asks: l,
			print: Tl(a),
			origin: t
		};
	}
	gridStart(e, t) {
		let n = this.ensureGridMeta();
		this.firstCellsCache ||= (this.eng.take(e), this.eng.finish(), this.eng.extractCells());
		let r, i = globalThis.__GZ_START?.[t];
		if (i) {
			let e = i.cells;
			if (!e) {
				let t = new Ro(this.m, { ...this.eng.prm }, this.options);
				t.take(i.kept), t.finish(), e = t.extractCells();
			}
			let a = ls.fromSnap(n, e);
			if ((globalThis.__GZ_LOG ??= []).push({
				start: t,
				cells: !!i.cells,
				valid: a.validate()
			}), a.validate() === "" || a.legalizeFrom(0, -1, -1) && a.validate() === "") {
				if (i.remake) for (let e of n.leafGroups) {
					let t = a.c1[e] - a.c0[e], n = a.r1[e] - a.r0[e], r = a.clone();
					Ss(a, e, t >= n ? 0 : 1, 0) && a.validate() === "" || a.copyFrom(r);
				}
				if (i.scramble) {
					for (let e of n.leafGroups) {
						let t = n.coreKids[e].filter((e) => !n.m.phantom[e] && !n.inWrittenFollower[e]), r = t.map((e) => [a.col[e], a.row[e]]), i = Math.ceil(t.length / 2);
						for (let e = 0; e < t.length; e++) {
							let n = r[(e + i) % t.length];
							a.col[t[e]] = n[0], a.row[t[e]] = n[1];
						}
					}
					a.recomputeSpans(), a.syncWrittenLike(), a.validate() !== "" && a.legalizeFrom(0, -1, -1);
				}
				r = a;
			}
		} else if (t === 0) r = _l(n, this.firstCellsCache, 0);
		else if (t >= 1 && t <= 3 && this.prm.starts.length > 0) {
			let e = [
				0,
				1,
				3
			][t - 1] % this.prm.starts.length, i = this.eng.prm, a = new Ro(this.m, {
				...i,
				...this.prm.starts[e]
			}, this.options);
			a.arrangeAll(), a.improveAll(1), a.stackLike() && a.improveAll(1), Object.assign(a.prm, i), a.finish();
			let o = ls.fromSnap(n, a.extractCells());
			(o.validate() === "" || o.legalizeFrom(0, -1, -1) && o.validate() === "") && (r = o);
		} else if (t >= 4 && t <= 7 && !n.lockedGroups[0]) {
			let e = cl[[
				1,
				0,
				2,
				5
			][t - 4]];
			r = Sl(n, this.firstCellsCache.side, e);
		}
		return r?.validate() !== "" && (r = n.lockedGroups[0] ? ls.fromSnap(n, this.firstCellsCache) : _l(n, this.firstCellsCache, t)), this.handOverGrid(r, t);
	}
	gridChain(e) {
		let t = this.ensureApartMeta(), n = tl(t, ls.fromSnap(t, e.snap), e.seed, {
			maxSettleRounds: 5,
			partMost: 32,
			shakes: e.shakes,
			shakeMost: 16,
			maxElites: 2,
			maxTries: e.maxTries,
			saSteps: e.sa,
			anneal: e.anneal,
			saFrom: e.saFrom,
			saStop: e.saStop,
			saTemp: e.saTemp,
			saStride: e.saStride,
			saWork: e.saWork
		});
		return this.count.tried += n.tried, this.count.taken += n.taken, {
			pictures: [...n.elites.map((n) => this.handOverGrid(ls.fromSnap(t, n.snap), e.origin)), ...(n.taps ?? []).map((n) => this.handOverGrid(ls.fromSnap(t, n), e.origin)).sort((e, t) => jl(e) - jl(t)).slice(0, $.tapKeep ?? 3)],
			shaken: {
				tried: n.shakenTried,
				taken: n.shakenTaken
			},
			temp: n.temp
		};
	}
	gridPolish(e) {
		let t = this.ensureApartMeta(), n = ls.fromSnap(t, e.snap), r = al(this.eng, t, n, this.prm, {
			rounds: 5,
			partMost: 26,
			topK: 3,
			maxPass0Evals: e.maxPass0Evals,
			seed: e.seed,
			shakes: e.shakes
		});
		return this.count.tried += r.cellTried + r.pass0Tried, this.count.taken += r.taken, {
			picture: this.handOverGrid(r.st, e.origin, r.asks),
			shaken: {
				tried: r.shakenTried,
				taken: r.shakenTaken
			}
		};
	}
	gridDrawnCands(e) {
		let t = this.ensureApartMeta(), n = ls.fromSnap(t, e.snap), { cands: r, tried: i } = sl(this.eng, t, n, this.prm, e.maxCands, 5, e.share);
		return this.count.tried += i, r.map(({ st: t, asks: n }) => this.handOverGrid(t, e.origin, n));
	}
	gridDrawnScan(e) {
		let t = this.ensureApartMeta();
		this.drawnScanCache ??= {};
		let { scanned: n, tried: r } = ol(t, e.snap, 5, e.share, 8, this.drawnScanCache);
		return this.count.tried += r, n;
	}
	gridDrawnEval(e) {
		let t = [];
		for (let { idx: n, snap: r } of e.items) this.count.tried++, t.push({
			idx: n,
			pic: this.handOverSnap(r, e.origin)
		});
		return t;
	}
	gridLot(e) {
		let t = this.ensureApartMeta(), n = Xc(t, ls.fromSnap(t, e.snap), e.at, e.wide, {
			rounds: $.lotRepair ?? 3,
			most: $.lotMost ?? 16,
			maxTries: $.lotTries ?? 4e3
		});
		if (!n) return { none: !0 };
		this.count.tried += n.tried;
		let r = this.handOverGrid(n.st, e.origin);
		return {
			picture: r,
			lines: r.print !== e.print && sa(r.stats, e.stats) <= 0 ? this.draw(r.layout) : void 0
		};
	}
	handOver(e, t = 0, n = this.foretold(e), r) {
		let { layout: i, over: a, room: o, tracks: s, turned: c, parted: l, down: u, unlike: d, stats: f, eng: p } = e, { kept: m } = e;
		return m ||= (e.restore(), p.kept()), {
			layout: i,
			over: a,
			room: o,
			tracks: s,
			turned: c,
			parted: l,
			down: u,
			unlike: d,
			stats: f,
			kept: m,
			asks: n,
			print: r ?? Tl(i),
			origin: t
		};
	}
	pictureOf(e) {
		let { layout: t, over: n, room: r, tracks: i, turned: a, parted: o, down: s, unlike: c, stats: l, kept: u } = e, { eng: d } = this;
		return {
			layout: t,
			over: n,
			room: r,
			tracks: i,
			turned: a,
			parted: o,
			down: s,
			unlike: c,
			stats: l,
			eng: d,
			kept: u,
			restore: () => d.take(u)
		};
	}
	draw(e) {
		return $t()?.(this.bare, e, this.flow);
	}
	drawAll(e) {
		return en(this.bare, e, this.flow);
	}
	foretold(e) {
		return Xa(this.m, e, this.prm);
	}
	finishTold() {
		let { eng: e, finished: t, prm: n } = this, r = e.signature(), i = t.get(r);
		if (i) return i;
		let a = e.finish(), o = {
			...Ya(e.m, a, n),
			unlike: e.unlike
		}, s = {
			layout: a,
			...o,
			stats: aa(e),
			asks: this.foretold({
				layout: a,
				...o
			})
		};
		return t.size >= this.finishedMost && t.delete(t.keys().next().value), t.set(r, s), s;
	}
	keepTold(e) {
		let { eng: t } = this, n = t.kept(), { layout: r, over: i, room: a, tracks: o, turned: s, parted: c, down: l, unlike: u, stats: d } = e;
		return {
			layout: r,
			over: i,
			room: a,
			tracks: o,
			turned: s,
			parted: c,
			down: l,
			unlike: u,
			stats: d,
			eng: t,
			kept: n,
			restore: () => t.take(n)
		};
	}
	start(e, t) {
		let { prm: n } = this, r = this.eng.prm, i = new Ro(this.m, {
			...r,
			...(t ? n.strict : n.starts)[e]
		}, this.options);
		return i.arrangeAll(), i.improveAll(1), Object.assign(i.prm, r), this.handOver(ia(i, r), 1 + e + (t ? n.starts.length : 0));
	}
	list(e) {
		let { eng: t } = this;
		return t.take(e), t.moves().map(({ more: e, how: t, stages: n }) => n === void 0 ? {
			more: e,
			how: t
		} : {
			more: e,
			how: t,
			stages: n
		});
	}
	try({ from: e, how: t }) {
		let { eng: n, prm: r, count: i } = this;
		i.tried++, n.take(e.kept), n.make(t);
		let a = this.finishTold(), o = sa(a.stats, e.stats);
		if (o < 0 || o === 0 && a.asks < e.asks - r.settleGain) return i.taken++, this.handOver(this.keepTold(a), e.origin, a.asks);
	}
	goOn(e, t, n) {
		let { prm: r, count: i } = this;
		e.picture.restore(), e.ended = !0;
		let a = /* @__PURE__ */ new Set(), { eng: o } = e.picture, s = o.moves(e.tried, t, r.settleTries, r.settlePlaces);
		for (let o of s) {
			if (o.stages !== void 0 && a.has(o.stages)) continue;
			i.tried++;
			let { eng: s, stats: c } = e.picture;
			o.apply();
			let l = this.finishTold(), u = sa(l.stats, c);
			if ((u < 0 || u === 0 && l.asks < e.asks - r.settleGain) && !this.barredFrom(l, n)) {
				e.picture = this.keepTold(l), e.asks = l.asks, e.ended = !1, o.stages !== void 0 && a.add(o.stages);
				for (let e of s.around([o.part])) t.add(e);
				i.taken++;
			} else e.tried.add(o.more), e.picture.restore();
		}
	}
	barredFrom(e, t) {
		return e.print ??= Tl(e.layout), t.has(e.print);
	}
	moves({ picture: e, tried: t, seen: n, round: r, part: i }) {
		let { eng: a, count: o } = this, { round: s } = this;
		if (s?.name !== r) {
			let n = this.pictureOf(e);
			n.restore(), s = {
				name: r,
				now: n,
				moves: a.moves(new Set(t))
			}, this.round = s;
		}
		let { now: c, moves: l } = s, u = new Set(n), d = [];
		for (let t = i; t < l.length; t += 24) {
			let n = l[t];
			o.tried++, c.restore(), n.apply();
			let r = this.finishTold(), i = sa(r.stats, c.stats) <= 0;
			i && (r.print ??= Tl(r.layout));
			let a = i ? r.print : void 0, s = a !== void 0 && !u.has(a);
			s && u.add(a);
			let f = s ? this.handOver(this.keepTold(r), e.origin, r.asks, a) : void 0;
			d.push({
				more: n.more,
				print: a,
				picture: f
			});
		}
		return d;
	}
	lot({ picture: e, at: t, wide: n, before: r, seen: i, barred: a, scope: o }) {
		let { eng: s, count: c } = this;
		s.take(e.kept);
		let l = this.picks(`${o} ${e.print}`, t, n, r);
		if (!l) return { none: !0 };
		let u = [], d = /* @__PURE__ */ new Set();
		for (let { part: e, stages: t, apply: n } of l) t !== void 0 && d.has(t) || (t !== void 0 && d.add(t), n(), u.push(e));
		let f = this.finishTold(), p = {
			picture: this.keepTold(f),
			asks: f.asks,
			tried: /* @__PURE__ */ new Set(),
			ended: !1
		};
		c.tried++;
		let m = s.around(u), h = new Set([...m].filter((e) => !u.includes(e))), g = new Set(i.slice(0, a));
		this.goOn(p, h, g);
		for (let e of h) m.add(e);
		for (p.ended = !1; !p.ended;) this.goOn(p, m, g);
		let _ = this.handOver(p.picture, e.origin, p.asks);
		return {
			picture: _,
			lines: !i.includes(_.print) && sa(_.stats, e.stats) <= 0 ? this.draw(_.layout) : void 0
		};
	}
	picks(e, t, n, r) {
		let i = this.shaken?.base === e ? this.shaken : void 0, a = i !== void 0 && i.wides.length <= r.length && i.wides.every((e, t) => e === r[t]) ? i : {
			base: e,
			moves: i?.moves ?? this.eng.moves(),
			wides: [],
			parts: /* @__PURE__ */ new Set(),
			made: /* @__PURE__ */ new Set()
		};
		this.shaken = a;
		let { moves: o, wides: s, parts: c, made: l } = a;
		if (o.length === 0) return;
		let u = o.map((e, t) => t), d = (e) => e.map((e) => {
			let t = u.filter((e) => !c.has(o[e].part)), n = t.length > 0 ? t : u.filter((e) => !l.has(e)), r = n.length > 0 ? n : u, i = r[Math.floor(e * r.length)], a = o[i];
			return c.add(a.part), l.add(i), a;
		}), f = t - r.length;
		for (; s.length < r.length;) {
			let e = r[s.length];
			d(kl(f + s.length).slice(0, e)), s.push(e);
		}
		return s.push(n), d(kl(t).slice(0, n));
	}
}, Nl = () => Pl;
function Pl(e, t) {
	let n, r = () => {
		n?.handed.done(), n = void 0;
	};
	try {
		for (let i = t.next();;) {
			if (i.done) return i.value;
			let { need: a, likely: o } = i.value;
			if (a.kind !== "draw") {
				r(), i = t.next(e.do(a));
				continue;
			}
			if (!n?.keys.includes(a.key)) {
				r();
				let t = [a, ...o.filter((e) => e.kind === "draw")], i = t.map(({ picture: e }) => e.layout);
				n = {
					keys: t.map(({ key: e }) => e),
					handed: e.drawAll(i)
				};
			}
			let s = n.handed.take(n.keys.indexOf(a.key));
			i = t.next({
				lines: s,
				count: {
					tried: 0,
					taken: 0
				}
			});
		}
	} finally {
		r();
	}
}
// src/layout/flow/settle.ts
var Fl = (e, t) => sa(e.stats, t.stats) || e.asks - t.asks, Il = (e) => e.asks + 10 * e.stats.astray + 200 * e.stats.unstacked, Ll = 8, Rl = 5, zl = 3, Bl = 8, Vl = 8, Hl = .25;
function* Ul(e, t, n) {
	let r = {
		rounds: 0,
		tried: 0,
		taken: 0
	};
	if (t.settle <= 0 || n <= 0) {
		let n = [e];
		if (t.starts.length > 0) {
			let e = Array.from({ length: t.starts.length }, (e, t) => ({
				key: `start ${t}`,
				kind: "start",
				at: t,
				strict: !1
			}));
			for (let t = 0; t < e.length; t++) {
				let { picture: r } = yield {
					need: e[t],
					likely: e.slice(t + 1)
				};
				r && n.push(r);
			}
		}
		let i = Cl(n).sort(Fl);
		if (i[0]?.stats.astray && t.strict.length > 0) {
			let e = Array.from({ length: t.strict.length }, (e, t) => ({
				key: `strict ${t}`,
				kind: "start",
				at: t,
				strict: !0
			}));
			for (let t = 0; t < e.length; t++) {
				let { picture: n } = yield {
					need: e[t],
					likely: e.slice(t + 1)
				};
				n && i.push(n);
			}
			i = Cl(i).sort(Fl);
		}
		let a = i[0].stats, o = i.filter((e) => sa(e.stats, a) <= 0), s = o.includes(e) ? [e, ...o.filter((t) => t !== e)] : o, c = s.map(wl), l = [], u = s[0], d;
		for (let t = 0; t < c.length; t++) {
			let n = s[t], { lines: r } = yield {
				need: c[t],
				likely: c.slice(t + 1)
			};
			if (!r) continue;
			let i = {
				...n,
				lines: r
			}, a = _a(i), o = !1;
			if (!d) u = n, d = a, o = !0;
			else {
				let t = sa(n.stats, u.stats);
				(t < 0 || t === 0 && va(a, d, u === e ? Hl : 0)) && (u = n, d = a, o = !0);
			}
			l.push({
				...ya(i),
				taken: o
			});
		}
		return {
			picture: u,
			from: i.length,
			settled: r,
			drawn: r,
			shaken: r,
			judged: l
		};
	}
	let i = t.starts.length > 0 ? Ll : 1, a = Array.from({ length: i }, (t, n) => {
		let r = i - 1 - n;
		return {
			key: `gstart ${r}`,
			kind: "gridStart",
			first: e.kept,
			slot: r
		};
	}), o = Array(i).fill(void 0);
	for (let e = 0; e < a.length; e++) {
		let t = yield {
			need: a[e],
			likely: a.slice(e + 1)
		};
		t.picture && (o[i - 1 - e] = t.picture);
	}
	let s = o.filter((e) => e !== void 0), c = Cl(s), l = c.length > 0 ? c : s, u = Math.round(Math.max(1800, Math.round((n + 1) * 16)) * ($.chain ?? 1)), d = t.shake > 0 ? $.chainShakes ?? 6 : 0, f = t.shake > 0 ? $.polishShakes ?? 10 : 0, p = t.starts.length > 0 ? Ll : 1, m = $.sa === void 0 ? void 0 : Math.round(($.saBase ?? 0) + (n + 1) * $.sa), h = $.plan, g = m === void 0 ? 1 : Math.max(1, h?.length ?? $.phases ?? 1), _ = $.shares ?? [], v = (e) => $.work ? { saWork: _[e] ?? 1 / g } : {}, y = {
		tried: 0,
		taken: 0
	}, b = {
		tried: 0,
		taken: 0
	}, x = [], S = g > 1 && p > 1 ? Math.max(1, h?.[0]?.[1] ?? $.n1 ?? p) : p;
	for (let e = 0; e < S; e++) {
		let t = l[e % l.length];
		t?.kept.cells && x.push({ pic: t });
	}
	let C = (e) => e <= 0 ? 0 : e >= g ? m : Math.floor(m * (h ? h[e - 1][0] : $.p1 !== void 0 && g === 2 ? $.p1 : e / g));
	for (let e = 0; e + 1 < g && m !== void 0 && x.length > 0; e++) {
		let t = x.map(({ pic: t, temp: n }, r) => ({
			key: `gchain ${e} ${r}`,
			kind: "gridChain",
			snap: t.kept.cells,
			seed: 1336 + r * 997 + e * 104729 + ($.seed ?? 0) * 15434,
			origin: t.origin,
			maxTries: u,
			shakes: 0,
			sa: m,
			anneal: !0,
			saFrom: C(e),
			saStop: C(e + 1),
			...v(e),
			...h ? { saStride: h[e][2] } : {},
			...n === void 0 ? {} : { saTemp: n }
		})), n = [];
		for (let e = 0; e < t.length; e++) {
			let r = yield {
				need: t[e],
				likely: t.slice(e + 1)
			};
			y.tried += r.count.tried, y.taken += r.count.taken;
			let i = r.pictures?.[0];
			i && n.push({
				pic: i,
				temp: r.temp
			});
		}
		let r = Math.max(1, Math.min(n.length, h?.[e]?.[3] ?? $.keep ?? 4)), i = n.map((e, t) => ({
			x: e,
			i: t
		})).sort((e, t) => Il(e.x.pic) - Il(t.x.pic) || e.i - t.i).slice(0, r).map(({ x: e }) => e), a = h?.[e + 1]?.[1] ?? (e + 2 >= g ? Math.max(1, $.n2 ?? p) : x.length);
		x = Array.from({ length: p > 1 ? a : 1 }, (e, t) => i[t % i.length]);
	}
	let w = [];
	for (let e = 0; e < x.length; e++) {
		let { pic: t, temp: n } = x[e];
		w.push({
			key: `gchain ${e}`,
			kind: "gridChain",
			snap: t.kept.cells,
			seed: 1336 + e * 997 + (g > 1 ? (g - 1) * 104729 : 0) + ($.seed ?? 0) * 15434,
			origin: t.origin,
			maxTries: u,
			shakes: d,
			...m === void 0 ? {} : { sa: m },
			...$.saAll ? { anneal: $.saAll >= 2 ? e > 0 : !0 } : {},
			...g > 1 ? { saFrom: C(g - 1) } : {},
			...v(g - 1),
			...h ? { saStride: h[g - 1][2] } : {},
			...n === void 0 ? {} : { saTemp: n }
		});
	}
	let T = [...c];
	for (let e = 0; e < w.length; e++) {
		let t = yield {
			need: w[e],
			likely: w.slice(e + 1)
		};
		y.tried += t.count.tried, y.taken += t.count.taken, t.shaken && (b.tried += t.shaken.tried, b.taken += t.shaken.taken), t.pictures && T.push(...t.pictures);
	}
	let E = Cl(T).sort((e, t) => Il(e) - Il(t)), D = E.slice(0, $.wave1 ?? Rl), O = Cl(T).sort(Fl), k = new Set(D.map((e) => e.print)), A = D.filter((e) => sa(e.stats, O[0].stats) === 0).length;
	for (let e = D.length - 1, t = 0; e >= 0 && A * 2 < D.length;) {
		for (; t < O.length && k.has(O[t].print);) t++;
		let n = O[t];
		if (!n || sa(n.stats, O[0].stats) !== 0) break;
		for (; e >= 0 && sa(D[e].stats, O[0].stats) === 0;) e--;
		if (e < 0) break;
		D[e--] = n, k.add(n.print), A++;
	}
	let j = Math.round(Math.max(180, Math.round((n + 1) * 2.8)) * ($.evals ?? 1)), M = [];
	for (let e = 0; e < D.length; e++) {
		let t = D[e];
		t.kept.cells && M.push({
			key: `gpolish1 ${e}`,
			kind: "gridPolish",
			snap: t.kept.cells,
			origin: t.origin,
			seed: 7919 + e * 1009,
			maxPass0Evals: j,
			shakes: f
		});
	}
	let N = [];
	for (let e = 0; e < M.length; e++) {
		let t = yield {
			need: M[e],
			likely: M.slice(e + 1)
		};
		y.tried += t.count.tried, y.taken += t.count.taken, t.shaken && (b.tried += t.shaken.tried, b.taken += t.shaken.taken), t.picture && N.push(t.picture);
	}
	let P = Cl(N).sort(Fl).slice(0, $.wave2 ?? zl), F = Math.round(Math.max(160, Math.round((n + 1) * 2.2)) * ($.evals ?? 1)), I = [];
	for (let e = 0; e < P.length; e++) {
		let t = P[e];
		t.kept.cells && I.push({
			key: `gpolish2 ${e}`,
			kind: "gridPolish",
			snap: t.kept.cells,
			origin: t.origin,
			seed: 19001 + e * 2027,
			maxPass0Evals: F,
			shakes: f
		});
	}
	for (let e = 0; e < I.length; e++) {
		let t = yield {
			need: I[e],
			likely: I.slice(e + 1)
		};
		y.tried += t.count.tried, y.taken += t.count.taken, t.shaken && (b.tried += t.shaken.tried, b.taken += t.shaken.taken), t.picture && N.push(t.picture);
	}
	let L = [...M, ...I], R = Cl([...N, ...E.slice(0, 6)]).sort(Fl), z = R[0]?.stats ?? e.stats, B = [], V = /* @__PURE__ */ new Set(), H = (e) => {
		B.length >= Bl || V.has(e.print) || (V.add(e.print), B.push(e));
	};
	sa(e.stats, z) <= 0 && H(e);
	for (let e of R) sa(e.stats, z) <= 0 && H(e);
	for (let e of R) H(e);
	B.length === 0 && H(e);
	let U = B.map(wl), W = [], G = /* @__PURE__ */ new Set(), K = B[0], q;
	for (let t = 0; t < U.length; t++) {
		let n = B[t], { lines: r } = yield {
			need: U[t],
			likely: U.slice(t + 1)
		};
		if (G.add(n.print), !r) continue;
		let i = {
			...n,
			lines: r
		}, a = _a(i), o = !1;
		if (!q) K = n, q = a, o = !0;
		else {
			let t = sa(n.stats, K.stats);
			(t < 0 || t === 0 && va(a, q, K === e ? Hl : 0)) && (K = n, q = a, o = !0);
		}
		W.push({
			...ya(i),
			taken: o
		});
	}
	let J = {
		tried: 0,
		taken: 0
	}, ee = $.drRounds ?? 0, te = $.drDraws ?? 16, Y = 0;
	for (let t = 0; t < ee && q && K.kept.cells && Y < 2; t++) {
		let t = K, n = Array.from({ length: 8 }, (e, n) => ({
			key: `gdrawn ${t.print} ${Y} ${n}`,
			kind: "gridDrawnCands",
			snap: t.kept.cells,
			origin: t.origin,
			maxCands: Math.ceil(te * (Y + 1) * 2 / 8),
			share: n
		})), r = [];
		for (let e = 0; e < n.length; e++) {
			let t = yield {
				need: n[e],
				likely: n.slice(e + 1)
			};
			J.tried += t.count.tried, r.push(...t.pictures ?? []);
		}
		let i = Cl(r).filter((e) => !G.has(e.print) && sa(e.stats, t.stats) <= 0).sort((e, t) => sa(e.stats, t.stats) || e.asks - t.asks).slice(0, te), a = i.map(wl), o = !1;
		for (let t = 0; t < a.length; t++) {
			let n = i[t], { lines: r } = yield {
				need: a[t],
				likely: a.slice(t + 1)
			};
			if (G.add(n.print), !r) continue;
			let s = {
				...n,
				lines: r
			}, c = _a(s), l = sa(n.stats, K.stats), u = l < 0 || l === 0 && va(c, q, K === e ? Hl : .1);
			u && (K = n, q = c, o = !0, J.taken++), W.push({
				...ya(s),
				taken: u
			});
		}
		Y = o ? 0 : Y + 1;
	}
	if (ee === 0 && q && K.kept.cells) {
		let t = K.kept.cells, n = Array.from({ length: Bl }, (e, n) => ({
			key: `gdrawnScan ${K.print} ${n}`,
			kind: "gridDrawnScan",
			snap: t,
			share: n
		})), r = [];
		for (let e = 0; e < n.length; e++) {
			let t = yield {
				need: n[e],
				likely: n.slice(e + 1)
			};
			J.tried += t.count.tried, t.scanned && r.push(...t.scanned);
		}
		r.sort((e, t) => e.part - t.part);
		let i = /* @__PURE__ */ new Set(), a = [];
		for (let e of r) i.has(e.hash) || (i.add(e.hash), a.push(e));
		a.sort((e, t) => kc(e.score, t.score));
		let o = a.slice(0, 24), s = [];
		if (o.length > 0) {
			let e = [];
			for (let t = 0; t < Bl; t++) {
				let n = [];
				for (let e = t; e < o.length; e += Bl) n.push({
					idx: e,
					snap: o[e].snap
				});
				n.length > 0 && e.push({
					key: `gdrawnEval ${K.print} ${t}`,
					kind: "gridDrawnEval",
					items: n,
					origin: K.origin
				});
			}
			for (let t = 0; t < e.length; t++) {
				let n = yield {
					need: e[t],
					likely: e.slice(t + 1)
				};
				J.tried += n.count.tried, n.evaluated && s.push(...n.evaluated);
			}
			s.sort((e, t) => e.idx - t.idx);
		}
		let c = Cl(s.map((e) => e.pic).sort((e, t) => sa(e.stats, t.stats) || e.asks - t.asks).slice(0, Vl)).filter((e) => !G.has(e.print) && sa(e.stats, K.stats) <= 0).slice(0, Vl), l = c.map(wl);
		for (let t = 0; t < l.length; t++) {
			let n = c[t], { lines: r } = yield {
				need: l[t],
				likely: l.slice(t + 1)
			};
			if (G.add(n.print), !r) continue;
			let i = {
				...n,
				lines: r
			}, a = _a(i), o = sa(n.stats, K.stats), s = o < 0 || o === 0 && va(a, q, K === e ? Hl : .1);
			s && (K = n, q = a, J.taken++), W.push({
				...ya(i),
				taken: s
			});
		}
	}
	let ne = t.shake > 0 ? $.lotRounds ?? 0 : 0, X = $.lots ?? 8, Z = 0, re = 0;
	for (let t = 0; t < ne && q && K.kept.cells; t++) {
		let t = K, n = Array.from({ length: X }, (e, n) => ({
			key: `glot ${t.print} ${Z + n}`,
			kind: "gridLot",
			snap: t.kept.cells,
			origin: t.origin,
			print: t.print,
			stats: t.stats,
			at: Z + n,
			wide: (Z + n) % 2 == 0 ? $.lotWide ?? 2 : 1
		})), r = !1;
		for (let t = 0; t < n.length; t++) {
			let i = yield {
				need: n[t],
				likely: n.slice(t + 1)
			};
			b.tried += i.count.tried;
			let a = i.picture;
			if (!a || !i.lines || G.has(a.print)) continue;
			G.add(a.print);
			let o = {
				...a,
				lines: i.lines
			}, s = _a(o), c = sa(a.stats, K.stats), l = K === e ? Hl : $.lotBy ?? .1, u = c < 0 || c === 0 && va(s, q, l);
			u && (K = a, q = s, r = !0, re++), W.push({
				...ya(o),
				taken: u
			});
		}
		Z = r ? 0 : Z + X;
	}
	return b.taken += re, {
		picture: K,
		from: c.length,
		settled: {
			rounds: L.length,
			tried: y.tried,
			taken: y.taken
		},
		drawn: {
			rounds: +(J.taken > 0),
			tried: J.tried,
			taken: J.taken
		},
		shaken: {
			rounds: t.shake > 0 ? w.length * d + L.length : 0,
			tried: b.tried,
			taken: b.taken
		},
		judged: W
	};
}
// src/layout/flow2d.ts
function Wl(e) {
	let t = jr(e, Ar);
	return t.closing.map(({ u: e, v: n, way: r }) => ({
		from: t.ids[e],
		to: t.ids[n],
		loop: r.map((e) => t.ids[e])
	}));
}
function Gl(e, t = {}, n, r = Nl()) {
	r !== Pl && e.nodes.length;
	let i = Kl(e, t, n);
	return ql(i, i.search && r(i.search.doer, i.search.steps));
}
function Kl(e, t, n) {
	let r = {
		...Ar,
		...t
	}, i = Yl(e), a = jr(i, r), o = Xl(r, (e) => Zl(new Ro(a, { ...e }, n), e)), { evals: s, lines: c, copies: l, alike: u, pieceLined: d } = o.eng, f = {
		first: o,
		prm: r,
		options: n,
		noted: {
			evals: s,
			lines: c,
			copies: l.length,
			alike: u.length
		}
	};
	if (!d[0] || !$t()) return f;
	let p = new Ml(i, r, o.eng.prm.fold, n, a, o.eng.kept(), o.eng.extractCells()), m = o.eng.boxesOf(0).length - 1;
	return {
		...f,
		search: {
			doer: p,
			steps: Ul(p.handOver(o), r, m)
		}
	};
}
function ql({ first: e, prm: t, options: n, noted: r, search: i }, a) {
	let o = e;
	if (i && a) {
		let { from: e, settled: t, drawn: n, shaken: s, judged: c } = a;
		r.settled = {
			from: e,
			...t,
			drawn: n,
			shaken: s
		}, r.judged = c, o = i.doer.pictureOf(a.picture);
	}
	return o.eng.forget(), {
		picture: o,
		prm: t,
		options: n,
		noted: r
	};
}
function Jl({ picture: e, prm: t, options: n, noted: r }, i, a) {
	let o = jr(i, t);
	e.restore();
	let s = { ...r }, c = $l(e.eng, () => new Ro(o, { ...t }, n), o, s);
	return a && Object.assign(a, s), c;
}
function Yl(e) {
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
function Xl(e, t) {
	let n = t({
		...e,
		fold: 0
	});
	if (e.fold <= 0 || n.over <= 1 + 1e-6 || n.eng.lines === 0) return n;
	let r = t(e);
	return sa(r.stats, n.stats) <= 0 && r.over < n.over - 1e-6 ? r : n;
}
function Zl(e, t) {
	return e.arrangeAll(), Ql(e), ia(e, t);
}
function Ql(e) {
	e.improveAll(), e.stackLike() && e.improveAll(), e.unstacked() > 0 && e.stackRuns() && e.improveAll();
}
function $l(e, t, n, r) {
	let i = {
		unstacked: 0,
		astray: 0
	}, a = (e) => {
		e.names = n;
		let t = e.finish(), { unstacked: r, astray: a } = aa(e);
		return i.unstacked += r, i.astray += a, t;
	}, o = e.pieceLined[0] === !0, s = o ? a(e) : {
		nodes: En(),
		groups: En()
	}, c = +!!o, l = e, u = [];
	if (c < e.pieces.length) {
		l = t(), l.names = n, l.arrangeAll();
		for (let e = c; e < l.pieces.length; e++) l.usePiece(e), l.arrangeRoot(), Ql(l), u.push(a(l));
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
	return Object.assign(r, i, { mountSides: p }), eu(s, u);
}
function eu(e, t) {
	if (t.length === 0) return e;
	let n = {
		nodes: Object.assign(En(), e.nodes),
		groups: Object.assign(En(), e.groups)
	}, r = 1e400, i = -1e400, a = -1e400;
	for (let e of [...Object.values(n.nodes), ...Object.values(n.groups)]) r = Math.min(r, e.x), i = Math.max(i, e.x + e.width), a = Math.max(a, e.y + e.height);
	let o = r === 1e400, s = o ? mn.x : r, c = o ? mn.y : a + 44, l = o ? 1800 : Math.max(1800, i - r), u = s, d = c;
	for (let e of t) {
		let t = 0, r = 0;
		for (let n of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.max(t, n.x + n.width - mn.x), r = Math.max(r, n.y + n.height - mn.y);
		u > s && u + t > s + l && (u = s, c = d + 44, d = c);
		let i = u - mn.x, a = c - mn.y;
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
var tu = /* @__PURE__ */ new WeakMap();
function nu(e) {
	let t = tu.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of Yt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return tu.set(e, r), r;
}
function ru(e, t) {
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
function iu(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function au(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function ou(e, t) {
	return iu(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * iu(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && iu(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * iu(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
// src/layout/index.ts
function su() {
	return globalThis.__davFlowParams ?? {};
}
function cu(e) {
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
			_n(e.label, e.sub)
		]),
		e.steps.map((e) => [e.animations.map((e) => [
			e.from,
			e.to,
			e.direction,
			e.response === !0,
			e.from === e.to ? 0 : vn(e.label)
		]), e.statics.map((e) => [
			e.from,
			e.to,
			e.response === !0,
			vn(e.label)
		])]),
		su()
	]);
}
function lu(e) {
	return JSON.stringify(e.steps.map((e) => [e.animations.map((e) => e.style), e.statics.map((e) => [e.style, e.direction])]));
}
function uu(e) {
	return `${cu(e)}\n${lu(e)}`;
}
var du;
function fu(e) {
	let t = uu(e);
	return du?.key !== t && (du = {
		key: t,
		layout: mu(e)
	}), du.layout;
}
var pu;
function mu(e) {
	let t = uu(Yl(e));
	return pu?.key !== t && (pu = {
		key: t,
		flow: Gl(e, su())
	}), Jl(pu.flow, e);
}
// src/scene/text.ts
var hu = 94, gu = 86;
function _u(e, t) {
	return t ? [e + gu, e + gu + 15 + 14] : [e + hu, e + hu + 17];
}
var vu = (e) => e === " " || e === "\n" || S(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function yu(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var bu = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), xu = 12, Su = /^[([{（「『【〈《〔]+$/, Cu = "([{（「『【〈《〔", wu = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, Tu = (e) => e === " " || e === "\n", Eu = (e) => e.trim().replace(/\s+/g, (e) => e.includes("\n") ? "\n" : " ");
function Du(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !Tu(r) && !Su.test(t)) {
			let e = t.length;
			for (; e > 1 && Cu.includes(t.charAt(e - 1));) e--;
			if (e < t.length) return [t.slice(0, e), t.slice(e)];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !Tu(t) && !Tu(e) && wu.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) Su.test(e) ? i += e : i ? (Tu(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
var Ou;
function ku(e) {
	return typeof Intl.Segmenter == "function" ? (Ou ??= new Intl.Segmenter(void 0, { granularity: "grapheme" }), Array.from(Ou.segment(e), (e) => e.segment)) : [...e];
}
function Au(e, t, n, r = "normal", i = b) {
	if (i(e, t, r) <= n) return e;
	let a = ku(e), o = 0, s = a.length;
	for (; s - o > 1;) {
		let e = o + s >> 1;
		i(`${a.slice(0, e).join("")}…`, t, r) > n ? s = e : o = e;
	}
	let c = a.slice(0, o).join("");
	return `${r === "mono" ? c : c.trimEnd()}…`;
}
function ju(e, t, n, r = 3, i = "normal", a = b) {
	let o = Eu(e);
	if (!o) return [];
	let s = [], c = "", l, u = 0, d = 0, f = "", p = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = yu(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && d === 1 && !bu.has(f);
			(l === "other" || u >= xu || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && p(), c += e, u++, d = r === "hiragana" ? l === "hiragana" ? d + 1 : l === "kanji" ? 1 : 2 : 0, f = e, l = r;
		} else vu(e) ? (p(), s.push(e), l = void 0) : (l !== "other" && p(), c += e, l = "other");
	}
	p();
	let m = Du(s), h = [], g = "";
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
				return h.push(Au(r, t, n, i, a)), h;
			}
			h.push(Au(g.trimEnd(), t, n, i, a)), g = o === " " || o === "\n" ? "" : o;
		} else g = s;
	}
	return g.trim() && h.push(Au(g.trim(), t, n, i, a)), h;
}
function Mu(e, t, n, r, i = "normal", a = b) {
	let o = Eu(e);
	return o ? r <= 1 && !o.includes("\n") ? Au(o, t, n, i, a) !== o : !o.includes("\n") && a(o, t, i) <= n ? !1 : Nu(o, ju(o, t, n, r, i, a)) : !1;
}
function Nu(e, t) {
	return t.join("").replace(/\s+/g, "") !== e.replace(/\s+/g, "");
}
// src/scene/bounds.ts
var Pu = 48;
function Fu(e, t = Pu, n = 76) {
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
// src/scene/paint.ts
var Iu = {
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
}, Lu = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function Ru(e, t = !1) {
	return Math.max(40, e - Lu.inset - (t ? Lu.iconOffset : 0) - Lu.endGap);
}
Iu.panel;
// src/scene/areas.ts
var zu = 12, Bu = 96;
function Vu(e, t = Tn(e.rect, e.icon)) {
	let n = Math.max(t.width + 24, Bu), r = t.y - zu;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
var Hu = /* @__PURE__ */ new Map(), Uu = /* @__PURE__ */ new Map();
function Wu(e) {
	let t = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, n = Uu.get(t);
	if (n) return n;
	let r = ju(e.label, 14, e.rect.width, 2, "bold"), a = 0;
	for (let e = 0; e < r.length; e++) {
		let t = b(r[e], 14, "bold");
		t > a && (a = t);
	}
	let o = {
		labelW: a,
		subW: e.sub ? b(e.sub, i) : 0,
		wrapped: r.length > 1
	};
	return Uu.size > 4096 && Uu.clear(), Uu.set(t, o), o;
}
function Gu(e, t, n) {
	let r = `${e}\0${t ?? ""}\0${n}`, i = Hu.get(r);
	if (i === void 0) {
		let { labelW: a, subW: o } = Wu({
			label: e,
			sub: t,
			rect: { width: n }
		});
		i = Math.min(n, Math.max(Bu, a + 8, o > 0 ? o + 8 : 0)), Hu.size > 4096 && Hu.clear(), Hu.set(r, i);
	}
	return i;
}
function Ku(e, t = Vu(e), n = Tn(e.rect, e.icon)) {
	let r = n.y + n.height, i = Math.min(e.rect.width, Math.max(t.width, Gu(e.label, e.sub, e.rect.width)));
	return {
		x: n.x + n.width / 2 - i / 2,
		y: r,
		width: i,
		height: t.y + t.height - r
	};
}
function qu(e) {
	let t = Tn(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = Wu(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function Ju(e) {
	let t = Tn(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, qu(e)];
}
var Yu = .8;
function Xu(e) {
	return {
		x: e.x + 2,
		y: e.y + r * .19999999999999996,
		width: e.width - 4,
		height: r
	};
}
function Zu(e) {
	let { x: t, y: n, width: r } = e.rect, { labelW: a, subW: o, wrapped: s } = Wu(e), [c, l] = _u(n, s), u = Math.min(o, r);
	return [
		Tn(e.rect, e.icon),
		{
			x: t + (r - a) / 2,
			y: c - 14 * Yu,
			width: a,
			height: 14 + (s ? 15 : 0)
		},
		{
			x: t + (r - u) / 2,
			y: l - i * Yu,
			width: u,
			height: i
		}
	].filter((e) => e.width > 0);
}
function Qu(e, t, n = !1) {
	let r = n ? Lu.iconOffset : 0, i = Ru(t.width, n), a = ju(e, Lu.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => b(e, Lu.size))) : Math.min(b(e, Lu.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + Lu.inset - 4,
		y: t.y + Lu.baseline - Lu.size - 2,
		width: c + 8,
		height: Lu.size + 10 + (o - 1) * Lu.lineHeight
	};
}
function $u(e) {
	return {
		x: e.x + 4,
		y: e.y + 2 + Lu.size * .19999999999999996,
		width: e.width - 8,
		height: e.height - 10
	};
}
var ed = /* @__PURE__ */ new WeakMap();
function td(e, t) {
	let n = ed.get(t.groups);
	if (n?.d === e) return n.r;
	let r = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [Qu(e.label, n, !!e.icon)] : [];
	});
	return ed.set(t.groups, {
		d: e,
		r
	}), r;
}
var nd = 25, rd = 20, id = 8;
function ad(e) {
	if (!e.badge) return [];
	let t = Tn(e.rect, e.icon), n = b(Au(e.badge, 11, 120, "bold"), 11, "bold") + 16, r = t.x + t.width / 2, i = e.badgeBeside;
	return [{
		x: i === void 0 ? r - n / 2 : r + i.offset - (i.right ? 0 : n),
		y: t.y - nd,
		width: n,
		height: rd
	}];
}
function od(e, t, n = Tn(e.rect, e.icon)) {
	return {
		x: t.x,
		y: n.y - nd - id,
		width: t.width,
		height: 28
	};
}
function sd(e, t) {
	let n = b(Au(e, r, 188), r);
	return {
		x: (t.anchor === "middle" ? t.x - n / 2 : t.anchor === "start" ? t.x : t.x - n) - 2,
		y: t.y - r,
		width: n + 4,
		height: r * 1.3
	};
}
// src/scene/geometry.ts
var cd = (e) => "points" in e, ld = 82, ud = 16, dd = 84, fd = 18;
function pd(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = dd + t * fd, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(ld), o = i(ud), s = gd(e, n, a, 1), c = gd(e, n, o, 1);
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
var md = 22;
function hd(e, t = !0, n = !0, r = dd) {
	let i = t ? 1 : -1, a = n ? -1 : 1, o = {
		x: t ? e.x + e.width : e.x,
		y: n ? e.y : e.y + e.height
	}, s = {
		x: o.x - i * md,
		y: o.y
	}, c = {
		x: o.x,
		y: o.y - a * md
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
function gd(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var _d = 9, vd = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function yd(e, t, n) {
	let r = vd(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function bd(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var xd = 32;
function Sd(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= xd; e++) {
		let n = bd(i, t, e / xd);
		i.length += vd(a, n), r.push(i.length), a = n;
	}
	return i;
}
function Cd(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? Nd((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / xd;
		}
	}
	return 0;
}
var wd = /* @__PURE__ */ new WeakMap();
function Td(e) {
	let t = wd.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: vd(i, t)
			});
			break;
		}
		let s = Math.min(_d, vd(o, t) / 2, vd(t, a) / 2), c = yd(t, o, s), l = yd(t, a, s);
		r.push({
			from: i,
			to: c,
			length: vd(i, c)
		}), r.push(Sd(c, t, l)), i = l;
	}
	return wd.set(e, r), r;
}
function Ed(e) {
	return Td(e);
}
function Dd(e) {
	return cd(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function Od(e) {
	if (!cd(e)) return {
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
function kd(e, t) {
	return cd(e) ? Ad(e, t) : jd(e, t);
}
function Ad(e, t) {
	let n = Td(e), r = Nd(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? bd(e, e.via, Cd(e, r)) : yd(e.from, e.to, r);
		r -= e.length;
	}
	return Od(e).end;
}
function jd(e, t) {
	let n = Nd(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function Md(e) {
	let t = (e) => `${Pd(e.x)} ${Pd(e.y)}`;
	if (!cd(e)) return `M ${t(e.p0)} C ${t(e.p1)}, ${t(e.p2)}, ${t(e.p3)}`;
	let n = Td(e).map((e) => e.via ? `Q ${t(e.via)} ${t(e.to)}` : `L ${t(e.to)}`);
	return [`M ${t(Od(e).start)}`, ...n].join(" ");
}
function Nd(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function Pd(e) {
	return Math.round(e * 10) / 10;
}
function Fd(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function Id(e, t, n) {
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
// src/scene/labels.ts
function Ld(e, t, n) {
	let r = sd(e, t), i = r.x;
	for (let { route: e } of n) e.points.forEach((n, a) => {
		let o = e.points[a + 1];
		!o || n.x !== o.x || n.x <= r.x - 12 || n.x >= t.x || Math.max(n.y, o.y) <= r.y || Math.min(n.y, o.y) >= r.y + r.height || (i = Math.max(i, n.x + 12));
	});
	return i === r.x ? t : {
		...t,
		x: t.x + i - r.x
	};
}
var Rd = 7, zd = 30, Bd = 15, Vd = 20, Hd = 28, Ud = 2, Wd = 6, Gd = 5, Kd = 2, qd = 220, Jd = 160, Yd = 60, Xd = 4, Zd = 3e4, Qd = [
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
];
function $d(e, t, n, r, i, a, o) {
	if (e > t + .5 && e < n - .5) return qd;
	if (r ? e <= i : e >= a) {
		let t = r ? i - e : e - a;
		if (t < o) return Jd;
		if (t <= o + Xd) return Yd;
	}
	return 0;
}
function ef(e, t, n, i, a = [], o = []) {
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
		let o = b(Au(i.label, r, 188), r), l = i.rail.points.slice(0, -1).flatMap((e, t) => {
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
			for (let e of t) if (Dn(_, e) && (v += 300, v >= h)) return;
			for (let e of d) if (Dn(_, e) && (v += 200, v >= h)) return;
			let y = Xu(_);
			for (let e of f) if (Dn(y, e) && (v += Zd, v >= h)) return;
			for (let e of c) if (Dn(_, e) && (v += 60, v >= h)) return;
			let b = Fd(_, Ud), x = _.x + _.width, S = _.y + _.height, C = _.x + _.width / 2, w = _.y + _.height / 2, { x: T, y: E } = p.p, D = w < E, O = C < T, k = m ? Math.max(0, D ? E - S : _.y - E) : Math.max(0, O ? T - x : _.x - T), A = Math.min(E, w), j = Math.max(E, w), M = Math.min(T, C), N = Math.max(T, C);
			for (let e of s) if (e.rail === i.rail) {
				if (Id(e.a, e.b, _) && (v += 15, v >= h)) return;
			} else {
				if (Id(e.a, e.b, b) && (v += Id(e.a, e.b, _) ? 120 : 30, v >= h)) return;
				if (m && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > _.x && Math.min(e.a.x, e.b.x) < x) {
					if (v += $d(e.a.y, A, j, D, _.y, S, k), v >= h) return;
				} else if (g && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > _.y && Math.min(e.a.y, e.b.y) < S && (v += $d(e.a.x, M, N, O, _.x, x, k), v >= h)) return;
			}
			for (let e of a) if (Id(e.a, e.b, b) && (v += Id(e.a, e.b, _) ? Gd : Kd, v >= h)) return;
			u = {
				spot: e,
				box: _,
				cost: v
			}, h = v;
		};
		for (let e of l) {
			if (e.fitCost >= h) break;
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = Qd.map((t) => ({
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
		u && (d.push(u.box), f.push(Xu(u.box)), m[n] = u.spot);
	}
	return m;
}
// src/scene/loops.ts
var tf = 20;
function nf(e) {
	let t = kd(e, .5), n = t.y > e.p0.y;
	return {
		x: t.x,
		y: n ? t.y + tf + r : t.y - tf,
		anchor: "middle"
	};
}
var rf = [
	84,
	56,
	40
];
function af(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = [], c = [];
	for (let l of e) {
		let e = t.get(l);
		if (!e) continue;
		let u = t.get(n.get(l) ?? ""), d = new Set(Wt(n, l)), f = [
			...[...t].flatMap(([e, t]) => d.has(e) ? [] : [t]),
			...r.map((e) => Vu(e)),
			...i,
			...c
		], p = (e) => !u || e.x >= u.x && e.y >= u.y && e.x + e.width <= u.x + u.width && e.y + e.height <= u.y + u.height, m = [...d].flatMap((e) => t.get(e) ?? []), h = a.get(l), g = (e, t = !0) => {
			if (!h) return !0;
			let n = sd(h, nf(e));
			return (!t || p(n)) && !f.some((e) => Dn(n, e)) && !s.some((e) => e.x > n.x - 4 && e.x < n.x + n.width + 4 && e.y > n.y - 4 && e.y < n.y + n.height + 4) && m.every((e) => !Dn(n, e) || n.x >= e.x && n.y >= e.y && n.x + n.width <= e.x + e.width && n.y + n.height <= e.y + e.height);
		}, _ = (t, n = !0) => {
			let r = Array.from({ length: 25 }, (e, n) => kd(t, n / 24)), i = r.map((e) => e.x), a = r.map((e) => e.y), o = Math.min(...i) - 4, c = Math.min(...a) - 4, l = {
				x: o,
				y: c,
				width: Math.max(...i) + 4 - o,
				height: Math.max(...a) + 4 - c
			}, u = r.filter((t) => t.x < e.x || t.x > e.x + e.width || t.y < e.y || t.y > e.y + e.height);
			return (!n || p(l)) && !f.some((e) => u.some((t) => t.x > e.x - 4 && t.x < e.x + e.width + 4 && t.y > e.y - 4 && t.y < e.y + e.height + 4)) && !u.some((e) => s.some((t) => Math.hypot(e.x - t.x, e.y - t.y) < 8));
		}, v = rf.flatMap((t) => [
			[!0, !0],
			[!1, !0],
			[!0, !1],
			[!1, !1]
		].map(([n, r]) => hd(e, n, r, t))), y = v.find((e) => _(e) && g(e)) ?? v.find((e) => _(e) && g(e, !1)) ?? v.find((e) => _(e, !1) && g(e, !1)) ?? v.find((e) => _(e)) ?? v.find((e) => _(e, !1)) ?? hd(e);
		o.set(l, y);
		for (let e = 0; e <= 24; e++) s.push(kd(y, e / 24));
		h && c.push(sd(h, nf(y)));
	}
	return o;
}
var of = 10;
function sf(e, t, n, r, i) {
	let a = [];
	for (let o of e) {
		let e = t[n.get(o) ?? -1], s = e ? void 0 : r.get(o), c = e ? Tn(e.rect, e.icon) : s, l = e && c ? pd(c, 0) : i.get(o);
		if (!c || !l) continue;
		let u = Array.from({ length: 25 }, (e, t) => kd(l, t / 24)), d = u.map((e) => e.x), f = u.map((e) => e.y), p = Math.max(Math.min(...d) - of, c.x + c.width / 2 + 1), m = Math.min(...f) - of, h = Math.max(...d) + of, g = Math.min(Math.max(...f) + of, c.y + c.height / 2 - 1);
		if (s) {
			let e = s, t = Math.min(...d) - of, n = Math.min(...f) - of, r = Math.max(...d) + of, i = Math.max(...f) + of, o = Math.max(n, e.y), c = Math.min(i, e.y + e.height), l = [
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
// src/scene/drawRails.ts
function cf(e, t, n) {
	if (t <= e) return [];
	let r = [];
	for (let [i, a] of n) {
		let n = Math.max(e, i), o = Math.min(t, a);
		o > n && r.push([n, o]);
	}
	if (r.length === 0) return [[e, t]];
	r.sort((e, t) => e[0] - t[0]);
	let i = [r[0]];
	for (let e = 1; e < r.length; e++) {
		let t = i[i.length - 1], n = r[e];
		n[0] <= t[1] ? t[1] = Math.max(t[1], n[1]) : i.push(n);
	}
	let a = [], o = e;
	for (let [e, t] of i) e > o && a.push([o, e]), o = Math.max(o, t);
	return o < t && a.push([o, t]), a;
}
var lf = "url(#dav-arrow)", uf = 6, df = 6, ff = 1.5, pf = 1.5, mf = 11, hf = 3, gf = .5, _f = 36, vf = 14;
function yf(e, t, n, r) {
	return `${+!!e}|${t}|${n}:${r}`;
}
function bf(e, t, n, r, i) {
	return t === r ? e === n ? i : e === "solid" : t;
}
function xf(e, t, n, r, i, a) {
	let o = e - uf, s = e + uf;
	return o < t + r || s > n - i ? !1 : !a?.some(([e, t]) => o < t && s > e);
}
function Sf(e, t, n, r, i, a, o, s) {
	let c = t.x - e.x, l = t.y - e.y;
	if (Math.hypot(c, l) <= .05) return;
	let u = Math.abs(l) <= .05 ? "h" : Math.abs(c) <= .05 ? "v" : null;
	if (!u) return;
	let d = Math.round((u === "h" ? e.y : e.x) * 10), f = o.get(yf(r, n, u, d));
	if (!f || f.length === 0) return;
	let p = u === "h" ? e.x : e.y, m = u === "h" ? t.x : t.y, h = m >= p ? 1 : -1, g = Math.min(p, m), _ = Math.max(p, m), v = h > 0 ? i : a, y = h > 0 ? a : i, b = [];
	for (let e of f) xf(e, g, _, v, y, s) && b.push([e - uf, e + uf]);
	if (b.length === 0) return;
	b.sort((e, t) => e[0] - t[0] || e[1] - t[1]);
	let x = [b[0]];
	for (let e = 1; e < b.length; e++) {
		let t = x[x.length - 1], n = b[e], r = s?.some(([e, r]) => e <= n[0] && r >= t[1]) ?? !1;
		n[0] <= t[1] + df && !r ? t[1] = Math.max(t[1], n[1]) : x.push(n);
	}
	let S = cf(g, _, x);
	if (S.length !== 0) return h < 0 && S.reverse(), {
		axis: u,
		dir: h,
		solids: S
	};
}
var Cf = (e) => ({
	x: Pd(e.x),
	y: Pd(e.y)
});
function wf(e, t, n, r, i, a, o, s, c, l) {
	let u = Sf(n, r, i, a, o, s, c, l);
	if (!u) {
		let n = Cf(r);
		return e.push({
			from: t,
			to: n
		}), n;
	}
	let { axis: d, dir: f, solids: p } = u, m = Pd(n.y), h = Pd(n.x), g = (e) => d === "h" ? {
		x: Pd(e),
		y: m
	} : {
		x: h,
		y: Pd(e)
	}, _ = t, v = p.length - 1;
	for (let t = 0; t < p.length; t++) {
		let [n, i] = p[t], a = f > 0 ? n : i, o = f > 0 ? i : n;
		t > 0 && (_ = g(a));
		let s = t === v ? Cf(r) : g(o);
		e.push({
			from: _,
			to: s
		}), _ = s;
	}
	return _;
}
function Tf(e, t, n, r, i) {
	let a = t.x - e.x, o = t.y - e.y;
	if (Math.hypot(a, o) <= .05) return;
	let s = Math.abs(o) <= .05;
	if (!s && Math.abs(a) > .05) return;
	let c = s ? e.x : e.y, l = s ? t.x : t.y, u = l >= c;
	return {
		line: `${s ? "h" : "v"}:${Math.round((s ? e.y : e.x) * 10)}`,
		lo: Math.min(c, l),
		hi: Math.max(c, l),
		marginLo: u ? n : r,
		marginHi: u ? r : n,
		kept: i
	};
}
function Ef(e, t, n) {
	return [n === 0 ? e.direction === "bidirectional" ? mf : hf : t[n - 1]?.via ? gf : hf, n === t.length - 1 ? mf : t[n + 1]?.via ? gf : hf];
}
function Df(e, t) {
	if (!("points" in e.path) || e.path.points.length < 2) return [];
	let n = t ?? Ed(e.path), r = [];
	return n.forEach((t, i) => {
		if (t.via) return;
		let a = Tf(t.from, t.to, ...Ef(e, n, i));
		a && r.push(a);
	}), r;
}
var Of = (e, t) => e[0] === t[0] && e[1] === t[1], kf = (e) => [e[0] === 0 ? 0 : -e[0], e[1] === 0 ? 0 : -e[1]], Af = (e) => `${Math.round(e.x * 10)},${Math.round(e.y * 10)}`, jf = (e, t, n) => {
	let r = Af(e), i = Af(n);
	return r <= i ? `${r}|${Af(t)}|${i}` : `${i}|${Af(t)}|${r}`;
};
function Mf(e, t) {
	if (!("points" in t.path) || t.path.points.length < 2) return null;
	let n = t.path, r = Ed(n), i = [], a = [];
	for (let t of r) {
		if (t.via) {
			a.push({
				from: t.from,
				via: t.via,
				to: t.to
			});
			continue;
		}
		let n = t.to.x - t.from.x, r = t.to.y - t.from.y;
		if (!(Math.hypot(n, r) <= .05)) {
			if (Math.abs(r) <= .05) i.push({
				axis: "h",
				fixedKey: Math.round(t.from.y * 10),
				lo: Math.min(t.from.x, t.to.x),
				hi: Math.max(t.from.x, t.to.x),
				edgeIdx: e
			});
			else if (Math.abs(n) <= .05) i.push({
				axis: "v",
				fixedKey: Math.round(t.from.x * 10),
				lo: Math.min(t.from.y, t.to.y),
				hi: Math.max(t.from.y, t.to.y),
				edgeIdx: e
			});
			else return null;
		}
	}
	let o = [], s = n.points;
	for (let e = s.length - 1; e >= 1; e--) {
		let t = s[e], n = s[e - 1];
		if (Math.hypot(t.x - n.x, t.y - n.y) > .05) {
			o.push({
				tip: t,
				tipKey: Af(t),
				dir: [Math.sign(t.x - n.x), Math.sign(t.y - n.y)]
			});
			break;
		}
	}
	if (t.direction === "bidirectional") for (let e = 0; e + 1 < s.length; e++) {
		let t = s[e], n = s[e + 1];
		if (Math.hypot(t.x - n.x, t.y - n.y) > .05) {
			o.push({
				tip: t,
				tipKey: Af(t),
				dir: [Math.sign(t.x - n.x), Math.sign(t.y - n.y)]
			});
			break;
		}
	}
	return {
		edgeIdx: e,
		edge: t,
		pieces: r,
		straights: i,
		corners: a,
		arrows: o
	};
}
function Nf(e) {
	let t = e.slice().sort((e, t) => e[0] - t[0] || e[1] - t[1]), n = [];
	for (let [e, r] of t) {
		let t = n[n.length - 1];
		t && e <= t[1] + .15 ? t[1] = Math.max(t[1], r) : n.push([e, r]);
	}
	return n.filter(([e, t]) => t - e > .05);
}
function Pf(e, t) {
	let n = t[0];
	if (!n) return [];
	let r = n.edge.style, i = n.edge.color !== Iu.edge, a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
	for (let e of t) {
		for (let t of e.corners) a.add(Af(t.from)), a.add(Af(t.to));
		for (let t of e.straights) {
			let e = `${t.axis}:${t.fixedKey}`, n = o.get(e);
			n || (n = {
				axis: t.axis,
				fixedKey: t.fixedKey,
				segs: []
			}, o.set(e, n)), n.segs.push([t.lo, t.hi]);
		}
	}
	let s = [];
	for (let { axis: t, fixedKey: n, segs: c } of o.values()) {
		let o = n / 10;
		for (let [l, u] of Nf(c)) {
			let c = t === "h" ? {
				x: l,
				y: o
			} : {
				x: o,
				y: l
			}, d = t === "h" ? {
				x: u,
				y: o
			} : {
				x: o,
				y: u
			};
			s.push({
				compId: e,
				axis: t,
				fixedKey: n,
				lo: l,
				hi: u,
				style: r,
				emphasized: i,
				hasCornerLo: a.has(Af(c)),
				hasCornerHi: a.has(Af(d))
			});
		}
	}
	return s;
}
var Ff = (e, t, n) => `${e}|${t}>${n}`;
function If(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = [];
	for (let [t, n] of e) {
		let e = n[0];
		if (!e) continue;
		let r = e.edge.style, o = e.edge.color !== Iu.edge, s = /* @__PURE__ */ new Set(), c = i.get(t);
		for (let e of n) for (let n of e.corners) {
			c || (c = /* @__PURE__ */ new Set(), i.set(t, c)), c.add(Af(n.via));
			let e = jf(n.from, n.via, n.to);
			s.has(e) || (s.add(e), a.push({
				...n,
				style: r,
				emphasized: o
			}));
		}
	}
	let o = [], s = [];
	for (let e of t.values()) for (let t of e) t.axis === "h" ? o.push(t) : s.push(t);
	let c = (t, n, r, i) => (e.get(t) ?? []).some(({ arrows: e }) => e.some(({ tip: e, dir: t }) => {
		let a = n ? t[1] : t[0];
		if (a === 0 || Math.abs((n ? e.x : e.y) - r) > .1) return !1;
		let o = ((n ? e.y : e.x) - i) * a;
		return o >= -1 && o <= vf;
	})), l = /* @__PURE__ */ new Map();
	for (let [e, t] of n) {
		let n = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = n.get(e.line);
			t || (t = [], n.set(e.line, t)), t.push(e);
		}
		l.set(e, n);
	}
	let u = (e, t) => {
		let n = `${e.axis}:${e.fixedKey}`, r = l.get(e.compId)?.get(n);
		if (!r) return !1;
		for (let e = 0; e < r.length; e++) {
			let n = r[e];
			if (xf(t, n.lo, n.hi, n.marginLo, n.marginHi, n.kept)) return !0;
		}
		return !1;
	}, d = /* @__PURE__ */ new Map(), f = (t) => {
		let n = d.get(t);
		if (n === void 0) {
			let i = e.get(t) ?? [];
			n = i.every(({ edge: e }) => i.every(({ edge: t }) => e.from === t.to || r.has(Ff(e.style, e.from, t.to)))), d.set(t, n);
		}
		return n;
	}, p = (e, t) => {
		e.cuts ??= [], e.cuts.push(t);
	}, m = [], h = s.map((e, t) => ({
		seg: e,
		idx: t
	})).sort((e, t) => e.seg.fixedKey - t.seg.fixedKey || e.idx - t.idx), g = o.map((e, t) => ({
		seg: e,
		idx: t
	})).sort((e, t) => e.seg.fixedKey - t.seg.fixedKey || e.idx - t.idx), _ = (e, t) => {
		let n = 0, r = e.length;
		for (; n < r;) {
			let i = n + r >> 1;
			e[i].seg.fixedKey < t ? n = i + 1 : r = i;
		}
		return n;
	}, v = [];
	for (let e of o) {
		let t = e.fixedKey / 10, n = Math.floor((e.lo - pf) * 10) - 1, r = Math.ceil((e.hi + pf) * 10) + 1, a = _(h, n);
		for (v.length = 0; a < h.length; a++) {
			let e = h[a];
			if (e.seg.fixedKey > r) break;
			t <= e.seg.lo - pf - .05 || t >= e.seg.hi + pf + .05 || v.push(e);
		}
		v.length > 1 && v.sort((e, t) => e.idx - t.idx);
		for (let n = 0; n < v.length; n++) {
			let r = v[n].seg, a = r.fixedKey / 10, o = bf(e.style, e.emphasized, r.style, r.emphasized, !0), s = e.style === r.style && e.emphasized === r.emphasized, l = e.hasCornerLo ? o || s ? -.05 : ff : s ? -1.5 : ff, d = e.hasCornerHi ? o || s ? -.05 : ff : s ? -1.5 : ff;
			if (a <= e.lo + l || a >= e.hi - d) continue;
			let h = r.hasCornerLo ? !o || s ? -.05 : ff : s ? -1.5 : ff, g = r.hasCornerHi ? !o || s ? -.05 : ff : s ? -1.5 : ff;
			if (t <= r.lo + h || t >= r.hi - g || e.compId === r.compId && i.get(e.compId)?.has(`${r.fixedKey},${e.fixedKey}`) && f(e.compId)) continue;
			let _ = c(r.compId, !0, a, t), y = c(e.compId, !1, t, a), b = _ === y ? o : !_;
			s && !u(b ? r : e, b ? t : a) && u(b ? e : r, b ? a : t) && (b = !b);
			let x = b ? [
				r,
				t,
				e,
				a
			] : [
				e,
				a,
				r,
				t
			];
			p(x[0], x[1]), s && _ === y && e.compId !== r.compId && u(r, t) && u(e, a) && m.push(x);
		}
	}
	for (let e of a) {
		let t = Math.abs(e.from.y - e.via.y) <= .05 && Math.abs(e.to.x - e.via.x) <= .05, n = Math.abs(e.from.x - e.via.x) <= .05 && Math.abs(e.to.y - e.via.y) <= .05;
		if (!t && !n) continue;
		let r = t ? e.from.x : e.to.x, i = e.via.y, a = e.via.x, o = t ? e.to.y : e.from.y, s = Math.min(r, a), c = Math.max(r, a), l = Math.min(i, o), u = Math.max(i, o);
		if (c - s > .1) {
			let t = Math.floor((s + .05) * 10), n = Math.ceil((c - .05) * 10);
			for (let l = _(h, t); l < h.length; l++) {
				let t = h[l].seg;
				if (t.fixedKey > n) break;
				let u = t.fixedKey / 10;
				if (u <= s + .05 || u >= c - .05 || (e.style !== t.style || e.emphasized !== t.emphasized) && !bf(e.style, e.emphasized, t.style, t.emphasized, !0)) continue;
				let d = 1 - Math.sqrt((u - a) / (r - a)), f = i + d * d * (o - i);
				f <= t.lo + ff || f >= t.hi - ff || p(t, f);
			}
		}
		if (u - l > .1) {
			let t = Math.floor((l + .05) * 10), n = Math.ceil((u - .05) * 10);
			for (let s = _(g, t); s < g.length; s++) {
				let t = g[s].seg;
				if (t.fixedKey > n) break;
				let c = t.fixedKey / 10;
				if (c <= l + .05 || c >= u - .05 || (e.style !== t.style || e.emphasized !== t.emphasized) && !bf(e.style, e.emphasized, t.style, t.emphasized, !1)) continue;
				let d = Math.sqrt((c - i) / (o - i)), f = a + (1 - d) * (1 - d) * (r - a);
				f <= t.lo + ff || f >= t.hi - ff || p(t, f);
			}
		}
	}
	let y = (e, t) => e.style === "solid" && e.cuts?.some((e) => {
		let n = Math.abs(e - t) - 12;
		return n > df && n < _f;
	});
	for (let e = !0; e;) {
		e = !1;
		for (let t of m) {
			let [n, r, i, a] = t;
			y(n, r) && !y(i, a) && (n.cuts?.splice(n.cuts.indexOf(r), 1), p(i, a), t.splice(0, 4, i, a, n, r), e = !0);
		}
	}
	let b = /* @__PURE__ */ new Map();
	for (let e of [...o, ...s]) {
		if (!e.cuts) continue;
		let t = yf(e.emphasized, e.style, e.axis, e.fixedKey);
		b.set(t, [...b.get(t) ?? [], ...e.cuts]);
	}
	return b;
}
function Lf(e, t, n) {
	let r = e.segs[t], i = t === 0 ? e.markerStart ? mf : hf : e.segs[t - 1]?.via ? gf : hf, a = t === e.segs.length - 1 ? e.markerEnd ? mf : hf : e.segs[t + 1]?.via ? gf : hf, o = Math.abs(r.p1.y - r.p0.y) <= .05, s = `${o ? "h" : "v"}:${Math.round((o ? r.p0.y : r.p0.x) * 10)}`, c = o ? Math.min(r.p0.x, r.p1.x) : Math.min(r.p0.y, r.p1.y), l = o ? Math.max(r.p0.x, r.p1.x) : Math.max(r.p0.y, r.p1.y), u = n.get(s)?.filter(([e, t]) => t > c + .5 && e < l - .5);
	return [
		i,
		a,
		u && u.length > 0 ? u : void 0
	];
}
function Rf(e, t) {
	let n = [];
	for (let { axis: e, fixedKey: r, lo: i, hi: a } of t) {
		let t = r / 10, o = e === "h" ? {
			x: Pd(i),
			y: t
		} : {
			x: t,
			y: Pd(i)
		}, s = e === "h" ? {
			x: Pd(a),
			y: t
		} : {
			x: t,
			y: Pd(a)
		}, c = e === "h" ? [1, 0] : [0, 1];
		n.push({
			p0: o,
			p1: s,
			k0: Af(o),
			k1: Af(s),
			out0: c,
			in1: c
		});
	}
	let r = /* @__PURE__ */ new Set();
	for (let t of e) for (let e of t.corners) {
		let t = jf(e.from, e.via, e.to);
		if (r.has(t)) continue;
		r.add(t);
		let i = [Math.sign(e.via.x - e.from.x), Math.sign(e.via.y - e.from.y)], a = [Math.sign(e.to.x - e.via.x), Math.sign(e.to.y - e.via.y)];
		n.push({
			p0: e.from,
			via: e.via,
			p1: e.to,
			k0: Af(e.from),
			k1: Af(e.to),
			out0: i,
			in1: a
		});
	}
	let i = /* @__PURE__ */ new Map(), a = (e, t) => {
		let n = i.get(e);
		n || (n = [], i.set(e, n)), n.push(t);
	};
	n.forEach((e, t) => {
		a(e.k0, t), a(e.k1, t);
	});
	let o = (e, t) => {
		let r = n[e];
		return t ? {
			p0: r.p0,
			via: r.via,
			p1: r.p1,
			k0: r.k0,
			k1: r.k1,
			out0: r.out0,
			in1: r.in1
		} : {
			p0: r.p1,
			via: r.via,
			p1: r.p0,
			k0: r.k1,
			k1: r.k0,
			out0: kf(r.in1),
			in1: kf(r.out0)
		};
	}, s = (e, t, r, a) => {
		let s = i.get(t);
		if (s?.length !== 2) return;
		let c = s[0] === e ? s[1] : s[0];
		if (c === e || a?.[c]) return;
		let l = n[c].k0 === t;
		return Of(r, o(c, l).out0) ? {
			idx: c,
			fromStart: l
		} : void 0;
	}, c = new Uint8Array(n.length), l = [], u = (e, t) => {
		let n = o(e, t);
		c[e] = 1;
		let r = [n], i = e, a = n.k1, u = n.in1;
		for (;;) {
			let e = s(i, a, u, c);
			if (!e) break;
			c[e.idx] = 1;
			let t = o(e.idx, e.fromStart);
			r.push(t), i = e.idx, a = t.k1, u = t.in1;
		}
		l.push({
			segs: r,
			startKey: n.k0,
			startOutDir: n.out0,
			endKey: a,
			endInDir: u
		});
	};
	for (let e = 0; e < n.length; e++) {
		if (c[e]) continue;
		let t = n[e];
		s(e, t.k0, kf(t.out0)) ? s(e, t.k1, t.in1) || u(e, !1) : u(e, !0);
	}
	for (let e = 0; e < n.length; e++) c[e] || u(e, !0);
	let d = /* @__PURE__ */ new Set(), f = [], p = /* @__PURE__ */ new Map(), m = (e, t, n) => {
		let r = p.get(e);
		r || (r = [], p.set(e, r)), r.push([Math.min(t, n), Math.max(t, n)]);
	};
	for (let e of n) if (e.via) for (let [t, n] of [[e.p0, e.out0], [e.p1, e.in1]]) {
		let e = n[1] === 0, r = `${e ? "h" : "v"}:${Math.round((e ? t.y : t.x) * 10)}`, i = e ? t.x : t.y;
		m(r, i - gf, i + gf);
	}
	for (let t of e) for (let e of t.arrows) {
		let t = `${e.tipKey}|${e.dir[0]},${e.dir[1]}`;
		if (d.has(t)) continue;
		d.add(t);
		let n = l.find((t) => !t.markerEnd && t.endKey === e.tipKey && Of(t.endInDir, e.dir));
		if (n) {
			n.markerEnd = lf;
			continue;
		}
		let r = l.find((t) => !t.markerStart && t.startKey === e.tipKey && Of(t.startOutDir, kf(e.dir)));
		if (r) {
			r.markerStart = lf;
			continue;
		}
		let i = e.dir[1] === 0, a = `${i ? "h" : "v"}:${Math.round((i ? e.tip.y : e.tip.x) * 10)}`, o = i ? e.tip.x : e.tip.y;
		m(a, o - (i ? e.dir[0] : e.dir[1]) * mf, o), f.push(e);
	}
	return {
		chains: l,
		stubs: f,
		protectedByLine: p
	};
}
function zf({ chains: e, protectedByLine: t }) {
	let n = [];
	for (let r of e) r.segs.forEach((e, i) => {
		if (e.via) return;
		let a = Tf(e.p0, e.p1, ...Lf(r, i, t));
		a && n.push(a);
	});
	return n;
}
function Bf(e, t) {
	return e.style !== t.style || e.color !== t.color || e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from || e.direction === "bidirectional" || t.direction === "bidirectional" ? !1 : e.from === t.from || e.to === t.to;
}
function Vf(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	e.forEach((e, r) => {
		let i = Mf(r, e);
		if (!i) return;
		n.set(r, i);
		let a = `${e.style}\0${e.color}`, o = t.get(a);
		o || (o = [], t.set(a, o)), o.push(i);
	});
	let r = e.map((e, t) => t), i = (e) => {
		let t = e;
		for (; r[t] !== t;) t = r[t];
		return r[e] = t, t;
	}, a = (e, t) => {
		let n = i(e), a = i(t);
		n !== a && (n < a ? r[a] = n : r[n] = a);
	};
	for (let n of t.values()) {
		if (n.length < 2) continue;
		let t = /* @__PURE__ */ new Map();
		for (let e of n) for (let n of e.straights) {
			let e = `${n.axis}:${n.fixedKey}`, r = t.get(e);
			r || (r = [], t.set(e, r)), r.push(n);
		}
		for (let n of t.values()) if (!(n.length < 2)) {
			n.sort((e, t) => e.lo - t.lo || e.hi - t.hi);
			for (let t = 0; t < n.length; t++) {
				let r = n[t];
				for (let i = t + 1; i < n.length; i++) {
					let t = n[i];
					if (t.lo >= r.hi - .1) break;
					r.edgeIdx !== t.edgeIdx && Bf(e[r.edgeIdx], e[t.edgeIdx]) && a(r.edgeIdx, t.edgeIdx);
				}
			}
		}
	}
	let o = /* @__PURE__ */ new Map();
	for (let [e, t] of n) {
		let n = i(e), r = o.get(n);
		r || (r = [], o.set(n, r)), r.push(t);
	}
	let s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
	for (let [e, t] of o) {
		let n = Pf(e, t);
		if (s.set(e, n), t.length < 2) {
			let n = t[0];
			l.set(e, Df(n.edge, n.pieces));
		} else {
			let r = Rf(t, n);
			c.set(e, r), l.set(e, zf(r));
		}
	}
	let u = /* @__PURE__ */ new Set();
	for (let t of e) u.add(Ff(t.style, t.from, t.to)), t.direction === "bidirectional" && u.add(Ff(t.style, t.to, t.from));
	return {
		orthByIdx: n,
		find: i,
		comps: o,
		shapes: c,
		gapsByLine: If(o, s, l, u)
	};
}
function Hf(e, t) {
	let n = e.split(" "), r = (e) => Number(n[e]), i;
	for (let e = 0; e < n.length;) {
		let a = n[e];
		if (a === "M") i = {
			x: r(e + 1),
			y: r(e + 2)
		}, e += 3;
		else if (a === "L") {
			let n = {
				x: r(e + 1),
				y: r(e + 2)
			};
			i && t.push({
				from: i,
				to: n
			}), i = n, e += 3;
		} else if (a === "Q") {
			let n = {
				x: r(e + 1),
				y: r(e + 2)
			}, a = {
				x: r(e + 3),
				y: r(e + 4)
			};
			i && t.push({
				from: i,
				via: n,
				to: a
			}), i = a, e += 5;
		} else break;
	}
}
function Uf(e) {
	let { orthByIdx: t, find: n, comps: r, shapes: i, gapsByLine: a } = Vf(e), o = /* @__PURE__ */ new Set(), s = [];
	for (let c = 0; c < e.length; c++) {
		let l = e[c], u = n(c), d = t.get(c), f = d ? r.get(u) : void 0;
		if (!f || f.length < 2) {
			if (!("points" in l.path)) continue;
			let e = [];
			if (f && d && d.pieces.length > 0) {
				let t = l.color !== Iu.edge, n = d.pieces, r = Cf(n[0].from);
				for (let i = 0; i < n.length; i++) {
					let o = n[i];
					if (o.via) {
						let t = Cf(o.to);
						e.push({
							from: r,
							via: Cf(o.via),
							to: t
						}), r = t;
						continue;
					}
					let [s, c] = Ef(l, n, i);
					r = wf(e, r, o.from, o.to, l.style, t, s, c, a);
				}
			} else Hf(Md(l.path), e);
			s.push({
				ids: [l.id],
				style: l.style,
				color: l.color,
				pieces: e
			});
			continue;
		}
		if (o.has(u)) continue;
		o.add(u);
		let p = f[0].edge;
		if (!("points" in p.path)) continue;
		let { chains: m, stubs: h, protectedByLine: g } = i.get(u), _ = p.color !== Iu.edge, v = [];
		for (let e of m) {
			let t = e.segs[0];
			if (!t) continue;
			let n = Cf(t.p0);
			for (let t = 0; t < e.segs.length; t++) {
				let r = e.segs[t];
				if (r.via) {
					let e = Cf(r.p1);
					v.push({
						from: n,
						via: Cf(r.via),
						to: e
					}), n = e;
					continue;
				}
				let [i, o, s] = Lf(e, t, g);
				n = wf(v, n, r.p0, r.p1, p.style, _, i, o, a, s);
			}
		}
		for (let e of h) {
			let t = {
				x: e.tip.x - e.dir[0] * .1,
				y: e.tip.y - e.dir[1] * .1
			};
			v.push({
				from: Cf(t),
				to: Cf(e.tip)
			});
		}
		s.push({
			ids: f.map((e) => e.edge.id),
			style: p.style,
			color: p.color,
			pieces: v
		});
	}
	return s;
}
// src/scene/readings.ts
var Wf = .05, Gf = 1, Kf = 24, qf = /* @__PURE__ */ new WeakMap();
function Jf(e) {
	let t = qf.get(e);
	if (t) return t;
	let n = [];
	for (let t = 1; t < e.points.length; t++) {
		let r = e.points[t - 1], i = e.points[t];
		Math.abs(r.y - i.y) < Wf && Math.abs(r.x - i.x) >= Wf ? n.push({
			axis: "h",
			at: r.y,
			lo: Math.min(r.x, i.x),
			hi: Math.max(r.x, i.x),
			sign: i.x > r.x ? 1 : -1,
			rail: e
		}) : Math.abs(r.x - i.x) < Wf && Math.abs(r.y - i.y) >= Wf && n.push({
			axis: "v",
			at: r.x,
			lo: Math.min(r.y, i.y),
			hi: Math.max(r.y, i.y),
			sign: i.y > r.y ? 1 : -1,
			rail: e
		});
	}
	return qf.set(e, n), n;
}
var Yf = (e, t) => e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
function Xf(e, t) {
	return t === e.sign ? {
		from: e.rail.from,
		to: e.rail.to
	} : e.rail.bothWays ? {
		from: e.rail.to,
		to: e.rail.from
	} : void 0;
}
function Zf(e) {
	return [...new Set(Qf(e).map(({ says: e }) => e))].sort();
}
function Qf(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) t.add(`${n.style}|${n.from}>${n.to}`), n.bothWays && t.add(`${n.style}|${n.to}>${n.from}`);
	let n = /* @__PURE__ */ new Map();
	for (let t of e) for (let e of Jf(t)) {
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
			n && t.lo <= n.end + Wf ? (n.end = Math.max(n.end, t.hi), o.set(t, n.line)) : (s.set(t.rail.style, {
				end: t.hi,
				line: e
			}), o.set(t, e));
		}
		let c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
		for (let [e, t] of i.entries()) {
			let n = l.get(t.rail.style);
			n && (t.lo < n.end - Gf || t.lo <= n.end + Wf && n.atEnd.some((e) => Yf(e.rail, t.rail))) ? (c.set(t, n.stretch), t.hi > n.end + Wf ? (n.end = t.hi, n.atEnd = [t]) : t.hi >= n.end - Wf && n.atEnd.push(t)) : (l.set(t.rail.style, {
				end: t.hi,
				stretch: e,
				atEnd: [t]
			}), c.set(t, e));
		}
		for (let n = 0; n < i.length; n++) {
			let r = i[n];
			for (let s = n + 1; s < i.length; s++) {
				let n = i[s];
				if (r.rail === n.rail) continue;
				let l = Math.min(r.hi, n.hi) - n.lo > Gf;
				if (r.rail.style !== n.rail.style) {
					l && a(`${r.rail.id} and ${n.rail.id}, of two styles, lie on line ${e}`, r, n);
					continue;
				}
				if (o.get(r) !== o.get(n) || Yf(r.rail, n.rail) && !l) continue;
				let u = !1;
				for (let i of [1, -1]) for (let [o, s] of [[r, n], [n, r]]) {
					let n = Xf(o, i), c = Xf(s, i);
					if (!n || !c) continue;
					u = !0;
					let l = i === 1 ? o.lo : o.hi;
					((i === 1 ? s.hi : s.lo) - l) * i <= Gf || n.from === c.to || t.has(`${r.rail.style}|${n.from}>${c.to}`) || a(`${n.from} --> ${c.to} is not written: ${o.rail.id} comes onto line ${e} and ${s.rail.id} leaves it further on`, o, s);
				}
				if (!u && l && a(`${r.rail.id} and ${n.rail.id}, heading against each other, lie on line ${e}`, r, n), c.get(r) === c.get(n)) for (let i of [1, -1]) for (let [o, s] of [[r, n], [n, r]]) {
					let n = Xf(o, i), c = Xf(s, -i);
					if (!n || !c) continue;
					let l = i === 1 ? o.lo : o.hi;
					((i === 1 ? s.lo : s.hi) - l) * i <= Gf || n.from === c.to || t.has(`${r.rail.style}|${n.from}>${c.to}`) || a(`${n.from} --> ${c.to} is not written: ${o.rail.id} comes onto line ${e} and ${s.rail.id}, coming the other way, turns off it further on`, o, s);
				}
			}
		}
	}
	return r.push(...fp(e, t)), r.push(...up(e, t)), r.push(...dp(e, t)), r.push(...lp(e, t)), r;
}
var $f = .2, ep = 1.5, tp = 3;
function np({ from: e, via: t, to: n }) {
	if (!t) {
		if (Math.abs(e.y - n.y) < .05 && Math.abs(e.x - n.x) >= .05) return {
			axis: "h",
			at: e.y,
			lo: Math.min(e.x, n.x),
			hi: Math.max(e.x, n.x)
		};
		if (Math.abs(e.x - n.x) < .05 && Math.abs(e.y - n.y) >= .05) return {
			axis: "v",
			at: e.x,
			lo: Math.min(e.y, n.y),
			hi: Math.max(e.y, n.y)
		};
	}
}
function rp(e, t) {
	let n = e.via, r = Math.abs(e.from.y - n.y) < .05 ? e.from : e.to, i = r === e.from ? e.to : e.from;
	if (Math.abs(i.x - n.x) > .05 || Math.abs(r.y - n.y) > .05) return null;
	let [a, o, s] = t.axis === "h" ? [
		(t.at - n.y) / (i.y - n.y),
		r.x - n.x,
		n.x
	] : [
		(t.at - n.x) / (r.x - n.x),
		i.y - n.y,
		n.y
	];
	if (!(a > .02 && a < .98)) return null;
	let c = 1 - Math.sqrt(a), l = s + c * c * o;
	return l >= t.lo - $f && l <= t.hi + $f ? l : null;
}
function ip(e) {
	let t = e.flatMap((e) => e.pieces.map((t) => ({
		i: 0,
		line: e,
		p: t,
		s: np(t)
	})));
	t.forEach((e, t) => {
		e.i = t;
	});
	let n = [], r = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = `${e.line.style}|${e.line.color}`, n = r.get(t);
		n || (n = {
			h: [],
			v: [],
			corners: []
		}, r.set(t, n)), e.s ? n[e.s.axis].push(e) : e.p.via && n.corners.push(e);
	}
	let i = (e) => e.s.at, a = (e, t, n) => {
		let r = 0, a = e.length;
		for (; r < a;) {
			let n = r + a >> 1;
			i(e[n]) < t ? r = n + 1 : a = n;
		}
		let o = [];
		for (let t = r; t < e.length && i(e[t]) <= n; t++) o.push(e[t]);
		return o;
	}, o = (e, t, r) => {
		let [i, a] = e.i < t.i ? [e, t] : [t, e];
		n.push({
			i: i.i,
			j: a.i,
			at: r,
			a: i.line,
			b: a.line
		});
	};
	for (let { h: e, v: t, corners: n } of r.values()) {
		e.sort((e, t) => i(e) - i(t)), t.sort((e, t) => i(e) - i(t));
		for (let n of e) {
			let e = n.s;
			for (let r of a(t, e.lo - $f, e.hi + $f)) {
				let t = r.s;
				if (e.at < t.lo - $f || e.at > t.hi + $f) continue;
				let i = Math.min(t.at - e.lo, e.hi - t.at) <= ep, a = Math.min(e.at - t.lo, t.hi - e.at) <= ep;
				i && a || o(n, r, {
					x: t.at,
					y: e.at
				});
			}
		}
		for (let r of n) {
			let { from: n, to: i } = r.p;
			for (let [s, c, l] of [[
				e,
				Math.min(n.y, i.y),
				Math.max(n.y, i.y)
			], [
				t,
				Math.min(n.x, i.x),
				Math.max(n.x, i.x)
			]]) for (let e of a(s, c, l)) {
				let t = e.s, n = rp(r.p, t);
				n !== null && o(r, e, t.axis === "h" ? {
					x: n,
					y: t.at
				} : {
					x: t.at,
					y: n
				});
			}
		}
	}
	return n.sort((e, t) => e.i - t.i || e.j - t.j), n.map(({ at: e, a: t, b: n }) => ({
		at: e,
		a: t,
		b: n
	}));
}
function ap(e, t) {
	let n, r = tp;
	for (let i of Jf(e)) {
		let [e, a] = i.axis === "h" ? [t.x, t.y] : [t.y, t.x], o = Math.hypot(Math.max(i.lo - e, 0, e - i.hi), a - i.at);
		o <= r && (r = o, n = {
			axis: i.axis,
			at: i.at
		});
	}
	return n;
}
var op = (e) => e.bothWays ? [e, {
	...e,
	from: e.to,
	to: e.from,
	points: [...e.points].reverse()
}] : [e];
function sp(e, t, n) {
	let r = [], i = [], a = t.axis === "h" ? n.x : n.y, o = !1;
	for (let n of Jf(e)) {
		if (o || n.axis !== t.axis || Math.abs(n.at - t.at) >= Wf) {
			(o ? i : r).push(n);
			continue;
		}
		o = !0;
		let e = {
			...n,
			hi: Math.min(n.hi, a)
		}, s = {
			...n,
			lo: Math.max(n.lo, a)
		};
		r.push(n.sign > 0 ? e : s), i.push(n.sign > 0 ? s : e);
	}
	return {
		from: e.from,
		to: e.to,
		before: r,
		after: i
	};
}
var cp = (e, t) => Jf(e).some((e) => t.some((t) => e.axis === t.axis && e.sign === t.sign && Math.abs(e.at - t.at) < Wf && Math.min(e.hi, t.hi) - Math.max(e.lo, t.lo) > Gf));
function lp(e, t) {
	let n = e.map((e) => ({
		id: e.id,
		from: e.from,
		to: e.to,
		style: e.style,
		direction: e.bothWays ? "bidirectional" : "forward",
		color: Iu.edge,
		path: { points: [...e.points] },
		active: !1
	})), r = new Map(e.map((e) => [e.id, e])), i = (t) => e.filter((e) => e !== t && e.style === t.style).flatMap(op), a = [];
	for (let { at: e, a: o, b: s } of ip(Uf(n))) {
		let n = (t) => t.ids.flatMap((t) => {
			let n = r.get(t), a = n && ap(n, e);
			if (!n || !a) return [];
			let o = i(n), s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set();
			for (let t of op(n).map((t) => sp(t, a, e))) {
				s.add(t.from), c.add(t.to);
				for (let e of o) cp(e, t.before) && s.add(e.from), cp(e, t.after) && c.add(e.to);
			}
			return [{
				rail: n,
				on: a,
				comes: s,
				goes: c
			}];
		}), c = `${Math.round(e.x)},${Math.round(e.y)}`;
		for (let e of n(o)) for (let r of n(s)) if (e.rail !== r.rail) for (let [n, i] of [[e, r], [r, e]]) for (let e of n.comes) for (let r of i.goes) e === r || t.has(`${n.rail.style}|${e}>${r}`) || a.push({
			says: `${e} --> ${r} is not written: ${n.rail.id} and ${i.rail.id} cross at ${c} with no gap`,
			first: n.rail,
			later: i.rail,
			line: i.on,
			firstLine: n.on
		});
	}
	return a;
}
function up(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = t.points[t.points.length - 2], r = t.points[t.points.length - 1];
		if (t.bothWays || t.points.length < 3 || !e || !r) continue;
		let i = `${t.style}|${t.from}`;
		n.set(i, [...n.get(i) ?? [], {
			rail: t,
			corner: e,
			tip: r
		}]);
	}
	let r = [];
	for (let e of n.values()) for (let [n, i] of e.entries()) for (let a of e.slice(n + 1)) if (!(Math.abs(i.corner.x - a.corner.x) > Gf || Math.abs(i.corner.y - a.corner.y) > Gf)) for (let e of ["h", "v"]) {
		let n = (t) => e === "h" ? t.x : t.y, o = (t) => e === "h" ? t.y : t.x;
		if (Math.abs(o(i.tip) - o(i.corner)) > Wf || Math.abs(o(a.tip) - o(a.corner)) > Wf) continue;
		let s = n(i.tip) - n(i.corner), c = n(a.tip) - n(a.corner);
		if (s * c >= 0 || Math.min(Math.abs(s), Math.abs(c)) >= 17.95) continue;
		let [l, u] = [i.rail.to, a.rail.to];
		t.has(`${i.rail.style}|${l}>${u}`) && t.has(`${i.rail.style}|${u}>${l}`) || r.push({
			says: `${l} <-> ${u} is not written: ${i.rail.id} and ${a.rail.id} part back to back with no room for their arms`,
			first: i.rail,
			later: a.rail,
			line: {
				axis: e,
				at: o(i.corner)
			}
		});
	}
	return r;
}
function dp(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let [e, r] = t.points;
		if (t.bothWays || t.points.length < 3 || !e || !r) continue;
		let i = `${t.style}|${t.to}`;
		n.set(i, [...n.get(i) ?? [], {
			rail: t,
			tail: e,
			corner: r
		}]);
	}
	let r = [];
	for (let e of n.values()) for (let [n, i] of e.entries()) for (let a of e.slice(n + 1)) {
		let [e, n] = [i.rail.from, a.rail.from];
		if (e === n || Math.abs(i.corner.x - a.corner.x) > Gf || Math.abs(i.corner.y - a.corner.y) > Gf) continue;
		let o = Math.abs(i.tail.y - i.corner.y) < Wf;
		if (o !== Math.abs(a.tail.y - a.corner.y) < Wf) continue;
		let s = (e) => o ? e.x : e.y;
		if ((s(i.tail) - s(i.corner)) * (s(a.tail) - s(a.corner)) >= 0) continue;
		let { style: c } = i.rail;
		t.has(`${c}|${e}>${n}`) || t.has(`${c}|${n}>${e}`) || r.push({
			says: `${e} -- ${n} is not written: ${i.rail.id} and ${a.rail.id} leave the two towards each other and turn off at one place`,
			first: i.rail,
			later: a.rail,
			line: {
				axis: o ? "h" : "v",
				at: o ? i.corner.y : i.corner.x
			}
		});
	}
	return r;
}
function fp(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.to) ?? [];
		e.push(t), n.set(t.to, e);
	}
	let r = [];
	for (let i of e) for (let e of n.get(i.from) ?? []) if (e !== i && e.style === i.style && e.from !== i.to && !t.has(`${e.style}|${e.from}>${i.to}`)) for (let t of Jf(e)) for (let n of Jf(i)) {
		if (t.axis !== n.axis || Math.abs(t.at - n.at) > Wf || t.sign !== n.sign) continue;
		let a = t.sign === 1 ? n.lo - t.hi : t.lo - n.hi;
		if (a < -.05 || a > Kf) continue;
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
var pp = 8, mp = 12, hp = 5, gp = 4.1, _p = 1.5, vp = 1.4, yp = 8.5, bp = 10, xp = 2.5, Sp = 1.25, Cp = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
});
function wp(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= bp ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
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
function Tp(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = Cp(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - pp, !1], [e.area.x + e.area.width + pp, !1]), e.labelArea && i.push([e.labelArea.x - pp, !1], [e.labelArea.x + e.labelArea.width + pp, !1]), a.push([e.badge.y, !1], [e.area.y - pp, !1], [e.area.y + e.area.height + pp, !1]);
	});
	for (let e of t) for (let t of [-12, mp]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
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
		xs: wp(i),
		ys: wp(a)
	};
}
function Ep(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = Cp(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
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
		let a = Cp(t), o = Cp(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function Dp(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function Op(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
var kp = 3.5;
function Ap(e) {
	return {
		x: e.x,
		y: e.y,
		width: e.width,
		height: e.height + kp
	};
}
function jp(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, Dp(a, t.x) - 1);
	for (let f = Math.max(0, Dp(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = p > t.y && !(i?.ys.has(p) ?? !1), h = m && (r?.ys.has(p) ?? !1), g = f < c - 1 && o[f + 1] > t.y;
		for (let o = d; o < s; o++) {
			let c = a[o];
			if (c >= l) break;
			let u = f * s + o;
			m && o < s - 1 && a[o + 1] > t.x && Op(e.level, u, n, h), g && c > t.x && !(i?.xs.has(c) ?? !1) && Op(e.upright, u, n, r?.xs.has(c) ?? !1);
		}
	}
}
function Mp(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let s of o) {
		let o = t[s].rect, c = o.x + o.width, l = o.y + o.height, u = Math.max(0, Dp(n, o.x) - 1);
		for (; u < i - 1 && (n[u] + n[u + 1]) / 2 <= o.x;) u++;
		let d = u;
		for (; d < i - 1 && (n[d] + n[d + 1]) / 2 < c;) d++;
		let f = Dp(n, o.x), p = f;
		for (; p < i && n[p] < c;) p++;
		for (let t = Math.max(0, Dp(r, o.y) - 1); t < a; t++) {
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
function Np(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, Dp(n, o.x) - 1);
		for (let s = Dp(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function Pp(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, Dp(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, Dp(t, p - hp - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + hp) break;
				if (!(Math.abs(a - p) >= hp)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
function Fp(e, t, n, r) {
	let { xs: i, ys: a, W: o } = e;
	for (let t of [e.level, e.upright]) t.rooms.fill(30);
	let s = (t, n, r, s, c, l, u, d, f = !1) => {
		let p = t ? e.level : e.upright, m = t ? a : i, h = t ? i : a, g = Math.max(0, Dp(h, c + 1) - 1), _ = (e, n) => t ? e * o + n : n * o + e;
		if (!Number.isNaN(u)) {
			let e = p.rooms, t = n ? 3 : 1, i = r - u - 30;
			for (let n = Dp(m, i) - 1; n < m.length; n++) {
				if (n < 0) continue;
				let i = m[n];
				if (f ? i >= r : i > r) break;
				let a = r - u - i;
				for (let r = g; r + 1 < h.length && h[r] + 1 < l; r++) {
					if (h[r + 1] - 1 <= c) continue;
					let i = (_(n, r) << 2) + t;
					a < e[i] && (e[i] = a);
				}
			}
		}
		if (!Number.isNaN(d)) {
			let e = p.rooms, t = n ? 2 : 0, r = s + d + 30;
			for (let n = Math.max(0, Dp(m, s) - +!f); n < m.length; n++) {
				let i = m[n];
				if (i > r) break;
				if (i < s) continue;
				let a = i - s - d;
				for (let r = g; r + 1 < h.length && h[r] + 1 < l; r++) {
					if (h[r + 1] - 1 <= c) continue;
					let i = (_(n, r) << 2) + t;
					a < e[i] && (e[i] = a);
				}
			}
		}
	}, c = (e, t, n, r = n) => {
		s(!0, t, e.y, e.y + e.height, e.x, e.x + e.width, n, r), s(!1, t, e.x, e.x + e.width, e.y, e.y + e.height, n, n);
	};
	for (let e of t) {
		if (e.groupBorder) continue;
		c(e.area, !1, _p, kp), c(e.station, !0, 2), e.labelArea && (c(e.labelArea, !1, _p, kp), c(e.labelArea, !0, 2, kp));
		let { area: t } = e;
		s(!0, !0, t.y, t.y + t.height, t.x, t.x + t.width, NaN, kp);
	}
	for (let e of r) c(e, !1, 2), c(e, !0, 2);
	for (let { rect: e } of n) for (let t of [!1, !0]) {
		let n = t ? 2 : 5;
		for (let r of [e.y, e.y + e.height]) s(!0, t, r, r, e.x, e.x + e.width, n, n, !0);
		for (let r of [e.x, e.x + e.width]) s(!1, t, r, r, e.y, e.y + e.height, n, n, !0);
	}
}
var Ip = .5, Lp = 1.5;
function Rp(e, t) {
	let { xs: n, ys: r, W: i } = e, a = t.flatMap((e) => e.mountedAxis && !e.groupBorder ? [{
		axis: e.mountedAxis,
		c: Cp(e)
	}] : []), o = (t, o, s, c) => {
		if (a.some(({ axis: e, c: n }) => e === "x" === t && Math.abs((t ? n.x : n.y) - o) <= Lp && (t ? n.y : n.x) > s && (t ? n.y : n.x) < c)) return;
		let l = t ? n : r, u = t ? r : n, d = (t ? e.upright : e.level).block, f = Math.max(0, Dp(u, s) - 1);
		for (let e = Dp(l, o - Ip); e < l.length && !(l[e] >= o + Ip); e++) for (let n = f; n + 1 < u.length && !(u[n] >= c); n++) u[n + 1] > s && (d[t ? n * i + e : e * i + n] = -2);
	};
	for (let { groupBorder: e } of t) {
		if (!e) continue;
		let t = e.x + e.width, n = e.y + e.height;
		o(!0, e.x, e.y, n), o(!0, t, e.y, n), o(!1, e.y, e.x, t), o(!1, n, e.x, t);
	}
}
var zp = (e) => ({
	block: new Int32Array(e).fill(-1),
	door: new Uint8Array(e),
	zone: new Int16Array(e).fill(-1),
	use: new Uint8Array(e),
	nearUse: new Uint16Array(e),
	routes: Array(e),
	badge: new Uint8Array(e),
	border: new Uint8Array(e),
	rooms: new Float32Array(e * 4),
	plainBase: new Float64Array(e),
	fullBase: new Float64Array(e),
	unrelCrowd: new Float64Array(e),
	unrelCrowdDirty: new Uint8Array(e),
	unrelLanes: new Uint8Array(e),
	unrelLanesDirty: new Uint8Array(e)
}), Bp = { current: void 0 }, Vp = -1, Hp = 0, Up, Wp = [], Gp = [], Kp = [];
function qp(e, t) {
	for (let n of t) e[n] = void 0;
	t.length = 0;
}
function Jp(e, t, n, r) {
	let i = e.block.subarray(0, t), a = e.door.subarray(0, t), o = e.zone.subarray(0, t), s = e.use.subarray(0, t), c = e.nearUse.subarray(0, t), l = e.badge.subarray(0, t), u = e.border.subarray(0, t), d = e.unrelCrowdDirty.subarray(0, t), f = e.unrelLanesDirty.subarray(0, t);
	return n && (i.fill(-1), a.fill(0), o.fill(-1), s.fill(0), c.fill(0), l.fill(0), u.fill(0), d.fill(0), f.fill(0), qp(e.routes, r)), {
		block: i,
		door: a,
		zone: o,
		use: s,
		nearUse: c,
		routes: e.routes,
		badge: l,
		border: u,
		rooms: e.rooms.subarray(0, t * 4),
		plainBase: e.plainBase.subarray(0, t),
		fullBase: e.fullBase.subarray(0, t),
		unrelCrowd: e.unrelCrowd.subarray(0, t),
		unrelCrowdDirty: d,
		unrelLanes: e.unrelLanes.subarray(0, t),
		unrelLanesDirty: f
	};
}
function Yp(e) {
	return {
		level: zp(e),
		upright: zp(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function Xp(e, t) {
	if (!t) return Yp(e);
	let n = Bp.current, r = !0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			...Yp(t)
		}, Bp.current = n, Vp = -1, Hp = 0, Wp.length = Gp.length = Kp.length = 0, r = !1;
	}
	let i = n.vertexUse.subarray(0, e), a = n.vertexDirs.subarray(0, e), o = n.vertexStraightH.subarray(0, e), s = n.vertexStraightV.subarray(0, e);
	return r && (i.fill(0), a.fill(0), o.fill(0), s.fill(0), qp(n.vertexRoutes, Kp)), {
		level: Jp(n.level, e, r, Wp),
		upright: Jp(n.upright, e, r, Gp),
		vertexUse: i,
		vertexDirs: a,
		vertexStraightH: o,
		vertexStraightV: s,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function Zp(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 10 && (t[n] = 1);
	return t;
}
function Qp(e, t, n, r, i = !1) {
	let a = Ep(e, r, n), { xs: o, ys: s } = Tp(e, t, n, a), c = o.length * s.length, l = Zp(s), u = Zp(o), d = Xp(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
	if (!i || Vp !== m || Hp < c) {
		for (let e = 0; e < h; e++) {
			let t = e * m;
			for (let n = 0; n < m; n++) f[t + n] = n, p[t + n] = e;
		}
		i && (Vp = m, Hp = c);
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
	i && (Up = g);
	let _ = {
		xs: /* @__PURE__ */ new Set(),
		ys: /* @__PURE__ */ new Set()
	};
	e.forEach((e, t) => {
		e.groupBorder || (_.xs.add(e.station.x + e.station.width / 2), _.ys.add(e.station.y + e.station.height / 2), jp(g, Ap(e.area), t, g.ports[t]), e.labelArea && jp(g, Ap(e.labelArea), t, g.ports[t]));
	});
	for (let e of n) jp(g, e, -2), jp(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	Rp(g, e), Mp(g, t), Np(g, e), Pp(g, t), Fp(g, e, t, n);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * Sp : r;
			S[n] = i, C[n] = x[n] === 1 ? i * xp : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * xp : t;
		}
	}
	return g;
}
var $p = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, em = (e, t, n) => e << 4 | t << 2 | n, tm = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function nm(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = tm(r, n) - tm(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(tm(a, u) - tm(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function rm(e, t, n, r) {
	return t !== (e + 2 & 3) && r !== (n + 2 & 3) && !(e === n && t === r || e === r && t === n);
}
function im(e, t, n, r, i, a, o) {
	let s = r;
	return nm(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + $p(n[s - 1], n[s], i) : -1));
}
function am(e, t, n) {
	n > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
}
function om(e, t, n, r, i) {
	i > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), e.unrelLanesDirty[t] = 1, am(e, t, i);
	let a = n ? r.pToY[t] : r.pToX[t], o = n ? r.W : 1, s = n ? r.nearRow : r.nearCol;
	a > 0 && s[a - 1] === 1 && am(e, t - o, i), s[a] === 1 && am(e, t + o, i);
}
function sm(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c } = e, l = e === Up, u = 0;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (om(h, g, m, e, 1), n >= 0) {
			let e = h.routes[g];
			e ? e.push(n) : (h.routes[g] = [n], l && (m ? Wp : Gp).push(g));
			let t = $p(f, p, r);
			if (d > 0) {
				let e = em(n, u, t), r = c[f];
				if (r ? r.push(e) : (c[f] = [e], l && Kp.push(f)), i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (u + 2 & 3) | 1 << t, u === t) {
					let e = u & 1 ? s : o;
					e[f] = Math.min(255, e[f] + 1);
				}
			}
			u = t;
		}
	}
}
function cm(e, t, n) {
	let { vertexUse: r, vertexDirs: i, vertexStraightH: a, vertexStraightV: o, vertexRoutes: s } = e;
	for (let c = 0; c + 1 < t.length; c++) {
		let l = t[c], u = t[c + 1], d = Math.abs(l - u) === 1, f = d ? e.level : e.upright, p = Math.min(l, u), m = f.routes[p];
		if (m) {
			let e = m.indexOf(n);
			e !== -1 && m.splice(e, 1), m.length === 0 && (f.routes[p] = void 0);
		}
		if (om(f, p, d, e, -1), c > 0) {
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
var lm = 300, um = 3, dm = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], fm = [
	0,
	0,
	0,
	0,
	0,
	80,
	420,
	800
], pm = 6, mm = (e) => 1 / (e + 1), hm = 480, gm = hm, _m = 4 * hm, vm = hm, ym = 8, bm = hm / 2, xm = 1, Sm = 2, Cm = 24, wm = .5, Tm = 30, Em = 40, Dm = 55, Om = 18, km = 180, Am = 2, jm = [
	1,
	0,
	-1,
	0
], Mm = [
	0,
	1,
	0,
	-1
], Nm = 0, Pm = 1, Fm = 2, Im = 3, Lm = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) Lm[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
var Rm = 0, zm = 0, Bm = 0, Vm = /* @__PURE__ */ new Float64Array(), Hm = /* @__PURE__ */ new Int32Array(), Um = /* @__PURE__ */ new Uint8Array(), Wm = /* @__PURE__ */ new Float32Array(), Gm = /* @__PURE__ */ new Uint8Array(), Km = 0, qm = /* @__PURE__ */ new Float32Array(), Jm = /* @__PURE__ */ new Uint32Array(), Ym = /* @__PURE__ */ new Uint32Array(), Xm = /* @__PURE__ */ new Uint32Array(), Zm = /* @__PURE__ */ new Uint32Array(), Qm = /* @__PURE__ */ new Uint32Array(), $m = /* @__PURE__ */ new Uint32Array(), eh = /* @__PURE__ */ new Uint32Array(), th = /* @__PURE__ */ new Uint16Array(), nh = /* @__PURE__ */ new Uint32Array(), rh = /* @__PURE__ */ new Uint16Array(), ih = /* @__PURE__ */ new Float64Array(), ah = /* @__PURE__ */ new Float64Array(), oh = /* @__PURE__ */ new Uint32Array(), sh = /* @__PURE__ */ new Uint32Array(), ch = /* @__PURE__ */ new Uint32Array(), lh = /* @__PURE__ */ new Uint32Array(), uh = /* @__PURE__ */ new Uint8Array(), dh = /* @__PURE__ */ new Uint8Array(), fh = /* @__PURE__ */ new Uint32Array(), ph = /* @__PURE__ */ new Uint8Array(), mh = /* @__PURE__ */ new Float64Array(), hh = /* @__PURE__ */ new Uint32Array(), gh = /* @__PURE__ */ new Float64Array(), _h = 0, vh = /* @__PURE__ */ new Float64Array(), yh = 0, bh = /* @__PURE__ */ new Uint8Array(), xh = /* @__PURE__ */ new Float64Array(), Sh = /* @__PURE__ */ new Uint32Array(), Ch = 0, wh = /* @__PURE__ */ new Uint8Array(), Th = /* @__PURE__ */ new Float64Array(), Eh = /* @__PURE__ */ new Uint32Array(), Dh = /* @__PURE__ */ new Float64Array(32768);
Dh[0] = -1e400;
var Oh = /* @__PURE__ */ new Int32Array(32768), kh = 0, Ah = 0, jh = 0, Mh = -1, Nh = 0, Ph = -1, Fh = .5, Ih = 0, Lh = -1, Rh = 0, zh = -1, Bh = 0, Vh = -1, Hh = 0, Uh = -1, Wh = 0, Gh = -1, Kh = 0, qh = -1;
function Jh(e, t, n, r, i) {
	e > Bm && (Vm = new Float64Array(e), Hm = new Int32Array(e), Um = new Uint8Array(e), Wm = new Float32Array(e * 4), Gm = new Uint8Array(e), Bm = e), t > Km && (qm = new Float32Array(t * 2), Jm = new Uint32Array(t * 2), Ym = new Uint32Array(t), Xm = new Uint32Array(t), Zm = new Uint32Array(t), Qm = new Uint32Array(t), $m = new Uint32Array(t), eh = new Uint32Array(t * 4), th = new Uint16Array(t * 4), nh = new Uint32Array(t * 4), rh = new Uint16Array(t * 4), ih = new Float64Array(t), ah = new Float64Array(t), oh = new Uint32Array(t), sh = new Uint32Array(t), ch = new Uint32Array(t), lh = new Uint32Array(t), uh = new Uint8Array(t), dh = new Uint8Array(t), fh = new Uint32Array(t), ph = new Uint8Array(t), mh = new Float64Array(t), hh = new Uint32Array(t), gh = new Float64Array(t * 4), Km = t), n + 1 > _h && (vh = new Float64Array(n + 1), _h = n + 1), r > yh && (bh = new Uint8Array(r), xh = new Float64Array(r), Sh = new Uint32Array(r), yh = r), i > Ch && (wh = new Uint8Array(i), Th = new Float64Array(i), Eh = new Uint32Array(i), Ch = i);
}
function Yh() {
	return Rm >= 0xfffffff0 && (Jm.fill(0), Ym.fill(0), Xm.fill(0), Zm.fill(0), eh.fill(0), nh.fill(0), Qm.fill(0), $m.fill(0), Sh.fill(0), Eh.fill(0), oh.fill(0), sh.fill(0), ch.fill(0), lh.fill(0), fh.fill(0), hh.fill(0), Rm = 0), ++Rm;
}
function Xh() {
	return zm >= 252 && (Um.fill(0), zm = 0), zm += 4;
}
function Zh() {
	let e = Dh.length * 2, t = new Float64Array(e);
	t.set(Dh);
	let n = new Int32Array(e);
	n.set(Oh), Dh = t, Oh = n;
}
function Qh(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
function $h(e, t) {
	return Math.max(0, t - 1 - Math.max(0, Math.floor(e / gp + 1e-9)));
}
function eg(e, t, n) {
	if (n <= 1) return 0;
	let r = (n - 1) * gp;
	return e >= r && t >= r ? 0 : gm * $h(e, n) + _m * $h(t, n);
}
function tg(e, t) {
	let n = ig(e.style);
	return n === 0 ? t || e.bothWays ? 6 : 7 : e.bothWays ? 3 + n : (t ? -1 : 1) + n;
}
function ng(e, t, n, r, i) {
	let a = (r) => e[t + r] + +(r === n), o = a(0) > 0 || a(4) > 0, s = a(1) > 0 || a(5) > 0, c = a(0) + a(1) + a(4) + a(5) + a(6) > 0 && a(2) + a(3) + a(7) > 0, l = (e) => c ? a(e) : +(a(e) > 0), u = l(0) + l(1) + a(4) + a(5) + a(6), d = l(2) + l(3) + a(7);
	if (u + d <= 1) return 0;
	let f = (o && a(2) > 0 ? 1 : 0) + (s && a(3) > 0 ? 1 : 0), p = (e, t, n) => +!!e + (t ? 2 : 0) + (n ? 4 : 0), m = p(o, s, a(6) > 0), h = m === p(a(2) > 0, a(3) > 0, a(7) > 0) && !(m & m - 1), g = u > 0 && d > 0, _ = Math.max(0, d - 1) + Math.max(0, u - 1) * vp + (g ? h ? 2 : vp : 0), v = Math.max(0, d - 1) * gp + (Math.max(0, u - 1) + +!!g) * 7, y = Math.ceil(Math.max(0, v - (u > 0 ? Math.min(r, i) : r) - 1e-9) / gp), b = f > 0 && _ * 8.5 > r + 1e-9 ? f : 0;
	return 2400 * y + vm * b;
}
function rg(e) {
	let t = [];
	for (let n = e; n !== -1; n = Hm[n]) t.push(n >> 2);
	return t.reverse();
}
var ig = (e) => e === "solid" ? 1 : e === "dashed" ? 2 : 0, ag = 2, og = (e) => e === "in" ? 2 : +(e === "out");
function sg(e, t, n, r, i, a) {
	return e.from === e.to ? !0 : t === e.from ? i < 0 || Math.abs(r - i) > Math.abs(n - i) : a < 0 || Math.abs(r - a) < Math.abs(n - a);
}
var cg = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o = !1;
	#s = 1;
	#c = !1;
	#l = !1;
	#u = /* @__PURE__ */ new Map();
	#d;
	#f;
	#p = 0;
	#m;
	#h;
	#g;
	#_ = 0;
	#v;
	#y;
	#b;
	#x = -1;
	#S = -1;
	#C;
	#w;
	#T;
	#E;
	#D;
	#O;
	#k;
	constructor(e, t, n, r) {
		Jh(e.W * e.H * 4, e.W * e.H, n, e.W, e.H), this.#e = e, this.#t = t, this.#n = r, this.#r = Uint8Array.from(r, (e) => ig(e.style)), this.#i = Uint8Array.from(r, (e) => og(E_(e, !1))), this.#a = Uint8Array.from(r, (e) => og(E_(e, !0))), this.#d = t.map(() => []);
		for (let [e, t] of r.entries()) this.#d[t.from]?.push(e), t.to !== t.from && this.#d[t.to]?.push(e);
		this.#f = Array(r.length), this.#m = new Float64Array(r.length), this.#h = new Int32Array(r.length), this.#g = new Int32Array(r.length), this.#v = new Uint8Array(r.length), this.#y = Int32Array.from(r, (e, t) => this.#r[t] !== 0 && this.#i[t] !== 0 ? (e.from * 4 + this.#i[t]) * 4 + this.#r[t] : -1), this.#b = Int32Array.from(r, (e, t) => this.#r[t] !== 0 && this.#a[t] !== 0 ? (e.to * 4 + this.#a[t]) * 4 + this.#r[t] : -1), this.#C = new Uint8Array(t.length * 4), this.#w = new Uint8Array(t.length * 4), this.#T = new Uint8Array(t.length * 4), this.#E = new Uint8Array(t.length * 4 * ym), this.#D = new Uint32Array(t.length), this.#O = Array(t.length * 2), this.#k = new Float64Array(t.length * 2).fill(-1);
	}
	put(e, t) {
		sm(this.#e, t, e), this.#f[e] = t, this.#j(e, t, 1);
	}
	close(e, t) {
		let n = this.#n[e];
		this.#u.set(n, [...this.#u.get(n) ?? [], t]);
	}
	open(e, t) {
		let n = this.#n[e], r = (this.#u.get(n) ?? []).filter((e) => e !== t);
		r.length > 0 ? this.#u.set(n, r) : this.#u.delete(n);
	}
	take(e, t) {
		cm(this.#e, t, e), this.#f[e] = void 0, this.#j(e, t, -1);
	}
	#A(e, t, n) {
		let r = e.routes[n];
		if (!r) return 1;
		let i = r.length, a = this.#v;
		if (i === 1) return a[r[0]] >= 3 ? 1 : 2;
		let o = this.#p;
		if ((t === 0 ? Ym : Xm)[n] !== o) {
			if (e.unrelLanesDirty[n] === 0) return e.unrelLanes[n];
			let t = this.#y, a = this.#b, o = 0;
			for (let e = 0; e < i; e++) {
				let n = r[e], i = t[n], s = a[n], c = !1;
				for (let n = 0; n < e && !c; n++) {
					let e = r[n];
					c = i >= 0 && t[e] === i || s >= 0 && a[e] === s;
				}
				c || o++;
			}
			let s = Math.min(255, o + 1);
			return e.unrelLanes[n] = s, e.unrelLanesDirty[n] = 0, s;
		}
		let s = t === 0 ? ch : lh, c = t === 0 ? uh : dh;
		if (s[n] === o) return c[n];
		let l = this.#y, u = this.#b, d = 1, f = 0;
		for (let e = 0; e < i; e++) {
			let t = r[e];
			if (a[t] >= 3) {
				d = 0;
				continue;
			}
			let n = l[t], i = u[t], o = n >= 0 && n >> 2 !== this.#x, s = i >= 0 && i >> 2 !== this.#S, c = !1;
			for (let t = 0; t < e && !c; t++) {
				let e = r[t];
				c = a[e] < 3 && (o && l[e] === n || s && u[e] === i);
			}
			c || f++;
		}
		return c[n] = Math.min(255, f + d), s[n] = o, c[n];
	}
	#j(e, t, n) {
		let r = this.#n[e];
		if (t.length < 2) return;
		let i = this.#e.W, a = r.from * 4 + $p(t[0], t[1], i), o = r.to * 4 + ($p(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
			let r = e[t] ?? 0;
			e[t] = n > 0 ? Math.min(255, r + 1) : r > 0 ? r - 1 : 0;
		};
		s(this.#C, a), s(this.#T, a), s(this.#C, o), s(this.#w, o), s(this.#E, a * ym + tg(r, !1)), s(this.#E, o * ym + tg(r, !0)), this.#D[r.from] = this.#D[r.from] + 1, this.#D[r.to] = this.#D[r.to] + 1;
	}
	#M(e, t) {
		if (e.hasLoop && (t === Im || t === Nm)) return 20;
		if (t === Pm) return 76;
		let n = t === Im ? e.station.width : e.station.height;
		return Math.min(40, n - 4);
	}
	#N(e, t, n) {
		if (!this.#o || !n.style) return 0;
		let r = og(E_(n, t));
		if (r === 0) return 0;
		let i = this.#d[e];
		if (!i) return 0;
		let a = this.#v, o = this.#f, s = this.#i, c = this.#a, l = this.#e.W, u = 0;
		for (let t = 0; t < i.length; t++) {
			let n = i[t];
			if (a[n] < 3) continue;
			let d = o[n];
			if (!d || d.length < 2) continue;
			let f = this.#n[n];
			f.from === e && s[n] === r && (u |= 1 << $p(d[0], d[1], l)), f.to === e && c[n] === r && (u |= 1 << ($p(d[d.length - 2], d[d.length - 1], l) + 2 & 3));
		}
		return u;
	}
	#P(e, t, n, r = 0) {
		let i = 0;
		if (r !== 0) {
			let n = e * 4;
			for (let e = 0; e < 4; e++) r & 1 << e && this.#C[n + e] >= 3 && (t ? this.#T : this.#w)[n + e] === 0 && (i |= 1 << e);
		}
		let a = e * 2 + +!!t, o = tg(n, t), s = (this.#D[e] * 16 + i) * ym + o, c = this.#O[a];
		if (c && this.#k[a] === s) return c;
		let { ports: l, xIndex: u, yIndex: d, xs: f, ys: p, W: m, H: h, level: g, upright: _ } = this.#e, v = this.#t[e], y;
		if (v.groupBorder) {
			let n = v.groupBorder, r = n.x + n.width, a = n.y + n.height, o = n.x + n.width / 2, s = n.y + n.height / 2;
			y = /* @__PURE__ */ new Map();
			let c = (n, r, a, o) => {
				let s = n + jm[a], c = r + Mm[a];
				if (s < 0 || c < 0 || s >= m || c >= h) return;
				let l = !(a & 1), u = l ? g : _, d = l ? r * m + Math.min(n, s) : Math.min(r, c) * m + n;
				if (u.block[d] === -2) return;
				let f = t ? a + 2 & 3 : a, p = r * m + n, v = y.get(p) ?? (/* @__PURE__ */ new Float64Array(4)).fill(1e400), b = e * 4 + a, x = i & 1 << a ? 0 : this.#C[b] ?? 0, S = dm[Math.min(dm.length - 1, x)] ?? 0;
				v[f] = Math.min(v[f], o * .02 + S), y.set(p, v);
			}, l = u.get(n.x), b = u.get(r), x = d.get(n.y), S = d.get(a);
			for (let e = 0; e < h; e++) {
				let t = p[e];
				t < n.y + 18 || t > a - 12 || (l !== void 0 && c(l, e, Fm, Math.abs(t - s)), b !== void 0 && c(b, e, Nm, Math.abs(t - s)));
			}
			for (let e = 0; e < m; e++) {
				let t = f[e];
				t < n.x + 14 || t > r - 14 || (x !== void 0 && c(e, x, Im, Math.abs(t - o)), S !== void 0 && c(e, S, Pm, Math.abs(t - o)));
			}
		} else {
			let n = Cp(v);
			y = /* @__PURE__ */ new Map();
			let r = (r, a, s) => {
				let c = u.get(r), l = d.get(a);
				if (c === void 0 || l === void 0) return;
				let f = (/* @__PURE__ */ new Float64Array(4)).fill(1e400);
				for (let c of s) {
					let s = 0;
					v.hasLoop && (t && c === Pm || !t && c === Im) && (s += Em);
					let l = t ? c + 2 & 3 : c;
					if ((v.mountedAxis === "x" && (l === Im || l === Pm) || v.mountedAxis === "y" && (l === Fm || l === Nm)) && (s += Dm), !(i & 1 << l)) {
						let n = e * 4 + l, r = this.#C[n] ?? 0, i = v.hasLoop && (l === Im || l === Nm) ? fm : dm;
						s += i[Math.min(i.length - 1, r)] ?? 0, (t ? this.#T[n] ?? 0 : this.#w[n] ?? 0) > 0 && r >= 3 && (s += pm);
						let a = n * ym, c = this.#M(v, l), u = l === Pm ? c : 28;
						s += ng(this.#E, a, o, c, u) - ng(this.#E, a, -1, c, u);
					}
					f[c] = (Math.abs(r - n.x) + Math.abs(a - n.y)) * Am + s;
				}
				y.set(l * m + c, f);
			};
			for (let t of l[e]?.ys ?? []) t !== n.y && r(n.x, t, [0, 2]);
			for (let t of l[e]?.xs ?? []) t !== n.x && r(t, n.y, [1, 3]);
			r(n.x, n.y, [
				0,
				1,
				2,
				3
			]);
		}
		return this.#O[a] = y, this.#k[a] = s, y;
	}
	#F(e, t, n, r) {
		let { W: i, pToX: a, pToY: o, nearRow: s, nearCol: c } = this.#e, l = t === 0 ? s : c, u = t === 0 ? o[n] : a[n], d = t === 0 ? i : 1, f = e.use[n], p = e.routes[n], m = this.#v, h = 0, g = 0, _ = 0;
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
	#I(e, t, n) {
		let r = this.#F(e, t, n, !1);
		return e.unrelCrowd[n] = r, e.unrelCrowdDirty[n] = 0, r;
	}
	#L(e, t, n) {
		let r = t === 0 ? oh : sh, i = t === 0 ? ih : ah;
		if (r[n] === this.#p) return i[n];
		let a = this.#F(e, t, n, !0);
		return r[n] = this.#p, i[n] = a, a;
	}
	#R(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return kh = 0, Ah = 0, 0;
		let s = this.#v, c = Hm, l = n + 2 & 3, u = r < 0, d = r === n, f = u ? 0 : Lm[r << 2 | n], p = 0, m = 0, h = 0;
		for (let t = 0; t < o.length; t++) {
			let g = o[t], _ = g >> 4, v = s[_];
			if (v === 2) continue;
			let y = (g >> 2 & 3) + 2 & 3, b = g & 3;
			if (!u && (r === y || r === b)) continue;
			if (l !== y && l !== b) {
				if (d && b === (y + 2 & 3) && (p += v === 0 ? 1 : wm, p > i)) return p;
				continue;
			}
			if (v === 3 && l === y || v === 4 && l === b) continue;
			let x = f - Lm[(y === l ? b : y) << 2 | n], S = n, C = c[e], w = 9;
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
					w = Lm[r << 2 | S] - Lm[o << 2 | S];
					break;
				}
				S = n, C = c[C];
			}
			if (w !== 9) {
				let e = (v === 0 ? 1 : wm) + (this.#c && this.#r[_] === ag ? Sm : 0);
				if (u) w >= 0 && (m += e), w <= 0 && (h += e);
				else if ((w > 0 ? 1 : w < 0 ? -1 : 0) != (x > 0 ? 1 : x < 0 ? -1 : 0) && (p += e, p > i)) return p;
			}
		}
		return u && (kh = m, Ah = h), p;
	}
	#z(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === Im) return n >= c && n - (c + 2) < Om;
			if (r === Pm) return n <= i.y && i.y - 2 - n < Om;
		}
		if (s) {
			if (r === Fm) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < Om;
			}
			if (r === Nm) return t <= i.x && i.x - 2 - t < Om;
		}
		return !1;
	}
	#B(e) {
		let t = Yh();
		this.#p = t;
		let n = this.#v, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = ig(e.style);
		this.#c = l === ag;
		let u = og(E_(e, !1)), d = og(E_(e, !0));
		this.#S = s * 4 + og("in"), this.#x = c * 4 + og("out");
		for (let e = 0; e < r.length; e++) {
			let { from: t, to: f } = r[e];
			if (t === s && f === c || t === c && f === s) n[e] = 2;
			else if (t === s || t === c || f === s || f === c) {
				let r = a[e], p = o[e], m = t === s && u !== 0 && r === u || f === c && d !== 0 && p === d, h = t === c && d !== 0 && r === d || f === s && u !== 0 && p === u, g = l !== 0 && i[e] === l && (m || h);
				n[e] = g ? m ? 3 : 4 : 1;
			} else n[e] = 0;
		}
		let f = vh;
		f.fill(um, 0, _h), e.contained !== !0 && (f[0] = 1);
		for (let t of e.home) t + 1 < f.length && (f[t + 1] = 1);
		let { W: p, pToX: m, pToY: h, nearRow: g, nearCol: _ } = this.#e, v = Ym, y = Xm, b = Zm, x = Sh, S = Eh, C = this.#f, w = !1, T = 0, E = (e, n, r) => {
			let i = e * 4 + n, a = eh[i] === t ? th[i] : 0;
			eh[i] = t, r ? (rh[i] = nh[i] === t ? rh[i] + 1 : 1, nh[i] = t, th[i] = Math.max(a, rh[i])) : th[i] = a + 1, T = Math.max(T, th[i]);
		}, D = (e, r) => {
			if (e) for (let i = 0; i < e.length; i++) {
				let a = e[i], o = C[a];
				if (!o) continue;
				let s = n[a] >= 3;
				s && (w = !0);
				let c = n[a] === 4 ? 2 : 0;
				for (let e = 0; e + 1 < o.length; e++) {
					let n = o[e], i = o[e + 1];
					e > 0 && (b[n] = t);
					let a = Math.abs(n - i) === 1, l = Math.min(n, i);
					if (a) {
						v[l] = t, s && (E(l, (i > n ? Nm : Fm) ^ c, r), x[m[l]] = t);
						let e = h[l];
						e > 0 && g[e - 1] === 1 && (v[l - p] = t), g[e] === 1 && (v[l + p] = t);
					} else {
						y[l] = t, s && (E(l, (i > n ? Pm : Im) ^ c, r), S[h[l]] = t);
						let e = m[l];
						e > 0 && _[e - 1] === 1 && (y[l - 1] = t), _[e] === 1 && (y[l + 1] = t);
					}
				}
			}
		};
		D(this.#d[s], !1), c !== s && D(this.#d[c], !0), this.#o = w, this.#s = mm(T);
		let O = this.#u.get(e);
		this.#l = O !== void 0;
		for (let { level: e, line: n } of O ?? []) {
			let r = this.#e.H;
			if (e) for (let e = 0; e + 1 < p; e++) Qm[n * p + e] = t;
			else for (let e = 0; e + 1 < r; e++) $m[e * p + n] = t;
		}
		return t;
	}
	#V(e, t, n) {
		let { W: r, H: i, level: a, upright: o } = this.#e, s = e / r | 0, c = e - s * r;
		return t === Nm ? c + 1 < r && a.block[e] === n : t === Fm ? c > 0 && a.block[e - 1] === n : t === Pm ? s + 1 < i && o.block[e] === n : s > 0 && o.block[e - r] === n;
	}
	#H(e, t, n) {
		let { run: r, starts: i, goals: a, startX: o, startY: s, goalX: c, goalY: l } = n;
		if (t.length < 2) return 1e400;
		let u = this.#e, { xs: d, ys: f, W: p, vertexUse: m, vertexRoutes: h } = u, g = this.#t[e.from], _ = this.#t[e.to], v = _.groupBorder, y = t[0], b = $p(y, t[1], p), x = i.get(y)?.[b] ?? 1e400;
		if (!Number.isFinite(x)) return 1e400;
		let S = vh, C = this.#v, w = b, T = -1, E = 0, D = 0, O = 0, k = 0, A = 0, j = t.length - 1;
		for (let n = 0; n < j; n++) {
			let i = t[n], y = t[n + 1], M = $p(i, y, p), N = i / p | 0, P = i - N * p, F = y / p | 0, I = y - F * p, L = !(M & 1), R = L ? u.level : u.upright, z = L ? N * p + Math.min(P, I) : Math.min(N, F) * p + P;
			if (n > 0 && M !== w && e.from !== e.to && this.#V(i, w, e.from)) return 1e400;
			let B = R.block[z];
			if (B === -2 || B >= 0 && (B !== e.from && B !== e.to || R.door[z] === 0 || !sg(e, B, L ? P : N, L ? I : F, L ? o : s, L ? c : l))) return 1e400;
			let V = Math.abs(L ? d[I] - d[P] : f[F] - f[N]), H = S[R.zone[z] + 1], U = L ? N === s && g.mountedAxis !== "y" || N === l && _.mountedAxis !== "y" : P === o && g.mountedAxis !== "x" || P === c && _.mountedAxis !== "x", W = R.border[z] === 1 && !U;
			if (this.#l && (L ? Qm : $m)[z] === r) return 1e400;
			let G = this.#o && eh[z * 4 + M] === r, K = G ? mm(th[z * 4 + M]) : 1, q = R.zone[z];
			n > 0 && this.#o && this.#U(e, i, w + 2 & 3, M) && (x += hm * wm);
			let J = n > 0 && G ? mm(this.#W(e, i, w + 2 & 3, M)) : 1;
			n > 0 && q !== T && (x += J * this.#G(T, q)), T = q;
			let ee = V * H * (R.badge[z] === 1 ? Sp : 1) * (W ? xp : 1) * K * (R.nearUse[z] === 0 ? 1 : 1 + this.#L(R, +!L, z)), te = R.use[z] === 0 ? 1 : this.#A(R, +!L, z), Y = n === 0 || M !== w ? 0 : eg(E + D, O + k, A), ne = R.rooms, X = z << 2;
			if (n === 0 || M !== w ? (E = ne[X], D = ne[X + 1], O = ne[X + 2], k = ne[X + 3], A = te) : (E = Math.min(E, ne[X]), D = Math.min(D, ne[X + 1]), O = Math.min(O, ne[X + 2]), k = Math.min(k, ne[X + 3]), A = Math.max(A, te)), ee += eg(E + D, O + k, A) - Y, n > 0 && M !== w) {
				ee += J * lm;
				let t = d[P], n = f[N];
				this.#z(e.to, t, n, M) && (ee += km), this.#z(e.from, t, n, w + 2 & 3) && (ee += km);
			}
			if (n > 0 && m[i] !== 0) {
				let e = h[i];
				if (e) {
					let r = w + 2 & 3, i = M === w, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = C[s >> 4];
						if (c === 2) continue;
						let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
						if (c === 0 && rm(r, M, l, u) && (a += xm), M === l || M === u || c === 3 && r === l || c === 4 && r === u) continue;
						let d = r === l || r === u;
						(d ? im(h, s, t, n, p, w, M) : i && u === (l + 2 & 3)) && (a += c === 0 ? 1 : wm, d && this.#c && this.#r[s >> 4] === ag && (a += Sm));
					}
					ee += hm * J * a;
				}
			}
			n > 0 && this.#c && (ee += hm * Sm * J * this.#re(t, n, w, M, b, n === j - 1, e));
			let Z = a.get(y)?.[M] ?? 1e400;
			if (n === j - 1 && !Number.isFinite(Z)) return 1e400;
			Number.isFinite(Z) && (ee += Z + (!v && M === Im ? Tm : 0)), n === 0 && !g.groupBorder && M === Pm && (ee += Tm), x += ee, w = M;
		}
		return x;
	}
	#U(e, t, n, r) {
		let i = this.#e.vertexRoutes[t];
		if (!i) return !1;
		for (let t = 0; t < i.length; t++) {
			let a = i[t];
			if (this.#v[a >> 4] !== 3) continue;
			let o = ((a >> 2 & 3) + 2 & 3) === n, s = (a & 3) === r;
			if (o !== s && (this.#n[a >> 4].from === e.from ? s : o)) return !0;
		}
		return !1;
	}
	#W(e, t, n, r) {
		let i = this.#e.vertexRoutes[t];
		if (!i) return 0;
		let a = 0, o = 0;
		for (let t = 0; t < i.length; t++) {
			let s = i[t], c = this.#v[s >> 4];
			if (c < 3) continue;
			let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
			(c === 3 ? l === n && u === r : u === n && l === r) && (this.#n[s >> 4].from === e.from ? a++ : o++);
		}
		return Math.max(a, o);
	}
	#G(e, t) {
		return vh[e + 1] > 1 || vh[t + 1] > 1 ? bm : 0;
	}
	#K(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = Cp(n), a = Cp(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0;
		return {
			run: this.#B(e),
			starts: this.#P(e.from, !1, e, this.#N(e.from, !1, e)),
			goals: this.#P(e.to, !0, e, this.#N(e.to, !0, e)),
			startX: o,
			startY: s,
			goal: a,
			goalX: c,
			goalY: l
		};
	}
	find(e, t) {
		let n = this.#n[e], r = this.#K(n), i = t ? this.#H(n, t, r) : 1e400;
		if (t && i <= this.#m[e] + 1e-6 && !this.#q(e)) return;
		let a = this.#ae(n, r, i - 1e-7);
		return this.#m[e] = a < 0 ? i : Vm[a], a >= 0 && (this.#h[e] = ++this.#_), this.#g[e] = this.#_, a < 0 ? void 0 : rg(a);
	}
	costOf(e, t) {
		let n = this.#n[e];
		return this.#H(n, t, this.#K(n));
	}
	#q(e) {
		let { from: t, to: n } = this.#n[e], r = this.#g[e];
		return [t, n].some((e) => this.#d[e]?.some((e) => this.#v[e] >= 3 && this.#h[e] > r));
	}
	#J(e, t, n, r) {
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = hh, m = gh, h = wh, g = bh, _ = xh, v = Th;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = this.#o, b = Sh, x = Eh, S = (e, n, r, i, a, o) => {
			if (!y) {
				for (let t = 0; t < r; t++) {
					let r = n[t];
					e[t] = r < a ? a - r : r > o ? r - o : 0;
				}
				return;
			}
			let s = Qh(n, a), c = Qh(n, o + 1e-9) - 1;
			for (let t = Math.max(0, s); t <= Math.min(r - 1, c); t++) e[t] = 0;
			for (let o = Math.min(r - 1, s - 1); o >= 0; o--) {
				let c = n[o], l = o + 1 < r ? n[o + 1] : a, u = Math.min(l, a) - c, d = o + 1 < s ? e[o + 1] : 0;
				e[o] = d + (i[o] === t ? u * this.#s : u);
			}
			for (let a = Math.max(0, c + 1); a < r; a++) {
				let r = n[a], s = a > 0 ? n[a - 1] : o, l = r - Math.max(s, o), u = a - 1 > c ? e[a - 1] : 0;
				e[a] = u + (a > 0 && i[a - 1] === t ? l * this.#s : l);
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
			Qh(i, e.station.x - 20),
			Qh(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			Qh(a, e.station.y - 20),
			Qh(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		if ([Ih, Lh, Rh, zh] = O(u), [Bh, Vh, Hh, Uh] = O(d), u.groupBorder) Wh = o, Gh = -1, Kh = s, qh = -1;
		else {
			let e = u.labelArea ? Math.min(u.area.x, u.labelArea.x) : u.area.x, t = u.labelArea ? Math.max(u.area.x + u.area.width, u.labelArea.x + u.labelArea.width) : u.area.x + u.area.width, n = u.labelArea ? Math.min(u.area.y, u.labelArea.y) : u.area.y, r = (u.labelArea ? Math.max(u.area.y + u.area.height, u.labelArea.y + u.labelArea.height) : u.area.y + u.area.height) + kp;
			Wh = Math.max(0, Qh(i, e) - 1), Gh = Math.min(o - 1, Qh(i, t + 1e-9)), Kh = Math.max(0, Qh(a, n) - 1), qh = Math.min(s - 1, Qh(a, r + 1e-9));
		}
		jh = C, Mh = w, Nh = T, Ph = E, Fh = D;
	}
	#Y(e, t, n, r, i, a) {
		let { pToX: o, pToY: s } = this.#e, c = Vm, l = Hm, u = Um, d = wh, f = bh, p = xh, m = Th, h = jh, g = Mh, _ = Nh, v = Ph, y = Fh, b = 0;
		for (let [x, S] of e) {
			let e = s[x], C = o[x], w = p[C] + m[e] + y;
			for (let o = 0; o < 4; o++) {
				let s = S[o];
				if (!Number.isFinite(s)) continue;
				let p = w;
				if (!r) {
					let r = o === Nm ? d[e] === 1 && t >= C ? 0 : v >= C ? 1 : 2 : o === Fm ? d[e] === 1 && t <= C ? 0 : _ <= C ? 1 : 2 : o === Pm ? f[C] === 1 && n >= e ? 0 : g >= e ? 1 : 2 : f[C] === 1 && n <= e ? 0 : h <= e ? 1 : 2;
					p += r * lm * this.#s;
				}
				let m = s + p;
				if (m > a) continue;
				let y = x * 4 + o;
				c[y] = s, l[y] = -1, u[y] = i, b + 1 >= Dh.length && Zh();
				let T = Dh, E = Oh, D = ++b, O = D >> 1, k = T[O];
				for (; k > m;) T[D] = k, E[D] = E[O], D = O, O = D >> 1, k = T[O];
				T[D] = m, E[D] = y;
			}
		}
		return b;
	}
	#X(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? Ym : Xm)[t] === n ? (e === 0 ? oh : sh)[t] === n ? (e === 0 ? ih : ah)[t] : this.#L(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#I(r, e, t);
	}
	#Z(e, t, n, r) {
		let i = e << 1 | n;
		if (Jm[i] === r) return qm[i];
		let a = 0, o = this.#e.vertexRoutes[e];
		if (o) {
			let e = this.#v;
			for (let n = 0; n < o.length; n++) {
				let r = o[n], i = e[r >> 4];
				if (i === 2) continue;
				let s = (r >> 2 & 3) + 2 & 3, c = r & 3;
				t !== s && t !== c && c === (s + 2 & 3) && (a += i === 0 ? 1 : wm);
			}
		}
		return Jm[i] = r, qm[i] = a, qm[i];
	}
	#Q(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#z(t, o, s, a) && (c += km), this.#z(e, o, s, i) && (c += km), c;
	}
	#$(e, t) {
		if (this.#e.vertexUse[e] === 0) return 0;
		let n = this.#e.vertexRoutes[e];
		if (!n) return 0;
		let r = 0;
		for (let e = 0; e < n.length; e++) {
			let i = n[e], a = i >> 4;
			if (this.#v[a] === 2 || this.#r[a] !== ag) continue;
			let o = i & 3;
			o === (i >> 2 & 3) && (o & 1) != (t & 1) && r++;
		}
		return r;
	}
	#ee(e, t, n) {
		let r = this.#t[e];
		return r.groupBorder ? 2 : (n ? t === Im : t === Pm) ? r.area.y + r.area.height + 2 - (r.station.y + r.station.height / 2) : (t & 1 ? r.station.height : r.station.width) / 2 + 2;
	}
	#te(e, t, n, r, i, a, o) {
		let { xs: s, ys: c, pToX: l, pToY: u } = this.#e, d = (e, t) => Math.abs(s[l[e]] - s[l[t]]) + Math.abs(c[u[e]] - c[u[t]]), f = e[e.length - 1], p = t ? this.#ee(o.from, i, !1) : 0, m = (e) => d(e, f) - p, h = 0;
		if (n < 0) {
			let t = e[0], n = this.#$(t, i);
			return n > 0 && m(t) < Cm && (h += n), h;
		}
		let g = r ? this.#ee(o.to, a, !0) : 0;
		for (let t = +(n === e[0]); t < e.length - 1; t++) {
			let r = e[t];
			if (d(r, n) - g >= Cm) break;
			let a = this.#$(r, i);
			a > 0 && m(r) >= Cm && (h += a);
		}
		return h;
	}
	#ne(e, t, n, r, i, a) {
		let { xs: o, ys: s, pToX: c, pToY: l } = this.#e, u = (e, t) => Math.abs(o[c[e]] - o[c[t]]) + Math.abs(s[l[e]] - s[l[t]]), d = Hm, f = r === n;
		if (f && i < 0) {
			if (this.#$(t, n) === 0) return 0;
		} else if (!f) {
			let r = !1;
			for (let i = e; !r;) {
				let e = d[i];
				if (e === -1 || (e & 3) !== n) break;
				let a = e >> 2;
				if (u(a, t) >= Cm) break;
				r = this.#$(a, n) > 0, i = e;
			}
			if (!r) return 0;
		}
		let p = [t], m = !1;
		for (let r = e;;) {
			let e = d[r];
			if (e === -1) {
				m = !0;
				break;
			}
			let i = e >> 2;
			if (p.push(i), (e & 3) !== n || u(i, t) > 224) break;
			r = e;
		}
		let h = 0;
		return f && (h += this.#te(p, m, -1, !1, n, r, a)), f ? i >= 0 && (h += this.#te(p, m, i, !0, n, r, a)) : h += this.#te(p, m, t, !1, n, r, a), h;
	}
	#re(e, t, n, r, i, a, o) {
		let { xs: s, ys: c, pToX: l, pToY: u, W: d } = this.#e, f = (e, t) => Math.abs(s[l[e]] - s[l[t]]) + Math.abs(c[u[e]] - c[u[t]]), p = (t) => t === 0 ? i : $p(e[t - 1], e[t], d), m = e[t], h = r === n;
		if (h && !a) {
			if (this.#$(m, n) === 0) return 0;
		} else if (!h) {
			let r = !1;
			for (let i = t; !r && i > 0 && p(i - 1) === n; i--) {
				let t = e[i - 1];
				if (f(t, m) >= Cm) break;
				r = this.#$(t, n) > 0;
			}
			if (!r) return 0;
		}
		let g = [m], _ = !1;
		for (let r = t;; r--) {
			if (r === 0) {
				_ = !0;
				break;
			}
			let t = e[r - 1];
			if (g.push(t), p(r - 1) !== n || f(t, m) > 224) break;
		}
		let v = 0;
		return h && (v += this.#te(g, _, -1, !1, n, r, o)), h ? a && (v += this.#te(g, _, e[t + 1], !0, n, r, o)) : v += this.#te(g, _, m, !1, n, r, o), v;
	}
	#ie(e, t, n) {
		let r = this.#e.vertexRoutes[e];
		if (!r) return 0;
		let i = this.#v, a = t + 2 & 3, o = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			i[t >> 4] === 0 && rm(a, n, (t >> 2 & 3) + 2 & 3, t & 3) && o++;
		}
		return o;
	}
	#ae(e, t, n) {
		let { run: r, starts: i, goals: a, startX: o, startY: s, goal: c, goalX: l, goalY: u } = t, d = this.#e, { W: f, vertexUse: p, pToX: m, pToY: h } = d, g = this.#t[e.from], _ = this.#t[e.to], v = !!_.groupBorder, y = !!g.groupBorder;
		this.#J(e, r, a, c);
		let b = Vm, x = Hm, S = Um, C = Xh(), w = C + 2, T = hh, E = vh, D = wh, O = bh, k = xh, A = Th, j = jh, M = Mh, N = Nh, P = Ph, F = Fh, I = n, L = d.level.block, R = d.level.zone, z = d.level.plainBase, B = d.level.fullBase, V = d.level.nearUse, H = d.upright.block, U = d.upright.zone, W = d.upright.plainBase, G = d.upright.fullBase, K = d.upright.nearUse, q = this.#o, J = this.#s, ee = this.#l, te = this.#c, Y = Wm, ne = Gm, X = g.mountedAxis === "y" ? -1 : s, Z = _.mountedAxis === "y" ? -1 : u, re = g.mountedAxis === "x" ? -1 : o, ie = _.mountedAxis === "x" ? -1 : l, ae = e.from, oe = e.to, se = f - 1, ce = d.H - 1, le = lm * J, ue = this.#Y(i, l, u, v, C, I), de = Dh, fe = Oh, pe = de.length;
		for (; ue > 0 && !(de[1] > I);) {
			let t = fe[1], n = ue--;
			if (n > 1) {
				let e = de[n], t = fe[n];
				de[n] = 1e400;
				let r = 1, i = ue >> 1;
				for (; r <= i;) {
					let t = r << 1, n = t, i = de[t], a = de[t + 1];
					if (a < i && (n = t + 1, i = a), i >= e) break;
					de[r] = i, fe[r] = fe[n], r = n;
				}
				de[r] = e, fe[r] = t;
			}
			let i = S[t];
			if (i & 1) continue;
			S[t] = i + 1;
			let a = t >> 2, c = h[a], g = m[a], _ = t & 3, J = b[t], me = i === C;
			if (!me && T[a] === r && (v || (_ & 1 ? c === u : g === l)) && Number.isFinite(gh[a * 4 + _])) return t;
			let he = _ + 2 & 3, ge = _ & 1 ? U[_ === Pm ? a - f : a] : R[_ === Nm ? a - 1 : a], _e = c === X || c === Z, ve = g === re || g === ie, ye = me ? 0 : p[a], be = !1, xe = g >= Ih && g <= Lh && c >= Rh && c <= zh || g >= Bh && g <= Vh && c >= Hh && c <= Uh, Se = !1;
			!me && ae !== oe && g >= Wh && g <= Gh && c >= Kh && c <= qh && (Se = _ === Nm ? g < se && L[a] === ae : _ === Fm ? g > 0 && L[a - 1] === ae : _ === Pm ? c < ce && H[a] === ae : c > 0 && H[a - f] === ae);
			let Ce = me ? _ + 1 : 4;
			for (let n = me ? _ : 0; n < Ce; n++) {
				if (n === he || Se && n !== _) continue;
				let i = g, m = c, h, X, Z, re = n & 1;
				if (re === 0) {
					if (n === Nm) {
						if (g >= se) continue;
						i = g + 1, h = a + 1, X = a;
					} else {
						if (g <= 0) continue;
						i = g - 1, h = a - 1, X = a - 1;
					}
					let t = L[X];
					if (t !== -1 && (t === -2 || t !== ae && t !== oe || d.level.door[X] === 0 || !sg(e, t, g, i, o, l)) || ee && Qm[X] === r) continue;
					Z = (_e ? z[X] : B[X]) * E[R[X] + 1], q && eh[X * 4 + n] === r && (Z *= mm(th[X * 4 + n]));
				} else {
					if (n === Pm) {
						if (c >= ce) continue;
						m = c + 1, h = a + f, X = a;
					} else {
						if (c <= 0) continue;
						m = c - 1, h = a - f, X = a - f;
					}
					let t = H[X];
					if (t !== -1 && (t === -2 || t !== ae && t !== oe || d.upright.door[X] === 0 || !sg(e, t, c, m, s, u)) || ee && $m[X] === r) continue;
					Z = (ve ? W[X] : G[X]) * E[U[X] + 1], q && eh[X * 4 + n] === r && (Z *= mm(th[X * 4 + n]));
				}
				let ie = re === 0 ? d.level : d.upright, Ce = ie.use[X] === 0 ? 1 : this.#A(ie, re, X), we = ie.rooms, Te = X << 2, Ee = we[Te], De = we[Te + 1], Oe = we[Te + 2], ke = we[Te + 3], Ae = Ce, je;
				if (me || n !== _) je = Ae <= 1 ? 0 : eg(Ee + De, Oe + ke, Ae);
				else {
					let e = t << 2, n = Y[e], r = Y[e + 1], i = Y[e + 2], a = Y[e + 3], o = ne[t];
					n < Ee && (Ee = n), r < De && (De = r), i < Oe && (Oe = i), a < ke && (ke = a), o > Ae && (Ae = o), je = Ae <= 1 ? 0 : eg(Ee + De, Oe + ke, Ae) - eg(n + r, i + a, o);
				}
				let Me = je, Ne = re === 0 ? R[X] : U[X], Pe = ye !== 0 && q && eh[X * 4 + n] === r ? mm(this.#W(e, a, he, n)) : 1;
				ye !== 0 && q && Zm[a] === r && this.#U(e, a, he, n) && (Me += hm * wm), Ne !== ge && !me && (Me += Pe * this.#G(ge, Ne)), n !== _ && (Me += Pe * lm, xe && (Me += this.#Q(ae, oe, g, c, he, n)));
				let Fe = 0, Ie = !1;
				if (T[h] === r && (v || (re === 0 ? i === l : m === u))) {
					let e = gh[h * 4 + n];
					Number.isFinite(e) && (Fe = e + (!v && n === Im ? Tm : 0), Ie = !0);
				}
				me && !y && n === Pm && (Fe += Tm);
				let Le = J + (Z + Me + Fe), Re = h << 2 | n, ze = S[Re] >= C ? b[Re] : 1e400;
				if (ze <= Le) continue;
				if (fh[h] === r && !Ie) {
					let e = Le - mh[h] - lm;
					if (e >= 0 && !(i >= Ih && i <= Lh && m >= Rh && m <= zh || i >= Bh && i <= Vh && m >= Hh && m <= Uh)) {
						let t = ph[h], n = t & 1 ? U[t === Pm ? h - f : h] : R[t === Nm ? h - 1 : h];
						if (e >= (p[h] === 0 ? 0 : hm) + (n === Ne ? 0 : bm)) continue;
					}
				}
				let Be = 0;
				!v && !Ie && (Be = (re === 0 ? n === Nm ? D[c] === 1 && l >= i ? 0 : P >= i ? 1 : 2 : D[c] === 1 && l <= i ? 0 : N <= i ? 1 : 2 : n === Pm ? O[g] === 1 && u >= m ? 0 : M >= m ? 1 : 2 : O[g] === 1 && u <= m ? 0 : j <= m ? 1 : 2) * le);
				let Ve = Ie ? 0 : k[i] + A[m] + F + Be;
				if (Le + Ve > I) continue;
				if ((re === 0 ? V[X] : K[X]) !== 0) {
					let e = (re === 0 ? Ym : Xm)[X] !== r && ie.unrelCrowdDirty[X] === 0 ? ie.unrelCrowd[X] : this.#X(re, X, r);
					if (Z *= 1 + e, Le = J + (Z + Me + Fe), Le >= ze || Le + Ve > I) continue;
				}
				if (ye !== 0) {
					let e = d.vertexDirs[a];
					if (e !== 0) {
						let i = d.vertexStraightH[a], o = d.vertexStraightV[a], s = ye < 255 && ye === i + o, c = 1 << he, l;
						if (n === _ && (s || (e & c) === 0)) {
							let e = re === 0 ? o : i;
							l = e === 0 && ye < 255 ? 0 : Zm[a] === r ? this.#Z(a, n, re, r) : e;
						} else if ((e & c) === 0) l = 0;
						else if (s) be ||= (this.#R(t, a, _, -1, 0), !0), l = n === (_ + 3 & 3) ? kh : Ah;
						else {
							let e = Math.min(I - Ve, ze);
							l = this.#R(t, a, _, n, (e - Le) / (hm * Pe) + 1e-9);
						}
						if (n !== _ && !s && (l += xm * this.#ie(a, _, n)), l > 0 && (Le = J + (Z + Me + hm * Pe * l + Fe), Le >= ze || Le + Ve > I)) continue;
					}
				}
				if (te && !me) {
					let r = this.#ne(t, a, _, n, Ie ? h : -1, e);
					if (r > 0 && (Le += hm * Sm * Pe * r, Le >= ze || Le + Ve > I)) continue;
				}
				Ie && Le + 1e-6 < I && (I = Le + 1e-6);
				let He = Le + Ve;
				S[Re] = w, b[Re] = Le, x[Re] = t;
				let Ue = Re << 2;
				Y[Ue] = Ee, Y[Ue + 1] = De, Y[Ue + 2] = Oe, Y[Ue + 3] = ke, ne[Re] = Ae, (fh[h] !== r || Le < mh[h]) && (fh[h] = r, mh[h] = Le, ph[h] = n), ue + 1 >= pe && (Zh(), de = Dh, fe = Oh, pe = de.length);
				let We = ++ue, Ge = We >> 1, Ke = de[Ge];
				for (; Ke > He;) de[We] = Ke, fe[We] = fe[Ge], We = Ge, Ge = We >> 1, Ke = de[Ge];
				de[We] = He, fe[We] = Re;
			}
		}
		return -1;
	}
}, lg = 10, ug = 18, dg = 4, fg = 96, pg = 18, mg = 3.5, hg = .5, gg = 6, _g = [
	1,
	.875,
	.75,
	.625,
	.5,
	.41
], vg = 4, yg = 15, bg = [7, 1], xg = 2;
function Sg(e, t, n) {
	let r = t ? e.td : -e.td;
	return n ? r === -1 ? "top" : void 0 : r === 1 ? "right" : "left";
}
function Cg(e, t, n, r) {
	let i = (t ? e.station.x : e.station.y) + 2, a = (t ? e.station.x + e.station.width : e.station.y + e.station.height) - 2, o = r.get(e);
	if (!o) return [i, a];
	let s = (i + a) / 2;
	return n === "top" ? [Math.max(i, s - o[0]), Math.min(a, s + o[1])] : [Math.max(i, s - o[n === "left" ? 2 : 3]), a];
}
var wg = (e, t) => e < 0 || e === t ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Tg(e, t, n, r, i) {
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
	let p = (e, t, n) => t >= 0 && t < n.length ? $p(e, n[t], i) : -1, m = e[d], h = $p(e[d - 1], m, i), g = wg(p(m, d + 1, e), h) - wg(p(m, f + s, t), h), _ = e[l], v = $p(e[l + 1], _, i), y = wg(p(_, u - s, t), v) - wg(p(_, l - 1, e), v), b = Math.sign(g), x = Math.sign(y), S = b !== 0 && x !== 0 && b !== x ? b * .1 : b && x ? b * 2 : b || x || -1;
	return {
		lo: l,
		hi: d,
		left: S
	};
}
function Eg(e, t, n, r) {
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
	return i && a > 40 ? a : void 0;
}
function Dg(e, t, n, r) {
	for (let i of r) {
		let r = i.station.x + i.station.width / 2, a = i.station.y + i.station.height / 2;
		if (t && Math.abs(n - r) < 1 && e.some((e) => e.lo < a - .5 && Math.abs(e.hi - a) < 1)) return "negative";
		if (!t && Math.abs(n - a) < 1 && e.some((e) => e.hi > r + .5 && Math.abs(e.lo - r) < 1)) return "positive";
	}
}
function Og(e, t) {
	for (let n of e.st) {
		let e = n.e;
		if (e) for (let n of t.st) {
			let t = n.e;
			if (t && (e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to)) return !0;
		}
	}
	return !1;
}
function kg(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i], o = i * n;
		for (let s = 0; s < n; s++) {
			let c = t[o + s];
			if (i === s || c === 0 || Math.abs(c) >= hg) continue;
			let l = e[s];
			if (Og(a, l)) continue;
			let u = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === s || !Og(e[r], l)) continue;
				let n = t[o + r];
				Math.abs(n) >= hg && (u += Math.sign(n));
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
function Ag(e, t) {
	for (let [n, r] of [[e.st, t.st], [t.st, e.st]]) for (let e of n) {
		let t = e.e;
		if (t) for (let n of [!0, !1]) {
			if (n ? !e.ae : !(e.as && t.bothWays)) continue;
			let i = n ? t.to : t.from, a = e.td === 1 === n ? e.hi : e.lo;
			for (let o of r) {
				let r = o.e;
				if (r && o.as && !r.bothWays && r.style === t.style && r.from === i && o.r !== e.r && r.to !== (n ? t.from : t.to) && Math.abs((o.td === 1 ? o.lo : o.hi) - a) <= 40) return !0;
			}
		}
	}
	return !1;
}
function jg(e, t) {
	for (let n of e.st) {
		let e = n.e;
		if (e && n.pt) for (let r of t.st) {
			let t = r.e;
			if (t && r.pt && r.r !== n.r) for (let i of [!0, !1]) {
				if (i ? !n.ae : !n.as) continue;
				let a = i ? e.to : e.from, o = n.td === 1 === i ? n.hi : n.lo, s = i || !!e.bothWays;
				for (let e of [!0, !1]) {
					if ((e ? !r.ae : !r.as) || (e ? t.to : t.from) !== a || !s && !(e || t.bothWays)) continue;
					let n = r.td === 1 === e ? r.hi : r.lo;
					if (Math.abs(n - o) <= 40) return !0;
				}
			}
		}
	}
	return !1;
}
function Mg(e, t) {
	return !(e.al && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.ah && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.al && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.ah && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function Ng(e) {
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
function Pg(e, t, n, r, i, a) {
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
		let r = +(n.style === "dashed"), i = E_(n, !1), a = E_(n, !0);
		if (i !== "none") {
			let e = +(i === "in");
			c((n.from * 2 + e) * 2 + r, n.from, e, t);
		}
		if (a !== "none" && !e[t].no && (n.to !== n.from || a !== i)) {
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
		return !!s && !!c && a.r !== o.r && !(s.from === c.from && s.to === c.to || s.from === c.to && s.to === c.from) && u(a, s, r, i) === u(o, c, r, i) && Mg(a, o);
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
				if (Math.abs(a) < hg) continue;
				let o = i(n, r);
				if (Math.abs(o) >= hg && Math.sign(a) !== Math.sign(o)) return !0;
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
		let a = (t, n) => Math.max(e[t].lo, e[n].lo) - Math.min(e[t].hi, e[n].hi) >= ug, s = (e, n) => t[e].some((t) => t.is.includes(n) && d(e, n, t.h, t.rr)), c = (e, t, i) => n.has((e * r + t) * 2 + +(i === "dashed")), u = (t, n) => {
			let r = e[t], i = e[n], a = r.e, o = i.e;
			return !!a?.style && !!o && a.style === o.style && r.td === i.td && c(a.from, o.to, a.style) && c(o.from, a.to, a.style) && Mg(r, i);
		}, m = (t, n) => {
			let r = e[t], i = e[n], a = r.td === 1 ? r.lo < i.lo : r.hi > i.hi, o = (a ? r : i).e, s = (a ? i : r).e;
			return !!o?.style && !!s && (o.from === s.from || o.to === s.to || c(o.from, s.to, o.style));
		}, h = (e, t, n) => {
			for (let r = 0; r < o; r++) {
				if (n.has(r)) continue;
				let a = i(e, r);
				if (Math.abs(a) < hg) continue;
				let o = i(t, r);
				if (Math.abs(o) >= hg && Math.sign(a) !== Math.sign(o)) return !0;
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
				if (!v.every((t) => e[t].td === y) || h(r, i, new Set(v))) continue;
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
		v.push(Ng(t.map((t) => {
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
var Fg = /* @__PURE__ */ new Float64Array(256);
function Ig(e, t, n, r, i, a, o, s, c, l, u) {
	let { up: d, fx: f } = e, p = (m, h = 3) => {
		let g = m.length;
		if (g < 2) return;
		for (let e = 0; e < g; e++) m[e].gi = e;
		let _ = g * g;
		Fg.length < _ && (Fg = new Float64Array(Math.max(_, Fg.length * 2)));
		let v = Fg;
		v.fill(9, 0, _);
		let y = (e, n) => {
			if (e === n) return 0;
			let r = e * g + n, i = v[r];
			return i === 9 && (i = t(m[e], m[n], d), v[r] = i, v[n * g + e] = i === 0 ? 0 : -i), i;
		}, b = Pg(m, n, i, a, y, c);
		for (let e of b) if (e.st.length > 1) for (let t of e.st) t.sh = !0;
		let x = b.length;
		if (x < 2) return;
		let S = new Float64Array(x * x);
		for (let e = 0; e < x; e++) {
			let t = b[e].st;
			for (let n = e + 1; n < x; n++) {
				let r = 0, i = 0, a = 0, o = 0;
				for (let e of t) for (let t of b[n].st) {
					let n = y(e.gi, t.gi);
					n !== 0 && (Math.abs(n) >= hg ? (r += n, i++) : (a += n, o++));
				}
				let s = i > 0 && r !== 0 ? r : o > 0 ? a / o : 0;
				S[e * x + n] = s, S[n * x + e] = s === 0 ? 0 : -s;
			}
		}
		kg(b, S, x);
		let C = Array.from({ length: x }, (e, t) => t), w = [];
		for (; C.length > 0;) {
			let e = 0, t = -1, n = 1e400, r = 1e400;
			for (let i = 0; i < C.length; i++) {
				let a = C[i], o = a * x, s = 0, c = 0;
				for (let e of C) {
					if (a === e) continue;
					let t = S[o + e];
					t > 0 && (s += t), c += t;
				}
				let l = b[a], u = t >= 0 ? b[t] : void 0;
				(s < n - 1e-9 || Math.abs(s - n) <= 1e-9 && (c < r - 1e-9 || Math.abs(c - r) <= 1e-9 && u && (l.ln - u.ln || l.lo - u.lo) < 0)) && (e = i, t = a, n = s, r = c);
			}
			C.splice(e, 1), w.push(t);
		}
		for (let e = 0; e < x; e++) {
			let e = !1;
			for (let t = 0; t + 1 < x; t++) {
				let n = w[t], r = w[t + 1];
				S[n * x + r] > 1e-9 && (w[t] = r, w[t + 1] = n, e = !0);
			}
			if (!e) break;
		}
		let T = w.map((e) => b[e]), E = new Float64Array(x), D = 0, O = !1, k = !1, A = !1;
		for (let e = 0; e < x; e++) {
			let t = T[e];
			t.pt && (O = !0);
			let n = 0;
			for (let r = 0; r < e; r++) {
				let e = T[r];
				if (Math.min(t.hi, e.hi) - Math.max(t.lo, e.lo) > -.5) {
					let i = h === 0 || !t.pt || !e.pt ? 1 : h !== 2 && Ag(t, e) ? 2 : h !== 1 && jg(t, e) ? vp : 1;
					i > 1 && E[r] + i > n && (k = !0), i === 2 && E[r] + i > n && (A = !0), n = Math.max(n, E[r] + i);
				}
			}
			E[e] = n, n > D && (D = n);
		}
		if (D === 0) return;
		let j = r.length > 0 ? Dg(m, d, f, r) : void 0, M = j && D * 4.1 <= 20 ? j : void 0, N = O && !M ? Eg(m, d, f, n) : void 0, P = N === void 0 ? 0 : Math.min(fg, N), F = 20;
		if (M === "negative" && l.size > 0) for (let e of r) Math.abs(f - (e.station.x + e.station.width / 2)) < 1 && (F = Math.min(F, l.get(e)?.[0] ?? F));
		let I = M ? Math.min(F, Math.max(pg, D * dg)) : N === void 0 ? O ? Math.min(40, Math.max(28, D * (A ? yp : dg))) : Math.max(30, D * dg) : Math.min(P, Math.max(Math.min(76, P), D * dg)), L = Math.min(lg, I / D), R = 0, z = M !== void 0 && L >= 8.5;
		if (!M) {
			let t = {
				min: -I,
				max: I
			}, r = Math.max(I, D * lg), i = {
				min: -r,
				max: r
			}, a = {
				min: -r,
				max: r
			}, c = {
				min: -1e400,
				max: 1e400
			}, p = {
				min: -1e400,
				max: 1e400
			}, h = 1e400, g = -1e400;
			for (let e of m) e.lo < h && (h = e.lo), e.hi > g && (g = e.hi);
			h += 1, --g;
			let _ = (e, t, n, r = n) => {
				let i = d ? t.y : t.x, a = i + (d ? t.height : t.width);
				if (g <= i || h >= a) return;
				let o = d ? t.x : t.y, s = o + (d ? t.width : t.height);
				s <= f ? e.min = Math.max(e.min, s + (d ? n : r) - f) : o >= f && (e.max = Math.min(e.max, o - n - f));
			};
			for (let e of n) if (!e.groupBorder) {
				if (_(t, e.area, _p, kp), _(p, e.area, 0), e.labelArea && (_(t, e.labelArea, _p, kp), _(p, e.labelArea, 0)), _(i, e.station, 2), e.labelArea && _(i, e.labelArea, 2, kp), !d && g > e.area.x && h < e.area.x + e.area.width) {
					let t = e.area.y + e.area.height;
					t <= f && (i.min = Math.max(i.min, t + kp - f));
				}
				_(a, e.station, 2), e.labelArea && _(a, e.labelArea, 2);
			}
			let v = (e) => {
				e < f ? (t.min = Math.max(t.min, e + 5 - f), i.min = Math.max(i.min, e + 2 - f), c.min = Math.max(c.min, e - f)) : e > f && (t.max = Math.min(t.max, e - 5 - f), i.max = Math.min(i.max, e - 2 - f), c.max = Math.min(c.max, e - f));
			};
			for (let { rect: e } of o) {
				let t = d ? e.y : e.x;
				if (g <= t || h >= t + (d ? e.height : e.width)) continue;
				let n = d ? e.x : e.y;
				v(n), v(n + (d ? e.width : e.height));
			}
			for (let e of s) _(t, e, 2), _(i, e, 2), _(a, e, 2), _(p, e, 0);
			if (O && N === void 0) {
				let e = (e, n, r) => {
					if (!e || e.groupBorder) return;
					if (d) {
						let t = e.station.y + e.station.height / 2;
						if (Math.abs(n.lo - t) < 1 && n.hi > t + .5) return;
					}
					let [o, s] = Cg(e, d, Sg(n, r, d) ?? "top", l);
					if (f >= (d ? e.station.x : e.station.y) + 1 && f <= (d ? e.station.x + e.station.width : e.station.y + e.station.height) - 1) for (let e of [
						t,
						i,
						a
					]) e.min = Math.max(e.min, o - f), e.max = Math.min(e.max, s - f);
				};
				for (let t of m) t.pt && t.e && (t.as && e(n[t.e.from], t, !0), t.ae && e(n[t.e.to], t, !1));
			}
			let y = (e) => e.max - e.min >= D * gp, b = (e) => e.max - e.min >= D * (mg + .05), x = b(t), S = x && y(t) && L >= 4.1;
			z = S && Math.min(L, (t.max - t.min) / D) >= 8.5;
			let C = !S && y(i), w = S ? t : C ? i : x ? t : b(a) ? a : void 0;
			if (w) {
				let n = (w.max - w.min) / D;
				L = C ? gp : Math.max(mg, Math.min(L, n));
				let r = D * L / 2;
				if (C && t.min <= t.max) {
					let e = -r < t.min ? t.min + r : r > t.max ? t.max - r : 0, n = 2 * r > t.max - t.min ? (t.min + t.max) / 2 : e;
					R = Math.min(w.max - r, Math.max(w.min + r, n));
				} else -r < w.min ? R = w.min + r : r > w.max && (R = w.max - r);
				if (S && !O && (R - r < c.min + t_ || R + r > c.max - t_)) for (let n of [lg, r_]) {
					let i = Math.max(t.min, c.min + n, p.min + n), a = Math.min(t.max, c.max - n, p.max - n);
					if (a - i < 2 * r - .01) continue;
					let o = Math.min(a - r, Math.max(i + r, R)), s = f + Math.min(R, o) - r - 2 * lg, l = f + Math.max(R, o) + r + 2 * lg;
					u.some((t) => t !== e && t.up === d && t.fx > s && t.fx < l && t.st.some((e) => e.hi > h && e.lo < g)) || (R = o);
					break;
				}
			}
		}
		if (k && !z) p(m, h - 1);
		else for (let e = 0; e < x; e++) {
			let t = E[e], n = M === "negative" ? (t - D) * L : M === "positive" ? t * L : (t - D / 2) * L + R;
			for (let t of T[e].st) t.o = n, t.sh = !0;
		}
	};
	if (e.st.length < 2) return;
	e.st.sort((e, t) => e.lo - t.lo);
	let m = [], h = -1e400;
	for (let t of e.st) t.lo < h - .5 ? m.push(t) : (m.length >= 2 && p(m), m = [t]), t.hi > h && (h = t.hi);
	m.length >= 2 && p(m);
}
function Lg(e, t) {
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
function Rg(e, t, n, r) {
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
var zg = (e) => e.lo + (e.a0?.o ?? 0), Bg = (e) => e.hi + (e.a1?.o ?? 0);
function Vg(e, t) {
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
			lo: zg(t),
			hi: Bg(t)
		});
		if (e) for (let t of e.values()) {
			let e = 1e400, i = -1e400, a = /* @__PURE__ */ new Set();
			for (let n of t) e = Math.min(e, zg(n)), i = Math.max(i, Bg(n)), a.add(n.r);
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
var Hg = (e) => e.st.some((e) => e.pt);
function Ug(e, t) {
	if (!e.rs && !t.rs) return e.r === t.r;
	if (!e.rs) return t.rs.has(e.r);
	if (!t.rs) return e.rs.has(t.r);
	for (let n of e.rs) if (t.rs.has(n)) return !0;
	return !1;
}
function Wg(e, t, n, r, i, a) {
	let o = -1e400, s = 1e400, c = e.lo + 1, l = e.hi - 1, u = (e) => {
		let r = n ? e.y : e.x;
		if (l <= r || c >= r + (n ? e.height : e.width)) return;
		let i = n ? e.x : e.y, a = i + (n ? e.width : e.height);
		a <= t ? o = Math.max(o, Math.min(t, a + 2)) : i >= t && (s = Math.min(s, Math.max(t, i - 2)));
	};
	for (let e of r) e.groupBorder || (u(e.station), e.labelArea && u(e.labelArea));
	for (let e of i) u(e);
	for (let i of e.st) if (i.pt && i.e) for (let e of [!0, !1]) {
		if (e ? !i.as : !i.ae) continue;
		let c = r[e ? i.e.from : i.e.to];
		if (!c || c.groupBorder) continue;
		if (n) {
			let e = c.station.y + c.station.height / 2;
			if (Math.abs(i.lo - e) < 1 && i.hi > e + .5) continue;
		}
		let [l, u] = Cg(c, n, Sg(i, e, n) ?? "top", a);
		o = Math.max(o, Math.min(t, l)), s = Math.min(s, Math.max(t, u));
	}
	return [o, s];
}
function Gg(e, t, n, r) {
	let i = (e, t, n, r) => {
		let i = 0;
		for (let a of e.st) for (let e of n.st) i += Rg(a, t, e, r);
		return Math.sign(i);
	};
	for (let a of [!1, !0]) {
		let o = Vg(e, a), s = o.length;
		if (s < 2) continue;
		let c = (e) => e.fx + e.st[0].o, l = (e, t) => Hg(e) && Hg(t) && jg(e, t) ? 14 : lg, u = new Int32Array(s), d = (e) => {
			let t = e;
			for (; u[t] !== t;) t = u[t];
			return u[e] = t, t;
		};
		for (let e = 0; e < vg; e++) {
			o.sort((e, t) => c(e) - c(t) || e.fx - t.fx || e.lo - t.lo);
			for (let e = 0; e < s; e++) u[e] = e;
			let e = [];
			for (let t = 0; t < s; t++) {
				let n = o[t], r = c(n);
				for (let i = t + 1; i < s; i++) {
					let a = o[i], s = c(a) - r;
					if (s > 14.01) break;
					if (Math.min(n.hi, a.hi) - Math.max(n.lo, a.lo) <= gg || Ug(n, a)) continue;
					let f = l(n, a);
					s > f + .01 || (u[d(i)] = d(t), n.fx !== a.fx && s < f - .01 && e.push(t));
				}
			}
			if (e.length === 0) break;
			let f = new Set(e.map(d)), p = /* @__PURE__ */ new Map();
			for (let e = 0; e < s; e++) {
				let t = d(e);
				if (!f.has(t)) continue;
				let n = p.get(t);
				n ? n.push(e) : p.set(t, [e]);
			}
			for (let e of p.values()) {
				let s = /* @__PURE__ */ new Map(), u = (e) => {
					let i = s.get(e);
					if (!i) {
						let l = o[e];
						i = Wg(l, c(l), a, t, n, r), s.set(e, i);
					}
					return i;
				};
				for (let t = 0; t < e.length; t++) {
					let t = !1;
					for (let n = 1; n < e.length; n++) {
						let r = e[n], a = o[r], s = -1;
						for (let t = n - 1; t >= 0; t--) {
							let n = o[e[t]];
							if (n.fx === a.fx || u(r)[0] > u(e[t])[1] - 4.1) break;
							let l = i(n, c(n), a, c(a));
							if (l < 0) break;
							l > 0 && (s = t);
						}
						s >= 0 && (e.splice(n, 1), e.splice(s, 0, r), t = !0);
					}
					if (!t) break;
				}
				let d = e.map((e) => c(o[e])), f = e.slice(0, -1).map((t, n) => {
					let r = o[t], i = o[e[n + 1]];
					return r.fx === i.fx ? d[n + 1] - d[n] : l(r, i);
				}), p = e.map(u), m = Lg(d, f), h = m;
				for (let e of _g) {
					let t = f.map((t) => Math.max(Math.min(t, gp), t * e)), n = m.map((e, t) => {
						let [n, r] = p[t];
						return Math.min(r, Math.max(n, e));
					});
					for (let e = 1; e < n.length; e++) {
						let r = n[e - 1] + t[e - 1];
						n[e] = Math.min(p[e][1], Math.max(n[e], r));
					}
					for (let e = n.length - 2; e >= 0; e--) {
						let r = n[e + 1] - t[e];
						n[e] = Math.max(p[e][0], Math.min(n[e], r));
					}
					if (n.every((e, r) => r === 0 || e - n[r - 1] >= t[r - 1] - .01)) {
						h = n;
						break;
					}
				}
				h.forEach((t, n) => {
					let r = o[e[n]], i = t - r.fx;
					for (let e of r.st) e.o = i, e.sh = !0;
				});
			}
		}
	}
}
var Kg = 300, qg = 2 * lg, Jg = 40, Yg = 20, Xg = ug, Zg = 24, Qg = 20, $g = 10, e_ = .5, t_ = 6, n_ = 30, r_ = 8, i_ = 8, a_ = 12, o_ = 6, s_ = a_ + 30, c_ = [[
	0,
	0,
	0
]];
function l_(e, t, n, r) {
	let i = [];
	for (let [e, n] of t.entries()) n.groupBorder || (i.push([
		n.area,
		i_,
		"solid",
		e
	]), n.labelArea && i.push([
		n.labelArea,
		i_,
		"solid",
		e
	]));
	for (let e of r) i.push([
		e,
		o_,
		"solid"
	]);
	for (let e of n) i.push([
		e.rect,
		a_,
		"zone"
	]);
	i.push([
		Fu(i.map((e) => e[0]), s_, 0),
		0,
		"box"
	]);
	let a = (e) => e.fx + e.st[0].o, o = (e) => [Math.min(...e.st.map((e) => e.lo + (e.a0?.o ?? 0))), Math.max(...e.st.map((e) => e.hi + (e.a1?.o ?? 0)))], s = (e) => e.st.some((e) => e.pt), c = (e) => e.st.flatMap((e) => [...e.e && e.as ? [e.e.from] : [], ...e.e && e.ae ? [e.e.to] : []]), l = (e) => e.st[0].e?.style, u = (e, t) => e.st.some((e) => e.a0 !== void 0 && Math.abs(e.lo + e.a0.o - t) <= .5 || e.a1 !== void 0 && Math.abs(e.hi + e.a1.o - t) <= .5), d = (e, t, n) => {
		if (n >= Kg) return !0;
		let r = Math.max(e.span[0], t.span[0]), i = r + n;
		return n > 0 && u(e.item, r) && u(t.item, r) && u(e.item, i) && u(t.item, i);
	}, f = (e, t) => {
		let n = 0;
		for (let r of e.st) for (let e of t.st) {
			let t = r.lo + (r.a0?.o ?? 0), i = r.hi + (r.a1?.o ?? 0), a = e.lo + (e.a0?.o ?? 0), o = e.hi + (e.a1?.o ?? 0), s = Math.max(t, a), c = Math.min(i, o);
			if (c - s <= gg) continue;
			let l = t < s - .5, u = i > c + .5, d = a < s - .5, f = o > c + .5;
			l !== u && d !== l && f !== u && (n = Math.max(n, c - s));
		}
		return n;
	};
	for (let r of [!1, !0]) {
		let u = Vg(e, r).map((e) => ({
			item: e,
			span: o(e)
		})).sort((e, t) => a(e.item) - a(t.item)), p = e.flatMap((e) => e.up === r ? [] : e.st.map((t) => ({
			t,
			pos: e.fx + t.o
		}))).sort((e, t) => e.pos - t.pos), m = new Map(p.map(({ t: e, pos: t }) => [e, t])), h = (e) => {
			let t = 0, n = p.length;
			for (; t < n;) {
				let r = t + n >> 1;
				p[r].pos < e ? t = r + 1 : n = r;
			}
			return t;
		}, g = i.reduce((e, t) => Math.max(t[1], e), 0), _ = i.map(([e, t, n, i]) => {
			let a = r ? e.y : e.x, o = a + (r ? e.height : e.width), s = r ? e.x : e.y, c = s + (r ? e.width : e.height);
			return {
				r: e,
				clear: t,
				zone: n === "zone",
				solid: n === "solid",
				k: i,
				a0: a,
				a1: o,
				b0: s,
				b1: c
			};
		}).sort((e, t) => e.a0 - t.a0), v = (e, n, i = !1, o) => {
			let s = o !== void 0, { item: l, span: [f, v] } = e, y = a(l), b = (e) => n * (e - y), x = (e) => {
				let t = b(e.lo + (e.a0?.o ?? 0)), n = b(e.hi + (e.a1?.o ?? 0));
				return t <= n ? [t, n] : [n, t];
			}, S = (e, n) => l.st.some((r) => [r.a0, r.a1].some((i) => {
				if (!i || !r.e || b(f_(i, r)) <= n) return !1;
				let a = t[i === r.a0 == (r.td === 1) ? r.e.from : r.e.to].station, o = a.x + a.width / 2, s = a.y + a.height / 2;
				return o > e.x && o < e.x + e.width && s > e.y && s < e.y + e.height;
			})), C = 1e400, w = i ? c(l) : [];
			for (let e of w) {
				let { station: n, groupBorder: i } = t[e];
				if (i) {
					let e = r ? i.x : i.y, t = e + (r ? i.width : i.height);
					C = Math.min(C, b(l.fx) + $g), C = Math.min(C, Math.max(b(e), b(t)) - a_);
				} else {
					let e = r ? n.x + n.width / 2 : n.y + n.height / 2;
					C = Math.min(C, b(e) + $g);
				}
			}
			let T = [], E = c(l), D = v + g;
			for (let e = 0; e < _.length; e++) {
				let t = _[e];
				if (t.a0 > D) break;
				let { r: n, clear: r, zone: i, solid: a, k: c, a0: l, a1: u, b0: d, b1: p } = t;
				if (u < f - r || l > v + r) continue;
				let m = b(d), h = b(p);
				if (s && i && Math.abs(Math.max(m, h)) <= e_) continue;
				let g = s && i && Math.abs(Math.min(m, h)) <= e_ ? -1 : Math.min(m, h);
				if (a && g < 0 && Math.max(m, h) > 0 && Math.min(u, v) - Math.max(l, f) > .5 && !E.includes(c)) {
					C = Math.min(C, 0);
					continue;
				}
				let y = g < 0 ? Math.max(m, h) : g;
				i && g >= 0 && l <= f - r && u >= v + r && S(n, g + r) && (T.push(g), y = Math.max(m, h)), y >= 0 && (C = Math.min(C, i && o !== void 0 ? Math.max(y - r, (y - o) / 2) : y - r));
			}
			for (let e of l.st) for (let n of [e.a0, e.a1]) {
				if (!n?.pt || !e.e) continue;
				let i = n === e.a0 == (e.td === 1), a = (n === e.a0 ? e.lo : e.hi) + n.o, o = n.a0 === e ? n.hi : n.lo, s = g_(r ? {
					x: o,
					y: a
				} : {
					x: a,
					y: o
				}, r ? {
					x: y,
					y: a
				} : {
					x: a,
					y
				}, t[i ? e.e.from : e.e.to]), c = b(r ? s.x : s.y), l = i && !e.e.bothWays ? Xg : Zg;
				c > 0 && (C = Math.min(C, c - l));
			}
			for (let t of u) {
				let n = b(a(t.item)), r = Math.min(v, t.span[1]) - Math.max(f, t.span[0]);
				if (n > .01 && r > 0) {
					let i = s ? qg : Jg;
					C = Math.min(C, n - (d(e, t, r) ? i : lg)), w.length > 0 && c(t.item).some((e) => w.includes(e)) && (C = Math.min(C, n - 14));
				}
			}
			let O = v + .5;
			for (let e = h(f - .5); e < p.length; e++) {
				let { t, pos: n } = p[e];
				if (n > O) break;
				let r = b(t.lo + (t.a0?.o ?? 0)), i = b(t.hi + (t.a1?.o ?? 0)), a = Math.max(r, i), o = Math.min(r, i);
				s && a > .01 && Math.abs(o) <= e_ && !l.st.some((e) => e.a0 === t || e.a1 === t) && !(t.e && (t.as && E.includes(t.e.from) || t.ae && E.includes(t.e.to))) ? C = Math.min(C, 0) : a > .01 && (C = Math.min(C, (o < .01 ? a : o) - Xg));
			}
			for (let e of l.st) for (let t of [e.a0, e.a1]) {
				let n = t && m.get(t);
				if (!t || n === void 0 || b(f_(t, e)) >= 0) continue;
				let r = t.e?.style, i = [], a = h(n - .5);
				for (let e = a; e < p.length; e++) {
					let { t, pos: a } = p[e];
					if (a >= n + .5) break;
					t.e?.style === r && i.push(x(t));
				}
				let o = p_(i), s = n + qg;
				for (let e = h(n - qg); e < p.length; e++) {
					let { t, pos: i } = p[e];
					if (i >= s) break;
					let a = Math.abs(i - n);
					if (t.e?.style !== r || a < .5 || a >= qg || l.st.some((e) => e.a0 === t || e.a1 === t)) continue;
					let [c, u] = x(t);
					if (u <= 0) continue;
					let d = Qg - o.reduce((e, [t, n]) => e + m_(t, n, c, u), 0);
					if (d < 0) continue;
					let f = Math.max(0, c);
					for (let [e, t] of [...o.filter(([, e]) => e > f), [u, u]]) {
						let n = Math.min(e, u) - f;
						if (n > d) {
							C = Math.min(C, f + d);
							break;
						}
						if (d -= Math.max(0, n), f = Math.max(f, t), f >= u) break;
					}
				}
			}
			let k = [[
				0,
				Math.max(0, C),
				0
			]];
			for (let e of T) {
				let t = e - a_, n = e + a_;
				k = k.flatMap(([e, r, i]) => {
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
			return k[0]?.[0] === 0 ? k : [...c_, ...k];
		}, y = [];
		u.forEach((e, t) => {
			for (let n = t + 1; n < u.length; n++) {
				let t = u[n], r = a(t.item) - a(e.item);
				if (r >= qg) break;
				if (!(r <= .5 || l(e.item) !== l(t.item) || Ug(e.item, t.item))) {
					if (!s(e.item) || !s(t.item)) {
						let n = Math.min(e.span[1], t.span[1]) - Math.max(e.span[0], t.span[0]);
						d(e, t, n) && y.push([
							e,
							t,
							n,
							!1
						]);
					} else {
						let n = f(e.item, t.item);
						n > 0 && y.push([
							e,
							t,
							n,
							!0
						]);
					}
				}
			}
		}), y.sort((e, t) => t[2] - e[2]);
		for (let [e, t, , n] of y) {
			let [r, i] = a(e.item) <= a(t.item) ? [e, t] : [t, e], o = a(i.item) - a(r.item);
			if (o >= qg) continue;
			let c = Jg - o, [l, u] = d_(n || !s(r.item) ? v(r, -1, n) : c_, n || !s(i.item) ? v(i, 1, n) : c_, c);
			if (!(o + l + u < Yg)) {
				for (let e of r.item.st) e.o -= l;
				for (let e of i.item.st) e.o += u;
			}
		}
		if (n.length !== 0) for (let e of u) {
			let i = a(e.item), [o, c] = e.span, l, u;
			for (let { rect: e } of n) {
				let t = r ? e.y : e.x, n = t + (r ? e.height : e.width);
				if (Math.min(c, n) - Math.max(o, t) < n_) continue;
				let a = r ? e.x : e.y;
				for (let t of [a, a + (r ? e.width : e.height)]) Math.abs(i - t) < t_ && (l === void 0 || Math.abs(i - t) < Math.abs(i - l)) && (l = t, u = e);
			}
			if (l === void 0 || !u) continue;
			let d = s(e.item), f = lg - Math.abs(i - l), p = Math.abs(i - l) > e_ ? [Math.sign(i - l)] : (() => {
				let n = u_(e.item, l, r, t), i = r ? u.x + u.width / 2 : u.y + u.height / 2, a = n === 0 ? Math.sign(l - i) || 1 : n;
				return [a, -a];
			})();
			for (let t of p) {
				let n = v(e, t, d, Math.abs(i - l))[0][1], r = Math.min(f, n);
				if (!(Math.abs(i - l) + r < r_)) {
					for (let n of e.item.st) n.o += t * r;
					break;
				}
			}
		}
	}
}
function u_(e, t, n, r) {
	let i = 0, a = 0;
	for (let o of e.st) if (i += o.ln, o.e) for (let e of [o.e.from, o.e.to]) {
		let { station: i } = r[e], o = n ? i.x + i.width / 2 : i.y + i.height / 2;
		Math.abs(o - t) > 1 && (a += Math.sign(o - t));
	}
	return Math.sign(i) || Math.sign(a);
}
function d_(e, t, n) {
	let r = (e, [t, n]) => Math.min(Math.max(e, t), n), i = [0, 0], a;
	for (let o of e) for (let e of t) {
		let t = r(n - r(n / 2, e), o), s = r(n - t, e), c = t + s, l = [
			n - Math.min(c, n),
			o[2] + e[2],
			c,
			Math.abs(t - s)
		];
		(!a || h_(l, a)) && (i = [t, s], a = l);
	}
	return i;
}
function f_(e, t) {
	return e.a0 === t ? e.hi + (e.a1?.o ?? 0) : e.lo + (e.a0?.o ?? 0);
}
function p_(e) {
	let t = [];
	for (let [n, r] of [...e].sort((e, t) => e[0] - t[0])) {
		let e = t[t.length - 1];
		e && n <= e[1] ? e[1] = Math.max(e[1], r) : t.push([n, r]);
	}
	return t;
}
function m_(e, t, n, r) {
	return Math.max(0, Math.min(t, r) - Math.max(e, n));
}
function h_(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n] - t[n];
		if (r < -1e-9) return !0;
		if (r > 1e-9) return !1;
	}
	return !1;
}
function g_(e, t, n) {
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
function __(e) {
	let t = new Int32Array(e.length);
	for (let n = 1; n < e.length; n++) {
		let r = e[n - 1], i = e[n];
		t[n] = i - r < .2 && i.toFixed(1) === r.toFixed(1) ? t[n - 1] : n;
	}
	return t;
}
function v_(e, t, n, r, i, a, o, s) {
	let c = n[r], l = n[r + 1], u = c.x === l.x, d = u ? c.x : c.y, f = n[r - 1], p = n[r + 2], m = f ? u ? f.x : f.y : void 0, h = p ? u ? p.x : p.y : void 0, g = u ? c.y : c.x, _ = u ? l.y : l.x, v = g <= _, y = r === 0, b = r + 2 === n.length, x = y && !!t?.bothWays;
	return {
		r: e,
		e: t,
		lo: v ? g : _,
		hi: v ? _ : g,
		fx: i,
		k0: a,
		no: !1,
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
function y_(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n.a0 = n.td === 1 ? e[t - 1] : e[t + 1], n.a1 = n.td === 1 ? e[t + 1] : e[t - 1];
	}
}
function b_(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = (e, t, n, a, o) => {
		let s = r[e];
		if (!t || !s || s.groupBorder || s.station.width !== s.station.height) return;
		let c = a.x === o.x, l = Sg(t, !(n & 1), c);
		if (!l) return;
		let u = i.get(s);
		u || (u = {
			top: [],
			left: [],
			right: []
		}, i.set(s, u));
		let d = c ? s.station.x + s.station.width / 2 : s.station.y + s.station.height / 2;
		u[l].push([
			(c ? a.x : a.y) + t.o - d,
			t.e?.style,
			n
		]);
	};
	return e.forEach((e, r) => {
		let i = n[r], o = t[r], s = e.length - 1;
		!i || o.length === 0 || s < 1 || (a(i.from, o[0], 2 * r, e[0], e[1]), a(i.to, o[o.length - 1], 2 * r + 1, e[s], e[s - 1]));
	}), i;
}
function x_(e, t) {
	let n = (e.station.width / 2) ** 2, r = [[0, 0], [0, 0]];
	for (let [e, i] of t.top) for (let a of [0, 1]) {
		let o = a === 0 ? -e : e;
		if (!(o <= 0)) for (let [e, s] of a === 0 ? t.left : t.right) {
			let t = -e;
			t <= 0 || s !== i || o * o + t * t <= n || (r[a][0] = Math.max(r[a][0], o), r[a][1] = Math.max(r[a][1], t));
		}
	}
	return r;
}
function S_(e, t) {
	if (!e || !t) return !1;
	for (let n of [
		"top",
		"left",
		"right"
	]) {
		let r = new Map(e[n].map(([e, , t]) => [t, e])), i = t[n];
		for (let e = 0; e < i.length; e++) for (let t = e + 1; t < i.length; t++) {
			let [n, , a] = i[e], [o, , s] = i[t], c = r.get(a), l = r.get(s);
			if (c !== void 0 && l !== void 0 && Math.abs(n - o) < Math.min(Math.abs(c - l), 14) - .01) return !0;
		}
	}
	return !1;
}
function C_(e, t, n, r, i, a, o, s, c, l) {
	let u = s.filter((e) => e.hasLoop && !e.groupBorder), d = s.length + 1, f = /* @__PURE__ */ new Set();
	for (let e of o.values()) {
		if (!e.style) continue;
		let t = +(e.style === "dashed");
		f.add((e.from * d + e.to) * 2 + t), e.bothWays && f.add((e.to * d + e.from) * 2 + t);
	}
	let p = 1, m = () => p++, h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Set(), v, y = (e) => {
		let { stage: t, top: n, side: r } = g.get(e), i = (e, n, r) => t[e] === 5 ? yg : t[e] === n || t[e] === n + 1 ? r - bg[t[e] - n] : 1e400;
		h.set(e, [
			i(0, 3, n[0]),
			i(1, 3, n[1]),
			i(0, 1, r[0]),
			i(1, 1, r[1])
		]);
	};
	for (let e = 0;; e++) {
		for (let e of i) Ig(e, a, s, u, f, d, c, l, m, h, i);
		Gg(i, s, l, h), l_(i, s, c, l);
		let o = b_(t, n, r, s);
		v ??= o;
		let p = !1, b = /* @__PURE__ */ new Set();
		for (let [t, n] of o) {
			let r = x_(t, n), i = g.get(t);
			if (_.has(t) && i) {
				let e = S_(v.get(t), n);
				for (let n of [0, 1]) i.stage[n] < 1 || i.stage[n] >= 6 || (e || r[n][0] !== 0) && (i.stage[n]++, i.stage[n] < 6 && b.add(t), p = !0);
				y(t);
			}
			if (e < xg) for (let e of [0, 1]) {
				if (r[e][0] === 0 || i && i.stage[e] !== 0) continue;
				i ??= {
					stage: [0, 0],
					top: [0, 0],
					side: [0, 0]
				}, g.set(t, i), i.stage[e] = 1;
				let n = (t.station.width / 2) ** 2;
				i.side[e] = Math.sqrt(Math.max(n - r[e][0] ** 2, 0)), i.top[e] = Math.sqrt(Math.max(n - r[e][1] ** 2, 0)), y(t), b.add(t), p = !0;
			}
		}
		if (_ = b, !p) break;
		for (let e of n) for (let t of e) t.o = 0, t.sh = !1, t.tk = 0;
	}
	let b = /* @__PURE__ */ new Map();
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
		l[0] = g_(l[0], l[1], s[a.from]), l[u] = g_(l[u], l[u - 1], s[a.to]), b.set(e[i], {
			points: l,
			shared: o.map((e) => e.sh)
		});
	}
	return b;
}
function w_(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let [e, t] of n.entries()) {
		if (!t?.style || t.bothWays) continue;
		let n = `${t.from}|${t.style}`, a = r.get(n);
		a ? a.push(e) : r.set(n, [e]);
		let o = `${t.to}|${t.style}`;
		i.set(o, (i.get(o) ?? 0) + 1);
	}
	let a = (e, t) => Math.min(e, t) * 2 + (Math.abs(e - t) === 1 ? 0 : 1);
	for (let o of r.values()) if (!(o.length < 2)) for (let r of o) {
		let s = n[r];
		if (i.get(`${s.to}|${s.style}`) < 2) continue;
		let c = /* @__PURE__ */ new Set();
		for (let t of o) {
			let i = e[t];
			if (t !== r && n[t].to !== s.to) for (let e = 1; e < i.length; e++) c.add(a(i[e - 1], i[e]));
		}
		let l = e[r], u = l.length - 1;
		for (; u > 0 && !c.has(a(l[u - 1], l[u]));) u--;
		let d = t[r];
		for (let e = 0; e + 1 < d.length; e++) d[e + 1].k0 < u && (d[e].no = !0);
	}
}
function T_(e, t, n, r, i = [], a = []) {
	let { xs: o, ys: s, W: c } = t, l = new Map(n.map((e) => [e.id, e])), u = __(o), d = __(s), f = Array(o.length), p = Array(s.length), m = [], h = [], g = [], _ = [], v = [], y = [];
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
			let n = x[t], o = x[t + 1], s = n.x === o.x, c = a[t], l = b[t], h = a[t + 1], g = b[t + 1], _ = v_(e, r, x, t, s ? c : l, i[t], s ? Math.min(l, g) : Math.min(c, h), s ? Math.max(l, g) : Math.max(c, h));
			S.push(_);
			let v = s ? u[c] : d[l], y = s ? f : p, C = y[v];
			C ? C.st.push(_) : (C = {
				up: s,
				fx: s ? n.x : n.y,
				st: [_]
			}, y[v] = C, m.push(C));
		}
		y_(S), v.push(S);
	}
	return w_(g, v, y), C_(h, _, v, y, m, (e, t, n) => {
		if (e.r === t.r || e.fx !== t.fx) return 0;
		let r = Math.max(e.li, t.li);
		if (r >= Math.min(e.xi, t.xi)) return 0;
		let i = e.r > t.r, a = i ? t : e, o = i ? e : t, s = a.td === 1 ? a.k0 + (r - a.li) : a.k0 + (a.xi - r - 1), l = o.td === 1 ? o.k0 + (r - o.li) : o.k0 + (o.xi - r - 1), { left: u } = Tg(g[a.r], g[o.r], s, l, c), d = (n ? a.td === -1 : a.td === 1) ? u : -u;
		return i ? -d : d;
	}, l, r, i, a);
}
// src/scene/route.ts
function E_(e, t) {
	return e.bothWays ? "none" : t ? "in" : "out";
}
var D_ = 3;
function O_(e, t) {
	let n = Cp(e[t.from]), r = Cp(e[t.to]);
	return Math.abs(n.x - r.x) + Math.abs(n.y - r.y);
}
function k_(e, t, n, r) {
	let i = Qp(e, t, n, r, !0), a = new cg(i, e, t.length, r), o = r.map((t) => O_(e, t)), s = [...r.keys()].sort((e, t) => o[e] - o[t]), c = /* @__PURE__ */ new Map();
	for (let e of s) {
		let t = a.find(e);
		t && (a.put(e, t), c.set(e, t));
	}
	let l = !0;
	for (let e = 0; l && e < D_; e++) {
		l = !1;
		for (let [e, t] of c) {
			a.take(e, t);
			let n = a.find(e, t);
			a.put(e, n ?? t), n && (c.set(e, n), l = !0);
		}
	}
	let u = () => T_(new Map([...c].map(([e, t]) => [r[e].id, t])), i, r, e, t, n), d = u(), f = new Map(r.map((e, t) => [e.id, t]));
	for (let e = Qf(A_(d, r)); e.length > 0;) {
		let t = /* @__PURE__ */ new Set(), n, o = e;
		for (let { first: s, later: l, line: d, firstLine: p } of e) {
			for (let e of [l, s]) {
				let l = e === s && p ? p : d, m = l.axis === "h", h = f.get(e.id), g = c.get(h);
				if (!g) continue;
				let _ = {
					level: m,
					line: j_(i, g, m, l.at)
				}, v = `${h} ${m} ${_.line}`;
				if (_.line < 0 || t.has(v)) continue;
				t.add(v), a.take(h, g), a.close(h, _);
				let y = a.find(h);
				if (a.open(h, _), a.put(h, g), !y) continue;
				c.set(h, y);
				let b = u();
				c.set(h, g);
				let x = Qf(A_(b, r));
				if (!(x.length >= o.length) && (n = {
					i: h,
					way: y,
					close: _,
					rails: b
				}, o = x, o.length === 0)) break;
			}
			if (o.length === 0) break;
		}
		if (!n) break;
		a.take(n.i, c.get(n.i)), a.close(n.i, n.close), a.put(n.i, n.way), c.set(n.i, n.way), d = n.rails, e = o;
	}
	return d;
}
function A_(e, t) {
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
function j_(e, t, n, r) {
	let { W: i } = e, a = n ? e.ys : e.xs, o = (e) => Math.abs(a[e] - r), s = -1;
	for (let e = 1; e < t.length; e++) {
		let r = t[e];
		if (n !== (Math.abs(r - t[e - 1]) === 1)) continue;
		let a = n ? Math.floor(r / i) : r % i;
		(s < 0 || o(a) < o(s)) && (s = a);
	}
	return s;
}
// src/scene/rails.ts
function M_(e, t) {
	let n = e.icon ? Tn(e.rect, e.icon) : e.rect, r = t.icon ? Tn(t.rect, t.icon) : t.rect, i = {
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
var N_, P_;
function F_(e) {
	P_ = e;
}
function I_(e) {
	let t = 0x811c9dc5, n = 0x9747b28c;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 0x5bd1e995);
	}
	return `${(t >>> 0).toString(36)}.${(n >>> 0).toString(36)}`;
}
var L_ = /* @__PURE__ */ new WeakMap();
function R_(e) {
	let t = L_.get(e);
	if (t) return t;
	let n = Yt(e), r = Bt(e.groups), i = Bt(e.nodes), a = new Map(e.nodes.map((e) => [e.id, e])), o = Xt(e), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = (e, t, n) => {
		let r = e.get(t);
		n && (!r || n.length > r.length) && e.set(t, n);
	};
	for (let t of e.steps) if (o.size > 0) {
		for (let e of t.statics) e.from === e.to && (l(s, e.from, e.label), l(c, e.from, e.label));
		for (let e of t.animations) e.from === e.to && l(c, e.from, e.label);
	}
	let u = /* @__PURE__ */ new Map();
	for (let t of e.groups) u.set(t.id, Wt(r, r.get(t.id)).length);
	return t = {
		c: n,
		gp: r,
		np: i,
		dn: a,
		lp: o,
		ll: s,
		la: c,
		gd: u
	}, L_.set(e, t), t;
}
function z_(e) {
	return R_(e).c;
}
function B_(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function V_(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${B_(e.station)}|${B_(e.area)}|${B_(e.labelArea)}|${+!!e.hasLoop}|${B_(e.badge)}|${B_(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${B_(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(B_),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function H_(...e) {
	let t = V_(...e), n = P_;
	n && (P_ = void 0);
	let r = n ? I_(t) : "";
	if (N_?.key !== t) {
		let i = n?.[r];
		N_ = {
			key: t,
			found: i ? new Map(Object.entries(i).map(([e, [t, n]]) => [e, {
				points: Array.from({ length: t.length / 2 }, (e, n) => ({
					x: t[2 * n],
					y: t[2 * n + 1]
				})),
				shared: [...n].map((e) => e === "1")
			}])) : k_(...e)
		};
	}
	return N_.found;
}
function U_(e, t, n, r) {
	let i = R_(e), a = new Map(n.map((e, t) => [e.id, t])), o = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [{
			id: e.id,
			rect: n
		}] : [];
	}), s = new Map(o.map((e, t) => [e.id, t])), c = new Map(o.map((e) => [e.id, e.rect])), { gp: l, np: u, dn: d, lp: f } = i, p = [];
	for (let e of r) for (let t of [e.from, e.to]) {
		if (a.has(t)) continue;
		let e = c.get(t);
		e && (a.set(t, n.length + p.length), p.push({
			id: t,
			rect: e
		}));
	}
	let m = /* @__PURE__ */ new Map(), h = (e) => {
		let t = m.get(e);
		if (t) return t;
		let n = c.has(e) ? l.get(e) : u.get(e);
		return t = Wt(l, n).flatMap((e) => s.get(e) ?? []), m.set(e, t), t;
	}, g = [], _ = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = a.get(e.from), r = a.get(e.to);
		if (n === void 0 || r === void 0) return;
		let i = `c${t}`, o = Kt(e.from, e.to), s = h(e.from), c = h(e.to), l = new Set(c), u = s.find((e) => l.has(e)), d = u === void 0 ? /* @__PURE__ */ new Set([...s, ...c]) : /* @__PURE__ */ new Set([...s.slice(0, s.indexOf(u) + 1), ...c.slice(0, c.indexOf(u) + 1)]);
		g.push({
			id: i,
			from: n,
			to: r,
			home: d,
			contained: u !== void 0,
			bothWays: e.direction === "bidirectional",
			style: e.style
		}), _.set(o, {
			conn: e,
			id: i
		});
	});
	let v = td(e, t), y = af(new Set([...f].filter((e) => c.has(e))), c, l, n, v, i.la), b = f.size > 0 ? sf(f, n, a, c, y) : [], x = [];
	for (let [e, t] of i.ll) {
		let r = n[a.get(e) ?? -1];
		r && x.push(sd(t, nf(pd(Tn(r.rect, r.icon), 0))));
	}
	for (let [e, t] of y) {
		let n = i.la.get(e);
		n && x.push(sd(n, nf(t)));
	}
	let S = [...n.map((e) => {
		let n = Tn(e.rect, e.icon), r = Vu(e, n), i, a = d.get(e.id);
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
			labelArea: Ku(e, r, n),
			hasLoop: f.has(e.id),
			badge: od(e, r, n),
			...i ? { mountedAxis: i } : {}
		};
	}), ...p.map((e) => ({
		station: e.rect,
		area: e.rect,
		badge: e.rect,
		groupBorder: e.rect,
		...f.has(e.id) ? { hasLoop: !0 } : {}
	}))], C = o.map((e) => ({
		rect: e.rect,
		depth: i.gd.get(e.id) ?? 0
	})), w = [
		...v,
		...b,
		...x
	], T = H_(S, C, w, g), E = /* @__PURE__ */ new Map(), D = (e) => {
		let t = a.get(e);
		if (t === void 0) return;
		if (t < n.length) return n[t];
		let r = p[t - n.length];
		return r ? {
			id: r.id,
			rect: r.rect
		} : void 0;
	};
	for (let [e, { conn: t, id: n }] of _) {
		let r = T.get(n);
		if (r) E.set(e, {
			canonFrom: t.from,
			canonTo: t.to,
			route: { points: r.points },
			shared: r.shared
		});
		else {
			let n = D(t.from), r = D(t.to);
			n && r && E.set(e, {
				canonFrom: t.from,
				canonTo: t.to,
				route: M_(n, r),
				shared: []
			});
		}
	}
	return {
		rails: E,
		le: {
			n,
			g: o,
			w,
			d: [...v.map($u), ...x.map(Xu)]
		},
		groupRects: c,
		loopNodes: f,
		groupLoops: y
	};
}
var W_ = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = U_(e, t, n, r ?? z_(e));
	}
	railOf(e, t) {
		if (e.id === t.id) return e.icon ? pd(Tn(e.rect, e.icon), 0) : this.#e.groupLoops.get(e.id) ?? hd(e.rect);
		let n = this.#e.rails.get(Kt(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : Dd(n.route) : M_(e, t);
	}
	attachLabels(e, t, n = [], r = []) {
		if (!e.some((e) => e.label)) return;
		let i = new Map(t.map((e) => [e.id, e])), a = [], o = [], s = [], c = e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = i.get(e.from), n = t ? pd(Tn(t.rect, t.icon), 0) : this.#e.groupLoops.get(e.from);
					if (n) {
						e.labelAt = Ld(e.label, nf(n), this.#e.rails.values());
						let t = sd(e.label, e.labelAt);
						o.push(t), s.push(Xu(t));
					}
				}
				return;
			}
			if (!("points" in e.path) || (a.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(Kt(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
			return {
				label: e.label,
				rail: e.path,
				shared: n
			};
		});
		if (!this.#e.sw && this.#e.le) {
			let { n: e, g: t, w: n, d: r } = this.#e.le;
			this.#e.sw = [...e.flatMap(Ju), ...n], this.#e.sd = r, this.#e.gb = t.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
			s.push(...Zu(e));
			let t = ad(e);
			o.push(...t), s.push(...t);
		}
		for (let e of r) o.push(Fd(e, 2)), s.push(e);
		let l = this.#e.sw ?? [], u = ef(c, o.length > 0 ? [...l, ...o] : l, [...this.#e.sd ?? [], ...s], a, this.#e.gb ?? [], n);
		e.forEach((e, t) => {
			let n = u[t];
			n && (e.labelAt = n);
		});
	}
}, G_ = /* @__PURE__ */ new WeakMap();
function K_(e, t) {
	return !e || !t ? 0 : e.y === t.y ? e.x === t.x ? 0 : e.x < t.x ? 1 : 2 : e.y < t.y ? 4 : 8;
}
function q_(e, t) {
	return e.some((n, r) => {
		let i = e[r + 1];
		return i !== void 0 && Math.max(n.x, i.x) > t.x && Math.min(n.x, i.x) < t.x + t.width && Math.max(n.y, i.y) > t.y && Math.min(n.y, i.y) < t.y + t.height;
	});
}
function J_(e, t, n) {
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r];
		for (let e = 1; e < t.length; e++) {
			let r = t[e - 1], o = t[e], s = Math.max(Math.min(i.x, a.x), Math.min(r.x, o.x), n.x), c = Math.min(Math.max(i.x, a.x), Math.max(r.x, o.x), n.x + n.width), l = Math.max(Math.min(i.y, a.y), Math.min(r.y, o.y), n.y), u = Math.min(Math.max(i.y, a.y), Math.max(r.y, o.y), n.y + n.height);
			if (i.y === a.y && r.y === o.y && i.y === r.y && l <= u && s < c || i.x === a.x && r.x === o.x && i.x === r.x && s <= c && l < u) return !0;
		}
	}
	return !1;
}
function Y_(e, t) {
	let n = t.map((e, t) => t), r = (e) => {
		let t = e;
		for (; n[t] !== t;) t = n[t];
		return t;
	}, i = t.length;
	for (let a = 1; a < t.length; a++) for (let o = 0; o < a; o++) {
		let s = r(a), c = r(o);
		s !== c && J_(t[a], t[o], e) && (n[s] = c, i--);
	}
	return i;
}
function X_(e, t, n) {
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
	F_(void 0);
	let s = z_(e), c = new W_(e, t, r, s), l = (e) => i.get(e) ?? a.get(e), u = [], d = [];
	for (let e of s) {
		let t = l(e.from), n = l(e.to);
		if (!t || !n) continue;
		let r = c.railOf(t, n), i = e.direction === "bidirectional";
		u.push({
			from: e.from,
			to: e.to,
			path: r,
			style: e.style,
			bothWays: i
		}), "points" in r && d.push({
			...e,
			bothWays: i,
			points: r.points
		});
	}
	let f = 0, p = 0;
	if (n) {
		let e = G_.get(n);
		e || (e = new Set(n.map(([e, t]) => `${e} > ${t}`)), G_.set(n, e));
		let t = [], r = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
		for (let n of u) {
			if (!("points" in n.path)) continue;
			let i = e.has(`${n.from} > ${n.to}`);
			if (!i && !e.has(`${n.to} > ${n.from}`)) continue;
			let o = i ? n.path.points : [...n.path.points].reverse();
			for (let e = 1; e < o.length; e++) {
				let n = o[e - 1], r = o[e];
				n && r && (r.x < n.x || r.y < n.y) && t.push([n, r]);
			}
			let [s, c] = i ? [n.from, n.to] : [n.to, n.from], l = o.length - 1;
			a.set(s, (a.get(s) ?? 0) | K_(o[0], o[1])), r.set(c, (r.get(c) ?? 0) | K_(o[l - 1], o[l]));
		}
		f = cn(t);
		for (let [e, t] of r) {
			let n = a.get(e);
			n && i.has(e) && (t & n) === 0 && p++;
		}
	}
	let m = 0, h = /* @__PURE__ */ new Map();
	for (let { from: e, to: t, path: n } of u) {
		if (!("points" in n)) continue;
		let r = /* @__PURE__ */ new Set();
		for (let n of [e, t]) for (let e = n; e; e = o.get(e)) r.add(e);
		for (let { id: e, rect: t } of a.values()) !r.has(e) && q_(n.points, t) && h.set(e, [...h.get(e) ?? [], n.points]);
	}
	for (let [e, t] of h) m += Y_(a.get(e).rect, t);
	return {
		...dn(u),
		zonesPassed: m,
		misread: Zf(d).length,
		...n ? {
			flowAgainst: f,
			flowTurns: p
		} : {}
	};
}
// src/scene/registerLayoutEvaluator.ts
Qt(X_);
// src/scene/stepState.ts
function Z_(e, t) {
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
function Q_(e) {
	let t = [];
	for (let n of e) n.parallel && t.length > 0 ? t[t.length - 1] = t.at(-1) + 1 : t.push(1);
	return t.length < 2 ? e.map(() => void 0) : t.flatMap((e, t) => Array.from({ length: e }, (n, r) => V(t, r, e)));
}
// src/skill/lines.ts
function $_(t) {
	return e(t, "utf8").replace(/^﻿/, "");
}
function e1(e) {
	return e instanceof Error && "code" in e && typeof e.code == "string" && e.code.startsWith("ERR_PARSE_ARGS_");
}
function t1(e, t) {
	try {
		process.exitCode = t();
	} catch (t) {
		if (!e1(t)) throw t;
		console.error(t.message.split(". ")[0]), console.error(e), process.exitCode = 2;
	}
}
var n1 = (e) => e.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, (e) => /^\t+$/.test(e) ? e : " ");
function r1(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${k(e, n)}:${r}`;
}
function i1(e, t, n) {
	return n1(`${e}:${r1(t, n.from)}: ${n.severity} ${n.code}: ${Ot(n)}`);
}
// src/skill/outline.ts
var a1 = (e) => e.response ? e.style === "dashed" ? "<.." : "<--" : e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", o1 = (e) => e.response ? `${e.to} ${a1(e)} ${e.from}` : `${e.from} ${a1(e)} ${e.to}`, s1 = 1, c1 = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function l1(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
var u1 = (e) => ({
	x: Math.round(e.x + e.width / 2),
	y: Math.round(e.y)
});
function d1(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function f1(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${l1(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var p1 = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], m1 = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, h1 = (e, t) => m1(e.y, e.height, t.y, t.height), g1 = (e, t) => m1(e.x, e.width, t.x, t.width);
function _1(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => h1(n, e.rect)), o = r.filter((e) => g1(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + s1), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - s1), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + s1), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - s1), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${f1(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${p1(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${f1(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${p1(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function v1(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			...u1(n)
		}] : [];
	}), i = d1(r.map((e) => e.x)), a = d1(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${c1(i.length, "column")} x ${c1(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function y1(e) {
	if (!Mn(e)) return [];
	let t = ur(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function b1(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), r = n[0];
	if (!r || n.length !== e.members.length || n.some((e, t) => n.some((n, r) => t < r && Dn(e, n)))) return "unaligned";
	let i = (e, t) => Math.abs(e - t) <= s1;
	return n.every((e) => i(e.y, r.y) && i(e.height, r.height)) ? "aligned row" : n.every((e) => i(e.x, r.x) && i(e.width, r.width)) ? "aligned column" : "unaligned";
}
function x1(e, t) {
	let n = y1(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = b1(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function S1(e) {
	if (e.nodes.length === 0) return [];
	let t = fu(e), n = [], r = Vt(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []).map(u1), o = {
		xs: d1(a.map((e) => e.x)),
		ys: d1(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = v1(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${c1(o.xs.length, "column")} x ${c1(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = Bt(e.groups), s = (t) => e.nodes.filter((e) => Wt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? v1(r, t.nodes, o) : void 0, c = `zone ${i(e)} (${e.id})`;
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
			let { x: r, y: i } = u1(n), a = `node ${e.id}, outside every zone, column ${o.xs.indexOf(r) + 1}, row ${o.ys.indexOf(i) + 1}`;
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
			let t = _1(e, c);
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${t ? `: ${t}` : ""}`);
		}
		for (let t of c) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let o of e.groups) {
					if (o.id === t.zone.id || !Wt(a, o.id).includes(t.zone.id)) continue;
					let c = s(o.id).flatMap((e) => r.columnOf.get(e.id) ?? []), l = s(o.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (c.length === 0) continue;
					let u = e.groups.find((e) => e.id === o.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${l1(c, "column")}, ${l1(l, "row")}`);
				}
			}
		}
	}
	let s = Ut(e), c = Ht(e.groups), l = (e) => s.get(e) ?? c.get(e), u = (t) => {
		let n = t === void 0 ? void 0 : e.groups.find((e) => e.id === t);
		return n ? i(n) : void 0;
	}, d = Bt(e.groups), f = Bt(e.nodes), p = (t, n) => {
		let r = (e) => Wt(d, d.has(e) ? d.get(e) : f.get(e)), i = r(n).includes(t) ? t : r(t).includes(n) ? n : void 0;
		return i === void 0 ? void 0 : e.groups.find((e) => e.id === i);
	};
	for (let r of Yt(e)) {
		let [e] = ru([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let a = Math.round(e.bx - e.ax), o = Math.round(e.by - e.ay), s = a > 0 ? "right" : "left", c = p(r.from, r.to), d = c ? `inside ${i(c)}` : Math.abs(o) < s1 ? `${s}, level` : Math.abs(a) < s1 ? `straight ${o > 0 ? "down" : "up"}` : `${o > 0 ? "down" : "up"} and ${s}`, [f, m] = [l(r.from), l(r.to)], [h, g] = [u(f), u(m)];
		h !== void 0 && h === g && ([h, g] = [`${h} (${f})`, `${g} (${m})`]);
		let _ = f === m ? "" : h && g ? `, from ${h} into ${g}` : g ? `, into ${g}` : `, out of ${h}`;
		n.push(`${r.from} ${a1(r)} ${r.to}: ${d}${_}`);
	}
	return n.push(...x1(e, t)), n;
}
// src/skill/layoutReport.ts
var C1 = 4, w1 = 1.5, T1 = 3, E1 = 10, D1 = (e) => new Set(e).size, O1 = (e) => D1(e.map((e) => u1(e).x)), k1 = (e) => D1(e.map((e) => u1(e).y)), A1 = (e) => `${O1(e)} x ${k1(e)}`, j1 = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function M1(e, t) {
	let n = Ut(e), r = Ht(e.groups), i = Vt(e.groups), a = new Map([...i.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, i.length + t])]), o = (e) => a.get(e) ?? 0, s = new Map(i.map((e) => [e.id, `"${e.label || e.id}"`])), c = (e) => s.get(e) ?? e, l = (e) => {
		let t = (e) => n.get(e) ?? r.get(e) ?? e, [i = "", a = ""] = [t(e.from), t(e.to)].sort((e, t) => o(e) - o(t));
		return {
			key: Gt(i, a),
			rank: [o(i), o(a)],
			text: i === a ? c(i) : `${c(i)}–${c(a)}`
		};
	}, u = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [l(e), l(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Gt(t.key, r.key), a = u.get(i);
		a ? a.count++ : u.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...u.values()].sort((e, t) => t.count - e.count);
}
function N1(e, t, n) {
	let r = (t, n) => e.find((e) => e.from === t && e.to === n || e.from === n && e.to === t), i = (e, t) => r(e, t)?.animated === !1, a = r(t.from, t.to), o = a ? a1(a) : "-->", s = t.loop.slice(1).map((e, n) => i(t.loop[n] ?? "", e)), c = s.every((e) => !e) ? "the animate connections set out, wherever they are written: a static connection gives way to them" : s.every((e) => e) ? "the static connections before it set out" : "the animate connections, wherever they are written, and the static connections before it set out: a static connection gives way to the flow", l = i(t.from, t.to) ? c : "the lines before it set out";
	return `${t.from} ${o} ${t.to} points back: it closes the loop ${t.loop.join(" → ")}, which ${l}, so it does not set where the two stand. ${t.from} stands in column ${n(t.from)}, and ${t.to} in column ${n(t.to)}.`;
}
function P1(e) {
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
function F1(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = fu(e), n = Yt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = On([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = ru(nu(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !au(e, t) && ou(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? a1(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${j1(o, s)}), ${O1(i)} columns x ${k1(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = Bt(e.groups), h = (t) => e.nodes.filter((e) => Wt(m, e.parentId).includes(t)), g = Vt(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0);
	g.length > 0 && p.push(`layout: zones, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${A1(t)}`).join(", ")}`);
	let _ = y1(e);
	if (_.length > 0) {
		let e = _.map((e) => {
			let n = P1(e), r = b1(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = M1(e, l), n = t.slice(E1), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, E1).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * w1 && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let i = new Set(e.nodes.filter((e) => e.parentId === t.id).map((e) => e.id)), a = [...i].flatMap((e) => r(e)), o = n.some((e) => e.from !== e.to && i.has(e.from) && i.has(e.to));
		a.length >= C1 && O1(a) === 1 && !o && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${a.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => u1(e).x))].sort((e, t) => e - t), b = (e) => {
		let n = t.nodes[e];
		return n ? y.indexOf(u1(n).x) + 1 : 0;
	};
	for (let r of Wl(e)) t.nodes[r.from] && t.nodes[r.to] && v.push({
		code: "back-edge",
		message: N1(n, r, b)
	});
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, T1).join("; ")}${f > T1 ? "; and more" : ""}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var I1 = b, L1 = 14, R1 = 16, z1 = 414, B1 = 180, V1 = 2, H1 = 4, U1 = 4, W1 = 202, G1 = {
	withLabel: 54,
	bare: 26
}, K1 = 18, q1 = 15, J1 = 12.5, Y1 = 440, X1 = 15;
function Z1(e) {
	let t = O(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => Au(e, J1, Y1, "mono", I1)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? Au(o, J1, 412, "mono", I1) : "", c = s ? 30 : 0, l = (e) => I1(e, J1, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + H1 + 26,
		height: c + 21 + (r.length - 1) * 19 + X1
	};
}
function Q1(e, t, n) {
	let r = ju(e, 14, t, U1, "normal", I1), i = r.length;
	if (e.includes("\n") || i < 2 || Nu(e, r) || n >= t) return r;
	let a = r, o = n, s = t;
	for (let t = 0; t < 8; t++) {
		let t = (o + s) / 2, n = ju(e, 14, t, U1, "normal", I1);
		n.length <= i && !Nu(e, n) ? (a = n, s = t) : o = t;
	}
	return a;
}
var $1 = .25;
function e0(e, t) {
	let n = ju(e, 14, t, U1, "normal", I1);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => I1(e[e.length - 1] ?? "", 14, "normal") < $1 * t;
	if (!r(n)) return n;
	for (let i = t - 6; i >= Math.max(W1, t * .55); i -= 6) {
		let t = ju(e, 14, i, U1, "normal", I1);
		if (t.length !== n.length || Nu(e, t)) break;
		if (!r(t)) return t;
	}
	return n;
}
var t0 = (e) => e.reduce((e, t) => Math.max(e, I1(t, 14, "normal")), 0);
function n0(e, t, n) {
	let r = t > 0 ? (e ? G1.withLabel : G1.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + K1
	};
	let i = r === void 0 ? R1 : r + q1;
	return {
		offsetY: i,
		height: i + n + R1
	};
}
function r0(e) {
	let t = i0(e), n = e.code ? O(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: Nu(e.description ?? "", t?.descLines ?? []),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function i0(e) {
	let t = e.stopLabel !== void 0, n = a0.get(e);
	if (n && n.by === I1 && n.label === e.label && n.description === e.description && n.code === e.code && n.numbered === t) return n.card;
	let r = o0(e);
	return a0.set(e, {
		by: I1,
		label: e.label,
		description: e.description,
		code: e.code,
		numbered: t,
		card: r
	}), r;
}
var a0 = /* @__PURE__ */ new WeakMap();
function o0(e) {
	let t = e.code ? Z1(e.code) : void 0, n = e.label ? Au(e.label, 15, z1, "bold", I1) : "", r = n ? I1(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + V1 : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : L1, l = (e) => Math.max(t ? B1 : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? t0(e) + V1 : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(z1, s - V1);
		u = Q1(e.description, t, W1), u = e0(e.description, Math.max(s - V1, t0(u)));
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = n0(n !== "", u.length, t?.height), p = l(u), m = {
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
var s0 = (e, t, n, r) => Au(e, t, n, r) !== e;
function c0(e, t) {
	let n = [];
	for (let t of e.nodes) Mu(t.label, 14, 176, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && s0(t.sub, 11.5, 176) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && s0(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && Mu(r.label, Lu.size, Ru(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		let { overrides: r, shown: i } = Z_(e, t);
		for (let [e, { badge: a }] of r) a && i.has(e) && s0(a, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e,
			text: a
		});
		for (let e of t.statics) e.label && s0(e.label, 11.5, 188) && n.push({
			kind: "static-label",
			step: t.index,
			from: e.from,
			to: e.to,
			text: e.label
		});
		let a = Q_(t.animations);
		for (let [e, r] of t.animations.entries()) {
			let i = {
				step: t.index,
				from: r.from,
				to: r.to
			}, o = a[e], s = r0(o === void 0 ? r : {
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
var l0 = 3, u0 = (e) => `step ${e.index + 1} "${e.title}"`, d0 = (e) => `animate ${o1(e)}`;
function f0(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${u0(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${t ? o1(t) : `${e.from} --> ${e.to}`} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function p0(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${u0(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${u0(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${u0(t)}: ${d0(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${u0(t)}: ${d0(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= l0 && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? fu(e) : void 0;
	for (let t of c0(e, i)) n("text-cut", f0(t, e));
	return t;
}
// src/skill/check.ts
var m0 = "Usage: node dav-check.mjs [--write] [--detail] [--map] [--] <file.dav>...", h0 = 0, g0 = 1, _0 = 2;
function v0(e, n, r, i) {
	let a = $_(e);
	if (n) {
		let n = Pt(a);
		n !== a && (t(e, n), a = n);
	}
	let { document: o, diagnostics: s } = bt(a), c = (e) => console.log(n1(e));
	for (let t of s) c(i1(e, a, t));
	let l = r && s.length === 0 ? p0(o) : [];
	for (let t of l) c(`${e}: hint ${t.code}: ${t.message}`);
	if (r && s.length === 0) {
		let { summary: t, notes: n } = F1(o);
		for (let n of t) c(`${e}: ${n}`);
		for (let t of n) c(`${e}: note ${t.code}: ${t.message}`);
	}
	if (i && s.length === 0) for (let t of S1(o)) c(`${e}: map: ${t}`);
	if (s.length === 0 && l.length === 0) {
		let { nodes: t, steps: n } = o, r = Yt(o);
		c(`${e}: ok (${t.length} nodes, ${r.length} edges, ${n.length} steps)`);
	}
	return s.length === 0 && l.length === 0;
}
function y0(e, t = m0, r = t, i = (e) => e) {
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
	if (a.help) return console.log(r), h0;
	let s = i(o);
	if (s.length === 0) return console.error(t), _0;
	let c = !0, l = !1;
	for (let e of s) try {
		let { write: t = !1, detail: n = !1, map: r = !1 } = a;
		v0(e, t, n, r) || (c = !1);
	} catch (t) {
		console.error(`${e}: ${t instanceof Error ? t.message : String(t)}`), l = !0;
	}
	return l ? _0 : c ? h0 : g0;
}
// src/skill/checkEntry.ts
t1(m0, () => y0(process.argv.slice(2)));
