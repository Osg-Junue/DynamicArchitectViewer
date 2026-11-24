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
		return typeof e != "function" && (e = U.match(e)), (t) => {
			let n = e(t);
			return n === void 0 ? null : [this, n];
		};
	}
};
V.closedBy = new V({ deserialize: (e) => e.split(" ") }), V.openedBy = new V({ deserialize: (e) => e.split(" ") }), V.group = new V({ deserialize: (e) => e.split(" ") }), V.isolate = new V({ deserialize: (e) => {
	if (e && e != "rtl" && e != "ltr" && e != "auto") throw RangeError("Invalid value for isolate: " + e);
	return e || "auto";
} }), V.contextHash = new V({ perNode: !0 }), V.lookAhead = new V({ perNode: !0 }), V.mounted = new V({ perNode: !0 });
var H = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[V.mounted.id];
	}
}, ee = Object.create(null), U = class e {
	constructor(e, t, n, r = 0) {
		this.name = e, this.props = t, this.id = n, this.flags = r;
	}
	static define(t) {
		let n = t.props && t.props.length ? Object.create(null) : ee, r = +!!t.top | (t.skipped ? 2 : 0) | (t.error ? 4 : 0) | (t.name == null ? 8 : 0), i = new e(t.name || "", n, t.id, r);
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
U.none = new U("", Object.create(null), 0, 8);
var te = class e {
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
			n.push(r ? new U(e.name, r, e.id, e.flags) : e);
		}
		return new e(n);
	}
}, ne = /* @__PURE__ */ new WeakMap(), re = /* @__PURE__ */ new WeakMap(), W;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(W ||= {});
var ie = class e {
	constructor(e, t, n, r, i) {
		if (this.type = e, this.children = t, this.positions = n, this.length = r, this.props = null, i && i.length) {
			this.props = Object.create(null);
			for (let [e, t] of i) this.props[typeof e == "number" ? e : e.id] = t;
		}
	}
	toString() {
		let e = H.get(this);
		if (e && !e.overlay) return e.tree.toString();
		let t = "";
		for (let e of this.children) {
			let n = e.toString();
			n && (t && (t += ","), t += n);
		}
		return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (t.length ? "(" + t + ")" : "") : t;
	}
	cursor(e = 0) {
		return new ve(this.topNode, e);
	}
	cursorAt(e, t = 0, n = 0) {
		let r = new ve(ne.get(this) || this.topNode);
		return r.moveTo(e, t), ne.set(this, r._tree), r;
	}
	get topNode() {
		return new ue(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = ce(ne.get(this) || this.topNode, e, t, !1);
		return ne.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = ce(re.get(this) || this.topNode, e, t, !0);
		return re.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return _e(this, e, t);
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
		return this.children.length <= 8 ? this : Ce(U.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(U.none, t, n, r)));
	}
	static build(e) {
		return be(e);
	}
};
ie.empty = new ie(U.none, [], [], 0);
var ae = class e {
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
}, oe = class e {
	constructor(e, t, n) {
		this.buffer = e, this.length = t, this.set = n;
	}
	get type() {
		return U.none;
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
		for (let s = e; s != t && !(se(i, r, a[s + 1], a[s + 2]) && (o = s, n > 0)); s = a[s + 3]);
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
function se(e, t, n, r) {
	switch (e) {
		case -2: return n < t;
		case -1: return r >= t && n < t;
		case 0: return n < t && r > t;
		case 1: return n <= t && r > t;
		case 2: return r > t;
		case 4: return !0;
	}
}
function ce(e, t, n, r) {
	for (; e.from == e.to || (n < 1 ? e.from >= t : e.from > t) || (n > -1 ? e.to <= t : e.to < t);) {
		let t = !r && e instanceof ue && e.index < 0 ? null : e.parent;
		if (!t) return e;
		e = t;
	}
	let i = r ? 0 : W.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof ue && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var le = class {
	cursor(e = 0) {
		return new ve(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = de(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return de(this, e, t, n);
	}
	resolve(e, t = 0) {
		return ce(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return ce(this, e, t, !0);
	}
	matchContext(e) {
		return fe(this.parent, e);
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
}, ue = class e extends le {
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
				if (a & W.EnterBracketed && l instanceof ie && (d = H.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || se(i, r, u, u + l.length)) {
					if (l instanceof oe) {
						if (a & W.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new me(new pe(o, l, t, u), null, e);
					} else if (a & W.IncludeAnonymous || !l.type.isAnonymous || ye(l)) {
						let s;
						if (!(a & W.IgnoreMounts) && (s = H.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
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
		if (!(r & W.IgnoreOverlays) && (i = H.get(this._tree)) && i.overlay) {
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
function de(e, t, n, r) {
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
function fe(e, t, n = t.length - 1) {
	for (let r = e; n >= 0; r = r.parent) {
		if (!r) return !1;
		if (!r.type.isAnonymous) {
			if (t[n] && t[n] != r.name) return !1;
			n--;
		}
	}
	return !0;
}
var pe = class {
	constructor(e, t, n, r) {
		this.parent = e, this.buffer = t, this.index = n, this.start = r;
	}
}, me = class e extends le {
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
		return new ie(this.type, e, t, this.to - this.from);
	}
	toString() {
		return this.context.buffer.childString(this.index);
	}
};
function he(e) {
	if (!e.length) return null;
	let t = 0, n = e[0];
	for (let r = 1; r < e.length; r++) {
		let i = e[r];
		(i.from > n.from || i.to < n.to) && (n = i, t = r);
	}
	let r = n instanceof ue && n.index < 0 ? null : n.parent, i = e.slice();
	return r ? i[t] = r : i.splice(t, 1), new ge(i, n);
}
var ge = class {
	constructor(e, t) {
		this.heads = e, this.node = t;
	}
	get next() {
		return he(this.heads);
	}
};
function _e(e, t, n) {
	let r = e.resolveInner(t, n), i = null;
	for (let e = r instanceof ue ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = H.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new ue(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(ce(o, t, n, !1));
		}
	}
	return i ? he(i) : r;
}
var ve = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~W.EnterBracketed, e instanceof ue) this.yieldNode(e);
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
		return e ? e instanceof ue ? (this.buffer = null, this.yieldNode(e)) : (this.buffer = e.context, this.yieldBuf(e.index, e.type)) : !1;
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
			if (this.mode & W.IncludeAnonymous || e instanceof oe || !e.type.isAnonymous || ye(e)) return !1;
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
		for (let e = n; e < this.stack.length; e++) t = new me(this.buffer, t, this.stack[e]);
		return this.bufferNode = new me(this.buffer, t, this.index);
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
		if (!this.buffer) return fe(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return fe(this._tree, e, r);
			let a = n[t.buffer[this.stack[i]]];
			if (!a.isAnonymous) {
				if (e[r] && e[r] != a.name) return !1;
				r--;
			}
		}
		return !0;
	}
};
function ye(e) {
	return e.children.some((e) => e instanceof oe || !e.type.isAnonymous || ye(e));
}
function be(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = R, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new ae(t, t.length) : t, s = n.types, c = 0, l = 0;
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
			O = new oe(t, C - k.start, n), A = k.start - e;
		} else {
			let e = o.pos - w;
			o.next();
			let t = [], s = [], c = x >= a ? x : -1, h = 0, g = C, _ = T;
			for (; o.pos > e;) c >= 0 && o.id == c && o.size >= 0 ? (o.end <= g - r && (p(t, s, S, h, o.end, g, c, _, E), h = t.length, g = o.end, _ = l), o.next()) : b > 2500 ? d(S, e, t, s) : (c >= 0 && o.size == -1 && i[o.id].type == n.types[c] && (h < t.length && p(t, s, S, h, o.end, g, c, _, E), h = t.length + 1, g = o.start, _ = l), u(S, e, t, s, c, b + 1));
			if (c >= 0 && h > 0 && h < t.length && p(t, s, S, h, S, g, c, _, E), t.reverse(), s.reverse(), c > -1 && h > 0) {
				let e = f(D, E);
				O = Ce(D, t, s, 0, t.length, 0, C - S, e, e);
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
			i.push(new oe(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e, t) {
		return (n, r, i) => {
			let a = 0, o = n.length - 1, s, c;
			if (o >= 0 && (s = n[o]) instanceof ie) {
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
		return new ie(e, t, n, r, o);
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
	return new ie(s[e.topID], _.reverse(), v.reverse(), y);
}
var xe = /* @__PURE__ */ new WeakMap();
function Se(e, t) {
	if (!e.isAnonymous || t instanceof oe || t.type != e) return 1;
	let n = xe.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof ie)) {
				n = 1;
				break;
			}
			n += Se(e, r);
		}
		xe.set(t, n);
	}
	return n;
}
function Ce(e, t, n, r, i, a, o, s, c) {
	let l = 0;
	for (let n = r; n < i; n++) l += Se(e, t[n]);
	let u = Math.ceil(l * 1.5 / 8), d = [], f = [];
	function p(t, n, r, i, o) {
		for (let s = r; s < i;) {
			let r = s, l = n[s], m = Se(e, t[s]);
			for (s++; s < i; s++) {
				let n = Se(e, t[s]);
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
				d.push(Ce(e, t, n, r, s, l, i, null, c));
			}
			f.push(l + o - a);
		}
	}
	return p(t, n, r, i, 0), (s || c)(d, f, o);
}
var we = class {
	startParse(e, t, n) {
		return typeof e == "string" && (e = new Te(e)), n = n ? n.length ? n.map((e) => new B(e.from, e.to)) : [new B(0, 0)] : [new B(0, e.length)], this.createParse(e, t || [], n);
	}
	parse(e, t, n) {
		let r = this.startParse(e, t, n);
		for (;;) {
			let e = r.advance();
			if (e) return e;
		}
	}
}, Te = class {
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
var Ee = class e {
	constructor(e, t, n, r, i, a, o, s, c, l = 0, u) {
		this.p = e, this.stack = t, this.state = n, this.reducePos = r, this.pos = i, this.score = a, this.buffer = o, this.bufferBase = s, this.curContext = c, this.lookAhead = l, this.parent = u;
	}
	toString() {
		return `[${this.stack.filter((e, t) => t % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
	}
	static start(t, n, r = 0) {
		let i = t.parser.context;
		return new e(t, [], n, r, r, 0, [], 0, i ? new De(i, i.start) : null, 0, null);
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
		for (let t = new Oe(this);;) {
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
			let t = new De(this.curContext.tracker, e);
			t.hash != this.curContext.hash && this.emitContext(), this.curContext = t;
		}
	}
	setLookAhead(e) {
		return e <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = e, !0);
	}
	close() {
		this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
	}
}, De = class {
	constructor(e, t) {
		this.tracker = e, this.context = t, this.hash = e.strict ? e.hash(t) : 0;
	}
}, Oe = class {
	constructor(e) {
		this.start = e, this.state = e.state, this.stack = e.stack, this.base = this.stack.length;
	}
	reduce(e) {
		let t = e & 65535, n = e >> 19;
		n == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (n - 1) * 3;
		let r = this.start.p.parser.getGoto(this.stack[this.base - 3], t, !0);
		this.state = r;
	}
}, ke = class e {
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
function Ae(e, t = Uint16Array) {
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
var je = class {
	constructor() {
		this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
	}
}, Me = new je(), Ne = class {
	constructor(e, t) {
		this.input = e, this.ranges = t, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = Me, this.rangeIndex = 0, this.pos = this.chunkPos = t[0].from, this.range = t[0], this.end = t[t.length - 1].to, this.readNext();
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
		if (t ? (this.token = t, t.start = e, t.lookAhead = e + 1, t.value = t.extended = -1) : this.token = Me, this.pos != e) {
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
}, Pe = class {
	constructor(e, t) {
		this.data = e, this.id = t;
	}
	token(e, t) {
		let { parser: n } = t.p;
		Ie(this.data, e, t, this.id, n.data, n.tokenPrecTable);
	}
};
Pe.prototype.contextual = Pe.prototype.fallback = Pe.prototype.extend = !1;
var Fe = class {
	constructor(e, t, n) {
		this.precTable = t, this.elseToken = n, this.data = typeof e == "string" ? Ae(e) : e;
	}
	token(e, t) {
		let n = e.pos, r = 0;
		for (;;) {
			let n = e.next < 0, i = e.resolveOffset(1, 1);
			if (Ie(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
Fe.prototype.contextual = Pe.prototype.fallback = Pe.prototype.extend = !1;
function Ie(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	scan: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || Re(n, t.token.value, i, a))) {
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
function Le(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function Re(e, t, n, r) {
	let i = Le(n, r, t);
	return i < 0 || Le(n, r, e) < i;
}
var ze = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), Be = null;
function Ve(e, t, n) {
	let r = e.cursor(W.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var He = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? Ve(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? Ve(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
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
			if (i instanceof ie) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(V.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, Ue = class {
	constructor(e, t) {
		this.stream = t, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = e.tokenizers.map((e) => new je());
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
		return s && e.setLookAhead(s), !n && e.pos == this.stream.end && (n = new je(), n.value = e.p.parser.eofTerm, n.start = n.end = e.pos, t = this.addActions(e, n.value, n.end, t)), this.mainToken = n, this.actions;
	}
	getMainToken(e) {
		if (this.mainToken) return this.mainToken;
		let t = new je(), { pos: n, p: r } = e;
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
				if (o[s + 1] == 1) s = Je(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction(Je(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction(Je(o, s + 1), t, n, r));
		}
		return r;
	}
}, We = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Ne(t, r), this.tokens = new Ue(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [Ee.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new He(n, e.minRepeatTerm) : null;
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
			let e = r && Ye(r);
			if (e) return ze && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw ze && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return ze && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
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
			if (s instanceof ie && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = ze ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return ze && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), ze && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), ze && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return Ge(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = ze ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), ze && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (ze && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) ze && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) ze && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), ze && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), Ge(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), ie.build({
			buffer: ke.create(e),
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
		let t = (Be ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || Be.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function Ge(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var Ke = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, qe = class e extends we {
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
		this.nodeSet = new te(t.map((t, i) => U.define({
			name: i >= this.minRepeatTerm ? void 0 : t,
			id: i,
			props: r[i],
			top: n.indexOf(i) > -1,
			error: i == 0,
			skipped: e.skippedNodes && e.skippedNodes.indexOf(i) > -1
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = R;
		let a = Ae(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map(Xe), this.states = Ae(e.states, Uint32Array), this.data = Ae(e.stateData), this.goto = Ae(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new Pe(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new We(this, e, t, n);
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
				if (n[i + 1] == 1) a = n[i = Je(n, i + 2)];
				else if (n[i + 1] == 2) return Je(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return Je(n, i + 1);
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
				if (this.data[n + 1] == 1) n = Je(this.data, n + 2);
				else break;
			}
			r = t(Je(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = Je(this.data, n + 2);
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
			return n.specializers[r] = Xe(a), a;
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
		return new Ke(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function Je(e, t) {
	return e[t] | e[t + 1] << 16;
}
function Ye(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function Xe(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var Ze = {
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
}, Qe = qe.deserialize({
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
		get: (e) => Ze[e] || -1
	}],
	tokenPrec: 0
}), $e = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function et(e) {
	return Qe.parse(e);
}
function tt(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function nt(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if ($e.has(t.name)) return t;
	return null;
}
function rt(e, t) {
	return e.slice(t.from, t.to);
}
function it(e) {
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
function at(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return v(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var ot = {
	string: "\"...\"",
	bool: "true | false",
	color: C.join(" | "),
	stateColor: [...C, T].join(" | "),
	icon: x.join(" | "),
	border: D.join(" | "),
	mount: k.join(" | ")
};
function st(e, t, n) {
	let { value: r, invalid: i } = it(rt(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function ct(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = M[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = nt(s);
			if (!t || !c) continue;
			let l = rt(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = lt(e, l, u, c, r);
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
function lt(e, t, n, r, i) {
	let a = rt(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: ot[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? st(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : ut(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? dt(a, r, i) : o();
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
	}
}
function ut(e, t, n, r) {
	let i = e.toLowerCase();
	if (w(i)) return i;
	if (n && i === "none") return T;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : I(e, C)) ?? "",
		names: (n ? [...C, T] : C).join(", ")
	});
}
function dt(e, t, n) {
	let r = e.toLowerCase();
	if (S(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: I(e, x) ?? ""
	});
}
// src/dsl/sourceMap.ts
function ft(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var pt = {
	style: "solid",
	direction: "forward"
}, mt = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, ht = /^\s*[A-Za-z_][A-Za-z0-9_]*\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function gt(e, t) {
	let n = [], r = 0;
	for (let i of e.split("\n")) {
		let e = r + i.length, a = i.replace(/\r$/, ""), o = mt.test(a), s = o ? null : ht.exec(a), c = t.some((t) => t.code === "syntax-error" && t.from >= r && t.from <= e);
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
function _t(e) {
	let t = new vt(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = gt(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new vt(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var vt = class {
	text;
	diagnostics = [];
	elements = /* @__PURE__ */ new Map();
	stepRanges = [];
	references = [];
	stateChecks = [];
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
		let e = et(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of tt(e)) switch (t.name) {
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
			let e = n.to > n.from ? rt(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", r = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", i = n.node.prevSibling, a = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && i?.name === "String" && e.startsWith("\"") && !this.text.slice(i.to, n.from).includes("\n") ? rt(this.text, i) : void 0;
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
		let r = rt(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "group"), a = {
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
		let l = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: ft(n)
		});
		l && this.doc.groups.push(a);
		let u = e.getChild("GroupBody");
		if (!u) return;
		let d = l ? r : t;
		for (let e of tt(u)) e.name === "Group" ? this.readGroup(e, d) : e.name === "Node" && this.readNode(e, d);
	}
	readNode(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = rt(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "node"), a = {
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
			idRange: ft(n)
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
		for (let e of n ? tt(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = rt(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: ft(n),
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
		let r = rt(this.text, n), i = e.getChild("Attributes"), a = this.readAttributes(i, "state");
		i && i.getChildren("Attribute").length === 0 && this.report("empty-state", "warning", e);
		let o = { target: r }, s = a.value("visible");
		s !== void 0 && (o.visible = s);
		let c = a.value("badge");
		c !== void 0 && (o.badge = c);
		let l = a.value("color");
		l !== void 0 && (o.color = l), t.states.push(o), this.references.push({
			id: r,
			range: ft(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = rt(this.text, n), o = rt(this.text, r), s = rt(this.text, i), c = F[s] ?? pt;
		a === o && c.direction === "bidirectional" && this.report("invalid-self-arrow", "error", i, {
			arrow: s,
			suggestion: c.style === "dashed" ? "..>" : "-->"
		});
		let l = t === "static" ? ["node", "group"] : ["node"];
		this.references.push({
			id: a,
			range: ft(n),
			allowed: l
		}, {
			id: o,
			range: ft(r),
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
		if (f !== void 0 && (u = !0, g(f.value) || (d = { body: f.value })), l) for (let e of tt(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = at(rt(this.text, r))) : n && (a = this.readString(n)), a === void 0 || g(a)) return;
		let o = { body: a };
		return t && (o.lang = rt(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return st(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of tt(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return ct(this.text, e, t, this.reportFn);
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
}, yt = P.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
RegExp(`(?:${yt})\\s*\\w*$`), RegExp(`${yt}|^\\s*(?:animate|static)\\b`);
// src/dsl/diagnostics.ts
var bt = {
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
		"duplicate-code": "code は1つの animate に1つだけ指定できます（空でない最後のものが使われます）"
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
		"duplicate-code": "Only one code block is allowed per animate (the last one that is not empty is used)"
	}
}, xt = {
	ja: {
		node: "ノード",
		group: "グループ",
		state: "state",
		animate: "animate",
		static: "static"
	},
	en: {
		node: "a node",
		group: "a group",
		state: "a state",
		animate: "an animate",
		static: "a static"
	}
}, St = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(bt.en);
var Ct = {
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
}, wt = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function Tt(e, t = "en") {
	return bt[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		return r === "suggestion" ? i ? St[t].replace("{value}", i) : "" : r === "hint" ? (Ct[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "") : wt.has(r) ? i.split(/\s*\|\s*/).map((e) => xt[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var Et = "  ", Dt = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), Ot = {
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
}, kt = /* @__PURE__ */ new Set([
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
function At(e) {
	let t = et(e), n = !1;
	if (t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n) return e;
	let r = [];
	new jt(e, r).block(t.topNode, 0);
	let i = e.includes("\r\n") ? "\r\n" : "\n";
	return r.length > 0 ? `${r.join(i)}${i}` : "";
}
var jt = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = Et.repeat(t), r = -1, i = !0;
		for (let a of tt(e)) {
			let e = a.name === "LineComment";
			if (!e && !kt.has(a.name)) continue;
			let o = Nt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${rt(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + rt(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = Et.repeat(t);
		if (Mt(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(Ot, e.name) ? Ot[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !Dt.has(e.name)), o = i !== null && tt(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of tt(e)) if (t(r)) switch (r.name) {
			case "Attributes":
				n.push(this.attributes(r));
				break;
			case "EdgeLabel": {
				let e = r.getChild("String");
				n.push(`: ${e ? rt(this.text, e) : "\"\""}`);
				break;
			}
			case "Label":
				n.push(rt(this.text, r));
				break;
			case ",": {
				let e = n[n.length - 1];
				e !== void 0 && (n[n.length - 1] = `${e},`);
				break;
			}
			default: n.push(rt(this.text, r));
		}
		return n.join(" ");
	}
	attributes(e) {
		return `[${e.getChildren("Attribute").map((e) => {
			let t = e.getChild("AttrName"), n = nt(e);
			return `${t ? rt(this.text, t) : ""}: ${n ? rt(this.text, n) : ""}`;
		}).join(", ")}]`;
	}
	code(e, t) {
		let n = e.getChild("CodeLang"), r = e.getChild("String"), i = e.getChild("CodeFence"), a = ["code"];
		n && a.push(rt(this.text, n)), r && a.push(rt(this.text, r)), i ? (a.push("```"), this.lines.push(`${t}${a.join(" ")}`), this.fenceBody(i, t)) : this.lines.push(`${t}${a.join(" ")}`);
	}
	verbatimCode(e, t) {
		let n = e.getChild("CodeFence");
		if (!n) {
			this.verbatim(e, t);
			return;
		}
		let r = rt(this.text, {
			from: e.from,
			to: n.from
		}).replace(/[^\P{White_Space}\n]*$/u, ""), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = at(rt(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(rt(this.text, e), e.from, t, Pt(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = Ft(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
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
function Mt(e) {
	for (let t of tt(e)) if (t.name === "LineComment" || !Dt.has(t.name) && Mt(t)) return !0;
	return !1;
}
function Nt(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function Pt(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...Pt(n));
	return t;
}
function Ft(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function It(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function Lt(e) {
	return e.filter((e) => e.parentId === void 0);
}
function Rt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function zt(e) {
	let t = Rt(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function Bt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Vt = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function Ht(e, t) {
	return e <= t ? Vt(e, t) : Vt(t, e);
}
function Ut(e, t, n, r, i, a, o, s) {
	let c = Ht(t, n), l = e.get(c);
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
function Wt(e, t = j(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function Gt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) Ut(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) Ut(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Wt(e));
}
function Kt(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/routerHook.ts
var qt;
function Jt(e) {
	qt = e;
}
function Yt() {
	return qt;
}
// src/scene/crossings.ts
var Xt = 212;
function Zt(e, t, n) {
	return (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
}
function Qt(e, t, n, r) {
	return Zt(e, t, n) * Zt(e, t, r) < 0 && Zt(n, r, e) * Zt(n, r, t) < 0;
}
function $t(e) {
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
			n && a && (r += Math.hypot(a[0] - n[0], a[1] - n[1]) / Xt, a[0] < n[0] && (i += (n[0] - a[0]) / Xt));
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
					r && i && Qt(t, n, r, i) && s++;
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
var G = {
	width: 176,
	height: 118
}, en = {
	width: 54,
	height: 44
}, tn = {
	x: 40,
	y: 40
}, nn = {
	width: 160,
	height: 40
}, rn = 30;
function an(e, t = !1) {
	return Math.ceil(d(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function on(e, t = !1) {
	let n = Math.min(350, an(e, t));
	return Math.ceil(n / 2) * 2;
}
function sn(e, t, n = !1) {
	let r = Math.max(40, t - 14 - (n ? 22 : 0) - 4);
	return d(e, 16) > r ? 38 : 18;
}
function cn(e, t) {
	let n = t === "screen" || t === "modal" ? en : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function ln(e) {
	return new Map([...Kt(e)].map((e) => [e, rn]));
}
function un() {
	return Object.create(null);
}
var K = (e) => e.x + e.width, q = (e) => e.y + e.height;
function dn(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function fn(e, t, n) {
	return e.x < t.x + t.width + n && t.x < e.x + e.width + n && e.y < t.y + t.height + n && t.y < e.y + e.height + n;
}
function pn(e) {
	let t = e[0];
	if (!t) return {
		...tn,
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
var mn = 56, hn = 44, gn = G.height - 50 + 8, _n = 36, vn = 28, yn = 20, bn = 24, xn = G.height + 12, Sn = 136, Cn = (e, t, n) => n < t ? (t + n) / 2 : Math.max(t, Math.min(n, e));
function wn(e, t) {
	return {
		x: e.x + e.width / 2,
		y: t ? e.y + 50 : e.y + e.height / 2
	};
}
function Tn(e, t, n) {
	let r = /* @__PURE__ */ new Set([t]);
	for (let i of e.groups) Bt(n, i.parentId).includes(t) && r.add(i.id);
	for (let t of e.nodes) t.parentId !== void 0 && r.has(t.parentId) && r.add(t.id);
	return r;
}
function En(e, t, n, r) {
	if (e.length === 0) return [];
	let i = e.map((e) => Cn(e, n, r)), a = () => {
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
var Dn = 8, On = 400, kn = (e, t) => t === "x" ? e.x : e.y, An = (e, t) => t === "x" ? e.x + e.width : e.y + e.height, jn = (e, t) => t === "x" ? e.x + e.width / 2 : e.y + 50;
function Mn(e, t, n, r, i, a) {
	let o = r.get(e), s = o ? n[o.parentId] : void 0;
	if (o && s) {
		if (o.side === (i === "x" ? "left" : "top")) return kn(s, i) >= a;
		if (o.side === (i === "x" ? "right" : "bottom")) return An(s, i) > a;
	}
	return jn(t, i) >= a;
}
function Nn(e, t, n, r, i, a) {
	let o = Object.entries(e).filter(([e, a]) => Mn(e, a, t, n, r, i)).map(([, e]) => e);
	for (let e of Object.values(t)) kn(e, r) >= i ? r === "x" ? e.x += a : e.y += a : An(e, r) > i && (r === "x" ? e.width += a : e.height += a);
	for (let e of o) r === "x" ? e.x += a : e.y += a;
}
function Pn(e, t, n, r, i) {
	let a = (e, t) => e.isNode ? Mn(e.id, e.rect, n, r, i, t) : kn(e.rect, i) >= t, o = (e, t) => e.isNode ? !Mn(e.id, e.rect, n, r, i, t) : An(e.rect, i) <= t, s = (e) => {
		if (!e.isNode) return kn(e.rect, i);
		let t = r.get(e.id), a = t ? n[t.parentId] : void 0;
		return t && a && t.side === (i === "x" ? "left" : "top") ? kn(a, i) : t && a && t.side === (i === "x" ? "right" : "bottom") ? An(a, i) - .5 : jn(e.rect, i);
	}, c = (e) => e.isNode ? jn(e.rect, i) : (kn(e.rect, i) + An(e.rect, i)) / 2, l = c(t) < c(e) ? [[e, t], [t, e]] : [[t, e], [e, t]];
	for (let [e, t] of l) {
		let n = s(e);
		if (!a(e, n) || !o(t, n)) continue;
		let r = An(t.rect, i) + Dn - kn(e.rect, i);
		if (r > 0) return {
			axis: i,
			at: n,
			delta: Math.ceil(r)
		};
	}
}
var Fn = (e, t) => e.x - Dn < t.x + t.width && t.x < e.x + e.width + Dn && e.y - Dn < t.y + t.height && t.y < e.y + e.height + Dn;
function In(e, t, n, r) {
	if (r.size === 0) return;
	let i = It(e.groups), a = [...e.nodes.map((e) => ({
		id: e.id,
		isNode: !0
	})), ...e.groups.map((e) => ({
		id: e.id,
		isNode: !1
	}))], o = /* @__PURE__ */ new Set();
	for (let s = 0; s < On; s++) {
		let s;
		for (let c of e.nodes) {
			let e = r.get(c.id), l = t[c.id];
			if (!e || !l) continue;
			let u = new Set(Bt(i, e.parentId)), d = e.side === "left" || e.side === "right" ? "x" : "y", f = d === "x" ? "y" : "x", p = {
				id: c.id,
				rect: l,
				isNode: !0
			};
			for (let e of a) {
				if (e.id === c.id || !e.isNode && u.has(e.id)) continue;
				let i = e.isNode ? t[e.id] : n[e.id], a = `${c.id}\0${e.id}`;
				if (!i || o.has(a) || !Fn(l, i)) continue;
				let m = {
					id: e.id,
					rect: i,
					isNode: e.isNode
				}, h = Pn(p, m, n, r, d) ?? Pn(p, m, n, r, f);
				h ? (!s || h.delta > s.delta) && (s = h) : o.add(a);
			}
			if (s) break;
		}
		if (!s) return;
		Nn(t, n, r, s.axis, s.at, s.delta);
	}
}
function Ln(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e.nodes) if (r.mount === "border" && r.parentId && t.nodes[r.id] && t.groups[r.parentId]) {
		let e = n.get(r.parentId) ?? [];
		e.push(r), n.set(r.parentId, e);
	}
	if (n.size === 0) return t;
	let r = un();
	for (let [e, n] of Object.entries(t.nodes)) r[e] = { ...n };
	let i = un();
	for (let [e, n] of Object.entries(t.groups)) i[e] = { ...n };
	let a = /* @__PURE__ */ new Map(), o = It(e.groups), s = new Map(e.groups.map((e) => [e.id, e])), c = Gt(e), l = [...n.keys()].sort((e, t) => {
		let n = Bt(o, o.get(e)).length;
		return Bt(o, o.get(t)).length - n || (e < t ? -1 : +(e > t));
	}), u = (e) => {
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
	for (let d of l) {
		let l = s.get(d), f = i[d], p = n.get(d);
		if (!l || !f || !p || p.length === 0) continue;
		let m = new Set(p.map((e) => e.id)), h = Tn(e, d, o), g = [];
		for (let t of e.nodes) if (t.parentId === d && !m.has(t.id)) {
			let e = r[t.id];
			e && g.push(e);
		}
		for (let t of e.groups) if (t.parentId === d) {
			let e = i[t.id];
			e && g.push(e);
		}
		let _ = g.length > 0 ? pn(g) : void 0, v = _ ? {
			x: _.x + _.width / 2,
			y: _.y + _.height / 2
		} : {
			x: f.x + f.width / 2,
			y: f.y + f.height / 2
		}, y = {
			left: [],
			right: [],
			top: [],
			bottom: []
		};
		for (let e of p) {
			let t = r[e.id];
			if (!t) continue;
			let n = wn(t, !0), i = [], a = [], o = 0, s = 0;
			for (let t of c) {
				if (t.from !== e.id && t.to !== e.id) continue;
				let n = t.from === e.id ? t.to : t.from;
				if (n === e.id || n === d) continue;
				let r = u(n);
				if (!r) continue;
				let c = wn(r.rect, r.isNode);
				h.has(n) ? (a.push({
					pt: c,
					animated: t.animated
				}), t.from === e.id ? s++ : o++) : i.push({
					pt: c,
					animated: t.animated
				});
			}
			let p;
			if (i.length > 0) {
				let e = i.reduce((e, t) => e + t.pt.x, 0) / i.length, t = i.reduce((e, t) => e + t.pt.y, 0) / i.length, n = e - v.x, r = t - v.y, o = n / Math.max(1, f.width / 2), s = r / Math.max(1, f.height / 2);
				if (p = Math.abs(o) >= Math.abs(s) ? o <= 0 ? "left" : "right" : s <= 0 ? "top" : "bottom", p === "top" || p === "bottom") {
					let t = e < f.x - 16, i = e > f.x + f.width + 16;
					if ((t || i) && Math.abs(n) >= Math.abs(r)) p = t ? "left" : "right";
					else if (p === "top" && t && a.length > 0) {
						let e = f.x + Math.min(an(l.label, !!l.icon) + 40, f.width * .65), t = a.filter((e) => e.animated), n = t.length > 0 ? t : a;
						n.reduce((e, t) => e + t.pt.x, 0) / n.length < e - 16 && (p = "left");
					}
				}
			} else p = s > o ? "left" : o > s ? "right" : "top";
			y[p].push({
				node: e,
				mCenter: n,
				intNbrs: a,
				extNbrs: i
			});
		}
		let b = l.parentId, x = b ? i[b] : void 0, S = b ? s.get(b) : void 0, C = S && x ? sn(S.label, x.width, !!S.icon) : 0, w = [];
		for (let t of e.groups) if (t.parentId === b && t.id !== d) {
			let e = i[t.id];
			e && w.push(e);
		}
		for (let t of e.nodes) if (t.parentId === b) {
			let e = r[t.id];
			e && w.push(e);
		}
		let T = f.x, E = K(f), D = f.y, O = q(f);
		if (_) {
			let e = p.map((e) => t.nodes[e.id]).filter((e) => e !== void 0), n = on(l.label, !!l.icon), i = 0, a = (t) => {
				let a = t === "top" || t === "bottom", o = t === "left" || t === "top", s = o ? 1 : -1, c = a ? o ? f.y : q(f) : o ? f.x : K(f), l = a ? o ? O : D : o ? E : T, u = a ? o ? _.y : q(_) : o ? _.x : K(_), [d, p] = a ? [T, E] : [D, O], m = a ? bn : yn, h = a ? 80 : n, g = t === "left" ? _.x - mn : t === "right" ? Math.max(K(_) + mn, T + n) : t === "top" ? _.y - Math.max(i + hn, gn) : q(_) + Math.max(hn, _n), v = y[t];
				if (v.length > 0) {
					let e = v.map((e) => {
						let t = wn(r[e.node.id], !0);
						return a ? t.y : t.x;
					}), n = o ? Math.max(...e) : Math.min(...e), i = c + s * m;
					if (s * (g - i) >= 0) return Math.round(o ? Cn(n, i, g) : Cn(n, g, i));
					if (s * (g - c) < 0) {
						let e = x ? t === "left" ? x.x + 16 + vn : t === "right" ? K(x) - 16 - vn : t === "top" ? x.y + C + 16 + vn : q(x) - 16 - vn : o ? -Infinity : Infinity;
						for (let t of w) {
							let n = a ? t.x : t.y, r = a ? K(t) : q(t);
							if (n >= p || r <= d) continue;
							let i = a ? o ? q(t) : t.y : o ? K(t) : t.x;
							if (s * (i - c) <= 1) {
								let t = i + s * vn;
								e = o ? Math.max(e, t) : Math.min(e, t);
							}
						}
						if (s * (e - c) < 0) return Math.round(o ? Math.max(e, g) : Math.min(e, g));
					}
					return c;
				}
				let b = e.some((e) => s * ((a ? o ? e.y : q(e) : o ? e.x : K(e)) - u) < 0), S = u - s * (t === "top" ? i + 16 : 16);
				if (b && s * (S - c) > 0) {
					let e = o ? Math.min(S, l - h) : Math.max(S, l + h);
					return o ? Math.max(c, Math.round(e)) : Math.min(c, Math.round(e));
				}
				return c;
			};
			T = a("left"), E = a("right"), i = sn(l.label, E - T, !!l.icon), D = a("top"), O = a("bottom");
		}
		let k = {
			x: T,
			y: D,
			width: Math.max(on(l.label, !!l.icon), E - T),
			height: Math.max(80, O - D)
		};
		i[d] = k;
		let A = sn(l.label, k.width, !!l.icon), j = () => k.x + Math.min(an(l.label, !!l.icon) + 40, k.width * .65), M = (e, t, n, r) => {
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
			let t = y[e];
			if (t.length === 0) continue;
			let n = e === "left" || e === "right", o = n ? xn : Sn, s = () => n ? [k.y + A + 36, k.y + k.height - (G.height - 50)] : [e === "top" ? Math.max(k.x + 56, j()) : k.x + 56, k.x + k.width - 56], [c, l] = s(), u = t.map((e) => ({
				node: e.node,
				targetCoord: M(e, n, c, l)
			})).sort((e, t) => e.targetCoord - t.targetCoord || (e.node.id < t.node.id ? -1 : +(e.node.id > t.node.id)));
			for (let e = 0; e < 4; e++) {
				let e = (u.length - 1) * o - (l - c);
				if (e <= 0) break;
				let t = n ? k.y + k.height : k.x + k.width;
				Nn(r, i, a, n ? "y" : "x", t - .5, Math.ceil(e)), [c, l] = s();
			}
			let f = En(u.map((e) => e.targetCoord), o, c, l), p = e === "left" ? k.x : e === "right" ? k.x + k.width : e === "top" ? k.y : k.y + k.height;
			u.forEach((t, i) => {
				let o = f[i] ?? c, [s, l] = n ? [p, o] : [o, p];
				r[t.node.id] = {
					x: Math.round(s - G.width / 2),
					y: Math.round(l - 50),
					width: G.width,
					height: G.height
				}, a.set(t.node.id, {
					parentId: d,
					side: e
				});
			});
		}
	}
	return In(e, r, i, a), {
		nodes: r,
		groups: i
	};
}
// src/layout/flow.ts
var J = (e, t) => e < t ? Vt(e, t) : Vt(t, e);
function Rn(e, t, n) {
	if (e.role !== "primary") return !1;
	let r = n.get(e.from) ?? e.from, i = n.get(e.to) ?? e.to;
	if (r === i) return !1;
	let a = t.pairFirstStep.get(J(e.from, e.to)) ?? 0;
	return t.auxiliaryZones.has(r) && !t.auxiliaryZones.has(i) && a >= 2 && (t.zoneStage.get(r) ?? 0) >= (t.zoneStage.get(i) ?? 0);
}
var zn = (e, t) => e < t ? -1 : +(e > t);
function Bn(e) {
	let t = zt(e), n = Rt(e.groups), r = new Set(Lt(e.groups).map((e) => e.id)), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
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
		blockIds: [...a].sort(zn)
	};
}
function Vn(e, t, n) {
	let r = e.get(t);
	r || (r = /* @__PURE__ */ new Set(), e.set(t, r)), r.add(n);
}
function Hn(e, t, n) {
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
var Un = (e, t, n) => Hn(e, t, n) !== void 0;
function Wn(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let i of e.connections) {
		if (i.role !== "primary") continue;
		let a = t.get(i.from) ?? i.from, o = t.get(i.to) ?? i.to;
		if (a === o || e.auxiliaryZones.has(a) || e.auxiliaryZones.has(o)) continue;
		let s = J(a, o);
		r.has(s) || r.set(s, [a, o]), (e.zoneStage.get(a) ?? 0) < (e.zoneStage.get(o) ?? 0) && Vn(n, a, o);
	}
	let i = [.../* @__PURE__ */ new Set([...e.zoneStage.keys(), ...t.values()])], a = [];
	for (let [t, o] of r.values()) {
		let r = /* @__PURE__ */ new Set();
		for (let a of i) a === t || a === o || e.auxiliaryZones.has(a) || (Un(n, t, a) && Un(n, a, o) || Un(n, o, a) && Un(n, a, t)) && r.add(a);
		a.push({
			a: t,
			b: o,
			allowed: r
		});
	}
	return a;
}
function Gn(e, t, n) {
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
function Kn(e, t = Gt(e)) {
	let n = /* @__PURE__ */ new Set([...e.nodes.map((e) => e.id), ...e.groups.map((e) => e.id)]), { owners: r, blockIds: i } = Bn(e), a = /* @__PURE__ */ new Map();
	for (let e of t) e.from !== e.to && n.has(e.from) && n.has(e.to) && a.set(J(e.from, e.to), e);
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = 0, u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Map(), _ = [], v = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), x = 0, S = !1, C = (e, t, r) => {
		if (e === t || !n.has(e) || !n.has(t)) return;
		let i = J(e, t);
		a.has(i) && (y.has(i) || (y.set(i, r), b.set(i, x++)));
	}, w = (e, t, n) => {
		Un(f, t, e) || Vn(f, e, t), h.add(t);
		let i = r.get(e), a = r.get(t);
		if (i !== void 0 && a !== void 0 && i !== a && !Un(p, a, i) && Vn(p, i, a), !n.has(t)) {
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
		let i = J(e, t);
		if (g.has(i)) return;
		c.has(e) ? c.add(t) : c.delete(t), Vn(u, e, t), Vn(f, e, t);
		let a = r.get(e), o = r.get(t);
		a !== void 0 && o !== void 0 && a !== o && (Un(d, o, a) || Vn(d, a, o), Un(p, o, a) || Vn(p, a, o)), E(e), E(t), g.set(i, {
			from: e,
			to: t,
			role: "primary",
			direction: n
		});
		let s = Vt(e, t);
		v.has(s) || (v.add(s), _.push([e, t]));
	}, O = 0;
	for (let t of e.steps) {
		if (!(t.statics.some((e) => e.from !== e.to && a.has(J(e.from, e.to))) || t.animations.some((e) => e.from !== e.to && a.has(J(e.from, e.to))))) continue;
		let e = O++, i = [];
		for (let r of t.statics) {
			if (C(r.from, r.to, e), r.from === r.to || r.direction !== "forward" || !n.has(r.from) || !n.has(r.to) || !a.has(J(r.from, r.to))) continue;
			let t = m.get(r.from);
			t ? t.push(r.to) : m.set(r.from, [r.to]), i.push(r.from);
		}
		for (let e of i) h.has(e) && T(e);
		for (let n of t.animations) {
			if (n.from === n.to) continue;
			let t = J(n.from, n.to);
			if (!a.has(t) || (C(n.from, n.to, e), S = !0, g.has(t))) continue;
			if (n.direction === "bidirectional") {
				let e = r.get(n.from), i = r.get(n.to), a = n.from, l = n.to;
				(Un(f, n.to, n.from) && !Un(f, n.from, n.to) || e !== void 0 && i !== void 0 && e !== i && Un(p, i, e) && !Un(p, e, i)) && (a = n.to, l = n.from);
				let u = r.get(a), d = r.get(l), m = Un(f, l, a), h = u !== void 0 && d !== void 0 && u !== d && s.has(d) && Un(p, d, u);
				m || h ? (g.set(t, {
					from: n.from,
					to: n.to,
					role: "return",
					direction: "bidirectional"
				}), o.has(l) || c.add(l)) : D(a, l, "bidirectional");
				continue;
			}
			let i = Un(f, n.to, n.from), l = r.get(n.from), u = r.get(n.to), d = l !== void 0 && u !== void 0 && l !== u && s.has(u) && Un(p, u, l), m = c.has(n.from) && o.has(n.to);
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
	let { egressReturnPairs: A, egressAnchors: j, primaryBackboneAdj: M } = S ? Jn(_, k) : {
		egressReturnPairs: /* @__PURE__ */ new Set(),
		egressAnchors: /* @__PURE__ */ new Map(),
		primaryBackboneAdj: /* @__PURE__ */ new Map()
	}, N = [..._];
	if (S) for (let e of k) {
		if (M.has(e.from) && M.has(e.to) && Un(M, e.from, e.to) || A.has(J(e.from, e.to)) || Un(u, e.to, e.from)) continue;
		let t = r.get(e.from), n = r.get(e.to);
		t !== void 0 && n !== void 0 && t !== n && Un(d, n, t) || (Vn(u, e.from, e.to), N.push([e.from, e.to]));
	}
	else for (let e of k) N.push([e.from, e.to]);
	let P = [...g.values()], { zoneStage: F, auxiliaryZones: I, primaryZonePairs: L } = Xn(new Set(Lt(e.groups).map((e) => e.id)), P, r, i, d, S, y, O, A);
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
function qn(e, t, n) {
	if (!n.hasAnimate) return !1;
	if (n.egressReturnPairs?.has(J(e, t))) return !0;
	let r = n.primaryBackboneAdj;
	return !!(r?.has(e) && r.has(t) && Un(r, e, t));
}
function Jn(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let [t, a] of e) n.add(t), n.add(a), Vn(r, t, a), Vn(i, t, a), Vn(i, a, t);
	let a = /* @__PURE__ */ new Map();
	for (let e of t) e.direction === "forward" && Vn(a, e.from, e.to);
	let o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (e.direction !== "forward" || !n.has(e.from) || n.has(e.to)) continue;
		let t = e.from, i = e.to, c = /* @__PURE__ */ new Set([i]), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(), d = [i];
		for (let e = 0; e < d.length; e++) {
			let i = d[e];
			if (i !== void 0) for (let e of a.get(i) ?? []) n.has(e) ? Un(r, e, t) && (u.add(e), Vn(l, e, i)) : (Vn(l, e, i), c.has(e) || (c.add(e), d.push(e)));
		}
		if (u.size === 0) continue;
		let f = [...u].sort(zn), p = f[0], m = /* @__PURE__ */ new Set(), h = [...f];
		for (let e = 0; e < h.length; e++) {
			let t = h[e];
			if (t !== void 0) for (let e of l.get(t) ?? []) m.has(e) || (m.add(e), h.push(e));
		}
		if (m.has(i)) {
			o.add(J(t, i));
			for (let e of m) {
				p !== void 0 && !s.has(e) && s.set(e, p);
				for (let t of a.get(e) ?? []) (m.has(t) || u.has(t)) && o.add(J(e, t));
			}
		}
	}
	return {
		egressReturnPairs: o,
		egressAnchors: s,
		primaryBackboneAdj: i
	};
}
function Yn(e, t, n, r) {
	let i = r.connections.filter((e) => n.has(e.from) && n.has(e.to)), a = /* @__PURE__ */ new Map();
	for (let e of i) a.set(J(e.from, e.to), e);
	let o = i.some((e) => e.role !== "static" && n.get(e.from) !== n.get(e.to)), s = i.filter((e) => e.role === "primary").sort((e, t) => {
		let n = J(e.from, e.to), i = J(t.from, t.to), a = r.pairFirstStep.get(n) ?? 0, o = r.pairFirstStep.get(i) ?? 0, s = r.pairFirstOrder?.get(n) ?? 0, c = r.pairFirstOrder?.get(i) ?? 0;
		return a - o || s - c || zn(e.from, t.from) || zn(e.to, t.to);
	}), c = /* @__PURE__ */ new Map();
	for (let e of s) {
		let t = n.get(e.from), r = n.get(e.to);
		t && r && t !== r && !Un(c, r, t) && Vn(c, t, r);
	}
	let l = r.egressReturnPairs ?? /* @__PURE__ */ new Set(), { zoneStage: u, auxiliaryZones: d, primaryZonePairs: f } = Xn(e, i, n, t, c, o, r.pairFirstStep, r.activeStepCount, l);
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
function Xn(e, t, n, r, i, a, o, s, c) {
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
				let n = o.get(J(e.from, e.to)) ?? 0;
				v(D, t, C(n)), _(t, n);
			}
			continue;
		}
		f.get(t)?.add(r), f.get(r)?.add(t);
		let i = J(e.from, e.to), a = o.get(i) ?? 0, s = 1 / (1 + .05 * a), l = C(a), g = Vt(t, r), x = () => {
			b.add(J(t, r)), p.get(t)?.add(r), p.get(r)?.add(t);
		};
		if (e.role === "primary") {
			x(), v(u, g), v(m, g, 3 * s);
			let e = J(t, r);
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
		t && r && t !== r && !O.has(t) && !O.has(r) && (Vn(k, t, r), Vn(k, r, t));
	}
	let A = [], j = /* @__PURE__ */ new Set();
	for (let e of r) for (let t of r) {
		if (e >= t) continue;
		let n = J(e, t);
		if (j.has(n)) continue;
		j.add(n);
		let r = m.get(Vt(e, t)) ?? 0, o = m.get(Vt(t, e)) ?? 0;
		if (r === 0 && o === 0) continue;
		let s = O.has(e), c = O.has(t), l = u.get(Vt(e, t)) ?? 0, f = u.get(Vt(t, e)) ?? 0, p = l + f > 0;
		if (a && !s && !c && !p && (d.get(e) ?? 0) > 0 && (d.get(t) ?? 0) > 0 && Un(k, e, t)) continue;
		let _ = e, v = t, y = r - o, b = g.get(e), x = g.get(t);
		if (!s && !c && l > 0 && l === f && b !== void 0 && x !== void 0 && b !== x) x < b ? (_ = t, v = e, y = Math.abs(o - r)) : y = Math.abs(r - o);
		else if (o > r) _ = t, v = e, y = o - r;
		else if (r === o) {
			let n = Un(i, e, t);
			Un(i, t, e) && !n && (_ = t, v = e);
		}
		let S = _ === e ? o : r, C = g.get(_), w = g.get(v);
		if (a && !s && !c && p && S === 0 && C !== void 0 && w !== void 0 && C > w && Un(i, v, _)) continue;
		let T = p ? 100 + 10 / (1 + .05 * (h.get(n) ?? 0)) : 0, E = (s || c ? 0 : 1e3) + T + y;
		A.push({
			a: _,
			b: v,
			weight: E,
			primary: p && !s && !c
		});
	}
	A.sort((e, t) => t.weight - e.weight || zn(e.a, t.a) || zn(e.b, t.b));
	let M = new Map(r.map((e) => [e, []])), N = new Map(r.map((e) => [e, /* @__PURE__ */ new Set()])), P = /* @__PURE__ */ new Set();
	for (let e of A) Un(N, e.b, e.a) || (M.get(e.a)?.push(e.b), Vn(N, e.a, e.b), e.primary && P.add(Vt(e.a, e.b)));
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
		n && !O.has(n) && b.has(J(e, n)) && ((z.get(n) ?? 0) > 0 || zn(n, e) < 0) && L.set(e, (z.get(n) ?? 0) + 1);
	}
	let B = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = n.get(e.from), r = n.get(e.to);
		if (!t || !r || t === r) continue;
		let i = o.get(J(e.from, e.to)) ?? 0;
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
		let n = [...t].filter((t) => (u.get(Vt(t, e)) ?? 0) > 0), r = [...t].filter((t) => (u.get(Vt(e, t)) ?? 0) > 0);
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
// src/layout/links.ts
var Zn = /* @__PURE__ */ new WeakMap();
function Qn(e) {
	let t = Zn.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of Gt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return Zn.set(e, r), r;
}
function $n(e, t) {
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
function er(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function tr(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function nr(e, t) {
	return er(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * er(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && er(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * er(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
function rr(e) {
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
function ir(e, t) {
	return rr($n(Qn(e), t));
}
var ar = /* @__PURE__ */ new WeakMap();
function or(e, t) {
	let n = ar.get(e);
	if (!n) {
		n = [];
		for (let t = 0; t < e.length; t++) {
			let r = e[t];
			r && r.role === "primary" && n.push([r.from, r.to]);
		}
		ar.set(e, n);
	}
	return rr($n(n, t));
}
// src/layout/ranks.ts
function sr(e, t) {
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
		predecessors: cr(a),
		back: o
	};
}
function cr(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of e) for (let e of r) b(t, e, n);
	return t;
}
// src/layout/fastEstimator.ts
var lr = 50, ur = 12, dr = 7, fr = 48, pr = 96, mr = 34, hr = 14, gr = 4, _r = 5, vr = 212, yr = 45, br = 3, xr = 1.5, Sr = 160, Cr = 40, wr = 30, Tr = 5e3, Er = 2, Dr = 64, Or = 63, kr = 0, Ar = 0, jr = 0, Mr = -1, Nr = -1, Pr = 0, Fr = 0, Ir = 0, Lr = 0, Rr = 0, zr = 0, Br = 0, Vr = 0;
function Hr(e, t) {
	let n = e.rIdx[t], r = e.rLinkIdx[n];
	jr = r, Mr = e.lAi[r], Nr = e.lBi[r], Pr = e.lFgStart[r], Fr = Pr + e.lFgLen[r], Ir = e.lFgMaskLo[r], Lr = e.lFgMaskHi[r], Rr = e.rX1[n], zr = e.rY1[n], Br = e.rX2[n], Vr = e.rY2[n];
}
var Ur = /* @__PURE__ */ new Float64Array(16), Wr = /* @__PURE__ */ new Float64Array(16), Gr = (e) => ({
	id: new Int32Array(e),
	c0: new Float64Array(e),
	c1: new Float64Array(e),
	o0: new Float64Array(e),
	o1: new Float64Array(e)
}), Kr = (e) => ({
	count: 0,
	coord: new Float64Array(e),
	o0: new Float64Array(e),
	o1: new Float64Array(e)
}), qr = (e, t) => ({
	count: 0,
	start: new Int32Array(e),
	cnt: new Uint8Array(e),
	coord: new Float64Array(t),
	lo: new Float64Array(t),
	hi: new Float64Array(t),
	s0: new Int8Array(t),
	s1: new Int8Array(t)
}), Jr = (e, t) => ({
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
	binHead: new Int32Array(Dr),
	masks: /* @__PURE__ */ new Int32Array(4),
	min: .5,
	invBin: 1.5
});
function Yr(e, t, n) {
	for (let r = 0; r < t; r++) if (e[r] === n) return t;
	if (t >= e.length) return t;
	let r = t;
	for (; r > 0 && e[r - 1] > n;) e[r] = e[r - 1], r--;
	return e[r] = n, t + 1;
}
function Xr(e, t, n, r, i, a, o, s) {
	return e < i - 1e-6 && i < t - 1e-6 && t < a - 1e-6 && o !== 0 && r !== 0 && o === r || i < e - 1e-6 && e < a - 1e-6 && a < t - 1e-6 && n !== 0 && s !== 0 && n === s || e < i - 1e-6 && a < t - 1e-6 && o !== 0 && s !== 0 && o === -s || i < e - 1e-6 && t < a - 1e-6 && n !== 0 && r !== 0 && n === -r;
}
function Zr(e) {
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
function Qr(e) {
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
		gYBinLo: new Int32Array(Dr),
		gYBinHi: new Int32Array(Dr),
		gXBinLo: new Int32Array(Dr),
		gXBinHi: new Int32Array(Dr),
		binOcc: /* @__PURE__ */ new Int32Array(8),
		ncx: new Float64Array(a),
		ncy: new Float64Array(a),
		nbValid: new Uint8Array(a),
		nValidCount: 0,
		ny: Gr(a),
		nx: Gr(a),
		gx0: new Float64Array(o),
		gy0: new Float64Array(o),
		gx1: new Float64Array(o),
		gy1: new Float64Array(o),
		grx0: new Float64Array(o),
		gry0: new Float64Array(o),
		grx1: new Float64Array(o),
		gry1: new Float64Array(o),
		gValid: new Uint8Array(o),
		hb: Kr(N),
		vb: Kr(N),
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
		ch: qr(A, j),
		cv: qr(A, j),
		ah: Jr(h, M),
		av: Jr(h, M),
		maxNodeH: 0,
		rrScore: new Float64Array(h),
		rrXc: new Float64Array(h),
		rrEi: new Int32Array(h),
		rrOrder: new Int32Array(h),
		eXc: new Float64Array(h),
		eXu: new Int32Array(h)
	};
}
function $r(e, t, n) {
	let r = (e - t) * n | 0;
	return r < 0 ? 0 : Math.min(r, Or);
}
function ei(e, t, n) {
	let r = 0, i = t;
	for (; r < i;) {
		let t = r + i >>> 1;
		e[t] <= n ? r = t + 1 : i = t;
	}
	return r;
}
function ti(e, t, n, r, i, a) {
	let o = e.count++;
	return e.coord[o] = t, n < r ? (e.lo[o] = n, e.hi[o] = r, e.s0[o] = i, e.s1[o] = a) : (e.lo[o] = r, e.hi[o] = n, e.s0[o] = a, e.s1[o] = i), o;
}
var ni = 0, ri = 0, ii = 0, ai = 0;
function oi(e, t, n, r) {
	let i = t ? e.ch : e.cv, a = i.coord, o = i.lo, s = i.hi, c = t ? e.ny : e.nx, l = c.c0, u = c.c1, d = c.o0, f = c.o1, p = c.id, m = e.nValidCount, h = t ? e.hb : e.vb, g = h.coord, _ = h.o0, v = h.o1, y = h.count, b = t ? e.maxNodeH : pr, x = t ? e.gy0 : e.gx0, S = t ? e.gy1 : e.gx1, C = t ? e.gx0 : e.gy0, w = t ? e.gx1 : e.gy1, T = e.fgFlat, E = t ? zr : Rr, D = t ? Vr : Br, O = m > 0 ? l[0] : Infinity, k = y > 0 ? g[0] : Infinity, A = y > 0 ? g[y - 1] : -Infinity, j = t ? e.ah : e.av, M = j.min, N = j.invBin, P = e.nGroups <= 64, F = t ? e.gYBinLo : e.gXBinLo, I = t ? e.gYBinHi : e.gXBinHi, L = e.binOcc, R = t ? L[0] : L[2], z = t ? L[1] : L[3], B = t ? L[4] : L[6], V = t ? L[5] : L[7], H = Ir, ee = Lr;
	for (let e = n, t = n + r; e < t; e++) {
		let t = a[e], n = o[e], r = s[e];
		ni += r - n;
		let i = (t - M) * N | 0;
		i < 0 ? i = 0 : i > Or && (i = Or);
		let c = i < 32 ? 1 << i : 1 << i - 32;
		if (m > 0 && ((i < 32 ? B : V) & c) !== 0 && t > O) {
			let e = ei(l, m, t - b - 1e-6);
			for (let i = e; i < m && !(l[i] >= t); i++) if (t < u[i] && f[i] > n && d[i] < r) {
				let e = p[i];
				e !== Mr && e !== Nr && ri++;
			}
		}
		if (P) for (let e = 0; e < 2; e++) {
			let a = e === 0 ? H & F[i] : ee === 0 ? 0 : ee & I[i], o = e === 0 ? 0 : 32;
			for (; a !== 0;) {
				let e = 31 - Math.clz32(a);
				a ^= 1 << e;
				let i = o + e;
				if (x[i] < t && t < S[i]) {
					let e = Math.min(r, w[i]) - Math.max(n, C[i]);
					e > 0 && (ii += e);
				}
			}
		}
		else for (let e = Pr; e < Fr; e++) {
			let i = T[e];
			if (x[i] < t && t < S[i]) {
				let e = Math.min(r, w[i]) - Math.max(n, C[i]);
				e > 0 && (ii += e);
			}
		}
		if (y > 0 && (i < 32 ? R & 1 << i : z & 1 << i - 32) && t + _r > k && t - _r < A && Math.abs(t - E) >= .001 && Math.abs(t - D) >= .001) {
			let e = ei(g, y, t - _r), i = t + _r;
			for (let t = e; t < y && !(g[t] >= i); t++) {
				let e = Math.min(r, v[t]) - Math.max(n, _[t]);
				e > 0 && (ai += e);
			}
		}
	}
}
function si(e, t, n, r, i, a, o) {
	ni = 0, ri = 0, ii = 0, ai = 0, n > 0 && oi(e, !0, t, n), i > 0 && oi(e, !1, r, i);
	let s = e.nCands++;
	return e.cSc[s] = ni + a * yr + ri * Tr + ii * br + ai * xr + o, e.cLen[s] = ni, e.cBends[s] = a, e.cNh[s] = ri, e.cFl[s] = ii, e.ch.start[s] = t, e.ch.cnt[s] = n, e.cv.start[s] = r, e.cv.cnt[s] = i, s;
}
function ci(e, t, n) {
	let r = t ? Rr : zr, i = t ? Br : Vr, a = t ? zr : Rr, o = t ? Vr : Br, s = t ? e.ch : e.cv, c = t ? e.cv : e.ch, l = r < i ? 1 : -1, u = ti(s, n, r, i, a > n ? 1 : -1, o > n ? 1 : -1), d = c.count, f = 0;
	return Math.abs(n - a) > 1e-6 && (ti(c, r, a, n, 0, l), f++), Math.abs(n - o) > 1e-6 && (ti(c, i, o, n, 0, -l), f++), si(e, t ? u : d, t ? 1 : f, t ? d : u, t ? f : 1, 2, t ? (n > zr ? wr : 0) + (Vr < n ? wr : 0) : 0);
}
function li(e, t) {
	let n = Vr > zr ? 1 : -1, r = Br > Rr ? 1 : -1;
	return si(e, ti(e.ch, t ? zr : Vr, Rr, Br, t ? 0 : -n, t ? n : 0), 1, ti(e.cv, t ? Br : Rr, zr, Vr, t ? -r : 0, t ? 0 : r), 1, 1, (t ? Vr < zr : Vr > zr) ? wr : 0);
}
function ui(e, t, n) {
	let r = t ? Rr : zr, i = t ? Br : Vr, a = t ? zr : Rr, o = t ? Vr : Br, s = t ? e.ch : e.cv, c = t ? e.cv : e.ch, l = o > a ? 1 : -1, u = s.count, d = 0;
	Math.abs(n - r) > 1e-6 && (ti(s, a, r, n, 0, l), d++), Math.abs(i - n) > 1e-6 && (ti(s, o, n, i, -l, 0), d++);
	let f = ti(c, n, a, o, n > r ? -1 : 1, i > n ? 1 : -1);
	return si(e, t ? u : f, t ? d : 1, t ? f : u, t ? 1 : d, 2, t ? 0 : (n > zr ? wr : 0) + (Vr < n ? wr : 0));
}
function di(e, t, n, r, i, a) {
	let o = a << 1, s = e.cnt[n];
	t.cnt[a] = s;
	let c = e.start[n];
	for (let n = 0; n < s; n++) {
		let s = o + n, l = c + n, u = e.coord[l];
		t.coord[s] = u, t.lo[s] = e.lo[l], t.hi[s] = e.hi[l], t.s0[s] = e.s0[l], t.s1[s] = e.s1[l], t.ea[s] = r, t.eb[s] = i, t.ei[s] = a;
		let d = $r(u, t.min, t.invBin);
		t.bin[s] = d;
		let f = t.binHead[d];
		t.prev[s] = -1, t.next[s] = f;
		let p = t.masks;
		f === -1 ? d < 32 ? p[0] |= 1 << d : p[1] |= 1 << d - 32 : t.prev[f] = s, d < 32 ? p[2] |= 1 << d : p[3] |= 1 << d - 32, t.binHead[d] = s;
	}
}
function fi(e, t) {
	let n = t << 1, r = e.cnt[t], i = e.masks;
	for (let t = 0; t < r; t++) {
		let r = n + t, a = e.prev[r], o = e.next[r], s = e.bin[r];
		s < 32 ? i[2] |= 1 << s : i[3] |= 1 << s - 32, a === -1 ? (e.binHead[s] = o, o === -1 && (s < 32 ? i[0] &= ~(1 << s) : i[1] &= ~(1 << s - 32))) : e.next[a] = o, o !== -1 && (e.prev[o] = a);
	}
	e.cnt[t] = 0;
}
function pi(e, t, n, r, i) {
	if (i === 0) return e >= 32 ? 0 : n & -1 >>> 31 - Math.min(t, 31) & -1 << e;
	if (t < 32) return 0;
	let a = e > 32 ? e - 32 : 0;
	return r & -1 >>> 31 - (t - 32) & -1 << a;
}
function mi(e, t, n, r) {
	return pi(e, t, n, r, 0) !== 0 || pi(e, t, n, r, 1) !== 0;
}
function hi(e, t, n, r, i, a, o, s) {
	let c = e.start[r], l = c + e.cnt[r], u = n.min, d = n.invBin, f = t.min, p = t.invBin;
	for (let t = c; t < l; t++) {
		if (mi($r(e.lo[t], u, d), $r(e.hi[t], u, d), o, s)) return !0;
		let n = e.coord[t];
		if (mi($r(n - dr, f, p), $r(n + dr, f, p), i, a)) return !0;
	}
	return !1;
}
function gi(e, t, n, r, i, a) {
	return hi(e.ch, e.ah, e.av, t, n, r, i, a) || hi(e.cv, e.av, e.ah, t, i, a, n, r);
}
function _i(e, t, n, r, i, a, o, s) {
	let c = e.start[r], l = c + e.cnt[r], u = e.coord, d = e.lo, f = e.hi, p = e.s0, m = e.s1, h = n.min, g = n.invBin, _ = n.binHead, v = n.next, y = n.ei, b = n.coord, x = n.lo, S = n.hi, C = n.ea, w = n.eb, T = t.min, E = t.invBin, D = t.binHead, O = t.next, k = t.ei, A = t.coord, j = t.lo, M = t.hi, N = t.s0, P = t.s1, F = t.ea, I = t.eb, L = n.masks[0], R = n.masks[1], z = t.masks[0], B = t.masks[1];
	for (let e = c; e < l; e++) {
		let t = u[e], n = d[e], r = f[e], c = p[e], l = m[e];
		if ((L | R) !== 0) {
			let e = $r(n, h, g), c = $r(r, h, g);
			for (let l = 0; l < 2; l++) {
				let u = pi(e, c, L, R, l), d = l === 0 ? 0 : 32;
				for (; u !== 0;) {
					let e = 31 - Math.clz32(u);
					u ^= 1 << e;
					let c = d + e;
					for (let e = _[c]; e !== -1; e = v[e]) if (y[e] !== o) {
						let o = b[e];
						if (n < o && o < r && x[e] < t && t < S[e]) {
							let t = C[e], n = w[e];
							if (t === i || t === a || n === i || n === a ? kr += Cr : (kr += Sr, Ar++), kr >= s) return !0;
						}
					}
				}
			}
		}
		if ((z | B) !== 0) {
			let e = $r(t - dr, T, E), u = $r(t + dr, T, E);
			for (let d = e; d <= u; d++) if (d < 32 ? z & 1 << d : B & 1 << d - 32) {
				for (let e = D[d]; e !== -1; e = O[e]) if (k[e] !== o) {
					let o = t - A[e];
					if (o > -7 && o < dr && M[e] > n + 1e-6 && r > j[e] + 1e-6 && Xr(n, r, c, l, j[e], M[e], N[e], P[e])) {
						let t = F[e], n = I[e];
						if (t === i || t === a || n === i || n === a ? kr += Cr : (kr += Sr, Ar++), kr >= s) return !0;
					}
				}
			}
		}
	}
	return !1;
}
function vi(e, t, n, r, i, a) {
	kr = 0, Ar = 0, e.ch.cnt[t] > 0 && _i(e.ch, e.ah, e.av, t, n, r, i, a) || e.cv.cnt[t] > 0 && _i(e.cv, e.av, e.ah, t, n, r, i, a);
}
var yi = Infinity, bi = -Infinity;
function xi(e, t, n, r, i) {
	let a = t ? e.ny : e.nx, o = t ? e.gy0 : e.gx0, s = t ? e.gy1 : e.gx1, c = t ? e.gx0 : e.gy0, l = t ? e.gx1 : e.gy1, u = t ? e.maxNodeH : pr, d = Infinity, f = -Infinity;
	if (e.nValidCount > 0) {
		let t = ei(a.c0, e.nValidCount, n - u - 1e-6);
		for (let o = t; o < e.nValidCount; o++) {
			let e = a.c0[o];
			if (e >= n) break;
			let t = a.c1[o];
			if (n < t && a.o1[o] > r && a.o0[o] < i) {
				let n = a.id[o];
				n !== Mr && n !== Nr && (e < d && (d = e), t > f && (f = t));
			}
		}
	}
	for (let t = Pr; t < Fr; t++) {
		let a = e.fgFlat[t];
		o[a] < n && n < s[a] && l[a] > r && c[a] < i && (o[a] < d && (d = o[a]), s[a] > f && (f = s[a]));
	}
	yi = d, bi = f;
}
var Si = 0, Ci = 0;
function wi(e, t, n, r) {
	n > e.grx1[t] ? Si = Yr(Ur, Si, e.grx1[t] + hr) : n < e.grx0[t] && (Si = Yr(Ur, Si, e.grx0[t] - hr)), r > e.gry1[t] ? Ci = Yr(Wr, Ci, e.gry1[t] + hr) : r < e.gry0[t] && (Ci = Yr(Wr, Ci, e.gry0[t] - hr));
}
function Ti(e, t) {
	Hr(e, t);
	let n = jr, r = e.nCands;
	if (Math.abs(Vr - zr) <= ur) {
		let t = (zr + Vr) * .5;
		xi(e, !0, t, Math.min(Rr, Br), Math.max(Rr, Br));
		let n = Number.isFinite(yi) ? yi : t - mr, r = Number.isFinite(yi) ? bi : t + 68;
		ci(e, !0, n - hr), ci(e, !0, r + hr);
	} else if (Math.abs(Br - Rr) <= ur) {
		let t = (Rr + Br) * .5;
		xi(e, !1, t, Math.min(zr, Vr), Math.max(zr, Vr));
		let n = Number.isFinite(yi) ? yi : t - fr, r = Number.isFinite(yi) ? bi : t + fr;
		ci(e, !1, n - hr), ci(e, !1, r + hr);
	} else {
		ui(e, !0, (Rr + Br) * .5), ui(e, !1, (zr + Vr) * .5);
		let t = Math.min(Rr, Br), r = Math.max(Rr, Br), i = Math.min(zr, Vr), a = Math.max(zr, Vr), o = 0, s = 0;
		for (let n = 0; n < 2; n++) xi(e, !1, n === 0 ? Rr : Br, i, a), Number.isFinite(yi) && (o = Yr(Ur, Yr(Ur, o, yi - hr), bi + hr)), xi(e, !0, n === 0 ? zr : Vr, t, r), Number.isFinite(yi) && (s = Yr(Wr, Yr(Wr, s, yi - hr), bi + hr));
		let c = e.lAIg[n], l = e.lBIg[n];
		Si = o, Ci = s, c >= 0 && c !== l && e.gValid[c] !== 0 && wi(e, c, Br, Vr), l >= 0 && l !== c && e.gValid[l] !== 0 && wi(e, l, Rr, zr);
		for (let t = 0; t < Si; t++) ui(e, !0, Ur[t]);
		for (let t = 0; t < Ci; t++) ui(e, !1, Wr[t]);
	}
	e.ePoolExtraStart[t] = r, e.ePoolExtraEnd[t] = e.nCands, e.eExpanded[t] = 1;
}
function Ei(e, t, n, r, i, a, o) {
	let s = t;
	for (; s > 0 && e.c0[s - 1] > r;) e.id[s] = e.id[s - 1], e.c0[s] = e.c0[s - 1], e.c1[s] = e.c1[s - 1], e.o0[s] = e.o0[s - 1], e.o1[s] = e.o1[s - 1], s--;
	e.id[s] = n, e.c0[s] = r, e.c1[s] = i, e.o0[s] = a, e.o1[s] = o;
}
function Di(e, t, n, r, i) {
	for (let a = 0; a < 2; a++) {
		let o = a === 0 ? t : n, s = e.count++;
		for (; s > 0 && e.coord[s - 1] > o;) e.coord[s] = e.coord[s - 1], e.o0[s] = e.o0[s - 1], e.o1[s] = e.o1[s - 1], s--;
		e.coord[s] = o, e.o0[s] = r, e.o1[s] = i;
	}
}
var Oi = (e, t, n, r) => {
	let i = Math.max(e, n), a = Math.min(t, r);
	if (i <= a) {
		let e = (i + a) * .5;
		return [e, e];
	}
	return t < n ? [t, n] : [e, r];
};
function ki(e, t) {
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
function Ai(e, t, n) {
	let r = -1, i = -1, a = -1, o = -1;
	for (let s = 0; s < n; s++) {
		let n = !1, c = 0;
		for (let n = 0; n < t; n++) {
			let t = e.rIdx[n], l = e.rLinkIdx[t], u = e.eChosen[n];
			s === 0 || gi(e, u, r, i, a, o) ? (vi(e, u, e.lEa[l], e.lEb[l], n, 0xde0b6b3a7640000), e.eXc[n] = kr, e.eXu[n] = Ar) : (kr = e.eXc[n], Ar = e.eXu[n]), Ar > 0 && (e.rrScore[c] = -(Ar * 300 + e.cBends[u] * 40 + e.rSpan[t]), e.rrXc[c] = kr, e.rrEi[c] = n, e.rrOrder[c] = c, c++);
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
			if (n && gi(e, c, e.ah.masks[2], e.ah.masks[3], e.av.masks[2], e.av.masks[3])) {
				if (vi(e, c, o, s, i, 0xde0b6b3a7640000), Ar === 0) continue;
				l = kr;
			} else l = e.rrXc[r];
			e.eExpanded[i] === 0 && Ti(e, i);
			let u = e.cSc[c] + l, d = c;
			for (let t = 0; t < 2; t++) {
				let n = t === 0 ? e.ePoolStart[i] : e.ePoolExtraStart[i], r = t === 0 ? e.ePoolEnd[i] : e.ePoolExtraEnd[i];
				for (let t = n; t < r; t++) {
					if (t === c) continue;
					let n = e.cSc[t];
					n >= u || (vi(e, t, o, s, i, u - n), n + kr < u && (u = n + kr, d = t));
				}
			}
			d !== c && (e.eChosen[i] = d, fi(e.ah, i), fi(e.av, i), di(e.ch, e.ah, d, o, s, i), di(e.cv, e.av, d, o, s, i), n = !0);
		}
		if (!n) break;
		r = e.ah.masks[2], i = e.ah.masks[3], a = e.av.masks[2], o = e.av.masks[3];
	}
}
function ji(e, t, n = Er) {
	let r = Infinity, i = -Infinity, a = Infinity, o = -Infinity, s = 0, c = 0;
	for (let n = 0; n < t.nNodes; n++) {
		let l = e.nodes[t.nids[n]];
		if (!l) {
			t.nbValid[n] = 0;
			continue;
		}
		let u = l.x + l.width * .5, d = l.y + lr, f = u - fr, p = d - mr, m = u + fr, h = l.y + l.height;
		h - p > c && (c = h - p), t.ncx[n] = u, t.ncy[n] = d, t.nbValid[n] = 1, f < r && (r = f), m > i && (i = m), p < a && (a = p), h > o && (o = h), Ei(t.ny, s, n, p, h, f, m), Ei(t.nx, s, n, f, m, p, h), s++;
	}
	t.nValidCount = s, t.maxNodeH = c, t.hb.count = 0, t.vb.count = 0;
	for (let n = 0; n < t.nGroups; n++) {
		let s = e.groups[t.gids[n]];
		if (!s) {
			t.gValid[n] = 0, t.gx0[n] = Infinity, t.gy0[n] = Infinity, t.gx1[n] = -Infinity, t.gy1[n] = -Infinity;
			continue;
		}
		let c = s.x, l = s.y, u = c + s.width, d = l + s.height;
		t.grx0[n] = c, t.gry0[n] = l, t.grx1[n] = u, t.gry1[n] = d, t.gx0[n] = c + gr, t.gy0[n] = l + gr, t.gx1[n] = u - gr, t.gy1[n] = d - gr, t.gValid[n] = 1, c < r && (r = c), u > i && (i = u), l < a && (a = l), d > o && (o = d), Di(t.hb, l, d, c, u), Di(t.vb, c, u, l, d);
	}
	Number.isFinite(r) || ([r, i, a, o] = [
		0,
		1e3,
		0,
		1e3
	]), t.av.min = r - 100, t.ah.min = a - 100, t.av.invBin = Dr / Math.max(1, i - r + 200), t.ah.invBin = Dr / Math.max(1, o - a + 200), t.ah.binHead.fill(-1), t.av.binHead.fill(-1), t.ah.masks.fill(0), t.av.masks.fill(0);
	let l = t.ah.min, u = t.ah.invBin, d = t.av.min, f = t.av.invBin, p = 0, m = 0, h = 0, g = 0;
	if (t.nGroups <= 64) {
		t.gYBinLo.fill(0), t.gYBinHi.fill(0), t.gXBinLo.fill(0), t.gXBinHi.fill(0);
		for (let e = 0; e < t.nGroups; e++) {
			if (t.gValid[e] === 0) continue;
			let n = $r(t.gy0[e], l, u), r = $r(t.gy1[e], l, u), i = $r(t.gx0[e], d, f), a = $r(t.gx1[e], d, f);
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
		let n = t.hb.coord[e], r = $r(n - _r, l, u), i = $r(n + _r, l, u);
		for (let e = r; e <= i; e++) e < 32 ? p |= 1 << e : m |= 1 << e - 32;
	}
	for (let e = 0, n = t.vb.count; e < n; e++) {
		let n = t.vb.coord[e], r = $r(n - _r, d, f), i = $r(n + _r, d, f);
		for (let e = r; e <= i; e++) e < 32 ? h |= 1 << e : g |= 1 << e - 32;
	}
	t.binOcc[0] = p, t.binOcc[1] = m, t.binOcc[2] = h, t.binOcc[3] = g;
	let _ = 0, v = 0, y = 0, b = 0;
	for (let e = 0; e < s; e++) {
		let n = $r(t.ny.c0[e], l, u), r = $r(t.ny.c1[e], l, u);
		for (let e = n; e <= r; e++) e < 32 ? _ |= 1 << e : v |= 1 << e - 32;
		let i = $r(t.nx.c0[e], d, f), a = $r(t.nx.c1[e], d, f);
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
			[o, c] = Oi(t.grx0[i], t.grx1[i], t.grx0[a], t.grx1[a]), [s, l] = Oi(t.gry0[i], t.gry1[i], t.gry0[a], t.gry1[a]);
		} else continue;
		t.rSpan[x] = Math.abs(c - o) + Math.abs(l - s), t.rXlo[x] = Math.min(o, c), t.rXhi[x] = Math.max(o, c), t.rYlo[x] = Math.min(s, l), t.rYhi[x] = Math.max(s, l), t.rX1[x] = o, t.rY1[x] = s, t.rX2[x] = c, t.rY2[x] = l, t.rLinkIdx[x] = e, t.rIdx[x] = x, x++;
	}
	t.E = x, ki(t, x), t.nCands = 0, t.ch.count = 0, t.cv.count = 0;
	for (let e = 0; e < x; e++) {
		Hr(t, e);
		let n = jr, r = t.lEa[n], i = t.lEb[n], a = t.nCands;
		if (Math.abs(Vr - zr) <= ur) si(t, ti(t.ch, (zr + Vr) * .5, Rr, Br, 0, 0), 1, t.cv.count, 0, 0, 0);
		else if (Math.abs(Br - Rr) <= ur) {
			let e = ti(t.cv, (Rr + Br) * .5, zr, Vr, 0, 0);
			si(t, t.ch.count, 0, e, 1, 0, wr);
		} else li(t, !0), li(t, !1);
		let o = t.nCands;
		t.ePoolStart[e] = a, t.ePoolEnd[e] = o, t.ePoolExtraStart[e] = o, t.ePoolExtraEnd[e] = o, t.eExpanded[e] = 0;
		let s = 0xde0b6b3a7640000, c = a, l = 0, u = 0, d = 0;
		for (let n = a; n < o; n++) {
			vi(t, n, r, i, e, 0xde0b6b3a7640000);
			let a = t.cSc[n] + kr;
			a < s && (s = a, c = n, l = Ar, u = t.cNh[n], d = t.cFl[n]);
		}
		if (u > 0 || d > 0 || l > 0) {
			Ti(t, e);
			for (let n = t.ePoolExtraStart[e], a = t.ePoolExtraEnd[e]; n < a; n++) {
				let a = t.cSc[n];
				a >= s || (vi(t, n, r, i, e, s - a), a + kr < s && (s = a + kr, c = n));
			}
		}
		t.eChosen[e] = c, di(t.ch, t.ah, c, r, i, e), di(t.cv, t.av, c, r, i, e);
	}
	Ai(t, x, n);
	let S = 0, C = 0, w = 0, { ah: T, av: E } = t, D = (e, t, n) => {
		let r = e.coord[t], i = e.lo[t], a = e.hi[t], o = e.s0[t], s = e.s1[t], c = e.ea[t], l = e.eb[t];
		for (let u = $r(r - dr, e.min, e.invBin), d = $r(r + dr, e.min, e.invBin); u <= d; u++) for (let d = e.binHead[u]; d !== -1; d = e.next[d]) {
			if (d <= t || e.ei[d] === n) continue;
			let u = e.ea[d], f = e.eb[d];
			if (u === c || u === l || f === c || f === l) continue;
			let p = r - e.coord[d];
			p > -7 && p < dr && e.hi[d] > i + 1e-6 && a > e.lo[d] + 1e-6 && Xr(i, a, o, s, e.lo[d], e.hi[d], e.s0[d], e.s1[d]) && w++;
		}
	};
	for (let e = 0; e < x; e++) {
		let n = t.eChosen[e];
		S += t.cBends[n] + (t.cNh[n] > 0 || t.cFl[n] > 0 ? 2 : 0), C += t.cLen[n];
		let r = e << 1, i = E.masks[0], a = E.masks[1];
		for (let t = 0, n = T.cnt[e]; t < n; t++) {
			let n = r + t, o = T.coord[n], s = T.lo[n], c = T.hi[n], l = T.ea[n], u = T.eb[n];
			if ((i | a) !== 0) {
				let t = $r(s, E.min, E.invBin), n = $r(c, E.min, E.invBin);
				for (let r = 0; r < 2; r++) {
					let d = pi(t, n, i, a, r), f = r === 0 ? 0 : 32;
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
		estLen: Math.round(C / vr * 1e3) / 1e3
	};
}
function Mi(e, t = null, n = .2) {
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
function Ni(e) {
	let t = "nNodes" in e ? e.nNodes : e.nodes.length, n = "directedLinkCount" in e ? e.directedLinkCount : e.links.length;
	return {
		tHeadLayoutMs: Math.max(.2, .0035 * n * n + .05 * t),
		tHeadRouteMs: Math.max(.2, .0045 * n * n * Math.sqrt(n)),
		tEstPerCandMs: Math.max(.002, 45e-6 * n * n + 3e-4 * n)
	};
}
// src/layout/selectionRule.ts
var Y = {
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
function Pi(e, t) {
	return Math.log(Math.trunc(e) + 1) + Math.log(Math.trunc(t) + 1);
}
function Fi(e, t) {
	return e < t ? -1 : +(e > t);
}
function X(e, t) {
	let n = 10 ** t;
	return Math.round(e * n) / n;
}
function Ii(e, t, n) {
	let r = e.get(t);
	r || (r = /* @__PURE__ */ new Set(), e.set(t, r)), r.add(n);
}
function Li(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function Ri(e) {
	let t = (e) => {
		let t = un();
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
function zi(e, t) {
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
var Bi = (e, t, n = 1) => fn(e, t, -n), Vi = (e, t, n = 1.5) => e.x - n <= t.x && e.y - n <= t.y && K(t) <= K(e) + n && q(t) <= q(e) + n;
function Hi(e) {
	return e !== void 0 && Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.width) && Number.isFinite(e.height);
}
function Ui(e, t) {
	let n = [], { nodes: r, groups: i } = t, a = (e, t, r) => {
		for (let i of e) {
			let e = t[i.id];
			Hi(e) ? (e.width <= 0 || e.height <= 0) && n.push(`nonpositive_${r}:${i.id}`) : n.push(`missing_or_nonfinite_${r}:${i.id}`);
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
			Bi(i, r[e.id]) && n.push(`node_overlap:${t.id},${e.id}`);
		}
	}
	let l = e.groups;
	for (let e of l) if (e.parentId !== void 0) {
		let t = i[e.parentId];
		t && !Vi(t, i[e.id]) && n.push(`group_outside_parent:${e.id}>${e.parentId}`);
	}
	let u = new Map(l.map((e) => [e.id, s(e.parentId)]));
	for (let e = 0; e < l.length; e++) {
		let t = l[e], r = i[t.id], a = u.get(t.id);
		for (let o = e + 1; o < l.length; o++) {
			let e = l[o];
			!a?.has(e.id) && !u.get(e.id)?.has(t.id) && Bi(r, i[e.id]) && n.push(`group_overlap:${t.id},${e.id}`);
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
				} else Vi(r, t) || n.push(`node_outside_parent:${e.id}>${e.parentId}`);
			}
		}
		for (let r of l) !a.has(r.id) && Bi(i[r.id], t) && n.push(`node_hits_foreign_group:${e.id},${r.id}`);
	}
	return n;
}
function Wi(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity, a = 0;
	for (let o of [e.nodes, e.groups]) for (let e in o) {
		let s = o[e];
		s && (s.x < t && (t = s.x), s.y < n && (n = s.y), s.x + s.width > r && (r = s.x + s.width), s.y + s.height > i && (i = s.y + s.height), a++);
	}
	return a === 0 ? [
		0,
		0,
		0,
		0
	] : [
		t,
		n,
		r - t,
		i - n
	];
}
function Gi(e) {
	let [, , t, n] = Wi(e);
	return n <= 0 ? Infinity : t / n;
}
function Ki(e, t = Y) {
	return e > t.maxAspect ? e / t.maxAspect : e < t.minAspect ? e > 0 ? t.minAspect / e : Infinity : 1;
}
function qi(e, t = Y) {
	let n = Gi(e);
	return [n >= t.minAspect && n <= t.maxAspect, n];
}
function Ji(e) {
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
function Yi(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var Xi = /* @__PURE__ */ new WeakMap(), Zi = /* @__PURE__ */ new WeakMap();
function Qi(e, t = Y) {
	if (t === Y) {
		let t = Xi.get(e);
		if (t !== void 0) return t;
	}
	let n = new Map(e.groups.map((e) => [e.id, e])), r = /* @__PURE__ */ new Map();
	for (let t of e.nodes) for (let e = t.parentId; e !== void 0; e = n.get(e)?.parentId) Li(r, e, t);
	let i = Ji(e), a = /* @__PURE__ */ new Map();
	for (let t of e.groups) Li(a, t.parentId ?? null, t);
	let o = [];
	for (let [e, n] of a.entries()) for (let a = 0; a < n.length; a++) {
		let s = n[a], c = r.get(s.id) ?? [];
		if (!(c.length < 2)) for (let l = a + 1; l < n.length; l++) {
			let a = n[l], u = r.get(a.id) ?? [];
			if (u.length < 2) continue;
			let d = Yi(c), f = Yi(u), p = 0, m = 0;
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
				jaccard: X(h, 4),
				nodesA: c.length,
				nodesB: u.length
			});
		}
	}
	return t === Y && Xi.set(e, o), o;
}
function $i(e, t, n, r = Y.twinAlignTolPx) {
	let i = e.groups[t], a = e.groups[n];
	return !i || !a ? !1 : Math.abs(i.x - a.x) <= r && Math.abs(i.x + i.width - (a.x + a.width)) <= r || Math.abs(i.y - a.y) <= r && Math.abs(i.y + i.height - (a.y + a.height)) <= r;
}
function ea(e, t, n = Y.twinAlignTolPx) {
	let r = 0;
	for (let i of t) $i(e, i.a, i.b, n) && r++;
	return r;
}
function ta(e, t, n = Y.twinAlignTolPx) {
	let r = [];
	for (let i of t) $i(e, i.a, i.b, n) || r.push([i.a, i.b]);
	return [r.length === 0, r];
}
function na(e, t, n) {
	return `${e ?? ""}\0${t}\0${n}`;
}
function ra(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = [];
	for (let t of e) r.has(t) || (r.set(t, 0), i.push(t));
	for (let e = 0; e < i.length; e++) {
		let a = i[e], o = (r.get(a) ?? 0) + 1;
		for (let e of t.get(a) ?? []) n?.has(e) || r.has(e) || (r.set(e, o), i.push(e));
	}
	return r;
}
function ia(e, t) {
	return e[0] - t[0] || e[1] - t[1] || e[2] - t[2];
}
function aa(e) {
	let t = Zi.get(e);
	if (t !== void 0) return t;
	let n = oa(e);
	return Zi.set(e, n), n;
}
function oa(e) {
	let t = new Map(e.nodes.map((e) => [e.id, e])), n = new Map(e.groups.map((e) => [e.id, e])), r = (e, n) => e !== n && t.has(e) && t.has(n), i = (e) => ({
		enabled: e,
		nodeEdges: [],
		paths: [],
		blockEdges: [],
		cyclicBlockEdges: /* @__PURE__ */ new Set(),
		wrapEligibleBlockEdges: /* @__PURE__ */ new Set()
	}), a = [], o = (t) => {
		for (let n of e.steps) {
			let e = t ? n.statics : n.animations;
			for (let i = 0; i < e.length; i++) {
				let o = e[i];
				o && r(o.from, o.to) && (t && o.direction === "bidirectional" || a.push({
					si: n.index,
					sti: i,
					from: o.from,
					to: o.to,
					dashed: o.style === "dashed"
				}));
			}
		}
	};
	o(!1);
	let s = !1;
	if (a.length === 0 && (o(!0), s = a.length > 0), a.length === 0) return i(!1);
	let c = a.filter((e) => !e.dashed), l = c.length > 0 ? c : a, u = /* @__PURE__ */ new Map();
	for (let e of l) u.has(e.from) || u.set(e.from, [
		e.si,
		e.sti,
		0
	]), u.has(e.to) || u.set(e.to, [
		e.si,
		e.sti,
		1
	]);
	let d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map();
	for (let t of e.steps) {
		if (!s) for (let e of t.statics) r(e.from, e.to) && e.direction !== "bidirectional" && d.add(e.to);
		for (let e of s ? t.statics : t.animations) r(e.from, e.to) && e.style === "solid" && e.direction !== "bidirectional" && Li(f, e.to, t.index);
	}
	let p = (e) => {
		if (d.has(e)) return !1;
		let t = f.get(e);
		return !t || t.length === 0 || (u.get(e)?.[0] ?? 999999) === 0 && t.every((e) => e > 0);
	}, m = /* @__PURE__ */ new Map();
	for (let e of t.keys()) {
		let r = [e];
		for (let i = t.get(e)?.parentId; i !== void 0; i = n.get(i)?.parentId) r.push(i);
		r.reverse(), m.set(e, r);
	}
	let h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = [];
	for (let e of l) {
		let { from: t, to: n } = e, r = `${t}\0${n}`;
		if (_.has(r)) continue;
		let i = u.get(t), a = u.get(n);
		i && a && ia(a, i) < 0 && !p(t) || ra([n], h).has(t) || (Ii(h, t, n), Li(g, t, n), _.set(r, e.si), v.push([
			t,
			n,
			e.si
		]));
	}
	if (v.length === 0) return i(!0);
	let y = /* @__PURE__ */ new Map();
	for (let [e, t, n] of v) {
		let [r, i, a] = zi(m.get(e) ?? [], m.get(t) ?? []);
		if (i === void 0 || a === void 0) continue;
		let o = y.get(r);
		o || (o = /* @__PURE__ */ new Map(), y.set(r, o));
		let s = `${i}\0${a}`, c = o.get(s);
		(!c || n < c[2]) && o.set(s, [
			i,
			a,
			n
		]);
	}
	let b = /* @__PURE__ */ new Set();
	for (let [e, t] of y.entries()) {
		let n = [];
		for (let [r, i, a] of t.values()) {
			let o = t.get(`${i}\0${r}`);
			o !== void 0 && a >= o[2] ? b.add(na(e, r, i)) : n.push([r, i]);
		}
		let r = /* @__PURE__ */ new Map();
		for (let [e, t] of n) Ii(r, e, t);
		for (let [t, i] of n) ra([i], r).has(t) && b.add(na(e, t, i));
	}
	let x = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Set();
	for (let [e, t] of v) x.set(t, (x.get(t) ?? 0) + 1), S.add(e), S.add(t);
	let C = [...S].filter((e) => (x.get(e) ?? 0) === 0 && p(e));
	C.length === 0 && (C = [...S].filter((e) => (x.get(e) ?? 0) === 0), C.length === 0 && (C = [...S]));
	let w = (e) => u.get(e) ?? [
		999999,
		999999,
		9
	], T = (e, t) => ia(w(e), w(t));
	C.sort(T);
	for (let e of g.values()) e.sort(T);
	let E = /* @__PURE__ */ new Map(), D = (e) => {
		let t = E.get(e);
		if (t) return t;
		let n = [
			0,
			1,
			[e]
		];
		for (let t of g.get(e) ?? []) {
			let r = _.get(`${e}\0${t}`) ?? 0, [i, a, o] = D(t), s = 1 / (1 + r) + i, c = 1 + a;
			(s > n[0] || s === n[0] && c > n[1]) && (n = [
				s,
				c,
				[e, ...o]
			]);
		}
		return E.set(e, n), n;
	}, O = D(C[0]);
	for (let e = 1; e < C.length; e++) {
		let t = D(C[e]);
		(t[0] > O[0] || t[0] === O[0] && t[1] > O[1]) && (O = t);
	}
	let k = new Set(O[2]), A = Math.min(...C.map((e) => w(e)[0])), j = [], M = [];
	for (let e of C) {
		let [, t, n] = D(e);
		if (t < 2) continue;
		let r = ra([e], g), i = !1;
		for (let e of r.keys()) if (k.has(e)) {
			i = !0;
			break;
		}
		(i || w(e)[0] === A) && (j.push(e), M.push(n));
	}
	j.length === 0 && (j = C, M = C.filter((e) => D(e)[1] >= 2).map((e) => D(e)[2]));
	let N = new Set(j), P = [...j], F = [], I = /* @__PURE__ */ new Set();
	for (let e = 0; e < P.length; e++) {
		let t = P[e], n = g.get(t) ?? [], r = n.some((e) => (g.get(e)?.length ?? 0) > 0);
		for (let e of n) {
			if (r && (g.get(e)?.length ?? 0) === 0) continue;
			let n = `${t}\0${e}`;
			I.has(n) || (I.add(n), F.push([t, e])), N.has(e) || (N.add(e), P.push(e));
		}
	}
	let L = [], R = /* @__PURE__ */ new Set();
	for (let [e, t] of F) {
		let [n, r, i] = zi(m.get(e) ?? [], m.get(t) ?? []);
		if (r === void 0 || i === void 0) continue;
		let a = na(n, r, i);
		b.has(a) || R.has(a) || (R.add(a), L.push({
			scope: n,
			fromBlock: r,
			toBlock: i,
			fromNode: e,
			toNode: t
		}));
	}
	let z = /* @__PURE__ */ new Map();
	for (let t of e.steps) for (let e of [t.animations, t.statics]) for (let t of e) {
		if (t.style !== "solid" || t.direction === "bidirectional" || !r(t.from, t.to)) continue;
		let [e, n, i] = zi(m.get(t.from) ?? [], m.get(t.to) ?? []);
		if (n === void 0 || i === void 0) continue;
		let a = z.get(e);
		a || (a = /* @__PURE__ */ new Map(), z.set(e, a)), Ii(a, n, i);
	}
	let B = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new Map();
	for (let e of L) Li(V, e.scope, e);
	for (let [e, t] of V.entries()) {
		let n = z.get(e);
		if (!n) continue;
		let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
		for (let e of t) i.set(e.fromBlock, (i.get(e.fromBlock) ?? 0) + 1), r.set(e.toBlock, (r.get(e.toBlock) ?? 0) + 1), Ii(a, e.toBlock, e.fromBlock), o.add(e.fromBlock), o.add(e.toBlock);
		let s = null;
		for (let c of t) {
			let { fromBlock: t, toBlock: l } = c;
			if ((r.get(t) ?? 0) < 1 || (i.get(l) ?? 0) !== 0) continue;
			let u = ra(a.get(t) ?? [], a);
			if (u.size === 0) continue;
			if (!s) {
				s = /* @__PURE__ */ new Map();
				for (let [e, t] of n.entries()) for (let n of t) Ii(s, n, e);
			}
			let d = ra([l], n, o), f = ra(u.keys(), s, o), p = [], m = /* @__PURE__ */ new Map();
			for (let [e, t] of d.entries()) {
				let n = f.get(e);
				e !== l && n !== void 0 && (p.push(e), m.set(e, [n, t]));
			}
			p.length > 0 && (c.wrapEligible = !0, c.wrapAncBlocks = [...u.keys()], c.wrapReturnBlocks = p, c.wrapReturnDist = m, B.add(na(e, t, l)));
		}
	}
	return {
		enabled: !0,
		nodeEdges: F,
		paths: M,
		blockEdges: L,
		cyclicBlockEdges: b,
		wrapEligibleBlockEdges: B
	};
}
function sa(e, t, n, r = null) {
	if (!t.enabled) return [];
	let i = new Map(e.nodes.map((e) => [e.id, e])), a = new Map(e.groups.map((e) => [e.id, e])), o = new Set(n), s = (e) => {
		if (o.has(e)) return e;
		for (let t = i.get(e)?.parentId; t !== void 0; t = a.get(t)?.parentId) if (o.has(t)) return t;
	}, c = [], l = /* @__PURE__ */ new Set();
	for (let [e, n] of t.nodeEdges) {
		let i = s(e), a = s(n);
		if (i === void 0 || a === void 0 || i === a) continue;
		let o = `${i}\0${a}`, u = na(r, i, a);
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
function ca(e, t) {
	return e.groups[t] ?? e.nodes[t];
}
function la(e, t, n, r = Y.blockSepTolPx) {
	let i = ca(e, t), a = ca(e, n);
	if (!i || !a || i.x + i.width <= a.x + r) return "RIGHT";
	if (a.x + a.width <= i.x + r) return "LEFT";
	if (i.y + i.height <= a.y + r) return "DOWN";
	if (a.y + a.height <= i.y + r) return "UP";
	let o = a.x + a.width / 2 - (i.x + i.width / 2), s = a.y + a.height / 2 - (i.y + i.height / 2);
	return s < 0 && Math.abs(s) > Math.abs(o) ? "UP" : o < 0 && Math.abs(o) >= Math.abs(s) ? "LEFT" : Math.abs(o) >= Math.abs(s) ? "RIGHT" : "DOWN";
}
var ua = /* @__PURE__ */ new Set();
function da(e, t, n = Y.blockSepTolPx) {
	let r = t.wrapReturnBlocks;
	if (!t.wrapEligible || !r || r.length === 0) return !1;
	for (let i = 0; i < r.length; i++) if (la(e, t.toBlock, r[i], n) === "LEFT") return !0;
	return !1;
}
function fa(e, t, n = Y.blockSepTolPx) {
	let r = null;
	for (let i = 0; i < t.length; i++) {
		let a = t[i], o = a.wrapReturnBlocks;
		if (!a.wrapEligible || !o || o.length === 0 || la(e, a.fromBlock, a.toBlock, n) !== "DOWN") continue;
		let s = !1;
		for (let t = 0; t < o.length; t++) {
			let i = o[t];
			la(e, a.toBlock, i, n) === "LEFT" && (r ??= /* @__PURE__ */ new Set(), r.add(i), s = !0);
		}
		s && r && r.add(a.toBlock);
	}
	return r ?? ua;
}
function pa(e, t, n = Y) {
	let r = 0, i = 0, a = fa(e, t, n.blockSepTolPx);
	for (let o of t) {
		let t = la(e, o.fromBlock, o.toBlock, n.blockSepTolPx), s = o.scope !== null && a.has(o.scope);
		t === "UP" || (s ? t === "RIGHT" : t === "LEFT") ? r++ : t === "DOWN" && !da(e, o, n.blockSepTolPx) && i++;
	}
	return [r, i];
}
function ma(e, t, n, r, i, a, o, s, c, l, u) {
	if (e > r + u) return !1;
	let d = Math.max(t, i), f = Math.min(n, a);
	return o >= e - u && s <= r + u && d < f && c < f - u && l > d + u;
}
function ha(e, t) {
	let n = new Set(e), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a;
	for (let e of t) n.has(e.fromBlock) && n.has(e.toBlock) && (r.add(e.fromBlock), r.add(e.toBlock), a ??= e.scope ?? "(top)", Ii(i, e.fromBlock, e.toBlock));
	if (a === void 0) return null;
	let o = e.filter((e) => !r.has(e));
	if (o.length === 0) return null;
	let s = [];
	for (let e of r) for (let t of ra(i.get(e) ?? [], i).keys()) t !== e && s.push([e, t]);
	return {
		scopeName: a,
		mfPairs: s,
		supportBlocks: o
	};
}
function ga(e, t, n, r, i) {
	let a = (e, t, r, i) => i ? ma(q(e), e.x, K(e), t.y, t.x, K(t), r.y, q(r), r.x, K(r), n) : ma(K(e), e.y, q(e), t.x, t.y, q(t), r.x, K(r), r.y, q(r), n);
	for (let [n, o] of t.mfPairs) {
		let s = ca(e, n), c = ca(e, o);
		if (!s || !c) continue;
		let [l, u] = r ? [c, s] : [s, c];
		for (let r of t.supportBlocks) {
			let t = ca(e, r);
			t && (a(l, u, t, !1) && i(n, o, r, "H"), a(s, c, t, !0) && i(n, o, r, "V"));
		}
	}
}
function _a(e, t, n = Y.blockSepTolPx, r = !1) {
	let i = 0;
	return ga(e, t, n, r, () => {
		i++;
	}), i;
}
function va(e, t, n, r = Y.blockSepTolPx, i = !1) {
	let a = ha(t, n);
	return a ? _a(e, a, r, i) : 0;
}
function ya(e, t, n, r = Y) {
	let i = /* @__PURE__ */ new Map();
	for (let e of n) Li(i, e.scope, e);
	let a = fa(t, n, r.blockSepTolPx), o = 0;
	for (let [n, s] of i.entries()) {
		let i = [...e.groups.filter((e) => (e.parentId ?? null) === n).map((e) => e.id), ...e.nodes.filter((e) => (e.parentId ?? null) === n).map((e) => e.id)];
		o += va(t, i, s, r.blockSepTolPx, n !== null && a.has(n));
	}
	return o;
}
function ba(e, t, n, r = Y) {
	let [i, a] = pa(t, n, r);
	return [i + ya(e, t, n, r), a];
}
function xa(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = t[n];
		if (r !== i) return typeof r == "number" ? r - i : Fi(r, i);
	}
	return 0;
}
function Sa(e, t) {
	let n = (e) => [
		X(e.x, 2),
		X(e.y, 2),
		X(e.width, 2),
		X(e.height, 2)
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
			X(o.x + o.width / 2, 1),
			X(o.y + o.height / 2, 1),
			X(s.x + s.width / 2, 1),
			X(s.y + s.height / 2, 1),
			r,
			i
		];
		a.set(c.join(","), c);
	};
	for (let t of e.steps) {
		for (let e of t.animations) o(e.from, e.to, 1, +(e.style === "dashed"));
		for (let e of t.statics) o(e.from, e.to, 0, +(e.style === "dashed"));
	}
	let s = [...a.values()].sort(xa);
	return JSON.stringify({
		g: r.sort(xa),
		n: i.sort(xa),
		l: s
	});
}
function Ca(e, t, n = Y) {
	return !e.structureOk || e.crossings > t.crossings || e.railBends > t.railBends + n.maxBendsIncrease || e.railLen > t.railLen * n.maxRailLenRatio + 1e-9 || e.flowReversals > t.flowReversals || e.flowReversals === t.flowReversals && e.flowBends > t.flowBends || !e.twinsOk || t.aspectDist === 1 && e.aspectDist > 1 + 1e-12 || t.aspectDist > 1 && e.aspectDist > t.aspectDist + 1e-9 ? !1 : !(n.requireRailLeftNoWorse && e.railLeft > t.railLeft + 1e-9);
}
function wa(e, t, n, r, i, a, o = {}) {
	let s = o.cfg ?? Y, c = o.twins ?? Qi(e, s), l = o.mainFlowBlockEdges ?? aa(e).blockEdges, u = Ui(e, n).length === 0, [d, f] = qi(n, s), [p] = ta(n, o.headAlignedTwins ?? [], s.twinAlignTolPx), [m, h] = pa(n, l, s), g = m + (o.scopeBlocks ? va(n, o.scopeBlocks, l, s.blockSepTolPx) : ya(e, n, l, s)), _ = Pi(r, i), v = {
		cid: t,
		crossings: Math.trunc(r),
		railBends: Math.trunc(i),
		railLen: a,
		railLeft: o.railLeft ?? 0,
		y1: _,
		score: _,
		aspect: f,
		aspectDist: Ki(f, s),
		structureOk: u,
		shapeOk: d,
		twinsOk: p,
		alignedTwins: ea(n, c, s.twinAlignTolPx),
		flowReversals: g,
		flowBends: h,
		flowViolations: g + h,
		paretoOk: u,
		valid: u,
		canonicalKey: Sa(e, n),
		...o.desc === void 0 ? {} : { desc: o.desc }
	};
	return o.headEval !== void 0 && (v.paretoOk = Ca(v, o.headEval, s), v.valid = v.paretoOk), v;
}
function Ta(e, t) {
	return e.flowReversals - t.flowReversals || e.flowBends - t.flowBends || t.alignedTwins - e.alignedTwins || X(e.railLen, 6) - X(t.railLen, 6) || X(e.y1, 9) - X(t.y1, 9) || Fi(e.canonicalKey, t.canonicalKey);
}
function Ea(e) {
	if (e.length <= 1) return "single_candidate";
	let t = e, n = (e) => {
		let n = Math.min(...t.map(e));
		t = t.filter((t) => e(t) === n);
	};
	return n((e) => e.flowReversals), n((e) => e.flowBends), t.length === 1 ? "priority_1_flow" : (n((e) => -e.alignedTwins), t.length === 1 ? "priority_2_twins" : (n((e) => X(e.railLen, 6)), t.length === 1 ? "priority_3_rail_len" : (n((e) => X(e.y1, 9)), t.length === 1 ? "priority_4_y1" : "priority_5_canonical")));
}
function Da(e, t, n, r = {}) {
	let i = r.cfg ?? Y, a = r.twins ?? Qi(e, i), o = a.filter((e) => $i(n.layout, e.a, e.b, i.twinAlignTolPx)), s = r.mainFlow ?? aa(e), c = r.scopeBlocks ? sa(e, s, r.scopeBlocks, r.scopeParent ?? null) : s.blockEdges, l = (t, n) => wa(e, t.id, t.layout, t.crossings, t.railBends, t.railLen, {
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
	let p = d.filter((e) => e.valid), m = (e) => e.y1 < u.y1 - i.margin - 1e-12, h = [...p].sort((e, t) => X(e.y1, 9) - X(t.y1, 9) || Ta(e, t)), g = h[0] ?? u, _ = (e, t, n, r, i) => ({
		selectedId: e.cid,
		selected: e,
		head: u,
		changedFromHead: t,
		reason: n,
		remainingInMargin: r,
		decidedBy: i
	});
	if (!p.some((e) => e.cid !== u.cid && m(e)) || !m(g)) return _(u, !1, "within_margin_keep_head", 0, "keep_head_within_margin");
	let v = h.filter((e) => e.y1 <= g.y1 + i.margin + 1e-12 && m(e)).sort(Ta), y = v[0] ?? u;
	return _(y, y.canonicalKey !== u.canonicalKey, "beat_head_beyond_margin", v.length, Ea(v));
}
// src/layout/twinAlign.ts
var Oa = !1;
function ka() {
	return Oa;
}
function Aa(e) {
	let t = Oa;
	Oa = !0;
	try {
		return e();
	} finally {
		Oa = t;
	}
}
var Z = (e, t) => t === "x" ? e.x : e.y, ja = (e, t) => t === "x" ? e.width : e.height, Ma = (e, t) => Z(e, t) + ja(e, t), Na = (e, t) => Z(e, t) + ja(e, t) / 2, Pa = (e, t) => e < t ? `${e}\0${t}` : `${t}\0${e}`;
function Fa(e, t, n, r) {
	t === "x" ? (e.x = n, e.width = r) : (e.y = n, e.height = r);
}
function Ia(e, t, n, r) {
	if (e === null) return t.x >= 0 && t.y >= 0;
	let i = n.groups[e], a = r.get(e);
	if (!i || !a) return !1;
	let o = sn(a.label, i.width, !!a.icon);
	return t.x >= i.x + 16 - .5 && t.x + t.width <= i.x + i.width - 16 + .5 && t.y >= i.y + o + 16 - .5 && t.y + t.height <= i.y + i.height - 16 + .5;
}
function La(e, t, n) {
	let r = 0;
	for (let [i, a] of e) {
		if (n && !n.has(i) && !n.has(a)) continue;
		let e = t.nodes[i], o = t.nodes[a];
		e && o && (r += Math.abs(e.x + e.width / 2 - (o.x + o.width / 2)) + Math.abs(e.y + 50 - (o.y + 50)));
	}
	return r;
}
function Ra(e, t, n, r, i) {
	if (i !== 0) for (let [a, o] of [[t, e.groups], [n, e.nodes]]) for (let e of a) {
		let t = o[e];
		t && (r === "x" ? t.x += i : t.y += i);
	}
}
function za(e, t, n) {
	if (t !== 0 || n !== 0) for (let r of [e.groups, e.nodes]) for (let e in r) {
		let i = r[e];
		i && (i.x += t, i.y += n);
	}
}
function Ba(e, t, n, r, i) {
	if (!e || e.length === 0) return;
	let a = Z(t, r), o = Ma(t, r), s = Z(n, r), c = Ma(n, r);
	for (let t of e) {
		let e = i[t.id];
		if (!e) continue;
		let n = r === "x" ? e.width / 2 : 50, l = Z(e, r) + n, u = Math.abs(l - a) <= 2 ? s : Math.abs(l - o) <= 2 ? c : null;
		u !== null && (r === "x" ? e.x = Math.round(u - n) : e.y = Math.round(u - n));
	}
}
function Va(e, t) {
	let n = 0, r = 0;
	for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
		let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
		n += Math.min(a, o), r += Math.max(a, o);
	}
	return [r > 0 ? n / r : 0, n];
}
function Ha(e, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set()) {
	let r = [];
	for (let i of e) t.has(i.a) || n.has(i.b) || (t.add(i.a), n.add(i.b), r.push([i.a, i.b]));
	return r;
}
function Ua(e, t) {
	if (e.length === 0) return 0;
	let n = 0, r = -1;
	for (let i of e) {
		let a = 0;
		for (let n of e) Math.abs(n - i) <= t && a++;
		(a > r || a === r && Math.abs(i) < Math.abs(n) - .5) && (r = a, n = i);
	}
	return n;
}
function Wa(e) {
	let t = new Map(e.groups.map((e) => [e.id, e])), n = new Map(e.nodes.map((e) => [e.id, e])), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
	for (let t of e.groups) Li(r, t.parentId ?? null, t.id), t.parentId !== void 0 && Li(a, t.parentId, t.id), i.set(t.id, []), s.set(t.id, [t.id]), c.set(t.id, []), l.set(t.id, []);
	for (let n of e.groups) for (let e = n.parentId; e !== void 0; e = t.get(e)?.parentId) s.get(e)?.push(n.id);
	for (let n of e.nodes) {
		n.mount === "border" ? n.parentId !== void 0 && Li(o, n.parentId, n) : (Li(i, n.parentId ?? null, n), n.parentId !== void 0 && Li(a, n.parentId, n.id));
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
var Ga = (e, t, n) => t.groupById.has(n) ? e.groups[n] : e.nodes[n];
function Ka(e, t, n) {
	let r = [...e.childGroupsByParent.get(t) ?? [], ...(e.directNonMountNodes.get(t) ?? []).map((e) => e.id)];
	return n ? r.filter((t) => Ga(n, e, t) !== void 0) : r;
}
function qa(e, t, n, r, i) {
	if (i !== 0) {
		if (t.groupById.has(n)) Ra(e, t.subGroupsMap.get(n) ?? [n], t.subNodesMap.get(n) ?? [], r, i);
		else {
			let t = e.nodes[n];
			if (!t) return;
			r === "x" ? t.x += i : t.y += i;
		}
	}
}
function Ja(e, t, n, r) {
	let i = r === "x" ? "y" : "x", a = Infinity;
	for (let o = 0; o < n.length; o++) {
		let s = Ga(e, t, n[o]);
		if (s) for (let c = o + 1; c < n.length; c++) {
			let o = Ga(e, t, n[c]);
			if (o && Z(s, i) < Ma(o, i) && Z(o, i) < Ma(s, i)) {
				let e = Math.max(Z(o, r) - Ma(s, r), Z(s, r) - Ma(o, r));
				e >= 16 && e < a && (a = e);
			}
		}
	}
	return Number.isFinite(a) ? a : 32;
}
function Ya(e, t) {
	let [n, r] = Wi(t), [i, a] = Wi(e);
	za(e, Math.max(0, Math.max(0, n) - i), Math.max(0, Math.max(0, r) - a));
}
var Xa = (e, t, n, r) => e.every((e) => !$i(t, e.a, e.b, r) || $i(n, e.a, e.b, r));
function Za(e, t, n, r, i, a, o, s, c = 0) {
	let l = a === "x" ? "y" : "x", u = new Set(i), d = new Set(i);
	for (let i = 0; i < r.length * 2; i++) {
		let i = !1;
		for (let f of [...d]) {
			let p = Ga(e, n, f), m = t(f);
			for (let h of r) {
				if (u.has(h) || h === f) continue;
				let r = Ga(e, n, h);
				if (s === "bi") {
					if (Z(r, l) >= Ma(p, l) || Z(p, l) >= Ma(r, l)) continue;
				} else if (!dn(p, r)) continue;
				let g = !0, _ = o;
				if (s !== "pos-overlap") {
					let e = t(h), n = Z(e, a) - Ma(m, a), r = Z(m, a) - Ma(e, a);
					if (s === "bi-overlap") {
						let t = Z(e, l) < Ma(m, l) && Z(m, l) < Ma(e, l);
						if (a === "y" && !t && r < -.5 && n < -.5) continue;
						g = Na(e, a) >= Na(m, a) - .5;
					} else g = Na(e, a) > Na(m, a) + .5 || Math.abs(Na(e, a) - Na(m, a)) <= .5 && c >= 0;
					let i = g ? n : r;
					_ = i >= 16 ? i : o;
				}
				let v = g ? Ma(p, a) + _ - Z(r, a) : Ma(r, a) - (Z(p, a) - _);
				v > .5 && (qa(e, n, h, a, g ? v : -v), d.add(h), i = !0);
			}
		}
		if (!i) break;
	}
}
var Qa = (e, t, n, r) => !r || e < r.cross || e === r.cross && t < r.len - .5 || e === r.cross && Math.abs(t - r.len) <= .5 && n < r.tie - .5, $a = (e, t) => e.y1 < t.y1 - 1e-9 && e.railBends <= t.railBends && e.railLen <= t.railLen + 1e-6, eo = (e, t, n) => !t || e.y1 < t.y1 - 1e-9 || Math.abs(e.y1 - t.y1) <= 1e-9 && (e.crossings < t.crossings || e.crossings === t.crossings && (e.sharedCrossings < t.sharedCrossings || e.sharedCrossings === t.sharedCrossings && n()));
function to(e, t, n) {
	let r = Infinity, i = Infinity, a = -Infinity, o = -Infinity, s = 0;
	for (let c of n) {
		let n = Ga(e, t, c);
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
function no(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) Li(t, n.icon.toLowerCase(), n);
	return t;
}
var ro = (e, t) => Math.abs(t.y + t.height / 2 - (e.y + e.height / 2)) > Math.abs(t.x + t.width / 2 - (e.x + e.width / 2)) ? "x" : "y", io = (e) => [[e.a, e.b], [e.b, e.a]], ao = (e, t, n) => Math.abs(e.y + e.height / 2 - (t.y + t.height / 2)) <= n, oo = (e, t, n, r, i) => {
	let [a, o] = ba(e, t, n);
	return a > r || a === r && o > i ? null : [a, o];
}, so = (e, t, n, r, i) => Ui(e, t).length === 0 ? oo(e, t, n, r, i) : null, co = (e, t, n, r) => e.crossings <= t.crossings && (e.sharedCrossings <= t.sharedCrossings || e.crossings + e.sharedCrossings < t.crossings + t.sharedCrossings) && e.railLen <= t.railLen + .5 && (n ? e.crossings + e.railBends <= t.crossings + t.railBends : e.railBends <= t.railBends) && (r || e.y1 < t.y1 - 1e-4);
function lo(e, t, n, r, i, a) {
	let o = e.groups[n], s = { ...o };
	return Fa(o, r, i, a), Ba(t.directMountsByGroup.get(n), s, o, r, e.nodes), o;
}
var uo = (e, t, n, r) => r.every((r) => {
	let i = Ga(e, t, r);
	return !i || Ia(n, i, e, t.groupById);
});
function fo(e, t, n, r, i, a, o) {
	if (i === null) Ya(n, t);
	else if (a) o && ko(n, t, r, i);
	else if (!uo(n, r, i, Ka(r, i))) return null;
	let s = Ln(e, n);
	return Ui(e, s).length === 0 ? s : null;
}
var po = (e, t, n, r, i = r) => {
	let a = e.groupById.get(t), o = e.groupById.get(n);
	return a && o ? sn(o.label, r, !!o.icon) - sn(a.label, i, !!a.icon) : 0;
};
function mo(e, t, n, r, i, a, o, s, c, l) {
	let u = e.groups[r];
	if (!u || !n.groupById.has(r) || !n.groupById.has(i)) return !1;
	let d = c ?? u.width, f = l ?? u.height, p = po(n, r, i, d);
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
function ho(e, t, n = !1) {
	if (e.groups.length < 2) return t;
	let r = Y.twinAlignTolPx, i = Y.blockSepTolPx, a = Y.twinJaccardMin, o = Qi(e, Y);
	if (o.length === 0) return t;
	let s = Wa(e), { groupById: c, nodeById: l, childGroupsByParent: u, directItemsByGroup: d, directMountsByGroup: f, subGroupsMap: p, subNodesMap: m, descNonMountNodes: h } = s, g = (e) => {
		let t = 0;
		for (let n = c.get(e)?.parentId; n !== void 0; n = c.get(n)?.parentId) t++;
		return t;
	}, _ = new Set(o.map((e) => Pa(e.a, e.b))), v = null, y = null, b = () => y ??= Qn(e), x = null, S = () => x ??= aa(e).blockEdges, C = (e, t) => Ga(e, s, t), w = (e, t) => Ka(s, e, t), T = (e, t, n, r) => qa(e, s, t, n, r), E = (e, t) => Xa(o, e, t, r), D = (e, t, n, r) => {
		let i = r ? g(n.a) - g(t.a) : g(t.a) - g(n.a);
		if (i !== 0) return i;
		let a = e.groups[t.a], o = e.groups[t.b], s = e.groups[n.a], c = e.groups[n.b];
		return Math.min(a.y, o.y) - Math.min(s.y, c.y) || Math.min(a.x, o.x) - Math.min(s.x, c.x) || Math.max(a.y, o.y) - Math.max(s.y, c.y) || Math.max(a.x, o.x) - Math.max(s.x, c.x);
	}, O = (e, t, n = !0) => {
		let r = e.groups[t.a], a = e.groups[t.b];
		if (!r || !a) return null;
		let o = u.get(t.parent) ?? [];
		for (let s of ["x", "y"]) {
			let c = s === "x" ? "y" : "x";
			if (Ma(r, c) > Z(a, c) + i && Ma(a, c) > Z(r, c) + i) continue;
			if (n) {
				let e = Na(r, s), t = Na(a, s);
				if (!(e >= Z(a, s) && e <= Ma(a, s)) && !(t >= Z(r, s) && t <= Ma(r, s))) continue;
			}
			let l = Math.min(Ma(r, c), Ma(a, c)), u = Math.max(Z(r, c), Z(a, c)), d = Math.min(Z(r, s), Z(a, s)), f = Math.max(Ma(r, s), Ma(a, s));
			if (!o.some((n) => {
				if (n === t.a || n === t.b || _.has(Pa(n, t.a)) || _.has(Pa(n, t.b))) return !1;
				let r = e.groups[n];
				return r !== void 0 && Z(r, c) >= l - i && Ma(r, c) <= u + i && Z(r, s) < f - i && Ma(r, s) > d + i;
			})) return s;
		}
		return null;
	}, k = (t, n, r, i) => {
		let a = n.groups[r];
		if (!a || !Ia(i, a, n, c)) return !1;
		for (let e of u.get(i) ?? []) {
			let t = e === r ? void 0 : n.groups[e];
			if (t && dn(a, t)) return !1;
		}
		return E(t, n) && Ui(e, n).length === 0;
	}, A, j = (t) => {
		if (!A) {
			A = [];
			let t = /* @__PURE__ */ new Set();
			for (let n of e.steps) for (let e of n.animations) {
				if (e.from === e.to || e.direction === "bidirectional") continue;
				let n = `${e.from}\0${e.to}`;
				t.has(n) || (t.add(n), A.push([e.from, e.to]));
			}
		}
		let n = 0;
		for (let [e, r] of A) {
			let a = t.nodes[e], o = t.nodes[r];
			a && o && Na(o, "x") > Na(a, "x") + i && n++;
		}
		return n;
	}, M = o.filter((e) => e.a in t.groups && e.b in t.groups && !$i(t, e.a, e.b, r)).sort((e, n) => D(t, e, n, !0));
	for (let e of M) {
		let n = v ?? t;
		if ($i(n, e.a, e.b, r)) continue;
		let i = O(n, e);
		if (!i) continue;
		let a = n.groups[e.a], o = n.groups[e.b], c = ja(a, i), l = ja(o, i);
		if (Math.abs(c - l) <= r) {
			let t = b(), r = rr($n(t, n)), a = e.parent === null ? void 0 : n.groups[e.parent], o = a ? Na(a, i) : null, s = null;
			for (let [a, c] of io(e)) {
				let l = Z(n.groups[c], i) - Z(n.groups[a], i);
				if (Math.abs(l) <= .5) continue;
				let u = Ri(n), d = m.get(a) ?? [];
				if (Ra(u, p.get(a) ?? [a], d, i, l), !k(n, u, a, e.parent)) continue;
				let f = rr($n(t, u));
				if (f > r) continue;
				let h = La(t, u, new Set(d)), g = o === null ? 0 : Math.abs(Na(u.groups[a], i) - o);
				Qa(f, h, g, s) && (s = {
					trial: u,
					cross: f,
					len: h,
					tie: g
				});
			}
			s && (v = s.trial);
		} else {
			let [t, r] = c >= l ? [e.a, e.b] : [e.b, e.a], a = n.groups[t], o = n.groups[r], u = Z(a, i), d = ja(a, i), f = Z(o, i), h = Ma(o, i), g = Ri(n), _ = f < u - .5 ? u - f : h > u + d + .5 ? u + d - h : 0;
			if (_ !== 0) {
				let e = b(), t = rr($n(e, n));
				if (Ra(g, p.get(r) ?? [r], m.get(r) ?? [], i, _), rr($n(e, g)) > t) continue;
			}
			lo(g, s, r, i, u, d), k(n, g, r, e.parent) && (v = g);
		}
	}
	if (n) for (let n of M) {
		let i = v ?? t;
		if ($i(i, n.a, n.b, r)) continue;
		let a = O(i, n, !1);
		if (!a) continue;
		let o = n.parent, c = w(o, i), l = new Map(c.map((e) => [e, { ...C(i, e) }])), u = Ja(i, s, c, a), d = b(), f = rr($n(d, i)), [p, m] = ba(e, i, S()), h = j(i), g = null;
		for (let [t, r] of io(n)) {
			let n = i.groups[r], _ = i.groups[t], v = Z(n, a), y = Math.max(ja(n, a), ja(_, a)), b = v - Z(_, a), x = Ri(i);
			T(x, t, a, b);
			for (let e of [r, t]) ja(x.groups[e], a) < y - .5 && lo(x, s, e, a, v, y);
			if (Za(x, (e) => l.get(e), s, c, [r, t], a, u, "bi", b), o === null) Ya(x, i);
			else if (!uo(x, s, o, c)) continue;
			if (!E(i, x) || Ui(e, x).length !== 0) continue;
			let C = rr($n(d, x));
			if (C > f || j(x) < h || !oo(e, x, S(), p, m)) continue;
			let w = La(d, x), D = Math.abs(b);
			Qa(C, w, D, g) && (g = {
				trial: x,
				cross: C,
				len: w,
				tie: D
			});
		}
		g && (v = g.trial);
	}
	let N = (e, t, n) => {
		let r = to(n, s, d.get(e) ?? []);
		return r ? t === "x" ? r.maxR - r.minX : r.maxB - r.minY : 0;
	}, P = (e) => {
		if (c.has(e)) return Yi(h.get(e) ?? []);
		let t = l.get(e);
		return t ? Yi([t]) : /* @__PURE__ */ new Map();
	}, F = (e, t, n, i) => {
		let o = n === "x" ? "y" : "x", s = (d.get(e) ?? []).filter((e) => C(i, e) !== void 0), l = (d.get(t) ?? []).filter((e) => C(i, e) !== void 0), u = new Map([...s, ...l].map((e) => [e, P(e)])), f = [];
		for (let e of s) {
			let t = C(i, e), r = c.has(e), s = u.get(e);
			for (let d of l) {
				if (c.has(d) !== r) continue;
				let [l] = Va(s, u.get(d));
				if (l < a) continue;
				let p = C(i, d);
				f.push({
					a: e,
					b: d,
					jac: l,
					dist: Math.abs(Z(t, n) - Z(p, n)),
					pdist: Math.abs(Z(t, o) - Z(p, o)),
					apos: Z(t, n),
					tpos: Z(p, n)
				});
			}
		}
		f.sort((e, t) => t.jac - e.jac || e.dist - t.dist || e.pdist - t.pdist || e.apos - t.apos || e.tpos - t.tpos);
		let p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set(), h = Ha(f, p, m), g = s.filter((e) => c.has(e)), _ = l.filter((e) => c.has(e));
		if (g.length >= 2 && g.length === _.length) {
			let e = g.filter((e) => !p.has(e)), t = _.filter((e) => !m.has(e));
			if (e.length === 1 && t.length === 1) {
				let [a, o] = [e[0], t[0]], [s, c] = [i.groups[a], i.groups[o]], [, l] = Va(u.get(a), u.get(o));
				l >= 1 && Math.abs(Z(s, n) - Z(c, n)) <= r && Math.abs(ja(s, n) - ja(c, n)) <= r && h.push([a, o]);
			}
		}
		return h;
	}, I = (e, t) => (d.get(e) ?? []).every((n) => {
		let r = C(t, n);
		return r !== void 0 && Ia(e, r, t, c);
	}), L = (e, t, n) => {
		let r = C(n, t);
		return r ? (d.get(e) ?? []).every((e) => {
			let i = e === t ? void 0 : C(n, e);
			return !i || !dn(r, i);
		}) : !1;
	}, R = (e, t, n, a, o) => {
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
						Fa(t, a, Z(r, a) - u, ja(r, a)), !(d.get(s) ?? []).some((r) => {
							let i = r === n ? void 0 : C(e, r);
							return i !== void 0 && dn(t, i);
						}) && Ia(s, t, e, c) && Fa(r, a, Z(t, a), ja(t, a));
					}
				}
			}
			let h = (d.get(s) ?? []).map((t) => C(e, t)).filter((e) => e !== void 0);
			if (h.length === 0) break;
			let g = Math.min(...h.map((e) => Z(e, a))), _ = Math.max(...h.map((e) => Ma(e, a))), v = a === "y" ? sn(p.label, t.width, !!p.icon) + 16 : 16, y = g - (Z(t, a) + v), b = { ...t }, x = Ma(t, a);
			if (y > r) {
				for (let t of d.get(s) ?? []) T(e, t, a, -y);
				let n = Math.max(ja(t, a) - y, _ - y + 16 - Z(t, a));
				Fa(t, a, Z(t, a), n);
			} else if (x - (_ + 16) > r) Fa(t, a, Z(t, a), _ + 16 - Z(t, a));
			else break;
			if (Ba(f.get(s), b, t, a, e.nodes), u = x - Ma(t, a), l = new Set(m.get(s) ?? []), s === n) {
				let t = p.parentId ?? null;
				if (u > r) {
					let n = w(t, e), r = n.filter((t) => t !== s && Z(C(e, t), a) >= x - i);
					for (let i of r) {
						let o = C(e, i), s = { ...o };
						Fa(s, a, Z(o, a) - u, ja(o, a)), !n.some((t) => t !== i && !r.includes(t) && dn(s, C(e, t))) && Ia(t, s, e, c) && T(e, i, a, -u);
					}
				}
				break;
			}
			s = p.parentId;
		}
	}, z = v ?? t, B = o.filter((e) => e.a in z.groups && e.b in z.groups && $i(z, e.a, e.b, r)).map((e) => {
		let t = z.groups[e.a], n = z.groups[e.b], i = Math.abs(t.x - n.x) <= r && Math.abs(t.x + t.width - (n.x + n.width)) <= r;
		return {
			a: e.a,
			b: e.b,
			ax: i ? "x" : "y",
			rootA: e.a,
			rootB: e.b
		};
	}).sort((e, t) => D(z, e, t, !1)), V = /* @__PURE__ */ new Set();
	for (let n = 0; n < B.length; n++) {
		let a = B[n], o = Pa(a.a, a.b);
		if (V.has(o)) continue;
		V.add(o);
		let l = v ?? t, u = l.groups[a.a], f = l.groups[a.b];
		if (!u || !f) continue;
		let p = a.ax, g = p === "x" ? "y" : "x", _ = N(a.a, p, l), y = N(a.b, p, l), x = h.get(a.a)?.length ?? 0, w = h.get(a.b)?.length ?? 0, D = _ > y + r || Math.abs(_ - y) <= r && (x > w || x === w && Z(u, g) <= Z(f, g)), [O, k, A] = D ? [
			a.a,
			a.b,
			a.rootB
		] : [
			a.b,
			a.a,
			a.rootA
		], M = F(O, k, p, l);
		if (M.length === 0) continue;
		let P = Ua(M.map(([e, t]) => Z(C(l, e), p) - Z(C(l, t), p)), r);
		if (Math.abs(P) > .5) {
			let t = b(), n = rr($n(t, l)), r = Ri(l);
			for (let e of d.get(k) ?? []) T(r, e, p, P);
			I(k, r) && E(l, r) && rr($n(t, r)) <= n && Ui(e, r).length === 0 && (v = r, l = r);
		}
		M = F(O, k, p, l);
		for (let [t, n] of M) {
			if (!c.has(t) || !c.has(n)) continue;
			let i = l.groups[t], o = l.groups[n];
			if (!i || !o) continue;
			if (Math.abs(Z(i, p) - Z(o, p)) <= r && ja(i, p) > ja(o, p) + r) {
				let t = Ri(l);
				Ia(k, lo(t, s, n, p, Z(i, p), ja(i, p)), t, c) && L(k, n, t) && E(l, t) && Ui(e, t).length === 0 && (v = t, l = t);
			}
			let u = l.groups[t], d = l.groups[n];
			Math.abs(Z(u, p) - Z(d, p)) <= r && Math.abs(ja(u, p) - ja(d, p)) <= r && B.push({
				a: t,
				b: n,
				ax: p,
				rootA: D ? a.rootA : a.rootB,
				rootB: A
			});
		}
		M = F(O, k, p, l);
		let z = M.filter(([e, t]) => Math.abs(Z(C(l, e), p) - Z(C(l, t), p)) > r).sort((e, t) => Z(C(l, e[0]), p) - Z(C(l, t[0]), p));
		for (let [t, n] of z) {
			let a = C(l, t), o = C(l, n);
			if (!a || !o) continue;
			let s = Z(a, p) - Z(o, p);
			if (Math.abs(s) <= r) continue;
			let u = b(), d = rr($n(u, l)), f = La(u, l), h = j(l), [_, y] = ba(e, l, S()), x = [];
			if (!c.has(n)) {
				let e = new Set(m.get(k) ?? []), t = Z(o, p) + s, r = t + ja(o, p), a = [];
				for (let [o, s] of u) {
					let c = o === n ? s : s === n ? o : null, u = c && c !== n && e.has(c) ? l.nodes[c] : void 0;
					u && (Ma(u, p) <= t + i || r <= Z(u, p) + i) && a.push(Z(u, g));
				}
				if (a.length > 0) {
					a.sort((e, t) => Math.abs(e - Z(o, g)) - Math.abs(t - Z(o, g)) || e - t);
					let e = a[0] - Z(o, g);
					Math.abs(e) > .5 && x.push(e);
				}
			}
			x.push(0);
			for (let t of x) {
				let r = Ri(l);
				if (T(r, n, p, s), t !== 0 && T(r, n, g, t), L(k, n, r) && I(k, r) && (t !== 0 && R(r, k, A, g, u), E(l, r) && Ui(e, r).length === 0 && !(rr($n(u, r)) > d || La(u, r) > f + .5 || j(r) < h || !oo(e, r, S(), _, y)))) {
					v = r, l = r;
					break;
				}
			}
		}
	}
	return v ?? t;
}
function go(e, t, n, r, i, a) {
	let o = e.groups[t], s = e.groups[n];
	if (!o || !s) return [0, 0];
	let c = ro(o, s), l = c === "x" ? "y" : "x", u = (t) => {
		let n = /* @__PURE__ */ new Map();
		for (let r of t) {
			if (r.mount === "border") continue;
			let t = e.nodes[r.id];
			t && Li(n, r.icon.toLowerCase(), t);
		}
		return n;
	}, d = u(r), f = u(i), p = (e, t) => Z(e, c) - Z(t, c) || Z(e, l) - Z(t, l), m = 0, h = 0;
	for (let [e, t] of d) {
		let n = f.get(e);
		if (!n) continue;
		t.sort(p), n.sort(p);
		let r = Math.min(t.length, n.length);
		for (let e = 0; e < r; e++) h++, Math.abs(Z(t[e], c) - Z(n[e], c)) <= a && m++;
	}
	return [m, h];
}
function _o(e, t, n, r) {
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
function vo(e, t) {
	return (n, r) => {
		let i = e.nodes[n.id], a = e.nodes[r.id];
		return (t.intraOut.get(r.id) ?? 0) - (t.intraOut.get(n.id) ?? 0) || (t.intraIn.get(r.id) ?? 0) - (t.intraIn.get(n.id) ?? 0) || (t.totOut.get(r.id) ?? 0) - (t.totOut.get(n.id) ?? 0) || (t.totIn.get(r.id) ?? 0) - (t.totIn.get(n.id) ?? 0) || (i?.y ?? 0) - (a?.y ?? 0) || (i?.x ?? 0) - (a?.x ?? 0);
	};
}
function yo(e, t, n, r, i) {
	let a = [];
	for (let o of n) {
		let n = Yi(t.descNonMountNodes.get(o) ?? []), s = e.groups[o];
		for (let e of r) {
			let [r] = Va(n, Yi(t.descNonMountNodes.get(e) ?? []));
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
	return a.sort((e, t) => t.jac - e.jac || e.diffN - t.diffN || e.sy - t.sy || e.sx - t.sx), Ha(a);
}
function bo(e, t, n, r, i) {
	let a = Y.twinJaccardMin, o = vo(t, _o(e, n, r, i)), s = [], c = [], l = (e, r) => {
		let i = n.directNonMountNodes.get(e) ?? [], u = n.directNonMountNodes.get(r) ?? [];
		if (i.length !== u.length) return !1;
		let d = no(i), f = no(u);
		if (d.size !== f.size) return !1;
		for (let [e, t] of d) {
			let n = f.get(e);
			if (!n || n.length !== t.length) return !1;
			t.sort(o), n.sort(o);
			for (let e = 0; e < t.length; e++) c.push([t[e].id, n[e].id]);
		}
		let p = n.childGroupsByParent.get(e) ?? [], m = n.childGroupsByParent.get(r) ?? [];
		if (p.length !== m.length) return !1;
		let h = yo(t, n, p, m, a);
		if (h.length !== p.length) return !1;
		for (let [e, t] of h) if (s.push([e, t]), !l(e, t)) return !1;
		return !0;
	};
	return l(r, i) ? {
		groupPairs: s,
		nodePairs: c
	} : null;
}
function xo(e, t, n, r, i, a = ["y", "x"]) {
	let o = Ka(n, r, e), s = (e) => Ga(t, n, e);
	for (let r of a) Za(e, s, n, o, i, r, Ja(t, n, o, r), "bi-overlap");
}
function So(e, t, n, r, i = !1) {
	let a = t.groups[n], o = t.groups[r];
	if (!a || !o) return null;
	let s = Wa(e), c = s.groupById.get(n), l = s.groupById.get(r);
	if (!c || !l || (c.parentId ?? null) !== (l.parentId ?? null)) return null;
	let u = (e) => {
		let i = po(s, n, r, a.width), c = Y.twinAlignTolPx;
		return Math.abs(o.width - a.width) <= .5 && Math.abs(o.height - (a.height + i)) <= .5 && e.every(([e, n]) => {
			let r = t.nodes[e], s = t.nodes[n];
			return r !== void 0 && s !== void 0 && Math.abs(s.x - o.x - (r.x - a.x)) <= c && Math.abs(s.y - o.y - (r.y - a.y + i)) <= c;
		});
	}, d = bo(e, t, s, n, r);
	if (!d) {
		if (!Oa) return null;
		let a = Co(e, t, s, n, r);
		return !a || a.extraDstGroups.length > 0 || a.extraDstNodes.length === 0 && u(a.nodePairs) ? null : Eo(e, t, s, n, r, a, o.x, o.y, i);
	}
	if (u(d.nodePairs)) return null;
	let f = Ri(t);
	if (!mo(t, f, s, n, r, d, o.x, o.y)) return null;
	let p = l.parentId ?? null;
	return xo(f, t, s, p, [r]), fo(e, t, f, s, p, i, !1);
}
function Co(e, t, n, r, i) {
	let a = n.descNonMountNodes.get(r) ?? [], o = n.descNonMountNodes.get(i) ?? [];
	if (Math.min(a.length, o.length) < 2) return null;
	let s = Y.twinJaccardMin, c = t.groups[r], l = t.groups[i];
	if (!c || !l) return null;
	let u = ro(c, l), d = _o(e, n, r, i), { intraOut: f, intraIn: p, totOut: m, totIn: h } = d, g = vo(t, d), _ = [], v = [], y = [], b = [], x = (e, r) => {
		let i = n.directNonMountNodes.get(e) ?? [], a = n.directNonMountNodes.get(r) ?? [], o = no(i), c = no(a), l = /* @__PURE__ */ new Set();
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
							let r = t.nodes[a.id], o = Math.abs((f.get(i.id) ?? 0) - (f.get(a.id) ?? 0)) * 2 + Math.abs((p.get(i.id) ?? 0) - (p.get(a.id) ?? 0)) * 2 + Math.abs((m.get(i.id) ?? 0) - (m.get(a.id) ?? 0)) + Math.abs((h.get(i.id) ?? 0) - (h.get(a.id) ?? 0)), s = n && r ? Math.abs(Z(n, u) - Z(r, u)) : 0;
							e.push({
								a: i.id,
								b: a.id,
								degDiff: o,
								axDiff: s
							});
						}
					}
					e.sort((e, t) => e.degDiff - t.degDiff || e.axDiff - t.axDiff);
					for (let [t, n] of Ha(e)) v.push([t, n]), l.add(n);
				}
			}
		}
		for (let e of a) l.has(e.id) || y.push(e.id);
		let d = n.childGroupsByParent.get(e) ?? [], S = n.childGroupsByParent.get(r) ?? [], C = /* @__PURE__ */ new Set();
		for (let [e, r] of yo(t, n, d, S, s)) _.push([e, r]), C.add(r), x(e, r);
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
function wo(e, t, n, r, i, a) {
	let o = Y.twinAlignTolPx, s = t.groups[r], c = t.groups[i];
	if (!s || !c || !$i(t, r, i, o)) return null;
	let l = ro(s, c), u = l === "x" ? "y" : "x", d = Ri(t), f = new Set(a.extraDstNodes), p = !1, m = (e, t, r) => {
		for (let i of Ka(n, e, d)) {
			if (i === t) continue;
			let e = Ga(d, n, i);
			if (e && dn(r, e)) return i;
		}
		return null;
	};
	for (let [e, r] of a.nodePairs) {
		let i = t.nodes[e], a = d.nodes[r], s = n.nodeById.get(r)?.parentId;
		if (!i || !a || s === void 0) continue;
		let c = Z(i, l), h = c - Z(a, l);
		if (Math.abs(h) <= o) continue;
		let g = { ...a };
		if (l === "x" ? a.x = c : a.y = c, !Ia(s, a, d, n.groupById)) {
			d.nodes[r] = g;
			continue;
		}
		let _ = m(s, r, a);
		if (_ !== null) {
			if (f.has(_)) {
				let e = d.nodes[_];
				if (e) {
					let i = { ...e }, o = Ka(n, s, d), c = Ja(t, n, o, l), f = Ja(t, n, o, u), p = [
						[Z(g, l), Z(i, u)],
						[Ma(a, l) + c, Z(i, u)],
						[Z(i, l), Ma(a, u) + f]
					], h = !1;
					for (let [t, r] of p) if (l === "x" ? (e.x = t, e.y = r) : (e.y = t, e.x = r), Ia(s, e, d, n.groupById) && m(s, _, e) === null) {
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
	let h = Ln(e, d);
	return $i(h, r, i, o) && Ui(e, h).length === 0 ? h : null;
}
function To(e, t, n) {
	let r = e.groups[n], i = r ? to(e, t, Ka(t, n, e)) : null;
	return r && i ? [i.maxR + 16 - r.x, i.maxB + 16 - r.y] : null;
}
function Eo(e, t, n, r, i, a, o, s, c = !0, l = !1, u = !1) {
	if (a.extraDstGroups.length > 0 || u && (a.extraDstNodes.length > 0 || a.groupPairs.length === 0)) return null;
	let d = t.groups[r], f = t.groups[i], p = n.groupById.get(r), m = n.groupById.get(i);
	if (!d || !f || !p || !m || (p.parentId ?? null) !== (m.parentId ?? null)) return null;
	let h = d.width, g = d.height;
	if (l) {
		let e = To(t, n, r);
		e && (h = Math.min(h, e[0]), g = Math.min(g, e[1]));
	}
	let _ = Ri(t);
	if (l && (_.groups[r] = {
		x: d.x,
		y: d.y,
		width: h,
		height: g
	}), !mo(t, _, n, r, i, a, o, s, h, g)) return null;
	let v = new Set(a.nodePairs.map(([, e]) => e));
	if (u) {
		let e = [...n.childGroupsByParent.get(i) ?? []].sort((e, t) => (_.groups[e]?.x ?? 0) - (_.groups[t]?.x ?? 0)), t = 0;
		for (let r of e) {
			let e = _.groups[r];
			if (!e) continue;
			t !== 0 && qa(_, n, r, "x", -t);
			let i = n.directNonMountNodes.get(r) ?? [];
			if (i.length === 0) continue;
			let a = to(_, n, i.map((e) => e.id));
			if (a) {
				let n = a.maxR + 16 - e.x;
				n > 0 && n < e.width - 1 && (t += e.width - n, e.width = n);
			}
		}
		t > .5 && (_.groups[i].width = Math.max(32, d.width - t));
	} else for (let e of a.extraDstNodes) {
		let r = t.nodes[e], i = n.nodeById.get(e)?.parentId;
		if (!r || i === void 0 || !_.groups[i]) return null;
		let a = _.groups[i], o = n.groupById.get(i), s = Ka(n, i, _).filter((t) => t !== e && (v.has(t) || n.groupById.has(t))), c = Math.max(32, Ja(t, n, s, "x")), l = Math.max(14, Ja(t, n, s, "y")), u = sn(o.label, a.width, !!o.icon), d = a.x + 16, f = a.y + u + 16, p = to(_, n, s), m = p ? Math.min(d, p.minX) : d, h = p ? Math.min(f, p.minY) : f, g = p ? Math.max(d, p.maxR) : d, y = p ? Math.max(f, p.maxB) : f, b = null;
		for (let [e, t] of [[m, y + l], [g + c, h]]) {
			let i = {
				x: e,
				y: t,
				width: r.width,
				height: r.height
			};
			if (!s.some((e) => {
				let t = Ga(_, n, e);
				return t !== void 0 && dn(i, t);
			})) {
				b = i;
				break;
			}
		}
		if (!b) return null;
		_.nodes[e] = b, v.add(e), ko(_, t, n, i);
	}
	let y = m.parentId ?? null, b = _.groups[i], x = b.width - f.width > b.height - f.height + .5 ? ["x", "y"] : ["y", "x"];
	return xo(_, t, n, y, [r, i], x), fo(e, t, _, n, y, c, !0);
}
function Do(e, t, n) {
	if (!n || e.groups.length < 2) return t;
	let r = Y.twinAlignTolPx, i = Qi(e, Y);
	if (i.length === 0) return t;
	let a = Wa(e), o = aa(e).blockEdges, s = t, c = null, l = null, u = null;
	for (let t of i) {
		let d = a.descNonMountNodes.get(t.a) ?? [], f = a.descNonMountNodes.get(t.b) ?? [], p = $i(s, t.a, t.b, r), [m, h] = go(s, t.a, t.b, d, f, r);
		if (d.length === f.length) {
			if (!p || h === 0 || m >= h) continue;
			c || (c = n(e, s), l = ba(e, s, o));
			let [i, a] = l, u = null;
			for (let [l, p] of io(t)) {
				let h = So(e, s, l, p, !1);
				if (!h) continue;
				let g = ho(e, h, !1);
				if (!$i(g, t.a, t.b, r) || !so(e, g, o, i, a)) continue;
				let [_] = go(g, t.a, t.b, d, f, r);
				if (_ <= m) continue;
				let v = n(e, g);
				$a(v, c) && (!u || v.y1 < u.measure.y1 - 1e-9 || Math.abs(v.y1 - u.measure.y1) <= 1e-9 && v.railLen < u.measure.railLen - .5) && (u = {
					layout: g,
					measure: v
				});
			}
			u && (s = u.layout, c = u.measure, l = ba(e, s, o));
			continue;
		}
		if (Math.min(d.length, f.length) < 2 || p && (h === 0 || m >= h)) continue;
		let g = Co(e, s, a, t.a, t.b), _ = Co(e, s, a, t.b, t.a);
		if (!g && !_) continue;
		let [v, y] = l ?? ba(e, s, o), b = [], x = /* @__PURE__ */ new Set(), S = (n) => {
			if (!n) return;
			let a = ho(e, n, !1);
			if (!$i(a, t.a, t.b, r) || !Xa(i, s, a, r) || !so(e, a, o, v, y)) return;
			let [c] = go(a, t.a, t.b, d, f, r);
			if (p && c <= m) return;
			let l = `${a.groups[t.a]?.x},${a.groups[t.a]?.y},${a.groups[t.a]?.width},${a.groups[t.a]?.height}|${a.groups[t.b]?.x},${a.groups[t.b]?.y},${a.groups[t.b]?.width},${a.groups[t.b]?.height}|${d.map((e) => `${a.nodes[e.id]?.x},${a.nodes[e.id]?.y}`).join(";")}|${f.map((e) => `${a.nodes[e.id]?.x},${a.nodes[e.id]?.y}`).join(";")}`;
			x.has(l) || (x.add(l), b.push(a));
		}, C = Ka(a, t.parent, s), w = Math.max(32, Ja(s, a, C, "x")), T = Math.max(32, Ja(s, a, C, "y"));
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
					S(wo(e, s, a, n, i, o)), S(Eo(e, s, a, n, i, o, c.x, c.y, !0)), S(Eo(e, s, a, n, i, o, c.x, c.y, !0, !1, !0));
					let l = To(s, a, n);
					if (l && (l[0] < t.width - 1 || l[1] < t.height - 1)) {
						let u = ao(c, t, r), d = u ? Math.max(c.x - (t.x + t.width), t.x - (c.x + c.width)) : Math.max(c.y - (t.y + t.height), t.y - (c.y + c.height)), [f, p] = u ? [t.x, t.y + l[1] + Math.max(T, d)] : [t.x + l[0] + Math.max(w, d), t.y];
						S(Eo(e, s, a, n, i, o, f, p, !0, !0));
					}
				} else {
					let r = t.height + po(a, n, i, t.width);
					for (let [c, l] of [
						[t.x, t.y - r - T],
						[t.x, t.y + t.height + T],
						[t.x + t.width + w, t.y],
						[t.x - t.width - w, t.y]
					]) S(Eo(e, s, a, n, i, o, c, l, !0));
				}
			}
		}
		if (b.length === 0) continue;
		let E = b;
		E.length > 3 && (u ??= Qr(Zr(e)), E = E.map((n) => {
			let [i] = go(n, t.a, t.b, d, f, r), [a, s] = ba(e, n, o), [c, l, p, m] = Wi(n), h = ji(n, u);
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
			let [a] = go(i, t.a, t.b, d, f, r), o = n(e, i);
			co(o, c, !1, a > m || !p) && eo(o, D?.measure ?? null, () => a > (D?.roles ?? -1) || a === D?.roles && o.railLen < D.measure.railLen - .5) && (D = {
				layout: i,
				measure: o,
				roles: a
			});
		}
		D && (s = D.layout, c = D.measure, l = ba(e, s, o));
	}
	return c && c.pin?.(), s;
}
function Oo(e, t, n, r, i) {
	let a = r;
	for (; a !== null;) {
		let r = e.groups[a], o = n.groupById.get(a);
		if (!r || !o) break;
		let s = i ? Ka(n, a, e) : Ka(n, a), c = to(e, n, s);
		if (!c) break;
		let l = sn(o.label, r.width, !!o.icon), u = Math.max(0, r.x + 16 - c.minX), d = Math.max(0, r.y + l + 16 - c.minY);
		if (u > .5 || d > .5) {
			for (let t of s) u > 0 && qa(e, n, t, "x", u), d > 0 && qa(e, n, t, "y", d);
			c.maxR += u, c.maxB += d;
		}
		let f = c.maxR + 16 - r.x, p = c.maxB + 16 - r.y, m = i ? f : Math.max(r.width, f), h = i ? p : Math.max(r.height, p), g = m > r.width + .5 || h > r.height + .5;
		r.width = m, r.height = h;
		let _ = o.parentId ?? null;
		g && xo(e, t, n, _, [a]), a = _;
	}
	Ya(e, t);
}
var ko = (e, t, n, r) => Oo(e, t, n, r, !1), Ao = (e, t, n, r) => Oo(e, t, n, r, !0);
function jo(e, t, n, r = !1) {
	if (!n || e.groups.length < 2) return t;
	let i = Oa, a = Y.twinAlignTolPx, o = Qi(e, Y), s = o.filter((e) => (i || e.parent !== null) && e.a in t.groups && e.b in t.groups && !$i(t, e.a, e.b, a));
	if (s.length === 0) return t;
	let c = Wa(e), l = aa(e), u = l.blockEdges, d = Qn(e), f = Qr(Zr(e)), p = t, m = null;
	for (let t of s) {
		let s = t.parent;
		if (!i && s === null || $i(p, t.a, t.b, a)) continue;
		let [h, g] = ba(e, p, u), _ = Ka(c, s, p), v = bo(e, p, c, t.a, t.b), y = v ? bo(e, p, c, t.b, t.a) : null, b = i && !v ? Co(e, p, c, t.a, t.b) : null, x = i && !v ? Co(e, p, c, t.b, t.a) : null, S = [];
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
				height: y.height + po(c, r, n, y.width)
			}, w = y.width, T = y.height);
			for (let E of ["x", "y"]) {
				let D = E === "x" ? "y" : "x", O = D === "x" ? w : T, k = Math.max(40, Ja(p, c, _, D)), A = Ma(C, D) + k, j = [A];
				if (i) {
					let e = Z(C, D) - O - k;
					(s === null || e >= 16) && j.push(e);
				}
				let M = Z(y, D);
				Math.abs(M - A) > a && (M >= Ma(C, D) + 16 || M + O <= Z(C, D) - 16) && j.push(M);
				for (let w of j) {
					let T = Ri(p), O = E === "x" ? C.x : w, A = E === "x" ? w : C.y;
					if (l) {
						if (!mo(p, T, c, n, r, l, O, A)) continue;
					} else if (b && d) {
						if (!mo(p, T, c, n, r, d, O, A)) continue;
					} else if (x && m) {
						if (qa(T, c, r, "x", O - y.x), qa(T, c, r, "y", A - y.y), !mo(p, T, c, r, n, m, v.x, v.y)) continue;
					} else qa(T, c, r, "x", O - y.x), qa(T, c, r, "y", A - y.y);
					Za(T, (e) => Ga(p, c, e), c, _, [n, r], D, k, s === null ? "bi-overlap" : "pos-overlap"), i && x && Za(T, (e) => Ga(p, c, e), c, _, [n, r], E, Math.max(40, Ja(p, c, _, E)), "bi-overlap"), s === null ? Ya(T, p) : ko(T, p, c, s);
					let j = ho(e, Ln(e, T), !1);
					if (!$i(j, t.a, t.b, a) || !Xa(o, p, j, a)) continue;
					let M = so(e, j, u, h, g);
					if (!M) continue;
					let N = ji(j, f), [P, F, I, L] = Wi(j);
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
		S.sort(i ? (e, t) => e.rev - t.rev || e.bend - t.bend || e.estY1 - t.estY1 || e.area - t.area || e.estLen - t.estLen : (e, t) => e.rev - t.rev || e.bend - t.bend || e.area - t.area || e.estY1 - t.estY1 || e.estLen - t.estLen), m ||= n(e, p);
		let C = r ? 1 : i ? Math.min(2, S.length) : 1, w = null, T = null;
		for (let t = 0; t < C; t++) {
			let i = S[t], u = o.filter((e) => e.parent === s && $i(i.layout, e.a, e.b, a)), p = (u.length > 0 ? No(e, i.layout, c, o, s, u, l, d, () => f, a) : null)?.preCands[0];
			if (r) {
				let t = p && p.estY1 <= i.estY1 + 1e-9 ? p.layout : i.layout, r = n(e, t);
				r.y1 < m.y1 - 1e-9 && (w = t, T = r);
			} else {
				let t = (t) => {
					let r = n(e, t);
					return $a(r, m) && (!T || r.y1 < T.y1 - 1e-9) ? (w = t, T = r, !0) : !1;
				};
				p && t(p.layout) || t(i.layout);
			}
		}
		w && T && (p = w, m = T);
	}
	return m && m.pin?.(), p;
}
function Mo(e, t, n, r) {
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
function No(e, t, n, r, i, a, o, s, c, l) {
	let u = o.blockEdges, d = `${i ?? ""}\0`;
	for (let e of o.cyclicBlockEdges) if (e.startsWith(d)) return null;
	let f = Ka(n, i, t);
	if (f.length < 3) return null;
	let p = to(t, n, f);
	if (!p) return null;
	let m = (p.maxR - p.minX) * (p.maxB - p.minY), h = p.minX, g = p.minY;
	if (i !== null) {
		let e = t.groups[i], r = n.groupById.get(i);
		if (!e || !r) return null;
		let a = sn(r.label, e.width, !!r.icon);
		h = e.x + 16, g = e.y + a + 16, m = Math.max(1, e.width - 32) * Math.max(1, e.height - a - 32);
	}
	if (m <= 0 || p.area / m >= .55) return null;
	let _ = /* @__PURE__ */ new Set();
	for (let e of a) t.groups[e.a] && _.add(e.a), t.groups[e.b] && _.add(e.b);
	let v = _.size >= 2 ? to(t, n, [..._]) : null;
	if (!v) return null;
	let { minX: y, maxR: b, maxB: x } = v, S = f.filter((e) => !_.has(e)), C = S.filter((e) => {
		let r = Ga(t, n, e);
		return r !== void 0 && r.y + r.height > x + l;
	});
	if (C.length === 0) return null;
	let w = S.filter((e) => !C.includes(e)), T = a[0], E = t.groups[T.a], D = t.groups[T.b], O = ao(E, D, l), [k, A] = O ? E.x <= D.x ? [E, D] : [D, E] : E.y <= D.y ? [E, D] : [D, E], j = Ja(t, n, f, "x"), M = Ja(t, n, f, "y"), N = O ? Math.max(32, A.x - (k.x + k.width)) : Math.max(32, A.y - (k.y + k.height)), P = Math.max(28, O ? M : Math.max(M, N)), F = Math.max(28, O ? Math.min(j, N) : Math.min(j, Math.max(32, N))), I = /* @__PURE__ */ new Map();
	for (let e of f) if (n.groupById.has(e)) for (let t of n.subNodesMap.get(e) ?? []) I.set(t, e);
	else I.set(e, e);
	let L = new Set(C), R = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map();
	for (let e of C) {
		let r = Ga(t, n, e);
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
	let B = [], V = /* @__PURE__ */ new Set(), H = (e, t) => {
		if (e === t || !L.has(e) || !L.has(t)) return;
		let n = `${e}\0${t}`;
		V.has(n) || (V.add(n), B.push([e, t]));
	}, ee = /* @__PURE__ */ new Map();
	for (let e of u) if (e.scope === i) {
		if (L.has(e.fromBlock) && L.has(e.toBlock)) H(e.fromBlock, e.toBlock);
		else if (!L.has(e.fromBlock) && L.has(e.toBlock)) {
			let r = Ga(t, n, e.fromBlock);
			if (r) {
				let t = ee.get(e.toBlock) ?? -Infinity;
				ee.set(e.toBlock, Math.max(t, r.x + r.width));
			}
		}
	}
	for (let t of e.steps) for (let e of t.animations) {
		if (e.direction === "bidirectional" || e.from === e.to) continue;
		let t = I.get(e.from), n = I.get(e.to);
		t && n && t !== n && L.has(t) && L.has(n) && (V.has(`${n}\0${t}`) || H(t, n));
	}
	for (let [e, r] of ee) {
		let i = Ga(t, n, e);
		z.set(e, Math.max(z.get(e) ?? 0, r + i.width / 2));
	}
	let U = (e, r) => e.reduce((e, r) => e + Ga(t, n, r).width, 0) + Math.max(0, e.length - 1) * r, te = b - y, ne = [], re = [];
	if (U(C, F) <= te + l) re = Mo(C, B, z, R);
	else {
		let e = C.filter((e) => Ga(t, n, e).x + Ga(t, n, e).width <= y + l), r = C.filter((t) => !e.includes(t));
		if (e.length > 0 && r.length > 0 && U(r, F) <= te + l) ne = Mo(e, B, z, R), re = Mo(r, B, z, R);
		else {
			let e = Mo(C, B, z, R), r = 0, i = e.length;
			for (let a = e.length - 1; a >= 0; a--) {
				let o = Ga(t, n, e[a]).width, s = r === 0 ? o : r + F + o;
				if (s <= te + l) r = s, i = a;
				else break;
			}
			ne = e.slice(0, i), re = e.slice(i);
		}
	}
	if (re.length === 0 && ne.length === 0) return null;
	let W = (e, r) => {
		let i = g;
		for (let a of w) {
			let o = Ga(t, n, a);
			o && e < o.x + o.width + F * .5 && o.x < e + r + F * .5 && (i = Math.max(i, o.y + o.height + P));
		}
		return i;
	}, ie = x + P, ae = [];
	if (re.length > 0) {
		let e = /* @__PURE__ */ new Map();
		if (O && re.length === 2) {
			let r = Ga(t, n, re[0]);
			e.set(re[0], [k.x + k.width - r.width, ie]), e.set(re[1], [A.x, ie]);
		} else if (re.length >= 2) {
			let r = re[re.length - 1], i = Ga(t, n, r), a = y;
			for (let r = 0; r < re.length - 1; r++) {
				let i = re[r], o = Ga(t, n, i);
				e.set(i, [a, ie]), a += o.width + F;
			}
			e.set(r, [Math.max(a, b - i.width), ie]);
		} else {
			let r = re[0], i = Ga(t, n, r);
			e.set(r, [y + Math.round((te - i.width) / 2), ie]);
		}
		ae.push({
			tier: 0,
			pos: e
		});
		let r = /* @__PURE__ */ new Map(), i = y;
		for (let e of re) {
			let a = Ga(t, n, e);
			r.set(e, [i, ie]), i += a.width + F;
		}
		ae.push({
			tier: 1,
			pos: r
		});
	} else ae.push({
		tier: 0,
		pos: /* @__PURE__ */ new Map()
	});
	let oe = [];
	if (ne.length > 0) {
		let e = O ? g : A.y, r = (e) => {
			let r = /* @__PURE__ */ new Map(), i = y - F;
			for (let a = ne.length - 1; a >= 0; a--) {
				let o = ne[a], s = Ga(t, n, o), c = Math.max(h, i - s.width);
				r.set(o, [c, Math.max(W(c, s.width), e)]), i = c - F;
			}
			return r;
		};
		oe.push({
			tier: 0,
			pos: r(e)
		}, {
			tier: 1,
			pos: r(-Infinity)
		});
	} else oe.push({
		tier: 0,
		pos: /* @__PURE__ */ new Map()
	});
	let [se, ce] = ba(e, t, u), [le, ue, de, fe] = Wi(t), pe = (de - le) * (fe - ue), me = c(), he = /* @__PURE__ */ new Set(), ge = [];
	for (let a of ae) for (let o of oe) {
		let s = [...a.pos.entries(), ...o.pos.entries()], c = s.sort((e, t) => e[0] < t[0] ? -1 : 1).map(([e, [t, n]]) => `${e}:${Math.round(t)},${Math.round(n)}`).join(";");
		if (he.has(c)) continue;
		he.add(c);
		let d = Ri(t);
		for (let [e, [t, r]] of s) {
			let i = Ga(d, n, e);
			i && (qa(d, n, e, "x", t - i.x), qa(d, n, e, "y", r - i.y));
		}
		Ao(d, t, n, i);
		let f = ho(e, Ln(e, d), !1);
		if (!Xa(r, t, f, l)) continue;
		let p = so(e, f, u, se, ce);
		if (!p) continue;
		let [m, h, g, _] = Wi(f), v = (g - m) * (_ - h);
		if (v >= pe * .95) continue;
		let y = ji(f, me);
		ge.push({
			layout: f,
			tier: a.tier + o.tier,
			area: v,
			rev: p[0],
			bend: p[1],
			estY1: y.estY1,
			estLen: y.estLen
		});
	}
	return ge.length === 0 ? null : (ge.sort((e, t) => e.rev - t.rev || e.bend - t.bend || e.tier - t.tier || e.estY1 - t.estY1 || e.area - t.area || e.estLen - t.estLen), {
		curArea: pe,
		preCands: ge
	});
}
function Po(e, t, n) {
	if (!n || e.groups.length < 2) return t;
	let r = Y.twinAlignTolPx, i = Qi(e, Y);
	if (i.length === 0) return t;
	let a = /* @__PURE__ */ new Map();
	for (let e of i) $i(t, e.a, e.b, r) && Li(a, e.parent, e);
	if (a.size === 0) return t;
	let o = Wa(e), s = aa(e), c = Qn(e), l = t, u = null, d = null, f = () => (d ??= Qr(Zr(e)), d);
	for (let [t, d] of a.entries()) {
		let a = No(e, l, o, i, t, d, s, c, f, r);
		if (!a) continue;
		let { curArea: p, preCands: m } = a;
		u ||= n(e, l);
		let h = null, g = Math.min(2, m.length);
		for (let t = 0; t < g; t++) {
			let r = m[t], i = n(e, r.layout);
			if (i.crossings <= u.crossings && i.sharedCrossings <= u.sharedCrossings && i.railBends <= u.railBends && i.railLen <= u.railLen + .5 && r.area < p * .95 && (eo(i, h?.measure ?? null, () => r.area < (h?.area ?? 0) - 1) && (h = {
				layout: r.layout,
				measure: i,
				area: r.area
			}), h && r.tier === 0)) break;
		}
		h && (l = h.layout, u = h.measure);
	}
	return u && u.pin?.(), l;
}
function Fo(e, t, n, r) {
	let i = Qi(e, Y).filter((e) => e.parent === n);
	if (i.length === 0) return [];
	let a = Wa(e), o = /* @__PURE__ */ new Map();
	for (let e = 0; e < t.length; e++) o.set(t[e].id, e);
	let s = [];
	for (let n of i) {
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
		let b = Co(e, {
			nodes: y,
			groups: v
		}, a, l, u);
		if (!b || b.extraDstNodes.length > 0 || b.extraDstGroups.length > 0) continue;
		let x = on(g.label, !!g.icon), S = Math.max(p.width, x), C = Math.round((S - p.width) / 2), w = po(a, l, u, S, p.width), T = p.height + w, E = p.head + w, D = (e, t, n) => {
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
function Io(e, t) {
	if (e.groups.length < 2) return !1;
	let n = Y.twinAlignTolPx, r = Qi(e, Y);
	if (r.length === 0) return !1;
	let i = Wa(e);
	for (let a of r) {
		if (!(a.a in t.groups) || !(a.b in t.groups)) continue;
		let r = i.descNonMountNodes.get(a.a) ?? [], o = i.descNonMountNodes.get(a.b) ?? [];
		if (r.length === o.length || Math.min(r.length, o.length) < 2) continue;
		let s = Co(e, t, i, r.length > o.length ? a.a : a.b, r.length > o.length ? a.b : a.a);
		if (!s || s.extraDstNodes.length > 0 || s.extraDstGroups.length > 0) continue;
		if (!$i(t, a.a, a.b, n)) return !0;
		let [c, l] = go(t, a.a, a.b, r, o, n);
		if (c < l) return !0;
		for (let [e, r] of s.groupPairs) {
			let i = t.groups[e], a = t.groups[r];
			if (i && a && (Math.abs(i.width - a.width) > n || Math.abs(i.height - a.height) > n)) return !0;
		}
	}
	return !1;
}
function Lo(e) {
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
function Ro(e) {
	let t = Qr(Zr(e)), n = /* @__PURE__ */ new Map();
	return (e, r) => {
		let i = Lo(r), a = n.get(i);
		if (a) return a;
		let o = ji(r, t), s = {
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
function zo(e, t, n, r, i) {
	let a = Lo(t), o = aa(e).blockEdges, [s, c] = ba(e, t, o), l = Y.twinAlignTolPx, u = Qi(e, Y), d = Wa(e), f = (e) => {
		let t = 0, n = 0;
		for (let r of u) {
			if (!(r.a in e.groups) || !(r.b in e.groups)) continue;
			$i(e, r.a, r.b, l) && t++;
			let [i] = go(e, r.a, r.b, d.descNonMountNodes.get(r.a) ?? [], d.descNonMountNodes.get(r.b) ?? [], l);
			n += i;
		}
		return [t, n];
	}, [p, m] = f(t), h = i(e, t), g = /* @__PURE__ */ new Set([a]), _ = [];
	for (let t of n) {
		let n = Lo(t);
		if (g.has(n) || (g.add(n), !so(e, t, o, s, c))) continue;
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
		if (co(a, v, i, i || n.roles > m)) return a.pin?.(), n.layout;
	}
	return v.pin?.(), t;
}
// src/layout/zoneBlocks.ts
var Bo = 2, Vo = 150, Ho = 80, Uo = 44, Wo = {
	stageGap: Ho,
	rowGap: Uo,
	horizontalClearance: 60,
	verticalClearance: 34,
	auxGap: 58
}, Go = {
	stageGap: 48,
	rowGap: 24,
	horizontalClearance: 36,
	verticalClearance: 22,
	auxGap: 32
}, Ko;
function qo(e) {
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
function Jo(e, t) {
	let n = e.docHasLabel.get(t);
	return n === void 0 && (n = t.steps.some((e) => e.statics.some((e) => !!e.label)), e.docHasLabel.set(t, n)), n;
}
function Yo(e) {
	let t = Ko;
	if (!t) return Gt(e);
	let n = t.docConns.get(e);
	return n || (n = Gt(e), t.docConns.set(e, n)), n;
}
function Xo(e) {
	let t = Ko;
	if (!t) return ln(e);
	let n = t.docLoops.get(e);
	return n || (n = ln(e), t.docLoops.set(e, n)), n;
}
function Zo(e) {
	let t = Ko;
	if (!t) return Rt(e.groups);
	let n = t.docZoneOf.get(e);
	return n || (n = Rt(e.groups), t.docZoneOf.set(e, n)), n;
}
function Qo(e, t, n, r) {
	let i = Ko;
	if (!i) return r();
	let a = `${n}\0${i.groupsWithLabeledIntraStatic.has(t) && Jo(i, e) ? 1 : 0}`, o = i.recursive.get(a);
	return o || (o = r(), i.recursive.set(a, o)), qo(o);
}
function $o(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
	for (let t of e.nodes) t.parentId !== void 0 && r.set(t.id, t.parentId);
	let i = /* @__PURE__ */ new Map();
	for (let t of e.groups) t.parentId !== void 0 && i.set(t.id, t.parentId);
	for (let t of e.steps) for (let e of t.statics) {
		if (!e.label) continue;
		let t = r.get(e.from), a = r.get(e.to);
		if (t && t === a) for (let e = t; e !== void 0; e = i.get(e)) n.add(e);
	}
	let a = Ko;
	Ko = {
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
		Ko = a;
	}
}
function es(e) {
	return Lt(e.groups).length >= Bo;
}
var ts = J;
function ns(e, t = Gt(e)) {
	let n = Kn(e, t), r = [...n.pairFirstStep.entries()].sort((e, t) => e[0] < t[0] ? -1 : +(e[0] > t[0]));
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
function rs(e) {
	let t = Gt(e), n = [...new Set(t.filter((e) => e.from === e.to).map((e) => e.from))].sort(), r = is(e);
	return JSON.stringify([
		e.nodes.map((e) => [
			e.id,
			e.parentId ?? "",
			e.mount ?? ""
		]),
		e.groups.map((e) => [e.id, e.parentId ?? ""]),
		n,
		ns(e, t),
		...r === e ? [] : [ns(r)]
	]);
}
function is(e) {
	let t = ss(e), n = /* @__PURE__ */ new Set([...e.nodes.map((e) => e.id), ...e.groups.map((e) => e.id)]), r = /* @__PURE__ */ new Set();
	for (let i of Gt(e)) {
		if (i.from === i.to || !n.has(i.from) || !n.has(i.to)) continue;
		let e = t.get(i.from) ?? i.from, a = t.get(i.to) ?? i.to;
		e !== a && (r.add(e), r.add(a));
	}
	if (r.size === 0) return e;
	let i = Lt(e.groups).every((e) => r.has(e.id)), a = e.nodes.every((e) => r.has(t.get(e.id) ?? e.id));
	if (i && a) return e;
	let o = Rt(e.groups), s = e.groups.filter((e) => r.has(o.get(e.id) ?? e.id)), c = e.nodes.filter((e) => r.has(t.get(e.id) ?? e.id)), l = new Set(c.map((e) => e.id)), u = /* @__PURE__ */ new Set([...l, ...s.map((e) => e.id)]), d = e.steps.map((e) => ({
		...e,
		animations: e.animations.filter((e) => l.has(e.from) && l.has(e.to)),
		statics: e.statics.filter((e) => u.has(e.from) && u.has(e.to))
	}));
	return {
		...e,
		groups: s,
		nodes: c,
		steps: d
	};
}
function as(e) {
	return {
		...e,
		steps: e.steps.map((e) => ({
			...e,
			statics: e.statics.map(({ label: e, ...t }) => t)
		}))
	};
}
function os(e, t) {
	if (e.parentId !== t) return e;
	let { parentId: n, ...r } = e;
	return r;
}
function ss(e) {
	let t = Rt(e.groups), n = zt(e), r = /* @__PURE__ */ new Map();
	for (let n of e.groups) r.set(n.id, t.get(n.id) ?? n.id);
	for (let i of e.nodes) {
		let e = n.get(i.id);
		r.set(i.id, e !== void 0 && t.has(e) ? e : i.id);
	}
	return r;
}
function cs(e) {
	let t = ss(e);
	return Gt(e).filter((e) => {
		let n = t.get(e.from), r = t.get(e.to);
		return n !== void 0 && r !== void 0 && n !== r;
	}).length;
}
function ls(e, t, n, r, i, a) {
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
function us(e, t, n, r) {
	let i = n.connections.filter((t) => e.has(t.from) && e.has(t.to)), a = i.filter((e) => e.role === "primary"), o = i.filter((e) => e.role === "static"), s = /* @__PURE__ */ new Set();
	for (let e of t) e.direction === "bidirectional" && s.add(ts(e.from, e.to));
	let c = /* @__PURE__ */ new Map(), l = [...e].map((e) => r.get(e)).find((e) => e !== void 0), u = l === void 0 ? 0 : n.zoneStage.get(l) ?? 0;
	for (let t of n.connections) {
		let i = e.has(t.from);
		if (i === e.has(t.to)) continue;
		let a = i ? t.to : t.from, o = r.get(a) ?? a, s = (n.zoneStage.get(o) ?? u) - u, l = t.role === "primary" ? 3 : t.role === "static" ? 1 : .2, d = i ? t.from : t.to, f = s === 0 ? i ? 1 : -1 : Math.sign(s);
		c.set(d, (c.get(d) ?? 0) + f * l);
	}
	let d = [];
	if (a.length === 0) for (let e of o) {
		let t = ts(e.from, e.to);
		n.egressReturnPairs?.has(t) || (s.has(t) && (c.get(e.from) ?? 0) > (c.get(e.to) ?? 0) ? d.push([e.to, e.from]) : d.push([e.from, e.to]));
	}
	else {
		let e = /* @__PURE__ */ new Map(), t = (t, n) => {
			let r = e.get(t);
			r || (r = /* @__PURE__ */ new Set(), e.set(t, r)), r.add(n);
		};
		for (let e of a) t(e.from, e.to), d.push([e.from, e.to]);
		for (let r of o) {
			if (qn(r.from, r.to, n)) continue;
			let i = ts(r.from, r.to), a = r.from, o = r.to;
			s.has(i) && (c.get(a) ?? 0) > (c.get(o) ?? 0) && (a = r.to, o = r.from), Un(e, o, a) || (t(a, o), d.push([a, o]));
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
function ds(e, t, n, r = 0, i = /* @__PURE__ */ new Map()) {
	let a = nn.width + 32, o = Math.max(a, on(t, n)), s = sn(t, o, n) + 16 + r, c = s + nn.height + 16, l = /* @__PURE__ */ new Map([[e, {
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
		contentHeight: nn.height,
		loopRoom: r,
		nodeLoopRoom: i,
		flippable: !1,
		nodes: /* @__PURE__ */ new Map(),
		groups: l,
		groupsFlipped: new Map(l),
		reflectConst: /* @__PURE__ */ new Map()
	};
}
function fs(e, t, n, r, i = Rt(e.groups), a = ss(e), o = Kn(e), s, c = !1, l = 0) {
	let u = e.nodes.filter((e) => a.get(e.id) === t).map((e) => os(e, t)), d = e.groups.filter((e) => e.id !== t && i.get(e.id) === t).map((e) => os(e, t));
	if (s && d.length > 0 && !r) return s(e, t, n, o, c, l);
	let f = Ko, p = f && !r ? `${t}\0${u.length}\0${d.length}\0${o.connections.length}\0${f.groupsWithLabeledIntraStatic.has(t) && Jo(f, e) ? 1 : 0}` : void 0;
	if (f && p !== void 0) {
		let e = f.single.get(p);
		if (e) return qo(e);
	}
	let m = e.groups.find((e) => e.id === t), h = m?.label ?? "", g = !!m?.icon, _ = new Set(u.map((e) => e.id)), v = Yo(e).filter((e) => _.has(e.from) && _.has(e.to)), y = e.steps.map((e) => ({
		...e,
		animations: e.animations.filter((e) => _.has(e.from) && _.has(e.to)),
		statics: e.statics.filter((e) => _.has(e.from) && _.has(e.to))
	})), b = ln({ steps: y }), x = Math.max(0, ...b.values());
	if (u.length === 0 && d.length === 0) return ds(t, h, g, x, b);
	let S = n({
		...e,
		nodes: u,
		groups: d,
		steps: y
	}, r, v, us(_, v, o, a)), C = pn([...Object.values(S.nodes), ...Object.values(S.groups)]), w = C.width + 32, T = Math.max(w, on(h, g)), E = 16 + Math.round((T - w) / 2), D = sn(h, T, g) + 16 + x, O = C.height, k = D + O + 16, A = (e) => ({
		...e,
		x: e.x - C.x + E,
		y: e.y - C.y + D
	}), j = new Map(Object.entries(S.nodes).map(([e, t]) => [e, A(t)])), M = new Map([[t, {
		x: 0,
		y: 0,
		width: T,
		height: k
	}], ...Object.entries(S.groups).map(([e, t]) => [e, A(t)])]), { groupsFlipped: N, reflectConst: P } = ls(t, u, d, x, j, M), F = {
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
	return f && p !== void 0 ? (f.single.set(p, F), qo(F)) : F;
}
function ps(e, t, n, r = Kn(e), i) {
	let a = Rt(e.groups), o = ss(e), s = ln(e), c = is(e), l = c === e ? null : new Set(Lt(c.groups).map((e) => e.id)), u = c === e ? r : Kn(c, Gt(c)), d = [];
	for (let s of Lt(e.groups)) {
		let c = l === null || l.has(s.id) ? u : r;
		d.push(fs(e, s.id, t, n?.get(s.id), a, o, c, i, c.auxiliaryZones.has(s.id), 0));
	}
	for (let t of e.nodes) {
		if (o.get(t.id) !== t.id) continue;
		let { width: e, height: n } = G, r = s.get(t.id) ?? 0;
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
	return ka() && Fo(e, d, null, ls), {
		blocks: d,
		owners: o
	};
}
var ms = (e, t) => e < t ? -1 : +(e > t);
function hs(e, t, n) {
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
function gs(e, t, n = Wo) {
	if (e.length === 0) return [];
	let r = [...e].sort((e, t) => ms(e.id, t.id)), i = 0, a = 0, o = 1800;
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
function _s(e, t) {
	let n = e.filter((e) => !t.auxiliaryZones.has(e.id)), r = e.filter((e) => t.auxiliaryZones.has(e.id));
	return n.length === 0 && (n.push(...r), r.length = 0), {
		primary: n,
		auxiliary: r,
		columns: [...new Set(n.map((e) => t.zoneStage.get(e.id) ?? 0))].sort((e, t) => e - t).map((e) => n.filter((n) => (t.zoneStage.get(n.id) ?? 0) === e).sort((e, t) => ms(e.id, t.id)))
	};
}
function vs(e, t) {
	if (!t.hasAnimate) return !1;
	let { connected: n, isolated: r } = hs(e, t);
	if (n.length === 0) return !1;
	if (r.length > 0) {
		let e = new Set(n.flatMap((e) => [...e.nodes.keys()]));
		if (!t.connections.some((t) => t.role !== "static" && e.has(t.from) && e.has(t.to))) return !1;
	}
	let { auxiliary: i, columns: a } = _s(n, t);
	if (a.length === 0) return !0;
	let o = a.reduce((e, t) => e + Math.max(...t.map((e) => e.width)), Math.max(0, a.length - 1) * Ho), s = Math.max(0, ...a.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Uo));
	if (a.length >= 6 && o / Math.max(1, s) > 5.8) return !1;
	let c = s + (i.length > 0 ? Math.max(...i.map((e) => e.height)) + 34 + 24 : 0), l = a.length <= 3 ? 16 : 10;
	return o / Math.max(1, c) <= l;
}
var ys = 1.6;
function bs(e, t, n = 60, r = 34) {
	for (let i of t) if (i !== e && e.x < i.x + i.block.width + n && i.x < e.x + e.block.width + n && e.y < i.y + i.block.height + r && i.y < e.y + e.block.height + r) return !1;
	return !0;
}
function xs(e, t) {
	if (t) return t;
	let n = /* @__PURE__ */ new Map();
	for (let t of e) for (let e of t) for (let t of e.nodes.keys()) n.set(t, e.id);
	return n;
}
function Ss(e, t, n) {
	if (t.hasAnimate || !e.some((e) => e.length >= 4)) return e.map((e) => [...e]);
	let r = xs(e, n), i = /* @__PURE__ */ new Map();
	for (let e of t.connections) {
		let t = r.get(e.from) ?? e.from, n = r.get(e.to) ?? e.to;
		t !== n && (i.set(t, (i.get(t) ?? 0) + 1), i.set(n, (i.get(n) ?? 0) + 1));
	}
	let a = (e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Uo, o = (e) => e.length === 0 ? 0 : Math.max(...e.map((e) => e.width)), s = e.filter((e) => e.length < 4), c = s.reduce((e, t) => e + o(t) + Vo, 0), l = Math.max(0, ...s.map(a)), u = (e, t) => {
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
		let e = [...t].sort((e, t) => (i.get(t.id) ?? 0) - (i.get(e.id) ?? 0) || t.nodes.size - e.nodes.size || ms(e.id, t.id)), n = Math.min(e.length, Math.max(2, Math.ceil(Math.sqrt(e.length)) + 1)), r = u(e, 2), s = Infinity;
		for (let t = 2; t <= n; t++) {
			let n = u(e, t), i = c + n.reduce((e, t) => e + o(t), Math.max(0, n.length - 1) * Vo), d = Math.max(l, ...n.map(a)), f = Math.abs(Math.log(Math.max(.01, i / Math.max(1, d)) / ys));
			f < s - 1e-9 && (s = f, r = n);
		}
		d.push(...r);
	}
	return d;
}
function Cs(e, t, n) {
	if (e.length === 0) return [];
	let r = Ss(e, t, n), i = r.reduce((e, t) => e + (t.length === 0 ? 0 : Math.max(...t.map((e) => e.width))), Math.max(0, r.length - 1) * Vo), a = r.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Uo).reduce((e, t) => e + t, 0) / Math.max(1, r.length) + 34 + 24, o = Math.max(1600, Math.sqrt(i * 3 * a)), s = [[]], c = 0;
	for (let e of r) {
		if (e.length === 0) continue;
		let t = Math.max(...e.map((e) => e.width)), n = s[s.length - 1];
		n.length > 0 && c + Vo + t > o ? (s.push([e]), c = t) : (n.length > 0 && (c += Vo), n.push(e), c += t);
	}
	return s.filter((e) => e.length > 0);
}
function ws(e, t, n) {
	if (e.length === 0) return {
		rows: [],
		wrapped: !1,
		auxiliary: [],
		rowOfBlock: /* @__PURE__ */ new Map()
	};
	let { auxiliary: r, columns: i } = _s(e, t), a = /* @__PURE__ */ new Map();
	if (vs(e, t)) {
		let e = i.length > 0 ? [i] : [];
		for (let e of i) for (let t of e) a.set(t.id, 0);
		return {
			rows: e,
			wrapped: !1,
			auxiliary: r,
			rowOfBlock: a
		};
	}
	let o = Cs(i, t, n);
	return o.forEach((e, t) => {
		for (let n of e) for (let e of n) a.set(e.id, t);
	}), {
		rows: o,
		wrapped: !0,
		auxiliary: r,
		rowOfBlock: a
	};
}
function Ts(e, t, n, r = Kn(e)) {
	let { connected: i, isolated: a } = hs(t, r, n), o = /* @__PURE__ */ new Map();
	if (i.length === 0) {
		for (let e of gs(a, [])) o.set(e.block.id, {
			x: e.x,
			y: e.y
		});
		return o;
	}
	let s = a.length > 0 ? is(e) : e, c = s === e ? r : Kn(s), l = new Map(i.map((e) => [e.id, e])), u = ws(i, c, n), d = [];
	if (u.wrapped) {
		let e = 0;
		for (let t of u.rows) {
			let n = t.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Uo), r = Math.max(0, ...n), i = 0;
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
				}), s += e.height + Uo;
				i += Math.max(...t.map((e) => e.width)) + Vo;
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
		let r = (e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * Uo, i = Math.max(0, ...e.map(r)), a = 0;
		for (let n of e) {
			n.sort((e, n) => {
				let r = (e) => {
					let n = (t.get(e) ?? []).flatMap((e) => {
						let t = o.get(e), n = l.get(e);
						return t && n ? [t.y + n.height / 2] : [];
					});
					return n.length > 0 ? n.reduce((e, t) => e + t, 0) / n.length : Infinity;
				};
				return r(e.id) - r(n.id) || ms(e.id, n.id);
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
			}), e += t.height + Uo;
			a += Math.max(...n.map((e) => e.width)) + Ho;
		}
	}
	if (u.auxiliary.length > 0) {
		let e = u.auxiliary.map((e) => ({
			block: e,
			x: 0,
			y: 0,
			flip: 0
		}));
		Ds(e, d, n, c);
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
		for (let t of gs(a, e)) o.set(t.block.id, {
			x: t.x,
			y: t.y
		});
	}
	return o;
}
function Es(e, t, n, r, i, a, o = Wo) {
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
function Ds(e, t, n, r, i) {
	if (e.length === 0) return [];
	let a = i?.auxMode ?? "bands", o = i?.sideMode ?? "stationY", s = i?.clampMaxSource ?? !1, c = i?.decayStatic ?? !1, l = i?.spacing ?? Wo, u = i?.rowFracOf, d = i?.cols, f = Infinity, p = -Infinity, m = Infinity, h = -Infinity;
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
			let b = g === e ? h.to : h.from, x = g === e ? h.from : h.to, S = y.block.nodes.get(b), C = y.x + (S ? S.x + S.width / 2 : y.block.width / 2), T = r.pairFirstStep.get(J(h.from, h.to)) ?? 0, E = 1 + .08 * T, D = h.role === "primary" ? 3 / E : h.role === "return" ? 1 / E : c ? (r.hasAnimate ? .06 : .5) / (1 + .35 * T) : .5 / E;
			if (t += C * D, o === "rowFrac") {
				let e = S ? ((y.flip ? Os(y.block, S, b) : S.y) / Math.max(1, y.block.height) - .5) * .12 : 0, t = (u?.get(v) ?? .5) + e;
				a += t * D;
			} else {
				let e = y.y + (S ? (y.flip ? Os(y.block, S, b) : S.y) + 50 : y.block.height / 2);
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
	}, E = new Map(e.map((e) => [e.block.id, T(e.block.id)])), D = [...e].sort((e, t) => (E.get(e.block.id)?.cx ?? _) - (E.get(t.block.id)?.cx ?? _) || ms(e.block.id, t.block.id)), O = a === "right-top" && g ? D.filter((e) => {
		let t = E.get(e.block.id);
		return t !== void 0 && t.minOutPriStep > 1 && t.meanX >= _;
	}) : [], k = new Set(O), A = O.length > 0 ? D.filter((e) => !k.has(e)) : D;
	if (O.length > 0 && g) {
		let e = d?.[d.length - 1], n = e?.length === 1 && e[0] ? w.get(e[0].id) : void 0;
		if (n && O.length === 1 && O[0]) {
			let e = O[0], r = n.x, i = n.y, a = e.block.height + Uo + n.block.height, o = (m + h) / 2, s = n.x;
			for (let e of t) e !== n && (s = Math.max(s, e.x + e.block.width + Ho));
			e.x = s, n.x = s, e.y = o - a / 2, n.y = e.y + e.block.height + Uo;
			let c = [...t, e];
			bs(e, c) && bs(n, c) || (n.x = r, n.y = i, e.x = p + Ho, e.y = o - e.block.height / 2);
		} else {
			let e = O.reduce((e, t) => e + t.block.height, 0) + Math.max(0, O.length - 1) * Uo, t = (m + h - e) / 2, n = p + Ho;
			for (let e of O) e.x = n, e.y = t, t += e.block.height + Uo;
		}
		let r = p;
		for (let e of [t, O]) for (let t of e) y = Math.min(y, t.y), b = Math.max(b, t.y + t.block.height), r = Math.max(r, t.x + t.block.width);
		x = Math.max(r - f, 1600) + 400;
	}
	if (A.length > 0) for (let e of [!0, !1]) Es(A.filter((t) => E.get(t.block.id)?.side === "above" === e).map((e) => {
		let t = E.get(e.block.id);
		return {
			placed: e,
			cx: t?.cx ?? _,
			maxRight: t?.maxRight ?? Infinity
		};
	}), e, S, y, b, x, l);
	return D;
}
function Os(e, t, n) {
	let r = e.reflectConst.get(n);
	return r === void 0 ? e.head + e.contentHeight - (t.y - e.head) - t.height : r - t.y - t.height;
}
function ks(e) {
	let t = [...e].sort((e, t) => e.x - t.x);
	t.forEach((e, n) => {
		for (let r of t.slice(0, n)) e.y < r.y + r.block.height + 34 && r.y < e.y + e.block.height + 34 && (e.x = Math.max(e.x, r.x + r.block.width + 60));
	});
}
function As(e, t, n) {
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
function js(e, t, n, r) {
	let i = It(e.nodes), a = /* @__PURE__ */ new Map();
	for (let [e, n] of t) n.ranks && a.set(e, new Map(Object.entries(n.ranks)));
	let o = Kn(e), { blocks: s, owners: c } = ps(e, n, a, o, r), { connected: l, isolated: u } = hs(s, o, c), d = l.map((e) => {
		let n = t.get(e.id);
		return n?.order && As(i, e, n.order), {
			block: e,
			x: n?.x ?? 0,
			y: n?.y ?? 0,
			flip: n?.flip ?? 0
		};
	});
	return ks(d), Ms([...d, ...gs(u, d)]);
}
function Ms(e) {
	if (e.length === 0) return {
		nodes: un(),
		groups: un()
	};
	let t = Math.min(...e.map((e) => e.x)), n = Math.min(...e.map((e) => e.y)), r = un(), i = un();
	for (let a of e) {
		let e = Math.round(a.x - t + tn.x), o = Math.round(a.y - n + tn.y), { block: s } = a;
		for (let [t, n] of s.nodes) r[t] = {
			...n,
			x: e + n.x,
			y: o + (a.flip ? Os(s, n, t) : n.y)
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
var Ns = 60, Ps = 12, Fs = 14, Is = 28, Ls = 4, Rs = (e) => ({
	x: e.x + e.width / 2,
	y: e.y + 50
}), zs = (e, t, n) => e.x < t.x + t.width + n && t.x < e.x + e.width + n && e.y < t.y + t.height + n && t.y < e.y + e.height + n;
function Bs(e, t) {
	let n = un();
	for (let [e, r] of Object.entries(t.nodes)) n[e] = { ...r };
	let { groups: r } = t, i = ln(e), a = new Map(e.nodes.map((e) => [e.id, e.parentId])), o = new Map(e.groups.map((e) => [e.id, e.parentId])), s = new Map(e.groups.map((e) => [e.id, e.label])), c = new Map(e.groups.map((e) => [e.id, !!e.icon])), l = Kn(e), u = ss(e), d = Qn(e), f = /* @__PURE__ */ new Map();
	for (let e of d) for (let t of new Set(e)) f.set(t, [...f.get(t) ?? [], e]);
	let p = (e, t) => {
		let n = i.get(e) ?? 0;
		return {
			x: t.x,
			y: t.y - n,
			width: t.width,
			height: t.height + n
		};
	}, m = ([e, t]) => {
		let r = Rs(n[e]), i = Rs(n[t]);
		return {
			from: e,
			to: t,
			ax: r.x,
			ay: r.y,
			bx: i.x,
			by: i.y
		};
	}, h = (e) => {
		let t = m(e);
		if (Math.abs(t.ay - t.by) > Ps && Math.abs(t.ax - t.bx) >= .5) return !1;
		let r = {
			x: Math.min(t.ax, t.bx) - 1,
			y: Math.min(t.ay, t.by) - 1,
			width: Math.abs(t.ax - t.bx) + 2,
			height: Math.abs(t.ay - t.by) + 2
		};
		for (let t in n) if (t !== e[0] && t !== e[1] && zs(p(t, n[t]), r, 0)) return !1;
		return !0;
	}, g = (e) => [...new Set(e.flatMap((e) => f.get(e) ?? []))], _ = (e) => e.filter((e) => h(e)).length, v = (e) => {
		let t = 0;
		for (let n of e) {
			let e = m(n);
			for (let r of d) {
				if (r === n) continue;
				let i = m(r);
				!tr(e, i) && nr(e, i) && t++;
			}
		}
		return t;
	}, y = (e, t) => {
		let i = p(e, t), l = a.get(e), u = l ? r[l] : void 0, d = l && u ? sn(s.get(l) ?? "", u.width, c.get(l) ?? !1) : 0;
		if (u && (i.x < u.x + 16 || i.x + i.width > u.x + u.width - 16 || i.y < u.y + d + 16 || i.y + i.height > u.y + u.height - 16)) return !1;
		for (let t in n) if (t !== e && zs(i, p(t, n[t]), Fs)) return !1;
		let f = /* @__PURE__ */ new Set();
		for (let e = l; e; e = o.get(e)) f.add(e);
		for (let e in r) if (!f.has(e) && zs(i, r[e], Is)) return !1;
		return !0;
	}, b = (e, t, r) => {
		for (let i of e) {
			let e = n[i];
			e.x += t, e.y += r;
		}
	}, x = (e, t, r) => {
		let i = e.map((e) => ({ ...n[e] })), a = () => {
			e.forEach((e, t) => {
				n[e] = { ...i[t] };
			});
		}, o = g(e), s = [];
		if (t !== 0) for (let e of o) {
			let t = l.byPair.get(J(e[0], e[1]));
			if (t?.role === "primary" && u.get(t.from) !== u.get(t.to)) {
				let e = Rs(n[t.to]).x - Rs(n[t.from]).x;
				s.push({
					from: t.from,
					to: t.to,
					linkDx: e
				});
			}
		}
		let c = _(o);
		if (b(e, t, r), s.some(({ from: e, to: t, linkDx: r }) => {
			let i = Rs(n[t]).x - Rs(n[e]).x;
			return r > 0 ? i <= 0 : i < r;
		}) || !e.every((e) => y(e, n[e]))) return a(), 0;
		let d = _(o) - c;
		if (d <= 0) return a(), 0;
		let f = v(o);
		return a(), f > v(o) ? 0 : d;
	}, S = (e, t) => {
		let r = Rs(n[e]), i = [e];
		for (let a of f.get(e) ?? []) {
			let o = a[0] === e ? a[1] : a[0], s = Rs(n[o]);
			(t === 0 ? Math.abs(s.y - r.y) <= Ps : Math.abs(s.x - r.x) < .5) && !i.includes(o) && h(a) && i.push(o);
		}
		return i;
	};
	for (let t = 0; t < Ls; t++) {
		let t = !1;
		for (let { id: r } of e.nodes) {
			let e = n[r];
			if (!e) continue;
			let i = [];
			for (let t of f.get(r) ?? []) {
				let a = Rs(e), o = Rs(n[t[0] === r ? t[1] : t[0]]), s = o.y - a.y, c = o.x - a.x;
				Math.abs(s) > Ps && Math.abs(s) <= Ns && i.push({
					dx: 0,
					dy: s
				}), Math.abs(c) >= .5 && Math.abs(c) <= Ns && i.push({
					dx: c,
					dy: 0
				});
			}
			let a;
			for (let { dx: e, dy: t } of i) {
				let n = S(r, e);
				for (let i of n.length > 1 ? [[r], n] : [[r]]) {
					let n = x(i, e, t), r = Math.abs(e) + Math.abs(t);
					n > 0 && (!a || n > a.gain || n === a.gain && i.length < a.ids.length || n === a.gain && i.length === a.ids.length && r < a.distance) && (a = {
						ids: i,
						dx: e,
						dy: t,
						gain: n,
						distance: r
					});
				}
			}
			a && (b(a.ids, a.dx, a.dy), t = !0);
		}
		if (!t) break;
	}
	return {
		nodes: n,
		groups: r
	};
}
// src/layout/columns.ts
var Vs = 36, Hs = 14, Us = 28, Ws = 16, Gs = 4, Ks = 500, qs = 44;
function Js(e, t = Ys) {
	if (e.nodes.length === 0 && e.groups.length === 0) return {
		nodes: un(),
		groups: un()
	};
	let n = Lt(e.groups), r = n.length === 1 ? n[0]?.id : void 0, i = ss(e), a = Gt(e), o = new Set(e.nodes.map((e) => e.id)), s = new Map(e.nodes.map((e, t) => [e.id, t])), c = [], l = /* @__PURE__ */ new Set();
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
	})(g), m === void 0 ? g.length > 0 && (p = g.shift()) : m.length >= 2 || g.length === 0 ? p = m : (p = g.shift(), h = r), h === void 0 && g.length === 0 && (_.length === 0 || p === void 0 && _.length <= 1)) return Bs(e, t(e));
	let v = (t, n) => ({
		...e,
		nodes: e.nodes.filter((e) => t.has(e.id)),
		groups: n ? e.groups : [],
		steps: e.steps.map((e) => ({
			...e,
			animations: e.animations.filter((e) => t.has(e.from) && t.has(e.to)),
			statics: e.statics.filter((e) => t.has(e.from) && t.has(e.to))
		}))
	}), y = un(), b = un(), x = Infinity, S = -Infinity, C = -Infinity, w = (e) => {
		x = Math.min(x, e.x), S = Math.max(S, e.x + e.width), C = Math.max(C, e.y + e.height);
	}, T = ln(e), E = (e, t) => {
		let n = Object.entries(e.nodes), r = Object.entries(e.groups);
		if (n.length === 0 && r.length === 0) return;
		let i = 0, a = 0;
		if (t) {
			let e = Math.min(...n.map(([, e]) => e.x), ...r.map(([, e]) => e.x)), t = Math.min(...n.map(([e, t]) => t.y - (T.get(e) ?? 0)), ...r.map(([, e]) => e.y));
			i = (Number.isFinite(x) ? x : tn.x) - e, a = (Number.isFinite(C) ? C + qs : tn.y) - t;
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
		E(Bs(a, t(a)), !1);
	}
	for (let e of g) {
		let t = v(new Set(e), !1);
		E(Bs(t, Ys(t)), !0);
	}
	if (h !== void 0) {
		let n = v(new Set(e.nodes.filter((e) => i.get(e.id) === h).map((e) => e.id)), !0);
		E(Bs(n, t(n)), !0);
	}
	if (_.length > 0) {
		let e = _.map((e) => {
			let t = T.get(e) ?? 0;
			return {
				id: e,
				width: G.width,
				height: G.height,
				head: 0,
				contentHeight: G.height,
				loopRoom: t,
				nodeLoopRoom: t > 0 ? /* @__PURE__ */ new Map([[e, t]]) : /* @__PURE__ */ new Map(),
				flippable: !1,
				nodes: /* @__PURE__ */ new Map([[e, {
					x: 0,
					y: 0,
					width: G.width,
					height: G.height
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
			for (let n of gs(e, [t])) y[n.block.id] = {
				x: Math.round(n.x),
				y: Math.round(n.y),
				...G
			};
		} else for (let t of gs(e, [])) y[t.block.id] = {
			x: Math.round(t.x + tn.x),
			y: Math.round(t.y + tn.y),
			...G
		};
	}
	return {
		nodes: y,
		groups: b
	};
}
function Ys(e, t, n = Gt(e), r = Kn(e, n)) {
	let i = It(e.groups), a = It(e.nodes), o = /* @__PURE__ */ new Map();
	for (let t of e.groups) t.parentId && b(o, t.parentId, t.id);
	let s = /* @__PURE__ */ new Map();
	for (let t of e.nodes) t.parentId && b(s, t.parentId, t.id);
	let c = nc(e, i), l = Math.max(0, ...ln(e).values()), u = new Map(e.nodes.map((e) => [e.id, l])), d = sr(e.nodes.map((e) => e.id), r.forwardEdges);
	if (!t && r.hasAnimate && e.groups.length > 0) {
		let t = new Set(r.forwardEdges.map(([, e]) => e)), n = /* @__PURE__ */ new Set();
		for (let e of r.connections) e.role !== "static" && (n.add(e.from), n.add(e.to));
		for (let i of e.nodes) {
			if (i.parentId === void 0 || t.has(i.id) || n.has(i.id)) continue;
			let e = Infinity;
			for (let [t, n] of r.forwardEdges) if (t === i.id) {
				let t = d.rank.get(n);
				t !== void 0 && t < e && (e = t);
			}
			Number.isFinite(e) && e >= 2 && d.rank.set(i.id, e - 1);
		}
	}
	if (t) for (let [e, n] of t) d.rank.has(e) && d.rank.set(e, n);
	let f = Xs(e, d.rank, c, o, s), p = e.nodes.length > 0 || c.size > 0 ? $s(e, n, c, d, f, i, a) : void 0, m = Zs(n, d.rank, (e) => {
		let t = un(), n = un();
		return p && tc(p, d, t, n, u, e), {
			nodes: t,
			placeholders: n
		};
	});
	return {
		nodes: m.nodes,
		groups: rc(e, m.nodes, m.placeholders, u, f, o, s)
	};
}
function Xs(e, t, n, r, i) {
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
function Zs(e, t, n) {
	let r = e.filter((e) => e.from !== e.to && t.has(e.from) && t.has(e.to)).map((e) => [e.from, e.to]), i = n();
	if (r.length === 0 || r.length > Ks) return i;
	let a = (e) => {
		let n = /* @__PURE__ */ new Map(), i = (r, i) => {
			e(t.get(r) ?? 0, t.get(i) ?? 0) && b(n, r, i);
		};
		for (let [e, t] of r) i(e, t), i(t, e);
		return n;
	}, o = a((e, t) => t < e), s = a((e, t) => t > e), c = a(() => !0), l = i, u = Qs(r, l), d = 0;
	for (let e = 0; e < Ws && d < Gs; e++) {
		i = n({
			previous: i,
			columnNeighbors: e % 2 == 0 ? o : s,
			linked: c
		});
		let t = Qs(r, i);
		t.crossings < u.crossings || t.crossings === u.crossings && t.length < u.length ? (l = i, u = t, d = 0) : d++;
	}
	return l;
}
function Qs(e, t) {
	let n = $n(e, t);
	return {
		crossings: rr(n),
		length: n.reduce((e, t) => e + Math.abs(t.ay - t.by), 0)
	};
}
function $s(e, t, r, i, a, o, s) {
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
	let m = Math.max(0, ...e.nodes.map((e) => f(e.id))), h = Math.max(0, ...e.groups.map((e) => Bt(o, e.id).length)) * 16, g = (e) => (a.endsAt.has(e) ? 16 : 0) + (a.startsAt.has(e + 1) ? 16 : 0), _ = /* @__PURE__ */ new Map();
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
		let a = Math.min(188, d(e.label, n)), o = Math.ceil(a + 32 - (G.width - 44)), s = Math.min(t, r);
		o > (b.get(s) ?? 0) && b.set(s, o);
	}
	let x = [], S = tn.x + h;
	for (let e = 0; e <= m; e++) {
		x.push(S);
		let t = Math.max(v[e] ?? 0, (y[e] ?? 0) >= 4 ? y[e] ?? 0 : 0), n = Math.max(Vs + Math.min(112, Math.max(0, t - 2) * 14), b.get(e) ?? 0);
		S += G.width + n + g(e);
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
		rowGap: Hs + Math.min(20, Math.floor((C + w * 2) / 3) * 4)
	};
}
var ec = 34;
function tc(e, t, n, r, i, a) {
	let o = (e) => t.rank.get(e) ?? 0, s = (e) => a?.previous.nodes[e]?.y ?? 0, c = (e) => e.length > 0 ? e.reduce((e, t) => e + s(t), 0) / e.length : void 0, l = (e) => {
		let t = new Set(e), n = e.flatMap((e) => (a?.linked.get(e) ?? []).filter((e) => !t.has(e)));
		return c(n) ?? c(e) ?? Infinity;
	}, u = (e) => {
		if (a) return c(a.columnNeighbors.get(e) ?? []) ?? s(e);
		let r = (t.predecessors.get(e) ?? []).filter((e) => n[e]);
		return r.length > 0 ? r.reduce((e, t) => e + (n[t]?.y ?? 0), 0) / r.length : Infinity;
	}, d = Math.max(0, ...i.values()), f = ec + d, p = (e) => Math.max(0, ...e.children.filter((e) => e.needsLayout).map((e) => 1 + p(e))), m = (t, i) => {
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
				x: e.columnX[r] ?? tn.x,
				y: o,
				...G
			}, o += G.height + e.rowGap + d;
			let c = o - e.rowGap - d;
			_[r] = c + Us, v = Math.max(v, c);
		} else {
			let { child: e, minCol: n, maxCol: r } = t, i = Math.max(..._.slice(n, r + 1)), a = i === g ? i + (h - 1 - p(e)) * f : i, o = m(e, a);
			for (let e = n; e <= r; e++) _[e] = o + Us + d;
			v = Math.max(v, o);
		}
		return c && v === g && t.id !== void 0 && (r[t.id] = {
			x: e.columnX[0] ?? tn.x,
			y: g,
			...nn
		}, v = g + nn.height), v + (c ? 16 : 0);
	};
	m(e.root, tn.y + e.inset);
}
function nc(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.nodes) for (let e of Bt(t, r.parentId)) n.add(e);
	return new Set(e.groups.filter((e) => !n.has(e.id)).map((e) => e.id));
}
function rc(e, t, n, r, i, a, o) {
	let s = un(), c = new Set(e.groups.map((e) => e.id)), l = (e) => {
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
			...tn,
			width: 240,
			height: 140
		};
		else {
			let t = pn(d), n = i.pads.get(e), r = t.x - (n?.left ?? 16), a = t.y - 16 - 18, o = t.x + t.width + (n?.right ?? 16), s = t.y + t.height + 16;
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
var ic = 36, ac = 14, oc = G.width + ic, sc = G.height + ac, cc = 28, lc = 8, uc = 1e-6, dc = (e, t, n) => n < t ? (t + n) / 2 : Math.max(t, Math.min(n, e)), fc = (e) => [e.x + e.width / 2, e.y + e.height / 2];
function pc(e) {
	let t = Infinity, n = -Infinity, r = Infinity, i = -Infinity;
	for (let [a, o] of e) a < t && (t = a), a > n && (n = a), o < r && (r = o), o > i && (i = o);
	return {
		minX: t,
		maxX: n,
		minY: r,
		maxY: i,
		midX: (t + n) / 2,
		midY: (r + i) / 2,
		hasSpanX: n - t >= lc,
		hasSpanY: i - r >= lc
	};
}
function mc(e, t = 1) {
	e.sort((e, t) => e - t);
	let n = [];
	for (let r of e) {
		let e = n[n.length - 1];
		(e === void 0 || r - e > t) && n.push(r);
	}
	return n;
}
function hc(e) {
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
function gc(e, t, n, r) {
	if (e.length === 0) return [];
	let i = e.map((e) => dc(e, n, r)), a = () => {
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
function _c(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of Gt(e)) n.from !== n.to && (Ii(t, n.from, n.to), Ii(t, n.to, n.from));
	return t;
}
function vc(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	for (let t of e.groups) t.parentId !== void 0 && r.add(t.parentId);
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
	for (let n of e.nodes) n.parentId !== void 0 && n.id in t.nodes && (Li(a, n.parentId, n.id), n.mount !== "border" && Li(i, n.parentId, n.id));
	let o = e.groups.filter((e) => !r.has(e.id) && e.id in t.groups);
	return n && o.sort((e, n) => {
		let r = t.groups[e.id], i = t.groups[n.id];
		return r.y - i.y || r.x - i.x || Fi(e.id, n.id);
	}), {
		leafGroups: o,
		directNonMounted: i,
		allDirectNodes: a
	};
}
function yc(e, t, n, r) {
	let i = n.get(e);
	if (!i || i.size === 0) return null;
	let a = 0, o = 0, s = 0;
	for (let e of i) {
		let n = t.has(e) ? void 0 : r[e];
		n && (a += n.x + n.width / 2, o += n.y + n.height / 2, s++);
	}
	return s > 0 ? [a / s, o / s] : null;
}
function bc(e, t, n) {
	let r = (e, t, n, r) => e && Math.abs(n - r) >= lc && Math.abs(t - r) >= lc && (t - r) * (n - r) < 0 ? 1 : 0;
	return r(n.hasSpanX, e[0], t[0], n.midX) + r(n.hasSpanY, e[1], t[1], n.midY);
}
function xc(e, t, n) {
	let r = /* @__PURE__ */ new Set(), i = [];
	for (let a of e) if (a in n) for (let e of t.get(a) ?? []) {
		if (!(e in n) || a === e) continue;
		let [t, o] = a < e ? [a, e] : [e, a], s = `${t}\0${o}`;
		r.has(s) || (r.add(s), i.push([t, o]));
	}
	return i;
}
function Sc(e, t, n) {
	return e.length < 2 ? 0 : rr(e.map(([e, r]) => {
		let [i, a] = fc(n?.get(e) ?? t[e]), [o, s] = fc(n?.get(r) ?? t[r]);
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
function Cc(e, t, n, r, i, a) {
	for (let o of e) {
		let e = o.cx, s = o.cx, c = !1;
		for (let t of r.get(o.id) ?? []) {
			let r = n.has(t) ? void 0 : i[t];
			if (!r) continue;
			let [a] = fc(r);
			a < e && (e = a), a > s && (s = a), c = !0;
		}
		if (!c) continue;
		if (o.cx > a.maxX + uc && e < a.minX - uc || o.cx < a.minX - uc && s > a.maxX + uc) return !0;
		let l = o.cx >= a.minX - uc && o.cx <= a.maxX + uc, u = l && o.cy < a.minY - uc, d = l && o.cy > a.maxY + uc;
		if (u || d) for (let c of t) {
			let t = i[c];
			if (!t) continue;
			let [l, f] = fc(t);
			for (let t of r.get(c) ?? []) {
				let r = n.has(t) ? void 0 : i[t];
				if (!r) continue;
				let [c, p] = fc(r);
				if (u && p < a.minY - uc || d && p > a.maxY + uc) {
					let t = p - f, n = l + (Math.abs(t) > uc ? dc((o.cy - f) / t, 0, 1) : 0) * (c - l);
					if (l >= e - uc && l <= s + uc || n >= e - uc && n <= s + uc) return !0;
				}
			}
		}
	}
	return !1;
}
function wc(e, t, n, r, i, a = 0, o = 0) {
	let s = e.length;
	if (s < 2) return null;
	let c = !1, l = e.map((e) => {
		let i = yc(e, t, n, r);
		return i ? (c = !0, [i[0] + a, i[1] + o]) : null;
	});
	if (!c) return null;
	let u = e.map((e) => ({ ...i[e] })), d = u.map(fc), f = pc(d);
	if (!f.hasSpanX && !f.hasSpanY) return null;
	let p = 0;
	for (let e = 0; e < s; e++) {
		let t = l[e];
		t && (p += bc(d[e], t, f));
	}
	if (p === 0) return null;
	let m = hc(l.map((e, t) => d.map((n, r) => {
		let i = (r === t ? 0 : 1e-6) + Math.abs(r - t) * 1e-9;
		if (!e) return i;
		let a = n[0] - e[0], o = n[1] - e[1];
		return bc(n, e, f) * 1e6 + (a * a + o * o) / 1e4 + i;
	}))), h = 0, g = !1;
	for (let e = 0; e < s; e++) {
		let t = m[e];
		t !== e && (g = !0);
		let n = l[e];
		n && (h += bc(d[t], n, f));
	}
	if (!g || h >= p) return null;
	let _ = xc(t, n, i);
	return _.length >= 2 && Sc(_, i, new Map(e.map((e, t) => [e, u[m[t]]]))) > Sc(_, i) ? null : {
		slots: u,
		assign: m
	};
}
function Tc(e, t, n) {
	for (let r = 0; r < e.length; r++) {
		let i = t.slots[t.assign[r]], a = n[e[r]];
		a && (a.x = i.x, a.y = i.y);
	}
}
function Ec(e, t, n, r) {
	if (e.groups.length === 0) return t;
	let { leafGroups: i, directNonMounted: a, allDirectNodes: o } = vc(e, t, !1);
	if (i.length === 0) return t;
	let s = r ?? _c(e), c = null;
	for (let e of i) {
		if (n?.has(e.id)) continue;
		let r = a.get(e.id);
		if (!r || r.length < 2) continue;
		let i = new Set(o.get(e.id) ?? r);
		if (r.some((e) => [...s.get(e) ?? []].some((e) => i.has(e)))) continue;
		let l = wc(r, i, s, t.nodes, (c ?? t).nodes);
		l && (c ??= Ri(t), Tc(r, l, c.nodes));
	}
	return c ?? t;
}
function Dc(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map([[null, []]]), a = /* @__PURE__ */ new Map();
	for (let o of e.groups) {
		if (n.set(o.id, o), !(o.id in t.groups)) continue;
		a.set(o.id, "g");
		let e = o.parentId ?? null;
		r.set(o.id, e), Li(i, e, o.id), i.has(o.id) || i.set(o.id, []);
	}
	for (let n of e.nodes) {
		if (!(n.id in t.nodes)) continue;
		a.set(n.id, "n");
		let e = n.parentId ?? null;
		r.set(n.id, e), Li(i, e, n.id);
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
		let o = pn(r);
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
var Oc = (e, t, n) => t.kindOf.get(n) === "g" ? e.groups[n] : e.nodes[n];
function kc(e, t, n, r, i) {
	if (r !== 0 || i !== 0) for (let a of t.subtreeOf.get(n) ?? []) {
		let n = Oc(e, t, a);
		n && (n.x += r, n.y += i);
	}
}
function Ac(e, t, n, r, i, a, o) {
	let s = new Set(r.filter((r) => r !== n && (o ? Oc(e, t, r).x : Oc(e, t, r).y) >= i - uc));
	if (s.size === 0) return;
	let c = -a;
	for (let i of s) {
		let a = Oc(e, t, i), l = o ? a.y : a.x, u = l + (o ? a.height : a.width), d = o ? a.x : a.y;
		for (let i of r) {
			if (s.has(i) || i === n) continue;
			let r = Oc(e, t, i), a = o ? r.y : r.x, f = a + (o ? r.height : r.width), p = o ? K(r) : q(r);
			l < f + ac && a < u + ac && p <= d + uc && (c = Math.min(c, Math.max(0, d - p - cc)));
		}
	}
	if (c > uc) for (let n of s) kc(e, t, n, o ? -c : 0, o ? 0 : -c);
}
function jc(e, t, n, r, i, a, o) {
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
		if (Math.abs(r) > uc || Math.abs(i) > uc) {
			let n = (t.childrenOf.get(a) ?? []).filter((n) => Oc(e, t, n) !== void 0), o = l + d, s = u + f;
			if (r > uc || i > uc) {
				let a = r > uc ? r : 0, l = i > uc ? i : 0;
				for (let r of n) {
					if (r === c) continue;
					let n = Oc(e, t, r);
					kc(e, t, r, a > 0 && n.x >= o - uc ? a : 0, l > 0 && n.y >= s - uc ? l : 0);
				}
			}
			r < -1e-6 && Ac(e, t, c, n, o, r, !0), i < -1e-6 && Ac(e, t, c, n, s, i, !1);
		}
		if (a === null) break;
		let o = e.groups[a], p = t.childrenOf.get(a) ?? [], m = p.map((n) => Oc(e, t, n)).filter((e) => e !== void 0);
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
		], C = pn(m), w = h + y - C.x, T = g + b - C.y;
		if (Math.abs(w) > uc || Math.abs(T) > uc) {
			for (let n of p) kc(e, t, n, w, T);
			C = {
				x: C.x + w,
				y: C.y + T,
				width: C.width,
				height: C.height
			};
		}
		let E = t.groupById.get(a), D = E ? on(E.label, !!E.icon) : 0;
		o.width = Math.max(C.width + y + s(x, _, C.x - h + C.width), D), o.height = C.height + b + s(S, v, C.y - g + C.height), c = a, [l, u, d, f] = [
			h,
			g,
			_,
			v
		];
	}
}
function Mc(e, t, n, r, i) {
	let a = (e - 1) * n, o = (r + i) / 2;
	if (a <= i - r + uc) {
		let e = dc(t - a / 2, r, i - a);
		return Math.round(dc(r + Math.round((e - r) / n) * n, r, i - a));
	}
	return t > o + 1 ? r : t < o - 1 ? i - a : Math.round(o - a / 2);
}
function Nc(e, t) {
	let n = e[0] ?? t, r = Math.abs(n - t);
	for (let i = 1; i < e.length; i++) {
		let a = e[i], o = Math.abs(a - t);
		o < r && (r = o, n = a);
	}
	return n;
}
function Pc(e, t) {
	if (e.groups.length === 0) return t;
	let { leafGroups: n, directNonMounted: r, allDirectNodes: i } = vc(e, t, !0);
	if (n.length === 0) return t;
	let a = _c(e), o = null, s = null, c = null, l = new Map(e.nodes.map((e, t) => [e.id, t]));
	for (let u of n) {
		let n = r.get(u.id);
		if (!n || n.length < 2) continue;
		let d = i.get(u.id) ?? n, f = new Set(d), p = o ?? t, m = t.groups[u.id], h = p.groups[u.id], g = h.x - m.x, _ = h.y - m.y, v = /* @__PURE__ */ new Set();
		for (let e of n) for (let t of a.get(e) ?? []) f.has(t) && (v.add(e), v.add(t));
		if (v.size === 0) {
			let e = wc(n, f, a, t.nodes, p.nodes, g, _);
			e && (o ??= Ri(t), Tc(n, e, o.nodes));
			continue;
		}
		let y = pc(d.map((e) => fc(p.nodes[e]))), b = [], x = [], S = [];
		for (let e of d) {
			let r = v.has(e) || !n.includes(e) ? null : yc(e, f, a, t.nodes);
			if (!r) {
				S.push(e);
				continue;
			}
			let i = {
				id: e,
				px: r[0] + g,
				py: r[1] + _,
				ord: l.get(e) ?? 0
			}, o = bc(fc(p.nodes[e]), [i.px, i.py], y);
			b.push({
				...i,
				wrong: o
			}), o > 0 ? x.push(i) : S.push(e);
		}
		if (x.length === 0 || S.length === 0) continue;
		let C = b.reduce((e, t) => e + t.wrong, 0), w = S.map((e) => fc(p.nodes[e])), T = pc(w), E = mc(w.map((e) => e[0])), D = mc(w.map((e) => e[1])), O = w.filter((e) => Math.abs(e[0] - T.minX) <= 1).map((e) => e[1]).sort((e, t) => e - t), k = O[0] ?? T.minY, A = O[O.length - 1] ?? T.maxY;
		c ??= ln(e);
		let j = Math.max(0, ...d.map((e) => c?.get(e) ?? 0)), M = sc + j, N = [], P = [], F = [], I = [];
		for (let e of x) (e.px > T.maxX ? P : e.px < T.minX ? N : e.py < T.midY ? F : I).push(e);
		let L = [], R = T.minY, z = T.maxY, B = (e, t) => {
			if (e.length === 0) return;
			e.sort((e, t) => e.py - t.py || e.ord - t.ord);
			let n = e.reduce((e, t) => e + t.py, 0) / e.length, r = Mc(e.length, n, M, T.minY, T.maxY);
			for (let n = 0; n < e.length; n++) {
				let i = r + n * M;
				i < R && (R = i), i > z && (z = i), L.push({
					id: e[n].id,
					cx: t,
					cy: i
				});
			}
		};
		B(P, T.maxX + oc);
		let V = !1, H = !1;
		if (N.length > 0) {
			if (T.hasSpanX) {
				let e = (e) => O.every((t) => Math.abs(t - e) >= G.height + 2), t = (t) => {
					let n = D.filter((n) => (t ? n < y.midY : n >= y.midY) && e(n)), r = N.filter((e) => t ? e.py < y.midY : e.py >= y.midY).sort((e, t) => e.py - t.py || e.ord - t.ord), i = Math.max(0, r.length - n.length), a = [];
					if (t) {
						for (let e = i; e >= 1; e--) a.push(k - e * M);
						a.push(...n.slice(0, r.length - i));
					} else {
						a.push(...n.slice(0, r.length));
						for (let e = 1; e <= i; e++) a.push(A + e * M);
					}
					let o = !1;
					for (let e = 0; e < r.length; e++) {
						let n = a[e];
						t && n < R && (R = n), !t && n > z && (z = n), L.push({
							id: r[e].id,
							cx: T.minX,
							cy: n
						}), (t ? n < T.minY - 1 : n > T.maxY + 1) && (o = !0);
					}
					return o;
				};
				V = t(!0), H = t(!1);
			} else B(N, T.minX - oc);
		}
		let ee = (e, t) => {
			if (e.length === 0) return;
			e.sort((e, t) => e.px - t.px || e.ord - t.ord);
			let n = e.length, r = (t ? V : H) ? E.filter((e) => e > T.minX + 1) : E, i = r[0] ?? T.minX, a = r[r.length - 1] ?? T.maxX, o = (n - 1) * oc, s = r.length > 0 && o <= a - i + uc, c = (s ? t ? T.minY : T.maxY : t ? R : z) + (t ? -M : M), l = s ? gc(e.map((e) => Nc(r, e.px)), oc, i, a) : e.map((e, t) => Math.round(T.midX - o / 2) + t * oc);
			for (let t = 0; t < n; t++) L.push({
				id: e[t].id,
				cx: Math.round(l[t]),
				cy: c
			});
		};
		ee(F, !0), ee(I, !1);
		let U = /* @__PURE__ */ new Map();
		for (let e of S) {
			let t = p.nodes[e];
			U.set(e, [t.x, t.y]);
		}
		for (let e of L) {
			let t = p.nodes[e.id];
			U.set(e.id, [Math.round(e.cx - t.width / 2), Math.round(e.cy - t.height / 2)]);
		}
		let te = pn(d.map((e) => {
			let t = p.nodes[e], [n, r] = U.get(e);
			return {
				x: n,
				y: r,
				width: t.width,
				height: t.height
			};
		})), ne = !!u.icon, re = te.width + 32, W = Math.max(re, on(u.label, ne)), ie = 16 + Math.round((W - re) / 2), ae = sn(u.label, W, ne) + 16 + j, oe = ae + te.height + 16, [se, ce, le, ue] = [
			h.x,
			h.y,
			h.width,
			h.height
		], de = /* @__PURE__ */ new Map(), fe = Math.abs(W - le) > .5 || Math.abs(oe - ue) > .5;
		for (let e of d) {
			let t = p.nodes[e], [n, r] = U.get(e), i = se + ie + (n - te.x), a = ce + ae + (r - te.y);
			(Math.abs(i - t.x) > .5 || Math.abs(a - t.y) > .5) && (fe = !0), de.set(e, [i + t.width / 2, a + t.height / 2]);
		}
		if (!fe) continue;
		let pe = pc(de.values()), me = 0;
		for (let e of b) {
			let t = de.get(e.id);
			t && (me += bc(t, [e.px, e.py], pe));
		}
		if (me >= C || Cc(L, S, f, a, p.nodes, T)) continue;
		let he = xc(f, a, p.nodes), ge = he.length >= 2 ? Sc(he, p.nodes) : 0;
		s ??= Dc(e, t);
		let _e = Ri(p);
		for (let e of d) {
			let t = _e.nodes[e], [n, r] = U.get(e);
			t.x = se + ie + (n - te.x), t.y = ce + ae + (r - te.y);
		}
		let ve = _e.groups[u.id];
		ve.width = W, ve.height = oe, jc(_e, s, u.id, se, ce, le, ue), he.length >= 2 && Sc(he, _e.nodes) > ge || (o = _e);
	}
	return o ?? t;
}
function Fc(e, t, n) {
	if (!n || e.groups.length < 2) return t;
	let { leafGroups: r, directNonMounted: i, allDirectNodes: a } = vc(e, t, !0);
	if (r.length === 0) return t;
	let o = /* @__PURE__ */ new Set();
	for (let t of Qi(e)) o.add(t.a), o.add(t.b);
	let s = _c(e), c = ln(e), l = aa(e).blockEdges, u = t, d = null, f = null;
	for (let t of r) {
		if (t.parentId === void 0 || o.has(t.id)) continue;
		let r = u.groups[t.parentId], p = u.groups[t.id];
		if (!r || !p) continue;
		let m = i.get(t.id), h = a.get(t.id);
		if (!m || !h || m.length < 3 || m.length !== h.length || h.some((e) => (c.get(e) ?? 0) > 0)) continue;
		let g = [];
		for (let e of h) {
			let t = u.nodes[e];
			if (!t) continue;
			let n = g.find((e) => Math.abs(e.y - t.y) <= 2);
			n ? n.ids.push(e) : g.push({
				y: t.y,
				ids: [e]
			});
		}
		if (g.length !== 2) continue;
		let _ = g[0], v = g[1];
		if (Math.min(_.ids.length, v.ids.length) !== 1) continue;
		let y = _.ids.length === 1 ? _.ids[0] : v.ids[0], b = new Set(h);
		if ([...s.get(y) ?? []].some((e) => b.has(e))) continue;
		let x = !!t.icon, S = h.length * G.width + (h.length - 1) * ic + 32, C = Math.max(S, on(t.label, x)), w = 16 + Math.round((C - S) / 2), T = sn(t.label, C, x) + 16, E = T + G.height + 16;
		if (E >= p.height - 1 || p.x + C > K(r) - 16 + .5) continue;
		let D = {
			x: p.x - 16,
			y: p.y - 16,
			width: C + 32,
			height: E + 32
		}, O = (e) => e !== void 0 && e.x >= r.x - .5 && e.y >= r.y - .5 && K(e) <= K(r) + .5 && q(e) <= q(r) + .5 && dn(D, e);
		if (e.groups.some((e) => e.id !== t.id && e.id !== t.parentId && O(u.groups[e.id])) || e.nodes.some((e) => !b.has(e.id) && O(u.nodes[e.id]))) continue;
		let k = [], A = [];
		for (let e of h) if ([...s.get(e) ?? []].some((e) => b.has(e))) k.push(e);
		else {
			let t = yc(e, b, s, u.nodes), n = u.nodes[e];
			A.push({
				id: e,
				targetX: t ? t[0] : n.x + n.width / 2
			});
		}
		k.sort((e, t) => u.nodes[e].x - u.nodes[t].x || Fi(e, t)), A.sort((e, t) => e.targetX - t.targetX || Fi(e.id, t.id));
		let j;
		if (k.length === 0) j = A.map((e) => e.id);
		else {
			let e = u.nodes[k[0]], t = e.x + e.width / 2, n = A.filter((e) => e.targetX < t).map((e) => e.id), r = A.filter((e) => e.targetX >= t).map((e) => e.id);
			j = [
				...n,
				...k,
				...r
			];
		}
		let M = Ri(u), N = M.groups[t.id];
		N.width = C, N.height = E;
		let P = p.y + T;
		for (let e = 0; e < j.length; e++) {
			let t = M.nodes[j[e]];
			t.x = p.x + w + e * oc, t.y = P;
		}
		if (Ui(e, M).length > 0) continue;
		f ??= ba(e, u, l);
		let F = ba(e, M, l);
		if (F[0] > f[0] || F[1] > f[1]) continue;
		d ??= n(e, u);
		let I = n(e, M);
		I.crossings <= d.crossings && I.railBends <= d.railBends && I.railLen <= d.railLen + uc && I.y1 < d.y1 - uc && (u = M, d = I, f = F);
	}
	return d && d.pin?.(), u;
}
// src/layout/renderChoose.ts
var Ic = {
	safetyCushionFrac: .15,
	estBudgetFrac: .12,
	routeVarMult: 1.5,
	minPredGain: .05,
	localSearchFrac: .35,
	maxRoutesCap: 12
}, Lc = 80, Rc = 44, zc = 44, Bc = 2, Vc = 100;
function Hc(e, t = Ic) {
	let n = Math.max(.05, e.tHeadLayoutMs), r = Math.max(.1, e.tHeadRouteMs), i = Math.max(.005, e.tEstPerCandMs), a = n + r, o = Math.max(Bc * a, Vc), s = Math.max(0, o - a), c = Math.max(0, (1 - t.safetyCushionFrac) * s), l = t.estBudgetFrac * c, u = Math.min(1200, Math.max(0, Math.floor(l / i))), d = Math.max(0, c - l), f = Math.floor(d / (t.routeVarMult * Math.max(r, .5))), p = 0;
	return f >= 2 ? p = Math.min(t.maxRoutesCap, f) : r <= s && (p = 1), {
		nEstCap: u,
		bWhole: p
	};
}
function Uc(e, t, n = .5) {
	return t.x >= e.x - n && t.y >= e.y - n && K(t) <= K(e) + n && q(t) <= q(e) + n;
}
function Wc(e, t, n) {
	let r = -Infinity;
	for (let [i, a] of [[e.nodes, t], [e.groups, n]]) for (let e in i) {
		let t = i[e];
		t && !a?.has(e) && (r = Math.max(r, q(t)));
	}
	return r;
}
var Gc = 16777619, Kc = 2246822519;
function qc(e, t, n) {
	return Math.imul((e ^ (t | 0)) >>> 0, n) >>> 0;
}
function Jc(e, t, n) {
	let r = 2166136261, i = 2654435769, a = (e, t) => {
		for (let n = 0; n < t.length; n++) {
			let a = e[t[n]];
			if (!a) continue;
			let o = Math.round(a.x * 10), s = Math.round(a.y * 10), c = Math.round(a.width * 10), l = Math.round(a.height * 10);
			r = qc(qc(qc(qc(r, o, Gc), s, Gc), c, Gc), l, Gc), i = qc(qc(qc(qc(i, o ^ n, Kc), s, Kc), c, Kc), l, Kc);
		}
	};
	return a(e.groups, t), r = qc(r, 2139062143, Gc), i = qc(i, 1431655765, Kc), a(e.nodes, n), `${r.toString(36)}:${i.toString(36)}`;
}
var Yc = class {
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
function Xc(e) {
	return e === "rows" ? 0 : e === "cols" ? 1 : 2;
}
function Zc(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.mainFlow.blockEdges) r.scope === t && r.wrapEligible && n.add(`${r.fromBlock}\0${r.toBlock}`);
	return n;
}
function Qc(e, t, n) {
	let r = e[t], i = e[t + 1];
	if (!r || !i || r.length === 0 || i.length === 0) return !1;
	let a = r[r.length - 1], o = i[i.length - 1];
	return a !== void 0 && o !== void 0 && n.has(`${a}\0${o}`);
}
function $c(e, t) {
	if (t.size === 0 || e.length < 2) return !1;
	for (let n = 0; n < e.length - 1; n++) if (Qc(e, n, t)) return !0;
	return !1;
}
function el(e, t, n, r, i) {
	let a = e.length, o = Array(a).fill(0), s = Array(a).fill(r), c = Array(a).fill("center"), l = Array(a).fill(!1);
	for (let r = 0; r < a; r++) {
		let i = e[r];
		if (!i || i.length === 0) continue;
		let a = 0;
		for (let e = 0; e < i.length; e++) a += t(i[e]), e > 0 && (a += n);
		o[r] = a;
	}
	for (let t = 0; t < a - 1; t++) {
		if (!Qc(e, t, i)) continue;
		let n = (s[t] ?? r) + (o[t] ?? 0), a = (s[t + 1] ?? r) + (o[t + 1] ?? 0);
		n > a ? s[t + 1] = (s[t + 1] ?? r) + (n - a) : a > n && (s[t] = (s[t] ?? r) + (a - n)), c[t] = "top", c[t + 1] = "bottom", l[t + 1] = !0;
	}
	return {
		startX: s,
		vAlign: c,
		isReturnRow: l
	};
}
function tl(e, t, n) {
	return e === "top" ? 0 : e === "bottom" ? t - n : Math.floor((t - n) / 2);
}
function nl(e, t, n) {
	let r = e.wrapReturnDist, i = new Set(e.wrapAncBlocks ?? []), a = r ? t.filter((e) => r.has(e)).sort((e, t) => {
		let i = r.get(e), a = r.get(t);
		return i[0] - a[0] || a[1] - i[1] || (n.get(e) ?? 0) - (n.get(t) ?? 0);
	}) : [];
	return {
		ancBlocks: t.filter((e) => i.has(e)),
		returnTrack: a
	};
}
var rl = class {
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
		this.doc = e, this.estEntry = Zr(e), this.estStruct = Qr(this.estEntry), this.headBase = Ri(t), this.isolatedNodes = /* @__PURE__ */ new Set(), this.isolatedGroups = /* @__PURE__ */ new Set();
		let r = (e, t, n) => {
			for (let [r, i] of Object.entries(e)) r in t || (t[r] = { ...i }, n.add(r));
		};
		r(n.nodes, this.headBase.nodes, this.isolatedNodes), r(n.groups, this.headBase.groups, this.isolatedGroups), this.mounted = new Set(e.nodes.filter((e) => e.mount === "border").map((e) => e.id)), this.loopRoom = ln(e), this.groupIds = e.groups.map((e) => e.id), this.nodeIds = e.nodes.map((e) => e.id), this.sortedGroupIds = [...this.groupIds].sort(Fi), this.sortedNodeIds = [...this.nodeIds].sort(Fi), this.allIds = [...this.groupIds, ...this.nodeIds];
		let i = (e, t, n, r, i) => {
			this.kind.set(e, r), this.label.set(e, t), this.parentOf.set(e, n ?? null), i || Li(this.children, n ?? null, e);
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
		for (let e of this.estEntry.links) e.from !== e.to && this.nodeSet.has(e.from) && this.nodeSet.has(e.to) && (Li(this.adjNodes, e.from, e.to), Li(this.adjNodes, e.to, e.from));
		this.twins = Qi(e, Y), this.mainFlow = aa(e), this.hasWrapEligible = this.mainFlow.wrapEligibleBlockEdges.size > 0;
		let s = /* @__PURE__ */ new Map();
		for (let e of this.mainFlow.blockEdges) Li(s, e.scope, e);
		this.wedgingScopes = [];
		for (let [t, n] of s.entries()) {
			let r = ha([...e.groups.filter((e) => (e.parentId ?? null) === t).map((e) => e.id), ...e.nodes.filter((e) => (e.parentId ?? null) === t).map((e) => e.id)], n);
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
		return this.undirectedAdj ??= _c(this.doc), this.undirectedAdj;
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
				X(t?.y ?? 0, 1),
				X(t?.x ?? 0, 1),
				this.label.get(e) ?? ""
			];
		};
		return e.sort((e, n) => {
			let r = t(e), i = t(n);
			return r[0] - i[0] || r[1] - i[1] || r[2] - i[2] || Fi(r[3], i[3]);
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
		let i = pn(r.map((e) => this.rect(t, e)));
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
			let e = pn(n.map((e) => this.rect(t, e)));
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
		return [Number.isFinite(r) ? r : Lc, Number.isFinite(i) ? Math.min(i, Rc) : Rc];
	}
	canonicalBlockOrder(e, t) {
		let n = (e) => {
			let n = this.rect(t, e), r = 0;
			for (let t of this.subtree.get(e) ?? []) this.kind.get(t) === "n" && r++;
			return {
				y: X(n.y, 1),
				x: X(n.x, 1),
				w: X(n.width, 1),
				h: X(n.height, 1),
				label: this.label.get(e) ?? "",
				subNodes: r
			};
		}, r = new Map(e.map((e) => [e, n(e)]));
		return [...e].sort((e, t) => {
			let n = r.get(e), i = r.get(t);
			return !n || !i ? 0 : n.y - i.y || n.x - i.x || n.w - i.w || n.h - i.h || Fi(n.label, i.label) || n.subNodes - i.subNodes;
		});
	}
	extractGrid(e, t, n) {
		let r = n === "rows", i = (e) => (n, r) => {
			let i = this.rect(t, n), a = this.rect(t, r);
			return (e ? i.y - a.y || i.x - a.x : i.x - a.x || i.y - a.y) || Fi(this.label.get(n) ?? "", this.label.get(r) ?? "");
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
			let o = r === "rows_wrap" ? Zc(this, e) : void 0, s = o && o.size > 0 ? el(n, (e) => this.rect(c, e).width, i, l, o) : void 0, f = u;
			for (let e = 0; e < n.length; e++) {
				let r = n[e], o = 0;
				for (let e of r) o = Math.max(o, this.rect(c, e).height);
				let u = s ? s.startX[e] ?? l : l, p = s ? s.vAlign[e] ?? "center" : "center", m = s ? s.isReturnRow[e] ?? !1 : !1;
				for (let e of r) {
					let n = this.rect(c, e);
					d(e, u, f + tl(p, o, n.height)), m && this.orientReturnLeafGroup(c, t, e), u += n.width + i;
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
			let e = Wc(c, this.isolatedNodes, this.isolatedGroups);
			if (Number.isFinite(e)) {
				let n = Infinity;
				for (let e of this.isolatedNodes) {
					let t = c.nodes[e];
					t && t.y < n && (n = t.y);
				}
				if (Number.isFinite(n) && n < e + zc) {
					let r = e + zc - n;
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
		let i = pn(r.map((t) => e.nodes[t])), a = K(i), o = q(i), s = Infinity;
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
			if (fn(t, this.rect(e, o), s)) return !1;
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
						for (let t = 0; t < r.length; t++) if (!Uc(e, r[t], .5)) return !1;
					}
				}
				for (let e = 0; e < r.length; e++) {
					let t = r[e];
					for (let n = e + 1; n < r.length; n++) if (fn(t, r[n], -.5)) return !1;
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
				if (e && !Uc(e, s)) return !1;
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
}, il = [1n];
for (let e = 1; e <= 24; e++) il.push(il[e - 1] * BigInt(e));
function al(e) {
	if (e < il.length) return il[e];
	let t = il[il.length - 1];
	for (let n = il.length; n <= e; n++) t *= BigInt(n);
	return t;
}
var ol = /* @__PURE__ */ new Map();
function sl(e, t) {
	let n = `${e}:${t}`, r = ol.get(n);
	if (r) return r;
	let i = e <= 8 ? 320 : 160, a = al(e) * (1n << BigInt(e - 1)), o = a < BigInt(i) ? Number(a) : i, s = new Yc(2026112300 + 100 * e + (t === "rows" ? 0 : 1)), c = /* @__PURE__ */ new Set();
	for (; c.size < o;) c.add(s.randrange(a));
	let l = [...c].sort((e, t) => e < t ? -1 : +(e > t)), u = 1n << BigInt(e - 1), d = [], f = a <= BigInt(2 ** 53 - 1), p = f ? il.slice(0, e + 1).map(Number) : void 0, m = f ? Number(u) : 0, h = new Int32Array(e);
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
				let r = al(t - 1), a = Number(i / r);
				i %= r, n[e - t] = h[a];
				for (let e = a; e < t - 1; e++) h[e] = h[e + 1];
			}
		}
		d.push([n, r]);
	}
	return ol.set(n, d), d;
}
function cl(e, t, n) {
	let r = e.length, i = [[e[t[0]]]];
	for (let a = 0; a < r - 1; a++) {
		let r = e[t[a + 1]];
		n & 1 << a ? i.push([r]) : i[i.length - 1]?.push(r);
	}
	return i;
}
function ll(e) {
	let t = "";
	for (let n = 0; n < e.length; n++) {
		n > 0 && (t += "");
		let r = e[n];
		for (let e = 0; e < r.length; e++) e > 0 && (t += ""), t += r[e];
	}
	return t;
}
function ul(e, t) {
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
function dl(e, t, n = 200) {
	let r = /* @__PURE__ */ new Map(), i = (e) => {
		let t = ll(e);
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
	r.delete(ll(e));
	let s = [...r.values()].map((e) => ({
		arr: e,
		rk: e.map((e) => e.map((e) => t.get(e) ?? 0))
	}));
	s.sort((e, t) => ul(e.rk, t.rk));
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
function fl(e, t, n) {
	let r = new Map(n.map((e, t) => [e, t])), i = sa(e.doc, e.mainFlow, n, t), a = /* @__PURE__ */ new Map(), o = new Map(n.map((e) => [e, 0])), s = /* @__PURE__ */ new Set();
	for (let e of i) {
		let t = `${e.fromBlock}\0${e.toBlock}`;
		s.has(t) || (s.add(t), Li(a, e.fromBlock, e.toBlock), o.set(e.toBlock, (o.get(e.toBlock) ?? 0) + 1));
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
function pl(e, t) {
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
function ml(e, t, n) {
	let r = new Map(t.map((e, t) => [e, t])), i = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = new Set(e.subtree.get(r) ?? []), a = 0, o = 0;
		for (let r of t) for (let i of e.adjNodes.get(r) ?? []) if (!t.has(i)) {
			let e = n.nodes[i];
			e && (a += e.x + e.width * .5, o++);
		}
		if (o > 0) i.set(r, X(a / o, 1));
		else {
			let t = e.rect(n, r);
			i.set(r, X(t.x + t.width * .5, 1));
		}
	}
	return [...t].sort((e, t) => (i.get(e) ?? 0) - (i.get(t) ?? 0) || (r.get(e) ?? 0) - (r.get(t) ?? 0));
}
function hl(e, t) {
	let n = [];
	for (let r = 0; r < e.length; r += t) n.push(e.slice(r, r + t));
	return n;
}
var gl = class {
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
		this.reqTwins = d(o), this.allTwins = d(e.twins), this.localFlowEdges = [], this.wrapPairs = e.hasWrapEligible ? Zc(e, t) : /* @__PURE__ */ new Set(), this.reverseH = e.hasWrapEligible && t !== null && fa(n, e.mainFlow.blockEdges, Y.blockSepTolPx).has(t);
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
		let n = e !== "cols", { p1: r, p2: i, s1: a, s2: o, bP: s, bS: c, oP: l, oS: u, gP: d, gS: f } = this.axisView(n), p = e === "rows_wrap" && this.wrapPairs.size > 0 ? el(t, (e) => this.bw[this.idxOf.get(e) ?? 0] ?? 0, this.hgap, this.ox, this.wrapPairs) : void 0, m = u, h = l;
		for (let e = 0; e < t.length; e++) {
			let n = t[e], u = 0;
			for (let e of n) u = Math.max(u, c[this.idxOf.get(e) ?? 0] ?? 0);
			let g = p ? p.startX[e] ?? l : l, _ = p ? p.vAlign[e] ?? "center" : "center";
			for (let e of n) {
				let t = this.idxOf.get(e) ?? 0, n = s[t] ?? 0, l = c[t] ?? 0, f = m + tl(_, u, l);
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
		let { px1: n, py1: r, px2: i, py2: a } = this, o = Ki(e / t, Y);
		if (this.container === null && this.ctx.isolatedNodes.size === 0 && o > this.maxAllowedArDist + 1e-9) return !1;
		let s = Y.twinAlignTolPx, c = this.reqTwins;
		for (let e = 0; e < c.length; e++) {
			let t = c[e];
			if (!this.isPairAligned(t[0], t[1], s)) return !1;
		}
		let l = Y.blockSepTolPx, u = 0, d = 0, f = this.localFlowEdges;
		for (let e = 0; e < f.length; e++) {
			let t = f[e], n = this.dirOf(t[0], t[1], l);
			if (n === 3 || (this.reverseH ? n === 0 : n === 1) ? u++ : n === 2 && !this.hasLocalLeftReturn(t[1], t[2], l) && d++, u > this.maxAllowedFlowRev || this.maxAllowedFlowRev === 0 && d > this.maxAllowedFlowBend) return !1;
		}
		let p = this.supportBlocks, m = this.localFlowPairs;
		for (let e = 0; e < m.length; e++) {
			let t = m[e], o = t[0], s = t[1], c = n[o], d = r[o], f = i[o], h = a[o], g = n[s], _ = r[s], v = i[s], y = a[s];
			for (let e = 0; e < p.length; e++) {
				let t = p[e], o = n[t], s = r[t], m = i[t], b = a[t];
				if ((this.reverseH ? ma(v, _, y, c, d, h, o, m, s, b, l) : ma(f, d, h, g, _, y, o, m, s, b, l)) && ++u > this.maxAllowedFlowRev || ma(h, c, f, _, g, v, s, b, o, m, l) && ++u > this.maxAllowedFlowRev) return !1;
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
}, _l = [], vl = [], yl = [-1, -1];
function bl(e, t, n, r, i, a = !0) {
	let [, o] = qi(t, Y);
	if (Ki(o, Y) > Math.max(1.05, n.curBaseArDist * 1.05) + 1e-9) return [
		!1,
		999,
		999,
		0,
		o,
		yl
	];
	let [s] = ta(t, n.headBaseTwins, Y.twinAlignTolPx);
	if (!s) return [
		!1,
		999,
		999,
		0,
		o,
		null
	];
	let c = Math.max(n.curBaseFlow[0], n.headFinalFlow[0]), l = Math.max(n.curBaseFlow[1], n.headFinalFlow[1]), [u, d, f, p] = i ? Al(t, r, i, a ? -1 : c) : jl(e, t, r);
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
		ea(t, e.twins, Y.twinAlignTolPx),
		o,
		a ? [f, p] : null
	];
}
function xl(e, t, n = !0) {
	return e.fRev === t.fRev ? e.fBend === t.fBend ? e.alTw === t.alTw ? e.manhR === t.manhR ? n && e.arDistR !== t.arDistR ? e.arDistR - t.arDistR : e.ordOrient === t.ordOrient ? e.rankKey >= 0 && t.rankKey >= 0 ? e.rankKey - t.rankKey : ul(e.ordRk, t.ordRk) : e.ordOrient - t.ordOrient : e.manhR - t.manhR : t.alTw - e.alTw : e.fBend - t.fBend : e.fRev - t.fRev;
}
function Sl(e, t, n) {
	let r = n >> 15, i = [[e[n & 7]]];
	for (let a = 0; a < t - 1; a++) {
		let t = e[n >> (a + 1) * 3 & 7];
		r & 1 << a ? i.push([t]) : i[i.length - 1]?.push(t);
	}
	return i;
}
function Cl(e, t, n, r, i = -1, a = -1) {
	return {
		orient: t,
		rows: n,
		fRev: e.lastRev,
		fBend: e.lastBend,
		alTw: e.lastAlTw,
		manhR: X(e.lastManh, 1),
		arDistR: X(e.lastArDist, 3),
		ordOrient: Xc(t),
		ordRk: r,
		spanW: e.lastSpanW,
		spanH: e.lastSpanH,
		pCode: i,
		rankKey: a
	};
}
function wl(e, t) {
	let n = new Uint8Array(e), r = new Int32Array(e), i = (a) => {
		if (a === e) t(r);
		else for (let t = 0; t < e; t++) n[t] || (n[t] = 1, r[a] = t, i(a + 1), n[t] = 0);
	};
	i(0);
}
function Tl(e, t, n) {
	let { currentBase: r, curBaseFlow: i, headFinalFlow: a, curBaseArDist: o, headBaseTwins: s } = n, c = (e.children.get(t) ?? []).filter((t) => e.hasRect(r, t)), l = c.length, u = e.canonicalBlockOrder(c, r), d = new Map(u.map((e, t) => [e, t])), [f, p] = e.gaps(t, r), m = new gl(e, t, r, u, f, p, s, Math.max(i[0], a[0]), Math.max(i[1], a[1]), o), h = /* @__PURE__ */ new Set(), g = [], _ = 0, v = (e, t) => {
		let n = `${e}\0${ll(t)}`;
		h.has(n) || (h.add(n), _++, m.evalLocal(e, t) && g.push(Cl(m, e, t.map((e) => [...e]), t.map((e) => e.map((e) => d.get(e) ?? 0)))));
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
				wl(l, (a) => {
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
				r[h] = m.lastRev, i[h] = m.lastBend, a[h] = m.lastAlTw, o[h] = X(m.lastManh, 1), s[h] = X(m.lastArDist, 3), c[h] = t, u[h] = n, d[h] = l, f[h] = m.lastSpanW, p[h] = m.lastSpanH, h++;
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
			g.push(Cl(m, e, _l, vl, r, n));
		}), wl(l, (t) => {
			for (let n = 1; n < e; n++) {
				let e = cl(u, t, n);
				$c(e, x) && v("rows_wrap", e);
			}
		});
	} else {
		let n = fl(e, t, u), i = pl(e, u), a = ml(e, u, r), o = Math.max(2, Math.ceil(Math.sqrt(l))), s = Math.max(2, Math.floor((l + 1) / 2)), c = [.../* @__PURE__ */ new Set([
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
			]) v(t, hl(r, e));
			for (let e of dl(o, d, 200)) v(t, e);
			for (let [e, n] of sl(l, t)) {
				if (_++, !m.evalLocalPermMask(t, e, l, n)) continue;
				let r = cl(u, e, n), i = `${t}\0${ll(r)}`;
				if (h.has(i)) continue;
				h.add(i);
				let a = [[e[0]]];
				for (let t = 0; t < l - 1; t++) {
					let r = e[t + 1];
					n & 1 << t ? a.push([r]) : a[a.length - 1]?.push(r);
				}
				g.push(Cl(m, t, r, a));
			}
		}
		if (b.length > 0) {
			let t = e.extractGrid(u, r, "rows");
			for (let e of b) {
				let { fromBlock: r, toBlock: i } = e, { ancBlocks: a, returnTrack: s } = nl(e, u, d), c = /* @__PURE__ */ new Set([i, ...s]), l = [], f = -1;
				for (let e of t) {
					let t = e.filter((e) => !c.has(e));
					if (t.length === 0) continue;
					let n = t.indexOf(r);
					n >= 0 && (t.splice(n, 1), t.push(r), f = l.length), l.push(t);
				}
				f >= 0 && (l.splice(f + 1, 0, [...s, i]), $c(l, x) && v("rows_wrap", l));
				let p = [...n.filter((e) => a.includes(e)), r], m = [...s, i], h = /* @__PURE__ */ new Set([...p, ...m]), g = n.filter((e) => !h.has(e));
				if (g.length === 0) v("rows_wrap", [p, m]);
				else for (let e of [
					Math.max(2, p.length),
					o,
					g.length
				]) {
					let t = hl(g, e);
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
	return S || g.sort(xl), {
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
function El(e, t) {
	let n = +!e.estParetoOk, r = +!t.estParetoOk;
	if (n !== r) return n - r;
	let i = X(e.estY1, 6), a = X(t.estY1, 6);
	return i === a ? e.flowReversals === t.flowReversals ? e.flowBends === t.flowBends ? X(e.estLen, 3) - X(t.estLen, 3) : e.flowBends - t.flowBends : e.flowReversals - t.flowReversals : i - a;
}
function Dl(e, t, n, r, i, a = 20) {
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
	let y = s.estCross, b = s.estBends, x = s.estLen, S = Jc(o, e.sortedGroupIds, e.sortedNodeIds), C = d ?? "top", w = /* @__PURE__ */ new Set([S]), T = [], E = 0, D = 0, O = [], k = (() => {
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
		let r = Y.blockSepTolPx, i = 0, a = 0, s = [];
		for (let n of e.mainFlow.blockEdges) if (t.has(n.scope)) s.push(n);
		else {
			let e = la(o, n.fromBlock, n.toBlock, r);
			e === "UP" || e === "LEFT" ? i++ : e === "DOWN" && a++;
		}
		let c = [];
		for (let t of e.wedgingScopes) n.has(t.scopeName) ? c.push(t) : i += _a(o, t, r, !1);
		return {
			fixedRev: i,
			fixedBend: a,
			affEdges: s,
			affWedging: c
		};
	})(), R = (r, i, a, s, c, l, u, g) => {
		if (j && r !== "rows_wrap" && Ki(Math.max(1, s) / Math.max(1, c), Y) > M) return;
		let v = k && r !== "rows_wrap", S = v ? O.length === 0 ? `${s}x${c}` : `${s}x${c}${I(r, l, u)}` : "";
		if (v && F.has(S)) {
			let e = F.get(S);
			if (e === yl) return;
			if (e === null) {
				if (A) return;
			} else if (e !== void 0) {
				let t = e[0] + i, n = e[1] + a;
				if (t > N || t === N && n > P) return;
			}
		}
		let R = l >= 0 ? Sl(t.canonBlocks, f, l) : u, z = e.buildArrangement(d, o, R, r, p, m, h.ox, h.oy);
		if (!e.fastCheckScopes(d, z)) {
			v && F.set(S, yl);
			return;
		}
		let [B, V, H, ee, U, te] = bl(e, z, n, d, r === "rows_wrap" ? void 0 : L, v);
		if (v && (!F.has(S) || F.get(S) === null && te !== null) && F.set(S, te), !B) return;
		let ne = Jc(z, e.sortedGroupIds, e.sortedNodeIds);
		if (w.has(ne)) return;
		w.add(ne), D++;
		let re = `${C}:${r}:${String(D).padStart(5, "0")}`, W = ji(z, e.estStruct);
		E++;
		let ie = W.estCross <= y && W.estBends <= b && W.estLen <= x + 1e-6, ae = W.estY1 < _ - Y.margin - 1e-12, oe = {
			cid: re,
			container: d,
			orient: r,
			rows: R,
			desc: "",
			layout: z,
			lhash: ne,
			estY1: W.estY1,
			estCross: W.estCross,
			estBends: W.estBends,
			estLen: W.estLen,
			estParetoOk: ie,
			estBeatsMargin: ae,
			flowReversals: V,
			flowBends: H,
			alignedTwins: ee,
			aspect: U
		};
		T.push(oe), g.push(oe);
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
			_--, _ > 0 && (m[0] = m[_], h(0, _)), R(c[e] === 0 ? "rows" : "cols", r[e], i[e], d[e], f[e], u[e], _l, g);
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
					let n = u.filter((e) => e.orient === t).sort(El)[0];
					n && e.push([t, n]);
				}
				let t = Math.max(1, e.length), n = Math.max(1, Math.floor(d / t));
				for (let [t, i] of e) {
					let e = i, a = 0, o = Math.max(4, Math.floor(n / 3));
					for (let i = 0; i < 3; i++) {
						let i = Math.min(n - a, r - E);
						if (i <= 0) break;
						let s = dl(e.rows, g, f <= 8 ? 120 : 80), c = [];
						for (let e of s) h.evalLocal(t, e) && c.push(Cl(h, t, e, e.map((e) => e.map((e) => g.get(e) ?? 0))));
						c.sort((e, t) => xl(e, t, !1));
						let l = z(c, Math.min(o, i));
						a += l.length;
						let u;
						for (let t of l) El(t, e) < 0 && (!u || El(t, u) < 0) && (u = t);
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
		let t = new Map(e.map((e) => [e.cid, e])), n = Mi(e.map((e) => ({
			key: e.cid,
			estY1: e.estY1,
			twins: e.alignedTwins,
			estLen: e.estLen
		})), _, Y.margin), r = Math.min(...e.map((e) => e.estY1)), i = n.map((e) => t.get(e)).filter((e) => e !== void 0 && e.estY1 <= r + Y.margin + 1e-9).sort((e, t) => e.flowReversals - t.flowReversals || e.flowBends - t.flowBends || t.alignedTwins - e.alignedTwins || X(e.estLen, 4) - X(t.estLen, 4) || X(e.estY1, 6) - X(t.estY1, 6)), a = new Set(i.map((e) => e.cid)), o = [], s = /* @__PURE__ */ new Set(), c = (e) => {
			if (e === void 0 || s.has(e)) return;
			let n = t.get(e);
			n && (s.add(e), o.push(n));
		};
		c(i[0]?.cid), c(n[0]);
		for (let e of i) c(e.cid);
		for (let e of n) a.has(e) || c(e);
		return o;
	}, H = T.filter((e) => e.estParetoOk && e.estY1 < _ - 1e-6), ee = T.filter((e) => !(e.estParetoOk && e.estY1 < _ - 1e-6)), U = [];
	for (let t of [...V(H), ...V(ee)]) if (e.fullCheckPreFinish(t.layout) && (U.push(t), U.length >= a)) break;
	return v(U, E);
}
function Ol(e, t, n, r) {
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
			let e = [...n].sort((e, t) => X(o.get(t) ?? 0, 4) - X(o.get(e) ?? 0, 4));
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
function kl(e, t, n) {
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
function Al(e, t, n, r) {
	let i = Y.blockSepTolPx, a = n.fixedRev, o = n.fixedBend, s = n.fixedRev, c = n.fixedBend, l = n.affEdges;
	for (let n = 0; n < l.length; n++) {
		let u = l[n], d = la(e, u.fromBlock, u.toBlock, i), f = u.scope !== t;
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
		let n = d[t], l = _a(e, n, i, !1);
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
function jl(e, t, n) {
	let r = e.mainFlow.blockEdges, i = Y.blockSepTolPx, a = e.hasWrapEligible ? fa(t, r, i) : void 0, o = 0, s = 0, c = 0, l = 0;
	for (let e = 0; e < r.length; e++) {
		let u = r[e], d = la(t, u.fromBlock, u.toBlock, i), f = u.scope !== n, p = u.scope !== null && (a?.has(u.scope) ?? !1);
		d === "UP" || (p ? d === "RIGHT" : d === "LEFT") ? (o++, f && c++) : d === "DOWN" && !da(t, u, i) && (s++, f && l++);
	}
	let u = n ?? "(top)";
	for (let n = 0; n < e.wedgingScopes.length; n++) {
		let r = e.wedgingScopes[n];
		if (!r) continue;
		let s = _a(t, r, i, a?.has(r.scopeName) ?? !1);
		s > 0 && (o += s, r.scopeName !== u && (c += s));
	}
	return [
		o,
		s,
		c,
		l
	];
}
function Ml(e, t) {
	let [n, r] = jl(e, t, null);
	return [n, r];
}
function Nl(e, t, n) {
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
function Pl(e) {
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
function Fl(e, t, n, r, i, a, o = Ic) {
	if (e.groups.length <= 1) return r;
	let { allIsolated: s, isoNodes: c, isoGroups: l } = Pl(e);
	if (s) return r;
	let u = (e, t, n, r) => Il(e, t, n, r, (t) => i(e, t), a, o);
	if (c.size === 0 && l.size === 0) return u(e, t, n, r);
	let d = /* @__PURE__ */ new Set([...c, ...l]), f = {
		title: e.title,
		groups: e.groups.filter((e) => !l.has(e.id)),
		nodes: e.nodes.filter((e) => !c.has(e.id)),
		steps: e.steps.map((e) => ({
			...e,
			focus: e.focus.filter((e) => !d.has(e)),
			states: e.states.filter((e) => !d.has(e.target)),
			animations: e.animations.filter((e) => !d.has(e.from) && !d.has(e.to)),
			statics: e.statics.filter((e) => !d.has(e.from) && !d.has(e.to))
		}))
	}, p = Nl(r, c, l), m = u(f, Nl(t, c, l), Nl(n, c, l), p);
	if (m === p) return r;
	let h = Ri(m), g = Wc(p), _ = Wc(m), v = Infinity;
	for (let [e, t] of [[c, r.nodes], [l, r.groups]]) for (let n of e) {
		let e = t[n];
		e && e.y < v && (v = e.y);
	}
	let y = Number.isFinite(_) && Number.isFinite(g) ? _ - g : 0, b = Number.isFinite(_) && Number.isFinite(v) ? _ + zc - v : 0, x = Math.max(0, y, b);
	for (let [e, t, n] of [[
		c,
		r.nodes,
		h.nodes
	], [
		l,
		r.groups,
		h.groups
	]]) for (let r of e) {
		let e = t[r];
		e && (n[r] = {
			...e,
			y: e.y + x
		});
	}
	return h;
}
function Il(e, t, n, r, i, a, o) {
	if (e.groups.length <= 1) return r;
	let s = new rl(e, t, n), c = s.eligibleContainers();
	if (c.length === 0) return r;
	let { nEstCap: l, bWhole: u } = Hc(Ni(s.estStruct), o);
	if (u <= 0 || l <= 0) return r;
	let d = Ml(s, r), f = s.twins.filter((e) => $i(s.headBase, e.a, e.b, Y.twinAlignTolPx)), p = Ri(s.headBase), m = Jc(p, s.sortedGroupIds, s.sortedNodeIds), h = ji(p, s.estStruct), g = 1, _ = Math.max(0, l - 1), v = Ml(s, p), y = Ki(Gi(p), Y), b = () => ({
		currentBase: p,
		curEst: h,
		curBaseFlow: v,
		headFinalFlow: d,
		curBaseArDist: y,
		headBaseTwins: f
	}), x = (e) => Tl(s, e, b()), S = (e, t) => {
		let n = Dl(s, e, b(), t, o);
		return g += n.estEvaluated, n;
	}, C = (e, t) => {
		let n = new Map(e.map((e) => [e, x(e)])), r = Ol(s, e, n, t), i = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = n.get(t);
			e && i.set(t, S(e, r.get(t) ?? 0));
		}
		return i;
	}, w = 0;
	for (let e of c) w = Math.max(w, s.depth(e));
	let T = C(c, u >= 2 && w >= 1 ? Math.round(_ * .8) : _), E = (e) => (t) => {
		let n = e.get(t);
		return n !== void 0 && n.shortlist.length > 0 && n.predGain >= o.minPredGain - 1e-9;
	}, D = c.filter(E(T));
	if (D.length === 0) return r;
	let O, k = [], A, j, M, N, P = /* @__PURE__ */ new Map(), F = /* @__PURE__ */ new Set(), I = 0, L = (t, n) => wa(e, t.id, t.layout, t.crossings, t.railBends, t.railLen, {
		railLeft: t.railLeft ?? 0,
		twins: s.twins,
		headAlignedTwins: k,
		mainFlowBlockEdges: s.mainFlow.blockEdges,
		...n ? { headEval: n } : {},
		...t.desc === void 0 ? {} : { desc: t.desc },
		cfg: Y
	}), R = () => {
		if (O) return;
		O = {
			layout: r,
			measure: a(e, r)
		}, P.set(m, O);
		let t = kl("head-engine", O, "HEAD");
		k = s.twins.filter((e) => $i(r, e.a, e.b, Y.twinAlignTolPx)), A = L(kl("head-engine", O)), j = O, M = t, N = A;
	}, z = (e, t, n, r) => void 0, B = (e, t, n, r, i) => z(e, t, n, {
		routedNow: 0,
		testedCandidates: 0,
		accepted: !1,
		reason: r,
		selectedCid: i
	}), V = (t, n, r, c) => {
		let l = n !== null && !(s.children.get(n) ?? []).some((e) => s.kind.get(e) === "g"), u = new Set(F);
		l && n !== null && u.add(n);
		let d = (e) => u.size === 0 ? e : `${e}|${[...u].sort().join(",")}`, f = [], h = [];
		for (let e of r.shortlist) if (!(e.estY1 > r.currentEstY1 - o.minPredGain + 1e-9)) {
			if (f.length >= c) break;
			f.push(e), P.has(d(e.lhash)) || h.push(e);
		}
		if (f.length === 0) return B(t, n, r, "skip_below_min_pred_gain", M?.id ?? "head-engine"), !1;
		if (R(), !M || !N || !A) return !1;
		for (let t of h) {
			let r = d(t.lhash);
			if (P.has(r)) continue;
			let o = Ec(e, Ri(t.layout), u, s.getUndirectedAdj());
			if (n !== null) for (let t of s.twins) {
				if (t.a !== n && t.b !== n) continue;
				let r = So(e, o, n, t.a === n ? t.b : t.a, !1);
				r && (o = r);
			}
			let c = i(o);
			P.set(r, {
				layout: c,
				measure: a(e, c),
				baseLayout: o
			}), I++;
		}
		let g = [M], _ = /* @__PURE__ */ new Map();
		for (let e of f) {
			let t = P.get(d(e.lhash));
			t && (e.desc ||= s.describe(e.rows, e.orient), g.push(kl(e.cid, t, e.desc)), _.set(e.cid, e));
		}
		let v = Da(e, g, M, {
			twins: s.twins,
			mainFlow: s.mainFlow,
			cfg: Y
		}), y = !1, b, x, S;
		if (v.changedFromHead) {
			let e = _.get(v.selectedId), t = e ? P.get(d(e.lhash)) : void 0;
			if (e && t) {
				let r = kl(e.cid, t, e.desc), i = L({
					...r,
					crossings: v.selected.crossings,
					railBends: v.selected.railBends,
					railLen: v.selected.railLen,
					railLeft: v.selected.railLeft
				}, A);
				i.paretoOk && i.y1 < A.y1 - Y.margin - 1e-12 && (b = X(i.y1 - N.y1, 4), x = X(i.y1 - A.y1, 4), S = e.desc, l && n !== null && F.add(n), p = Ri(t.baseLayout ?? e.layout), m = Jc(p, s.sortedGroupIds, s.sortedNodeIds), j = t, M = r, N = i, y = !0);
			}
		}
		return h.length, f.length, y ? v.reason : `${v.reason}`, y ? v.selectedId : M.id, v.decidedBy, v.remainingInMargin, {
			...S === void 0 ? {} : { winnerDesc: S },
			...b === void 0 ? {} : { deltaY1Step: b },
			...x === void 0 ? {} : { deltaY1VsHead: x }
		}, y;
	}, H = (e) => (t, n) => {
		let r = e.get(t), i = e.get(n);
		if (!r || !i) return 0;
		let a = r.shortlist[0], s = i.shortlist[0], c = +(r.predParetoGain >= o.minPredGain - 1e-9), l = +(i.predParetoGain >= o.minPredGain - 1e-9);
		return +!!i.hasParetoMarginCand - !!r.hasParetoMarginCand || l - c || X(l ? i.predParetoGain : i.predGain, 6) - X(c ? r.predParetoGain : r.predGain, 6) || r.depth - i.depth || (a?.flowReversals ?? 0) - (s?.flowReversals ?? 0) || (a?.flowBends ?? 0) - (s?.flowBends ?? 0) || X(a?.estLen ?? 0, 3) - X(s?.estLen ?? 0, 3);
	}, ee = H(T), U = /* @__PURE__ */ new Set(), te = new Set(c);
	if (u === 1) {
		let e = [...D].sort(ee)[0], t = e === void 0 ? void 0 : T.get(e);
		e !== void 0 && t && (t.hasParetoMarginCand ? V("pass1_tight_b1", e, t, 1) : B("pass1_tight_b1", e, t, "skip_no_pareto_margin_b1", "head-engine"));
	} else {
		let e = +(u >= 3 && w >= 1), t = u - e, n = [...D.length > t ? [...D].sort(ee).slice(0, t) : [...D]].sort((e, t) => {
			let n = T.get(e), r = T.get(t);
			return !n || !r ? 0 : n.depth - r.depth || +!!r.hasParetoMarginCand - !!n.hasParetoMarginCand || X(r.predParetoGain || r.predGain, 6) - X(n.predParetoGain || n.predGain, 6);
		}), r = new Map(n.map((e) => [e, 1])), i = t - n.length;
		if (i > 0) {
			let e = n.map((e) => {
				let t = T.get(e);
				return t ? Math.max(t.predParetoGain > 0 ? t.predParetoGain : t.predGain, .01) : .01;
			}), a = e.reduce((e, t) => e + t, 0);
			for (let t = 0; t < n.length; t++) {
				let s = n[t];
				if (s === void 0) continue;
				let c = Math.min(o.maxRoutesCap, T.get(s)?.shortlist.length ?? 0);
				r.set(s, Math.min(c, (r.get(s) ?? 1) + Math.floor(i * ((e[t] ?? .01) / a))));
			}
			let s = t - [...r.values()].reduce((e, t) => e + t, 0);
			for (let e of [...n].sort(ee)) {
				if (s <= 0) break;
				let t = Math.min(o.maxRoutesCap, T.get(e)?.shortlist.length ?? 0), n = r.get(e) ?? 1, i = Math.min(Math.max(0, t - n), s);
				i > 0 && (r.set(e, n + i), s -= i);
			}
		}
		let a = () => {
			h = ji(p, s.estStruct), g++, v = Ml(s, p), y = Ki(Gi(p), Y);
		}, d = (e, t) => {
			if (!(l - g <= 1)) return a(), S(x(e), Math.max(1, Math.floor((l - g) / t)));
		}, f = (e, t, n, r, i, a, s, c) => {
			let l = !1;
			for (let f = 0; f < t.length; f++) {
				let p = t[f];
				if (p === void 0) continue;
				let m = u - I - a();
				if (m <= 0) break;
				let h = t.length - f, g = l ? d(p, Math.max(1, h + i())) : n.get(p);
				if (g) s && g.predGain < o.minPredGain - 1e-9 || V(e, p, g, r(p, m, h)) && (l = !0, c?.(p, f));
				else if (l) break;
			}
		};
		if (f("pass1_topdown", n, T, (e, t) => Math.min(r.get(e) ?? 1, t, o.maxRoutesCap), () => +(U.size > 0), () => U.size > 0 ? e : 0, !1, (e, t) => {
			if (U.delete(e), e !== null) {
				for (let t of s.ancestors(e)) te.has(t) && U.add(t);
				te.has(null) && U.add(null);
			}
			let r = new Set(n.slice(t + 1));
			for (let t of c) t !== null && t !== e && !r.has(t) && (e === null || s.ancSets.get(t)?.has(e)) && U.add(t);
		}), U.size > 0 && u - I > 0 && l - g > 1) {
			let e = c.filter((e) => U.has(e));
			a();
			let t = C(e, Math.max(0, l - g));
			f("pass2_cascade", e.filter(E(t)).sort(H(t)), t, (e, t, n) => Math.min(o.maxRoutesCap, Math.max(1, Math.floor(t / n))), () => 0, () => 0, !0);
		}
	}
	if (j && A && N) {
		if (Ca(N, A, Y)) return j.measure.pin?.(), j.layout;
		O?.measure.pin?.();
	}
	return r;
}
// src/layout/externalActorAlign.ts
function Ll(e, t) {
	let n = e.x + e.width / 2, r = e.y + 50, i = 0;
	for (let e of t) i += Math.abs(n - (e.x + e.width / 2)) + Math.abs(r - (e.y + 50));
	return i;
}
function Rl(e, t) {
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
		e !== t && (Ii(o, e, t), Ii(o, t, e), Ii(s, t, e), n ? (Ii(s, e, t), l.add(e < t ? `${e}\0${t}` : `${t}\0${e}`)) : c.add(`${e}\0${t}`));
	};
	for (let t of e.steps) {
		for (let e of t.animations) u(e.from, e.to, e.direction === "bidirectional");
		for (let e of t.statics) u(e.from, e.to, e.direction === "bidirectional");
	}
	let d = (e, t) => {
		for (let n of o.get(e) ?? []) {
			if (n === t) continue;
			let r = e < n ? `${e}\0${n}` : `${n}\0${e}`;
			if (!l.has(r) && c.has(`${e}\0${n}`) && !c.has(`${n}\0${e}`)) return !0;
		}
		return !1;
	}, f = Y.blockSepTolPx, p = Kn(e), m = [];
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
	let h = Qn(e), g = aa(e).blockEdges, _ = G.width - G.height, v = G.width * 2, y = null;
	for (let n of m) {
		let a = y ?? t, o = a.nodes[n.id], s = a.groups[n.topG], c = n.peers.map((e) => a.nodes[e]).filter((e) => e !== void 0);
		if (c.length === 0) continue;
		let l = Ll(o, c), u = Math.round(c.reduce((e, t) => e + t.x, 0) / c.length), d = Math.round(c.reduce((e, t) => e + t.y, 0) / c.length), p = Math.round(K(s) + 60), m = Math.round(s.y - 60 - o.height), b = Math.round(q(s) + 60), x = [], S = /* @__PURE__ */ new Set(), C = (e, t, n) => {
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
		let T = (e) => r.every((t) => !a.groups[t] || !fn(e, a.groups[t], 28)) && i.every((t) => t === n.id || !a.nodes[t] || !fn(e, a.nodes[t], 14)), E = rr($n(h, a)), [D, O] = ba(e, a, g), k = [];
		for (let t of x) {
			let r = {
				x: t.x,
				y: t.y,
				width: o.width,
				height: o.height
			}, i = Ll(r, c);
			if (l - i < v || !T(r)) continue;
			let s = Ri(a);
			if (s.nodes[n.id] = r, Ui(e, s).length !== 0) continue;
			let f = rr($n(h, s));
			if (f > E) continue;
			let [p, m] = ba(e, s, g);
			p > D || p === D && m > O || k.push({
				trial: s,
				side: t.side,
				len: i,
				cross: f,
				alignDist: Math.abs(t.x - u) + Math.abs(t.y - d)
			});
		}
		if (k.length === 0) continue;
		k.sort((e, t) => e.len - t.len || e.cross - t.cross || e.alignDist - t.alignDist);
		let A = k[0];
		if ((c.every((e) => K(s) - K(e) <= 16 + f) || w) && A.side !== "right") {
			let e = k.find((e) => e.side === "right" && e.len <= A.len + _ && e.cross <= A.cross);
			e && (A = e);
		}
		y = A.trial;
	}
	return y ?? t;
}
// src/layout/zoneScore.ts
function zl(e) {
	return new Map(e.map((e) => [e.block.id, {
		x: e.x,
		y: e.y,
		width: e.block.width,
		height: e.block.height
	}]));
}
var Bl = 1.6, Vl = 160, Hl = 2, Ul = 1, Wl = 2, Gl = 250, Kl = 130, ql = 2400, Jl = 1200, Yl = 6.2, Xl = 12;
function Zl(e, t, n) {
	if (!e?.wrapped || !e.rowOfBlock) return !1;
	let r = e.rowOfBlock.get(t), i = e.rowOfBlock.get(n);
	return r !== void 0 && i !== void 0 && r !== i;
}
function Ql(e, t, n, r = !1, i, a = 60) {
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
	let m = Wn(e, t), h = [.../* @__PURE__ */ new Set([...e.zoneStage.keys(), ...t.values()])], g = new Map(h.map((e, t) => [e, t])), _ = (e) => e.flatMap(([e, t]) => {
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
function $l(e, t, n, r, i, a, o, s) {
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
function eu(e, t) {
	let n = t.x + t.block.width, r = t.y + t.block.height;
	return e.maxX <= t.x || e.minX >= n || e.maxY <= t.y || e.minY >= r ? !1 : $l(e.ax, e.ay, e.bx, e.by, t.x, n, t.y, r);
}
function tu(e) {
	e.ax = e.source.x + e.sourceX, e.ay = e.source.y + e.sourceY[e.source.flip], e.bx = e.target.x + e.targetX, e.by = e.target.y + e.targetY[e.target.flip], e.minX = Math.min(e.ax, e.bx), e.maxX = Math.max(e.ax, e.bx), e.minY = Math.min(e.ay, e.by), e.maxY = Math.max(e.ay, e.by);
}
function Q(e) {
	for (let t of e) tu(t);
}
function nu(e) {
	let t = e.open[e.source.flip * 2 + e.target.flip], n = e.bx - e.ax, r = e.by - e.ay, i = Vl;
	return (t & 1 && n > 0 || t & 2 && n < 0) && (i = Math.min(i, Math.abs(r))), (t & 4 && r > 0 || t & 8 && r < 0) && (i = Math.min(i, Math.abs(n))), i;
}
var ru = (e, t, n, r) => (t ? n : r)[e.role === "primary" ? 0 : e.role === "return" ? 1 : 2], iu = (e, t) => ru(e, t, [
	1.2,
	.7,
	.5
], [
	1,
	.85,
	.7
]), au = (e, t) => ru(e, t, [
	1.2,
	.75,
	.6
], [
	1,
	.8,
	.75
]);
function ou(e, t, n) {
	let r = e.bx - e.ax, i = Math.hypot(r, e.by - e.ay);
	if (e.role === "return") return nu(e) * .6 + i * .15;
	if (e.role === "static") {
		let t = e.auxTouch ? .35 : .05, n = e.auxTouch ? 1 : .3;
		return nu(e) * n + i * t;
	}
	let a = Zl(n, e.source.block.id, e.target.block.id) ? 0 : t ? r <= 0 ? 2200 + -r * 4 : r < 40 ? (40 - r) * 10 : 0 : r < -30 ? 450 + -r * .45 : r < 0 ? 120 : 0;
	return nu(e) * (t ? 2.5 : Hl) + i + Math.max(0, i - 700) + a;
}
function su(e) {
	if (e.role === "return" || e.role === "static" && !e.auxTouch) return 0;
	let t = Math.max(0, Math.abs(e.by - e.ay) - Math.max(0, e.bx - e.ax));
	return e.role === "static" ? t * .25 : t;
}
function cu(e, t, n) {
	return e.maxX < t.minX || t.maxX < e.minX || e.maxY < t.minY || t.maxY < e.minY ? 0 : e.fromIdx !== t.fromIdx && e.fromIdx !== t.toIdx && e.toIdx !== t.fromIdx && e.toIdx !== t.toIdx && nr(e, t) ? Gl * Math.min(iu(e, n), iu(t, n)) : 0;
}
var lu = 260, uu = 12, du = 160, fu = 95;
function pu(e, t) {
	let n = t.x, r = n + t.block.width, i = t.y, a = i + t.block.height;
	if (e.maxX <= n || e.minX >= r || e.maxY <= i || e.minY >= a) return 0;
	let o = e.ay > i && e.ay < a, s = e.by > i && e.by < a, c = e.ax > n && e.ax < r, l = e.bx > n && e.bx < r, u = o || l, d = c || s;
	if (u && d) {
		let t = o && s ? 2 * Math.min(Math.min(e.ay, e.by) - i + uu, a + uu - Math.max(e.ay, e.by)) : 2 * Math.min(Math.min(e.ax, e.bx) - n + uu, r + uu - Math.max(e.ax, e.bx));
		return lu + Math.max(0, t);
	}
	return u || d ? $l(e.ax, e.ay, e.bx, e.by, n, r, i, a) ? du : fu : $l(e.ax, e.ay, e.bx, e.by, n, r, i, a) ? Kl : 0;
}
function mu(e, t, n) {
	let r = 0, i = au(e, n);
	for (let n of t) n !== e.source && n !== e.target && (r += pu(e, n) * i);
	return r;
}
function hu(e, t, n) {
	let r = 0, i = 3.5;
	for (let a of e) if (!Zl(n, a.source.block.id, a.target.block.id)) for (let e of t) {
		if (e === a.source || e === a.target || n?.wrapped && n.rowOfBlock && Zl(n, a.source.block.id, e.block.id) && Zl(n, a.target.block.id, e.block.id)) continue;
		let t = e.x - i, o = e.x + e.block.width + i, s = e.y - i, c = e.y + e.block.height + i;
		if (a.maxX <= t || a.minX >= o || a.maxY <= s || a.minY >= c) continue;
		let l = a.ay > s && a.ay < c || a.bx > t && a.bx < o, u = a.ax > t && a.ax < o || a.by > s && a.by < c;
		l && u && r++;
	}
	return r;
}
function gu(e, t) {
	let n = 0;
	for (let r of e) {
		if (r.role !== "primary" || Zl(t, r.source.block.id, r.target.block.id)) continue;
		let e = r.bx - r.ax, i = r.by - r.ay, a = r.open[r.source.flip * 2 + r.target.flip] ?? 0, o = e > 16 && !!(a & 1) || e < -16 && !!(a & 2), s = i > 36 && !!(a & 4) || i < -36 && !!(a & 8);
		!o && !s && n++;
	}
	return n;
}
function _u(e, t) {
	let n = 0, r = 0;
	for (let i of e) {
		if (Zl(t, i.source.block.id, i.target.block.id)) continue;
		n++;
		let e = i.bx - i.ax;
		e > 0 && e >= Math.abs(i.by - i.ay) && r++;
	}
	return n === 0 ? 1 : r / n;
}
var vu = 0, yu = /* @__PURE__ */ new Float64Array(), bu = /* @__PURE__ */ new Float64Array(), xu = /* @__PURE__ */ new Int32Array(), Su = /* @__PURE__ */ new Uint8Array(), Cu = /* @__PURE__ */ new Float64Array(), wu = /* @__PURE__ */ new Float64Array(), Tu = /* @__PURE__ */ new Float64Array(), Eu = /* @__PURE__ */ new Float64Array();
function Du(e) {
	if (e <= vu) return;
	let t = Math.max(64, e * 2);
	vu = t, yu = new Float64Array(t * 5), bu = new Float64Array(t * 5), xu = new Int32Array(t), Su = new Uint8Array(t), Cu = new Float64Array(t), wu = new Float64Array(t), Tu = new Float64Array(t), Eu = new Float64Array(t);
}
function Ou() {
	return {
		jogs: 0,
		portWindings: 0,
		primaryPortWindings: 0,
		sharedCrossings: 0,
		orthoPrimaryCrossings: 0
	};
}
function ku(e, t, n = !1) {
	let r = e.length;
	if (r === 0) return Ou();
	Du(r);
	let i = yu, a = bu, o = xu, s = Su, c = Cu, l = wu, u = Tu, d = Eu, f = 0, p = 0, m = 0, h = t.length, g = (e, n, r, i, a) => {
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
function Au(e) {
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
var ju = /* @__PURE__ */ new Int32Array(64), Mu = /* @__PURE__ */ new Uint8Array(64);
function Nu(e, t) {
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
function Pu(e, t, n) {
	let { slots: r, placedSlots: i, corridorIdx: a } = t, o = 0;
	for (let s = 0; s < a.length; s++) {
		let c = a[s];
		if (!c) continue;
		let l = r[c.a], u = r[c.b];
		if (!l || !u || n && Zl(t, l.block.id, u.block.id)) continue;
		let d = l.x + l.block.width / 2, f = u.x + u.block.width / 2, p = Math.min(d, f), m = Math.max(d, f), h = Math.min(l.y, u.y), g = Math.max(l.y + l.block.height, u.y + u.block.height);
		for (let r = 0; r < e.length; r++) {
			let a = e[r], s = i[r] ?? -1;
			if (!a || a === l || a === u || s >= 0 && c.allowedSlots[s] === 1 || n && (Zl(t, l.block.id, a.block.id) || Zl(t, u.block.id, a.block.id))) continue;
			let d = a.x + a.block.width / 2;
			d > p && d < m && a.y < g && a.y + a.block.height > h && o++;
		}
	}
	return o;
}
function Fu(e, t) {
	if (!t?.preserveFlow) return 0;
	let { slots: n, stagePairIdx: r, pendantPairIdx: i } = t, a = t.wrapped && t.rowOfBlock !== void 0;
	Nu(e, t);
	let o = 0, s = (e, r) => {
		for (let i = 0; i < e.length; i++) {
			let s = e[i];
			if (!s) continue;
			let c = n[s[0]], l = n[s[1]];
			if (!c || !l || a && Zl(t, c.block.id, l.block.id)) continue;
			let u = r(c, l);
			u > 0 && (o += ql + u * 3);
		}
	};
	return s(r, (e, n) => e.x + e.block.width + t.horizontalClearance - n.x), s(i, (e, t) => e.x - t.x), o + Pu(e, t, a) * Jl;
}
var Iu = 0, Lu = 0;
function Ru(e, t) {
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
	let i = (Wl - n / Math.max(1, r)) / 1, a = t ? .35 : 0, o = t ? Math.max(0, n - r * Yl) * 3.5 : 0;
	Iu = Math.max(n, r * Bl) * 1.2 + o, Lu = Ul * Math.min(1, Math.max(a, i));
}
function zu(e, t, n) {
	let r = n?.preserveFlow ?? !1;
	Ru(t, r);
	let i = Lu, a = Iu + Fu(t, n);
	for (let o = 0; o < e.length; o++) {
		let s = e[o];
		if (s) {
			tu(s), a += ou(s, r, n) + su(s) * i + mu(s, t, r);
			for (let t = 0; t < o; t++) {
				let n = e[t];
				n && (a += cu(s, n, r));
			}
		}
	}
	return a;
}
var Bu = (e, t, n) => e.source === t || e.target === t || e.source === n || e.target === n;
function Vu(e, t, n, r, i, a) {
	let o = a?.preserveFlow ?? !1;
	Ru(t, o);
	let s = Lu, c = Iu + Fu(t, a), l = e.length;
	l > ju.length && (ju = new Int32Array(l * 2), Mu = new Uint8Array(l * 2));
	let u = 0;
	for (let t = 0; t < l; t++) {
		let a = e[t];
		if (Bu(a, n, r)) Mu[t] = 1, ju[u++] = t, i && tu(a);
		else {
			Mu[t] = 0;
			let e = au(a, o);
			c += pu(a, n) * e, r && (c += pu(a, r) * e);
		}
		c += su(a) * s;
	}
	for (let n = 0; n < u; n++) {
		let r = ju[n], i = e[r];
		c += ou(i, o, a) + mu(i, t, o);
		for (let t = 0; t < l; t++) t !== r && (t > r || Mu[t] === 0) && (c += cu(i, e[t], o));
	}
	return c;
}
function Hu(e, t, n, r, i, a, o, s) {
	e.x = t, e.y = n, e.flip = r, i && (i.x = a, i.y = o, i.flip = s);
}
function Uu(e, t, n) {
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i && Bu(i, t, n) && tu(i);
	}
}
function Wu(e, t, n, r, i, a, o, s = 0, c = 0, l = 0, u, d = 60, f = 34) {
	let p = n.x, m = n.y, h = n.flip, g = o ? o.x : 0, _ = o ? o.y : 0, v = o ? o.flip : 0;
	Hu(n, r, i, a, o, s, c, l);
	let y = bs(n, t, d, f) && (!o || bs(o, t, d, f));
	if (Hu(n, p, m, h, o, g, _, v), !y) return NaN;
	let b = Vu(e, t, n, o, !1, u);
	return Hu(n, r, i, a, o, s, c, l), Vu(e, t, n, o, !0, u) - b;
}
function Gu(e, t, n) {
	let r = e.nodes.get(t);
	if (!r) return 0;
	let i = r.x + r.width / 2, a = n ? Os(e, r, t) : r.y, o = a + 50, s = 15;
	for (let [c, l] of e.nodes) {
		if (c === t) continue;
		let u = n ? Os(e, l, c) : l.y;
		if (o > u && o < u + l.height && (l.x > r.x ? s &= -2 : l.x < r.x && (s &= -3)), i > l.x && i < l.x + l.width && (u > a ? s &= -5 : u < a && (s &= -9)), s === 0) break;
	}
	return s;
}
function Ku(e, t) {
	let n = (e, t) => e & 1 & t >> 1 & 1 | e & 2 & t << 1 & 2 | e & 4 & t >> 1 & 4 | e & 8 & t << 1 & 8;
	return [
		n(e[0], t[0]),
		n(e[0], t[1]),
		n(e[1], t[0]),
		n(e[1], t[1])
	];
}
function qu(e, t, n = Kn(e)) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = 0;
	for (let e of t) for (let [t, n] of e.block.nodes) r.set(t, {
		idx: a++,
		p: e,
		x: n.x + n.width / 2,
		y: [n.y + 50, Os(e.block, n, t) + 50],
		free: [Gu(e.block, t, 0), Gu(e.block, t, 1)]
	}), i.set(t, e.block.id);
	let o = [];
	for (let e = 0; e < n.connections.length; e++) {
		let t = n.connections[e], a = r.get(t.from), s = r.get(t.to);
		if (!a || !s || a.p === s.p) continue;
		let c = n.auxiliaryZones.has(a.p.block.id) || n.auxiliaryZones.has(s.p.block.id);
		o.push({
			role: Rn(t, n, i) ? "return" : t.role,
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
			open: Ku(a.free, s.free),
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
function Ju(e, t) {
	if (Math.abs(e.ay - e.by) >= .5 && Math.abs(e.ax - e.bx) >= .5) return !1;
	for (let n of t) if (n !== e.source && n !== e.target) {
		if (eu(e, n)) return !1;
		let t = n.y - (n.block.groups.size === 0 ? n.block.loopRoom : 0), r = n.y + n.block.height;
		if (Math.abs(e.ay - e.by) < .5 && e.maxX > n.x - Xl && e.minX < n.x + n.block.width + Xl && e.ay > t - Xl && e.ay < r + Xl || Math.abs(e.ax - e.bx) < .5 && e.maxY > t - Xl && e.minY < r + Xl && e.ax > n.x - Xl && e.ax < n.x + n.block.width + Xl) return !1;
	} else for (let [t, r] of n.block.nodes) {
		if (t === e.from || t === e.to) continue;
		let i = n.block.nodeLoopRoom.get(t) ?? 0, a = n.x + r.x, o = n.y + (n.flip ? Os(n.block, r, t) : r.y) - i;
		if (e.maxX > a && e.minX < a + r.width && e.maxY > o && e.minY < o + r.height + i) return !1;
	}
	return !0;
}
function Yu(e, t, n, r) {
	let i = 0;
	for (let a of e) (!n || a.source === n || a.target === n || r !== void 0 && (a.source === r || a.target === r)) && Ju(a, t) && i++;
	return i;
}
function Xu(e, t, n, r) {
	let i = ir(e, t);
	return i === 0 ? 0 : r ? i * 180 + or(n.connections, t) * 440 : i * 180;
}
function Zu(e, t) {
	let n = 0;
	for (let r of e) r.role === "primary" && (Zl(t, r.source.block.id, r.target.block.id) || r.bx <= r.ax && n++);
	return n;
}
function Qu(e) {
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
		let a = e[i], o = Math.round(a.x - n + tn.x), s = Math.round(a.y - r + tn.y), { block: c } = a;
		for (let [e, n] of c.nodes) t[e] = {
			x: o + n.x,
			y: s + (a.flip ? Os(c, n, e) : n.y),
			width: n.width,
			height: n.height
		};
	}
	return {
		nodes: t,
		groups: {}
	};
}
function $u(e, t, n, r, i, a = {}) {
	Q(n);
	let o = a.mode ?? "full", s = a.layout ?? (o === "full" ? Ms(t) : Qu(t)), c = o === "intrusion" ? a.preserveFlowOverride ?? !0 : o === "full" ? i.preserveFlow : a.preserveFlowOverride ?? i.preserveFlow, l = zu(n, t, i) + Xu(e, s, r, c), u = 0;
	if (a.entryMask && (o === "flip" || o === "full")) for (let e = 0; e < t.length; e++) a.entryMask[e] === 1 && t[e]?.flip === 1 && (u += 120);
	if (o === "flip") return l + u;
	let d = Au(t), f = d.width / Math.max(1, d.height);
	if (o === "intrusion") return l + (a.intrusions ?? 0) * 4200 + (f < 1.35 ? (1.35 - f) * 1e4 : 0);
	if (o === "staged") return l + (f < 1.2 ? (1.2 - f) * 35e3 : 0) - Yu(n, t) * 120;
	let p = pn([...Object.values(s.nodes), ...Object.values(s.groups)]), m = p.width / Math.max(1, p.height), h = t.length, g = h >= 7 ? 1.28 : 1.08, _ = i.preserveFlow && (f < g || m < 1.08) ? Math.max(g - f, 1.08 - m) * 35e3 : 0, v = a.columnsCount ?? 0, y = a.allFlippable ?? !1, b = a.firstAuxIdx ?? -1, x = a.hasNestedGroups ?? !1, S = v >= 4 ? 2.28 : 2.05, C = v >= 4 ? 2.48 : 1.85, w = Math.max(1.5, m), T = i.preserveFlow && (y || b < 0) ? b >= 0 ? w < S ? (S - w) * 2e4 : 0 : w < C ? (C - w) * 18e3 : 0 : 0, E = 0;
	if (i.preserveFlow && b >= 0 && !x) {
		for (let e of n) if (!Zl(i, e.source.block.id, e.target.block.id)) {
			if (e.role !== "return") {
				let t = Math.hypot(e.bx - e.ax, e.by - e.ay);
				t > 1900 && (E += (t - 1900) * 1.5);
			}
			if (e.role === "primary") for (let n of t) n !== e.source && n !== e.target && eu(e, n) && (E += 120);
		}
	}
	let D = i.preserveFlow ? _u(n, i) : 1, O = i.preserveFlow && h <= 6 && D < .5 ? (.5 - D) * 25e3 : 0, k = i.preserveFlow && h <= 6 && (x || b >= 0) ? ku(n, t) : Ou(), A = i.preserveFlow && b >= 0 && h <= 6 ? or(r.connections, s) * 350 : 0, j = x ? k.orthoPrimaryCrossings * 900 + k.sharedCrossings * 450 + k.jogs * 360 + k.primaryPortWindings * 260 : k.portWindings * 200, M = i.preserveFlow ? hu(n, t, i) * (x ? 2800 : 800) + E + A + (b < 0 ? gu(n, i) * 430 : 0) + O + j : 0, N = 0;
	if (i.preserveFlow) {
		let e = new Map(t.map((e) => [e.block.id, e]));
		for (let [t, n] of i.stagePairs) {
			if (Zl(i, t, n)) continue;
			let r = e.get(t), a = e.get(n);
			r && a && r.x + r.block.width + 60 > a.x && (N += 6e3);
		}
		h >= 7 && (N += Gn(i.corridors, zl(t), i.wrapped ? i.rowOfBlock : void 0) * 4200 + or(r.connections, s) * 420);
	}
	let P = 0;
	if (!i.preserveFlow) {
		let e = t.reduce((e, t) => e + t.block.width * t.block.height, 0) / Math.max(1, d.width * d.height);
		e < .54 && (P = (.54 - e) * 12e3);
	}
	return l + u + M + P + N + _ + T - Yu(n, t) * 120;
}
function ed(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = [], a = [], o = [], s = [];
	e.forEach((e, t) => {
		for (let [n, c] of e.block.nodes) r.set(n, i.length), i.push(t), a.push(c.x + c.width / 2), o.push(c.y + 50), s.push(Os(e.block, c, n) + 50);
	});
	let c = i.length, l = new Int32Array(i), u = new Float64Array(a), d = new Float64Array(o), f = new Float64Array(s), p = new Float64Array(e.length), m = new Float64Array(e.length), h = [], g = [], _ = [];
	for (let [e, i] of t) {
		let t = r.get(e), a = r.get(i);
		t !== void 0 && a !== void 0 && (h.push(t), g.push(a), _.push(+(n.byPair.get(J(e, i))?.role === "primary")));
	}
	let v = h.length, y = new Int32Array(h), b = new Int32Array(g), x = new Uint8Array(_), S = new Float64Array(v), C = new Float64Array(v), w = new Float64Array(v), T = new Float64Array(v), E = new Float64Array(v), D = new Float64Array(v), O = new Float64Array(v), k = new Float64Array(v), A = (e) => {
		let t = Infinity, n = Infinity;
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			i && (i.x < t && (t = i.x), i.y < n && (n = i.y));
		}
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			i && (p[r] = Math.round(i.x - t + tn.x), m[r] = Math.round(i.y - n + tn.y));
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
	let R = new Int32Array(F), z = new Int32Array(I), B = new Uint8Array(L), V = R.length, H = /* @__PURE__ */ new Map();
	for (let t of e) H.set(t.block.id, {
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
				let e = H.get(t.block.id);
				e && (e.x = t.x, e.y = t.y);
			}
			return Gn(t, H, n);
		}
	};
}
function td(e, t, n, r, i) {
	let { totalCross: a, priCross: o } = e.syncAndCountCrossings(t), s = 0, { corridors: c } = r;
	c.length > 0 && (r.wrapped && r.rowOfBlock ? s = e.countIntrusions(t, c, r.rowOfBlock) : (Nu(t, r), s = Pu(t, r, !1)));
	let l = Au(t), u = l.width / Math.max(1, l.height), d = u < 1.28 ? (1.28 - u) * 35e3 : 0;
	return zu(n, t, r) * .45 + a * 420 + s * 4200 + o * 700 + i * 8e3 + d;
}
// src/layout/zoneFinish.ts
var nd = [
	128,
	64,
	32,
	16,
	8,
	4
], rd = 4, id = 8, ad = 140, od = 30, sd = 98, cd = 120;
function ld(e, t, n = 34) {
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
function ud(e, t, n, r, i, a, o, s = 34) {
	return Wu(e, t, n, r, i, n.flip, void 0, 0, 0, 0, a, o, s);
}
function dd(e, t, n, r = 60, i = 34) {
	let a = zu(e, t, n), o = a, s = n?.preserveFlow ?? !1, c = s ? hu(e, t, n) : 0, l = /* @__PURE__ */ new Map(), u = (e, t) => {
		let n = l.get(e);
		n || (n = /* @__PURE__ */ new Set(), l.set(e, n)), n.add(t);
	};
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		u(n.source, n.target), u(n.target, n.source);
	}
	let d = (l, u, d, f) => {
		let p = l.x, m = l.y;
		if (u === p && d === m || Math.abs(u - p) > ad || Math.abs(d - m) > ad) return;
		let h = ud(e, t, l, u, d, n, r, i);
		if (!Number.isNaN(h)) {
			if (a + h <= o + f) {
				let r = s ? hu(e, t, n) : 0;
				if (r <= c) {
					a += h, o = Math.min(o, a), c = r;
					return;
				}
			}
			l.x = p, l.y = m, Uu(e, l, void 0);
		}
	};
	for (let e = 0; e < 3; e++) for (let e = 0; e < t.length; e++) {
		let n = t[e], r = l.get(n);
		for (let i = 0; i < t.length; i++) {
			if (e === i) continue;
			let a = t[i], o = !s || r?.has(a) ? od : 0, c = a.block.height, l = n.block.height;
			d(n, n.x, a.y, o), d(n, n.x, a.y + c - l, o), d(n, n.x, a.y + (c - l) / 2, o), d(n, a.x, n.y, o);
		}
	}
}
function fd(e, t, n, r = 60, i = 34) {
	Q(e);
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
			for (let a of ["x", "y"]) for (let c of nd) for (;;) {
				let l = d[a] - s[a];
				if (Math.abs(l) < c) break;
				let u = s[a], f = u + Math.sign(l) * c, p = ud(e, t, s, a === "x" ? f : s.x, a === "y" ? f : s.y, n, r, i);
				if (Number.isNaN(p)) break;
				if (p < 0) o = !0;
				else {
					s[a] = u, Uu(e, s, void 0);
					break;
				}
			}
		}
		if (!o) break;
	}
}
function pd(e, t, n, r, i) {
	let { across: a, size: o, acrossSize: s, clearance: c, acrossClearance: l } = ld(n, r, i);
	return e[a] >= t[a] + t.block[s] + l || t[a] >= e[a] + e.block[s] + l || e[n] + e.block[o] <= t[n] ? Infinity : e[n] - (t[n] + t.block[o]) - c;
}
function md(e, t, n, r, i, a, o, s, c) {
	let { across: l, acrossSize: u, acrossClearance: d } = ld(i, s, c), f = r.map((e) => ({
		x: e.x,
		y: e.y
	})), p = (e, t) => {
		r.forEach((n, r) => {
			let a = f[r];
			n[i] = a[i] - e, n[l] = a[l] + t;
		});
	}, m = Au(t), h = () => {
		let { width: e, height: n } = Au(t);
		return e <= m.width && n <= m.height;
	}, g = NaN, _ = 0, v = 0, y = () => {
		Number.isNaN(g) && (p(0, 0), g = zu(e, t, o));
	}, b = (a) => {
		if (p(0, a), a !== 0 && !r.every((e) => bs(e, t, s, c))) return;
		let l = Infinity, u;
		for (let e of r) for (let t of n) {
			let n = pd(e, t, i, s, c);
			n < l && (l = n, u = {
				stopped: e,
				stopper: t
			});
		}
		if (u) {
			if (l >= id) {
				y();
				for (let n = l; n >= id; n /= 2) {
					if (p(n, a), a !== 0 && !h()) continue;
					let r = zu(e, t, o);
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
function hd(e, t, n, r, i = 60, a = 34) {
	for (let o = 0; o < rd; o++) {
		let o = !1;
		for (let s of ["x", "y"]) {
			let c = [...t].sort((e, t) => e[s] - t[s]);
			for (let l = 1; l < c.length; l++) md(e, t, c.slice(0, l), c.slice(l), s, n, r, i, a) && (o = !0);
		}
		if (!o) break;
	}
	Q(e);
}
function gd(e, t, n = sd, r = !1) {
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
function _d(e, t) {
	if (e.role !== "primary" || e.ax >= e.bx || (e.targetFree[e.target.flip] ?? 0) & 4) return 0;
	let n = e.sourceY[e.source.flip];
	for (let r of t) if (r.role === "return" && r.from === e.to && r.target === e.source && r.targetY[e.source.flip] > n + 40) return 3;
	return 0;
}
function vd(e, t, n = 120, r, i = 60, a = 34) {
	Q(e);
	for (let o = 0; o < 4; o++) {
		let o = !1;
		for (let s of t) {
			let c = s.x, l = s.y, u = Yu(e, t, s), d = (t, n) => {
				let r = 0;
				for (let i of e) {
					let a = _d(i, e);
					a > 0 && (i.source === t || i.target === t || n !== void 0 && (i.source === n || i.target === n)) && Math.abs(i.by - (i.ay + a)) < .5 && r++;
				}
				return r;
			}, f = d(s), p = hu(e, t, r), m = [];
			for (let t of e) {
				if (t.source !== s && t.target !== s) continue;
				let n = t.source === s ? 1 : -1, r = (t.bx - t.ax) * n, i = _d(t, e), a = (t.by - (t.ay + i)) * n;
				a !== 0 && Math.abs(a) <= cd && m.push({
					x: c,
					y: l + a,
					primaryY: t.role === "primary"
				}), r !== 0 && Math.abs(r) <= cd && m.push({
					x: c + r,
					y: l
				});
			}
			let h, g = (e, t) => e.x < t.x + t.block.width + i && t.x < e.x + e.block.width + i && e.y < t.y + t.block.height + a && t.y < e.y + e.block.height + a, _ = (i, a, o, s) => {
				let c = Math.max(a, a >= 0 ? o : 0);
				c > 0 && i <= c * n && hu(e, t, r) <= p && (!h || c > h.gain || c === h.gain && s.reach < h.reach) && (h = {
					...s,
					gain: c
				});
			};
			for (let n of m) {
				let o = n.x - c, p = n.y - l, m = Math.abs(o) + Math.abs(p), h = ud(e, t, s, n.x, n.y, r, i, a);
				if (!Number.isNaN(h)) _(h, Yu(e, t, s) - u, d(s) - f, {
					x: n.x,
					y: n.y,
					px: 0,
					py: 0,
					reach: m
				}), s.x = c, s.y = l, Uu(e, s, void 0);
				else if (r?.preserveFlow && m <= 36 && !r.auxiliaryZones.has(s.block.id)) {
					s.x = n.x, s.y = n.y;
					let u = t.filter((e) => e !== s && g(s, e));
					s.x = c, s.y = l;
					let f = u[0];
					if (u.length === 1 && f && (r.auxiliaryZones.has(f.block.id) || p > 0 && f.y >= l + s.block.height)) {
						let u = f.x, h = f.y, g = Yu(e, t, s, f), v = d(s, f), y = Wu(e, t, s, n.x, n.y, s.flip, f, u + o, h + p, f.flip, r, i, a);
						Number.isNaN(y) || (_(y, Yu(e, t, s, f) - g, d(s, f) - v, {
							x: n.x,
							y: n.y,
							partner: f,
							px: u + o,
							py: h + p,
							reach: m
						}), s.x = c, s.y = l, f.x = u, f.y = h, Uu(e, s, f));
					}
				}
				if (r?.preserveFlow && n.primaryY && Math.abs(p) > 0 && Math.abs(p) <= 28 && o === 0) {
					let o = (t) => e.some((e) => (e.source === t || e.target === t) && Math.abs(e.ax - e.bx) < .5);
					if (!s.block.flippable || o(s)) continue;
					let u = /* @__PURE__ */ new Set();
					for (let t of e) t.role === "primary" && Math.abs(t.ay - t.by) < .5 && t.source === s && t.target.x > s.x && t.target.block.flippable && !r.auxiliaryZones.has(t.target.block.id) && !o(t.target) && u.add(t.target);
					let d = () => {
						let t = 0;
						for (let n of e) n.role === "primary" && (n.source === s || n.target === s || u.has(n.source) || u.has(n.target)) && Math.abs(n.by - (n.ay + _d(n, e))) < .5 && t++;
						return t;
					};
					for (let o of u) {
						let u = o.x, f = o.y, h = Yu(e, t, s, o), v = d(), y = Wu(e, t, s, n.x, n.y, s.flip, o, u, f + p, o.flip, r, i, a);
						if (!Number.isNaN(y)) _(y, Yu(e, t, s, o) - h, d() - v, {
							x: n.x,
							y: n.y,
							partner: o,
							px: u,
							py: f + p,
							reach: m
						}), s.x = c, s.y = l, o.x = u, o.y = f, Uu(e, s, o);
						else if (p > 0) {
							s.y = n.y, o.y = f + p;
							let c = t.filter((e) => e !== s && e !== o && (g(s, e) || g(o, e)));
							s.y = l, o.y = f;
							let h = c[0];
							if (c.length === 1 && h && h.y >= l + s.block.height) {
								let c = h.y, g = zu(e, t, r), v = Yu(e, t), y = d();
								s.y = n.y, o.y = f + p, h.y = c + p, bs(s, t, i, a) && bs(o, t, i, a) && bs(h, t, i, a) && (Q(e), _(zu(e, t, r) - g, Yu(e, t) - v, d() - y, {
									x: n.x,
									y: n.y,
									partner: o,
									px: u,
									py: f + p,
									third: h,
									ty: c + p,
									reach: m
								})), s.y = l, o.y = f, h.y = c, Q(e);
							}
						}
					}
				}
			}
			h && (s.x = h.x, s.y = h.y, h.partner && (h.partner.x = h.px, h.partner.y = h.py), h.third && h.ty !== void 0 ? (h.third.y = h.ty, Q(e)) : Uu(e, s, h.partner), o = !0);
		}
		if (!o) break;
	}
}
function yd(e, t, n = 420, r, i = 60) {
	Q(e);
	for (let a = 0; a < 2; a++) {
		let a = !1;
		for (let o of t) {
			let s = o.x, c = o.y, l = ku(e, t, !0);
			if (l.jogs === 0) return;
			let u = hu(e, t, r), d;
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
					let f = Math.abs(a.x - s) + Math.abs(a.y - c), p = ud(e, t, o, a.x, a.y, r, i);
					if (Number.isNaN(p)) continue;
					let m = ku(e, t, !0), h = l.jogs - m.jogs;
					h > 0 && m.orthoPrimaryCrossings <= l.orthoPrimaryCrossings && m.sharedCrossings <= l.sharedCrossings && hu(e, t, r) <= u && p <= h * n && (!d || h > d.drop || h === d.drop && f < d.reach) && (d = {
						x: a.x,
						y: a.y,
						drop: h,
						reach: f
					}), o.x = s, o.y = c, Uu(e, o, void 0);
				}
			}
			d && (o.x = d.x, o.y = d.y, Uu(e, o, void 0), a = !0);
		}
		if (!a) break;
	}
}
// src/layout/zoneRefine.ts
function bd(e, t, n) {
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
function xd(e) {
	return {
		...e,
		nodes: new Map([...e.nodes].map(([e, t]) => [e, { ...t }]))
	};
}
function Sd(e) {
	return [...e.entries()].sort((e, t) => e[1].y - t[1].y).map(([e]) => e);
}
function Cd(e) {
	let t;
	for (let n of e.nodes.values()) {
		let e = Math.round(n.y);
		if (t === void 0) t = e;
		else if (e !== t) return !0;
	}
	return !1;
}
function wd(e, t, n) {
	return new Map(e.map((e) => {
		let r = t.get(e.block.id), i = Sd(e.block.nodes), a = r !== void 0 && (i.length !== r.length || i.some((e, t) => e !== r[t])), o = n.get(e.block.id), s = {
			x: e.x,
			y: e.y,
			flip: e.flip
		};
		return a && (s.order = i), o && (s.ranks = o), [e.block.id, s];
	}));
}
function Td(e, t, n, r, i, a) {
	let o = new Set(Lt(e.groups).map((e) => e.id)), s = /* @__PURE__ */ new Map();
	for (let e of n) {
		if (!o.has(e.id) || e.nodes.size < 2 || e.recursive) continue;
		let n = [...e.nodes.keys()], c = new Set(n), l = us(c, t, r, i).forwardEdges, u = sr(n, l), d = Math.max(0, ...u.rank.values());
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
function Ed(e, t, n, r, i, a, o, s, c, l, u, d, f) {
	let p = /* @__PURE__ */ new Map();
	if (f && !f.slackRanks || c.size === 0) return p;
	let m;
	for (let f of n) {
		let h = f.block.id, g = c.get(h);
		if (!g) continue;
		let { nodeIds: _, idSet: v, ranks: y, maxRank: b, colRelXs: x, fwd: S, revTopo: C } = g, w = Ms(n), T = w.groups[h]?.x ?? f.x, E = (e) => (w.nodes[e]?.x ?? 0) + G.width / 2, D = (e) => {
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
					let n = T + (x[t] ?? 0) + G.width / 2, r = t * 2;
					for (let e of d) {
						let t = u.byPair.get(J(i, e))?.role ?? "static", a = t === "primary" ? 1 : t === "return" ? .25 : .1;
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
				let t = qu(e, n, u);
				Q(t), m = $u(e, n, t, u, d, {
					mode: "flip",
					layout: w
				});
			}
			let c = l.get(s);
			c || (c = fs(e, h, t, o, i, r, u), l.set(s, c));
			let p = xd(c);
			for (let t of /* @__PURE__ */ new Set([k, k + O.width - p.width])) if (f.block = p, f.x = t, bs(f, n)) {
				let r = qu(e, n, u);
				Q(r);
				let i = $u(e, n, r, u, d, { mode: "flip" });
				i < m - 1 && (m = i, A = p, j = t, M = o);
			}
			f.block = O, f.x = k;
		}
		if (M) {
			f.block = A, f.x = j, s.set(h, Sd(A.nodes));
			let e = {};
			for (let [t, n] of M) n !== (y.rank.get(t) ?? 0) && (e[t] = n);
			p.set(h, e);
		}
	}
	return p;
}
function Dd(e, t, n, r, i, a, o) {
	if (a.orderSweeps <= 0) return !1;
	let s = Infinity, c = Infinity, l = 0;
	for (let t of e) t.x < s && (s = t.x), t.y < c && (c = t.y), l += t.block.nodes.size;
	if (l < 2 || i.length === 0) return !1;
	let u = a.verticalSwapPasses > 0 || a.coupledSwapPasses > 0, d = /* @__PURE__ */ new Map(), f = new Float64Array(l), p = new Float64Array(l), m = new Float64Array(e.length);
	e.forEach((e, t) => {
		let n = Math.round(e.x - s + tn.x), r = Math.round(e.y - c + tn.y);
		m[t] = r;
		for (let [t, i] of e.block.nodes) {
			let a = d.size;
			d.set(t, a), f[a] = n + i.x + i.width / 2, p[a] = r + (e.flip ? Os(e.block, i, t) : i.y) + 50;
		}
	});
	let h = i.length, g = new Int32Array(h), _ = new Int32Array(h), v = new Uint8Array(h), y = new Uint8Array(h), x = new Float64Array(h), S = new Float64Array(h), C = new Float64Array(h), w = new Float64Array(h), T = new Float64Array(h), E = new Float64Array(h), D = new Float64Array(h), O = new Float64Array(h), k = Array.from({ length: l }, () => []), A = 0;
	for (let [e, t] of i) {
		let r = d.get(e), i = d.get(t);
		if (r === void 0 || i === void 0) continue;
		let a = A++;
		g[a] = r, _[a] = i, v[a] = +(n.get(e) === n.get(t));
		let s = o.byPair.get(J(e, t))?.role ?? "static";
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
				for (let [e, n, r, i] of t) n.y = i, p[r] = h + (c.flip ? Os(c.block, n, e) : i) + 50;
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
							let t = Math.min(v, Math.max(_, a)), l = Math.abs((f[r] ?? 0) - s), u = n.get(i) === c.block.id ? 2.5 : 1, d = o.byPair.get(J(e, i))?.role ?? "static", p = u * (d === "primary" ? 1 : d === "return" ? .35 : .2) / Math.max(160, l * .8);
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
function Od(e, t, n) {
	let r = n ?? e.entryMask, i = e.flippability ?? "flippable", a = e.rowFilter ?? "multi-row", o = e.fallback ?? "score-greedy", s = e.targets ?? e.placed, c = (e) => i === "flippable" ? e.block.flippable : !e.block.flippable, l = (e) => a === "multi-row" ? Cd(e.block) : a !== "multi-node" || e.block.nodes.size >= 2, u = s.filter((e) => c(e) && l(e)), d = (t) => {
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
	}, m = () => $u(e.doc, e.placed, e.links, e.flow, e.flowCtx, p), h = Math.min(t, 20);
	if (i === "flippable" && h > 0 && f.length > 0 && f.length <= h) {
		let t = 0;
		f.forEach((e, n) => {
			e[0]?.flip === 1 && (t |= 1 << n);
		}), Q(e.links);
		let n = t, r = m(), i = r, a = 1 << f.length;
		for (let o = 0; o < a; o++) {
			if (o === t) continue;
			f.forEach((e, t) => {
				let n = o >> t & 1;
				for (let t of e) t.flip = n;
			}), Q(e.links);
			let a = m();
			a < r && a < i - 1 && (r = a, n = o);
		}
		return f.forEach((e, t) => {
			let r = n >> t & 1;
			for (let t of e) t.flip = r;
		}), Q(e.links), n !== t;
	}
	if (o === "none") return !1;
	let g = d(e.fallbackTargets ? e.fallbackTargets.filter(c) : u);
	if (g.length === 0) return !1;
	Q(e.links);
	let _ = m(), v = !1;
	for (let t of g) {
		let n = t.map((e) => e.flip), r = +(n[0] === 0);
		for (let e of t) e.flip = r;
		let i = () => t.length === 1 && t[0] ? Uu(e.links, t[0], void 0) : Q(e.links);
		i();
		let a = m();
		a < _ - 1 ? (_ = a, v = !0) : (t.forEach((e, t) => {
			e.flip = n[t] ?? 0;
		}), i());
	}
	return v;
}
function kd(e, t) {
	let n = Infinity, r = -Infinity;
	for (let i of e) t.has(i.block.id) || (n = Math.min(n, i.y), r = Math.max(r, i.y + i.block.height));
	return Number.isFinite(n) ? [n, r] : null;
}
function Ad(e, t) {
	let n = /* @__PURE__ */ new Map();
	if (!t.preserveFlow || t.auxiliaryZones.size === 0) return n;
	let r = kd(e, t.auxiliaryZones);
	if (!r) return n;
	let [i, a] = r;
	for (let r of e) t.auxiliaryZones.has(r.block.id) && (r.y + r.block.height <= i + 1e-6 ? n.set(r.block.id, "above") : r.y >= a - 1e-6 && n.set(r.block.id, "below"));
	return n;
}
function jd(e, t, n) {
	if (n.size === 0) return !0;
	let r = kd(e, t.auxiliaryZones);
	if (!r) return !0;
	let [i, a] = r;
	for (let t of e) {
		let e = n.get(t.block.id);
		if (e === "above" && t.y + t.block.height > i - 58 || e === "below" && t.y < a + 58) return !1;
	}
	return !0;
}
function Md(e, t, n, r, i, a, o = 60, s = !1) {
	if (a.polishPasses <= 0 || a.polishSteps.length === 0 || e.length === 0) return !1;
	let c = s ? Ad(e, i) : /* @__PURE__ */ new Map(), l = () => jd(e, i, c);
	Q(t);
	let u = ed(e, n, r), d = Zu(t, i), f = td(u, e, t, i, d), p = !1;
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
				if (a.x = s + r, a.y = c + p, !bs(a, e, o) || !l()) continue;
				Uu(t, a, void 0);
				let n = Zu(t, i);
				if (n > d) continue;
				let h = td(u, e, t, i, n);
				h < f - 1 && (!m || h < m.obj) && (m = {
					x: a.x,
					y: a.y,
					obj: h,
					backPri: n
				});
			}
			m ? (a.x = m.x, a.y = m.y, f = m.obj, d = m.backPri, Uu(t, a, void 0), r = !0, p = !0) : (a.x = s, a.y = c, Uu(t, a, void 0));
		}
		if (!r) break;
	}
	return p;
}
// src/layout/nestedZone.ts
var Nd = (e, t) => e < t ? -1 : +(e > t), Pd = 2, Fd = .75, Id = 36;
function Ld(e) {
	let t = Lt(e.groups);
	if (t.length !== 1 || !t[0]) return !1;
	let n = t[0].id, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
	for (let t of e.groups) t.parentId !== void 0 && (r.set(t.parentId, (r.get(t.parentId) ?? 0) + 1), t.parentId === n && i.add(t.id));
	if (i.size === 0 || !e.groups.some((e) => e.parentId !== void 0 && i.has(e.parentId))) return !1;
	for (let e of r.values()) if (e >= 2) return !0;
	return !1;
}
function Rd(e, t) {
	let n = It(e.groups), r = /* @__PURE__ */ new Map();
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
function zd(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = n.egressReturnPairs ?? /* @__PURE__ */ new Set();
	for (let o of t) {
		let t = e.groups.filter((e) => e.parentId === o.id), s = e.nodes.filter((e) => e.parentId === o.id);
		if (t.length === 0 && s.length < 2) continue;
		let c = Rd(e, o.id), l = [...t.map((e) => e.id), ...s.map((e) => e.id)], u = new Map(l.map((e) => [e, 0]));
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
			r && i && (e.role === "primary" ? (r[1]++, i[0]++) : e.role === "static" && (a.has(J(e.from, e.to)) ? (r[5]++, i[4]++) : (r[3]++, i[2]++)));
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
var Bd = (e) => e.groups.size === 0 ? e.loopRoom : 0, Vd = (e, t, n = !0) => e.reduce((e, t) => e + t.height + (n ? Bd(t) : 0), 0) + Math.max(0, e.length - 1) * t, Hd = (e, t) => Math.abs(e.nodes.size - t.nodes.size) <= Math.max(1, Math.floor(Math.min(e.nodes.size, t.nodes.size) / 2));
function Ud(e, t, n, r, i, a, o, s, c, l, u, d, f = !1) {
	let { groupsFlipped: p, reflectConst: m } = ls(e, u, d, a, c, l);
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
function Wd(e, t) {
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
function Gd(e, t) {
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
		})).filter((e) => e.r !== void 0).sort((e, t) => e.r.x - t.r.x || Nd(e.id, t.id));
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
			let r = Rd(e, n.block.id), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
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
function Kd(e, t) {
	let { width: n, height: r } = G, i = t.get(e) ?? 0;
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
function qd(e) {
	return pn(e.map((e) => {
		let t = Bd(e.block);
		return {
			x: e.x,
			y: e.y - t,
			width: e.block.width,
			height: e.block.height + t
		};
	}));
}
function Jd(e, t, n) {
	let r = e.groups.find((e) => e.id === t), i = r?.label ?? "", a = !!r?.icon;
	if (n.length === 0) return ds(t, i, a);
	let o = qd(n), s = n.map((e) => ({
		p: e,
		rx: Math.round(e.x - o.x),
		ry: Math.round(e.y - o.y)
	})), c = 0, l = 0, u = 0;
	for (let { p: e, rx: t, ry: n } of s) u = Math.min(u, n - Bd(e.block)), c = Math.max(c, t + e.block.width), l = Math.max(l, n + e.block.height);
	let d = l - u, f = c + 32, p = Math.max(f, on(i, a)), m = 16 + Math.round((p - f) / 2), h = sn(i, p, a) + 16, g = h + d + 16, _ = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map([[t, {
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
			y: a + (e.flip ? Os(r, n, t) : n.y)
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
	return Ud(t, p, g, h, d, 0, y, !1, _, v, e.nodes.filter((e) => _.has(e.id)).map(b), e.groups.filter((e) => e.id !== t && v.has(e.id)).map(b), !0);
}
function Yd(e, t, n, r, i, a, o, s) {
	let c = e.length;
	if (t < 1 || c < 2) return;
	let l = e.map((e) => Math.max(0, ...e.map((e) => e.width))), u = e.map((e) => Vd(e, r.rowGap)), d = e.map((e) => e.some((e) => e.groups.size > 0)), f = l.reduce((e, t) => e + t, 0) + (c - 1) * r.stageGap, p = Math.max(1, ...u), m = f * p, h = f / p;
	if (f < 800 || h < 1.8) return;
	let g = Math.max(r.auxGap, Id), _ = [];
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
function Xd(e, t, n, r, i, a, o, s, c, l = Pd) {
	if (t.length === 0) return [];
	if (t.length === 1 && t[0]) return [{
		block: t[0],
		x: 0,
		y: Bd(t[0]),
		flip: 0
	}];
	let u = (e) => {
		for (let t of r.connections) {
			let r = n.get(t.from), i = n.get(t.to);
			r && i && r !== i && e(t, r, i);
		}
	}, d = (t) => e.groups.filter((e) => e.parentId === t).length, f = /* @__PURE__ */ new Set(), p = new Map(t.map((e) => [e.id, 0])), m = new Map(t.map((e) => [e.id, 0])), h = new Map(t.map((e) => [e.id, !1])), g = i.egressReturnPairs ?? /* @__PURE__ */ new Set();
	u((e, t, n) => {
		f.add(t), f.add(n), e.role === "primary" ? (p.set(t, (p.get(t) ?? 0) + 1), m.set(n, (m.get(n) ?? 0) + 1)) : e.role === "static" && g.has(J(e.from, e.to)) && h.set(n, !0);
	});
	let _ = new Map(t.map((e) => [e.id, 0])), v = new Map(t.map((e) => [e.id, 0])), y = new Map(t.map((e) => [e.id, 0])), x = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Map(), C = (e, t, n) => {
		let r = e.get(t);
		(r === void 0 || n < r) && e.set(t, n);
	};
	for (let e of i.connections) {
		let t = n.get(e.from), r = n.get(e.to), a = i.pairFirstStep.get(J(e.from, e.to)) ?? 0;
		e.role === "primary" && (t !== void 0 && C(S, t, a), r !== void 0 && C(S, r, a)), t !== void 0 != (r !== void 0) && (r !== void 0 && (_.set(r, (_.get(r) ?? 0) + 1), e.role === "primary" && (y.set(r, (y.get(r) ?? 0) + 1), C(x, r, a))), t !== void 0 && v.set(t, (v.get(t) ?? 0) + 1));
	}
	let w = /* @__PURE__ */ new Map(), T = 0;
	for (let t of e.groups) w.set(t.id, T++);
	for (let t of e.nodes) w.set(t.id, T++);
	let E = [], D = [], O = [];
	for (let e of t) f.has(e.id) ? E.push(e) : (_.get(e.id) ?? 0) + (v.get(e.id) ?? 0) > 0 ? D.push(e) : O.push(e);
	let k = [...E, ...D];
	if (E.length === 0) {
		let e = [...k.length > 0 ? k : O].sort((e, t) => {
			let n = (v.get(e.id) ?? 0) - (_.get(e.id) ?? 0), r = (v.get(t.id) ?? 0) - (_.get(t.id) ?? 0);
			return o && n !== r ? n - r : Nd(e.id, t.id);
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
				let e = Bd(r);
				t.push({
					block: r,
					x: 0,
					y: n + e,
					flip: 0
				}), n += e + r.height + c.rowGap;
			}
		}
		return k.length === 0 ? t : [...t, ...gs(O, t, c)];
	}
	if (D.length > 0) {
		let e = E.filter((e) => !r.auxiliaryZones.has(e.id)).map((e) => r.zoneStage.get(e.id) ?? 0), t = e.length > 0 ? Math.max(...e) : 0;
		for (let e of D) {
			let n = _.get(e.id) ?? 0, i = v.get(e.id) ?? 0;
			r.zoneStage.set(e.id, i > 0 && n === 0 ? t : 0);
		}
	}
	let { auxiliary: A, columns: j } = _s(k, r), M = new Map(a);
	if (s >= 1 && j.length >= 2) {
		let e = /* @__PURE__ */ new Map();
		j.forEach((t, n) => {
			for (let r of t) e.set(r.id, n);
		});
		let t = new Map(k.map((e) => [e.id, e])), i = /* @__PURE__ */ new Map();
		for (let n = 1; n < j.length; n++) {
			let r = j[n];
			if (r) for (let a of r) {
				if (a.groups.size > 0 || (p.get(a.id) ?? 0) > 0) continue;
				let r = x.get(a.id);
				if (r === void 0 || (y.get(a.id) ?? 0) === 0) continue;
				let o = Infinity, s = -1, c = !1, l = !1;
				if (u((i, u, d) => {
					if (i.role !== "primary" || d !== a.id) return;
					let f = e.get(u), p = t.get(u);
					if (f !== void 0 && p) {
						if (p.groups.size >= 1 && p.nodes.size >= 2) {
							let e = S.get(u) ?? Infinity;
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
			for (let e = j.length - 1; e >= 0; e--) {
				let n = j[e];
				if (n) for (let e = n.length - 1; e >= 0; e--) {
					let r = n[e], a = r ? i.get(r.id) : void 0;
					r && a && (n.splice(e, 1), t.push({
						block: r,
						targetCol: a.targetCol
					}));
				}
			}
			for (let { block: e, targetCol: n } of t) {
				let t = j[n];
				if (!t) continue;
				t.push(e);
				let i = t.some((t) => t.id !== e.id) ? r.zoneStage.get(t[0]?.id ?? "") ?? n : n;
				r.zoneStage.set(e.id, i);
			}
			for (let e = j.length - 1; e >= 0; e--) j[e]?.length === 0 && j.splice(e, 1);
			let a = /* @__PURE__ */ new Set();
			for (let [t, { minRefCol: n }] of i) for (let [i, o] of e) o >= n && i !== t && (r.primaryZonePairs.delete(Vt(i, t)), a.add(`${i}\0${t}`));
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
	if (s >= 1 && j.length >= 2) {
		let t = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
		u((e, n, r) => {
			let c = J(n, r), l = `${n}\0${r}`;
			a.add(l), e.role === "primary" ? (C(t, l, i.pairFirstStep.get(J(e.from, e.to)) ?? 0), e.direction === "bidirectional" && s.add(c)) : e.role === "static" && o.add(c);
		});
		let c = Math.max(0, ...M.values()) + 1, l = (e, t) => {
			let n = M.get(e) ?? c++;
			M.set(e, n), M.set(t, n);
		};
		if (A.length > 0) for (let e = A.length - 1; e >= 0; e--) {
			let n = A[e];
			if (!n || n.groups.size < 1 || n.nodes.size < 2) continue;
			let i = d(n.id), c = !1;
			for (let u = 1; u < j.length && !c; u++) {
				let f = j[u];
				if (f) for (let p of f) {
					if (p.groups.size < 1 || p.nodes.size < 2 || d(p.id) !== i || !Hd(p, n)) continue;
					let m = J(p.id, n.id);
					if (!o.has(m) && !s.has(m)) continue;
					let h;
					for (let e of j.slice(0, u)) {
						let r = e.find((e) => t.has(`${e.id}\0${p.id}`) && a.has(`${e.id}\0${n.id}`));
						if (r) {
							h = r.id;
							break;
						}
					}
					if (h !== void 0) {
						f.push(n), A.splice(e, 1), r.auxiliaryZones.delete(n.id), r.zoneStage.set(n.id, r.zoneStage.get(p.id) ?? u), r.primaryZonePairs.add(Vt(h, n.id)), p.nodes.size === n.nodes.size && l(p.id, n.id), c = !0;
						break;
					}
				}
			}
		}
		let f = /* @__PURE__ */ new Map(), p = (t) => {
			let n = f.get(t);
			return n || (n = Rd(e, t), f.set(t, n)), n;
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
		for (let e = 0; e < j.length; e++) {
			let n = j[e];
			if (n && n.length !== 0) {
				for (let i of [...n]) if (!(i.groups.size < 1 || i.nodes.size < 2)) for (let a = e + 1; a < j.length; a++) {
					let c = j[a];
					if (c) {
						for (let a = c.length - 1; a >= 0; a--) {
							let u = c[a];
							if (!u || u.groups.size < 1 || u.nodes.size < 2 || !Hd(i, u)) continue;
							let f = J(i.id, u.id);
							if (!o.has(f) && !s.has(f)) continue;
							let p = d(i.id) === d(u.id);
							(p && j.slice(0, e).some((e) => e.some((e) => {
								let n = t.get(`${e.id}\0${i.id}`);
								return n !== void 0 && n === t.get(`${e.id}\0${u.id}`);
							})) || m(i, u)) && (n.push(u), c.splice(a, 1), r.zoneStage.set(u.id, r.zoneStage.get(i.id) ?? e), p && i.nodes.size === u.nodes.size && l(i.id, u.id));
						}
						c.length === 0 && (j.splice(a, 1), a--);
					}
				}
			}
		}
	}
	if (s >= 1 && j.length >= 2) {
		let e = j[0], t = j[1], n = e?.length === 1 ? e[0] : void 0, i = t?.length === 1 ? t[0] : void 0, a = n ? S.get(n.id) : void 0, o = i ? x.get(i.id) : void 0;
		t && n && i && n.groups.size >= 1 && i.groups.size >= 1 && n.width >= 500 && i.width >= 500 && i.height <= n.height * 2.5 && a !== void 0 && o !== void 0 && a > o && (t.push(n), j.splice(0, 1), r.zoneStage.set(n.id, r.zoneStage.get(i.id) ?? 0));
	}
	let N = (e) => [e.reduce((e, t) => e + Math.max(0, ...t.map((e) => e.width)), 0) + (e.length - 1) * c.stageGap, Math.max(1, ...e.map((e) => Vd(e, c.rowGap, !1)))];
	if (s >= 1 && j.length >= 2) {
		let e = j[j.length - 1], t = e?.length === 1 ? e[0] : void 0;
		if (t && t.groups.size >= 1 && t.nodes.size >= 2 && (p.get(t.id) ?? 0) === 0 && (_.get(t.id) ?? 0) === 0 && (v.get(t.id) ?? 0) === 0 && j.slice(0, -1).some((e) => e.some((e) => (v.get(e.id) ?? 0) > 0))) {
			let [e, n] = N(j);
			e >= 1e3 && e / n >= 2.4 && (j.pop(), A.push(t), r.auxiliaryZones.add(t.id));
		}
	}
	if (s >= 1 && j.length >= 3) {
		let e = j[0], t = j[1], i = j[j.length - 1], a = i?.length === 1 ? i[0] : void 0;
		if (e && t && a && a.groups.size >= 1 && a.width >= 500 && (_.get(a.id) ?? 0) + (v.get(a.id) ?? 0) > 0) {
			let i = new Set(e.map((e) => e.id));
			if (r.connections.some((e) => e.role === "primary" && i.has(n.get(e.from) ?? "") && n.get(e.to) === a.id)) {
				let [e, n] = N(j), i = Math.max(a.width, ...t.map((e) => e.width)), o = t.reduce((e, t) => e + t.height, 0) + a.height + t.length * c.rowGap, s = j.slice(0, -1).reduce((e, t, n) => e + (n === 1 ? i : Math.max(0, ...t.map((e) => e.width))), 0) + (j.length - 2) * c.stageGap, l = Math.max(n, o);
				if (e >= 2200 && e / n >= 2.8 && s / Math.max(1, l) >= 1.4) {
					j.pop(), t.push(a);
					let e = r.zoneStage.get(t[0]?.id ?? "") ?? 1;
					r.zoneStage.set(a.id, e);
					for (let e of j.slice(2)) for (let t of e) r.primaryZonePairs.delete(Vt(t.id, a.id));
				}
			}
		}
	}
	if (s >= 1) for (let t of j) Gd(e, t);
	let P = /* @__PURE__ */ new Map(), F = [], I = j.map((e) => [...e]), L = /* @__PURE__ */ new Map();
	I.forEach((e, t) => {
		for (let n of e) {
			L.set(n.id, t);
			let e = {
				block: n,
				x: 0,
				y: 0,
				flip: 0
			};
			P.set(n.id, e), F.push(e);
		}
	});
	let R = (e) => {
		let t = (p.get(e) ?? 0) + (m.get(e) ?? 0) > 0;
		return !t && h.get(e) ? 0 : t ? 2 : 1;
	}, z = (e, t) => (S.get(e.id) ?? Infinity) - (S.get(t.id) ?? Infinity) || (w.get(e.id) ?? 0) - (w.get(t.id) ?? 0) || Nd(e.id, t.id), B = /* @__PURE__ */ new Set();
	s >= 1 && u((e, t, n) => {
		(e.role === "static" || e.direction === "bidirectional") && B.add(J(t, n));
	});
	let V = (e, t) => {
		if (s < 1 || e.groups.size < 1 || t.groups.size < 1 || e.nodes.size < 2 || t.nodes.size < 2) return !1;
		let n = M.get(e.id);
		return n !== void 0 && n === M.get(t.id) || Hd(e, t) && Math.abs(d(e.id) - d(t.id)) <= 1 && B.has(J(e.id, t.id));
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
					a && V(i, a) && (t.add(n), r.push(n));
				}
			}
			if (r.length < 2) continue;
			r.sort((e, t) => e - t);
			let i = r.map((t) => e[t]).sort((e, t) => (w.get(e.id) ?? 0) - (w.get(t.id) ?? 0) || Nd(e.id, t.id));
			r.forEach((t, n) => {
				e[t] = i[n];
			});
		}
	};
	for (let e of I) e.length < 2 || (e.sort((e, t) => R(e.id) - R(t.id) || (p.get(e.id) ?? 0) - (p.get(t.id) ?? 0) || z(e, t)), H(e));
	let ee = r.hasAnimate, U = c.horizontalClearance, te = c.verticalClearance, ne = (e, t, n, r) => {
		let i = e.map((e) => Vd(e, c.rowGap)), a = Math.max(0, ...i), o = 0;
		return e.forEach((e, s) => {
			let l = Math.max(0, ...e.map((e) => e.width)), u = t + (a - (i[s] ?? 0)) / 2;
			for (let t of e) {
				n && r !== void 0 && n.set(t.id, r);
				let e = Bd(t), i = P.get(t.id);
				i && (i.x = o + (l - t.width) / 2, i.y = u + e), u += e + t.height + c.rowGap;
			}
			o += l + c.stageGap;
		}), a;
	}, re = (t, n, i, a, o, s) => {
		let c = qu(e, t, r);
		return Q(c), Od({
			doc: e,
			placed: t,
			links: c,
			flow: r,
			flowCtx: n,
			...s === void 0 ? {} : { preserveFlowOverride: s },
			rowFilter: i,
			fallback: "score-greedy",
			...o === void 0 ? {} : { fallbackTargets: o },
			symmetryGroups: M
		}, a), c;
	}, W = () => {
		let e = A.map((e) => ({
			block: e,
			x: 0,
			y: 0,
			flip: 0
		}));
		return {
			auxPlaced: e,
			orderedAux: Ds(e, F, n, r, {
				auxMode: "bands",
				cols: I,
				sideMode: "stationY",
				clampMaxSource: !0,
				decayStatic: !0,
				spacing: c
			})
		};
	}, ie = Yd(I, s, l, c, r, n, _, y);
	if (ie) {
		let e = ie.rows;
		if (e.every((e) => e.length === 1 && e[0]?.length === 1 && (e[0][0]?.groups.size ?? 0) > 0)) {
			let t = e.map((e) => e[0]?.[0]?.width ?? 0), n = Math.max(...t), r = Math.min(...t);
			if (n - r > 0 && n - r <= 80) for (let t of e) {
				let e = t[0]?.[0];
				if (e && t[0]) {
					let r = Wd(e, n);
					t[0][0] = r;
					let i = P.get(e.id);
					i && (i.block = r);
				}
			}
		}
		let t = Math.max(c.auxGap, Id), i = /* @__PURE__ */ new Map(), a = 0;
		e.forEach((e, n) => {
			a += ne(e, a, i, n) + t;
		});
		let o = Ql(r, n, ee, !0, i, U);
		F.length >= 2 && re(F, o, "any", 5);
		let s = [...F];
		if (A.length > 0) {
			let { auxPlaced: e, orderedAux: t } = W();
			s.push(...e), re(s, o, "multi-node", 0, t, !0);
		}
		return [...s, ...gs(O, s, c)];
	}
	let ae = () => {
		ne(I, 0);
	};
	ae();
	let oe = /* @__PURE__ */ new Map();
	u((e, t, n) => {
		if (r.auxiliaryZones.has(t) || r.auxiliaryZones.has(n)) return;
		let i = e.role === "primary" ? 3 : e.role === "return" ? .6 : .08;
		b(oe, t, {
			id: n,
			otherNode: e.to,
			w: i
		}), b(oe, n, {
			id: t,
			otherNode: e.from,
			w: i
		});
	});
	let se = (e, t) => {
		let n = e.block.nodes.get(t);
		return e.y + (n ? n.y + 50 : e.block.height / 2);
	};
	for (let e = 0; e < 4; e++) {
		let t = e % 2 == 0 ? I.map((e, t) => t) : I.map((e, t) => I.length - 1 - t);
		for (let e of t) {
			let t = I[e];
			!t || t.length < 2 || (t.sort((t, n) => {
				let r = (t) => {
					let n = 0, r = 0;
					for (let { id: i, otherNode: a, w: o } of oe.get(t) ?? []) {
						if (L.get(i) === e) continue;
						let t = P.get(i);
						t && (r += se(t, a) * o, n += o);
					}
					return n > 0 ? r / n : Infinity;
				}, i = r(t.id), a = r(n.id);
				return Math.abs(i - a) > 1e-6 ? i - a : R(t.id) - R(n.id) || z(t, n);
			}), H(t), ae());
		}
	}
	let ce = Ql(r, n, ee, !1, void 0, U);
	if (F.length >= 2) {
		let e = re(F, ce, "any", 5);
		hd(e, F, !1, ce, U, te), fd(e, F, ce, U, te), hd(e, F, !1, ce, U, te), vd(e, F, 200, ce, U, te);
	}
	let le = [...F];
	if (A.length > 0) {
		let { auxPlaced: e, orderedAux: t } = W();
		if (s >= 1 && I.length >= 2 && F.length >= 2) {
			let t = c.auxGap, n = e.reduce((e, t) => e + t.block.width, 0) + Math.max(0, e.length - 1) * c.horizontalClearance, r = Math.max(0, ...e.map((e) => e.block.height)), i = Math.min(...F.map((e) => e.y)), a = Math.max(...F.map((e) => e.y + e.block.height)), o = a - i, s = I.map((e) => {
				let t = e.map((e) => P.get(e.id)).filter((e) => e !== void 0), n = Math.min(...t.map((e) => e.x)), r = Math.max(...t.map((e) => e.x + e.block.width)), i = Math.min(...t.map((e) => e.y)), a = Math.max(...t.map((e) => e.y + e.block.height));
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
			for (let e of [0, I.length - 1]) {
				let l = s[e];
				if (!l || l.h + t + r > o + 24) continue;
				let u = e === 0 ? s[1] : void 0, h = e === I.length - 1 ? s[e - 1] : void 0, g = Math.round(l.minX + (l.w - n) / 2);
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
						let n = P.get(e);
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
		le.push(...e), re(le, ce, "multi-node", 0, t, !0);
	}
	return [...le, ...gs(O, le, c)];
}
function Zd(e) {
	let t = It(e.groups), n = new Map(e.groups.map((e) => [e.id, 0]));
	for (let r of e.nodes) {
		let e = r.parentId;
		for (; e !== void 0;) n.set(e, (n.get(e) ?? 0) + 1), e = t.get(e);
	}
	return n;
}
function Qd(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = 0;
	for (let e of t) {
		if (r.has(e.id)) continue;
		let t = n.get(e.id) ?? 0, a = Math.max(1, i.get(e.id) ?? 0);
		o.set(t, (o.get(t) ?? 0) + a), s += a;
	}
	if (o.size <= 1 || s <= 0) return e;
	if (r.has(a)) return Math.max(Fd, e / o.size);
	let c = n.get(a) ?? 0, l = o.get(c) ?? 1;
	return Math.max(Fd, Math.min(e, l / s * e));
}
function $d(e, t, n, r, i = !1, a = 0, o) {
	let s = o ? `${Math.round(o.targetAspect * 1e4)}\0${o.parentScopeFlow.zoneStage.get(t) ?? -1}\0${+!!o.parentScopeFlow.auxiliaryZones.has(t)}` : "";
	return Qo(e, t, `${t}\0${+!!i}\0${a}\0${r.connections.length}\0${s}`, () => {
		let s = e.groups.filter((e) => e.parentId === t), c = e.nodes.filter((e) => e.parentId === t);
		if (s.length === 0) {
			if (i && c.length >= 4) {
				let n = new Set(c.map((e) => e.id));
				if (!r.connections.some((e) => e.from !== e.to && n.has(e.from) && n.has(e.to))) {
					let r = e.groups.find((e) => e.id === t), i = r?.label ?? "", a = !!r?.icon, o = ln({ steps: e.steps.map((e) => ({
						...e,
						animations: e.animations.filter((e) => n.has(e.from) && n.has(e.to)),
						statics: e.statics.filter((e) => n.has(e.from) && n.has(e.to))
					})) }), s = Math.max(0, ...o.values()), l = Math.min(4, Math.ceil(c.length / 2)), u = Math.ceil(c.length / l), d = l * G.width + Math.max(0, l - 1) * 36, f = u * G.height + Math.max(0, u - 1) * (14 + s), p = d + 32, m = Math.max(p, on(i, a)), h = 16 + Math.round((m - p) / 2), g = sn(i, m, a) + 16 + s, _ = g + f + 16, v = /* @__PURE__ */ new Map();
					c.forEach((e, t) => {
						let n = Math.floor(t / l), r = t % l;
						v.set(e.id, {
							x: h + r * (G.width + 36),
							y: g + n * (G.height + 14 + s),
							width: G.width,
							height: G.height
						});
					});
					let y = /* @__PURE__ */ new Map([[t, {
						x: 0,
						y: 0,
						width: m,
						height: _
					}]]), b = c.map(({ parentId: e, ...t }) => t);
					return Ud(t, m, _, g, f, s, o, s === 0, v, y, b, []);
				}
			}
			let a = o?.parentOwners ?? ss(e), s = o ? {
				...r,
				zoneStage: o.parentScopeFlow.zoneStage,
				auxiliaryZones: o.parentScopeFlow.auxiliaryZones
			} : r, l = Zo(e), u = new Map(a);
			for (let e of c) u.set(e.id, t);
			return fs(e, t, n, void 0, l, u, s);
		}
		if (s.length === 1 && c.length === 0 && s[0]) return Jd(e, t, [{
			block: $d(e, s[0].id, n, r, i, a + 1, o),
			x: 0,
			y: 0,
			flip: 0
		}]);
		let l = Rd(e, t), u = Yn(new Set(s.map((e) => e.id)), [...s.map((e) => e.id), ...c.map((e) => e.id)].sort(Nd), l, r), d = zd(e, s, r, u), f = Xo(e), p = Zd(e), m = o?.targetAspect ?? Qd(Pd, Lt(e.groups), r.zoneStage, r.auxiliaryZones, p, t), h = [...s.map((t) => $d(e, t.id, n, r, u.auxiliaryZones.has(t.id), a + 1, {
			parentOwners: l,
			parentScopeFlow: u,
			targetAspect: Qd(m, s, u.zoneStage, u.auxiliaryZones, p, t.id)
		})), ...c.map((e) => Kd(e.id, f))];
		if (ka()) {
			let n = Fo(e, h, t, ls), r = Math.max(0, ...d.values()) + 1;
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
		return Jd(e, t, Xd(e, h.map((e) => {
			let t = d.get(e.id);
			if (t === void 0) return e;
			let n = g.get(t) ?? e.width;
			return n - (_.get(t) ?? e.width) <= 80 ? Wd(e, n) : e;
		}), l, u, r, d, i, a + 1, Go, m));
	});
}
function ef(e, t) {
	let n = Lt(e.groups)[0];
	if (!n) return t(e);
	let r = Kn(e), i = ss(e), a = ln(e);
	return Ms(Xd(e, [$d(e, n.id, t, r, !1, 0), ...e.nodes.filter((e) => e.parentId === void 0).map((e) => Kd(e.id, a))], i, r, r, /* @__PURE__ */ new Map(), !1, 0, Wo));
}
// src/layout/zonePlace.ts
var tf = 80, nf = 44, rf = 58;
function af(e) {
	return e.map((e) => ({
		x: e.x,
		y: e.y,
		flip: e.flip
	}));
}
function of(e, t) {
	e.forEach((e, n) => {
		let r = t[n];
		r && (e.x = r.x, e.y = r.y, e.flip = r.flip);
	});
}
function sf(e, t) {
	return e.map((e, n) => {
		let r = t[n] ?? {
			x: e.x,
			y: e.y,
			flip: e.flip
		};
		return {
			block: xd(e.block),
			x: r.x,
			y: r.y,
			flip: r.flip
		};
	});
}
var cf = (e, t) => e < t ? -1 : +(e > t);
function lf(e, t, n = $d) {
	let r = is(e), i = Gt(r), a = Kn(r, i), { blocks: o, owners: s } = ps(r, t, void 0, a, n), { connected: c } = hs(o, a, s), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
	for (let e of a.connections) {
		let t = s.get(e.from) ?? e.from, n = s.get(e.to) ?? e.to, r = a.pairFirstStep.get(J(e.from, e.to)) ?? 0;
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
		return e.nodes.size === t.nodes.size ? f === p ? cf(e.id, t.id) : p - f : t.nodes.size - e.nodes.size;
	}), p = new Set(f.flatMap((e) => [...e.nodes.keys()])), m = Rt(r.groups), h = vs(f, a), g = ws(f, a, s), _ = Ql(a, s, h, g.wrapped, g.wrapped ? g.rowOfBlock : void 0), v = g.rows.flat(), y = g.auxiliary, x = Ts(r, f, s, a), S = f.reduce((e, t) => e + t.nodes.size, 0), C = bd(f.length, S, h), w = /* @__PURE__ */ new Map();
	for (let e of i) e.from !== e.to && (b(w, e.from, e.to), b(w, e.to, e.from));
	let T = new Map(f.map((e) => [e.id, Sd(e.nodes)])), E = Qn(r).filter(([e, t]) => p.has(e) && p.has(t)), D = C.slackRanks ? Td(r, i, f, a, s, w) : /* @__PURE__ */ new Map();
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
		nodeParent: It(r.nodes),
		owners: s,
		zoneOf: m,
		adj: w,
		docLinks: E,
		baseOrders: T,
		slackMeta: D,
		blockCache: /* @__PURE__ */ new Map()
	};
}
function uf(e) {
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
			let p = n.pairFirstStep.get(J(s.from, s.to)) ?? 0, m = d ? (n.hasAnimate ? .04 : .3) / (1 + .5 * p) : s.role === "primary" ? 2 / (1 + .08 * p) : s.role === "return" ? .8 / (1 + .08 * p) : (n.hasAnimate ? .04 : .3) / (1 + .5 * p);
			a += f * m, o += m;
		}
		return o > 0 ? a / o : t;
	}, o = [];
	for (let e of t) {
		if (e.length <= 2) {
			o.push([...e]);
			continue;
		}
		let t = [...e].sort((e, t) => a(e.id) - a(t.id) || cf(e.id, t.id)), n = Math.ceil(t.length / 2);
		o.push(t.slice(0, n), t.slice(n));
	}
	return o;
}
function df(e, t) {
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
function ff(e, t, n, r, i, a) {
	let o = af(e);
	a();
	let s = !i || df(e, i), c = jd(e, n, r);
	s && c || (of(e, o), Q(t));
}
function pf(e, t, n) {
	let r = new Set(n.map((e) => e.id));
	for (let n of e.connections) {
		if (n.role !== "primary") continue;
		let i = t.get(n.from) ?? n.from, a = t.get(n.to) ?? n.to;
		if (r.has(i) && !r.has(a) && (e.pairFirstStep.get(J(n.from, n.to)) ?? 0) > 1) return !0;
	}
	return !1;
}
function mf(e, t, n = "bands") {
	let { connDoc: r, connected: i, auxiliary: a, start: o, flow: s, flowCtx: c, owners: l } = e, u = /* @__PURE__ */ new Map(), d = i.map((e) => {
		let t = o.get(e.id) ?? {
			x: 0,
			y: 0
		}, n = {
			block: xd(e),
			x: t.x,
			y: t.y,
			flip: 0
		};
		return u.set(e.id, n), n;
	}), f = d.filter((e) => !s.auxiliaryZones.has(e.block.id)), p = /* @__PURE__ */ new Map();
	for (let e of s.connections) {
		let t = l.get(e.from), n = l.get(e.to);
		if (!t || !n || t === n) continue;
		let r = s.pairFirstStep.get(J(e.from, e.to)) ?? 0, i = e.role === "primary" ? 3 / (1 + .08 * r) : e.role === "return" ? .6 / (1 + .08 * r) : (s.hasAnimate ? .06 : .3) / (1 + .35 * r);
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
			let t = r.map((e) => e.reduce((e, t) => e + t.height, 0) + Math.max(0, e.length - 1) * nf), i = Math.max(0, ...t), a = 0;
			r.forEach((e, r) => {
				let o = Math.max(0, ...e.map((e) => e.width)), s = n + (i - (t[r] ?? 0)) / 2;
				for (let t of e) {
					let e = u.get(t.id);
					e && (e.x = a + (o - t.width) / 2, e.y = s), s += t.height + nf;
				}
				a += o + tf;
			}), e.grid.wrapped && (n += i + rf);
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
		return n.sort((e, t) => v.get(e.id) - v.get(t.id) || cf(e.id, t.id)), n.some((e, t) => e.id !== i[t]) ? (_(), !0) : !1;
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
		let t = qu(r, f, s);
		if (Q(t), Od({
			doc: r,
			placed: f,
			links: t,
			flow: s,
			flowCtx: c,
			rowFilter: "any",
			fallback: "score-greedy"
		}, 0), e.grid.wrapped) {
			let n = e.grid.rowOfBlock;
			ff(f, t, c, /* @__PURE__ */ new Map(), n, () => {
				hd(t, f, !1, c, 60);
			});
		} else hd(t, f, !1, c, 60), dd(t, f, c), fd(t, f, c), hd(t, f, !1, c, 60), vd(t, f, 300, c);
	}
	if (a.length > 0) {
		let t = Ds(a.map((e) => u.get(e.id)).filter((e) => e !== void 0), f, l, s, {
			auxMode: n,
			cols: x,
			rowFracOf: S,
			sideMode: "stationY",
			clampMaxSource: !0,
			decayStatic: !0
		}), i = qu(r, d, s);
		if (Q(i), e.preserveFlow && !e.grid.wrapped) {
			let e = /* @__PURE__ */ new Map();
			for (let t of i) if (t.role === "primary" && !Rn({
				from: t.from,
				to: t.to,
				role: t.role
			}, s, l)) {
				let n = e.get(t.source);
				n || (n = [], e.set(t.source, n)), n.push(t);
			}
			let t = af(d), n = Zu(i, c), r = [];
			for (let e of i) if (!(e.role !== "primary" || !s.auxiliaryZones.has(e.source.block.id) || s.auxiliaryZones.has(e.target.block.id) || Rn({
				from: e.from,
				to: e.to,
				role: e.role
			}, s, l)) && e.ax >= e.bx - 24) {
				for (e.target.x += Math.ceil(e.ax + 24 - e.bx); !bs(e.target, d, 60);) e.target.x += 60;
				Q(i), r.push(e.target);
			}
			if (r.length > 0) {
				let a = 0, o = d.length * i.length + 16;
				for (let t = 0; t < r.length && a < o; t++) {
					let n = r[t];
					if (n) {
						for (let t of e.get(n) ?? []) if (t.ax >= t.bx - 24) {
							for (a++, t.target.x += Math.ceil(t.ax + 24 - t.bx); !bs(t.target, d, 60);) t.target.x += 60;
							Q(i), r.push(t.target);
						}
					}
				}
				(a >= o || Zu(i, c) > n) && (of(d, t), Q(i));
			}
		}
		Od({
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
function hf(e, t, n, r, i) {
	if (!i.preserveFlow || i.corridors.length === 0) return;
	let a = i.wrapped ? i.rowOfBlock : void 0, o = () => Gn(i.corridors, zl(t), a), s = o();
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
				Q(n);
				let S = Zu(n, i), C = $u(e, t, n, r, i, {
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
					if (l.x = a.x, l.y = a.y, !bs(l, t) || (Q(n), Zu(n, i) > S)) continue;
					let c = o();
					if (c >= s) continue;
					let u = $u(e, t, n, r, i, {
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
				E ? (l.x = E.x, l.y = E.y, s = E.intCount, Q(n), c = !0) : (l.x = g, l.y = x, Q(n));
			}
		}
		if (!c) break;
	}
}
function gf(e, t, n = $d) {
	let r = lf(e, t, n);
	if (r.connected.length === 0) return /* @__PURE__ */ new Map();
	let { connDoc: i, connected: a, flow: o, flowCtx: s, hasNestedGroups: c, refineBudget: l, nodeParent: u, owners: d, zoneOf: f, adj: p, docLinks: m, baseOrders: h, slackMeta: g, blockCache: _ } = r, v = new Uint8Array(a.length);
	s.preserveFlow && r.grid.rows[0]?.[0]?.length === 1 && a.forEach((e, t) => {
		e.flippable && Cd(e) && !o.auxiliaryZones.has(e.id) && (o.zoneStage.get(e.id) ?? 0) === 0 && (v[t] = 1);
	});
	let y = !r.grid.wrapped && r.auxiliary.length > 0 && pf(o, d, r.auxiliary), b = [], x = mf(r, r.grid.rows, "bands"), S = af(x);
	b.push({
		poses: S,
		auxMode: "bands"
	});
	let C = (e, t) => e.some((e, n) => Math.abs(e.x - (t[n]?.x ?? 0)) > 1 || Math.abs(e.y - (t[n]?.y ?? 0)) > 1 || e.flip !== (t[n]?.flip ?? 0));
	if (y) {
		let e = af(mf(r, r.grid.rows, "right-top"));
		C(e, S) && b.push({
			poses: e,
			auxMode: "right-top"
		});
	}
	if (!r.grid.wrapped && r.grid.rows[0]?.some((e) => e.length >= 3)) {
		let e = Au(x);
		if (e.width / Math.max(1, e.height) < 1.35) {
			let e = uf(r), t = af(mf(r, [e], "bands"));
			if (b.push({
				poses: t,
				auxMode: "bands"
			}), y) {
				let n = af(mf(r, [e], "right-top"));
				C(n, t) && b.push({
					poses: n,
					auxMode: "right-top"
				});
			}
		}
	}
	let w = r.grid.wrapped || r.auxiliary.length > 0 ? [{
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
	}], T = a.every((e) => e.flippable), E = r.auxiliary.length > 0 ? 0 : -1, D = Infinity, O = /* @__PURE__ */ new Map();
	for (let { poses: e, auxMode: n } of b) for (let { aside: a, breathe: y } of w) {
		let b = sf(x, e), S = new Map(h), C = qu(i, b, o);
		Q(C);
		let w = n === "bands" ? Ad(b, s) : /* @__PURE__ */ new Map(), k = r.grid.wrapped ? r.grid.rowOfBlock : void 0, A = /* @__PURE__ */ new Map(), j = (e, t, n) => Od({
			doc: i,
			placed: b,
			links: C,
			flow: o,
			flowCtx: s,
			fallback: "score-greedy",
			...e
		}, t, n), M = () => {
			Dd(b, u, d, p, m, l, o) && (C = qu(i, b, o), Q(C));
		};
		if (r.grid.wrapped) ff(b, C, s, w, k, () => {
			hd(C, b, !1, s, 60);
		}), j({}, l.flipBitmaskCap, v), M(), ff(b, C, s, w, k, () => {
			vd(C, b, 120, s, 60);
		});
		else {
			if (ff(b, C, s, w, void 0, () => {
				hd(C, b, a, s, 60), dd(C, b, s, 60), fd(C, b, s, 60), hd(C, b, a, s, 60);
			}), A = Ed(i, t, b, d, f, u, p, S, g, _, o, s, l), A.size > 0 && (C = qu(i, b, o), Q(C), ff(b, C, s, w, void 0, () => {
				fd(C, b, s, 60);
			})), s.preserveFlow && s.corridors.length > 0 && ff(b, C, s, w, void 0, () => {
				hf(i, b, C, o, s);
			}), j({ preserveFlowOverride: !0 }, l.flipBitmaskCap, v) && r.auxiliary.length > 0 && n === "bands") {
				let e = b.filter((e) => !o.auxiliaryZones.has(e.block.id));
				Ds(b.filter((e) => o.auxiliaryZones.has(e.block.id)), e, d, o, {
					auxMode: "bands",
					cols: r.grid.rows.flat(),
					sideMode: "stationY",
					clampMaxSource: !0,
					decayStatic: !0
				}), w.clear();
				for (let [e, t] of Ad(b, s)) w.set(e, t);
				Q(C);
			}
			!c && l.slackRanks && j({ flippability: "unflippable" }, 0), M(), Md(b, C, m, o, s, l, 60, n === "bands"), M(), y && (gd(b, s), Q(C)), ff(b, C, s, w, void 0, () => {
				vd(C, b, 120, s, 60);
			});
		}
		let N = (e) => {
			let t = pn([...Object.values(e.nodes), ...Object.values(e.groups)]);
			return t.width / Math.max(1, t.height);
		}, P = Ms(b), F = N(P), I = $u(i, b, C, o, s, {
			mode: "full",
			layout: P,
			columnsCount: r.columns.length,
			hasNestedGroups: c,
			allFlippable: T,
			firstAuxIdx: E,
			entryMask: v
		});
		if (I < D) {
			let e = af(b);
			if (ff(b, C, s, w, k, () => {
				vd(C, b, 300, s, 60);
			}), !r.grid.wrapped && (c && ff(b, C, s, w, void 0, () => {
				yd(C, b, 900, s, 60);
			}), y && E < 0 ? (gd(b, s), Q(C)) : !y && s.preserveFlow && E < 0 && !c && F > 1.5 && (gd(b, s, 86, !0), Q(C)), s.preserveFlow)) {
				let t = N(Ms(b));
				(t < 1.08 && F >= 1.08 || y && E < 0 && t < 1.78 && F >= 1.78) && (of(b, e), Q(C));
			}
			D = I, O = wd(b, S, A);
		}
	}
	return O;
}
// src/layout/index.ts
var _f;
function vf(e) {
	return JSON.stringify([
		rs(e),
		e.nodes.map((e) => [
			e.id,
			e.label,
			e.icon,
			e.sub ?? ""
		]),
		e.groups.map((e) => [
			e.id,
			e.label,
			e.icon ?? ""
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
function yf(e) {
	let t = Yt(), n = t && e.groups.length > 1 ? vf(e) : void 0;
	if (n !== void 0 && _f?.key === n && _f.evaluator === t) return _f.layout;
	let r = /* @__PURE__ */ new Map(), i = t ? (n, i) => {
		if (n !== e) return t(n, i);
		let a = Lo(i), o = r.get(a);
		if (o) return o;
		let s = t(n, i);
		return r.set(a, s), s;
	} : void 0, a = (t) => {
		if (!es(e)) {
			let t, n = Js(e, (e) => {
				let n = Pc(e, Ld(e) ? ef(e, Ys) : Ys(e));
				return t ??= n, n;
			});
			return {
				placed: t ?? n,
				straightened: n,
				headFinal: ho(e, Ln(e, n))
			};
		}
		let n = Pc(e, $o(e, () => {
			let n = t ? Df(as(e), $d) : xf(e, $d);
			return n ? js(e, n, Ys, $d) : Ys(e);
		})), r = Bs(e, n);
		return {
			placed: n,
			straightened: r,
			headFinal: ho(e, Ln(e, r))
		};
	}, o = a(!1), s;
	if (!i || e.groups.length <= 1) s = Rl(e, ho(e, o.headFinal, !0));
	else {
		let t = (e, t) => ho(e, Ln(e, Bs(e, t))), n = (t, n, r) => Rl(e, Fc(e, Po(e, jo(e, Do(e, t, n), n, r), n), n)), r = ho(e, Fl(e, o.placed, o.straightened, o.headFinal, t, i), !0);
		if (Io(e, r)) {
			let o = Ro(e), [c, l] = Aa(() => {
				let r = a(!0), i = Rl(e, Fc(e, Po(e, jo(e, r.headFinal, o, !0), o), o)), s = ho(e, Fl(e, r.placed, r.straightened, r.headFinal, t, o), !0);
				return [i, n(s, o, !0)];
			}), u = n(r, o, !1);
			s = zo(e, Rl(e, r), [
				c,
				l,
				u
			], i, o);
		} else s = n(r, i, !1);
	}
	return n !== void 0 && t && (_f = {
		key: n,
		evaluator: t,
		layout: s
	}), s;
}
function bf(e) {
	return es(e);
}
function xf(e, t = $d) {
	if (!es(e)) return;
	let n = Tf(e);
	return n && Ef(n.key, Df(n.doc, t)), wf?.placement;
}
function Sf(e, t, n, r, i, a) {
	let o = sr(e, t), s = new Set(e), c = (e) => r?.[e] ?? o.rank.get(e) ?? 0, l = new Set(o.back.map((e) => J(e.from, e.to))), u = new Set(o.back.map((e) => `${e.from}\0${e.to}`)), d = new Map(e.map((e) => [e, []])), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Set();
	for (let [e, n] of t) {
		if (e === n || !s.has(e) || !s.has(n)) continue;
		let t = J(e, n);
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
		let t = J(e.from, e.to);
		if (b.has(t) || p.has(t)) continue;
		let [n, r] = f.get(t) ?? [e.from, e.to], i = Hn(d, r, n);
		if (i) b.add(t), x.add(`${n}\0${r}`), y.push({
			from: n,
			to: r,
			loop: i,
			root: g(r)
		});
		else if ((e.role !== "static" || f.has(t)) && c(n) >= c(r)) {
			let e = a ? Hn(v(), r, n) : void 0;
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
		let r = Hn(d, t, e);
		r && r.length >= 2 && (x.add(n), y.push({
			from: e,
			to: t,
			loop: r,
			root: g(t)
		}));
	}
	return y;
}
function Cf(e) {
	let t = e.nodes.map((e) => e.id), n = Gt(e), r = [];
	for (let t of e.steps) {
		for (let e of t.animations) e.direction === "forward" && e.from !== e.to && r.push([e.from, e.to]);
		for (let e of t.statics) e.direction === "forward" && e.from !== e.to && r.push([e.from, e.to]);
	}
	if (!es(e)) {
		let i = Kn(e, n);
		return Sf(t, i.forwardEdges, i.connections, void 0, r);
	}
	let i = xf(e), a = ss(e), o = is(e), s = o === e ? null : new Set(Lt(o.groups).map((e) => e.id)), c = Kn(e, n), l = o === e ? c : Kn(o);
	return Lt(e.groups).flatMap((e) => {
		let o = t.filter((t) => a.get(t) === e.id), u = new Set(o), d = n.filter((e) => u.has(e.from) && u.has(e.to)), f = s === null || s.has(e.id) ? l : c, p = us(u, d, f, a), m = r.filter(([e, t]) => u.has(e) && u.has(t));
		return Sf(o, p.forwardEdges, p.connections, i?.get(e.id)?.ranks, m, f.forwardEdges);
	});
}
var wf;
function Tf(e) {
	if (!es(e)) return;
	let t = rs(e);
	if (wf?.key === t) return;
	let n = as(e);
	return {
		key: t,
		doc: n,
		links: cs(n)
	};
}
function Ef(e, t) {
	(t === void 0 || e === "" || wf?.key !== e) && (_f = void 0), wf = {
		key: e,
		placement: t
	};
}
function Df(e, t = $d) {
	return es(e) ? gf(e, Ys, t) : void 0;
}
// src/scene/geometry.ts
var Of = (e) => "points" in e, kf = 82, Af = 16, jf = 84, Mf = 18;
function Nf(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = jf + t * Mf, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(kf), o = i(Af), s = Pf(e, n, a, 1), c = Pf(e, n, o, 1);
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
function Pf(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var Ff = 9, If = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function Lf(e, t, n) {
	let r = If(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function Rf(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var zf = 32;
function Bf(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= zf; e++) {
		let n = Rf(i, t, e / zf);
		i.length += If(a, n), r.push(i.length), a = n;
	}
	return i;
}
function Vf(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? Yf((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / zf;
		}
	}
	return 0;
}
var Hf = /* @__PURE__ */ new WeakMap();
function Uf(e) {
	let t = Hf.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: If(i, t)
			});
			break;
		}
		let s = Math.min(Ff, If(o, t) / 2, If(t, a) / 2), c = Lf(t, o, s), l = Lf(t, a, s);
		r.push({
			from: i,
			to: c,
			length: If(i, c)
		}), r.push(Bf(c, t, l)), i = l;
	}
	return Hf.set(e, r), r;
}
function Wf(e) {
	return Of(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function Gf(e) {
	if (!Of(e)) return {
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
function Kf(e, t) {
	return Of(e) ? qf(e, t) : Jf(e, t);
}
function qf(e, t) {
	let n = Uf(e), r = Yf(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? Rf(e, e.via, Vf(e, r)) : Lf(e.from, e.to, r);
		r -= e.length;
	}
	return Gf(e).end;
}
function Jf(e, t) {
	let n = Yf(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function Yf(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function Xf(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function Zf(e, t, n) {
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
var Qf = 8, $f = 12, ep = 12, tp = 5, np = 7, rp = 2.5, ip = 1.25, ap = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
}), op = (e, t) => ({
	x: e.xs[t % e.W],
	y: e.ys[t / e.W | 0]
}), sp = (e, t) => `${Math.abs(e - t) === 1 ? "h" : "v"}${Math.min(e, t)}`;
function cp(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= np ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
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
function lp(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = ap(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - Qf, !1], [e.area.x + e.area.width + Qf, !1]), e.labelArea && i.push([e.labelArea.x - $f, !1], [e.labelArea.x + e.labelArea.width + $f, !1]), a.push([e.badge.y, !1], [e.area.y - Qf, !1], [e.area.y + e.area.height + Qf, !1]);
	});
	for (let e of t) for (let t of [-12, ep]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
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
		xs: cp(i),
		ys: cp(a)
	};
}
function up(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = ap(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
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
		let a = ap(t), o = ap(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function dp(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function fp(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
function pp(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, dp(a, t.x) - 1);
	for (let f = Math.max(0, dp(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = i?.ys.has(p) ?? !1;
		for (let h = d; h < s; h++) {
			let d = a[h];
			if (d >= l) break;
			let g = f * s + h;
			!m && h < s - 1 && p > t.y && p < u && a[h + 1] > t.x && d < l && fp(e.level, g, n, r?.ys.has(p) ?? !1), !(i?.xs.has(d) ?? !1) && f < c - 1 && d > t.x && d < l && o[f + 1] > t.y && p < u && fp(e.upright, g, n, r?.xs.has(d) ?? !1);
		}
	}
}
function mp(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = (e, t, n) => t > e.x && t < e.x + e.width && n > e.y && n < e.y + e.height, s = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let c of s) {
		let s = t[c].rect, l = Math.max(0, dp(n, s.x) - 1);
		for (let t = Math.max(0, dp(r, s.y) - 1); t < a; t++) {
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
function hp(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, dp(n, o.x) - 1);
		for (let s = dp(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function gp(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, dp(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, dp(t, p - tp - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + tp) break;
				if (!(Math.abs(a - p) >= tp)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
var _p = (e) => ({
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
}), vp = { current: void 0 };
function yp(e, t, n, r) {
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
function bp(e) {
	return {
		level: _p(e),
		upright: _p(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function xp(e, t) {
	if (!t) return bp(e);
	let n = vp.current, r = !0, i = 0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			prevSize: e,
			...bp(t)
		}, vp.current = n, r = !1;
	} else i = n.prevSize, n.prevSize = e;
	let a = n.vertexUse.subarray(0, e), o = n.vertexDirs.subarray(0, e), s = n.vertexStraightH.subarray(0, e), c = n.vertexStraightV.subarray(0, e);
	return r && (a.fill(0), o.fill(0), s.fill(0), c.fill(0), i > 0 && n.vertexRoutes.fill(void 0, 0, i)), {
		level: yp(n.level, e, r, i),
		upright: yp(n.upright, e, r, i),
		vertexUse: a,
		vertexDirs: o,
		vertexStraightH: s,
		vertexStraightV: c,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function Sp(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 7 && (t[n] = 1);
	return t;
}
function Cp(e, t, n, r, i = !1) {
	let a = up(e, r, n), { xs: o, ys: s } = lp(e, t, n, a), c = o.length * s.length, l = Sp(s), u = Sp(o), d = xp(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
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
		e.groupBorder || (pp(g, e.area, t, g.ports[t]), e.labelArea && pp(g, e.labelArea, t, g.ports[t]));
	});
	let _ = {
		xs: new Set(e.filter((e) => !e.groupBorder).map((e) => ap(e).x)),
		ys: new Set(e.filter((e) => !e.groupBorder).map((e) => ap(e).y))
	};
	for (let e of n) pp(g, e, -2), pp(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	mp(g, t), hp(g, e), gp(g, t);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * ip : r;
			S[n] = i, C[n] = x[n] === 1 ? i * rp : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * rp : t;
		}
	}
	return g;
}
var wp = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, Tp = (e, t, n) => e << 4 | t << 2 | n, Ep = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Dp(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = Ep(r, n) - Ep(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(Ep(a, u) - Ep(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function Op(e, t, n, r, i, a, o) {
	let s = r;
	return Dp(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + wp(n[s - 1], n[s], i) : -1));
}
function kp(e, t, n, r, i, a, o) {
	let s = (t) => {
		o > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
	};
	o > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), s(t);
	let c = n ? t / r | 0 : t % r, l = n ? r : 1, u = n ? i : a;
	c > 0 && u[c - 1] === 1 && s(t - l), u[c] === 1 && s(t + l);
}
function Ap(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c, nearRow: l, nearCol: u } = e;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (kp(h, g, m, r, l, u, 1), n >= 0) {
			let e = h.routes[g];
			if (e ? e.push(n) : h.routes[g] = [n], d > 0) {
				let e = wp(t[d - 1], f, r), l = wp(f, p, r), u = Tp(n, e, l), m = c[f];
				if (m ? m.push(u) : c[f] = [u], i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (e + 2 & 3) | 1 << l, e === l) {
					let t = e & 1 ? s : o;
					t[f] = Math.min(255, t[f] + 1);
				}
			}
		}
	}
}
function jp(e, t, n) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c, nearRow: l, nearCol: u } = e;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p), _ = h.routes[g];
		if (_) {
			let e = _.indexOf(n);
			e !== -1 && _.splice(e, 1), _.length === 0 && (h.routes[g] = void 0);
		}
		if (kp(h, g, m, r, l, u, -1), d > 0) {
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
var Mp = [
	40,
	52,
	115
], Np = new Int32Array([
	0,
	0,
	0,
	0,
	Mp[0],
	Mp[1],
	Mp[2],
	Mp[2],
	Mp[0] + Mp[1],
	Mp[1] + Mp[2],
	Mp[2] * 2,
	Mp[2] * 2
]), Pp = 4, Fp = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], Ip = 6, Lp = 160, Rp = .25, zp = 30, Bp = 40, Vp = 55, Hp = 18, Up = 180, Wp = 2, Gp = [
	1,
	0,
	-1,
	0
], Kp = [
	0,
	1,
	0,
	-1
], qp = 0, Jp = 1, Yp = 2, Xp = 3, Zp = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) Zp[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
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
	h: 0,
	levelDoor: /* @__PURE__ */ new Uint8Array(),
	hDistY: /* @__PURE__ */ new Float64Array()
}, Qp = {
	cost: /* @__PURE__ */ new Float64Array(32768),
	state: /* @__PURE__ */ new Int32Array(32768)
};
function $p(e, t, n, r, i) {
	e > $.states && ($.states = e, $.best = new Float64Array(e), $.cameFrom = new Int32Array(e), $.stamp = new Uint16Array(e)), t > $.size && ($.size = t, $.straightCrossVal = new Float32Array(t * 2), $.straightCrossRun = new Uint32Array(t * 2), $.friendCrowdRun0 = new Uint32Array(t), $.friendCrowdRun1 = new Uint32Array(t), $.friendVertexRun = new Uint32Array(t), $.crowd0 = new Float64Array(t), $.crowd1 = new Float64Array(t), $.crowdRun0 = new Uint32Array(t), $.crowdRun1 = new Uint32Array(t), $.goalRun = new Uint32Array(t), $.goalCost = new Float64Array(t * 4)), n > $.zones && ($.zones = n, $.homeRun = new Uint32Array(n)), r > $.w && ($.w = r, $.uprightDoor = new Uint8Array(r), $.hDistX = new Float64Array(r)), i > $.h && ($.h = i, $.levelDoor = new Uint8Array(i), $.hDistY = new Float64Array(i));
}
function em() {
	return $.run >= 32760 && ($.stamp.fill(0), $.straightCrossRun.fill(0), $.friendCrowdRun0.fill(0), $.friendCrowdRun1.fill(0), $.friendVertexRun.fill(0), $.crowdRun0.fill(0), $.crowdRun1.fill(0), $.goalRun.fill(0), $.homeRun.fill(0), $.run = 0), ++$.run;
}
function tm(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
var nm = class {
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
	#p = 0;
	#m;
	#h;
	#g;
	#_;
	#v;
	#y;
	#b;
	#x;
	#S;
	#C;
	#w;
	#T;
	#E;
	#D;
	#O;
	#k;
	#A;
	#j = 0;
	#M = -1;
	#N = 0;
	#P = -1;
	#F = .5;
	#I = 0;
	#L = -1;
	#R = 0;
	#z = -1;
	#B = 0;
	#V = -1;
	#H = 0;
	#U = -1;
	lastOptimalCost = Infinity;
	constructor(e, t, n = [], r) {
		let i = e.W * e.H, a = i * 16, o = r ?? 0;
		if (r === void 0) for (let t of [e.level, e.upright]) {
			let e = t.zone;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				n >= o && (o = n + 1);
			}
		}
		$p(a, i, o, e.W, e.H), this.#e = e, this.#t = t, this.#n = n, this.#r = $.best, this.#i = $.cameFrom, this.#a = $.stamp, this.#o = $.straightCrossVal, this.#s = $.straightCrossRun, this.#c = $.friendCrowdRun0, this.#l = $.friendCrowdRun1, this.#u = $.friendVertexRun;
		let s = Array.from({ length: t.length }, () => []);
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			s[t[0]]?.push(e), t[1] !== t[0] && s[t[1]]?.push(e);
		}
		this.#d = s, this.#f = Array(n.length), this.#m = new Uint8Array(n.length), this.#w = e.nearRow, this.#T = e.nearCol, this.#E = new Uint8Array(t.length * 4), this.#D = new Uint8Array(t.length * 4), this.#O = new Uint8Array(t.length * 4), this.#k = Array(t.length * 2), this.#A = new Float64Array(t.length * 2).fill(-1), this.#h = [$.crowd0, $.crowd1], this.#g = [$.crowdRun0, $.crowdRun1], this.#_ = $.goalRun, this.#v = $.goalCost, this.#y = $.homeRun, this.#b = $.levelDoor, this.#x = $.uprightDoor, this.#S = $.hDistX, this.#C = $.hDistY;
	}
	#W(e, t, n, r) {
		if (r >= 0 && (this.#f[r] = n > 0 ? t : void 0), t.length < 2) return;
		let i = this.#e.W, a = e.from * 4 + wp(t[0], t[1], i), o = e.to * 4 + (wp(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
			let r = e[t] ?? 0;
			e[t] = n > 0 ? Math.min(255, r + 1) : r > 0 ? r - 1 : 0;
		};
		s(this.#E, a), s(this.#O, a), s(this.#E, o), s(this.#D, o);
	}
	recordPorts(e, t, n = -1) {
		this.#W(e, t, 1, n);
	}
	removePorts(e, t, n = -1) {
		this.#W(e, t, -1, n);
	}
	#G(e, t) {
		let n = e * 4, r = this.#E, i = t ? this.#O : this.#D, a = 0;
		for (let e = 0; e < 4; e++) {
			let t = r[n + e], o = Math.min(t, 7), s = t >= 3 && i[n + e] > 0 ? 8 : 0;
			a = a << 4 | o | s;
		}
		return a;
	}
	#K(e, t) {
		let n = e * 2 + +!!t, r = this.#G(e, t), i = this.#k[n];
		if (i && this.#A[n] === r) return i;
		let { ports: a, xIndex: o, yIndex: s, xs: c, ys: l, W: u, H: d, level: f, upright: p } = this.#e, m = this.#t[e], h;
		if (m.groupBorder) {
			let n = m.groupBorder, r = n.x + n.width, i = n.y + n.height, a = n.x + n.width / 2, g = n.y + n.height / 2;
			h = /* @__PURE__ */ new Map();
			let _ = (n, r, i, a) => {
				let o = n + Gp[i], s = r + Kp[i];
				if (o < 0 || s < 0 || o >= u || s >= d) return;
				let c = !(i & 1), l = c ? f : p, m = c ? r * u + Math.min(n, o) : Math.min(r, s) * u + n;
				if (l.block[m] === -2) return;
				let g = t ? i + 2 & 3 : i, _ = r * u + n, v = h.get(_) ?? (/* @__PURE__ */ new Float64Array(4)).fill(Infinity), y = e * 4 + i, b = this.#E[y] ?? 0, x = Fp[Math.min(Fp.length - 1, b)] ?? 0;
				v[g] = Math.min(v[g], a * .02 + x), h.set(_, v);
			}, v = o.get(n.x), y = o.get(r), b = s.get(n.y), x = s.get(i);
			for (let e = 0; e < d; e++) {
				let t = l[e];
				t < n.y + 18 || t > i - 12 || (v !== void 0 && _(v, e, Yp, Math.abs(t - g)), y !== void 0 && _(y, e, qp, Math.abs(t - g)));
			}
			for (let e = 0; e < u; e++) {
				let t = c[e];
				t < n.x + 14 || t > r - 14 || (b !== void 0 && _(e, b, Xp, Math.abs(t - a)), x !== void 0 && _(e, x, Jp, Math.abs(t - a)));
			}
		} else {
			let n = ap(m);
			h = /* @__PURE__ */ new Map();
			let r = (r, i, a) => {
				let c = o.get(r), l = s.get(i);
				if (c === void 0 || l === void 0) return;
				let d = (/* @__PURE__ */ new Float64Array(4)).fill(Infinity);
				for (let o of a) {
					let a = 0;
					m.hasLoop && (t && o === Jp || !t && o === Xp) && (a += Bp);
					let s = t ? o + 2 & 3 : o;
					(m.mountedAxis === "x" && (s === Xp || s === Jp) || m.mountedAxis === "y" && (s === Yp || s === qp)) && (a += Vp);
					let c = e * 4 + s, l = this.#E[c] ?? 0;
					a += Fp[Math.min(Fp.length - 1, l)] ?? 0, (t ? this.#O[c] ?? 0 : this.#D[c] ?? 0) > 0 && l >= 3 && (a += Ip), d[o] = (Math.abs(r - n.x) + Math.abs(i - n.y)) * Wp + a;
				}
				h.set(l * u + c, d);
			};
			for (let t of a[e]?.ys ?? []) t !== n.y && r(n.x, t, [0, 2]);
			for (let t of a[e]?.xs ?? []) t !== n.x && r(t, n.y, [1, 3]);
			r(n.x, n.y, [
				0,
				1,
				2,
				3
			]);
		}
		return this.#k[n] = h, this.#A[n] = r, h;
	}
	#q(e, t, n, r) {
		let { W: i, pToX: a, pToY: o } = this.#e, s = t === 0 ? this.#w : this.#T, c = t === 0 ? o[n] : a[n], l = t === 0 ? i : 1, u = e.use[n], d = e.routes[n], f = this.#m, p = 0, m = 0;
		if (d) {
			if (r) for (let e = 0; e < d.length; e++) f[d[e]] !== 0 && p++;
			m = d.length - p;
		}
		let h = (t) => {
			let n = e.routes[t];
			if (n) {
				if (!r && !d) m += n.length;
				else for (let e = 0; e < n.length; e++) {
					let t = n[e];
					r && f[t] !== 0 || d?.includes(t) || m++;
				}
			}
		};
		c > 0 && s[c - 1] === 1 && h(n - l), s[c] === 1 && h(n + l);
		let g = m <= 2 ? m * .35 : .7 + (m - 2) * .65;
		return d ? r ? (p <= 3 ? p * .06 : .18 + (p - 3) * .25) + g : g : (u <= 2 ? u * .05 : .1 + (u - 2) * .5) + g;
	}
	#J(e, t, n) {
		let r = this.#q(e, t, n, !1);
		return e.unrelCrowd[n] = r, e.unrelCrowdDirty[n] = 0, r;
	}
	#Y(e, t, n) {
		if (this.#g[t][n] === this.#p) return this.#h[t][n];
		let r = this.#q(e, t, n, !0);
		return this.#g[t][n] = this.#p, this.#h[t][n] = r, r;
	}
	#X(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return 0;
		let s = this.#m, c = this.#i, l = n + 2 & 3, u = r === n, d = Zp[r << 2 | n], f = 0;
		for (let t = 0; t < o.length; t++) {
			let p = o[t], m = p >> 4, h = s[m];
			if (h === 2) continue;
			let g = (p >> 2 & 3) + 2 & 3, _ = p & 3;
			if (r === g || r === _) continue;
			if (l !== g && l !== _) {
				if (u && _ === (g + 2 & 3) && (f += h === 1 ? Rp : 1, f > i)) return f;
				continue;
			}
			let v = d - Zp[(g === l ? _ : g) << 2 | n], y = n, b = c[e], x = !1;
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
					let e = Zp[r << 2 | y] - Zp[o << 2 | y];
					x = (e > 0 ? 1 : e < 0 ? -1 : 0) != (v > 0 ? 1 : v < 0 ? -1 : 0);
					break;
				}
				y = n, b = c[b];
			}
			if (x && (f += h === 1 ? Rp : 1, f > i)) return f;
		}
		return f;
	}
	#Z(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === Xp) return n >= c && n - (c + 2) < Hp;
			if (r === Jp) return n <= i.y && i.y - 2 - n < Hp;
		}
		if (s) {
			if (r === Yp) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < Hp;
			}
			if (r === qp) return t <= i.x && i.x - 2 - t < Hp;
		}
		return !1;
	}
	#Q(e) {
		let t = em();
		this.#p = t;
		let n = this.#m, r = this.#n, i = e.from, a = e.to;
		for (let e = 0; e < r.length; e++) {
			let t = r[e], o = t[0], s = t[1];
			o === i && s === a || o === a && s === i ? n[e] = 2 : o === i || o === a || s === i || s === a ? n[e] = 1 : n[e] = 0;
		}
		let o = this.#y;
		for (let n of e.home) n < o.length && (o[n] = t);
		let { W: s, pToX: c, pToY: l, nearRow: u, nearCol: d } = this.#e, f = this.#c, p = this.#l, m = this.#u, h = this.#f, g = (e) => {
			if (e) for (let n = 0; n < e.length; n++) {
				let r = h[e[n]];
				if (r) for (let e = 0; e + 1 < r.length; e++) {
					let n = r[e], i = r[e + 1];
					e > 0 && (m[n] = t);
					let a = Math.abs(n - i) === 1, o = Math.min(n, i);
					if (a) {
						f[o] = t;
						let e = l[o];
						e > 0 && u[e - 1] === 1 && (f[o - s] = t), u[e] === 1 && (f[o + s] = t);
					} else {
						p[o] = t;
						let e = c[o];
						e > 0 && d[e - 1] === 1 && (p[o - 1] = t), d[e] === 1 && (p[o + 1] = t);
					}
				}
			}
		};
		return g(this.#d[i]), a !== i && g(this.#d[a]), t;
	}
	#$(e, t, n, r, i, a, o, s, c) {
		if (t.length < 2) return Infinity;
		let l = this.#e, { xs: u, ys: d, W: f, vertexUse: p, vertexRoutes: m } = l, h = this.#t[e.from], g = this.#t[e.to], _ = g.groupBorder, v = t[0], y = t[1], b = wp(v, y, f), x = r.get(v)?.[b] ?? Infinity;
		if (!Number.isFinite(x)) return Infinity;
		let S = this.#y, C = this.#m, w = b, T = 0, E = t.length - 1;
		for (let r = 0; r < E; r++) {
			let v = t[r], y = t[r + 1], b = wp(v, y, f), D = v / f | 0, O = v - D * f, k = y / f | 0, A = y - k * f, j = !(b & 1), M = j ? l.level : l.upright, N = j ? D * f + Math.min(O, A) : Math.min(D, k) * f + O, P = M.block[N];
			if (P === -2 || P >= 0 && (P !== e.from && P !== e.to || M.door[N] === 0)) return Infinity;
			let F = Math.abs(j ? u[A] - u[O] : d[k] - d[D]), I = M.zone[N], L = I >= 0 ? S[I] !== n : e.contained === !0, R = j ? D === o && h.mountedAxis !== "y" || D === c && g.mountedAxis !== "y" : O === a && h.mountedAxis !== "x" || O === s && g.mountedAxis !== "x", z = M.border[N] === 1 && !R, B = F * (L ? Pp : 1) * (M.badge[N] === 1 ? ip : 1) * (z ? rp : 1) * (M.nearUse[N] === 0 ? 1 : 1 + this.#Y(M, +!j, N)), V = T;
			if (r > 0 && b !== w) {
				B += Mp[Math.min(2, T)], V = Math.min(3, T + 1);
				let t = u[O], n = d[D];
				this.#Z(e.to, t, n, b) && (B += Up), this.#Z(e.from, t, n, w + 2 & 3) && (B += Up);
			}
			if (r > 0 && p[v] !== 0) {
				let e = m[v];
				if (e) {
					let n = 0;
					for (let i = 0; i < e.length; i++) {
						let a = e[i], o = C[a >> 4];
						o !== 2 && Op(m, a, t, r, f, w, b) && (n += o === 1 ? Rp : 1);
					}
					B += Lp * n;
				}
			}
			let H = i.get(y)?.[b] ?? Infinity;
			if (r === E - 1 && !Number.isFinite(H)) return Infinity;
			Number.isFinite(H) && (B += H + (!_ && b === Xp ? zp : 0)), r === 0 && !h.groupBorder && b === Jp && (B += zp), x += B, w = b, T = V;
		}
		return x;
	}
	#ee(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = ap(n), a = ap(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0, u = this.#K(e.from, !1), d = this.#K(e.to, !0);
		return {
			run: this.#Q(e),
			starts: u,
			goals: d,
			startX: o,
			startY: s,
			goal: a,
			goalX: c,
			goalY: l
		};
	}
	reroute(e, t, n, r, i, a = 0, o = 0, s = 0, c = !1) {
		let l = this.#ee(e), u = this.#$(e, t, l.run, l.starts, l.goals, l.startX, l.startY, l.goalX, l.goalY);
		return r && u <= n + 1e-9 ? { skipped: !0 } : (i && s > 0 && i.fill(0, a, a + s), {
			skipped: !1,
			path: this.#le(e, l.run, l.starts, l.goals, l.startX, l.startY, l.goal, l.goalX, l.goalY, c ? u - 1e-7 : Infinity, i, a, o),
			oldCost: u
		});
	}
	find(e, t, n = 0, r = 0, i = 0) {
		let a = this.#ee(e);
		return t && i > 0 && t.fill(0, n, n + i), this.#le(e, a.run, a.starts, a.goals, a.startX, a.startY, a.goal, a.goalX, a.goalY, Infinity, t, n, r);
	}
	#te(e, t, n, r) {
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = this.#_, m = this.#v, h = this.#b, g = this.#x, _ = this.#S, v = this.#C;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = s, b = -1, x = o, S = -1, C = Infinity;
		for (let [e, o] of n) {
			p[e] = t;
			let n = e * 4, s = o[0], u = o[1], d = o[2], _ = o[3];
			m[n] = s, m[n + 1] = u, m[n + 2] = d, m[n + 3] = _;
			let v = l[e], w = c[e], T = Math.min(s, u, d, _);
			if (f) T < C && (C = T);
			else {
				let e = T - (Math.abs(i[w] - r.x) + Math.abs(a[v] - r.y));
				e < C && (C = e);
			}
			Number.isFinite(s) && (h[v] = 1, v < y && (y = v), v > b && (b = v)), Number.isFinite(u) && (g[w] = 1, w < x && (x = w), w > S && (S = w));
		}
		if ((!Number.isFinite(C) || C < 0) && (C = 0), f) {
			let e = f.x, t = e + f.width, n = f.y, r = n + f.height;
			for (let n = 0; n < o; n++) {
				let r = i[n];
				_[n] = r < e ? e - r : r > t ? r - t : 0;
			}
			for (let e = 0; e < s; e++) {
				let t = a[e];
				v[e] = t < n ? n - t : t > r ? t - r : 0;
			}
		} else {
			let e = r.x, t = r.y;
			for (let t = 0; t < o; t++) _[t] = Math.abs(i[t] - e);
			for (let e = 0; e < s; e++) v[e] = Math.abs(a[e] - t);
		}
		let w = (e) => e.groupBorder ? [
			o,
			-1,
			s,
			-1
		] : [
			tm(i, e.station.x - 20),
			tm(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			tm(a, e.station.y - 20),
			tm(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[this.#I, this.#L, this.#R, this.#z] = w(u), [this.#B, this.#V, this.#H, this.#U] = w(d), this.#j = y, this.#M = b, this.#N = x, this.#P = S, this.#F = C;
	}
	#ne() {
		let e = Qp.cost.length * 2, t = new Float64Array(e);
		t.set(Qp.cost);
		let n = new Int32Array(e);
		n.set(Qp.state), Qp.cost = t, Qp.state = n;
	}
	#re(e, t, n, r, i, a) {
		let { pToX: o, pToY: s } = this.#e, c = this.#r, l = this.#i, u = this.#a, d = this.#b, f = this.#x, p = this.#S, m = this.#C, h = this.#j, g = this.#M, _ = this.#N, v = this.#P, y = this.#F, b = Mp[0], x = Mp[1], S = 0;
		for (let [C, w] of e) {
			let e = s[C], T = o[C], E = p[T] + m[e] + y;
			for (let o = 0; o < 4; o++) {
				let s = w[o];
				if (!Number.isFinite(s)) continue;
				let p = E;
				if (!r) {
					let r = o === qp ? d[e] === 1 && t >= T ? 0 : v >= T ? 1 : 2 : o === Yp ? d[e] === 1 && t <= T ? 0 : _ <= T ? 1 : 2 : o === Jp ? f[T] === 1 && n >= e ? 0 : g >= e ? 1 : 2 : f[T] === 1 && n <= e ? 0 : h <= e ? 1 : 2;
					r === 1 ? p += b : r === 2 && (p += b + x);
				}
				let m = s + p;
				if (m > a) continue;
				let y = (C * 4 + o) * 4;
				c[y] = s, l[y] = -1, u[y] = i, S >= Qp.cost.length && this.#ne();
				let D = Qp.cost, O = Qp.state, k = S++;
				for (; k > 0;) {
					let e = k - 1 >> 1, t = D[e];
					if (t <= m) break;
					D[k] = t, O[k] = O[e], k = e;
				}
				D[k] = m, O[k] = y;
			}
		}
		return S;
	}
	#ie(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? this.#c : this.#l)[t] === n ? this.#g[e][t] === n ? this.#h[e][t] : this.#Y(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#J(r, e, t);
	}
	#ae(e, t, n, r) {
		let i = e << 1 | n;
		if (this.#s[i] === r) return this.#o[i];
		let a = 0, o = this.#e.vertexRoutes[e];
		if (o) {
			let e = this.#m;
			for (let n = 0; n < o.length; n++) {
				let r = o[n], i = e[r >> 4];
				if (i === 2) continue;
				let s = (r >> 2 & 3) + 2 & 3, c = r & 3;
				t !== s && t !== c && c === (s + 2 & 3) && (a += i === 1 ? Rp : 1);
			}
		}
		return this.#s[i] = r, this.#o[i] = a, a;
	}
	#oe(e, t) {
		let n = this.#i, r = [];
		for (let t = e; t !== -1; t = n[t]) r.push(t >> 4);
		return this.lastOptimalCost = t, r.reverse();
	}
	#se(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#Z(t, o, s, a) && (c += Up), this.#Z(e, o, s, i) && (c += Up), c;
	}
	#ce(e, t, n, r, i, a, o, s, c) {
		return (a & o) === 0 ? r === n ? this.#u[t] === s ? a & 1 << (n + 1 & 3) ? this.#ae(t, r, i, s) : 0 : i === 0 ? this.#e.vertexStraightV[t] : this.#e.vertexStraightH[t] : 0 : this.#X(e, t, n, r, c);
	}
	#le(e, t, n, r, i, a, o, s, c, l, u, d, f) {
		let p = this.#e, { W: m, H: h, vertexUse: g, vertexDirs: _, pToX: v, pToY: y } = p, b = this.#t[e.from], x = this.#t[e.to], S = !!x.groupBorder, C = !!b.groupBorder;
		this.#te(e, t, r, o);
		let w = this.#r, T = this.#i, E = this.#a, D = t * 2, O = D + 1, k = this.#_, A = this.#v, j = this.#y, M = this.#b, N = this.#x, P = this.#S, F = this.#C, I = this.#j, L = this.#M, R = this.#N, z = this.#P, B = this.#F, V = this.#I, H = this.#L, ee = this.#R, U = this.#z, te = this.#B, ne = this.#V, re = this.#H, W = this.#U, ie = Mp[0], ae = Mp[1], oe = Mp[2], se = Np, ce = l, le = p.level.block, ue = p.level.door, de = p.level.zone, fe = p.level.plainBase, pe = p.level.fullBase, me = p.level.nearUse, he = p.upright.block, ge = p.upright.door, _e = p.upright.zone, ve = p.upright.plainBase, ye = p.upright.fullBase, be = p.upright.nearUse, xe = b.mountedAxis !== "y", Se = x.mountedAxis !== "y", Ce = b.mountedAxis !== "x", we = x.mountedAxis !== "x", Te = e.contained === !0, Ee = e.from, De = e.to, Oe = m - 1, ke = h - 1, Ae = this.#re(n, s, c, S, D, ce), je = Qp.cost, Me = Qp.state, Ne = je.length;
		for (; Ae > 0 && !(je[0] > ce);) {
			let e = Me[0], n = --Ae;
			if (n > 0) {
				let e = je[n], t = Me[n], r = 0;
				for (;;) {
					let t = (r << 1) + 1;
					if (t >= n) break;
					t + 1 < n && je[t + 1] < je[t] && t++;
					let i = je[t];
					if (i >= e) break;
					je[r] = i, Me[r] = Me[t], r = t;
				}
				je[r] = e, Me[r] = t;
			}
			if (E[e] === O) continue;
			E[e] = O;
			let r = e >> 4, o = y[r], l = v[r];
			if (u !== void 0) {
				let e = (o >> 2) * f + (l >> 2), t = d + (e >> 5);
				u[t] = u[t] | 1 << (e & 31);
			}
			let p = e >> 2 & 3, h = e & 3, b = w[e], x = h === 0 && T[e] === -1;
			if (!x && k[r] === t && Number.isFinite(A[r * 4 + p])) return this.#oe(e, b);
			let Pe = p + 2 & 3, Fe = o === a && xe || o === c && Se, Ie = l === i && Ce || l === s && we, Le = !x && g[r] !== 0 ? _[r] : 0, Re = 1 << Pe, ze = l >= V && l <= H && o >= ee && o <= U || l >= te && l <= ne && o >= re && o <= W;
			for (let n = 0; n < 4; n++) {
				if (n === Pe || x && n !== p) continue;
				let i = l, a = o, u, d, f, g, _ = n & 1;
				if (_ === 0) {
					if (n === qp) {
						if (l >= Oe) continue;
						i = l + 1, u = r + 1, d = r;
					} else {
						if (l <= 0) continue;
						i = l - 1, u = r - 1, d = r - 1;
					}
					let e = le[d];
					if (e === -2 || e >= 0 && (e !== Ee && e !== De || ue[d] === 0)) continue;
					f = Fe ? fe[d] : pe[d];
					let a = de[d];
					(a >= 0 ? j[a] !== t : Te) && (f *= Pp), g = me[d] !== 0;
				} else {
					if (n === Jp) {
						if (o >= ke) continue;
						a = o + 1, u = r + m, d = r;
					} else {
						if (o <= 0) continue;
						a = o - 1, u = r - m, d = r - m;
					}
					let e = he[d];
					if (e === -2 || e >= 0 && (e !== Ee && e !== De || ge[d] === 0)) continue;
					f = Ie ? ve[d] : ye[d];
					let i = _e[d];
					(i >= 0 ? j[i] !== t : Te) && (f *= Pp), g = be[d] !== 0;
				}
				let v = 0, y = h;
				n !== p && (v = h === 0 ? ie : h === 1 ? ae : oe, y = h < 2 ? h + 1 : 2, ze && (v += this.#se(Ee, De, l, o, Pe, n)));
				let O = 0, V = !1;
				if (k[u] === t) {
					let e = A[u * 4 + n];
					Number.isFinite(e) && (O = e + (!S && n === Xp ? zp : 0), V = !0);
				}
				x && !C && n === Jp && (O += zp);
				let H = b + (f + v + O);
				if (H > ce) continue;
				let ee = P[i] + F[a];
				if (!V && H + ee + B > ce) continue;
				let U = u << 4 | n << 2 | y, te = E[U] >= D ? w[U] : Infinity;
				if (te <= H) continue;
				if (y > 0) {
					let e = U - y;
					if (E[e] >= D && T[e] !== -1) {
						let t = w[e];
						t < te && (te = t);
					}
					if (y === 2 && E[e + 1] >= D) {
						let t = w[e + 1];
						t < te && (te = t);
					}
					if (te <= H) continue;
				}
				let ne = 0;
				if (!S && !V) {
					let e;
					e = n === qp ? M[a] === 1 && s >= i ? 0 : z >= i ? 1 : 2 : n === Yp ? M[a] === 1 && s <= i ? 0 : R <= i ? 1 : 2 : n === Jp ? N[i] === 1 && c >= a ? 0 : L >= a ? 1 : 2 : N[i] === 1 && c <= a ? 0 : I <= a ? 1 : 2, e !== 0 && (ne = se[e << 2 | y]);
				}
				let re = V ? 0 : ee + B + ne;
				if (H + re > ce || g && (f *= 1 + this.#ie(_, d, t), H = b + (f + v + O), H >= te || H + re > ce)) continue;
				if (f += v, Le !== 0) {
					let i = Math.min(ce - re, te), a = this.#ce(e, r, p, n, _, Le, Re, t, (i - H) / Lp + 1e-9);
					if (a > 0 && (f += Lp * a, H = b + (f + O), H >= te || H + re > ce)) continue;
				}
				H = b + (f + O), V && H + 1e-6 < ce && (ce = H + 1e-6);
				let W = H + re;
				E[U] = D, w[U] = H, T[U] = e, Ae >= Ne && (this.#ne(), je = Qp.cost, Me = Qp.state, Ne = je.length);
				let xe = Ae++;
				for (; xe > 0;) {
					let e = xe - 1 >> 1, t = je[e];
					if (t <= W) break;
					je[xe] = t, Me[xe] = Me[e], xe = e;
				}
				je[xe] = W, Me[xe] = U;
			}
		}
		this.lastOptimalCost = Infinity;
	}
}, rm = 7, im = 9, am = 10, om = 28, sm = 30, cm = 4, lm = 40, um = 76, dm = 96, fm = 18, pm = 20, mm = 3.5, hm = 5;
function gm(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = [], a = [];
		i.forEach((n, r) => {
			let o = i[r - 1], s = i[r + 1];
			(o === void 0 || s === void 0 || n - o !== s - n) && (e.push(op(t, n)), s !== void 0 && a.push([])), s !== void 0 && a[a.length - 1]?.push(sp(n, s));
		}), n.set(r, {
			corners: e,
			cover: a
		});
	}
	return n;
}
function _m(e, t) {
	let n = (e, n) => wp(e, n, t), r = (e, t) => Math.min(e, t) * 2 + (Math.abs(e - t) === 1 ? 0 : 1), i = /* @__PURE__ */ new Map();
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
			let p = sp(c[u], c[u + 1]);
			for (let r = 0; r < f.length; r++) {
				let i = f[r], d = i.id;
				if ((a.get(d) ?? 0) <= l || o.has(`${t}|${d}|${p}`)) continue;
				let m = e.get(d), h = m[i.at] === c[u] ? 1 : -1, g = (e) => (h === 1 ? i.at : i.at + 1) + (e - u) * h, _ = u, v = u + 1;
				for (; _ > 0 && m[g(_ - 1)] === c[_ - 1];) _--;
				for (; v + 1 < c.length && m[g(v + 1)] === c[v + 1];) v++;
				let y = (e, t) => t === void 0 ? void 0 : n(e, t), b = n(c[v - 1], c[v]), x = s(y(c[v], c[v + 1]), b) - s(y(c[v], m[g(v) + h]), b), S = n(c[_ + 1], c[_]), C = s(y(c[_], m[g(_) - h]), S) - s(y(c[_], c[_ - 1]), S), w = Math.sign(x), T = Math.sign(C), E = w !== 0 && T !== 0 && w !== T ? w * .1 : w && T ? w * 2 : w || T || -1;
				for (let e = _; e < v; e++) {
					let r = n(c[e], c[e + 1]), i = r === 0 || r === 3 ? E : -E, a = sp(c[e], c[e + 1]);
					o.set(`${t}|${d}|${a}`, i), o.set(`${d}|${t}|${a}`, -i);
				}
			}
		}
	}
	return o;
}
function vm(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	for (let [r, { corners: i, cover: a }] of e) {
		let e = [];
		for (let n = 0; n + 1 < i.length; n++) {
			let o = i[n], s = i[n + 1], c = o.x === s.x, l = c ? o.x : o.y, u = (e) => e ? c ? e.x : e.y : void 0, d = (e) => e ? Math.sign((c ? e.x : e.y) - l) : 0, f = u(i[n - 1]), p = u(i[n + 2]), m = c ? o.y : o.x, h = c ? s.y : s.x, g = {
				id: r,
				index: n,
				lo: Math.min(m, h),
				hi: Math.max(m, h),
				cover: a[n] ?? [],
				lean: d(i[n - 1]) + d(i[n + 2]),
				leaves: m <= h ? [f, p] : [p, f],
				port: n === 0 || n + 2 === i.length,
				atStart: n === 0,
				atEnd: n + 2 === i.length,
				offset: 0,
				shared: !1
			};
			e.push(g);
			let _ = `${c ? "v" : "h"}${l.toFixed(1)}`, v = t.get(_);
			v ? v.stretches.push(g) : t.set(_, {
				upright: c,
				fixed: l,
				stretches: [g]
			});
		}
		n.set(r, e);
	}
	return {
		byRoute: n,
		byLine: t
	};
}
function ym(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e) => {
		let t = (n.get(e) ?? 0) + 1;
		return n.set(e, t), t >= 2;
	};
	for (let n of e) {
		let e = t.get(n.id);
		if (e && (n.atEnd && r(e.to) || n.atStart && e.bothWays && r(e.from))) return !0;
	}
	return !1;
}
function bm(e, t, n, r) {
	if (!t) return;
	let i = !1, a = Infinity;
	for (let t of r) {
		if (t.groupBorder) continue;
		let r = ap(t);
		if (!(Math.abs(n - r.x) > t.station.width / 2)) {
			for (let o of e) if (o.port) {
				if (Math.abs(o.hi - r.y) < 1 && o.lo < r.y - .5) return;
				Math.abs(n - r.x) < 1 && Math.abs(o.lo - r.y) < 1 && o.hi > r.y + .5 && (i = !0, a = Math.min(a, t.area.width));
			}
		}
	}
	return i && a > lm ? a : void 0;
}
function xm(e, t, n, r) {
	for (let i of r) {
		if (!i.hasLoop || i.groupBorder) continue;
		let r = ap(i);
		if (t && Math.abs(n - r.x) < 1 && e.some((e) => e.lo < r.y - .5 && Math.abs(e.hi - r.y) < 1)) return "negative";
		if (!t && Math.abs(n - r.y) < 1 && e.some((e) => e.hi > r.x + .5 && Math.abs(e.lo - r.x) < 1)) return "positive";
	}
}
var Sm = .5, Cm = (e, t) => !!e && !!t && (e[0] === t[0] || e[0] === t[1] || e[1] === t[0] || e[1] === t[1]);
function wm(e, t, n) {
	let r = e.length, i = e.map((e) => n.get(e.id)), a = [];
	for (let e = 0; e < r; e++) for (let n = 0; n < r; n++) {
		let o = t[e][n] ?? 0;
		if (e === n || o === 0 || Math.abs(o) >= Sm || Cm(i[e], i[n])) continue;
		let s = 0;
		for (let a = 0; a < r; a++) {
			if (a === e || a === n || !Cm(i[a], i[n])) continue;
			let r = t[e][a] ?? 0;
			Math.abs(r) >= Sm && (s += Math.sign(r));
		}
		s !== 0 && a.push([
			e,
			n,
			Math.sign(s) * Math.abs(o)
		]);
	}
	for (let [e, n, r] of a) t[e][n] = r, t[n][e] = -r;
}
function Tm(e, t, n, r, i, a) {
	let o = (e, n) => {
		let r = new Set(n.cover), i = e.cover.find((e) => r.has(e));
		return i === void 0 ? 0 : t.get(`${e.id}|${n.id}|${i}`) ?? 0;
	}, s = (t) => {
		if (t.length < 2) return;
		let s = t.length, c = Array.from({ length: s }, () => Array(s).fill(0));
		for (let e = 0; e < s; e++) for (let n = e + 1; n < s; n++) {
			let r = o(t[e], t[n]);
			c[e][n] = r, c[n][e] = -r;
		}
		wm(t, c, r);
		let l = new Set(Array.from({ length: s }, (e, t) => t)), u = [];
		for (; l.size > 0;) {
			let e = -1, n = Infinity, r = Infinity;
			for (let i of l) {
				let a = 0, o = 0;
				for (let e of l) {
					if (i === e) continue;
					let t = c[i][e] ?? 0;
					t > 0 && (a += t), o += t;
				}
				let s = t[i], u = e >= 0 ? t[e] : void 0;
				(a < n - 1e-9 || Math.abs(a - n) <= 1e-9 && (o < r - 1e-9 || Math.abs(o - r) <= 1e-9 && u !== void 0 && (s.lean - u.lean || s.lo - u.lo) < 0)) && (e = i, n = a, r = o);
			}
			l.delete(e), u.push(e);
		}
		for (let e = 0; e < s; e++) {
			let e = !1;
			for (let t = 0; t + 1 < s; t++) {
				let n = u[t], r = u[t + 1];
				(c[n][r] ?? 0) > 1e-9 && (u[t] = r, u[t + 1] = n, e = !0);
			}
			if (!e) break;
		}
		t.splice(0, s, ...u.map((e) => t[e]));
		let d = Array(s).fill(0), f = 0;
		for (let e = 0; e < s; e++) {
			let n = t[e], r = 0;
			for (let i = 0; i < e; i++) {
				let e = t[i];
				Math.min(n.hi, e.hi) - Math.max(n.lo, e.lo) > -.5 && (r = Math.max(r, d[i] + 1));
			}
			d[e] = r, r > f && (f = r);
		}
		if (f === 0) return;
		let p = xm(t, e.upright, e.fixed, n), m = t.some((e) => e.port), h = m && !p ? bm(t, e.upright, e.fixed, n) : void 0, g = p ? Math.min(pm, Math.max(fm, f * cm)) : h === void 0 ? m ? Math.min(lm, Math.max(om, f * cm)) : Math.max(sm, f * cm) : (() => {
			let e = Math.min(dm, h);
			return Math.min(e, Math.max(Math.min(um, e), f * cm));
		})(), _ = h === void 0 ? m && !p && f <= 2 && ym(t, i) ? im : rm : am, v = Math.min(_, g / f), y = 0;
		if (!p) {
			let r = -g, i = g, o = Math.min(...t.map((e) => e.lo)) + 1, s = Math.max(...t.map((e) => e.hi)) - 1, c = (t) => e.upright ? [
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
				if (!(s <= n || o >= a)) for (let t of [l, u]) t < e.fixed ? r = Math.max(r, t + hm - e.fixed) : t > e.fixed && (i = Math.min(i, t - hm - e.fixed));
			}
			if (i - r >= f * (mm + .05)) {
				v = Math.max(mm, Math.min(v, (i - r) / f));
				let e = f * v / 2;
				-e < r ? y = r + e : e > i && (y = i - e);
			}
		}
		t.forEach((e, t) => {
			let n = d[t];
			e.offset = p === "negative" ? (n - f) * v : p === "positive" ? n * v : (n - f / 2) * v + y, e.shared = !0;
		});
	};
	e.stretches.sort((e, t) => e.lo - t.lo);
	let c = [], l = -Infinity;
	for (let t of e.stretches) t.lo < l - .5 ? c.push(t) : (s(c), c = [t]), l = Math.max(l, t.hi);
	s(c);
}
var Em = 6, Dm = 4;
function Om(e, t) {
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
function km(e, t, n, r) {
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
function Am(e) {
	let t = [...e];
	for (let e of [!1, !0]) {
		let n = t.filter((t) => t.upright === e).flatMap((e) => e.stretches.map((t) => ({
			stretch: t,
			line: e.fixed
		}))), r = (e) => e.line + e.stretch.offset;
		for (let e = 0; e < Dm; e++) {
			n.sort((e, t) => r(e) - r(t) || e.line - t.line || e.stretch.lo - t.stretch.lo);
			let e = n.map((e, t) => t), t = (t) => {
				let n = t;
				for (; e[n] !== n;) n = e[n];
				return e[t] = n, n;
			}, i = /* @__PURE__ */ new Set();
			if (n.forEach((a, o) => {
				for (let s = o + 1; s < n.length; s++) {
					let c = n[s], l = r(c) - r(a);
					if (l > rm + .01) break;
					Math.min(a.stretch.hi, c.stretch.hi) - Math.max(a.stretch.lo, c.stretch.lo) > Em && a.stretch.id !== c.stretch.id && (e[t(s)] = t(o), a.line !== c.line && l < rm - .01 && i.add(o));
				}
			}), i.size === 0) break;
			let a = new Set([...i].map(t)), o = /* @__PURE__ */ new Map();
			n.forEach((e, n) => {
				let r = t(n);
				if (!a.has(r)) return;
				let i = o.get(r);
				i ? i.push(n) : o.set(r, [n]);
			});
			for (let e of o.values()) {
				for (let t = 0; t < e.length; t++) {
					let t = !1;
					for (let i = 0; i + 1 < e.length; i++) {
						let a = n[e[i]], o = n[e[i + 1]];
						a.line === o.line || km(a.stretch, r(a), o.stretch, r(o)) <= 0 || ([e[i], e[i + 1]] = [e[i + 1], e[i]], t = !0);
					}
					if (!t) break;
				}
				let t = e.map((e) => r(n[e]));
				Om(t, e.slice(0, -1).map((r, i) => {
					let a = n[r], o = n[e[i + 1]];
					return a.line === o.line ? t[i + 1] - t[i] : rm;
				})).forEach((t, r) => {
					let i = n[e[r]];
					i.stretch.offset = t - i.line, i.stretch.shared = !0;
				});
			}
		}
	}
}
function jm(e, t, n) {
	let r = e.x === t.x, i = Math.sign(r ? t.y - e.y : t.x - e.x);
	if (n.groupBorder) return r ? {
		x: e.x,
		y: e.y + i * 2
	} : {
		x: e.x + i * 2,
		y: e.y
	};
	let a = ap(n);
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
function Mm(e, t, n, r, i = []) {
	let { byRoute: a, byLine: o } = vm(e), s = new Map(n.map((e) => [e.id, [e.from, e.to]])), c = new Map(n.map((e) => [e.id, e]));
	for (let e of o.values()) Tm(e, t, r, s, c, i);
	Am(o.values());
	let l = /* @__PURE__ */ new Map();
	for (let [t, { corners: n }] of e) {
		let e = a.get(t) ?? [], i = c.get(t);
		if (!i || e.length === 0) continue;
		let o = n.map((t, r) => {
			let i = { ...t };
			for (let t of [e[r - 1], e[r]]) {
				if (!t) continue;
				let e = n[t.index], r = n[t.index + 1];
				e.x === r.x ? i.x = e.x + t.offset : i.y = e.y + t.offset;
			}
			return i;
		}), s = o.length - 1;
		o[0] = jm(o[0], o[1], r[i.from]), o[s] = jm(o[s], o[s - 1], r[i.to]), l.set(t, {
			points: o,
			shared: e.map((e) => e.shared)
		});
	}
	return l;
}
// src/scene/route.ts
var Nm = 2;
function Pm(e) {
	let t = 0;
	for (let n = 1; n + 1 < e.length; n++) {
		let r = e[n - 1], i = e[n], a = e[n + 1];
		i - r !== a - i && t++;
	}
	return t;
}
function Fm(e, t, n, r) {
	let { xs: i, ys: a, W: o, vertexRoutes: s } = t, c = new Int32Array(n.length), l = new Int32Array(n.length), u = 0, d = 0, f = 0, p = 0;
	for (let [t, m] of e) {
		let e = r.get(t) ?? -1;
		if (e < 0) continue;
		let h = n[e], g = Pm(m);
		c[e] = g, d += g, g >= 3 && u++;
		for (let t = 0; t + 1 < m.length; t++) {
			let r = m[t], c = m[t + 1];
			if (f += Math.abs(i[c % o] - i[r % o]) + Math.abs(a[c / o | 0] - a[r / o | 0]), t === 0) continue;
			let u = s[r];
			if (!u) continue;
			let d = wp(m[t - 1], r, o), g = wp(r, c, o), _ = d + 2 & 3, v = g === (_ + 2 & 3);
			for (let r = 0; r < u.length; r++) {
				let i = u[r], a = i >> 4;
				if (a <= e) continue;
				let c = n[a];
				if (h.from === c.from && h.to === c.to || h.from === c.to && h.to === c.from) continue;
				let f = (i >> 2 & 3) + 2 & 3, y = i & 3;
				if (g !== f && g !== y && (_ !== f && _ !== y ? v && y === (f + 2 & 3) : Op(s, i, m, t, o, d, g))) {
					let t = h.from === c.from || h.from === c.to || h.to === c.from || h.to === c.to;
					p += t ? Rp : 1, l[e] = (l[e] ?? 0) + 1, l[a] = (l[a] ?? 0) + 1;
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
function Im(e, t, n, r) {
	let i = Cp(e, t, n, r, !0), a = new Map(r.map((e, t) => [e.id, t])), o = new nm(i, e, r.map((e) => [e.from, e.to]), t.length), s = (t) => {
		let n = ap(e[t.from]), r = ap(e[t.to]);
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
		n && (Ap(i, n, t), o.recordPorts(e, n, t), v.set(e.id, n), t >= 0 && (g[t] = o.lastOptimalCost, _(h, t * p, n)));
	}
	let y = Fm(v, i, r, a), b = 0, x = new Int32Array(c).fill(-1), S = [], C = [], w = [], T = [], E = (e, t, n) => {
		for (let r = 0; r < p; r++) if ((e[t + r] & n[r]) !== 0) return !0;
		return !1;
	}, D = (e, t, n, r, i, a) => {
		for (let o = i; o < b; o++) {
			let i = w[o], s = T[o];
			if (i === n || i === r || s === n || s === r || E(e, t, a[o])) return !0;
		}
		return !1;
	};
	for (let e = 0; e < Nm; e++) {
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
		let c = new Map(v);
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
			jp(i, n, r), o.removePorts(e, n, r);
			let f = o.reroute(e, n, g[r], u, t ? void 0 : m, s, d, p, t);
			if (f.skipped) {
				Ap(i, n, r), o.recordPorts(e, n, r), x[r] = b;
				continue;
			}
			let y = f.path ?? n;
			if (Ap(i, y, r), o.recordPorts(e, y, r), v.set(e.id, y), g[r] = f.path ? o.lastOptimalCost : f.oldCost, y.length !== n.length || y.some((e, t) => e !== n[t])) {
				let e = new Uint32Array(p);
				_(e, 0, n);
				let t = new Uint32Array(e);
				_(t, 0, y), C.push(e), S.push(t), w.push(c), T.push(l), h.fill(0, s, s + p), _(h, s, y), b++;
			}
			x[r] = b;
		}
		let l = Fm(v, i, r, a);
		if (l.score < y.score) {
			let e = l.gridCrossings < y.gridCrossings - 1e-9;
			if (y = l, !t && !e) break;
		} else {
			v = c;
			break;
		}
	}
	return Mm(gm(v, i), _m(v, i.W), r, e, t);
}
// src/scene/text.ts
var Lm = 11.5, Rm = (e) => e === " " || e === "\n" || p(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function zm(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var Bm = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), Vm = 12, Hm = /^[([{（「『【〈《〔]+$/, Um = /^(.+?)([([{（「『【〈《〔]+)$/, Wm = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, Gm = (e) => e === " " || e === "\n";
function Km(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !Gm(r) && !Hm.test(t)) {
			let e = Um.exec(t);
			if (e?.[1] && e[2]) return [e[1], e[2]];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !Gm(t) && !Gm(e) && Wm.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) Hm.test(e) ? i += e : i ? (Gm(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
function qm(e, t, n, r = "normal", i = d) {
	if (i(e, t, r) <= n) return e;
	let a = "";
	for (let o of e) {
		if (i(`${a + o}…`, t, r) > n) break;
		a += o;
	}
	return `${r === "mono" ? a : a.trimEnd()}…`;
}
function Jm(e, t, n, r = 3, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return [];
	let s = [], c = "", l, u = 0, f = 0, p = "", m = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = zm(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && f === 1 && !Bm.has(p);
			(l === "other" || u >= Vm || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && m(), c += e, u++, f = r === "hiragana" ? l === "hiragana" ? f + 1 : l === "kanji" ? 1 : 2 : 0, p = e, l = r;
		} else Rm(e) ? (m(), s.push(e), l = void 0) : (l !== "other" && m(), c += e, l = "other");
	}
	m();
	let h = Km(s), g = [], _ = "";
	for (let e = 0; e < h.length; e++) {
		let o = h[e] ?? "";
		if (!_ && o === " ") continue;
		let s = _ + o;
		if (o === "\n" || _ && a(s, t, i) > n) {
			if (g.length + 1 >= r) {
				let r = (_ + h.slice(e).join("")).trim().replace(/\n/g, " ");
				return g.push(qm(r, t, n, i, a)), g;
			}
			g.push(qm(_.trimEnd(), t, n, i, a)), _ = o === " " || o === "\n" ? "" : o;
		} else _ = s;
	}
	return _.trim() && g.push(qm(_.trim(), t, n, i, a)), g;
}
function Ym(e, t, n, r, i = "normal", a = d) {
	let o = e.trim().replace(/\s*\n\s*/g, "\n").replace(/[^\S\n]+/g, " ");
	if (!o) return !1;
	if (r <= 1 && !o.includes("\n")) return qm(o, t, n, i, a) !== o;
	if (!o.includes("\n") && a(o, t, i) <= n) return !1;
	let s = Jm(o, t, n, r, i, a).join(""), c = o.replace(/\s+/g, "");
	return s.replace(/\s+/g, "") !== c;
}
// src/scene/paint.ts
var Xm = {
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
}, Zm = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function Qm(e, t = !1) {
	return Math.max(40, e - Zm.inset - (t ? Zm.iconOffset : 0) - Zm.endGap);
}
Xm.borderStrong;
// src/scene/rails.ts
var $m = 20, eh = 12, th = 96;
function nh(e) {
	let t = cn(e.rect, e.icon), n = Math.max(t.width + 24, th), r = t.y - eh;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
function rh(e) {
	let t = Kf(Nf(e, 0), .5);
	return {
		x: t.x,
		y: t.y - $m,
		anchor: "middle"
	};
}
var ih = 10;
function ah(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = t[n.get(i) ?? -1];
		if (!e) continue;
		let a = cn(e.rect, e.icon), o = Nf(a, 0), s = Array.from({ length: 25 }, (e, t) => Kf(o, t / 24)), c = s.map((e) => e.x), l = s.map((e) => e.y), u = Math.max(Math.min(...c) - ih, a.x + a.width / 2 + 1), d = Math.min(...l) - ih, f = Math.min(Math.max(...l) + ih, a.y + a.height / 2 - 1);
		r.push({
			x: u,
			y: d,
			width: Math.max(...c) + ih - u,
			height: f - d
		});
	}
	return r;
}
var oh = /* @__PURE__ */ new Map();
function sh(e) {
	let t = Jm(e.label, 14, e.rect.width, 2, "bold"), n = 0;
	for (let e = 0; e < t.length; e++) {
		let r = d(t[e], 14, "bold");
		r > n && (n = r);
	}
	return {
		labelW: n,
		subW: e.sub ? d(e.sub, Lm) : 0,
		wrapped: t.length > 1
	};
}
function ch(e, t = nh(e)) {
	let n = cn(e.rect, e.icon), r = n.y + n.height, i = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, a = oh.get(i);
	if (a === void 0) {
		let { labelW: t, subW: n } = sh(e);
		a = Math.max(t + 8, n > 0 ? n + 8 : 0), oh.size > 4096 && oh.clear(), oh.set(i, a);
	}
	let o = Math.min(e.rect.width, Math.max(t.width, a));
	return {
		x: n.x + n.width / 2 - o / 2,
		y: r,
		width: o,
		height: t.y + t.height - r
	};
}
function lh(e) {
	let t = cn(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = sh(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function uh(e) {
	let t = cn(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, lh(e)];
}
function dh(e, t) {
	let n = e.icon ? cn(e.rect, e.icon) : e.rect, r = t.icon ? cn(t.rect, t.icon) : t.rect, i = {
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
function fh(e, t, n = !1) {
	let r = n ? Zm.iconOffset : 0, i = Qm(t.width, n), a = Jm(e, Zm.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => d(e, Zm.size))) : Math.min(d(e, Zm.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + Zm.inset - 4,
		y: t.y + Zm.baseline - Zm.size - 2,
		width: c + 8,
		height: Zm.size + 10 + (o - 1) * Zm.lineHeight
	};
}
function ph(e, t) {
	return e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [fh(e.label, n, !!e.icon)] : [];
	});
}
var mh = 25, hh = 8;
function gh(e, t) {
	let n = cn(e.rect, e.icon);
	return {
		x: t.x,
		y: n.y - mh - hh,
		width: t.width,
		height: 28
	};
}
function _h(e, t) {
	let r = d(qm(e, n, 188), n);
	return {
		x: (t.anchor === "middle" ? t.x - r / 2 : t.anchor === "start" ? t.x : t.x - r) - 2,
		y: t.y - n,
		width: r + 4,
		height: n * 1.3
	};
}
var vh = 7, yh = 30, bh = 15, xh = 20, Sh = 28, Ch = 2, wh = 6, Th = 220, Eh = 160, Dh = 60, Oh = 4, kh = [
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
function Ah(e, t, r, i = [], a = []) {
	let o = r.flatMap((e) => e.points.slice(0, -1).flatMap((t, n) => {
		let r = e.points[n + 1];
		return r ? [{
			rail: e,
			a: t,
			b: r
		}] : [];
	})), s = a.map((e) => ({
		x: e.x - bh,
		y: e.y - bh,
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
		let c = d(qm(a.label, n, 188), n), l = a.rail.points.slice(0, -1).flatMap((e, t) => {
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
			}, g = Xf(h, Ch), _ = h.x + h.width, v = h.y + h.height, y = h.x + h.width / 2, b = h.y + h.height / 2, { x, y: S } = d.p, C = b < S, w = y < x, T = f ? Math.max(0, C ? S - v : h.y - S) : Math.max(0, w ? x - _ : h.x - x), E = Math.min(S, b), D = Math.max(S, b), O = Math.min(x, y), k = Math.max(x, y), A = l;
			for (let e of t) dn(h, e) && (A += 300);
			for (let e of u) dn(h, e) && (A += 200);
			for (let e of s) dn(h, e) && (A += 60);
			let j = (e, t, n, r, i, a) => {
				if (e > t + .5 && e < n - .5) A += Th;
				else if (r ? e <= i : e >= a) {
					let t = r ? i - e : e - a;
					t < T ? A += Eh : t <= T + Oh && (A += Dh);
				}
			};
			for (let e of o) e.rail === a.rail ? Zf(e.a, e.b, h) && (A += 15) : (Zf(e.a, e.b, h) ? A += 120 : Zf(e.a, e.b, g) && (A += 30), f && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > h.x && Math.min(e.a.x, e.b.x) < _ ? j(e.a.y, E, D, C, h.y, v) : p && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > h.y && Math.min(e.a.y, e.b.y) < v && j(e.a.x, O, k, w, h.x, _));
			for (let e of i) Zf(e.a, e.b, h) ? A += 65 : Zf(e.a, e.b, g) && (A += 15);
			(!m || A < m.cost) && (m = {
				spot: e,
				box: h,
				cost: A
			});
		};
		for (let e of l) {
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = kh.map((t) => ({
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
					Math.max(o, c) < d || Math.min(o, c) > p || (g.push(i), h(i - wh - u), h(i + wh + u));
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
				h(r + u + wh), h(s - u - wh);
			}
			let u = (t, i, a) => h(t, i, a, e, n, r);
			for (let { x: n, y: r, extraCost: i, isMid: a } of l) {
				for (let a of [
					vh,
					13,
					19
				]) {
					let o = e.fitCost + i + (a === vh ? 0 : a === 13 ? 1 : 2);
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
					y: r - yh,
					anchor: "middle"
				}, n - c / 2, e.fitCost + i + 8), t && a && s.length > 0) {
					let t = Math.max(e.fitCost, 2);
					u({
						x: n,
						y: r - xh,
						anchor: "middle"
					}, n - c / 2, t), u({
						x: n,
						y: r + Sh,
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
var jh;
function Mh(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function Nh(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${Mh(e.station)}|${Mh(e.area)}|${Mh(e.labelArea)}|${+!!e.hasLoop}|${Mh(e.badge)}|${Mh(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${Mh(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map(Mh),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function Ph(...e) {
	let [t, n, r, i] = e, a = Nh(t, n, r, i);
	return jh?.key !== a && (jh = {
		key: a,
		found: Im(...e)
	}), jh.found;
}
function Fh(e, t, n, r) {
	let i = new Map(n.map((e, t) => [e.id, t])), a = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [{
			id: e.id,
			rect: n
		}] : [];
	}), o = new Map(a.map((e, t) => [e.id, t])), s = new Map(a.map((e) => [e.id, e.rect])), c = It(e.groups), l = It(e.nodes), u = [];
	for (let e of r) for (let t of [e.from, e.to]) {
		if (i.has(t)) continue;
		let e = s.get(t);
		e && (i.set(t, n.length + u.length), u.push({
			id: t,
			rect: e
		}));
	}
	let d = (e) => s.has(e) ? Bt(c, c.get(e)).flatMap((e) => o.get(e) ?? []) : Bt(c, l.get(e)).flatMap((e) => o.get(e) ?? []), f = [], p = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = i.get(e.from), r = i.get(e.to);
		if (n === void 0 || r === void 0) return;
		let a = `c${t}`, o = d(e.from), s = d(e.to), c = new Set(s), l = o.find((e) => c.has(e)), u = l === void 0 ? /* @__PURE__ */ new Set([...o, ...s]) : /* @__PURE__ */ new Set([...o.slice(0, o.indexOf(l) + 1), ...s.slice(0, s.indexOf(l) + 1)]);
		f.push({
			id: a,
			from: n,
			to: r,
			home: u,
			contained: l !== void 0,
			bothWays: e.direction === "bidirectional"
		}), p.set(Ht(e.from, e.to), {
			conn: e,
			id: a
		});
	});
	let m = ph(e, t), h = n.map(nh), g = Kt(e), _ = ah(g, n, i), v = [];
	for (let t of g) {
		let r = n[i.get(t) ?? -1];
		if (!r) continue;
		let a;
		for (let n of e.steps) for (let e of n.statics) e.from === t && e.to === t && e.label && (!a || e.label.length > a.length) && (a = e.label);
		a && v.push(_h(a, rh(cn(r.rect, r.icon))));
	}
	let y = new Map(e.nodes.map((e) => [e.id, e])), b = Ph([...n.map((e, n) => {
		let r = h[n], i = cn(e.rect, e.icon), a, o = y.get(e.id);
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
			labelArea: ch(e, r),
			hasLoop: g.has(e.id),
			badge: gh(e, r),
			...a ? { mountedAxis: a } : {}
		};
	}), ...u.map((e) => ({
		station: e.rect,
		area: e.rect,
		badge: e.rect,
		groupBorder: e.rect
	}))], a.map((e) => ({
		rect: e.rect,
		depth: Bt(c, c.get(e.id)).length
	})), [
		...m,
		..._,
		...v
	], f), x = new Map([...n.map((e) => [e.id, e]), ...u.map((e) => [e.id, {
		id: e.id,
		rect: e.rect
	}])]), S = /* @__PURE__ */ new Map();
	for (let [e, { conn: t, id: n }] of p) {
		let r = b.get(n);
		if (r) S.set(e, {
			canonFrom: t.from,
			canonTo: t.to,
			route: { points: r.points },
			shared: r.shared
		});
		else {
			let n = x.get(t.from), r = x.get(t.to);
			n && r && S.set(e, {
				canonFrom: t.from,
				canonTo: t.to,
				route: dh(n, r),
				shared: []
			});
		}
	}
	let C = a.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
		rails: S,
		solidWalls: [
			...n.flatMap(uh),
			...m,
			...v,
			..._
		],
		groupBorders: C,
		loopNodes: g
	};
}
var Ih;
function Lh() {
	return {
		routed: Ih,
		found: jh
	};
}
function Rh(e) {
	Ih = e.routed, jh = e.found;
}
function zh(e, t, n, r) {
	let i = r ?? Gt(e), a = [];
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
		a.push(`${r.id}\x1f${r.parentId ?? ""}\x1f${r.label}\x1f${Mh(t.groups[r.id])}`);
	}
	a.push(`C${i.length}`);
	for (let e = 0; e < i.length; e++) {
		let t = i[e];
		a.push(`${t.from}\x1f${t.to}\x1f${t.direction}`);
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
	return Ih?.key !== o && (Ih = {
		key: o,
		routed: Fh(e, t, n, i)
	}), Ih.routed;
}
var Bh = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = zh(e, t, n, r);
	}
	railOf(e, t) {
		if (e.id === t.id) return Nf(e.icon ? cn(e.rect, e.icon) : e.rect, 0);
		let n = this.#e.rails.get(Ht(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : Wf(n.route) : dh(e, t);
	}
	attachLabels(e, t, n = []) {
		if (!e.some((e) => e.label)) return;
		let r = new Map(t.map((e) => [e.id, e])), i = [], a = Ah(e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = r.get(e.from);
					t && (e.labelAt = rh(cn(t.rect, t.icon)));
				}
				return;
			}
			if (!("points" in e.path) || (i.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(Ht(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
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
function Vh(e, t) {
	let n = [], r = /* @__PURE__ */ new Map();
	for (let i of e.nodes) {
		let e = t.nodes[i.id];
		if (!e) continue;
		let a = {
			id: i.id,
			label: i.label,
			icon: i.icon,
			rect: e,
			visible: i.visible,
			focused: !1,
			dimmed: !1,
			...i.color ? { accent: i.color } : {},
			...i.mount === "border" ? { mounted: !0 } : {},
			...i.sub ? { sub: i.sub } : {},
			...i.badge ? { badge: i.badge } : {}
		};
		n.push(a), r.set(i.id, a);
	}
	let i = /* @__PURE__ */ new Map();
	for (let n of e.groups) {
		let e = t.groups[n.id];
		e && i.set(n.id, {
			id: n.id,
			rect: e
		});
	}
	let a = Gt(e), o = new Bh(e, t, n, a), s = Lh(), c = (e) => {
		let t = r.get(e);
		if (t) return {
			endpoint: t,
			visible: t.visible
		};
		let n = i.get(e);
		if (n) return {
			endpoint: n,
			visible: !0
		};
	}, l = [];
	for (let e of a) {
		let t = c(e.from), n = c(e.to);
		t && n && t.visible && n.visible && l.push({
			from: e.from,
			to: e.to,
			path: o.railOf(t.endpoint, n.endpoint)
		});
	}
	return {
		...$t(l),
		pin: () => Rh(s)
	};
}
// src/scene/registerLayoutEvaluator.ts
Jt(Vh);
// src/skill/lines.ts
var Hh = (e) => e.replace(/\p{Cc}+/gu, (e) => /^\t+$/.test(e) ? e : " "), Uh = (e) => e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", Wh = 1, Gh = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function Kh(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
function qh(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function Jh(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${Kh(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var Yh = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], Xh = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, Zh = (e, t) => Xh(e.y, e.height, t.y, t.height), Qh = (e, t) => Xh(e.x, e.width, t.x, t.width);
function $h(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => Zh(n, e.rect)), o = r.filter((e) => Qh(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + Wh), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - Wh), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + Wh), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - Wh), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${Jh(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${Yh(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${Jh(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${Yh(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function eg(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			x: Math.round(n.x),
			y: Math.round(n.y)
		}] : [];
	}), i = qh(r.map((e) => e.x)), a = qh(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${Gh(i.length, "column")} x ${Gh(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function tg(e) {
	if (e.nodes.length === 0) return [];
	let t = yf(e), n = [], r = Lt(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []), o = {
		xs: qh(a.map((e) => e.x)),
		ys: qh(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = eg(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${Gh(o.xs.length, "column")} x ${Gh(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = It(e.groups), s = (t) => e.nodes.filter((e) => Bt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? eg(r, t.nodes, o) : void 0;
			return [{
				title: `zone ${i(e)} (${e.id})`,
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
			let [r, i] = [Math.round(n.x), Math.round(n.y)];
			return [{
				title: `node ${e.id}, outside every zone, column ${o.xs.indexOf(r) + 1}, row ${o.ys.indexOf(i) + 1}`,
				name: e.id,
				rect: n,
				xs: [r],
				ys: [i]
			}];
		})].sort((e, t) => e.rect.x - t.rect.x || e.rect.y - t.rect.y);
		for (let e of c) {
			let t = $h(e, c);
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${t ? `: ${t}` : ""}`);
		}
		for (let t of c) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let o of e.groups) {
					if (o.id === t.zone.id || !Bt(a, o.id).includes(t.zone.id)) continue;
					let c = s(o.id).flatMap((e) => r.columnOf.get(e.id) ?? []), l = s(o.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (c.length === 0) continue;
					let u = e.groups.find((e) => e.id === o.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${Kh(c, "column")}, ${Kh(l, "row")}`);
				}
			}
		}
	}
	let s = zt(e), c = (t) => {
		let n = e.groups.find((e) => e.id === s.get(t));
		return n ? i(n) : void 0;
	};
	for (let r of Gt(e)) {
		let [e] = $n([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let i = Math.round(e.bx - e.ax), a = Math.round(e.by - e.ay), o = i > 0 ? "right" : "left", s = Math.abs(a) < Wh ? `${o}, level` : Math.abs(i) < Wh ? `straight ${a > 0 ? "down" : "up"}` : `${a > 0 ? "down" : "up"} and ${o}`, [l, u] = [c(r.from), c(r.to)], d = l === u ? "" : l && u ? `, from ${l} into ${u}` : u ? `, into ${u}` : `, out of ${l}`;
		n.push(`${r.from} ${Uh(r)} ${r.to}: ${s}${d}`);
	}
	return n;
}
// src/skill/layoutReport.ts
var ng = 4, rg = 1.5, ig = 3, ag = 10, og = (e) => new Set(e.map(Math.round)).size, sg = (e) => og(e.map((e) => e.x)), cg = (e) => og(e.map((e) => e.y)), lg = (e) => `${sg(e)} x ${cg(e)}`, ug = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function dg(e, t) {
	let n = zt(e), r = Lt(e.groups), i = new Map([...r.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, r.length + t])]), a = (e) => i.get(e) ?? 0, o = new Map(r.map((e) => [e.id, `"${e.label || e.id}"`])), s = (e) => o.get(e) ?? e, c = (e) => {
		let [t = "", r = ""] = [n.get(e.from) ?? e.from, n.get(e.to) ?? e.to].sort((e, t) => a(e) - a(t));
		return {
			key: Vt(t, r),
			rank: [a(t), a(r)],
			text: t === r ? s(t) : `${s(t)}–${s(r)}`
		};
	}, l = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [c(e), c(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Vt(t.key, r.key), a = l.get(i);
		a ? a.count++ : l.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...l.values()].sort((e, t) => t.count - e.count);
}
function fg(e, t) {
	return e.loop.length > 2 || (t.get(e.to) ?? 0) > (t.get(e.from) ?? 0);
}
function pg(e, t, n) {
	let r = e.find((e) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from), i = r ? Uh(r) : "-->", a = t.root === t.to ? `${t.to}, the node of it declared first` : `${t.to}, from ${t.root}`;
	return `${t.from} ${i} ${t.to} points back, so it does not count for the columns: it closes the loop ${t.loop.join(" → ")}. The layout came into the loop at ${a}, and set it out from left to right in that order: ${t.from} stands at its far end, in column ${n(t.from)}, with ${t.to} in column ${n(t.to)}.`;
}
function mg(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = yf(e), n = Gt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = pn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = $n(Qn(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !tr(e, t) && nr(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? Uh(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${ug(o, s)}), ${sg(i)} columns x ${cg(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = It(e.groups), h = (t) => e.nodes.filter((e) => Bt(m, e.parentId).includes(t)), g = Lt(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0), _ = g.length > 0 && bf(e);
	if (g.length > 0 && p.push(`layout: zones ${_ ? "placed freely" : "in shared columns"}, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${lg(t)}`).join(", ")}`), g.length > 0 && f > 0) {
		let t = dg(e, l), n = t.slice(ag), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, ag).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * rg && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that no connection puts in order are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let n = e.nodes.filter((e) => e.parentId === t.id).flatMap((e) => r(e.id));
		n.length >= ng && sg(n) === 1 && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${n.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => Math.round(e.x)))].sort((e, t) => e - t), b = (e) => y.indexOf(Math.round(t.nodes[e]?.x ?? NaN)) + 1, x = new Map(e.nodes.map((e, t) => [e.id, t])), S = /* @__PURE__ */ new Set();
	for (let t of Cf(e)) {
		let e = Vt(t.from, t.to);
		!S.has(e) && fg(t, x) && (S.add(e), v.push({
			code: "back-edge",
			message: pg(n, t, b)
		}));
	}
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, ig).join("; ")}${f > ig ? "; and more" : ""}. Swapping the declarations of two nodes that share a column often removes a crossing. In a large diagram, leave the rest once the zones stand in the order you mean.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var hg = d, gg = 14, _g = 16, vg = 414, yg = 180, bg = 2, xg = 4, Sg = 4, Cg = 202, wg = {
	withLabel: 54,
	bare: 26
}, Tg = 18, Eg = 15, Dg = 12.5, Og = 440, kg = 15;
function Ag(e) {
	let t = v(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => qm(e, Dg, Og, "mono", hg)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? qm(o, Dg, 412, "mono", hg) : "", c = s ? 30 : 0, l = (e) => hg(e, Dg, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + xg + 26,
		height: c + 21 + (r.length - 1) * 19 + kg
	};
}
function jg(e) {
	let t = 0;
	for (let n of e) n === "…" && t++;
	return t;
}
function Mg(e, t, n) {
	let r = Jm(e, 14, t, Sg, "normal", hg), i = r.length;
	if (e.includes("\n") || i < 2) return r;
	let a = jg(e);
	if (jg(r.join("")) > a || n >= t) return r;
	let o = r, s = n, c = t;
	for (let t = 0; t < 8; t++) {
		let t = (s + c) / 2, n = Jm(e, 14, t, Sg, "normal", hg);
		n.length <= i && jg(n.join("")) <= a ? (o = n, c = t) : s = t;
	}
	return o;
}
var Ng = .25;
function Pg(e, t) {
	let n = Jm(e, 14, t, Sg, "normal", hg);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => hg(e[e.length - 1] ?? "", 14, "normal") < Ng * t;
	if (!r(n)) return n;
	let i = jg(e);
	for (let a = t - 6; a >= Math.max(Cg, t * .55); a -= 6) {
		let t = Jm(e, 14, a, Sg, "normal", hg);
		if (t.length !== n.length || jg(t.join("")) > i) break;
		if (!r(t)) return t;
	}
	return n;
}
var Fg = (e) => e.reduce((e, t) => Math.max(e, hg(t, 14, "normal")), 0);
function Ig(e, t, n) {
	let r = t > 0 ? (e ? wg.withLabel : wg.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + Tg
	};
	let i = r === void 0 ? _g : r + Eg;
	return {
		offsetY: i,
		height: i + n + _g
	};
}
function Lg(e) {
	let t = Rg(e), n = e.code ? v(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: jg((t?.descLines ?? []).join("")) > jg(e.description ?? ""),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function Rg(e) {
	let t = e.code ? Ag(e.code) : void 0, n = e.label ? qm(e.label, 15, vg, "bold", hg) : "", r = n ? hg(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + bg : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : gg, l = (e) => Math.max(t ? yg : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? Fg(e) + bg : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(vg, s - bg);
		u = Mg(e.description, t, Cg), u = Pg(e.description, Math.max(s, Fg(u) + bg) - bg);
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = Ig(n !== "", u.length, t?.height), p = l(u), m = {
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
var zg = (e, t, n, r) => qm(e, t, n, r) !== e;
function Bg(e, t) {
	let n = [], r = G.width;
	for (let t of e.nodes) Ym(t.label, 14, r, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && zg(t.sub, 11.5, r) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && zg(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && Ym(r.label, Zm.size, Qm(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		for (let e of t.states) e.badge && zg(e.badge, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e.target,
			text: e.badge
		});
		for (let e of t.statics) e.label && zg(e.label, 11.5, 188) && n.push({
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
			}, i = Lg(e);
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
var Vg = 3, Hg = (e) => `step ${e.index + 1} "${e.title}"`, Ug = (e) => `animate ${e.from} ${Uh(e)} ${e.to}`;
function Wg(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${Hg(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${e.from} ${t ? Uh(t) : "-->"} ${e.to} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function Gg(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${Hg(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${Hg(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${Hg(t)}: ${Ug(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${Hg(t)}: ${Ug(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= Vg && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? yf(e) : void 0;
	for (let t of Bg(e, i)) n("text-cut", Wg(t, e));
	return t;
}
// src/skill/check.ts
var Kg = "Usage: node dav-check.mjs [--write] [--detail] [--map] <file.dav>...", qg = [
	"--write",
	"--detail",
	"--map"
], Jg = 0, Yg = 1, Xg = 2;
function Zg(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${y(e, n)}:${r}`;
}
function Qg(e, t, n) {
	return Hh(`${e}:${Zg(t, n.from)}: ${n.severity} ${n.code}: ${Tt(n)}`);
}
function $g(n, r, i, a) {
	let o = e(n, "utf8").replace(/^﻿/, "");
	if (r) {
		let e = At(o);
		e !== o && (t(n, e), o = e);
	}
	let { document: s, diagnostics: c } = _t(o), l = (e) => console.log(Hh(e));
	for (let e of c) l(Qg(n, o, e));
	let u = i && c.length === 0 ? Gg(s) : [];
	for (let e of u) l(`${n}: hint ${e.code}: ${e.message}`);
	if (i && c.length === 0) {
		let { summary: e, notes: t } = mg(s);
		for (let t of e) l(`${n}: ${t}`);
		for (let e of t) l(`${n}: note ${e.code}: ${e.message}`);
	}
	if (a && c.length === 0) for (let e of tg(s)) l(`${n}: map: ${e}`);
	if (c.length === 0 && u.length === 0) {
		let { nodes: e, steps: t } = s, r = Gt(s);
		l(`${n}: ok (${e.length} nodes, ${r.length} edges, ${t.length} steps)`);
	}
	return c.length === 0 && u.length === 0;
}
function e_(e, t = Kg) {
	if (e.includes("--help") || e.includes("-h")) return console.log(t), Jg;
	let n = e.filter((e) => !qg.includes(e));
	if (n.length === 0 || n.some((e) => e.startsWith("-"))) return console.error(t), Xg;
	let r = !0;
	for (let t of n) try {
		let n = (t) => e.includes(t);
		$g(t, n("--write"), n("--detail"), n("--map")) || (r = !1);
	} catch (e) {
		return console.error(`${t}: ${e instanceof Error ? e.message : String(e)}`), Xg;
	}
	return r ? Jg : Yg;
}
// src/skill/checkEntry.ts
process.exitCode = e_(process.argv.slice(2));
