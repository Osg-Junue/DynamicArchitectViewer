// Generated from apps/vscode/src/skill/checkEntry.ts. Do not edit.
import { readFileSync as e, writeFileSync as t } from "node:fs";
// src/model/text.ts
var n = 11.5, r = {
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
}, i = 32, a = 126, o = {
	normal: .6,
	bold: .65,
	mono: .605
}, s = 1, c = 1.4, l = 127744;
function u(e, t) {
	let n = e.codePointAt(0) ?? 0;
	return t !== "mono" && n >= i && n <= a ? r[t][n - i] / 100 : f(e) ? n >= l ? c : s : o[t];
}
function d(e, t, n = "normal") {
	let r = 0;
	for (let t of e) r += u(t, n);
	return r * t;
}
function f(e) {
	if (p(e)) return !0;
	let t = e.codePointAt(0) ?? 0;
	return t === 165 || t === 183 || t === 215 || t === 247 || t >= 8192 && t <= 11263 || t >= 12288 && t <= 12351 || t >= 65024 && t <= 65135;
}
function p(e) {
	let t = e.codePointAt(0) ?? 0;
	return t >= 4352 && t <= 4447 || t >= 11904 && t <= 42191 || t >= 44032 && t <= 55203 || t >= 63744 && t <= 64255 || t >= 65072 && t <= 65103 || t >= 65280 && t <= 65376 || t >= 65504 && t <= 65510 || t >= 127744;
}
var m = /\p{White_Space}+$/u, h = /\P{White_Space}/u;
function g(e) {
	return !h.test(e);
}
function _(e) {
	return e.replace(m, "");
}
function v(e, t) {
	let n = e.replace(/\r\n?/g, "\n").replace(/\t/g, "  ").split("\n"), r = (e) => e !== void 0 && g(e);
	if (t?.stripAllOuterBlankLines) {
		for (; r(n[0]);) n.shift();
		for (; r(n[n.length - 1]);) n.pop();
	} else n.length > 1 && (r(n[0]) && n.shift(), r(n[n.length - 1]) && n.pop());
	let i = n.map(_), a = Infinity;
	for (let e of i) {
		if (e.length === 0) continue;
		let t = /^ */.exec(e)?.[0].length ?? 0;
		t < a && (a = t);
	}
	return !Number.isFinite(a) || a === 0 ? i.join("\n") : i.map((e) => e.length > 0 ? e.slice(a) : "").join("\n");
}
function y(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = 1;
	for (let t = 0; t < n; t++) e.charCodeAt(t) === 10 && r++;
	return r;
}
// src/model/types.ts
var b = /* @__PURE__ */ "server.container.function.runtime.database.cache.queue.storage.lb.firewall.cdn.cloud.building.router.hub.wifi.external.auth.ai.api.mail.monitor.schedule.search.logic.webhook.payment.key.dns.shield.stream.event.nat.registry.warehouse.vault.audit.gateway.endpoint.nosql.workflow.pipeline.alert.region.network.account.screen.modal.browser.desktop.mobile.terminal.device.printer.chat.sheet.file.user.users.bot".split(".");
function x(e) {
	return b.includes(e);
}
var S = [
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
function C(e) {
	return S.includes(e);
}
var w = "none", T = [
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
], E = ["solid", "dashed"];
function D(e) {
	return E.includes(e);
}
var O = ["border"];
function k(e) {
	return O.includes(e);
}
function A(e, t) {
	return `${e}->${t}`;
}
var j = {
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
		border: "border",
		like: "group"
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
}, M = {
	node: /* @__PURE__ */ new Set([
		"badge",
		"visible",
		"color"
	]),
	group: /* @__PURE__ */ new Set(["color"])
}, N = [
	"-->",
	"..>",
	"<->",
	"<.>"
], P = {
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
	}
};
new Set(T);
// src/dsl/suggest.ts
function F(e, t) {
	let n, r = 3, i = e.toLowerCase();
	for (let e of t) {
		let t = e.length <= 3 ? 1 : 2, a = ee(i, e);
		a <= t && a < r && (n = e, r = a);
	}
	return n;
}
function ee(e, t) {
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
var te = 1024, ne = 0, re = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, I = class {
	constructor(e = {}) {
		this.id = ne++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
			throw Error("This node type doesn't define a deserialize function");
		}), this.combine = e.combine || null;
	}
	add(e) {
		if (this.perNode) throw RangeError("Can't add per-node props to node types");
		return typeof e != "function" && (e = z.match(e)), (t) => {
			let n = e(t);
			return n === void 0 ? null : [this, n];
		};
	}
};
I.closedBy = new I({ deserialize: (e) => e.split(" ") }), I.openedBy = new I({ deserialize: (e) => e.split(" ") }), I.group = new I({ deserialize: (e) => e.split(" ") }), I.isolate = new I({ deserialize: (e) => {
	if (e && e != "rtl" && e != "ltr" && e != "auto") throw RangeError("Invalid value for isolate: " + e);
	return e || "auto";
} }), I.contextHash = new I({ perNode: !0 }), I.lookAhead = new I({ perNode: !0 }), I.mounted = new I({ perNode: !0 });
var L = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[I.mounted.id];
	}
}, R = Object.create(null), z = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : R, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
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
			let t = this.prop(I.group);
			return t ? t.indexOf(e) > -1 : !1;
		}
		return this.id == e;
	}
	static match(e) {
		let t = Object.create(null);
		for (let n in e) for (let r of n.split(" ")) t[r] = e[n];
		return (e) => {
			for (let n = e.prop(I.group), r = -1; r < (n ? n.length : 0); r++) {
				let i = t[r < 0 ? e.name : n[r]];
				if (i) return i;
			}
		};
	}
};
z.none = new z("", Object.create(null), 0, 8);
var B = class e {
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
			n.push(r ? new z(e.name, r, e.id, e.flags) : e);
		}
		return new e(n);
	}
}, ie = /* @__PURE__ */ new WeakMap(), ae = /* @__PURE__ */ new WeakMap(), V;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(V ||= {});
var H = class e {
	constructor(e, t, n, r, i) {
		if (this.type = e, this.children = t, this.positions = n, this.length = r, this.props = null, i && i.length) {
			this.props = Object.create(null);
			for (let [e, t] of i) this.props[typeof e == "number" ? e : e.id] = t;
		}
	}
	toString() {
		let e = L.get(this);
		if (e && !e.overlay) return e.tree.toString();
		let t = "";
		for (let e of this.children) {
			let n = e.toString();
			n && (t && (t += ","), t += n);
		}
		return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (t.length ? "(" + t + ")" : "") : t;
	}
	cursor(e = 0) {
		return new pe(this.topNode, e);
	}
	cursorAt(e, t = 0, n = 0) {
		let r = new pe(ie.get(this) || this.topNode);
		return r.moveTo(e, t), ie.set(this, r._tree), r;
	}
	get topNode() {
		return new G(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = se(ie.get(this) || this.topNode, e, t, !1);
		return ie.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = se(ae.get(this) || this.topNode, e, t, !0);
		return ae.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return fe(this, e, t);
	}
	iterate(e) {
		let { enter: t, leave: n, from: r = 0, to: i = this.length } = e, a = e.mode || 0, o = (a & V.IncludeAnonymous) > 0;
		for (let e = this.cursor(a | V.IncludeAnonymous);;) {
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
		return this.children.length <= 8 ? this : ve(z.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(z.none, t, n, r)));
	}
	static build(e) {
		return he(e);
	}
};
H.empty = new H(z.none, [], [], 0);
var U = class e {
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
}, W = class e {
	constructor(e, t, n) {
		this.buffer = e, this.length = t, this.set = n;
	}
	get type() {
		return z.none;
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
		for (let s = e; s != t && !(oe(i, r, a[s + 1], a[s + 2]) && (o = s, n > 0)); s = a[s + 3]);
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
function oe(e, t, n, r) {
	switch (e) {
		case -2: return n < t;
		case -1: return r >= t && n < t;
		case 0: return n < t && r > t;
		case 1: return n <= t && r > t;
		case 2: return r > t;
		case 4: return !0;
	}
}
function se(e, t, n, r) {
	for (; e.from == e.to || (n < 1 ? e.from >= t : e.from > t) || (n > -1 ? e.to <= t : e.to < t);) {
		let t = !r && e instanceof G && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : V.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof G && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var ce = class {
	cursor(e = 0) {
		return new pe(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = le(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return le(this, e, t, n);
	}
	resolve(e, t = 0) {
		return se(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return se(this, e, t, !0);
	}
	matchContext(e) {
		return K(this.parent, e);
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
}, G = class e extends ce {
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
				if (a & V.EnterBracketed && l instanceof H && (d = L.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || oe(i, r, u, u + l.length)) {
					if (l instanceof W) {
						if (a & V.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new J(new q(o, l, t, u), null, e);
					} else if (a & V.IncludeAnonymous || !l.type.isAnonymous || me(l)) {
						let s;
						if (!(a & V.IgnoreMounts) && (s = L.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
						let c = new e(l, u, t, o);
						return a & V.IncludeAnonymous || !c.type.isAnonymous ? c : c.nextChild(n < 0 ? l.children.length - 1 : 0, n, r, i, a);
					}
				}
			}
			if (a & V.IncludeAnonymous || !o.type.isAnonymous || (t = o.index >= 0 ? o.index + n : n < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o)) return null;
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
		if (!(r & V.IgnoreOverlays) && (i = L.get(this._tree)) && i.overlay) {
			let a = t - this.from, o = r & V.EnterBracketed && i.bracketed;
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
function le(e, t, n, r) {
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
function K(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var q = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, J = class e extends ce {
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
		if (r & V.ExcludeBuffers) return null;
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
		return new H(this.type, e, t, this.to - this.from);
	}
	toString() {
		return this.context.buffer.childString(this.index);
	}
};
function ue(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof G && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new de(i, n);
}
var de = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return ue(this.heads);
	}
};
function fe(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof G ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = L.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new G(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(se(o, t, n, !1));
		}
	}
	return i ? ue(i) : r;
}
var pe = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~V.EnterBracketed, e instanceof G) this.yieldNode(e);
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
		return e ? e instanceof G ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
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
		return this.buffer ? n & V.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, n));
	}
	parent() {
		if (!this.buffer) return this.yieldNode(this.mode & V.IncludeAnonymous ? this._tree._parent : this._tree.parent);
		if (this.stack.length) return this.yieldBuf(this.stack.pop());
		let e = this.mode & V.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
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
			if (this.mode & V.IncludeAnonymous || e instanceof W || !e.type.isAnonymous || me(e)) return !1;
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
		if (e && e.context == this.buffer) scan: for (let r = this.index, i = this.stack.length; i >= 0;) {
			for (let a = e; a; a = a._parent) if (a.index == r) {
				if (r == this.index) return a;
				t = a, n = i + 1;
				break scan;
			}
			r = this.stack[--i];
		}
		for (let e = n; e < this.stack.length; e++) t = new J(this.buffer, t, this.stack[e]);
		return this.bufferNode = new J(this.buffer, t, this.index);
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
		if (!this.buffer) return K(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return K(this._tree, e, r);
			let a = n[t.buffer[this.stack[i]]];
			if (!a.isAnonymous) {
				if (e[r] && e[r] != a.name) return !1;
				r--;
			}
		}
		return !0;
	}
};
function me(e) {
	return e.children.some((e) => e instanceof W || !e.type.isAnonymous || me(e));
}
function he(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = te, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new U(t, t.length) : t, s = n.types, c = 0, l = 0;
	function u(e, t, _, v, y, b) {
		let { id: x, start: S, end: C, size: w } = o, T = l, E = c;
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
		let D = s[x], O, k, A = S - e;
		if (C - S <= r && (k = h(o.pos - t, y))) {
			let t = new Uint16Array(k.size - k.skip), r = o.pos - k.size, i = t.length;
			for (; o.pos > r;) i = g(k.start, t, i);
			O = new W(t, C - k.start, n), A = k.start - e;
		} else {
			let e = o.pos - w;
			o.next();
			let t = [], s = [], c = x >= a ? x : -1, h = 0, g = C, _ = T;
			for (; o.pos > e;) c >= 0 && o.id == c && o.size >= 0 ? (o.end <= g - r && (p(t, s, S, h, o.end, g, c, _, E), h = t.length, g = o.end, _ = l), o.next()) : b > 2500 ? d(S, e, t, s) : (c >= 0 && o.size == -1 && i[o.id].type == n.types[c] && (h < t.length && p(t, s, S, h, o.end, g, c, _, E), h = t.length + 1, g = o.start, _ = l), u(S, e, t, s, c, b + 1));
			if (c >= 0 && h > 0 && h < t.length && p(t, s, S, h, S, g, c, _, E), t.reverse(), s.reverse(), c > -1 && h > 0) {
				let e = f(D, E);
				O = ve(D, t, s, 0, t.length, 0, C - S, e, e);
			} else O = m(D, t, s, C - S, T - C, E);
		}
		_.push(O), v.push(A);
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
			i.push(new W(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e, t) {
		return (n, r, i) => {
			let a = 0, o = n.length - 1, s, c;
			if (o >= 0 && (s = n[o]) instanceof H) {
				if (!o && s.type == e && s.length == i) return s;
				(c = s.prop(I.lookAhead)) && (a = r[o] + s.length + c - i);
			}
			return m(e, n, r, i, a, t);
		};
	}
	function p(e, t, r, i, a, o, s, c, l) {
		let u = [], d = [];
		for (; e.length > i;) u.push(e.pop()), d.push(t.pop() + r - a);
		e.push(m(n.types[s], u, d, o - a, c - o, l)), t.push(a - r);
	}
	function m(e, t, n, r, i, a, o) {
		if (a) {
			let e = [I.contextHash, a];
			o = o ? [e].concat(o) : [e];
		}
		if (i > 25) {
			let e = [I.lookAhead, i];
			o = o ? [e].concat(o) : [e];
		}
		return new H(e, t, n, r, o);
	}
	function h(e, t) {
		let n = o.fork(), i = 0, s = 0, c = 0, l = n.end - r, u = {
			size: 0,
			start: 0,
			skip: 0
		};
		scan: for (let r = n.pos - e; n.pos > r;) {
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
					else break scan;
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
	return new H(s[e.topID], _.reverse(), v.reverse(), y);
}
var ge = /* @__PURE__ */ new WeakMap();
function _e(e, t) {
	if (!e.isAnonymous || t instanceof W || t.type != e) return 1;
	let n = ge.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof H)) {
				n = 1;
				break;
			}
			n += _e(e, r);
		}
		ge.set(t, n);
	}
	return n;
}
function ve(e, t, n, r, i, a, o, s, c) {
	let l = 0;
	for (let n = r; n < i; n++) l += _e(e, t[n]);
	let u = Math.ceil(l * 1.5 / 8), d = [], f = [];
	function p(t, n, r, i, o) {
		for (let s = r; s < i;) {
			let r = s, l = n[s], m = _e(e, t[s]);
			for (s++; s < i; s++) {
				let n = _e(e, t[s]);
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
				d.push(ve(e, t, n, r, s, l, i, null, c));
			}
			f.push(l + o - a);
		}
	}
	return p(t, n, r, i, 0), (s || c)(d, f, o);
}
var ye = class {
	startParse(e, t, n) {
		return typeof e == "string" && (e = new be(e)), n = n ? n.length ? n.map((e) => new re(e.from, e.to)) : [new re(0, 0)] : [new re(0, e.length)], this.createParse(e, t || [], n);
	}
	parse(e, t, n) {
		let r = this.startParse(e, t, n);
		for (;;) {
			let e = r.advance();
			if (e) return e;
		}
	}
}, be = class {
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
new I({ perNode: !0 });
// ../../node_modules/@lezer/lr/dist/index.js
var xe = class e {
	constructor(e, t, n, r, i, a, o, s, c, l = 0, u) {
		this.p = e, this.stack = t, this.state = n, this.reducePos = r, this.pos = i, this.score = a, this.buffer = o, this.bufferBase = s, this.curContext = c, this.lookAhead = l, this.parent = u;
	}
	toString() {
		return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
	}
	static start(t, n, r = 0) {
		let i = t.parser.context;
		return new e(t, [], n, r, r, 0, [], 0, i ? new Se(i, i.start) : null, 0, null);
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
		this.pushState(t, n), this.buffer.push(r, n, i, -1), this.curContext && this.updateContext(this.curContext.tracker.reuse(this.curContext.context, e, this, this.p.stream.reset(this.pos - e.length)));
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
		for (let t = new Ce(this);;) {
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
		this.curContext && this.updateContext(this.curContext.tracker.shift(this.curContext.context, e, this, this.p.stream.reset(t)));
	}
	reduceContext(e, t) {
		this.curContext && this.updateContext(this.curContext.tracker.reduce(this.curContext.context, e, this, this.p.stream.reset(t)));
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
			let t = new Se(this.curContext.tracker, e);
			t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
		}
	}
	setLookAhead(e) {
		return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
	}
	close() {
		this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
	}
}, Se = class {
	constructor(e, t) {
		this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
	}
}, Ce = class {
	constructor(e) {
		this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
	}
	reduce(e) {
		let t = e & 65535, n = e >> 19;
		n == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (n - 1) * 3;
		let r = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
		this.state = r;
	}
}, we = class e {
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
function Te(e, t = Uint16Array) {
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
var Ee = class {
	constructor() {
		this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
	}
}, De = new Ee(), Oe = class {
	constructor(e, t) {
		this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = De, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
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
		if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = De, this.pos != e) {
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
}, ke = class {
	constructor(e, t) {
		this.data = e, this.id = t;
	}
	token(e, t) {
		let { parser: n } = t.p;
		je(this.data, e, t, this.id, n.data, n.tokenPrecTable);
	}
};
ke.prototype.contextual = ke.prototype.fallback = ke.prototype.extend = !1;
var Ae = class {
	constructor(e, t, n) {
		this.precTable = t, this.elseToken = n, this.data = typeof e == "string" ? Te(e) : e;
	}
	token(e, t) {
		let n = e.pos, r = 0;
		for (;;) {
			let n = e.next < 0, i = e.resolveOffset(1, 1);
			if (je(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
Ae.prototype.contextual = ke.prototype.fallback = ke.prototype.extend = !1;
function je(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	scan: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || Ne(n, t.token.value, i, a))) {
				t.acceptToken(n);
				break;
			}
		}
		let r = t.next, l = 0, u = e[o + 2];
		if (t.next < 0 && u > l && e[n + u * 3 - 3] == 65535) {
			o = e[n + u * 3 - 1];
			continue scan;
		}
		for (; l < u;) {
			let i = l + u >> 1, a = n + i + (i << 1), s = e[a], c = e[a + 1] || 65536;
			if (r < s) u = i;
			else if (r >= c) l = i + 1;
			else {
				o = e[a + 2], t.advance();
				continue scan;
			}
		}
		break;
	}
}
function Me(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function Ne(e, t, n, r) {
	let i = Me(n, r, t);
	return i < 0 || Me(n, r, e) < i;
}
var Pe = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), Fe = null;
function Ie(e, t, n) {
	let r = e.cursor(V.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var Le = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? Ie(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? Ie(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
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
			if (i instanceof H) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(I.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, Re = class {
	constructor(e, t) {
		this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((e) => new Ee());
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
		return s && e.setLookAhead(s), !n && e.pos == this.stream.end && (n = new Ee(), n.value = e.p.parser.eofTerm, n.start = n.end = e.pos, t = this.addActions(e, n.value, n.end, t)), this.mainToken = n, this.actions;
	}
	getMainToken(e) {
		if (this.mainToken) return this.mainToken;
		let t = new Ee(), { pos: n, p: r } = e;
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
				if (o[s + 1] == 1) s = Ue(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction(Ue(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction(Ue(o, s + 1), t, n, r));
		}
		return r;
	}
}, ze = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Oe(t, r), this.tokens = new Re(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [xe.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new Le(n, e.minRepeatTerm) : null;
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
			let e = r && We(r);
			if (e) return Pe && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw Pe && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return Pe && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
		}
		if (this.recovering) {
			let e = this.recovering == 1 ? 1 : this.recovering * 3;
			if (n.length > e) for (n.sort((e, t) => t.score - e.score); n.length > e;) n.pop();
			n.some((e) => e.reducePos > t) && this.recovering--;
		} else if (n.length > 1) {
			outer: for (let e = 0; e < n.length - 1; e++) {
				let t = n[e];
				for (let r = e + 1; r < n.length; r++) {
					let i = n[r];
					if (t.sameState(i) || t.buffer.length > 500 && i.buffer.length > 500) {
						if ((t.score - i.score || t.buffer.length - i.buffer.length) > 0) n.splice(r--, 1);
						else {
							n.splice(e--, 1);
							continue outer;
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
			if (o > -1 && n.length && (!i || (n.prop(I.contextHash) || 0) == a)) return e.useNode(n, o, t), n;
			if (n.children.length == 0 || n.positions[0] > 0) break;
			let s = n.children[0];
			if (s instanceof H && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = Pe ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return Pe && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), Pe && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), Pe && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return Be(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = Pe ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), Pe && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (Pe && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) Pe && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) Pe && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), Pe && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), Be(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), H.build({
			buffer: we.create(e),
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
		let t = (Fe ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || Fe.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function Be(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var Ve = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, He = class e extends ye {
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
			typeof e == "string" && (e = I[e]);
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
		this.nodeSet = new B(t.map((t, i) => z.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = te;
		let a = Te(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map(Ge), this.states = Te(e.states, Uint32Array), this.data = Te(e.stateData), this.goto = Te(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new ke(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new ze(this, e, t, n);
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
				if (n[i + 1] == 1) a = n[i = Ue(n, i + 2)];
				else if (n[i + 1] == 2) return Ue(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return Ue(n, i + 1);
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
				if (this.data[n + 1] == 1) n = Ue(this.data, n + 2);
				else break;
			}
			r = t(Ue(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = Ue(this.data, n + 2);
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
			return n.specializers[r] = Ge(a), a;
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
		return new Ve(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function Ue(e, t) {
	return e[t] | e[t + 1] << 16;
}
function We(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function Ge(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var Ke = {
	__proto__: null,
	title: 10,
	group: 16,
	desc: 30,
	true: 40,
	false: 42,
	node: 54,
	step: 58,
	focus: 66,
	state: 70,
	animate: 74,
	code: 85,
	static: 92
}, qe = He.deserialize({
	version: 14,
	states: "-zQYQPOOOOQO'#Df'#DfOOQO'#D]'#D]QYQPOOOhQPO'#C_OmQPO'#CvOrQPO'#CcOwQPO'#CxOOQO-E7Z-E7ZOOQO,58y,58yO|QPO,59bO!hQPO,58}O!sQPO,59dOOQO'#Ce'#CeO!xQPO'#ChOOQO1G.|1G.|O#TQPO1G.|O#lQPO'#CuOOQO1G.i1G.iO!nQPO1G.iO!kQPO1G.iO$YQPO'#CzOOQO1G/O1G/OOOQO'#Cj'#CjO$aQPO'#CiOOQO,59S,59SO$fQPO,59SOOQO7+$h7+$hOOQO'#D_'#D_O$nQPO,59aOOQO,59a,59aOOQO7+$T7+$TO!nQPO7+$TOOQO'#Dh'#DhOOQO'#D`'#D`O$yQPO,59fOOQO,59f,59fO%QQPO'#C{O%VQPO'#C|O%[QPO'#DOO%aQPO'#DQO%fQPO'#DZO%kQPO,59TO&PQPO1G.nO&[QPO1G.nOOQO1G.n1G.nOOQO-E7]-E7]OOQO1G.{1G.{OOQO<<Go<<GoOOQO-E7^-E7^OOQO1G/Q1G/QOOQO,59g,59gO&dQPO,59hO&{QPO,59jO'QQPO,59lO'VQPO,59uOOQO'#Dg'#DgOOQO1G.o1G.oOOQO'#Co'#CoOOQO,59x,59xOOQO7+$Y7+$YO'[QPO7+$YOOQO-E7[-E7[O'gQPO'#DaO'lQPO1G/SOOQO1G/U1G/UO(TQPO1G/WO(YQPO1G/aOOQO<<Gt<<GtP(_QPO'#D^OOQO,59{,59{OOQO-E7_-E7_O(gQPO7+$rO)UQPO7+${O)pQPO'#DTO)uQPO'#DUOOQO<<H^<<H^O*QQPO<<H^O*iQPO<<H^OOQO<<Hg<<HgO*pQPO<<HgOOQO,59o,59oOOQO'#Db'#DbO+XQPO,59pOOQO,59p,59pO+dQPO'#DVOOQOAN=xAN=xO+oQPOAN=xOOQOAN>RAN>ROOQO-E7`-E7`OOQO1G/[1G/[OOQO'#DX'#DXO,WQPO,59qOOQO,59q,59qO,fQPO,59qOOQOG23dG23dOOQO1G/]1G/]O,nQPO1G/]OOQO7+$w7+$w",
	stateData: ",|~O!XOSPOS~OTSOWUOkTOmVO~OUXO~OSYO~OSZO~OU[O~OU]OZ^OTjaWjakjamja!Vjagja~OU]OZ^OhaO~OheO~OSgOYiO_gO~OZ^OTjiWjikjimji!Vjigji~OWUOgnOkTO~O_uOqvOswOuxO!OyO~OgtO~P#wO`zO~OY}Of{O~OWUOg!POkTO~Og!SO~P#wOU!TO~OS!UO~OS!VO~OS!WO~OS!XO~OS!YOU!YOa!YOb!YOd![Oe![O~OSgOY!^O_gO~OY!^Of!_O~Of!aO_pagpaqpaspaupa!Opa~OZ^O~Ov!dO~Ov!eO~OSgOY!fO_gO~OS!hO~Of!aO_pigpiqpispiupi!Opi~OS!jO~OS!kO~OSgO_gO~OZ^O`!lOh!mO_tqgtqqtqstqutq!Otq~OZ^O`!lO_}qg}qq}qs}qu}q!O}q~OU!sO~O_uOg!vOz!wO~Oh!mO_tygtyqtystyuty!Oty~OZ^O~P*QOZ^O_}yg}yq}ys}yu}y!O}y~O_uOg!|Oz!wO~OS!}OU#OO|#PO~Oh!mO_t!Rgt!Rqt!Rst!Rut!R!Ot!R~O|#SO_yagyazya~OU#TO|#SO~O|#UO_yigyizyi~O",
	goto: "%m!]PPP!^PPP!bP!jPP!p#]#ePPPP#kPPPPP#n!bP!^P#x#{$TP$TP$TPP$X$_$PP$iP$TP$l$r$x%O%U%[PPP%b%f%iTPORSPORTlamQ`YRdZQ_YQcZQk`QpdQ!c!VQ!o!jQ!q!kQ!y!pR!z!rQj^V!]{!_!gXh^{!_!gR!YzQbZSocdR!QpRf[SqesT!t!m!uTqesQ!p!jR!r!kQ!n!jS!x!o!pR#R!yR#Q!wQRORWRQ|jR!`|QmaR!OmQseR!RsQ!b!UR!i!bQ!u!mR!{!uTQORR!ZzTres",
	nodeNames: "⚠ LineComment Document Title Identifier title String Group group Label ] [ Attributes Attribute AttrName desc : Number Color Boolean true false , } { GroupBody Node node Step step StepBody Desc Focus focus State state Animate animate Arrow EdgeLabel AnimateBody Code code CodeLang CodeFence Static static",
	maxTerm: 58,
	nodeProps: [[
		"openedBy",
		10,
		"[",
		23,
		"{"
	], [
		"closedBy",
		11,
		"]",
		24,
		"}"
	]],
	skippedNodes: [0, 1],
	repeatNodeCount: 6,
	tokenData: "*h~RkX^!vpq!vrs#kst%_|}%y}!O&O!O!P&}!P!Q'T!Q![&d![!]'r!^!_'w!c!}(Q!}#O(c#P#Q(h#R#S(Q#S#T(m#T#o(Q#o#p*^#q#r*c#y#z!v$f$g!v#BY#BZ!v$IS$I_!v$I|$JO!v$JT$JU!v$KV$KW!v&FU&FV!v~!{Y!X~X^!vpq!v#y#z!v$f$g!v#BY#BZ!v$IS$I_!v$I|$JO!v$JT$JU!v$KV$KW!v&FU&FV!v~#nWOY#kZr#krs$Ws#O#k#O#P$]#P;'S#k;'S;=`%X<%lO#k~$]OU~~$`RO;'S#k;'S;=`$i;=`O#k~$lXOY#kZr#krs$Ws#O#k#O#P$]#P;'S#k;'S;=`%X;=`<%l#k<%lO#k~%[P;=`<%l#k~%bR!Q![%k!c!}%k#T#o%k~%pRb~!Q![%k!c!}%k#T#o%k~&OOf~~&RQ}!O&X!Q![&d~&[P!`!a&_~&dOv~~&iQa~!O!P&o!Q![&d~&rP!Q![&u~&zPa~!Q![&u~'QP!O!P&X~'WP!P!Q'Z~'`SP~OY'ZZ;'S'Z;'S;=`'l<%lO'Z~'oP;=`<%l'Z~'wO`~~'zQ}!O&X!O!P&X~(VSS~!Q![(Q!c!}(Q#R#S(Q#T#o(Q~(hOZ~~(mOY~~(pP#S#T(s~(vP#S#T(y~(|TO#S(y#S#T)]#T;'S(y;'S;=`*W<%lO(y~)`TO#S(y#S#T)o#T;'S(y;'S;=`*W<%lO(y~)rTO#S(y#S#T*R#T;'S(y;'S;=`*W<%lO(y~*WO|~~*ZP;=`<%l(y~*cOh~~*hOg~",
	tokenizers: [0],
	topRules: { Document: [0, 2] },
	specialized: [{
		term: 4,
		get: (e) => Ke[e] || -1
	}],
	tokenPrec: 0
}), Je = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function Ye(e) {
	return qe.parse(e);
}
function Xe(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function Ze(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if (Je.has(t.name)) return t;
	return null;
}
function Y(e, t) {
	return e.slice(t.from, t.to);
}
function Qe(e) {
	let t = [], n = e.length >= 2 && e.endsWith("\""), r = e.slice(1, n ? -1 : void 0), i = "";
	for (let e = 0; e < r.length; e++) {
		let n = r[e];
		if (n !== "\\") {
			i += n;
			continue;
		}
		let a = r[e + 1];
		switch (a) {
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
				sequence: `\\${a ?? ""}`
			}), i += `\\${a ?? ""}`;
		}
		e++;
	}
	return {
		value: i,
		invalid: t
	};
}
function $e(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return v(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var et = {
	string: "\"...\"",
	bool: "true | false",
	color: S.join(" | "),
	stateColor: [...S, w].join(" | "),
	icon: b.join(" | "),
	border: E.join(" | "),
	mount: O.join(" | "),
	group: "group id"
};
function tt(e, t, n) {
	let { value: r, invalid: i } = Qe(Y(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function nt(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = j[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = Ze(s);
			if (!t || !c) continue;
			let l = Y(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = rt(e, l, u, c, r);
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
function rt(e, t, n, r, i) {
	let a = Y(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: et[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? tt(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : it(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? at(a, r, i) : o();
		case "border": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return D(e) ? e : o();
		}
		case "mount": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return k(e) ? e : o();
		}
		case "group": return r.name === "Identifier" ? a : o();
	}
}
function it(e, t, n, r) {
	let i = e.toLowerCase();
	if (C(i)) return i;
	if (n && i === "none") return w;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : F(e, S)) ?? "",
		names: (n ? [...S, w] : S).join(", ")
	});
}
function at(e, t, n) {
	let r = e.toLowerCase();
	if (x(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: F(e, b) ?? ""
	});
}
// src/dsl/sourceMap.ts
function ot(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var st = {
	style: "solid",
	direction: "forward"
}, ct = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, lt = /^\s*[A-Za-z_][A-Za-z0-9_]*\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function ut(e, t) {
	let n = [], r = 0;
	for (let i of e.split("\n")) {
		let e = r + i.length, a = i.replace(/\r$/, ""), o = ct.test(a), s = o ? null : lt.exec(a), c = t.some((t) => t.code === "syntax-error" && t.from >= r && t.from <= e);
		if ((o || s) && c) {
			let t = /^\S+/.exec(a.trimStart())?.[0] ?? "", i = s?.[0]?.trim().replace(/\s+/g, " ") ?? "";
			n.push({
				start: r,
				end: e,
				error: {
					code: "syntax-error",
					severity: "error",
					from: r + (a.length - a.trimStart().length),
					to: r + a.trimEnd().length,
					args: o ? {
						token: t,
						hint: "v1-header"
					} : {
						token: t,
						hint: "v1-edge",
						title: i
					}
				}
			});
		}
		r = e + 1;
	}
	return n;
}
function dt(e) {
	let t = new ft(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = ut(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new ft(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var ft = class {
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
		let e = Ye(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of Xe(e)) switch (t.name) {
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
		let t = /* @__PURE__ */ new Set(), n = e.cursor();
		do {
			if (!n.type.isError || t.has(n.from)) continue;
			if (t.add(n.from), n.from >= _(this.text).length) {
				if (t.size > 1) continue;
				let e = this.text.length;
				this.report("unexpected-eof", "error", {
					from: e,
					to: e
				});
				continue;
			}
			let e = n.to > n.from ? Y(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", r = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", i = n.node.prevSibling, a = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && i?.name === "String" && e.startsWith("\"") && !this.text.slice(i.to, n.from).includes("\n") ? Y(this.text, i) : void 0;
			this.report("syntax-error", "error", {
				from: n.from,
				to: Math.max(n.to, n.from + e.length)
			}, a === void 0 ? { token: r(e) } : {
				token: r(e),
				hint: "code-title",
				title: `"${r(a.slice(1, -1))}"`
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
		let l = i.get("like");
		l !== void 0 && this.references.push({
			id: l.value,
			range: ot(l.node),
			allowed: ["group"]
		});
		let u = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: ot(n)
		});
		u && (this.doc.groups.push(a), l !== void 0 && this.likeChecks.push({
			group: a,
			target: l.value,
			range: ot(l.node)
		}));
		let d = e.getChild("GroupBody");
		if (!d) return;
		let f = u ? r : t;
		for (let e of Xe(d)) e.name === "Group" ? this.readGroup(e, f) : e.name === "Node" && this.readNode(e, f);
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
			idRange: ot(n)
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
		for (let e of n ? Xe(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = Y(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: ot(n),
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
			range: ot(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = Y(this.text, n), o = Y(this.text, r), s = Y(this.text, i), c = P[s] ?? st;
		a === o && c.direction === "bidirectional" && this.report("invalid-self-arrow", "error", i, {
			arrow: s,
			suggestion: c.style === "dashed" ? "..>" : "-->"
		});
		let l = ["node", "group"];
		this.references.push({
			id: a,
			range: ot(n),
			allowed: l
		}, {
			id: o,
			range: ot(r),
			allowed: l
		});
		let u = this.readAttributes(e.getChild("Attributes"), t), d = this.readChildString(e, "EdgeLabel"), f = {
			from: a,
			to: o,
			style: c.style,
			direction: c.direction,
			attrs: u
		};
		return d !== void 0 && (f.label = d), f;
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
		n.label !== void 0 && (r.label = n.label);
		let i = n.attrs.value("color");
		i !== void 0 && (r.color = i), t.statics.push(r);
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
		n.label !== void 0 && (i.label = n.label);
		let a = r.value("color");
		a !== void 0 && (i.color = a);
		let o = r.value("icon");
		o !== void 0 && (i.icon = o);
		let s = [], c = r.value("desc");
		c !== void 0 && c.length > 0 && s.push(c);
		let l = e.getChild("AnimateBody");
		s.push(...this.readDescList(l)), s.length > 0 && (i.description = s.join("\n"));
		let u = !1, d, f = r.get("code");
		if (f !== void 0 && (u = !0, g(f.value) || (d = { body: f.value })), l) for (let e of Xe(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = $e(Y(this.text, r))) : n && (a = this.readString(n)), a === void 0 || g(a)) return;
		let o = { body: a };
		return t && (o.lang = Y(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return tt(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of Xe(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return nt(this.text, e, t, this.reportFn);
	}
	declare(e) {
		return this.elements.has(e.id) ? (this.report("duplicate-id", "error", e.idRange ?? e, { id: e.id }), !1) : (this.elements.set(e.id, e), !0);
	}
	resolveReferences() {
		for (let e of this.references) {
			let t = this.elements.get(e.id);
			t ? e.allowed.includes(t.kind) || this.report("reference-kind-mismatch", "error", e.range, {
				id: e.id,
				actual: t.kind,
				expected: e.allowed.join("|")
			}) : this.report("undefined-reference", "error", e.range, { id: e.id });
		}
		for (let e of this.stateChecks) {
			let t = this.elements.get(e.target);
			if (!t) continue;
			let n = M[t.kind];
			for (let [r, i] of e.attrs) n.has(r) || this.report("attribute-not-applicable", "warning", i.node, {
				name: r,
				kind: t.kind
			});
		}
		if (this.likeChecks.length > 0) {
			let e = new Map(this.doc.groups.map((e) => [e.id, e.parentId])), t = (t, n) => {
				for (let r = e.get(n); r !== void 0; r = e.get(r)) if (r === t) return !0;
				return !1;
			};
			for (let e of this.likeChecks) this.elements.get(e.target)?.kind === "group" && (e.group.id === e.target || t(e.group.id, e.target) || t(e.target, e.group.id) ? this.report("invalid-like", "warning", e.range, {
				id: e.group.id,
				target: e.target
			}) : e.group.like = e.target);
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
}, pt = N.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
RegExp(`(?:${pt})\\s*\\w*$`), RegExp(`${pt}|^\\s*(?:animate|static)\\b`);
// src/dsl/diagnostics.ts
var mt = {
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
		"invalid-self-arrow": "自己ループに双方向の矢印 \"{arrow}\" は使えません{suggestion}",
		"invalid-escape": "エスケープシーケンス \"{sequence}\" は使えません（使用可: \\\" \\\\ \\n \\t）",
		"attribute-not-applicable": "属性 \"{name}\" は{kind}には適用されません",
		"empty-state": "state に属性が指定されていません",
		"duplicate-code": "code は1つの animate に1つだけ指定できます（空でない最後のものが使われます）",
		"invalid-like": "グループ \"{id}\" の like に \"{target}\" は指定できません（自分自身・親・子孫は指定不可）"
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
		"invalid-self-arrow": "Bidirectional arrow \"{arrow}\" cannot form a self-loop{suggestion}",
		"invalid-escape": "Invalid escape sequence \"{sequence}\" (allowed: \\\" \\\\ \\n \\t)",
		"attribute-not-applicable": "Attribute \"{name}\" does not apply to {kind}",
		"empty-state": "state has no attributes",
		"duplicate-code": "Only one code block is allowed per animate (the last one that is not empty is used)",
		"invalid-like": "Group \"{id}\" cannot use like \"{target}\" (cannot reference itself, an ancestor, or a descendant)"
	}
}, ht = {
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
}, gt = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(mt.en);
var _t = {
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
}, vt = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function yt(e, t = "en") {
	return mt[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		return r === "suggestion" ? i ? gt[t].replace("{value}", i) : "" : r === "hint" ? (_t[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "") : vt.has(r) ? i.split(/\s*\|\s*/).map((e) => ht[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var bt = "  ", xt = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), St = {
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
}, Ct = /* @__PURE__ */ new Set([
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
function wt(e) {
	let t = Ye(e), n = !1;
	if (t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n) return e;
	let r = [];
	new Tt(e, r).block(t.topNode, 0);
	let i = e.includes("\r\n") ? "\r\n" : "\n";
	return r.length > 0 ? `${r.join(i)}${i}` : "";
}
var Tt = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = bt.repeat(t), r = -1, i = !0;
		for (let a of Xe(e)) {
			let e = a.name === "LineComment";
			if (!e && !Ct.has(a.name)) continue;
			let o = Dt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${Y(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + Y(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = bt.repeat(t);
		if (Et(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(St, e.name) ? St[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !xt.has(e.name)), o = i !== null && Xe(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of Xe(e)) if (t(r)) switch (r.name) {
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
			let t = e.getChild("AttrName"), n = Ze(e);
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
		let r = Y(this.text, {
			from: e.from,
			to: n.from
		}).replace(/[^\P{White_Space}\n]*$/u, ""), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = $e(Y(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(Y(this.text, e), e.from, t, Ot(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = kt(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
		for (let r of e.matchAll(/([^\n]*?)(\r?\n|$)/g)) {
			let e = r[1] ?? "", s = t + (r.index ?? 0), c = [], l = 0;
			for (let t = e.indexOf("\r"); t >= 0; t = e.indexOf("\r", t + 1)) a(s + t) && (c.push(e.slice(l, t)), l = t + 1);
			let [u = "", ...d] = [...c, e.slice(l)];
			if (o) this.lines.push(n + _(u)), o = !1;
			else if (a(s)) this.lines.push(_(u));
			else {
				let e = _(u.startsWith(i) ? u.slice(i.length) : u.trimStart());
				this.lines.push(e ? n + e : "");
			}
			for (let e of d) this.lines.push(_(e));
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
function Et(e) {
	for (let t of Xe(e)) if (t.name === "LineComment" || !xt.has(t.name) && Et(t)) return !0;
	return !1;
}
function Dt(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function Ot(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...Ot(n));
	return t;
}
function kt(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function At(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function jt(e) {
	return e.filter((e) => e.parentId === void 0);
}
function Mt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function Nt(e) {
	let t = Mt(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function Pt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Ft = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function It(e, t) {
	return e <= t ? Ft(e, t) : Ft(t, e);
}
function Lt(e, t, n, r, i, a, o, s) {
	let c = It(t, n), l = e.get(c);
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
function Rt(e, t = A(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function zt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) Lt(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) Lt(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Rt(e));
}
function Bt(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e.animations) Lt(n, t.from, t.to, t.style, t.direction, "animate", t.label);
	for (let t of e.statics) Lt(n, t.from, t.to, t.style, t.direction, "static", t.label, t.color);
	return [...n.values()].map((e) => {
		let n = { ...Rt(e, t.get(e.key) ?? A(e.from, e.to)) };
		return e.staticColor !== void 0 && (n.staticColor = e.staticColor), e.staticLabel !== void 0 && (n.staticLabel = e.staticLabel), e.animateLabel !== void 0 && (n.animateLabel = e.animateLabel), n;
	});
}
function Vt(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/routerHook.ts
var Ht;
function Ut(e) {
	Ht = e;
}
function Wt() {
	return Ht;
}
var Gt;
function Kt(e) {
	Gt = e;
}
function qt() {
	return Gt;
}
// src/scene/crossings.ts
var Jt = 212;
function Yt(e, t, n) {
	return (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
}
function Xt(e, t, n, r) {
	return Yt(e, t, n) * Yt(e, t, r) < 0 && Yt(n, r, e) * Yt(n, r, t) < 0;
}
function Zt(e) {
	let t = [];
	for (let n of e) "points" in n.path && n.path.points.length > 0 && t.push({
		from: n.from,
		to: n.to,
		pts: n.path.points.map((e) => [e.x, e.y])
	});
	let n = 0, r = 0, i = 0, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = (e, t, n) => {
		if (!t || !n) return;
		let r = Math.abs(n[0] - t[0]) > Math.abs(n[1] - t[1]), i = `${e}|${r ? n[0] > t[0] ? "r" : "l" : n[1] > t[1] ? "b" : "t"}`, a = o.get(i) ?? [];
		a.push(r ? t[1] : t[0]), o.set(i, a);
	};
	for (let e of t) {
		let { pts: t } = e;
		n += Math.max(0, t.length - 2), s(e.from, t[0], t[1]), s(e.to, t[t.length - 1], t[t.length - 2]);
		for (let e = 1; e < t.length; e++) {
			let n = t[e - 1], a = t[e];
			n && a && (r += Math.hypot(a[0] - n[0], a[1] - n[1]) / Jt, a[0] < n[0] && (i += (n[0] - a[0]) / Jt));
		}
	}
	let c = 0, l = 0;
	for (let e = 0; e < t.length; e++) {
		let n = t[e];
		if (n) for (let r = e + 1; r < t.length; r++) {
			let e = t[r];
			if (!e) continue;
			let i = 0;
			if ((e.from === n.from || e.from === n.to) && i++, (e.to === n.from || e.to === n.to) && i++, i === 2) continue;
			let o = 0, s = n.pts, u = e.pts;
			for (let e = 1; e < s.length; e++) {
				let t = s[e - 1], n = s[e];
				if (t && n) for (let e = 1; e < u.length; e++) {
					let r = u[e - 1], i = u[e];
					r && i && Xt(t, n, r, i) && o++;
				}
			}
			if (i === 0 ? c += o : l += o, o > 0) {
				for (let t of [n.from, n.to]) for (let n of [e.from, e.to]) if (t !== n) {
					let e = t < n ? `${t}|${n}` : `${n}|${t}`;
					a.set(e, (a.get(e) ?? 0) + o);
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
function Qt(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function $t(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var en = /* @__PURE__ */ new WeakMap();
function tn(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function nn(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	for (let s = 0; s < e.groups.length; s++) {
		let c = e.groups[s];
		t.set(c.id, c), n.set(c.id, s), r.set(c.id, []), i.set(c.id, []), a.set(c.id, []), o.set(c.id, [c.id]);
	}
	for (let n of e.groups) if (n.parentId !== void 0 && t.has(n.parentId)) {
		i.get(n.parentId)?.push(n.id);
		for (let e = n.parentId; e !== void 0; e = t.get(e)?.parentId) o.get(e)?.push(n.id);
	}
	let s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
	for (let n = 0; n < e.nodes.length; n++) {
		let i = e.nodes[n];
		if (s.set(i.id, i), c.set(i.id, n), i.parentId !== void 0 && t.has(i.parentId)) {
			r.get(i.parentId)?.push(i);
			for (let e = i.parentId; e !== void 0; e = t.get(e)?.parentId) a.get(e)?.push(i);
		}
	}
	let l = /* @__PURE__ */ new Map(), u = (e, t, n, r) => {
		if (e === t) return;
		let i = `${e}\0${t}`, a = l.get(i);
		a ? (n && (a.animate = !0), r && (a.solid = !0)) : l.set(i, {
			from: e,
			to: t,
			animate: n,
			solid: r
		});
	};
	for (let t of e.steps) {
		for (let e of t.animations) u(e.from, e.to, !0, e.style === "solid"), e.direction === "bidirectional" && u(e.to, e.from, !0, e.style === "solid");
		for (let e of t.statics) u(e.from, e.to, !1, e.style === "solid"), e.direction === "bidirectional" && u(e.to, e.from, !1, e.style === "solid");
	}
	let d = [...l.values()], f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map();
	for (let e of d) Qt(f, e.from, e), Qt(p, e.to, e);
	return {
		groupById: t,
		nodeById: s,
		groupDeclIdx: n,
		nodeDeclIdx: c,
		directNodes: r,
		childGroups: i,
		descNodes: a,
		descGroups: o,
		edges: d,
		outByNode: f,
		inByNode: p
	};
}
function rn(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function an(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function on(e, t, n) {
	if (e === 0 || t === 0) return [];
	if (e <= 8 && t <= 8) {
		let r = -1, i = -Infinity, a = Infinity, o = Infinity, s = [], c = new Int32Array(e).fill(-1), l = (u, d, f, p, m, h) => {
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
				if (t === -Infinity) continue;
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
			t !== -Infinity && r.push({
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
function sn(e, t, n) {
	let r = 0, i = 0, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = n[0], u = "__like_slot", d = (e, n, l) => {
		let f = `${u}_g_${r++}`, p = {
			slotId: f,
			parentSlotId: l,
			memberGroups: /* @__PURE__ */ new Map([[e, n]]),
			childGroupSlots: [],
			nodeSlots: []
		};
		a.set(n, p), s.set(n, e);
		for (let r of t.directNodes.get(n) ?? []) {
			let t = {
				slotId: `${u}_n_${i++}`,
				parentSlotId: f,
				icon: r.icon.toLowerCase(),
				...r.mount ? { mount: r.mount } : {},
				memberNodes: /* @__PURE__ */ new Map([[e, r.id]])
			};
			p.nodeSlots.push(t), o.set(r.id, t), c.set(r.id, e);
		}
		for (let r of t.childGroups.get(n) ?? []) p.childGroupSlots.push(d(e, r, f));
		return p;
	}, f = d(l, l, void 0), p = /* @__PURE__ */ new Map();
	for (let n of e.groups) if (n.like !== void 0 && t.groupById.has(n.like)) {
		let e = p.get(n.id);
		e || (e = /* @__PURE__ */ new Set(), p.set(n.id, e)), e.add(n.like);
		let t = p.get(n.like);
		t || (t = /* @__PURE__ */ new Set(), p.set(n.like, t)), t.add(n.id);
	}
	let m = (e) => {
		let n = /* @__PURE__ */ new Set([...(t.descNodes.get(e) ?? []).map((e) => e.id), ...t.descGroups.get(e) ?? []]), r = /* @__PURE__ */ new Set();
		for (let e of n) {
			for (let i of t.outByNode.get(e) ?? []) n.has(i.to) || r.add(`out:${i.to}`);
			for (let i of t.inByNode.get(e) ?? []) n.has(i.from) || r.add(`in:${i.from}`);
		}
		return r;
	}, h = (e) => {
		let t = /* @__PURE__ */ new Map(), n = (e) => {
			for (let n of e.nodeSlots) t.set(n.icon, (t.get(n.icon) ?? 0) + 1);
			for (let t of e.childGroupSlots) n(t);
		};
		return n(e), t;
	}, g = (e, t) => {
		let n = 0, r = 0;
		for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
			let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
			n += Math.min(a, o), r += Math.max(a, o);
		}
		return [r === 0 ? 0 : n / r, n];
	};
	for (let e = 1; e < n.length; e++) {
		let r = n[e], l = new Set((t.descNodes.get(r) ?? []).map((e) => e.id)), _ = new Set(t.descGroups.get(r) ?? []), v = (e) => l.has(e) || _.has(e), y = [], b = (e, n) => {
			e.memberGroups.set(r, n), a.set(n, e), s.set(n, r), y.push([e, n]);
			let i = e.childGroupSlots, o = t.childGroups.get(n) ?? [];
			if (o.length === 0) return;
			if (i.length === 0) {
				for (let t of o) i.push(d(r, t, e.slotId));
				return;
			}
			let c = i.map((e) => h(e)), l = i.map((e) => {
				let t = /* @__PURE__ */ new Set();
				for (let n of e.memberGroups.values()) for (let e of m(n)) t.add(e);
				return t;
			}), u = o.map((e) => $t(t.descNodes.get(e) ?? [])), f = o.map((e) => m(e)), _ = [];
			for (let e = 0; e < i.length; e++) {
				let n = i[e], r = [];
				for (let i = 0; i < o.length; i++) {
					let a = o[i], s = p.get(a);
					if (s !== void 0 && [...n.memberGroups.values()].some((e) => s.has(e))) {
						r.push(1e5);
						continue;
					}
					let [d, m] = g(c[e], u[i]), h = 0;
					for (let t of f[i]) l[e].has(t) && h++;
					let _ = c[e].size === 0, v = u[i].size === 0;
					if (!_ && !v && m === 0 && h === 0) {
						r.push(-Infinity);
						continue;
					}
					let y = 0, b = t.groupById.get(a)?.icon, x = [...n.memberGroups.values()].map((e) => t.groupById.get(e)?.icon).filter((e) => e !== void 0);
					b && x.length > 0 && (y = x.includes(b) ? 40 : -20), r.push(Math.round(d * 1e3) + h * 50 + y + (_ && v ? 10 : 0));
				}
				_.push(r);
			}
			let v = on(i.length, o.length, _), x = /* @__PURE__ */ new Map();
			for (let [e, t] of v) x.set(t, i[e]);
			for (let [e, t] of v) b(i[e], o[t]);
			for (let t = 0; t < o.length; t++) {
				if (x.has(t)) continue;
				let n = o[t], a = d(r, n, e.slotId), s = i.length;
				for (let e = t - 1; e >= 0; e--) {
					let t = x.get(e);
					if (t !== void 0) {
						let e = i.indexOf(t);
						e >= 0 && (s = Math.min(i.length, e + 1));
						break;
					}
				}
				i.splice(s, 0, a);
			}
		};
		b(f, r);
		let x = /* @__PURE__ */ new Map(), S = [];
		for (let [e, n] of y) {
			let r = t.directNodes.get(n) ?? [], i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
			for (let t of e.nodeSlots) Qt(i, t.icon, t);
			for (let e of r) Qt(a, e.icon.toLowerCase(), e);
			for (let [t, n] of a) {
				let r = i.get(t);
				r && r.length !== 0 && (r.length === 1 && n.length === 1 ? x.set(n[0].id, r[0]) : S.push({
					tplSlot: e,
					tplList: r,
					candList: n
				}));
			}
		}
		let C = (e) => {
			let n = /* @__PURE__ */ new Map();
			for (let [r, i] of e.memberNodes) {
				let e = new Set(t.descNodes.get(r)?.map((e) => e.id) ?? []), a = new Set(t.descGroups.get(r) ?? []), o = (t) => e.has(t) || a.has(t);
				for (let e of t.outByNode.get(i) ?? []) if (!o(e.to)) {
					let t = `out:${e.to}`;
					n.set(t, !!n.get(t) || e.animate);
				}
				for (let e of t.inByNode.get(i) ?? []) if (!o(e.from)) {
					let t = `in:${e.from}`;
					n.set(t, !!n.get(t) || e.animate);
				}
			}
			return n;
		}, w = (e) => {
			let n = /* @__PURE__ */ new Set();
			for (let [r, i] of e.memberNodes) {
				let e = new Set(t.descNodes.get(r)?.map((e) => e.id) ?? []);
				for (let r of t.outByNode.get(i) ?? []) if (e.has(r.to)) {
					let e = o.get(r.to);
					e && n.add(`out:${e.slotId}`);
				}
				for (let r of t.inByNode.get(i) ?? []) if (e.has(r.from)) {
					let e = o.get(r.from);
					e && n.add(`in:${e.slotId}`);
				}
			}
			return n;
		}, T = (e) => {
			let n = e.memberNodes.entries().next().value, r = /* @__PURE__ */ new Map();
			if (!n) return r;
			let [i, a] = n, o = new Set(t.descNodes.get(i)?.map((e) => e.id) ?? []);
			for (let e of t.outByNode.get(a) ?? []) if (o.has(e.to)) {
				let n = t.nodeById.get(e.to)?.icon.toLowerCase();
				n && r.set(`out:${n}`, (r.get(`out:${n}`) ?? 0) + 1);
			}
			for (let e of t.inByNode.get(a) ?? []) if (o.has(e.from)) {
				let n = t.nodeById.get(e.from)?.icon.toLowerCase();
				n && r.set(`in:${n}`, (r.get(`in:${n}`) ?? 0) + 1);
			}
			return r;
		}, E = (e) => {
			let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
			for (let i of t.outByNode.get(e) ?? []) if (!v(i.to)) {
				let e = `out:${i.to}`;
				n.set(e, !!n.get(e) || i.animate);
			} else if (l.has(i.to)) {
				let e = t.nodeById.get(i.to)?.icon.toLowerCase();
				e && r.set(`out:${e}`, (r.get(`out:${e}`) ?? 0) + 1);
			}
			for (let i of t.inByNode.get(e) ?? []) if (!v(i.from)) {
				let e = `in:${i.from}`;
				n.set(e, !!n.get(e) || i.animate);
			} else if (l.has(i.from)) {
				let e = t.nodeById.get(i.from)?.icon.toLowerCase();
				e && r.set(`in:${e}`, (r.get(`in:${e}`) ?? 0) + 1);
			}
			return {
				ext: n,
				iconBag: r
			};
		};
		for (let e = 0; e < 2; e++) for (let e of S) {
			let { tplList: n, candList: r } = e, i = [];
			for (let e = 0; e < n.length; e++) {
				let a = n[e], o = C(a), s = w(a), c = T(a), u = [];
				for (let e = 0; e < r.length; e++) {
					let n = r[e], i = E(n.id), d = 0;
					for (let [e, t] of i.ext) {
						let n = o.get(e);
						n !== void 0 && (d += n === t ? 30 : 20);
					}
					for (let e of t.outByNode.get(n.id) ?? []) if (l.has(e.to)) {
						let t = x.get(e.to);
						t && s.has(`out:${t.slotId}`) && (d += 30);
					}
					for (let e of t.inByNode.get(n.id) ?? []) if (l.has(e.from)) {
						let t = x.get(e.from);
						t && s.has(`in:${t.slotId}`) && (d += 30);
					}
					for (let e of /* @__PURE__ */ new Set([...c.keys(), ...i.iconBag.keys()])) {
						let t = c.get(e) ?? 0, n = i.iconBag.get(e) ?? 0, r = Math.min(t, n), a = Math.abs(t - n);
						d += r * 10 - a * 6;
					}
					(a.mount ?? "") === (n.mount ?? "") && (d += 100), u.push(d);
				}
				i.push(u);
			}
			let a = on(n.length, r.length, i);
			for (let e of r) x.delete(e.id);
			for (let [e, t] of a) x.set(r[t].id, n[e]);
		}
		for (let [e, n] of y) {
			let a = t.directNodes.get(n) ?? [];
			for (let t = 0; t < a.length; t++) {
				let n = a[t], s = x.get(n.id);
				if (s) s.memberNodes.set(r, n.id), !s.mount && n.mount && (s.mount = n.mount), o.set(n.id, s), c.set(n.id, r);
				else {
					let s = {
						slotId: `${u}_n_${i++}`,
						parentSlotId: e.slotId,
						icon: n.icon.toLowerCase(),
						...n.mount ? { mount: n.mount } : {},
						memberNodes: /* @__PURE__ */ new Map([[r, n.id]])
					}, l = e.nodeSlots.length;
					for (let n = t - 1; n >= 0; n--) {
						let t = a[n], r = o.get(t.id);
						if (r) {
							let t = e.nodeSlots.indexOf(r);
							t >= 0 && (l = Math.min(e.nodeSlots.length, t + 1));
							break;
						}
					}
					e.nodeSlots.splice(l, 0, s), o.set(n.id, s), c.set(n.id, r);
				}
			}
		}
	}
	return {
		rootSlot: f,
		groupSlotByActual: a,
		nodeSlotByActual: o,
		ownerMemberByGroup: s,
		ownerMemberByNode: c
	};
}
function cn(e) {
	if (!tn(e)) return [];
	let t = en.get(e);
	if (t !== void 0) return t;
	let n = nn(e), r = /* @__PURE__ */ new Map(), i = (e) => {
		let t = e;
		for (; r.get(t) !== void 0 && r.get(t) !== t;) t = r.get(t);
		let n = e;
		for (; n !== t;) {
			let e = r.get(n);
			r.set(n, t), n = e;
		}
		return t;
	}, a = (e, t) => {
		let n = i(e), a = i(t);
		n !== a && r.set(a, n);
	}, o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map();
	for (let t of e.groups) {
		if (t.like === void 0) continue;
		let e = t.like;
		n.groupById.has(e) && (e === t.id || rn(n.groupById, t.id, e) || rn(n.groupById, e, t.id) || (r.has(t.id) || r.set(t.id, t.id), r.has(e) || r.set(e, e), a(t.id, e), o.add(t.id), s.set(e, (s.get(e) ?? 0) + 1)));
	}
	let c = /* @__PURE__ */ new Map();
	for (let e of r.keys()) Qt(c, i(e), e);
	let l = [];
	for (let e of c.values()) {
		if (e.length < 2) continue;
		let t = e.filter((t) => !e.some((e) => e !== t && rn(n.groupById, e, t)));
		if (t.length < 2) continue;
		t.sort((e, t) => {
			let r = +!!o.has(e), i = +!!o.has(t);
			if (r !== i) return r - i;
			let a = s.get(e) ?? 0, c = s.get(t) ?? 0;
			return a === c ? (n.groupDeclIdx.get(e) ?? 0) - (n.groupDeclIdx.get(t) ?? 0) : c - a;
		});
		let [r, ...i] = t;
		i.sort((e, t) => (n.groupDeclIdx.get(e) ?? 0) - (n.groupDeclIdx.get(t) ?? 0));
		let a = [r, ...i], c = a.map((e) => an(n.groupById, e));
		l.push({
			members: a,
			maxDepth: Math.max(...c),
			depth: Math.min(...c)
		});
	}
	let u = /* @__PURE__ */ new Set();
	for (let e = 0; e < l.length; e++) {
		let t = l[e];
		for (let r = 0; r < l.length; r++) {
			if (e === r) continue;
			let i = l[r];
			if (i.depth >= t.depth) continue;
			let a = /* @__PURE__ */ new Set(), o = !0;
			for (let e of t.members) {
				let t = i.members.find((t) => rn(n.groupById, t, e));
				if (!t || a.has(t)) {
					o = !1;
					break;
				}
				a.add(t);
			}
			if (o) {
				u.add(e);
				break;
			}
		}
	}
	let d = l.filter((e, t) => !u.has(t));
	d.sort((e, t) => t.maxDepth - e.maxDepth || (n.groupDeclIdx.get(e.members[0]) ?? 0) - (n.groupDeclIdx.get(t.members[0]) ?? 0));
	let f = [];
	for (let t of d) {
		let r = n.groupById.get(t.members[0])?.parentId ?? null, i = t.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === r), a = i, o = sn(e, n, t.members);
		f.push({
			id: t.members[0],
			members: t.members,
			parentId: i ? r : void 0,
			isParallelSiblings: a,
			maxDepth: t.maxDepth,
			mapping: o
		});
	}
	return en.set(e, f), f;
}
// src/layout/metrics.ts
var ln = {
	width: 176,
	height: 118
}, un = {
	width: 54,
	height: 44
}, dn = {
	x: 40,
	y: 40
}, fn = {
	width: 160,
	height: 40
};
function pn(e, t = !1) {
	return Math.ceil(d(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function mn(e, t = !1) {
	let n = Math.min(350, pn(e, t));
	return Math.ceil(n / 2) * 2;
}
function hn(e, t, n = !1) {
	let r = Math.max(40, t - 14 - (n ? 22 : 0) - 4);
	return d(e, 16) > r ? 38 : 18;
}
function gn(e, t) {
	let n = t === "screen" || t === "modal" ? un : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function _n() {
	return Object.create(null);
}
function vn(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function yn(e) {
	let t = e[0];
	if (!t) return {
		...dn,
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
// src/layout/flow2d.ts
var X = ln.width, Z = ln.height, bn = 50, xn = 16, Sn = 16 + ln.width / 2, Cn = 44, wn = 32, Tn = {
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
	likeStack: 1e3,
	likeLate: 1,
	likeOff: 0,
	shared: 1e3,
	useShared: 0,
	sharedTries: 2,
	bendFor: .1,
	unseen: .1,
	polish: 4,
	wFlow: 1,
	wBack: 1,
	wStatic: .7,
	rounds: 2,
	fullSearchKids: 7
}, En = 0, Q = 1, Dn = 2, On = 3;
function kn(e, t) {
	let r = [""], i = /* @__PURE__ */ new Map();
	for (let t of e.groups) i.has(t.id) || (i.set(t.id, r.length), r.push(t.id));
	let a = r.length;
	for (let t of e.nodes) i.has(t.id) || (i.set(t.id, r.length), r.push(t.id));
	let o = [], s = [];
	for (let t of cn(e)) {
		let e = t.members, n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = new Map(e.map((e) => [e, 0])), a = (s, c) => {
			let l = /* @__PURE__ */ new Map();
			for (let r of e) {
				let e = s.memberGroups.get(r);
				if (e === void 0) {
					e = `\u0000like:${t.id}:${s.slotId}:${r}`;
					let i = c ? n.get(c.slotId).get(r) : r;
					o.push({
						id: e,
						group: !0,
						parentId: i,
						icon: ""
					});
				}
				l.set(r, e);
			}
			n.set(s.slotId, l);
			for (let n of s.nodeSlots) {
				let a = /* @__PURE__ */ new Map();
				for (let r of e) {
					let e = n.memberNodes.get(r);
					e === void 0 ? (e = `\u0000like:${t.id}:${n.slotId}:${r}`, o.push({
						id: e,
						group: !1,
						parentId: l.get(r),
						icon: n.icon
					})) : i.set(r, i.get(r) + 1), a.set(r, e);
				}
				r.set(n.slotId, a);
			}
			for (let e of s.childGroupSlots) a(e, s);
		};
		a(t.mapping.rootSlot, void 0);
		let c = e[0];
		for (let t of e) i.get(t) > i.get(c) && (c = t);
		for (let i of e) {
			if (i === c) continue;
			let e = {
				leader: c,
				follower: i,
				boxes: [],
				nodes: []
			}, a = (t) => {
				let o = n.get(t.slotId), s = [];
				for (let e of t.childGroupSlots) {
					let t = n.get(e.slotId);
					s.push([t.get(c), t.get(i)]);
				}
				for (let n of t.nodeSlots) {
					let t = r.get(n.slotId);
					s.push([t.get(c), t.get(i)]), e.nodes.push([t.get(c), t.get(i)]);
				}
				e.boxes.push({
					a: o.get(c),
					b: o.get(i),
					kids: s
				});
				for (let e of t.childGroupSlots) a(e);
			};
			a(t.mapping.rootSlot), s.push(e);
		}
	}
	let c = r.length;
	for (let e of o) i.has(e.id) || (i.set(e.id, r.length), r.push(e.id));
	let l = r.length, u = new Uint8Array(l), f = new Int32Array(l), p = new Uint8Array(l), m = new Uint8Array(l), h = Array.from({ length: l }, () => []), g = Array(l).fill(""), _ = new Uint8Array(l), v = new Float64Array(l), y = new Float64Array(l), b = Array(l).fill("");
	u[0] = 1, f[0] = -1;
	for (let t of e.groups) {
		let e = i.get(t.id);
		e >= a || (u[e] = 1, f[e] = t.parentId === void 0 ? 0 : i.get(t.parentId) ?? 0, g[e] = t.label, _[e] = t.icon === void 0 ? 0 : 1, v[e] = mn(t.label, t.icon !== void 0), y[e] = pn(t.label, t.icon !== void 0) - 12);
	}
	for (let t of e.nodes) {
		let e = i.get(t.id);
		e < a || (f[e] = t.parentId === void 0 ? 0 : i.get(t.parentId) ?? 0, b[e] = t.icon, t.mount === "border" && f[e] > 0 && (m[e] = 1));
	}
	for (let e of o) {
		let t = i.get(e.id);
		t < c || (p[t] = 1, u[t] = +!!e.group, f[t] = i.get(e.parentId) ?? 0, b[t] = e.icon);
	}
	for (let e = 1; e < l; e++) h[f[e]].push(e);
	let x = new Int32Array(l), S = new Int32Array(l);
	{
		let e = 0, t = (n) => {
			x[n] = e++;
			for (let e of h[n]) t(e);
			S[n] = e++;
		};
		t(0);
	}
	let C = (e) => {
		let t = 0;
		for (let n = e; n > 0; n = f[n]) t++;
		return t;
	}, w = Array.from({ length: l }, () => []), T = (e, t) => {
		if (e === t) return !0;
		let n = new Uint8Array(l), r = [e];
		for (n[e] = 1; r.length > 0;) {
			let e = r.pop();
			for (let i of w[e]) {
				if (i === t) return !0;
				n[i] || (n[i] = 1, r.push(i));
			}
		}
		return !1;
	}, E = (e, t) => {
		let n = new Int32Array(l).fill(-1), r = [e];
		n[e] = e;
		for (let e = 0; e < r.length && n[t] === -1; e++) {
			let t = r[e];
			for (let e of w[t]) n[e] === -1 && (n[e] = t, r.push(e));
		}
		if (n[t] === -1) return [e, t];
		let i = [t];
		for (let r = t; r !== e; r = n[r]) i.push(n[r]);
		return i.reverse();
	}, D = [], O = [], k = new Uint8Array(l), A = (e, n, r) => {
		let i = e, a = n, o = C(i), s = C(a), c = i, l = a;
		for (; o > s;) c = i, i = f[i], o--;
		for (; s > o;) l = a, a = f[a], s--;
		for (; i !== a;) c = i, l = a, i = f[i], a = f[a];
		let u = r === 0 ? t.wFlow : r === 1 ? t.wBack : t.wStatic, d = r === 0 && !k[e];
		d && (k[e] = 1), O.push({
			u: e,
			v: n,
			kind: r,
			w: u,
			lca: i,
			cu: c,
			cv: l,
			main: d
		});
	}, j = /* @__PURE__ */ new Set();
	for (let t of e.steps) for (let e of t.animations) {
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let r = t < n ? t * l + n : n * l + t;
		j.has(r) || (j.add(r), T(n, t) ? e.direction === "bidirectional" ? (A(n, t, 0), w[n].push(t)) : (D.push({
			u: t,
			v: n,
			way: E(n, t)
		}), A(t, n, 1)) : (A(t, n, 0), w[t].push(n)));
	}
	for (let t of e.steps) for (let e of t.statics) {
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let r = t < n ? t * l + n : n * l + t;
		j.has(r) || (j.add(r), T(n, t) ? (D.push({
			u: t,
			v: n,
			way: E(n, t)
		}), A(n, t, 2), w[n].push(t)) : (A(t, n, 2), w[t].push(n)));
	}
	let M = new Int32Array(l);
	{
		let e = new Int32Array(l);
		for (let t = 0; t < l; t++) for (let n of w[t]) e[n] = e[n] + 1;
		let t = [];
		for (let n = 0; n < l; n++) e[n] === 0 && t.push(n);
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			for (let n of w[r]) M[n] < M[r] + 1 && (M[n] = M[r] + 1), e[n] = e[n] - 1, e[n] === 0 && t.push(n);
		}
	}
	let N = new Float64Array(l).fill(Infinity), P = new Uint8Array(l);
	{
		let e = 0;
		for (let t of O) N[t.u] === Infinity && (N[t.u] = e++), N[t.v] === Infinity && (N[t.v] = e++), P[t.u] = 1, P[t.v] = 1;
		for (let e = 0; e < l; e++) N[e] === Infinity && (N[e] = 1e6 + e);
		let t = (e) => {
			for (let n of h[e]) t(n), N[n] < N[e] && (N[e] = N[n]), P[n] && (P[e] = 1);
		};
		t(0);
	}
	let F = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of t.statics) {
		if (!e.label) continue;
		let t = i.get(e.from), r = i.get(e.to);
		if (t === void 0 || r === void 0 || t === r) continue;
		let a = Math.ceil(Math.min(188, d(e.label, n)) + 32 - (X - 44)), o = t < r ? t * l + r : r * l + t;
		a > (F.get(o) ?? 0) && F.set(o, a);
	}
	let ee = /* @__PURE__ */ new Set(), te = /* @__PURE__ */ new Set();
	for (let e of O) ee.add(e.u < e.v ? e.u * l + e.v : e.v * l + e.u), (u[e.u] || u[e.v]) && e.cu !== e.lca && e.cv !== e.lca && te.add(e.cu < e.cv ? e.cu * l + e.cv : e.cv * l + e.cu);
	let ne = new Float64Array(l);
	for (let t of Vt(e)) {
		let e = i.get(t);
		e !== void 0 && (ne[e] = 30);
	}
	let re = Array(l).fill(""), I = new Int32Array(l);
	{
		let e = (t) => {
			if (!u[t]) {
				re[t] = `n:${b[t]}${m[t] ? ":m" : ""}`, I[t] = 1;
				return;
			}
			let n = [];
			for (let r of h[t]) e(r), n.push(re[r]), I[t] = I[t] + I[r];
			re[t] = `g(${n.sort().join(",")})`;
		};
		e(0);
	}
	let L = /* @__PURE__ */ new Map(), R = new Uint8Array(l), z = [], B = new Uint8Array(l);
	for (let e of s) {
		let t = i.get(e.leader), n = i.get(e.follower), r = !R[n];
		for (let t of e.boxes) R[i.get(t.b)] && (r = !1);
		if (r) {
			for (let t of e.boxes) {
				let e = i.get(t.a), n = i.get(t.b), r = /* @__PURE__ */ new Map();
				for (let [e, n] of t.kids) r.set(i.get(e), i.get(n));
				let a = L.get(e) ?? [];
				a.push({
					target: n,
					map: r
				}), L.set(e, a), R[n] = 1, B[e] = 1, B[n] = 1;
			}
			z.push({
				a: t,
				b: n,
				nodes: e.nodes.map(([e, t]) => [i.get(e), i.get(t)]),
				siblings: f[t] === f[n],
				written: !0
			});
		}
	}
	{
		let e = (e, t) => re[e] < re[t] ? -1 : re[e] > re[t] ? 1 : e - t, t = (n, r, i) => {
			if (!u[n]) {
				i.push([n, r]);
				return;
			}
			let a = [...h[n]].sort(e), o = [...h[r]].sort(e), s = /* @__PURE__ */ new Map();
			for (let e = 0; e < a.length; e++) s.set(a[e], o[e]);
			let c = L.get(n) ?? [];
			c.push({
				target: r,
				map: s
			}), L.set(n, c), R[r] = 1;
			for (let e = 0; e < a.length; e++) t(a[e], o[e], i);
		}, n = (e) => {
			let r = h[e].filter((e) => u[e] && I[e] >= 2 && !R[e] && !B[e] && !p[e]), i = /* @__PURE__ */ new Map();
			for (let e of r) {
				let t = i.get(re[e]) ?? [];
				t.push(e), i.set(re[e], t);
			}
			for (let e of i.values()) {
				if (e.length < 2) continue;
				e.sort((e, t) => N[e] - N[t] || e - t);
				let n = e[0];
				for (let r = 1; r < e.length; r++) {
					let i = [];
					t(n, e[r], i), z.push({
						a: n,
						b: e[r],
						nodes: i,
						siblings: !0,
						written: !1
					});
				}
			}
			for (let t of h[e]) u[t] && n(t);
		};
		n(0);
	}
	for (let [e, t] of L) {
		let n = y[e], r = v[e];
		for (let e of t) n = Math.max(n, y[e.target]), r = Math.max(r, v[e.target]);
		y[e] = n, v[e] = r;
		for (let e of t) y[e.target] = n, v[e.target] = r;
	}
	let ie = Array.from({ length: l }, () => []), ae = Array.from({ length: l }, () => []), V = Array.from({ length: l }, () => []), H = new Int32Array(l), U = new Uint8Array(l), W = new Int32Array(l);
	for (let e = 0; e < O.length; e++) {
		let t = O[e];
		if (!u[t.u] && !u[t.v] && t.cu !== t.lca && t.cv !== t.lca) for (let n = t.lca; n >= 0; n = f[n]) ie[n].push(e);
		let n = e + 1, r = 0;
		for (let e = f[t.u]; e >= 0; e = f[e]) H[e] === n ? U[e] = U[e] | 1 : (H[e] = n, U[e] = 1, W[r++] = e);
		for (let e = f[t.v]; e >= 0; e = f[e]) H[e] === n ? U[e] = U[e] | 2 : (H[e] = n, U[e] = 2, W[r++] = e);
		let i = (u[t.u] ? 4 : 0) | (u[t.v] ? 8 : 0) | (t.cu !== t.lca && t.cv !== t.lca ? 16 : 0);
		for (let t = 0; t < r; t++) {
			let n = W[t];
			ae[n].push(e), V[n].push(U[n] | i);
		}
	}
	let oe = ie.map((e) => Int32Array.from(e)), se = ae.map((e) => Int32Array.from(e)), ce = V.map((e) => Uint8Array.from(e)), G = O.length, le = new Int32Array(G), K = new Int32Array(G), q = new Int32Array(G), J = new Int32Array(G), ue = new Int32Array(G), de = new Uint8Array(G), fe = new Uint8Array(G), pe = new Float64Array(G);
	for (let e = 0; e < G; e++) {
		let t = O[e];
		le[e] = t.u, K[e] = t.v, q[e] = t.cu, J[e] = t.cv, ue[e] = t.lca, de[e] = t.kind, fe[e] = +!!t.main, pe[e] = t.w;
	}
	return {
		n: l,
		ids: r,
		isGroup: u,
		parent: f,
		kids: h,
		tin: x,
		tout: S,
		edges: O,
		flowIdx: N,
		grank: M,
		minW: v,
		labels: g,
		hasIcon: _,
		loop: ne,
		connected: P,
		dag: w,
		titleEnd: y,
		followers: L,
		isFollower: R,
		twinPairs: z,
		phantom: p,
		labelNeed: F,
		mounted: m,
		linked: ee,
		boxLinked: te,
		closing: D,
		rulesEdges: oe,
		subtreeEdges: se,
		subtreeEdgeMask: ce,
		eU: le,
		eV: K,
		eCu: q,
		eCv: J,
		eLca: ue,
		eKind: de,
		eMain: fe,
		eW: pe
	};
}
function An(e, t, n, r, i, a) {
	let o = t.length, s = new Int32Array(e + 1);
	for (let e = 0; e < o; e++) s[t[e] + 1] = s[t[e] + 1] + 1, s[n[e] + 1] = s[n[e] + 1] + 1;
	for (let t = 0; t < e; t++) s[t + 1] = s[t + 1] + s[t];
	let c = new Int32Array(2 * o);
	{
		let r = s.slice(0, e);
		for (let e = 0; e < o; e++) {
			let i = t[e], a = n[e];
			c[r[i]] = e, r[i] = r[i] + 1, c[r[a]] = e, r[a] = r[a] + 1;
		}
	}
	let l = new Float64Array(e);
	{
		let i = new Int32Array(e);
		for (let e = 0; e < o; e++) i[n[e]] = i[n[e]] + 1;
		let a = [];
		for (let t = 0; t < e; t++) i[t] === 0 && a.push(t);
		for (let e = 0; e < a.length; e++) {
			let o = a[e];
			for (let e = s[o]; e < s[o + 1]; e++) {
				let s = c[e];
				if (t[s] !== o) continue;
				let u = n[s], d = l[o] + r[s];
				d > l[u] && (l[u] = d), i[u] = i[u] - 1, i[u] === 0 && a.push(u);
			}
		}
	}
	if (e <= 1 || o === 0) return l;
	let u = (e) => l[n[e]] - l[t[e]] - r[e], d = new Uint8Array(e), f = new Uint8Array(o), p = 1;
	d[0] = 1;
	let m = () => {
		let r = [];
		for (let t = 0; t < e; t++) d[t] && r.push(t);
		for (; r.length > 0;) {
			let e = r.pop();
			for (let i = s[e]; i < s[e + 1]; i++) {
				let a = c[i], o = t[a] === e ? n[a] : t[a];
				!d[o] && u(a) === 0 && (d[o] = 1, f[a] = 1, p++, r.push(o));
			}
		}
	};
	for (; m(), !(p >= e);) {
		let r = -1, i = Infinity;
		for (let e = 0; e < o; e++) {
			if (d[t[e]] === d[n[e]]) continue;
			let a = u(e);
			a < i && (i = a, r = e);
		}
		if (r < 0) break;
		let a = d[t[r]] ? i : -i;
		for (let t = 0; t < e; t++) d[t] && (l[t] = l[t] + a);
	}
	if (p < e) return l;
	let h = new Int32Array(e), g = new Int32Array(e), _ = new Int32Array(e), v = new Int32Array(e), y = new Int32Array(e), b = new Float64Array(e), x = () => {
		h.fill(-1), g.fill(-1);
		let e = 1, a = 0, o = [0], u = [s[0]];
		for (_[0] = 1; o.length > 0;) {
			let i = o[o.length - 1], d = u[u.length - 1], p = !1;
			for (; d < s[i + 1];) {
				let a = c[d];
				if (d++, !f[a]) continue;
				let m = t[a] === i ? n[a] : t[a];
				if ((m !== h[i] || a !== g[i]) && h[m] === -1 && m !== 0) {
					h[m] = i, g[m] = a, l[m] = t[a] === i ? l[i] + r[a] : l[i] - r[a], _[m] = e, u[u.length - 1] = d, o.push(m), u.push(s[m]), p = !0;
					break;
				}
			}
			p || (v[i] = e++, y[a++] = i, o.pop(), u.pop());
		}
		for (let e = 0; e < a; e++) {
			let r = y[e];
			if (r === 0) continue;
			let a = g[r], o = t[a] === r, l = i[a];
			for (let e = s[r]; e < s[r + 1]; e++) {
				let s = c[e];
				if (s === a) continue;
				let u = t[s] === r, d = u ? n[s] : t[s], p = u === o;
				if (l += p ? i[s] : -i[s], f[s] && h[d] === r && g[d] === s) {
					let e = b[d];
					l += p ? -e : e;
				}
			}
			b[r] = l;
		}
	};
	x();
	let S = (e, t) => _[t] <= v[e] && v[e] <= v[t];
	for (let r = 0; r < a; r++) {
		let r = -1;
		for (let t = 1; t < e; t++) if (b[t] < -1e-9) {
			r = t;
			break;
		}
		if (r < 0) break;
		let i = g[r], a = t[i], s = n[i], c = a, l = !1;
		v[a] > v[s] && (c = s, l = !0);
		let d = -1, p = Infinity;
		for (let e = 0; e < o; e++) if (!f[e] && l === S(t[e], c) && l !== S(n[e], c)) {
			let t = u(e);
			t < p && (p = t, d = e);
		}
		if (d < 0) break;
		f[i] = 0, f[d] = 1, x();
	}
	let C = Infinity;
	for (let t = 0; t < e; t++) l[t] < C && (C = l[t]);
	for (let t = 0; t < e; t++) l[t] = l[t] - C;
	return l;
}
var jn = class {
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
	Gx;
	Gr;
	Gy;
	Gb;
	axisBuf;
	areaBuf;
	segBuf;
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
	sweep;
	lines = 0;
	hasAnyPin;
	pinsOf;
	copies = [];
	alike = [];
	sharedBoxes = [];
	isShared;
	sharedLine;
	peers = /* @__PURE__ */ new Map();
	ordBuf;
	minxBuf;
	intGapY;
	fastX;
	noPhantomEdges;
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
	curHasSweepTurn = !1;
	lastCostValid = !1;
	lastCostS = -1;
	lastCrossings = 0;
	lastHit;
	lastList = [];
	byY = [];
	byX = [];
	nodeMark;
	nodeStamp = 0;
	lean = !1;
	evals = 0;
	constructor(e, t) {
		this.m = e, this.prm = t;
		let n = e.n;
		this.nodeMark = new Int32Array(n), this.P = Array.from({ length: n }, () => []), this.M = Array.from({ length: n }, () => []), this.pp = new Int32Array(n), this.pm = new Int32Array(n), this.layered = new Uint8Array(n), this.orient = new Uint8Array(n), this.ranks = Array.from({ length: n }, () => []), this.active = new Uint8Array(n).fill(1), this.gx = new Float64Array(n), this.gr = new Float64Array(n), this.gy = new Float64Array(n), this.gb = new Float64Array(n), this.Gx = new Float64Array(n), this.Gr = new Float64Array(n), this.Gy = new Float64Array(n), this.Gb = new Float64Array(n), this.axisBuf = new Uint8Array(4 * n), this.areaBuf = new Float64Array(n), this.segBuf = new Float64Array(6 * Math.max(1, e.edges.length)), this.memb = new Int32Array(n), this.hasInnerFlow = new Uint8Array(n);
		for (let t of e.edges) t.kind === 0 && t.cu === t.u && t.cv === t.v && !e.isGroup[t.u] && !e.isGroup[t.v] && (this.hasInnerFlow[t.lca] = 1);
		for (let [t, n] of e.followers) {
			let r = [{
				box: t,
				fromLead: new Map(e.kids[t].map((e) => [e, e]))
			}, ...n.map((e) => ({
				box: e.target,
				fromLead: e.map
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
						to: r
					});
				}
				this.peers.set(e.box, n);
			}
		}
		{
			let r = Array.from({ length: n }, () => []), i = new Uint8Array(n), a = (e) => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;
			for (let t of e.edges) t.kind === 0 && a(t) && (i[t.cv] = 1);
			let o = Array.from({ length: n }, () => /* @__PURE__ */ new Set()), s = Array.from({ length: n }, () => []);
			for (let t of e.edges) t.kind !== 1 && a(t) && (o[t.cv].add(t.cu), t.kind === 0 && s[t.cv].push(t.cu), t.kind === 2 && i[t.cv] || r[t.cv].push(t.cu));
			let c = new Int32Array(n).fill(-1), l = (e) => {
				if (c[e] >= 0) return c[e];
				c[e] = 0;
				let t = 0;
				for (let n of r[e]) t = Math.max(t, l(n) + 1);
				return c[e] = t, t;
			}, u = (e, t) => {
				let n = /* @__PURE__ */ new Set([e]), r = [e];
				for (let e = 0; e < r.length; e++) for (let i of s[r[e]]) {
					if (i === t) return !0;
					n.has(i) || (n.add(i), r.push(i));
				}
				return !1;
			};
			this.isShared = new Int32Array(n), this.sharedLine = new Int32Array(Math.max(1, e.edges.length));
			let d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set(), p = [];
			for (let t of e.twinPairs) {
				if (!t.siblings) continue;
				let e = d.get(t.a) ?? [t.a];
				e.push(t.b), d.set(t.a, e), t.written && f.add(t.a);
			}
			for (let [n, r] of d) {
				r.sort((e, t) => e - t);
				let i = !1;
				for (let e = 0; e < r.length; e++) for (let a = e + 1; a < r.length; a++) {
					let s = r[e], c = r[a], d = [...o[s]].some((e) => e !== c && o[c].has(e)), p = !d && (u(s, c) || u(c, s));
					f.has(n) && t.likeStack > 0 && !p ? (this.alike.push([s, c]), i = !0) : (d || l(s) === l(c)) && (this.copies.push([s, c]), i = !0);
				}
				if (!i || t.shared <= 0) continue;
				let s = new Set(r), c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), m = (e) => {
					if (a(e)) {
						if (s.has(e.cu) && !s.has(e.cv)) return [e.cv, e.cu];
						if (s.has(e.cv) && !s.has(e.cu)) return [e.cu, e.cv];
					}
				};
				for (let t of e.edges) {
					let e = m(t);
					if (!e) continue;
					let n = c.get(e[0]) ?? /* @__PURE__ */ new Set();
					n.add(e[1]), c.set(e[0], n), t.kind === 0 && t.cu === e[0] && d.add(e[0]);
				}
				for (let t = 0; t < e.edges.length; t++) {
					let n = m(e.edges[t]);
					if (!n || d.has(n[0])) continue;
					let [r] = n, i = c.get(r);
					if (i.size < 2) continue;
					let a = p.find((e) => e.box === r);
					a || (a = {
						box: r,
						users: [...i].sort((e, t) => e - t),
						lines: []
					}, p.push(a)), a.users.includes(n[1]) && a.lines.push(t);
				}
			}
			p.sort((e, t) => t.lines.length - e.lines.length || e.box - t.box);
			for (let e of p.slice(0, t.sharedTries)) {
				this.sharedBoxes.push({
					box: e.box,
					users: e.users
				}), this.isShared[e.box] = this.sharedBoxes.length;
				for (let t of e.lines) this.sharedLine[t] = this.sharedBoxes.length;
			}
		}
		this.bandOf = new Int32Array(n), this.rowHead = new Uint8Array(n), this.rowTail = new Uint8Array(n), this.rowsOfGroups = new Uint8Array(n), this.isoOf = Array(n).fill(void 0), this.sweep = new Uint8Array(Math.max(1, e.edges.length)), this.pinSide = new Int8Array(n).fill(-1), this.pinsOf = Array(n).fill(void 0);
		let r = !1;
		for (let t = 1; t < n; t++) {
			if (!e.mounted[t]) continue;
			r = !0;
			let n = e.parent[t], i = 0, a = 0;
			for (let r of e.edges) r.kind === 0 && (r.v === t && !this.inside(r.u, n) && i++, r.u === t && !this.inside(r.v, n) && a++);
			this.pinSide[t] = +(a > i);
			let o = this.pinsOf[n] ?? [];
			o.push(t), this.pinsOf[n] = o;
		}
		for (let t of this.pinsOf) t?.sort((t, n) => e.flowIdx[t] - e.flowIdx[n] || t - n);
		this.hasAnyPin = r, this.ordBuf = new Int32Array(Math.max(1, e.edges.length)), this.minxBuf = new Float64Array(Math.max(1, e.edges.length)), this.intGapY = Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowY) && Number.isInteger(t.gapPeerY);
		let i = Math.min(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX), a = Math.max(t.gapBox, t.gapLinked, t.gapFlowX, t.gapPeerX);
		this.fastX = Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowX) && Number.isInteger(t.gapPeerX) && i >= 0 && X + i >= a;
		let o = !0;
		for (let t = 0; t < e.edges.length; t++) if (e.phantom[e.eU[t]] || e.phantom[e.eV[t]]) {
			o = !1;
			break;
		}
		this.noPhantomEdges = o, this.yDirty = new Uint8Array(n).fill(1), this.yH = new Float64Array(n), this.yRel = new Float64Array(n), this.yOrdBuf = new Int32Array(n), this.xDirty = new Uint8Array(n).fill(1), this.xW = new Float64Array(n), this.xRel = new Float64Array(n), this.xHasIn = new Uint8Array(n), this.xEdgeH = Array(n).fill(void 0), this.xEdgeL = Array(n).fill(void 0);
		let s = 2 * n;
		this.vOwner = new Int32Array(s), this.vStart = new Int32Array(s), this.vEnd = new Int32Array(s);
		for (let t = 0; t < n; t++) e.isGroup[t] ? (this.vOwner[2 * t] = t, t > 0 && (this.vOwner[2 * t + 1] = e.parent[t])) : this.vOwner[2 * t] = e.parent[t];
		this.listBuf = new Int32Array(n), this.boxSt = new Int32Array(n);
		let c = Math.max(1, e.edges.length);
		this.sweepTurnMark = new Int32Array(c), this.flowBuf = new Int32Array(c), this.stillBuf = new Int32Array(c), this.rxX = new Float64Array(s), this.rxMark = new Int32Array(s), this.rxSt = new Int32Array(s), this.rxInSt = new Int32Array(s), this.rxExtraHead = new Int32Array(s), this.rxExtraMark = new Int32Array(s), this.rxExtraTo = new Int32Array(c), this.rxExtraNext = new Int32Array(c), this.nodesBuf = new Int32Array(n), this.byYId = new Int32Array(n), this.byYTop = new Float64Array(n), this.byYLeft = new Float64Array(n), this.byXId = new Int32Array(n), this.byXLeft = new Float64Array(n), this.byXTop = new Float64Array(n), this.nodeYLo = new Int32Array(n), this.nodeYHi = new Int32Array(n), this.nodeXLo = new Int32Array(n), this.nodeXHi = new Int32Array(n), this.touchedBuf = new Int32Array(n), this.segAy = new Float64Array(c), this.segBy = new Float64Array(c), this.segMaxX = new Float64Array(c), this.pMinX = new Float64Array(c), this.pMaxX = new Float64Array(c), this.pMinY = new Float64Array(c), this.pMaxY = new Float64Array(c), this.pAy = new Float64Array(c), this.pBy = new Float64Array(c), this.pDx = new Float64Array(c), this.pDy = new Float64Array(c), this.pC = new Float64Array(c), this.lastHit = new Int32Array(c), this.rootIso = new Uint8Array(n), this.piece = new Int32Array(n).fill(-1);
		{
			let t = e.kids[0], n = new Map(t.map((e) => [e, e])), r = (e) => {
				let t = e;
				for (; n.get(t) !== t;) t = n.get(t);
				return t;
			}, i = (e, t) => {
				let i = r(e), a = r(t);
				i !== a && n.set(Math.max(i, a), Math.min(i, a));
			};
			for (let t of e.edges) t.lca === 0 && t.cu !== 0 && t.cv !== 0 && i(t.cu, t.cv);
			let a = (t) => {
				let n = t;
				for (; e.parent[n] > 0;) n = e.parent[n];
				return n;
			};
			for (let t of e.twinPairs) {
				if (!t.written) continue;
				let e = a(t.a), n = a(t.b);
				e !== n && i(e, n);
			}
			let o = /* @__PURE__ */ new Map();
			for (let e of t) {
				let t = r(e), n = o.get(t) ?? [];
				n.push(e), o.set(t, n);
			}
			let s = (t) => t.some((t) => e.connected[t]), c = (e) => s(e) ? e.length > 1 ? 0 : 1 : 2;
			this.pieces = [...o.values()].sort((t, n) => {
				let r = c(t), i = c(n);
				return r === i ? r < 2 ? t[0] - n[0] : e.ids[t[0]] < e.ids[n[0]] ? -1 : 1 : r - i;
			}), this.pieceLined = this.pieces.map(s), this.pieces.forEach((e, t) => {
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
		let l = e === 0 ? 0 : xn, u = this.xW, d = this.vStart, f = this.vEnd, p = 2 * e, m = p + 1;
		if (c === 0) {
			let t = e === 0 ? 0 : fn.width + 2 * xn;
			u[e] = t, d[p] = 0, t > 0 ? (this.ensureXCap(e, 1), this.xEdgeH[e][0] = m, this.xEdgeL[e][0] = t, f[p] = 1) : f[p] = 0, a[e] = 0;
			return;
		}
		this.ensureXCap(e, (c * (c - 1) >> 1) + 2 * c);
		let h = this.xEdgeH[e], g = this.xEdgeL[e], _ = 0, v = this.xRel, y = this.xHasIn;
		for (let e = 0; e < c; e++) v[o[e]] = l, y[e] = 0;
		let b = this.pm, x = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX, S = this.prm.gapBox, C = this.prm.gapLinked, w = t.boxLinked, T = t.n, E = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = v[t] + (n ? u[t] : X), a = r + l;
			a > E && (E = a);
			let s = n ? 2 * t + 1 : 2 * t, p = _;
			d[s] = p;
			let D = b[t], O = 2147483647;
			for (let a = e + 1; a < c; a++) {
				let e = o[a], s = b[e];
				if (D >= s || s > O) continue;
				O = s, y[a] = 1;
				let c = n || i[e] ? w.has(t < e ? t * T + e : e * T + t) ? C : S : x;
				h[_] = 2 * e, g[_] = n ? c : X + c, _++;
				let l = r + c;
				l > v[e] && (v[e] = l);
			}
			_ === p && (h[_] = m, g[_] = n ? l : X + l, _++), f[s] = _;
		}
		d[p] = _;
		for (let e = 0; e < c; e++) y[e] || (h[_] = 2 * o[e], g[_] = l, _++);
		f[p] = _, u[e] = E, a[e] = 0;
	}
	fillBoxes(e) {
		let t = this.m, n = t.isGroup, r = t.kids, i = this.active, a = this.listBuf, o = this.boxSt, s = this.memb, c = ++this.membId, l = this.lastSolveFast && e === this.lastSolveS, u = this.lastSolveLen, d = 0, f = 0;
		for (o[d++] = e; d > 0;) {
			let e = o[--d];
			if (l && (f >= u || a[f] !== e) && (l = !1), a[f++] = e, s[e] = c, n[e]) {
				let t = r[e];
				for (let e = 0; e < t.length; e++) {
					let n = t[e];
					i[n] && (o[d++] = n);
				}
			}
		}
		return f !== u && (l = !1), this.listLen = f, l;
	}
	rulesXFast(e, t) {
		let n = this.m, r = n.isGroup, i = n.parent, a = this.listBuf, o = this.rxX;
		if (r[e]) {
			this.xDirty[e] && this.updateX(e);
			let n = this.xW, s = this.xRel;
			o[2 * e] = 0, o[2 * e + 1] = n[e];
			for (let e = 1; e < t; e++) {
				let t = a[e], c = o[2 * i[t]] + s[t];
				o[2 * t] = c, r[t] && (o[2 * t + 1] = c + n[t]);
			}
		} else return o[2 * e] = 0, this.sweepStamp++, this.curHasSweepTurn = !1, o;
		let s = ++this.sweepStamp, c = !1, l = this.sweepTurnMark, u = n.rulesEdges[e], d = n.eU, f = n.eV, p = n.eCu, m = n.eCv, h = n.eLca, g = n.eKind, _ = this.memb, v = this.membId, y = this.pp, b = this.pm, x = this.layered, S = this.orient, C = this.bandOf, w = this.rowTail, T = this.rowHead, E = this.prm.useShared, D = this.sharedLine, O = this.prm.staticRule, k = this.flowBuf, A = this.stillBuf, j = 0, M = 0, N = !1;
		for (let e = 0; e < u.length; e++) {
			let t = u[e], n = d[t], r = f[t];
			if (_[n] !== v || _[r] !== v) continue;
			let i = p[t], a = m[t];
			if (y[i] < y[a] ? b[i] < b[a] : b[a] < b[i]) continue;
			let P = h[t];
			if (x[P] && S[P] >= 2 && C[a] > C[i]) C[a] === C[i] + 1 && w[i] === 1 && T[a] === 1 && (l[t] = s, c = !0);
			else if (!(E > 0 && D[t] === E)) {
				let e = g[t];
				e === 0 ? (k[j++] = t, o[2 * r] < o[2 * n] && (N = !0)) : e === 2 && O > 0 && (A[M++] = t, o[2 * r] < o[2 * n] && (N = !0));
			}
		}
		if (this.curHasSweepTurn = c, !N) return o;
		for (let e = 0; e < M; e++) k[j++] = A[e];
		let P = this.xEdgeH, F = this.xEdgeL, ee = this.vOwner, te = this.vStart, ne = this.vEnd, re = 2 * e + 1, I = this.rxMark, L = this.rxSt, R = this.rxInSt, z = this.rxExtraHead, B = this.rxExtraMark, ie = this.rxExtraTo, ae = this.rxExtraNext, V = ++this.rxExtraStamp, H = 0, U = this.rxReachStamp, W = this.rxRaiseStamp;
		for (let e = 0; e < j; e++) {
			let t = k[e], n = 2 * d[t], r = 2 * f[t], i = o[n], a = o[r];
			if (a <= i) {
				U++;
				let e = 0;
				L[e++] = r, I[r] = U;
				let t = !1;
				for (; e > 0;) {
					let r = L[--e];
					if (r !== re) {
						let a = te[r], s = ne[r];
						if (a < s) {
							let c = P[ee[r]];
							for (let r = a; r < s; r++) {
								let a = c[r];
								if (a === n) {
									t = !0;
									break;
								}
								I[a] !== U && (I[a] = U, o[a] <= i && (L[e++] = a));
							}
							if (t) break;
						}
					}
					if (B[r] === V) {
						for (let a = z[r]; a !== -1; a = ae[a]) {
							let r = ie[a];
							if (r === n) {
								t = !0;
								break;
							}
							I[r] !== U && (I[r] = U, o[r] <= i && (L[e++] = r));
						}
						if (t) break;
					}
				}
				if (t) continue;
			}
			let s = H++;
			if (ie[s] = r, ae[s] = B[n] === V ? z[n] : -1, B[n] = V, z[n] = s, a < i) {
				o[r] = i, W++;
				let e = 0;
				for (L[e++] = r, R[r] = W; e > 0;) {
					let t = L[--e];
					R[t] = 0;
					let n = o[t];
					if (t !== re) {
						let r = te[t], i = ne[t];
						if (r < i) {
							let a = ee[t], s = P[a], c = F[a];
							for (let t = r; t < i; t++) {
								let r = s[t], i = n + c[t];
								o[r] < i && (o[r] = i, R[r] !== W && (R[r] = W, L[e++] = r));
							}
						}
					}
					if (B[t] === V) for (let r = z[t]; r !== -1; r = ae[r]) {
						let t = ie[r];
						o[t] < n && (o[t] = n, R[t] !== W && (R[t] = W, L[e++] = t));
					}
				}
			}
		}
		return this.rxReachStamp = U, this.rxRaiseStamp = W, o;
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
		let l = e === 0 ? 0 : xn, u = e === 0 ? 0 : 18, d = this.yH;
		if (c === 0) {
			d[e] = e === 0 ? 0 : u + 2 * xn + fn.height, a[e] = 0;
			return;
		}
		let f = this.yRel, p = t.loop, m = l + u;
		for (let e = 0; e < c; e++) {
			let t = o[e];
			f[t] = m + p[t];
		}
		let h = this.layered[e] !== 0, g = this.orient[e], _ = this.prm.tightRows, v = this.prm.gapFlowY, y = this.prm.gapPeerY, b = this.prm.gapBox, x = this.prm.gapLinked, S = this.bandOf, C = this.pm, w = t.n, T = t.boxLinked, E = t.linked, D = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = f[t] + (n ? d[t] : Z), a = r + l;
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
	reindex(e) {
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
			this.rowsOfGroups[a.target] = this.rowsOfGroups[e], this.isoOf[a.target] = this.isoOf[e]?.map(i), this.ranks[a.target] = this.ranks[e].map((e) => e.map(i)), this.P[a.target] = t.map(i), this.M[a.target] = n.map(i), this.reindex(a.target);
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
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? En : Q : this.pm[t] < this.pm[e] ? Dn : On;
	}
	setLayered(e) {
		let t = this.ranks[e], n = this.orient[e];
		for (let e of t) for (let t of e) this.bandOf[t] = 0, this.rowHead[t] = 0, this.rowTail[t] = 0;
		let r;
		if (n === 1) r = Rn(t);
		else {
			let e = In(t, n);
			if (e.length > 1) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let e of n) for (let n of e) this.bandOf[n] = t;
				for (let e of n[0]) this.rowHead[e] = 1;
				for (let e of n[n.length - 1]) this.rowTail[e] = 1;
			}
			r = Ln(e);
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
			this.rootIso[t] = +!n, this.active[t] = +!!n;
		}
		this.dirtyYGroup(0);
	}
	arrangeRoot() {
		let e = this.coreKids(0);
		e.length === 0 ? (this.P[0] = [], this.M[0] = [], this.layered[0] = 0, this.reindex(0)) : e.every((e) => !this.m.isGroup[e]) ? this.arrangeLayered(0) : this.arrangeFree(0);
	}
	coreKids(e) {
		let t = this.kidsOf(e);
		return this.pinsOf[e] ? t.filter((e) => this.pinSide[e] < 0) : t;
	}
	improvePins(e) {
		let t = this.pinsOf[e];
		if (!t) return !1;
		let n = !1, r = this.evaluate(0, !1);
		for (let i of t) {
			let t = this.pinSide[i], a = t;
			for (let n = 0; n < 4; n++) {
				if (n === t) continue;
				this.pinSide[i] = n, this.reindex(e);
				let o = this.evaluate(0, !1);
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
		this.membId++;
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
	consX(e) {
		let t = this.m, n = {
			tail: [],
			head: [],
			len: [],
			nearBorder: [],
			extent: [],
			soft: []
		}, r = this.lean, i = (e, t, i, a = 0, o = 0) => {
			n.tail.push(e), n.head.push(t), n.len.push(i), r || (n.nearBorder.push(a), n.extent.push(o), n.soft.push(0));
		};
		for (let n of e) {
			if (!t.isGroup[n]) continue;
			let e = n === 0 ? 0 : xn, r = [];
			for (let e of t.kids[n]) this.active[e] && r.push(e);
			let a = n === 0 ? 0 : Math.max(this.withLabels ? t.minW[n] : 0, r.length === 0 ? fn.width + 2 * xn : 0), o = this.withLabels && this.hasPin(n, 0) ? Sn : 0, s = this.withLabels && this.hasPin(n, 1) ? Sn : 0;
			i(2 * n, 2 * n + 1, a > 0 ? a + o + s : 0, 0, 1);
			for (let a of r) {
				i(2 * n, 2 * a, e, 1), t.isGroup[a] ? i(2 * a + 1, 2 * n + 1, e) : i(2 * a, 2 * n + 1, X + e);
				let r = this.pinSide[a];
				if (this.withLabels && r >= 2) {
					let c = r === 2 ? t.titleEnd[n] + wn - Cn : 0, l = o + Math.max(Cn, Cn + c) - X / 2;
					l > e && i(2 * n, 2 * a, l);
					let u = s + Cn + X / 2;
					u > X + e && i(2 * a, 2 * n + 1, u);
				}
			}
			for (let e = 0; e < r.length; e++) for (let a = e + 1; a < r.length; a++) {
				let o = r[e], s = r[a], c = this.rel(o, s);
				c === En ? t.isGroup[o] ? i(2 * o + 1, 2 * s, this.gapX(n, o, s)) : i(2 * o, 2 * s, X + this.gapX(n, o, s)) : c === Dn && (t.isGroup[s] ? i(2 * s + 1, 2 * o, this.gapX(n, o, s)) : i(2 * s, 2 * o, X + this.gapX(n, o, s)));
			}
		}
		return n;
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
			let e = i === 0 ? 0 : xn, a = i === 0 ? 0 : this.withLabels ? hn(r.labels[i], n[i] - t[i], r.hasIcon[i] === 1) : 18, s = [];
			for (let e of r.kids[i]) this.active[e] && s.push(e);
			let c = i === 0 ? 0 : s.length === 0 ? a + 2 * xn + fn.height : 0;
			o(2 * i, 2 * i + 1, c, 0, 1);
			for (let t of s) o(2 * i, 2 * t, e + a + r.loop[t], 1), r.isGroup[t] ? o(2 * t + 1, 2 * i + 1, e) : o(2 * t, 2 * i + 1, Z + e);
			for (let e = 0; e < s.length; e++) for (let t = e + 1; t < s.length; t++) {
				let n = s[e], a = s[t], c = this.rel(n, a);
				if (c === Q) {
					let e = this.gapY(i, n, a) + r.loop[a];
					r.isGroup[n] ? o(2 * n + 1, 2 * a, e) : o(2 * n, 2 * a, Z + e);
				} else if (c === On) {
					let e = this.gapY(i, n, a) + r.loop[n];
					r.isGroup[a] ? o(2 * a + 1, 2 * n, e) : o(2 * a, 2 * n, Z + e);
				}
			}
		}
		return i;
	}
	rulesX(e, t, n) {
		let r = this.m, i = this.consX(t), a = this.lean, o = (e, t, n) => {
			i.tail.push(e), i.head.push(t), i.len.push(n), a || (i.nearBorder.push(0), i.extent.push(0), i.soft.push(0));
		}, s = [], c = [];
		this.sweep.fill(0);
		let l = ++this.sweepStamp, u = !1;
		this.lastSolveFast = !1, this.lastCostValid = !1, this.setMembers(t);
		let d = r.rulesEdges[e];
		for (let e = 0; e < d.length; e++) {
			let t = d[e], n = r.edges[t];
			if (!this.has(n.u) || !this.has(n.v)) continue;
			let i = this.rel(n.cu, n.cv);
			if (i !== Q && i !== On) continue;
			if (this.withLabels) {
				let e = i === Q ? n.v : n.u, t = i === Q ? n.cv : n.cu;
				for (let n = t === e ? 0 : r.parent[e]; n > 0; n = r.parent[n]) {
					let i = r.titleEnd[n] + 10 - X / 2 + (this.hasPin(n, 0) ? Sn : 0);
					if (i > xn) {
						o(2 * n, 2 * e, i);
						for (let [t, r] of this.alikePairs(n, e)) o(2 * t, 2 * r, i);
					}
					if (n === t) break;
				}
			}
			let a = n.lca;
			if (this.layered[a] && this.orient[a] >= 2 && this.bandOf[n.cv] > this.bandOf[n.cu]) {
				let e = this.bandOf[n.cv] === this.bandOf[n.cu] + 1 && this.rowTail[n.cu] === 1 && this.rowHead[n.cv] === 1;
				this.sweep[t] = e ? 2 : 1, e && (this.sweepTurnMark[t] = l, u = !0);
			} else this.prm.useShared > 0 && this.sharedLine[t] === this.prm.useShared || (n.kind === 0 ? s.push(t) : n.kind === 2 && this.prm.staticRule > 0 && c.push(t));
		}
		this.curHasSweepTurn = u;
		for (let e of c) s.push(e);
		if (n && e !== 0) for (let t of r.edges) {
			if (t.kind !== 0 || r.isGroup[t.u] || r.isGroup[t.v] || this.inside(t.u, e) || !this.inside(t.v, e)) continue;
			let n = this.rel(t.cu, t.cv);
			if (n !== Q && n !== On) continue;
			let i = this.Gx[t.u] - this.Gx[e];
			i > 0 && o(2 * e, 2 * t.v, i);
		}
		let f = 2 * r.n, p = i.tail.length, m = new Int32Array(f + 1), h = new Int32Array(f);
		for (let e = 0; e < p; e++) m[i.tail[e] + 1] = m[i.tail[e] + 1] + 1, h[i.head[e]] = h[i.head[e]] + 1;
		for (let e = 0; e < f; e++) m[e + 1] = m[e + 1] + m[e];
		let g = new Int32Array(p);
		{
			let e = m.slice(0, f);
			for (let t = 0; t < p; t++) {
				let n = i.tail[t];
				g[e[n]] = t, e[n] = e[n] + 1;
			}
		}
		let _ = new Float64Array(f);
		{
			let e = [];
			for (let n of t) h[2 * n] === 0 && e.push(2 * n), r.isGroup[n] && h[2 * n + 1] === 0 && e.push(2 * n + 1);
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let t = m[n]; t < m[n + 1]; t++) {
					let r = g[t], a = i.head[r], o = _[n] + i.len[r];
					o > _[a] && (_[a] = o), h[a] = h[a] - 1, h[a] === 0 && e.push(a);
				}
			}
		}
		if (s.length > 0) {
			let e = [], t = new Int32Array(f), n = 0, c = [], l = (r, a) => {
				n++, c.length = 0, c.push(r), t[r] = n;
				let o = _[a];
				for (; c.length > 0;) {
					let r = c.pop();
					for (let e = m[r]; e < m[r + 1]; e++) {
						let r = i.head[g[e]];
						if (r === a) return !0;
						t[r] !== n && (t[r] = n, _[r] <= o && c.push(r));
					}
					let s = e[r];
					if (s) for (let e of s) {
						if (e === a) return !0;
						t[e] !== n && (t[e] = n, _[e] <= o && c.push(e));
					}
				}
				return !1;
			}, u = (t) => {
				let n = [t];
				for (; n.length > 0;) {
					let t = n.pop(), r = _[t];
					for (let e = m[t]; e < m[t + 1]; e++) {
						let t = g[e], a = i.head[t];
						_[a] < r + i.len[t] && (_[a] = r + i.len[t], n.push(a));
					}
					let a = e[t];
					if (a) for (let e of a) _[e] < r && (_[e] = r, n.push(e));
				}
			};
			for (let t of s) {
				let n = r.edges[t], s = 2 * n.u, c = 2 * n.v;
				if (_[c] <= _[s] && l(c, s)) continue;
				o(s, c, 0), a || (i.soft[i.soft.length - 1] = 1);
				let d = e[s];
				d || (d = [], e[s] = d), d.push(c), _[c] < _[s] && (_[c] = _[s], u(c));
			}
		}
		return {
			cons: i,
			x: _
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
	solve(e, t = !1) {
		let n = this.m, r = n.isGroup, i = n.phantom, a = this.gx, o = this.gr, s = this.gy, c = this.gb;
		if (!this.withLabels && !t && this.fastX && this.intGapY) {
			let t = this.fillBoxes(e), l = this.listLen, u = this.listBuf, d = this.rulesXFast(e, l), f = !t;
			for (let e = 0; e < l; e++) {
				let t = u[e], n = d[2 * t];
				r[t] ? (a[t] = n, o[t] = d[2 * t + 1]) : (!f && a[t] !== n && (f = !0), a[t] = n, o[t] = n + X);
			}
			let p = !t;
			if (t) {
				if (r[e]) {
					this.yDirty[e] && this.updateY(e);
					let t = this.yH, i = this.yRel, a = n.parent;
					s[e] = 0, c[e] = t[e];
					for (let e = 1; e < l; e++) {
						let n = u[e], o = s[a[n]] + i[n];
						r[n] ? (s[n] = o, c[n] = o + t[n]) : (!p && s[n] !== o && (p = !0), s[n] = o, c[n] = o + Z);
					}
				} else s[e] = 0, c[e] = Z;
				let t = this.nNodes;
				if (!f && !p) {
					this.curHasSweepTurn && (this.lastCostValid = !1), this.evals++;
					return;
				}
				this.lastCostValid = !1;
				let i = this.byYId, o = this.byYTop, d = this.byYLeft, m = this.byXId, h = this.byXLeft, g = this.byXTop;
				if (p) {
					Mn(i, t, s);
					let e = this.nodeYLo, n = this.nodeYHi;
					for (let e = 0; e < t; e++) {
						let t = i[e];
						o[e] = s[t], d[e] = a[t];
					}
					let r = 0, c = 0, l = NaN;
					for (let a = 0; a < t; a++) {
						let s = i[a], u = o[a];
						if (u !== l) {
							l = u;
							let e = u + bn, n = e - Z + 8, i = e - 8;
							for (; r < t && o[r] <= n;) r++;
							for (; c < t && o[c] < i;) c++;
						}
						e[s] = r, n[s] = c;
					}
				} else for (let e = 0; e < t; e++) d[e] = a[i[e]];
				if (f) {
					Mn(m, t, a);
					let e = this.nodeXLo, n = this.nodeXHi;
					for (let e = 0; e < t; e++) {
						let t = m[e];
						h[e] = a[t], g[e] = s[t];
					}
					let r = 0, i = 0, o = NaN;
					for (let a = 0; a < t; a++) {
						let s = m[a], c = h[a];
						if (c !== o) {
							o = c;
							let e = c + X / 2, n = e - X + 40, a = e - 40;
							for (; r < t && h[r] <= n;) r++;
							for (; i < t && h[i] < a;) i++;
						}
						e[s] = r, n[s] = i;
					}
				} else for (let e = 0; e < t; e++) g[e] = s[m[e]];
				this.evals++;
				return;
			}
			this.lastCostValid = !1, this.lastSolveS = e, this.lastSolveLen = l, this.lastSolveFast = !0;
			let m = this.nodesBuf, h = 0;
			this.nodeStamp++;
			let g = this.nodeStamp, _ = this.nodeMark;
			if (r[e]) {
				this.yDirty[e] && this.updateY(e);
				let t = this.yH, a = this.yRel, o = n.parent;
				s[e] = 0, c[e] = t[e];
				for (let e = 1; e < l; e++) {
					let n = u[e], l = s[o[n]] + a[n];
					s[n] = l, r[n] ? c[n] = l + t[n] : (c[n] = l + Z, i[n] || (m[h++] = n, _[n] = g));
				}
			} else s[e] = 0, c[e] = Z, i[e] || (m[h++] = e, _[e] = g);
			this.rebuildNodeIndex(h, g), this.evals++;
			return;
		}
		this.lastCostValid = !1, this.lastSolveFast = !1;
		let l = this.nodesBuf, u = 0;
		this.nodeStamp++;
		let d = this.nodeStamp, f = this.nodeMark, p = this.boxesOf(e);
		this.lastList = p, this.listLen = p.length;
		for (let e = 0; e < p.length; e++) this.listBuf[e] = p[e];
		this.lean = !0;
		let m = this.rulesX(e, p, t).x, h = m[2 * e];
		for (let e of p) a[e] = m[2 * e] - h, o[e] = r[e] ? m[2 * e + 1] - h : m[2 * e] - h + X;
		if (!this.withLabels && this.intGapY) {
			if (this.lean = !1, r[e]) {
				this.yDirty[e] && this.updateY(e);
				let t = this.yH, a = this.yRel, o = n.parent;
				s[e] = 0, c[e] = t[e];
				for (let e = 1; e < p.length; e++) {
					let n = p[e], m = s[o[n]] + a[n];
					s[n] = m, r[n] ? c[n] = m + t[n] : (c[n] = m + Z, i[n] || (l[u++] = n, f[n] = d));
				}
			} else s[e] = 0, c[e] = Z, i[e] || (l[u++] = e, f[e] = d);
		} else {
			let t = this.consY(p, a, o);
			this.lean = !1;
			let n = this.longest(t), m = n[2 * e];
			for (let e of p) s[e] = n[2 * e] - m, c[e] = r[e] ? n[2 * e + 1] - m : n[2 * e] - m + Z, !r[e] && !i[e] && (l[u++] = e, f[e] = d);
		}
		this.rebuildNodeIndex(u, d), this.evals++;
	}
	rebuildNodeIndex(e, t) {
		let n = this.gx, r = this.gy, i = this.nodesBuf, a = this.nodeMark, o = this.byYId, s = this.byXId, c = e === this.nNodes;
		for (let n = 0; c && n < e; n++) c = a[o[n]] === t;
		if (c) Mn(o, e, r), Mn(s, e, n);
		else {
			for (let t = 0; t < e; t++) {
				let e = i[t];
				o[t] = e, s[t] = e;
			}
			this.nNodes = e, Fn(o, e, r), Fn(s, e, n);
		}
		let l = this.byYTop, u = this.byYLeft, d = this.byXLeft, f = this.byXTop;
		for (let t = 0; t < e; t++) {
			let e = o[t];
			l[t] = r[e], u[t] = n[e];
			let i = s[t];
			d[t] = n[i], f[t] = r[i];
		}
		let p = this.nodeYLo, m = this.nodeYHi, h = this.nodeXLo, g = this.nodeXHi, _ = 0, v = 0, y = 0, b = 0, x = NaN, S = NaN;
		for (let t = 0; t < e; t++) {
			let n = o[t], r = l[t];
			if (r !== x) {
				x = r;
				let t = r + bn, n = t - Z + 8, i = t - 8;
				for (; _ < e && l[_] <= n;) _++;
				for (; v < e && l[v] < i;) v++;
			}
			p[n] = _, m[n] = v;
			let i = s[t], a = d[t];
			if (a !== S) {
				S = a;
				let t = a + X / 2, n = t - X + 40, r = t - 40;
				for (; y < e && d[y] <= n;) y++;
				for (; b < e && d[b] < r;) b++;
			}
			h[i] = y, g[i] = b;
		}
	}
	cost(e, t) {
		let n = this.m, r = this.prm, i = X + r.gapFlowX, a = Z + r.gapFlowY, o = t ? this.Gx[e] : 0, s = t ? this.Gy[e] : 0, c = 0, l = this.segAy, u = this.segBy, d = this.minxBuf, f = this.segMaxX, p = l.length, m = 0, h = this.touchedBuf, g = 0, _ = this.axisBuf, v = n.eU, y = n.eV, b = n.eCu, x = n.eCv, S = n.eKind, C = n.eMain, w = n.eW, T = n.subtreeEdges[e], E = n.subtreeEdgeMask[e], D = n.isGroup, O = this.gx, k = this.gr, A = this.gy, j = this.gb, M = this.memb, N = this.membId, P = this.pp, F = this.pm, ee = this.pinSide, te = r.mountTurn, ne = te > 0 && this.hasAnyPin, re = this.sweepTurnMark, I = this.sweepStamp, L = this.curHasSweepTurn, R = !t && this.lastCostValid && this.lastCostS === e && !L, z = !t && this.fastX && this.intGapY && this.noPhantomEdges, B = this.lastHit, ie = r.useShared, ae = this.sharedLine, V = r.mu, H = r.block, U = r.main, W = r.sweepLen, oe = r.staticDir, se = r.leftFix, ce = r.leftPer, G = r.upFix, le = r.upPer;
		for (let n = 0; n < T.length; n++) {
			let D = T[n], K = E[n], q = v[D], J = y[D];
			if (K === 19) {
				if (M[q] !== N || M[J] !== N) continue;
				let e = S[D], t = b[D], r = x[D], v = -1, y = !1;
				if (ne) {
					let e = ee[q], n = ee[J];
					if (e >= 0 || n >= 0) {
						v = P[t] < P[r] ? F[t] < F[r] ? En : Q : F[r] < F[t] ? Dn : On;
						let i = v === En ? 0 : v === Dn ? 1 : v === Q ? 2 : 3;
						if (e >= 0 && t !== q) {
							let t = i ^ 1;
							c += e === t ? 0 : (e ^ 1) === t ? 4 * te : te;
						}
						n >= 0 && r !== J && (c += n === i ? 0 : (n ^ 1) === i ? 4 * te : te);
					}
				}
				if (e !== 1 && (v < 0 && (v = P[t] < P[r] ? F[t] < F[r] ? En : Q : F[r] < F[t] ? Dn : On), y = v === On, e === 0)) {
					let e = +(v === Q || v === On), n = 4 * t;
					_[n] === 0 && _[n + 1] === 0 && _[n + 2] === 0 && _[n + 3] === 0 && (h[g++] = t), _[n + 2 + e] = 1;
					let i = 4 * r;
					_[i] === 0 && _[i + 1] === 0 && _[i + 2] === 0 && _[i + 3] === 0 && (h[g++] = r), _[i + e] = 1, C[D] && v === Q && (c += U);
				}
				let T = o + O[q] + X / 2, E = s + A[q] + bn, k = o + O[J] + X / 2, j = s + A[J] + bn, K = k - T, ue = j - E, de = L && re[D] === I;
				if (c += w[D] * ((de ? W : 1) * Math.abs(K) / i + V * Math.abs(ue) / a), !de) {
					let e;
					R ? e = B[n] : (e = z ? this.blockedFast(q, J, T, E, k, j) : this.blocked(q, J, T - o, E - s, k - o, j - s), B[n] = e), e > 0 && (c += H * (1 + .25 * (e - 1))), !R && m < p && (T <= k ? (d[m] = T, l[m] = E, f[m] = k, u[m] = j) : (d[m] = k, l[m] = j, f[m] = T, u[m] = E), m++);
				}
				if (e !== 1 && !(ie > 0 && ae[D] === ie)) {
					let t = e === 0 ? 1 : oe;
					K < -8 && !de && (c += t * (se + ce * -K / i)), y && (c += t * (G + le * Math.abs(ue) / a));
				}
				continue;
			}
			let ue = !!(K & 1), de = !!(K & 2);
			if (ue && M[q] !== N || de && M[J] !== N) continue;
			let fe = S[D], pe, me, he, ge, _e = !1;
			if ((K & 19) == 19) {
				let e = b[D], t = x[D], n = -1;
				if (ne) {
					let r = ee[q], i = ee[J];
					if (r >= 0 || i >= 0) {
						n = P[e] < P[t] ? F[e] < F[t] ? En : Q : F[t] < F[e] ? Dn : On;
						let a = n === En ? 0 : n === Dn ? 1 : n === Q ? 2 : 3;
						if (r >= 0 && e !== q) {
							let e = a ^ 1;
							c += r === e ? 0 : (r ^ 1) === e ? 4 * te : te;
						}
						i >= 0 && t !== J && (c += i === a ? 0 : (i ^ 1) === a ? 4 * te : te);
					}
				}
				if (fe !== 1 && (n < 0 && (n = P[e] < P[t] ? F[e] < F[t] ? En : Q : F[t] < F[e] ? Dn : On), _e = n === On, fe === 0)) {
					let r = +(n === Q || n === On), i = 4 * e;
					_[i] === 0 && _[i + 1] === 0 && _[i + 2] === 0 && _[i + 3] === 0 && (h[g++] = e), _[i + 2 + r] = 1;
					let a = 4 * t;
					_[a] === 0 && _[a + 1] === 0 && _[a + 2] === 0 && _[a + 3] === 0 && (h[g++] = t), _[a + r] = 1, C[D] && n === Q && (c += U);
				}
			}
			let ve = !!(K & 4), ye = !!(K & 8);
			if (ue) pe = o + (ve ? (O[q] + k[q]) / 2 : O[q] + X / 2), me = s + (ve ? (A[q] + j[q]) / 2 : A[q] + bn);
			else if (t) pe = ve ? (this.Gx[q] + this.Gr[q]) / 2 : this.Gx[q] + X / 2, me = ve ? (this.Gy[q] + this.Gb[q]) / 2 : this.Gy[q] + bn;
			else {
				fe === 0 && !ye && (c += r.hint * w[D] * (O[J] / i));
				continue;
			}
			if (de) he = o + (ye ? (O[J] + k[J]) / 2 : O[J] + X / 2), ge = s + (ye ? (A[J] + j[J]) / 2 : A[J] + bn);
			else if (t) he = ye ? (this.Gx[J] + this.Gr[J]) / 2 : this.Gx[J] + X / 2, ge = ye ? (this.Gy[J] + this.Gb[J]) / 2 : this.Gy[J] + bn;
			else {
				fe === 0 && !ve && (c += r.hint * w[D] * ((k[e] - O[q] - X) / i));
				continue;
			}
			let be = he - pe, xe = ge - me, Se = L && re[D] === I;
			if (c += w[D] * ((Se ? W : 1) * Math.abs(be) / i + V * Math.abs(xe) / a), ue && de && !Se && !ve && !ye) {
				let e;
				R ? e = B[n] : (e = z ? this.blockedFast(q, J, pe, me, he, ge) : this.blocked(q, J, pe - o, me - s, he - o, ge - s), B[n] = e), e > 0 && (c += H * (1 + .25 * (e - 1))), !R && m < p && (pe <= he ? (d[m] = pe, l[m] = me, f[m] = he, u[m] = ge) : (d[m] = he, l[m] = ge, f[m] = pe, u[m] = me), m++);
			}
			let Ce = ie > 0 && ae[D] === ie;
			if (fe !== 1 && !Ce && !ve && !ye) {
				let e = fe === 0 ? 1 : oe;
				be < -8 && !Se && (c += e * (se + ce * -be / i)), _e && (c += e * (G + le * Math.abs(xe) / a));
			}
		}
		for (let e = 0; e < g; e++) {
			let t = 4 * h[e], n = _[t], i = _[t + 1], a = _[t + 2], o = _[t + 3];
			c += r.mix * (n * o + i * a + a * o + n * i), _[t] = 0, _[t + 1] = 0, _[t + 2] = 0, _[t + 3] = 0;
		}
		if (R) r.cross > 0 && this.lastCrossings > 0 && (c += r.cross * this.lastCrossings);
		else if (r.cross > 0 && m > 1) {
			let t = this.ordBuf;
			if (m === this.lastSegN && e === this.lastSegS) Nn(t, m, d, 4 * m) || Pn(t, 0, m - 1, d);
			else {
				for (let e = 0; e < m; e++) t[e] = e;
				Fn(t, m, d), this.lastSegS = e, this.lastSegN = m;
			}
			let n = this.pMinX, i = this.pMaxX, a = this.pMinY, o = this.pMaxY, s = this.pAy, p = this.pBy, h = this.pDx, g = this.pDy, _ = this.pC;
			for (let e = 0; e < m; e++) {
				let r = t[e], c = d[r], m = f[r], v = l[r], y = u[r], b = m - c, x = y - v;
				n[e] = c, i[e] = m, a[e] = Math.min(v, y), o[e] = Math.max(v, y), s[e] = v, p[e] = y, h[e] = b, g[e] = x, _[e] = x * c - b * v;
			}
			let v = 0, y = this.fastX && this.intGapY && k[e] < 1e7 && j[e] < 1e7;
			for (let e = 0; e < m - 1; e++) {
				let t = i[e];
				if (n[e + 1] >= t) continue;
				let r = a[e], c = o[e], l = n[e], u = s[e], d = p[e], f = h[e], b = g[e];
				if (y) {
					if (b === 0) for (let i = e + 1; i < m && !(n[i] >= t); i++) {
						if ((o[i] - r) * (c - a[i]) <= 0) continue;
						let e = g[i], t = h[i] * u - e * l + _[i];
						t * (t - e * f) >= 0 || v++;
					}
					else {
						let y = _[e];
						for (let x = e + 1; x < m; x++) {
							let e = n[x];
							if (e >= t) break;
							if ((o[x] - r) * (c - a[x]) <= 0 || (f * s[x] - b * e + y) * (f * p[x] - b * i[x] + y) >= 0) continue;
							let m = h[x], S = g[x], C = _[x];
							(m * u - S * l + C) * (m * d - S * t + C) >= 0 || v++;
						}
					}
				} else for (let _ = e + 1; _ < m; _++) {
					let e = n[_];
					if (e >= t) break;
					if (o[_] <= r || a[_] >= c) continue;
					let m = s[_], y = f * (m - u) - b * (e - l), x = f * (p[_] - u) - b * (i[_] - l);
					if (y <= 0 && x <= 0 || y >= 0 && x >= 0) continue;
					let S = h[_], C = g[_], w = S * (u - m) - C * (l - e), T = S * (d - m) - C * (t - e);
					w <= 0 && T <= 0 || w >= 0 && T >= 0 || v++;
				}
			}
			this.lastCrossings = v, c += r.cross * v;
		} else this.lastCrossings = 0;
		for (let [e, t] of this.alike) {
			if (r.likeOff > 0) break;
			this.has(e) && this.has(t) && (this.rel(e, t) === Q ? r.likeStack > 0 && (c += Math.abs(this.gx[e] - this.gx[t]) / i) : c += r.likeStack);
		}
		let K = r.useShared > 0 ? this.sharedBoxes[r.useShared - 1] : void 0;
		if (K && this.has(K.box)) {
			let e = !1;
			for (let t of K.users) {
				if (e || !this.has(t)) continue;
				let n = this.rel(t, K.box);
				if (n === Q || n === En) for (let r of K.users) r !== t && this.has(r) && this.rel(K.box, r) === n && (e = !0);
			}
			e || (c += r.shared);
		}
		if (r.usePeers > 0) for (let [e, t] of this.copies) this.has(e) && this.has(t) && this.rel(e, t) !== Q && (c += r.peerCost);
		{
			let t = this.areaBuf, o = this.listBuf, s = this.listLen;
			for (let e = 0; e < s; e++) t[o[e]] = 0;
			for (let r = 0; r < s; r++) {
				let i = o[r];
				if (i === e) continue;
				let a = n.parent[i];
				t[a] = t[a] + (k[i] - O[i]) * (j[i] - A[i]);
			}
			let l = 0;
			for (let e = 0; e < s; e++) {
				let n = o[e];
				D[n] && t[n] !== 0 && (l += (k[n] - O[n]) * (j[n] - A[n]) - t[n]);
			}
			c += r.dead * l / (i * a);
		}
		if (c += r.area * ((k[e] - O[e]) / i + r.mu * (j[e] - A[e]) / a), e === 0) {
			let e = k[0] - O[0], t = j[0] - A[0];
			t > 0 && e > 2400 && e / t > r.wide && (c += r.strip * (e / t - r.wide)), e > 0 && t > 1800 && t / e > r.tall && (c += r.strip * 3 * (t / e - r.tall));
		}
		return !t && this.lastSolveFast && !L ? (this.lastCostValid = !0, this.lastCostS = e) : this.lastCostValid = !1, c;
	}
	blockedFast(e, t, n, r, i, a) {
		let o = a - r;
		if (Math.abs(o) <= 8) {
			let t = this.nodeYLo[e], r = this.nodeYHi[e];
			if (r - t <= 2) return 0;
			let a = Math.min(n, i) - (X - 40), o = Math.max(n, i) - 40, s = this.byYLeft, c = -2;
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
			let i = Math.min(r, a) - (Z - 8), o = Math.max(r, a) - 8, s = this.byXTop, c = -2;
			for (let e = t; e < n; e++) {
				let t = s[e];
				(t - i) * (o - t) > 0 && c++;
			}
			return c;
		}
		let c = bn - Z + 8, l = o > c && o < 42 ? 2 : 1, u = -o > c && -o < 42 ? 2 : 1, d = s < X / 2 - 40 ? 2 : 1, f = Math.min(n, i) - (X - 40), p = Math.max(n, i) - 40, m = Math.min(r, a) - (Z - 8), h = Math.max(r, a) - 8, g = this.byYLeft, _ = this.byXTop, v = this.nodeYLo, y = this.nodeYHi, b = this.nodeXLo, x = this.nodeXHi, S = 0, C = v[e], w = y[e];
		if (w - C > l) {
			S = -l;
			for (let e = C; e < w; e++) {
				let t = g[e];
				(t - f) * (p - t) > 0 && S++;
			}
		}
		let T = b[t], E = x[t];
		if (E - T > d) {
			S -= d;
			for (let e = T; e < E; e++) {
				let t = _[e];
				(t - m) * (h - t) > 0 && S++;
			}
		}
		if (S === 0) return 0;
		let D = 0, O = b[e], k = x[e];
		if (k - O > d) {
			D = -d;
			for (let e = O; e < k; e++) {
				let t = _[e];
				if ((t - m) * (h - t) > 0 && ++D >= S) return S;
			}
		}
		let A = v[t], j = y[t];
		if (j - A > u) {
			D -= u;
			for (let e = A; e < j; e++) {
				let t = g[e];
				if ((t - f) * (p - t) > 0 && ++D >= S) return S;
			}
		}
		return D;
	}
	hitH(e, t, n, r, i) {
		let a = this.byYTop, o = this.byYLeft, s = this.byYId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Z + 8, f = n - 8, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 40 || l >= r + (X - 40)) continue;
			let i = s[n];
			i !== e && i !== t && h++;
		}
		return h;
	}
	hitV(e, t, n, r, i) {
		let a = this.byXLeft, o = this.byXTop, s = this.byXId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - X + 40, f = n - 40, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 8 || l >= r + (Z - 8)) continue;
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
	evaluate(e, t) {
		return this.solve(e, t), this.cost(e, t);
	}
	over(e) {
		let t = this.gr[e] - this.gx[e], n = this.gb[e] - this.gy[e];
		return Math.max(1, t / this.prm.fitW, n / this.prm.fitH);
	}
	variants(e) {
		return this.m.isFollower[e] || this.rowsOfGroups[e] || this.orient[e] >= 2 ? [-1] : this.layered[e] && this.mayTurn(e) ? [0, 1] : [-1];
	}
	foldToFit(e, t, n, r) {
		let i = this.orient[e], a = this.ranks[e].length, o = -1, s = r + this.prm.fit * n;
		for (let r = 1; r <= Math.min(a, 12); r++) {
			this.orient[e] = r === 1 ? 0 : r, this.setLayered(e);
			let i = this.evaluate(t, !1), a = this.over(t);
			a < n - 1e-6 && i + this.prm.fit * a < s - 1e-6 && (s = i + this.prm.fit * a, o = this.orient[e]);
		}
		return this.orient[e] = o >= 0 ? o : i, this.setLayered(e), o >= 0;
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
		let i = (e) => n === 0 ? t.isGroup[e] ? (this.gy[e] + this.gb[e]) / 2 : this.gy[e] + bn : t.isGroup[e] ? (this.gx[e] + this.gr[e]) / 2 : this.gx[e] + X / 2, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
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
	tryPlaces(e, t, n, r, i = !1, a = -1, o = -1, s = -2) {
		let c = this.P[e], l = this.M[e], u = c.length < this.prm.fullSearchKids, d = this.candidates(e, t, c, u), f = this.candidates(e, t, l, u);
		this.active[t] = 1;
		for (let u of this.variants(t)) {
			this.setVariant(t, u);
			let p = a >= 0 && (u < 0 || u === s);
			for (let s of d) {
				c.splice(s, 0, t);
				let d = p && s === a;
				for (let a of f) {
					if (d && a === o) continue;
					l.splice(a, 0, t), this.reindex(e);
					let c = this.evaluate(n, !1), f, p = i ? this.fitOrder(t) : void 0;
					if (p) {
						let e = this.evaluate(n, !1);
						e < c - 1e-9 && (c = e, f = this.ranks[t]), this.ranks[t] = p, this.setLayered(t);
					}
					r(c, s, a, u, f), l.splice(a, 1);
				}
				c.splice(s, 1);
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
		for (let e of n) this.active[e] = 0;
		this.dirtyYGroup(e);
		let a = [{
			P: [],
			M: [],
			orient: [],
			cost: 0,
			sig: ""
		}];
		for (let n of r) {
			let r = [];
			for (let t of a) {
				this.P[e] = [...t.P], this.M[e] = [...t.M];
				for (let [e, n] of t.orient) this.setVariant(e, n);
				let i = [];
				this.tryPlaces(e, n, e, (t, n, r, a) => {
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
					let i = [...t.P], o = [...t.M];
					i.splice(e.i, 0, n), o.splice(e.j, 0, n), r.push({
						P: i,
						M: o,
						orient: e.v < 0 ? t.orient : [...t.orient, [n, e.v]],
						cost: e.cost,
						sig: e.sig
					});
				}
			}
			r.sort((e, t) => e.cost - t.cost);
			{
				let e = /* @__PURE__ */ new Set();
				a = [];
				for (let t of r) if (!e.has(t.sig) && (e.add(t.sig), a.push(t), a.length >= this.prm.beam)) break;
			}
			let i = globalThis.__davTrace;
			if (i) {
				let a = (e) => t.ids[e];
				i(`box ${a(e) || "(root)"} + ${a(n)}: ${r.slice(0, 8).map((e) => `${e.cost.toFixed(2)} P[${e.P.map(a).join(",")}] M[${e.M.map(a).join(",")}]`).join("  ||  ")}`);
			}
		}
		let o = a[0];
		for (let [e, t] of o.orient) this.setVariant(e, t);
		let s = [], c = !1, l = 0, u = [];
		if (r.length > 2) {
			s = this.stagesOf(e, r);
			let t = (t) => {
				this.P[e] = [...t.P], this.M[e] = [...t.M], this.reindex(e);
				let n = this.evaluate(e, !1);
				n < o.cost - 1e-6 && (o.cost = n, o.P = t.P, o.M = t.M);
			};
			if (this.prm.staged > 0 && s.length >= 2 && s.length < r.length && (t(Ln([s])), t(Rn(s))), s.length >= 2 && s.length === r.length) {
				this.P[e] = [...o.P], this.M[e] = [...o.M], this.reindex(e), this.solve(e);
				let t = this.over(e);
				if (t > 1 + 1e-6 && this.lines++, this.prm.fold > 0 && t > 1 + 1e-6) {
					for (let e of r) this.variants(e).length > 1 && u.push([e, 0]);
					for (let [e, t] of u) this.setVariant(e, t);
					if (this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = s, this.isoOf[e] = i, this.orient[e] = 0, c = this.foldToFit(e, e, t, o.cost), l = this.orient[e], this.layered[e] = 0, this.rowsOfGroups[e] = 0, this.isoOf[e] = void 0, this.orient[e] = 0, !c) for (let [e, t] of o.orient) this.setVariant(e, t);
				}
			}
		}
		for (let e of n) this.active[e] = 1;
		if (c) {
			for (let [e, t] of u) this.setVariant(e, t);
			this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = s, this.isoOf[e] = i, this.orient[e] = l, this.setLayered(e);
		} else {
			for (let e of n) this.active[e] = 1;
			this.P[e] = [...o.P, ...i], this.M[e] = [...i, ...o.M], this.reindex(e);
		}
	}
	arrangeLayered(e) {
		let t = this.m, n = [...this.coreKids(e)].sort((e, n) => t.flowIdx[e] - t.flowIdx[n] || e - n), r = new Set(n), i = new Map(n.map((e) => [e, []]));
		for (let e of n) {
			let n = /* @__PURE__ */ new Set([e]), a = [e];
			for (; a.length > 0;) {
				let o = a.pop();
				for (let s of t.dag[o]) n.has(s) || (n.add(s), a.push(s), r.has(s) && i.get(s).push(e));
			}
		}
		let a = /* @__PURE__ */ new Map();
		for (let e of [...n].sort((e, n) => t.grank[e] - t.grank[n])) {
			let t = 0;
			for (let n of i.get(e)) t = Math.max(t, (a.get(n) ?? 0) + 1);
			a.set(e, t);
		}
		let o = Math.max(0, ...a.values()) + 1, s = Array.from({ length: o }, () => []);
		for (let e of n) s[a.get(e)].push(e);
		if (this.ranks[e] = s, this.layered[e] = 1, this.orient[e] = 0, this.setLayered(e), e === 0 && this.mayTurn(e)) {
			let t = 0, n = this.evaluate(e, !1);
			for (let r of this.variants(e)) {
				if (r <= 0) continue;
				this.orient[e] = r, this.setLayered(e);
				let i = this.evaluate(e, !1);
				i < n && (n = i, t = r);
			}
			this.orient[e] = t, this.setLayered(e);
		}
		if (s.every((e) => e.length === 1) && s.length * (X + this.prm.gapFlowX) + 2 * xn > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && s.every((e) => e.length === 1)) {
			let t = this.evaluate(e, !1), n = this.over(e);
			n > 1 + 1e-6 && this.foldToFit(e, e, n, t);
		}
	}
	arrangeAll() {
		let e = this.m, t = [], n = (r) => {
			for (let t of e.kids[r]) e.isGroup[t] && n(t);
			t.push(r);
		};
		n(0);
		for (let n of t) {
			let t = this.coreKids(n);
			e.isFollower[n] || (t.length === 0 ? this.reindex(n) : t.every((t) => !e.isGroup[t]) ? this.arrangeLayered(n) : this.arrangeFree(n));
		}
	}
	improveFree(e) {
		let t = this.m, n = !1, r = this.evaluate(0, !1);
		for (let i of [...this.P[e]]) {
			if (!t.connected[i]) continue;
			let a = this.P[e], o = this.M[e], s = a.indexOf(i), c = o.indexOf(i), l = this.layered[i] ? this.orient[i] : -1;
			a.splice(s, 1), o.splice(c, 1);
			let u = s, d = c, f = l, p = r - 1e-6, m = !1, h, g = this.prm.useShared > 0 && this.isShared[i] === this.prm.useShared;
			this.tryPlaces(e, i, 0, (e, t, n, r, i) => {
				e < p - 1e-9 && (p = e, u = t, d = n, f = r, h = i, m = !0);
			}, g, g ? -1 : s, g ? -1 : c, g ? -2 : l), this.setVariant(i, f), h && (this.ranks[i] = h, this.setLayered(i)), a.splice(u, 0, i), o.splice(d, 0, i), this.reindex(e), m && (r = p, n = !0);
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
		let a = this.evaluate(0, !1), o = this.over(0);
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
		let o = !1, s = this.evaluate(0, !1);
		if (i) {
			let t = n;
			for (let i of r) {
				if (i < 0 || i === n) continue;
				this.orient[e] = i, this.setLayered(e);
				let r = this.evaluate(0, !1);
				r < s - 1e-6 && (s = r, t = i);
			}
			this.orient[e] = t, this.setLayered(e), t !== n && (o = !0);
		}
		if (a) for (let n = 0; n < 2; n++) {
			let n = !1;
			for (let r of t) for (let t = 0; t + 1 < r.length; t++) {
				let i = r[t];
				r[t] = r[t + 1], r[t + 1] = i, this.setLayered(e);
				let a = this.evaluate(0, !1);
				a < s - 1e-6 ? (s = a, n = !0, o = !0) : (r[t + 1] = r[t], r[t] = i, this.setLayered(e));
			}
			if (!n) break;
		}
		return o;
	}
	improveAll(e = 0) {
		let t = this.m, n = [], r = [e];
		for (let e = 0; e < r.length; e++) {
			let i = r[e];
			this.kidsOf(i).length > 0 && !t.isFollower[i] && n.push(i);
			for (let e of this.kidsOf(i)) t.isGroup[e] && r.push(e);
		}
		for (let e = 0; e < this.prm.rounds; e++) {
			let e = !1;
			for (let t of n) {
				let n = this.coreKids(t).length === 0 ? !1 : this.layered[t] ? this.improveLayered(t) : this.improveFree(t);
				this.improvePins(t) && (n = !0), this.foldIfTooLarge(t) && (n = !0), n && (e = !0);
			}
			if (!e) break;
		}
	}
	finish() {
		let e = this.m, t = e.n, n = this.boxesOf(0), r = this.prm.mainAlign, i = e.edges.length + e.twinPairs.reduce((e, t) => e + t.nodes.length, 0), a = (n, a, o, s) => {
			let c = [], l = [], u = [], d = [], f = !1, p = (e, n, r, i) => {
				let a = e < 2 * t ? o[e] : e, p = n < 2 * t ? o[n] : n;
				a === p ? (n < 2 * t ? s[n] : 0) - (e < 2 * t ? s[e] : 0) < r - 1e-6 && (f = !0) : (c.push(a), l.push(p), u.push(r + (e < 2 * t ? s[e] : 0) - (n < 2 * t ? s[n] : 0)), d.push(i));
			};
			for (let e = 0; e < n.tail.length; e++) {
				if (n.soft[e] && g[e]) continue;
				let t = n.extent[e] ? n.tail[e] === 0 ? 5 : 20 : +!!n.nearBorder[e];
				p(n.tail[e], n.head[e], n.len[e], t);
			}
			let m = 2 * t;
			for (let t of e.edges) {
				if (m++, !this.has(t.u) || !this.has(t.v)) continue;
				let e = t.kind === 0 ? t.main ? r : 300 : 100;
				p(m - 1, 2 * t.u, 0, e), p(m - 1, 2 * t.v, 0, e);
			}
			for (let t of e.twinPairs) {
				if (!t.siblings || !this.has(t.a) || !this.has(t.b)) continue;
				let e = this.rel(t.a, t.b);
				if ((e === Q || e === On) !== a) for (let [e, n] of t.nodes) p(m, 2 * e, 0, 60), p(m, 2 * n, 0, 60), m++;
			}
			if (f) return null;
			let h = new Int32Array(2 * t + i).fill(-1), _ = 0, v = (e) => (h[e] < 0 && (h[e] = _++), h[e]);
			v(0);
			let y = c.map(v), b = l.map(v);
			{
				let e = new Int32Array(_), t = Array.from({ length: _ }, () => []);
				for (let n = 0; n < y.length; n++) e[b[n]] = e[b[n]] + 1, t[y[n]].push(b[n]);
				let n = [];
				for (let t = 0; t < _; t++) e[t] === 0 && n.push(t);
				for (let r = 0; r < n.length; r++) for (let i of t[n[r]]) e[i] = e[i] - 1, e[i] === 0 && n.push(i);
				if (n.length < _) return null;
			}
			let x = An(_, y, b, u, d, 4 * _ + 200), S = new Float64Array(2 * t);
			for (let e = 0; e < 2 * t; e++) {
				let t = o[e];
				h[t] >= 0 && (S[e] = x[h[t]] + s[e]);
			}
			let C = S[0];
			for (let e = 0; e < 2 * t; e++) S[e] = S[e] - C;
			return S;
		}, o = () => {
			let e = new Int32Array(2 * t);
			for (let n = 0; n < 2 * t; n++) e[n] = n;
			return e;
		}, s = o(), c = new Float64Array(2 * t), l = o(), u = new Float64Array(2 * t), d = new Float64Array(t), f = new Float64Array(t), p = new Float64Array(t), m = new Float64Array(t);
		this.withLabels = !0;
		let h = this.rulesX(0, n, !1).cons, g = new Uint8Array(h.tail.length), _ = (r, i, o, s) => {
			let c = a(h, !1, r, i);
			if (!c) return !1;
			let l = new Float64Array(t), u = new Float64Array(t);
			for (let t of n) l[t] = c[2 * t], u[t] = e.isGroup[t] ? c[2 * t + 1] : c[2 * t] + X;
			let g = this.consY(n, l, u), _ = a(g, !0, o, s);
			if (!_) return !1;
			for (let t of n) d[t] = l[t], f[t] = u[t], p[t] = _[2 * t], m[t] = e.isGroup[t] ? _[2 * t + 1] : _[2 * t] + Z;
			return !0;
		};
		_(s, c, l, u);
		let v = (t) => {
			let n = 0;
			for (let r = t; r > 0; r = e.parent[r]) n++;
			return n;
		}, y = e.twinPairs.filter((e) => this.has(e.a) && this.has(e.b)).sort((e, t) => v(t.a) - v(e.a)), b = (e, t, n, r, i) => {
			e[n] = e[r], t[n] = t[r] + i;
		};
		for (let t of y) {
			let n = (n) => {
				let r = s.slice(), i = c.slice(), a = l.slice(), o = u.slice(), h = t.siblings ? this.rel(t.a, t.b) : En, g = h === Q || h === On;
				n && t.siblings && (g ? b(r, i, 2 * t.b, 2 * t.a, 0) : b(a, o, 2 * t.b, 2 * t.a, 0));
				let v = f[t.a] - d[t.a], y = m[t.a] - p[t.a];
				b(r, i, 2 * t.a + 1, 2 * t.a, v), b(r, i, 2 * t.b + 1, 2 * t.b, v), b(a, o, 2 * t.a + 1, 2 * t.a, y), b(a, o, 2 * t.b + 1, 2 * t.b, y);
				let x = (e, n, s) => {
					b(r, i, 2 * e, 2 * n, d[s] - d[t.a]), b(r, i, 2 * e + 1, 2 * n, f[s] - d[t.a]), b(a, o, 2 * e, 2 * n, p[s] - p[t.a]), b(a, o, 2 * e + 1, 2 * n, m[s] - p[t.a]);
				}, S = (n, r) => {
					let i = (e.followers.get(n) ?? []).find((e) => e.target === r);
					if (i) for (let r of e.kids[n]) {
						let n = i.map.get(r);
						x(r, t.a, r), x(n, t.b, r), e.isGroup[r] && S(r, n);
					}
				};
				return S(t.a, t.b), _(r, i, a, o) ? (s = r, c = i, l = a, u = o, !0) : !1;
			};
			if (!n(!0)) {
				let e = (e) => this.inside(e >> 1, t.a) || this.inside(e >> 1, t.b), r = [];
				for (let n = 0; t.written && n < h.tail.length; n++) h.soft[n] && !g[n] && (e(h.tail[n]) || e(h.head[n])) && r.push(n);
				let i = (e) => {
					for (let t of r) g[t] = e;
				};
				i(1), r.length !== 0 && n(!0) || (i(0), n(!1) || (i(1), r.length !== 0 && n(!1) || (i(0), _(s, c, l, u))));
			}
		}
		this.withLabels = !1;
		for (let e of n) {
			let t = this.pinsOf[e];
			if (!t || e === 0) continue;
			let n = (e) => t.filter((t) => this.pinSide[t] === e && this.has(t)), r = n(0);
			if (r.length > 0) {
				let t = Math.min(...r.map((e) => d[e]));
				for (let e of r) d[e] = t;
				d[e] = t + X / 2;
			}
			let i = n(1);
			if (i.length > 0) {
				let t = Math.max(...i.map((e) => d[e]));
				for (let e of i) d[e] = t;
				f[e] = t + X / 2;
			}
			let a = n(2);
			if (a.length > 0) {
				let t = Math.min(...a.map((e) => p[e]));
				for (let e of a) p[e] = t;
				p[e] = t + bn;
			}
			let o = n(3);
			if (o.length > 0) {
				let t = Math.max(...o.map((e) => p[e]));
				for (let e of o) p[e] = t;
				m[e] = t + bn;
			}
		}
		let x = _n(), S = _n();
		for (let t of n) {
			if (t === 0 || e.phantom[t]) continue;
			let n = e.ids[t];
			e.isGroup[t] ? S[n] = {
				x: dn.x + d[t],
				y: dn.y + p[t],
				width: f[t] - d[t],
				height: m[t] - p[t]
			} : x[n] = {
				x: dn.x + d[t],
				y: dn.y + p[t],
				width: X,
				height: Z
			};
		}
		return {
			nodes: x,
			groups: S
		};
	}
};
function Mn(e, t, n) {
	for (let r = 1; r < t; r++) {
		let t = e[r], i = n[t], a = r - 1;
		for (; a >= 0 && n[e[a]] > i;) e[a + 1] = e[a], a--;
		e[a + 1] = t;
	}
}
function Nn(e, t, n, r) {
	let i = 0;
	for (let a = 1; a < t; a++) {
		let t = e[a], o = n[t], s = a - 1;
		for (; s >= 0 && n[e[s]] > o;) if (e[s + 1] = e[s], s--, ++i > r) return e[s + 1] = t, !1;
		e[s + 1] = t;
	}
	return !0;
}
function Pn(e, t, n, r) {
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
		s - t < n - s ? (Pn(e, t, s, r), t = s + 1) : (Pn(e, s + 1, n, r), n = s);
	}
	for (let i = t + 1; i <= n; i++) {
		let n = e[i], a = r[n], o = i - 1;
		for (; o >= t && r[e[o]] > a;) e[o + 1] = e[o], o--;
		e[o + 1] = n;
	}
}
function Fn(e, t, n) {
	t <= 24 ? Mn(e, t, n) : Pn(e, 0, t - 1, n);
}
function In(e, t) {
	let n = Math.max(1, Math.min(t, e.length)), r = [], i = 0;
	for (let t = 0; t < n; t++) {
		let a = Math.floor(e.length / n) + +(t < e.length % n);
		r.push(e.slice(i, i + a)), i += a;
	}
	return r;
}
function Ln(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) for (let n of e) t.push(n);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	return {
		P: t,
		M: n
	};
}
function Rn(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) t.push(e);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) n.push(r);
	return {
		P: t,
		M: n
	};
}
function zn(e) {
	let t = kn(e, Tn);
	return t.closing.map(({ u: e, v: n, way: r }) => ({
		from: t.ids[e],
		to: t.ids[n],
		loop: r.map((e) => t.ids[e])
	}));
}
function Bn(e, t, n, r) {
	let i = e.lines, a = t.lines, o = a.railLen > 0 ? 1 - i.railLen / a.railLen : 0, s = n > 0 && o > 0 ? Math.floor(o / n + 1e-9) : 0;
	if (i.crossings > a.crossings || i.railBends > a.railBends + s || i.crossings + i.sharedCrossings > (a.crossings + a.sharedCrossings) * (1 + r / 10) || i.railLen > a.railLen * 1.01) return !1;
	let c = a.flowAgainst ?? 0, l = X + Tn.gapFlowX;
	return (i.flowAgainst ?? 0) > c + Math.max(l, r * c) || e.over > t.over * (1 + Math.max(.05, r)) ? !1 : i.crossings < a.crossings || i.railBends < a.railBends || i.railLen < a.railLen * .99;
}
function Vn(e, t, n, r, i, a) {
	let o = [], s = r(n), c = a ?? kn(e, t), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let e of c.twinPairs) for (let [t, n] of e.nodes) {
		let e = c.ids[t], r = c.ids[n];
		l.set(e, [...l.get(e) ?? [], r]), u.add(r);
	}
	let d = zt(e), f = /* @__PURE__ */ new Map();
	for (let e of d) f.set(e.from, (f.get(e.from) ?? 0) + 1), f.set(e.to, (f.get(e.to) ?? 0) + 1);
	let p = new Set(e.nodes.filter((e) => !e.visible).map((e) => e.id)), m = /* @__PURE__ */ new Set();
	for (let e of d) p.has(e.from) && m.add(e.to), p.has(e.to) && m.add(e.from);
	let h = /* @__PURE__ */ new Map();
	for (let t of e.nodes) {
		if (!n.nodes[t.id] || t.mount === "border" || u.has(t.id) || p.has(t.id) || m.has(t.id)) continue;
		let e = t.parentId ?? "";
		h.set(e, [...h.get(e) ?? [], t.id]);
	}
	let g = [], _ = [], v = [];
	for (let [e, t] of h) {
		let r = e === "" ? void 0 : n.groups[e], i = g.length;
		for (let e of t) g.push({ ...n.nodes[e] }), _.push(e);
		for (let e = i; e < g.length; e++) for (let t = e + 1; t < g.length; t++) {
			let n = g[e], a = g[t];
			if (n.width !== a.width || n.height !== a.height) continue;
			let o = Math.abs(n.x - a.x) < .5, s = Math.abs(n.y - a.y) < .5, c = o || s;
			for (let r = i; c && r < g.length; r++) {
				let i = g[r];
				r !== e && r !== t && (o && Math.abs(i.x - n.x) < .5 && i.y > Math.min(n.y, a.y) && i.y < Math.max(n.y, a.y) && (c = !1), s && Math.abs(i.y - n.y) < .5 && i.x > Math.min(n.x, a.x) && i.x < Math.max(n.x, a.x) && (c = !1));
			}
			v.push({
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
	v.sort((e, t) => {
		for (let n = 0; n < e.key.length; n++) {
			let r = e.key[n] - t.key[n];
			if (r !== 0) return r;
		}
		return 0;
	});
	let y = (e, t, n) => {
		let r = l.get(t) ?? [], i = l.get(n) ?? [];
		if (r.length !== i.length) return;
		let a = { ...e.nodes }, o = (e, t) => {
			let n = a[e], r = a[t];
			return !n || !r || n.width !== r.width || n.height !== r.height ? !1 : (a[e] = { ...r }, a[t] = { ...n }, !0);
		};
		if (o(t, n) && r.every((e, t) => o(e, i[t]))) return {
			nodes: a,
			groups: e.groups
		};
	}, b = (e, n) => Bn(e, n, t.bendFor, t.unseen) && (e.lines.flowAgainst ?? 0) <= (n.lines.flowAgainst ?? 0) * 1.01 + 1 && (e.lines.crowdedEnds ?? 0) <= (n.lines.crowdedEnds ?? 0), x = /* @__PURE__ */ new Map();
	for (let e of c.edges) {
		if (e.kind === 1) continue;
		let t = [c.ids[e.u], c.ids[e.v]], n = x.get(t[0]);
		n || (n = [], x.set(t[0], n)), n.push(t);
		let r = x.get(t[1]);
		r || (r = [], x.set(t[1], r)), r.push(t);
	}
	let S = (e, t, n) => {
		let r = e.nodes[t] ?? e.groups[t], i = e.nodes[n] ?? e.groups[n];
		return !r || !i || (i.x + i.width / 2 - (r.x + r.width / 2)) * 2 > -Math.min(r.width, i.width);
	}, C = (e, t, n) => {
		for (let r = 0; r < n.length; r++) {
			let i = x.get(n[r]);
			if (i) for (let n = 0; n < i.length; n++) {
				let [r, a] = i[n];
				if (S(e, r, a) && !S(t, r, a)) return !1;
			}
		}
		return !0;
	}, w = (e) => 4 * e.lines.crossings + 2 * e.lines.sharedCrossings + e.lines.railBends + .1 * e.lines.railLen, T = (e, n) => {
		let r = n.lines.railLen > 0 ? 1 - e.lines.railLen / n.lines.railLen : 0, i = t.bendFor > 0 && r > 0 ? Math.floor(r / t.bendFor + 1e-9) : 0;
		return e.lines.crossings <= n.lines.crossings && e.lines.railBends <= n.lines.railBends + i;
	}, E = Math.max(1, d.length), D = 3 * E, O = t.polish * D, k = {
		layout: n,
		drawn: s
	}, A = 0, j = 0, M = 0;
	for (let e = 0; e < 2 && O > 0; e++) {
		k.drawn.lines.pin?.();
		let e = k.drawn.lines.tangled, t = [], n = (t) => {
			let n = _[t.a], r = _[t.b];
			return e?.get(n < r ? `${n}|${r}` : `${r}|${n}`) ?? 0;
		}, a = v.map((e) => ({
			p: e,
			knot: n(e)
		})).sort((e, t) => t.knot - e.knot), s = O * .4;
		for (let { p: e, knot: n } of a) {
			if (O <= s || n === 0) break;
			let r = _[e.a], a = _[e.b], o = y(k.layout, r, a);
			if (!o) continue;
			let c = [
				r,
				a,
				...l.get(r) ?? [],
				...l.get(a) ?? []
			];
			if (!C(k.layout, o, c)) continue;
			if (!i) {
				t.push({
					p: e,
					a: r,
					b: a,
					moved: c,
					gain: 0,
					sure: !0
				});
				continue;
			}
			O -= c.reduce((e, t) => e + (f.get(t) ?? 0), 0) + E / 8, j++;
			let u = i(o, c), d = w(k.drawn) - w(u);
			d <= 1e-9 || (u.lines.flowAgainst ?? 0) > (k.drawn.lines.flowAgainst ?? 0) * 1.01 + 1 || t.push({
				p: e,
				a: r,
				b: a,
				moved: c,
				gain: d,
				sure: T(u, k.drawn)
			});
		}
		t.sort((e, t) => Number(t.sure) - Number(e.sure) || t.gain - e.gain);
		let c = /* @__PURE__ */ new Set(), u = !1;
		for (let e of t) {
			if (O <= 0) break;
			if (e.moved.some((e) => c.has(e))) continue;
			let t = y(k.layout, e.a, e.b);
			if (!t || !C(k.layout, t, e.moved)) continue;
			O -= D, A++;
			let n = r(t);
			if (b(n, k.drawn)) {
				k = {
					layout: t,
					drawn: n
				}, _[e.p.a] = e.b, _[e.p.b] = e.a;
				for (let t of e.moved) c.add(t);
				M++, o.push(e.a < e.b ? `${e.a}|${e.b}` : `${e.b}|${e.a}`), u = !0;
			}
		}
		if (!u) break;
	}
	return {
		layout: k.layout,
		drawn: k.drawn,
		tried: A,
		looked: j,
		taken: M,
		swaps: o
	};
}
function Hn(e, t = {}, n) {
	let r = {
		...Tn,
		...t
	}, i = kn(e, r), a = (e) => {
		let t = Infinity, n = Infinity, i = -Infinity, a = -Infinity;
		for (let r of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.min(t, r.x), n = Math.min(n, r.y), i = Math.max(i, r.x + r.width), a = Math.max(a, r.y + r.height);
		return i < t ? 1 : Math.max(1, (i - t) / r.fitW, (a - n) / r.fitH);
	}, o = (t, n, r) => {
		let o = [], s = Un(e, {
			...t,
			fold: 0
		}, n, r ? o : void 0, i);
		if (t.fold <= 0 || a(s) <= 1 + 1e-6 || (n.lines ?? 0) === 0) return r?.push(...o), s;
		let c = {}, l = [], u = Un(e, t, c, r ? l : void 0, i);
		return a(u) >= a(s) - 1e-6 ? (r?.push(...o), s) : (Object.assign(n, c), r?.push(...l), u);
	}, s = (e, t) => (n && Object.assign(n, t), e), c = r.peerCost > 0 && r.usePeers <= 0 || r.shared > 0 && r.useShared <= 0 || r.likeLate > 0 || r.polish > 0 ? Wt() : void 0, l = {}, u = [], d = o(r, l, c ? u : void 0), f = /* @__PURE__ */ new Set([JSON.stringify(d)]), p = u.filter((e) => {
		let t = JSON.stringify(e.layout);
		return !f.has(t) && (f.add(t), !0);
	});
	if (!c || p.length === 0 && r.polish <= 0) return s(d, l);
	let m = (e) => ({
		crossings: e.lines.crossings,
		sharedCrossings: e.lines.sharedCrossings,
		bends: e.lines.railBends,
		length: e.lines.railLen,
		against: e.lines.flowAgainst ?? 0,
		over: e.over
	}), h = {
		layout: d,
		stats: l
	}, g;
	if (p.length > 0) {
		let t = [];
		for (let e of i.edges) e.kind === 0 && t.push([i.ids[e.u], i.ids[e.v]]);
		let n = (n) => ({
			lines: c(e, n, t),
			over: a(n)
		}), o = n(d);
		h = {
			layout: d,
			stats: l,
			drawn: o
		}, g = {
			first: m(o),
			tried: []
		};
		for (let e of p) {
			let t = n(e.layout), i = Bn(t, h.drawn, r.bendFor, r.unseen);
			g.tried.push({
				what: e.what,
				box: e.box,
				counted: m(t),
				taken: i
			}), i && (h = {
				layout: e.layout,
				stats: {
					...l,
					...e.stats
				},
				drawn: t
			});
		}
	}
	let _;
	if (r.polish > 0) {
		let t = [];
		for (let e of i.edges) e.kind !== 1 && t.push([i.ids[e.u], i.ids[e.v]]);
		let n = qt();
		h.drawn?.lines.pin?.();
		let o = Vn(e, r, h.layout, (n) => ({
			lines: c(e, n, t),
			over: a(n)
		}), n ? (r, i) => ({
			lines: n(e, r, i, t),
			over: a(r)
		}) : void 0, i);
		h = {
			...h,
			layout: o.layout,
			drawn: o.drawn
		}, _ = {
			tried: o.tried,
			looked: o.looked,
			taken: o.taken,
			swaps: o.swaps
		};
	}
	return h.drawn?.lines.pin?.(), s(h.layout, {
		...h.stats,
		...g ? { judged: g } : {},
		..._ ? { polished: _ } : {}
	});
}
function Un(e, t, n, r, i) {
	let a = i ?? kn(e, t), o = {}, s = Wn(e, t, !1, o, r, a);
	if (n && Object.assign(n, o), r && t.likeLate > 0 && (o.alike ?? 0) > 0) {
		let n = {}, i = [], o = Wn(e, t, !0, n, i, a), s = n.mountSides;
		r.unshift({
			what: "late",
			box: "",
			layout: o,
			stats: s ? { mountSides: s } : {}
		}), r.push(...i);
	}
	return s;
}
function Wn(e, t, n, r, i, a) {
	let o = a ?? kn(e, t), s = new jn(o, { ...t }), c = [
		"left",
		"right",
		"top",
		"bottom"
	], l = (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n = 1; n < o.n; n++) {
			let r = n;
			for (; o.parent[r] > 0;) r = o.parent[r];
			let i = s.piece[r] === 0 ? e[n] : s.pinSide[n];
			i >= 0 && t.set(o.ids[n], c[i]);
		}
		return t;
	}, u = n && s.alike.length > 0, d = (e) => {
		u && (s.prm.likeOff = 1), e(), u && (s.prm.likeOff = 0, s.improveAll(0));
	};
	u && (s.prm.likeOff = 1), s.arrangeAll(), s.prm.likeOff = 0;
	let f = s.pieceLined[0] === !0, p = {
		nodes: _n(),
		groups: _n()
	}, m = s.pinSide.slice(), h = [];
	if (f) {
		d(() => s.improveAll(0)), p = s.finish(), m = s.pinSide.slice();
		let e = t.peerCost > 0 && t.usePeers <= 0 && s.copies.length > 0, n = t.shared > 0 && t.useShared <= 0 && s.sharedBoxes.length > 0;
		if (i && (e || n)) {
			let t = s.keep(), r = (e, n, r) => {
				s.prm.usePeers = n, s.prm.useShared = r, r > 0 && s.flatten(s.sharedBoxes[r - 1]?.box ?? 0), s.improveAll(0);
				let i = r > 0 ? o.ids[s.sharedBoxes[r - 1]?.box ?? 0] ?? "" : "";
				h.push({
					what: e,
					box: i,
					layout: s.finish(),
					sides: s.pinSide.slice()
				}), s.prm.usePeers = 0, s.prm.useShared = 0, t();
			};
			if (e && r("stacked", 1, 0), n) for (let e = 1; e <= s.sharedBoxes.length; e++) r("shared", 0, e);
		}
	}
	let g = [];
	for (let e = +!!f; e < s.pieces.length; e++) s.usePiece(e), d(() => {
		s.arrangeRoot(), s.improveAll(0);
	}), g.push(s.finish());
	let _ = (e) => {
		let t = Infinity, n = -Infinity, r = -Infinity;
		for (let i of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.min(t, i.x), n = Math.max(n, i.x + i.width), r = Math.max(r, i.y + i.height);
		let i = t === Infinity, a = i ? dn.x : t, o = i ? dn.y : r + 44, s = i ? 1800 : Math.max(1800, n - t), c = a, l = o;
		for (let t of g) {
			let n = 0, r = 0;
			for (let e of [...Object.values(t.nodes), ...Object.values(t.groups)]) n = Math.max(n, e.x + e.width - dn.x), r = Math.max(r, e.y + e.height - dn.y);
			c > a && c + n > a + s && (c = a, o = l + 44, l = o);
			let i = c - dn.x, u = o - dn.y;
			for (let [n, r] of Object.entries(t.nodes)) e.nodes[n] = {
				...r,
				x: r.x + i,
				y: r.y + u
			};
			for (let [n, r] of Object.entries(t.groups)) e.groups[n] = {
				...r,
				x: r.x + i,
				y: r.y + u
			};
			l = Math.max(l, o + r), c += n + 80;
		}
		return e;
	};
	for (let e of h) i?.push({
		what: e.what,
		box: e.box,
		layout: _(e.layout),
		stats: { mountSides: l(e.sides) }
	});
	let v = _(p);
	return r && (r.evals = s.evals, r.lines = s.lines, r.copies = s.copies.length, r.shared = s.sharedBoxes.length, r.alike = s.alike.length, r.mountSides = l(m)), v;
}
// src/layout/links.ts
var Gn = /* @__PURE__ */ new WeakMap();
function Kn(e) {
	let t = Gn.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of zt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return Gn.set(e, r), r;
}
function qn(e, t) {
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
function Jn(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function Yn(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function Xn(e, t) {
	return Jn(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * Jn(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && Jn(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * Jn(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
// src/layout/index.ts
function Zn() {
	return globalThis.__davFlowParams ?? {};
}
function Qn(e) {
	return JSON.stringify([
		e.groups,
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
			e.direction
		]), e.statics.map((e) => [
			e.from,
			e.to,
			e.label
		])]),
		Zn()
	]);
}
function $n(e) {
	return JSON.stringify([e.nodes.map((e) => [e.label, e.sub]), e.steps.map((e) => [e.animations.map((e) => e.style), e.statics.map((e) => [e.style, e.direction])])]);
}
function er(e) {
	return `${Qn(e)}\n${$n(e)}`;
}
var tr;
function nr(e) {
	let t = er(e);
	return tr?.key !== t && (tr = {
		key: t,
		layout: rr(e)
	}), tr.layout;
}
function rr(e) {
	return Hn(e, Zn());
}
// src/scene/geometry.ts
var ir = (e) => "points" in e, ar = 82, or = 16, sr = 84, cr = 18;
function lr(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = sr + t * cr, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(ar), o = i(or), s = ur(e, n, a, 1), c = ur(e, n, o, 1);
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
function ur(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var dr = 9, fr = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function pr(e, t, n) {
	let r = fr(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function mr(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var hr = 32;
function gr(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= hr; e++) {
		let n = mr(i, t, e / hr);
		i.length += fr(a, n), r.push(i.length), a = n;
	}
	return i;
}
function _r(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? Tr((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / hr;
		}
	}
	return 0;
}
var vr = /* @__PURE__ */ new WeakMap();
function yr(e) {
	let t = vr.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: fr(i, t)
			});
			break;
		}
		let s = Math.min(dr, fr(o, t) / 2, fr(t, a) / 2), c = pr(t, o, s), l = pr(t, a, s);
		r.push({
			from: i,
			to: c,
			length: fr(i, c)
		}), r.push(gr(c, t, l)), i = l;
	}
	return vr.set(e, r), r;
}
function br(e) {
	return ir(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function xr(e) {
	if (!ir(e)) return {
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
function Sr(e, t) {
	return ir(e) ? Cr(e, t) : wr(e, t);
}
function Cr(e, t) {
	let n = yr(e), r = Tr(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? mr(e, e.via, _r(e, r)) : pr(e.from, e.to, r);
		r -= e.length;
	}
	return xr(e).end;
}
function wr(e, t) {
	let n = Tr(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function Tr(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function Er(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function Dr(e, t, n) {
	if (n.width <= 0 || n.height <= 0) return !1;
	let r = 0, i = 1, a = t.x - e.x, o = t.y - e.y, s = (e, t) => {
		if (Math.abs(e) < 1e-9) return t >= 0;
		let n = t / e;
		if (e < 0) {
			if (n > i) return !1;
			n > r && (r = n);
		} else {
			if (n < r) return !1;
			n < i && (i = n);
		}
		return !0;
	};
	return s(-a, e.x - n.x) && s(a, n.x + n.width - e.x) && s(-o, e.y - n.y) && s(o, n.y + n.height - e.y) && r <= i;
}
// src/scene/routeGrid.ts
var Or = 8, kr = 12, Ar = 12, jr = 5, Mr = 7, Nr = 2.5, Pr = 1.25, Fr = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
}), Ir = (e, t) => ({
	x: e.xs[t % e.W],
	y: e.ys[t / e.W | 0]
}), Lr = (e, t) => `${Math.abs(e - t) === 1 ? "h" : "v"}${Math.min(e, t)}`;
function Rr(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= Mr ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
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
function zr(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = Fr(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - Or, !1], [e.area.x + e.area.width + Or, !1]), e.labelArea && i.push([e.labelArea.x - kr, !1], [e.labelArea.x + e.labelArea.width + kr, !1]), a.push([e.badge.y, !1], [e.area.y - Or, !1], [e.area.y + e.area.height + Or, !1]);
	});
	for (let e of t) for (let t of [-12, Ar]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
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
		xs: Rr(i),
		ys: Rr(a)
	};
}
function Br(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = Fr(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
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
		let a = Fr(t), o = Fr(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function Vr(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function Hr(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
function Ur(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, Vr(a, t.x) - 1);
	for (let f = Math.max(0, Vr(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = i?.ys.has(p) ?? !1;
		for (let h = d; h < s; h++) {
			let d = a[h];
			if (d >= l) break;
			let g = f * s + h;
			!m && h < s - 1 && p > t.y && p < u && a[h + 1] > t.x && d < l && Hr(e.level, g, n, r?.ys.has(p) ?? !1), !(i?.xs.has(d) ?? !1) && f < c - 1 && d > t.x && d < l && o[f + 1] > t.y && p < u && Hr(e.upright, g, n, r?.xs.has(d) ?? !1);
		}
	}
}
function Wr(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = (e, t, n) => t > e.x && t < e.x + e.width && n > e.y && n < e.y + e.height, s = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let c of s) {
		let s = t[c].rect, l = Math.max(0, Vr(n, s.x) - 1);
		for (let t = Math.max(0, Vr(r, s.y) - 1); t < a; t++) {
			let u = r[t];
			if (u >= s.y + s.height) break;
			for (let d = l; d < i; d++) {
				let l = n[d];
				if (l >= s.x + s.width) break;
				let f = t * i + d;
				d < i - 1 && o(s, (l + n[d + 1]) / 2, u) && (e.level.zone[f] = c), t < a - 1 && o(s, l, (u + r[t + 1]) / 2) && (e.upright.zone[f] = c);
			}
		}
	}
}
function Gr(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, Vr(n, o.x) - 1);
		for (let s = Vr(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function Kr(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, Vr(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, Vr(t, p - jr - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + jr) break;
				if (!(Math.abs(a - p) >= jr)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
var qr = (e) => ({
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
}), Jr = { current: void 0 };
function Yr(e, t, n, r) {
	let i = e.block.subarray(0, t), a = e.door.subarray(0, t), o = e.zone.subarray(0, t), s = e.use.subarray(0, t), c = e.nearUse.subarray(0, t), l = e.badge.subarray(0, t), u = e.border.subarray(0, t), d = e.unrelCrowdDirty.subarray(0, t);
	return n && (i.fill(-1), a.fill(0), o.fill(-1), s.fill(0), c.fill(0), l.fill(0), u.fill(0), d.fill(0), r > 0 && e.routes.fill(void 0, 0, r)), {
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
function Xr(e) {
	return {
		level: qr(e),
		upright: qr(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function Zr(e, t) {
	if (!t) return Xr(e);
	let n = Jr.current, r = !0, i = 0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			prevSize: e,
			...Xr(t)
		}, Jr.current = n, r = !1;
	} else i = n.prevSize, n.prevSize = e;
	let a = n.vertexUse.subarray(0, e), o = n.vertexDirs.subarray(0, e), s = n.vertexStraightH.subarray(0, e), c = n.vertexStraightV.subarray(0, e);
	return r && (a.fill(0), o.fill(0), s.fill(0), c.fill(0), i > 0 && n.vertexRoutes.fill(void 0, 0, i)), {
		level: Yr(n.level, e, r, i),
		upright: Yr(n.upright, e, r, i),
		vertexUse: a,
		vertexDirs: o,
		vertexStraightH: s,
		vertexStraightV: c,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function Qr(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 7 && (t[n] = 1);
	return t;
}
function $r(e, t, n, r, i = !1) {
	let a = Br(e, r, n), { xs: o, ys: s } = zr(e, t, n, a), c = o.length * s.length, l = Qr(s), u = Qr(o), d = Zr(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
	for (let e = 0; e < h; e++) {
		let t = e * m;
		for (let n = 0; n < m; n++) f[t + n] = n, p[t + n] = e;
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
	e.forEach((e, t) => {
		e.groupBorder || (Ur(g, e.area, t, g.ports[t]), e.labelArea && Ur(g, e.labelArea, t, g.ports[t]));
	});
	let _ = {
		xs: new Set(e.filter((e) => !e.groupBorder).map((e) => Fr(e).x)),
		ys: new Set(e.filter((e) => !e.groupBorder).map((e) => Fr(e).y))
	};
	for (let e of n) Ur(g, e, -2), Ur(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	Wr(g, t), Gr(g, e), Kr(g, t);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * Pr : r;
			S[n] = i, C[n] = x[n] === 1 ? i * Nr : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * Nr : t;
		}
	}
	return g;
}
var ei = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, ti = (e, t, n) => e << 4 | t << 2 | n, ni = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function ri(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = ni(r, n) - ni(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(ni(a, u) - ni(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function ii(e, t, n, r) {
	return t !== (e + 2 & 3) && r !== (n + 2 & 3) && !(e === n && t === r || e === r && t === n);
}
function ai(e, t, n, r, i, a, o) {
	let s = r;
	return ri(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + ei(n[s - 1], n[s], i) : -1));
}
function oi(e, t, n, r, i, a, o) {
	let s = (t) => {
		o > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
	};
	o > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), s(t);
	let c = n ? t / r | 0 : t % r, l = n ? r : 1, u = n ? i : a;
	c > 0 && u[c - 1] === 1 && s(t - l), u[c] === 1 && s(t + l);
}
function si(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c, nearRow: l, nearCol: u } = e;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (oi(h, g, m, r, l, u, 1), n >= 0) {
			let e = h.routes[g];
			if (e ? e.push(n) : h.routes[g] = [n], d > 0) {
				let e = ei(t[d - 1], f, r), l = ei(f, p, r), u = ti(n, e, l), m = c[f];
				if (m ? m.push(u) : c[f] = [u], i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (e + 2 & 3) | 1 << l, e === l) {
					let t = e & 1 ? s : o;
					t[f] = Math.min(255, t[f] + 1);
				}
			}
		}
	}
}
function ci(e, t, n) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c, nearRow: l, nearCol: u } = e;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p), _ = h.routes[g];
		if (_) {
			let e = _.indexOf(n);
			e !== -1 && _.splice(e, 1), _.length === 0 && (h.routes[g] = void 0);
		}
		if (oi(h, g, m, r, l, u, -1), d > 0) {
			let e = c[f];
			if (e) {
				let t = 0, r = 0, l = 0;
				for (let i = e.length - 1; i >= 0; i--) {
					let a = e[i];
					if (a >> 4 === n) e.splice(i, 1);
					else {
						let e = a >> 2 & 3, n = a & 3;
						t |= 1 << (e + 2 & 3) | 1 << n, e === n && (e & 1 ? l++ : r++);
					}
				}
				i[f] = Math.min(255, e.length), a[f] = t, o[f] = r, s[f] = l, e.length === 0 && (c[f] = void 0);
			}
		}
	}
}
// src/scene/routeSearch.ts
var li = [
	40,
	52,
	115
], ui = new Int32Array([
	0,
	0,
	0,
	0,
	li[0],
	li[1],
	li[2],
	li[2],
	li[0] + li[1],
	li[1] + li[2],
	li[2] * 2,
	li[2] * 2
]), di = 4, fi = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], pi = 6, mi = 1, hi = 160, gi = 1, _i = .25, vi = .75, yi = 30, bi = 40, xi = 55, Si = 18, Ci = 180, wi = 2, Ti = [
	1,
	0,
	-1,
	0
], Ei = [
	0,
	1,
	0,
	-1
], Di = 0, Oi = 1, ki = 2, Ai = 3, ji = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) ji[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
var $ = {
	run: 0,
	states: 0,
	best: /* @__PURE__ */ new Float64Array(),
	cameFrom: /* @__PURE__ */ new Int32Array(),
	stamp: /* @__PURE__ */ new Uint16Array(),
	size: 0,
	straightCrossVal: /* @__PURE__ */ new Float32Array(),
	straightCrossRun: /* @__PURE__ */ new Uint32Array(),
	friendCrowdRun0: /* @__PURE__ */ new Uint32Array(),
	friendCrowdRun1: /* @__PURE__ */ new Uint32Array(),
	friendVertexRun: /* @__PURE__ */ new Uint32Array(),
	trunkRun0: /* @__PURE__ */ new Uint32Array(),
	trunkRun1: /* @__PURE__ */ new Uint32Array(),
	crowd0: /* @__PURE__ */ new Float64Array(),
	crowd1: /* @__PURE__ */ new Float64Array(),
	crowdRun0: /* @__PURE__ */ new Uint32Array(),
	crowdRun1: /* @__PURE__ */ new Uint32Array(),
	goalRun: /* @__PURE__ */ new Uint32Array(),
	goalCost: /* @__PURE__ */ new Float64Array(),
	zones: 0,
	homeRun: /* @__PURE__ */ new Uint32Array(),
	w: 0,
	uprightDoor: /* @__PURE__ */ new Uint8Array(),
	hDistX: /* @__PURE__ */ new Float64Array(),
	trunkHasX: /* @__PURE__ */ new Uint32Array(),
	h: 0,
	levelDoor: /* @__PURE__ */ new Uint8Array(),
	hDistY: /* @__PURE__ */ new Float64Array(),
	trunkHasY: /* @__PURE__ */ new Uint32Array()
}, Mi = {
	cost: /* @__PURE__ */ new Float64Array(32768),
	state: /* @__PURE__ */ new Int32Array(32768)
};
function Ni(e, t, n, r, i) {
	e > $.states && ($.states = e, $.best = new Float64Array(e), $.cameFrom = new Int32Array(e), $.stamp = new Uint16Array(e)), t > $.size && ($.size = t, $.straightCrossVal = new Float32Array(t * 2), $.straightCrossRun = new Uint32Array(t * 2), $.friendCrowdRun0 = new Uint32Array(t), $.friendCrowdRun1 = new Uint32Array(t), $.friendVertexRun = new Uint32Array(t), $.trunkRun0 = new Uint32Array(t), $.trunkRun1 = new Uint32Array(t), $.crowd0 = new Float64Array(t), $.crowd1 = new Float64Array(t), $.crowdRun0 = new Uint32Array(t), $.crowdRun1 = new Uint32Array(t), $.goalRun = new Uint32Array(t), $.goalCost = new Float64Array(t * 4)), n > $.zones && ($.zones = n, $.homeRun = new Uint32Array(n)), r > $.w && ($.w = r, $.uprightDoor = new Uint8Array(r), $.hDistX = new Float64Array(r), $.trunkHasX = new Uint32Array(r)), i > $.h && ($.h = i, $.levelDoor = new Uint8Array(i), $.hDistY = new Float64Array(i), $.trunkHasY = new Uint32Array(i));
}
function Pi() {
	return $.run >= 32760 && ($.stamp.fill(0), $.straightCrossRun.fill(0), $.friendCrowdRun0.fill(0), $.friendCrowdRun1.fill(0), $.friendVertexRun.fill(0), $.trunkRun0.fill(0), $.trunkRun1.fill(0), $.trunkHasX.fill(0), $.trunkHasY.fill(0), $.crowdRun0.fill(0), $.crowdRun1.fill(0), $.goalRun.fill(0), $.homeRun.fill(0), $.run = 0), ++$.run;
}
function Fi(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
var Ii = (e) => e === "in" ? 2 : +(e === "out"), Li = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	#s;
	#c;
	#l;
	#u;
	#d;
	#f;
	#p;
	#m;
	#h;
	#g;
	#_;
	#v = !1;
	#y = mi;
	#b = _i;
	#x = void 0;
	#S;
	#C;
	#w = 0;
	#T;
	#E;
	#D;
	#O;
	#k;
	#A;
	#j;
	#M;
	#N;
	#P;
	#F;
	#I;
	#L;
	#R;
	#z;
	#B;
	#V;
	#H = 0;
	#U = -1;
	#W = 0;
	#G = -1;
	#K = .5;
	#q = 0;
	#J = -1;
	#Y = 0;
	#X = -1;
	#Z = 0;
	#Q = -1;
	#$ = 0;
	#ee = -1;
	lastOptimalCost = Infinity;
	constructor(e, t, n = [], r, i) {
		let a = e.W * e.H, o = a * 16, s = r ?? 0;
		if (r === void 0) for (let t of [e.level, e.upright]) {
			let e = t.zone;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				n >= s && (s = n + 1);
			}
		}
		Ni(o, a, s, e.W, e.H), this.#e = e, this.#t = t, this.#n = n;
		let c = new Uint8Array(n.length), l = new Uint8Array(n.length), u = new Uint8Array(n.length);
		if (i) for (let e = 0; e < n.length; e++) {
			let t = i[e];
			t && (c[e] = t.style === "solid" ? 1 : t.style === "dashed" ? 2 : 0, l[e] = Ii(xa(t, !1)), u[e] = Ii(xa(t, !0)));
		}
		this.#r = c, this.#i = l, this.#a = u, this.#o = $.best, this.#s = $.cameFrom, this.#c = $.stamp, this.#l = $.straightCrossVal, this.#u = $.straightCrossRun, this.#d = $.friendCrowdRun0, this.#f = $.friendCrowdRun1, this.#p = $.friendVertexRun, this.#m = $.trunkRun0, this.#h = $.trunkRun1, this.#g = $.trunkHasX, this.#_ = $.trunkHasY;
		let d = Array.from({ length: t.length }, () => []);
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			d[t[0]]?.push(e), t[1] !== t[0] && d[t[1]]?.push(e);
		}
		this.#S = d, this.#C = Array(n.length), this.#T = new Uint8Array(n.length), this.#F = e.nearRow, this.#I = e.nearCol, this.#L = new Uint8Array(t.length * 4), this.#R = new Uint8Array(t.length * 4), this.#z = new Uint8Array(t.length * 4), this.#B = Array(t.length * 2), this.#V = new Float64Array(t.length * 2).fill(-1), this.#E = [$.crowd0, $.crowd1], this.#D = [$.crowdRun0, $.crowdRun1], this.#O = $.goalRun, this.#k = $.goalCost, this.#A = $.homeRun, this.#j = $.levelDoor, this.#M = $.uprightDoor, this.#N = $.hDistX, this.#P = $.hDistY;
	}
	#te(e, t, n, r) {
		if (r >= 0 && (this.#C[r] = n > 0 ? t : void 0), t.length < 2) return;
		let i = this.#e.W, a = e.from * 4 + ei(t[0], t[1], i), o = e.to * 4 + (ei(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
			let r = e[t] ?? 0;
			e[t] = n > 0 ? Math.min(255, r + 1) : r > 0 ? r - 1 : 0;
		};
		s(this.#L, a), s(this.#z, a), s(this.#L, o), s(this.#R, o);
	}
	recordPorts(e, t, n = -1) {
		this.#te(e, t, 1, n);
	}
	removePorts(e, t, n = -1) {
		this.#te(e, t, -1, n);
	}
	#ne(e, t) {
		let n = e * 4, r = this.#L, i = t ? this.#z : this.#R, a = 0;
		for (let e = 0; e < 4; e++) {
			let t = r[n + e], o = Math.min(t, 7), s = t >= 3 && i[n + e] > 0 ? 8 : 0;
			a = a << 4 | o | s;
		}
		return a;
	}
	#re(e, t, n) {
		if (!this.#v || !n.style) return 0;
		let r = Ii(xa(n, t));
		if (r === 0) return 0;
		let i = this.#S[e];
		if (!i) return 0;
		let a = this.#T, o = this.#C, s = this.#n, c = this.#i, l = this.#a, u = this.#e.W, d = 0;
		for (let t = 0; t < i.length; t++) {
			let n = i[t];
			if (a[n] < 3) continue;
			let f = o[n];
			if (!f || f.length < 2) continue;
			let p = s[n];
			p[0] === e && c[n] === r && (d |= 1 << ei(f[0], f[1], u)), p[1] === e && l[n] === r && (d |= 1 << (ei(f[f.length - 2], f[f.length - 1], u) + 2 & 3));
		}
		return d;
	}
	#ie(e, t, n = 0) {
		let r = 0;
		if (n !== 0) {
			let i = e * 4;
			for (let e = 0; e < 4; e++) n & 1 << e && this.#L[i + e] >= 3 && (t ? this.#z : this.#R)[i + e] === 0 && (r |= 1 << e);
		}
		let i = e * 2 + +!!t, a = r << 16 | this.#ne(e, t), o = this.#B[i];
		if (o && this.#V[i] === a) return o;
		let { ports: s, xIndex: c, yIndex: l, xs: u, ys: d, W: f, H: p, level: m, upright: h } = this.#e, g = this.#t[e], _;
		if (g.groupBorder) {
			let n = g.groupBorder, i = n.x + n.width, a = n.y + n.height, o = n.x + n.width / 2, s = n.y + n.height / 2;
			_ = /* @__PURE__ */ new Map();
			let v = (n, i, a, o) => {
				let s = n + Ti[a], c = i + Ei[a];
				if (s < 0 || c < 0 || s >= f || c >= p) return;
				let l = !(a & 1), u = l ? m : h, d = l ? i * f + Math.min(n, s) : Math.min(i, c) * f + n;
				if (u.block[d] === -2) return;
				let g = t ? a + 2 & 3 : a, v = i * f + n, y = _.get(v) ?? (/* @__PURE__ */ new Float64Array(4)).fill(Infinity), b = e * 4 + a, x = r & 1 << a ? 0 : this.#L[b] ?? 0, S = fi[Math.min(fi.length - 1, x)] ?? 0;
				y[g] = Math.min(y[g], o * .02 + S), _.set(v, y);
			}, y = c.get(n.x), b = c.get(i), x = l.get(n.y), S = l.get(a);
			for (let e = 0; e < p; e++) {
				let t = d[e];
				t < n.y + 18 || t > a - 12 || (y !== void 0 && v(y, e, ki, Math.abs(t - s)), b !== void 0 && v(b, e, Di, Math.abs(t - s)));
			}
			for (let e = 0; e < f; e++) {
				let t = u[e];
				t < n.x + 14 || t > i - 14 || (x !== void 0 && v(e, x, Ai, Math.abs(t - o)), S !== void 0 && v(e, S, Oi, Math.abs(t - o)));
			}
		} else {
			let n = Fr(g);
			_ = /* @__PURE__ */ new Map();
			let i = (i, a, o) => {
				let s = c.get(i), u = l.get(a);
				if (s === void 0 || u === void 0) return;
				let d = (/* @__PURE__ */ new Float64Array(4)).fill(Infinity);
				for (let s of o) {
					let o = 0;
					g.hasLoop && (t && s === Oi || !t && s === Ai) && (o += bi);
					let c = t ? s + 2 & 3 : s;
					if ((g.mountedAxis === "x" && (c === Ai || c === Oi) || g.mountedAxis === "y" && (c === ki || c === Di)) && (o += xi), !(r & 1 << c)) {
						let n = e * 4 + c, r = this.#L[n] ?? 0;
						o += fi[Math.min(fi.length - 1, r)] ?? 0, (t ? this.#z[n] ?? 0 : this.#R[n] ?? 0) > 0 && r >= 3 && (o += pi);
					}
					d[s] = (Math.abs(i - n.x) + Math.abs(a - n.y)) * wi + o;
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
		return this.#B[i] = _, this.#V[i] = a, _;
	}
	#ae(e, t, n, r) {
		let { W: i, pToX: a, pToY: o } = this.#e, s = t === 0 ? this.#F : this.#I, c = t === 0 ? o[n] : a[n], l = t === 0 ? i : 1, u = e.use[n], d = e.routes[n], f = this.#T, p = 0, m = 0, h = 0;
		if (d) {
			if (r) for (let e = 0; e < d.length; e++) {
				let t = f[d[e]];
				t >= 3 ? m++ : t !== 0 && p++;
			}
			h = d.length - p - m;
		}
		let g = (t) => {
			let n = e.routes[t];
			if (n) {
				if (!r && !d) h += n.length;
				else for (let e = 0; e < n.length; e++) {
					let t = n[e];
					r && f[t] !== 0 || d?.includes(t) || h++;
				}
			}
		};
		c > 0 && s[c - 1] === 1 && g(n - l), s[c] === 1 && g(n + l);
		let _ = h <= 2 ? h * .35 : .7 + (h - 2) * .65;
		return d ? r ? (p <= 3 ? p * .06 : .18 + (p - 3) * .25) + _ : _ : (u <= 2 ? u * .05 : .1 + (u - 2) * .5) + _;
	}
	#oe(e, t, n) {
		let r = this.#ae(e, t, n, !1);
		return e.unrelCrowd[n] = r, e.unrelCrowdDirty[n] = 0, r;
	}
	#se(e, t, n) {
		if (this.#D[t][n] === this.#w) return this.#E[t][n];
		let r = this.#ae(e, t, n, !0);
		return this.#D[t][n] = this.#w, this.#E[t][n] = r, r;
	}
	#ce(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return 0;
		let s = this.#T, c = this.#s, l = n + 2 & 3, u = r === n, d = ji[r << 2 | n], f = 0;
		for (let t = 0; t < o.length; t++) {
			let p = o[t], m = p >> 4, h = s[m];
			if (h === 2) continue;
			let g = (p >> 2 & 3) + 2 & 3, _ = p & 3;
			if (r === g || r === _) continue;
			if (l !== g && l !== _) {
				if (u && _ === (g + 2 & 3) && (f += h === 0 ? 1 : this.#b, f > i)) return f;
				continue;
			}
			if (h === 3 && l === g || h === 4 && l === _) continue;
			let v = d - ji[(g === l ? _ : g) << 2 | n], y = n, b = c[e], x = !1;
			for (; b !== -1;) {
				let e = a[b >> 4], t = -1;
				if (e) for (let n = 0; n < e.length; n++) {
					let r = e[n];
					if (r >> 4 === m) {
						t = r;
						break;
					}
				}
				if (t < 0) break;
				let n = b >> 2 & 3, r = n + 2 & 3, i = (t >> 2 & 3) + 2 & 3, o = i === y ? t & 3 : i;
				if (r !== o) {
					let e = ji[r << 2 | y] - ji[o << 2 | y];
					x = (e > 0 ? 1 : e < 0 ? -1 : 0) != (v > 0 ? 1 : v < 0 ? -1 : 0);
					break;
				}
				y = n, b = c[b];
			}
			if (x && (f += h === 0 ? 1 : this.#b, f > i)) return f;
		}
		return f;
	}
	#le(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === Ai) return n >= c && n - (c + 2) < Si;
			if (r === Oi) return n <= i.y && i.y - 2 - n < Si;
		}
		if (s) {
			if (r === ki) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < Si;
			}
			if (r === Di) return t <= i.x && i.x - 2 - t < Si;
		}
		return !1;
	}
	#ue(e) {
		let t = Pi();
		this.#w = t;
		let n = this.#T, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = e.style === "solid" ? 1 : e.style === "dashed" ? 2 : 0, u = Ii(xa(e, !1)), d = Ii(xa(e, !0));
		for (let e = 0; e < r.length; e++) {
			let t = r[e], f = t[0], p = t[1];
			if (f === s && p === c || f === c && p === s) n[e] = 2;
			else if (f === s || f === c || p === s || p === c) {
				let t = a[e], r = o[e], m = f === s && u !== 0 && t === u || p === c && d !== 0 && r === d, h = f === c && d !== 0 && t === d || p === s && u !== 0 && r === u, g = l !== 0 && i[e] === l && (m || h);
				n[e] = g ? m ? 3 : 4 : 1;
			} else n[e] = 0;
		}
		let f = this.#A;
		for (let n of e.home) n < f.length && (f[n] = t);
		let { W: p, pToX: m, pToY: h, nearRow: g, nearCol: _ } = this.#e, v = this.#d, y = this.#f, b = this.#p, x = this.#m, S = this.#h, C = this.#g, w = this.#_, T = this.#C, E = this.#x, D = E ? E[0] : 0, O = E ? E[1] : p - 1, k = E ? E[2] : 0, A = E ? E[3] : this.#e.H - 1, j = !1, M = (e) => {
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
		return M(this.#S[s]), c !== s && M(this.#S[c]), this.#v = j, t;
	}
	#de(e, t, n, r, i, a, o, s, c) {
		if (t.length < 2) return Infinity;
		let l = this.#e, { xs: u, ys: d, W: f, vertexUse: p, vertexRoutes: m } = l, h = this.#t[e.from], g = this.#t[e.to], _ = g.groupBorder, v = t[0], y = t[1], b = ei(v, y, f), x = r.get(v)?.[b] ?? Infinity;
		if (!Number.isFinite(x)) return Infinity;
		let S = this.#A, C = this.#T, w = b, T = 0, E = t.length - 1;
		for (let r = 0; r < E; r++) {
			let v = t[r], y = t[r + 1], b = ei(v, y, f), D = v / f | 0, O = v - D * f, k = y / f | 0, A = y - k * f, j = !(b & 1), M = j ? l.level : l.upright, N = j ? D * f + Math.min(O, A) : Math.min(D, k) * f + O, P = M.block[N];
			if (P === -2 || P >= 0 && (P !== e.from && P !== e.to || M.door[N] === 0)) return Infinity;
			let F = Math.abs(j ? u[A] - u[O] : d[k] - d[D]), ee = M.zone[N], te = ee >= 0 ? S[ee] !== n : e.contained === !0, ne = j ? D === o && h.mountedAxis !== "y" || D === c && g.mountedAxis !== "y" : O === a && h.mountedAxis !== "x" || O === s && g.mountedAxis !== "x", re = M.border[N] === 1 && !ne, I = this.#v && (j ? this.#m : this.#h)[N] === n ? this.#y : 1, L = F * (te ? di : 1) * (M.badge[N] === 1 ? Pr : 1) * (re ? Nr : 1) * I * (M.nearUse[N] === 0 ? 1 : 1 + this.#se(M, +!j, N)), R = T;
			if (r > 0 && b !== w) {
				L += li[Math.min(2, T)], R = Math.min(3, T + 1);
				let t = u[O], n = d[D];
				this.#le(e.to, t, n, b) && (L += Ci), this.#le(e.from, t, n, w + 2 & 3) && (L += Ci);
			}
			if (r > 0 && p[v] !== 0) {
				let e = m[v];
				if (e) {
					let n = w + 2 & 3, i = b === w, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = C[s >> 4];
						if (c === 2) continue;
						let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
						c === 0 && ii(n, b, l, u) && (a += gi), b !== l && b !== u && (c === 3 && n === l || c === 4 && n === u || (n !== l && n !== u ? i && u === (l + 2 & 3) : ai(m, s, t, r, f, w, b)) && (a += c === 0 ? 1 : this.#b));
					}
					L += hi * a;
				}
			}
			let z = i.get(y)?.[b] ?? Infinity;
			if (r === E - 1 && !Number.isFinite(z)) return Infinity;
			Number.isFinite(z) && (L += z + (!_ && b === Ai ? yi : 0)), r === 0 && !h.groupBorder && b === Oi && (L += yi), x += L, w = b, T = R;
		}
		return x;
	}
	#fe(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = Fr(n), a = Fr(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0;
		return {
			run: this.#ue(e),
			starts: this.#ie(e.from, !1, this.#re(e.from, !1, e)),
			goals: this.#ie(e.to, !0, this.#re(e.to, !0, e)),
			startX: o,
			startY: s,
			goal: a,
			goalX: c,
			goalY: l
		};
	}
	reroute(e, t, n, r, i, a = 0, o = 0, s = 0, c = !1, l = mi, u = 255, d, f = _i) {
		this.#y = l, this.#b = f, this.#x = d;
		let p = this.#fe(e), m = this.#de(e, t, p.run, p.starts, p.goals, p.startX, p.startY, p.goalX, p.goalY);
		return r && m <= n + 1e-9 ? { skipped: !0 } : (i && s > 0 && i.fill(0, a, a + s), {
			skipped: !1,
			path: this.#Se(e, p.run, p.starts, p.goals, p.startX, p.startY, p.goal, p.goalX, p.goalY, c ? m - 1e-7 : Infinity, i, a, o, u, d),
			oldCost: m
		});
	}
	find(e, t, n = 0, r = 0, i = 0, a = mi) {
		this.#y = a, this.#b = _i, this.#x = void 0;
		let o = this.#fe(e);
		return t && i > 0 && t.fill(0, n, n + i), this.#Se(e, o.run, o.starts, o.goals, o.startX, o.startY, o.goal, o.goalX, o.goalY, Infinity, t, n, r, 255, void 0);
	}
	#pe(e, t, n, r) {
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = this.#O, m = this.#k, h = this.#j, g = this.#M, _ = this.#N, v = this.#P;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = this.#v && this.#y < 1, b = this.#y, x = this.#g, S = this.#_, C = (e, n, r, i, a, o) => {
			if (!y) {
				for (let t = 0; t < r; t++) {
					let r = n[t];
					e[t] = r < a ? a - r : r > o ? r - o : 0;
				}
				return;
			}
			let s = Fi(n, a), c = Fi(n, o + 1e-9) - 1;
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
		let w = s, T = -1, E = o, D = -1, O = Infinity;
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
			Fi(i, e.station.x - 20),
			Fi(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			Fi(a, e.station.y - 20),
			Fi(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[this.#q, this.#J, this.#Y, this.#X] = k(u), [this.#Z, this.#Q, this.#$, this.#ee] = k(d), this.#H = w, this.#U = T, this.#W = E, this.#G = D, this.#K = O;
	}
	#me() {
		let e = Mi.cost.length * 2, t = new Float64Array(e);
		t.set(Mi.cost);
		let n = new Int32Array(e);
		n.set(Mi.state), Mi.cost = t, Mi.state = n;
	}
	#he(e, t, n, r, i, a, o, s, c, l, u) {
		let { pToX: d, pToY: f } = this.#e, p = this.#o, m = this.#s, h = this.#c, g = this.#j, _ = this.#M, v = this.#N, y = this.#P, b = this.#H, x = this.#U, S = this.#W, C = this.#G, w = this.#K, T = li[0], E = li[1], D = o <= 3, O = 0;
		for (let [k, A] of e) {
			let e = f[k], j = d[k];
			if (j < s || j > c || e < l || e > u) continue;
			let M = v[j] + y[e] + w;
			for (let s = 0; s < 4; s++) {
				let c = A[s];
				if (!Number.isFinite(c)) continue;
				let l = M;
				if (!r) {
					let r = s === Di ? g[e] === 1 && t >= j ? 0 : C >= j ? 1 : 2 : s === ki ? g[e] === 1 && t <= j ? 0 : S <= j ? 1 : 2 : s === Oi ? _[j] === 1 && n >= e ? 0 : x >= e ? 1 : 2 : _[j] === 1 && n <= e ? 0 : b <= e ? 1 : 2;
					if (D && r > o) continue;
					r === 1 ? l += T : r === 2 && (l += T + E);
				}
				let u = c + l;
				if (u > a) continue;
				let d = (k * 4 + s) * 4;
				p[d] = c, m[d] = -1, h[d] = i, O >= Mi.cost.length && this.#me();
				let f = Mi.cost, v = Mi.state, y = O++;
				for (; y > 0;) {
					let e = y - 1 >> 1, t = f[e];
					if (t <= u) break;
					f[y] = t, v[y] = v[e], y = e;
				}
				f[y] = u, v[y] = d;
			}
		}
		return O;
	}
	#ge(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? this.#d : this.#f)[t] === n ? this.#D[e][t] === n ? this.#E[e][t] : this.#se(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#oe(r, e, t);
	}
	#_e(e, t, n, r) {
		let i = e << 1 | n;
		if (this.#u[i] === r) return this.#l[i];
		let a = 0, o = this.#e.vertexRoutes[e];
		if (o) {
			let e = this.#T;
			for (let n = 0; n < o.length; n++) {
				let r = o[n], i = e[r >> 4];
				if (i === 2) continue;
				let s = (r >> 2 & 3) + 2 & 3, c = r & 3;
				t !== s && t !== c && c === (s + 2 & 3) && (a += i === 0 ? 1 : this.#b);
			}
		}
		return this.#u[i] = r, this.#l[i] = a, a;
	}
	#ve(e, t) {
		let n = this.#s, r = [];
		for (let t = e; t !== -1; t = n[t]) r.push(t >> 4);
		return this.lastOptimalCost = t, r.reverse();
	}
	#ye(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#le(t, o, s, a) && (c += Ci), this.#le(e, o, s, i) && (c += Ci), c;
	}
	#be(e, t, n) {
		let r = this.#e.vertexRoutes[e];
		if (!r) return 0;
		let i = this.#T, a = t + 2 & 3, o = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			i[t >> 4] === 0 && ii(a, n, (t >> 2 & 3) + 2 & 3, t & 3) && o++;
		}
		return o;
	}
	#xe(e, t, n, r, i, a, o, s, c) {
		return (a & o) === 0 ? r === n ? this.#p[t] === s ? a & 1 << (n + 1 & 3) ? this.#_e(t, r, i, s) : 0 : i === 0 ? this.#e.vertexStraightV[t] : this.#e.vertexStraightH[t] : 0 : this.#ce(e, t, n, r, c);
	}
	#Se(e, t, n, r, i, a, o, s, c, l, u, d, f, p = 255, m) {
		let h = this.#e, { W: g, H: _, vertexUse: v, vertexDirs: y, pToX: b, pToY: x } = h, S = this.#t[e.from], C = this.#t[e.to], w = !!C.groupBorder, T = !!S.groupBorder;
		this.#pe(e, t, r, o);
		let E = this.#o, D = this.#s, O = this.#c, k = t * 2, A = k + 1, j = this.#O, M = this.#k, N = this.#A, P = this.#j, F = this.#M, ee = this.#N, te = this.#P, ne = this.#H, re = this.#U, I = this.#W, L = this.#G, R = this.#K, z = this.#q, B = this.#J, ie = this.#Y, ae = this.#X, V = this.#Z, H = this.#Q, U = this.#$, W = this.#ee, oe = li[0], se = li[1], ce = li[2], G = ui, le = l, K = h.level.block, q = h.level.door, J = h.level.zone, ue = h.level.plainBase, de = h.level.fullBase, fe = h.level.nearUse, pe = this.#m, me = h.upright.block, he = h.upright.door, ge = h.upright.zone, _e = h.upright.plainBase, ve = h.upright.fullBase, ye = h.upright.nearUse, be = this.#h, xe = this.#v && this.#y < 1, Se = this.#y, Ce = S.mountedAxis !== "y", we = C.mountedAxis !== "y", Te = S.mountedAxis !== "x", Ee = C.mountedAxis !== "x", De = e.contained === !0, Oe = e.from, ke = e.to, Ae = m ? m[0] : 0, je = m ? m[1] : g - 1, Me = m ? m[2] : 0, Ne = m ? m[3] : _ - 1, Pe = p <= 3, Fe = this.#he(n, s, c, w, k, le, p, Ae, je, Me, Ne), Ie = Mi.cost, Le = Mi.state, Re = Ie.length;
		for (; Fe > 0 && !(Ie[0] > le);) {
			let e = Le[0], n = --Fe;
			if (n > 0) {
				let e = Ie[n], t = Le[n], r = 0;
				for (;;) {
					let t = (r << 1) + 1;
					if (t >= n) break;
					t + 1 < n && Ie[t + 1] < Ie[t] && t++;
					let i = Ie[t];
					if (i >= e) break;
					Ie[r] = i, Le[r] = Le[t], r = t;
				}
				Ie[r] = e, Le[r] = t;
			}
			if (O[e] === A) continue;
			O[e] = A;
			let r = e >> 4, o = x[r], l = b[r];
			if (u !== void 0) {
				let e = (o >> 2) * f + (l >> 2), t = d + (e >> 5);
				u[t] = u[t] | 1 << (e & 31);
			}
			let m = e >> 2 & 3, h = e & 3, _ = E[e], S = h === 0 && D[e] === -1;
			if (!S && j[r] === t && Number.isFinite(M[r * 4 + m])) return this.#ve(e, _);
			let C = m + 2 & 3, ze = o === a && Ce || o === c && we, Be = l === i && Te || l === s && Ee, Ve = !S && v[r] !== 0 ? y[r] : 0, He = 1 << C, Ue = l >= z && l <= B && o >= ie && o <= ae || l >= V && l <= H && o >= U && o <= W;
			for (let n = 0; n < 4; n++) {
				if (n === C || S && n !== m) continue;
				let i = l, a = o, u, d, f, v, y = n & 1;
				if (y === 0) {
					if (n === Di) {
						if (l >= je) continue;
						i = l + 1, u = r + 1, d = r;
					} else {
						if (l <= Ae) continue;
						i = l - 1, u = r - 1, d = r - 1;
					}
					let e = K[d];
					if (e === -2 || e >= 0 && (e !== Oe && e !== ke || q[d] === 0)) continue;
					f = ze ? ue[d] : de[d];
					let a = J[d];
					(a >= 0 ? N[a] !== t : De) && (f *= di), xe && pe[d] === t && (f *= Se), v = fe[d] !== 0;
				} else {
					if (n === Oi) {
						if (o >= Ne) continue;
						a = o + 1, u = r + g, d = r;
					} else {
						if (o <= Me) continue;
						a = o - 1, u = r - g, d = r - g;
					}
					let e = me[d];
					if (e === -2 || e >= 0 && (e !== Oe && e !== ke || he[d] === 0)) continue;
					f = Be ? _e[d] : ve[d];
					let i = ge[d];
					(i >= 0 ? N[i] !== t : De) && (f *= di), xe && be[d] === t && (f *= Se), v = ye[d] !== 0;
				}
				let b = 0, x = h;
				if (n !== m) {
					if (Pe && h >= p) continue;
					b = h === 0 ? oe : h === 1 ? se : ce, x = Pe || h < 2 ? h + 1 : 2, Ue && (b += this.#ye(Oe, ke, l, o, C, n));
				}
				let A = 0, z = !1;
				if (j[u] === t) {
					let e = M[u * 4 + n];
					Number.isFinite(e) && (A = e + (!w && n === Ai ? yi : 0), z = !0);
				}
				S && !T && n === Oi && (A += yi);
				let B = _ + (f + b + A);
				if (B > le) continue;
				let ie = ee[i] + te[a];
				if (!z && B + ie + R > le) continue;
				let ae = u << 4 | n << 2 | x, V = O[ae] >= k ? E[ae] : Infinity;
				if (V <= B) continue;
				if (x > 0) {
					let e = ae - x;
					if (O[e] >= k && D[e] !== -1) {
						let t = E[e];
						t < V && (V = t);
					}
					if (x >= 2 && O[e + 1] >= k) {
						let t = E[e + 1];
						t < V && (V = t);
					}
					if (x === 3 && O[e + 2] >= k) {
						let t = E[e + 2];
						t < V && (V = t);
					}
					if (V <= B) continue;
				}
				let H = 0;
				if (!w && !z) {
					let e;
					if (e = n === Di ? P[a] === 1 && s >= i ? 0 : L >= i ? 1 : 2 : n === ki ? P[a] === 1 && s <= i ? 0 : I <= i ? 1 : 2 : n === Oi ? F[i] === 1 && c >= a ? 0 : re >= a ? 1 : 2 : F[i] === 1 && c <= a ? 0 : ne <= a ? 1 : 2, Pe && x + e > p) continue;
					e !== 0 && (H = G[e << 2 | x]);
				}
				let U = z ? 0 : ie + R + H;
				if (B + U > le || v && (f *= 1 + this.#ge(y, d, t), B = _ + (f + b + A), B >= V || B + U > le)) continue;
				if (f += b, Ve !== 0) {
					let i = Math.min(le - U, V), a = this.#xe(e, r, m, n, y, Ve, He, t, (i - B) / hi + 1e-9);
					if (n !== m && (a += gi * this.#be(r, m, n)), a > 0 && (f += hi * a, B = _ + (f + A), B >= V || B + U > le)) continue;
				}
				B = _ + (f + A), z && B + 1e-6 < le && (le = B + 1e-6);
				let W = B + U;
				O[ae] = k, E[ae] = B, D[ae] = e, Fe >= Re && (this.#me(), Ie = Mi.cost, Le = Mi.state, Re = Ie.length);
				let Ce = Fe++;
				for (; Ce > 0;) {
					let e = Ce - 1 >> 1, t = Ie[e];
					if (t <= W) break;
					Ie[Ce] = t, Le[Ce] = Le[e], Ce = e;
				}
				Ie[Ce] = W, Le[Ce] = ae;
			}
		}
		this.lastOptimalCost = Infinity;
	}
}, Ri = 7, zi = 18, Bi = 9, Vi = 10, Hi = 28, Ui = 30, Wi = 4, Gi = 40, Ki = 76, qi = 96, Ji = 18, Yi = 20, Xi = 3.5, Zi = 5;
function Qi(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = [], a = [];
		i.forEach((n, r) => {
			let o = i[r - 1], s = i[r + 1];
			(o === void 0 || s === void 0 || n - o !== s - n) && (e.push(Ir(t, n)), s !== void 0 && a.push([])), s !== void 0 && a[a.length - 1]?.push(Lr(n, s));
		}), n.set(r, {
			corners: e,
			cover: a
		});
	}
	return n;
}
function $i(e, t) {
	let n = (e, n) => ei(e, n, t), r = (e, t) => Math.min(e, t) * 2 + (Math.abs(e - t) === 1 ? 0 : 1), i = /* @__PURE__ */ new Map();
	for (let [t, n] of e) for (let e = 0; e + 1 < n.length; e++) {
		let a = r(n[e], n[e + 1]), o = i.get(a);
		o || (o = [], i.set(a, o)), o.push({
			id: t,
			at: e
		});
	}
	let a = new Map([...e.keys()].map((e, t) => [e, t])), o = /* @__PURE__ */ new Map(), s = (e, t) => e === void 0 || e === t ? 0 : e === (t + 3) % 4 ? -1 : 1;
	for (let [t, c] of e) {
		let l = a.get(t) ?? 0;
		for (let u = 0; u + 1 < c.length; u++) {
			let d = r(c[u], c[u + 1]), f = i.get(d);
			if (!f || f.length <= 1) continue;
			let p = Lr(c[u], c[u + 1]);
			for (let r = 0; r < f.length; r++) {
				let i = f[r], d = i.id;
				if ((a.get(d) ?? 0) <= l || o.has(`${t}|${d}|${p}`)) continue;
				let m = e.get(d), h = m[i.at] === c[u] ? 1 : -1, g = (e) => (h === 1 ? i.at : i.at + 1) + (e - u) * h, _ = u, v = u + 1;
				for (; _ > 0 && m[g(_ - 1)] === c[_ - 1];) _--;
				for (; v + 1 < c.length && m[g(v + 1)] === c[v + 1];) v++;
				let y = (e, t) => t === void 0 ? void 0 : n(e, t), b = n(c[v - 1], c[v]), x = s(y(c[v], c[v + 1]), b) - s(y(c[v], m[g(v) + h]), b), S = n(c[_ + 1], c[_]), C = s(y(c[_], m[g(_) - h]), S) - s(y(c[_], c[_ - 1]), S), w = Math.sign(x), T = Math.sign(C), E = w !== 0 && T !== 0 && w !== T ? w * .1 : w && T ? w * 2 : w || T || -1;
				for (let e = _; e < v; e++) {
					let r = n(c[e], c[e + 1]), i = r === 0 || r === 3 ? E : -E, a = Lr(c[e], c[e + 1]);
					o.set(`${t}|${d}|${a}`, i), o.set(`${d}|${t}|${a}`, -i);
				}
			}
		}
	}
	return o;
}
function ea(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let [i, { corners: a, cover: o }] of e) {
		let e = t.get(i), s = [];
		for (let t = 0; t + 1 < a.length; t++) {
			let r = a[t], c = a[t + 1], l = r.x === c.x, u = l ? r.x : r.y, d = (e) => e ? l ? e.x : e.y : void 0, f = (e) => e ? Math.sign((l ? e.x : e.y) - u) : 0, p = d(a[t - 1]), m = d(a[t + 2]), h = l ? r.y : r.x, g = l ? c.y : c.x, _ = t === 0, v = t + 2 === a.length, y = _ && !!e?.bothWays, b = v, x = {
				id: i,
				index: t,
				lo: Math.min(h, g),
				hi: Math.max(h, g),
				cover: o[t] ?? [],
				lean: f(a[t - 1]) + f(a[t + 2]),
				leaves: h <= g ? [p, m] : [m, p],
				adj: [void 0, void 0],
				port: _ || v,
				atStart: _,
				atEnd: v,
				arrowAtLo: h <= g ? y : b,
				arrowAtHi: h <= g ? b : y,
				travelDir: h <= g ? 1 : -1,
				trunkId: 0,
				offset: 0,
				shared: !1
			};
			s.push(x);
			let S = `${l ? "v" : "h"}${u.toFixed(1)}`, C = n.get(S);
			C ? C.stretches.push(x) : n.set(S, {
				upright: l,
				fixed: u,
				stretches: [x]
			});
		}
		for (let e = 0; e < s.length; e++) {
			let t = s[e];
			t.adj = t.travelDir === 1 ? [s[e - 1], s[e + 1]] : [s[e + 1], s[e - 1]];
		}
		r.set(i, s);
	}
	return {
		byRoute: r,
		byLine: n
	};
}
function ta(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e) => {
		let t = (n.get(e) ?? 0) + 1;
		return n.set(e, t), t >= 2;
	};
	for (let n of e) {
		let e = /* @__PURE__ */ new Set();
		for (let i of n.stretches) {
			let n = t.get(i.id);
			if (n && (i.atEnd && !e.has(n.to) && (e.add(n.to), r(n.to)) || i.atStart && n.bothWays && !e.has(n.from) && (e.add(n.from), r(n.from)))) return !0;
		}
	}
	return !1;
}
function na(e, t, n, r) {
	if (!t) return;
	let i = !1, a = Infinity;
	for (let t of r) {
		if (t.groupBorder) continue;
		let r = Fr(t);
		if (!(Math.abs(n - r.x) > t.station.width / 2)) {
			for (let o of e) if (o.port) {
				if (Math.abs(o.hi - r.y) < 1 && o.lo < r.y - .5) return;
				Math.abs(n - r.x) < 1 && Math.abs(o.lo - r.y) < 1 && o.hi > r.y + .5 && (i = !0, a = Math.min(a, t.area.width));
			}
		}
	}
	return i && a > Gi ? a : void 0;
}
function ra(e, t, n, r) {
	for (let i of r) {
		if (!i.hasLoop || i.groupBorder) continue;
		let r = Fr(i);
		if (t && Math.abs(n - r.x) < 1 && e.some((e) => e.lo < r.y - .5 && Math.abs(e.hi - r.y) < 1)) return "negative";
		if (!t && Math.abs(n - r.y) < 1 && e.some((e) => e.hi > r.x + .5 && Math.abs(e.lo - r.x) < 1)) return "positive";
	}
}
var ia = .5, aa = (e, t) => !!e && !!t && (e[0] === t[0] || e[0] === t[1] || e[1] === t[0] || e[1] === t[1]), oa = (e, t) => e.ends.some((e) => t.ends.some((t) => aa(e, t)));
function sa(e, t) {
	let n = e.length, r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i];
		for (let o = 0; o < n; o++) {
			let s = t[i][o] ?? 0;
			if (i === o || s === 0 || Math.abs(s) >= ia) continue;
			let c = e[o];
			if (oa(a, c)) continue;
			let l = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === o || !oa(e[r], c)) continue;
				let n = t[i][r] ?? 0;
				Math.abs(n) >= ia && (l += Math.sign(n));
			}
			l !== 0 && r.push([
				i,
				o,
				Math.sign(l) * Math.abs(s)
			]);
		}
	}
	for (let [e, n, i] of r) t[e][n] = i, t[n][e] = -i;
}
function ca(e, t) {
	return !(e.arrowAtLo && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.arrowAtHi && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.arrowAtLo && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.arrowAtHi && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function la(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = (e, t, n, r) => {
		let i = o.get(e);
		i || (i = {
			hub: t,
			roleRank: n,
			indices: []
		}, o.set(e, i)), i.indices.push(r);
	};
	for (let t = 0; t < e.length; t++) {
		let n = e[t], i = r.get(n.id);
		if (!i?.style) continue;
		let a = xa(i, !1), o = xa(i, !0);
		a !== "none" && s(`${i.style}|${a}:${i.from}`, i.from, +(a === "in"), t), o !== "none" && (i.to !== i.from || o !== a) && s(`${i.style}|${o}:${i.to}`, i.to, +(o === "in"), t);
	}
	let c = [...o.values()].filter((e) => e.indices.length >= 2).map((n) => {
		let i = Infinity, a = -Infinity, o = 0;
		for (let t of n.indices) {
			let s = e[t], c = r.get(s.id);
			s.lo < i && (i = s.lo), s.hi > a && (a = s.hi), c && (c.from === n.hub && s.atStart || c.to === n.hub && s.atEnd) && (o = 1);
		}
		let s = t[n.hub] ? Fr(t[n.hub]) : {
			x: 0,
			y: 0
		};
		return {
			...n,
			touchesHub: o,
			span: a - i,
			cx: s.x,
			cy: s.y
		};
	}).sort((e, t) => t.indices.length - e.indices.length || t.touchesHub - e.touchesHub || t.span - e.span || e.cx - t.cx || e.cy - t.cy || e.roleRank - t.roleRank), l = (e, t) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from, u = (e, t, n, r) => r === 0 || t.to === n ? e.travelDir : e.travelDir === 1 ? -1 : 1, d = (t, n, i, a) => {
		let o = e[t], s = e[n], c = r.get(o.id), d = r.get(s.id);
		return !c || !d || o.id === s.id || l(c, d) || u(o, c, i, a) !== u(s, d, i, a) ? !1 : ca(o, s);
	}, f = (t, n, r, i) => {
		let a = e[t], o = e[n];
		return Math.min(a.hi, o.hi) - Math.max(a.lo, o.lo) <= .5 ? !1 : d(t, n, r, i);
	}, p = new Uint8Array(e.length), m = [], h = [], g = new Int32Array(e.length).fill(-1), _ = (e) => {
		let t = Infinity, r = -Infinity, i = 0, a = !1, o = [];
		for (let s of e) {
			s.lo < t && (t = s.lo), s.hi > r && (r = s.hi), i += s.lean, s.port && (a = !0);
			let e = n.get(s.id);
			e && o.push(e);
		}
		return {
			stretches: e,
			lo: t,
			hi: r,
			lean: i / e.length,
			port: a,
			ends: o
		};
	};
	for (let t of c) {
		let n = t.indices.filter((e) => !p[e]);
		if (n.length < 2) continue;
		let r = new Set(n), a = (n, a) => {
			let o = e[n], s = e[a];
			for (let c = 0; c < e.length; c++) {
				if (c === n || c === a || r.has(c) && d(n, c, t.hub, t.roleRank) && d(a, c, t.hub, t.roleRank)) continue;
				let l = e[c], u = i(o, l);
				if (Math.abs(u) < ia) continue;
				let f = i(s, l);
				if (Math.abs(f) >= ia && Math.sign(u) !== Math.sign(f)) return !0;
			}
			return !1;
		}, o = /* @__PURE__ */ new Set();
		for (let e of n) {
			if (o.has(e)) continue;
			let r = [e];
			o.add(e);
			for (let e = 0; e < r.length; e++) {
				let i = r[e];
				for (let e of n) o.has(e) || f(i, e, t.hub, t.roleRank) && r.every((n) => d(n, e, t.hub, t.roleRank) && !a(n, e)) && (o.add(e), r.push(e));
			}
			if (r.length >= 2) {
				for (let e of r) p[e] = 1, g[e] = h.length;
				h.push(r);
			}
		}
	}
	let v = Array.from({ length: e.length }, () => []);
	for (let e of c) for (let t of e.indices) v[t].push(e);
	let y = (t, n) => {
		let r = e[t], i = e[n];
		return Math.max(r.lo, i.lo) - Math.min(r.hi, i.hi) >= zi;
	}, b = (e, t) => v[e].some((n) => n.indices.includes(t) && d(e, t, n.hub, n.roleRank)), x = /* @__PURE__ */ new Set();
	for (let e of r.values()) e.style && (x.add(`${e.style}|${e.from}>${e.to}`), e.bothWays && x.add(`${e.style}|${e.to}>${e.from}`));
	let S = (t, n) => {
		let i = e[t], a = e[n], o = r.get(i.id), s = r.get(a.id);
		return !o?.style || !s || o.style !== s.style || i.travelDir !== a.travelDir || o.bothWays || s.bothWays ? !1 : x.has(`${o.style}|${o.from}>${s.to}`) && x.has(`${o.style}|${s.from}>${o.to}`) && ca(i, a);
	}, C = (t, n) => {
		let i = e[t], a = e[n], o = i.travelDir === 1 ? i.lo < a.lo : i.hi > a.hi, s = r.get((o ? i : a).id), c = r.get((o ? a : i).id);
		return !s?.style || !c ? !1 : s.from === c.from || s.to === c.to || x.has(`${s.style}|${s.from}>${c.to}`);
	}, w = (e) => g[e] >= 0 ? h[g[e]] : [e], T = (t, n, r) => {
		let a = e[t], o = e[n];
		for (let t = 0; t < e.length; t++) {
			if (r.has(t)) continue;
			let n = e[t], s = i(a, n);
			if (Math.abs(s) < ia) continue;
			let c = i(o, n);
			if (Math.abs(c) >= ia && Math.sign(s) !== Math.sign(c)) return !0;
		}
		return !1;
	};
	for (let t = !0; t;) {
		t = !1;
		for (let n of c) for (let i of n.indices) for (let a of n.indices) {
			if (a <= i) continue;
			let o = g[i], s = g[a];
			if (o < 0 && s < 0 || o >= 0 && o === s || !f(i, a, n.hub, n.roleRank)) continue;
			let c = w(i), l = w(a);
			if (!c.every((e) => l.every((t) => b(e, t) || S(e, t) || y(e, t) && C(e, t)))) continue;
			let u = [...c, ...l], d = e[i].travelDir;
			if (!u.every((t) => {
				let n = e[t];
				return n.travelDir === d && r.get(n.id)?.bothWays !== !0;
			}) || T(i, a, new Set(u))) continue;
			let m = o >= 0 ? o : s;
			o >= 0 && s >= 0 && (h[s] = [], m = o), h[m] = u;
			for (let e of u) g[e] = m, p[e] = 1;
			t = !0;
		}
	}
	for (let t of h) {
		if (t.length < 2) continue;
		let n = a();
		m.push(_(t.map((t) => {
			let r = e[t];
			return r.trunkId = n, r;
		})));
	}
	for (let t = 0; t < e.length; t++) p[t] || m.push(_([e[t]]));
	return m;
}
function ua(e, t, n, r, i, a, o, s) {
	let c = (e, n) => {
		let r = new Set(n.cover), i = e.cover.find((e) => r.has(e));
		return i === void 0 ? 0 : t.get(`${e.id}|${n.id}|${i}`) ?? 0;
	}, l = (e, t) => {
		let n = 0, r = 0, i = 0, a = 0;
		for (let o of e.stretches) for (let e of t.stretches) {
			let t = c(o, e);
			t !== 0 && (Math.abs(t) >= ia ? (n += t, r++) : (i += t, a++));
		}
		return r > 0 && n !== 0 ? n : a > 0 ? i / a : 0;
	}, u = (t) => {
		if (t.length < 2) return;
		let u = la(t, n, r, i, c, s);
		for (let e of u) if (e.stretches.length > 1) for (let t of e.stretches) t.shared = !0;
		let d = u.length;
		if (d < 2) return;
		let f = Array.from({ length: d }, () => Array(d).fill(0));
		for (let e = 0; e < d; e++) for (let t = e + 1; t < d; t++) {
			let n = l(u[e], u[t]);
			f[e][t] = n, f[t][e] = -n;
		}
		sa(u, f);
		let p = new Set(Array.from({ length: d }, (e, t) => t)), m = [];
		for (; p.size > 0;) {
			let e = -1, t = Infinity, n = Infinity;
			for (let r of p) {
				let i = 0, a = 0;
				for (let e of p) {
					if (r === e) continue;
					let t = f[r][e] ?? 0;
					t > 0 && (i += t), a += t;
				}
				let o = u[r], s = e >= 0 ? u[e] : void 0;
				(i < t - 1e-9 || Math.abs(i - t) <= 1e-9 && (a < n - 1e-9 || Math.abs(a - n) <= 1e-9 && s !== void 0 && (o.lean - s.lean || o.lo - s.lo) < 0)) && (e = r, t = i, n = a);
			}
			p.delete(e), m.push(e);
		}
		for (let e = 0; e < d; e++) {
			let e = !1;
			for (let t = 0; t + 1 < d; t++) {
				let n = m[t], r = m[t + 1];
				(f[n][r] ?? 0) > 1e-9 && (m[t] = r, m[t + 1] = n, e = !0);
			}
			if (!e) break;
		}
		let h = m.map((e) => u[e]), g = Array(d).fill(0), _ = 0;
		for (let e = 0; e < d; e++) {
			let t = h[e], n = 0;
			for (let r = 0; r < e; r++) {
				let e = h[r];
				Math.min(t.hi, e.hi) - Math.max(t.lo, e.lo) > -.5 && (n = Math.max(n, g[r] + 1));
			}
			g[e] = n, n > _ && (_ = n);
		}
		if (_ === 0) return;
		let v = ra(t, e.upright, e.fixed, n), y = h.some((e) => e.port), b = y && !v ? na(t, e.upright, e.fixed, n) : void 0, x = v ? Math.min(Yi, Math.max(Ji, _ * Wi)) : b === void 0 ? y ? Math.min(Gi, Math.max(Hi, _ * Wi)) : Math.max(Ui, _ * Wi) : (() => {
			let e = Math.min(qi, b);
			return Math.min(e, Math.max(Math.min(Ki, e), _ * Wi));
		})(), S = b === void 0 ? y && !v && _ <= 2 && ta(h, i) ? Bi : Ri : Vi, C = Math.min(S, x / _), w = 0;
		if (!v) {
			let r = -x, s = x, c = Math.min(...t.map((e) => e.lo)) + 1, l = Math.max(...t.map((e) => e.hi)) - 1, u = (t) => e.upright ? [
				t.y,
				t.y + t.height,
				t.x,
				t.x + t.width
			] : [
				t.x,
				t.x + t.width,
				t.y,
				t.y + t.height
			];
			for (let { area: t, labelArea: i, groupBorder: a } of n) if (!a) for (let n of i ? [t, i] : [t]) {
				let [t, i, a, o] = u(n);
				l <= t || c >= i || (o <= e.fixed ? r = Math.max(r, o + 1.5 - e.fixed) : a >= e.fixed && (s = Math.min(s, a - 1.5 - e.fixed)));
			}
			for (let { rect: t } of a) {
				let [n, i, a, o] = u(t);
				if (!(l <= n || c >= i)) for (let t of [a, o]) t < e.fixed ? r = Math.max(r, t + Zi - e.fixed) : t > e.fixed && (s = Math.min(s, t - Zi - e.fixed));
			}
			for (let t of o) {
				let [n, i, a, o] = u(t);
				l <= n || c >= i || (o <= e.fixed ? r = Math.max(r, o + 2 - e.fixed) : a >= e.fixed && (s = Math.min(s, a - 2 - e.fixed)));
			}
			if (y && b === void 0) {
				let a = (t, n) => {
					if (!t || t.groupBorder) return;
					let i = Fr(t);
					if (e.upright && Math.abs(n.lo - i.y) < 1 && n.hi > i.y + .5) return;
					let a = (e.upright ? t.station.x : t.station.y) + 2, o = (e.upright ? t.station.x + t.station.width : t.station.y + t.station.height) - 2;
					e.fixed >= a - 1 && e.fixed <= o + 1 && (r = Math.max(r, a - e.fixed), s = Math.min(s, o - e.fixed));
				};
				for (let e of t) {
					if (!e.port) continue;
					let t = i.get(e.id);
					t && (e.atStart && a(n[t.from], e), e.atEnd && a(n[t.to], e));
				}
			}
			if (s - r >= _ * (Xi + .05)) {
				C = Math.max(Xi, Math.min(C, (s - r) / _));
				let e = _ * C / 2;
				-e < r ? w = r + e : e > s && (w = s - e);
			}
		}
		h.forEach((e, t) => {
			let n = g[t], r = v === "negative" ? (n - _) * C : v === "positive" ? n * C : (n - _ / 2) * C + w;
			for (let t of e.stretches) t.offset = r, t.shared = !0;
		});
	};
	e.stretches.sort((e, t) => e.lo - t.lo);
	let d = [], f = -Infinity;
	for (let t of e.stretches) t.lo < f - .5 ? d.push(t) : (u(d), d = [t]), f = Math.max(f, t.hi);
	u(d);
}
var da = 6, fa = 4;
function pa(e, t) {
	let n = [0];
	for (let r = 0; r + 1 < e.length; r++) n.push(n[r] + t[r]);
	let r = [];
	e.forEach((e, t) => {
		let i = {
			sum: e - n[t],
			count: 1
		};
		for (;;) {
			let e = r[r.length - 1];
			if (!e || e.sum / e.count <= i.sum / i.count) break;
			i = {
				sum: e.sum + i.sum,
				count: e.count + i.count
			}, r.pop();
		}
		r.push(i);
	});
	let i = [];
	for (let { sum: e, count: t } of r) for (let r = 0; r < t; r++) i.push(e / t + n[i.length]);
	return i;
}
var ma = (e) => e.lo + (e.adj[0]?.offset ?? 0), ha = (e) => e.hi + (e.adj[1]?.offset ?? 0);
function ga(e, t, n, r) {
	let i = 0, a = ma(e), o = ha(e), s = ma(n), c = ha(n), l = (e, t, n, r, a, o, s) => {
		[t, n].forEach((t, n) => {
			let c = e.leaves[n];
			if (c === void 0 || t <= r + .5 || t >= a - .5) return;
			let l = Math.sign(c - o);
			l !== 0 && (i += s * l);
		});
	};
	l(e, a, o, s, c, r, 1), l(n, s, c, a, o, t, -1);
	for (let l of [0, 1]) {
		if (Math.abs((l === 0 ? a : o) - (l === 0 ? s : c)) > .5) continue;
		let u = e.leaves[l], d = n.leaves[l];
		if (u === void 0 || d === void 0) continue;
		let f = Math.sign(u - r), p = Math.sign(d - t);
		f !== 0 && p !== 0 && f !== p && (i += f);
	}
	return i;
}
function _a(e, t, n, r) {
	let i = 0;
	for (let a of e.stretches) for (let e of n.stretches) i += ga(a, t, e, r);
	return Math.sign(i);
}
function va(e) {
	let t = [...e];
	for (let e of [!1, !0]) {
		let n = [];
		for (let r of t) {
			if (r.upright !== e) continue;
			let t = /* @__PURE__ */ new Map();
			for (let e of r.stretches) if (e.trunkId > 0) {
				let n = t.get(e.trunkId);
				n || (n = [], t.set(e.trunkId, n)), n.push(e);
			} else n.push({
				stretches: [e],
				ids: /* @__PURE__ */ new Set([e.id]),
				line: r.fixed,
				lo: e.lo,
				hi: e.hi
			});
			for (let e of t.values()) {
				let t = Infinity, i = -Infinity, a = /* @__PURE__ */ new Set();
				for (let n of e) n.lo < t && (t = n.lo), n.hi > i && (i = n.hi), a.add(n.id);
				n.push({
					stretches: e,
					ids: a,
					line: r.fixed,
					lo: t,
					hi: i
				});
			}
		}
		let r = (e) => e.line + (e.stretches[0]?.offset ?? 0), i = (e, t) => {
			for (let n of e.ids) if (t.ids.has(n)) return !0;
			return !1;
		};
		for (let e = 0; e < fa; e++) {
			n.sort((e, t) => r(e) - r(t) || e.line - t.line || e.lo - t.lo);
			let e = n.map((e, t) => t), t = (t) => {
				let n = t;
				for (; e[n] !== n;) n = e[n];
				return e[t] = n, n;
			}, a = /* @__PURE__ */ new Set();
			if (n.forEach((o, s) => {
				for (let c = s + 1; c < n.length; c++) {
					let l = n[c], u = r(l) - r(o);
					if (u > Ri + .01) break;
					Math.min(o.hi, l.hi) - Math.max(o.lo, l.lo) > da && !i(o, l) && (e[t(c)] = t(s), o.line !== l.line && u < Ri - .01 && a.add(s));
				}
			}), a.size === 0) break;
			let o = new Set([...a].map(t)), s = /* @__PURE__ */ new Map();
			n.forEach((e, n) => {
				let r = t(n);
				if (!o.has(r)) return;
				let i = s.get(r);
				i ? i.push(n) : s.set(r, [n]);
			});
			for (let e of s.values()) {
				for (let t = 0; t < e.length; t++) {
					let t = !1;
					for (let i = 1; i < e.length; i++) {
						let a = e[i], o = n[a], s = -1;
						for (let t = i - 1; t >= 0; t--) {
							let i = n[e[t]];
							if (i.line === o.line) break;
							let a = _a(i, r(i), o, r(o));
							if (a < 0) break;
							a > 0 && (s = t);
						}
						s >= 0 && (e.splice(i, 1), e.splice(s, 0, a), t = !0);
					}
					if (!t) break;
				}
				let t = e.map((e) => r(n[e]));
				pa(t, e.slice(0, -1).map((r, i) => {
					let a = n[r], o = n[e[i + 1]];
					return a.line === o.line ? t[i + 1] - t[i] : Ri;
				})).forEach((t, r) => {
					let i = n[e[r]], a = t - i.line;
					for (let e of i.stretches) e.offset = a, e.shared = !0;
				});
			}
		}
	}
}
function ya(e, t, n) {
	let r = e.x === t.x, i = Math.sign(r ? t.y - e.y : t.x - e.x);
	if (n.groupBorder) return r ? {
		x: e.x,
		y: e.y + i * 2
	} : {
		x: e.x + i * 2,
		y: e.y
	};
	let a = Fr(n);
	if (r && i > 0) return {
		x: e.x,
		y: n.area.y + n.area.height + 2
	};
	let o = r ? e.x - a.x : e.y - a.y, s = n.station.width === n.station.height, c = (r ? n.station.height : n.station.width) / 2, l = (s ? Math.sqrt(Math.max(c * c - o * o, 0)) : c) + 2;
	return r ? {
		x: e.x,
		y: a.y + i * l
	} : {
		x: a.x + i * l,
		y: e.y
	};
}
function ba(e, t, n, r, i = [], a = []) {
	let o = new Map(n.map((e) => [e.id, [e.from, e.to]])), s = new Map(n.map((e) => [e.id, e])), { byRoute: c, byLine: l } = ea(e, s), u = 1, d = () => u++;
	for (let e of l.values()) ua(e, t, r, o, s, i, a, d);
	va(l.values());
	let f = /* @__PURE__ */ new Map();
	for (let [t, { corners: n }] of e) {
		let e = c.get(t) ?? [], i = s.get(t);
		if (!i || e.length === 0) continue;
		let a = n.map((t, r) => {
			let i = { ...t };
			for (let t of [e[r - 1], e[r]]) {
				if (!t) continue;
				let e = n[t.index], r = n[t.index + 1];
				e.x === r.x ? i.x = e.x + t.offset : i.y = e.y + t.offset;
			}
			return i;
		}), o = a.length - 1;
		a[0] = ya(a[0], a[1], r[i.from]), a[o] = ya(a[o], a[o - 1], r[i.to]), f.set(t, {
			points: a,
			shared: e.map((e) => e.shared)
		});
	}
	return f;
}
// src/scene/route.ts
function xa(e, t) {
	return t ? e.bundleTo ?? "in" : e.bundleFrom ?? (e.bothWays ? "in" : "out");
}
var Sa = 2, Ca = 250, wa = 250, Ta = 400, Ea = 40, Da = .05;
function Oa(e, t, n, r) {
	return e * Ca + t * wa + (n >= 3 ? Ta : 0) + n * Ea + r * Da;
}
function ka(e, t) {
	if (!e.style || e.style !== t.style || e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from) return 0;
	let n = xa(e, !1), r = xa(e, !0), i = xa(t, !1), a = xa(t, !0);
	return e.from === t.from && n !== "none" && n === i || e.to === t.to && r !== "none" && r === a ? 1 : e.from === t.to && n !== "none" && n === a || e.to === t.from && r !== "none" && r === i ? 2 : 0;
}
function Aa(e, t) {
	return ka(e, t) !== 0;
}
function ja(e, t, n, r, i) {
	let a = ka(e, t);
	return a === 1 && n === r || a === 2 && n === i;
}
function Ma(e, t) {
	return e.from !== t.from && e.from !== t.to && e.to !== t.from && e.to !== t.to;
}
function Na(e) {
	let t = 0;
	for (let n = 1; n + 1 < e.length; n++) {
		let r = e[n - 1], i = e[n], a = e[n + 1];
		i - r !== a - i && t++;
	}
	return t;
}
function Pa(e, t, n, r) {
	let { W: i, vertexRoutes: a } = t, o = new Int32Array(n.length), s = new Int32Array(n.length);
	for (let [t, c] of e) {
		let e = r.get(t) ?? -1;
		if (e < 0) continue;
		let l = n[e];
		o[e] = Na(c);
		for (let t = 1; t + 1 < c.length; t++) {
			let r = c[t], o = c[t + 1], u = a[r];
			if (!u) continue;
			let d = ei(c[t - 1], r, i), f = ei(r, o, i), p = d + 2 & 3, m = f === (p + 2 & 3);
			for (let r = 0; r < u.length; r++) {
				let o = u[r], h = o >> 4;
				if (h <= e) continue;
				let g = n[h];
				if (l.from === g.from && l.to === g.to || l.from === g.to && l.to === g.from) continue;
				let _ = (o >> 2 & 3) + 2 & 3, v = o & 3;
				ii(p, f, _, v) && Ma(l, g) && (s[e] = (s[e] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1), f !== _ && f !== v && (ja(l, g, p, _, v) || (p !== _ && p !== v ? m && v === (_ + 2 & 3) : ai(a, o, c, t, i, d, f)) && (s[e] = (s[e] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1));
			}
		}
	}
	return {
		turnsByEdge: o,
		crossingsByEdge: s
	};
}
var Fa = /* @__PURE__ */ new WeakMap();
function Ia(e) {
	return Fa.get(e);
}
function La(e, t, n) {
	let { xs: r, ys: i, W: a } = n, o = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let t = [];
		for (let e = 0; e < n.length; e++) {
			let o = n[e], s = n[e - 1], c = n[e + 1];
			(s === void 0 || c === void 0 || o - s !== c - o) && t.push([r[o % a], i[o / a | 0]]);
		}
		o.set(e, t);
	}
	return Fa.set(e, o), e;
}
function Ra(e, t, n, r, i, a) {
	let o = $r(e, t, n, r, !0), s = new Map(r.map((e, t) => [e.id, t])), c = new Li(o, e, r.map((e) => [e.from, e.to]), t.length, r.map((e) => ({
		...e.style ? { style: e.style } : {},
		...e.bothWays ? { bothWays: !0 } : {},
		...e.bundleFrom ? { bundleFrom: e.bundleFrom } : {},
		...e.bundleTo ? { bundleTo: e.bundleTo } : {}
	}))), { xIndex: l, yIndex: u, W: d, level: f, upright: p } = o, m = (e, t) => {
		let n = [];
		for (let r = 0; r < t.length; r++) {
			let [i, a] = t[r], o = l.get(i), s = u.get(a);
			if (o === void 0 || s === void 0) return;
			let c = s * d + o;
			if (r === 0) {
				n.push(c);
				continue;
			}
			let m = n[n.length - 1], h = m % d, g = m / d | 0;
			if (h !== o && g !== s) return;
			let _ = h === o ? Math.sign(s - g) * d : Math.sign(o - h);
			for (let t = m; t !== c; t += _) {
				let r = t + _, i = (Math.abs(_) === 1 ? f : p).block[Math.min(t, r)];
				if (i === -2 || i >= 0 && i !== e.from && i !== e.to) return;
				n.push(r);
			}
		}
		return n.length >= 2 ? n : void 0;
	}, h = /* @__PURE__ */ new Map(), g = [];
	for (let e of r) {
		let t = a.has(e.id) ? void 0 : i.get(e.id), n = t ? m(e, t) : void 0;
		if (!n) {
			g.push(e);
			continue;
		}
		let r = s.get(e.id) ?? -1;
		si(o, n, r), c.recordPorts(e, n, r), h.set(e.id, n);
	}
	let _ = (t) => {
		let n = Fr(e[t.from]), r = Fr(e[t.to]);
		return Math.abs(n.x - r.x) + Math.abs(n.y - r.y);
	};
	for (let e of g.sort((e, t) => _(e) - _(t))) {
		let t = c.find(e);
		if (!t) continue;
		let n = s.get(e.id) ?? -1;
		si(o, t, n), c.recordPorts(e, t, n), h.set(e.id, t);
	}
	return ba(Qi(h, o), $i(h, o.W), r, e, t, n);
}
function za(e, t, n, r) {
	let i = $r(e, t, n, r, !0), a = new Map(r.map((e, t) => [e.id, t])), o = new Li(i, e, r.map((e) => [e.from, e.to]), t.length, r.map((e) => ({
		...e.style ? { style: e.style } : {},
		...e.bothWays ? { bothWays: !0 } : {},
		...e.bundleFrom ? { bundleFrom: e.bundleFrom } : {},
		...e.bundleTo ? { bundleTo: e.bundleTo } : {}
	}))), s = (t) => {
		let n = Fr(e[t.from]), r = Fr(e[t.to]);
		return Math.abs(n.x - r.x) + Math.abs(n.y - r.y);
	}, c = r.length, l = i.W, u = i.H, d = l + 3 >> 2, f = u + 3 >> 2, p = Math.max(1, d * f + 31 >> 5), m = new Uint32Array(c * p), h = new Uint32Array(c * p), g = new Float64Array(c).fill(Infinity), _ = new Uint8Array(c).fill(1), v = (e, t, n) => {
		for (let r = 0; r < n.length; r++) {
			let i = n[r], a = i / l | 0, o = i - a * l, s = o >= 2 ? o - 2 >> 2 : 0, c = o + 2 < l ? o + 2 >> 2 : d - 1, p = a >= 2 ? a - 2 >> 2 : 0, m = a + 2 < u ? a + 2 >> 2 : f - 1;
			for (let n = p; n <= m; n++) {
				let r = n * d;
				for (let n = s; n <= c; n++) {
					let i = r + n;
					e[t + (i >> 5)] = e[t + (i >> 5)] | 1 << (i & 31);
				}
			}
		}
	}, y = /* @__PURE__ */ new Map();
	for (let e of [...r].sort((e, t) => s(e) - s(t))) {
		let t = a.get(e.id) ?? -1, n = t >= 0 ? o.find(e, m, t * p, d, p) : o.find(e);
		n && (si(i, n, t), o.recordPorts(e, n, t), y.set(e.id, n), t >= 0 && (g[t] = o.lastOptimalCost, v(h, t * p, n)));
	}
	let b = Pa(y, i, r, a), x = 0, S = new Int32Array(c).fill(-1), C = [], w = [], T = [], E = [], D = (e, t, n) => {
		for (let r = 0; r < p; r++) if ((e[t + r] & n[r]) !== 0) return !0;
		return !1;
	}, O = (e, t, n, r, i, a) => {
		for (let o = i; o < x; o++) {
			let i = T[o], s = E[o];
			if (i === n || i === r || s === n || s === r || D(e, t, a[o])) return !0;
		}
		return !1;
	}, k = (e, t, n, a) => {
		let { xs: o, ys: s, vertexRoutes: c, level: u, upright: d } = i, f = 0, p = 0, m = 0, h = 0, g = 0;
		for (let i = 0; i + 1 < n.length; i++) {
			let _ = n[i], v = n[i + 1], y = Math.abs(_ - v) === 1, b = Math.abs(y ? o[v % l] - o[_ % l] : s[v / l | 0] - s[_ / l | 0]), x = !1;
			if (a) {
				let n = Math.min(_, v), i = (y ? u : d).routes[n];
				if (i) for (let n = 0; n < i.length; n++) {
					let a = i[n];
					if (a !== t && Aa(e, r[a])) {
						x = !0;
						break;
					}
				}
			}
			if (x ? f += b : p += b, i > 0) {
				_ - n[i - 1] !== v - _ && g++;
				let a = c[_];
				if (a) {
					let o = ei(n[i - 1], _, l), s = ei(_, v, l), u = o + 2 & 3, d = s === o;
					for (let f = 0; f < a.length; f++) {
						let p = a[f], g = p >> 4;
						if (g === t) continue;
						let _ = r[g];
						if (e.from === _.from && e.to === _.to || e.from === _.to && e.to === _.from) continue;
						let v = (p >> 2 & 3) + 2 & 3, y = p & 3;
						ii(u, s, v, y) && Ma(e, _) && m++, s !== v && s !== y && (ja(e, _, u, v, y) || (u !== v && u !== y ? d && y === (v + 2 & 3) : ai(c, p, n, i, l, o, s)) && (Ma(e, _) ? m++ : h++));
					}
				}
			}
		}
		return {
			sharedLen: f,
			unsharedLen: p,
			unrelCross: m,
			sharedCross: h,
			turns: g
		};
	};
	for (let e = 0; e < Sa; e++) {
		let t = e === 1, n = r.map((e, t) => ({
			edge: e,
			idx: t,
			turns: b.turnsByEdge[t] ?? 0,
			crosses: b.crossingsByEdge[t] ?? 0
		})).filter(({ edge: e, turns: n, crosses: r }) => y.has(e.id) && (t ? r > 0 : n >= 3 || r > 0)).sort((e, t) => {
			let n = (e.turns >= 3 ? 1e3 : 0) + e.crosses * 300 + e.turns * 40 + s(e.edge);
			return (t.turns >= 3 ? 1e3 : 0) + t.crosses * 300 + t.turns * 40 + s(t.edge) - n || e.idx - t.idx;
		});
		if (n.length === 0) break;
		let c = 0, l = !1;
		for (let { edge: e, idx: r } of n) {
			let n = y.get(e.id);
			if (!n) continue;
			let a = S[r];
			if (a === x) continue;
			let s = r * p, u = e.from, f = e.to;
			if (a >= 0 && !O(t ? h : m, s, u, f, a, C)) {
				S[r] = x;
				continue;
			}
			let b = k(e, r, n, !1), D = b.unrelCross * Ca + b.sharedCross * wa, A = b.turns <= 2 && D <= 440 ? 2 : 255, j = _[r] === 1 && !O(m, s, u, f, Math.max(a, 0), w);
			ci(i, n, r), o.removePorts(e, n, r);
			let M = o.reroute(e, n, g[r], j, t ? void 0 : m, s, d, p, t, 1, A, void 0, vi);
			if (M.skipped) {
				si(i, n, r), o.recordPorts(e, n, r), S[r] = x;
				continue;
			}
			let N = M.path, P = N !== void 0 && (N.length !== n.length || N.some((e, t) => e !== n[t])), F = n;
			if (P) {
				let t = k(e, r, N, !1), n = Oa(b.unrelCross, b.sharedCross, b.turns, b.unsharedLen), i = Oa(t.unrelCross, t.sharedCross, t.turns, t.unsharedLen), a = t.unrelCross === b.unrelCross && t.sharedCross === b.sharedCross && t.turns <= b.turns && t.unsharedLen <= b.unsharedLen + 1e-6 && o.lastOptimalCost < M.oldCost - 1e-6;
				t.unrelCross <= b.unrelCross && (t.unrelCross < b.unrelCross || t.sharedCross <= b.sharedCross) && (i < n - 1e-6 || a) && (F = N, (t.unrelCross < b.unrelCross || t.sharedCross < b.sharedCross) && (l = !0));
			}
			if (si(i, F, r), o.recordPorts(e, F, r), y.set(e.id, F), A === 255 ? (g[r] = N ? o.lastOptimalCost : M.oldCost, _[r] = 1) : _[r] = 0, F !== n) {
				let e = new Uint32Array(p);
				v(e, 0, n);
				let t = new Uint32Array(e);
				v(t, 0, F), w.push(e), C.push(t), T.push(u), E.push(f), h.fill(0, s, s + p), v(h, s, F), x++, c++;
			}
			S[r] = x;
		}
		if (c === 0 || (b = Pa(y, i, r, a), !t && !l)) break;
	}
	let A = Array.from({ length: c }, () => []);
	for (let e = 0; e < c; e++) {
		let t = r[e];
		if (t.style) for (let n = e + 1; n < c; n++) Aa(t, r[n]) && (A[e]?.push(n), A[n]?.push(e));
	}
	let j = (e, t, n) => k(e, t, n, !0), M = (e) => {
		let { xs: t, ys: n } = i, r = Infinity, a = -Infinity, o = Infinity, s = -Infinity, c = [], u = [], d = -1, f = 0, p = 0, m = 0, h = () => {
			d === 0 && m - p >= 16 ? c.push([
				f,
				p,
				m
			]) : d === 1 && m - p >= 16 && u.push([
				f,
				p,
				m
			]), d = -1;
		}, g = 0, _ = 0;
		for (let i = 0; i < e.length; i++) {
			let c = e[i], u = t[c % l], v = n[c / l | 0];
			if (u < r && (r = u), u > a && (a = u), v < o && (o = v), v > s && (s = v), i > 0) {
				let e = v === _ ? 0 : 1, t = e === 0 ? v : u, n = e === 0 ? g : _, r = e === 0 ? u : v, i = Math.min(n, r), a = Math.max(n, r);
				d === e && f === t && i <= m + 1e-6 && a >= p - 1e-6 ? (i < p && (p = i), a > m && (m = a)) : (h(), d = e, f = t, p = i, m = a);
			}
			g = u, _ = v;
		}
		return h(), {
			minX: r,
			maxX: a,
			minY: o,
			maxY: s,
			hSegs: c,
			vSegs: u
		};
	}, N = (e, t, n, r) => {
		let i = n - t;
		if (i < 16) return !1;
		for (let a = 0; a < r.length; a++) {
			let o = r[a];
			if (o[0] !== e) continue;
			let s = Math.max(t, o[1]), c = Math.min(n, o[2]);
			if (c > s && (i -= c - s, i < 16)) return !1;
		}
		return i >= 16;
	}, P = Array(c), F = [];
	for (let e = 0; e < c; e++) {
		let t = r[e];
		if ((A[e]?.length ?? 0) > 0) {
			let n = y.get(t.id);
			n && (P[e] = M(n), F.push({
				edge: t,
				idx: e
			}));
		}
	}
	let ee = (e, t) => {
		let n = A[e];
		if (!n) return !1;
		let r = t.minX - 140, i = t.maxX + 140, a = t.minY - 140, o = t.maxY + 140;
		for (let e = 0; e < n.length; e++) {
			let s = P[n[e]];
			if (s && !(s.maxX < r || s.minX > i || s.maxY < a || s.minY > o)) {
				for (let e = 0; e < s.hSegs.length; e++) {
					let [n, r, i] = s.hSegs[e];
					if (n < a || n > o) continue;
					let c = Math.max(t.minX, r), l = Math.min(t.maxX, i);
					if (N(n, c, l, t.hSegs)) return !0;
				}
				for (let e = 0; e < s.vSegs.length; e++) {
					let [n, a, o] = s.vSegs[e];
					if (n < r || n > i) continue;
					let c = Math.max(t.minY, a), l = Math.min(t.maxY, o);
					if (N(n, c, l, t.vSegs)) return !0;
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
	}, ne = (e, t) => {
		let n = 0, r = e.length - 1;
		for (; n < r;) {
			let i = n + r + 1 >> 1;
			e[i] > t ? r = i - 1 : n = i;
		}
		return n + 1 < e.length && e[n] < t ? n + 1 : n;
	};
	if (F.length > 0) {
		F.sort((e, t) => s(e.edge) - s(t.edge) || e.idx - t.idx);
		for (let { edge: t, idx: n } of F) {
			let r = y.get(t.id), a = P[n];
			if (!r || !a) continue;
			let s = j(t, n, r), c = s.sharedLen + s.unsharedLen;
			if (s.unsharedLen < Math.max(24, c * .12)) continue;
			let l = Na(r);
			if (l === 0 && s.unrelCross === 0 && s.sharedCross === 0 || !ee(n, a)) continue;
			let u = s.unrelCross > 0 || s.sharedCross > 0, d = s.unrelCross > 0 || s.sharedCross >= 3, f = u ? Math.max(l, d ? 3 : 2) : l, p = e[t.from].station, m = e[t.to].station, h = [
				te(i.xs, Math.min(a.minX - 140, p.x, m.x)),
				ne(i.xs, Math.max(a.maxX + 140, p.x + p.width, m.x + m.width)),
				te(i.ys, Math.min(a.minY - 140, p.y, m.y)),
				ne(i.ys, Math.max(a.maxY + 140, p.y + p.height, m.y + m.height))
			];
			ci(i, r, n), o.removePorts(t, r, n);
			let _ = o.reroute(t, r, g[n], !1, void 0, 0, 0, 0, !0, .62, f, h, vi), v = r;
			if (!_.skipped && _.path) {
				let e = Na(_.path), r = j(t, n, _.path), i = r.sharedLen + r.unsharedLen, a = r.sharedLen > s.sharedLen + 1, o = r.unrelCross < s.unrelCross || r.unrelCross === s.unrelCross && r.sharedCross < s.sharedCross, u = o ? (r.unrelCross < s.unrelCross || s.sharedCross - r.sharedCross >= 3) && r.sharedLen > s.sharedLen + 100 && r.sharedLen >= i * .45 ? Math.max(l, 3) : r.sharedLen > s.sharedLen + 1 ? Math.max(l, 2) : l : l;
				(a || o) && r.unrelCross <= s.unrelCross && r.sharedCross <= s.sharedCross && e <= u && i <= c * 1.25 + 100 && (v = _.path);
			}
			si(i, v, n), o.recordPorts(t, v, n), y.set(t.id, v), v !== r && (P[n] = M(v));
		}
	}
	return La(ba(Qi(y, i), $i(y, i.W), r, e, t, n), y, i);
}
// src/scene/text.ts
var Ba = 11.5, Va = (e) => e === " " || e === "\n" || p(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function Ha(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var Ua = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), Wa = 12, Ga = /^[([{（「『【〈《〔]+$/, Ka = /^(.+?)([([{（「『【〈《〔]+)$/, qa = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, Ja = (e) => e === " " || e === "\n";
function Ya(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !Ja(r) && !Ga.test(t)) {
			let e = Ka.exec(t);
			if (e?.[1] && e[2]) return [e[1], e[2]];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !Ja(t) && !Ja(e) && qa.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) Ga.test(e) ? i += e : i ? (Ja(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
function Xa(e, t, n, r = "normal", i = d) {
	if (i(e, t, r) <= n) return e;
	let a = "";
	for (let o of e) {
		if (i(`${a + o}…`, t, r) > n) break;
		a += o;
	}
	return `${r === "mono" ? a : a.trimEnd()}…`;
}
function Za(e, t, n, r = 3, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return [];
	let s = [], c = "", l, u = 0, f = 0, p = "", m = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = Ha(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && f === 1 && !Ua.has(p);
			(l === "other" || u >= Wa || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && m(), c += e, u++, f = r === "hiragana" ? l === "hiragana" ? f + 1 : l === "kanji" ? 1 : 2 : 0, p = e, l = r;
		} else Va(e) ? (m(), s.push(e), l = void 0) : (l !== "other" && m(), c += e, l = "other");
	}
	m();
	let h = Ya(s), g = [], _ = "";
	for (let e = 0; e < h.length; e++) {
		let o = h[e] ?? "";
		if (!_ && o === " ") continue;
		let s = _ + o;
		if (o === "\n" || _ && a(s, t, i) > n) {
			if (g.length + 1 >= r) {
				let r = (_ + h.slice(e).join("")).trim().replace(/\n/g, " ");
				return g.push(Xa(r, t, n, i, a)), g;
			}
			g.push(Xa(_.trimEnd(), t, n, i, a)), _ = o === " " || o === "\n" ? "" : o;
		} else _ = s;
	}
	return _.trim() && g.push(Xa(_.trim(), t, n, i, a)), g;
}
function Qa(e, t, n, r, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return !1;
	if (r <= 1 && !o.includes("\n")) return Xa(o, t, n, i, a) !== o;
	if (!o.includes("\n") && a(o, t, i) <= n) return !1;
	let s = Za(o, t, n, r, i, a).join(""), c = o.replace(/\s+/g, "");
	return s.replace(/\s+/g, "") !== c;
}
// src/scene/paint.ts
var $a = {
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
}, eo = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function to(e, t = !1) {
	return Math.max(40, e - eo.inset - (t ? eo.iconOffset : 0) - eo.endGap);
}
$a.borderStrong;
// src/scene/rails.ts
var no = 20, ro = 12, io = 96;
function ao(e) {
	let t = gn(e.rect, e.icon), n = Math.max(t.width + 24, io), r = t.y - ro;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
function oo(e) {
	let t = Sr(lr(e, 0), .5);
	return {
		x: t.x,
		y: t.y - no,
		anchor: "middle"
	};
}
var so = 10;
function co(e, t, n, r) {
	let i = [];
	for (let a of e) {
		let e = t[n.get(a) ?? -1], o = e ? void 0 : r.get(a), s = e ? gn(e.rect, e.icon) : o;
		if (!s) continue;
		let c = lr(s, 0), l = Array.from({ length: 25 }, (e, t) => Sr(c, t / 24)), u = l.map((e) => e.x), d = l.map((e) => e.y), f = Math.max(Math.min(...u) - so, s.x + s.width / 2 + 1), p = Math.min(...d) - so, m = Math.max(...u) + so, h = Math.min(Math.max(...d) + so, s.y + s.height / 2 - 1);
		if (o) {
			let e = o.x + o.width;
			o.y > p && m > f && i.push({
				x: f,
				y: p,
				width: m - f,
				height: o.y - p
			}), m > e && h > o.y && i.push({
				x: e,
				y: o.y,
				width: m - e,
				height: h - o.y
			});
		} else i.push({
			x: f,
			y: p,
			width: m - f,
			height: h - p
		});
	}
	return i;
}
var lo = /* @__PURE__ */ new Map();
function uo(e) {
	let t = Za(e.label, 14, e.rect.width, 2, "bold"), n = 0;
	for (let e = 0; e < t.length; e++) {
		let r = d(t[e], 14, "bold");
		r > n && (n = r);
	}
	return {
		labelW: n,
		subW: e.sub ? d(e.sub, Ba) : 0,
		wrapped: t.length > 1
	};
}
function fo(e, t = ao(e)) {
	let n = gn(e.rect, e.icon), r = n.y + n.height, i = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, a = lo.get(i);
	if (a === void 0) {
		let { labelW: t, subW: n } = uo(e);
		a = Math.max(t + 8, n > 0 ? n + 8 : 0), lo.size > 4096 && lo.clear(), lo.set(i, a);
	}
	let o = Math.min(e.rect.width, Math.max(t.width, a));
	return {
		x: n.x + n.width / 2 - o / 2,
		y: r,
		width: o,
		height: t.y + t.height - r
	};
}
function po(e) {
	let t = gn(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = uo(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function mo(e) {
	let t = gn(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, po(e)];
}
function ho(e, t) {
	let n = e.icon ? gn(e.rect, e.icon) : e.rect, r = t.icon ? gn(t.rect, t.icon) : t.rect, i = {
		x: n.x + n.width / 2,
		y: n.y + n.height / 2
	}, a = {
		x: r.x + r.width / 2,
		y: r.y + r.height / 2
	}, o = a.x - i.x, s = a.y - i.y, c = Math.hypot(o, s) || 1, l = (e, t) => {
		if (!t) return e.width / 2 + 2;
		let n = Math.abs(o) > 1e-6 ? e.width / 2 / Math.abs(o / c) : Infinity, r = Math.abs(s) > 1e-6 ? e.height / 2 / Math.abs(s / c) : Infinity;
		return Math.min(n, r) + 2;
	}, u = (e, t) => ({
		x: e.x + o / c * t,
		y: e.y + s / c * t
	});
	return { points: [u(i, l(n, !e.icon)), u(a, -l(r, !t.icon))] };
}
function go(e, t, n = !1) {
	let r = n ? eo.iconOffset : 0, i = to(t.width, n), a = Za(e, eo.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => d(e, eo.size))) : Math.min(d(e, eo.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + eo.inset - 4,
		y: t.y + eo.baseline - eo.size - 2,
		width: c + 8,
		height: eo.size + 10 + (o - 1) * eo.lineHeight
	};
}
function _o(e, t) {
	return e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [go(e.label, n, !!e.icon)] : [];
	});
}
var vo = 25, yo = 8;
function bo(e, t) {
	let n = gn(e.rect, e.icon);
	return {
		x: t.x,
		y: n.y - vo - yo,
		width: t.width,
		height: 28
	};
}
function xo(e, t) {
	let r = d(Xa(e, n, 188), n);
	return {
		x: (t.anchor === "middle" ? t.x - r / 2 : t.anchor === "start" ? t.x : t.x - r) - 2,
		y: t.y - n,
		width: r + 4,
		height: n * 1.3
	};
}
var So = 7, Co = 30, wo = 15, To = 20, Eo = 28, Do = 2, Oo = 6, ko = 220, Ao = 160, jo = 60, Mo = 4, No = [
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
function Po(e, t, r, i = [], a = []) {
	let o = r.flatMap((e) => e.points.slice(0, -1).flatMap((t, n) => {
		let r = e.points[n + 1];
		return r ? [{
			rail: e,
			a: t,
			b: r
		}] : [];
	})), s = a.map((e) => ({
		x: e.x - wo,
		y: e.y - wo,
		width: 30,
		height: 30
	})), c = (e) => {
		let t = 0;
		for (let n = 0; n + 1 < e.points.length; n++) {
			let r = e.points[n], i = e.points[n + 1];
			t += Math.hypot(i.x - r.x, i.y - r.y);
		}
		return t;
	}, l = e.flatMap((e, t) => e ? [{
		i: t,
		len: c(e.rail)
	}] : []).sort((e, t) => e.len - t.len || e.i - t.i).map((e) => e.i), u = [], f = n * 1.2, p = Array(e.length).fill(void 0);
	for (let r of l) {
		let a = e[r];
		if (!a) continue;
		let c = d(Xa(a.label, n, 188), n), l = a.rail.points.slice(0, -1).flatMap((e, t) => {
			let n = a.rail.points[t + 1];
			if (!n) return [];
			let r = Math.hypot(n.x - e.x, n.y - e.y), i = r >= c + 16, o = !!a.shared[t], s = !o && i, l = o && i;
			return [{
				p: e,
				q: n,
				length: r,
				fitsUnshared: s,
				fitsShared: l,
				fitCost: s ? 0 : l ? 2 : 4
			}];
		}).sort((e, t) => Number(t.fitsUnshared) - Number(e.fitsUnshared) || Number(t.fitsShared) - Number(e.fitsShared) || t.length - e.length), m, h = (e, r, l, d, f, p) => {
			let h = {
				x: r - 2,
				y: e.y - n,
				width: c + 4,
				height: n * 1.3
			}, g = Er(h, Do), _ = h.x + h.width, v = h.y + h.height, y = h.x + h.width / 2, b = h.y + h.height / 2, { x, y: S } = d.p, C = b < S, w = y < x, T = f ? Math.max(0, C ? S - v : h.y - S) : Math.max(0, w ? x - _ : h.x - x), E = Math.min(S, b), D = Math.max(S, b), O = Math.min(x, y), k = Math.max(x, y), A = l;
			for (let e of t) vn(h, e) && (A += 300);
			for (let e of u) vn(h, e) && (A += 200);
			for (let e of s) vn(h, e) && (A += 60);
			let j = (e, t, n, r, i, a) => {
				if (e > t + .5 && e < n - .5) A += ko;
				else if (r ? e <= i : e >= a) {
					let t = r ? i - e : e - a;
					t < T ? A += Ao : t <= T + Mo && (A += jo);
				}
			};
			for (let e of o) e.rail === a.rail ? Dr(e.a, e.b, h) && (A += 15) : (Dr(e.a, e.b, h) ? A += 120 : Dr(e.a, e.b, g) && (A += 30), f && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > h.x && Math.min(e.a.x, e.b.x) < _ ? j(e.a.y, E, D, C, h.y, v) : p && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > h.y && Math.min(e.a.y, e.b.y) < v && j(e.a.x, O, k, w, h.x, _));
			for (let e of i) Dr(e.a, e.b, h) ? A += 65 : Dr(e.a, e.b, g) && (A += 15);
			(!m || A < m.cost) && (m = {
				spot: e,
				box: h,
				cost: A
			});
		};
		for (let e of l) {
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = No.map((t) => ({
				x: e.p.x + (e.q.x - e.p.x) * t,
				y: e.p.y + (e.q.y - e.p.y) * t,
				extraCost: 0,
				isMid: t === .5
			}));
			if (n || r) {
				let t = n ? e.p.y : e.p.x, r = n ? Math.min(e.p.x, e.q.x) : Math.min(e.p.y, e.q.y), s = n ? Math.max(e.p.x, e.q.x) : Math.max(e.p.y, e.q.y), u = (n ? c : f) / 2, d = n ? t - 36 : t - c - 24, p = n ? t + 36 : t + c + 24, m = /* @__PURE__ */ new Set(), h = (e) => {
					if (e < r + 4 || e > s - 4) return;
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
					if (Math.abs(i - a) >= .5 || i <= r || i >= s) return;
					let o = n ? e.y : e.x, c = n ? t.y : t.x;
					Math.max(o, c) < d || Math.min(o, c) > p || (g.push(i), h(i - Oo - u), h(i + Oo + u));
				};
				for (let e of o) e.rail !== a.rail && _(e.a, e.b);
				for (let e of i) _(e.a, e.b);
				if (g.length > 0) {
					let e = [
						r,
						...g.sort((e, t) => e - t),
						s
					];
					for (let t = 0; t + 1 < e.length; t++) h((e[t] + e[t + 1]) / 2);
				}
				h(r + u + Oo), h(s - u - Oo);
			}
			let u = (t, i, a) => h(t, i, a, e, n, r);
			for (let { x: n, y: r, extraCost: i, isMid: a } of l) {
				for (let a of [
					So,
					13,
					19
				]) {
					let o = e.fitCost + i + (a === So ? 0 : a === 13 ? 1 : 2);
					if (t) u({
						x: n,
						y: r - a,
						anchor: "middle"
					}, n - c / 2, o), u({
						x: n,
						y: r + a + f * .8,
						anchor: "middle"
					}, n - c / 2, o);
					else {
						let e = r + f * .3;
						u({
							x: n + a,
							y: e,
							anchor: "start"
						}, n + a, o), u({
							x: n - a,
							y: e,
							anchor: "end"
						}, n - a - c, o);
					}
				}
				if (t && u({
					x: n,
					y: r - Co,
					anchor: "middle"
				}, n - c / 2, e.fitCost + i + 8), t && a && s.length > 0) {
					let t = Math.max(e.fitCost, 2);
					u({
						x: n,
						y: r - To,
						anchor: "middle"
					}, n - c / 2, t), u({
						x: n,
						y: r + Eo,
						anchor: "middle"
					}, n - c / 2, t);
				}
				if (m?.cost === 0) break;
			}
			if (m?.cost === 0) break;
		}
		m && (u.push(m.box), p[r] = m.spot);
	}
	return p;
}
var Fo;
function Io(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function Lo(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${Io(e.station)}|${Io(e.area)}|${Io(e.labelArea)}|${+!!e.hasLoop}|${Io(e.badge)}|${Io(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${Io(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(Io),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.bundleFrom ?? ""}:${e.bundleTo ?? ""}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function Ro(...e) {
	let [t, n, r, i] = e, a = Lo(t, n, r, i);
	return Fo?.key !== a && (Fo = {
		key: a,
		found: za(...e)
	}), Fo.found;
}
function zo(e, t, n, r) {
	let i = new Map(n.map((e, t) => [e.id, t])), a = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [{
			id: e.id,
			rect: n
		}] : [];
	}), o = new Map(a.map((e, t) => [e.id, t])), s = new Map(a.map((e) => [e.id, e.rect])), c = At(e.groups), l = At(e.nodes), u = [];
	for (let e of r) for (let t of [e.from, e.to]) {
		if (i.has(t)) continue;
		let e = s.get(t);
		e && (i.set(t, n.length + u.length), u.push({
			id: t,
			rect: e
		}));
	}
	let d = (e) => s.has(e) ? Pt(c, c.get(e)).flatMap((e) => o.get(e) ?? []) : Pt(c, l.get(e)).flatMap((e) => o.get(e) ?? []), f = /* @__PURE__ */ new Map(), p = (e, t, n) => {
		let r = f.get(e);
		r || (r = /* @__PURE__ */ new Map(), f.set(e, r)), r.set(t, (r.get(t) ?? 0) | (n ? 2 : 1));
	};
	for (let e of r) {
		let t = It(e.from, e.to);
		p(t, e.from, e.direction === "bidirectional"), p(t, e.to, !0);
	}
	let m = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of Bt(t, m)) {
		let t = It(e.from, e.to);
		p(t, e.from, e.direction === "bidirectional"), p(t, e.to, !0);
	}
	let h = [], g = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = i.get(e.from), r = i.get(e.to);
		if (n === void 0 || r === void 0) return;
		let a = `c${t}`, o = It(e.from, e.to), s = f.get(o), c = s?.get(e.from) === 3, l = s?.get(e.to) === 3, u = d(e.from), p = d(e.to), m = new Set(p), _ = u.find((e) => m.has(e)), v = _ === void 0 ? /* @__PURE__ */ new Set([...u, ...p]) : /* @__PURE__ */ new Set([...u.slice(0, u.indexOf(_) + 1), ...p.slice(0, p.indexOf(_) + 1)]);
		h.push({
			id: a,
			from: n,
			to: r,
			home: v,
			contained: _ !== void 0,
			bothWays: e.direction === "bidirectional",
			style: e.style,
			...c ? { bundleFrom: "none" } : {},
			...l ? { bundleTo: "none" } : {}
		}), g.set(o, {
			conn: e,
			id: a
		});
	});
	let _ = _o(e, t), v = n.map(ao), y = Vt(e), b = co(y, n, i, s), x = [];
	for (let t of y) {
		let r = n[i.get(t) ?? -1], a = r ? gn(r.rect, r.icon) : s.get(t);
		if (!a) continue;
		let o;
		for (let n of e.steps) for (let e of n.statics) e.from === t && e.to === t && e.label && (!o || e.label.length > o.length) && (o = e.label);
		o && x.push(xo(o, oo(a)));
	}
	let S = new Map(e.nodes.map((e) => [e.id, e])), C = [...n.map((e, n) => {
		let r = v[n], i = gn(e.rect, e.icon), a, o = S.get(e.id);
		if (o?.mount === "border" && o.parentId) {
			let e = t.groups[o.parentId];
			if (e) {
				let t = i.x + i.width / 2, n = i.y + i.height / 2;
				Math.abs(t - e.x) <= 1.5 || Math.abs(t - (e.x + e.width)) <= 1.5 ? a = "x" : (Math.abs(n - e.y) <= 1.5 || Math.abs(n - (e.y + e.height)) <= 1.5) && (a = "y");
			}
		}
		return {
			station: i,
			area: r,
			labelArea: fo(e, r),
			hasLoop: y.has(e.id),
			badge: bo(e, r),
			...a ? { mountedAxis: a } : {}
		};
	}), ...u.map((e) => ({
		station: e.rect,
		area: e.rect,
		badge: e.rect,
		groupBorder: e.rect,
		...y.has(e.id) ? { hasLoop: !0 } : {}
	}))], w = a.map((e) => ({
		rect: e.rect,
		depth: Pt(c, c.get(e.id)).length
	})), T = [
		..._,
		...b,
		...x
	], E;
	if (Vo) {
		let e = /* @__PURE__ */ new Set();
		for (let t of Vo) {
			let n = i.get(t);
			n !== void 0 && e.add(n);
		}
		let t = new Set(h.filter((t) => e.has(t.from) || e.has(t.to)).map((e) => e.id));
		E = Ra(C, w, T, h, (Fo ? Ia(Fo.found) : void 0) ?? /* @__PURE__ */ new Map(), t);
	} else E = Ro(C, w, T, h);
	let D = new Map([...n.map((e) => [e.id, e]), ...u.map((e) => [e.id, {
		id: e.id,
		rect: e.rect
	}])]), O = /* @__PURE__ */ new Map();
	for (let [e, { conn: t, id: n }] of g) {
		let r = E.get(n);
		if (r) O.set(e, {
			canonFrom: t.from,
			canonTo: t.to,
			route: { points: r.points },
			shared: r.shared
		});
		else {
			let n = D.get(t.from), r = D.get(t.to);
			n && r && O.set(e, {
				canonFrom: t.from,
				canonTo: t.to,
				route: ho(n, r),
				shared: []
			});
		}
	}
	let k = a.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
	});
	return {
		rails: O,
		solidWalls: [
			...n.flatMap(mo),
			..._,
			...x,
			...b
		],
		groupBorders: k,
		groupRects: s,
		loopNodes: y
	};
}
var Bo, Vo;
function Ho(e, t) {
	let n = Vo;
	Vo = new Set(e);
	try {
		return t();
	} finally {
		Vo = n;
	}
}
function Uo() {
	return {
		routed: Bo,
		found: Fo
	};
}
function Wo(e) {
	Bo = e.routed, Fo = e.found;
}
function Go(e, t, n, r) {
	let i = r ?? zt(e);
	if (Vo) return zo(e, t, n, i);
	let a = [];
	a.push(`N${n.length}`);
	for (let e = 0; e < n.length; e++) {
		let t = n[e];
		a.push(`${t.id}\x1f${t.icon}\x1f${t.label}\x1f${t.sub ?? ""}\x1f${t.rect.x},${t.rect.y},${t.rect.width},${t.rect.height}`);
	}
	a.push(`D${e.nodes.length}`);
	for (let t = 0; t < e.nodes.length; t++) {
		let n = e.nodes[t];
		a.push(`${n.parentId ?? ""}\x1f${n.mount ?? ""}`);
	}
	a.push(`G${e.groups.length}`);
	for (let n = 0; n < e.groups.length; n++) {
		let r = e.groups[n];
		a.push(`${r.id}\x1f${r.parentId ?? ""}\x1f${r.label}\x1f${Io(t.groups[r.id])}`);
	}
	a.push(`C${i.length}`);
	for (let e = 0; e < i.length; e++) {
		let t = i[e];
		a.push(`${t.from}\x1f${t.to}\x1f${t.direction}\x1f${t.style}`);
	}
	a.push(`S${e.steps.length}`);
	for (let t = 0; t < e.steps.length; t++) {
		let n = e.steps[t].statics;
		for (let e = 0; e < n.length; e++) {
			let r = n[e];
			a.push(`${t}:${r.from}\x1f${r.to}\x1f${r.label ?? ""}`);
		}
	}
	let o = a.join("");
	return Bo?.key !== o && (Bo = {
		key: o,
		routed: zo(e, t, n, i)
	}), Bo.routed;
}
var Ko = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = Go(e, t, n, r);
	}
	railOf(e, t) {
		if (e.id === t.id) return lr(e.icon ? gn(e.rect, e.icon) : e.rect, 0);
		let n = this.#e.rails.get(It(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : br(n.route) : ho(e, t);
	}
	attachLabels(e, t, n = []) {
		if (!e.some((e) => e.label)) return;
		let r = new Map(t.map((e) => [e.id, e])), i = [], a = Po(e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = r.get(e.from), n = t ? gn(t.rect, t.icon) : this.#e.groupRects.get(e.from);
					n && (e.labelAt = oo(n));
				}
				return;
			}
			if (!("points" in e.path) || (i.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(It(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
			return {
				label: e.label,
				rail: e.path,
				shared: n
			};
		}), this.#e.solidWalls, i, this.#e.groupBorders, n);
		e.forEach((e, t) => {
			let n = a[t];
			n && (e.labelAt = n);
		});
	}
};
// src/scene/layoutRouter.ts
function qo(e, t, n) {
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
	let o = zt(e), s = new Ko(e, t, r, o), c = Uo(), l = (e) => {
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
	let d;
	if (n) {
		let e = new Set(n.map(([e, t]) => `${e} > ${t}`));
		d = 0;
		for (let t of u) {
			if (!("points" in t.path)) continue;
			let n = e.has(`${t.from} > ${t.to}`);
			if (!n && !e.has(`${t.to} > ${t.from}`)) continue;
			let r = n ? t.path.points : [...t.path.points].reverse();
			for (let e = 1; e < r.length; e++) {
				let t = r[e - 1], n = r[e];
				t && n && (d += Math.max(0, t.x - n.x) + Math.max(0, t.y - n.y));
			}
		}
	}
	return {
		...Zt(u),
		...d === void 0 ? {} : { flowAgainst: d },
		pin: () => Wo(c)
	};
}
function Jo(e, t, n, r) {
	let { pin: i, ...a } = Ho(n, () => qo(e, t, r));
	return a;
}
Ut(qo), Kt(Jo);
// src/skill/lines.ts
var Yo = (e) => e.replace(/\p{Cc}+/gu, (e) => /^\t+$/.test(e) ? e : " "), Xo = (e) => e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", Zo = 1, Qo = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function $o(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
function es(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function ts(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${$o(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var ns = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], rs = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, is = (e, t) => rs(e.y, e.height, t.y, t.height), as = (e, t) => rs(e.x, e.width, t.x, t.width);
function os(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => is(n, e.rect)), o = r.filter((e) => as(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + Zo), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - Zo), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + Zo), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - Zo), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${ts(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${ns(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${ts(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${ns(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function ss(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			x: Math.round(n.x),
			y: Math.round(n.y)
		}] : [];
	}), i = es(r.map((e) => e.x)), a = es(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${Qo(i.length, "column")} x ${Qo(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function cs(e) {
	if (!tn(e)) return [];
	let t = cn(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function ls(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), r = n[0];
	if (!r || n.length !== e.members.length || n.some((e, t) => n.some((n, r) => t < r && vn(e, n)))) return "unaligned";
	let i = (e, t) => Math.abs(e - t) <= Zo;
	return n.every((e) => i(e.y, r.y) && i(e.height, r.height)) ? "aligned row" : n.every((e) => i(e.x, r.x) && i(e.width, r.width)) ? "aligned column" : "unaligned";
}
function us(e, t) {
	let n = cs(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = ls(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function ds(e) {
	if (e.nodes.length === 0) return [];
	let t = nr(e), n = [], r = jt(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []), o = {
		xs: es(a.map((e) => e.x)),
		ys: es(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = ss(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${Qo(o.xs.length, "column")} x ${Qo(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = At(e.groups), s = (t) => e.nodes.filter((e) => Pt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? ss(r, t.nodes, o) : void 0, c = `zone ${i(e)} (${e.id})`;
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
			let t = os(e, c);
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${t ? `: ${t}` : ""}`);
		}
		for (let t of c) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let o of e.groups) {
					if (o.id === t.zone.id || !Pt(a, o.id).includes(t.zone.id)) continue;
					let c = s(o.id).flatMap((e) => r.columnOf.get(e.id) ?? []), l = s(o.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (c.length === 0) continue;
					let u = e.groups.find((e) => e.id === o.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${$o(c, "column")}, ${$o(l, "row")}`);
				}
			}
		}
	}
	let s = Nt(e), c = Mt(e.groups), l = (t) => {
		let n = s.get(t) ?? c.get(t), r = n === void 0 ? void 0 : e.groups.find((e) => e.id === n);
		return r ? i(r) : void 0;
	};
	for (let r of zt(e)) {
		let [e] = qn([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let i = Math.round(e.bx - e.ax), a = Math.round(e.by - e.ay), o = i > 0 ? "right" : "left", s = Math.abs(a) < Zo ? `${o}, level` : Math.abs(i) < Zo ? `straight ${a > 0 ? "down" : "up"}` : `${a > 0 ? "down" : "up"} and ${o}`, [c, u] = [l(r.from), l(r.to)], d = c === u ? "" : c && u ? `, from ${c} into ${u}` : u ? `, into ${u}` : `, out of ${c}`;
		n.push(`${r.from} ${Xo(r)} ${r.to}: ${s}${d}`);
	}
	return n.push(...us(e, t)), n;
}
// src/skill/layoutReport.ts
var fs = 4, ps = 1.5, ms = 3, hs = 10, gs = (e) => new Set(e.map(Math.round)).size, _s = (e) => gs(e.map((e) => e.x)), vs = (e) => gs(e.map((e) => e.y)), ys = (e) => `${_s(e)} x ${vs(e)}`, bs = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function xs(e, t) {
	let n = Nt(e), r = Mt(e.groups), i = jt(e.groups), a = new Map([...i.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, i.length + t])]), o = (e) => a.get(e) ?? 0, s = new Map(i.map((e) => [e.id, `"${e.label || e.id}"`])), c = (e) => s.get(e) ?? e, l = (e) => {
		let t = (e) => n.get(e) ?? r.get(e) ?? e, [i = "", a = ""] = [t(e.from), t(e.to)].sort((e, t) => o(e) - o(t));
		return {
			key: Ft(i, a),
			rank: [o(i), o(a)],
			text: i === a ? c(i) : `${c(i)}–${c(a)}`
		};
	}, u = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [l(e), l(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Ft(t.key, r.key), a = u.get(i);
		a ? a.count++ : u.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...u.values()].sort((e, t) => t.count - e.count);
}
function Ss(e, t, n) {
	let r = e.find((e) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from), i = r ? Xo(r) : "-->";
	return `${t.from} ${i} ${t.to} points back: it closes the loop ${t.loop.join(" → ")}, which the lines before it set out, so it does not set where the two stand. ${t.from} stands in column ${n(t.from)}, and ${t.to} in column ${n(t.to)}.`;
}
function Cs(e) {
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
function ws(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = nr(e), n = zt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = yn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = qn(Kn(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !Yn(e, t) && Xn(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? Xo(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${bs(o, s)}), ${_s(i)} columns x ${vs(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = At(e.groups), h = (t) => e.nodes.filter((e) => Pt(m, e.parentId).includes(t)), g = jt(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0);
	g.length > 0 && p.push(`layout: zones, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${ys(t)}`).join(", ")}`);
	let _ = cs(e);
	if (_.length > 0) {
		let e = _.map((e) => {
			let n = Cs(e), r = ls(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = xs(e, l), n = t.slice(hs), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, hs).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * ps && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let n = e.nodes.filter((e) => e.parentId === t.id).flatMap((e) => r(e.id));
		n.length >= fs && _s(n) === 1 && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${n.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => Math.round(e.x)))].sort((e, t) => e - t), b = (e) => y.indexOf(Math.round(t.nodes[e]?.x ?? NaN)) + 1;
	for (let r of zn(e)) t.nodes[r.from] && t.nodes[r.to] && v.push({
		code: "back-edge",
		message: Ss(n, r, b)
	});
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, ms).join("; ")}${f > ms ? "; and more" : ""}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var Ts = d, Es = 14, Ds = 16, Os = 414, ks = 180, As = 2, js = 4, Ms = 4, Ns = 202, Ps = {
	withLabel: 54,
	bare: 26
}, Fs = 18, Is = 15, Ls = 12.5, Rs = 440, zs = 15;
function Bs(e) {
	let t = v(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => Xa(e, Ls, Rs, "mono", Ts)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? Xa(o, Ls, 412, "mono", Ts) : "", c = s ? 30 : 0, l = (e) => Ts(e, Ls, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + js + 26,
		height: c + 21 + (r.length - 1) * 19 + zs
	};
}
function Vs(e) {
	let t = 0;
	for (let n of e) n === "…" && t++;
	return t;
}
function Hs(e, t, n) {
	let r = Za(e, 14, t, Ms, "normal", Ts), i = r.length;
	if (e.includes("\n") || i < 2) return r;
	let a = Vs(e);
	if (Vs(r.join("")) > a || n >= t) return r;
	let o = r, s = n, c = t;
	for (let t = 0; t < 8; t++) {
		let t = (s + c) / 2, n = Za(e, 14, t, Ms, "normal", Ts);
		n.length <= i && Vs(n.join("")) <= a ? (o = n, c = t) : s = t;
	}
	return o;
}
var Us = .25;
function Ws(e, t) {
	let n = Za(e, 14, t, Ms, "normal", Ts);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => Ts(e[e.length - 1] ?? "", 14, "normal") < Us * t;
	if (!r(n)) return n;
	let i = Vs(e);
	for (let a = t - 6; a >= Math.max(Ns, t * .55); a -= 6) {
		let t = Za(e, 14, a, Ms, "normal", Ts);
		if (t.length !== n.length || Vs(t.join("")) > i) break;
		if (!r(t)) return t;
	}
	return n;
}
var Gs = (e) => e.reduce((e, t) => Math.max(e, Ts(t, 14, "normal")), 0);
function Ks(e, t, n) {
	let r = t > 0 ? (e ? Ps.withLabel : Ps.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + Fs
	};
	let i = r === void 0 ? Ds : r + Is;
	return {
		offsetY: i,
		height: i + n + Ds
	};
}
function qs(e) {
	let t = Js(e), n = e.code ? v(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: Vs((t?.descLines ?? []).join("")) > Vs(e.description ?? ""),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function Js(e) {
	let t = e.code ? Bs(e.code) : void 0, n = e.label ? Xa(e.label, 15, Os, "bold", Ts) : "", r = n ? Ts(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + As : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : Es, l = (e) => Math.max(t ? ks : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? Gs(e) + As : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(Os, s - As);
		u = Hs(e.description, t, Ns), u = Ws(e.description, Math.max(s, Gs(u) + As) - As);
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = Ks(n !== "", u.length, t?.height), p = l(u), m = {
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
var Ys = (e, t, n, r) => Xa(e, t, n, r) !== e;
function Xs(e, t) {
	let n = [], r = ln.width;
	for (let t of e.nodes) Qa(t.label, 14, r, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && Ys(t.sub, 11.5, r) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && Ys(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && Qa(r.label, eo.size, to(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		for (let e of t.states) e.badge && Ys(e.badge, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e.target,
			text: e.badge
		});
		for (let e of t.statics) e.label && Ys(e.label, 11.5, 188) && n.push({
			kind: "static-label",
			step: t.index,
			from: e.from,
			to: e.to,
			text: e.label
		});
		for (let e of t.animations) {
			let r = {
				step: t.index,
				from: e.from,
				to: e.to
			}, i = qs(e);
			i.label && e.label && n.push({
				kind: "packet-label",
				...r,
				text: e.label
			}), i.description && e.description && n.push({
				kind: "packet-desc",
				...r,
				text: e.description
			}), i.codeLines > 0 && n.push({
				kind: "code-lines",
				...r,
				lines: i.codeLines
			});
			for (let e of i.wideCodeLines) n.push({
				kind: "code-width",
				...r,
				line: e
			});
		}
	}
	return n;
}
// src/skill/review.ts
var Zs = 3, Qs = (e) => `step ${e.index + 1} "${e.title}"`, $s = (e) => `animate ${e.from} ${Xo(e)} ${e.to}`;
function ec(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${Qs(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${e.from} ${t ? Xo(t) : "-->"} ${e.to} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function tc(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${Qs(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${Qs(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${Qs(t)}: ${$s(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${Qs(t)}: ${$s(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= Zs && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? nr(e) : void 0;
	for (let t of Xs(e, i)) n("text-cut", ec(t, e));
	return t;
}
// src/skill/check.ts
var nc = "Usage: node dav-check.mjs [--write] [--detail] [--map] <file.dav>...", rc = [
	"--write",
	"--detail",
	"--map"
], ic = 0, ac = 1, oc = 2;
function sc(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${y(e, n)}:${r}`;
}
function cc(e, t, n) {
	return Yo(`${e}:${sc(t, n.from)}: ${n.severity} ${n.code}: ${yt(n)}`);
}
function lc(n, r, i, a) {
	let o = e(n, "utf8").replace(/^﻿/, "");
	if (r) {
		let e = wt(o);
		e !== o && (t(n, e), o = e);
	}
	let { document: s, diagnostics: c } = dt(o), l = (e) => console.log(Yo(e));
	for (let e of c) l(cc(n, o, e));
	let u = i && c.length === 0 ? tc(s) : [];
	for (let e of u) l(`${n}: hint ${e.code}: ${e.message}`);
	if (i && c.length === 0) {
		let { summary: e, notes: t } = ws(s);
		for (let t of e) l(`${n}: ${t}`);
		for (let e of t) l(`${n}: note ${e.code}: ${e.message}`);
	}
	if (a && c.length === 0) for (let e of ds(s)) l(`${n}: map: ${e}`);
	if (c.length === 0 && u.length === 0) {
		let { nodes: e, steps: t } = s, r = zt(s);
		l(`${n}: ok (${e.length} nodes, ${r.length} edges, ${t.length} steps)`);
	}
	return c.length === 0 && u.length === 0;
}
function uc(e, t = nc) {
	if (e.includes("--help") || e.includes("-h")) return console.log(t), ic;
	let n = e.filter((e) => !rc.includes(e));
	if (n.length === 0 || n.some((e) => e.startsWith("-"))) return console.error(t), oc;
	let r = !0;
	for (let t of n) try {
		let n = (t) => e.includes(t);
		lc(t, n("--write"), n("--detail"), n("--map")) || (r = !1);
	} catch (e) {
		return console.error(`${t}: ${e instanceof Error ? e.message : String(e)}`), oc;
	}
	return r ? ic : ac;
}
// src/skill/checkEntry.ts
process.exitCode = uc(process.argv.slice(2));
