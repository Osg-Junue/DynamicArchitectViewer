// Generated from apps/vscode/src/skill/checkEntry.ts. Do not edit.
import { readFileSync as e, writeFileSync as t } from "node:fs";
import { parseArgs as n } from "node:util";
// src/model/text.ts
var r = 11.5, i = {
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
}, a = 32, o = 126, s = {
	normal: .6,
	bold: .65,
	mono: .605
}, c = 1, l = 1.4, u = 127744, d = 126976, f = 131072, p = 183984, m = 1.03, h = 8205, g = 65039, _ = /\p{Emoji_Presentation}/u;
function v(e, t) {
	let n = e.codePointAt(0) ?? 0;
	return t !== "mono" && n >= a && n <= o ? i[t][n - a] / 100 : n >= 8203 && n <= 8207 || n >= 8234 && n <= 8238 || n >= 8288 && n <= 8303 || n >= 65024 && n <= 65039 || n === 65279 || n >= 917504 && n <= 917999 ? 0 : n >= f ? n >= p ? m : c : n >= d && n < u && (n < 127462 || n > 127487) ? l : b(e) ? n >= u || n < 11264 && _.test(e) ? l : c : s[t];
}
function y(e, t, n = "normal") {
	let r = 0, i = 0, a = !1, o = !1, s = !1, u = !1;
	for (let t of e) {
		let e = t.codePointAt(0) ?? 0, d = v(t, n), f = d === l;
		e === g ? (d = s ? -i : i > 0 ? Math.max(0, l - i) : 0, f = !0) : (a && e >= 127995 && e <= 127999 || o && f || u && e === 8419) && (d = 0, f = !0), r += d, s = o && d === c && e < 11264, u = e === g, o = a && e === h, a = f, i = f ? l : d;
	}
	return r * t;
}
function b(e) {
	if (x(e)) return !0;
	let t = e.codePointAt(0) ?? 0;
	return t === 165 || t === 169 || t === 174 || t === 183 || t === 215 || t === 247 || t >= 8192 && t <= 11263 || t >= 12288 && t <= 12351 || t >= 65024 && t <= 65135;
}
function x(e) {
	let t = e.codePointAt(0) ?? 0;
	return t >= 4352 && t <= 4447 || t >= 11904 && t <= 42191 || t >= 44032 && t <= 55203 || t >= 63744 && t <= 64255 || t >= 65072 && t <= 65103 || t >= 65280 && t <= 65376 || t >= 65504 && t <= 65510 || t >= 127744;
}
var S = /\p{White_Space}/u, C = /\P{White_Space}/u;
function w(e) {
	return !C.test(e);
}
function T(e) {
	let t = e.length;
	for (; t > 0 && S.test(e.charAt(t - 1));) t--;
	return t === e.length ? e : e.slice(0, t);
}
function E(e) {
	let t = e.length;
	for (; t > 0 && e.charAt(t - 1) !== "\n" && S.test(e.charAt(t - 1));) t--;
	return t === e.length ? e : e.slice(0, t);
}
function D(e, t) {
	let n = e.replace(/\r\n?/g, "\n").replace(/\t/g, "  ").split("\n"), r = (e) => e !== void 0 && w(e);
	if (t?.stripAllOuterBlankLines) {
		for (; r(n[0]);) n.shift();
		for (; r(n[n.length - 1]);) n.pop();
	} else n.length > 1 && (r(n[0]) && n.shift(), r(n[n.length - 1]) && n.pop());
	let i = n.map(T), a = 1e400;
	for (let e of i) {
		if (e.length === 0) continue;
		let t = /^ */.exec(e)?.[0].length ?? 0;
		t < a && (a = t);
	}
	return !Number.isFinite(a) || a === 0 ? i.join("\n") : i.map((e) => e.length > 0 ? e.slice(a) : "").join("\n");
}
function O(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = 1;
	for (let t = 0; t < n; t++) e.charCodeAt(t) === 10 && r++;
	return r;
}
// src/model/types.ts
var k = /* @__PURE__ */ "server.container.function.runtime.database.cache.queue.storage.lb.firewall.cdn.cloud.building.router.hub.wifi.external.auth.ai.api.mail.monitor.schedule.search.logic.webhook.payment.key.dns.shield.stream.event.nat.registry.warehouse.vault.audit.gateway.endpoint.nosql.workflow.pipeline.alert.region.network.account.screen.modal.browser.desktop.mobile.terminal.device.printer.chat.sheet.file.user.users.bot".split(".");
function A(e) {
	return k.includes(e);
}
var j = [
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
function M(e) {
	return j.includes(e);
}
var N = "none", P = [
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
], F = ["solid", "dashed"];
function I(e) {
	return F.includes(e);
}
var L = ["border"];
function R(e) {
	return L.includes(e);
}
function ee(e, t) {
	return `${e}->${t}`;
}
function te(e, t, n) {
	let r = "";
	if (n > 1) for (let e = t + 1; e > 0; e = Math.floor((e - 1) / 26)) r = String.fromCharCode(97 + (e - 1) % 26) + r;
	return `${e + 1}${r}`;
}
var z = {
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
}, ne = {
	node: /* @__PURE__ */ new Set([
		"badge",
		"visible",
		"color"
	]),
	group: /* @__PURE__ */ new Set(["color"])
}, re = [
	"-->",
	"..>",
	"<->",
	"<.>",
	"<--",
	"<.."
], ie = {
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
}, B = new Set(P);
// src/dsl/suggest.ts
function ae(e, t) {
	let n, r = 3, i = e.toLowerCase();
	for (let e of t) {
		let t = e.length <= 3 ? 1 : 2, a = oe(i, e);
		a <= t && a < r && (n = e, r = a);
	}
	return n;
}
function oe(e, t) {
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
var se = 1024, ce = 0, V = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, H = class {
	constructor(e = {}) {
		this.id = ce++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
			throw Error("This node type doesn't define a deserialize function");
		}), this.combine = e.combine || null;
	}
	add(e) {
		if (this.perNode) throw RangeError("Can't add per-node props to node types");
		return typeof e != "function" && (e = G.match(e)), (t) => {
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
}, W = Object.create(null), G = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : W, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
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
G.none = new G("", Object.create(null), 0, 8);
var le = class e {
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
			n.push(r ? new G(e.name, r, e.id, e.flags) : e);
		}
		return new e(n);
	}
}, K = /* @__PURE__ */ new WeakMap(), q = /* @__PURE__ */ new WeakMap(), J;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(J ||= {});
var ue = class e {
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
		return new Ce(this.topNode, e);
	}
	cursorAt(e, t = 0, n = 0) {
		let r = new Ce(K.get(this) || this.topNode);
		return r.moveTo(e, t), K.set(this, r._tree), r;
	}
	get topNode() {
		return new Y(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = me(K.get(this) || this.topNode, e, t, !1);
		return K.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = me(q.get(this) || this.topNode, e, t, !0);
		return q.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return Se(this, e, t);
	}
	iterate(e) {
		let { enter: t, leave: n, from: r = 0, to: i = this.length } = e, a = e.mode || 0, o = (a & J.IncludeAnonymous) > 0;
		for (let e = this.cursor(a | J.IncludeAnonymous);;) {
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
		return this.children.length <= 8 ? this : Oe(G.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(G.none, t, n, r)));
	}
	static build(e) {
		return Te(e);
	}
};
ue.empty = new ue(G.none, [], [], 0);
var de = class e {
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
}, fe = class e {
	constructor(e, t, n) {
		this.buffer = e, this.length = t, this.set = n;
	}
	get type() {
		return G.none;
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
		for (let s = e; s != t && !(pe(i, r, a[s + 1], a[s + 2]) && (o = s, n > 0)); s = a[s + 3]);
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
function pe(e, t, n, r) {
	switch (e) {
		case -2: return n < t;
		case -1: return r >= t && n < t;
		case 0: return n < t && r > t;
		case 1: return n <= t && r > t;
		case 2: return r > t;
		case 4: return !0;
	}
}
function me(e, t, n, r) {
	for (; e.from == e.to || (n < 1 ? e.from >= t : e.from > t) || (n > -1 ? e.to <= t : e.to < t);) {
		let t = !r && e instanceof Y && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : J.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof Y && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var he = class {
	cursor(e = 0) {
		return new Ce(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = ge(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return ge(this, e, t, n);
	}
	resolve(e, t = 0) {
		return me(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return me(this, e, t, !0);
	}
	matchContext(e) {
		return _e(this.parent, e);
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
}, Y = class e extends he {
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
				if (a & J.EnterBracketed && l instanceof ue && (d = U.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || pe(i, r, u, u + l.length)) {
					if (l instanceof fe) {
						if (a & J.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new ye(new ve(o, l, t, u), null, e);
					} else if (a & J.IncludeAnonymous || !l.type.isAnonymous || we(l)) {
						let s;
						if (!(a & J.IgnoreMounts) && (s = U.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
						let c = new e(l, u, t, o);
						return a & J.IncludeAnonymous || !c.type.isAnonymous ? c : c.nextChild(n < 0 ? l.children.length - 1 : 0, n, r, i, a);
					}
				}
			}
			if (a & J.IncludeAnonymous || !o.type.isAnonymous || (t = o.index >= 0 ? o.index + n : n < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o)) return null;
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
		if (!(r & J.IgnoreOverlays) && (i = U.get(this._tree)) && i.overlay) {
			let a = t - this.from, o = r & J.EnterBracketed && i.bracketed;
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
function ge(e, t, n, r) {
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
function _e(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var ve = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, ye = class e extends he {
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
		if (r & J.ExcludeBuffers) return null;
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
		return new ue(this.type, e, t, this.to - this.from);
	}
	toString() {
		return this.context.buffer.childString(this.index);
	}
};
function be(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof Y && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new xe(i, n);
}
var xe = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return be(this.heads);
	}
};
function Se(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof Y ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = U.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new Y(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(me(o, t, n, !1));
		}
	}
	return i ? be(i) : r;
}
var Ce = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~J.EnterBracketed, e instanceof Y) this.yieldNode(e);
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
		return e ? e instanceof Y ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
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
		return this.buffer ? n & J.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, n));
	}
	parent() {
		if (!this.buffer) return this.yieldNode(this.mode & J.IncludeAnonymous ? this._tree._parent : this._tree.parent);
		if (this.stack.length) return this.yieldBuf(this.stack.pop());
		let e = this.mode & J.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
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
			if (this.mode & J.IncludeAnonymous || e instanceof fe || !e.type.isAnonymous || we(e)) return !1;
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
		for (let e = n; e < this.stack.length; e++) t = new ye(this.buffer, t, this.stack[e]);
		return this.bufferNode = new ye(this.buffer, t, this.index);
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
		if (!this.buffer) return _e(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return _e(this._tree, e, r);
			let a = n[t.buffer[this.stack[i]]];
			if (!a.isAnonymous) {
				if (e[r] && e[r] != a.name) return !1;
				r--;
			}
		}
		return !0;
	}
};
function we(e) {
	return e.children.some((e) => e instanceof fe || !e.type.isAnonymous || we(e));
}
function Te(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = se, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new de(t, t.length) : t, s = n.types, c = 0, l = 0;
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
			E = new fe(t, C - D.start, n), O = D.start - e;
		} else {
			let e = l, t = c, s = o.pos - w;
			o.next();
			let h = [], g = [], _ = x >= a ? x : -1, v = 0, y = C, D = e;
			for (; o.pos > s;) _ >= 0 && o.id == _ && o.size >= 0 ? (o.end <= y - r && (p(h, g, S, v, o.end, y, _, D, c), v = h.length, y = o.end, D = l), o.next()) : b > 2500 ? d(S, s, h, g) : (_ >= 0 && o.size == -1 && i[o.id].type == n.types[_] && (v < h.length && p(h, g, S, v, o.end, y, _, D, c), v = h.length + 1, y = o.start, D = l), u(S, s, h, g, _, b + 1));
			if (_ >= 0 && v > 0 && v < h.length && p(h, g, S, v, S, y, _, D, c), h.reverse(), g.reverse(), _ > -1 && v > 0) {
				let e = f(T);
				E = Oe(T, h, g, 0, h.length, 0, C - S, e, e);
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
			i.push(new fe(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e) {
		return (t, n, r) => {
			let i = 0, a = t.length - 1, o, s;
			if (a >= 0 && (o = t[a]) instanceof ue) {
				if (!a && o.type == e && o.length == r) return o;
				(s = o.prop(H.lookAhead)) && (i = n[a] + o.length + s - r);
			}
			let c = 0;
			for (let e = 0; e < t.length; e++) if (t[e] instanceof ue) {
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
		return new ue(e, t, n, r, o);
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
	return new ue(s[e.topID], _.reverse(), v.reverse(), y);
}
var Ee = /* @__PURE__ */ new WeakMap();
function De(e, t) {
	if (!e.isAnonymous || t instanceof fe || t.type != e) return 1;
	let n = Ee.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof ue)) {
				n = 1;
				break;
			}
			n += De(e, r);
		}
		Ee.set(t, n);
	}
	return n;
}
function Oe(e, t, n, r, i, a, o, s, c) {
	let l = 0;
	for (let n = r; n < i; n++) l += De(e, t[n]);
	let u = Math.ceil(l * 1.5 / 8), d = [], f = [];
	function p(t, n, r, i, o) {
		for (let s = r; s < i;) {
			let r = s, l = n[s], m = De(e, t[s]);
			for (s++; s < i; s++) {
				let n = De(e, t[s]);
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
				d.push(Oe(e, t, n, r, s, l, i, null, c));
			}
			f.push(l + o - a);
		}
	}
	return p(t, n, r, i, 0), (s || c)(d, f, o);
}
var ke = class {
	startParse(e, t, n) {
		return typeof e == "string" && (e = new Ae(e)), n = n ? n.length ? n.map((e) => new V(e.from, e.to)) : [new V(0, 0)] : [new V(0, e.length)], this.createParse(e, t || [], n);
	}
	parse(e, t, n) {
		let r = this.startParse(e, t, n);
		for (;;) {
			let e = r.advance();
			if (e) return e;
		}
	}
}, Ae = class {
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
var je = class e {
	constructor(e, t, n, r, i, a, o, s, c, l = 0, u) {
		this.p = e, this.stack = t, this.state = n, this.reducePos = r, this.pos = i, this.score = a, this.buffer = o, this.bufferBase = s, this.curContext = c, this.lookAhead = l, this.parent = u;
	}
	toString() {
		return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
	}
	static start(t, n, r = 0) {
		let i = t.parser.context;
		return new e(t, [], n, r, r, 0, [], 0, i ? new Me(i, i.start) : null, 0, null);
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
		for (let t = new Ne(this);;) {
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
			let t = new Me(this.curContext.tracker, e);
			t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
		}
	}
	setLookAhead(e) {
		return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
	}
	close() {
		this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
	}
}, Me = class {
	constructor(e, t) {
		this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
	}
}, Ne = class {
	constructor(e) {
		this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
	}
	reduce(e) {
		let t = e & 65535, n = e >> 19;
		n == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (n - 1) * 3;
		let r = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
		this.state = r;
	}
}, Pe = class e {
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
function Fe(e, t = Uint16Array) {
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
var Ie = class {
	constructor() {
		this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
	}
}, Le = new Ie(), Re = class {
	constructor(e, t) {
		this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = Le, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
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
		if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = Le, this.pos != e) {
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
}, ze = class {
	constructor(e, t) {
		this.data = e, this.id = t;
	}
	token(e, t) {
		let { parser: n } = t.p;
		Ve(this.data, e, t, this.id, n.data, n.tokenPrecTable);
	}
};
ze.prototype.contextual = ze.prototype.fallback = ze.prototype.extend = !1;
var Be = class {
	constructor(e, t, n) {
		this.precTable = t, this.elseToken = n, this.data = typeof e == "string" ? Fe(e) : e;
	}
	token(e, t) {
		let n = e.pos, r = 0;
		for (;;) {
			let n = e.next < 0, i = e.resolveOffset(1, 1);
			if (Ve(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
Be.prototype.contextual = ze.prototype.fallback = ze.prototype.extend = !1;
function Ve(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	e: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || Ue(n, t.token.value, i, a))) {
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
function He(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function Ue(e, t, n, r) {
	let i = He(n, r, t);
	return i < 0 || He(n, r, e) < i;
}
var We = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), Ge = null;
function Ke(e, t, n) {
	let r = e.cursor(J.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var qe = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? Ke(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? Ke(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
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
			if (i instanceof ue) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(H.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, Je = class {
	constructor(e, t) {
		this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((e) => new Ie());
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
		return s && e.setLookAhead(s), !n && e.pos == this.stream.end && (n = new Ie(), n.value = e.p.parser.eofTerm, n.start = n.end = e.pos, t = this.addActions(e, n.value, n.end, t)), this.mainToken = n, this.actions;
	}
	getMainToken(e) {
		if (this.mainToken) return this.mainToken;
		let t = new Ie(), { pos: n, p: r } = e;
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
				if (o[s + 1] == 1) s = $e(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction($e(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction($e(o, s + 1), t, n, r));
		}
		return r;
	}
}, Ye = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Re(t, r), this.tokens = new Je(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [je.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new qe(n, e.minRepeatTerm) : null;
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
			let e = r && et(r);
			if (e) return We && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw We && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return We && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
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
			if (s instanceof ue && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = We ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return We && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), We && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), We && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return Xe(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = We ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), We && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (We && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) We && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) We && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), We && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), Xe(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), ue.build({
			buffer: Pe.create(e),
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
		let t = (Ge ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || Ge.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function Xe(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var Ze = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, Qe = class e extends ke {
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
		this.nodeSet = new le(t.map((t, i) => G.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = se;
		let a = Fe(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map(tt), this.states = Fe(e.states, Uint32Array), this.data = Fe(e.stateData), this.goto = Fe(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new ze(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new Ye(this, e, t, n);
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
				if (n[i + 1] == 1) a = n[i = $e(n, i + 2)];
				else if (n[i + 1] == 2) return $e(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return $e(n, i + 1);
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
				if (this.data[n + 1] == 1) n = $e(this.data, n + 2);
				else break;
			}
			r = t($e(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = $e(this.data, n + 2);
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
			return n.specializers[r] = tt(a), a;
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
		return new Ze(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function $e(e, t) {
	return e[t] | e[t + 1] << 16;
}
function et(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function tt(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var nt = {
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
}, rt = Qe.deserialize({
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
		get: (e) => nt[e] || -1
	}],
	tokenPrec: 0
}), it = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function at(e) {
	return rt.parse(e);
}
function ot(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function st(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if (it.has(t.name)) return t;
	return null;
}
function X(e, t) {
	return e.slice(t.from, t.to);
}
function ct(e) {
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
function lt(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return D(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var ut = {
	string: "\"...\"",
	bool: "true | false",
	color: j.join(" | "),
	stateColor: [...j, N].join(" | "),
	icon: k.join(" | "),
	border: F.join(" | "),
	mount: L.join(" | ")
};
function dt(e, t, n) {
	let { value: r, invalid: i } = ct(X(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function ft(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = z[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = st(s);
			if (!t || !c || t.from === t.to) continue;
			let l = X(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = pt(e, l, u, c, r);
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
function pt(e, t, n, r, i) {
	let a = X(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: ut[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? dt(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : mt(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? ht(a, r, i) : o();
		case "border": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return I(e) ? e : o();
		}
		case "mount": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return R(e) ? e : o();
		}
	}
}
function mt(e, t, n, r) {
	let i = e.toLowerCase();
	if (M(i)) return i;
	if (n && i === "none") return N;
	let a = n ? [...j, N] : j;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : ae(e, a)) ?? "",
		names: a.join(", ")
	});
}
function ht(e, t, n) {
	let r = e.toLowerCase();
	if (A(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: ae(e, k) ?? ""
	});
}
// src/dsl/likeRules.ts
function gt(e, t) {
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
function _t(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var vt = {
	style: "solid",
	direction: "forward"
}, yt = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, bt = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function xt(e, t) {
	let n = [], r = t.filter((e) => e.code === "syntax-error").map((e) => e.from).sort((e, t) => e - t), i = 0, a = 0, o = !1;
	for (let t of e.split("\n")) {
		let e = a + t.length, s = t.replace(/\r$/, ""), c = yt.test(s), l = c || o ? null : bt.exec(s), u = l && !B.has(l[1] ?? "") ? l : null, d = s.replace(/\/\/.*$/, "").trim();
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
function St(e) {
	let t = new Ct(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = xt(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new Ct(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var Ct = class {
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
		let e = at(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of ot(e)) switch (t.name) {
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
		let t = /* @__PURE__ */ new Set(), n = e.cursor(), r = T(this.text).length;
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
			let e = n.to > n.from ? X(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", i = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", a = n.node.prevSibling, o = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && a?.name === "String" && e.startsWith("\"") && !this.text.slice(a.to, n.from).includes("\n") ? X(this.text, a) : void 0;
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
		let r = X(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "group"), a = {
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
		let l = e.getChild("Like")?.getChild("Identifier") ?? void 0, u = l ? X(this.text, l) : void 0;
		l && u !== void 0 && this.references.push({
			id: u,
			range: _t(l),
			allowed: ["group"]
		});
		let d = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: _t(n)
		});
		d && (this.doc.groups.push(a), l && u !== void 0 && this.likeChecks.push({
			group: a,
			target: u,
			range: _t(l)
		}));
		let f = e.getChild("GroupBody");
		if (!f) return;
		let p = d ? r : t;
		for (let e of ot(f)) e.name === "Group" ? this.readGroup(e, p) : e.name === "Node" && this.readNode(e, p);
	}
	readNode(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = X(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "node"), a = {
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
			idRange: _t(n)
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
		for (let e of n ? ot(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = X(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: _t(n),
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
		let r = X(this.text, n), i = e.getChild("Attributes"), a = this.readAttributes(i, "state");
		i && i.getChildren("Attribute").length === 0 && this.report("empty-state", "warning", e);
		let o = { target: r }, s = a.value("visible");
		s !== void 0 && (o.visible = s);
		let c = a.value("badge");
		c !== void 0 && (o.badge = c);
		let l = a.value("color");
		l !== void 0 && (o.color = l), t.states.push(o), this.references.push({
			id: r,
			range: _t(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = X(this.text, i), o = ie[a] ?? vt, [s, c] = "response" in o ? [r, n] : [n, r], l = X(this.text, s), u = X(this.text, c);
		l === u && (o.direction === "bidirectional" || "response" in o) && this.report("invalid-self-arrow", "error", i, {
			arrow: a,
			suggestion: o.style === "dashed" ? "..>" : "-->"
		});
		let d = this.readAttributes(e.getChild("Attributes"), t), f = this.readChildString(e, "EdgeLabel"), p = {
			from: l,
			to: u,
			ends: [_t(s), _t(c)],
			style: o.style,
			direction: o.direction,
			attrs: d
		};
		return "response" in o && (p.response = !0), f !== void 0 && !w(f) && (p.label = f), p;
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
		if (f !== void 0 && (u = !0, w(f.value) || (d = { body: f.value })), l) for (let e of ot(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i), this.referToEnds(n, i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = lt(X(this.text, r))) : n && (a = this.readString(n)), a === void 0 || w(a)) return;
		let o = { body: a };
		return t && (o.lang = X(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return dt(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of ot(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return ft(this.text, e, t, this.reportFn);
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
			let n = ne[t.kind];
			for (let [r, i] of e.attrs) n.has(r) || this.report("attribute-not-applicable", "warning", i.node, {
				name: r,
				kind: t.kind
			});
		}
		if (this.likeChecks.length > 0) {
			let e = this.likeChecks.filter((e) => this.elements.get(e.target)?.kind === "group"), t = gt(new Map(this.doc.groups.map((e) => [e.id, e.parentId])), e.map((e) => ({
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
}, wt = re.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
RegExp(`(?:${wt})\\s*\\w*$`), RegExp(`${wt}|^\\s*(?:animate|static)\\b`);
// src/dsl/diagnostics.ts
var Tt = {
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
	let t = at(e);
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
		for (let a of ot(e)) {
			let e = a.name === "LineComment";
			if (!e && !Ft.has(a.name)) continue;
			let o = Bt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${X(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + X(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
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
			let i = e.getChild(r.body), a = this.inline(e, (e) => !Nt.has(e.name)), o = i !== null && ot(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of ot(e)) if (t(r)) switch (r.name) {
			case "Attributes":
				n.push(this.attributes(r));
				break;
			case "EdgeLabel": {
				let e = r.getChild("String");
				n.push(`: ${e ? X(this.text, e) : "\"\""}`);
				break;
			}
			case "Label":
				n.push(X(this.text, r));
				break;
			case "Like": {
				let e = r.getChild("Identifier");
				n.push(e ? `like ${X(this.text, e)}` : X(this.text, r));
				break;
			}
			case ",": {
				let e = n[n.length - 1];
				e !== void 0 && (n[n.length - 1] = `${e},`);
				break;
			}
			default: n.push(X(this.text, r));
		}
		return n.join(" ");
	}
	attributes(e) {
		return `[${e.getChildren("Attribute").map((e) => {
			let t = e.getChild("AttrName"), n = st(e);
			return `${t ? X(this.text, t) : ""}: ${n ? X(this.text, n) : ""}`;
		}).join(", ")}]`;
	}
	code(e, t) {
		let n = e.getChild("CodeLang"), r = e.getChild("String"), i = e.getChild("CodeFence"), a = ["code"];
		n && a.push(X(this.text, n)), r && a.push(X(this.text, r)), i ? (a.push("```"), this.lines.push(`${t}${a.join(" ")}`), this.fenceBody(i, t)) : this.lines.push(`${t}${a.join(" ")}`);
	}
	verbatimCode(e, t) {
		let n = e.getChild("CodeFence");
		if (!n) {
			this.verbatim(e, t);
			return;
		}
		let r = E(X(this.text, {
			from: e.from,
			to: n.from
		})), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = lt(X(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(X(this.text, e), e.from, t, Vt(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = Ht(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
		for (let r of e.matchAll(/([^\n]*?)(\r?\n|$)/g)) {
			let e = r[1] ?? "", s = t + (r.index ?? 0), c = [], l = 0;
			for (let t = e.indexOf("\r"); t >= 0; t = e.indexOf("\r", t + 1)) a(s + t) && (c.push(e.slice(l, t)), l = t + 1);
			let [u = "", ...d] = [...c, e.slice(l)];
			if (o) this.lines.push(n + T(u)), o = !1;
			else if (a(s)) this.lines.push(T(u));
			else {
				let e = T(u.startsWith(i) ? u.slice(i.length) : u.trimStart());
				this.lines.push(e ? n + e : "");
			}
			for (let e of d) this.lines.push(T(e));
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
	for (let t of ot(e)) if (t.name === "LineComment" || !Nt.has(t.name) && zt(t)) return !0;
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
function Zt(e, t = ee(e.from, e.to)) {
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
		let n = { ...Zt(e, t.get(e.key) ?? ee(e.from, e.to)) };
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
	let t = [], n = 0, r = 0, i = 0;
	for (let a of e) {
		if (!("points" in a.path)) continue;
		let e = a.path.points;
		if (e.length === 0) continue;
		let o = e[0], s = o.x, c = o.x, l = o.y, u = o.y;
		n += Math.max(0, e.length - 2);
		for (let t = 1; t < e.length; t++) {
			let n = e[t - 1], a = e[t];
			a.x < s && (s = a.x), a.x > c && (c = a.x), a.y < l && (l = a.y), a.y > u && (u = a.y), r += Math.hypot(a.x - n.x, a.y - n.y) / on, a.x < n.x && (i += (n.x - a.x) / on);
		}
		t.push({
			from: a.from,
			to: a.to,
			pts: e,
			x0: s,
			x1: c,
			y0: l,
			y1: u
		});
	}
	let a = 0, o = 0;
	for (let e = 0; e < t.length; e++) {
		let n = t[e], r = n.pts;
		for (let i = e + 1; i < t.length; i++) {
			let e = t[i];
			if (n.x1 < e.x0 || e.x1 < n.x0 || n.y1 < e.y0 || e.y1 < n.y0) continue;
			let s = 0;
			if ((e.from === n.from || e.from === n.to) && s++, (e.to === n.from || e.to === n.to) && s++, s === 2) continue;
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
			s === 0 ? a += c : o += c;
		}
	}
	return {
		crossings: a,
		sharedCrossings: o,
		railBends: n,
		railLen: Math.round(r * 1e3) / 1e3,
		railLeft: Math.round(i * 1e3) / 1e3,
		y1: Math.log(a + 1) + Math.log(n + 1)
	};
}
// src/layout/metrics.ts
var un = {
	width: 176,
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
};
function mn(e, t = !1) {
	return Math.ceil(y(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function hn(e, t = !1) {
	let n = Math.min(350, mn(e, t));
	return Math.ceil(n / 2) * 2;
}
function gn(e, t, n = !1) {
	let r = Math.max(40, t - 14 - (n ? 22 : 0) - 4);
	return y(e, 16) > r ? 38 : 18;
}
function _n(e, t) {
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
function vn() {
	return Object.create(null);
}
function yn(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function bn(e) {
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
// src/layout/likeGroups.ts
function xn(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function Sn(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var Cn = /* @__PURE__ */ new WeakMap();
function wn(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function Tn(e) {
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
	for (let e of u) xn(d, e.from, e), xn(f, e.to, e);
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
function En(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function Dn(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function On(e, t, n) {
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
var kn = "__like_slot", An = 1e5;
function jn(e, t) {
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
function Mn(e, t, n) {
	let r = n === void 0 ? t : `${t}\0${n}`, i = e.neighbors.get(r);
	if (i === void 0) {
		let a = jn(e, n ?? t).all;
		i = /* @__PURE__ */ new Set();
		for (let n of jn(e, t).all) {
			for (let t of e.outByNode.get(n) ?? []) a.has(t.to) || i.add(`out:${t.to}`);
			for (let t of e.inByNode.get(n) ?? []) a.has(t.from) || i.add(`in:${t.from}`);
		}
		e.neighbors.set(r, i);
	}
	return i;
}
function Nn(e, t, n) {
	for (let r of e.outByNode.get(t) ?? []) n("out", r.to, r.animate);
	for (let r of e.inByNode.get(t) ?? []) n("in", r.from, r.animate);
}
function Pn(e, t) {
	e.set(t, (e.get(t) ?? 0) + 1);
}
function Fn(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) for (let e of n) t.add(e);
	return t;
}
function In(e, t) {
	let n = 0;
	for (let r of e) t.has(r) && n++;
	return n;
}
function Ln(e, t, n) {
	let r = n === void 0 ? -1 : e.indexOf(n);
	e.splice(r >= 0 ? r + 1 : e.length, 0, t);
}
function Rn(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		for (let n of e.nodeSlots) Pn(t, n.icon);
		for (let t of e.childGroupSlots) n(t);
	};
	return n(e), t;
}
function zn(e, t) {
	let n = 0, r = 0;
	for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
		let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
		n += Math.min(a, o), r += Math.max(a, o);
	}
	return [r === 0 ? 0 : n / r, n];
}
function Bn(e, t) {
	let [n, r] = zn(e, t);
	return {
		score: Math.round(n * 1e3) + (e.size === 0 && t.size === 0 ? 10 : 0),
		apart: e.size > 0 && t.size > 0 && r === 0
	};
}
function Vn(e, t) {
	return t ? `${e}\0${t}` : e;
}
function Hn(e, t, n) {
	let r = {
		slotId: `${kn}_n_${e.nodeSlotCount++}`,
		icon: n.icon.toLowerCase(),
		...n.mount ? { mount: n.mount } : {},
		memberNodes: /* @__PURE__ */ new Map([[t, n.id]])
	};
	return e.nodeSlotByActual.set(n.id, r), r;
}
function Un(e, t, n) {
	let { idx: r } = e, i = {
		slotId: `${kn}_g_${e.groupSlotCount++}`,
		memberGroups: /* @__PURE__ */ new Map([[t, n]]),
		childGroupSlots: [],
		nodeSlots: []
	};
	for (let a of r.directNodes.get(n) ?? []) i.nodeSlots.push(Hn(e, t, a));
	for (let a of r.childGroups.get(n) ?? []) i.childGroupSlots.push(Un(e, t, a));
	return i;
}
function Wn(e, t, n, r) {
	let i = t.map((e) => Rn(e)), a = n.map((t) => Sn(e.descNodes.get(t) ?? [])), o = t.map((t) => Fn([...t.memberGroups.values()].map((t) => Mn(e, t)))), s = n.map((t) => Mn(e, t)), c = t.map((t) => Fn([...t.memberGroups].map(([t, n]) => Mn(e, n, t)))), l = n.map((t) => Mn(e, t, r));
	return t.map((t, r) => {
		let u = [...t.memberGroups.values()], d = i[r], f = u.map((t) => e.groupById.get(t)?.icon).filter((e) => e !== void 0);
		return n.map((t, n) => {
			let i = e.writtenPeers.get(t);
			if (i !== void 0 && u.some((e) => i.has(e))) return An;
			let p = a[n], m = Bn(d, p);
			if (m.apart && In(s[n], o[r]) === 0) return -1e400;
			let h = e.groupById.get(t)?.icon, g = h && f.length > 0 ? f.includes(h) ? 40 : -20 : 0, _ = In(l[n], c[r]);
			return m.score + _ * 50 + g;
		});
	});
}
function Gn(e, t, n, r, i) {
	n.memberGroups.set(t, r), i.push([n, r]);
	let a = n.childGroupSlots, o = e.idx.childGroups.get(r) ?? [];
	if (o.length === 0) return;
	if (a.length === 0) {
		for (let n of o) a.push(Un(e, t, n));
		return;
	}
	let s = On(a.length, o.length, Wn(e.idx, a, o, t)), c = /* @__PURE__ */ new Map();
	for (let [e, t] of s) c.set(t, a[e]);
	for (let [n, r] of s) Gn(e, t, a[n], o[r], i);
	for (let n = 0; n < o.length; n++) {
		if (c.has(n)) continue;
		let r = Un(e, t, o[n]), i;
		for (let e = n - 1; e >= 0 && i === void 0; e--) i = c.get(e);
		Ln(a, r, i);
	}
}
function Kn(e, t) {
	let { idx: n } = e, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o = !0;
	for (let [s, c] of t.memberNodes) {
		let t = jn(n, s), l = o;
		o = !1, Nn(n, c, (o, s, c) => {
			if (!t.all.has(s)) {
				let e = `${o}:${s}`;
				r.set(e, !!r.get(e) || c);
				return;
			}
			if (!t.nodes.has(s)) return;
			let u = e.nodeSlotByActual.get(s);
			if (u && i.add(`${o}:${u.slotId}`), l) {
				let e = n.nodeById.get(s)?.icon.toLowerCase();
				e && Pn(a, `${o}:${e}`);
			}
		});
	}
	return {
		outside: r,
		partners: i,
		icons: a
	};
}
function qn(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	return Nn(e, n, (n, a, o) => {
		if (!t.all.has(a)) {
			let e = `${n}:${a}`;
			r.set(e, !!r.get(e) || o);
		} else if (t.nodes.has(a)) {
			let t = e.nodeById.get(a)?.icon.toLowerCase();
			t && Pn(i, `${n}:${t}`);
		}
	}), {
		outside: r,
		icons: i
	};
}
function Jn(e, t, n, r, i, a) {
	let o = 0;
	for (let [e, t] of a.outside) {
		let n = r.outside.get(e);
		n !== void 0 && (o += n === t ? 30 : 20);
	}
	Nn(e, i, (e, i) => {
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
function Yn(e, t, n) {
	let { idx: r } = e, i = jn(r, t), a = /* @__PURE__ */ new Map(), o = [];
	for (let [t, s] of n) {
		let n = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
		for (let e of t.nodeSlots) xn(n, Vn(e.icon, e.mount), e);
		for (let e of r.directNodes.get(s) ?? []) xn(c, Vn(e.icon.toLowerCase(), e.mount), e);
		for (let [t, s] of c) {
			let c = n.get(t);
			c && c.length !== 0 && (c.length === 1 && s.length === 1 ? a.set(s[0].id, c[0]) : o.push({
				slots: c,
				nodes: s,
				slotLines: c.map((t) => Kn(e, t)),
				nodeLines: s.map((e) => qn(r, i, e.id))
			}));
		}
	}
	for (let e = 0; e < 2; e++) for (let e of o) {
		let { slots: t, nodes: n } = e, o = e.slotLines.map((t) => n.map((n, o) => Jn(r, i, a, t, n.id, e.nodeLines[o]))), s = On(t.length, n.length, o);
		for (let e of n) a.delete(e.id);
		for (let [e, r] of s) a.set(n[r].id, t[e]);
	}
	return a;
}
function Xn(e, t, n, r) {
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
			Ln(i.nodeSlots, Hn(e, t, o), c);
		}
	}
}
function Zn(e, t) {
	let n = {
		idx: e,
		nodeSlotByActual: /* @__PURE__ */ new Map(),
		groupSlotCount: 0,
		nodeSlotCount: 0
	}, r = t[0], i = Un(n, r, r);
	for (let e of t.slice(1)) {
		let t = [];
		Gn(n, e, i, e, t), Xn(n, e, t, Yn(n, e, t));
	}
	return {
		rootSlot: i,
		nodeSlotByActual: n.nodeSlotByActual
	};
}
function Qn(e, t) {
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
		t.groupById.has(e) && (e === r.id || En(t.groupById, r.id, e) || En(t.groupById, e, r.id) || (n.has(r.id) || n.set(r.id, r.id), n.has(e) || n.set(e, e), i(r.id, e), a.add(r.id), o.set(e, (o.get(e) ?? 0) + 1)));
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of n.keys()) xn(s, r(e), e);
	let c = [];
	for (let e of s.values()) {
		if (e.length < 2) continue;
		let n = e.filter((n) => !e.some((e) => e !== n && En(t.groupById, e, n)));
		if (n.length < 2) continue;
		n.sort((e, n) => {
			let r = +!!a.has(e), i = +!!a.has(n);
			if (r !== i) return r - i;
			let s = o.get(e) ?? 0, c = o.get(n) ?? 0;
			return s === c ? (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0) : c - s;
		});
		let [r, ...i] = n;
		i.sort((e, n) => (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0));
		let s = [r, ...i], l = s.map((e) => Dn(t.groupById, e));
		c.push({
			members: s,
			maxDepth: Math.max(...l),
			depth: Math.min(...l)
		});
	}
	return c;
}
function $n(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		for (let a = 0; a < t.length; a++) {
			if (r === a) continue;
			let o = t[a];
			if (o.depth >= i.depth) continue;
			let s = /* @__PURE__ */ new Set(), c = !0;
			for (let t of i.members) {
				let n = o.members.find((n) => En(e.groupById, n, t));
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
function er(e) {
	if (!wn(e)) return [];
	let t = Cn.get(e);
	if (t !== void 0) return t;
	let n = Tn(e), r = $n(n, Qn(e, n));
	r.sort((e, t) => t.maxDepth - e.maxDepth || (n.groupDeclIdx.get(e.members[0]) ?? 0) - (n.groupDeclIdx.get(t.members[0]) ?? 0));
	let i = [];
	for (let e of r) {
		let t = n.groupById.get(e.members[0])?.parentId ?? null, r = e.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === t), a = Zn(n, e.members);
		i.push({
			id: e.members[0],
			members: e.members,
			isParallelSiblings: r,
			mapping: a
		});
	}
	return Cn.set(e, i), i;
}
// src/layout/flow/alike.ts
function tr() {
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
function nr(e, t) {
	let n = [], r = [], i = tr(), a = /* @__PURE__ */ new Map(), o, s = (t) => {
		o ??= ir(e);
		let n = /* @__PURE__ */ new Map();
		for (let e of t) for (let [t, r] of o.get(e) ?? []) r > (n.get(t) ?? 0) && n.set(t, r);
		return n;
	}, c = (e) => {
		let t = i.of(e);
		return [e, ...[...i.ids()].filter((n) => n !== e && i.of(n) === t)];
	}, l = er(e);
	for (let e of l) rr(e.mapping.rootSlot, i);
	for (let e of l) or(e, n, a, r, i, (e, t) => Bn(s(c(e)), s(t.flatMap(c))));
	return r.length > 0 && sr(e, t, n, i, (e, t) => Bn(s(c(e)), s(c(t)))), {
		phantomSpecs: n,
		likeLinks: r,
		kinOf: i.of
	};
}
function rr(e, t) {
	let n;
	for (let r of e.memberGroups.values()) n === void 0 ? n = r : t.join(n, r);
	for (let n of e.childGroupSlots) rr(n, t);
}
function ir(e) {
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
function ar(e, t, n) {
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
function or(e, t, n, r, i, a) {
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
			o.length !== 0 && ar(r.length, o.length, (e, t) => a(o[t].id, [...r[e].memberGroups.values()])).forEach((e, t) => {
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
function sr(e, t, n, r, i) {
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
		lr(t, o, a, p, r, c, d, i);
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
var cr = "\0group";
function lr(e, t, n, r, i, a, o, s) {
	let c = /* @__PURE__ */ new Map();
	for (let a of e) for (let e of t.get(a) ?? []) {
		let t = i.of(e), o = c.get(t);
		if (!o) {
			let r = n.get(e);
			o = {
				kind: r?.group ? cr : `${r?.icon.toLowerCase()}\u0000${r?.mount ?? ""}`,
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
		if (t.kind === cr) {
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
function ur(e, t, n) {
	let r = {
		followers: /* @__PURE__ */ new Map(),
		isFollower: new Uint8Array(e.n),
		inLike: new Uint8Array(e.n),
		twinPairs: []
	};
	return fr(e, t, r), pr(e, r, dr(e.n, e.parent, n, r.twinPairs)), r;
}
function dr(e, t, n, r) {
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
function fr(e, t, n) {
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
function pr(e, t, n) {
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
function mr(e, t, n) {
	hr(t.followers, n), gr(e, t, n);
}
function hr(e, t) {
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
function gr(e, t, n) {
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
var _r = un.width, vr = un.height, yr = 16, br = 16 + un.width / 2, xr = {
	gapFlowX: 36,
	gapPeerY: 14,
	gapFlowY: 44,
	gapPeerX: 36,
	gapBox: 32,
	gapLinked: 64,
	mainAlign: 600,
	staticDir: .5,
	mu: 1.25,
	leftFix: 8,
	leftPer: 3,
	upFix: 3,
	upPer: 1,
	ahead: 1,
	aheadFix: 100,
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
		{ cross: 6 },
		{
			aheadFix: 1.5,
			block: 1
		}
	],
	estimate: {
		length: .11,
		turn: .31,
		met: .43,
		crossed: .49,
		beside: .37,
		flowTurn: .18
	},
	drawMost: 3,
	area: .02,
	flowTurn: 1,
	block: 4,
	dead: .12,
	cross: 3,
	strip: 4,
	wide: 8,
	tall: 1.15,
	fitW: 2400,
	fitH: 1500,
	fold: 1,
	fit: 40,
	peerCost: 12,
	likeStack: 1e6,
	likeLate: 1,
	round: 1,
	settle: 6,
	settlePlaces: 2,
	settleTries: 48,
	settleDraw: 3,
	effort: 1e5,
	wFlow: 1,
	wBack: 1,
	wStatic: .7,
	rounds: 2,
	fullSearchKids: 4
}, Sr = 70, Cr = 10, wr = {
	length: .16,
	turn: .25,
	met: 2,
	crossed: .8,
	shared: .4,
	beside: .5
}, Tr = {
	crossed: 0,
	beside: 0
}, Er = (e, t) => e.x2 > t.x1 - Cr && t.x2 > e.x1 - Cr && e.y2 > t.y1 - Cr && t.y2 > e.y1 - Cr;
function Dr(e, t) {
	Tr.crossed = 0, Tr.beside = 0;
	let n = e.at, r = t.at;
	for (let e = 0; e + 3 < n.length; e += 2) {
		let t = n[e + 1] === n[e + 3], i = t ? e : e + 1, a = Math.min(n[i], n[i + 2]), o = Math.max(n[i], n[i + 2]), s = n[t ? e + 1 : e];
		for (let e = 0; e + 3 < r.length; e += 2) {
			let n = r[e + 1] === r[e + 3], i = n ? e : e + 1, c = Math.min(r[i], r[i + 2]), l = Math.max(r[i], r[i + 2]), u = r[n ? e + 1 : e];
			t === n ? Math.abs(s - u) < Cr && Math.min(o, l) - Math.max(a, c) > 12 && Tr.beside++ : u > a + 2 && u < o - 2 && s > c + 2 && s < l - 2 && Tr.crossed++;
		}
	}
}
var Or = (e, t) => e.u === t.u || e.u === t.v || e.v === t.u || e.v === t.v;
function kr(e) {
	let t = 0, n = e[0], r = e[1], i = n, a = r;
	for (let o = 2; o < e.length; o += 2) {
		let s = e[o], c = e[o + 1];
		t += Math.abs(s - e[o - 2]) + Math.abs(c - e[o - 1]), n = Math.min(n, s), r = Math.min(r, c), i = Math.max(i, s), a = Math.max(a, c);
	}
	let o = wr.length * t / (_r + 36) + wr.turn * (e.length / 2 - 2);
	return {
		at: e,
		length: t,
		cost: o,
		met: -1,
		x1: n,
		y1: r,
		x2: i,
		y2: a
	};
}
function Ar(e, t, n, r) {
	let i = Math.abs(n - e), a = Math.abs(r - t), o = (i) => [
		e,
		t,
		e,
		i,
		n,
		i,
		n,
		r
	], s = (i) => [
		e,
		t,
		i,
		t,
		i,
		r,
		n,
		r
	], c = [];
	if (a <= 4) c.push([
		e,
		t,
		n,
		t
	]);
	else if (i <= 4) c.push([
		e,
		t,
		e,
		r
	]);
	else {
		if (c.push([
			e,
			t,
			n,
			t,
			n,
			r
		], [
			e,
			t,
			e,
			r,
			n,
			r
		]), c.push(s((e + n) / 2)), i > 260) {
			let t = Math.sign(n - e) * Sr;
			c.push(s(e + t), s(n - t));
		}
		if (c.push(o((t + r) / 2)), a > 260) {
			let e = Math.sign(r - t) * Sr;
			c.push(o(t + e), o(r - e));
		}
	}
	return i > 4 && c.push(o(Math.min(t, r) - Sr), o(Math.max(t, r) + Sr)), a > 4 && c.push(s(Math.min(e, n) - Sr), s(Math.max(e, n) + Sr)), c.map(kr).sort((e, t) => e.cost - t.cost);
}
function jr(e, t) {
	let [n, r, i, a] = [
		e[t],
		e[t + 1],
		e[t + 2],
		e[t + 3]
	];
	return r === a ? n < i ? 1 : 2 : r < a ? 4 : 8;
}
function Mr(e, t, n) {
	let r = Array(e.n), i = [];
	for (let n = 1; n < e.n; n++) {
		let a = (e.isGroup[n] ? t.groups : t.nodes)[e.ids[n]];
		r[n] = a, a && !e.isGroup[n] && i.push(n);
	}
	let a = ({ at: e }, t, n) => {
		let a = 0;
		for (let o = 0; o + 3 < e.length; o += 2) {
			let s = Math.min(e[o], e[o + 2]), c = Math.max(e[o], e[o + 2]), l = Math.min(e[o + 1], e[o + 3]), u = Math.max(e[o + 1], e[o + 3]), d = l === u;
			for (let e of i) {
				let i = r[e];
				(d ? Math.abs(i.y + 50 - l) < 44 && i.x + i.width > s + 8 && i.x < c - 8 : Math.abs(i.x + i.width / 2 - s) < 40 && i.y + 100 > l + 8 && i.y < u - 8) && e !== t && e !== n && a++;
			}
		}
		return a;
	}, o = 0, s = [];
	for (let { u: t, v: n, kind: i } of e.edges) {
		let a = r[t], c = r[n];
		if (!a || !c) continue;
		let l = a.x + a.width / 2, u = e.isGroup[t] ? a.y + a.height / 2 : a.y + 50, d = c.x + c.width / 2, f = e.isGroup[n] ? c.y + c.height / 2 : c.y + 50, p = Math.abs(l - d) + Math.abs(u - f);
		e.isGroup[t] || e.isGroup[n] ? o += p : s.push({
			u: t,
			v: n,
			flow: i === 0,
			span: p,
			ways: Ar(l, u, d, f)
		});
	}
	s.sort((e, t) => e.span - t.span);
	let c = (e, t, n) => {
		t.met < 0 && (t.met = a(t, e.u, e.v));
		let r = t.cost + wr.met * t.met;
		for (let i = 0; i < s.length && r < n; i++) {
			let n = s[i];
			n !== e && n.laid && Er(t, n.laid) && (Dr(t, n.laid), (Tr.crossed !== 0 || Tr.beside !== 0) && (r += Or(e, n) ? wr.shared * Tr.crossed : wr.crossed * Tr.crossed + wr.beside * Tr.beside));
		}
		return r;
	};
	for (let e = 0; e < 2; e++) for (let e of s) {
		let t = e.laid ?? e.ways[0], n = c(e, t, 1e400);
		for (let r of e.ways) {
			if (r.cost >= n) break;
			if (r === t) continue;
			let i = c(e, r, n);
			i < n && (n = i, t = r);
		}
		e.laid = t;
	}
	let l = 0, u = 0, d = 0, f = 0, p = new Uint8Array(e.n), m = new Uint8Array(e.n);
	for (let e = 0; e < s.length; e++) {
		let t = s[e], n = t.laid, r = n.at.length - 4;
		o += n.length, l += r / 2, u += n.met, t.flow && (m[t.u] = m[t.u] | jr(n.at, 0), p[t.v] = p[t.v] | jr(n.at, r));
		for (let r = e + 1; r < s.length; r++) {
			let e = s[r];
			Er(n, e.laid) && !Or(t, e) && (Dr(n, e.laid), d += Tr.crossed, f += Tr.beside);
		}
	}
	let h = 0;
	for (let e of i) p[e] && m[e] && (p[e] & m[e]) === 0 && h++;
	return n.length * o / (_r + 36) + n.turn * l + n.met * u + n.crossed * d + n.beside * f + n.flowTurn * h;
}
// src/layout/flow/judge.ts
function Nr(e, t, n) {
	if (n) {
		let n = t.x + t.width / 2 - (e.x + e.width / 2);
		return n < -44 || n <= 44 && t.y < e.y - 44;
	}
	return t.x + t.width <= e.x + 1 || t.y + t.height <= e.y + 1 && t.x < e.x + e.width - 1;
}
function Pr(e, t) {
	return (e.unstacked ?? 0) - (t.unstacked ?? 0) || (e.astray ?? 0) - (t.astray ?? 0);
}
var Fr = 6;
function Ir(e) {
	let { crossings: t, sharedCrossings: n, railBends: r, railLen: i, flowTurns: a = 0 } = e.lines;
	return t + .5 * n + .25 * (r + a) + .1 * i + Fr * (e.over - 1);
}
function Lr(e, t) {
	let n = 1e400, r = 1e400, i = -1e400, a = -1e400;
	for (let t of [...Object.values(e.nodes), ...Object.values(e.groups)]) n = Math.min(n, t.x), r = Math.min(r, t.y), i = Math.max(i, t.x + t.width), a = Math.max(a, t.y + t.height);
	if (i < n) return .5;
	let o = (i - n) / t.fitW, s = (a - r) / t.fitH;
	return Math.max(.5, s, o < 1 ? 1 - .5 * (1 - o) / .30000000000000004 : o);
}
function Rr(e, t, n, r) {
	return Mr(e, t, r.estimate) + Fr * (n - 1);
}
// src/layout/flow/networkSimplex.ts
function zr(e, t, n, r, i, a, o = !1) {
	let s = t.length, c = Int32Array.from(t), l = Int32Array.from(n), u = Float64Array.from(r), d = Float64Array.from(i), f = new Int32Array(e + 1);
	for (let e = 0; e < s; e++) f[c[e] + 1] = f[c[e] + 1] + 1, f[l[e] + 1] = f[l[e] + 1] + 1;
	for (let t = 0; t < e; t++) f[t + 1] = f[t + 1] + f[t];
	let p = new Int32Array(2 * s);
	{
		let t = f.slice(0, e);
		for (let e = 0; e < s; e++) {
			let n = c[e], r = l[e];
			p[t[n]] = e, t[n] = t[n] + 1, p[t[r]] = e, t[r] = t[r] + 1;
		}
	}
	let m = new Float64Array(e);
	{
		let t = new Int32Array(e);
		for (let e = 0; e < s; e++) t[l[e]] = t[l[e]] + 1;
		let n = [];
		for (let r = 0; r < e; r++) t[r] === 0 && n.push(r);
		for (let e = 0; e < n.length; e++) {
			let r = n[e];
			for (let e = f[r]; e < f[r + 1]; e++) {
				let i = p[e];
				if (c[i] !== r) continue;
				let a = l[i], o = m[r] + u[i];
				o > m[a] && (m[a] = o), t[a] = t[a] - 1, t[a] === 0 && n.push(a);
			}
		}
		if (n.length < e) {
			if (o) return null;
			m.fill(0);
			for (let t = 0;; t++) {
				let n = !1;
				for (let e = 0; e < s; e++) {
					let t = m[c[e]] + u[e];
					t > m[l[e]] + 1e-6 && (m[l[e]] = t, n = !0);
				}
				if (!n) break;
				if (t >= e) return null;
			}
		}
	}
	if (e <= 1 || s === 0) return m;
	let h = (e) => m[l[e]] - m[c[e]] - u[e], g = new Uint8Array(e), _ = new Uint8Array(s), v = new Int32Array(e), y = new Int32Array(s), b = new Int32Array(e), x = 0, S = 1;
	g[0] = 1, v[0] = 0;
	let C = [0], w = new Uint8Array(e);
	for (let t = 1;; t++) {
		for (; C.length > 0;) {
			let e = C.pop(), t = !w[e];
			w[e] = 1;
			for (let n = f[e]; n < f[e + 1]; n++) {
				let r = p[n], i = c[r] === e ? l[r] : c[r];
				g[i] || (h(r) === 0 ? (g[i] = 1, _[r] = 1, v[S++] = i, C.push(i)) : t && (y[x++] = r));
			}
		}
		if (S >= e) break;
		let n = -1, r = 1e400, i = 0;
		for (let e = 0; e < x; e++) {
			let t = y[e];
			if (g[c[t]] === g[l[t]]) continue;
			y[i++] = t;
			let a = h(t);
			(a < r || a === r && t < n) && (r = a, n = t);
		}
		if (x = i, n < 0) break;
		let a = g[c[n]] ? r : -r;
		for (let e = 0; e < S; e++) {
			let t = v[e];
			m[t] = m[t] + a;
		}
		let o = [];
		for (let e = 0; e < x; e++) {
			let n = y[e];
			if (h(n) !== 0) continue;
			let r = g[c[n]] ? c[n] : l[n];
			b[r] !== t && (b[r] = t, o.push(r));
		}
		o.sort((e, t) => e - t);
		for (let e of o) C.push(e);
	}
	if (S < e) return m;
	let T = new Int32Array(e).fill(-1), E = new Int32Array(e).fill(-1), D = new Int32Array(e), O = new Int32Array(e), k = new Int32Array(e), A = new Float64Array(s), j = new Int32Array(e), M = new Int32Array(e), N = (e, t) => {
		let n = t, r = 0;
		for (j[0] = e, M[e] = f[e], D[e] = t; r >= 0;) {
			let e = j[r], t = f[e + 1], i = E[e], a = M[e];
			for (; a < t && (_[p[a]] === 0 || p[a] === i);) a++;
			if (a === t) {
				O[e] = n, k[n - 1] = e, n++, r--;
				continue;
			}
			M[e] = a + 1;
			let o = p[a], s = c[o] === e, d = s ? l[o] : c[o];
			T[d] = e, E[d] = o, m[d] = m[e] + (s ? u[o] : -u[o]), D[d] = n, M[d] = f[d], j[++r] = d;
		}
		return n;
	};
	N(0, 1);
	for (let t = 0; t < e; t++) {
		let e = k[t];
		if (e === 0) continue;
		let n = E[e], r = c[n] === e, i = d[n];
		for (let t = f[e]; t < f[e + 1]; t++) {
			let a = p[t];
			if (a === n) continue;
			let o = c[a] === e, s = o ? l[a] : c[a], u = o === r;
			if (i += u ? d[a] : -d[a], _[a] && T[s] === e && E[s] === a) {
				let e = A[a];
				i += u ? -e : e;
			}
		}
		A[n] = i;
	}
	let P = (e, t) => D[t] <= O[e] && O[e] <= O[t], F = (e, t, n, r) => {
		let i = e;
		for (; !P(t, i);) {
			let e = E[i];
			c[e] === i === r ? A[e] = A[e] + n : A[e] = A[e] - n, i = T[i];
		}
		return i;
	};
	for (let t = 0; t < a; t++) {
		let t = -1;
		for (let n = 1; n < e; n++) if (A[E[n]] < -1e-9) {
			t = n;
			break;
		}
		if (t < 0) break;
		let n = E[t], r = l[n] === t, i = 2 * (O[t] - D[t] + 1) <= e, a = -1, o = 1e400, s = i ? D[t] : 1, u = i ? O[t] : e;
		for (let e = s; e <= u; e++) {
			if (!i && e === D[t]) {
				e = O[t];
				continue;
			}
			let n = k[e - 1];
			for (let e = f[n]; e < f[n + 1]; e++) {
				let n = p[e];
				if (!_[n] && r === P(c[n], t) && r !== P(l[n], t)) {
					let e = h(n);
					(e < o || e === o && n < a) && (o = e, a = n);
				}
			}
		}
		if (a < 0) break;
		let d = A[n], m = F(c[a], l[a], d, !0);
		F(l[a], c[a], d, !1), A[a] = -d, A[n] = 0, _[n] = 0, _[a] = 1, N(m, D[m]);
	}
	let I = 1e400;
	for (let t = 0; t < e; t++) m[t] < I && (I = m[t]);
	for (let t = 0; t < e; t++) m[t] = m[t] - I;
	return m;
}
// src/layout/flow/order.ts
function Br(e, t, n) {
	for (let r = 1; r < t; r++) {
		let t = e[r], i = n[t], a = r - 1;
		for (; a >= 0 && n[e[a]] > i;) e[a + 1] = e[a], a--;
		e[a + 1] = t;
	}
}
function Vr(e, t, n, r) {
	let i = 0;
	for (let a = 1; a < t; a++) {
		let t = e[a], o = n[t], s = a - 1;
		for (; s >= 0 && n[e[s]] > o;) if (e[s + 1] = e[s], s--, ++i > r) return e[s + 1] = t, !1;
		e[s + 1] = t;
	}
	return !0;
}
function Hr(e, t, n, r) {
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
		s - t < n - s ? (Hr(e, t, s, r), t = s + 1) : (Hr(e, s + 1, n, r), n = s);
	}
	for (let i = t + 1; i <= n; i++) {
		let n = e[i], a = r[n], o = i - 1;
		for (; o >= t && r[e[o]] > a;) e[o + 1] = e[o], o--;
		e[o + 1] = n;
	}
}
function Ur(e, t, n) {
	t <= 24 ? Br(e, t, n) : Hr(e, 0, t - 1, n);
}
function Wr(e, t) {
	let n = Math.max(1, Math.min(t, e.length)), r = [], i = 0;
	for (let t = 0; t < n; t++) {
		let a = Math.floor(e.length / n) + +(t < e.length % n);
		r.push(e.slice(i, i + a)), i += a;
	}
	return r;
}
function Gr(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) for (let n of e) t.push(n);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	return {
		P: t,
		M: n
	};
}
function Kr(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) t.push(e);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) n.push(r);
	return {
		P: t,
		M: n
	};
}
// src/layout/flow/engine.ts
var qr = 1, Jr = 3, Z = 50, Yr = 0, Q = vr, $ = _r, Xr = yr, Zr = 32, Qr = 44, $r = br, ei = 2, ti = 12, ni = class {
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
	gx;
	gr;
	gy;
	gb;
	areaBuf;
	rootIso;
	piece;
	pieces = [];
	pieceLined = [];
	memb;
	membId = 0;
	names;
	withLabels = !1;
	linesAlone = !1;
	stackCopies = !1;
	oneRow = [];
	used = 0;
	pinSide;
	bandOf;
	rowHead;
	rowTail;
	rowsOfGroups;
	isoOf;
	lines = 0;
	pinsOf;
	copies = [];
	alike = [];
	free;
	lower;
	piles = [];
	pilePairs = [];
	columns = [];
	columnPairs = [];
	columnLive;
	misdrawn = 0;
	astray = 0;
	leadOf;
	peers = /* @__PURE__ */ new Map();
	ordBuf;
	minxBuf;
	intGapY;
	fastX;
	yDirty;
	yH;
	yRel;
	yOrdBuf;
	xDirty;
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
	sweepTurnMark;
	sweepStamp = 0;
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
	wayBuf;
	wayNodes;
	segAy;
	segBy;
	segMaxX;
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
	lastSolveS = -1;
	lastSolveLen = -1;
	lastSolveFast = !1;
	activeStamp = 0;
	filledStamp = -1;
	listNodes = 0;
	emptyBuf;
	nEmpty = 0;
	allListed = !1;
	verifyCaches;
	curHasSweepTurn = !1;
	lastCostValid = !1;
	lastCostS = -1;
	lastCrossings = 0;
	lastHit;
	backBuf;
	lastRound = 0;
	nodeIndexDirty = !1;
	pendingRebuild = !1;
	pendingNN = 0;
	pendingStamp = 0;
	pendingSortY = !1;
	pendingSortX = !1;
	nodeMark;
	nodeStamp = 0;
	lean = !1;
	copyMaps;
	evals = 0;
	constructor(e, t, n) {
		this.m = e, this.names = e, this.free = new Uint8Array(Math.max(1, e.edges.length)), this.lower = Float64Array.from(e.edges, (t) => Math.abs(e.loop[t.u] - e.loop[t.v])), this.prm = t;
		let r = e.n;
		this.nodeMark = new Int32Array(r), this.P = Array.from({ length: r }, () => []), this.M = Array.from({ length: r }, () => []), this.pp = new Int32Array(r), this.pm = new Int32Array(r), this.layered = new Uint8Array(r), this.orient = new Uint8Array(r), this.ranks = Array.from({ length: r }, () => []), this.active = new Uint8Array(r).fill(1), this.wayBuf = new Uint8Array(r), this.wayNodes = new Int32Array(r), this.emptyBuf = new Int32Array(r), this.gx = new Float64Array(r), this.gr = new Float64Array(r), this.gy = new Float64Array(r), this.gb = new Float64Array(r), this.areaBuf = new Float64Array(r), this.memb = new Int32Array(r), this.leadOf = new Int32Array(r).fill(-1);
		for (let [t, n] of e.followers) for (let e of n) this.leadOf[e.target] = t;
		for (let [t, n] of e.followers) {
			let r = [{
				box: t,
				fromLead: new Map(e.kids[t].map((e) => [e, e])),
				written: !0
			}, ...n.map((e) => ({
				box: e.target,
				fromLead: e.map,
				written: e.written
			}))];
			for (let e of r) {
				let t = /* @__PURE__ */ new Map();
				for (let [n, r] of e.fromLead) t.set(r, n);
				let n = this.peers.get(e.box) ?? [];
				for (let i of r) {
					if (i === e) continue;
					let r = /* @__PURE__ */ new Map();
					for (let [e, n] of t) {
						let t = i.fromLead.get(n);
						t !== void 0 && r.set(e, t);
					}
					n.push({
						box: i.box,
						to: r,
						written: e.written && i.written
					});
				}
				this.peers.set(e.box, n);
			}
		}
		{
			let n = Array.from({ length: r }, () => []), i = new Uint8Array(r), a = (e) => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;
			for (let t of e.edges) t.kind === 0 && a(t) && (i[t.cv] = 1);
			let o = Array.from({ length: r }, () => /* @__PURE__ */ new Set());
			for (let [t, n] of e.feeds) o[n].add(t);
			let s = Array.from({ length: r }, () => []);
			for (let t of e.edges) t.kind !== 1 && a(t) && (t.kind === 0 && !t.reply && s[t.cv].push(t.cu), t.kind !== 0 && i[t.cv] || n[t.cv].push(t.cu));
			let c = new Int32Array(r).fill(-1), l = (e) => {
				if (c[e] >= 0) return c[e];
				c[e] = 0;
				let t = 0;
				for (let r of n[e]) t = Math.max(t, l(r) + 1);
				return c[e] = t, t;
			}, u = (e, t) => {
				let n = /* @__PURE__ */ new Set([e]), r = [e];
				for (let e = 0; e < r.length; e++) for (let i of s[r[e]]) {
					if (i === t) return !0;
					n.has(i) || (n.add(i), r.push(i));
				}
				return !1;
			}, d = (e, t) => ![...o[e]].some((e) => e !== t && o[t].has(e)) && (u(e, t) || u(t, e)), f = (t, n = !1) => {
				let r = new Map(e.kids[t].map((e) => [e, e])), i = t;
				for (let t = this.leadOf[i]; t >= 0; t = this.leadOf[i]) {
					let a = (e.followers.get(t) ?? []).find((e) => e.target === i);
					if (n && !a?.written) break;
					let o = /* @__PURE__ */ new Map();
					for (let [e, t] of a?.map ?? []) o.set(t, e);
					let s = /* @__PURE__ */ new Map();
					for (let [e, t] of r) {
						let n = o.get(t);
						n !== void 0 && s.set(e, n);
					}
					r = s, i = t;
				}
				let a = [], o = (t, r) => {
					a.push(r);
					for (let i of e.followers.get(t) ?? []) {
						if (n && !i.written) continue;
						let e = /* @__PURE__ */ new Map();
						for (let [t, n] of r) {
							let r = i.map.get(n);
							r !== void 0 && e.set(t, r);
						}
						o(i.target, e);
					}
				};
				return o(i, r), a;
			}, p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Set();
			for (let t of e.twinPairs) {
				if (!t.siblings) continue;
				let e = p.get(t.a) ?? [t.a];
				e.push(t.b), p.set(t.a, e), t.written && m.add(t.a);
			}
			let h = /* @__PURE__ */ new Map();
			for (let t of e.twinPairs) {
				if (t.siblings || !t.written) continue;
				let n = `${t.a} ${e.parent[t.b]}`;
				h.set(n, [...h.get(n) ?? [], t.b]);
			}
			for (let e of h.values()) {
				if (e.length < 2) continue;
				let t = -1 - e[0];
				p.set(t, e), m.add(t);
			}
			for (let [n, r] of p) {
				r.sort((e, t) => e - t);
				let i = m.has(n) && t.likeStack > 0;
				if (i) {
					let t = f(e.parent[r[0]], !0);
					for (let n of t) {
						let t = r.map((e) => n.get(e) ?? -1);
						if (t.some((t) => t < 0 || e.phantom[t]) || !t.some((t) => e.likeOf[t] >= 0)) continue;
						let i = new Map(r.map((e, n) => [e, t[n]]));
						r.sort((e, t) => i.get(e) - i.get(t));
						break;
					}
					let n = !0;
					for (let i = 0; n && i < r.length; i++) for (let a = i + 1; n && a < r.length; a++) for (let o of t) {
						let t = o.get(r[i]), s = o.get(r[a]);
						if (!(t === void 0 || s === void 0 || e.phantom[t] || e.phantom[s]) && !d(t, s)) {
							n = !1;
							break;
						}
					}
					i = !n;
				}
				for (let e = 0; e < r.length; e++) for (let t = e + 1; t < r.length; t++) {
					let n = r[e], a = r[t];
					i ? this.alike.push([n, a]) : ([...o[n]].some((e) => e !== a && o[a].has(e)) || l(n) === l(a)) && this.copies.push([n, a]);
				}
				i && this.piles.push(r.slice()), (i || this.copies.some(([e]) => r.includes(e))) && this.freeShared(new Set(r), a);
			}
			for (let t of this.piles) for (let n of f(e.parent[t[0]])) {
				let r = t.map((e) => n.get(e));
				if (r.some((e) => e === void 0)) continue;
				let i = r.map((e) => this.partsOf(e)), a = i[0];
				if (i.some((e) => e.root !== a.root)) continue;
				let o = [];
				for (let [t, n] of a.parts) for (let r = 1; r < i.length; r++) {
					let a = i[r].parts.get(t);
					a !== void 0 && a !== n && (o.push(2 * n, 2 * a), e.isGroup[n] && o.push(2 * n + 1, 2 * a + 1));
				}
				let s = e.parent[r[0]];
				this.columns.push({
					box: s,
					members: r,
					vars: Int32Array.from(o)
				});
			}
			for (let e = 0; e < this.columns.length; e++) for (let t = e + 1; t < this.columns.length; t++) this.columns[e].box === this.columns[t].box && this.columnPairs.push([e, t]);
		}
		this.columnLive = new Uint8Array(this.columns.length);
		for (let t = 0; t < this.piles.length; t++) for (let n = t + 1; n < this.piles.length; n++) {
			let r = this.piles[t], i = this.piles[n];
			e.parent[r[0]] === e.parent[i[0]] && this.pilePairs.push([t, n]);
		}
		this.bandOf = new Int32Array(r), this.rowHead = new Uint8Array(r), this.rowTail = new Uint8Array(r), this.rowsOfGroups = new Uint8Array(r), this.isoOf = Array(r).fill(void 0), this.pinSide = new Int8Array(r).fill(-1), this.pinsOf = Array(r).fill(void 0);
		let i = !1;
		for (let t = 1; t < r; t++) {
			if (!e.mounted[t]) continue;
			i = !0;
			let n = e.parent[t], r = 0, a = 0;
			for (let i of e.edges) i.kind === 0 && (i.v === t && !this.inside(i.u, n) && r++, i.u === t && !this.inside(i.v, n) && a++);
			this.pinSide[t] = +(a > r);
			let o = this.pinsOf[n] ?? [];
			o.push(t), this.pinsOf[n] = o;
		}
		for (let t of this.pinsOf) t?.sort((t, n) => e.flowIdx[t] - e.flowIdx[n] || t - n);
		if (i && e.followers.size > 0) {
			let t = new Uint8Array(r), n = (r) => {
				if (t[r]) return;
				t[r] = 1;
				let i = this.pinsOf[r];
				for (let t of e.followers.get(r) ?? []) {
					let e = this.pinsOf[t.target];
					if (t.written && i && e) {
						let n = /* @__PURE__ */ new Map();
						i.forEach((e, r) => {
							let i = t.map.get(e);
							i !== void 0 && n.set(i, r);
						}), e.sort((e, t) => (n.get(e) ?? i.length) - (n.get(t) ?? i.length));
					}
					n(t.target);
				}
			};
			for (let t of e.followers.keys()) e.isFollower[t] || n(t);
		}
		this.ordBuf = new Int32Array(Math.max(1, e.edges.length)), this.minxBuf = new Float64Array(Math.max(1, e.edges.length)), this.verifyCaches = n?.verifyCaches === !0, this.intGapY = n?.intGapY !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowY) && Number.isInteger(t.gapPeerY);
		let a = Math.min(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX), o = Math.max(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX);
		this.fastX = n?.fastX !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowX) && Number.isInteger(t.gapPeerX) && a >= 0 && $ + a >= o, this.yDirty = new Uint8Array(r).fill(1), this.yH = new Float64Array(r), this.yRel = new Float64Array(r), this.yOrdBuf = new Int32Array(r), this.xDirty = new Uint8Array(r).fill(1), this.xW = new Float64Array(r), this.xRel = new Float64Array(r), this.xHasIn = new Uint8Array(r), this.xEdgeH = Array(r).fill(void 0), this.xEdgeL = Array(r).fill(void 0);
		let s = 2 * r;
		this.vOwner = new Int32Array(s), this.vStart = new Int32Array(s), this.vEnd = new Int32Array(s);
		for (let t = 0; t < r; t++) e.isGroup[t] ? (this.vOwner[2 * t] = t, t > 0 && (this.vOwner[2 * t + 1] = e.parent[t])) : this.vOwner[2 * t] = e.parent[t];
		this.listBuf = new Int32Array(r), this.boxSt = new Int32Array(r);
		let c = Math.max(1, e.edges.length);
		this.sweepTurnMark = new Int32Array(c), this.flowBuf = new Int32Array(c), this.tripBuf = new Int32Array(c), this.stillBuf = new Int32Array(c), this.rxX = new Float64Array(s), this.rxMark = new Int32Array(s), this.rxSt = new Int32Array(s), this.rxInSt = new Int32Array(s), this.rxExtraHead = new Int32Array(s), this.rxExtraMark = new Int32Array(s);
		let l = this.columns.reduce((e, t) => e + t.vars.length, 0);
		this.rxExtraTo = new Int32Array(c + l), this.rxExtraLen = new Float64Array(c + l), this.rxExtraNext = new Int32Array(c + l), this.nodesBuf = new Int32Array(r), this.byYId = new Int32Array(r), this.byYTop = new Float64Array(r), this.byYLeft = new Float64Array(r), this.byXId = new Int32Array(r), this.byXLeft = new Float64Array(r), this.byXTop = new Float64Array(r), this.nodeYLo = new Int32Array(r), this.nodeYHi = new Int32Array(r), this.nodeXLo = new Int32Array(r), this.nodeXHi = new Int32Array(r), this.segAy = new Float64Array(c), this.segBy = new Float64Array(c), this.segMaxX = new Float64Array(c), this.pMinX = new Float64Array(c), this.pMaxX = new Float64Array(c), this.pMinY = new Float64Array(c), this.pMaxY = new Float64Array(c), this.pAy = new Float64Array(c), this.pBy = new Float64Array(c), this.pDx = new Float64Array(c), this.pDy = new Float64Array(c), this.pC = new Float64Array(c), this.lastHit = new Int32Array(c), this.backBuf = new Int32Array(c), this.rootIso = new Uint8Array(r), this.piece = new Int32Array(r).fill(-1);
		{
			let t = e.kids[0], n = dr(r, e.parent, e.edges, e.twinPairs), i = /* @__PURE__ */ new Map();
			for (let e of t) {
				let t = n[e], r = i.get(t) ?? [];
				r.push(e), i.set(t, r);
			}
			let a = (t) => t.some((t) => e.connected[t]), o = (e) => a(e) ? e.length > 1 ? 0 : 1 : 2;
			this.pieces = [...i.values()].sort((t, n) => {
				let r = o(t), i = o(n);
				return r === i ? r < 2 ? t[0] - n[0] : e.ids[t[0]] < e.ids[n[0]] ? -1 : 1 : r - i;
			}), this.pieceLined = this.pieces.map(a), this.pieces.forEach((e, t) => {
				for (let n of e) this.piece[n] = t;
			});
			let s = this.pieces.map(() => []), c = this.pieces.map(() => []);
			for (let { u: t, v: n } of e.edges) s[this.pieceOf(t)].push(t), c[this.pieceOf(t)].push(n);
			this.oneRow = s.map((e, t) => {
				let n = new Set(c[t]), r = new Set(e.filter((e) => !n.has(e)));
				return new Set(e).size === e.length && n.size === e.length && r.size === 1;
			}), this.usePiece(0);
		}
	}
	dirtyYGroup(e) {
		let t = this.m.parent, n = this.yDirty, r = this.xDirty;
		for (let i = e; i >= 0 && (!n[i] || !r[i]); i = t[i]) n[i] = 1, r[i] = 1;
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
		let l = e === 0 ? 0 : Xr, u = this.xW, d = this.vStart, f = this.vEnd, p = 2 * e, m = p + 1;
		if (c === 0) {
			let t = e === 0 ? 0 : pn.width + 2 * Xr;
			u[e] = t, d[p] = 0, t > 0 ? (this.ensureXCap(e, 1), this.xEdgeH[e][0] = m, this.xEdgeL[e][0] = t, f[p] = 1) : f[p] = 0, a[e] = 0;
			return;
		}
		this.ensureXCap(e, (c * (c - 1) >> 1) + 2 * c);
		let h = this.xEdgeH[e], g = this.xEdgeL[e], _ = 0, v = this.xRel, y = this.xHasIn;
		for (let e = 0; e < c; e++) v[o[e]] = l, y[e] = 0;
		let b = this.pm, x = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX, S = this.prm.gapBox, C = this.prm.gapLinked, w = t.boxLinked, T = t.n, E = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = v[t] + (n ? u[t] : $), a = r + l;
			a > E && (E = a);
			let s = n ? 2 * t + 1 : 2 * t, p = _;
			d[s] = p;
			let D = b[t], O = 0x7fffffff;
			for (let a = e + 1; a < c; a++) {
				let e = o[a], s = b[e];
				if (D >= s || s > O) continue;
				O = s, y[a] = 1;
				let c = n || i[e] ? w.has(t < e ? t * T + e : e * T + t) ? C : S : x;
				h[_] = 2 * e, g[_] = n ? c : $ + c, _++;
				let l = r + c;
				l > v[e] && (v[e] = l);
			}
			_ === p && (h[_] = m, g[_] = n ? l : $ + l, _++), f[s] = _;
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
	setActive(e, t) {
		this.active[e] !== t && (this.active[e] = t, this.activeStamp++);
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
		if (this.columns.length > 0 && !this.linesAlone && (l = ++this.rxExtraStamp, u = this.tieColumns(e, o, l), u < 0)) {
			for (let e = 1; e < t; e++) {
				let t = a[e], n = o[2 * i[t]] + c[t];
				o[2 * t] = n, r[t] && (o[2 * t + 1] = n + s[t]);
			}
			o[2 * e + 1] = s[e], l = ++this.rxExtraStamp, u = 0;
		}
		let d = ++this.sweepStamp, f = !1, p = this.sweepTurnMark, m = n.rulesEdges[e], h = n.eU, g = n.eV, _ = n.eCu, v = n.eCv, y = n.eLca, b = n.eKind, x = this.memb, S = this.membId, C = this.pp, w = this.pm, T = this.layered, E = this.orient, D = this.bandOf, O = this.rowTail, k = this.rowHead, A = this.free, j = this.flowBuf, M = this.tripBuf, N = this.stillBuf, P = n.eWork, F = this.prm.ahead > 0, I = $ + this.prm.gapFlowX, L = 0, R = 0, ee = 0, te = !1, z = this.allListed;
		for (let e = 0; e < m.length; e++) {
			let t = m[e], n = _[t], r = v[t];
			if (C[n] < C[r] ? w[n] < w[r] : w[r] < w[n]) continue;
			let i = h[t], a = g[t];
			if (!z && (x[i] !== S || x[a] !== S)) continue;
			let s = y[t];
			if (T[s] && E[s] >= 2 && D[r] > D[n]) D[r] === D[n] + 1 && O[n] === 1 && k[r] === 1 && (p[t] = d, f = !0);
			else {
				let e = b[t];
				if (e === 0) {
					let e = o[2 * i];
					F && P[t] === 0 ? M[R++] = t : (j[L++] = t, F && C[r] < C[n] && (e += I)), o[2 * a] < e && (te = !0);
				} else if (e !== 1 && !A[t]) {
					N[ee++] = t;
					let e = o[2 * i];
					F && P[t] === 1 && C[r] < C[n] && (e += I), o[2 * a] < e && (te = !0);
				}
			}
		}
		if (this.curHasSweepTurn = f, !te) return o;
		for (let e = 0; e < R; e++) j[L++] = M[e];
		for (let e = 0; e < ee; e++) j[L++] = N[e];
		let ne = this.xEdgeH, re = this.xEdgeL, ie = this.vOwner, B = this.vStart, ae = this.vEnd, oe = 2 * e + 1, se = this.rxMark, ce = this.rxSt, V = this.rxInSt, H = this.rxExtraHead, U = this.rxExtraMark, W = this.rxExtraTo, G = this.rxExtraLen, le = this.rxExtraNext;
		l === 0 && (l = ++this.rxExtraStamp);
		let K = this.rxReachStamp, q = this.rxRaiseStamp;
		for (let e = 0; e < L; e++) {
			let t = j[e], n = 2 * h[t], r = 2 * g[t], i = o[n], a = o[r], s = F && P[t] === 1 && C[v[t]] < C[_[t]] ? I : 0;
			if (a <= i) {
				K++;
				let e = 0;
				ce[e++] = r, se[r] = K;
				let t = !1;
				for (; e > 0;) {
					let r = ce[--e];
					if (r !== oe) {
						let a = B[r], s = ae[r];
						if (a < s) {
							let c = ne[ie[r]];
							for (let r = a; r < s; r++) {
								let a = c[r];
								if (a === n) {
									t = !0;
									break;
								}
								se[a] !== K && (se[a] = K, o[a] <= i && (ce[e++] = a));
							}
							if (t) break;
						}
					}
					if (U[r] === l) {
						for (let a = H[r]; a !== -1; a = le[a]) {
							let r = W[a];
							if (r === n) {
								t = !0;
								break;
							}
							se[r] !== K && (se[r] = K, o[r] <= i && (ce[e++] = r));
						}
						if (t) break;
					}
				}
				if (t) continue;
			}
			let c = u++;
			if (W[c] = r, G[c] = s, le[c] = U[n] === l ? H[n] : -1, U[n] = l, H[n] = c, a < i + s) {
				o[r] = i + s, q++;
				let e = 0;
				for (ce[e++] = r, V[r] = q; e > 0;) {
					let t = ce[--e];
					V[t] = 0;
					let n = o[t];
					if (t !== oe) {
						let r = B[t], i = ae[t];
						if (r < i) {
							let a = ie[t], s = ne[a], c = re[a];
							for (let t = r; t < i; t++) {
								let r = s[t], i = n + c[t];
								o[r] < i && (o[r] = i, V[r] !== q && (V[r] = q, ce[e++] = r));
							}
						}
					}
					if (U[t] === l) for (let r = H[t]; r !== -1; r = le[r]) {
						let t = W[r], i = n + G[r];
						o[t] < i && (o[t] = i, V[t] !== q && (V[t] = q, ce[e++] = t));
					}
				}
			}
		}
		return this.rxReachStamp = K, this.rxRaiseStamp = q, o;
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
		let l = e === 0 ? 0 : Xr, u = e === 0 ? 0 : 18, d = this.yH;
		if (c === 0) {
			d[e] = e === 0 ? 0 : u + 2 * Xr + pn.height, a[e] = 0;
			return;
		}
		let f = this.yRel, p = t.loop, m = l + u;
		for (let e = 0; e < c; e++) {
			let t = o[e];
			f[t] = m + p[t];
		}
		let h = this.layered[e] !== 0, g = this.orient[e], _ = this.prm.gapFlowY, v = this.prm.gapPeerY, y = this.prm.gapBox, b = this.prm.gapLinked, x = this.bandOf, S = this.pm, C = t.n, w = t.boxLinked, T = t.linked, E = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = f[t] + (n ? d[t] : Q), a = r + l;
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
	inside(e, t) {
		let n = this.m;
		return n.tin[t] <= n.tin[e] && n.tout[e] <= n.tout[t];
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
	hasPin(e, t) {
		let n = this.pinsOf[e];
		if (!n) return !1;
		for (let e of n) if (this.pinSide[e] === t) return !0;
		return !1;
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
			c = e + $ / 2;
		}
		if (a.length > 0) {
			let e = t[a[0]];
			for (let n = 1; n < a.length; n++) {
				let r = t[a[n]];
				r > e && (e = r);
			}
			l = e + $ / 2;
		}
		let u = e === 0 ? 0 : this.names.minW[e];
		if (l - c < u) {
			let e = s - (a.length > 0 ? $r : 0);
			if (a.length > 0 && l < e && (l = Math.min(e, c + u)), l - c < u && i.length > 0) {
				let e = o + $r;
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
	partsOf(e) {
		let t = this.m, n = [e];
		for (let t = this.leadOf[e]; t >= 0; t = this.leadOf[t]) n.push(t);
		let r = n[n.length - 1], i = /* @__PURE__ */ new Map(), a = (e) => {
			if (i.set(e, e), t.isGroup[e]) for (let n of t.kids[e]) a(n);
		};
		a(r);
		for (let e = n.length - 2; e >= 0; e--) {
			let r = /* @__PURE__ */ new Map(), a = (e, n) => {
				r.set(e, n);
				let i = (t.followers.get(e) ?? []).find((e) => e.target === n);
				for (let n of i ? t.kids[e] : []) {
					let e = i?.map.get(n);
					e !== void 0 && a(n, e);
				}
			};
			a(n[e + 1], n[e]);
			let o = /* @__PURE__ */ new Map();
			for (let [e, t] of i) {
				let n = r.get(t);
				n !== void 0 && o.set(e, n);
			}
			i = o;
		}
		return {
			root: r,
			parts: i
		};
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
	keep() {
		let e = (e) => e.map((e) => e.slice()), t = e(this.P), n = e(this.M), r = this.ranks.map(e), i = this.isoOf.map((e) => e?.slice()), a = [
			this.pp,
			this.pm,
			this.layered,
			this.orient,
			this.pinSide,
			this.bandOf,
			this.rowHead,
			this.rowTail,
			this.rowsOfGroups
		], o = a.map((e) => e.slice());
		return () => {
			for (let a = 0; a < t.length; a++) this.P[a] = t[a].slice(), this.M[a] = n[a].slice(), this.ranks[a] = e(r[a]), this.isoOf[a] = i[a]?.slice();
			a.forEach((e, t) => {
				e.set(o[t]);
			}), this.yDirty.fill(1), this.xDirty.fill(1);
		};
	}
	rel(e, t) {
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? Yr : qr : this.pm[t] < this.pm[e] ? ei : Jr;
	}
	unstacked() {
		if (this.alike.length === 0) return 0;
		let e = new Set(this.boxesOf(0)), t = 0;
		for (let [n, r] of this.alike) e.has(n) && e.has(r) && this.rel(n, r) !== qr && t++;
		return t + this.crossed((t) => e.has(t));
	}
	inOrder(e, t) {
		let n = -1;
		for (let r of e) if (t(r)) {
			if (n >= 0 && this.rel(n, r) !== qr) return !1;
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
					e === Yr ? t = !0 : e === ei && (o = !0);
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
	tieColumns(e, t, n) {
		let r = this.memb, i = this.membId;
		if (!this.liveColumns((e) => r[e] === i)) return 0;
		let a = this.rxExtraHead, o = this.rxExtraMark, s = this.rxExtraTo, c = this.rxExtraLen, l = this.rxExtraNext, u = 0, d = (e, t) => {
			let r = u++;
			s[r] = t, c[r] = 0, l[r] = o[e] === n ? a[e] : -1, o[e] = n, a[e] = r;
		}, f = this.columnLive;
		for (let e = 0; e < this.columns.length; e++) {
			if (!f[e]) continue;
			let t = this.columns[e].vars;
			for (let e = 0; e < t.length; e += 2) {
				let n = t[e], a = t[e + 1];
				r[n >> 1] === i && r[a >> 1] === i && (d(n, a), d(a, n));
			}
		}
		let p = this.xEdgeH, m = this.xEdgeL, h = this.vOwner, g = this.vStart, _ = this.vEnd, v = 2 * e + 1, y = this.rxSt, b = this.rxInSt, x = this.rxRaiseStamp, S = 0, C = 4 * (t.length + 1) * (t.length + u + 1);
		for (let c = 0; c < this.columns.length; c++) {
			if (!f[c]) continue;
			let u = this.columns[c].vars;
			for (let c = 0; c < u.length; c += 2) {
				let d = u[c], f = u[c + 1];
				if (r[d >> 1] !== i || r[f >> 1] !== i) continue;
				let w = t[d], T = t[f];
				if (w === T) continue;
				let E = w < T ? d : f;
				t[E] = Math.max(w, T), x++;
				let D = 0;
				for (y[D++] = E, b[E] = x; D > 0;) {
					if (++S > C) {
						if (this.verifyCaches) throw Error(`the columns of ${this.m.ids[e] || "the root"} turn in a circle`);
						return this.rxRaiseStamp = x, -1;
					}
					let r = y[--D];
					b[r] = 0;
					let i = t[r];
					if (r !== v) {
						let e = g[r], n = _[r];
						if (e < n) {
							let a = h[r], o = p[a], s = m[a];
							for (let r = e; r < n; r++) {
								let e = o[r], n = i + s[r];
								t[e] < n && (t[e] = n, b[e] !== x && (b[e] = x, y[D++] = e));
							}
						}
					}
					if (o[r] === n) for (let e = a[r]; e !== -1; e = l[e]) {
						let n = s[e];
						t[n] < i && (t[n] = i, b[n] !== x && (b[n] = x, y[D++] = n));
					}
				}
			}
		}
		return this.rxRaiseStamp = x, u;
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
			if (i.every((e) => this.rel(e, t) === qr)) continue;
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
		if (n === 1) r = Kr(t);
		else {
			let e = Wr(t, n);
			if (e.length > 1) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let e of n) for (let n of e) this.bandOf[n] = t;
				for (let e of n[0]) this.rowHead[e] = 1;
				for (let e of n[n.length - 1]) this.rowTail[e] = 1;
			}
			r = Gr(e);
		}
		let i = this.isoOf[e];
		this.P[e] = i ? [...r.P, ...i] : r.P, this.M[e] = i ? [...i, ...r.M] : r.M, this.reindex(e);
	}
	gapX(e, t, n) {
		let r = this.m;
		if (r.isGroup[t] || r.isGroup[n]) return r.boxLinked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapLinked : this.prm.gapBox;
		let i = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
		if (this.names.labelNeed.size === 0 || !this.withLabels) return i;
		let a = this.names.labelNeed.get(t < n ? t * r.n + n : n * r.n + t);
		return a !== void 0 && a > i ? a : i;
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
	arrangeRoot() {
		this.coreKids(0).every((e) => !this.m.isGroup[e]) ? this.arrangeLayered(0) : this.arrangeFree(0);
	}
	coreKids(e) {
		let t = this.kidsOf(e);
		return this.pinsOf[e] ? t.filter((e) => this.pinSide[e] < 0) : t;
	}
	improvePins(e) {
		let t = this.pinsOf[e];
		if (!t) return !1;
		let n = !1, r = this.evaluate(0);
		for (let i of t) {
			let t = this.pinSide[i], a = t;
			for (let n = 0; n < 4; n++) {
				if (n === t) continue;
				this.pinSide[i] = n, this.reindex(e);
				let o = this.evaluate(0);
				o < r - 1e-6 && (r = o, a = n);
			}
			this.pinSide[i] = a, this.reindex(e), a !== t && (n = !0);
		}
		return n;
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
	gapY(e, t, n) {
		let r = this.m;
		return r.isGroup[t] || r.isGroup[n] ? r.boxLinked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapLinked : this.prm.gapBox : this.layered[e] ? this.orient[e] === 1 || this.bandOf[t] !== this.bandOf[n] ? this.prm.gapFlowY : this.prm.gapPeerY : r.linked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapFlowY : this.prm.gapPeerY;
	}
	boxesOf(e) {
		let t = this.m, n = [], r = [e];
		for (; r.length > 0;) {
			let e = r.pop();
			if (n.push(e), t.isGroup[e]) for (let n of t.kids[e]) this.active[n] && r.push(n);
		}
		return n;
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
			let e = r === 0 ? 0 : Xr, i = [];
			for (let e of n.kids[r]) this.active[e] && i.push(e);
			let o = r === 0 ? 0 : Math.max(this.withLabels ? this.names.minW[r] : 0, i.length === 0 ? pn.width + 2 * Xr : 0), s = this.withLabels && this.hasPin(r, 0) ? $r : 0, c = this.withLabels && this.hasPin(r, 1) ? $r : 0, l = !!(this.withLabels && t?.has(r)), u = -1, d = -1;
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
				a(2 * r, 2 * t, e, 1), n.isGroup[t] ? a(2 * t + 1, 2 * r + 1, e) : a(2 * t, 2 * r + 1, $ + e);
				let i = this.pinSide[t];
				if (this.withLabels && i >= 2) {
					let n = i === 2 ? this.names.titleEnd[r] + Zr - Qr : 0, o = Math.max(Qr, Qr + n), f = s + o - $ / 2;
					f > e && a(2 * r, 2 * t, f);
					let p = c + Qr + $ / 2;
					p > $ + e && a(2 * t, 2 * r + 1, p), l && (u >= 0 && a(2 * u, 2 * t, o), d >= 0 && a(2 * t, 2 * d, Qr));
				}
			}
			for (let e = 0; e < i.length; e++) for (let t = e + 1; t < i.length; t++) {
				let o = i[e], s = i[t], c = this.rel(o, s);
				c === Yr ? n.isGroup[o] ? a(2 * o + 1, 2 * s, this.gapX(r, o, s)) : a(2 * o, 2 * s, $ + this.gapX(r, o, s)) : c === ei && (n.isGroup[s] ? a(2 * s + 1, 2 * o, this.gapX(r, o, s)) : a(2 * s, 2 * o, $ + this.gapX(r, o, s)));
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
			let e = i === 0 ? 0 : Xr, a = 18;
			if (i === 0) a = 0;
			else if (this.withLabels) {
				let { l: e, r: o } = this.renderedSpanX(i, t, n), s = o - e;
				if (a = gn(this.names.labels[i], s, r.hasIcon[i] === 1), r.inLike[i] && this.peers.has(i)) {
					let e = /* @__PURE__ */ new Set([i]), t = [i];
					for (let n = 0; n < t.length; n++) for (let i of this.peers.get(t[n]) ?? []) {
						if (!i.written || e.has(i.box) || !this.has(i.box)) continue;
						e.add(i.box), t.push(i.box);
						let n = gn(this.names.labels[i.box], s, r.hasIcon[i.box] === 1);
						n > a && (a = n);
					}
				}
			}
			let s = [];
			for (let e of r.kids[i]) this.active[e] && s.push(e);
			let c = i === 0 ? 0 : s.length === 0 ? a + 2 * Xr + pn.height : 0;
			o(2 * i, 2 * i + 1, c, 0, 1);
			for (let t of s) o(2 * i, 2 * t, e + a + r.loop[t], 1), r.isGroup[t] ? o(2 * t + 1, 2 * i + 1, e) : o(2 * t, 2 * i + 1, Q + e);
			for (let e = 0; e < s.length; e++) for (let t = e + 1; t < s.length; t++) {
				let n = s[e], a = s[t], c = this.rel(n, a);
				if (c === qr) {
					let e = this.gapY(i, n, a) + r.loop[a];
					r.isGroup[n] ? o(2 * n + 1, 2 * a, e) : o(2 * n, 2 * a, Q + e);
				} else if (c === Jr) {
					let e = this.gapY(i, n, a) + r.loop[n];
					r.isGroup[a] ? o(2 * a + 1, 2 * n, e) : o(2 * a, 2 * n, Q + e);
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
			if (r !== qr && r !== Jr) continue;
			if (this.withLabels) {
				let e = r === qr ? n.v : n.u, t = r === qr ? n.cv : n.cu;
				for (let n = t === e ? 0 : i.parent[e]; n > 0; n = i.parent[n]) {
					let r = this.names.titleEnd[n] + 10 - $ / 2 + (this.hasPin(n, 0) ? $r : 0);
					if (r > Xr) {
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
		let S = !this.withLabels && this.columns.length > 0 && !this.linesAlone && this.liveColumns((e) => this.has(e));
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
				let l = d && n.work && this.rel(n.cu, n.cv) === Jr ? $ + this.prm.gapFlowX : 0;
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
	solve(e) {
		let t = this.m, n = t.isGroup, r = t.phantom, i = this.gx, a = this.gr, o = this.gy, s = this.gb;
		if (!this.withLabels && this.fastX && this.intGapY) {
			let c = this.fillBoxes(e), l = this.listLen, u = this.listBuf, d = this.rulesXFast(e, l), f = !c;
			for (let e = 0; e < l; e++) {
				let t = u[e], r = d[2 * t];
				n[t] ? (i[t] = r, a[t] = d[2 * t + 1]) : (!f && i[t] !== r && (f = !0), i[t] = r, a[t] = r + $);
			}
			let p = !c;
			if (c) {
				this.yDirty[e] && this.updateY(e);
				let r = this.yH, i = this.yRel, a = t.parent;
				o[e] = 0, s[e] = r[e];
				for (let e = 1; e < l; e++) {
					let t = u[e], c = o[a[t]] + i[t];
					n[t] ? (o[t] = c, s[t] = c + r[t]) : (!p && o[t] !== c && (p = !0), o[t] = c, s[t] = c + Q);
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
				o[t] = i, n[t] ? s[t] = i + v[t] : (s[t] = i + Q, r[t] || (m[h++] = t, _[t] = g));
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
		for (let e of f) i[e] = p[2 * e] - m, a[e] = n[e] ? p[2 * e + 1] - m : p[2 * e] - m + $;
		if (!this.withLabels && this.intGapY) {
			this.lean = !1, this.yDirty[e] && this.updateY(e);
			let i = this.yH, a = this.yRel, p = t.parent;
			o[e] = 0, s[e] = i[e];
			for (let e = 1; e < f.length; e++) {
				let t = f[e], m = o[p[t]] + a[t];
				o[t] = m, n[t] ? s[t] = m + i[t] : (s[t] = m + Q, r[t] || (c[l++] = t, d[t] = u));
			}
		} else {
			let t = this.consY(f, i, a);
			this.lean = !1;
			let p = this.longest(t), m = p[2 * e];
			for (let e of f) o[e] = p[2 * e] - m, s[e] = n[e] ? p[2 * e + 1] - m : p[2 * e] - m + Q, !n[e] && !r[e] && (c[l++] = e, d[e] = u);
		}
		this.rebuildNodeIndex(l, u), this.nodeIndexDirty = !1, this.pendingRebuild = !1, this.pendingSortY = !1, this.pendingSortX = !1, this.evals++;
	}
	ensureNodeIndex() {
		if (this.nodeIndexDirty) {
			if (this.pendingRebuild) this.rebuildNodeIndex(this.pendingNN, this.pendingStamp);
			else {
				let e = this.nNodes, t = this.gx, n = this.gy;
				if (this.pendingSortY) Br(this.byYId, e, n), this.indexByY(e);
				else if (this.pendingSortX) {
					let n = this.byYId, r = this.byYLeft;
					for (let i = 0; i < e; i++) r[i] = t[n[i]];
				}
				if (this.pendingSortX) Br(this.byXId, e, t), this.indexByX(e);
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
		if (c) Br(o, e, r), Br(s, e, n);
		else {
			for (let t = 0; t < e; t++) {
				let e = i[t];
				o[t] = e, s[t] = e;
			}
			this.nNodes = e, Ur(o, e, r), Ur(s, e, n);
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
				let t = a + Z, n = t - Q + 8, r = t - 8;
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
				let t = a + $ / 2, n = t - $ + 40, r = t - 40;
				for (; c < e && i[c] <= n;) c++;
				for (; l < e && i[l] < r;) l++;
			}
			o[n] = c, s[n] = l;
		}
	}
	freeShared(e, t) {
		let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
		for (let [a, o] of this.m.edges.entries()) {
			if (!t(o) || e.has(o.cu) === e.has(o.cv)) continue;
			let [s, c] = e.has(o.cv) ? [o.cu, o.cv] : [o.cv, o.cu];
			n.set(s, [...n.get(s) ?? [], a]), r.set(s, (r.get(s) ?? /* @__PURE__ */ new Set()).add(c)), o.kind === 0 && o.cu === s && i.add(s);
		}
		for (let [e, t] of n) if (!(i.has(e) || r.get(e).size < 2)) for (let e of t) this.m.edges[e].kind >= 2 && (this.free[e] = 1);
	}
	directionCost(e, t, n, r) {
		if (this.free[e]) return 0;
		let i = t < -8;
		if (!i && r !== Jr) return 0;
		let { m: a, prm: o } = this, s = $ + o.gapFlowX, c = Q + o.gapFlowY, l = a.eKind[e];
		if (o.ahead > 0 && l !== 3) {
			if (a.eWork[e] === 0) return 0;
			if (i || t < s / 2) return this.astrayCost(l, i ? -t / s : Math.abs(n) / c);
		}
		let u = 0;
		return i && (u += o.leftFix + o.leftPer * -t / s), r === Jr && (u += o.upFix + o.upPer * Math.abs(n) / c), l === 0 ? u : o.staticDir * u;
	}
	astrayCost(e, t) {
		let { ahead: n, aheadFix: r, aheadPer: i, aheadStatic: a } = this.prm;
		return n * (e === 0 ? 1 : a) * (r + i * t);
	}
	isTurn(e) {
		let { eLca: t, eCu: n, eCv: r } = this.m, i = t[e], a = n[e], o = r[e];
		return this.layered[i] === 1 && this.orient[i] >= 2 && this.bandOf[o] === this.bandOf[a] + 1 && this.rowTail[a] === 1 && this.rowHead[o] === 1;
	}
	cost(e, t = 1e400) {
		let n = this.m, r = this.prm, i = $ + r.gapFlowX, a = Q + r.gapFlowY, o = 0, s = this.segAy, c = this.segBy, l = this.minxBuf, u = this.segMaxX, d = s.length, f = 0, p = n.eU, m = n.eV, h = n.eCu, g = n.eCv, _ = n.eKind, v = n.eWork, y = r.ahead > 0, b = n.eBack, x = r.round > 0 && n.hasBack, S = this.backBuf, C = 0, w = this.wayBuf, T = this.wayNodes, E = 0, D = n.eW, O = n.subtreeEdges[e], k = n.subtreeEdgeMask[e], A = this.allListed, j = this.gx, M = this.gr, N = this.gy, P = this.gb, F = this.memb, I = this.membId, L = this.pp, R = this.pm, ee = this.sweepTurnMark, te = this.sweepStamp, z = this.curHasSweepTurn, ne = this.lastCostValid && this.lastCostS === e && !z, re = this.fastX && this.intGapY, ie = this.lastHit, B = r.mu, ae = this.lower, oe = r.block, se = t < 1e400 && this.lastSolveFast, ce = t + Math.max(1e-5, t * 1e-11), V = 0;
		if (se) {
			let n = 0;
			if (this.listLen > 1) {
				n = (M[e] - j[e]) * (P[e] - N[e]) - this.listNodes * ($ * Q);
				let t = this.emptyBuf;
				for (let e = 0; e < this.nEmpty; e++) {
					let r = t[e];
					n -= (M[r] - j[r]) * (P[r] - N[r]);
				}
			}
			V += r.dead * n / (i * a);
			let o = M[e] - j[e], s = P[e] - N[e];
			if (V += r.area * (o / i + B * s / a), e === 0 && (s > 0 && o > 2400 && o / s > r.wide && (V += r.strip * (o / s - r.wide)), o > 0 && s > 1800 && s / o > r.tall && (V += r.strip * 3 * (s / o - r.tall))), !this.linesAlone) for (let [e, t] of this.alike) this.has(e) && this.has(t) && (this.rel(e, t) === qr ? r.likeStack > 0 && (V += Math.abs(j[e] - j[t]) / i) : V += r.likeStack);
			if (this.stackCopies) for (let [e, t] of this.copies) this.has(e) && this.has(t) && this.rel(e, t) !== qr && (V += r.peerCost);
			if (V > ce) return this.cut(e, t);
			if (!ne) {
				let n = V;
				for (let r = 0; r < O.length; r++) {
					let o = O[r], s = k[r], c = p[o], l = m[o];
					if (s === 19) {
						if (!A && (F[c] !== I || F[l] !== I)) continue;
						let e = _[o], t = j[l] - j[c], r = N[l] - N[c], s = z && ee[o] === te;
						if (n += D[o] * ((s ? 0 : Math.abs(t)) / i + (Math.abs(r) <= ae[o] ? 0 : B * Math.abs(r) / a)), e !== 1) {
							let e = h[o], i = g[o], a = L[e] < L[i] ? R[e] < R[i] ? Yr : qr : R[i] < R[e] ? ei : Jr;
							s || (n += this.directionCost(o, t, r, a));
						}
					} else {
						let e = !!(s & 1), t = !!(s & 2);
						if (!A && (e && F[c] !== I || t && F[l] !== I)) continue;
						let r = !!(s & 4), u = !!(s & 8);
						if (!e || !t) continue;
						let d = r ? (j[c] + M[c]) / 2 : j[c] + $ / 2, f = r ? (N[c] + P[c]) / 2 : N[c] + Z, p = u ? (j[l] + M[l]) / 2 : j[l] + $ / 2, m = u ? (N[l] + P[l]) / 2 : N[l] + Z, h = z && ee[o] === te;
						n += D[o] * ((h ? 0 : Math.abs(p - d)) / i + B * Math.abs(m - f) / a);
					}
					if (n > ce) return this.cut(e, t);
				}
			}
		}
		ne || this.ensureNodeIndex();
		for (let n = 0; n < O.length; n++) {
			let r = O[n], H = k[n], U = p[r], W = m[r];
			if (H === 19) {
				if (!A && (F[U] !== I || F[W] !== I)) continue;
				let p = _[r], m = h[r], v = g[r], y = L[m] < L[v] ? R[m] < R[v] ? Yr : qr : R[v] < R[m] ? ei : Jr;
				if (p === 0) {
					let e = y === qr || y === Jr ? 2 : 1;
					w[U] === 0 && (T[E++] = U), w[U] = w[U] | e << 2, w[W] === 0 && (T[E++] = W), w[W] = w[W] | e;
				}
				let O = j[U] + $ / 2, k = N[U] + Z, M = j[W] + $ / 2, P = N[W] + Z, H = M - O, G = P - k, le = z && ee[r] === te;
				if (o += D[r] * ((le ? 0 : Math.abs(H)) / i + (Math.abs(G) <= ae[r] ? 0 : B * Math.abs(G) / a)), !le && x && b[r] === 1) S[C++] = r;
				else if (!le) {
					let r;
					if (ne ? r = ie[n] : (r = re ? this.blockedFast(U, W, O, k, M, P) : this.blocked(U, W, O, k, M, P), ie[n] = r), r > 0 && (o += oe * (1 + .25 * (r - 1)), se && o + V > ce)) {
						for (let e = 0; e < E; e++) w[T[e]] = 0;
						return this.cut(e, t);
					}
					!ne && f < d && (O <= M ? (l[f] = O, s[f] = k, u[f] = M, c[f] = P) : (l[f] = M, s[f] = P, u[f] = O, c[f] = k), f++);
				}
				p !== 1 && !le && (o += this.directionCost(r, H, G, y));
				continue;
			}
			let G = !!(H & 1), le = !!(H & 2);
			if (!A && (G && F[U] !== I || le && F[W] !== I)) continue;
			let K = _[r], q = !!(H & 4), J = !!(H & 8);
			if (!G || !le) continue;
			let ue = q ? (j[U] + M[U]) / 2 : j[U] + $ / 2, de = q ? (N[U] + P[U]) / 2 : N[U] + Z, fe = J ? (j[W] + M[W]) / 2 : j[W] + $ / 2, pe = J ? (N[W] + P[W]) / 2 : N[W] + Z, me = fe - ue, he = pe - de;
			if (y && K === 0 && v[r] === 1 && H & 16 && !this.isTurn(r)) {
				let e = M[W] <= j[U] + 1, t = P[W] <= N[U] + 1;
				e ? o += this.astrayCost(K, -me / i) : t && j[W] < M[U] - 1 && (o += this.astrayCost(K, -he / a));
			}
			let Y = z && ee[r] === te;
			o += D[r] * ((Y ? 0 : Math.abs(me)) / i + B * Math.abs(he) / a);
		}
		for (let e = 0; e < E; e++) {
			let t = w[T[e]];
			w[T[e]] = 0, t & 3 && t >> 2 && !(t & 3 & t >> 2) && (o += r.flowTurn);
		}
		if (se && o + V > ce) return this.cut(e, t);
		if (ne) r.cross > 0 && this.lastCrossings > 0 && (o += r.cross * this.lastCrossings);
		else if (r.cross > 0 && f > 1) {
			let n = this.ordBuf;
			if (f === this.lastSegN && e === this.lastSegS) Vr(n, f, l, 4 * f) || Hr(n, 0, f - 1, l);
			else {
				for (let e = 0; e < f; e++) n[e] = e;
				Ur(n, f, l), this.lastSegS = e, this.lastSegN = f;
			}
			let i = this.pMinX, a = this.pMaxX, d = this.pMinY, p = this.pMaxY, m = this.pAy, h = this.pBy, g = this.pDx, _ = this.pDy, v = this.pC;
			for (let e = 0; e < f; e++) {
				let t = n[e], r = l[t], o = u[t], f = s[t], y = c[t], b = o - r, x = y - f;
				i[e] = r, a[e] = o, d[e] = Math.min(f, y), p[e] = Math.max(f, y), m[e] = f, h[e] = y, g[e] = b, _[e] = x, v[e] = x * r - b * f;
			}
			let y = 0, b = this.fastX && this.intGapY && M[e] < 1e7 && P[e] < 1e7;
			for (let n = 0; n < f - 1; n++) {
				let s = a[n];
				if (i[n + 1] >= s) continue;
				let c = d[n], l = p[n], u = i[n], x = m[n], S = h[n], C = g[n], w = _[n];
				if (b) {
					if (w === 0) for (let e = n + 1; e < f && !(i[e] >= s); e++) {
						if ((p[e] - c) * (l - d[e]) <= 0) continue;
						let t = _[e], n = g[e] * x - t * u + v[e];
						n * (n - t * C) >= 0 || y++;
					}
					else {
						let e = v[n];
						for (let t = n + 1; t < f; t++) {
							let n = i[t];
							if (n >= s) break;
							if ((p[t] - c) * (l - d[t]) <= 0 || (C * m[t] - w * n + e) * (C * h[t] - w * a[t] + e) >= 0) continue;
							let r = g[t], o = _[t], f = v[t];
							(r * x - o * u + f) * (r * S - o * s + f) >= 0 || y++;
						}
					}
					if (se && o + r.cross * y + V > ce) return this.cut(e, t);
				} else for (let e = n + 1; e < f; e++) {
					let t = i[e];
					if (t >= s) break;
					if (p[e] <= c || d[e] >= l) continue;
					let n = m[e], r = C * (n - x) - w * (t - u), o = C * (h[e] - x) - w * (a[e] - u);
					if (r <= 0 && o <= 0 || r >= 0 && o >= 0) continue;
					let f = g[e], v = _[e], b = f * (x - n) - v * (u - t), T = f * (S - n) - v * (s - t);
					b <= 0 && T <= 0 || b >= 0 && T >= 0 || y++;
				}
			}
			this.lastCrossings = y, o += r.cross * y;
		} else this.lastCrossings = 0;
		C > 0 && (ne || (this.lastRound = this.roundabout(C, f)), o += this.lastRound);
		for (let [e, t] of this.alike) {
			if (this.linesAlone) break;
			this.has(e) && this.has(t) && (this.rel(e, t) === qr ? r.likeStack > 0 && (o += Math.abs(this.gx[e] - this.gx[t]) / i) : o += r.likeStack);
		}
		if (this.pilePairs.length > 0 && !this.linesAlone && r.likeStack > 0 && (o += r.likeStack * this.crossed((e) => this.has(e))), this.stackCopies) for (let [e, t] of this.copies) this.has(e) && this.has(t) && this.rel(e, t) !== qr && (o += r.peerCost);
		if (this.lastSolveFast) {
			let t = 0;
			if (this.listLen > 1) {
				t = (M[e] - j[e]) * (P[e] - N[e]) - this.listNodes * ($ * Q);
				let n = this.emptyBuf;
				for (let e = 0; e < this.nEmpty; e++) {
					let r = n[e];
					t -= (M[r] - j[r]) * (P[r] - N[r]);
				}
			}
			if (this.verifyCaches && t !== this.deadRoom(e)) throw Error(`the unused room of ${n.ids[e]} is ${t}, box by box ${this.deadRoom(e)}`);
			o += r.dead * t / (i * a);
		} else o += r.dead * this.deadRoom(e) / (i * a);
		if (o += r.area * ((M[e] - j[e]) / i + r.mu * (P[e] - N[e]) / a), e === 0) {
			let e = M[0] - j[0], t = P[0] - N[0];
			t > 0 && e > 2400 && e / t > r.wide && (o += r.strip * (e / t - r.wide)), e > 0 && t > 1800 && t / e > r.tall && (o += r.strip * 3 * (t / e - r.tall));
		}
		return this.lastSolveFast && !z ? (this.lastCostValid = !0, this.lastCostS = e) : this.lastCostValid = !1, o;
	}
	roundabout(e, t) {
		let { m: n, prm: r, gx: i, gy: a, segAy: o, segBy: s, segMaxX: c } = this, l = this.minxBuf, u = Q + r.gapFlowY, d = (e, n, r) => {
			let i = 0;
			for (let a = 0; a < t; a++) {
				let t = o[a], u = s[a];
				if ((t - e) * (u - e) >= 0) continue;
				let d = l[a], f = d + (e - t) / (u - t) * (c[a] - d);
				f > n && f < r && i++;
			}
			return i;
		}, f = (e, n, r) => {
			let i = Math.min(n, r), a = Math.max(n, r), u = 0;
			for (let n = 0; n < t; n++) {
				let t = l[n], r = c[n];
				if (t >= e || r <= e) continue;
				let d = o[n], f = d + (e - t) / (r - t) * (s[n] - d);
				f > i && f < a && u++;
			}
			return u;
		}, p = (e, t) => (e > 0 ? r.block * (1 + .25 * (e - 1)) : 0) + r.cross * t, m = 0;
		for (let t = 0; t < e; t++) {
			let e = this.backBuf[t], o = n.eU[e], s = n.eV[e], c = i[o] + $ / 2, l = a[o] + Z, h = i[s] + $ / 2, g = a[s] + Z, _ = Math.min(c, h), v = Math.max(c, h), y = (e) => p(this.hitV(o, s, c, l, e) + this.hitH(o, s, e, _, v) + this.hitV(o, s, h, e, g), f(c, l, e) + d(e, _, v) + f(h, e, g)), b = y(l);
			if (b > 0 && l !== g && (b = Math.min(b, y(g))), b > 0 && _ !== v) {
				let e = Math.min(l, g) - Z - 8, t = Math.max(l, g) - Z + Q + 8;
				b = Math.min(b, 2 * r.mu * (Z + 8) / u + y(e), 2 * r.mu * (Q - Z + 8) / u + y(t));
			}
			m += b;
		}
		return m;
	}
	cut(e, t) {
		if (this.lastCostValid = !1, this.verifyCaches) {
			let n = this.cost(e);
			if (this.lastCostValid = !1, n <= t) {
				let r = this.m.ids[e] || "the diagram";
				throw Error(`the cost of ${r} was cut at ${t}, but it is ${n}`);
			}
		}
		return 1e400;
	}
	blockedFast(e, t, n, r, i, a) {
		let o = a - r;
		if (Math.abs(o) <= 8) {
			let t = this.nodeYLo[e], r = this.nodeYHi[e];
			if (r - t <= 2) return 0;
			let a = Math.min(n, i) - ($ - 40), o = Math.max(n, i) - 40, s = this.byYLeft, c = -2;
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
			let i = Math.min(r, a) - (Q - 8), o = Math.max(r, a) - 8, s = this.byXTop, c = -2;
			for (let e = t; e < n; e++) {
				let t = s[e];
				(t - i) * (o - t) > 0 && c++;
			}
			return c;
		}
		let c = Z - Q + 8, l = Z - 8, u = o > c && o < l ? 2 : 1, d = -o > c && -o < l ? 2 : 1, f = s < $ / 2 - 40 ? 2 : 1, p = Math.min(n, i) - ($ - 40), m = Math.max(n, i) - 40, h = Math.min(r, a) - (Q - 8), g = Math.max(r, a) - 8, _ = this.byYLeft, v = this.byXTop, y = this.nodeYLo, b = this.nodeYHi, x = this.nodeXLo, S = this.nodeXHi, C = 0, w = y[e], T = b[e];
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
		let a = this.byYTop, o = this.byYLeft, s = this.byYId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Q + 8, f = n - 8, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 40 || l >= r + ($ - 40)) continue;
			let i = s[n];
			i !== e && i !== t && h++;
		}
		return h;
	}
	hitV(e, t, n, r, i) {
		this.ensureNodeIndex();
		let a = this.byXLeft, o = this.byXTop, s = this.byXId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - $ + 40, f = n - 40, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 8 || l >= r + (Q - 8)) continue;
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
	over(e) {
		let t = this.gr[e] - this.gx[e], n = this.gb[e] - this.gy[e];
		return Math.max(1, t / this.prm.fitW, n / this.prm.fitH);
	}
	variants(e) {
		return !this.arranges(e) || this.rowsOfGroups[e] || this.orient[e] >= 2 ? [-1] : this.layered[e] && this.mayTurn(e) ? [0, 1] : [-1];
	}
	foldToFit(e, t, n, r) {
		let i = this.orient[e], a = this.ranks[e].length, o = this.followersOutside(e, t), s = -1, c = r + this.apartInFollowers(o) + this.prm.fit * n;
		for (let r = 1; r <= Math.min(a, ti); r++) {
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
		if (!e || this.linesAlone || t.likeStack <= 0) return 0;
		let n = this.m.parent, r = (t) => e.has(n[t]), i = 0;
		for (let [e, t] of this.alike) r(e) && this.rel(e, t) !== qr && i++;
		return t.likeStack * (i + this.crossed(r));
	}
	mayTurn(e) {
		return this.m.kids[e].length > 1 && !this.isRow(e);
	}
	setVariant(e, t) {
		t < 0 || this.orient[e] === t || (this.orient[e] = t, this.setLayered(e));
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
	bestPlaces(e, t, n, r, i, a = 1e400) {
		let o = this.P[e], s = this.M[e], c = o.length < this.prm.fullSearchKids, l = this.candidates(e, t, o, c), u = this.candidates(e, t, s, c), d = [], f = a;
		this.setActive(t, 1);
		for (let a of this.variants(t)) {
			this.setVariant(t, a);
			let c = i !== void 0 && (a < 0 || a === i.v);
			for (let p of l) {
				o.splice(p, 0, t);
				for (let o of u) {
					if (c && p === i.i && o === i.j) continue;
					s.splice(o, 0, t), this.reindex(e);
					let l = this.evaluate(n, f);
					s.splice(o, 1), l >= f - 1e-9 || (d.push({
						i: p,
						j: o,
						v: a,
						cost: l
					}), d.sort((e, t) => e.cost - t.cost), d.length > r && d.pop(), d.length === r && (f = d[r - 1].cost));
				}
				o.splice(p, 1);
			}
		}
		return d;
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
			let [n] = this.bestPlaces(e, t, e, 1);
			n && (this.putAt(e, t, n), a = n.cost);
		}
		let o = {
			P: this.P[e],
			M: this.M[e],
			cost: a
		}, s = [], c = !1, l = 0, u = r.map((e) => [e, this.layered[e] ? this.orient[e] : -1]), d = () => {
			for (let e of r) this.variants(e).length > 1 && this.setVariant(e, 0);
		};
		if (r.length > 2) {
			s = this.stagesOf(e, r);
			let t = (t) => {
				this.P[e] = [...t.P], this.M[e] = [...t.M], this.reindex(e);
				let n = this.evaluate(e);
				n < o.cost - 1e-6 && Object.assign(o, t, { cost: n });
			};
			if (s.length >= 2 && s.length < r.length && (t(Gr([s])), t(Kr(s))), s.length >= 2 && s.length === r.length) {
				this.P[e] = [...o.P], this.M[e] = [...o.M], this.reindex(e), this.solve(e);
				let t = this.over(e);
				if (t > 1 + 1e-6 && this.lines++, this.prm.fold > 0 && t > 1 + 1e-6 && (d(), this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = s, this.isoOf[e] = i, this.orient[e] = 0, c = this.foldToFit(e, e, t, o.cost), l = this.orient[e], this.layered[e] = 0, this.rowsOfGroups[e] = 0, this.isoOf[e] = void 0, this.orient[e] = 0, !c)) for (let [e, t] of u) this.setVariant(e, t);
			}
		}
		for (let e of n) this.setActive(e, 1);
		c ? (d(), this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = s, this.isoOf[e] = i, this.orient[e] = l, this.setLayered(e)) : (this.P[e] = [...o.P, ...i], this.M[e] = [...i, ...o.M], this.reindex(e));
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
		if (c.every((e) => e.length === 1) && c.length * ($ + this.prm.gapFlowX) + 2 * Xr > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && c.every((e) => e.length === 1)) {
			let t = this.evaluate(e), n = this.over(e);
			n > 1 + 1e-6 && this.foldToFit(e, e, n, t);
		}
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
	improveFree(e) {
		if (this.isRow(e)) return !1;
		let t = this.m, n = !1, r = this.evaluate(0);
		for (let i of [...this.P[e]]) {
			if (!t.connected[i]) continue;
			let a = this.takeOut(e, i), [o] = this.bestPlaces(e, i, 0, 1, a, r - 1e-6);
			this.putAt(e, i, o ?? a), o && (r = o.cost, n = !0);
		}
		return n;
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
		if (o <= 1 + 1e-6) return !1;
		let s = this.P[e], c = this.M[e], l = [];
		for (let e of r) this.variants(e).length <= 1 || (l.push([e, this.orient[e]]), this.setVariant(e, 0));
		if (this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = i, this.isoOf[e] = n.filter((e) => !t.connected[e]), this.orient[e] = 0, this.foldToFit(e, 0, o, a)) return !0;
		this.layered[e] = 0, this.rowsOfGroups[e] = 0, this.isoOf[e] = void 0, this.orient[e] = 0;
		for (let [e, t] of l) this.setVariant(e, t);
		return this.P[e] = s, this.M[e] = c, this.reindex(e), !1;
	}
	improveLayered(e) {
		let t = !1, n = this.evaluate(0), r = this.orient[e], i = r;
		for (let t of this.variants(e)) {
			if (t < 0 || t === r) continue;
			this.orient[e] = t, this.setLayered(e);
			let a = this.evaluate(0, n);
			a >= n - 1e-6 || (n = a, i = t);
		}
		this.orient[e] !== i && (this.orient[e] = i, this.setLayered(e)), i !== r && (t = !0);
		for (let r = 0; r < 2; r++) {
			let r = !1;
			for (let t of this.ranks[e]) for (let i = 0; i + 1 < t.length; i++) {
				let a = t[i];
				t[i] = t[i + 1], t[i + 1] = a, this.setLayered(e);
				let o = this.evaluate(0, n);
				o < n - 1e-6 ? (n = o, r = !0) : (t[i + 1] = t[i], t[i] = a, this.setLayered(e));
			}
			if (!r) break;
			t = !0;
		}
		if (this.rowsOfGroups[e] || this.orient[e] >= 2 || this.isRow(e)) return t;
		let a = new Set(this.m.edges.filter((e) => e.main).map((e) => e.v)), o = this.ranks[e].flat();
		for (let r of [...o.filter((e) => !a.has(e)), ...o.filter((e) => a.has(e))]) {
			let i = this.ranks[e];
			for (let a of this.otherStages(e, r)) {
				this.ranks[e] = a, this.setLayered(e);
				let r = this.evaluate(0, n);
				r >= n - 1e-6 || (n = r, i = a, t = !0);
			}
			this.ranks[e] = i, this.setLayered(e);
		}
		return t;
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
	moves(e) {
		let t = this.m, n = [], r = (e) => {
			e(), n.push({
				cost: this.evaluate(0),
				apply: e
			});
		};
		for (let i of this.boxesOf(0)) if (t.isGroup[i] && this.arranges(i) && this.coreKids(i).length !== 0) {
			for (let e of this.pinsOf[i] ?? []) {
				let t = this.pinSide[e], n = (t) => {
					this.pinSide[e] = t, this.reindex(i);
				};
				for (let e = 0; e < 4; e++) e !== t && r(() => n(e));
				n(t);
			}
			this.layered[i] ? this.movesInStages(i, r) : this.movesFree(i, e, n);
		}
		return n;
	}
	movesInStages(e, t) {
		let n = this.orient[e], r = (t) => {
			this.orient[e] = t, this.setLayered(e);
		}, i = this.ranks[e];
		if (this.rowsOfGroups[e] || n >= 2) {
			for (let e = 1; e <= Math.min(i.length, ti); e++) e !== Math.max(1, n) && t(() => r(e === 1 ? 0 : e));
			r(n);
			return;
		}
		for (let i of this.variants(e)) i >= 0 && i !== n && t(() => r(i));
		if (r(n), this.isRow(e)) return;
		let a = (t) => {
			this.ranks[e] = t.map((e) => e.slice()), this.setLayered(e);
		}, o = i.flat();
		for (let e = 0; e < o.length; e++) for (let n = e + 1; n < o.length; n++) {
			let [r, s] = [o[e], o[n]], c = i.map((e) => e.map((e) => e === r ? s : e === s ? r : e));
			t(() => a(c));
		}
		a(i);
		for (let n of o) {
			let r = [...this.otherStages(e, n), ...this.chainsMoved(e, n)];
			for (let e of r) t(() => a(e));
			a(i);
		}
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
	movesFree(e, t, n) {
		if (!this.isRow(e)) for (let r of [...this.P[e]]) {
			if (!this.m.connected[r]) continue;
			let i = this.takeOut(e, r), a = this.bestPlaces(e, r, 0, t, i);
			this.putAt(e, r, i);
			for (let t of a) n.push({
				cost: t.cost,
				apply: () => {
					this.takeOut(e, r), this.putAt(e, r, t);
				}
			});
		}
	}
	improveAll(e = this.prm.rounds) {
		let t = this.m, n = [], r = [0];
		for (let e = 0; e < r.length; e++) {
			let i = r[e];
			this.kidsOf(i).length > 0 && this.arranges(i) && n.push(i);
			for (let e of this.kidsOf(i)) t.isGroup[e] && r.push(e);
		}
		for (let t = 0; t < e; t++) {
			let e = !1;
			for (let t of n) {
				let n = this.coreKids(t).length === 0 ? !1 : this.layered[t] ? this.improveLayered(t) : this.improveFree(t);
				this.improvePins(t) && (n = !0), this.foldIfTooLarge(t) && (n = !0), n && (e = !0);
			}
			if (!e) break;
		}
	}
	defectivePinGroups(e, t, n, r, i) {
		let a = this.m, o = [];
		for (let s of e) {
			let e = this.pinsOf[s];
			if (!e || s === 0) continue;
			let c = t[s], l = n[s], u = r[s], d = i[s], f = mn(this.names.labels[s], a.hasIcon[s] === 1) - 12;
			for (let n of e) {
				if (!this.active[n] || a.phantom[n]) continue;
				let e = t[n] + $ / 2, i = r[n] + Z;
				if (this.pinAmiss(this.pinSide[n], e, i, c, l, u, d, f)) {
					o.push(s);
					break;
				}
			}
		}
		return o;
	}
	hasPinDefect(e) {
		let t = this.m;
		for (let n of this.boxesOf(0)) {
			let r = this.pinsOf[n];
			if (!r || n === 0) continue;
			let i = e.groups[t.ids[n]];
			if (!i) continue;
			let a = mn(this.names.labels[n], t.hasIcon[n] === 1) - 12, o = i.x + i.width, s = i.y + i.height;
			for (let n of r) {
				if (!this.active[n] || t.phantom[n]) continue;
				let r = e.nodes[t.ids[n]];
				if (!r) continue;
				let c = this.pinSide[n];
				if (this.pinAmiss(c, r.x + $ / 2, r.y + Z, i.x, o, i.y, s, a)) return !0;
			}
		}
		return !1;
	}
	pinAmiss(e, t, n, r, i, a, o, s) {
		return e === 2 || e === 3 ? t - r < Qr - .5 || i - t < Qr - .5 || e === 2 && t - r < s + Zr - .5 : e === 0 || e === 1 ? n < a - .5 || n > o + .5 : !1;
	}
	misdrawnAlike(e, t, n, r) {
		let i = this.m, a = (e, t) => Math.abs(e - t) < .5, o = (n) => t[n] - e[n], s = (e) => r[e] - n[e], c = (e) => o(e) >= .5 && s(e) >= .5, l = 0;
		for (let t of i.twinPairs) {
			let { a: r, b: u } = t;
			if (!t.written || !this.has(r) || !this.has(u)) continue;
			let d = c(r) && c(u) && a(o(r), o(u)) && a(s(r), s(u)), f = (t, c) => {
				let l = (i.followers.get(t) ?? []).find((e) => e.target === c);
				if (l) for (let c of i.kids[t]) {
					let t = l.map.get(c);
					t !== void 0 && this.has(c) && this.has(t) && (i.isGroup[c] && f(c, t), i.phantom[c] || i.phantom[t] || (d &&= a(e[c] - e[r], e[t] - e[u]) && a(n[c] - n[r], n[t] - n[u]) && a(o(c), o(t)) && a(s(c), s(t))));
				}
			};
			f(r, u), d || l++;
		}
		for (let [i, o] of this.alike) this.has(i) && this.has(o) && this.rel(i, o) === qr && (!(c(i) && c(o) && a(e[i], e[o]) && a(t[i], t[o])) || r[i] > n[o] + .5) && l++;
		return l;
	}
	linesAstray(e, t, n, r) {
		let i = this.m;
		if (this.prm.ahead <= 0) return 0;
		let a = (i) => ({
			x: e[i],
			y: n[i],
			width: t[i] - e[i],
			height: r[i] - n[i]
		}), o = 0;
		for (let [e, { u: t, v: n, work: r, kind: s }] of i.edges.entries()) r && s === 0 && this.has(t) && this.has(n) && !this.isTurn(e) && (this.inside(t, n) || this.inside(n, t) || Nr(a(t), a(n), !i.isGroup[t] && !i.isGroup[n]) && o++);
		return o;
	}
	finish(e = !1) {
		let t = this.m, n = t.n, r = this.boxesOf(0), i = this.prm.mainAlign, a = new Uint8Array(n);
		for (let e of r) {
			if (e === 0 || this.bandOf[e] === 0) continue;
			let n = t.parent[e];
			this.layered[n] && this.orient[n] >= 2 && (a[n] = 1);
		}
		let o = [], s = () => {
			let e = new Int32Array(2 * n);
			for (let t = 0; t < 2 * n; t++) e[t] = t;
			return e;
		}, c = (e) => {
			let n = 0;
			for (let r = e; r > 0; r = t.parent[r]) n++;
			return n;
		}, l = (e, t, n, r, i) => {
			let a = e[n], o = e[r], s = t[r] + i;
			if (a === o) return Math.abs(t[n] - s) < 1e-6;
			let c = s - t[n];
			for (let n = 0; n < e.length; n++) e[n] === a && (e[n] = o, t[n] = t[n] + c);
			return !0;
		}, u = (e, d = !1) => {
			let f;
			if (e && e.size > 0) {
				f = s();
				for (let t of e) {
					let e = this.pinsOf[t];
					if (!e || t === 0) continue;
					let n = -1, r = -1;
					for (let t of e) {
						if (!this.active[t]) continue;
						let e = this.pinSide[t];
						e === 0 ? n < 0 ? n = t : f[2 * t] = 2 * n : e === 1 && (r < 0 ? r = t : f[2 * t] = 2 * r);
					}
				}
			}
			let p = d ? f : this.columnRep(f), m = p ? p.slice() : s(), h = new Float64Array(2 * n), g = s(), _ = new Float64Array(2 * n), v = new Float64Array(n), y = new Float64Array(n), b = new Float64Array(n), x = new Float64Array(n);
			this.withLabels = !0;
			let S = this.rulesX(0, r, e, p);
			if (S.circle && !d && p !== f) return u(e, !0);
			let C = S.cons, w = this.sweepStamp, T = new Uint8Array(C.tail.length), E = (e, r, s, c, l) => {
				let u = [], d = [], f = [], p = [], m = !1, h = -1, g = (t, r, i, a) => {
					let o = t < 2 * n ? s[t] : t, g = r < 2 * n ? s[r] : r;
					if (o === g) {
						if ((r < 2 * n ? c[r] : 0) - (t < 2 * n ? c[t] : 0) < i - 1e-6) {
							if (l && h >= 0 && e.soft[h]) {
								l.push(h);
								return;
							}
							m = !0;
						}
					} else u.push(o), d.push(g), f.push(i + (t < 2 * n ? c[t] : 0) - (r < 2 * n ? c[r] : 0)), p.push(a);
				};
				for (let t = 0; t < e.tail.length; t++) {
					if (e.soft[t] && T[t]) continue;
					h = t;
					let n = e.extent[t] ? !r && a[e.tail[t] >> 1] ? 1e7 : e.tail[t] === 0 ? 5 : 20 : +!!e.nearBorder[t];
					g(e.tail[t], e.head[t], e.len[t], n);
				}
				h = -1;
				let _ = 2 * n, v = (e, n, i) => {
					let a = t.isGroup[n] && !t.isGroup[e] ? n : t.isGroup[e] && !t.isGroup[n] ? e : -1;
					if (a > 0) {
						let t = a === n ? e : n;
						if (!this.inside(t, a)) {
							let e, n;
							if (r) {
								let t = this.hasPin(a, 2) ? Z + Xr : 0, r = this.hasPin(a, 3) ? Q - Z + Xr : 0;
								e = t + 20 - Z, n = r + 20 + Z;
							} else {
								let t = this.hasPin(a, 0) ? $r : 0, r = this.hasPin(a, 1) ? $r : 0;
								e = t + 20 - $ / 2, n = r + 20 + $ / 2;
							}
							let o = _++, s = _++;
							g(o, 2 * t, 0, 0), g(o, 2 * a, -e, i), g(s, 2 * t, 0, i), g(s, 2 * a + 1, n, 0);
							return;
						}
					}
					let o = _++;
					g(o, 2 * e, 0, i), g(o, 2 * n, 0, i);
				};
				for (let e = 0; e < t.edges.length; e++) {
					let n = t.edges[e];
					this.has(n.u) && this.has(n.v) && (r || this.sweepTurnMark[e] !== w || this.rowsOfGroups[n.lca]) && v(n.u, n.v, n.kind === 0 ? n.main ? i : 300 : 100);
				}
				for (let e of t.twinPairs) {
					if (!e.siblings || !this.has(e.a) || !this.has(e.b)) continue;
					let t = this.rel(e.a, e.b);
					if ((t === qr || t === Jr) !== r) for (let [t, n] of e.nodes) g(_, 2 * t, 0, 60), g(_, 2 * n, 0, 60), _++;
				}
				for (let [e, t, n] of o) v(e, t, n);
				if (m) return null;
				let y = new Int32Array(_).fill(-1), b = 0, x = (e) => (y[e] < 0 && (y[e] = b++), y[e]);
				x(0);
				let S = u.map(x), C = d.map(x), E = zr(b, S, C, f, p, 4 * b + 200, !l);
				if (!E) return null;
				let D = new Float64Array(2 * n);
				for (let e = 0; e < 2 * n; e++) {
					let t = s[e];
					y[t] >= 0 && (D[e] = E[y[t]] + c[e]);
				}
				let O = D[0];
				for (let e = 0; e < 2 * n; e++) D[e] = D[e] - O;
				return D;
			}, D, O = (e, i, a, o, s) => {
				let c = E(C, !1, e, i, s);
				if (!c) return !1;
				let l = new Float64Array(n), u = new Float64Array(n);
				for (let e of r) l[e] = c[2 * e], u[e] = t.isGroup[e] ? c[2 * e + 1] : c[2 * e] + $;
				let d = this.withLabels, f = new Float64Array(r.length);
				for (let e = 0; d && e < r.length; e++) {
					let n = r[e];
					if (n === 0 || !t.isGroup[n]) continue;
					let { l: i, r: a } = this.renderedSpanX(n, l, u);
					f[e] = a - i;
				}
				let p = D !== void 0 && D.labels === d && D.widths.every((e, t) => e === f[t]), m = p ? D.cons : this.consY(r, l, u);
				p || (D = {
					labels: d,
					widths: f,
					cons: m
				});
				let h = E(m, !0, a, o);
				if (!h) return !1;
				for (let e of r) v[e] = l[e], y[e] = u[e], b[e] = h[2 * e], x[e] = t.isGroup[e] ? h[2 * e + 1] : h[2 * e] + Q;
				return !0;
			};
			if (!O(m, h, g, _) && !d && p !== f) return u(e, !0);
			let k = (e, t, n) => {
				let r = (n) => this.inside(n >> 1, e) || this.inside(n >> 1, t), i = (n) => r(n) || m[n] === m[2 * e] || m[n] === m[2 * t];
				for (let e of [r, i]) {
					let t = [];
					for (let n = 0; n < C.tail.length; n++) C.soft[n] && !T[n] && (e(C.tail[n]) || e(C.head[n])) && t.push(n);
					if (t.length !== 0) {
						for (let e of t) T[e] = 1;
						if (n()) return !0;
						for (let e of t) T[e] = 0;
					}
				}
				return !1;
			}, A = t.twinPairs.filter((e) => this.has(e.a) && this.has(e.b)).sort((e, t) => c(t.a) - c(e.a)), j = /* @__PURE__ */ new Map();
			for (let e of A) {
				let n = this.partsOf(e.a), r = this.partsOf(e.b), i = n.root === r.root ? n.root : e.a, a = [];
				if (i === e.a) {
					let n = (e, r) => {
						let i = (t.followers.get(e) ?? []).find((e) => e.target === r);
						if (i) for (let r of t.kids[e]) {
							let e = i.map.get(r) ?? -1;
							a.push([
								r,
								r,
								e
							]), t.isGroup[r] && e >= 0 && n(r, e);
						}
					};
					n(e.a, e.b);
				} else {
					let e = (i) => {
						for (let o of t.kids[i]) a.push([
							o,
							n.parts.get(o) ?? -1,
							r.parts.get(o) ?? -1
						]), t.isGroup[o] && e(o);
					};
					e(i);
				}
				j.set(e, {
					root: i,
					parts: a
				});
			}
			let M = (e, t) => {
				let n = [
					t.a,
					t.b,
					j.get(t).root
				];
				return [e.a, e.b].some((e) => n.some((t) => e !== t && this.inside(e, t)));
			}, N = [];
			{
				let e = new Uint8Array(A.length);
				for (; N.length < A.length;) {
					let t = -1;
					for (let n = 0; n < A.length && t < 0; n++) {
						if (e[n]) continue;
						let r = A[n];
						A.every((t, i) => e[i] || i === n || !M(t, r)) && (t = n);
					}
					t < 0 && (t = e.indexOf(0)), e[t] = 1, N.push(A[t]);
				}
			}
			let P = new Set(this.alike.map(([e, t]) => Math.min(e, t) * n + Math.max(e, t)));
			for (let e of N) {
				let { root: t, parts: r } = j.get(e), i = (i, a = !0) => {
					let o = a ? t : e.b, s = m.slice(), c = h.slice(), u = g.slice(), d = _.slice(), f = e.siblings ? this.rel(e.a, e.b) : Yr, p = f === qr || f === Jr, S = !0;
					i && e.siblings && !P.has(Math.min(e.a, e.b) * n + Math.max(e.a, e.b)) && (S &&= p ? l(s, c, 2 * e.b, 2 * e.a, 0) : l(u, d, 2 * e.b, 2 * e.a, 0));
					let C = y[o] - v[o], w = x[o] - b[o];
					for (let n of t === e.a ? [e.a, e.b] : [
						t,
						e.a,
						e.b
					]) S &&= l(s, c, 2 * n + 1, 2 * n, C), S &&= l(u, d, 2 * n + 1, 2 * n, w);
					let E = (e, t, n) => {
						let r = v[n] - v[o], i = b[n] - b[o];
						S &&= l(s, c, 2 * e, 2 * t, r), S &&= l(s, c, 2 * e + 1, 2 * t, y[n] - v[o]), S &&= l(u, d, 2 * e, 2 * t, i), S &&= l(u, d, 2 * e + 1, 2 * t, x[n] - b[o]);
					};
					for (let [n, i, o] of r) t !== e.a && E(n, t, n), i >= 0 && E(i, e.a, a ? n : o), o >= 0 && E(o, e.b, a ? n : o);
					let D = [];
					if (!S || !O(s, c, u, d, e.written ? D : void 0)) return !1;
					for (let e of D) T[e] = 1;
					return m = s, h = c, g = u, _ = d, !0;
				};
				i(!0) || i(!1) || t === e.a && r.every(([, , e]) => e >= 0) && (i(!0, !1) || i(!1, !1)) || e.written && k(e.a, e.b, () => i(!1));
			}
			this.withLabels = !1;
			for (let e of r) {
				let t = this.pinsOf[e];
				if (!t || e === 0) continue;
				let { l: n, r, lefts: i, rights: a } = this.renderedSpanX(e, v, y);
				if (i.length > 0) {
					let t = n - $ / 2;
					for (let e of i) v[e] = t;
					v[e] = n;
				}
				if (a.length > 0) {
					let t = r - $ / 2;
					for (let e of a) v[e] = t;
					y[e] = r;
				}
				let o = (e) => t.filter((t) => this.pinSide[t] === e && this.has(t)), s = o(2);
				if (s.length > 0) {
					let t = Math.min(...s.map((e) => b[e]));
					for (let e of s) b[e] = t;
					b[e] = t + Z;
				}
				let c = o(3);
				if (c.length > 0) {
					let t = Math.max(...c.map((e) => b[e]));
					for (let e of c) b[e] = t;
					x[e] = t + Z;
				}
			}
			return {
				left: v,
				right: y,
				top: b,
				bottom: x
			};
		};
		this.setMembers(r), this.copyMaps = [];
		for (let e of t.twinPairs) {
			if (!(e.written || t.inLike[e.a] === 1 || t.inLike[e.b] === 1) || !this.has(e.a) || !this.has(e.b)) continue;
			let n = /* @__PURE__ */ new Map([[e.b, e.a]]), r = (e, i) => {
				let a = (t.followers.get(e) ?? []).find((e) => e.target === i);
				if (a) for (let i of t.kids[e]) {
					let e = a.map.get(i);
					e !== void 0 && (n.set(e, i), t.isGroup[i] && r(i, e));
				}
			};
			r(e.a, e.b), this.copyMaps.push(n);
		}
		for (let e of t.edges) this.has(e.u) && this.has(e.v) && o.push([
			e.u,
			e.v,
			e.kind === 0 ? e.main ? i : 300 : 100
		]);
		{
			let e = o.length;
			for (let t = 0; t < o.length && o.length < 64 * (e + 1); t++) {
				let [e, n, r] = o[t];
				for (let t of this.copyMaps) {
					let i = t.get(e), a = t.get(n);
					i !== void 0 && a !== void 0 && o.push([
						i,
						a,
						r
					]);
				}
			}
			o.splice(0, e);
		}
		let d = u();
		if (e) {
			let e = /* @__PURE__ */ new Set();
			for (;;) {
				let n = this.defectivePinGroups(r, d.left, d.right, d.top, d.bottom);
				if (n.length === 0) break;
				let i = !1, a = (n) => {
					if (!e.has(n)) {
						e.add(n), i = !0;
						for (let e of t.followers.get(n) ?? []) this.has(e.target) && a(e.target);
						for (let [e, r] of t.followers) if (this.has(e)) for (let t of r) t.target === n && a(e);
					}
				};
				for (let e of n) a(e);
				if (!i) break;
				d = u(e);
			}
		}
		this.copyMaps = void 0;
		let { left: f, right: p, top: m, bottom: h } = d;
		this.misdrawn = this.misdrawnAlike(f, p, m, h), this.astray = this.linesAstray(f, p, m, h);
		let g = vn(), _ = vn();
		for (let e of r) {
			if (e === 0 || t.phantom[e]) continue;
			let n = t.ids[e];
			t.isGroup[e] ? _[n] = {
				x: fn.x + f[e],
				y: fn.y + m[e],
				width: p[e] - f[e],
				height: h[e] - m[e]
			} : g[n] = {
				x: fn.x + f[e],
				y: fn.y + m[e],
				width: $,
				height: Q
			};
		}
		return {
			nodes: g,
			groups: _
		};
	}
};
// src/layout/flow/model.ts
function ri(e, t) {
	let n = [""], i = /* @__PURE__ */ new Map();
	for (let t of e.groups) i.has(t.id) || (i.set(t.id, n.length), n.push(t.id));
	let a = n.length;
	for (let t of e.nodes) i.has(t.id) || (i.set(t.id, n.length), n.push(t.id));
	let o = nr(e, n.length), { phantomSpecs: s } = o, c = n.length;
	for (let e of s) i.has(e.id) || (i.set(e.id, n.length), n.push(e.id));
	let l = n.length, u = new Uint8Array(l), d = new Int32Array(l), f = new Uint8Array(l), p = new Uint8Array(l), m = Array.from({ length: l }, () => []), h = Array(l).fill(""), g = new Uint8Array(l), _ = new Float64Array(l), v = new Float64Array(l), b = Array(l).fill("");
	u[0] = 1, d[0] = -1;
	for (let t of e.groups) {
		let e = i.get(t.id);
		e >= a || (u[e] = 1, d[e] = t.parentId === void 0 ? 0 : i.get(t.parentId) ?? 0, h[e] = t.label, g[e] = t.icon === void 0 ? 0 : 1, _[e] = hn(t.label, t.icon !== void 0), v[e] = mn(t.label, t.icon !== void 0) - 12);
	}
	for (let t of e.nodes) {
		let e = i.get(t.id);
		e < a || (d[e] = t.parentId === void 0 ? 0 : i.get(t.parentId) ?? 0, b[e] = t.icon, t.mount === "border" && d[e] > 0 && (p[e] = 1));
	}
	for (let e of s) {
		let t = i.get(e.id);
		t < c || (f[t] = 1, u[t] = +!!e.group, d[t] = i.get(e.parentId) ?? 0, b[t] = e.icon, e.mount === "border" && d[t] > 0 && (p[t] = 1));
	}
	for (let e = 1; e < l; e++) m[d[e]].push(e);
	let x = new Int32Array(l).fill(-1);
	for (let t of e.groups) {
		let e = i.get(t.id), n = t.like === void 0 ? void 0 : i.get(t.like);
		e < a && n !== void 0 && u[n] && (x[e] = n);
	}
	let S = new Int32Array(l), C = new Int32Array(l);
	{
		let e = 0, t = (n) => {
			S[n] = e++;
			for (let e of m[n]) t(e);
			C[n] = e++;
		};
		t(0);
	}
	let w = (e) => {
		let t = 0;
		for (let n = e; n > 0; n = d[n]) t++;
		return t;
	}, T = Array.from({ length: l }, () => []), E = new Int32Array(l), D = 0, O = (e, t) => {
		if (e === t) return !0;
		D++;
		let n = [e];
		for (E[e] = D; n.length > 0;) {
			let e = n.pop();
			for (let r of T[e]) {
				if (r === t) return !0;
				E[r] !== D && (E[r] = D, n.push(r));
			}
		}
		return !1;
	}, k = (e, t) => {
		let n = new Int32Array(l).fill(-1), r = [e];
		n[e] = e;
		for (let e = 0; e < r.length && n[t] === -1; e++) {
			let t = r[e];
			for (let e of T[t]) n[e] === -1 && (n[e] = t, r.push(e));
		}
		if (n[t] === -1) return [e, t];
		let i = [t];
		for (let r = t; r !== e; r = n[r]) i.push(n[r]);
		return i.reverse();
	}, A = [], j = [], M = new Uint8Array(l), N = (e, t) => {
		let n = e, r = t, i = w(n), a = w(r), o = n, s = r;
		for (; i > a;) o = n, n = d[n], i--;
		for (; a > i;) s = r, r = d[r], a--;
		for (; n !== r;) o = n, s = r, n = d[n], r = d[r];
		return [
			n,
			o,
			s
		];
	}, P = (e, n, r, { work: i = !1, reply: a = !1 } = {}) => {
		let [o, s, c] = N(e, n), l = r === 0 ? t.wFlow : r === 2 ? t.wStatic : t.wBack, u = r === 0 && !M[e];
		u && (M[e] = 1), j.push({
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
	}, F = (e, t) => e < t ? e * l + t : t * l + e, I = (e) => {
		let t = i.get(e.from), n = i.get(e.to);
		return t === void 0 || n === void 0 || t === n ? void 0 : [t, n];
	}, L = /* @__PURE__ */ new Map(), R = [], ee = /* @__PURE__ */ new Set(), te = [];
	for (let t of e.steps) for (let e of t.animations) {
		let t = I(e);
		if (!t) continue;
		let [n, r] = t, i = F(n, r);
		L.has(i) || L.set(i, void 0), e.response ? te.push([r, n]) : (R.push([n, r]), e.direction === "bidirectional" && ee.add(i));
	}
	for (let [e, t] of R) {
		let n = F(e, t);
		ee.has(n) || L.get(n) || (O(t, e) ? (A.push({
			u: e,
			v: t,
			way: k(t, e)
		}), L.set(n, () => P(e, t, 1))) : (L.set(n, () => P(e, t, 0, { work: !0 })), T[e].push(t)));
	}
	for (let [e, t] of R) {
		let n = F(e, t);
		if (L.get(n)) continue;
		let r = O(t, e), [i, a] = r ? [t, e] : [e, t];
		L.set(n, () => P(i, a, 0, { reply: r })), T[i].push(a);
	}
	let z = (e, t) => {
		let [n, r] = O(t, e) ? [t, e] : [e, t];
		return T[n].push(r), () => P(n, r, 3);
	};
	for (let [e, t] of te) {
		let n = F(e, t);
		L.get(n) || L.set(n, z(e, t));
	}
	for (let e of L.values()) e?.();
	for (let t of e.steps) for (let e of t.statics) {
		let t = I(e);
		if (!t) continue;
		let [n, r] = t, i = F(n, r);
		L.has(i) || (L.set(i, void 0), e.response ? z(r, n)() : O(r, n) ? (A.push({
			u: n,
			v: r,
			way: k(r, n)
		}), P(r, n, 2), T[r].push(n)) : (P(n, r, 2, { work: e.direction !== "bidirectional" }), T[n].push(r)));
	}
	let ne = [];
	for (let t of e.steps) for (let e of [...t.animations, ...t.statics]) {
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let r = [[t, n]];
		(e.direction === "bidirectional" || e.response) && r.push([n, t]);
		for (let [e, t] of r) {
			let [n, r, i] = N(e, t);
			r !== i && r !== n && i !== n && ne.push([r, i]);
		}
	}
	let re = new Int32Array(l);
	{
		let e = new Int32Array(l);
		for (let t = 0; t < l; t++) for (let n of T[t]) e[n] = e[n] + 1;
		let t = [];
		for (let n = 0; n < l; n++) e[n] === 0 && t.push(n);
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			for (let n of T[r]) re[n] < re[r] + 1 && (re[n] = re[r] + 1), e[n] = e[n] - 1, e[n] === 0 && t.push(n);
		}
	}
	let ie = new Float64Array(l).fill(1e400), B = new Uint8Array(l);
	{
		let e = 0;
		for (let t of j) ie[t.u] === 1e400 && (ie[t.u] = e++), ie[t.v] === 1e400 && (ie[t.v] = e++), B[t.u] = 1, B[t.v] = 1;
		for (let e = 0; e < l; e++) ie[e] === 1e400 && (ie[e] = 1e6 + e);
		let t = (e) => {
			for (let n of m[e]) t(n), ie[n] < ie[e] && (ie[e] = ie[n]), B[n] && (B[e] = 1);
		};
		t(0);
	}
	let ae = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of t.statics) {
		if (!e.label) continue;
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let a = Math.ceil(Math.min(188, y(e.label, r)) + 32 - (_r - 44)), o = t < n ? t * l + n : n * l + t;
		a > (ae.get(o) ?? 0) && ae.set(o, a);
	}
	let oe = /* @__PURE__ */ new Set(), se = /* @__PURE__ */ new Set();
	for (let e of j) oe.add(e.u < e.v ? e.u * l + e.v : e.v * l + e.u), (u[e.u] || u[e.v]) && e.cu !== e.lca && e.cv !== e.lca && se.add(e.cu < e.cv ? e.cu * l + e.cv : e.cv * l + e.cu);
	let ce = new Float64Array(l);
	for (let t of en(e)) {
		let e = i.get(t);
		e !== void 0 && (ce[e] = 30);
	}
	let V = {
		n: l,
		ids: n,
		index: i,
		isGroup: u,
		parent: d,
		kids: m,
		phantom: f,
		mounted: p,
		iconOf: b,
		flowIdx: ie
	}, H = ur(V, o, j), { followers: U, isFollower: W, inLike: G, twinPairs: le } = H;
	for (let e = !0; e;) {
		e = !1;
		for (let [t, n] of U) for (let r of n) if (r.written) {
			B[r.target] && !B[t] && (B[t] = 1, e = !0);
			for (let [t, n] of r.map) B[n] && !B[t] && (B[t] = 1, e = !0);
		}
		if (e) {
			for (let e = 1; e < l; e++) if (B[e]) for (let t = d[e]; t > 0 && !B[t]; t = d[t]) B[t] = 1;
		}
	}
	mr(V, H, {
		titleEnd: v,
		minW: _,
		loop: ce,
		labelNeed: ae,
		linked: oe,
		boxLinked: se
	});
	let K = Array.from({ length: l }, () => []), q = Array.from({ length: l }, () => []), J = Array.from({ length: l }, () => []), ue = new Int32Array(l), de = new Uint8Array(l), fe = new Int32Array(l);
	for (let e = 0; e < j.length; e++) {
		let t = j[e];
		if (!u[t.u] && !u[t.v] && t.cu !== t.lca && t.cv !== t.lca) for (let n = t.lca; n >= 0; n = d[n]) K[n].push(e);
		let n = e + 1, r = 0;
		for (let e = d[t.u]; e >= 0; e = d[e]) ue[e] === n ? de[e] = de[e] | 1 : (ue[e] = n, de[e] = 1, fe[r++] = e);
		for (let e = d[t.v]; e >= 0; e = d[e]) ue[e] === n ? de[e] = de[e] | 2 : (ue[e] = n, de[e] = 2, fe[r++] = e);
		let i = (u[t.u] ? 4 : 0) | (u[t.v] ? 8 : 0) | (t.cu !== t.lca && t.cv !== t.lca ? 16 : 0);
		for (let t = 0; t < r; t++) {
			let n = fe[t];
			q[n].push(e), J[n].push(de[n] | i);
		}
	}
	let pe = K.map((e) => Int32Array.from(e)), me = q.map((e) => Int32Array.from(e)), he = J.map((e) => Uint8Array.from(e)), Y = j.length, ge = new Int32Array(Y), _e = new Int32Array(Y), ve = new Int32Array(Y), ye = new Int32Array(Y), be = new Int32Array(Y), xe = new Uint8Array(Y), Se = new Uint8Array(Y), Ce = new Uint8Array(Y), we = new Float64Array(Y);
	for (let e = 0; e < Y; e++) {
		let t = j[e];
		ge[e] = t.u, _e[e] = t.v, ve[e] = t.cu, ye[e] = t.cv, be[e] = t.lca, xe[e] = t.kind, Se[e] = +!!t.work, Ce[e] = +((t.kind === 1 || t.kind === 3) && !u[t.u] && !u[t.v]), we[e] = t.w;
	}
	return {
		n: l,
		ids: n,
		isGroup: u,
		parent: d,
		kids: m,
		tin: S,
		tout: C,
		edges: j,
		feeds: ne,
		flowIdx: ie,
		grank: re,
		minW: _,
		labels: h,
		hasIcon: g,
		loop: ce,
		connected: B,
		dag: T,
		titleEnd: v,
		followers: U,
		isFollower: W,
		inLike: G,
		likeOf: x,
		twinPairs: le,
		phantom: f,
		labelNeed: ae,
		mounted: p,
		linked: oe,
		boxLinked: se,
		closing: A,
		rulesEdges: pe,
		subtreeEdges: me,
		subtreeEdgeMask: he,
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
// src/layout/flow/settle.ts
function ii(e) {
	return {
		unstacked: e.unstacked() + e.misdrawn,
		astray: e.astray
	};
}
var ai = (e) => Math.round(e * 1e6), oi = (e, t) => (Pr(e.stats, t.stats) || Ir(e.drawn) - Ir(t.drawn) + .25) < 0;
function si(e, t, n, r) {
	let { eng: i, stackCopies: a } = e.from, { restore: o } = e.from, { stats: s } = e, c = t, l = Rr(i.m, e.layout, c.over, n), u = /* @__PURE__ */ new Set([JSON.stringify(e.layout)]), d = {
		rounds: 0,
		tried: 0,
		taken: 0
	};
	for (o(), i.stackCopies = a; d.rounds < n.settle;) {
		d.rounds++;
		let e = /* @__PURE__ */ new Set([ai(i.evaluate(0))]), t = i.moves(n.settlePlaces).sort((e, t) => e.cost - t.cost).filter(({ cost: t }) => !e.has(ai(t)) && e.add(ai(t))), a = [];
		for (let e of t.slice(0, n.settleTries)) {
			e.apply(), d.tried++;
			let t = i.finish(), r = ii(i), c = Pr(r, s), f = JSON.stringify(t);
			if (c <= 0 && !u.has(f)) {
				u.add(f);
				let o = Lr(t, n), s = Rr(i.m, t, o, n);
				(c < 0 || s < l) && a.push({
					layout: t,
					stats: r,
					over: o,
					asks: s,
					move: e
				});
			}
			o();
		}
		a.sort((e, t) => Pr(e.stats, t.stats) || e.asks - t.asks);
		let f = a.slice(0, n.settleDraw), p = r(f.map((e) => e.layout)), m = f.find((e, t) => {
			let n = p.take(t);
			if (!n) return !1;
			let r = {
				lines: n,
				over: e.over
			};
			return oi({
				drawn: r,
				stats: e.stats
			}, {
				drawn: c,
				stats: s
			}) ? (c = r, !0) : !1;
		});
		if (p.done(), m && ({stats: s, asks: l} = m, m.move.apply(), o = i.keep(), d.taken++), o(), !m) break;
	}
	return i.stackCopies = !1, {
		from: {
			eng: i,
			restore: o,
			stackCopies: a
		},
		drawn: c,
		stats: s,
		...d
	};
}
// src/layout/flow2d.ts
function ci(e) {
	let t = ri(e, xr);
	return t.closing.map(({ u: e, v: n, way: r }) => ({
		from: t.ids[e],
		to: t.ids[n],
		loop: r.map((e) => t.ids[e])
	}));
}
function li(e, t = {}, n, r) {
	let i = {
		...xr,
		...t
	}, a = ri(e, i), o = ui(e), s = ri(o, i), c = rn(), l = {}, u = di(i, (e, t = {}) => hi(e, t, a, s, r), l, c !== void 0), { from: d } = u[0];
	if (c && d.eng.pieceLined[0]) {
		let e = [];
		for (let t of a.edges) t.kind === 0 && e.push([a.ids[t.u], a.ids[t.v]]);
		let t = i.settle > 0 ? i.effort : 0, n, r = {
			from: 0,
			rounds: 0,
			tried: 0,
			taken: 0
		};
		for (let { picture: s, drawn: d } of fi(o, u, e, i, l)) {
			if (n && r.tried * a.edges.length ** 2 >= t) break;
			let l = si(s, d ?? {
				lines: c(o, s.layout, e),
				over: s.over
			}, i, (t) => an(o, t, e));
			r.from++, r.rounds += l.rounds, r.tried += l.tried, r.taken += l.taken, (!n || oi(l, n)) && (n = l);
		}
		l.settled = r, n && (d = n.from);
	}
	d.restore();
	let f = _i(d.eng, () => new ni(a, { ...i }, r), a, l);
	return n && Object.assign(n, l), f;
}
function ui(e) {
	let t = ({ label: e, ...t }) => t;
	return {
		...e,
		groups: e.groups.map((e) => ({
			...e,
			label: "Group name"
		})),
		nodes: e.nodes.map((e) => ({
			...e,
			label: "Node name",
			sub: "Description"
		})),
		steps: e.steps.map((e) => ({
			...e,
			animations: e.animations.map(t),
			statics: e.statics.map(t)
		}))
	};
}
function di(e, t, n, r) {
	let i = {
		...e,
		fold: 0
	}, a = t(i);
	if (e.fold > 0 && a.first.over > 1 + 1e-6 && a.first.from.eng.lines > 0) {
		let n = t(e);
		Pr(n.first.stats, a.first.stats) <= 0 && n.first.over < a.first.over - 1e-6 && (a = n, i = e);
	}
	let { eng: o } = a.first.from;
	if (Object.assign(n, {
		evals: o.evals,
		lines: o.lines,
		copies: o.copies.length,
		alike: o.alike.length
	}), !r) return [a.first];
	let s = [a.first];
	if (e.likeLate > 0 && o.anyInUse(o.alike)) {
		let e = t(i, { late: !0 });
		s.push({
			...e.first,
			what: "late"
		}, ...e.others());
	}
	s.push(...a.others());
	for (let n of e.starts) {
		let e = t(i, { start: n });
		s.push({
			...e.first,
			what: "again"
		}, ...e.others());
	}
	let c = /* @__PURE__ */ new Set();
	return s.filter((e) => {
		let t = JSON.stringify(e.layout);
		return !c.has(t) && (c.add(t), !0);
	});
}
function fi(e, t, n, r, i) {
	let { chosen: a, others: o } = mi(t, r), s = o.map((e) => ({ picture: e }));
	if (a.length < 2) return [{ picture: a[0] }, ...s];
	let c = [], l = an(e, a.map((e) => e.layout), n), u, d = [];
	try {
		for (let e of t) {
			let t = a.indexOf(e);
			if (t < 0) {
				c.push({
					what: e.what,
					taken: !1
				});
				continue;
			}
			let n = l.take(t);
			if (!n) continue;
			let r = {
				lines: n,
				over: e.over
			}, i = !u || Ir(r) < Ir(u.drawn) - .25;
			c.push({
				what: e.what,
				counted: pi(r),
				taken: i
			}), d.push({
				picture: e,
				drawn: r
			}), i && (u = d[d.length - 1]);
		}
	} finally {
		l.done();
	}
	return i.judged = { tried: c }, d.sort((e, t) => Ir(e.drawn) - Ir(t.drawn)), [
		...d.filter((e) => e === u),
		...d.filter((e) => e !== u),
		...s
	];
}
function pi({ lines: e, over: t }) {
	return {
		crossings: e.crossings,
		sharedCrossings: e.sharedCrossings,
		bends: e.railBends,
		length: e.railLen,
		against: e.flowAgainst ?? 0,
		over: t
	};
}
function mi(e, t) {
	let n = e.filter((t) => e.every((e) => Pr(t.stats, e.stats) <= 0)), r = n.map((e) => ({
		t: e,
		asks: Rr(e.from.eng.m, e.layout, e.over, t)
	})).sort((e, t) => e.asks - t.asks).map(({ t: e }) => e), i = r.slice(0, t.drawMost);
	return {
		chosen: n.filter((e) => i.includes(e)),
		others: r.slice(t.drawMost)
	};
}
function hi(e, t, n, r, i) {
	let a = new ni(n, { ...e }, i);
	a.names = r;
	let o = t.late === !0 && a.anyInUse(a.alike), { start: s } = t, c = (t, n = !1) => {
		let r = a.finish();
		return {
			what: t,
			layout: r,
			over: Lr(r, e),
			stats: ii(a),
			from: {
				eng: a,
				restore: a.keep(),
				stackCopies: n
			}
		};
	}, l = (t) => {
		if (s) for (let n of Object.keys(s)) a.prm[n] = t ? s[n] : e[n];
	};
	a.linesAlone = o, l(!0), a.arrangeAll();
	let u;
	s && (a.improveAll(1), l(!1), u = a.keep()), o ? (a.improveAll(), a.linesAlone = !1, a.improveAll()) : gi(a);
	let d = c("first");
	return {
		first: d,
		others: () => {
			let t = [];
			return u && (u(), t.push(c("again"))), e.peerCost > 0 && a.anyInUse(a.copies) && (d.from.restore(), a.stackCopies = !0, a.improveAll(), t.push(c("stacked", !0)), a.stackCopies = !1), t;
		}
	};
}
function gi(e) {
	e.improveAll(), e.stackLike() && e.improveAll(), e.unstacked() > 0 && e.stackRuns() && e.improveAll();
}
function _i(e, t, n, r) {
	let i = {
		unstacked: 0,
		astray: 0
	}, a = (e) => {
		e.names = n;
		let t = e.finish(), { unstacked: r, astray: a } = ii(e);
		return i.unstacked += r, i.astray += a, e.hasPinDefect(t) ? e.finish(!0) : t;
	}, o = e.pieceLined[0] === !0, s = o ? a(e) : {
		nodes: vn(),
		groups: vn()
	}, c = +!!o, l = e, u = [];
	if (c < e.pieces.length) {
		l = t(), l.names = n, l.arrangeAll();
		for (let e = c; e < l.pieces.length; e++) l.usePiece(e), l.arrangeRoot(), gi(l), u.push(a(l));
	}
	let d = [
		"left",
		"right",
		"top",
		"bottom"
	], { m: f } = e, p = /* @__PURE__ */ new Map();
	for (let t = 1; t < f.n; t++) {
		let n = t;
		for (; f.parent[n] > 0;) n = f.parent[n];
		let r = (o && e.piece[n] === 0 ? e : l).pinSide[t];
		r >= 0 && p.set(f.ids[t], d[r]);
	}
	return Object.assign(r, i, { mountSides: p }), vi(s, u);
}
function vi(e, t) {
	if (t.length === 0) return e;
	let n = {
		nodes: Object.assign(vn(), e.nodes),
		groups: Object.assign(vn(), e.groups)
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
var yi = /* @__PURE__ */ new WeakMap();
function bi(e) {
	let t = yi.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of Qt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return yi.set(e, r), r;
}
function xi(e, t) {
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
function Si(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function Ci(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function wi(e, t) {
	return Si(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * Si(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && Si(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * Si(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
// src/layout/index.ts
function Ti() {
	return globalThis.__davFlowParams ?? {};
}
function Ei(e) {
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
			e.visible
		]),
		e.steps.map((e) => [e.animations.map((e) => [
			e.from,
			e.to,
			e.direction,
			e.response === !0
		]), e.statics.map((e) => [
			e.from,
			e.to,
			e.label,
			e.response === !0
		])]),
		Ti()
	]);
}
function Di(e) {
	return JSON.stringify(e.steps.map((e) => [e.animations.map((e) => e.style), e.statics.map((e) => [e.style, e.direction])]));
}
function Oi(e) {
	return `${Ei(e)}\n${Di(e)}`;
}
var ki;
function Ai(e) {
	let t = Oi(e);
	return ki?.key !== t && (ki = {
		key: t,
		layout: ji(e)
	}), ki.layout;
}
function ji(e) {
	return li(e, Ti());
}
// src/scene/geometry.ts
var Mi = (e) => "points" in e, Ni = 82, Pi = 16, Fi = 84, Ii = 18;
function Li(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = Fi + t * Ii, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(Ni), o = i(Pi), s = Bi(e, n, a, 1), c = Bi(e, n, o, 1);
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
var Ri = 22;
function zi(e, t = !0, n = !0, r = Fi) {
	let i = t ? 1 : -1, a = n ? -1 : 1, o = {
		x: t ? e.x + e.width : e.x,
		y: n ? e.y : e.y + e.height
	}, s = {
		x: o.x - i * Ri,
		y: o.y
	}, c = {
		x: o.x,
		y: o.y - a * Ri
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
function Bi(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var Vi = 9, Hi = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function Ui(e, t, n) {
	let r = Hi(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function Wi(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var Gi = 32;
function Ki(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= Gi; e++) {
		let n = Wi(i, t, e / Gi);
		i.length += Hi(a, n), r.push(i.length), a = n;
	}
	return i;
}
function qi(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? ta((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / Gi;
		}
	}
	return 0;
}
var Ji = /* @__PURE__ */ new WeakMap();
function Yi(e) {
	let t = Ji.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: Hi(i, t)
			});
			break;
		}
		let s = Math.min(Vi, Hi(o, t) / 2, Hi(t, a) / 2), c = Ui(t, o, s), l = Ui(t, a, s);
		r.push({
			from: i,
			to: c,
			length: Hi(i, c)
		}), r.push(Ki(c, t, l)), i = l;
	}
	return Ji.set(e, r), r;
}
function Xi(e) {
	return Mi(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function Zi(e) {
	if (!Mi(e)) return {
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
function Qi(e, t) {
	return Mi(e) ? $i(e, t) : ea(e, t);
}
function $i(e, t) {
	let n = Yi(e), r = ta(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? Wi(e, e.via, qi(e, r)) : Ui(e.from, e.to, r);
		r -= e.length;
	}
	return Zi(e).end;
}
function ea(e, t) {
	let n = ta(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function ta(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function na(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function ra(e, t, n) {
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
// src/scene/routeGrid.ts
var ia = 8, aa = 12, oa = 12, sa = 5, ca = 7, la = 2.5, ua = 1.25, da = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
});
function fa(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= ca ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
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
function pa(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = da(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - ia, !1], [e.area.x + e.area.width + ia, !1]), e.labelArea && i.push([e.labelArea.x - aa, !1], [e.labelArea.x + e.labelArea.width + aa, !1]), a.push([e.badge.y, !1], [e.area.y - ia, !1], [e.area.y + e.area.height + ia, !1]);
	});
	for (let e of t) for (let t of [-12, oa]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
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
		xs: fa(i),
		ys: fa(a)
	};
}
function ma(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = da(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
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
		let a = da(t), o = da(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function ha(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function ga(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
var _a = 3.5;
function va(e) {
	return {
		x: e.x,
		y: e.y,
		width: e.width,
		height: e.height + _a
	};
}
function ya(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, ha(a, t.x) - 1);
	for (let f = Math.max(0, ha(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = p > t.y && !(i?.ys.has(p) ?? !1), h = m && (r?.ys.has(p) ?? !1), g = f < c - 1 && o[f + 1] > t.y;
		for (let o = d; o < s; o++) {
			let c = a[o];
			if (c >= l) break;
			let u = f * s + o;
			m && o < s - 1 && a[o + 1] > t.x && ga(e.level, u, n, h), g && c > t.x && !(i?.xs.has(c) ?? !1) && ga(e.upright, u, n, r?.xs.has(c) ?? !1);
		}
	}
}
function ba(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let s of o) {
		let o = t[s].rect, c = o.x + o.width, l = o.y + o.height, u = Math.max(0, ha(n, o.x) - 1);
		for (; u < i - 1 && (n[u] + n[u + 1]) / 2 <= o.x;) u++;
		let d = u;
		for (; d < i - 1 && (n[d] + n[d + 1]) / 2 < c;) d++;
		let f = ha(n, o.x), p = f;
		for (; p < i && n[p] < c;) p++;
		for (let t = Math.max(0, ha(r, o.y) - 1); t < a; t++) {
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
function xa(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, ha(n, o.x) - 1);
		for (let s = ha(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function Sa(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, ha(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, ha(t, p - sa - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + sa) break;
				if (!(Math.abs(a - p) >= sa)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
var Ca = (e) => ({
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
}), wa = { current: void 0 }, Ta = -1, Ea = 0, Da, Oa = [], ka = [], Aa = [];
function ja(e, t) {
	for (let n of t) e[n] = void 0;
	t.length = 0;
}
function Ma(e, t, n, r) {
	let i = e.block.subarray(0, t), a = e.door.subarray(0, t), o = e.zone.subarray(0, t), s = e.use.subarray(0, t), c = e.nearUse.subarray(0, t), l = e.badge.subarray(0, t), u = e.border.subarray(0, t), d = e.unrelCrowdDirty.subarray(0, t);
	return n && (i.fill(-1), a.fill(0), o.fill(-1), s.fill(0), c.fill(0), l.fill(0), u.fill(0), d.fill(0), ja(e.routes, r)), {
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
function Na(e) {
	return {
		level: Ca(e),
		upright: Ca(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function Pa(e, t) {
	if (!t) return Na(e);
	let n = wa.current, r = !0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			...Na(t)
		}, wa.current = n, Ta = -1, Ea = 0, Oa.length = ka.length = Aa.length = 0, r = !1;
	}
	let i = n.vertexUse.subarray(0, e), a = n.vertexDirs.subarray(0, e), o = n.vertexStraightH.subarray(0, e), s = n.vertexStraightV.subarray(0, e);
	return r && (i.fill(0), a.fill(0), o.fill(0), s.fill(0), ja(n.vertexRoutes, Aa)), {
		level: Ma(n.level, e, r, Oa),
		upright: Ma(n.upright, e, r, ka),
		vertexUse: i,
		vertexDirs: a,
		vertexStraightH: o,
		vertexStraightV: s,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function Fa(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 7 && (t[n] = 1);
	return t;
}
function Ia(e, t, n, r, i = !1) {
	let a = ma(e, r, n), { xs: o, ys: s } = pa(e, t, n, a), c = o.length * s.length, l = Fa(s), u = Fa(o), d = Pa(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
	if (!i || Ta !== m || Ea < c) {
		for (let e = 0; e < h; e++) {
			let t = e * m;
			for (let n = 0; n < m; n++) f[t + n] = n, p[t + n] = e;
		}
		i && (Ta = m, Ea = c);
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
	i && (Da = g);
	let _ = {
		xs: /* @__PURE__ */ new Set(),
		ys: /* @__PURE__ */ new Set()
	};
	e.forEach((e, t) => {
		e.groupBorder || (_.xs.add(e.station.x + e.station.width / 2), _.ys.add(e.station.y + e.station.height / 2), ya(g, va(e.area), t, g.ports[t]), e.labelArea && ya(g, va(e.labelArea), t, g.ports[t]));
	});
	for (let e of n) ya(g, e, -2), ya(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	ba(g, t), xa(g, e), Sa(g, t);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * ua : r;
			S[n] = i, C[n] = x[n] === 1 ? i * la : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * la : t;
		}
	}
	return g;
}
var La = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, Ra = (e, t, n) => e << 4 | t << 2 | n, za = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Ba(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = za(r, n) - za(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(za(a, u) - za(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function Va(e, t, n, r) {
	return t !== (e + 2 & 3) && r !== (n + 2 & 3) && !(e === n && t === r || e === r && t === n);
}
function Ha(e, t, n, r, i, a, o) {
	let s = r;
	return Ba(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + La(n[s - 1], n[s], i) : -1));
}
function Ua(e, t, n) {
	n > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
}
function Wa(e, t, n, r, i) {
	i > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), Ua(e, t, i);
	let a = n ? r.pToY[t] : r.pToX[t], o = n ? r.W : 1, s = n ? r.nearRow : r.nearCol;
	a > 0 && s[a - 1] === 1 && Ua(e, t - o, i), s[a] === 1 && Ua(e, t + o, i);
}
function Ga(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c } = e, l = e === Da, u = 0;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (Wa(h, g, m, e, 1), n >= 0) {
			let e = h.routes[g];
			e ? e.push(n) : (h.routes[g] = [n], l && (m ? Oa : ka).push(g));
			let t = La(f, p, r);
			if (d > 0) {
				let e = Ra(n, u, t), r = c[f];
				if (r ? r.push(e) : (c[f] = [e], l && Aa.push(f)), i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (u + 2 & 3) | 1 << t, u === t) {
					let e = u & 1 ? s : o;
					e[f] = Math.min(255, e[f] + 1);
				}
			}
			u = t;
		}
	}
}
function Ka(e, t, n) {
	let { vertexUse: r, vertexDirs: i, vertexStraightH: a, vertexStraightV: o, vertexRoutes: s } = e;
	for (let c = 0; c + 1 < t.length; c++) {
		let l = t[c], u = t[c + 1], d = Math.abs(l - u) === 1, f = d ? e.level : e.upright, p = Math.min(l, u), m = f.routes[p];
		if (m) {
			let e = m.indexOf(n);
			e !== -1 && m.splice(e, 1), m.length === 0 && (f.routes[p] = void 0);
		}
		if (Wa(f, p, d, e, -1), c > 0) {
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
var qa = [
	40,
	52,
	115
], Ja = new Int32Array([
	0,
	0,
	0,
	0,
	qa[0],
	qa[1],
	qa[2],
	qa[2],
	qa[0] + qa[1],
	qa[1] + qa[2],
	qa[2] * 2,
	qa[2] * 2
]), Ya = 4, Xa = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], Za = 6, Qa = 1, $a = 160, eo = 1, to = .25, no = .75, ro = 30, io = 40, ao = 55, oo = 18, so = 180, co = 2, lo = [
	1,
	0,
	-1,
	0
], uo = [
	0,
	1,
	0,
	-1
], fo = 0, po = 1, mo = 2, ho = 3, go = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) go[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
var _o = 0, vo = 0, yo = 0, bo = /* @__PURE__ */ new Float64Array(), xo = /* @__PURE__ */ new Int32Array(), So = /* @__PURE__ */ new Uint8Array(), Co = 0, wo = /* @__PURE__ */ new Float32Array(), To = /* @__PURE__ */ new Uint32Array(), Eo = /* @__PURE__ */ new Uint32Array(), Do = /* @__PURE__ */ new Uint32Array(), Oo = /* @__PURE__ */ new Uint32Array(), ko = /* @__PURE__ */ new Uint32Array(), Ao = /* @__PURE__ */ new Uint32Array(), jo = /* @__PURE__ */ new Float64Array(), Mo = /* @__PURE__ */ new Float64Array(), No = /* @__PURE__ */ new Uint32Array(), Po = /* @__PURE__ */ new Uint32Array(), Fo = /* @__PURE__ */ new Uint32Array(), Io = /* @__PURE__ */ new Float64Array(), Lo = 0, Ro = /* @__PURE__ */ new Float64Array(), zo = 0, Bo = /* @__PURE__ */ new Uint8Array(), Vo = /* @__PURE__ */ new Float64Array(), Ho = /* @__PURE__ */ new Uint32Array(), Uo = 0, Wo = /* @__PURE__ */ new Uint8Array(), Go = /* @__PURE__ */ new Float64Array(), Ko = /* @__PURE__ */ new Uint32Array(), qo = /* @__PURE__ */ new Float64Array(32768);
qo[0] = -1e400;
var Jo = /* @__PURE__ */ new Int32Array(32768), Yo = 0, Xo = 0, Zo = 0, Qo = -1, $o = 0, es = -1, ts = .5, ns = 0, rs = -1, is = 0, as = -1, os = 0, ss = -1, cs = 0, ls = -1;
function us(e, t, n, r, i) {
	e > yo && (bo = new Float64Array(e), xo = new Int32Array(e), So = new Uint8Array(e), yo = e), t > Co && (wo = new Float32Array(t * 2), To = new Uint32Array(t * 2), Eo = new Uint32Array(t), Do = new Uint32Array(t), Oo = new Uint32Array(t), ko = new Uint32Array(t), Ao = new Uint32Array(t), jo = new Float64Array(t), Mo = new Float64Array(t), No = new Uint32Array(t), Po = new Uint32Array(t), Fo = new Uint32Array(t), Io = new Float64Array(t * 4), Co = t), n + 1 > Lo && (Ro = new Float64Array(n + 1), Lo = n + 1), r > zo && (Bo = new Uint8Array(r), Vo = new Float64Array(r), Ho = new Uint32Array(r), zo = r), i > Uo && (Wo = new Uint8Array(i), Go = new Float64Array(i), Ko = new Uint32Array(i), Uo = i);
}
function ds() {
	return _o >= 0xfffffff0 && (To.fill(0), Eo.fill(0), Do.fill(0), Oo.fill(0), ko.fill(0), Ao.fill(0), Ho.fill(0), Ko.fill(0), No.fill(0), Po.fill(0), Fo.fill(0), _o = 0), ++_o;
}
function fs() {
	return vo >= 252 && (So.fill(0), vo = 0), vo += 4;
}
function ps() {
	let e = qo.length * 2, t = new Float64Array(e);
	t.set(qo);
	let n = new Int32Array(e);
	n.set(Jo), qo = t, Jo = n;
}
function ms(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
var hs = (e) => e === "in" ? 2 : +(e === "out"), gs = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o = !1;
	#s = Qa;
	#c = to;
	#l = void 0;
	#u;
	#d;
	#f = 0;
	#p;
	#m;
	#h;
	#g;
	#_;
	#v;
	lastOptimalCost = 1e400;
	constructor(e, t, n = [], r, i) {
		let a = e.W * e.H, o = a * 16, s = r ?? 0;
		if (r === void 0) for (let t of [e.level, e.upright]) {
			let e = t.zone;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				n >= s && (s = n + 1);
			}
		}
		us(o, a, s, e.W, e.H), this.#e = e, this.#t = t, this.#n = n;
		let c = new Uint8Array(n.length), l = new Uint8Array(n.length), u = new Uint8Array(n.length);
		if (i) for (let e = 0; e < n.length; e++) {
			let t = i[e];
			t && (c[e] = t.style === "solid" ? 1 : t.style === "dashed" ? 2 : 0, l[e] = hs(Tc(t, !1)), u[e] = hs(Tc(t, !0)));
		}
		this.#r = c, this.#i = l, this.#a = u;
		let d = Array.from({ length: t.length }, () => []);
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			d[t[0]]?.push(e), t[1] !== t[0] && d[t[1]]?.push(e);
		}
		this.#u = d, this.#d = Array(n.length), this.#p = new Uint8Array(n.length), this.#m = new Uint8Array(t.length * 4), this.#h = new Uint8Array(t.length * 4), this.#g = new Uint8Array(t.length * 4), this.#_ = Array(t.length * 2), this.#v = new Float64Array(t.length * 2).fill(-1);
	}
	#y(e, t, n, r) {
		if (r >= 0 && (this.#d[r] = n > 0 ? t : void 0), t.length < 2) return;
		let i = this.#e.W, a = e.from * 4 + La(t[0], t[1], i), o = e.to * 4 + (La(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
			let r = e[t] ?? 0;
			e[t] = n > 0 ? Math.min(255, r + 1) : r > 0 ? r - 1 : 0;
		};
		s(this.#m, a), s(this.#g, a), s(this.#m, o), s(this.#h, o);
	}
	recordPorts(e, t, n = -1) {
		this.#y(e, t, 1, n);
	}
	removePorts(e, t, n = -1) {
		this.#y(e, t, -1, n);
	}
	#b(e, t) {
		let n = e * 4, r = this.#m, i = t ? this.#g : this.#h, a = 0;
		for (let e = 0; e < 4; e++) {
			let t = r[n + e], o = Math.min(t, 7), s = t >= 3 && i[n + e] > 0 ? 8 : 0;
			a = a << 4 | o | s;
		}
		return a;
	}
	#x(e, t, n) {
		if (!this.#o || !n.style) return 0;
		let r = hs(Tc(n, t));
		if (r === 0) return 0;
		let i = this.#u[e];
		if (!i) return 0;
		let a = this.#p, o = this.#d, s = this.#n, c = this.#i, l = this.#a, u = this.#e.W, d = 0;
		for (let t = 0; t < i.length; t++) {
			let n = i[t];
			if (a[n] < 3) continue;
			let f = o[n];
			if (!f || f.length < 2) continue;
			let p = s[n];
			p[0] === e && c[n] === r && (d |= 1 << La(f[0], f[1], u)), p[1] === e && l[n] === r && (d |= 1 << (La(f[f.length - 2], f[f.length - 1], u) + 2 & 3));
		}
		return d;
	}
	#S(e, t, n = 0) {
		let r = 0;
		if (n !== 0) {
			let i = e * 4;
			for (let e = 0; e < 4; e++) n & 1 << e && this.#m[i + e] >= 3 && (t ? this.#g : this.#h)[i + e] === 0 && (r |= 1 << e);
		}
		let i = e * 2 + +!!t, a = r << 16 | this.#b(e, t), o = this.#_[i];
		if (o && this.#v[i] === a) return o;
		let { ports: s, xIndex: c, yIndex: l, xs: u, ys: d, W: f, H: p, level: m, upright: h } = this.#e, g = this.#t[e], _;
		if (g.groupBorder) {
			let n = g.groupBorder, i = n.x + n.width, a = n.y + n.height, o = n.x + n.width / 2, s = n.y + n.height / 2;
			_ = /* @__PURE__ */ new Map();
			let v = (n, i, a, o) => {
				let s = n + lo[a], c = i + uo[a];
				if (s < 0 || c < 0 || s >= f || c >= p) return;
				let l = !(a & 1), u = l ? m : h, d = l ? i * f + Math.min(n, s) : Math.min(i, c) * f + n;
				if (u.block[d] === -2) return;
				let g = t ? a + 2 & 3 : a, v = i * f + n, y = _.get(v) ?? (/* @__PURE__ */ new Float64Array(4)).fill(1e400), b = e * 4 + a, x = r & 1 << a ? 0 : this.#m[b] ?? 0, S = Xa[Math.min(Xa.length - 1, x)] ?? 0;
				y[g] = Math.min(y[g], o * .02 + S), _.set(v, y);
			}, y = c.get(n.x), b = c.get(i), x = l.get(n.y), S = l.get(a);
			for (let e = 0; e < p; e++) {
				let t = d[e];
				t < n.y + 18 || t > a - 12 || (y !== void 0 && v(y, e, mo, Math.abs(t - s)), b !== void 0 && v(b, e, fo, Math.abs(t - s)));
			}
			for (let e = 0; e < f; e++) {
				let t = u[e];
				t < n.x + 14 || t > i - 14 || (x !== void 0 && v(e, x, ho, Math.abs(t - o)), S !== void 0 && v(e, S, po, Math.abs(t - o)));
			}
		} else {
			let n = da(g);
			_ = /* @__PURE__ */ new Map();
			let i = (i, a, o) => {
				let s = c.get(i), u = l.get(a);
				if (s === void 0 || u === void 0) return;
				let d = (/* @__PURE__ */ new Float64Array(4)).fill(1e400);
				for (let s of o) {
					let o = 0;
					g.hasLoop && (t && s === po || !t && s === ho) && (o += io);
					let c = t ? s + 2 & 3 : s;
					if ((g.mountedAxis === "x" && (c === ho || c === po) || g.mountedAxis === "y" && (c === mo || c === fo)) && (o += ao), !(r & 1 << c)) {
						let n = e * 4 + c, r = this.#m[n] ?? 0;
						o += Xa[Math.min(Xa.length - 1, r)] ?? 0, (t ? this.#g[n] ?? 0 : this.#h[n] ?? 0) > 0 && r >= 3 && (o += Za);
					}
					d[s] = (Math.abs(i - n.x) + Math.abs(a - n.y)) * co + o;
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
		return this.#_[i] = _, this.#v[i] = a, _;
	}
	#C(e, t, n, r) {
		let { W: i, pToX: a, pToY: o, nearRow: s, nearCol: c } = this.#e, l = t === 0 ? s : c, u = t === 0 ? o[n] : a[n], d = t === 0 ? i : 1, f = e.use[n], p = e.routes[n], m = this.#p, h = 0, g = 0, _ = 0;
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
	#w(e, t, n) {
		let r = this.#C(e, t, n, !1);
		return e.unrelCrowd[n] = r, e.unrelCrowdDirty[n] = 0, r;
	}
	#T(e, t, n) {
		let r = t === 0 ? No : Po, i = t === 0 ? jo : Mo;
		if (r[n] === this.#f) return i[n];
		let a = this.#C(e, t, n, !0);
		return r[n] = this.#f, i[n] = a, a;
	}
	#E(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return Yo = 0, Xo = 0, 0;
		let s = this.#p, c = xo, l = n + 2 & 3, u = r < 0, d = r === n, f = u ? 0 : go[r << 2 | n], p = 0, m = 0, h = 0;
		for (let t = 0; t < o.length; t++) {
			let g = o[t], _ = g >> 4, v = s[_];
			if (v === 2) continue;
			let y = (g >> 2 & 3) + 2 & 3, b = g & 3;
			if (!u && (r === y || r === b)) continue;
			if (l !== y && l !== b) {
				if (d && b === (y + 2 & 3) && (p += v === 0 ? 1 : this.#c, p > i)) return p;
				continue;
			}
			if (v === 3 && l === y || v === 4 && l === b) continue;
			let x = f - go[(y === l ? b : y) << 2 | n], S = n, C = c[e], w = 9;
			for (; C !== -1;) {
				let e = a[C >> 4], t = -1;
				if (e) for (let n = 0; n < e.length; n++) {
					let r = e[n];
					if (r >> 4 === _) {
						t = r;
						break;
					}
				}
				if (t < 0) break;
				let n = C >> 2 & 3, r = n + 2 & 3, i = (t >> 2 & 3) + 2 & 3, o = i === S ? t & 3 : i;
				if (r !== o) {
					w = go[r << 2 | S] - go[o << 2 | S];
					break;
				}
				S = n, C = c[C];
			}
			if (w !== 9) {
				let e = v === 0 ? 1 : this.#c;
				if (u) w >= 0 && (m += e), w <= 0 && (h += e);
				else if ((w > 0 ? 1 : w < 0 ? -1 : 0) != (x > 0 ? 1 : x < 0 ? -1 : 0) && (p += e, p > i)) return p;
			}
		}
		return u && (Yo = m, Xo = h), p;
	}
	#D(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === ho) return n >= c && n - (c + 2) < oo;
			if (r === po) return n <= i.y && i.y - 2 - n < oo;
		}
		if (s) {
			if (r === mo) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < oo;
			}
			if (r === fo) return t <= i.x && i.x - 2 - t < oo;
		}
		return !1;
	}
	#O(e) {
		let t = ds();
		this.#f = t;
		let n = this.#p, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = e.style === "solid" ? 1 : e.style === "dashed" ? 2 : 0, u = hs(Tc(e, !1)), d = hs(Tc(e, !0));
		for (let e = 0; e < r.length; e++) {
			let t = r[e], f = t[0], p = t[1];
			if (f === s && p === c || f === c && p === s) n[e] = 2;
			else if (f === s || f === c || p === s || p === c) {
				let t = a[e], r = o[e], m = f === s && u !== 0 && t === u || p === c && d !== 0 && r === d, h = f === c && d !== 0 && t === d || p === s && u !== 0 && r === u, g = l !== 0 && i[e] === l && (m || h);
				n[e] = g ? m ? 3 : 4 : 1;
			} else n[e] = 0;
		}
		let f = Ro;
		f.fill(Ya, 0, Lo), e.contained !== !0 && (f[0] = 1);
		for (let t of e.home) t + 1 < f.length && (f[t + 1] = 1);
		let { W: p, pToX: m, pToY: h, nearRow: g, nearCol: _ } = this.#e, v = Eo, y = Do, b = Oo, x = ko, S = Ao, C = Ho, w = Ko, T = this.#d, E = this.#l, D = E ? E[0] : 0, O = E ? E[1] : p - 1, k = E ? E[2] : 0, A = E ? E[3] : this.#e.H - 1, j = !1, M = (e) => {
			if (e) for (let r = 0; r < e.length; r++) {
				let i = e[r], a = T[i];
				if (!a) continue;
				let o = n[i] >= 3;
				o && (j = !0);
				for (let e = 0; e + 1 < a.length; e++) {
					let n = a[e], r = a[e + 1];
					e > 0 && (b[n] = t);
					let i = Math.abs(n - r) === 1, s = Math.min(n, r);
					if (i) {
						if (v[s] = t, o) {
							x[s] = t;
							let e = m[s], n = h[s];
							n >= k && n <= A && e >= D && e < O && (C[e] = t);
						}
						let e = h[s];
						e > 0 && g[e - 1] === 1 && (v[s - p] = t), g[e] === 1 && (v[s + p] = t);
					} else {
						if (y[s] = t, o) {
							S[s] = t;
							let e = m[s], n = h[s];
							e >= D && e <= O && n >= k && n < A && (w[n] = t);
						}
						let e = m[s];
						e > 0 && _[e - 1] === 1 && (y[s - 1] = t), _[e] === 1 && (y[s + 1] = t);
					}
				}
			}
		};
		return M(this.#u[s]), c !== s && M(this.#u[c]), this.#o = j, t;
	}
	#k(e, t, n, r, i, a, o, s, c) {
		if (t.length < 2) return 1e400;
		let l = this.#e, { xs: u, ys: d, W: f, vertexUse: p, vertexRoutes: m } = l, h = this.#t[e.from], g = this.#t[e.to], _ = g.groupBorder, v = t[0], y = La(v, t[1], f), b = r.get(v)?.[y] ?? 1e400;
		if (!Number.isFinite(b)) return 1e400;
		let x = Ro, S = this.#p, C = y, w = 0, T = t.length - 1;
		for (let r = 0; r < T; r++) {
			let v = t[r], y = t[r + 1], E = La(v, y, f), D = v / f | 0, O = v - D * f, k = y / f | 0, A = y - k * f, j = !(E & 1), M = j ? l.level : l.upright, N = j ? D * f + Math.min(O, A) : Math.min(D, k) * f + O, P = M.block[N];
			if (P === -2 || P >= 0 && (P !== e.from && P !== e.to || M.door[N] === 0)) return 1e400;
			let F = Math.abs(j ? u[A] - u[O] : d[k] - d[D]), I = x[M.zone[N] + 1], L = j ? D === o && h.mountedAxis !== "y" || D === c && g.mountedAxis !== "y" : O === a && h.mountedAxis !== "x" || O === s && g.mountedAxis !== "x", R = M.border[N] === 1 && !L, ee = this.#o && (j ? ko : Ao)[N] === n ? this.#s : 1, te = F * I * (M.badge[N] === 1 ? ua : 1) * (R ? la : 1) * ee * (M.nearUse[N] === 0 ? 1 : 1 + this.#T(M, +!j, N)), z = w;
			if (r > 0 && E !== C) {
				te += qa[Math.min(2, w)], z = Math.min(3, w + 1);
				let t = u[O], n = d[D];
				this.#D(e.to, t, n, E) && (te += so), this.#D(e.from, t, n, C + 2 & 3) && (te += so);
			}
			if (r > 0 && p[v] !== 0) {
				let e = m[v];
				if (e) {
					let n = C + 2 & 3, i = E === C, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = S[s >> 4];
						if (c === 2) continue;
						let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
						c === 0 && Va(n, E, l, u) && (a += eo), E !== l && E !== u && (c === 3 && n === l || c === 4 && n === u || (n !== l && n !== u ? i && u === (l + 2 & 3) : Ha(m, s, t, r, f, C, E)) && (a += c === 0 ? 1 : this.#c));
					}
					te += $a * a;
				}
			}
			let ne = i.get(y)?.[E] ?? 1e400;
			if (r === T - 1 && !Number.isFinite(ne)) return 1e400;
			Number.isFinite(ne) && (te += ne + (!_ && E === ho ? ro : 0)), r === 0 && !h.groupBorder && E === po && (te += ro), b += te, C = E, w = z;
		}
		return b;
	}
	#A(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = da(n), a = da(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0;
		return {
			run: this.#O(e),
			starts: this.#S(e.from, !1, this.#x(e.from, !1, e)),
			goals: this.#S(e.to, !0, this.#x(e.to, !0, e)),
			startX: o,
			startY: s,
			goal: a,
			goalX: c,
			goalY: l
		};
	}
	reroute(e, t, n, r, i, a = 0, o = 0, s = 0, c = !1, l = Qa, u = 255, d, f = to) {
		this.#s = l, this.#c = f, this.#l = d;
		let p = this.#A(e), m = this.#k(e, t, p.run, p.starts, p.goals, p.startX, p.startY, p.goalX, p.goalY);
		return r && m <= n + 1e-9 ? { skipped: !0 } : (i && s > 0 && i.fill(0, a, a + s), {
			skipped: !1,
			path: this.#R(e, p.run, p.starts, p.goals, p.startX, p.startY, p.goal, p.goalX, p.goalY, c ? m - 1e-7 : 1e400, i, a, o, u, d),
			oldCost: m
		});
	}
	find(e, t, n = 0, r = 0, i = 0, a = Qa) {
		this.#s = a, this.#c = to, this.#l = void 0;
		let o = this.#A(e);
		return t && i > 0 && t.fill(0, n, n + i), this.#R(e, o.run, o.starts, o.goals, o.startX, o.startY, o.goal, o.goalX, o.goalY, 1e400, t, n, r, 255, void 0);
	}
	#j(e, t, n, r) {
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = Fo, m = Io, h = Wo, g = Bo, _ = Vo, v = Go;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = this.#o && this.#s < 1, b = this.#s, x = Ho, S = Ko, C = (e, n, r, i, a, o) => {
			if (!y) {
				for (let t = 0; t < r; t++) {
					let r = n[t];
					e[t] = r < a ? a - r : r > o ? r - o : 0;
				}
				return;
			}
			let s = ms(n, a), c = ms(n, o + 1e-9) - 1;
			for (let t = Math.max(0, s); t <= Math.min(r - 1, c); t++) e[t] = 0;
			for (let o = Math.min(r - 1, s - 1); o >= 0; o--) {
				let c = n[o], l = o + 1 < r ? n[o + 1] : a, u = Math.min(l, a) - c, d = o + 1 < s ? e[o + 1] : 0;
				e[o] = d + (i[o] === t ? u * b : u);
			}
			for (let a = Math.max(0, c + 1); a < r; a++) {
				let r = n[a], s = a > 0 ? n[a - 1] : o, l = r - Math.max(s, o), u = a - 1 > c ? e[a - 1] : 0;
				e[a] = u + (a > 0 && i[a - 1] === t ? l * b : l);
			}
		};
		f ? (C(_, i, o, x, f.x, f.x + f.width), C(v, a, s, S, f.y, f.y + f.height)) : (C(_, i, o, x, r.x, r.x), C(v, a, s, S, r.y, r.y));
		let w = s, T = -1, E = o, D = -1, O = 1e400;
		for (let [e, r] of n) {
			p[e] = t;
			let n = e * 4, i = r[0], a = r[1], o = r[2], s = r[3];
			m[n] = i, m[n + 1] = a, m[n + 2] = o, m[n + 3] = s;
			let u = l[e], d = c[e], y = Math.min(i, a, o, s);
			if (f) y < O && (O = y);
			else {
				let e = y - (_[d] + v[u]);
				e < O && (O = e);
			}
			Number.isFinite(i) && (h[u] = 1, u < w && (w = u), u > T && (T = u)), Number.isFinite(a) && (g[d] = 1, d < E && (E = d), d > D && (D = d));
		}
		(!Number.isFinite(O) || O < 0) && (O = 0);
		let k = (e) => e.groupBorder ? [
			o,
			-1,
			s,
			-1
		] : [
			ms(i, e.station.x - 20),
			ms(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			ms(a, e.station.y - 20),
			ms(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[ns, rs, is, as] = k(u), [os, ss, cs, ls] = k(d), Zo = w, Qo = T, $o = E, es = D, ts = O;
	}
	#M(e, t, n, r, i, a, o, s, c, l, u) {
		let { pToX: d, pToY: f } = this.#e, p = bo, m = xo, h = So, g = Wo, _ = Bo, v = Vo, y = Go, b = Zo, x = Qo, S = $o, C = es, w = ts, T = qa[0], E = qa[1], D = o <= 3, O = 0;
		for (let [k, A] of e) {
			let e = f[k], j = d[k];
			if (j < s || j > c || e < l || e > u) continue;
			let M = v[j] + y[e] + w;
			for (let s = 0; s < 4; s++) {
				let c = A[s];
				if (!Number.isFinite(c)) continue;
				let l = M;
				if (!r) {
					let r = s === fo ? g[e] === 1 && t >= j ? 0 : C >= j ? 1 : 2 : s === mo ? g[e] === 1 && t <= j ? 0 : S <= j ? 1 : 2 : s === po ? _[j] === 1 && n >= e ? 0 : x >= e ? 1 : 2 : _[j] === 1 && n <= e ? 0 : b <= e ? 1 : 2;
					if (D && r > o) continue;
					r === 1 ? l += T : r === 2 && (l += T + E);
				}
				let u = c + l;
				if (u > a) continue;
				let d = (k * 4 + s) * 4;
				p[d] = c, m[d] = -1, h[d] = i, O + 1 >= qo.length && ps();
				let f = qo, v = Jo, y = ++O, w = y >> 1, N = f[w];
				for (; N > u;) f[y] = N, v[y] = v[w], y = w, w = y >> 1, N = f[w];
				f[y] = u, v[y] = d;
			}
		}
		return O;
	}
	#N(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? Eo : Do)[t] === n ? (e === 0 ? No : Po)[t] === n ? (e === 0 ? jo : Mo)[t] : this.#T(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#w(r, e, t);
	}
	#P(e, t, n, r) {
		let i = e << 1 | n;
		if (To[i] === r) return wo[i];
		let a = 0, o = this.#e.vertexRoutes[e];
		if (o) {
			let e = this.#p;
			for (let n = 0; n < o.length; n++) {
				let r = o[n], i = e[r >> 4];
				if (i === 2) continue;
				let s = (r >> 2 & 3) + 2 & 3, c = r & 3;
				t !== s && t !== c && c === (s + 2 & 3) && (a += i === 0 ? 1 : this.#c);
			}
		}
		return To[i] = r, wo[i] = a, wo[i];
	}
	#F(e, t) {
		let n = xo, r = [];
		for (let t = e; t !== -1; t = n[t]) r.push(t >> 4);
		return this.lastOptimalCost = t, r.reverse();
	}
	#I(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#D(t, o, s, a) && (c += so), this.#D(e, o, s, i) && (c += so), c;
	}
	#L(e, t, n) {
		let r = this.#e.vertexRoutes[e];
		if (!r) return 0;
		let i = this.#p, a = t + 2 & 3, o = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			i[t >> 4] === 0 && Va(a, n, (t >> 2 & 3) + 2 & 3, t & 3) && o++;
		}
		return o;
	}
	#R(e, t, n, r, i, a, o, s, c, l, u, d, f, p = 255, m) {
		let h = this.#e, { W: g, vertexUse: _, pToX: v, pToY: y } = h, b = this.#t[e.from], x = this.#t[e.to], S = !!x.groupBorder, C = !!b.groupBorder;
		this.#j(e, t, r, o);
		let w = bo, T = xo, E = So, D = fs(), O = D + 2, k = Fo, A = Ro, j = Wo, M = Bo, N = Vo, P = Go, F = Zo, I = Qo, L = $o, R = es, ee = ts, te = Ja, z = l, ne = h.level.block, re = h.level.zone, ie = h.level.plainBase, B = h.level.fullBase, ae = h.level.nearUse, oe = h.upright.block, se = h.upright.zone, ce = h.upright.plainBase, V = h.upright.fullBase, H = h.upright.nearUse, U = this.#o && this.#s < 1, W = this.#s, G = b.mountedAxis === "y" ? -1 : a, le = x.mountedAxis === "y" ? -1 : c, K = b.mountedAxis === "x" ? -1 : i, q = x.mountedAxis === "x" ? -1 : s, J = e.from, ue = e.to, de = m ? m[0] : 0, fe = m ? m[1] : g - 1, pe = m ? m[2] : 0, me = m ? m[3] : h.H - 1, he = p <= 3, Y = this.#M(n, s, c, S, D, z, p, de, fe, pe, me), ge = qo, _e = Jo, ve = ge.length;
		for (; Y > 0 && !(ge[1] > z);) {
			let e = _e[1], n = Y--;
			if (n > 1) {
				let e = ge[n], t = _e[n];
				ge[n] = 1e400;
				let r = 1, i = Y >> 1;
				for (; r <= i;) {
					let t = r << 1, n = t + Number(ge[t + 1] < ge[t]), i = ge[n];
					if (i >= e) break;
					ge[r] = i, _e[r] = _e[n], r = n;
				}
				ge[r] = e, _e[r] = t;
			}
			let r = E[e];
			if (r & 1) continue;
			E[e] = r + 1;
			let i = e >> 4, a = y[i], o = v[i];
			if (u !== void 0) {
				let e = (a >> 2) * f + (o >> 2), t = d + (e >> 5);
				u[t] = u[t] | 1 << (e & 31);
			}
			let l = e >> 2 & 3, m = e & 3, b = w[e], x = r === D;
			if (!x && (S || (l & 1 ? a === c : o === s)) && k[i] === t && Number.isFinite(Io[i * 4 + l])) return this.#F(e, b);
			let ye = l + 2 & 3, be = a === G || a === le, xe = o === K || o === q, Se = x ? 0 : _[i], Ce = !1, we = o >= ns && o <= rs && a >= is && a <= as || o >= os && o <= ss && a >= cs && a <= ls, Te = x ? l + 1 : 4;
			for (let n = x ? l : 0; n < Te; n++) {
				if (n === ye) continue;
				let r = o, u = a, d, f, _, v = n & 1;
				if (v === 0) {
					if (n === fo) {
						if (o >= fe) continue;
						r = o + 1, d = i + 1, f = i;
					} else {
						if (o <= de) continue;
						r = o - 1, d = i - 1, f = i - 1;
					}
					let e = ne[f];
					if (e !== -1 && (e === -2 || e !== J && e !== ue || h.level.door[f] === 0)) continue;
					_ = (be ? ie[f] : B[f]) * A[re[f] + 1], U && ko[f] === t && (_ *= W);
				} else {
					if (n === po) {
						if (a >= me) continue;
						u = a + 1, d = i + g, f = i;
					} else {
						if (a <= pe) continue;
						u = a - 1, d = i - g, f = i - g;
					}
					let e = oe[f];
					if (e !== -1 && (e === -2 || e !== J && e !== ue || h.upright.door[f] === 0)) continue;
					_ = (xe ? ce[f] : V[f]) * A[se[f] + 1], U && Ao[f] === t && (_ *= W);
				}
				let y = 0, G = m;
				if (n !== l) {
					if (he && m >= p) continue;
					y = m === 0 ? 40 : m === 1 ? 52 : 115, G = he || m < 2 ? m + 1 : 2, we && (y += this.#I(J, ue, o, a, ye, n));
				}
				let le = 0, K = !1;
				if ((S || (v === 0 ? r === s : u === c)) && k[d] === t) {
					let e = Io[d * 4 + n];
					Number.isFinite(e) && (le = e + (!S && n === ho ? ro : 0), K = !0);
				}
				x && !C && n === po && (le += ro);
				let q = b + (_ + y + le), Te = d << 4 | n << 2 | G, Ee = E[Te] >= D ? w[Te] : 1e400;
				if (Ee <= q) continue;
				if (G > 0) {
					let e = Te - G;
					if (E[e] >= O) {
						let t = w[e];
						if (t <= q) continue;
						t < Ee && (Ee = t);
					}
					if (G >= 2) {
						if (E[e + 1] >= O) {
							let t = w[e + 1];
							if (t <= q) continue;
							t < Ee && (Ee = t);
						}
						if (G === 3 && E[e + 2] >= O) {
							let t = w[e + 2];
							if (t <= q) continue;
							t < Ee && (Ee = t);
						}
					}
				}
				let De = 0;
				if (!S && !K) {
					let e = v === 0 ? n === fo ? j[a] === 1 && s >= r ? 0 : R >= r ? 1 : 2 : j[a] === 1 && s <= r ? 0 : L <= r ? 1 : 2 : n === po ? M[o] === 1 && c >= u ? 0 : I >= u ? 1 : 2 : M[o] === 1 && c <= u ? 0 : F <= u ? 1 : 2;
					if (he && G + e > p) continue;
					De = te[e << 2 | G];
				}
				let Oe = K ? 0 : N[r] + P[u] + ee + De;
				if (q + Oe > z) continue;
				if ((v === 0 ? ae[f] : H[f]) !== 0) {
					let e = v === 0 ? h.level : h.upright, n = (v === 0 ? Eo : Do)[f] !== t && e.unrelCrowdDirty[f] === 0 ? e.unrelCrowd[f] : this.#N(v, f, t);
					if (_ *= 1 + n, q = b + (_ + y + le), q >= Ee || q + Oe > z) continue;
				}
				if (Se !== 0) {
					let r = h.vertexDirs[i];
					if (r !== 0) {
						let a = h.vertexStraightH[i], o = h.vertexStraightV[i], s = Se < 255 && Se === a + o, c = 1 << ye, u;
						if (n === l && (s || (r & c) === 0)) {
							let e = v === 0 ? o : a;
							u = e === 0 && Se < 255 ? 0 : Oo[i] === t ? this.#P(i, n, v, t) : e;
						} else if ((r & c) === 0) u = 0;
						else if (s) Ce ||= (this.#E(e, i, l, -1, 0), !0), u = n === (l + 3 & 3) ? Yo : Xo;
						else {
							let t = Math.min(z - Oe, Ee);
							u = this.#E(e, i, l, n, (t - q) / $a + 1e-9);
						}
						if (n !== l && !s && (u += eo * this.#L(i, l, n)), u > 0 && (q = b + (_ + y + $a * u + le), q >= Ee || q + Oe > z)) continue;
					}
				}
				K && q + 1e-6 < z && (z = q + 1e-6);
				let ke = q + Oe;
				E[Te] = O, w[Te] = q, T[Te] = e, Y + 1 >= ve && (ps(), ge = qo, _e = Jo, ve = ge.length);
				let Ae = ++Y, je = Ae >> 1, Me = ge[je];
				for (; Me > ke;) ge[Ae] = Me, _e[Ae] = _e[je], Ae = je, je = Ae >> 1, Me = ge[je];
				ge[Ae] = ke, _e[Ae] = Te;
			}
		}
		this.lastOptimalCost = 1e400;
	}
}, _s = 48;
function vs(e, t = _s, n = 76) {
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
var ys = 7, bs = 18, xs = 9, Ss = 10, Cs = 28, ws = 30, Ts = 4, Es = 40, Ds = 76, Os = 96, ks = 18, As = 20, js = 3.5, Ms = 5, Ns = .5, Ps = 6, Fs = 4, Is = (e, t) => e < 0 || e === t ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Ls(e, t, n, r, i) {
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
	let p = (e, t, n) => t >= 0 && t < n.length ? La(e, n[t], i) : -1, m = e[d], h = La(e[d - 1], m, i), g = Is(p(m, d + 1, e), h) - Is(p(m, f + s, t), h), _ = e[l], v = La(e[l + 1], _, i), y = Is(p(_, u - s, t), v) - Is(p(_, l - 1, e), v), b = Math.sign(g), x = Math.sign(y), S = b !== 0 && x !== 0 && b !== x ? b * .1 : b && x ? b * 2 : b || x || -1;
	return {
		lo: l,
		hi: d,
		left: S
	};
}
function Rs(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		let n = (t.get(e) ?? 0) + 1;
		return t.set(e, n), n >= 2;
	};
	for (let t of e) {
		let e = /* @__PURE__ */ new Set();
		for (let r of t.st) {
			let t = r.e;
			if (t && (r.ae && !e.has(t.to) && (e.add(t.to), n(t.to)) || r.as && t.bothWays && !e.has(t.from) && (e.add(t.from), n(t.from)))) return !0;
		}
	}
	return !1;
}
function zs(e, t, n, r) {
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
	return i && a > Es ? a : void 0;
}
function Bs(e, t, n, r) {
	for (let i of r) {
		let r = i.station.x + i.station.width / 2, a = i.station.y + i.station.height / 2;
		if (t && Math.abs(n - r) < 1 && e.some((e) => e.lo < a - .5 && Math.abs(e.hi - a) < 1)) return "negative";
		if (!t && Math.abs(n - a) < 1 && e.some((e) => e.hi > r + .5 && Math.abs(e.lo - r) < 1)) return "positive";
	}
}
function Vs(e, t) {
	for (let n of e.st) {
		let e = n.e;
		if (e) for (let n of t.st) {
			let t = n.e;
			if (t && (e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to)) return !0;
		}
	}
	return !1;
}
function Hs(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i], o = i * n;
		for (let s = 0; s < n; s++) {
			let c = t[o + s];
			if (i === s || c === 0 || Math.abs(c) >= Ns) continue;
			let l = e[s];
			if (Vs(a, l)) continue;
			let u = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === s || !Vs(e[r], l)) continue;
				let n = t[o + r];
				Math.abs(n) >= Ns && (u += Math.sign(n));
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
function Us(e, t) {
	return !(e.al && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.ah && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.al && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.ah && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function Ws(e) {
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
function Gs(e, t, n, r, i, a) {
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
		let r = +(n.style === "dashed"), i = Tc(n, !1), a = Tc(n, !0);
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
		return !!s && !!c && a.r !== o.r && !(s.from === c.from && s.to === c.to || s.from === c.to && s.to === c.from) && u(a, s, r, i) === u(o, c, r, i) && Us(a, o);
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
				if (Math.abs(a) < Ns) continue;
				let o = i(n, r);
				if (Math.abs(o) >= Ns && Math.sign(a) !== Math.sign(o)) return !0;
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
		let a = (t, n) => Math.max(e[t].lo, e[n].lo) - Math.min(e[t].hi, e[n].hi) >= bs, s = (e, n) => t[e].some((t) => t.is.includes(n) && d(e, n, t.h, t.rr)), c = (e, t, i) => n.has((e * r + t) * 2 + +(i === "dashed")), u = (t, n) => {
			let r = e[t], i = e[n], a = r.e, o = i.e;
			return !!a?.style && !!o && a.style === o.style && r.td === i.td && !a.bothWays && !o.bothWays && c(a.from, o.to, a.style) && c(o.from, a.to, a.style) && Us(r, i);
		}, m = (t, n) => {
			let r = e[t], i = e[n], a = r.td === 1 ? r.lo < i.lo : r.hi > i.hi, o = (a ? r : i).e, s = (a ? i : r).e;
			return !!o?.style && !!s && (o.from === s.from || o.to === s.to || c(o.from, s.to, o.style));
		}, h = (e, t, n) => {
			for (let r = 0; r < o; r++) {
				if (n.has(r)) continue;
				let a = i(e, r);
				if (Math.abs(a) < Ns) continue;
				let o = i(t, r);
				if (Math.abs(o) >= Ns && Math.sign(a) !== Math.sign(o)) return !0;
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
		v.push(Ws(t.map((t) => {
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
var Ks = /* @__PURE__ */ new Float64Array(256);
function qs(e, t, n, r, i, a, o, s, c) {
	let { up: l, fx: u } = e, d = (e) => {
		let d = e.length;
		if (d < 2) return;
		for (let t = 0; t < d; t++) e[t].gi = t;
		let f = d * d;
		Ks.length < f && (Ks = new Float64Array(Math.max(f, Ks.length * 2)));
		let p = Ks;
		p.fill(9, 0, f);
		let m = (n, r) => {
			if (n === r) return 0;
			let i = n * d + r, a = p[i];
			return a === 9 && (a = t(e[n], e[r], l), p[i] = a, p[r * d + n] = a === 0 ? 0 : -a), a;
		}, h = Gs(e, n, i, a, m, c);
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
					n !== 0 && (Math.abs(n) >= Ns ? (r += n, i++) : (a += n, o++));
				}
				let s = i > 0 && r !== 0 ? r : o > 0 ? a / o : 0;
				_[e * g + n] = s, _[n * g + e] = s === 0 ? 0 : -s;
			}
		}
		Hs(h, _, g);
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
		let w = r.length > 0 ? Bs(e, l, u, r) : void 0, T = C && !w ? zs(e, l, u, n) : void 0, E = T === void 0 ? 0 : Math.min(Os, T), D = w ? Math.min(As, Math.max(ks, S * Ts)) : T === void 0 ? C ? Math.min(Es, Math.max(Cs, S * Ts)) : Math.max(ws, S * Ts) : Math.min(E, Math.max(Math.min(Ds, E), S * Ts)), O = T === void 0 ? C && !w && S <= 2 && Rs(b) ? xs : ys : Ss, k = Math.min(O, D / S), A = 0;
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
			for (let e of n) e.groupBorder || (c(e.area, 1.5, _a), e.labelArea && c(e.labelArea, 1.5, _a));
			let d = (e) => {
				e < u ? t = Math.max(t, e + Ms - u) : e > u && (r = Math.min(r, e - Ms - u));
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
			if (r - t >= S * (js + .05)) {
				k = Math.max(js, Math.min(k, (r - t) / S));
				let e = S * k / 2;
				-e < t ? A = t + e : e > r && (A = r - e);
			}
		}
		for (let e = 0; e < g; e++) {
			let t = x[e], n = w === "negative" ? (t - S) * k : w === "positive" ? t * k : (t - S / 2) * k + A;
			for (let t of b[e].st) t.o = n, t.sh = !0;
		}
	};
	if (e.st.length < 2) return;
	e.st.sort((e, t) => e.lo - t.lo);
	let f = [], p = -1e400;
	for (let t of e.st) t.lo < p - .5 ? f.push(t) : (f.length >= 2 && d(f), f = [t]), t.hi > p && (p = t.hi);
	f.length >= 2 && d(f);
}
function Js(e, t) {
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
function Ys(e, t, n, r) {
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
function Xs(e, t) {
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
function Zs(e, t) {
	if (!e.rs && !t.rs) return e.r === t.r;
	if (!e.rs) return t.rs.has(e.r);
	if (!t.rs) return e.rs.has(t.r);
	for (let n of e.rs) if (t.rs.has(n)) return !0;
	return !1;
}
function Qs(e) {
	let t = (e, t, n, r) => {
		let i = 0;
		for (let a of e.st) for (let e of n.st) i += Ys(a, t, e, r);
		return Math.sign(i);
	};
	for (let n of [!1, !0]) {
		let r = Xs(e, n), i = r.length;
		if (i < 2) continue;
		let a = (e) => e.fx + e.st[0].o, o = new Int32Array(i), s = (e) => {
			let t = e;
			for (; o[t] !== t;) t = o[t];
			return o[e] = t, t;
		};
		for (let e = 0; e < Fs; e++) {
			r.sort((e, t) => a(e) - a(t) || e.fx - t.fx || e.lo - t.lo);
			for (let e = 0; e < i; e++) o[e] = e;
			let e = [];
			for (let t = 0; t < i; t++) {
				let n = r[t], c = a(n);
				for (let l = t + 1; l < i; l++) {
					let i = r[l], u = a(i) - c;
					if (u > ys + .01) break;
					Math.min(n.hi, i.hi) - Math.max(n.lo, i.lo) <= Ps || Zs(n, i) || (o[s(l)] = s(t), n.fx !== i.fx && u < ys - .01 && e.push(t));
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
				Js(n, e.slice(0, -1).map((t, i) => {
					let a = r[t], o = r[e[i + 1]];
					return a.fx === o.fx ? n[i + 1] - n[i] : ys;
				})).forEach((t, n) => {
					let i = r[e[n]], a = t - i.fx;
					for (let e of i.st) e.o = a, e.sh = !0;
				});
			}
		}
	}
}
var $s = 300, ec = 2 * ys, tc = 40, nc = 20, rc = bs, ic = 24, ac = 20, oc = 10, sc = 14, cc = 8, lc = 12, uc = 6, dc = 42, fc = [[
	0,
	0,
	0
]];
function pc(e, t, n, r) {
	let i = [];
	for (let e of t) e.groupBorder || (i.push([
		e.area,
		cc,
		!1
	]), e.labelArea && i.push([
		e.labelArea,
		cc,
		!1
	]));
	for (let e of r) i.push([
		e,
		uc,
		!1
	]);
	for (let e of n) i.push([
		e.rect,
		lc,
		!0
	]);
	i.push([
		vs(i.map((e) => e[0]), dc, 0),
		0,
		!1
	]);
	let a = (e) => e.fx + e.st[0].o, o = (e) => [Math.min(...e.st.map((e) => e.lo + (e.a0?.o ?? 0))), Math.max(...e.st.map((e) => e.hi + (e.a1?.o ?? 0)))], s = (e) => e.st.some((e) => e.pt), c = (e) => e.st.flatMap((e) => [...e.e && e.as ? [e.e.from] : [], ...e.e && e.ae ? [e.e.to] : []]), l = (e) => e.st[0].e?.style, u = (e, t) => e.st.some((e) => e.a0 !== void 0 && Math.abs(e.lo + e.a0.o - t) <= .5 || e.a1 !== void 0 && Math.abs(e.hi + e.a1.o - t) <= .5), d = (e, t, n) => {
		if (n >= $s) return !0;
		let r = Math.max(e.span[0], t.span[0]), i = r + n;
		return n > 0 && u(e.item, r) && u(t.item, r) && u(e.item, i) && u(t.item, i);
	}, f = (e, t) => {
		let n = 0;
		for (let r of e.st) for (let e of t.st) {
			let t = r.lo + (r.a0?.o ?? 0), i = r.hi + (r.a1?.o ?? 0), a = e.lo + (e.a0?.o ?? 0), o = e.hi + (e.a1?.o ?? 0), s = Math.max(t, a), c = Math.min(i, o);
			if (c - s <= Ps) continue;
			let l = t < s - .5, u = i > c + .5, d = a < s - .5, f = o > c + .5;
			l !== u && d !== l && f !== u && (n = Math.max(n, c - s));
		}
		return n;
	};
	for (let n of [!1, !0]) {
		let r = Xs(e, n).map((e) => ({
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
				if (!i || !r.e || g(hc(i, r)) <= n) return !1;
				let a = t[i === r.a0 == (r.td === 1) ? r.e.from : r.e.to].station, o = a.x + a.width / 2, s = a.y + a.height / 2;
				return o > e.x && o < e.x + e.width && s > e.y && s < e.y + e.height;
			})), y = 1e400, b = s ? c(l) : [];
			for (let e of b) {
				let { station: r, groupBorder: i } = t[e];
				if (i) {
					let e = n ? i.x : i.y, t = e + (n ? i.width : i.height);
					y = Math.min(y, g(l.fx) + oc), y = Math.min(y, Math.max(g(e), g(t)) - lc);
				} else {
					let e = n ? r.x + r.width / 2 : r.y + r.height / 2;
					y = Math.min(y, g(e) + oc);
				}
			}
			let x = [];
			for (let [e, t, r] of i) {
				let i = n ? e.y : e.x, a = i + (n ? e.height : e.width);
				if (a < f - t || i > m + t) continue;
				let o = g(n ? e.x : e.y), s = g(n ? e.x + e.width : e.y + e.height), c = Math.min(o, s), l = c < 0 ? Math.max(o, s) : c;
				r && c >= 0 && i <= f - t && a >= m + t && v(e, c + t) && (x.push(c), l = Math.max(o, s)), l >= 0 && (y = Math.min(y, l - t));
			}
			for (let e of l.st) for (let r of [e.a0, e.a1]) {
				if (!r?.pt || !e.e) continue;
				let i = r === e.a0 == (e.td === 1), a = (r === e.a0 ? e.lo : e.hi) + r.o, o = r.a0 === e ? r.hi : r.lo, s = yc(n ? {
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
				}, t[i ? e.e.from : e.e.to]), c = g(n ? s.x : s.y), l = i && !e.e.bothWays ? rc : ic;
				c > 0 && (y = Math.min(y, c - l));
			}
			for (let t of r) {
				let n = g(a(t.item)), r = Math.min(m, t.span[1]) - Math.max(f, t.span[0]);
				n > .01 && r > 0 && (y = Math.min(y, n - (d(e, t, r) ? tc : ys)), b.length > 0 && c(t.item).some((e) => b.includes(e)) && (y = Math.min(y, n - sc)));
			}
			for (let { t: e, pos: t } of u) {
				if (t < f - .5 || t > m + .5) continue;
				let n = g(e.lo + (e.a0?.o ?? 0)), r = g(e.hi + (e.a1?.o ?? 0)), i = Math.max(n, r), a = Math.min(n, r);
				i > .01 && (y = Math.min(y, (a < .01 ? i : a) - rc));
			}
			for (let e of l.st) for (let t of [e.a0, e.a1]) {
				let n = t && p.get(t);
				if (!t || n === void 0 || g(hc(t, e)) >= 0) continue;
				let r = t.e?.style, i = gc(u.flatMap(({ t: e, pos: t }) => e.e?.style === r && Math.abs(t - n) < .5 ? [_(e)] : []));
				for (let { t: e, pos: t } of u) {
					let a = Math.abs(t - n);
					if (e.e?.style !== r || a < .5 || a >= ec || l.st.some((t) => t.a0 === e || t.a1 === e)) continue;
					let [o, s] = _(e);
					if (s <= 0) continue;
					let c = ac - i.reduce((e, [t, n]) => e + _c(t, n, o, s), 0);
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
			let S = [[
				0,
				Math.max(0, y),
				0
			]];
			for (let e of x) {
				let t = e - lc, n = e + lc;
				S = S.flatMap(([e, r, i]) => {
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
			return S[0]?.[0] === 0 ? S : [...fc, ...S];
		}, h = [];
		r.forEach((e, t) => {
			for (let n = t + 1; n < r.length; n++) {
				let t = r[n], i = a(t.item) - a(e.item);
				if (i >= ec) break;
				if (!(i <= .5 || l(e.item) !== l(t.item) || Zs(e.item, t.item))) {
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
			if (o >= ec) continue;
			let c = tc - o, [l, u] = mc(n || !s(r.item) ? m(r, -1, n) : fc, n || !s(i.item) ? m(i, 1, n) : fc, c);
			if (!(o + l + u < nc)) {
				for (let e of r.item.st) e.o -= l;
				for (let e of i.item.st) e.o += u;
			}
		}
	}
}
function mc(e, t, n) {
	let r = (e, [t, n]) => Math.min(Math.max(e, t), n), i = [0, 0], a;
	for (let o of e) for (let e of t) {
		let t = r(n - r(n / 2, e), o), s = r(n - t, e), c = t + s, l = [
			n - Math.min(c, n),
			o[2] + e[2],
			c,
			Math.abs(t - s)
		];
		(!a || vc(l, a)) && (i = [t, s], a = l);
	}
	return i;
}
function hc(e, t) {
	return e.a0 === t ? e.hi + (e.a1?.o ?? 0) : e.lo + (e.a0?.o ?? 0);
}
function gc(e) {
	let t = [];
	for (let [n, r] of [...e].sort((e, t) => e[0] - t[0])) {
		let e = t[t.length - 1];
		e && n <= e[1] ? e[1] = Math.max(e[1], r) : t.push([n, r]);
	}
	return t;
}
function _c(e, t, n, r) {
	return Math.max(0, Math.min(t, r) - Math.max(e, n));
}
function vc(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n] - t[n];
		if (r < -1e-9) return !0;
		if (r > 1e-9) return !1;
	}
	return !1;
}
function yc(e, t, n) {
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
function bc(e) {
	let t = new Int32Array(e.length);
	for (let n = 1; n < e.length; n++) {
		let r = e[n - 1], i = e[n];
		t[n] = i - r < .2 && i.toFixed(1) === r.toFixed(1) ? t[n - 1] : n;
	}
	return t;
}
function xc(e, t, n, r, i, a, o, s) {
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
function Sc(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n.a0 = n.td === 1 ? e[t - 1] : e[t + 1], n.a1 = n.td === 1 ? e[t + 1] : e[t - 1];
	}
}
function Cc(e, t, n, r, i, a, o, s, c, l) {
	let u = s.filter((e) => e.hasLoop && !e.groupBorder), d = s.length + 1, f = /* @__PURE__ */ new Set();
	for (let e of o.values()) {
		if (!e.style) continue;
		let t = +(e.style === "dashed");
		f.add((e.from * d + e.to) * 2 + t), e.bothWays && f.add((e.to * d + e.from) * 2 + t);
	}
	let p = 1, m = () => p++;
	for (let e of i) qs(e, a, s, u, f, d, c, l, m);
	Qs(i), pc(i, s, c, l);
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
		l[0] = yc(l[0], l[1], s[a.from]), l[u] = yc(l[u], l[u - 1], s[a.to]), h.set(e[i], {
			points: l,
			shared: o.map((e) => e.sh)
		});
	}
	return h;
}
function wc(e, t, n, r, i = [], a = []) {
	let { xs: o, ys: s, W: c } = t, l = new Map(n.map((e) => [e.id, e])), u = bc(o), d = bc(s), f = Array(o.length), p = Array(s.length), m = [], h = [], g = [], _ = [], v = [], y = [];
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
			let n = x[t], o = x[t + 1], s = n.x === o.x, c = a[t], l = b[t], h = a[t + 1], g = b[t + 1], _ = xc(e, r, x, t, s ? c : l, i[t], s ? Math.min(l, g) : Math.min(c, h), s ? Math.max(l, g) : Math.max(c, h));
			S.push(_);
			let v = s ? u[c] : d[l], y = s ? f : p, C = y[v];
			C ? C.st.push(_) : (C = {
				up: s,
				fx: s ? n.x : n.y,
				st: [_]
			}, y[v] = C, m.push(C));
		}
		Sc(S), v.push(S);
	}
	return Cc(h, _, v, y, m, (e, t, n) => {
		if (e.r === t.r || e.fx !== t.fx) return 0;
		let r = Math.max(e.li, t.li);
		if (r >= Math.min(e.xi, t.xi)) return 0;
		let i = e.r > t.r, a = i ? t : e, o = i ? e : t, s = a.td === 1 ? a.k0 + (r - a.li) : a.k0 + (a.xi - r - 1), l = o.td === 1 ? o.k0 + (r - o.li) : o.k0 + (o.xi - r - 1), { left: u } = Ls(g[a.r], g[o.r], s, l, c), d = (n ? a.td === -1 : a.td === 1) ? u : -u;
		return i ? -d : d;
	}, l, r, i, a);
}
// src/scene/route.ts
function Tc(e, t) {
	return t ? e.bundleTo ?? "in" : e.bundleFrom ?? (e.bothWays ? "in" : "out");
}
var Ec = 2, Dc = 250, Oc = 250, kc = 400, Ac = 40, jc = .05;
function Mc(e, t, n, r) {
	return e * Dc + t * Oc + (n >= 3 ? kc : 0) + n * Ac + r * jc;
}
function Nc(e, t) {
	if (!e.style || e.style !== t.style || e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from) return 0;
	let n = Tc(e, !1), r = Tc(e, !0), i = Tc(t, !1), a = Tc(t, !0);
	return e.from === t.from && n !== "none" && n === i || e.to === t.to && r !== "none" && r === a ? 1 : e.from === t.to && n !== "none" && n === a || e.to === t.from && r !== "none" && r === i ? 2 : 0;
}
function Pc(e, t) {
	return Nc(e, t) !== 0;
}
function Fc(e, t, n, r, i) {
	let a = Nc(e, t);
	return a === 1 && n === r || a === 2 && n === i;
}
function Ic(e, t) {
	return e.from !== t.from && e.from !== t.to && e.to !== t.from && e.to !== t.to;
}
function Lc(e, t, n) {
	let { W: r, vertexUse: i, vertexRoutes: a } = t, o = new Int32Array(n.length), s = new Int32Array(n.length);
	for (let t = 0; t < n.length; t++) {
		let c = e[t];
		if (!c || c.length < 2) continue;
		let l = n[t], u = 0, d = La(c[0], c[1], r);
		for (let e = 1; e + 1 < c.length; e++) {
			let o = c[e], f = La(o, c[e + 1], r);
			if (f !== d && u++, i[o] > 1) {
				let i = a[o];
				if (i) {
					let o = d + 2 & 3, u = f === d;
					for (let p = 0; p < i.length; p++) {
						let m = i[p], h = m >> 4;
						if (h <= t) continue;
						let g = n[h];
						if (l.from === g.from && l.to === g.to || l.from === g.to && l.to === g.from) continue;
						let _ = (m >> 2 & 3) + 2 & 3, v = m & 3;
						Va(o, f, _, v) && Ic(l, g) && (s[t] = (s[t] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1), f !== _ && f !== v && (Fc(l, g, o, _, v) || (o !== _ && o !== v ? u && v === (_ + 2 & 3) : Ha(a, m, c, e, r, d, f)) && (s[t] = (s[t] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1));
					}
				}
			}
			d = f;
		}
		o[t] = u;
	}
	return {
		turnsByEdge: o,
		crossingsByEdge: s
	};
}
function Rc(e, t) {
	let n = e[t.from].station, r = e[t.to].station;
	return Math.abs(n.x + n.width / 2 - (r.x + r.width / 2)) + Math.abs(n.y + n.height / 2 - (r.y + r.height / 2));
}
function zc(e, t, n, r) {
	let i = Ia(e, t, n, r, !0), a = new gs(i, e, r.map((e) => [e.from, e.to]), t.length, r), o = r.length, s = new Float64Array(o);
	for (let t = 0; t < o; t++) s[t] = Rc(e, r[t]);
	let { W: c, H: l, pToX: u, pToY: d } = i, f = c + 3 >> 2, p = l + 3 >> 2, m = Math.max(1, f * p + 31 >> 5), h = new Uint32Array(o * m), g = new Uint32Array(o * m), _ = new Float64Array(o).fill(1e400), v = new Uint8Array(o).fill(1), y = (e, t, n) => {
		for (let r = 0; r < n.length; r++) {
			let i = n[r], a = u[i], o = d[i], s = a >= 2 ? a - 2 >> 2 : 0, m = a + 2 < c ? a + 2 >> 2 : f - 1, h = o >= 2 ? o - 2 >> 2 : 0, g = o + 2 < l ? o + 2 >> 2 : p - 1;
			for (let n = h; n <= g; n++) {
				let r = n * f;
				for (let n = s; n <= m; n++) {
					let i = r + n;
					e[t + (i >> 5)] = e[t + (i >> 5)] | 1 << (i & 31);
				}
			}
		}
	}, b = /* @__PURE__ */ new Map(), x = Array(o), S = Array.from({ length: o }, (e, t) => t).sort((e, t) => s[e] - s[t]);
	for (let e of S) {
		let t = r[e], n = a.find(t, h, e * m, f, m);
		n && (Ga(i, n, e), a.recordPorts(t, n, e), b.set(t.id, n), x[e] = n, _[e] = a.lastOptimalCost, y(g, e * m, n));
	}
	let C = Lc(x, i, r), w = 0, T = new Int32Array(o).fill(-1), E = [], D = [], O = [], k = [], A = (e, t, n) => {
		for (let r = 0; r < m; r++) if ((e[t + r] & n[r]) !== 0) return !0;
		return !1;
	}, j = (e, t, n, r, i, a) => {
		for (let o = i; o < w; o++) {
			let i = O[o], s = k[o];
			if (i === n || i === r || s === n || s === r || A(e, t, a[o])) return !0;
		}
		return !1;
	}, M = (e, t, n, a, o) => {
		let { xs: s, ys: l, vertexUse: f, vertexRoutes: p, level: m, upright: h } = i, g = 0, _ = 0, v = 0, y = 0, b = 0, x = 0;
		for (let i = 0; i + 1 < n.length; i++) {
			let S = n[i], C = n[i + 1], w = Math.abs(S - C) === 1, T = Math.abs(w ? s[u[C]] - s[u[S]] : l[d[C]] - l[d[S]]), E = !1;
			if (a) {
				let n = Math.min(S, C), i = (w ? m : h).routes[n];
				if (i) for (let n = 0; n < i.length; n++) {
					let a = i[n];
					if (a !== t && Pc(e, r[a])) {
						E = !0;
						break;
					}
				}
			}
			E ? g += T : _ += T;
			let D = La(S, C, c);
			if (i > 0 && (D !== x && b++, f[S] > o)) {
				let a = p[S];
				if (a) {
					let o = x, s = o + 2 & 3, l = D === o;
					for (let u = 0; u < a.length; u++) {
						let d = a[u], f = d >> 4;
						if (f === t) continue;
						let m = r[f];
						if (e.from === m.from && e.to === m.to || e.from === m.to && e.to === m.from) continue;
						let h = (d >> 2 & 3) + 2 & 3, g = d & 3;
						Va(s, D, h, g) && Ic(e, m) && v++, D !== h && D !== g && (Fc(e, m, s, h, g) || (s !== h && s !== g ? l && g === (h + 2 & 3) : Ha(p, d, n, i, c, o, D)) && (Ic(e, m) ? v++ : y++));
					}
				}
			}
			x = D;
		}
		return {
			sharedLen: g,
			unsharedLen: _,
			unrelCross: v,
			sharedCross: y,
			turns: b
		};
	};
	for (let e = 0; e < Ec; e++) {
		let t = e === 1, n = r.map((e, t) => ({
			edge: e,
			idx: t,
			turns: C.turnsByEdge[t] ?? 0,
			crosses: C.crossingsByEdge[t] ?? 0
		})).filter(({ idx: e, turns: n, crosses: r }) => x[e] !== void 0 && (t ? r > 0 : n >= 3 || r > 0)).sort((e, t) => {
			let n = (e.turns >= 3 ? 1e3 : 0) + e.crosses * 300 + e.turns * 40 + s[e.idx];
			return (t.turns >= 3 ? 1e3 : 0) + t.crosses * 300 + t.turns * 40 + s[t.idx] - n || e.idx - t.idx;
		});
		if (n.length === 0) break;
		let o = 0, c = !1;
		for (let { edge: e, idx: r } of n) {
			let n = x[r];
			if (!n) continue;
			let s = T[r];
			if (s === w) continue;
			let l = r * m, u = e.from, d = e.to;
			if (s >= 0 && !j(t ? g : h, l, u, d, s, E)) {
				T[r] = w;
				continue;
			}
			let p = M(e, r, n, !1, 1), S = p.unrelCross * Dc + p.sharedCross * Oc, C = p.turns <= 2 && S <= 440 ? 2 : 255, A = v[r] === 1 && !j(h, l, u, d, Math.max(s, 0), D);
			Ka(i, n, r), a.removePorts(e, n, r);
			let N = a.reroute(e, n, _[r], A, t ? void 0 : h, l, f, m, t, 1, C, void 0, no);
			if (N.skipped) {
				Ga(i, n, r), a.recordPorts(e, n, r), T[r] = w;
				continue;
			}
			let P = N.path, F = P !== void 0 && (P.length !== n.length || P.some((e, t) => e !== n[t])), I = n;
			if (F) {
				let t = M(e, r, P, !1, 0), n = Mc(p.unrelCross, p.sharedCross, p.turns, p.unsharedLen), i = Mc(t.unrelCross, t.sharedCross, t.turns, t.unsharedLen), o = t.unrelCross === p.unrelCross && t.sharedCross === p.sharedCross && t.turns <= p.turns && t.unsharedLen <= p.unsharedLen + 1e-6 && a.lastOptimalCost < N.oldCost - 1e-6;
				t.unrelCross <= p.unrelCross && (t.unrelCross < p.unrelCross || t.sharedCross <= p.sharedCross) && (i < n - 1e-6 || o) && (I = P, (t.unrelCross < p.unrelCross || t.sharedCross < p.sharedCross) && (c = !0));
			}
			if (Ga(i, I, r), a.recordPorts(e, I, r), b.set(e.id, I), x[r] = I, C === 255 ? (_[r] = P ? a.lastOptimalCost : N.oldCost, v[r] = 1) : v[r] = 0, I !== n) {
				let e = new Uint32Array(m);
				y(e, 0, n);
				let t = new Uint32Array(e);
				y(t, 0, I), D.push(e), E.push(t), O.push(u), k.push(d), g.fill(0, l, l + m), y(g, l, I), w++, o++;
			}
			T[r] = w;
		}
		if (o === 0 || (C = Lc(x, i, r), !t && !c)) break;
	}
	let N = Array.from({ length: o }, () => []);
	for (let e = 0; e < o; e++) {
		let t = r[e];
		if (t.style) for (let n = e + 1; n < o; n++) Pc(t, r[n]) && (N[e]?.push(n), N[n]?.push(e));
	}
	let P = (e, t, n, r) => M(e, t, n, !0, r), F = (e) => {
		let { xs: t, ys: n } = i, r = 1e400, a = -1e400, o = 1e400, s = -1e400, c = [], l = [], f = -1, p = 0, m = 0, h = 0, g = () => {
			f === 0 && h - m >= 16 ? c.push([
				p,
				m,
				h
			]) : f === 1 && h - m >= 16 && l.push([
				p,
				m,
				h
			]), f = -1;
		}, _ = 0, v = 0;
		for (let i = 0; i < e.length; i++) {
			let c = e[i], l = t[u[c]], y = n[d[c]];
			if (l < r && (r = l), l > a && (a = l), y < o && (o = y), y > s && (s = y), i > 0) {
				let e = y === v ? 0 : 1, t = e === 0 ? y : l, n = e === 0 ? _ : v, r = e === 0 ? l : y, i = Math.min(n, r), a = Math.max(n, r);
				f === e && p === t && i <= h + 1e-6 && a >= m - 1e-6 ? (i < m && (m = i), a > h && (h = a)) : (g(), f = e, p = t, m = i, h = a);
			}
			_ = l, v = y;
		}
		return g(), {
			minX: r,
			maxX: a,
			minY: o,
			maxY: s,
			hSegs: c,
			vSegs: l
		};
	}, I = (e, t, n, r) => {
		let i = n - t;
		if (i < 16) return !1;
		for (let a = 0; a < r.length; a++) {
			let o = r[a];
			if (o[0] !== e) continue;
			let s = Math.max(t, o[1]), c = Math.min(n, o[2]);
			if (c > s && (i -= c - s, i < 16)) return !1;
		}
		return i >= 16;
	}, L = Array(o), R = [];
	for (let e = 0; e < o; e++) {
		let t = r[e];
		if ((N[e]?.length ?? 0) > 0) {
			let n = x[e];
			n && (L[e] = F(n), R.push({
				edge: t,
				idx: e
			}));
		}
	}
	let ee = (e, t) => {
		let n = N[e];
		if (!n) return !1;
		let r = t.minX - 140, i = t.maxX + 140, a = t.minY - 140, o = t.maxY + 140;
		for (let e = 0; e < n.length; e++) {
			let s = L[n[e]];
			if (s && !(s.maxX < r || s.minX > i || s.maxY < a || s.minY > o)) {
				for (let e = 0; e < s.hSegs.length; e++) {
					let [n, r, i] = s.hSegs[e];
					if (n < a || n > o) continue;
					let c = Math.max(t.minX, r), l = Math.min(t.maxX, i);
					if (I(n, c, l, t.hSegs)) return !0;
				}
				for (let e = 0; e < s.vSegs.length; e++) {
					let [n, a, o] = s.vSegs[e];
					if (n < r || n > i) continue;
					let c = Math.max(t.minY, a), l = Math.min(t.maxY, o);
					if (I(n, c, l, t.vSegs)) return !0;
				}
			}
		}
		return !1;
	}, te = (e, t) => {
		let n = 0, r = e.length - 1;
		for (; n < r;) {
			let i = n + r >> 1;
			e[i] < t ? n = i + 1 : r = i;
		}
		return n > 0 && e[n] > t ? n - 1 : n;
	}, z = (e, t) => {
		let n = 0, r = e.length - 1;
		for (; n < r;) {
			let i = n + r + 1 >> 1;
			e[i] > t ? r = i - 1 : n = i;
		}
		return n + 1 < e.length && e[n] < t ? n + 1 : n;
	};
	if (R.length > 0) {
		R.sort((e, t) => s[e.idx] - s[t.idx] || e.idx - t.idx);
		for (let { edge: t, idx: n } of R) {
			let r = x[n], o = L[n];
			if (!r || !o || !ee(n, o)) continue;
			let s = P(t, n, r, 1), c = s.sharedLen + s.unsharedLen;
			if (s.unsharedLen < Math.max(24, c * .12)) continue;
			let l = s.turns;
			if (l === 0 && s.unrelCross === 0 && s.sharedCross === 0) continue;
			let u = s.unrelCross > 0 || s.sharedCross > 0, d = s.unrelCross > 0 || s.sharedCross >= 3, f = u ? Math.max(l, d ? 3 : 2) : l, p = e[t.from].station, m = e[t.to].station, h = [
				te(i.xs, Math.min(o.minX - 140, p.x, m.x)),
				z(i.xs, Math.max(o.maxX + 140, p.x + p.width, m.x + m.width)),
				te(i.ys, Math.min(o.minY - 140, p.y, m.y)),
				z(i.ys, Math.max(o.maxY + 140, p.y + p.height, m.y + m.height))
			];
			Ka(i, r, n), a.removePorts(t, r, n);
			let g = a.reroute(t, r, _[n], !1, void 0, 0, 0, 0, !0, .62, f, h, no), v = r;
			if (!g.skipped && g.path) {
				let e = P(t, n, g.path, 0), r = e.turns, i = e.sharedLen + e.unsharedLen, a = e.sharedLen > s.sharedLen + 1, o = e.unrelCross < s.unrelCross || e.unrelCross === s.unrelCross && e.sharedCross < s.sharedCross, u = o ? (e.unrelCross < s.unrelCross || s.sharedCross - e.sharedCross >= 3) && e.sharedLen > s.sharedLen + 100 && e.sharedLen >= i * .45 ? Math.max(l, 3) : e.sharedLen > s.sharedLen + 1 ? Math.max(l, 2) : l : l;
				(a || o) && e.unrelCross <= s.unrelCross && e.sharedCross <= s.sharedCross && r <= u && i <= c * 1.25 + 100 && (v = g.path);
			}
			Ga(i, v, n), a.recordPorts(t, v, n), b.set(t.id, v), x[n] = v, v !== r && (L[n] = F(v));
		}
	}
	return wc(b, i, r, e, t, n);
}
// src/scene/text.ts
var Bc = 11.5, Vc = 94, Hc = 86;
function Uc(e, t) {
	return t ? [e + Hc, e + Hc + 15 + 14] : [e + Vc, e + Vc + 17];
}
var Wc = (e) => e === " " || e === "\n" || x(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function Gc(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var Kc = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), qc = 12, Jc = /^[([{（「『【〈《〔]+$/, Yc = "([{（「『【〈《〔", Xc = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, Zc = (e) => e === " " || e === "\n", Qc = (e) => e.trim().replace(/\s+/g, (e) => e.includes("\n") ? "\n" : " ");
function $c(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !Zc(r) && !Jc.test(t)) {
			let e = t.length;
			for (; e > 1 && Yc.includes(t.charAt(e - 1));) e--;
			if (e < t.length) return [t.slice(0, e), t.slice(e)];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !Zc(t) && !Zc(e) && Xc.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) Jc.test(e) ? i += e : i ? (Zc(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
var el;
function tl(e) {
	return typeof Intl.Segmenter == "function" ? (el ??= new Intl.Segmenter(void 0, { granularity: "grapheme" }), Array.from(el.segment(e), (e) => e.segment)) : [...e];
}
function nl(e, t, n, r = "normal", i = y) {
	if (i(e, t, r) <= n) return e;
	let a = tl(e), o = 0, s = a.length;
	for (; s - o > 1;) {
		let e = o + s >> 1;
		i(`${a.slice(0, e).join("")}…`, t, r) > n ? s = e : o = e;
	}
	let c = a.slice(0, o).join("");
	return `${r === "mono" ? c : c.trimEnd()}…`;
}
function rl(e, t, n, r = 3, i = "normal", a = y) {
	let o = Qc(e);
	if (!o) return [];
	let s = [], c = "", l, u = 0, d = 0, f = "", p = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = Gc(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && d === 1 && !Kc.has(f);
			(l === "other" || u >= qc || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && p(), c += e, u++, d = r === "hiragana" ? l === "hiragana" ? d + 1 : l === "kanji" ? 1 : 2 : 0, f = e, l = r;
		} else Wc(e) ? (p(), s.push(e), l = void 0) : (l !== "other" && p(), c += e, l = "other");
	}
	p();
	let m = $c(s), h = [], g = "";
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
				return h.push(nl(r, t, n, i, a)), h;
			}
			h.push(nl(g.trimEnd(), t, n, i, a)), g = o === " " || o === "\n" ? "" : o;
		} else g = s;
	}
	return g.trim() && h.push(nl(g.trim(), t, n, i, a)), h;
}
function il(e, t, n, r, i = "normal", a = y) {
	let o = Qc(e);
	return o ? r <= 1 && !o.includes("\n") ? nl(o, t, n, i, a) !== o : !o.includes("\n") && a(o, t, i) <= n ? !1 : al(o, rl(o, t, n, r, i, a)) : !1;
}
function al(e, t) {
	return t.join("").replace(/\s+/g, "") !== e.replace(/\s+/g, "");
}
// src/scene/paint.ts
var ol = {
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
}, sl = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function cl(e, t = !1) {
	return Math.max(40, e - sl.inset - (t ? sl.iconOffset : 0) - sl.endGap);
}
ol.panel;
// src/scene/rails.ts
var ll = 20, ul = 12, dl = 96;
function fl(e, t = _n(e.rect, e.icon)) {
	let n = Math.max(t.width + 24, dl), r = t.y - ul;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
function pl(e) {
	let t = Qi(e, .5), n = t.y > e.p0.y;
	return {
		x: t.x,
		y: n ? t.y + ll + r : t.y - ll,
		anchor: "middle"
	};
}
function ml(e, t, n) {
	let r = zl(e, t), i = eu + 1, a = r.x;
	for (let { route: e } of n) e.points.forEach((n, o) => {
		let s = e.points[o + 1];
		!s || n.x !== s.x || n.x <= r.x - i || n.x >= t.x || Math.max(n.y, s.y) <= r.y || Math.min(n.y, s.y) >= r.y + r.height || (a = Math.max(a, n.x + i));
	});
	return a === r.x ? t : {
		...t,
		x: t.x + a - r.x
	};
}
var hl = [
	84,
	56,
	40
];
function gl(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = [], c = [];
	for (let l of e) {
		let e = t.get(l);
		if (!e) continue;
		let u = t.get(n.get(l) ?? ""), d = new Set(qt(n, l)), f = [
			...[...t].flatMap(([e, t]) => d.has(e) ? [] : [t]),
			...r.map((e) => fl(e)),
			...i,
			...c
		], p = (e) => !u || e.x >= u.x && e.y >= u.y && e.x + e.width <= u.x + u.width && e.y + e.height <= u.y + u.height, m = [...d].flatMap((e) => t.get(e) ?? []), h = a.get(l), g = (e, t = !0) => {
			if (!h) return !0;
			let n = zl(h, pl(e));
			return (!t || p(n)) && !f.some((e) => yn(n, e)) && !s.some((e) => e.x > n.x - 4 && e.x < n.x + n.width + 4 && e.y > n.y - 4 && e.y < n.y + n.height + 4) && m.every((e) => !yn(n, e) || n.x >= e.x && n.y >= e.y && n.x + n.width <= e.x + e.width && n.y + n.height <= e.y + e.height);
		}, _ = (t, n = !0) => {
			let r = Array.from({ length: 25 }, (e, n) => Qi(t, n / 24)), i = r.map((e) => e.x), a = r.map((e) => e.y), o = Math.min(...i) - 4, c = Math.min(...a) - 4, l = {
				x: o,
				y: c,
				width: Math.max(...i) + 4 - o,
				height: Math.max(...a) + 4 - c
			}, u = r.filter((t) => t.x < e.x || t.x > e.x + e.width || t.y < e.y || t.y > e.y + e.height);
			return (!n || p(l)) && !f.some((e) => u.some((t) => t.x > e.x - 4 && t.x < e.x + e.width + 4 && t.y > e.y - 4 && t.y < e.y + e.height + 4)) && !u.some((e) => s.some((t) => Math.hypot(e.x - t.x, e.y - t.y) < 8));
		}, v = hl.flatMap((t) => [
			[!0, !0],
			[!1, !0],
			[!0, !1],
			[!1, !1]
		].map(([n, r]) => zi(e, n, r, t))), y = v.find((e) => _(e) && g(e)) ?? v.find((e) => _(e) && g(e, !1)) ?? v.find((e) => _(e, !1) && g(e, !1)) ?? v.find((e) => _(e)) ?? v.find((e) => _(e, !1)) ?? zi(e);
		o.set(l, y);
		for (let e = 0; e <= 24; e++) s.push(Qi(y, e / 24));
		h && c.push(zl(h, pl(y)));
	}
	return o;
}
var _l = 10;
function vl(e, t, n, r, i) {
	let a = [];
	for (let o of e) {
		let e = t[n.get(o) ?? -1], s = e ? void 0 : r.get(o), c = e ? _n(e.rect, e.icon) : s, l = e && c ? Li(c, 0) : i.get(o);
		if (!c || !l) continue;
		let u = Array.from({ length: 25 }, (e, t) => Qi(l, t / 24)), d = u.map((e) => e.x), f = u.map((e) => e.y), p = Math.max(Math.min(...d) - _l, c.x + c.width / 2 + 1), m = Math.min(...f) - _l, h = Math.max(...d) + _l, g = Math.min(Math.max(...f) + _l, c.y + c.height / 2 - 1);
		if (s) {
			let e = s, t = Math.min(...d) - _l, n = Math.min(...f) - _l, r = Math.max(...d) + _l, i = Math.max(...f) + _l, o = Math.max(n, e.y), c = Math.min(i, e.y + e.height), l = [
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
var yl = /* @__PURE__ */ new Map(), bl = /* @__PURE__ */ new Map();
function xl(e) {
	let t = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, n = bl.get(t);
	if (n) return n;
	let r = rl(e.label, 14, e.rect.width, 2, "bold"), i = 0;
	for (let e = 0; e < r.length; e++) {
		let t = y(r[e], 14, "bold");
		t > i && (i = t);
	}
	let a = {
		labelW: i,
		subW: e.sub ? y(e.sub, Bc) : 0,
		wrapped: r.length > 1
	};
	return bl.size > 4096 && bl.clear(), bl.set(t, a), a;
}
function Sl(e, t, n) {
	let r = `${e}\0${t ?? ""}\0${n}`, i = yl.get(r);
	if (i === void 0) {
		let { labelW: a, subW: o } = xl({
			label: e,
			sub: t,
			rect: { width: n }
		});
		i = Math.min(n, Math.max(dl, a + 8, o > 0 ? o + 8 : 0)), yl.size > 4096 && yl.clear(), yl.set(r, i);
	}
	return i;
}
function Cl(e, t = fl(e), n = _n(e.rect, e.icon)) {
	let r = n.y + n.height, i = Math.min(e.rect.width, Math.max(t.width, Sl(e.label, e.sub, e.rect.width)));
	return {
		x: n.x + n.width / 2 - i / 2,
		y: r,
		width: i,
		height: t.y + t.height - r
	};
}
function wl(e) {
	let t = _n(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = xl(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function Tl(e) {
	let t = _n(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, wl(e)];
}
var El = .8;
function Dl(e) {
	return {
		x: e.x + 2,
		y: e.y + r * .19999999999999996,
		width: e.width - 4,
		height: r
	};
}
function Ol(e) {
	let { x: t, y: n, width: r } = e.rect, { labelW: i, subW: a, wrapped: o } = xl(e), [s, c] = Uc(n, o), l = Math.min(a, r);
	return [
		_n(e.rect, e.icon),
		{
			x: t + (r - i) / 2,
			y: s - 14 * El,
			width: i,
			height: 14 + (o ? 15 : 0)
		},
		{
			x: t + (r - l) / 2,
			y: c - Bc * El,
			width: l,
			height: Bc
		}
	].filter((e) => e.width > 0);
}
function kl(e, t) {
	let n = e.icon ? _n(e.rect, e.icon) : e.rect, r = t.icon ? _n(t.rect, t.icon) : t.rect, i = {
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
function Al(e, t, n = !1) {
	let r = n ? sl.iconOffset : 0, i = cl(t.width, n), a = rl(e, sl.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => y(e, sl.size))) : Math.min(y(e, sl.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + sl.inset - 4,
		y: t.y + sl.baseline - sl.size - 2,
		width: c + 8,
		height: sl.size + 10 + (o - 1) * sl.lineHeight
	};
}
function jl(e) {
	return {
		x: e.x + 4,
		y: e.y + 2 + sl.size * .19999999999999996,
		width: e.width - 8,
		height: e.height - 10
	};
}
var Ml = /* @__PURE__ */ new WeakMap();
function Nl(e, t) {
	let n = Ml.get(t.groups);
	if (n?.d === e) return n.r;
	let r = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [Al(e.label, n, !!e.icon)] : [];
	});
	return Ml.set(t.groups, {
		d: e,
		r
	}), r;
}
var Pl = 25, Fl = 20, Il = 8;
function Ll(e) {
	if (!e.badge) return [];
	let t = _n(e.rect, e.icon), n = y(nl(e.badge, 11, 120, "bold"), 11, "bold") + 16, r = t.x + t.width / 2, i = e.badgeBeside;
	return [{
		x: i === void 0 ? r - n / 2 : r + i.offset - (i.right ? 0 : n),
		y: t.y - Pl,
		width: n,
		height: Fl
	}];
}
function Rl(e, t, n = _n(e.rect, e.icon)) {
	return {
		x: t.x,
		y: n.y - Pl - Il,
		width: t.width,
		height: 28
	};
}
function zl(e, t) {
	let n = y(nl(e, r, 188), r);
	return {
		x: (t.anchor === "middle" ? t.x - n / 2 : t.anchor === "start" ? t.x : t.x - n) - 2,
		y: t.y - r,
		width: n + 4,
		height: r * 1.3
	};
}
var Bl = 7, Vl = 30, Hl = 15, Ul = 20, Wl = 28, Gl = 2, Kl = 6, ql = 220, Jl = 160, Yl = 60, Xl = 4, Zl = 3e4, Ql = 2, $l = [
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
], eu = 11;
function tu(e, t, n, r, i, a, o) {
	if (e > t + .5 && e < n - .5) return ql;
	if (r ? e <= i : e >= a) {
		let t = r ? i - e : e - a;
		if (t < o) return Jl;
		if (t <= o + Xl) return Yl;
	}
	return 0;
}
function nu(e, t, n, i, a = [], o = []) {
	let s = i.flatMap((e) => e.points.slice(0, -1).flatMap((t, n) => {
		let r = e.points[n + 1];
		return r ? [{
			rail: e,
			a: t,
			b: r
		}] : [];
	})), c = o.map((e) => ({
		x: e.x - Hl,
		y: e.y - Hl,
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
		let o = y(nl(i.label, r, 188), r), l = i.rail.points.slice(0, -1).flatMap((e, t) => {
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
			for (let e of t) if (yn(_, e) && (v += 300, v >= h)) return;
			for (let e of d) if (yn(_, e) && (v += 200, v >= h)) return;
			let y = Dl(_);
			for (let e of f) if (yn(y, e) && (v += Zl, v >= h)) return;
			for (let e of c) if (yn(_, e) && (v += 60, v >= h)) return;
			let b = na(_, Gl), x = _.x + _.width, S = _.y + _.height, C = _.x + _.width / 2, w = _.y + _.height / 2, { x: T, y: E } = p.p, D = w < E, O = C < T, k = m ? Math.max(0, D ? E - S : _.y - E) : Math.max(0, O ? T - x : _.x - T), A = Math.min(E, w), j = Math.max(E, w), M = Math.min(T, C), N = Math.max(T, C);
			for (let e of s) if (e.rail === i.rail) {
				if (ra(e.a, e.b, _) && (v += 15, v >= h)) return;
			} else {
				if (ra(e.a, e.b, b) && (v += ra(e.a, e.b, _) ? 120 : 30, v >= h)) return;
				if (m && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > _.x && Math.min(e.a.x, e.b.x) < x) {
					if (v += tu(e.a.y, A, j, D, _.y, S, k), v >= h) return;
				} else if (g && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > _.y && Math.min(e.a.y, e.b.y) < S && (v += tu(e.a.x, M, N, O, _.x, x, k), v >= h)) return;
			}
			for (let e of a) if (ra(e.a, e.b, b) && (v += ra(e.a, e.b, _) ? 65 : 15, v >= h)) return;
			u = {
				spot: e,
				box: _,
				cost: v
			}, h = v;
		};
		for (let e of l) {
			if (e.fitCost >= h) break;
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = $l.map((t) => ({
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
					Math.max(o, s) < d || Math.min(o, s) > f || (g.push(i), h(i - Kl - u), h(i + Kl + u));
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
				h(r + u + Kl), h(c - u - Kl);
			}
			let d = (t, i, a) => g(t, i, a, e, n, r);
			for (let { x: n, y: r, extraCost: i, isMid: a } of l) {
				for (let a of [
					Bl,
					13,
					19
				]) {
					let s = e.fitCost + i + (a === Bl ? 0 : a === 13 ? 1 : 2);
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
					y: r - Vl,
					anchor: "middle"
				}, n - o / 2, e.fitCost + i + 8), t && a && c.length > 0) {
					let t = Math.max(e.fitCost, 2);
					d({
						x: n,
						y: r - Ul,
						anchor: "middle"
					}, n - o / 2, t), d({
						x: n,
						y: r + Wl,
						anchor: "middle"
					}, n - o / 2, t);
				}
				if (u?.cost === 0) break;
			}
			if (u?.cost === 0) break;
		}
		u && (d.push(u.box), f.push(Dl(u.box)), m[n] = u.spot);
	}
	return m;
}
var ru, iu;
function au(e) {
	iu = e;
}
function ou(e) {
	let t = 0x811c9dc5, n = 0x9747b28c;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 0x5bd1e995);
	}
	return `${(t >>> 0).toString(36)}.${(n >>> 0).toString(36)}`;
}
var su = /* @__PURE__ */ new WeakMap();
function cu(e) {
	let t = su.get(e);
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
	}, su.set(e, t), t;
}
function lu(e) {
	return cu(e).c;
}
function uu(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function du(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${uu(e.station)}|${uu(e.area)}|${uu(e.labelArea)}|${+!!e.hasLoop}|${uu(e.badge)}|${uu(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${uu(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(uu),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.bundleFrom ?? ""}:${e.bundleTo ?? ""}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function fu(...e) {
	let t = du(...e), n = iu;
	n && (iu = void 0);
	let r = n ? ou(t) : "";
	if (ru?.key !== t) {
		let i = n?.[r];
		ru = {
			key: t,
			found: i ? new Map(Object.entries(i).map(([e, [t, n]]) => [e, {
				points: Array.from({ length: t.length / 2 }, (e, n) => ({
					x: t[2 * n],
					y: t[2 * n + 1]
				})),
				shared: [...n].map((e) => e === "1")
			}])) : zc(...e)
		};
	}
	return ru.found;
}
function pu(e, t, n, r) {
	let i = cu(e), a = new Map(n.map((e, t) => [e.id, t])), o = e.groups.flatMap((e) => {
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
	let y = Nl(e, t), b = gl(new Set([...f].filter((e) => c.has(e))), c, l, n, y, i.la), x = f.size > 0 ? vl(f, n, a, c, b) : [], S = [];
	for (let [e, t] of i.ll) {
		let r = n[a.get(e) ?? -1];
		r && S.push(zl(t, pl(Li(_n(r.rect, r.icon), 0))));
	}
	for (let [e, t] of b) {
		let n = i.la.get(e);
		n && S.push(zl(n, pl(t)));
	}
	let C = [...n.map((e) => {
		let n = _n(e.rect, e.icon), r = fl(e, n), i, a = d.get(e.id);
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
			labelArea: Cl(e, r, n),
			hasLoop: f.has(e.id),
			badge: Rl(e, r, n),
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
	], E = fu(C, w, T, _), D = /* @__PURE__ */ new Map(), O = (e) => {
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
				route: kl(n, r),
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
			d: [...y.map(jl), ...S.map(Dl)]
		},
		groupRects: c,
		loopNodes: f,
		groupLoops: b
	};
}
var mu = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = pu(e, t, n, r ?? lu(e));
	}
	railOf(e, t) {
		if (e.id === t.id) return e.icon ? Li(_n(e.rect, e.icon), 0) : this.#e.groupLoops.get(e.id) ?? zi(e.rect);
		let n = this.#e.rails.get(Yt(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : Xi(n.route) : kl(e, t);
	}
	attachLabels(e, t, n = [], r = []) {
		if (!e.some((e) => e.label)) return;
		let i = new Map(t.map((e) => [e.id, e])), a = [], o = [], s = [], c = e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = i.get(e.from), n = t ? Li(_n(t.rect, t.icon), 0) : this.#e.groupLoops.get(e.from);
					if (n) {
						e.labelAt = ml(e.label, pl(n), this.#e.rails.values());
						let t = zl(e.label, e.labelAt);
						o.push(t), s.push(Dl(t));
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
			this.#e.sw = [...e.flatMap(Tl), ...n], this.#e.sd = r, this.#e.gb = t.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
			s.push(...Ol(e));
			let t = Ll(e);
			o.push(...t), s.push(...t);
		}
		for (let e of r) o.push(na(e, Ql)), s.push(e);
		let l = this.#e.sw ?? [], u = nu(c, o.length > 0 ? [...l, ...o] : l, [...this.#e.sd ?? [], ...s], a, this.#e.gb ?? [], n);
		e.forEach((e, t) => {
			let n = u[t];
			n && (e.labelAt = n);
		});
	}
}, hu = /* @__PURE__ */ new WeakMap();
function gu(e, t) {
	return !e || !t ? 0 : e.y === t.y ? e.x === t.x ? 0 : e.x < t.x ? 1 : 2 : e.y < t.y ? 4 : 8;
}
function _u(e, t, n) {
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
	let a = /* @__PURE__ */ new Map();
	for (let n of e.groups) {
		let e = t.groups[n.id];
		e && a.set(n.id, {
			id: n.id,
			rect: e
		});
	}
	au(void 0);
	let o = lu(e), s = new mu(e, t, r, o), c = (e) => {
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
	}, l = [];
	for (let e of o) {
		let t = c(e.from), n = c(e.to);
		t && n && t.visible && n.visible && l.push({
			from: e.from,
			to: e.to,
			path: s.railOf(t.endpoint, n.endpoint)
		});
	}
	let u = 0, d = 0;
	if (n) {
		let e = hu.get(n);
		e || (e = new Set(n.map(([e, t]) => `${e} > ${t}`)), hu.set(n, e));
		let t = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
		for (let n of l) {
			if (!("points" in n.path)) continue;
			let i = e.has(`${n.from} > ${n.to}`);
			if (!i && !e.has(`${n.to} > ${n.from}`)) continue;
			let a = i ? n.path.points : [...n.path.points].reverse();
			for (let e = 1; e < a.length; e++) {
				let t = a[e - 1], n = a[e];
				t && n && (u += Math.max(0, t.x - n.x) + Math.max(0, t.y - n.y));
			}
			let [o, s] = i ? [n.from, n.to] : [n.to, n.from], c = a.length - 1;
			r.set(o, (r.get(o) ?? 0) | gu(a[0], a[1])), t.set(s, (t.get(s) ?? 0) | gu(a[c - 1], a[c]));
		}
		for (let [e, n] of t) {
			let t = r.get(e);
			t && i.has(e) && (n & t) === 0 && d++;
		}
	}
	return {
		...ln(l),
		...n ? {
			flowAgainst: u,
			flowTurns: d
		} : {}
	};
}
// src/scene/registerLayoutEvaluator.ts
nn(_u);
// src/scene/stepState.ts
function vu(e, t) {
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
function yu(e) {
	let t = [];
	for (let n of e) n.parallel && t.length > 0 ? t[t.length - 1] = t.at(-1) + 1 : t.push(1);
	return t.length < 2 ? e.map(() => void 0) : t.flatMap((e, t) => Array.from({ length: e }, (n, r) => te(t, r, e)));
}
// src/skill/lines.ts
function bu(t) {
	return e(t, "utf8").replace(/^﻿/, "");
}
function xu(e) {
	return e instanceof Error && "code" in e && typeof e.code == "string" && e.code.startsWith("ERR_PARSE_ARGS_");
}
function Su(e, t) {
	try {
		process.exitCode = t();
	} catch (t) {
		if (!xu(t)) throw t;
		console.error(t.message.split(". ")[0]), console.error(e), process.exitCode = 2;
	}
}
var Cu = (e) => e.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, (e) => /^\t+$/.test(e) ? e : " ");
function wu(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${O(e, n)}:${r}`;
}
function Tu(e, t, n) {
	return Cu(`${e}:${wu(t, n.from)}: ${n.severity} ${n.code}: ${jt(n)}`);
}
// src/skill/outline.ts
var Eu = (e) => e.response ? e.style === "dashed" ? "<.." : "<--" : e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", Du = (e) => e.response ? `${e.to} ${Eu(e)} ${e.from}` : `${e.from} ${Eu(e)} ${e.to}`, Ou = 1, ku = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function Au(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
function ju(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function Mu(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${Au(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var Nu = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], Pu = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, Fu = (e, t) => Pu(e.y, e.height, t.y, t.height), Iu = (e, t) => Pu(e.x, e.width, t.x, t.width);
function Lu(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => Fu(n, e.rect)), o = r.filter((e) => Iu(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + Ou), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - Ou), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + Ou), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - Ou), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${Mu(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${Nu(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${Mu(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${Nu(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function Ru(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			x: Math.round(n.x),
			y: Math.round(n.y)
		}] : [];
	}), i = ju(r.map((e) => e.x)), a = ju(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${ku(i.length, "column")} x ${ku(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function zu(e) {
	if (!wn(e)) return [];
	let t = er(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function Bu(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), r = n[0];
	if (!r || n.length !== e.members.length || n.some((e, t) => n.some((n, r) => t < r && yn(e, n)))) return "unaligned";
	let i = (e, t) => Math.abs(e - t) <= Ou;
	return n.every((e) => i(e.y, r.y) && i(e.height, r.height)) ? "aligned row" : n.every((e) => i(e.x, r.x) && i(e.width, r.width)) ? "aligned column" : "unaligned";
}
function Vu(e, t) {
	let n = zu(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = Bu(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function Hu(e) {
	if (e.nodes.length === 0) return [];
	let t = Ai(e), n = [], r = Wt(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []), o = {
		xs: ju(a.map((e) => e.x)),
		ys: ju(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = Ru(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${ku(o.xs.length, "column")} x ${ku(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = Ut(e.groups), s = (t) => e.nodes.filter((e) => qt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? Ru(r, t.nodes, o) : void 0, c = `zone ${i(e)} (${e.id})`;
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
			let t = Lu(e, c);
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
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${Au(c, "column")}, ${Au(l, "row")}`);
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
		let [e] = xi([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let a = Math.round(e.bx - e.ax), o = Math.round(e.by - e.ay), s = a > 0 ? "right" : "left", c = p(r.from, r.to), d = c ? `inside ${i(c)}` : Math.abs(o) < Ou ? `${s}, level` : Math.abs(a) < Ou ? `straight ${o > 0 ? "down" : "up"}` : `${o > 0 ? "down" : "up"} and ${s}`, [f, m] = [l(r.from), l(r.to)], [h, g] = [u(f), u(m)];
		h !== void 0 && h === g && ([h, g] = [`${h} (${f})`, `${g} (${m})`]);
		let _ = f === m ? "" : h && g ? `, from ${h} into ${g}` : g ? `, into ${g}` : `, out of ${h}`;
		n.push(`${r.from} ${Eu(r)} ${r.to}: ${d}${_}`);
	}
	return n.push(...Vu(e, t)), n;
}
// src/skill/layoutReport.ts
var Uu = 4, Wu = 1.5, Gu = 3, Ku = 10, qu = (e) => new Set(e.map(Math.round)).size, Ju = (e) => qu(e.map((e) => e.x)), Yu = (e) => qu(e.map((e) => e.y)), Xu = (e) => `${Ju(e)} x ${Yu(e)}`, Zu = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function Qu(e, t) {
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
function $u(e, t, n) {
	let r = e.find((e) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from), i = r ? Eu(r) : "-->";
	return `${t.from} ${i} ${t.to} points back: it closes the loop ${t.loop.join(" → ")}, which the lines before it set out, so it does not set where the two stand. ${t.from} stands in column ${n(t.from)}, and ${t.to} in column ${n(t.to)}.`;
}
function ed(e) {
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
function td(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = Ai(e), n = Qt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = bn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = xi(bi(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !Ci(e, t) && wi(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? Eu(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${Zu(o, s)}), ${Ju(i)} columns x ${Yu(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = Ut(e.groups), h = (t) => e.nodes.filter((e) => qt(m, e.parentId).includes(t)), g = Wt(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0);
	g.length > 0 && p.push(`layout: zones, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${Xu(t)}`).join(", ")}`);
	let _ = zu(e);
	if (_.length > 0) {
		let e = _.map((e) => {
			let n = ed(e), r = Bu(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = Qu(e, l), n = t.slice(Ku), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, Ku).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * Wu && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let n = e.nodes.filter((e) => e.parentId === t.id).flatMap((e) => r(e.id));
		n.length >= Uu && Ju(n) === 1 && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${n.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => Math.round(e.x)))].sort((e, t) => e - t), b = (e) => y.indexOf(Math.round(t.nodes[e]?.x ?? NaN)) + 1;
	for (let r of ci(e)) t.nodes[r.from] && t.nodes[r.to] && v.push({
		code: "back-edge",
		message: $u(n, r, b)
	});
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, Gu).join("; ")}${f > Gu ? "; and more" : ""}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var nd = y, rd = 14, id = 16, ad = 414, od = 180, sd = 2, cd = 4, ld = 4, ud = 202, dd = {
	withLabel: 54,
	bare: 26
}, fd = 18, pd = 15, md = 12.5, hd = 440, gd = 15;
function _d(e) {
	let t = D(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => nl(e, md, hd, "mono", nd)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? nl(o, md, 412, "mono", nd) : "", c = s ? 30 : 0, l = (e) => nd(e, md, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + cd + 26,
		height: c + 21 + (r.length - 1) * 19 + gd
	};
}
function vd(e, t, n) {
	let r = rl(e, 14, t, ld, "normal", nd), i = r.length;
	if (e.includes("\n") || i < 2 || al(e, r) || n >= t) return r;
	let a = r, o = n, s = t;
	for (let t = 0; t < 8; t++) {
		let t = (o + s) / 2, n = rl(e, 14, t, ld, "normal", nd);
		n.length <= i && !al(e, n) ? (a = n, s = t) : o = t;
	}
	return a;
}
var yd = .25;
function bd(e, t) {
	let n = rl(e, 14, t, ld, "normal", nd);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => nd(e[e.length - 1] ?? "", 14, "normal") < yd * t;
	if (!r(n)) return n;
	for (let i = t - 6; i >= Math.max(ud, t * .55); i -= 6) {
		let t = rl(e, 14, i, ld, "normal", nd);
		if (t.length !== n.length || al(e, t)) break;
		if (!r(t)) return t;
	}
	return n;
}
var xd = (e) => e.reduce((e, t) => Math.max(e, nd(t, 14, "normal")), 0);
function Sd(e, t, n) {
	let r = t > 0 ? (e ? dd.withLabel : dd.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + fd
	};
	let i = r === void 0 ? id : r + pd;
	return {
		offsetY: i,
		height: i + n + id
	};
}
function Cd(e) {
	let t = wd(e), n = e.code ? D(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: al(e.description ?? "", t?.descLines ?? []),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function wd(e) {
	let t = e.stopLabel !== void 0, n = Td.get(e);
	if (n && n.by === nd && n.label === e.label && n.description === e.description && n.code === e.code && n.numbered === t) return n.card;
	let r = Ed(e);
	return Td.set(e, {
		by: nd,
		label: e.label,
		description: e.description,
		code: e.code,
		numbered: t,
		card: r
	}), r;
}
var Td = /* @__PURE__ */ new WeakMap();
function Ed(e) {
	let t = e.code ? _d(e.code) : void 0, n = e.label ? nl(e.label, 15, ad, "bold", nd) : "", r = n ? nd(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + sd : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : rd, l = (e) => Math.max(t ? od : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? xd(e) + sd : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(ad, s - sd);
		u = vd(e.description, t, ud), u = bd(e.description, Math.max(s - sd, xd(u)));
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = Sd(n !== "", u.length, t?.height), p = l(u), m = {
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
var Dd = (e, t, n, r) => nl(e, t, n, r) !== e;
function Od(e, t) {
	let n = [], r = un.width;
	for (let t of e.nodes) il(t.label, 14, r, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && Dd(t.sub, 11.5, r) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && Dd(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && il(r.label, sl.size, cl(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		let { overrides: r, shown: i } = vu(e, t);
		for (let [e, { badge: a }] of r) a && i.has(e) && Dd(a, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e,
			text: a
		});
		for (let e of t.statics) e.label && Dd(e.label, 11.5, 188) && n.push({
			kind: "static-label",
			step: t.index,
			from: e.from,
			to: e.to,
			text: e.label
		});
		let a = yu(t.animations);
		for (let [e, r] of t.animations.entries()) {
			let i = {
				step: t.index,
				from: r.from,
				to: r.to
			}, o = a[e], s = Cd(o === void 0 ? r : {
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
var kd = 3, Ad = (e) => `step ${e.index + 1} "${e.title}"`, jd = (e) => `animate ${Du(e)}`;
function Md(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${Ad(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${t ? Du(t) : `${e.from} --> ${e.to}`} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function Nd(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${Ad(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${Ad(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${Ad(t)}: ${jd(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${Ad(t)}: ${jd(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= kd && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? Ai(e) : void 0;
	for (let t of Od(e, i)) n("text-cut", Md(t, e));
	return t;
}
// src/skill/check.ts
var Pd = "Usage: node dav-check.mjs [--write] [--detail] [--map] [--] <file.dav>...", Fd = 0, Id = 1, Ld = 2;
function Rd(e, n, r, i) {
	let a = bu(e);
	if (n) {
		let n = Lt(a);
		n !== a && (t(e, n), a = n);
	}
	let { document: o, diagnostics: s } = St(a), c = (e) => console.log(Cu(e));
	for (let t of s) c(Tu(e, a, t));
	let l = r && s.length === 0 ? Nd(o) : [];
	for (let t of l) c(`${e}: hint ${t.code}: ${t.message}`);
	if (r && s.length === 0) {
		let { summary: t, notes: n } = td(o);
		for (let n of t) c(`${e}: ${n}`);
		for (let t of n) c(`${e}: note ${t.code}: ${t.message}`);
	}
	if (i && s.length === 0) for (let t of Hu(o)) c(`${e}: map: ${t}`);
	if (s.length === 0 && l.length === 0) {
		let { nodes: t, steps: n } = o, r = Qt(o);
		c(`${e}: ok (${t.length} nodes, ${r.length} edges, ${n.length} steps)`);
	}
	return s.length === 0 && l.length === 0;
}
function zd(e, t = Pd, r = t, i = (e) => e) {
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
	if (a.help) return console.log(r), Fd;
	let s = i(o);
	if (s.length === 0) return console.error(t), Ld;
	let c = !0, l = !1;
	for (let e of s) try {
		let { write: t = !1, detail: n = !1, map: r = !1 } = a;
		Rd(e, t, n, r) || (c = !1);
	} catch (t) {
		console.error(`${e}: ${t instanceof Error ? t.message : String(t)}`), l = !0;
	}
	return l ? Ld : c ? Fd : Id;
}
// src/skill/checkEntry.ts
Su(Pd, () => zd(process.argv.slice(2)));
