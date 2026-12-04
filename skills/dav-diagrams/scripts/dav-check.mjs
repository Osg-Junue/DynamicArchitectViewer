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
function b(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
// src/model/types.ts
var x = /* @__PURE__ */ "server.container.function.runtime.database.cache.queue.storage.lb.firewall.cdn.cloud.building.router.hub.wifi.external.auth.ai.api.mail.monitor.schedule.search.logic.webhook.payment.key.dns.shield.stream.event.nat.registry.warehouse.vault.audit.gateway.endpoint.nosql.workflow.pipeline.alert.region.network.account.screen.modal.browser.desktop.mobile.terminal.device.printer.chat.sheet.file.user.users.bot".split(".");
function S(e) {
	return x.includes(e);
}
var C = [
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
function w(e) {
	return C.includes(e);
}
var T = "none", E = [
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
], D = ["solid", "dashed"];
function O(e) {
	return D.includes(e);
}
var k = ["border"];
function A(e) {
	return k.includes(e);
}
function j(e, t) {
	return `${e}->${t}`;
}
var M = {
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
}, N = {
	node: /* @__PURE__ */ new Set([
		"badge",
		"visible",
		"color"
	]),
	group: /* @__PURE__ */ new Set(["color"])
}, P = [
	"-->",
	"..>",
	"<->",
	"<.>"
], F = {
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
new Set(E);
// src/dsl/suggest.ts
function I(e, t) {
	let n, r = 3, i = e.toLowerCase();
	for (let e of t) {
		let t = e.length <= 3 ? 1 : 2, a = L(i, e);
		a <= t && a < r && (n = e, r = a);
	}
	return n;
}
function L(e, t) {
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
var R = 1024, z = 0, B = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, V = class {
	constructor(e = {}) {
		this.id = z++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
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
var ee = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[V.mounted.id];
	}
}, te = Object.create(null), H = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : te, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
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
var ne = class e {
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
}, re = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakMap(), ie;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(ie ||= {});
var ae = class e {
	constructor(e, t, n, r, i) {
		if (this.type = e, this.children = t, this.positions = n, this.length = r, this.props = null, i && i.length) {
			this.props = Object.create(null);
			for (let [e, t] of i) this.props[typeof e == "number" ? e : e.id] = t;
		}
	}
	toString() {
		let e = ee.get(this);
		if (e && !e.overlay) return e.tree.toString();
		let t = "";
		for (let e of this.children) {
			let n = e.toString();
			n && (t && (t += ","), t += n);
		}
		return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (t.length ? "(" + t + ")" : "") : t;
	}
	cursor(e = 0) {
		return new ye(this.topNode, e);
	}
	cursorAt(e, t = 0, n = 0) {
		let r = new ye(re.get(this) || this.topNode);
		return r.moveTo(e, t), re.set(this, r._tree), r;
	}
	get topNode() {
		return new de(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = le(re.get(this) || this.topNode, e, t, !1);
		return re.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = le(U.get(this) || this.topNode, e, t, !0);
		return U.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return ve(this, e, t);
	}
	iterate(e) {
		let { enter: t, leave: n, from: r = 0, to: i = this.length } = e, a = e.mode || 0, o = (a & ie.IncludeAnonymous) > 0;
		for (let e = this.cursor(a | ie.IncludeAnonymous);;) {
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
		return this.children.length <= 8 ? this : we(H.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(H.none, t, n, r)));
	}
	static build(e) {
		return xe(e);
	}
};
ae.empty = new ae(H.none, [], [], 0);
var oe = class e {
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
}, se = class e {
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
		for (let s = e; s != t && !(ce(i, r, a[s + 1], a[s + 2]) && (o = s, n > 0)); s = a[s + 3]);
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
function ce(e, t, n, r) {
	switch (e) {
		case -2: return n < t;
		case -1: return r >= t && n < t;
		case 0: return n < t && r > t;
		case 1: return n <= t && r > t;
		case 2: return r > t;
		case 4: return !0;
	}
}
function le(e, t, n, r) {
	for (; e.from == e.to || (n < 1 ? e.from >= t : e.from > t) || (n > -1 ? e.to <= t : e.to < t);) {
		let t = !r && e instanceof de && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : ie.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof de && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var ue = class {
	cursor(e = 0) {
		return new ye(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = fe(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return fe(this, e, t, n);
	}
	resolve(e, t = 0) {
		return le(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return le(this, e, t, !0);
	}
	matchContext(e) {
		return pe(this.parent, e);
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
}, de = class e extends ue {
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
				if (a & ie.EnterBracketed && l instanceof ae && (d = ee.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || ce(i, r, u, u + l.length)) {
					if (l instanceof se) {
						if (a & ie.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new he(new me(o, l, t, u), null, e);
					} else if (a & ie.IncludeAnonymous || !l.type.isAnonymous || be(l)) {
						let s;
						if (!(a & ie.IgnoreMounts) && (s = ee.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
						let c = new e(l, u, t, o);
						return a & ie.IncludeAnonymous || !c.type.isAnonymous ? c : c.nextChild(n < 0 ? l.children.length - 1 : 0, n, r, i, a);
					}
				}
			}
			if (a & ie.IncludeAnonymous || !o.type.isAnonymous || (t = o.index >= 0 ? o.index + n : n < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o)) return null;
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
		if (!(r & ie.IgnoreOverlays) && (i = ee.get(this._tree)) && i.overlay) {
			let a = t - this.from, o = r & ie.EnterBracketed && i.bracketed;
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
function fe(e, t, n, r) {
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
function pe(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var me = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, he = class e extends ue {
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
		if (r & ie.ExcludeBuffers) return null;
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
		return new ae(this.type, e, t, this.to - this.from);
	}
	toString() {
		return this.context.buffer.childString(this.index);
	}
};
function ge(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof de && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new _e(i, n);
}
var _e = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return ge(this.heads);
	}
};
function ve(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof de ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = ee.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new de(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(le(o, t, n, !1));
		}
	}
	return i ? ge(i) : r;
}
var ye = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~ie.EnterBracketed, e instanceof de) this.yieldNode(e);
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
		return e ? e instanceof de ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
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
		return this.buffer ? n & ie.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, n));
	}
	parent() {
		if (!this.buffer) return this.yieldNode(this.mode & ie.IncludeAnonymous ? this._tree._parent : this._tree.parent);
		if (this.stack.length) return this.yieldBuf(this.stack.pop());
		let e = this.mode & ie.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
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
			if (this.mode & ie.IncludeAnonymous || e instanceof se || !e.type.isAnonymous || be(e)) return !1;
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
		for (let e = n; e < this.stack.length; e++) t = new he(this.buffer, t, this.stack[e]);
		return this.bufferNode = new he(this.buffer, t, this.index);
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
		if (!this.buffer) return pe(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return pe(this._tree, e, r);
			let a = n[t.buffer[this.stack[i]]];
			if (!a.isAnonymous) {
				if (e[r] && e[r] != a.name) return !1;
				r--;
			}
		}
		return !0;
	}
};
function be(e) {
	return e.children.some((e) => e instanceof se || !e.type.isAnonymous || be(e));
}
function xe(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = R, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new oe(t, t.length) : t, s = n.types, c = 0, l = 0;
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
			O = new se(t, C - k.start, n), A = k.start - e;
		} else {
			let e = o.pos - w;
			o.next();
			let t = [], s = [], c = x >= a ? x : -1, h = 0, g = C, _ = T;
			for (; o.pos > e;) c >= 0 && o.id == c && o.size >= 0 ? (o.end <= g - r && (p(t, s, S, h, o.end, g, c, _, E), h = t.length, g = o.end, _ = l), o.next()) : b > 2500 ? d(S, e, t, s) : (c >= 0 && o.size == -1 && i[o.id].type == n.types[c] && (h < t.length && p(t, s, S, h, o.end, g, c, _, E), h = t.length + 1, g = o.start, _ = l), u(S, e, t, s, c, b + 1));
			if (c >= 0 && h > 0 && h < t.length && p(t, s, S, h, S, g, c, _, E), t.reverse(), s.reverse(), c > -1 && h > 0) {
				let e = f(D, E);
				O = we(D, t, s, 0, t.length, 0, C - S, e, e);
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
			i.push(new se(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e, t) {
		return (n, r, i) => {
			let a = 0, o = n.length - 1, s, c;
			if (o >= 0 && (s = n[o]) instanceof ae) {
				if (!o && s.type == e && s.length == i) return s;
				(c = s.prop(V.lookAhead)) && (a = r[o] + s.length + c - i);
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
			let e = [V.contextHash, a];
			o = o ? [e].concat(o) : [e];
		}
		if (i > 25) {
			let e = [V.lookAhead, i];
			o = o ? [e].concat(o) : [e];
		}
		return new ae(e, t, n, r, o);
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
	return new ae(s[e.topID], _.reverse(), v.reverse(), y);
}
var Se = /* @__PURE__ */ new WeakMap();
function Ce(e, t) {
	if (!e.isAnonymous || t instanceof se || t.type != e) return 1;
	let n = Se.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof ae)) {
				n = 1;
				break;
			}
			n += Ce(e, r);
		}
		Se.set(t, n);
	}
	return n;
}
function we(e, t, n, r, i, a, o, s, c) {
	let l = 0;
	for (let n = r; n < i; n++) l += Ce(e, t[n]);
	let u = Math.ceil(l * 1.5 / 8), d = [], f = [];
	function p(t, n, r, i, o) {
		for (let s = r; s < i;) {
			let r = s, l = n[s], m = Ce(e, t[s]);
			for (s++; s < i; s++) {
				let n = Ce(e, t[s]);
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
				d.push(we(e, t, n, r, s, l, i, null, c));
			}
			f.push(l + o - a);
		}
	}
	return p(t, n, r, i, 0), (s || c)(d, f, o);
}
var Te = class {
	startParse(e, t, n) {
		return typeof e == "string" && (e = new Ee(e)), n = n ? n.length ? n.map((e) => new B(e.from, e.to)) : [new B(0, 0)] : [new B(0, e.length)], this.createParse(e, t || [], n);
	}
	parse(e, t, n) {
		let r = this.startParse(e, t, n);
		for (;;) {
			let e = r.advance();
			if (e) return e;
		}
	}
}, Ee = class {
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
var De = class e {
	constructor(e, t, n, r, i, a, o, s, c, l = 0, u) {
		this.p = e, this.stack = t, this.state = n, this.reducePos = r, this.pos = i, this.score = a, this.buffer = o, this.bufferBase = s, this.curContext = c, this.lookAhead = l, this.parent = u;
	}
	toString() {
		return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
	}
	static start(t, n, r = 0) {
		let i = t.parser.context;
		return new e(t, [], n, r, r, 0, [], 0, i ? new Oe(i, i.start) : null, 0, null);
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
		for (let t = new ke(this);;) {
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
			let t = new Oe(this.curContext.tracker, e);
			t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
		}
	}
	setLookAhead(e) {
		return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
	}
	close() {
		this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
	}
}, Oe = class {
	constructor(e, t) {
		this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
	}
}, ke = class {
	constructor(e) {
		this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
	}
	reduce(e) {
		let t = e & 65535, n = e >> 19;
		n == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (n - 1) * 3;
		let r = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
		this.state = r;
	}
}, Ae = class e {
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
function je(e, t = Uint16Array) {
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
var Me = class {
	constructor() {
		this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
	}
}, Ne = new Me(), Pe = class {
	constructor(e, t) {
		this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = Ne, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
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
		if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = Ne, this.pos != e) {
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
}, Fe = class {
	constructor(e, t) {
		this.data = e, this.id = t;
	}
	token(e, t) {
		let { parser: n } = t.p;
		Le(this.data, e, t, this.id, n.data, n.tokenPrecTable);
	}
};
Fe.prototype.contextual = Fe.prototype.fallback = Fe.prototype.extend = !1;
var Ie = class {
	constructor(e, t, n) {
		this.precTable = t, this.elseToken = n, this.data = typeof e == "string" ? je(e) : e;
	}
	token(e, t) {
		let n = e.pos, r = 0;
		for (;;) {
			let n = e.next < 0, i = e.resolveOffset(1, 1);
			if (Le(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
Ie.prototype.contextual = Fe.prototype.fallback = Fe.prototype.extend = !1;
function Le(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	scan: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || ze(n, t.token.value, i, a))) {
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
function Re(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function ze(e, t, n, r) {
	let i = Re(n, r, t);
	return i < 0 || Re(n, r, e) < i;
}
var Be = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), Ve = null;
function He(e, t, n) {
	let r = e.cursor(ie.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var Ue = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? He(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? He(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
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
			if (i instanceof ae) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(V.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, We = class {
	constructor(e, t) {
		this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((e) => new Me());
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
		return s && e.setLookAhead(s), !n && e.pos == this.stream.end && (n = new Me(), n.value = e.p.parser.eofTerm, n.start = n.end = e.pos, t = this.addActions(e, n.value, n.end, t)), this.mainToken = n, this.actions;
	}
	getMainToken(e) {
		if (this.mainToken) return this.mainToken;
		let t = new Me(), { pos: n, p: r } = e;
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
				if (o[s + 1] == 1) s = Ye(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction(Ye(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction(Ye(o, s + 1), t, n, r));
		}
		return r;
	}
}, Ge = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Pe(t, r), this.tokens = new We(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [De.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new Ue(n, e.minRepeatTerm) : null;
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
			let e = r && Xe(r);
			if (e) return Be && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw Be && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return Be && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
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
			if (o > -1 && n.length && (!i || (n.prop(V.contextHash) || 0) == a)) return e.useNode(n, o, t), n;
			if (n.children.length == 0 || n.positions[0] > 0) break;
			let s = n.children[0];
			if (s instanceof ae && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = Be ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return Be && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), Be && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), Be && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return Ke(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = Be ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), Be && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (Be && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) Be && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) Be && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), Be && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), Ke(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), ae.build({
			buffer: Ae.create(e),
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
		let t = (Ve ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || Ve.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function Ke(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var qe = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, Je = class e extends Te {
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
		this.nodeSet = new ne(t.map((t, i) => H.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = R;
		let a = je(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map(Ze), this.states = je(e.states, Uint32Array), this.data = je(e.stateData), this.goto = je(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new Fe(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new Ge(this, e, t, n);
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
				if (n[i + 1] == 1) a = n[i = Ye(n, i + 2)];
				else if (n[i + 1] == 2) return Ye(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return Ye(n, i + 1);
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
				if (this.data[n + 1] == 1) n = Ye(this.data, n + 2);
				else break;
			}
			r = t(Ye(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = Ye(this.data, n + 2);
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
			return n.specializers[r] = Ze(a), a;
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
		return new qe(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function Ye(e, t) {
	return e[t] | e[t + 1] << 16;
}
function Xe(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function Ze(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var Qe = {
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
}, $e = Je.deserialize({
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
		get: (e) => Qe[e] || -1
	}],
	tokenPrec: 0
}), et = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function tt(e) {
	return $e.parse(e);
}
function nt(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function rt(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if (et.has(t.name)) return t;
	return null;
}
function it(e, t) {
	return e.slice(t.from, t.to);
}
function at(e) {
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
function ot(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return v(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var st = {
	string: "\"...\"",
	bool: "true | false",
	color: C.join(" | "),
	stateColor: [...C, T].join(" | "),
	icon: x.join(" | "),
	border: D.join(" | "),
	mount: k.join(" | "),
	group: "group id"
};
function ct(e, t, n) {
	let { value: r, invalid: i } = at(it(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function lt(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = M[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = rt(s);
			if (!t || !c) continue;
			let l = it(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = ut(e, l, u, c, r);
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
function ut(e, t, n, r, i) {
	let a = it(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: st[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? ct(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : dt(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? ft(a, r, i) : o();
		case "border": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return O(e) ? e : o();
		}
		case "mount": {
			if (r.name !== "Identifier") return o();
			let e = a.toLowerCase();
			return A(e) ? e : o();
		}
		case "group": return r.name === "Identifier" ? a : o();
	}
}
function dt(e, t, n, r) {
	let i = e.toLowerCase();
	if (w(i)) return i;
	if (n && i === "none") return T;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : I(e, C)) ?? "",
		names: (n ? [...C, T] : C).join(", ")
	});
}
function ft(e, t, n) {
	let r = e.toLowerCase();
	if (S(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: I(e, x) ?? ""
	});
}
// src/dsl/sourceMap.ts
function pt(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var mt = {
	style: "solid",
	direction: "forward"
}, ht = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, gt = /^\s*[A-Za-z_][A-Za-z0-9_]*\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function _t(e, t) {
	let n = [], r = 0;
	for (let i of e.split("\n")) {
		let e = r + i.length, a = i.replace(/\r$/, ""), o = ht.test(a), s = o ? null : gt.exec(a), c = t.some((t) => t.code === "syntax-error" && t.from >= r && t.from <= e);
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
function vt(e) {
	let t = new yt(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = _t(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new yt(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var yt = class {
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
		let e = tt(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of nt(e)) switch (t.name) {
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
			let e = n.to > n.from ? it(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", r = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", i = n.node.prevSibling, a = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && i?.name === "String" && e.startsWith("\"") && !this.text.slice(i.to, n.from).includes("\n") ? it(this.text, i) : void 0;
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
		let r = it(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "group"), a = {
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
			range: pt(l.node),
			allowed: ["group"]
		});
		let u = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: pt(n)
		});
		u && (this.doc.groups.push(a), l !== void 0 && this.likeChecks.push({
			group: a,
			target: l.value,
			range: pt(l.node)
		}));
		let d = e.getChild("GroupBody");
		if (!d) return;
		let f = u ? r : t;
		for (let e of nt(d)) e.name === "Group" ? this.readGroup(e, f) : e.name === "Node" && this.readNode(e, f);
	}
	readNode(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = it(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "node"), a = {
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
			idRange: pt(n)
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
		for (let e of n ? nt(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = it(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: pt(n),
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
		let r = it(this.text, n), i = e.getChild("Attributes"), a = this.readAttributes(i, "state");
		i && i.getChildren("Attribute").length === 0 && this.report("empty-state", "warning", e);
		let o = { target: r }, s = a.value("visible");
		s !== void 0 && (o.visible = s);
		let c = a.value("badge");
		c !== void 0 && (o.badge = c);
		let l = a.value("color");
		l !== void 0 && (o.color = l), t.states.push(o), this.references.push({
			id: r,
			range: pt(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = it(this.text, n), o = it(this.text, r), s = it(this.text, i), c = F[s] ?? mt;
		a === o && c.direction === "bidirectional" && this.report("invalid-self-arrow", "error", i, {
			arrow: s,
			suggestion: c.style === "dashed" ? "..>" : "-->"
		});
		let l = ["node", "group"];
		this.references.push({
			id: a,
			range: pt(n),
			allowed: l
		}, {
			id: o,
			range: pt(r),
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
		if (f !== void 0 && (u = !0, g(f.value) || (d = { body: f.value })), l) for (let e of nt(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = ot(it(this.text, r))) : n && (a = this.readString(n)), a === void 0 || g(a)) return;
		let o = { body: a };
		return t && (o.lang = it(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return ct(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of nt(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return lt(this.text, e, t, this.reportFn);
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
			let n = N[t.kind];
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
}, bt = P.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
RegExp(`(?:${bt})\\s*\\w*$`), RegExp(`${bt}|^\\s*(?:animate|static)\\b`);
// src/dsl/diagnostics.ts
var xt = {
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
}, St = {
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
}, Ct = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(xt.en);
var wt = {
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
}, Tt = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function Et(e, t = "en") {
	return xt[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		return r === "suggestion" ? i ? Ct[t].replace("{value}", i) : "" : r === "hint" ? (wt[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "") : Tt.has(r) ? i.split(/\s*\|\s*/).map((e) => St[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var Dt = "  ", Ot = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), kt = {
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
}, At = /* @__PURE__ */ new Set([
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
function jt(e) {
	let t = tt(e), n = !1;
	if (t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n) return e;
	let r = [];
	new Mt(e, r).block(t.topNode, 0);
	let i = e.includes("\r\n") ? "\r\n" : "\n";
	return r.length > 0 ? `${r.join(i)}${i}` : "";
}
var Mt = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = Dt.repeat(t), r = -1, i = !0;
		for (let a of nt(e)) {
			let e = a.name === "LineComment";
			if (!e && !At.has(a.name)) continue;
			let o = Pt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${it(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + it(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = Dt.repeat(t);
		if (Nt(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(kt, e.name) ? kt[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !Ot.has(e.name)), o = i !== null && nt(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of nt(e)) if (t(r)) switch (r.name) {
			case "Attributes":
				n.push(this.attributes(r));
				break;
			case "EdgeLabel": {
				let e = r.getChild("String");
				n.push(`: ${e ? it(this.text, e) : "\"\""}`);
				break;
			}
			case "Label":
				n.push(it(this.text, r));
				break;
			case ",": {
				let e = n[n.length - 1];
				e !== void 0 && (n[n.length - 1] = `${e},`);
				break;
			}
			default: n.push(it(this.text, r));
		}
		return n.join(" ");
	}
	attributes(e) {
		return `[${e.getChildren("Attribute").map((e) => {
			let t = e.getChild("AttrName"), n = rt(e);
			return `${t ? it(this.text, t) : ""}: ${n ? it(this.text, n) : ""}`;
		}).join(", ")}]`;
	}
	code(e, t) {
		let n = e.getChild("CodeLang"), r = e.getChild("String"), i = e.getChild("CodeFence"), a = ["code"];
		n && a.push(it(this.text, n)), r && a.push(it(this.text, r)), i ? (a.push("```"), this.lines.push(`${t}${a.join(" ")}`), this.fenceBody(i, t)) : this.lines.push(`${t}${a.join(" ")}`);
	}
	verbatimCode(e, t) {
		let n = e.getChild("CodeFence");
		if (!n) {
			this.verbatim(e, t);
			return;
		}
		let r = it(this.text, {
			from: e.from,
			to: n.from
		}).replace(/[^\P{White_Space}\n]*$/u, ""), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = ot(it(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(it(this.text, e), e.from, t, Ft(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = It(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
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
function Nt(e) {
	for (let t of nt(e)) if (t.name === "LineComment" || !Ot.has(t.name) && Nt(t)) return !0;
	return !1;
}
function Pt(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function Ft(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...Ft(n));
	return t;
}
function It(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function Lt(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function Rt(e) {
	return e.filter((e) => e.parentId === void 0);
}
function zt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function Bt(e) {
	let t = zt(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function Vt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Ht = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function Ut(e, t) {
	return e <= t ? Ht(e, t) : Ht(t, e);
}
function Wt(e, t, n, r, i, a, o, s) {
	let c = Ut(t, n), l = e.get(c);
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
function Gt(e, t = j(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function Kt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) Wt(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) Wt(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Gt(e));
}
function qt(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e.animations) Wt(n, t.from, t.to, t.style, t.direction, "animate", t.label);
	for (let t of e.statics) Wt(n, t.from, t.to, t.style, t.direction, "static", t.label, t.color);
	return [...n.values()].map((e) => {
		let n = { ...Gt(e, t.get(e.key) ?? j(e.from, e.to)) };
		return e.staticColor !== void 0 && (n.staticColor = e.staticColor), e.staticLabel !== void 0 && (n.staticLabel = e.staticLabel), e.animateLabel !== void 0 && (n.animateLabel = e.animateLabel), n;
	});
}
function Jt(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/routerHook.ts
var Yt;
function Xt(e) {
	Yt = e;
}
function Zt() {
	return Yt;
}
// src/scene/crossings.ts
var Qt = 212;
function $t(e, t, n) {
	return (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
}
function en(e, t, n, r) {
	return $t(e, t, n) * $t(e, t, r) < 0 && $t(n, r, e) * $t(n, r, t) < 0;
}
function tn(e) {
	let t = [];
	for (let n of e) "points" in n.path && n.path.points.length > 0 && t.push({
		from: n.from,
		to: n.to,
		pts: n.path.points.map((e) => [e.x, e.y])
	});
	let n = 0, r = 0, i = 0;
	for (let e of t) {
		let { pts: t } = e;
		n += Math.max(0, t.length - 2);
		for (let e = 1; e < t.length; e++) {
			let n = t[e - 1], a = t[e];
			n && a && (r += Math.hypot(a[0] - n[0], a[1] - n[1]) / Qt, a[0] < n[0] && (i += (n[0] - a[0]) / Qt));
		}
	}
	let a = 0, o = 0;
	for (let e = 0; e < t.length; e++) {
		let n = t[e];
		if (n) for (let r = e + 1; r < t.length; r++) {
			let e = t[r];
			if (!e) continue;
			let i = 0;
			if ((e.from === n.from || e.from === n.to) && i++, (e.to === n.from || e.to === n.to) && i++, i === 2) continue;
			let s = 0, c = n.pts, l = e.pts;
			for (let e = 1; e < c.length; e++) {
				let t = c[e - 1], n = c[e];
				if (t && n) for (let e = 1; e < l.length; e++) {
					let r = l[e - 1], i = l[e];
					r && i && en(t, n, r, i) && s++;
				}
			}
			i === 0 ? a += s : o += s;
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
var W = {
	width: 176,
	height: 118
}, nn = {
	width: 54,
	height: 44
}, G = {
	x: 40,
	y: 40
}, rn = {
	width: 160,
	height: 40
}, an = 30;
function on(e, t = !1) {
	return Math.ceil(d(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function sn(e, t = !1) {
	let n = Math.min(350, on(e, t));
	return Math.ceil(n / 2) * 2;
}
function cn(e, t, n = !1) {
	let r = Math.max(40, t - 14 - (n ? 22 : 0) - 4);
	return d(e, 16) > r ? 38 : 18;
}
function ln(e, t) {
	let n = t === "screen" || t === "modal" ? nn : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function un(e) {
	return new Map([...Jt(e)].map((e) => [e, an]));
}
function dn() {
	return Object.create(null);
}
var K = (e) => e.x + e.width, q = (e) => e.y + e.height;
function fn(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function pn(e, t, n) {
	return e.x < t.x + t.width + n && t.x < e.x + e.width + n && e.y < t.y + t.height + n && t.y < e.y + e.height + n;
}
function mn(e) {
	let t = e[0];
	if (!t) return {
		...G,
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
// src/layout/borderMount.ts
var hn = 56, gn = 44, _n = W.height - 50 + 8, vn = 36, yn = 28, bn = 20, xn = 24, Sn = W.height + 12, Cn = 136, wn = (e, t, n) => n < t ? (t + n) / 2 : Math.max(t, Math.min(n, e));
function Tn(e, t) {
	return {
		x: e.x + e.width / 2,
		y: t ? e.y + 50 : e.y + e.height / 2
	};
}
function En(e, t, n) {
	let r = /* @__PURE__ */ new Set([t]);
	for (let i of e.groups) Vt(n, i.parentId).includes(t) && r.add(i.id);
	for (let t of e.nodes) t.parentId !== void 0 && r.has(t.parentId) && r.add(t.id);
	return r;
}
function Dn(e, t, n, r) {
	if (e.length === 0) return [];
	let i = e.map((e) => wn(e, n, r)), a = () => {
		for (let e = 1; e < i.length; e++) {
			let r = (i[e - 1] ?? n) + t;
			(i[e] ?? n) < r && (i[e] = r);
		}
	};
	a();
	let o = i[i.length - 1] ?? r;
	if (o > r) {
		let e = o - r;
		for (let t = 0; t < i.length; t++) i[t] = Math.max(n, (i[t] ?? n) - e);
		a();
	}
	return i;
}
var On = 8, kn = 400, An = (e, t) => t === "x" ? e.x : e.y, jn = (e, t) => t === "x" ? e.x + e.width : e.y + e.height, Mn = (e, t) => t === "x" ? e.x + e.width / 2 : e.y + 50;
function Nn(e, t, n, r, i, a) {
	let o = r.get(e), s = o ? n[o.parentId] : void 0;
	if (o && s) {
		if (o.side === (i === "x" ? "left" : "top")) return An(s, i) >= a;
		if (o.side === (i === "x" ? "right" : "bottom")) return jn(s, i) > a;
	}
	return Mn(t, i) >= a;
}
function Pn(e, t, n, r, i, a) {
	let o = Object.entries(e).filter(([e, a]) => Nn(e, a, t, n, r, i)).map(([, e]) => e);
	for (let e of Object.values(t)) An(e, r) >= i ? r === "x" ? e.x += a : e.y += a : jn(e, r) > i && (r === "x" ? e.width += a : e.height += a);
	for (let e of o) r === "x" ? e.x += a : e.y += a;
}
function Fn(e, t, n, r, i) {
	let a = (e, t) => e.isNode ? Nn(e.id, e.rect, n, r, i, t) : An(e.rect, i) >= t, o = (e, t) => e.isNode ? !Nn(e.id, e.rect, n, r, i, t) : jn(e.rect, i) <= t, s = (e) => {
		if (!e.isNode) return An(e.rect, i);
		let t = r.get(e.id), a = t ? n[t.parentId] : void 0;
		return t && a && t.side === (i === "x" ? "left" : "top") ? An(a, i) : t && a && t.side === (i === "x" ? "right" : "bottom") ? jn(a, i) - .5 : Mn(e.rect, i);
	}, c = (e) => e.isNode ? Mn(e.rect, i) : (An(e.rect, i) + jn(e.rect, i)) / 2, l = c(t) < c(e) ? [[e, t], [t, e]] : [[t, e], [e, t]];
	for (let [e, t] of l) {
		let n = s(e);
		if (!a(e, n) || !o(t, n)) continue;
		let r = jn(t.rect, i) + On - An(e.rect, i);
		if (r > 0) return {
			axis: i,
			at: n,
			delta: Math.ceil(r)
		};
	}
}
var In = (e, t) => e.x - On < t.x + t.width && t.x < e.x + e.width + On && e.y - On < t.y + t.height && t.y < e.y + e.height + On;
function Ln(e, t, n, r) {
	if (r.size === 0) return;
	let i = Lt(e.groups), a = [...e.nodes.map((e) => ({
		id: e.id,
		isNode: !0
	})), ...e.groups.map((e) => ({
		id: e.id,
		isNode: !1
	}))], o = /* @__PURE__ */ new Set();
	for (let s = 0; s < kn; s++) {
		let s;
		for (let c of e.nodes) {
			let e = r.get(c.id), l = t[c.id];
			if (!e || !l) continue;
			let u = new Set(Vt(i, e.parentId)), d = e.side === "left" || e.side === "right" ? "x" : "y", f = d === "x" ? "y" : "x", p = {
				id: c.id,
				rect: l,
				isNode: !0
			};
			for (let e of a) {
				if (e.id === c.id || !e.isNode && u.has(e.id)) continue;
				let i = e.isNode ? t[e.id] : n[e.id], a = `${c.id}\0${e.id}`;
				if (!i || o.has(a) || !In(l, i)) continue;
				let m = {
					id: e.id,
					rect: i,
					isNode: e.isNode
				}, h = Fn(p, m, n, r, d) ?? Fn(p, m, n, r, f);
				h ? (!s || h.delta > s.delta) && (s = h) : o.add(a);
			}
			if (s) break;
		}
		if (!s) return;
		Pn(t, n, r, s.axis, s.at, s.delta);
	}
}
function Rn(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e.nodes) if (r.mount === "border" && r.parentId && t.nodes[r.id] && t.groups[r.parentId]) {
		let e = n.get(r.parentId) ?? [];
		e.push(r), n.set(r.parentId, e);
	}
	if (n.size === 0) return t;
	let r = dn();
	for (let [e, n] of Object.entries(t.nodes)) r[e] = { ...n };
	let i = dn();
	for (let [e, n] of Object.entries(t.groups)) i[e] = { ...n };
	let a = /* @__PURE__ */ new Map(), o = Lt(e.groups), s = new Map(e.groups.map((e) => [e.id, e])), c = /* @__PURE__ */ new Set();
	if (e.groups.some((e) => e.like !== void 0)) {
		for (let t of e.groups) t.like !== void 0 && s.has(t.like) && t.like !== t.id && (c.add(t.id), c.add(t.like));
		for (let t of e.groups) for (let e = t.parentId; e !== void 0; e = s.get(e)?.parentId) if (c.has(e)) {
			c.add(t.id);
			break;
		}
	}
	let l = Kt(e), u = [...n.keys()].sort((e, t) => {
		let n = Vt(o, o.get(e)).length;
		return Vt(o, o.get(t)).length - n || (e < t ? -1 : +(e > t));
	}), d = (e) => {
		let t = r[e];
		if (t) return {
			rect: t,
			isNode: !0
		};
		let n = i[e];
		if (n) return {
			rect: n,
			isNode: !1
		};
	};
	for (let f of u) {
		let u = s.get(f), p = i[f], m = n.get(f);
		if (!u || !p || !m || m.length === 0) continue;
		let h = new Set(m.map((e) => e.id)), g = En(e, f, o), _ = [];
		for (let t of e.nodes) if (t.parentId === f && !h.has(t.id)) {
			let e = r[t.id];
			e && _.push(e);
		}
		for (let t of e.groups) if (t.parentId === f) {
			let e = i[t.id];
			e && _.push(e);
		}
		let v = _.length > 0 ? mn(_) : void 0, y = v ? {
			x: v.x + v.width / 2,
			y: v.y + v.height / 2
		} : {
			x: p.x + p.width / 2,
			y: p.y + p.height / 2
		}, b = {
			left: [],
			right: [],
			top: [],
			bottom: []
		};
		for (let e of m) {
			let t = r[e.id];
			if (!t) continue;
			let n = Tn(t, !0), i = [], a = [], o = 0, s = 0;
			for (let t of l) {
				if (t.from !== e.id && t.to !== e.id) continue;
				let n = t.from === e.id ? t.to : t.from;
				if (n === e.id || n === f) continue;
				let r = d(n);
				if (!r) continue;
				let c = Tn(r.rect, r.isNode);
				g.has(n) ? (a.push({
					pt: c,
					animated: t.animated
				}), t.from === e.id ? s++ : o++) : i.push({
					pt: c,
					animated: t.animated
				});
			}
			let c;
			if (i.length > 0) {
				let e = i.reduce((e, t) => e + t.pt.x, 0) / i.length, t = i.reduce((e, t) => e + t.pt.y, 0) / i.length, n = e - y.x, r = t - y.y, o = n / Math.max(1, p.width / 2), s = r / Math.max(1, p.height / 2);
				if (c = Math.abs(o) >= Math.abs(s) ? o <= 0 ? "left" : "right" : s <= 0 ? "top" : "bottom", c === "top" || c === "bottom") {
					let t = e < p.x - 16, i = e > p.x + p.width + 16;
					if ((t || i) && Math.abs(n) >= Math.abs(r)) c = t ? "left" : "right";
					else if (c === "top" && t && a.length > 0) {
						let e = p.x + Math.min(on(u.label, !!u.icon) + 40, p.width * .65), t = a.filter((e) => e.animated), n = t.length > 0 ? t : a;
						n.reduce((e, t) => e + t.pt.x, 0) / n.length < e - 16 && (c = "left");
					}
				}
			} else c = s > o ? "left" : o > s ? "right" : "top";
			b[c].push({
				node: e,
				mCenter: n,
				intNbrs: a,
				extNbrs: i
			});
		}
		let x = u.parentId, S = x ? i[x] : void 0, C = x ? s.get(x) : void 0, w = C && S ? cn(C.label, S.width, !!C.icon) : 0, T = [];
		for (let t of e.groups) if (t.parentId === x && t.id !== f) {
			let e = i[t.id];
			e && T.push(e);
		}
		for (let t of e.nodes) if (t.parentId === x) {
			let e = r[t.id];
			e && T.push(e);
		}
		let E = p.x, D = K(p), O = p.y, k = q(p), A = c.has(f);
		if (v) {
			let e = m.map((e) => t.nodes[e.id]).filter((e) => e !== void 0), n = sn(u.label, !!u.icon), i = 0, a = (t) => {
				let a = t === "top" || t === "bottom", o = t === "left" || t === "top", s = o ? 1 : -1, c = a ? o ? p.y : q(p) : o ? p.x : K(p), l = a ? o ? k : O : o ? D : E, u = a ? o ? v.y : q(v) : o ? v.x : K(v), [d, f] = a ? [E, D] : [O, k], m = a ? xn : bn, h = a ? 80 : n, g = t === "left" ? v.x - hn : t === "right" ? Math.max(K(v) + hn, E + n) : t === "top" ? v.y - Math.max(i + gn, _n) : q(v) + Math.max(gn, vn), _ = b[t];
				if (_.length > 0) {
					let e = _.map((e) => {
						let t = Tn(r[e.node.id], !0);
						return a ? t.y : t.x;
					}), n = o ? Math.max(...e) : Math.min(...e), i = c + s * m;
					if (!A && s * (g - i) >= 0) return Math.round(o ? wn(n, i, g) : wn(n, g, i));
					if (s * (g - c) < 0) {
						let e = S ? t === "left" ? S.x + 16 + yn : t === "right" ? K(S) - 16 - yn : t === "top" ? S.y + w + 16 + yn : q(S) - 16 - yn : o ? -Infinity : Infinity;
						for (let t of T) {
							let n = a ? t.x : t.y, r = a ? K(t) : q(t);
							if (n >= f || r <= d) continue;
							let i = a ? o ? q(t) : t.y : o ? K(t) : t.x;
							if (s * (i - c) <= 1) {
								let t = i + s * yn;
								e = o ? Math.max(e, t) : Math.min(e, t);
							}
						}
						if (s * (e - c) < 0) return Math.round(o ? Math.max(e, g) : Math.min(e, g));
					}
					return c;
				}
				let y = e.some((e) => s * ((a ? o ? e.y : q(e) : o ? e.x : K(e)) - u) < 0), x = u - s * (t === "top" ? i + 16 : 16);
				if (!A && y && s * (x - c) > 0) {
					let e = o ? Math.min(x, l - h) : Math.max(x, l + h);
					return o ? Math.max(c, Math.round(e)) : Math.min(c, Math.round(e));
				}
				return c;
			};
			E = a("left"), D = a("right"), i = cn(u.label, D - E, !!u.icon), O = a("top"), k = a("bottom");
		}
		let j = {
			x: E,
			y: O,
			width: Math.max(sn(u.label, !!u.icon), D - E),
			height: Math.max(80, k - O)
		};
		i[f] = j;
		let M = cn(u.label, j.width, !!u.icon), N = () => j.x + Math.min(on(u.label, !!u.icon) + 40, j.width * .65), P = (e, t, n, r) => {
			let i = (e) => t ? e.y : e.x, a = [...e.intNbrs, ...e.extNbrs], o = a.filter((e) => {
				let t = i(e.pt);
				return t >= n && t <= r;
			}), s = o.filter((e) => e.animated), c = s.length > 0 ? s : o.length > 0 ? o : e.intNbrs.length > 0 ? e.intNbrs : a;
			return c.length === 0 ? i(e.mCenter) : c.reduce((e, t) => e + i(t.pt), 0) / c.length;
		};
		for (let e of [
			"left",
			"right",
			"top",
			"bottom"
		]) {
			let t = b[e];
			if (t.length === 0) continue;
			let n = e === "left" || e === "right", o = n ? Sn : Cn, s = () => n ? [j.y + M + 36, j.y + j.height - (W.height - 50)] : [e === "top" ? Math.max(j.x + 56, N()) : j.x + 56, j.x + j.width - 56], [c, l] = s(), u = t.map((e) => ({
				node: e.node,
				targetCoord: P(e, n, c, l)
			})).sort((e, t) => e.targetCoord - t.targetCoord || (e.node.id < t.node.id ? -1 : +(e.node.id > t.node.id)));
			for (let e = 0; e < 4; e++) {
				let e = (u.length - 1) * o - (l - c);
				if (e <= 0) break;
				let t = n ? j.y + j.height : j.x + j.width;
				Pn(r, i, a, n ? "y" : "x", t - .5, Math.ceil(e)), [c, l] = s();
			}
			let d = Dn(u.map((e) => e.targetCoord), o, c, l), p = e === "left" ? j.x : e === "right" ? j.x + j.width : e === "top" ? j.y : j.y + j.height;
			u.forEach((t, i) => {
				let o = d[i] ?? c, [s, l] = n ? [p, o] : [o, p];
				r[t.node.id] = {
					x: Math.round(s - W.width / 2),
					y: Math.round(l - 50),
					width: W.width,
					height: W.height
				}, a.set(t.node.id, {
					parentId: f,
					side: e
				});
			});
		}
	}
	return Ln(e, r, i, a), {
		nodes: r,
		groups: i
	};
}
// src/layout/fastEstimator.ts
var zn = 50, Bn = 12, Vn = 7, Hn = 48, Un = 96, Wn = 34, Gn = 14, Kn = 4, qn = 5, Jn = 212, Yn = 45, Xn = 3, Zn = 1.5, Qn = 160, $n = 40, er = 30, tr = 5e3, nr = 2, rr = 64, ir = 63, ar = 0, or = 0, sr = 0, cr = -1, lr = -1, ur = 0, dr = 0, fr = 0, pr = 0, mr = 0, hr = 0, gr = 0, _r = 0;
function vr(e, t) {
	let n = e.rIdx[t], r = e.rLinkIdx[n];
	sr = r, cr = e.lAi[r], lr = e.lBi[r], ur = e.lFgStart[r], dr = ur + e.lFgLen[r], fr = e.lFgMaskLo[r], pr = e.lFgMaskHi[r], mr = e.rX1[n], hr = e.rY1[n], gr = e.rX2[n], _r = e.rY2[n];
}
var yr = /* @__PURE__ */ new Float64Array(16), br = /* @__PURE__ */ new Float64Array(16), xr = (e) => ({
	id: new Int32Array(e),
	c0: new Float64Array(e),
	c1: new Float64Array(e),
	o0: new Float64Array(e),
	o1: new Float64Array(e)
}), Sr = (e) => ({
	count: 0,
	coord: new Float64Array(e),
	o0: new Float64Array(e),
	o1: new Float64Array(e)
}), Cr = (e, t) => ({
	count: 0,
	start: new Int32Array(e),
	cnt: new Uint8Array(e),
	coord: new Float64Array(t),
	lo: new Float64Array(t),
	hi: new Float64Array(t),
	s0: new Int8Array(t),
	s1: new Int8Array(t)
}), wr = (e, t) => ({
	cnt: new Uint8Array(e),
	coord: new Float64Array(t),
	lo: new Float64Array(t),
	hi: new Float64Array(t),
	s0: new Int8Array(t),
	s1: new Int8Array(t),
	ea: new Int32Array(t),
	eb: new Int32Array(t),
	ei: new Int32Array(t),
	bin: new Int32Array(t),
	prev: new Int32Array(t),
	next: new Int32Array(t),
	binHead: new Int32Array(rr),
	masks: /* @__PURE__ */ new Int32Array(4),
	min: .5,
	invBin: 1.5
});
function Tr(e, t, n) {
	for (let r = 0; r < t; r++) if (e[r] === n) return t;
	if (t >= e.length) return t;
	let r = t;
	for (; r > 0 && e[r - 1] > n;) e[r] = e[r - 1], r--;
	return e[r] = n, t + 1;
}
function Er(e, t, n, r, i, a, o, s) {
	return e < i - 1e-6 && i < t - 1e-6 && t < a - 1e-6 && o !== 0 && r !== 0 && o === r || i < e - 1e-6 && e < a - 1e-6 && a < t - 1e-6 && n !== 0 && s !== 0 && n === s || e < i - 1e-6 && a < t - 1e-6 && o !== 0 && s !== 0 && o === -s || i < e - 1e-6 && t < a - 1e-6 && n !== 0 && r !== 0 && n === -r;
}
function Dr(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) t.set(`${e.from}>${e.to}`, {
			from: e.from,
			to: e.to,
			animate: !0
		});
		for (let e of n.statics) {
			let n = `${e.from}>${e.to}`;
			t.has(n) || t.set(n, {
				from: e.from,
				to: e.to,
				animate: !1
			});
		}
	}
	return {
		groups: e.groups.map((e) => ({
			id: e.id,
			parent: e.parentId ?? null
		})),
		nodes: e.nodes.map((e) => ({
			id: e.id,
			parent: e.parentId ?? null
		})),
		links: [...t.values()]
	};
}
function Or(e) {
	let t = new Map(e.groups.map((e) => [e.id, e.parent ?? null])), n = new Map(e.nodes.map((e) => [e.id, e.parent ?? null])), r = e.nodes.map((e) => e.id), i = e.groups.map((e) => e.id), a = r.length, o = i.length, s = new Map(r.map((e, t) => [e, t])), c = new Map(i.map((e, t) => [e, t])), l = new Map([...s.entries(), ...[...c.entries()].map(([e, t]) => [e, a + t])]), u = (e) => {
		let r = /* @__PURE__ */ new Set();
		for (let i = t.has(e) ? e : n.get(e) ?? null; i !== null; i = t.get(i) ?? null) r.add(i);
		return r;
	}, d = (e) => {
		let n = /* @__PURE__ */ new Set(), r = [e];
		for (; r.length > 0;) {
			let e = r.pop();
			for (let [i, a] of t) a === e && !n.has(i) && (n.add(i), r.push(i));
		}
		return n;
	}, f = /* @__PURE__ */ new Set(), p = [], m = 0;
	for (let r of e.links) {
		let { from: e, to: a } = r;
		if (e === a) continue;
		let h = e < a ? `${e}\0${a}` : `${a}\0${e}`;
		if (f.has(h)) continue;
		f.add(h);
		let g = l.get(e), _ = l.get(a);
		if (g === void 0 || _ === void 0) continue;
		let v = /* @__PURE__ */ new Set([...u(e), ...u(a)]);
		if (t.has(e)) for (let t of d(e)) v.add(t);
		if (t.has(a)) for (let e of d(a)) v.add(e);
		let y = [];
		for (let e = 0; e < o; e++) v.has(i[e]) || y.push(e);
		let b = s.get(e) ?? -1, x = s.get(a) ?? -1, S = c.get(e) ?? -1, C = c.get(a) ?? -1, w = b >= 0 ? n.get(e) ?? null : null, T = x >= 0 ? n.get(a) ?? null : null;
		m += y.length, p.push({
			ea: g,
			eb: _,
			ai: b,
			bi: x,
			agi: S,
			bgi: C,
			aIg: w === null ? S : c.get(w) ?? S,
			bIg: T === null ? C : c.get(T) ?? C,
			fg: Int32Array.from(y)
		});
	}
	let h = p.length, g = new Int32Array(h), _ = new Int32Array(h), v = new Int32Array(h), y = new Int32Array(h), b = new Int32Array(h), x = new Int32Array(h), S = new Int32Array(h), C = new Int32Array(h), w = new Int32Array(h), T = new Int32Array(h), E = new Int32Array(m), D = new Int32Array(h), O = new Int32Array(h), k = 0;
	for (let e = 0; e < h; e++) {
		let t = p[e];
		if (g[e] = t.ea, _[e] = t.eb, v[e] = t.ai, y[e] = t.bi, b[e] = t.agi, x[e] = t.bgi, S[e] = t.aIg, C[e] = t.bIg, w[e] = k, T[e] = t.fg.length, E.set(t.fg, k), o <= 64) {
			let n = 0, r = 0;
			for (let e = 0; e < t.fg.length; e++) {
				let i = t.fg[e];
				i < 32 ? n |= 1 << i : r |= 1 << i - 32;
			}
			D[e] = n, O[e] = r;
		}
		k += t.fg.length;
	}
	let A = Math.max(64, h * 24 + 64), j = A * 2, M = Math.max(4, h * 2), N = Math.max(2, o * 2);
	return {
		maxE: h,
		nNodes: a,
		nGroups: o,
		directedLinkCount: e.links.length,
		nids: r,
		gids: i,
		lEa: g,
		lEb: _,
		lAi: v,
		lBi: y,
		lAgi: b,
		lBgi: x,
		lAIg: S,
		lBIg: C,
		lFgStart: w,
		lFgLen: T,
		fgFlat: E,
		lFgMaskLo: D,
		lFgMaskHi: O,
		gYBinLo: new Int32Array(rr),
		gYBinHi: new Int32Array(rr),
		gXBinLo: new Int32Array(rr),
		gXBinHi: new Int32Array(rr),
		binOcc: /* @__PURE__ */ new Int32Array(8),
		ncx: new Float64Array(a),
		ncy: new Float64Array(a),
		nbValid: new Uint8Array(a),
		nValidCount: 0,
		ny: xr(a),
		nx: xr(a),
		gx0: new Float64Array(o),
		gy0: new Float64Array(o),
		gx1: new Float64Array(o),
		gy1: new Float64Array(o),
		grx0: new Float64Array(o),
		gry0: new Float64Array(o),
		grx1: new Float64Array(o),
		gry1: new Float64Array(o),
		gValid: new Uint8Array(o),
		hb: Sr(N),
		vb: Sr(N),
		E: 0,
		rIdx: new Int32Array(h),
		rSpan: new Float64Array(h),
		rXlo: new Float64Array(h),
		rYlo: new Float64Array(h),
		rXhi: new Float64Array(h),
		rYhi: new Float64Array(h),
		rX1: new Float64Array(h),
		rY1: new Float64Array(h),
		rX2: new Float64Array(h),
		rY2: new Float64Array(h),
		rLinkIdx: new Int32Array(h),
		ePoolStart: new Int32Array(h),
		ePoolEnd: new Int32Array(h),
		ePoolExtraStart: new Int32Array(h),
		ePoolExtraEnd: new Int32Array(h),
		eChosen: new Int32Array(h),
		eExpanded: new Uint8Array(h),
		nCands: 0,
		cSc: new Float64Array(A),
		cLen: new Float64Array(A),
		cBends: new Int32Array(A),
		cNh: new Int32Array(A),
		cFl: new Float64Array(A),
		ch: Cr(A, j),
		cv: Cr(A, j),
		ah: wr(h, M),
		av: wr(h, M),
		maxNodeH: 0,
		rrScore: new Float64Array(h),
		rrXc: new Float64Array(h),
		rrEi: new Int32Array(h),
		rrOrder: new Int32Array(h),
		eXc: new Float64Array(h),
		eXu: new Int32Array(h)
	};
}
function kr(e, t, n) {
	let r = (e - t) * n | 0;
	return r < 0 ? 0 : Math.min(r, ir);
}
function Ar(e, t, n) {
	let r = 0, i = t;
	for (; r < i;) {
		let t = r + i >>> 1;
		e[t] <= n ? r = t + 1 : i = t;
	}
	return r;
}
function jr(e, t, n, r, i, a) {
	let o = e.count++;
	return e.coord[o] = t, n < r ? (e.lo[o] = n, e.hi[o] = r, e.s0[o] = i, e.s1[o] = a) : (e.lo[o] = r, e.hi[o] = n, e.s0[o] = a, e.s1[o] = i), o;
}
var Mr = 0, Nr = 0, Pr = 0, Fr = 0;
function Ir(e, t, n, r) {
	let i = t ? e.ch : e.cv, a = i.coord, o = i.lo, s = i.hi, c = t ? e.ny : e.nx, l = c.c0, u = c.c1, d = c.o0, f = c.o1, p = c.id, m = e.nValidCount, h = t ? e.hb : e.vb, g = h.coord, _ = h.o0, v = h.o1, y = h.count, b = t ? e.maxNodeH : Un, x = t ? e.gy0 : e.gx0, S = t ? e.gy1 : e.gx1, C = t ? e.gx0 : e.gy0, w = t ? e.gx1 : e.gy1, T = e.fgFlat, E = t ? hr : mr, D = t ? _r : gr, O = m > 0 ? l[0] : Infinity, k = y > 0 ? g[0] : Infinity, A = y > 0 ? g[y - 1] : -Infinity, j = t ? e.ah : e.av, M = j.min, N = j.invBin, P = e.nGroups <= 64, F = t ? e.gYBinLo : e.gXBinLo, I = t ? e.gYBinHi : e.gXBinHi, L = e.binOcc, R = t ? L[0] : L[2], z = t ? L[1] : L[3], B = t ? L[4] : L[6], V = t ? L[5] : L[7], ee = fr, te = pr;
	for (let e = n, t = n + r; e < t; e++) {
		let t = a[e], n = o[e], r = s[e];
		Mr += r - n;
		let i = (t - M) * N | 0;
		i < 0 ? i = 0 : i > ir && (i = ir);
		let c = i < 32 ? 1 << i : 1 << i - 32;
		if (m > 0 && ((i < 32 ? B : V) & c) !== 0 && t > O) {
			let e = Ar(l, m, t - b - 1e-6);
			for (let i = e; i < m && !(l[i] >= t); i++) if (t < u[i] && f[i] > n && d[i] < r) {
				let e = p[i];
				e !== cr && e !== lr && Nr++;
			}
		}
		if (P) for (let e = 0; e < 2; e++) {
			let a = e === 0 ? ee & F[i] : te === 0 ? 0 : te & I[i], o = e === 0 ? 0 : 32;
			for (; a !== 0;) {
				let e = 31 - Math.clz32(a);
				a ^= 1 << e;
				let i = o + e;
				if (x[i] < t && t < S[i]) {
					let e = Math.min(r, w[i]) - Math.max(n, C[i]);
					e > 0 && (Pr += e);
				}
			}
		}
		else for (let e = ur; e < dr; e++) {
			let i = T[e];
			if (x[i] < t && t < S[i]) {
				let e = Math.min(r, w[i]) - Math.max(n, C[i]);
				e > 0 && (Pr += e);
			}
		}
		if (y > 0 && (i < 32 ? R & 1 << i : z & 1 << i - 32) && t + qn > k && t - qn < A && Math.abs(t - E) >= .001 && Math.abs(t - D) >= .001) {
			let e = Ar(g, y, t - qn), i = t + qn;
			for (let t = e; t < y && !(g[t] >= i); t++) {
				let e = Math.min(r, v[t]) - Math.max(n, _[t]);
				e > 0 && (Fr += e);
			}
		}
	}
}
function Lr(e, t, n, r, i, a, o) {
	Mr = 0, Nr = 0, Pr = 0, Fr = 0, n > 0 && Ir(e, !0, t, n), i > 0 && Ir(e, !1, r, i);
	let s = e.nCands++;
	return e.cSc[s] = Mr + a * Yn + Nr * tr + Pr * Xn + Fr * Zn + o, e.cLen[s] = Mr, e.cBends[s] = a, e.cNh[s] = Nr, e.cFl[s] = Pr, e.ch.start[s] = t, e.ch.cnt[s] = n, e.cv.start[s] = r, e.cv.cnt[s] = i, s;
}
function Rr(e, t, n) {
	let r = t ? mr : hr, i = t ? gr : _r, a = t ? hr : mr, o = t ? _r : gr, s = t ? e.ch : e.cv, c = t ? e.cv : e.ch, l = r < i ? 1 : -1, u = jr(s, n, r, i, a > n ? 1 : -1, o > n ? 1 : -1), d = c.count, f = 0;
	return Math.abs(n - a) > 1e-6 && (jr(c, r, a, n, 0, l), f++), Math.abs(n - o) > 1e-6 && (jr(c, i, o, n, 0, -l), f++), Lr(e, t ? u : d, t ? 1 : f, t ? d : u, t ? f : 1, 2, t ? (n > hr ? er : 0) + (_r < n ? er : 0) : 0);
}
function zr(e, t) {
	let n = _r > hr ? 1 : -1, r = gr > mr ? 1 : -1;
	return Lr(e, jr(e.ch, t ? hr : _r, mr, gr, t ? 0 : -n, t ? n : 0), 1, jr(e.cv, t ? gr : mr, hr, _r, t ? -r : 0, t ? 0 : r), 1, 1, (t ? _r < hr : _r > hr) ? er : 0);
}
function Br(e, t, n) {
	let r = t ? mr : hr, i = t ? gr : _r, a = t ? hr : mr, o = t ? _r : gr, s = t ? e.ch : e.cv, c = t ? e.cv : e.ch, l = o > a ? 1 : -1, u = s.count, d = 0;
	Math.abs(n - r) > 1e-6 && (jr(s, a, r, n, 0, l), d++), Math.abs(i - n) > 1e-6 && (jr(s, o, n, i, -l, 0), d++);
	let f = jr(c, n, a, o, n > r ? -1 : 1, i > n ? 1 : -1);
	return Lr(e, t ? u : f, t ? d : 1, t ? f : u, t ? 1 : d, 2, t ? 0 : (n > hr ? er : 0) + (_r < n ? er : 0));
}
function Vr(e, t, n, r, i, a) {
	let o = a << 1, s = e.cnt[n];
	t.cnt[a] = s;
	let c = e.start[n];
	for (let n = 0; n < s; n++) {
		let s = o + n, l = c + n, u = e.coord[l];
		t.coord[s] = u, t.lo[s] = e.lo[l], t.hi[s] = e.hi[l], t.s0[s] = e.s0[l], t.s1[s] = e.s1[l], t.ea[s] = r, t.eb[s] = i, t.ei[s] = a;
		let d = kr(u, t.min, t.invBin);
		t.bin[s] = d;
		let f = t.binHead[d];
		t.prev[s] = -1, t.next[s] = f;
		let p = t.masks;
		f === -1 ? d < 32 ? p[0] |= 1 << d : p[1] |= 1 << d - 32 : t.prev[f] = s, d < 32 ? p[2] |= 1 << d : p[3] |= 1 << d - 32, t.binHead[d] = s;
	}
}
function Hr(e, t) {
	let n = t << 1, r = e.cnt[t], i = e.masks;
	for (let t = 0; t < r; t++) {
		let r = n + t, a = e.prev[r], o = e.next[r], s = e.bin[r];
		s < 32 ? i[2] |= 1 << s : i[3] |= 1 << s - 32, a === -1 ? (e.binHead[s] = o, o === -1 && (s < 32 ? i[0] &= ~(1 << s) : i[1] &= ~(1 << s - 32))) : e.next[a] = o, o !== -1 && (e.prev[o] = a);
	}
	e.cnt[t] = 0;
}
function Ur(e, t, n, r, i) {
	if (i === 0) return e >= 32 ? 0 : n & -1 >>> 31 - Math.min(t, 31) & -1 << e;
	if (t < 32) return 0;
	let a = e > 32 ? e - 32 : 0;
	return r & -1 >>> 31 - (t - 32) & -1 << a;
}
function Wr(e, t, n, r) {
	return Ur(e, t, n, r, 0) !== 0 || Ur(e, t, n, r, 1) !== 0;
}
function Gr(e, t, n, r, i, a, o, s) {
	let c = e.start[r], l = c + e.cnt[r], u = n.min, d = n.invBin, f = t.min, p = t.invBin;
	for (let t = c; t < l; t++) {
		if (Wr(kr(e.lo[t], u, d), kr(e.hi[t], u, d), o, s)) return !0;
		let n = e.coord[t];
		if (Wr(kr(n - Vn, f, p), kr(n + Vn, f, p), i, a)) return !0;
	}
	return !1;
}
function Kr(e, t, n, r, i, a) {
	return Gr(e.ch, e.ah, e.av, t, n, r, i, a) || Gr(e.cv, e.av, e.ah, t, i, a, n, r);
}
function qr(e, t, n, r, i, a, o, s) {
	let c = e.start[r], l = c + e.cnt[r], u = e.coord, d = e.lo, f = e.hi, p = e.s0, m = e.s1, h = n.min, g = n.invBin, _ = n.binHead, v = n.next, y = n.ei, b = n.coord, x = n.lo, S = n.hi, C = n.ea, w = n.eb, T = t.min, E = t.invBin, D = t.binHead, O = t.next, k = t.ei, A = t.coord, j = t.lo, M = t.hi, N = t.s0, P = t.s1, F = t.ea, I = t.eb, L = n.masks[0], R = n.masks[1], z = t.masks[0], B = t.masks[1];
	for (let e = c; e < l; e++) {
		let t = u[e], n = d[e], r = f[e], c = p[e], l = m[e];
		if ((L | R) !== 0) {
			let e = kr(n, h, g), c = kr(r, h, g);
			for (let l = 0; l < 2; l++) {
				let u = Ur(e, c, L, R, l), d = l === 0 ? 0 : 32;
				for (; u !== 0;) {
					let e = 31 - Math.clz32(u);
					u ^= 1 << e;
					let c = d + e;
					for (let e = _[c]; e !== -1; e = v[e]) if (y[e] !== o) {
						let o = b[e];
						if (n < o && o < r && x[e] < t && t < S[e]) {
							let t = C[e], n = w[e];
							if (t === i || t === a || n === i || n === a ? ar += $n : (ar += Qn, or++), ar >= s) return !0;
						}
					}
				}
			}
		}
		if ((z | B) !== 0) {
			let e = kr(t - Vn, T, E), u = kr(t + Vn, T, E);
			for (let d = e; d <= u; d++) if (d < 32 ? z & 1 << d : B & 1 << d - 32) {
				for (let e = D[d]; e !== -1; e = O[e]) if (k[e] !== o) {
					let o = t - A[e];
					if (o > -7 && o < Vn && M[e] > n + 1e-6 && r > j[e] + 1e-6 && Er(n, r, c, l, j[e], M[e], N[e], P[e])) {
						let t = F[e], n = I[e];
						if (t === i || t === a || n === i || n === a ? ar += $n : (ar += Qn, or++), ar >= s) return !0;
					}
				}
			}
		}
	}
	return !1;
}
function Jr(e, t, n, r, i, a) {
	ar = 0, or = 0, e.ch.cnt[t] > 0 && qr(e.ch, e.ah, e.av, t, n, r, i, a) || e.cv.cnt[t] > 0 && qr(e.cv, e.av, e.ah, t, n, r, i, a);
}
var Yr = Infinity, Xr = -Infinity;
function Zr(e, t, n, r, i) {
	let a = t ? e.ny : e.nx, o = t ? e.gy0 : e.gx0, s = t ? e.gy1 : e.gx1, c = t ? e.gx0 : e.gy0, l = t ? e.gx1 : e.gy1, u = t ? e.maxNodeH : Un, d = Infinity, f = -Infinity;
	if (e.nValidCount > 0) {
		let t = Ar(a.c0, e.nValidCount, n - u - 1e-6);
		for (let o = t; o < e.nValidCount; o++) {
			let e = a.c0[o];
			if (e >= n) break;
			let t = a.c1[o];
			if (n < t && a.o1[o] > r && a.o0[o] < i) {
				let n = a.id[o];
				n !== cr && n !== lr && (e < d && (d = e), t > f && (f = t));
			}
		}
	}
	for (let t = ur; t < dr; t++) {
		let a = e.fgFlat[t];
		o[a] < n && n < s[a] && l[a] > r && c[a] < i && (o[a] < d && (d = o[a]), s[a] > f && (f = s[a]));
	}
	Yr = d, Xr = f;
}
var Qr = 0, $r = 0;
function ei(e, t, n, r) {
	n > e.grx1[t] ? Qr = Tr(yr, Qr, e.grx1[t] + Gn) : n < e.grx0[t] && (Qr = Tr(yr, Qr, e.grx0[t] - Gn)), r > e.gry1[t] ? $r = Tr(br, $r, e.gry1[t] + Gn) : r < e.gry0[t] && ($r = Tr(br, $r, e.gry0[t] - Gn));
}
function ti(e, t) {
	vr(e, t);
	let n = sr, r = e.nCands;
	if (Math.abs(_r - hr) <= Bn) {
		let t = (hr + _r) * .5;
		Zr(e, !0, t, Math.min(mr, gr), Math.max(mr, gr));
		let n = Number.isFinite(Yr) ? Yr : t - Wn, r = Number.isFinite(Yr) ? Xr : t + 68;
		Rr(e, !0, n - Gn), Rr(e, !0, r + Gn);
	} else if (Math.abs(gr - mr) <= Bn) {
		let t = (mr + gr) * .5;
		Zr(e, !1, t, Math.min(hr, _r), Math.max(hr, _r));
		let n = Number.isFinite(Yr) ? Yr : t - Hn, r = Number.isFinite(Yr) ? Xr : t + Hn;
		Rr(e, !1, n - Gn), Rr(e, !1, r + Gn);
	} else {
		Br(e, !0, (mr + gr) * .5), Br(e, !1, (hr + _r) * .5);
		let t = Math.min(mr, gr), r = Math.max(mr, gr), i = Math.min(hr, _r), a = Math.max(hr, _r), o = 0, s = 0;
		for (let n = 0; n < 2; n++) Zr(e, !1, n === 0 ? mr : gr, i, a), Number.isFinite(Yr) && (o = Tr(yr, Tr(yr, o, Yr - Gn), Xr + Gn)), Zr(e, !0, n === 0 ? hr : _r, t, r), Number.isFinite(Yr) && (s = Tr(br, Tr(br, s, Yr - Gn), Xr + Gn));
		let c = e.lAIg[n], l = e.lBIg[n];
		Qr = o, $r = s, c >= 0 && c !== l && e.gValid[c] !== 0 && ei(e, c, gr, _r), l >= 0 && l !== c && e.gValid[l] !== 0 && ei(e, l, mr, hr);
		for (let t = 0; t < Qr; t++) Br(e, !0, yr[t]);
		for (let t = 0; t < $r; t++) Br(e, !1, br[t]);
	}
	e.ePoolExtraStart[t] = r, e.ePoolExtraEnd[t] = e.nCands, e.eExpanded[t] = 1;
}
function ni(e, t, n, r, i, a, o) {
	let s = t;
	for (; s > 0 && e.c0[s - 1] > r;) e.id[s] = e.id[s - 1], e.c0[s] = e.c0[s - 1], e.c1[s] = e.c1[s - 1], e.o0[s] = e.o0[s - 1], e.o1[s] = e.o1[s - 1], s--;
	e.id[s] = n, e.c0[s] = r, e.c1[s] = i, e.o0[s] = a, e.o1[s] = o;
}
function ri(e, t, n, r, i) {
	for (let a = 0; a < 2; a++) {
		let o = a === 0 ? t : n, s = e.count++;
		for (; s > 0 && e.coord[s - 1] > o;) e.coord[s] = e.coord[s - 1], e.o0[s] = e.o0[s - 1], e.o1[s] = e.o1[s - 1], s--;
		e.coord[s] = o, e.o0[s] = r, e.o1[s] = i;
	}
}
var ii = (e, t, n, r) => {
	let i = Math.max(e, n), a = Math.min(t, r);
	if (i <= a) {
		let e = (i + a) * .5;
		return [e, e];
	}
	return t < n ? [t, n] : [e, r];
};
function ai(e, t) {
	let { rIdx: n, rSpan: r, rXlo: i, rYlo: a, rXhi: o, rYhi: s } = e;
	for (let e = 1; e < t; e++) {
		let t = n[e], c = r[t], l = i[t], u = a[t], d = o[t], f = s[t], p = e - 1;
		for (; p >= 0;) {
			let e = n[p];
			if ((r[e] - c || i[e] - l || a[e] - u || o[e] - d || s[e] - f) > 0) n[p + 1] = e, p--;
			else break;
		}
		n[p + 1] = t;
	}
}
function oi(e, t, n) {
	let r = -1, i = -1, a = -1, o = -1;
	for (let s = 0; s < n; s++) {
		let n = !1, c = 0;
		for (let n = 0; n < t; n++) {
			let t = e.rIdx[n], l = e.rLinkIdx[t], u = e.eChosen[n];
			s === 0 || Kr(e, u, r, i, a, o) ? (Jr(e, u, e.lEa[l], e.lEb[l], n, 0xde0b6b3a7640000), e.eXc[n] = ar, e.eXu[n] = or) : (ar = e.eXc[n], or = e.eXu[n]), or > 0 && (e.rrScore[c] = -(or * 300 + e.cBends[u] * 40 + e.rSpan[t]), e.rrXc[c] = ar, e.rrEi[c] = n, e.rrOrder[c] = c, c++);
		}
		for (let t = 1; t < c; t++) {
			let n = e.rrOrder[t], r = e.rrScore[n], i = e.rrEi[n], a = t - 1;
			for (; a >= 0;) {
				let t = e.rrOrder[a];
				if (e.rrScore[t] > r || e.rrScore[t] === r && e.rrEi[t] > i) e.rrOrder[a + 1] = t, a--;
				else break;
			}
			e.rrOrder[a + 1] = n;
		}
		e.ah.masks[2] = 0, e.ah.masks[3] = 0, e.av.masks[2] = 0, e.av.masks[3] = 0;
		for (let t = 0; t < c; t++) {
			let r = e.rrOrder[t], i = e.rrEi[r], a = e.rLinkIdx[e.rIdx[i]], o = e.lEa[a], s = e.lEb[a], c = e.eChosen[i], l;
			if (n && Kr(e, c, e.ah.masks[2], e.ah.masks[3], e.av.masks[2], e.av.masks[3])) {
				if (Jr(e, c, o, s, i, 0xde0b6b3a7640000), or === 0) continue;
				l = ar;
			} else l = e.rrXc[r];
			e.eExpanded[i] === 0 && ti(e, i);
			let u = e.cSc[c] + l, d = c;
			for (let t = 0; t < 2; t++) {
				let n = t === 0 ? e.ePoolStart[i] : e.ePoolExtraStart[i], r = t === 0 ? e.ePoolEnd[i] : e.ePoolExtraEnd[i];
				for (let t = n; t < r; t++) {
					if (t === c) continue;
					let n = e.cSc[t];
					n >= u || (Jr(e, t, o, s, i, u - n), n + ar < u && (u = n + ar, d = t));
				}
			}
			d !== c && (e.eChosen[i] = d, Hr(e.ah, i), Hr(e.av, i), Vr(e.ch, e.ah, d, o, s, i), Vr(e.cv, e.av, d, o, s, i), n = !0);
		}
		if (!n) break;
		r = e.ah.masks[2], i = e.ah.masks[3], a = e.av.masks[2], o = e.av.masks[3];
	}
}
function si(e, t, n = nr) {
	let r = Infinity, i = -Infinity, a = Infinity, o = -Infinity, s = 0, c = 0;
	for (let n = 0; n < t.nNodes; n++) {
		let l = e.nodes[t.nids[n]];
		if (!l) {
			t.nbValid[n] = 0;
			continue;
		}
		let u = l.x + l.width * .5, d = l.y + zn, f = u - Hn, p = d - Wn, m = u + Hn, h = l.y + l.height;
		h - p > c && (c = h - p), t.ncx[n] = u, t.ncy[n] = d, t.nbValid[n] = 1, f < r && (r = f), m > i && (i = m), p < a && (a = p), h > o && (o = h), ni(t.ny, s, n, p, h, f, m), ni(t.nx, s, n, f, m, p, h), s++;
	}
	t.nValidCount = s, t.maxNodeH = c, t.hb.count = 0, t.vb.count = 0;
	for (let n = 0; n < t.nGroups; n++) {
		let s = e.groups[t.gids[n]];
		if (!s) {
			t.gValid[n] = 0, t.gx0[n] = Infinity, t.gy0[n] = Infinity, t.gx1[n] = -Infinity, t.gy1[n] = -Infinity;
			continue;
		}
		let c = s.x, l = s.y, u = c + s.width, d = l + s.height;
		t.grx0[n] = c, t.gry0[n] = l, t.grx1[n] = u, t.gry1[n] = d, t.gx0[n] = c + Kn, t.gy0[n] = l + Kn, t.gx1[n] = u - Kn, t.gy1[n] = d - Kn, t.gValid[n] = 1, c < r && (r = c), u > i && (i = u), l < a && (a = l), d > o && (o = d), ri(t.hb, l, d, c, u), ri(t.vb, c, u, l, d);
	}
	Number.isFinite(r) || ([r, i, a, o] = [
		0,
		1e3,
		0,
		1e3
	]), t.av.min = r - 100, t.ah.min = a - 100, t.av.invBin = rr / Math.max(1, i - r + 200), t.ah.invBin = rr / Math.max(1, o - a + 200), t.ah.binHead.fill(-1), t.av.binHead.fill(-1), t.ah.masks.fill(0), t.av.masks.fill(0);
	let l = t.ah.min, u = t.ah.invBin, d = t.av.min, f = t.av.invBin, p = 0, m = 0, h = 0, g = 0;
	if (t.nGroups <= 64) {
		t.gYBinLo.fill(0), t.gYBinHi.fill(0), t.gXBinLo.fill(0), t.gXBinHi.fill(0);
		for (let e = 0; e < t.nGroups; e++) {
			if (t.gValid[e] === 0) continue;
			let n = kr(t.gy0[e], l, u), r = kr(t.gy1[e], l, u), i = kr(t.gx0[e], d, f), a = kr(t.gx1[e], d, f);
			if (e < 32) {
				let o = 1 << e;
				for (let e = n; e <= r; e++) t.gYBinLo[e] = t.gYBinLo[e] | o;
				for (let e = i; e <= a; e++) t.gXBinLo[e] = t.gXBinLo[e] | o;
			} else {
				let o = 1 << e - 32;
				for (let e = n; e <= r; e++) t.gYBinHi[e] = t.gYBinHi[e] | o;
				for (let e = i; e <= a; e++) t.gXBinHi[e] = t.gXBinHi[e] | o;
			}
		}
	}
	for (let e = 0, n = t.hb.count; e < n; e++) {
		let n = t.hb.coord[e], r = kr(n - qn, l, u), i = kr(n + qn, l, u);
		for (let e = r; e <= i; e++) e < 32 ? p |= 1 << e : m |= 1 << e - 32;
	}
	for (let e = 0, n = t.vb.count; e < n; e++) {
		let n = t.vb.coord[e], r = kr(n - qn, d, f), i = kr(n + qn, d, f);
		for (let e = r; e <= i; e++) e < 32 ? h |= 1 << e : g |= 1 << e - 32;
	}
	t.binOcc[0] = p, t.binOcc[1] = m, t.binOcc[2] = h, t.binOcc[3] = g;
	let _ = 0, v = 0, y = 0, b = 0;
	for (let e = 0; e < s; e++) {
		let n = kr(t.ny.c0[e], l, u), r = kr(t.ny.c1[e], l, u);
		for (let e = n; e <= r; e++) e < 32 ? _ |= 1 << e : v |= 1 << e - 32;
		let i = kr(t.nx.c0[e], d, f), a = kr(t.nx.c1[e], d, f);
		for (let e = i; e <= a; e++) e < 32 ? y |= 1 << e : b |= 1 << e - 32;
	}
	t.binOcc[4] = _, t.binOcc[5] = v, t.binOcc[6] = y, t.binOcc[7] = b;
	let x = 0;
	for (let e = 0; e < t.maxE; e++) {
		let n = t.lAi[e], r = t.lBi[e], i = t.lAgi[e], a = t.lBgi[e], o, s, c, l;
		if (n >= 0 && r >= 0) {
			if (t.nbValid[n] === 0 || t.nbValid[r] === 0) continue;
			o = t.ncx[n], s = t.ncy[n], c = t.ncx[r], l = t.ncy[r];
		} else if (n >= 0 && a >= 0) {
			if (t.nbValid[n] === 0 || t.gValid[a] === 0) continue;
			o = t.ncx[n], s = t.ncy[n], c = Math.max(t.grx0[a], Math.min(o, t.grx1[a])), l = Math.max(t.gry0[a], Math.min(s, t.gry1[a]));
		} else if (r >= 0 && i >= 0) {
			if (t.nbValid[r] === 0 || t.gValid[i] === 0) continue;
			c = t.ncx[r], l = t.ncy[r], o = Math.max(t.grx0[i], Math.min(c, t.grx1[i])), s = Math.max(t.gry0[i], Math.min(l, t.gry1[i]));
		} else if (i >= 0 && a >= 0) {
			if (t.gValid[i] === 0 || t.gValid[a] === 0) continue;
			[o, c] = ii(t.grx0[i], t.grx1[i], t.grx0[a], t.grx1[a]), [s, l] = ii(t.gry0[i], t.gry1[i], t.gry0[a], t.gry1[a]);
		} else continue;
		t.rSpan[x] = Math.abs(c - o) + Math.abs(l - s), t.rXlo[x] = Math.min(o, c), t.rXhi[x] = Math.max(o, c), t.rYlo[x] = Math.min(s, l), t.rYhi[x] = Math.max(s, l), t.rX1[x] = o, t.rY1[x] = s, t.rX2[x] = c, t.rY2[x] = l, t.rLinkIdx[x] = e, t.rIdx[x] = x, x++;
	}
	t.E = x, ai(t, x), t.nCands = 0, t.ch.count = 0, t.cv.count = 0;
	for (let e = 0; e < x; e++) {
		vr(t, e);
		let n = sr, r = t.lEa[n], i = t.lEb[n], a = t.nCands;
		if (Math.abs(_r - hr) <= Bn) Lr(t, jr(t.ch, (hr + _r) * .5, mr, gr, 0, 0), 1, t.cv.count, 0, 0, 0);
		else if (Math.abs(gr - mr) <= Bn) {
			let e = jr(t.cv, (mr + gr) * .5, hr, _r, 0, 0);
			Lr(t, t.ch.count, 0, e, 1, 0, er);
		} else zr(t, !0), zr(t, !1);
		let o = t.nCands;
		t.ePoolStart[e] = a, t.ePoolEnd[e] = o, t.ePoolExtraStart[e] = o, t.ePoolExtraEnd[e] = o, t.eExpanded[e] = 0;
		let s = 0xde0b6b3a7640000, c = a, l = 0, u = 0, d = 0;
		for (let n = a; n < o; n++) {
			Jr(t, n, r, i, e, 0xde0b6b3a7640000);
			let a = t.cSc[n] + ar;
			a < s && (s = a, c = n, l = or, u = t.cNh[n], d = t.cFl[n]);
		}
		if (u > 0 || d > 0 || l > 0) {
			ti(t, e);
			for (let n = t.ePoolExtraStart[e], a = t.ePoolExtraEnd[e]; n < a; n++) {
				let a = t.cSc[n];
				a >= s || (Jr(t, n, r, i, e, s - a), a + ar < s && (s = a + ar, c = n));
			}
		}
		t.eChosen[e] = c, Vr(t.ch, t.ah, c, r, i, e), Vr(t.cv, t.av, c, r, i, e);
	}
	oi(t, x, n);
	let S = 0, C = 0, w = 0, { ah: T, av: E } = t, D = (e, t, n) => {
		let r = e.coord[t], i = e.lo[t], a = e.hi[t], o = e.s0[t], s = e.s1[t], c = e.ea[t], l = e.eb[t];
		for (let u = kr(r - Vn, e.min, e.invBin), d = kr(r + Vn, e.min, e.invBin); u <= d; u++) for (let d = e.binHead[u]; d !== -1; d = e.next[d]) {
			if (d <= t || e.ei[d] === n) continue;
			let u = e.ea[d], f = e.eb[d];
			if (u === c || u === l || f === c || f === l) continue;
			let p = r - e.coord[d];
			p > -7 && p < Vn && e.hi[d] > i + 1e-6 && a > e.lo[d] + 1e-6 && Er(i, a, o, s, e.lo[d], e.hi[d], e.s0[d], e.s1[d]) && w++;
		}
	};
	for (let e = 0; e < x; e++) {
		let n = t.eChosen[e];
		S += t.cBends[n] + (t.cNh[n] > 0 || t.cFl[n] > 0 ? 2 : 0), C += t.cLen[n];
		let r = e << 1, i = E.masks[0], a = E.masks[1];
		for (let t = 0, n = T.cnt[e]; t < n; t++) {
			let n = r + t, o = T.coord[n], s = T.lo[n], c = T.hi[n], l = T.ea[n], u = T.eb[n];
			if ((i | a) !== 0) {
				let t = kr(s, E.min, E.invBin), n = kr(c, E.min, E.invBin);
				for (let r = 0; r < 2; r++) {
					let d = Ur(t, n, i, a, r), f = r === 0 ? 0 : 32;
					for (; d !== 0;) {
						let t = 31 - Math.clz32(d);
						d ^= 1 << t;
						let n = f + t;
						for (let t = E.binHead[n]; t !== -1; t = E.next[t]) if (E.ei[t] !== e) {
							let e = E.coord[t];
							if (s < e && e < c && E.lo[t] < o && o < E.hi[t]) {
								let e = E.ea[t], n = E.eb[t];
								e !== l && e !== u && n !== l && n !== u && w++;
							}
						}
					}
				}
			}
			D(T, n, e);
		}
		for (let t = 0, n = E.cnt[e]; t < n; t++) D(E, r + t, e);
	}
	return {
		estY1: Math.log(w + 1) + Math.log(S + 1),
		estCross: w,
		estBends: S,
		estLen: Math.round(C / Jn * 1e3) / 1e3
	};
}
function ci(e, t = null, n = .2) {
	let r = e[0];
	if (!r) return [];
	let i = (e, t) => e < t ? -1 : +(e > t), a = r, o = r.estY1, s = r.estY1;
	for (let t = 1; t < e.length; t++) {
		let n = e[t];
		n.estY1 < o && (o = n.estY1), n.estY1 > s && (s = n.estY1), (n.estY1 < a.estY1 || n.estY1 === a.estY1 && (n.twins > a.twins || n.twins === a.twins && (n.estLen < a.estLen || n.estLen === a.estLen && i(n.key, a.key) < 0))) && (a = n);
	}
	let c = a.key, l = t === null ? s + n + 1 : t, u = e.filter((e) => e.estY1 < l - n - 1e-12).map((e) => e.estY1).sort((e, t) => e - t), d = u.length > 0 ? u[Math.floor(u.length / 4)] : null, f = u.length > 0 ? u[Math.floor(u.length / 2)] : null, p = e.some((e) => e.estY1 <= o + n + 1e-12 && e.estY1 < l - n - 1e-12), m = (e) => e.key === c ? -1 : e.estY1 <= o + n + 1e-12 && (!p || e.estY1 < l - n - 1e-12) ? 0 : d !== null && e.estY1 < l - n - 1e-12 && e.estY1 <= d + 1e-12 ? 1 : f !== null && e.estY1 < l - n - 1e-12 && e.estY1 <= f + 1e-12 ? 2 : e.estY1 < l - n - 1e-12 ? 3 : e.estY1 < l - 1e-12 ? 4 : 5;
	return [...e].sort((e, t) => {
		let n = m(e), r = m(t);
		return n === r ? n === -1 ? i(e.key, t.key) : n <= 4 ? t.twins - e.twins || e.estLen - t.estLen || e.estY1 - t.estY1 || i(e.key, t.key) : e.estY1 - t.estY1 || t.twins - e.twins || e.estLen - t.estLen || i(e.key, t.key) : n - r;
	}).map((e) => e.key);
}
function li(e) {
	let t = "nNodes" in e ? e.nNodes : e.nodes.length, n = "directedLinkCount" in e ? e.directedLinkCount : e.links.length;
	return {
		tHeadLayoutMs: Math.max(.2, .0035 * n * n + .05 * t),
		tHeadRouteMs: Math.max(.2, .0045 * n * n * Math.sqrt(n)),
		tEstPerCandMs: Math.max(.002, 45e-6 * n * n + 3e-4 * n)
	};
}
var ui = /* @__PURE__ */ new WeakMap(), di = /* @__PURE__ */ new WeakMap();
function fi(e) {
	let t = ui.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
	for (let t = 0; t < e.groups.length; t++) {
		let r = e.groups[t];
		n.set(r.id, r), i.set(r.id, t), a.set(r.id, []), o.set(r.id, []), s.set(r.id, [r.id]), c.set(r.id, []), l.set(r.id, []);
	}
	for (let t of e.groups) if (t.parentId !== void 0 && n.has(t.parentId)) {
		a.get(t.parentId)?.push(t.id);
		for (let e = t.parentId; e !== void 0; e = n.get(e)?.parentId) s.get(e)?.push(t.id);
	}
	let u = !1, d = e.groups.length;
	for (let t = 0; t < e.nodes.length; t++) {
		let a = e.nodes[t];
		if (r.set(a.id, a), i.set(a.id, d + t), a.mount === "border" && (u = !0), a.parentId !== void 0 && n.has(a.parentId)) {
			a.mount !== "border" && o.get(a.parentId)?.push(a);
			for (let e = a.parentId; e !== void 0; e = n.get(e)?.parentId) c.get(e)?.push(a.id), l.get(e)?.push(a);
		}
	}
	let f = {
		groupById: n,
		nodeById: r,
		declOrder: i,
		childGroups: a,
		directNonMountNodes: o,
		descGroups: s,
		descNodeIds: c,
		descNodes: l,
		hasBorderMounts: u
	};
	return ui.set(e, f), f;
}
function pi(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity, a = 0;
	for (let o of [e.nodes, e.groups]) for (let e in o) {
		let s = o[e];
		if (!s) continue;
		s.x < t && (t = s.x), s.y < n && (n = s.y);
		let c = K(s), l = q(s);
		c > r && (r = c), l > i && (i = l), a++;
	}
	if (a === 0) return {
		x: 0,
		y: 0,
		width: 0,
		height: 0,
		area: 0
	};
	let o = Math.max(0, r - t), s = Math.max(0, i - n);
	return {
		x: t,
		y: n,
		width: o,
		height: s,
		area: o * s
	};
}
function mi(e, t, n) {
	return n ? n.has(t) ? e.groups[t] : e.nodes[t] : e.groups[t] ?? e.nodes[t];
}
function hi(e, t, n) {
	let r = [];
	for (let i of e.groups) (i.parentId ?? null) === n && i.id in t.groups && r.push(i.id);
	for (let i of e.nodes) (i.parentId ?? null) === n && i.mount !== "border" && i.id in t.nodes && r.push(i.id);
	return r;
}
function gi(e, t, n, r, i) {
	if (r === 0 && i === 0) return;
	let a = "groupById" in t ? t : fi(t);
	if (a.groupById.has(n)) {
		for (let t of a.descGroups.get(n) ?? []) {
			let n = e.groups[t];
			n && (n.x += r, n.y += i);
		}
		for (let t of a.descNodeIds.get(n) ?? []) {
			let n = e.nodes[t];
			n && (n.x += r, n.y += i);
		}
	} else {
		let t = e.nodes[n];
		t && (t.x += r, t.y += i);
	}
}
function _i(e, t, n, r, i) {
	for (let [t, a] of n.groups) e.groups[t] = {
		x: r + a.x,
		y: i + a.y,
		width: a.width,
		height: a.height
	};
	for (let [t, a] of n.nodes) e.nodes[t] = {
		x: r + a.x,
		y: i + a.y,
		width: a.width,
		height: a.height
	};
	e.groups[t] = {
		x: r,
		y: i,
		width: n.width,
		height: n.height
	};
}
function vi(e, t, n) {
	if (t.length < 2) return !0;
	let r = t.map((t) => e.groups[t]).filter((e) => e !== void 0);
	if (r.length !== t.length) return !1;
	for (let e = 0; e < r.length; e++) for (let t = e + 1; t < r.length; t++) if (fn(r[e], r[t])) return !1;
	let i = r[0];
	return r.every((e) => Math.abs(e.y - i.y) <= n && Math.abs(e.height - i.height) <= n) ? !0 : r.every((e) => Math.abs(e.x - i.x) <= n && Math.abs(e.width - i.width) <= n);
}
function yi(e) {
	let t = Infinity, n = Infinity;
	for (let r of [...Object.values(e.groups), ...Object.values(e.nodes)]) r.x < t && (t = r.x), r.y < n && (n = r.y);
	let r = t < G.x ? Math.ceil(G.x - t) : 0, i = n < G.y ? Math.ceil(G.y - n) : 0;
	if (r !== 0 || i !== 0) {
		for (let t of Object.values(e.groups)) t.x += r, t.y += i;
		for (let t of Object.values(e.nodes)) t.x += r, t.y += i;
	}
}
function bi(e, t, n, r, i, a = {}) {
	let o = a.idx ?? fi(e), s = hi(e, t, n), c = a.hGap ?? (n === null ? 60 : 36), l = a.vGap ?? (n === null ? 34 : 22), u = i === "x" ? ["x", "y"] : ["y", "x"], { externalIn: d, externalOut: f } = a;
	for (let e = 0; e < 12; e++) {
		let e = !1;
		for (let n of u) {
			let i = n === "x" ? c : l;
			for (let a of s) {
				let u = mi(t, a, o.groupById);
				if (u) for (let p of s) {
					if (a === p || r.has(p)) continue;
					let s = mi(t, p, o.groupById);
					if (!s || !fn({
						x: u.x - c / 2,
						y: u.y - l / 2,
						width: u.width + c,
						height: u.height + l
					}, s)) continue;
					let m = n === "x" ? u.x : u.y, h = n === "x" ? K(u) : q(u), g = n === "x" ? s.x : s.y, _ = n === "x" ? K(s) : q(s), v = (m + h) / 2, y = (g + _) / 2, b = n === "x" && !!d?.has(p), x = n === "x" && !!f?.has(p);
					if (r.has(a) || b || x) {
						let r = b || !x && y < v, a = r ? _ + i - m : h + i - g;
						if (a > .5) {
							let i = r ? -Math.ceil(a) : Math.ceil(a);
							gi(t, o, p, n === "x" ? i : 0, n === "y" ? i : 0), e = !0;
						}
					} else if (g >= m) {
						let r = h + i - g;
						r > .5 && (gi(t, o, p, n === "x" ? Math.ceil(r) : 0, n === "y" ? Math.ceil(r) : 0), e = !0);
					}
				}
			}
		}
		if (!e) break;
	}
}
function xi(e, t, n, r = {}) {
	let i = r.idx ?? fi(e), a = r.allowShrink ?? !1, o = n;
	for (; o !== null;) {
		let n = t.groups[o], s = i.groupById.get(o);
		if (!n || !s) break;
		let c = hi(e, t, o);
		if (c.length > 0) {
			let l = Infinity, u = Infinity, d = -Infinity, f = -Infinity;
			for (let e of c) {
				let n = mi(t, e, i.groupById);
				if (!n) continue;
				n.x < l && (l = n.x), n.y < u && (u = n.y);
				let r = K(n), a = q(n);
				r > d && (d = r), a > f && (f = a);
			}
			if (Number.isFinite(l) && Number.isFinite(u)) {
				let p = sn(s.label, !!s.icon), m = Math.max(p, Math.ceil(d - l + 32)), h = a ? m : Math.max(n.width, m), g = cn(s.label, h, !!s.icon), _ = n.x + 16, v = n.y + g + 16;
				if (l < _ || a && l > _ + 1) {
					let e = a ? Math.round(_ - l) : Math.ceil(_ - l);
					if (e !== 0) {
						for (let n of c) gi(t, i, n, e, 0);
						d += e;
					}
				}
				if (u < v || a && u > v + 1) {
					let e = a ? Math.round(v - u) : Math.ceil(v - u);
					if (e !== 0) {
						for (let n of c) gi(t, i, n, 0, e);
						f += e;
					}
				}
				let y = Math.max(a ? p : h, Math.ceil(d + 16 - n.x)), b = cn(s.label, y, !!s.icon), x = Math.max(b + 32, Math.ceil(f + 16 - n.y)), S = a ? x : Math.max(n.height, x), C = y > n.width + .5 || S > n.height + .5;
				n.width = y, n.height = S;
				let w = s.parentId ?? null;
				C && bi(e, t, w, /* @__PURE__ */ new Set([o]), "y", {
					idx: i,
					externalIn: w === null ? r.externalIn : void 0,
					externalOut: w === null ? r.externalOut : void 0
				});
			}
		}
		o = s.parentId ?? null;
	}
}
function Si(e) {
	let t = di.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = (e, t, r, i) => {
		if (e === t) return;
		let a = `${e}\0${t}`, o = n.get(a);
		o || (o = {
			from: e,
			to: t,
			animate: !1,
			solidAnimate: !1,
			hasStatic: !1
		}, n.set(a, o)), r ? (o.animate = !0, i && (o.solidAnimate = !0)) : o.hasStatic = !0;
	};
	for (let t of e.steps) {
		for (let e of t.animations) r(e.from, e.to, !0, e.style === "solid"), e.direction === "bidirectional" && r(e.to, e.from, !0, e.style === "solid");
		for (let e of t.statics) r(e.from, e.to, !1, e.style === "solid"), e.direction === "bidirectional" && r(e.to, e.from, !1, e.style === "solid");
	}
	let i = [...n.values()];
	return di.set(e, i), i;
}
function Ci(e, t, n) {
	let r = fi(e), i = r.groupById.get(t)?.parentId ?? null;
	if ((r.groupById.get(n)?.parentId ?? null) !== i) return !1;
	let a = /* @__PURE__ */ new Set([...r.descNodeIds.get(t) ?? [], ...r.descGroups.get(t) ?? []]), o = /* @__PURE__ */ new Set([...r.descNodeIds.get(n) ?? [], ...r.descGroups.get(n) ?? []]);
	if ((r.descNodeIds.get(t)?.length ?? 0) === 0 || (r.descNodeIds.get(n)?.length ?? 0) === 0) return !1;
	let s = Si(e);
	if (s.some((e) => e.hasStatic && (a.has(e.from) && o.has(e.to) || o.has(e.from) && a.has(e.to)))) return !1;
	let c = /* @__PURE__ */ new Map();
	for (let t of e.groups) if ((t.parentId ?? null) === i) {
		for (let e of r.descNodeIds.get(t.id) ?? []) c.set(e, t.id);
		for (let e of r.descGroups.get(t.id) ?? []) c.set(e, t.id);
	}
	for (let t of e.nodes) (t.parentId ?? null) === i && c.set(t.id, t.id);
	let l = /* @__PURE__ */ new Map();
	for (let e of s) {
		if (!e.solidAnimate) continue;
		let t = c.get(e.from), n = c.get(e.to);
		if (!t || !n || t === n) continue;
		let r = l.get(t);
		r || (r = /* @__PURE__ */ new Set(), l.set(t, r)), r.add(n);
	}
	let u = (e) => {
		let t = /* @__PURE__ */ new Set([e]), n = [e];
		for (let e = 0; e < n.length; e++) for (let r of l.get(n[e]) ?? []) t.has(r) || (t.add(r), n.push(r));
		return t;
	}, d = u(t), f = u(n), p = (e, t, n, r, i) => {
		if (!t.has(e) || n.has(r)) return !1;
		for (let e of s) {
			if (!e.animate || !i.has(e.to) || i.has(e.from)) continue;
			let n = c.get(e.from);
			if (n === void 0 || !t.has(n)) return !1;
		}
		return !0;
	};
	return p(n, d, f, t, o) || p(t, f, d, n, a);
}
// src/layout/links.ts
var wi = /* @__PURE__ */ new WeakMap();
function Ti(e) {
	let t = wi.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of Kt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return wi.set(e, r), r;
}
function Ei(e, t) {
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
function Di(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function Oi(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function ki(e, t) {
	return Di(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * Di(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && Di(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * Di(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
function Ai(e) {
	let t = e.length, n = 0;
	for (let r = 0; r < t; r++) {
		let i = e[r], a = i.ax, o = i.ay, s = i.bx, c = i.by, l = Math.min(a, s), u = Math.max(a, s), d = Math.min(o, c), f = Math.max(o, c), p = s - a, m = c - o, h = i.from, g = i.to;
		for (let i = r + 1; i < t; i++) {
			let t = e[i], r = t.ax, _ = t.bx;
			if (Math.max(r, _) <= l || Math.min(r, _) >= u) continue;
			let v = t.ay, y = t.by;
			if (Math.max(v, y) <= d || Math.min(v, y) >= f || h === t.from || h === t.to || g === t.from || g === t.to) continue;
			let b = p * (v - o) - m * (r - a), x = p * (y - o) - m * (_ - a);
			if (b > 0 && x < 0 || b < 0 && x > 0) {
				let e = _ - r, t = y - v, i = e * (o - v) - t * (a - r), l = e * (c - v) - t * (s - r);
				(i > 0 && l < 0 || i < 0 && l > 0) && n++;
			}
		}
	}
	return n;
}
function ji(e, t) {
	return Ai(Ei(Ti(e), t));
}
var Mi = /* @__PURE__ */ new WeakMap();
function Ni(e, t) {
	let n = Mi.get(e);
	if (!n) {
		n = [];
		for (let t = 0; t < e.length; t++) {
			let r = e[t];
			r && r.role === "primary" && n.push([r.from, r.to]);
		}
		Mi.set(e, n);
	}
	return Ai(Ei(n, t));
}
// src/layout/leafReshape.ts
var Pi = 36, Fi = 14;
function Ii(e) {
	let t = fi(e), n = /* @__PURE__ */ new Map(), r = (e, t, r, i) => {
		if (e === t) return;
		let a = `${e}\0${t}`, o = n.get(a);
		o ? (r || i) && n.set(a, {
			from: e,
			to: t,
			animate: o.animate || r,
			bidir: o.bidir || i
		}) : n.set(a, {
			from: e,
			to: t,
			animate: r,
			bidir: i
		});
	};
	for (let t of e.steps) {
		for (let e of t.animations) r(e.from, e.to, !0, e.direction === "bidirectional");
		for (let e of t.statics) r(e.from, e.to, !1, e.direction === "bidirectional");
	}
	return {
		tree: t,
		groupById: t.groupById,
		nodeById: t.nodeById,
		declOrder: t.declOrder,
		childGroups: t.childGroups,
		directNonMountNodes: t.directNonMountNodes,
		descGroups: t.descGroups,
		descNodes: t.descNodeIds,
		edges: [...n.values()],
		loopRoom: un(e),
		hasBorderMounts: t.hasBorderMounts
	};
}
function Li(e, t, n) {
	return mi(e, n, t.groupById);
}
function Ri(e) {
	return [e.x + e.width / 2, e.y + e.height / 2];
}
function zi(e) {
	let t = [];
	for (let [n, r] of [["G", e.groups], ["N", e.nodes]]) {
		let e = Object.keys(r).sort();
		for (let i of e) {
			let e = r[i];
			t.push(`${n}:${i}:${Math.round(e.x)},${Math.round(e.y)},${Math.round(e.width)},${Math.round(e.height)}`);
		}
	}
	return t.join("|");
}
function Bi(e, t, n, r) {
	let i = Math.max(1, Math.min(t, n)), a = Math.ceil(t / i), o = i * W.width + Math.max(0, i - 1) * Pi, s = a * W.height + Math.max(0, a - 1) * (Fi + r), c = o + 32, l = Math.max(c, sn(e.label, !!e.icon)), u = 16 + Math.round((l - c) / 2), d = cn(e.label, l, !!e.icon) + 16 + r;
	return {
		width: l,
		height: d + s + 16,
		padLeft: u,
		head: d,
		rows: a,
		effCols: i
	};
}
function Vi(e, t) {
	let n = new Set(e), r = new Map(e.map((e) => [e, []])), i = new Map(e.map((e) => [e, 0])), a = !1;
	for (let e of t) {
		if (!n.has(e.from) || !n.has(e.to) || e.from === e.to) continue;
		a = !0;
		let t = r.get(e.from);
		t && !t.includes(e.to) && (t.push(e.to), i.set(e.to, (i.get(e.to) ?? 0) + 1));
	}
	if (!a) return {
		hasIntra: !1,
		isAcyclic: !0,
		maxRank: 0,
		rank: new Map(e.map((e) => [e, 0])),
		adj: r
	};
	let o = new Map(e.map((e) => [e, 0])), s = e.filter((e) => (i.get(e) ?? 0) === 0), c = 0;
	for (let e = 0; e < s.length; e++) {
		let t = s[e];
		c++;
		let n = o.get(t) ?? 0;
		for (let e of r.get(t) ?? []) {
			(o.get(e) ?? 0) < n + 1 && o.set(e, n + 1);
			let t = (i.get(e) ?? 1) - 1;
			i.set(e, t), t === 0 && s.push(e);
		}
	}
	let l = 0;
	for (let e of o.values()) e > l && (l = e);
	return {
		hasIntra: !0,
		isAcyclic: c === e.length,
		maxRank: l,
		rank: o,
		adj: r
	};
}
function Hi(e, t, n) {
	if ((e.childGroups.get(t)?.length ?? 0) > 0) return !1;
	let r = e.directNonMountNodes.get(t) ?? [];
	if (r.length < 2 || r.length > 8) return !1;
	let i = Vi(r.map((e) => e.id), e.edges);
	if (!i.hasIntra) return !0;
	if (!i.isAcyclic) return !1;
	let a = Math.max(1, Math.min(r.length, n));
	return Math.ceil(r.length / a) === 1 || a === 1;
}
function Ui(e) {
	let t = [], n = [], r = new Uint8Array(e), i = () => {
		if (n.length === e) t.push([...n]);
		else for (let t = 0; t < e; t++) r[t] || (r[t] = 1, n.push(t), i(), n.pop(), r[t] = 0);
	};
	return i(), t;
}
var Wi = /* @__PURE__ */ new Map();
function Gi(e) {
	let t = Wi.get(e);
	return t || (t = Ui(e), Wi.set(e, t)), t;
}
function Ki(e, t, n, r, i, a, o, s, c) {
	let l = n.length, u = /* @__PURE__ */ new Set([t, ...e.descNodes.get(t) ?? []]), d = /* @__PURE__ */ new Map();
	for (let t of n) {
		let n = 0, r = 0, i = 0, a = 0, l = 0, f = 0, p = [];
		for (let s of e.edges) {
			let c;
			if (s.from === t && !u.has(s.to) ? (c = s.to, l++, s.bidir && f++) : s.to === t && !u.has(s.from) && (c = s.from, f++, s.bidir && l++), !c) continue;
			let d = Li(o, e, c);
			if (!d) continue;
			let [m, h] = Ri(d), g = s.animate ? 2 : 1;
			n += m * g, r += h * g, i += g, a++, p.push([
				m,
				h,
				g
			]);
		}
		let m = l > 0 && f === 0 ? -1 : +(f > 0 && l === 0);
		d.set(t, {
			tx: i > 0 ? n / i : s,
			ty: i > 0 ? r / i : c,
			deg: a,
			flowBias: m,
			peers: p
		});
	}
	let f = a >= i, p = Vi(n, e.edges), m = (t, n) => {
		let r = d.get(t), i = d.get(n), a = f ? r?.tx ?? s : r?.ty ?? c, o = f ? i?.tx ?? s : i?.ty ?? c;
		if (Math.abs(a - o) > 1) return a - o;
		let l = f ? r?.ty ?? c : r?.tx ?? s, u = f ? i?.ty ?? c : i?.tx ?? s;
		if (Math.abs(l - u) > 1) return l - u;
		if (f) {
			let e = (r?.flowBias ?? 0) - (i?.flowBias ?? 0);
			if (e !== 0) return e;
		}
		let p = (i?.deg ?? 0) - (r?.deg ?? 0);
		return p === 0 ? (e.declOrder.get(t) ?? 0) - (e.declOrder.get(n) ?? 0) : p;
	};
	if (p.hasIntra) {
		let e = new Map(n.map((e) => [e, 0]));
		for (let [t, n] of p.adj) if (t) for (let t of n) e.set(t, (e.get(t) ?? 0) + 1);
		let t = n.filter((t) => (e.get(t) ?? 0) === 0).sort(m), r = [];
		for (; t.length > 0;) {
			let n = t.shift();
			r.push(n);
			for (let r of p.adj.get(n) ?? []) {
				let n = (e.get(r) ?? 1) - 1;
				e.set(r, n), n === 0 && (t.push(r), t.sort(m));
			}
		}
		if (r.length < l) {
			let e = new Set(r);
			r.push(...n.filter((t) => !e.has(t)).sort(m));
		}
		return r;
	}
	let h = [...n].sort(m);
	if (i >= 2 && a >= 2) {
		let e = [...n].sort((e, t) => {
			let n = d.get(e), r = d.get(t), i = f ? n?.ty ?? c : n?.tx ?? s, a = f ? r?.ty ?? c : r?.tx ?? s;
			return Math.abs(i - a) > 1 ? i - a : m(e, t);
		}), t = [];
		for (let n = 0; n < i; n++) {
			let r = e.slice(n * a, (n + 1) * a).sort(m);
			t.push(...r);
		}
		h = t;
	}
	let g = (e) => {
		let t = [], n = [], i = 0;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], [s, c] = r[a], l = d.get(o);
			if (l) for (let [e, r, a] of l.peers) {
				let l = {
					from: o,
					to: `${Math.round(e)},${Math.round(r)}`,
					ax: s,
					ay: c,
					bx: e,
					by: r
				};
				t.push(l), a > 1 && n.push(l), i += (Math.abs(s - e) + Math.abs(c - r)) * a;
			}
		}
		return [(t.length >= 2 ? Ai(t) : 0) + (n.length >= 2 ? Ai(n) : 0) * 2, i];
	};
	if (l <= 4) {
		let e = [...h], t = e, [n, r] = g(e);
		for (let i of Gi(l)) {
			let a = i.map((t) => e[t]), [o, s] = g(a);
			(o < n || o === n && s < r - 1) && (n = o, r = s, t = a);
		}
		return t;
	}
	let [_, v] = g(h);
	for (let e = 0; e < 3; e++) {
		let e = !1;
		for (let t = 0; t < l; t++) for (let n = t + 1; n < l; n++) {
			let r = h[t];
			h[t] = h[n], h[n] = r;
			let [i, a] = g(h);
			i < _ || i === _ && a < v - 1 ? (_ = i, v = a, e = !0) : (h[n] = h[t], h[t] = r);
		}
		if (!e) break;
	}
	return h;
}
function qi(e, t, n, r, i) {
	let a = i ?? Ii(e), o = a.groupById.get(n);
	if (!o || !(n in t.groups) || !Hi(a, n, r.cols)) return !1;
	let s = a.directNonMountNodes.get(n) ?? [], c = s.length, l = s.map((e) => e.id), u = Math.max(0, ...l.map((e) => a.loopRoom.get(e) ?? 0)), d = Bi(o, c, r.cols, u), f = [];
	for (let e = 0; e < c; e++) {
		let t = Math.floor(e / d.effCols), n = e % d.effCols;
		f.push({
			x: r.x + d.padLeft + n * (W.width + Pi),
			y: r.y + d.head + t * (W.height + Fi + u),
			width: W.width,
			height: W.height
		});
	}
	let p = Ki(a, n, l, f.map(Ri), d.rows, d.effCols, r.peerLayout ?? t, r.x + d.width / 2, r.y + d.height / 2);
	t.groups[n] = {
		x: r.x,
		y: r.y,
		width: d.width,
		height: d.height
	};
	for (let e = 0; e < c; e++) {
		let n = p[e], r = f[e];
		t.nodes[n] = {
			x: r.x,
			y: r.y,
			width: r.width,
			height: r.height
		};
	}
	return !0;
}
function Ji(e, t, n, r) {
	if ((t.childGroups.get(n)?.length ?? 0) > 0) return !1;
	let i = t.directNonMountNodes.get(n) ?? [], a = i.length;
	if (a < 2 || a > 8) return !1;
	let o = e.groups[n];
	if (!o) return !1;
	let s = i.map((e) => e.id), c = [];
	for (let t of s) {
		let n = e.nodes[t];
		if (!n) return !1;
		c.push({
			x: n.x,
			y: n.y,
			width: n.width,
			height: n.height
		});
	}
	let l = c[0];
	if (!c.every((e) => Math.abs(e.width - l.width) <= 1 && Math.abs(e.height - l.height) <= 1)) return !1;
	let u = new Set(c.map((e) => Math.round(e.x / 20))), d = new Set(c.map((e) => Math.round(e.y / 20))), f = Math.max(1, u.size), p = Math.max(1, d.size), m = Vi(s, t.edges);
	if (m.hasIntra && (!m.isAcyclic || f > 1 && p > 1)) return !1;
	c.sort((e, t) => {
		let n = Math.round(e.y / 20) - Math.round(t.y / 20);
		return n === 0 ? e.x - t.x : n;
	});
	let h = Ki(t, n, s, c.map(Ri), p, f, r, o.x + o.width / 2, o.y + o.height / 2), g = !1;
	for (let t = 0; t < a; t++) {
		let n = h[t], r = c[t], i = e.nodes[n];
		(Math.abs(i.x - r.x) > 1 || Math.abs(i.y - r.y) > 1) && (g = !0), e.nodes[n] = {
			x: r.x,
			y: r.y,
			width: r.width,
			height: r.height
		};
	}
	return g;
}
function Yi(e, t, n) {
	let r = (e.directNonMountNodes.get(t) ?? []).length;
	if ((e.childGroups.get(t)?.length ?? 0) > 0 || r < 2 || r > 8) return [0];
	let i = [];
	n === "horiz" ? (r <= 6 && i.push(r), r >= 4 && i.push(Math.ceil(r / 2))) : (r <= 6 && i.push(1), r >= 4 && i.push(2));
	let a = [];
	for (let n of i) !a.includes(n) && Hi(e, t, n) && a.push(n);
	return a.length > 0 ? a : [0];
}
function Xi(e, t, n, r) {
	if (r <= 0) {
		let e = t.groups[n];
		return {
			width: e?.width ?? 200,
			height: e?.height ?? 160
		};
	}
	let i = e.groupById.get(n), a = e.directNonMountNodes.get(n) ?? [];
	if (!i || a.length === 0) return {
		width: 200,
		height: 160
	};
	let o = Math.max(0, ...a.map((t) => e.loopRoom.get(t.id) ?? 0)), s = Bi(i, a.length, r, o);
	return {
		width: s.width,
		height: s.height
	};
}
function Zi(e, t) {
	return t ? e.rev === t.rev ? e.bend === t.bend ? Math.abs(e.m.y1 - t.m.y1) > 1e-9 ? e.m.y1 < t.m.y1 : e.m.crossings === t.m.crossings ? e.m.sharedCrossings === t.m.sharedCrossings ? e.m.railBends === t.m.railBends ? Math.abs(e.m.railLen - t.m.railLen) > .5 ? e.m.railLen < t.m.railLen : e.area < t.area - 1 : e.m.railBends < t.m.railBends : e.m.sharedCrossings < t.m.sharedCrossings : e.m.crossings < t.m.crossings : e.bend < t.bend : e.rev < t.rev : !0;
}
function Qi(e, t, n, r, i, a) {
	return e.crossings > t.crossings || e.sharedCrossings > t.sharedCrossings || e.railBends > t.railBends || e.railLen > t.railLen + .5 ? !1 : e.y1 < t.y1 - 1e-4 || Math.abs(e.y1 - t.y1) <= 1e-4 && (i < a - .05 && e.railLen <= t.railLen + .5 || n < r * .9 && e.railLen <= t.railLen + .5 || e.railLen < t.railLen - 2 && n <= r * 1.02);
}
function $i(e, t) {
	return t ? e.rev === t.rev ? e.bend === t.bend ? Math.abs(e.m.y1 - t.m.y1) > 1e-6 ? e.m.y1 < t.m.y1 : e.m.crossings === t.m.crossings ? e.m.sharedCrossings === t.m.sharedCrossings ? e.m.railBends === t.m.railBends ? Math.abs(e.arDist - t.arDist) > .05 ? e.arDist < t.arDist : Math.abs(e.m.railLen - t.m.railLen) > .5 ? e.m.railLen < t.m.railLen : e.area < t.area - 1 : e.m.railBends < t.m.railBends : e.m.sharedCrossings < t.m.sharedCrossings : e.m.crossings < t.m.crossings : e.bend < t.bend : e.rev < t.rev : !0;
}
function ea(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Set([i, ...n.descNodes.get(i) ?? []]), o = hi(e, t, r), s = /* @__PURE__ */ new Map();
	for (let e of o) if (s.set(e, e), n.groupById.has(e)) {
		for (let t of n.descGroups.get(e) ?? []) s.set(t, e);
		for (let t of n.descNodes.get(e) ?? []) s.set(t, e);
	}
	let c = Infinity, l = -Infinity, u = Infinity, d = -Infinity, f = 0, p = 0, m = 0, h = Infinity, g = -Infinity, _ = Infinity, v = -Infinity;
	for (let e of n.edges) {
		let r = a.has(e.from);
		if (r === a.has(e.to)) continue;
		let o = r ? e.to : e.from, y = Li(t, n, o);
		if (!y) continue;
		let [b, x] = Ri(y);
		b < c && (c = b), b > l && (l = b), x < u && (u = x), x > d && (d = x), f += b, p += x, m++;
		let S = s.get(o);
		if (S && S !== i) {
			let e = Li(t, n, S);
			e && (e.x < h && (h = e.x), K(e) > g && (g = K(e)), e.y < _ && (_ = e.y), q(e) > v && (v = q(e)));
		}
	}
	return {
		minPx: c,
		maxPx: l,
		minPy: u,
		maxPy: d,
		peerSpanX: m > 0 ? l - c : 0,
		peerSpanY: m > 0 ? d - u : 0,
		peerMeanX: m > 0 ? f / m : 0,
		peerMeanY: m > 0 ? p / m : 0,
		pCnt: m,
		sibMinX: h,
		sibMaxR: g,
		sibMinY: _,
		sibMaxB: v
	};
}
function ta(e, t, n, r, i) {
	if (r.scopeId !== null || r.externalIn.size === 0 && r.externalOut.size === 0) return !0;
	let a = Infinity, o = -Infinity, s = Infinity, c = -Infinity;
	for (let r of n) {
		let n = Li(e, t, r);
		n && (n.x < a && (a = n.x), K(n) > o && (o = K(n)), n.y < s && (s = n.y), q(n) > c && (c = q(n)));
	}
	if (!Number.isFinite(a)) return !0;
	for (let n of r.externalIn) {
		let r = Li(e, t, n);
		if (!r) continue;
		let o = r.x <= a + i, c = r.y <= s + i;
		if (!o && !c) return !1;
	}
	for (let n of r.externalOut) {
		let r = Li(e, t, n);
		if (!r) continue;
		let a = K(r) >= o - i, s = q(r) >= c - i;
		if (!a && !s) return !1;
	}
	return !0;
}
function na(e, t, n, r, i) {
	if (r.externalIn.size === 0 && r.externalOut.size === 0) return !0;
	let a = hi(e, t, null).filter((e) => !r.externalIn.has(e) && !r.externalOut.has(e));
	return a.length === 0 || ta(t, n, a, r, i);
}
// src/layout/selectionRule.ts
var J = {
	margin: .2,
	minAspect: 1,
	maxAspect: 4,
	twinJaccardMin: .5,
	twinAlignTolPx: 8,
	blockSepTolPx: 4,
	requireRailLeftNoWorse: !1,
	maxBendsIncrease: 0,
	maxRailLenRatio: 1
};
function ra(e, t) {
	return Math.log(Math.trunc(e) + 1) + Math.log(Math.trunc(t) + 1);
}
function ia(e, t) {
	return e < t ? -1 : +(e > t);
}
function Y(e, t) {
	let n = 10 ** t;
	return Math.round(e * n) / n;
}
function aa(e, t, n) {
	let r = e.get(t);
	r || (r = /* @__PURE__ */ new Set(), e.set(t, r)), r.add(n);
}
function oa(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function X(e) {
	let t = (e) => {
		let t = dn();
		for (let n in e) {
			let r = e[n];
			r && (t[n] = {
				x: r.x,
				y: r.y,
				width: r.width,
				height: r.height
			});
		}
		return t;
	};
	return {
		nodes: t(e.nodes),
		groups: t(e.groups)
	};
}
function sa(e, t) {
	let n = null, r = Math.min(e.length, t.length);
	for (let i = 0; i < r; i++) if (e[i] === t[i]) n = e[i] ?? null;
	else return [
		n,
		e[i],
		t[i]
	];
	return [
		n,
		void 0,
		void 0
	];
}
var ca = (e, t, n = 1) => pn(e, t, -n), la = (e, t, n = 1.5) => e.x - n <= t.x && e.y - n <= t.y && K(t) <= K(e) + n && q(t) <= q(e) + n;
function ua(e) {
	return e !== void 0 && Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.width) && Number.isFinite(e.height);
}
function da(e, t) {
	let n = [], { nodes: r, groups: i } = t, a = (e, t, r) => {
		for (let i of e) {
			let e = t[i.id];
			ua(e) ? (e.width <= 0 || e.height <= 0) && n.push(`nonpositive_${r}:${i.id}`) : n.push(`missing_or_nonfinite_${r}:${i.id}`);
		}
	};
	if (a(e.nodes, r, "node"), a(e.groups, i, "group"), n.length > 0) return n;
	let o = new Map(e.groups.map((e) => [e.id, e])), s = (e) => {
		let t = /* @__PURE__ */ new Set();
		for (let n = e; n !== void 0; n = o.get(n)?.parentId) t.add(n);
		return t;
	}, c = e.nodes;
	for (let e = 0; e < c.length; e++) {
		let t = c[e], i = r[t.id];
		for (let a = e + 1; a < c.length; a++) {
			let e = c[a];
			ca(i, r[e.id]) && n.push(`node_overlap:${t.id},${e.id}`);
		}
	}
	let l = e.groups;
	for (let e of l) if (e.parentId !== void 0) {
		let t = i[e.parentId];
		t && !la(t, i[e.id]) && n.push(`group_outside_parent:${e.id}>${e.parentId}`);
	}
	let u = new Map(l.map((e) => [e.id, s(e.parentId)]));
	for (let e = 0; e < l.length; e++) {
		let t = l[e], r = i[t.id], a = u.get(t.id);
		for (let o = e + 1; o < l.length; o++) {
			let e = l[o];
			!a?.has(e.id) && !u.get(e.id)?.has(t.id) && ca(r, i[e.id]) && n.push(`group_overlap:${t.id},${e.id}`);
		}
	}
	for (let e of c) {
		let t = r[e.id], a = s(e.parentId);
		if (e.parentId !== void 0) {
			let r = i[e.parentId];
			if (r) {
				if (e.mount === "border") {
					let i = t.x + t.width / 2, a = t.y + 50, o = (Math.abs(i - r.x) <= 3 || Math.abs(i - (r.x + r.width)) <= 3) && r.y - 3 <= a && a <= r.y + r.height + 3, s = (Math.abs(a - r.y) <= 3 || Math.abs(a - (r.y + r.height)) <= 3) && r.x - 3 <= i && i <= r.x + r.width + 3;
					!o && !s && n.push(`mount_off_border:${e.id}@${e.parentId}`);
				} else la(r, t) || n.push(`node_outside_parent:${e.id}>${e.parentId}`);
			}
		}
		for (let r of l) !a.has(r.id) && ca(i[r.id], t) && n.push(`node_hits_foreign_group:${e.id},${r.id}`);
	}
	return n;
}
function fa(e) {
	let t = pi(e);
	return [
		t.x,
		t.y,
		t.width,
		t.height
	];
}
function pa(e) {
	let [, , t, n] = fa(e);
	return n <= 0 ? Infinity : t / n;
}
function ma(e, t = J) {
	return e > t.maxAspect ? e / t.maxAspect : e < t.minAspect ? e > 0 ? t.minAspect / e : Infinity : 1;
}
function ha(e, t = J) {
	let n = pa(e);
	return [n >= t.minAspect && n <= t.maxAspect, n];
}
function ga(e) {
	let t = /* @__PURE__ */ new Map(), n = (e, n, r, i) => {
		let a = `${e}\0${n}`, o = t.get(a);
		o ? (r && (o.animate = !0), o.solid = o.solid || i) : t.set(a, {
			from: e,
			to: n,
			animate: r,
			solid: i
		});
	};
	for (let t of e.steps) {
		for (let e of t.animations) n(e.from, e.to, !0, e.style === "solid");
		for (let e of t.statics) n(e.from, e.to, !1, e.style === "solid");
	}
	return [...t.values()];
}
function _a(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var va = /* @__PURE__ */ new WeakMap(), ya = /* @__PURE__ */ new WeakMap();
function ba(e, t = J) {
	if (t === J) {
		let t = va.get(e);
		if (t !== void 0) return t;
	}
	let n = new Map(e.groups.map((e) => [e.id, e])), r = /* @__PURE__ */ new Map();
	for (let t of e.nodes) for (let e = t.parentId; e !== void 0; e = n.get(e)?.parentId) oa(r, e, t);
	let i = ga(e), a = /* @__PURE__ */ new Map();
	for (let t of e.groups) oa(a, t.parentId ?? null, t);
	let o = [];
	for (let [e, n] of a.entries()) for (let a = 0; a < n.length; a++) {
		let s = n[a], c = r.get(s.id) ?? [];
		if (!(c.length < 2)) for (let l = a + 1; l < n.length; l++) {
			let a = n[l], u = r.get(a.id) ?? [];
			if (u.length < 2) continue;
			let d = _a(c), f = _a(u), p = 0, m = 0;
			for (let e of /* @__PURE__ */ new Set([...d.keys(), ...f.keys()])) {
				let t = d.get(e) ?? 0, n = f.get(e) ?? 0;
				p += Math.min(t, n), m += Math.max(t, n);
			}
			if (m === 0) continue;
			let h = p / m;
			if (h < t.twinJaccardMin) continue;
			let g = new Set(c.map((e) => e.id)), _ = new Set(u.map((e) => e.id)), v = i.some((e) => g.has(e.from) && _.has(e.to) && e.animate && e.solid), y = i.some((e) => _.has(e.from) && g.has(e.to) && e.animate && e.solid), b = i.some((e) => !e.animate && (g.has(e.from) && _.has(e.to) || _.has(e.from) && g.has(e.to))), x = (e, t, n, r) => e && !t && !b && !i.some((e) => r.has(e.to) && !r.has(e.from) && !n.has(e.from) && e.animate);
			x(v, y, g, _) || x(y, v, _, g) || o.push({
				a: s.id,
				b: a.id,
				parent: e,
				jaccard: Y(h, 4),
				nodesA: c.length,
				nodesB: u.length
			});
		}
	}
	if (e.groups.some((e) => e.like !== void 0)) {
		let t = (e, t) => {
			for (let r = n.get(t)?.parentId; r !== void 0; r = n.get(r)?.parentId) if (r === e) return !0;
			return !1;
		}, i = /* @__PURE__ */ new Map(), a = (e) => {
			let t = e;
			for (; i.get(t) !== void 0 && i.get(t) !== t;) t = i.get(t);
			return t;
		};
		for (let r of e.groups) {
			let e = r.like;
			if (e === void 0 || !n.has(e) || e === r.id || t(r.id, e) || t(e, r.id)) continue;
			i.has(r.id) || i.set(r.id, r.id), i.has(e) || i.set(e, e);
			let o = a(r.id), s = a(e);
			o !== s && i.set(s, o);
		}
		let s = /* @__PURE__ */ new Map();
		for (let e of i.keys()) oa(s, a(e), e);
		let c = new Map(o.map((e) => [e.a < e.b ? `${e.a}\0${e.b}` : `${e.b}\0${e.a}`, e]));
		for (let t of s.values()) if (!(t.length < 2)) for (let i = 0; i < t.length; i++) for (let a = i + 1; a < t.length; a++) {
			let s = t[i], l = t[a], u = n.get(s), d = n.get(l);
			if (!u || !d || (u.parentId ?? null) !== (d.parentId ?? null)) continue;
			let f = r.get(s) ?? [], p = r.get(l) ?? [];
			if (Ci(e, s, l)) continue;
			let m = s < l ? `${s}\0${l}` : `${l}\0${s}`, h = c.get(m);
			if (h) h.explicit = !0;
			else {
				let e = {
					a: s,
					b: l,
					parent: u.parentId ?? null,
					jaccard: 1,
					nodesA: f.length,
					nodesB: p.length,
					explicit: !0
				};
				o.push(e), c.set(m, e);
			}
		}
	}
	return t === J && va.set(e, o), o;
}
function xa(e, t, n, r = J.twinAlignTolPx) {
	let i = e.groups[t], a = e.groups[n];
	return !i || !a ? !1 : Math.abs(i.x - a.x) <= r && Math.abs(i.x + i.width - (a.x + a.width)) <= r || Math.abs(i.y - a.y) <= r && Math.abs(i.y + i.height - (a.y + a.height)) <= r;
}
function Sa(e, t, n = J.twinAlignTolPx) {
	let r = 0;
	for (let i of t) xa(e, i.a, i.b, n) && r++;
	return r;
}
function Ca(e, t, n = J.twinAlignTolPx) {
	let r = [];
	for (let i of t) xa(e, i.a, i.b, n) || r.push([i.a, i.b]);
	return [r.length === 0, r];
}
function wa(e, t, n) {
	return `${e ?? ""}\0${t}\0${n}`;
}
function Ta(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = [];
	for (let t of e) r.has(t) || (r.set(t, 0), i.push(t));
	for (let e = 0; e < i.length; e++) {
		let a = i[e], o = (r.get(a) ?? 0) + 1;
		for (let e of t.get(a) ?? []) n?.has(e) || r.has(e) || (r.set(e, o), i.push(e));
	}
	return r;
}
function Ea(e, t) {
	return e[0] - t[0] || e[1] - t[1] || e[2] - t[2];
}
function Da(e) {
	let t = ya.get(e);
	if (t !== void 0) return t;
	let n = Oa(e);
	return ya.set(e, n), n;
}
function Oa(e) {
	let t = new Map(e.nodes.map((e) => [e.id, e])), n = new Map(e.groups.map((e) => [e.id, e])), r = (e, n) => e !== n && t.has(e) && t.has(n), i = (e) => ({
		enabled: e,
		nodeEdges: [],
		paths: [],
		blockEdges: [],
		cyclicBlockEdges: /* @__PURE__ */ new Set(),
		wrapEligibleBlockEdges: /* @__PURE__ */ new Set()
	}), a = e.steps, o = [], s = (e) => {
		for (let t = 0; t < a.length; t++) {
			let n = a[t], i = e ? n.statics : n.animations;
			for (let n = 0; n < i.length; n++) {
				let a = i[n];
				a && r(a.from, a.to) && (e && a.direction === "bidirectional" || o.push({
					si: t,
					sti: n,
					from: a.from,
					to: a.to,
					dashed: a.style === "dashed"
				}));
			}
		}
	};
	s(!1);
	let c = !1;
	if (o.length === 0 && (s(!0), c = o.length > 0), o.length === 0) return i(!1);
	let l = o.filter((e) => !e.dashed), u = l.length > 0 ? l : o, d = /* @__PURE__ */ new Map();
	for (let e of u) d.has(e.from) || d.set(e.from, [
		e.si,
		e.sti,
		0
	]), d.has(e.to) || d.set(e.to, [
		e.si,
		e.sti,
		1
	]);
	let f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Map();
	for (let e = 0; e < a.length; e++) {
		let t = a[e];
		if (!c) for (let e of t.statics) r(e.from, e.to) && e.direction !== "bidirectional" && f.add(e.to);
		for (let n of c ? t.statics : t.animations) r(n.from, n.to) && n.style === "solid" && n.direction !== "bidirectional" && oa(p, n.to, e);
	}
	let m = (e) => {
		if (f.has(e)) return !1;
		let t = p.get(e);
		return !t || t.length === 0 || (d.get(e)?.[0] ?? 999999) === 0 && t.every((e) => e > 0);
	}, h = /* @__PURE__ */ new Map();
	for (let e of t.keys()) {
		let r = [e];
		for (let i = t.get(e)?.parentId; i !== void 0; i = n.get(i)?.parentId) r.push(i);
		r.reverse(), h.set(e, r);
	}
	let g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map(), y = [];
	for (let e of u) {
		let { from: t, to: n } = e, r = `${t}\0${n}`;
		if (v.has(r)) continue;
		let i = d.get(t), a = d.get(n);
		i && a && Ea(a, i) < 0 && !m(t) || Ta([n], g).has(t) || (aa(g, t, n), oa(_, t, n), v.set(r, e.si), y.push([
			t,
			n,
			e.si
		]));
	}
	if (y.length === 0) return i(!0);
	let b = /* @__PURE__ */ new Map();
	for (let [e, t, n] of y) {
		let [r, i, a] = sa(h.get(e) ?? [], h.get(t) ?? []);
		if (i === void 0 || a === void 0) continue;
		let o = b.get(r);
		o || (o = /* @__PURE__ */ new Map(), b.set(r, o));
		let s = `${i}\0${a}`, c = o.get(s);
		(!c || n < c[2]) && o.set(s, [
			i,
			a,
			n
		]);
	}
	let x = /* @__PURE__ */ new Set();
	for (let [e, t] of b.entries()) {
		let n = [];
		for (let [r, i, a] of t.values()) {
			let o = t.get(`${i}\0${r}`);
			o !== void 0 && a >= o[2] ? x.add(wa(e, r, i)) : n.push([r, i]);
		}
		let r = /* @__PURE__ */ new Map();
		for (let [e, t] of n) aa(r, e, t);
		for (let [t, i] of n) Ta([i], r).has(t) && x.add(wa(e, t, i));
	}
	let S = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Set();
	for (let [e, t] of y) S.set(t, (S.get(t) ?? 0) + 1), C.add(e), C.add(t);
	let w = [...C].filter((e) => (S.get(e) ?? 0) === 0 && m(e));
	w.length === 0 && (w = [...C].filter((e) => (S.get(e) ?? 0) === 0), w.length === 0 && (w = [...C]));
	let T = (e) => d.get(e) ?? [
		999999,
		999999,
		9
	], E = (e, t) => Ea(T(e), T(t));
	w.sort(E);
	for (let e of _.values()) e.sort(E);
	let D = /* @__PURE__ */ new Map(), O = (e) => {
		let t = D.get(e);
		if (t) return t;
		let n = [
			0,
			1,
			[e]
		];
		for (let t of _.get(e) ?? []) {
			let r = v.get(`${e}\0${t}`) ?? 0, [i, a, o] = O(t), s = 1 / (1 + r) + i, c = 1 + a;
			(s > n[0] || s === n[0] && c > n[1]) && (n = [
				s,
				c,
				[e, ...o]
			]);
		}
		return D.set(e, n), n;
	}, k = O(w[0]);
	for (let e = 1; e < w.length; e++) {
		let t = O(w[e]);
		(t[0] > k[0] || t[0] === k[0] && t[1] > k[1]) && (k = t);
	}
	let A = new Set(k[2]), j = Math.min(...w.map((e) => T(e)[0])), M = [], N = [];
	for (let e of w) {
		let [, t, n] = O(e);
		if (t < 2) continue;
		let r = Ta([e], _), i = !1;
		for (let e of r.keys()) if (A.has(e)) {
			i = !0;
			break;
		}
		(i || T(e)[0] === j) && (M.push(e), N.push(n));
	}
	M.length === 0 && (M = w, N = w.filter((e) => O(e)[1] >= 2).map((e) => O(e)[2]));
	let P = new Set(M), F = [...M], I = [], L = /* @__PURE__ */ new Set();
	for (let e = 0; e < F.length; e++) {
		let t = F[e], n = _.get(t) ?? [], r = n.some((e) => (_.get(e)?.length ?? 0) > 0);
		for (let e of n) {
			if (r && (_.get(e)?.length ?? 0) === 0) continue;
			let n = `${t}\0${e}`;
			L.has(n) || (L.add(n), I.push([t, e])), P.has(e) || (P.add(e), F.push(e));
		}
	}
	let R = [], z = /* @__PURE__ */ new Set();
	for (let [e, t] of I) {
		let [n, r, i] = sa(h.get(e) ?? [], h.get(t) ?? []);
		if (r === void 0 || i === void 0) continue;
		let a = wa(n, r, i);
		x.has(a) || z.has(a) || (z.add(a), R.push({
			scope: n,
			fromBlock: r,
			toBlock: i,
			fromNode: e,
			toNode: t
		}));
	}
	let B = /* @__PURE__ */ new Map();
	for (let e of a) for (let t of [e.animations, e.statics]) for (let e of t) {
		if (e.style !== "solid" || e.direction === "bidirectional" || !r(e.from, e.to)) continue;
		let [t, n, i] = sa(h.get(e.from) ?? [], h.get(e.to) ?? []);
		if (n === void 0 || i === void 0) continue;
		let a = B.get(t);
		a || (a = /* @__PURE__ */ new Map(), B.set(t, a)), aa(a, n, i);
	}
	let V = /* @__PURE__ */ new Set(), ee = /* @__PURE__ */ new Map();
	for (let e of R) oa(ee, e.scope, e);
	for (let [e, t] of ee.entries()) {
		let n = B.get(e);
		if (!n) continue;
		let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
		for (let e of t) i.set(e.fromBlock, (i.get(e.fromBlock) ?? 0) + 1), r.set(e.toBlock, (r.get(e.toBlock) ?? 0) + 1), aa(a, e.toBlock, e.fromBlock), o.add(e.fromBlock), o.add(e.toBlock);
		let s = null;
		for (let c of t) {
			let { fromBlock: t, toBlock: l } = c;
			if ((r.get(t) ?? 0) < 1 || (i.get(l) ?? 0) !== 0) continue;
			let u = Ta(a.get(t) ?? [], a);
			if (u.size === 0) continue;
			if (!s) {
				s = /* @__PURE__ */ new Map();
				for (let [e, t] of n.entries()) for (let n of t) aa(s, n, e);
			}
			let d = Ta([l], n, o), f = Ta(u.keys(), s, o), p = [], m = /* @__PURE__ */ new Map();
			for (let [e, t] of d.entries()) {
				let n = f.get(e);
				e !== l && n !== void 0 && (p.push(e), m.set(e, [n, t]));
			}
			p.length > 0 && (c.wrapEligible = !0, c.wrapAncBlocks = [...u.keys()], c.wrapReturnBlocks = p, c.wrapReturnDist = m, V.add(wa(e, t, l)));
		}
	}
	return {
		enabled: !0,
		nodeEdges: I,
		paths: N,
		blockEdges: R,
		cyclicBlockEdges: x,
		wrapEligibleBlockEdges: V
	};
}
function ka(e, t, n, r = null) {
	if (!t.enabled) return [];
	let i = new Map(e.nodes.map((e) => [e.id, e])), a = new Map(e.groups.map((e) => [e.id, e])), o = new Set(n), s = (e) => {
		if (o.has(e)) return e;
		for (let t = i.get(e)?.parentId; t !== void 0; t = a.get(t)?.parentId) if (o.has(t)) return t;
	}, c = [], l = /* @__PURE__ */ new Set();
	for (let [e, n] of t.nodeEdges) {
		let i = s(e), a = s(n);
		if (i === void 0 || a === void 0 || i === a) continue;
		let o = `${i}\0${a}`, u = wa(r, i, a);
		l.has(o) || t.cyclicBlockEdges.has(u) || (l.add(o), c.push({
			scope: r,
			fromBlock: i,
			toBlock: a,
			fromNode: e,
			toNode: n,
			wrapEligible: t.wrapEligibleBlockEdges.has(u)
		}));
	}
	return c;
}
function Aa(e, t) {
	return e.groups[t] ?? e.nodes[t];
}
function ja(e, t, n, r = J.blockSepTolPx) {
	let i = Aa(e, t), a = Aa(e, n);
	if (!i || !a || i.x + i.width <= a.x + r) return "RIGHT";
	if (a.x + a.width <= i.x + r) return "LEFT";
	if (i.y + i.height <= a.y + r) return "DOWN";
	if (a.y + a.height <= i.y + r) return "UP";
	let o = a.x + a.width / 2 - (i.x + i.width / 2), s = a.y + a.height / 2 - (i.y + i.height / 2);
	return s < 0 && Math.abs(s) > Math.abs(o) ? "UP" : o < 0 && Math.abs(o) >= Math.abs(s) ? "LEFT" : Math.abs(o) >= Math.abs(s) ? "RIGHT" : "DOWN";
}
var Ma = /* @__PURE__ */ new Set();
function Na(e, t, n = J.blockSepTolPx) {
	let r = t.wrapReturnBlocks;
	if (!t.wrapEligible || !r || r.length === 0) return !1;
	for (let i = 0; i < r.length; i++) if (ja(e, t.toBlock, r[i], n) === "LEFT") return !0;
	return !1;
}
function Pa(e, t, n = J.blockSepTolPx) {
	let r = null;
	for (let i = 0; i < t.length; i++) {
		let a = t[i], o = a.wrapReturnBlocks;
		if (!a.wrapEligible || !o || o.length === 0 || ja(e, a.fromBlock, a.toBlock, n) !== "DOWN") continue;
		let s = !1;
		for (let t = 0; t < o.length; t++) {
			let i = o[t];
			ja(e, a.toBlock, i, n) === "LEFT" && (r ??= /* @__PURE__ */ new Set(), r.add(i), s = !0);
		}
		s && r && r.add(a.toBlock);
	}
	return r ?? Ma;
}
function Fa(e, t, n = J) {
	let r = 0, i = 0, a = Pa(e, t, n.blockSepTolPx);
	for (let o of t) {
		let t = ja(e, o.fromBlock, o.toBlock, n.blockSepTolPx), s = o.scope !== null && a.has(o.scope);
		t === "UP" || (s ? t === "RIGHT" : t === "LEFT") ? r++ : t === "DOWN" && !Na(e, o, n.blockSepTolPx) && i++;
	}
	return [r, i];
}
function Ia(e, t, n, r, i, a, o, s, c, l, u) {
	if (e > r + u) return !1;
	let d = Math.max(t, i), f = Math.min(n, a);
	return o >= e - u && s <= r + u && d < f && c < f - u && l > d + u;
}
function La(e, t, n) {
	let r = new Set(e), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o;
	for (let e of t) r.has(e.fromBlock) && r.has(e.toBlock) && (i.add(e.fromBlock), i.add(e.toBlock), o ??= e.scope ?? "(top)", aa(a, e.fromBlock, e.toBlock));
	if (o === void 0) return null;
	let s = e.filter((e) => !i.has(e));
	if (s.length === 0) return null;
	let c = [];
	for (let e of i) for (let t of Ta(a.get(e) ?? [], a).keys()) t !== e && c.push([e, t]);
	return n && n.length > 0 ? {
		scopeName: o,
		mfPairs: c,
		supportBlocks: s,
		mfBlocks: i,
		bridgeExemptions: n
	} : {
		scopeName: o,
		mfPairs: c,
		supportBlocks: s
	};
}
function Ra(e, t, n, r, i) {
	for (let a = 0; a < n.length; a++) {
		let o = Aa(e, n[a]);
		if (o) for (let s = a + 1; s < n.length; s++) {
			let a = Aa(e, n[s]);
			if (a) {
				if (Math.abs(o.y - a.y) <= i && Math.abs(q(o) - q(a)) <= i) {
					let [e, n] = o.x <= a.x ? [o, a] : [a, o], i = Math.min(e.y, n.y), s = Math.max(q(e), q(n));
					if (K(e) <= n.x + r && t.x >= K(e) - r && K(t) <= n.x + r && t.y < s - r && q(t) > i + r) return !0;
				}
				if (Math.abs(o.x - a.x) <= i && Math.abs(K(o) - K(a)) <= i) {
					let [e, n] = o.y <= a.y ? [o, a] : [a, o], i = Math.min(e.x, n.x), s = Math.max(K(e), K(n));
					if (q(e) <= n.y + r && t.y >= q(e) - r && q(t) <= n.y + r && t.x < s - r && K(t) > i + r) return !0;
				}
			}
		}
	}
	return !1;
}
function za(e, t, n, r, i, a, o, s, c) {
	let l = o.bridgeExemptions;
	if (!l || l.length === 0) return !1;
	let u = Aa(e, t), d = Aa(e, n), f = Aa(e, r);
	if (!u || !d || !f) return !1;
	for (let p of l) {
		if (p.bridgeIds.includes(r) && Ra(e, f, p.pairMembers, s, c)) return !0;
		if (p.pairMembers.includes(r) && !p.pairMembers.includes(n)) for (let n of p.pairMembers) {
			if (n === r || n !== t && !o.mfBlocks?.has(n)) continue;
			let l = Aa(e, n);
			if (!l) continue;
			let p = Math.abs(l.x - f.x) <= c && Math.abs(K(l) - K(f)) <= c, m = Math.abs(l.y - f.y) <= c && Math.abs(q(l) - q(f)) <= c;
			if (p || m) {
				if (n === t) return !0;
				if (i === "H") {
					let [e, t] = a ? [d, u] : [u, d];
					if (p && l.x >= K(e) - s && K(l) <= t.x + s) return !0;
					let [n, r] = a ? [f, u] : [u, f];
					if (m && l.x >= K(n) - s && K(l) <= r.x + s) return !0;
				} else if (m && l.y >= q(u) - s && q(l) <= d.y + s || p && l.y >= q(u) - s && q(l) <= f.y + s) return !0;
			}
		}
	}
	return !1;
}
function Ba(e, t, n, r, i, a = J.twinAlignTolPx) {
	let o = (t.bridgeExemptions?.length ?? 0) > 0, s = (e, t, r, i) => i ? Ia(q(e), e.x, K(e), t.y, t.x, K(t), r.y, q(r), r.x, K(r), n) : Ia(K(e), e.y, q(e), t.x, t.y, q(t), r.x, K(r), r.y, q(r), n);
	for (let [c, l] of t.mfPairs) {
		let u = Aa(e, c), d = Aa(e, l);
		if (!u || !d) continue;
		let [f, p] = r ? [d, u] : [u, d];
		for (let m of t.supportBlocks) {
			let h = Aa(e, m);
			h && (!s(f, p, h, !1) || o && za(e, c, l, m, "H", r, t, n, a) || i(c, l, m, "H"), !s(u, d, h, !0) || o && za(e, c, l, m, "V", r, t, n, a) || i(c, l, m, "V"));
		}
	}
}
function Va(e, t, n = J.blockSepTolPx, r = !1, i = J.twinAlignTolPx) {
	let a = 0;
	return Ba(e, t, n, r, () => {
		a++;
	}, i), a;
}
function Ha(e, t, n, r = J.blockSepTolPx, i = !1, a, o = J.twinAlignTolPx) {
	let s = La(t, n, a);
	return s ? Va(e, s, r, i, o) : 0;
}
function Ua(e, t, n, r = J, i) {
	let a = /* @__PURE__ */ new Map();
	for (let e of n) oa(a, e.scope, e);
	let o = Pa(t, n, r.blockSepTolPx), s = 0;
	for (let [n, c] of a.entries()) {
		let a = [...e.groups.filter((e) => (e.parentId ?? null) === n).map((e) => e.id), ...e.nodes.filter((e) => (e.parentId ?? null) === n).map((e) => e.id)];
		s += Ha(t, a, c, r.blockSepTolPx, n !== null && o.has(n), i?.get(n), r.twinAlignTolPx);
	}
	return s;
}
function Wa(e, t, n, r = J, i) {
	let [a, o] = Fa(t, n, r);
	return [a + Ua(e, t, n, r, i), o];
}
function Ga(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = t[n];
		if (r !== i) return typeof r == "number" ? r - i : ia(r, i);
	}
	return 0;
}
function Ka(e, t) {
	let n = (e) => [
		Y(e.x, 2),
		Y(e.y, 2),
		Y(e.width, 2),
		Y(e.height, 2)
	], r = [];
	for (let i of e.groups) {
		let e = t.groups[i.id];
		e && r.push([...n(e), i.label]);
	}
	let i = [];
	for (let r of e.nodes) {
		let e = t.nodes[r.id];
		e && i.push([
			...n(e),
			r.label,
			r.icon.toLowerCase()
		]);
	}
	let a = /* @__PURE__ */ new Map(), o = (e, n, r, i) => {
		let o = t.nodes[e], s = t.nodes[n];
		if (!o || !s) return;
		let c = [
			Y(o.x + o.width / 2, 1),
			Y(o.y + o.height / 2, 1),
			Y(s.x + s.width / 2, 1),
			Y(s.y + s.height / 2, 1),
			r,
			i
		];
		a.set(c.join(","), c);
	};
	for (let t of e.steps) {
		for (let e of t.animations) o(e.from, e.to, 1, +(e.style === "dashed"));
		for (let e of t.statics) o(e.from, e.to, 0, +(e.style === "dashed"));
	}
	let s = [...a.values()].sort(Ga);
	return JSON.stringify({
		g: r.sort(Ga),
		n: i.sort(Ga),
		l: s
	});
}
function qa(e, t, n = J) {
	return !e.structureOk || e.crossings > t.crossings || e.railBends > t.railBends + n.maxBendsIncrease || e.railLen > t.railLen * n.maxRailLenRatio + 1e-9 || e.flowReversals > t.flowReversals || e.flowReversals === t.flowReversals && e.flowBends > t.flowBends || !e.twinsOk || t.aspectDist === 1 && e.aspectDist > 1 + 1e-12 || t.aspectDist > 1 && e.aspectDist > t.aspectDist + 1e-9 ? !1 : !(n.requireRailLeftNoWorse && e.railLeft > t.railLeft + 1e-9);
}
function Ja(e, t, n, r, i, a, o = {}) {
	let s = o.cfg ?? J, c = o.twins ?? ba(e, s), l = o.mainFlowBlockEdges ?? Da(e).blockEdges, u = da(e, n).length === 0, [d, f] = ha(n, s), [p] = Ca(n, o.headAlignedTwins ?? [], s.twinAlignTolPx), [m, h] = Fa(n, l, s), g = m + (o.scopeBlocks ? Ha(n, o.scopeBlocks, l, s.blockSepTolPx) : Ua(e, n, l, s)), _ = ra(r, i), v = {
		cid: t,
		crossings: Math.trunc(r),
		railBends: Math.trunc(i),
		railLen: a,
		railLeft: o.railLeft ?? 0,
		y1: _,
		score: _,
		aspect: f,
		aspectDist: ma(f, s),
		structureOk: u,
		shapeOk: d,
		twinsOk: p,
		alignedTwins: Sa(n, c, s.twinAlignTolPx),
		flowReversals: g,
		flowBends: h,
		flowViolations: g + h,
		paretoOk: u,
		valid: u,
		canonicalKey: Ka(e, n),
		...o.desc === void 0 ? {} : { desc: o.desc }
	};
	return o.headEval !== void 0 && (v.paretoOk = qa(v, o.headEval, s), v.valid = v.paretoOk), v;
}
function Ya(e, t) {
	return e.flowReversals - t.flowReversals || e.flowBends - t.flowBends || t.alignedTwins - e.alignedTwins || Y(e.railLen, 6) - Y(t.railLen, 6) || Y(e.y1, 9) - Y(t.y1, 9) || ia(e.canonicalKey, t.canonicalKey);
}
function Xa(e) {
	if (e.length <= 1) return "single_candidate";
	let t = e, n = (e) => {
		let n = Math.min(...t.map(e));
		t = t.filter((t) => e(t) === n);
	};
	return n((e) => e.flowReversals), n((e) => e.flowBends), t.length === 1 ? "priority_1_flow" : (n((e) => -e.alignedTwins), t.length === 1 ? "priority_2_twins" : (n((e) => Y(e.railLen, 6)), t.length === 1 ? "priority_3_rail_len" : (n((e) => Y(e.y1, 9)), t.length === 1 ? "priority_4_y1" : "priority_5_canonical")));
}
function Za(e, t, n, r = {}) {
	let i = r.cfg ?? J, a = r.twins ?? ba(e, i), o = a.filter((e) => xa(n.layout, e.a, e.b, i.twinAlignTolPx)), s = r.mainFlow ?? Da(e), c = r.scopeBlocks ? ka(e, s, r.scopeBlocks, r.scopeParent ?? null) : s.blockEdges, l = (t, n) => Ja(e, t.id, t.layout, t.crossings, t.railBends, t.railLen, {
		railLeft: t.railLeft ?? 0,
		twins: a,
		headAlignedTwins: o,
		mainFlowBlockEdges: c,
		...r.scopeBlocks ? { scopeBlocks: r.scopeBlocks } : {},
		...n ? { headEval: n } : {},
		...t.desc === void 0 ? {} : { desc: t.desc },
		cfg: i
	}), u = l(n);
	u.paretoOk = !0, u.valid = !0;
	let d = [u], f = /* @__PURE__ */ new Set([u.cid]);
	for (let e of t) f.has(e.id) || (f.add(e.id), d.push(l(e, u)));
	let p = d.filter((e) => e.valid), m = (e) => e.y1 < u.y1 - i.margin - 1e-12, h = [...p].sort((e, t) => Y(e.y1, 9) - Y(t.y1, 9) || Ya(e, t)), g = h[0] ?? u, _ = (e, t, n, r, i) => ({
		selectedId: e.cid,
		selected: e,
		head: u,
		changedFromHead: t,
		reason: n,
		remainingInMargin: r,
		decidedBy: i
	});
	if (!p.some((e) => e.cid !== u.cid && m(e)) || !m(g)) return _(u, !1, "within_margin_keep_head", 0, "keep_head_within_margin");
	let v = h.filter((e) => e.y1 <= g.y1 + i.margin + 1e-12 && m(e)).sort(Ya), y = v[0] ?? u;
	return _(y, y.canonicalKey !== u.canonicalKey, "beat_head_beyond_margin", v.length, Xa(v));
}
// src/layout/flow.ts
var Z = (e, t) => e < t ? Ht(e, t) : Ht(t, e);
function Qa(e, t, n) {
	if (e.role !== "primary") return !1;
	let r = n.get(e.from) ?? e.from, i = n.get(e.to) ?? e.to;
	if (r === i) return !1;
	let a = t.pairFirstStep.get(Z(e.from, e.to)) ?? 0;
	return t.auxiliaryZones.has(r) && !t.auxiliaryZones.has(i) && a >= 2 && (t.zoneStage.get(r) ?? 0) >= (t.zoneStage.get(i) ?? 0);
}
var $a = (e, t) => e < t ? -1 : +(e > t);
function eo(e) {
	let t = Bt(e), n = zt(e.groups), r = new Set(Rt(e.groups).map((e) => e.id)), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	for (let t of e.groups) {
		let e = n.get(t.id) ?? t.id;
		i.set(t.id, e), r.has(t.id) && a.add(t.id);
	}
	for (let n of e.nodes) {
		let e = t.get(n.id), o = e !== void 0 && r.has(e) ? e : n.id;
		i.set(n.id, o), a.add(o);
	}
	return {
		owners: i,
		blockIds: [...a].sort($a)
	};
}
function to(e, t, n) {
	let r = e.get(t);
	r || (r = /* @__PURE__ */ new Set(), e.set(t, r)), r.add(n);
}
function no(e, t, n) {
	if (t === n) return [t];
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set([t]), a = [t];
	for (let t = 0; t < a.length; t++) {
		let o = a[t];
		if (o !== void 0) {
			for (let t of e.get(o) ?? []) if (!i.has(t)) {
				if (i.add(t), r.set(t, o), t === n) {
					let e = [n];
					for (let t = r.get(n); t !== void 0; t = r.get(t)) e.push(t);
					return e.reverse();
				}
				a.push(t);
			}
		}
	}
}
var ro = (e, t, n) => no(e, t, n) !== void 0;
function io(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let i of e.connections) {
		if (i.role !== "primary") continue;
		let a = t.get(i.from) ?? i.from, o = t.get(i.to) ?? i.to;
		if (a === o || e.auxiliaryZones.has(a) || e.auxiliaryZones.has(o)) continue;
		let s = Z(a, o);
		r.has(s) || r.set(s, [a, o]), (e.zoneStage.get(a) ?? 0) < (e.zoneStage.get(o) ?? 0) && to(n, a, o);
	}
	let i = [.../* @__PURE__ */ new Set([...e.zoneStage.keys(), ...t.values()])], a = [];
	for (let [t, o] of r.values()) {
		let r = /* @__PURE__ */ new Set();
		for (let a of i) a === t || a === o || e.auxiliaryZones.has(a) || (ro(n, t, a) && ro(n, a, o) || ro(n, o, a) && ro(n, a, t)) && r.add(a);
		a.push({
			a: t,
			b: o,
			allowed: r
		});
	}
	return a;
}
function ao(e, t, n) {
	let r = 0;
	for (let { a: i, b: a, allowed: o } of e) {
		let e = n?.get(i), s = n?.get(a);
		if (e !== void 0 && s !== void 0 && e !== s) continue;
		let c = t.get(i), l = t.get(a);
		if (!c || !l) continue;
		let u = c.x + c.width / 2, d = l.x + l.width / 2, f = Math.min(u, d), p = Math.max(u, d), m = Math.min(c.y, l.y), h = Math.max(c.y + c.height, l.y + l.height);
		for (let [c, l] of t) {
			if (c === i || c === a || o.has(c)) continue;
			if (n) {
				let t = n.get(c);
				if (t !== void 0 && (e !== void 0 && t !== e || s !== void 0 && t !== s)) continue;
			}
			let t = l.x + l.width / 2;
			t > f && t < p && l.y < h && l.y + l.height > m && r++;
		}
	}
	return r;
}
function oo(e, t = Kt(e)) {
	let n = /* @__PURE__ */ new Set([...e.nodes.map((e) => e.id), ...e.groups.map((e) => e.id)]), { owners: r, blockIds: i } = eo(e), a = /* @__PURE__ */ new Map();
	for (let e of t) e.from !== e.to && n.has(e.from) && n.has(e.to) && a.set(Z(e.from, e.to), e);
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = 0, u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Map(), _ = [], v = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), x = 0, S = !1, C = (e, t, r) => {
		if (e === t || !n.has(e) || !n.has(t)) return;
		let i = Z(e, t);
		a.has(i) && (y.has(i) || (y.set(i, r), b.set(i, x++)));
	}, w = (e, t, n) => {
		ro(f, t, e) || to(f, e, t), h.add(t);
		let i = r.get(e), a = r.get(t);
		if (i !== void 0 && a !== void 0 && i !== a && !ro(p, a, i) && to(p, i, a), !n.has(t)) {
			n.add(t);
			for (let e of m.get(t) ?? []) w(t, e, n);
		}
	}, T = (e) => {
		let t = m.get(e);
		if (!t || t.length === 0) return;
		let n = /* @__PURE__ */ new Set([e]);
		for (let r of t) w(e, r, n);
	}, E = (e) => {
		if (!o.has(e)) {
			o.set(e, l++), h.add(e);
			let t = r.get(e);
			t !== void 0 && s.add(t), T(e);
		}
	}, D = (e, t, n) => {
		let i = Z(e, t);
		if (g.has(i)) return;
		c.has(e) ? c.add(t) : c.delete(t), to(u, e, t), to(f, e, t);
		let a = r.get(e), o = r.get(t);
		a !== void 0 && o !== void 0 && a !== o && (ro(d, o, a) || to(d, a, o), ro(p, o, a) || to(p, a, o)), E(e), E(t), g.set(i, {
			from: e,
			to: t,
			role: "primary",
			direction: n
		});
		let s = Ht(e, t);
		v.has(s) || (v.add(s), _.push([e, t]));
	}, O = 0;
	for (let t of e.steps) {
		if (!(t.statics.some((e) => e.from !== e.to && a.has(Z(e.from, e.to))) || t.animations.some((e) => e.from !== e.to && a.has(Z(e.from, e.to))))) continue;
		let e = O++, i = [];
		for (let r of t.statics) {
			if (C(r.from, r.to, e), r.from === r.to || r.direction !== "forward" || !n.has(r.from) || !n.has(r.to) || !a.has(Z(r.from, r.to))) continue;
			let t = m.get(r.from);
			t ? t.push(r.to) : m.set(r.from, [r.to]), i.push(r.from);
		}
		for (let e of i) h.has(e) && T(e);
		for (let n of t.animations) {
			if (n.from === n.to) continue;
			let t = Z(n.from, n.to);
			if (!a.has(t) || (C(n.from, n.to, e), S = !0, g.has(t))) continue;
			if (n.direction === "bidirectional") {
				let e = r.get(n.from), i = r.get(n.to), a = n.from, l = n.to;
				(ro(f, n.to, n.from) && !ro(f, n.from, n.to) || e !== void 0 && i !== void 0 && e !== i && ro(p, i, e) && !ro(p, e, i)) && (a = n.to, l = n.from);
				let u = r.get(a), d = r.get(l), m = ro(f, l, a), h = u !== void 0 && d !== void 0 && u !== d && s.has(d) && ro(p, d, u);
				m || h ? (g.set(t, {
					from: n.from,
					to: n.to,
					role: "return",
					direction: "bidirectional"
				}), o.has(l) || c.add(l)) : D(a, l, "bidirectional");
				continue;
			}
			let i = ro(f, n.to, n.from), l = r.get(n.from), u = r.get(n.to), d = l !== void 0 && u !== void 0 && l !== u && s.has(u) && ro(p, u, l), m = c.has(n.from) && o.has(n.to);
			i || d || m ? (g.set(t, {
				from: n.from,
				to: n.to,
				role: "return",
				direction: "forward"
			}), o.has(n.to) || c.add(n.to)) : D(n.from, n.to, "forward");
		}
	}
	let k = [];
	for (let [e, t] of a) {
		if (g.has(e)) continue;
		let n = {
			from: t.from,
			to: t.to,
			role: "static",
			direction: t.direction
		};
		g.set(e, n), k.push(n);
	}
	let { egressReturnPairs: A, egressAnchors: j, primaryBackboneAdj: M } = S ? co(_, k) : {
		egressReturnPairs: /* @__PURE__ */ new Set(),
		egressAnchors: /* @__PURE__ */ new Map(),
		primaryBackboneAdj: /* @__PURE__ */ new Map()
	}, N = [..._];
	if (S) for (let e of k) {
		if (M.has(e.from) && M.has(e.to) && ro(M, e.from, e.to) || A.has(Z(e.from, e.to)) || ro(u, e.to, e.from)) continue;
		let t = r.get(e.from), n = r.get(e.to);
		t !== void 0 && n !== void 0 && t !== n && ro(d, n, t) || (to(u, e.from, e.to), N.push([e.from, e.to]));
	}
	else for (let e of k) N.push([e.from, e.to]);
	let P = [...g.values()], { zoneStage: F, auxiliaryZones: I, primaryZonePairs: L } = uo(new Set(Rt(e.groups).map((e) => e.id)), P, r, i, d, S, y, O, A);
	return {
		connections: P,
		byPair: g,
		forwardEdges: N,
		hasAnimate: S,
		zoneStage: F,
		auxiliaryZones: I,
		primaryZonePairs: L,
		pairFirstStep: y,
		pairFirstOrder: b,
		activeStepCount: O,
		egressReturnPairs: A,
		egressAnchors: j,
		primaryBackboneAdj: M
	};
}
function so(e, t, n) {
	if (!n.hasAnimate) return !1;
	if (n.egressReturnPairs?.has(Z(e, t))) return !0;
	let r = n.primaryBackboneAdj;
	return !!(r?.has(e) && r.has(t) && ro(r, e, t));
}
function co(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let [t, a] of e) n.add(t), n.add(a), to(r, t, a), to(i, t, a), to(i, a, t);
	let a = /* @__PURE__ */ new Map();
	for (let e of t) e.direction === "forward" && to(a, e.from, e.to);
	let o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (e.direction !== "forward" || !n.has(e.from) || n.has(e.to)) continue;
		let t = e.from, i = e.to, c = /* @__PURE__ */ new Set([i]), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(), d = [i];
		for (let e = 0; e < d.length; e++) {
			let i = d[e];
			if (i !== void 0) for (let e of a.get(i) ?? []) n.has(e) ? ro(r, e, t) && (u.add(e), to(l, e, i)) : (to(l, e, i), c.has(e) || (c.add(e), d.push(e)));
		}
		if (u.size === 0) continue;
		let f = [...u].sort($a), p = f[0], m = /* @__PURE__ */ new Set(), h = [...f];
		for (let e = 0; e < h.length; e++) {
			let t = h[e];
			if (t !== void 0) for (let e of l.get(t) ?? []) m.has(e) || (m.add(e), h.push(e));
		}
		if (m.has(i)) {
			o.add(Z(t, i));
			for (let e of m) {
				p !== void 0 && !s.has(e) && s.set(e, p);
				for (let t of a.get(e) ?? []) (m.has(t) || u.has(t)) && o.add(Z(e, t));
			}
		}
	}
	return {
		egressReturnPairs: o,
		egressAnchors: s,
		primaryBackboneAdj: i
	};
}
function lo(e, t, n, r) {
	let i = r.connections.filter((e) => n.has(e.from) && n.has(e.to)), a = /* @__PURE__ */ new Map();
	for (let e of i) a.set(Z(e.from, e.to), e);
	let o = i.some((e) => e.role !== "static" && n.get(e.from) !== n.get(e.to)), s = i.filter((e) => e.role === "primary").sort((e, t) => {
		let n = Z(e.from, e.to), i = Z(t.from, t.to), a = r.pairFirstStep.get(n) ?? 0, o = r.pairFirstStep.get(i) ?? 0, s = r.pairFirstOrder?.get(n) ?? 0, c = r.pairFirstOrder?.get(i) ?? 0;
		return a - o || s - c || $a(e.from, t.from) || $a(e.to, t.to);
	}), c = /* @__PURE__ */ new Map();
	for (let e of s) {
		let t = n.get(e.from), r = n.get(e.to);
		t && r && t !== r && !ro(c, r, t) && to(c, t, r);
	}
	let l = r.egressReturnPairs ?? /* @__PURE__ */ new Set(), { zoneStage: u, auxiliaryZones: d, primaryZonePairs: f } = uo(e, i, n, t, c, o, r.pairFirstStep, r.activeStepCount, l);
	return {
		connections: i,
		byPair: a,
		forwardEdges: r.forwardEdges.filter(([e, t]) => n.has(e) && n.has(t)),
		hasAnimate: o,
		zoneStage: u,
		auxiliaryZones: d,
		primaryZonePairs: f,
		pairFirstStep: r.pairFirstStep,
		...r.pairFirstOrder ? { pairFirstOrder: r.pairFirstOrder } : {},
		activeStepCount: r.activeStepCount,
		egressReturnPairs: l,
		...r.egressAnchors ? { egressAnchors: r.egressAnchors } : {},
		...r.primaryBackboneAdj ? { primaryBackboneAdj: r.primaryBackboneAdj } : {}
	};
}
function uo(e, t, n, r, i, a, o, s, c) {
	let l = e, u = /* @__PURE__ */ new Map(), d = new Map(r.map((e) => [e, 0])), f = new Map(r.map((e) => [e, /* @__PURE__ */ new Set()])), p = new Map(r.map((e) => [e, /* @__PURE__ */ new Set()])), m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), _ = (e, t) => {
		let n = g.get(e);
		(n === void 0 || t < n) && g.set(e, t);
	}, v = (e, t, n = 1) => e.set(t, (e.get(t) ?? 0) + n), y = (e, t, n, r = 1) => {
		v(e, t, r), v(e, n, r);
	}, b = /* @__PURE__ */ new Set(), x = new Map(r.map((e) => [e, 0]));
	for (let e of n.values()) v(x, e);
	let S = s >= 4, C = (e) => S ? 1 / (1 + .12 * Math.max(0, e - 2)) : 1, w = new Map(r.map((e) => [e, 0])), T = new Map(r.map((e) => [e, 0])), E = new Map(r.map((e) => [e, 0])), D = new Map(r.map((e) => [e, 0]));
	for (let e of t) {
		let t = n.get(e.from), r = n.get(e.to);
		if (!t || !r) continue;
		if (t === r) {
			if (v(E, t), e.role === "primary") {
				let n = o.get(Z(e.from, e.to)) ?? 0;
				v(D, t, C(n)), _(t, n);
			}
			continue;
		}
		f.get(t)?.add(r), f.get(r)?.add(t);
		let i = Z(e.from, e.to), a = o.get(i) ?? 0, s = 1 / (1 + .05 * a), l = C(a), g = Ht(t, r), x = () => {
			b.add(Z(t, r)), p.get(t)?.add(r), p.get(r)?.add(t);
		};
		if (e.role === "primary") {
			x(), v(u, g), v(m, g, 3 * s);
			let e = Z(t, r);
			h.set(e, Math.min(h.get(e) ?? a, a)), _(t, a), _(r, a), y(d, t, r), y(w, t, r, l);
		} else e.role === "return" ? (x(), y(w, t, r, l)) : c.has(i) || (x(), e.direction !== "bidirectional" && v(m, g, .1 * s), y(T, t, r, l));
	}
	let O = /* @__PURE__ */ new Set();
	if (a) {
		for (let e of l) {
			let t = d.get(e) ?? 0, n = D.get(e) ?? 0, r = w.get(e) ?? 0, i = T.get(e) ?? 0, a = p.get(e)?.size ?? 0, o = (x.get(e) ?? 0) >= 2 && (E.get(e) ?? 0) === 0 ? i > r : i > (r + n) * 2;
			(t === 0 && a >= 2 || o && a >= 3) && O.add(e);
		}
		if (O.size > 0) {
			let e = r.filter((e) => (f.get(e)?.size ?? 0) > 0 && !O.has(e)).length;
			(u.size === 0 || e < 2) && O.clear();
		}
	}
	let k = new Map(r.map((e) => [e, /* @__PURE__ */ new Set()]));
	for (let e of t) {
		if (e.role !== "primary") continue;
		let t = n.get(e.from), r = n.get(e.to);
		t && r && t !== r && !O.has(t) && !O.has(r) && (to(k, t, r), to(k, r, t));
	}
	let A = [], j = /* @__PURE__ */ new Set();
	for (let e of r) for (let t of r) {
		if (e >= t) continue;
		let n = Z(e, t);
		if (j.has(n)) continue;
		j.add(n);
		let r = m.get(Ht(e, t)) ?? 0, o = m.get(Ht(t, e)) ?? 0;
		if (r === 0 && o === 0) continue;
		let s = O.has(e), c = O.has(t), l = u.get(Ht(e, t)) ?? 0, f = u.get(Ht(t, e)) ?? 0, p = l + f > 0;
		if (a && !s && !c && !p && (d.get(e) ?? 0) > 0 && (d.get(t) ?? 0) > 0 && ro(k, e, t)) continue;
		let _ = e, v = t, y = r - o, b = g.get(e), x = g.get(t);
		if (!s && !c && l > 0 && l === f && b !== void 0 && x !== void 0 && b !== x) x < b ? (_ = t, v = e, y = Math.abs(o - r)) : y = Math.abs(r - o);
		else if (o > r) _ = t, v = e, y = o - r;
		else if (r === o) {
			let n = ro(i, e, t);
			ro(i, t, e) && !n && (_ = t, v = e);
		}
		let S = _ === e ? o : r, C = g.get(_), w = g.get(v);
		if (a && !s && !c && p && S === 0 && C !== void 0 && w !== void 0 && C > w && ro(i, v, _)) continue;
		let T = p ? 100 + 10 / (1 + .05 * (h.get(n) ?? 0)) : 0, E = (s || c ? 0 : 1e3) + T + y;
		A.push({
			a: _,
			b: v,
			weight: E,
			primary: p && !s && !c
		});
	}
	A.sort((e, t) => t.weight - e.weight || $a(e.a, t.a) || $a(e.b, t.b));
	let M = new Map(r.map((e) => [e, []])), N = new Map(r.map((e) => [e, /* @__PURE__ */ new Set()])), P = /* @__PURE__ */ new Set();
	for (let e of A) ro(N, e.b, e.a) || (M.get(e.a)?.push(e.b), to(N, e.a, e.b), e.primary && P.add(Ht(e.a, e.b)));
	let F = r.filter((e) => !O.has(e)), I = new Map(r.map((e) => [e, 0]));
	for (let e of F) for (let t of M.get(e) ?? []) O.has(t) || I.set(t, (I.get(t) ?? 0) + 1);
	let L = new Map(r.map((e) => [e, 0])), R = F.filter((e) => (I.get(e) ?? 0) === 0);
	for (let e = 0; e < R.length; e++) {
		let t = R[e];
		if (t !== void 0) for (let e of M.get(t) ?? []) {
			if (O.has(e)) continue;
			L.set(e, Math.max(L.get(e) ?? 0, (L.get(t) ?? 0) + 1));
			let n = (I.get(e) ?? 0) - 1;
			I.set(e, n), n === 0 && R.push(e);
		}
	}
	let z = new Map(L);
	for (let e of F) {
		if ((I.get(e) ?? 0) !== 0 || (M.get(e)?.length ?? 0) !== 0) continue;
		let t = f.get(e);
		if (!t || t.size !== 1) continue;
		let [n] = t;
		n && !O.has(n) && b.has(Z(e, n)) && ((z.get(n) ?? 0) > 0 || $a(n, e) < 0) && L.set(e, (z.get(n) ?? 0) + 1);
	}
	let B = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = n.get(e.from), r = n.get(e.to);
		if (!t || !r || t === r) continue;
		let i = o.get(Z(e.from, e.to)) ?? 0;
		for (let [e, n] of [[t, r], [r, t]]) {
			if (!O.has(e) || O.has(n)) continue;
			let t = B.get(e);
			t || (t = /* @__PURE__ */ new Map(), B.set(e, t));
			let r = C(i);
			r > (t.get(n) ?? 0) && t.set(n, r);
		}
	}
	for (let e of O) {
		let t = B.get(e);
		if (!t || t.size === 0) continue;
		let n = 0, r = 0;
		for (let [e, i] of t) r += (L.get(e) ?? 0) * i, n += i;
		n > 0 && L.set(e, Math.round(r / n));
	}
	for (let e of F) {
		if ((I.get(e) ?? 0) !== 0 || (M.get(e)?.length ?? 0) !== 0) continue;
		let t = f.get(e);
		if (!t || t.size === 0 || [...t].some((e) => !O.has(e))) continue;
		let n = [...t].filter((t) => (u.get(Ht(t, e)) ?? 0) > 0), r = [...t].filter((t) => (u.get(Ht(e, t)) ?? 0) > 0);
		if (n.length > 0) L.set(e, Math.max(...n.map((e) => (L.get(e) ?? 0) + 1)));
		else if (r.length > 0) L.set(e, Math.max(0, Math.min(...r.map((e) => (L.get(e) ?? 0) - 1))));
		else {
			let n = [...t].map((e) => L.get(e) ?? 0);
			L.set(e, Math.round(n.reduce((e, t) => e + t, 0) / n.length));
		}
	}
	return {
		zoneStage: L,
		auxiliaryZones: O,
		primaryZonePairs: P
	};
}
// src/layout/zoneRoles.ts
var fo = /* @__PURE__ */ new WeakMap();
function po(e) {
	let t = fo.get(e);
	if (t) return t;
	let { groupById: n, declOrder: r } = fi(e), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map();
	for (let t of e.groups) t.parentId !== void 0 && i.add(t.parentId), oa(a, t.parentId ?? null, t);
	let o = /* @__PURE__ */ new Map(), s = (e) => {
		let t = e;
		for (let e = n.get(t)?.parentId; e !== void 0; e = n.get(t)?.parentId) t = e;
		return t;
	};
	for (let t of e.groups) o.set(t.id, s(t.id));
	for (let t of e.nodes) o.set(t.id, t.parentId === void 0 ? t.id : s(t.parentId));
	let c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map(), u = (e, t, n, r, i) => {
		if (e === t) return;
		let a = `${e}\0${t}\0${n ? "A" : "S"}`, o = l.get(a);
		o ? (r && (o.solid = !0), i === "bidirectional" && (o.direction = "bidirectional")) : l.set(a, {
			from: e,
			to: t,
			animate: n,
			solid: r,
			direction: i
		}), n && r && (c.add(`${e}\0${t}`), i === "bidirectional" && c.add(`${t}\0${e}`));
	};
	for (let t of e.steps) {
		for (let e of t.animations) u(e.from, e.to, !0, e.style === "solid", e.direction);
		for (let e of t.statics) u(e.from, e.to, !1, e.style === "solid", e.direction);
	}
	let d = {
		groupById: n,
		hasChildGroups: i,
		childrenByParent: a,
		declOrder: r,
		topOwnerOf: o,
		rawEdges: [...l.values()],
		rawSolidDir: c,
		fullFlow: oo(e),
		twins: ba(e),
		mainFlow: Da(e),
		scopeCtxCache: /* @__PURE__ */ new Map(),
		scopeRolesCache: /* @__PURE__ */ new Map()
	};
	return fo.set(e, d), d;
}
function mo(e, t) {
	let n = e.byPeer.get(t);
	return n || (n = {
		inToSelf: 0,
		outFromSelf: 0,
		bidir: 0,
		staticCnt: 0,
		solidAnimIn: 0,
		solidAnimOut: 0,
		total: 0
	}, e.byPeer.set(t, n)), n;
}
function ho(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = (e) => {
		let t = e;
		for (; i.has(t) && i.get(t) !== t;) t = i.get(t);
		let n = e;
		for (; n !== t;) {
			let e = i.get(n);
			i.set(n, t), n = e;
		}
		return t;
	}, o = (e, t) => {
		i.has(e) || i.set(e, e), i.has(t) || i.set(t, t);
		let n = a(e), r = a(t);
		n !== r && i.set(r, n);
	}, s = /* @__PURE__ */ new Set();
	for (let r of e) r.parent === t && n.has(r.a) && n.has(r.b) && (o(r.a, r.b), r.explicit && (s.add(r.a), s.add(r.b)));
	let c = /* @__PURE__ */ new Map();
	for (let e of i.keys()) oa(c, a(e), e);
	let l = (e, t) => (r.get(e) ?? 0) - (r.get(t) ?? 0), u = [];
	for (let e of c.values()) e.length < 2 || (e.sort(l), u.push({
		parentId: t,
		members: e,
		explicitLike: e.some((e) => s.has(e))
	}));
	return u.sort((e, t) => l(e.members[0], t.members[0])), u;
}
function go(e, t) {
	let n = /* @__PURE__ */ new Set(), r = [];
	for (let t of e) n.has(t) || (n.add(t), r.push(t));
	for (let e = 0; e < r.length; e++) {
		let i = r[e];
		for (let e of t.get(i) ?? []) n.has(e) || (n.add(e), r.push(e));
	}
	return n;
}
function _o(e, t, n) {
	let r = t.scopeCtxCache.get(n);
	if (r) return r;
	let i = t.childrenByParent.get(n) ?? [], a = e.nodes.filter((e) => (e.parentId ?? null) === n && e.mount !== "border"), o = new Set(i.map((e) => e.id)), s = [...i.map((e) => e.id), ...a.map((e) => e.id)], c = new Set(s), l = /* @__PURE__ */ new Map(), u = new Map(s.map((e) => [e, 0]));
	for (let r of e.groups) {
		let e = r.id, i = r.id;
		for (; e !== null && e !== n;) i = e, e = t.groupById.get(e)?.parentId ?? null;
		e === n && r.id !== n && c.has(i) && l.set(r.id, i);
	}
	for (let t of e.nodes) if ((t.parentId ?? null) === n) c.has(t.id) && (l.set(t.id, t.id), u.set(t.id, 1));
	else if (t.parentId !== void 0) {
		let e = l.get(t.parentId);
		e !== void 0 && (l.set(t.id, e), u.set(e, (u.get(e) ?? 0) + 1));
	}
	let d = n === null ? t.fullFlow : lo(o, s, l, t.fullFlow), f = ho(t.twins, n, o, t.declOrder), p = /* @__PURE__ */ new Set();
	for (let e of f) for (let t of e.members) p.add(t);
	let m = new Map(s.map((e) => [e, {
		id: e,
		isGroup: o.has(e),
		hasChildren: t.hasChildGroups.has(e),
		nodeCount: u.get(e) ?? 0,
		intraEdges: 0,
		primaryIn: 0,
		primaryOut: 0,
		solidPrimaryIn: 0,
		solidPrimaryOut: 0,
		solidAnimIn: 0,
		solidAnimOut: 0,
		staticIn: 0,
		staticOut: 0,
		bidirAnim: 0,
		bidirStat: 0,
		extSolidPrimaryIn: 0,
		extSolidAnimIn: 0,
		extOut: 0,
		extStaticPeers: /* @__PURE__ */ new Set(),
		sibNbrs: /* @__PURE__ */ new Set(),
		staticSibGroups: /* @__PURE__ */ new Set(),
		primaryOutTargets: /* @__PURE__ */ new Set(),
		nonAuxSibGroups: /* @__PURE__ */ new Set(),
		nonAuxStages: /* @__PURE__ */ new Set(),
		byPeer: /* @__PURE__ */ new Map()
	}]));
	for (let e of d.connections) {
		let n = l.get(e.from), r = l.get(e.to);
		if (!n || !r) continue;
		let i = m.get(n), a = m.get(r);
		if (!i || !a) continue;
		if (n === r) {
			i.intraEdges++;
			continue;
		}
		i.sibNbrs.add(r), a.sibNbrs.add(n);
		let s = t.rawSolidDir.has(`${e.from}\0${e.to}`);
		e.role === "primary" ? (i.primaryOut++, a.primaryIn++, i.primaryOutTargets.add(r), s && (i.solidPrimaryOut++, a.solidPrimaryIn++)) : e.role === "static" && (i.staticOut++, a.staticIn++, o.has(r) && i.staticSibGroups.add(r), o.has(n) && a.staticSibGroups.add(n));
	}
	for (let e of t.rawEdges) {
		let n = l.get(e.from), r = l.get(e.to);
		if (!n && !r || n && r && n === r) continue;
		if (n && !r) {
			let r = m.get(n);
			r && (r.extOut++, e.animate || r.extStaticPeers.add(t.topOwnerOf.get(e.to) ?? e.to));
			continue;
		}
		if (!n && r) {
			let n = m.get(r);
			if (n && (e.animate || n.extStaticPeers.add(t.topOwnerOf.get(e.from) ?? e.from), e.animate && e.solid)) {
				n.extSolidAnimIn++;
				let r = t.fullFlow.byPair.get(Z(e.from, e.to));
				r && r.role === "primary" && n.extSolidPrimaryIn++;
			}
			continue;
		}
		let i = m.get(n), a = m.get(r);
		if (!i || !a) continue;
		let s = mo(i, r), c = mo(a, n);
		s.total++, c.total++, e.direction === "bidirectional" ? (s.bidir++, c.bidir++, e.animate ? (i.bidirAnim++, a.bidirAnim++) : (i.bidirStat++, a.bidirStat++)) : (s.outFromSelf++, c.inToSelf++, e.animate && e.solid && (s.solidAnimOut++, c.solidAnimIn++, i.solidAnimOut++, a.solidAnimIn++)), e.animate || (s.staticCnt++, c.staticCnt++, o.has(r) && i.staticSibGroups.add(r), o.has(n) && a.staticSibGroups.add(n));
	}
	let h = /* @__PURE__ */ new Set();
	for (let e of d.auxiliaryZones) {
		if (p.has(e)) continue;
		let t = m.get(e);
		t && (t.extSolidPrimaryIn > 0 && t.hasChildren && t.intraEdges >= 4 || h.add(e));
	}
	for (let e of s) {
		let t = m.get(e);
		if (t) for (let e of t.sibNbrs) !h.has(e) && o.has(e) && (t.nonAuxSibGroups.add(e), t.nonAuxStages.add(d.zoneStage.get(e) ?? 0));
	}
	let g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Set();
	for (let e of t.mainFlow.blockEdges) e.scope === n && c.has(e.fromBlock) && c.has(e.toBlock) && (v.add(e.fromBlock), v.add(e.toBlock), aa(_, e.fromBlock, e.toBlock), aa(g, e.toBlock, e.fromBlock));
	let y = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set(), x = s.filter((e) => !h.has(e) && (m.get(e)?.sibNbrs.size ?? 0) > 0);
	if (n === null && x.length >= 2) {
		let e = Math.max(...x.map((e) => d.zoneStage.get(e) ?? 0)), n = i.some((e) => t.hasChildGroups.has(e.id));
		for (let t of s) {
			let r = m.get(t);
			if (!r || r.sibNbrs.size === 0 || h.has(t) || p.has(t)) continue;
			if (!r.isGroup) {
				r.primaryIn === 0 && (r.primaryOut > 0 || r.staticOut > 0 && r.staticIn === 0) ? y.add(t) : r.primaryOut === 0 && r.solidPrimaryOut === 0 && (r.solidPrimaryIn > 0 || r.sibNbrs.size === 1 && (r.primaryIn > 0 || r.staticIn > 0 && r.staticOut === 0)) && b.add(t);
				continue;
			}
			let i = d.zoneStage.get(t) ?? 0, a = r.nodeCount > 0 ? r.intraEdges / r.nodeCount : 0, s = new Set([...r.primaryOutTargets].filter((e) => o.has(e) && !h.has(e)));
			if (s.size > 0 && r.primaryIn === 0) {
				for (let e of f) if (e.members.some((e) => s.has(e))) for (let n of e.members) n !== t && o.has(n) && !h.has(n) && (r.byPeer.get(n)?.outFromSelf ?? 0) > 0 && s.add(n);
			}
			let c = r.sibNbrs.size === 1 ? [...r.sibNbrs][0] : void 0, l = c === void 0 ? void 0 : m.get(c), u = !r.hasChildren && r.nodeCount <= 4 && !!l?.hasChildren && (l?.nodeCount ?? 0) >= r.nodeCount * 3;
			if (i === 0 && r.primaryIn === 0 && r.solidPrimaryIn === 0 && r.primaryOut > 0 && (a <= .25 || s.size >= 2 || u)) y.add(t);
			else if (!r.hasChildren && r.solidPrimaryOut === 0 && (r.sibNbrs.size === 1 || r.solidAnimOut === 0) && r.sibNbrs.size <= 2 && (r.intraEdges === 0 || r.intraEdges === 1 && a <= .25 && r.bidirAnim >= 2 && r.solidAnimIn === 0) && (r.primaryIn > 0 || r.bidirAnim > 0 || r.bidirStat > 0 || r.staticIn > 0 && r.staticOut === 0)) {
				let a = x.filter((e) => e !== t && (d.zoneStage.get(e) ?? 0) === i), o = !!l?.hasChildren;
				(r.nodeCount >= 2 || !v.has(t) || o) && (r.bidirAnim > 0 || r.bidirStat > 0 || r.primaryIn === 0 || a.length > 0 || o || n || r.sibNbrs.size === 2 && i < e) && b.add(t);
			}
		}
	}
	let S = /* @__PURE__ */ new Set();
	for (let e of i) {
		let t = e.id;
		if (p.has(t) || y.has(t) || b.has(t)) continue;
		let n = m.get(t);
		if (!n) continue;
		let r = n.staticIn + n.staticOut + n.extStaticPeers.size, i = n.primaryIn + n.primaryOut, a = n.nonAuxSibGroups.size + n.extStaticPeers.size, o = h.has(t) && n.nonAuxSibGroups.size >= 2, s = r >= 2 * Math.max(1, i) && (n.staticSibGroups.size >= 3 || n.staticSibGroups.size >= 2 && n.nonAuxStages.size >= 2 && n.intraEdges === 0), c = !n.hasChildren && n.nodeCount >= 3 && n.intraEdges === 0 && n.nonAuxSibGroups.size >= 2 && n.staticSibGroups.size >= 2 && n.nonAuxStages.size >= 2, l = !n.hasChildren && n.nodeCount >= 3 && n.intraEdges === 0 && n.primaryIn === 0 && n.primaryOut === 0 && n.extSolidPrimaryIn === 0 && a >= 2 && r >= 2;
		(o || s || c || l) && S.add(t);
	}
	let C = {
		scopeId: n,
		sibGroups: i,
		sibGroupSet: o,
		sibIds: s,
		scFlow: d,
		effectiveAux: h,
		stats: m,
		defaultPairSets: f,
		allPairedMembers: p,
		mfInMap: g,
		mfOutMap: _,
		mfBlocks: v,
		externalIn: y,
		externalOut: b,
		sharedFoundation: S
	};
	return t.scopeCtxCache.set(n, C), C;
}
function vo(e, t, n) {
	let r = n.members.filter((t) => e.sibGroupSet.has(t)), i = new Set(r), a = /* @__PURE__ */ new Set([...e.allPairedMembers, ...i]), o = [];
	if (r.length >= 2) for (let t of e.sibGroups) {
		let n = t.id;
		if (a.has(n) || e.externalIn.has(n) || e.externalOut.has(n)) continue;
		let s = e.stats.get(n);
		if (!s) continue;
		let c = r.filter((e) => s.byPeer.has(e));
		if (c.length < 2) continue;
		let l = !1, u = !1, d = !1, f = 0, p = 0, m = 0, h = 0, g = 0, _ = 0, v = Infinity;
		for (let e of c) {
			let t = s.byPeer.get(e);
			t && (g += t.total, _ += t.staticCnt, t.total < v && (v = t.total), t.inToSelf > 0 && (l = !0, f++), t.bidir > 0 && (u = !0, p++), t.solidAnimOut > 0 && (d = !0), t.staticCnt > 0 && m++, t.total >= 2 && h++);
		}
		if (!l && !u && d) continue;
		let y = e.mfInMap.get(n), b = e.mfOutMap.get(n), x = y !== void 0 && [...y].some((e) => i.has(e)), S = x && b !== void 0 && [...b].some((e) => i.has(e)), C = x && b !== void 0 && [...b].some((e) => !i.has(e));
		if (S || C) continue;
		let w = e.sharedFoundation.has(n) || e.effectiveAux.has(n), T = f >= 2 || p >= 2 || m >= 2 || h >= 2, E = !(e.scopeId !== null && (s.extSolidAnimIn + s.extOut > g || s.extSolidPrimaryIn >= g)) && T;
		if (!w && !E) continue;
		let D = 0;
		for (let e of s.byPeer.values()) D += e.total;
		o.push({
			groupId: n,
			connectedMembers: c,
			minMemberEdges: Number.isFinite(v) ? v : 0,
			totalPairEdges: g,
			pairEdgeShare: D > 0 ? g / D : 0,
			isPureSharedBag: !s.hasChildren && s.intraEdges === 0,
			isSharedFoundation: e.sharedFoundation.has(n),
			isAuxiliary: e.effectiveAux.has(n),
			staticOnlyToPair: g > 0 && _ === g
		});
	}
	o.sort((e, n) => n.minMemberEdges - e.minMemberEdges || n.pairEdgeShare - e.pairEdgeShare || n.totalPairEdges - e.totalPairEdges || +!!n.isPureSharedBag - !!e.isPureSharedBag || (t.declOrder.get(e.groupId) ?? 0) - (t.declOrder.get(n.groupId) ?? 0));
	let s = new Set(o.map((e) => e.groupId)), c = go(r, e.mfInMap), l = go(r, e.mfOutMap);
	for (let e of r) c.delete(e), l.delete(e);
	let u = r.map((t) => e.scFlow.zoneStage.get(t) ?? 0), d = u.length > 0 ? Math.min(...u) : 0, f = u.length > 0 ? Math.max(...u) : 0, p = [], m = [];
	for (let t of e.sibIds) {
		if (i.has(t) || s.has(t)) continue;
		let n = e.stats.get(t);
		if (!n) continue;
		let a = 0, o = 0, u = 0, h = 0, g = !1;
		for (let e of r) {
			let t = n.byPeer.get(e);
			t && (g = !0, a += t.outFromSelf, o += t.inToSelf, u += t.solidAnimOut, h += t.solidAnimIn);
		}
		let _ = e.scFlow.zoneStage.get(t) ?? 0, v = e.sharedFoundation.has(t);
		e.externalIn.has(t) && (g || c.has(t)) || c.has(t) || u > 0 && h === 0 || !v && !e.externalOut.has(t) && g && _ < d && (a > o || n.extSolidAnimIn > 0) ? p.push(t) : (e.externalOut.has(t) && (g || l.has(t)) || l.has(t) || !v && g && (o > a || _ > f && u === 0) || !v && !g && _ > f && n.sibNbrs.size > 0) && m.push(t);
	}
	let h = (e, n) => (t.declOrder.get(e) ?? 0) - (t.declOrder.get(n) ?? 0);
	return p.sort(h), m.sort(h), {
		parentId: e.scopeId,
		pairMembers: r,
		explicitLike: !!n.explicitLike,
		bridges: o,
		upstreamSiblings: p,
		downstreamSiblings: m
	};
}
function yo(e, t = null) {
	let n = po(e), r = n.scopeRolesCache.get(t);
	if (r) return r;
	let i = _o(e, n, t), a = [], o = /* @__PURE__ */ new Set();
	for (let e of i.defaultPairSets) {
		let t = vo(i, n, e);
		if (t.bridges.length > 0) {
			a.push(t);
			for (let e of t.bridges) o.add(e.groupId);
		}
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of i.sibIds) {
		let t = i.stats.get(e);
		if (!t) continue;
		let n = i.externalIn.has(e), r = i.externalOut.has(e), a = o.has(e), c = i.sharedFoundation.has(e), l = a ? "shared-twin-bridge" : c ? "shared-foundation" : n ? "external-in" : r ? "external-out" : "pipeline";
		s.set(e, {
			id: e,
			isGroup: t.isGroup,
			role: l,
			isExternalIn: n,
			isExternalOut: r,
			isSharedTwinBridge: a,
			isSharedFoundation: c,
			isAuxiliary: i.effectiveAux.has(e),
			isPureSharedBag: t.isGroup && !t.hasChildren && t.intraEdges === 0,
			hasChildGroups: t.hasChildren,
			nodeCount: t.nodeCount,
			intraEdgeCount: t.intraEdges,
			stage: i.scFlow.zoneStage.get(e) ?? 0,
			connectedSiblings: t.sibNbrs
		});
	}
	let c = {
		scopeId: t,
		blocks: s,
		externalIn: i.externalIn,
		externalOut: i.externalOut,
		sharedTwinBridges: o,
		sharedFoundations: i.sharedFoundation,
		pairedBridges: a
	};
	return n.scopeRolesCache.set(t, c), c;
}
function bo(e) {
	let t = po(e);
	if (t.allRoles) return t.allRoles;
	let n = /* @__PURE__ */ new Map();
	n.set(null, yo(e, null));
	for (let r of e.groups) (t.childrenByParent.get(r.id)?.length ?? 0) >= 2 && n.set(r.id, yo(e, r.id));
	return t.allRoles = n, n;
}
function xo(e, t) {
	if (t === void 0) {
		let t = [];
		for (let n of bo(e).values()) for (let e of n.pairedBridges) t.push(e);
		return t;
	}
	let n = po(e), r = [];
	for (let i of t) {
		if (i.members.length < 2) continue;
		let t = vo(_o(e, n, i.parentId), n, i);
		t.bridges.length > 0 && r.push(t);
	}
	return r;
}
function So(e) {
	let t = po(e);
	if (t.wedgingExemptions) return t.wedgingExemptions;
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of bo(e)) {
		let a = _o(e, t, r), o = /* @__PURE__ */ new Map();
		for (let e of i.pairedBridges) o.set(e.pairMembers.join("\0"), e.bridges.map((e) => e.groupId));
		for (let e of a.defaultPairSets) {
			let t = o.get(e.members.join("\0")) ?? [];
			oa(n, r, {
				pairMembers: e.members,
				bridgeIds: t
			});
		}
	}
	return t.wedgingExemptions = n, n;
}
// src/layout/boundaryOptimize.ts
var Co = 2, wo = 2;
function To(e, t, n, r) {
	if (!n || e.groups.length < 2) return t;
	let i = bo(e), a = Ii(e), o = ba(e, J), s = /* @__PURE__ */ new Set();
	for (let e of o) s.add(e.a), s.add(e.b);
	let c = Da(e).blockEdges, l = So(e), u = i.get(null) ?? yo(e, null), d = J.twinAlignTolPx, f = (e) => {
		let t = 0;
		for (let n = e; n !== null; n = a.groupById.get(n)?.parentId ?? null) t++;
		return t;
	}, p = [];
	for (let [e, n] of i) for (let i of n.sharedFoundations) {
		if (n.sharedTwinBridges.has(i) || s.has(i) || r?.has(i) || !(i in t.groups) || (a.childGroups.get(i)?.length ?? 0) > 0) continue;
		let o = a.directNonMountNodes.get(i)?.length ?? 0;
		o < 3 || o > 8 || p.push({
			scopeId: e,
			groupId: i,
			depth: f(e)
		});
	}
	if (p.length === 0) return t;
	p.sort((e, t) => t.depth - e.depth || (a.declOrder.get(e.groupId) ?? 0) - (a.declOrder.get(t.groupId) ?? 0));
	let m = null, h = t, g = null;
	for (let { scopeId: t, groupId: r } of p) {
		let i = h.groups[r];
		if (!i) continue;
		let s = ea(e, h, a, t, r);
		if (s.pCnt < 2) continue;
		let f = i.height > i.width * 1.1 && (s.peerSpanX > s.peerSpanY * 1.1 || i.height / Math.max(1, i.width) >= 1.8), p = i.width > i.height * 1.8 && s.peerSpanY > s.peerSpanX * 1.3, _ = [];
		f && _.push(...Yi(a, r, "horiz").filter((e) => e > 0)), p && _.push(...Yi(a, r, "vert").filter((e) => e > 0));
		let [v, y] = Wa(e, h, c, J, l), { width: b, height: x, area: S } = pi(h), C = ma(pa(h), J);
		m ??= Or(Dr(e));
		let w = si(h, m), T = t === null ? 60 : 36, E = t === null ? 34 : 22, D = G.x, O = G.y;
		if (t !== null) {
			let e = h.groups[t], n = a.groupById.get(t);
			e && n && (D = e.x + 16, O = e.y + cn(n.label, e.width, !!n.icon) + 16);
		}
		let k = /* @__PURE__ */ new Set([zi(h)]), A = [];
		{
			let t = X(h);
			if (Ji(t, a, r, h)) {
				let n = a.hasBorderMounts ? Rn(e, t) : t;
				if (da(e, n).length === 0) {
					let [t, r] = Wa(e, n, c, J, l);
					if (t <= v && (t < v || r <= y)) {
						let e = zi(n);
						if (!k.has(e)) {
							k.add(e);
							let i = si(n, m);
							i.estLen <= w.estLen + 1.5 && (i.estCross < w.estCross || i.estY1 < w.estY1 * .985 - .04) && A.push({
								layout: n,
								rev: t,
								bend: r,
								estY1: i.estY1,
								estCross: i.estCross,
								estLen: i.estLen,
								area: S,
								arDist: C
							});
						}
					}
				}
			}
		}
		for (let n of _) {
			let p = Xi(a, h, r, n);
			if (Math.abs(p.width - i.width) <= 2 && Math.abs(p.height - i.height) <= 2) continue;
			let g = [], _ = (e, t) => {
				let n = Math.max(D, Math.round(e)), r = Math.max(O, Math.round(t));
				g.some(([e, t]) => Math.abs(e - n) <= 4 && Math.abs(t - r) <= 4) || g.push([n, r]);
			};
			if (f) {
				let e = q(i) <= s.minPy + d;
				if (_(s.peerMeanX - p.width / 2, e ? q(i) - p.height : i.y), Number.isFinite(s.sibMaxB)) {
					let e = (s.sibMinX + s.sibMaxR) / 2;
					_(e - p.width / 2, s.sibMaxB + E), _(e - p.width / 2, s.sibMinY - E - p.height);
				}
			} else if (_(K(i) <= s.minPx + d ? K(i) - p.width : i.x, s.peerMeanY - p.height / 2), Number.isFinite(s.sibMaxR)) {
				let e = (s.sibMinY + s.sibMaxB) / 2;
				_(s.sibMaxR + T, e - p.height / 2);
			}
			for (let [i, s] of g) {
				let p = X(h);
				if (!qi(e, p, r, {
					cols: n,
					x: i,
					y: s,
					peerLayout: h
				}, a)) continue;
				bi(e, p, t, /* @__PURE__ */ new Set([r]), f ? "y" : "x", {
					idx: a.tree,
					externalIn: t === null ? u.externalIn : void 0,
					externalOut: t === null ? u.externalOut : void 0
				}), t !== null && xi(e, p, t, {
					idx: a.tree,
					allowShrink: !0,
					externalIn: u.externalIn,
					externalOut: u.externalOut
				}), yi(p);
				let g = a.hasBorderMounts ? Rn(e, p) : p;
				if (!o.every((e) => !xa(h, e.a, e.b, d) || xa(g, e.a, e.b, d)) || da(e, g).length !== 0) continue;
				let [_, T] = Wa(e, g, c, J, l);
				if (_ > v || _ === v && T > y) continue;
				let { width: E, height: D, area: O } = pi(g), j = ma(pa(g), J);
				if (!(f && E <= b + 1 && D < x - 20) && j > Math.max(1, C) + 1e-6) continue;
				let M = zi(g);
				if (k.has(M)) continue;
				k.add(M);
				let N = si(g, m);
				N.estLen <= w.estLen + 1.5 && (N.estY1 < w.estY1 * .985 - .04 || N.estY1 <= w.estY1 + .25 && (O < S * .9 || j < C - .05 || N.estLen < w.estLen - 5)) && A.push({
					layout: g,
					rev: _,
					bend: T,
					estY1: N.estY1,
					estCross: N.estCross,
					estLen: N.estLen,
					area: O,
					arDist: j
				});
			}
		}
		if (A.length === 0) continue;
		A.sort((e, t) => e.rev - t.rev || e.bend - t.bend || e.estY1 - t.estY1 || e.area - t.area || e.estLen - t.estLen), g ||= n(e, h);
		let j = null, M = Math.min(Co, A.length);
		for (let t = 0; t < M; t++) {
			let r = A[t], i = n(e, r.layout);
			if (!Qi(i, g, r.area, S, r.arDist, C)) continue;
			let a = {
				cand: r,
				rev: r.rev,
				bend: r.bend,
				m: i,
				area: r.area,
				arDist: r.arDist
			};
			$i(a, j) && (j = a);
		}
		j && (j.m.pin?.(), h = j.cand.layout, g = j.m);
	}
	return g && g.pin?.(), h;
}
function Eo(e, t, n, r) {
	if (!n || e.groups.length < 2) return t;
	let i = bo(e), a = Ii(e), o = ba(e, J), s = /* @__PURE__ */ new Set();
	for (let e of o) s.add(e.a), s.add(e.b);
	let c = Da(e).blockEdges, l = So(e), u = i.get(null) ?? yo(e, null), d = J.twinAlignTolPx, f = (e) => {
		let t = 0;
		for (let n = e; n !== null; n = a.groupById.get(n)?.parentId ?? null) t++;
		return t;
	}, p = [];
	for (let [e, n] of i) for (let [i, o] of [["in", n.externalIn], ["out", n.externalOut]]) for (let n of o) {
		if (s.has(n) || r?.has(n) || !(n in t.groups) || (a.childGroups.get(n)?.length ?? 0) > 0) continue;
		let o = a.directNonMountNodes.get(n)?.length ?? 0;
		o < 2 || o > 8 || p.push({
			scopeId: e,
			groupId: n,
			kind: i,
			depth: f(e)
		});
	}
	if (p.length === 0) return t;
	p.sort((e, t) => t.depth - e.depth || (a.declOrder.get(e.groupId) ?? 0) - (a.declOrder.get(t.groupId) ?? 0));
	let m = null, h = t, g = null;
	for (let { scopeId: t, groupId: r, kind: i } of p) {
		let s = h.groups[r];
		if (!s) continue;
		let f = a.directNonMountNodes.get(r) ?? [], p = f.length;
		if (p < 2 || p > 8) continue;
		let _ = ea(e, h, a, t, r);
		if (_.pCnt < 1) continue;
		let [v, y] = Wa(e, h, c, J, l), { width: b, height: x, area: S } = pi(h), C = ma(pa(h), J);
		m ??= Or(Dr(e));
		let w = si(h, m), T = t === null ? 34 : 22, E = G.x, D = G.y;
		if (t !== null) {
			let e = h.groups[t], n = a.groupById.get(t);
			e && n && (E = e.x + 16, D = e.y + cn(n.label, e.width, !!n.icon) + 16);
		}
		let O = /* @__PURE__ */ new Set([zi(h)]), k = [];
		{
			let t = X(h);
			if (Ji(t, a, r, h)) {
				let n = a.hasBorderMounts ? Rn(e, t) : t;
				if (da(e, n).length === 0) {
					let [t, r] = Wa(e, n, c, J, l);
					if (t <= v && (t < v || r <= y)) {
						let e = zi(n);
						if (!O.has(e)) {
							O.add(e);
							let i = si(n, m);
							i.estLen <= w.estLen + 1 && (i.estCross < w.estCross || i.estY1 < w.estY1 - .05 && i.estLen <= w.estLen) && k.push({
								layout: n,
								rev: t,
								bend: r,
								estY1: i.estY1,
								estCross: i.estCross,
								estLen: i.estLen,
								area: S,
								arDist: C
							});
						}
					}
				}
			}
		}
		let A = /* @__PURE__ */ new Set();
		for (let e of f) {
			let t = h.nodes[e.id];
			t && A.add(Math.round(t.x / 20));
		}
		let j = Math.max(1, Math.min(p, A.size)), M = (n, i, s, f, p) => {
			let g = X(h);
			if (!qi(e, g, r, {
				cols: n,
				x: i,
				y: s,
				peerLayout: h
			}, a)) return;
			bi(e, g, t, /* @__PURE__ */ new Set([r]), f, {
				idx: a.tree,
				externalIn: t === null ? u.externalIn : void 0,
				externalOut: t === null ? u.externalOut : void 0
			}), t !== null && xi(e, g, t, {
				idx: a.tree,
				allowShrink: !0,
				externalIn: u.externalIn,
				externalOut: u.externalOut
			}), yi(g);
			let _ = a.hasBorderMounts ? Rn(e, g) : g;
			if (!o.every((e) => !xa(h, e.a, e.b, d) || xa(_, e.a, e.b, d)) || t === null && !na(e, _, a, u, d) || da(e, _).length !== 0) return;
			let [T, E] = Wa(e, _, c, J, l);
			if (T > v || T === v && E > y) return;
			let { width: D, height: A, area: j } = pi(_), M = ma(pa(_), J);
			if (!(p && D <= b + 1 && A < x - 20) && M > Math.max(1, C) + 1e-6) return;
			let N = zi(_);
			if (O.has(N)) return;
			O.add(N);
			let P = si(_, m);
			P.estLen > w.estLen + 1.5 || P.estY1 >= w.estY1 * .985 - .04 && P.estCross >= w.estCross && !(P.estY1 <= w.estY1 + .02 && (j < S * .88 || M < C - .1)) || k.push({
				layout: _,
				rev: T,
				bend: E,
				estY1: P.estY1,
				estCross: P.estCross,
				estLen: P.estLen,
				area: j,
				arDist: M
			});
		};
		if (j === 1 && p >= 4 && s.height > s.width * 2 && Hi(a, r, 2)) {
			let e = Xi(a, h, r, 2), t = [], n = (e, n) => {
				let r = Math.max(E, Math.round(e)), i = Math.max(D, Math.round(n));
				t.some(([e, t]) => Math.abs(e - r) <= 4 && Math.abs(t - i) <= 4) || t.push([r, i]);
			}, o = _.peerMeanY - e.height / 2;
			i === "in" ? (n(K(s) - e.width, o), n(K(s) - e.width, s.y), n(s.x, o)) : (n(s.x, o), n(s.x, s.y));
			for (let [e, n] of t) M(2, e, n, "x", !1);
		}
		if (s.height > s.width * 1.2 && _.peerSpanX > _.peerSpanY * 1.2 && p >= 3) {
			let e = Yi(a, r, "horiz").filter((e) => e > j);
			for (let t of e) {
				let e = Xi(a, h, r, t), n = [], o = (e, t) => {
					let r = Math.max(E, Math.round(e)), i = Math.max(D, Math.round(t));
					n.some(([e, t]) => Math.abs(e - r) <= 4 && Math.abs(t - i) <= 4) || n.push([r, i]);
				}, c = Number.isFinite(_.sibMaxR) ? (_.sibMinX + _.sibMaxR) / 2 : _.peerMeanX;
				i === "in" ? (q(s) <= _.minPy + d && o(_.peerMeanX - e.width / 2, q(s) - e.height), Number.isFinite(_.sibMinY) && o(c - e.width / 2, _.sibMinY - T - e.height)) : (s.y >= _.maxPy - d && o(_.peerMeanX - e.width / 2, s.y), Number.isFinite(_.sibMaxB) && o(c - e.width / 2, _.sibMaxB + T));
				for (let [e, r] of n) M(t, e, r, "y", !0);
			}
		}
		if (k.length === 0) continue;
		k.sort((e, t) => e.rev - t.rev || e.bend - t.bend || e.estY1 - t.estY1 || e.estCross - t.estCross || e.area - t.area || e.estLen - t.estLen), g ||= n(e, h);
		let N = null, P = Math.min(wo, k.length);
		for (let t = 0; t < P; t++) {
			let r = k[t], i = n(e, r.layout);
			if (!Qi(i, g, r.area, S, r.arDist, C)) continue;
			let a = {
				cand: r,
				rev: r.rev,
				bend: r.bend,
				m: i,
				area: r.area,
				arDist: r.arDist
			};
			$i(a, N) && (N = a);
		}
		N && (N.m.pin?.(), h = N.cand.layout, g = N.m);
	}
	return g && g.pin?.(), h;
}
// src/layout/ranks.ts
function Do(e, t) {
	let n = new Set(e), r = new Map(e.map((e) => [e, []]));
	for (let [e, i] of t) n.has(e) && n.has(i) && e !== i && r.get(e)?.push(i);
	let i = /* @__PURE__ */ new Map(), a = new Map(e.map((e) => [e, []])), o = [];
	for (let t of e) {
		if (i.get(t)) continue;
		let e = [{
			id: t,
			i: 0
		}];
		for (i.set(t, 1); e.length > 0;) {
			let n = e[e.length - 1];
			if (!n) break;
			let s = r.get(n.id) ?? [];
			if (n.i >= s.length) {
				i.set(n.id, 2), e.pop();
				continue;
			}
			let c = s[n.i++];
			if (c === void 0) continue;
			let l = i.get(c) ?? 0;
			if (l === 1) {
				let r = e.slice(e.findIndex((e) => e.id === c)).map((e) => e.id);
				o.push({
					from: n.id,
					to: c,
					loop: r,
					root: t
				});
			} else a.get(n.id)?.push(c), l === 0 && (i.set(c, 1), e.push({
				id: c,
				i: 0
			}));
		}
	}
	let s = new Map(e.map((e) => [e, 0]));
	for (let e of a.values()) for (let t of e) s.set(t, (s.get(t) ?? 0) + 1);
	let c = new Map(e.map((e) => [e, 0])), l = e.filter((e) => s.get(e) === 0);
	for (let e = 0; e < l.length; e++) {
		let t = l[e];
		if (t !== void 0) for (let e of a.get(t) ?? []) {
			c.set(e, Math.max(c.get(e) ?? 0, (c.get(t) ?? 0) + 1));
			let n = (s.get(e) ?? 0) - 1;
			s.set(e, n), n === 0 && l.push(e);
		}
	}
	return {
		rank: c,
		predecessors: Oo(a),
		back: o
	};
}
function Oo(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of e) for (let e of r) b(t, e, n);
	return t;
}
// src/layout/sharedBridgeArrange.ts
var ko = 3, Ao = 3;
function jo(e, t, n, r, i, a) {
	let o = a?.get(n);
	if (o) {
		_i(e, n, o, r, i);
		return;
	}
	let s = e.groups[n];
	s && gi(e, t.tree, n, r - s.x, i - s.y);
}
function Mo(e, t, n, r, i, a, o) {
	if (i <= 0) {
		let e = t.groups[r];
		e && gi(t, n.tree, r, a - e.x, o - e.y);
	} else qi(e, t, r, {
		cols: i,
		x: a,
		y: o,
		peerLayout: t
	}, n);
}
function No(e, t, n, r, i, a, o) {
	let s = i, c = r;
	for (let i of n) {
		let n = Li(e, t, i);
		if (!n) continue;
		let l = o === void 0 ? r : o - n.width;
		gi(e, t.tree, i, l - n.x, s - n.y), c = Math.max(c, l + n.width), s += n.height + a;
	}
	return {
		bottom: n.length > 0 ? s - a : i,
		maxRight: c
	};
}
function Po(e, t, n, r, i, a, o) {
	let s = 0, c = 0, l = 0;
	for (let r of n) {
		let n = Li(e, t, r);
		n && (s += n.width, n.height > c && (c = n.height), l++);
	}
	s += Math.max(0, l - 1) * a;
	let u = Math.max(o, Math.round(r - s / 2));
	for (let r of n) {
		let n = Li(e, t, r);
		n && (gi(e, t.tree, r, u - n.x, i - n.y), u += n.width + a);
	}
	return {
		bottom: l > 0 ? i + c : i,
		maxRight: l > 0 ? u - a : o
	};
}
function Fo(e, t, n) {
	let r = 0;
	for (let i of n) {
		let n = Li(e, t, i);
		n && n.height > r && (r = n.height);
	}
	return r;
}
function Io(e, t, n, r) {
	let i = 0, a = 0;
	for (let r of n) {
		let n = Li(e, t, r);
		n && (i += n.height, a++);
	}
	return a > 0 ? i + (a - 1) * r : 0;
}
function Lo(e, t, n) {
	let r = 0;
	for (let i of n) {
		let n = Li(e, t, i);
		n && n.width > r && (r = n.width);
	}
	return r;
}
function Ro(e, t, n, r) {
	return r ? [...e] : [...e].sort((e, r) => {
		let i = +!t.has(e), a = +!t.has(r);
		return i === a ? (n.get(e) ?? 0) - (n.get(r) ?? 0) : i - a;
	});
}
function zo(e, t, n, r, i, a, o, s, c, l, u, d, f) {
	let p = s.parentId, m = s.pairMembers.filter((e) => e in t.groups);
	if (m.length < 2) return [];
	let h = p === null ? c : yo(e, p), g = p === null ? 60 : 36, _ = p === null ? 34 : 22, v = J.twinAlignTolPx, y = !!f?.forceAlign, b = /* @__PURE__ */ new Set();
	for (let e of i) e.scope === p && (b.add(e.fromBlock), b.add(e.toBlock));
	let x = Ro(m, b, n.declOrder, !!(s.explicitLike && f?.pairSpecs)), S = new Set(x), C = f?.templateBlocks, w = s.bridges.filter((e) => e.groupId in t.groups), T = [];
	for (let e of w) if (T.length === 0) T.push(e.groupId);
	else if (T.length === 1 && !w[0]?.isPureSharedBag && e.isPureSharedBag) {
		T.push(e.groupId);
		break;
	}
	let E = hi(e, t, p), D = (e) => {
		let n = C?.get(e);
		if (n) return {
			width: n.width,
			height: n.height
		};
		let r = t.groups[e];
		return {
			width: r?.width ?? 200,
			height: r?.height ?? 160
		};
	}, O = D(x[0]), k = /* @__PURE__ */ new Set(), A = [], j = p !== null && n.hasBorderMounts && e.nodes.some((e) => e.mount === "border" && (e.parentId === p || e.parentId !== void 0 && E.includes(e.parentId))), M = (s, m, g, _, b, S) => {
		if (S && bi(e, m, p, _, b, {
			idx: n.tree,
			externalIn: p === null ? c.externalIn : void 0,
			externalOut: p === null ? c.externalOut : void 0
		}), p !== null) {
			if (j) {
				let t = m.groups[p], r = n.groupById.get(p);
				if (t && r) {
					let i = hi(e, m, p), a = -Infinity, o = -Infinity;
					for (let e of i) {
						let t = Li(m, n, e);
						t && (K(t) > a && (a = K(t)), q(t) > o && (o = q(t)));
					}
					if (Number.isFinite(a) && Number.isFinite(o)) {
						let i = sn(r.label, !!r.icon), s = Math.max(i, Math.ceil(a + 16 - t.x)), l = cn(r.label, s, !!r.icon), u = Math.max(l + 32, Math.ceil(o + 16 - t.y)), d = s > t.width + .5 || u > t.height + .5;
						t.width = s, t.height = u;
						let f = r.parentId ?? null;
						d && bi(e, m, f, /* @__PURE__ */ new Set([p]), "y", {
							idx: n.tree,
							externalIn: f === null ? c.externalIn : void 0,
							externalOut: f === null ? c.externalOut : void 0
						}), f !== null && xi(e, m, f, {
							idx: n.tree,
							allowShrink: !1,
							externalIn: c.externalIn,
							externalOut: c.externalOut
						});
					}
				}
			} else xi(e, m, p, {
				idx: n.tree,
				allowShrink: !0,
				externalIn: c.externalIn,
				externalOut: c.externalOut
			});
		}
		yi(m);
		let C = n.hasBorderMounts ? Rn(e, m) : m;
		if (f?.afterPlace?.(C), !vi(C, x, v) || !y && !r.every((e) => !xa(t, e.a, e.b, v) || xa(C, e.a, e.b, v)) || f?.isValidCandidate && !f.isValidCandidate(C) || !(y && g.length === 0) && !ta(C, n, [...x, ...g], h, v) || da(e, C).length !== 0) return;
		let [w, T] = Wa(e, C, i, J, a);
		if (!y && (w > l || w === l && T > u)) return;
		let E = ma(pa(C), J);
		if (!y && E > Math.max(1, d) + 1e-6) return;
		let D = zi(C);
		if (k.has(D)) return;
		k.add(D);
		let O = si(C, o), M = `${s}:${g.map((e) => {
			let t = C.groups[e];
			return t ? `${e}:${Math.round(t.width)}x${Math.round(t.height)}` : e;
		}).join("+")}`;
		A.push({
			family: s,
			shapeKey: M,
			layout: C,
			rev: w,
			bend: T,
			estY1: O.estY1,
			estCross: O.estCross,
			estLen: O.estLen,
			area: pi(C).area,
			arDist: E
		});
	}, N = G.x, P = G.y;
	if (p !== null) {
		let e = t.groups[p], r = n.groupById.get(p);
		if (e && r && (N = e.x + 16, P = e.y + cn(r.label, e.width, !!r.icon) + 16, j && E.length > 0)) {
			let e = Infinity, r = Infinity;
			for (let i of E) {
				let a = Li(t, n, i);
				a && (a.x < e && (e = a.x), a.y < r && (r = a.y));
			}
			Number.isFinite(e) && (N = Math.max(N, e)), Number.isFinite(r) && (P = Math.max(P, r));
		}
	}
	for (let r of T) {
		let i = /* @__PURE__ */ new Set([...s.upstreamSiblings, ...p === null ? [...c.externalIn] : []]), a = /* @__PURE__ */ new Set([...s.downstreamSiblings, ...p === null ? [...c.externalOut] : []]);
		for (let e of S) i.delete(e), a.delete(e);
		i.delete(r), a.delete(r);
		for (let e of i) a.delete(e);
		let o = E.filter((e) => i.has(e)), l = E.filter((e) => a.has(e)), u = E.filter((e) => !S.has(e) && e !== r && !i.has(e) && !a.has(e)).length === 0, d = /* @__PURE__ */ new Set([...x, r]), f = Yi(n, r, "horiz"), m = Yi(n, r, "vert"), h = Math.min(...x.map((e) => t.groups[e]?.x ?? N)), y = Math.min(...x.map((e) => t.groups[e]?.y ?? P));
		if (u) {
			let i = Lo(t, n, o), a = Io(t, n, o, _), s = Io(t, n, l, _), c = N + (i > 0 ? i + g : 0);
			for (let i of f) {
				let u = Xi(n, t, r, i), f = Math.max(O.width, u.width), p = u.width > O.width + 2 ? [c, c + Math.round((u.width - O.width) / 2)] : [c];
				for (let m of p) {
					let p = u.width <= O.width ? m + Math.round((O.width - u.width) / 2) : c, h = P, v = h + O.height + _, y = v + u.height + _, b = [h];
					for (let e = 1; e < x.length; e++) b.push(y), y += D(x[e]).height + _;
					let S = y - _, w = Math.max(m + O.width, p + u.width), T = o.length > 0 ? [h, Math.max(P, h + Math.round((S - h - a) / 2))] : [h], E = T.length === 2 && Math.abs(T[0] - T[1]) <= 8 ? [T[0]] : T;
					for (let a of E) {
						let u = a === h ? h : Math.max(P, h + Math.round((S - h - s) / 2)), f = X(t);
						for (let e = 0; e < x.length; e++) jo(f, n, x[e], m, b[e], C);
						o.length > 0 && No(f, n, o, N, a, _, c - g), l.length > 0 && No(f, n, l, w + g, u, _), Mo(e, f, n, r, i, p, v), M("col-sand", f, [r], d, "y", !1);
					}
					if (f === O.width) break;
				}
			}
			for (let i of m) {
				let u = Xi(n, t, r, i), f = Math.max(O.height, u.height), p = P + Math.max(0, Math.round((O.height - u.height) / 2)), m = c, h = m + O.width + g, v = h + u.width + g, y = [m];
				for (let e = 1; e < x.length; e++) y.push(v), v += D(x[e]).width + g;
				let b = v - g, S = P + Math.max(0, Math.round((O.height - a) / 2)), w = l.length > 0 ? ["right", "below"] : ["right"];
				for (let a of w) {
					let u = X(t);
					for (let e = 0; e < x.length; e++) jo(u, n, x[e], y[e], P, C);
					if (o.length > 0 && No(u, n, o, N, S, _, c - g), l.length > 0) {
						if (a === "right") {
							let e = P + Math.max(0, Math.round((O.height - s) / 2));
							No(u, n, l, b + g, e, _);
						} else {
							let e = Lo(u, n, l);
							No(u, n, l, Math.max(h, b - e), P + f + _, _);
						}
					}
					Mo(e, u, n, r, i, h, p), M("row-sand", u, [r], d, "x", !1);
				}
				if (o.length > 0) {
					let a = Fo(t, n, o), s = P + a + _, c = N + O.width + g, p = c + u.width + g, m = [N];
					for (let e = 1; e < x.length; e++) m.push(p), p += D(x[e]).width + g;
					let h = p - g, v = (N + h) / 2, y = s + Math.max(0, Math.round((O.height - u.height) / 2)), b = X(t);
					for (let e = 0; e < x.length; e++) jo(b, n, x[e], m[e], s, C);
					Po(b, n, o, v, P, g, N), l.length > 0 && Po(b, n, l, v, s + f + _, g, N), Mo(e, b, n, r, i, c, y), M("row-sand", b, [r], d, "x", !1);
				}
			}
			for (let i of ["above", "below"]) for (let u of f) {
				let f = Xi(n, t, r, u), p = 0, m = [];
				for (let e = 0; e < x.length; e++) m.push(c + p), p += D(x[e]).width, e < x.length - 1 && (p += g);
				let h = c + Math.max(0, Math.round((p - f.width) / 2)), v = i === "above" ? P + f.height + _ : P, y = i === "above" ? P : v + O.height + _, b = v + Math.max(0, Math.round((O.height - a) / 2)), S = Math.max(c + p, h + f.width), w = X(t);
				for (let e = 0; e < x.length; e++) jo(w, n, x[e], m[e], v, C);
				if (o.length > 0 && No(w, n, o, N, b, _, c - g), l.length > 0) {
					let e = v + Math.max(0, Math.round((O.height - s) / 2));
					No(w, n, l, S + g, e, _);
				}
				if (Mo(e, w, n, r, u, h, y), M("row-banner", w, [r], d, "y", !1), i === "below" && o.length > 0) {
					let i = Fo(t, n, o), a = P + i + _, s = [], c = 0;
					for (let e = 0; e < x.length; e++) s.push(N + c), c += D(x[e]).width, e < x.length - 1 && (c += g);
					let p = N + c / 2, m = N + Math.max(0, Math.round((c - f.width) / 2)), h = a + O.height + _, v = X(t);
					for (let e = 0; e < x.length; e++) jo(v, n, x[e], s[e], a, C);
					Po(v, n, o, p, P, g, N), l.length > 0 && Po(v, n, l, p, h + f.height + _, g, N), Mo(e, v, n, r, u, m, h), M("row-banner", v, [r], d, "y", !1);
				}
			}
			let u = [...m];
			if (x.length >= 3) {
				let e = n.directNonMountNodes.get(r)?.length ?? 0;
				if (e >= 4) {
					let t = Math.min(3, e - 1);
					!u.includes(t) && Hi(n, r, t) && u.push(t);
				}
			}
			for (let i of u) {
				let u = Xi(n, t, r, i), f = _;
				if (x.length >= 2) {
					let e = t.groups[x[0]], n = t.groups[x[1]];
					if (e && n && Math.abs(e.x - n.x) <= v) {
						let e = Math.min(...x.slice(1).map((e, n) => {
							let r = t.groups[x[n]], i = t.groups[e];
							return r && i ? i.y - (r.y + r.height) : _;
						}));
						e > _ && e <= 60 && (f = e);
					}
				}
				let p = [], m = P;
				for (let e = 0; e < x.length; e++) p.push(m), m += D(x[e]).height + f;
				let h = m - f - P, y = c + O.width + g, b = P + Math.max(0, Math.round((h - u.height) / 2)), S = x.length >= 3 && Math.abs(b - P) > 8 ? [b, P] : [b], w = P + Math.max(0, Math.round((h - a) / 2));
				for (let a of S) {
					let f = X(t);
					for (let e = 0; e < x.length; e++) jo(f, n, x[e], c, p[e], C);
					if (o.length > 0 && No(f, n, o, N, w, _, c - g), l.length > 0) {
						let e = P + Math.max(0, Math.round((h - s) / 2));
						No(f, n, l, y + u.width + g, e, _);
					}
					Mo(e, f, n, r, i, y, a), M("col-side", f, [r], d, "x", !1);
				}
			}
			for (let i of f) {
				let a = Xi(n, t, r, i), s = [], u = P;
				for (let e = 0; e < x.length; e++) s.push(u), u += D(x[e]).height + _;
				let f = u, p = c + Math.max(0, Math.round((O.width - a.width) / 2)), m = Math.max(c + O.width, p + a.width), h = X(t);
				for (let e = 0; e < x.length; e++) jo(h, n, x[e], c, s[e], C);
				o.length > 0 && No(h, n, o, N, P, _, c - g), l.length > 0 && No(h, n, l, m + g, P, _), Mo(e, h, n, r, i, p, f), M("col-side", h, [r], d, "y", !1);
			}
		} else {
			let i = t.groups[x[0]]?.x ?? h, a = Math.abs(i - h) > 4 ? [i, h] : [h];
			for (let i of f) {
				let o = Xi(n, t, r, i);
				for (let s of a) {
					let a = s + Math.round((O.width - o.width) / 2), c = y + O.height + _, l = X(t);
					jo(l, n, x[0], s, y, C);
					let u = c + o.height + _;
					for (let e = 1; e < x.length; e++) jo(l, n, x[e], s, u, C), u += D(x[e]).height + _;
					Mo(e, l, n, r, i, Math.max(N, a), c), M("col-sand", l, [r], d, "y", !0);
				}
			}
			for (let i of m) {
				let a = Xi(n, t, r, i), o = h + O.width + g, s = y + Math.max(0, Math.round((O.height - a.height) / 2)), c = X(t);
				jo(c, n, x[0], h, y, C);
				let l = o + a.width + g;
				for (let e = 1; e < x.length; e++) jo(c, n, x[e], l, y, C), l += D(x[e]).width + g;
				Mo(e, c, n, r, i, o, s), M("row-sand", c, [r], d, "x", !0);
			}
			for (let i of ["below", "above"]) for (let a of f) {
				let o = Xi(n, t, r, a), s = X(t), c = i === "above" ? y + o.height + _ : y, l = h;
				for (let e = 0; e < x.length; e++) jo(s, n, x[e], l, c, C), l += D(x[e]).width + g;
				let u = l - g - h;
				Mo(e, s, n, r, a, h + Math.max(0, Math.round((u - o.width) / 2)), i === "above" ? y : c + O.height + _), M("row-banner", s, [r], d, "y", !0);
			}
			let o = [...m];
			if (x.length >= 3) {
				let e = n.directNonMountNodes.get(r)?.length ?? 0;
				if (e >= 4) {
					let t = Math.min(3, e - 1);
					!o.includes(t) && Hi(n, r, t) && o.push(t);
				}
			}
			for (let i of o) {
				let o = Xi(n, t, r, i);
				for (let s of a) {
					let a = y, c = [];
					for (let e = 0; e < x.length; e++) c.push(a), a += D(x[e]).height + _;
					let l = a - _ - y, u = s + O.width + g, f = y + Math.max(0, Math.round((l - o.height) / 2)), p = x.length >= 3 && Math.abs(f - y) > 8 ? [f, y] : [f];
					for (let a of p) {
						let o = X(t);
						for (let e = 0; e < x.length; e++) jo(o, n, x[e], s, c[e], C);
						Mo(e, o, n, r, i, u, a), M("col-side", o, [r], d, "x", !0);
					}
				}
			}
			for (let i of f) {
				let o = Xi(n, t, r, i);
				for (let s of a) {
					let a = X(t), c = y;
					for (let e = 0; e < x.length; e++) jo(a, n, x[e], s, c, C), c += D(x[e]).height + _;
					Mo(e, a, n, r, i, Math.max(N, s + Math.round((O.width - o.width) / 2)), c), M("col-side", a, [r], d, "y", !0);
				}
			}
		}
	}
	if (w.length >= 2) {
		let r = w[0]?.groupId, i = w[1]?.groupId, a = /* @__PURE__ */ new Set([r, i]), o = /* @__PURE__ */ new Set([...s.upstreamSiblings, ...p === null ? [...c.externalIn] : []]), l = /* @__PURE__ */ new Set([...s.downstreamSiblings, ...p === null ? [...c.externalOut] : []]);
		for (let e of [...S, ...a]) o.delete(e), l.delete(e);
		for (let e of o) l.delete(e);
		let u = E.filter((e) => o.has(e)), d = E.filter((e) => l.has(e)), f = E.filter((e) => !S.has(e) && !a.has(e) && !o.has(e) && !l.has(e)).length === 0, m = /* @__PURE__ */ new Set([
			...x,
			r,
			i
		]), h = Math.min(...x.map((e) => t.groups[e]?.x ?? N)), v = Math.min(...x.map((e) => t.groups[e]?.y ?? P)), y = f ? Lo(t, n, u) : 0, b = f ? Io(t, n, u, _) : 0, T = f ? Io(t, n, d, _) : 0, k = f ? N + (y > 0 ? y + g : 0) : h, A = f ? P : v, j = /* @__PURE__ */ new Map([[r, Yi(n, r, "horiz")[0] ?? 0], [i, Yi(n, i, "horiz")[0] ?? 0]]), F = /* @__PURE__ */ new Map([[r, Yi(n, r, "vert")[0] ?? 0], [i, Yi(n, i, "vert")[0] ?? 0]]), I = (e, t, r, i) => {
			if (!f) return;
			let a = r - t;
			if (u.length > 0) {
				let r = t + Math.max(0, Math.round((a - b) / 2));
				No(e, n, u, N, r, _, k - g);
			}
			if (d.length > 0) {
				let r = t + Math.max(0, Math.round((a - T) / 2));
				No(e, n, d, i + g, r, _);
			}
		}, L = [[r, i], [i, r]];
		for (let [r, i] of L) {
			let a = j.get(r) ?? 0, o = j.get(i) ?? 0, s = F.get(r) ?? 0, c = F.get(i) ?? 0, l = Xi(n, t, r, a), u = Xi(n, t, i, o), d = Xi(n, t, r, s), p = Xi(n, t, i, c);
			{
				let s = l.width + g + u.width, c = Math.max(l.height, u.height), d = Math.max(O.width, s), p = k + Math.max(0, Math.round((d - O.width) / 2)), h = k + Math.max(0, Math.round((d - s) / 2)), v = A + O.height + _, y = X(t);
				jo(y, n, x[0], p, A, C);
				let b = v + c + _;
				for (let e = 1; e < x.length; e++) jo(y, n, x[e], p, b, C), b += D(x[e]).height + _;
				I(y, A, b - _, k + d), Mo(e, y, n, r, a, h, v + Math.round((c - l.height) / 2)), Mo(e, y, n, i, o, h + l.width + g, v + Math.round((c - u.height) / 2)), M("col-sand", y, [r, i], m, "y", !f);
			}
			{
				let a = Math.max(d.width, p.width), o = d.height + _ + p.height, l = Math.max(O.height, o), u = A + Math.max(0, Math.round((l - O.height) / 2)), h = A + Math.max(0, Math.round((l - o) / 2)), v = k + O.width + g, y = X(t);
				jo(y, n, x[0], k, u, C);
				let b = v + a + g;
				for (let e = 1; e < x.length; e++) jo(y, n, x[e], b, u, C), b += D(x[e]).width + g;
				I(y, A, A + l, b - g), Mo(e, y, n, r, s, v + Math.round((a - d.width) / 2), h), Mo(e, y, n, i, c, v + Math.round((a - p.width) / 2), h + d.height + _), M("row-sand", y, [r, i], m, "x", !f);
			}
			{
				let s = 0, c = [];
				for (let e = 0; e < x.length; e++) c.push(k + s), s += D(x[e]).width, e < x.length - 1 && (s += g);
				let d = Math.max(s, l.width, u.width), p = Math.max(0, Math.round((d - s) / 2)), h = A + l.height + _, v = h + O.height + _, y = X(t);
				for (let e = 0; e < x.length; e++) jo(y, n, x[e], c[e] + p, h, C);
				I(y, A, v + u.height, k + d), Mo(e, y, n, r, a, k + Math.max(0, Math.round((d - l.width) / 2)), A), Mo(e, y, n, i, o, k + Math.max(0, Math.round((d - u.width) / 2)), v), M("row-banner", y, [r, i], m, "y", !f);
			}
			if (x.length >= 3) {
				{
					let a = Math.max(O.height, d.height, p.height), o = A + Math.max(0, Math.round((a - O.height) / 2)), l = X(t), u = k;
					jo(l, n, x[0], u, o, C), u += D(x[0]).width + g;
					let h = u;
					u += d.width + g, jo(l, n, x[1], u, o, C), u += D(x[1]).width + g;
					let _ = u;
					u += p.width + g;
					for (let e = 2; e < x.length; e++) jo(l, n, x[e], u, o, C), u += D(x[e]).width + g;
					I(l, A, A + a, u - g), Mo(e, l, n, r, s, h, A + Math.max(0, Math.round((a - d.height) / 2))), Mo(e, l, n, i, c, _, A + Math.max(0, Math.round((a - p.height) / 2))), M("row-sand", l, [r, i], m, "x", !f);
				}
				{
					let s = Math.max(O.width, l.width, u.width), c = k + Math.max(0, Math.round((s - O.width) / 2)), d = X(t), p = A;
					jo(d, n, x[0], c, p, C), p += D(x[0]).height + _;
					let h = p;
					p += l.height + _, jo(d, n, x[1], c, p, C), p += D(x[1]).height + _;
					let g = p;
					p += u.height + _;
					for (let e = 2; e < x.length; e++) jo(d, n, x[e], c, p, C), p += D(x[e]).height + _;
					I(d, A, p - _, k + s), Mo(e, d, n, r, a, k + Math.max(0, Math.round((s - l.width) / 2)), h), Mo(e, d, n, i, o, k + Math.max(0, Math.round((s - u.width) / 2)), g), M("col-sand", d, [r, i], m, "y", !f);
				}
			}
		}
	}
	if (y) {
		let r = t.groups[x[0]], i = Math.min(...x.map((e) => t.groups[e]?.x ?? N)), a = Math.min(...x.map((e) => t.groups[e]?.y ?? P)), o = [...x].sort((e, n) => (t.groups[e]?.x ?? 0) - (t.groups[n]?.x ?? 0)), s = [...x].sort((e, n) => (t.groups[e]?.y ?? 0) - (t.groups[n]?.y ?? 0)), c = (r, i, a, o, s) => {
			let c = X(t), l = new Set(i), u = a, d = o;
			if (s) {
				let t = hi(e, c, p).filter((e) => !l.has(e)), r = -Infinity, i = Infinity;
				for (let e of t) {
					let t = Li(c, n, e);
					t && (q(t) > r && (r = q(t)), t.x < i && (i = t.x));
				}
				Number.isFinite(r) && (u = Number.isFinite(i) ? i : a, d = Math.ceil(r + _));
			}
			for (let e of i) {
				jo(c, n, e, u, d, C);
				let t = c.groups[e];
				r === "row" ? u += t.width + g : d += t.height + _;
			}
			M(r === "row" ? "adj-row" : "adj-col", c, [], l, r === "row" ? "y" : "x", !0);
		};
		c("row", o, i, r.y, !1), c("row", x, i, a, !1), c("col", s, r.x, a, !1), c("col", x, i, a, !1), A.length === 0 && (c("row", x, i, a, !0), c("col", x, i, a, !0));
	}
	return A;
}
function Bo(e, t, n, r) {
	let i = !!r?.forceAlign;
	if (e.groups.length < (i ? 2 : 3) || !i && !n) return t;
	let a = xo(e, r?.pairSpecs);
	if (a.length === 0 && !i) return t;
	let o = a.length > 0 ? [...a] : (r?.pairSpecs ?? []).map((e) => ({
		parentId: e.parentId,
		pairMembers: e.members,
		explicitLike: !!e.explicitLike,
		bridges: [],
		upstreamSiblings: [],
		downstreamSiblings: []
	}));
	if (o.length === 0) return t;
	let s = Ii(e), c = ba(e, J), l = Da(e).blockEdges, u = So(e), d = yo(e, null), f = Or(Dr(e)), p = t, m = null;
	for (let t of o) {
		let [a, o] = Wa(e, p, l, J, u), h = ma(pa(p), J), g = pi(p).area, _ = zo(e, p, s, c, l, u, f, t, d, a, o, h, r);
		if (_.length === 0) continue;
		if (_.sort((e, t) => e.rev - t.rev || e.bend - t.bend || e.arDist - t.arDist || e.estY1 - t.estY1 || e.estCross - t.estCross || e.estLen - t.estLen || e.area - t.area), i) {
			let t = (e) => e === "row-sand" || e === "row-banner" || e === "adj-row", r = [], i = (e) => {
				e && !r.includes(e) && r.length < Ao && r.push(e);
			};
			if (i(_[0]), i(_.find((e) => t(e.family))), i(_.find((e) => !t(e.family))), !n || r.length === 1) {
				p = r[0].layout, m = null;
				continue;
			}
			let a = null;
			for (let t of r) {
				let r = n(e, t.layout), i = {
					cand: t,
					rev: t.rev,
					bend: t.bend,
					m: r,
					area: t.area
				};
				Zi(i, a) && (a = i);
			}
			a && (a.m.pin?.(), p = a.cand.layout, m = a.m);
			continue;
		}
		let v = si(p, f), y = _.filter((e) => e.estLen <= v.estLen + 1.5 && (e.estY1 < v.estY1 * .985 - .04 || e.estY1 <= v.estY1 + .1 && (e.area < g * .9 || e.arDist < h - .05 || e.estLen < v.estLen - 5)));
		if (y.length === 0) continue;
		let b = (e) => e === "row-sand" || e === "row-banner" || e === "adj-row", x = y[0], S = [x], C = (e) => {
			e && !S.includes(e) && S.length < ko && S.push(e);
		};
		C(y.find((e) => e.shapeKey !== x.shapeKey && e.estY1 <= x.estY1 + .25)), C(y.find((e) => b(e.family) !== b(x.family))), S.length < 2 && y.length >= 2 && C(y[1]), m ||= n(e, p);
		let w = null;
		for (let t of S) {
			let r = n(e, t.layout);
			if (!Qi(r, m, t.area, g, t.arDist, h)) continue;
			let i = {
				cand: t,
				rev: t.rev,
				bend: t.bend,
				m: r,
				area: t.area,
				arDist: t.arDist
			};
			$i(i, w) && (w = i);
		}
		w && (w.m.pin?.(), p = w.cand.layout, m = w.m);
	}
	return m && m.pin?.(), p;
}
// src/layout/likeGroups.ts
var Vo = /* @__PURE__ */ new WeakMap(), Ho = /* @__PURE__ */ new WeakMap(), Uo = /* @__PURE__ */ new WeakMap(), Wo = /* @__PURE__ */ new WeakMap();
function Go(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function Ko(e) {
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
	for (let e of d) oa(f, e.from, e), oa(p, e.to, e);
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
function qo(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function Jo(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function Yo(e, t, n) {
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
function Xo(e, t, n) {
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
			}), u = o.map((e) => _a(t.descNodes.get(e) ?? [])), f = o.map((e) => m(e)), _ = [];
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
			let v = Yo(i.length, o.length, _), x = /* @__PURE__ */ new Map();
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
			for (let t of e.nodeSlots) oa(i, t.icon, t);
			for (let e of r) oa(a, e.icon.toLowerCase(), e);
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
			let a = Yo(n.length, r.length, i);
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
function Zo(e) {
	if (!Go(e)) return [];
	let t = Vo.get(e);
	if (t !== void 0) return t;
	let n = Ko(e), r = /* @__PURE__ */ new Map(), i = (e) => {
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
		n.groupById.has(e) && (e === t.id || qo(n.groupById, t.id, e) || qo(n.groupById, e, t.id) || (r.has(t.id) || r.set(t.id, t.id), r.has(e) || r.set(e, e), a(t.id, e), o.add(t.id), s.set(e, (s.get(e) ?? 0) + 1)));
	}
	let c = /* @__PURE__ */ new Map();
	for (let e of r.keys()) oa(c, i(e), e);
	let l = [];
	for (let e of c.values()) {
		if (e.length < 2) continue;
		let t = e.filter((t) => !e.some((e) => e !== t && qo(n.groupById, e, t)));
		if (t.length < 2) continue;
		t.sort((e, t) => {
			let r = +!!o.has(e), i = +!!o.has(t);
			if (r !== i) return r - i;
			let a = s.get(e) ?? 0, c = s.get(t) ?? 0;
			return a === c ? (n.groupDeclIdx.get(e) ?? 0) - (n.groupDeclIdx.get(t) ?? 0) : c - a;
		});
		let [r, ...i] = t;
		i.sort((e, t) => (n.groupDeclIdx.get(e) ?? 0) - (n.groupDeclIdx.get(t) ?? 0));
		let a = [r, ...i], c = a.map((e) => Jo(n.groupById, e));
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
				let t = i.members.find((t) => qo(n.groupById, t, e));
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
		let r = n.groupById.get(t.members[0])?.parentId ?? null, i = t.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === r), a = i;
		if (a) {
			for (let n = 0; n < t.members.length && a; n++) for (let r = n + 1; r < t.members.length; r++) if (Ci(e, t.members[n], t.members[r])) {
				a = !1;
				break;
			}
		}
		let o = Xo(e, n, t.members);
		f.push({
			id: t.members[0],
			members: t.members,
			parentId: i ? r : void 0,
			isParallelSiblings: a,
			maxDepth: t.maxDepth,
			mapping: o
		});
	}
	return Vo.set(e, f), f;
}
function Qo(e) {
	if (!Go(e)) return /* @__PURE__ */ new Set();
	let t = Ho.get(e);
	if (t !== void 0) return t;
	let n = /* @__PURE__ */ new Set();
	for (let t of Zo(e)) for (let e of t.mapping.nodeSlotByActual.keys()) n.add(e);
	return Ho.set(e, n), n;
}
function $o(e) {
	if (!Go(e)) return /* @__PURE__ */ new Set();
	let t = Uo.get(e);
	if (t !== void 0) return t;
	let n = /* @__PURE__ */ new Set();
	for (let t of Zo(e)) for (let e of t.mapping.groupSlotByActual.keys()) n.add(e);
	return Uo.set(e, n), n;
}
function es(e, t, n) {
	let r = Wo.get(e);
	r || (r = /* @__PURE__ */ new Map(), Wo.set(e, r));
	let i = r.get(t.id);
	if (i) return i;
	let a = new Map(e.groups.map((e) => [e.id, e])), o = new Map(e.nodes.map((e) => [e.id, e])), { rootSlot: s, nodeSlotByActual: c, groupSlotByActual: l, ownerMemberByNode: u, ownerMemberByGroup: d } = t.mapping, f = [], p = [], m = /* @__PURE__ */ new Map(), h = (e) => {
		let t = "", n, r = -1, i = -1;
		for (let o of e.memberGroups.values()) {
			let e = a.get(o);
			if (!e) continue;
			let s = sn(e.label, !!e.icon), c = cn(e.label, Math.max(s, 160), !!e.icon);
			(s > r || s === r && c > i) && (r = s, i = c, t = e.label, n = e.icon);
		}
		return n ? {
			label: t,
			icon: n
		} : { label: t };
	}, g = (e, t) => {
		let n = h(e);
		m.set(e.slotId, n);
		let r;
		if (t !== void 0) for (let n of e.memberGroups.values()) {
			let i = a.get(n)?.like;
			if (!i) continue;
			let o = l.get(i);
			if (o && o.slotId !== e.slotId && o.parentSlotId === t) {
				r = o.slotId;
				break;
			}
		}
		let i = {
			id: e.slotId,
			label: n.label,
			...n.icon ? { icon: n.icon } : {},
			...r ? { like: r } : {},
			...t ? { parentId: t } : {}
		};
		f.push(i);
		for (let t of e.nodeSlots) {
			let n = t.memberNodes.values().next().value, r = n ? o.get(n) : void 0, i = {
				id: t.slotId,
				label: r?.label ?? t.slotId,
				icon: r?.icon ?? t.icon,
				visible: !0,
				parentId: e.slotId,
				...t.mount ? { mount: t.mount } : {}
			};
			p.push(i);
		}
		for (let t of e.childGroupSlots) g(t, e.slotId);
	};
	g(s, void 0);
	let _ = /* @__PURE__ */ new Map(), v = (e) => {
		let t = _.get(e);
		return t || (t = `__like_ext_${_.size}`, _.set(e, t), p.push({
			id: t,
			label: t,
			icon: "server",
			visible: !0
		})), t;
	}, y = (e, t) => {
		let n = c.get(e);
		if (n && u.get(e) === t) return n.slotId;
		let r = l.get(e);
		if (r && d.get(e) === t) return r.slotId;
		let i = u.get(e) ?? d.get(e);
		return v(i !== void 0 && i !== t ? `peer:${c.get(e)?.slotId ?? l.get(e)?.slotId ?? e}` : `ext:${e}`);
	}, b = e.steps.map((e, t) => {
		let n = [], r = [], i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = (e, t, o, s, c, l) => {
			let f = u.get(e) ?? d.get(e), p = u.get(t) ?? d.get(t);
			if (f === void 0 && p === void 0) return;
			let m = /* @__PURE__ */ new Set();
			f !== void 0 && m.add(f), p !== void 0 && m.add(p);
			for (let u of m) {
				let d = y(e, u), f = y(t, u);
				if (!d || !f || d.startsWith("__like_ext_") && f.startsWith("__like_ext_")) continue;
				let p = `${d}\0${f}\0${s}\0${c}\0${l ?? ""}`;
				if (o) {
					if (i.has(p)) continue;
					i.add(p), n.push({
						from: d,
						to: f,
						style: s,
						direction: c,
						parallel: !1
					});
				} else {
					if (a.has(p)) continue;
					a.add(p), r.push({
						from: d,
						to: f,
						style: s,
						direction: c,
						...l ? { label: l } : {}
					});
				}
			}
		};
		for (let t of e.animations) o(t.from, t.to, !0, t.style, t.direction);
		for (let t of e.statics) o(t.from, t.to, !1, t.style, t.direction, t.label);
		return {
			index: t,
			title: e.title,
			description: "",
			focus: [],
			states: [],
			animations: n,
			statics: r
		};
	});
	b.length === 0 && b.push({
		index: 0,
		title: "",
		description: "",
		focus: [],
		states: [],
		animations: [],
		statics: []
	});
	let x = {
		title: e.title,
		groups: f,
		nodes: p,
		steps: b
	}, S = oo(x), C = s.childGroupSlots.length > 0 ? n.buildNested(x, s.slotId, n.columnLayout, S, !1, 0) : n.buildSingle(x, s.slotId, n.columnLayout, void 0, void 0, void 0, S, void 0, !1, 0), w = m.get(s.slotId) ?? { label: "" }, T = C.width;
	for (let e of t.members) {
		let t = a.get(e);
		t && (T = Math.max(T, sn(t.label, !!t.icon)));
	}
	let E = Math.round((T - C.width) / 2), D = cn(w.label, C.width, !!w.icon), O = D;
	for (let e of t.members) {
		let t = a.get(e);
		t && (O = Math.max(O, cn(t.label, T, !!t.icon)));
	}
	let k = O - D, A = C.height + k, j = C.head + k, M = /* @__PURE__ */ new Map();
	for (let e of t.members) {
		let n = /* @__PURE__ */ new Map([[e, {
			x: 0,
			y: 0,
			width: T,
			height: A
		}]]), r = /* @__PURE__ */ new Map([[e, {
			x: 0,
			y: 0,
			width: T,
			height: A
		}]]), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), c = (t) => {
			let s = t.memberGroups.get(e);
			if (s) {
				if (s !== e) {
					let e = C.groups.get(t.slotId);
					e && n.set(s, {
						x: e.x + E,
						y: e.y + k,
						width: e.width,
						height: e.height
					});
					let i = C.groupsFlipped.get(t.slotId) ?? e;
					i && r.set(s, {
						x: i.x + E,
						y: i.y + k,
						width: i.width,
						height: i.height
					});
				}
				for (let n of t.nodeSlots) {
					let t = n.memberNodes.get(e);
					if (!t) continue;
					let r = C.nodes.get(n.slotId);
					if (r) {
						i.set(t, {
							x: r.x + E,
							y: r.y + k,
							width: r.width,
							height: r.height
						});
						let e = C.nodeLoopRoom.get(n.slotId);
						e !== void 0 && e > 0 && a.set(t, e);
						let s = C.reflectConst.get(n.slotId);
						s !== void 0 && o.set(t, s + 2 * k);
					}
				}
				for (let e of t.childGroupSlots) c(e);
			}
		};
		c(s), M.set(e, {
			id: e,
			width: T,
			height: A,
			head: j,
			contentHeight: C.contentHeight,
			loopRoom: C.loopRoom,
			nodeLoopRoom: a,
			flippable: t.parentId !== void 0 && C.flippable,
			nodes: i,
			groups: n,
			groupsFlipped: r,
			reflectConst: o,
			...C.recursive ? { recursive: !0 } : {}
		});
	}
	return r.set(t.id, M), M;
}
function ts(e, t, n, r) {
	if (!Go(e)) return [];
	let i = Zo(e);
	if (i.length === 0) return [];
	let a = /* @__PURE__ */ new Map();
	for (let e = 0; e < t.length; e++) a.set(t[e].id, e);
	let o = [];
	for (let s of i) {
		let i = s.members.filter((e) => a.has(e));
		if (i.length === 0) continue;
		let c = es(e, s, r);
		for (let e of i) {
			let n = c.get(e), r = a.get(e);
			n && r !== void 0 && (t[r] = n);
		}
		s.isParallelSiblings && s.parentId === n && i.length >= 2 && o.push(i);
	}
	return o;
}
function ns(e, t) {
	if (!e.memberGroups.has(t)) return !1;
	for (let n of e.nodeSlots) if (n.mount !== "border" && !n.memberNodes.has(t)) return !1;
	for (let n of e.childGroupSlots) if (!ns(n, t)) return !1;
	return !0;
}
function rs(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	if (!Go(e)) return {
		repContainerToClass: t,
		nonRepLocked: n,
		allLocked: r
	};
	let i = Zo(e), a = fi(e);
	for (let e of i) for (let t of e.members) for (let e of a.descGroups.get(t) ?? [t]) r.add(e);
	let o = [...i].sort((e, t) => e.maxDepth - t.maxDepth), s = /* @__PURE__ */ new Set();
	for (let e of o) {
		if (e.members.some((e) => s.has(e))) {
			for (let t of e.members) for (let e of a.descGroups.get(t) ?? [t]) n.add(e);
			continue;
		}
		let r = e.members.find((t) => ns(e.mapping.rootSlot, t));
		if (r) {
			for (let n of a.descGroups.get(r) ?? [r]) t.set(n, e), s.add(n);
			for (let t of e.members) if (t !== r) for (let e of a.descGroups.get(t) ?? [t]) n.add(e), s.add(e);
		} else for (let t of e.members) for (let e of a.descGroups.get(t) ?? [t]) n.add(e), s.add(e);
	}
	return {
		repContainerToClass: t,
		nonRepLocked: n,
		allLocked: r
	};
}
function is(e, t, n) {
	let r = t.members.filter((t) => t in e.groups);
	if (r.length < 2) return !0;
	let i = e.groups[r[0]];
	for (let t = 1; t < r.length; t++) {
		let n = e.groups[r[t]];
		if (Math.abs(n.width - i.width) > .5 || Math.abs(n.height - i.height) > .5) return !1;
	}
	let a = (i) => {
		if (i !== t.mapping.rootSlot) {
			let t = null;
			for (let n of r) {
				let r = i.memberGroups.get(n);
				if (!r) continue;
				let a = e.groups[n], o = e.groups[r];
				if (!a || !o) return !1;
				let s = [
					o.x - a.x,
					o.y - a.y,
					o.width,
					o.height
				];
				if (!t) t = s;
				else if (Math.abs(s[0] - t[0]) > 1 || Math.abs(s[1] - t[1]) > 1 || Math.abs(s[2] - t[2]) > 1 || Math.abs(s[3] - t[3]) > 1) return !1;
			}
		}
		for (let t of i.nodeSlots) {
			if (t.mount === "border") continue;
			let i = null;
			for (let a of r) {
				let r = t.memberNodes.get(a);
				if (!r || n.nodeById.get(r)?.mount === "border") continue;
				let o = e.groups[a], s = e.nodes[r];
				if (!o || !s) return !1;
				let c = [s.x - o.x, s.y - o.y];
				if (!i) i = c;
				else if (Math.abs(c[0] - i[0]) > 1 || Math.abs(c[1] - i[1]) > 1) return !1;
			}
		}
		for (let e of i.childGroupSlots) if (!a(e)) return !1;
		return !0;
	};
	return a(t.mapping.rootSlot);
}
function as(e, t, n, r, i) {
	let a = r.mapping.ownerMemberByGroup.get(n);
	if (!a || !(a in t.groups)) return null;
	let o = fi(e), s = t.groups[a], c = o.groupById.get(a);
	if (!c) return null;
	let l = i ?? t, u = r.members.filter((e) => e in l.groups && e in t.groups);
	if (u.length < 2) return t;
	let d = s.width;
	for (let e of u) {
		let t = o.groupById.get(e);
		t && (d = Math.max(d, sn(t.label, !!t.icon)));
	}
	let f = cn(c.label, s.width, !!c.icon), p = f;
	for (let e of u) {
		let t = o.groupById.get(e);
		t && (p = Math.max(p, cn(t.label, d, !!t.icon)));
	}
	let m = Math.round((d - s.width) / 2), h = p - f, g = s.height + h, _ = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map(), y = (e) => {
		if (e !== r.mapping.rootSlot) {
			let n = e.memberGroups.get(a);
			if (!n) return !1;
			let r = t.groups[n];
			if (!r) return !1;
			for (let t of u) {
				let i = e.memberGroups.get(t);
				if (!i) continue;
				let a = o.groupById.get(i);
				if (!a) continue;
				if (sn(a.label, !!a.icon) > r.width + .5) return !1;
				let s = o.groupById.get(n);
				if (s && cn(a.label, r.width, !!a.icon) > cn(s.label, r.width, !!s.icon) + .5) return !1;
			}
			_.set(e, {
				x: r.x - s.x + m,
				y: r.y - s.y + h,
				width: r.width,
				height: r.height
			});
		}
		for (let n of e.nodeSlots) {
			if (n.mount === "border") continue;
			let e = n.memberNodes.get(a);
			if (!e || o.nodeById.get(e)?.mount === "border") continue;
			let r = t.nodes[e];
			if (!r) return !1;
			v.set(n, {
				x: r.x - s.x + m,
				y: r.y - s.y + h,
				width: r.width,
				height: r.height
			});
		}
		for (let t of e.childGroupSlots) if (!y(t)) return !1;
		return !0;
	};
	if (!y(r.mapping.rootSlot)) return null;
	let b = J.twinAlignTolPx, x = r.isParallelSiblings && r.parentId !== void 0 && vi(l, u, b), S = X(l), C = new Map(u.map((e) => [e, { ...l.groups[e] }])), w = /* @__PURE__ */ new Set();
	for (let e of u) {
		let t = S.groups[e];
		if (!t) continue;
		let n = t.x, r = t.y;
		S.groups[e] = {
			x: n,
			y: r,
			width: d,
			height: g
		};
		for (let [t, i] of _) {
			let a = t.memberGroups.get(e);
			a && (S.groups[a] = {
				x: n + i.x,
				y: r + i.y,
				width: i.width,
				height: i.height
			});
		}
		for (let [t, i] of v) {
			let a = t.memberNodes.get(e);
			a && (S.nodes[a] = {
				x: n + i.x,
				y: r + i.y,
				width: i.width,
				height: i.height
			});
		}
		w.add(o.groupById.get(e)?.parentId ?? null);
	}
	for (let t of w) {
		let n = u.filter((e) => (o.groupById.get(e)?.parentId ?? null) === t), r = new Set(n), i = t === null ? 60 : 36, a = t === null ? 34 : 22, s = "y";
		if (n.length >= 2) {
			let c = C.get(n[0]), u = n.every((e) => Math.abs(C.get(e).y - c.y) <= b), f = n.every((e) => Math.abs(C.get(e).x - c.x) <= b), p = hi(e, l, t).filter((e) => !r.has(e));
			if (u) {
				let e = [...n].sort((e, t) => C.get(e).x - C.get(t).x), t = 0;
				for (let n = 0; n < e.length; n++) {
					let r = e[n], a = C.get(r);
					if (n > 0) {
						let s = C.get(e[n - 1]);
						if (t > 0) {
							for (let e of p) {
								let n = mi(l, e, o.groupById);
								n && n.x >= s.x + s.width - b && n.x + n.width <= a.x + b && gi(S, o, e, t, 0);
							}
							gi(S, o, r, t, 0);
						}
						let c = S.groups[e[n - 1]], u = S.groups[r], d = c.x + c.width + i - u.x;
						if (d > .5) {
							let e = Math.ceil(d);
							gi(S, o, r, e, 0), t += e;
						}
					}
					t += Math.max(0, Math.ceil(d - a.width));
				}
				s = "x";
			} else if (f) {
				let e = [...n].sort((e, t) => C.get(e).y - C.get(t).y), t = 0;
				for (let n = 0; n < e.length; n++) {
					let r = e[n], i = C.get(r);
					if (n > 0) {
						let s = C.get(e[n - 1]);
						if (t > 0) {
							for (let e of p) {
								let n = mi(l, e, o.groupById);
								n && n.y >= s.y + s.height - b && n.y + n.height <= i.y + b && gi(S, o, e, 0, t);
							}
							gi(S, o, r, 0, t);
						}
						let c = S.groups[e[n - 1]], u = S.groups[r], d = c.y + c.height + a - u.y;
						if (d > .5) {
							let e = Math.ceil(d);
							gi(S, o, r, 0, e), t += e;
						}
					}
					t += Math.max(0, Math.ceil(g - i.height));
				}
				s = "y";
			}
		}
		bi(e, S, t, r, s, { idx: o }), xi(e, S, t, {
			idx: o,
			allowShrink: !1
		});
	}
	yi(S);
	let T = o.hasBorderMounts ? Rn(e, S) : S;
	return o.hasBorderMounts && os(e, T, o, [r]), !is(T, r, o) || x && !vi(T, u, b) || da(e, T).length !== 0 ? null : T;
}
function os(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	for (let t of e.nodes) t.mount === "border" && t.parentId !== void 0 && oa(i, t.parentId, t);
	if (i.size !== 0) for (let a of r) {
		let r = a.members.filter((e) => e in t.groups);
		if (r.length < 2) continue;
		let o = 0, s = 0;
		for (let e of r) {
			let n = t.groups[e];
			n.width > o && (o = n.width), n.height > s && (s = n.height);
		}
		let c = !1;
		for (let e of r) {
			let n = t.groups[e], r = o - n.width, a = s - n.height;
			if (r <= .5 && a <= .5) continue;
			c = !0;
			let l = n.x + n.width, u = n.y + n.height;
			n.width = o, n.height = s;
			for (let n of i.get(e) ?? []) {
				let e = t.nodes[n.id];
				if (!e) continue;
				let i = e.x + e.width / 2, o = e.y + e.height / 2;
				Math.abs(i - l) <= 4 && (e.x += r), Math.abs(o - u) <= 4 && (e.y += a);
			}
		}
		if (!c) continue;
		let l = a.parentId;
		if (l !== void 0) {
			let i = l === null ? 60 : 36, a = l === null ? 34 : 22, o = J.twinAlignTolPx, s = t.groups[r[0]], c = r.every((e) => Math.abs(t.groups[e].y - s.y) <= o), u = r.every((e) => Math.abs(t.groups[e].x - s.x) <= o);
			if (c) {
				let a = [...r].sort((e, n) => t.groups[e].x - t.groups[n].x);
				for (let e = 1; e < a.length; e++) {
					let r = t.groups[a[e - 1]], o = t.groups[a[e]], s = r.x + r.width + i - o.x;
					s > .5 && gi(t, n, a[e], Math.ceil(s), 0);
				}
				bi(e, t, l, new Set(r), "x", { idx: n });
			} else if (u) {
				let i = [...r].sort((e, n) => t.groups[e].y - t.groups[n].y);
				for (let e = 1; e < i.length; e++) {
					let r = t.groups[i[e - 1]], o = t.groups[i[e]], s = r.y + r.height + a - o.y;
					s > .5 && gi(t, n, i[e], 0, Math.ceil(s));
				}
				bi(e, t, l, new Set(r), "y", { idx: n });
			} else bi(e, t, l, new Set(r), "y", { idx: n });
			xi(e, t, l, {
				idx: n,
				allowShrink: !1
			}), yi(t);
		}
	}
}
function ss(e, t, n, r) {
	if (!Go(e)) return t;
	let i = Zo(e);
	if (i.length === 0) return t;
	let a = fi(e), o = J.twinAlignTolPx, s = a.hasBorderMounts, c = t, l = null;
	for (let t of i) {
		if (is(c, t, a)) continue;
		let o = /* @__PURE__ */ new Set(), u = (n, r) => {
			if (!r || !is(r, t, a) || da(e, r).length !== 0) return;
			let i = zi(r);
			o.has(i) || (o.add(i), n.push(r));
		}, d = [];
		for (let n of t.members) n in c.groups && ns(t.mapping.rootSlot, n) && u(d, as(e, c, n, t, c));
		let f = es(e, t, n), p = X(c), m = /* @__PURE__ */ new Set();
		for (let e of t.members) {
			let t = f.get(e), n = p.groups[e];
			t && n && (_i(p, e, t, n.x, n.y), m.add(a.groupById.get(e)?.parentId ?? null));
		}
		for (let n of m) bi(e, p, n, new Set(t.members.filter((e) => (a.groupById.get(e)?.parentId ?? null) === n)), "y", { idx: a }), xi(e, p, n, {
			idx: a,
			allowShrink: !1
		});
		yi(p);
		let h = s ? Rn(e, p) : p;
		s && os(e, h, a, i);
		let g = [];
		u(g, h);
		let _ = d[0];
		if (d.length >= 2) {
			l ??= Or(Dr(e));
			let t = si(_, l);
			for (let e = 1; e < d.length; e++) {
				let n = d[e], r = si(n, l);
				(r.estY1 < t.estY1 - 1e-6 || Math.abs(r.estY1 - t.estY1) <= 1e-6 && r.estLen < t.estLen) && (_ = n, t = r);
			}
		}
		let v = g[0];
		if (!_ && v) c = v;
		else if (_ && !v) c = _;
		else if (_ && v) {
			l ??= Or(Dr(e));
			let t = si(_, l), n = si(v, l);
			if (!(t.estY1 < n.estY1 - .02 && t.estLen <= n.estLen + 1.5)) c = v;
			else if (r) {
				let t = r(e, v), n = r(e, _);
				n.crossings <= t.crossings && n.sharedCrossings <= t.sharedCrossings && n.railBends <= t.railBends && n.railLen <= t.railLen + .5 && n.y1 < t.y1 - 1e-4 ? (n.pin?.(), c = _) : (t.pin?.(), c = v);
			} else c = _;
		}
	}
	let u = (e, t) => {
		for (let n = 0; n <= t; n++) {
			let t = i[n];
			if (!t.isParallelSiblings || t.parentId === void 0) continue;
			let r = t.members.filter((t) => t in e.groups);
			if (r.length >= 2 && !vi(e, r, o)) return !1;
		}
		return !0;
	}, d = s ? (t) => os(e, t, a, i) : void 0;
	for (let t = 0; t < i.length; t++) {
		let s = i[t];
		if (!s.isParallelSiblings || s.parentId === void 0) continue;
		let l = s.members.filter((e) => e in c.groups);
		if (l.length < 2) continue;
		let f = vi(c, l, o), p = {
			parentId: s.parentId,
			members: l,
			explicitLike: !0
		}, m = xo(e, [p]).length > 0;
		if (f && !m) continue;
		let h = is(c, s, a) ? void 0 : es(e, s, n);
		c = Bo(e, c, r, {
			pairSpecs: [p],
			templateBlocks: h,
			forceAlign: !f,
			afterPlace: d,
			isValidCandidate: (e) => u(e, t)
		});
	}
	if (s) {
		let t = X(c);
		os(e, t, a, i), da(e, t).length === 0 && (c = t);
	}
	return c;
}
// src/layout/twinAlign.ts
var cs = !1;
function ls() {
	return cs;
}
function us(e) {
	let t = cs;
	cs = !0;
	try {
		return e();
	} finally {
		cs = t;
	}
}
var Q = (e, t) => t === "x" ? e.x : e.y, ds = (e, t) => t === "x" ? e.width : e.height, fs = (e, t) => Q(e, t) + ds(e, t), ps = (e, t) => Q(e, t) + ds(e, t) / 2, ms = (e, t) => e < t ? `${e}\0${t}` : `${t}\0${e}`;
function hs(e, t, n, r) {
	t === "x" ? (e.x = n, e.width = r) : (e.y = n, e.height = r);
}
function gs(e, t, n, r) {
	if (e === null) return t.x >= 0 && t.y >= 0;
	let i = n.groups[e], a = r.get(e);
	if (!i || !a) return !1;
	let o = cn(a.label, i.width, !!a.icon);
	return t.x >= i.x + 16 - .5 && t.x + t.width <= i.x + i.width - 16 + .5 && t.y >= i.y + o + 16 - .5 && t.y + t.height <= i.y + i.height - 16 + .5;
}
function _s(e, t, n) {
	let r = 0;
	for (let [i, a] of e) {
		if (n && !n.has(i) && !n.has(a)) continue;
		let e = t.nodes[i], o = t.nodes[a];
		e && o && (r += Math.abs(e.x + e.width / 2 - (o.x + o.width / 2)) + Math.abs(e.y + 50 - (o.y + 50)));
	}
	return r;
}
function vs(e, t, n, r, i) {
	if (i !== 0) for (let [a, o] of [[t, e.groups], [n, e.nodes]]) for (let e of a) {
		let t = o[e];
		t && (r === "x" ? t.x += i : t.y += i);
	}
}
function ys(e, t, n) {
	if (t !== 0 || n !== 0) for (let r of [e.groups, e.nodes]) for (let e in r) {
		let i = r[e];
		i && (i.x += t, i.y += n);
	}
}
function bs(e, t, n, r, i) {
	if (!e || e.length === 0) return;
	let a = Q(t, r), o = fs(t, r), s = Q(n, r), c = fs(n, r);
	for (let t of e) {
		let e = i[t.id];
		if (!e) continue;
		let n = r === "x" ? e.width / 2 : 50, l = Q(e, r) + n, u = Math.abs(l - a) <= 2 ? s : Math.abs(l - o) <= 2 ? c : null;
		u !== null && (r === "x" ? e.x = Math.round(u - n) : e.y = Math.round(u - n));
	}
}
function xs(e, t) {
	let n = 0, r = 0;
	for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
		let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
		n += Math.min(a, o), r += Math.max(a, o);
	}
	return [r > 0 ? n / r : 0, n];
}
function Ss(e, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set()) {
	let r = [];
	for (let i of e) t.has(i.a) || n.has(i.b) || (t.add(i.a), n.add(i.b), r.push([i.a, i.b]));
	return r;
}
function Cs(e, t) {
	if (e.length === 0) return 0;
	let n = 0, r = -1;
	for (let i of e) {
		let a = 0;
		for (let n of e) Math.abs(n - i) <= t && a++;
		(a > r || a === r && Math.abs(i) < Math.abs(n) - .5) && (r = a, n = i);
	}
	return n;
}
function ws(e) {
	let t = new Map(e.groups.map((e) => [e.id, e])), n = new Map(e.nodes.map((e) => [e.id, e])), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
	for (let t of e.groups) oa(r, t.parentId ?? null, t.id), t.parentId !== void 0 && oa(a, t.parentId, t.id), i.set(t.id, []), s.set(t.id, [t.id]), c.set(t.id, []), l.set(t.id, []);
	for (let n of e.groups) for (let e = n.parentId; e !== void 0; e = t.get(e)?.parentId) s.get(e)?.push(n.id);
	for (let n of e.nodes) {
		n.mount === "border" ? n.parentId !== void 0 && oa(o, n.parentId, n) : (oa(i, n.parentId ?? null, n), n.parentId !== void 0 && oa(a, n.parentId, n.id));
		for (let e = n.parentId; e !== void 0; e = t.get(e)?.parentId) c.get(e)?.push(n.id), n.mount !== "border" && l.get(e)?.push(n);
	}
	return {
		groupById: t,
		nodeById: n,
		childGroupsByParent: r,
		directNonMountNodes: i,
		directItemsByGroup: a,
		directMountsByGroup: o,
		subGroupsMap: s,
		subNodesMap: c,
		descNonMountNodes: l
	};
}
var Ts = (e, t, n) => t.groupById.has(n) ? e.groups[n] : e.nodes[n];
function Es(e, t, n) {
	let r = [...e.childGroupsByParent.get(t) ?? [], ...(e.directNonMountNodes.get(t) ?? []).map((e) => e.id)];
	return n ? r.filter((t) => Ts(n, e, t) !== void 0) : r;
}
function Ds(e, t, n, r, i) {
	if (i !== 0) {
		if (t.groupById.has(n)) vs(e, t.subGroupsMap.get(n) ?? [n], t.subNodesMap.get(n) ?? [], r, i);
		else {
			let t = e.nodes[n];
			if (!t) return;
			r === "x" ? t.x += i : t.y += i;
		}
	}
}
function Os(e, t, n, r) {
	let i = r === "x" ? "y" : "x", a = Infinity;
	for (let o = 0; o < n.length; o++) {
		let s = Ts(e, t, n[o]);
		if (s) for (let c = o + 1; c < n.length; c++) {
			let o = Ts(e, t, n[c]);
			if (o && Q(s, i) < fs(o, i) && Q(o, i) < fs(s, i)) {
				let e = Math.max(Q(o, r) - fs(s, r), Q(s, r) - fs(o, r));
				e >= 16 && e < a && (a = e);
			}
		}
	}
	return Number.isFinite(a) ? a : 32;
}
function ks(e, t) {
	let [n, r] = fa(t), [i, a] = fa(e);
	ys(e, Math.max(0, Math.max(0, n) - i), Math.max(0, Math.max(0, r) - a));
}
var As = (e, t, n, r) => e.every((e) => !xa(t, e.a, e.b, r) || xa(n, e.a, e.b, r));
function js(e, t, n, r, i, a, o, s, c = 0) {
	let l = a === "x" ? "y" : "x", u = new Set(i), d = new Set(i);
	for (let i = 0; i < r.length * 2; i++) {
		let i = !1;
		for (let f of [...d]) {
			let p = Ts(e, n, f), m = t(f);
			for (let h of r) {
				if (u.has(h) || h === f) continue;
				let r = Ts(e, n, h);
				if (s === "bi") {
					if (Q(r, l) >= fs(p, l) || Q(p, l) >= fs(r, l)) continue;
				} else if (!fn(p, r)) continue;
				let g = !0, _ = o;
				if (s !== "pos-overlap") {
					let e = t(h), n = Q(e, a) - fs(m, a), r = Q(m, a) - fs(e, a);
					if (s === "bi-overlap") {
						let t = Q(e, l) < fs(m, l) && Q(m, l) < fs(e, l);
						if (a === "y" && !t && r < -.5 && n < -.5) continue;
						g = ps(e, a) >= ps(m, a) - .5;
					} else g = ps(e, a) > ps(m, a) + .5 || Math.abs(ps(e, a) - ps(m, a)) <= .5 && c >= 0;
					let i = g ? n : r;
					_ = i >= 16 ? i : o;
				}
				let v = g ? fs(p, a) + _ - Q(r, a) : fs(r, a) - (Q(p, a) - _);
				v > .5 && (Ds(e, n, h, a, g ? v : -v), d.add(h), i = !0);
			}
		}
		if (!i) break;
	}
}
var Ms = (e, t, n, r) => !r || e < r.cross || e === r.cross && t < r.len - .5 || e === r.cross && Math.abs(t - r.len) <= .5 && n < r.tie - .5, Ns = (e, t) => e.y1 < t.y1 - 1e-9 && e.railBends <= t.railBends && e.railLen <= t.railLen + 1e-6, Ps = (e, t, n) => !t || e.y1 < t.y1 - 1e-9 || Math.abs(e.y1 - t.y1) <= 1e-9 && (e.crossings < t.crossings || e.crossings === t.crossings && (e.sharedCrossings < t.sharedCrossings || e.sharedCrossings === t.sharedCrossings && n()));
function Fs(e, t, n) {
	let r = Infinity, i = Infinity, a = -Infinity, o = -Infinity, s = 0;
	for (let c of n) {
		let n = Ts(e, t, c);
		n && (s += n.width * n.height, r = Math.min(r, n.x), i = Math.min(i, n.y), a = Math.max(a, n.x + n.width), o = Math.max(o, n.y + n.height));
	}
	return Number.isFinite(r) ? {
		minX: r,
		minY: i,
		maxR: a,
		maxB: o,
		area: s
	} : null;
}
function Is(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) oa(t, n.icon.toLowerCase(), n);
	return t;
}
var Ls = (e, t) => Math.abs(t.y + t.height / 2 - (e.y + e.height / 2)) > Math.abs(t.x + t.width / 2 - (e.x + e.width / 2)) ? "x" : "y", Rs = (e) => [[e.a, e.b], [e.b, e.a]], zs = (e, t, n) => Math.abs(e.y + e.height / 2 - (t.y + t.height / 2)) <= n, Bs = (e, t, n, r, i, a) => {
	let [o, s] = Wa(e, t, n, J, a);
	return o > r || o === r && s > i ? null : [o, s];
}, Vs = (e, t, n, r, i, a) => da(e, t).length === 0 ? Bs(e, t, n, r, i, a) : null, Hs = (e, t, n, r) => e.crossings <= t.crossings && (e.sharedCrossings <= t.sharedCrossings || e.crossings + e.sharedCrossings < t.crossings + t.sharedCrossings) && e.railLen <= t.railLen + .5 && (n ? e.crossings + e.railBends <= t.crossings + t.railBends : e.railBends <= t.railBends) && (r || e.y1 < t.y1 - 1e-4);
function Us(e, t, n, r, i, a) {
	let o = e.groups[n], s = { ...o };
	return hs(o, r, i, a), bs(t.directMountsByGroup.get(n), s, o, r, e.nodes), o;
}
var Ws = (e, t, n, r) => r.every((r) => {
	let i = Ts(e, t, r);
	return !i || gs(n, i, e, t.groupById);
});
function Gs(e, t, n, r, i, a, o) {
	if (i === null) ks(n, t);
	else if (a) o && cc(n, t, r, i);
	else if (!Ws(n, r, i, Es(r, i))) return null;
	let s = Rn(e, n);
	return da(e, s).length === 0 ? s : null;
}
var Ks = (e, t, n, r, i = r) => {
	let a = e.groupById.get(t), o = e.groupById.get(n);
	return a && o ? cn(o.label, r, !!o.icon) - cn(a.label, i, !!a.icon) : 0;
};
function qs(e, t, n, r, i, a, o, s, c, l) {
	let u = e.groups[r];
	if (!u || !n.groupById.has(r) || !n.groupById.has(i)) return !1;
	let d = c ?? u.width, f = l ?? u.height, p = Ks(n, r, i, d);
	t.groups[i] = {
		x: o,
		y: s,
		width: d,
		height: f + p
	};
	for (let [n, r, i] of [[
		a.groupPairs,
		e.groups,
		t.groups
	], [
		a.nodePairs,
		e.nodes,
		t.nodes
	]]) for (let [e, t] of n) {
		let n = r[e];
		if (!n) return !1;
		i[t] = {
			x: o + (n.x - u.x),
			y: s + (n.y - u.y) + p,
			width: n.width,
			height: n.height
		};
	}
	return !0;
}
function Js(e, t, n = !1) {
	if (e.groups.length < 2) return t;
	let r = J.twinAlignTolPx, i = J.blockSepTolPx, a = J.twinJaccardMin, o = ba(e, J);
	if (o.length === 0) return t;
	let s = ws(e), { groupById: c, nodeById: l, childGroupsByParent: u, directItemsByGroup: d, directMountsByGroup: f, subGroupsMap: p, subNodesMap: m, descNonMountNodes: h } = s, g = (e) => {
		let t = 0;
		for (let n = c.get(e)?.parentId; n !== void 0; n = c.get(n)?.parentId) t++;
		return t;
	}, _ = new Set(o.map((e) => ms(e.a, e.b))), v = null, y = null, b = () => y ??= Ti(e), x = null, S = () => x ??= Da(e).blockEdges, C = (e, t) => Ts(e, s, t), w = (e, t) => Es(s, e, t), T = (e, t, n, r) => Ds(e, s, t, n, r), E = (e, t) => As(o, e, t, r), D = (e, t, n, r) => {
		let i = r ? g(n.a) - g(t.a) : g(t.a) - g(n.a);
		if (i !== 0) return i;
		let a = e.groups[t.a], o = e.groups[t.b], s = e.groups[n.a], c = e.groups[n.b];
		return Math.min(a.y, o.y) - Math.min(s.y, c.y) || Math.min(a.x, o.x) - Math.min(s.x, c.x) || Math.max(a.y, o.y) - Math.max(s.y, c.y) || Math.max(a.x, o.x) - Math.max(s.x, c.x);
	}, O = /* @__PURE__ */ new Map(), k = (t, n, r) => {
		let i = O.get(t);
		if (!i) {
			i = /* @__PURE__ */ new Map();
			let n = yo(e, t);
			for (let e of n.pairedBridges) {
				if (e.bridges.length === 0) continue;
				let t = e.bridges.map((e) => e.groupId);
				for (let n = 0; n < e.pairMembers.length; n++) for (let r = n + 1; r < e.pairMembers.length; r++) {
					let a = ms(e.pairMembers[n], e.pairMembers[r]), o = i.get(a);
					o || (o = /* @__PURE__ */ new Set(), i.set(a, o));
					for (let e of t) o.add(e);
				}
			}
			O.set(t, i);
		}
		return i.get(ms(n, r));
	}, A = (e, t, n = !0) => {
		let r = e.groups[t.a], a = e.groups[t.b];
		if (!r || !a) return null;
		let o = u.get(t.parent) ?? [], s = k(t.parent, t.a, t.b);
		for (let c of ["x", "y"]) {
			let l = c === "x" ? "y" : "x";
			if (fs(r, l) > Q(a, l) + i && fs(a, l) > Q(r, l) + i) continue;
			if (n) {
				let e = ps(r, c), t = ps(a, c);
				if (!(e >= Q(a, c) && e <= fs(a, c)) && !(t >= Q(r, c) && t <= fs(r, c))) continue;
			}
			let u = Math.min(fs(r, l), fs(a, l)), d = Math.max(Q(r, l), Q(a, l)), f = Math.min(Q(r, c), Q(a, c)), p = Math.max(fs(r, c), fs(a, c));
			if (!o.some((n) => {
				if (n === t.a || n === t.b || _.has(ms(n, t.a)) || _.has(ms(n, t.b)) || s?.has(n)) return !1;
				let r = e.groups[n];
				return r !== void 0 && Q(r, l) >= u - i && fs(r, l) <= d + i && Q(r, c) < p - i && fs(r, c) > f + i;
			})) return c;
		}
		return null;
	}, j = (t, n, r, i) => {
		let a = n.groups[r];
		if (!a || !gs(i, a, n, c)) return !1;
		for (let e of u.get(i) ?? []) {
			let t = e === r ? void 0 : n.groups[e];
			if (t && fn(a, t)) return !1;
		}
		return E(t, n) && da(e, n).length === 0;
	}, M, N = (t) => {
		if (!M) {
			M = [];
			let t = /* @__PURE__ */ new Set();
			for (let n of e.steps) for (let e of n.animations) {
				if (e.from === e.to || e.direction === "bidirectional") continue;
				let n = `${e.from}\0${e.to}`;
				t.has(n) || (t.add(n), M.push([e.from, e.to]));
			}
		}
		let n = 0;
		for (let [e, r] of M) {
			let a = t.nodes[e] ?? t.groups[e], o = t.nodes[r] ?? t.groups[r];
			a && o && ps(o, "x") > ps(a, "x") + i && n++;
		}
		return n;
	}, P = o.filter((e) => e.a in t.groups && e.b in t.groups && !xa(t, e.a, e.b, r)).sort((e, n) => D(t, e, n, !0));
	for (let e of P) {
		let n = v ?? t;
		if (xa(n, e.a, e.b, r)) continue;
		let i = A(n, e);
		if (!i) continue;
		let a = n.groups[e.a], o = n.groups[e.b], c = ds(a, i), l = ds(o, i);
		if (Math.abs(c - l) <= r) {
			let t = b(), r = Ai(Ei(t, n)), a = e.parent === null ? void 0 : n.groups[e.parent], o = a ? ps(a, i) : null, s = null;
			for (let [a, c] of Rs(e)) {
				let l = Q(n.groups[c], i) - Q(n.groups[a], i);
				if (Math.abs(l) <= .5) continue;
				let u = X(n), d = m.get(a) ?? [];
				if (vs(u, p.get(a) ?? [a], d, i, l), !j(n, u, a, e.parent)) continue;
				let f = Ai(Ei(t, u));
				if (f > r) continue;
				let h = _s(t, u, new Set(d)), g = o === null ? 0 : Math.abs(ps(u.groups[a], i) - o);
				Ms(f, h, g, s) && (s = {
					trial: u,
					cross: f,
					len: h,
					tie: g
				});
			}
			s && (v = s.trial);
		} else {
			let [t, r] = c >= l ? [e.a, e.b] : [e.b, e.a], a = n.groups[t], o = n.groups[r], u = Q(a, i), d = ds(a, i), f = Q(o, i), h = fs(o, i), g = X(n), _ = f < u - .5 ? u - f : h > u + d + .5 ? u + d - h : 0;
			if (_ !== 0) {
				let e = b(), t = Ai(Ei(e, n));
				if (vs(g, p.get(r) ?? [r], m.get(r) ?? [], i, _), Ai(Ei(e, g)) > t) continue;
			}
			Us(g, s, r, i, u, d), j(n, g, r, e.parent) && (v = g);
		}
	}
	if (n) for (let n of P) {
		let i = v ?? t;
		if (xa(i, n.a, n.b, r)) continue;
		let a = A(i, n, !1);
		if (!a) continue;
		let o = n.parent, c = w(o, i), l = new Map(c.map((e) => [e, { ...C(i, e) }])), u = Os(i, s, c, a), d = b(), f = Ai(Ei(d, i)), [p, m] = Wa(e, i, S()), h = N(i), g = null;
		for (let [t, r] of Rs(n)) {
			let n = i.groups[r], _ = i.groups[t], v = Q(n, a), y = Math.max(ds(n, a), ds(_, a)), b = v - Q(_, a), x = X(i);
			T(x, t, a, b);
			for (let e of [r, t]) ds(x.groups[e], a) < y - .5 && Us(x, s, e, a, v, y);
			if (js(x, (e) => l.get(e), s, c, [r, t], a, u, "bi", b), o === null) ks(x, i);
			else if (!Ws(x, s, o, c)) continue;
			if (!E(i, x) || da(e, x).length !== 0) continue;
			let C = Ai(Ei(d, x));
			if (C > f || N(x) < h || !Bs(e, x, S(), p, m)) continue;
			let w = _s(d, x), D = Math.abs(b);
			Ms(C, w, D, g) && (g = {
				trial: x,
				cross: C,
				len: w,
				tie: D
			});
		}
		g && (v = g.trial);
	}
	let F = (e, t, n) => {
		let r = Fs(n, s, d.get(e) ?? []);
		return r ? t === "x" ? r.maxR - r.minX : r.maxB - r.minY : 0;
	}, I = (e) => {
		if (c.has(e)) return _a(h.get(e) ?? []);
		let t = l.get(e);
		return t ? _a([t]) : /* @__PURE__ */ new Map();
	}, L = (e, t, n, i) => {
		let o = n === "x" ? "y" : "x", s = (d.get(e) ?? []).filter((e) => C(i, e) !== void 0), l = (d.get(t) ?? []).filter((e) => C(i, e) !== void 0), u = new Map([...s, ...l].map((e) => [e, I(e)])), f = [];
		for (let e of s) {
			let t = C(i, e), r = c.has(e), s = u.get(e);
			for (let d of l) {
				if (c.has(d) !== r) continue;
				let [l] = xs(s, u.get(d));
				if (l < a) continue;
				let p = C(i, d);
				f.push({
					a: e,
					b: d,
					jac: l,
					dist: Math.abs(Q(t, n) - Q(p, n)),
					pdist: Math.abs(Q(t, o) - Q(p, o)),
					apos: Q(t, n),
					tpos: Q(p, n)
				});
			}
		}
		f.sort((e, t) => t.jac - e.jac || e.dist - t.dist || e.pdist - t.pdist || e.apos - t.apos || e.tpos - t.tpos);
		let p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set(), h = Ss(f, p, m), g = s.filter((e) => c.has(e)), _ = l.filter((e) => c.has(e));
		if (g.length >= 2 && g.length === _.length) {
			let e = g.filter((e) => !p.has(e)), t = _.filter((e) => !m.has(e));
			if (e.length === 1 && t.length === 1) {
				let [a, o] = [e[0], t[0]], [s, c] = [i.groups[a], i.groups[o]], [, l] = xs(u.get(a), u.get(o));
				l >= 1 && Math.abs(Q(s, n) - Q(c, n)) <= r && Math.abs(ds(s, n) - ds(c, n)) <= r && h.push([a, o]);
			}
		}
		return h;
	}, R = (e, t) => (d.get(e) ?? []).every((n) => {
		let r = C(t, n);
		return r !== void 0 && gs(e, r, t, c);
	}), z = (e, t, n) => {
		let r = C(n, t);
		return r ? (d.get(e) ?? []).every((e) => {
			let i = e === t ? void 0 : C(n, e);
			return !i || !fn(r, i);
		}) : !1;
	}, B = (e, t, n, a, o) => {
		let s = t, l = null, u = 0;
		for (; s !== void 0;) {
			let t = e.groups[s], p = c.get(s);
			if (!t || !p) break;
			if (l && u > .5) {
				let t = new Set(m.get(s) ?? []);
				for (let n of d.get(s) ?? []) {
					if (c.has(n) || l.has(n)) continue;
					let r = e.nodes[n];
					if (!r) continue;
					let i = [];
					for (let [e, r] of o) e === n && t.has(r) ? i.push(r) : r === n && t.has(e) && i.push(e);
					if (i.length > 0 && i.every((e) => l?.has(e))) {
						let t = { ...r };
						hs(t, a, Q(r, a) - u, ds(r, a)), !(d.get(s) ?? []).some((r) => {
							let i = r === n ? void 0 : C(e, r);
							return i !== void 0 && fn(t, i);
						}) && gs(s, t, e, c) && hs(r, a, Q(t, a), ds(t, a));
					}
				}
			}
			let h = (d.get(s) ?? []).map((t) => C(e, t)).filter((e) => e !== void 0);
			if (h.length === 0) break;
			let g = Math.min(...h.map((e) => Q(e, a))), _ = Math.max(...h.map((e) => fs(e, a))), v = a === "y" ? cn(p.label, t.width, !!p.icon) + 16 : 16, y = g - (Q(t, a) + v), b = { ...t }, x = fs(t, a);
			if (y > r) {
				for (let t of d.get(s) ?? []) T(e, t, a, -y);
				let n = Math.max(ds(t, a) - y, _ - y + 16 - Q(t, a));
				hs(t, a, Q(t, a), n);
			} else if (x - (_ + 16) > r) hs(t, a, Q(t, a), _ + 16 - Q(t, a));
			else break;
			if (bs(f.get(s), b, t, a, e.nodes), u = x - fs(t, a), l = new Set(m.get(s) ?? []), s === n) {
				let t = p.parentId ?? null;
				if (u > r) {
					let n = w(t, e), r = n.filter((t) => t !== s && Q(C(e, t), a) >= x - i);
					for (let i of r) {
						let o = C(e, i), s = { ...o };
						hs(s, a, Q(o, a) - u, ds(o, a)), !n.some((t) => t !== i && !r.includes(t) && fn(s, C(e, t))) && gs(t, s, e, c) && T(e, i, a, -u);
					}
				}
				break;
			}
			s = p.parentId;
		}
	}, V = v ?? t, ee = o.filter((e) => e.a in V.groups && e.b in V.groups && xa(V, e.a, e.b, r)).map((e) => {
		let t = V.groups[e.a], n = V.groups[e.b], i = Math.abs(t.x - n.x) <= r && Math.abs(t.x + t.width - (n.x + n.width)) <= r;
		return {
			a: e.a,
			b: e.b,
			ax: i ? "x" : "y",
			rootA: e.a,
			rootB: e.b
		};
	}).sort((e, t) => D(V, e, t, !1)), te = /* @__PURE__ */ new Set();
	for (let n = 0; n < ee.length; n++) {
		let a = ee[n], o = ms(a.a, a.b);
		if (te.has(o)) continue;
		te.add(o);
		let l = v ?? t, u = l.groups[a.a], f = l.groups[a.b];
		if (!u || !f) continue;
		let p = a.ax, g = p === "x" ? "y" : "x", _ = F(a.a, p, l), y = F(a.b, p, l), x = h.get(a.a)?.length ?? 0, w = h.get(a.b)?.length ?? 0, D = _ > y + r || Math.abs(_ - y) <= r && (x > w || x === w && Q(u, g) <= Q(f, g)), [O, k, A] = D ? [
			a.a,
			a.b,
			a.rootB
		] : [
			a.b,
			a.a,
			a.rootA
		], j = L(O, k, p, l);
		if (j.length === 0) continue;
		let M = Cs(j.map(([e, t]) => Q(C(l, e), p) - Q(C(l, t), p)), r);
		if (Math.abs(M) > .5) {
			let t = b(), n = Ai(Ei(t, l)), r = X(l);
			for (let e of d.get(k) ?? []) T(r, e, p, M);
			R(k, r) && E(l, r) && Ai(Ei(t, r)) <= n && da(e, r).length === 0 && (v = r, l = r);
		}
		j = L(O, k, p, l);
		for (let [t, n] of j) {
			if (!c.has(t) || !c.has(n)) continue;
			let i = l.groups[t], o = l.groups[n];
			if (!i || !o) continue;
			if (Math.abs(Q(i, p) - Q(o, p)) <= r && ds(i, p) > ds(o, p) + r) {
				let t = X(l);
				gs(k, Us(t, s, n, p, Q(i, p), ds(i, p)), t, c) && z(k, n, t) && E(l, t) && da(e, t).length === 0 && (v = t, l = t);
			}
			let u = l.groups[t], d = l.groups[n];
			Math.abs(Q(u, p) - Q(d, p)) <= r && Math.abs(ds(u, p) - ds(d, p)) <= r && ee.push({
				a: t,
				b: n,
				ax: p,
				rootA: D ? a.rootA : a.rootB,
				rootB: A
			});
		}
		j = L(O, k, p, l);
		let P = j.filter(([e, t]) => Math.abs(Q(C(l, e), p) - Q(C(l, t), p)) > r).sort((e, t) => Q(C(l, e[0]), p) - Q(C(l, t[0]), p));
		for (let [t, n] of P) {
			let a = C(l, t), o = C(l, n);
			if (!a || !o) continue;
			let s = Q(a, p) - Q(o, p);
			if (Math.abs(s) <= r) continue;
			let u = b(), d = Ai(Ei(u, l)), f = _s(u, l), h = N(l), [_, y] = Wa(e, l, S()), x = [];
			if (!c.has(n)) {
				let e = new Set(m.get(k) ?? []), t = Q(o, p) + s, r = t + ds(o, p), a = [];
				for (let [o, s] of u) {
					let c = o === n ? s : s === n ? o : null, u = c && c !== n && e.has(c) ? l.nodes[c] : void 0;
					u && (fs(u, p) <= t + i || r <= Q(u, p) + i) && a.push(Q(u, g));
				}
				if (a.length > 0) {
					a.sort((e, t) => Math.abs(e - Q(o, g)) - Math.abs(t - Q(o, g)) || e - t);
					let e = a[0] - Q(o, g);
					Math.abs(e) > .5 && x.push(e);
				}
			}
			x.push(0);
			for (let t of x) {
				let r = X(l);
				if (T(r, n, p, s), t !== 0 && T(r, n, g, t), z(k, n, r) && R(k, r) && (t !== 0 && B(r, k, A, g, u), E(l, r) && da(e, r).length === 0 && !(Ai(Ei(u, r)) > d || _s(u, r) > f + .5 || N(r) < h || !Bs(e, r, S(), _, y)))) {
					v = r, l = r;
					break;
				}
			}
		}
	}
	return v ?? t;
}
function Ys(e, t, n, r, i, a) {
	let o = e.groups[t], s = e.groups[n];
	if (!o || !s) return [0, 0];
	let c = Ls(o, s), l = c === "x" ? "y" : "x", u = (t) => {
		let n = /* @__PURE__ */ new Map();
		for (let r of t) {
			if (r.mount === "border") continue;
			let t = e.nodes[r.id];
			t && oa(n, r.icon.toLowerCase(), t);
		}
		return n;
	}, d = u(r), f = u(i), p = (e, t) => Q(e, c) - Q(t, c) || Q(e, l) - Q(t, l), m = 0, h = 0;
	for (let [e, t] of d) {
		let n = f.get(e);
		if (!n) continue;
		t.sort(p), n.sort(p);
		let r = Math.min(t.length, n.length);
		for (let e = 0; e < r; e++) h++, Math.abs(Q(t[e], c) - Q(n[e], c)) <= a && m++;
	}
	return [m, h];
}
function Xs(e, t, n, r) {
	let i = new Set(t.subNodesMap.get(n) ?? []), a = new Set(t.subNodesMap.get(r) ?? []), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let t of e.steps) for (let e of [t.animations, t.statics]) for (let t of e) {
		if (t.from === t.to) continue;
		let e = `${t.from}\0${t.to}`;
		u.has(e) || (u.add(e), c.set(t.from, (c.get(t.from) ?? 0) + 1), l.set(t.to, (l.get(t.to) ?? 0) + 1), (i.has(t.from) && i.has(t.to) || a.has(t.from) && a.has(t.to)) && (o.set(t.from, (o.get(t.from) ?? 0) + 1), s.set(t.to, (s.get(t.to) ?? 0) + 1)));
	}
	return {
		intraOut: o,
		intraIn: s,
		totOut: c,
		totIn: l
	};
}
function Zs(e, t) {
	return (n, r) => {
		let i = e.nodes[n.id], a = e.nodes[r.id];
		return (t.intraOut.get(r.id) ?? 0) - (t.intraOut.get(n.id) ?? 0) || (t.intraIn.get(r.id) ?? 0) - (t.intraIn.get(n.id) ?? 0) || (t.totOut.get(r.id) ?? 0) - (t.totOut.get(n.id) ?? 0) || (t.totIn.get(r.id) ?? 0) - (t.totIn.get(n.id) ?? 0) || (i?.y ?? 0) - (a?.y ?? 0) || (i?.x ?? 0) - (a?.x ?? 0);
	};
}
function Qs(e, t, n, r, i) {
	let a = [];
	for (let o of n) {
		let n = _a(t.descNonMountNodes.get(o) ?? []), s = e.groups[o];
		for (let e of r) {
			let [r] = xs(n, _a(t.descNonMountNodes.get(e) ?? []));
			r < i || a.push({
				a: o,
				b: e,
				jac: r,
				diffN: Math.abs((t.descNonMountNodes.get(o)?.length ?? 0) - (t.descNonMountNodes.get(e)?.length ?? 0)),
				sy: s?.y ?? 0,
				sx: s?.x ?? 0
			});
		}
	}
	return a.sort((e, t) => t.jac - e.jac || e.diffN - t.diffN || e.sy - t.sy || e.sx - t.sx), Ss(a);
}
function $s(e, t, n, r, i) {
	let a = J.twinJaccardMin, o = Zs(t, Xs(e, n, r, i)), s = [], c = [], l = (e, r) => {
		let i = n.directNonMountNodes.get(e) ?? [], u = n.directNonMountNodes.get(r) ?? [];
		if (i.length !== u.length) return !1;
		let d = Is(i), f = Is(u);
		if (d.size !== f.size) return !1;
		for (let [e, t] of d) {
			let n = f.get(e);
			if (!n || n.length !== t.length) return !1;
			t.sort(o), n.sort(o);
			for (let e = 0; e < t.length; e++) c.push([t[e].id, n[e].id]);
		}
		let p = n.childGroupsByParent.get(e) ?? [], m = n.childGroupsByParent.get(r) ?? [];
		if (p.length !== m.length) return !1;
		let h = Qs(t, n, p, m, a);
		if (h.length !== p.length) return !1;
		for (let [e, t] of h) if (s.push([e, t]), !l(e, t)) return !1;
		return !0;
	};
	return l(r, i) ? {
		groupPairs: s,
		nodePairs: c
	} : null;
}
function ec(e, t, n, r, i, a = ["y", "x"]) {
	let o = Es(n, r, e), s = (e) => Ts(t, n, e);
	for (let r of a) js(e, s, n, o, i, r, Os(t, n, o, r), "bi-overlap");
}
function tc(e, t, n, r, i = !1) {
	let a = t.groups[n], o = t.groups[r];
	if (!a || !o) return null;
	let s = ws(e), c = s.groupById.get(n), l = s.groupById.get(r);
	if (!c || !l || (c.parentId ?? null) !== (l.parentId ?? null)) return null;
	let u = (e) => {
		let i = Ks(s, n, r, a.width), c = J.twinAlignTolPx;
		return Math.abs(o.width - a.width) <= .5 && Math.abs(o.height - (a.height + i)) <= .5 && e.every(([e, n]) => {
			let r = t.nodes[e], s = t.nodes[n];
			return r !== void 0 && s !== void 0 && Math.abs(s.x - o.x - (r.x - a.x)) <= c && Math.abs(s.y - o.y - (r.y - a.y + i)) <= c;
		});
	}, d = $s(e, t, s, n, r);
	if (!d) {
		if (!cs) return null;
		let a = nc(e, t, s, n, r);
		return !a || a.extraDstGroups.length > 0 || a.extraDstNodes.length === 0 && u(a.nodePairs) ? null : ac(e, t, s, n, r, a, o.x, o.y, i);
	}
	if (u(d.nodePairs)) return null;
	let f = X(t);
	if (!qs(t, f, s, n, r, d, o.x, o.y)) return null;
	let p = l.parentId ?? null;
	return ec(f, t, s, p, [r]), Gs(e, t, f, s, p, i, !1);
}
function nc(e, t, n, r, i) {
	let a = n.descNonMountNodes.get(r) ?? [], o = n.descNonMountNodes.get(i) ?? [];
	if (Math.min(a.length, o.length) < 2) return null;
	let s = J.twinJaccardMin, c = t.groups[r], l = t.groups[i];
	if (!c || !l) return null;
	let u = Ls(c, l), d = Xs(e, n, r, i), { intraOut: f, intraIn: p, totOut: m, totIn: h } = d, g = Zs(t, d), _ = [], v = [], y = [], b = [], x = (e, r) => {
		let i = n.directNonMountNodes.get(e) ?? [], a = n.directNonMountNodes.get(r) ?? [], o = Is(i), c = Is(a), l = /* @__PURE__ */ new Set();
		for (let [e, n] of o) {
			let r = c.get(e);
			if (r && r.length !== 0) {
				if (n.length === r.length) {
					n.sort(g), r.sort(g);
					for (let e = 0; e < n.length; e++) {
						let t = n[e], i = r[e];
						v.push([t.id, i.id]), l.add(i.id);
					}
				} else {
					let e = [];
					for (let i of n) {
						let n = t.nodes[i.id];
						for (let a of r) {
							let r = t.nodes[a.id], o = Math.abs((f.get(i.id) ?? 0) - (f.get(a.id) ?? 0)) * 2 + Math.abs((p.get(i.id) ?? 0) - (p.get(a.id) ?? 0)) * 2 + Math.abs((m.get(i.id) ?? 0) - (m.get(a.id) ?? 0)) + Math.abs((h.get(i.id) ?? 0) - (h.get(a.id) ?? 0)), s = n && r ? Math.abs(Q(n, u) - Q(r, u)) : 0;
							e.push({
								a: i.id,
								b: a.id,
								degDiff: o,
								axDiff: s
							});
						}
					}
					e.sort((e, t) => e.degDiff - t.degDiff || e.axDiff - t.axDiff);
					for (let [t, n] of Ss(e)) v.push([t, n]), l.add(n);
				}
			}
		}
		for (let e of a) l.has(e.id) || y.push(e.id);
		let d = n.childGroupsByParent.get(e) ?? [], S = n.childGroupsByParent.get(r) ?? [], C = /* @__PURE__ */ new Set();
		for (let [e, r] of Qs(t, n, d, S, s)) _.push([e, r]), C.add(r), x(e, r);
		for (let e of S) C.has(e) || b.push(e);
	};
	x(r, i);
	let S = v.length, C = a.length + o.length - S;
	return S < 2 || C <= 0 || S / C < .75 ? null : {
		groupPairs: _,
		nodePairs: v,
		extraDstNodes: y,
		extraDstGroups: b,
		matchedNodes: S,
		totalUnionNodes: C
	};
}
function rc(e, t, n, r, i, a) {
	let o = J.twinAlignTolPx, s = t.groups[r], c = t.groups[i];
	if (!s || !c || !xa(t, r, i, o)) return null;
	let l = Ls(s, c), u = l === "x" ? "y" : "x", d = X(t), f = new Set(a.extraDstNodes), p = !1, m = (e, t, r) => {
		for (let i of Es(n, e, d)) {
			if (i === t) continue;
			let e = Ts(d, n, i);
			if (e && fn(r, e)) return i;
		}
		return null;
	};
	for (let [e, r] of a.nodePairs) {
		let i = t.nodes[e], a = d.nodes[r], s = n.nodeById.get(r)?.parentId;
		if (!i || !a || s === void 0) continue;
		let c = Q(i, l), h = c - Q(a, l);
		if (Math.abs(h) <= o) continue;
		let g = { ...a };
		if (l === "x" ? a.x = c : a.y = c, !gs(s, a, d, n.groupById)) {
			d.nodes[r] = g;
			continue;
		}
		let _ = m(s, r, a);
		if (_ !== null) {
			if (f.has(_)) {
				let e = d.nodes[_];
				if (e) {
					let i = { ...e }, o = Es(n, s, d), c = Os(t, n, o, l), f = Os(t, n, o, u), p = [
						[Q(g, l), Q(i, u)],
						[fs(a, l) + c, Q(i, u)],
						[Q(i, l), fs(a, u) + f]
					], h = !1;
					for (let [t, r] of p) if (l === "x" ? (e.x = t, e.y = r) : (e.y = t, e.x = r), gs(s, e, d, n.groupById) && m(s, _, e) === null) {
						h = !0;
						break;
					}
					if (!h) {
						d.nodes[_] = i, d.nodes[r] = g;
						continue;
					}
				}
			} else {
				d.nodes[r] = g;
				continue;
			}
		}
		p = !0;
	}
	if (!p) return null;
	let h = Rn(e, d);
	return xa(h, r, i, o) && da(e, h).length === 0 ? h : null;
}
function ic(e, t, n) {
	let r = e.groups[n], i = r ? Fs(e, t, Es(t, n, e)) : null;
	return r && i ? [i.maxR + 16 - r.x, i.maxB + 16 - r.y] : null;
}
function ac(e, t, n, r, i, a, o, s, c = !0, l = !1, u = !1) {
	if (a.extraDstGroups.length > 0 || u && (a.extraDstNodes.length > 0 || a.groupPairs.length === 0)) return null;
	let d = t.groups[r], f = t.groups[i], p = n.groupById.get(r), m = n.groupById.get(i);
	if (!d || !f || !p || !m || (p.parentId ?? null) !== (m.parentId ?? null)) return null;
	let h = d.width, g = d.height;
	if (l) {
		let e = ic(t, n, r);
		e && (h = Math.min(h, e[0]), g = Math.min(g, e[1]));
	}
	let _ = X(t);
	if (l && (_.groups[r] = {
		x: d.x,
		y: d.y,
		width: h,
		height: g
	}), !qs(t, _, n, r, i, a, o, s, h, g)) return null;
	let v = new Set(a.nodePairs.map(([, e]) => e));
	if (u) {
		let e = [...n.childGroupsByParent.get(i) ?? []].sort((e, t) => (_.groups[e]?.x ?? 0) - (_.groups[t]?.x ?? 0)), t = 0;
		for (let r of e) {
			let e = _.groups[r];
			if (!e) continue;
			t !== 0 && Ds(_, n, r, "x", -t);
			let i = n.directNonMountNodes.get(r) ?? [];
			if (i.length === 0) continue;
			let a = Fs(_, n, i.map((e) => e.id));
			if (a) {
				let n = a.maxR + 16 - e.x;
				n > 0 && n < e.width - 1 && (t += e.width - n, e.width = n);
			}
		}
		t > .5 && (_.groups[i].width = Math.max(32, d.width - t));
	} else for (let e of a.extraDstNodes) {
		let r = t.nodes[e], i = n.nodeById.get(e)?.parentId;
		if (!r || i === void 0 || !_.groups[i]) return null;
		let a = _.groups[i], o = n.groupById.get(i), s = Es(n, i, _).filter((t) => t !== e && (v.has(t) || n.groupById.has(t))), c = Math.max(32, Os(t, n, s, "x")), l = Math.max(14, Os(t, n, s, "y")), u = cn(o.label, a.width, !!o.icon), d = a.x + 16, f = a.y + u + 16, p = Fs(_, n, s), m = p ? Math.min(d, p.minX) : d, h = p ? Math.min(f, p.minY) : f, g = p ? Math.max(d, p.maxR) : d, y = p ? Math.max(f, p.maxB) : f, b = null;
		for (let [e, t] of [[m, y + l], [g + c, h]]) {
			let i = {
				x: e,
				y: t,
				width: r.width,
				height: r.height
			};
			if (!s.some((e) => {
				let t = Ts(_, n, e);
				return t !== void 0 && fn(i, t);
			})) {
				b = i;
				break;
			}
		}
		if (!b) return null;
		_.nodes[e] = b, v.add(e), cc(_, t, n, i);
	}
	let y = m.parentId ?? null, b = _.groups[i], x = b.width - f.width > b.height - f.height + .5 ? ["x", "y"] : ["y", "x"];
	return ec(_, t, n, y, [r, i], x), Gs(e, t, _, n, y, c, !0);
}
function oc(e, t, n) {
	if (!n || e.groups.length < 2) return t;
	let r = J.twinAlignTolPx, i = ba(e, J);
	if (i.length === 0) return t;
	let a = ws(e), o = Da(e).blockEdges, s = t, c = null, l = null, u = null;
	for (let t of i) {
		if (t.explicit) continue;
		let d = a.descNonMountNodes.get(t.a) ?? [], f = a.descNonMountNodes.get(t.b) ?? [], p = xa(s, t.a, t.b, r), [m, h] = Ys(s, t.a, t.b, d, f, r);
		if (d.length === f.length) {
			if (!p || h === 0 || m >= h) continue;
			c || (c = n(e, s), l = Wa(e, s, o));
			let [i, a] = l, u = null;
			for (let [l, p] of Rs(t)) {
				let h = tc(e, s, l, p, !1);
				if (!h) continue;
				let g = Js(e, h, !1);
				if (!xa(g, t.a, t.b, r) || !Vs(e, g, o, i, a)) continue;
				let [_] = Ys(g, t.a, t.b, d, f, r);
				if (_ <= m) continue;
				let v = n(e, g);
				Ns(v, c) && (!u || v.y1 < u.measure.y1 - 1e-9 || Math.abs(v.y1 - u.measure.y1) <= 1e-9 && v.railLen < u.measure.railLen - .5) && (u = {
					layout: g,
					measure: v
				});
			}
			u && (s = u.layout, c = u.measure, l = Wa(e, s, o));
			continue;
		}
		if (Math.min(d.length, f.length) < 2 || p && (h === 0 || m >= h)) continue;
		let g = nc(e, s, a, t.a, t.b), _ = nc(e, s, a, t.b, t.a);
		if (!g && !_) continue;
		let [v, y] = l ?? Wa(e, s, o), b = [], x = /* @__PURE__ */ new Set(), S = (n) => {
			if (!n) return;
			let a = Js(e, n, !1);
			if (!xa(a, t.a, t.b, r) || !As(i, s, a, r) || !Vs(e, a, o, v, y)) return;
			let [c] = Ys(a, t.a, t.b, d, f, r);
			if (p && c <= m) return;
			let l = `${a.groups[t.a]?.x},${a.groups[t.a]?.y},${a.groups[t.a]?.width},${a.groups[t.a]?.height}|${a.groups[t.b]?.x},${a.groups[t.b]?.y},${a.groups[t.b]?.width},${a.groups[t.b]?.height}|${d.map((e) => `${a.nodes[e.id]?.x},${a.nodes[e.id]?.y}`).join(";")}|${f.map((e) => `${a.nodes[e.id]?.x},${a.nodes[e.id]?.y}`).join(";")}`;
			x.has(l) || (x.add(l), b.push(a));
		}, C = Es(a, t.parent, s), w = Math.max(32, Os(s, a, C, "x")), T = Math.max(32, Os(s, a, C, "y"));
		for (let { srcId: n, dstId: i, map: o } of [{
			srcId: t.a,
			dstId: t.b,
			map: g
		}, {
			srcId: t.b,
			dstId: t.a,
			map: _
		}]) {
			if (!o) continue;
			let t = s.groups[n], c = s.groups[i];
			if (t && c) {
				if (p) {
					S(rc(e, s, a, n, i, o)), S(ac(e, s, a, n, i, o, c.x, c.y, !0)), S(ac(e, s, a, n, i, o, c.x, c.y, !0, !1, !0));
					let l = ic(s, a, n);
					if (l && (l[0] < t.width - 1 || l[1] < t.height - 1)) {
						let u = zs(c, t, r), d = u ? Math.max(c.x - (t.x + t.width), t.x - (c.x + c.width)) : Math.max(c.y - (t.y + t.height), t.y - (c.y + c.height)), [f, p] = u ? [t.x, t.y + l[1] + Math.max(T, d)] : [t.x + l[0] + Math.max(w, d), t.y];
						S(ac(e, s, a, n, i, o, f, p, !0, !0));
					}
				} else {
					let r = t.height + Ks(a, n, i, t.width);
					for (let [c, l] of [
						[t.x, t.y - r - T],
						[t.x, t.y + t.height + T],
						[t.x + t.width + w, t.y],
						[t.x - t.width - w, t.y]
					]) S(ac(e, s, a, n, i, o, c, l, !0));
				}
			}
		}
		if (b.length === 0) continue;
		let E = b;
		E.length > 3 && (u ??= Or(Dr(e)), E = E.map((n) => {
			let [i] = Ys(n, t.a, t.b, d, f, r), [a, s] = Wa(e, n, o), [c, l, p, m] = fa(n), h = si(n, u);
			return {
				c: n,
				cOk: i,
				rev: a,
				bend: s,
				area: (p - c) * (m - l),
				estY1: h.estY1,
				estLen: h.estLen
			};
		}).sort((e, t) => e.rev - t.rev || e.bend - t.bend || e.area - t.area || e.estY1 - t.estY1 || t.cOk - e.cOk || e.estLen - t.estLen).slice(0, 3).map((e) => e.c)), c || (c = n(e, s), l = [v, y]);
		let D = null;
		for (let i of E) {
			let [a] = Ys(i, t.a, t.b, d, f, r), o = n(e, i);
			Hs(o, c, !1, a > m || !p) && Ps(o, D?.measure ?? null, () => a > (D?.roles ?? -1) || a === D?.roles && o.railLen < D.measure.railLen - .5) && (D = {
				layout: i,
				measure: o,
				roles: a
			});
		}
		D && (s = D.layout, c = D.measure, l = Wa(e, s, o));
	}
	return c && c.pin?.(), s;
}
function sc(e, t, n, r, i) {
	let a = r;
	for (; a !== null;) {
		let r = e.groups[a], o = n.groupById.get(a);
		if (!r || !o) break;
		let s = i ? Es(n, a, e) : Es(n, a), c = Fs(e, n, s);
		if (!c) break;
		let l = cn(o.label, r.width, !!o.icon), u = Math.max(0, r.x + 16 - c.minX), d = Math.max(0, r.y + l + 16 - c.minY);
		if (u > .5 || d > .5) {
			for (let t of s) u > 0 && Ds(e, n, t, "x", u), d > 0 && Ds(e, n, t, "y", d);
			c.maxR += u, c.maxB += d;
		}
		let f = c.maxR + 16 - r.x, p = c.maxB + 16 - r.y, m = i ? f : Math.max(r.width, f), h = i ? p : Math.max(r.height, p), g = m > r.width + .5 || h > r.height + .5;
		r.width = m, r.height = h;
		let _ = o.parentId ?? null;
		g && ec(e, t, n, _, [a]), a = _;
	}
	ks(e, t);
}
var cc = (e, t, n, r) => sc(e, t, n, r, !1), lc = (e, t, n, r) => sc(e, t, n, r, !0);
function uc(e, t, n, r = !1) {
	if (!n || e.groups.length < 2) return t;
	let i = cs, a = J.twinAlignTolPx, o = ba(e, J), s = o.filter((e) => (i || e.parent !== null) && e.a in t.groups && e.b in t.groups && !xa(t, e.a, e.b, a));
	if (s.length === 0) return t;
	let c = ws(e), l = Da(e), u = l.blockEdges, d = Ti(e), f = Or(Dr(e)), p = t, m = null;
	for (let t of s) {
		let s = t.parent;
		if (!i && s === null || xa(p, t.a, t.b, a)) continue;
		let [h, g] = Wa(e, p, u), _ = Es(c, s, p), v = t.explicit ? null : $s(e, p, c, t.a, t.b), y = v ? $s(e, p, c, t.b, t.a) : null, b = !t.explicit && i && !v ? nc(e, p, c, t.a, t.b) : null, x = !t.explicit && i && !v ? nc(e, p, c, t.b, t.a) : null, S = [];
		for (let { anchor: n, mover: r, bij: l, mapAtoM: d, mapMtoA: m } of [{
			anchor: t.a,
			mover: t.b,
			bij: v,
			mapAtoM: b,
			mapMtoA: x
		}, {
			anchor: t.b,
			mover: t.a,
			bij: y,
			mapAtoM: x,
			mapMtoA: b
		}]) {
			let v = p.groups[n], y = p.groups[r];
			if (!v || !y) continue;
			let b = i && !l && d !== null && d.extraDstNodes.length === 0 && d.extraDstGroups.length === 0, x = i && !l && !b && m !== null && m.extraDstNodes.length === 0 && m.extraDstGroups.length === 0, C = v, w = l || b ? v.width : y.width, T = l || b ? v.height : y.height;
			x && (C = {
				x: v.x,
				y: v.y,
				width: y.width,
				height: y.height + Ks(c, r, n, y.width)
			}, w = y.width, T = y.height);
			for (let E of ["x", "y"]) {
				let D = E === "x" ? "y" : "x", O = D === "x" ? w : T, k = Math.max(40, Os(p, c, _, D)), A = fs(C, D) + k, j = [A];
				if (i) {
					let e = Q(C, D) - O - k;
					(s === null || e >= 16) && j.push(e);
				}
				let M = Q(y, D);
				Math.abs(M - A) > a && (M >= fs(C, D) + 16 || M + O <= Q(C, D) - 16) && j.push(M);
				for (let w of j) {
					let T = X(p), O = E === "x" ? C.x : w, A = E === "x" ? w : C.y;
					if (l) {
						if (!qs(p, T, c, n, r, l, O, A)) continue;
					} else if (b && d) {
						if (!qs(p, T, c, n, r, d, O, A)) continue;
					} else if (x && m) {
						if (Ds(T, c, r, "x", O - y.x), Ds(T, c, r, "y", A - y.y), !qs(p, T, c, r, n, m, v.x, v.y)) continue;
					} else Ds(T, c, r, "x", O - y.x), Ds(T, c, r, "y", A - y.y);
					js(T, (e) => Ts(p, c, e), c, _, [n, r], D, k, s === null ? "bi-overlap" : "pos-overlap"), i && x && js(T, (e) => Ts(p, c, e), c, _, [n, r], E, Math.max(40, Os(p, c, _, E)), "bi-overlap"), s === null ? ks(T, p) : cc(T, p, c, s);
					let j = Js(e, Rn(e, T), !1);
					if (!xa(j, t.a, t.b, a) || !As(o, p, j, a)) continue;
					let M = Vs(e, j, u, h, g);
					if (!M) continue;
					let N = si(j, f), [P, F, I, L] = fa(j);
					S.push({
						layout: j,
						rev: M[0],
						bend: M[1],
						estY1: N.estY1,
						estLen: N.estLen,
						area: (I - P) * (L - F)
					});
				}
			}
		}
		if (S.length === 0) continue;
		S.sort(i ? (e, t) => e.rev - t.rev || e.bend - t.bend || e.estY1 - t.estY1 || e.area - t.area || e.estLen - t.estLen : (e, t) => e.rev - t.rev || e.bend - t.bend || e.area - t.area || e.estY1 - t.estY1 || e.estLen - t.estLen), !m && !t.explicit && (m = n(e, p));
		let C = r ? 1 : i || t.explicit ? Math.min(2, S.length) : 1, w = null, T = null;
		for (let i = 0; i < C; i++) {
			let u = S[i], p = o.filter((e) => e.parent === s && xa(u.layout, e.a, e.b, a)), h = (p.length > 0 ? fc(e, u.layout, c, o, s, p, l, d, () => f, a) : null)?.preCands[0];
			if (r) {
				let r = h && h.estY1 <= u.estY1 + 1e-9 ? h.layout : u.layout, i = n(e, r);
				(t.explicit ? Ps(i, T, () => !1) : i.y1 < m.y1 - 1e-9) && (w = r, T = i);
			} else if (t.explicit) {
				let t = h && h.estY1 <= u.estY1 + .15 ? h.layout : u.layout, r = n(e, t);
				Ps(r, T, () => !1) && (w = t, T = r);
			} else {
				let t = (t) => {
					let r = n(e, t);
					return Ns(r, m) && (!T || r.y1 < T.y1 - 1e-9) ? (w = t, T = r, !0) : !1;
				};
				h && t(h.layout) || t(u.layout);
			}
		}
		w && T && (p = w, m = T);
	}
	return m && m.pin?.(), p;
}
function dc(e, t, n, r) {
	let i = new Set(e), a = new Map(e.map((e) => [e, []])), o = new Map(e.map((e) => [e, 0]));
	for (let [e, n] of t) {
		if (!i.has(e) || !i.has(n) || e === n) continue;
		let t = a.get(e);
		t && !t.includes(n) && (t.push(n), o.set(n, (o.get(n) ?? 0) + 1));
	}
	let s = (e, t) => (n.get(e) ?? r.get(e) ?? 0) - (n.get(t) ?? r.get(t) ?? 0) || (r.get(e) ?? 0) - (r.get(t) ?? 0), c = e.filter((e) => (o.get(e) ?? 0) === 0).sort(s), l = [];
	for (; c.length > 0;) {
		let e = c.shift();
		l.push(e);
		for (let t of a.get(e) ?? []) {
			let e = (o.get(t) ?? 1) - 1;
			o.set(t, e), e === 0 && (c.push(t), c.sort(s));
		}
	}
	if (l.length < e.length) {
		let t = new Set(l);
		l.push(...e.filter((e) => !t.has(e)).sort(s));
	}
	return l;
}
function fc(e, t, n, r, i, a, o, s, c, l) {
	let u = o.blockEdges, d = `${i ?? ""}\0`;
	for (let e of o.cyclicBlockEdges) if (e.startsWith(d)) return null;
	let f = Es(n, i, t);
	if (f.length < 3) return null;
	let p = Fs(t, n, f);
	if (!p) return null;
	let m = (p.maxR - p.minX) * (p.maxB - p.minY), h = p.minX, g = p.minY;
	if (i !== null) {
		let e = t.groups[i], r = n.groupById.get(i);
		if (!e || !r) return null;
		let a = cn(r.label, e.width, !!r.icon);
		h = e.x + 16, g = e.y + a + 16, m = Math.max(1, e.width - 32) * Math.max(1, e.height - a - 32);
	}
	if (m <= 0 || p.area / m >= .55) return null;
	let _ = /* @__PURE__ */ new Set();
	for (let e of a) t.groups[e.a] && _.add(e.a), t.groups[e.b] && _.add(e.b);
	let v = _.size >= 2 ? Fs(t, n, [..._]) : null;
	if (!v) return null;
	let { minX: y, maxR: b, maxB: x } = v, S = f.filter((e) => !_.has(e)), C = S.filter((e) => {
		let r = Ts(t, n, e);
		return r !== void 0 && r.y + r.height > x + l;
	});
	if (C.length === 0) return null;
	let w = S.filter((e) => !C.includes(e)), T = a[0], E = t.groups[T.a], D = t.groups[T.b], O = zs(E, D, l), [k, A] = O ? E.x <= D.x ? [E, D] : [D, E] : E.y <= D.y ? [E, D] : [D, E], j = Os(t, n, f, "x"), M = Os(t, n, f, "y"), N = O ? Math.max(32, A.x - (k.x + k.width)) : Math.max(32, A.y - (k.y + k.height)), P = Math.max(28, O ? M : Math.max(M, N)), F = Math.max(28, O ? Math.min(j, N) : Math.min(j, Math.max(32, N))), I = /* @__PURE__ */ new Map();
	for (let e of f) if (n.groupById.has(e)) for (let t of n.subNodesMap.get(e) ?? []) I.set(t, e);
	else I.set(e, e);
	let L = new Set(C), R = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map();
	for (let e of C) {
		let r = Ts(t, n, e);
		R.set(e, r.x + r.width / 2);
		let i = 0, a = 0;
		for (let [n, r] of s) {
			let o = I.get(n), s = I.get(r);
			if (o === e && s !== e) {
				let e = t.nodes[r];
				!e || s && L.has(s) || (i += e.x + e.width / 2, a++);
			} else if (s === e && o !== e) {
				let e = t.nodes[n];
				!e || o && L.has(o) || (i += e.x + e.width / 2, a++);
			}
		}
		z.set(e, a > 0 ? i / a : r.x + r.width / 2);
	}
	let B = [], V = /* @__PURE__ */ new Set(), ee = (e, t) => {
		if (e === t || !L.has(e) || !L.has(t)) return;
		let n = `${e}\0${t}`;
		V.has(n) || (V.add(n), B.push([e, t]));
	}, te = /* @__PURE__ */ new Map();
	for (let e of u) if (e.scope === i) {
		if (L.has(e.fromBlock) && L.has(e.toBlock)) ee(e.fromBlock, e.toBlock);
		else if (!L.has(e.fromBlock) && L.has(e.toBlock)) {
			let r = Ts(t, n, e.fromBlock);
			if (r) {
				let t = te.get(e.toBlock) ?? -Infinity;
				te.set(e.toBlock, Math.max(t, r.x + r.width));
			}
		}
	}
	for (let t of e.steps) for (let e of t.animations) {
		if (e.direction === "bidirectional" || e.from === e.to) continue;
		let t = I.get(e.from), n = I.get(e.to);
		t && n && t !== n && L.has(t) && L.has(n) && (V.has(`${n}\0${t}`) || ee(t, n));
	}
	for (let [e, r] of te) {
		let i = Ts(t, n, e);
		z.set(e, Math.max(z.get(e) ?? 0, r + i.width / 2));
	}
	let H = (e, r) => e.reduce((e, r) => e + Ts(t, n, r).width, 0) + Math.max(0, e.length - 1) * r, ne = b - y, re = [], U = [];
	if (H(C, F) <= ne + l) U = dc(C, B, z, R);
	else {
		let e = C.filter((e) => Ts(t, n, e).x + Ts(t, n, e).width <= y + l), r = C.filter((t) => !e.includes(t));
		if (e.length > 0 && r.length > 0 && H(r, F) <= ne + l) re = dc(e, B, z, R), U = dc(r, B, z, R);
		else {
			let e = dc(C, B, z, R), r = 0, i = e.length;
			for (let a = e.length - 1; a >= 0; a--) {
				let o = Ts(t, n, e[a]).width, s = r === 0 ? o : r + F + o;
				if (s <= ne + l) r = s, i = a;
				else break;
			}
			re = e.slice(0, i), U = e.slice(i);
		}
	}
	if (U.length === 0 && re.length === 0) return null;
	let ie = (e, r) => {
		let i = g;
		for (let a of w) {
			let o = Ts(t, n, a);
			o && e < o.x + o.width + F * .5 && o.x < e + r + F * .5 && (i = Math.max(i, o.y + o.height + P));
		}
		return i;
	}, ae = x + P, oe = [];
	if (U.length > 0) {
		let e = /* @__PURE__ */ new Map();
		if (O && U.length === 2) {
			let r = Ts(t, n, U[0]);
			e.set(U[0], [k.x + k.width - r.width, ae]), e.set(U[1], [A.x, ae]);
		} else if (U.length >= 2) {
			let r = U[U.length - 1], i = Ts(t, n, r), a = y;
			for (let r = 0; r < U.length - 1; r++) {
				let i = U[r], o = Ts(t, n, i);
				e.set(i, [a, ae]), a += o.width + F;
			}
			e.set(r, [Math.max(a, b - i.width), ae]);
		} else {
			let r = U[0], i = Ts(t, n, r);
			e.set(r, [y + Math.round((ne - i.width) / 2), ae]);
		}
		oe.push({
			tier: 0,
			pos: e
		});
		let r = /* @__PURE__ */ new Map(), i = y;
		for (let e of U) {
			let a = Ts(t, n, e);
			r.set(e, [i, ae]), i += a.width + F;
		}
		oe.push({
			tier: 1,
			pos: r
		});
	} else oe.push({
		tier: 0,
		pos: /* @__PURE__ */ new Map()
	});
	let se = [];
	if (re.length > 0) {
		let e = O ? g : A.y, r = (e) => {
			let r = /* @__PURE__ */ new Map(), i = y - F;
			for (let a = re.length - 1; a >= 0; a--) {
				let o = re[a], s = Ts(t, n, o), c = Math.max(h, i - s.width);
				r.set(o, [c, Math.max(ie(c, s.width), e)]), i = c - F;
			}
			return r;
		};
		se.push({
			tier: 0,
			pos: r(e)
		}, {
			tier: 1,
			pos: r(-Infinity)
		});
	} else se.push({
		tier: 0,
		pos: /* @__PURE__ */ new Map()
	});
	let ce = So(e), [le, ue] = Wa(e, t, u, J, ce), [de, fe, pe, me] = fa(t), he = (pe - de) * (me - fe), ge = c(), _e = /* @__PURE__ */ new Set(), ve = [];
	for (let a of oe) for (let o of se) {
		let s = [...a.pos.entries(), ...o.pos.entries()], c = s.sort((e, t) => e[0] < t[0] ? -1 : 1).map(([e, [t, n]]) => `${e}:${Math.round(t)},${Math.round(n)}`).join(";");
		if (_e.has(c)) continue;
		_e.add(c);
		let d = X(t);
		for (let [e, [t, r]] of s) {
			let i = Ts(d, n, e);
			i && (Ds(d, n, e, "x", t - i.x), Ds(d, n, e, "y", r - i.y));
		}
		lc(d, t, n, i);
		let f = Js(e, Rn(e, d), !1);
		if (!As(r, t, f, l)) continue;
		let p = Vs(e, f, u, le, ue, ce);
		if (!p) continue;
		let [m, h, g, _] = fa(f), v = (g - m) * (_ - h);
		if (v >= he * .95) continue;
		let y = si(f, ge);
		ve.push({
			layout: f,
			tier: a.tier + o.tier,
			area: v,
			rev: p[0],
			bend: p[1],
			estY1: y.estY1,
			estLen: y.estLen
		});
	}
	return ve.length === 0 ? null : (ve.sort((e, t) => e.rev - t.rev || e.bend - t.bend || e.tier - t.tier || e.estY1 - t.estY1 || e.area - t.area || e.estLen - t.estLen), {
		curArea: he,
		preCands: ve
	});
}
function pc(e, t, n) {
	if (!n || e.groups.length < 2) return t;
	let r = J.twinAlignTolPx, i = ba(e, J);
	if (i.length === 0) return t;
	let a = /* @__PURE__ */ new Map();
	for (let e of i) xa(t, e.a, e.b, r) && oa(a, e.parent, e);
	if (a.size === 0) return t;
	let o = ws(e), s = Da(e), c = Ti(e), l = t, u = null, d = null, f = () => (d ??= Or(Dr(e)), d);
	for (let [t, d] of a.entries()) {
		let a = fc(e, l, o, i, t, d, s, c, f, r);
		if (!a) continue;
		let { curArea: p, preCands: m } = a;
		u ||= n(e, l);
		let h = null, g = Math.min(2, m.length);
		for (let t = 0; t < g; t++) {
			let r = m[t], i = n(e, r.layout);
			if (i.crossings <= u.crossings && i.sharedCrossings <= u.sharedCrossings && i.railBends <= u.railBends && i.railLen <= u.railLen + .5 && r.area < p * .95 && (Ps(i, h?.measure ?? null, () => r.area < (h?.area ?? 0) - 1) && (h = {
				layout: r.layout,
				measure: i,
				area: r.area
			}), h && r.tier === 0)) break;
		}
		h && (l = h.layout, u = h.measure);
	}
	return u && u.pin?.(), l;
}
function mc(e, t, n, r) {
	let i = ba(e, J).filter((e) => e.parent === n);
	if (i.length === 0) return [];
	let a = ws(e), o = /* @__PURE__ */ new Map();
	for (let e = 0; e < t.length; e++) o.set(t[e].id, e);
	let s = [];
	for (let n of i) {
		if (n.explicit) continue;
		let i = a.descNonMountNodes.get(n.a) ?? [], c = a.descNonMountNodes.get(n.b) ?? [];
		if (i.length === c.length || Math.min(i.length, c.length) < 2) continue;
		let l = i.length > c.length ? n.a : n.b, u = i.length > c.length ? n.b : n.a, d = o.get(l), f = o.get(u);
		if (d === void 0 || f === void 0) continue;
		let p = t[d], m = t[f];
		if (p.loopRoom !== 0 || m.loopRoom !== 0) continue;
		let h = a.groupById.get(l), g = a.groupById.get(u);
		if (!h || !g) continue;
		let _ = p.width + 16, v = {}, y = {};
		for (let [e, t] of p.groups) v[e] = { ...t };
		for (let [e, t] of p.nodes) y[e] = { ...t };
		for (let [e, t] of m.groups) v[e] = {
			...t,
			x: t.x + _
		};
		for (let [e, t] of m.nodes) y[e] = {
			...t,
			x: t.x + _
		};
		let b = nc(e, {
			nodes: y,
			groups: v
		}, a, l, u);
		if (!b || b.extraDstNodes.length > 0 || b.extraDstGroups.length > 0) continue;
		let x = sn(g.label, !!g.icon), S = Math.max(p.width, x), C = Math.round((S - p.width) / 2), w = Ks(a, l, u, S, p.width), T = p.height + w, E = p.head + w, D = (e, t, n) => {
			for (let [r, i] of e) {
				let e = t.get(r);
				if (!e) return !1;
				n.set(i, {
					x: e.x + C,
					y: e.y + w,
					width: e.width,
					height: e.height
				});
			}
			return !0;
		}, O = /* @__PURE__ */ new Map([[u, {
			x: 0,
			y: 0,
			width: S,
			height: T
		}]]), k = /* @__PURE__ */ new Map();
		if (!D(b.groupPairs, p.groups, O) || !D(b.nodePairs, p.nodes, k)) continue;
		for (let [e, t] of m.nodes) k.has(e) || k.set(e, {
			x: Math.min(Math.max(0, S - t.width), Math.max(0, t.x)),
			y: Math.min(Math.max(0, T - t.height), Math.max(0, t.y)),
			width: t.width,
			height: t.height
		});
		let A = (e, t, n) => {
			let r = [];
			for (let i of e) {
				if (i === n) continue;
				let e = t.get(i)?.parentId;
				r.push(e === void 0 || e === u ? { id: i } : {
					id: i,
					parentId: e
				});
			}
			return r;
		}, { groupsFlipped: j, reflectConst: M } = r(u, A(k.keys(), a.nodeById), A(O.keys(), a.groupById, u), 0, k, O);
		t[f] = {
			id: u,
			width: S,
			height: T,
			head: E,
			contentHeight: p.contentHeight,
			loopRoom: 0,
			nodeLoopRoom: m.nodeLoopRoom,
			flippable: p.flippable,
			nodes: k,
			groups: O,
			groupsFlipped: j,
			reflectConst: M,
			...p.recursive ? { recursive: !0 } : {}
		}, s.push([l, u]);
	}
	return s;
}
function hc(e, t) {
	if (e.groups.length < 2) return !1;
	let n = J.twinAlignTolPx, r = ba(e, J);
	if (r.length === 0) return !1;
	let i = ws(e);
	for (let a of r) {
		if (a.explicit || !(a.a in t.groups) || !(a.b in t.groups)) continue;
		let r = i.descNonMountNodes.get(a.a) ?? [], o = i.descNonMountNodes.get(a.b) ?? [];
		if (r.length === o.length || Math.min(r.length, o.length) < 2) continue;
		let s = nc(e, t, i, r.length > o.length ? a.a : a.b, r.length > o.length ? a.b : a.a);
		if (!s || s.extraDstNodes.length > 0 || s.extraDstGroups.length > 0) continue;
		if (!xa(t, a.a, a.b, n)) return !0;
		let [c, l] = Ys(t, a.a, a.b, r, o, n);
		if (c < l) return !0;
		for (let [e, r] of s.groupPairs) {
			let i = t.groups[e], a = t.groups[r];
			if (i && a && (Math.abs(i.width - a.width) > n || Math.abs(i.height - a.height) > n)) return !0;
		}
	}
	return !1;
}
function gc(e) {
	let t = [];
	for (let [n, r] of [["G", e.groups], ["N", e.nodes]]) {
		let e = Object.keys(r).sort();
		t.push(`${n}${e.length}`);
		for (let n of e) {
			let e = r[n];
			t.push(`${n}\x1f${e.x},${e.y},${e.width},${e.height}`);
		}
	}
	return t.join("");
}
function _c(e) {
	let t = Or(Dr(e)), n = /* @__PURE__ */ new Map();
	return (e, r) => {
		let i = gc(r), a = n.get(i);
		if (a) return a;
		let o = si(r, t), s = {
			crossings: o.estCross,
			sharedCrossings: 0,
			railBends: o.estBends,
			railLen: o.estLen,
			railLeft: 0,
			y1: o.estY1
		};
		return n.set(i, s), s;
	};
}
function vc(e, t, n, r, i) {
	let a = gc(t), o = Da(e).blockEdges, [s, c] = Wa(e, t, o), l = J.twinAlignTolPx, u = ba(e, J), d = ws(e), f = (e) => {
		let t = 0, n = 0;
		for (let r of u) {
			if (!(r.a in e.groups) || !(r.b in e.groups)) continue;
			xa(e, r.a, r.b, l) && t++;
			let [i] = Ys(e, r.a, r.b, d.descNonMountNodes.get(r.a) ?? [], d.descNonMountNodes.get(r.b) ?? [], l);
			n += i;
		}
		return [t, n];
	}, [p, m] = f(t), h = i(e, t), g = /* @__PURE__ */ new Set([a]), _ = [];
	for (let t of n) {
		let n = gc(t);
		if (g.has(n) || (g.add(n), !Vs(e, t, o, s, c))) continue;
		let [r, a] = f(t);
		if (r < p || a < m) continue;
		let l = r > p, u = a > m, d = i(e, t);
		!l && !u && (d.y1 >= h.y1 - 1e-4 || d.railBends > h.railBends || d.railLen > h.railLen + .5) || _.push({
			layout: t,
			aligned: r,
			roles: a,
			estY1: d.y1,
			estLen: d.railLen
		});
	}
	if (_.length === 0) return t;
	_.sort((e, t) => t.aligned - e.aligned || t.roles - e.roles || e.estY1 - t.estY1 || e.estLen - t.estLen);
	let v = r(e, t), y = Math.min(2, _.length);
	for (let t = 0; t < y; t++) {
		let n = _[t], i = n.aligned > p, a = r(e, n.layout);
		if (Hs(a, v, i, i || n.roles > m)) return a.pin?.(), n.layout;
	}
	return v.pin?.(), t;
}
// src/layout/zoneBlocks.ts
var yc = 2, bc = 150, xc = 80, Sc = 44, Cc = {
	stageGap: xc,
	rowGap: Sc,
	horizontalClearance: 60,
	verticalClearance: 34,
	auxGap: 58
}, wc = {
	stageGap: 48,
	rowGap: 24,
	horizontalClearance: 36,
	verticalClearance: 22,
	auxGap: 32
}, Tc;
function Ec(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of e.nodes) t.set(n, { ...r });
	let n = /* @__PURE__ */ new Map();
	for (let [t, r] of e.groups) n.set(t, { ...r });
	let r = /* @__PURE__ */ new Map();
	for (let [t, n] of e.groupsFlipped) r.set(t, { ...n });
	return {
		...e,
		nodes: t,
		groups: n,
		groupsFlipped: r,
		reflectConst: new Map(e.reflectConst)
	};
}
function Dc(e, t) {
	let n = e.docHasLabel.get(t);
	return n === void 0 && (n = t.steps.some((e) => e.statics.some((e) => !!e.label)), e.docHasLabel.set(t, n)), n;
}
function Oc(e) {
	let t = Tc;
	if (!t) return Kt(e);
	let n = t.docConns.get(e);
	return n || (n = Kt(e), t.docConns.set(e, n)), n;
}
function kc(e) {
	let t = Tc;
	if (!t) return un(e);
	let n = t.docLoops.get(e);
	return n || (n = un(e), t.docLoops.set(e, n)), n;
}
function Ac(e) {
	let t = Tc;
	if (!t) return zt(e.groups);
	let n = t.docZoneOf.get(e);
	return n || (n = zt(e.groups), t.docZoneOf.set(e, n)), n;
}
function jc(e, t, n, r) {
	let i = Tc;
	if (!i) return r();
	let a = `${n}\0${i.groupsWithLabeledIntraStatic.has(t) && Dc(i, e) ? 1 : 0}`, o = i.recursive.get(a);
	return o || (o = r(), i.recursive.set(a, o)), Ec(o);
}
function Mc(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
	for (let t of e.nodes) t.parentId !== void 0 && r.set(t.id, t.parentId);
	let i = /* @__PURE__ */ new Map();
	for (let t of e.groups) t.parentId !== void 0 && i.set(t.id, t.parentId);
	for (let t of e.steps) for (let e of t.statics) {
		if (!e.label) continue;
		let t = r.get(e.from), a = r.get(e.to);
		if (t && t === a) for (let e = t; e !== void 0; e = i.get(e)) n.add(e);
	}
	let a = Tc;
	Tc = {
		groupsWithLabeledIntraStatic: n,
		docHasLabel: /* @__PURE__ */ new WeakMap(),
		docConns: /* @__PURE__ */ new WeakMap(),
		docLoops: /* @__PURE__ */ new WeakMap(),
		docZoneOf: /* @__PURE__ */ new WeakMap(),
		single: /* @__PURE__ */ new Map(),
		recursive: /* @__PURE__ */ new Map()
	};
	try {
		return t();
	} finally {
		Tc = a;
	}
}
function Nc(e) {
	return Rt(e.groups).length >= yc;
}
var Pc = Z;
function Fc(e, t = Kt(e)) {
	let n = oo(e, t), r = [...n.pairFirstStep.entries()].sort((e, t) => e[0] < t[0] ? -1 : +(e[0] > t[0]));
	return [
		t.filter((e) => e.from !== e.to).map((e) => [e.from, e.to]),
		n.connections.map((e) => [
			e.from,
			e.to,
			e.role,
			e.direction
		]),
		n.forwardEdges,
		[...n.zoneStage.entries()],
		[...n.auxiliaryZones],
		[n.activeStepCount >= 4, ...r]
	];
}
function Ic(e) {
	let t = Kt(e), n = [...new Set(t.filter((e) => e.from === e.to).map((e) => e.from))].sort(), r = Lc(e), i = Go(e);
	return JSON.stringify([
		e.nodes.map((e) => i ? [
			e.id,
			e.parentId ?? "",
			e.mount ?? "",
			e.icon
		] : [
			e.id,
			e.parentId ?? "",
			e.mount ?? ""
		]),
		e.groups.map((e) => {
			let t = e.icon ?? "";
			return e.like === void 0 ? t ? [
				e.id,
				e.parentId ?? "",
				"",
				t
			] : [e.id, e.parentId ?? ""] : [
				e.id,
				e.parentId ?? "",
				e.like,
				t
			];
		}),
		n,
		Fc(e, t),
		...r === e ? [] : [Fc(r)]
	]);
}
function Lc(e) {
	let t = Bc(e), n = /* @__PURE__ */ new Set([...e.nodes.map((e) => e.id), ...e.groups.map((e) => e.id)]), r = /* @__PURE__ */ new Set();
	for (let i of Kt(e)) {
		if (i.from === i.to || !n.has(i.from) || !n.has(i.to)) continue;
		let e = t.get(i.from) ?? i.from, a = t.get(i.to) ?? i.to;
		e !== a && (r.add(e), r.add(a));
	}
	if (r.size === 0) return e;
	let i = Rt(e.groups).every((e) => r.has(e.id)), a = e.nodes.every((e) => r.has(t.get(e.id) ?? e.id));
	if (i && a) return e;
	let o = zt(e.groups), s = e.groups.filter((e) => r.has(o.get(e.id) ?? e.id)), c = e.nodes.filter((e) => r.has(t.get(e.id) ?? e.id)), l = new Set(c.map((e) => e.id)), u = /* @__PURE__ */ new Set([...l, ...s.map((e) => e.id)]), d = e.steps.map((e) => ({
		...e,
		animations: e.animations.filter((e) => u.has(e.from) && u.has(e.to)),
		statics: e.statics.filter((e) => u.has(e.from) && u.has(e.to))
	}));
	return {
		...e,
		groups: s,
		nodes: c,
		steps: d
	};
}
function Rc(e) {
	return {
		...e,
		steps: e.steps.map((e) => ({
			...e,
			statics: e.statics.map(({ label: e, ...t }) => t)
		}))
	};
}
function zc(e, t) {
	if (e.parentId !== t) return e;
	let { parentId: n, ...r } = e;
	return r;
}
function Bc(e) {
	let t = zt(e.groups), n = Bt(e), r = /* @__PURE__ */ new Map();
	for (let n of e.groups) r.set(n.id, t.get(n.id) ?? n.id);
	for (let i of e.nodes) {
		let e = n.get(i.id);
		r.set(i.id, e !== void 0 && t.has(e) ? e : i.id);
	}
	return r;
}
function Vc(e) {
	let t = Bc(e);
	return Kt(e).filter((e) => {
		let n = t.get(e.from), r = t.get(e.to);
		return n !== void 0 && r !== void 0 && n !== r;
	}).length;
}
function Hc(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = a.get(e);
	s && o.set(e, s);
	let c = /* @__PURE__ */ new Map(), l = (e, s) => {
		let u = t.filter((t) => t.parentId === e), d = n.filter((t) => t.parentId === e), f = [], p = [];
		for (let e of u) {
			let t = i.get(e.id);
			t && (f.push(t.y - r), p.push(t.y + t.height));
		}
		for (let e of d) {
			let t = a.get(e.id);
			t && (f.push(t.y), p.push(t.y + t.height));
		}
		if (f.length === 0) return;
		let m = Math.min(...f), h = Math.max(...p), g = m + s, _ = g + h + r;
		for (let e of u) c.set(e.id, _);
		for (let e of d) {
			let t = a.get(e.id);
			if (!t) continue;
			let n = g + (h - (t.y + t.height));
			o.set(e.id, {
				...t,
				y: n
			}), l(e.id, n - t.y);
		}
	};
	return l(void 0, 0), {
		groupsFlipped: o,
		reflectConst: c
	};
}
function Uc(e, t, n, r) {
	let i = n.connections.filter((t) => e.has(t.from) && e.has(t.to)), a = i.filter((e) => e.role === "primary"), o = i.filter((e) => e.role === "static"), s = /* @__PURE__ */ new Set();
	for (let e of t) e.direction === "bidirectional" && s.add(Pc(e.from, e.to));
	let c = /* @__PURE__ */ new Map(), l = [...e].map((e) => r.get(e)).find((e) => e !== void 0), u = l === void 0 ? 0 : n.zoneStage.get(l) ?? 0;
	for (let t of n.connections) {
		let i = e.has(t.from);
		if (i === e.has(t.to)) continue;
		let a = i ? t.to : t.from, o = r.get(a) ?? a, s = (n.zoneStage.get(o) ?? u) - u, l = t.role === "primary" ? 3 : t.role === "static" ? 1 : .2, d = i ? t.from : t.to, f = s === 0 ? i ? 1 : -1 : Math.sign(s);
		c.set(d, (c.get(d) ?? 0) + f * l);
	}
	let d = [];
	if (a.length === 0) for (let e of o) {
		let t = Pc(e.from, e.to);
		n.egressReturnPairs?.has(t) || (s.has(t) && (c.get(e.from) ?? 0) > (c.get(e.to) ?? 0) ? d.push([e.to, e.from]) : d.push([e.from, e.to]));
	}
	else {
		let e = /* @__PURE__ */ new Map(), t = (t, n) => {
			let r = e.get(t);
			r || (r = /* @__PURE__ */ new Set(), e.set(t, r)), r.add(n);
		};
		for (let e of a) t(e.from, e.to), d.push([e.from, e.to]);
		for (let r of o) {
			if (so(r.from, r.to, n)) continue;
			let i = Pc(r.from, r.to), a = r.from, o = r.to;
			s.has(i) && (c.get(a) ?? 0) > (c.get(o) ?? 0) && (a = r.to, o = r.from), ro(e, o, a) || (t(a, o), d.push([a, o]));
		}
	}
	return {
		connections: i,
		byPair: /* @__PURE__ */ new Map(),
		forwardEdges: d,
		hasAnimate: a.length > 0 || i.some((e) => e.role === "return"),
		zoneStage: /* @__PURE__ */ new Map(),
		auxiliaryZones: /* @__PURE__ */ new Set(),
		primaryZonePairs: /* @__PURE__ */ new Set(),
		pairFirstStep: /* @__PURE__ */ new Map(),
		activeStepCount: 0
	};
}
function Wc(e, t, n, r = 0, i = /* @__PURE__ */ new Map()) {
	let a = rn.width + 32, o = Math.max(a, sn(t, n)), s = cn(t, o, n) + 16 + r, c = s + rn.height + 16, l = /* @__PURE__ */ new Map([[e, {
		x: 0,
		y: 0,
		width: o,
		height: c
	}]]);
	return {
		id: e,
		width: o,
		height: c,
		head: s,
		contentHeight: rn.height,
		loopRoom: r,
		nodeLoopRoom: i,
		flippable: !1,
		nodes: /* @__PURE__ */ new Map(),
		groups: l,
		groupsFlipped: new Map(l),
		reflectConst: /* @__PURE__ */ new Map()
	};
}
function Gc(e, t, n, r, i = zt(e.groups), a = Bc(e), o = oo(e), s, c = !1, l = 0) {
	let u = e.nodes.filter((e) => a.get(e.id) === t).map((e) => zc(e, t)), d = e.groups.filter((e) => e.id !== t && i.get(e.id) === t).map((e) => zc(e, t));
	if (s && d.length > 0 && !r) return s(e, t, n, o, c, l);
	let f = Tc, p = f && !r ? `${t}\0${u.length}\0${d.length}\0${o.connections.length}\0${f.groupsWithLabeledIntraStatic.has(t) && Dc(f, e) ? 1 : 0}` : void 0;
	if (f && p !== void 0) {
		let e = f.single.get(p);
		if (e) return Ec(e);
	}
	let m = e.groups.find((e) => e.id === t), h = m?.label ?? "", g = !!m?.icon, _ = new Set(u.map((e) => e.id)), v = Oc(e).filter((e) => _.has(e.from) && _.has(e.to)), y = e.steps.map((e) => ({
		...e,
		animations: e.animations.filter((e) => _.has(e.from) && _.has(e.to)),
		statics: e.statics.filter((e) => _.has(e.from) && _.has(e.to))
	})), b = un({ steps: y }), x = Math.max(0, ...b.values());
	if (u.length === 0 && d.length === 0) return Wc(t, h, g, x, b);
	let S = n({
		...e,
		nodes: u,
		groups: d,
		steps: y
	}, r, v, Uc(_, v, o, a)), C = mn([...Object.values(S.nodes), ...Object.values(S.groups)]), w = C.width + 32, T = Math.max(w, sn(h, g)), E = 16 + Math.round((T - w) / 2), D = cn(h, T, g) + 16 + x, O = C.height, k = D + O + 16, A = (e) => ({
		...e,
		x: e.x - C.x + E,
		y: e.y - C.y + D
	}), j = new Map(Object.entries(S.nodes).map(([e, t]) => [e, A(t)])), M = new Map([[t, {
		x: 0,
		y: 0,
		width: T,
		height: k
	}], ...Object.entries(S.groups).map(([e, t]) => [e, A(t)])]), { groupsFlipped: N, reflectConst: P } = Hc(t, u, d, x, j, M), F = {
		id: t,
		width: T,
		height: k,
		head: D,
		contentHeight: O,
		loopRoom: x,
		nodeLoopRoom: b,
		flippable: x === 0 && d.length === 0,
		nodes: j,
		groups: M,
		groupsFlipped: N,
		reflectConst: P
	};
	return f && p !== void 0 ? (f.single.set(p, F), Ec(F)) : F;
}
function Kc(e, t, n, r = oo(e), i) {
	let a = zt(e.groups), o = Bc(e), s = un(e), c = Lc(e), l = c === e ? null : new Set(Rt(c.groups).map((e) => e.id)), u = c === e ? r : oo(c, Kt(c)), d = [];
	for (let s of Rt(e.groups)) {
		let c = l === null || l.has(s.id) ? u : r;
		d.push(Gc(e, s.id, t, n?.get(s.id), a, o, c, i, c.auxiliaryZones.has(s.id), 0));
	}
	for (let t of e.nodes) {
		if (o.get(t.id) !== t.id) continue;
		let { width: e, height: n } = W, r = s.get(t.id) ?? 0;
		d.push({
			id: t.id,
			width: e,
			height: n,
			head: 0,
			contentHeight: n,
			loopRoom: r,
			nodeLoopRoom: r > 0 ? /* @__PURE__ */ new Map([[t.id, r]]) : /* @__PURE__ */ new Map(),
			flippable: !1,
			nodes: /* @__PURE__ */ new Map([[t.id, {
				x: 0,
				y: 0,
				width: e,
				height: n
			}]]),
			groups: /* @__PURE__ */ new Map(),
			groupsFlipped: /* @__PURE__ */ new Map(),
			reflectConst: /* @__PURE__ */ new Map()
		});
	}
	return Go(e) && i && ts(e, d, null, {
		columnLayout: t,
		buildNested: i,
		buildSingle: Gc,
		computeFlip: Hc
	}), ls() && mc(e, d, null, Hc), {
		blocks: d,
		owners: o
	};
}
var qc = (e, t) => e < t ? -1 : +(e > t);
function Jc(e, t, n) {
	let r = n;
	if (!r) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) for (let e of n.nodes.keys()) t.set(e, n.id);
		r = t;
	}
	let i = /* @__PURE__ */ new Set();
	for (let e of t.connections) {
		let t = r.get(e.from) ?? e.from, n = r.get(e.to) ?? e.to;
		t !== n && (i.add(t), i.add(n));
	}
	let a = [], o = [];
	for (let t of e) i.has(t.id) ? a.push(t) : o.push(t);
	return {
		connected: a,
		isolated: o
	};
}
function Yc(e, t, n = Cc) {
	if (e.length === 0) return [];
	let r = [...e].sort((e, t) => qc(e.id, t.id)), i = 0, a = 0, o = 1800;
	if (t.length > 0) {
		let e = Infinity, r = -Infinity, s = -Infinity;
		for (let n of t) e = Math.min(e, n.x), r = Math.max(r, n.x + n.block.width), s = Math.max(s, n.y + n.block.height);
		i = e, a = s + n.rowGap, o = Math.max(1800, r - e);
	}
	let s = [], c = i, l = a;
	for (let e of r) {
		c > i && c + e.width > i + o && (c = i, a = l + n.rowGap, l = a);
		let t = e.groups.size === 0 ? e.loopRoom : 0, r = a + t;
		s.push({
			block: e,
			x: c,
			y: r,
			flip: 0
		}), l = Math.max(l, r + e.height), c += e.width + n.horizontalClearance;
	}
	return s;
}
function Xc(e, t) {
	let n = e.filter((e) => !t.auxiliaryZones.has(e.id)), r = e.filter((e) => t.auxiliaryZones.has(e.id));
	return n.length === 0 && (n.push(...r), r.length = 0), {
		primary: n,
		auxiliary: r,
		columns: [...new Set(n.map((e) => t.zoneStage.get(e.id) ?? 0))].sort((e, t) => e - t).map((e) => n.filter((n) => (t.zoneStage.get(n.id) ?? 0) === e).sort((e, t) => qc(e.id, t.id)))
	};
}
function Zc(e, t) {
	if (!t.hasAnimate) return !1;
	let { connected: n, isolated: r } = Jc(e, t);
	if (n.length === 0) return !1;
	if (r.length > 0) {
		let e = new Set(n.flatMap((e) => [...e.nodes.keys()]));
		if (!t.connections.some((t) => t.role !== "static" && e.has(t.from) && e.has(t.to))) return !1;
	}
	let { auxiliary: i, columns: a } = Xc(n, t);
	if (a.length === 0) return !0;
	let o = a.reduce((e, t) => e + Math.max(...t.map((e) => e.width)), Math.max(0, a.length - 1) * xc), s = Math.max(0, ...a.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Sc));
	if (a.length >= 6 && o / Math.max(1, s) > 5.8) return !1;
	let c = s + (i.length > 0 ? Math.max(...i.map((e) => e.height)) + 34 + 24 : 0), l = a.length <= 3 ? 16 : 10;
	return o / Math.max(1, c) <= l;
}
var Qc = 1.6;
function $c(e, t, n = 60, r = 34) {
	for (let i of t) if (i !== e && e.x < i.x + i.block.width + n && i.x < e.x + e.block.width + n && e.y < i.y + i.block.height + r && i.y < e.y + e.block.height + r) return !1;
	return !0;
}
function el(e, t) {
	if (t) return t;
	let n = /* @__PURE__ */ new Map();
	for (let t of e) for (let e of t) for (let t of e.nodes.keys()) n.set(t, e.id);
	return n;
}
function tl(e, t, n) {
	if (t.hasAnimate || !e.some((e) => e.length >= 4)) return e.map((e) => [...e]);
	let r = el(e, n), i = /* @__PURE__ */ new Map();
	for (let e of t.connections) {
		let t = r.get(e.from) ?? e.from, n = r.get(e.to) ?? e.to;
		t !== n && (i.set(t, (i.get(t) ?? 0) + 1), i.set(n, (i.get(n) ?? 0) + 1));
	}
	let a = (e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Sc, o = (e) => e.length === 0 ? 0 : Math.max(...e.map((e) => e.width)), s = e.filter((e) => e.length < 4), c = s.reduce((e, t) => e + o(t) + bc, 0), l = Math.max(0, ...s.map(a)), u = (e, t) => {
		let n = [], r = Math.floor(e.length / t), i = e.length % t, a = 0;
		for (let o = 0; o < t; o++) {
			let t = r + +(o < i);
			n.push(e.slice(a, a + t)), a += t;
		}
		return n;
	}, d = [];
	for (let t of e) {
		if (t.length < 4) {
			d.push([...t]);
			continue;
		}
		let e = [...t].sort((e, t) => (i.get(t.id) ?? 0) - (i.get(e.id) ?? 0) || t.nodes.size - e.nodes.size || qc(e.id, t.id)), n = Math.min(e.length, Math.max(2, Math.ceil(Math.sqrt(e.length)) + 1)), r = u(e, 2), s = Infinity;
		for (let t = 2; t <= n; t++) {
			let n = u(e, t), i = c + n.reduce((e, t) => e + o(t), Math.max(0, n.length - 1) * bc), d = Math.max(l, ...n.map(a)), f = Math.abs(Math.log(Math.max(.01, i / Math.max(1, d)) / Qc));
			f < s - 1e-9 && (s = f, r = n);
		}
		d.push(...r);
	}
	return d;
}
function nl(e, t, n) {
	if (e.length === 0) return [];
	let r = tl(e, t, n), i = r.reduce((e, t) => e + (t.length === 0 ? 0 : Math.max(...t.map((e) => e.width))), Math.max(0, r.length - 1) * bc), a = r.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Sc).reduce((e, t) => e + t, 0) / Math.max(1, r.length) + 34 + 24, o = Math.max(1600, Math.sqrt(i * 3 * a)), s = [[]], c = 0;
	for (let e of r) {
		if (e.length === 0) continue;
		let t = Math.max(...e.map((e) => e.width)), n = s[s.length - 1];
		n.length > 0 && c + bc + t > o ? (s.push([e]), c = t) : (n.length > 0 && (c += bc), n.push(e), c += t);
	}
	return s.filter((e) => e.length > 0);
}
function rl(e, t, n) {
	if (e.length === 0) return {
		rows: [],
		wrapped: !1,
		auxiliary: [],
		rowOfBlock: /* @__PURE__ */ new Map()
	};
	let { auxiliary: r, columns: i } = Xc(e, t), a = /* @__PURE__ */ new Map();
	if (Zc(e, t)) {
		let e = i.length > 0 ? [i] : [];
		for (let e of i) for (let t of e) a.set(t.id, 0);
		return {
			rows: e,
			wrapped: !1,
			auxiliary: r,
			rowOfBlock: a
		};
	}
	let o = nl(i, t, n);
	return o.forEach((e, t) => {
		for (let n of e) for (let e of n) a.set(e.id, t);
	}), {
		rows: o,
		wrapped: !0,
		auxiliary: r,
		rowOfBlock: a
	};
}
function il(e, t, n, r = oo(e)) {
	let { connected: i, isolated: a } = Jc(t, r, n), o = /* @__PURE__ */ new Map();
	if (i.length === 0) {
		for (let e of Yc(a, [])) o.set(e.block.id, {
			x: e.x,
			y: e.y
		});
		return o;
	}
	let s = a.length > 0 ? Lc(e) : e, c = s === e ? r : oo(s), l = new Map(i.map((e) => [e.id, e])), u = rl(i, c, n), d = [];
	if (u.wrapped) {
		let e = 0;
		for (let t of u.rows) {
			let n = t.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Sc), r = Math.max(0, ...n), i = 0;
			t.forEach((t, a) => {
				let s = e + (r - (n[a] ?? 0)) / 2;
				for (let e of t) o.set(e.id, {
					x: i,
					y: s
				}), d.push({
					block: e,
					x: i,
					y: s,
					flip: 0
				}), s += e.height + Sc;
				i += Math.max(...t.map((e) => e.width)) + bc;
			}), e += r + 34 + 24;
		}
	} else {
		let e = u.rows[0] ?? [], t = /* @__PURE__ */ new Map();
		for (let e of c.connections) {
			if (e.role === "return") continue;
			let r = n.get(e.from), i = n.get(e.to);
			if (!r || !i || r === i) continue;
			let a = t.get(i);
			a ? a.push(r) : t.set(i, [r]);
		}
		let r = (e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Sc, i = Math.max(0, ...e.map(r)), a = 0;
		for (let n of e) {
			n.sort((e, n) => {
				let r = (e) => {
					let n = (t.get(e) ?? []).flatMap((e) => {
						let t = o.get(e), n = l.get(e);
						return t && n ? [t.y + n.height / 2] : [];
					});
					return n.length > 0 ? n.reduce((e, t) => e + t, 0) / n.length : Infinity;
				};
				return r(e.id) - r(n.id) || qc(e.id, n.id);
			});
			let e = (i - r(n)) / 2;
			for (let t of n) o.set(t.id, {
				x: a,
				y: e
			}), d.push({
				block: t,
				x: a,
				y: e,
				flip: 0
			}), e += t.height + Sc;
			a += Math.max(...n.map((e) => e.width)) + xc;
		}
	}
	if (u.auxiliary.length > 0) {
		let e = u.auxiliary.map((e) => ({
			block: e,
			x: 0,
			y: 0,
			flip: 0
		}));
		ol(e, d, n, c);
		for (let t of e) o.set(t.block.id, {
			x: t.x,
			y: t.y
		});
	}
	if (a.length > 0) {
		let e = i.map((e) => {
			let t = o.get(e.id) ?? {
				x: 0,
				y: 0
			};
			return {
				block: e,
				x: t.x,
				y: t.y,
				flip: 0
			};
		});
		for (let t of Yc(a, e)) o.set(t.block.id, {
			x: t.x,
			y: t.y
		});
	}
	return o;
}
function al(e, t, n, r, i, a, o = Cc) {
	let s = [], c = -Infinity;
	for (let t of e) {
		let { placed: e, cx: r, maxRight: i } = t, l = r - e.block.width / 2, u = s[s.length - 1], d = Math.max(l, c + o.horizontalClearance);
		!u || u.items.length > 0 && (d - n + e.block.width > a || d + e.block.width > i + 1) ? (s.push({
			items: [{
				placed: e,
				x: l
			}],
			height: e.block.height
		}), c = l + e.block.width) : (u.items.push({
			placed: e,
			x: d
		}), u.height = Math.max(u.height, e.block.height), c = d + e.block.width);
	}
	let l = t ? r - o.auxGap : i + o.auxGap;
	for (let e of s) {
		for (let { placed: n, x: r } of e.items) n.x = r, n.y = t ? l - n.block.height : l;
		l = t ? l - e.height - o.rowGap : l + e.height + o.rowGap;
	}
}
function ol(e, t, n, r, i) {
	if (e.length === 0) return [];
	let a = i?.auxMode ?? "bands", o = i?.sideMode ?? "stationY", s = i?.clampMaxSource ?? !1, c = i?.decayStatic ?? !1, l = i?.spacing ?? Cc, u = i?.rowFracOf, d = i?.cols, f = Infinity, p = -Infinity, m = Infinity, h = -Infinity;
	for (let e of t) f = Math.min(f, e.x), p = Math.max(p, e.x + e.block.width), m = Math.min(m, e.y), h = Math.max(h, e.y + e.block.height);
	let g = Number.isFinite(f), _ = g ? (f + p) / 2 : 0, v = g ? (m + h) / 2 : 0, y = g ? m : 0, b = g ? h : 0, x = Math.max(g ? p - f : 1600, 1600) + 400, S = g ? f : 0, C = new Map(e.map((e) => [e.block.id, e])), w = new Map(t.map((e) => [e.block.id, e])), T = (e) => {
		let t = 0, i = 0, a = 0, l = 0, d = -Infinity, f = Infinity, p = Infinity, m = C.get(e);
		for (let h of r.connections) {
			let g = n.get(h.from) ?? h.from, _ = n.get(h.to) ?? h.to;
			if (g === _ || g !== e && _ !== e) continue;
			let v = g === e ? _ : g;
			if (r.auxiliaryZones.has(v)) continue;
			let y = w.get(v);
			if (!y) continue;
			let b = g === e ? h.to : h.from, x = g === e ? h.from : h.to, S = y.block.nodes.get(b), C = y.x + (S ? S.x + S.width / 2 : y.block.width / 2), T = r.pairFirstStep.get(Z(h.from, h.to)) ?? 0, E = 1 + .08 * T, D = h.role === "primary" ? 3 / E : h.role === "return" ? 1 / E : c ? (r.hasAnimate ? .06 : .5) / (1 + .35 * T) : .5 / E;
			if (t += C * D, o === "rowFrac") {
				let e = S ? ((y.flip ? sl(y.block, S, b) : S.y) / Math.max(1, y.block.height) - .5) * .12 : 0, t = (u?.get(v) ?? .5) + e;
				a += t * D;
			} else {
				let e = y.y + (S ? (y.flip ? sl(y.block, S, b) : S.y) + 50 : y.block.height / 2);
				i += e * D;
			}
			if (l += D, h.role === "primary" && m) {
				let t = m.block.nodes.get(x);
				if (t) {
					let n = t.x + t.width / 2;
					_ === e ? d = Math.max(d, C + 24 - n + m.block.width / 2) : (p = Math.min(p, T), s && (f = Math.min(f, C - 24 - n + m.block.width / 2)));
				}
			}
		}
		let h = l > 0 ? t / l : _, g = s && d <= f ? Math.min(f, Math.max(h, d)) : Math.max(h, d), y = o === "rowFrac" ? (l > 0 ? a / l : .5) < .42 ? "above" : "below" : (l > 0 ? i / l : v) < v - 1e-6 ? "above" : "below";
		return {
			meanX: h,
			minOutPriStep: p,
			cx: g,
			maxRight: s && Number.isFinite(f) ? f + (m?.block.width ?? 0) / 2 : Infinity,
			side: y
		};
	}, E = new Map(e.map((e) => [e.block.id, T(e.block.id)])), D = [...e].sort((e, t) => (E.get(e.block.id)?.cx ?? _) - (E.get(t.block.id)?.cx ?? _) || qc(e.block.id, t.block.id)), O = a === "right-top" && g ? D.filter((e) => {
		let t = E.get(e.block.id);
		return t !== void 0 && t.minOutPriStep > 1 && t.meanX >= _;
	}) : [], k = new Set(O), A = O.length > 0 ? D.filter((e) => !k.has(e)) : D;
	if (O.length > 0 && g) {
		let e = d?.[d.length - 1], n = e?.length === 1 && e[0] ? w.get(e[0].id) : void 0;
		if (n && O.length === 1 && O[0]) {
			let e = O[0], r = n.x, i = n.y, a = e.block.height + Sc + n.block.height, o = (m + h) / 2, s = n.x;
			for (let e of t) e !== n && (s = Math.max(s, e.x + e.block.width + xc));
			e.x = s, n.x = s, e.y = o - a / 2, n.y = e.y + e.block.height + Sc;
			let c = [...t, e];
			$c(e, c) && $c(n, c) || (n.x = r, n.y = i, e.x = p + xc, e.y = o - e.block.height / 2);
		} else {
			let e = O.reduce((e, t) => e + t.block.height, 0) + Math.max(0, O.length - 1) * Sc, t = (m + h - e) / 2, n = p + xc;
			for (let e of O) e.x = n, e.y = t, t += e.block.height + Sc;
		}
		let r = p;
		for (let e of [t, O]) for (let t of e) y = Math.min(y, t.y), b = Math.max(b, t.y + t.block.height), r = Math.max(r, t.x + t.block.width);
		x = Math.max(r - f, 1600) + 400;
	}
	if (A.length > 0) for (let e of [!0, !1]) al(A.filter((t) => E.get(t.block.id)?.side === "above" === e).map((e) => {
		let t = E.get(e.block.id);
		return {
			placed: e,
			cx: t?.cx ?? _,
			maxRight: t?.maxRight ?? Infinity
		};
	}), e, S, y, b, x, l);
	return D;
}
function sl(e, t, n) {
	let r = e.reflectConst.get(n);
	return r === void 0 ? e.head + e.contentHeight - (t.y - e.head) - t.height : r - t.y - t.height;
}
function cl(e) {
	let t = [...e].sort((e, t) => e.x - t.x);
	t.forEach((e, n) => {
		for (let r of t.slice(0, n)) e.y < r.y + r.block.height + 34 && r.y < e.y + e.block.height + 34 && (e.x = Math.max(e.x, r.x + r.block.width + 60));
	});
}
function ll(e, t, n) {
	let r = new Map(n.map((e, t) => [e, t])), i = /* @__PURE__ */ new Map();
	for (let n of t.nodes.entries()) {
		let [t, r] = n, a = `${e.get(t) ?? ""}|${Math.round(r.x)}`, o = i.get(a);
		o ? o.push(n) : i.set(a, [n]);
	}
	for (let e of i.values()) {
		if (e.length < 2) continue;
		let t = e.map(([, e]) => e.y).sort((e, t) => e - t);
		e.sort((e, t) => (r.get(e[0]) ?? 0) - (r.get(t[0]) ?? 0)), e.forEach(([, e], n) => {
			e.y = t[n];
		});
	}
}
function ul(e, t, n, r) {
	let i = Lt(e.nodes), a = /* @__PURE__ */ new Map();
	for (let [e, n] of t) n.ranks && a.set(e, new Map(Object.entries(n.ranks)));
	let o = oo(e), { blocks: s, owners: c } = Kc(e, n, a, o, r), { connected: l, isolated: u } = Jc(s, o, c), d = Go(e) ? $o(e) : null, f = l.map((e) => {
		let n = t.get(e.id);
		return n?.order && !d?.has(e.id) && ll(i, e, n.order), {
			block: e,
			x: n?.x ?? 0,
			y: n?.y ?? 0,
			flip: n?.flip ?? 0
		};
	});
	return cl(f), dl([...f, ...Yc(u, f)]);
}
function dl(e) {
	if (e.length === 0) return {
		nodes: dn(),
		groups: dn()
	};
	let t = Math.min(...e.map((e) => e.x)), n = Math.min(...e.map((e) => e.y)), r = dn(), i = dn();
	for (let a of e) {
		let e = Math.round(a.x - t + G.x), o = Math.round(a.y - n + G.y), { block: s } = a;
		for (let [t, n] of s.nodes) r[t] = {
			...n,
			x: e + n.x,
			y: o + (a.flip ? sl(s, n, t) : n.y)
		};
		for (let [t, n] of a.flip ? s.groupsFlipped : s.groups) i[t] = {
			...n,
			x: e + n.x,
			y: o + n.y
		};
	}
	return {
		nodes: r,
		groups: i
	};
}
// src/layout/straightenNodes.ts
var fl = 60, pl = 12, ml = 14, hl = 28, gl = 4, _l = (e) => ({
	x: e.x + e.width / 2,
	y: e.y + 50
}), vl = (e, t, n) => e.x < t.x + t.width + n && t.x < e.x + e.width + n && e.y < t.y + t.height + n && t.y < e.y + e.height + n;
function yl(e, t) {
	let n = dn();
	for (let [e, r] of Object.entries(t.nodes)) n[e] = { ...r };
	let { groups: r } = t, i = un(e), a = new Map(e.nodes.map((e) => [e.id, e.parentId])), o = new Map(e.groups.map((e) => [e.id, e.parentId])), s = new Map(e.groups.map((e) => [e.id, e.label])), c = new Map(e.groups.map((e) => [e.id, !!e.icon])), l = oo(e), u = Bc(e), d = Ti(e), f = /* @__PURE__ */ new Map();
	for (let e of d) for (let t of new Set(e)) f.set(t, [...f.get(t) ?? [], e]);
	let p = Go(e) ? Qo(e) : null, m = (e, t) => {
		let n = i.get(e) ?? 0;
		return {
			x: t.x,
			y: t.y - n,
			width: t.width,
			height: t.height + n
		};
	}, h = ([e, t]) => {
		let r = _l(n[e]), i = _l(n[t]);
		return {
			from: e,
			to: t,
			ax: r.x,
			ay: r.y,
			bx: i.x,
			by: i.y
		};
	}, g = (e) => {
		let t = h(e);
		if (Math.abs(t.ay - t.by) > pl && Math.abs(t.ax - t.bx) >= .5) return !1;
		let r = {
			x: Math.min(t.ax, t.bx) - 1,
			y: Math.min(t.ay, t.by) - 1,
			width: Math.abs(t.ax - t.bx) + 2,
			height: Math.abs(t.ay - t.by) + 2
		};
		for (let t in n) if (t !== e[0] && t !== e[1] && vl(m(t, n[t]), r, 0)) return !1;
		return !0;
	}, _ = (e) => [...new Set(e.flatMap((e) => f.get(e) ?? []))], v = (e) => e.filter((e) => g(e)).length, y = (e) => {
		let t = 0;
		for (let n of e) {
			let e = h(n);
			for (let r of d) {
				if (r === n) continue;
				let i = h(r);
				!Oi(e, i) && ki(e, i) && t++;
			}
		}
		return t;
	}, b = (e, t) => {
		let i = m(e, t), l = a.get(e), u = l ? r[l] : void 0, d = l && u ? cn(s.get(l) ?? "", u.width, c.get(l) ?? !1) : 0;
		if (u && (i.x < u.x + 16 || i.x + i.width > u.x + u.width - 16 || i.y < u.y + d + 16 || i.y + i.height > u.y + u.height - 16)) return !1;
		for (let t in n) if (t !== e && vl(i, m(t, n[t]), ml)) return !1;
		let f = /* @__PURE__ */ new Set();
		for (let e = l; e; e = o.get(e)) f.add(e);
		for (let e in r) if (!f.has(e) && vl(i, r[e], hl)) return !1;
		return !0;
	}, x = (e, t, r) => {
		for (let i of e) {
			let e = n[i];
			e.x += t, e.y += r;
		}
	}, S = (e, t, r) => {
		if (p && e.some((e) => p.has(e))) return 0;
		let i = e.map((e) => ({ ...n[e] })), a = () => {
			e.forEach((e, t) => {
				n[e] = { ...i[t] };
			});
		}, o = _(e), s = [];
		if (t !== 0) for (let e of o) {
			let t = l.byPair.get(Z(e[0], e[1]));
			if (t?.role === "primary" && u.get(t.from) !== u.get(t.to)) {
				let e = _l(n[t.to]).x - _l(n[t.from]).x;
				s.push({
					from: t.from,
					to: t.to,
					linkDx: e
				});
			}
		}
		let c = v(o);
		if (x(e, t, r), s.some(({ from: e, to: t, linkDx: r }) => {
			let i = _l(n[t]).x - _l(n[e]).x;
			return r > 0 ? i <= 0 : i < r;
		}) || !e.every((e) => b(e, n[e]))) return a(), 0;
		let d = v(o) - c;
		if (d <= 0) return a(), 0;
		let f = y(o);
		return a(), f > y(o) ? 0 : d;
	}, C = (e, t) => {
		let r = _l(n[e]), i = [e];
		for (let a of f.get(e) ?? []) {
			let o = a[0] === e ? a[1] : a[0], s = _l(n[o]);
			(t === 0 ? Math.abs(s.y - r.y) <= pl : Math.abs(s.x - r.x) < .5) && !i.includes(o) && g(a) && i.push(o);
		}
		return i;
	};
	for (let t = 0; t < gl; t++) {
		let t = !1;
		for (let { id: r } of e.nodes) {
			if (p?.has(r)) continue;
			let e = n[r];
			if (!e) continue;
			let i = [];
			for (let t of f.get(r) ?? []) {
				let a = _l(e), o = _l(n[t[0] === r ? t[1] : t[0]]), s = o.y - a.y, c = o.x - a.x;
				Math.abs(s) > pl && Math.abs(s) <= fl && i.push({
					dx: 0,
					dy: s
				}), Math.abs(c) >= .5 && Math.abs(c) <= fl && i.push({
					dx: c,
					dy: 0
				});
			}
			let a;
			for (let { dx: e, dy: t } of i) {
				let n = C(r, e);
				for (let i of n.length > 1 ? [[r], n] : [[r]]) {
					let n = S(i, e, t), r = Math.abs(e) + Math.abs(t);
					n > 0 && (!a || n > a.gain || n === a.gain && i.length < a.ids.length || n === a.gain && i.length === a.ids.length && r < a.distance) && (a = {
						ids: i,
						dx: e,
						dy: t,
						gain: n,
						distance: r
					});
				}
			}
			a && (x(a.ids, a.dx, a.dy), t = !0);
		}
		if (!t) break;
	}
	return {
		nodes: n,
		groups: r
	};
}
// src/layout/columns.ts
var bl = 36, xl = 14, Sl = 28, Cl = 16, wl = 4, Tl = 500, El = 44;
function Dl(e, t = Ol) {
	if (e.nodes.length === 0 && e.groups.length === 0) return {
		nodes: dn(),
		groups: dn()
	};
	let n = Rt(e.groups), r = n.length === 1 ? n[0]?.id : void 0, i = Bc(e), a = Kt(e), o = /* @__PURE__ */ new Set([...e.nodes.map((e) => e.id), ...e.groups.map((e) => e.id)]), s = new Map(e.nodes.map((e, t) => [e.id, t])), c = [], l = /* @__PURE__ */ new Set();
	r !== void 0 && (c.push(r), l.add(r));
	for (let t of e.nodes) {
		let e = i.get(t.id) ?? t.id;
		l.has(e) || (c.push(e), l.add(e));
	}
	let u = new Map(c.map((e) => [e, /* @__PURE__ */ new Set()]));
	for (let e of a) {
		if (e.from === e.to || !o.has(e.from) || !o.has(e.to)) continue;
		let t = i.get(e.from) ?? e.from, n = i.get(e.to) ?? e.to;
		t !== n && (u.get(t)?.add(n), u.get(n)?.add(t));
	}
	let d = /* @__PURE__ */ new Set(), f = [];
	for (let e of c) {
		if (d.has(e)) continue;
		let t = [], n = [e];
		d.add(e);
		for (let e = 0; e < n.length; e++) {
			let r = n[e];
			if (r !== void 0) {
				t.push(r);
				for (let e of u.get(r) ?? []) d.has(e) || (d.add(e), n.push(e));
			}
		}
		f.push(t);
	}
	let p, m, h, g = [], _ = [];
	for (let e of f) r !== void 0 && e.includes(r) ? m = e : e.length >= 2 ? g.push(e) : e[0] !== void 0 && _.push(e[0]);
	if (((e) => {
		let t = (e) => Math.min(...e.map((e) => s.get(e) ?? 2 ** 53 - 1));
		e.sort((e, n) => t(e) - t(n));
	})(g), m === void 0 ? g.length > 0 && (p = g.shift()) : m.length >= 2 || g.length === 0 ? p = m : (p = g.shift(), h = r), h === void 0 && g.length === 0 && (_.length === 0 || p === void 0 && _.length <= 1)) return yl(e, t(e));
	let v = (t, n) => {
		let r = n ? /* @__PURE__ */ new Set([...t, ...e.groups.map((e) => e.id)]) : t;
		return {
			...e,
			nodes: e.nodes.filter((e) => t.has(e.id)),
			groups: n ? e.groups : [],
			steps: e.steps.map((e) => ({
				...e,
				animations: e.animations.filter((e) => r.has(e.from) && r.has(e.to)),
				statics: e.statics.filter((e) => r.has(e.from) && r.has(e.to))
			}))
		};
	}, y = dn(), b = dn(), x = Infinity, S = -Infinity, C = -Infinity, w = (e) => {
		x = Math.min(x, e.x), S = Math.max(S, e.x + e.width), C = Math.max(C, e.y + e.height);
	}, T = un(e), E = (e, t) => {
		let n = Object.entries(e.nodes), r = Object.entries(e.groups);
		if (n.length === 0 && r.length === 0) return;
		let i = 0, a = 0;
		if (t) {
			let e = Math.min(...n.map(([, e]) => e.x), ...r.map(([, e]) => e.x)), t = Math.min(...n.map(([e, t]) => t.y - (T.get(e) ?? 0)), ...r.map(([, e]) => e.y));
			i = (Number.isFinite(x) ? x : G.x) - e, a = (Number.isFinite(C) ? C + El : G.y) - t;
		}
		for (let [e, o] of [[n, y], [r, b]]) for (let [n, r] of e) {
			let e = t ? {
				...r,
				x: r.x + i,
				y: r.y + a
			} : r;
			o[n] = e, w(e);
		}
	};
	if (p) {
		let n = new Set(p), a = v(new Set(e.nodes.filter((e) => n.has(i.get(e.id) ?? e.id)).map((e) => e.id)), h === void 0 && r !== void 0);
		E(yl(a, t(a)), !1);
	}
	for (let e of g) {
		let t = v(new Set(e), !1);
		E(yl(t, Ol(t)), !0);
	}
	if (h !== void 0) {
		let n = v(new Set(e.nodes.filter((e) => i.get(e.id) === h).map((e) => e.id)), !0);
		E(yl(n, t(n)), !0);
	}
	if (_.length > 0) {
		let e = _.map((e) => {
			let t = T.get(e) ?? 0;
			return {
				id: e,
				width: W.width,
				height: W.height,
				head: 0,
				contentHeight: W.height,
				loopRoom: t,
				nodeLoopRoom: t > 0 ? /* @__PURE__ */ new Map([[e, t]]) : /* @__PURE__ */ new Map(),
				flippable: !1,
				nodes: /* @__PURE__ */ new Map([[e, {
					x: 0,
					y: 0,
					width: W.width,
					height: W.height
				}]]),
				groups: /* @__PURE__ */ new Map(),
				groupsFlipped: /* @__PURE__ */ new Map(),
				reflectConst: /* @__PURE__ */ new Map()
			};
		});
		if (Number.isFinite(x)) {
			let t = {
				block: {
					id: "__connected__",
					width: S - x,
					height: 0,
					head: 0,
					contentHeight: 0,
					loopRoom: 0,
					nodeLoopRoom: /* @__PURE__ */ new Map(),
					flippable: !1,
					nodes: /* @__PURE__ */ new Map(),
					groups: /* @__PURE__ */ new Map(),
					groupsFlipped: /* @__PURE__ */ new Map(),
					reflectConst: /* @__PURE__ */ new Map()
				},
				x,
				y: C,
				flip: 0
			};
			for (let n of Yc(e, [t])) y[n.block.id] = {
				x: Math.round(n.x),
				y: Math.round(n.y),
				...W
			};
		} else for (let t of Yc(e, [])) y[t.block.id] = {
			x: Math.round(t.x + G.x),
			y: Math.round(t.y + G.y),
			...W
		};
	}
	return {
		nodes: y,
		groups: b
	};
}
function Ol(e, t, n = Kt(e), r = oo(e, n)) {
	let i = Lt(e.groups), a = Lt(e.nodes), o = /* @__PURE__ */ new Map();
	for (let t of e.groups) t.parentId && b(o, t.parentId, t.id);
	let s = /* @__PURE__ */ new Map();
	for (let t of e.nodes) t.parentId && b(s, t.parentId, t.id);
	let c = Fl(e, i), l = Math.max(0, ...un(e).values()), u = new Map(e.nodes.map((e) => [e.id, l])), d = e.nodes.map((e) => e.id), f = new Set(d), p = e.groups.length > 0 && r.forwardEdges.some(([e, t]) => !f.has(e) || !f.has(t)), m = r.forwardEdges;
	if (p) {
		let e = (e) => {
			let t = [], n = [e];
			for (; n.length > 0;) {
				let e = n.pop();
				for (let n of s.get(e) ?? []) t.push(n);
				for (let t of o.get(e) ?? []) n.push(t);
			}
			return t;
		}, t = [];
		for (let [n, i] of r.forwardEdges) {
			if (f.has(n) && f.has(i)) {
				t.push([n, i]);
				continue;
			}
			let r = f.has(n) ? [n] : e(n), a = f.has(i) ? [i] : e(i);
			if (r.length === 0 || a.length === 0) continue;
			let o = new Set(r);
			if (!a.some((e) => o.has(e))) for (let e of r) for (let n of a) t.push([e, n]);
		}
		m = t;
	}
	let h = Do(d, m);
	if (!t && r.hasAnimate && e.groups.length > 0) {
		let t = new Set(m.map(([, e]) => e)), n = /* @__PURE__ */ new Set();
		for (let e of r.connections) e.role !== "static" && (n.add(e.from), n.add(e.to));
		for (let r of e.nodes) {
			if (r.parentId === void 0 || t.has(r.id) || n.has(r.id)) continue;
			let e = Infinity;
			for (let [t, n] of m) if (t === r.id) {
				let t = h.rank.get(n);
				t !== void 0 && t < e && (e = t);
			}
			Number.isFinite(e) && e >= 2 && h.rank.set(r.id, e - 1);
		}
	}
	if (t) for (let [e, n] of t) h.rank.has(e) && h.rank.set(e, n);
	let g = kl(e, h.rank, c, o, s), _ = e.nodes.length > 0 || c.size > 0 ? Ml(e, n, c, h, g, i, a) : void 0, v = Al(n, h.rank, (e) => {
		let t = dn(), n = dn();
		return _ && Pl(_, h, t, n, u, e), {
			nodes: t,
			placeholders: n
		};
	});
	return {
		nodes: v.nodes,
		groups: Il(e, v.nodes, v.placeholders, u, g, o, s)
	};
}
function kl(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
	for (let c of [...e.groups].reverse()) {
		let e = (r.get(c.id) ?? []).flatMap((e) => a.get(e) ?? []), l = [
			...(i.get(c.id) ?? []).map((e) => t.get(e) ?? 0),
			...n.has(c.id) ? [0] : [],
			...e.flatMap((e) => [e.min, e.max])
		];
		if (l.length === 0) continue;
		let u = Math.min(...l), d = Math.max(...l);
		a.set(c.id, {
			min: u,
			max: d,
			left: 1 + Math.max(0, ...e.filter((e) => e.min === u).map((e) => e.left)),
			right: 1 + Math.max(0, ...e.filter((e) => e.max === d).map((e) => e.right))
		}), s.add(u), o.add(d);
	}
	let c = /* @__PURE__ */ new Map();
	for (let t of e.groups) {
		let e = a.get(t.id);
		if (!e) continue;
		let n = t.parentId === void 0 ? void 0 : a.get(t.parentId), r = t.parentId === void 0 ? void 0 : c.get(t.parentId);
		c.set(t.id, {
			left: n?.min === e.min && r ? r.left : 16 / e.left,
			right: n?.max === e.max && r ? r.right : 16 / e.right
		});
	}
	return {
		endsAt: o,
		startsAt: s,
		pads: c
	};
}
function Al(e, t, n) {
	let r = e.filter((e) => e.from !== e.to && t.has(e.from) && t.has(e.to)).map((e) => [e.from, e.to]), i = n();
	if (r.length === 0 || r.length > Tl) return i;
	let a = (e) => {
		let n = /* @__PURE__ */ new Map(), i = (r, i) => {
			e(t.get(r) ?? 0, t.get(i) ?? 0) && b(n, r, i);
		};
		for (let [e, t] of r) i(e, t), i(t, e);
		return n;
	}, o = a((e, t) => t < e), s = a((e, t) => t > e), c = a(() => !0), l = i, u = jl(r, l), d = 0;
	for (let e = 0; e < Cl && d < wl; e++) {
		i = n({
			previous: i,
			columnNeighbors: e % 2 == 0 ? o : s,
			linked: c
		});
		let t = jl(r, i);
		t.crossings < u.crossings || t.crossings === u.crossings && t.length < u.length ? (l = i, u = t, d = 0) : d++;
	}
	return l;
}
function jl(e, t) {
	let n = Ei(e, t);
	return {
		crossings: Ai(n),
		length: n.reduce((e, t) => e + Math.abs(t.ay - t.by), 0)
	};
}
function Ml(e, t, r, i, a, o, s) {
	let c = (e) => ({
		id: e,
		nodes: [],
		children: [],
		allNodes: [],
		colSpan: [0, 0],
		needsLayout: !1
	}), l = /* @__PURE__ */ new Map(), u = c(void 0);
	l.set(void 0, u);
	for (let t of e.groups) l.set(t.id, c(t.id));
	for (let t of e.groups) {
		let e = l.get(t.id);
		e && l.get(t.parentId)?.children.push(e);
	}
	for (let t of e.nodes) l.get(s.get(t.id))?.nodes.push(t.id);
	let f = (e) => i.rank.get(e) ?? 0, p = (e) => {
		let t = e.nodes.map(f);
		e.id !== void 0 && r.has(e.id) && t.push(0);
		let n = [...e.nodes], i = !1;
		for (let r of e.children) t.push(...p(r)), n.push(...r.allNodes), r.needsLayout && (i = !0);
		return e.allNodes = n, e.colSpan = t.length === 0 ? [0, 0] : [Math.min(...t), Math.max(...t)], e.needsLayout = e.nodes.length > 0 || e.id !== void 0 && r.has(e.id) || i, t;
	};
	p(u);
	let m = Math.max(0, ...e.nodes.map((e) => f(e.id))), h = Math.max(0, ...e.groups.map((e) => Vt(o, e.id).length)) * 16, g = (e) => (a.endsAt.has(e) ? 16 : 0) + (a.startsAt.has(e + 1) ? 16 : 0), _ = /* @__PURE__ */ new Map();
	for (let e of t) e.from !== e.to && i.rank.has(e.from) && i.rank.has(e.to) && (_.set(e.from, (_.get(e.from) ?? 0) + 1), _.set(e.to, (_.get(e.to) ?? 0) + 1));
	let v = new Int32Array(m), y = new Int32Array(m);
	for (let e of t) {
		if (e.from === e.to || !i.rank.has(e.from) || !i.rank.has(e.to)) continue;
		let t = f(e.from), n = f(e.to), r = Math.min(t, n), a = Math.max(t, n), o = a - r >= 2 || (_.get(e.from) ?? 0) >= 4 || (_.get(e.to) ?? 0) >= 4;
		for (let e = r; e < a; e++) y[e] = (y[e] ?? 0) + 1, o && (v[e] = (v[e] ?? 0) + 1);
	}
	let b = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of t.statics) {
		if (!e.label || e.from === e.to || !i.rank.has(e.from) || !i.rank.has(e.to)) continue;
		let t = f(e.from), r = f(e.to);
		if (Math.abs(t - r) !== 1) continue;
		let a = Math.min(188, d(e.label, n)), o = Math.ceil(a + 32 - (W.width - 44)), s = Math.min(t, r);
		o > (b.get(s) ?? 0) && b.set(s, o);
	}
	let x = [], S = G.x + h;
	for (let e = 0; e <= m; e++) {
		x.push(S);
		let t = Math.max(v[e] ?? 0, (y[e] ?? 0) >= 4 ? y[e] ?? 0 : 0), n = Math.max(bl + Math.min(112, Math.max(0, t - 2) * 14), b.get(e) ?? 0);
		S += W.width + n + g(e);
	}
	let C = 0;
	for (let e of t) e.from !== e.to && i.rank.has(e.from) && i.rank.has(e.to) && Math.abs(f(e.from) - f(e.to)) >= 2 && C++;
	let w = 0;
	for (let e of _.values()) e >= 5 && w++;
	return {
		root: u,
		columnX: x,
		maxRank: m,
		inset: h,
		rowGap: xl + Math.min(20, Math.floor((C + w * 2) / 3) * 4)
	};
}
var Nl = 34;
function Pl(e, t, n, r, i, a) {
	let o = (e) => t.rank.get(e) ?? 0, s = (e) => a?.previous.nodes[e]?.y ?? 0, c = (e) => e.length > 0 ? e.reduce((e, t) => e + s(t), 0) / e.length : void 0, l = (e) => {
		let t = new Set(e), n = e.flatMap((e) => (a?.linked.get(e) ?? []).filter((e) => !t.has(e)));
		return c(n) ?? c(e) ?? Infinity;
	}, u = (e) => {
		if (a) return c(a.columnNeighbors.get(e) ?? []) ?? s(e);
		let r = (t.predecessors.get(e) ?? []).filter((e) => n[e]);
		return r.length > 0 ? r.reduce((e, t) => e + (n[t]?.y ?? 0), 0) / r.length : Infinity;
	}, d = Math.max(0, ...i.values()), f = Nl + d, p = (e) => Math.max(0, ...e.children.filter((e) => e.needsLayout).map((e) => 1 + p(e))), m = (t, i) => {
		let c = t.id !== void 0, h = p(t), g = i + (c ? 34 : 0) + d, _ = Array.from({ length: e.maxRank + 1 }, () => g), v = g, y = /* @__PURE__ */ new Map();
		for (let e of t.nodes) b(y, o(e), e);
		let x = [], S = 0;
		for (let [e, t] of y.entries()) x.push({
			kind: "col",
			rank: e,
			ids: t,
			minCol: e,
			maxCol: e,
			order: S++
		});
		for (let e of t.children) {
			if (!e.needsLayout) continue;
			let [t, n] = e.colSpan;
			x.push({
				kind: "group",
				child: e,
				minCol: t,
				maxCol: n,
				order: S++
			});
		}
		if (a) {
			let e = new Map(x.map((e) => [e, l(e.kind === "col" ? e.ids : e.child.allNodes)]));
			x.sort((t, n) => (e.get(t) ?? 0) - (e.get(n) ?? 0) || t.order - n.order);
		} else x.sort((e, t) => e.minCol - t.minCol || e.order - t.order);
		for (let t of x) if (t.kind === "col") {
			let { rank: r, ids: i } = t, a = i.map((e, t) => ({
				id: e,
				key: u(e),
				i: t
			}));
			a.sort((e, t) => e.key - t.key || s(e.id) - s(t.id) || e.i - t.i);
			let o = _[r] ?? g;
			o === g && (o += h * f);
			for (let { id: t } of a) n[t] = {
				x: e.columnX[r] ?? G.x,
				y: o,
				...W
			}, o += W.height + e.rowGap + d;
			let c = o - e.rowGap - d;
			_[r] = c + Sl, v = Math.max(v, c);
		} else {
			let { child: e, minCol: n, maxCol: r } = t, i = Math.max(..._.slice(n, r + 1)), a = i === g ? i + (h - 1 - p(e)) * f : i, o = m(e, a);
			for (let e = n; e <= r; e++) _[e] = o + Sl + d;
			v = Math.max(v, o);
		}
		return c && v === g && t.id !== void 0 && (r[t.id] = {
			x: e.columnX[0] ?? G.x,
			y: g,
			...rn
		}, v = g + rn.height), v + (c ? 16 : 0);
	};
	m(e.root, G.y + e.inset);
}
function Fl(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.nodes) for (let e of Vt(t, r.parentId)) n.add(e);
	return new Set(e.groups.filter((e) => !n.has(e.id)).map((e) => e.id));
}
function Il(e, t, n, r, i, a, o) {
	let s = dn(), c = new Set(e.groups.map((e) => e.id)), l = (e) => {
		if (!c.has(e)) return;
		let u = n[e], d = [
			...u ? [u] : [],
			...(o.get(e) ?? []).flatMap((e) => {
				let n = t[e];
				if (!n) return [];
				let i = r.get(e) ?? 0;
				return [{
					...n,
					y: n.y - i,
					height: n.height + i
				}];
			}),
			...(a.get(e) ?? []).flatMap((e) => {
				let t = s[e] ?? l(e);
				return t ? [t] : [];
			})
		], f;
		if (d.length === 0) f = {
			...G,
			width: 240,
			height: 140
		};
		else {
			let t = mn(d), n = i.pads.get(e), r = t.x - (n?.left ?? 16), a = t.y - 16 - 18, o = t.x + t.width + (n?.right ?? 16), s = t.y + t.height + 16;
			f = {
				x: r,
				y: a,
				width: o - r,
				height: s - a
			};
		}
		return s[e] = f, f;
	};
	for (let t of e.groups) s[t.id] || l(t.id);
	return s;
}
// src/layout/leafPeerAlign.ts
var Ll = 36, Rl = 14, zl = W.width + Ll, Bl = W.height + Rl, Vl = 28, Hl = 8, Ul = 1e-6, Wl = (e, t, n) => n < t ? (t + n) / 2 : Math.max(t, Math.min(n, e)), Gl = (e) => [e.x + e.width / 2, e.y + e.height / 2];
function Kl(e) {
	let t = Infinity, n = -Infinity, r = Infinity, i = -Infinity;
	for (let [a, o] of e) a < t && (t = a), a > n && (n = a), o < r && (r = o), o > i && (i = o);
	return {
		minX: t,
		maxX: n,
		minY: r,
		maxY: i,
		midX: (t + n) / 2,
		midY: (r + i) / 2,
		hasSpanX: n - t >= Hl,
		hasSpanY: i - r >= Hl
	};
}
function ql(e, t = 1) {
	e.sort((e, t) => e - t);
	let n = [];
	for (let r of e) {
		let e = n[n.length - 1];
		(e === void 0 || r - e > t) && n.push(r);
	}
	return n;
}
function Jl(e) {
	let t = e.length;
	if (t === 0) return [];
	let n = new Float64Array(t + 1), r = new Float64Array(t + 1), i = new Int32Array(t + 1), a = new Int32Array(t + 1), o = new Float64Array(t + 1), s = new Uint8Array(t + 1);
	for (let c = 1; c <= t; c++) {
		i[0] = c;
		let l = 0;
		o.fill(Infinity), s.fill(0);
		do {
			s[l] = 1;
			let c = i[l], u = Infinity, d = 0, f = e[c - 1];
			for (let e = 1; e <= t; e++) {
				if (s[e]) continue;
				let t = f[e - 1] - n[c] - r[e];
				t < o[e] && (o[e] = t, a[e] = l), o[e] < u && (u = o[e], d = e);
			}
			if (d === 0) break;
			for (let e = 0; e <= t; e++) s[e] ? (n[i[e]] = n[i[e]] + u, r[e] = r[e] - u) : o[e] = o[e] - u;
			l = d;
		} while (i[l] !== 0);
		do {
			let e = a[l];
			i[l] = i[e], l = e;
		} while (l !== 0);
	}
	let c = Array(t).fill(0);
	for (let e = 1; e <= t; e++) {
		let n = i[e];
		n >= 1 && n <= t && (c[n - 1] = e - 1);
	}
	return c;
}
function Yl(e, t, n, r) {
	if (e.length === 0) return [];
	let i = e.map((e) => Wl(e, n, r)), a = () => {
		for (let e = 1; e < i.length; e++) {
			let n = i[e - 1] + t;
			i[e] < n && (i[e] = n);
		}
	};
	a();
	let o = i[i.length - 1];
	if (o !== void 0 && o > r) {
		let e = o - r;
		for (let t = 0; t < i.length; t++) i[t] = Math.max(n, i[t] - e);
		a();
	}
	return i;
}
function Xl(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of Kt(e)) n.from !== n.to && (aa(t, n.from, n.to), aa(t, n.to, n.from));
	return t;
}
function Zl(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	for (let t of e.groups) t.parentId !== void 0 && r.add(t.parentId);
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
	for (let n of e.nodes) n.parentId !== void 0 && n.id in t.nodes && (oa(a, n.parentId, n.id), n.mount !== "border" && oa(i, n.parentId, n.id));
	let o = e.groups.filter((e) => !r.has(e.id) && e.id in t.groups);
	return n && o.sort((e, n) => {
		let r = t.groups[e.id], i = t.groups[n.id];
		return r.y - i.y || r.x - i.x || ia(e.id, n.id);
	}), {
		leafGroups: o,
		directNonMounted: i,
		allDirectNodes: a
	};
}
function Ql(e, t, n, r) {
	let i = n.get(e);
	if (!i || i.size === 0) return null;
	let a = 0, o = 0, s = 0;
	for (let e of i) {
		let n = t.has(e) ? void 0 : r[e];
		n && (a += n.x + n.width / 2, o += n.y + n.height / 2, s++);
	}
	return s > 0 ? [a / s, o / s] : null;
}
function $l(e, t, n) {
	let r = (e, t, n, r) => e && Math.abs(n - r) >= Hl && Math.abs(t - r) >= Hl && (t - r) * (n - r) < 0 ? 1 : 0;
	return r(n.hasSpanX, e[0], t[0], n.midX) + r(n.hasSpanY, e[1], t[1], n.midY);
}
function eu(e, t, n) {
	let r = /* @__PURE__ */ new Set(), i = [];
	for (let a of e) if (a in n) for (let e of t.get(a) ?? []) {
		if (!(e in n) || a === e) continue;
		let [t, o] = a < e ? [a, e] : [e, a], s = `${t}\0${o}`;
		r.has(s) || (r.add(s), i.push([t, o]));
	}
	return i;
}
function tu(e, t, n) {
	return e.length < 2 ? 0 : Ai(e.map(([e, r]) => {
		let [i, a] = Gl(n?.get(e) ?? t[e]), [o, s] = Gl(n?.get(r) ?? t[r]);
		return {
			from: e,
			to: r,
			ax: i,
			ay: a,
			bx: o,
			by: s
		};
	}));
}
function nu(e, t, n, r, i, a) {
	for (let o of e) {
		let e = o.cx, s = o.cx, c = !1;
		for (let t of r.get(o.id) ?? []) {
			let r = n.has(t) ? void 0 : i[t];
			if (!r) continue;
			let [a] = Gl(r);
			a < e && (e = a), a > s && (s = a), c = !0;
		}
		if (!c) continue;
		if (o.cx > a.maxX + Ul && e < a.minX - Ul || o.cx < a.minX - Ul && s > a.maxX + Ul) return !0;
		let l = o.cx >= a.minX - Ul && o.cx <= a.maxX + Ul, u = l && o.cy < a.minY - Ul, d = l && o.cy > a.maxY + Ul;
		if (u || d) for (let c of t) {
			let t = i[c];
			if (!t) continue;
			let [l, f] = Gl(t);
			for (let t of r.get(c) ?? []) {
				let r = n.has(t) ? void 0 : i[t];
				if (!r) continue;
				let [c, p] = Gl(r);
				if (u && p < a.minY - Ul || d && p > a.maxY + Ul) {
					let t = p - f, n = l + (Math.abs(t) > Ul ? Wl((o.cy - f) / t, 0, 1) : 0) * (c - l);
					if (l >= e - Ul && l <= s + Ul || n >= e - Ul && n <= s + Ul) return !0;
				}
			}
		}
	}
	return !1;
}
function ru(e, t, n, r, i, a = 0, o = 0) {
	let s = e.length;
	if (s < 2) return null;
	let c = !1, l = e.map((e) => {
		let i = Ql(e, t, n, r);
		return i ? (c = !0, [i[0] + a, i[1] + o]) : null;
	});
	if (!c) return null;
	let u = e.map((e) => ({ ...i[e] })), d = u.map(Gl), f = Kl(d);
	if (!f.hasSpanX && !f.hasSpanY) return null;
	let p = 0;
	for (let e = 0; e < s; e++) {
		let t = l[e];
		t && (p += $l(d[e], t, f));
	}
	if (p === 0) return null;
	let m = Jl(l.map((e, t) => d.map((n, r) => {
		let i = (r === t ? 0 : 1e-6) + Math.abs(r - t) * 1e-9;
		if (!e) return i;
		let a = n[0] - e[0], o = n[1] - e[1];
		return $l(n, e, f) * 1e6 + (a * a + o * o) / 1e4 + i;
	}))), h = 0, g = !1;
	for (let e = 0; e < s; e++) {
		let t = m[e];
		t !== e && (g = !0);
		let n = l[e];
		n && (h += $l(d[t], n, f));
	}
	if (!g || h >= p) return null;
	let _ = eu(t, n, i);
	return _.length >= 2 && tu(_, i, new Map(e.map((e, t) => [e, u[m[t]]]))) > tu(_, i) ? null : {
		slots: u,
		assign: m
	};
}
function iu(e, t, n) {
	for (let r = 0; r < e.length; r++) {
		let i = t.slots[t.assign[r]], a = n[e[r]];
		a && (a.x = i.x, a.y = i.y);
	}
}
function au(e, t, n, r) {
	if (e.groups.length === 0) return t;
	let { leafGroups: i, directNonMounted: a, allDirectNodes: o } = Zl(e, t, !1);
	if (i.length === 0) return t;
	let s = r ?? Xl(e), c = null;
	for (let e of i) {
		if (n?.has(e.id)) continue;
		let r = a.get(e.id);
		if (!r || r.length < 2) continue;
		let i = new Set(o.get(e.id) ?? r);
		if (r.some((e) => [...s.get(e) ?? []].some((e) => i.has(e)))) continue;
		let l = ru(r, i, s, t.nodes, (c ?? t).nodes);
		l && (c ??= X(t), iu(r, l, c.nodes));
	}
	return c ?? t;
}
function ou(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map([[null, []]]), a = /* @__PURE__ */ new Map();
	for (let o of e.groups) {
		if (n.set(o.id, o), !(o.id in t.groups)) continue;
		a.set(o.id, "g");
		let e = o.parentId ?? null;
		r.set(o.id, e), oa(i, e, o.id), i.has(o.id) || i.set(o.id, []);
	}
	for (let n of e.nodes) {
		if (!(n.id in t.nodes)) continue;
		a.set(n.id, "n");
		let e = n.parentId ?? null;
		r.set(n.id, e), oa(i, e, n.id);
	}
	let o = /* @__PURE__ */ new Map(), s = (e) => {
		let t = o.get(e);
		if (t) return t;
		let n = [e];
		if (a.get(e) === "g") for (let t of i.get(e) ?? []) n.push(...s(t));
		return o.set(e, n), n;
	};
	for (let e of a.keys()) s(e);
	let c = /* @__PURE__ */ new Map();
	for (let n of e.groups) {
		let e = t.groups[n.id];
		if (!e) continue;
		let r = (i.get(n.id) ?? []).map((e) => a.get(e) === "g" ? t.groups[e] : t.nodes[e]).filter((e) => e !== void 0);
		if (r.length === 0) continue;
		let o = mn(r);
		c.set(n.id, [
			o.x - e.x,
			o.y - e.y,
			K(e) - K(o),
			q(e) - q(o)
		]);
	}
	return {
		groupById: n,
		parentOf: r,
		childrenOf: i,
		kindOf: a,
		subtreeOf: o,
		origPaddings: c
	};
}
var su = (e, t, n) => t.kindOf.get(n) === "g" ? e.groups[n] : e.nodes[n];
function cu(e, t, n, r, i) {
	if (r !== 0 || i !== 0) for (let a of t.subtreeOf.get(n) ?? []) {
		let n = su(e, t, a);
		n && (n.x += r, n.y += i);
	}
}
function lu(e, t, n, r, i, a, o) {
	let s = new Set(r.filter((r) => r !== n && (o ? su(e, t, r).x : su(e, t, r).y) >= i - Ul));
	if (s.size === 0) return;
	let c = -a;
	for (let i of s) {
		let a = su(e, t, i), l = o ? a.y : a.x, u = l + (o ? a.height : a.width), d = o ? a.x : a.y;
		for (let i of r) {
			if (s.has(i) || i === n) continue;
			let r = su(e, t, i), a = o ? r.y : r.x, f = a + (o ? r.height : r.width), p = o ? K(r) : q(r);
			l < f + Rl && a < u + Rl && p <= d + Ul && (c = Math.min(c, Math.max(0, d - p - Vl)));
		}
	}
	if (c > Ul) for (let n of s) cu(e, t, n, o ? -c : 0, o ? 0 : -c);
}
function uu(e, t, n, r, i, a, o) {
	let s = (e, t, n) => e > 16 ? Math.min(e, Math.max(16, t - n)) : e, c = n, [l, u, d, f] = [
		r,
		i,
		a,
		o
	];
	for (; c !== null;) {
		let n = e.groups[c];
		if (!n) break;
		let r = n.width - d, i = n.height - f, a = t.parentOf.get(c) ?? null;
		if (Math.abs(r) > Ul || Math.abs(i) > Ul) {
			let n = (t.childrenOf.get(a) ?? []).filter((n) => su(e, t, n) !== void 0), o = l + d, s = u + f;
			if (r > Ul || i > Ul) {
				let a = r > Ul ? r : 0, l = i > Ul ? i : 0;
				for (let r of n) {
					if (r === c) continue;
					let n = su(e, t, r);
					cu(e, t, r, a > 0 && n.x >= o - Ul ? a : 0, l > 0 && n.y >= s - Ul ? l : 0);
				}
			}
			r < -1e-6 && lu(e, t, c, n, o, r, !0), i < -1e-6 && lu(e, t, c, n, s, i, !1);
		}
		if (a === null) break;
		let o = e.groups[a], p = t.childrenOf.get(a) ?? [], m = p.map((n) => su(e, t, n)).filter((e) => e !== void 0);
		if (!o || m.length === 0) break;
		let [h, g, _, v] = [
			o.x,
			o.y,
			o.width,
			o.height
		], [y, b, x, S] = t.origPaddings.get(a) ?? [
			16,
			34,
			16,
			16
		], C = mn(m), w = h + y - C.x, T = g + b - C.y;
		if (Math.abs(w) > Ul || Math.abs(T) > Ul) {
			for (let n of p) cu(e, t, n, w, T);
			C = {
				x: C.x + w,
				y: C.y + T,
				width: C.width,
				height: C.height
			};
		}
		let E = t.groupById.get(a), D = E ? sn(E.label, !!E.icon) : 0;
		o.width = Math.max(C.width + y + s(x, _, C.x - h + C.width), D), o.height = C.height + b + s(S, v, C.y - g + C.height), c = a, [l, u, d, f] = [
			h,
			g,
			_,
			v
		];
	}
}
function du(e, t, n, r, i) {
	let a = (e - 1) * n, o = (r + i) / 2;
	if (a <= i - r + Ul) {
		let e = Wl(t - a / 2, r, i - a);
		return Math.round(Wl(r + Math.round((e - r) / n) * n, r, i - a));
	}
	return t > o + 1 ? r : t < o - 1 ? i - a : Math.round(o - a / 2);
}
function fu(e, t) {
	let n = e[0] ?? t, r = Math.abs(n - t);
	for (let i = 1; i < e.length; i++) {
		let a = e[i], o = Math.abs(a - t);
		o < r && (r = o, n = a);
	}
	return n;
}
function pu(e, t) {
	if (e.groups.length === 0) return t;
	let { leafGroups: n, directNonMounted: r, allDirectNodes: i } = Zl(e, t, !0);
	if (n.length === 0) return t;
	let a = Go(e) ? $o(e) : null, o = Xl(e), s = null, c = null, l = null, u = new Map(e.nodes.map((e, t) => [e.id, t]));
	for (let d of n) {
		if (a?.has(d.id)) continue;
		let n = r.get(d.id);
		if (!n || n.length < 2) continue;
		let f = i.get(d.id) ?? n, p = new Set(f), m = s ?? t, h = t.groups[d.id], g = m.groups[d.id], _ = g.x - h.x, v = g.y - h.y, y = /* @__PURE__ */ new Set();
		for (let e of n) for (let t of o.get(e) ?? []) p.has(t) && (y.add(e), y.add(t));
		if (y.size === 0) {
			let e = ru(n, p, o, t.nodes, m.nodes, _, v);
			e && (s ??= X(t), iu(n, e, s.nodes));
			continue;
		}
		let b = Kl(f.map((e) => Gl(m.nodes[e]))), x = [], S = [], C = [];
		for (let e of f) {
			let r = y.has(e) || !n.includes(e) ? null : Ql(e, p, o, t.nodes);
			if (!r) {
				C.push(e);
				continue;
			}
			let i = {
				id: e,
				px: r[0] + _,
				py: r[1] + v,
				ord: u.get(e) ?? 0
			}, a = $l(Gl(m.nodes[e]), [i.px, i.py], b);
			x.push({
				...i,
				wrong: a
			}), a > 0 ? S.push(i) : C.push(e);
		}
		if (S.length === 0 || C.length === 0) continue;
		let w = x.reduce((e, t) => e + t.wrong, 0), T = C.map((e) => Gl(m.nodes[e])), E = Kl(T), D = ql(T.map((e) => e[0])), O = ql(T.map((e) => e[1])), k = T.filter((e) => Math.abs(e[0] - E.minX) <= 1).map((e) => e[1]).sort((e, t) => e - t), A = k[0] ?? E.minY, j = k[k.length - 1] ?? E.maxY;
		l ??= un(e);
		let M = Math.max(0, ...f.map((e) => l?.get(e) ?? 0)), N = Bl + M, P = [], F = [], I = [], L = [];
		for (let e of S) (e.px > E.maxX ? F : e.px < E.minX ? P : e.py < E.midY ? I : L).push(e);
		let R = [], z = E.minY, B = E.maxY, V = (e, t) => {
			if (e.length === 0) return;
			e.sort((e, t) => e.py - t.py || e.ord - t.ord);
			let n = e.reduce((e, t) => e + t.py, 0) / e.length, r = du(e.length, n, N, E.minY, E.maxY);
			for (let n = 0; n < e.length; n++) {
				let i = r + n * N;
				i < z && (z = i), i > B && (B = i), R.push({
					id: e[n].id,
					cx: t,
					cy: i
				});
			}
		};
		V(F, E.maxX + zl);
		let ee = !1, te = !1;
		if (P.length > 0) {
			if (E.hasSpanX) {
				let e = (e) => k.every((t) => Math.abs(t - e) >= W.height + 2), t = (t) => {
					let n = O.filter((n) => (t ? n < b.midY : n >= b.midY) && e(n)), r = P.filter((e) => t ? e.py < b.midY : e.py >= b.midY).sort((e, t) => e.py - t.py || e.ord - t.ord), i = Math.max(0, r.length - n.length), a = [];
					if (t) {
						for (let e = i; e >= 1; e--) a.push(A - e * N);
						a.push(...n.slice(0, r.length - i));
					} else {
						a.push(...n.slice(0, r.length));
						for (let e = 1; e <= i; e++) a.push(j + e * N);
					}
					let o = !1;
					for (let e = 0; e < r.length; e++) {
						let n = a[e];
						t && n < z && (z = n), !t && n > B && (B = n), R.push({
							id: r[e].id,
							cx: E.minX,
							cy: n
						}), (t ? n < E.minY - 1 : n > E.maxY + 1) && (o = !0);
					}
					return o;
				};
				ee = t(!0), te = t(!1);
			} else V(P, E.minX - zl);
		}
		let H = (e, t) => {
			if (e.length === 0) return;
			e.sort((e, t) => e.px - t.px || e.ord - t.ord);
			let n = e.length, r = (t ? ee : te) ? D.filter((e) => e > E.minX + 1) : D, i = r[0] ?? E.minX, a = r[r.length - 1] ?? E.maxX, o = (n - 1) * zl, s = r.length > 0 && o <= a - i + Ul, c = (s ? t ? E.minY : E.maxY : t ? z : B) + (t ? -N : N), l = s ? Yl(e.map((e) => fu(r, e.px)), zl, i, a) : e.map((e, t) => Math.round(E.midX - o / 2) + t * zl);
			for (let t = 0; t < n; t++) R.push({
				id: e[t].id,
				cx: Math.round(l[t]),
				cy: c
			});
		};
		H(I, !0), H(L, !1);
		let ne = /* @__PURE__ */ new Map();
		for (let e of C) {
			let t = m.nodes[e];
			ne.set(e, [t.x, t.y]);
		}
		for (let e of R) {
			let t = m.nodes[e.id];
			ne.set(e.id, [Math.round(e.cx - t.width / 2), Math.round(e.cy - t.height / 2)]);
		}
		let re = mn(f.map((e) => {
			let t = m.nodes[e], [n, r] = ne.get(e);
			return {
				x: n,
				y: r,
				width: t.width,
				height: t.height
			};
		})), U = !!d.icon, ie = re.width + 32, ae = Math.max(ie, sn(d.label, U)), oe = 16 + Math.round((ae - ie) / 2), se = cn(d.label, ae, U) + 16 + M, ce = se + re.height + 16, [le, ue, de, fe] = [
			g.x,
			g.y,
			g.width,
			g.height
		], pe = /* @__PURE__ */ new Map(), me = Math.abs(ae - de) > .5 || Math.abs(ce - fe) > .5;
		for (let e of f) {
			let t = m.nodes[e], [n, r] = ne.get(e), i = le + oe + (n - re.x), a = ue + se + (r - re.y);
			(Math.abs(i - t.x) > .5 || Math.abs(a - t.y) > .5) && (me = !0), pe.set(e, [i + t.width / 2, a + t.height / 2]);
		}
		if (!me) continue;
		let he = Kl(pe.values()), ge = 0;
		for (let e of x) {
			let t = pe.get(e.id);
			t && (ge += $l(t, [e.px, e.py], he));
		}
		if (ge >= w || nu(R, C, p, o, m.nodes, E)) continue;
		let _e = eu(p, o, m.nodes), ve = _e.length >= 2 ? tu(_e, m.nodes) : 0;
		c ??= ou(e, t);
		let ye = X(m);
		for (let e of f) {
			let t = ye.nodes[e], [n, r] = ne.get(e);
			t.x = le + oe + (n - re.x), t.y = ue + se + (r - re.y);
		}
		let be = ye.groups[d.id];
		be.width = ae, be.height = ce, uu(ye, c, d.id, le, ue, de, fe), _e.length >= 2 && tu(_e, ye.nodes) > ve || (s = ye);
	}
	return s ?? t;
}
function mu(e, t, n) {
	if (!n || e.groups.length < 2) return t;
	let { leafGroups: r, directNonMounted: i, allDirectNodes: a } = Zl(e, t, !0);
	if (r.length === 0) return t;
	let o = Go(e) ? $o(e) : null, s = /* @__PURE__ */ new Set();
	for (let t of ba(e)) s.add(t.a), s.add(t.b);
	let c = Xl(e), l = un(e), u = Da(e).blockEdges, d = t, f = null, p = null;
	for (let t of r) {
		if (t.parentId === void 0 || s.has(t.id) || o?.has(t.id)) continue;
		let r = d.groups[t.parentId], m = d.groups[t.id];
		if (!r || !m) continue;
		let h = i.get(t.id), g = a.get(t.id);
		if (!h || !g || h.length < 3 || h.length !== g.length || g.some((e) => (l.get(e) ?? 0) > 0)) continue;
		let _ = [];
		for (let e of g) {
			let t = d.nodes[e];
			if (!t) continue;
			let n = _.find((e) => Math.abs(e.y - t.y) <= 2);
			n ? n.ids.push(e) : _.push({
				y: t.y,
				ids: [e]
			});
		}
		if (_.length !== 2) continue;
		let v = _[0], y = _[1];
		if (Math.min(v.ids.length, y.ids.length) !== 1) continue;
		let b = v.ids.length === 1 ? v.ids[0] : y.ids[0], x = new Set(g);
		if ([...c.get(b) ?? []].some((e) => x.has(e))) continue;
		let S = !!t.icon, C = g.length * W.width + (g.length - 1) * Ll + 32, w = Math.max(C, sn(t.label, S)), T = 16 + Math.round((w - C) / 2), E = cn(t.label, w, S) + 16, D = E + W.height + 16;
		if (D >= m.height - 1 || m.x + w > K(r) - 16 + .5) continue;
		let O = {
			x: m.x - 16,
			y: m.y - 16,
			width: w + 32,
			height: D + 32
		}, k = (e) => e !== void 0 && e.x >= r.x - .5 && e.y >= r.y - .5 && K(e) <= K(r) + .5 && q(e) <= q(r) + .5 && fn(O, e);
		if (e.groups.some((e) => e.id !== t.id && e.id !== t.parentId && k(d.groups[e.id])) || e.nodes.some((e) => !x.has(e.id) && k(d.nodes[e.id]))) continue;
		let A = [], j = [];
		for (let e of g) if ([...c.get(e) ?? []].some((e) => x.has(e))) A.push(e);
		else {
			let t = Ql(e, x, c, d.nodes), n = d.nodes[e];
			j.push({
				id: e,
				targetX: t ? t[0] : n.x + n.width / 2
			});
		}
		A.sort((e, t) => d.nodes[e].x - d.nodes[t].x || ia(e, t)), j.sort((e, t) => e.targetX - t.targetX || ia(e.id, t.id));
		let M;
		if (A.length === 0) M = j.map((e) => e.id);
		else {
			let e = d.nodes[A[0]], t = e.x + e.width / 2, n = j.filter((e) => e.targetX < t).map((e) => e.id), r = j.filter((e) => e.targetX >= t).map((e) => e.id);
			M = [
				...n,
				...A,
				...r
			];
		}
		let N = X(d), P = N.groups[t.id];
		P.width = w, P.height = D;
		let F = m.y + E;
		for (let e = 0; e < M.length; e++) {
			let t = N.nodes[M[e]];
			t.x = m.x + T + e * zl, t.y = F;
		}
		if (da(e, N).length > 0) continue;
		p ??= Wa(e, d, u);
		let I = Wa(e, N, u);
		if (I[0] > p[0] || I[1] > p[1]) continue;
		f ??= n(e, d);
		let L = n(e, N);
		L.crossings <= f.crossings && L.railBends <= f.railBends && L.railLen <= f.railLen + Ul && L.y1 < f.y1 - Ul && (d = N, f = L, p = I);
	}
	return f && f.pin?.(), d;
}
// src/layout/renderChoose.ts
var hu = {
	safetyCushionFrac: .15,
	estBudgetFrac: .12,
	routeVarMult: 1.5,
	minPredGain: .05,
	localSearchFrac: .35,
	maxRoutesCap: 12
}, gu = 80, _u = 44, vu = 44, yu = 2, bu = 100;
function xu(e, t = hu) {
	let n = Math.max(.05, e.tHeadLayoutMs), r = Math.max(.1, e.tHeadRouteMs), i = Math.max(.005, e.tEstPerCandMs), a = n + r, o = Math.max(yu * a, bu), s = Math.max(0, o - a), c = Math.max(0, (1 - t.safetyCushionFrac) * s), l = t.estBudgetFrac * c, u = Math.min(1200, Math.max(0, Math.floor(l / i))), d = Math.max(0, c - l), f = Math.floor(d / (t.routeVarMult * Math.max(r, .5))), p = 0;
	return f >= 2 ? p = Math.min(t.maxRoutesCap, f) : r <= s && (p = 1), {
		nEstCap: u,
		bWhole: p
	};
}
function Su(e, t, n = .5) {
	return t.x >= e.x - n && t.y >= e.y - n && K(t) <= K(e) + n && q(t) <= q(e) + n;
}
function Cu(e, t, n) {
	let r = -Infinity;
	for (let [i, a] of [[e.nodes, t], [e.groups, n]]) for (let e in i) {
		let t = i[e];
		t && !a?.has(e) && (r = Math.max(r, q(t)));
	}
	return r;
}
var wu = 16777619, Tu = 2246822519;
function Eu(e, t, n) {
	return Math.imul((e ^ (t | 0)) >>> 0, n) >>> 0;
}
function Du(e, t, n) {
	let r = 2166136261, i = 2654435769, a = (e, t) => {
		for (let n = 0; n < t.length; n++) {
			let a = e[t[n]];
			if (!a) continue;
			let o = Math.round(a.x * 10), s = Math.round(a.y * 10), c = Math.round(a.width * 10), l = Math.round(a.height * 10);
			r = Eu(Eu(Eu(Eu(r, o, wu), s, wu), c, wu), l, wu), i = Eu(Eu(Eu(Eu(i, o ^ n, Tu), s, Tu), c, Tu), l, Tu);
		}
	};
	return a(e.groups, t), r = Eu(r, 2139062143, wu), i = Eu(i, 1431655765, Tu), a(e.nodes, n), `${r.toString(36)}:${i.toString(36)}`;
}
var Ou = class {
	mt = /* @__PURE__ */ new Uint32Array(624);
	index = 624;
	constructor(e) {
		let t = this.mt;
		t[0] = 19650218;
		for (let e = 1; e < 624; e++) {
			let n = t[e - 1] ?? 0;
			t[e] = Math.imul(1812433253, n ^ n >>> 30) + e >>> 0;
		}
		let n = [e >>> 0], r = 1, i = 0;
		for (let e = 624; e > 0; e--) {
			let e = t[r - 1] ?? 0;
			t[r] = ((t[r] ?? 0) ^ Math.imul(e ^ e >>> 30, 1664525)) + (n[i] ?? 0) + i >>> 0, r++, i++, r >= 624 && (t[0] = t[623] ?? 0, r = 1), i >= n.length && (i = 0);
		}
		for (let e = 623; e > 0; e--) {
			let e = t[r - 1] ?? 0;
			t[r] = ((t[r] ?? 0) ^ Math.imul(e ^ e >>> 30, 1566083941)) - r >>> 0, r++, r >= 624 && (t[0] = t[623] ?? 0, r = 1);
		}
		t[0] = 2147483648;
	}
	nextUint32() {
		let e = this.mt;
		if (this.index >= 624) {
			for (let t = 0; t < 624; t++) {
				let n = (e[t] ?? 0) & 2147483648 | (e[(t + 1) % 624] ?? 0) & 2147483647;
				e[t] = ((e[(t + 397) % 624] ?? 0) ^ n >>> 1 ^ (n & 1 ? 2567483615 : 0)) >>> 0;
			}
			this.index = 0;
		}
		let t = e[this.index++] ?? 0;
		return t ^= t >>> 11, t ^= t << 7 & 2636928640, t ^= t << 15 & 4022730752, t ^= t >>> 18, t >>> 0;
	}
	getrandbits(e) {
		if (e <= 0) return 0n;
		if (e <= 32) return BigInt(this.nextUint32() >>> 32 - e);
		let t = Math.ceil(e / 32), n = e - (t - 1) * 32, r = 0n;
		for (let e = 0; e < t; e++) {
			let i = this.nextUint32();
			e === t - 1 && n < 32 && (i >>>= 32 - n), r |= BigInt(i) << BigInt(32 * e);
		}
		return r;
	}
	randrange(e) {
		if (e <= 1n) return 0n;
		let t = e.toString(2).length, n = this.getrandbits(t);
		for (; n >= e;) n = this.getrandbits(t);
		return n;
	}
};
function ku(e) {
	return e === "rows" ? 0 : e === "cols" ? 1 : 2;
}
function Au(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.mainFlow.blockEdges) r.scope === t && r.wrapEligible && n.add(`${r.fromBlock}\0${r.toBlock}`);
	return n;
}
function ju(e, t, n) {
	let r = e[t], i = e[t + 1];
	if (!r || !i || r.length === 0 || i.length === 0) return !1;
	let a = r[r.length - 1], o = i[i.length - 1];
	return a !== void 0 && o !== void 0 && n.has(`${a}\0${o}`);
}
function Mu(e, t) {
	if (t.size === 0 || e.length < 2) return !1;
	for (let n = 0; n < e.length - 1; n++) if (ju(e, n, t)) return !0;
	return !1;
}
function Nu(e, t, n, r, i) {
	let a = e.length, o = Array(a).fill(0), s = Array(a).fill(r), c = Array(a).fill("center"), l = Array(a).fill(!1);
	for (let r = 0; r < a; r++) {
		let i = e[r];
		if (!i || i.length === 0) continue;
		let a = 0;
		for (let e = 0; e < i.length; e++) a += t(i[e]), e > 0 && (a += n);
		o[r] = a;
	}
	for (let t = 0; t < a - 1; t++) {
		if (!ju(e, t, i)) continue;
		let n = (s[t] ?? r) + (o[t] ?? 0), a = (s[t + 1] ?? r) + (o[t + 1] ?? 0);
		n > a ? s[t + 1] = (s[t + 1] ?? r) + (n - a) : a > n && (s[t] = (s[t] ?? r) + (a - n)), c[t] = "top", c[t + 1] = "bottom", l[t + 1] = !0;
	}
	return {
		startX: s,
		vAlign: c,
		isReturnRow: l
	};
}
function Pu(e, t, n) {
	return e === "top" ? 0 : e === "bottom" ? t - n : Math.floor((t - n) / 2);
}
function Fu(e, t, n) {
	let r = e.wrapReturnDist, i = new Set(e.wrapAncBlocks ?? []), a = r ? t.filter((e) => r.has(e)).sort((e, t) => {
		let i = r.get(e), a = r.get(t);
		return i[0] - a[0] || a[1] - i[1] || (n.get(e) ?? 0) - (n.get(t) ?? 0);
	}) : [];
	return {
		ancBlocks: t.filter((e) => i.has(e)),
		returnTrack: a
	};
}
var Iu = class {
	doc;
	estEntry;
	estStruct;
	headBase;
	isolatedNodes;
	isolatedGroups;
	mounted;
	loopRoom;
	groupIds;
	nodeIds;
	sortedGroupIds;
	sortedNodeIds;
	nodeSet;
	allIds;
	kind = /* @__PURE__ */ new Map();
	label = /* @__PURE__ */ new Map();
	children = /* @__PURE__ */ new Map();
	parentOf = /* @__PURE__ */ new Map();
	ancestorsMap = /* @__PURE__ */ new Map();
	ancSets = /* @__PURE__ */ new Map();
	subtree = /* @__PURE__ */ new Map();
	subtreeSets = /* @__PURE__ */ new Map();
	depthMap = /* @__PURE__ */ new Map();
	nodeFirstStep = /* @__PURE__ */ new Map();
	adjNodes = /* @__PURE__ */ new Map();
	twins;
	mainFlow;
	hasWrapEligible;
	wedgingScopes;
	headPaddings = /* @__PURE__ */ new Map();
	containerLinkTouch = /* @__PURE__ */ new Map();
	undirectedAdj;
	topBlocks;
	topNearestPair = /* @__PURE__ */ new Map();
	topNodeTarget;
	chainOf = /* @__PURE__ */ new Map();
	allIsGroup;
	allParentId;
	allAncSets;
	constructor(e, t, n) {
		this.doc = e, this.estEntry = Dr(e), this.estStruct = Or(this.estEntry), this.headBase = X(t), this.isolatedNodes = /* @__PURE__ */ new Set(), this.isolatedGroups = /* @__PURE__ */ new Set();
		let r = (e, t, n) => {
			for (let [r, i] of Object.entries(e)) r in t || (t[r] = { ...i }, n.add(r));
		};
		r(n.nodes, this.headBase.nodes, this.isolatedNodes), r(n.groups, this.headBase.groups, this.isolatedGroups), this.mounted = new Set(e.nodes.filter((e) => e.mount === "border").map((e) => e.id)), this.loopRoom = un(e), this.groupIds = e.groups.map((e) => e.id), this.nodeIds = e.nodes.map((e) => e.id), this.sortedGroupIds = [...this.groupIds].sort(ia), this.sortedNodeIds = [...this.nodeIds].sort(ia), this.allIds = [...this.groupIds, ...this.nodeIds];
		let i = (e, t, n, r, i) => {
			this.kind.set(e, r), this.label.set(e, t), this.parentOf.set(e, n ?? null), i || oa(this.children, n ?? null, e);
		};
		for (let t of e.groups) i(t.id, t.label, t.parentId, "g", this.isolatedGroups.has(t.id));
		for (let t of e.nodes) i(t.id, t.label, t.parentId, "n", this.isolatedNodes.has(t.id));
		this.depthMap.set(null, 0);
		let a = this.allIds.length;
		this.allIsGroup = new Uint8Array(a), this.allParentId = Array(a), this.allAncSets = Array(a);
		for (let e = 0; e < a; e++) {
			let t = this.allIds[e], n = [], r = this.parentOf.get(t) ?? null;
			for (let e = r; e !== null; e = this.parentOf.get(e) ?? null) n.push(e);
			let i = new Set(n);
			this.ancestorsMap.set(t, n), this.ancSets.set(t, i), this.allParentId[e] = r, this.allAncSets[e] = i, this.kind.get(t) === "g" && (this.allIsGroup[e] = 1, this.depthMap.set(t, n.length + 1));
		}
		let o = (e) => {
			let t = this.subtree.get(e);
			if (t) return t;
			let n = [e];
			if (this.kind.get(e) === "g") for (let t of this.children.get(e) ?? []) n.push(...o(t));
			return this.subtree.set(e, n), n;
		};
		for (let e of this.allIds) this.subtreeSets.set(e, new Set(o(e)));
		for (let t of e.steps) {
			for (let e of t.animations) this.nodeFirstStep.has(e.from) || this.nodeFirstStep.set(e.from, t.index), this.nodeFirstStep.has(e.to) || this.nodeFirstStep.set(e.to, t.index + .25);
			for (let e of t.statics) this.nodeFirstStep.has(e.from) || this.nodeFirstStep.set(e.from, t.index + .5), this.nodeFirstStep.has(e.to) || this.nodeFirstStep.set(e.to, t.index + .75);
		}
		this.nodeSet = new Set(this.nodeIds);
		for (let e of this.estEntry.links) e.from !== e.to && this.nodeSet.has(e.from) && this.nodeSet.has(e.to) && (oa(this.adjNodes, e.from, e.to), oa(this.adjNodes, e.to, e.from));
		this.twins = ba(e, J), this.mainFlow = Da(e), this.hasWrapEligible = this.mainFlow.wrapEligibleBlockEdges.size > 0;
		let s = /* @__PURE__ */ new Map();
		for (let e of this.mainFlow.blockEdges) oa(s, e.scope, e);
		this.wedgingScopes = [];
		for (let [t, n] of s.entries()) {
			let r = La([...e.groups.filter((e) => (e.parentId ?? null) === t).map((e) => e.id), ...e.nodes.filter((e) => (e.parentId ?? null) === t).map((e) => e.id)], n);
			r && this.wedgingScopes.push(r);
		}
		for (let e of this.groupIds) (this.children.get(e) ?? []).length > 0 && e in this.headBase.groups && this.headPaddings.set(e, this.measurePaddings(e, this.headBase));
		for (let e of [null, ...this.groupIds]) {
			let t = (this.children.get(e) ?? []).filter((e) => this.hasRect(this.headBase, e)), n = /* @__PURE__ */ new Map();
			for (let e of t) for (let t of this.subtree.get(e) ?? []) n.set(t, e);
			let r = 0;
			for (let e of this.estEntry.links) {
				let t = n.get(e.from), i = n.get(e.to);
				(t !== void 0 || i !== void 0) && t !== i && r++;
			}
			this.containerLinkTouch.set(e, r);
		}
		for (let e of this.groupIds) this.chainOf.set(e, [e, ...this.ancestors(e)]);
		this.topBlocks = (this.children.get(null) ?? []).filter((e) => this.hasRect(this.headBase, e));
		for (let e of this.topBlocks) {
			let t = this.subtreeSets.get(e);
			if (t) for (let n of this.estEntry.links) {
				let r = n.from, i = n.to;
				if (this.nodeSet.has(r) && this.nodeSet.has(i) && t.has(r) !== t.has(i) && r in this.headBase.nodes && i in this.headBase.nodes) {
					this.topNearestPair.set(e, t.has(r) ? [r, i] : [i, r]);
					break;
				}
			}
		}
		this.topNodeTarget = [];
		for (let t of e.nodes) if (t.parentId === void 0 && !this.isolatedNodes.has(t.id) && t.id in this.headBase.nodes) for (let e of this.estEntry.links) {
			if (e.from === t.id && e.to !== t.id) {
				this.topNodeTarget.push([t.id, e.to]);
				break;
			}
			if (e.to === t.id && e.from !== t.id) {
				this.topNodeTarget.push([t.id, e.from]);
				break;
			}
		}
	}
	rect(e, t) {
		let n = this.kind.get(t) === "g" ? e.groups[t] : e.nodes[t];
		if (!n) throw Error(`Missing rect for ${t}`);
		return n;
	}
	hasRect(e, t) {
		return this.kind.get(t) === "g" ? t in e.groups : t in e.nodes;
	}
	depth(e) {
		return this.depthMap.get(e) ?? 0;
	}
	ancestors(e) {
		return this.ancestorsMap.get(e) ?? [];
	}
	getUndirectedAdj() {
		return this.undirectedAdj ??= Xl(this.doc), this.undirectedAdj;
	}
	isSingleGroup1LevelDiagram() {
		return this.groupIds.length <= 1;
	}
	eligibleContainers() {
		if (this.isSingleGroup1LevelDiagram()) return [];
		let e = [];
		for (let t of [null, ...this.groupIds]) {
			let n = this.children.get(t) ?? [];
			n.length >= 2 && n.every((e) => this.hasRect(this.headBase, e)) && e.push(t);
		}
		let t = (e) => {
			if (e === null) return [
				0,
				-1,
				-1,
				""
			];
			let t = this.headBase.groups[e];
			return [
				this.depth(e),
				Y(t?.y ?? 0, 1),
				Y(t?.x ?? 0, 1),
				this.label.get(e) ?? ""
			];
		};
		return e.sort((e, n) => {
			let r = t(e), i = t(n);
			return r[0] - i[0] || r[1] - i[1] || r[2] - i[2] || ia(r[3], i[3]);
		}), e;
	}
	measurePaddings(e, t) {
		let n = t.groups[e], r = (this.children.get(e) ?? []).filter((e) => this.hasRect(t, e));
		if (!n || r.length === 0) return [
			18,
			44,
			18,
			18
		];
		let i = mn(r.map((e) => this.rect(t, e)));
		return [
			i.x - n.x,
			i.y - n.y,
			K(n) - K(i),
			q(n) - q(i)
		];
	}
	paddings(e, t) {
		return this.headPaddings.get(e) ?? this.measurePaddings(e, t);
	}
	containerOrigin(e, t, n) {
		if (e === null) {
			let e = mn(n.map((e) => this.rect(t, e)));
			return [e.x, e.y];
		}
		let r = t.groups[e], [i, a] = this.paddings(e, t);
		return [(r?.x ?? 0) + i, (r?.y ?? 0) + a];
	}
	gaps(e, t) {
		let n = (this.children.get(e) ?? []).filter((e) => this.hasRect(t, e)).map((e) => this.rect(t, e)), r = Infinity, i = Infinity;
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			if (t) for (let a = e + 1; a < n.length; a++) {
				let e = n[a];
				if (e) {
					if (t.y < q(e) && e.y < q(t)) {
						let n = Math.max(e.x - K(t), t.x - K(e));
						n >= 0 && n < r && (r = n);
					}
					if (t.x < K(e) && e.x < K(t)) {
						let n = Math.max(e.y - q(t), t.y - q(e));
						n >= 0 && n < i && (i = n);
					}
				}
			}
		}
		return [Number.isFinite(r) ? r : gu, Number.isFinite(i) ? Math.min(i, _u) : _u];
	}
	canonicalBlockOrder(e, t) {
		let n = (e) => {
			let n = this.rect(t, e), r = 0;
			for (let t of this.subtree.get(e) ?? []) this.kind.get(t) === "n" && r++;
			return {
				y: Y(n.y, 1),
				x: Y(n.x, 1),
				w: Y(n.width, 1),
				h: Y(n.height, 1),
				label: this.label.get(e) ?? "",
				subNodes: r
			};
		}, r = new Map(e.map((e) => [e, n(e)]));
		return [...e].sort((e, t) => {
			let n = r.get(e), i = r.get(t);
			return !n || !i ? 0 : n.y - i.y || n.x - i.x || n.w - i.w || n.h - i.h || ia(n.label, i.label) || n.subNodes - i.subNodes;
		});
	}
	extractGrid(e, t, n) {
		let r = n === "rows", i = (e) => (n, r) => {
			let i = this.rect(t, n), a = this.rect(t, r);
			return (e ? i.y - a.y || i.x - a.x : i.x - a.x || i.y - a.y) || ia(this.label.get(n) ?? "", this.label.get(r) ?? "");
		}, a = [...e].sort(i(r)), o = [], s = [];
		for (let e of a) {
			let n = this.rect(t, e), i = r ? n.y : n.x, a = r ? q(n) : K(n), c = !1;
			for (let t = 0; t < s.length; t++) {
				let n = s[t];
				if (!n) continue;
				let r = Math.min(a, n[1]) - Math.max(i, n[0]), l = Math.min(a - i, n[1] - n[0]);
				if (l > 0 && r > .25 * l) {
					o[t]?.push(e), n[0] = Math.min(n[0], i), n[1] = Math.max(n[1], a), c = !0;
					break;
				}
			}
			c || (o.push([e]), s.push([i, a]));
		}
		let c = i(!r);
		for (let e of o) e.sort(c);
		return o;
	}
	enclosingChildren(e, t) {
		let n = this.children.get(e);
		if (!n || n.length === 0) return null;
		let r = Infinity, i = Infinity, a = -Infinity, o = -Infinity;
		for (let e = 0; e < n.length; e++) {
			let s = n[e], c = this.kind.get(s) === "g" ? t.groups[s] : t.nodes[s];
			if (!c) continue;
			c.x < r && (r = c.x), c.y < i && (i = c.y);
			let l = c.x + c.width, u = c.y + c.height;
			l > a && (a = l), u > o && (o = u);
		}
		return Number.isFinite(r) ? {
			x: r,
			y: i,
			width: a - r,
			height: o - i
		} : null;
	}
	ownRect(e, t, n) {
		let r = this.kind.get(n) === "g", i = r ? e.groups : e.nodes, a = r ? t.groups : t.nodes, o = i[n];
		if (!o) throw Error(`Missing rect for ${n}`);
		if (o === a[n]) {
			let e = {
				x: o.x,
				y: o.y,
				width: o.width,
				height: o.height
			};
			return i[n] = e, e;
		}
		return o;
	}
	shiftSubtree(e, t, n, r, i, a = !1) {
		let o = this.subtree.get(n);
		if (o) for (let s = 0; s < o.length; s++) {
			let c = o[s];
			if (a && c === n) continue;
			let l = this.ownRect(e, t, c);
			l.x += r, l.y += i;
		}
	}
	buildArrangement(e, t, n, r, i, a, o, s) {
		let c = {
			nodes: { ...t.nodes },
			groups: { ...t.groups }
		}, [l, u] = o !== void 0 && s !== void 0 ? [o, s] : this.containerOrigin(e, t, n.flat()), d = (e, n, r) => {
			let i = this.rect(c, e), a = n - i.x, o = r - i.y;
			(a !== 0 || o !== 0) && this.shiftSubtree(c, t, e, a, o);
		};
		if (r === "rows" || r === "rows_wrap") {
			let o = r === "rows_wrap" ? Au(this, e) : void 0, s = o && o.size > 0 ? Nu(n, (e) => this.rect(c, e).width, i, l, o) : void 0, f = u;
			for (let e = 0; e < n.length; e++) {
				let r = n[e], o = 0;
				for (let e of r) o = Math.max(o, this.rect(c, e).height);
				let u = s ? s.startX[e] ?? l : l, p = s ? s.vAlign[e] ?? "center" : "center", m = s ? s.isReturnRow[e] ?? !1 : !1;
				for (let e of r) {
					let n = this.rect(c, e);
					d(e, u, f + Pu(p, o, n.height)), m && this.orientReturnLeafGroup(c, t, e), u += n.width + i;
				}
				f += o + a;
			}
		} else {
			let e = l;
			for (let t of n) {
				let n = 0;
				for (let e of t) n = Math.max(n, this.rect(c, e).width);
				let r = u;
				for (let i of t) {
					let t = this.rect(c, i);
					d(i, e + Math.floor((n - t.width) / 2), r), r += t.height + a;
				}
				e += n + i;
			}
		}
		for (let n of e === null ? [] : this.chainOf.get(e) ?? []) {
			let e = c.groups[n];
			if (!e) continue;
			let [r, i, a, o] = [
				e.x,
				e.y,
				e.width,
				e.height
			], [s, l, u, d] = this.paddings(n, t), f = this.enclosingChildren(n, c);
			if (!f) continue;
			let p = r + s - f.x, m = i + l - f.y;
			(Math.abs(p) > 1e-6 || Math.abs(m) > 1e-6) && (this.shiftSubtree(c, t, n, p, m, !0), f = {
				x: f.x + p,
				y: f.y + m,
				width: f.width,
				height: f.height
			});
			let h = f.width + s + u, g = f.height + l + d;
			if (h !== a || g !== o) {
				let e = this.ownRect(c, t, n);
				e.width = h, e.height = g;
			}
			let _ = h - a, v = g - o;
			if (_ !== 0 || v !== 0) {
				let e = r + a, s = i + o;
				for (let r of this.children.get(this.parentOf.get(n) ?? null) ?? []) {
					if (r === n || !this.hasRect(c, r)) continue;
					let i = this.rect(c, r), a = i.x >= e - 1e-6 ? _ : 0, o = i.y >= s - 1e-6 ? v : 0;
					(a !== 0 || o !== 0) && this.shiftSubtree(c, t, r, a, o);
				}
			}
		}
		if (this.levelNearest(e, c, t), this.isolatedNodes.size > 0) {
			let e = Cu(c, this.isolatedNodes, this.isolatedGroups);
			if (Number.isFinite(e)) {
				let n = Infinity;
				for (let e of this.isolatedNodes) {
					let t = c.nodes[e];
					t && t.y < n && (n = t.y);
				}
				if (Number.isFinite(n) && n < e + vu) {
					let r = e + vu - n;
					for (let e of this.isolatedNodes) c.nodes[e] && (this.ownRect(c, t, e).y += r);
				}
			}
		}
		return c;
	}
	orientReturnLeafGroup(e, t, n) {
		if (this.kind.get(n) !== "g") return;
		let r = [];
		for (let t of this.children.get(n) ?? []) {
			if (this.kind.get(t) === "g") return;
			!this.mounted.has(t) && e.nodes[t] && r.push(t);
		}
		if (r.length < 2) return;
		let i = mn(r.map((t) => e.nodes[t])), a = K(i), o = q(i), s = Infinity;
		for (let t of r) s = Math.min(s, e.nodes[t].y - (this.loopRoom.get(t) ?? 0));
		let c = o > i.y + 1e-6 && r.every((t) => {
			let n = e.nodes[t];
			return i.y + (o - q(n)) - (this.loopRoom.get(t) ?? 0) >= s - 1e-6;
		});
		for (let n of r) {
			let r = this.ownRect(e, t, n);
			r.x = i.x + (a - K(r)), c && (r.y = i.y + (o - q(r)));
		}
	}
	isTopRectFree(e, t, n, r, i) {
		if (t.y < 0) return !1;
		for (let a = 0; a < r.length; a++) {
			let o = r[a];
			if (o === i) continue;
			let s = n && this.kind.get(o) === "n" ? 14 : 28;
			if (pn(t, this.rect(e, o), s)) return !1;
		}
		return !0;
	}
	levelNearest(e, t, n, r = 4e3) {
		if (e === null) {
			this.levelTopNodes(t, n);
			return;
		}
		if (this.topNearestPair.size === 0) return;
		let i = this.chainOf.get(e), a = i ? i[i.length - 1] : e, o = this.topBlocks, s = o.filter((e) => e === a || !this.topNearestPair.has(e));
		for (let e of o) {
			if (e === a) continue;
			let i = this.topNearestPair.get(e);
			if (!i) continue;
			let o = t.nodes[i[0]], c = t.nodes[i[1]];
			if (!o || !c) continue;
			let l = c.y - o.y, u = this.rect(t, e), d = this.kind.get(e) === "n", f = (e) => this.isTopRectFree(t, {
				x: u.x,
				y: u.y + e,
				width: u.width,
				height: u.height
			}, d, s), p;
			if (f(l)) p = l;
			else {
				let e = [-u.y];
				for (let n of s) {
					let r = this.rect(t, n), i = d && this.kind.get(n) === "n" ? 14 : 28;
					e.push(r.y - i - u.height - u.y, q(r) + i - u.y);
				}
				e.sort((e, t) => Math.abs(e - l) - Math.abs(t - l) || e - t), p = e.find((e) => Math.abs(e - l) <= r && f(e));
			}
			s.push(e), p !== void 0 && p !== 0 && this.shiftSubtree(t, n, e, 0, p);
		}
	}
	levelTargetsInside(e) {
		let t = this.subtreeSets.get(e);
		if (!t) return [];
		let n = [];
		for (let [, e] of this.topNearestPair) t.has(e[1]) && !n.includes(e[1]) && n.push(e[1]);
		return n;
	}
	levelTopNodes(e, t) {
		for (let [n, r] of this.topNodeTarget) {
			let i = e.nodes[n], a = e.nodes[r];
			if (!i || !a || a.y === i.y) continue;
			let o = {
				x: i.x,
				y: a.y,
				width: i.width,
				height: i.height
			};
			this.isTopRectFree(e, o, !0, this.topBlocks, n) && (this.ownRect(e, t, n).y = a.y);
		}
	}
	fastCheckScopes(e, t) {
		let n = [null];
		if (e !== null) {
			n.push(e);
			for (let t of this.ancestors(e)) t !== e && n.push(t);
		}
		let r = [];
		for (let e = 0; e < n.length; e++) {
			let i = n[e] ?? null, a = this.children.get(i);
			if (a && a.length !== 0) {
				r.length = 0;
				for (let e = 0; e < a.length; e++) {
					let n = a[e];
					if (this.mounted.has(n)) continue;
					let i = this.kind.get(n) === "g" ? t.groups[n] : t.nodes[n];
					i && r.push(i);
				}
				if (i !== null) {
					let e = t.groups[i];
					if (e) {
						for (let t = 0; t < r.length; t++) if (!Su(e, r[t], .5)) return !1;
					}
				}
				for (let e = 0; e < r.length; e++) {
					let t = r[e];
					for (let n = e + 1; n < r.length; n++) if (pn(t, r[n], -.5)) return !1;
				}
			}
		}
		return !0;
	}
	fullCheckPreFinish(e) {
		let t = this.allIds, n = this.allIsGroup, r = this.allParentId, i = this.allAncSets, a = e.groups, o = e.nodes, s = t.length, c = [], l = [];
		for (let e = 0; e < s; e++) {
			let i = t[e], s = n[e] === 1 ? a[i] : o[i];
			if (!s) continue;
			let u = r[e];
			if (u != null) {
				let e = a[u];
				if (e && !Su(e, s)) return !1;
			}
			c.push(e), l.push(s);
		}
		let u = c.length;
		for (let e = 0; e < u; e++) {
			let n = l[e], r = n.x, a = n.y, o = r + n.width, s = a + n.height, d = c[e], f = t[d], p = i[d];
			for (let n = e + 1; n < u; n++) {
				let e = l[n];
				if (r < e.x + e.width && e.x < o && a < e.y + e.height && e.y < s) {
					let e = c[n];
					if (!i[e]?.has(f) && !p?.has(t[e])) return !1;
				}
			}
		}
		return !0;
	}
	describe(e, t) {
		let n = t === "cols" ? "+" : ",", r = t === "cols" ? " | " : " / ";
		return `${t}: ${e.map((e) => e.map((e) => this.label.get(e) ?? e).join(n)).join(r)}`;
	}
}, Lu = [1n];
for (let e = 1; e <= 24; e++) Lu.push(Lu[e - 1] * BigInt(e));
function Ru(e) {
	if (e < Lu.length) return Lu[e];
	let t = Lu[Lu.length - 1];
	for (let n = Lu.length; n <= e; n++) t *= BigInt(n);
	return t;
}
var zu = /* @__PURE__ */ new Map();
function Bu(e, t) {
	let n = `${e}:${t}`, r = zu.get(n);
	if (r) return r;
	let i = e <= 8 ? 320 : 160, a = Ru(e) * (1n << BigInt(e - 1)), o = a < BigInt(i) ? Number(a) : i, s = new Ou(2026112300 + 100 * e + (t === "rows" ? 0 : 1)), c = /* @__PURE__ */ new Set();
	for (; c.size < o;) c.add(s.randrange(a));
	let l = [...c].sort((e, t) => e < t ? -1 : +(e > t)), u = 1n << BigInt(e - 1), d = [], f = a <= BigInt(2 ** 53 - 1), p = f ? Lu.slice(0, e + 1).map(Number) : void 0, m = f ? Number(u) : 0, h = new Int32Array(e);
	for (let t of l) {
		let n = new Int32Array(e), r;
		for (let t = 0; t < e; t++) h[t] = t;
		if (f && p) {
			let i = Number(t);
			r = i % m;
			let a = Math.floor(i / m);
			for (let t = e; t >= 1; t--) {
				let r = p[t - 1], i = Math.floor(a / r);
				a -= i * r, n[e - t] = h[i];
				for (let e = i; e < t - 1; e++) h[e] = h[e + 1];
			}
		} else {
			let i = t / u;
			r = Number(t % u);
			for (let t = e; t >= 1; t--) {
				let r = Ru(t - 1), a = Number(i / r);
				i %= r, n[e - t] = h[a];
				for (let e = a; e < t - 1; e++) h[e] = h[e + 1];
			}
		}
		d.push([n, r]);
	}
	return zu.set(n, d), d;
}
function Vu(e, t, n) {
	let r = e.length, i = [[e[t[0]]]];
	for (let a = 0; a < r - 1; a++) {
		let r = e[t[a + 1]];
		n & 1 << a ? i.push([r]) : i[i.length - 1]?.push(r);
	}
	return i;
}
function Hu(e) {
	let t = "";
	for (let n = 0; n < e.length; n++) {
		n > 0 && (t += "");
		let r = e[n];
		for (let e = 0; e < r.length; e++) e > 0 && (t += ""), t += r[e];
	}
	return t;
}
function Uu(e, t) {
	let n = Math.min(e.length, t.length);
	for (let r = 0; r < n; r++) {
		let n = e[r], i = t[r];
		if (!n || !i) continue;
		let a = Math.min(n.length, i.length);
		for (let e = 0; e < a; e++) {
			let t = (n[e] ?? 0) - (i[e] ?? 0);
			if (t !== 0) return t;
		}
		if (n.length !== i.length) return n.length - i.length;
	}
	return e.length - t.length;
}
function Wu(e, t, n = 200) {
	let r = /* @__PURE__ */ new Map(), i = (e) => {
		let t = Hu(e);
		r.has(t) || r.set(t, e);
	}, a = [];
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n) for (let e = 0; e < n.length; e++) a.push([t, e]);
	}
	let o = (e) => e.map((e) => [...e]);
	for (let t = 0; t < a.length; t++) {
		let [n, r] = a[t];
		for (let s = t + 1; s < a.length; s++) {
			let [t, c] = a[s], l = o(e), u = l[n], d = l[t];
			[u[r], d[c]] = [d[c], u[r]], i(l);
		}
	}
	for (let [t, n] of a) {
		let r = e[t]?.[n];
		if (r === void 0) continue;
		let a = o(e);
		a[t]?.splice(n, 1);
		let s = a.filter((e) => e.length > 0);
		for (let e = 0; e < s.length; e++) for (let t = 0; t <= (s[e]?.length ?? 0); t++) {
			let n = o(s);
			n[e]?.splice(t, 0, r), i(n);
		}
		for (let e = 0; e <= s.length; e++) {
			let t = o(s);
			t.splice(e, 0, [r]), i(t);
		}
	}
	for (let t = 0; t < e.length - 1; t++) {
		let n = o(e);
		n.splice(t, 2, [...n[t] ?? [], ...n[t + 1] ?? []]), i(n);
	}
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n && n.length >= 2) {
			let r = Math.floor(n.length / 2), a = o(e);
			a.splice(t, 1, n.slice(0, r), n.slice(r)), i(a);
		}
	}
	r.delete(Hu(e));
	let s = [...r.values()].map((e) => ({
		arr: e,
		rk: e.map((e) => e.map((e) => t.get(e) ?? 0))
	}));
	s.sort((e, t) => Uu(e.rk, t.rk));
	let c = s.map((e) => e.arr);
	if (c.length > n) {
		let e = c.length / n, t = [];
		for (let r = 0; r < n; r++) {
			let n = c[Math.floor(r * e)];
			n && t.push(n);
		}
		c = t;
	}
	return c;
}
function Gu(e, t, n) {
	let r = new Map(n.map((e, t) => [e, t])), i = ka(e.doc, e.mainFlow, n, t), a = /* @__PURE__ */ new Map(), o = new Map(n.map((e) => [e, 0])), s = /* @__PURE__ */ new Set();
	for (let e of i) {
		let t = `${e.fromBlock}\0${e.toBlock}`;
		s.has(t) || (s.add(t), oa(a, e.fromBlock, e.toBlock), o.set(e.toBlock, (o.get(e.toBlock) ?? 0) + 1));
	}
	let c = n.filter((e) => (o.get(e) ?? 0) === 0).sort((e, t) => (r.get(e) ?? 0) - (r.get(t) ?? 0)), l = [], u = /* @__PURE__ */ new Set();
	for (; c.length > 0;) {
		let e = c.shift();
		if (e === void 0) break;
		l.push(e), u.add(e);
		for (let t of a.get(e) ?? []) {
			let e = (o.get(t) ?? 0) - 1;
			o.set(t, e), e === 0 && (c.push(t), c.sort((e, t) => (r.get(e) ?? 0) - (r.get(t) ?? 0)));
		}
	}
	for (let e of n) u.has(e) || l.push(e);
	return l;
}
function Ku(e, t) {
	let n = new Map(t.map((e, t) => [e, t])), r = /* @__PURE__ */ new Map();
	for (let n of t) {
		let t = 1e9;
		for (let r of e.subtree.get(n) ?? []) {
			let n = e.nodeFirstStep.get(r);
			n !== void 0 && n < t && (t = n);
		}
		r.set(n, t);
	}
	return [...t].sort((e, t) => (r.get(e) ?? 1e9) - (r.get(t) ?? 1e9) || (n.get(e) ?? 0) - (n.get(t) ?? 0));
}
function qu(e, t, n) {
	let r = new Map(t.map((e, t) => [e, t])), i = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = new Set(e.subtree.get(r) ?? []), a = 0, o = 0;
		for (let r of t) for (let i of e.adjNodes.get(r) ?? []) if (!t.has(i)) {
			let e = n.nodes[i];
			e && (a += e.x + e.width * .5, o++);
		}
		if (o > 0) i.set(r, Y(a / o, 1));
		else {
			let t = e.rect(n, r);
			i.set(r, Y(t.x + t.width * .5, 1));
		}
	}
	return [...t].sort((e, t) => (i.get(e) ?? 0) - (i.get(t) ?? 0) || (r.get(e) ?? 0) - (r.get(t) ?? 0));
}
function Ju(e, t) {
	let n = [];
	for (let r = 0; r < e.length; r += t) n.push(e.slice(r, r + t));
	return n;
}
var Yu = class {
	ctx;
	container;
	hgap;
	vgap;
	maxAllowedFlowRev;
	maxAllowedFlowBend;
	maxAllowedArDist;
	idxOf = /* @__PURE__ */ new Map();
	bw;
	bh;
	px1;
	py1;
	px2;
	py2;
	ox;
	oy;
	reqTwins;
	allTwins;
	localFlowEdges;
	localFlowPairs;
	supportBlocks;
	internalLinks;
	externalLinks;
	wrapPairs;
	reverseH;
	rowsView;
	colsView;
	lastRev = 0;
	lastBend = 0;
	lastAlTw = 0;
	lastManh = 0;
	lastArDist = 1;
	lastSpanW = 0;
	lastSpanH = 0;
	constructor(e, t, n, r, i, a, o, s, c, l) {
		this.ctx = e, this.container = t, this.hgap = i, this.vgap = a, this.maxAllowedFlowRev = s, this.maxAllowedFlowBend = c, this.maxAllowedArDist = Math.max(1.05, l * 1.05);
		let u = r.length;
		this.bw = new Float64Array(u), this.bh = new Float64Array(u), this.px1 = new Float64Array(u), this.py1 = new Float64Array(u), this.px2 = new Float64Array(u), this.py2 = new Float64Array(u);
		for (let t = 0; t < u; t++) {
			let i = r[t];
			this.idxOf.set(i, t);
			let a = e.rect(n, i);
			this.bw[t] = a.width, this.bh[t] = a.height;
		}
		[this.ox, this.oy] = e.containerOrigin(t, n, r), this.rowsView = {
			p1: this.px1,
			p2: this.px2,
			s1: this.py1,
			s2: this.py2,
			bP: this.bw,
			bS: this.bh,
			oP: this.ox,
			oS: this.oy,
			gP: this.hgap,
			gS: this.vgap
		}, this.colsView = {
			p1: this.py1,
			p2: this.py2,
			s1: this.px1,
			s2: this.px2,
			bP: this.bh,
			bS: this.bw,
			oP: this.oy,
			oS: this.ox,
			gP: this.vgap,
			gS: this.hgap
		};
		let d = (e) => {
			let t = [];
			for (let n of e) {
				let e = this.idxOf.get(n.a), r = this.idxOf.get(n.b);
				e !== void 0 && r !== void 0 && t.push([e, r]);
			}
			return t;
		};
		this.reqTwins = d(o), this.allTwins = d(e.twins), this.localFlowEdges = [], this.wrapPairs = e.hasWrapEligible ? Au(e, t) : /* @__PURE__ */ new Set(), this.reverseH = e.hasWrapEligible && t !== null && Pa(n, e.mainFlow.blockEdges, J.blockSepTolPx).has(t);
		let f = new Uint8Array(u), p = Array.from({ length: u }, () => []);
		for (let t of e.mainFlow.blockEdges) {
			let e = this.idxOf.get(t.fromBlock), n = this.idxOf.get(t.toBlock);
			if (e !== void 0 && n !== void 0) {
				let r = t.wrapEligible && t.wrapReturnBlocks?.length ? t.wrapReturnBlocks.map((e) => this.idxOf.get(e)).filter((e) => e !== void 0) : [];
				this.localFlowEdges.push([
					e,
					n,
					r.length > 0 ? r : null
				]), f[e] = 1, f[n] = 1, p[e]?.push(n);
			}
		}
		this.localFlowPairs = [];
		for (let e = 0; e < u; e++) {
			if (f[e] === 0) continue;
			let t = new Uint8Array(u);
			t[e] = 1;
			let n = [...p[e] ?? []];
			for (; n.length > 0;) {
				let r = n.pop();
				if (!t[r]) {
					t[r] = 1, this.localFlowPairs.push([e, r]);
					for (let e of p[r] ?? []) t[e] || n.push(e);
				}
			}
		}
		this.supportBlocks = Int32Array.from(Array.from({ length: u }, (e, t) => t).filter((e) => f[e] === 0));
		let m = /* @__PURE__ */ new Map();
		for (let t = 0; t < u; t++) {
			let i = r[t], a = e.rect(n, i);
			for (let r of e.subtree.get(i) ?? []) {
				let i = e.kind.get(r) === "n" ? n.nodes[r] : void 0;
				i && m.set(r, [
					t,
					i.x + i.width * .5 - a.x,
					i.y + i.height * .5 - a.y
				]);
			}
		}
		this.internalLinks = [], this.externalLinks = [];
		let h = (e, t) => {
			let r = n.nodes[t];
			r && this.externalLinks.push([
				e[0],
				e[1] - (r.x + r.width * .5),
				e[2] - (r.y + r.height * .5)
			]);
		};
		for (let t of e.estEntry.links) {
			let e = m.get(t.from), n = m.get(t.to);
			e && n ? e[0] !== n[0] && this.internalLinks.push([
				e[0],
				n[0],
				e[1] - n[1],
				e[2] - n[2]
			]) : e ? h(e, t.to) : n && h(n, t.from);
		}
	}
	axisView(e) {
		return e ? this.rowsView : this.colsView;
	}
	finishSpanEval(e, t, n, r, i, a) {
		let o = t - n, s = r - i - a;
		this.lastSpanW = e ? o : s, this.lastSpanH = e ? s : o;
		let c = Math.max(1, o), l = Math.max(1, s);
		return this.evalPositions(e ? c : l, e ? l : c);
	}
	evalLocalPermMask(e, t, n, r) {
		let i = e === "rows", { p1: a, p2: o, s1: s, s2: c, bP: l, bS: u, oP: d, oS: f, gP: p, gS: m } = this.axisView(i), h = f, g = d;
		for (let e = 0; e < n;) {
			let i = e + 1;
			for (; i < n && !(r & 1 << i - 1);) i++;
			let f = 0;
			for (let n = e; n < i; n++) f = Math.max(f, u[t[n]] ?? 0);
			let _ = d;
			for (let n = e; n < i; n++) {
				let e = t[n], r = l[e] ?? 0, i = u[e] ?? 0, d = h + Math.floor((f - i) / 2);
				a[e] = _, s[e] = d, o[e] = _ + r, c[e] = d + i, _ += r + p;
			}
			_ - p > g && (g = _ - p), h += f + m, e = i;
		}
		return this.finishSpanEval(i, g, d, h, m, f);
	}
	evalLocal(e, t) {
		let n = e !== "cols", { p1: r, p2: i, s1: a, s2: o, bP: s, bS: c, oP: l, oS: u, gP: d, gS: f } = this.axisView(n), p = e === "rows_wrap" && this.wrapPairs.size > 0 ? Nu(t, (e) => this.bw[this.idxOf.get(e) ?? 0] ?? 0, this.hgap, this.ox, this.wrapPairs) : void 0, m = u, h = l;
		for (let e = 0; e < t.length; e++) {
			let n = t[e], u = 0;
			for (let e of n) u = Math.max(u, c[this.idxOf.get(e) ?? 0] ?? 0);
			let g = p ? p.startX[e] ?? l : l, _ = p ? p.vAlign[e] ?? "center" : "center";
			for (let e of n) {
				let t = this.idxOf.get(e) ?? 0, n = s[t] ?? 0, l = c[t] ?? 0, f = m + Pu(_, u, l);
				r[t] = g, a[t] = f, i[t] = g + n, o[t] = f + l, g += n + d;
			}
			g - d > h && (h = g - d), m += u + f;
		}
		return this.finishSpanEval(n, h, l, m, f, u);
	}
	isPairAligned(e, t, n) {
		let { px1: r, py1: i, px2: a, py2: o } = this;
		return Math.abs((r[e] ?? 0) - (r[t] ?? 0)) <= n && Math.abs((a[e] ?? 0) - (a[t] ?? 0)) <= n || Math.abs((i[e] ?? 0) - (i[t] ?? 0)) <= n && Math.abs((o[e] ?? 0) - (o[t] ?? 0)) <= n;
	}
	dirOf(e, t, n) {
		let r = this.px1[e], i = this.py1[e], a = this.px2[e], o = this.py2[e], s = this.px1[t], c = this.py1[t], l = this.px2[t], u = this.py2[t];
		if (a <= s + n) return 0;
		if (l <= r + n) return 1;
		if (o <= c + n) return 2;
		if (u <= i + n) return 3;
		let d = (s + l) * .5 - (r + a) * .5, f = (c + u) * .5 - (i + o) * .5;
		return f < 0 && Math.abs(f) > Math.abs(d) ? 3 : d < 0 && Math.abs(d) >= Math.abs(f) ? 1 : Math.abs(d) >= Math.abs(f) ? 0 : 2;
	}
	hasLocalLeftReturn(e, t, n) {
		return t ? t.some((t) => this.dirOf(e, t, n) === 1) : !1;
	}
	evalPositions(e, t) {
		let { px1: n, py1: r, px2: i, py2: a } = this, o = ma(e / t, J);
		if (this.container === null && this.ctx.isolatedNodes.size === 0 && o > this.maxAllowedArDist + 1e-9) return !1;
		let s = J.twinAlignTolPx, c = this.reqTwins;
		for (let e = 0; e < c.length; e++) {
			let t = c[e];
			if (!this.isPairAligned(t[0], t[1], s)) return !1;
		}
		let l = J.blockSepTolPx, u = 0, d = 0, f = this.localFlowEdges;
		for (let e = 0; e < f.length; e++) {
			let t = f[e], n = this.dirOf(t[0], t[1], l);
			if (n === 3 || (this.reverseH ? n === 0 : n === 1) ? u++ : n === 2 && !this.hasLocalLeftReturn(t[1], t[2], l) && d++, u > this.maxAllowedFlowRev || this.maxAllowedFlowRev === 0 && d > this.maxAllowedFlowBend) return !1;
		}
		let p = this.supportBlocks, m = this.localFlowPairs;
		for (let e = 0; e < m.length; e++) {
			let t = m[e], o = t[0], s = t[1], c = n[o], d = r[o], f = i[o], h = a[o], g = n[s], _ = r[s], v = i[s], y = a[s];
			for (let e = 0; e < p.length; e++) {
				let t = p[e], o = n[t], s = r[t], m = i[t], b = a[t];
				if ((this.reverseH ? Ia(v, _, y, c, d, h, o, m, s, b, l) : Ia(f, d, h, g, _, y, o, m, s, b, l)) && ++u > this.maxAllowedFlowRev || Ia(h, c, f, _, g, v, s, b, o, m, l) && ++u > this.maxAllowedFlowRev) return !1;
			}
		}
		if (u === this.maxAllowedFlowRev && d > this.maxAllowedFlowBend) return !1;
		let h = 0, g = this.allTwins;
		for (let e = 0; e < g.length; e++) {
			let t = g[e];
			this.isPairAligned(t[0], t[1], s) && h++;
		}
		let _ = 0, v = this.internalLinks;
		for (let e = 0; e < v.length; e++) {
			let t = v[e];
			_ += Math.abs(n[t[0]] - n[t[1]] + t[2]) + Math.abs(r[t[0]] - r[t[1]] + t[3]);
		}
		let y = this.externalLinks;
		for (let e = 0; e < y.length; e++) {
			let t = y[e];
			_ += Math.abs(n[t[0]] + t[1]) + Math.abs(r[t[0]] + t[2]);
		}
		return this.lastRev = u, this.lastBend = d, this.lastAlTw = h, this.lastManh = _, this.lastArDist = o, !0;
	}
}, Xu = [], Zu = [], Qu = [-1, -1];
function $u(e, t, n, r, i, a = !0) {
	let [, o] = ha(t, J);
	if (ma(o, J) > Math.max(1.05, n.curBaseArDist * 1.05) + 1e-9) return [
		!1,
		999,
		999,
		0,
		o,
		Qu
	];
	let [s] = Ca(t, n.likeRepClassMembers ? n.headBaseTwins.filter((e) => !(n.likeRepClassMembers?.has(e.a) && n.likeRepClassMembers?.has(e.b))) : n.headBaseTwins, J.twinAlignTolPx);
	if (!s) return [
		!1,
		999,
		999,
		0,
		o,
		null
	];
	let c = Math.max(n.curBaseFlow[0], n.headFinalFlow[0]), l = Math.max(n.curBaseFlow[1], n.headFinalFlow[1]), [u, d, f, p] = i ? ld(t, r, i, a ? -1 : c) : ud(e, t, r);
	return u > c || u === c && d > l ? [
		!1,
		u,
		d,
		0,
		o,
		a ? [f, p] : null
	] : [
		!0,
		u,
		d,
		Sa(t, e.twins, J.twinAlignTolPx),
		o,
		a ? [f, p] : null
	];
}
function ed(e, t, n = !0) {
	return e.fRev === t.fRev ? e.fBend === t.fBend ? e.alTw === t.alTw ? e.manhR === t.manhR ? n && e.arDistR !== t.arDistR ? e.arDistR - t.arDistR : e.ordOrient === t.ordOrient ? e.rankKey >= 0 && t.rankKey >= 0 ? e.rankKey - t.rankKey : Uu(e.ordRk, t.ordRk) : e.ordOrient - t.ordOrient : e.manhR - t.manhR : t.alTw - e.alTw : e.fBend - t.fBend : e.fRev - t.fRev;
}
function td(e, t, n) {
	let r = n >> 15, i = [[e[n & 7]]];
	for (let a = 0; a < t - 1; a++) {
		let t = e[n >> (a + 1) * 3 & 7];
		r & 1 << a ? i.push([t]) : i[i.length - 1]?.push(t);
	}
	return i;
}
function nd(e, t, n, r, i = -1, a = -1) {
	return {
		orient: t,
		rows: n,
		fRev: e.lastRev,
		fBend: e.lastBend,
		alTw: e.lastAlTw,
		manhR: Y(e.lastManh, 1),
		arDistR: Y(e.lastArDist, 3),
		ordOrient: ku(t),
		ordRk: r,
		spanW: e.lastSpanW,
		spanH: e.lastSpanH,
		pCode: i,
		rankKey: a
	};
}
function rd(e, t) {
	let n = new Uint8Array(e), r = new Int32Array(e), i = (a) => {
		if (a === e) t(r);
		else for (let t = 0; t < e; t++) n[t] || (n[t] = 1, r[a] = t, i(a + 1), n[t] = 0);
	};
	i(0);
}
function id(e, t, n) {
	let { currentBase: r, curBaseFlow: i, headFinalFlow: a, curBaseArDist: o, headBaseTwins: s } = n, c = (e.children.get(t) ?? []).filter((t) => e.hasRect(r, t)), l = c.length, u = e.canonicalBlockOrder(c, r), d = new Map(u.map((e, t) => [e, t])), [f, p] = e.gaps(t, r), m = new Yu(e, t, r, u, f, p, s, Math.max(i[0], a[0]), Math.max(i[1], a[1]), o), h = /* @__PURE__ */ new Set(), g = [], _ = 0, v = (e, t) => {
		let n = `${e}\0${Hu(t)}`;
		h.has(n) || (h.add(n), _++, m.evalLocal(e, t) && g.push(nd(m, e, t.map((e) => [...e]), t.map((e) => e.map((e) => d.get(e) ?? 0)))));
	}, y = new Set(u), b = e.mainFlow.blockEdges.filter((e) => e.scope === t && e.wrapEligible && y.has(e.fromBlock) && y.has(e.toBlock)), x = new Set(b.map((e) => `${e.fromBlock}\0${e.toBlock}`)), S;
	if (l <= 5) {
		let e = 1 << l - 1, t = (e, t) => {
			let n = e[0], r = n;
			for (let i = 0; i < l - 1; i++) {
				let a = e[i + 1], o = t >> i & 1 ^ 1;
				n = n << 4 | o << 3 | a, r |= a << (i + 1) * 3;
			}
			return [n, r | t << 15];
		}, n = (n) => {
			for (let r = 0; r < 2; r++) {
				let i = r === 0 ? "rows" : "cols";
				rd(l, (a) => {
					for (let o = 0; o < e; o++) {
						if (_++, !m.evalLocalPermMask(i, a, l, o)) continue;
						let [e, s] = t(a, o);
						n(i, r, e, s);
					}
				});
			}
		};
		if (x.size === 0) {
			let t = 2 * (l <= 2 ? 2 : l === 3 ? 6 : l === 4 ? 24 : 120) * e, r = new Int16Array(t), i = new Int16Array(t), a = new Int16Array(t), o = new Float64Array(t), s = new Float64Array(t), c = new Uint8Array(t), u = new Int32Array(t), d = new Int32Array(t), f = new Float64Array(t), p = new Float64Array(t), h = 0;
			n((e, t, n, l) => {
				r[h] = m.lastRev, i[h] = m.lastBend, a[h] = m.lastAlTw, o[h] = Y(m.lastManh, 1), s[h] = Y(m.lastArDist, 3), c[h] = t, u[h] = n, d[h] = l, f[h] = m.lastSpanW, p[h] = m.lastSpanH, h++;
			}), S = {
				count: h,
				fRev: r,
				fBend: i,
				alTw: a,
				manhR: o,
				arDistR: s,
				ordOrient: c,
				rankKey: u,
				pCode: d,
				spanW: f,
				spanH: p
			};
		} else n((e, t, n, r) => {
			g.push(nd(m, e, Xu, Zu, r, n));
		}), rd(l, (t) => {
			for (let n = 1; n < e; n++) {
				let e = Vu(u, t, n);
				Mu(e, x) && v("rows_wrap", e);
			}
		});
	} else {
		let n = Gu(e, t, u), i = Ku(e, u), a = qu(e, u, r), o = Math.max(2, Math.ceil(Math.sqrt(l))), s = Math.max(2, Math.floor((l + 1) / 2)), c = [.../* @__PURE__ */ new Set([
			1,
			2,
			3,
			Math.min(4, l),
			o,
			s,
			l
		])].sort((e, t) => e - t);
		for (let t of ["rows", "cols"]) {
			let o = e.extractGrid(u, r, t);
			v(t, o);
			for (let e of c) for (let r of [
				n,
				i,
				a,
				u
			]) v(t, Ju(r, e));
			for (let e of Wu(o, d, 200)) v(t, e);
			for (let [e, n] of Bu(l, t)) {
				if (_++, !m.evalLocalPermMask(t, e, l, n)) continue;
				let r = Vu(u, e, n), i = `${t}\0${Hu(r)}`;
				if (h.has(i)) continue;
				h.add(i);
				let a = [[e[0]]];
				for (let t = 0; t < l - 1; t++) {
					let r = e[t + 1];
					n & 1 << t ? a.push([r]) : a[a.length - 1]?.push(r);
				}
				g.push(nd(m, t, r, a));
			}
		}
		if (b.length > 0) {
			let t = e.extractGrid(u, r, "rows");
			for (let e of b) {
				let { fromBlock: r, toBlock: i } = e, { ancBlocks: a, returnTrack: s } = Fu(e, u, d), c = /* @__PURE__ */ new Set([i, ...s]), l = [], f = -1;
				for (let e of t) {
					let t = e.filter((e) => !c.has(e));
					if (t.length === 0) continue;
					let n = t.indexOf(r);
					n >= 0 && (t.splice(n, 1), t.push(r), f = l.length), l.push(t);
				}
				f >= 0 && (l.splice(f + 1, 0, [...s, i]), Mu(l, x) && v("rows_wrap", l));
				let p = [...n.filter((e) => a.includes(e)), r], m = [...s, i], h = /* @__PURE__ */ new Set([...p, ...m]), g = n.filter((e) => !h.has(e));
				if (g.length === 0) v("rows_wrap", [p, m]);
				else for (let e of [
					Math.max(2, p.length),
					o,
					g.length
				]) {
					let t = Ju(g, e);
					v("rows_wrap", [
						p,
						m,
						...t
					]), v("rows_wrap", [
						...t,
						p,
						m
					]);
				}
			}
		}
	}
	return S || g.sort(ed), {
		container: t,
		nb: l,
		canonBlocks: u,
		canonRank: d,
		hgap: f,
		vgap: p,
		lf: m,
		localValid: g,
		localValidCount: S ? S.count : g.length,
		...S ? { packed: S } : {},
		rawGenerated: _
	};
}
function ad(e, t) {
	let n = +!e.estParetoOk, r = +!t.estParetoOk;
	if (n !== r) return n - r;
	let i = Y(e.estY1, 6), a = Y(t.estY1, 6);
	return i === a ? e.flowReversals === t.flowReversals ? e.flowBends === t.flowBends ? Y(e.estLen, 3) - Y(t.estLen, 3) : e.flowBends - t.flowBends : e.flowReversals - t.flowReversals : i - a;
}
function od(e, t, n, r, i, a = 20) {
	let { currentBase: o, curEst: s, curBaseFlow: c, headFinalFlow: l, headBaseTwins: u } = n, { container: d, nb: f, hgap: p, vgap: m, lf: h, canonRank: g } = t, _ = s.estY1, v = (n, r) => {
		let i = n.length > 0 ? Math.min(...n.map((e) => e.estY1)) : _, a = n.filter((e) => e.estParetoOk), o = a.length > 0 ? Math.min(...a.map((e) => e.estY1)) : null;
		return {
			container: d,
			depth: e.depth(d),
			nBlocks: f,
			currentEstY1: _,
			bestEstY1: i,
			bestParetoEstY1: o,
			predGain: Math.max(0, _ - i),
			predParetoGain: o === null ? 0 : Math.max(0, _ - o),
			hasParetoMarginCand: n.some((e) => e.estParetoOk && e.estBeatsMargin),
			estEvaluated: r,
			localValidCount: t.localValidCount,
			rawGenerated: t.rawGenerated,
			shortlist: n
		};
	};
	if (r <= 0 || t.localValidCount === 0) return v([], 0);
	let y = s.estCross, b = s.estBends, x = s.estLen, S = Du(o, e.sortedGroupIds, e.sortedNodeIds), C = d ?? "top", w = /* @__PURE__ */ new Set([S]), T = [], E = 0, D = 0, O = [], k = (() => {
		if (d === null || p < 0 || m < 0) return !1;
		let n = e.subtreeSets.get(d);
		if (!n) return !1;
		for (let t of e.mounted) if (n.has(t)) return !1;
		let [r, i, a, s] = e.paddings(d, o);
		if (r < 0 || i < 0 || a < 0 || s < 0) return !1;
		for (let n of e.levelTargetsInside(d)) {
			let r = -1;
			for (let i = 0; i < f; i++) if (e.subtreeSets.get(t.canonBlocks[i])?.has(n)) {
				r = i;
				break;
			}
			if (r < 0) return !1;
			O.includes(r) || O.push(r);
		}
		return !0;
	})(), A = (() => {
		if (!k || d === null) return !1;
		let t = e.subtreeSets.get(d);
		if (!t) return !1;
		for (let e of u) if (t.has(e.a) || t.has(e.b)) return !1;
		return !0;
	})(), j = d === null && e.mounted.size === 0 && f === (e.children.get(null)?.length ?? 0), M = Math.max(1.05, n.curBaseArDist * 1.05) + 1e-9, N = Math.max(c[0], l[0]), P = Math.max(c[1], l[1]), F = /* @__PURE__ */ new Map(), I = (e, t, n) => {
		let r = h.bh, i = new Float64Array(f);
		if (t >= 0) {
			let n = t >> 15;
			if (e === "rows") {
				let e = 0;
				for (let a = 0; a < f;) {
					let o = a + 1;
					for (; o < f && !(n & 1 << o - 1);) o++;
					let s = 0;
					for (let e = a; e < o; e++) {
						let n = r[t >> e * 3 & 7];
						n > s && (s = n);
					}
					for (let n = a; n < o; n++) {
						let a = t >> n * 3 & 7;
						i[a] = e + Math.floor((s - r[a]) / 2);
					}
					e += s + m, a = o;
				}
			} else for (let e = 0; e < f;) {
				let a = e + 1;
				for (; a < f && !(n & 1 << a - 1);) a++;
				let o = 0;
				for (let n = e; n < a; n++) {
					let e = t >> n * 3 & 7;
					i[e] = o, o += r[e] + m;
				}
				e = a;
			}
		} else if (e === "rows") {
			let e = 0;
			for (let t = 0; t < n.length; t++) {
				let a = n[t], o = 0;
				for (let e = 0; e < a.length; e++) {
					let t = r[g.get(a[e]) ?? 0];
					t > o && (o = t);
				}
				for (let t = 0; t < a.length; t++) {
					let n = g.get(a[t]) ?? 0;
					i[n] = e + Math.floor((o - r[n]) / 2);
				}
				e += o + m;
			}
		} else for (let e = 0; e < n.length; e++) {
			let t = n[e], a = 0;
			for (let e = 0; e < t.length; e++) {
				let n = g.get(t[e]) ?? 0;
				i[n] = a, a += r[n] + m;
			}
		}
		let a = "";
		for (let e = 0; e < O.length; e++) a += `|${i[O[e]]}`;
		return a;
	}, L = (() => {
		if (e.hasWrapEligible) return;
		let t = /* @__PURE__ */ new Set([
			null,
			d,
			...d === null ? [] : e.ancestors(d)
		]), n = /* @__PURE__ */ new Set();
		for (let e of t) n.add(e ?? "(top)");
		let r = J.blockSepTolPx, i = 0, a = 0, s = [];
		for (let n of e.mainFlow.blockEdges) if (t.has(n.scope)) s.push(n);
		else {
			let e = ja(o, n.fromBlock, n.toBlock, r);
			e === "UP" || e === "LEFT" ? i++ : e === "DOWN" && a++;
		}
		let c = [];
		for (let t of e.wedgingScopes) n.has(t.scopeName) ? c.push(t) : i += Va(o, t, r, !1);
		return {
			fixedRev: i,
			fixedBend: a,
			affEdges: s,
			affWedging: c
		};
	})(), R = (r, i, a, s, c, l, u, g) => {
		if (j && r !== "rows_wrap" && ma(Math.max(1, s) / Math.max(1, c), J) > M) return;
		let v = k && r !== "rows_wrap", S = v ? O.length === 0 ? `${s}x${c}` : `${s}x${c}${I(r, l, u)}` : "";
		if (v && F.has(S)) {
			let e = F.get(S);
			if (e === Qu) return;
			if (e === null) {
				if (A) return;
			} else if (e !== void 0) {
				let t = e[0] + i, n = e[1] + a;
				if (t > N || t === N && n > P) return;
			}
		}
		let R = l >= 0 ? td(t.canonBlocks, f, l) : u, z = e.buildArrangement(d, o, R, r, p, m, h.ox, h.oy);
		if (!e.fastCheckScopes(d, z)) {
			v && F.set(S, Qu);
			return;
		}
		let [B, V, ee, te, H, ne] = $u(e, z, n, d, r === "rows_wrap" ? void 0 : L, v);
		if (v && (!F.has(S) || F.get(S) === null && ne !== null) && F.set(S, ne), !B) return;
		let re = Du(z, e.sortedGroupIds, e.sortedNodeIds);
		if (w.has(re)) return;
		w.add(re), D++;
		let U = `${C}:${r}:${String(D).padStart(5, "0")}`, ie = si(z, e.estStruct);
		E++;
		let ae = ie.estCross <= y && ie.estBends <= b && ie.estLen <= x + 1e-6, oe = ie.estY1 < _ - J.margin - 1e-12, se = {
			cid: U,
			container: d,
			orient: r,
			rows: R,
			desc: "",
			layout: z,
			lhash: re,
			estY1: ie.estY1,
			estCross: ie.estCross,
			estBends: ie.estBends,
			estLen: ie.estLen,
			estParetoOk: ae,
			estBeatsMargin: oe,
			flowReversals: V,
			flowBends: ee,
			alignedTwins: te,
			aspect: H
		};
		T.push(se), g.push(se);
	}, z = (e, t) => {
		if (t <= 0 || e.length === 0) return [];
		let n = [];
		for (let r of e) {
			if (n.length >= t) break;
			R(r.orient, r.fRev, r.fBend, r.spanW, r.spanH, r.pCode, r.rows, n);
		}
		return n;
	}, B = (e, t) => {
		let n = e.count;
		if (t <= 0 || n === 0) return;
		let { fRev: r, fBend: i, alTw: a, manhR: o, arDistR: s, ordOrient: c, rankKey: l, pCode: u, spanW: d, spanH: f } = e, p = (e, t) => {
			let n = r[e] - r[t];
			if (n !== 0 || (n = i[e] - i[t], n !== 0) || (n = a[t] - a[e], n !== 0)) return n < 0;
			let u = o[e] - o[t];
			if (u !== 0) return u < 0;
			let d = s[e] - s[t];
			return d === 0 ? (n = c[e] - c[t], n === 0 ? l[e] < l[t] : n < 0) : d < 0;
		}, m = new Int32Array(n);
		for (let e = 0; e < n; e++) m[e] = e;
		let h = (e, t) => {
			let n = e, r = m[n];
			for (;;) {
				let e = (n << 1) + 1;
				if (e >= t) break;
				e + 1 < t && p(m[e + 1], m[e]) && e++;
				let i = m[e];
				if (!p(i, r)) break;
				m[n] = i, n = e;
			}
			m[n] = r;
		};
		for (let e = (n >> 1) - 1; e >= 0; e--) h(e, n);
		let g = [], _ = n;
		for (; _ > 0 && g.length < t;) {
			let e = m[0];
			_--, _ > 0 && (m[0] = m[_], h(0, _)), R(c[e] === 0 ? "rows" : "cols", r[e], i[e], d[e], f[e], u[e], Xu, g);
		}
	};
	if (r > 0) {
		if (t.packed) B(t.packed, r);
		else if (f <= 5) z(t.localValid, r);
		else {
			let e = Math.round(r * i.localSearchFrac), n = Math.max(1, r - e), a = t.localValid.filter((e) => e.orient === "rows" || e.orient === "rows_wrap"), o = t.localValid.filter((e) => e.orient === "cols"), s = Math.floor(n / 2), c = n - s, l = [...a.slice(0, s), ...o.slice(0, c)];
			if (l.length < n) {
				let e = n - l.length, t = [...a.slice(s, s + e), ...o.slice(c, c + e)];
				l.push(...t.slice(0, e));
			}
			let u = z(l, n), d = r - E;
			if (d > 0 && u.length > 0) {
				let e = [];
				for (let t of [
					"rows",
					"cols",
					"rows_wrap"
				]) {
					let n = u.filter((e) => e.orient === t).sort(ad)[0];
					n && e.push([t, n]);
				}
				let t = Math.max(1, e.length), n = Math.max(1, Math.floor(d / t));
				for (let [t, i] of e) {
					let e = i, a = 0, o = Math.max(4, Math.floor(n / 3));
					for (let i = 0; i < 3; i++) {
						let i = Math.min(n - a, r - E);
						if (i <= 0) break;
						let s = Wu(e.rows, g, f <= 8 ? 120 : 80), c = [];
						for (let e of s) h.evalLocal(t, e) && c.push(nd(h, t, e, e.map((e) => e.map((e) => g.get(e) ?? 0))));
						c.sort((e, t) => ed(e, t, !1));
						let l = z(c, Math.min(o, i));
						a += l.length;
						let u;
						for (let t of l) ad(t, e) < 0 && (!u || ad(t, u) < 0) && (u = t);
						if (!u) break;
						e = u;
					}
				}
			}
		}
	}
	if (T.length === 0) return v([], E);
	let V = (e) => {
		if (e.length === 0) return [];
		let t = new Map(e.map((e) => [e.cid, e])), n = ci(e.map((e) => ({
			key: e.cid,
			estY1: e.estY1,
			twins: e.alignedTwins,
			estLen: e.estLen
		})), _, J.margin), r = Math.min(...e.map((e) => e.estY1)), i = n.map((e) => t.get(e)).filter((e) => e !== void 0 && e.estY1 <= r + J.margin + 1e-9).sort((e, t) => e.flowReversals - t.flowReversals || e.flowBends - t.flowBends || t.alignedTwins - e.alignedTwins || Y(e.estLen, 4) - Y(t.estLen, 4) || Y(e.estY1, 6) - Y(t.estY1, 6)), a = new Set(i.map((e) => e.cid)), o = [], s = /* @__PURE__ */ new Set(), c = (e) => {
			if (e === void 0 || s.has(e)) return;
			let n = t.get(e);
			n && (s.add(e), o.push(n));
		};
		c(i[0]?.cid), c(n[0]);
		for (let e of i) c(e.cid);
		for (let e of n) a.has(e) || c(e);
		return o;
	}, ee = T.filter((e) => e.estParetoOk && e.estY1 < _ - 1e-6), te = T.filter((e) => !(e.estParetoOk && e.estY1 < _ - 1e-6)), H = [];
	for (let t of [...V(ee), ...V(te)]) if (e.fullCheckPreFinish(t.layout) && (H.push(t), H.length >= a)) break;
	return v(H, E);
}
function sd(e, t, n, r) {
	let i = new Map(t.map((e) => [e, 0]));
	if (t.length === 0 || r <= 0) return i;
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = n.get(r), i = t?.localValidCount ?? 0;
		if (!t || i === 0) a.set(r, 0), o.set(r, 0);
		else {
			let n = t.nb <= 5 ? i : Math.min(500, Math.max(i, 120));
			a.set(r, n);
			let s = Math.max(1, e.containerLinkTouch.get(r) ?? 1);
			o.set(r, s * Math.sqrt(Math.min(n, 200)));
		}
	}
	let s = t.filter((e) => (a.get(e) ?? 0) > 0);
	if (s.length === 0) return i;
	let c = r;
	for (; c > 0 && s.length > 0;) {
		let e = 0;
		for (let t of s) e += o.get(t) ?? 0;
		if (e <= 0) break;
		let t = !1, n = [];
		for (let r of s) {
			let s = Math.max(1, Math.floor(c * ((o.get(r) ?? 0) / e))), l = (a.get(r) ?? 0) - (i.get(r) ?? 0), u = Math.min(l, s, c);
			u > 0 && (i.set(r, (i.get(r) ?? 0) + u), c -= u, t = !0), (i.get(r) ?? 0) < (a.get(r) ?? 0) && n.push(r);
		}
		if (!t) {
			let e = [...n].sort((e, t) => Y(o.get(t) ?? 0, 4) - Y(o.get(e) ?? 0, 4));
			for (let t of e) {
				if (c <= 0) break;
				i.set(t, (i.get(t) ?? 0) + 1), c--;
			}
			break;
		}
		s = n;
	}
	return i;
}
function cd(e, t, n) {
	return {
		id: e,
		layout: t.layout,
		crossings: t.measure.crossings,
		railBends: t.measure.railBends,
		railLen: t.measure.railLen,
		railLeft: t.measure.railLeft,
		...n === void 0 ? {} : { desc: n }
	};
}
function ld(e, t, n, r) {
	let i = J.blockSepTolPx, a = n.fixedRev, o = n.fixedBend, s = n.fixedRev, c = n.fixedBend, l = n.affEdges;
	for (let n = 0; n < l.length; n++) {
		let u = l[n], d = ja(e, u.fromBlock, u.toBlock, i), f = u.scope !== t;
		if (d === "UP" || d === "LEFT") {
			if (a++, f && s++, r >= 0 && a > r) return [
				a,
				o,
				s,
				c
			];
		} else d === "DOWN" && (o++, f && c++);
	}
	let u = t ?? "(top)", d = n.affWedging;
	for (let t = 0; t < d.length; t++) {
		let n = d[t], l = Va(e, n, i, !1);
		if (l > 0 && (a += l, n.scopeName !== u && (s += l), r >= 0 && a > r)) return [
			a,
			o,
			s,
			c
		];
	}
	return [
		a,
		o,
		s,
		c
	];
}
function ud(e, t, n) {
	let r = e.mainFlow.blockEdges, i = J.blockSepTolPx, a = e.hasWrapEligible ? Pa(t, r, i) : void 0, o = 0, s = 0, c = 0, l = 0;
	for (let e = 0; e < r.length; e++) {
		let u = r[e], d = ja(t, u.fromBlock, u.toBlock, i), f = u.scope !== n, p = u.scope !== null && (a?.has(u.scope) ?? !1);
		d === "UP" || (p ? d === "RIGHT" : d === "LEFT") ? (o++, f && c++) : d === "DOWN" && !Na(t, u, i) && (s++, f && l++);
	}
	let u = n ?? "(top)";
	for (let n = 0; n < e.wedgingScopes.length; n++) {
		let r = e.wedgingScopes[n];
		if (!r) continue;
		let s = Va(t, r, i, a?.has(r.scopeName) ?? !1);
		s > 0 && (o += s, r.scopeName !== u && (c += s));
	}
	return [
		o,
		s,
		c,
		l
	];
}
function dd(e, t) {
	let [n, r] = ud(e, t, null);
	return [n, r];
}
function fd(e, t, n) {
	let r = (e, t) => {
		let n = {};
		for (let [r, i] of Object.entries(e)) t.has(r) || (n[r] = { ...i });
		return n;
	};
	return {
		nodes: r(e.nodes, t),
		groups: r(e.groups, n)
	};
}
function pd(e) {
	let t = (e) => ({
		allIsolated: e,
		isoNodes: /* @__PURE__ */ new Set(),
		isoGroups: /* @__PURE__ */ new Set()
	}), n = new Map(e.groups.map((e) => [e.id, e.parentId])), r = new Map(e.nodes.map((e) => [e.id, e.parentId])), i = (e) => {
		let t = e, i = r.has(e) ? r.get(e) : n.get(e);
		for (; i !== void 0;) t = i, i = n.get(t);
		return t;
	}, a = e.groups.filter((e) => e.parentId === void 0).map((e) => e.id), o = [...a, ...e.nodes.filter((e) => e.parentId === void 0).map((e) => e.id)];
	if (o.length <= 1) return t(!1);
	let s = /* @__PURE__ */ new Set();
	for (let t of e.steps) for (let e of [t.animations, t.statics]) for (let t of e) {
		if (t.from === t.to) continue;
		let e = i(t.from), n = i(t.to);
		e !== n && (s.add(e), s.add(n));
	}
	if (a.length === 1 && a[0] !== void 0 && s.add(a[0]), s.size === 0) return t(!0);
	let c = new Set(o.filter((e) => !s.has(e)));
	return c.size === 0 ? t(!1) : {
		allIsolated: !1,
		isoGroups: new Set(e.groups.filter((e) => c.has(i(e.id))).map((e) => e.id)),
		isoNodes: new Set(e.nodes.filter((e) => c.has(i(e.id))).map((e) => e.id))
	};
}
function md(e, t, n, r, i, a, o = hu, s) {
	if (e.groups.length <= 1) return r;
	let { allIsolated: c, isoNodes: l, isoGroups: u } = pd(e);
	if (c) return r;
	let d = (e, t, n, r) => hd(e, t, n, r, (t) => i(e, t), a, o, s);
	if (l.size === 0 && u.size === 0) return d(e, t, n, r);
	let f = /* @__PURE__ */ new Set([...l, ...u]), p = {
		title: e.title,
		groups: e.groups.filter((e) => !u.has(e.id)),
		nodes: e.nodes.filter((e) => !l.has(e.id)),
		steps: e.steps.map((e) => ({
			...e,
			focus: e.focus.filter((e) => !f.has(e)),
			states: e.states.filter((e) => !f.has(e.target)),
			animations: e.animations.filter((e) => !f.has(e.from) && !f.has(e.to)),
			statics: e.statics.filter((e) => !f.has(e.from) && !f.has(e.to))
		}))
	}, m = fd(r, l, u), h = d(p, fd(t, l, u), fd(n, l, u), m);
	if (h === m) return r;
	let g = X(h), _ = Cu(m), v = Cu(h), y = Infinity;
	for (let [e, t] of [[l, r.nodes], [u, r.groups]]) for (let n of e) {
		let e = t[n];
		e && e.y < y && (y = e.y);
	}
	let b = Number.isFinite(v) && Number.isFinite(_) ? v - _ : 0, x = Number.isFinite(v) && Number.isFinite(y) ? v + vu - y : 0, S = Math.max(0, b, x);
	for (let [e, t, n] of [[
		l,
		r.nodes,
		g.nodes
	], [
		u,
		r.groups,
		g.groups
	]]) for (let r of e) {
		let e = t[r];
		e && (n[r] = {
			...e,
			y: e.y + S
		});
	}
	return g;
}
function hd(e, t, n, r, i, a, o, s) {
	if (e.groups.length <= 1) return r;
	let c = new Iu(e, t, n), l = Go(e) ? rs(e) : null, u = l ? c.eligibleContainers().filter((e) => e === null || !l.nonRepLocked.has(e)) : c.eligibleContainers();
	if (s && (u = u.filter((e) => e !== null && s.has(e))), u.length === 0) return r;
	let { nEstCap: d, bWhole: f } = xu(li(c.estStruct), o);
	if (f <= 0 || d <= 0) return r;
	let p = dd(c, r), m = c.twins.filter((e) => xa(c.headBase, e.a, e.b, J.twinAlignTolPx)), h = X(c.headBase), g = Du(h, c.sortedGroupIds, c.sortedNodeIds), _ = si(h, c.estStruct), v = 1, y = Math.max(0, d - 1), b = dd(c, h), x = ma(pa(h), J), S = (e) => {
		let t = e == null ? void 0 : l?.repContainerToClass.get(e);
		return {
			currentBase: h,
			curEst: _,
			curBaseFlow: b,
			headFinalFlow: p,
			curBaseArDist: x,
			headBaseTwins: m,
			...t ? { likeRepClassMembers: new Set(t.members) } : {}
		};
	}, C = (e) => id(c, e, S(e)), w = (t, n) => {
		let r = od(c, t, S(t.container), n, o);
		v += r.estEvaluated;
		let i = t.container === null ? void 0 : l?.repContainerToClass.get(t.container);
		if (!i || t.container === null || r.shortlist.length === 0) return r;
		let a = Math.min(16, r.shortlist.length), s = [];
		for (let n = 0; n < a; n++) {
			let a = r.shortlist[n], o = as(e, a.layout, t.container, i, h);
			if (!o) continue;
			let l = si(o, c.estStruct), u = l.estCross <= _.estCross && l.estBends <= _.estBends + J.maxBendsIncrease && l.estLen <= _.estLen * J.maxRailLenRatio + 1e-9;
			s.push({
				...a,
				layout: o,
				lhash: Du(o, c.sortedGroupIds, c.sortedNodeIds),
				estY1: l.estY1,
				estCross: l.estCross,
				estBends: l.estBends,
				estLen: l.estLen,
				estParetoOk: u
			});
		}
		s.sort((e, t) => e.estY1 - t.estY1 || e.estLen - t.estLen);
		let u = s.length > 0 ? Math.min(...s.map((e) => e.estY1)) : r.currentEstY1, d = s.filter((e) => e.estParetoOk), f = d.length > 0 ? Math.min(...d.map((e) => e.estY1)) : r.currentEstY1, p = Math.max(0, r.currentEstY1 - u), m = Math.max(0, r.currentEstY1 - f);
		return {
			...r,
			shortlist: s,
			predGain: p,
			predParetoGain: m,
			hasParetoMarginCand: m >= J.margin - 1e-9
		};
	}, T = (e, t) => {
		let n = new Map(e.map((e) => [e, C(e)])), r = sd(c, e, n, t), i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = n.get(t);
			e && i.set(t, w(e, r.get(t) ?? 0));
		}
		return i;
	}, E = 0;
	for (let e of u) E = Math.max(E, c.depth(e));
	let D = f >= 2 && E >= 1 ? Math.round(y * .8) : y, O = T(u, D), k = (e) => (t) => {
		let n = e.get(t);
		return n !== void 0 && n.shortlist.length > 0 && n.predGain >= o.minPredGain - 1e-9;
	}, A = u.filter(k(O));
	if (A.length === 0) return r;
	let j, M = [], N, P, F, I, L = /* @__PURE__ */ new Map(), R = /* @__PURE__ */ new Set(), z = 0, B = (t, n) => Ja(e, t.id, t.layout, t.crossings, t.railBends, t.railLen, {
		railLeft: t.railLeft ?? 0,
		twins: c.twins,
		headAlignedTwins: M,
		mainFlowBlockEdges: c.mainFlow.blockEdges,
		...n ? { headEval: n } : {},
		...t.desc === void 0 ? {} : { desc: t.desc },
		cfg: J
	}), V = () => {
		if (j) return;
		j = {
			layout: r,
			measure: a(e, r)
		}, L.set(g, j);
		let t = cd("head-engine", j, "HEAD");
		M = c.twins.filter((e) => xa(r, e.a, e.b, J.twinAlignTolPx)), N = B(cd("head-engine", j)), P = j, F = t, I = N;
	}, ee = (e, t, n, r) => void 0, te = (e, t, n, r, i) => ee(e, t, n, {
		routedNow: 0,
		testedCandidates: 0,
		accepted: !1,
		reason: r,
		selectedCid: i
	}), H = (t, n, r, s) => {
		let u = n !== null && !(c.children.get(n) ?? []).some((e) => c.kind.get(e) === "g"), d = new Set(R);
		if (l) for (let e of l.allLocked) d.add(e);
		u && n !== null && d.add(n);
		let f = (e) => d.size === 0 ? e : `${e}|${[...d].sort().join(",")}`, p = [], m = [];
		for (let e of r.shortlist) if (!(e.estY1 > r.currentEstY1 - o.minPredGain + 1e-9)) {
			if (p.length >= s) break;
			p.push(e), L.has(f(e.lhash)) || m.push(e);
		}
		if (p.length === 0) return te(t, n, r, "skip_below_min_pred_gain", F?.id ?? "head-engine"), !1;
		if (V(), !F || !I || !N) return !1;
		for (let t of m) {
			let r = f(t.lhash);
			if (L.has(r)) continue;
			let o = au(e, X(t.layout), d, c.getUndirectedAdj());
			if (n !== null) {
				let t = l?.repContainerToClass.get(n);
				if (t) {
					let r = as(e, o, n, t, h);
					if (!r) continue;
					o = r;
				} else for (let t of c.twins) {
					if (t.a !== n && t.b !== n) continue;
					let r = tc(e, o, n, t.a === n ? t.b : t.a, !1);
					r && (o = r);
				}
			}
			let s = i(o);
			L.set(r, {
				layout: s,
				measure: a(e, s),
				baseLayout: o
			}), z++;
		}
		let _ = [F], v = /* @__PURE__ */ new Map();
		for (let e of p) {
			let t = L.get(f(e.lhash));
			t && (e.desc ||= c.describe(e.rows, e.orient), _.push(cd(e.cid, t, e.desc)), v.set(e.cid, e));
		}
		let y = Za(e, _, F, {
			twins: c.twins,
			mainFlow: c.mainFlow,
			cfg: J
		}), b = !1, x, S, C;
		if (y.changedFromHead) {
			let e = v.get(y.selectedId), t = e ? L.get(f(e.lhash)) : void 0;
			if (e && t) {
				let r = cd(e.cid, t, e.desc), i = B({
					...r,
					crossings: y.selected.crossings,
					railBends: y.selected.railBends,
					railLen: y.selected.railLen,
					railLeft: y.selected.railLeft
				}, N);
				i.paretoOk && i.y1 < N.y1 - J.margin - 1e-12 && (x = Y(i.y1 - I.y1, 4), S = Y(i.y1 - N.y1, 4), C = e.desc, u && n !== null && R.add(n), h = X(t.baseLayout ?? e.layout), g = Du(h, c.sortedGroupIds, c.sortedNodeIds), P = t, F = r, I = i, b = !0);
			}
		}
		return m.length, p.length, b ? y.reason : `${y.reason}`, b ? y.selectedId : F.id, y.decidedBy, y.remainingInMargin, {
			...C === void 0 ? {} : { winnerDesc: C },
			...x === void 0 ? {} : { deltaY1Step: x },
			...S === void 0 ? {} : { deltaY1VsHead: S }
		}, b;
	}, ne = (e) => (t, n) => {
		let r = e.get(t), i = e.get(n);
		if (!r || !i) return 0;
		let a = r.shortlist[0], s = i.shortlist[0], c = +(r.predParetoGain >= o.minPredGain - 1e-9), l = +(i.predParetoGain >= o.minPredGain - 1e-9);
		return +!!i.hasParetoMarginCand - !!r.hasParetoMarginCand || l - c || Y(l ? i.predParetoGain : i.predGain, 6) - Y(c ? r.predParetoGain : r.predGain, 6) || r.depth - i.depth || (a?.flowReversals ?? 0) - (s?.flowReversals ?? 0) || (a?.flowBends ?? 0) - (s?.flowBends ?? 0) || Y(a?.estLen ?? 0, 3) - Y(s?.estLen ?? 0, 3);
	}, re = ne(O), U = /* @__PURE__ */ new Set(), ie = new Set(u);
	if (f === 1) {
		let e = [...A].sort(re)[0], t = e === void 0 ? void 0 : O.get(e);
		e !== void 0 && t && (t.hasParetoMarginCand ? H("pass1_tight_b1", e, t, 1) : te("pass1_tight_b1", e, t, "skip_no_pareto_margin_b1", "head-engine"));
	} else {
		let e = +(f >= 3 && E >= 1), t = f - e, n = [...A.length > t ? [...A].sort(re).slice(0, t) : [...A]].sort((e, t) => {
			let n = O.get(e), r = O.get(t);
			return !n || !r ? 0 : n.depth - r.depth || +!!r.hasParetoMarginCand - !!n.hasParetoMarginCand || Y(r.predParetoGain || r.predGain, 6) - Y(n.predParetoGain || n.predGain, 6);
		}), r = new Map(n.map((e) => [e, 1])), i = t - n.length;
		if (i > 0) {
			let e = n.map((e) => {
				let t = O.get(e);
				return t ? Math.max(t.predParetoGain > 0 ? t.predParetoGain : t.predGain, .01) : .01;
			}), a = e.reduce((e, t) => e + t, 0);
			for (let t = 0; t < n.length; t++) {
				let s = n[t];
				if (s === void 0) continue;
				let c = Math.min(o.maxRoutesCap, O.get(s)?.shortlist.length ?? 0);
				r.set(s, Math.min(c, (r.get(s) ?? 1) + Math.floor(i * ((e[t] ?? .01) / a))));
			}
			let s = t - [...r.values()].reduce((e, t) => e + t, 0);
			for (let e of [...n].sort(re)) {
				if (s <= 0) break;
				let t = Math.min(o.maxRoutesCap, O.get(e)?.shortlist.length ?? 0), n = r.get(e) ?? 1, i = Math.min(Math.max(0, t - n), s);
				i > 0 && (r.set(e, n + i), s -= i);
			}
		}
		let a = () => {
			_ = si(h, c.estStruct), v++, b = dd(c, h), x = ma(pa(h), J);
		}, s = (e, t) => {
			if (!(d - v <= 1)) return a(), w(C(e), Math.max(1, Math.floor((d - v) / t)));
		}, l = (e, t, n, r, i, a, c, l) => {
			let u = !1;
			for (let d = 0; d < t.length; d++) {
				let p = t[d];
				if (p === void 0) continue;
				let m = f - z - a();
				if (m <= 0) break;
				let h = t.length - d, g = u ? s(p, Math.max(1, h + i())) : n.get(p);
				if (g) c && g.predGain < o.minPredGain - 1e-9 || H(e, p, g, r(p, m, h)) && (u = !0, l?.(p, d));
				else if (u) break;
			}
		};
		if (l("pass1_topdown", n, O, (e, t) => Math.min(r.get(e) ?? 1, t, o.maxRoutesCap), () => +(U.size > 0), () => U.size > 0 ? e : 0, !1, (e, t) => {
			if (U.delete(e), e !== null) {
				for (let t of c.ancestors(e)) ie.has(t) && U.add(t);
				ie.has(null) && U.add(null);
			}
			let r = new Set(n.slice(t + 1));
			for (let t of u) t !== null && t !== e && !r.has(t) && (e === null || c.ancSets.get(t)?.has(e)) && U.add(t);
		}), U.size > 0 && f - z > 0 && d - v > 1) {
			let e = u.filter((e) => U.has(e));
			a();
			let t = T(e, Math.max(0, d - v));
			l("pass2_cascade", e.filter(k(t)).sort(ne(t)), t, (e, t, n) => Math.min(o.maxRoutesCap, Math.max(1, Math.floor(t / n))), () => 0, () => 0, !0);
		}
	}
	if (P && N && I) {
		if (qa(I, N, J)) return P.measure.pin?.(), P.layout;
		j?.measure.pin?.();
	}
	return r;
}
// src/layout/externalActorAlign.ts
function gd(e, t) {
	let n = e.x + e.width / 2, r = e.y + 50, i = 0;
	for (let e of t) i += Math.abs(n - (e.x + e.width / 2)) + Math.abs(r - (e.y + 50));
	return i;
}
function _d(e, t) {
	if (e.groups.length < 2) return t;
	let n = new Map(e.groups.map((e) => [e.id, e])), r = e.groups.filter((e) => e.parentId === void 0 && t.groups[e.id] !== void 0).map((e) => e.id), i = e.nodes.filter((e) => e.parentId === void 0 && e.mount !== "border" && t.nodes[e.id] !== void 0).map((e) => e.id);
	if (r.length < 2 || i.length === 0) return t;
	let a = /* @__PURE__ */ new Map();
	for (let t of e.nodes) {
		let e = t.parentId, r = null;
		for (; e !== void 0;) r = e, e = n.get(e)?.parentId;
		a.set(t.id, r);
	}
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), u = (e, t, n) => {
		e !== t && (aa(s, t, e), n ? (aa(s, e, t), l.add(e < t ? `${e}\0${t}` : `${t}\0${e}`)) : c.add(`${e}\0${t}`));
	};
	for (let t of e.steps) {
		for (let e of t.animations) e.from !== e.to && (aa(o, e.from, e.to), aa(o, e.to, e.from), u(e.from, e.to, e.direction === "bidirectional"));
		for (let e of t.statics) e.from !== e.to && (aa(o, e.from, e.to), aa(o, e.to, e.from), u(e.from, e.to, e.direction === "bidirectional"));
	}
	let d = (e, t) => {
		for (let n of o.get(e) ?? []) {
			if (n === t) continue;
			let r = e < n ? `${e}\0${n}` : `${n}\0${e}`;
			if (!l.has(r) && c.has(`${e}\0${n}`) && !c.has(`${n}\0${e}`)) return !0;
		}
		return !1;
	}, f = J.blockSepTolPx, p = oo(e), m = [];
	for (let e of i) {
		let n = o.get(e);
		if (!n || n.size === 0) continue;
		let i = [...n], c = new Set(i.map((e) => a.get(e) ?? null));
		if (c.size !== 1 || c.has(null)) continue;
		let l = [...c][0], u = t.groups[l];
		if (!u || !r.some((e) => e !== l && t.groups[e] && K(t.groups[e]) <= u.x + f)) continue;
		let h = p.zoneStage.get(l) ?? 0, g = (s.get(e)?.size ?? 0) > 0, _ = !1;
		if (i.length === 1) {
			let n = i[0], r = t.nodes[n];
			r && (_ = r.x - u.x > K(u) - K(r) + f || !d(n, e));
		}
		(h >= 2 || g || _) && m.push({
			id: e,
			topG: l,
			peers: i
		});
	}
	if (m.length === 0) return t;
	m.sort((e, n) => {
		let r = t.nodes[e.id], i = t.nodes[n.id];
		return r.y - i.y || r.x - i.x;
	});
	let h = Ti(e), g = Da(e).blockEdges, _ = W.width - W.height, v = W.width * 2, y = null;
	for (let n of m) {
		let a = y ?? t, o = a.nodes[n.id], s = a.groups[n.topG], c = n.peers.map((e) => a.nodes[e]).filter((e) => e !== void 0);
		if (c.length === 0) continue;
		let l = gd(o, c), u = Math.round(c.reduce((e, t) => e + t.x, 0) / c.length), d = Math.round(c.reduce((e, t) => e + t.y, 0) / c.length), p = Math.round(K(s) + 60), m = Math.round(s.y - 60 - o.height), b = Math.round(q(s) + 60), x = [], S = /* @__PURE__ */ new Set(), C = (e, t, n) => {
			if (e < 0 || t < 0) return;
			let r = `${e},${t},${n}`;
			S.has(r) || (S.add(r), x.push({
				x: e,
				y: t,
				side: n
			}));
		};
		for (let e of [d, ...c.map((e) => Math.round(e.y))]) C(p, e, "right");
		for (let e of [u, ...c.map((e) => Math.round(e.x))]) C(e, m, "top"), C(e, b, "bottom");
		let w = !1;
		for (let e of i) {
			let t = e === n.id ? void 0 : a.nodes[e];
			t && Math.abs(t.x - p) <= 16 && (w = !0, C(p, Math.round(t.y - 14 - o.height), "right"), C(p, Math.round(q(t) + 14), "right"));
		}
		let T = (e) => r.every((t) => !a.groups[t] || !pn(e, a.groups[t], 28)) && i.every((t) => t === n.id || !a.nodes[t] || !pn(e, a.nodes[t], 14)), E = So(e), D = Ai(Ei(h, a)), [O, k] = Wa(e, a, g, J, E), A = [];
		for (let t of x) {
			let r = {
				x: t.x,
				y: t.y,
				width: o.width,
				height: o.height
			}, i = gd(r, c);
			if (l - i < v || !T(r)) continue;
			let s = X(a);
			if (s.nodes[n.id] = r, da(e, s).length !== 0) continue;
			let f = Ai(Ei(h, s));
			if (f > D) continue;
			let [p, m] = Wa(e, s, g, J, E);
			p > O || p === O && m > k || A.push({
				trial: s,
				side: t.side,
				len: i,
				cross: f,
				alignDist: Math.abs(t.x - u) + Math.abs(t.y - d)
			});
		}
		if (A.length === 0) continue;
		A.sort((e, t) => e.len - t.len || e.cross - t.cross || e.alignDist - t.alignDist);
		let j = A[0];
		if ((c.every((e) => K(s) - K(e) <= 16 + f) || w) && j.side !== "right") {
			let e = A.find((e) => e.side === "right" && e.len <= j.len + _ && e.cross <= j.cross);
			e && (j = e);
		}
		y = j.trial;
	}
	return y ?? t;
}
function vd(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e) => {
		let n = e;
		for (let e = t.get(n)?.parentId; e !== void 0; e = t.get(n)?.parentId) n = e;
		return n;
	};
	for (let t of e.groups) n.set(t.id, r(t.id));
	for (let t of e.nodes) n.set(t.id, t.parentId === void 0 ? t.id : r(t.parentId));
	return n;
}
function yd(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of Rt(e.groups)) {
		let e = t.groups[r.id];
		e && n.set(r.id, e);
	}
	for (let r of e.nodes) if (r.parentId === void 0 && r.mount !== "border") {
		let e = t.nodes[r.id];
		e && n.set(r.id, e);
	}
	return n;
}
function bd(e, t, n) {
	return e.crossings <= t.crossings && e.sharedCrossings <= t.sharedCrossings && e.railBends <= t.railBends && e.railLen <= t.railLen + n && ra(e.crossings, e.railBends) <= ra(t.crossings, t.railBends) + 1e-6;
}
function xd(e, t, n, r) {
	if (e.groups.length < 2) return t;
	let i = fi(e), a = oo(e), o = vd(e, i.groupById), s = Da(e).blockEdges, c = Ti(e), l = (e) => {
		let t = 0;
		for (let n of a.connections) {
			if (n.role !== "primary" || (o.get(n.from) ?? n.from) === (o.get(n.to) ?? n.to)) continue;
			let r = e.nodes[n.from] ?? e.groups[n.from], i = e.nodes[n.to] ?? e.groups[n.to];
			r && i && i.x + i.width / 2 <= r.x + r.width / 2 && t++;
		}
		return t;
	}, u = t, d, f = (t) => n ? n(e, t) : void 0, p = e.nodes.filter((e) => e.parentId === void 0 && e.mount !== "border" && u.nodes[e.id] !== void 0);
	if (p.length > 0) {
		let t = /* @__PURE__ */ new Map();
		for (let e of a.connections) {
			if (e.role !== "primary") continue;
			let n = i.nodeById.get(e.to);
			if (!n || n.parentId !== void 0 || n.mount === "border") continue;
			let r = o.get(e.from);
			if (!r || !i.groupById.has(r)) continue;
			let a = u.nodes[e.from] ?? u.groups[e.from], s = u.nodes[e.to];
			if (!a || !s || s.x + s.width / 2 > a.x + a.width / 2) continue;
			let c = t.get(e.to) ?? [];
			c.push({
				srcId: e.from,
				topG: r
			}), t.set(e.to, c);
		}
		if (t.size > 0) {
			let n = Rt(e.groups).map((e) => e.id).filter((e) => u.groups[e] !== void 0), r = p.map((e) => e.id), a = [...t.keys()].sort((e, t) => {
				let n = u.nodes[e], r = u.nodes[t];
				return n.y - r.y || n.x - r.x || (i.declOrder.get(e) ?? 0) - (i.declOrder.get(t) ?? 0);
			}), o = So(e);
			for (let i of a) {
				let a = t.get(i) ?? [], p = u.nodes[i];
				if (!p || a.length === 0) continue;
				let m = l(u), h = Ai(Ei(c, u)), [g, _] = Wa(e, u, s, J, o), v = /* @__PURE__ */ new Set(), y = [], b = (e, t) => {
					if (e < G.x || t < G.y) return;
					let n = `${e},${t}`;
					v.has(n) || (v.add(n), y.push({
						x: e,
						y: t
					}));
				};
				for (let { srcId: e, topG: t } of a) {
					let n = u.groups[t], r = u.nodes[e];
					if (!n || !r) continue;
					let i = Math.round(K(n) + 60);
					b(i, Math.round(r.y)), b(i, Math.round(n.y));
				}
				let x = (e) => n.every((t) => !u.groups[t] || !pn(e, u.groups[t], 28)) && r.every((t) => t === i || !u.nodes[t] || !pn(e, u.nodes[t], 14)), S = null;
				for (let t of y) {
					let n = {
						x: t.x,
						y: t.y,
						width: p.width,
						height: p.height
					};
					if (!x(n)) continue;
					let r = X(u);
					if (r.nodes[i] = n, da(e, r).length !== 0) continue;
					let a = l(r);
					if (a >= m) continue;
					let v = Ai(Ei(c, r));
					if (v > h) continue;
					let [y, b] = Wa(e, r, s, J, o);
					if (y > g || y === g && b > _) continue;
					d ||= f(u);
					let C = d, w = f(r);
					if (C && w && !bd(w, C, .5)) continue;
					let T = w?.railLen ?? 0;
					(!S || a < S.revPri || a === S.revPri && v < S.cross || a === S.revPri && v === S.cross && T < S.len - 1e-6) && (S = {
						trial: r,
						...w ? { measure: w } : {},
						revPri: a,
						cross: v,
						len: T
					});
				}
				S && (u = S.trial, d = S.measure);
			}
		}
	}
	let m = yd(e, u), h = io(a, o), g = ao(h, m);
	if (g === 0) return u;
	let _ = ba(e), v = J.twinAlignTolPx, y = new Set(r ?? []), b = _.filter((e) => vi(u, [e.a, e.b], v));
	for (let e of _) y.add(e.a), y.add(e.b);
	let x = /* @__PURE__ */ new Set();
	for (let { a: e, b: t, allowed: n } of h) {
		let r = m.get(e), a = m.get(t);
		if (!r || !a) continue;
		let o = Math.min(r.x + r.width / 2, a.x + a.width / 2), s = Math.max(r.x + r.width / 2, a.x + a.width / 2), c = Math.min(r.y, a.y), l = Math.max(q(r), q(a));
		for (let [r, a] of m) {
			if (r === e || r === t || n.has(r) || !i.groupById.has(r) || y.has(r)) continue;
			let u = a.x + a.width / 2;
			u > o && u < s && a.y < l && q(a) > c && x.add(r);
		}
	}
	if (x.size === 0) return u;
	let S = [...x].sort((e, t) => {
		let n = u.groups[e], r = u.groups[t];
		return n.y - r.y || n.x - r.x || (i.declOrder.get(e) ?? 0) - (i.declOrder.get(t) ?? 0);
	});
	for (let t of S) {
		let n = yd(e, u), r = n.get(t);
		if (!r) continue;
		let o = [], c = /* @__PURE__ */ new Set(), l = (e, t) => {
			if (e === 0 && t === 0 || r.x + e < G.x || r.y + t < G.y) return;
			let n = `${e},${t}`;
			c.has(n) || (c.add(n), o.push({
				dx: e,
				dy: t
			}));
		}, p = a.zoneStage.get(t);
		for (let { a: e, b: i, allowed: o } of h) {
			if (t === e || t === i || o.has(t)) continue;
			let s = n.get(e), c = n.get(i);
			if (!s || !c) continue;
			let u = Math.min(s.x + s.width / 2, c.x + c.width / 2), d = Math.max(s.x + s.width / 2, c.x + c.width / 2), f = Math.min(s.y, c.y), m = Math.max(q(s), q(c)), h = r.x + r.width / 2;
			if (!(h > u && h < d && r.y < m && q(r) > f)) continue;
			let g = q(r) - f;
			g > 0 && g <= 48 && l(0, -Math.ceil(g + 4));
			let _ = m - r.y;
			_ > 0 && _ <= 48 && l(0, Math.ceil(_ + 4));
			for (let [t, n] of [[e, s], [i, c]]) {
				if (p === void 0 || a.zoneStage.get(t) !== p || q(r) > n.y && q(n) > r.y || Math.abs(r.width - n.width) > 32) continue;
				let e = Math.round(n.x - r.x);
				Math.abs(e) > 0 && Math.abs(e) <= 60 && l(e, 0);
			}
		}
		if (o.length === 0) continue;
		let m = So(e), [_, y] = Wa(e, u, s, J, m), x = null;
		for (let { dx: n, dy: r } of o) {
			let a = X(u);
			if (gi(a, i, t, n, r), da(e, a).length !== 0) continue;
			let o = ao(h, yd(e, a));
			if (o >= g) continue;
			let [c, l] = Wa(e, a, s, J, m);
			if (c > _ || c === _ && l > y || b.some((e) => !vi(a, [e.a, e.b], v))) continue;
			d ||= f(u);
			let p = d, S = f(a);
			if (p && S && !bd(S, p, 1)) continue;
			let C = S ? ra(S.crossings, S.railBends) : 0, w = S?.railLen ?? 0, T = Math.abs(n) + Math.abs(r);
			(!x || o < x.intr || o === x.intr && C < x.y1 - 1e-6 || o === x.intr && Math.abs(C - x.y1) <= 1e-6 && w < x.len - 1e-6 || o === x.intr && Math.abs(C - x.y1) <= 1e-6 && Math.abs(w - x.len) <= 1e-6 && T < x.dist) && (x = {
				trial: a,
				...S ? { measure: S } : {},
				intr: o,
				y1: C,
				len: w,
				dist: T
			});
		}
		if (x && (u = x.trial, d = x.measure, g = x.intr, g === 0)) break;
	}
	return u;
}
// src/layout/flow2d.ts
var Sd = W.width, Cd = W.height, wd = 50, Td = 16, Ed = 16 + W.width / 2, Dd = 44, Od = 32, kd = {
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
	likeStack: 12,
	wFlow: 1,
	wBack: 1,
	wStatic: .7,
	rounds: 2,
	fullSearchKids: 7
}, Ad = 0, jd = 1, Md = 2, Nd = 3;
function Pd(e, t) {
	let r = [""], i = /* @__PURE__ */ new Map();
	for (let t of e.groups) i.has(t.id) || (i.set(t.id, r.length), r.push(t.id));
	let a = r.length;
	for (let t of e.nodes) i.has(t.id) || (i.set(t.id, r.length), r.push(t.id));
	let o = [], s = [];
	for (let t of Zo(e)) {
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
		e >= a || (u[e] = 1, f[e] = t.parentId === void 0 ? 0 : i.get(t.parentId) ?? 0, g[e] = t.label, _[e] = t.icon === void 0 ? 0 : 1, v[e] = sn(t.label, t.icon !== void 0), y[e] = on(t.label, t.icon !== void 0) - 12);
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
	}, E = [], D = new Uint8Array(l), O = (e, n, r) => {
		let i = e, a = n, o = C(i), s = C(a), c = i, l = a;
		for (; o > s;) c = i, i = f[i], o--;
		for (; s > o;) l = a, a = f[a], s--;
		for (; i !== a;) c = i, l = a, i = f[i], a = f[a];
		let u = r === 0 ? t.wFlow : r === 1 ? t.wBack : t.wStatic, d = r === 0 && !D[e];
		d && (D[e] = 1), E.push({
			u: e,
			v: n,
			kind: r,
			w: u,
			lca: i,
			cu: c,
			cv: l,
			main: d
		});
	}, k = /* @__PURE__ */ new Set();
	for (let t of e.steps) for (let e of t.animations) {
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let r = t < n ? t * l + n : n * l + t;
		k.has(r) || (k.add(r), T(n, t) ? e.direction === "bidirectional" ? (O(n, t, 0), w[n].push(t)) : O(t, n, 1) : (O(t, n, 0), w[t].push(n)));
	}
	for (let t of e.steps) for (let e of t.statics) {
		let t = i.get(e.from), n = i.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let r = t < n ? t * l + n : n * l + t;
		k.has(r) || (k.add(r), T(n, t) ? (O(n, t, 2), w[n].push(t)) : (O(t, n, 2), w[t].push(n)));
	}
	let A = new Int32Array(l);
	{
		let e = new Int32Array(l);
		for (let t = 0; t < l; t++) for (let n of w[t]) e[n] = e[n] + 1;
		let t = [];
		for (let n = 0; n < l; n++) e[n] === 0 && t.push(n);
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			for (let n of w[r]) A[n] < A[r] + 1 && (A[n] = A[r] + 1), e[n] = e[n] - 1, e[n] === 0 && t.push(n);
		}
	}
	let j = new Float64Array(l).fill(Infinity), M = new Uint8Array(l);
	{
		let e = 0;
		for (let t of E) j[t.u] === Infinity && (j[t.u] = e++), j[t.v] === Infinity && (j[t.v] = e++), M[t.u] = 1, M[t.v] = 1;
		for (let e = 0; e < l; e++) j[e] === Infinity && (j[e] = 1e6 + e);
		let t = (e) => {
			for (let n of h[e]) t(n), j[n] < j[e] && (j[e] = j[n]), M[n] && (M[e] = 1);
		};
		t(0);
	}
	let N = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of t.statics) {
		if (!e.label) continue;
		let t = i.get(e.from), r = i.get(e.to);
		if (t === void 0 || r === void 0 || t === r) continue;
		let a = Math.ceil(Math.min(188, d(e.label, n)) + 32 - (Sd - 44)), o = t < r ? t * l + r : r * l + t;
		a > (N.get(o) ?? 0) && N.set(o, a);
	}
	let P = /* @__PURE__ */ new Set(), F = /* @__PURE__ */ new Set();
	for (let e of E) P.add(e.u < e.v ? e.u * l + e.v : e.v * l + e.u), (u[e.u] || u[e.v]) && e.cu !== e.lca && e.cv !== e.lca && F.add(e.cu < e.cv ? e.cu * l + e.cv : e.cv * l + e.cu);
	let I = new Float64Array(l);
	for (let t of Jt(e)) {
		let e = i.get(t);
		e !== void 0 && (I[e] = 30);
	}
	let L = Array(l).fill(""), R = new Int32Array(l);
	{
		let e = (t) => {
			if (!u[t]) {
				L[t] = `n:${b[t]}${m[t] ? ":m" : ""}`, R[t] = 1;
				return;
			}
			let n = [];
			for (let r of h[t]) e(r), n.push(L[r]), R[t] = R[t] + R[r];
			L[t] = `g(${n.sort().join(",")})`;
		};
		e(0);
	}
	let z = /* @__PURE__ */ new Map(), B = new Uint8Array(l), V = [], ee = new Uint8Array(l);
	for (let e of s) {
		let t = i.get(e.leader), n = i.get(e.follower), r = !B[n];
		for (let t of e.boxes) B[i.get(t.b)] && (r = !1);
		if (r) {
			for (let t of e.boxes) {
				let e = i.get(t.a), n = i.get(t.b), r = /* @__PURE__ */ new Map();
				for (let [e, n] of t.kids) r.set(i.get(e), i.get(n));
				let a = z.get(e) ?? [];
				a.push({
					target: n,
					map: r
				}), z.set(e, a), B[n] = 1, ee[e] = 1, ee[n] = 1;
			}
			V.push({
				a: t,
				b: n,
				nodes: e.nodes.map(([e, t]) => [i.get(e), i.get(t)]),
				siblings: f[t] === f[n],
				written: !0
			});
		}
	}
	{
		let e = (e, t) => L[e] < L[t] ? -1 : L[e] > L[t] ? 1 : e - t, t = (n, r, i) => {
			if (!u[n]) {
				i.push([n, r]);
				return;
			}
			let a = [...h[n]].sort(e), o = [...h[r]].sort(e), s = /* @__PURE__ */ new Map();
			for (let e = 0; e < a.length; e++) s.set(a[e], o[e]);
			let c = z.get(n) ?? [];
			c.push({
				target: r,
				map: s
			}), z.set(n, c), B[r] = 1;
			for (let e = 0; e < a.length; e++) t(a[e], o[e], i);
		}, n = (e) => {
			let r = h[e].filter((e) => u[e] && R[e] >= 2 && !B[e] && !ee[e] && !p[e]), i = /* @__PURE__ */ new Map();
			for (let e of r) {
				let t = i.get(L[e]) ?? [];
				t.push(e), i.set(L[e], t);
			}
			for (let e of i.values()) {
				if (e.length < 2) continue;
				e.sort((e, t) => j[e] - j[t] || e - t);
				let n = e[0];
				for (let r = 1; r < e.length; r++) {
					let i = [];
					t(n, e[r], i), V.push({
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
	for (let [e, t] of z) {
		let n = y[e], r = v[e];
		for (let e of t) n = Math.max(n, y[e.target]), r = Math.max(r, v[e.target]);
		y[e] = n, v[e] = r;
		for (let e of t) y[e.target] = n, v[e.target] = r;
	}
	return {
		n: l,
		ids: r,
		isGroup: u,
		parent: f,
		kids: h,
		tin: x,
		tout: S,
		edges: E,
		flowIdx: j,
		grank: A,
		minW: v,
		labels: g,
		hasIcon: _,
		loop: I,
		connected: M,
		dag: w,
		titleEnd: y,
		followers: z,
		isFollower: B,
		twinPairs: V,
		phantom: p,
		labelNeed: N,
		mounted: m,
		linked: P,
		boxLinked: F
	};
}
function Fd(e, t, n, r, i, a) {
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
var Id = class {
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
	pinsOf;
	copies = [];
	alike = [];
	peers = /* @__PURE__ */ new Map();
	ordBuf;
	minxBuf;
	lastList = [];
	byY = [];
	byX = [];
	evals = 0;
	constructor(e, t) {
		this.m = e, this.prm = t;
		let n = e.n;
		this.P = Array.from({ length: n }, () => []), this.M = Array.from({ length: n }, () => []), this.pp = new Int32Array(n), this.pm = new Int32Array(n), this.layered = new Uint8Array(n), this.orient = new Uint8Array(n), this.ranks = Array.from({ length: n }, () => []), this.active = new Uint8Array(n).fill(1), this.gx = new Float64Array(n), this.gr = new Float64Array(n), this.gy = new Float64Array(n), this.gb = new Float64Array(n), this.Gx = new Float64Array(n), this.Gr = new Float64Array(n), this.Gy = new Float64Array(n), this.Gb = new Float64Array(n), this.axisBuf = new Uint8Array(4 * n), this.areaBuf = new Float64Array(n), this.segBuf = new Float64Array(6 * Math.max(1, e.edges.length)), this.memb = new Int32Array(n), this.hasInnerFlow = new Uint8Array(n);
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
			let o = Array.from({ length: n }, () => /* @__PURE__ */ new Set());
			for (let t of e.edges) t.kind !== 1 && a(t) && (o[t.cv].add(t.cu), t.kind === 2 && i[t.cv] || r[t.cv].push(t.cu));
			let s = new Int32Array(n).fill(-1), c = (e) => {
				if (s[e] >= 0) return s[e];
				s[e] = 0;
				let t = 0;
				for (let n of r[e]) t = Math.max(t, c(n) + 1);
				return s[e] = t, t;
			}, l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
			for (let t of e.twinPairs) {
				if (!t.siblings) continue;
				let e = l.get(t.a) ?? [t.a];
				e.push(t.b), l.set(t.a, e), t.written && u.add(t.a);
			}
			for (let [e, n] of l) {
				n.sort((e, t) => e - t);
				for (let r = 0; r < n.length; r++) for (let i = r + 1; i < n.length; i++) {
					let a = n[r], s = n[i], l = [...o[a]].some((e) => e !== s && o[s].has(e));
					u.has(e) && t.likeStack > 0 ? this.alike.push([a, s]) : (l || c(a) === c(s)) && this.copies.push([a, s]);
				}
			}
		}
		this.bandOf = new Int32Array(n), this.rowHead = new Uint8Array(n), this.rowTail = new Uint8Array(n), this.rowsOfGroups = new Uint8Array(n), this.isoOf = Array(n).fill(void 0), this.sweep = new Uint8Array(Math.max(1, e.edges.length)), this.pinSide = new Int8Array(n).fill(-1), this.pinsOf = Array(n).fill(void 0);
		for (let t = 1; t < n; t++) {
			if (!e.mounted[t]) continue;
			let n = e.parent[t], r = 0, i = 0;
			for (let a of e.edges) a.kind === 0 && (a.v === t && !this.inside(a.u, n) && r++, a.u === t && !this.inside(a.v, n) && i++);
			this.pinSide[t] = +(i > r);
			let a = this.pinsOf[n] ?? [];
			a.push(t), this.pinsOf[n] = a;
		}
		for (let t of this.pinsOf) t?.sort((t, n) => e.flowIdx[t] - e.flowIdx[n] || t - n);
		this.rootIso = new Uint8Array(n), this.piece = new Int32Array(n).fill(-1);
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
		this.ordBuf = new Int32Array(Math.max(1, e.edges.length)), this.minxBuf = new Float64Array(Math.max(1, e.edges.length));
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
	rel(e, t) {
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? Ad : jd : this.pm[t] < this.pm[e] ? Md : Nd;
	}
	setLayered(e) {
		let t = this.ranks[e], n = this.orient[e];
		for (let e of t) for (let t of e) this.bandOf[t] = 0, this.rowHead[t] = 0, this.rowTail[t] = 0;
		let r;
		if (n === 1) r = zd(t);
		else {
			let e = Ld(t, n);
			if (e.length > 1) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let e of n) for (let n of e) this.bandOf[n] = t;
				for (let e of n[0]) this.rowHead[e] = 1;
				for (let e of n[n.length - 1]) this.rowTail[e] = 1;
			}
			r = Rd(e);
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
			extent: []
		}, r = (e, t, r, i = 0, a = 0) => {
			n.tail.push(e), n.head.push(t), n.len.push(r), n.nearBorder.push(i), n.extent.push(a);
		};
		for (let n of e) {
			if (!t.isGroup[n]) continue;
			let e = n === 0 ? 0 : Td, i = [];
			for (let e of t.kids[n]) this.active[e] && i.push(e);
			let a = n === 0 ? 0 : Math.max(this.withLabels ? t.minW[n] : 0, i.length === 0 ? rn.width + 2 * Td : 0), o = this.withLabels && this.hasPin(n, 0) ? Ed : 0, s = this.withLabels && this.hasPin(n, 1) ? Ed : 0;
			r(2 * n, 2 * n + 1, a > 0 ? a + o + s : 0, 0, 1);
			for (let a of i) {
				r(2 * n, 2 * a, e, 1), t.isGroup[a] ? r(2 * a + 1, 2 * n + 1, e) : r(2 * a, 2 * n + 1, Sd + e);
				let i = this.pinSide[a];
				if (this.withLabels && i >= 2) {
					let c = i === 2 ? t.titleEnd[n] + Od - Dd : 0, l = o + Math.max(Dd, Dd + c) - Sd / 2;
					l > e && r(2 * n, 2 * a, l);
					let u = s + Dd + Sd / 2;
					u > Sd + e && r(2 * a, 2 * n + 1, u);
				}
			}
			for (let e = 0; e < i.length; e++) for (let a = e + 1; a < i.length; a++) {
				let o = i[e], s = i[a], c = this.rel(o, s);
				c === Ad ? t.isGroup[o] ? r(2 * o + 1, 2 * s, this.gapX(n, o, s)) : r(2 * o, 2 * s, Sd + this.gapX(n, o, s)) : c === Md && (t.isGroup[s] ? r(2 * s + 1, 2 * o, this.gapX(n, o, s)) : r(2 * s, 2 * o, Sd + this.gapX(n, o, s)));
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
			extent: []
		}, a = (e, t, n, r = 0, a = 0) => {
			i.tail.push(e), i.head.push(t), i.len.push(n), i.nearBorder.push(r), i.extent.push(a);
		};
		for (let i of e) {
			if (!r.isGroup[i]) continue;
			let e = i === 0 ? 0 : Td, o = i === 0 ? 0 : this.withLabels ? cn(r.labels[i], n[i] - t[i], r.hasIcon[i] === 1) : 18, s = [];
			for (let e of r.kids[i]) this.active[e] && s.push(e);
			let c = i === 0 ? 0 : s.length === 0 ? o + 2 * Td + rn.height : 0;
			a(2 * i, 2 * i + 1, c, 0, 1);
			for (let t of s) a(2 * i, 2 * t, e + o + r.loop[t], 1), r.isGroup[t] ? a(2 * t + 1, 2 * i + 1, e) : a(2 * t, 2 * i + 1, Cd + e);
			for (let e = 0; e < s.length; e++) for (let t = e + 1; t < s.length; t++) {
				let n = s[e], o = s[t], c = this.rel(n, o);
				if (c === jd) {
					let e = this.gapY(i, n, o) + r.loop[o];
					r.isGroup[n] ? a(2 * n + 1, 2 * o, e) : a(2 * n, 2 * o, Cd + e);
				} else if (c === Nd) {
					let e = this.gapY(i, n, o) + r.loop[n];
					r.isGroup[o] ? a(2 * o + 1, 2 * n, e) : a(2 * o, 2 * n, Cd + e);
				}
			}
		}
		return i;
	}
	rulesX(e, t, n) {
		let r = this.m, i = this.consX(t), a = (e, t, n) => {
			i.tail.push(e), i.head.push(t), i.len.push(n), i.nearBorder.push(0), i.extent.push(0);
		}, o = [], s = [];
		this.sweep.fill(0), this.setMembers(t);
		for (let t = 0; t < r.edges.length; t++) {
			let n = r.edges[t];
			if (r.isGroup[n.u] || r.isGroup[n.v] || !this.has(n.u) || !this.has(n.v) || !this.inside(n.lca, e) || n.cu === n.lca || n.cv === n.lca || !this.active[n.cu] || !this.active[n.cv]) continue;
			let i = this.rel(n.cu, n.cv);
			if (i !== jd && i !== Nd) continue;
			let c = i === jd ? n.v : n.u, l = i === jd ? n.cv : n.cu;
			for (let e = l === c ? 0 : r.parent[c]; e > 0; e = r.parent[e]) {
				let t = this.withLabels ? r.titleEnd[e] + 10 - Sd / 2 + (this.hasPin(e, 0) ? Ed : 0) : 0;
				if (t > Td) {
					a(2 * e, 2 * c, t);
					for (let [n, r] of this.alikePairs(e, c)) a(2 * n, 2 * r, t);
				}
				if (e === l) break;
			}
			let u = n.lca;
			this.layered[u] && this.orient[u] >= 2 && this.bandOf[n.cv] > this.bandOf[n.cu] ? this.sweep[t] = this.bandOf[n.cv] === this.bandOf[n.cu] + 1 && this.rowTail[n.cu] === 1 && this.rowHead[n.cv] === 1 ? 2 : 1 : n.kind === 0 ? o.push(t) : n.kind === 2 && this.prm.staticRule > 0 && s.push(t);
		}
		for (let e of s) o.push(e);
		if (n && e !== 0) for (let t of r.edges) {
			if (t.kind !== 0 || r.isGroup[t.u] || r.isGroup[t.v] || this.inside(t.u, e) || !this.inside(t.v, e)) continue;
			let n = this.rel(t.cu, t.cv);
			if (n !== jd && n !== Nd) continue;
			let i = this.Gx[t.u] - this.Gx[e];
			i > 0 && a(2 * e, 2 * t.v, i);
		}
		let c = 2 * r.n, l = i.tail.length, u = new Int32Array(c + 1), d = new Int32Array(c);
		for (let e = 0; e < l; e++) u[i.tail[e] + 1] = u[i.tail[e] + 1] + 1, d[i.head[e]] = d[i.head[e]] + 1;
		for (let e = 0; e < c; e++) u[e + 1] = u[e + 1] + u[e];
		let f = new Int32Array(l);
		{
			let e = u.slice(0, c);
			for (let t = 0; t < l; t++) {
				let n = i.tail[t];
				f[e[n]] = t, e[n] = e[n] + 1;
			}
		}
		let p = new Float64Array(c);
		{
			let e = [];
			for (let n of t) d[2 * n] === 0 && e.push(2 * n), r.isGroup[n] && d[2 * n + 1] === 0 && e.push(2 * n + 1);
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let t = u[n]; t < u[n + 1]; t++) {
					let r = f[t], a = i.head[r], o = p[n] + i.len[r];
					o > p[a] && (p[a] = o), d[a] = d[a] - 1, d[a] === 0 && e.push(a);
				}
			}
		}
		if (o.length > 0) {
			let e = [], t = new Int32Array(c), n = 0, s = (r, a) => {
				n++;
				let o = [r];
				for (t[r] = n; o.length > 0;) {
					let r = o.pop();
					for (let e = u[r]; e < u[r + 1]; e++) {
						let r = i.head[f[e]];
						if (r === a) return !0;
						t[r] !== n && (t[r] = n, o.push(r));
					}
					let s = e[r];
					if (s) for (let e of s) {
						if (e === a) return !0;
						t[e] !== n && (t[e] = n, o.push(e));
					}
				}
				return !1;
			}, l = (t) => {
				let n = [t];
				for (; n.length > 0;) {
					let t = n.pop(), r = p[t];
					for (let e = u[t]; e < u[t + 1]; e++) {
						let t = f[e], a = i.head[t];
						p[a] < r + i.len[t] && (p[a] = r + i.len[t], n.push(a));
					}
					let a = e[t];
					if (a) for (let e of a) p[e] < r && (p[e] = r, n.push(e));
				}
			};
			for (let t of o) {
				let n = r.edges[t], i = 2 * n.u, o = 2 * n.v;
				if (p[o] <= p[i] && s(o, i)) continue;
				a(i, o, 0);
				let c = e[i];
				c || (c = [], e[i] = c), c.push(o), p[o] < p[i] && (p[o] = p[i], l(o));
			}
		}
		return {
			cons: i,
			x: p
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
		let n = this.m, r = this.boxesOf(e);
		this.lastList = r;
		let i = this.rulesX(e, r, t).x, a = i[2 * e];
		for (let e of r) this.gx[e] = i[2 * e] - a, this.gr[e] = n.isGroup[e] ? i[2 * e + 1] - a : i[2 * e] - a + Sd;
		let o = this.consY(r, this.gx, this.gr), s = this.longest(o), c = s[2 * e], l = [];
		for (let e of r) this.gy[e] = s[2 * e] - c, this.gb[e] = n.isGroup[e] ? s[2 * e + 1] - c : s[2 * e] - c + Cd, !n.isGroup[e] && !n.phantom[e] && l.push(e);
		this.byY = l.slice().sort((e, t) => this.gy[e] - this.gy[t]), this.byX = l.sort((e, t) => this.gx[e] - this.gx[t]), this.evals++;
	}
	cost(e, t) {
		let n = this.m, r = this.prm, i = Sd + r.gapFlowX, a = Cd + r.gapFlowY, o = t ? this.Gx[e] : 0, s = t ? this.Gy[e] : 0, c = 0, l = this.segBuf, u = 0, d = [], f = this.axisBuf, p = (e, t) => {
			let n = 4 * e;
			f[n] === 0 && f[n + 1] === 0 && f[n + 2] === 0 && f[n + 3] === 0 && d.push(e), f[n + t] = 1;
		}, m = (t) => {
			for (let r = t; r !== e; r = n.parent[r]) if (!this.active[r]) return !1;
			return !0;
		};
		for (let d = 0; d < n.edges.length; d++) {
			let f = n.edges[d], h = this.inside(f.u, e) && f.u !== e, g = this.inside(f.v, e) && f.v !== e;
			if (!h && !g) continue;
			let _ = h && m(f.u), v = g && m(f.v);
			if (h && !_ || g && !v) continue;
			let y, b, x, S, C = !1;
			if (h && g && f.cu !== f.lca && f.cv !== f.lca && r.mountTurn > 0) {
				let e = this.pinSide[f.u], t = this.pinSide[f.v];
				if (e >= 0 || t >= 0) {
					let n = this.rel(f.cu, f.cv), i = n === Ad ? 0 : n === Md ? 1 : n === jd ? 2 : 3, a = (e, t) => e === t ? 0 : (e ^ 1) === t ? 4 * r.mountTurn : r.mountTurn;
					e >= 0 && f.cu !== f.u && (c += a(e, i ^ 1)), t >= 0 && f.cv !== f.v && (c += a(t, i));
				}
			}
			if (f.kind !== 1 && h && g && f.cu !== f.lca && f.cv !== f.lca) {
				let e = this.rel(f.cu, f.cv);
				if (C = e === Nd, f.kind === 0) {
					let t = +(e === jd || e === Nd);
					p(f.cu, 2 + t), p(f.cv, t), f.main && e === jd && (c += r.main);
				}
			}
			if (h) y = o + (n.isGroup[f.u] ? (this.gx[f.u] + this.gr[f.u]) / 2 : this.gx[f.u] + Sd / 2), b = s + (n.isGroup[f.u] ? (this.gy[f.u] + this.gb[f.u]) / 2 : this.gy[f.u] + wd);
			else if (t) y = n.isGroup[f.u] ? (this.Gx[f.u] + this.Gr[f.u]) / 2 : this.Gx[f.u] + Sd / 2, b = n.isGroup[f.u] ? (this.Gy[f.u] + this.Gb[f.u]) / 2 : this.Gy[f.u] + wd;
			else {
				f.kind === 0 && !n.isGroup[f.v] && (c += r.hint * f.w * (this.gx[f.v] / i));
				continue;
			}
			if (g) x = o + (n.isGroup[f.v] ? (this.gx[f.v] + this.gr[f.v]) / 2 : this.gx[f.v] + Sd / 2), S = s + (n.isGroup[f.v] ? (this.gy[f.v] + this.gb[f.v]) / 2 : this.gy[f.v] + wd);
			else if (t) x = n.isGroup[f.v] ? (this.Gx[f.v] + this.Gr[f.v]) / 2 : this.Gx[f.v] + Sd / 2, S = n.isGroup[f.v] ? (this.Gy[f.v] + this.Gb[f.v]) / 2 : this.Gy[f.v] + wd;
			else {
				f.kind === 0 && !n.isGroup[f.u] && (c += r.hint * f.w * ((this.gr[e] - this.gx[f.u] - Sd) / i));
				continue;
			}
			let w = x - y, T = S - b, E = this.sweep[d] === 2;
			if (c += f.w * ((E ? r.sweepLen : 1) * Math.abs(w) / i + r.mu * Math.abs(T) / a), h && g && !E && !n.isGroup[f.u] && !n.isGroup[f.v]) {
				let e = this.blocked(f.u, f.v, y - o, b - s, x - o, S - s);
				e > 0 && (c += r.block * (1 + .25 * (e - 1))), 6 * u + 6 <= l.length && (l[6 * u] = y, l[6 * u + 1] = b, l[6 * u + 2] = x, l[6 * u + 3] = S, l[6 * u + 4] = f.u, l[6 * u + 5] = f.v, u++);
			}
			if (f.kind !== 1 && !n.isGroup[f.u] && !n.isGroup[f.v]) {
				let e = f.kind === 0 ? 1 : r.staticDir;
				w < -8 && !E && (c += e * (r.leftFix + r.leftPer * -w / i)), C && (c += e * (r.upFix + r.upPer * Math.abs(T) / a));
			}
		}
		for (let e of d) {
			let t = 4 * e, n = f[t], i = f[t + 1], a = f[t + 2], o = f[t + 3];
			c += r.mix * (n * o + i * a + a * o + n * i), f[t] = 0, f[t + 1] = 0, f[t + 2] = 0, f[t + 3] = 0;
		}
		if (r.cross > 0 && u > 1) {
			let e = this.ordBuf, t = this.minxBuf;
			for (let n = 0; n < u; n++) e[n] = n, t[n] = Math.min(l[6 * n], l[6 * n + 2]);
			let n = e.subarray(0, u).sort((e, n) => t[e] - t[n]), i = 0;
			for (let e = 0; e < u; e++) {
				let r = n[e], a = l[6 * r], o = l[6 * r + 1], s = l[6 * r + 2], c = l[6 * r + 3], d = l[6 * r + 4], f = l[6 * r + 5], p = Math.max(a, s), m = Math.min(o, c), h = Math.max(o, c);
				for (let r = e + 1; r < u; r++) {
					let e = n[r];
					if (t[e] >= p) break;
					let u = l[6 * e], g = l[6 * e + 1], _ = l[6 * e + 2], v = l[6 * e + 3];
					if (Math.max(g, v) <= m || Math.min(g, v) >= h) continue;
					let y = l[6 * e + 4], b = l[6 * e + 5];
					if (y === d || y === f || b === d || b === f) continue;
					let x = (s - a) * (g - o) - (c - o) * (u - a), S = (s - a) * (v - o) - (c - o) * (_ - a);
					if (x > 0 && S > 0 || x < 0 && S < 0 || x === 0 || S === 0) continue;
					let C = (_ - u) * (o - g) - (v - g) * (a - u), w = (_ - u) * (c - g) - (v - g) * (s - u);
					C > 0 && w > 0 || C < 0 && w < 0 || C === 0 || w === 0 || i++;
				}
			}
			c += r.cross * i;
		}
		for (let [e, t] of this.alike) this.has(e) && this.has(t) && this.rel(e, t) !== jd && (c += r.likeStack);
		if (r.usePeers > 0) for (let [e, t] of this.copies) this.has(e) && this.has(t) && this.rel(e, t) !== jd && (c += r.peerCost);
		{
			let t = this.areaBuf, o = this.lastList;
			for (let e of o) t[e] = 0;
			for (let r of o) {
				if (r === e) continue;
				let i = n.parent[r];
				t[i] = t[i] + (this.gr[r] - this.gx[r]) * (this.gb[r] - this.gy[r]);
			}
			let s = 0;
			for (let e of o) n.isGroup[e] && t[e] !== 0 && (s += (this.gr[e] - this.gx[e]) * (this.gb[e] - this.gy[e]) - t[e]);
			c += r.dead * s / (i * a);
		}
		if (c += r.area * ((this.gr[e] - this.gx[e]) / i + r.mu * (this.gb[e] - this.gy[e]) / a), e === 0) {
			let e = this.gr[0] - this.gx[0], t = this.gb[0] - this.gy[0];
			t > 0 && e > 2400 && e / t > r.wide && (c += r.strip * (e / t - r.wide)), e > 0 && t > 1800 && t / e > r.tall && (c += r.strip * 3 * (t / e - r.tall));
		}
		return c;
	}
	blocked(e, t, n, r, i, a) {
		let o = this.byY, s = this.byX, c = this.gx, l = this.gy, u = (n, r, i) => {
			let a = Math.min(r, i), s = Math.max(r, i), u = n - Cd + 8, d = 0, f = o.length;
			for (; d < f;) {
				let e = d + f >> 1;
				l[o[e]] <= u ? d = e + 1 : f = e;
			}
			let p = 0;
			for (let r = d; r < o.length; r++) {
				let i = o[r];
				if (l[i] >= n - 8) break;
				if (i === e || i === t) continue;
				let u = c[i];
				s <= u + 40 || a >= u + Sd - 40 || p++;
			}
			return p;
		}, d = (n, r, i) => {
			let a = Math.min(r, i), o = Math.max(r, i), u = n - Sd + 40, d = 0, f = s.length;
			for (; d < f;) {
				let e = d + f >> 1;
				c[s[e]] <= u ? d = e + 1 : f = e;
			}
			let p = 0;
			for (let r = d; r < s.length; r++) {
				let i = s[r];
				if (c[i] >= n - 40) break;
				if (i === e || i === t) continue;
				let u = l[i];
				o <= u + 8 || a >= u + Cd - 8 || p++;
			}
			return p;
		};
		if (Math.abs(r - a) <= 8) return u(r, n, i);
		if (Math.abs(n - i) <= 8) return d(n, r, a);
		let f = u(r, n, i) + d(i, r, a);
		if (f === 0) return 0;
		let p = d(n, r, a) + u(a, n, i);
		return Math.min(f, p);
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
	tryPlaces(e, t, n, r) {
		let i = this.P[e], a = this.M[e], o = i.length < this.prm.fullSearchKids, s = this.candidates(e, t, i, o), c = this.candidates(e, t, a, o);
		this.active[t] = 1;
		for (let o of this.variants(t)) {
			this.setVariant(t, o);
			for (let l of s) {
				i.splice(l, 0, t);
				for (let i of c) a.splice(i, 0, t), this.reindex(e), r(this.evaluate(n, !1), l, i, o), a.splice(i, 1);
				i.splice(l, 1);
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
			if (this.prm.staged > 0 && s.length >= 2 && s.length < r.length && (t(Rd([s])), t(zd(s))), s.length >= 2 && s.length === r.length) {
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
		if (s.every((e) => e.length === 1) && s.length * (Sd + this.prm.gapFlowX) + 2 * Td > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && s.every((e) => e.length === 1)) {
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
			let u = s, d = c, f = l, p = r - 1e-6, m = !1;
			this.tryPlaces(e, i, 0, (e, t, n, r) => {
				e < p - 1e-9 && (p = e, u = t, d = n, f = r, m = !0);
			}), this.setVariant(i, f), a.splice(u, 0, i), o.splice(d, 0, i), this.reindex(e), m && (r = p, n = !0);
		}
		return n;
	}
	foldIfTooLarge(e) {
		if (this.prm.fold <= 0 || this.layered[e]) return !1;
		let t = this.m, n = this.evaluate(0, !1), r = this.over(0);
		if (r <= 1 + 1e-6) return !1;
		let i = this.coreKids(e), a = this.flowOrder(e, i.filter((e) => t.connected[e]));
		if (a.length <= 2) return !1;
		let o = this.stagesOf(e, a);
		if (o.length < 2 || o.length !== a.length) return !1;
		let s = this.P[e], c = this.M[e], l = [];
		for (let e of a) this.variants(e).length <= 1 || (l.push([e, this.orient[e]]), this.setVariant(e, 0));
		if (this.layered[e] = 1, this.rowsOfGroups[e] = 1, this.ranks[e] = o, this.isoOf[e] = i.filter((e) => !t.connected[e]), this.orient[e] = 0, this.foldToFit(e, 0, r, n)) return !0;
		this.layered[e] = 0, this.rowsOfGroups[e] = 0, this.isoOf[e] = void 0, this.orient[e] = 0;
		for (let [e, t] of l) this.setVariant(e, t);
		return this.P[e] = s, this.M[e] = c, this.reindex(e), !1;
	}
	improveLayered(e) {
		let t = !1, n = this.evaluate(0, !1), r = this.ranks[e];
		{
			let r = this.orient[e], i = r;
			for (let t of this.variants(e)) {
				if (t < 0 || t === r) continue;
				this.orient[e] = t, this.setLayered(e);
				let a = this.evaluate(0, !1);
				a < n - 1e-6 && (n = a, i = t);
			}
			this.orient[e] = i, this.setLayered(e), i !== r && (t = !0);
		}
		for (let i = 0; i < 2; i++) {
			let i = !1;
			for (let a of r) for (let r = 0; r + 1 < a.length; r++) {
				let o = a[r];
				a[r] = a[r + 1], a[r + 1] = o, this.setLayered(e);
				let s = this.evaluate(0, !1);
				s < n - 1e-6 ? (n = s, i = !0, t = !0) : (a[r + 1] = a[r], a[r] = o, this.setLayered(e));
			}
			if (!i) break;
		}
		return t;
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
				if ((e === jd || e === Nd) !== a) for (let [e, n] of t.nodes) p(m, 2 * e, 0, 60), p(m, 2 * n, 0, 60), m++;
			}
			if (f) return null;
			let h = new Int32Array(2 * t + i).fill(-1), g = 0, _ = (e) => (h[e] < 0 && (h[e] = g++), h[e]);
			_(0);
			let v = c.map(_), y = l.map(_);
			{
				let e = new Int32Array(g), t = Array.from({ length: g }, () => []);
				for (let n = 0; n < v.length; n++) e[y[n]] = e[y[n]] + 1, t[v[n]].push(y[n]);
				let n = [];
				for (let t = 0; t < g; t++) e[t] === 0 && n.push(t);
				for (let r = 0; r < n.length; r++) for (let i of t[n[r]]) e[i] = e[i] - 1, e[i] === 0 && n.push(i);
				if (n.length < g) return null;
			}
			let b = Fd(g, v, y, u, d, 4 * g + 200), x = new Float64Array(2 * t);
			for (let e = 0; e < 2 * t; e++) {
				let t = o[e];
				h[t] >= 0 && (x[e] = b[h[t]] + s[e]);
			}
			let S = x[0];
			for (let e = 0; e < 2 * t; e++) x[e] = x[e] - S;
			return x;
		}, o = () => {
			let e = new Int32Array(2 * t);
			for (let n = 0; n < 2 * t; n++) e[n] = n;
			return e;
		}, s = o(), c = new Float64Array(2 * t), l = o(), u = new Float64Array(2 * t), d = new Float64Array(t), f = new Float64Array(t), p = new Float64Array(t), m = new Float64Array(t);
		this.withLabels = !0;
		let h = this.rulesX(0, n, !1).cons, g = (r, i, o, s) => {
			let c = a(h, !1, r, i);
			if (!c) return !1;
			let l = new Float64Array(t), u = new Float64Array(t);
			for (let t of n) l[t] = c[2 * t], u[t] = e.isGroup[t] ? c[2 * t + 1] : c[2 * t] + Sd;
			let g = this.consY(n, l, u), _ = a(g, !0, o, s);
			if (!_) return !1;
			for (let t of n) d[t] = l[t], f[t] = u[t], p[t] = _[2 * t], m[t] = e.isGroup[t] ? _[2 * t + 1] : _[2 * t] + Cd;
			return !0;
		};
		g(s, c, l, u);
		let _ = (t) => {
			let n = 0;
			for (let r = t; r > 0; r = e.parent[r]) n++;
			return n;
		}, v = e.twinPairs.filter((e) => this.has(e.a) && this.has(e.b)).sort((e, t) => _(t.a) - _(e.a)), y = (e, t, n, r, i) => {
			e[n] = e[r], t[n] = t[r] + i;
		};
		for (let t of v) {
			let n = (n) => {
				let r = s.slice(), i = c.slice(), a = l.slice(), o = u.slice(), h = t.siblings ? this.rel(t.a, t.b) : Ad, _ = h === jd || h === Nd;
				n && t.siblings && (_ ? y(r, i, 2 * t.b, 2 * t.a, 0) : y(a, o, 2 * t.b, 2 * t.a, 0));
				let v = f[t.a] - d[t.a], b = m[t.a] - p[t.a];
				y(r, i, 2 * t.a + 1, 2 * t.a, v), y(r, i, 2 * t.b + 1, 2 * t.b, v), y(a, o, 2 * t.a + 1, 2 * t.a, b), y(a, o, 2 * t.b + 1, 2 * t.b, b);
				let x = (e, n, s) => {
					y(r, i, 2 * e, 2 * n, d[s] - d[t.a]), y(r, i, 2 * e + 1, 2 * n, f[s] - d[t.a]), y(a, o, 2 * e, 2 * n, p[s] - p[t.a]), y(a, o, 2 * e + 1, 2 * n, m[s] - p[t.a]);
				}, S = (n, r) => {
					let i = (e.followers.get(n) ?? []).find((e) => e.target === r);
					if (i) for (let r of e.kids[n]) {
						let n = i.map.get(r);
						x(r, t.a, r), x(n, t.b, r), e.isGroup[r] && S(r, n);
					}
				};
				return S(t.a, t.b), g(r, i, a, o) ? (s = r, c = i, l = a, u = o, !0) : !1;
			};
			!n(!0) && !n(!1) && g(s, c, l, u);
		}
		this.withLabels = !1;
		for (let e of n) {
			let t = this.pinsOf[e];
			if (!t || e === 0) continue;
			let n = (e) => t.filter((t) => this.pinSide[t] === e && this.has(t)), r = n(0);
			if (r.length > 0) {
				let t = Math.min(...r.map((e) => d[e]));
				for (let e of r) d[e] = t;
				d[e] = t + Sd / 2;
			}
			let i = n(1);
			if (i.length > 0) {
				let t = Math.max(...i.map((e) => d[e]));
				for (let e of i) d[e] = t;
				f[e] = t + Sd / 2;
			}
			let a = n(2);
			if (a.length > 0) {
				let t = Math.min(...a.map((e) => p[e]));
				for (let e of a) p[e] = t;
				p[e] = t + wd;
			}
			let o = n(3);
			if (o.length > 0) {
				let t = Math.max(...o.map((e) => p[e]));
				for (let e of o) p[e] = t;
				m[e] = t + wd;
			}
		}
		let b = dn(), x = dn();
		for (let t of n) {
			if (t === 0 || e.phantom[t]) continue;
			let n = e.ids[t];
			e.isGroup[t] ? x[n] = {
				x: G.x + d[t],
				y: G.y + p[t],
				width: f[t] - d[t],
				height: m[t] - p[t]
			} : b[n] = {
				x: G.x + d[t],
				y: G.y + p[t],
				width: Sd,
				height: Cd
			};
		}
		return {
			nodes: b,
			groups: x
		};
	}
};
function Ld(e, t) {
	let n = Math.max(1, Math.min(t, e.length)), r = [], i = 0;
	for (let t = 0; t < n; t++) {
		let a = Math.floor(e.length / n) + +(t < e.length % n);
		r.push(e.slice(i, i + a)), i += a;
	}
	return r;
}
function Rd(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) for (let n of e) t.push(n);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	return {
		P: t,
		M: n
	};
}
function zd(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) t.push(e);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) n.push(r);
	return {
		P: t,
		M: n
	};
}
function Bd(e) {
	let t = Pd(e, kd);
	return t.edges.map((e) => ({
		from: t.ids[e.u],
		to: t.ids[e.v],
		kind: e.kind === 0 ? "flow" : e.kind === 1 ? "return" : "static"
	}));
}
function Vd(e, t) {
	let n = e.lines, r = t.lines;
	return n.crossings > r.crossings || n.railBends > r.railBends || n.crossings + n.sharedCrossings > r.crossings + r.sharedCrossings || n.railLen > r.railLen * 1.01 || (n.flowAgainst ?? 0) > (r.flowAgainst ?? 0) + Sd + kd.gapFlowX || e.over > t.over * 1.05 ? !1 : n.crossings < r.crossings || n.railBends < r.railBends || n.railLen < r.railLen * .99;
}
function Hd(e, t = {}, n) {
	let r = {
		...kd,
		...t
	}, i = (e) => {
		let t = Infinity, n = Infinity, i = -Infinity, a = -Infinity;
		for (let r of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.min(t, r.x), n = Math.min(n, r.y), i = Math.max(i, r.x + r.width), a = Math.max(a, r.y + r.height);
		return i < t ? 1 : Math.max(1, (i - t) / r.fitW, (a - n) / r.fitH);
	}, a = (t, n, r) => {
		let a = {}, o = Ud(e, {
			...t,
			fold: 0
		}, n, r ? a : void 0);
		if (t.fold <= 0 || i(o) <= 1 + 1e-6 || (n.lines ?? 0) === 0) return r && Object.assign(r, a), o;
		let s = {}, c = {}, l = Ud(e, t, s, r ? c : void 0);
		return i(l) >= i(o) - 1e-6 ? (r && Object.assign(r, a), o) : (Object.assign(n, s), r && Object.assign(r, c), l);
	}, o = (e, t) => (n && Object.assign(n, t), e), s = r.peerCost > 0 && r.usePeers <= 0 ? Zt() : void 0, c = {}, l = {}, u = a(r, c, s ? l : void 0), d = l.layout;
	if (!s || !d || JSON.stringify(u) === JSON.stringify(d)) return o(u, c);
	let f = Bd(e).filter((e) => e.kind === "flow").map((e) => [e.from, e.to]), p = s(e, u, f), m = s(e, d, f), h = Vd({
		lines: m,
		over: i(d)
	}, {
		lines: p,
		over: i(u)
	}), g = (e, t) => ({
		crossings: e.crossings,
		sharedCrossings: e.sharedCrossings,
		bends: e.railBends,
		length: e.railLen,
		against: e.flowAgainst ?? 0,
		over: t
	});
	return c.judged = {
		first: g(p, i(u)),
		stacked: g(m, i(d)),
		taken: h
	}, h ? (m.pin?.(), o(d, {
		...c,
		...l.stats
	})) : (p.pin?.(), o(u, c));
}
function Ud(e, t, n, r) {
	let i = Pd(e, t), a = new Id(i, { ...t }), o = [
		"left",
		"right",
		"top",
		"bottom"
	], s = (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n = 1; n < i.n; n++) {
			let r = n;
			for (; i.parent[r] > 0;) r = i.parent[r];
			let s = a.piece[r] === 0 ? e[n] : a.pinSide[n];
			s >= 0 && t.set(i.ids[n], o[s]);
		}
		return t;
	};
	a.arrangeAll();
	let c = a.pieceLined[0] === !0, l = {
		nodes: dn(),
		groups: dn()
	}, u = a.pinSide.slice(), d, f = u;
	c && (a.improveAll(0), l = a.finish(), u = a.pinSide.slice(), r && t.peerCost > 0 && t.usePeers <= 0 && a.copies.length > 0 && (a.prm.usePeers = 1, a.improveAll(0), d = a.finish(), f = a.pinSide.slice(), a.prm.usePeers = 0));
	let p = [];
	for (let e = +!!c; e < a.pieces.length; e++) a.usePiece(e), a.arrangeRoot(), a.improveAll(0), p.push(a.finish());
	let m = (e) => {
		let t = Infinity, n = -Infinity, r = -Infinity;
		for (let i of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.min(t, i.x), n = Math.max(n, i.x + i.width), r = Math.max(r, i.y + i.height);
		let i = t === Infinity, a = i ? G.x : t, o = i ? G.y : r + 44, s = i ? 1800 : Math.max(1800, n - t), c = a, l = o;
		for (let t of p) {
			let n = 0, r = 0;
			for (let e of [...Object.values(t.nodes), ...Object.values(t.groups)]) n = Math.max(n, e.x + e.width - G.x), r = Math.max(r, e.y + e.height - G.y);
			c > a && c + n > a + s && (c = a, o = l + 44, l = o);
			let i = c - G.x, u = o - G.y;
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
	r && d && (r.layout = m(d), r.stats = { mountSides: s(f) });
	let h = m(l);
	return n && (n.evals = a.evals, n.lines = a.lines, n.copies = a.copies.length, n.mountSides = s(u)), h;
}
// src/layout/zoneScore.ts
function Wd(e) {
	return new Map(e.map((e) => [e.block.id, {
		x: e.x,
		y: e.y,
		width: e.block.width,
		height: e.block.height
	}]));
}
var Gd = 1.6, Kd = 160, qd = 2, Jd = 1, Yd = 2, Xd = 250, Zd = 130, Qd = 2400, $d = 1200, ef = 6.2, tf = 12;
function nf(e, t, n) {
	if (!e?.wrapped || !e.rowOfBlock) return !1;
	let r = e.rowOfBlock.get(t), i = e.rowOfBlock.get(n);
	return r !== void 0 && i !== void 0 && r !== i;
}
function rf(e, t, n, r = !1, i, a = 60) {
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), l = [], u = /* @__PURE__ */ new Set(), d = (t, n) => {
		if ((e.zoneStage.get(t) ?? 0) >= (e.zoneStage.get(n) ?? 0)) return;
		let r = `${t}\0${n}`;
		u.has(r) || (u.add(r), l.push([t, n]));
	};
	for (let n of e.connections) {
		let r = t.get(n.from) ?? n.from, i = t.get(n.to) ?? n.to;
		r !== i && (o.has(r) || o.set(r, /* @__PURE__ */ new Set()), o.has(i) || o.set(i, /* @__PURE__ */ new Set()), o.get(r)?.add(i), o.get(i)?.add(r), n.role === "return" ? c.add(`${r}\0${i}`) : n.role !== "primary" || e.auxiliaryZones.has(r) || e.auxiliaryZones.has(i) || (s.has(r) || s.set(r, /* @__PURE__ */ new Set()), s.get(r)?.add(i), d(r, i)));
	}
	for (let t of e.primaryZonePairs) {
		let n = t.indexOf("\0");
		if (n < 0) continue;
		let r = t.slice(0, n), i = t.slice(n + 1);
		!e.auxiliaryZones.has(r) && !e.auxiliaryZones.has(i) && d(r, i);
	}
	let f = [], p = [];
	for (let e of l) {
		let [t, n] = e;
		(o.get(n)?.size ?? 0) === 1 && c.has(`${n}\0${t}`) && (s.get(n)?.size ?? 0) === 0 && (s.get(t)?.size ?? 0) > 1 ? p.push(e) : f.push(e);
	}
	let m = io(e, t), h = [.../* @__PURE__ */ new Set([...e.zoneStage.keys(), ...t.values()])], g = new Map(h.map((e, t) => [e, t])), _ = (e) => e.flatMap(([e, t]) => {
		let n = g.get(e), r = g.get(t);
		return n !== void 0 && r !== void 0 ? [[n, r]] : [];
	}), v = m.flatMap(({ a: e, b: t, allowed: n }) => {
		let r = g.get(e), i = g.get(t);
		if (r === void 0 || i === void 0) return [];
		let a = new Uint8Array(h.length);
		for (let e of n) {
			let t = g.get(e);
			t !== void 0 && (a[t] = 1);
		}
		return [{
			a: r,
			b: i,
			allowed: n,
			allowedSlots: a
		}];
	});
	return {
		preserveFlow: n,
		wrapped: r,
		horizontalClearance: a,
		...i ? { rowOfBlock: i } : {},
		zoneStage: e.zoneStage,
		auxiliaryZones: e.auxiliaryZones,
		stagePairs: f,
		pendantPairs: p,
		corridors: m,
		slotOf: g,
		slots: Array(h.length),
		placedSlots: new Int32Array(Math.max(16, h.length)),
		stagePairIdx: _(f),
		pendantPairIdx: _(p),
		corridorIdx: v
	};
}
function af(e, t, n, r, i, a, o, s) {
	let c = n - e, l = r - t, u = 0, d = 1, f = (e, t) => {
		if (e === 0) return t > 0;
		let n = t / e;
		if (e < 0) {
			if (n > d) return !1;
			n > u && (u = n);
		} else {
			if (n < u) return !1;
			n < d && (d = n);
		}
		return !0;
	};
	return f(-c, e - i) && f(c, a - e) && f(-l, t - o) && f(l, s - t) && u + 1e-12 < d;
}
function of(e, t) {
	let n = t.x + t.block.width, r = t.y + t.block.height;
	return e.maxX <= t.x || e.minX >= n || e.maxY <= t.y || e.minY >= r ? !1 : af(e.ax, e.ay, e.bx, e.by, t.x, n, t.y, r);
}
function sf(e) {
	e.ax = e.source.x + e.sourceX, e.ay = e.source.y + e.sourceY[e.source.flip], e.bx = e.target.x + e.targetX, e.by = e.target.y + e.targetY[e.target.flip], e.minX = Math.min(e.ax, e.bx), e.maxX = Math.max(e.ax, e.bx), e.minY = Math.min(e.ay, e.by), e.maxY = Math.max(e.ay, e.by);
}
function cf(e) {
	for (let t of e) sf(t);
}
function lf(e) {
	let t = e.open[e.source.flip * 2 + e.target.flip], n = e.bx - e.ax, r = e.by - e.ay, i = Kd;
	return (t & 1 && n > 0 || t & 2 && n < 0) && (i = Math.min(i, Math.abs(r))), (t & 4 && r > 0 || t & 8 && r < 0) && (i = Math.min(i, Math.abs(n))), i;
}
var uf = (e, t, n, r) => (t ? n : r)[e.role === "primary" ? 0 : e.role === "return" ? 1 : 2], df = (e, t) => uf(e, t, [
	1.2,
	.7,
	.5
], [
	1,
	.85,
	.7
]), ff = (e, t) => uf(e, t, [
	1.2,
	.75,
	.6
], [
	1,
	.8,
	.75
]);
function pf(e, t, n) {
	let r = e.bx - e.ax, i = Math.hypot(r, e.by - e.ay);
	if (e.role === "return") return lf(e) * .6 + i * .15;
	if (e.role === "static") {
		let t = e.auxTouch ? .35 : .05, n = e.auxTouch ? 1 : .3;
		return lf(e) * n + i * t;
	}
	let a = nf(n, e.source.block.id, e.target.block.id) ? 0 : t ? r <= 0 ? 2200 + -r * 4 : r < 40 ? (40 - r) * 10 : 0 : r < -30 ? 450 + -r * .45 : r < 0 ? 120 : 0;
	return lf(e) * (t ? 2.5 : qd) + i + Math.max(0, i - 700) + a;
}
function mf(e) {
	if (e.role === "return" || e.role === "static" && !e.auxTouch) return 0;
	let t = Math.max(0, Math.abs(e.by - e.ay) - Math.max(0, e.bx - e.ax));
	return e.role === "static" ? t * .25 : t;
}
function hf(e, t, n) {
	return e.maxX < t.minX || t.maxX < e.minX || e.maxY < t.minY || t.maxY < e.minY ? 0 : e.fromIdx !== t.fromIdx && e.fromIdx !== t.toIdx && e.toIdx !== t.fromIdx && e.toIdx !== t.toIdx && ki(e, t) ? Xd * Math.min(df(e, n), df(t, n)) : 0;
}
var gf = 260, _f = 12, vf = 160, yf = 95;
function bf(e, t) {
	let n = t.x, r = n + t.block.width, i = t.y, a = i + t.block.height;
	if (e.maxX <= n || e.minX >= r || e.maxY <= i || e.minY >= a) return 0;
	let o = e.ay > i && e.ay < a, s = e.by > i && e.by < a, c = e.ax > n && e.ax < r, l = e.bx > n && e.bx < r, u = o || l, d = c || s;
	if (u && d) {
		let t = o && s ? 2 * Math.min(Math.min(e.ay, e.by) - i + _f, a + _f - Math.max(e.ay, e.by)) : 2 * Math.min(Math.min(e.ax, e.bx) - n + _f, r + _f - Math.max(e.ax, e.bx));
		return gf + Math.max(0, t);
	}
	return u || d ? af(e.ax, e.ay, e.bx, e.by, n, r, i, a) ? vf : yf : af(e.ax, e.ay, e.bx, e.by, n, r, i, a) ? Zd : 0;
}
function xf(e, t, n) {
	let r = 0, i = ff(e, n);
	for (let n of t) n !== e.source && n !== e.target && (r += bf(e, n) * i);
	return r;
}
function Sf(e, t, n) {
	let r = 0, i = 3.5;
	for (let a of e) if (!nf(n, a.source.block.id, a.target.block.id)) for (let e of t) {
		if (e === a.source || e === a.target || n?.wrapped && n.rowOfBlock && nf(n, a.source.block.id, e.block.id) && nf(n, a.target.block.id, e.block.id)) continue;
		let t = e.x - i, o = e.x + e.block.width + i, s = e.y - i, c = e.y + e.block.height + i;
		if (a.maxX <= t || a.minX >= o || a.maxY <= s || a.minY >= c) continue;
		let l = a.ay > s && a.ay < c || a.bx > t && a.bx < o, u = a.ax > t && a.ax < o || a.by > s && a.by < c;
		l && u && r++;
	}
	return r;
}
function Cf(e, t) {
	let n = 0;
	for (let r of e) {
		if (r.role !== "primary" || nf(t, r.source.block.id, r.target.block.id)) continue;
		let e = r.bx - r.ax, i = r.by - r.ay, a = r.open[r.source.flip * 2 + r.target.flip] ?? 0, o = e > 16 && !!(a & 1) || e < -16 && !!(a & 2), s = i > 36 && !!(a & 4) || i < -36 && !!(a & 8);
		!o && !s && n++;
	}
	return n;
}
function wf(e, t) {
	let n = 0, r = 0;
	for (let i of e) {
		if (nf(t, i.source.block.id, i.target.block.id)) continue;
		n++;
		let e = i.bx - i.ax;
		e > 0 && e >= Math.abs(i.by - i.ay) && r++;
	}
	return n === 0 ? 1 : r / n;
}
var Tf = 0, Ef = /* @__PURE__ */ new Float64Array(), Df = /* @__PURE__ */ new Float64Array(), Of = /* @__PURE__ */ new Int32Array(), kf = /* @__PURE__ */ new Uint8Array(), Af = /* @__PURE__ */ new Float64Array(), jf = /* @__PURE__ */ new Float64Array(), Mf = /* @__PURE__ */ new Float64Array(), Nf = /* @__PURE__ */ new Float64Array();
function Pf(e) {
	if (e <= Tf) return;
	let t = Math.max(64, e * 2);
	Tf = t, Ef = new Float64Array(t * 5), Df = new Float64Array(t * 5), Of = new Int32Array(t), kf = new Uint8Array(t), Af = new Float64Array(t), jf = new Float64Array(t), Mf = new Float64Array(t), Nf = new Float64Array(t);
}
function Ff() {
	return {
		jogs: 0,
		portWindings: 0,
		primaryPortWindings: 0,
		sharedCrossings: 0,
		orthoPrimaryCrossings: 0
	};
}
function If(e, t, n = !1) {
	let r = e.length;
	if (r === 0) return Ff();
	Pf(r);
	let i = Ef, a = Df, o = Of, s = kf, c = Af, l = jf, u = Mf, d = Nf, f = 0, p = 0, m = 0, h = t.length, g = (e, n, r, i, a) => {
		for (let o = 0; o < h; o++) {
			let s = t[o];
			if (s !== e.source && s !== e.target && s.x < r && s.x + s.block.width > n && s.y < a && s.y + s.block.height > i) return !1;
		}
		return !0;
	}, _ = 0, v = (e, t, n, r, f, p, m = 0, h = 0, g = 0, v = 0, y = 0, b = 0) => {
		let x = _;
		o[e] = x, s[e] = t, i[x] = n, a[x] = r, i[x + 1] = f, a[x + 1] = p;
		let S = Math.min(n, f), C = Math.max(n, f), w = Math.min(r, p), T = Math.max(r, p);
		t >= 3 && (i[x + 2] = m, a[x + 2] = h, S = Math.min(S, m), C = Math.max(C, m), w = Math.min(w, h), T = Math.max(T, h)), t >= 4 && (i[x + 3] = g, a[x + 3] = v, S = Math.min(S, g), C = Math.max(C, g), w = Math.min(w, v), T = Math.max(T, v)), t >= 5 && (i[x + 4] = y, a[x + 4] = b, S = Math.min(S, y), C = Math.max(C, y), w = Math.min(w, b), T = Math.max(T, b)), c[e] = S, l[e] = C, u[e] = w, d[e] = T, _ = x + t;
	};
	for (let t = 0; t < r; t++) {
		let r = e[t], i = r.sourceFree[r.source.flip] ?? 0, a = r.targetFree[r.target.flip] ?? 0, o = r.source.x, s = o + r.source.block.width, c = r.source.y, l = c + r.source.block.height, u = r.target.x, d = u + r.target.block.width, h = r.target.y, _ = h + r.target.block.height, y = Math.min(r.ax, r.bx), b = Math.max(r.ax, r.bx), x = Math.min(r.ay, r.by), S = Math.max(r.ay, r.by), C = s <= u && !!(i & 1) && !!(a & 2) && g(r, s, u, x - 2, S + 2), w = !C && d <= o && !!(i & 2) && !!(a & 1) && g(r, d, o, x - 2, S + 2);
		if (C || w) {
			let e = Math.abs(r.by - r.ay);
			if (e >= .5 && e <= 120 && f++, e < .5) v(t, 2, r.ax, r.ay, r.bx, r.by);
			else {
				let e = C ? (s + u) / 2 : (d + o) / 2;
				v(t, 4, r.ax, r.ay, e, r.ay, e, r.by, r.bx, r.by);
			}
			continue;
		}
		if (n && (s <= u && (i & 1 || a & 2) && g(r, s, u, x - 2, S + 2) || d <= o && (i & 2 || a & 1) && g(r, d, o, x - 2, S + 2))) {
			let e = Math.abs(r.by - r.ay);
			e >= .5 && e <= 120 && f++;
		}
		let T = l <= h && !!(i & 4) && !!(a & 8) && g(r, y - 2, b + 2, l, h), E = !T && _ <= c && !!(i & 8) && !!(a & 4) && g(r, y - 2, b + 2, _, c);
		if (T || E) {
			let e = Math.abs(r.bx - r.ax);
			if (e >= .5 && e <= 120 && f++, e < .5) v(t, 2, r.ax, r.ay, r.bx, r.by);
			else {
				let e = T ? (l + h) / 2 : (_ + c) / 2;
				v(t, 4, r.ax, r.ay, r.ax, e, r.bx, e, r.bx, r.by);
			}
			continue;
		}
		if ((r.bx > s && i & 1 || r.bx < o && i & 2) && (r.ay < h && a & 8 || r.ay > _ && a & 4) && g(r, y, b, r.ay - 2, r.ay + 2) && g(r, r.bx - 2, r.bx + 2, x, S)) {
			v(t, 3, r.ax, r.ay, r.bx, r.ay, r.bx, r.by);
			continue;
		}
		if ((r.by > l && i & 4 || r.by < c && i & 8) && (r.ax < u && a & 2 || r.ax > d && a & 1) && g(r, r.ax - 2, r.ax + 2, x, S) && g(r, y, b, r.by - 2, r.by + 2)) {
			v(t, 3, r.ax, r.ay, r.ax, r.by, r.bx, r.by);
			continue;
		}
		let D = (e, n, f, p, m) => {
			if ((i & e) === 0 || (a & e) === 0) return !1;
			let C = p < 0 ? n > f : n < f, w = p < 0 ? f > n : f < n;
			if (m) {
				if (C && r.ax >= u && r.ax <= d || w && r.bx >= o && r.bx <= s) return !1;
				let e = Math.min(n, f), i = Math.max(n, f);
				if (!g(r, y, b, p < 0 ? e - 16 : e, p < 0 ? i : i + 16)) return !1;
				let a = (p < 0 ? e : i) + p * 14;
				return v(t, 4, r.ax, r.ay, r.ax, a, r.bx, a, r.bx, r.by), !0;
			}
			if (C && r.ay >= h && r.ay <= _ || w && r.by >= c && r.by <= l) return !1;
			let T = Math.min(n, f), E = Math.max(n, f);
			if (!g(r, p < 0 ? T - 16 : T, p < 0 ? E : E + 16, x, S)) return !1;
			let D = (p < 0 ? T : E) + p * 14;
			return v(t, 4, r.ax, r.ay, D, r.ay, D, r.by, r.bx, r.by), !0;
		};
		if (D(8, c, h, -1, !0) || D(4, l, _, 1, !0) || D(2, o, u, -1, !1) || D(1, s, d, 1, !1)) continue;
		p++, r.role === "primary" && m++;
		let O = r.by < r.ay ? c - 14 : l + 14, k = r.ax < r.bx ? u - 14 : d + 14;
		v(t, 5, r.ax, r.ay, r.ax, O, k, O, k, r.by, r.bx, r.by);
	}
	let y = 0, b = 0;
	for (let t = 0; t < r; t++) {
		let n = e[t], f = o[t], p = f + s[t] - 1, m = c[t], h = l[t], g = u[t], _ = d[t], v = n.fromIdx, x = n.toIdx, S = n.role === "primary";
		for (let C = t + 1; C < r; C++) {
			let t = e[C], r = t.fromIdx, w = t.toIdx, T = +(v === r) + +(v === w) + +(x === r) + +(x === w);
			if (T === 2 || T === 0 && (!S || t.role !== "primary")) continue;
			let E = 0;
			if (h >= c[C] && l[C] >= m && _ >= u[C] && d[C] >= g) {
				let e = o[C], t = e + s[C] - 1;
				for (let n = f; n < p; n++) {
					let r = i[n], o = a[n], s = i[n + 1], c = a[n + 1], l = s - r, u = c - o;
					for (let n = e; n < t; n++) {
						let e = i[n], t = a[n], d = i[n + 1], f = a[n + 1];
						if ((l * (t - o) - u * (e - r)) * (l * (f - o) - u * (d - r)) >= -1e-6) continue;
						let p = d - e, m = f - t;
						(p * (o - t) - m * (r - e)) * (p * (c - t) - m * (s - e)) < -1e-6 && E++;
					}
				}
			}
			if (E > 0) T === 1 ? y += E : b += E;
			else if (T === 1) {
				let e = v === r, i = e ? n.ax : n.bx, a = e ? n.ay : n.by, o = e ? n.bx : n.ax, s = e ? n.by : n.ay, c = e ? t.bx : t.ax, l = e ? t.by : t.ay, u = o - i, d = c - i, f = s - a, p = l - a;
				u * d > 0 && Math.abs(u) > 40 && Math.abs(d) > 40 && f * p > 0 && (Math.abs(u) + 40 < Math.abs(d) && Math.abs(f) > Math.abs(p) + 24 || Math.abs(d) + 40 < Math.abs(u) && Math.abs(p) > Math.abs(f) + 24) && y++;
			}
		}
	}
	return {
		jogs: f,
		portWindings: p,
		primaryPortWindings: m,
		sharedCrossings: y,
		orthoPrimaryCrossings: b
	};
}
function Lf(e) {
	if (e.length === 0) return {
		width: 0,
		height: 0
	};
	let t = Infinity, n = -Infinity, r = Infinity, i = -Infinity;
	for (let a of e) t = Math.min(t, a.x), n = Math.max(n, a.x + a.block.width), r = Math.min(r, a.y), i = Math.max(i, a.y + a.block.height);
	return {
		width: n - t,
		height: i - r
	};
}
var Rf = /* @__PURE__ */ new Int32Array(64), zf = /* @__PURE__ */ new Uint8Array(64);
function Bf(e, t) {
	let { slots: n, slotOf: r } = t;
	n.fill(void 0), t.placedSlots.length < e.length && (t.placedSlots = new Int32Array(e.length));
	let { placedSlots: i } = t;
	for (let t = 0; t < e.length; t++) {
		let a = e[t];
		if (!a) {
			i[t] = -1;
			continue;
		}
		let o = r.get(a.block.id);
		o === void 0 ? i[t] = -1 : (n[o] = a, i[t] = o);
	}
}
function Vf(e, t, n) {
	let { slots: r, placedSlots: i, corridorIdx: a } = t, o = 0;
	for (let s = 0; s < a.length; s++) {
		let c = a[s];
		if (!c) continue;
		let l = r[c.a], u = r[c.b];
		if (!l || !u || n && nf(t, l.block.id, u.block.id)) continue;
		let d = l.x + l.block.width / 2, f = u.x + u.block.width / 2, p = Math.min(d, f), m = Math.max(d, f), h = Math.min(l.y, u.y), g = Math.max(l.y + l.block.height, u.y + u.block.height);
		for (let r = 0; r < e.length; r++) {
			let a = e[r], s = i[r] ?? -1;
			if (!a || a === l || a === u || s >= 0 && c.allowedSlots[s] === 1 || n && (nf(t, l.block.id, a.block.id) || nf(t, u.block.id, a.block.id))) continue;
			let d = a.x + a.block.width / 2;
			d > p && d < m && a.y < g && a.y + a.block.height > h && o++;
		}
	}
	return o;
}
function Hf(e, t) {
	if (!t?.preserveFlow) return 0;
	let { slots: n, stagePairIdx: r, pendantPairIdx: i } = t, a = t.wrapped && t.rowOfBlock !== void 0;
	Bf(e, t);
	let o = 0, s = (e, r) => {
		for (let i = 0; i < e.length; i++) {
			let s = e[i];
			if (!s) continue;
			let c = n[s[0]], l = n[s[1]];
			if (!c || !l || a && nf(t, c.block.id, l.block.id)) continue;
			let u = r(c, l);
			u > 0 && (o += Qd + u * 3);
		}
	};
	return s(r, (e, n) => e.x + e.block.width + t.horizontalClearance - n.x), s(i, (e, t) => e.x - t.x), o + Vf(e, t, a) * $d;
}
var Uf = 0, Wf = 0;
function Gf(e, t) {
	let n = 0, r = 0;
	if (e.length > 0) {
		let t = Infinity, i = -Infinity, a = Infinity, o = -Infinity;
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			r.x < t && (t = r.x);
			let s = r.x + r.block.width;
			s > i && (i = s), r.y < a && (a = r.y);
			let c = r.y + r.block.height;
			c > o && (o = c);
		}
		n = i - t, r = o - a;
	}
	let i = (Yd - n / Math.max(1, r)) / 1, a = t ? .35 : 0, o = t ? Math.max(0, n - r * ef) * 3.5 : 0;
	Uf = Math.max(n, r * Gd) * 1.2 + o, Wf = Jd * Math.min(1, Math.max(a, i));
}
function Kf(e, t, n) {
	let r = n?.preserveFlow ?? !1;
	Gf(t, r);
	let i = Wf, a = Uf + Hf(t, n);
	for (let o = 0; o < e.length; o++) {
		let s = e[o];
		if (s) {
			sf(s), a += pf(s, r, n) + mf(s) * i + xf(s, t, r);
			for (let t = 0; t < o; t++) {
				let n = e[t];
				n && (a += hf(s, n, r));
			}
		}
	}
	return a;
}
var qf = (e, t, n) => e.source === t || e.target === t || e.source === n || e.target === n;
function Jf(e, t, n, r, i, a) {
	let o = a?.preserveFlow ?? !1;
	Gf(t, o);
	let s = Wf, c = Uf + Hf(t, a), l = e.length;
	l > Rf.length && (Rf = new Int32Array(l * 2), zf = new Uint8Array(l * 2));
	let u = 0;
	for (let t = 0; t < l; t++) {
		let a = e[t];
		if (qf(a, n, r)) zf[t] = 1, Rf[u++] = t, i && sf(a);
		else {
			zf[t] = 0;
			let e = ff(a, o);
			c += bf(a, n) * e, r && (c += bf(a, r) * e);
		}
		c += mf(a) * s;
	}
	for (let n = 0; n < u; n++) {
		let r = Rf[n], i = e[r];
		c += pf(i, o, a) + xf(i, t, o);
		for (let t = 0; t < l; t++) t !== r && (t > r || zf[t] === 0) && (c += hf(i, e[t], o));
	}
	return c;
}
function Yf(e, t, n, r, i, a, o, s) {
	e.x = t, e.y = n, e.flip = r, i && (i.x = a, i.y = o, i.flip = s);
}
function Xf(e, t, n) {
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i && qf(i, t, n) && sf(i);
	}
}
function Zf(e, t, n, r, i, a, o, s = 0, c = 0, l = 0, u, d = 60, f = 34) {
	let p = n.x, m = n.y, h = n.flip, g = o ? o.x : 0, _ = o ? o.y : 0, v = o ? o.flip : 0;
	Yf(n, r, i, a, o, s, c, l);
	let y = $c(n, t, d, f) && (!o || $c(o, t, d, f));
	if (Yf(n, p, m, h, o, g, _, v), !y) return NaN;
	let b = Jf(e, t, n, o, !1, u);
	return Yf(n, r, i, a, o, s, c, l), Jf(e, t, n, o, !0, u) - b;
}
function Qf(e, t, n) {
	let r = e.nodes.get(t);
	if (!r) return 0;
	let i = r.x + r.width / 2, a = n ? sl(e, r, t) : r.y, o = a + 50, s = 15;
	for (let [c, l] of e.nodes) {
		if (c === t) continue;
		let u = n ? sl(e, l, c) : l.y;
		if (o > u && o < u + l.height && (l.x > r.x ? s &= -2 : l.x < r.x && (s &= -3)), i > l.x && i < l.x + l.width && (u > a ? s &= -5 : u < a && (s &= -9)), s === 0) break;
	}
	return s;
}
function $f(e, t) {
	let n = (e, t) => e & 1 & t >> 1 & 1 | e & 2 & t << 1 & 2 | e & 4 & t >> 1 & 4 | e & 8 & t << 1 & 8;
	return [
		n(e[0], t[0]),
		n(e[0], t[1]),
		n(e[1], t[0]),
		n(e[1], t[1])
	];
}
function ep(e, t, n = oo(e)) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = 0;
	for (let e of t) for (let [t, n] of e.block.nodes) r.set(t, {
		idx: a++,
		p: e,
		x: n.x + n.width / 2,
		y: [n.y + 50, sl(e.block, n, t) + 50],
		free: [Qf(e.block, t, 0), Qf(e.block, t, 1)]
	}), i.set(t, e.block.id);
	let o = [];
	for (let e = 0; e < n.connections.length; e++) {
		let t = n.connections[e], a = r.get(t.from), s = r.get(t.to);
		if (!a || !s || a.p === s.p) continue;
		let c = n.auxiliaryZones.has(a.p.block.id) || n.auxiliaryZones.has(s.p.block.id);
		o.push({
			role: Qa(t, n, i) ? "return" : t.role,
			auxTouch: c,
			source: a.p,
			target: s.p,
			sourceX: a.x,
			targetX: s.x,
			sourceY: a.y,
			targetY: s.y,
			from: t.from,
			to: t.to,
			fromIdx: a.idx,
			toIdx: s.idx,
			open: $f(a.free, s.free),
			sourceFree: a.free,
			targetFree: s.free,
			ax: 0,
			ay: 0,
			bx: 0,
			by: 0,
			minX: 0,
			maxX: 0,
			minY: 0,
			maxY: 0
		});
	}
	return o;
}
function tp(e, t) {
	if (Math.abs(e.ay - e.by) >= .5 && Math.abs(e.ax - e.bx) >= .5) return !1;
	for (let n of t) if (n !== e.source && n !== e.target) {
		if (of(e, n)) return !1;
		let t = n.y - (n.block.groups.size === 0 ? n.block.loopRoom : 0), r = n.y + n.block.height;
		if (Math.abs(e.ay - e.by) < .5 && e.maxX > n.x - tf && e.minX < n.x + n.block.width + tf && e.ay > t - tf && e.ay < r + tf || Math.abs(e.ax - e.bx) < .5 && e.maxY > t - tf && e.minY < r + tf && e.ax > n.x - tf && e.ax < n.x + n.block.width + tf) return !1;
	} else for (let [t, r] of n.block.nodes) {
		if (t === e.from || t === e.to) continue;
		let i = n.block.nodeLoopRoom.get(t) ?? 0, a = n.x + r.x, o = n.y + (n.flip ? sl(n.block, r, t) : r.y) - i;
		if (e.maxX > a && e.minX < a + r.width && e.maxY > o && e.minY < o + r.height + i) return !1;
	}
	return !0;
}
function np(e, t, n, r) {
	let i = 0;
	for (let a of e) (!n || a.source === n || a.target === n || r !== void 0 && (a.source === r || a.target === r)) && tp(a, t) && i++;
	return i;
}
function rp(e, t, n, r) {
	let i = ji(e, t);
	return i === 0 ? 0 : r ? i * 180 + Ni(n.connections, t) * 440 : i * 180;
}
function ip(e, t) {
	let n = 0;
	for (let r of e) r.role === "primary" && (nf(t, r.source.block.id, r.target.block.id) || r.bx <= r.ax && n++);
	return n;
}
function ap(e) {
	let t = {};
	if (e.length === 0) return {
		nodes: t,
		groups: {}
	};
	let n = Infinity, r = Infinity;
	for (let t = 0; t < e.length; t++) {
		let i = e[t];
		i.x < n && (n = i.x), i.y < r && (r = i.y);
	}
	for (let i = 0; i < e.length; i++) {
		let a = e[i], o = Math.round(a.x - n + G.x), s = Math.round(a.y - r + G.y), { block: c } = a;
		for (let [e, n] of c.nodes) t[e] = {
			x: o + n.x,
			y: s + (a.flip ? sl(c, n, e) : n.y),
			width: n.width,
			height: n.height
		};
	}
	return {
		nodes: t,
		groups: {}
	};
}
function op(e, t, n, r, i, a = {}) {
	cf(n);
	let o = a.mode ?? "full", s = a.layout ?? (o === "full" ? dl(t) : ap(t)), c = o === "intrusion" ? a.preserveFlowOverride ?? !0 : o === "full" ? i.preserveFlow : a.preserveFlowOverride ?? i.preserveFlow, l = Kf(n, t, i) + rp(e, s, r, c), u = 0;
	if (a.entryMask && (o === "flip" || o === "full")) for (let e = 0; e < t.length; e++) a.entryMask[e] === 1 && t[e]?.flip === 1 && (u += 120);
	if (o === "flip") return l + u;
	let d = Lf(t), f = d.width / Math.max(1, d.height);
	if (o === "intrusion") return l + (a.intrusions ?? 0) * 4200 + (f < 1.35 ? (1.35 - f) * 1e4 : 0);
	if (o === "staged") return l + (f < 1.2 ? (1.2 - f) * 35e3 : 0) - np(n, t) * 120;
	let p = mn([...Object.values(s.nodes), ...Object.values(s.groups)]), m = p.width / Math.max(1, p.height), h = t.length, g = h >= 7 ? 1.28 : 1.08, _ = i.preserveFlow && (f < g || m < 1.08) ? Math.max(g - f, 1.08 - m) * 35e3 : 0, v = a.columnsCount ?? 0, y = a.allFlippable ?? !1, b = a.firstAuxIdx ?? -1, x = a.hasNestedGroups ?? !1, S = v >= 4 ? 2.28 : 2.05, C = v >= 4 ? 2.48 : 1.85, w = Math.max(1.5, m), T = i.preserveFlow && (y || b < 0) ? b >= 0 ? w < S ? (S - w) * 2e4 : 0 : w < C ? (C - w) * 18e3 : 0 : 0, E = 0;
	if (i.preserveFlow && b >= 0 && !x) {
		for (let e of n) if (!nf(i, e.source.block.id, e.target.block.id)) {
			if (e.role !== "return") {
				let t = Math.hypot(e.bx - e.ax, e.by - e.ay);
				t > 1900 && (E += (t - 1900) * 1.5);
			}
			if (e.role === "primary") for (let n of t) n !== e.source && n !== e.target && of(e, n) && (E += 120);
		}
	}
	let D = i.preserveFlow ? wf(n, i) : 1, O = i.preserveFlow && h <= 6 && D < .5 ? (.5 - D) * 25e3 : 0, k = i.preserveFlow && h <= 6 && (x || b >= 0) ? If(n, t) : Ff(), A = i.preserveFlow && b >= 0 && h <= 6 ? Ni(r.connections, s) * 350 : 0, j = x ? k.orthoPrimaryCrossings * 900 + k.sharedCrossings * 450 + k.jogs * 360 + k.primaryPortWindings * 260 : k.portWindings * 200, M = i.preserveFlow ? Sf(n, t, i) * (x ? 2800 : 800) + E + A + (b < 0 ? Cf(n, i) * 430 : 0) + O + j : 0, N = 0;
	if (i.preserveFlow) {
		let e = new Map(t.map((e) => [e.block.id, e]));
		for (let [t, n] of i.stagePairs) {
			if (nf(i, t, n)) continue;
			let r = e.get(t), a = e.get(n);
			r && a && r.x + r.block.width + 60 > a.x && (N += 6e3);
		}
		h >= 7 && (N += ao(i.corridors, Wd(t), i.wrapped ? i.rowOfBlock : void 0) * 4200 + Ni(r.connections, s) * 420);
	}
	let P = 0;
	if (!i.preserveFlow) {
		let e = t.reduce((e, t) => e + t.block.width * t.block.height, 0) / Math.max(1, d.width * d.height);
		e < .54 && (P = (.54 - e) * 12e3);
	}
	return l + u + M + P + N + _ + T - np(n, t) * 120;
}
function sp(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = [], a = [], o = [], s = [];
	e.forEach((e, t) => {
		for (let [n, c] of e.block.nodes) r.set(n, i.length), i.push(t), a.push(c.x + c.width / 2), o.push(c.y + 50), s.push(sl(e.block, c, n) + 50);
	});
	let c = i.length, l = new Int32Array(i), u = new Float64Array(a), d = new Float64Array(o), f = new Float64Array(s), p = new Float64Array(e.length), m = new Float64Array(e.length), h = [], g = [], _ = [];
	for (let [e, i] of t) {
		let t = r.get(e), a = r.get(i);
		t !== void 0 && a !== void 0 && (h.push(t), g.push(a), _.push(+(n.byPair.get(Z(e, i))?.role === "primary")));
	}
	let v = h.length, y = new Int32Array(h), b = new Int32Array(g), x = new Uint8Array(_), S = new Float64Array(v), C = new Float64Array(v), w = new Float64Array(v), T = new Float64Array(v), E = new Float64Array(v), D = new Float64Array(v), O = new Float64Array(v), k = new Float64Array(v), A = (e) => {
		let t = Infinity, n = Infinity;
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			i && (i.x < t && (t = i.x), i.y < n && (n = i.y));
		}
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			i && (p[r] = Math.round(i.x - t + G.x), m[r] = Math.round(i.y - n + G.y));
		}
		for (let t = 0; t < v; t++) {
			let n = y[t] ?? 0, r = b[t] ?? 0, i = l[n] ?? 0, a = l[r] ?? 0, o = e[i]?.flip === 1, s = e[a]?.flip === 1, c = (p[i] ?? 0) + (u[n] ?? 0), h = (m[i] ?? 0) + ((o ? f[n] : d[n]) ?? 0), g = (p[a] ?? 0) + (u[r] ?? 0), _ = (m[a] ?? 0) + ((s ? f[r] : d[r]) ?? 0);
			S[t] = c, C[t] = h, w[t] = g, T[t] = _, E[t] = Math.min(c, g), D[t] = Math.max(c, g), O[t] = Math.min(h, _), k[t] = Math.max(h, _);
		}
	}, j = (e, t) => {
		if ((D[e] ?? 0) <= (E[t] ?? 0) || (D[t] ?? 0) <= (E[e] ?? 0) || (k[e] ?? 0) <= (O[t] ?? 0) || (k[t] ?? 0) <= (O[e] ?? 0)) return !1;
		let n = S[e] ?? 0, r = C[e] ?? 0, i = (w[e] ?? 0) - n, a = (T[e] ?? 0) - r, o = S[t] ?? 0, s = C[t] ?? 0, c = w[t] ?? 0, l = T[t] ?? 0, u = i * (s - r) - a * (o - n), d = i * (l - r) - a * (c - n);
		if (u > 0 ? d >= 0 : !(u < 0) || d <= 0) return !1;
		let f = c - o, p = l - s, m = f * (r - s) - p * (n - o), h = f * ((T[e] ?? 0) - s) - p * ((w[e] ?? 0) - o);
		return m > 0 ? h < 0 : m < 0 && h > 0;
	};
	A(e);
	let M = new Uint8Array(e.length);
	for (let t = 0; t < e.length; t++) (e[t]?.block.groups.size ?? 0) > 1 && (M[t] = 1);
	let N = 0, P = 0, F = [], I = [], L = [];
	if (c >= 4) for (let e = 0; e < v; e++) {
		let t = y[e] ?? 0, n = b[e] ?? 0, r = l[t] ?? 0, i = r === (l[n] ?? 0), a = x[e] === 1;
		for (let o = e + 1; o < v; o++) {
			let s = y[o] ?? 0, c = b[o] ?? 0;
			if (t === s || t === c || n === s || n === c) continue;
			let u = a && x[o] === 1;
			i && M[r] === 0 && r === (l[s] ?? 0) && r === (l[c] ?? 0) ? j(e, o) && (N++, u && P++) : (F.push(e), I.push(o), L.push(+!!u));
		}
	}
	let R = new Int32Array(F), z = new Int32Array(I), B = new Uint8Array(L), V = R.length, ee = /* @__PURE__ */ new Map();
	for (let t of e) ee.set(t.block.id, {
		x: t.x,
		y: t.y,
		width: t.block.width,
		height: t.block.height
	});
	return {
		segCount: v,
		totalNodes: c,
		syncAndCountCrossings(e) {
			A(e);
			let t = N, n = P;
			for (let e = 0; e < V; e++) j(R[e] ?? 0, z[e] ?? 0) && (t++, B[e] === 1 && n++);
			return {
				totalCross: t,
				priCross: n
			};
		},
		countIntrusions(e, t, n) {
			for (let t of e) {
				let e = ee.get(t.block.id);
				e && (e.x = t.x, e.y = t.y);
			}
			return ao(t, ee, n);
		}
	};
}
function cp(e, t, n, r, i) {
	let { totalCross: a, priCross: o } = e.syncAndCountCrossings(t), s = 0, { corridors: c } = r;
	c.length > 0 && (r.wrapped && r.rowOfBlock ? s = e.countIntrusions(t, c, r.rowOfBlock) : (Bf(t, r), s = Vf(t, r, !1)));
	let l = Lf(t), u = l.width / Math.max(1, l.height), d = u < 1.28 ? (1.28 - u) * 35e3 : 0;
	return Kf(n, t, r) * .45 + a * 420 + s * 4200 + o * 700 + i * 8e3 + d;
}
// src/layout/zoneFinish.ts
var lp = [
	128,
	64,
	32,
	16,
	8,
	4
], up = 4, dp = 8, fp = 140, pp = 30, mp = 98, hp = 120;
function gp(e, t, n = 34) {
	return e === "x" ? {
		across: "y",
		size: "width",
		acrossSize: "height",
		clearance: t,
		acrossClearance: n
	} : {
		across: "x",
		size: "height",
		acrossSize: "width",
		clearance: n,
		acrossClearance: t
	};
}
function _p(e, t, n, r, i, a, o, s = 34) {
	return Zf(e, t, n, r, i, n.flip, void 0, 0, 0, 0, a, o, s);
}
function vp(e, t, n, r = 60, i = 34) {
	let a = Kf(e, t, n), o = a, s = n?.preserveFlow ?? !1, c = s ? Sf(e, t, n) : 0, l = /* @__PURE__ */ new Map(), u = (e, t) => {
		let n = l.get(e);
		n || (n = /* @__PURE__ */ new Set(), l.set(e, n)), n.add(t);
	};
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		u(n.source, n.target), u(n.target, n.source);
	}
	let d = (l, u, d, f) => {
		let p = l.x, m = l.y;
		if (u === p && d === m || Math.abs(u - p) > fp || Math.abs(d - m) > fp) return;
		let h = _p(e, t, l, u, d, n, r, i);
		if (!Number.isNaN(h)) {
			if (a + h <= o + f) {
				let r = s ? Sf(e, t, n) : 0;
				if (r <= c) {
					a += h, o = Math.min(o, a), c = r;
					return;
				}
			}
			l.x = p, l.y = m, Xf(e, l, void 0);
		}
	};
	for (let e = 0; e < 3; e++) for (let e = 0; e < t.length; e++) {
		let n = t[e], r = l.get(n);
		for (let i = 0; i < t.length; i++) {
			if (e === i) continue;
			let a = t[i], o = !s || r?.has(a) ? pp : 0, c = a.block.height, l = n.block.height;
			d(n, n.x, a.y, o), d(n, n.x, a.y + c - l, o), d(n, n.x, a.y + (c - l) / 2, o), d(n, a.x, n.y, o);
		}
	}
}
function yp(e, t, n, r = 60, i = 34) {
	cf(e);
	let a = (e, t) => e.role === "primary" ? 1 : e.role === "return" ? .08 : e.auxTouch && n?.auxiliaryZones.has(t) ? .8 : .05;
	for (let o = 0; o < 10; o++) {
		let o = !1;
		for (let s of t) {
			let c = 0, l = 0, u = 0;
			for (let t of e) {
				let e = a(t, s.block.id);
				t.source === s ? (c += (t.bx - t.sourceX) * e, l += (t.by - t.sourceY[s.flip]) * e, u += e) : t.target === s && (c += (t.ax - t.targetX) * e, l += (t.ay - t.targetY[s.flip]) * e, u += e);
			}
			if (u === 0) continue;
			let d = {
				x: c / u,
				y: l / u
			};
			for (let a of ["x", "y"]) for (let c of lp) for (;;) {
				let l = d[a] - s[a];
				if (Math.abs(l) < c) break;
				let u = s[a], f = u + Math.sign(l) * c, p = _p(e, t, s, a === "x" ? f : s.x, a === "y" ? f : s.y, n, r, i);
				if (Number.isNaN(p)) break;
				if (p < 0) o = !0;
				else {
					s[a] = u, Xf(e, s, void 0);
					break;
				}
			}
		}
		if (!o) break;
	}
}
function bp(e, t, n, r, i) {
	let { across: a, size: o, acrossSize: s, clearance: c, acrossClearance: l } = gp(n, r, i);
	return e[a] >= t[a] + t.block[s] + l || t[a] >= e[a] + e.block[s] + l || e[n] + e.block[o] <= t[n] ? Infinity : e[n] - (t[n] + t.block[o]) - c;
}
function xp(e, t, n, r, i, a, o, s, c) {
	let { across: l, acrossSize: u, acrossClearance: d } = gp(i, s, c), f = r.map((e) => ({
		x: e.x,
		y: e.y
	})), p = (e, t) => {
		r.forEach((n, r) => {
			let a = f[r];
			n[i] = a[i] - e, n[l] = a[l] + t;
		});
	}, m = Lf(t), h = () => {
		let { width: e, height: n } = Lf(t);
		return e <= m.width && n <= m.height;
	}, g = NaN, _ = 0, v = 0, y = () => {
		Number.isNaN(g) && (p(0, 0), g = Kf(e, t, o));
	}, b = (a) => {
		if (p(0, a), a !== 0 && !r.every((e) => $c(e, t, s, c))) return;
		let l = Infinity, u;
		for (let e of r) for (let t of n) {
			let n = bp(e, t, i, s, c);
			n < l && (l = n, u = {
				stopped: e,
				stopper: t
			});
		}
		if (u) {
			if (l >= dp) {
				y();
				for (let n = l; n >= dp; n /= 2) {
					if (p(n, a), a !== 0 && !h()) continue;
					let r = Kf(e, t, o);
					if (r < g) {
						g = r, _ = n, v = a;
						break;
					}
				}
			}
			return u;
		}
	}, x = b(0);
	if (x && a) {
		let { stopped: e, stopper: t } = x, n = f[r.indexOf(e)][l];
		b(t[l] + t.block[u] + d - n), b(t[l] - d - e.block[u] - n);
	}
	return p(_, v), _ !== 0;
}
function Sp(e, t, n, r, i = 60, a = 34) {
	for (let o = 0; o < up; o++) {
		let o = !1;
		for (let s of ["x", "y"]) {
			let c = [...t].sort((e, t) => e[s] - t[s]);
			for (let l = 1; l < c.length; l++) xp(e, t, c.slice(0, l), c.slice(l), s, n, r, i, a) && (o = !0);
		}
		if (!o) break;
	}
	cf(e);
}
function Cp(e, t, n = mp, r = !1) {
	if (e.length < 2) return;
	let i = t?.preserveFlow && t.auxiliaryZones.size > 0 ? e.filter((e) => !t.auxiliaryZones.has(e.block.id)) : e;
	if (i.length < 2) return;
	let a = [...i].sort((e, t) => e.x - t.x || e.y - t.y), o = -Infinity;
	for (let s = 1; s < a.length; s++) {
		let c = a[s - 1];
		c && (o = Math.max(o, c.x + c.block.width));
		let l = a[s];
		if (!l) continue;
		let u = l.x - o;
		if (u >= 59 && u < n) {
			let c = (o + l.x) / 2, d = n - u;
			for (let e = s; e < a.length; e++) {
				let t = a[e];
				t && (t.x += d);
			}
			if (i !== e) for (let n of e) t?.auxiliaryZones.has(n.block.id) && n.x + n.block.width / 2 >= c && (n.x += d);
			if (o += d, r) return;
		}
	}
}
function wp(e, t) {
	if (e.role !== "primary" || e.ax >= e.bx || (e.targetFree[e.target.flip] ?? 0) & 4) return 0;
	let n = e.sourceY[e.source.flip];
	for (let r of t) if (r.role === "return" && r.from === e.to && r.target === e.source && r.targetY[e.source.flip] > n + 40) return 3;
	return 0;
}
function Tp(e, t, n = 120, r, i = 60, a = 34) {
	cf(e);
	for (let o = 0; o < 4; o++) {
		let o = !1;
		for (let s of t) {
			let c = s.x, l = s.y, u = np(e, t, s), d = (t, n) => {
				let r = 0;
				for (let i of e) {
					let a = wp(i, e);
					a > 0 && (i.source === t || i.target === t || n !== void 0 && (i.source === n || i.target === n)) && Math.abs(i.by - (i.ay + a)) < .5 && r++;
				}
				return r;
			}, f = d(s), p = Sf(e, t, r), m = [];
			for (let t of e) {
				if (t.source !== s && t.target !== s) continue;
				let n = t.source === s ? 1 : -1, r = (t.bx - t.ax) * n, i = wp(t, e), a = (t.by - (t.ay + i)) * n;
				a !== 0 && Math.abs(a) <= hp && m.push({
					x: c,
					y: l + a,
					primaryY: t.role === "primary"
				}), r !== 0 && Math.abs(r) <= hp && m.push({
					x: c + r,
					y: l
				});
			}
			let h, g = (e, t) => e.x < t.x + t.block.width + i && t.x < e.x + e.block.width + i && e.y < t.y + t.block.height + a && t.y < e.y + e.block.height + a, _ = (i, a, o, s) => {
				let c = Math.max(a, a >= 0 ? o : 0);
				c > 0 && i <= c * n && Sf(e, t, r) <= p && (!h || c > h.gain || c === h.gain && s.reach < h.reach) && (h = {
					...s,
					gain: c
				});
			};
			for (let n of m) {
				let o = n.x - c, p = n.y - l, m = Math.abs(o) + Math.abs(p), h = _p(e, t, s, n.x, n.y, r, i, a);
				if (!Number.isNaN(h)) _(h, np(e, t, s) - u, d(s) - f, {
					x: n.x,
					y: n.y,
					px: 0,
					py: 0,
					reach: m
				}), s.x = c, s.y = l, Xf(e, s, void 0);
				else if (r?.preserveFlow && m <= 36 && !r.auxiliaryZones.has(s.block.id)) {
					s.x = n.x, s.y = n.y;
					let u = t.filter((e) => e !== s && g(s, e));
					s.x = c, s.y = l;
					let f = u[0];
					if (u.length === 1 && f && (r.auxiliaryZones.has(f.block.id) || p > 0 && f.y >= l + s.block.height)) {
						let u = f.x, h = f.y, g = np(e, t, s, f), v = d(s, f), y = Zf(e, t, s, n.x, n.y, s.flip, f, u + o, h + p, f.flip, r, i, a);
						Number.isNaN(y) || (_(y, np(e, t, s, f) - g, d(s, f) - v, {
							x: n.x,
							y: n.y,
							partner: f,
							px: u + o,
							py: h + p,
							reach: m
						}), s.x = c, s.y = l, f.x = u, f.y = h, Xf(e, s, f));
					}
				}
				if (r?.preserveFlow && n.primaryY && Math.abs(p) > 0 && Math.abs(p) <= 28 && o === 0) {
					let o = (t) => e.some((e) => (e.source === t || e.target === t) && Math.abs(e.ax - e.bx) < .5);
					if (!s.block.flippable || o(s)) continue;
					let u = /* @__PURE__ */ new Set();
					for (let t of e) t.role === "primary" && Math.abs(t.ay - t.by) < .5 && t.source === s && t.target.x > s.x && t.target.block.flippable && !r.auxiliaryZones.has(t.target.block.id) && !o(t.target) && u.add(t.target);
					let d = () => {
						let t = 0;
						for (let n of e) n.role === "primary" && (n.source === s || n.target === s || u.has(n.source) || u.has(n.target)) && Math.abs(n.by - (n.ay + wp(n, e))) < .5 && t++;
						return t;
					};
					for (let o of u) {
						let u = o.x, f = o.y, h = np(e, t, s, o), v = d(), y = Zf(e, t, s, n.x, n.y, s.flip, o, u, f + p, o.flip, r, i, a);
						if (!Number.isNaN(y)) _(y, np(e, t, s, o) - h, d() - v, {
							x: n.x,
							y: n.y,
							partner: o,
							px: u,
							py: f + p,
							reach: m
						}), s.x = c, s.y = l, o.x = u, o.y = f, Xf(e, s, o);
						else if (p > 0) {
							s.y = n.y, o.y = f + p;
							let c = t.filter((e) => e !== s && e !== o && (g(s, e) || g(o, e)));
							s.y = l, o.y = f;
							let h = c[0];
							if (c.length === 1 && h && h.y >= l + s.block.height) {
								let c = h.y, g = Kf(e, t, r), v = np(e, t), y = d();
								s.y = n.y, o.y = f + p, h.y = c + p, $c(s, t, i, a) && $c(o, t, i, a) && $c(h, t, i, a) && (cf(e), _(Kf(e, t, r) - g, np(e, t) - v, d() - y, {
									x: n.x,
									y: n.y,
									partner: o,
									px: u,
									py: f + p,
									third: h,
									ty: c + p,
									reach: m
								})), s.y = l, o.y = f, h.y = c, cf(e);
							}
						}
					}
				}
			}
			h && (s.x = h.x, s.y = h.y, h.partner && (h.partner.x = h.px, h.partner.y = h.py), h.third && h.ty !== void 0 ? (h.third.y = h.ty, cf(e)) : Xf(e, s, h.partner), o = !0);
		}
		if (!o) break;
	}
}
function Ep(e, t, n = 420, r, i = 60) {
	cf(e);
	for (let a = 0; a < 2; a++) {
		let a = !1;
		for (let o of t) {
			let s = o.x, c = o.y, l = If(e, t, !0);
			if (l.jogs === 0) return;
			let u = Sf(e, t, r), d;
			for (let a of e) {
				if (a.source !== o && a.target !== o) continue;
				let f = a.source === o ? 1 : -1, p = (a.bx - a.ax) * f, m = (a.by - a.ay) * f, h = [];
				Math.abs(m) >= .5 && Math.abs(m) <= 120 && h.push({
					x: s,
					y: c + m
				}), Math.abs(p) >= .5 && Math.abs(p) <= 120 && h.push({
					x: s + p,
					y: c
				});
				for (let a of h) {
					let f = Math.abs(a.x - s) + Math.abs(a.y - c), p = _p(e, t, o, a.x, a.y, r, i);
					if (Number.isNaN(p)) continue;
					let m = If(e, t, !0), h = l.jogs - m.jogs;
					h > 0 && m.orthoPrimaryCrossings <= l.orthoPrimaryCrossings && m.sharedCrossings <= l.sharedCrossings && Sf(e, t, r) <= u && p <= h * n && (!d || h > d.drop || h === d.drop && f < d.reach) && (d = {
						x: a.x,
						y: a.y,
						drop: h,
						reach: f
					}), o.x = s, o.y = c, Xf(e, o, void 0);
				}
			}
			d && (o.x = d.x, o.y = d.y, Xf(e, o, void 0), a = !0);
		}
		if (!a) break;
	}
}
// src/layout/zoneRefine.ts
function Dp(e, t, n) {
	let r = e <= 16 && t <= 75;
	return {
		slackRanks: r,
		orderSweeps: t <= 100 ? 4 : t <= 160 ? 3 : 2,
		verticalSwapPasses: r ? t <= 45 ? 3 : t <= 65 ? 2 : 1 : 0,
		coupledSwapPasses: +!!r,
		flipBitmaskCap: 7,
		polishSteps: n ? [
			128,
			64,
			32,
			16
		] : [],
		polishPasses: n ? t <= 80 ? 3 : 2 : 0
	};
}
function Op(e) {
	return {
		...e,
		nodes: new Map([...e.nodes].map(([e, t]) => [e, { ...t }]))
	};
}
function kp(e) {
	return [...e.entries()].sort((e, t) => e[1].y - t[1].y).map(([e]) => e);
}
function Ap(e) {
	let t;
	for (let n of e.nodes.values()) {
		let e = Math.round(n.y);
		if (t === void 0) t = e;
		else if (e !== t) return !0;
	}
	return !1;
}
function jp(e, t, n) {
	return new Map(e.map((e) => {
		let r = t.get(e.block.id), i = kp(e.block.nodes), a = r !== void 0 && (i.length !== r.length || i.some((e, t) => e !== r[t])), o = n.get(e.block.id), s = {
			x: e.x,
			y: e.y,
			flip: e.flip
		};
		return a && (s.order = i), o && (s.ranks = o), [e.block.id, s];
	}));
}
function Mp(e, t, n, r, i, a) {
	let o = new Set(Rt(e.groups).map((e) => e.id)), s = /* @__PURE__ */ new Map();
	for (let e of n) {
		if (!o.has(e.id) || e.nodes.size < 2 || e.recursive) continue;
		let n = [...e.nodes.keys()], c = new Set(n), l = Uc(c, t, r, i).forwardEdges, u = Do(n, l), d = Math.max(0, ...u.rank.values());
		if (d < 1) continue;
		let f = [...new Set([...e.nodes.values()].map((e) => Math.round(e.x)))].sort((e, t) => e - t);
		if (f.length <= d) continue;
		let p = new Map(n.map((e) => [e, []]));
		for (let [e, t] of l) (u.rank.get(e) ?? 0) < (u.rank.get(t) ?? 0) && p.get(e)?.push(t);
		if (!n.some((e) => (u.rank.get(e) ?? 0) < d && (a.get(e) ?? []).some((e) => !c.has(e)))) continue;
		let m = [...n].sort((e, t) => (u.rank.get(t) ?? 0) - (u.rank.get(e) ?? 0));
		s.set(e.id, {
			nodeIds: n,
			idSet: c,
			ranks: u,
			maxRank: d,
			colRelXs: f,
			fwd: p,
			revTopo: m
		});
	}
	return s;
}
function Np(e, t, n, r, i, a, o, s, c, l, u, d, f) {
	let p = /* @__PURE__ */ new Map();
	if (f && !f.slackRanks || c.size === 0) return p;
	let m;
	for (let f of n) {
		let h = f.block.id, g = c.get(h);
		if (!g) continue;
		let { nodeIds: _, idSet: v, ranks: y, maxRank: b, colRelXs: x, fwd: S, revTopo: C } = g, w = dl(n), T = w.groups[h]?.x ?? f.x, E = (e) => (w.nodes[e]?.x ?? 0) + W.width / 2, D = (e) => {
			let t = new Map(y.rank), n = /* @__PURE__ */ new Map();
			for (let e of _) {
				let r = a.get(e) ?? "", i = n.get(r);
				i || (i = new Int32Array(b + 1), n.set(r, i));
				let o = t.get(e) ?? 0;
				i[o] = (i[o] ?? 0) + 1;
			}
			let r = !1;
			for (let i of C) {
				let s = y.rank.get(i) ?? 0, c = S.get(i) ?? [], l = c.length === 0 ? b : Math.min(b, ...c.map((e) => (t.get(e) ?? b) - 1));
				if (s >= l) continue;
				let d = (o.get(i) ?? []).filter((e) => !v.has(e) && w.nodes[e]);
				if (d.length === 0) continue;
				let f = a.get(i) ?? "", p = n.get(f);
				if (!p) continue;
				p[s] = (p[s] ?? 1) - 1;
				let m = Math.min(...p), h = s, g = Infinity;
				for (let t = s; t <= l; t++) {
					let n = T + (x[t] ?? 0) + W.width / 2, r = t * 2;
					for (let e of d) {
						let t = u.byPair.get(Z(i, e))?.role ?? "static", a = t === "primary" ? 1 : t === "return" ? .25 : .1;
						r += Math.abs(n - E(e)) * a;
					}
					r += Math.max(0, (p[t] ?? 0) - m) * e, r < g && (g = r, h = t);
				}
				p[h] = (p[h] ?? 0) + 1, h !== s && (t.set(i, h), r = !0);
			}
			return r ? t : void 0;
		}, O = f.block, k = f.x, A = O, j = k, M, N;
		for (let a of [0, 260]) {
			let o = D(a);
			if (!o) continue;
			let s = `${h}|${[...o.entries()].map(([e, t]) => `${e}:${t}`).join(",")}`;
			if (N ||= /* @__PURE__ */ new Set(), N.has(s)) continue;
			if (N.add(s), m === void 0) {
				let t = ep(e, n, u);
				cf(t), m = op(e, n, t, u, d, {
					mode: "flip",
					layout: w
				});
			}
			let c = l.get(s);
			c || (c = Gc(e, h, t, o, i, r, u), l.set(s, c));
			let p = Op(c);
			for (let t of /* @__PURE__ */ new Set([k, k + O.width - p.width])) if (f.block = p, f.x = t, $c(f, n)) {
				let r = ep(e, n, u);
				cf(r);
				let i = op(e, n, r, u, d, { mode: "flip" });
				i < m - 1 && (m = i, A = p, j = t, M = o);
			}
			f.block = O, f.x = k;
		}
		if (M) {
			f.block = A, f.x = j, s.set(h, kp(A.nodes));
			let e = {};
			for (let [t, n] of M) n !== (y.rank.get(t) ?? 0) && (e[t] = n);
			p.set(h, e);
		}
	}
	return p;
}
function Pp(e, t, n, r, i, a, o) {
	if (a.orderSweeps <= 0) return !1;
	let s = Infinity, c = Infinity, l = 0;
	for (let t of e) t.x < s && (s = t.x), t.y < c && (c = t.y), l += t.block.nodes.size;
	if (l < 2 || i.length === 0) return !1;
	let u = a.verticalSwapPasses > 0 || a.coupledSwapPasses > 0, d = /* @__PURE__ */ new Map(), f = new Float64Array(l), p = new Float64Array(l), m = new Float64Array(e.length);
	e.forEach((e, t) => {
		let n = Math.round(e.x - s + G.x), r = Math.round(e.y - c + G.y);
		m[t] = r;
		for (let [t, i] of e.block.nodes) {
			let a = d.size;
			d.set(t, a), f[a] = n + i.x + i.width / 2, p[a] = r + (e.flip ? sl(e.block, i, t) : i.y) + 50;
		}
	});
	let h = i.length, g = new Int32Array(h), _ = new Int32Array(h), v = new Uint8Array(h), y = new Uint8Array(h), x = new Float64Array(h), S = new Float64Array(h), C = new Float64Array(h), w = new Float64Array(h), T = new Float64Array(h), E = new Float64Array(h), D = new Float64Array(h), O = new Float64Array(h), k = Array.from({ length: l }, () => []), A = 0;
	for (let [e, t] of i) {
		let r = d.get(e), i = d.get(t);
		if (r === void 0 || i === void 0) continue;
		let a = A++;
		g[a] = r, _[a] = i, v[a] = +(n.get(e) === n.get(t));
		let s = o.byPair.get(Z(e, t))?.role ?? "static";
		y[a] = s === "primary" ? 2 : +(s === "return");
		let c = f[r] ?? 0, l = f[i] ?? 0, u = p[r] ?? 0, m = p[i] ?? 0;
		x[a] = c, C[a] = l, T[a] = Math.min(c, l), E[a] = Math.max(c, l), S[a] = u, w[a] = m, D[a] = Math.min(u, m), O[a] = Math.max(u, m), k[r]?.push(a), k[i]?.push(a);
	}
	if (A === 0) return !1;
	let j = new Int32Array(A), M = 0, N = [], P = (e) => {
		let t = ++M;
		N.length = 0;
		for (let n of e) {
			let e = k[n];
			if (e) for (let n of e) j[n] !== t && (j[n] = t, N.push(n));
		}
		return t;
	}, F = () => {
		for (let e of N) {
			let t = p[g[e] ?? 0] ?? 0, n = p[_[e] ?? 0] ?? 0;
			S[e] = t, w[e] = n, D[e] = Math.min(t, n), O[e] = Math.max(t, n);
		}
	}, I = !1, L = (e) => {
		let t = 0, n = 0, r = 0;
		for (let i of N) {
			let a = S[i] ?? 0, o = w[i] ?? 0, s = Math.abs(a - o), c = y[i] ?? 0;
			r += s * (c === 2 ? 1 : c === 1 ? .35 : .2), u && v[i] === 1 && s >= 1 && (n += c === 2 ? .9 : .2);
			let l = T[i] ?? 0, d = E[i] ?? 0, f = D[i] ?? 0, p = O[i] ?? 0, m = g[i] ?? 0, h = _[i] ?? 0, b = x[i] ?? 0, k = C[i] ?? 0, M = k - b, N = o - a;
			for (let n = 0; n < A; n++) {
				if (n === i || j[n] === e && n < i || d <= (T[n] ?? 0) || (E[n] ?? 0) <= l || p <= (D[n] ?? 0) || (O[n] ?? 0) <= f) continue;
				let r = g[n] ?? 0, s = _[n] ?? 0;
				if (m === r || m === s || h === r || h === s) continue;
				let u = x[n] ?? 0, v = S[n] ?? 0, A = C[n] ?? 0, P = w[n] ?? 0, F = M * (v - a) - N * (u - b), L = M * (P - a) - N * (A - b);
				if (Math.sign(F) * Math.sign(L) >= 0) continue;
				let R = A - u, z = P - v, B = R * (a - v) - z * (b - u), V = R * (o - v) - z * (k - u);
				if (Math.sign(B) * Math.sign(V) < 0) {
					let e = y[n] ?? 0, r = Math.min(c, e), i = Math.max(c, e);
					t += I ? r === 2 ? 2.5 : i === 2 ? 1.35 : .85 : r === 2 ? 2.5 : i === 2 ? 1.2 : .5;
				}
			}
		}
		return {
			cross: t,
			broken: n,
			span: r
		};
	}, R = new Float64Array(l), z = !1;
	for (let s = 0; s < a.orderSweeps; s++) {
		let s = !1;
		if (e.forEach((c, l) => {
			if (c.block.nodes.size < 2) return;
			I = e.length >= 7 && c.block.flippable, R.set(p);
			let h = m[l] ?? 0, g = (c.flip ? c.block.groupsFlipped : c.block.groups).get(c.block.id), _ = g ? h + g.y - 60 : -Infinity, v = g ? h + g.y + g.height + 60 : Infinity, y = /* @__PURE__ */ new Map();
			for (let e of c.block.nodes.entries()) {
				let [n, r] = e;
				b(y, `${t.get(n) ?? ""}|${Math.round(r.x)}`, e);
			}
			let x = (e, t) => {
				let n = P(e);
				if (N.length === 0) return !1;
				let r = L(n), i = t.map(([, e, t]) => [e.y, p[t] ?? 0]);
				for (let [e, n, r, i] of t) n.y = i, p[r] = h + (c.flip ? sl(c.block, n, e) : i) + 50;
				F();
				let a = L(n), o = a.cross - r.cross + (a.broken - r.broken), l = a.span - r.span;
				return o < -1e-6 || Math.abs(o) <= 1e-6 && l < -.5 ? (s = !0, z = !0, !0) : (t.forEach(([, e, t], n) => {
					let r = i[n];
					e.y = r[0], p[t] = r[1];
				}), F(), !1);
			};
			for (let e of y.values()) {
				if (e.length < 2) continue;
				let t = new Set(e.map(([e]) => e)), i = e.map(([e]) => d.get(e) ?? 0), s = e.map(([e, i]) => {
					let a = d.get(e) ?? 0, s = f[a] ?? 0, l = R[a] ?? 0, m = 0, h = 0;
					for (let i of r.get(e) ?? []) {
						if (t.has(i)) continue;
						let r = d.get(i);
						if (r === void 0) continue;
						let a = R[r] ?? 0;
						if (u) {
							let t = Math.min(v, Math.max(_, a)), l = Math.abs((f[r] ?? 0) - s), u = n.get(i) === c.block.id ? 2.5 : 1, d = o.byPair.get(Z(e, i))?.role ?? "static", p = u * (d === "primary" ? 1 : d === "return" ? .35 : .2) / Math.max(160, l * .8);
							m += p, h += t * p;
						} else m += 1, h += a;
					}
					return {
						id: e,
						idx: a,
						r: i,
						oldY: i.y,
						cur: p[a] ?? 0,
						target: m > 0 ? h / m : l
					};
				}), l = e.map(([, e]) => e.y).sort((e, t) => e - t);
				c.flip && l.reverse();
				let m = [...s].sort((e, t) => e.target - t.target || e.cur - t.cur);
				if (m.every((e, t) => e.oldY === l[t]) || x(i, m.map((e, t) => [
					e.id,
					e.r,
					e.idx,
					l[t] ?? e.oldY
				])), a.verticalSwapPasses <= 0) continue;
				let h = [...e].sort((e, t) => c.flip ? t[1].y - e[1].y : e[1].y - t[1].y);
				for (let e = 0; e < a.verticalSwapPasses; e++) {
					let e = !1;
					for (let t = 0; t < h.length; t++) for (let n = t + 1; n < h.length; n++) {
						let r = h[t], i = h[n];
						if (!r || !i) continue;
						let [a, o] = r, [s, c] = i, l = d.get(a) ?? 0, u = d.get(s) ?? 0;
						x([l, u], [[
							a,
							o,
							l,
							c.y
						], [
							s,
							c,
							u,
							o.y
						]]) && (h[t] = [s, c], h[n] = [a, o], e = !0);
					}
					if (!e) break;
				}
			}
			if (a.coupledSwapPasses > 0 && c.block.flippable && y.size >= 2) {
				let e = [];
				for (let [n, r] of i) {
					let i = c.block.nodes.get(n), a = c.block.nodes.get(r);
					if (!i || !a) continue;
					let o = t.get(n) ?? "";
					if (o !== (t.get(r) ?? "")) continue;
					let s = Math.round(i.x), l = Math.round(a.x);
					if (s === l) continue;
					let [u, d, f, p, m, h] = s < l ? [
						n,
						r,
						i,
						a,
						s,
						l
					] : [
						r,
						n,
						a,
						i,
						l,
						s
					];
					e.push({
						parent: o,
						u,
						v: d,
						rU: f,
						rV: p,
						xU: m,
						xV: h
					});
				}
				for (let t = 0; t < a.coupledSwapPasses; t++) {
					let t = !1;
					for (let n = 0; n < e.length; n++) for (let r = n + 1; r < e.length; r++) {
						let i = e[n], a = e[r];
						if (!i || !a || i.parent !== a.parent || i.xU !== a.xU || i.xV !== a.xV || i.u === a.u || i.v === a.v) continue;
						let o = d.get(i.u) ?? 0, s = d.get(i.v) ?? 0, c = d.get(a.u) ?? 0, l = d.get(a.v) ?? 0;
						x([
							o,
							s,
							c,
							l
						], [
							[
								i.u,
								i.rU,
								o,
								a.rU.y
							],
							[
								a.u,
								a.rU,
								c,
								i.rU.y
							],
							[
								i.v,
								i.rV,
								s,
								a.rV.y
							],
							[
								a.v,
								a.rV,
								l,
								i.rV.y
							]
						]) && (t = !0);
					}
					if (!t) break;
				}
			}
		}), !s) break;
	}
	return z;
}
function Fp(e, t, n) {
	let r = n ?? e.entryMask, i = e.flippability ?? "flippable", a = e.rowFilter ?? "multi-row", o = e.fallback ?? "score-greedy", s = e.targets ?? e.placed, c = (e) => i === "flippable" ? e.block.flippable : !e.block.flippable, l = (e) => a === "multi-row" ? Ap(e.block) : a !== "multi-node" || e.block.nodes.size >= 2, u = s.filter((e) => c(e) && l(e)), d = (t) => {
		if (!e.symmetryGroups || e.symmetryGroups.size === 0) return t.map((e) => [e]);
		let n = [], r = /* @__PURE__ */ new Map();
		for (let i of t) {
			let t = e.symmetryGroups.get(i.block.id);
			if (t === void 0) n.push([i]);
			else {
				let e = r.get(t);
				e || (e = [], r.set(t, e), n.push(e)), e.push(i);
			}
		}
		return n;
	}, f = d(u), p = {
		mode: "flip",
		...e.preserveFlowOverride === void 0 ? {} : { preserveFlowOverride: e.preserveFlowOverride },
		...r ? { entryMask: r } : {}
	}, m = () => op(e.doc, e.placed, e.links, e.flow, e.flowCtx, p), h = Math.min(t, 20);
	if (i === "flippable" && h > 0 && f.length > 0 && f.length <= h) {
		let t = 0;
		f.forEach((e, n) => {
			e[0]?.flip === 1 && (t |= 1 << n);
		}), cf(e.links);
		let n = t, r = m(), i = r, a = 1 << f.length;
		for (let o = 0; o < a; o++) {
			if (o === t) continue;
			f.forEach((e, t) => {
				let n = o >> t & 1;
				for (let t of e) t.flip = n;
			}), cf(e.links);
			let a = m();
			a < r && a < i - 1 && (r = a, n = o);
		}
		return f.forEach((e, t) => {
			let r = n >> t & 1;
			for (let t of e) t.flip = r;
		}), cf(e.links), n !== t;
	}
	if (o === "none") return !1;
	let g = d(e.fallbackTargets ? e.fallbackTargets.filter(c) : u);
	if (g.length === 0) return !1;
	cf(e.links);
	let _ = m(), v = !1;
	for (let t of g) {
		let n = t.map((e) => e.flip), r = +(n[0] === 0);
		for (let e of t) e.flip = r;
		let i = () => t.length === 1 && t[0] ? Xf(e.links, t[0], void 0) : cf(e.links);
		i();
		let a = m();
		a < _ - 1 ? (_ = a, v = !0) : (t.forEach((e, t) => {
			e.flip = n[t] ?? 0;
		}), i());
	}
	return v;
}
function Ip(e, t) {
	let n = Infinity, r = -Infinity;
	for (let i of e) t.has(i.block.id) || (n = Math.min(n, i.y), r = Math.max(r, i.y + i.block.height));
	return Number.isFinite(n) ? [n, r] : null;
}
function Lp(e, t) {
	let n = /* @__PURE__ */ new Map();
	if (!t.preserveFlow || t.auxiliaryZones.size === 0) return n;
	let r = Ip(e, t.auxiliaryZones);
	if (!r) return n;
	let [i, a] = r;
	for (let r of e) t.auxiliaryZones.has(r.block.id) && (r.y + r.block.height <= i + 1e-6 ? n.set(r.block.id, "above") : r.y >= a - 1e-6 && n.set(r.block.id, "below"));
	return n;
}
function Rp(e, t, n) {
	if (n.size === 0) return !0;
	let r = Ip(e, t.auxiliaryZones);
	if (!r) return !0;
	let [i, a] = r;
	for (let t of e) {
		let e = n.get(t.block.id);
		if (e === "above" && t.y + t.block.height > i - 58 || e === "below" && t.y < a + 58) return !1;
	}
	return !0;
}
function zp(e, t, n, r, i, a, o = 60, s = !1) {
	if (a.polishPasses <= 0 || a.polishSteps.length === 0 || e.length === 0) return !1;
	let c = s ? Lp(e, i) : /* @__PURE__ */ new Map(), l = () => Rp(e, i, c);
	cf(t);
	let u = sp(e, n, r), d = ip(t, i), f = cp(u, e, t, i, d), p = !1;
	for (let n of a.polishSteps) for (let r = 0; r < a.polishPasses; r++) {
		let r = !1;
		for (let a of e) {
			let s = a.x, c = a.y, m;
			for (let [r, p] of [
				[0, -n],
				[0, n],
				[-n, 0],
				[n, 0]
			]) {
				if (a.x = s + r, a.y = c + p, !$c(a, e, o) || !l()) continue;
				Xf(t, a, void 0);
				let n = ip(t, i);
				if (n > d) continue;
				let h = cp(u, e, t, i, n);
				h < f - 1 && (!m || h < m.obj) && (m = {
					x: a.x,
					y: a.y,
					obj: h,
					backPri: n
				});
			}
			m ? (a.x = m.x, a.y = m.y, f = m.obj, d = m.backPri, Xf(t, a, void 0), r = !0, p = !0) : (a.x = s, a.y = c, Xf(t, a, void 0));
		}
		if (!r) break;
	}
	return p;
}
// src/layout/nestedZone.ts
var Bp = (e, t) => e < t ? -1 : +(e > t), Vp = 2, Hp = .75, Up = 36;
function Wp(e) {
	let t = Rt(e.groups);
	if (t.length !== 1 || !t[0]) return !1;
	let n = t[0].id, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
	for (let t of e.groups) t.parentId !== void 0 && (r.set(t.parentId, (r.get(t.parentId) ?? 0) + 1), t.parentId === n && i.add(t.id));
	if (i.size === 0 || !e.groups.some((e) => e.parentId !== void 0 && i.has(e.parentId))) return !1;
	for (let e of r.values()) if (e >= 2) return !0;
	return !1;
}
function Gp(e, t) {
	let n = Lt(e.groups), r = /* @__PURE__ */ new Map();
	for (let i of e.groups) {
		let e = i.id, a = i.id;
		for (; e !== void 0 && e !== t;) a = e, e = n.get(e);
		e === t && i.id !== t && r.set(i.id, a);
	}
	let i = /* @__PURE__ */ new Map();
	for (let [e, t] of r) i.set(e, t);
	for (let n of e.nodes) if (n.parentId === t) i.set(n.id, n.id);
	else if (n.parentId !== void 0) {
		let e = r.get(n.parentId);
		e !== void 0 && i.set(n.id, e);
	}
	return i;
}
function Kp(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = n.egressReturnPairs ?? /* @__PURE__ */ new Set();
	for (let o of t) {
		let t = e.groups.filter((e) => e.parentId === o.id), s = e.nodes.filter((e) => e.parentId === o.id);
		if (t.length === 0 && s.length < 2) continue;
		let c = Gp(e, o.id), l = [...t.map((e) => e.id), ...s.map((e) => e.id)], u = new Map(l.map((e) => [e, 0]));
		for (let e of c.values()) u.set(e, (u.get(e) ?? 0) + 1);
		let d = new Map(t.map((t) => [t.id, e.groups.filter((e) => e.parentId === t.id).length])), f = new Map(l.map((e) => [e, [
			0,
			0,
			0,
			0,
			0,
			0
		]]));
		for (let e of n.connections) {
			let t = c.get(e.from), n = c.get(e.to);
			if (!t || !n || t === n) continue;
			let r = f.get(t), i = f.get(n);
			r && i && (e.role === "primary" ? (r[1]++, i[0]++) : e.role === "static" && (a.has(Z(e.from, e.to)) ? (r[5]++, i[4]++) : (r[3]++, i[2]++)));
		}
		let p = l.map((e) => {
			let t = +!!d.has(e), n = f.get(e) ?? [
				0,
				0,
				0,
				0,
				0,
				0
			];
			return `${t}:${u.get(e) ?? 0}:${d.get(e) ?? 0}:${n.join(",")}`;
		}).sort();
		b(i, `${r.zoneStage.get(o.id) ?? 0}|${+!!r.auxiliaryZones.has(o.id)}|${t.length}|${s.length}|${p.join(";")}`, o.id);
	}
	let o = /* @__PURE__ */ new Map(), s = 1;
	for (let e of i.values()) {
		if (e.length < 2) continue;
		let t = s++;
		for (let n of e) o.set(n, t);
	}
	return o;
}
var qp = (e) => e.groups.size === 0 ? e.loopRoom : 0, Jp = (e, t, n = !0) => e.reduce((e, t) => e + t.height + (n ? qp(t) : 0), 0) + Math.max(0, e.length - 1) * t, Yp = (e, t) => Math.abs(e.nodes.size - t.nodes.size) <= Math.max(1, Math.floor(Math.min(e.nodes.size, t.nodes.size) / 2));
function Xp(e, t, n, r, i, a, o, s, c, l, u, d, f = !1) {
	let { groupsFlipped: p, reflectConst: m } = Hc(e, u, d, a, c, l);
	return {
		id: e,
		width: t,
		height: n,
		head: r,
		contentHeight: i,
		loopRoom: a,
		nodeLoopRoom: o,
		flippable: s,
		nodes: c,
		groups: l,
		groupsFlipped: p,
		reflectConst: m,
		...f ? { recursive: !0 } : {}
	};
}
function Zp(e, t) {
	if (t <= e.width) return e;
	let n = Math.round((t - e.width) / 2), r = (e) => ({
		...e,
		x: e.x + n
	}), i = (n) => new Map([...n].map(([n, i]) => [n, n === e.id ? {
		...i,
		width: t
	} : r(i)]));
	return {
		...e,
		width: t,
		nodes: new Map([...e.nodes].map(([e, t]) => [e, r(t)])),
		groups: i(e.groups),
		groupsFlipped: i(e.groupsFlipped)
	};
}
function Qp(e, t) {
	if (t.length < 2) return;
	let n = /* @__PURE__ */ new Map();
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		if (!i || i.groups.size <= 1) continue;
		let a = e.groups.filter((e) => e.parentId === i.id);
		if (a.length < 2 || e.nodes.some((e) => e.parentId === i.id)) continue;
		let o = a.map((e) => ({
			id: e.id,
			r: i.groups.get(e.id)
		})).filter((e) => e.r !== void 0).sort((e, t) => e.r.x - t.r.x || Bp(e.id, t.id));
		if (o.length !== a.length) continue;
		let s = [];
		for (let { id: e, r: t } of o) {
			let n = s[s.length - 1];
			n && t.x < n.right ? (n.groupIds.push(e), n.x = Math.min(n.x, t.x), n.right = Math.max(n.right, t.x + t.width)) : s.push({
				groupIds: [e],
				x: t.x,
				right: t.x + t.width
			});
		}
		if (s.length < 2) continue;
		let c = `${a.length}|${s.length}`;
		b(n, c, {
			index: r,
			block: i,
			sig: c,
			childCols: s.map((e) => ({
				groupIds: e.groupIds,
				x: e.x,
				w: e.right - e.x
			}))
		});
	}
	for (let r of n.values()) {
		if (r.length < 2) continue;
		let n = Math.min(...r.map((e) => e.block.width)), i = Math.max(...r.map((e) => e.block.width));
		if (n <= 0 || i > n * 1.5) continue;
		let a = r[0]?.childCols.length ?? 0, o = [];
		for (let e = 0; e < a; e++) o.push(Math.max(...r.map((t) => t.childCols[e]?.w ?? 0)));
		let s = [16];
		for (let e = 1; e < a; e++) {
			let t = Math.max(16, ...r.map((t) => {
				let n = t.childCols[e - 1], r = t.childCols[e];
				return n && r ? r.x - (n.x + n.w) : 16;
			}));
			s.push((s[e - 1] ?? 0) + (o[e - 1] ?? 0) + t);
		}
		let c = (s[a - 1] ?? 0) + (o[a - 1] ?? 0) + 16, l = Math.max(c, i), u = Math.round((l - c) / 2);
		if (u > 0) for (let e = 0; e < a; e++) s[e] = (s[e] ?? 0) + u;
		for (let n of r) {
			if (n.block.width === l && n.childCols.every((e, t) => e.x === s[t] && e.w === o[t])) continue;
			let r = Gp(e, n.block.id), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
			n.childCols.forEach((e, t) => {
				let r = s[t] ?? e.x, c = o[t] ?? e.w;
				for (let t of e.groupIds) {
					let e = n.block.groups.get(t);
					e && (i.set(t, {
						x: r,
						width: c
					}), a.set(t, r - e.x + Math.round((c - e.width) / 2)));
				}
			});
			let c = (e) => new Map([...e].map(([e, t]) => {
				if (e === n.block.id) return [e, {
					...t,
					width: l
				}];
				let o = i.get(e);
				if (o) return [e, {
					...t,
					x: o.x,
					width: o.width
				}];
				let s = r.get(e), c = s === void 0 ? 0 : a.get(s) ?? 0;
				return [e, c === 0 ? t : {
					...t,
					x: t.x + c
				}];
			})), u = new Map([...n.block.nodes].map(([e, t]) => {
				let n = r.get(e), i = n === void 0 ? 0 : a.get(n) ?? 0;
				return [e, i === 0 ? t : {
					...t,
					x: t.x + i
				}];
			}));
			t[n.index] = {
				...n.block,
				width: l,
				nodes: u,
				groups: c(n.block.groups),
				groupsFlipped: c(n.block.groupsFlipped)
			};
		}
	}
}
function $p(e, t) {
	let { width: n, height: r } = W, i = t.get(e) ?? 0;
	return {
		id: e,
		width: n,
		height: r,
		head: 0,
		contentHeight: r,
		loopRoom: i,
		nodeLoopRoom: i > 0 ? /* @__PURE__ */ new Map([[e, i]]) : /* @__PURE__ */ new Map(),
		flippable: !1,
		nodes: /* @__PURE__ */ new Map([[e, {
			x: 0,
			y: 0,
			width: n,
			height: r
		}]]),
		groups: /* @__PURE__ */ new Map(),
		groupsFlipped: /* @__PURE__ */ new Map(),
		reflectConst: /* @__PURE__ */ new Map()
	};
}
function em(e) {
	return mn(e.map((e) => {
		let t = qp(e.block);
		return {
			x: e.x,
			y: e.y - t,
			width: e.block.width,
			height: e.block.height + t
		};
	}));
}
function tm(e, t, n) {
	let r = e.groups.find((e) => e.id === t), i = r?.label ?? "", a = !!r?.icon;
	if (n.length === 0) return Wc(t, i, a);
	let o = em(n), s = n.map((e) => ({
		p: e,
		rx: Math.round(e.x - o.x),
		ry: Math.round(e.y - o.y)
	})), c = 0, l = 0, u = 0;
	for (let { p: e, rx: t, ry: n } of s) u = Math.min(u, n - qp(e.block)), c = Math.max(c, t + e.block.width), l = Math.max(l, n + e.block.height);
	let d = l - u, f = c + 32, p = Math.max(f, sn(i, a)), m = 16 + Math.round((p - f) / 2), h = cn(i, p, a) + 16, g = h + d + 16, _ = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map([[t, {
		x: 0,
		y: 0,
		width: p,
		height: g
	}]]), y = /* @__PURE__ */ new Map();
	for (let { p: e, rx: t, ry: n } of s) {
		let { block: r } = e, i = m + t, a = h + n - u;
		for (let [t, n] of r.nodes) _.set(t, {
			...n,
			x: i + n.x,
			y: a + (e.flip ? sl(r, n, t) : n.y)
		});
		for (let [t, n] of e.flip ? r.groupsFlipped : r.groups) v.set(t, {
			...n,
			x: i + n.x,
			y: a + n.y
		});
		for (let [e, t] of r.nodeLoopRoom) y.set(e, t);
	}
	let b = (e) => {
		if (e.parentId !== t) return e;
		let { parentId: n, ...r } = e;
		return r;
	};
	return Xp(t, p, g, h, d, 0, y, !1, _, v, e.nodes.filter((e) => _.has(e.id)).map(b), e.groups.filter((e) => e.id !== t && v.has(e.id)).map(b), !0);
}
function nm(e, t, n, r, i, a, o, s) {
	let c = e.length;
	if (t < 1 || c < 2) return;
	let l = e.map((e) => Math.max(0, ...e.map((e) => e.width))), u = e.map((e) => Jp(e, r.rowGap)), d = e.map((e) => e.some((e) => e.groups.size > 0)), f = l.reduce((e, t) => e + t, 0) + (c - 1) * r.stageGap, p = Math.max(1, ...u), m = f * p, h = f / p;
	if (f < 800 || h < 1.8) return;
	let g = Math.max(r.auxGap, Up), _ = [];
	if (c <= 10) {
		for (let e = 1; e < c; e++) _.push([e]);
		if (c >= 4) for (let e = 1; e < c - 1; e++) for (let t = e + 1; t < c; t++) _.push([e, t]);
	} else {
		let e = u.reduce((e, t) => e + t, 0) / c + g, t = Math.max(900, Math.sqrt(f * e * Math.max(1, n))), i = [], a = 0;
		for (let e = 0; e < c; e++) {
			let n = (a > 0 ? r.stageGap : 0) + (l[e] ?? 0);
			a > 0 && a + n > t ? (i.push(e), a = l[e] ?? 0) : a += n;
		}
		i.length > 0 && _.push(i);
	}
	let v = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		for (let n of e) v.set(n.id, t);
	});
	let y = [];
	for (let e of i.connections) {
		if (e.role !== "primary") continue;
		let t = v.get(a.get(e.from) ?? ""), n = v.get(a.get(e.to) ?? "");
		t !== void 0 && n !== void 0 && t !== n && y.push([t, n]);
	}
	let b = n < 1.5, x;
	for (let t of _) {
		let a = [
			0,
			...t,
			c
		], p = a.length - 1, _ = !0, v = 0, S = 0, C = Array(c).fill(0);
		for (let e = 0; e < p; e++) {
			let t = a[e], n = a[e + 1], i = !1, o = 0, s = 0;
			for (let a = t; a < n; a++) C[a] = e, d[a] && (i = !0), o += (a > t ? r.stageGap : 0) + (l[a] ?? 0), s = Math.max(s, u[a] ?? 0);
			if (!i) {
				_ = !1;
				break;
			}
			v = Math.max(v, o), S += s;
		}
		if (!_) continue;
		let w = v, T = S + (p - 1) * g;
		if (w >= f * .85) continue;
		let E = w * T, D = w / Math.max(1, T), O = f >= 1400 && E <= m * .85 && D >= .8, k = b ? (f >= 1200 && h >= 4.2 || f >= 1800 && h >= 2.8) && D >= 1 && E <= m * 1.15 : (f >= 2400 && h >= 4.5 || f >= 3200 && h >= 3.2) && D >= 1.2 && E <= m * 1.15, A = !1;
		if (p === 2 && c === 2) {
			let t = e[0], n = e[1], r = t?.length === 1 ? t[0] : void 0, a = n?.length === 1 ? n[0] : void 0;
			if (r && a && r.groups.size > 0 && a.groups.size > 0) {
				let e = (o.get(r.id) ?? 0) > 0 && (o.get(a.id) ?? 0) > 0, t = (s.get(a.id) ?? 0) > 0;
				e && (!i.hasAnimate || t) && (A = b && f >= 800 && h >= 2.2 || f > 1400 && h > 2.2 && t);
			}
		}
		if (!O && !k && !A) continue;
		let j = 0;
		for (let [e, t] of y) C[e] !== C[t] && j++;
		let M = Math.abs(Math.log(Math.max(.1, D) / Math.max(.5, n))) * 2 + E / m * 1.5 + j * .15 + (p - 2) * .25;
		if (!x || M < x.score - 1e-9) {
			let t = [];
			for (let n = 0; n < p; n++) t.push(e.slice(a[n], a[n + 1]).map((e) => [...e]));
			x = {
				rows: t,
				score: M
			};
		}
	}
	return x ? { rows: x.rows } : void 0;
}
function rm(e, t, n, r, i, a, o, s, c, l = Vp) {
	if (t.length === 0) return [];
	if (t.length === 1 && t[0]) return [{
		block: t[0],
		x: 0,
		y: qp(t[0]),
		flip: 0
	}];
	let u = (e) => {
		for (let t of r.connections) {
			let r = n.get(t.from), i = n.get(t.to);
			r && i && r !== i && e(t, r, i);
		}
	}, d = (t) => e.groups.filter((e) => e.parentId === t).length, f = /* @__PURE__ */ new Set(), p = new Map(t.map((e) => [e.id, 0])), m = new Map(t.map((e) => [e.id, 0])), h = new Map(t.map((e) => [e.id, !1])), g = i.egressReturnPairs ?? /* @__PURE__ */ new Set();
	u((e, t, n) => {
		f.add(t), f.add(n), e.role === "primary" ? (p.set(t, (p.get(t) ?? 0) + 1), m.set(n, (m.get(n) ?? 0) + 1)) : e.role === "static" && g.has(Z(e.from, e.to)) && h.set(n, !0);
	});
	let _ = new Map(t.map((e) => [e.id, 0])), v = new Map(t.map((e) => [e.id, 0])), y = new Map(t.map((e) => [e.id, 0])), x = new Map(t.map((e) => [e.id, /* @__PURE__ */ new Set()])), S = new Map(e.nodes.map((e) => [e.id, e.parentId])), C = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map(), T = (e, t, n) => {
		let r = e.get(t);
		(r === void 0 || n < r) && e.set(t, n);
	};
	for (let e of i.connections) {
		let t = n.get(e.from), r = n.get(e.to), a = i.pairFirstStep.get(Z(e.from, e.to)) ?? 0;
		e.role === "primary" && (t !== void 0 && T(w, t, a), r !== void 0 && T(w, r, a)), t !== void 0 != (r !== void 0) && (r !== void 0 && (_.set(r, (_.get(r) ?? 0) + 1), x.get(r)?.add(S.get(e.from) ?? e.from), e.role === "primary" && (y.set(r, (y.get(r) ?? 0) + 1), T(C, r, a))), t !== void 0 && (v.set(t, (v.get(t) ?? 0) + 1), x.get(t)?.add(S.get(e.to) ?? e.to)));
	}
	let E = /* @__PURE__ */ new Map(), D = 0;
	for (let t of e.groups) E.set(t.id, D++);
	for (let t of e.nodes) E.set(t.id, D++);
	let O = [], k = [], A = [];
	for (let e of t) f.has(e.id) ? O.push(e) : (_.get(e.id) ?? 0) + (v.get(e.id) ?? 0) > 0 ? k.push(e) : A.push(e);
	let j = [...O, ...k];
	if (O.length === 0) {
		let e = [...j.length > 0 ? j : A].sort((e, t) => {
			if (o) {
				let n = (v.get(e.id) ?? 0) - (_.get(e.id) ?? 0), r = (v.get(t.id) ?? 0) - (_.get(t.id) ?? 0);
				if (n !== r) return n - r;
			} else {
				let n = (y.get(t.id) ?? 0) - (y.get(e.id) ?? 0);
				if (n !== 0) return n;
				let r = (x.get(e.id)?.size ?? 0) - (x.get(t.id)?.size ?? 0);
				if (r !== 0) return r;
				if (e.height !== t.height) return e.height - t.height;
			}
			return (E.get(e.id) ?? 0) - (E.get(t.id) ?? 0) || Bp(e.id, t.id);
		}), t = [];
		if (o) {
			let n = Math.max(0, ...e.map((e) => e.height)), r = 0;
			for (let i of e) t.push({
				block: i,
				x: r,
				y: Math.round((n - i.height) / 2),
				flip: 0
			}), r += i.width + c.horizontalClearance;
		} else {
			let n = 0;
			for (let r of e) {
				let e = qp(r);
				t.push({
					block: r,
					x: 0,
					y: n + e,
					flip: 0
				}), n += e + r.height + c.rowGap;
			}
		}
		return j.length === 0 ? t : [...t, ...Yc(A, t, c)];
	}
	if (k.length > 0) {
		let e = O.filter((e) => !r.auxiliaryZones.has(e.id)).map((e) => r.zoneStage.get(e.id) ?? 0), t = e.length > 0 ? Math.max(...e) : 0;
		for (let e of k) {
			let n = _.get(e.id) ?? 0, i = v.get(e.id) ?? 0;
			r.zoneStage.set(e.id, i > 0 && n === 0 ? t : 0);
		}
	}
	let { auxiliary: M, columns: N } = Xc(j, r), P = new Map(a);
	if (s >= 1 && N.length >= 2) {
		let e = /* @__PURE__ */ new Map();
		N.forEach((t, n) => {
			for (let r of t) e.set(r.id, n);
		});
		let t = new Map(j.map((e) => [e.id, e])), i = /* @__PURE__ */ new Map();
		for (let n = 1; n < N.length; n++) {
			let r = N[n];
			if (r) for (let a of r) {
				if (a.groups.size > 0 || (p.get(a.id) ?? 0) > 0) continue;
				let r = C.get(a.id);
				if (r === void 0 || (y.get(a.id) ?? 0) === 0) continue;
				let o = Infinity, s = -1, c = !1, l = !1;
				if (u((i, u, d) => {
					if (i.role !== "primary" || d !== a.id) return;
					let f = e.get(u), p = t.get(u);
					if (f !== void 0 && p) {
						if (p.groups.size >= 1 && p.nodes.size >= 2) {
							let e = w.get(u) ?? Infinity;
							f < n && r <= e && (c = !0, f < o && (o = f));
						} else f < n && (f > s && (s = f), l = !0);
					}
				}), !c || !Number.isFinite(o)) continue;
				let d = Math.max(0, o - 1);
				l && s + 1 < o && (d = Math.max(d, s + 1)), d < n && i.set(a.id, {
					targetCol: d,
					minRefCol: o
				});
			}
		}
		if (i.size > 0) {
			let t = [];
			for (let e = N.length - 1; e >= 0; e--) {
				let n = N[e];
				if (n) for (let e = n.length - 1; e >= 0; e--) {
					let r = n[e], a = r ? i.get(r.id) : void 0;
					r && a && (n.splice(e, 1), t.push({
						block: r,
						targetCol: a.targetCol
					}));
				}
			}
			for (let { block: e, targetCol: n } of t) {
				let t = N[n];
				if (!t) continue;
				t.push(e);
				let i = t.some((t) => t.id !== e.id) ? r.zoneStage.get(t[0]?.id ?? "") ?? n : n;
				r.zoneStage.set(e.id, i);
			}
			for (let e = N.length - 1; e >= 0; e--) N[e]?.length === 0 && N.splice(e, 1);
			let a = /* @__PURE__ */ new Set();
			for (let [t, { minRefCol: n }] of i) for (let [i, o] of e) o >= n && i !== t && (r.primaryZonePairs.delete(Ht(i, t)), a.add(`${i}\0${t}`));
			a.size > 0 && (r = {
				...r,
				connections: r.connections.map((e) => {
					if (e.role !== "primary") return e;
					let t = n.get(e.from), r = n.get(e.to);
					return t && r && a.has(`${t}\0${r}`) ? {
						...e,
						role: "return"
					} : e;
				})
			});
		}
	}
	if (s >= 1 && N.length >= 2) {
		let t = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
		u((e, n, r) => {
			let c = Z(n, r), l = `${n}\0${r}`;
			a.add(l), e.role === "primary" ? (T(t, l, i.pairFirstStep.get(Z(e.from, e.to)) ?? 0), e.direction === "bidirectional" && s.add(c)) : e.role === "static" && o.add(c);
		});
		let c = Math.max(0, ...P.values()) + 1, l = (e, t) => {
			let n = P.get(e) ?? c++;
			P.set(e, n), P.set(t, n);
		};
		if (M.length > 0) for (let e = M.length - 1; e >= 0; e--) {
			let n = M[e];
			if (!n || n.groups.size < 1 || n.nodes.size < 2) continue;
			let i = d(n.id), c = !1;
			for (let u = 1; u < N.length && !c; u++) {
				let f = N[u];
				if (f) for (let p of f) {
					if (p.groups.size < 1 || p.nodes.size < 2 || d(p.id) !== i || !Yp(p, n)) continue;
					let m = Z(p.id, n.id);
					if (!o.has(m) && !s.has(m)) continue;
					let h;
					for (let e of N.slice(0, u)) {
						let r = e.find((e) => t.has(`${e.id}\0${p.id}`) && a.has(`${e.id}\0${n.id}`));
						if (r) {
							h = r.id;
							break;
						}
					}
					if (h !== void 0) {
						f.push(n), M.splice(e, 1), r.auxiliaryZones.delete(n.id), r.zoneStage.set(n.id, r.zoneStage.get(p.id) ?? u), r.primaryZonePairs.add(Ht(h, n.id)), p.nodes.size === n.nodes.size && l(p.id, n.id), c = !0;
						break;
					}
				}
			}
		}
		let f = /* @__PURE__ */ new Map(), p = (t) => {
			let n = f.get(t);
			return n || (n = Gp(e, t), f.set(t, n)), n;
		}, m = (e, t) => {
			let a = d(e.id), o = d(t.id);
			if (a < 2 || o < 2 || Math.abs(a - o) > 1) return !1;
			let s = r.connections.filter((r) => r.role === "primary" && r.direction !== "bidirectional" && n.get(r.from) === e.id && n.get(r.to) === t.id);
			if (s.length === 0 || r.connections.some((r) => r.role === "primary" && r.direction !== "bidirectional" && n.get(r.from) === t.id && n.get(r.to) === e.id)) return !1;
			let c = p(e.id);
			return s.every((e) => {
				let t = c.get(e.from);
				return t !== void 0 && i.connections.some((n) => n.role === "primary" && n.from === e.from && c.has(n.to) && c.get(n.to) !== t);
			});
		};
		for (let e = 0; e < N.length; e++) {
			let n = N[e];
			if (n && n.length !== 0) {
				for (let i of [...n]) if (!(i.groups.size < 1 || i.nodes.size < 2)) for (let a = e + 1; a < N.length; a++) {
					let c = N[a];
					if (c) {
						for (let a = c.length - 1; a >= 0; a--) {
							let u = c[a];
							if (!u || u.groups.size < 1 || u.nodes.size < 2 || !Yp(i, u)) continue;
							let f = Z(i.id, u.id);
							if (!o.has(f) && !s.has(f)) continue;
							let p = d(i.id) === d(u.id);
							(p && N.slice(0, e).some((e) => e.some((e) => {
								let n = t.get(`${e.id}\0${i.id}`);
								return n !== void 0 && n === t.get(`${e.id}\0${u.id}`);
							})) || m(i, u)) && (n.push(u), c.splice(a, 1), r.zoneStage.set(u.id, r.zoneStage.get(i.id) ?? e), p && i.nodes.size === u.nodes.size && l(i.id, u.id));
						}
						c.length === 0 && (N.splice(a, 1), a--);
					}
				}
			}
		}
	}
	if (s >= 1 && N.length >= 2) {
		let e = N[0], t = N[1], n = e?.length === 1 ? e[0] : void 0, i = t?.length === 1 ? t[0] : void 0, a = n ? w.get(n.id) : void 0, o = i ? C.get(i.id) : void 0;
		t && n && i && n.groups.size >= 1 && i.groups.size >= 1 && n.width >= 500 && i.width >= 500 && i.height <= n.height * 2.5 && a !== void 0 && o !== void 0 && a > o && (t.push(n), N.splice(0, 1), r.zoneStage.set(n.id, r.zoneStage.get(i.id) ?? 0));
	}
	let F = (e) => [e.reduce((e, t) => e + Math.max(0, ...t.map((e) => e.width)), 0) + (e.length - 1) * c.stageGap, Math.max(1, ...e.map((e) => Jp(e, c.rowGap, !1)))];
	if (s >= 1 && N.length >= 2) {
		let e = N[N.length - 1], t = e?.length === 1 ? e[0] : void 0;
		if (t && t.groups.size >= 1 && t.nodes.size >= 2 && (p.get(t.id) ?? 0) === 0 && (_.get(t.id) ?? 0) === 0 && (v.get(t.id) ?? 0) === 0 && N.slice(0, -1).some((e) => e.some((e) => (v.get(e.id) ?? 0) > 0))) {
			let [e, n] = F(N);
			e >= 1e3 && e / n >= 2.4 && (N.pop(), M.push(t), r.auxiliaryZones.add(t.id));
		}
	}
	if (s >= 1 && N.length >= 3) {
		let e = N[0], t = N[1], i = N[N.length - 1], a = i?.length === 1 ? i[0] : void 0;
		if (e && t && a && a.groups.size >= 1 && a.width >= 500 && (_.get(a.id) ?? 0) + (v.get(a.id) ?? 0) > 0) {
			let i = new Set(e.map((e) => e.id));
			if (r.connections.some((e) => e.role === "primary" && i.has(n.get(e.from) ?? "") && n.get(e.to) === a.id)) {
				let [e, n] = F(N), i = Math.max(a.width, ...t.map((e) => e.width)), o = t.reduce((e, t) => e + t.height, 0) + a.height + t.length * c.rowGap, s = N.slice(0, -1).reduce((e, t, n) => e + (n === 1 ? i : Math.max(0, ...t.map((e) => e.width))), 0) + (N.length - 2) * c.stageGap, l = Math.max(n, o);
				if (e >= 2200 && e / n >= 2.8 && s / Math.max(1, l) >= 1.4) {
					N.pop(), t.push(a);
					let e = r.zoneStage.get(t[0]?.id ?? "") ?? 1;
					r.zoneStage.set(a.id, e);
					for (let e of N.slice(2)) for (let t of e) r.primaryZonePairs.delete(Ht(t.id, a.id));
				}
			}
		}
	}
	if (s >= 1) for (let t of N) Qp(e, t);
	let I = /* @__PURE__ */ new Map(), L = [], R = N.map((e) => [...e]), z = /* @__PURE__ */ new Map();
	R.forEach((e, t) => {
		for (let n of e) {
			z.set(n.id, t);
			let e = {
				block: n,
				x: 0,
				y: 0,
				flip: 0
			};
			I.set(n.id, e), L.push(e);
		}
	});
	let B = (e) => {
		let t = (p.get(e) ?? 0) + (m.get(e) ?? 0) > 0;
		return !t && h.get(e) ? 0 : t ? 2 : 1;
	}, V = (e, t) => (w.get(e.id) ?? Infinity) - (w.get(t.id) ?? Infinity) || (E.get(e.id) ?? 0) - (E.get(t.id) ?? 0) || Bp(e.id, t.id), ee = /* @__PURE__ */ new Set();
	s >= 1 && u((e, t, n) => {
		(e.role === "static" || e.direction === "bidirectional") && ee.add(Z(t, n));
	});
	let te = (e, t) => {
		if (s < 1 || e.groups.size < 1 || t.groups.size < 1 || e.nodes.size < 2 || t.nodes.size < 2) return !1;
		let n = P.get(e.id);
		return n !== void 0 && n === P.get(t.id) || Yp(e, t) && Math.abs(d(e.id) - d(t.id)) <= 1 && ee.has(Z(e.id, t.id));
	}, H = (e) => {
		if (s < 1 || e.length < 2) return;
		let t = /* @__PURE__ */ new Set();
		for (let n = 0; n < e.length; n++) {
			if (t.has(n)) continue;
			let r = [n];
			t.add(n);
			for (let n = 0; n < r.length; n++) {
				let i = e[r[n]];
				if (i) for (let n = 0; n < e.length; n++) {
					if (t.has(n)) continue;
					let a = e[n];
					a && te(i, a) && (t.add(n), r.push(n));
				}
			}
			if (r.length < 2) continue;
			r.sort((e, t) => e - t);
			let i = r.map((t) => e[t]).sort((e, t) => (E.get(e.id) ?? 0) - (E.get(t.id) ?? 0) || Bp(e.id, t.id));
			r.forEach((t, n) => {
				e[t] = i[n];
			});
		}
	};
	for (let e of R) e.length < 2 || (e.sort((e, t) => B(e.id) - B(t.id) || (p.get(e.id) ?? 0) - (p.get(t.id) ?? 0) || V(e, t)), H(e));
	let ne = r.hasAnimate, re = c.horizontalClearance, U = c.verticalClearance, ie = (e, t, n, r) => {
		let i = e.map((e) => Jp(e, c.rowGap)), a = Math.max(0, ...i), o = 0;
		return e.forEach((e, s) => {
			let l = Math.max(0, ...e.map((e) => e.width)), u = t + (a - (i[s] ?? 0)) / 2;
			for (let t of e) {
				n && r !== void 0 && n.set(t.id, r);
				let e = qp(t), i = I.get(t.id);
				i && (i.x = o + (l - t.width) / 2, i.y = u + e), u += e + t.height + c.rowGap;
			}
			o += l + c.stageGap;
		}), a;
	}, ae = (t, n, i, a, o, s) => {
		let c = ep(e, t, r);
		return cf(c), Fp({
			doc: e,
			placed: t,
			links: c,
			flow: r,
			flowCtx: n,
			...s === void 0 ? {} : { preserveFlowOverride: s },
			rowFilter: i,
			fallback: "score-greedy",
			...o === void 0 ? {} : { fallbackTargets: o },
			symmetryGroups: P
		}, a), c;
	}, oe = () => {
		let e = M.map((e) => ({
			block: e,
			x: 0,
			y: 0,
			flip: 0
		}));
		return {
			auxPlaced: e,
			orderedAux: ol(e, L, n, r, {
				auxMode: "bands",
				cols: R,
				sideMode: "stationY",
				clampMaxSource: !0,
				decayStatic: !0,
				spacing: c
			})
		};
	}, se = nm(R, s, l, c, r, n, _, y);
	if (se) {
		let e = se.rows;
		if (e.every((e) => e.length === 1 && e[0]?.length === 1 && (e[0][0]?.groups.size ?? 0) > 0)) {
			let t = e.map((e) => e[0]?.[0]?.width ?? 0), n = Math.max(...t), r = Math.min(...t);
			if (n - r > 0 && n - r <= 80) for (let t of e) {
				let e = t[0]?.[0];
				if (e && t[0]) {
					let r = Zp(e, n);
					t[0][0] = r;
					let i = I.get(e.id);
					i && (i.block = r);
				}
			}
		}
		let t = Math.max(c.auxGap, Up), i = /* @__PURE__ */ new Map(), a = 0;
		e.forEach((e, n) => {
			a += ie(e, a, i, n) + t;
		});
		let o = rf(r, n, ne, !0, i, re);
		L.length >= 2 && ae(L, o, "any", 5);
		let s = [...L];
		if (M.length > 0) {
			let { auxPlaced: e, orderedAux: t } = oe();
			s.push(...e), ae(s, o, "multi-node", 0, t, !0);
		}
		return [...s, ...Yc(A, s, c)];
	}
	let ce = () => {
		ie(R, 0);
	};
	ce();
	let le = /* @__PURE__ */ new Map();
	u((e, t, n) => {
		if (r.auxiliaryZones.has(t) || r.auxiliaryZones.has(n)) return;
		let i = e.role === "primary" ? 3 : e.role === "return" ? .6 : .08;
		b(le, t, {
			id: n,
			otherNode: e.to,
			w: i
		}), b(le, n, {
			id: t,
			otherNode: e.from,
			w: i
		});
	});
	let ue = (e, t) => {
		let n = e.block.nodes.get(t);
		return e.y + (n ? n.y + 50 : e.block.height / 2);
	};
	for (let e = 0; e < 4; e++) {
		let t = e % 2 == 0 ? R.map((e, t) => t) : R.map((e, t) => R.length - 1 - t);
		for (let e of t) {
			let t = R[e];
			!t || t.length < 2 || (t.sort((t, n) => {
				let r = (t) => {
					let n = 0, r = 0;
					for (let { id: i, otherNode: a, w: o } of le.get(t) ?? []) {
						if (z.get(i) === e) continue;
						let t = I.get(i);
						t && (r += ue(t, a) * o, n += o);
					}
					return n > 0 ? r / n : Infinity;
				}, i = r(t.id), a = r(n.id);
				return Math.abs(i - a) > 1e-6 ? i - a : B(t.id) - B(n.id) || V(t, n);
			}), H(t), ce());
		}
	}
	let de = rf(r, n, ne, !1, void 0, re);
	if (L.length >= 2) {
		let e = ae(L, de, "any", 5);
		Sp(e, L, !1, de, re, U), yp(e, L, de, re, U), Sp(e, L, !1, de, re, U), Tp(e, L, 200, de, re, U);
	}
	let fe = [...L];
	if (M.length > 0) {
		let { auxPlaced: e, orderedAux: t } = oe();
		if (s >= 1 && R.length >= 2 && L.length >= 2) {
			let t = c.auxGap, n = e.reduce((e, t) => e + t.block.width, 0) + Math.max(0, e.length - 1) * c.horizontalClearance, r = Math.max(0, ...e.map((e) => e.block.height)), i = Math.min(...L.map((e) => e.y)), a = Math.max(...L.map((e) => e.y + e.block.height)), o = a - i, s = R.map((e) => {
				let t = e.map((e) => I.get(e.id)).filter((e) => e !== void 0), n = Math.min(...t.map((e) => e.x)), r = Math.max(...t.map((e) => e.x + e.block.width)), i = Math.min(...t.map((e) => e.y)), a = Math.max(...t.map((e) => e.y + e.block.height));
				return {
					items: t,
					minX: n,
					maxR: r,
					minY: i,
					maxB: a,
					w: r - n,
					h: a - i
				};
			}), l = new Set(e.map((e) => e.block.id)), d = /* @__PURE__ */ new Map();
			u((e, t, n) => {
				if (l.has(t) !== l.has(n)) {
					let e = l.has(t) ? n : t;
					d.set(e, (d.get(e) ?? 0) + 1);
				}
			});
			let f = [...l].reduce((e, t) => e + (_.get(t) ?? 0), 0), p = [...l].reduce((e, t) => e + (v.get(t) ?? 0), 0), m;
			for (let e of [0, R.length - 1]) {
				let l = s[e];
				if (!l || l.h + t + r > o + 24) continue;
				let u = e === 0 ? s[1] : void 0, h = e === R.length - 1 ? s[e - 1] : void 0, g = Math.round(l.minX + (l.w - n) / 2);
				if (u) {
					let e = u.minX - c.horizontalClearance;
					if (g + n > e && (g = Math.round(e - n)), g < l.minX - 40) continue;
				}
				if (h) {
					let e = h.maxR + c.horizontalClearance;
					if (g < e && (g = Math.round(e)), g + n > l.maxR + 40) continue;
				}
				for (let o of ["top", "bottom"]) {
					let s = o === "top" ? i : a - r, c = o === "top" ? Math.max(0, s + r + t - l.minY) : Math.min(0, s - t - l.maxB);
					if (l.minY + c < i - 24 || l.maxB + c > a + 24) continue;
					let u = g + n / 2, h = s + r / 2, _ = (o === "bottom" ? 60 : 0) + (e === 0 ? p - f : f - p) * 180;
					for (let [e, t] of d) {
						let n = I.get(e);
						if (!n) continue;
						let r = l.items.includes(n) ? n.y + c : n.y;
						_ += t * (Math.abs(u - (n.x + n.block.width / 2)) + Math.abs(h - (r + n.block.height / 2)));
					}
					(!m || _ < m.score) && (m = {
						colIdx: e,
						side: o,
						auxX: g,
						auxY: s,
						colShiftY: c,
						score: _
					});
				}
			}
			if (m) {
				let t = s[m.colIdx];
				if (t && m.colShiftY !== 0) for (let e of t.items) e.y += m.colShiftY;
				let n = m.auxX;
				for (let t of e) t.x = n, t.y = Math.round(m.auxY + (r - t.block.height) / 2), n += t.block.width + c.horizontalClearance;
			}
		}
		fe.push(...e), ae(fe, de, "multi-node", 0, t, !0);
	}
	return [...fe, ...Yc(A, fe, c)];
}
function im(e) {
	let t = Lt(e.groups), n = new Map(e.groups.map((e) => [e.id, 0]));
	for (let r of e.nodes) {
		let e = r.parentId;
		for (; e !== void 0;) n.set(e, (n.get(e) ?? 0) + 1), e = t.get(e);
	}
	return n;
}
function am(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = 0;
	for (let e of t) {
		if (r.has(e.id)) continue;
		let t = n.get(e.id) ?? 0, a = Math.max(1, i.get(e.id) ?? 0);
		o.set(t, (o.get(t) ?? 0) + a), s += a;
	}
	if (o.size <= 1 || s <= 0) return e;
	if (r.has(a)) return Math.max(Hp, e / o.size);
	let c = n.get(a) ?? 0, l = o.get(c) ?? 1;
	return Math.max(Hp, Math.min(e, l / s * e));
}
function om(e, t, n, r, i = !1, a = 0, o) {
	let s = o ? `${Math.round(o.targetAspect * 1e4)}\0${o.parentScopeFlow.zoneStage.get(t) ?? -1}\0${+!!o.parentScopeFlow.auxiliaryZones.has(t)}` : "";
	return jc(e, t, `${t}\0${+!!i}\0${a}\0${r.connections.length}\0${s}`, () => {
		let s = e.groups.filter((e) => e.parentId === t), c = e.nodes.filter((e) => e.parentId === t);
		if (s.length === 0) {
			if (i && c.length >= 4) {
				let n = new Set(c.map((e) => e.id));
				if (!r.connections.some((e) => e.from !== e.to && n.has(e.from) && n.has(e.to))) {
					let r = e.groups.find((e) => e.id === t), i = r?.label ?? "", a = !!r?.icon, o = un({ steps: e.steps.map((e) => ({
						...e,
						animations: e.animations.filter((e) => n.has(e.from) && n.has(e.to)),
						statics: e.statics.filter((e) => n.has(e.from) && n.has(e.to))
					})) }), s = Math.max(0, ...o.values()), l = Math.min(4, Math.ceil(c.length / 2)), u = Math.ceil(c.length / l), d = l * W.width + Math.max(0, l - 1) * 36, f = u * W.height + Math.max(0, u - 1) * (14 + s), p = d + 32, m = Math.max(p, sn(i, a)), h = 16 + Math.round((m - p) / 2), g = cn(i, m, a) + 16 + s, _ = g + f + 16, v = /* @__PURE__ */ new Map();
					c.forEach((e, t) => {
						let n = Math.floor(t / l), r = t % l;
						v.set(e.id, {
							x: h + r * (W.width + 36),
							y: g + n * (W.height + 14 + s),
							width: W.width,
							height: W.height
						});
					});
					let y = /* @__PURE__ */ new Map([[t, {
						x: 0,
						y: 0,
						width: m,
						height: _
					}]]), b = c.map(({ parentId: e, ...t }) => t);
					return Xp(t, m, _, g, f, s, o, s === 0, v, y, b, []);
				}
			}
			let a = o?.parentOwners ?? Bc(e), s = o ? {
				...r,
				zoneStage: o.parentScopeFlow.zoneStage,
				auxiliaryZones: o.parentScopeFlow.auxiliaryZones
			} : r, l = Ac(e), u = new Map(a);
			for (let e of c) u.set(e.id, t);
			return Gc(e, t, n, void 0, l, u, s);
		}
		if (s.length === 1 && c.length === 0 && s[0]) return tm(e, t, [{
			block: om(e, s[0].id, n, r, i, a + 1, o),
			x: 0,
			y: 0,
			flip: 0
		}]);
		let l = Gp(e, t), u = lo(new Set(s.map((e) => e.id)), [...s.map((e) => e.id), ...c.map((e) => e.id)].sort(Bp), l, r), d = Kp(e, s, r, u), f = kc(e), p = im(e), m = o?.targetAspect ?? am(Vp, Rt(e.groups), r.zoneStage, r.auxiliaryZones, p, t), h = [...s.map((t) => om(e, t.id, n, r, u.auxiliaryZones.has(t.id), a + 1, {
			parentOwners: l,
			parentScopeFlow: u,
			targetAspect: am(m, s, u.zoneStage, u.auxiliaryZones, p, t.id)
		})), ...c.map((e) => $p(e.id, f))];
		if (Go(e)) {
			let r = ts(e, h, t, {
				columnLayout: n,
				buildNested: om,
				buildSingle: Gc,
				computeFlip: Hc
			}), i = Math.max(0, ...d.values()) + 1;
			for (let e of r) {
				let t = e.map((e) => d.get(e)).find((e) => e !== void 0) ?? i++;
				for (let n of e) d.set(n, t);
			}
		}
		if (ls()) {
			let n = mc(e, h, t, Hc), r = Math.max(0, ...d.values()) + 1;
			for (let [e, t] of n) if ((u.zoneStage.get(e) ?? 0) === (u.zoneStage.get(t) ?? 0) && u.auxiliaryZones.has(e) === u.auxiliaryZones.has(t)) {
				let n = d.get(e) ?? d.get(t) ?? r++;
				d.set(e, n), d.set(t, n);
			}
		}
		let g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map();
		for (let e of h) {
			let t = d.get(e.id);
			t !== void 0 && (g.set(t, Math.max(g.get(t) ?? 0, e.width)), _.set(t, Math.min(_.get(t) ?? Infinity, e.width)));
		}
		return tm(e, t, rm(e, h.map((e) => {
			let t = d.get(e.id);
			if (t === void 0) return e;
			let n = g.get(t) ?? e.width;
			return n - (_.get(t) ?? e.width) <= 80 ? Zp(e, n) : e;
		}), l, u, r, d, i, a + 1, wc, m));
	});
}
function sm(e, t) {
	let n = Rt(e.groups)[0];
	if (!n) return t(e);
	let r = oo(e), i = Bc(e), a = un(e);
	return dl(rm(e, [om(e, n.id, t, r, !1, 0), ...e.nodes.filter((e) => e.parentId === void 0).map((e) => $p(e.id, a))], i, r, r, /* @__PURE__ */ new Map(), !1, 0, Cc));
}
// src/layout/zonePlace.ts
var cm = 80, lm = 44, um = 58;
function dm(e) {
	return e.map((e) => ({
		x: e.x,
		y: e.y,
		flip: e.flip
	}));
}
function fm(e, t) {
	e.forEach((e, n) => {
		let r = t[n];
		r && (e.x = r.x, e.y = r.y, e.flip = r.flip);
	});
}
function pm(e, t) {
	return e.map((e, n) => {
		let r = t[n] ?? {
			x: e.x,
			y: e.y,
			flip: e.flip
		};
		return {
			block: Op(e.block),
			x: r.x,
			y: r.y,
			flip: r.flip
		};
	});
}
var mm = (e, t) => e < t ? -1 : +(e > t);
function hm(e, t, n = om) {
	let r = Lc(e), i = Kt(r), a = oo(r, i), { blocks: o, owners: s } = Kc(r, t, void 0, a, n), { connected: c } = Jc(o, a, s), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
	for (let e of a.connections) {
		let t = s.get(e.from) ?? e.from, n = s.get(e.to) ?? e.to, r = a.pairFirstStep.get(Z(e.from, e.to)) ?? 0;
		u.set(t, Math.min(u.get(t) ?? r, r)), u.set(n, Math.min(u.get(n) ?? r, r)), e.role !== "static" && (l.set(t, Math.min(l.get(t) ?? r, r)), l.set(n, Math.min(l.get(n) ?? r, r))), e.role === "primary" && t !== n && (d.set(t, (d.get(t) ?? 0) + 1), d.set(n, (d.get(n) ?? 0) + 1));
	}
	let f = [...c].sort((e, t) => {
		let n = +!!a.auxiliaryZones.has(e.id), r = +!!a.auxiliaryZones.has(t.id);
		if (n !== r) return n - r;
		let i = l.get(e.id) ?? u.get(e.id) ?? 0, o = l.get(t.id) ?? u.get(t.id) ?? 0;
		if (i !== o) return i - o;
		let s = a.zoneStage.get(e.id) ?? 0, c = a.zoneStage.get(t.id) ?? 0;
		if (s !== c) return s - c;
		let f = d.get(e.id) ?? 0, p = d.get(t.id) ?? 0;
		return e.nodes.size === t.nodes.size ? f === p ? mm(e.id, t.id) : p - f : t.nodes.size - e.nodes.size;
	}), p = new Set(f.flatMap((e) => [...e.nodes.keys()])), m = zt(r.groups), h = Zc(f, a), g = rl(f, a, s), _ = rf(a, s, h, g.wrapped, g.wrapped ? g.rowOfBlock : void 0), v = g.rows.flat(), y = g.auxiliary, x = il(r, f, s, a), S = f.reduce((e, t) => e + t.nodes.size, 0), C = Dp(f.length, S, h), w = /* @__PURE__ */ new Map();
	for (let e of i) e.from !== e.to && (b(w, e.from, e.to), b(w, e.to, e.from));
	let T = new Map(f.map((e) => [e.id, kp(e.nodes)])), E = Ti(r).filter(([e, t]) => p.has(e) && p.has(t)), D = C.slackRanks ? Mp(r, i, f, a, s, w) : /* @__PURE__ */ new Map();
	return {
		connDoc: r,
		connected: f,
		flow: a,
		flowCtx: _,
		preserveFlow: h,
		hasNestedGroups: r.groups.some((e) => e.parentId !== void 0),
		refineBudget: C,
		grid: g,
		columns: v,
		auxiliary: y,
		start: x,
		nodeParent: Lt(r.nodes),
		owners: s,
		zoneOf: m,
		adj: w,
		docLinks: E,
		baseOrders: T,
		slackMeta: D,
		blockCache: /* @__PURE__ */ new Map()
	};
}
function gm(e) {
	let { columns: t, flow: n, owners: r } = e, i = 0;
	for (let e of t) for (let t of e) {
		let e = n.zoneStage.get(t.id) ?? 0;
		e > i && (i = e);
	}
	let a = (e) => {
		let t = n.zoneStage.get(e) ?? 0, a = 0, o = 0;
		for (let s of n.connections) {
			let c = r.get(s.from) ?? s.from, l = r.get(s.to) ?? s.to;
			if (c === l || c !== e && l !== e) continue;
			let u = c === e ? l : c, d = n.auxiliaryZones.has(u);
			if (d && l === e) continue;
			let f = d ? i + .5 : n.zoneStage.get(u) ?? t;
			if (!d && f === t) continue;
			let p = n.pairFirstStep.get(Z(s.from, s.to)) ?? 0, m = d ? (n.hasAnimate ? .04 : .3) / (1 + .5 * p) : s.role === "primary" ? 2 / (1 + .08 * p) : s.role === "return" ? .8 / (1 + .08 * p) : (n.hasAnimate ? .04 : .3) / (1 + .5 * p);
			a += f * m, o += m;
		}
		return o > 0 ? a / o : t;
	}, o = [];
	for (let e of t) {
		if (e.length <= 2) {
			o.push([...e]);
			continue;
		}
		let t = [...e].sort((e, t) => a(e.id) - a(t.id) || mm(e.id, t.id)), n = Math.ceil(t.length / 2);
		o.push(t.slice(0, n), t.slice(n));
	}
	return o;
}
function _m(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = t.get(r.block.id);
		if (e === void 0) continue;
		let i = n.get(e), a = r.y + r.block.height;
		i ? (i.minY = Math.min(i.minY, r.y), i.maxBot = Math.max(i.maxBot, a)) : n.set(e, {
			minY: r.y,
			maxBot: a
		});
	}
	let r = [...n.entries()].sort((e, t) => e[0] - t[0]);
	for (let e = 1; e < r.length; e++) {
		let t = r[e - 1]?.[1], n = r[e]?.[1];
		if (t && n && t.maxBot + 34 > n.minY) return !1;
	}
	return !0;
}
function vm(e, t, n, r, i, a) {
	let o = dm(e);
	a();
	let s = !i || _m(e, i), c = Rp(e, n, r);
	s && c || (fm(e, o), cf(t));
}
function ym(e, t, n) {
	let r = new Set(n.map((e) => e.id));
	for (let n of e.connections) {
		if (n.role !== "primary") continue;
		let i = t.get(n.from) ?? n.from, a = t.get(n.to) ?? n.to;
		if (r.has(i) && !r.has(a) && (e.pairFirstStep.get(Z(n.from, n.to)) ?? 0) > 1) return !0;
	}
	return !1;
}
function bm(e, t, n = "bands") {
	let { connDoc: r, connected: i, auxiliary: a, start: o, flow: s, flowCtx: c, owners: l } = e, u = /* @__PURE__ */ new Map(), d = i.map((e) => {
		let t = o.get(e.id) ?? {
			x: 0,
			y: 0
		}, n = {
			block: Op(e),
			x: t.x,
			y: t.y,
			flip: 0
		};
		return u.set(e.id, n), n;
	}), f = d.filter((e) => !s.auxiliaryZones.has(e.block.id)), p = /* @__PURE__ */ new Map();
	for (let e of s.connections) {
		let t = l.get(e.from), n = l.get(e.to);
		if (!t || !n || t === n) continue;
		let r = s.pairFirstStep.get(Z(e.from, e.to)) ?? 0, i = e.role === "primary" ? 3 / (1 + .08 * r) : e.role === "return" ? .6 / (1 + .08 * r) : (s.hasAnimate ? .06 : .3) / (1 + .35 * r);
		b(p, t, {
			id: n,
			selfNode: e.from,
			otherNode: e.to,
			w: i
		}), b(p, n, {
			id: t,
			selfNode: e.to,
			otherNode: e.from,
			w: i
		});
	}
	let m = (e, t) => {
		let n = e.block.nodes.get(t);
		return e.y + (n ? n.y + 50 : e.block.height / 2);
	}, h = (t ?? e.grid.rows).map((e) => e.map((e) => [...e])), g = /* @__PURE__ */ new Map();
	h.forEach((e, t) => {
		e.forEach((e, n) => {
			for (let r of e) g.set(r.id, {
				ri: t,
				ci: n
			});
		});
	});
	let _ = () => {
		let t = e.grid.wrapped ? h : [h[0] ?? []], n = 0;
		for (let r of t) {
			let t = r.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * lm), i = Math.max(0, ...t), a = 0;
			r.forEach((e, r) => {
				let o = Math.max(0, ...e.map((e) => e.width)), s = n + (i - (t[r] ?? 0)) / 2;
				for (let t of e) {
					let e = u.get(t.id);
					e && (e.x = a + (o - t.width) / 2, e.y = s), s += t.height + lm;
				}
				a += o + cm;
			}), e.grid.wrapped && (n += i + um);
		}
	};
	_();
	let v = /* @__PURE__ */ new Map(), y = (e, t, n, r) => {
		v.clear();
		for (let i of n) {
			let n = 0, a = 0;
			for (let { id: o, otherNode: c, w: l } of p.get(i.id) ?? []) {
				let i = g.get(o);
				if (s.auxiliaryZones.has(o)) continue;
				if (r) {
					if (!i || i.ri > e || i.ri === e && i.ci >= t) continue;
				} else if (i && i.ri === e && i.ci === t) continue;
				let d = u.get(o);
				d && (a += m(d, c) * l, n += l);
			}
			v.set(i.id, n > 0 ? a / n : Infinity);
		}
		let i = n.map((e) => e.id);
		return n.sort((e, t) => v.get(e.id) - v.get(t.id) || mm(e.id, t.id)), n.some((e, t) => e.id !== i[t]) ? (_(), !0) : !1;
	};
	for (let e = 0; e < h.length; e++) {
		let t = h[e];
		if (t) for (let n = 0; n < t.length; n++) {
			let r = t[n];
			r && r.length >= 2 && y(e, n, r, !0);
		}
	}
	for (let e = 0; e < 6; e++) {
		let t = !1, n = e % 2 != 0;
		for (let e = 0; e < h.length; e++) {
			let r = n ? h.length - 1 - e : e, i = h[r];
			if (i) for (let e = 0; e < i.length; e++) {
				let a = n ? i.length - 1 - e : e, o = i[a];
				o && o.length >= 2 && y(r, a, o, !1) && (t = !0);
			}
		}
		if (!t) break;
	}
	let x = h.flat();
	if (!e.grid.wrapped && e.preserveFlow) {
		let e = /* @__PURE__ */ new Map();
		for (let t of x) for (let n of t) e.set(n.id, t);
		for (let { a: t, b: n, allowed: r } of c.corridors) {
			if (r.size === 0) continue;
			let i = u.get(t), a = u.get(n);
			if (!i || !a) continue;
			let o = Math.min(i.x + i.block.width / 2, a.x + a.block.width / 2), s = Math.max(i.x + i.block.width / 2, a.x + a.block.width / 2), c = [...r].map((e) => u.get(e)).filter((e) => e !== void 0 && e.x + e.block.width / 2 > o && e.x + e.block.width / 2 < s);
			if (c.length === 0) continue;
			let l = f.filter((e) => {
				if (e === i || e === a || r.has(e.block.id)) return !1;
				let t = e.x + e.block.width / 2;
				return t > o && t < s;
			});
			if (l.length === 0) continue;
			let d = Math.min(...c.map((e) => e.y)), p = Math.max(...c.map((e) => e.y + e.block.height)), m = l.filter((e) => e.y + e.block.height <= d + 4), h = l.filter((e) => e.y >= p - 4);
			if (m.length === l.length) {
				let r = Math.max(...m.map((e) => e.y + e.block.height)) + 8;
				(e.get(t)?.length ?? 0) === 1 && i.y < r && (i.y = r), (e.get(n)?.length ?? 0) === 1 && a.y < r && (a.y = r);
			} else if (h.length === l.length) {
				let r = Math.min(...h.map((e) => e.y)) - 8;
				(e.get(t)?.length ?? 0) === 1 && i.y + i.block.height > r && (i.y = r - i.block.height), (e.get(n)?.length ?? 0) === 1 && a.y + a.block.height > r && (a.y = r - a.block.height);
			}
		}
	}
	let S = /* @__PURE__ */ new Map();
	for (let e of x) e.forEach((t, n) => {
		S.set(t.id, e.length <= 1 ? .5 : n / (e.length - 1));
	});
	if (f.length > 0) {
		let t = ep(r, f, s);
		if (cf(t), Fp({
			doc: r,
			placed: f,
			links: t,
			flow: s,
			flowCtx: c,
			rowFilter: "any",
			fallback: "score-greedy"
		}, 0), e.grid.wrapped) {
			let n = e.grid.rowOfBlock;
			vm(f, t, c, /* @__PURE__ */ new Map(), n, () => {
				Sp(t, f, !1, c, 60);
			});
		} else Sp(t, f, !1, c, 60), vp(t, f, c), yp(t, f, c), Sp(t, f, !1, c, 60), Tp(t, f, 300, c);
	}
	if (a.length > 0) {
		let t = ol(a.map((e) => u.get(e.id)).filter((e) => e !== void 0), f, l, s, {
			auxMode: n,
			cols: x,
			rowFracOf: S,
			sideMode: "stationY",
			clampMaxSource: !0,
			decayStatic: !0
		}), i = ep(r, d, s);
		if (cf(i), e.preserveFlow && !e.grid.wrapped) {
			let e = /* @__PURE__ */ new Map();
			for (let t of i) if (t.role === "primary" && !Qa({
				from: t.from,
				to: t.to,
				role: t.role
			}, s, l)) {
				let n = e.get(t.source);
				n || (n = [], e.set(t.source, n)), n.push(t);
			}
			let t = dm(d), n = ip(i, c), r = [];
			for (let e of i) if (!(e.role !== "primary" || !s.auxiliaryZones.has(e.source.block.id) || s.auxiliaryZones.has(e.target.block.id) || Qa({
				from: e.from,
				to: e.to,
				role: e.role
			}, s, l)) && e.ax >= e.bx - 24) {
				for (e.target.x += Math.ceil(e.ax + 24 - e.bx); !$c(e.target, d, 60);) e.target.x += 60;
				cf(i), r.push(e.target);
			}
			if (r.length > 0) {
				let a = 0, o = d.length * i.length + 16;
				for (let t = 0; t < r.length && a < o; t++) {
					let n = r[t];
					if (n) {
						for (let t of e.get(n) ?? []) if (t.ax >= t.bx - 24) {
							for (a++, t.target.x += Math.ceil(t.ax + 24 - t.bx); !$c(t.target, d, 60);) t.target.x += 60;
							cf(i), r.push(t.target);
						}
					}
				}
				(a >= o || ip(i, c) > n) && (fm(d, t), cf(i));
			}
		}
		Fp({
			doc: r,
			placed: d,
			links: i,
			flow: s,
			flowCtx: c,
			preserveFlowOverride: !0,
			rowFilter: "multi-node",
			fallback: "score-greedy",
			fallbackTargets: t
		}, n === "right-top" ? e.refineBudget.flipBitmaskCap : 0);
	}
	return d;
}
function xm(e, t, n, r, i) {
	if (!i.preserveFlow || i.corridors.length === 0) return;
	let a = i.wrapped ? i.rowOfBlock : void 0, o = () => ao(i.corridors, Wd(t), a), s = o();
	if (s !== 0) for (let c = 0; c < 3 && s > 0; c++) {
		let c = !1, l = new Map(t.map((e) => [e.block.id, e]));
		for (let u of i.corridors) {
			let d = a?.get(u.a), f = a?.get(u.b);
			if (d !== void 0 && f !== void 0 && d !== f) continue;
			let p = l.get(u.a), m = l.get(u.b);
			if (!p || !m) continue;
			let h = p.x + p.block.width / 2, g = m.x + m.block.width / 2, _ = Math.min(h, g), v = Math.max(h, g), y = Math.min(p.y, m.y), b = Math.max(p.y + p.block.height, m.y + m.block.height);
			for (let l of t) {
				if (l === p || l === m || u.allowed.has(l.block.id)) continue;
				if (a) {
					let e = a.get(l.block.id);
					if (e !== void 0 && (d !== void 0 && e !== d || f !== void 0 && e !== f)) continue;
				}
				let h = l.x + l.block.width / 2;
				if (!(h > _ && h < v && l.y < b && l.y + l.block.height > y)) continue;
				let g = l.x, x = l.y;
				cf(n);
				let S = ip(n, i), C = op(e, t, n, r, i, {
					mode: "intrusion",
					intrusions: s
				}), w = v - l.block.width / 2 + 2, T = [
					{
						x: w,
						y: x
					},
					{
						x: g,
						y: y - 35 - l.block.height
					},
					{
						x: g,
						y: b + 35
					},
					{
						x: w,
						y: y - 35 - l.block.height
					}
				];
				for (let e of t) {
					if (e === l) continue;
					let t = e.x + e.block.width + 61, n = e.x - 61 - l.block.width;
					T.push({
						x: Math.max(w, e.x),
						y: e.y - 35 - l.block.height
					}, {
						x: Math.max(w, e.x),
						y: e.y + e.block.height + 35
					}, {
						x: t,
						y: x
					}, {
						x: t,
						y: e.y
					}, {
						x: t,
						y: e.y - 35 - l.block.height
					}, {
						x: Math.max(w, t),
						y: e.y - 35 - l.block.height
					}, {
						x: t,
						y: y - 4 - l.block.height
					}, {
						x: t,
						y: b + 4
					}, {
						x: n,
						y: y - 4 - l.block.height
					});
				}
				let E;
				for (let a of T) {
					if (l.x = a.x, l.y = a.y, !$c(l, t) || (cf(n), ip(n, i) > S)) continue;
					let c = o();
					if (c >= s) continue;
					let u = op(e, t, n, r, i, {
						mode: "intrusion",
						intrusions: c
					});
					u < C && (!E || u < E.cost) && (E = {
						x: a.x,
						y: a.y,
						cost: u,
						intCount: c
					});
				}
				E ? (l.x = E.x, l.y = E.y, s = E.intCount, cf(n), c = !0) : (l.x = g, l.y = x, cf(n));
			}
		}
		if (!c) break;
	}
}
function Sm(e, t, n = om) {
	let r = hm(e, t, n);
	if (r.connected.length === 0) return /* @__PURE__ */ new Map();
	let { connDoc: i, connected: a, flow: o, flowCtx: s, hasNestedGroups: c, refineBudget: l, nodeParent: u, owners: d, zoneOf: f, adj: p, docLinks: m, baseOrders: h, slackMeta: g, blockCache: _ } = r, v = /* @__PURE__ */ new Map();
	if (Go(i)) {
		let e = 1;
		for (let t of Zo(i)) {
			if (t.parentId !== null) continue;
			let n = e++;
			for (let e of t.members) v.set(e, n);
		}
	}
	let y = new Uint8Array(a.length);
	s.preserveFlow && r.grid.rows[0]?.[0]?.length === 1 && a.forEach((e, t) => {
		e.flippable && !v.has(e.id) && Ap(e) && !o.auxiliaryZones.has(e.id) && (o.zoneStage.get(e.id) ?? 0) === 0 && (y[t] = 1);
	});
	let b = !r.grid.wrapped && r.auxiliary.length > 0 && ym(o, d, r.auxiliary), x = [], S = bm(r, r.grid.rows, "bands"), C = dm(S);
	x.push({
		poses: C,
		auxMode: "bands"
	});
	let w = (e, t) => e.some((e, n) => Math.abs(e.x - (t[n]?.x ?? 0)) > 1 || Math.abs(e.y - (t[n]?.y ?? 0)) > 1 || e.flip !== (t[n]?.flip ?? 0));
	if (b) {
		let e = dm(bm(r, r.grid.rows, "right-top"));
		w(e, C) && x.push({
			poses: e,
			auxMode: "right-top"
		});
	}
	if (!r.grid.wrapped && r.grid.rows[0]?.some((e) => e.length >= 3)) {
		let e = Lf(S);
		if (e.width / Math.max(1, e.height) < 1.35) {
			let e = gm(r), t = dm(bm(r, [e], "bands"));
			if (x.push({
				poses: t,
				auxMode: "bands"
			}), b) {
				let n = dm(bm(r, [e], "right-top"));
				w(n, t) && x.push({
					poses: n,
					auxMode: "right-top"
				});
			}
		}
	}
	let T = r.grid.wrapped || r.auxiliary.length > 0 ? [{
		aside: !1,
		breathe: !1
	}] : !c && a.length <= 10 ? [
		{
			aside: !1,
			breathe: !1
		},
		{
			aside: !0,
			breathe: !1
		},
		{
			aside: !1,
			breathe: !0
		},
		{
			aside: !0,
			breathe: !0
		}
	] : [{
		aside: !1,
		breathe: !1
	}, {
		aside: !0,
		breathe: !1
	}], E = a.every((e) => e.flippable), D = r.auxiliary.length > 0 ? 0 : -1, O = Infinity, k = /* @__PURE__ */ new Map();
	for (let { poses: e, auxMode: n } of x) for (let { aside: a, breathe: b } of T) {
		let x = pm(S, e), C = new Map(h), w = ep(i, x, o);
		cf(w);
		let T = n === "bands" ? Lp(x, s) : /* @__PURE__ */ new Map(), A = r.grid.wrapped ? r.grid.rowOfBlock : void 0, j = /* @__PURE__ */ new Map(), M = (e, t, n) => Fp({
			doc: i,
			placed: x,
			links: w,
			flow: o,
			flowCtx: s,
			fallback: "score-greedy",
			...v.size > 0 ? { symmetryGroups: v } : {},
			...e
		}, t, n), N = () => {
			Pp(x, u, d, p, m, l, o) && (w = ep(i, x, o), cf(w));
		};
		if (r.grid.wrapped) vm(x, w, s, T, A, () => {
			Sp(w, x, !1, s, 60);
		}), M({}, l.flipBitmaskCap, y), N(), vm(x, w, s, T, A, () => {
			Tp(w, x, 120, s, 60);
		});
		else {
			if (vm(x, w, s, T, void 0, () => {
				Sp(w, x, a, s, 60), vp(w, x, s, 60), yp(w, x, s, 60), Sp(w, x, a, s, 60);
			}), j = Np(i, t, x, d, f, u, p, C, g, _, o, s, l), j.size > 0 && (w = ep(i, x, o), cf(w), vm(x, w, s, T, void 0, () => {
				yp(w, x, s, 60);
			})), s.preserveFlow && s.corridors.length > 0 && vm(x, w, s, T, void 0, () => {
				xm(i, x, w, o, s);
			}), M({ preserveFlowOverride: !0 }, l.flipBitmaskCap, y) && r.auxiliary.length > 0 && n === "bands") {
				let e = x.filter((e) => !o.auxiliaryZones.has(e.block.id));
				ol(x.filter((e) => o.auxiliaryZones.has(e.block.id)), e, d, o, {
					auxMode: "bands",
					cols: r.grid.rows.flat(),
					sideMode: "stationY",
					clampMaxSource: !0,
					decayStatic: !0
				}), T.clear();
				for (let [e, t] of Lp(x, s)) T.set(e, t);
				cf(w);
			}
			!c && l.slackRanks && M({ flippability: "unflippable" }, 0), N(), zp(x, w, m, o, s, l, 60, n === "bands"), N(), b && (Cp(x, s), cf(w)), vm(x, w, s, T, void 0, () => {
				Tp(w, x, 120, s, 60);
			});
		}
		let P = (e) => {
			let t = mn([...Object.values(e.nodes), ...Object.values(e.groups)]);
			return t.width / Math.max(1, t.height);
		}, F = dl(x), I = P(F), L = op(i, x, w, o, s, {
			mode: "full",
			layout: F,
			columnsCount: r.columns.length,
			hasNestedGroups: c,
			allFlippable: E,
			firstAuxIdx: D,
			entryMask: y
		});
		if (L < O) {
			let e = dm(x);
			if (vm(x, w, s, T, A, () => {
				Tp(w, x, 300, s, 60);
			}), !r.grid.wrapped && (c && vm(x, w, s, T, void 0, () => {
				Ep(w, x, 900, s, 60);
			}), b && D < 0 ? (Cp(x, s), cf(w)) : !b && s.preserveFlow && D < 0 && !c && I > 1.5 && (Cp(x, s, 86, !0), cf(w)), s.preserveFlow)) {
				let t = P(dl(x));
				(t < 1.08 && I >= 1.08 || b && D < 0 && t < 1.78 && I >= 1.78) && (fm(x, e), cf(w));
			}
			O = L, k = jp(x, C, j);
		}
	}
	return k;
}
// src/layout/index.ts
var Cm;
function wm(e) {
	return JSON.stringify([
		Ic(e),
		e.nodes.map((e) => [
			e.id,
			e.label,
			e.icon,
			e.sub ?? ""
		]),
		e.groups.map((e) => [
			e.id,
			e.label,
			e.icon ?? "",
			e.like ?? ""
		]),
		e.steps.map((e) => [e.animations.map((e) => [
			e.from,
			e.to,
			e.style,
			e.direction
		]), e.statics.map((e) => [
			e.from,
			e.to,
			e.style,
			e.direction,
			e.label ?? ""
		])])
	]);
}
function Tm(e) {
	let t = globalThis;
	if (!(t.__davEngine === "now" || t.__davEngine !== "zero" && typeof process < "u" && process.env?.DAV_ENGINE === "now")) {
		let t = Am(e);
		return jm?.key !== t && (jm = {
			key: t,
			layout: Mm(e)
		}), jm.layout;
	}
	let n = Zt(), r = n && e.groups.length > 1 ? wm(e) : void 0;
	if (r !== void 0 && Cm?.key === r && Cm.evaluator === n) return Cm.layout;
	let i = /* @__PURE__ */ new Map(), a = n ? (t, r) => {
		if (t !== e) return n(t, r);
		let a = gc(r), o = i.get(a);
		if (o) return o;
		let s = n(t, r);
		return i.set(a, s), s;
	} : void 0, o = (t) => {
		if (!Nc(e)) {
			let t, n = Dl(e, (e) => {
				let n = pu(e, Wp(e) ? sm(e, Ol) : Ol(e));
				return t ??= n, n;
			});
			return {
				placed: t ?? n,
				straightened: n,
				headFinal: Js(e, Rn(e, n))
			};
		}
		let n = pu(e, Mc(e, () => {
			let n = t ? Im(Rc(e), om) : Dm(e, om);
			return n ? ul(e, n, Ol, om) : Ol(e);
		})), r = yl(e, n);
		return {
			placed: n,
			straightened: r,
			headFinal: Js(e, Rn(e, r))
		};
	}, s = o(!1), c;
	if (!a || e.groups.length <= 1) c = _d(e, Js(e, s.headFinal, !0));
	else {
		let t = (e, t) => Js(e, Rn(e, yl(e, t))), n = (t, n, r) => _d(e, mu(e, pc(e, uc(e, oc(e, t, n), n, r), n), n)), r = Js(e, md(e, s.placed, s.straightened, s.headFinal, t, a), !0);
		if (hc(e, r)) {
			let i = _c(e), [s, l] = us(() => {
				let r = o(!0), a = _d(e, mu(e, pc(e, uc(e, r.headFinal, i, !0), i), i)), s = Js(e, md(e, r.placed, r.straightened, r.headFinal, t, i), !0);
				return [a, n(s, i, !0)];
			}), u = n(r, i, !1);
			c = vc(e, _d(e, r), [
				s,
				l,
				u
			], a, i);
		} else c = n(r, a, !1);
	}
	if (Go(e)) {
		let t = c;
		if (c = ss(e, c, {
			columnLayout: Ol,
			buildNested: om,
			buildSingle: Gc,
			computeFlip: Hc
		}, a), a) {
			if (c !== t) {
				let n = rs(e), r = /* @__PURE__ */ new Set();
				for (let [e, i] of n.repContainerToClass) i.members.includes(e) && i.members.some((e) => {
					let n = t.groups[e], r = c.groups[e];
					return !n || !r || Math.abs(r.x - n.x) > 4 || Math.abs(r.y - n.y) > 4 || Math.abs(r.width - n.width) > 2 || Math.abs(r.height - n.height) > 2;
				}) && r.add(e);
				r.size > 0 && (c = md(e, c, c, c, (e, t) => Js(e, Rn(e, t)), a, void 0, r));
			}
			c = pc(e, c, a);
			let n = $o(e);
			c = To(e, c, a, n), c = Eo(e, c, a, n), c = xd(e, c, a, n);
		} else c = xd(e, c, void 0, $o(e));
	} else a ? (c = Bo(e, c, a), c = To(e, c, a), c = Eo(e, c, a), c = xd(e, c, a)) : c = xd(e, c);
	return r !== void 0 && n && (Cm = {
		key: r,
		evaluator: n,
		layout: c
	}), c;
}
function Em(e) {
	return Nc(e);
}
function Dm(e, t = om) {
	if (!Nc(e)) return;
	let n = Pm(e);
	return n && Fm(n.key, Im(n.doc, t)), Nm?.placement;
}
function Om(e, t, n, r, i, a) {
	let o = Do(e, t), s = new Set(e), c = (e) => r?.[e] ?? o.rank.get(e) ?? 0, l = new Set(o.back.map((e) => Z(e.from, e.to))), u = new Set(o.back.map((e) => `${e.from}\0${e.to}`)), d = new Map(e.map((e) => [e, []])), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Set();
	for (let [e, n] of t) {
		if (e === n || !s.has(e) || !s.has(n)) continue;
		let t = Z(e, n);
		f.has(t) || f.set(t, [e, n]), !u.has(`${e}\0${n}`) && c(e) < c(n) && (d.get(e)?.push(n), p.set(t, [e, n]), m.add(`${e}\0${n}`));
	}
	let h, g = (t) => {
		if (!h) {
			h = /* @__PURE__ */ new Map();
			for (let t of e) {
				if (h.has(t)) continue;
				h.set(t, t);
				let e = [t];
				for (let n = 0; n < e.length; n++) {
					let r = e[n];
					if (r !== void 0) for (let n of d.get(r) ?? []) h.has(n) || (h.set(n, t), e.push(n));
				}
			}
		}
		return h.get(t) ?? t;
	}, _, v = () => {
		if (!_) {
			_ = /* @__PURE__ */ new Map();
			for (let [e, t] of a ?? []) {
				if (e === t) continue;
				let n = _.get(e);
				n ? n.push(t) : _.set(e, [t]);
			}
		}
		return _;
	}, y = [...o.back], b = new Set(l), x = new Set(u);
	for (let e of n) {
		if (e.from === e.to || !s.has(e.from) || !s.has(e.to)) continue;
		let t = Z(e.from, e.to);
		if (b.has(t) || p.has(t)) continue;
		let [n, r] = f.get(t) ?? [e.from, e.to], i = no(d, r, n);
		if (i) b.add(t), x.add(`${n}\0${r}`), y.push({
			from: n,
			to: r,
			loop: i,
			root: g(r)
		});
		else if ((e.role !== "static" || f.has(t)) && c(n) >= c(r)) {
			let e = a ? no(v(), r, n) : void 0;
			e && e.length >= 2 && (b.add(t), x.add(`${n}\0${r}`), y.push({
				from: n,
				to: r,
				loop: e,
				root: g(r)
			}));
		}
	}
	if (i) for (let [e, t] of i) {
		let n = `${e}\0${t}`;
		if (e === t || !s.has(e) || !s.has(t) || x.has(n) || m.has(n)) continue;
		let r = no(d, t, e);
		r && r.length >= 2 && (x.add(n), y.push({
			from: e,
			to: t,
			loop: r,
			root: g(t)
		}));
	}
	return y;
}
function km(e) {
	let t = e.nodes.map((e) => e.id), n = Kt(e), r = [];
	for (let t of e.steps) {
		for (let e of t.animations) e.direction === "forward" && e.from !== e.to && r.push([e.from, e.to]);
		for (let e of t.statics) e.direction === "forward" && e.from !== e.to && r.push([e.from, e.to]);
	}
	if (!Nc(e)) {
		let i = oo(e, n);
		return Om(t, i.forwardEdges, i.connections, void 0, r);
	}
	let i = Dm(e), a = Bc(e), o = Lc(e), s = o === e ? null : new Set(Rt(o.groups).map((e) => e.id)), c = oo(e, n), l = o === e ? c : oo(o);
	return Rt(e.groups).flatMap((e) => {
		let o = t.filter((t) => a.get(t) === e.id), u = new Set(o), d = n.filter((e) => u.has(e.from) && u.has(e.to)), f = s === null || s.has(e.id) ? l : c, p = Uc(u, d, f, a), m = r.filter(([e, t]) => u.has(e) && u.has(t));
		return Om(o, p.forwardEdges, p.connections, i?.get(e.id)?.ranks, m, f.forwardEdges);
	});
}
function Am(e) {
	let t = globalThis;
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
		t.__davFlowParams
	]);
}
var jm;
function Mm(e) {
	return Hd(e, globalThis.__davFlowParams ?? {});
}
var Nm;
function Pm(e) {
	if (!Nc(e)) return;
	let t = Ic(e);
	if (Nm?.key === t) return;
	let n = Rc(e);
	return {
		key: t,
		doc: n,
		links: Vc(n)
	};
}
function Fm(e, t) {
	(t === void 0 || e === "" || Nm?.key !== e) && (Cm = void 0), Nm = {
		key: e,
		placement: t
	};
}
function Im(e, t = om) {
	return Nc(e) ? Sm(e, Ol, t) : void 0;
}
// src/scene/geometry.ts
var Lm = (e) => "points" in e, Rm = 82, zm = 16, Bm = 84, Vm = 18;
function Hm(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = Bm + t * Vm, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(Rm), o = i(zm), s = Um(e, n, a, 1), c = Um(e, n, o, 1);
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
function Um(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var Wm = 9, Gm = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function Km(e, t, n) {
	let r = Gm(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function qm(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var Jm = 32;
function Ym(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= Jm; e++) {
		let n = qm(i, t, e / Jm);
		i.length += Gm(a, n), r.push(i.length), a = n;
	}
	return i;
}
function Xm(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? ih((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / Jm;
		}
	}
	return 0;
}
var Zm = /* @__PURE__ */ new WeakMap();
function Qm(e) {
	let t = Zm.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: Gm(i, t)
			});
			break;
		}
		let s = Math.min(Wm, Gm(o, t) / 2, Gm(t, a) / 2), c = Km(t, o, s), l = Km(t, a, s);
		r.push({
			from: i,
			to: c,
			length: Gm(i, c)
		}), r.push(Ym(c, t, l)), i = l;
	}
	return Zm.set(e, r), r;
}
function $m(e) {
	return Lm(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function eh(e) {
	if (!Lm(e)) return {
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
function th(e, t) {
	return Lm(e) ? nh(e, t) : rh(e, t);
}
function nh(e, t) {
	let n = Qm(e), r = ih(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? qm(e, e.via, Xm(e, r)) : Km(e.from, e.to, r);
		r -= e.length;
	}
	return eh(e).end;
}
function rh(e, t) {
	let n = ih(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function ih(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function ah(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function oh(e, t, n) {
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
var sh = 8, ch = 12, lh = 12, uh = 5, dh = 7, fh = 2.5, ph = 1.25, mh = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
}), hh = (e, t) => ({
	x: e.xs[t % e.W],
	y: e.ys[t / e.W | 0]
}), gh = (e, t) => `${Math.abs(e - t) === 1 ? "h" : "v"}${Math.min(e, t)}`;
function _h(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= dh ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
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
function vh(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = mh(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - sh, !1], [e.area.x + e.area.width + sh, !1]), e.labelArea && i.push([e.labelArea.x - ch, !1], [e.labelArea.x + e.labelArea.width + ch, !1]), a.push([e.badge.y, !1], [e.area.y - sh, !1], [e.area.y + e.area.height + sh, !1]);
	});
	for (let e of t) for (let t of [-12, lh]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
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
		xs: _h(i),
		ys: _h(a)
	};
}
function yh(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = mh(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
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
		let a = mh(t), o = mh(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function bh(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function xh(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
function Sh(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, bh(a, t.x) - 1);
	for (let f = Math.max(0, bh(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = i?.ys.has(p) ?? !1;
		for (let h = d; h < s; h++) {
			let d = a[h];
			if (d >= l) break;
			let g = f * s + h;
			!m && h < s - 1 && p > t.y && p < u && a[h + 1] > t.x && d < l && xh(e.level, g, n, r?.ys.has(p) ?? !1), !(i?.xs.has(d) ?? !1) && f < c - 1 && d > t.x && d < l && o[f + 1] > t.y && p < u && xh(e.upright, g, n, r?.xs.has(d) ?? !1);
		}
	}
}
function Ch(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = (e, t, n) => t > e.x && t < e.x + e.width && n > e.y && n < e.y + e.height, s = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let c of s) {
		let s = t[c].rect, l = Math.max(0, bh(n, s.x) - 1);
		for (let t = Math.max(0, bh(r, s.y) - 1); t < a; t++) {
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
function wh(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, bh(n, o.x) - 1);
		for (let s = bh(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function Th(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, bh(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, bh(t, p - uh - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + uh) break;
				if (!(Math.abs(a - p) >= uh)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
var Eh = (e) => ({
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
}), Dh = { current: void 0 };
function Oh(e, t, n, r) {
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
function kh(e) {
	return {
		level: Eh(e),
		upright: Eh(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function Ah(e, t) {
	if (!t) return kh(e);
	let n = Dh.current, r = !0, i = 0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			prevSize: e,
			...kh(t)
		}, Dh.current = n, r = !1;
	} else i = n.prevSize, n.prevSize = e;
	let a = n.vertexUse.subarray(0, e), o = n.vertexDirs.subarray(0, e), s = n.vertexStraightH.subarray(0, e), c = n.vertexStraightV.subarray(0, e);
	return r && (a.fill(0), o.fill(0), s.fill(0), c.fill(0), i > 0 && n.vertexRoutes.fill(void 0, 0, i)), {
		level: Oh(n.level, e, r, i),
		upright: Oh(n.upright, e, r, i),
		vertexUse: a,
		vertexDirs: o,
		vertexStraightH: s,
		vertexStraightV: c,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function jh(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 7 && (t[n] = 1);
	return t;
}
function Mh(e, t, n, r, i = !1) {
	let a = yh(e, r, n), { xs: o, ys: s } = vh(e, t, n, a), c = o.length * s.length, l = jh(s), u = jh(o), d = Ah(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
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
		e.groupBorder || (Sh(g, e.area, t, g.ports[t]), e.labelArea && Sh(g, e.labelArea, t, g.ports[t]));
	});
	let _ = {
		xs: new Set(e.filter((e) => !e.groupBorder).map((e) => mh(e).x)),
		ys: new Set(e.filter((e) => !e.groupBorder).map((e) => mh(e).y))
	};
	for (let e of n) Sh(g, e, -2), Sh(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	Ch(g, t), wh(g, e), Th(g, t);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * ph : r;
			S[n] = i, C[n] = x[n] === 1 ? i * fh : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * fh : t;
		}
	}
	return g;
}
var Nh = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, Ph = (e, t, n) => e << 4 | t << 2 | n, Fh = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Ih(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = Fh(r, n) - Fh(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(Fh(a, u) - Fh(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function Lh(e, t, n, r, i, a, o) {
	let s = r;
	return Ih(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + Nh(n[s - 1], n[s], i) : -1));
}
function Rh(e, t, n, r, i, a, o) {
	let s = (t) => {
		o > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
	};
	o > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), s(t);
	let c = n ? t / r | 0 : t % r, l = n ? r : 1, u = n ? i : a;
	c > 0 && u[c - 1] === 1 && s(t - l), u[c] === 1 && s(t + l);
}
function zh(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c, nearRow: l, nearCol: u } = e;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (Rh(h, g, m, r, l, u, 1), n >= 0) {
			let e = h.routes[g];
			if (e ? e.push(n) : h.routes[g] = [n], d > 0) {
				let e = Nh(t[d - 1], f, r), l = Nh(f, p, r), u = Ph(n, e, l), m = c[f];
				if (m ? m.push(u) : c[f] = [u], i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (e + 2 & 3) | 1 << l, e === l) {
					let t = e & 1 ? s : o;
					t[f] = Math.min(255, t[f] + 1);
				}
			}
		}
	}
}
function Bh(e, t, n) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c, nearRow: l, nearCol: u } = e;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p), _ = h.routes[g];
		if (_) {
			let e = _.indexOf(n);
			e !== -1 && _.splice(e, 1), _.length === 0 && (h.routes[g] = void 0);
		}
		if (Rh(h, g, m, r, l, u, -1), d > 0) {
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
var Vh = [
	40,
	52,
	115
], Hh = new Int32Array([
	0,
	0,
	0,
	0,
	Vh[0],
	Vh[1],
	Vh[2],
	Vh[2],
	Vh[0] + Vh[1],
	Vh[1] + Vh[2],
	Vh[2] * 2,
	Vh[2] * 2
]), Uh = 4, Wh = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], Gh = 6, Kh = 1, qh = 160, Jh = .25, Yh = 30, Xh = 40, Zh = 55, Qh = 18, $h = 180, eg = 2, tg = [
	1,
	0,
	-1,
	0
], ng = [
	0,
	1,
	0,
	-1
], rg = 0, ig = 1, ag = 2, og = 3, sg = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) sg[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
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
}, cg = {
	cost: /* @__PURE__ */ new Float64Array(32768),
	state: /* @__PURE__ */ new Int32Array(32768)
};
function lg(e, t, n, r, i) {
	e > $.states && ($.states = e, $.best = new Float64Array(e), $.cameFrom = new Int32Array(e), $.stamp = new Uint16Array(e)), t > $.size && ($.size = t, $.straightCrossVal = new Float32Array(t * 2), $.straightCrossRun = new Uint32Array(t * 2), $.friendCrowdRun0 = new Uint32Array(t), $.friendCrowdRun1 = new Uint32Array(t), $.friendVertexRun = new Uint32Array(t), $.trunkRun0 = new Uint32Array(t), $.trunkRun1 = new Uint32Array(t), $.crowd0 = new Float64Array(t), $.crowd1 = new Float64Array(t), $.crowdRun0 = new Uint32Array(t), $.crowdRun1 = new Uint32Array(t), $.goalRun = new Uint32Array(t), $.goalCost = new Float64Array(t * 4)), n > $.zones && ($.zones = n, $.homeRun = new Uint32Array(n)), r > $.w && ($.w = r, $.uprightDoor = new Uint8Array(r), $.hDistX = new Float64Array(r), $.trunkHasX = new Uint32Array(r)), i > $.h && ($.h = i, $.levelDoor = new Uint8Array(i), $.hDistY = new Float64Array(i), $.trunkHasY = new Uint32Array(i));
}
function ug() {
	return $.run >= 32760 && ($.stamp.fill(0), $.straightCrossRun.fill(0), $.friendCrowdRun0.fill(0), $.friendCrowdRun1.fill(0), $.friendVertexRun.fill(0), $.trunkRun0.fill(0), $.trunkRun1.fill(0), $.trunkHasX.fill(0), $.trunkHasY.fill(0), $.crowdRun0.fill(0), $.crowdRun1.fill(0), $.goalRun.fill(0), $.homeRun.fill(0), $.run = 0), ++$.run;
}
function dg(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
var fg = (e) => e === "in" ? 2 : +(e === "out"), pg = class {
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
	#y = Kh;
	#b = void 0;
	#x;
	#S;
	#C = 0;
	#w;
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
	#V = 0;
	#H = -1;
	#U = 0;
	#W = -1;
	#G = .5;
	#K = 0;
	#q = -1;
	#J = 0;
	#Y = -1;
	#X = 0;
	#Z = -1;
	#Q = 0;
	#$ = -1;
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
		lg(o, a, s, e.W, e.H), this.#e = e, this.#t = t, this.#n = n;
		let c = new Uint8Array(n.length), l = new Uint8Array(n.length), u = new Uint8Array(n.length);
		if (i) for (let e = 0; e < n.length; e++) {
			let t = i[e];
			t && (c[e] = t.style === "solid" ? 1 : t.style === "dashed" ? 2 : 0, l[e] = fg(Jg(t, !1)), u[e] = fg(Jg(t, !0)));
		}
		this.#r = c, this.#i = l, this.#a = u, this.#o = $.best, this.#s = $.cameFrom, this.#c = $.stamp, this.#l = $.straightCrossVal, this.#u = $.straightCrossRun, this.#d = $.friendCrowdRun0, this.#f = $.friendCrowdRun1, this.#p = $.friendVertexRun, this.#m = $.trunkRun0, this.#h = $.trunkRun1, this.#g = $.trunkHasX, this.#_ = $.trunkHasY;
		let d = Array.from({ length: t.length }, () => []);
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			d[t[0]]?.push(e), t[1] !== t[0] && d[t[1]]?.push(e);
		}
		this.#x = d, this.#S = Array(n.length), this.#w = new Uint8Array(n.length), this.#P = e.nearRow, this.#F = e.nearCol, this.#I = new Uint8Array(t.length * 4), this.#L = new Uint8Array(t.length * 4), this.#R = new Uint8Array(t.length * 4), this.#z = Array(t.length * 2), this.#B = new Float64Array(t.length * 2).fill(-1), this.#T = [$.crowd0, $.crowd1], this.#E = [$.crowdRun0, $.crowdRun1], this.#D = $.goalRun, this.#O = $.goalCost, this.#k = $.homeRun, this.#A = $.levelDoor, this.#j = $.uprightDoor, this.#M = $.hDistX, this.#N = $.hDistY;
	}
	#ee(e, t, n, r) {
		if (r >= 0 && (this.#S[r] = n > 0 ? t : void 0), t.length < 2) return;
		let i = this.#e.W, a = e.from * 4 + Nh(t[0], t[1], i), o = e.to * 4 + (Nh(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
			let r = e[t] ?? 0;
			e[t] = n > 0 ? Math.min(255, r + 1) : r > 0 ? r - 1 : 0;
		};
		s(this.#I, a), s(this.#R, a), s(this.#I, o), s(this.#L, o);
	}
	recordPorts(e, t, n = -1) {
		this.#ee(e, t, 1, n);
	}
	removePorts(e, t, n = -1) {
		this.#ee(e, t, -1, n);
	}
	#te(e, t) {
		let n = e * 4, r = this.#I, i = t ? this.#R : this.#L, a = 0;
		for (let e = 0; e < 4; e++) {
			let t = r[n + e], o = Math.min(t, 7), s = t >= 3 && i[n + e] > 0 ? 8 : 0;
			a = a << 4 | o | s;
		}
		return a;
	}
	#ne(e, t, n) {
		if (!this.#v || !n.style) return 0;
		let r = fg(Jg(n, t));
		if (r === 0) return 0;
		let i = this.#x[e];
		if (!i) return 0;
		let a = this.#w, o = this.#S, s = this.#n, c = this.#i, l = this.#a, u = this.#e.W, d = 0;
		for (let t = 0; t < i.length; t++) {
			let n = i[t];
			if (a[n] !== 3) continue;
			let f = o[n];
			if (!f || f.length < 2) continue;
			let p = s[n];
			p[0] === e && c[n] === r && (d |= 1 << Nh(f[0], f[1], u)), p[1] === e && l[n] === r && (d |= 1 << (Nh(f[f.length - 2], f[f.length - 1], u) + 2 & 3));
		}
		return d;
	}
	#re(e, t, n = 0) {
		let r = 0;
		if (n !== 0) {
			let t = e * 4;
			for (let e = 0; e < 4; e++) n & 1 << e && this.#I[t + e] >= 3 && (r |= 1 << e);
		}
		let i = e * 2 + +!!t, a = r << 16 | this.#te(e, t), o = this.#z[i];
		if (o && this.#B[i] === a) return o;
		let { ports: s, xIndex: c, yIndex: l, xs: u, ys: d, W: f, H: p, level: m, upright: h } = this.#e, g = this.#t[e], _;
		if (g.groupBorder) {
			let n = g.groupBorder, i = n.x + n.width, a = n.y + n.height, o = n.x + n.width / 2, s = n.y + n.height / 2;
			_ = /* @__PURE__ */ new Map();
			let v = (n, i, a, o) => {
				let s = n + tg[a], c = i + ng[a];
				if (s < 0 || c < 0 || s >= f || c >= p) return;
				let l = !(a & 1), u = l ? m : h, d = l ? i * f + Math.min(n, s) : Math.min(i, c) * f + n;
				if (u.block[d] === -2) return;
				let g = t ? a + 2 & 3 : a, v = i * f + n, y = _.get(v) ?? (/* @__PURE__ */ new Float64Array(4)).fill(Infinity), b = e * 4 + a, x = r & 1 << a ? 0 : this.#I[b] ?? 0, S = Wh[Math.min(Wh.length - 1, x)] ?? 0;
				y[g] = Math.min(y[g], o * .02 + S), _.set(v, y);
			}, y = c.get(n.x), b = c.get(i), x = l.get(n.y), S = l.get(a);
			for (let e = 0; e < p; e++) {
				let t = d[e];
				t < n.y + 18 || t > a - 12 || (y !== void 0 && v(y, e, ag, Math.abs(t - s)), b !== void 0 && v(b, e, rg, Math.abs(t - s)));
			}
			for (let e = 0; e < f; e++) {
				let t = u[e];
				t < n.x + 14 || t > i - 14 || (x !== void 0 && v(e, x, og, Math.abs(t - o)), S !== void 0 && v(e, S, ig, Math.abs(t - o)));
			}
		} else {
			let n = mh(g);
			_ = /* @__PURE__ */ new Map();
			let i = (i, a, o) => {
				let s = c.get(i), u = l.get(a);
				if (s === void 0 || u === void 0) return;
				let d = (/* @__PURE__ */ new Float64Array(4)).fill(Infinity);
				for (let s of o) {
					let o = 0;
					g.hasLoop && (t && s === ig || !t && s === og) && (o += Xh);
					let c = t ? s + 2 & 3 : s;
					if ((g.mountedAxis === "x" && (c === og || c === ig) || g.mountedAxis === "y" && (c === ag || c === rg)) && (o += Zh), !(r & 1 << c)) {
						let n = e * 4 + c, r = this.#I[n] ?? 0;
						o += Wh[Math.min(Wh.length - 1, r)] ?? 0, (t ? this.#R[n] ?? 0 : this.#L[n] ?? 0) > 0 && r >= 3 && (o += Gh);
					}
					d[s] = (Math.abs(i - n.x) + Math.abs(a - n.y)) * eg + o;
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
		return this.#z[i] = _, this.#B[i] = a, _;
	}
	#ie(e, t, n, r) {
		let { W: i, pToX: a, pToY: o } = this.#e, s = t === 0 ? this.#P : this.#F, c = t === 0 ? o[n] : a[n], l = t === 0 ? i : 1, u = e.use[n], d = e.routes[n], f = this.#w, p = 0, m = 0, h = 0;
		if (d) {
			if (r) for (let e = 0; e < d.length; e++) {
				let t = f[d[e]];
				t === 3 ? m++ : t !== 0 && p++;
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
	#ae(e, t, n) {
		let r = this.#ie(e, t, n, !1);
		return e.unrelCrowd[n] = r, e.unrelCrowdDirty[n] = 0, r;
	}
	#oe(e, t, n) {
		if (this.#E[t][n] === this.#C) return this.#T[t][n];
		let r = this.#ie(e, t, n, !0);
		return this.#E[t][n] = this.#C, this.#T[t][n] = r, r;
	}
	#se(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return 0;
		let s = this.#w, c = this.#s, l = n + 2 & 3, u = r === n, d = sg[r << 2 | n], f = 0;
		for (let t = 0; t < o.length; t++) {
			let p = o[t], m = p >> 4, h = s[m];
			if (h === 2) continue;
			let g = (p >> 2 & 3) + 2 & 3, _ = p & 3;
			if (r === g || r === _) continue;
			if (l !== g && l !== _) {
				if (u && _ === (g + 2 & 3) && (f += h === 0 ? 1 : Jh, f > i)) return f;
				continue;
			}
			if (h === 3) continue;
			let v = d - sg[(g === l ? _ : g) << 2 | n], y = n, b = c[e], x = !1;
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
					let e = sg[r << 2 | y] - sg[o << 2 | y];
					x = (e > 0 ? 1 : e < 0 ? -1 : 0) != (v > 0 ? 1 : v < 0 ? -1 : 0);
					break;
				}
				y = n, b = c[b];
			}
			if (x && (f += h === 1 ? Jh : 1, f > i)) return f;
		}
		return f;
	}
	#ce(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === og) return n >= c && n - (c + 2) < Qh;
			if (r === ig) return n <= i.y && i.y - 2 - n < Qh;
		}
		if (s) {
			if (r === ag) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < Qh;
			}
			if (r === rg) return t <= i.x && i.x - 2 - t < Qh;
		}
		return !1;
	}
	#le(e) {
		let t = ug();
		this.#C = t;
		let n = this.#w, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = e.style === "solid" ? 1 : e.style === "dashed" ? 2 : 0, u = fg(Jg(e, !1)), d = fg(Jg(e, !0));
		for (let e = 0; e < r.length; e++) {
			let t = r[e], f = t[0], p = t[1];
			if (f === s && p === c || f === c && p === s) n[e] = 2;
			else if (f === s || f === c || p === s || p === c) {
				let t = a[e], r = o[e], m = f === s && u !== 0 && t === u || f === c && d !== 0 && t === d || p === s && u !== 0 && r === u || p === c && d !== 0 && r === d, h = l !== 0 && i[e] === l && m;
				n[e] = h ? 3 : 1;
			} else n[e] = 0;
		}
		let f = this.#k;
		for (let n of e.home) n < f.length && (f[n] = t);
		let { W: p, pToX: m, pToY: h, nearRow: g, nearCol: _ } = this.#e, v = this.#d, y = this.#f, b = this.#p, x = this.#m, S = this.#h, C = this.#g, w = this.#_, T = this.#S, E = this.#b, D = E ? E[0] : 0, O = E ? E[1] : p - 1, k = E ? E[2] : 0, A = E ? E[3] : this.#e.H - 1, j = !1, M = (e) => {
			if (e) for (let r = 0; r < e.length; r++) {
				let i = e[r], a = T[i];
				if (!a) continue;
				let o = n[i] === 3;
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
		return M(this.#x[s]), c !== s && M(this.#x[c]), this.#v = j, t;
	}
	#ue(e, t, n, r, i, a, o, s, c) {
		if (t.length < 2) return Infinity;
		let l = this.#e, { xs: u, ys: d, W: f, vertexUse: p, vertexRoutes: m } = l, h = this.#t[e.from], g = this.#t[e.to], _ = g.groupBorder, v = t[0], y = t[1], b = Nh(v, y, f), x = r.get(v)?.[b] ?? Infinity;
		if (!Number.isFinite(x)) return Infinity;
		let S = this.#k, C = this.#w, w = b, T = 0, E = t.length - 1;
		for (let r = 0; r < E; r++) {
			let v = t[r], y = t[r + 1], b = Nh(v, y, f), D = v / f | 0, O = v - D * f, k = y / f | 0, A = y - k * f, j = !(b & 1), M = j ? l.level : l.upright, N = j ? D * f + Math.min(O, A) : Math.min(D, k) * f + O, P = M.block[N];
			if (P === -2 || P >= 0 && (P !== e.from && P !== e.to || M.door[N] === 0)) return Infinity;
			let F = Math.abs(j ? u[A] - u[O] : d[k] - d[D]), I = M.zone[N], L = I >= 0 ? S[I] !== n : e.contained === !0, R = j ? D === o && h.mountedAxis !== "y" || D === c && g.mountedAxis !== "y" : O === a && h.mountedAxis !== "x" || O === s && g.mountedAxis !== "x", z = M.border[N] === 1 && !R, B = this.#v && (j ? this.#m : this.#h)[N] === n ? this.#y : 1, V = F * (L ? Uh : 1) * (M.badge[N] === 1 ? ph : 1) * (z ? fh : 1) * B * (M.nearUse[N] === 0 ? 1 : 1 + this.#oe(M, +!j, N)), ee = T;
			if (r > 0 && b !== w) {
				V += Vh[Math.min(2, T)], ee = Math.min(3, T + 1);
				let t = u[O], n = d[D];
				this.#ce(e.to, t, n, b) && (V += $h), this.#ce(e.from, t, n, w + 2 & 3) && (V += $h);
			}
			if (r > 0 && p[v] !== 0) {
				let e = m[v];
				if (e) {
					let n = w + 2 & 3, i = b === w, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = C[s >> 4];
						if (c !== 2) {
							if (c === 3) {
								let e = (s >> 2 & 3) + 2 & 3, t = s & 3;
								b !== e && b !== t && n !== e && n !== t && i && t === (e + 2 & 3) && (a += Jh);
							} else Lh(m, s, t, r, f, w, b) && (a += c === 0 ? 1 : Jh);
						}
					}
					V += qh * a;
				}
			}
			let te = i.get(y)?.[b] ?? Infinity;
			if (r === E - 1 && !Number.isFinite(te)) return Infinity;
			Number.isFinite(te) && (V += te + (!_ && b === og ? Yh : 0)), r === 0 && !h.groupBorder && b === ig && (V += Yh), x += V, w = b, T = ee;
		}
		return x;
	}
	#de(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = mh(n), a = mh(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0;
		return {
			run: this.#le(e),
			starts: this.#re(e.from, !1, this.#ne(e.from, !1, e)),
			goals: this.#re(e.to, !0, this.#ne(e.to, !0, e)),
			startX: o,
			startY: s,
			goal: a,
			goalX: c,
			goalY: l
		};
	}
	reroute(e, t, n, r, i, a = 0, o = 0, s = 0, c = !1, l = Kh, u = 255, d) {
		this.#y = l, this.#b = d;
		let f = this.#de(e), p = this.#ue(e, t, f.run, f.starts, f.goals, f.startX, f.startY, f.goalX, f.goalY);
		return r && p <= n + 1e-9 ? { skipped: !0 } : (i && s > 0 && i.fill(0, a, a + s), {
			skipped: !1,
			path: this.#be(e, f.run, f.starts, f.goals, f.startX, f.startY, f.goal, f.goalX, f.goalY, c ? p - 1e-7 : Infinity, i, a, o, u, d),
			oldCost: p
		});
	}
	find(e, t, n = 0, r = 0, i = 0, a = Kh) {
		this.#y = a, this.#b = void 0;
		let o = this.#de(e);
		return t && i > 0 && t.fill(0, n, n + i), this.#be(e, o.run, o.starts, o.goals, o.startX, o.startY, o.goal, o.goalX, o.goalY, Infinity, t, n, r, 255, void 0);
	}
	#fe(e, t, n, r) {
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = this.#D, m = this.#O, h = this.#A, g = this.#j, _ = this.#M, v = this.#N;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = this.#v && this.#y < 1, b = this.#y, x = this.#g, S = this.#_, C = (e, n, r, i, a, o) => {
			if (!y) {
				for (let t = 0; t < r; t++) {
					let r = n[t];
					e[t] = r < a ? a - r : r > o ? r - o : 0;
				}
				return;
			}
			let s = dg(n, a), c = dg(n, o + 1e-9) - 1;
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
			dg(i, e.station.x - 20),
			dg(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			dg(a, e.station.y - 20),
			dg(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[this.#K, this.#q, this.#J, this.#Y] = k(u), [this.#X, this.#Z, this.#Q, this.#$] = k(d), this.#V = w, this.#H = T, this.#U = E, this.#W = D, this.#G = O;
	}
	#pe() {
		let e = cg.cost.length * 2, t = new Float64Array(e);
		t.set(cg.cost);
		let n = new Int32Array(e);
		n.set(cg.state), cg.cost = t, cg.state = n;
	}
	#me(e, t, n, r, i, a, o, s, c, l, u) {
		let { pToX: d, pToY: f } = this.#e, p = this.#o, m = this.#s, h = this.#c, g = this.#A, _ = this.#j, v = this.#M, y = this.#N, b = this.#V, x = this.#H, S = this.#U, C = this.#W, w = this.#G, T = Vh[0], E = Vh[1], D = o <= 3, O = 0;
		for (let [k, A] of e) {
			let e = f[k], j = d[k];
			if (j < s || j > c || e < l || e > u) continue;
			let M = v[j] + y[e] + w;
			for (let s = 0; s < 4; s++) {
				let c = A[s];
				if (!Number.isFinite(c)) continue;
				let l = M;
				if (!r) {
					let r = s === rg ? g[e] === 1 && t >= j ? 0 : C >= j ? 1 : 2 : s === ag ? g[e] === 1 && t <= j ? 0 : S <= j ? 1 : 2 : s === ig ? _[j] === 1 && n >= e ? 0 : x >= e ? 1 : 2 : _[j] === 1 && n <= e ? 0 : b <= e ? 1 : 2;
					if (D && r > o) continue;
					r === 1 ? l += T : r === 2 && (l += T + E);
				}
				let u = c + l;
				if (u > a) continue;
				let d = (k * 4 + s) * 4;
				p[d] = c, m[d] = -1, h[d] = i, O >= cg.cost.length && this.#pe();
				let f = cg.cost, v = cg.state, y = O++;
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
	#he(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? this.#d : this.#f)[t] === n ? this.#E[e][t] === n ? this.#T[e][t] : this.#oe(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#ae(r, e, t);
	}
	#ge(e, t, n, r) {
		let i = e << 1 | n;
		if (this.#u[i] === r) return this.#l[i];
		let a = 0, o = this.#e.vertexRoutes[e];
		if (o) {
			let e = this.#w;
			for (let n = 0; n < o.length; n++) {
				let r = o[n], i = e[r >> 4];
				if (i === 2) continue;
				let s = (r >> 2 & 3) + 2 & 3, c = r & 3;
				t !== s && t !== c && c === (s + 2 & 3) && (a += i === 0 ? 1 : Jh);
			}
		}
		return this.#u[i] = r, this.#l[i] = a, a;
	}
	#_e(e, t) {
		let n = this.#s, r = [];
		for (let t = e; t !== -1; t = n[t]) r.push(t >> 4);
		return this.lastOptimalCost = t, r.reverse();
	}
	#ve(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#ce(t, o, s, a) && (c += $h), this.#ce(e, o, s, i) && (c += $h), c;
	}
	#ye(e, t, n, r, i, a, o, s, c) {
		return (a & o) === 0 ? r === n ? this.#p[t] === s ? a & 1 << (n + 1 & 3) ? this.#ge(t, r, i, s) : 0 : i === 0 ? this.#e.vertexStraightV[t] : this.#e.vertexStraightH[t] : 0 : this.#se(e, t, n, r, c);
	}
	#be(e, t, n, r, i, a, o, s, c, l, u, d, f, p = 255, m) {
		let h = this.#e, { W: g, H: _, vertexUse: v, vertexDirs: y, pToX: b, pToY: x } = h, S = this.#t[e.from], C = this.#t[e.to], w = !!C.groupBorder, T = !!S.groupBorder;
		this.#fe(e, t, r, o);
		let E = this.#o, D = this.#s, O = this.#c, k = t * 2, A = k + 1, j = this.#D, M = this.#O, N = this.#k, P = this.#A, F = this.#j, I = this.#M, L = this.#N, R = this.#V, z = this.#H, B = this.#U, V = this.#W, ee = this.#G, te = this.#K, H = this.#q, ne = this.#J, re = this.#Y, U = this.#X, ie = this.#Z, ae = this.#Q, oe = this.#$, se = Vh[0], ce = Vh[1], le = Vh[2], ue = Hh, de = l, fe = h.level.block, pe = h.level.door, me = h.level.zone, he = h.level.plainBase, ge = h.level.fullBase, _e = h.level.nearUse, ve = this.#m, ye = h.upright.block, be = h.upright.door, xe = h.upright.zone, Se = h.upright.plainBase, Ce = h.upright.fullBase, we = h.upright.nearUse, Te = this.#h, Ee = this.#v && this.#y < 1, De = this.#y, Oe = S.mountedAxis !== "y", ke = C.mountedAxis !== "y", Ae = S.mountedAxis !== "x", je = C.mountedAxis !== "x", Me = e.contained === !0, Ne = e.from, Pe = e.to, Fe = m ? m[0] : 0, Ie = m ? m[1] : g - 1, Le = m ? m[2] : 0, Re = m ? m[3] : _ - 1, ze = p <= 3, Be = this.#me(n, s, c, w, k, de, p, Fe, Ie, Le, Re), Ve = cg.cost, He = cg.state, Ue = Ve.length;
		for (; Be > 0 && !(Ve[0] > de);) {
			let e = He[0], n = --Be;
			if (n > 0) {
				let e = Ve[n], t = He[n], r = 0;
				for (;;) {
					let t = (r << 1) + 1;
					if (t >= n) break;
					t + 1 < n && Ve[t + 1] < Ve[t] && t++;
					let i = Ve[t];
					if (i >= e) break;
					Ve[r] = i, He[r] = He[t], r = t;
				}
				Ve[r] = e, He[r] = t;
			}
			if (O[e] === A) continue;
			O[e] = A;
			let r = e >> 4, o = x[r], l = b[r];
			if (u !== void 0) {
				let e = (o >> 2) * f + (l >> 2), t = d + (e >> 5);
				u[t] = u[t] | 1 << (e & 31);
			}
			let m = e >> 2 & 3, h = e & 3, _ = E[e], S = h === 0 && D[e] === -1;
			if (!S && j[r] === t && Number.isFinite(M[r * 4 + m])) return this.#_e(e, _);
			let C = m + 2 & 3, We = o === a && Oe || o === c && ke, Ge = l === i && Ae || l === s && je, Ke = !S && v[r] !== 0 ? y[r] : 0, qe = 1 << C, Je = l >= te && l <= H && o >= ne && o <= re || l >= U && l <= ie && o >= ae && o <= oe;
			for (let n = 0; n < 4; n++) {
				if (n === C || S && n !== m) continue;
				let i = l, a = o, u, d, f, v, y = n & 1;
				if (y === 0) {
					if (n === rg) {
						if (l >= Ie) continue;
						i = l + 1, u = r + 1, d = r;
					} else {
						if (l <= Fe) continue;
						i = l - 1, u = r - 1, d = r - 1;
					}
					let e = fe[d];
					if (e === -2 || e >= 0 && (e !== Ne && e !== Pe || pe[d] === 0)) continue;
					f = We ? he[d] : ge[d];
					let a = me[d];
					(a >= 0 ? N[a] !== t : Me) && (f *= Uh), Ee && ve[d] === t && (f *= De), v = _e[d] !== 0;
				} else {
					if (n === ig) {
						if (o >= Re) continue;
						a = o + 1, u = r + g, d = r;
					} else {
						if (o <= Le) continue;
						a = o - 1, u = r - g, d = r - g;
					}
					let e = ye[d];
					if (e === -2 || e >= 0 && (e !== Ne && e !== Pe || be[d] === 0)) continue;
					f = Ge ? Se[d] : Ce[d];
					let i = xe[d];
					(i >= 0 ? N[i] !== t : Me) && (f *= Uh), Ee && Te[d] === t && (f *= De), v = we[d] !== 0;
				}
				let b = 0, x = h;
				if (n !== m) {
					if (ze && h >= p) continue;
					b = h === 0 ? se : h === 1 ? ce : le, x = ze || h < 2 ? h + 1 : 2, Je && (b += this.#ve(Ne, Pe, l, o, C, n));
				}
				let A = 0, te = !1;
				if (j[u] === t) {
					let e = M[u * 4 + n];
					Number.isFinite(e) && (A = e + (!w && n === og ? Yh : 0), te = !0);
				}
				S && !T && n === ig && (A += Yh);
				let H = _ + (f + b + A);
				if (H > de) continue;
				let ne = I[i] + L[a];
				if (!te && H + ne + ee > de) continue;
				let re = u << 4 | n << 2 | x, U = O[re] >= k ? E[re] : Infinity;
				if (U <= H) continue;
				if (x > 0) {
					let e = re - x;
					if (O[e] >= k && D[e] !== -1) {
						let t = E[e];
						t < U && (U = t);
					}
					if (x >= 2 && O[e + 1] >= k) {
						let t = E[e + 1];
						t < U && (U = t);
					}
					if (x === 3 && O[e + 2] >= k) {
						let t = E[e + 2];
						t < U && (U = t);
					}
					if (U <= H) continue;
				}
				let ie = 0;
				if (!w && !te) {
					let e;
					if (e = n === rg ? P[a] === 1 && s >= i ? 0 : V >= i ? 1 : 2 : n === ag ? P[a] === 1 && s <= i ? 0 : B <= i ? 1 : 2 : n === ig ? F[i] === 1 && c >= a ? 0 : z >= a ? 1 : 2 : F[i] === 1 && c <= a ? 0 : R <= a ? 1 : 2, ze && x + e > p) continue;
					e !== 0 && (ie = ue[e << 2 | x]);
				}
				let ae = te ? 0 : ne + ee + ie;
				if (H + ae > de || v && (f *= 1 + this.#he(y, d, t), H = _ + (f + b + A), H >= U || H + ae > de)) continue;
				if (f += b, Ke !== 0) {
					let i = Math.min(de - ae, U), a = this.#ye(e, r, m, n, y, Ke, qe, t, (i - H) / qh + 1e-9);
					if (a > 0 && (f += qh * a, H = _ + (f + A), H >= U || H + ae > de)) continue;
				}
				H = _ + (f + A), te && H + 1e-6 < de && (de = H + 1e-6);
				let oe = H + ae;
				O[re] = k, E[re] = H, D[re] = e, Be >= Ue && (this.#pe(), Ve = cg.cost, He = cg.state, Ue = Ve.length);
				let Oe = Be++;
				for (; Oe > 0;) {
					let e = Oe - 1 >> 1, t = Ve[e];
					if (t <= oe) break;
					Ve[Oe] = t, He[Oe] = He[e], Oe = e;
				}
				Ve[Oe] = oe, He[Oe] = re;
			}
		}
		this.lastOptimalCost = Infinity;
	}
}, mg = 7, hg = 9, gg = 10, _g = 28, vg = 30, yg = 4, bg = 40, xg = 76, Sg = 96, Cg = 18, wg = 20, Tg = 3.5, Eg = 5;
function Dg(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = [], a = [];
		i.forEach((n, r) => {
			let o = i[r - 1], s = i[r + 1];
			(o === void 0 || s === void 0 || n - o !== s - n) && (e.push(hh(t, n)), s !== void 0 && a.push([])), s !== void 0 && a[a.length - 1]?.push(gh(n, s));
		}), n.set(r, {
			corners: e,
			cover: a
		});
	}
	return n;
}
function Og(e, t) {
	let n = (e, n) => Nh(e, n, t), r = (e, t) => Math.min(e, t) * 2 + (Math.abs(e - t) === 1 ? 0 : 1), i = /* @__PURE__ */ new Map();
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
			let p = gh(c[u], c[u + 1]);
			for (let r = 0; r < f.length; r++) {
				let i = f[r], d = i.id;
				if ((a.get(d) ?? 0) <= l || o.has(`${t}|${d}|${p}`)) continue;
				let m = e.get(d), h = m[i.at] === c[u] ? 1 : -1, g = (e) => (h === 1 ? i.at : i.at + 1) + (e - u) * h, _ = u, v = u + 1;
				for (; _ > 0 && m[g(_ - 1)] === c[_ - 1];) _--;
				for (; v + 1 < c.length && m[g(v + 1)] === c[v + 1];) v++;
				let y = (e, t) => t === void 0 ? void 0 : n(e, t), b = n(c[v - 1], c[v]), x = s(y(c[v], c[v + 1]), b) - s(y(c[v], m[g(v) + h]), b), S = n(c[_ + 1], c[_]), C = s(y(c[_], m[g(_) - h]), S) - s(y(c[_], c[_ - 1]), S), w = Math.sign(x), T = Math.sign(C), E = w !== 0 && T !== 0 && w !== T ? w * .1 : w && T ? w * 2 : w || T || -1;
				for (let e = _; e < v; e++) {
					let r = n(c[e], c[e + 1]), i = r === 0 || r === 3 ? E : -E, a = gh(c[e], c[e + 1]);
					o.set(`${t}|${d}|${a}`, i), o.set(`${d}|${t}|${a}`, -i);
				}
			}
		}
	}
	return o;
}
function kg(e, t) {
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
		r.set(i, s);
	}
	return {
		byRoute: r,
		byLine: n
	};
}
function Ag(e, t) {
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
function jg(e, t, n, r) {
	if (!t) return;
	let i = !1, a = Infinity;
	for (let t of r) {
		if (t.groupBorder) continue;
		let r = mh(t);
		if (!(Math.abs(n - r.x) > t.station.width / 2)) {
			for (let o of e) if (o.port) {
				if (Math.abs(o.hi - r.y) < 1 && o.lo < r.y - .5) return;
				Math.abs(n - r.x) < 1 && Math.abs(o.lo - r.y) < 1 && o.hi > r.y + .5 && (i = !0, a = Math.min(a, t.area.width));
			}
		}
	}
	return i && a > bg ? a : void 0;
}
function Mg(e, t, n, r) {
	for (let i of r) {
		if (!i.hasLoop || i.groupBorder) continue;
		let r = mh(i);
		if (t && Math.abs(n - r.x) < 1 && e.some((e) => e.lo < r.y - .5 && Math.abs(e.hi - r.y) < 1)) return "negative";
		if (!t && Math.abs(n - r.y) < 1 && e.some((e) => e.hi > r.x + .5 && Math.abs(e.lo - r.x) < 1)) return "positive";
	}
}
var Ng = .5, Pg = (e, t) => !!e && !!t && (e[0] === t[0] || e[0] === t[1] || e[1] === t[0] || e[1] === t[1]), Fg = (e, t) => e.ends.some((e) => t.ends.some((t) => Pg(e, t)));
function Ig(e, t) {
	let n = e.length, r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i];
		for (let o = 0; o < n; o++) {
			let s = t[i][o] ?? 0;
			if (i === o || s === 0 || Math.abs(s) >= Ng) continue;
			let c = e[o];
			if (Fg(a, c)) continue;
			let l = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === o || !Fg(e[r], c)) continue;
				let n = t[i][r] ?? 0;
				Math.abs(n) >= Ng && (l += Math.sign(n));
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
function Lg(e, t) {
	return !(e.arrowAtLo && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.arrowAtHi && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.arrowAtLo && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.arrowAtHi && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function Rg(e, t, n, r, i, a) {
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
		let a = Jg(i, !1), o = Jg(i, !0);
		a !== "none" && s(`${i.style}|${a}:${i.from}`, i.from, +(a === "in"), t), o !== "none" && (i.to !== i.from || o !== a) && s(`${i.style}|${o}:${i.to}`, i.to, +(o === "in"), t);
	}
	let c = [...o.values()].filter((e) => e.indices.length >= 2).map((n) => {
		let i = Infinity, a = -Infinity, o = 0;
		for (let t of n.indices) {
			let s = e[t], c = r.get(s.id);
			s.lo < i && (i = s.lo), s.hi > a && (a = s.hi), c && (c.from === n.hub && s.atStart || c.to === n.hub && s.atEnd) && (o = 1);
		}
		let s = t[n.hub] ? mh(t[n.hub]) : {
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
		return !c || !d || o.id === s.id || l(c, d) || Math.min(o.hi, s.hi) - Math.max(o.lo, s.lo) <= .5 || u(o, c, i, a) !== u(s, d, i, a) ? !1 : Lg(o, s);
	}, f = new Uint8Array(e.length), p = [], m = (e) => {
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
		let n = t.indices.filter((e) => !f[e]);
		if (n.length < 2) continue;
		let o = new Set(n), s = (t, n) => {
			for (let r = 0; r < e.length; r++) {
				if (o.has(r)) continue;
				let a = e[r], s = i(t, a);
				if (Math.abs(s) < Ng) continue;
				let c = i(n, a);
				if (Math.abs(c) >= Ng && Math.sign(s) !== Math.sign(c)) return !0;
			}
			return !1;
		}, c = /* @__PURE__ */ new Set();
		for (let i of n) {
			if (c.has(i)) continue;
			let o = [i];
			c.add(i);
			for (let i = 0; i < o.length; i++) {
				let a = o[i];
				for (let i of n) {
					if (c.has(i) || !d(a, i, t.hub, t.roleRank)) continue;
					let n = e[i], f = r.get(n.id);
					f && o.every((i) => {
						let a = e[i], o = r.get(a.id);
						return !!o && !l(o, f) && u(a, o, t.hub, t.roleRank) === u(n, f, t.hub, t.roleRank) && Lg(a, n) && !s(a, n);
					}) && (c.add(i), o.push(i));
				}
			}
			if (o.length >= 2) {
				let t = a(), n = o.map((n) => {
					f[n] = 1;
					let r = e[n];
					return r.trunkId = t, r;
				});
				p.push(m(n));
			}
		}
	}
	for (let t = 0; t < e.length; t++) f[t] || p.push(m([e[t]]));
	return p;
}
function zg(e, t, n, r, i, a, o) {
	let s = (e, n) => {
		let r = new Set(n.cover), i = e.cover.find((e) => r.has(e));
		return i === void 0 ? 0 : t.get(`${e.id}|${n.id}|${i}`) ?? 0;
	}, c = (e, t) => {
		let n = 0, r = 0;
		for (let i of e.stretches) for (let e of t.stretches) {
			let t = s(i, e);
			t !== 0 && (n += t, r++);
		}
		return r > 0 ? n / r : 0;
	}, l = (t) => {
		if (t.length < 2) return;
		let l = Rg(t, n, r, i, s, o);
		for (let e of l) if (e.stretches.length > 1) for (let t of e.stretches) t.shared = !0;
		let u = l.length;
		if (u < 2) return;
		let d = Array.from({ length: u }, () => Array(u).fill(0));
		for (let e = 0; e < u; e++) for (let t = e + 1; t < u; t++) {
			let n = c(l[e], l[t]);
			d[e][t] = n, d[t][e] = -n;
		}
		Ig(l, d);
		let f = new Set(Array.from({ length: u }, (e, t) => t)), p = [];
		for (; f.size > 0;) {
			let e = -1, t = Infinity, n = Infinity;
			for (let r of f) {
				let i = 0, a = 0;
				for (let e of f) {
					if (r === e) continue;
					let t = d[r][e] ?? 0;
					t > 0 && (i += t), a += t;
				}
				let o = l[r], s = e >= 0 ? l[e] : void 0;
				(i < t - 1e-9 || Math.abs(i - t) <= 1e-9 && (a < n - 1e-9 || Math.abs(a - n) <= 1e-9 && s !== void 0 && (o.lean - s.lean || o.lo - s.lo) < 0)) && (e = r, t = i, n = a);
			}
			f.delete(e), p.push(e);
		}
		for (let e = 0; e < u; e++) {
			let e = !1;
			for (let t = 0; t + 1 < u; t++) {
				let n = p[t], r = p[t + 1];
				(d[n][r] ?? 0) > 1e-9 && (p[t] = r, p[t + 1] = n, e = !0);
			}
			if (!e) break;
		}
		let m = p.map((e) => l[e]), h = Array(u).fill(0), g = 0;
		for (let e = 0; e < u; e++) {
			let t = m[e], n = 0;
			for (let r = 0; r < e; r++) {
				let e = m[r];
				Math.min(t.hi, e.hi) - Math.max(t.lo, e.lo) > -.5 && (n = Math.max(n, h[r] + 1));
			}
			h[e] = n, n > g && (g = n);
		}
		if (g === 0) return;
		let _ = Mg(t, e.upright, e.fixed, n), v = m.some((e) => e.port), y = v && !_ ? jg(t, e.upright, e.fixed, n) : void 0, b = _ ? Math.min(wg, Math.max(Cg, g * yg)) : y === void 0 ? v ? Math.min(bg, Math.max(_g, g * yg)) : Math.max(vg, g * yg) : (() => {
			let e = Math.min(Sg, y);
			return Math.min(e, Math.max(Math.min(xg, e), g * yg));
		})(), x = y === void 0 ? v && !_ && g <= 2 && Ag(m, i) ? hg : mg : gg, S = Math.min(x, b / g), C = 0;
		if (!_) {
			let r = -b, i = b, o = Math.min(...t.map((e) => e.lo)) + 1, s = Math.max(...t.map((e) => e.hi)) - 1, c = (t) => e.upright ? [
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
			for (let { area: t, labelArea: a, groupBorder: l } of n) if (!l) for (let n of a ? [t, a] : [t]) {
				let [t, a, l, u] = c(n);
				s <= t || o >= a || (u <= e.fixed ? r = Math.max(r, u + 1.5 - e.fixed) : l >= e.fixed && (i = Math.min(i, l - 1.5 - e.fixed)));
			}
			for (let { rect: t } of a) {
				let [n, a, l, u] = c(t);
				if (!(s <= n || o >= a)) for (let t of [l, u]) t < e.fixed ? r = Math.max(r, t + Eg - e.fixed) : t > e.fixed && (i = Math.min(i, t - Eg - e.fixed));
			}
			if (i - r >= g * (Tg + .05)) {
				S = Math.max(Tg, Math.min(S, (i - r) / g));
				let e = g * S / 2;
				-e < r ? C = r + e : e > i && (C = i - e);
			}
		}
		m.forEach((e, t) => {
			let n = h[t], r = _ === "negative" ? (n - g) * S : _ === "positive" ? n * S : (n - g / 2) * S + C;
			for (let t of e.stretches) t.offset = r, t.shared = !0;
		});
	};
	e.stretches.sort((e, t) => e.lo - t.lo);
	let u = [], d = -Infinity;
	for (let t of e.stretches) t.lo < d - .5 ? u.push(t) : (l(u), u = [t]), d = Math.max(d, t.hi);
	l(u);
}
var Bg = 6, Vg = 4;
function Hg(e, t) {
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
function Ug(e, t, n, r) {
	let i = 0, a = 0, o = (e, t, n, r) => {
		[e.lo, e.hi].forEach((o, s) => {
			let c = e.leaves[s];
			if (c === void 0 || o <= t.lo + .5 || o >= t.hi - .5) return;
			let l = Math.sign(c - n);
			l !== 0 && (i += r * l, a++);
		});
	};
	return o(e, n, r, 1), o(n, e, t, -1), Math.abs(i) === a ? Math.sign(i) : 0;
}
function Wg(e, t, n, r) {
	let i = 0, a = 0;
	for (let o of e.stretches) for (let e of n.stretches) {
		let n = Ug(o, t, e, r);
		n !== 0 && (i += n, a++);
	}
	return a > 0 && Math.abs(i) === a ? Math.sign(i) : 0;
}
function Gg(e) {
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
		for (let e = 0; e < Vg; e++) {
			n.sort((e, t) => r(e) - r(t) || e.line - t.line || e.lo - t.lo);
			let e = n.map((e, t) => t), t = (t) => {
				let n = t;
				for (; e[n] !== n;) n = e[n];
				return e[t] = n, n;
			}, a = /* @__PURE__ */ new Set();
			if (n.forEach((o, s) => {
				for (let c = s + 1; c < n.length; c++) {
					let l = n[c], u = r(l) - r(o);
					if (u > mg + .01) break;
					Math.min(o.hi, l.hi) - Math.max(o.lo, l.lo) > Bg && !i(o, l) && (e[t(c)] = t(s), o.line !== l.line && u < mg - .01 && a.add(s));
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
					for (let i = 0; i + 1 < e.length; i++) {
						let a = n[e[i]], o = n[e[i + 1]];
						a.line === o.line || Wg(a, r(a), o, r(o)) <= 0 || ([e[i], e[i + 1]] = [e[i + 1], e[i]], t = !0);
					}
					if (!t) break;
				}
				let t = e.map((e) => r(n[e]));
				Hg(t, e.slice(0, -1).map((r, i) => {
					let a = n[r], o = n[e[i + 1]];
					return a.line === o.line ? t[i + 1] - t[i] : mg;
				})).forEach((t, r) => {
					let i = n[e[r]], a = t - i.line;
					for (let e of i.stretches) e.offset = a, e.shared = !0;
				});
			}
		}
	}
}
function Kg(e, t, n) {
	let r = e.x === t.x, i = Math.sign(r ? t.y - e.y : t.x - e.x);
	if (n.groupBorder) return r ? {
		x: e.x,
		y: e.y + i * 2
	} : {
		x: e.x + i * 2,
		y: e.y
	};
	let a = mh(n);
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
function qg(e, t, n, r, i = []) {
	let a = new Map(n.map((e) => [e.id, [e.from, e.to]])), o = new Map(n.map((e) => [e.id, e])), { byRoute: s, byLine: c } = kg(e, o), l = 1, u = () => l++;
	for (let e of c.values()) zg(e, t, r, a, o, i, u);
	Gg(c.values());
	let d = /* @__PURE__ */ new Map();
	for (let [t, { corners: n }] of e) {
		let e = s.get(t) ?? [], i = o.get(t);
		if (!i || e.length === 0) continue;
		let a = n.map((t, r) => {
			let i = { ...t };
			for (let t of [e[r - 1], e[r]]) {
				if (!t) continue;
				let e = n[t.index], r = n[t.index + 1];
				e.x === r.x ? i.x = e.x + t.offset : i.y = e.y + t.offset;
			}
			return i;
		}), c = a.length - 1;
		a[0] = Kg(a[0], a[1], r[i.from]), a[c] = Kg(a[c], a[c - 1], r[i.to]), d.set(t, {
			points: a,
			shared: e.map((e) => e.shared)
		});
	}
	return d;
}
// src/scene/route.ts
function Jg(e, t) {
	return t ? e.bundleTo ?? "in" : e.bundleFrom ?? (e.bothWays ? "in" : "out");
}
var Yg = 2;
function Xg(e, t) {
	if (!e.style || e.style !== t.style || e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from) return !1;
	let n = Jg(e, !1), r = Jg(e, !0), i = Jg(t, !1), a = Jg(t, !0);
	return e.from === t.from && n !== "none" && n === i || e.from === t.to && n !== "none" && n === a || e.to === t.from && r !== "none" && r === i || e.to === t.to && r !== "none" && r === a;
}
function Zg(e) {
	let t = 0;
	for (let n = 1; n + 1 < e.length; n++) {
		let r = e[n - 1], i = e[n], a = e[n + 1];
		i - r !== a - i && t++;
	}
	return t;
}
function Qg(e, t, n, r) {
	let { xs: i, ys: a, W: o, vertexRoutes: s } = t, c = new Int32Array(n.length), l = new Int32Array(n.length), u = 0, d = 0, f = 0, p = 0;
	for (let [t, m] of e) {
		let e = r.get(t) ?? -1;
		if (e < 0) continue;
		let h = n[e], g = Zg(m);
		c[e] = g, d += g, g >= 3 && u++;
		for (let t = 0; t + 1 < m.length; t++) {
			let r = m[t], c = m[t + 1];
			if (f += Math.abs(i[c % o] - i[r % o]) + Math.abs(a[c / o | 0] - a[r / o | 0]), t === 0) continue;
			let u = s[r];
			if (!u) continue;
			let d = Nh(m[t - 1], r, o), g = Nh(r, c, o), _ = d + 2 & 3, v = g === (_ + 2 & 3);
			for (let r = 0; r < u.length; r++) {
				let i = u[r], a = i >> 4;
				if (a <= e) continue;
				let c = n[a];
				if (h.from === c.from && h.to === c.to || h.from === c.to && h.to === c.from) continue;
				let f = (i >> 2 & 3) + 2 & 3, y = i & 3;
				if (g !== f && g !== y && (_ !== f && _ !== y || !Xg(h, c)) && (_ !== f && _ !== y ? v && y === (f + 2 & 3) : Lh(s, i, m, t, o, d, g))) {
					let t = h.from === c.from || h.from === c.to || h.to === c.from || h.to === c.to;
					p += t ? Jh : 1, l[e] = (l[e] ?? 0) + 1, l[a] = (l[a] ?? 0) + 1;
				}
			}
		}
	}
	return {
		score: u * 400 + p * 250 + d * 40 + f * .05,
		gridCrossings: p,
		turnsByEdge: c,
		crossingsByEdge: l
	};
}
function $g(e, t, n, r) {
	let i = Mh(e, t, n, r, !0), a = new Map(r.map((e, t) => [e.id, t])), o = new pg(i, e, r.map((e) => [e.from, e.to]), t.length, r.map((e) => ({
		...e.style ? { style: e.style } : {},
		...e.bothWays ? { bothWays: !0 } : {},
		...e.bundleFrom ? { bundleFrom: e.bundleFrom } : {},
		...e.bundleTo ? { bundleTo: e.bundleTo } : {}
	}))), s = (t) => {
		let n = mh(e[t.from]), r = mh(e[t.to]);
		return Math.abs(n.x - r.x) + Math.abs(n.y - r.y);
	}, c = r.length, l = i.W, u = i.H, d = l + 3 >> 2, f = u + 3 >> 2, p = Math.max(1, d * f + 31 >> 5), m = new Uint32Array(c * p), h = new Uint32Array(c * p), g = new Float64Array(c).fill(Infinity), _ = (e, t, n) => {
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
	}, v = /* @__PURE__ */ new Map();
	for (let e of [...r].sort((e, t) => s(e) - s(t))) {
		let t = a.get(e.id) ?? -1, n = t >= 0 ? o.find(e, m, t * p, d, p) : o.find(e);
		n && (zh(i, n, t), o.recordPorts(e, n, t), v.set(e.id, n), t >= 0 && (g[t] = o.lastOptimalCost, _(h, t * p, n)));
	}
	let y = Qg(v, i, r, a), b = 0, x = new Int32Array(c).fill(-1), S = [], C = [], w = [], T = [], E = (e, t, n) => {
		for (let r = 0; r < p; r++) if ((e[t + r] & n[r]) !== 0) return !0;
		return !1;
	}, D = (e, t, n, r, i, a) => {
		for (let o = i; o < b; o++) {
			let i = w[o], s = T[o];
			if (i === n || i === r || s === n || s === r || E(e, t, a[o])) return !0;
		}
		return !1;
	};
	for (let e = 0; e < Yg; e++) {
		let t = e === 1, n = r.map((e, t) => ({
			edge: e,
			idx: t,
			turns: y.turnsByEdge[t] ?? 0,
			crosses: y.crossingsByEdge[t] ?? 0
		})).filter(({ edge: e, turns: n, crosses: r }) => v.has(e.id) && (t ? r > 0 : n >= 3 || r > 0)).sort((e, t) => {
			let n = (e.turns >= 3 ? 1e3 : 0) + e.crosses * 300 + e.turns * 40 + s(e.edge);
			return (t.turns >= 3 ? 1e3 : 0) + t.crosses * 300 + t.turns * 40 + s(t.edge) - n || e.idx - t.idx;
		});
		if (n.length === 0) break;
		let l = new Map(v);
		for (let { edge: e, idx: r } of n) {
			let n = v.get(e.id);
			if (!n) continue;
			let a = x[r];
			if (a === b) continue;
			let s = r * p, c = e.from, l = e.to;
			if (a >= 0 && !D(t ? h : m, s, c, l, a, S)) {
				x[r] = b;
				continue;
			}
			let u = !D(m, s, c, l, Math.max(a, 0), C);
			Bh(i, n, r), o.removePorts(e, n, r);
			let f = o.reroute(e, n, g[r], u, t ? void 0 : m, s, d, p, t);
			if (f.skipped) {
				zh(i, n, r), o.recordPorts(e, n, r), x[r] = b;
				continue;
			}
			let y = f.path ?? n;
			if (zh(i, y, r), o.recordPorts(e, y, r), v.set(e.id, y), g[r] = f.path ? o.lastOptimalCost : f.oldCost, y.length !== n.length || y.some((e, t) => e !== n[t])) {
				let e = new Uint32Array(p);
				_(e, 0, n);
				let t = new Uint32Array(e);
				_(t, 0, y), C.push(e), S.push(t), w.push(c), T.push(l), h.fill(0, s, s + p), _(h, s, y), b++;
			}
			x[r] = b;
		}
		let u = Qg(v, i, r, a);
		if (u.score < y.score) {
			let e = u.gridCrossings < y.gridCrossings - 1e-9;
			if (y = u, !t && !e) break;
		} else {
			for (let e = 0; e < c; e++) {
				let t = r[e], n = v.get(t.id), a = l.get(t.id);
				n !== a && (n && (Bh(i, n, e), o.removePorts(t, n, e)), a && (zh(i, a, e), o.recordPorts(t, a, e)));
			}
			v = l;
			break;
		}
	}
	let O = Array.from({ length: c }, () => []);
	for (let e = 0; e < c; e++) {
		let t = r[e];
		if (t.style) for (let n = e + 1; n < c; n++) Xg(t, r[n]) && (O[e]?.push(n), O[n]?.push(e));
	}
	let k = (e, t, n) => {
		let { xs: a, ys: o, vertexRoutes: s, level: c, upright: u } = i, d = 0, f = 0, p = 0, m = 0;
		for (let i = 0; i + 1 < n.length; i++) {
			let h = n[i], g = n[i + 1], _ = Math.abs(h - g) === 1, v = Math.min(h, g), y = Math.abs(_ ? a[g % l] - a[h % l] : o[g / l | 0] - o[h / l | 0]), b = (_ ? c : u).routes[v], x = !1;
			if (b) for (let n = 0; n < b.length; n++) {
				let i = b[n];
				if (i !== t && Xg(e, r[i])) {
					x = !0;
					break;
				}
			}
			if (x ? d += y : f += y, i > 0) {
				let a = s[h];
				if (a) {
					let o = Nh(n[i - 1], h, l), c = Nh(h, g, l), u = o + 2 & 3, d = c === o;
					for (let f = 0; f < a.length; f++) {
						let h = a[f], g = h >> 4;
						if (g === t) continue;
						let _ = r[g];
						if (e.from === _.from && e.to === _.to || e.from === _.to && e.to === _.from) continue;
						let v = (h >> 2 & 3) + 2 & 3, y = h & 3;
						c !== v && c !== y && (u !== v && u !== y || !Xg(e, _)) && (u !== v && u !== y ? d && y === (v + 2 & 3) : Lh(s, h, n, i, l, o, c)) && (e.from === _.from || e.from === _.to || e.to === _.from || e.to === _.to ? m++ : p++);
					}
				}
			}
		}
		return {
			sharedLen: d,
			unsharedLen: f,
			unrelCross: p,
			sharedCross: m
		};
	}, A = (e) => {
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
	}, j = (e, t, n, r) => {
		let i = n - t;
		if (i < 16) return !1;
		for (let a = 0; a < r.length; a++) {
			let o = r[a];
			if (o[0] !== e) continue;
			let s = Math.max(t, o[1]), c = Math.min(n, o[2]);
			if (c > s && (i -= c - s, i < 16)) return !1;
		}
		return i >= 16;
	}, M = Array(c), N = [];
	for (let e = 0; e < c; e++) {
		let t = r[e];
		if ((O[e]?.length ?? 0) > 0) {
			let n = v.get(t.id);
			n && (M[e] = A(n), N.push({
				edge: t,
				idx: e
			}));
		}
	}
	let P = (e, t) => {
		let n = O[e];
		if (!n) return !1;
		let r = t.minX - 140, i = t.maxX + 140, a = t.minY - 140, o = t.maxY + 140;
		for (let e = 0; e < n.length; e++) {
			let s = M[n[e]];
			if (s && !(s.maxX < r || s.minX > i || s.maxY < a || s.minY > o)) {
				for (let e = 0; e < s.hSegs.length; e++) {
					let [n, r, i] = s.hSegs[e];
					if (n < a || n > o) continue;
					let c = Math.max(t.minX, r), l = Math.min(t.maxX, i);
					if (j(n, c, l, t.hSegs)) return !0;
				}
				for (let e = 0; e < s.vSegs.length; e++) {
					let [n, a, o] = s.vSegs[e];
					if (n < r || n > i) continue;
					let c = Math.max(t.minY, a), l = Math.min(t.maxY, o);
					if (j(n, c, l, t.vSegs)) return !0;
				}
			}
		}
		return !1;
	}, F = (e, t) => {
		let n = 0, r = e.length - 1;
		for (; n < r;) {
			let i = n + r >> 1;
			e[i] < t ? n = i + 1 : r = i;
		}
		return n > 0 && e[n] > t ? n - 1 : n;
	}, I = (e, t) => {
		let n = 0, r = e.length - 1;
		for (; n < r;) {
			let i = n + r + 1 >> 1;
			e[i] > t ? r = i - 1 : n = i;
		}
		return n + 1 < e.length && e[n] < t ? n + 1 : n;
	};
	if (N.length > 0) {
		N.sort((e, t) => s(e.edge) - s(t.edge) || e.idx - t.idx);
		for (let { edge: t, idx: n } of N) {
			let r = v.get(t.id), a = M[n];
			if (!r || !a) continue;
			let s = k(t, n, r), c = s.sharedLen + s.unsharedLen;
			if (s.unsharedLen < Math.max(24, c * .12)) continue;
			let l = Zg(r);
			if (l === 0 && s.unrelCross === 0 && s.sharedCross === 0 || !P(n, a)) continue;
			let u = s.unrelCross > 0 || s.sharedCross > 0 ? Math.max(l, 3) : l, d = e[t.from].station, f = e[t.to].station, p = [
				F(i.xs, Math.min(a.minX - 140, d.x, f.x)),
				I(i.xs, Math.max(a.maxX + 140, d.x + d.width, f.x + f.width)),
				F(i.ys, Math.min(a.minY - 140, d.y, f.y)),
				I(i.ys, Math.max(a.maxY + 140, d.y + d.height, f.y + f.height))
			];
			Bh(i, r, n), o.removePorts(t, r, n);
			let m = o.reroute(t, r, g[n], !1, void 0, 0, 0, 0, !0, .62, u, p), h = r;
			if (!m.skipped && m.path) {
				let e = Zg(m.path), r = k(t, n, m.path), i = r.sharedLen + r.unsharedLen, a = r.sharedLen > s.sharedLen + 1, o = r.unrelCross < s.unrelCross || r.unrelCross === s.unrelCross && r.sharedCross < s.sharedCross, u = o && r.sharedLen > s.sharedLen + 100 && r.sharedLen >= i * .45 ? Math.max(l, 3) : l;
				(a || o) && r.unrelCross <= s.unrelCross && r.sharedCross <= s.sharedCross && e <= u && i <= c * 1.25 + 100 && (h = m.path);
			}
			zh(i, h, n), o.recordPorts(t, h, n), v.set(t.id, h), h !== r && (M[n] = A(h));
		}
	}
	return qg(Dg(v, i), Og(v, i.W), r, e, t);
}
// src/scene/text.ts
var e_ = 11.5, t_ = (e) => e === " " || e === "\n" || p(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function n_(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var r_ = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), i_ = 12, a_ = /^[([{（「『【〈《〔]+$/, o_ = /^(.+?)([([{（「『【〈《〔]+)$/, s_ = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, c_ = (e) => e === " " || e === "\n";
function l_(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !c_(r) && !a_.test(t)) {
			let e = o_.exec(t);
			if (e?.[1] && e[2]) return [e[1], e[2]];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !c_(t) && !c_(e) && s_.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) a_.test(e) ? i += e : i ? (c_(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
function u_(e, t, n, r = "normal", i = d) {
	if (i(e, t, r) <= n) return e;
	let a = "";
	for (let o of e) {
		if (i(`${a + o}…`, t, r) > n) break;
		a += o;
	}
	return `${r === "mono" ? a : a.trimEnd()}…`;
}
function d_(e, t, n, r = 3, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return [];
	let s = [], c = "", l, u = 0, f = 0, p = "", m = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = n_(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && f === 1 && !r_.has(p);
			(l === "other" || u >= i_ || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && m(), c += e, u++, f = r === "hiragana" ? l === "hiragana" ? f + 1 : l === "kanji" ? 1 : 2 : 0, p = e, l = r;
		} else t_(e) ? (m(), s.push(e), l = void 0) : (l !== "other" && m(), c += e, l = "other");
	}
	m();
	let h = l_(s), g = [], _ = "";
	for (let e = 0; e < h.length; e++) {
		let o = h[e] ?? "";
		if (!_ && o === " ") continue;
		let s = _ + o;
		if (o === "\n" || _ && a(s, t, i) > n) {
			if (g.length + 1 >= r) {
				let r = (_ + h.slice(e).join("")).trim().replace(/\n/g, " ");
				return g.push(u_(r, t, n, i, a)), g;
			}
			g.push(u_(_.trimEnd(), t, n, i, a)), _ = o === " " || o === "\n" ? "" : o;
		} else _ = s;
	}
	return _.trim() && g.push(u_(_.trim(), t, n, i, a)), g;
}
function f_(e, t, n, r, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return !1;
	if (r <= 1 && !o.includes("\n")) return u_(o, t, n, i, a) !== o;
	if (!o.includes("\n") && a(o, t, i) <= n) return !1;
	let s = d_(o, t, n, r, i, a).join(""), c = o.replace(/\s+/g, "");
	return s.replace(/\s+/g, "") !== c;
}
// src/scene/paint.ts
var p_ = {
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
}, m_ = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function h_(e, t = !1) {
	return Math.max(40, e - m_.inset - (t ? m_.iconOffset : 0) - m_.endGap);
}
p_.borderStrong;
// src/scene/rails.ts
var g_ = 20, __ = 12, v_ = 96;
function y_(e) {
	let t = ln(e.rect, e.icon), n = Math.max(t.width + 24, v_), r = t.y - __;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
function b_(e) {
	let t = th(Hm(e, 0), .5);
	return {
		x: t.x,
		y: t.y - g_,
		anchor: "middle"
	};
}
var x_ = 10;
function S_(e, t, n, r) {
	let i = [];
	for (let a of e) {
		let e = t[n.get(a) ?? -1], o = e ? void 0 : r.get(a), s = e ? ln(e.rect, e.icon) : o;
		if (!s) continue;
		let c = Hm(s, 0), l = Array.from({ length: 25 }, (e, t) => th(c, t / 24)), u = l.map((e) => e.x), d = l.map((e) => e.y), f = Math.max(Math.min(...u) - x_, s.x + s.width / 2 + 1), p = Math.min(...d) - x_, m = Math.max(...u) + x_, h = Math.min(Math.max(...d) + x_, s.y + s.height / 2 - 1);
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
var C_ = /* @__PURE__ */ new Map();
function w_(e) {
	let t = d_(e.label, 14, e.rect.width, 2, "bold"), n = 0;
	for (let e = 0; e < t.length; e++) {
		let r = d(t[e], 14, "bold");
		r > n && (n = r);
	}
	return {
		labelW: n,
		subW: e.sub ? d(e.sub, e_) : 0,
		wrapped: t.length > 1
	};
}
function T_(e, t = y_(e)) {
	let n = ln(e.rect, e.icon), r = n.y + n.height, i = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, a = C_.get(i);
	if (a === void 0) {
		let { labelW: t, subW: n } = w_(e);
		a = Math.max(t + 8, n > 0 ? n + 8 : 0), C_.size > 4096 && C_.clear(), C_.set(i, a);
	}
	let o = Math.min(e.rect.width, Math.max(t.width, a));
	return {
		x: n.x + n.width / 2 - o / 2,
		y: r,
		width: o,
		height: t.y + t.height - r
	};
}
function E_(e) {
	let t = ln(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = w_(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function D_(e) {
	let t = ln(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, E_(e)];
}
function O_(e, t) {
	let n = e.icon ? ln(e.rect, e.icon) : e.rect, r = t.icon ? ln(t.rect, t.icon) : t.rect, i = {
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
function k_(e, t, n = !1) {
	let r = n ? m_.iconOffset : 0, i = h_(t.width, n), a = d_(e, m_.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => d(e, m_.size))) : Math.min(d(e, m_.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + m_.inset - 4,
		y: t.y + m_.baseline - m_.size - 2,
		width: c + 8,
		height: m_.size + 10 + (o - 1) * m_.lineHeight
	};
}
function A_(e, t) {
	return e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [k_(e.label, n, !!e.icon)] : [];
	});
}
var j_ = 25, M_ = 8;
function N_(e, t) {
	let n = ln(e.rect, e.icon);
	return {
		x: t.x,
		y: n.y - j_ - M_,
		width: t.width,
		height: 28
	};
}
function P_(e, t) {
	let r = d(u_(e, n, 188), n);
	return {
		x: (t.anchor === "middle" ? t.x - r / 2 : t.anchor === "start" ? t.x : t.x - r) - 2,
		y: t.y - n,
		width: r + 4,
		height: n * 1.3
	};
}
var F_ = 7, I_ = 30, L_ = 15, R_ = 20, z_ = 28, B_ = 2, V_ = 6, H_ = 220, U_ = 160, W_ = 60, G_ = 4, K_ = [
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
function q_(e, t, r, i = [], a = []) {
	let o = r.flatMap((e) => e.points.slice(0, -1).flatMap((t, n) => {
		let r = e.points[n + 1];
		return r ? [{
			rail: e,
			a: t,
			b: r
		}] : [];
	})), s = a.map((e) => ({
		x: e.x - L_,
		y: e.y - L_,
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
		let c = d(u_(a.label, n, 188), n), l = a.rail.points.slice(0, -1).flatMap((e, t) => {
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
			}, g = ah(h, B_), _ = h.x + h.width, v = h.y + h.height, y = h.x + h.width / 2, b = h.y + h.height / 2, { x, y: S } = d.p, C = b < S, w = y < x, T = f ? Math.max(0, C ? S - v : h.y - S) : Math.max(0, w ? x - _ : h.x - x), E = Math.min(S, b), D = Math.max(S, b), O = Math.min(x, y), k = Math.max(x, y), A = l;
			for (let e of t) fn(h, e) && (A += 300);
			for (let e of u) fn(h, e) && (A += 200);
			for (let e of s) fn(h, e) && (A += 60);
			let j = (e, t, n, r, i, a) => {
				if (e > t + .5 && e < n - .5) A += H_;
				else if (r ? e <= i : e >= a) {
					let t = r ? i - e : e - a;
					t < T ? A += U_ : t <= T + G_ && (A += W_);
				}
			};
			for (let e of o) e.rail === a.rail ? oh(e.a, e.b, h) && (A += 15) : (oh(e.a, e.b, h) ? A += 120 : oh(e.a, e.b, g) && (A += 30), f && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > h.x && Math.min(e.a.x, e.b.x) < _ ? j(e.a.y, E, D, C, h.y, v) : p && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > h.y && Math.min(e.a.y, e.b.y) < v && j(e.a.x, O, k, w, h.x, _));
			for (let e of i) oh(e.a, e.b, h) ? A += 65 : oh(e.a, e.b, g) && (A += 15);
			(!m || A < m.cost) && (m = {
				spot: e,
				box: h,
				cost: A
			});
		};
		for (let e of l) {
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = K_.map((t) => ({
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
					Math.max(o, c) < d || Math.min(o, c) > p || (g.push(i), h(i - V_ - u), h(i + V_ + u));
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
				h(r + u + V_), h(s - u - V_);
			}
			let u = (t, i, a) => h(t, i, a, e, n, r);
			for (let { x: n, y: r, extraCost: i, isMid: a } of l) {
				for (let a of [
					F_,
					13,
					19
				]) {
					let o = e.fitCost + i + (a === F_ ? 0 : a === 13 ? 1 : 2);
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
					y: r - I_,
					anchor: "middle"
				}, n - c / 2, e.fitCost + i + 8), t && a && s.length > 0) {
					let t = Math.max(e.fitCost, 2);
					u({
						x: n,
						y: r - R_,
						anchor: "middle"
					}, n - c / 2, t), u({
						x: n,
						y: r + z_,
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
var J_;
function Y_(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function X_(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${Y_(e.station)}|${Y_(e.area)}|${Y_(e.labelArea)}|${+!!e.hasLoop}|${Y_(e.badge)}|${Y_(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${Y_(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(Y_),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.bundleFrom ?? ""}:${e.bundleTo ?? ""}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function Z_(...e) {
	let [t, n, r, i] = e, a = X_(t, n, r, i);
	return J_?.key !== a && (J_ = {
		key: a,
		found: $g(...e)
	}), J_.found;
}
function Q_(e, t, n, r) {
	let i = new Map(n.map((e, t) => [e.id, t])), a = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [{
			id: e.id,
			rect: n
		}] : [];
	}), o = new Map(a.map((e, t) => [e.id, t])), s = new Map(a.map((e) => [e.id, e.rect])), c = Lt(e.groups), l = Lt(e.nodes), u = [];
	for (let e of r) for (let t of [e.from, e.to]) {
		if (i.has(t)) continue;
		let e = s.get(t);
		e && (i.set(t, n.length + u.length), u.push({
			id: t,
			rect: e
		}));
	}
	let d = (e) => s.has(e) ? Vt(c, c.get(e)).flatMap((e) => o.get(e) ?? []) : Vt(c, l.get(e)).flatMap((e) => o.get(e) ?? []), f = /* @__PURE__ */ new Map(), p = (e, t, n) => {
		let r = f.get(e);
		r || (r = /* @__PURE__ */ new Map(), f.set(e, r)), r.set(t, (r.get(t) ?? 0) | (n ? 2 : 1));
	};
	for (let e of r) {
		let t = Ut(e.from, e.to);
		p(t, e.from, e.direction === "bidirectional"), p(t, e.to, !0);
	}
	let m = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of qt(t, m)) {
		let t = Ut(e.from, e.to);
		p(t, e.from, e.direction === "bidirectional"), p(t, e.to, !0);
	}
	let h = [], g = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = i.get(e.from), r = i.get(e.to);
		if (n === void 0 || r === void 0) return;
		let a = `c${t}`, o = Ut(e.from, e.to), s = f.get(o), c = s?.get(e.from) === 3, l = s?.get(e.to) === 3, u = d(e.from), p = d(e.to), m = new Set(p), _ = u.find((e) => m.has(e)), v = _ === void 0 ? /* @__PURE__ */ new Set([...u, ...p]) : /* @__PURE__ */ new Set([...u.slice(0, u.indexOf(_) + 1), ...p.slice(0, p.indexOf(_) + 1)]);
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
	let _ = A_(e, t), v = n.map(y_), y = Jt(e), b = S_(y, n, i, s), x = [];
	for (let t of y) {
		let r = n[i.get(t) ?? -1], a = r ? ln(r.rect, r.icon) : s.get(t);
		if (!a) continue;
		let o;
		for (let n of e.steps) for (let e of n.statics) e.from === t && e.to === t && e.label && (!o || e.label.length > o.length) && (o = e.label);
		o && x.push(P_(o, b_(a)));
	}
	let S = new Map(e.nodes.map((e) => [e.id, e])), C = Z_([...n.map((e, n) => {
		let r = v[n], i = ln(e.rect, e.icon), a, o = S.get(e.id);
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
			labelArea: T_(e, r),
			hasLoop: y.has(e.id),
			badge: N_(e, r),
			...a ? { mountedAxis: a } : {}
		};
	}), ...u.map((e) => ({
		station: e.rect,
		area: e.rect,
		badge: e.rect,
		groupBorder: e.rect,
		...y.has(e.id) ? { hasLoop: !0 } : {}
	}))], a.map((e) => ({
		rect: e.rect,
		depth: Vt(c, c.get(e.id)).length
	})), [
		..._,
		...b,
		...x
	], h), w = new Map([...n.map((e) => [e.id, e]), ...u.map((e) => [e.id, {
		id: e.id,
		rect: e.rect
	}])]), T = /* @__PURE__ */ new Map();
	for (let [e, { conn: t, id: n }] of g) {
		let r = C.get(n);
		if (r) T.set(e, {
			canonFrom: t.from,
			canonTo: t.to,
			route: { points: r.points },
			shared: r.shared
		});
		else {
			let n = w.get(t.from), r = w.get(t.to);
			n && r && T.set(e, {
				canonFrom: t.from,
				canonTo: t.to,
				route: O_(n, r),
				shared: []
			});
		}
	}
	let E = a.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
		rails: T,
		solidWalls: [
			...n.flatMap(D_),
			..._,
			...x,
			...b
		],
		groupBorders: E,
		groupRects: s,
		loopNodes: y
	};
}
var $_;
function ev() {
	return {
		routed: $_,
		found: J_
	};
}
function tv(e) {
	$_ = e.routed, J_ = e.found;
}
function nv(e, t, n, r) {
	let i = r ?? Kt(e), a = [];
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
		a.push(`${r.id}\x1f${r.parentId ?? ""}\x1f${r.label}\x1f${Y_(t.groups[r.id])}`);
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
	return $_?.key !== o && ($_ = {
		key: o,
		routed: Q_(e, t, n, i)
	}), $_.routed;
}
var rv = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = nv(e, t, n, r);
	}
	railOf(e, t) {
		if (e.id === t.id) return Hm(e.icon ? ln(e.rect, e.icon) : e.rect, 0);
		let n = this.#e.rails.get(Ut(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : $m(n.route) : O_(e, t);
	}
	attachLabels(e, t, n = []) {
		if (!e.some((e) => e.label)) return;
		let r = new Map(t.map((e) => [e.id, e])), i = [], a = q_(e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = r.get(e.from), n = t ? ln(t.rect, t.icon) : this.#e.groupRects.get(e.from);
					n && (e.labelAt = b_(n));
				}
				return;
			}
			if (!("points" in e.path) || (i.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(Ut(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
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
function iv(e, t, n) {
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
	let o = Kt(e), s = new rv(e, t, r, o), c = ev(), l = (e) => {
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
		...tn(u),
		...d === void 0 ? {} : { flowAgainst: d },
		pin: () => tv(c)
	};
}
// src/scene/registerLayoutEvaluator.ts
Xt(iv);
// src/skill/lines.ts
var av = (e) => e.replace(/\p{Cc}+/gu, (e) => /^\t+$/.test(e) ? e : " "), ov = (e) => e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", sv = 1, cv = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function lv(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
function uv(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function dv(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${lv(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var fv = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], pv = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, mv = (e, t) => pv(e.y, e.height, t.y, t.height), hv = (e, t) => pv(e.x, e.width, t.x, t.width);
function gv(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => mv(n, e.rect)), o = r.filter((e) => hv(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + sv), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - sv), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + sv), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - sv), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${dv(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${fv(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${dv(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${fv(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function _v(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			x: Math.round(n.x),
			y: Math.round(n.y)
		}] : [];
	}), i = uv(r.map((e) => e.x)), a = uv(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${cv(i.length, "column")} x ${cv(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function vv(e) {
	if (!Go(e)) return [];
	let t = Zo(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function yv(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = J.twinAlignTolPx;
	if (!vi(t, e.members, n)) return "unaligned";
	let r = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), i = r[0];
	return i && r.every((e) => Math.abs(e.y - i.y) <= n && Math.abs(e.height - i.height) <= n) ? "aligned row" : "aligned column";
}
function bv(e, t) {
	let n = vv(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = yv(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function xv(e) {
	if (e.nodes.length === 0) return [];
	let t = Tm(e), n = [], r = Rt(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []), o = {
		xs: uv(a.map((e) => e.x)),
		ys: uv(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = _v(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${cv(o.xs.length, "column")} x ${cv(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = bo(e), s = a.get(null), c = Lt(e.groups), l = (t) => e.nodes.filter((e) => Vt(c, e.parentId).includes(t)), u = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = l(e.id), a = r.length > 0 ? _v(r, t.nodes, o) : void 0, s = `zone ${i(e)} (${e.id})`;
			return [{
				id: e.id,
				title: s,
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
		for (let e of u) {
			let t = gv(e, u), r = s?.blocks.get(e.id)?.role, i = r && r !== "pipeline" ? ` [${r}]` : "";
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${i}${t ? `: ${t}` : ""}`);
		}
		for (let t of u) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let a of e.groups) {
					if (a.id === t.zone.id || !Vt(c, a.id).includes(t.zone.id)) continue;
					let o = l(a.id).flatMap((e) => r.columnOf.get(e.id) ?? []), s = l(a.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (o.length === 0) continue;
					let u = e.groups.find((e) => e.id === a.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(a)} (${a.id}): ${lv(o, "column")}, ${lv(s, "row")}`);
				}
			}
		}
		for (let t of e.groups) {
			let e = a.get(t.id);
			if (!e) continue;
			let r = [];
			for (let [t, n] of e.blocks) n.role !== "pipeline" && r.push(`${t} [${n.role}]`);
			r.length > 0 && n.push(`roles inside ${i(t)} (${t.id}): ${r.join(", ")}`);
		}
	}
	let s = Bt(e), c = zt(e.groups), l = (t) => {
		let n = s.get(t) ?? c.get(t), r = n === void 0 ? void 0 : e.groups.find((e) => e.id === n);
		return r ? i(r) : void 0;
	};
	for (let r of Kt(e)) {
		let [e] = Ei([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let i = Math.round(e.bx - e.ax), a = Math.round(e.by - e.ay), o = i > 0 ? "right" : "left", s = Math.abs(a) < sv ? `${o}, level` : Math.abs(i) < sv ? `straight ${a > 0 ? "down" : "up"}` : `${a > 0 ? "down" : "up"} and ${o}`, [c, u] = [l(r.from), l(r.to)], d = c === u ? "" : c && u ? `, from ${c} into ${u}` : u ? `, into ${u}` : `, out of ${c}`;
		n.push(`${r.from} ${ov(r)} ${r.to}: ${s}${d}`);
	}
	return n.push(...bv(e, t)), n;
}
// src/skill/layoutReport.ts
var Sv = 4, Cv = 1.5, wv = 3, Tv = 10, Ev = (e) => new Set(e.map(Math.round)).size, Dv = (e) => Ev(e.map((e) => e.x)), Ov = (e) => Ev(e.map((e) => e.y)), kv = (e) => `${Dv(e)} x ${Ov(e)}`, Av = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function jv(e, t) {
	let n = Bt(e), r = zt(e.groups), i = Rt(e.groups), a = new Map([...i.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, i.length + t])]), o = (e) => a.get(e) ?? 0, s = new Map(i.map((e) => [e.id, `"${e.label || e.id}"`])), c = (e) => s.get(e) ?? e, l = (e) => {
		let t = (e) => n.get(e) ?? r.get(e) ?? e, [i = "", a = ""] = [t(e.from), t(e.to)].sort((e, t) => o(e) - o(t));
		return {
			key: Ht(i, a),
			rank: [o(i), o(a)],
			text: i === a ? c(i) : `${c(i)}–${c(a)}`
		};
	}, u = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [l(e), l(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Ht(t.key, r.key), a = u.get(i);
		a ? a.count++ : u.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...u.values()].sort((e, t) => t.count - e.count);
}
function Mv(e, t) {
	return e.loop.length > 2 || (t.get(e.to) ?? 0) > (t.get(e.from) ?? 0);
}
function Nv(e, t, n) {
	let r = e.find((e) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from), i = r ? ov(r) : "-->", a = t.root === t.to ? `${t.to}, the node of it declared first` : `${t.to}, from ${t.root}`;
	return `${t.from} ${i} ${t.to} points back, so it does not count for the columns: it closes the loop ${t.loop.join(" → ")}. The layout came into the loop at ${a}, and set it out from left to right in that order: ${t.from} stands at its far end, in column ${n(t.from)}, with ${t.to} in column ${n(t.to)}.`;
}
function Pv(e) {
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
function Fv(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = Tm(e), n = Kt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = mn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = Ei(Ti(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !Oi(e, t) && ki(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? ov(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${Av(o, s)}), ${Dv(i)} columns x ${Ov(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = Lt(e.groups), h = (t) => e.nodes.filter((e) => Vt(m, e.parentId).includes(t)), g = Rt(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0), _ = g.length > 0 && Em(e);
	if (g.length > 0) {
		p.push(`layout: zones ${_ ? "placed freely" : "in shared columns"}, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${kv(t)}`).join(", ")}`);
		let t = bo(e), n = [], r = (e) => {
			let r = t.get(e);
			if (r) for (let [e, t] of r.blocks) t.role !== "pipeline" && n.push(`${e} [${t.role}]`);
		};
		r(null);
		for (let t of e.groups) r(t.id);
		n.length > 0 && p.push(`layout: zone roles: ${n.join(", ")}`);
	}
	let v = vv(e);
	if (v.length > 0) {
		let e = v.map((e) => {
			let n = Pv(e), r = yv(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = jv(e, l), n = t.slice(Tv), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, Tv).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let y = [];
	s > o * Cv && y.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that no connection puts in order are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let n = e.nodes.filter((e) => e.parentId === t.id).flatMap((e) => r(e.id));
		n.length >= Sv && Dv(n) === 1 && y.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${n.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let b = [...new Set(i.map((e) => Math.round(e.x)))].sort((e, t) => e - t), x = (e) => b.indexOf(Math.round(t.nodes[e]?.x ?? NaN)) + 1, S = new Map(e.nodes.map((e, t) => [e.id, t])), C = /* @__PURE__ */ new Set();
	for (let t of km(e)) {
		let e = Ht(t.from, t.to);
		!C.has(e) && Mv(t, S) && (C.add(e), y.push({
			code: "back-edge",
			message: Nv(n, t, x)
		}));
	}
	return f > 0 && y.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, wv).join("; ")}${f > wv ? "; and more" : ""}. Swapping the declarations of two nodes that share a column often removes a crossing. In a large diagram, leave the rest once the zones stand in the order you mean.`
	}), {
		summary: p,
		notes: y
	};
}
// src/scene/calloutMeasure.ts
var Iv = d, Lv = 14, Rv = 16, zv = 414, Bv = 180, Vv = 2, Hv = 4, Uv = 4, Wv = 202, Gv = {
	withLabel: 54,
	bare: 26
}, Kv = 18, qv = 15, Jv = 12.5, Yv = 440, Xv = 15;
function Zv(e) {
	let t = v(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => u_(e, Jv, Yv, "mono", Iv)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? u_(o, Jv, 412, "mono", Iv) : "", c = s ? 30 : 0, l = (e) => Iv(e, Jv, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + Hv + 26,
		height: c + 21 + (r.length - 1) * 19 + Xv
	};
}
function Qv(e) {
	let t = 0;
	for (let n of e) n === "…" && t++;
	return t;
}
function $v(e, t, n) {
	let r = d_(e, 14, t, Uv, "normal", Iv), i = r.length;
	if (e.includes("\n") || i < 2) return r;
	let a = Qv(e);
	if (Qv(r.join("")) > a || n >= t) return r;
	let o = r, s = n, c = t;
	for (let t = 0; t < 8; t++) {
		let t = (s + c) / 2, n = d_(e, 14, t, Uv, "normal", Iv);
		n.length <= i && Qv(n.join("")) <= a ? (o = n, c = t) : s = t;
	}
	return o;
}
var ey = .25;
function ty(e, t) {
	let n = d_(e, 14, t, Uv, "normal", Iv);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => Iv(e[e.length - 1] ?? "", 14, "normal") < ey * t;
	if (!r(n)) return n;
	let i = Qv(e);
	for (let a = t - 6; a >= Math.max(Wv, t * .55); a -= 6) {
		let t = d_(e, 14, a, Uv, "normal", Iv);
		if (t.length !== n.length || Qv(t.join("")) > i) break;
		if (!r(t)) return t;
	}
	return n;
}
var ny = (e) => e.reduce((e, t) => Math.max(e, Iv(t, 14, "normal")), 0);
function ry(e, t, n) {
	let r = t > 0 ? (e ? Gv.withLabel : Gv.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + Kv
	};
	let i = r === void 0 ? Rv : r + qv;
	return {
		offsetY: i,
		height: i + n + Rv
	};
}
function iy(e) {
	let t = ay(e), n = e.code ? v(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: Qv((t?.descLines ?? []).join("")) > Qv(e.description ?? ""),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function ay(e) {
	let t = e.code ? Zv(e.code) : void 0, n = e.label ? u_(e.label, 15, zv, "bold", Iv) : "", r = n ? Iv(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + Vv : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : Lv, l = (e) => Math.max(t ? Bv : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? ny(e) + Vv : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(zv, s - Vv);
		u = $v(e.description, t, Wv), u = ty(e.description, Math.max(s, ny(u) + Vv) - Vv);
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = ry(n !== "", u.length, t?.height), p = l(u), m = {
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
var oy = (e, t, n, r) => u_(e, t, n, r) !== e;
function sy(e, t) {
	let n = [], r = W.width;
	for (let t of e.nodes) f_(t.label, 14, r, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && oy(t.sub, 11.5, r) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && oy(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && f_(r.label, m_.size, h_(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		for (let e of t.states) e.badge && oy(e.badge, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e.target,
			text: e.badge
		});
		for (let e of t.statics) e.label && oy(e.label, 11.5, 188) && n.push({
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
			}, i = iy(e);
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
var cy = 3, ly = (e) => `step ${e.index + 1} "${e.title}"`, uy = (e) => `animate ${e.from} ${ov(e)} ${e.to}`;
function dy(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${ly(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${e.from} ${t ? ov(t) : "-->"} ${e.to} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function fy(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${ly(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${ly(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${ly(t)}: ${uy(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${ly(t)}: ${uy(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= cy && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? Tm(e) : void 0;
	for (let t of sy(e, i)) n("text-cut", dy(t, e));
	return t;
}
// src/skill/check.ts
var py = "Usage: node dav-check.mjs [--write] [--detail] [--map] <file.dav>...", my = [
	"--write",
	"--detail",
	"--map"
], hy = 0, gy = 1, _y = 2;
function vy(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${y(e, n)}:${r}`;
}
function yy(e, t, n) {
	return av(`${e}:${vy(t, n.from)}: ${n.severity} ${n.code}: ${Et(n)}`);
}
function by(n, r, i, a) {
	let o = e(n, "utf8").replace(/^﻿/, "");
	if (r) {
		let e = jt(o);
		e !== o && (t(n, e), o = e);
	}
	let { document: s, diagnostics: c } = vt(o), l = (e) => console.log(av(e));
	for (let e of c) l(yy(n, o, e));
	let u = i && c.length === 0 ? fy(s) : [];
	for (let e of u) l(`${n}: hint ${e.code}: ${e.message}`);
	if (i && c.length === 0) {
		let { summary: e, notes: t } = Fv(s);
		for (let t of e) l(`${n}: ${t}`);
		for (let e of t) l(`${n}: note ${e.code}: ${e.message}`);
	}
	if (a && c.length === 0) for (let e of xv(s)) l(`${n}: map: ${e}`);
	if (c.length === 0 && u.length === 0) {
		let { nodes: e, steps: t } = s, r = Kt(s);
		l(`${n}: ok (${e.length} nodes, ${r.length} edges, ${t.length} steps)`);
	}
	return c.length === 0 && u.length === 0;
}
function xy(e, t = py) {
	if (e.includes("--help") || e.includes("-h")) return console.log(t), hy;
	let n = e.filter((e) => !my.includes(e));
	if (n.length === 0 || n.some((e) => e.startsWith("-"))) return console.error(t), _y;
	let r = !0;
	for (let t of n) try {
		let n = (t) => e.includes(t);
		by(t, n("--write"), n("--detail"), n("--map")) || (r = !1);
	} catch (e) {
		return console.error(`${t}: ${e instanceof Error ? e.message : String(e)}`), _y;
	}
	return r ? hy : gy;
}
// src/skill/checkEntry.ts
process.exitCode = xy(process.argv.slice(2));
