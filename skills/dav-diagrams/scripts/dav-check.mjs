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
function z(e, t) {
	return `${e}->${t}`;
}
function ee(e, t, n) {
	let r = "";
	if (n > 1) for (let e = t + 1; e > 0; e = Math.floor((e - 1) / 26)) r = String.fromCharCode(97 + (e - 1) % 26) + r;
	return `${e + 1}${r}`;
}
var B = {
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
}, te = {
	node: /* @__PURE__ */ new Set([
		"badge",
		"visible",
		"color"
	]),
	group: /* @__PURE__ */ new Set(["color"])
}, ne = [
	"-->",
	"..>",
	"<->",
	"<.>",
	"<--",
	"<.."
], re = {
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
}, ie = new Set(P);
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
var se = 1024, ce = 0, le = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, V = class {
	constructor(e = {}) {
		this.id = ce++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
			throw Error("This node type doesn't define a deserialize function");
		}), this.combine = e.combine || null;
	}
	add(e) {
		if (this.perNode) throw RangeError("Can't add per-node props to node types");
		return typeof e != "function" && (e = H.match(e)), (t) => {
			let n = e(t);
			return n === void 0 ? null : [this, n];
		};
	}
};
V.closedBy = new V({ deserialize: (e) => e.split(" ") }), V.openedBy = new V({ deserialize: (e) => e.split(" ") }), V.group = new V({ deserialize: (e) => e.split(" ") }), V.isolate = new V({ deserialize: (e) => {
	if (e && e != "rtl" && e != "ltr" && e != "auto") throw RangeError("Invalid value for isolate: " + e);
	return e || "auto";
} }), V.contextHash = new V({ perNode: !0 }), V.lookAhead = new V({ perNode: !0 }), V.mounted = new V({ perNode: !0 });
var ue = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[V.mounted.id];
	}
}, de = Object.create(null), H = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : de, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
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
			let t = this.prop(V.group);
			return t ? t.indexOf(e) > -1 : !1;
		}
		return this.id == e;
	}
	static match(e) {
		let t = Object.create(null);
		for (let n in e) for (let r of n.split(" ")) t[r] = e[n];
		return (e) => {
			for (let n = e.prop(V.group), r = -1; r < (n ? n.length : 0); r++) {
				let i = t[r < 0 ? e.name : n[r]];
				if (i) return i;
			}
		};
	}
};
H.none = new H("", Object.create(null), 0, 8);
var fe = class e {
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
			n.push(r ? new H(e.name, r, e.id, e.flags) : e);
		}
		return new e(n);
	}
}, pe = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakMap(), W;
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
		let e = ue.get(this);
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
		let r = new we(pe.get(this) || this.topNode);
		return r.moveTo(e, t), pe.set(this, r._tree), r;
	}
	get topNode() {
		return new J(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = he(pe.get(this) || this.topNode, e, t, !1);
		return pe.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = he(U.get(this) || this.topNode, e, t, !0);
		return U.set(this, n), n;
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
		return this.children.length <= 8 ? this : ke(H.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(H.none, t, n, r)));
	}
	static build(e) {
		return Ee(e);
	}
};
G.empty = new G(H.none, [], [], 0);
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
		return H.none;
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
		let t = !r && e instanceof J && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : W.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof J && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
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
		let r = _e(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return _e(this, e, t, n);
	}
	resolve(e, t = 0) {
		return he(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return he(this, e, t, !0);
	}
	matchContext(e) {
		return ve(this.parent, e);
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
}, J = class e extends ge {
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
				if (a & W.EnterBracketed && l instanceof G && (d = ue.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || me(i, r, u, u + l.length)) {
					if (l instanceof q) {
						if (a & W.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new be(new ye(o, l, t, u), null, e);
					} else if (a & W.IncludeAnonymous || !l.type.isAnonymous || Te(l)) {
						let s;
						if (!(a & W.IgnoreMounts) && (s = ue.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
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
		if (!(r & W.IgnoreOverlays) && (i = ue.get(this._tree)) && i.overlay) {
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
function _e(e, t, n, r) {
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
function ve(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var ye = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, be = class e extends ge {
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
function xe(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof J && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new Se(i, n);
}
var Se = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return xe(this.heads);
	}
};
function Ce(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof J ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = ue.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new J(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(he(o, t, n, !1));
		}
	}
	return i ? xe(i) : r;
}
var we = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~W.EnterBracketed, e instanceof J) this.yieldNode(e);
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
		return e ? e instanceof J ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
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
		for (let e = n; e < this.stack.length; e++) t = new be(this.buffer, t, this.stack[e]);
		return this.bufferNode = new be(this.buffer, t, this.index);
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
		if (!this.buffer) return ve(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return ve(this._tree, e, r);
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
	let { buffer: t, nodeSet: n, maxBufferLength: r = se, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new K(t, t.length) : t, s = n.types, c = 0, l = 0;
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
				(s = o.prop(V.lookAhead)) && (i = n[a] + o.length + s - r);
			}
			let c = 0;
			for (let e = 0; e < t.length; e++) if (t[e] instanceof G) {
				c = t[e].prop(V.contextHash) ?? 0;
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
			let e = [V.contextHash, a];
			o = o ? [e].concat(o) : [e];
		}
		if (i > 25) {
			let e = [V.lookAhead, i];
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
		return typeof e == "string" && (e = new je(e)), n = n ? n.length ? n.map((e) => new le(e.from, e.to)) : [new le(0, 0)] : [new le(0, e.length)], this.createParse(e, t || [], n);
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
new V({ perNode: !0 });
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
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(V.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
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
			if (o > -1 && n.length && (!i || (n.prop(V.contextHash) || 0) == a)) return e.useNode(n, o, t), n;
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
			typeof e == "string" && (e = V[e]);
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
		this.nodeSet = new fe(t.map((t, i) => H.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = se;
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
	return D(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var dt = {
	string: "\"...\"",
	bool: "true | false",
	color: j.join(" | "),
	stateColor: [...j, N].join(" | "),
	icon: k.join(" | "),
	border: F.join(" | "),
	mount: L.join(" | ")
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
		let a = B[n], o = /* @__PURE__ */ new Set();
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
			return I(e) ? e : o();
		}
		case "mount": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return R(e) ? e : o();
		}
	}
}
function ht(e, t, n, r) {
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
function gt(e, t, n) {
	let r = e.toLowerCase();
	if (A(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: ae(e, k) ?? ""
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
		let e = a + t.length, s = t.replace(/\r$/, ""), c = bt.test(s), l = c || o ? null : xt.exec(s), u = l && !ie.has(l[1] ?? "") ? l : null, d = s.replace(/\/\/.*$/, "").trim();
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
		let a = Y(this.text, i), o = re[a] ?? yt, [s, c] = "response" in o ? [r, n] : [n, r], l = Y(this.text, s), u = Y(this.text, c);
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
		if (f !== void 0 && (u = !0, w(f.value) || (d = { body: f.value })), l) for (let e of st(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i), this.referToEnds(n, i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = ut(Y(this.text, r))) : n && (a = this.readString(n)), a === void 0 || w(a)) return;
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
			let n = te[t.kind];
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
}, Tt = ne.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
RegExp(`(?:${Tt})\\s*\\w*$`), RegExp(`${Tt}|^\\s*(?:animate|static)\\b`);
// src/dsl/diagnostics.ts
var Et = {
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
}, Dt = {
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
}, Ot = {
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
}, kt = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(Et.en);
var At = {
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
}, jt = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function Mt(e, t = "en") {
	return Et[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		if (r === "suggestion") return i ? kt[t].replace("{value}", i) : "";
		if (r === "hint") return (At[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "");
		if (r === "reason") {
			let n = Dt[t];
			return (n[i] ?? n.relation).replaceAll("{copy}", () => e.args.copy ?? "").replaceAll("{target}", () => e.args.target ?? "");
		}
		return jt.has(r) ? i.split(/\s*\|\s*/).map((e) => Ot[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var Nt = "  ", Pt = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), Ft = {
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
}, It = /* @__PURE__ */ new Set([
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
function Lt(e, t) {
	let n = !1;
	return t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n;
}
function Rt(e) {
	let t = ot(e);
	if (Lt(e, t)) return e;
	let n = [];
	new zt(e, n).block(t.topNode, 0);
	let r = e.includes("\r\n") ? "\r\n" : "\n";
	return n.length > 0 ? `${n.join(r)}${r}` : "";
}
var zt = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = Nt.repeat(t), r = -1, i = !0;
		for (let a of st(e)) {
			let e = a.name === "LineComment";
			if (!e && !It.has(a.name)) continue;
			let o = Vt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${Y(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + Y(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = Nt.repeat(t);
		if (Bt(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(Ft, e.name) ? Ft[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !Pt.has(e.name)), o = i !== null && st(i).some((e) => e.name !== "{" && e.name !== "}");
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
		let r = E(Y(this.text, {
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
		this.verbatimSpan(Y(this.text, e), e.from, t, Ht(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = Ut(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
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
function Bt(e) {
	for (let t of st(e)) if (t.name === "LineComment" || !Pt.has(t.name) && Bt(t)) return !0;
	return !1;
}
function Vt(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function Ht(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...Ht(n));
	return t;
}
function Ut(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function Wt(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function Gt(e) {
	return e.filter((e) => e.parentId === void 0);
}
function Kt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function qt(e) {
	let t = Kt(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function Jt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Yt = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function Xt(e, t) {
	return e <= t ? Yt(e, t) : Yt(t, e);
}
function Zt(e, t, n, r, i, a, o, s) {
	let c = Xt(t, n), l = e.get(c);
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
function Qt(e, t = z(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function $t(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) Zt(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) Zt(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Qt(e));
}
function en(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e.animations) Zt(n, t.from, t.to, t.style, t.direction, "animate", t.label);
	for (let t of e.statics) Zt(n, t.from, t.to, t.style, t.direction, "static", t.label, t.color);
	return [...n.values()].map((e) => {
		let n = { ...Qt(e, t.get(e.key) ?? z(e.from, e.to)) };
		return e.staticColor !== void 0 && (n.staticColor = e.staticColor), e.staticLabel !== void 0 && (n.staticLabel = e.staticLabel), e.animateLabel !== void 0 && (n.animateLabel = e.animateLabel), n;
	});
}
function tn(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/metrics.ts
var nn = {
	width: 176,
	height: 118
}, rn = {
	width: 54,
	height: 44
}, an = {
	x: 40,
	y: 40
}, on = {
	width: 160,
	height: 40
};
function sn(e, t = !1) {
	return Math.ceil(y(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function cn(e, t = !1) {
	let n = Math.min(350, sn(e, t));
	return Math.ceil(n / 2) * 2;
}
function ln(e, t, n = !1) {
	let r = Math.max(40, t - 14 - (n ? 22 : 0) - 4);
	return y(e, 16) > r ? 38 : 18;
}
function un(e, t) {
	let n = t === "screen" || t === "modal" ? rn : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function dn() {
	return Object.create(null);
}
function fn(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function pn(e) {
	let t = e[0];
	if (!t) return {
		...an,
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
// src/layout/routerHook.ts
var mn;
function hn(e) {
	mn = e;
}
function gn() {
	return mn;
}
var _n;
function vn(e) {
	_n = e;
}
function yn() {
	return _n;
}
var bn;
function xn(e) {
	bn = e;
}
function Sn() {
	return bn;
}
// src/scene/crossings.ts
var Cn = 212;
function wn(e, t, n) {
	return (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x);
}
function Tn(e, t, n, r) {
	return wn(e, t, n) * wn(e, t, r) < 0 && wn(n, r, e) * wn(n, r, t) < 0;
}
function En(e) {
	let t = [], n = 0, r = 0, i = 0, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = (e, t, n) => {
		if (!t || !n) return;
		let r = Math.abs(n.x - t.x) > Math.abs(n.y - t.y), i = `${e}|${r ? n.x > t.x ? "r" : "l" : n.y > t.y ? "b" : "t"}`, a = o.get(i);
		a || (a = [], o.set(i, a)), a.push(r ? t.y : t.x);
	};
	for (let a of e) {
		if (!("points" in a.path)) continue;
		let e = a.path.points;
		if (e.length === 0) continue;
		let o = e[0], c = o.x, l = o.x, u = o.y, d = o.y;
		n += Math.max(0, e.length - 2), s(a.from, e[0], e[1]), s(a.to, e[e.length - 1], e[e.length - 2]);
		for (let t = 1; t < e.length; t++) {
			let n = e[t - 1], a = e[t];
			a.x < c && (c = a.x), a.x > l && (l = a.x), a.y < u && (u = a.y), a.y > d && (d = a.y), r += Math.hypot(a.x - n.x, a.y - n.y) / Cn, a.x < n.x && (i += (n.x - a.x) / Cn);
		}
		t.push({
			from: a.from,
			to: a.to,
			pts: e,
			x0: c,
			x1: l,
			y0: u,
			y1: d
		});
	}
	let c = 0, l = 0;
	for (let e = 0; e < t.length; e++) {
		let n = t[e], r = n.pts;
		for (let i = e + 1; i < t.length; i++) {
			let e = t[i];
			if (n.x1 < e.x0 || e.x1 < n.x0 || n.y1 < e.y0 || e.y1 < n.y0) continue;
			let o = 0;
			if ((e.from === n.from || e.from === n.to) && o++, (e.to === n.from || e.to === n.to) && o++, o === 2) continue;
			let s = 0, u = e.pts;
			for (let t = 1; t < r.length; t++) {
				let n = r[t - 1], i = r[t], a = n.y === i.y, o = n.x === i.x, c = Math.min(n.x, i.x), l = Math.max(n.x, i.x), d = Math.min(n.y, i.y), f = Math.max(n.y, i.y);
				if (!(l < e.x0 || c > e.x1 || f < e.y0 || d > e.y1)) for (let e = 1; e < u.length; e++) {
					let t = u[e - 1], r = u[e];
					if (a) {
						if (t.y === r.y) continue;
						if (t.x === r.x) {
							t.x > c && t.x < l && n.y > Math.min(t.y, r.y) && n.y < Math.max(t.y, r.y) && s++;
							continue;
						}
					} else if (o) {
						if (t.x === r.x) continue;
						if (t.y === r.y) {
							n.x > Math.min(t.x, r.x) && n.x < Math.max(t.x, r.x) && t.y > d && t.y < f && s++;
							continue;
						}
					}
					Tn(n, i, t, r) && s++;
				}
			}
			if (o === 0 ? c += s : l += s, s > 0) {
				for (let t of [n.from, n.to]) for (let n of [e.from, e.to]) if (t !== n) {
					let e = t < n ? `${t}|${n}` : `${n}|${t}`;
					a.set(e, (a.get(e) ?? 0) + s);
				}
			}
		}
	}
	let u = 0;
	for (let e of o.values()) {
		let t = [...new Set(e.map((e) => Math.round(e * 10) / 10))].sort((e, t) => e - t);
		for (let e = 1; e < t.length; e++) t[e] - t[e - 1] < 6 && u++;
	}
	return {
		crossings: c,
		sharedCrossings: l,
		railBends: n,
		tangled: a,
		crowdedEnds: u,
		railLen: Math.round(r * 1e3) / 1e3,
		railLeft: Math.round(i * 1e3) / 1e3,
		y1: Math.log(c + 1) + Math.log(n + 1)
	};
}
// src/layout/likeGroups.ts
function Dn(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function On(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var kn = /* @__PURE__ */ new WeakMap();
function An(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function jn(e) {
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
	for (let e of u) Dn(d, e.from, e), Dn(f, e.to, e);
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
function Mn(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function Nn(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function Pn(e, t, n) {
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
var Fn = "__like_slot", In = 1e5;
function Ln(e, t) {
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
function Rn(e, t, n) {
	let r = n === void 0 ? t : `${t}\0${n}`, i = e.neighbors.get(r);
	if (i === void 0) {
		let a = Ln(e, n ?? t).all;
		i = /* @__PURE__ */ new Set();
		for (let n of Ln(e, t).all) {
			for (let t of e.outByNode.get(n) ?? []) a.has(t.to) || i.add(`out:${t.to}`);
			for (let t of e.inByNode.get(n) ?? []) a.has(t.from) || i.add(`in:${t.from}`);
		}
		e.neighbors.set(r, i);
	}
	return i;
}
function zn(e, t, n) {
	for (let r of e.outByNode.get(t) ?? []) n("out", r.to, r.animate);
	for (let r of e.inByNode.get(t) ?? []) n("in", r.from, r.animate);
}
function Bn(e, t) {
	e.set(t, (e.get(t) ?? 0) + 1);
}
function Vn(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) for (let e of n) t.add(e);
	return t;
}
function Hn(e, t) {
	let n = 0;
	for (let r of e) t.has(r) && n++;
	return n;
}
function Un(e, t, n) {
	let r = n === void 0 ? -1 : e.indexOf(n);
	e.splice(r >= 0 ? r + 1 : e.length, 0, t);
}
function Wn(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		for (let n of e.nodeSlots) Bn(t, n.icon);
		for (let t of e.childGroupSlots) n(t);
	};
	return n(e), t;
}
function Gn(e, t) {
	let n = 0, r = 0;
	for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
		let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
		n += Math.min(a, o), r += Math.max(a, o);
	}
	return [r === 0 ? 0 : n / r, n];
}
function Kn(e, t) {
	let [n, r] = Gn(e, t);
	return {
		score: Math.round(n * 1e3) + (e.size === 0 && t.size === 0 ? 10 : 0),
		apart: e.size > 0 && t.size > 0 && r === 0
	};
}
function qn(e, t) {
	return t ? `${e}\0${t}` : e;
}
function Jn(e, t, n) {
	let r = {
		slotId: `${Fn}_n_${e.nodeSlotCount++}`,
		icon: n.icon.toLowerCase(),
		...n.mount ? { mount: n.mount } : {},
		memberNodes: /* @__PURE__ */ new Map([[t, n.id]])
	};
	return e.nodeSlotByActual.set(n.id, r), r;
}
function Yn(e, t, n) {
	let { idx: r } = e, i = {
		slotId: `${Fn}_g_${e.groupSlotCount++}`,
		memberGroups: /* @__PURE__ */ new Map([[t, n]]),
		childGroupSlots: [],
		nodeSlots: []
	};
	for (let a of r.directNodes.get(n) ?? []) i.nodeSlots.push(Jn(e, t, a));
	for (let a of r.childGroups.get(n) ?? []) i.childGroupSlots.push(Yn(e, t, a));
	return i;
}
function Xn(e, t, n, r) {
	let i = t.map((e) => Wn(e)), a = n.map((t) => On(e.descNodes.get(t) ?? [])), o = t.map((t) => Vn([...t.memberGroups.values()].map((t) => Rn(e, t)))), s = n.map((t) => Rn(e, t)), c = t.map((t) => Vn([...t.memberGroups].map(([t, n]) => Rn(e, n, t)))), l = n.map((t) => Rn(e, t, r));
	return t.map((t, r) => {
		let u = [...t.memberGroups.values()], d = i[r], f = u.map((t) => e.groupById.get(t)?.icon).filter((e) => e !== void 0);
		return n.map((t, n) => {
			let i = e.writtenPeers.get(t);
			if (i !== void 0 && u.some((e) => i.has(e))) return In;
			let p = a[n], m = Kn(d, p);
			if (m.apart && Hn(s[n], o[r]) === 0) return -1e400;
			let h = e.groupById.get(t)?.icon, g = h && f.length > 0 ? f.includes(h) ? 40 : -20 : 0, _ = Hn(l[n], c[r]);
			return m.score + _ * 50 + g;
		});
	});
}
function Zn(e, t, n, r, i) {
	n.memberGroups.set(t, r), i.push([n, r]);
	let a = n.childGroupSlots, o = e.idx.childGroups.get(r) ?? [];
	if (o.length === 0) return;
	if (a.length === 0) {
		for (let n of o) a.push(Yn(e, t, n));
		return;
	}
	let s = Pn(a.length, o.length, Xn(e.idx, a, o, t)), c = /* @__PURE__ */ new Map();
	for (let [e, t] of s) c.set(t, a[e]);
	for (let [n, r] of s) Zn(e, t, a[n], o[r], i);
	for (let n = 0; n < o.length; n++) {
		if (c.has(n)) continue;
		let r = Yn(e, t, o[n]), i;
		for (let e = n - 1; e >= 0 && i === void 0; e--) i = c.get(e);
		Un(a, r, i);
	}
}
function Qn(e, t) {
	let { idx: n } = e, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o = !0;
	for (let [s, c] of t.memberNodes) {
		let t = Ln(n, s), l = o;
		o = !1, zn(n, c, (o, s, c) => {
			if (!t.all.has(s)) {
				let e = `${o}:${s}`;
				r.set(e, !!r.get(e) || c);
				return;
			}
			if (!t.nodes.has(s)) return;
			let u = e.nodeSlotByActual.get(s);
			if (u && i.add(`${o}:${u.slotId}`), l) {
				let e = n.nodeById.get(s)?.icon.toLowerCase();
				e && Bn(a, `${o}:${e}`);
			}
		});
	}
	return {
		outside: r,
		partners: i,
		icons: a
	};
}
function $n(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	return zn(e, n, (n, a, o) => {
		if (!t.all.has(a)) {
			let e = `${n}:${a}`;
			r.set(e, !!r.get(e) || o);
		} else if (t.nodes.has(a)) {
			let t = e.nodeById.get(a)?.icon.toLowerCase();
			t && Bn(i, `${n}:${t}`);
		}
	}), {
		outside: r,
		icons: i
	};
}
function er(e, t, n, r, i, a) {
	let o = 0;
	for (let [e, t] of a.outside) {
		let n = r.outside.get(e);
		n !== void 0 && (o += n === t ? 30 : 20);
	}
	zn(e, i, (e, i) => {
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
function tr(e, t, n) {
	let { idx: r } = e, i = Ln(r, t), a = /* @__PURE__ */ new Map(), o = [];
	for (let [t, s] of n) {
		let n = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
		for (let e of t.nodeSlots) Dn(n, qn(e.icon, e.mount), e);
		for (let e of r.directNodes.get(s) ?? []) Dn(c, qn(e.icon.toLowerCase(), e.mount), e);
		for (let [t, s] of c) {
			let c = n.get(t);
			c && c.length !== 0 && (c.length === 1 && s.length === 1 ? a.set(s[0].id, c[0]) : o.push({
				slots: c,
				nodes: s,
				slotLines: c.map((t) => Qn(e, t)),
				nodeLines: s.map((e) => $n(r, i, e.id))
			}));
		}
	}
	for (let e = 0; e < 2; e++) for (let e of o) {
		let { slots: t, nodes: n } = e, o = e.slotLines.map((t) => n.map((n, o) => er(r, i, a, t, n.id, e.nodeLines[o]))), s = Pn(t.length, n.length, o);
		for (let e of n) a.delete(e.id);
		for (let [e, r] of s) a.set(n[r].id, t[e]);
	}
	return a;
}
function nr(e, t, n, r) {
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
			Un(i.nodeSlots, Jn(e, t, o), c);
		}
	}
}
function rr(e, t) {
	let n = {
		idx: e,
		nodeSlotByActual: /* @__PURE__ */ new Map(),
		groupSlotCount: 0,
		nodeSlotCount: 0
	}, r = t[0], i = Yn(n, r, r);
	for (let e of t.slice(1)) {
		let t = [];
		Zn(n, e, i, e, t), nr(n, e, t, tr(n, e, t));
	}
	return {
		rootSlot: i,
		nodeSlotByActual: n.nodeSlotByActual
	};
}
function ir(e, t) {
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
		t.groupById.has(e) && (e === r.id || Mn(t.groupById, r.id, e) || Mn(t.groupById, e, r.id) || (n.has(r.id) || n.set(r.id, r.id), n.has(e) || n.set(e, e), i(r.id, e), a.add(r.id), o.set(e, (o.get(e) ?? 0) + 1)));
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of n.keys()) Dn(s, r(e), e);
	let c = [];
	for (let e of s.values()) {
		if (e.length < 2) continue;
		let n = e.filter((n) => !e.some((e) => e !== n && Mn(t.groupById, e, n)));
		if (n.length < 2) continue;
		n.sort((e, n) => {
			let r = +!!a.has(e), i = +!!a.has(n);
			if (r !== i) return r - i;
			let s = o.get(e) ?? 0, c = o.get(n) ?? 0;
			return s === c ? (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0) : c - s;
		});
		let [r, ...i] = n;
		i.sort((e, n) => (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0));
		let s = [r, ...i], l = s.map((e) => Nn(t.groupById, e));
		c.push({
			members: s,
			maxDepth: Math.max(...l),
			depth: Math.min(...l)
		});
	}
	return c;
}
function ar(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		for (let a = 0; a < t.length; a++) {
			if (r === a) continue;
			let o = t[a];
			if (o.depth >= i.depth) continue;
			let s = /* @__PURE__ */ new Set(), c = !0;
			for (let t of i.members) {
				let n = o.members.find((n) => Mn(e.groupById, n, t));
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
function or(e) {
	if (!An(e)) return [];
	let t = kn.get(e);
	if (t !== void 0) return t;
	let n = jn(e), r = ar(n, ir(e, n));
	r.sort((e, t) => t.maxDepth - e.maxDepth || (n.groupDeclIdx.get(e.members[0]) ?? 0) - (n.groupDeclIdx.get(t.members[0]) ?? 0));
	let i = [];
	for (let e of r) {
		let t = n.groupById.get(e.members[0])?.parentId ?? null, r = e.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === t), a = rr(n, e.members);
		i.push({
			id: e.members[0],
			members: e.members,
			isParallelSiblings: r,
			mapping: a
		});
	}
	return kn.set(e, i), i;
}
// src/layout/flow/alike.ts
function sr() {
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
function cr(e, t) {
	let n = [], r = [], i = sr(), a = /* @__PURE__ */ new Map(), o, s = (t) => {
		o ??= ur(e);
		let n = /* @__PURE__ */ new Map();
		for (let e of t) for (let [t, r] of o.get(e) ?? []) r > (n.get(t) ?? 0) && n.set(t, r);
		return n;
	}, c = (e) => {
		let t = i.of(e);
		return [e, ...[...i.ids()].filter((n) => n !== e && i.of(n) === t)];
	}, l = or(e);
	for (let e of l) lr(e.mapping.rootSlot, i);
	for (let e of l) fr(e, n, a, r, i, (e, t) => Kn(s(c(e)), s(t.flatMap(c))));
	return r.length > 0 && pr(e, t, n, i, (e, t) => Kn(s(c(e)), s(c(t)))), {
		phantomSpecs: n,
		likeLinks: r,
		kinOf: i.of
	};
}
function lr(e, t) {
	let n;
	for (let r of e.memberGroups.values()) n === void 0 ? n = r : t.join(n, r);
	for (let n of e.childGroupSlots) lr(n, t);
}
function ur(e) {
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
function dr(e, t, n) {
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
function fr(e, t, n, r, i, a) {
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
			o.length !== 0 && dr(r.length, o.length, (e, t) => a(o[t].id, [...r[e].memberGroups.values()])).forEach((e, t) => {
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
function pr(e, t, n, r, i) {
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
		hr(t, o, a, p, r, c, d, i);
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
var mr = "\0group";
function hr(e, t, n, r, i, a, o, s) {
	let c = /* @__PURE__ */ new Map();
	for (let a of e) for (let e of t.get(a) ?? []) {
		let t = i.of(e), o = c.get(t);
		if (!o) {
			let r = n.get(e);
			o = {
				kind: r?.group ? mr : `${r?.icon.toLowerCase()}\u0000${r?.mount ?? ""}`,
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
		if (t.kind === mr) {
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
function gr(e, t, n) {
	let r = {
		followers: /* @__PURE__ */ new Map(),
		isFollower: new Uint8Array(e.n),
		inLike: new Uint8Array(e.n),
		twinPairs: []
	};
	return vr(e, t, r), yr(e, r, _r(e.n, e.parent, n, r.twinPairs)), r;
}
function _r(e, t, n, r) {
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
function vr(e, t, n) {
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
function yr(e, t, n) {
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
function br(e, t, n) {
	xr(t.followers, n), Sr(e, t, n);
}
function xr(e, t) {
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
function Sr(e, t, n) {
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
var Cr = nn.width, wr = nn.height, Tr = 16, Er = 16 + nn.width / 2, Dr = {
	gapFlowX: 36,
	gapPeerY: 14,
	gapFlowY: 44,
	gapPeerX: 36,
	gapBox: 32,
	gapLinked: 64,
	mainAlign: 600,
	mountTurn: 1.5,
	chainRows: 0,
	tightRows: 1,
	main: 0,
	staticDir: .5,
	mu: 1.5,
	leftFix: 8,
	leftPer: 3,
	upFix: 1.5,
	upPer: 1,
	ahead: 1,
	aheadFix: 100,
	aheadPer: 5,
	aheadStatic: .2,
	aheadLate: 2,
	drawMost: 5,
	beam: 6,
	hint: .25,
	area: .02,
	mix: 1,
	block: 1,
	dead: .06,
	cross: .5,
	staged: 1,
	strip: 4,
	wide: 8,
	tall: 1.15,
	fitW: 2400,
	fitH: 1500,
	fold: 1,
	fit: 25,
	sweepLen: .1,
	staticRule: 1,
	peerCost: 12,
	usePeers: 0,
	likeStack: 1e6,
	likeLate: 1,
	likeOff: 0,
	shared: 1e3,
	useShared: 0,
	sharedTries: 2,
	bendFor: .1,
	round: 1,
	unseen: .1,
	polish: 4,
	reach: 1,
	reachFrom: 2,
	reachRounds: 1,
	refineFree: 2,
	wFlow: 1,
	wBack: 1,
	wStatic: .7,
	rounds: 2,
	fullSearchKids: 7
};
// src/layout/flow/judge.ts
function Or(e, t, n) {
	if (n) {
		let n = t.x + t.width / 2 - (e.x + e.width / 2);
		return n < -44 || n <= 44 && t.y < e.y - 44;
	}
	return t.x + t.width <= e.x + 1 || t.y + t.height <= e.y + 1 && t.x < e.x + e.width - 1;
}
function kr(e, t) {
	return (e.unstacked ?? 0) - (t.unstacked ?? 0) || (e.astray ?? 0) - (t.astray ?? 0);
}
function Ar(e) {
	let { crossings: t, sharedCrossings: n, railBends: r, railLen: i } = e.lines;
	return t + .5 * n + .25 * r + .1 * i + 6 * (e.over - 1);
}
function jr(e, t, n, r = 1) {
	return e > t * (1 + Math.max(.05, n) + Math.max(0, r));
}
function Mr(e, t, n, r) {
	let i = e.lines, a = t.lines, o = a.railLen > 0 ? 1 - i.railLen / a.railLen : 0, s = n > 0 && o > 0 ? Math.floor(o / n + 1e-9) : 0;
	if (i.crossings > a.crossings || i.railBends > a.railBends + s || i.crossings + i.sharedCrossings > (a.crossings + a.sharedCrossings) * (1 + r / 10) || i.railLen > a.railLen * 1.01) return !1;
	let c = a.flowAgainst ?? 0, l = Cr + Dr.gapFlowX;
	return (i.flowAgainst ?? 0) > c + Math.max(l, r * c) || jr(e.over, t.over, r, o) ? !1 : i.crossings < a.crossings || i.railBends < a.railBends || i.railLen < a.railLen * .99;
}
// src/layout/flow/networkSimplex.ts
function Nr(e, t, n, r, i, a, o = !1) {
	let s = t.length, c = new Int32Array(e + 1);
	for (let e = 0; e < s; e++) c[t[e] + 1] = c[t[e] + 1] + 1, c[n[e] + 1] = c[n[e] + 1] + 1;
	for (let t = 0; t < e; t++) c[t + 1] = c[t + 1] + c[t];
	let l = new Int32Array(2 * s);
	{
		let r = c.slice(0, e);
		for (let e = 0; e < s; e++) {
			let i = t[e], a = n[e];
			l[r[i]] = e, r[i] = r[i] + 1, l[r[a]] = e, r[a] = r[a] + 1;
		}
	}
	let u = new Float64Array(e);
	{
		let i = new Int32Array(e);
		for (let e = 0; e < s; e++) i[n[e]] = i[n[e]] + 1;
		let a = [];
		for (let t = 0; t < e; t++) i[t] === 0 && a.push(t);
		for (let e = 0; e < a.length; e++) {
			let o = a[e];
			for (let e = c[o]; e < c[o + 1]; e++) {
				let s = l[e];
				if (t[s] !== o) continue;
				let c = n[s], d = u[o] + r[s];
				d > u[c] && (u[c] = d), i[c] = i[c] - 1, i[c] === 0 && a.push(c);
			}
		}
		if (a.length < e) {
			if (o) return null;
			u.fill(0);
			for (let i = 0;; i++) {
				let a = !1;
				for (let e = 0; e < s; e++) {
					let i = u[t[e]] + r[e];
					i > u[n[e]] + 1e-6 && (u[n[e]] = i, a = !0);
				}
				if (!a) break;
				if (i >= e) return null;
			}
		}
	}
	if (e <= 1 || s === 0) return u;
	let d = (e) => u[n[e]] - u[t[e]] - r[e], f = new Uint8Array(e), p = new Uint8Array(s), m = new Int32Array(e), h = new Int32Array(s), g = new Int32Array(e), _ = 0, v = 1;
	f[0] = 1, m[0] = 0;
	let y = [0], b = new Uint8Array(e);
	for (let r = 1;; r++) {
		for (; y.length > 0;) {
			let e = y.pop(), r = !b[e];
			b[e] = 1;
			for (let i = c[e]; i < c[e + 1]; i++) {
				let a = l[i], o = t[a] === e ? n[a] : t[a];
				f[o] || (d(a) === 0 ? (f[o] = 1, p[a] = 1, m[v++] = o, y.push(o)) : r && (h[_++] = a));
			}
		}
		if (v >= e) break;
		let i = -1, a = 1e400, o = 0;
		for (let e = 0; e < _; e++) {
			let r = h[e];
			if (f[t[r]] === f[n[r]]) continue;
			h[o++] = r;
			let s = d(r);
			(s < a || s === a && r < i) && (a = s, i = r);
		}
		if (_ = o, i < 0) break;
		let s = f[t[i]] ? a : -a;
		for (let e = 0; e < v; e++) {
			let t = m[e];
			u[t] = u[t] + s;
		}
		let x = [];
		for (let e = 0; e < _; e++) {
			let i = h[e];
			if (d(i) !== 0) continue;
			let a = f[t[i]] ? t[i] : n[i];
			g[a] !== r && (g[a] = r, x.push(a));
		}
		x.sort((e, t) => e - t);
		for (let e of x) y.push(e);
	}
	if (v < e) return u;
	let x = new Int32Array(e).fill(-1), S = new Int32Array(e).fill(-1), C = new Int32Array(e), w = new Int32Array(e), T = new Int32Array(e), E = new Float64Array(s), D = (e, i) => {
		let a = i, o = [e], s = [c[e]];
		for (C[e] = i; o.length > 0;) {
			let e = o[o.length - 1], i = s[s.length - 1], d = !1;
			for (; i < c[e + 1];) {
				let f = l[i];
				if (i++, !p[f] || f === S[e]) continue;
				let m = t[f] === e ? n[f] : t[f];
				x[m] = e, S[m] = f, u[m] = t[f] === e ? u[e] + r[f] : u[e] - r[f], C[m] = a, s[s.length - 1] = i, o.push(m), s.push(c[m]), d = !0;
				break;
			}
			d || (w[e] = a, T[a - 1] = e, a++, o.pop(), s.pop());
		}
		return a;
	};
	D(0, 1);
	for (let r = 0; r < e; r++) {
		let e = T[r];
		if (e === 0) continue;
		let a = S[e], o = t[a] === e, s = i[a];
		for (let r = c[e]; r < c[e + 1]; r++) {
			let c = l[r];
			if (c === a) continue;
			let u = t[c] === e, d = u ? n[c] : t[c], f = u === o;
			if (s += f ? i[c] : -i[c], p[c] && x[d] === e && S[d] === c) {
				let e = E[c];
				s += f ? -e : e;
			}
		}
		E[a] = s;
	}
	let O = (e, t) => C[t] <= w[e] && w[e] <= w[t], k = (e, n, r, i) => {
		let a = e;
		for (; !O(n, a);) {
			let e = S[a];
			t[e] === a === i ? E[e] = E[e] + r : E[e] = E[e] - r, a = x[a];
		}
		return a;
	};
	for (let r = 0; r < a; r++) {
		let r = -1;
		for (let t = 1; t < e; t++) if (E[S[t]] < -1e-9) {
			r = t;
			break;
		}
		if (r < 0) break;
		let i = S[r], a = n[i] === r, o = 2 * (w[r] - C[r] + 1) <= e, s = -1, u = 1e400, f = o ? C[r] : 1, m = o ? w[r] : e;
		for (let e = f; e <= m; e++) {
			if (!o && e === C[r]) {
				e = w[r];
				continue;
			}
			let i = T[e - 1];
			for (let e = c[i]; e < c[i + 1]; e++) {
				let i = l[e];
				if (!p[i] && a === O(t[i], r) && a !== O(n[i], r)) {
					let e = d(i);
					(e < u || e === u && i < s) && (u = e, s = i);
				}
			}
		}
		if (s < 0) break;
		let h = E[i], g = k(t[s], n[s], h, !0);
		k(n[s], t[s], h, !1), E[s] = -h, E[i] = 0, p[i] = 0, p[s] = 1, D(g, C[g]);
	}
	let A = 1e400;
	for (let t = 0; t < e; t++) u[t] < A && (A = u[t]);
	for (let t = 0; t < e; t++) u[t] = u[t] - A;
	return u;
}
// src/layout/flow/order.ts
function Pr(e, t, n) {
	for (let r = 1; r < t; r++) {
		let t = e[r], i = n[t], a = r - 1;
		for (; a >= 0 && n[e[a]] > i;) e[a + 1] = e[a], a--;
		e[a + 1] = t;
	}
}
function Fr(e, t, n, r) {
	let i = 0;
	for (let a = 1; a < t; a++) {
		let t = e[a], o = n[t], s = a - 1;
		for (; s >= 0 && n[e[s]] > o;) if (e[s + 1] = e[s], s--, ++i > r) return e[s + 1] = t, !1;
		e[s + 1] = t;
	}
	return !0;
}
function Ir(e, t, n, r) {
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
		s - t < n - s ? (Ir(e, t, s, r), t = s + 1) : (Ir(e, s + 1, n, r), n = s);
	}
	for (let i = t + 1; i <= n; i++) {
		let n = e[i], a = r[n], o = i - 1;
		for (; o >= t && r[e[o]] > a;) e[o + 1] = e[o], o--;
		e[o + 1] = n;
	}
}
function Lr(e, t, n) {
	t <= 24 ? Pr(e, t, n) : Ir(e, 0, t - 1, n);
}
function Rr(e, t) {
	let n = Math.max(1, Math.min(t, e.length)), r = [], i = 0;
	for (let t = 0; t < n; t++) {
		let a = Math.floor(e.length / n) + +(t < e.length % n);
		r.push(e.slice(i, i + a)), i += a;
	}
	return r;
}
function zr(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) for (let n of e) t.push(n);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	return {
		P: t,
		M: n
	};
}
function Br(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) t.push(e);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) n.push(r);
	return {
		P: t,
		M: n
	};
}
// src/layout/flow/engine.ts
var X = 1, Vr = 3, Z = 50, Hr = 0, Q = wr, $ = Cr, Ur = Tr, Wr = 32, Gr = 44, Kr = Er, qr = 2, Jr = class {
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
	axisBuf;
	areaBuf;
	rootIso;
	piece;
	pieces = [];
	pieceLined = [];
	memb;
	membId = 0;
	withLabels = !1;
	hasInnerFlow;
	pinSide;
	bandOf;
	rowHead;
	rowTail;
	rowsOfGroups;
	isoOf;
	lines = 0;
	held = -1;
	hasAnyPin;
	pinsOf;
	copies = [];
	alike = [];
	piles = [];
	pilePairs = [];
	columns = [];
	columnPairs = [];
	columnLive;
	misdrawn = 0;
	astray = 0;
	sharedBoxes = [];
	isShared;
	sharedLine;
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
	touchedBuf;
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
		this.m = e, this.prm = t;
		let r = e.n;
		this.nodeMark = new Int32Array(r), this.P = Array.from({ length: r }, () => []), this.M = Array.from({ length: r }, () => []), this.pp = new Int32Array(r), this.pm = new Int32Array(r), this.layered = new Uint8Array(r), this.orient = new Uint8Array(r), this.ranks = Array.from({ length: r }, () => []), this.active = new Uint8Array(r).fill(1), this.emptyBuf = new Int32Array(r), this.gx = new Float64Array(r), this.gr = new Float64Array(r), this.gy = new Float64Array(r), this.gb = new Float64Array(r), this.axisBuf = new Uint8Array(4 * r), this.areaBuf = new Float64Array(r), this.memb = new Int32Array(r), this.hasInnerFlow = new Uint8Array(r);
		for (let t of e.edges) t.kind === 0 && t.cu === t.u && t.cv === t.v && !e.isGroup[t.u] && !e.isGroup[t.v] && (this.hasInnerFlow[t.lca] = 1);
		this.leadOf = new Int32Array(r).fill(-1);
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
			};
			this.isShared = new Int32Array(r), this.sharedLine = new Int32Array(Math.max(1, e.edges.length));
			let p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Set(), h = [];
			for (let t of e.twinPairs) {
				if (!t.siblings) continue;
				let e = p.get(t.a) ?? [t.a];
				e.push(t.b), p.set(t.a, e), t.written && m.add(t.a);
			}
			let g = /* @__PURE__ */ new Map();
			for (let t of e.twinPairs) {
				if (t.siblings || !t.written) continue;
				let n = `${t.a} ${e.parent[t.b]}`;
				g.set(n, [...g.get(n) ?? [], t.b]);
			}
			for (let e of g.values()) {
				if (e.length < 2) continue;
				let t = -1 - e[0];
				p.set(t, e), m.add(t);
			}
			for (let [n, r] of p) {
				r.sort((e, t) => e - t);
				let i = !1, s = m.has(n) && t.likeStack > 0;
				if (s) {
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
					s = !n;
				}
				for (let e = 0; e < r.length; e++) for (let t = e + 1; t < r.length; t++) {
					let n = r[e], a = r[t];
					s ? (this.alike.push([n, a]), i = !0) : ([...o[n]].some((e) => e !== a && o[a].has(e)) || l(n) === l(a)) && (this.copies.push([n, a]), i = !0);
				}
				if (s && this.piles.push(r.slice()), !i || t.shared <= 0) continue;
				let c = new Set(r), u = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set(), g = (e) => {
					if (a(e)) {
						if (c.has(e.cu) && !c.has(e.cv)) return [e.cv, e.cu];
						if (c.has(e.cv) && !c.has(e.cu)) return [e.cu, e.cv];
					}
				};
				for (let t of e.edges) {
					let e = g(t);
					if (!e) continue;
					let n = u.get(e[0]) ?? /* @__PURE__ */ new Set();
					n.add(e[1]), u.set(e[0], n), t.kind === 0 && t.cu === e[0] && p.add(e[0]);
				}
				for (let t = 0; t < e.edges.length; t++) {
					let n = g(e.edges[t]);
					if (!n || p.has(n[0])) continue;
					let [r] = n, i = u.get(r);
					if (i.size < 2) continue;
					let a = h.find((e) => e.box === r);
					a || (a = {
						box: r,
						users: [...i].sort((e, t) => e - t),
						lines: []
					}, h.push(a)), a.users.includes(n[1]) && a.lines.push(t);
				}
			}
			h.sort((e, t) => t.lines.length - e.lines.length || e.box - t.box);
			for (let e of h.slice(0, t.sharedTries)) {
				this.sharedBoxes.push({
					box: e.box,
					users: e.users
				}), this.isShared[e.box] = this.sharedBoxes.length;
				for (let t of e.lines) this.sharedLine[t] = this.sharedBoxes.length;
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
		this.hasAnyPin = i, this.ordBuf = new Int32Array(Math.max(1, e.edges.length)), this.minxBuf = new Float64Array(Math.max(1, e.edges.length)), this.verifyCaches = n?.verifyCaches === !0, this.intGapY = n?.intGapY !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowY) && Number.isInteger(t.gapPeerY);
		let a = Math.min(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX), o = Math.max(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX);
		this.fastX = n?.fastX !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowX) && Number.isInteger(t.gapPeerX) && a >= 0 && $ + a >= o, this.yDirty = new Uint8Array(r).fill(1), this.yH = new Float64Array(r), this.yRel = new Float64Array(r), this.yOrdBuf = new Int32Array(r), this.xDirty = new Uint8Array(r).fill(1), this.xW = new Float64Array(r), this.xRel = new Float64Array(r), this.xHasIn = new Uint8Array(r), this.xEdgeH = Array(r).fill(void 0), this.xEdgeL = Array(r).fill(void 0);
		let s = 2 * r;
		this.vOwner = new Int32Array(s), this.vStart = new Int32Array(s), this.vEnd = new Int32Array(s);
		for (let t = 0; t < r; t++) e.isGroup[t] ? (this.vOwner[2 * t] = t, t > 0 && (this.vOwner[2 * t + 1] = e.parent[t])) : this.vOwner[2 * t] = e.parent[t];
		this.listBuf = new Int32Array(r), this.boxSt = new Int32Array(r);
		let c = Math.max(1, e.edges.length);
		this.sweepTurnMark = new Int32Array(c), this.flowBuf = new Int32Array(c), this.tripBuf = new Int32Array(c), this.stillBuf = new Int32Array(c), this.rxX = new Float64Array(s), this.rxMark = new Int32Array(s), this.rxSt = new Int32Array(s), this.rxInSt = new Int32Array(s), this.rxExtraHead = new Int32Array(s), this.rxExtraMark = new Int32Array(s);
		let l = this.columns.reduce((e, t) => e + t.vars.length, 0);
		this.rxExtraTo = new Int32Array(c + l), this.rxExtraLen = new Float64Array(c + l), this.rxExtraNext = new Int32Array(c + l), this.nodesBuf = new Int32Array(r), this.byYId = new Int32Array(r), this.byYTop = new Float64Array(r), this.byYLeft = new Float64Array(r), this.byXId = new Int32Array(r), this.byXLeft = new Float64Array(r), this.byXTop = new Float64Array(r), this.nodeYLo = new Int32Array(r), this.nodeYHi = new Int32Array(r), this.nodeXLo = new Int32Array(r), this.nodeXHi = new Int32Array(r), this.touchedBuf = new Int32Array(r), this.segAy = new Float64Array(c), this.segBy = new Float64Array(c), this.segMaxX = new Float64Array(c), this.pMinX = new Float64Array(c), this.pMaxX = new Float64Array(c), this.pMinY = new Float64Array(c), this.pMaxY = new Float64Array(c), this.pAy = new Float64Array(c), this.pBy = new Float64Array(c), this.pDx = new Float64Array(c), this.pDy = new Float64Array(c), this.pC = new Float64Array(c), this.lastHit = new Int32Array(c), this.backBuf = new Int32Array(c), this.rootIso = new Uint8Array(r), this.piece = new Int32Array(r).fill(-1);
		{
			let t = e.kids[0], n = _r(r, e.parent, e.edges, e.twinPairs), i = /* @__PURE__ */ new Map();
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
		let l = e === 0 ? 0 : Ur, u = this.xW, d = this.vStart, f = this.vEnd, p = 2 * e, m = p + 1;
		if (c === 0) {
			let t = e === 0 ? 0 : on.width + 2 * Ur;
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
		if (this.columns.length > 0 && this.prm.likeOff <= 0 && (l = ++this.rxExtraStamp, u = this.tieColumns(e, o, l), u < 0)) {
			for (let e = 1; e < t; e++) {
				let t = a[e], n = o[2 * i[t]] + c[t];
				o[2 * t] = n, r[t] && (o[2 * t + 1] = n + s[t]);
			}
			o[2 * e + 1] = s[e], l = ++this.rxExtraStamp, u = 0;
		}
		let d = ++this.sweepStamp, f = !1, p = this.sweepTurnMark, m = n.rulesEdges[e], h = n.eU, g = n.eV, _ = n.eCu, v = n.eCv, y = n.eLca, b = n.eKind, x = this.memb, S = this.membId, C = this.pp, w = this.pm, T = this.layered, E = this.orient, D = this.bandOf, O = this.rowTail, k = this.rowHead, A = this.prm.useShared, j = this.sharedLine, M = this.prm.staticRule, N = this.flowBuf, P = this.tripBuf, F = this.stillBuf, I = n.eWork, L = this.prm.ahead > 0, R = $ + this.prm.gapFlowX, z = 0, ee = 0, B = 0, te = !1, ne = this.allListed;
		for (let e = 0; e < m.length; e++) {
			let t = m[e], n = _[t], r = v[t];
			if (C[n] < C[r] ? w[n] < w[r] : w[r] < w[n]) continue;
			let i = h[t], a = g[t];
			if (!ne && (x[i] !== S || x[a] !== S)) continue;
			let s = y[t];
			if (T[s] && E[s] >= 2 && D[r] > D[n]) D[r] === D[n] + 1 && O[n] === 1 && k[r] === 1 && (p[t] = d, f = !0);
			else if (!(A > 0 && j[t] === A)) {
				let e = b[t];
				if (e === 0) {
					let e = o[2 * i];
					L && I[t] === 0 ? P[ee++] = t : (N[z++] = t, L && C[r] < C[n] && (e += R)), o[2 * a] < e && (te = !0);
				} else if (e !== 1 && M > 0) {
					F[B++] = t;
					let e = o[2 * i];
					L && I[t] === 1 && C[r] < C[n] && (e += R), o[2 * a] < e && (te = !0);
				}
			}
		}
		if (this.curHasSweepTurn = f, !te) return o;
		for (let e = 0; e < ee; e++) N[z++] = P[e];
		for (let e = 0; e < B; e++) N[z++] = F[e];
		let re = this.xEdgeH, ie = this.xEdgeL, ae = this.vOwner, oe = this.vStart, se = this.vEnd, ce = 2 * e + 1, le = this.rxMark, V = this.rxSt, ue = this.rxInSt, de = this.rxExtraHead, H = this.rxExtraMark, fe = this.rxExtraTo, pe = this.rxExtraLen, U = this.rxExtraNext;
		l === 0 && (l = ++this.rxExtraStamp);
		let W = this.rxReachStamp, G = this.rxRaiseStamp;
		for (let e = 0; e < z; e++) {
			let t = N[e], n = 2 * h[t], r = 2 * g[t], i = o[n], a = o[r], s = L && I[t] === 1 && C[v[t]] < C[_[t]] ? R : 0;
			if (a <= i) {
				W++;
				let e = 0;
				V[e++] = r, le[r] = W;
				let t = !1;
				for (; e > 0;) {
					let r = V[--e];
					if (r !== ce) {
						let a = oe[r], s = se[r];
						if (a < s) {
							let c = re[ae[r]];
							for (let r = a; r < s; r++) {
								let a = c[r];
								if (a === n) {
									t = !0;
									break;
								}
								le[a] !== W && (le[a] = W, o[a] <= i && (V[e++] = a));
							}
							if (t) break;
						}
					}
					if (H[r] === l) {
						for (let a = de[r]; a !== -1; a = U[a]) {
							let r = fe[a];
							if (r === n) {
								t = !0;
								break;
							}
							le[r] !== W && (le[r] = W, o[r] <= i && (V[e++] = r));
						}
						if (t) break;
					}
				}
				if (t) continue;
			}
			let c = u++;
			if (fe[c] = r, pe[c] = s, U[c] = H[n] === l ? de[n] : -1, H[n] = l, de[n] = c, a < i + s) {
				o[r] = i + s, G++;
				let e = 0;
				for (V[e++] = r, ue[r] = G; e > 0;) {
					let t = V[--e];
					ue[t] = 0;
					let n = o[t];
					if (t !== ce) {
						let r = oe[t], i = se[t];
						if (r < i) {
							let a = ae[t], s = re[a], c = ie[a];
							for (let t = r; t < i; t++) {
								let r = s[t], i = n + c[t];
								o[r] < i && (o[r] = i, ue[r] !== G && (ue[r] = G, V[e++] = r));
							}
						}
					}
					if (H[t] === l) for (let r = de[t]; r !== -1; r = U[r]) {
						let t = fe[r], i = n + pe[r];
						o[t] < i && (o[t] = i, ue[t] !== G && (ue[t] = G, V[e++] = t));
					}
				}
			}
		}
		return this.rxReachStamp = W, this.rxRaiseStamp = G, o;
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
		let l = e === 0 ? 0 : Ur, u = e === 0 ? 0 : 18, d = this.yH;
		if (c === 0) {
			d[e] = e === 0 ? 0 : u + 2 * Ur + on.height, a[e] = 0;
			return;
		}
		let f = this.yRel, p = t.loop, m = l + u;
		for (let e = 0; e < c; e++) {
			let t = o[e];
			f[t] = m + p[t];
		}
		let h = this.layered[e] !== 0, g = this.orient[e], _ = this.prm.tightRows, v = this.prm.gapFlowY, y = this.prm.gapPeerY, b = this.prm.gapBox, x = this.prm.gapLinked, S = this.bandOf, C = this.pm, w = t.n, T = t.boxLinked, E = t.linked, D = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = f[t] + (n ? d[t] : Q), a = r + l;
			a > D && (D = a);
			let s = C[t];
			for (let a = e + 1; a < c; a++) {
				let e = o[a];
				if (s < C[e]) continue;
				let c;
				c = n || i[e] ? T.has(t < e ? t * w + e : e * w + t) ? x : b : h ? g === 1 || S[t] !== S[e] ? v : y : _ === 0 || E.has(t < e ? t * w + e : e * w + t) ? v : y;
				let l = r + c + p[e];
				l > f[e] && (f[e] = l);
			}
		}
		d[e] = D, a[e] = 0;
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
		let u = e === 0 ? 0 : this.m.minW[e];
		if (l - c < u) {
			let e = s - (a.length > 0 ? Kr : 0);
			if (a.length > 0 && l < e && (l = Math.min(e, c + u)), l - c < u && i.length > 0) {
				let e = o + Kr;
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
	flatten(e) {
		if (!this.layered[e] || this.rowsOfGroups[e] || this.orient[e] > 1 || this.hasInnerFlow[e]) return;
		let t = this.ranks[e];
		t.length < 2 || (this.ranks[e] = [t.flat()], this.setLayered(e));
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
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? Hr : X : this.pm[t] < this.pm[e] ? qr : Vr;
	}
	unstacked() {
		if (this.alike.length === 0) return 0;
		let e = new Set(this.boxesOf(0)), t = 0;
		for (let [n, r] of this.alike) e.has(n) && e.has(r) && this.rel(n, r) !== X && t++;
		return t + this.crossed((t) => e.has(t));
	}
	inOrder(e, t) {
		let n = -1;
		for (let r of e) if (t(r)) {
			if (n >= 0 && this.rel(n, r) !== X) return !1;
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
					e === Hr ? t = !0 : e === qr && (o = !0);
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
			if (i.every((e) => this.rel(e, t) === X)) continue;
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
		if (n === 1) r = Br(t);
		else {
			let e = Rr(t, n);
			if (e.length > 1) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let e of n) for (let n of e) this.bandOf[n] = t;
				for (let e of n[0]) this.rowHead[e] = 1;
				for (let e of n[n.length - 1]) this.rowTail[e] = 1;
			}
			r = zr(e);
		}
		let i = this.isoOf[e];
		this.P[e] = i ? [...r.P, ...i] : r.P, this.M[e] = i ? [...i, ...r.M] : r.M, this.reindex(e);
	}
	gapX(e, t, n) {
		let r = this.m;
		if (r.isGroup[t] || r.isGroup[n]) return r.boxLinked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapLinked : this.prm.gapBox;
		let i = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
		if (r.labelNeed.size === 0 || !this.withLabels) return i;
		let a = r.labelNeed.get(t < n ? t * r.n + n : n * r.n + t);
		return a !== void 0 && a > i ? a : i;
	}
	usePiece(e) {
		for (let t of this.m.kids[0]) {
			let n = this.piece[t] === e;
			this.rootIso[t] = +!n, this.setActive(t, +!!n);
		}
		this.dirtyYGroup(0);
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
		return r.isGroup[t] || r.isGroup[n] ? r.boxLinked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapLinked : this.prm.gapBox : this.layered[e] ? this.orient[e] === 1 || this.bandOf[t] !== this.bandOf[n] ? this.prm.gapFlowY : this.prm.gapPeerY : this.prm.tightRows === 0 || r.linked.has(t < n ? t * r.n + n : n * r.n + t) ? this.prm.gapFlowY : this.prm.gapPeerY;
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
			let e = r === 0 ? 0 : Ur, i = [];
			for (let e of n.kids[r]) this.active[e] && i.push(e);
			let o = r === 0 ? 0 : Math.max(this.withLabels ? n.minW[r] : 0, i.length === 0 ? on.width + 2 * Ur : 0), s = this.withLabels && this.hasPin(r, 0) ? Kr : 0, c = this.withLabels && this.hasPin(r, 1) ? Kr : 0, l = !!(this.withLabels && t?.has(r)), u = -1, d = -1;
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
					let o = i === 2 ? n.titleEnd[r] + Wr - Gr : 0, f = Math.max(Gr, Gr + o), p = s + f - $ / 2;
					p > e && a(2 * r, 2 * t, p);
					let m = c + Gr + $ / 2;
					m > $ + e && a(2 * t, 2 * r + 1, m), l && (u >= 0 && a(2 * u, 2 * t, f), d >= 0 && a(2 * t, 2 * d, Gr));
				}
			}
			for (let e = 0; e < i.length; e++) for (let t = e + 1; t < i.length; t++) {
				let o = i[e], s = i[t], c = this.rel(o, s);
				c === Hr ? n.isGroup[o] ? a(2 * o + 1, 2 * s, this.gapX(r, o, s)) : a(2 * o, 2 * s, $ + this.gapX(r, o, s)) : c === qr && (n.isGroup[s] ? a(2 * s + 1, 2 * o, this.gapX(r, o, s)) : a(2 * s, 2 * o, $ + this.gapX(r, o, s)));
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
			let e = i === 0 ? 0 : Ur, a = 18;
			if (i === 0) a = 0;
			else if (this.withLabels) {
				let { l: e, r: o } = this.renderedSpanX(i, t, n), s = o - e;
				if (a = ln(r.labels[i], s, r.hasIcon[i] === 1), r.inLike[i] && this.peers.has(i)) {
					let e = /* @__PURE__ */ new Set([i]), t = [i];
					for (let n = 0; n < t.length; n++) for (let i of this.peers.get(t[n]) ?? []) {
						if (!i.written || e.has(i.box) || !this.has(i.box)) continue;
						e.add(i.box), t.push(i.box);
						let n = ln(r.labels[i.box], s, r.hasIcon[i.box] === 1);
						n > a && (a = n);
					}
				}
			}
			let s = [];
			for (let e of r.kids[i]) this.active[e] && s.push(e);
			let c = i === 0 ? 0 : s.length === 0 ? a + 2 * Ur + on.height : 0;
			o(2 * i, 2 * i + 1, c, 0, 1);
			for (let t of s) o(2 * i, 2 * t, e + a + r.loop[t], 1), r.isGroup[t] ? o(2 * t + 1, 2 * i + 1, e) : o(2 * t, 2 * i + 1, Q + e);
			for (let e = 0; e < s.length; e++) for (let t = e + 1; t < s.length; t++) {
				let n = s[e], a = s[t], c = this.rel(n, a);
				if (c === X) {
					let e = this.gapY(i, n, a) + r.loop[a];
					r.isGroup[n] ? o(2 * n + 1, 2 * a, e) : o(2 * n, 2 * a, Q + e);
				} else if (c === Vr) {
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
			if (r !== X && r !== Vr) continue;
			if (this.withLabels) {
				let e = r === X ? n.v : n.u, t = r === X ? n.cv : n.cu;
				for (let n = t === e ? 0 : i.parent[e]; n > 0; n = i.parent[n]) {
					let r = i.titleEnd[n] + 10 - $ / 2 + (this.hasPin(n, 0) ? Kr : 0);
					if (r > Ur) {
						s(2 * n, 2 * e, r);
						for (let [t, i] of this.alikePairs(n, e)) s(2 * t, 2 * i, r);
					}
					if (n === t) break;
				}
			}
			let a = n.lca;
			this.layered[a] && this.orient[a] >= 2 && this.bandOf[n.cv] > this.bandOf[n.cu] ? this.isTurn(t) && (this.sweepTurnMark[t] = f, p = !0) : this.prm.useShared > 0 && this.sharedLine[t] === this.prm.useShared || (n.kind === 0 ? (d && !n.work ? l : c).push(t) : n.kind !== 1 && this.prm.staticRule > 0 && u.push(t));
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
		let S = !this.withLabels && this.columns.length > 0 && this.prm.likeOff <= 0 && this.liveColumns((e) => this.has(e));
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
				let l = d && n.work && this.rel(n.cu, n.cv) === Vr ? $ + this.prm.gapFlowX : 0;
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
				if (this.pendingSortY) Pr(this.byYId, e, n), this.indexByY(e);
				else if (this.pendingSortX) {
					let n = this.byYId, r = this.byYLeft;
					for (let i = 0; i < e; i++) r[i] = t[n[i]];
				}
				if (this.pendingSortX) Pr(this.byXId, e, t), this.indexByX(e);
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
		if (c) Pr(o, e, r), Pr(s, e, n);
		else {
			for (let t = 0; t < e; t++) {
				let e = i[t];
				o[t] = e, s[t] = e;
			}
			this.nNodes = e, Lr(o, e, r), Lr(s, e, n);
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
	directionCost(e, t, n, r) {
		let i = t < -8;
		if (!i && r !== Vr) return 0;
		let { m: a, prm: o } = this, s = $ + o.gapFlowX, c = Q + o.gapFlowY, l = a.eKind[e];
		if (o.ahead > 0 && l !== 3) {
			if (a.eWork[e] === 0) return 0;
			if (i || t < s / 2) return this.astrayCost(l, i ? -t / s : Math.abs(n) / c);
		}
		let u = 0;
		return i && (u += o.leftFix + o.leftPer * -t / s), r === Vr && (u += o.upFix + o.upPer * Math.abs(n) / c), l === 0 ? u : o.staticDir * u;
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
		let n = this.m, r = this.prm, i = $ + r.gapFlowX, a = Q + r.gapFlowY, o = 0, s = this.segAy, c = this.segBy, l = this.minxBuf, u = this.segMaxX, d = s.length, f = 0, p = this.touchedBuf, m = 0, h = this.axisBuf, g = n.eU, _ = n.eV, v = n.eCu, y = n.eCv, b = n.eKind, x = n.eMain, S = n.eWork, C = r.ahead > 0, w = n.eBack, T = r.round > 0 && n.hasBack, E = this.backBuf, D = 0, O = n.eW, k = n.subtreeEdges[e], A = n.subtreeEdgeMask[e], j = this.allListed, M = this.gx, N = this.gr, P = this.gy, F = this.gb, I = this.memb, L = this.membId, R = this.pp, z = this.pm, ee = this.pinSide, B = r.mountTurn, te = B > 0 && this.hasAnyPin, ne = this.sweepTurnMark, re = this.sweepStamp, ie = this.curHasSweepTurn, ae = this.lastCostValid && this.lastCostS === e && !ie, oe = this.fastX && this.intGapY, se = this.lastHit, ce = r.useShared, le = this.sharedLine, V = r.mu, ue = r.block, de = r.main, H = r.sweepLen, fe = t < 1e400 && this.lastSolveFast, pe = t + Math.max(1e-5, t * 1e-11), U = 0;
		if (fe) {
			let n = 0;
			if (this.listLen > 1) {
				n = (N[e] - M[e]) * (F[e] - P[e]) - this.listNodes * ($ * Q);
				let t = this.emptyBuf;
				for (let e = 0; e < this.nEmpty; e++) {
					let r = t[e];
					n -= (N[r] - M[r]) * (F[r] - P[r]);
				}
			}
			U += r.dead * n / (i * a);
			let o = N[e] - M[e], s = F[e] - P[e];
			if (U += r.area * (o / i + V * s / a), e === 0 && (s > 0 && o > 2400 && o / s > r.wide && (U += r.strip * (o / s - r.wide)), o > 0 && s > 1800 && s / o > r.tall && (U += r.strip * 3 * (s / o - r.tall))), r.likeOff <= 0) for (let [e, t] of this.alike) this.has(e) && this.has(t) && (this.rel(e, t) === X ? r.likeStack > 0 && (U += Math.abs(M[e] - M[t]) / i) : U += r.likeStack);
			if (r.usePeers > 0) for (let [e, t] of this.copies) this.has(e) && this.has(t) && this.rel(e, t) !== X && (U += r.peerCost);
			if (U > pe) return this.cut(e, t);
			if (!ae) {
				let n = U;
				for (let o = 0; o < k.length; o++) {
					let s = k[o], c = A[o], l = g[s], u = _[s];
					if (c === 19) {
						if (!j && (I[l] !== L || I[u] !== L)) continue;
						let e = b[s], t = M[u] - M[l], r = P[u] - P[l], o = ie && ne[s] === re;
						if (n += O[s] * ((o ? H : 1) * Math.abs(t) / i + V * Math.abs(r) / a), e !== 1) {
							let i = v[s], a = y[s], c = R[i] < R[a] ? z[i] < z[a] ? Hr : X : z[a] < z[i] ? qr : Vr;
							e === 0 && x[s] && c === X && (n += de), !o && !(ce > 0 && le[s] === ce) && (n += this.directionCost(s, t, r, c));
						}
					} else {
						let t = !!(c & 1), o = !!(c & 2);
						if (!j && (t && I[l] !== L || o && I[u] !== L)) continue;
						let d = b[s], f = !!(c & 4), p = !!(c & 8);
						if (!t) {
							d === 0 && !p && (n += r.hint * O[s] * (M[u] / i));
							continue;
						}
						if (!o) {
							d === 0 && !f && (n += r.hint * O[s] * ((N[e] - M[l] - $) / i));
							continue;
						}
						let m = f ? (M[l] + N[l]) / 2 : M[l] + $ / 2, h = f ? (P[l] + F[l]) / 2 : P[l] + Z, g = p ? (M[u] + N[u]) / 2 : M[u] + $ / 2, _ = p ? (P[u] + F[u]) / 2 : P[u] + Z, v = ie && ne[s] === re;
						n += O[s] * ((v ? H : 1) * Math.abs(g - m) / i + V * Math.abs(_ - h) / a);
					}
					if (n > pe) return this.cut(e, t);
				}
			}
		}
		ae || this.ensureNodeIndex();
		for (let n = 0; n < k.length; n++) {
			let W = k[n], G = A[n], K = g[W], q = _[W];
			if (G === 19) {
				if (!j && (I[K] !== L || I[q] !== L)) continue;
				let r = b[W], g = v[W], _ = y[W], S = -1;
				if (te) {
					let e = ee[K], t = ee[q];
					if (e >= 0 || t >= 0) {
						S = R[g] < R[_] ? z[g] < z[_] ? Hr : X : z[_] < z[g] ? qr : Vr;
						let n = S === Hr ? 0 : S === qr ? 1 : S === X ? 2 : 3;
						if (e >= 0 && g !== K) {
							let t = n ^ 1;
							o += e === t ? 0 : (e ^ 1) === t ? 4 * B : B;
						}
						t >= 0 && _ !== q && (o += t === n ? 0 : (t ^ 1) === n ? 4 * B : B);
					}
				}
				if (r !== 1 && (S < 0 && (S = R[g] < R[_] ? z[g] < z[_] ? Hr : X : z[_] < z[g] ? qr : Vr), r === 0)) {
					let e = +(S === X || S === Vr), t = 4 * g;
					h[t] === 0 && h[t + 1] === 0 && h[t + 2] === 0 && h[t + 3] === 0 && (p[m++] = g), h[t + 2 + e] = 1;
					let n = 4 * _;
					h[n] === 0 && h[n + 1] === 0 && h[n + 2] === 0 && h[n + 3] === 0 && (p[m++] = _), h[n + e] = 1, x[W] && S === X && (o += de);
				}
				let C = M[K] + $ / 2, k = P[K] + Z, A = M[q] + $ / 2, N = P[q] + Z, F = A - C, G = N - k, me = ie && ne[W] === re;
				if (o += O[W] * ((me ? H : 1) * Math.abs(F) / i + V * Math.abs(G) / a), !me && T && w[W] === 1) E[D++] = W;
				else if (!me) {
					let r;
					if (ae ? r = se[n] : (r = oe ? this.blockedFast(K, q, C, k, A, N) : this.blocked(K, q, C, k, A, N), se[n] = r), r > 0 && (o += ue * (1 + .25 * (r - 1)), fe && o + U > pe)) {
						for (let e = 0; e < m; e++) {
							let t = 4 * p[e];
							h[t] = 0, h[t + 1] = 0, h[t + 2] = 0, h[t + 3] = 0;
						}
						return this.cut(e, t);
					}
					!ae && f < d && (C <= A ? (l[f] = C, s[f] = k, u[f] = A, c[f] = N) : (l[f] = A, s[f] = N, u[f] = C, c[f] = k), f++);
				}
				r !== 1 && !me && !(ce > 0 && le[W] === ce) && (o += this.directionCost(W, F, G, S));
				continue;
			}
			let me = !!(G & 1), he = !!(G & 2);
			if (!j && (me && I[K] !== L || he && I[q] !== L)) continue;
			let ge = b[W], J, _e, ve, ye;
			if ((G & 19) == 19) {
				let e = v[W], t = y[W], n = -1;
				if (te) {
					let r = ee[K], i = ee[q];
					if (r >= 0 || i >= 0) {
						n = R[e] < R[t] ? z[e] < z[t] ? Hr : X : z[t] < z[e] ? qr : Vr;
						let a = n === Hr ? 0 : n === qr ? 1 : n === X ? 2 : 3;
						if (r >= 0 && e !== K) {
							let e = a ^ 1;
							o += r === e ? 0 : (r ^ 1) === e ? 4 * B : B;
						}
						i >= 0 && t !== q && (o += i === a ? 0 : (i ^ 1) === a ? 4 * B : B);
					}
				}
				if (ge !== 1 && (n < 0 && (n = R[e] < R[t] ? z[e] < z[t] ? Hr : X : z[t] < z[e] ? qr : Vr), ge === 0)) {
					let r = +(n === X || n === Vr), i = 4 * e;
					h[i] === 0 && h[i + 1] === 0 && h[i + 2] === 0 && h[i + 3] === 0 && (p[m++] = e), h[i + 2 + r] = 1;
					let a = 4 * t;
					h[a] === 0 && h[a + 1] === 0 && h[a + 2] === 0 && h[a + 3] === 0 && (p[m++] = t), h[a + r] = 1, x[W] && n === X && (o += de);
				}
			}
			let be = !!(G & 4), xe = !!(G & 8);
			if (me) J = be ? (M[K] + N[K]) / 2 : M[K] + $ / 2, _e = be ? (P[K] + F[K]) / 2 : P[K] + Z;
			else {
				ge === 0 && !xe && (o += r.hint * O[W] * (M[q] / i));
				continue;
			}
			if (he) ve = xe ? (M[q] + N[q]) / 2 : M[q] + $ / 2, ye = xe ? (P[q] + F[q]) / 2 : P[q] + Z;
			else {
				ge === 0 && !be && (o += r.hint * O[W] * ((N[e] - M[K] - $) / i));
				continue;
			}
			let Se = ve - J, Ce = ye - _e;
			if (C && ge === 0 && S[W] === 1 && G & 16 && !(ce > 0 && le[W] === ce) && !this.isTurn(W)) {
				let e = N[q] <= M[K] + 1, t = F[q] <= P[K] + 1;
				e ? o += this.astrayCost(ge, -Se / i) : t && M[q] < N[K] - 1 && (o += this.astrayCost(ge, -Ce / a));
			}
			let we = ie && ne[W] === re;
			o += O[W] * ((we ? H : 1) * Math.abs(Se) / i + V * Math.abs(Ce) / a);
		}
		for (let e = 0; e < m; e++) {
			let t = 4 * p[e], n = h[t], i = h[t + 1], a = h[t + 2], s = h[t + 3];
			o += r.mix * (n * s + i * a + a * s + n * i), h[t] = 0, h[t + 1] = 0, h[t + 2] = 0, h[t + 3] = 0;
		}
		if (fe && o + U > pe) return this.cut(e, t);
		if (ae) r.cross > 0 && this.lastCrossings > 0 && (o += r.cross * this.lastCrossings);
		else if (r.cross > 0 && f > 1) {
			let n = this.ordBuf;
			if (f === this.lastSegN && e === this.lastSegS) Fr(n, f, l, 4 * f) || Ir(n, 0, f - 1, l);
			else {
				for (let e = 0; e < f; e++) n[e] = e;
				Lr(n, f, l), this.lastSegS = e, this.lastSegN = f;
			}
			let i = this.pMinX, a = this.pMaxX, d = this.pMinY, p = this.pMaxY, m = this.pAy, h = this.pBy, g = this.pDx, _ = this.pDy, v = this.pC;
			for (let e = 0; e < f; e++) {
				let t = n[e], r = l[t], o = u[t], f = s[t], y = c[t], b = o - r, x = y - f;
				i[e] = r, a[e] = o, d[e] = Math.min(f, y), p[e] = Math.max(f, y), m[e] = f, h[e] = y, g[e] = b, _[e] = x, v[e] = x * r - b * f;
			}
			let y = 0, b = this.fastX && this.intGapY && N[e] < 1e7 && F[e] < 1e7;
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
					if (fe && o + r.cross * y + U > pe) return this.cut(e, t);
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
		D > 0 && (ae || (this.lastRound = this.roundabout(D, f)), o += this.lastRound);
		for (let [e, t] of this.alike) {
			if (r.likeOff > 0) break;
			this.has(e) && this.has(t) && (this.rel(e, t) === X ? r.likeStack > 0 && (o += Math.abs(this.gx[e] - this.gx[t]) / i) : o += r.likeStack);
		}
		this.pilePairs.length > 0 && r.likeOff <= 0 && r.likeStack > 0 && (o += r.likeStack * this.crossed((e) => this.has(e)));
		let W = r.useShared > 0 ? this.sharedBoxes[r.useShared - 1] : void 0;
		if (W && this.has(W.box)) {
			let e = !1;
			for (let t of W.users) {
				if (e || !this.has(t)) continue;
				let n = this.rel(t, W.box);
				if (n === X || n === Hr) for (let r of W.users) r !== t && this.has(r) && this.rel(W.box, r) === n && (e = !0);
			}
			e || (o += r.shared);
		}
		if (r.usePeers > 0) for (let [e, t] of this.copies) this.has(e) && this.has(t) && this.rel(e, t) !== X && (o += r.peerCost);
		if (this.lastSolveFast) {
			let t = 0;
			if (this.listLen > 1) {
				t = (N[e] - M[e]) * (F[e] - P[e]) - this.listNodes * ($ * Q);
				let n = this.emptyBuf;
				for (let e = 0; e < this.nEmpty; e++) {
					let r = n[e];
					t -= (N[r] - M[r]) * (F[r] - P[r]);
				}
			}
			if (this.verifyCaches && t !== this.deadRoom(e)) throw Error(`the unused room of ${n.ids[e]} is ${t}, box by box ${this.deadRoom(e)}`);
			o += r.dead * t / (i * a);
		} else o += r.dead * this.deadRoom(e) / (i * a);
		if (o += r.area * ((N[e] - M[e]) / i + r.mu * (F[e] - P[e]) / a), e === 0) {
			let e = N[0] - M[0], t = F[0] - P[0];
			t > 0 && e > 2400 && e / t > r.wide && (o += r.strip * (e / t - r.wide)), e > 0 && t > 1800 && t / e > r.tall && (o += r.strip * 3 * (t / e - r.tall));
		}
		return this.lastSolveFast && !ie ? (this.lastCostValid = !0, this.lastCostS = e) : this.lastCostValid = !1, o;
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
		for (let r = 1; r <= Math.min(a, 12); r++) {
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
		if (!e || t.likeOff > 0 || t.likeStack <= 0) return 0;
		let n = this.m.parent, r = (t) => e.has(n[t]), i = 0;
		for (let [e, t] of this.alike) r(e) && this.rel(e, t) !== X && i++;
		return t.likeStack * (i + this.crossed(r));
	}
	mayTurn(e) {
		return this.m.kids[e].length <= 1 ? !1 : this.prm.chainRows === 0 || !this.hasInnerFlow[e];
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
	fitOrder(e) {
		let t = this.m, n = this.orient[e];
		if (!this.layered[e] || this.rowsOfGroups[e] || n > 1) return;
		let r = this.ranks[e];
		if (r.every((e) => e.length < 2)) return;
		let i = (e) => n === 0 ? t.isGroup[e] ? (this.gy[e] + this.gb[e]) / 2 : this.gy[e] + Z : t.isGroup[e] ? (this.gx[e] + this.gr[e]) / 2 : this.gx[e] + $ / 2, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
		for (let n of t.edges) {
			let r = t.parent[n.u] === e ? n.u : t.parent[n.v] === e ? n.v : -1, s = r === n.u ? n.v : n.u;
			r < 0 || this.inside(s, e) || (a.set(r, (a.get(r) ?? 0) + i(s)), o.set(r, (o.get(r) ?? 0) + 1));
		}
		let s = (e) => o.has(e) ? a.get(e) / o.get(e) : i(e), c = r.map((e) => {
			let t = e.map((e, t) => ({
				k: e,
				i: t,
				at: s(e)
			}));
			return t.sort((e, t) => e.at - t.at || e.i - t.i), t.map((e) => e.k);
		});
		if (!c.every((e, t) => e.every((e, n) => e === r[t][n]))) return this.ranks[e] = c, this.setLayered(e), r;
	}
	tryPlaces(e, t, n, r, i = !1, a = -1, o = -1, s = -2, c) {
		let l = this.P[e], u = this.M[e], d = l.length < this.prm.fullSearchKids, f = this.candidates(e, t, l, d), p = this.candidates(e, t, u, d);
		this.setActive(t, 1);
		for (let d of this.variants(t)) {
			this.setVariant(t, d);
			let m = a >= 0 && (d < 0 || d === s);
			for (let s of f) {
				l.splice(s, 0, t);
				let f = m && s === a;
				for (let a of p) {
					if (f && a === o) continue;
					u.splice(a, 0, t), this.reindex(e);
					let l = c ? c() : 1e400, p = this.evaluate(n, l), m, h = i ? this.fitOrder(t) : void 0;
					if (h) {
						let e = this.evaluate(n, Math.min(l, p));
						e < p - 1e-9 && (p = e, m = this.ranks[t]), this.ranks[t] = h, this.setLayered(t);
					}
					r(p, s, a, d, m), u.splice(a, 1);
				}
				l.splice(s, 1);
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
		this.dirtyYGroup(e);
		let a = [{
			P: [],
			M: [],
			orient: [],
			cost: 0,
			sig: ""
		}];
		for (let t of r) {
			let n = [];
			for (let r of a) {
				this.P[e] = [...r.P], this.M[e] = [...r.M];
				for (let [e, t] of r.orient) this.setVariant(e, t);
				let i = [];
				this.tryPlaces(e, t, e, (t, n, r, a) => {
					let o = "";
					for (let t of this.P[e]) o += `${t}:${this.gx[t]},${this.gy[t]},${this.gr[t]},${this.gb[t]};`;
					i.push({
						cost: t,
						i: n,
						j: r,
						v: a,
						sig: o
					});
				}), i.sort((e, t) => e.cost - t.cost);
				let a = /* @__PURE__ */ new Set();
				for (let e of i) {
					if (a.has(e.sig)) continue;
					if (a.add(e.sig), a.size > this.prm.beam) break;
					let i = [...r.P], o = [...r.M];
					i.splice(e.i, 0, t), o.splice(e.j, 0, t), n.push({
						P: i,
						M: o,
						orient: e.v < 0 ? r.orient : [...r.orient, [t, e.v]],
						cost: e.cost,
						sig: e.sig
					});
				}
			}
			n.sort((e, t) => e.cost - t.cost);
			{
				let e = /* @__PURE__ */ new Set();
				a = [];
				for (let t of n) if (!e.has(t.sig) && (e.add(t.sig), a.push(t), a.length >= this.prm.beam)) break;
			}
		}
		let o = a[0];
		for (let [e, t] of o.orient) this.setVariant(e, t);
		let s = [], c = !1, l = 0, u = [];
		if (r.length > 2) {
			s = this.stagesOf(e, r);
			let t = (t) => {
				this.P[e] = [...t.P], this.M[e] = [...t.M], this.reindex(e);
				let n = this.evaluate(e);
				n < o.cost - 1e-6 && (o.cost = n, o.P = t.P, o.M = t.M);
			};
			if (this.prm.staged > 0 && s.length >= 2 && s.length < r.length && (t(zr([s])), t(Br(s))), s.length >= 2 && s.length === r.length) {
				this.P[e] = [...o.P], this.M[e] = [...o.M], this.reindex(e), this.solve(e);
				let t = this.over(e);
				if (t > 1 + 1e-6 && this.lines++, this.prm.fold > 0 && t > 1 + 1e-6) {
					for (let e of r) this.variants(e).length > 1 && u.push([e, 0]);
					for (let [e, t] of u) this.setVariant(e, t);
					if (this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = s, this.isoOf[e] = i, this.orient[e] = 0, c = this.foldToFit(e, e, t, o.cost), l = this.orient[e], this.layered[e] = 0, this.rowsOfGroups[e] = 0, this.isoOf[e] = void 0, this.orient[e] = 0, !c) for (let [e, t] of o.orient) this.setVariant(e, t);
				}
			}
		}
		for (let e of n) this.setActive(e, 1);
		if (c) {
			for (let [e, t] of u) this.setVariant(e, t);
			this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = s, this.isoOf[e] = i, this.orient[e] = l, this.setLayered(e);
		} else this.P[e] = [...o.P, ...i], this.M[e] = [...i, ...o.M], this.reindex(e);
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
		if (c.every((e) => e.length === 1) && c.length * ($ + this.prm.gapFlowX) + 2 * Ur > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && c.every((e) => e.length === 1)) {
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
		let t = this.m, n = !1, r = this.evaluate(0);
		for (let i of [...this.P[e]]) {
			if (!t.connected[i] || i === this.held) continue;
			let a = this.P[e], o = this.M[e], s = a.indexOf(i), c = o.indexOf(i), l = this.layered[i] ? this.orient[i] : -1;
			a.splice(s, 1), o.splice(c, 1);
			let u = s, d = c, f = l, p = r - 1e-6, m = !1, h, g = this.prm.useShared > 0 && this.isShared[i] === this.prm.useShared;
			this.tryPlaces(e, i, 0, (e, t, n, r, i) => {
				e < p - 1e-9 && (p = e, u = t, d = n, f = r, h = i, m = !0);
			}, g, g ? -1 : s, g ? -1 : c, g ? -2 : l, () => p), this.setVariant(i, f), h && (this.ranks[i] = h, this.setLayered(i)), a.splice(u, 0, i), o.splice(d, 0, i), this.reindex(e), m && (r = p, n = !0);
		}
		return n;
	}
	foldIfTooLarge(e) {
		if (this.prm.fold <= 0 || this.layered[e] || this.held >= 0) return !1;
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
		let t = this.ranks[e], n = this.orient[e], r = this.variants(e), i = !1;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			if (t >= 0 && t !== n) {
				i = !0;
				break;
			}
		}
		let a = !1;
		for (let e = 0; e < t.length; e++) if (t[e].length >= 2) {
			a = !0;
			break;
		}
		if (!i && !a) return !1;
		let o = !1, s = this.evaluate(0);
		if (i) {
			let t = n;
			for (let i of r) {
				if (i < 0 || i === n) continue;
				this.orient[e] = i, this.setLayered(e);
				let r = this.evaluate(0, s);
				r < s - 1e-6 && (s = r, t = i);
			}
			this.orient[e] = t, this.setLayered(e), t !== n && (o = !0);
		}
		if (a) {
			if (this.prm.useShared > 0 && this.isShared[e] === this.prm.useShared && !this.hasInnerFlow[e]) return i && this.solve(0), this.fitOrder(e) && (o = !0), o;
			for (let n = 0; n < 2; n++) {
				let n = !1;
				for (let r of t) for (let t = 0; t + 1 < r.length; t++) {
					let i = r[t];
					r[t] = r[t + 1], r[t + 1] = i, this.setLayered(e);
					let a = this.evaluate(0, s);
					a < s - 1e-6 ? (s = a, n = !0, o = !0) : (r[t + 1] = r[t], r[t] = i, this.setLayered(e));
				}
				if (!n) break;
			}
		}
		return o;
	}
	improveAll(e = this.prm.rounds, t) {
		let n = this.m, r = [], i = [0];
		for (let e = 0; e < i.length; e++) {
			let a = i[e];
			this.kidsOf(a).length > 0 && this.arranges(a) && (!t || t.has(a)) && r.push(a);
			for (let e of this.kidsOf(a)) n.isGroup[e] && i.push(e);
		}
		for (let t = 0; t < e; t++) {
			let e = !1;
			for (let t of r) {
				let n = this.coreKids(t).length === 0 ? !1 : this.layered[t] ? this.improveLayered(t) : this.improveFree(t);
				this.improvePins(t) && (n = !0), this.foldIfTooLarge(t) && (n = !0), n && (e = !0);
			}
			if (!e) break;
		}
	}
	turnTowards(e, t) {
		let n = this.m, r = [];
		for (let i = t; i > 0 && i !== e; i = n.parent[i]) r.push(i);
		if (r.length === 0 || n.parent[r[r.length - 1]] !== e) return;
		r.reverse();
		let i = e;
		for (let e of r) {
			if (!this.arranges(i)) break;
			if (!this.layered[i]) {
				let t = this.P[i], n = this.M[i], r = t.indexOf(e), a = n.indexOf(e);
				if (r >= 0 && a >= 0) {
					let o = this.layered[e] ? this.orient[e] : -1, s = this.evaluate(0) - 1e-6, c = r, l = a, u = o;
					t.splice(r, 1), n.splice(a, 1), this.tryPlaces(i, e, 0, (e, t, n, r) => {
						e < s - 1e-9 && (s = e, c = t, l = n, u = r);
					}, !1, r, a, o, () => s), this.setVariant(e, u), t.splice(c, 0, e), n.splice(l, 0, e), this.reindex(i);
				}
			} else if (!this.rowsOfGroups[i]) {
				let t = this.ranks[i].find((t) => t.includes(e));
				if (t && t.length > 1) {
					let n = this.evaluate(0) - 1e-6, r = t.indexOf(e), a = r;
					t.splice(r, 1);
					for (let o = 0; o <= t.length; o++) {
						if (o === r) continue;
						t.splice(o, 0, e), this.setLayered(i);
						let s = this.evaluate(0, n);
						s < n - 1e-9 && (n = s, a = o), t.splice(o, 1);
					}
					t.splice(a, 0, e), this.setLayered(i);
				}
			}
			i = e;
		}
	}
	nodesIn(e) {
		let t = this.m;
		if (!t.isGroup[e]) return 1;
		let n = 0;
		for (let r = 1; r < t.n; r++) !t.isGroup[r] && !t.phantom[r] && this.inside(r, e) && n++;
		return n;
	}
	reachLines(e, t) {
		let n = this.m, r = this.prm, i = this.evaluate(0);
		this.improveAll(t);
		let a = this.evaluate(0), o = a < i - 1e-6, s = $ + r.gapFlowX, c = Q + r.gapFlowY, l = [], u = /* @__PURE__ */ new Map();
		for (let e of n.edges) {
			if (e.kind === 1 || e.cu === e.cv || this.layered[e.lca] || n.isGroup[e.u] || n.isGroup[e.v] || n.phantom[e.u] || n.phantom[e.v] || !this.has(e.u) || !this.has(e.v)) continue;
			let t = this.gx[e.v] - this.gx[e.u], i = this.gy[e.v] - this.gy[e.u], a = e.w * (Math.abs(t) / s + r.mu * Math.abs(i) / c);
			if (this.arranges(e.lca)) {
				l.push({
					a: e.cu,
					b: e.cv,
					u: e.u,
					v: e.v,
					g: e.lca,
					len: a
				});
				continue;
			}
			let o = u.get(e.lca);
			if (!o) {
				let { root: t, parts: n } = this.partsOf(e.lca);
				o = {
					root: t,
					back: new Map([...n].map(([e, t]) => [t, e]))
				}, u.set(e.lca, o);
			}
			let [d, f, p, m] = [
				e.cu,
				e.cv,
				e.u,
				e.v
			].map((e) => o.back.get(e) ?? -1);
			d < 0 || f < 0 || p < 0 || m < 0 || l.push({
				a: d,
				b: f,
				u: p,
				v: m,
				g: o.root,
				len: a
			});
		}
		l.sort((e, t) => t.len - e.len);
		let d = /* @__PURE__ */ new Set(), f = e;
		for (let e of l) {
			if (f <= 0) break;
			let r = e.g, i = this.nodesIn(e.a) < this.nodesIn(e.b) ? e.a : e.b, s = i === e.a ? e.b : e.a;
			if (d.has(i * n.n + s)) continue;
			d.add(i * n.n + s);
			let c = this.P[r], l = this.M[r], u = c.indexOf(i), p = l.indexOf(i);
			if (u < 0 || p < 0) continue;
			f--;
			let m = this.layered[i] ? this.orient[i] : -1;
			c.splice(u, 1), l.splice(p, 1);
			let h = [];
			this.tryPlaces(r, i, 0, (e, t, n, r) => {
				let a = this.rel(i, s), o = h[a];
				(!o || e < o.cost) && (h[a] = {
					i: t,
					j: n,
					v: r,
					cost: e
				});
			}, !1, u, p, m, () => h[this.rel(i, s)]?.cost ?? 1e400), c.splice(u, 0, i), l.splice(p, 0, i), this.setVariant(i, m), this.reindex(r);
			let g = /* @__PURE__ */ new Set([r]);
			for (let t of [e.u, e.v]) for (let e = n.parent[t]; e > 0 && e !== r; e = n.parent[e]) g.add(e);
			let _;
			for (let n of h) {
				if (!n) continue;
				let o = this.keep(), c = this.P[r], l = this.M[r];
				c.splice(c.indexOf(i), 1), l.splice(l.indexOf(i), 1), c.splice(n.i, 0, i), l.splice(n.j, 0, i), this.setVariant(i, n.v), this.reindex(r), this.turnTowards(s, i === e.a ? e.v : e.u), this.turnTowards(i, i === e.a ? e.u : e.v), this.held = i, this.improveAll(t, g), this.held = -1, this.evaluate(0) < a - 1e-6 && (this.improveAll(t, g), a = this.evaluate(0), _ = this.keep()), o();
			}
			_ && (_(), o = !0);
		}
		return o && this.improveAll(t), o;
	}
	defectivePinGroups(e, t, n, r, i) {
		let a = this.m, o = [];
		for (let s of e) {
			let e = this.pinsOf[s];
			if (!e || s === 0) continue;
			let c = t[s], l = n[s], u = r[s], d = i[s], f = sn(a.labels[s], a.hasIcon[s] === 1) - 12;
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
			let a = sn(t.labels[n], t.hasIcon[n] === 1) - 12, o = i.x + i.width, s = i.y + i.height;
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
		return e === 2 || e === 3 ? t - r < Gr - .5 || i - t < Gr - .5 || e === 2 && t - r < s + Wr - .5 : e === 0 || e === 1 ? n < a - .5 || n > o + .5 : !1;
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
		for (let [i, o] of this.alike) this.has(i) && this.has(o) && this.rel(i, o) === X && (!(c(i) && c(o) && a(e[i], e[o]) && a(t[i], t[o])) || r[i] > n[o] + .5) && l++;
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
		for (let [e, { u: t, v: n, work: r, kind: s }] of i.edges.entries()) r && s === 0 && this.has(t) && this.has(n) && !this.isTurn(e) && (this.inside(t, n) || this.inside(n, t) || Or(a(t), a(n), !i.isGroup[t] && !i.isGroup[n]) && o++);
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
								let t = this.hasPin(a, 2) ? Z + Ur : 0, r = this.hasPin(a, 3) ? Q - Z + Ur : 0;
								e = t + 20 - Z, n = r + 20 + Z;
							} else {
								let t = this.hasPin(a, 0) ? Kr : 0, r = this.hasPin(a, 1) ? Kr : 0;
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
					if ((t === X || t === Vr) !== r) for (let [t, n] of e.nodes) g(_, 2 * t, 0, 60), g(_, 2 * n, 0, 60), _++;
				}
				for (let [e, t, n] of o) v(e, t, n);
				if (m) return null;
				let y = new Int32Array(_).fill(-1), b = 0, x = (e) => (y[e] < 0 && (y[e] = b++), y[e]);
				x(0);
				let S = u.map(x), C = d.map(x), E = Nr(b, S, C, f, p, 4 * b + 200, !l);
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
				let { root: t, parts: r } = j.get(e), i = (i) => {
					let a = m.slice(), o = h.slice(), s = g.slice(), c = _.slice(), u = e.siblings ? this.rel(e.a, e.b) : Hr, d = u === X || u === Vr, f = !0;
					i && e.siblings && !P.has(Math.min(e.a, e.b) * n + Math.max(e.a, e.b)) && (f &&= d ? l(a, o, 2 * e.b, 2 * e.a, 0) : l(s, c, 2 * e.b, 2 * e.a, 0));
					let p = y[t] - v[t], S = x[t] - b[t];
					for (let n of t === e.a ? [e.a, e.b] : [
						t,
						e.a,
						e.b
					]) f &&= l(a, o, 2 * n + 1, 2 * n, p), f &&= l(s, c, 2 * n + 1, 2 * n, S);
					let C = (e, n, r) => {
						let i = v[r] - v[t], u = b[r] - b[t];
						f &&= l(a, o, 2 * e, 2 * n, i), f &&= l(a, o, 2 * e + 1, 2 * n, y[r] - v[t]), f &&= l(s, c, 2 * e, 2 * n, u), f &&= l(s, c, 2 * e + 1, 2 * n, x[r] - b[t]);
					};
					for (let [n, i, a] of r) t !== e.a && C(n, t, n), i >= 0 && C(i, e.a, n), a >= 0 && C(a, e.b, n);
					let w = [];
					if (!f || !O(a, o, s, c, e.written ? w : void 0)) return !1;
					for (let e of w) T[e] = 1;
					return m = a, h = o, g = s, _ = c, !0;
				};
				i(!0) || i(!1) || e.written && k(e.a, e.b, () => i(!1));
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
		let g = dn(), _ = dn();
		for (let e of r) {
			if (e === 0 || t.phantom[e]) continue;
			let n = t.ids[e];
			t.isGroup[e] ? _[n] = {
				x: an.x + f[e],
				y: an.y + m[e],
				width: p[e] - f[e],
				height: h[e] - m[e]
			} : g[n] = {
				x: an.x + f[e],
				y: an.y + m[e],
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
function Yr(e, t) {
	let n = [""], i = /* @__PURE__ */ new Map();
	for (let t of e.groups) i.has(t.id) || (i.set(t.id, n.length), n.push(t.id));
	let a = n.length;
	for (let t of e.nodes) i.has(t.id) || (i.set(t.id, n.length), n.push(t.id));
	let o = cr(e, n.length), { phantomSpecs: s } = o, c = n.length;
	for (let e of s) i.has(e.id) || (i.set(e.id, n.length), n.push(e.id));
	let l = n.length, u = new Uint8Array(l), d = new Int32Array(l), f = new Uint8Array(l), p = new Uint8Array(l), m = Array.from({ length: l }, () => []), h = Array(l).fill(""), g = new Uint8Array(l), _ = new Float64Array(l), v = new Float64Array(l), b = Array(l).fill("");
	u[0] = 1, d[0] = -1;
	for (let t of e.groups) {
		let e = i.get(t.id);
		e >= a || (u[e] = 1, d[e] = t.parentId === void 0 ? 0 : i.get(t.parentId) ?? 0, h[e] = t.label, g[e] = t.icon === void 0 ? 0 : 1, _[e] = cn(t.label, t.icon !== void 0), v[e] = sn(t.label, t.icon !== void 0) - 12);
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
	}, L = /* @__PURE__ */ new Map(), R = [], z = /* @__PURE__ */ new Set(), ee = [];
	for (let t of e.steps) for (let e of t.animations) {
		let t = I(e);
		if (!t) continue;
		let [n, r] = t, i = F(n, r);
		L.has(i) || L.set(i, void 0), e.response ? ee.push([r, n]) : (R.push([n, r]), e.direction === "bidirectional" && z.add(i));
	}
	for (let [e, t] of R) {
		let n = F(e, t);
		z.has(n) || L.get(n) || (O(t, e) ? (A.push({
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
	let B = (e, t) => {
		let [n, r] = O(t, e) ? [t, e] : [e, t];
		return T[n].push(r), () => P(n, r, 3);
	};
	for (let [e, t] of ee) {
		let n = F(e, t);
		L.get(n) || L.set(n, B(e, t));
	}
	for (let e of L.values()) e?.();
	for (let t of e.steps) for (let e of t.statics) {
		let t = I(e);
		if (!t) continue;
		let [n, r] = t, i = F(n, r);
		L.has(i) || (L.set(i, void 0), e.response ? B(r, n)() : O(r, n) ? (A.push({
			u: n,
			v: r,
			way: k(r, n)
		}), P(r, n, 2), T[r].push(n)) : (P(n, r, 2, { work: e.direction !== "bidirectional" }), T[n].push(r)));
	}
	let te = [];
	for (let t of e.steps) for (let e of [...t.animations, ...t.statics]) {
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let r = [[t, n]];
		(e.direction === "bidirectional" || e.response) && r.push([n, t]);
		for (let [e, t] of r) {
			let [n, r, i] = N(e, t);
			r !== i && r !== n && i !== n && te.push([r, i]);
		}
	}
	let ne = new Int32Array(l);
	{
		let e = new Int32Array(l);
		for (let t = 0; t < l; t++) for (let n of T[t]) e[n] = e[n] + 1;
		let t = [];
		for (let n = 0; n < l; n++) e[n] === 0 && t.push(n);
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			for (let n of T[r]) ne[n] < ne[r] + 1 && (ne[n] = ne[r] + 1), e[n] = e[n] - 1, e[n] === 0 && t.push(n);
		}
	}
	let re = new Float64Array(l).fill(1e400), ie = new Uint8Array(l);
	{
		let e = 0;
		for (let t of j) re[t.u] === 1e400 && (re[t.u] = e++), re[t.v] === 1e400 && (re[t.v] = e++), ie[t.u] = 1, ie[t.v] = 1;
		for (let e = 0; e < l; e++) re[e] === 1e400 && (re[e] = 1e6 + e);
		let t = (e) => {
			for (let n of m[e]) t(n), re[n] < re[e] && (re[e] = re[n]), ie[n] && (ie[e] = 1);
		};
		t(0);
	}
	let ae = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of t.statics) {
		if (!e.label) continue;
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let a = Math.ceil(Math.min(188, y(e.label, r)) + 32 - (Cr - 44)), o = t < n ? t * l + n : n * l + t;
		a > (ae.get(o) ?? 0) && ae.set(o, a);
	}
	let oe = /* @__PURE__ */ new Set(), se = /* @__PURE__ */ new Set();
	for (let e of j) oe.add(e.u < e.v ? e.u * l + e.v : e.v * l + e.u), (u[e.u] || u[e.v]) && e.cu !== e.lca && e.cv !== e.lca && se.add(e.cu < e.cv ? e.cu * l + e.cv : e.cv * l + e.cu);
	let ce = new Float64Array(l);
	for (let t of tn(e)) {
		let e = i.get(t);
		e !== void 0 && (ce[e] = 30);
	}
	let le = {
		n: l,
		ids: n,
		index: i,
		isGroup: u,
		parent: d,
		kids: m,
		phantom: f,
		mounted: p,
		iconOf: b,
		flowIdx: re
	}, V = gr(le, o, j), { followers: ue, isFollower: de, inLike: H, twinPairs: fe } = V;
	for (let e = !0; e;) {
		e = !1;
		for (let [t, n] of ue) for (let r of n) if (r.written) {
			ie[r.target] && !ie[t] && (ie[t] = 1, e = !0);
			for (let [t, n] of r.map) ie[n] && !ie[t] && (ie[t] = 1, e = !0);
		}
		if (e) {
			for (let e = 1; e < l; e++) if (ie[e]) for (let t = d[e]; t > 0 && !ie[t]; t = d[t]) ie[t] = 1;
		}
	}
	br(le, V, {
		titleEnd: v,
		minW: _,
		loop: ce,
		labelNeed: ae,
		linked: oe,
		boxLinked: se
	});
	let pe = Array.from({ length: l }, () => []), U = Array.from({ length: l }, () => []), W = Array.from({ length: l }, () => []), G = new Int32Array(l), K = new Uint8Array(l), q = new Int32Array(l);
	for (let e = 0; e < j.length; e++) {
		let t = j[e];
		if (!u[t.u] && !u[t.v] && t.cu !== t.lca && t.cv !== t.lca) for (let n = t.lca; n >= 0; n = d[n]) pe[n].push(e);
		let n = e + 1, r = 0;
		for (let e = d[t.u]; e >= 0; e = d[e]) G[e] === n ? K[e] = K[e] | 1 : (G[e] = n, K[e] = 1, q[r++] = e);
		for (let e = d[t.v]; e >= 0; e = d[e]) G[e] === n ? K[e] = K[e] | 2 : (G[e] = n, K[e] = 2, q[r++] = e);
		let i = (u[t.u] ? 4 : 0) | (u[t.v] ? 8 : 0) | (t.cu !== t.lca && t.cv !== t.lca ? 16 : 0);
		for (let t = 0; t < r; t++) {
			let n = q[t];
			U[n].push(e), W[n].push(K[n] | i);
		}
	}
	let me = pe.map((e) => Int32Array.from(e)), he = U.map((e) => Int32Array.from(e)), ge = W.map((e) => Uint8Array.from(e)), J = j.length, _e = new Int32Array(J), ve = new Int32Array(J), ye = new Int32Array(J), be = new Int32Array(J), xe = new Int32Array(J), Se = new Uint8Array(J), Ce = new Uint8Array(J), we = new Uint8Array(J), Te = new Uint8Array(J), Ee = new Float64Array(J);
	for (let e = 0; e < J; e++) {
		let t = j[e];
		_e[e] = t.u, ve[e] = t.v, ye[e] = t.cu, be[e] = t.cv, xe[e] = t.lca, Se[e] = t.kind, Ce[e] = +!!t.main, we[e] = +!!t.work, Te[e] = +((t.kind === 1 || t.kind === 3) && !u[t.u] && !u[t.v]), Ee[e] = t.w;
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
		feeds: te,
		flowIdx: re,
		grank: ne,
		minW: _,
		labels: h,
		hasIcon: g,
		loop: ce,
		connected: ie,
		dag: T,
		titleEnd: v,
		followers: ue,
		isFollower: de,
		inLike: H,
		likeOf: x,
		twinPairs: fe,
		phantom: f,
		labelNeed: ae,
		mounted: p,
		linked: oe,
		boxLinked: se,
		closing: A,
		rulesEdges: me,
		subtreeEdges: he,
		subtreeEdgeMask: ge,
		eU: _e,
		eV: ve,
		eCu: ye,
		eCv: be,
		eLca: xe,
		eKind: Se,
		eMain: Ce,
		eWork: we,
		eBack: Te,
		hasBack: Te.includes(1),
		eW: Ee
	};
}
// src/layout/flow/polish.ts
function Xr(e, t, n, r, i, a, o) {
	let s = [], c = r(n), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
	for (let e = 0; e < a.n; e++) {
		let t = a.ids[e];
		t !== "" && d.set(t, e), a.loop[e] && f.set(t, a.loop[e]);
	}
	let p = (e, n, r, i) => {
		let o = f.get(e) ?? 0;
		if (o <= 0) return !0;
		let s = d.get(e);
		if (s === void 0) return !0;
		let c = a.parent[s];
		if (c > 0) {
			let e = i[a.ids[c]];
			if (e) {
				let t = ln(a.labels[c], e.width, a.hasIcon[c] === 1);
				if (n.y - e.y < Tr + t + o - .5) return !1;
			}
		} else if (n.y < an.y + o - .5) return !1;
		for (let e of a.kids[c]) {
			if (e === s || a.phantom[e]) continue;
			let c = a.ids[e], l = a.isGroup[e] ? i[c] : r[c];
			if (!l || l.x >= n.x + n.width - .5 || n.x >= l.x + l.width - .5 || l.y + l.height > n.y + .5) continue;
			let u = (a.isGroup[e] ? t.gapBox : t.gapPeerY) + o;
			if (n.y - (l.y + l.height) < u - .5) return !1;
		}
		return !0;
	};
	for (let e of a.twinPairs) for (let [t, n] of e.nodes) {
		let e = a.ids[t], r = a.ids[n];
		l.set(e, [...l.get(e) ?? [], r]), u.add(r);
	}
	let m = new Map(l);
	for (let [e, t] of m) {
		let n = [], r = /* @__PURE__ */ new Set([e]);
		for (let e of t) r.has(e) || (r.add(e), n.push(e));
		for (let e = 0; e < n.length; e++) for (let t of m.get(n[e]) ?? []) r.has(t) || (r.add(t), n.push(t));
		l.set(e, n);
	}
	let h = $t(e), g = /* @__PURE__ */ new Map();
	for (let e of h) g.set(e.from, (g.get(e.from) ?? 0) + 1), g.set(e.to, (g.get(e.to) ?? 0) + 1);
	let _ = new Set(e.nodes.filter((e) => !e.visible).map((e) => e.id)), v = /* @__PURE__ */ new Set();
	for (let e of h) _.has(e.from) && v.add(e.to), _.has(e.to) && v.add(e.from);
	let y = /* @__PURE__ */ new Map();
	for (let t of e.nodes) {
		if (!n.nodes[t.id] || t.mount === "border" || u.has(t.id) || _.has(t.id) || v.has(t.id)) continue;
		let e = t.parentId ?? "";
		y.set(e, [...y.get(e) ?? [], t.id]);
	}
	let b = [], x = [], S = [];
	for (let [e, t] of y) {
		let r = e === "" ? void 0 : n.groups[e], i = b.length;
		for (let e of t) b.push({ ...n.nodes[e] }), x.push(e);
		for (let e = i; e < b.length; e++) for (let t = e + 1; t < b.length; t++) {
			let n = b[e], a = b[t];
			if (n.width !== a.width || n.height !== a.height) continue;
			let o = Math.abs(n.x - a.x) < .5, s = Math.abs(n.y - a.y) < .5, c = o || s;
			for (let r = i; c && r < b.length; r++) {
				let i = b[r];
				r !== e && r !== t && (o && Math.abs(i.x - n.x) < .5 && i.y > Math.min(n.y, a.y) && i.y < Math.max(n.y, a.y) && (c = !1), s && Math.abs(i.y - n.y) < .5 && i.x > Math.min(n.x, a.x) && i.x < Math.max(n.x, a.x) && (c = !1));
			}
			S.push({
				a: e,
				b: t,
				key: [
					+!c,
					r?.y ?? 0,
					r?.x ?? 0,
					Math.min(n.y, a.y),
					Math.min(n.x, a.x),
					Math.max(n.y, a.y),
					Math.max(n.x, a.x)
				]
			});
		}
	}
	S.sort((e, t) => {
		for (let n = 0; n < e.key.length; n++) {
			let r = e.key[n] - t.key[n];
			if (r !== 0) return r;
		}
		return 0;
	});
	let C = (e) => a.phantom[d.get(e) ?? 0] === 1, w = (e) => {
		let t = Object.assign(dn(), e.nodes);
		for (let n = !0; n;) {
			n = !1;
			for (let r of a.twinPairs) {
				let i = e.groups[a.ids[r.a]], o = e.groups[a.ids[r.b]];
				if (i && o) for (let [e, s] of r.nodes) {
					let r = a.ids[e], c = a.ids[s], l = t[r], u = t[c];
					l && !u && C(c) ? (t[c] = {
						...l,
						x: l.x + o.x - i.x,
						y: l.y + o.y - i.y
					}, n = !0) : u && !l && C(r) && (t[r] = {
						...u,
						x: u.x + i.x - o.x,
						y: u.y + i.y - o.y
					}, n = !0);
				}
			}
		}
		return t;
	}, T = (e, t, n) => {
		let r = l.get(t) ?? [], i = l.get(n) ?? [];
		if (r.length !== i.length) return;
		let a = w(e), o = (e, t) => {
			let n = a[e], r = a[t];
			return !n || !r || n.width !== r.width || n.height !== r.height ? !1 : (a[e] = { ...r }, a[t] = { ...n }, !0);
		};
		if (o(t, n) && r.every((e, t) => o(e, i[t]))) {
			for (let t of Object.keys(a)) e.nodes[t] || delete a[t];
			return {
				nodes: a,
				groups: e.groups
			};
		}
	}, E = (e, t) => t.every((t) => {
		let n = e.nodes[t];
		return !n || p(t, n, e.nodes, e.groups);
	}), D = (e, n) => Mr(e, n, t.bendFor, t.unseen) && (e.lines.flowAgainst ?? 0) <= (n.lines.flowAgainst ?? 0) * 1.01 + 1 && (e.lines.crowdedEnds ?? 0) <= (n.lines.crowdedEnds ?? 0), O = /* @__PURE__ */ new Set(), k = /* @__PURE__ */ new Map();
	for (let e of a.edges) {
		if (e.kind === 1) continue;
		let n = [a.ids[e.u], a.ids[e.v]];
		t.ahead > 0 && e.work && O.add(n.join("\0"));
		let r = k.get(n[0]);
		r || (r = [], k.set(n[0], r)), r.push(n);
		let i = k.get(n[1]);
		i || (i = [], k.set(n[1], i)), i.push(n);
	}
	let A = (e, t, n) => {
		let r = e.nodes[t] ?? e.groups[t], i = e.nodes[n] ?? e.groups[n];
		return !r || !i ? !0 : O.has(`${t}\u0000${n}`) ? !Or(r, i, e.nodes[t] !== void 0 && e.nodes[n] !== void 0) : (i.x + i.width / 2 - (r.x + r.width / 2)) * 2 > -Math.min(r.width, i.width);
	}, j = (e, t, n) => {
		for (let r = 0; r < n.length; r++) {
			let i = k.get(n[r]);
			if (i) for (let n = 0; n < i.length; n++) {
				let [r, a] = i[n];
				if (A(e, r, a) && !A(t, r, a)) return !1;
			}
		}
		return !0;
	}, M = (e) => 4 * e.lines.crossings + 2 * e.lines.sharedCrossings + e.lines.railBends + .1 * e.lines.railLen, N = (e, n) => {
		let r = n.lines.railLen > 0 ? 1 - e.lines.railLen / n.lines.railLen : 0, i = t.bendFor > 0 && r > 0 ? Math.floor(r / t.bendFor + 1e-9) : 0;
		return e.lines.crossings <= n.lines.crossings && e.lines.railBends <= n.lines.railBends + i;
	}, P = Math.max(1, h.length), F = 3 * P, I = t.polish * F, L = {
		layout: n,
		drawn: c
	}, R = 0, z = 0, ee = 0;
	for (let e = 0; e < 2 && I > 0; e++) {
		L.drawn.lines.pin?.();
		let e = L.drawn.lines.tangled, t = [], n = (t) => {
			let n = x[t.a], r = x[t.b];
			return e?.get(n < r ? `${n}|${r}` : `${r}|${n}`) ?? 0;
		}, a = S.map((e) => ({
			p: e,
			knot: n(e)
		})).sort((e, t) => t.knot - e.knot), c = I * .4, u = [], d = [];
		for (let { p: e, knot: n } of a) {
			if (I <= c || n === 0) break;
			let r = x[e.a], a = x[e.b], o = T(L.layout, r, a);
			if (!o) continue;
			let s = [
				r,
				a,
				...l.get(r) ?? [],
				...l.get(a) ?? []
			].filter((e) => !C(e));
			j(L.layout, o, s) && (i ? (I -= s.reduce((e, t) => e + (g.get(t) ?? 0), 0) + P / 8, z++, u.push({
				p: e,
				a: r,
				b: a,
				moved: s
			}), d.push({
				layout: o,
				moved: s
			})) : t.push({
				p: e,
				a: r,
				b: a,
				moved: s,
				gain: 0,
				sure: !0
			}));
		}
		let f = i && d.length > 0 ? i(d) : void 0;
		try {
			for (let [e, { p: n, a: r, b: i, moved: a }] of u.entries()) {
				let o = f.at(e), s = M(L.drawn) - M(o);
				s <= 1e-9 || (o.lines.flowAgainst ?? 0) > (L.drawn.lines.flowAgainst ?? 0) * 1.01 + 1 || t.push({
					p: n,
					a: r,
					b: i,
					moved: a,
					gain: s,
					sure: N(o, L.drawn)
				});
			}
		} finally {
			f?.done();
		}
		t.sort((e, t) => Number(t.sure) - Number(e.sure) || t.gain - e.gain);
		let p = /* @__PURE__ */ new Set(), m = !1, h = [];
		if (o) {
			let e = I;
			for (let n of t) {
				if (e <= 0) break;
				let t = T(L.layout, n.a, n.b);
				t && j(L.layout, t, n.moved) && (e -= F, h.push(t));
			}
		}
		let _ = h.length > 1 ? o?.(h.map((e, t) => t === 0 ? void 0 : e)) : void 0, v = 0;
		try {
			for (let e of t) {
				if (I <= 0) break;
				if (e.moved.some((e) => p.has(e))) continue;
				let t = T(L.layout, e.a, e.b);
				if (!t || !j(L.layout, t, e.moved)) continue;
				I -= F, R++;
				let n = (m ? void 0 : _?.take(v++)) ?? r(t);
				if (D(n, L.drawn) && E(t, e.moved)) {
					L = {
						layout: t,
						drawn: n
					}, x[e.p.a] = e.b, x[e.p.b] = e.a;
					for (let t of e.moved) p.add(t);
					ee++, s.push(e.a < e.b ? `${e.a}|${e.b}` : `${e.b}|${e.a}`), m = !0, _?.done();
				}
			}
		} finally {
			_?.done();
		}
		if (!m) break;
	}
	return {
		layout: L.layout,
		drawn: L.drawn,
		tried: R,
		looked: z,
		taken: ee,
		swaps: s
	};
}
// src/layout/flow/refineFree.ts
var Zr = 3, Qr = 64, $r = 2;
function ei(e) {
	let t = e.m;
	for (let n of e.boxesOf(0)) {
		if (!t.isGroup[n] || !e.arranges(n) || e.layered[n]) continue;
		let r = 0;
		for (let i of e.P[n]) if (t.connected[i] && ++r >= 2) return !0;
	}
	return !1;
}
function ti(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r = 1; r < e.n; r++) {
		let i = e.ids[r], a = e.isGroup[r] ? t.groups[i] : t.nodes[i];
		a && n.set(r, a);
	}
	for (let t = !0; t;) {
		t = !1;
		for (let r of e.twinPairs) {
			let i = n.get(r.a), a = n.get(r.b);
			if (!i || !a) continue;
			let o = (r, s) => {
				let c = (e.followers.get(r) ?? []).find((e) => e.target === s);
				if (c) for (let s of e.kids[r]) {
					let r = c.map.get(s);
					if (r === void 0) continue;
					let l = n.get(s), u = n.get(r);
					l && !u && e.phantom[r] ? (n.set(r, {
						...l,
						x: l.x + a.x - i.x,
						y: l.y + a.y - i.y
					}), t = !0) : u && !l && e.phantom[s] && (n.set(s, {
						...u,
						x: u.x + i.x - a.x,
						y: u.y + i.y - a.y
					}), t = !0), e.isGroup[s] && o(s, r);
				}
			};
			o(r.a, r.b);
		}
	}
	return n;
}
function ni(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Map();
	for (let n of e.edges) {
		if (n.kind !== 0 || n.lca !== t || n.cu === n.cv) continue;
		let e = a.get(n.cu);
		e || (e = [], a.set(n.cu, e)), e.push(n.cv);
	}
	let o = (e, t) => {
		let n = /* @__PURE__ */ new Set([e]), r = [e];
		for (; r.length > 0;) {
			let e = r.pop();
			for (let i of a.get(e) ?? []) {
				if (i === t) return !0;
				n.has(i) || (n.add(i), r.push(i));
			}
		}
		return !1;
	};
	return o(n, r) && o(r, i);
}
function ri(e, t) {
	let n = e.m, r = ti(n, t), i = e.prm, a = Cr + i.gapFlowX, o = wr + i.gapFlowY, s = 0, c = [];
	for (let t = 0; t < n.edges.length; t++) {
		let l = n.edges[t];
		if (!e.has(l.u) || !e.has(l.v)) continue;
		let u = r.get(l.u), d = r.get(l.v);
		if (!u || !d) continue;
		let f = n.isGroup[l.u] !== 0, p = n.isGroup[l.v] !== 0, m = f ? u.x + u.width / 2 : u.x + Cr / 2, h = f ? u.y + u.height / 2 : u.y + 50, g = p ? d.x + d.width / 2 : d.x + Cr / 2, _ = p ? d.y + d.height / 2 : d.y + 50, v = g - m, y = _ - h;
		if (s += l.w * (Math.abs(v) / a + i.mu * Math.abs(y) / o), f || p || l.cu === l.lca || l.cv === l.lca) continue;
		c.push([
			m,
			h,
			g,
			_,
			l.u,
			l.v
		]);
		let b = e.rel(l.cu, l.cv);
		if (l.kind !== 1 && !(i.useShared > 0 && e.sharedLine[t] === i.useShared) && (s += e.directionCost(t, v, y, b)), l.kind === 0) {
			b === 0 && Math.abs(y) > 1 && Math.abs(y) < wr && (s += 2.5), b === 1 && Math.abs(v) > 1 && Math.abs(v) < Cr && (s += 2.5);
			let t = l.lca;
			if (!e.layered[t]) {
				let e = Math.min(m, g), i = Math.max(m, g), a = Math.min(h, _), o = Math.max(h, _);
				for (let c of n.kids[t]) {
					if (c === l.cu || c === l.cv || n.phantom[c] || n.mounted[c]) continue;
					let t = r.get(c);
					t && (Math.abs(h - _) <= wr / 2 && t.x + t.width > e && t.x < i && t.y < o + 8 && t.y + t.height > a - 8 && (s += 4), Math.abs(m - g) <= Cr / 2 && t.y + t.height > a && t.y < o && t.x < i + 8 && t.x + t.width > e - 8 && (s += 4));
				}
			}
		}
	}
	for (let e = 0; e < c.length; e++) {
		let [t, n, r, i, a, o] = c[e], l = r - t, u = i - n;
		for (let d = e + 1; d < c.length; d++) {
			let [e, f, p, m, h, g] = c[d];
			if (a === h || a === g || o === h || o === g || (l * (f - n) - u * (e - t)) * (l * (m - n) - u * (p - t)) >= 0) continue;
			let _ = p - e, v = m - f;
			(_ * (n - f) - v * (t - e)) * (_ * (i - f) - v * (r - e)) < 0 && (s += 1.5);
		}
	}
	return s;
}
function ii(e, t, n, r, i, a = -1) {
	let o = n.get(e), s = n.get(t), c = a >= 0 ? n.get(a) : void 0;
	return [
		o?.y ?? 0,
		o?.x ?? 0,
		s?.y ?? 0,
		s?.x ?? 0,
		c?.y ?? 0,
		c?.x ?? 0,
		r,
		i
	];
}
function ai(e, t) {
	let n = Math.min(e.length, t.length);
	for (let r = 0; r < n; r++) {
		let n = e[r] - t[r];
		if (n !== 0) return n;
	}
	return e.length - t.length;
}
function oi(e, t, n, r, i, a, o, s, c, l) {
	let { eng: u } = e, d = u.m, f = i.refineFree;
	if (f <= 0) return;
	let p = /* @__PURE__ */ new Map();
	for (let e of d.edges) e.kind === 0 && p.set(`${d.ids[e.u]}\u0000${d.ids[e.v]}`, e);
	u.usePiece(0), e.restore(), u.prm.usePeers = e.usePeers, u.prm.useShared = e.useShared, u.setMembers(u.boxesOf(0));
	let m = t, h, g = n, _ = r, v = 0, y = 0, b = 0, x = 0;
	try {
		let t = /* @__PURE__ */ new Map(), n = (e) => {
			if (u.arranges(e)) return {
				root: e,
				back: null
			};
			let n = t.get(e);
			if (!n) {
				let { root: r, parts: i } = u.partsOf(e);
				n = {
					root: r,
					back: new Map([...i].map(([e, t]) => [t, e]))
				}, t.set(e, n);
			}
			return n;
		};
		for (let t = 0; t < f; t++) {
			let t = g.lines.bentFlow;
			if (!t || t.length === 0) break;
			v++;
			let r = ti(d, m), f = [];
			for (let [e, n, i, a] of t) {
				let t = p.get(`${e}\u0000${n}`);
				if (!t || d.isGroup[t.u] || d.isGroup[t.v] || !u.has(t.u) || !u.has(t.v) || u.layered[t.lca]) continue;
				let o = r.get(t.u), s = r.get(t.v);
				o && s && f.push({
					e: t,
					bends: i,
					ag: a,
					key: [
						-(i * 1e3 + Math.round(a)),
						o.y,
						o.x,
						s.y,
						s.x
					]
				});
			}
			if (f.length === 0) break;
			f.sort((e, t) => ai(e.key, t.key));
			let S = [], C = /* @__PURE__ */ new Set(), w = (e, t, n, r) => {
				C.has(e) || (C.add(e), S.push({
					apply: r,
					order: t,
					key: n
				}));
			}, T = 0, E = /* @__PURE__ */ new Set(), D = (e, t, n) => {
				if (!d.connected[t]) return;
				let a = u.P[e], o = u.M[e], s = a.indexOf(t), c = o.indexOf(t);
				if (s < 0 || c < 0) return;
				let l = e * d.n + t;
				if (E.has(l) || T >= Zr) return;
				E.add(l), T++;
				let f = a.filter((e) => e !== t), p = o.filter((e) => e !== t), m = f.length < i.fullSearchKids, h = u.candidates(e, t, f, m), g = u.candidates(e, t, p, m);
				for (let i of h) for (let a of g) {
					if (i === s && a === c) continue;
					let o = ii(e, t, r, i, a);
					w(`rep:${e}:${t}:${i}:${a}`, [
						...n,
						1,
						...o
					], o, () => {
						let n = u.P[e], r = u.M[e];
						n.splice(n.indexOf(t), 1), r.splice(r.indexOf(t), 1), n.splice(i, 0, t), r.splice(a, 0, t), u.reindex(e);
					});
				}
			};
			for (let { e, bends: t, key: a } of f) {
				let o = e.lca, { root: s, back: c } = n(o);
				if (u.layered[s]) continue;
				let l = (e) => c ? c.get(e) ?? -1 : e, f = l(e.cu), p = l(e.cv);
				if (f < 0 || p < 0 || f === p) continue;
				let m = r.get(e.u), h = r.get(e.v), g = m.x + Cr / 2, _ = m.y + 50, v = h.x + Cr / 2, y = h.y + 50, b = Math.min(g, v), x = Math.max(g, v), S = Math.min(_, y), C = Math.max(_, y);
				if (t >= 2) {
					let t = [];
					for (let n of d.kids[o]) {
						if (n === e.cu || n === e.cv || d.phantom[n] || d.mounted[n]) continue;
						let i = r.get(n);
						if (!i) continue;
						let a = Math.abs(_ - y) <= wr / 2 && i.x + i.width > b && i.x < x && i.y < C + 8 && i.y + i.height > S - 8, s = Math.abs(g - v) <= Cr / 2 && i.y + i.height > S && i.y < C && i.x < x + 8 && i.x + i.width > b - 8;
						if (!a && !s || ni(d, o, e.cu, n, e.cv)) continue;
						let c = l(n);
						c >= 0 && d.connected[c] && t.push({
							wG: c,
							y: i.y,
							x: i.x
						});
					}
					t.sort((e, t) => e.y - t.y || e.x - t.x);
					for (let e of t) D(s, e.wG, a);
				}
				v < g - 8 && D(s, u.nodesIn(f) <= u.nodesIn(p) ? f : p, a);
				let T = u.rel(f, p), E = Math.max(i.gapLinked, i.gapFlowY) + 2, O = (e, t) => {
					if (!d.connected[e]) return;
					let n = r.get(e);
					if (!n) return;
					let i = d.loop[e];
					for (let o of u.P[s]) {
						if (o === e || !d.connected[o]) continue;
						let c = r.get(o);
						if (!c) continue;
						let l = u.rel(o, e), f = d.loop[o];
						if (t === "up" && l === 1 && n.y - (c.y + c.height) <= E + i || t === "down" && l === 3 && c.y - (n.y + n.height) <= E + f || t === "left" && l === 0 && n.x - (c.x + c.width) <= E || t === "right" && l === 2 && c.x - (n.x + n.width) <= E) {
							if (t === "up" || t === "down") {
								let n = ii(s, o, r, 0, 0, e);
								w(`pinM:${s}:${o}:${e}:${t}`, [
									...a,
									0,
									...n
								], n, () => {
									let n = u.M[s];
									n.splice(n.indexOf(o), 1);
									let r = n.indexOf(e);
									n.splice(t === "up" ? r : r + 1, 0, o), u.reindex(s);
								});
								let i = ii(s, o, r, 0, 1, e);
								w(`pinP:${s}:${o}:${e}:${t}`, [
									...a,
									0,
									...i
								], i, () => {
									let n = u.P[s];
									n.splice(n.indexOf(o), 1);
									let r = n.indexOf(e);
									n.splice(t === "up" ? r + 1 : r, 0, o), u.reindex(s);
								});
							} else {
								let n = ii(s, o, r, 1, 0, e);
								w(`pinHM:${s}:${o}:${e}:${t}`, [
									...a,
									0,
									...n
								], n, () => {
									let n = u.M[s];
									n.splice(n.indexOf(o), 1);
									let r = n.indexOf(e);
									n.splice(t === "left" ? r + 1 : r, 0, o), u.reindex(s);
								});
								let i = ii(s, o, r, 1, 1, e);
								w(`pinHP:${s}:${o}:${e}:${t}`, [
									...a,
									0,
									...i
								], i, () => {
									let n = u.P[s];
									n.splice(n.indexOf(o), 1);
									let r = n.indexOf(e);
									n.splice(t === "left" ? r + 1 : r, 0, o), u.reindex(s);
								});
							}
						}
					}
				};
				T === 0 && Math.abs(y - _) > 1 && Math.abs(y - _) <= wr ? y < _ ? (O(f, "up"), O(p, "down")) : (O(f, "down"), O(p, "up")) : T === 1 && Math.abs(v - g) > 1 && Math.abs(v - g) <= Cr && (v < g ? (O(f, "left"), O(p, "right")) : (O(f, "right"), O(p, "left")));
			}
			if (S.length === 0) break;
			S.sort((e, t) => ai(e.order, t.order));
			let O = u.keep(), k = ri(u, m), A = /* @__PURE__ */ new Set([JSON.stringify(m)]), j = [], M = 0;
			for (let t of S) {
				if (M >= Qr) break;
				if (t.apply(), u.unstacked() + e.parts.unstacked <= (_.unstacked ?? 0)) {
					M++, y++;
					let n = u.finish(), r = {
						unstacked: u.unstacked() + u.misdrawn + e.parts.unstacked,
						astray: u.astray + e.parts.astray
					};
					if (kr(r, _) <= 0) {
						let i = e.whole(n), a = c(i);
						if (a <= g.over * 1.05) {
							let e = JSON.stringify(i);
							if (!A.has(e)) {
								A.add(e);
								let o = ri(u, i);
								o < k - .1 && j.push({
									main: n,
									wholeLayout: i,
									rules: r,
									ov: a,
									score: o,
									key: t.key,
									keep: u.keep()
								});
							}
						}
					}
				}
				O();
			}
			if (j.length === 0) break;
			j.sort((e, t) => (Math.abs(e.score - t.score) > 1e-6 ? e.score - t.score : 0) || (Math.abs(e.ov - t.ov) > 1e-6 ? e.ov - t.ov : 0) || ai(e.key, t.key));
			let N, P = j.slice(0, $r), F = P.length > 1 ? l?.(P.map((e, t) => t === 0 ? void 0 : e.wholeLayout)) : void 0;
			try {
				for (let [e, t] of P.entries()) {
					b++;
					let n = F?.take(e) ?? s(a, t.wholeLayout, o), r = {
						lines: n,
						over: t.ov
					};
					Mr(r, g, i.bendFor, i.unseen) && (n.flowAgainst ?? 0) <= (g.lines.flowAgainst ?? 0) * 1.01 + 1 && (n.crowdedEnds ?? 0) <= (g.lines.crowdedEnds ?? 0) && (n.crossings < g.lines.crossings || n.railBends < g.lines.railBends) && (!N || Mr(r, N.drawn, i.bendFor, i.unseen)) && (N = {
						...t,
						drawn: r
					});
				}
			} finally {
				F?.done();
			}
			if (!N) break;
			N.keep(), u.setMembers(u.boxesOf(0)), h = N.main, m = N.wholeLayout, g = N.drawn, _ = N.rules, x++;
		}
		if (x === 0 || !h) {
			e.restore();
			return;
		}
		let r = u.hasPinDefect(h) ? u.keep() : void 0;
		return {
			layout: m,
			drawn: g,
			stats: e.noted(),
			repair: e.makeRepair(h, r),
			rounds: v,
			tried: y,
			drawnCount: b,
			taken: x
		};
	} finally {
		u.prm.usePeers = 0, u.prm.useShared = 0;
	}
}
// src/layout/flow2d.ts
function si(e) {
	let t = Yr(e, Dr);
	return t.closing.map(({ u: e, v: n, way: r }) => ({
		from: t.ids[e],
		to: t.ids[n],
		loop: r.map((e) => t.ids[e])
	}));
}
function ci(e, t = {}, n, r) {
	let i = {
		...Dr,
		...t
	}, a = Yr(e, i), o = (e) => {
		let t = 1e400, n = 1e400, r = -1e400, a = -1e400;
		for (let i of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.min(t, i.x), n = Math.min(n, i.y), r = Math.max(r, i.x + i.width), a = Math.max(a, i.y + i.height);
		return r < t ? 1 : Math.max(1, (r - t) / i.fitW, (a - n) / i.fitH);
	}, s = (e, t, n) => {
		let i = ui({
			...e,
			fold: 0
		}, t, !!n, a, r);
		if (e.fold <= 0 || o(i.layout) <= 1 + 1e-6 || (t.lines ?? 0) === 0) return n && i.collectOthers(n), i;
		let s = {}, c = ui(e, s, !!n, a, r);
		return kr(s, t) > 0 || o(c.layout) >= o(i.layout) - 1e-6 ? (n && i.collectOthers(n), i) : (n && c.collectOthers(n), Object.assign(t, s), c);
	}, c = (e, t) => (n && Object.assign(n, t), e), l = i.peerCost > 0 && i.usePeers <= 0 || i.shared > 0 && i.useShared <= 0 || i.round > 0 && a.hasBack || i.ahead > 0 && i.aheadLate > 0 || i.likeLate > 0 || i.reach > 0 || i.polish > 0 || i.refineFree > 0 ? yn() : void 0, u = {}, d = [], f = s(i, u, l ? d : void 0), p = f.layout, m = /* @__PURE__ */ new Set([JSON.stringify(p)]), h = d.filter((e) => {
		let t = JSON.stringify(e.layout);
		return !m.has(t) && (m.add(t), !0);
	});
	if (!l) return c(f.repair ? f.repair() : p, u);
	let g = (e) => ({
		crossings: e.lines.crossings,
		sharedCrossings: e.lines.sharedCrossings,
		bends: e.lines.railBends,
		length: e.lines.railLen,
		against: e.lines.flowAgainst ?? 0,
		over: e.over
	}), _ = [];
	for (let e of a.edges) e.kind === 0 && _.push([a.ids[e.u], a.ids[e.v]]);
	let v = /* @__PURE__ */ new Map(), y = (e, t, n) => {
		if (!n?.pin) return n;
		let r = v.get(t);
		return r || (r = /* @__PURE__ */ new Map(), v.set(t, r)), r.set(JSON.stringify(e), n), n;
	}, b = (t, n) => {
		let r = v.get(n)?.get(JSON.stringify(t));
		if (r) return r.pin?.(), r;
		let i = l(e, t, n);
		return y(t, n, i), i;
	}, x = (e) => ({
		lines: b(e, _),
		over: o(e)
	}), S = { tried: [] }, C = (e) => {
		let t = li(e, o, i), n = (e, t, n) => {
			S.tried.push({
				what: e.what,
				box: e.box,
				...n ? { counted: g(n) } : {},
				taken: t
			});
		};
		if (t.length < 2) {
			for (let r of e) n(r, r === t[0]);
			return [{ picture: t[0] }];
		}
		let r = [];
		try {
			for (let i of e) {
				if (t.indexOf(i) < 0) {
					n(i, !1);
					continue;
				}
				let e = {
					lines: b(i.layout, _),
					over: o(i.layout)
				}, a = r[0], s = !a || Ar(e) < Ar(a.drawn) - .25;
				n(i, s, e);
				let c = s ? 0 : r.findIndex((t, n) => n > 0 && Ar(e) < Ar(t.drawn));
				r.splice(c < 0 ? r.length : c, 0, {
					picture: i,
					drawn: e
				});
			}
		} finally {}
		return r;
	}, w = C([{
		...f,
		what: "first",
		box: "",
		stats: u
	}, ...h]), T = [];
	for (let { picture: e } of w.slice(0, i.reachFrom)) {
		let t = e.reach?.(), n = t && JSON.stringify(t.layout);
		t && n && !m.has(n) && (m.add(n), T.push(t));
	}
	T.length > 0 && (w = C([w[0].picture, ...T]));
	let { picture: E, drawn: D } = w[0], O = {
		layout: E.layout,
		stats: {
			...u,
			...E.stats
		},
		drawn: D,
		repair: E.repair,
		refine: E.refine
	}, k, A = O.refine;
	if (i.refineFree > 0 && A) {
		let t = O.drawn ?? x(O.layout);
		O.drawn || (O = {
			...O,
			drawn: t
		});
		let n = oi(A, O.layout, t, O.stats, i, e, _, (e, t, n) => b(t, n), o, void 0);
		n && (O = {
			...O,
			layout: n.layout,
			drawn: n.drawn,
			stats: {
				...O.stats,
				...n.stats
			},
			repair: n.repair
		}, k = {
			rounds: n.rounds,
			tried: n.tried,
			drawn: n.drawnCount,
			taken: n.taken
		});
	}
	O.repair && (O = {
		...O,
		layout: O.repair(),
		drawn: void 0,
		repair: void 0
	});
	let j;
	if (i.polish > 0) {
		let t = [];
		for (let e of a.edges) e.kind !== 1 && t.push([a.ids[e.u], a.ids[e.v]]);
		let n = Sn(), r = n ? (r) => ({
			at: (i) => {
				let { layout: a, moved: s } = r[i];
				return {
					lines: n(e, a, s, t),
					over: o(a)
				};
			},
			done: () => void 0
		}) : void 0;
		O.drawn?.lines.pin?.();
		let s = Xr(e, i, O.layout, (e) => ({
			lines: b(e, t),
			over: o(e)
		}), r, a, void 0);
		O = {
			...O,
			layout: s.layout,
			drawn: s.drawn
		}, j = {
			tried: s.tried,
			looked: s.looked,
			taken: s.taken,
			swaps: s.swaps
		};
	}
	return O.drawn?.lines.pin?.(), c(O.layout, {
		...O.stats,
		...S.tried.length > 1 ? { judged: S } : {},
		...k ? { refined: k } : {},
		...j ? { polished: j } : {}
	});
}
function li(e, t, n) {
	let r = e.filter((t) => e.every((e) => kr(t.stats, e.stats) <= 0)), i = Math.min(...r.map((e) => t(e.layout))), a = r.filter((e) => !jr(t(e.layout), i, n.unseen)), o = [...a].sort((e, t) => e.estimate - t.estimate).slice(0, n.drawMost);
	return a.filter((e) => o.includes(e));
}
function ui(e, t, n, r, i) {
	let a = {}, o = di(e, void 0, a, n, r, i);
	return Object.assign(t, a), {
		layout: o.layout,
		estimate: o.estimate,
		repair: o.repair,
		refine: o.refine,
		reach: o.reach,
		collectOthers(s) {
			if (!n) return;
			o.collectOthers(s), a.evals !== void 0 && (t.evals = a.evals);
			let c = (e, t, n) => {
				let a = {}, o = di(t, e, a, !0, r, i);
				o.collectOthers(n);
				let s = a.mountSides;
				return {
					what: e,
					box: "",
					layout: o.layout,
					estimate: o.estimate,
					stats: {
						...s ? { mountSides: s } : {},
						unstacked: a.unstacked ?? 0,
						astray: a.astray ?? 0
					},
					repair: o.repair,
					refine: o.refine,
					reach: o.reach
				};
			};
			if (e.likeLate > 0 && (a.alike ?? 0) > 0) {
				let t = [];
				s.unshift(c("late", e, t)), s.push(...t);
			}
			if (e.ahead > 0 && e.aheadLate > 0) for (let t of ["turned", "eased"].slice(0, e.aheadLate)) {
				let n = [];
				s.push(c(t, e, n), ...n);
			}
			if (e.round > 0 && r.hasBack) {
				let t = [];
				s.push(c("straight", {
					...e,
					round: 0
				}, t), ...t);
			}
		}
	};
}
function di(e, t, n, r, i, a) {
	let o = new Jr(i, { ...e }, a), s = [
		"left",
		"right",
		"top",
		"bottom"
	], c = t === "late" && o.alike.length > 0, l = t === "turned" || t === "eased", u, d = () => {
		t === "turned" && (o.prm.ahead = 0), t === "eased" && (o.prm.aheadFix = e.upFix);
	}, f = (t) => {
		c && (o.prm.likeOff = 1), d(), t(), l && (o.prm.ahead = e.ahead, o.prm.aheadFix = e.aheadFix, u ??= o.keep(), o.improveAll()), c ? (o.prm.likeOff = 0, o.improveAll()) : (o.stackLike() && o.improveAll(), o.unstacked() > 0 && o.stackRuns() && o.improveAll());
	};
	c && (o.prm.likeOff = 1), d(), o.arrangeAll(), o.prm.likeOff = 0, o.prm.ahead = e.ahead, o.prm.aheadFix = e.aheadFix;
	let p = o.pieceLined[0] === !0, m = {
		nodes: dn(),
		groups: dn()
	}, h = 0, g = o.pinSide.slice(), _ = {
		unstacked: 0,
		astray: 0
	}, v = {
		unstacked: 0,
		astray: 0
	}, y, b, x = !1, S = !1, C = !1, w = !1;
	p && (f(() => o.improveAll()), m = o.finish(), h = ri(o, m), _.unstacked = o.unstacked() + o.misdrawn, _.astray = o.astray, g = o.pinSide.slice(), o.hasPinDefect(m) && (y = o.keep()), S = e.peerCost > 0 && e.usePeers <= 0 && o.copies.length > 0, C = e.shared > 0 && e.useShared <= 0 && o.sharedBoxes.length > 0, w = e.reach > 0, x = e.refineFree > 0 && ei(o), r && (S || C || w || x || u) && (b = o.keep()));
	let T = [], E = [];
	for (let e = +!!p; e < o.pieces.length; e++) {
		o.usePiece(e), f(() => {
			o.arrangeRoot(), o.improveAll();
		});
		let t = o.finish();
		v.unstacked += o.unstacked() + o.misdrawn, v.astray += o.astray, o.hasPinDefect(t) && E.push({
			idx: T.length,
			piece: e,
			snap: o.keep()
		}), T.push(t);
	}
	let D = o.pinSide.slice(), O = (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n = 1; n < i.n; n++) {
			let r = n;
			for (; i.parent[r] > 0;) r = i.parent[r];
			let a = o.piece[r] === 0 ? e[n] : D[n];
			a >= 0 && t.set(i.ids[n], s[a]);
		}
		return t;
	}, k = (e, t = T) => {
		if (t.length === 0) return e;
		let n = {
			nodes: Object.assign(dn(), e.nodes),
			groups: Object.assign(dn(), e.groups)
		}, r = 1e400, i = -1e400, a = -1e400;
		for (let e of [...Object.values(n.nodes), ...Object.values(n.groups)]) r = Math.min(r, e.x), i = Math.max(i, e.x + e.width), a = Math.max(a, e.y + e.height);
		let o = r === 1e400, s = o ? an.x : r, c = o ? an.y : a + 44, l = o ? 1800 : Math.max(1800, i - r), u = s, d = c;
		for (let e of t) {
			let t = 0, r = 0;
			for (let n of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.max(t, n.x + n.width - an.x), r = Math.max(r, n.y + n.height - an.y);
			u > s && u + t > s + l && (u = s, c = d + 44, d = c);
			let i = u - an.x, a = c - an.y;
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
	}, A = (e, t, n) => {
		if (t || E.length !== 0) return () => {
			let r = e;
			t && (o.usePiece(0), t(), o.prm.useShared = n, r = o.finish(!0), o.prm.useShared = 0);
			let i = T;
			if (E.length > 0) {
				let e = T.slice();
				for (let t of E) o.usePiece(t.piece), t.snap(), e[t.idx] = o.finish(!0);
				i = e;
			}
			return k(r, i);
		};
	}, j = k(m), M = A(m, y, 0);
	n.evals = o.evals, n.lines = o.lines, n.copies = o.copies.length, n.shared = o.sharedBoxes.length, n.alike = o.alike.length, n.unstacked = _.unstacked + v.unstacked, n.astray = _.astray + v.astray, n.mountSides = O(g);
	let N = () => ({
		mountSides: O(o.pinSide.slice()),
		unstacked: o.unstacked() + o.misdrawn + v.unstacked,
		astray: o.astray + v.astray
	}), P = (t, n, r, i) => t && n && e.refineFree > 0 ? {
		eng: o,
		restore: t,
		usePeers: r,
		useShared: i,
		parts: v,
		whole: k,
		noted: N,
		makeRepair: (e, t) => A(e, t, i)
	} : void 0, F = P(b, x, 0, 0), I = (t, n, r, i) => {
		let a = o.finish(), s = e.refineFree > 0 && ei(o), c = o.hasPinDefect(a), l = w && t !== "reached", u = c || s || l ? o.keep() : void 0;
		return {
			what: t,
			box: n,
			layout: k(a),
			estimate: ri(o, a),
			stats: N(),
			repair: A(a, c ? u : void 0, i),
			refine: P(u, s, r, i),
			reach: l ? L(u, n, r, i) : void 0
		};
	}, L = (t, n, r, i) => () => {
		if (!t) return;
		o.usePiece(0), t(), o.prm.usePeers = r, o.prm.useShared = i;
		let a = o.reachLines(e.reach, e.reachRounds) ? I("reached", n, r, i) : void 0;
		return o.prm.usePeers = 0, o.prm.useShared = 0, a;
	};
	return {
		layout: j,
		estimate: h,
		repair: M,
		refine: F,
		reach: w && b ? L(b, "", 0, 0) : void 0,
		collectOthers: (e) => {
			if (!b || !S && !C && !u) return;
			T.length > 0 && (o.usePiece(0), b()), u && t && (u(), e.push(I(t, "", 0, 0)), b());
			let r = (t, n, r) => {
				o.prm.usePeers = n, o.prm.useShared = r, r > 0 && o.flatten(o.sharedBoxes[r - 1]?.box ?? 0), o.improveAll();
				let a = r > 0 ? i.ids[o.sharedBoxes[r - 1]?.box ?? 0] ?? "" : "";
				e.push(I(t, a, n, r)), o.prm.usePeers = 0, o.prm.useShared = 0, b();
			};
			if (S && r("stacked", 1, 0), C) for (let e = 1; e <= o.sharedBoxes.length; e++) r("shared", 0, e);
			n.evals = o.evals;
		}
	};
}
// src/layout/links.ts
var fi = /* @__PURE__ */ new WeakMap();
function pi(e) {
	let t = fi.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of $t(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return fi.set(e, r), r;
}
function mi(e, t) {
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
function hi(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function gi(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function _i(e, t) {
	return hi(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * hi(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && hi(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * hi(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
// src/layout/index.ts
function vi() {
	return globalThis.__davFlowParams ?? {};
}
function yi(e) {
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
		vi()
	]);
}
function bi(e) {
	let t = gn(), n = new Set(e.groups.map((e) => e.id));
	return JSON.stringify([e.nodes.map((e) => t ? t(e.label, e.sub) : [e.label, e.sub]), e.steps.map((e) => [e.animations.map((e) => e.from === e.to && n.has(e.from) ? [e.style, e.label] : e.style), e.statics.map((e) => [e.style, e.direction])])]);
}
function xi(e) {
	return `${yi(e)}\n${bi(e)}`;
}
var Si;
function Ci(e) {
	let t = xi(e);
	return Si?.key !== t && (Si = {
		key: t,
		layout: wi(e)
	}), Si.layout;
}
function wi(e) {
	return ci(e, vi());
}
// src/scene/geometry.ts
var Ti = (e) => "points" in e, Ei = 82, Di = 16, Oi = 84, ki = 18;
function Ai(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = Oi + t * ki, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(Ei), o = i(Di), s = Ni(e, n, a, 1), c = Ni(e, n, o, 1);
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
var ji = 22;
function Mi(e, t = !0, n = !0, r = Oi) {
	let i = t ? 1 : -1, a = n ? -1 : 1, o = {
		x: t ? e.x + e.width : e.x,
		y: n ? e.y : e.y + e.height
	}, s = {
		x: o.x - i * ji,
		y: o.y
	}, c = {
		x: o.x,
		y: o.y - a * ji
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
function Ni(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var Pi = 9, Fi = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function Ii(e, t, n) {
	let r = Fi(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function Li(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var Ri = 32;
function zi(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= Ri; e++) {
		let n = Li(i, t, e / Ri);
		i.length += Fi(a, n), r.push(i.length), a = n;
	}
	return i;
}
function Bi(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? Ji((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / Ri;
		}
	}
	return 0;
}
var Vi = /* @__PURE__ */ new WeakMap();
function Hi(e) {
	let t = Vi.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: Fi(i, t)
			});
			break;
		}
		let s = Math.min(Pi, Fi(o, t) / 2, Fi(t, a) / 2), c = Ii(t, o, s), l = Ii(t, a, s);
		r.push({
			from: i,
			to: c,
			length: Fi(i, c)
		}), r.push(zi(c, t, l)), i = l;
	}
	return Vi.set(e, r), r;
}
function Ui(e) {
	return Ti(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function Wi(e) {
	if (!Ti(e)) return {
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
function Gi(e, t) {
	return Ti(e) ? Ki(e, t) : qi(e, t);
}
function Ki(e, t) {
	let n = Hi(e), r = Ji(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? Li(e, e.via, Bi(e, r)) : Ii(e.from, e.to, r);
		r -= e.length;
	}
	return Wi(e).end;
}
function qi(e, t) {
	let n = Ji(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function Ji(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function Yi(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function Xi(e, t, n) {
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
var Zi = 8, Qi = 12, $i = 12, ea = 5, ta = 7, na = 2.5, ra = 1.25, ia = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
});
function aa(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= ta ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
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
function oa(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = ia(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - Zi, !1], [e.area.x + e.area.width + Zi, !1]), e.labelArea && i.push([e.labelArea.x - Qi, !1], [e.labelArea.x + e.labelArea.width + Qi, !1]), a.push([e.badge.y, !1], [e.area.y - Zi, !1], [e.area.y + e.area.height + Zi, !1]);
	});
	for (let e of t) for (let t of [-12, $i]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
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
		xs: aa(i),
		ys: aa(a)
	};
}
function sa(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = ia(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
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
		let a = ia(t), o = ia(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function ca(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function la(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
var ua = 3.5;
function da(e) {
	return {
		x: e.x,
		y: e.y,
		width: e.width,
		height: e.height + ua
	};
}
function fa(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, ca(a, t.x) - 1);
	for (let f = Math.max(0, ca(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = p > t.y && !(i?.ys.has(p) ?? !1), h = m && (r?.ys.has(p) ?? !1), g = f < c - 1 && o[f + 1] > t.y;
		for (let o = d; o < s; o++) {
			let c = a[o];
			if (c >= l) break;
			let u = f * s + o;
			m && o < s - 1 && a[o + 1] > t.x && la(e.level, u, n, h), g && c > t.x && !(i?.xs.has(c) ?? !1) && la(e.upright, u, n, r?.xs.has(c) ?? !1);
		}
	}
}
function pa(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let s of o) {
		let o = t[s].rect, c = o.x + o.width, l = o.y + o.height, u = Math.max(0, ca(n, o.x) - 1);
		for (; u < i - 1 && (n[u] + n[u + 1]) / 2 <= o.x;) u++;
		let d = u;
		for (; d < i - 1 && (n[d] + n[d + 1]) / 2 < c;) d++;
		let f = ca(n, o.x), p = f;
		for (; p < i && n[p] < c;) p++;
		for (let t = Math.max(0, ca(r, o.y) - 1); t < a; t++) {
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
function ma(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, ca(n, o.x) - 1);
		for (let s = ca(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function ha(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, ca(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, ca(t, p - ea - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + ea) break;
				if (!(Math.abs(a - p) >= ea)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
var ga = (e) => ({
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
}), _a = { current: void 0 }, va = -1, ya = 0, ba, xa = [], Sa = [], Ca = [];
function wa(e, t) {
	for (let n of t) e[n] = void 0;
	t.length = 0;
}
function Ta(e, t, n, r) {
	let i = e.block.subarray(0, t), a = e.door.subarray(0, t), o = e.zone.subarray(0, t), s = e.use.subarray(0, t), c = e.nearUse.subarray(0, t), l = e.badge.subarray(0, t), u = e.border.subarray(0, t), d = e.unrelCrowdDirty.subarray(0, t);
	return n && (i.fill(-1), a.fill(0), o.fill(-1), s.fill(0), c.fill(0), l.fill(0), u.fill(0), d.fill(0), wa(e.routes, r)), {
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
function Ea(e) {
	return {
		level: ga(e),
		upright: ga(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function Da(e, t) {
	if (!t) return Ea(e);
	let n = _a.current, r = !0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			...Ea(t)
		}, _a.current = n, va = -1, ya = 0, xa.length = Sa.length = Ca.length = 0, r = !1;
	}
	let i = n.vertexUse.subarray(0, e), a = n.vertexDirs.subarray(0, e), o = n.vertexStraightH.subarray(0, e), s = n.vertexStraightV.subarray(0, e);
	return r && (i.fill(0), a.fill(0), o.fill(0), s.fill(0), wa(n.vertexRoutes, Ca)), {
		level: Ta(n.level, e, r, xa),
		upright: Ta(n.upright, e, r, Sa),
		vertexUse: i,
		vertexDirs: a,
		vertexStraightH: o,
		vertexStraightV: s,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function Oa(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 7 && (t[n] = 1);
	return t;
}
function ka(e, t, n, r, i = !1) {
	let a = sa(e, r, n), { xs: o, ys: s } = oa(e, t, n, a), c = o.length * s.length, l = Oa(s), u = Oa(o), d = Da(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
	if (!i || va !== m || ya < c) {
		for (let e = 0; e < h; e++) {
			let t = e * m;
			for (let n = 0; n < m; n++) f[t + n] = n, p[t + n] = e;
		}
		i && (va = m, ya = c);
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
	i && (ba = g);
	let _ = {
		xs: /* @__PURE__ */ new Set(),
		ys: /* @__PURE__ */ new Set()
	};
	e.forEach((e, t) => {
		e.groupBorder || (_.xs.add(e.station.x + e.station.width / 2), _.ys.add(e.station.y + e.station.height / 2), fa(g, da(e.area), t, g.ports[t]), e.labelArea && fa(g, da(e.labelArea), t, g.ports[t]));
	});
	for (let e of n) fa(g, e, -2), fa(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	pa(g, t), ma(g, e), ha(g, t);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * ra : r;
			S[n] = i, C[n] = x[n] === 1 ? i * na : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * na : t;
		}
	}
	return g;
}
var Aa = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, ja = (e, t, n) => e << 4 | t << 2 | n, Ma = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Na(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = Ma(r, n) - Ma(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(Ma(a, u) - Ma(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function Pa(e, t, n, r) {
	return t !== (e + 2 & 3) && r !== (n + 2 & 3) && !(e === n && t === r || e === r && t === n);
}
function Fa(e, t, n, r, i, a, o) {
	let s = r;
	return Na(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + Aa(n[s - 1], n[s], i) : -1));
}
function Ia(e, t, n) {
	n > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
}
function La(e, t, n, r, i) {
	i > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), Ia(e, t, i);
	let a = n ? r.pToY[t] : r.pToX[t], o = n ? r.W : 1, s = n ? r.nearRow : r.nearCol;
	a > 0 && s[a - 1] === 1 && Ia(e, t - o, i), s[a] === 1 && Ia(e, t + o, i);
}
function Ra(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c } = e, l = e === ba, u = 0;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (La(h, g, m, e, 1), n >= 0) {
			let e = h.routes[g];
			e ? e.push(n) : (h.routes[g] = [n], l && (m ? xa : Sa).push(g));
			let t = Aa(f, p, r);
			if (d > 0) {
				let e = ja(n, u, t), r = c[f];
				if (r ? r.push(e) : (c[f] = [e], l && Ca.push(f)), i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (u + 2 & 3) | 1 << t, u === t) {
					let e = u & 1 ? s : o;
					e[f] = Math.min(255, e[f] + 1);
				}
			}
			u = t;
		}
	}
}
function za(e, t, n) {
	let { vertexUse: r, vertexDirs: i, vertexStraightH: a, vertexStraightV: o, vertexRoutes: s } = e;
	for (let c = 0; c + 1 < t.length; c++) {
		let l = t[c], u = t[c + 1], d = Math.abs(l - u) === 1, f = d ? e.level : e.upright, p = Math.min(l, u), m = f.routes[p];
		if (m) {
			let e = m.indexOf(n);
			e !== -1 && m.splice(e, 1), m.length === 0 && (f.routes[p] = void 0);
		}
		if (La(f, p, d, e, -1), c > 0) {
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
var Ba = [
	40,
	52,
	115
], Va = new Int32Array([
	0,
	0,
	0,
	0,
	Ba[0],
	Ba[1],
	Ba[2],
	Ba[2],
	Ba[0] + Ba[1],
	Ba[1] + Ba[2],
	Ba[2] * 2,
	Ba[2] * 2
]), Ha = 4, Ua = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], Wa = 6, Ga = 1, Ka = 160, qa = 1, Ja = .25, Ya = .75, Xa = 30, Za = 40, Qa = 55, $a = 18, eo = 180, to = 2, no = [
	1,
	0,
	-1,
	0
], ro = [
	0,
	1,
	0,
	-1
], io = 0, ao = 1, oo = 2, so = 3, co = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) co[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
var lo = 0, uo = 0, fo = 0, po = /* @__PURE__ */ new Float64Array(), mo = /* @__PURE__ */ new Int32Array(), ho = /* @__PURE__ */ new Uint8Array(), go = 0, _o = /* @__PURE__ */ new Float32Array(), vo = /* @__PURE__ */ new Uint32Array(), yo = /* @__PURE__ */ new Uint32Array(), bo = /* @__PURE__ */ new Uint32Array(), xo = /* @__PURE__ */ new Uint32Array(), So = /* @__PURE__ */ new Uint32Array(), Co = /* @__PURE__ */ new Uint32Array(), wo = /* @__PURE__ */ new Float64Array(), To = /* @__PURE__ */ new Float64Array(), Eo = /* @__PURE__ */ new Uint32Array(), Do = /* @__PURE__ */ new Uint32Array(), Oo = /* @__PURE__ */ new Uint32Array(), ko = /* @__PURE__ */ new Float64Array(), Ao = 0, jo = /* @__PURE__ */ new Float64Array(), Mo = 0, No = /* @__PURE__ */ new Uint8Array(), Po = /* @__PURE__ */ new Float64Array(), Fo = /* @__PURE__ */ new Uint32Array(), Io = 0, Lo = /* @__PURE__ */ new Uint8Array(), Ro = /* @__PURE__ */ new Float64Array(), zo = /* @__PURE__ */ new Uint32Array(), Bo = /* @__PURE__ */ new Float64Array(32768);
Bo[0] = -1e400;
var Vo = /* @__PURE__ */ new Int32Array(32768), Ho = 0, Uo = 0, Wo = 0, Go = -1, Ko = 0, qo = -1, Jo = .5, Yo = 0, Xo = -1, Zo = 0, Qo = -1, $o = 0, es = -1, ts = 0, ns = -1;
function rs(e, t, n, r, i) {
	e > fo && (po = new Float64Array(e), mo = new Int32Array(e), ho = new Uint8Array(e), fo = e), t > go && (_o = new Float32Array(t * 2), vo = new Uint32Array(t * 2), yo = new Uint32Array(t), bo = new Uint32Array(t), xo = new Uint32Array(t), So = new Uint32Array(t), Co = new Uint32Array(t), wo = new Float64Array(t), To = new Float64Array(t), Eo = new Uint32Array(t), Do = new Uint32Array(t), Oo = new Uint32Array(t), ko = new Float64Array(t * 4), go = t), n + 1 > Ao && (jo = new Float64Array(n + 1), Ao = n + 1), r > Mo && (No = new Uint8Array(r), Po = new Float64Array(r), Fo = new Uint32Array(r), Mo = r), i > Io && (Lo = new Uint8Array(i), Ro = new Float64Array(i), zo = new Uint32Array(i), Io = i);
}
function is() {
	return lo >= 0xfffffff0 && (vo.fill(0), yo.fill(0), bo.fill(0), xo.fill(0), So.fill(0), Co.fill(0), Fo.fill(0), zo.fill(0), Eo.fill(0), Do.fill(0), Oo.fill(0), lo = 0), ++lo;
}
function as() {
	return uo >= 252 && (ho.fill(0), uo = 0), uo += 4;
}
function os() {
	let e = Bo.length * 2, t = new Float64Array(e);
	t.set(Bo);
	let n = new Int32Array(e);
	n.set(Vo), Bo = t, Vo = n;
}
function ss(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
var cs = (e) => e === "in" ? 2 : +(e === "out"), ls = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o = !1;
	#s = Ga;
	#c = Ja;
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
		rs(o, a, s, e.W, e.H), this.#e = e, this.#t = t, this.#n = n;
		let c = new Uint8Array(n.length), l = new Uint8Array(n.length), u = new Uint8Array(n.length);
		if (i) for (let e = 0; e < n.length; e++) {
			let t = i[e];
			t && (c[e] = t.style === "solid" ? 1 : t.style === "dashed" ? 2 : 0, l[e] = cs(vc(t, !1)), u[e] = cs(vc(t, !0)));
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
		let i = this.#e.W, a = e.from * 4 + Aa(t[0], t[1], i), o = e.to * 4 + (Aa(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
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
		let r = cs(vc(n, t));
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
			p[0] === e && c[n] === r && (d |= 1 << Aa(f[0], f[1], u)), p[1] === e && l[n] === r && (d |= 1 << (Aa(f[f.length - 2], f[f.length - 1], u) + 2 & 3));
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
				let s = n + no[a], c = i + ro[a];
				if (s < 0 || c < 0 || s >= f || c >= p) return;
				let l = !(a & 1), u = l ? m : h, d = l ? i * f + Math.min(n, s) : Math.min(i, c) * f + n;
				if (u.block[d] === -2) return;
				let g = t ? a + 2 & 3 : a, v = i * f + n, y = _.get(v) ?? (/* @__PURE__ */ new Float64Array(4)).fill(1e400), b = e * 4 + a, x = r & 1 << a ? 0 : this.#m[b] ?? 0, S = Ua[Math.min(Ua.length - 1, x)] ?? 0;
				y[g] = Math.min(y[g], o * .02 + S), _.set(v, y);
			}, y = c.get(n.x), b = c.get(i), x = l.get(n.y), S = l.get(a);
			for (let e = 0; e < p; e++) {
				let t = d[e];
				t < n.y + 18 || t > a - 12 || (y !== void 0 && v(y, e, oo, Math.abs(t - s)), b !== void 0 && v(b, e, io, Math.abs(t - s)));
			}
			for (let e = 0; e < f; e++) {
				let t = u[e];
				t < n.x + 14 || t > i - 14 || (x !== void 0 && v(e, x, so, Math.abs(t - o)), S !== void 0 && v(e, S, ao, Math.abs(t - o)));
			}
		} else {
			let n = ia(g);
			_ = /* @__PURE__ */ new Map();
			let i = (i, a, o) => {
				let s = c.get(i), u = l.get(a);
				if (s === void 0 || u === void 0) return;
				let d = (/* @__PURE__ */ new Float64Array(4)).fill(1e400);
				for (let s of o) {
					let o = 0;
					g.hasLoop && (t && s === ao || !t && s === so) && (o += Za);
					let c = t ? s + 2 & 3 : s;
					if ((g.mountedAxis === "x" && (c === so || c === ao) || g.mountedAxis === "y" && (c === oo || c === io)) && (o += Qa), !(r & 1 << c)) {
						let n = e * 4 + c, r = this.#m[n] ?? 0;
						o += Ua[Math.min(Ua.length - 1, r)] ?? 0, (t ? this.#g[n] ?? 0 : this.#h[n] ?? 0) > 0 && r >= 3 && (o += Wa);
					}
					d[s] = (Math.abs(i - n.x) + Math.abs(a - n.y)) * to + o;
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
		let r = t === 0 ? Eo : Do, i = t === 0 ? wo : To;
		if (r[n] === this.#f) return i[n];
		let a = this.#C(e, t, n, !0);
		return r[n] = this.#f, i[n] = a, a;
	}
	#E(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return Ho = 0, Uo = 0, 0;
		let s = this.#p, c = mo, l = n + 2 & 3, u = r < 0, d = r === n, f = u ? 0 : co[r << 2 | n], p = 0, m = 0, h = 0;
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
			let x = f - co[(y === l ? b : y) << 2 | n], S = n, C = c[e], w = 9;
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
					w = co[r << 2 | S] - co[o << 2 | S];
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
		return u && (Ho = m, Uo = h), p;
	}
	#D(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === so) return n >= c && n - (c + 2) < $a;
			if (r === ao) return n <= i.y && i.y - 2 - n < $a;
		}
		if (s) {
			if (r === oo) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < $a;
			}
			if (r === io) return t <= i.x && i.x - 2 - t < $a;
		}
		return !1;
	}
	#O(e) {
		let t = is();
		this.#f = t;
		let n = this.#p, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = e.style === "solid" ? 1 : e.style === "dashed" ? 2 : 0, u = cs(vc(e, !1)), d = cs(vc(e, !0));
		for (let e = 0; e < r.length; e++) {
			let t = r[e], f = t[0], p = t[1];
			if (f === s && p === c || f === c && p === s) n[e] = 2;
			else if (f === s || f === c || p === s || p === c) {
				let t = a[e], r = o[e], m = f === s && u !== 0 && t === u || p === c && d !== 0 && r === d, h = f === c && d !== 0 && t === d || p === s && u !== 0 && r === u, g = l !== 0 && i[e] === l && (m || h);
				n[e] = g ? m ? 3 : 4 : 1;
			} else n[e] = 0;
		}
		let f = jo;
		f.fill(Ha, 0, Ao), e.contained !== !0 && (f[0] = 1);
		for (let t of e.home) t + 1 < f.length && (f[t + 1] = 1);
		let { W: p, pToX: m, pToY: h, nearRow: g, nearCol: _ } = this.#e, v = yo, y = bo, b = xo, x = So, S = Co, C = Fo, w = zo, T = this.#d, E = this.#l, D = E ? E[0] : 0, O = E ? E[1] : p - 1, k = E ? E[2] : 0, A = E ? E[3] : this.#e.H - 1, j = !1, M = (e) => {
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
		let l = this.#e, { xs: u, ys: d, W: f, vertexUse: p, vertexRoutes: m } = l, h = this.#t[e.from], g = this.#t[e.to], _ = g.groupBorder, v = t[0], y = Aa(v, t[1], f), b = r.get(v)?.[y] ?? 1e400;
		if (!Number.isFinite(b)) return 1e400;
		let x = jo, S = this.#p, C = y, w = 0, T = t.length - 1;
		for (let r = 0; r < T; r++) {
			let v = t[r], y = t[r + 1], E = Aa(v, y, f), D = v / f | 0, O = v - D * f, k = y / f | 0, A = y - k * f, j = !(E & 1), M = j ? l.level : l.upright, N = j ? D * f + Math.min(O, A) : Math.min(D, k) * f + O, P = M.block[N];
			if (P === -2 || P >= 0 && (P !== e.from && P !== e.to || M.door[N] === 0)) return 1e400;
			let F = Math.abs(j ? u[A] - u[O] : d[k] - d[D]), I = x[M.zone[N] + 1], L = j ? D === o && h.mountedAxis !== "y" || D === c && g.mountedAxis !== "y" : O === a && h.mountedAxis !== "x" || O === s && g.mountedAxis !== "x", R = M.border[N] === 1 && !L, z = this.#o && (j ? So : Co)[N] === n ? this.#s : 1, ee = F * I * (M.badge[N] === 1 ? ra : 1) * (R ? na : 1) * z * (M.nearUse[N] === 0 ? 1 : 1 + this.#T(M, +!j, N)), B = w;
			if (r > 0 && E !== C) {
				ee += Ba[Math.min(2, w)], B = Math.min(3, w + 1);
				let t = u[O], n = d[D];
				this.#D(e.to, t, n, E) && (ee += eo), this.#D(e.from, t, n, C + 2 & 3) && (ee += eo);
			}
			if (r > 0 && p[v] !== 0) {
				let e = m[v];
				if (e) {
					let n = C + 2 & 3, i = E === C, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = S[s >> 4];
						if (c === 2) continue;
						let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
						c === 0 && Pa(n, E, l, u) && (a += qa), E !== l && E !== u && (c === 3 && n === l || c === 4 && n === u || (n !== l && n !== u ? i && u === (l + 2 & 3) : Fa(m, s, t, r, f, C, E)) && (a += c === 0 ? 1 : this.#c));
					}
					ee += Ka * a;
				}
			}
			let te = i.get(y)?.[E] ?? 1e400;
			if (r === T - 1 && !Number.isFinite(te)) return 1e400;
			Number.isFinite(te) && (ee += te + (!_ && E === so ? Xa : 0)), r === 0 && !h.groupBorder && E === ao && (ee += Xa), b += ee, C = E, w = B;
		}
		return b;
	}
	#A(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = ia(n), a = ia(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0;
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
	reroute(e, t, n, r, i, a = 0, o = 0, s = 0, c = !1, l = Ga, u = 255, d, f = Ja) {
		this.#s = l, this.#c = f, this.#l = d;
		let p = this.#A(e), m = this.#k(e, t, p.run, p.starts, p.goals, p.startX, p.startY, p.goalX, p.goalY);
		return r && m <= n + 1e-9 ? { skipped: !0 } : (i && s > 0 && i.fill(0, a, a + s), {
			skipped: !1,
			path: this.#R(e, p.run, p.starts, p.goals, p.startX, p.startY, p.goal, p.goalX, p.goalY, c ? m - 1e-7 : 1e400, i, a, o, u, d),
			oldCost: m
		});
	}
	find(e, t, n = 0, r = 0, i = 0, a = Ga) {
		this.#s = a, this.#c = Ja, this.#l = void 0;
		let o = this.#A(e);
		return t && i > 0 && t.fill(0, n, n + i), this.#R(e, o.run, o.starts, o.goals, o.startX, o.startY, o.goal, o.goalX, o.goalY, 1e400, t, n, r, 255, void 0);
	}
	#j(e, t, n, r) {
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = Oo, m = ko, h = Lo, g = No, _ = Po, v = Ro;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = this.#o && this.#s < 1, b = this.#s, x = Fo, S = zo, C = (e, n, r, i, a, o) => {
			if (!y) {
				for (let t = 0; t < r; t++) {
					let r = n[t];
					e[t] = r < a ? a - r : r > o ? r - o : 0;
				}
				return;
			}
			let s = ss(n, a), c = ss(n, o + 1e-9) - 1;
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
			ss(i, e.station.x - 20),
			ss(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			ss(a, e.station.y - 20),
			ss(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[Yo, Xo, Zo, Qo] = k(u), [$o, es, ts, ns] = k(d), Wo = w, Go = T, Ko = E, qo = D, Jo = O;
	}
	#M(e, t, n, r, i, a, o, s, c, l, u) {
		let { pToX: d, pToY: f } = this.#e, p = po, m = mo, h = ho, g = Lo, _ = No, v = Po, y = Ro, b = Wo, x = Go, S = Ko, C = qo, w = Jo, T = Ba[0], E = Ba[1], D = o <= 3, O = 0;
		for (let [k, A] of e) {
			let e = f[k], j = d[k];
			if (j < s || j > c || e < l || e > u) continue;
			let M = v[j] + y[e] + w;
			for (let s = 0; s < 4; s++) {
				let c = A[s];
				if (!Number.isFinite(c)) continue;
				let l = M;
				if (!r) {
					let r = s === io ? g[e] === 1 && t >= j ? 0 : C >= j ? 1 : 2 : s === oo ? g[e] === 1 && t <= j ? 0 : S <= j ? 1 : 2 : s === ao ? _[j] === 1 && n >= e ? 0 : x >= e ? 1 : 2 : _[j] === 1 && n <= e ? 0 : b <= e ? 1 : 2;
					if (D && r > o) continue;
					r === 1 ? l += T : r === 2 && (l += T + E);
				}
				let u = c + l;
				if (u > a) continue;
				let d = (k * 4 + s) * 4;
				p[d] = c, m[d] = -1, h[d] = i, O + 1 >= Bo.length && os();
				let f = Bo, v = Vo, y = ++O, w = y >> 1, N = f[w];
				for (; N > u;) f[y] = N, v[y] = v[w], y = w, w = y >> 1, N = f[w];
				f[y] = u, v[y] = d;
			}
		}
		return O;
	}
	#N(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? yo : bo)[t] === n ? (e === 0 ? Eo : Do)[t] === n ? (e === 0 ? wo : To)[t] : this.#T(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#w(r, e, t);
	}
	#P(e, t, n, r) {
		let i = e << 1 | n;
		if (vo[i] === r) return _o[i];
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
		return vo[i] = r, _o[i] = a, _o[i];
	}
	#F(e, t) {
		let n = mo, r = [];
		for (let t = e; t !== -1; t = n[t]) r.push(t >> 4);
		return this.lastOptimalCost = t, r.reverse();
	}
	#I(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#D(t, o, s, a) && (c += eo), this.#D(e, o, s, i) && (c += eo), c;
	}
	#L(e, t, n) {
		let r = this.#e.vertexRoutes[e];
		if (!r) return 0;
		let i = this.#p, a = t + 2 & 3, o = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			i[t >> 4] === 0 && Pa(a, n, (t >> 2 & 3) + 2 & 3, t & 3) && o++;
		}
		return o;
	}
	#R(e, t, n, r, i, a, o, s, c, l, u, d, f, p = 255, m) {
		let h = this.#e, { W: g, vertexUse: _, pToX: v, pToY: y } = h, b = this.#t[e.from], x = this.#t[e.to], S = !!x.groupBorder, C = !!b.groupBorder;
		this.#j(e, t, r, o);
		let w = po, T = mo, E = ho, D = as(), O = D + 2, k = Oo, A = jo, j = Lo, M = No, N = Po, P = Ro, F = Wo, I = Go, L = Ko, R = qo, z = Jo, ee = Va, B = l, te = h.level.block, ne = h.level.zone, re = h.level.plainBase, ie = h.level.fullBase, ae = h.level.nearUse, oe = h.upright.block, se = h.upright.zone, ce = h.upright.plainBase, le = h.upright.fullBase, V = h.upright.nearUse, ue = this.#o && this.#s < 1, de = this.#s, H = b.mountedAxis === "y" ? -1 : a, fe = x.mountedAxis === "y" ? -1 : c, pe = b.mountedAxis === "x" ? -1 : i, U = x.mountedAxis === "x" ? -1 : s, W = e.from, G = e.to, K = m ? m[0] : 0, q = m ? m[1] : g - 1, me = m ? m[2] : 0, he = m ? m[3] : h.H - 1, ge = p <= 3, J = this.#M(n, s, c, S, D, B, p, K, q, me, he), _e = Bo, ve = Vo, ye = _e.length;
		for (; J > 0 && !(_e[1] > B);) {
			let e = ve[1], n = J--;
			if (n > 1) {
				let e = _e[n], t = ve[n];
				_e[n] = 1e400;
				let r = 1, i = J >> 1;
				for (; r <= i;) {
					let t = r << 1, n = t + Number(_e[t + 1] < _e[t]), i = _e[n];
					if (i >= e) break;
					_e[r] = i, ve[r] = ve[n], r = n;
				}
				_e[r] = e, ve[r] = t;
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
			if (!x && (S || (l & 1 ? a === c : o === s)) && k[i] === t && Number.isFinite(ko[i * 4 + l])) return this.#F(e, b);
			let be = l + 2 & 3, xe = a === H || a === fe, Se = o === pe || o === U, Ce = x ? 0 : _[i], we = !1, Te = o >= Yo && o <= Xo && a >= Zo && a <= Qo || o >= $o && o <= es && a >= ts && a <= ns, Ee = x ? l + 1 : 4;
			for (let n = x ? l : 0; n < Ee; n++) {
				if (n === be) continue;
				let r = o, u = a, d, f, _, v = n & 1;
				if (v === 0) {
					if (n === io) {
						if (o >= q) continue;
						r = o + 1, d = i + 1, f = i;
					} else {
						if (o <= K) continue;
						r = o - 1, d = i - 1, f = i - 1;
					}
					let e = te[f];
					if (e !== -1 && (e === -2 || e !== W && e !== G || h.level.door[f] === 0)) continue;
					_ = (xe ? re[f] : ie[f]) * A[ne[f] + 1], ue && So[f] === t && (_ *= de);
				} else {
					if (n === ao) {
						if (a >= he) continue;
						u = a + 1, d = i + g, f = i;
					} else {
						if (a <= me) continue;
						u = a - 1, d = i - g, f = i - g;
					}
					let e = oe[f];
					if (e !== -1 && (e === -2 || e !== W && e !== G || h.upright.door[f] === 0)) continue;
					_ = (Se ? ce[f] : le[f]) * A[se[f] + 1], ue && Co[f] === t && (_ *= de);
				}
				let y = 0, H = m;
				if (n !== l) {
					if (ge && m >= p) continue;
					y = m === 0 ? 40 : m === 1 ? 52 : 115, H = ge || m < 2 ? m + 1 : 2, Te && (y += this.#I(W, G, o, a, be, n));
				}
				let fe = 0, pe = !1;
				if ((S || (v === 0 ? r === s : u === c)) && k[d] === t) {
					let e = ko[d * 4 + n];
					Number.isFinite(e) && (fe = e + (!S && n === so ? Xa : 0), pe = !0);
				}
				x && !C && n === ao && (fe += Xa);
				let U = b + (_ + y + fe), Ee = d << 4 | n << 2 | H, De = E[Ee] >= D ? w[Ee] : 1e400;
				if (De <= U) continue;
				if (H > 0) {
					let e = Ee - H;
					if (E[e] >= O) {
						let t = w[e];
						if (t <= U) continue;
						t < De && (De = t);
					}
					if (H >= 2) {
						if (E[e + 1] >= O) {
							let t = w[e + 1];
							if (t <= U) continue;
							t < De && (De = t);
						}
						if (H === 3 && E[e + 2] >= O) {
							let t = w[e + 2];
							if (t <= U) continue;
							t < De && (De = t);
						}
					}
				}
				let Oe = 0;
				if (!S && !pe) {
					let e = v === 0 ? n === io ? j[a] === 1 && s >= r ? 0 : R >= r ? 1 : 2 : j[a] === 1 && s <= r ? 0 : L <= r ? 1 : 2 : n === ao ? M[o] === 1 && c >= u ? 0 : I >= u ? 1 : 2 : M[o] === 1 && c <= u ? 0 : F <= u ? 1 : 2;
					if (ge && H + e > p) continue;
					Oe = ee[e << 2 | H];
				}
				let ke = pe ? 0 : N[r] + P[u] + z + Oe;
				if (U + ke > B) continue;
				if ((v === 0 ? ae[f] : V[f]) !== 0) {
					let e = v === 0 ? h.level : h.upright, n = (v === 0 ? yo : bo)[f] !== t && e.unrelCrowdDirty[f] === 0 ? e.unrelCrowd[f] : this.#N(v, f, t);
					if (_ *= 1 + n, U = b + (_ + y + fe), U >= De || U + ke > B) continue;
				}
				if (Ce !== 0) {
					let r = h.vertexDirs[i];
					if (r !== 0) {
						let a = h.vertexStraightH[i], o = h.vertexStraightV[i], s = Ce < 255 && Ce === a + o, c = 1 << be, u;
						if (n === l && (s || (r & c) === 0)) {
							let e = v === 0 ? o : a;
							u = e === 0 && Ce < 255 ? 0 : xo[i] === t ? this.#P(i, n, v, t) : e;
						} else if ((r & c) === 0) u = 0;
						else if (s) we ||= (this.#E(e, i, l, -1, 0), !0), u = n === (l + 3 & 3) ? Ho : Uo;
						else {
							let t = Math.min(B - ke, De);
							u = this.#E(e, i, l, n, (t - U) / Ka + 1e-9);
						}
						if (n !== l && !s && (u += qa * this.#L(i, l, n)), u > 0 && (U = b + (_ + y + Ka * u + fe), U >= De || U + ke > B)) continue;
					}
				}
				pe && U + 1e-6 < B && (B = U + 1e-6);
				let Ae = U + ke;
				E[Ee] = O, w[Ee] = U, T[Ee] = e, J + 1 >= ye && (os(), _e = Bo, ve = Vo, ye = _e.length);
				let je = ++J, Me = je >> 1, Ne = _e[Me];
				for (; Ne > Ae;) _e[je] = Ne, ve[je] = ve[Me], je = Me, Me = je >> 1, Ne = _e[Me];
				_e[je] = Ae, ve[je] = Ee;
			}
		}
		this.lastOptimalCost = 1e400;
	}
}, us = 48;
function ds(e, t = us, n = 76) {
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
var fs = 7, ps = 18, ms = 9, hs = 10, gs = 28, _s = 30, vs = 4, ys = 40, bs = 76, xs = 96, Ss = 18, Cs = 20, ws = 3.5, Ts = 5, Es = .5, Ds = 6, Os = 4, ks = (e, t) => e < 0 || e === t ? 0 : e === (t + 3 & 3) ? -1 : 1;
function As(e, t, n, r, i) {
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
	let p = (e, t, n) => t >= 0 && t < n.length ? Aa(e, n[t], i) : -1, m = e[d], h = Aa(e[d - 1], m, i), g = ks(p(m, d + 1, e), h) - ks(p(m, f + s, t), h), _ = e[l], v = Aa(e[l + 1], _, i), y = ks(p(_, u - s, t), v) - ks(p(_, l - 1, e), v), b = Math.sign(g), x = Math.sign(y), S = b !== 0 && x !== 0 && b !== x ? b * .1 : b && x ? b * 2 : b || x || -1;
	return {
		lo: l,
		hi: d,
		left: S
	};
}
function js(e) {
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
function Ms(e, t, n, r) {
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
	return i && a > ys ? a : void 0;
}
function Ns(e, t, n, r) {
	for (let i of r) {
		let r = i.station.x + i.station.width / 2, a = i.station.y + i.station.height / 2;
		if (t && Math.abs(n - r) < 1 && e.some((e) => e.lo < a - .5 && Math.abs(e.hi - a) < 1)) return "negative";
		if (!t && Math.abs(n - a) < 1 && e.some((e) => e.hi > r + .5 && Math.abs(e.lo - r) < 1)) return "positive";
	}
}
function Ps(e, t) {
	for (let n of e.st) {
		let e = n.e;
		if (e) for (let n of t.st) {
			let t = n.e;
			if (t && (e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to)) return !0;
		}
	}
	return !1;
}
function Fs(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i], o = i * n;
		for (let s = 0; s < n; s++) {
			let c = t[o + s];
			if (i === s || c === 0 || Math.abs(c) >= Es) continue;
			let l = e[s];
			if (Ps(a, l)) continue;
			let u = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === s || !Ps(e[r], l)) continue;
				let n = t[o + r];
				Math.abs(n) >= Es && (u += Math.sign(n));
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
function Is(e, t) {
	return !(e.al && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.ah && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.al && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.ah && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function Ls(e) {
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
function Rs(e, t, n, r, i, a) {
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
		let r = +(n.style === "dashed"), i = vc(n, !1), a = vc(n, !0);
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
		return !!s && !!c && a.r !== o.r && !(s.from === c.from && s.to === c.to || s.from === c.to && s.to === c.from) && u(a, s, r, i) === u(o, c, r, i) && Is(a, o);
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
				if (Math.abs(a) < Es) continue;
				let o = i(n, r);
				if (Math.abs(o) >= Es && Math.sign(a) !== Math.sign(o)) return !0;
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
		let a = (t, n) => Math.max(e[t].lo, e[n].lo) - Math.min(e[t].hi, e[n].hi) >= ps, s = (e, n) => t[e].some((t) => t.is.includes(n) && d(e, n, t.h, t.rr)), c = (e, t, i) => n.has((e * r + t) * 2 + +(i === "dashed")), u = (t, n) => {
			let r = e[t], i = e[n], a = r.e, o = i.e;
			return !!a?.style && !!o && a.style === o.style && r.td === i.td && !a.bothWays && !o.bothWays && c(a.from, o.to, a.style) && c(o.from, a.to, a.style) && Is(r, i);
		}, m = (t, n) => {
			let r = e[t], i = e[n], a = r.td === 1 ? r.lo < i.lo : r.hi > i.hi, o = (a ? r : i).e, s = (a ? i : r).e;
			return !!o?.style && !!s && (o.from === s.from || o.to === s.to || c(o.from, s.to, o.style));
		}, h = (e, t, n) => {
			for (let r = 0; r < o; r++) {
				if (n.has(r)) continue;
				let a = i(e, r);
				if (Math.abs(a) < Es) continue;
				let o = i(t, r);
				if (Math.abs(o) >= Es && Math.sign(a) !== Math.sign(o)) return !0;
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
		v.push(Ls(t.map((t) => {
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
var zs = /* @__PURE__ */ new Float64Array(256);
function Bs(e, t, n, r, i, a, o, s, c) {
	let { up: l, fx: u } = e, d = (e) => {
		let d = e.length;
		if (d < 2) return;
		for (let t = 0; t < d; t++) e[t].gi = t;
		let f = d * d;
		zs.length < f && (zs = new Float64Array(Math.max(f, zs.length * 2)));
		let p = zs;
		p.fill(9, 0, f);
		let m = (n, r) => {
			if (n === r) return 0;
			let i = n * d + r, a = p[i];
			return a === 9 && (a = t(e[n], e[r], l), p[i] = a, p[r * d + n] = a === 0 ? 0 : -a), a;
		}, h = Rs(e, n, i, a, m, c);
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
					n !== 0 && (Math.abs(n) >= Es ? (r += n, i++) : (a += n, o++));
				}
				let s = i > 0 && r !== 0 ? r : o > 0 ? a / o : 0;
				_[e * g + n] = s, _[n * g + e] = s === 0 ? 0 : -s;
			}
		}
		Fs(h, _, g);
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
		let w = r.length > 0 ? Ns(e, l, u, r) : void 0, T = C && !w ? Ms(e, l, u, n) : void 0, E = T === void 0 ? 0 : Math.min(xs, T), D = w ? Math.min(Cs, Math.max(Ss, S * vs)) : T === void 0 ? C ? Math.min(ys, Math.max(gs, S * vs)) : Math.max(_s, S * vs) : Math.min(E, Math.max(Math.min(bs, E), S * vs)), O = T === void 0 ? C && !w && S <= 2 && js(b) ? ms : fs : hs, k = Math.min(O, D / S), A = 0;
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
			for (let e of n) e.groupBorder || (c(e.area, 1.5, ua), e.labelArea && c(e.labelArea, 1.5, ua));
			let d = (e) => {
				e < u ? t = Math.max(t, e + Ts - u) : e > u && (r = Math.min(r, e - Ts - u));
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
			if (r - t >= S * (ws + .05)) {
				k = Math.max(ws, Math.min(k, (r - t) / S));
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
function Vs(e, t) {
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
function Hs(e, t, n, r) {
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
function Us(e, t) {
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
function Ws(e, t) {
	if (!e.rs && !t.rs) return e.r === t.r;
	if (!e.rs) return t.rs.has(e.r);
	if (!t.rs) return e.rs.has(t.r);
	for (let n of e.rs) if (t.rs.has(n)) return !0;
	return !1;
}
function Gs(e) {
	let t = (e, t, n, r) => {
		let i = 0;
		for (let a of e.st) for (let e of n.st) i += Hs(a, t, e, r);
		return Math.sign(i);
	};
	for (let n of [!1, !0]) {
		let r = Us(e, n), i = r.length;
		if (i < 2) continue;
		let a = (e) => e.fx + e.st[0].o, o = new Int32Array(i), s = (e) => {
			let t = e;
			for (; o[t] !== t;) t = o[t];
			return o[e] = t, t;
		};
		for (let e = 0; e < Os; e++) {
			r.sort((e, t) => a(e) - a(t) || e.fx - t.fx || e.lo - t.lo);
			for (let e = 0; e < i; e++) o[e] = e;
			let e = [];
			for (let t = 0; t < i; t++) {
				let n = r[t], c = a(n);
				for (let l = t + 1; l < i; l++) {
					let i = r[l], u = a(i) - c;
					if (u > fs + .01) break;
					Math.min(n.hi, i.hi) - Math.max(n.lo, i.lo) <= Ds || Ws(n, i) || (o[s(l)] = s(t), n.fx !== i.fx && u < fs - .01 && e.push(t));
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
				Vs(n, e.slice(0, -1).map((t, i) => {
					let a = r[t], o = r[e[i + 1]];
					return a.fx === o.fx ? n[i + 1] - n[i] : fs;
				})).forEach((t, n) => {
					let i = r[e[n]], a = t - i.fx;
					for (let e of i.st) e.o = a, e.sh = !0;
				});
			}
		}
	}
}
var Ks = 300, qs = 2 * fs, Js = 40, Ys = 20, Xs = ps, Zs = 24, Qs = 20, $s = 10, ec = 14, tc = 8, nc = 12, rc = 6, ic = 42, ac = [[
	0,
	0,
	0
]];
function oc(e, t, n, r) {
	let i = [];
	for (let e of t) e.groupBorder || (i.push([
		e.area,
		tc,
		!1
	]), e.labelArea && i.push([
		e.labelArea,
		tc,
		!1
	]));
	for (let e of r) i.push([
		e,
		rc,
		!1
	]);
	for (let e of n) i.push([
		e.rect,
		nc,
		!0
	]);
	i.push([
		ds(i.map((e) => e[0]), ic, 0),
		0,
		!1
	]);
	let a = (e) => e.fx + e.st[0].o, o = (e) => [Math.min(...e.st.map((e) => e.lo + (e.a0?.o ?? 0))), Math.max(...e.st.map((e) => e.hi + (e.a1?.o ?? 0)))], s = (e) => e.st.some((e) => e.pt), c = (e) => e.st.flatMap((e) => [...e.e && e.as ? [e.e.from] : [], ...e.e && e.ae ? [e.e.to] : []]), l = (e) => e.st[0].e?.style, u = (e, t) => e.st.some((e) => e.a0 !== void 0 && Math.abs(e.lo + e.a0.o - t) <= .5 || e.a1 !== void 0 && Math.abs(e.hi + e.a1.o - t) <= .5), d = (e, t, n) => {
		if (n >= Ks) return !0;
		let r = Math.max(e.span[0], t.span[0]), i = r + n;
		return n > 0 && u(e.item, r) && u(t.item, r) && u(e.item, i) && u(t.item, i);
	}, f = (e, t) => {
		let n = 0;
		for (let r of e.st) for (let e of t.st) {
			let t = r.lo + (r.a0?.o ?? 0), i = r.hi + (r.a1?.o ?? 0), a = e.lo + (e.a0?.o ?? 0), o = e.hi + (e.a1?.o ?? 0), s = Math.max(t, a), c = Math.min(i, o);
			if (c - s <= Ds) continue;
			let l = t < s - .5, u = i > c + .5, d = a < s - .5, f = o > c + .5;
			l !== u && d !== l && f !== u && (n = Math.max(n, c - s));
		}
		return n;
	};
	for (let n of [!1, !0]) {
		let r = Us(e, n).map((e) => ({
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
				if (!i || !r.e || g(cc(i, r)) <= n) return !1;
				let a = t[i === r.a0 == (r.td === 1) ? r.e.from : r.e.to].station, o = a.x + a.width / 2, s = a.y + a.height / 2;
				return o > e.x && o < e.x + e.width && s > e.y && s < e.y + e.height;
			})), y = 1e400, b = s ? c(l) : [];
			for (let e of b) {
				let { station: r, groupBorder: i } = t[e];
				if (i) {
					let e = n ? i.x : i.y, t = e + (n ? i.width : i.height);
					y = Math.min(y, g(l.fx) + $s), y = Math.min(y, Math.max(g(e), g(t)) - nc);
				} else {
					let e = n ? r.x + r.width / 2 : r.y + r.height / 2;
					y = Math.min(y, g(e) + $s);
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
				let i = r === e.a0 == (e.td === 1), a = (r === e.a0 ? e.lo : e.hi) + r.o, o = r.a0 === e ? r.hi : r.lo, s = fc(n ? {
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
				}, t[i ? e.e.from : e.e.to]), c = g(n ? s.x : s.y), l = i && !e.e.bothWays ? Xs : Zs;
				c > 0 && (y = Math.min(y, c - l));
			}
			for (let t of r) {
				let n = g(a(t.item)), r = Math.min(m, t.span[1]) - Math.max(f, t.span[0]);
				n > .01 && r > 0 && (y = Math.min(y, n - (d(e, t, r) ? Js : fs)), b.length > 0 && c(t.item).some((e) => b.includes(e)) && (y = Math.min(y, n - ec)));
			}
			for (let { t: e, pos: t } of u) {
				if (t < f - .5 || t > m + .5) continue;
				let n = g(e.lo + (e.a0?.o ?? 0)), r = g(e.hi + (e.a1?.o ?? 0)), i = Math.max(n, r), a = Math.min(n, r);
				i > .01 && (y = Math.min(y, (a < .01 ? i : a) - Xs));
			}
			for (let e of l.st) for (let t of [e.a0, e.a1]) {
				let n = t && p.get(t);
				if (!t || n === void 0 || g(cc(t, e)) >= 0) continue;
				let r = t.e?.style, i = lc(u.flatMap(({ t: e, pos: t }) => e.e?.style === r && Math.abs(t - n) < .5 ? [_(e)] : []));
				for (let { t: e, pos: t } of u) {
					let a = Math.abs(t - n);
					if (e.e?.style !== r || a < .5 || a >= qs || l.st.some((t) => t.a0 === e || t.a1 === e)) continue;
					let [o, s] = _(e);
					if (s <= 0) continue;
					let c = Qs - i.reduce((e, [t, n]) => e + uc(t, n, o, s), 0);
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
				let t = e - nc, n = e + nc;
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
			return S[0]?.[0] === 0 ? S : [...ac, ...S];
		}, h = [];
		r.forEach((e, t) => {
			for (let n = t + 1; n < r.length; n++) {
				let t = r[n], i = a(t.item) - a(e.item);
				if (i >= qs) break;
				if (!(i <= .5 || l(e.item) !== l(t.item) || Ws(e.item, t.item))) {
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
			if (o >= qs) continue;
			let c = Js - o, [l, u] = sc(n || !s(r.item) ? m(r, -1, n) : ac, n || !s(i.item) ? m(i, 1, n) : ac, c);
			if (!(o + l + u < Ys)) {
				for (let e of r.item.st) e.o -= l;
				for (let e of i.item.st) e.o += u;
			}
		}
	}
}
function sc(e, t, n) {
	let r = (e, [t, n]) => Math.min(Math.max(e, t), n), i = [0, 0], a;
	for (let o of e) for (let e of t) {
		let t = r(n - r(n / 2, e), o), s = r(n - t, e), c = t + s, l = [
			n - Math.min(c, n),
			o[2] + e[2],
			c,
			Math.abs(t - s)
		];
		(!a || dc(l, a)) && (i = [t, s], a = l);
	}
	return i;
}
function cc(e, t) {
	return e.a0 === t ? e.hi + (e.a1?.o ?? 0) : e.lo + (e.a0?.o ?? 0);
}
function lc(e) {
	let t = [];
	for (let [n, r] of [...e].sort((e, t) => e[0] - t[0])) {
		let e = t[t.length - 1];
		e && n <= e[1] ? e[1] = Math.max(e[1], r) : t.push([n, r]);
	}
	return t;
}
function uc(e, t, n, r) {
	return Math.max(0, Math.min(t, r) - Math.max(e, n));
}
function dc(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n] - t[n];
		if (r < -1e-9) return !0;
		if (r > 1e-9) return !1;
	}
	return !1;
}
function fc(e, t, n) {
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
function pc(e) {
	let t = new Int32Array(e.length);
	for (let n = 1; n < e.length; n++) {
		let r = e[n - 1], i = e[n];
		t[n] = i - r < .2 && i.toFixed(1) === r.toFixed(1) ? t[n - 1] : n;
	}
	return t;
}
function mc(e, t, n, r, i, a, o, s) {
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
function hc(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n.a0 = n.td === 1 ? e[t - 1] : e[t + 1], n.a1 = n.td === 1 ? e[t + 1] : e[t - 1];
	}
}
function gc(e, t, n, r, i, a, o, s, c, l) {
	let u = s.filter((e) => e.hasLoop && !e.groupBorder), d = s.length + 1, f = /* @__PURE__ */ new Set();
	for (let e of o.values()) {
		if (!e.style) continue;
		let t = +(e.style === "dashed");
		f.add((e.from * d + e.to) * 2 + t), e.bothWays && f.add((e.to * d + e.from) * 2 + t);
	}
	let p = 1, m = () => p++;
	for (let e of i) Bs(e, a, s, u, f, d, c, l, m);
	Gs(i), oc(i, s, c, l);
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
		l[0] = fc(l[0], l[1], s[a.from]), l[u] = fc(l[u], l[u - 1], s[a.to]), h.set(e[i], {
			points: l,
			shared: o.map((e) => e.sh)
		});
	}
	return h;
}
function _c(e, t, n, r, i = [], a = []) {
	let { xs: o, ys: s, W: c } = t, l = new Map(n.map((e) => [e.id, e])), u = pc(o), d = pc(s), f = Array(o.length), p = Array(s.length), m = [], h = [], g = [], _ = [], v = [], y = [];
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
			let n = x[t], o = x[t + 1], s = n.x === o.x, c = a[t], l = b[t], h = a[t + 1], g = b[t + 1], _ = mc(e, r, x, t, s ? c : l, i[t], s ? Math.min(l, g) : Math.min(c, h), s ? Math.max(l, g) : Math.max(c, h));
			S.push(_);
			let v = s ? u[c] : d[l], y = s ? f : p, C = y[v];
			C ? C.st.push(_) : (C = {
				up: s,
				fx: s ? n.x : n.y,
				st: [_]
			}, y[v] = C, m.push(C));
		}
		hc(S), v.push(S);
	}
	return gc(h, _, v, y, m, (e, t, n) => {
		if (e.r === t.r || e.fx !== t.fx) return 0;
		let r = Math.max(e.li, t.li);
		if (r >= Math.min(e.xi, t.xi)) return 0;
		let i = e.r > t.r, a = i ? t : e, o = i ? e : t, s = a.td === 1 ? a.k0 + (r - a.li) : a.k0 + (a.xi - r - 1), l = o.td === 1 ? o.k0 + (r - o.li) : o.k0 + (o.xi - r - 1), { left: u } = As(g[a.r], g[o.r], s, l, c), d = (n ? a.td === -1 : a.td === 1) ? u : -u;
		return i ? -d : d;
	}, l, r, i, a);
}
// src/scene/route.ts
function vc(e, t) {
	return t ? e.bundleTo ?? "in" : e.bundleFrom ?? (e.bothWays ? "in" : "out");
}
var yc = 2, bc = 250, xc = 250, Sc = 400, Cc = 40, wc = .05;
function Tc(e, t, n, r) {
	return e * bc + t * xc + (n >= 3 ? Sc : 0) + n * Cc + r * wc;
}
function Ec(e, t) {
	if (!e.style || e.style !== t.style || e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from) return 0;
	let n = vc(e, !1), r = vc(e, !0), i = vc(t, !1), a = vc(t, !0);
	return e.from === t.from && n !== "none" && n === i || e.to === t.to && r !== "none" && r === a ? 1 : e.from === t.to && n !== "none" && n === a || e.to === t.from && r !== "none" && r === i ? 2 : 0;
}
function Dc(e, t) {
	return Ec(e, t) !== 0;
}
function Oc(e, t, n, r, i) {
	let a = Ec(e, t);
	return a === 1 && n === r || a === 2 && n === i;
}
function kc(e, t) {
	return e.from !== t.from && e.from !== t.to && e.to !== t.from && e.to !== t.to;
}
function Ac(e, t, n) {
	let { W: r, vertexUse: i, vertexRoutes: a } = t, o = new Int32Array(n.length), s = new Int32Array(n.length);
	for (let t = 0; t < n.length; t++) {
		let c = e[t];
		if (!c || c.length < 2) continue;
		let l = n[t], u = 0, d = Aa(c[0], c[1], r);
		for (let e = 1; e + 1 < c.length; e++) {
			let o = c[e], f = Aa(o, c[e + 1], r);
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
						Pa(o, f, _, v) && kc(l, g) && (s[t] = (s[t] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1), f !== _ && f !== v && (Oc(l, g, o, _, v) || (o !== _ && o !== v ? u && v === (_ + 2 & 3) : Fa(a, m, c, e, r, d, f)) && (s[t] = (s[t] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1));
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
var jc = /* @__PURE__ */ new WeakMap();
function Mc(e) {
	return jc.get(e);
}
function Nc(e, t, n) {
	let { xs: r, ys: i, pToX: a, pToY: o } = n, s = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let t = [];
		for (let e = 0; e < n.length; e++) {
			let s = n[e], c = n[e - 1], l = n[e + 1];
			(c === void 0 || l === void 0 || s - c !== l - s) && t.push([r[a[s]], i[o[s]]]);
		}
		s.set(e, t);
	}
	return jc.set(e, s), e;
}
function Pc(e, t) {
	let n = e[t.from].station, r = e[t.to].station;
	return Math.abs(n.x + n.width / 2 - (r.x + r.width / 2)) + Math.abs(n.y + n.height / 2 - (r.y + r.height / 2));
}
var Fc = /* @__PURE__ */ new WeakMap(), Ic = (e, t) => {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}, Lc = (e, t) => e === t || e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height, Rc = (e, t) => e === t || e !== void 0 && t !== void 0 && Lc(e, t), zc = (e, t) => {
	if (e.size !== t.size) return !1;
	for (let n of e) if (!t.has(n)) return !1;
	return !0;
}, Bc = (e, t) => zc(e.xs, t.xs) && zc(e.ys, t.ys), Vc = (e, t, n, r, i) => e.x < n && e.x + e.width > t && e.y < i && e.y + e.height > r;
function Hc(e, t, n) {
	let { xIndex: r, yIndex: i, W: a } = e, o = e.level.block, s = e.upright.block, c = [], l = t.from, u = t.to, d = 0, f = 0, p = 0;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], m = r.get(t[0]), h = i.get(t[1]);
		if (m === void 0 || h === void 0) return;
		let g = h * a + m;
		if (e === 0) c.push(g);
		else if (f === h) {
			let e = m > d ? 1 : -1;
			for (let t = p; t !== g; t += e) {
				let n = t + e, r = o[e > 0 ? t : n];
				if (r === -2 || r >= 0 && r !== l && r !== u) return;
				c.push(n);
			}
		} else if (d === m) {
			let e = h > f ? a : -a;
			for (let t = p; t !== g; t += e) {
				let n = t + e, r = s[e > 0 ? t : n];
				if (r === -2 || r >= 0 && r !== l && r !== u) return;
				c.push(n);
			}
		} else return;
		d = m, f = h, p = g;
	}
	return c.length >= 2 ? c : void 0;
}
function Uc(e, t, n) {
	let r = e.level.block, i = e.upright.block, a = t.from, o = t.to;
	for (let e = 0; e + 1 < n.length; e++) {
		let t = n[e], s = n[e + 1], c = (Math.abs(t - s) === 1 ? r : i)[Math.min(t, s)];
		if (c === -2 || c >= 0 && c !== a && c !== o) return !1;
	}
	return !0;
}
function Wc(e, t, n, r, i) {
	let a = ka(e, t, n, r, !1), o = a.W * a.H, s = {
		xs: /* @__PURE__ */ new Set(),
		ys: /* @__PURE__ */ new Set()
	};
	for (let t of e) t.groupBorder || (s.xs.add(t.station.x + t.station.width / 2), s.ys.add(t.station.y + t.station.height / 2));
	let c = Array(r.length), l = new Int32Array(r.length), u = new Int32Array(r.length), d = Array(r.length), f = new Uint16Array(r.length), p = new Uint16Array(r.length), m = new Uint16Array(r.length), h = new Uint16Array(r.length), { pToX: g, pToY: _ } = a;
	for (let e = 0; e < r.length; e++) {
		let t = r[e];
		c[e] = t.id, l[e] = t.from, u[e] = t.to;
		let n = i.get(t.id);
		if (!n) continue;
		let o = Hc(a, t, n);
		if (o) {
			Ra(a, o, e), d[e] = o;
			let t = 65535, n = 0, r = 65535, i = 0;
			for (let e = 0; e < o.length; e++) {
				let a = o[e], s = g[a], c = _[a];
				s < t && (t = s), s > n && (n = s), c < r && (r = c), c > i && (i = c);
			}
			f[e] = t, p[e] = n, m[e] = r, h[e] = i;
		}
	}
	return {
		grid: a,
		xs: a.xs,
		ys: a.ys,
		nodes: e,
		ports: a.ports,
		groups: t,
		walls: n,
		stationLines: s,
		edgeIds: c,
		edgeFrom: l,
		edgeTo: u,
		baseLvlBlock: new Int32Array(a.level.block),
		baseLvlDoor: new Uint8Array(a.level.door),
		baseUpBlock: new Int32Array(a.upright.block),
		baseUpDoor: new Uint8Array(a.upright.door),
		basePaths: d,
		pMinX: f,
		pMaxX: p,
		pMinY: m,
		pMaxY: h,
		stampL: new Uint32Array(o),
		stampU: new Uint32Array(o),
		stampTag: 0
	};
}
function Gc(e, t, n, r, i, a, o, s) {
	if (!Ic(e.xs, o) || !Ic(e.ys, s) || e.groups.length !== n.length || e.walls.length !== r.length || e.nodes.length !== t.length || e.edgeIds.length !== i.length) return;
	for (let t = 0; t < n.length; t++) {
		let r = e.groups[t], i = n[t];
		if (r.depth !== i.depth || !Lc(r.rect, i.rect)) return;
	}
	for (let t = 0; t < r.length; t++) if (!Lc(e.walls[t], r[t])) return;
	for (let t = 0; t < i.length; t++) {
		let n = i[t];
		if (e.edgeIds[t] !== n.id || e.edgeFrom[t] !== n.from || e.edgeTo[t] !== n.to) return;
	}
	let c = [];
	for (let n = 0; n < t.length; n++) {
		let r = e.nodes[n], i = t[n];
		if (!!r.groupBorder != !!i.groupBorder) return;
		if (r.groupBorder && i.groupBorder) {
			if (!Lc(r.groupBorder, i.groupBorder)) return;
		} else if ((!Lc(r.station, i.station) || !Lc(r.area, i.area) || !Rc(r.labelArea, i.labelArea) || !Lc(r.badge, i.badge) || !Bc(e.ports[n], a[n])) && (c.push(n), c.length > 16)) return;
	}
	if (c.length > 0) {
		let n = new Uint8Array(c.length), r = new Uint8Array(c.length);
		for (let i = 0; i < c.length; i++) {
			let a = t[c[i]], o = a.station.x + a.station.width / 2, s = a.station.y + a.station.height / 2, l = !1, u = !1;
			for (let t = 0; t < c.length; t++) {
				let i = e.nodes[c[t]];
				!l && !n[t] && Lc(i.badge, a.badge) && (n[t] = 1, l = !0), !u && !r[t] && i.station.x + i.station.width / 2 === o && i.station.y + i.station.height / 2 === s && (r[t] = 1, u = !0);
			}
			if (!l || !u) return;
		}
	}
	return c;
}
function Kc(e, t, n, r, i) {
	if (e.groups.length !== n.length || e.walls.length !== r.length || e.nodes.length !== t.length || e.edgeIds.length !== i.length) return !1;
	for (let t = 0; t < n.length; t++) {
		let r = e.groups[t], i = n[t];
		if (r.depth !== i.depth || !Lc(r.rect, i.rect)) return !1;
	}
	for (let t = 0; t < r.length; t++) if (!Lc(e.walls[t], r[t])) return !1;
	for (let t = 0; t < i.length; t++) {
		let n = i[t];
		if (e.edgeIds[t] !== n.id || e.edgeFrom[t] !== n.from || e.edgeTo[t] !== n.to) return !1;
	}
	let a = [];
	for (let n = 0; n < t.length; n++) {
		let r = e.nodes[n], i = t[n];
		if (!!r.groupBorder != !!i.groupBorder) return !1;
		if (r.groupBorder && i.groupBorder) {
			if (!Lc(r.groupBorder, i.groupBorder)) return !1;
		} else if ((!Lc(r.station, i.station) || !Lc(r.area, i.area) || !Rc(r.labelArea, i.labelArea) || !Lc(r.badge, i.badge)) && (a.push(n), a.length > 16)) return !1;
	}
	if (a.length === 0) return !0;
	let o = new Uint8Array(a.length);
	for (let n = 0; n < a.length; n++) {
		let r = t[a[n]], i = !1;
		for (let t = 0; t < a.length; t++) {
			if (o[t]) continue;
			let n = e.nodes[a[t]];
			if (Lc(n.station, r.station) && Lc(n.area, r.area) && Rc(n.labelArea, r.labelArea) && Lc(n.badge, r.badge)) {
				o[t] = 1, i = !0;
				break;
			}
		}
		if (!i) return !1;
	}
	return !0;
}
function qc(e, t, n, r, i, a) {
	if (i.size >= 8) {
		let o = Fc.get(i), s, c, l, u;
		if (o ? (s = sa(e, r, n), Kc(o, e, t, n, r) ? (c = o.xs, l = o.ys) : {xs: c, ys: l} = oa(e, t, n, s), u = Gc(o, e, t, n, r, s, c, l), !u && o.lastMissXs && o.lastMissYs && Ic(o.lastMissXs, c) && Ic(o.lastMissYs, l) && (o = Wc(e, t, n, r, i), Fc.set(i, o), s = o.ports, c = o.xs, l = o.ys, u = [])) : (o = Wc(e, t, n, r, i), Fc.set(i, o), s = o.ports, c = o.xs, l = o.ys, u = []), !u) o.lastMissXs = c, o.lastMissYs = l;
		else {
			let d = o.grid, { W: f, H: p } = d;
			++o.stampTag >= 0x7fffffff && (o.stampL.fill(0), o.stampU.fill(0), o.stampTag = 1);
			let m = o.stampTag, h = [], g = [], _ = [], v = [], y = (e) => {
				let t = e.x + e.width, n = e.y + e.height, r = Math.max(0, ca(c, e.x) - 1), i = Math.max(0, ca(l, e.y) - 1), a = r, s = i;
				for (let u = i; u < p; u++) {
					let i = l[u];
					if (i >= n) break;
					s = u;
					let _ = i > e.y, v = u < p - 1 && l[u + 1] > e.y;
					for (let n = r; n < f; n++) {
						let r = c[n];
						if (r >= t) break;
						n > a && (a = n);
						let i = u * f + n;
						_ && n < f - 1 && c[n + 1] > e.x && o.stampL[i] !== m && (o.stampL[i] = m, h.push(i), d.level.block[i] = -1, d.level.door[i] = 0), v && r > e.x && o.stampU[i] !== m && (o.stampU[i] = m, g.push(i), d.upright.block[i] = -1, d.upright.door[i] = 0);
					}
				}
				let u = Math.min(f - 1, a + 1), y = Math.min(p - 1, s + 1), b = c[r], x = c[u], S = l[i], C = l[y];
				_.push([
					b,
					x,
					S,
					C
				]), v.push([
					r,
					u,
					i,
					y
				]);
			}, b = [], x = [], S = [];
			try {
				if (u.length > 0) {
					for (let t of u) {
						let n = o.nodes[t], r = e[t];
						y(da(n.area)), n.labelArea && y(da(n.labelArea)), y(da(r.area)), r.labelArea && y(da(r.labelArea));
					}
					let t = (e) => {
						for (let t of _) if (Vc(e, t[0], t[1], t[2], t[3])) return !0;
						return !1;
					};
					for (let n = 0; n < e.length; n++) {
						let r = e[n];
						if (r.groupBorder) continue;
						let i = da(r.area);
						if (t(i) && fa(d, i, n, s[n]), r.labelArea) {
							let e = da(r.labelArea);
							t(e) && fa(d, e, n, s[n]);
						}
					}
					for (let e of n) {
						let n = {
							x: e.x - 4,
							y: e.y - 4,
							width: e.width + 8,
							height: e.height + 8
						};
						t(n) && (fa(d, e, -2), fa(d, n, -2, void 0, o.stationLines));
					}
				}
				d.ports = s;
				let c = new ls(d, e, r.map((e) => [e.from, e.to]), t.length, r), l = /* @__PURE__ */ new Map(), f = [];
				for (let t = 0; t < r.length; t++) {
					let n = r[t], s = o.basePaths[t];
					if (a.has(n.id)) s && (za(d, s, t), b.push(t)), f.push({
						edge: n,
						idx: t,
						span: Pc(e, n)
					});
					else if (s) {
						let r = !1;
						if (v.length > 0) {
							let e = o.pMinX[t], n = o.pMaxX[t], i = o.pMinY[t], a = o.pMaxY[t];
							for (let t of v) if (e <= t[1] && n >= t[0] && i <= t[3] && a >= t[2]) {
								r = !0;
								break;
							}
						}
						!r || Uc(d, n, s) ? (c.recordPorts(n, s, t), l.set(n.id, s)) : (za(d, s, t), b.push(t), f.push({
							edge: n,
							idx: t,
							span: Pc(e, n)
						}));
					} else {
						let r = i.get(n.id), a = r ? Hc(d, n, r) : void 0;
						a ? (Ra(d, a, t), x.push({
							idx: t,
							path: a
						}), c.recordPorts(n, a, t), l.set(n.id, a)) : f.push({
							edge: n,
							idx: t,
							span: Pc(e, n)
						});
					}
				}
				f.sort((e, t) => e.span - t.span);
				for (let { edge: e, idx: t } of f) {
					let n = c.find(e);
					n && (Ra(d, n, t), S.push({
						idx: t,
						path: n
					}), c.recordPorts(e, n, t), l.set(e.id, n));
				}
				return _c(l, d, r, e, t, n);
			} finally {
				for (let { idx: e, path: t } of S) za(d, t, e);
				for (let { idx: e, path: t } of x) za(d, t, e);
				for (let e of b) Ra(d, o.basePaths[e], e);
				for (let e of h) d.level.block[e] = o.baseLvlBlock[e], d.level.door[e] = o.baseLvlDoor[e];
				for (let e of g) d.upright.block[e] = o.baseUpBlock[e], d.upright.door[e] = o.baseUpDoor[e];
				d.ports = o.ports;
			}
		}
	}
	let o = ka(e, t, n, r, !0), s = new ls(o, e, r.map((e) => [e.from, e.to]), t.length, r), c = /* @__PURE__ */ new Map(), l = [];
	for (let t = 0; t < r.length; t++) {
		let n = r[t], u = a.has(n.id) ? void 0 : i.get(n.id), d = u ? Hc(o, n, u) : void 0;
		d ? (Ra(o, d, t), s.recordPorts(n, d, t), c.set(n.id, d)) : l.push({
			edge: n,
			idx: t,
			span: Pc(e, n)
		});
	}
	l.sort((e, t) => e.span - t.span);
	for (let { edge: e, idx: t } of l) {
		let n = s.find(e);
		n && (Ra(o, n, t), s.recordPorts(e, n, t), c.set(e.id, n));
	}
	return _c(c, o, r, e, t, n);
}
function Jc(e, t, n, r) {
	let i = ka(e, t, n, r, !0), a = new ls(i, e, r.map((e) => [e.from, e.to]), t.length, r), o = r.length, s = new Float64Array(o);
	for (let t = 0; t < o; t++) s[t] = Pc(e, r[t]);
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
		n && (Ra(i, n, e), a.recordPorts(t, n, e), b.set(t.id, n), x[e] = n, _[e] = a.lastOptimalCost, y(g, e * m, n));
	}
	let C = Ac(x, i, r), w = 0, T = new Int32Array(o).fill(-1), E = [], D = [], O = [], k = [], A = (e, t, n) => {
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
					if (a !== t && Dc(e, r[a])) {
						E = !0;
						break;
					}
				}
			}
			E ? g += T : _ += T;
			let D = Aa(S, C, c);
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
						Pa(s, D, h, g) && kc(e, m) && v++, D !== h && D !== g && (Oc(e, m, s, h, g) || (s !== h && s !== g ? l && g === (h + 2 & 3) : Fa(p, d, n, i, c, o, D)) && (kc(e, m) ? v++ : y++));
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
	for (let e = 0; e < yc; e++) {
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
			let p = M(e, r, n, !1, 1), S = p.unrelCross * bc + p.sharedCross * xc, C = p.turns <= 2 && S <= 440 ? 2 : 255, A = v[r] === 1 && !j(h, l, u, d, Math.max(s, 0), D);
			za(i, n, r), a.removePorts(e, n, r);
			let N = a.reroute(e, n, _[r], A, t ? void 0 : h, l, f, m, t, 1, C, void 0, Ya);
			if (N.skipped) {
				Ra(i, n, r), a.recordPorts(e, n, r), T[r] = w;
				continue;
			}
			let P = N.path, F = P !== void 0 && (P.length !== n.length || P.some((e, t) => e !== n[t])), I = n;
			if (F) {
				let t = M(e, r, P, !1, 0), n = Tc(p.unrelCross, p.sharedCross, p.turns, p.unsharedLen), i = Tc(t.unrelCross, t.sharedCross, t.turns, t.unsharedLen), o = t.unrelCross === p.unrelCross && t.sharedCross === p.sharedCross && t.turns <= p.turns && t.unsharedLen <= p.unsharedLen + 1e-6 && a.lastOptimalCost < N.oldCost - 1e-6;
				t.unrelCross <= p.unrelCross && (t.unrelCross < p.unrelCross || t.sharedCross <= p.sharedCross) && (i < n - 1e-6 || o) && (I = P, (t.unrelCross < p.unrelCross || t.sharedCross < p.sharedCross) && (c = !0));
			}
			if (Ra(i, I, r), a.recordPorts(e, I, r), b.set(e.id, I), x[r] = I, C === 255 ? (_[r] = P ? a.lastOptimalCost : N.oldCost, v[r] = 1) : v[r] = 0, I !== n) {
				let e = new Uint32Array(m);
				y(e, 0, n);
				let t = new Uint32Array(e);
				y(t, 0, I), D.push(e), E.push(t), O.push(u), k.push(d), g.fill(0, l, l + m), y(g, l, I), w++, o++;
			}
			T[r] = w;
		}
		if (o === 0 || (C = Ac(x, i, r), !t && !c)) break;
	}
	let N = Array.from({ length: o }, () => []);
	for (let e = 0; e < o; e++) {
		let t = r[e];
		if (t.style) for (let n = e + 1; n < o; n++) Dc(t, r[n]) && (N[e]?.push(n), N[n]?.push(e));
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
	let z = (e, t) => {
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
	}, ee = (e, t) => {
		let n = 0, r = e.length - 1;
		for (; n < r;) {
			let i = n + r >> 1;
			e[i] < t ? n = i + 1 : r = i;
		}
		return n > 0 && e[n] > t ? n - 1 : n;
	}, B = (e, t) => {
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
			if (!r || !o || !z(n, o)) continue;
			let s = P(t, n, r, 1), c = s.sharedLen + s.unsharedLen;
			if (s.unsharedLen < Math.max(24, c * .12)) continue;
			let l = s.turns;
			if (l === 0 && s.unrelCross === 0 && s.sharedCross === 0) continue;
			let u = s.unrelCross > 0 || s.sharedCross > 0, d = s.unrelCross > 0 || s.sharedCross >= 3, f = u ? Math.max(l, d ? 3 : 2) : l, p = e[t.from].station, m = e[t.to].station, h = [
				ee(i.xs, Math.min(o.minX - 140, p.x, m.x)),
				B(i.xs, Math.max(o.maxX + 140, p.x + p.width, m.x + m.width)),
				ee(i.ys, Math.min(o.minY - 140, p.y, m.y)),
				B(i.ys, Math.max(o.maxY + 140, p.y + p.height, m.y + m.height))
			];
			za(i, r, n), a.removePorts(t, r, n);
			let g = a.reroute(t, r, _[n], !1, void 0, 0, 0, 0, !0, .62, f, h, Ya), v = r;
			if (!g.skipped && g.path) {
				let e = P(t, n, g.path, 0), r = e.turns, i = e.sharedLen + e.unsharedLen, a = e.sharedLen > s.sharedLen + 1, o = e.unrelCross < s.unrelCross || e.unrelCross === s.unrelCross && e.sharedCross < s.sharedCross, u = o ? (e.unrelCross < s.unrelCross || s.sharedCross - e.sharedCross >= 3) && e.sharedLen > s.sharedLen + 100 && e.sharedLen >= i * .45 ? Math.max(l, 3) : e.sharedLen > s.sharedLen + 1 ? Math.max(l, 2) : l : l;
				(a || o) && e.unrelCross <= s.unrelCross && e.sharedCross <= s.sharedCross && r <= u && i <= c * 1.25 + 100 && (v = g.path);
			}
			Ra(i, v, n), a.recordPorts(t, v, n), b.set(t.id, v), x[n] = v, v !== r && (L[n] = F(v));
		}
	}
	return Nc(_c(b, i, r, e, t, n), b, i);
}
// src/scene/text.ts
var Yc = 11.5, Xc = 94, Zc = 86;
function Qc(e, t) {
	return t ? [e + Zc, e + Zc + 15 + 14] : [e + Xc, e + Xc + 17];
}
var $c = (e) => e === " " || e === "\n" || x(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function el(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var tl = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), nl = 12, rl = /^[([{（「『【〈《〔]+$/, il = "([{（「『【〈《〔", al = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, ol = (e) => e === " " || e === "\n", sl = (e) => e.trim().replace(/\s+/g, (e) => e.includes("\n") ? "\n" : " ");
function cl(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !ol(r) && !rl.test(t)) {
			let e = t.length;
			for (; e > 1 && il.includes(t.charAt(e - 1));) e--;
			if (e < t.length) return [t.slice(0, e), t.slice(e)];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !ol(t) && !ol(e) && al.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) rl.test(e) ? i += e : i ? (ol(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
var ll;
function ul(e) {
	return typeof Intl.Segmenter == "function" ? (ll ??= new Intl.Segmenter(void 0, { granularity: "grapheme" }), Array.from(ll.segment(e), (e) => e.segment)) : [...e];
}
function dl(e, t, n, r = "normal", i = y) {
	if (i(e, t, r) <= n) return e;
	let a = ul(e), o = 0, s = a.length;
	for (; s - o > 1;) {
		let e = o + s >> 1;
		i(`${a.slice(0, e).join("")}…`, t, r) > n ? s = e : o = e;
	}
	let c = a.slice(0, o).join("");
	return `${r === "mono" ? c : c.trimEnd()}…`;
}
function fl(e, t, n, r = 3, i = "normal", a = y) {
	let o = sl(e);
	if (!o) return [];
	let s = [], c = "", l, u = 0, d = 0, f = "", p = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = el(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && d === 1 && !tl.has(f);
			(l === "other" || u >= nl || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && p(), c += e, u++, d = r === "hiragana" ? l === "hiragana" ? d + 1 : l === "kanji" ? 1 : 2 : 0, f = e, l = r;
		} else $c(e) ? (p(), s.push(e), l = void 0) : (l !== "other" && p(), c += e, l = "other");
	}
	p();
	let m = cl(s), h = [], g = "";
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
				return h.push(dl(r, t, n, i, a)), h;
			}
			h.push(dl(g.trimEnd(), t, n, i, a)), g = o === " " || o === "\n" ? "" : o;
		} else g = s;
	}
	return g.trim() && h.push(dl(g.trim(), t, n, i, a)), h;
}
function pl(e, t, n, r, i = "normal", a = y) {
	let o = sl(e);
	return o ? r <= 1 && !o.includes("\n") ? dl(o, t, n, i, a) !== o : !o.includes("\n") && a(o, t, i) <= n ? !1 : ml(o, fl(o, t, n, r, i, a)) : !1;
}
function ml(e, t) {
	return t.join("").replace(/\s+/g, "") !== e.replace(/\s+/g, "");
}
// src/scene/paint.ts
var hl = {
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
}, gl = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function _l(e, t = !1) {
	return Math.max(40, e - gl.inset - (t ? gl.iconOffset : 0) - gl.endGap);
}
hl.panel;
// src/scene/rails.ts
var vl = 20, yl = 12, bl = 96;
function xl(e, t = un(e.rect, e.icon)) {
	let n = Math.max(t.width + 24, bl), r = t.y - yl;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
function Sl(e) {
	let t = Gi(e, .5), n = t.y > e.p0.y;
	return {
		x: t.x,
		y: n ? t.y + vl + r : t.y - vl,
		anchor: "middle"
	};
}
var Cl = [
	84,
	56,
	40
];
function wl(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = [], c = [];
	for (let l of e) {
		let e = t.get(l);
		if (!e) continue;
		let u = t.get(n.get(l) ?? ""), d = new Set(Jt(n, l)), f = [
			...[...t].flatMap(([e, t]) => d.has(e) ? [] : [t]),
			...r.map((e) => xl(e)),
			...i,
			...c
		], p = (e) => !u || e.x >= u.x && e.y >= u.y && e.x + e.width <= u.x + u.width && e.y + e.height <= u.y + u.height, m = [...d].flatMap((e) => t.get(e) ?? []), h = a.get(l), g = (e, t = !0) => {
			if (!h) return !0;
			let n = ql(h, Sl(e));
			return (!t || p(n)) && !f.some((e) => fn(n, e)) && !s.some((e) => e.x > n.x - 4 && e.x < n.x + n.width + 4 && e.y > n.y - 4 && e.y < n.y + n.height + 4) && m.every((e) => !fn(n, e) || n.x >= e.x && n.y >= e.y && n.x + n.width <= e.x + e.width && n.y + n.height <= e.y + e.height);
		}, _ = (t, n = !0) => {
			let r = Array.from({ length: 25 }, (e, n) => Gi(t, n / 24)), i = r.map((e) => e.x), a = r.map((e) => e.y), o = Math.min(...i) - 4, c = Math.min(...a) - 4, l = {
				x: o,
				y: c,
				width: Math.max(...i) + 4 - o,
				height: Math.max(...a) + 4 - c
			}, u = r.filter((t) => t.x < e.x || t.x > e.x + e.width || t.y < e.y || t.y > e.y + e.height);
			return (!n || p(l)) && !f.some((e) => u.some((t) => t.x > e.x - 4 && t.x < e.x + e.width + 4 && t.y > e.y - 4 && t.y < e.y + e.height + 4)) && !u.some((e) => s.some((t) => Math.hypot(e.x - t.x, e.y - t.y) < 8));
		}, v = Cl.flatMap((t) => [
			[!0, !0],
			[!1, !0],
			[!0, !1],
			[!1, !1]
		].map(([n, r]) => Mi(e, n, r, t))), y = v.find((e) => _(e) && g(e)) ?? v.find((e) => _(e) && g(e, !1)) ?? v.find((e) => _(e, !1) && g(e, !1)) ?? v.find((e) => _(e)) ?? v.find((e) => _(e, !1)) ?? Mi(e);
		o.set(l, y);
		for (let e = 0; e <= 24; e++) s.push(Gi(y, e / 24));
		h && c.push(ql(h, Sl(y)));
	}
	return o;
}
var Tl = 10;
function El(e, t, n, r, i) {
	let a = [];
	for (let o of e) {
		let e = t[n.get(o) ?? -1], s = e ? void 0 : r.get(o), c = e ? un(e.rect, e.icon) : s, l = e && c ? Ai(c, 0) : i.get(o);
		if (!c || !l) continue;
		let u = Array.from({ length: 25 }, (e, t) => Gi(l, t / 24)), d = u.map((e) => e.x), f = u.map((e) => e.y), p = Math.max(Math.min(...d) - Tl, c.x + c.width / 2 + 1), m = Math.min(...f) - Tl, h = Math.max(...d) + Tl, g = Math.min(Math.max(...f) + Tl, c.y + c.height / 2 - 1);
		if (s) {
			let e = s, t = Math.min(...d) - Tl, n = Math.min(...f) - Tl, r = Math.max(...d) + Tl, i = Math.max(...f) + Tl, o = Math.max(n, e.y), c = Math.min(i, e.y + e.height), l = [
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
var Dl = /* @__PURE__ */ new Map(), Ol = /* @__PURE__ */ new Map();
function kl(e) {
	let t = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, n = Ol.get(t);
	if (n) return n;
	let r = fl(e.label, 14, e.rect.width, 2, "bold"), i = 0;
	for (let e = 0; e < r.length; e++) {
		let t = y(r[e], 14, "bold");
		t > i && (i = t);
	}
	let a = {
		labelW: i,
		subW: e.sub ? y(e.sub, Yc) : 0,
		wrapped: r.length > 1
	};
	return Ol.size > 4096 && Ol.clear(), Ol.set(t, a), a;
}
function Al(e, t, n) {
	let r = `${e}\0${t ?? ""}\0${n}`, i = Dl.get(r);
	if (i === void 0) {
		let { labelW: a, subW: o } = kl({
			label: e,
			sub: t,
			rect: { width: n }
		});
		i = Math.min(n, Math.max(bl, a + 8, o > 0 ? o + 8 : 0)), Dl.size > 4096 && Dl.clear(), Dl.set(r, i);
	}
	return i;
}
function jl(e, t = xl(e), n = un(e.rect, e.icon)) {
	let r = n.y + n.height, i = Math.min(e.rect.width, Math.max(t.width, Al(e.label, e.sub, e.rect.width)));
	return {
		x: n.x + n.width / 2 - i / 2,
		y: r,
		width: i,
		height: t.y + t.height - r
	};
}
function Ml(e) {
	let t = un(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = kl(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function Nl(e) {
	let t = un(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, Ml(e)];
}
var Pl = .8;
function Fl(e) {
	return {
		x: e.x + 2,
		y: e.y + r * .19999999999999996,
		width: e.width - 4,
		height: r
	};
}
function Il(e) {
	let { x: t, y: n, width: r } = e.rect, { labelW: i, subW: a, wrapped: o } = kl(e), [s, c] = Qc(n, o), l = Math.min(a, r);
	return [
		un(e.rect, e.icon),
		{
			x: t + (r - i) / 2,
			y: s - 14 * Pl,
			width: i,
			height: 14 + (o ? 15 : 0)
		},
		{
			x: t + (r - l) / 2,
			y: c - Yc * Pl,
			width: l,
			height: Yc
		}
	].filter((e) => e.width > 0);
}
function Ll(e, t) {
	let n = e.icon ? un(e.rect, e.icon) : e.rect, r = t.icon ? un(t.rect, t.icon) : t.rect, i = {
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
function Rl(e, t, n = !1) {
	let r = n ? gl.iconOffset : 0, i = _l(t.width, n), a = fl(e, gl.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => y(e, gl.size))) : Math.min(y(e, gl.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + gl.inset - 4,
		y: t.y + gl.baseline - gl.size - 2,
		width: c + 8,
		height: gl.size + 10 + (o - 1) * gl.lineHeight
	};
}
function zl(e) {
	return {
		x: e.x + 4,
		y: e.y + 2 + gl.size * .19999999999999996,
		width: e.width - 8,
		height: e.height - 10
	};
}
var Bl = /* @__PURE__ */ new WeakMap();
function Vl(e, t) {
	let n = Bl.get(t.groups);
	if (n?.d === e) return n.r;
	let r = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [Rl(e.label, n, !!e.icon)] : [];
	});
	return Bl.set(t.groups, {
		d: e,
		r
	}), r;
}
var Hl = 25, Ul = 20, Wl = 8;
function Gl(e) {
	if (!e.badge) return [];
	let t = un(e.rect, e.icon), n = y(dl(e.badge, 11, 120, "bold"), 11, "bold") + 16, r = t.x + t.width / 2, i = e.badgeBeside;
	return [{
		x: i === void 0 ? r - n / 2 : r + i.offset - (i.right ? 0 : n),
		y: t.y - Hl,
		width: n,
		height: Ul
	}];
}
function Kl(e, t, n = un(e.rect, e.icon)) {
	return {
		x: t.x,
		y: n.y - Hl - Wl,
		width: t.width,
		height: 28
	};
}
function ql(e, t) {
	let n = y(dl(e, r, 188), r);
	return {
		x: (t.anchor === "middle" ? t.x - n / 2 : t.anchor === "start" ? t.x : t.x - n) - 2,
		y: t.y - r,
		width: n + 4,
		height: r * 1.3
	};
}
var Jl = 7, Yl = 30, Xl = 15, Zl = 20, Ql = 28, $l = 2, eu = 6, tu = 220, nu = 160, ru = 60, iu = 4, au = 3e4, ou = 2, su = [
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
function cu(e, t, n, r, i, a, o) {
	if (e > t + .5 && e < n - .5) return tu;
	if (r ? e <= i : e >= a) {
		let t = r ? i - e : e - a;
		if (t < o) return nu;
		if (t <= o + iu) return ru;
	}
	return 0;
}
function lu(e, t, n, i, a = [], o = []) {
	let s = i.flatMap((e) => e.points.slice(0, -1).flatMap((t, n) => {
		let r = e.points[n + 1];
		return r ? [{
			rail: e,
			a: t,
			b: r
		}] : [];
	})), c = o.map((e) => ({
		x: e.x - Xl,
		y: e.y - Xl,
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
		let o = y(dl(i.label, r, 188), r), l = i.rail.points.slice(0, -1).flatMap((e, t) => {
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
			for (let e of t) if (fn(_, e) && (v += 300, v >= h)) return;
			for (let e of d) if (fn(_, e) && (v += 200, v >= h)) return;
			let y = Fl(_);
			for (let e of f) if (fn(y, e) && (v += au, v >= h)) return;
			for (let e of c) if (fn(_, e) && (v += 60, v >= h)) return;
			let b = Yi(_, $l), x = _.x + _.width, S = _.y + _.height, C = _.x + _.width / 2, w = _.y + _.height / 2, { x: T, y: E } = p.p, D = w < E, O = C < T, k = m ? Math.max(0, D ? E - S : _.y - E) : Math.max(0, O ? T - x : _.x - T), A = Math.min(E, w), j = Math.max(E, w), M = Math.min(T, C), N = Math.max(T, C);
			for (let e of s) if (e.rail === i.rail) {
				if (Xi(e.a, e.b, _) && (v += 15, v >= h)) return;
			} else {
				if (Xi(e.a, e.b, b) && (v += Xi(e.a, e.b, _) ? 120 : 30, v >= h)) return;
				if (m && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > _.x && Math.min(e.a.x, e.b.x) < x) {
					if (v += cu(e.a.y, A, j, D, _.y, S, k), v >= h) return;
				} else if (g && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > _.y && Math.min(e.a.y, e.b.y) < S && (v += cu(e.a.x, M, N, O, _.x, x, k), v >= h)) return;
			}
			for (let e of a) if (Xi(e.a, e.b, b) && (v += Xi(e.a, e.b, _) ? 65 : 15, v >= h)) return;
			u = {
				spot: e,
				box: _,
				cost: v
			}, h = v;
		};
		for (let e of l) {
			if (e.fitCost >= h) break;
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = su.map((t) => ({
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
					Math.max(o, s) < d || Math.min(o, s) > f || (g.push(i), h(i - eu - u), h(i + eu + u));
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
				h(r + u + eu), h(c - u - eu);
			}
			let d = (t, i, a) => g(t, i, a, e, n, r);
			for (let { x: n, y: r, extraCost: i, isMid: a } of l) {
				for (let a of [
					Jl,
					13,
					19
				]) {
					let s = e.fitCost + i + (a === Jl ? 0 : a === 13 ? 1 : 2);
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
					y: r - Yl,
					anchor: "middle"
				}, n - o / 2, e.fitCost + i + 8), t && a && c.length > 0) {
					let t = Math.max(e.fitCost, 2);
					d({
						x: n,
						y: r - Zl,
						anchor: "middle"
					}, n - o / 2, t), d({
						x: n,
						y: r + Ql,
						anchor: "middle"
					}, n - o / 2, t);
				}
				if (u?.cost === 0) break;
			}
			if (u?.cost === 0) break;
		}
		u && (d.push(u.box), f.push(Fl(u.box)), m[n] = u.spot);
	}
	return m;
}
var uu, du;
function fu(e) {
	du = e, !e && uu?.fromSeed && (uu = void 0);
}
function pu(e) {
	let t = 0x811c9dc5, n = 0x9747b28c;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 0x5bd1e995);
	}
	return `${(t >>> 0).toString(36)}.${(n >>> 0).toString(36)}`;
}
var mu = /* @__PURE__ */ new WeakMap();
function hu(e) {
	let t = mu.get(e);
	if (t) return t;
	let n = $t(e), r = Wt(e.groups), i = Wt(e.nodes), a = new Map(e.nodes.map((e) => [e.id, e])), o = tn(e), s = /* @__PURE__ */ new Map(), c = (e, t, n) => {
		let r = s.get(e);
		r || (r = /* @__PURE__ */ new Map(), s.set(e, r)), r.set(t, (r.get(t) ?? 0) | (n ? 2 : 1));
	};
	for (let e of n) {
		let t = Xt(e.from, e.to);
		c(t, e.from, e.direction === "bidirectional"), c(t, e.to, !0);
	}
	let l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = (e, t, n) => {
		let r = e.get(t);
		n && (!r || n.length > r.length) && e.set(t, n);
	}, f = /* @__PURE__ */ new Map();
	for (let t of e.steps) {
		for (let e of en(t, f)) {
			let t = Xt(e.from, e.to);
			c(t, e.from, e.direction === "bidirectional"), c(t, e.to, !0);
		}
		if (o.size > 0) {
			for (let e of t.statics) e.from === e.to && (d(l, e.from, e.label), d(u, e.from, e.label));
			for (let e of t.animations) e.from === e.to && d(u, e.from, e.label);
		}
	}
	let p = /* @__PURE__ */ new Map();
	for (let t of e.groups) p.set(t.id, Jt(r, r.get(t.id)).length);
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
	}, mu.set(e, t), t;
}
function gu(e) {
	return hu(e).c;
}
function _u(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function vu(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${_u(e.station)}|${_u(e.area)}|${_u(e.labelArea)}|${+!!e.hasLoop}|${_u(e.badge)}|${_u(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${_u(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(_u),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.bundleFrom ?? ""}:${e.bundleTo ?? ""}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function yu(...e) {
	let t = vu(...e), n = du;
	n && (du = void 0);
	let r = n ? pu(t) : "";
	if (uu?.key !== t) {
		let i = n?.[r];
		uu = {
			key: t,
			found: i ? new Map(Object.entries(i).map(([e, [t, n]]) => [e, {
				points: Array.from({ length: t.length / 2 }, (e, n) => ({
					x: t[2 * n],
					y: t[2 * n + 1]
				})),
				shared: [...n].map((e) => e === "1")
			}])) : Jc(...e),
			fromSeed: !!i
		};
	}
	return uu.found;
}
function bu(e, t, n, r) {
	let i = hu(e), a = new Map(n.map((e, t) => [e.id, t])), o = e.groups.flatMap((e) => {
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
		return t = Jt(l, n).flatMap((e) => s.get(e) ?? []), h.set(e, t), t;
	}, _ = [], v = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = a.get(e.from), r = a.get(e.to);
		if (n === void 0 || r === void 0) return;
		let i = `c${t}`, o = Xt(e.from, e.to), s = p.get(o), c = s?.get(e.from) === 3, l = s?.get(e.to) === 3, u = g(e.from), d = g(e.to), f = new Set(d), m = u.find((e) => f.has(e)), h = m === void 0 ? /* @__PURE__ */ new Set([...u, ...d]) : /* @__PURE__ */ new Set([...u.slice(0, u.indexOf(m) + 1), ...d.slice(0, d.indexOf(m) + 1)]);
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
	let y = Vl(e, t), b = wl(new Set([...f].filter((e) => c.has(e))), c, l, n, y, i.la), x = f.size > 0 ? El(f, n, a, c, b) : [], S = [];
	for (let [e, t] of i.ll) {
		let r = n[a.get(e) ?? -1];
		r && S.push(ql(t, Sl(Ai(un(r.rect, r.icon), 0))));
	}
	for (let [e, t] of b) {
		let n = i.la.get(e);
		n && S.push(ql(n, Sl(t)));
	}
	let C = [...n.map((e) => {
		let n = un(e.rect, e.icon), r = xl(e, n), i, a = d.get(e.id);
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
			labelArea: jl(e, r, n),
			hasLoop: f.has(e.id),
			badge: Kl(e, r, n),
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
	], E;
	if (xu) {
		let e = /* @__PURE__ */ new Set();
		for (let t of xu.moved) {
			let n = a.get(t);
			n !== void 0 && e.add(n);
		}
		let t = new Set(_.filter((t) => e.has(t.from) || e.has(t.to)).map((e) => e.id)), n = uu ? xu.onGrid(uu.found) : void 0;
		E = xu.route(C, w, T, _, n ?? /* @__PURE__ */ new Map(), t);
	} else E = yu(C, w, T, _);
	let D = /* @__PURE__ */ new Map(), O = (e) => {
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
				route: Ll(n, r),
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
			d: [...y.map(zl), ...S.map(Fl)]
		},
		groupRects: c,
		loopNodes: f,
		groupLoops: b
	};
}
var xu;
function Su(e, t) {
	let n = xu;
	xu = {
		moved: new Set(e),
		route: qc,
		onGrid: Mc
	};
	try {
		return t();
	} finally {
		xu = n;
	}
}
function Cu() {
	return {
		found: uu,
		seeded: du
	};
}
function wu(e) {
	uu = e.found, du = e.seeded;
}
var Tu = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = bu(e, t, n, r ?? gu(e));
	}
	railOf(e, t) {
		if (e.id === t.id) return e.icon ? Ai(un(e.rect, e.icon), 0) : this.#e.groupLoops.get(e.id) ?? Mi(e.rect);
		let n = this.#e.rails.get(Xt(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : Ui(n.route) : Ll(e, t);
	}
	attachLabels(e, t, n = [], r = []) {
		if (!e.some((e) => e.label)) return;
		let i = new Map(t.map((e) => [e.id, e])), a = [], o = [], s = [], c = e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = i.get(e.from), n = t ? Ai(un(t.rect, t.icon), 0) : this.#e.groupLoops.get(e.from);
					if (n) {
						e.labelAt = Sl(n);
						let t = ql(e.label, e.labelAt);
						o.push(t), s.push(Fl(t));
					}
				}
				return;
			}
			if (!("points" in e.path) || (a.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(Xt(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
			return {
				label: e.label,
				rail: e.path,
				shared: n
			};
		});
		if (!this.#e.sw && this.#e.le) {
			let { n: e, g: t, w: n, d: r } = this.#e.le;
			this.#e.sw = [...e.flatMap(Nl), ...n], this.#e.sd = r, this.#e.gb = t.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
			s.push(...Il(e));
			let t = Gl(e);
			o.push(...t), s.push(...t);
		}
		for (let e of r) o.push(Yi(e, ou)), s.push(e);
		let l = this.#e.sw ?? [], u = lu(c, o.length > 0 ? [...l, ...o] : l, [...this.#e.sd ?? [], ...s], a, this.#e.gb ?? [], n);
		e.forEach((e, t) => {
			let n = u[t];
			n && (e.labelAt = n);
		});
	}
}, Eu = /* @__PURE__ */ new WeakMap();
function Du(e, t, n) {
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
	fu(void 0);
	let o = gu(e), s = new Tu(e, t, r, o), c = Cu(), l = (e) => {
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
	}, u = [];
	for (let e of o) {
		let t = l(e.from), n = l(e.to);
		t && n && t.visible && n.visible && u.push({
			from: e.from,
			to: e.to,
			path: s.railOf(t.endpoint, n.endpoint)
		});
	}
	let d, f;
	if (n) {
		let e = Eu.get(n);
		e || (e = new Set(n.map(([e, t]) => `${e} > ${t}`)), Eu.set(n, e)), d = 0;
		for (let t of u) {
			if (!("points" in t.path)) continue;
			let n = e.has(`${t.from} > ${t.to}`);
			if (!n && !e.has(`${t.to} > ${t.from}`)) continue;
			let r = n ? t.path.points : [...t.path.points].reverse(), i = 0;
			for (let e = 1; e < r.length; e++) {
				let t = r[e - 1], n = r[e];
				t && n && (i += Math.max(0, t.x - n.x) + Math.max(0, t.y - n.y));
			}
			d += i;
			let a = Math.max(0, r.length - 2);
			if (a >= 2 || a >= 1 && i > 0) {
				let e = n ? t.from : t.to, r = n ? t.to : t.from;
				f ||= [], f.push([
					e,
					r,
					a,
					i
				]);
			}
		}
	}
	return {
		...En(u),
		...d === void 0 ? {} : { flowAgainst: d },
		...f ? { bentFlow: f } : {},
		pin: () => wu(c)
	};
}
function Ou(e, t, n, r) {
	let { pin: i, ...a } = Su(n, () => Du(e, t, r));
	return a;
}
vn(Du), xn(Ou), hn((e, t) => Al(e, t, nn.width));
// src/scene/stepState.ts
function ku(e, t) {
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
function Au(e) {
	let t = [];
	for (let n of e) n.parallel && t.length > 0 ? t[t.length - 1] = t.at(-1) + 1 : t.push(1);
	return t.length < 2 ? e.map(() => void 0) : t.flatMap((e, t) => Array.from({ length: e }, (n, r) => ee(t, r, e)));
}
// src/skill/lines.ts
function ju(t) {
	return e(t, "utf8").replace(/^﻿/, "");
}
function Mu(e) {
	return e instanceof Error && "code" in e && typeof e.code == "string" && e.code.startsWith("ERR_PARSE_ARGS_");
}
function Nu(e, t) {
	try {
		process.exitCode = t();
	} catch (t) {
		if (!Mu(t)) throw t;
		console.error(t.message.split(". ")[0]), console.error(e), process.exitCode = 2;
	}
}
var Pu = (e) => e.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, (e) => /^\t+$/.test(e) ? e : " ");
function Fu(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${O(e, n)}:${r}`;
}
function Iu(e, t, n) {
	return Pu(`${e}:${Fu(t, n.from)}: ${n.severity} ${n.code}: ${Mt(n)}`);
}
// src/skill/outline.ts
var Lu = (e) => e.response ? e.style === "dashed" ? "<.." : "<--" : e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", Ru = 1, zu = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function Bu(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
function Vu(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function Hu(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${Bu(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var Uu = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], Wu = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, Gu = (e, t) => Wu(e.y, e.height, t.y, t.height), Ku = (e, t) => Wu(e.x, e.width, t.x, t.width);
function qu(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => Gu(n, e.rect)), o = r.filter((e) => Ku(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + Ru), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - Ru), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + Ru), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - Ru), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${Hu(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${Uu(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${Hu(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${Uu(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function Ju(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			x: Math.round(n.x),
			y: Math.round(n.y)
		}] : [];
	}), i = Vu(r.map((e) => e.x)), a = Vu(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${zu(i.length, "column")} x ${zu(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function Yu(e) {
	if (!An(e)) return [];
	let t = or(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function Xu(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), r = n[0];
	if (!r || n.length !== e.members.length || n.some((e, t) => n.some((n, r) => t < r && fn(e, n)))) return "unaligned";
	let i = (e, t) => Math.abs(e - t) <= Ru;
	return n.every((e) => i(e.y, r.y) && i(e.height, r.height)) ? "aligned row" : n.every((e) => i(e.x, r.x) && i(e.width, r.width)) ? "aligned column" : "unaligned";
}
function Zu(e, t) {
	let n = Yu(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = Xu(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function Qu(e) {
	if (e.nodes.length === 0) return [];
	let t = Ci(e), n = [], r = Gt(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []), o = {
		xs: Vu(a.map((e) => e.x)),
		ys: Vu(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = Ju(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${zu(o.xs.length, "column")} x ${zu(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = Wt(e.groups), s = (t) => e.nodes.filter((e) => Jt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? Ju(r, t.nodes, o) : void 0, c = `zone ${i(e)} (${e.id})`;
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
			let t = qu(e, c);
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${t ? `: ${t}` : ""}`);
		}
		for (let t of c) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let o of e.groups) {
					if (o.id === t.zone.id || !Jt(a, o.id).includes(t.zone.id)) continue;
					let c = s(o.id).flatMap((e) => r.columnOf.get(e.id) ?? []), l = s(o.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (c.length === 0) continue;
					let u = e.groups.find((e) => e.id === o.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${Bu(c, "column")}, ${Bu(l, "row")}`);
				}
			}
		}
	}
	let s = qt(e), c = Kt(e.groups), l = (e) => s.get(e) ?? c.get(e), u = (t) => {
		let n = t === void 0 ? void 0 : e.groups.find((e) => e.id === t);
		return n ? i(n) : void 0;
	}, d = Wt(e.groups), f = Wt(e.nodes), p = (t, n) => {
		let r = (e) => Jt(d, d.has(e) ? d.get(e) : f.get(e)), i = r(n).includes(t) ? t : r(t).includes(n) ? n : void 0;
		return i === void 0 ? void 0 : e.groups.find((e) => e.id === i);
	};
	for (let r of $t(e)) {
		let [e] = mi([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let a = Math.round(e.bx - e.ax), o = Math.round(e.by - e.ay), s = a > 0 ? "right" : "left", c = p(r.from, r.to), d = c ? `inside ${i(c)}` : Math.abs(o) < Ru ? `${s}, level` : Math.abs(a) < Ru ? `straight ${o > 0 ? "down" : "up"}` : `${o > 0 ? "down" : "up"} and ${s}`, [f, m] = [l(r.from), l(r.to)], [h, g] = [u(f), u(m)];
		h !== void 0 && h === g && ([h, g] = [`${h} (${f})`, `${g} (${m})`]);
		let _ = f === m ? "" : h && g ? `, from ${h} into ${g}` : g ? `, into ${g}` : `, out of ${h}`;
		n.push(`${r.from} ${Lu(r)} ${r.to}: ${d}${_}`);
	}
	return n.push(...Zu(e, t)), n;
}
// src/skill/layoutReport.ts
var $u = 4, ed = 1.5, td = 3, nd = 10, rd = (e) => new Set(e.map(Math.round)).size, id = (e) => rd(e.map((e) => e.x)), ad = (e) => rd(e.map((e) => e.y)), od = (e) => `${id(e)} x ${ad(e)}`, sd = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function cd(e, t) {
	let n = qt(e), r = Kt(e.groups), i = Gt(e.groups), a = new Map([...i.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, i.length + t])]), o = (e) => a.get(e) ?? 0, s = new Map(i.map((e) => [e.id, `"${e.label || e.id}"`])), c = (e) => s.get(e) ?? e, l = (e) => {
		let t = (e) => n.get(e) ?? r.get(e) ?? e, [i = "", a = ""] = [t(e.from), t(e.to)].sort((e, t) => o(e) - o(t));
		return {
			key: Yt(i, a),
			rank: [o(i), o(a)],
			text: i === a ? c(i) : `${c(i)}–${c(a)}`
		};
	}, u = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [l(e), l(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Yt(t.key, r.key), a = u.get(i);
		a ? a.count++ : u.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...u.values()].sort((e, t) => t.count - e.count);
}
function ld(e, t, n) {
	let r = e.find((e) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from), i = r ? Lu(r) : "-->";
	return `${t.from} ${i} ${t.to} points back: it closes the loop ${t.loop.join(" → ")}, which the lines before it set out, so it does not set where the two stand. ${t.from} stands in column ${n(t.from)}, and ${t.to} in column ${n(t.to)}.`;
}
function ud(e) {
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
function dd(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = Ci(e), n = $t(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = pn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = mi(pi(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !gi(e, t) && _i(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? Lu(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${sd(o, s)}), ${id(i)} columns x ${ad(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = Wt(e.groups), h = (t) => e.nodes.filter((e) => Jt(m, e.parentId).includes(t)), g = Gt(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0);
	g.length > 0 && p.push(`layout: zones, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${od(t)}`).join(", ")}`);
	let _ = Yu(e);
	if (_.length > 0) {
		let e = _.map((e) => {
			let n = ud(e), r = Xu(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = cd(e, l), n = t.slice(nd), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, nd).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * ed && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let n = e.nodes.filter((e) => e.parentId === t.id).flatMap((e) => r(e.id));
		n.length >= $u && id(n) === 1 && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${n.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => Math.round(e.x)))].sort((e, t) => e - t), b = (e) => y.indexOf(Math.round(t.nodes[e]?.x ?? NaN)) + 1;
	for (let r of si(e)) t.nodes[r.from] && t.nodes[r.to] && v.push({
		code: "back-edge",
		message: ld(n, r, b)
	});
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, td).join("; ")}${f > td ? "; and more" : ""}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var fd = y, pd = 14, md = 16, hd = 414, gd = 180, _d = 2, vd = 4, yd = 4, bd = 202, xd = {
	withLabel: 54,
	bare: 26
}, Sd = 18, Cd = 15, wd = 12.5, Td = 440, Ed = 15;
function Dd(e) {
	let t = D(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => dl(e, wd, Td, "mono", fd)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? dl(o, wd, 412, "mono", fd) : "", c = s ? 30 : 0, l = (e) => fd(e, wd, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + vd + 26,
		height: c + 21 + (r.length - 1) * 19 + Ed
	};
}
function Od(e, t, n) {
	let r = fl(e, 14, t, yd, "normal", fd), i = r.length;
	if (e.includes("\n") || i < 2 || ml(e, r) || n >= t) return r;
	let a = r, o = n, s = t;
	for (let t = 0; t < 8; t++) {
		let t = (o + s) / 2, n = fl(e, 14, t, yd, "normal", fd);
		n.length <= i && !ml(e, n) ? (a = n, s = t) : o = t;
	}
	return a;
}
var kd = .25;
function Ad(e, t) {
	let n = fl(e, 14, t, yd, "normal", fd);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => fd(e[e.length - 1] ?? "", 14, "normal") < kd * t;
	if (!r(n)) return n;
	for (let i = t - 6; i >= Math.max(bd, t * .55); i -= 6) {
		let t = fl(e, 14, i, yd, "normal", fd);
		if (t.length !== n.length || ml(e, t)) break;
		if (!r(t)) return t;
	}
	return n;
}
var jd = (e) => e.reduce((e, t) => Math.max(e, fd(t, 14, "normal")), 0);
function Md(e, t, n) {
	let r = t > 0 ? (e ? xd.withLabel : xd.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + Sd
	};
	let i = r === void 0 ? md : r + Cd;
	return {
		offsetY: i,
		height: i + n + md
	};
}
function Nd(e) {
	let t = Pd(e), n = e.code ? D(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: ml(e.description ?? "", t?.descLines ?? []),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function Pd(e) {
	let t = e.stopLabel !== void 0, n = Fd.get(e);
	if (n && n.by === fd && n.label === e.label && n.description === e.description && n.code === e.code && n.numbered === t) return n.card;
	let r = Id(e);
	return Fd.set(e, {
		by: fd,
		label: e.label,
		description: e.description,
		code: e.code,
		numbered: t,
		card: r
	}), r;
}
var Fd = /* @__PURE__ */ new WeakMap();
function Id(e) {
	let t = e.code ? Dd(e.code) : void 0, n = e.label ? dl(e.label, 15, hd, "bold", fd) : "", r = n ? fd(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + _d : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : pd, l = (e) => Math.max(t ? gd : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? jd(e) + _d : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(hd, s - _d);
		u = Od(e.description, t, bd), u = Ad(e.description, Math.max(s - _d, jd(u)));
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = Md(n !== "", u.length, t?.height), p = l(u), m = {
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
var Ld = (e, t, n, r) => dl(e, t, n, r) !== e;
function Rd(e, t) {
	let n = [], r = nn.width;
	for (let t of e.nodes) pl(t.label, 14, r, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && Ld(t.sub, 11.5, r) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && Ld(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && pl(r.label, gl.size, _l(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		let { overrides: r, shown: i } = ku(e, t);
		for (let [e, { badge: a }] of r) a && i.has(e) && Ld(a, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e,
			text: a
		});
		for (let e of t.statics) e.label && Ld(e.label, 11.5, 188) && n.push({
			kind: "static-label",
			step: t.index,
			from: e.from,
			to: e.to,
			text: e.label
		});
		let a = Au(t.animations);
		for (let [e, r] of t.animations.entries()) {
			let i = {
				step: t.index,
				from: r.from,
				to: r.to
			}, o = a[e], s = Nd(o === void 0 ? r : {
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
var zd = 3, Bd = (e) => `step ${e.index + 1} "${e.title}"`, Vd = (e) => `animate ${e.from} ${Lu(e)} ${e.to}`;
function Hd(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${Bd(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${e.from} ${t ? Lu(t) : "-->"} ${e.to} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function Ud(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${Bd(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${Bd(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${Bd(t)}: ${Vd(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${Bd(t)}: ${Vd(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= zd && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? Ci(e) : void 0;
	for (let t of Rd(e, i)) n("text-cut", Hd(t, e));
	return t;
}
// src/skill/check.ts
var Wd = "Usage: node dav-check.mjs [--write] [--detail] [--map] [--] <file.dav>...", Gd = 0, Kd = 1, qd = 2;
function Jd(e, n, r, i) {
	let a = ju(e);
	if (n) {
		let n = Rt(a);
		n !== a && (t(e, n), a = n);
	}
	let { document: o, diagnostics: s } = Ct(a), c = (e) => console.log(Pu(e));
	for (let t of s) c(Iu(e, a, t));
	let l = r && s.length === 0 ? Ud(o) : [];
	for (let t of l) c(`${e}: hint ${t.code}: ${t.message}`);
	if (r && s.length === 0) {
		let { summary: t, notes: n } = dd(o);
		for (let n of t) c(`${e}: ${n}`);
		for (let t of n) c(`${e}: note ${t.code}: ${t.message}`);
	}
	if (i && s.length === 0) for (let t of Qu(o)) c(`${e}: map: ${t}`);
	if (s.length === 0 && l.length === 0) {
		let { nodes: t, steps: n } = o, r = $t(o);
		c(`${e}: ok (${t.length} nodes, ${r.length} edges, ${n.length} steps)`);
	}
	return s.length === 0 && l.length === 0;
}
function Yd(e, t = Wd, r = t, i = (e) => e) {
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
	if (a.help) return console.log(r), Gd;
	let s = i(o);
	if (s.length === 0) return console.error(t), qd;
	let c = !0, l = !1;
	for (let e of s) try {
		let { write: t = !1, detail: n = !1, map: r = !1 } = a;
		Jd(e, t, n, r) || (c = !1);
	} catch (t) {
		console.error(`${e}: ${t instanceof Error ? t.message : String(t)}`), l = !0;
	}
	return l ? qd : c ? Gd : Kd;
}
// src/skill/checkEntry.ts
Nu(Wd, () => Yd(process.argv.slice(2)));
