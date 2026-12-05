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
		let t = e.length <= 3 ? 1 : 2, a = I(i, e);
		a <= t && a < r && (n = e, r = a);
	}
	return n;
}
function I(e, t) {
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
var L = 1024, ee = 0, te = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, R = class {
	constructor(e = {}) {
		this.id = ee++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
			throw Error("This node type doesn't define a deserialize function");
		}), this.combine = e.combine || null;
	}
	add(e) {
		if (this.perNode) throw RangeError("Can't add per-node props to node types");
		return typeof e != "function" && (e = V.match(e)), (t) => {
			let n = e(t);
			return n === void 0 ? null : [this, n];
		};
	}
};
R.closedBy = new R({ deserialize: (e) => e.split(" ") }), R.openedBy = new R({ deserialize: (e) => e.split(" ") }), R.group = new R({ deserialize: (e) => e.split(" ") }), R.isolate = new R({ deserialize: (e) => {
	if (e && e != "rtl" && e != "ltr" && e != "auto") throw RangeError("Invalid value for isolate: " + e);
	return e || "auto";
} }), R.contextHash = new R({ perNode: !0 }), R.lookAhead = new R({ perNode: !0 }), R.mounted = new R({ perNode: !0 });
var z = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[R.mounted.id];
	}
}, B = Object.create(null), V = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : B, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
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
			let t = this.prop(R.group);
			return t ? t.indexOf(e) > -1 : !1;
		}
		return this.id == e;
	}
	static match(e) {
		let t = Object.create(null);
		for (let n in e) for (let r of n.split(" ")) t[r] = e[n];
		return (e) => {
			for (let n = e.prop(R.group), r = -1; r < (n ? n.length : 0); r++) {
				let i = t[r < 0 ? e.name : n[r]];
				if (i) return i;
			}
		};
	}
};
V.none = new V("", Object.create(null), 0, 8);
var H = class e {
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
			n.push(r ? new V(e.name, r, e.id, e.flags) : e);
		}
		return new e(n);
	}
}, ne = /* @__PURE__ */ new WeakMap(), re = /* @__PURE__ */ new WeakMap(), U;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(U ||= {});
var W = class e {
	constructor(e, t, n, r, i) {
		if (this.type = e, this.children = t, this.positions = n, this.length = r, this.props = null, i && i.length) {
			this.props = Object.create(null);
			for (let [e, t] of i) this.props[typeof e == "number" ? e : e.id] = t;
		}
	}
	toString() {
		let e = z.get(this);
		if (e && !e.overlay) return e.tree.toString();
		let t = "";
		for (let e of this.children) {
			let n = e.toString();
			n && (t && (t += ","), t += n);
		}
		return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (t.length ? "(" + t + ")" : "") : t;
	}
	cursor(e = 0) {
		return new fe(this.topNode, e);
	}
	cursorAt(e, t = 0, n = 0) {
		let r = new fe(ne.get(this) || this.topNode);
		return r.moveTo(e, t), ne.set(this, r._tree), r;
	}
	get topNode() {
		return new se(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = ae(ne.get(this) || this.topNode, e, t, !1);
		return ne.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = ae(re.get(this) || this.topNode, e, t, !0);
		return re.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return de(this, e, t);
	}
	iterate(e) {
		let { enter: t, leave: n, from: r = 0, to: i = this.length } = e, a = e.mode || 0, o = (a & U.IncludeAnonymous) > 0;
		for (let e = this.cursor(a | U.IncludeAnonymous);;) {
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
		return this.children.length <= 8 ? this : _e(V.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(V.none, t, n, r)));
	}
	static build(e) {
		return me(e);
	}
};
W.empty = new W(V.none, [], [], 0);
var G = class e {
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
}, K = class e {
	constructor(e, t, n) {
		this.buffer = e, this.length = t, this.set = n;
	}
	get type() {
		return V.none;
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
		for (let s = e; s != t && !(ie(i, r, a[s + 1], a[s + 2]) && (o = s, n > 0)); s = a[s + 3]);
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
function ie(e, t, n, r) {
	switch (e) {
		case -2: return n < t;
		case -1: return r >= t && n < t;
		case 0: return n < t && r > t;
		case 1: return n <= t && r > t;
		case 2: return r > t;
		case 4: return !0;
	}
}
function ae(e, t, n, r) {
	for (; e.from == e.to || (n < 1 ? e.from >= t : e.from > t) || (n > -1 ? e.to <= t : e.to < t);) {
		let t = !r && e instanceof se && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : U.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof se && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var oe = class {
	cursor(e = 0) {
		return new fe(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = ce(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return ce(this, e, t, n);
	}
	resolve(e, t = 0) {
		return ae(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return ae(this, e, t, !0);
	}
	matchContext(e) {
		return q(this.parent, e);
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
}, se = class e extends oe {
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
				if (a & U.EnterBracketed && l instanceof W && (d = z.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || ie(i, r, u, u + l.length)) {
					if (l instanceof K) {
						if (a & U.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new Y(new J(o, l, t, u), null, e);
					} else if (a & U.IncludeAnonymous || !l.type.isAnonymous || pe(l)) {
						let s;
						if (!(a & U.IgnoreMounts) && (s = z.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
						let c = new e(l, u, t, o);
						return a & U.IncludeAnonymous || !c.type.isAnonymous ? c : c.nextChild(n < 0 ? l.children.length - 1 : 0, n, r, i, a);
					}
				}
			}
			if (a & U.IncludeAnonymous || !o.type.isAnonymous || (t = o.index >= 0 ? o.index + n : n < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o)) return null;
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
		if (!(r & U.IgnoreOverlays) && (i = z.get(this._tree)) && i.overlay) {
			let a = t - this.from, o = r & U.EnterBracketed && i.bracketed;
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
function ce(e, t, n, r) {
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
function q(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var J = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, Y = class e extends oe {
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
		if (r & U.ExcludeBuffers) return null;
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
		return new W(this.type, e, t, this.to - this.from);
	}
	toString() {
		return this.context.buffer.childString(this.index);
	}
};
function le(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof se && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new ue(i, n);
}
var ue = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return le(this.heads);
	}
};
function de(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof se ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = z.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new se(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(ae(o, t, n, !1));
		}
	}
	return i ? le(i) : r;
}
var fe = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~U.EnterBracketed, e instanceof se) this.yieldNode(e);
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
		return e ? e instanceof se ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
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
		return this.buffer ? n & U.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, n));
	}
	parent() {
		if (!this.buffer) return this.yieldNode(this.mode & U.IncludeAnonymous ? this._tree._parent : this._tree.parent);
		if (this.stack.length) return this.yieldBuf(this.stack.pop());
		let e = this.mode & U.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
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
			if (this.mode & U.IncludeAnonymous || e instanceof K || !e.type.isAnonymous || pe(e)) return !1;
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
		for (let e = n; e < this.stack.length; e++) t = new Y(this.buffer, t, this.stack[e]);
		return this.bufferNode = new Y(this.buffer, t, this.index);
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
		if (!this.buffer) return q(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return q(this._tree, e, r);
			let a = n[t.buffer[this.stack[i]]];
			if (!a.isAnonymous) {
				if (e[r] && e[r] != a.name) return !1;
				r--;
			}
		}
		return !0;
	}
};
function pe(e) {
	return e.children.some((e) => e instanceof K || !e.type.isAnonymous || pe(e));
}
function me(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = L, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new G(t, t.length) : t, s = n.types, c = 0, l = 0;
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
			O = new K(t, C - k.start, n), A = k.start - e;
		} else {
			let e = o.pos - w;
			o.next();
			let t = [], s = [], c = x >= a ? x : -1, h = 0, g = C, _ = T;
			for (; o.pos > e;) c >= 0 && o.id == c && o.size >= 0 ? (o.end <= g - r && (p(t, s, S, h, o.end, g, c, _, E), h = t.length, g = o.end, _ = l), o.next()) : b > 2500 ? d(S, e, t, s) : (c >= 0 && o.size == -1 && i[o.id].type == n.types[c] && (h < t.length && p(t, s, S, h, o.end, g, c, _, E), h = t.length + 1, g = o.start, _ = l), u(S, e, t, s, c, b + 1));
			if (c >= 0 && h > 0 && h < t.length && p(t, s, S, h, S, g, c, _, E), t.reverse(), s.reverse(), c > -1 && h > 0) {
				let e = f(D, E);
				O = _e(D, t, s, 0, t.length, 0, C - S, e, e);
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
			i.push(new K(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e, t) {
		return (n, r, i) => {
			let a = 0, o = n.length - 1, s, c;
			if (o >= 0 && (s = n[o]) instanceof W) {
				if (!o && s.type == e && s.length == i) return s;
				(c = s.prop(R.lookAhead)) && (a = r[o] + s.length + c - i);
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
			let e = [R.contextHash, a];
			o = o ? [e].concat(o) : [e];
		}
		if (i > 25) {
			let e = [R.lookAhead, i];
			o = o ? [e].concat(o) : [e];
		}
		return new W(e, t, n, r, o);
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
	return new W(s[e.topID], _.reverse(), v.reverse(), y);
}
var he = /* @__PURE__ */ new WeakMap();
function ge(e, t) {
	if (!e.isAnonymous || t instanceof K || t.type != e) return 1;
	let n = he.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof W)) {
				n = 1;
				break;
			}
			n += ge(e, r);
		}
		he.set(t, n);
	}
	return n;
}
function _e(e, t, n, r, i, a, o, s, c) {
	let l = 0;
	for (let n = r; n < i; n++) l += ge(e, t[n]);
	let u = Math.ceil(l * 1.5 / 8), d = [], f = [];
	function p(t, n, r, i, o) {
		for (let s = r; s < i;) {
			let r = s, l = n[s], m = ge(e, t[s]);
			for (s++; s < i; s++) {
				let n = ge(e, t[s]);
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
				d.push(_e(e, t, n, r, s, l, i, null, c));
			}
			f.push(l + o - a);
		}
	}
	return p(t, n, r, i, 0), (s || c)(d, f, o);
}
var ve = class {
	startParse(e, t, n) {
		return typeof e == "string" && (e = new ye(e)), n = n ? n.length ? n.map((e) => new te(e.from, e.to)) : [new te(0, 0)] : [new te(0, e.length)], this.createParse(e, t || [], n);
	}
	parse(e, t, n) {
		let r = this.startParse(e, t, n);
		for (;;) {
			let e = r.advance();
			if (e) return e;
		}
	}
}, ye = class {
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
new R({ perNode: !0 });
// ../../node_modules/@lezer/lr/dist/index.js
var be = class e {
	constructor(e, t, n, r, i, a, o, s, c, l = 0, u) {
		this.p = e, this.stack = t, this.state = n, this.reducePos = r, this.pos = i, this.score = a, this.buffer = o, this.bufferBase = s, this.curContext = c, this.lookAhead = l, this.parent = u;
	}
	toString() {
		return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
	}
	static start(t, n, r = 0) {
		let i = t.parser.context;
		return new e(t, [], n, r, r, 0, [], 0, i ? new xe(i, i.start) : null, 0, null);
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
		for (let t = new Se(this);;) {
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
			let t = new xe(this.curContext.tracker, e);
			t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
		}
	}
	setLookAhead(e) {
		return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
	}
	close() {
		this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
	}
}, xe = class {
	constructor(e, t) {
		this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
	}
}, Se = class {
	constructor(e) {
		this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
	}
	reduce(e) {
		let t = e & 65535, n = e >> 19;
		n == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (n - 1) * 3;
		let r = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
		this.state = r;
	}
}, Ce = class e {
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
function we(e, t = Uint16Array) {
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
var Te = class {
	constructor() {
		this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
	}
}, Ee = new Te(), De = class {
	constructor(e, t) {
		this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = Ee, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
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
		if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = Ee, this.pos != e) {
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
}, Oe = class {
	constructor(e, t) {
		this.data = e, this.id = t;
	}
	token(e, t) {
		let { parser: n } = t.p;
		Ae(this.data, e, t, this.id, n.data, n.tokenPrecTable);
	}
};
Oe.prototype.contextual = Oe.prototype.fallback = Oe.prototype.extend = !1;
var ke = class {
	constructor(e, t, n) {
		this.precTable = t, this.elseToken = n, this.data = typeof e == "string" ? we(e) : e;
	}
	token(e, t) {
		let n = e.pos, r = 0;
		for (;;) {
			let n = e.next < 0, i = e.resolveOffset(1, 1);
			if (Ae(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
ke.prototype.contextual = Oe.prototype.fallback = Oe.prototype.extend = !1;
function Ae(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	scan: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || Me(n, t.token.value, i, a))) {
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
function je(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function Me(e, t, n, r) {
	let i = je(n, r, t);
	return i < 0 || je(n, r, e) < i;
}
var Ne = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), Pe = null;
function Fe(e, t, n) {
	let r = e.cursor(U.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var Ie = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? Fe(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? Fe(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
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
			if (i instanceof W) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(R.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, Le = class {
	constructor(e, t) {
		this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((e) => new Te());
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
		return s && e.setLookAhead(s), !n && e.pos == this.stream.end && (n = new Te(), n.value = e.p.parser.eofTerm, n.start = n.end = e.pos, t = this.addActions(e, n.value, n.end, t)), this.mainToken = n, this.actions;
	}
	getMainToken(e) {
		if (this.mainToken) return this.mainToken;
		let t = new Te(), { pos: n, p: r } = e;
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
				if (o[s + 1] == 1) s = He(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction(He(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction(He(o, s + 1), t, n, r));
		}
		return r;
	}
}, Re = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new De(t, r), this.tokens = new Le(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [be.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new Ie(n, e.minRepeatTerm) : null;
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
			let e = r && Ue(r);
			if (e) return Ne && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw Ne && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return Ne && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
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
			if (o > -1 && n.length && (!i || (n.prop(R.contextHash) || 0) == a)) return e.useNode(n, o, t), n;
			if (n.children.length == 0 || n.positions[0] > 0) break;
			let s = n.children[0];
			if (s instanceof W && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = Ne ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return Ne && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), Ne && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), Ne && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return ze(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = Ne ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), Ne && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (Ne && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) Ne && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) Ne && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), Ne && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), ze(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), W.build({
			buffer: Ce.create(e),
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
		let t = (Pe ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || Pe.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function ze(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var Be = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, Ve = class e extends ve {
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
			typeof e == "string" && (e = R[e]);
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
		this.nodeSet = new H(t.map((t, i) => V.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = L;
		let a = we(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map(We), this.states = we(e.states, Uint32Array), this.data = we(e.stateData), this.goto = we(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new Oe(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new Re(this, e, t, n);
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
				if (n[i + 1] == 1) a = n[i = He(n, i + 2)];
				else if (n[i + 1] == 2) return He(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return He(n, i + 1);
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
				if (this.data[n + 1] == 1) n = He(this.data, n + 2);
				else break;
			}
			r = t(He(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = He(this.data, n + 2);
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
			return n.specializers[r] = We(a), a;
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
		return new Be(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function He(e, t) {
	return e[t] | e[t + 1] << 16;
}
function Ue(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function We(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var Ge = {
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
}, Ke = Ve.deserialize({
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
		get: (e) => Ge[e] || -1
	}],
	tokenPrec: 0
}), qe = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function Je(e) {
	return Ke.parse(e);
}
function Ye(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function Xe(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if (qe.has(t.name)) return t;
	return null;
}
function X(e, t) {
	return e.slice(t.from, t.to);
}
function Ze(e) {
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
function Qe(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return v(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var $e = {
	string: "\"...\"",
	bool: "true | false",
	color: S.join(" | "),
	stateColor: [...S, w].join(" | "),
	icon: b.join(" | "),
	border: E.join(" | "),
	mount: O.join(" | "),
	group: "group id"
};
function et(e, t, n) {
	let { value: r, invalid: i } = Ze(X(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function tt(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = j[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = Xe(s);
			if (!t || !c) continue;
			let l = X(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = nt(e, l, u, c, r);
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
function nt(e, t, n, r, i) {
	let a = X(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: $e[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? et(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : rt(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? it(a, r, i) : o();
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
function rt(e, t, n, r) {
	let i = e.toLowerCase();
	if (C(i)) return i;
	if (n && i === "none") return w;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : F(e, S)) ?? "",
		names: (n ? [...S, w] : S).join(", ")
	});
}
function it(e, t, n) {
	let r = e.toLowerCase();
	if (x(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: F(e, b) ?? ""
	});
}
// src/dsl/sourceMap.ts
function at(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var ot = {
	style: "solid",
	direction: "forward"
}, st = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, ct = /^\s*[A-Za-z_][A-Za-z0-9_]*\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function lt(e, t) {
	let n = [], r = 0;
	for (let i of e.split("\n")) {
		let e = r + i.length, a = i.replace(/\r$/, ""), o = st.test(a), s = o ? null : ct.exec(a), c = t.some((t) => t.code === "syntax-error" && t.from >= r && t.from <= e);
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
function ut(e) {
	let t = new dt(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = lt(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new dt(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var dt = class {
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
		let e = Je(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of Ye(e)) switch (t.name) {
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
			let e = n.to > n.from ? X(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", r = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", i = n.node.prevSibling, a = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && i?.name === "String" && e.startsWith("\"") && !this.text.slice(i.to, n.from).includes("\n") ? X(this.text, i) : void 0;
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
		let l = i.get("like");
		l !== void 0 && this.references.push({
			id: l.value,
			range: at(l.node),
			allowed: ["group"]
		});
		let u = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: at(n)
		});
		u && (this.doc.groups.push(a), l !== void 0 && this.likeChecks.push({
			group: a,
			target: l.value,
			range: at(l.node)
		}));
		let d = e.getChild("GroupBody");
		if (!d) return;
		let f = u ? r : t;
		for (let e of Ye(d)) e.name === "Group" ? this.readGroup(e, f) : e.name === "Node" && this.readNode(e, f);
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
			idRange: at(n)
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
		for (let e of n ? Ye(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = X(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: at(n),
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
			range: at(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = X(this.text, n), o = X(this.text, r), s = X(this.text, i), c = P[s] ?? ot;
		a === o && c.direction === "bidirectional" && this.report("invalid-self-arrow", "error", i, {
			arrow: s,
			suggestion: c.style === "dashed" ? "..>" : "-->"
		});
		let l = ["node", "group"];
		this.references.push({
			id: a,
			range: at(n),
			allowed: l
		}, {
			id: o,
			range: at(r),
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
		if (f !== void 0 && (u = !0, g(f.value) || (d = { body: f.value })), l) for (let e of Ye(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = Qe(X(this.text, r))) : n && (a = this.readString(n)), a === void 0 || g(a)) return;
		let o = { body: a };
		return t && (o.lang = X(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return et(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of Ye(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return tt(this.text, e, t, this.reportFn);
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
}, ft = N.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
RegExp(`(?:${ft})\\s*\\w*$`), RegExp(`${ft}|^\\s*(?:animate|static)\\b`);
// src/dsl/diagnostics.ts
var pt = {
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
}, mt = {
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
}, ht = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(pt.en);
var gt = {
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
}, _t = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function vt(e, t = "en") {
	return pt[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		return r === "suggestion" ? i ? ht[t].replace("{value}", i) : "" : r === "hint" ? (gt[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "") : _t.has(r) ? i.split(/\s*\|\s*/).map((e) => mt[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var yt = "  ", bt = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), xt = {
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
}, St = /* @__PURE__ */ new Set([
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
function Ct(e) {
	let t = Je(e), n = !1;
	if (t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n) return e;
	let r = [];
	new wt(e, r).block(t.topNode, 0);
	let i = e.includes("\r\n") ? "\r\n" : "\n";
	return r.length > 0 ? `${r.join(i)}${i}` : "";
}
var wt = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = yt.repeat(t), r = -1, i = !0;
		for (let a of Ye(e)) {
			let e = a.name === "LineComment";
			if (!e && !St.has(a.name)) continue;
			let o = Et(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${X(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + X(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = yt.repeat(t);
		if (Tt(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(xt, e.name) ? xt[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !bt.has(e.name)), o = i !== null && Ye(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of Ye(e)) if (t(r)) switch (r.name) {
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
			let t = e.getChild("AttrName"), n = Xe(e);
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
		let r = X(this.text, {
			from: e.from,
			to: n.from
		}).replace(/[^\P{White_Space}\n]*$/u, ""), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = Qe(X(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(X(this.text, e), e.from, t, Dt(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = Ot(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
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
function Tt(e) {
	for (let t of Ye(e)) if (t.name === "LineComment" || !bt.has(t.name) && Tt(t)) return !0;
	return !1;
}
function Et(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function Dt(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...Dt(n));
	return t;
}
function Ot(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function kt(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function At(e) {
	return e.filter((e) => e.parentId === void 0);
}
function jt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function Mt(e) {
	let t = jt(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function Nt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Pt = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function Ft(e, t) {
	return e <= t ? Pt(e, t) : Pt(t, e);
}
function It(e, t, n, r, i, a, o, s) {
	let c = Ft(t, n), l = e.get(c);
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
function Lt(e, t = A(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function Rt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) It(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) It(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Lt(e));
}
function zt(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e.animations) It(n, t.from, t.to, t.style, t.direction, "animate", t.label);
	for (let t of e.statics) It(n, t.from, t.to, t.style, t.direction, "static", t.label, t.color);
	return [...n.values()].map((e) => {
		let n = { ...Lt(e, t.get(e.key) ?? A(e.from, e.to)) };
		return e.staticColor !== void 0 && (n.staticColor = e.staticColor), e.staticLabel !== void 0 && (n.staticLabel = e.staticLabel), e.animateLabel !== void 0 && (n.animateLabel = e.animateLabel), n;
	});
}
function Bt(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/routerHook.ts
var Vt;
function Ht(e) {
	Vt = e;
}
function Ut() {
	return Vt;
}
var Wt;
function Gt(e) {
	Wt = e;
}
function Kt() {
	return Wt;
}
// src/scene/crossings.ts
var qt = 212;
function Jt(e, t, n) {
	return (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x);
}
function Yt(e, t, n, r) {
	return Jt(e, t, n) * Jt(e, t, r) < 0 && Jt(n, r, e) * Jt(n, r, t) < 0;
}
function Xt(e) {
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
			a.x < c && (c = a.x), a.x > l && (l = a.x), a.y < u && (u = a.y), a.y > d && (d = a.y), r += Math.hypot(a.x - n.x, a.y - n.y) / qt, a.x < n.x && (i += (n.x - a.x) / qt);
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
					Yt(n, i, t, r) && s++;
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
function Zt(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function Qt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var $t = /* @__PURE__ */ new WeakMap();
function en(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function tn(e) {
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
	for (let e of d) Zt(f, e.from, e), Zt(p, e.to, e);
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
function nn(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function rn(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function an(e, t, n) {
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
function on(e, t, n) {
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
			}), u = o.map((e) => Qt(t.descNodes.get(e) ?? [])), f = o.map((e) => m(e)), _ = [];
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
			let v = an(i.length, o.length, _), x = /* @__PURE__ */ new Map();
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
			for (let t of e.nodeSlots) Zt(i, t.icon, t);
			for (let e of r) Zt(a, e.icon.toLowerCase(), e);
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
			let a = an(n.length, r.length, i);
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
function sn(e) {
	if (!en(e)) return [];
	let t = $t.get(e);
	if (t !== void 0) return t;
	let n = tn(e), r = /* @__PURE__ */ new Map(), i = (e) => {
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
		n.groupById.has(e) && (e === t.id || nn(n.groupById, t.id, e) || nn(n.groupById, e, t.id) || (r.has(t.id) || r.set(t.id, t.id), r.has(e) || r.set(e, e), a(t.id, e), o.add(t.id), s.set(e, (s.get(e) ?? 0) + 1)));
	}
	let c = /* @__PURE__ */ new Map();
	for (let e of r.keys()) Zt(c, i(e), e);
	let l = [];
	for (let e of c.values()) {
		if (e.length < 2) continue;
		let t = e.filter((t) => !e.some((e) => e !== t && nn(n.groupById, e, t)));
		if (t.length < 2) continue;
		t.sort((e, t) => {
			let r = +!!o.has(e), i = +!!o.has(t);
			if (r !== i) return r - i;
			let a = s.get(e) ?? 0, c = s.get(t) ?? 0;
			return a === c ? (n.groupDeclIdx.get(e) ?? 0) - (n.groupDeclIdx.get(t) ?? 0) : c - a;
		});
		let [r, ...i] = t;
		i.sort((e, t) => (n.groupDeclIdx.get(e) ?? 0) - (n.groupDeclIdx.get(t) ?? 0));
		let a = [r, ...i], c = a.map((e) => rn(n.groupById, e));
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
				let t = i.members.find((t) => nn(n.groupById, t, e));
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
		let r = n.groupById.get(t.members[0])?.parentId ?? null, i = t.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === r), a = i, o = on(e, n, t.members);
		f.push({
			id: t.members[0],
			members: t.members,
			parentId: i ? r : void 0,
			isParallelSiblings: a,
			maxDepth: t.maxDepth,
			mapping: o
		});
	}
	return $t.set(e, f), f;
}
// src/layout/metrics.ts
var cn = {
	width: 176,
	height: 118
}, ln = {
	width: 54,
	height: 44
}, un = {
	x: 40,
	y: 40
}, dn = {
	width: 160,
	height: 40
};
function fn(e, t = !1) {
	return Math.ceil(d(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function pn(e, t = !1) {
	let n = Math.min(350, fn(e, t));
	return Math.ceil(n / 2) * 2;
}
function mn(e, t, n = !1) {
	let r = Math.max(40, t - 14 - (n ? 22 : 0) - 4);
	return d(e, 16) > r ? 38 : 18;
}
function hn(e, t) {
	let n = t === "screen" || t === "modal" ? ln : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function gn() {
	return Object.create(null);
}
function _n(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function vn(e) {
	let t = e[0];
	if (!t) return {
		...un,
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
var Z = cn.width, Q = cn.height, yn = 50, bn = 16, xn = 16 + cn.width / 2, Sn = 44, Cn = 32, wn = {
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
}, Tn = 0, En = 1, Dn = 2, On = 3;
function kn(e, t) {
	let r = [""], i = /* @__PURE__ */ new Map();
	for (let t of e.groups) i.has(t.id) || (i.set(t.id, r.length), r.push(t.id));
	let a = r.length;
	for (let t of e.nodes) i.has(t.id) || (i.set(t.id, r.length), r.push(t.id));
	let o = [], s = [];
	for (let t of sn(e)) {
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
		e >= a || (u[e] = 1, f[e] = t.parentId === void 0 ? 0 : i.get(t.parentId) ?? 0, g[e] = t.label, _[e] = t.icon === void 0 ? 0 : 1, v[e] = pn(t.label, t.icon !== void 0), y[e] = fn(t.label, t.icon !== void 0) - 12);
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
		let a = Math.ceil(Math.min(188, d(e.label, n)) + 32 - (Z - 44)), o = t < r ? t * l + r : r * l + t;
		a > (F.get(o) ?? 0) && F.set(o, a);
	}
	let I = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Set();
	for (let e of O) I.add(e.u < e.v ? e.u * l + e.v : e.v * l + e.u), (u[e.u] || u[e.v]) && e.cu !== e.lca && e.cv !== e.lca && L.add(e.cu < e.cv ? e.cu * l + e.cv : e.cv * l + e.cu);
	let ee = new Float64Array(l);
	for (let t of Bt(e)) {
		let e = i.get(t);
		e !== void 0 && (ee[e] = 30);
	}
	let te = Array(l).fill(""), R = new Int32Array(l);
	{
		let e = (t) => {
			if (!u[t]) {
				te[t] = `n:${b[t]}${m[t] ? ":m" : ""}`, R[t] = 1;
				return;
			}
			let n = [];
			for (let r of h[t]) e(r), n.push(te[r]), R[t] = R[t] + R[r];
			te[t] = `g(${n.sort().join(",")})`;
		};
		e(0);
	}
	let z = /* @__PURE__ */ new Map(), B = new Uint8Array(l), V = [], H = new Uint8Array(l);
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
				}), z.set(e, a), B[n] = 1, H[e] = 1, H[n] = 1;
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
		let e = (e, t) => te[e] < te[t] ? -1 : te[e] > te[t] ? 1 : e - t, t = (n, r, i) => {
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
			let r = h[e].filter((e) => u[e] && R[e] >= 2 && !B[e] && !H[e] && !p[e]), i = /* @__PURE__ */ new Map();
			for (let e of r) {
				let t = i.get(te[e]) ?? [];
				t.push(e), i.set(te[e], t);
			}
			for (let e of i.values()) {
				if (e.length < 2) continue;
				e.sort((e, t) => N[e] - N[t] || e - t);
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
	let ne = Array.from({ length: l }, () => []), re = Array.from({ length: l }, () => []), U = Array.from({ length: l }, () => []), W = new Int32Array(l), G = new Uint8Array(l), K = new Int32Array(l);
	for (let e = 0; e < O.length; e++) {
		let t = O[e];
		if (!u[t.u] && !u[t.v] && t.cu !== t.lca && t.cv !== t.lca) for (let n = t.lca; n >= 0; n = f[n]) ne[n].push(e);
		let n = e + 1, r = 0;
		for (let e = f[t.u]; e >= 0; e = f[e]) W[e] === n ? G[e] = G[e] | 1 : (W[e] = n, G[e] = 1, K[r++] = e);
		for (let e = f[t.v]; e >= 0; e = f[e]) W[e] === n ? G[e] = G[e] | 2 : (W[e] = n, G[e] = 2, K[r++] = e);
		let i = (u[t.u] ? 4 : 0) | (u[t.v] ? 8 : 0) | (t.cu !== t.lca && t.cv !== t.lca ? 16 : 0);
		for (let t = 0; t < r; t++) {
			let n = K[t];
			re[n].push(e), U[n].push(G[n] | i);
		}
	}
	let ie = ne.map((e) => Int32Array.from(e)), ae = re.map((e) => Int32Array.from(e)), oe = U.map((e) => Uint8Array.from(e)), se = O.length, ce = new Int32Array(se), q = new Int32Array(se), J = new Int32Array(se), Y = new Int32Array(se), le = new Int32Array(se), ue = new Uint8Array(se), de = new Uint8Array(se), fe = new Float64Array(se);
	for (let e = 0; e < se; e++) {
		let t = O[e];
		ce[e] = t.u, q[e] = t.v, J[e] = t.cu, Y[e] = t.cv, le[e] = t.lca, ue[e] = t.kind, de[e] = +!!t.main, fe[e] = t.w;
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
		loop: ee,
		connected: P,
		dag: w,
		titleEnd: y,
		followers: z,
		isFollower: B,
		twinPairs: V,
		phantom: p,
		labelNeed: F,
		mounted: m,
		linked: I,
		boxLinked: L,
		closing: D,
		rulesEdges: ie,
		subtreeEdges: ae,
		subtreeEdgeMask: oe,
		eU: ce,
		eV: q,
		eCu: J,
		eCv: Y,
		eLca: le,
		eKind: ue,
		eMain: de,
		eW: fe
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
		this.fastX = Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowX) && Number.isInteger(t.gapPeerX) && i >= 0 && Z + i >= a;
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
		let l = e === 0 ? 0 : bn, u = this.xW, d = this.vStart, f = this.vEnd, p = 2 * e, m = p + 1;
		if (c === 0) {
			let t = e === 0 ? 0 : dn.width + 2 * bn;
			u[e] = t, d[p] = 0, t > 0 ? (this.ensureXCap(e, 1), this.xEdgeH[e][0] = m, this.xEdgeL[e][0] = t, f[p] = 1) : f[p] = 0, a[e] = 0;
			return;
		}
		this.ensureXCap(e, (c * (c - 1) >> 1) + 2 * c);
		let h = this.xEdgeH[e], g = this.xEdgeL[e], _ = 0, v = this.xRel, y = this.xHasIn;
		for (let e = 0; e < c; e++) v[o[e]] = l, y[e] = 0;
		let b = this.pm, x = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX, S = this.prm.gapBox, C = this.prm.gapLinked, w = t.boxLinked, T = t.n, E = 0;
		for (let e = 0; e < c; e++) {
			let t = o[e], n = i[t] !== 0, r = v[t] + (n ? u[t] : Z), a = r + l;
			a > E && (E = a);
			let s = n ? 2 * t + 1 : 2 * t, p = _;
			d[s] = p;
			let D = b[t], O = 2147483647;
			for (let a = e + 1; a < c; a++) {
				let e = o[a], s = b[e];
				if (D >= s || s > O) continue;
				O = s, y[a] = 1;
				let c = n || i[e] ? w.has(t < e ? t * T + e : e * T + t) ? C : S : x;
				h[_] = 2 * e, g[_] = n ? c : Z + c, _++;
				let l = r + c;
				l > v[e] && (v[e] = l);
			}
			_ === p && (h[_] = m, g[_] = n ? l : Z + l, _++), f[s] = _;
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
		let P = this.xEdgeH, F = this.xEdgeL, I = this.vOwner, L = this.vStart, ee = this.vEnd, te = 2 * e + 1, R = this.rxMark, z = this.rxSt, B = this.rxInSt, V = this.rxExtraHead, H = this.rxExtraMark, ne = this.rxExtraTo, re = this.rxExtraNext, U = ++this.rxExtraStamp, W = 0, G = this.rxReachStamp, K = this.rxRaiseStamp;
		for (let e = 0; e < j; e++) {
			let t = k[e], n = 2 * d[t], r = 2 * f[t], i = o[n], a = o[r];
			if (a <= i) {
				G++;
				let e = 0;
				z[e++] = r, R[r] = G;
				let t = !1;
				for (; e > 0;) {
					let r = z[--e];
					if (r !== te) {
						let a = L[r], s = ee[r];
						if (a < s) {
							let c = P[I[r]];
							for (let r = a; r < s; r++) {
								let a = c[r];
								if (a === n) {
									t = !0;
									break;
								}
								R[a] !== G && (R[a] = G, o[a] <= i && (z[e++] = a));
							}
							if (t) break;
						}
					}
					if (H[r] === U) {
						for (let a = V[r]; a !== -1; a = re[a]) {
							let r = ne[a];
							if (r === n) {
								t = !0;
								break;
							}
							R[r] !== G && (R[r] = G, o[r] <= i && (z[e++] = r));
						}
						if (t) break;
					}
				}
				if (t) continue;
			}
			let s = W++;
			if (ne[s] = r, re[s] = H[n] === U ? V[n] : -1, H[n] = U, V[n] = s, a < i) {
				o[r] = i, K++;
				let e = 0;
				for (z[e++] = r, B[r] = K; e > 0;) {
					let t = z[--e];
					B[t] = 0;
					let n = o[t];
					if (t !== te) {
						let r = L[t], i = ee[t];
						if (r < i) {
							let a = I[t], s = P[a], c = F[a];
							for (let t = r; t < i; t++) {
								let r = s[t], i = n + c[t];
								o[r] < i && (o[r] = i, B[r] !== K && (B[r] = K, z[e++] = r));
							}
						}
					}
					if (H[t] === U) for (let r = V[t]; r !== -1; r = re[r]) {
						let t = ne[r];
						o[t] < n && (o[t] = n, B[t] !== K && (B[t] = K, z[e++] = t));
					}
				}
			}
		}
		return this.rxReachStamp = G, this.rxRaiseStamp = K, o;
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
		let l = e === 0 ? 0 : bn, u = e === 0 ? 0 : 18, d = this.yH;
		if (c === 0) {
			d[e] = e === 0 ? 0 : u + 2 * bn + dn.height, a[e] = 0;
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
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? Tn : En : this.pm[t] < this.pm[e] ? Dn : On;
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
			let e = n === 0 ? 0 : bn, r = [];
			for (let e of t.kids[n]) this.active[e] && r.push(e);
			let a = n === 0 ? 0 : Math.max(this.withLabels ? t.minW[n] : 0, r.length === 0 ? dn.width + 2 * bn : 0), o = this.withLabels && this.hasPin(n, 0) ? xn : 0, s = this.withLabels && this.hasPin(n, 1) ? xn : 0;
			i(2 * n, 2 * n + 1, a > 0 ? a + o + s : 0, 0, 1);
			for (let a of r) {
				i(2 * n, 2 * a, e, 1), t.isGroup[a] ? i(2 * a + 1, 2 * n + 1, e) : i(2 * a, 2 * n + 1, Z + e);
				let r = this.pinSide[a];
				if (this.withLabels && r >= 2) {
					let c = r === 2 ? t.titleEnd[n] + Cn - Sn : 0, l = o + Math.max(Sn, Sn + c) - Z / 2;
					l > e && i(2 * n, 2 * a, l);
					let u = s + Sn + Z / 2;
					u > Z + e && i(2 * a, 2 * n + 1, u);
				}
			}
			for (let e = 0; e < r.length; e++) for (let a = e + 1; a < r.length; a++) {
				let o = r[e], s = r[a], c = this.rel(o, s);
				c === Tn ? t.isGroup[o] ? i(2 * o + 1, 2 * s, this.gapX(n, o, s)) : i(2 * o, 2 * s, Z + this.gapX(n, o, s)) : c === Dn && (t.isGroup[s] ? i(2 * s + 1, 2 * o, this.gapX(n, o, s)) : i(2 * s, 2 * o, Z + this.gapX(n, o, s)));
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
			let e = i === 0 ? 0 : bn, a = i === 0 ? 0 : this.withLabels ? mn(r.labels[i], n[i] - t[i], r.hasIcon[i] === 1) : 18, s = [];
			for (let e of r.kids[i]) this.active[e] && s.push(e);
			let c = i === 0 ? 0 : s.length === 0 ? a + 2 * bn + dn.height : 0;
			o(2 * i, 2 * i + 1, c, 0, 1);
			for (let t of s) o(2 * i, 2 * t, e + a + r.loop[t], 1), r.isGroup[t] ? o(2 * t + 1, 2 * i + 1, e) : o(2 * t, 2 * i + 1, Q + e);
			for (let e = 0; e < s.length; e++) for (let t = e + 1; t < s.length; t++) {
				let n = s[e], a = s[t], c = this.rel(n, a);
				if (c === En) {
					let e = this.gapY(i, n, a) + r.loop[a];
					r.isGroup[n] ? o(2 * n + 1, 2 * a, e) : o(2 * n, 2 * a, Q + e);
				} else if (c === On) {
					let e = this.gapY(i, n, a) + r.loop[n];
					r.isGroup[a] ? o(2 * a + 1, 2 * n, e) : o(2 * a, 2 * n, Q + e);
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
			if (i !== En && i !== On) continue;
			if (this.withLabels) {
				let e = i === En ? n.v : n.u, t = i === En ? n.cv : n.cu;
				for (let n = t === e ? 0 : r.parent[e]; n > 0; n = r.parent[n]) {
					let i = r.titleEnd[n] + 10 - Z / 2 + (this.hasPin(n, 0) ? xn : 0);
					if (i > bn) {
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
			if (n !== En && n !== On) continue;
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
				r[t] ? (a[t] = n, o[t] = d[2 * t + 1]) : (!f && a[t] !== n && (f = !0), a[t] = n, o[t] = n + Z);
			}
			let p = !t;
			if (t) {
				if (r[e]) {
					this.yDirty[e] && this.updateY(e);
					let t = this.yH, i = this.yRel, a = n.parent;
					s[e] = 0, c[e] = t[e];
					for (let e = 1; e < l; e++) {
						let n = u[e], o = s[a[n]] + i[n];
						r[n] ? (s[n] = o, c[n] = o + t[n]) : (!p && s[n] !== o && (p = !0), s[n] = o, c[n] = o + Q);
					}
				} else s[e] = 0, c[e] = Q;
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
							let e = u + yn, n = e - Q + 8, i = e - 8;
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
							let e = c + Z / 2, n = e - Z + 40, a = e - 40;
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
					s[n] = l, r[n] ? c[n] = l + t[n] : (c[n] = l + Q, i[n] || (m[h++] = n, _[n] = g));
				}
			} else s[e] = 0, c[e] = Q, i[e] || (m[h++] = e, _[e] = g);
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
		for (let e of p) a[e] = m[2 * e] - h, o[e] = r[e] ? m[2 * e + 1] - h : m[2 * e] - h + Z;
		if (!this.withLabels && this.intGapY) {
			if (this.lean = !1, r[e]) {
				this.yDirty[e] && this.updateY(e);
				let t = this.yH, a = this.yRel, o = n.parent;
				s[e] = 0, c[e] = t[e];
				for (let e = 1; e < p.length; e++) {
					let n = p[e], m = s[o[n]] + a[n];
					s[n] = m, r[n] ? c[n] = m + t[n] : (c[n] = m + Q, i[n] || (l[u++] = n, f[n] = d));
				}
			} else s[e] = 0, c[e] = Q, i[e] || (l[u++] = e, f[e] = d);
		} else {
			let t = this.consY(p, a, o);
			this.lean = !1;
			let n = this.longest(t), m = n[2 * e];
			for (let e of p) s[e] = n[2 * e] - m, c[e] = r[e] ? n[2 * e + 1] - m : n[2 * e] - m + Q, !r[e] && !i[e] && (l[u++] = e, f[e] = d);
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
				let t = r + yn, n = t - Q + 8, i = t - 8;
				for (; _ < e && l[_] <= n;) _++;
				for (; v < e && l[v] < i;) v++;
			}
			p[n] = _, m[n] = v;
			let i = s[t], a = d[t];
			if (a !== S) {
				S = a;
				let t = a + Z / 2, n = t - Z + 40, r = t - 40;
				for (; y < e && d[y] <= n;) y++;
				for (; b < e && d[b] < r;) b++;
			}
			h[i] = y, g[i] = b;
		}
	}
	cost(e, t) {
		let n = this.m, r = this.prm, i = Z + r.gapFlowX, a = Q + r.gapFlowY, o = t ? this.Gx[e] : 0, s = t ? this.Gy[e] : 0, c = 0, l = this.segAy, u = this.segBy, d = this.minxBuf, f = this.segMaxX, p = l.length, m = 0, h = this.touchedBuf, g = 0, _ = this.axisBuf, v = n.eU, y = n.eV, b = n.eCu, x = n.eCv, S = n.eKind, C = n.eMain, w = n.eW, T = n.subtreeEdges[e], E = n.subtreeEdgeMask[e], D = n.isGroup, O = this.gx, k = this.gr, A = this.gy, j = this.gb, M = this.memb, N = this.membId, P = this.pp, F = this.pm, I = this.pinSide, L = r.mountTurn, ee = L > 0 && this.hasAnyPin, te = this.sweepTurnMark, R = this.sweepStamp, z = this.curHasSweepTurn, B = !t && this.lastCostValid && this.lastCostS === e && !z, V = !t && this.fastX && this.intGapY && this.noPhantomEdges, H = this.lastHit, ne = r.useShared, re = this.sharedLine, U = r.mu, W = r.block, G = r.main, K = r.sweepLen, ie = r.staticDir, ae = r.leftFix, oe = r.leftPer, se = r.upFix, ce = r.upPer;
		for (let n = 0; n < T.length; n++) {
			let D = T[n], q = E[n], J = v[D], Y = y[D];
			if (q === 19) {
				if (M[J] !== N || M[Y] !== N) continue;
				let e = S[D], t = b[D], r = x[D], v = -1, y = !1;
				if (ee) {
					let e = I[J], n = I[Y];
					if (e >= 0 || n >= 0) {
						v = P[t] < P[r] ? F[t] < F[r] ? Tn : En : F[r] < F[t] ? Dn : On;
						let i = v === Tn ? 0 : v === Dn ? 1 : v === En ? 2 : 3;
						if (e >= 0 && t !== J) {
							let t = i ^ 1;
							c += e === t ? 0 : (e ^ 1) === t ? 4 * L : L;
						}
						n >= 0 && r !== Y && (c += n === i ? 0 : (n ^ 1) === i ? 4 * L : L);
					}
				}
				if (e !== 1 && (v < 0 && (v = P[t] < P[r] ? F[t] < F[r] ? Tn : En : F[r] < F[t] ? Dn : On), y = v === On, e === 0)) {
					let e = +(v === En || v === On), n = 4 * t;
					_[n] === 0 && _[n + 1] === 0 && _[n + 2] === 0 && _[n + 3] === 0 && (h[g++] = t), _[n + 2 + e] = 1;
					let i = 4 * r;
					_[i] === 0 && _[i + 1] === 0 && _[i + 2] === 0 && _[i + 3] === 0 && (h[g++] = r), _[i + e] = 1, C[D] && v === En && (c += G);
				}
				let T = o + O[J] + Z / 2, E = s + A[J] + yn, k = o + O[Y] + Z / 2, j = s + A[Y] + yn, q = k - T, le = j - E, ue = z && te[D] === R;
				if (c += w[D] * ((ue ? K : 1) * Math.abs(q) / i + U * Math.abs(le) / a), !ue) {
					let e;
					B ? e = H[n] : (e = V ? this.blockedFast(J, Y, T, E, k, j) : this.blocked(J, Y, T - o, E - s, k - o, j - s), H[n] = e), e > 0 && (c += W * (1 + .25 * (e - 1))), !B && m < p && (T <= k ? (d[m] = T, l[m] = E, f[m] = k, u[m] = j) : (d[m] = k, l[m] = j, f[m] = T, u[m] = E), m++);
				}
				if (e !== 1 && !(ne > 0 && re[D] === ne)) {
					let t = e === 0 ? 1 : ie;
					q < -8 && !ue && (c += t * (ae + oe * -q / i)), y && (c += t * (se + ce * Math.abs(le) / a));
				}
				continue;
			}
			let le = !!(q & 1), ue = !!(q & 2);
			if (le && M[J] !== N || ue && M[Y] !== N) continue;
			let de = S[D], fe, pe, me, he, ge = !1;
			if ((q & 19) == 19) {
				let e = b[D], t = x[D], n = -1;
				if (ee) {
					let r = I[J], i = I[Y];
					if (r >= 0 || i >= 0) {
						n = P[e] < P[t] ? F[e] < F[t] ? Tn : En : F[t] < F[e] ? Dn : On;
						let a = n === Tn ? 0 : n === Dn ? 1 : n === En ? 2 : 3;
						if (r >= 0 && e !== J) {
							let e = a ^ 1;
							c += r === e ? 0 : (r ^ 1) === e ? 4 * L : L;
						}
						i >= 0 && t !== Y && (c += i === a ? 0 : (i ^ 1) === a ? 4 * L : L);
					}
				}
				if (de !== 1 && (n < 0 && (n = P[e] < P[t] ? F[e] < F[t] ? Tn : En : F[t] < F[e] ? Dn : On), ge = n === On, de === 0)) {
					let r = +(n === En || n === On), i = 4 * e;
					_[i] === 0 && _[i + 1] === 0 && _[i + 2] === 0 && _[i + 3] === 0 && (h[g++] = e), _[i + 2 + r] = 1;
					let a = 4 * t;
					_[a] === 0 && _[a + 1] === 0 && _[a + 2] === 0 && _[a + 3] === 0 && (h[g++] = t), _[a + r] = 1, C[D] && n === En && (c += G);
				}
			}
			let _e = !!(q & 4), ve = !!(q & 8);
			if (le) fe = o + (_e ? (O[J] + k[J]) / 2 : O[J] + Z / 2), pe = s + (_e ? (A[J] + j[J]) / 2 : A[J] + yn);
			else if (t) fe = _e ? (this.Gx[J] + this.Gr[J]) / 2 : this.Gx[J] + Z / 2, pe = _e ? (this.Gy[J] + this.Gb[J]) / 2 : this.Gy[J] + yn;
			else {
				de === 0 && !ve && (c += r.hint * w[D] * (O[Y] / i));
				continue;
			}
			if (ue) me = o + (ve ? (O[Y] + k[Y]) / 2 : O[Y] + Z / 2), he = s + (ve ? (A[Y] + j[Y]) / 2 : A[Y] + yn);
			else if (t) me = ve ? (this.Gx[Y] + this.Gr[Y]) / 2 : this.Gx[Y] + Z / 2, he = ve ? (this.Gy[Y] + this.Gb[Y]) / 2 : this.Gy[Y] + yn;
			else {
				de === 0 && !_e && (c += r.hint * w[D] * ((k[e] - O[J] - Z) / i));
				continue;
			}
			let ye = me - fe, be = he - pe, xe = z && te[D] === R;
			if (c += w[D] * ((xe ? K : 1) * Math.abs(ye) / i + U * Math.abs(be) / a), le && ue && !xe && !_e && !ve) {
				let e;
				B ? e = H[n] : (e = V ? this.blockedFast(J, Y, fe, pe, me, he) : this.blocked(J, Y, fe - o, pe - s, me - o, he - s), H[n] = e), e > 0 && (c += W * (1 + .25 * (e - 1))), !B && m < p && (fe <= me ? (d[m] = fe, l[m] = pe, f[m] = me, u[m] = he) : (d[m] = me, l[m] = he, f[m] = fe, u[m] = pe), m++);
			}
			let Se = ne > 0 && re[D] === ne;
			if (de !== 1 && !Se && !_e && !ve) {
				let e = de === 0 ? 1 : ie;
				ye < -8 && !xe && (c += e * (ae + oe * -ye / i)), ge && (c += e * (se + ce * Math.abs(be) / a));
			}
		}
		for (let e = 0; e < g; e++) {
			let t = 4 * h[e], n = _[t], i = _[t + 1], a = _[t + 2], o = _[t + 3];
			c += r.mix * (n * o + i * a + a * o + n * i), _[t] = 0, _[t + 1] = 0, _[t + 2] = 0, _[t + 3] = 0;
		}
		if (B) r.cross > 0 && this.lastCrossings > 0 && (c += r.cross * this.lastCrossings);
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
			this.has(e) && this.has(t) && (this.rel(e, t) === En ? r.likeStack > 0 && (c += Math.abs(this.gx[e] - this.gx[t]) / i) : c += r.likeStack);
		}
		let q = r.useShared > 0 ? this.sharedBoxes[r.useShared - 1] : void 0;
		if (q && this.has(q.box)) {
			let e = !1;
			for (let t of q.users) {
				if (e || !this.has(t)) continue;
				let n = this.rel(t, q.box);
				if (n === En || n === Tn) for (let r of q.users) r !== t && this.has(r) && this.rel(q.box, r) === n && (e = !0);
			}
			e || (c += r.shared);
		}
		if (r.usePeers > 0) for (let [e, t] of this.copies) this.has(e) && this.has(t) && this.rel(e, t) !== En && (c += r.peerCost);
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
		return !t && this.lastSolveFast && !z ? (this.lastCostValid = !0, this.lastCostS = e) : this.lastCostValid = !1, c;
	}
	blockedFast(e, t, n, r, i, a) {
		let o = a - r;
		if (Math.abs(o) <= 8) {
			let t = this.nodeYLo[e], r = this.nodeYHi[e];
			if (r - t <= 2) return 0;
			let a = Math.min(n, i) - (Z - 40), o = Math.max(n, i) - 40, s = this.byYLeft, c = -2;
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
		let c = yn - Q + 8, l = o > c && o < 42 ? 2 : 1, u = -o > c && -o < 42 ? 2 : 1, d = s < Z / 2 - 40 ? 2 : 1, f = Math.min(n, i) - (Z - 40), p = Math.max(n, i) - 40, m = Math.min(r, a) - (Q - 8), h = Math.max(r, a) - 8, g = this.byYLeft, _ = this.byXTop, v = this.nodeYLo, y = this.nodeYHi, b = this.nodeXLo, x = this.nodeXHi, S = 0, C = v[e], w = y[e];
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
		let a = this.byYTop, o = this.byYLeft, s = this.byYId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Q + 8, f = n - 8, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 40 || l >= r + (Z - 40)) continue;
			let i = s[n];
			i !== e && i !== t && h++;
		}
		return h;
	}
	hitV(e, t, n, r, i) {
		let a = this.byXLeft, o = this.byXTop, s = this.byXId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Z + 40, f = n - 40, p = 0, m = c;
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
		let i = (e) => n === 0 ? t.isGroup[e] ? (this.gy[e] + this.gb[e]) / 2 : this.gy[e] + yn : t.isGroup[e] ? (this.gx[e] + this.gr[e]) / 2 : this.gx[e] + Z / 2, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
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
		if (s.every((e) => e.length === 1) && s.length * (Z + this.prm.gapFlowX) + 2 * bn > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && s.every((e) => e.length === 1)) {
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
				if ((e === En || e === On) !== a) for (let [e, n] of t.nodes) p(m, 2 * e, 0, 60), p(m, 2 * n, 0, 60), m++;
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
			for (let t of n) l[t] = c[2 * t], u[t] = e.isGroup[t] ? c[2 * t + 1] : c[2 * t] + Z;
			let g = this.consY(n, l, u), _ = a(g, !0, o, s);
			if (!_) return !1;
			for (let t of n) d[t] = l[t], f[t] = u[t], p[t] = _[2 * t], m[t] = e.isGroup[t] ? _[2 * t + 1] : _[2 * t] + Q;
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
				let r = s.slice(), i = c.slice(), a = l.slice(), o = u.slice(), h = t.siblings ? this.rel(t.a, t.b) : Tn, g = h === En || h === On;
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
				d[e] = t + Z / 2;
			}
			let i = n(1);
			if (i.length > 0) {
				let t = Math.max(...i.map((e) => d[e]));
				for (let e of i) d[e] = t;
				f[e] = t + Z / 2;
			}
			let a = n(2);
			if (a.length > 0) {
				let t = Math.min(...a.map((e) => p[e]));
				for (let e of a) p[e] = t;
				p[e] = t + yn;
			}
			let o = n(3);
			if (o.length > 0) {
				let t = Math.max(...o.map((e) => p[e]));
				for (let e of o) p[e] = t;
				m[e] = t + yn;
			}
		}
		let x = gn(), S = gn();
		for (let t of n) {
			if (t === 0 || e.phantom[t]) continue;
			let n = e.ids[t];
			e.isGroup[t] ? S[n] = {
				x: un.x + d[t],
				y: un.y + p[t],
				width: f[t] - d[t],
				height: m[t] - p[t]
			} : x[n] = {
				x: un.x + d[t],
				y: un.y + p[t],
				width: Z,
				height: Q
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
	let t = kn(e, wn);
	return t.closing.map(({ u: e, v: n, way: r }) => ({
		from: t.ids[e],
		to: t.ids[n],
		loop: r.map((e) => t.ids[e])
	}));
}
function Bn(e, t, n, r) {
	let i = e.lines, a = t.lines, o = a.railLen > 0 ? 1 - i.railLen / a.railLen : 0, s = n > 0 && o > 0 ? Math.floor(o / n + 1e-9) : 0;
	if (i.crossings > a.crossings || i.railBends > a.railBends + s || i.crossings + i.sharedCrossings > (a.crossings + a.sharedCrossings) * (1 + r / 10) || i.railLen > a.railLen * 1.01) return !1;
	let c = a.flowAgainst ?? 0, l = Z + wn.gapFlowX;
	return (i.flowAgainst ?? 0) > c + Math.max(l, r * c) || e.over > t.over * (1 + Math.max(.05, r)) ? !1 : i.crossings < a.crossings || i.railBends < a.railBends || i.railLen < a.railLen * .99;
}
function Vn(e, t, n, r, i, a) {
	let o = [], s = r(n), c = a ?? kn(e, t), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
	for (let e of c.twinPairs) for (let [t, n] of e.nodes) {
		let e = c.ids[t], r = c.ids[n];
		l.set(e, [...l.get(e) ?? [], r]), u.add(r);
	}
	let d = Rt(e), f = /* @__PURE__ */ new Map();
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
		...wn,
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
	}, s = (e, t) => (n && Object.assign(n, t), e), c = r.peerCost > 0 && r.usePeers <= 0 || r.shared > 0 && r.useShared <= 0 || r.likeLate > 0 || r.polish > 0 ? Ut() : void 0, l = {}, u = [], d = o(r, l, c ? u : void 0), f = /* @__PURE__ */ new Set([JSON.stringify(d)]), p = u.filter((e) => {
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
		let n = Kt();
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
		nodes: gn(),
		groups: gn()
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
		let i = t === Infinity, a = i ? un.x : t, o = i ? un.y : r + 44, s = i ? 1800 : Math.max(1800, n - t), c = a, l = o;
		for (let t of g) {
			let n = 0, r = 0;
			for (let e of [...Object.values(t.nodes), ...Object.values(t.groups)]) n = Math.max(n, e.x + e.width - un.x), r = Math.max(r, e.y + e.height - un.y);
			c > a && c + n > a + s && (c = a, o = l + 44, l = o);
			let i = c - un.x, u = o - un.y;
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
	for (let t of Rt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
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
});
function Ir(e) {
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
function Lr(e, t, n, r) {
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
		xs: Ir(i),
		ys: Ir(a)
	};
}
function Rr(e, t, n) {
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
function zr(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function Br(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
function Vr(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, zr(a, t.x) - 1);
	for (let f = Math.max(0, zr(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = p > t.y && !(i?.ys.has(p) ?? !1), h = m && (r?.ys.has(p) ?? !1), g = f < c - 1 && o[f + 1] > t.y;
		for (let o = d; o < s; o++) {
			let c = a[o];
			if (c >= l) break;
			let u = f * s + o;
			m && o < s - 1 && a[o + 1] > t.x && Br(e.level, u, n, h), g && c > t.x && !(i?.xs.has(c) ?? !1) && Br(e.upright, u, n, r?.xs.has(c) ?? !1);
		}
	}
}
function Hr(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let s of o) {
		let o = t[s].rect, c = o.x + o.width, l = o.y + o.height, u = Math.max(0, zr(n, o.x) - 1);
		for (; u < i - 1 && (n[u] + n[u + 1]) / 2 <= o.x;) u++;
		let d = u;
		for (; d < i - 1 && (n[d] + n[d + 1]) / 2 < c;) d++;
		let f = zr(n, o.x), p = f;
		for (; p < i && n[p] < c;) p++;
		for (let t = Math.max(0, zr(r, o.y) - 1); t < a; t++) {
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
function Ur(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, zr(n, o.x) - 1);
		for (let s = zr(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function Wr(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, zr(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, zr(t, p - jr - 1)); r < u; r++) {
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
var Gr = (e) => ({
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
}), Kr = { current: void 0 }, qr = -1, Jr = 0, Yr, Xr = [], Zr = [], Qr = [];
function $r(e, t) {
	for (let n of t) e[n] = void 0;
	t.length = 0;
}
function ei(e, t, n, r) {
	let i = e.block.subarray(0, t), a = e.door.subarray(0, t), o = e.zone.subarray(0, t), s = e.use.subarray(0, t), c = e.nearUse.subarray(0, t), l = e.badge.subarray(0, t), u = e.border.subarray(0, t), d = e.unrelCrowdDirty.subarray(0, t);
	return n && (i.fill(-1), a.fill(0), o.fill(-1), s.fill(0), c.fill(0), l.fill(0), u.fill(0), d.fill(0), $r(e.routes, r)), {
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
function ti(e) {
	return {
		level: Gr(e),
		upright: Gr(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function ni(e, t) {
	if (!t) return ti(e);
	let n = Kr.current, r = !0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			...ti(t)
		}, Kr.current = n, qr = -1, Jr = 0, Xr.length = Zr.length = Qr.length = 0, r = !1;
	}
	let i = n.vertexUse.subarray(0, e), a = n.vertexDirs.subarray(0, e), o = n.vertexStraightH.subarray(0, e), s = n.vertexStraightV.subarray(0, e);
	return r && (i.fill(0), a.fill(0), o.fill(0), s.fill(0), $r(n.vertexRoutes, Qr)), {
		level: ei(n.level, e, r, Xr),
		upright: ei(n.upright, e, r, Zr),
		vertexUse: i,
		vertexDirs: a,
		vertexStraightH: o,
		vertexStraightV: s,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function ri(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 7 && (t[n] = 1);
	return t;
}
function ii(e, t, n, r, i = !1) {
	let a = Rr(e, r, n), { xs: o, ys: s } = Lr(e, t, n, a), c = o.length * s.length, l = ri(s), u = ri(o), d = ni(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
	if (!i || qr !== m || Jr < c) {
		for (let e = 0; e < h; e++) {
			let t = e * m;
			for (let n = 0; n < m; n++) f[t + n] = n, p[t + n] = e;
		}
		i && (qr = m, Jr = c);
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
	i && (Yr = g);
	let _ = {
		xs: /* @__PURE__ */ new Set(),
		ys: /* @__PURE__ */ new Set()
	};
	e.forEach((e, t) => {
		e.groupBorder || (_.xs.add(e.station.x + e.station.width / 2), _.ys.add(e.station.y + e.station.height / 2), Vr(g, e.area, t, g.ports[t]), e.labelArea && Vr(g, e.labelArea, t, g.ports[t]));
	});
	for (let e of n) Vr(g, e, -2), Vr(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	Hr(g, t), Ur(g, e), Wr(g, t);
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
var ai = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, oi = (e, t, n) => e << 4 | t << 2 | n, si = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function ci(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = si(r, n) - si(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(si(a, u) - si(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function li(e, t, n, r) {
	return t !== (e + 2 & 3) && r !== (n + 2 & 3) && !(e === n && t === r || e === r && t === n);
}
function ui(e, t, n, r, i, a, o) {
	let s = r;
	return ci(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + ai(n[s - 1], n[s], i) : -1));
}
function di(e, t, n) {
	n > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
}
function fi(e, t, n, r, i) {
	i > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), di(e, t, i);
	let a = n ? r.pToY[t] : r.pToX[t], o = n ? r.W : 1, s = n ? r.nearRow : r.nearCol;
	a > 0 && s[a - 1] === 1 && di(e, t - o, i), s[a] === 1 && di(e, t + o, i);
}
function pi(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c } = e, l = e === Yr, u = 0;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (fi(h, g, m, e, 1), n >= 0) {
			let e = h.routes[g];
			e ? e.push(n) : (h.routes[g] = [n], l && (m ? Xr : Zr).push(g));
			let t = ai(f, p, r);
			if (d > 0) {
				let e = oi(n, u, t), r = c[f];
				if (r ? r.push(e) : (c[f] = [e], l && Qr.push(f)), i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (u + 2 & 3) | 1 << t, u === t) {
					let e = u & 1 ? s : o;
					e[f] = Math.min(255, e[f] + 1);
				}
			}
			u = t;
		}
	}
}
function mi(e, t, n) {
	let { vertexUse: r, vertexDirs: i, vertexStraightH: a, vertexStraightV: o, vertexRoutes: s } = e;
	for (let c = 0; c + 1 < t.length; c++) {
		let l = t[c], u = t[c + 1], d = Math.abs(l - u) === 1, f = d ? e.level : e.upright, p = Math.min(l, u), m = f.routes[p];
		if (m) {
			let e = m.indexOf(n);
			e !== -1 && m.splice(e, 1), m.length === 0 && (f.routes[p] = void 0);
		}
		if (fi(f, p, d, e, -1), c > 0) {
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
var hi = [
	40,
	52,
	115
], gi = new Int32Array([
	0,
	0,
	0,
	0,
	hi[0],
	hi[1],
	hi[2],
	hi[2],
	hi[0] + hi[1],
	hi[1] + hi[2],
	hi[2] * 2,
	hi[2] * 2
]), _i = 4, vi = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], yi = 6, bi = 1, xi = 160, Si = 1, Ci = .25, wi = .75, Ti = 30, Ei = 40, Di = 55, Oi = 18, ki = 180, Ai = 2, ji = [
	1,
	0,
	-1,
	0
], Mi = [
	0,
	1,
	0,
	-1
], Ni = 0, Pi = 1, Fi = 2, Ii = 3, Li = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) Li[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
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
}, Ri = {
	cost: /* @__PURE__ */ new Float64Array(32768),
	state: /* @__PURE__ */ new Int32Array(32768)
};
function zi(e, t, n, r, i) {
	e > $.states && ($.states = e, $.best = new Float64Array(e), $.cameFrom = new Int32Array(e), $.stamp = new Uint16Array(e)), t > $.size && ($.size = t, $.straightCrossVal = new Float32Array(t * 2), $.straightCrossRun = new Uint32Array(t * 2), $.friendCrowdRun0 = new Uint32Array(t), $.friendCrowdRun1 = new Uint32Array(t), $.friendVertexRun = new Uint32Array(t), $.trunkRun0 = new Uint32Array(t), $.trunkRun1 = new Uint32Array(t), $.crowd0 = new Float64Array(t), $.crowd1 = new Float64Array(t), $.crowdRun0 = new Uint32Array(t), $.crowdRun1 = new Uint32Array(t), $.goalRun = new Uint32Array(t), $.goalCost = new Float64Array(t * 4)), n > $.zones && ($.zones = n, $.homeRun = new Uint32Array(n)), r > $.w && ($.w = r, $.uprightDoor = new Uint8Array(r), $.hDistX = new Float64Array(r), $.trunkHasX = new Uint32Array(r)), i > $.h && ($.h = i, $.levelDoor = new Uint8Array(i), $.hDistY = new Float64Array(i), $.trunkHasY = new Uint32Array(i));
}
function Bi() {
	return $.run >= 32760 && ($.stamp.fill(0), $.straightCrossRun.fill(0), $.friendCrowdRun0.fill(0), $.friendCrowdRun1.fill(0), $.friendVertexRun.fill(0), $.trunkRun0.fill(0), $.trunkRun1.fill(0), $.trunkHasX.fill(0), $.trunkHasY.fill(0), $.crowdRun0.fill(0), $.crowdRun1.fill(0), $.goalRun.fill(0), $.homeRun.fill(0), $.run = 0), ++$.run;
}
function Vi(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
var Hi = (e) => e === "in" ? 2 : +(e === "out"), Ui = class {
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
	#y = bi;
	#b = Ci;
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
		zi(o, a, s, e.W, e.H), this.#e = e, this.#t = t, this.#n = n;
		let c = new Uint8Array(n.length), l = new Uint8Array(n.length), u = new Uint8Array(n.length);
		if (i) for (let e = 0; e < n.length; e++) {
			let t = i[e];
			t && (c[e] = t.style === "solid" ? 1 : t.style === "dashed" ? 2 : 0, l[e] = Hi(Oa(t, !1)), u[e] = Hi(Oa(t, !0)));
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
		let i = this.#e.W, a = e.from * 4 + ai(t[0], t[1], i), o = e.to * 4 + (ai(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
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
		let r = Hi(Oa(n, t));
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
			p[0] === e && c[n] === r && (d |= 1 << ai(f[0], f[1], u)), p[1] === e && l[n] === r && (d |= 1 << (ai(f[f.length - 2], f[f.length - 1], u) + 2 & 3));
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
				let s = n + ji[a], c = i + Mi[a];
				if (s < 0 || c < 0 || s >= f || c >= p) return;
				let l = !(a & 1), u = l ? m : h, d = l ? i * f + Math.min(n, s) : Math.min(i, c) * f + n;
				if (u.block[d] === -2) return;
				let g = t ? a + 2 & 3 : a, v = i * f + n, y = _.get(v) ?? (/* @__PURE__ */ new Float64Array(4)).fill(Infinity), b = e * 4 + a, x = r & 1 << a ? 0 : this.#L[b] ?? 0, S = vi[Math.min(vi.length - 1, x)] ?? 0;
				y[g] = Math.min(y[g], o * .02 + S), _.set(v, y);
			}, y = c.get(n.x), b = c.get(i), x = l.get(n.y), S = l.get(a);
			for (let e = 0; e < p; e++) {
				let t = d[e];
				t < n.y + 18 || t > a - 12 || (y !== void 0 && v(y, e, Fi, Math.abs(t - s)), b !== void 0 && v(b, e, Ni, Math.abs(t - s)));
			}
			for (let e = 0; e < f; e++) {
				let t = u[e];
				t < n.x + 14 || t > i - 14 || (x !== void 0 && v(e, x, Ii, Math.abs(t - o)), S !== void 0 && v(e, S, Pi, Math.abs(t - o)));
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
					g.hasLoop && (t && s === Pi || !t && s === Ii) && (o += Ei);
					let c = t ? s + 2 & 3 : s;
					if ((g.mountedAxis === "x" && (c === Ii || c === Pi) || g.mountedAxis === "y" && (c === Fi || c === Ni)) && (o += Di), !(r & 1 << c)) {
						let n = e * 4 + c, r = this.#L[n] ?? 0;
						o += vi[Math.min(vi.length - 1, r)] ?? 0, (t ? this.#z[n] ?? 0 : this.#R[n] ?? 0) > 0 && r >= 3 && (o += yi);
					}
					d[s] = (Math.abs(i - n.x) + Math.abs(a - n.y)) * Ai + o;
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
		let s = this.#T, c = this.#s, l = n + 2 & 3, u = r === n, d = Li[r << 2 | n], f = 0;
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
			let v = d - Li[(g === l ? _ : g) << 2 | n], y = n, b = c[e], x = !1;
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
					let e = Li[r << 2 | y] - Li[o << 2 | y];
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
			if (r === Ii) return n >= c && n - (c + 2) < Oi;
			if (r === Pi) return n <= i.y && i.y - 2 - n < Oi;
		}
		if (s) {
			if (r === Fi) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < Oi;
			}
			if (r === Ni) return t <= i.x && i.x - 2 - t < Oi;
		}
		return !1;
	}
	#ue(e) {
		let t = Bi();
		this.#w = t;
		let n = this.#T, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = e.style === "solid" ? 1 : e.style === "dashed" ? 2 : 0, u = Hi(Oa(e, !1)), d = Hi(Oa(e, !0));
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
		let l = this.#e, { xs: u, ys: d, W: f, vertexUse: p, vertexRoutes: m } = l, h = this.#t[e.from], g = this.#t[e.to], _ = g.groupBorder, v = t[0], y = t[1], b = ai(v, y, f), x = r.get(v)?.[b] ?? Infinity;
		if (!Number.isFinite(x)) return Infinity;
		let S = this.#A, C = this.#T, w = b, T = 0, E = t.length - 1;
		for (let r = 0; r < E; r++) {
			let v = t[r], y = t[r + 1], b = ai(v, y, f), D = v / f | 0, O = v - D * f, k = y / f | 0, A = y - k * f, j = !(b & 1), M = j ? l.level : l.upright, N = j ? D * f + Math.min(O, A) : Math.min(D, k) * f + O, P = M.block[N];
			if (P === -2 || P >= 0 && (P !== e.from && P !== e.to || M.door[N] === 0)) return Infinity;
			let F = Math.abs(j ? u[A] - u[O] : d[k] - d[D]), I = M.zone[N], L = I >= 0 ? S[I] !== n : e.contained === !0, ee = j ? D === o && h.mountedAxis !== "y" || D === c && g.mountedAxis !== "y" : O === a && h.mountedAxis !== "x" || O === s && g.mountedAxis !== "x", te = M.border[N] === 1 && !ee, R = this.#v && (j ? this.#m : this.#h)[N] === n ? this.#y : 1, z = F * (L ? _i : 1) * (M.badge[N] === 1 ? Pr : 1) * (te ? Nr : 1) * R * (M.nearUse[N] === 0 ? 1 : 1 + this.#se(M, +!j, N)), B = T;
			if (r > 0 && b !== w) {
				z += hi[Math.min(2, T)], B = Math.min(3, T + 1);
				let t = u[O], n = d[D];
				this.#le(e.to, t, n, b) && (z += ki), this.#le(e.from, t, n, w + 2 & 3) && (z += ki);
			}
			if (r > 0 && p[v] !== 0) {
				let e = m[v];
				if (e) {
					let n = w + 2 & 3, i = b === w, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = C[s >> 4];
						if (c === 2) continue;
						let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
						c === 0 && li(n, b, l, u) && (a += Si), b !== l && b !== u && (c === 3 && n === l || c === 4 && n === u || (n !== l && n !== u ? i && u === (l + 2 & 3) : ui(m, s, t, r, f, w, b)) && (a += c === 0 ? 1 : this.#b));
					}
					z += xi * a;
				}
			}
			let V = i.get(y)?.[b] ?? Infinity;
			if (r === E - 1 && !Number.isFinite(V)) return Infinity;
			Number.isFinite(V) && (z += V + (!_ && b === Ii ? Ti : 0)), r === 0 && !h.groupBorder && b === Pi && (z += Ti), x += z, w = b, T = B;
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
	reroute(e, t, n, r, i, a = 0, o = 0, s = 0, c = !1, l = bi, u = 255, d, f = Ci) {
		this.#y = l, this.#b = f, this.#x = d;
		let p = this.#fe(e), m = this.#de(e, t, p.run, p.starts, p.goals, p.startX, p.startY, p.goalX, p.goalY);
		return r && m <= n + 1e-9 ? { skipped: !0 } : (i && s > 0 && i.fill(0, a, a + s), {
			skipped: !1,
			path: this.#Se(e, p.run, p.starts, p.goals, p.startX, p.startY, p.goal, p.goalX, p.goalY, c ? m - 1e-7 : Infinity, i, a, o, u, d),
			oldCost: m
		});
	}
	find(e, t, n = 0, r = 0, i = 0, a = bi) {
		this.#y = a, this.#b = Ci, this.#x = void 0;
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
			let s = Vi(n, a), c = Vi(n, o + 1e-9) - 1;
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
			Vi(i, e.station.x - 20),
			Vi(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			Vi(a, e.station.y - 20),
			Vi(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[this.#q, this.#J, this.#Y, this.#X] = k(u), [this.#Z, this.#Q, this.#$, this.#ee] = k(d), this.#H = w, this.#U = T, this.#W = E, this.#G = D, this.#K = O;
	}
	#me() {
		let e = Ri.cost.length * 2, t = new Float64Array(e);
		t.set(Ri.cost);
		let n = new Int32Array(e);
		n.set(Ri.state), Ri.cost = t, Ri.state = n;
	}
	#he(e, t, n, r, i, a, o, s, c, l, u) {
		let { pToX: d, pToY: f } = this.#e, p = this.#o, m = this.#s, h = this.#c, g = this.#j, _ = this.#M, v = this.#N, y = this.#P, b = this.#H, x = this.#U, S = this.#W, C = this.#G, w = this.#K, T = hi[0], E = hi[1], D = o <= 3, O = 0;
		for (let [k, A] of e) {
			let e = f[k], j = d[k];
			if (j < s || j > c || e < l || e > u) continue;
			let M = v[j] + y[e] + w;
			for (let s = 0; s < 4; s++) {
				let c = A[s];
				if (!Number.isFinite(c)) continue;
				let l = M;
				if (!r) {
					let r = s === Ni ? g[e] === 1 && t >= j ? 0 : C >= j ? 1 : 2 : s === Fi ? g[e] === 1 && t <= j ? 0 : S <= j ? 1 : 2 : s === Pi ? _[j] === 1 && n >= e ? 0 : x >= e ? 1 : 2 : _[j] === 1 && n <= e ? 0 : b <= e ? 1 : 2;
					if (D && r > o) continue;
					r === 1 ? l += T : r === 2 && (l += T + E);
				}
				let u = c + l;
				if (u > a) continue;
				let d = (k * 4 + s) * 4;
				p[d] = c, m[d] = -1, h[d] = i, O >= Ri.cost.length && this.#me();
				let f = Ri.cost, v = Ri.state, y = O++;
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
		return this.#le(t, o, s, a) && (c += ki), this.#le(e, o, s, i) && (c += ki), c;
	}
	#be(e, t, n) {
		let r = this.#e.vertexRoutes[e];
		if (!r) return 0;
		let i = this.#T, a = t + 2 & 3, o = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			i[t >> 4] === 0 && li(a, n, (t >> 2 & 3) + 2 & 3, t & 3) && o++;
		}
		return o;
	}
	#xe(e, t, n, r, i, a, o, s, c) {
		return (a & o) === 0 ? r === n ? this.#p[t] === s ? a & 1 << (n + 1 & 3) ? this.#_e(t, r, i, s) : 0 : i === 0 ? this.#e.vertexStraightV[t] : this.#e.vertexStraightH[t] : 0 : this.#ce(e, t, n, r, c);
	}
	#Se(e, t, n, r, i, a, o, s, c, l, u, d, f, p = 255, m) {
		let h = this.#e, { W: g, H: _, vertexUse: v, vertexDirs: y, pToX: b, pToY: x } = h, S = this.#t[e.from], C = this.#t[e.to], w = !!C.groupBorder, T = !!S.groupBorder;
		this.#pe(e, t, r, o);
		let E = this.#o, D = this.#s, O = this.#c, k = t * 2, A = k + 1, j = this.#O, M = this.#k, N = this.#A, P = this.#j, F = this.#M, I = this.#N, L = this.#P, ee = this.#H, te = this.#U, R = this.#W, z = this.#G, B = this.#K, V = this.#q, H = this.#J, ne = this.#Y, re = this.#X, U = this.#Z, W = this.#Q, G = this.#$, K = this.#ee, ie = hi[0], ae = hi[1], oe = hi[2], se = gi, ce = l, q = h.level.block, J = h.level.door, Y = h.level.zone, le = h.level.plainBase, ue = h.level.fullBase, de = h.level.nearUse, fe = this.#m, pe = h.upright.block, me = h.upright.door, he = h.upright.zone, ge = h.upright.plainBase, _e = h.upright.fullBase, ve = h.upright.nearUse, ye = this.#h, be = this.#v && this.#y < 1, xe = this.#y, Se = S.mountedAxis !== "y", Ce = C.mountedAxis !== "y", we = S.mountedAxis !== "x", Te = C.mountedAxis !== "x", Ee = e.contained === !0, De = e.from, Oe = e.to, ke = m ? m[0] : 0, Ae = m ? m[1] : g - 1, je = m ? m[2] : 0, Me = m ? m[3] : _ - 1, Ne = p <= 3, Pe = this.#he(n, s, c, w, k, ce, p, ke, Ae, je, Me), Fe = Ri.cost, Ie = Ri.state, Le = Fe.length;
		for (; Pe > 0 && !(Fe[0] > ce);) {
			let e = Ie[0], n = --Pe;
			if (n > 0) {
				let e = Fe[n], t = Ie[n], r = 0;
				for (;;) {
					let t = (r << 1) + 1;
					if (t >= n) break;
					t + 1 < n && Fe[t + 1] < Fe[t] && t++;
					let i = Fe[t];
					if (i >= e) break;
					Fe[r] = i, Ie[r] = Ie[t], r = t;
				}
				Fe[r] = e, Ie[r] = t;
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
			let C = m + 2 & 3, Re = o === a && Se || o === c && Ce, ze = l === i && we || l === s && Te, Be = !S && v[r] !== 0 ? y[r] : 0, Ve = 1 << C, He = l >= V && l <= H && o >= ne && o <= re || l >= U && l <= W && o >= G && o <= K;
			for (let n = 0; n < 4; n++) {
				if (n === C || S && n !== m) continue;
				let i = l, a = o, u, d, f, v, y = n & 1;
				if (y === 0) {
					if (n === Ni) {
						if (l >= Ae) continue;
						i = l + 1, u = r + 1, d = r;
					} else {
						if (l <= ke) continue;
						i = l - 1, u = r - 1, d = r - 1;
					}
					let e = q[d];
					if (e === -2 || e >= 0 && (e !== De && e !== Oe || J[d] === 0)) continue;
					f = Re ? le[d] : ue[d];
					let a = Y[d];
					(a >= 0 ? N[a] !== t : Ee) && (f *= _i), be && fe[d] === t && (f *= xe), v = de[d] !== 0;
				} else {
					if (n === Pi) {
						if (o >= Me) continue;
						a = o + 1, u = r + g, d = r;
					} else {
						if (o <= je) continue;
						a = o - 1, u = r - g, d = r - g;
					}
					let e = pe[d];
					if (e === -2 || e >= 0 && (e !== De && e !== Oe || me[d] === 0)) continue;
					f = ze ? ge[d] : _e[d];
					let i = he[d];
					(i >= 0 ? N[i] !== t : Ee) && (f *= _i), be && ye[d] === t && (f *= xe), v = ve[d] !== 0;
				}
				let b = 0, x = h;
				if (n !== m) {
					if (Ne && h >= p) continue;
					b = h === 0 ? ie : h === 1 ? ae : oe, x = Ne || h < 2 ? h + 1 : 2, He && (b += this.#ye(De, Oe, l, o, C, n));
				}
				let A = 0, V = !1;
				if (j[u] === t) {
					let e = M[u * 4 + n];
					Number.isFinite(e) && (A = e + (!w && n === Ii ? Ti : 0), V = !0);
				}
				S && !T && n === Pi && (A += Ti);
				let H = _ + (f + b + A);
				if (H > ce) continue;
				let ne = I[i] + L[a];
				if (!V && H + ne + B > ce) continue;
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
				let W = 0;
				if (!w && !V) {
					let e;
					if (e = n === Ni ? P[a] === 1 && s >= i ? 0 : z >= i ? 1 : 2 : n === Fi ? P[a] === 1 && s <= i ? 0 : R <= i ? 1 : 2 : n === Pi ? F[i] === 1 && c >= a ? 0 : te >= a ? 1 : 2 : F[i] === 1 && c <= a ? 0 : ee <= a ? 1 : 2, Ne && x + e > p) continue;
					e !== 0 && (W = se[e << 2 | x]);
				}
				let G = V ? 0 : ne + B + W;
				if (H + G > ce || v && (f *= 1 + this.#ge(y, d, t), H = _ + (f + b + A), H >= U || H + G > ce)) continue;
				if (f += b, Be !== 0) {
					let i = Math.min(ce - G, U), a = this.#xe(e, r, m, n, y, Be, Ve, t, (i - H) / xi + 1e-9);
					if (n !== m && (a += Si * this.#be(r, m, n)), a > 0 && (f += xi * a, H = _ + (f + A), H >= U || H + G > ce)) continue;
				}
				H = _ + (f + A), V && H + 1e-6 < ce && (ce = H + 1e-6);
				let K = H + G;
				O[re] = k, E[re] = H, D[re] = e, Pe >= Le && (this.#me(), Fe = Ri.cost, Ie = Ri.state, Le = Fe.length);
				let Se = Pe++;
				for (; Se > 0;) {
					let e = Se - 1 >> 1, t = Fe[e];
					if (t <= K) break;
					Fe[Se] = t, Ie[Se] = Ie[e], Se = e;
				}
				Fe[Se] = K, Ie[Se] = re;
			}
		}
		this.lastOptimalCost = Infinity;
	}
}, Wi = 7, Gi = 18, Ki = 9, qi = 10, Ji = 28, Yi = 30, Xi = 4, Zi = 40, Qi = 76, $i = 96, ea = 18, ta = 20, na = 3.5, ra = 5, ia = .5, aa = 6, oa = 4, sa = (e, t) => e < 0 || e === t ? 0 : e === (t + 3 & 3) ? -1 : 1;
function ca(e, t, n, r, i) {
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
	let p = (e, t, n) => t >= 0 && t < n.length ? ai(e, n[t], i) : -1, m = e[d], h = ai(e[d - 1], m, i), g = sa(p(m, d + 1, e), h) - sa(p(m, f + s, t), h), _ = e[l], v = ai(e[l + 1], _, i), y = sa(p(_, u - s, t), v) - sa(p(_, l - 1, e), v), b = Math.sign(g), x = Math.sign(y), S = b !== 0 && x !== 0 && b !== x ? b * .1 : b && x ? b * 2 : b || x || -1;
	return {
		lo: l,
		hi: d,
		left: S
	};
}
function la(e) {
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
function ua(e, t, n, r) {
	if (!t) return;
	let i = !1, a = Infinity;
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
	return i && a > Zi ? a : void 0;
}
function da(e, t, n, r) {
	for (let i of r) {
		let r = i.station.x + i.station.width / 2, a = i.station.y + i.station.height / 2;
		if (t && Math.abs(n - r) < 1 && e.some((e) => e.lo < a - .5 && Math.abs(e.hi - a) < 1)) return "negative";
		if (!t && Math.abs(n - a) < 1 && e.some((e) => e.hi > r + .5 && Math.abs(e.lo - r) < 1)) return "positive";
	}
}
function fa(e, t) {
	for (let n of e.st) {
		let e = n.e;
		if (e) for (let n of t.st) {
			let t = n.e;
			if (t && (e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to)) return !0;
		}
	}
	return !1;
}
function pa(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i], o = i * n;
		for (let s = 0; s < n; s++) {
			let c = t[o + s];
			if (i === s || c === 0 || Math.abs(c) >= ia) continue;
			let l = e[s];
			if (fa(a, l)) continue;
			let u = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === s || !fa(e[r], l)) continue;
				let n = t[o + r];
				Math.abs(n) >= ia && (u += Math.sign(n));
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
function ma(e, t) {
	return !(e.al && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.ah && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.al && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.ah && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function ha(e) {
	let t = Infinity, n = -Infinity, r = 0, i = !1;
	for (let a of e) a.lo < t && (t = a.lo), a.hi > n && (n = a.hi), r += a.ln, a.pt && (i = !0);
	return {
		st: e,
		lo: t,
		hi: n,
		ln: r / e.length,
		pt: i
	};
}
function ga(e, t, n, r, i, a) {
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
		let r = +(n.style === "dashed"), i = Oa(n, !1), a = Oa(n, !0);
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
		let r = Infinity, i = -Infinity;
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
		return !!s && !!c && a.r !== o.r && !(s.from === c.from && s.to === c.to || s.from === c.to && s.to === c.from) && u(a, s, r, i) === u(o, c, r, i) && ma(a, o);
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
				if (Math.abs(a) < ia) continue;
				let o = i(n, r);
				if (Math.abs(o) >= ia && Math.sign(a) !== Math.sign(o)) return !0;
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
		let a = (t, n) => Math.max(e[t].lo, e[n].lo) - Math.min(e[t].hi, e[n].hi) >= Gi, s = (e, n) => t[e].some((t) => t.is.includes(n) && d(e, n, t.h, t.rr)), c = (e, t, i) => n.has((e * r + t) * 2 + +(i === "dashed")), u = (t, n) => {
			let r = e[t], i = e[n], a = r.e, o = i.e;
			return !!a?.style && !!o && a.style === o.style && r.td === i.td && !a.bothWays && !o.bothWays && c(a.from, o.to, a.style) && c(o.from, a.to, a.style) && ma(r, i);
		}, m = (t, n) => {
			let r = e[t], i = e[n], a = r.td === 1 ? r.lo < i.lo : r.hi > i.hi, o = (a ? r : i).e, s = (a ? i : r).e;
			return !!o?.style && !!s && (o.from === s.from || o.to === s.to || c(o.from, s.to, o.style));
		}, h = (e, t, n) => {
			for (let r = 0; r < o; r++) {
				if (n.has(r)) continue;
				let a = i(e, r);
				if (Math.abs(a) < ia) continue;
				let o = i(t, r);
				if (Math.abs(o) >= ia && Math.sign(a) !== Math.sign(o)) return !0;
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
		v.push(ha(t.map((t) => {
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
var _a = /* @__PURE__ */ new Float64Array(256);
function va(e, t, n, r, i, a, o, s, c) {
	let { up: l, fx: u } = e, d = (e) => {
		let d = e.length;
		if (d < 2) return;
		for (let t = 0; t < d; t++) e[t].gi = t;
		let f = d * d;
		_a.length < f && (_a = new Float64Array(Math.max(f, _a.length * 2)));
		let p = _a;
		p.fill(9, 0, f);
		let m = (n, r) => {
			if (n === r) return 0;
			let i = n * d + r, a = p[i];
			return a === 9 && (a = t(e[n], e[r], l), p[i] = a, p[r * d + n] = a === 0 ? 0 : -a), a;
		}, h = ga(e, n, i, a, m, c);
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
					n !== 0 && (Math.abs(n) >= ia ? (r += n, i++) : (a += n, o++));
				}
				let s = i > 0 && r !== 0 ? r : o > 0 ? a / o : 0;
				_[e * g + n] = s, _[n * g + e] = s === 0 ? 0 : -s;
			}
		}
		pa(h, _, g);
		let v = Array.from({ length: g }, (e, t) => t), y = [];
		for (; v.length > 0;) {
			let e = 0, t = -1, n = Infinity, r = Infinity;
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
		let w = r.length > 0 ? da(e, l, u, r) : void 0, T = C && !w ? ua(e, l, u, n) : void 0, E = T === void 0 ? 0 : Math.min($i, T), D = w ? Math.min(ta, Math.max(ea, S * Xi)) : T === void 0 ? C ? Math.min(Zi, Math.max(Ji, S * Xi)) : Math.max(Yi, S * Xi) : Math.min(E, Math.max(Math.min(Qi, E), S * Xi)), O = T === void 0 ? C && !w && S <= 2 && la(b) ? Ki : Wi : qi, k = Math.min(O, D / S), A = 0;
		if (!w) {
			let t = -D, r = D, i = Infinity, a = -Infinity;
			for (let t of e) t.lo < i && (i = t.lo), t.hi > a && (a = t.hi);
			i += 1, --a;
			let c = (e, n) => {
				let o = l ? e.y : e.x, s = o + (l ? e.height : e.width);
				if (a <= o || i >= s) return;
				let c = l ? e.x : e.y, d = c + (l ? e.width : e.height);
				d <= u ? t = Math.max(t, d + n - u) : c >= u && (r = Math.min(r, c - n - u));
			};
			for (let e of n) e.groupBorder || (c(e.area, 1.5), e.labelArea && c(e.labelArea, 1.5));
			let d = (e) => {
				e < u ? t = Math.max(t, e + ra - u) : e > u && (r = Math.min(r, e - ra - u));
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
			if (r - t >= S * (na + .05)) {
				k = Math.max(na, Math.min(k, (r - t) / S));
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
	let f = [], p = -Infinity;
	for (let t of e.st) t.lo < p - .5 ? f.push(t) : (f.length >= 2 && d(f), f = [t]), t.hi > p && (p = t.hi);
	f.length >= 2 && d(f);
}
function ya(e, t) {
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
function ba(e, t, n, r) {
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
function xa(e) {
	let t = (e, t) => {
		if (!e.rs && !t.rs) return e.r === t.r;
		if (!e.rs) return t.rs.has(e.r);
		if (!t.rs) return e.rs.has(t.r);
		for (let n of e.rs) if (t.rs.has(n)) return !0;
		return !1;
	}, n = (e, t, n, r) => {
		let i = 0;
		for (let a of e.st) for (let e of n.st) i += ba(a, t, e, r);
		return Math.sign(i);
	};
	for (let r of [!1, !0]) {
		let i = [];
		for (let t of e) {
			if (t.up !== r) continue;
			let e;
			for (let n of t.st) if (n.tk > 0) {
				e ??= /* @__PURE__ */ new Map();
				let t = e.get(n.tk);
				t ? t.push(n) : e.set(n.tk, [n]);
			} else i.push({
				st: [n],
				r: n.r,
				rs: void 0,
				fx: t.fx,
				lo: n.lo,
				hi: n.hi
			});
			if (e) for (let n of e.values()) {
				let e = Infinity, r = -Infinity, a = /* @__PURE__ */ new Set();
				for (let t of n) t.lo < e && (e = t.lo), t.hi > r && (r = t.hi), a.add(t.r);
				i.push({
					st: n,
					r: -1,
					rs: a,
					fx: t.fx,
					lo: e,
					hi: r
				});
			}
		}
		let a = i.length;
		if (a < 2) continue;
		let o = (e) => e.fx + e.st[0].o, s = new Int32Array(a), c = (e) => {
			let t = e;
			for (; s[t] !== t;) t = s[t];
			return s[e] = t, t;
		};
		for (let e = 0; e < oa; e++) {
			i.sort((e, t) => o(e) - o(t) || e.fx - t.fx || e.lo - t.lo);
			for (let e = 0; e < a; e++) s[e] = e;
			let e = [];
			for (let n = 0; n < a; n++) {
				let r = i[n], l = o(r);
				for (let u = n + 1; u < a; u++) {
					let a = i[u], d = o(a) - l;
					if (d > Wi + .01) break;
					Math.min(r.hi, a.hi) - Math.max(r.lo, a.lo) <= aa || t(r, a) || (s[c(u)] = c(n), r.fx !== a.fx && d < Wi - .01 && e.push(n));
				}
			}
			if (e.length === 0) break;
			let r = new Set(e.map(c)), l = /* @__PURE__ */ new Map();
			for (let e = 0; e < a; e++) {
				let t = c(e);
				if (!r.has(t)) continue;
				let n = l.get(t);
				n ? n.push(e) : l.set(t, [e]);
			}
			for (let e of l.values()) {
				for (let t = 0; t < e.length; t++) {
					let t = !1;
					for (let r = 1; r < e.length; r++) {
						let a = e[r], s = i[a], c = -1;
						for (let t = r - 1; t >= 0; t--) {
							let r = i[e[t]];
							if (r.fx === s.fx) break;
							let a = n(r, o(r), s, o(s));
							if (a < 0) break;
							a > 0 && (c = t);
						}
						c >= 0 && (e.splice(r, 1), e.splice(c, 0, a), t = !0);
					}
					if (!t) break;
				}
				let t = e.map((e) => o(i[e]));
				ya(t, e.slice(0, -1).map((n, r) => {
					let a = i[n], o = i[e[r + 1]];
					return a.fx === o.fx ? t[r + 1] - t[r] : Wi;
				})).forEach((t, n) => {
					let r = i[e[n]], a = t - r.fx;
					for (let e of r.st) e.o = a, e.sh = !0;
				});
			}
		}
	}
}
function Sa(e, t, n) {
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
function Ca(e) {
	let t = new Int32Array(e.length);
	for (let n = 1; n < e.length; n++) {
		let r = e[n - 1], i = e[n];
		t[n] = i - r < .2 && i.toFixed(1) === r.toFixed(1) ? t[n - 1] : n;
	}
	return t;
}
function wa(e, t, n, r, i, a, o, s) {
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
function Ta(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n.a0 = n.td === 1 ? e[t - 1] : e[t + 1], n.a1 = n.td === 1 ? e[t + 1] : e[t - 1];
	}
}
function Ea(e, t, n, r, i, a, o, s, c, l) {
	let u = s.filter((e) => e.hasLoop && !e.groupBorder), d = s.length + 1, f = /* @__PURE__ */ new Set();
	for (let e of o.values()) {
		if (!e.style) continue;
		let t = +(e.style === "dashed");
		f.add((e.from * d + e.to) * 2 + t), e.bothWays && f.add((e.to * d + e.from) * 2 + t);
	}
	let p = 1, m = () => p++;
	for (let e of i) va(e, a, s, u, f, d, c, l, m);
	xa(i);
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
		l[0] = Sa(l[0], l[1], s[a.from]), l[u] = Sa(l[u], l[u - 1], s[a.to]), h.set(e[i], {
			points: l,
			shared: o.map((e) => e.sh)
		});
	}
	return h;
}
function Da(e, t, n, r, i = [], a = []) {
	let { xs: o, ys: s, W: c } = t, l = new Map(n.map((e) => [e.id, e])), u = Ca(o), d = Ca(s), f = Array(o.length), p = Array(s.length), m = [], h = [], g = [], _ = [], v = [], y = [];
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
			let n = x[t], o = x[t + 1], s = n.x === o.x, c = a[t], l = b[t], h = a[t + 1], g = b[t + 1], _ = wa(e, r, x, t, s ? c : l, i[t], s ? Math.min(l, g) : Math.min(c, h), s ? Math.max(l, g) : Math.max(c, h));
			S.push(_);
			let v = s ? u[c] : d[l], y = s ? f : p, C = y[v];
			C ? C.st.push(_) : (C = {
				up: s,
				fx: s ? n.x : n.y,
				st: [_]
			}, y[v] = C, m.push(C));
		}
		Ta(S), v.push(S);
	}
	return Ea(h, _, v, y, m, (e, t, n) => {
		if (e.r === t.r || e.fx !== t.fx) return 0;
		let r = Math.max(e.li, t.li);
		if (r >= Math.min(e.xi, t.xi)) return 0;
		let i = e.r > t.r, a = i ? t : e, o = i ? e : t, s = a.td === 1 ? a.k0 + (r - a.li) : a.k0 + (a.xi - r - 1), l = o.td === 1 ? o.k0 + (r - o.li) : o.k0 + (o.xi - r - 1), { left: u } = ca(g[a.r], g[o.r], s, l, c), d = (n ? a.td === -1 : a.td === 1) ? u : -u;
		return i ? -d : d;
	}, l, r, i, a);
}
// src/scene/route.ts
function Oa(e, t) {
	return t ? e.bundleTo ?? "in" : e.bundleFrom ?? (e.bothWays ? "in" : "out");
}
var ka = 2, Aa = 250, ja = 250, Ma = 400, Na = 40, Pa = .05;
function Fa(e, t, n, r) {
	return e * Aa + t * ja + (n >= 3 ? Ma : 0) + n * Na + r * Pa;
}
function Ia(e, t) {
	if (!e.style || e.style !== t.style || e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from) return 0;
	let n = Oa(e, !1), r = Oa(e, !0), i = Oa(t, !1), a = Oa(t, !0);
	return e.from === t.from && n !== "none" && n === i || e.to === t.to && r !== "none" && r === a ? 1 : e.from === t.to && n !== "none" && n === a || e.to === t.from && r !== "none" && r === i ? 2 : 0;
}
function La(e, t) {
	return Ia(e, t) !== 0;
}
function Ra(e, t, n, r, i) {
	let a = Ia(e, t);
	return a === 1 && n === r || a === 2 && n === i;
}
function za(e, t) {
	return e.from !== t.from && e.from !== t.to && e.to !== t.from && e.to !== t.to;
}
function Ba(e, t, n) {
	let { W: r, vertexUse: i, vertexRoutes: a } = t, o = new Int32Array(n.length), s = new Int32Array(n.length);
	for (let t = 0; t < n.length; t++) {
		let c = e[t];
		if (!c || c.length < 2) continue;
		let l = n[t], u = 0, d = ai(c[0], c[1], r);
		for (let e = 1; e + 1 < c.length; e++) {
			let o = c[e], f = c[e + 1], p = ai(o, f, r);
			if (p !== d && u++, i[o] > 1) {
				let i = a[o];
				if (i) {
					let o = d + 2 & 3, u = p === d;
					for (let f = 0; f < i.length; f++) {
						let m = i[f], h = m >> 4;
						if (h <= t) continue;
						let g = n[h];
						if (l.from === g.from && l.to === g.to || l.from === g.to && l.to === g.from) continue;
						let _ = (m >> 2 & 3) + 2 & 3, v = m & 3;
						li(o, p, _, v) && za(l, g) && (s[t] = (s[t] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1), p !== _ && p !== v && (Ra(l, g, o, _, v) || (o !== _ && o !== v ? u && v === (_ + 2 & 3) : ui(a, m, c, e, r, d, p)) && (s[t] = (s[t] ?? 0) + 1, s[h] = (s[h] ?? 0) + 1));
					}
				}
			}
			d = p;
		}
		o[t] = u;
	}
	return {
		turnsByEdge: o,
		crossingsByEdge: s
	};
}
var Va = /* @__PURE__ */ new WeakMap();
function Ha(e) {
	return Va.get(e);
}
function Ua(e, t, n) {
	let { xs: r, ys: i, pToX: a, pToY: o } = n, s = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let t = [];
		for (let e = 0; e < n.length; e++) {
			let s = n[e], c = n[e - 1], l = n[e + 1];
			(c === void 0 || l === void 0 || s - c !== l - s) && t.push([r[a[s]], i[o[s]]]);
		}
		s.set(e, t);
	}
	return Va.set(e, s), e;
}
function Wa(e, t) {
	let n = e[t.from].station, r = e[t.to].station;
	return Math.abs(n.x + n.width / 2 - (r.x + r.width / 2)) + Math.abs(n.y + n.height / 2 - (r.y + r.height / 2));
}
var Ga = /* @__PURE__ */ new WeakMap(), Ka = (e, t) => {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}, qa = (e, t) => e === t || e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height, Ja = (e, t) => e === t || e !== void 0 && t !== void 0 && qa(e, t), Ya = (e, t) => {
	if (e.size !== t.size) return !1;
	for (let n of e) if (!t.has(n)) return !1;
	return !0;
}, Xa = (e, t) => Ya(e.xs, t.xs) && Ya(e.ys, t.ys), Za = (e, t, n, r, i) => e.x < n && e.x + e.width > t && e.y < i && e.y + e.height > r;
function Qa(e, t, n) {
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
function $a(e, t, n) {
	let r = e.level.block, i = e.upright.block, a = t.from, o = t.to;
	for (let e = 0; e + 1 < n.length; e++) {
		let t = n[e], s = n[e + 1], c = (Math.abs(t - s) === 1 ? r : i)[Math.min(t, s)];
		if (c === -2 || c >= 0 && c !== a && c !== o) return !1;
	}
	return !0;
}
function eo(e, t, n, r, i) {
	let a = ii(e, t, n, r, !1), o = a.W * a.H, s = {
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
		let o = Qa(a, t, n);
		if (o) {
			pi(a, o, e), d[e] = o;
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
function to(e, t, n, r, i, a, o, s) {
	if (!Ka(e.xs, o) || !Ka(e.ys, s) || e.groups.length !== n.length || e.walls.length !== r.length || e.nodes.length !== t.length || e.edgeIds.length !== i.length) return;
	for (let t = 0; t < n.length; t++) {
		let r = e.groups[t], i = n[t];
		if (r.depth !== i.depth || !qa(r.rect, i.rect)) return;
	}
	for (let t = 0; t < r.length; t++) if (!qa(e.walls[t], r[t])) return;
	for (let t = 0; t < i.length; t++) {
		let n = i[t];
		if (e.edgeIds[t] !== n.id || e.edgeFrom[t] !== n.from || e.edgeTo[t] !== n.to) return;
	}
	let c = [];
	for (let n = 0; n < t.length; n++) {
		let r = e.nodes[n], i = t[n];
		if (!!r.groupBorder != !!i.groupBorder) return;
		if (r.groupBorder && i.groupBorder) {
			if (!qa(r.groupBorder, i.groupBorder)) return;
		} else if ((!qa(r.station, i.station) || !qa(r.area, i.area) || !Ja(r.labelArea, i.labelArea) || !qa(r.badge, i.badge) || !Xa(e.ports[n], a[n])) && (c.push(n), c.length > 16)) return;
	}
	if (c.length > 0) {
		let n = new Uint8Array(c.length), r = new Uint8Array(c.length);
		for (let i = 0; i < c.length; i++) {
			let a = t[c[i]], o = a.station.x + a.station.width / 2, s = a.station.y + a.station.height / 2, l = !1, u = !1;
			for (let t = 0; t < c.length; t++) {
				let i = e.nodes[c[t]];
				!l && !n[t] && qa(i.badge, a.badge) && (n[t] = 1, l = !0), !u && !r[t] && i.station.x + i.station.width / 2 === o && i.station.y + i.station.height / 2 === s && (r[t] = 1, u = !0);
			}
			if (!l || !u) return;
		}
	}
	return c;
}
function no(e, t, n, r, i) {
	if (e.groups.length !== n.length || e.walls.length !== r.length || e.nodes.length !== t.length || e.edgeIds.length !== i.length) return !1;
	for (let t = 0; t < n.length; t++) {
		let r = e.groups[t], i = n[t];
		if (r.depth !== i.depth || !qa(r.rect, i.rect)) return !1;
	}
	for (let t = 0; t < r.length; t++) if (!qa(e.walls[t], r[t])) return !1;
	for (let t = 0; t < i.length; t++) {
		let n = i[t];
		if (e.edgeIds[t] !== n.id || e.edgeFrom[t] !== n.from || e.edgeTo[t] !== n.to) return !1;
	}
	let a = [];
	for (let n = 0; n < t.length; n++) {
		let r = e.nodes[n], i = t[n];
		if (!!r.groupBorder != !!i.groupBorder) return !1;
		if (r.groupBorder && i.groupBorder) {
			if (!qa(r.groupBorder, i.groupBorder)) return !1;
		} else if ((!qa(r.station, i.station) || !qa(r.area, i.area) || !Ja(r.labelArea, i.labelArea) || !qa(r.badge, i.badge)) && (a.push(n), a.length > 16)) return !1;
	}
	if (a.length === 0) return !0;
	let o = new Uint8Array(a.length);
	for (let n = 0; n < a.length; n++) {
		let r = t[a[n]], i = !1;
		for (let t = 0; t < a.length; t++) {
			if (o[t]) continue;
			let n = e.nodes[a[t]];
			if (qa(n.station, r.station) && qa(n.area, r.area) && Ja(n.labelArea, r.labelArea) && qa(n.badge, r.badge)) {
				o[t] = 1, i = !0;
				break;
			}
		}
		if (!i) return !1;
	}
	return !0;
}
function ro(e, t, n, r, i, a) {
	if (i.size >= 8) {
		let o = Ga.get(i), s, c, l, u;
		if (o ? (s = Rr(e, r, n), no(o, e, t, n, r) ? (c = o.xs, l = o.ys) : {xs: c, ys: l} = Lr(e, t, n, s), u = to(o, e, t, n, r, s, c, l), !u && o.lastMissXs && o.lastMissYs && Ka(o.lastMissXs, c) && Ka(o.lastMissYs, l) && (o = eo(e, t, n, r, i), Ga.set(i, o), s = o.ports, c = o.xs, l = o.ys, u = [])) : (o = eo(e, t, n, r, i), Ga.set(i, o), s = o.ports, c = o.xs, l = o.ys, u = []), !u) o.lastMissXs = c, o.lastMissYs = l;
		else {
			let d = o.grid, { W: f, H: p } = d;
			++o.stampTag >= 2147483647 && (o.stampL.fill(0), o.stampU.fill(0), o.stampTag = 1);
			let m = o.stampTag, h = [], g = [], _ = [], v = [], y = (e) => {
				let t = e.x + e.width, n = e.y + e.height, r = Math.max(0, zr(c, e.x) - 1), i = Math.max(0, zr(l, e.y) - 1), a = r, s = i;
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
						y(n.area), n.labelArea && y(n.labelArea), y(r.area), r.labelArea && y(r.labelArea);
					}
					let t = (e) => {
						for (let t of _) if (Za(e, t[0], t[1], t[2], t[3])) return !0;
						return !1;
					};
					for (let n = 0; n < e.length; n++) {
						let r = e[n];
						r.groupBorder || (t(r.area) && Vr(d, r.area, n, s[n]), r.labelArea && t(r.labelArea) && Vr(d, r.labelArea, n, s[n]));
					}
					for (let e of n) {
						let n = {
							x: e.x - 4,
							y: e.y - 4,
							width: e.width + 8,
							height: e.height + 8
						};
						t(n) && (Vr(d, e, -2), Vr(d, n, -2, void 0, o.stationLines));
					}
				}
				d.ports = s;
				let c = new Ui(d, e, r.map((e) => [e.from, e.to]), t.length, r), l = /* @__PURE__ */ new Map(), f = [];
				for (let t = 0; t < r.length; t++) {
					let n = r[t], s = o.basePaths[t];
					if (a.has(n.id)) s && (mi(d, s, t), b.push(t)), f.push({
						edge: n,
						idx: t,
						span: Wa(e, n)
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
						!r || $a(d, n, s) ? (c.recordPorts(n, s, t), l.set(n.id, s)) : (mi(d, s, t), b.push(t), f.push({
							edge: n,
							idx: t,
							span: Wa(e, n)
						}));
					} else {
						let r = i.get(n.id), a = r ? Qa(d, n, r) : void 0;
						a ? (pi(d, a, t), x.push({
							idx: t,
							path: a
						}), c.recordPorts(n, a, t), l.set(n.id, a)) : f.push({
							edge: n,
							idx: t,
							span: Wa(e, n)
						});
					}
				}
				f.sort((e, t) => e.span - t.span);
				for (let { edge: e, idx: t } of f) {
					let n = c.find(e);
					n && (pi(d, n, t), S.push({
						idx: t,
						path: n
					}), c.recordPorts(e, n, t), l.set(e.id, n));
				}
				return Da(l, d, r, e, t, n);
			} finally {
				for (let { idx: e, path: t } of S) mi(d, t, e);
				for (let { idx: e, path: t } of x) mi(d, t, e);
				for (let e of b) pi(d, o.basePaths[e], e);
				for (let e of h) d.level.block[e] = o.baseLvlBlock[e], d.level.door[e] = o.baseLvlDoor[e];
				for (let e of g) d.upright.block[e] = o.baseUpBlock[e], d.upright.door[e] = o.baseUpDoor[e];
				d.ports = o.ports;
			}
		}
	}
	let o = ii(e, t, n, r, !0), s = new Ui(o, e, r.map((e) => [e.from, e.to]), t.length, r), c = /* @__PURE__ */ new Map(), l = [];
	for (let t = 0; t < r.length; t++) {
		let n = r[t], u = a.has(n.id) ? void 0 : i.get(n.id), d = u ? Qa(o, n, u) : void 0;
		d ? (pi(o, d, t), s.recordPorts(n, d, t), c.set(n.id, d)) : l.push({
			edge: n,
			idx: t,
			span: Wa(e, n)
		});
	}
	l.sort((e, t) => e.span - t.span);
	for (let { edge: e, idx: t } of l) {
		let n = s.find(e);
		n && (pi(o, n, t), s.recordPorts(e, n, t), c.set(e.id, n));
	}
	return Da(c, o, r, e, t, n);
}
function io(e, t, n, r) {
	let i = ii(e, t, n, r, !0), a = new Ui(i, e, r.map((e) => [e.from, e.to]), t.length, r), o = r.length, s = new Float64Array(o);
	for (let t = 0; t < o; t++) s[t] = Wa(e, r[t]);
	let { W: c, H: l, pToX: u, pToY: d } = i, f = c + 3 >> 2, p = l + 3 >> 2, m = Math.max(1, f * p + 31 >> 5), h = new Uint32Array(o * m), g = new Uint32Array(o * m), _ = new Float64Array(o).fill(Infinity), v = new Uint8Array(o).fill(1), y = (e, t, n) => {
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
		n && (pi(i, n, e), a.recordPorts(t, n, e), b.set(t.id, n), x[e] = n, _[e] = a.lastOptimalCost, y(g, e * m, n));
	}
	let C = Ba(x, i, r), w = 0, T = new Int32Array(o).fill(-1), E = [], D = [], O = [], k = [], A = (e, t, n) => {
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
					if (a !== t && La(e, r[a])) {
						E = !0;
						break;
					}
				}
			}
			E ? g += T : _ += T;
			let D = ai(S, C, c);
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
						li(s, D, h, g) && za(e, m) && v++, D !== h && D !== g && (Ra(e, m, s, h, g) || (s !== h && s !== g ? l && g === (h + 2 & 3) : ui(p, d, n, i, c, o, D)) && (za(e, m) ? v++ : y++));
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
	for (let e = 0; e < ka; e++) {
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
			let p = M(e, r, n, !1, 1), S = p.unrelCross * Aa + p.sharedCross * ja, C = p.turns <= 2 && S <= 440 ? 2 : 255, A = v[r] === 1 && !j(h, l, u, d, Math.max(s, 0), D);
			mi(i, n, r), a.removePorts(e, n, r);
			let N = a.reroute(e, n, _[r], A, t ? void 0 : h, l, f, m, t, 1, C, void 0, wi);
			if (N.skipped) {
				pi(i, n, r), a.recordPorts(e, n, r), T[r] = w;
				continue;
			}
			let P = N.path, F = P !== void 0 && (P.length !== n.length || P.some((e, t) => e !== n[t])), I = n;
			if (F) {
				let t = M(e, r, P, !1, 0), n = Fa(p.unrelCross, p.sharedCross, p.turns, p.unsharedLen), i = Fa(t.unrelCross, t.sharedCross, t.turns, t.unsharedLen), o = t.unrelCross === p.unrelCross && t.sharedCross === p.sharedCross && t.turns <= p.turns && t.unsharedLen <= p.unsharedLen + 1e-6 && a.lastOptimalCost < N.oldCost - 1e-6;
				t.unrelCross <= p.unrelCross && (t.unrelCross < p.unrelCross || t.sharedCross <= p.sharedCross) && (i < n - 1e-6 || o) && (I = P, (t.unrelCross < p.unrelCross || t.sharedCross < p.sharedCross) && (c = !0));
			}
			if (pi(i, I, r), a.recordPorts(e, I, r), b.set(e.id, I), x[r] = I, C === 255 ? (_[r] = P ? a.lastOptimalCost : N.oldCost, v[r] = 1) : v[r] = 0, I !== n) {
				let e = new Uint32Array(m);
				y(e, 0, n);
				let t = new Uint32Array(e);
				y(t, 0, I), D.push(e), E.push(t), O.push(u), k.push(d), g.fill(0, l, l + m), y(g, l, I), w++, o++;
			}
			T[r] = w;
		}
		if (o === 0 || (C = Ba(x, i, r), !t && !c)) break;
	}
	let N = Array.from({ length: o }, () => []);
	for (let e = 0; e < o; e++) {
		let t = r[e];
		if (t.style) for (let n = e + 1; n < o; n++) La(t, r[n]) && (N[e]?.push(n), N[n]?.push(e));
	}
	let P = (e, t, n, r) => M(e, t, n, !0, r), F = (e) => {
		let { xs: t, ys: n } = i, r = Infinity, a = -Infinity, o = Infinity, s = -Infinity, c = [], l = [], f = -1, p = 0, m = 0, h = 0, g = () => {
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
	}, L = Array(o), ee = [];
	for (let e = 0; e < o; e++) {
		let t = r[e];
		if ((N[e]?.length ?? 0) > 0) {
			let n = x[e];
			n && (L[e] = F(n), ee.push({
				edge: t,
				idx: e
			}));
		}
	}
	let te = (e, t) => {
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
	}, R = (e, t) => {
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
	if (ee.length > 0) {
		ee.sort((e, t) => s[e.idx] - s[t.idx] || e.idx - t.idx);
		for (let { edge: t, idx: n } of ee) {
			let r = x[n], o = L[n];
			if (!r || !o || !te(n, o)) continue;
			let s = P(t, n, r, 1), c = s.sharedLen + s.unsharedLen;
			if (s.unsharedLen < Math.max(24, c * .12)) continue;
			let l = s.turns;
			if (l === 0 && s.unrelCross === 0 && s.sharedCross === 0) continue;
			let u = s.unrelCross > 0 || s.sharedCross > 0, d = s.unrelCross > 0 || s.sharedCross >= 3, f = u ? Math.max(l, d ? 3 : 2) : l, p = e[t.from].station, m = e[t.to].station, h = [
				R(i.xs, Math.min(o.minX - 140, p.x, m.x)),
				z(i.xs, Math.max(o.maxX + 140, p.x + p.width, m.x + m.width)),
				R(i.ys, Math.min(o.minY - 140, p.y, m.y)),
				z(i.ys, Math.max(o.maxY + 140, p.y + p.height, m.y + m.height))
			];
			mi(i, r, n), a.removePorts(t, r, n);
			let g = a.reroute(t, r, _[n], !1, void 0, 0, 0, 0, !0, .62, f, h, wi), v = r;
			if (!g.skipped && g.path) {
				let e = P(t, n, g.path, 0), r = e.turns, i = e.sharedLen + e.unsharedLen, a = e.sharedLen > s.sharedLen + 1, o = e.unrelCross < s.unrelCross || e.unrelCross === s.unrelCross && e.sharedCross < s.sharedCross, u = o ? (e.unrelCross < s.unrelCross || s.sharedCross - e.sharedCross >= 3) && e.sharedLen > s.sharedLen + 100 && e.sharedLen >= i * .45 ? Math.max(l, 3) : e.sharedLen > s.sharedLen + 1 ? Math.max(l, 2) : l : l;
				(a || o) && e.unrelCross <= s.unrelCross && e.sharedCross <= s.sharedCross && r <= u && i <= c * 1.25 + 100 && (v = g.path);
			}
			pi(i, v, n), a.recordPorts(t, v, n), b.set(t.id, v), x[n] = v, v !== r && (L[n] = F(v));
		}
	}
	return Ua(Da(b, i, r, e, t, n), b, i);
}
// src/scene/text.ts
var ao = 11.5, oo = (e) => e === " " || e === "\n" || p(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function so(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var co = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), lo = 12, uo = /^[([{（「『【〈《〔]+$/, fo = /^(.+?)([([{（「『【〈《〔]+)$/, po = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, mo = (e) => e === " " || e === "\n";
function ho(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !mo(r) && !uo.test(t)) {
			let e = fo.exec(t);
			if (e?.[1] && e[2]) return [e[1], e[2]];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !mo(t) && !mo(e) && po.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) uo.test(e) ? i += e : i ? (mo(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
function go(e, t, n, r = "normal", i = d) {
	if (i(e, t, r) <= n) return e;
	let a = "";
	for (let o of e) {
		if (i(`${a + o}…`, t, r) > n) break;
		a += o;
	}
	return `${r === "mono" ? a : a.trimEnd()}…`;
}
function _o(e, t, n, r = 3, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return [];
	let s = [], c = "", l, u = 0, f = 0, p = "", m = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = so(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && f === 1 && !co.has(p);
			(l === "other" || u >= lo || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && m(), c += e, u++, f = r === "hiragana" ? l === "hiragana" ? f + 1 : l === "kanji" ? 1 : 2 : 0, p = e, l = r;
		} else oo(e) ? (m(), s.push(e), l = void 0) : (l !== "other" && m(), c += e, l = "other");
	}
	m();
	let h = ho(s), g = [], _ = "";
	for (let e = 0; e < h.length; e++) {
		let o = h[e] ?? "";
		if (!_ && o === " ") continue;
		let s = _ + o;
		if (o === "\n" || _ && a(s, t, i) > n) {
			if (g.length + 1 >= r) {
				let r = (_ + h.slice(e).join("")).trim().replace(/\n/g, " ");
				return g.push(go(r, t, n, i, a)), g;
			}
			g.push(go(_.trimEnd(), t, n, i, a)), _ = o === " " || o === "\n" ? "" : o;
		} else _ = s;
	}
	return _.trim() && g.push(go(_.trim(), t, n, i, a)), g;
}
function vo(e, t, n, r, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return !1;
	if (r <= 1 && !o.includes("\n")) return go(o, t, n, i, a) !== o;
	if (!o.includes("\n") && a(o, t, i) <= n) return !1;
	let s = _o(o, t, n, r, i, a).join(""), c = o.replace(/\s+/g, "");
	return s.replace(/\s+/g, "") !== c;
}
// src/scene/paint.ts
var yo = {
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
}, bo = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function xo(e, t = !1) {
	return Math.max(40, e - bo.inset - (t ? bo.iconOffset : 0) - bo.endGap);
}
yo.borderStrong;
// src/scene/rails.ts
var So = 20, Co = 12, wo = 96;
function To(e, t = hn(e.rect, e.icon)) {
	let n = Math.max(t.width + 24, wo), r = t.y - Co;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
function Eo(e) {
	let t = Sr(lr(e, 0), .5);
	return {
		x: t.x,
		y: t.y - So,
		anchor: "middle"
	};
}
var Do = 10;
function Oo(e, t, n, r) {
	let i = [];
	for (let a of e) {
		let e = t[n.get(a) ?? -1], o = e ? void 0 : r.get(a), s = e ? hn(e.rect, e.icon) : o;
		if (!s) continue;
		let c = lr(s, 0), l = Array.from({ length: 25 }, (e, t) => Sr(c, t / 24)), u = l.map((e) => e.x), d = l.map((e) => e.y), f = Math.max(Math.min(...u) - Do, s.x + s.width / 2 + 1), p = Math.min(...d) - Do, m = Math.max(...u) + Do, h = Math.min(Math.max(...d) + Do, s.y + s.height / 2 - 1);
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
var ko = /* @__PURE__ */ new Map();
function Ao(e) {
	let t = _o(e.label, 14, e.rect.width, 2, "bold"), n = 0;
	for (let e = 0; e < t.length; e++) {
		let r = d(t[e], 14, "bold");
		r > n && (n = r);
	}
	return {
		labelW: n,
		subW: e.sub ? d(e.sub, ao) : 0,
		wrapped: t.length > 1
	};
}
function jo(e, t = To(e), n = hn(e.rect, e.icon)) {
	let r = n.y + n.height, i = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, a = ko.get(i);
	if (a === void 0) {
		let { labelW: t, subW: n } = Ao(e);
		a = Math.max(t + 8, n > 0 ? n + 8 : 0), ko.size > 4096 && ko.clear(), ko.set(i, a);
	}
	let o = Math.min(e.rect.width, Math.max(t.width, a));
	return {
		x: n.x + n.width / 2 - o / 2,
		y: r,
		width: o,
		height: t.y + t.height - r
	};
}
function Mo(e) {
	let t = hn(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = Ao(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function No(e) {
	let t = hn(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, Mo(e)];
}
function Po(e, t) {
	let n = e.icon ? hn(e.rect, e.icon) : e.rect, r = t.icon ? hn(t.rect, t.icon) : t.rect, i = {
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
function Fo(e, t, n = !1) {
	let r = n ? bo.iconOffset : 0, i = xo(t.width, n), a = _o(e, bo.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => d(e, bo.size))) : Math.min(d(e, bo.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + bo.inset - 4,
		y: t.y + bo.baseline - bo.size - 2,
		width: c + 8,
		height: bo.size + 10 + (o - 1) * bo.lineHeight
	};
}
var Io = /* @__PURE__ */ new WeakMap();
function Lo(e, t) {
	let n = Io.get(t.groups);
	if (n?.d === e) return n.r;
	let r = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [Fo(e.label, n, !!e.icon)] : [];
	});
	return Io.set(t.groups, {
		d: e,
		r
	}), r;
}
var Ro = 25, zo = 8;
function Bo(e, t, n = hn(e.rect, e.icon)) {
	return {
		x: t.x,
		y: n.y - Ro - zo,
		width: t.width,
		height: 28
	};
}
function Vo(e, t) {
	let r = d(go(e, n, 188), n);
	return {
		x: (t.anchor === "middle" ? t.x - r / 2 : t.anchor === "start" ? t.x : t.x - r) - 2,
		y: t.y - n,
		width: r + 4,
		height: n * 1.3
	};
}
var Ho = 7, Uo = 30, Wo = 15, Go = 20, Ko = 28, qo = 2, Jo = 6, Yo = 220, Xo = 160, Zo = 60, Qo = 4, $o = [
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
function es(e, t, r, i = [], a = []) {
	let o = r.flatMap((e) => e.points.slice(0, -1).flatMap((t, n) => {
		let r = e.points[n + 1];
		return r ? [{
			rail: e,
			a: t,
			b: r
		}] : [];
	})), s = a.map((e) => ({
		x: e.x - Wo,
		y: e.y - Wo,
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
		let c = d(go(a.label, n, 188), n), l = a.rail.points.slice(0, -1).flatMap((e, t) => {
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
			}, g = Er(h, qo), _ = h.x + h.width, v = h.y + h.height, y = h.x + h.width / 2, b = h.y + h.height / 2, { x, y: S } = d.p, C = b < S, w = y < x, T = f ? Math.max(0, C ? S - v : h.y - S) : Math.max(0, w ? x - _ : h.x - x), E = Math.min(S, b), D = Math.max(S, b), O = Math.min(x, y), k = Math.max(x, y), A = l;
			for (let e of t) _n(h, e) && (A += 300);
			for (let e of u) _n(h, e) && (A += 200);
			for (let e of s) _n(h, e) && (A += 60);
			let j = (e, t, n, r, i, a) => {
				if (e > t + .5 && e < n - .5) A += Yo;
				else if (r ? e <= i : e >= a) {
					let t = r ? i - e : e - a;
					t < T ? A += Xo : t <= T + Qo && (A += Zo);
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
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = $o.map((t) => ({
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
					Math.max(o, c) < d || Math.min(o, c) > p || (g.push(i), h(i - Jo - u), h(i + Jo + u));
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
				h(r + u + Jo), h(s - u - Jo);
			}
			let u = (t, i, a) => h(t, i, a, e, n, r);
			for (let { x: n, y: r, extraCost: i, isMid: a } of l) {
				for (let a of [
					Ho,
					13,
					19
				]) {
					let o = e.fitCost + i + (a === Ho ? 0 : a === 13 ? 1 : 2);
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
					y: r - Uo,
					anchor: "middle"
				}, n - c / 2, e.fitCost + i + 8), t && a && s.length > 0) {
					let t = Math.max(e.fitCost, 2);
					u({
						x: n,
						y: r - Go,
						anchor: "middle"
					}, n - c / 2, t), u({
						x: n,
						y: r + Ko,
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
var ts, ns = /* @__PURE__ */ new WeakMap();
function rs(e) {
	let t = ns.get(e);
	if (t) return t;
	let n = Rt(e), r = kt(e.groups), i = kt(e.nodes), a = new Map(e.nodes.map((e) => [e.id, e])), o = Bt(e), s = /* @__PURE__ */ new Map(), c = (e, t, n) => {
		let r = s.get(e);
		r || (r = /* @__PURE__ */ new Map(), s.set(e, r)), r.set(t, (r.get(t) ?? 0) | (n ? 2 : 1));
	};
	for (let e of n) {
		let t = Ft(e.from, e.to);
		c(t, e.from, e.direction === "bidirectional"), c(t, e.to, !0);
	}
	let l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
	for (let t of e.steps) {
		for (let e of zt(t, u)) {
			let t = Ft(e.from, e.to);
			c(t, e.from, e.direction === "bidirectional"), c(t, e.to, !0);
		}
		if (o.size > 0) {
			for (let e of t.statics) if (e.from === e.to && e.label && o.has(e.from)) {
				let t = l.get(e.from);
				(!t || e.label.length > t.length) && l.set(e.from, e.label);
			}
		}
	}
	let d = /* @__PURE__ */ new Map();
	for (let t of e.groups) d.set(t.id, Nt(r, r.get(t.id)).length);
	return t = {
		c: n,
		gp: r,
		np: i,
		dn: a,
		lp: o,
		ll: l,
		em: s,
		gd: d
	}, ns.set(e, t), t;
}
function is(e) {
	return rs(e).c;
}
function as(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function os(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${as(e.station)}|${as(e.area)}|${as(e.labelArea)}|${+!!e.hasLoop}|${as(e.badge)}|${as(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${as(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(as),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.bundleFrom ?? ""}:${e.bundleTo ?? ""}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function ss(...e) {
	let t = os(...e);
	return ts?.key !== t && (ts = {
		key: t,
		found: io(...e)
	}), ts.found;
}
function cs(e, t, n, r) {
	let i = rs(e), a = new Map(n.map((e, t) => [e.id, t])), o = e.groups.flatMap((e) => {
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
		return t = Nt(l, n).flatMap((e) => s.get(e) ?? []), h.set(e, t), t;
	}, _ = [], v = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = a.get(e.from), r = a.get(e.to);
		if (n === void 0 || r === void 0) return;
		let i = `c${t}`, o = Ft(e.from, e.to), s = p.get(o), c = s?.get(e.from) === 3, l = s?.get(e.to) === 3, u = g(e.from), d = g(e.to), f = new Set(d), m = u.find((e) => f.has(e)), h = m === void 0 ? /* @__PURE__ */ new Set([...u, ...d]) : /* @__PURE__ */ new Set([...u.slice(0, u.indexOf(m) + 1), ...d.slice(0, d.indexOf(m) + 1)]);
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
	let y = Lo(e, t), b = f.size > 0 ? Oo(f, n, a, c) : [], x = [];
	for (let [e, t] of i.ll) {
		let r = n[a.get(e) ?? -1], i = r ? hn(r.rect, r.icon) : c.get(e);
		i && x.push(Vo(t, Eo(i)));
	}
	let S = [...n.map((e) => {
		let n = hn(e.rect, e.icon), r = To(e, n), i, a = d.get(e.id);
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
			labelArea: jo(e, r, n),
			hasLoop: f.has(e.id),
			badge: Bo(e, r, n),
			...i ? { mountedAxis: i } : {}
		};
	}), ...m.map((e) => ({
		station: e.rect,
		area: e.rect,
		badge: e.rect,
		groupBorder: e.rect,
		...f.has(e.id) ? { hasLoop: !0 } : {}
	}))], C = o.map((e) => ({
		rect: e.rect,
		depth: i.gd.get(e.id) ?? 0
	})), w = [
		...y,
		...b,
		...x
	], T;
	if (us) {
		let e = /* @__PURE__ */ new Set();
		for (let t of us.moved) {
			let n = a.get(t);
			n !== void 0 && e.add(n);
		}
		let t = new Set(_.filter((t) => e.has(t.from) || e.has(t.to)).map((e) => e.id)), n = ts ? us.onGrid(ts.found) : void 0;
		T = us.route(S, C, w, _, n ?? /* @__PURE__ */ new Map(), t);
	} else T = ss(S, C, w, _);
	let E = /* @__PURE__ */ new Map(), D = (e) => {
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
				route: Po(n, r),
				shared: []
			});
		}
	}
	return {
		rails: E,
		le: {
			n,
			g: o,
			w
		},
		groupRects: c,
		loopNodes: f
	};
}
var ls, us;
function ds(e, t) {
	let n = us;
	us = {
		moved: new Set(e),
		route: ro,
		onGrid: Ha
	};
	try {
		return t();
	} finally {
		us = n;
	}
}
function fs() {
	return {
		routed: ls,
		found: ts
	};
}
function ps(e) {
	ls = e.routed, ts = e.found;
}
function ms(e, t, n, r) {
	let i = r ?? is(e);
	if (us) return cs(e, t, n, i);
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
		a.push(`${r.id}\x1f${r.parentId ?? ""}\x1f${r.label}\x1f${as(t.groups[r.id])}`);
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
	return ls?.key !== o && (ls = {
		key: o,
		routed: cs(e, t, n, i)
	}), ls.routed;
}
var hs = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = ms(e, t, n, r);
	}
	railOf(e, t) {
		if (e.id === t.id) return lr(e.icon ? hn(e.rect, e.icon) : e.rect, 0);
		let n = this.#e.rails.get(Ft(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : br(n.route) : Po(e, t);
	}
	attachLabels(e, t, n = []) {
		if (!e.some((e) => e.label)) return;
		let r = new Map(t.map((e) => [e.id, e])), i = [], a = e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = r.get(e.from), n = t ? hn(t.rect, t.icon) : this.#e.groupRects.get(e.from);
					n && (e.labelAt = Eo(n));
				}
				return;
			}
			if (!("points" in e.path) || (i.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(Ft(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
			return {
				label: e.label,
				rail: e.path,
				shared: n
			};
		});
		if (!this.#e.sw && this.#e.le) {
			let { n: e, g: t, w: n } = this.#e.le;
			this.#e.sw = [...e.flatMap(No), ...n], this.#e.gb = t.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
		let o = es(a, this.#e.sw ?? [], i, this.#e.gb ?? [], n);
		e.forEach((e, t) => {
			let n = o[t];
			n && (e.labelAt = n);
		});
	}
}, gs = /* @__PURE__ */ new WeakMap();
function _s(e, t, n) {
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
	let o = is(e), s = new hs(e, t, r, o), c = fs(), l = (e) => {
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
		let e = gs.get(n);
		e || (e = new Set(n.map(([e, t]) => `${e} > ${t}`)), gs.set(n, e)), d = 0;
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
		...Xt(u),
		...d === void 0 ? {} : { flowAgainst: d },
		pin: () => ps(c)
	};
}
function vs(e, t, n, r) {
	let { pin: i, ...a } = ds(n, () => _s(e, t, r));
	return a;
}
Ht(_s), Gt(vs);
// src/skill/lines.ts
var ys = (e) => e.replace(/\p{Cc}+/gu, (e) => /^\t+$/.test(e) ? e : " "), bs = (e) => e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", xs = 1, Ss = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function Cs(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
function ws(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function Ts(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${Cs(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var Es = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], Ds = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, Os = (e, t) => Ds(e.y, e.height, t.y, t.height), ks = (e, t) => Ds(e.x, e.width, t.x, t.width);
function As(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => Os(n, e.rect)), o = r.filter((e) => ks(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + xs), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - xs), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + xs), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - xs), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${Ts(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${Es(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${Ts(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${Es(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function js(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			x: Math.round(n.x),
			y: Math.round(n.y)
		}] : [];
	}), i = ws(r.map((e) => e.x)), a = ws(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${Ss(i.length, "column")} x ${Ss(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function Ms(e) {
	if (!en(e)) return [];
	let t = sn(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function Ns(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), r = n[0];
	if (!r || n.length !== e.members.length || n.some((e, t) => n.some((n, r) => t < r && _n(e, n)))) return "unaligned";
	let i = (e, t) => Math.abs(e - t) <= xs;
	return n.every((e) => i(e.y, r.y) && i(e.height, r.height)) ? "aligned row" : n.every((e) => i(e.x, r.x) && i(e.width, r.width)) ? "aligned column" : "unaligned";
}
function Ps(e, t) {
	let n = Ms(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = Ns(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function Fs(e) {
	if (e.nodes.length === 0) return [];
	let t = nr(e), n = [], r = At(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []), o = {
		xs: ws(a.map((e) => e.x)),
		ys: ws(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = js(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${Ss(o.xs.length, "column")} x ${Ss(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = kt(e.groups), s = (t) => e.nodes.filter((e) => Nt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? js(r, t.nodes, o) : void 0, c = `zone ${i(e)} (${e.id})`;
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
			let t = As(e, c);
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${t ? `: ${t}` : ""}`);
		}
		for (let t of c) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let o of e.groups) {
					if (o.id === t.zone.id || !Nt(a, o.id).includes(t.zone.id)) continue;
					let c = s(o.id).flatMap((e) => r.columnOf.get(e.id) ?? []), l = s(o.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (c.length === 0) continue;
					let u = e.groups.find((e) => e.id === o.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${Cs(c, "column")}, ${Cs(l, "row")}`);
				}
			}
		}
	}
	let s = Mt(e), c = jt(e.groups), l = (t) => {
		let n = s.get(t) ?? c.get(t), r = n === void 0 ? void 0 : e.groups.find((e) => e.id === n);
		return r ? i(r) : void 0;
	};
	for (let r of Rt(e)) {
		let [e] = qn([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let i = Math.round(e.bx - e.ax), a = Math.round(e.by - e.ay), o = i > 0 ? "right" : "left", s = Math.abs(a) < xs ? `${o}, level` : Math.abs(i) < xs ? `straight ${a > 0 ? "down" : "up"}` : `${a > 0 ? "down" : "up"} and ${o}`, [c, u] = [l(r.from), l(r.to)], d = c === u ? "" : c && u ? `, from ${c} into ${u}` : u ? `, into ${u}` : `, out of ${c}`;
		n.push(`${r.from} ${bs(r)} ${r.to}: ${s}${d}`);
	}
	return n.push(...Ps(e, t)), n;
}
// src/skill/layoutReport.ts
var Is = 4, Ls = 1.5, Rs = 3, zs = 10, Bs = (e) => new Set(e.map(Math.round)).size, Vs = (e) => Bs(e.map((e) => e.x)), Hs = (e) => Bs(e.map((e) => e.y)), Us = (e) => `${Vs(e)} x ${Hs(e)}`, Ws = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function Gs(e, t) {
	let n = Mt(e), r = jt(e.groups), i = At(e.groups), a = new Map([...i.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, i.length + t])]), o = (e) => a.get(e) ?? 0, s = new Map(i.map((e) => [e.id, `"${e.label || e.id}"`])), c = (e) => s.get(e) ?? e, l = (e) => {
		let t = (e) => n.get(e) ?? r.get(e) ?? e, [i = "", a = ""] = [t(e.from), t(e.to)].sort((e, t) => o(e) - o(t));
		return {
			key: Pt(i, a),
			rank: [o(i), o(a)],
			text: i === a ? c(i) : `${c(i)}–${c(a)}`
		};
	}, u = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [l(e), l(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Pt(t.key, r.key), a = u.get(i);
		a ? a.count++ : u.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...u.values()].sort((e, t) => t.count - e.count);
}
function Ks(e, t, n) {
	let r = e.find((e) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from), i = r ? bs(r) : "-->";
	return `${t.from} ${i} ${t.to} points back: it closes the loop ${t.loop.join(" → ")}, which the lines before it set out, so it does not set where the two stand. ${t.from} stands in column ${n(t.from)}, and ${t.to} in column ${n(t.to)}.`;
}
function qs(e) {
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
function Js(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = nr(e), n = Rt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = vn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = qn(Kn(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !Yn(e, t) && Xn(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? bs(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${Ws(o, s)}), ${Vs(i)} columns x ${Hs(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = kt(e.groups), h = (t) => e.nodes.filter((e) => Nt(m, e.parentId).includes(t)), g = At(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0);
	g.length > 0 && p.push(`layout: zones, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${Us(t)}`).join(", ")}`);
	let _ = Ms(e);
	if (_.length > 0) {
		let e = _.map((e) => {
			let n = qs(e), r = Ns(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = Gs(e, l), n = t.slice(zs), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, zs).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * Ls && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let n = e.nodes.filter((e) => e.parentId === t.id).flatMap((e) => r(e.id));
		n.length >= Is && Vs(n) === 1 && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${n.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => Math.round(e.x)))].sort((e, t) => e - t), b = (e) => y.indexOf(Math.round(t.nodes[e]?.x ?? NaN)) + 1;
	for (let r of zn(e)) t.nodes[r.from] && t.nodes[r.to] && v.push({
		code: "back-edge",
		message: Ks(n, r, b)
	});
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, Rs).join("; ")}${f > Rs ? "; and more" : ""}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var Ys = d, Xs = 14, Zs = 16, Qs = 414, $s = 180, ec = 2, tc = 4, nc = 4, rc = 202, ic = {
	withLabel: 54,
	bare: 26
}, ac = 18, oc = 15, sc = 12.5, cc = 440, lc = 15;
function uc(e) {
	let t = v(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => go(e, sc, cc, "mono", Ys)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? go(o, sc, 412, "mono", Ys) : "", c = s ? 30 : 0, l = (e) => Ys(e, sc, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + tc + 26,
		height: c + 21 + (r.length - 1) * 19 + lc
	};
}
function dc(e) {
	let t = 0;
	for (let n of e) n === "…" && t++;
	return t;
}
function fc(e, t, n) {
	let r = _o(e, 14, t, nc, "normal", Ys), i = r.length;
	if (e.includes("\n") || i < 2) return r;
	let a = dc(e);
	if (dc(r.join("")) > a || n >= t) return r;
	let o = r, s = n, c = t;
	for (let t = 0; t < 8; t++) {
		let t = (s + c) / 2, n = _o(e, 14, t, nc, "normal", Ys);
		n.length <= i && dc(n.join("")) <= a ? (o = n, c = t) : s = t;
	}
	return o;
}
var pc = .25;
function mc(e, t) {
	let n = _o(e, 14, t, nc, "normal", Ys);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => Ys(e[e.length - 1] ?? "", 14, "normal") < pc * t;
	if (!r(n)) return n;
	let i = dc(e);
	for (let a = t - 6; a >= Math.max(rc, t * .55); a -= 6) {
		let t = _o(e, 14, a, nc, "normal", Ys);
		if (t.length !== n.length || dc(t.join("")) > i) break;
		if (!r(t)) return t;
	}
	return n;
}
var hc = (e) => e.reduce((e, t) => Math.max(e, Ys(t, 14, "normal")), 0);
function gc(e, t, n) {
	let r = t > 0 ? (e ? ic.withLabel : ic.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + ac
	};
	let i = r === void 0 ? Zs : r + oc;
	return {
		offsetY: i,
		height: i + n + Zs
	};
}
function _c(e) {
	let t = vc(e), n = e.code ? v(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: dc((t?.descLines ?? []).join("")) > dc(e.description ?? ""),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function vc(e) {
	let t = e.code ? uc(e.code) : void 0, n = e.label ? go(e.label, 15, Qs, "bold", Ys) : "", r = n ? Ys(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + ec : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : Xs, l = (e) => Math.max(t ? $s : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? hc(e) + ec : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(Qs, s - ec);
		u = fc(e.description, t, rc), u = mc(e.description, Math.max(s, hc(u) + ec) - ec);
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = gc(n !== "", u.length, t?.height), p = l(u), m = {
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
var yc = (e, t, n, r) => go(e, t, n, r) !== e;
function bc(e, t) {
	let n = [], r = cn.width;
	for (let t of e.nodes) vo(t.label, 14, r, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && yc(t.sub, 11.5, r) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && yc(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && vo(r.label, bo.size, xo(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		for (let e of t.states) e.badge && yc(e.badge, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e.target,
			text: e.badge
		});
		for (let e of t.statics) e.label && yc(e.label, 11.5, 188) && n.push({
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
			}, i = _c(e);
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
var xc = 3, Sc = (e) => `step ${e.index + 1} "${e.title}"`, Cc = (e) => `animate ${e.from} ${bs(e)} ${e.to}`;
function wc(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${Sc(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${e.from} ${t ? bs(t) : "-->"} ${e.to} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function Tc(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${Sc(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${Sc(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${Sc(t)}: ${Cc(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${Sc(t)}: ${Cc(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= xc && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? nr(e) : void 0;
	for (let t of bc(e, i)) n("text-cut", wc(t, e));
	return t;
}
// src/skill/check.ts
var Ec = "Usage: node dav-check.mjs [--write] [--detail] [--map] <file.dav>...", Dc = [
	"--write",
	"--detail",
	"--map"
], Oc = 0, kc = 1, Ac = 2;
function jc(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${y(e, n)}:${r}`;
}
function Mc(e, t, n) {
	return ys(`${e}:${jc(t, n.from)}: ${n.severity} ${n.code}: ${vt(n)}`);
}
function Nc(n, r, i, a) {
	let o = e(n, "utf8").replace(/^﻿/, "");
	if (r) {
		let e = Ct(o);
		e !== o && (t(n, e), o = e);
	}
	let { document: s, diagnostics: c } = ut(o), l = (e) => console.log(ys(e));
	for (let e of c) l(Mc(n, o, e));
	let u = i && c.length === 0 ? Tc(s) : [];
	for (let e of u) l(`${n}: hint ${e.code}: ${e.message}`);
	if (i && c.length === 0) {
		let { summary: e, notes: t } = Js(s);
		for (let t of e) l(`${n}: ${t}`);
		for (let e of t) l(`${n}: note ${e.code}: ${e.message}`);
	}
	if (a && c.length === 0) for (let e of Fs(s)) l(`${n}: map: ${e}`);
	if (c.length === 0 && u.length === 0) {
		let { nodes: e, steps: t } = s, r = Rt(s);
		l(`${n}: ok (${e.length} nodes, ${r.length} edges, ${t.length} steps)`);
	}
	return c.length === 0 && u.length === 0;
}
function Pc(e, t = Ec) {
	if (e.includes("--help") || e.includes("-h")) return console.log(t), Oc;
	let n = e.filter((e) => !Dc.includes(e));
	if (n.length === 0 || n.some((e) => e.startsWith("-"))) return console.error(t), Ac;
	let r = !0;
	for (let t of n) try {
		let n = (t) => e.includes(t);
		Nc(t, n("--write"), n("--detail"), n("--map")) || (r = !1);
	} catch (e) {
		return console.error(`${t}: ${e instanceof Error ? e.message : String(e)}`), Ac;
	}
	return r ? Oc : kc;
}
// src/skill/checkEntry.ts
process.exitCode = Pc(process.argv.slice(2));
