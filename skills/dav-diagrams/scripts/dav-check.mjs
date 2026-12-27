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
function ee(e, t) {
	return `${e}->${t}`;
}
function te(e, t, n) {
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
}, V = {
	node: /* @__PURE__ */ new Set([
		"badge",
		"visible",
		"color"
	]),
	group: /* @__PURE__ */ new Set(["color"])
}, ne = {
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
}, re = new Set(F);
// src/dsl/suggest.ts
function ie(e, t) {
	let n, r = 3, i = e.toLowerCase();
	for (let e of t) {
		let t = e.length <= 3 ? 1 : 2, a = ae(i, e);
		a <= t && a < r && (n = e, r = a);
	}
	return n;
}
function ae(e, t) {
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
var oe = 1024, H = 0, se = class {
	constructor(e, t) {
		this.from = e, this.to = t;
	}
}, U = class {
	constructor(e = {}) {
		this.id = H++, this.perNode = !!e.perNode, this.deserialize = e.deserialize || (() => {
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
U.closedBy = new U({ deserialize: (e) => e.split(" ") }), U.openedBy = new U({ deserialize: (e) => e.split(" ") }), U.group = new U({ deserialize: (e) => e.split(" ") }), U.isolate = new U({ deserialize: (e) => {
	if (e && e != "rtl" && e != "ltr" && e != "auto") throw RangeError("Invalid value for isolate: " + e);
	return e || "auto";
} }), U.contextHash = new U({ perNode: !0 }), U.lookAhead = new U({ perNode: !0 }), U.mounted = new U({ perNode: !0 });
var ce = class {
	constructor(e, t, n, r = !1) {
		this.tree = e, this.overlay = t, this.parser = n, this.bracketed = r;
	}
	static get(e) {
		return e && e.props && e.props[U.mounted.id];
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
			let t = this.prop(U.group);
			return t ? t.indexOf(e) > -1 : !1;
		}
		return this.id == e;
	}
	static match(e) {
		let t = Object.create(null);
		for (let n in e) for (let r of n.split(" ")) t[r] = e[n];
		return (e) => {
			for (let n = e.prop(U.group), r = -1; r < (n ? n.length : 0); r++) {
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
}, W = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakMap(), K;
(function(e) {
	e[e.ExcludeBuffers = 1] = "ExcludeBuffers", e[e.IncludeAnonymous = 2] = "IncludeAnonymous", e[e.IgnoreMounts = 4] = "IgnoreMounts", e[e.IgnoreOverlays = 8] = "IgnoreOverlays", e[e.EnterBracketed = 16] = "EnterBracketed";
})(K ||= {});
var q = class e {
	constructor(e, t, n, r, i) {
		if (this.type = e, this.children = t, this.positions = n, this.length = r, this.props = null, i && i.length) {
			this.props = Object.create(null);
			for (let [e, t] of i) this.props[typeof e == "number" ? e : e.id] = t;
		}
	}
	toString() {
		let e = ce.get(this);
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
		let r = new Ce(W.get(this) || this.topNode);
		return r.moveTo(e, t), W.set(this, r._tree), r;
	}
	get topNode() {
		return new _e(this, 0, 0, null);
	}
	resolve(e, t = 0) {
		let n = he(W.get(this) || this.topNode, e, t, !1);
		return W.set(this, n), n;
	}
	resolveInner(e, t = 0) {
		let n = he(G.get(this) || this.topNode, e, t, !0);
		return G.set(this, n), n;
	}
	resolveStack(e, t = 0) {
		return Se(this, e, t);
	}
	iterate(e) {
		let { enter: t, leave: n, from: r = 0, to: i = this.length } = e, a = e.mode || 0, o = (a & K.IncludeAnonymous) > 0;
		for (let e = this.cursor(a | K.IncludeAnonymous);;) {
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
		return this.children.length <= 8 ? this : Oe(ue.none, this.children, this.positions, 0, this.children.length, 0, this.length, (t, n, r) => new e(this.type, t, n, r, this.propValues), t.makeTree || ((t, n, r) => new e(ue.none, t, n, r)));
	}
	static build(e) {
		return Te(e);
	}
};
q.empty = new q(ue.none, [], [], 0);
var fe = class e {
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
}, pe = class e {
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
	let i = r ? 0 : K.IgnoreOverlays;
	if (r) for (let r = e, a = r.parent; a; r = a, a = r.parent) r instanceof _e && r.index < 0 && a.enter(t, n, i)?.from != r.from && (e = a);
	for (;;) {
		let r = e.enter(t, n, i);
		if (!r) return e;
		e = r;
	}
}
var ge = class {
	cursor(e = 0) {
		return new Ce(this, e);
	}
	getChild(e, t = null, n = null) {
		let r = J(this, e, t, n);
		return r.length ? r[0] : null;
	}
	getChildren(e, t = null, n = null) {
		return J(this, e, t, n);
	}
	resolve(e, t = 0) {
		return he(this, e, t, !1);
	}
	resolveInner(e, t = 0) {
		return he(this, e, t, !0);
	}
	matchContext(e) {
		return Y(this.parent, e);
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
				if (a & K.EnterBracketed && l instanceof q && (d = ce.get(l)) && !d.overlay && d.bracketed && r >= u && r <= u + l.length || me(i, r, u, u + l.length)) {
					if (l instanceof pe) {
						if (a & K.ExcludeBuffers) continue;
						let e = l.findChild(0, l.buffer.length, n, r - u, i);
						if (e > -1) return new ye(new ve(o, l, t, u), null, e);
					} else if (a & K.IncludeAnonymous || !l.type.isAnonymous || we(l)) {
						let s;
						if (!(a & K.IgnoreMounts) && (s = ce.get(l)) && !s.overlay) return new e(s.tree, u, t, o);
						let c = new e(l, u, t, o);
						return a & K.IncludeAnonymous || !c.type.isAnonymous ? c : c.nextChild(n < 0 ? l.children.length - 1 : 0, n, r, i, a);
					}
				}
			}
			if (a & K.IncludeAnonymous || !o.type.isAnonymous || (t = o.index >= 0 ? o.index + n : n < 0 ? -1 : o._parent._tree.children.length, o = o._parent, !o)) return null;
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
		if (!(r & K.IgnoreOverlays) && (i = ce.get(this._tree)) && i.overlay) {
			let a = t - this.from, o = r & K.EnterBracketed && i.bracketed;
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
function J(e, t, n, r) {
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
function Y(e, t, n = t.length - 1) {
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
}, ye = class e extends ge {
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
		if (r & K.ExcludeBuffers) return null;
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
		return new q(this.type, e, t, this.to - this.from);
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
	let r = n instanceof _e && n.index < 0 ? null : n.parent, i = e.slice();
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
	for (let e = r instanceof _e ? r : r.context.parent; e; e = e.parent) if (e.index < 0) {
		let a = e.parent;
		(i ||= [r]).push(a.resolve(t, n)), e = a;
	} else {
		let a = ce.get(e.tree);
		if (a && a.overlay && a.overlay[0].from <= t && a.overlay[a.overlay.length - 1].to >= t) {
			let o = new _e(a.tree, a.overlay[0].from + e.from, -1, e);
			(i ||= [r]).push(he(o, t, n, !1));
		}
	}
	return i ? be(i) : r;
}
var Ce = class {
	get name() {
		return this.type.name;
	}
	constructor(e, t = 0) {
		if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = t & ~K.EnterBracketed, e instanceof _e) this.yieldNode(e);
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
		return this.buffer ? n & K.ExcludeBuffers ? !1 : this.enterChild(1, e, t) : this.yield(this._tree.enter(e, t, n));
	}
	parent() {
		if (!this.buffer) return this.yieldNode(this.mode & K.IncludeAnonymous ? this._tree._parent : this._tree.parent);
		if (this.stack.length) return this.yieldBuf(this.stack.pop());
		let e = this.mode & K.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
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
			if (this.mode & K.IncludeAnonymous || e instanceof pe || !e.type.isAnonymous || we(e)) return !1;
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
		if (!this.buffer) return Y(this.node.parent, e);
		let { buffer: t } = this.buffer, { types: n } = t.set;
		for (let r = e.length - 1, i = this.stack.length - 1; r >= 0; i--) {
			if (i < 0) return Y(this._tree, e, r);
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
	return e.children.some((e) => e instanceof pe || !e.type.isAnonymous || we(e));
}
function Te(e) {
	let { buffer: t, nodeSet: n, maxBufferLength: r = oe, reused: i = [], minRepeatType: a = n.types.length } = e, o = Array.isArray(t) ? new fe(t, t.length) : t, s = n.types, c = 0, l = 0;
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
			E = new pe(t, C - D.start, n), O = D.start - e;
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
			i.push(new pe(t, s[2] - r, n)), a.push(r - e);
		}
	}
	function f(e) {
		return (t, n, r) => {
			let i = 0, a = t.length - 1, o, s;
			if (a >= 0 && (o = t[a]) instanceof q) {
				if (!a && o.type == e && o.length == r) return o;
				(s = o.prop(U.lookAhead)) && (i = n[a] + o.length + s - r);
			}
			let c = 0;
			for (let e = 0; e < t.length; e++) if (t[e] instanceof q) {
				c = t[e].prop(U.contextHash) ?? 0;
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
			let e = [U.contextHash, a];
			o = o ? [e].concat(o) : [e];
		}
		if (i > 25) {
			let e = [U.lookAhead, i];
			o = o ? [e].concat(o) : [e];
		}
		return new q(e, t, n, r, o);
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
	return new q(s[e.topID], _.reverse(), v.reverse(), y);
}
var Ee = /* @__PURE__ */ new WeakMap();
function De(e, t) {
	if (!e.isAnonymous || t instanceof pe || t.type != e) return 1;
	let n = Ee.get(t);
	if (n == null) {
		n = 1;
		for (let r of t.children) {
			if (r.type != e || !(r instanceof q)) {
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
		return typeof e == "string" && (e = new Ae(e)), n = n ? n.length ? n.map((e) => new se(e.from, e.to)) : [new se(0, 0)] : [new se(0, e.length)], this.createParse(e, t || [], n);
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
new U({ perNode: !0 });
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
		X(this.data, e, t, this.id, n.data, n.tokenPrecTable);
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
			if (X(this.data, e, t, 0, this.data, this.precTable), e.token.value > -1) break;
			if (this.elseToken == null) return;
			if (n || r++, i == null) break;
			e.reset(i, e.token);
		}
		r && (e.reset(n, e.token), e.acceptToken(this.elseToken, r));
	}
};
Be.prototype.contextual = ze.prototype.fallback = ze.prototype.extend = !1;
function X(e, t, n, r, i, a) {
	let o = 0, s = 1 << r, { dialect: c } = n.p.parser;
	e: for (; (s & e[o]) != 0;) {
		let n = e[o + 1];
		for (let r = o + 3; r < n; r += 2) if ((e[r + 1] & s) > 0) {
			let n = e[r];
			if (c.allows(n) && (t.token.value == -1 || t.token.value == n || He(n, t.token.value, i, a))) {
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
function Ve(e, t, n) {
	for (let r = t, i; (i = e[r]) != 65535; r++) if (i == n) return r - t;
	return -1;
}
function He(e, t, n, r) {
	let i = Ve(n, r, t);
	return i < 0 || Ve(n, r, e) < i;
}
var Ue = typeof process < "u" && process.env && /\bparse\b/.test(process.env.LOG), We = null;
function Ge(e, t, n) {
	let r = e.cursor(K.IncludeAnonymous);
	for (r.moveTo(t);;) if (!(n < 0 ? r.childBefore(t) : r.childAfter(t))) for (;;) {
		if ((n < 0 ? r.to < t : r.from > t) && !r.type.isError) return n < 0 ? Math.max(0, Math.min(r.to - 1, t - 25)) : Math.min(e.length, Math.max(r.from + 1, t + 25));
		if (n < 0 ? r.prevSibling() : r.nextSibling()) break;
		if (!r.parent()) return n < 0 ? 0 : e.length;
	}
}
var Ke = class {
	constructor(e, t) {
		this.fragments = e, this.minRepeat = t, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
	}
	nextFragment() {
		let e = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
		if (e) {
			for (this.safeFrom = e.openStart ? Ge(e.tree, e.from + e.offset, 1) - e.offset : e.from, this.safeTo = e.openEnd ? Ge(e.tree, e.to + e.offset, -1) - e.offset : e.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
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
			if (i instanceof q) {
				let n = a > this.lastRepeatPos && i.type.id >= this.minRepeat;
				if (a == e || n) {
					let t = a + i.length, r;
					if (a >= this.safeFrom && t <= this.safeTo && (!(r = i.prop(U.lookAhead)) || t + r < this.fragment.to) && (n && (this.lastRepeat = i, this.lastRepeatPos = a), a == e)) return i;
				}
				this.index[t]++, a + i.length >= Math.max(this.safeFrom, e) && (this.trees.push(i), this.start.push(a), this.index.push(0));
			} else this.index[t]++, this.nextStart = a + i.length;
		}
	}
}, qe = class {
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
				if (o[s + 1] == 1) s = Qe(o, s + 2);
				else {
					r == 0 && o[s + 1] == 2 && (r = this.putAction(Qe(o, s + 2), t, n, r));
					break;
				}
			}
			o[s] == t && (r = this.putAction(Qe(o, s + 1), t, n, r));
		}
		return r;
	}
}, Je = class {
	constructor(e, t, n, r) {
		this.parser = e, this.input = t, this.ranges = r, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Re(t, r), this.tokens = new qe(e, this.stream), this.topTerm = e.top[1];
		let { from: i } = r[0];
		this.stacks = [je.start(this, e.top[0], i)], this.fragments = n.length && this.stream.end - i > e.bufferLength * 4 ? new Ke(n, e.minRepeatTerm) : null;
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
			let e = r && $e(r);
			if (e) return Ue && console.log("Finish with " + this.stackID(e)), this.stackToTree(e);
			if (this.parser.strict) throw Ue && r && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), SyntaxError("No parse at " + t);
			this.recovering ||= 5;
		}
		if (this.recovering && r) {
			let e = this.stoppedAt != null && r[0].pos > this.stoppedAt ? r[0] : this.runRecovery(r, i, n);
			if (e) return Ue && console.log("Force-finish " + this.stackID(e)), this.stackToTree(e.forceAll());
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
			if (o > -1 && n.length && (!i || (n.prop(U.contextHash) || 0) == a)) return e.useNode(n, o, t), n;
			if (n.children.length == 0 || n.positions[0] > 0) break;
			let s = n.children[0];
			if (s instanceof q && (!r || s.type.id >= this.parser.minRepeatTerm)) n = s;
			else break;
		}
		return null;
	}
	advanceStack(e, t, n) {
		let r = e.pos, { parser: i } = this, a = Ue ? this.stackID(e) + " -> " : "";
		if (this.stoppedAt != null && r > this.stoppedAt) return e.forceReduce() ? e : null;
		if (this.fragments) {
			let t = e.reducePos < r && e.buffer.length && e.buffer[e.buffer.length - 2] <= e.reducePos && this.fragments.lastRepeatPos == e.reducePos && this.tryReuse(e, e.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(e, r, this.fragments.nodeAt(r), !1);
			if (t) return Ue && console.log(a + this.stackID(e) + ` (via reuse of ${i.getName(t.type.id)})`), !0;
		}
		let o = i.stateSlot(e.state, 4);
		if (o > 0) return e.reduce(o), Ue && console.log(a + this.stackID(e) + ` (via always-reduce ${i.getName(o & 65535)})`), !0;
		if (e.stack.length >= 8400) for (; e.stack.length > 6e3 && e.forceReduce(););
		let s = this.tokens.getActions(e);
		for (let o = 0; o < s.length;) {
			let c = s[o++], l = s[o++], u = s[o++], d = o == s.length || !n, f = d ? e : e.split(), p = this.tokens.mainToken;
			if (f.apply(c, l, p ? p.start : f.pos, u), Ue && console.log(a + this.stackID(f) + ` (via ${c & 65536 ? `reduce of ${i.getName(c & 65535)}` : "shift"} for ${i.getName(l)} @ ${r}${f == e ? "" : ", split"})`), d) return !0;
			f.pos > r ? t.push(f) : n.push(f);
		}
		return !1;
	}
	advanceFully(e, t) {
		let n = e.pos;
		for (;;) {
			if (!this.advanceStack(e, null, null)) return !1;
			if (e.pos > n) return Ye(e, t), !0;
		}
	}
	runRecovery(e, t, n) {
		let r = null, i = !1;
		for (let a = 0; a < e.length; a++) {
			let o = e[a], s = t[a << 1], c = t[(a << 1) + 1], l = Ue ? this.stackID(o) + " -> " : "";
			if (o.deadEnd && (i || (i = !0, o.restart(), Ue && console.log(l + this.stackID(o) + " (restarted)"), this.advanceFully(o, n)))) continue;
			let u = o.split(), d = l;
			for (let e = 0; e < 10 && u.forceReduce() && (Ue && console.log(d + this.stackID(u) + " (via force-reduce)"), !this.advanceFully(u, n)); e++) Ue && (d = this.stackID(u) + " -> ");
			for (let e of o.recoverByInsert(s)) Ue && console.log(l + this.stackID(e) + " (via recover-insert)"), this.advanceFully(e, n);
			this.stream.end > o.pos ? (c == o.pos && (c++, s = 0), o.recoverByDelete(s, c), Ue && console.log(l + this.stackID(o) + ` (via recover-delete ${this.parser.getName(s)})`), Ye(o, n)) : (!r || r.score < u.score) && (r = u);
		}
		return r;
	}
	stackToTree(e) {
		return e.close(), q.build({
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
		let t = (We ||= /* @__PURE__ */ new WeakMap()).get(e);
		return t || We.set(e, t = String.fromCodePoint(this.nextStackID++)), t + e;
	}
};
function Ye(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (r.pos == e.pos && r.sameState(e)) {
			t[n].score < e.score && (t[n] = e);
			return;
		}
	}
	t.push(e);
}
var Xe = class {
	constructor(e, t, n) {
		this.source = e, this.flags = t, this.disabled = n;
	}
	allows(e) {
		return !this.disabled || this.disabled[e] == 0;
	}
}, Ze = class e extends ke {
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
			typeof e == "string" && (e = U[e]);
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
		}))), e.propSources && (this.nodeSet = this.nodeSet.extend(...e.propSources)), this.strict = !1, this.bufferLength = oe;
		let a = Fe(e.tokenData);
		this.context = e.context, this.specializerSpecs = e.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
		for (let e = 0; e < this.specializerSpecs.length; e++) this.specialized[e] = this.specializerSpecs[e].term;
		this.specializers = this.specializerSpecs.map(et), this.states = Fe(e.states, Uint32Array), this.data = Fe(e.stateData), this.goto = Fe(e.goto), this.maxTerm = e.maxTerm, this.tokenizers = e.tokenizers.map((e) => typeof e == "number" ? new ze(a, e) : e), this.topRules = e.topRules, this.dialects = e.dialects || {}, this.dynamicPrecedences = e.dynamicPrecedences || null, this.tokenPrecTable = e.tokenPrec, this.termNames = e.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
	}
	createParse(e, t, n) {
		let r = new Je(this, e, t, n);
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
				if (n[i + 1] == 1) a = n[i = Qe(n, i + 2)];
				else if (n[i + 1] == 2) return Qe(n, i + 2);
				else break;
			}
			if (a == t || a == 0) return Qe(n, i + 1);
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
				if (this.data[n + 1] == 1) n = Qe(this.data, n + 2);
				else break;
			}
			r = t(Qe(this.data, n + 1));
		}
		return r;
	}
	nextStates(e) {
		let t = [];
		for (let n = this.stateSlot(e, 1);; n += 3) {
			if (this.data[n] == 65535) {
				if (this.data[n + 1] == 1) n = Qe(this.data, n + 2);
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
			return n.specializers[r] = et(a), a;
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
		return new Xe(e, n, r);
	}
	static deserialize(t) {
		return new e(t);
	}
};
function Qe(e, t) {
	return e[t] | e[t + 1] << 16;
}
function $e(e) {
	let t = null;
	for (let n of e) {
		let e = n.p.stoppedAt;
		(n.pos == n.p.stream.end || e != null && n.pos > e) && n.p.parser.stateFlag(n.state, 2) && (!t || t.score < n.score) && (t = n);
	}
	return t;
}
function et(e) {
	if (e.external) {
		let t = +!!e.extend;
		return (n, r) => e.external(n, r) << 1 | t;
	}
	return e.get;
}
// src/dsl/grammar/dav.grammar
var tt = {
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
}, nt = Ze.deserialize({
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
		get: (e) => tt[e] || -1
	}],
	tokenPrec: 0
}), rt = /* @__PURE__ */ new Set([
	"String",
	"Number",
	"Color",
	"Identifier",
	"Boolean"
]);
function it(e) {
	return nt.parse(e);
}
function at(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) t.push(n);
	return t;
}
function ot(e) {
	for (let t = e.firstChild; t; t = t.nextSibling) if (rt.has(t.name)) return t;
	return null;
}
function Z(e, t) {
	return e.slice(t.from, t.to);
}
function st(e) {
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
function ct(e) {
	let t = e.startsWith("```"), n = e.length >= (t ? 6 : 3) && e.endsWith("```");
	return O(e.slice(t ? 3 : 0, n ? -3 : void 0));
}
// src/dsl/attributes.ts
var lt = {
	string: "\"...\"",
	bool: "true | false",
	color: M.join(" | "),
	stateColor: [...M, P].join(" | "),
	icon: A.join(" | "),
	border: I.join(" | "),
	mount: R.join(" | ")
};
function ut(e, t, n) {
	let { value: r, invalid: i } = st(Z(e, t));
	for (let e of i) {
		let r = t.from + e.offset;
		n("invalid-escape", "error", {
			from: r,
			to: r + e.sequence.length
		}, { sequence: e.sequence });
	}
	return r;
}
function dt(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	if (t) {
		let a = B[n], o = /* @__PURE__ */ new Set();
		for (let s of t.getChildren("Attribute")) {
			let t = s.getChild("AttrName"), c = ot(s);
			if (!t || !c || t.from === t.to) continue;
			let l = Z(e, t), u = Object.hasOwn(a, l) ? a[l] : void 0;
			if (!u) {
				r("unknown-attribute", "warning", t, {
					name: l,
					owner: n
				});
				continue;
			}
			o.has(l) && r("duplicate-attribute", "warning", t, { name: l }), o.add(l);
			let d = ft(e, l, u, c, r);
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
function ft(e, t, n, r, i) {
	let a = Z(e, r), o = () => {
		i("invalid-attribute-value", "error", r, {
			name: t,
			expected: lt[n]
		});
	};
	switch (n) {
		case "string": return r.name === "String" ? ut(e, r, i) : o();
		case "bool": return r.name === "Boolean" ? a === "true" : o();
		case "color":
		case "stateColor": return r.name !== "Identifier" && r.name !== "Color" ? o() : pt(a, r, n === "stateColor", i);
		case "icon": return r.name === "Identifier" ? mt(a, r, i) : o();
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
function pt(e, t, n, r) {
	let i = e.toLowerCase();
	if (N(i)) return i;
	if (n && i === "none") return P;
	let a = n ? [...M, P] : M;
	r("invalid-color", "error", t, {
		value: e,
		suggestion: (t.name === "Color" ? void 0 : ie(e, a)) ?? "",
		names: a.join(", ")
	});
}
function mt(e, t, n) {
	let r = e.toLowerCase();
	if (j(r)) return r;
	n("unknown-icon", "error", t, {
		icon: e,
		suggestion: ie(e, A) ?? ""
	});
}
// src/dsl/likeRules.ts
function ht(e, t) {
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
function gt(e) {
	return {
		from: e.from,
		to: e.to
	};
}
// src/dsl/analyze.ts
var _t = {
	style: "solid",
	direction: "forward"
}, vt = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/, yt = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;
function bt(e, t) {
	let n = [], r = t.filter((e) => e.code === "syntax-error").map((e) => e.from).sort((e, t) => e - t), i = 0, a = 0, o = !1;
	for (let t of e.split("\n")) {
		let e = a + t.length, s = t.replace(/\r$/, ""), c = vt.test(s), l = c || o ? null : yt.exec(s), u = l && !re.has(l[1] ?? "") ? l : null, d = s.replace(/\/\/.*$/, "").trim();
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
function xt(e) {
	let t = new St(e).run(), n = e, r = [];
	for (let e = 0; e < 3; e++) {
		let e = bt(n, t.diagnostics);
		if (e.length === 0) break;
		for (let { start: t, end: i, error: a } of e) n = n.slice(0, t) + n.slice(t, i).replace(/[^\r]/g, " ") + n.slice(i), r.push(a);
		t = new St(n).run();
	}
	return r.length === 0 || (t.diagnostics.push(...r), t.diagnostics.sort((e, t) => e.from - t.from || e.to - t.to)), t;
}
var St = class {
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
		let e = it(this.text).topNode;
		this.collectSyntaxErrors(e);
		for (let t of at(e)) switch (t.name) {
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
			let e = n.to > n.from ? Z(this.text, n) : /^\S+/.exec(this.text.slice(n.from))?.[0] ?? "", i = (e) => (e.length > 24 ? `${e.slice(0, 24)}…` : e).split("\n")[0] ?? "", a = n.node.prevSibling, o = n.node.parent?.name === "Code" && !n.node.parent.getChild("CodeFence") && a?.name === "String" && e.startsWith("\"") && !this.text.slice(a.to, n.from).includes("\n") ? Z(this.text, a) : void 0;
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
		let r = Z(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "group"), a = {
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
		let l = e.getChild("Like")?.getChild("Identifier") ?? void 0, u = l ? Z(this.text, l) : void 0;
		l && u !== void 0 && this.references.push({
			id: u,
			range: gt(l),
			allowed: ["group"]
		});
		let d = this.declare({
			kind: "group",
			id: r,
			from: e.from,
			to: e.to,
			idRange: gt(n)
		});
		d && (this.doc.groups.push(a), l && u !== void 0 && this.likeChecks.push({
			group: a,
			target: u,
			range: gt(l)
		}));
		let f = e.getChild("GroupBody");
		if (!f) return;
		let p = d ? r : t;
		for (let e of at(f)) e.name === "Group" ? this.readGroup(e, p) : e.name === "Node" && this.readNode(e, p);
	}
	readNode(e, t) {
		let n = e.getChild("Identifier");
		if (!n) return;
		let r = Z(this.text, n), i = this.readAttributes(e.getChild("Attributes"), "node"), a = {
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
			idRange: gt(n)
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
		for (let e of n ? at(n) : []) switch (e.name) {
			case "Focus":
				for (let n of e.getChildren("Identifier")) {
					let e = Z(this.text, n);
					t.focus.push(e), this.references.push({
						id: e,
						range: gt(n),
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
		let r = Z(this.text, n), i = e.getChild("Attributes"), a = this.readAttributes(i, "state");
		i && i.getChildren("Attribute").length === 0 && this.report("empty-state", "warning", e);
		let o = { target: r }, s = a.value("visible");
		s !== void 0 && (o.visible = s);
		let c = a.value("badge");
		c !== void 0 && (o.badge = c);
		let l = a.value("color");
		l !== void 0 && (o.color = l), t.states.push(o), this.references.push({
			id: r,
			range: gt(n),
			allowed: ["node", "group"]
		}), this.stateChecks.push({
			target: r,
			attrs: a.entries
		});
	}
	readConnection(e, t) {
		let [n, r] = e.getChildren("Identifier"), i = e.getChild("Arrow");
		if (!n || !r || !i) return;
		let a = Z(this.text, i), o = ne[a] ?? _t, [s, c] = "response" in o ? [r, n] : [n, r], l = Z(this.text, s), u = Z(this.text, c);
		l === u && (o.direction === "bidirectional" || "response" in o) && this.report("invalid-self-arrow", "error", i, {
			arrow: a,
			suggestion: o.style === "dashed" ? "..>" : "-->"
		});
		let d = this.readAttributes(e.getChild("Attributes"), t), f = this.readChildString(e, "EdgeLabel"), p = {
			from: l,
			to: u,
			ends: [gt(s), gt(c)],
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
		if (f !== void 0 && (u = !0, T(f.value) || (d = { body: f.value })), l) for (let e of at(l)) {
			if (e.name !== "Code") continue;
			u && this.report("duplicate-code", "warning", e), u = !0;
			let t = this.readCode(e);
			t !== void 0 && (d = t);
		}
		d !== void 0 && (i.code = d), t.animations.push(i), this.referToEnds(n, i);
	}
	readCode(e) {
		let t = e.getChild("CodeLang"), n = e.getChild("String"), r = e.getChild("CodeFence"), i, a;
		if (r ? (n && (i = this.readString(n)), a = ct(Z(this.text, r))) : n && (a = this.readString(n)), a === void 0 || T(a)) return;
		let o = { body: a };
		return t && (o.lang = Z(this.text, t)), i !== void 0 && (o.title = i), o;
	}
	readString(e) {
		return ut(this.text, e, this.reportFn);
	}
	readChildString(e, t) {
		let n = (t ? e.getChild(t) : e)?.getChild("String");
		return n ? this.readString(n) : void 0;
	}
	readDescList(e) {
		if (!e) return [];
		let t = [];
		for (let n of at(e)) if (n.name === "Desc") {
			let e = this.readChildString(n);
			e !== void 0 && t.push(e);
		}
		return t;
	}
	readAttributes(e, t) {
		return dt(this.text, e, t, this.reportFn);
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
			let n = V[t.kind];
			for (let [r, i] of e.attrs) n.has(r) || this.report("attribute-not-applicable", "warning", i.node, {
				name: r,
				kind: t.kind
			});
		}
		if (this.likeChecks.length > 0) {
			let e = this.likeChecks.filter((e) => this.elements.get(e.target)?.kind === "group"), t = ht(new Map(this.doc.groups.map((e) => [e.id, e.parentId])), e.map((e) => ({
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
}, Ct = {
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
}, wt = {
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
}, Tt = {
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
}, Et = {
	ja: "（もしかして \"{value}\"？）",
	en: " (did you mean \"{value}\"?)"
};
Object.keys(Ct.en);
var Dt = {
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
}, Ot = /* @__PURE__ */ new Set([
	"owner",
	"kind",
	"actual",
	"expected"
]);
function kt(e, t = "en") {
	return Ct[t][e.code].replace(/\{(\w+)\}/g, (n, r) => {
		let i = e.args[r] ?? "";
		if (r === "suggestion") return i ? Et[t].replace("{value}", i) : "";
		if (r === "hint") return (Dt[t][i] ?? "").replaceAll("{title}", () => e.args.title ?? "");
		if (r === "reason") {
			let n = wt[t];
			return (n[i] ?? n.relation).replaceAll("{copy}", () => e.args.copy ?? "").replaceAll("{target}", () => e.args.target ?? "");
		}
		return Ot.has(r) ? i.split(/\s*\|\s*/).map((e) => Tt[t][e] ?? e).join(t === "ja" ? "・" : " or ") : i;
	});
}
// src/dsl/format.ts
var At = "  ", jt = /* @__PURE__ */ new Set([
	"GroupBody",
	"StepBody",
	"AnimateBody"
]), Mt = {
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
}, Nt = /* @__PURE__ */ new Set([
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
function Pt(e, t) {
	let n = !1;
	return t.iterate({ enter: (t) => ((t.type.isError || t.name === "String" && e.slice(t.from, t.to).includes("\n")) && (n = !0), !n) }), n;
}
function Ft(e) {
	let t = it(e);
	if (Pt(e, t)) return e;
	let n = [];
	new It(e, n).block(t.topNode, 0);
	let r = e.includes("\r\n") ? "\r\n" : "\n";
	return n.length > 0 ? `${n.join(r)}${r}` : "";
}
var It = class {
	text;
	lines;
	constructor(e, t) {
		this.text = e, this.lines = t;
	}
	block(e, t) {
		let n = At.repeat(t), r = -1, i = !0;
		for (let a of at(e)) {
			let e = a.name === "LineComment";
			if (!e && !Nt.has(a.name)) continue;
			let o = Rt(r >= 0 ? this.text.slice(r, a.from) : "");
			e && r >= 0 && o === 0 ? this.appendToLastLine(` ${Z(this.text, a).trimEnd()}`) : (!i && o >= 2 && this.lines.push(""), e ? this.lines.push(n + Z(this.text, a).trimEnd()) : this.statement(a, t)), r = a.to, i = !1;
		}
	}
	statement(e, t) {
		let n = At.repeat(t);
		if (Lt(e)) {
			e.name === "Code" ? this.verbatimCode(e, n) : this.verbatim(e, n);
			return;
		}
		if (e.name === "Code") {
			this.code(e, n);
			return;
		}
		let r = Object.hasOwn(Mt, e.name) ? Mt[e.name] : void 0;
		if (r) {
			let i = e.getChild(r.body), a = this.inline(e, (e) => !jt.has(e.name)), o = i !== null && at(i).some((e) => e.name !== "{" && e.name !== "}");
			if (!i || !o) {
				this.lines.push(`${n}${a}${r.emptySuffix}`);
				return;
			}
			this.lines.push(`${n}${a} {`), this.block(i, t + 1), this.lines.push(`${n}}`);
		} else this.lines.push(n + this.inline(e, () => !0));
	}
	inline(e, t) {
		let n = [];
		for (let r of at(e)) if (t(r)) switch (r.name) {
			case "Attributes":
				n.push(this.attributes(r));
				break;
			case "EdgeLabel": {
				let e = r.getChild("String");
				n.push(`: ${e ? Z(this.text, e) : "\"\""}`);
				break;
			}
			case "Label":
				n.push(Z(this.text, r));
				break;
			case "Like": {
				let e = r.getChild("Identifier");
				n.push(e ? `like ${Z(this.text, e)}` : Z(this.text, r));
				break;
			}
			case ",": {
				let e = n[n.length - 1];
				e !== void 0 && (n[n.length - 1] = `${e},`);
				break;
			}
			default: n.push(Z(this.text, r));
		}
		return n.join(" ");
	}
	attributes(e) {
		return `[${e.getChildren("Attribute").map((e) => {
			let t = e.getChild("AttrName"), n = ot(e);
			return `${t ? Z(this.text, t) : ""}: ${n ? Z(this.text, n) : ""}`;
		}).join(", ")}]`;
	}
	code(e, t) {
		let n = e.getChild("CodeLang"), r = e.getChild("String"), i = e.getChild("CodeFence"), a = ["code"];
		n && a.push(Z(this.text, n)), r && a.push(Z(this.text, r)), i ? (a.push("```"), this.lines.push(`${t}${a.join(" ")}`), this.fenceBody(i, t)) : this.lines.push(`${t}${a.join(" ")}`);
	}
	verbatimCode(e, t) {
		let n = e.getChild("CodeFence");
		if (!n) {
			this.verbatim(e, t);
			return;
		}
		let r = D(Z(this.text, {
			from: e.from,
			to: n.from
		})), i = r.endsWith("\n"), a = i ? r.replace(/\r?\n$/, "") : r;
		this.verbatimSpan(a, e.from, t), i ? this.lines.push(`${t}\`\`\``) : this.appendToLastLine(" ```"), this.fenceBody(n, t);
	}
	fenceBody(e, t) {
		let n = ct(Z(this.text, e));
		if (n.length > 0) for (let e of n.split("\n")) this.lines.push(e.length > 0 ? `${t}  ${e}` : "");
		this.lines.push(`${t}\`\`\``);
	}
	verbatim(e, t) {
		this.verbatimSpan(Z(this.text, e), e.from, t, zt(e));
	}
	verbatimSpan(e, t, n, r = []) {
		let i = Bt(this.lineAt(t)), a = (e) => r.some((t) => e > t.from && e < t.to), o = !0;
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
function Lt(e) {
	for (let t of at(e)) if (t.name === "LineComment" || !jt.has(t.name) && Lt(t)) return !0;
	return !1;
}
function Rt(e) {
	let t = 0;
	for (let n of e) n === "\n" && t++;
	return t;
}
function zt(e) {
	let t = [];
	for (let n = e.firstChild; n; n = n.nextSibling) n.name === "CodeFence" ? t.push({
		from: n.from,
		to: n.to
	}) : t.push(...zt(n));
	return t;
}
function Bt(e) {
	return /^\s*/.exec(e)?.[0] ?? "";
}
// src/model/zones.ts
function Vt(e) {
	return new Map(e.map((e) => [e.id, e.parentId]));
}
function Ht(e) {
	return e.filter((e) => e.parentId === void 0);
}
function Ut(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.id, n.parentId === void 0 ? n.id : t.get(n.parentId) ?? n.id);
	return t;
}
function Wt(e) {
	let t = Ut(e.groups);
	return new Map(e.nodes.map((e) => [e.id, e.parentId === void 0 ? void 0 : t.get(e.parentId) ?? e.parentId]));
}
function Gt(e, t) {
	let n = [];
	for (let r = t; r !== void 0; r = e.get(r)) n.push(r);
	return n;
}
var Kt = (e, t) => `${e}\u0000${t}`;
// src/model/connections.ts
function qt(e, t) {
	return e <= t ? Kt(e, t) : Kt(t, e);
}
function Jt(e, t, n, r, i, a, o, s) {
	let c = qt(t, n), l = e.get(c);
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
function Yt(e, t = ee(e.from, e.to)) {
	return {
		id: t,
		from: e.from,
		to: e.to,
		style: e.seenSolid ? "solid" : "dashed",
		direction: e.from !== e.to && e.seenForward && e.seenBackward ? "bidirectional" : "forward",
		animated: e.animated
	};
}
function Xt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.steps) {
		for (let e of n.animations) Jt(t, e.from, e.to, e.style, e.direction, "animate");
		for (let e of n.statics) Jt(t, e.from, e.to, e.style, e.direction, "static", e.label, e.color);
	}
	return [...t.values()].map((e) => Yt(e));
}
function Zt(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.steps) {
		for (let e of n.animations) e.from === e.to && t.add(e.from);
		for (let e of n.statics) e.from === e.to && t.add(e.from);
	}
	return t;
}
// src/layout/routerHook.ts
var Qt;
function $t(e) {
	Qt = e;
}
function en() {
	return Qt;
}
function tn(e, t, n) {
	return t.length, {
		take: (r) => Qt?.(e, t[r], n),
		done: () => void 0
	};
}
// src/scene/crossings.ts
var nn = 212;
function rn(e, t, n) {
	return (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x);
}
function an(e, t, n, r) {
	return rn(e, t, n) * rn(e, t, r) < 0 && rn(n, r, e) * rn(n, r, t) < 0;
}
var on = 8, sn = (e) => Math.round(e * on), cn = (e, t) => sn(e) * 33554432 + sn(t);
function ln(e) {
	let t = 0, n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = r.y === i.y;
		if (!e && r.x !== i.x) {
			t += Math.hypot(i.x - r.x, i.y - r.y);
			continue;
		}
		let a = e ? 2 * sn(r.y) : 2 * sn(r.x) + 1, [o, s] = e ? [r.x, i.x] : [r.y, i.y], c = o < s ? [o, s] : [s, o], l = n.get(a);
		l ? l.push(c) : n.set(a, [c]);
	}
	for (let e of n.values()) {
		e.length > 1 && e.sort((e, t) => e[0] - t[0]);
		let n = -1e400;
		for (let [r, i] of e) i > n && (t += i - Math.max(r, n)), n = Math.max(n, i);
	}
	return t;
}
var un = (e, t) => t.x > e.x ? 1 : t.x < e.x ? 2 : t.y > e.y ? 4 : t.y < e.y ? 8 : 0;
function dn(e, t) {
	let n = [], r = (e, t) => Math.abs(e.x - t.x) < 1 / on && Math.abs(e.y - t.y) < 1 / on, i = r(e[0], t[0]) ? e[0] : void 0;
	for (let a = 1; a < e.length; a++) {
		let o = e[a - 1], s = e[a], c = o.y === s.y;
		if (!c && o.x !== s.x) continue;
		let l = (e) => c ? e.x : e.y, u = (e) => Math.abs(c ? e.y - o.y : e.x - o.x), d = Math.sign(l(s) - l(o)), f = [];
		for (let e = 1; e < t.length; e++) {
			let n = t[e - 1], r = t[e];
			if (u(n) >= 1 / on || u(r) >= 1 / on || (l(r) - l(n)) * d <= 0) continue;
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
function fn(e) {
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
				let e = cn(o.x, o.y) * 16 + (un(o, r) | un(o, s));
				i.add(e), t > 2 && a.add(e);
			}
		}
		r += Math.max(0, f / nn - 3);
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
				let n = cn(e, t);
				a === 0 ? o.set(n, !0) : o.has(n) || o.set(n, !1);
			};
			if (n.line !== void 0 && n.line === e.line && (n.from === e.from || n.to === e.to)) {
				let [t, r] = n.from === e.from ? [n.pts, e.pts] : [[...n.pts].reverse(), [...e.pts].reverse()];
				for (let { x: e, y: n } of dn(t, r)) s(e, n);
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
					if (an(n, i, t, r)) {
						let e = rn(t, r, n) / (rn(t, r, n) - rn(t, r, i));
						s(n.x + e * (i.x - n.x), n.y + e * (i.y - n.y));
					}
				}
			}
		}
	}
	let s = 0;
	for (let e of o.values()) e && s++;
	let c = (e) => Math.round(e / nn * 1e3) / 1e3;
	return {
		crossings: s,
		sharedCrossings: o.size - s,
		railBends: i.size,
		railWinds: a.size,
		railLong: r,
		railLen: c(ln(n)),
		railLeft: c(ln(n.filter(([e, t]) => t.x < e.x))),
		y1: Math.log(s + 1) + Math.log(i.size + 1)
	};
}
// src/layout/metrics.ts
var pn = {
	width: 112,
	height: 118
}, mn = {
	width: 54,
	height: 44
}, hn = {
	x: 40,
	y: 40
}, gn = {
	width: 160,
	height: 40
}, _n = 16;
function vn(e, t) {
	let n = Math.max(b(e, 14, "bold"), t ? b(t, i) : 0), r = Math.ceil((n - pn.width) / _n);
	return Math.min(176, pn.width + _n * Math.max(0, r));
}
function yn(e) {
	if (!e) return 0;
	let t = Math.min(188, b(e, r)) + xn - (pn.width - 44);
	return Math.max(0, Math.ceil(t / _n)) * _n;
}
var bn = (e) => e > 1 ? 24 * e + 8 : 0, xn = 28;
function Sn(e, t = !1) {
	return Math.ceil(b(e, 16) + 14 + (t ? 22 : 0) + 12);
}
function Cn(e, t = !1) {
	let n = Math.min(350, Sn(e, t));
	return Math.ceil(n / 2) * 2;
}
function wn(e) {
	return b(e, 16);
}
function Tn(e, t, n = !1) {
	return e > Math.max(40, t - 14 - (n ? 22 : 0) - 4) ? 38 : 18;
}
function En(e, t) {
	let n = t === "screen" || t === "modal" ? mn : {
		width: 44,
		height: 44
	};
	return {
		x: e.x + (e.width - n.width) / 2,
		y: e.y + 50 - n.height / 2,
		...n
	};
}
function Dn() {
	return Object.create(null);
}
function On(e, t) {
	return e.x < t.x + t.width && t.x < e.x + e.width && e.y < t.y + t.height && t.y < e.y + e.height;
}
function kn(e) {
	let t = e[0];
	if (!t) return {
		...hn,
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
// src/layout/flow/standing.ts
var An = 1e-6, jn = 1e-9, Mn = class {
	nv = 0;
	m = 0;
	places = /* @__PURE__ */ new Float64Array();
	roomN = 0;
	roomM = 0;
	tail = /* @__PURE__ */ new Int32Array();
	head = /* @__PURE__ */ new Int32Array();
	len = /* @__PURE__ */ new Float64Array();
	weight = /* @__PURE__ */ new Float64Array();
	outStart = /* @__PURE__ */ new Int32Array();
	outEdge = /* @__PURE__ */ new Int32Array();
	outHead = /* @__PURE__ */ new Int32Array();
	inStart = /* @__PURE__ */ new Int32Array();
	inEdge = /* @__PURE__ */ new Int32Array();
	inTail = /* @__PURE__ */ new Int32Array();
	ints = /* @__PURE__ */ new Int32Array();
	floats = /* @__PURE__ */ new Float64Array();
	keptInts = /* @__PURE__ */ new Int32Array();
	keptFloats = /* @__PURE__ */ new Float64Array();
	usedInts = /* @__PURE__ */ new Int32Array();
	usedFloats = /* @__PURE__ */ new Float64Array();
	keptUsedInts = /* @__PURE__ */ new Int32Array();
	keptUsedFloats = /* @__PURE__ */ new Float64Array();
	part = /* @__PURE__ */ new Int32Array();
	first = /* @__PURE__ */ new Int32Array();
	last = /* @__PURE__ */ new Int32Array();
	after = /* @__PURE__ */ new Int32Array();
	par = /* @__PURE__ */ new Int32Array();
	parEdge = /* @__PURE__ */ new Int32Array();
	child = /* @__PURE__ */ new Int32Array();
	next = /* @__PURE__ */ new Int32Array();
	prev = /* @__PURE__ */ new Int32Array();
	cut = /* @__PURE__ */ new Float64Array();
	mark = /* @__PURE__ */ new Int32Array();
	stamp = 0;
	list = /* @__PURE__ */ new Int32Array();
	count = /* @__PURE__ */ new Int32Array();
	way = /* @__PURE__ */ new Int32Array();
	wayLength = 0;
	queue = /* @__PURE__ */ new Int32Array();
	queued = /* @__PURE__ */ new Uint8Array();
	waiting = 0;
	carries = /* @__PURE__ */ new Uint8Array();
	take(e, t, n) {
		let { nv: r, m: i } = e;
		(r > this.roomN || i > this.roomM) && this.grow(r, i), this.nv = r, this.m = i;
		let { ints: a, floats: o } = this;
		this.part = a.subarray(0, r), this.first = a.subarray(r, 2 * r), this.last = a.subarray(2 * r, 3 * r), this.after = a.subarray(3 * r, 4 * r), this.par = a.subarray(4 * r, 5 * r), this.parEdge = a.subarray(5 * r, 6 * r), this.child = a.subarray(6 * r, 7 * r), this.next = a.subarray(7 * r, 8 * r), this.prev = a.subarray(8 * r, 9 * r), this.places = o.subarray(0, r), this.cut = o.subarray(r, r + i), this.usedInts = a.subarray(0, 9 * r), this.usedFloats = o.subarray(0, r + i), this.keptUsedInts = this.keptInts.subarray(0, 9 * r), this.keptUsedFloats = this.keptFloats.subarray(0, r + i), this.tail.set(e.tail.subarray(0, i)), this.head.set(e.head.subarray(0, i)), this.len.set(e.len.subarray(0, i)), this.weight.set(e.weight.subarray(0, i)), this.outStart.set(e.outStart.subarray(0, r + 1)), this.outEdge.set(e.outEdge.subarray(0, i)), this.outHead.set(e.outHead.subarray(0, i)), this.inStart.set(e.inStart.subarray(0, r + 1)), this.inEdge.set(e.inEdge.subarray(0, i)), this.inTail.set(e.inTail.subarray(0, i));
		let { part: s, first: c, last: l, after: u } = this;
		for (let e = 0; e < r; e++) s[e] = e, c[e] = e, l[e] = e, u[e] = -1;
		this.par.set(n.par.subarray(0, r)), this.parEdge.set(n.parEdge.subarray(0, r)), this.child.set(n.child.subarray(0, r)), this.next.set(n.next.subarray(0, r)), this.prev.set(n.prev.subarray(0, r)), this.places.set(t.subarray(0, r)), this.cut.set(n.cut.subarray(0, i)), this.queued.fill(0, 0, i), this.waiting = 0;
	}
	grow(e, t) {
		let n = Math.max(e, 2 * this.roomN), r = Math.max(t, 2 * this.roomM);
		this.roomN = n, this.roomM = r, this.tail = new Int32Array(r), this.head = new Int32Array(r), this.len = new Float64Array(r), this.weight = new Float64Array(r), this.outStart = new Int32Array(n + 1), this.outEdge = new Int32Array(r), this.outHead = new Int32Array(r), this.inStart = new Int32Array(n + 1), this.inEdge = new Int32Array(r), this.inTail = new Int32Array(r), this.ints = new Int32Array(9 * n), this.floats = new Float64Array(n + r), this.keptInts = new Int32Array(9 * n), this.keptFloats = new Float64Array(n + r), this.mark = new Int32Array(n), this.stamp = 0, this.list = new Int32Array(n), this.count = new Int32Array(n), this.way = new Int32Array(n), this.queue = new Int32Array(r), this.queued = new Uint8Array(r), this.carries = new Uint8Array(r);
	}
	begin() {
		this.keptInts.set(this.usedInts), this.keptFloats.set(this.usedFloats);
	}
	restore() {
		this.usedInts.set(this.keptUsedInts), this.usedFloats.set(this.keptUsedFloats);
		let { queue: e, queued: t } = this;
		for (let n = 0; n < this.waiting; n++) t[e[n]] = 0;
		this.waiting = 0;
	}
	nextStamp() {
		return this.stamp >= 2e9 && (this.mark.fill(0), this.stamp = 0), this.stamp++, this.stamp;
	}
	attach(e, t, n) {
		let { child: r, next: i, prev: a } = this, o = r[t];
		this.par[e] = t, this.parEdge[e] = n, a[e] = -1, i[e] = o, o >= 0 && (a[o] = e), r[t] = e;
	}
	detach(e) {
		let { child: t, next: n, prev: r } = this, i = r[e], a = n[e];
		i >= 0 ? n[i] = a : t[this.par[e]] = a, a >= 0 && (r[a] = i);
	}
	below(e) {
		let { list: t, child: n, next: r } = this;
		t[0] = e;
		let i = 1;
		for (let e = 0; e < i; e++) for (let a = n[t[e]]; a >= 0; a = r[a]) t[i++] = a;
		return i;
	}
	wayBetween(e, t) {
		let { par: n, mark: r, way: i } = this, a = this.nextStamp();
		for (let t = e; t >= 0; t = n[t]) r[t] = a;
		let o = t;
		for (; r[o] !== a;) o = n[o];
		let s = 0;
		for (let t = e; t !== o; t = n[t]) i[s++] = t;
		let c = s;
		for (let e = t; e !== o; e = n[e]) i[s++] = e;
		return this.wayLength = s, c;
	}
	move(e, t, n, r) {
		let { list: i, mark: a, part: o, first: s, after: c, places: l, len: u, queue: d, queued: f } = this, { outStart: p, outEdge: m, outHead: h, inStart: g, inEdge: _, inTail: v } = this, y = this.below(e), b = this.nextStamp();
		for (let e = 0; e < y; e++) a[i[e]] = b;
		for (let e = 0; e < y; e++) for (let n = s[i[e]]; n >= 0; n = c[n]) l[n] = l[n] + t;
		for (let e = 0; e < y; e++) {
			let y = i[e];
			for (let e = s[y]; e >= 0; e = c[e]) {
				let i = l[e], s = t > 0 ? p[e] : g[e], c = t > 0 ? p[e + 1] : g[e + 1];
				for (let e = s; e < c; e++) {
					let s = t > 0 ? h[e] : v[e], c = o[s];
					if (a[c] === b) continue;
					let p = t > 0 ? m[e] : _[e], g = l[s], x = u[p] - (t > 0 ? g - i : i - g);
					if (!(x <= 0)) {
						if (y === n && c === r) {
							if (x > An) return !1;
						} else f[p] || (f[p] = 1, d[this.waiting++] = p);
					}
				}
			}
		}
		return !0;
	}
	tie(e, t, n) {
		let { part: r, places: i, par: a, parEdge: o, cut: s, head: c, way: l, child: u, next: d, first: f, last: p, after: m } = this, h = r[e], g = r[t], _ = n - (i[e] - i[t]);
		if (h === g) return Math.abs(_) < An;
		let v = this.wayBetween(h, g), y = this.wayLength, b = -1, x = 1e400, S = _ >= 0;
		for (let e = 0; e < 2 && b < 0; e++) {
			if (e === 1) {
				if (_ !== 0) return !1;
				S = !1;
			}
			for (let e = 0; e < y; e++) {
				let t = l[e], n = o[t];
				r[c[n]] === t == (e < v === S) && s[n] < x && (x = s[n], b = e);
			}
		}
		if (b < 0) return !1;
		let C = l[b];
		for (let e = 0; e < y; e++) {
			if (e === b) continue;
			let t = l[e], n = o[t], i = r[c[n]] === t == (e < v === S);
			s[n] = s[n] + (i ? -x : x);
		}
		let w = b < v, T = w ? _ : -_, E = w ? h : g, D = w ? g : h;
		if (T !== 0 && !this.move(C, T, E, D)) return !1;
		let O = a[E], k = o[E];
		this.detach(E);
		for (let e = u[E]; e >= 0;) {
			let t = d[e];
			this.attach(e, D, o[e]), e = t;
		}
		if (u[E] = -1, E !== C) {
			let e = D;
			for (;;) {
				let t = a[O], n = o[O];
				if (this.detach(O), this.attach(O, e, k), O === C) break;
				e = O, k = n, O = t;
			}
		}
		for (let e = f[E]; e >= 0; e = m[e]) r[e] = D;
		return m[p[D]] = f[E], p[D] = p[E], f[E] = -1, !0;
	}
	repair(e) {
		let { part: t, places: n, par: r, parEdge: i, cut: a, tail: o, head: s, len: c, way: l, queue: u, queued: d } = this, f = 0;
		for (; this.waiting > 0;) {
			let p = u[--this.waiting];
			d[p] = 0;
			let m = o[p], h = s[p], g = c[p] - (n[h] - n[m]);
			if (g <= 0) continue;
			let _ = t[m], v = t[h];
			if (_ === v) {
				if (g > An) return !1;
				continue;
			}
			if (++f > e) return;
			let y = this.wayBetween(v, _), b = this.wayLength, x = -1, S = 1e400;
			for (let e = 0; e < b; e++) {
				let n = l[e], r = i[n];
				t[s[r]] === n == e < y && a[r] < S && (S = a[r], x = e);
			}
			if (x < 0) return !1;
			let C = l[x];
			for (let e = 0; e < b; e++) {
				if (e === x) continue;
				let n = l[e], r = i[n], o = t[s[r]] === n == e < y;
				a[r] = a[r] + (o ? -S : S);
			}
			a[p] = S;
			let w = x < y;
			this.move(C, w ? g : -g, -1, -1);
			let T = w ? v : _, E = w ? _ : v, D = p;
			for (;;) {
				let e = r[T], t = i[T];
				if (this.detach(T), this.attach(T, E, D), T === C) break;
				E = T, D = t, T = e;
			}
		}
		return !0;
	}
	only() {
		let { nv: e, m: t, part: n, parEdge: r, cut: i, carries: a } = this, o = !0;
		for (let t = 1; t < e && o; t++) o = n[t] !== t || i[r[t]] > jn;
		if (o) return !0;
		a.fill(0, 0, t);
		let s = 1;
		for (let t = 1; t < e; t++) {
			if (n[t] !== t) continue;
			s++;
			let e = r[t];
			i[e] > jn && (a[e] = 1);
		}
		return this.pinned(!1, s) && this.pinned(!0, s);
	}
	pinned(e, t) {
		let { part: n, places: r, len: i, carries: a, list: o, first: s, after: c, mark: l } = this, { outStart: u, outEdge: d, outHead: f, inStart: p, inEdge: m, inTail: h } = this, g = this.nextStamp();
		l[0] = g, o[0] = 0;
		let _ = 1;
		for (let t = 0; t < _; t++) {
			let v = o[t];
			for (let t = s[v]; t >= 0; t = c[t]) {
				let s = r[t], c = u[t + 1];
				for (let p = u[t]; p < c; p++) {
					let t = f[p], c = n[t];
					if (l[c] === g) continue;
					let u = d[p];
					(e ? !a[u] : r[t] - s - i[u] > 0) || (l[c] = g, o[_++] = c);
				}
				let v = p[t + 1];
				for (let c = p[t]; c < v; c++) {
					let t = h[c], u = n[t];
					if (l[u] === g) continue;
					let d = m[c];
					(e ? s - r[t] - i[d] > 0 : !a[d]) || (l[u] = g, o[_++] = u);
				}
			}
		}
		return _ === t;
	}
	circles() {
		let { nv: e, m: t, part: n, tail: r, head: i, first: a, after: o, outStart: s, outHead: c, list: l, count: u } = this;
		u.fill(0, 0, e);
		for (let e = 0; e < t; e++) {
			let t = n[i[e]];
			n[r[e]] !== t && (u[t] = u[t] + 1);
		}
		let d = 0, f = 0;
		for (let t = 0; t < e; t++) n[t] === t && (d++, u[t] === 0 && (l[f++] = t));
		for (let e = 0; e < f; e++) {
			let t = l[e];
			for (let e = a[t]; e >= 0; e = o[e]) {
				let r = s[e + 1];
				for (let i = s[e]; i < r; i++) {
					let e = n[c[i]];
					if (e === t) continue;
					let r = u[e] - 1;
					u[e] = r, r === 0 && (l[f++] = e);
				}
			}
		}
		return f < d;
	}
	pulled() {
		let { m: e, weight: t, tail: n, head: r, len: i, part: a, places: o } = this, s = 0;
		for (let c = 0; c < e; c++) {
			let e = t[c];
			if (!e) continue;
			let l = n[c], u = r[c];
			a[l] !== a[u] && (s += e * (o[u] - o[l] - i[c]));
		}
		return s;
	}
}, Nn = class {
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
}, Pn = [];
function Fn(e, t, n) {
	let r = Pn[n];
	return (!r || e > r.nodes || t > r.edges) && (r = new Nn(Math.max(e, 2 * (r ? r.nodes : 32)), Math.max(t, 2 * (r ? r.edges : 128))), Pn[n] = r), r;
}
var In = [], Ln = [], Rn = [];
function zn(e, t, n, r, i, a, o = !1, s = -1) {
	let c = s >= 0, l = Fn(e, t.length, c ? s : 2), u = Vn(e, t, n, r, i, l), d = Hn(u, o, l);
	if (c && (Ln[s] = void 0), !d || e <= 1 || u.m === 0 || !Wn(u, d, l)) return d;
	let f = new Gn(u, d, l).improve(a);
	c && f && (Ln[s] = u, Rn[s] = d);
	let p = 1e400;
	for (let t = 0; t < e; t++) d[t] < p && (p = d[t]);
	for (let t = 0; t < e; t++) d[t] = d[t] - p;
	return d;
}
function Bn(e) {
	let t = Ln[e];
	if (!t) return;
	Ln[e] = void 0;
	let n = In[e];
	return n || (n = new Mn(), In[e] = n), n.take(t, Rn[e], Pn[e]), n;
}
function Vn(e, t, n, r, i, { outStart: a, outEdge: o, outHead: s, inStart: c, inEdge: l, inTail: u, fillOut: d, fillIn: f, indeg: p }) {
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
function Hn(e, t, n) {
	let { indeg: r, queue: i } = n, { nv: a, len: o, outStart: s, outEdge: c, outHead: l } = e, u = new Float64Array(a), d = 0;
	for (let e = 0; e < a; e++) r[e] === 0 && (i[d++] = e);
	let f = d;
	for (let e = 0; e < d; e++) {
		let t = i[e], n = u[t], a = s[t + 1];
		for (let e = s[t]; e < a; e++) {
			let t = c[e], a = l[e], s = n + o[t];
			s > u[a] && (u[a] = s);
			let f = r[a] - 1;
			r[a] = f, f === 0 && (i[d++] = a);
		}
	}
	if (d < a && (t || !Un(e, u, n))) return null;
	for (let e = 0; e < f; e++) {
		let t = i[e], n = s[t], r = s[t + 1];
		if (t === 0 || n === r) continue;
		let a = 1e400;
		for (let e = n; e < r; e++) a = Math.min(a, u[l[e]] - o[c[e]]);
		u[t] = a;
	}
	return u;
}
function Un(e, t, n) {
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
function Wn(e, t, n) {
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
var Gn = class {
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
			if (e >= t) return !0;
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
			if (w < 0) return !1;
			let E = h[b], D = n[w], O = r[w], k = _[D] === y ? D : O, A = k === D ? O : D;
			for (; D !== O;) {
				let e = m[D] >= m[O], t = e ? D : O, r = p[t];
				h[r] = h[r] + (n[r] === t === e ? E : -E), v = Math.min(v, t), e ? D = f[t] : O = f[t];
			}
			h[w] = -E, h[b] = 0, this.rehang(k, A, w, e, x);
		}
		return !1;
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
}, Kn = pn.width, qn = pn.height, Jn = 16, Yn = 16 + pn.width / 2, Xn = {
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
// src/layout/flow/piles.ts
function Zn(e, t, n) {
	let r = [n];
	for (let e = t[n]; e >= 0; e = t[e]) r.push(e);
	let i = r[r.length - 1], a = /* @__PURE__ */ new Map(), o = (t) => {
		if (a.set(t, t), e.isGroup[t]) for (let n of e.kids[t]) o(n);
	};
	o(i);
	for (let t = r.length - 2; t >= 0; t--) {
		let n = Qn(e, r[t + 1], r[t]), i = /* @__PURE__ */ new Map();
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
function Qn(e, t, n) {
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
function $n(e, t) {
	let n = new Int32Array(e.n).fill(-1);
	for (let [t, r] of e.followers) for (let e of r) n[e.target] = t;
	let r = rr(e), i = [], a = [], o = [], s = new Uint8Array(Math.max(1, e.edges.length));
	for (let { members: c, written: l } of or(e)) {
		let u = l && t && !sr(e, n, c, r.serial);
		for (let [e, t] of er(c)) u ? a.push([e, t]) : r.sameStage(e, t) && i.push([e, t]);
		u && o.push(c), (u || i.some(([e]) => c.includes(e))) && cr(e, new Set(c), s);
	}
	let c = lr(e, n, o), l = (e) => e.map((e, t) => t), u = (t) => e.parent[o[t][0]];
	return {
		leadOf: n,
		peers: tr(e),
		copies: i,
		alike: a,
		piles: o,
		pilePairs: er(l(o)).filter(([e, t]) => u(e) === u(t)),
		columns: c,
		columnPairs: er(l(c)).filter(([e, t]) => c[e].box === c[t].box),
		free: s
	};
}
function er(e) {
	return e.flatMap((t, n) => e.slice(n + 1).map((e) => [t, e]));
}
function tr(e) {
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
var nr = (e) => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;
function rr(e) {
	let { n: t } = e, n = Array.from({ length: t }, () => []), r = new Uint8Array(t);
	for (let t of e.edges) t.kind === 0 && nr(t) && (r[t.cv] = 1);
	let i = Array.from({ length: t }, () => /* @__PURE__ */ new Set());
	for (let [t, n] of e.feeds) i[n].add(t);
	let a = Array.from({ length: t }, () => []);
	for (let t of e.edges) t.kind !== 1 && nr(t) && (t.kind === 0 && !t.reply && a[t.cv].push(t.cu), t.kind !== 0 && r[t.cv] || n[t.cv].push(t.cu));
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
function ir(e, t, n, r = !1) {
	let i = new Map(e.kids[n].map((e) => [e, e])), a = n;
	for (let n = t[a]; n >= 0; n = t[a]) {
		let t = (e.followers.get(n) ?? []).find((e) => e.target === a);
		if (r && !t?.written) break;
		let o = /* @__PURE__ */ new Map();
		for (let [e, n] of t?.map ?? []) o.set(n, e);
		i = ar(i, o), a = n;
	}
	let o = [], s = (t, n) => {
		o.push(n);
		for (let i of e.followers.get(t) ?? []) (!r || i.written) && s(i.target, ar(n, i.map));
	};
	return s(a, i), o;
}
function ar(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e) {
		let e = t.get(i);
		e !== void 0 && n.set(r, e);
	}
	return n;
}
function or(e) {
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
function sr(e, t, n, r) {
	let i = ir(e, t, e.parent[n[0]], !0);
	for (let t of i) {
		let r = n.map((e) => t.get(e) ?? -1);
		if (r.some((t) => t < 0 || e.phantom[t]) || !r.some((t) => e.likeOf[t] >= 0)) continue;
		let i = new Map(n.map((e, t) => [e, r[t]]));
		n.sort((e, t) => i.get(e) - i.get(t));
		break;
	}
	return er(n).every(([t, n]) => i.every((i) => {
		let a = i.get(t), o = i.get(n);
		return a === void 0 || o === void 0 || e.phantom[a] || e.phantom[o] ? !0 : r(a, o);
	}));
}
function cr(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	for (let [n, o] of e.edges.entries()) {
		if (!nr(o) || t.has(o.cu) === t.has(o.cv)) continue;
		let [e, s] = t.has(o.cv) ? [o.cu, o.cv] : [o.cv, o.cu];
		r.set(e, [...r.get(e) ?? [], n]), i.set(e, (i.get(e) ?? /* @__PURE__ */ new Set()).add(s)), o.kind === 0 && o.cu === e && a.add(e);
	}
	for (let [t, o] of r) if (!(a.has(t) || i.get(t).size < 2)) for (let t of o) e.edges[t].kind >= 2 && (n[t] = 1);
}
function lr(e, t, n) {
	let r = [];
	for (let i of n) for (let n of ir(e, t, e.parent[i[0]])) {
		let a = i.map((e) => n.get(e));
		if (a.some((e) => e === void 0)) continue;
		let o = a.map((n) => Zn(e, t, n)), s = o[0];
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
var ur = 1, dr = 3, fr = 50, pr = qn, mr = Kn, hr = Jn, gr = Yn, _r = {
	flow: 300,
	other: 100,
	along: .25,
	box: 20,
	whole: 5,
	near: 1,
	twins: 60,
	folded: 1e7,
	track: 6e4
}, vr = 140, yr = 20, br = 60;
function xr(e) {
	let { m: t } = e, n = t.twinPairs.filter((t) => e.has(t.a) && e.has(t.b)), r = n.filter((e) => e.written || t.inLike[e.a] === 1 || t.inLike[e.b] === 1).map((e) => new Map([...Qn(t, e.a, e.b)].map(([e, t]) => [t, e]))), i = t.edges.filter((t) => e.has(t.u) && e.has(t.v)).map((t) => [
		t.u,
		t.v,
		wr(e, t)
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
		pairs: Tr(e, n)
	};
}
function Sr(e, t) {
	let n = (e) => t[e];
	e.sort((e, t) => n(e) - n(t) || e - t);
	let r = [];
	for (let t of e) {
		let e = r.at(-1);
		e && n(t) - n(e[0]) < 1 ? e.push(t) : r.push([t]);
	}
	return r;
}
function Cr(e, t, n, r) {
	let i = -1, a = vr;
	for (let o = 1; o < e.length; o++) {
		let s = e[o - 1], c = e[o], l = t[c[0]] - t[s[0]];
		if (l >= a) continue;
		let u = r[o];
		u === void 0 && (u = `${s.join()}|${c.join()}`, r[o] = u), n.has(u) || (i = o, a = l);
	}
	if (!(i < 0)) return {
		nodes: [...e[i - 1], ...e[i]],
		key: r[i]
	};
}
function wr(e, t) {
	return t.kind === 0 ? t.main ? e.prm.mainAlign : _r.flow : _r.other;
}
function Tr(e, t) {
	let { m: n } = e, r = (e) => {
		let t = 0;
		for (let r = e; r > 0; r = n.parent[r]) t++;
		return t;
	}, i = new Set(e.alike.map(([e, t]) => Math.min(e, t) * n.n + Math.max(e, t))), a = [...t].sort((e, t) => r(t.a) - r(e.a)).map((t) => ({
		tp: t,
		...Er(e, t),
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
function Er(e, { a: t, b: n }) {
	let { m: r } = e, i = Zn(r, e.leadOf, t), a = Zn(r, e.leadOf, n), o = [];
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
function Dr(e, t, n, r) {
	e.withLabels = !0, e.copyMaps = n.copyMaps;
	let i = (i = {}, a = !1) => {
		for (let o of [!0, !1]) {
			let s = new Rr(e, t, n, r, o, i, a).solve();
			if (s) return s;
		}
	}, a = e.names, o = new Float64Array(e.m.n), s = Array(e.m.n).fill("");
	e.names = {
		...a,
		labels: s,
		over: o,
		minW: o,
		titleEnd: o,
		labelNeed: Or
	};
	let c = i(void 0, !0);
	e.names = a;
	let l = c && {
		lines: Ar(e, t, c, n.pairs),
		order: kr(e, t, c)
	}, u = l && i(l) || i();
	return e.copyMaps = void 0, e.withLabels = !1, Lr(), u;
}
var Or = /* @__PURE__ */ new Map();
function kr(e, t, { left: n, right: r }) {
	let { m: i } = e, a = [];
	for (let o of t) {
		if (!i.isGroup[o]) continue;
		let t = i.kids[o].filter((t) => e.has(t));
		for (let e of t) {
			let i = t.filter((t) => r[t] <= n[e]), o = -1e400;
			for (let e of i) o = Math.max(o, n[e]);
			for (let t of i) r[t] > o && a.push([t, e]);
		}
	}
	return a;
}
function Ar(e, t, n, r) {
	let { m: i } = e, a = Mr(2 * i.n), o = (e) => {
		let t = e;
		for (; a[t] !== t;) t = a[t];
		return t;
	}, s = !1, c = (e, t) => {
		let n = o(e), r = o(t);
		n !== r && (a[Math.max(n, r)] = Math.min(n, r), s = !0);
	}, l = (t) => !i.isGroup[t] && e.has(t) && e.pinSide[t] < 0, u = (e, t) => Math.round(e[t] * 64), d = [
		/* @__PURE__ */ new Map(),
		/* @__PURE__ */ new Map(),
		/* @__PURE__ */ new Map()
	], f = (e, t, n) => {
		let r = e.get(t);
		r === void 0 ? e.set(t, n) : c(r, n);
	};
	for (let r of t) if (i.isGroup[r]) {
		for (let e of d) e.clear();
		for (let t of i.kids[r]) l(t) && f(d[0], u(n.left, t), 2 * t), i.isGroup[t] && e.has(t) && (e.hasPin(t, 0) || f(d[1], u(n.left, t), 2 * t), e.hasPin(t, 1) || f(d[2], u(n.right, t), 2 * t + 1));
	}
	for (let { u: e, v: t } of i.edges) e !== t && l(e) && l(t) && u(n.left, e) === u(n.left, t) && c(2 * e, 2 * t);
	for (let { parts: t } of r) for (let [, r, a] of t) r < 0 || a < 0 || (l(r) && l(a) ? u(n.left, r) === u(n.left, a) && c(2 * r, 2 * a) : i.isGroup[r] && i.isGroup[a] && (!e.hasPin(r, 0) && !e.hasPin(a, 0) && u(n.left, r) === u(n.left, a) && c(2 * r, 2 * a), !e.hasPin(r, 1) && !e.hasPin(a, 1) && u(n.right, r) === u(n.right, a) && c(2 * r + 1, 2 * a + 1)));
	if (s) {
		for (let e = 0; e < a.length; e++) a[e] = o(e);
		return a;
	}
}
var jr = class e {
	anchor;
	off;
	from;
	constructor(e, t = new Float64Array(e.length)) {
		this.anchor = e, this.off = t;
	}
	copy() {
		let t = new e(this.anchor.slice(), this.off.slice());
		return t.from = this, t;
	}
	holdsAll(e) {
		let t = this;
		for (let n = 0; t && n < 8; n++) {
			if (t === e) return !0;
			t = t.from;
		}
		return !1;
	}
	tie(e, t, n) {
		let { anchor: r, off: i } = this, a = r[e], o = r[t], s = i[t] + n;
		if (a === o) return Math.abs(i[e] - s) < 1e-6;
		let c = s - i[e];
		for (let e = 0; e < r.length; e++) r[e] === a && (r[e] = o, i[e] = i[e] + c);
		return !0;
	}
};
function Mr(e) {
	let t = new Int32Array(e);
	for (let n = 0; n < e; n++) t[n] = n;
	return t;
}
var Nr = [];
function Pr(e, t) {
	return {
		tail: new Int32Array(e),
		head: new Int32Array(e),
		len: new Float64Array(e),
		pull: new Float64Array(e),
		index: new Int32Array(t)
	};
}
function Fr(e, t, n) {
	let r = Nr[n];
	return (!r || e > r.tail.length || t > r.index.length) && (r = Pr(Math.max(e, 2 * (r ? r.tail.length : 128)), Math.max(t, 2 * (r ? r.index.length : 128))), Nr[n] = r), r;
}
var Ir = [0, 1].map(() => ({
	owner: void 0,
	rules: void 0,
	ties: void 0,
	before: void 0,
	version: 0,
	vars: 0,
	standing: void 0,
	nodeOf: /* @__PURE__ */ new Int32Array(),
	offOf: /* @__PURE__ */ new Float64Array(),
	varOf: /* @__PURE__ */ new Int32Array()
}));
function Lr() {
	for (let e of Ir) e.owner = void 0, e.rules = void 0, e.ties = void 0, e.before = void 0, e.standing = void 0;
}
var Rr = class {
	eng;
	list;
	kinship;
	columns;
	acrossOnly;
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
	at;
	circle;
	tied;
	lined;
	ordered;
	constructor(e, t, n, r, i, { lines: a, order: o }, s = !1) {
		this.eng = e, this.list = t, this.kinship = n, this.columns = i, this.acrossOnly = s;
		let { m: c } = e;
		this.n = c.n;
		let l = () => new Float64Array(c.n);
		this.places = {
			left: l(),
			right: l(),
			top: l(),
			bottom: l()
		};
		for (let n of t) {
			let t = c.parent[n];
			n !== 0 && e.bandOf[n] && e.layered[t] && e.orient[t] >= 2 && this.folded.add(t);
		}
		let u = this.pinsInLine(r, a), d = i ? e.columnRep(u) : u;
		this.columns = d !== u, this.lined = a !== void 0, this.tied = this.columns || this.lined, this.across = new jr(d ? d.slice() : Mr(2 * c.n)), this.down = new jr(Mr(2 * c.n));
		let { cons: f, circle: p } = e.rulesX(0, t, r, d);
		this.circle = p === !0, this.ordered = o !== void 0;
		for (let [e, t] of o ?? []) f.tail.push(2 * e), f.head.push(2 * t), f.len.push(0), f.nearBorder.push(0), f.extent.push(0), f.soft.push(1);
		this.rules = f, this.dropped = new Uint8Array(f.tail.length), this.pullsAcross = this.pulls(!1), this.pullsDown = s && n.pairs.length === 0 ? void 0 : this.pulls(!0);
	}
	pinsInLine(e, t) {
		if (!e || e.size === 0) return t;
		let { eng: n } = this, r = t ? t.slice() : Mr(2 * this.n);
		for (let t of e) for (let e of [0, 1]) {
			let [i, ...a] = n.pinsOn(t, e);
			for (let e of a) r[2 * e] = 2 * i;
		}
		return r;
	}
	solve() {
		if (!(this.tied && this.circle) && (this.settle(this.across, this.down) || !this.tied && !this.ordered)) {
			this.holdIn() && this.settle(this.across, this.down);
			for (let e of this.kinship.pairs) this.makeAlike(e);
			return this.shareTracks(!1), this.pullsDown && this.shareTracks(!0), this.drawBorders(), this.places;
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
					fr,
					fr + hr,
					pr - fr + hr
				] : [
					0,
					1,
					mr / 2,
					gr,
					gr
				], f = r.count++, p = r.count++;
				i(f, 2 * l, 0, 0), i(f, 2 * c, o - yr - (t.hasPin(c, n) ? u : 0), s), i(p, 2 * l, 0, s), i(p, 2 * c + 1, o + yr + (t.hasPin(c, a) ? d : 0), 0), r.onGroup[c] = r.onGroup[c] + s;
				return;
			}
			let u = r.count++;
			i(u, 2 * a, 0, s), i(u, 2 * o, 0, s);
		};
		for (let [r, i] of n.edges.entries()) {
			if (!t.has(i.u) || !t.has(i.v) || !e && !t.rowsOfGroups[i.lca] && t.isTurn(r)) continue;
			let n = t.rel(i.cu, i.cv), o = (n === ur || n === dr) === e;
			a(i.u, i.v, o ? _r.along * wr(t, i) : wr(t, i));
		}
		for (let r of n.twinPairs) if (r.siblings && t.has(r.a) && t.has(r.b) && this.stacked(r) !== e) for (let [e, t] of r.nodes) a(e, t, _r.twins);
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
				o[c] - a[c] - l <= s + br || (n.held[c] = 1, i = !0);
			}
		};
		a(this.pullsAcross, n.left, n.right, 2 * hr);
		let o = i;
		i = !1, this.pullsDown && a(this.pullsDown, n.top, n.bottom, 2 * hr + 18);
		let s = i;
		return i = o || s, i && (this.at = void 0), o && (this.versions[0] = this.versions[0] + 1), s && (this.versions[1] = this.versions[1] + 1), i;
	}
	stacked({ a: e, b: t }) {
		let n = this.eng.rel(e, t);
		return n === ur || n === dr;
	}
	minimize(e, t, n, r) {
		let i = this.goOn(e, t, n, r), { trialFrom: a } = this;
		if (i === void 0 && a && this.trialDown === (t === this.pullsDown)) {
			let o = +!!this.trialDown;
			this.unkept[o] !== a && this.solveAnew(e, t, a) && (i = this.goOn(e, t, n, r), i === void 0 && (this.unkept[o] = a));
		}
		return i === void 0 ? this.solveAnew(e, t, n, r) : i || void 0;
	}
	solveAnew(e, t, n, r, i = !0) {
		let a = +(t === this.pullsDown), o = 2 * this.n, s = i ? a : 2;
		if (i) {
			let e = Ir[a];
			e.standing || (e.owner = void 0);
		}
		if (!this.graphOf(e, t, n, r, s)) return;
		let { tail: c, head: l, len: u, pull: d, index: f } = Nr[s], { anchor: p, off: m } = n, h = this.edges, g = this.vars, _ = zn(g, c.subarray(0, h), l.subarray(0, h), u.subarray(0, h), d.subarray(0, h), 4 * g + 200, !r && !this.lined && !this.sharing, i ? a : -1);
		if (!_) return;
		if (i) {
			let r = Ir[a];
			r.owner = this, r.rules = e, r.ties = n, r.before = void 0, r.version = this.versions[a], r.vars = t.count, r.standing = void 0;
		}
		let v = 0;
		for (let e = 0; e < h; e++) d[e] && (v += d[e] * (_[l[e]] - _[c[e]] - u[e]));
		this.pulled[a] = v;
		let y = new Float64Array(o);
		for (let e = 0; e < o; e++) {
			let t = f[p[e]];
			t >= 0 && (y[e] = _[t] + m[e]);
		}
		let b = y[0];
		for (let e = 0; e < o; e++) y[e] = y[e] - b;
		return y;
	}
	edges = 0;
	vars = 0;
	graphOf(e, t, { anchor: n, off: r }, i, a) {
		let o = t === this.pullsDown, { tail: s, head: c, len: l, pull: u, index: d } = Fr(e.tail.length + t.tail.length, t.count, a), f = 0;
		for (let a = 0; a < e.tail.length; a++) {
			if (e.soft[a] && this.dropped[a]) continue;
			let d = e.tail[a], p = e.head[a], m = e.len[a] + r[d] - r[p];
			if (n[d] === n[p]) {
				if (m <= 1e-6) continue;
				if (!i || !e.soft[a]) return !1;
				i.push(a);
			} else {
				if (s[f] = n[d], c[f] = n[p], l[f] = m, e.extent[a]) {
					let e = d >> 1;
					!o && this.folded.has(e) ? u[f] = _r.folded : e === 0 ? u[f] = _r.whole : u[f] = _r.box + (t.held[e] ? t.onGroup[e] : 0);
				} else u[f] = e.nearBorder[a] ? _r.near : 0;
				f++;
			}
		}
		for (let e = 0; e < t.tail.length; e++) {
			let i = t.head[e];
			s[f] = t.tail[e], c[f] = n[i], l[f] = t.len[e] - r[i], u[f] = t.pull[e], f++;
		}
		d.fill(-1, 0, t.count);
		let p = 0, m = (e) => (d[e] < 0 && (d[e] = p++), d[e]);
		m(0);
		for (let e = 0; e < f; e++) s[e] = m(s[e]);
		for (let e = 0; e < f; e++) c[e] = m(c[e]);
		return this.edges = f, this.vars = p, !0;
	}
	versions = [0, 0];
	trialFrom;
	trialDown = !1;
	unkept = [void 0, void 0];
	softRules;
	goOn(e, t, n, r) {
		let i = +(t === this.pullsDown), a = Ir[i];
		if (a.owner !== this || a.rules !== e || a.version !== this.versions[i] || r && this.givesWay(e, n)) return;
		let o = a.ties, s = !n.holdsAll(o);
		if (s) {
			if (!a.before || !n.holdsAll(a.before)) return;
			o = a.before;
		}
		let c = a.standing;
		if (c) s && c.restore();
		else {
			if (c = Bn(i), !c) {
				a.owner = void 0;
				return;
			}
			a.standing = c, this.name(a, i);
		}
		a.ties = o, a.before = o, c.begin();
		let l = 2 * this.n, { nodeOf: u, offOf: d } = a, { anchor: f, off: p } = n, m = !0;
		if (o !== n) {
			let { anchor: e, off: t } = o;
			for (let n = 0; n < l && m; n++) {
				let r = f[n];
				if (r === e[n] && p[n] === t[n]) continue;
				let i = u[n];
				if (i < 0) continue;
				let a = u[r];
				m = a < 0 ? void 0 : c.tie(i, a, p[n] - d[n]);
			}
			m &&= c.repair(4 * c.nv + 200);
		}
		if (m && !r && !this.lined && !this.sharing && c.circles() && (m = !1), !m) return c.restore(), m === void 0 && (a.owner = void 0), m;
		if (a.ties = n, !c.only()) return r && (r.length = 0), this.solveAnew(e, t, n, r, !1) ?? !1;
		this.pulled[i] = c.pulled();
		let { places: h, nv: g } = c, { varOf: _ } = a, v = 1e400;
		for (let e = 0; e < g; e++) {
			let t = _[e];
			t < l && f[t] !== t || h[e] < v && (v = h[e]);
		}
		let y = new Float64Array(l);
		for (let e = 0; e < l; e++) {
			let t = u[f[e]];
			t >= 0 && (y[e] = h[t] - v + p[e]);
		}
		let b = y[0];
		for (let e = 0; e < l; e++) y[e] = y[e] - b;
		return y;
	}
	name(e, t) {
		let { index: n } = Nr[t], { anchor: r, off: i } = e.ties, a = 2 * this.n;
		e.nodeOf.length < a && (e.nodeOf = new Int32Array(2 * a), e.offOf = new Float64Array(2 * a)), e.varOf.length < e.vars && (e.varOf = new Int32Array(2 * e.vars));
		let { nodeOf: o, offOf: s, varOf: c } = e;
		for (let e = 0; e < a; e++) o[e] = n[r[e]], s[e] = i[e];
		for (let t = 0; t < e.vars; t++) {
			let e = n[t];
			e >= 0 && (c[e] = t);
		}
	}
	givesWay(e, { anchor: t, off: n }) {
		let r = this.softRules;
		if (!r || e !== this.rules) {
			r = [];
			for (let t = 0; t < e.soft.length; t++) e.soft[t] && r.push(t);
			e === this.rules && (this.softRules = r);
		}
		for (let i of r) {
			if (this.dropped[i]) continue;
			let r = e.tail[i], a = e.head[i];
			if (t[r] === t[a] && e.len[i] + n[r] - n[a] > 1e-6) return !0;
		}
		return !1;
	}
	settle(e, t, n) {
		let { eng: r, list: i, places: a, pulled: o } = this, { m: s } = r, { at: c } = this, l = !n && c?.across === e, u = a.left, d = a.right;
		if (l) o[0] = c.pulledAcross;
		else {
			let t = this.minimize(this.rules, this.pullsAcross, e, n);
			if (!t) return !1;
			u = new Float64Array(this.n), d = new Float64Array(this.n);
			for (let e of i) u[e] = t[2 * e], d[e] = s.isGroup[e] ? t[2 * e + 1] : t[2 * e] + mr;
		}
		if (!this.pullsDown) return a.left.set(u), a.right.set(d), this.at = {
			across: e,
			pulledAcross: o[0],
			pulledDown: 0
		}, !0;
		let { rulesDown: f } = this;
		if (l && c.rulesDown) f = c.rulesDown;
		else {
			let e = r.headersOf(i, u, d);
			f?.headers.every((t, n) => t === e[n]) || (f = {
				headers: e,
				rules: r.consY(i, u, d, e)
			});
		}
		this.rulesDown = f;
		let { rules: p } = f;
		if (c?.down === t && c.rulesDown?.rules === p) {
			o[1] = c.pulledDown;
			for (let e of i) a.left[e] = u[e], a.right[e] = d[e];
		} else {
			let e = this.minimize(p, this.pullsDown, t);
			if (!e) return !1;
			for (let t of i) a.left[t] = u[t], a.right[t] = d[t], a.top[t] = e[2 * t], a.bottom[t] = s.isGroup[t] ? e[2 * t + 1] : e[2 * t] + pr;
		}
		return this.at = {
			across: e,
			down: t,
			rulesDown: f,
			pulledAcross: o[0],
			pulledDown: o[1]
		}, !0;
	}
	pulled = [0, 0];
	sharing = !1;
	shareTracks(e) {
		let { eng: t, places: n } = this, { m: r } = t, i = e ? n.top : n.left, a = this.list.filter((n) => {
			if (r.isGroup[n] || r.phantom[n]) return !1;
			let i = t.pinSide[n];
			return i < 0 || i >= 2 !== e;
		}), o = /* @__PURE__ */ new Set();
		this.sharing = !0;
		let s, c = [];
		for (; !(e && this.acrossOnly && this.at?.across === this.across);) {
			s || (s = Sr(a, i), c = []);
			let t = Cr(s, i, o, c);
			if (!t) break;
			this.makeOne(t.nodes, e) ? s = void 0 : o.add(t.key);
		}
		this.sharing = !1;
	}
	was;
	makeOne(e, t) {
		let { places: n, pulled: r, at: i } = this, a = t ? this.across : this.across.copy(), o = t ? this.down.copy() : this.down, s = t ? o : a, c = 2 * e[0];
		if (!e.every((e) => s.tie(2 * e, c, 0))) return !1;
		let [l, u] = r, d = this.was;
		d || (d = [
			0,
			1,
			2,
			3
		].map(() => new Float64Array(this.n)), this.was = d);
		let f = [
			n.left,
			n.right,
			n.top,
			n.bottom
		];
		for (let e = 0; e < 4; e++) d[e].set(f[e]);
		this.trialFrom = t ? this.down : this.across, this.trialDown = t;
		let p = this.settle(a, o) && r[0] + r[1] <= l + u + _r.track;
		if (this.trialFrom = void 0, p) return this.across = a, this.down = o, !0;
		r[0] = l, r[1] = u;
		for (let e = 0; e < 4; e++) f[e].set(d[e]);
		return this.at = i, !1;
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
		let _ = i ? t : e.b, { m: v } = this.eng, y = /* @__PURE__ */ new Map();
		for (let e of n) y.set(e[0], e);
		let b = (n, r) => {
			if (r === t) return n;
			if (n === t && t !== e.a) return r;
			let i = y.get(r);
			return i ? i[n === e.a ? 1 : 2] : -1;
		}, x = (e, t) => {
			let n = b(e, t);
			return n >= 0 && !v.phantom[n] && this.eng.has(n);
		}, S = (e) => f(2 * b(_, e)) - f(2 * _), C = (e) => f(2 * b(_, e) + 1) - f(2 * _), w = (e, t) => {
			if (!v.isGroup[t] || !x(e, t)) return C(t);
			let n = v.kids[t].filter((e) => y.has(e)), r = (e) => {
				if (!this.eng.endsFree(b(e, t))) return n;
				let r = n.filter((t) => x(e, t));
				return r.length > 0 ? r : n;
			}, i = r(e), a = -1e400;
			for (let t of i) a = Math.max(a, w(e, t));
			for (let e = i.length < n.length; e;) {
				e = !1;
				for (let t of n) i.includes(t) || S(t) >= a - .5 || C(t) <= a || (a = C(t), e = !0);
			}
			let o = -1e400;
			for (let e of r(_)) o = Math.max(o, C(e));
			return a === o ? C(t) : C(t) + a - o;
		};
		for (let n of t === e.a ? [e.a, e.b] : [
			t,
			e.a,
			e.b
		]) h(2 * n + 1, 2 * n, d(2 * _ + 1) - d(2 * _)), g(2 * n + 1, 2 * n, w(n, t));
		let T = (e, t, n, r) => {
			for (let r of [0, 1]) h(2 * e + r, 2 * t, d(2 * n + r) - d(2 * _));
			g(2 * e, 2 * t, f(2 * n) - f(2 * _)), g(2 * e + 1, 2 * t, w(t, r));
		};
		for (let [r, a, o] of n) t !== e.a && T(r, t, r, r), a >= 0 && T(a, e.a, i ? r : o, r), o >= 0 && T(o, e.b, i ? r : o, r);
		let E = [];
		if (!p || !m && !this.settle(l, u, e.written ? E : void 0)) return !1;
		for (let e of E) this.dropped[e] = 1;
		if (E.length > 0) {
			let e = this.versions[0];
			this.versions[0] = e + 1;
			let t = Ir[0];
			t.owner === this && t.ties === l && t.version === e && (t.version = e + 1);
		}
		return this.across = l, this.down = u, !0;
	}
	giveUpFor(e) {
		let { rules: t, dropped: n, eng: r } = this, { a: i, b: a } = e.tp, { anchor: o } = this.across, s = (e) => r.inside(e >> 1, i) || r.inside(e >> 1, a), c = (e) => s(e) || o[e] === o[2 * i] || o[e] === o[2 * a];
		for (let r of [s, c]) {
			let i = [];
			for (let e = 0; e < t.tail.length; e++) t.soft[e] && !n[e] && (r(t.tail[e]) || r(t.head[e])) && i.push(e);
			if (i.length !== 0) {
				for (let e of i) n[e] = 1;
				if (this.versions[0] = this.versions[0] + 1, this.tie(e, !1, !0)) return;
				for (let e of i) n[e] = 0;
				this.versions[0] = this.versions[0] + 1;
			}
		}
	}
	drawBorders() {
		let { eng: e, list: t } = this, { left: n, right: r, top: i, bottom: a } = this.places;
		for (let o of t) {
			if (o === 0 || !e.pinsOf[o]) continue;
			let { l: t, r: s, lefts: c, rights: l } = e.renderedSpanX(o, n, r);
			c.length > 0 && (n[o] = t), l.length > 0 && (r[o] = s);
			for (let e of c) n[e] = t - mr / 2;
			for (let e of l) n[e] = s - mr / 2;
			let u = e.pinsOn(o, 2), d = e.pinsOn(o, 3).filter((t) => !e.hangsUnder(t, o)), f = Math.min(...u.map((e) => i[e])), p = Math.max(...d.map((e) => i[e]));
			for (let e of u) i[e] = f;
			for (let e of d) i[e] = p;
			u.length > 0 && (i[o] = f + fr), d.length > 0 && (a[o] = p + fr);
		}
	}
};
// src/layout/flow/order.ts
function zr(e, t, n) {
	for (let r = 1; r < t; r++) {
		let t = e[r], i = n[t], a = r - 1;
		for (; a >= 0 && n[e[a]] > i;) e[a + 1] = e[a], a--;
		e[a + 1] = t;
	}
}
function Br(e, t, n, r) {
	let i = 0;
	for (let a = 1; a < t; a++) {
		let t = e[a], o = n[t], s = a - 1;
		for (; s >= 0 && n[e[s]] > o;) if (e[s + 1] = e[s], s--, ++i > r) return e[s + 1] = t, !1;
		e[s + 1] = t;
	}
	return !0;
}
function Vr(e, t, n, r) {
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
		s - t < n - s ? (Vr(e, t, s, r), t = s + 1) : (Vr(e, s + 1, n, r), n = s);
	}
	for (let i = t + 1; i <= n; i++) {
		let n = e[i], a = r[n], o = i - 1;
		for (; o >= t && r[e[o]] > a;) e[o + 1] = e[o], o--;
		e[o + 1] = n;
	}
}
function Hr(e, t, n) {
	t <= 24 ? zr(e, t, n) : Vr(e, 0, t - 1, n);
}
function Ur(e, t) {
	let n = Math.max(1, Math.min(t, e.length)), r = [], i = 0;
	for (let t = 0; t < n; t++) {
		let a = Math.floor(e.length / n) + +(t < e.length % n);
		r.push(e.slice(i, i + a)), i += a;
	}
	return r;
}
function Wr(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) for (let n of e) t.push(n);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	return {
		P: t,
		M: n
	};
}
function Gr(e) {
	let t = [], n = [];
	for (let n of e) for (let e of n) t.push(e);
	for (let t = e.length - 1; t >= 0; t--) for (let r of e[t]) n.push(r);
	return {
		P: t,
		M: n
	};
}
// src/layout/flow/estimate.ts
var Kr = 50, qr = Kn, Jr = 212, Yr = qr + 36, Q = 70, Xr = 10, Zr = {
	length: .16,
	turn: .25,
	met: 2,
	crossed: .8,
	shared: .4,
	beside: .5,
	zone: .8
}, Qr = 12, $r = 4, $ = 4, ei = 20, ti = 5, ni = 3, ri = 4, ii = [
	0,
	2,
	2,
	2,
	3
], ai = 5, oi = 31, si = 1, ci = 2, li = 4, ui = 8, di = 5, fi = 9, pi = 1 << 20, mi = 65536, hi = class {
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
	constructor(e) {
		this.m = e;
		let { n: t } = e, n = Math.max(1, e.edges.length), r = [];
		for (let n = 1; n < t; n++) e.isGroup[n] && r.push(n);
		this.zones = Int32Array.from(r);
		let i = r.length;
		this.inZone = new Uint8Array(t * i);
		for (let n = 1; n < t; n++) for (let t = n; t > 0; t = e.parent[t]) {
			let e = r.indexOf(t);
			e >= 0 && (this.inZone[n * i + e] = 1);
		}
		this.zx1 = new Float64Array(i), this.zy1 = new Float64Array(i), this.zx2 = new Float64Array(i), this.zy2 = new Float64Array(i), this.zHas = new Uint8Array(i);
		let a = (ei + 4 * i) * n, o = () => new Float64Array(t), s = () => new Float64Array(n), c = () => new Float64Array(a);
		this.down = new Int32Array(t), this.downY = o(), this.downX = o(), this.across = new Int32Array(t), this.acrossX = o(), this.acrossY = o(), this.left = o(), this.top = o(), this.centerX = o(), this.centerY = o(), this.nodeDownLo = new Int32Array(t), this.nodeDownHi = new Int32Array(t), this.nodeAcrossLo = new Int32Array(t), this.nodeAcrossHi = new Int32Array(t), this.u = new Int32Array(n), this.v = new Int32Array(n), this.flow = new Uint8Array(n), this.ax = s(), this.ay = s(), this.bx = s(), this.by = s(), this.span = s(), this.edgeOf = new Int32Array(n), this.far = s(), this.endAx = s(), this.endAy = s(), this.endBx = s(), this.endBy = s(), this.order = new Int32Array(n), this.kindAt = new Int32Array(ti * n), this.kindSize = new Uint8Array(ti * n), this.laid = new Int32Array(n), this.x1 = s(), this.y1 = s(), this.x2 = s(), this.y2 = s(), this.nearWay = new Int32Array(n), this.nearShared = new Uint8Array(n), this.nearX1 = s(), this.nearY1 = s(), this.nearX2 = s(), this.nearY2 = s(), this.nearFrom = new Int32Array(n), this.nearTo = new Int32Array(n), this.nearPiece = new Float64Array(16 * n), this.pass0Start = new Int32Array(n), this.pass0Len = new Int32Array(n), this.pass0Ways = new Int32Array(Math.min(mi, Math.max(1, Math.floor(n * (n - 1) / 2)))), this.cost = c(), this.length = c(), this.met = new Int32Array(a), this.zoned = new Int32Array(a), this.reachX1 = s(), this.reachY1 = s(), this.reachX2 = s(), this.reachY2 = s(), this.reachAt = new Int32Array(n), this.reachSize = new Int32Array(n), this.reachZones = new Int32Array(n * i), this.wx1 = c(), this.wy1 = c(), this.wx2 = c(), this.wy2 = c(), this.leaves = new Uint8Array(a), this.arrives = new Uint8Array(a), this.pieces = new Uint8Array(a), this.piece = new Float64Array(16 * a), this.inOrder = new Int32Array(a), this.comesIn = new Uint8Array(t), this.leadsOn = new Uint8Array(t), this.place = new Float64Array(di * t), this.bits = new Int32Array(this.place.buffer);
	}
	asks(e, t) {
		let n = this.setPlace(e);
		this.recall(n) || (this.count(), this.keep(n));
		let r = this.keptCounts, i = fi * this.entry;
		return t.length * r[i] / Jr + t.turn * r[i + 1] + t.met * r[i + 2] + t.crossed * r[i + 3] + t.beside * r[i + 4] + t.flowTurn * r[i + 5] + t.zones * r[i + 6] + t.shared * r[i + 7] + t.against * r[i + 8] / Jr;
	}
	setPlace(e) {
		let { m: t, place: n, bits: r } = this;
		for (let r = 0; r < t.n; r++) {
			let i = (t.isGroup[r] ? e.groups : e.nodes)[t.ids[r]], a = di * r;
			i ? (n[a] = 1, n[a + 1] = i.x, n[a + 2] = i.y, n[a + 3] = i.width, n[a + 4] = i.height) : n.fill(0, a, a + di);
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
		(this.nKept + 1) * n > pi && (this.nKept = 0, this.last.clear());
		let r = this.nKept;
		if (r >= this.chain.length) {
			let e = Math.min(Math.max(64, 2 * this.chain.length), Math.max(1, Math.floor(pi / n))), t = new Int32Array(e * n);
			t.set(this.keptBits), this.keptBits = t;
			let r = new Float64Array(e * fi);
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
		for (let t = 0; t < 2; t++) for (let n = 0; n < e; n++) this.lay(n, e, t);
		let { laid: n, comesIn: r, leadsOn: i, x1: a, y1: o, x2: s, y2: c, piece: l } = this, u = 0, d = 0, f = 0, p = 0, m = 0, h = 0, g = 0;
		for (let _ = 0; _ < e; _++) {
			let v = n[_], y = this.u[_], b = this.v[_], x = this.length[v];
			t += x + 2 * Math.max(0, x - 3 * Jr);
			let S = this.pieces[v] - 1;
			if (u += S + Math.max(0, S - 2), d += this.met[v], this.zoned[v] < 0 && (this.zoned[v] = this.zonesOf(v, y, b)), m += this.zoned[v], this.flow[_]) {
				i[y] = i[y] | this.leaves[v], r[b] = r[b] | this.arrives[v];
				let e = this.ax[_], t = this.ay[_];
				for (let n = 0; n < this.pieces[v]; n++) {
					let r = $ * ($r * v + n), i = l[r + 2], a = l[r + 3];
					if (l[r] === 1) {
						let t = e === i ? a : i;
						t < e && (g += e - t), e = t;
					} else {
						let e = t === i ? a : i;
						e < t && (g += t - e), t = e;
					}
				}
			}
			let C = this.wx1[v], w = this.wy1[v], T = this.wx2[v], E = this.wy2[v];
			for (let t = _ + 1; t < e; t++) {
				if (a[t] >= T || s[t] <= C || o[t] >= E || c[t] <= w) continue;
				let e = this.u[t], r = this.v[t], i = +(y === e || y === r) + +(b === e || b === r);
				if (i === 2) continue;
				let l = this.common(16 * v, $ * ($r * v + this.pieces[v]), n[t], a[t], o[t], s[t], c[t]);
				i === 1 ? h += l >> ai : (f += l >> ai, p += l & oi);
			}
		}
		let _ = 0;
		for (let e = 0; e < this.nNodes; e++) {
			let t = this.down[e], n = r[t], a = i[t];
			n && a && (n & a) === 0 && _++, r[t] = 0, i[t] = 0;
		}
		let v = this.keptCounts, y = fi * this.entry;
		v[y] = t, v[y + 1] = u, v[y + 2] = d, v[y + 3] = f, v[y + 4] = p, v[y + 5] = _, v[y + 6] = m, v[y + 7] = h, v[y + 8] = g;
	}
	setZones() {
		let { zones: e, place: t, zx1: n, zy1: r, zx2: i, zy2: a, zHas: o } = this;
		for (let s = 0; s < e.length; s++) {
			let c = di * e[s];
			o[s] = +!!t[c], n[s] = t[c + 1], r[s] = t[c + 2], i[s] = t[c + 1] + t[c + 3], a[s] = t[c + 2] + t[c + 4];
		}
	}
	reachOf(e) {
		let { zones: t, inZone: n, zx1: r, zy1: i, zx2: a, zy2: o, zHas: s, reachZones: c } = this, l = t.length, u = this.ax[e], d = this.ay[e], f = this.bx[e], p = this.by[e], m = this.u[e] * l, h = this.v[e] * l, g = Math.min(u, f) - Q, _ = Math.max(u, f) + Q, v = Math.min(d, p) - Q, y = Math.max(d, p) + Q, b = g, x = _, S = v, C = y, w = this.reachUsed, T = w;
		for (let e = 0; e < l; e++) {
			if (!s[e] || n[m + e] || n[h + e]) continue;
			c[T++] = e;
			let t = r[e], l = i[e], u = a[e], d = o[e];
			u <= g || t >= _ || d <= v || l >= y || (b = Math.min(b, t - Qr - 1), x = Math.max(x, u + Qr + 1), S = Math.min(S, l - Qr - 1), C = Math.max(C, d + Qr + 1));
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
		let l = this.wx1[e], u = this.wy1[e], d = this.wx2[e], f = this.wy2[e], p = 16 * e, m = p + $ * this.pieces[e], h = 0;
		for (let e = s; e < c; e++) {
			let s = o[e], c = t[s], g = r[s];
			if (d <= c || l >= g) continue;
			let _ = n[s], v = i[s];
			if (!(f <= _ || u >= v)) for (let e = p; e < m; e += $) {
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
		let { zones: r, inZone: i, zx1: a, zy1: o, zx2: s, zy2: c, zHas: l, piece: u } = this, d = r.length, f = $ * ($r * e + this.pieces[e]), p = 0;
		for (let r = 0; r < d; r++) {
			if (!l[r] || i[t * d + r] || i[n * d + r]) continue;
			let m = a[r], h = o[r], g = s[r], _ = c[r];
			if (!(this.wx2[e] <= m || this.wx1[e] >= g) && !(this.wy2[e] <= h || this.wy1[e] >= _)) for (let t = 16 * e; t < f; t += $) {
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
			let c = di * s;
			if (e.isGroup[s] || !t[c]) continue;
			let u = t[c + 1], d = t[c + 2], f = t[c + 3];
			n[s] = u + (f - qr) / 2, r[s] = d, i[s] = u + f / 2, a[s] = d + Kr, o[g] = s, l[g++] = s;
		}
		Hr(o, g, r), Hr(l, g, n);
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
				let e = n - Kr - 44, t = n - Kr + 44;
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
					let r = o - qr / 2 - 40, i = o - qr / 2 + 40;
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
			let { u: f, v: p } = e.edges[n], m = di * f, h = di * p;
			if (!t[m] || !t[h]) continue;
			let g = t[m + 1] + t[m + 3] / 2, _ = e.isGroup[f] ? t[m + 2] + t[m + 4] / 2 : t[m + 2] + Kr, v = t[h + 1] + t[h + 3] / 2, y = e.isGroup[p] ? t[h + 2] + t[h + 4] / 2 : t[h + 2] + Kr;
			e.isGroup[f] && (this.onBorder(m, v, y), g = this.borderX, _ = this.borderY), e.isGroup[p] && (this.onBorder(h, g, _), v = this.borderX, y = this.borderY);
			let b = Math.abs(g - v) + Math.abs(_ - y);
			Number.isNaN(b) && (d = !0), r[u] = n, a[u] = b, i[u] = u, o[u] = g, s[u] = _, c[u] = v, l[u] = y, u++;
		}
		if (d) {
			let e = Array.from(i.subarray(0, u)).sort((e, t) => a[e] - a[t]);
			i.set(e);
		} else zr(i, u, a);
		for (let t = 0; t < u; t++) {
			let u = i[t], { u: d, v: f, kind: p } = e.edges[r[u]];
			this.u[t] = d, this.v[t] = f, this.flow[t] = +(p === 0), this.ax[t] = o[u], this.ay[t] = s[u], this.bx[t] = c[u], this.by[t] = l[u], n[t] = a[u], this.x1[t] = 1e400;
		}
		return this.laid.fill(-1, 0, u), this.kindAt.fill(-1, 0, ti * u), this.nWays = 0, u;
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
			let t = i[2 * e], n = i[2 * e + 1], p = $ * ($r * a + e), m = s === n;
			r[p] = +!!m, r[p + 1] = m ? s : o, r[p + 2] = m ? Math.min(o, t) : Math.min(s, n), r[p + 3] = m ? Math.max(o, t) : Math.max(s, n), c += Math.abs(t - o) + Math.abs(n - s);
			let h = m ? o < t ? si : ci : s < n ? li : ui;
			e === 0 && (this.leaves[a] = h), this.arrives[a] = h, o = t, s = n, l = Math.min(l, o), u = Math.min(u, s), d = Math.max(d, o), f = Math.max(f, s);
		}
		this.pieces[a] = n, this.length[a] = c, this.cost[a] = Zr.length * c / Jr + Zr.turn * (n - 1), this.met[a] = -1, this.zoned[a] = -1, this.wx1[a] = l, this.wy1[a] = u, this.wx2[a] = d, this.wy2[a] = f;
	}
	waysOf(e, t) {
		let n = this.ax[e], r = this.ay[e], i = this.bx[e], a = this.by[e], o = Math.abs(i - n), s = Math.abs(a - r), c = this.nWays;
		if (t === 0) s <= 4 ? this.add(n, r, 1, i, r) : o <= 4 ? this.add(n, r, 1, n, a) : (this.add(n, r, 2, i, r, i, a), this.add(n, r, 2, n, a, i, a));
		else if (t === 1 && s > 4 && o > 4) {
			if (this.overX(e, (n + i) / 2), o > Yr + 48) {
				let t = Math.sign(i - n) * Q;
				this.overX(e, n + t), this.overX(e, i - t);
			}
			if (this.overY(e, (r + a) / 2), s > 260) {
				let t = Math.sign(a - r) * Q;
				this.overY(e, r + t), this.overY(e, a - t);
			}
		} else if (t === 2) o > 4 && (this.overY(e, Math.min(r, a) - Q), this.overY(e, Math.max(r, a) + Q)), s > 4 && (this.overX(e, Math.min(n, i) - Q), this.overX(e, Math.max(n, i) + Q));
		else if (t === ni) {
			let { zones: t, inZone: c, zx1: l, zy1: u, zx2: d, zy2: f, zHas: p } = this, m = t.length, h = this.u[e], g = this.v[e], _ = Math.min(n, i) - Q, v = Math.max(n, i) + Q, y = Math.min(r, a) - Q, b = Math.max(r, a) + Q;
			for (let t = 0; t < m; t++) {
				if (!p[t] || c[h * m + t] || c[g * m + t]) continue;
				let n = l[t], r = u[t], i = d[t], a = f[t];
				i <= _ || n >= v || a <= y || r >= b || (s > 4 && (this.overX(e, n - Qr), this.overX(e, i + Qr)), o > 4 && (this.overY(e, r - Qr), this.overY(e, a + Qr)));
			}
		} else if (t === ri) for (let e = -70; e <= Q; e += 140) for (let t = -70; t <= Q; t += 140) this.add(n, r, 4, n, r + t, i + e, r + t, i + e, a, i, a), this.add(n, r, 4, n + e, r, n + e, a + t, i, a + t, i, a);
		let { inOrder: l, cost: u } = this;
		for (let e = c; e < this.nWays; e++) {
			let t = e;
			for (; t > c && u[l[t - 1]] > u[e]; t--) l[t] = l[t - 1];
			l[t] = e;
		}
		this.kindAt[ti * e + t] = c, this.kindSize[ti * e + t] = this.nWays - c;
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
			this.waysOf(e, 0), this.laid[e] = this.inOrder[this.kindAt[ti * e]];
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
		let { cost: i, inOrder: a, kindAt: o, kindSize: s } = this, c = Zr.length * this.span[e] / Jr, l = this.laid[e], u = this.costOf(e, l, 1e400);
		for (let t = 0; t < ti; t++) {
			let n = c + Zr.turn * ii[t];
			if (t === ri ? u <= n : u < n - 1e-9) break;
			let r = ti * e + t;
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
		this.laid[e] = l, this.x1[e] = this.wx1[l] - Xr, this.y1[e] = this.wy1[l] - Xr, this.x2[e] = this.wx2[l] + Xr, this.y2[e] = this.wy2[l] + Xr;
	}
	setNear(e, t) {
		let { x1: n, y1: r, x2: i, y2: a, laid: o, u: s, v: c, pieces: l, piece: u, nearWay: d, nearShared: f, nearX1: p, nearY1: m, nearX2: h, nearY2: g, nearFrom: _, nearTo: v, nearPiece: y } = this, b = s[e], x = c[e], S = this.reachX1[e], C = this.reachX2[e], w = this.reachY1[e], T = this.reachY2[e], E = 0, D = 0;
		for (let O = 0; O < t; O++) {
			if (O === e || !(n[O] < C && i[O] > S) || !(r[O] < T && a[O] > w)) continue;
			let t = o[O], k = s[O], A = c[O], j = +(b === k || b === A || x === k || x === A), M = j ? 0 : Xr, N = 16 * t, P = N + $ * l[t], F = D, I = 1e400, L = 1e400, R = -1e400, z = -1e400;
			for (let e = N; e < P; e += $) {
				let t = u[e + 2], n = u[e + 3];
				if (!(n - t > 4)) continue;
				let r = u[e], i = u[e + 1], a, o, s, c;
				r === 1 ? (a = t + 2, s = n - 2, o = i - M, c = i + M) : (a = i - M, s = i + M, o = t + 2, c = n - 2), a < C && s > S && o < T && c > w && (a < I && (I = a), o < L && (L = o), s > R && (R = s), c > z && (z = c), y[D] = r, y[D + 1] = i, y[D + 2] = t, y[D + 3] = n, D += $);
			}
			D !== F && (d[E] = t, f[E] = j, p[E] = I, m[E] = L, h[E] = R, g[E] = z, _[E] = F, v[E] = D, E++);
		}
		this.nNear = E;
	}
	costOf(e, t, n) {
		let { nNear: r, nearShared: i, nearX1: a, nearY1: o, nearX2: s, nearY2: c, nearFrom: l, nearTo: u } = this;
		this.met[t] < 0 && (this.met[t] = this.meets(t, this.u[e], this.v[e])), this.zoned[t] < 0 && (this.zoned[t] = this.zonesNear(t));
		let d = this.cost[t] + Zr.met * this.met[t] + Zr.zone * this.zoned[t];
		if (d >= n || r === 0) return d;
		let f = this.wx1[t], p = this.wy1[t], m = this.wx2[t], h = this.wy2[t], g = 16 * t, _ = g + $ * this.pieces[t];
		for (let e = 0; e < r && d < n; e++) {
			let t = a[e], n = s[e];
			if (t >= m || n <= f) continue;
			let r = o[e], v = c[e];
			if (r >= h || v <= p) continue;
			let y = i[e], b = this.commonNear(g, _, l[e], u[e], y, t, r, n, v);
			if (b === 0) continue;
			let x = b >> ai;
			d += y ? Zr.shared * x : Zr.crossed * x + Zr.beside * (b & oi);
		}
		return d;
	}
	commonNear(e, t, n, r, i, a, o, s, c) {
		let { piece: l, nearPiece: u } = this, d = 0, f = 0;
		for (let p = e; p < t; p += $) {
			let e = l[p], t = l[p + 1], m = l[p + 2], h = l[p + 3];
			if (e === 1) {
				if (t <= o || t >= c || m >= s || h <= a) continue;
			} else if (t <= a || t >= s || m >= c || h <= o) continue;
			if (i) for (let i = n; i < r; i += $) {
				if (e === u[i]) continue;
				let n = u[i + 1];
				n <= m + 2 || n >= h - 2 || t > u[i + 2] + 2 && t < u[i + 3] - 2 && d++;
			}
			else for (let i = n; i < r; i += $) {
				let n = u[i + 1];
				if (e !== u[i]) {
					if (n <= m + 2 || n >= h - 2) continue;
					t > u[i + 2] + 2 && t < u[i + 3] - 2 && d++;
				} else if (t - n < Xr && n - t < Xr) {
					let e = u[i + 2], t = u[i + 3];
					(h < t ? h : t) - (m > e ? m : e) > 12 && f++;
				}
			}
		}
		return d << ai | f;
	}
	common(e, t, n, r, i, a, o) {
		let { piece: s } = this, c = 16 * n, l = $ * ($r * n + this.pieces[n]), u = 0, d = 0;
		for (let n = e; n < t; n += $) {
			let e = s[n], t = s[n + 1], f = s[n + 2], p = s[n + 3];
			if (e === 1) {
				if (t <= i || t >= o || f >= a || p <= r) continue;
			} else if (t <= r || t >= a || f >= o || p <= i) continue;
			for (let n = c; n < l; n += $) {
				let r = s[n + 1];
				if (e !== s[n]) {
					if (r <= f + 2 || r >= p - 2) continue;
					t > s[n + 2] + 2 && t < s[n + 3] - 2 && u++;
				} else if (t - r < Xr && r - t < Xr) {
					let e = s[n + 2], t = s[n + 3];
					(p < t ? p : t) - (f > e ? f : e) > 12 && d++;
				}
			}
		}
		return u << ai | d;
	}
	meets(e, t, n) {
		let { down: r, downX: i, downY: a, across: o, acrossX: s, acrossY: c, centerX: l, centerY: u, nodeDownLo: d, nodeDownHi: f, nodeAcrossLo: p, nodeAcrossHi: m, bandsValid: h, nNodes: g, piece: _ } = this, v = $ * ($r * e + this.pieces[e]), y = 0;
		for (let b = 16 * e; b < v; b += $) {
			let e = _[b + 1], v = _[b + 2], x = _[b + 3];
			if (_[b]) {
				let o = h ? e === u[t] ? t : e === u[n] ? n : -1 : -1;
				if (o >= 0) {
					let e = f[o];
					for (let a = d[o]; a < e; a++) {
						let e = i[a];
						e + qr > v + 8 && e < x - 8 && r[a] !== t && r[a] !== n && y++;
					}
				} else for (let o = gi(a, g, e - Kr - 44); o < g && !(a[o] >= e - Kr + 44); o++) {
					let e = i[o];
					e + qr > v + 8 && e < x - 8 && r[o] !== t && r[o] !== n && y++;
				}
			} else {
				let r = h ? e === l[t] ? t : e === l[n] ? n : -1 : -1;
				if (r >= 0) {
					let e = m[r];
					for (let i = p[r]; i < e; i++) {
						let e = c[i];
						e + 100 > v + 8 && e < x - 8 && o[i] !== t && o[i] !== n && y++;
					}
				} else for (let r = gi(s, g, e - qr / 2 - 40); r < g && !(s[r] >= e - qr / 2 + 40); r++) {
					let e = c[r];
					e + 100 > v + 8 && e < x - 8 && o[r] !== t && o[r] !== n && y++;
				}
			}
		}
		return y;
	}
};
function gi(e, t, n) {
	let r = 0, i = t;
	for (; r < i;) {
		let t = r + i >> 1;
		e[t] <= n ? r = t + 1 : i = t;
	}
	return r;
}
var _i = /* @__PURE__ */ new WeakMap();
function vi(e) {
	_i.delete(e);
}
function yi(e, t, n) {
	let r = _i.get(e);
	return r || (r = new hi(e), _i.set(e, r)), r.asks(t, n);
}
// src/layout/flow/judge.ts
function bi(e, t) {
	let n = e.finish();
	return {
		layout: n,
		...da(e.m, n, t),
		unlike: e.unlike,
		stats: xi(e),
		eng: e,
		restore: e.keep()
	};
}
function xi(e) {
	return {
		unstacked: e.unstacked() + e.misdrawn,
		astray: e.astray
	};
}
function Si(e, t, n) {
	if (n) {
		if (t.y >= e.y + e.height) return !1;
		let n = t.x + t.width / 2 - (e.x + e.width / 2);
		return n < -44 || n <= 44 && t.y < e.y - 44;
	}
	return t.y >= e.y + e.height - 1 ? !1 : t.x + t.width <= e.x + 1 || t.y + t.height <= e.y + 1 && t.x < e.x + e.width - 1;
}
function Ci(e, t) {
	return (e.unstacked ?? 0) - (t.unstacked ?? 0) || (e.astray ?? 0) - (t.astray ?? 0);
}
var wi = 12, Ti = 5, Ei = .3, Di = .25, Oi = .3, ki = .5, Ai = .5, ji = ({ over: e, room: t, tracks: n, turned: r, parted: i, down: a, unlike: o }) => wi * (e - 1) + Ti * t + Ei * n + Di * r + Ai * i + Oi * a + ki * o;
function Mi(e) {
	let { crossings: t, sharedCrossings: n, zonesPassed: r, railBends: i, railWinds: a, railLen: o, railLong: s } = e.lines, { flowTurns: c = 0 } = e.lines;
	return .6 * t + r + .3 * n + .25 * (i + a + c) + .1 * o + .2 * s + .3 * ((e.lines.flowAgainst ?? 0) / 212) + ji(e);
}
var Ni = (e) => ({
	misread: e.lines.misread ?? 0,
	cost: Mi(e)
}), Pi = (e, t, n) => e.misread < t.misread || e.misread === t.misread && e.cost < t.cost - n;
function Fi({ lines: e, over: t }) {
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
function Ii(e, t, n = Ri(e)) {
	if (!n) return .5;
	let r = n.width / t.fitW, i = n.height / t.fitH;
	return Math.max(.5, i, r < 1 ? 1 - .5 * (1 - r) / .30000000000000004 : r);
}
function Li(e, t, n = Ri(e)) {
	return n ? n.width * n.height / (t.fitW * t.fitH) : 0;
}
function Ri(e) {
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
var zi = 12, Bi = /* @__PURE__ */ new Float64Array(64), Vi = /* @__PURE__ */ new Float64Array(64);
function Hi(e) {
	let t = 0;
	for (let n in e.nodes) {
		let r = e.nodes[n];
		t === Bi.length && (Bi = Ui(Bi), Vi = Ui(Vi)), Bi[t] = r.x + r.width / 2, Vi[t] = r.y, t++;
	}
	let n = (e) => {
		e.sort();
		let t = 0;
		for (let n = 0; n < e.length; n++) (n === 0 || e[n] - e[n - 1] > zi) && t++;
		return t;
	};
	return n(Bi.subarray(0, t)) + n(Vi.subarray(0, t));
}
function Ui(e) {
	let t = new Float64Array(2 * e.length);
	return t.set(e), t;
}
function Wi(e, t) {
	let { from: n, to: r, ways: i } = Ki(e), a = [], o = [], s = [], c = [], l = Array(i).fill(-1), u = Array(i).fill(0), d = Array(i).fill(0);
	for (let e = 0; e < n.length; e++) {
		let i = r[e], f = t.nodes[i] ?? t.groups[i];
		if (!f) continue;
		let p = n[e], m = f.x + f.width / 2, h = f.y + f.height / 2, g = 1;
		for (let e = l[p]; e >= 0; e = c[e]) {
			let t = h - o[e];
			(Math.abs(t) > zi ? t > 0 : m >= a[e]) && (g = Math.max(g, s[e] + 1));
		}
		c.push(l[p]), l[p] = a.length, a.push(m), o.push(h), s.push(g), u[p] = u[p] + 1, d[p] = Math.max(d[p], g);
	}
	let f = 0;
	for (let e = 0; e < i; e++) f += u[e] - d[e];
	return f;
}
var Gi = /* @__PURE__ */ new WeakMap();
function Ki(e) {
	let t = Gi.get(e);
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
	return n.ways = r.size, Gi.set(e, n), n;
}
function qi(e, t) {
	let n = 0;
	for (let r of $i(e).fans) n += Ji(e, t, Zi(e, t, r)) - 1;
	return n;
}
function Ji(e, t, n) {
	let r = [], i = [];
	for (let a of n) {
		let n = Yi(e, t, a);
		n && (r.push(n.x + n.width / 2), i.push(n.y + n.height / 2));
	}
	return Math.max(1, Math.min(Xi(r), Xi(i)));
}
var Yi = (e, t, n) => t.nodes[e.ids[n]] ?? t.groups[e.ids[n]];
function Xi(e) {
	e.sort((e, t) => e - t);
	let t = 0;
	for (let n = 0; n < e.length; n++) (n === 0 || e[n] - e[n - 1] > zi) && t++;
	return t;
}
var Zi = (e, t, { to: n, aside: r }) => Ji(e, t, r) < Ji(e, t, n) ? r : n, Qi = /* @__PURE__ */ new WeakMap();
function $i(e) {
	let t = Qi.get(e);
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
	return Qi.set(e, r), r;
}
function ea(e, t) {
	let { fans: n } = $i(e);
	return n.map((n) => {
		let r = Yi(e, t, n.from), i = Zi(e, t, n);
		if (!r || Ji(e, t, i) > 1) return;
		let a = -1, o = 1e400;
		for (let n of i) {
			let i = Yi(e, t, n);
			if (!i) continue;
			let s = Math.abs(i.x + i.width / 2 - r.x - r.width / 2) + Math.abs(i.y + i.height / 2 - r.y - r.height / 2);
			s < o && (o = s, a = n);
		}
		return [a, ...n.to.filter((e) => !i.includes(e))];
	});
}
var ta = /* @__PURE__ */ new Int32Array(64), na = /* @__PURE__ */ new Int32Array(64), ra = /* @__PURE__ */ new Int32Array(64);
function ia(e, t) {
	ta.length < e.n && (ta = new Int32Array(e.n), na = new Int32Array(e.n), ra = new Int32Array(e.n));
	let n = 0, r = 0, { of: i } = $i(e), a = ea(e, t);
	for (let [o, { u: s, v: c, kind: l, work: u, lca: d }] of e.edges.entries()) {
		if (l !== 0 || !u) continue;
		let f = a[i[o]];
		if (f && !f.includes(c)) continue;
		let p = t.nodes[e.ids[s]], m = t.nodes[e.ids[c]];
		if (!p || !m) continue;
		let h = Math.abs(m.x + m.width / 2 - p.x - p.width / 2);
		p.y - m.y > h ? n++ : (ta[d] === 0 && na[d] === 0 && (ra[r++] = d), m.y - p.y > h ? ta[d] = ta[d] + 1 : na[d] = na[d] + 1);
	}
	for (let e = 0; e < r; e++) {
		let t = ra[e];
		n += Math.min(ta[t], na[t] + 1), ta[t] = 0, na[t] = 0;
	}
	return n;
}
var aa = /* @__PURE__ */ new WeakMap();
function oa(e) {
	let t = aa.get(e);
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
	return aa.set(e, i), i;
}
function sa(e, t, n) {
	let { starts: r, reach: i } = oa(e), a = qn + n.gapFlowY, o = 0;
	for (let n = 0; n < r.length; n++) {
		let s = t.nodes[e.ids[r[n]]];
		if (!s) continue;
		let c = s.y;
		for (let r of i[n]) {
			let n = t.nodes[e.ids[r]];
			n && n.y < c && (c = n.y);
		}
		s.y - c > zi && (o += (s.y - c) / a);
	}
	return o;
}
var ca = /* @__PURE__ */ new WeakMap();
function la(e) {
	let t = ca.get(e);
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
	return ca.set(e, r), r;
}
function ua(e, t) {
	let n = 0;
	for (let { from: r, to: i, lines: a } of la(e)) {
		let o = Yi(e, t, r), s = Yi(e, t, i);
		o && s && s.y + s.height <= o.y + 1 && (n += a);
	}
	return n;
}
var da = (e, t, n) => {
	let r = Ri(t);
	return {
		over: Ii(t, n, r),
		room: Li(t, n, r),
		tracks: Hi(t),
		turned: Wi(e, t),
		parted: qi(e, t),
		down: ia(e, t) + sa(e, t, n) + ua(e, t)
	};
};
function fa(e, t, n) {
	return yi(e, t.layout, n.estimate) + ji(t);
}
// src/layout/likeGroups.ts
function pa(e, t, n) {
	let r = e.get(t);
	r ? r.push(n) : e.set(t, [n]);
}
function ma(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.icon.toLowerCase();
		t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
var ha = /* @__PURE__ */ new WeakMap();
function ga(e) {
	for (let t = 0; t < e.groups.length; t++) if (e.groups[t]?.like !== void 0) return !0;
	return !1;
}
function _a(e) {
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
	for (let e of u) pa(d, e.from, e), pa(f, e.to, e);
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
function va(e, t, n) {
	for (let r = e.get(n)?.parentId; r !== void 0; r = e.get(r)?.parentId) if (r === t) return !0;
	return !1;
}
function ya(e, t) {
	let n = 0;
	for (let r = e.get(t)?.parentId; r !== void 0; r = e.get(r)?.parentId) n++;
	return n;
}
function ba(e, t, n) {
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
var xa = "__like_slot", Sa = 1e5;
function Ca(e, t) {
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
function wa(e, t, n) {
	let r = n === void 0 ? t : `${t}\0${n}`, i = e.neighbors.get(r);
	if (i === void 0) {
		let a = Ca(e, n ?? t).all;
		i = /* @__PURE__ */ new Set();
		for (let n of Ca(e, t).all) {
			for (let t of e.outByNode.get(n) ?? []) a.has(t.to) || i.add(`out:${t.to}`);
			for (let t of e.inByNode.get(n) ?? []) a.has(t.from) || i.add(`in:${t.from}`);
		}
		e.neighbors.set(r, i);
	}
	return i;
}
function Ta(e, t, n) {
	for (let r of e.outByNode.get(t) ?? []) n("out", r.to, r.animate);
	for (let r of e.inByNode.get(t) ?? []) n("in", r.from, r.animate);
}
function Ea(e, t) {
	e.set(t, (e.get(t) ?? 0) + 1);
}
function Da(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) for (let e of n) t.add(e);
	return t;
}
function Oa(e, t) {
	let n = 0;
	for (let r of e) t.has(r) && n++;
	return n;
}
function ka(e, t, n) {
	let r = n === void 0 ? -1 : e.indexOf(n);
	e.splice(r >= 0 ? r + 1 : e.length, 0, t);
}
function Aa(e) {
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		for (let n of e.nodeSlots) Ea(t, n.icon);
		for (let t of e.childGroupSlots) n(t);
	};
	return n(e), t;
}
function ja(e, t) {
	let n = 0, r = 0;
	for (let i of /* @__PURE__ */ new Set([...e.keys(), ...t.keys()])) {
		let a = e.get(i) ?? 0, o = t.get(i) ?? 0;
		n += Math.min(a, o), r += Math.max(a, o);
	}
	return [r === 0 ? 0 : n / r, n];
}
function Ma(e, t) {
	let [n, r] = ja(e, t);
	return {
		score: Math.round(n * 1e3) + (e.size === 0 && t.size === 0 ? 10 : 0),
		apart: e.size > 0 && t.size > 0 && r === 0
	};
}
function Na(e, t) {
	return t ? `${e}\0${t}` : e;
}
function Pa(e, t, n) {
	let r = {
		slotId: `${xa}_n_${e.nodeSlotCount++}`,
		icon: n.icon.toLowerCase(),
		...n.mount ? { mount: n.mount } : {},
		memberNodes: /* @__PURE__ */ new Map([[t, n.id]])
	};
	return e.nodeSlotByActual.set(n.id, r), r;
}
function Fa(e, t, n) {
	let { idx: r } = e, i = {
		slotId: `${xa}_g_${e.groupSlotCount++}`,
		memberGroups: /* @__PURE__ */ new Map([[t, n]]),
		childGroupSlots: [],
		nodeSlots: []
	};
	for (let a of r.directNodes.get(n) ?? []) i.nodeSlots.push(Pa(e, t, a));
	for (let a of r.childGroups.get(n) ?? []) i.childGroupSlots.push(Fa(e, t, a));
	return i;
}
function Ia(e, t, n, r) {
	let i = t.map((e) => Aa(e)), a = n.map((t) => ma(e.descNodes.get(t) ?? [])), o = t.map((t) => Da([...t.memberGroups.values()].map((t) => wa(e, t)))), s = n.map((t) => wa(e, t)), c = t.map((t) => Da([...t.memberGroups].map(([t, n]) => wa(e, n, t)))), l = n.map((t) => wa(e, t, r));
	return t.map((t, r) => {
		let u = [...t.memberGroups.values()], d = i[r], f = u.map((t) => e.groupById.get(t)?.icon).filter((e) => e !== void 0);
		return n.map((t, n) => {
			let i = e.writtenPeers.get(t);
			if (i !== void 0 && u.some((e) => i.has(e))) return Sa;
			let p = a[n], m = Ma(d, p);
			if (m.apart && Oa(s[n], o[r]) === 0) return -1e400;
			let h = e.groupById.get(t)?.icon, g = h && f.length > 0 ? f.includes(h) ? 40 : -20 : 0, _ = Oa(l[n], c[r]);
			return m.score + _ * 50 + g;
		});
	});
}
function La(e, t, n, r, i) {
	n.memberGroups.set(t, r), i.push([n, r]);
	let a = n.childGroupSlots, o = e.idx.childGroups.get(r) ?? [];
	if (o.length === 0) return;
	if (a.length === 0) {
		for (let n of o) a.push(Fa(e, t, n));
		return;
	}
	let s = ba(a.length, o.length, Ia(e.idx, a, o, t)), c = /* @__PURE__ */ new Map();
	for (let [e, t] of s) c.set(t, a[e]);
	for (let [n, r] of s) La(e, t, a[n], o[r], i);
	for (let n = 0; n < o.length; n++) {
		if (c.has(n)) continue;
		let r = Fa(e, t, o[n]), i;
		for (let e = n - 1; e >= 0 && i === void 0; e--) i = c.get(e);
		ka(a, r, i);
	}
}
function Ra(e, t) {
	let { idx: n } = e, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o = !0;
	for (let [s, c] of t.memberNodes) {
		let t = Ca(n, s), l = o;
		o = !1, Ta(n, c, (o, s, c) => {
			if (!t.all.has(s)) {
				let e = `${o}:${s}`;
				r.set(e, !!r.get(e) || c);
				return;
			}
			if (!t.nodes.has(s)) return;
			let u = e.nodeSlotByActual.get(s);
			if (u && i.add(`${o}:${u.slotId}`), l) {
				let e = n.nodeById.get(s)?.icon.toLowerCase();
				e && Ea(a, `${o}:${e}`);
			}
		});
	}
	return {
		outside: r,
		partners: i,
		icons: a
	};
}
function za(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	return Ta(e, n, (n, a, o) => {
		if (!t.all.has(a)) {
			let e = `${n}:${a}`;
			r.set(e, !!r.get(e) || o);
		} else if (t.nodes.has(a)) {
			let t = e.nodeById.get(a)?.icon.toLowerCase();
			t && Ea(i, `${n}:${t}`);
		}
	}), {
		outside: r,
		icons: i
	};
}
function Ba(e, t) {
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
function Va(e, t, n, r) {
	let i = 0;
	return Ta(e, r, (e, r) => {
		let a = t.get(r);
		a && n.partners.has(`${e}:${a.slotId}`) && (i += 30);
	}), i;
}
function Ha(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let { slots: i, nodes: a, slotLines: o, alone: s } of t) {
		let t = new Map(i.map((e, t) => [e, t]));
		for (let [i, { id: c }] of a.entries()) r.set(c, () => {
			let r = n.get(c);
			if (!r) return 0;
			let a = t.get(r), l = Va(e, n, o[a], c);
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
					for (let t of [...u]) Ta(e, t, (e, t) => u.add(t));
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
function Ua(e, t, n) {
	let { idx: r } = e, i = Ca(r, t), a = /* @__PURE__ */ new Map(), o = [];
	for (let [t, s] of n) {
		let n = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
		for (let e of t.nodeSlots) pa(n, Na(e.icon, e.mount), e);
		for (let e of r.directNodes.get(s) ?? []) pa(c, Na(e.icon.toLowerCase(), e.mount), e);
		for (let [t, s] of c) {
			let c = n.get(t);
			if (c && c.length !== 0) {
				if (c.length === 1 && s.length === 1) a.set(s[0].id, c[0]);
				else {
					let t = c.map((t) => Ra(e, t)), n = s.map((e) => za(r, i, e.id)), a = t.map((e) => n.map((t) => Ba(e, t)));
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
		let o = n.map((e, n) => t.map(({ id: t }, o) => i[n][o] + Va(r, a, e, t)));
		for (let [n, r] of ba(e.length, t.length, o)) a.set(t[r].id, e[n]);
	}
	return Ha(r, o, a), a;
}
function Wa(e, t, n, r) {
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
			ka(i.nodeSlots, Pa(e, t, o), c);
		}
	}
}
function Ga(e, t) {
	let n = {
		idx: e,
		nodeSlotByActual: /* @__PURE__ */ new Map(),
		groupSlotCount: 0,
		nodeSlotCount: 0
	}, r = t[0], i = Fa(n, r, r);
	for (let e of t.slice(1)) {
		let t = [];
		La(n, e, i, e, t), Wa(n, e, t, Ua(n, e, t));
	}
	return {
		rootSlot: i,
		nodeSlotByActual: n.nodeSlotByActual
	};
}
function Ka(e, t) {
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
		t.groupById.has(e) && (e === r.id || va(t.groupById, r.id, e) || va(t.groupById, e, r.id) || (n.has(r.id) || n.set(r.id, r.id), n.has(e) || n.set(e, e), i(r.id, e), a.add(r.id), o.set(e, (o.get(e) ?? 0) + 1)));
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of n.keys()) pa(s, r(e), e);
	let c = [];
	for (let e of s.values()) {
		if (e.length < 2) continue;
		let n = e.filter((n) => !e.some((e) => e !== n && va(t.groupById, e, n)));
		if (n.length < 2) continue;
		n.sort((e, n) => {
			let r = +!!a.has(e), i = +!!a.has(n);
			if (r !== i) return r - i;
			let s = o.get(e) ?? 0, c = o.get(n) ?? 0;
			return s === c ? (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0) : c - s;
		});
		let [r, ...i] = n;
		i.sort((e, n) => (t.groupDeclIdx.get(e) ?? 0) - (t.groupDeclIdx.get(n) ?? 0));
		let s = [r, ...i], l = s.map((e) => ya(t.groupById, e));
		c.push({
			members: s,
			maxDepth: Math.max(...l),
			depth: Math.min(...l)
		});
	}
	return c;
}
function qa(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r = 0; r < t.length; r++) {
		let i = t[r];
		for (let a = 0; a < t.length; a++) {
			if (r === a) continue;
			let o = t[a];
			if (o.depth >= i.depth) continue;
			let s = /* @__PURE__ */ new Set(), c = !0;
			for (let t of i.members) {
				let n = o.members.find((n) => va(e.groupById, n, t));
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
function Ja(e) {
	if (!ga(e)) return [];
	let t = ha.get(e);
	if (t !== void 0) return t;
	let n = _a(e), r = qa(n, Ka(e, n));
	r.sort((e, t) => t.maxDepth - e.maxDepth || (n.groupDeclIdx.get(e.members[0]) ?? 0) - (n.groupDeclIdx.get(t.members[0]) ?? 0));
	let i = [];
	for (let e of r) {
		let t = n.groupById.get(e.members[0])?.parentId ?? null, r = e.members.every((e) => (n.groupById.get(e)?.parentId ?? null) === t), a = Ga(n, e.members);
		i.push({
			id: e.members[0],
			members: e.members,
			isParallelSiblings: r,
			mapping: a
		});
	}
	return ha.set(e, i), i;
}
// src/layout/flow/alike.ts
function Ya() {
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
function Xa(e, t) {
	let n = [], r = [], i = Ya(), a = /* @__PURE__ */ new Map(), o, s = (t) => {
		o ??= Qa(e);
		let n = /* @__PURE__ */ new Map();
		for (let e of t) for (let [t, r] of o.get(e) ?? []) r > (n.get(t) ?? 0) && n.set(t, r);
		return n;
	}, c = (e) => {
		let t = i.of(e);
		return [e, ...[...i.ids()].filter((n) => n !== e && i.of(n) === t)];
	}, l = Ja(e);
	for (let e of l) Za(e.mapping.rootSlot, i);
	for (let e of l) eo(e, n, a, r, i, (e, t) => Ma(s(c(e)), s(t.flatMap(c))));
	return r.length > 0 && to(e, t, n, i, (e, t) => Ma(s(c(e)), s(c(t)))), {
		phantomSpecs: n,
		likeLinks: r,
		kinOf: i.of
	};
}
function Za(e, t) {
	let n;
	for (let r of e.memberGroups.values()) n === void 0 ? n = r : t.join(n, r);
	for (let n of e.childGroupSlots) Za(n, t);
}
function Qa(e) {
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
function $a(e, t, n) {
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
function eo(e, t, n, r, i, a) {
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
			o.length !== 0 && $a(r.length, o.length, (e, t) => a(o[t].id, [...r[e].memberGroups.values()])).forEach((e, t) => {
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
function to(e, t, n, r, i) {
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
		ro(t, o, a, p, r, c, d, i);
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
var no = "\0group";
function ro(e, t, n, r, i, a, o, s) {
	let c = /* @__PURE__ */ new Map();
	for (let a of e) for (let e of t.get(a) ?? []) {
		let t = i.of(e), o = c.get(t);
		if (!o) {
			let r = n.get(e);
			o = {
				kind: r?.group ? no : `${r?.icon.toLowerCase()}\u0000${r?.mount ?? ""}`,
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
		if (t.kind === no) {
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
function io(e, t, n) {
	let r = {
		followers: /* @__PURE__ */ new Map(),
		isFollower: new Uint8Array(e.n),
		inLike: new Uint8Array(e.n),
		twinPairs: []
	};
	return oo(e, t, r), so(e, r, ao(e.n, e.parent, n, r.twinPairs)), r;
}
function ao(e, t, n, r) {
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
function oo(e, t, n) {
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
function so(e, t, n) {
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
function co(e, t, n) {
	lo(t.followers, n), uo(e, t, n);
}
function lo(e, t) {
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
function uo(e, t, n) {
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
function fo(e, t) {
	let n = [""], r = /* @__PURE__ */ new Map();
	for (let t of e.groups) r.has(t.id) || (r.set(t.id, n.length), n.push(t.id));
	let i = n.length;
	for (let t of e.nodes) r.has(t.id) || (r.set(t.id, n.length), n.push(t.id));
	let a = Xa(e, n.length), { phantomSpecs: o } = a, s = n.length;
	for (let e of o) r.has(e.id) || (r.set(e.id, n.length), n.push(e.id));
	let c = n.length, l = new Uint8Array(c), u = new Int32Array(c), d = new Uint8Array(c), f = new Uint8Array(c), p = Array.from({ length: c }, () => []), m = Array(c).fill(""), h = new Uint8Array(c), g = new Float64Array(c), _ = new Float64Array(c), v = Array(c).fill("");
	l[0] = 1, u[0] = -1;
	for (let t of e.groups) {
		let e = r.get(t.id);
		e >= i || (l[e] = 1, u[e] = t.parentId === void 0 ? 0 : r.get(t.parentId) ?? 0, m[e] = t.label, h[e] = t.icon === void 0 ? 0 : 1, g[e] = Cn(t.label, t.icon !== void 0), _[e] = Sn(t.label, t.icon !== void 0) - 12);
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
	let ee = [];
	for (let t of e.steps) for (let e of [...t.animations, ...t.statics]) {
		let t = r.get(e.from), n = r.get(e.to);
		if (t === void 0 || n === void 0 || t === n) continue;
		let i = [[t, n]];
		(e.direction === "bidirectional" || e.response) && i.push([n, t]);
		for (let [e, t] of i) {
			let [n, r, i] = A(e, t);
			r !== i && r !== n && i !== n && ee.push([r, i]);
		}
	}
	let te = new Int32Array(c);
	{
		let e = new Int32Array(c);
		for (let t = 0; t < c; t++) for (let n of C[t]) e[n] = e[n] + 1;
		let t = [];
		for (let n = 0; n < c; n++) e[n] === 0 && t.push(n);
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			for (let n of C[r]) te[n] < te[r] + 1 && (te[n] = te[r] + 1), e[n] = e[n] - 1, e[n] === 0 && t.push(n);
		}
	}
	let B = new Float64Array(c).fill(1e400), V = new Uint8Array(c);
	{
		let e = 0;
		for (let t of k) B[t.u] === 1e400 && (B[t.u] = e++), B[t.v] === 1e400 && (B[t.v] = e++), V[t.u] = 1, V[t.v] = 1;
		for (let e = 0; e < c; e++) B[e] === 1e400 && (B[e] = 1e6 + e);
		let t = (e) => {
			for (let n of p[e]) t(n), B[n] < B[e] && (B[e] = B[n]), V[n] && (V[e] = 1);
		};
		t(0);
	}
	let ne = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map(), ie = (e, t, n) => {
		let i = r.get(t.from), a = r.get(t.to);
		if (n === 0 || i === void 0 || a === void 0 || i === a) return;
		let o = i < a ? i * c + a : a * c + i;
		e.set(o, Math.max(n, e.get(o) ?? 0));
	};
	for (let { animations: t, statics: n } of e.steps) {
		for (let e of [...t, ...n]) ie(ne, e, yn(e.label));
		let e = (e, t) => e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from;
		for (let n of t) ie(re, n, bn(t.filter((t) => e(n, t)).length));
	}
	let ae = new Float64Array(c);
	for (let t of e.nodes) {
		let e = r.get(t.id);
		e !== void 0 && (ae[e] = (vn(t.label, t.sub) - Kn) / 2);
	}
	let oe = /* @__PURE__ */ new Set(), H = /* @__PURE__ */ new Set();
	for (let e of k) oe.add(e.u < e.v ? e.u * c + e.v : e.v * c + e.u), (l[e.u] || l[e.v]) && e.cu !== e.lca && e.cv !== e.lca && H.add(e.cu < e.cv ? e.cu * c + e.cv : e.cv * c + e.cu);
	let se = new Float64Array(c);
	for (let t of Zt(e)) {
		let e = r.get(t);
		e !== void 0 && (se[e] = 30);
	}
	let U = {
		n: c,
		ids: n,
		index: r,
		isGroup: l,
		parent: u,
		kids: p,
		phantom: d,
		mounted: f,
		iconOf: v,
		flowIdx: B
	}, ce = io(U, a, k), { followers: le, isFollower: ue, inLike: de, twinPairs: W } = ce;
	for (let e = !0; e;) {
		e = !1;
		for (let [t, n] of le) for (let r of n) if (r.written) {
			V[r.target] && !V[t] && (V[t] = 1, e = !0);
			for (let [t, n] of r.map) V[n] && !V[t] && (V[t] = 1, e = !0);
		}
		if (e) {
			for (let e = 1; e < c; e++) if (V[e]) for (let t = u[e]; t > 0 && !V[t]; t = u[t]) V[t] = 1;
		}
	}
	co(U, ce, {
		titleEnd: _,
		minW: g,
		loop: se,
		labelNeed: ne,
		linked: oe,
		boxLinked: H
	});
	let G = new Uint8Array(c * c);
	for (let [e, t] of [[oe, 1], [H, 2]]) for (let n of e) {
		let e = Math.floor(n / c), r = n % c;
		G[e * c + r] = G[e * c + r] | t, G[r * c + e] = G[r * c + e] | t;
	}
	let K = Array.from({ length: c }, () => []), q = Array.from({ length: c }, () => []), fe = Array.from({ length: c }, () => []), pe = new Int32Array(c), me = new Uint8Array(c), he = new Int32Array(c);
	for (let e = 0; e < k.length; e++) {
		let t = k[e];
		if (!l[t.u] && !l[t.v] && t.cu !== t.lca && t.cv !== t.lca) for (let n = t.lca; n >= 0; n = u[n]) K[n].push(e);
		let n = e + 1, r = 0;
		for (let e = u[t.u]; e >= 0; e = u[e]) pe[e] === n ? me[e] = me[e] | 1 : (pe[e] = n, me[e] = 1, he[r++] = e);
		for (let e = u[t.v]; e >= 0; e = u[e]) pe[e] === n ? me[e] = me[e] | 2 : (pe[e] = n, me[e] = 2, he[r++] = e);
		let i = (l[t.u] ? 4 : 0) | (l[t.v] ? 8 : 0) | (t.cu !== t.lca && t.cv !== t.lca ? 16 : 0);
		for (let t = 0; t < r; t++) {
			let n = he[t];
			q[n].push(e), fe[n].push(me[n] | i);
		}
	}
	let ge = K.map((e) => Int32Array.from(e)), _e = q.map((e) => Int32Array.from(e)), J = fe.map((e) => Uint8Array.from(e));
	po(k, c);
	let Y = k.length, ve = new Int32Array(Y), ye = new Int32Array(Y), be = new Int32Array(Y), xe = new Int32Array(Y), Se = new Int32Array(Y), Ce = new Uint8Array(Y), we = new Uint8Array(Y), Te = new Uint8Array(Y), Ee = new Float64Array(Y);
	for (let e = 0; e < Y; e++) {
		let t = k[e];
		ve[e] = t.u, ye[e] = t.v, be[e] = t.cu, xe[e] = t.cv, Se[e] = t.lca, Ce[e] = t.kind, we[e] = +!!t.work, Te[e] = +((t.kind === 1 || t.kind === 3) && !l[t.u] && !l[t.v]), Ee[e] = t.w;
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
		feeds: ee,
		flowIdx: B,
		grank: te,
		minW: g,
		labels: m,
		hasIcon: h,
		loop: se,
		connected: V,
		dag: C,
		titleEnd: _,
		followers: le,
		isFollower: ue,
		inLike: de,
		likeOf: y,
		twinPairs: W,
		phantom: d,
		labelNeed: ne,
		stopsNeed: re,
		over: ae,
		mounted: f,
		linked: oe,
		boxLinked: H,
		pairs: G,
		closing: O,
		rulesEdges: ge,
		subtreeEdges: _e,
		subtreeEdgeMask: J,
		eU: ve,
		eV: ye,
		eCu: be,
		eCv: xe,
		eLca: Se,
		eKind: Ce,
		eWork: we,
		eBack: Te,
		hasBack: Te.includes(1),
		eW: Ee
	};
}
function po(e, t) {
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
// src/layout/flow/arrangement.ts
var mo = 1, ho = 3, go = 0, _o = 2, vo = new TextDecoder("utf-16le", { ignoreBOM: !0 }), yo = class {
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
	placedArrays;
	keptArrays;
	sigUnits;
	constructor(e, t) {
		this.m = e, this.names = e, this.prm = t;
		let n = e.n;
		this.P = Array.from({ length: n }, () => []), this.M = Array.from({ length: n }, () => []), this.pp = new Int32Array(n), this.pm = new Int32Array(n), this.layered = new Uint8Array(n), this.orient = new Uint8Array(n), this.ranks = Array.from({ length: n }, () => []), this.active = new Uint8Array(n).fill(1), this.memb = new Int32Array(n), this.yDirty = new Uint8Array(n).fill(1), this.xDirty = new Uint8Array(n).fill(1), this.bandOf = new Int32Array(n), this.rowHead = new Uint8Array(n), this.rowTail = new Uint8Array(n), this.rowsOfGroups = new Uint8Array(n), this.isoOf = Array(n).fill(void 0);
		let r = $n(e, t.likeStack > 0);
		this.leadOf = r.leadOf, this.peers = r.peers, this.copies = r.copies, this.alike = r.alike, this.piles = r.piles, this.free = r.free, this.pilePairs = r.pilePairs, this.columns = r.columns, this.columnPairs = r.columnPairs, this.columnLive = new Uint8Array(this.columns.length), this.pinSide = new Int8Array(n).fill(-1), this.placedArrays = [
			this.pp,
			this.pm,
			this.layered,
			this.orient,
			this.pinSide,
			this.bandOf,
			this.rowHead,
			this.rowTail
		], this.keptArrays = [...this.placedArrays, this.rowsOfGroups], this.sigUnits = n < 53248 ? new Uint16Array(this.placedArrays.length * n) : void 0, this.pinsOf = Array(n).fill(void 0), this.placeOnBorders(), this.rootIso = new Uint8Array(n), this.piece = new Int32Array(n).fill(-1), this.cutPieces(), this.usePiece(0);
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
		let { m: e } = this, t = ao(e.n, e.parent, e.edges, e.twinPairs), n = /* @__PURE__ */ new Map();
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
	signature() {
		let e = this.placedArrays, t = this.m.n, n = this.sigUnits;
		if (!n) return e.map((e) => e.join()).join(";");
		let r = 0;
		for (let i = 0; i < e.length; i++) {
			let a = e[i];
			for (let e = 0; e < t; e++) n[r++] = a[e] + 1;
		}
		return vo.decode(n);
	}
	keep() {
		let e = this.kept();
		return () => this.take(e);
	}
	kept() {
		let e = (e) => e.map((e) => e.slice()), t = this.keptArrays, n = this.m.n, r = new Int32Array(t.length * n);
		for (let e = 0; e < t.length; e++) r.set(t[e], e * n);
		return {
			P: e(this.P),
			M: e(this.M),
			ranks: this.ranks.map(e),
			iso: this.isoOf.map((e) => e?.slice()),
			arrays: r
		};
	}
	take({ P: e, M: t, ranks: n, iso: r, arrays: i }) {
		for (let i = 0; i < e.length; i++) {
			let a = e[i], o = t[i], s = n[i], c = r[i], l = !1;
			bo(this.P[i], a) || (this.P[i] = a.slice(), l = !0), bo(this.M[i], o) || (this.M[i] = o.slice(), l = !0), xo(this.ranks[i], s) || (this.ranks[i] = s.map((e) => e.slice()), l = !0);
			let u = this.isoOf[i];
			(c === void 0 || u === void 0 ? c !== u : !bo(u, c)) && (this.isoOf[i] = c?.slice(), l = !0), l && this.dirtyYGroup(i);
		}
		let { m: a, keptArrays: o } = this, { n: s, parent: c, isGroup: l } = a, u = 0;
		for (let e = 0; e < o.length; e++) {
			let t = o[e];
			for (let e = 0; e < s; e++) {
				let n = i[u++];
				t[e] !== n && (t[e] = n, l[e] ? this.dirtyYGroup(e) : c[e] >= 0 && this.dirtyYGroup(c[e]));
			}
		}
	}
	rel(e, t) {
		return this.pp[e] < this.pp[t] ? this.pm[e] < this.pm[t] ? go : mo : this.pm[t] < this.pm[e] ? _o : ho;
	}
	unstacked() {
		if (this.alike.length === 0) return 0;
		let e = new Set(this.boxesOf(0)), t = 0;
		for (let [n, r] of this.alike) e.has(n) && e.has(r) && this.rel(n, r) !== mo && t++;
		return t + this.crossed((t) => e.has(t));
	}
	inOrder(e, t) {
		let n = -1;
		for (let r of e) if (t(r)) {
			if (n >= 0 && this.rel(n, r) !== mo) return !1;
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
					e === go ? t = !0 : e === _o && (o = !0);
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
			if (i.every((e) => this.rel(e, t) === mo)) continue;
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
		if (n === 1) r = Gr(t);
		else {
			let e = Ur(t, n);
			if (e.length > 1) for (let t = 0; t < e.length; t++) {
				let n = e[t];
				for (let e of n) for (let n of e) this.bandOf[n] = t;
				for (let e of n[0]) this.rowHead[e] = 1;
				for (let e of n[n.length - 1]) this.rowTail[e] = 1;
			}
			r = Wr(e);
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
};
function bo(e, t) {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}
function xo(e, t) {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (!bo(e[n], t[n])) return !1;
	return !0;
}
// src/layout/flow/rules.ts
var So = 1, Co = 3, wo = 0, To = qn, Eo = Kn, Do = Jn, Oo = 32, ko = 44, Ao = Yn, jo = 2, Mo = Object.freeze([]), No = 24, Po = 8, Fo = class extends yo {
	verifyCaches;
	sweepTurnMark;
	sweepStamp = 0;
	lean = !1;
	copyMaps;
	curHasSweepTurn = !1;
	lastSolveFast = !1;
	lastCostValid = !1;
	ruleStart;
	ruleInto;
	ruleFill;
	ruleSeen;
	ruleSeenStamp = 0;
	ruleOut = /* @__PURE__ */ new Int32Array(64);
	alikeOf = /* @__PURE__ */ new Map();
	nameWidths = /* @__PURE__ */ new Map();
	sharedFrom;
	copied;
	original;
	inMember;
	constructor(e, t, n) {
		super(e, t), this.verifyCaches = n, this.sweepTurnMark = new Int32Array(Math.max(1, e.edges.length));
		let r = 2 * e.n;
		this.ruleStart = new Int32Array(r + 1), this.ruleInto = new Int32Array(r), this.ruleFill = new Int32Array(r), this.ruleSeen = new Int32Array(r), this.copied = new Uint8Array(e.n), this.original = new Uint8Array(e.n), this.inMember = new Uint8Array(e.n);
		for (let t = 1; t < e.n; t++) for (let n = t; n > 0; n = e.parent[n]) if (e.inLike[n]) {
			this.inMember[t] = 1;
			break;
		}
	}
	endsSooner(e) {
		let t = this.m;
		if (!this.withLabels || e === 0 || t.phantom[e]) return !1;
		let n = !1, r = !1;
		for (let i of t.kids[e]) this.active[i] && (t.phantom[i] ? n = !0 : r = !0);
		return n && r && this.endsFree(e);
	}
	endsFree(e) {
		let t = this.m;
		for (let n = e; n > 0; n = t.parent[n]) if (t.inLike[n]) {
			for (let e of this.peers.get(n) ?? []) if (e.written && this.has(e.box) && t.parent[e.box] === t.parent[n] && this.rel(n, e.box) === So) return !1;
		}
		return !0;
	}
	hangsUnder(e, t) {
		return this.m.parent[e] === t && this.m.phantom[e] === 1 && this.endsSooner(t);
	}
	belowPlaces(e, t, n, r, i = 1) {
		let a = this.m;
		if (!a.isGroup[e] || a.phantom[e]) return;
		let o = this.endsSooner(e);
		for (let s of a.kids[e]) if (this.active[s]) {
			if (a.phantom[s]) {
				if (!o) continue;
				a.isGroup[s] ? r(2 * s + 1, 2 * t, i * Do + n) : r(2 * s, 2 * t, To + i * Do + n);
			} else a.isGroup[s] && this.belowPlaces(s, t, n, r, i + 1);
		}
	}
	alikePairs(e, t) {
		let n = e * this.m.n + t, r = this.alikeOf.get(n);
		return r || (r = this.allAlikePairs(e, t), this.alikeOf.set(n, r)), r.filter(([e, t]) => this.has(e) && this.has(t));
	}
	allAlikePairs(e, t) {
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
				a > 0 && s > 0 && r.push([a, s]);
			}
		}
		return r;
	}
	renderedSpanX(e, t, n) {
		let r = this.pinsOf[e];
		if (!r || e === 0) return {
			l: t[e],
			r: n[e],
			lefts: Mo,
			rights: Mo
		};
		let i = [], a = [];
		for (let e of r) {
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
			c = e + Eo / 2;
		}
		if (a.length > 0) {
			let e = t[a[0]];
			for (let n = 1; n < a.length; n++) {
				let r = t[a[n]];
				r > e && (e = r);
			}
			l = e + Eo / 2;
		}
		let u = this.names.minW[e];
		if (l - c < u) {
			let e = s - (a.length > 0 ? Ao : 0);
			if (a.length > 0 && l < e && (l = Math.min(e, c + u)), l - c < u && i.length > 0) {
				let e = o + Ao;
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
		if (r.isGroup[t] || r.isGroup[n]) return r.pairs[t * r.n + n] & 2 ? this.prm.gapLinked : Math.max(this.prm.gapBox, this.textsPast(t) + this.textsPast(n) + No);
		let i = this.layered[e] && this.orient[e] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
		if (!this.withLabels) return i;
		let a = this.textsPast(t) + this.textsPast(n) + No;
		return Math.max(i, a, this.names.labelNeed.get(t < n ? t * r.n + n : n * r.n + t) ?? 0);
	}
	gapY(e, t, n) {
		let r = this.m;
		if (r.isGroup[t] || r.isGroup[n]) return r.pairs[t * r.n + n] & 2 ? this.prm.gapLinked : this.prm.gapBox;
		let i = t < n ? t * r.n + n : n * r.n + t, a = (this.layered[e] ? this.orient[e] === 1 || this.bandOf[t] !== this.bandOf[n] : r.pairs[t * r.n + n] & 1) ? this.prm.gapFlowY : this.prm.gapPeerY;
		return this.withLabels ? Math.max(a, this.names.stopsNeed.get(i) ?? 0) : a;
	}
	shareRules(e, t = !1) {
		let n = this.copyMaps;
		if (!n || n.length === 0 || this.lean) return;
		let r = 2 * this.m.n;
		if (n !== this.sharedFrom) {
			this.copied.fill(0), this.original.fill(0);
			for (let e of n) for (let [t, n] of e) this.copied[t] = 1, this.original[n] = 1;
			this.sharedFrom = n;
		}
		let { copied: i, original: a } = this, o = e.tail.length, s = /* @__PURE__ */ new Map();
		for (let t = 0; t < o; t++) {
			if (e.soft[t]) continue;
			let n = e.tail[t], i = e.head[t];
			if (!a[n >> 1] || !a[i >> 1]) continue;
			let o = n * r + i, c = e.len[t];
			c > (s.get(o) ?? -1e400) && s.set(o, c);
		}
		for (let a = 0; a < e.tail.length; a++) {
			if (e.soft[a]) continue;
			let o = e.tail[a], c = e.head[a];
			if (!i[o >> 1] || !i[c >> 1]) continue;
			let l = e.len[a];
			for (let i of n) {
				let n = i.get(o >> 1), a = i.get(c >> 1);
				if (n === void 0 || a === void 0 || t && (c & 1) == 1 && this.hangsUnder(n, a)) continue;
				let u = 2 * n + (o & 1), d = 2 * a + (c & 1), f = u * r + d;
				(s.get(f) ?? -1e400) >= l || (s.set(f, l), e.tail.push(u), e.head.push(d), e.len.push(l), e.nearBorder.push(0), e.extent.push(0), e.soft.push(0));
			}
		}
		if (e.tail.length === o) return;
		let c = new Int32Array(r), l = [], u = 0, d = new Uint8Array(r);
		for (let t = 0; t < e.tail.length; t++) {
			if (e.soft[t]) continue;
			let n = e.tail[t], r = e.head[t];
			if (n === r) continue;
			c[r] = c[r] + 1;
			let i = l[n];
			i ? i.push(r) : l[n] = [r], d[n] || (d[n] = 1, u++), d[r] || (d[r] = 1, u++);
		}
		let f = [];
		for (let e = 0; e < r; e++) d[e] && c[e] === 0 && f.push(e);
		for (let e = 0; e < f.length; e++) for (let t of l[f[e]] ?? []) c[t] = c[t] - 1, c[t] === 0 && f.push(t);
		f.length !== u && (e.tail.length = o, e.head.length = o, e.len.length = o, e.nearBorder.length = o, e.extent.length = o, e.soft.length = o);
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
			let e = r === 0 ? 0 : Do, i = [];
			for (let e of n.kids[r]) this.active[e] && i.push(e);
			let o = r === 0 ? 0 : Math.max(this.withLabels ? this.names.minW[r] : 0, i.length === 0 ? gn.width + 2 * Do : 0), s = this.withLabels && this.hasPin(r, 0) ? Ao : 0, c = this.withLabels && this.hasPin(r, 1) ? Ao : 0, l = !!(this.withLabels && t?.has(r)), u = -1, d = -1;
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
				let i = r === 0 ? this.textsPast(t) : Math.max(e, this.textsPast(t) + Po);
				a(2 * r, 2 * t, i, 1), n.isGroup[t] ? a(2 * t + 1, 2 * r + 1, e) : a(2 * t, 2 * r + 1, Eo + i);
				let o = this.pinSide[t];
				if (this.withLabels && o >= 2) {
					let n = o === 2 ? this.names.titleEnd[r] + Oo - ko : 0, i = Math.max(ko, ko + n), f = s + i - Eo / 2;
					f > e && a(2 * r, 2 * t, f);
					let p = c + ko + Eo / 2;
					p > Eo + e && a(2 * t, 2 * r + 1, p), l && (u >= 0 && a(2 * u, 2 * t, i), d >= 0 && a(2 * t, 2 * d, ko));
				}
			}
			for (let e = 0; e < i.length; e++) for (let t = e + 1; t < i.length; t++) {
				let o = i[e], s = i[t], c = this.rel(o, s);
				c === wo ? n.isGroup[o] ? a(2 * o + 1, 2 * s, this.gapX(r, o, s)) : a(2 * o, 2 * s, Eo + this.gapX(r, o, s)) : c === jo && (n.isGroup[s] ? a(2 * s + 1, 2 * o, this.gapX(r, o, s)) : a(2 * s, 2 * o, Eo + this.gapX(r, o, s)));
			}
		}
		return r;
	}
	nameWidth(e) {
		let t = this.names.labels[e], n = this.nameWidths.get(t);
		return n === void 0 && (n = wn(t), this.nameWidths.set(t, n)), n;
	}
	headersOf(e, t, n) {
		let r = this.m, i = new Float64Array(e.length);
		for (let a = 0; a < e.length; a++) {
			let o = e[a];
			if (!r.isGroup[o] || o === 0) continue;
			let s = 18;
			if (this.withLabels) {
				let { l: e, r: i } = this.renderedSpanX(o, t, n), a = i - e;
				if (s = Tn(this.nameWidth(o), a, r.hasIcon[o] === 1), r.inLike[o] && this.peers.has(o)) {
					let e = /* @__PURE__ */ new Set([o]), t = [o];
					for (let n = 0; n < t.length; n++) for (let i of this.peers.get(t[n]) ?? []) {
						if (!i.written || e.has(i.box) || !this.has(i.box)) continue;
						e.add(i.box), t.push(i.box);
						let n = Tn(this.nameWidth(i.box), a, r.hasIcon[i.box] === 1);
						n > s && (s = n);
					}
				}
			}
			i[a] = s;
		}
		return i;
	}
	consY(e, t, n, r = this.headersOf(e, t, n)) {
		let i = this.m, a = {
			tail: [],
			head: [],
			len: [],
			nearBorder: [],
			extent: [],
			soft: []
		}, o = this.lean, s = (e, t, n, r = 0, i = 0) => {
			a.tail.push(e), a.head.push(t), a.len.push(n), o || (a.nearBorder.push(r), a.extent.push(i), a.soft.push(0));
		};
		for (let t = 0; t < e.length; t++) {
			let n = e[t];
			if (!i.isGroup[n]) continue;
			let a = n === 0 ? 0 : Do, o = r[t], c = [];
			for (let e of i.kids[n]) this.active[e] && c.push(e);
			let l = n === 0 ? 0 : c.length === 0 ? o + 2 * Do + gn.height : 0;
			s(2 * n, 2 * n + 1, l, 0, 1);
			let u = this.endsSooner(n), d = this.withLabels && this.inMember[n] === 1;
			for (let e of c) s(2 * n, 2 * e, a + o + i.loop[e], 1), u && i.phantom[e] || (i.isGroup[e] ? s(2 * e + 1, 2 * n + 1, a) : s(2 * e, 2 * n + 1, To + a));
			for (let e = 0; e < c.length; e++) for (let t = e + 1; t < c.length; t++) {
				let r = c[e], a = c[t], o = this.rel(r, a);
				if (o === So) {
					let e = this.gapY(n, r, a) + i.loop[a];
					i.isGroup[r] ? s(2 * r + 1, 2 * a, e) : s(2 * r, 2 * a, To + e), d && this.belowPlaces(r, a, e, s);
				} else if (o === Co) {
					let e = this.gapY(n, r, a) + i.loop[r];
					i.isGroup[a] ? s(2 * a + 1, 2 * r, e) : s(2 * a, 2 * r, To + e), d && this.belowPlaces(a, r, e, s);
				}
			}
		}
		return this.withLabels && this.shareRules(a, !0), a;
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
			if (r !== So && r !== Co) continue;
			if (this.withLabels) {
				let e = r === So ? n.v : n.u, t = r === So ? n.cv : n.cu;
				for (let n = t === e ? 0 : i.parent[e]; n > 0; n = i.parent[n]) {
					let r = this.names.titleEnd[n] + 10 - Eo / 2 + (this.hasPin(n, 0) ? Ao : 0);
					if (r > Do) {
						s(2 * n, 2 * e, r);
						for (let [t, i] of this.alikePairs(n, e)) s(2 * t, 2 * i, r);
					}
					if (n === t) break;
				}
			}
			let a = n.lca;
			if (this.layered[a] && this.orient[a] >= 2 && this.bandOf[n.cv] > this.bandOf[n.cu]) this.isTurn(t) && (this.sweepTurnMark[t] = f, p = !0);
			else if (n.kind === 0) {
				if (this.withLabels && d && n.work && r === So) continue;
				(d && !n.work ? l : c).push(t);
			} else n.kind !== 1 && !this.free[t] && u.push(t);
		}
		this.curHasSweepTurn = p;
		for (let e of l) c.push(e);
		for (let e of u) c.push(e);
		this.withLabels && this.shareRules(a);
		let h = 2 * i.n, g = a.tail.length, _ = (e) => r ? r[e] : e, v = this.ruleStart.fill(0), y = this.ruleInto.fill(0);
		for (let e = 0; e < g; e++) {
			let t = _(a.tail[e]), n = _(a.head[e]);
			t !== n && (v[t + 1] = v[t + 1] + 1, y[n] = y[n] + 1);
		}
		for (let e = 0; e < h; e++) v[e + 1] = v[e + 1] + v[e];
		this.ruleOut.length < v[h] && (this.ruleOut = new Int32Array(Math.max(v[h], 2 * this.ruleOut.length)));
		let b = this.ruleOut;
		{
			let e = this.ruleFill;
			for (let t = 0; t < h; t++) e[t] = v[t];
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
			let t = [], n = this.ruleSeen, l = 0, u = [], f = (e, r) => {
				l = ++this.ruleSeenStamp, u.length = 0, u.push(e), n[e] = l;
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
				let l = d && n.work && this.rel(n.cu, n.cv) === Co ? Eo + this.prm.gapFlowX : 0;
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
}, Io = 50, Lo = qn, Ro = Kn, zo = 48, Bo = Jn, Vo = 16, Ho = class extends Fo {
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
		this.fastX = n?.fastX !== !1 && Number.isInteger(t.gapLinked) && Number.isInteger(t.gapBox) && Number.isInteger(t.gapFlowX) && Number.isInteger(t.gapPeerX) && a >= 0 && Ro + a >= o, this.yH = new Float64Array(r), this.yRel = new Float64Array(r), this.yOrdBuf = new Int32Array(r), this.ordAt = new Int32Array(2 * r + 2), this.xW = new Float64Array(r), this.xRel = new Float64Array(r), this.xHasIn = new Uint8Array(r);
		let s = Math.min(65536, Math.max(64, 8 * r));
		this.xArenaH = new Int32Array(s), this.xArenaL = new Float64Array(s), this.xGroupBase = new Int32Array(r), this.xGroupCap = new Int32Array(r), this.vStart = new Int32Array(i), this.vEnd = new Int32Array(i), this.listBuf = new Int32Array(r), this.boxSt = new Int32Array(r), this.emptyBuf = new Int32Array(r);
		let c = Math.max(1, e.edges.length);
		this.flowBuf = new Int32Array(c), this.tripBuf = new Int32Array(c), this.stillBuf = new Int32Array(c), this.rxX = new Float64Array(i), this.rxMark = new Int32Array(i), this.rxSt = new Int32Array(i + 1), this.rxInSt = new Int32Array(i), this.rxExtraHead = new Int32Array(i), this.rxExtraMark = new Int32Array(i);
		let l = this.columns.reduce((e, t) => e + t.vars.length, 0);
		this.rxExtraTo = new Int32Array(c + l), this.rxExtraLen = new Float64Array(c + l), this.rxExtraNext = new Int32Array(c + l), this.nodeMark = new Int32Array(r), this.nodesBuf = new Int32Array(r), this.byYId = new Int32Array(r), this.byYTop = new Float64Array(r), this.byYLeft = new Float64Array(r), this.byXId = new Int32Array(r), this.byXLeft = new Float64Array(r), this.byXTop = new Float64Array(r), this.nodeYLo = new Int32Array(r), this.nodeYHi = new Int32Array(r), this.nodeXLo = new Int32Array(r), this.nodeXHi = new Int32Array(r);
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
		let o = this.yOrdBuf, s = this.activeInOrder(n), c = e === 0 ? 0 : Bo, l = this.xW, u = this.vStart, d = this.vEnd, f = 2 * e, p = f + 1;
		if (s === 0) {
			let t = e === 0 ? 0 : gn.width + 2 * Bo;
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
			let t = o[e], n = i[t] !== 0, r = v[t] + (n ? l[t] : Ro), a = r + c;
			a > E && (E = a);
			let f = n ? 2 * t + 1 : 2 * t, m = _;
			u[f] = m;
			let D = b[t], O = t * T, k = 0x7fffffff;
			for (let t = e + 1; t < s; t++) {
				let e = o[t], a = b[e];
				if (D >= a || a > k) continue;
				k = a, y[t] = 1;
				let s = n || i[e] ? w[O + e] & 2 ? C : S : x;
				h[_] = 2 * e, g[_] = n ? s : Ro + s, _++;
				let c = r + s;
				c > v[e] && (v[e] = c);
			}
			_ === m && (h[_] = p, g[_] = n ? c : Ro + c, _++), d[f] = _;
		}
		u[f] = _;
		for (let e = 0; e < s; e++) y[e] || (h[_] = 2 * o[e], g[_] = c, _++);
		d[f] = _, l[e] = E, a[e] = 0;
	}
	activeInOrder(e) {
		let t = this.yOrdBuf, n = this.pp, r = this.active, i = 0, a = -1, o = 0;
		if (e.length >= Vo) for (let t = 0; t < e.length; t++) {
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
		let d = ++this.sweepStamp, f = !1, p = this.sweepTurnMark, m = n.rulesEdges[e], h = n.eU, g = n.eV, _ = n.eCu, v = n.eCv, y = n.eLca, b = n.eKind, x = this.memb, S = this.membId, C = this.pp, w = this.pm, T = this.layered, E = this.orient, D = this.bandOf, O = this.rowTail, k = this.rowHead, A = this.free, j = this.flowBuf, M = this.tripBuf, N = this.stillBuf, P = n.eWork, F = this.prm.ahead > 0, I = Ro + this.prm.gapFlowX, L = 0, R = 0, z = 0, ee = !1, te = this.allListed;
		for (let e = 0; e < m.length; e++) {
			let t = m[e], n = _[t], r = v[t];
			if (C[n] < C[r] ? w[n] < w[r] : w[r] < w[n]) continue;
			let i = h[t], a = g[t];
			if (!te && (x[i] !== S || x[a] !== S)) continue;
			let s = y[t];
			if (T[s] && E[s] >= 2 && D[r] > D[n]) D[r] === D[n] + 1 && O[n] === 1 && k[r] === 1 && (p[t] = d, f = !0);
			else {
				let e = b[t];
				if (e === 0) {
					let e = o[2 * i];
					F && P[t] === 0 ? M[R++] = t : (j[L++] = t, F && C[r] < C[n] && (e += I)), o[2 * a] < e && (ee = !0);
				} else if (e !== 1 && !A[t]) {
					N[z++] = t;
					let e = o[2 * i];
					F && P[t] === 1 && C[r] < C[n] && (e += I), o[2 * a] < e && (ee = !0);
				}
			}
		}
		if (this.curHasSweepTurn = f, !ee) return o;
		for (let e = 0; e < R; e++) j[L++] = M[e];
		for (let e = 0; e < z; e++) j[L++] = N[e];
		l === 0 && (l = ++this.rxExtraStamp);
		for (let t = 0; t < L; t++) {
			let n = j[t], r = 2 * h[n], i = 2 * g[n], a = C[v[n]] < C[_[n]], s = F && P[n] === 1 && a ? I : 0;
			o[i] <= o[r] && this.leadsTo(i, r, e, l) || (this.addRule(u++, r, i, s, l), o[i] < o[r] + s && (o[i] = o[r] + s, this.raise(i, e, l)));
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
	raise(e, t, n, r = 1e400) {
		let { rxX: i, rxSt: a, rxInSt: o, xArenaH: s, xArenaL: c, vStart: l, vEnd: u } = this, { rxExtraHead: d, rxExtraMark: f, rxExtraTo: p, rxExtraLen: m, rxExtraNext: h } = this, g = a.length, _ = 2 * t + 1, v = ++this.rxRaiseStamp, y = r, b = 0, x = 1;
		for (a[0] = e, o[e] = v; b !== x;) {
			if (--y < 0) return y;
			let e = a[b];
			++b === g && (b = 0), o[e] = 0;
			let t = i[e];
			if (e !== _) {
				let n = u[e];
				for (let r = l[e]; r < n; r++) {
					let e = s[r], n = t + c[r];
					i[e] >= n || (i[e] = n, o[e] !== v && (o[e] = v, a[x] = e, ++x === g && (x = 0)));
				}
			}
			if (f[e] === n) for (let n = d[e]; n !== -1; n = h[n]) {
				let e = p[n], r = t + m[n];
				i[e] >= r || (i[e] = r, o[e] !== v && (o[e] = v, a[x] = e, ++x === g && (x = 0)));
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
		let o = this.yOrdBuf, s = this.activeInOrder(n), c = e === 0 ? 0 : Bo, l = e === 0 ? 0 : 18, u = this.yH;
		if (s === 0) {
			u[e] = e === 0 ? 0 : l + 2 * Bo + gn.height, a[e] = 0;
			return;
		}
		let d = this.yRel, f = t.loop, p = c + l;
		for (let e = 0; e < s; e++) {
			let t = o[e];
			d[t] = p + f[t];
		}
		let m = this.layered[e] !== 0, h = this.orient[e], g = this.prm.gapFlowY, _ = this.prm.gapPeerY, v = this.prm.gapBox, y = this.prm.gapLinked, b = this.bandOf, x = this.pm, S = t.pairs, C = t.n, w = 0;
		for (let e = 0; e < s; e++) {
			let t = o[e], n = i[t] !== 0, r = d[t] + (n ? u[t] : Lo), a = r + c;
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
		if (!this.withLabels && this.fastX && this.intGapY) {
			let c = this.fillBoxes(e), l = this.listLen, u = this.listBuf, d = this.rulesXFast(e, l), f = !c;
			for (let e = 0; e < l; e++) {
				let t = u[e], r = d[2 * t];
				n[t] ? (i[t] = r, a[t] = d[2 * t + 1]) : (!f && i[t] !== r && (f = !0), i[t] = r, a[t] = r + Ro);
			}
			let p = !c;
			if (c) {
				this.yDirty[e] && this.updateY(e);
				let r = this.yH, i = this.yRel, a = t.parent;
				o[e] = 0, s[e] = r[e];
				for (let e = 1; e < l; e++) {
					let t = u[e], c = o[a[t]] + i[t];
					n[t] ? (o[t] = c, s[t] = c + r[t]) : (!p && o[t] !== c && (p = !0), o[t] = c, s[t] = c + Lo);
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
				o[t] = i, n[t] ? s[t] = i + v[t] : (s[t] = i + Lo, r[t] || (m[h++] = t, _[t] = g));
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
		for (let e of f) i[e] = p[2 * e] - m, a[e] = n[e] ? p[2 * e + 1] - m : p[2 * e] - m + Ro;
		if (!this.withLabels && this.intGapY) {
			this.lean = !1, this.yDirty[e] && this.updateY(e);
			let i = this.yH, a = this.yRel, p = t.parent;
			o[e] = 0, s[e] = i[e];
			for (let e = 1; e < f.length; e++) {
				let t = f[e], m = o[p[t]] + a[t];
				o[t] = m, n[t] ? s[t] = m + i[t] : (s[t] = m + Lo, r[t] || (c[l++] = t, d[t] = u));
			}
		} else {
			let t = this.consY(f, i, a);
			this.lean = !1;
			let p = this.longest(t), m = p[2 * e];
			for (let e of f) o[e] = p[2 * e] - m, s[e] = n[e] ? p[2 * e + 1] - m : p[2 * e] - m + Lo, !n[e] && !r[e] && (c[l++] = e, d[e] = u);
		}
		this.rebuildNodeIndex(l, u), this.nodeIndexDirty = !1, this.pendingRebuild = !1, this.pendingSortY = !1, this.pendingSortX = !1, this.evals++;
	}
	ensureNodeIndex() {
		if (this.nodeIndexDirty) {
			if (this.pendingRebuild) this.rebuildNodeIndex(this.pendingNN, this.pendingStamp);
			else {
				let e = this.nNodes, t = this.gx, n = this.gy;
				if (this.pendingSortY) zr(this.byYId, e, n), this.indexByY(e);
				else if (this.pendingSortX) {
					let n = this.byYId, r = this.byYLeft;
					for (let i = 0; i < e; i++) r[i] = t[n[i]];
				}
				if (this.pendingSortX) zr(this.byXId, e, t), this.indexByX(e);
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
		if (c) zr(o, e, r), zr(s, e, n);
		else {
			for (let t = 0; t < e; t++) {
				let e = i[t];
				o[t] = e, s[t] = e;
			}
			this.nNodes = e, Hr(o, e, r), Hr(s, e, n);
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
				let t = a + Io, n = t - Lo + 8, r = t - 8;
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
				let t = a + Ro / 2, n = t - Ro / 2 - zo, r = t - Ro / 2 + zo;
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
}, Uo = 1, Wo = 3, Go = 50, Ko = 0, qo = qn, Jo = Kn, Yo = 48, Xo = Jo / 2 - Yo, Zo = 2, Qo = 19, $o = class extends Ho {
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
		if (!i && r !== Wo) return 0;
		let { m: a, prm: o } = this, s = Jo + o.gapFlowX, c = qo + o.gapFlowY, l = a.eKind[e];
		if (o.ahead > 0 && l !== 3) {
			if (a.eWork[e] === 0) return 0;
			if (r !== Uo && (i || t < s / 2)) return this.astrayCost(l, i ? -t / s : Math.abs(n) / c);
		}
		let u = 0;
		return i && (u += o.leftFix + o.leftPer * -t / s), r === Wo && (u += o.upFix + o.upPer * Math.abs(n) / c), l === 0 ? u : o.staticDir * u;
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
		let { prm: t, gx: n, gr: r, gy: i, gb: a } = this, o = Jo + t.gapFlowX, s = qo + t.gapFlowY, c = r[e] - n[e], l = a[e] - i[e], u = t.dead * this.unusedRoom(e) / (o * s) + t.area * (c / o + t.mu * l / s);
		if (e === 0 && (l > 0 && c > t.fitW && c / l > t.wide && (u += t.strip * (c / l - t.wide)), c > 0 && l > 1.2 * t.fitH && l / c > t.tall && (u += t.strip * 3 * (l / c - t.tall))), t.likeStack > 0) {
			for (let [e, r] of this.alike) this.has(e) && this.has(r) && (this.rel(e, r) === Uo ? u += Math.abs(n[e] - n[r]) / o : u += t.likeStack);
			this.pilePairs.length > 0 && (u += t.likeStack * this.crossed((e) => this.has(e)));
		}
		return u;
	}
	unusedRoom(e) {
		if (!this.lastSolveFast) return this.deadRoom(e);
		if (this.listLen <= 1) return 0;
		let { gx: t, gr: n, gy: r, gb: i } = this, a = (e) => (n[e] - t[e]) * (i[e] - r[e]), o = a(e) - this.listNodes * (Jo * qo);
		for (let e = 0; e < this.nEmpty; e++) o -= a(this.emptyBuf[e]);
		if (this.verifyCaches && o !== this.deadRoom(e)) throw Error(`the unused room of ${this.m.ids[e]} is ${o}, box by box ${this.deadRoom(e)}`);
		return o;
	}
	lengthCost(e, t, n) {
		let r = t, i = this.m, a = this.prm, o = Jo + a.gapFlowX, s = qo + a.gapFlowY, { eU: c, eV: l, eCu: u, eCv: d, eKind: f, eWork: p, eW: m } = i, { gx: h, gr: g, gy: _, gb: v, memb: y, pp: b, pm: x, lower: S, sweepTurnMark: C } = this, w = this.wayBuf, T = this.wayNodes, E = 0, D = i.subtreeEdges[e], O = i.subtreeEdgeMask[e], k = this.allListed, A = this.membId, j = this.sweepStamp, M = this.curHasSweepTurn, N = a.ahead > 0, P = a.mu;
		for (let e = 0; e < D.length && r <= n; e++) {
			let t = D[e], n = O[e], i = c[t], a = l[t], F = M && C[t] === j;
			if (n === Qo) {
				if (!k && (y[i] !== A || y[a] !== A)) continue;
				let e = f[t], n = u[t], c = d[t], l = b[n] < b[c] ? x[n] < x[c] ? Ko : Uo : x[c] < x[n] ? Zo : Wo;
				if (e === 0) {
					let e = l === Uo || l === Wo ? 2 : 1;
					w[i] === 0 && (T[E++] = i), w[i] = w[i] | e << 2, w[a] === 0 && (T[E++] = a), w[a] = w[a] | e;
				}
				let p = h[a] - h[i], g = _[a] - _[i];
				r += m[t] * ((F ? 0 : Math.abs(p)) / o + (Math.abs(g) <= S[t] ? 0 : P * Math.abs(g) / s)), e !== 1 && !F && (r += this.directionCost(t, p, g, l));
				continue;
			}
			if ((n & 3) != 3 || !k && (y[i] !== A || y[a] !== A)) continue;
			let I = !!(n & 4), L = !!(n & 8), R = I ? (h[i] + g[i]) / 2 : h[i] + Jo / 2, z = I ? (_[i] + v[i]) / 2 : _[i] + Go, ee = L ? (h[a] + g[a]) / 2 : h[a] + Jo / 2, te = L ? (_[a] + v[a]) / 2 : _[a] + Go, B = ee - R, V = te - z, ne = f[t];
			if (N && ne === 0 && p[t] === 1 && n & 16 && !this.isTurn(t)) {
				let e = g[a] <= h[i] + 1 && _[a] < v[i] - 1, t = v[a] <= _[i] + 1;
				e ? r += this.astrayCost(ne, -B / o) : t && h[a] < g[i] - 1 && (r += this.astrayCost(ne, -V / s));
			}
			r += m[t] * ((F ? 0 : Math.abs(B)) / o + P * Math.abs(V) / s);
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
			if (v[e] !== Qo) continue;
			let t = _[e], n = f[t], x = p[t];
			if (!this.allListed && (o[n] !== this.membId || o[x] !== this.membId) || this.curHasSweepTurn && d[t] === this.sweepStamp) continue;
			if (h && m[t] === 1) {
				this.backBuf[b++] = t;
				continue;
			}
			let S = i[n] + Jo / 2, C = a[n] + Go, w = i[x] + Jo / 2, T = a[x] + Go, E = g ? this.blockedFast(n, x, S, C, w, T) : this.blocked(n, x, S, C, w, T);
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
		if (t === this.lastSegN && e === this.lastSegS) Br(r, t, i, 4 * t) || Vr(r, 0, t - 1, i);
		else {
			for (let e = 0; e < t; e++) r[e] = e;
			Hr(r, t, i), this.lastSegS = e, this.lastSegN = t;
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
			let b = g[e], x = this.lastSolveFast;
			for (let S = e + 1; S < t; S++) {
				let e = c[S];
				if (e >= n) break;
				if (x && e === a && l[S] === n) {
					(o - f[S]) * (s - p[S]) < 0 && _++;
					continue;
				}
				if ((d[S] - r) * (i - u[S]) <= 0 || (x && e === a ? v * (f[S] - o) : v * f[S] - y * e + b) * (v * p[S] - y * l[S] + b) >= 0) continue;
				let t = m[S], C = h[S], w = g[S];
				(t * o - C * a + w) * (t * s - C * n + w) < 0 && _++;
			}
		}
		return _;
	}
	roundabout(e, t, n) {
		let { m: r, prm: i, gx: a, gy: o, segMinX: s, segAy: c, segBy: l, segMaxX: u, pMinX: d, pMaxX: f, pMinY: p, pMaxY: m, pAy: h, pBy: g } = this, _ = qo + i.gapFlowY, v = (e, r, i) => {
			let a = 0;
			if (n) {
				for (let n = 0; n < t; n++) {
					let t = d[n];
					if (t >= i) break;
					let o = f[n];
					if (o < r) continue;
					let s = h[n], c = g[n];
					if ((s - e) * (c - e) >= 0) continue;
					let l = t + (e - s) / (c - s) * (o - t);
					l > r && l < i && a++;
				}
				return a;
			}
			for (let n = 0; n < t; n++) {
				let t = c[n], o = l[n];
				if ((t - e) * (o - e) >= 0) continue;
				let d = s[n], f = d + (e - t) / (o - t) * (u[n] - d);
				f > r && f < i && a++;
			}
			return a;
		}, y = (e, r, i) => {
			if (r === i) return 0;
			let a = Math.min(r, i), o = Math.max(r, i), _ = 0;
			if (n) {
				for (let n = 0; n < t; n++) {
					let t = d[n];
					if (t >= e) break;
					let r = f[n];
					if (r <= e || m[n] < a || p[n] > o) continue;
					let i = h[n], s = i + (e - t) / (r - t) * (g[n] - i);
					s > a && s < o && _++;
				}
				return _;
			}
			for (let n = 0; n < t; n++) {
				let t = s[n], r = u[n];
				if (t >= e || r <= e) continue;
				let i = c[n], d = i + (e - t) / (r - t) * (l[n] - i);
				d > a && d < o && _++;
			}
			return _;
		}, b = (e, t) => (e > 0 ? i.block * (1 + .25 * (e - 1)) : 0) + i.cross * t, x = 0;
		for (let t = 0; t < e; t++) {
			let e = this.backBuf[t], n = r.eU[e], s = r.eV[e], c = a[n] + Jo / 2, l = o[n] + Go, u = a[s] + Jo / 2, d = o[s] + Go, f = Math.min(c, u), p = Math.max(c, u), m = (e) => b(this.hitV(n, s, c, l, e) + this.hitH(n, s, e, f, p) + this.hitV(n, s, u, e, d), y(c, l, e) + v(e, f, p) + y(u, e, d)), h = m(l);
			if (h > 0 && l !== d && (h = Math.min(h, m(d))), h > 0 && f !== p) {
				let e = Math.min(l, d) - Go - 8, t = Math.max(l, d) - Go + qo + 8;
				h = Math.min(h, 2 * i.mu * (Go + 8) / _ + m(e), 2 * i.mu * (qo - Go + 8) / _ + m(t));
			}
			x += h;
		}
		return x;
	}
	blockedFast(e, t, n, r, i, a) {
		let o = a - r;
		if (Math.abs(o) <= 8) {
			let t = this.nodeYLo[e], r = this.nodeYHi[e];
			if (r - t <= 2) return 0;
			let a = Math.min(n, i) - (Jo - Xo), o = Math.max(n, i) - Xo, s = this.byYLeft, c = -2;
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
			let i = Math.min(r, a) - (qo - 8), o = Math.max(r, a) - 8, s = this.byXTop, c = -2;
			for (let e = t; e < n; e++) {
				let t = s[e];
				(t - i) * (o - t) > 0 && c++;
			}
			return c;
		}
		let c = Go - qo + 8, l = Go - 8, u = o > c && o < l ? 2 : 1, d = -o > c && -o < l ? 2 : 1, f = s < Yo ? 2 : 1, p = Math.min(n, i) - (Jo - Xo), m = Math.max(n, i) - Xo, h = Math.min(r, a) - (qo - 8), g = Math.max(r, a) - 8, _ = this.byYLeft, v = this.byXTop, y = this.nodeYLo, b = this.nodeYHi, x = this.nodeXLo, S = this.nodeXHi, C = 0, w = y[e], T = b[e];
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
		let a = this.byYTop, o = this.byYLeft, s = this.byYId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - qo + 8, f = n - 8, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + Xo || l >= r + (Jo - Xo)) continue;
			let i = s[n];
			i !== e && i !== t && h++;
		}
		return h;
	}
	hitV(e, t, n, r, i) {
		this.ensureNodeIndex();
		let a = this.byXLeft, o = this.byXTop, s = this.byXId, c = this.nNodes, l = Math.min(r, i), u = Math.max(r, i), d = n - Jo + Xo, f = n - Xo, p = 0, m = c;
		for (; p < m;) {
			let e = p + m >> 1;
			a[e] <= d ? p = e + 1 : m = e;
		}
		let h = 0;
		for (let n = p; n < c && !(a[n] >= f); n++) {
			let r = o[n];
			if (u <= r + 8 || l >= r + (qo - 8)) continue;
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
}, es = class {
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
			this.prior = ts(this.prior, new Int32Array(e)), this.costs = ts(this.costs, new Float64Array(e)), this.exact = ts(this.exact, new Uint8Array(e)), this.starts = ts(this.starts, new Int32Array(e + 1));
		}
		let o = this.starts[a];
		if (o + t > this.keys.length) {
			let e = 2 * this.keys.length;
			for (; o + t > e;) e *= 2;
			this.keys = ts(this.keys, new Uint16Array(e));
		}
		let s = this.keys;
		for (let n = 0; n < t; n++) s[o + n] = e[n];
		return this.starts[a + 1] = o + t, this.prior[a] = this.last.get(n) ?? -1, this.last.set(n, a), this.costs[a] = r, this.exact[a] = +!!i, this.count = a + 1, a;
	}
};
function ts(e, t) {
	return t.set(e), t;
}
var ns = class {
	most;
	units;
	now = new es();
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
		return (this.now.count >= this.most || this.now.used + t > this.units) && (this.old = this.now, this.now = new es()), this.now.add(e, t, n, r, i);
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
		this.now = new es(), this.old = void 0;
	}
}, rs = (e) => Math.round(e * 1e6), is = class {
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
}, as = 12, os = 1 << 19, ss = class extends $o {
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
		this.works = r, this.keyBuf = new Uint16Array(6 * e.n + 1), this.stageOf = new Int32Array(e.n), this.inStage = new Int32Array(e.n), this.known = new ns(Math.max(256, Math.floor(os / (e.n + 1))), os);
	}
	evaluateKnown(e, t) {
		if (this.withLabels || !this.fastX || !this.intGapY) return this.evaluate(e, t);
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
		this.known.clear(), vi(this.m);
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
		for (let r = 1; r <= Math.min(a, as); r++) {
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
			let n = new is(1);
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
			if (t.length >= 2 && t.length < r.length && (n(Wr([t])), n(Gr(t))), t.length >= 2 && t.length === r.length) {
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
		if (c.every((e) => e.length === 1) && c.length * (Kn + this.prm.gapFlowX) + 2 * Jn > this.prm.fitW && this.lines++, this.prm.fold > 0 && this.orient[e] === 0 && c.every((e) => e.length === 1)) {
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
					let n = new is(1, t - 1e-6);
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
		let i = this.evaluate(0), a = /* @__PURE__ */ new Set([...e, rs(0)]), o = new is(n);
		for (let e of this.arranged()) for (let n of this.partsIn(e, t)) {
			let e = new is(r, o.limit, (e) => a.has(rs(e - i)));
			n(e);
			for (let { cost: t, what: n } of e.kept) a.has(rs(t - i)) || (a.add(rs(t - i)), o.offer(t, n));
		}
		return o.kept.map(({ cost: e, what: t }) => ({
			...t,
			more: rs(e - i)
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
}, cs = class extends ss {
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
			let i = ls(t, e), a = Sn(this.names.labels[e], n.hasIcon[e] === 1) - 12;
			return r.some((e) => {
				if (!this.active[e] || n.phantom[e]) return !1;
				let r = t.left[e] + Kn / 2 - i.x, o = t.top[e] + 50 - i.y, s = this.pinSide[e];
				return s < 2 ? o < -.5 || o > i.height + .5 : r < (s === 2 ? Math.max(44, a + 32) : 44) - .5 || i.width - r < 43.5;
			});
		});
	}
	misdrawnAlike(e) {
		let { m: t } = this, n = (e, t) => Math.abs(e - t) < .5, r = (e) => e.width >= .5 && e.height >= .5, i = 0;
		this.unlike = 0;
		for (let a of t.twinPairs) {
			if (!this.has(a.a) || !this.has(a.b)) continue;
			let o = ls(e, a.a), s = ls(e, a.b), c = r(o) && r(s);
			for (let [r, i] of Qn(t, a.a, a.b)) {
				if (!this.has(r) || !this.has(i) || t.phantom[r] || t.phantom[i]) continue;
				let a = ls(e, r), l = ls(e, i), u = a.height < l.height ? r : i;
				c &&= n(a.x - o.x, l.x - s.x) && n(a.y - o.y, l.y - s.y) && n(a.width, l.width) && (n(a.height, l.height) || this.holdsEmptyPlace(u) && this.endsFree(u));
			}
			c || (a.written ? i++ : this.unlike++);
		}
		for (let [t, a] of this.alike) {
			if (!this.has(t) || !this.has(a) || this.rel(t, a) !== 1) continue;
			let o = ls(e, t), s = ls(e, a);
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
			if (!o || s !== 0 || !this.has(i) || !this.has(a) || this.isTurn(r) || this.inside(i, a) || this.inside(a, i)) continue;
			let c = !t.isGroup[i] && !t.isGroup[a];
			Si(ls(e, i), ls(e, a), c) && n++;
		}
		return n;
	}
	finish(e = !1) {
		let { m: t } = this, n = this.boxesOf(0);
		this.setMembers(n);
		let r = this.kinship[this.used] ?? xr(this);
		this.kinship[this.used] = r;
		let i = Dr(this, n, r), a = /* @__PURE__ */ new Set(), o = (e) => {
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
			i = Dr(this, n, r, a);
		}
		this.amiss = this.bordersAmiss(n, i).length, this.misdrawn = this.misdrawnAlike(i), this.astray = this.linesAstray(i);
		let s = Dn(), c = Dn();
		for (let e of n) {
			if (e === 0 || t.phantom[e]) continue;
			let { x: n, y: r, width: a, height: o } = ls(i, e), l = {
				x: hn.x + n,
				y: hn.y + r,
				width: a,
				height: o
			}, u = this.names.ids[e];
			if (t.isGroup[e]) c[u] = l;
			else {
				let t = this.names.over[e];
				s[u] = {
					...l,
					x: l.x - t,
					width: Kn + 2 * t,
					height: qn
				};
			}
		}
		return {
			nodes: s,
			groups: c
		};
	}
};
function ls({ left: e, right: t, top: n, bottom: r }, i) {
	return {
		x: e[i],
		y: n[i],
		width: t[i] - e[i],
		height: r[i] - n[i]
	};
}
function us(e) {
	let t = /* @__PURE__ */ new Set();
	return e.filter(({ print: e }) => !t.has(e) && (t.add(e), !0));
}
function ds(e, t, n, r) {
	return Array.from({ length: 24 }, (i, a) => ({
		key: `${e} ${a}`,
		kind: "moves",
		picture: t,
		tried: n,
		seen: r,
		round: e,
		part: a
	}));
}
function fs(e, t, n) {
	let r = new Set(n), i = new Set(t), a = [], o = [];
	for (let t = 0; e.some((e) => t < e.length); t++) for (let n of e) {
		let e = n[t];
		if (!e) continue;
		let { more: s, print: c, picture: l } = e;
		c !== void 0 && o.push(c), c !== void 0 && !r.has(c) ? (r.add(c), a.push(l)) : i.add(s);
	}
	return a.sort((e, t) => e.asks - t.asks), {
		next: a,
		tried: [...i],
		looked: o
	};
}
var ps = (e) => ({
	key: `draw ${e.print}`,
	kind: "draw",
	picture: e
});
function ms(e, t, n, r, i, a, o) {
	let s = [...a];
	return r.map((a, c) => ({
		key: `lot ${e} ${t.print} ${n + c}`,
		kind: "lot",
		picture: t,
		at: n + c,
		wide: a,
		before: [...i, ...r.slice(0, c)],
		seen: s,
		barred: o,
		scope: e
	}));
}
// src/layout/flow/doer.ts
function hs(e) {
	let t = JSON.stringify(e), n = 0xdeadbeef, r = 0x41c6ce57;
	for (let e = 0; e < t.length; e++) {
		let i = t.charCodeAt(e);
		n = Math.imul(n ^ i, 0x9e3779b1), r = Math.imul(r ^ i, 0x5f356495);
	}
	return n = Math.imul(n ^ n >>> 16, 0x85ebca6b) ^ Math.imul(r ^ r >>> 13, 0xc2b2ae35), r = Math.imul(r ^ r >>> 16, 0x85ebca6b) ^ Math.imul(n ^ n >>> 13, 0xc2b2ae35), 4294967296 * (2097151 & r) + (n >>> 0);
}
function* gs() {
	for (let e = 7;;) e = (e * 0x41c64e6d + 12345) % 0x80000000, yield e / 0x80000000;
}
var _s = [], vs = gs();
function ys(e) {
	for (; _s.length <= e;) _s.push(Array.from({ length: 3 }, () => vs.next().value));
	return _s[e];
}
var bs = 1e5, xs = class {
	bare;
	prm;
	fold;
	options;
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
	constructor(e, t, n, r, i) {
		this.bare = e, this.prm = t, this.fold = n, this.options = r, this.m = i ?? fo(e, t), this.eng = new cs(this.m, {
			...t,
			fold: n
		}, r), this.finishedMost = Math.ceil(bs / this.m.n);
		for (let { kind: e, u: t, v: n } of this.m.edges) e === 0 && this.flow.push([this.m.ids[t], this.m.ids[n]]);
	}
	get given() {
		let { bare: e, prm: t, fold: n, options: r } = this;
		return {
			bare: e,
			prm: t,
			fold: n,
			options: r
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
		}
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
			print: r ?? hs(i),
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
		return en()?.(this.bare, e, this.flow);
	}
	drawAll(e) {
		return tn(this.bare, e, this.flow);
	}
	foretold(e) {
		return fa(this.m, e, this.prm);
	}
	finishTold() {
		let { eng: e, finished: t, prm: n } = this, r = e.signature(), i = t.get(r);
		if (i) return i;
		let a = e.finish(), o = {
			...da(e.m, a, n),
			unlike: e.unlike
		}, s = {
			layout: a,
			...o,
			stats: xi(e),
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
		let { prm: n } = this, r = this.eng.prm, i = new cs(this.m, {
			...r,
			...(t ? n.strict : n.starts)[e]
		}, this.options);
		return i.arrangeAll(), i.improveAll(1), Object.assign(i.prm, r), this.handOver(bi(i, r), 1 + e + (t ? n.starts.length : 0));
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
		let a = this.finishTold(), o = Ci(a.stats, e.stats);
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
			let l = this.finishTold(), u = Ci(l.stats, c);
			if ((u < 0 || u === 0 && l.asks < e.asks - r.settleGain) && !this.barredFrom(l, n)) {
				e.picture = this.keepTold(l), e.asks = l.asks, e.ended = !1, o.stages !== void 0 && a.add(o.stages);
				for (let e of s.around([o.part])) t.add(e);
				i.taken++;
			} else e.tried.add(o.more), e.picture.restore();
		}
	}
	barredFrom(e, t) {
		return e.print ??= hs(e.layout), t.has(e.print);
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
			let r = this.finishTold(), i = Ci(r.stats, c.stats) <= 0;
			i && (r.print ??= hs(r.layout));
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
			lines: !i.includes(_.print) && Ci(_.stats, e.stats) <= 0 ? this.draw(_.layout) : void 0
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
			d(ys(f + s.length).slice(0, e)), s.push(e);
		}
		return s.push(n), d(ys(t).slice(0, n));
	}
}, Ss = () => Cs;
function Cs(e, t) {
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
// src/layout/flow/drawn.ts
var ws = 240, Ts = 10, Es = .25;
function* Ds(e, t, n, r) {
	let i = t[0], a = Os(i, []), o = [], s = ({ stats: e }) => Ci(e, i.stats) <= 0, c = us([e, ...t]).slice(1).filter(s), l = yield* ks(a, s(e) ? [e, ...c] : c, o), u = (e, t) => e.asked.misread - t.asked.misread || e.asked.cost - t.asked.cost, d = {
		picture: a.best,
		asked: a.least
	}, f = l && n.settle > 0, p = f ? [d, ...o.filter(({ picture: e }) => e !== d.picture).sort(u)] : [d], m = (e) => {
		let { picture: t, asked: n } = p[e];
		return {
			goer: e,
			picture: t,
			asked: n,
			seen: [...a.seen]
		};
	}, h = f && n.shake > 0, g = Bs(r), _ = {
		gone: void 0,
		off: !1
	}, v, y = {
		rounds: 0,
		taken: 0,
		tried: 0
	}, b = () => !h || y.rounds - y.taken + 3 * g < ws;
	for (let e of p.keys()) {
		if (e > 0 && y.rounds - y.taken >= ws) break;
		let t = p[e];
		if (f) {
			let n = yield* Rs(m(e), _);
			a.tried += n.tried, a.taken += n.taken, a.rounds += n.rounds, a.judged.push(...n.judged);
			for (let e of n.drawn) a.seen.add(e);
			t = {
				picture: n.best,
				asked: n.least
			}, e + 1 < p.length && !_.off && b() && Fs(_, m(e + 1));
		}
		let r = yield* Is(Us(`shake ${e}`, t.picture, t.asked, n, new Set(a.seen), g), _);
		for (let e of r.drawn) a.seen.add(e);
		y.rounds += r.shaken.rounds, y.taken += r.shaken.taken, y.tried += r.shaken.tried, (!v || Pi(r.asked, v.asked, 0)) && (v = r);
	}
	let { tried: x, taken: S } = a, { picture: C } = v;
	return {
		picture: C,
		judged: a.judged,
		settled: {
			rounds: a.rounds,
			tried: x,
			taken: S
		},
		shaken: y
	};
}
var Os = (e, t, n = {
	misread: 1e400,
	cost: 1e400
}) => ({
	best: e,
	least: n,
	judged: [],
	seen: new Set(t),
	tried: 0,
	taken: 0,
	rounds: 0,
	looked: /* @__PURE__ */ new Set()
});
function* ks(e, t, n) {
	let r = !1;
	for (let [i, a] of t.entries()) {
		let { lines: o } = yield {
			need: ps(a),
			likely: t.slice(i + 1).map(ps)
		};
		if (!o) break;
		e.seen.add(a.print);
		let s = {
			...a,
			lines: o
		}, c = Ni(s);
		n?.push({
			picture: a,
			asked: c
		});
		let l = Pi(c, e.least, Es);
		if (e.judged.push({
			...Fi(s),
			taken: l
		}), l && (e.best = a, e.least = c, r = !0, !n)) break;
	}
	return r;
}
var As = ({ picture: e, asked: t, seen: n }) => Os(e, n, t);
function* js(e, t = As(e)) {
	let { goer: n, seen: r } = e;
	return yield* zs(t, `${n} ${r.length}`), {
		best: t.best,
		least: t.least,
		judged: t.judged,
		drawn: [...t.seen].slice(r.length),
		tried: t.tried,
		taken: t.taken,
		rounds: t.rounds,
		looked: [...t.looked]
	};
}
function Ms(e, t, n) {
	return !Ns(e.looked, t.seen, n.seen);
}
function Ns(e, t, n) {
	let r = new Set(t), i = new Set(e);
	for (let e of n) if (!r.has(e) && i.has(e)) return !0;
	return !1;
}
function Ps(e, t) {
	e.ask = t.done ? void 0 : t.value, e.went = t.done ? t.value : void 0;
}
function Fs(e, t) {
	let n = As(t), r = {
		from: t,
		d: n,
		steps: js(t, n),
		ask: void 0,
		went: void 0
	};
	Ps(r, r.steps.next()), e.gone = r;
}
function* Is(e, t) {
	for (let n = e.next();;) {
		if (n.done) return n.value;
		let { need: r, likely: i } = n.value, { gone: a } = t, o = a?.ask, s = yield o ? {
			need: r,
			likely: i,
			beside: {
				need: o.need,
				likely: o.likely
			}
		} : {
			need: r,
			likely: i
		};
		s.of === void 0 ? n = e.next(s) : a && o?.need.key === s.of && Ps(a, a.steps.next(s));
	}
}
function* Ls(e, t) {
	for (let n = {
		done: !1,
		value: t
	};;) {
		if (n.done) return n.value;
		n = e.next(yield n.value);
	}
}
function* Rs(e, t) {
	let { gone: n } = t;
	if (t.gone = void 0, n) {
		if (n.went && Ms(n.went, n.from, e)) return n.went;
		if (n.went || Ns(n.d.looked, n.from.seen, e.seen)) t.off = !0;
		else if (n.ask && n.d.rounds > 0) {
			let r = yield* Ls(n.steps, n.ask);
			if (Ms(r, n.from, e)) return r;
			t.off = !0;
		}
	}
	return yield* js(e);
}
function* zs(e, t) {
	let n = [];
	for (let r = !0; r; e.rounds++) {
		let i = [...e.seen], a = ds(`moves ${t} ${e.rounds}`, e.best, n, i), o = [];
		for (let [t, n] of a.entries()) {
			let r = yield {
				need: n,
				likely: a.slice(t + 1)
			};
			e.tried += r.count.tried, o.push(r.moved);
		}
		let s = fs(o, n, i);
		n = s.tried;
		for (let t of s.looked) e.looked.add(t);
		if (r = yield* ks(e, s.next.filter(({ asks: t }) => t <= e.best.asks + 8)), !r) for (let { print: t } of s.next) e.seen.add(t);
		r && e.taken++;
	}
}
var Bs = (e) => Math.max(Ts, Math.ceil(e / 3)), Vs = (e, t, n) => t < n ? {
	wide: e,
	idle: t
} : e > 1 ? {
	wide: e - 1,
	idle: 0
} : void 0;
function Hs(e, t) {
	let n = [];
	for (let r = e; r && n.length < 12; r = Vs(r.wide, r.idle + 1, t)) n.push(r.wide);
	return n;
}
function* Us(e, t, n, r, i, a) {
	let o = t, s = n, c = {
		rounds: 0,
		taken: 0
	}, l = 0, u = [], d = r.settle > 0 && r.shake > 0, f = [], p = i.size, m = d ? Vs(3, 0, a) : void 0;
	for (let t = 0; m; t++) {
		let { wide: n, idle: r } = m;
		c.rounds++;
		let [d, ...h] = ms(e, o, t, Hs(m, a), f, i, p), g = yield {
			need: d,
			likely: h
		};
		if (g.none) break;
		l += g.count.tried, f.push(n), m = Vs(n, r + 1, a);
		let _ = g.picture;
		if (i.has(_.print) || Ci(_.stats, o.stats) > 0) continue;
		if (i.add(_.print), u.push(_.print), !g.lines) break;
		let v = Ni({
			..._,
			lines: g.lines
		});
		Pi(v, s, 1e-6) && (o = _, s = v, c.taken++, f = [], p = i.size, m = {
			wide: n,
			idle: 0
		});
	}
	let h = Pi(s, n, Es);
	return {
		picture: h ? o : t,
		asked: h ? s : n,
		shaken: {
			...c,
			tried: l
		},
		drawn: u
	};
}
// src/layout/flow/settle.ts
var Ws = (e, t) => Ci(e.stats, t.stats) || e.asks - t.asks;
function* Gs(e, t, n) {
	let r = us([e, ...yield* Zs(t.starts.length, !1, [e])]), i = yield* Qs(r, e, t), a = i.pictures;
	if (a[0]?.stats.astray && t.strict.length > 0) {
		let n = yield* Qs(us(yield* Zs(t.strict.length, !0, [])), e, t);
		a = us([...a, ...n.pictures]).sort((e, t) => Ci(e.stats, t.stats));
	}
	let o = yield* Ds(e, a, t, n), { picture: s, judged: c, shaken: l } = o;
	return {
		picture: s,
		from: r.length,
		settled: i.settled,
		drawn: o.settled,
		shaken: l,
		judged: c
	};
}
var Ks = 24, qs = (e) => ({
	picture: e,
	tried: [],
	ended: !1,
	rounds: 0
}), Js = ({ picture: e, rounds: t }) => ({
	key: `list ${e.origin}.${t}`,
	kind: "list",
	kept: e.kept
}), Ys = ({ kept: e, stats: t, asks: n, origin: r }) => ({
	kept: e,
	stats: t,
	asks: n,
	origin: r
});
function* Xs(e, t) {
	let n = `${e.picture.origin}.${e.rounds}`, { listed: r } = yield {
		need: Js(e),
		likely: [...t]
	}, i = new Set(e.tried), a = r.filter(({ more: e }) => !i.has(e)), o = {
		tried: 0,
		taken: 0
	}, s = /* @__PURE__ */ new Set(), { picture: c } = e;
	for (let e = 0; e < a.length;) {
		let r = [];
		for (let t = e; t < a.length; t++) {
			let { stages: e } = a[t];
			e !== void 0 && s.has(e) || r.push(t);
		}
		let l = Ys(c), u = r.map((e) => ({
			key: `try ${n} ${o.taken} ${e}`,
			kind: "try",
			from: l,
			how: a[e].how
		}));
		e = a.length;
		for (let [n, l] of u.entries()) {
			let d = Math.min(u.length, (Math.floor(n / Ks) + 2) * Ks), f = yield {
				need: l,
				likely: [...u.slice(n + 1, d), ...t]
			};
			o.tried += f.count.tried;
			let p = r[n], { more: m, stages: h } = a[p];
			if (!f.picture) i.add(m);
			else {
				h !== void 0 && s.add(h), c = f.picture, o.taken++, e = p + 1;
				break;
			}
		}
	}
	return {
		picture: c,
		tried: [...i],
		count: o
	};
}
function* Zs(e, t, n) {
	let r = t ? "strict" : "start", i = Array.from({ length: e }, (e, n) => ({
		key: `${r} ${n}`,
		kind: "start",
		at: n,
		strict: t
	})), a = [];
	for (let [e, t] of i.entries()) {
		let r = us([...n, ...a]).map((e) => Js(qs(e))), { picture: o } = yield {
			need: t,
			likely: [...i.slice(e + 1), ...r]
		};
		a.push(o);
	}
	return a;
}
function* Qs(e, t, n) {
	let r = e.map(qs), i = (e, t) => Ws(e.picture, t.picture), a = 0, o = 0, s = 0;
	for (let e = -1; a < n.settle && s > e; a++) {
		e = s, r.sort(i);
		let n = new Set(us(r.map(({ picture: e }) => e)));
		r = r.filter(({ picture: e }) => n.has(e));
		for (let [e, n] of r.entries()) {
			if (n.ended) continue;
			let i = [...r.slice(e + 1), ...r.slice(0, e)].filter((e) => !e.ended), a = [t, ...r.filter((e) => e.ended).map((e) => e.picture)], c = yield* Xs(n, [...i.map(Js), ...us(a).map(ps)]);
			o += c.count.tried, s += c.count.taken, n.picture = c.picture, n.tried = c.tried, n.ended = c.count.taken === 0, n.rounds++;
		}
	}
	return r.sort(i), {
		pictures: r.map((e) => e.picture),
		settled: {
			rounds: a,
			tried: o,
			taken: s
		}
	};
}
// src/layout/flow2d.ts
function $s(e) {
	let t = fo(e, Xn);
	return t.closing.map(({ u: e, v: n, way: r }) => ({
		from: t.ids[e],
		to: t.ids[n],
		loop: r.map((e) => t.ids[e])
	}));
}
function ec(e, t = {}, n, r = Ss()) {
	let i = tc(e, t, n);
	return nc(i, i.search && r(i.search.doer, i.search.steps));
}
function tc(e, t, n) {
	let r = {
		...Xn,
		...t
	}, i = ic(e), a = fo(i, r), o = ac(r, (e) => oc(new cs(a, { ...e }, n), e)), { evals: s, lines: c, copies: l, alike: u, pieceLined: d } = o.eng, f = {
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
	if (!d[0] || !en()) return f;
	let p = new xs(i, r, o.eng.prm.fold, n, a), m = o.eng.boxesOf(0).length - 1;
	return {
		...f,
		search: {
			doer: p,
			steps: Gs(p.handOver(o), r, m)
		}
	};
}
function nc({ first: e, prm: t, options: n, noted: r, search: i }, a) {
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
function rc({ picture: e, prm: t, options: n, noted: r }, i, a) {
	let o = fo(i, t);
	e.restore();
	let s = { ...r }, c = cc(e.eng, () => new cs(o, { ...t }, n), o, s);
	return a && Object.assign(a, s), c;
}
function ic(e) {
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
function ac(e, t) {
	let n = t({
		...e,
		fold: 0
	});
	if (e.fold <= 0 || n.over <= 1 + 1e-6 || n.eng.lines === 0) return n;
	let r = t(e);
	return Ci(r.stats, n.stats) <= 0 && r.over < n.over - 1e-6 ? r : n;
}
function oc(e, t) {
	return e.arrangeAll(), sc(e), bi(e, t);
}
function sc(e) {
	e.improveAll(), e.stackLike() && e.improveAll(), e.unstacked() > 0 && e.stackRuns() && e.improveAll();
}
function cc(e, t, n, r) {
	let i = {
		unstacked: 0,
		astray: 0
	}, a = (e) => {
		e.names = n;
		let t = e.finish(), { unstacked: r, astray: a } = xi(e);
		return i.unstacked += r, i.astray += a, e.amiss > 0 ? e.finish(!0) : t;
	}, o = e.pieceLined[0] === !0, s = o ? a(e) : {
		nodes: Dn(),
		groups: Dn()
	}, c = +!!o, l = e, u = [];
	if (c < e.pieces.length) {
		l = t(), l.names = n, l.arrangeAll();
		for (let e = c; e < l.pieces.length; e++) l.usePiece(e), l.arrangeRoot(), sc(l), u.push(a(l));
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
	return Object.assign(r, i, { mountSides: p }), lc(s, u);
}
function lc(e, t) {
	if (t.length === 0) return e;
	let n = {
		nodes: Object.assign(Dn(), e.nodes),
		groups: Object.assign(Dn(), e.groups)
	}, r = 1e400, i = -1e400, a = -1e400;
	for (let e of [...Object.values(n.nodes), ...Object.values(n.groups)]) r = Math.min(r, e.x), i = Math.max(i, e.x + e.width), a = Math.max(a, e.y + e.height);
	let o = r === 1e400, s = o ? hn.x : r, c = o ? hn.y : a + 44, l = o ? 1800 : Math.max(1800, i - r), u = s, d = c;
	for (let e of t) {
		let t = 0, r = 0;
		for (let n of [...Object.values(e.nodes), ...Object.values(e.groups)]) t = Math.max(t, n.x + n.width - hn.x), r = Math.max(r, n.y + n.height - hn.y);
		u > s && u + t > s + l && (u = s, c = d + 44, d = c);
		let i = u - hn.x, a = c - hn.y;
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
var uc = /* @__PURE__ */ new WeakMap();
function dc(e) {
	let t = uc.get(e);
	if (t) return t;
	let n = new Set(e.nodes.map((e) => e.id)), r = [];
	for (let t of Xt(e)) t.from !== t.to && n.has(t.from) && n.has(t.to) && r.push([t.from, t.to]);
	return uc.set(e, r), r;
}
function fc(e, t) {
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
function pc(e, t, n, r, i, a) {
	let o = (n - e) * (a - t) - (r - t) * (i - e);
	return o > 0 ? 1 : o < 0 ? -1 : 0;
}
function mc(e, t) {
	return e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
}
function hc(e, t) {
	return pc(e.ax, e.ay, e.bx, e.by, t.ax, t.ay) * pc(e.ax, e.ay, e.bx, e.by, t.bx, t.by) < 0 && pc(t.ax, t.ay, t.bx, t.by, e.ax, e.ay) * pc(t.ax, t.ay, t.bx, t.by, e.bx, e.by) < 0;
}
// src/layout/index.ts
function gc() {
	return globalThis.__davFlowParams ?? {};
}
function _c(e) {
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
			vn(e.label, e.sub)
		]),
		e.steps.map((e) => [e.animations.map((e) => [
			e.from,
			e.to,
			e.direction,
			e.response === !0,
			e.from === e.to ? 0 : yn(e.label)
		]), e.statics.map((e) => [
			e.from,
			e.to,
			e.response === !0,
			yn(e.label)
		])]),
		gc()
	]);
}
function vc(e) {
	return JSON.stringify(e.steps.map((e) => [e.animations.map((e) => e.style), e.statics.map((e) => [e.style, e.direction])]));
}
function yc(e) {
	return `${_c(e)}\n${vc(e)}`;
}
var bc;
function xc(e) {
	let t = yc(e);
	return bc?.key !== t && (bc = {
		key: t,
		layout: Cc(e)
	}), bc.layout;
}
var Sc;
function Cc(e) {
	let t = yc(ic(e));
	return Sc?.key !== t && (Sc = {
		key: t,
		flow: ec(e, gc())
	}), rc(Sc.flow, e);
}
// src/scene/text.ts
var wc = 94, Tc = 86;
function Ec(e, t) {
	return t ? [e + Tc, e + Tc + 15 + 14] : [e + wc, e + wc + 17];
}
var Dc = (e) => e === " " || e === "\n" || S(e) || e === "—" || e === "→" || e === "←" || e === "↔" || e === "・";
function Oc(e) {
	if (e >= "ぁ" && e <= "ゟ") return "hiragana";
	if (e >= "ァ" && e <= "ヿ" && e !== "・") return "katakana";
	if (e >= "一" && e <= "鿿" || e >= "㐀" && e <= "䶿" || e === "々") return "kanji";
}
var kc = /* @__PURE__ */ new Set([..."をにへがはのとでもやか"]), Ac = 12, jc = /^[([{（「『【〈《〔]+$/, Mc = "([{（「『【〈《〔", Nc = /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/, Pc = (e) => e === " " || e === "\n", Fc = (e) => e.trim().replace(/\s+/g, (e) => e.includes("\n") ? "\n" : " ");
function Ic(e) {
	let t = e.flatMap((t, n) => {
		let r = e[n + 1];
		if (r !== void 0 && !Pc(r) && !jc.test(t)) {
			let e = t.length;
			for (; e > 1 && Mc.includes(t.charAt(e - 1));) e--;
			if (e < t.length) return [t.slice(0, e), t.slice(e)];
		}
		return [t];
	}), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t !== void 0 && !Pc(t) && !Pc(e) && Nc.test(e) ? n[n.length - 1] = t + e : n.push(e);
	}
	let r = [], i = "";
	for (let e of n) jc.test(e) ? i += e : i ? (Pc(e) ? r.push(i, e) : r.push(i + e), i = "") : r.push(e);
	return i && r.push(i), r;
}
var Lc;
function Rc(e) {
	return typeof Intl.Segmenter == "function" ? (Lc ??= new Intl.Segmenter(void 0, { granularity: "grapheme" }), Array.from(Lc.segment(e), (e) => e.segment)) : [...e];
}
function zc(e, t, n, r = "normal", i = b) {
	if (i(e, t, r) <= n) return e;
	let a = Rc(e), o = 0, s = a.length;
	for (; s - o > 1;) {
		let e = o + s >> 1;
		i(`${a.slice(0, e).join("")}…`, t, r) > n ? s = e : o = e;
	}
	let c = a.slice(0, o).join("");
	return `${r === "mono" ? c : c.trimEnd()}…`;
}
function Bc(e, t, n, r = 3, i = "normal", a = b) {
	let o = Fc(e);
	if (!o) return [];
	let s = [], c = "", l, u = 0, d = 0, f = "", p = () => {
		c && s.push(c), c = "", u = 0;
	};
	for (let e of o) {
		let r = Oc(e);
		if (r) {
			let o = r === "kanji" && l === "hiragana" && d === 1 && !kc.has(f);
			(l === "other" || u >= Ac || a(c + e, t, i) > n || r === "kanji" && l !== "kanji" && !o || r === "katakana" && l !== "katakana") && p(), c += e, u++, d = r === "hiragana" ? l === "hiragana" ? d + 1 : l === "kanji" ? 1 : 2 : 0, f = e, l = r;
		} else Dc(e) ? (p(), s.push(e), l = void 0) : (l !== "other" && p(), c += e, l = "other");
	}
	p();
	let m = Ic(s), h = [], g = "";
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
				return h.push(zc(r, t, n, i, a)), h;
			}
			h.push(zc(g.trimEnd(), t, n, i, a)), g = o === " " || o === "\n" ? "" : o;
		} else g = s;
	}
	return g.trim() && h.push(zc(g.trim(), t, n, i, a)), h;
}
function Vc(e, t, n, r, i = "normal", a = b) {
	let o = Fc(e);
	return o ? r <= 1 && !o.includes("\n") ? zc(o, t, n, i, a) !== o : !o.includes("\n") && a(o, t, i) <= n ? !1 : Hc(o, Bc(o, t, n, r, i, a)) : !1;
}
function Hc(e, t) {
	return t.join("").replace(/\s+/g, "") !== e.replace(/\s+/g, "");
}
// src/scene/bounds.ts
var Uc = 48;
function Wc(e, t = Uc, n = 76) {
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
var Gc = {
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
};
function Kc(e) {
	return N(e) ? `var(--dav-c-${e})` : e;
}
// src/scene/zones.ts
var qc = {
	size: 16,
	inset: 14,
	baseline: 24,
	endGap: 4,
	lineHeight: 20,
	iconSize: 16,
	iconGap: 6,
	iconOffset: 22
};
function Jc(e, t = !1) {
	return Math.max(40, e - qc.inset - (t ? qc.iconOffset : 0) - qc.endGap);
}
Gc.panel;
// src/scene/areas.ts
var Yc = 12, Xc = 96;
function Zc(e, t = En(e.rect, e.icon)) {
	let n = Math.max(t.width + 24, Xc), r = t.y - Yc;
	return {
		x: t.x + t.width / 2 - n / 2,
		y: r,
		width: n,
		height: e.rect.y + e.rect.height - r
	};
}
var Qc = /* @__PURE__ */ new Map(), $c = /* @__PURE__ */ new Map();
function el(e) {
	let t = `${e.label}\0${e.sub ?? ""}\0${e.rect.width}`, n = $c.get(t);
	if (n) return n;
	let r = Bc(e.label, 14, e.rect.width, 2, "bold"), a = 0;
	for (let e = 0; e < r.length; e++) {
		let t = b(r[e], 14, "bold");
		t > a && (a = t);
	}
	let o = {
		labelW: a,
		subW: e.sub ? b(e.sub, i) : 0,
		wrapped: r.length > 1
	};
	return $c.size > 4096 && $c.clear(), $c.set(t, o), o;
}
function tl(e, t, n) {
	let r = `${e}\0${t ?? ""}\0${n}`, i = Qc.get(r);
	if (i === void 0) {
		let { labelW: a, subW: o } = el({
			label: e,
			sub: t,
			rect: { width: n }
		});
		i = Math.min(n, Math.max(Xc, a + 8, o > 0 ? o + 8 : 0)), Qc.size > 4096 && Qc.clear(), Qc.set(r, i);
	}
	return i;
}
function nl(e, t = Zc(e), n = En(e.rect, e.icon)) {
	let r = n.y + n.height, i = Math.min(e.rect.width, Math.max(t.width, tl(e.label, e.sub, e.rect.width)));
	return {
		x: n.x + n.width / 2 - i / 2,
		y: r,
		width: i,
		height: t.y + t.height - r
	};
}
function rl(e) {
	let t = En(e.rect, e.icon), { labelW: n, subW: r, wrapped: i } = el(e), a = Math.min(e.rect.width, Math.max(t.width, n + 8, r + 8)), o = i ? t.y + t.height : Math.max(t.y + t.height, e.rect.y + 78);
	return {
		x: t.x + t.width / 2 - a / 2,
		y: o,
		width: a,
		height: Math.max(0, e.rect.y + e.rect.height - o)
	};
}
function il(e) {
	let t = En(e.rect, e.icon);
	return [{
		x: t.x - 4,
		y: t.y - 4,
		width: t.width + 8,
		height: t.height + 8
	}, rl(e)];
}
var al = .8;
function ol(e) {
	return {
		x: e.x + 2,
		y: e.y + r * .19999999999999996,
		width: e.width - 4,
		height: r
	};
}
function sl(e) {
	let { x: t, y: n, width: r } = e.rect, { labelW: a, subW: o, wrapped: s } = el(e), [c, l] = Ec(n, s), u = Math.min(o, r);
	return [
		En(e.rect, e.icon),
		{
			x: t + (r - a) / 2,
			y: c - 14 * al,
			width: a,
			height: 14 + (s ? 15 : 0)
		},
		{
			x: t + (r - u) / 2,
			y: l - i * al,
			width: u,
			height: i
		}
	].filter((e) => e.width > 0);
}
function cl(e, t, n = !1) {
	let r = n ? qc.iconOffset : 0, i = Jc(t.width, n), a = Bc(e, qc.size, i, 2), o = Math.max(1, a.length), s = a.length > 0 ? Math.max(...a.map((e) => b(e, qc.size))) : Math.min(b(e, qc.size), i), c = r + Math.min(s, i);
	return {
		x: t.x + qc.inset - 4,
		y: t.y + qc.baseline - qc.size - 2,
		width: c + 8,
		height: qc.size + 10 + (o - 1) * qc.lineHeight
	};
}
function ll(e) {
	return {
		x: e.x + 4,
		y: e.y + 2 + qc.size * .19999999999999996,
		width: e.width - 8,
		height: e.height - 10
	};
}
var ul = /* @__PURE__ */ new WeakMap();
function dl(e, t) {
	let n = ul.get(t.groups);
	if (n?.d === e) return n.r;
	let r = e.groups.flatMap((e) => {
		let n = t.groups[e.id];
		return n ? [cl(e.label, n, !!e.icon)] : [];
	});
	return ul.set(t.groups, {
		d: e,
		r
	}), r;
}
var fl = 25, pl = 20, ml = 8;
function hl(e) {
	if (!e.badge) return [];
	let t = En(e.rect, e.icon), n = b(zc(e.badge, 11, 120, "bold"), 11, "bold") + 16, r = t.x + t.width / 2, i = e.badgeBeside;
	return [{
		x: i === void 0 ? r - n / 2 : r + i.offset - (i.right ? 0 : n),
		y: t.y - fl,
		width: n,
		height: pl
	}];
}
function gl(e, t, n = En(e.rect, e.icon)) {
	return {
		x: t.x,
		y: n.y - fl - ml,
		width: t.width,
		height: 28
	};
}
function _l(e, t) {
	let n = b(zc(e, r, 188), r);
	return {
		x: (t.anchor === "middle" ? t.x - n / 2 : t.anchor === "start" ? t.x : t.x - n) - 2,
		y: t.y - r,
		width: n + 4,
		height: r * 1.3
	};
}
// src/scene/geometry.ts
var vl = (e) => "points" in e, yl = 82, bl = 16, xl = 84, Sl = 18;
function Cl(e, t = 0) {
	let n = {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, r = xl + t * Sl, i = (e) => {
		let t = e * Math.PI / 180;
		return {
			x: Math.cos(t),
			y: -Math.sin(t)
		};
	}, a = i(yl), o = i(bl), s = El(e, n, a, 1), c = El(e, n, o, 1);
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
var wl = 22;
function Tl(e, t = !0, n = !0, r = xl) {
	let i = t ? 1 : -1, a = n ? -1 : 1, o = {
		x: t ? e.x + e.width : e.x,
		y: n ? e.y : e.y + e.height
	}, s = {
		x: o.x - i * wl,
		y: o.y
	}, c = {
		x: o.x,
		y: o.y - a * wl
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
function El(e, t, n, r) {
	let i = e.width === e.height ? e.width / 2 : Math.min(e.width / 2 / Math.max(Math.abs(n.x), 1e-6), e.height / 2 / Math.max(Math.abs(n.y), 1e-6));
	return {
		x: t.x + n.x * i * r,
		y: t.y + n.y * i * r
	};
}
var Dl = 9, Ol = (e, t) => Math.hypot(t.x - e.x, t.y - e.y);
function kl(e, t, n) {
	let r = Ol(e, t) || 1;
	return {
		x: e.x + (t.x - e.x) / r * n,
		y: e.y + (t.y - e.y) / r * n
	};
}
function Al(e, t, n) {
	let r = 1 - n;
	return {
		x: r * r * e.from.x + 2 * n * r * t.x + n * n * e.to.x,
		y: r * r * e.from.y + 2 * n * r * t.y + n * n * e.to.y
	};
}
var jl = 32;
function Ml(e, t, n) {
	let r = [0], i = {
		from: e,
		via: t,
		to: n,
		length: 0,
		marks: r
	}, a = e;
	for (let e = 1; e <= jl; e++) {
		let n = Al(i, t, e / jl);
		i.length += Ol(a, n), r.push(i.length), a = n;
	}
	return i;
}
function Nl(e, t) {
	let n = e.marks ?? [];
	for (let e = 1; e < n.length; e++) {
		let r = n[e] ?? 0;
		if (t <= r || e === n.length - 1) {
			let i = n[e - 1] ?? 0, a = r > i ? Ul((t - i) / (r - i), 0, 1) : 0;
			return (e - 1 + a) / jl;
		}
	}
	return 0;
}
var Pl = /* @__PURE__ */ new WeakMap();
function Fl(e) {
	let t = Pl.get(e);
	if (t) return t;
	let { points: n } = e, r = [], i = n[0];
	for (let e = 1; i && e < n.length; e++) {
		let t = n[e], a = n[e + 1], o = n[e - 1];
		if (!t || !o) continue;
		if (!a) {
			r.push({
				from: i,
				to: t,
				length: Ol(i, t)
			});
			break;
		}
		let s = Math.min(Dl, Ol(o, t) / 2, Ol(t, a) / 2), c = kl(t, o, s), l = kl(t, a, s);
		r.push({
			from: i,
			to: c,
			length: Ol(i, c)
		}), r.push(Ml(c, t, l)), i = l;
	}
	return Pl.set(e, r), r;
}
function Il(e) {
	return Fl(e);
}
function Ll(e) {
	return vl(e) ? { points: [...e.points].reverse() } : {
		p0: e.p3,
		p1: e.p2,
		p2: e.p1,
		p3: e.p0
	};
}
function Rl(e) {
	if (!vl(e)) return {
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
function zl(e, t) {
	return vl(e) ? Bl(e, t) : Vl(e, t);
}
function Bl(e, t) {
	let n = Fl(e), r = Ul(t, 0, 1) * n.reduce((e, t) => e + t.length, 0);
	for (let e of n) {
		if (r <= e.length) return e.via ? Al(e, e.via, Nl(e, r)) : kl(e.from, e.to, r);
		r -= e.length;
	}
	return Rl(e).end;
}
function Vl(e, t) {
	let n = Ul(t, 0, 1), r = 1 - n, i = r * r * r, a = 3 * r * r * n, o = 3 * r * n * n, s = n * n * n;
	return {
		x: i * e.p0.x + a * e.p1.x + o * e.p2.x + s * e.p3.x,
		y: i * e.p0.y + a * e.p1.y + o * e.p2.y + s * e.p3.y
	};
}
function Hl(e) {
	let t = (e) => `${Wl(e.x)} ${Wl(e.y)}`;
	if (!vl(e)) return `M ${t(e.p0)} C ${t(e.p1)}, ${t(e.p2)}, ${t(e.p3)}`;
	let n = Fl(e).map((e) => e.via ? `Q ${t(e.via)} ${t(e.to)}` : `L ${t(e.to)}`);
	return [`M ${t(Rl(e).start)}`, ...n].join(" ");
}
function Ul(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function Wl(e) {
	return Math.round(e * 10) / 10;
}
function Gl(e, t) {
	return {
		x: e.x - t,
		y: e.y - t,
		width: e.width + t * 2,
		height: e.height + t * 2
	};
}
function Kl(e, t, n) {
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
function ql(e, t, n) {
	let r = _l(e, t), i = r.x;
	for (let { route: e } of n) e.points.forEach((n, a) => {
		let o = e.points[a + 1];
		!o || n.x !== o.x || n.x <= r.x - 12 || n.x >= t.x || Math.max(n.y, o.y) <= r.y || Math.min(n.y, o.y) >= r.y + r.height || (i = Math.max(i, n.x + 12));
	});
	return i === r.x ? t : {
		...t,
		x: t.x + i - r.x
	};
}
var Jl = 7, Yl = 30, Xl = 15, Zl = 20, Ql = 28, $l = 2, eu = 6, tu = 5, nu = 2, ru = 220, iu = 160, au = 60, ou = 4, su = 3e4, cu = [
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
function lu(e, t, n, r, i, a, o) {
	if (e > t + .5 && e < n - .5) return ru;
	if (r ? e <= i : e >= a) {
		let t = r ? i - e : e - a;
		if (t < o) return iu;
		if (t <= o + ou) return au;
	}
	return 0;
}
function uu(e, t, n, i, a = [], o = []) {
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
		let o = b(zc(i.label, r, 188), r), l = i.rail.points.slice(0, -1).flatMap((e, t) => {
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
			for (let e of t) if (On(_, e) && (v += 300, v >= h)) return;
			for (let e of d) if (On(_, e) && (v += 200, v >= h)) return;
			let y = ol(_);
			for (let e of f) if (On(y, e) && (v += su, v >= h)) return;
			for (let e of c) if (On(_, e) && (v += 60, v >= h)) return;
			let b = Gl(_, $l), x = _.x + _.width, S = _.y + _.height, C = _.x + _.width / 2, w = _.y + _.height / 2, { x: T, y: E } = p.p, D = w < E, O = C < T, k = m ? Math.max(0, D ? E - S : _.y - E) : Math.max(0, O ? T - x : _.x - T), A = Math.min(E, w), j = Math.max(E, w), M = Math.min(T, C), N = Math.max(T, C);
			for (let e of s) if (e.rail === i.rail) {
				if (Kl(e.a, e.b, _) && (v += 15, v >= h)) return;
			} else {
				if (Kl(e.a, e.b, b) && (v += Kl(e.a, e.b, _) ? 120 : 30, v >= h)) return;
				if (m && Math.abs(e.a.y - e.b.y) < .5 && Math.max(e.a.x, e.b.x) > _.x && Math.min(e.a.x, e.b.x) < x) {
					if (v += lu(e.a.y, A, j, D, _.y, S, k), v >= h) return;
				} else if (g && Math.abs(e.a.x - e.b.x) < .5 && Math.max(e.a.y, e.b.y) > _.y && Math.min(e.a.y, e.b.y) < S && (v += lu(e.a.x, M, N, O, _.x, x, k), v >= h)) return;
			}
			for (let e of a) if (Kl(e.a, e.b, b) && (v += Kl(e.a, e.b, _) ? tu : nu, v >= h)) return;
			u = {
				spot: e,
				box: _,
				cost: v
			}, h = v;
		};
		for (let e of l) {
			if (e.fitCost >= h) break;
			let t = e.p.y === e.q.y, n = Math.abs(e.p.y - e.q.y) < .5, r = !n && Math.abs(e.p.x - e.q.x) < .5, l = cu.map((t) => ({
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
		u && (d.push(u.box), f.push(ol(u.box)), m[n] = u.spot);
	}
	return m;
}
// src/scene/loops.ts
var du = 20;
function fu(e) {
	let t = zl(e, .5), n = t.y > e.p0.y;
	return {
		x: t.x,
		y: n ? t.y + du + r : t.y - du,
		anchor: "middle"
	};
}
var pu = [
	84,
	56,
	40
];
function mu(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Map(), s = [], c = [];
	for (let l of e) {
		let e = t.get(l);
		if (!e) continue;
		let u = t.get(n.get(l) ?? ""), d = new Set(Gt(n, l)), f = [
			...[...t].flatMap(([e, t]) => d.has(e) ? [] : [t]),
			...r.map((e) => Zc(e)),
			...i,
			...c
		], p = (e) => !u || e.x >= u.x && e.y >= u.y && e.x + e.width <= u.x + u.width && e.y + e.height <= u.y + u.height, m = [...d].flatMap((e) => t.get(e) ?? []), h = a.get(l), g = (e, t = !0) => {
			if (!h) return !0;
			let n = _l(h, fu(e));
			return (!t || p(n)) && !f.some((e) => On(n, e)) && !s.some((e) => e.x > n.x - 4 && e.x < n.x + n.width + 4 && e.y > n.y - 4 && e.y < n.y + n.height + 4) && m.every((e) => !On(n, e) || n.x >= e.x && n.y >= e.y && n.x + n.width <= e.x + e.width && n.y + n.height <= e.y + e.height);
		}, _ = (t, n = !0) => {
			let r = Array.from({ length: 25 }, (e, n) => zl(t, n / 24)), i = r.map((e) => e.x), a = r.map((e) => e.y), o = Math.min(...i) - 4, c = Math.min(...a) - 4, l = {
				x: o,
				y: c,
				width: Math.max(...i) + 4 - o,
				height: Math.max(...a) + 4 - c
			}, u = r.filter((t) => t.x < e.x || t.x > e.x + e.width || t.y < e.y || t.y > e.y + e.height);
			return (!n || p(l)) && !f.some((e) => u.some((t) => t.x > e.x - 4 && t.x < e.x + e.width + 4 && t.y > e.y - 4 && t.y < e.y + e.height + 4)) && !u.some((e) => s.some((t) => Math.hypot(e.x - t.x, e.y - t.y) < 8));
		}, v = pu.flatMap((t) => [
			[!0, !0],
			[!1, !0],
			[!0, !1],
			[!1, !1]
		].map(([n, r]) => Tl(e, n, r, t))), y = v.find((e) => _(e) && g(e)) ?? v.find((e) => _(e) && g(e, !1)) ?? v.find((e) => _(e, !1) && g(e, !1)) ?? v.find((e) => _(e)) ?? v.find((e) => _(e, !1)) ?? Tl(e);
		o.set(l, y);
		for (let e = 0; e <= 24; e++) s.push(zl(y, e / 24));
		h && c.push(_l(h, fu(y)));
	}
	return o;
}
var hu = 10;
function gu(e, t, n, r, i) {
	let a = [];
	for (let o of e) {
		let e = t[n.get(o) ?? -1], s = e ? void 0 : r.get(o), c = e ? En(e.rect, e.icon) : s, l = e && c ? Cl(c, 0) : i.get(o);
		if (!c || !l) continue;
		let u = Array.from({ length: 25 }, (e, t) => zl(l, t / 24)), d = u.map((e) => e.x), f = u.map((e) => e.y), p = Math.max(Math.min(...d) - hu, c.x + c.width / 2 + 1), m = Math.min(...f) - hu, h = Math.max(...d) + hu, g = Math.min(Math.max(...f) + hu, c.y + c.height / 2 - 1);
		if (s) {
			let e = s, t = Math.min(...d) - hu, n = Math.min(...f) - hu, r = Math.max(...d) + hu, i = Math.max(...f) + hu, o = Math.max(n, e.y), c = Math.min(i, e.y + e.height), l = [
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
// src/scene/vnode.ts
function _u(e, t = {}, ...n) {
	let r = {};
	for (let e in t) {
		let n = t[e];
		n !== void 0 && (r[e] = n);
	}
	return {
		tag: e,
		attrs: r,
		children: n.filter((e) => e != null && e !== !1)
	};
}
// src/scene/drawRails.ts
function vu(e, t, n) {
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
var yu = "url(#dav-arrow)", bu = 6, xu = 6, Su = 1.5, Cu = 11, wu = 3, Tu = .5, Eu = 36, Du = 14;
function Ou(e) {
	return e.direction === "bidirectional" ? yu : void 0;
}
function ku(e, t, n, r) {
	return `${+!!e}|${t}|${n}:${r}`;
}
function Au(e, t, n, r, i) {
	return t === r ? e === n ? i : e === "solid" : t;
}
function ju(e, t, n, r, i, a) {
	let o = e - bu, s = e + bu;
	return o < t + r || s > n - i ? !1 : !a?.some(([e, t]) => o < t && s > e);
}
function Mu(e, t, n, r, i, a, o, s) {
	let c = t.x - e.x, l = t.y - e.y;
	if (Math.hypot(c, l) <= .05) return [`L ${Vu(t)}`];
	let u = Math.abs(l) <= .05 ? "h" : Math.abs(c) <= .05 ? "v" : null;
	if (!u) return [`L ${Vu(t)}`];
	let d = Math.round((u === "h" ? e.y : e.x) * 10), f = o.get(ku(r, n, u, d));
	if (!f || f.length === 0) return [`L ${Vu(t)}`];
	let p = u === "h" ? e.x : e.y, m = u === "h" ? t.x : t.y, h = m >= p ? 1 : -1, g = Math.min(p, m), _ = Math.max(p, m), v = h > 0 ? i : a, y = h > 0 ? a : i, b = [];
	for (let e of f) ju(e, g, _, v, y, s) && b.push([e - bu, e + bu]);
	if (b.length === 0) return [`L ${Vu(t)}`];
	b.sort((e, t) => e[0] - t[0] || e[1] - t[1]);
	let x = [b[0]];
	for (let e = 1; e < b.length; e++) {
		let t = x[x.length - 1], n = b[e], r = s?.some(([e, r]) => e <= n[0] && r >= t[1]) ?? !1;
		n[0] <= t[1] + xu && !r ? t[1] = Math.max(t[1], n[1]) : x.push(n);
	}
	let S = vu(g, _, x);
	if (S.length === 0) return [`L ${Vu(t)}`];
	h < 0 && S.reverse();
	let C = (t) => u === "h" ? {
		x: t,
		y: e.y
	} : {
		x: e.x,
		y: t
	}, w = [];
	return S.forEach(([e, n], r) => {
		let i = h > 0 ? e : n, a = h > 0 ? n : e;
		r > 0 && w.push(`M ${Vu(C(i))}`), w.push(r === S.length - 1 ? `L ${Vu(t)}` : `L ${Vu(C(a))}`);
	}), w;
}
function Nu(e, t, n, r, i) {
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
function Pu(e, t, n) {
	return [n === 0 ? e.direction === "bidirectional" ? Cu : wu : t[n - 1]?.via ? Tu : wu, n === t.length - 1 ? Cu : t[n + 1]?.via ? Tu : wu];
}
function Fu(e) {
	if (!("points" in e.path) || e.path.points.length < 2) return [];
	let t = Il(e.path), n = [];
	return t.forEach((r, i) => {
		if (r.via) return;
		let a = Nu(r.from, r.to, ...Pu(e, t, i));
		a && n.push(a);
	}), n;
}
function Iu(e, t) {
	if (!("points" in e.path) || e.path.points.length < 2) return Hl(e.path);
	let n = e.path, r = Il(n), i = r[0];
	if (!i) return Hl(n);
	let a = e.color !== Gc.edge, o = [`M ${Vu(i.from)}`];
	for (let n = 0; n < r.length; n++) {
		let i = r[n];
		if (i.via) {
			o.push(`Q ${Vu(i.via)} ${Vu(i.to)}`);
			continue;
		}
		let [s, c] = Pu(e, r, n);
		o.push(...Mu(i.from, i.to, e.style, a, s, c, t));
	}
	return o.join(" ");
}
function Lu(e, t, n, r, i, a, o) {
	return _u("path", {
		d: e,
		fill: "none",
		stroke: t,
		"stroke-dasharray": n ? "1 9" : void 0,
		"stroke-dashoffset": o,
		"stroke-linecap": "round",
		"marker-end": r,
		"marker-start": i,
		class: a ? "dav-flow" : "dav-rail",
		"data-edge": a
	});
}
var Ru = (e, t) => e[0] === t[0] && e[1] === t[1], zu = (e) => [e[0] === 0 ? 0 : -e[0], e[1] === 0 ? 0 : -e[1]], Bu = (e) => `${Math.round(e.x * 10)},${Math.round(e.y * 10)}`, Vu = (e) => `${Wl(e.x)} ${Wl(e.y)}`, Hu = (e, t, n) => {
	let r = Bu(e), i = Bu(n);
	return r <= i ? `${r}|${Bu(t)}|${i}` : `${i}|${Bu(t)}|${r}`;
};
function Uu(e, t) {
	if (!("points" in t.path) || t.path.points.length < 2) return null;
	let n = t.path, r = Il(n), i = [], a = [];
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
				tipKey: Bu(t),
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
				tipKey: Bu(t),
				dir: [Math.sign(t.x - n.x), Math.sign(t.y - n.y)]
			});
			break;
		}
	}
	return {
		edgeIdx: e,
		edge: t,
		straights: i,
		corners: a,
		arrows: o
	};
}
function Wu(e) {
	let t = e.slice().sort((e, t) => e[0] - t[0] || e[1] - t[1]), n = [];
	for (let [e, r] of t) {
		let t = n[n.length - 1];
		t && e <= t[1] + .15 ? t[1] = Math.max(t[1], r) : n.push([e, r]);
	}
	return n.filter(([e, t]) => t - e > .05);
}
function Gu(e, t) {
	let n = t[0];
	if (!n) return [];
	let r = n.edge.style, i = n.edge.color !== Gc.edge, a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
	for (let e of t) {
		for (let t of e.corners) a.add(Bu(t.from)), a.add(Bu(t.to));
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
		for (let [l, u] of Wu(c)) {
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
				hasCornerLo: a.has(Bu(c)),
				hasCornerHi: a.has(Bu(d))
			});
		}
	}
	return s;
}
var Ku = (e, t, n) => `${e}|${t}>${n}`;
function qu(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = [];
	for (let [t, n] of e) {
		let e = n[0];
		if (!e) continue;
		let r = e.edge.style, o = e.edge.color !== Gc.edge, s = /* @__PURE__ */ new Set(), c = i.get(t);
		for (let e of n) for (let n of e.corners) {
			c || (c = /* @__PURE__ */ new Set(), i.set(t, c)), c.add(Bu(n.via));
			let e = Hu(n.from, n.via, n.to);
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
		return o >= -1 && o <= Du;
	})), l = (e, t) => {
		let r = `${e.axis}:${e.fixedKey}`;
		return (n.get(e.compId) ?? []).some((e) => e.line === r && ju(t, e.lo, e.hi, e.marginLo, e.marginHi, e.kept));
	}, u = /* @__PURE__ */ new Map(), d = (t) => {
		let n = u.get(t);
		if (n === void 0) {
			let i = e.get(t) ?? [];
			n = i.every(({ edge: e }) => i.every(({ edge: t }) => e.from === t.to || r.has(Ku(e.style, e.from, t.to)))), u.set(t, n);
		}
		return n;
	}, f = (e, t) => {
		e.cuts ??= [], e.cuts.push(t);
	}, p = [];
	for (let e of o) {
		let t = e.fixedKey / 10;
		for (let n of s) {
			let r = n.fixedKey / 10, a = Au(e.style, e.emphasized, n.style, n.emphasized, !0), o = e.style === n.style && e.emphasized === n.emphasized, s = (e, t) => t ? e || o ? -.05 : Su : o ? -1.5 : Su;
			if (r <= e.lo + s(a, e.hasCornerLo) || r >= e.hi - s(a, e.hasCornerHi) || t <= n.lo + s(!a, n.hasCornerLo) || t >= n.hi - s(!a, n.hasCornerHi) || e.compId === n.compId && i.get(e.compId)?.has(`${n.fixedKey},${e.fixedKey}`) && d(e.compId)) continue;
			let u = c(n.compId, !0, r, t), m = c(e.compId, !1, t, r), h = u === m ? a : !u;
			o && !l(h ? n : e, h ? t : r) && l(h ? e : n, h ? r : t) && (h = !h);
			let g = h ? [
				n,
				t,
				e,
				r
			] : [
				e,
				r,
				n,
				t
			];
			f(g[0], g[1]), o && u === m && e.compId !== n.compId && l(n, t) && l(e, r) && p.push(g);
		}
	}
	for (let e of a) {
		let t = Math.abs(e.from.y - e.via.y) <= .05 && Math.abs(e.to.x - e.via.x) <= .05, n = Math.abs(e.from.x - e.via.x) <= .05 && Math.abs(e.to.y - e.via.y) <= .05;
		if (!t && !n) continue;
		let r = t ? e.from.x : e.to.x, i = e.via.y, a = e.via.x, c = t ? e.to.y : e.from.y, l = Math.min(r, a), u = Math.max(r, a), d = Math.min(i, c), p = Math.max(i, c);
		if (u - l > .1) for (let t of s) {
			let n = t.fixedKey / 10;
			if (n <= l + .05 || n >= u - .05 || (e.style !== t.style || e.emphasized !== t.emphasized) && !Au(e.style, e.emphasized, t.style, t.emphasized, !0)) continue;
			let o = 1 - Math.sqrt((n - a) / (r - a)), s = i + o * o * (c - i);
			s <= t.lo + Su || s >= t.hi - Su || f(t, s);
		}
		if (p - d > .1) for (let t of o) {
			let n = t.fixedKey / 10;
			if (n <= d + .05 || n >= p - .05 || (e.style !== t.style || e.emphasized !== t.emphasized) && !Au(e.style, e.emphasized, t.style, t.emphasized, !1)) continue;
			let o = Math.sqrt((n - i) / (c - i)), s = a + (1 - o) * (1 - o) * (r - a);
			s <= t.lo + Su || s >= t.hi - Su || f(t, s);
		}
	}
	let m = (e, t) => e.style === "solid" && e.cuts?.some((e) => {
		let n = Math.abs(e - t) - 12;
		return n > xu && n < Eu;
	});
	for (let e = !0; e;) {
		e = !1;
		for (let t of p) {
			let [n, r, i, a] = t;
			m(n, r) && !m(i, a) && (n.cuts?.splice(n.cuts.indexOf(r), 1), f(i, a), t.splice(0, 4, i, a, n, r), e = !0);
		}
	}
	let h = /* @__PURE__ */ new Map();
	for (let e of [...o, ...s]) {
		if (!e.cuts) continue;
		let t = ku(e.emphasized, e.style, e.axis, e.fixedKey);
		h.set(t, [...h.get(t) ?? [], ...e.cuts]);
	}
	return h;
}
function Ju(e, t, n) {
	let r = e.segs[t], i = t === 0 ? e.markerStart ? Cu : wu : e.segs[t - 1]?.via ? Tu : wu, a = t === e.segs.length - 1 ? e.markerEnd ? Cu : wu : e.segs[t + 1]?.via ? Tu : wu, o = Math.abs(r.p1.y - r.p0.y) <= .05, s = `${o ? "h" : "v"}:${Math.round((o ? r.p0.y : r.p0.x) * 10)}`, c = o ? Math.min(r.p0.x, r.p1.x) : Math.min(r.p0.y, r.p1.y), l = o ? Math.max(r.p0.x, r.p1.x) : Math.max(r.p0.y, r.p1.y), u = n.get(s)?.filter(([e, t]) => t > c + .5 && e < l - .5);
	return [
		i,
		a,
		u && u.length > 0 ? u : void 0
	];
}
function Yu(e, t, n, r, i) {
	let a = e.segs[0];
	if (!a) return "";
	let o = [`M ${Vu(a.p0)}`];
	for (let a = 0; a < e.segs.length; a++) {
		let s = e.segs[a];
		if (s.via) {
			o.push(`Q ${Vu(s.via)} ${Vu(s.p1)}`);
			continue;
		}
		let [c, l, u] = Ju(e, a, i);
		o.push(...Mu(s.p0, s.p1, t, n, c, l, r, u));
	}
	return o.join(" ");
}
var Xu = (e) => e.flowColor ? Kc(e.flowColor) : Gc.accent;
function Zu(e, t, n, r) {
	let i = Xu(e.edge), a = t.split(" "), o = 0, s = 0, c = 0, l = 0, u = n.markerStart, d = "", f = 0, p = (t) => {
		d &&= (r.push(Lu(d, i, !0, t ? n.markerEnd : void 0, f ? void 0 : u, e.edge.id, Wl(f % 10) || void 0)), "");
	}, m = (e, t, n) => {
		d ||= (f = n, `M ${e}`), d += ` ${t}`;
	}, h = () => Number(a[o++]);
	for (; o < a.length;) {
		let t = a[o++], n = h(), r = h();
		if (t === "M") o > 3 && (p(), u = void 0, l = 0);
		else if (t === "Q") {
			let t = n, i = r;
			n = h(), r = h();
			let a = Hu({
				x: s,
				y: c
			}, {
				x: t,
				y: i
			}, {
				x: n,
				y: r
			});
			e.corners.some((e) => Hu(e.from, e.via, e.to) === a) ? m(`${s} ${c}`, `Q ${t} ${i} ${n} ${r}`, l) : p(), l += (Math.abs(n - s) + Math.abs(r - c)) * .81161262;
		} else {
			let t = r === c, i = t ? c : s, a = Math.round(i * 10), o = t ? s : c, u = t ? n : r, d = u < o ? -1 : 1, f = Math.min(o, u), h = Math.max(o, u), g = (e) => t ? `${e} ${i}` : `${i} ${e}`, _ = !1;
			for (let n of e.straights.filter((e) => e.axis === (t ? "h" : "v") && e.fixedKey === a).sort((e, t) => (e.lo - t.lo) * d)) {
				let e = Math.max(f, Wl(n.lo)), t = Math.min(h, Wl(n.hi));
				if (t - e <= .05) continue;
				_ = !0;
				let r = d < 0 ? t : e, i = d < 0 ? e : t, a = Math.abs(r - o);
				a > .05 && p(), m(g(r), `L ${g(i)}`, l + a), Math.abs(u - i) > .05 && p();
			}
			_ || p(), l += h - f;
		}
		s = n, c = r;
	}
	p(!0);
}
function Qu(e, t) {
	let n = [];
	for (let { axis: e, fixedKey: r, lo: i, hi: a } of t) {
		let t = r / 10, o = e === "h" ? {
			x: Wl(i),
			y: t
		} : {
			x: t,
			y: Wl(i)
		}, s = e === "h" ? {
			x: Wl(a),
			y: t
		} : {
			x: t,
			y: Wl(a)
		}, c = e === "h" ? [1, 0] : [0, 1];
		n.push({
			p0: o,
			p1: s,
			k0: Bu(o),
			k1: Bu(s),
			out0: c,
			in1: c
		});
	}
	let r = /* @__PURE__ */ new Set();
	for (let t of e) for (let e of t.corners) {
		let t = Hu(e.from, e.via, e.to);
		if (r.has(t)) continue;
		r.add(t);
		let i = [Math.sign(e.via.x - e.from.x), Math.sign(e.via.y - e.from.y)], a = [Math.sign(e.to.x - e.via.x), Math.sign(e.to.y - e.via.y)];
		n.push({
			p0: e.from,
			via: e.via,
			p1: e.to,
			k0: Bu(e.from),
			k1: Bu(e.to),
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
			out0: zu(r.in1),
			in1: zu(r.out0)
		};
	}, s = (e, t, r, a) => {
		let s = i.get(t);
		if (s?.length !== 2) return;
		let c = s[0] === e ? s[1] : s[0];
		if (c === e || a?.[c]) return;
		let l = n[c].k0 === t;
		return Ru(r, o(c, l).out0) ? {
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
		s(e, t.k0, zu(t.out0)) ? s(e, t.k1, t.in1) || u(e, !1) : u(e, !0);
	}
	for (let e = 0; e < n.length; e++) c[e] || u(e, !0);
	let d = /* @__PURE__ */ new Set(), f = [], p = /* @__PURE__ */ new Map(), m = (e, t, n) => {
		let r = p.get(e);
		r || (r = [], p.set(e, r)), r.push([Math.min(t, n), Math.max(t, n)]);
	};
	for (let e of n) if (e.via) for (let [t, n] of [[e.p0, e.out0], [e.p1, e.in1]]) {
		let e = n[1] === 0, r = `${e ? "h" : "v"}:${Math.round((e ? t.y : t.x) * 10)}`, i = e ? t.x : t.y;
		m(r, i - Tu, i + Tu);
	}
	for (let t of e) for (let e of t.arrows) {
		let t = `${e.tipKey}|${e.dir[0]},${e.dir[1]}`;
		if (d.has(t)) continue;
		d.add(t);
		let n = l.find((t) => !t.markerEnd && t.endKey === e.tipKey && Ru(t.endInDir, e.dir));
		if (n) {
			n.markerEnd = yu;
			continue;
		}
		let r = l.find((t) => !t.markerStart && t.startKey === e.tipKey && Ru(t.startOutDir, zu(e.dir)));
		if (r) {
			r.markerStart = yu;
			continue;
		}
		let i = e.dir[1] === 0, a = `${i ? "h" : "v"}:${Math.round((i ? e.tip.y : e.tip.x) * 10)}`, o = i ? e.tip.x : e.tip.y;
		m(a, o - (i ? e.dir[0] : e.dir[1]) * Cu, o), f.push(e);
	}
	return {
		chains: l,
		stubs: f,
		protectedByLine: p
	};
}
function $u({ chains: e, protectedByLine: t }) {
	let n = [];
	for (let r of e) r.segs.forEach((e, i) => {
		if (e.via) return;
		let a = Nu(e.p0, e.p1, ...Ju(r, i, t));
		a && n.push(a);
	});
	return n;
}
function ed(e, { chains: t, stubs: n, protectedByLine: r }, i, a) {
	let { style: o, color: s } = e[0].edge, c = o === "dashed", l = c ? e.filter((e) => e.edge.active) : [], u = Kc(s), d = s !== Gc.edge, f = [];
	for (let e of n) {
		let t = `M ${Vu({
			x: e.tip.x - e.dir[0] * .1,
			y: e.tip.y - e.dir[1] * .1
		})} L ${Vu(e.tip)}`;
		f.push(Lu(t, u, !1, yu));
		for (let n of l) n.arrows.some((t) => t.tipKey === e.tipKey && Ru(t.dir, e.dir)) && a.push(Lu(t, Xu(n.edge), !1, yu, void 0, n.edge.id));
	}
	let p = t.map((e) => {
		let t = Yu(e, o, d, i, r);
		for (let n of l) Zu(n, t, e, a);
		return Lu(t, u, c, e.markerEnd, e.markerStart);
	});
	return _u("g", {
		class: "dav-edge dav-edge-trunk",
		"data-ids": e.map((e) => e.edge.id).join(",")
	}, ...p, ...f);
}
function td(e, t) {
	return e.style !== t.style || e.color !== t.color || e.from === t.from && e.to === t.to || e.from === t.to && e.to === t.from || e.direction === "bidirectional" || t.direction === "bidirectional" ? !1 : e.from === t.from || e.to === t.to;
}
function nd(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	e.forEach((e, r) => {
		let i = Uu(r, e);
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
					r.edgeIdx !== t.edgeIdx && td(e[r.edgeIdx], e[t.edgeIdx]) && a(r.edgeIdx, t.edgeIdx);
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
		let n = Gu(e, t);
		if (s.set(e, n), t.length < 2) l.set(e, Fu(t[0].edge));
		else {
			let r = Qu(t, n);
			c.set(e, r), l.set(e, $u(r));
		}
	}
	let u = /* @__PURE__ */ new Set();
	for (let t of e) u.add(Ku(t.style, t.from, t.to)), t.direction === "bidirectional" && u.add(Ku(t.style, t.to, t.from));
	let d = qu(o, s, l, u), f = /* @__PURE__ */ new Set(), p = [], m = [], h = (e, t) => {
		e.active && m.push(Lu(t ?? Hl(e.path), Xu(e), e.style === "dashed", yu, Ou(e), e.id));
	};
	return e.forEach((e, t) => {
		let r = i(t), a = n.has(t) ? o.get(r) : void 0;
		if (!a || a.length < 2) {
			let t = a ? Iu(e, d) : Hl(e.path);
			p.push(_u("g", {
				class: "dav-edge",
				"data-id": e.id
			}, Lu(t, Kc(e.color), e.style === "dashed", yu, Ou(e)))), h(e, e.style === "dashed" ? t : void 0);
		} else f.has(r) || (f.add(r), p.push(ed(a, c.get(r), d, m))), e.style !== "dashed" && h(e);
	}), {
		edges: p,
		flows: m
	};
}
function rd(e) {
	let t = new Map(e.map((e) => [e.id, e])), n = [];
	for (let r of nd(e).edges) {
		let e = String(r.attrs["data-ids"] ?? r.attrs["data-id"] ?? "").split(","), i = t.get(e[0]);
		if (!i || !("points" in i.path)) continue;
		let a = [];
		for (let e of r.children) {
			if (typeof e == "string" || e.attrs.class !== "dav-rail") continue;
			let t = String(e.attrs.d).split(" "), n = (e) => Number(t[e]), r;
			for (let e = 0; e < t.length;) {
				let i = t[e];
				if (i === "M") r = {
					x: n(e + 1),
					y: n(e + 2)
				}, e += 3;
				else if (i === "L") {
					let t = {
						x: n(e + 1),
						y: n(e + 2)
					};
					r && a.push({
						from: r,
						to: t
					}), r = t, e += 3;
				} else if (i === "Q") {
					let t = {
						x: n(e + 1),
						y: n(e + 2)
					}, i = {
						x: n(e + 3),
						y: n(e + 4)
					};
					r && a.push({
						from: r,
						via: t,
						to: i
					}), r = i, e += 5;
				} else break;
			}
		}
		n.push({
			ids: e,
			style: i.style,
			color: i.color,
			pieces: a
		});
	}
	return n;
}
// src/scene/readings.ts
var id = .05, ad = 1, od = 24;
function sd(e) {
	let t = [];
	for (let n = 1; n < e.points.length; n++) {
		let r = e.points[n - 1], i = e.points[n];
		Math.abs(r.y - i.y) < id && Math.abs(r.x - i.x) >= id ? t.push({
			axis: "h",
			at: r.y,
			lo: Math.min(r.x, i.x),
			hi: Math.max(r.x, i.x),
			sign: i.x > r.x ? 1 : -1,
			rail: e
		}) : Math.abs(r.x - i.x) < id && Math.abs(r.y - i.y) >= id && t.push({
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
var cd = (e, t) => e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to;
function ld(e, t) {
	return t === e.sign ? {
		from: e.rail.from,
		to: e.rail.to
	} : e.rail.bothWays ? {
		from: e.rail.to,
		to: e.rail.from
	} : void 0;
}
function ud(e) {
	return [...new Set(dd(e).map(({ says: e }) => e))].sort();
}
function dd(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) t.add(`${n.style}|${n.from}>${n.to}`), n.bothWays && t.add(`${n.style}|${n.to}>${n.from}`);
	let n = /* @__PURE__ */ new Map();
	for (let t of e) for (let e of sd(t)) {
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
			n && t.lo <= n.end + id ? (n.end = Math.max(n.end, t.hi), o.set(t, n.line)) : (s.set(t.rail.style, {
				end: t.hi,
				line: e
			}), o.set(t, e));
		}
		let c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
		for (let [e, t] of i.entries()) {
			let n = l.get(t.rail.style);
			n && (t.lo < n.end - ad || t.lo <= n.end + id && n.atEnd.some((e) => cd(e.rail, t.rail))) ? (c.set(t, n.stretch), t.hi > n.end + id ? (n.end = t.hi, n.atEnd = [t]) : t.hi >= n.end - id && n.atEnd.push(t)) : (l.set(t.rail.style, {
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
				let l = Math.min(r.hi, n.hi) - n.lo > ad;
				if (r.rail.style !== n.rail.style) {
					l && a(`${r.rail.id} and ${n.rail.id}, of two styles, lie on line ${e}`, r, n);
					continue;
				}
				if (o.get(r) !== o.get(n) || cd(r.rail, n.rail) && !l) continue;
				let u = !1;
				for (let i of [1, -1]) for (let [o, s] of [[r, n], [n, r]]) {
					let n = ld(o, i), c = ld(s, i);
					if (!n || !c) continue;
					u = !0;
					let l = i === 1 ? o.lo : o.hi;
					((i === 1 ? s.hi : s.lo) - l) * i <= ad || n.from === c.to || t.has(`${r.rail.style}|${n.from}>${c.to}`) || a(`${n.from} --> ${c.to} is not written: ${o.rail.id} comes onto line ${e} and ${s.rail.id} leaves it further on`, o, s);
				}
				if (!u && l && a(`${r.rail.id} and ${n.rail.id}, heading against each other, lie on line ${e}`, r, n), c.get(r) === c.get(n)) for (let i of [1, -1]) for (let [o, s] of [[r, n], [n, r]]) {
					let n = ld(o, i), c = ld(s, -i);
					if (!n || !c) continue;
					let l = i === 1 ? o.lo : o.hi;
					((i === 1 ? s.lo : s.hi) - l) * i <= ad || n.from === c.to || t.has(`${r.rail.style}|${n.from}>${c.to}`) || a(`${n.from} --> ${c.to} is not written: ${o.rail.id} comes onto line ${e} and ${s.rail.id}, coming the other way, turns off it further on`, o, s);
				}
			}
		}
	}
	return r.push(...Td(e, t)), r.push(...Cd(e, t)), r.push(...wd(e, t)), r.push(...Sd(e, t)), r;
}
var fd = .2, pd = 1.5, md = 3;
function hd({ from: e, via: t, to: n }) {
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
function gd(e, t) {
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
	return l >= t.lo - fd && l <= t.hi + fd ? l : null;
}
function _d(e) {
	let t = e.flatMap((e) => e.pieces.map((t) => ({
		i: 0,
		line: e,
		p: t,
		s: hd(t)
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
			for (let r of a(t, e.lo - fd, e.hi + fd)) {
				let t = r.s;
				if (e.at < t.lo - fd || e.at > t.hi + fd) continue;
				let i = Math.min(t.at - e.lo, e.hi - t.at) <= pd, a = Math.min(e.at - t.lo, t.hi - e.at) <= pd;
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
				let t = e.s, n = gd(r.p, t);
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
function vd(e, t) {
	let n, r = md;
	for (let i of sd(e)) {
		let [e, a] = i.axis === "h" ? [t.x, t.y] : [t.y, t.x], o = Math.hypot(Math.max(i.lo - e, 0, e - i.hi), a - i.at);
		o <= r && (r = o, n = {
			axis: i.axis,
			at: i.at
		});
	}
	return n;
}
var yd = (e) => e.bothWays ? [e, {
	...e,
	from: e.to,
	to: e.from,
	points: [...e.points].reverse()
}] : [e];
function bd(e, t, n) {
	let r = [], i = [], a = t.axis === "h" ? n.x : n.y, o = !1;
	for (let n of sd(e)) {
		if (o || n.axis !== t.axis || Math.abs(n.at - t.at) >= id) {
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
var xd = (e, t) => sd(e).some((e) => t.some((t) => e.axis === t.axis && e.sign === t.sign && Math.abs(e.at - t.at) < id && Math.min(e.hi, t.hi) - Math.max(e.lo, t.lo) > ad));
function Sd(e, t) {
	let n = e.map((e) => ({
		id: e.id,
		from: e.from,
		to: e.to,
		style: e.style,
		direction: e.bothWays ? "bidirectional" : "forward",
		color: Gc.edge,
		path: { points: [...e.points] },
		active: !1
	})), r = new Map(e.map((e) => [e.id, e])), i = (t) => e.filter((e) => e !== t && e.style === t.style).flatMap(yd), a = [];
	for (let { at: e, a: o, b: s } of _d(rd(n))) {
		let n = (t) => t.ids.flatMap((t) => {
			let n = r.get(t), a = n && vd(n, e);
			if (!n || !a) return [];
			let o = i(n), s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set();
			for (let t of yd(n).map((t) => bd(t, a, e))) {
				s.add(t.from), c.add(t.to);
				for (let e of o) xd(e, t.before) && s.add(e.from), xd(e, t.after) && c.add(e.to);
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
function Cd(e, t) {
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
	for (let e of n.values()) for (let [n, i] of e.entries()) for (let a of e.slice(n + 1)) if (!(Math.abs(i.corner.x - a.corner.x) > ad || Math.abs(i.corner.y - a.corner.y) > ad)) for (let e of ["h", "v"]) {
		let n = (t) => e === "h" ? t.x : t.y, o = (t) => e === "h" ? t.y : t.x;
		if (Math.abs(o(i.tip) - o(i.corner)) > id || Math.abs(o(a.tip) - o(a.corner)) > id) continue;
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
function wd(e, t) {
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
		if (e === n || Math.abs(i.corner.x - a.corner.x) > ad || Math.abs(i.corner.y - a.corner.y) > ad) continue;
		let o = Math.abs(i.tail.y - i.corner.y) < id;
		if (o !== Math.abs(a.tail.y - a.corner.y) < id) continue;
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
function Td(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.to) ?? [];
		e.push(t), n.set(t.to, e);
	}
	let r = [];
	for (let i of e) for (let e of n.get(i.from) ?? []) if (e !== i && e.style === i.style && e.from !== i.to && !t.has(`${e.style}|${e.from}>${i.to}`)) for (let t of sd(e)) for (let n of sd(i)) {
		if (t.axis !== n.axis || Math.abs(t.at - n.at) > id || t.sign !== n.sign) continue;
		let a = t.sign === 1 ? n.lo - t.hi : t.lo - n.hi;
		if (a < -.05 || a > od) continue;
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
var Ed = 8, Dd = 12, Od = 5, kd = 4.1, Ad = 1.5, jd = 1.4, Md = 8.5, Nd = 10, Pd = 2.5, Fd = 1.25, Id = (e) => ({
	x: e.station.x + e.station.width / 2,
	y: e.station.y + e.station.height / 2
});
function Ld(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		!e || n[0] - e[0] >= Nd ? t.push(n) : n[1] && !e[1] ? t[t.length - 1] = n : n[1] && e[1] && n[0] !== e[0] && t.push(n);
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
function Rd(e, t, n, r) {
	let i = [], a = [];
	e.forEach((e, t) => {
		if (e.groupBorder) {
			let t = e.groupBorder;
			i.push([t.x, !0], [t.x + t.width, !0], [t.x + t.width / 2, !1]), a.push([t.y, !0], [t.y + t.height, !0], [t.y + t.height / 2, !1]);
			return;
		}
		let n = Id(e);
		for (let e of r[t]?.xs ?? [n.x]) i.push([e, !0]);
		for (let e of r[t]?.ys ?? [n.y]) a.push([e, !0]);
		i.push([e.area.x - Ed, !1], [e.area.x + e.area.width + Ed, !1]), e.labelArea && i.push([e.labelArea.x - Ed, !1], [e.labelArea.x + e.labelArea.width + Ed, !1]), a.push([e.badge.y, !1], [e.area.y - Ed, !1], [e.area.y + e.area.height + Ed, !1]);
	});
	for (let e of t) for (let t of [-12, Dd]) i.push([e.rect.x + t, !1], [e.rect.x + e.rect.width + t, !1]), a.push([e.rect.y + t, !1], [e.rect.y + e.rect.height + t, !1]);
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
		xs: Ld(i),
		ys: Ld(a)
	};
}
function zd(e, t, n) {
	let r = e.map((e) => {
		if (e.groupBorder) return {
			xs: /* @__PURE__ */ new Set(),
			ys: /* @__PURE__ */ new Set()
		};
		let t = Id(e), r = /* @__PURE__ */ new Set([t.x]), i = n.filter((t) => t.y + t.height + 4 <= e.station.y && e.station.y - (t.y + t.height) <= 120);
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
		let a = Id(t), o = Id(i);
		a.y !== o.y && Math.abs(a.y - o.y) <= 12 && (r[n.from]?.ys.add(o.y), r[n.to]?.ys.add(a.y)), a.x !== o.x && Math.abs(a.x - o.x) <= 12 && (r[n.from]?.xs.add(o.x), r[n.to]?.xs.add(a.x));
	}
	return r;
}
function Bd(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function Vd(e, t, n, r) {
	e.block[t] === -1 ? (e.block[t] = n, e.door[t] = +!!r) : e.block[t] !== n && (e.block[t] = -2);
}
var Hd = 3.5;
function Ud(e) {
	return {
		x: e.x,
		y: e.y,
		width: e.width,
		height: e.height + Hd
	};
}
function Wd(e, t, n, r, i) {
	let { xs: a, ys: o, W: s, H: c } = e, l = t.x + t.width, u = t.y + t.height, d = Math.max(0, Bd(a, t.x) - 1);
	for (let f = Math.max(0, Bd(o, t.y) - 1); f < c; f++) {
		let p = o[f];
		if (p >= u) break;
		let m = p > t.y && !(i?.ys.has(p) ?? !1), h = m && (r?.ys.has(p) ?? !1), g = f < c - 1 && o[f + 1] > t.y;
		for (let o = d; o < s; o++) {
			let c = a[o];
			if (c >= l) break;
			let u = f * s + o;
			m && o < s - 1 && a[o + 1] > t.x && Vd(e.level, u, n, h), g && c > t.x && !(i?.xs.has(c) ?? !1) && Vd(e.upright, u, n, r?.xs.has(c) ?? !1);
		}
	}
}
function Gd(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e, o = t.map((e, t) => t).sort((e, n) => (t[e]?.depth ?? 0) - (t[n]?.depth ?? 0));
	for (let s of o) {
		let o = t[s].rect, c = o.x + o.width, l = o.y + o.height, u = Math.max(0, Bd(n, o.x) - 1);
		for (; u < i - 1 && (n[u] + n[u + 1]) / 2 <= o.x;) u++;
		let d = u;
		for (; d < i - 1 && (n[d] + n[d + 1]) / 2 < c;) d++;
		let f = Bd(n, o.x), p = f;
		for (; p < i && n[p] < c;) p++;
		for (let t = Math.max(0, Bd(r, o.y) - 1); t < a; t++) {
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
function Kd(e, t) {
	let { xs: n, ys: r, W: i, H: a } = e;
	for (let { badge: o, groupBorder: s } of t) {
		if (s) continue;
		let t = o.x + o.width, c = o.y + o.height, l = Math.max(0, Bd(n, o.x) - 1);
		for (let s = Bd(r, o.y); s < a && !(r[s] >= c); s++) for (let r = l; r < i - 1 && !(n[r] >= t); r++) n[r + 1] > o.x && n[r] < t && (e.level.badge[s * i + r] = 1);
	}
}
function qd(e, t) {
	let { xs: n, ys: r, W: i } = e, a = (e, t, n, r, a, o, s, c) => {
		let l = Math.max(0, Bd(n, o) - 1), u = t.length, d = n.length - 1;
		for (let f = 0; f < 2; f++) {
			let p = f === 0 ? r : a;
			for (let r = Math.max(0, Bd(t, p - Od - 1)); r < u; r++) {
				let a = t[r];
				if (a >= p + Od) break;
				if (!(Math.abs(a - p) >= Od)) for (let t = l; t < d && !(n[t] >= s); t++) n[t + 1] > o && (e[c ? r * i + t : t * i + r] = 1);
			}
		}
	};
	for (let { rect: i } of t) {
		let t = i.x + i.width, o = i.y + i.height;
		a(e.level.border, r, n, i.y, o, i.x, t, !0), a(e.upright.border, n, r, i.x, t, i.y, o, !1);
	}
}
function Jd(e, t, n, r) {
	let { xs: i, ys: a, W: o } = e;
	for (let t of [e.level, e.upright]) t.room0.fill(30), t.room1.fill(30), t.firm0.fill(30), t.firm1.fill(30);
	let s = (t, n, r, s, c, l, u, d, f = !1) => {
		let p = t ? e.level : e.upright, m = t ? a : i, h = t ? i : a, g = Math.max(0, Bd(h, c + 1) - 1), _ = (e, n) => t ? e * o + n : n * o + e;
		if (!Number.isNaN(u)) {
			let e = n ? p.firm1 : p.room1, t = r - u - 30;
			for (let n = Bd(m, t) - 1; n < m.length; n++) {
				if (n < 0) continue;
				let t = m[n];
				if (f ? t >= r : t > r) break;
				for (let i = g; i + 1 < h.length && h[i] + 1 < l; i++) {
					if (h[i + 1] - 1 <= c) continue;
					let a = _(n, i);
					e[a] = Math.min(e[a], r - u - t);
				}
			}
		}
		if (!Number.isNaN(d)) {
			let e = n ? p.firm0 : p.room0, t = s + d + 30;
			for (let n = Math.max(0, Bd(m, s) - +!f); n < m.length; n++) {
				let r = m[n];
				if (r > t) break;
				if (!(r < s)) for (let t = g; t + 1 < h.length && h[t] + 1 < l; t++) {
					if (h[t + 1] - 1 <= c) continue;
					let i = _(n, t);
					e[i] = Math.min(e[i], r - s - d);
				}
			}
		}
	}, c = (e, t, n, r = n) => {
		s(!0, t, e.y, e.y + e.height, e.x, e.x + e.width, n, r), s(!1, t, e.x, e.x + e.width, e.y, e.y + e.height, n, n);
	};
	for (let e of t) {
		if (e.groupBorder) continue;
		c(e.area, !1, Ad, Hd), c(e.station, !0, 2), e.labelArea && (c(e.labelArea, !1, Ad, Hd), c(e.labelArea, !0, 2, Hd));
		let { area: t } = e;
		s(!0, !0, t.y, t.y + t.height, t.x, t.x + t.width, NaN, Hd);
	}
	for (let e of r) c(e, !1, 2), c(e, !0, 2);
	for (let { rect: e } of n) for (let t of [!1, !0]) {
		let n = t ? 2 : 5;
		for (let r of [e.y, e.y + e.height]) s(!0, t, r, r, e.x, e.x + e.width, n, n, !0);
		for (let r of [e.x, e.x + e.width]) s(!1, t, r, r, e.y, e.y + e.height, n, n, !0);
	}
}
var Yd = .5, Xd = 1.5;
function Zd(e, t) {
	let { xs: n, ys: r, W: i } = e, a = t.flatMap((e) => e.mountedAxis && !e.groupBorder ? [{
		axis: e.mountedAxis,
		c: Id(e)
	}] : []), o = (t, o, s, c) => {
		if (a.some(({ axis: e, c: n }) => e === "x" === t && Math.abs((t ? n.x : n.y) - o) <= Xd && (t ? n.y : n.x) > s && (t ? n.y : n.x) < c)) return;
		let l = t ? n : r, u = t ? r : n, d = (t ? e.upright : e.level).block, f = Math.max(0, Bd(u, s) - 1);
		for (let e = Bd(l, o - Yd); e < l.length && !(l[e] >= o + Yd); e++) for (let n = f; n + 1 < u.length && !(u[n] >= c); n++) u[n + 1] > s && (d[t ? n * i + e : e * i + n] = -2);
	};
	for (let { groupBorder: e } of t) {
		if (!e) continue;
		let t = e.x + e.width, n = e.y + e.height;
		o(!0, e.x, e.y, n), o(!0, t, e.y, n), o(!1, e.y, e.x, t), o(!1, n, e.x, t);
	}
}
var Qd = (e) => ({
	block: new Int32Array(e).fill(-1),
	door: new Uint8Array(e),
	zone: new Int16Array(e).fill(-1),
	use: new Uint8Array(e),
	nearUse: new Uint16Array(e),
	routes: Array(e),
	badge: new Uint8Array(e),
	border: new Uint8Array(e),
	room0: new Float32Array(e),
	room1: new Float32Array(e),
	firm0: new Float32Array(e),
	firm1: new Float32Array(e),
	plainBase: new Float64Array(e),
	fullBase: new Float64Array(e),
	unrelCrowd: new Float64Array(e),
	unrelCrowdDirty: new Uint8Array(e)
}), $d = { current: void 0 }, ef = -1, tf = 0, nf, rf = [], af = [], of = [];
function sf(e, t) {
	for (let n of t) e[n] = void 0;
	t.length = 0;
}
function cf(e, t, n, r) {
	let i = e.block.subarray(0, t), a = e.door.subarray(0, t), o = e.zone.subarray(0, t), s = e.use.subarray(0, t), c = e.nearUse.subarray(0, t), l = e.badge.subarray(0, t), u = e.border.subarray(0, t), d = e.unrelCrowdDirty.subarray(0, t);
	return n && (i.fill(-1), a.fill(0), o.fill(-1), s.fill(0), c.fill(0), l.fill(0), u.fill(0), d.fill(0), sf(e.routes, r)), {
		block: i,
		door: a,
		zone: o,
		use: s,
		nearUse: c,
		routes: e.routes,
		badge: l,
		border: u,
		room0: e.room0.subarray(0, t),
		room1: e.room1.subarray(0, t),
		firm0: e.firm0.subarray(0, t),
		firm1: e.firm1.subarray(0, t),
		plainBase: e.plainBase.subarray(0, t),
		fullBase: e.fullBase.subarray(0, t),
		unrelCrowd: e.unrelCrowd.subarray(0, t),
		unrelCrowdDirty: d
	};
}
function lf(e) {
	return {
		level: Qd(e),
		upright: Qd(e),
		vertexUse: new Uint8Array(e),
		vertexDirs: new Uint8Array(e),
		vertexStraightH: new Uint8Array(e),
		vertexStraightV: new Uint8Array(e),
		pToX: new Uint16Array(e),
		pToY: new Uint16Array(e),
		vertexRoutes: Array(e)
	};
}
function uf(e, t) {
	if (!t) return lf(e);
	let n = $d.current, r = !0;
	if (!n || e > n.cap) {
		let t = Math.max(e, n ? n.cap * 2 : 32768);
		n = {
			cap: t,
			...lf(t)
		}, $d.current = n, ef = -1, tf = 0, rf.length = af.length = of.length = 0, r = !1;
	}
	let i = n.vertexUse.subarray(0, e), a = n.vertexDirs.subarray(0, e), o = n.vertexStraightH.subarray(0, e), s = n.vertexStraightV.subarray(0, e);
	return r && (i.fill(0), a.fill(0), o.fill(0), s.fill(0), sf(n.vertexRoutes, of)), {
		level: cf(n.level, e, r, rf),
		upright: cf(n.upright, e, r, af),
		vertexUse: i,
		vertexDirs: a,
		vertexStraightH: o,
		vertexStraightV: s,
		pToX: n.pToX.subarray(0, e),
		pToY: n.pToY.subarray(0, e),
		vertexRoutes: n.vertexRoutes
	};
}
function df(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n + 1 < e.length; n++) e[n + 1] - e[n] < 10 && (t[n] = 1);
	return t;
}
function ff(e, t, n, r, i = !1) {
	let a = zd(e, r, n), { xs: o, ys: s } = Rd(e, t, n, a), c = o.length * s.length, l = df(s), u = df(o), d = uf(c, i), { pToX: f, pToY: p } = d, m = o.length, h = s.length;
	if (!i || ef !== m || tf < c) {
		for (let e = 0; e < h; e++) {
			let t = e * m;
			for (let n = 0; n < m; n++) f[t + n] = n, p[t + n] = e;
		}
		i && (ef = m, tf = c);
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
	i && (nf = g);
	let _ = {
		xs: /* @__PURE__ */ new Set(),
		ys: /* @__PURE__ */ new Set()
	};
	e.forEach((e, t) => {
		e.groupBorder || (_.xs.add(e.station.x + e.station.width / 2), _.ys.add(e.station.y + e.station.height / 2), Wd(g, Ud(e.area), t, g.ports[t]), e.labelArea && Wd(g, Ud(e.labelArea), t, g.ports[t]));
	});
	for (let e of n) Wd(g, e, -2), Wd(g, {
		x: e.x - 4,
		y: e.y - 4,
		width: e.width + 8,
		height: e.height + 8
	}, -2, void 0, _);
	Zd(g, e), Gd(g, t), Kd(g, e), qd(g, t), Jd(g, e, t, n);
	let { W: v, H: y } = g, b = g.level.badge, x = g.level.border, S = g.level.plainBase, C = g.level.fullBase;
	for (let e = 0; e < y; e++) {
		let t = e * v;
		for (let e = 0; e < v - 1; e++) {
			let n = t + e, r = o[e + 1] - o[e], i = b[n] === 1 ? r * Fd : r;
			S[n] = i, C[n] = x[n] === 1 ? i * Pd : i;
		}
	}
	let w = g.upright.border, T = g.upright.plainBase, E = g.upright.fullBase;
	for (let e = 0; e < y - 1; e++) {
		let t = s[e + 1] - s[e], n = e * v;
		for (let e = 0; e < v; e++) {
			let r = n + e;
			T[r] = t, E[r] = w[r] === 1 ? t * Pd : t;
		}
	}
	return g;
}
var pf = (e, t, n) => t - e === 1 ? 0 : t - e === n ? 1 : t - e === -1 ? 2 : 3, mf = (e, t, n) => e << 4 | t << 2 | n, hf = (e, t) => e === t || e === (t + 2 & 3) ? 0 : e === (t + 3 & 3) ? -1 : 1;
function gf(e, t, n, r, i) {
	let a = n + 2 & 3, o = (t >> 2 & 3) + 2 & 3, s = t & 3;
	if (r === o || r === s) return !1;
	if (a !== o && a !== s) return s === (o + 2 & 3) && r === (a + 2 & 3);
	let c = t >> 4, l = hf(r, n) - hf(o === a ? s : o, n), u = n;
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
		if (a !== s) return Math.sign(hf(a, u) - hf(s, u)) !== Math.sign(l);
		u = i;
	}
	return !1;
}
function _f(e, t, n, r) {
	return t !== (e + 2 & 3) && r !== (n + 2 & 3) && !(e === n && t === r || e === r && t === n);
}
function vf(e, t, n, r, i, a, o) {
	let s = r;
	return gf(e, t, a, o, () => (s--, s >= 1 ? n[s] * 4 + pf(n[s - 1], n[s], i) : -1));
}
function yf(e, t, n) {
	n > 0 ? e.nearUse[t] = e.nearUse[t] + 1 : e.nearUse[t] > 0 && (e.nearUse[t] = e.nearUse[t] - 1), e.unrelCrowdDirty[t] = 1;
}
function bf(e, t, n, r, i) {
	i > 0 ? e.use[t] = Math.min(255, e.use[t] + 1) : e.use[t] > 0 && (e.use[t] = e.use[t] - 1), yf(e, t, i);
	let a = n ? r.pToY[t] : r.pToX[t], o = n ? r.W : 1, s = n ? r.nearRow : r.nearCol;
	a > 0 && s[a - 1] === 1 && yf(e, t - o, i), s[a] === 1 && yf(e, t + o, i);
}
function xf(e, t, n = -1) {
	let { W: r, vertexUse: i, vertexDirs: a, vertexStraightH: o, vertexStraightV: s, vertexRoutes: c } = e, l = e === nf, u = 0;
	for (let d = 0; d + 1 < t.length; d++) {
		let f = t[d], p = t[d + 1], m = Math.abs(f - p) === 1, h = m ? e.level : e.upright, g = Math.min(f, p);
		if (bf(h, g, m, e, 1), n >= 0) {
			let e = h.routes[g];
			e ? e.push(n) : (h.routes[g] = [n], l && (m ? rf : af).push(g));
			let t = pf(f, p, r);
			if (d > 0) {
				let e = mf(n, u, t), r = c[f];
				if (r ? r.push(e) : (c[f] = [e], l && of.push(f)), i[f] = Math.min(255, i[f] + 1), a[f] = a[f] | 1 << (u + 2 & 3) | 1 << t, u === t) {
					let e = u & 1 ? s : o;
					e[f] = Math.min(255, e[f] + 1);
				}
			}
			u = t;
		}
	}
}
function Sf(e, t, n) {
	let { vertexUse: r, vertexDirs: i, vertexStraightH: a, vertexStraightV: o, vertexRoutes: s } = e;
	for (let c = 0; c + 1 < t.length; c++) {
		let l = t[c], u = t[c + 1], d = Math.abs(l - u) === 1, f = d ? e.level : e.upright, p = Math.min(l, u), m = f.routes[p];
		if (m) {
			let e = m.indexOf(n);
			e !== -1 && m.splice(e, 1), m.length === 0 && (f.routes[p] = void 0);
		}
		if (bf(f, p, d, e, -1), c > 0) {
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
var Cf = 300, wf = 3, Tf = [
	0,
	0,
	0,
	0,
	0,
	80,
	150
], Ef = [
	0,
	0,
	0,
	0,
	0,
	80,
	420,
	800
], Df = 6, Of = (e) => 1 / (e + 1), kf = 480, Af = kf, jf = 4 * kf, Mf = kf, Nf = 8, Pf = kf / 2, Ff = 1, If = 2, Lf = 24, Rf = .5, zf = 30, Bf = 40, Vf = 55, Hf = 18, Uf = 180, Wf = 2, Gf = [
	1,
	0,
	-1,
	0
], Kf = [
	0,
	1,
	0,
	-1
], qf = 0, Jf = 1, Yf = 2, Xf = 3, Zf = /* @__PURE__ */ new Int8Array(16);
for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) Zf[t << 2 | e] = t === e || t === (e + 2 & 3) ? 0 : t === (e + 3 & 3) ? -1 : 1;
var Qf = 0, $f = 0, ep = 0, tp = /* @__PURE__ */ new Float64Array(), np = /* @__PURE__ */ new Int32Array(), rp = /* @__PURE__ */ new Uint8Array(), ip = /* @__PURE__ */ new Float32Array(), ap = /* @__PURE__ */ new Float32Array(), op = /* @__PURE__ */ new Float32Array(), sp = /* @__PURE__ */ new Float32Array(), cp = /* @__PURE__ */ new Uint8Array(), lp = 0, up = /* @__PURE__ */ new Float32Array(), dp = /* @__PURE__ */ new Uint32Array(), fp = /* @__PURE__ */ new Uint32Array(), pp = /* @__PURE__ */ new Uint32Array(), mp = /* @__PURE__ */ new Uint32Array(), hp = /* @__PURE__ */ new Uint32Array(), gp = /* @__PURE__ */ new Uint32Array(), _p = /* @__PURE__ */ new Uint32Array(), vp = /* @__PURE__ */ new Uint16Array(), yp = /* @__PURE__ */ new Uint32Array(), bp = /* @__PURE__ */ new Uint16Array(), xp = /* @__PURE__ */ new Float64Array(), Sp = /* @__PURE__ */ new Float64Array(), Cp = /* @__PURE__ */ new Uint32Array(), wp = /* @__PURE__ */ new Uint32Array(), Tp = /* @__PURE__ */ new Uint32Array(), Ep = /* @__PURE__ */ new Uint32Array(), Dp = /* @__PURE__ */ new Uint8Array(), Op = /* @__PURE__ */ new Uint8Array(), kp = /* @__PURE__ */ new Uint32Array(), Ap = /* @__PURE__ */ new Uint8Array(), jp = /* @__PURE__ */ new Float64Array(), Mp = /* @__PURE__ */ new Uint32Array(), Np = /* @__PURE__ */ new Float64Array(), Pp = 0, Fp = /* @__PURE__ */ new Float64Array(), Ip = 0, Lp = /* @__PURE__ */ new Uint8Array(), Rp = /* @__PURE__ */ new Float64Array(), zp = /* @__PURE__ */ new Uint32Array(), Bp = 0, Vp = /* @__PURE__ */ new Uint8Array(), Hp = /* @__PURE__ */ new Float64Array(), Up = /* @__PURE__ */ new Uint32Array(), Wp = /* @__PURE__ */ new Float64Array(32768);
Wp[0] = -1e400;
var Gp = /* @__PURE__ */ new Int32Array(32768), Kp = 0, qp = 0, Jp = 0, Yp = -1, Xp = 0, Zp = -1, Qp = .5, $p = 0, em = -1, tm = 0, nm = -1, rm = 0, im = -1, am = 0, om = -1;
function sm(e, t, n, r, i) {
	e > ep && (tp = new Float64Array(e), np = new Int32Array(e), rp = new Uint8Array(e), ip = new Float32Array(e), ap = new Float32Array(e), op = new Float32Array(e), sp = new Float32Array(e), cp = new Uint8Array(e), ep = e), t > lp && (up = new Float32Array(t * 2), dp = new Uint32Array(t * 2), fp = new Uint32Array(t), pp = new Uint32Array(t), mp = new Uint32Array(t), hp = new Uint32Array(t), gp = new Uint32Array(t), _p = new Uint32Array(t * 4), vp = new Uint16Array(t * 4), yp = new Uint32Array(t * 4), bp = new Uint16Array(t * 4), xp = new Float64Array(t), Sp = new Float64Array(t), Cp = new Uint32Array(t), wp = new Uint32Array(t), Tp = new Uint32Array(t), Ep = new Uint32Array(t), Dp = new Uint8Array(t), Op = new Uint8Array(t), kp = new Uint32Array(t), Ap = new Uint8Array(t), jp = new Float64Array(t), Mp = new Uint32Array(t), Np = new Float64Array(t * 4), lp = t), n + 1 > Pp && (Fp = new Float64Array(n + 1), Pp = n + 1), r > Ip && (Lp = new Uint8Array(r), Rp = new Float64Array(r), zp = new Uint32Array(r), Ip = r), i > Bp && (Vp = new Uint8Array(i), Hp = new Float64Array(i), Up = new Uint32Array(i), Bp = i);
}
function cm() {
	return Qf >= 0xfffffff0 && (dp.fill(0), fp.fill(0), pp.fill(0), mp.fill(0), _p.fill(0), yp.fill(0), hp.fill(0), gp.fill(0), zp.fill(0), Up.fill(0), Cp.fill(0), wp.fill(0), Tp.fill(0), Ep.fill(0), kp.fill(0), Mp.fill(0), Qf = 0), ++Qf;
}
function lm() {
	return $f >= 252 && (rp.fill(0), $f = 0), $f += 4;
}
function um() {
	let e = Wp.length * 2, t = new Float64Array(e);
	t.set(Wp);
	let n = new Int32Array(e);
	n.set(Gp), Wp = t, Gp = n;
}
function dm(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
function fm(e, t) {
	return Math.max(0, t - 1 - Math.max(0, Math.floor(e / kd + 1e-9)));
}
function pm(e, t, n) {
	return n <= 1 ? 0 : Af * fm(e, n) + jf * fm(t, n);
}
function mm(e, t) {
	let n = _m(e.style);
	return n === 0 ? t || e.bothWays ? 6 : 7 : e.bothWays ? 3 + n : (t ? -1 : 1) + n;
}
function hm(e, t, n, r, i) {
	let a = (r) => e[t + r] + +(r === n), o = a(0) > 0 || a(4) > 0, s = a(1) > 0 || a(5) > 0, c = a(0) + a(1) + a(4) + a(5) + a(6) > 0 && a(2) + a(3) + a(7) > 0, l = (e) => c ? a(e) : +(a(e) > 0), u = l(0) + l(1) + a(4) + a(5) + a(6), d = l(2) + l(3) + a(7);
	if (u + d <= 1) return 0;
	let f = (o && a(2) > 0 ? 1 : 0) + (s && a(3) > 0 ? 1 : 0), p = (e, t, n) => +!!e + (t ? 2 : 0) + (n ? 4 : 0), m = p(o, s, a(6) > 0), h = m === p(a(2) > 0, a(3) > 0, a(7) > 0) && !(m & m - 1), g = u > 0 && d > 0, _ = Math.max(0, d - 1) + Math.max(0, u - 1) * jd + (g ? h ? 2 : jd : 0), v = Math.max(0, d - 1) * kd + (Math.max(0, u - 1) + +!!g) * 7, y = Math.ceil(Math.max(0, v - (u > 0 ? Math.min(r, i) : r) - 1e-9) / kd), b = f > 0 && _ * 8.5 > r + 1e-9 ? f : 0;
	return 2400 * y + Mf * b;
}
function gm(e) {
	let t = [];
	for (let n = e; n !== -1; n = np[n]) t.push(n >> 2);
	return t.reverse();
}
var _m = (e) => e === "solid" ? 1 : e === "dashed" ? 2 : 0, vm = 2, ym = (e) => e === "in" ? 2 : +(e === "out");
function bm(e, t, n, r, i, a) {
	return e.from === e.to ? !0 : t === e.from ? i < 0 || Math.abs(r - i) > Math.abs(n - i) : a < 0 || Math.abs(r - a) < Math.abs(n - a);
}
var xm = class {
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
		sm(e.W * e.H * 4, e.W * e.H, n, e.W, e.H), this.#e = e, this.#t = t, this.#n = r, this.#r = Uint8Array.from(r, (e) => _m(e.style)), this.#i = Uint8Array.from(r, (e) => ym(zh(e, !1))), this.#a = Uint8Array.from(r, (e) => ym(zh(e, !0))), this.#d = t.map(() => []);
		for (let [e, t] of r.entries()) this.#d[t.from]?.push(e), t.to !== t.from && this.#d[t.to]?.push(e);
		this.#f = Array(r.length), this.#m = new Float64Array(r.length), this.#h = new Int32Array(r.length), this.#g = new Int32Array(r.length), this.#v = new Uint8Array(r.length), this.#y = Int32Array.from(r, (e, t) => this.#r[t] !== 0 && this.#i[t] !== 0 ? (e.from * 4 + this.#i[t]) * 4 + this.#r[t] : -1), this.#b = Int32Array.from(r, (e, t) => this.#r[t] !== 0 && this.#a[t] !== 0 ? (e.to * 4 + this.#a[t]) * 4 + this.#r[t] : -1), this.#C = new Uint8Array(t.length * 4), this.#w = new Uint8Array(t.length * 4), this.#T = new Uint8Array(t.length * 4), this.#E = new Uint8Array(t.length * 4 * Nf), this.#D = new Uint32Array(t.length), this.#O = Array(t.length * 2), this.#k = new Float64Array(t.length * 2).fill(-1);
	}
	put(e, t) {
		xf(this.#e, t, e), this.#f[e] = t, this.#j(e, t, 1);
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
		Sf(this.#e, t, e), this.#f[e] = void 0, this.#j(e, t, -1);
	}
	#A(e, t, n) {
		let r = this.#p, i = t === 0 ? Tp : Ep, a = t === 0 ? Dp : Op;
		if (i[n] === r) return a[n];
		let o = e.routes[n], s = this.#v, c = this.#y, l = this.#b, u = 1, d = 0;
		if (o) for (let e = 0; e < o.length; e++) {
			let t = o[e];
			if (s[t] >= 3) {
				u = 0;
				continue;
			}
			let n = c[t], r = l[t], i = n >= 0 && n >> 2 !== this.#x, a = r >= 0 && r >> 2 !== this.#S, f = !1;
			for (let t = 0; t < e && !f; t++) {
				let e = o[t];
				f = s[e] < 3 && (i && c[e] === n || a && l[e] === r);
			}
			f || d++;
		}
		return a[n] = Math.min(255, d + u), i[n] = r, a[n];
	}
	#j(e, t, n) {
		let r = this.#n[e];
		if (t.length < 2) return;
		let i = this.#e.W, a = r.from * 4 + pf(t[0], t[1], i), o = r.to * 4 + (pf(t[t.length - 2], t[t.length - 1], i) + 2 & 3), s = (e, t) => {
			let r = e[t] ?? 0;
			e[t] = n > 0 ? Math.min(255, r + 1) : r > 0 ? r - 1 : 0;
		};
		s(this.#C, a), s(this.#T, a), s(this.#C, o), s(this.#w, o), s(this.#E, a * Nf + mm(r, !1)), s(this.#E, o * Nf + mm(r, !0)), this.#D[r.from] = this.#D[r.from] + 1, this.#D[r.to] = this.#D[r.to] + 1;
	}
	#M(e, t) {
		if (e.hasLoop && (t === Xf || t === qf)) return 20;
		if (t === Jf) return 76;
		let n = t === Xf ? e.station.width : e.station.height;
		return Math.min(40, n - 4);
	}
	#N(e, t, n) {
		if (!this.#o || !n.style) return 0;
		let r = ym(zh(n, t));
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
			f.from === e && s[n] === r && (u |= 1 << pf(d[0], d[1], l)), f.to === e && c[n] === r && (u |= 1 << (pf(d[d.length - 2], d[d.length - 1], l) + 2 & 3));
		}
		return u;
	}
	#P(e, t, n, r = 0) {
		let i = 0;
		if (r !== 0) {
			let n = e * 4;
			for (let e = 0; e < 4; e++) r & 1 << e && this.#C[n + e] >= 3 && (t ? this.#T : this.#w)[n + e] === 0 && (i |= 1 << e);
		}
		let a = e * 2 + +!!t, o = mm(n, t), s = (this.#D[e] * 16 + i) * Nf + o, c = this.#O[a];
		if (c && this.#k[a] === s) return c;
		let { ports: l, xIndex: u, yIndex: d, xs: f, ys: p, W: m, H: h, level: g, upright: _ } = this.#e, v = this.#t[e], y;
		if (v.groupBorder) {
			let n = v.groupBorder, r = n.x + n.width, a = n.y + n.height, o = n.x + n.width / 2, s = n.y + n.height / 2;
			y = /* @__PURE__ */ new Map();
			let c = (n, r, a, o) => {
				let s = n + Gf[a], c = r + Kf[a];
				if (s < 0 || c < 0 || s >= m || c >= h) return;
				let l = !(a & 1), u = l ? g : _, d = l ? r * m + Math.min(n, s) : Math.min(r, c) * m + n;
				if (u.block[d] === -2) return;
				let f = t ? a + 2 & 3 : a, p = r * m + n, v = y.get(p) ?? (/* @__PURE__ */ new Float64Array(4)).fill(1e400), b = e * 4 + a, x = i & 1 << a ? 0 : this.#C[b] ?? 0, S = Tf[Math.min(Tf.length - 1, x)] ?? 0;
				v[f] = Math.min(v[f], o * .02 + S), y.set(p, v);
			}, l = u.get(n.x), b = u.get(r), x = d.get(n.y), S = d.get(a);
			for (let e = 0; e < h; e++) {
				let t = p[e];
				t < n.y + 18 || t > a - 12 || (l !== void 0 && c(l, e, Yf, Math.abs(t - s)), b !== void 0 && c(b, e, qf, Math.abs(t - s)));
			}
			for (let e = 0; e < m; e++) {
				let t = f[e];
				t < n.x + 14 || t > r - 14 || (x !== void 0 && c(e, x, Xf, Math.abs(t - o)), S !== void 0 && c(e, S, Jf, Math.abs(t - o)));
			}
		} else {
			let n = Id(v);
			y = /* @__PURE__ */ new Map();
			let r = (r, a, s) => {
				let c = u.get(r), l = d.get(a);
				if (c === void 0 || l === void 0) return;
				let f = (/* @__PURE__ */ new Float64Array(4)).fill(1e400);
				for (let c of s) {
					let s = 0;
					v.hasLoop && (t && c === Jf || !t && c === Xf) && (s += Bf);
					let l = t ? c + 2 & 3 : c;
					if ((v.mountedAxis === "x" && (l === Xf || l === Jf) || v.mountedAxis === "y" && (l === Yf || l === qf)) && (s += Vf), !(i & 1 << l)) {
						let n = e * 4 + l, r = this.#C[n] ?? 0, i = v.hasLoop && (l === Xf || l === qf) ? Ef : Tf;
						s += i[Math.min(i.length - 1, r)] ?? 0, (t ? this.#T[n] ?? 0 : this.#w[n] ?? 0) > 0 && r >= 3 && (s += Df);
						let a = n * Nf, c = this.#M(v, l), u = l === Jf ? c : 28;
						s += hm(this.#E, a, o, c, u) - hm(this.#E, a, -1, c, u);
					}
					f[c] = (Math.abs(r - n.x) + Math.abs(a - n.y)) * Wf + s;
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
		let r = t === 0 ? Cp : wp, i = t === 0 ? xp : Sp;
		if (r[n] === this.#p) return i[n];
		let a = this.#F(e, t, n, !0);
		return r[n] = this.#p, i[n] = a, a;
	}
	#R(e, t, n, r, i) {
		let a = this.#e.vertexRoutes, o = a[t];
		if (!o) return Kp = 0, qp = 0, 0;
		let s = this.#v, c = np, l = n + 2 & 3, u = r < 0, d = r === n, f = u ? 0 : Zf[r << 2 | n], p = 0, m = 0, h = 0;
		for (let t = 0; t < o.length; t++) {
			let g = o[t], _ = g >> 4, v = s[_];
			if (v === 2) continue;
			let y = (g >> 2 & 3) + 2 & 3, b = g & 3;
			if (!u && (r === y || r === b)) continue;
			if (l !== y && l !== b) {
				if (d && b === (y + 2 & 3) && (p += v === 0 ? 1 : Rf, p > i)) return p;
				continue;
			}
			if (v === 3 && l === y || v === 4 && l === b) continue;
			let x = f - Zf[(y === l ? b : y) << 2 | n], S = n, C = c[e], w = 9;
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
					w = Zf[r << 2 | S] - Zf[o << 2 | S];
					break;
				}
				S = n, C = c[C];
			}
			if (w !== 9) {
				let e = (v === 0 ? 1 : Rf) + (this.#c && this.#r[_] === vm ? If : 0);
				if (u) w >= 0 && (m += e), w <= 0 && (h += e);
				else if ((w > 0 ? 1 : w < 0 ? -1 : 0) != (x > 0 ? 1 : x < 0 ? -1 : 0) && (p += e, p > i)) return p;
			}
		}
		return u && (Kp = m, qp = h), p;
	}
	#z(e, t, n, r) {
		let { station: i, area: a } = this.#t[e], o = t >= i.x && t <= i.x + i.width, s = n >= i.y && n <= i.y + i.height;
		if (o && s) return !0;
		let c = a.y + a.height;
		if (o) {
			if (r === Xf) return n >= c && n - (c + 2) < Hf;
			if (r === Jf) return n <= i.y && i.y - 2 - n < Hf;
		}
		if (s) {
			if (r === Yf) {
				let e = i.x + i.width;
				return t >= e && t - (e + 2) < Hf;
			}
			if (r === qf) return t <= i.x && i.x - 2 - t < Hf;
		}
		return !1;
	}
	#B(e) {
		let t = cm();
		this.#p = t;
		let n = this.#v, r = this.#n, i = this.#r, a = this.#i, o = this.#a, s = e.from, c = e.to, l = _m(e.style);
		this.#c = l === vm;
		let u = ym(zh(e, !1)), d = ym(zh(e, !0));
		this.#S = s * 4 + ym("in"), this.#x = c * 4 + ym("out");
		for (let e = 0; e < r.length; e++) {
			let { from: t, to: f } = r[e];
			if (t === s && f === c || t === c && f === s) n[e] = 2;
			else if (t === s || t === c || f === s || f === c) {
				let r = a[e], p = o[e], m = t === s && u !== 0 && r === u || f === c && d !== 0 && p === d, h = t === c && d !== 0 && r === d || f === s && u !== 0 && p === u, g = l !== 0 && i[e] === l && (m || h);
				n[e] = g ? m ? 3 : 4 : 1;
			} else n[e] = 0;
		}
		let f = Fp;
		f.fill(wf, 0, Pp), e.contained !== !0 && (f[0] = 1);
		for (let t of e.home) t + 1 < f.length && (f[t + 1] = 1);
		let { W: p, pToX: m, pToY: h, nearRow: g, nearCol: _ } = this.#e, v = fp, y = pp, b = mp, x = zp, S = Up, C = this.#f, w = !1, T = 0, E = (e, n, r) => {
			let i = e * 4 + n, a = _p[i] === t ? vp[i] : 0;
			_p[i] = t, r ? (bp[i] = yp[i] === t ? bp[i] + 1 : 1, yp[i] = t, vp[i] = Math.max(a, bp[i])) : vp[i] = a + 1, T = Math.max(T, vp[i]);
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
						v[l] = t, s && (E(l, (i > n ? qf : Yf) ^ c, r), x[m[l]] = t);
						let e = h[l];
						e > 0 && g[e - 1] === 1 && (v[l - p] = t), g[e] === 1 && (v[l + p] = t);
					} else {
						y[l] = t, s && (E(l, (i > n ? Jf : Xf) ^ c, r), S[h[l]] = t);
						let e = m[l];
						e > 0 && _[e - 1] === 1 && (y[l - 1] = t), _[e] === 1 && (y[l + 1] = t);
					}
				}
			}
		};
		D(this.#d[s], !1), c !== s && D(this.#d[c], !0), this.#o = w, this.#s = Of(T);
		let O = this.#u.get(e);
		this.#l = O !== void 0;
		for (let { level: e, line: n } of O ?? []) {
			let r = this.#e.H;
			if (e) for (let e = 0; e + 1 < p; e++) hp[n * p + e] = t;
			else for (let e = 0; e + 1 < r; e++) gp[e * p + n] = t;
		}
		return t;
	}
	#V(e, t, n) {
		let { W: r, H: i, level: a, upright: o } = this.#e, s = e / r | 0, c = e - s * r;
		return t === qf ? c + 1 < r && a.block[e] === n : t === Yf ? c > 0 && a.block[e - 1] === n : t === Jf ? s + 1 < i && o.block[e] === n : s > 0 && o.block[e - r] === n;
	}
	#H(e, t, n) {
		let { run: r, starts: i, goals: a, startX: o, startY: s, goalX: c, goalY: l } = n;
		if (t.length < 2) return 1e400;
		let u = this.#e, { xs: d, ys: f, W: p, vertexUse: m, vertexRoutes: h } = u, g = this.#t[e.from], _ = this.#t[e.to], v = _.groupBorder, y = t[0], b = pf(y, t[1], p), x = i.get(y)?.[b] ?? 1e400;
		if (!Number.isFinite(x)) return 1e400;
		let S = Fp, C = this.#v, w = b, T = -1, E = 0, D = 0, O = 0, k = 0, A = 0, j = t.length - 1;
		for (let n = 0; n < j; n++) {
			let i = t[n], y = t[n + 1], M = pf(i, y, p), N = i / p | 0, P = i - N * p, F = y / p | 0, I = y - F * p, L = !(M & 1), R = L ? u.level : u.upright, z = L ? N * p + Math.min(P, I) : Math.min(N, F) * p + P;
			if (n > 0 && M !== w && e.from !== e.to && this.#V(i, w, e.from)) return 1e400;
			let ee = R.block[z];
			if (ee === -2 || ee >= 0 && (ee !== e.from && ee !== e.to || R.door[z] === 0 || !bm(e, ee, L ? P : N, L ? I : F, L ? o : s, L ? c : l))) return 1e400;
			let te = Math.abs(L ? d[I] - d[P] : f[F] - f[N]), B = S[R.zone[z] + 1], V = L ? N === s && g.mountedAxis !== "y" || N === l && _.mountedAxis !== "y" : P === o && g.mountedAxis !== "x" || P === c && _.mountedAxis !== "x", ne = R.border[z] === 1 && !V;
			if (this.#l && (L ? hp : gp)[z] === r) return 1e400;
			let re = this.#o && _p[z * 4 + M] === r, ie = re ? Of(vp[z * 4 + M]) : 1, ae = R.zone[z];
			n > 0 && this.#o && this.#U(e, i, w + 2 & 3, M) && (x += kf * Rf);
			let oe = n > 0 && re ? Of(this.#W(e, i, w + 2 & 3, M)) : 1;
			n > 0 && ae !== T && (x += oe * this.#G(T, ae)), T = ae;
			let H = te * B * (R.badge[z] === 1 ? Fd : 1) * (ne ? Pd : 1) * ie * (R.nearUse[z] === 0 ? 1 : 1 + this.#L(R, +!L, z)), se = R.use[z] === 0 ? 1 : this.#A(R, +!L, z), U = n === 0 || M !== w ? 0 : pm(E + D, O + k, A);
			if (n === 0 || M !== w ? (E = R.room0[z], D = R.room1[z], O = R.firm0[z], k = R.firm1[z], A = se) : (E = Math.min(E, R.room0[z]), D = Math.min(D, R.room1[z]), O = Math.min(O, R.firm0[z]), k = Math.min(k, R.firm1[z]), A = Math.max(A, se)), H += pm(E + D, O + k, A) - U, n > 0 && M !== w) {
				H += oe * Cf;
				let t = d[P], n = f[N];
				this.#z(e.to, t, n, M) && (H += Uf), this.#z(e.from, t, n, w + 2 & 3) && (H += Uf);
			}
			if (n > 0 && m[i] !== 0) {
				let e = h[i];
				if (e) {
					let r = w + 2 & 3, i = M === w, a = 0;
					for (let o = 0; o < e.length; o++) {
						let s = e[o], c = C[s >> 4];
						if (c === 2) continue;
						let l = (s >> 2 & 3) + 2 & 3, u = s & 3;
						if (c === 0 && _f(r, M, l, u) && (a += Ff), M === l || M === u || c === 3 && r === l || c === 4 && r === u) continue;
						let d = r === l || r === u;
						(d ? vf(h, s, t, n, p, w, M) : i && u === (l + 2 & 3)) && (a += c === 0 ? 1 : Rf, d && this.#c && this.#r[s >> 4] === vm && (a += If));
					}
					H += kf * oe * a;
				}
			}
			n > 0 && this.#c && (H += kf * If * oe * this.#re(t, n, w, M, b, n === j - 1, e));
			let ce = a.get(y)?.[M] ?? 1e400;
			if (n === j - 1 && !Number.isFinite(ce)) return 1e400;
			Number.isFinite(ce) && (H += ce + (!v && M === Xf ? zf : 0)), n === 0 && !g.groupBorder && M === Jf && (H += zf), x += H, w = M;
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
		return Fp[e + 1] > 1 || Fp[t + 1] > 1 ? Pf : 0;
	}
	#K(e) {
		let t = this.#e, n = this.#t[e.from], r = this.#t[e.to], i = Id(n), a = Id(r), o = n.groupBorder ? -1 : t.xIndex.get(i.x) ?? -1, s = n.groupBorder ? -1 : t.yIndex.get(i.y) ?? -1, c = r.groupBorder ? -1 : t.xIndex.get(a.x) ?? 0, l = r.groupBorder ? -1 : t.yIndex.get(a.y) ?? 0;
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
		return this.#m[e] = a < 0 ? i : tp[a], a >= 0 && (this.#h[e] = ++this.#_), this.#g[e] = this.#_, a < 0 ? void 0 : gm(a);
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
		let { xs: i, ys: a, W: o, H: s, pToX: c, pToY: l } = this.#e, u = this.#t[e.from], d = this.#t[e.to], f = d.groupBorder, p = Mp, m = Np, h = Vp, g = Lp, _ = Rp, v = Hp;
		h.fill(0, 0, s), g.fill(0, 0, o);
		let y = this.#o, b = zp, x = Up, S = (e, n, r, i, a, o) => {
			if (!y) {
				for (let t = 0; t < r; t++) {
					let r = n[t];
					e[t] = r < a ? a - r : r > o ? r - o : 0;
				}
				return;
			}
			let s = dm(n, a), c = dm(n, o + 1e-9) - 1;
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
			dm(i, e.station.x - 20),
			dm(i, e.station.x + e.station.width + 20 + 1e-9) - 1,
			dm(a, e.station.y - 20),
			dm(a, e.area.y + e.area.height + 20 + 1e-9) - 1
		];
		[$p, em, tm, nm] = O(u), [rm, im, am, om] = O(d), Jp = C, Yp = w, Xp = T, Zp = E, Qp = D;
	}
	#Y(e, t, n, r, i, a) {
		let { pToX: o, pToY: s } = this.#e, c = tp, l = np, u = rp, d = Vp, f = Lp, p = Rp, m = Hp, h = Jp, g = Yp, _ = Xp, v = Zp, y = Qp, b = 0;
		for (let [x, S] of e) {
			let e = s[x], C = o[x], w = p[C] + m[e] + y;
			for (let o = 0; o < 4; o++) {
				let s = S[o];
				if (!Number.isFinite(s)) continue;
				let p = w;
				if (!r) {
					let r = o === qf ? d[e] === 1 && t >= C ? 0 : v >= C ? 1 : 2 : o === Yf ? d[e] === 1 && t <= C ? 0 : _ <= C ? 1 : 2 : o === Jf ? f[C] === 1 && n >= e ? 0 : g >= e ? 1 : 2 : f[C] === 1 && n <= e ? 0 : h <= e ? 1 : 2;
					p += r * Cf * this.#s;
				}
				let m = s + p;
				if (m > a) continue;
				let y = x * 4 + o;
				c[y] = s, l[y] = -1, u[y] = i, b + 1 >= Wp.length && um();
				let T = Wp, E = Gp, D = ++b, O = D >> 1, k = T[O];
				for (; k > m;) T[D] = k, E[D] = E[O], D = O, O = D >> 1, k = T[O];
				T[D] = m, E[D] = y;
			}
		}
		return b;
	}
	#X(e, t, n) {
		let r = e === 0 ? this.#e.level : this.#e.upright;
		return (e === 0 ? fp : pp)[t] === n ? (e === 0 ? Cp : wp)[t] === n ? (e === 0 ? xp : Sp)[t] : this.#L(r, e, t) : r.unrelCrowdDirty[t] === 0 ? r.unrelCrowd[t] : this.#I(r, e, t);
	}
	#Z(e, t, n, r) {
		let i = e << 1 | n;
		if (dp[i] === r) return up[i];
		let a = 0, o = this.#e.vertexRoutes[e];
		if (o) {
			let e = this.#v;
			for (let n = 0; n < o.length; n++) {
				let r = o[n], i = e[r >> 4];
				if (i === 2) continue;
				let s = (r >> 2 & 3) + 2 & 3, c = r & 3;
				t !== s && t !== c && c === (s + 2 & 3) && (a += i === 0 ? 1 : Rf);
			}
		}
		return dp[i] = r, up[i] = a, up[i];
	}
	#Q(e, t, n, r, i, a) {
		let o = this.#e.xs[n], s = this.#e.ys[r], c = 0;
		return this.#z(t, o, s, a) && (c += Uf), this.#z(e, o, s, i) && (c += Uf), c;
	}
	#$(e, t) {
		if (this.#e.vertexUse[e] === 0) return 0;
		let n = this.#e.vertexRoutes[e];
		if (!n) return 0;
		let r = 0;
		for (let e = 0; e < n.length; e++) {
			let i = n[e], a = i >> 4;
			if (this.#v[a] === 2 || this.#r[a] !== vm) continue;
			let o = i & 3;
			o === (i >> 2 & 3) && (o & 1) != (t & 1) && r++;
		}
		return r;
	}
	#ee(e, t, n) {
		let r = this.#t[e];
		return r.groupBorder ? 2 : (n ? t === Xf : t === Jf) ? r.area.y + r.area.height + 2 - (r.station.y + r.station.height / 2) : (t & 1 ? r.station.height : r.station.width) / 2 + 2;
	}
	#te(e, t, n, r, i, a, o) {
		let { xs: s, ys: c, pToX: l, pToY: u } = this.#e, d = (e, t) => Math.abs(s[l[e]] - s[l[t]]) + Math.abs(c[u[e]] - c[u[t]]), f = e[e.length - 1], p = t ? this.#ee(o.from, i, !1) : 0, m = (e) => d(e, f) - p, h = 0;
		if (n < 0) {
			let t = e[0], n = this.#$(t, i);
			return n > 0 && m(t) < Lf && (h += n), h;
		}
		let g = r ? this.#ee(o.to, a, !0) : 0;
		for (let t = +(n === e[0]); t < e.length - 1; t++) {
			let r = e[t];
			if (d(r, n) - g >= Lf) break;
			let a = this.#$(r, i);
			a > 0 && m(r) >= Lf && (h += a);
		}
		return h;
	}
	#ne(e, t, n, r, i, a) {
		let { xs: o, ys: s, pToX: c, pToY: l } = this.#e, u = (e, t) => Math.abs(o[c[e]] - o[c[t]]) + Math.abs(s[l[e]] - s[l[t]]), d = np, f = r === n;
		if (f && i < 0) {
			if (this.#$(t, n) === 0) return 0;
		} else if (!f) {
			let r = !1;
			for (let i = e; !r;) {
				let e = d[i];
				if (e === -1 || (e & 3) !== n) break;
				let a = e >> 2;
				if (u(a, t) >= Lf) break;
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
		let { xs: s, ys: c, pToX: l, pToY: u, W: d } = this.#e, f = (e, t) => Math.abs(s[l[e]] - s[l[t]]) + Math.abs(c[u[e]] - c[u[t]]), p = (t) => t === 0 ? i : pf(e[t - 1], e[t], d), m = e[t], h = r === n;
		if (h && !a) {
			if (this.#$(m, n) === 0) return 0;
		} else if (!h) {
			let r = !1;
			for (let i = t; !r && i > 0 && p(i - 1) === n; i--) {
				let t = e[i - 1];
				if (f(t, m) >= Lf) break;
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
			i[t >> 4] === 0 && _f(a, n, (t >> 2 & 3) + 2 & 3, t & 3) && o++;
		}
		return o;
	}
	#ae(e, t, n) {
		let { run: r, starts: i, goals: a, startX: o, startY: s, goal: c, goalX: l, goalY: u } = t, d = this.#e, { W: f, vertexUse: p, pToX: m, pToY: h } = d, g = this.#t[e.from], _ = this.#t[e.to], v = !!_.groupBorder, y = !!g.groupBorder;
		this.#J(e, r, a, c);
		let b = tp, x = np, S = rp, C = lm(), w = C + 2, T = Mp, E = Fp, D = Vp, O = Lp, k = Rp, A = Hp, j = Jp, M = Yp, N = Xp, P = Zp, F = Qp, I = n, L = d.level.block, R = d.level.zone, z = d.level.plainBase, ee = d.level.fullBase, te = d.level.nearUse, B = d.upright.block, V = d.upright.zone, ne = d.upright.plainBase, re = d.upright.fullBase, ie = d.upright.nearUse, ae = this.#o, oe = this.#s, H = this.#l, se = this.#c, U = ip, ce = ap, le = op, ue = sp, de = cp, W = g.mountedAxis === "y" ? -1 : s, G = _.mountedAxis === "y" ? -1 : u, K = g.mountedAxis === "x" ? -1 : o, q = _.mountedAxis === "x" ? -1 : l, fe = e.from, pe = e.to, me = f - 1, he = d.H - 1, ge = (e, t) => e >= $p && e <= em && t >= tm && t <= nm || e >= rm && e <= im && t >= am && t <= om, _e = this.#Y(i, l, u, v, C, I), J = Wp, Y = Gp, ve = J.length;
		for (; _e > 0 && !(J[1] > I);) {
			let t = Y[1], n = _e--;
			if (n > 1) {
				let e = J[n], t = Y[n];
				J[n] = 1e400;
				let r = 1, i = _e >> 1;
				for (; r <= i;) {
					let t = r << 1, n = t + Number(J[t + 1] < J[t]), i = J[n];
					if (i >= e) break;
					J[r] = i, Y[r] = Y[n], r = n;
				}
				J[r] = e, Y[r] = t;
			}
			let i = S[t];
			if (i & 1) continue;
			S[t] = i + 1;
			let a = t >> 2, c = h[a], g = m[a], _ = t & 3, ye = b[t], be = i === C;
			if (!be && (v || (_ & 1 ? c === u : g === l)) && T[a] === r && Number.isFinite(Np[a * 4 + _])) return t;
			let xe = _ + 2 & 3, Se = _ & 1 ? V[_ === Jf ? a - f : a] : R[_ === qf ? a - 1 : a], Ce = c === W || c === G, we = g === K || g === q, Te = be ? 0 : p[a], Ee = !1, De = ge(g, c), Oe = !be && fe !== pe && this.#V(a, _, fe), ke = be ? _ + 1 : 4;
			for (let n = be ? _ : 0; n < ke; n++) {
				if (n === xe || Oe && n !== _) continue;
				let i = g, m = c, h, W, G, K = n & 1;
				if (K === 0) {
					if (n === qf) {
						if (g >= me) continue;
						i = g + 1, h = a + 1, W = a;
					} else {
						if (g <= 0) continue;
						i = g - 1, h = a - 1, W = a - 1;
					}
					let t = L[W];
					if (t !== -1 && (t === -2 || t !== fe && t !== pe || d.level.door[W] === 0 || !bm(e, t, g, i, o, l)) || (G = (Ce ? z[W] : ee[W]) * E[R[W] + 1], H && hp[W] === r)) continue;
					ae && _p[W * 4 + n] === r && (G *= Of(vp[W * 4 + n]));
				} else {
					if (n === Jf) {
						if (c >= he) continue;
						m = c + 1, h = a + f, W = a;
					} else {
						if (c <= 0) continue;
						m = c - 1, h = a - f, W = a - f;
					}
					let t = B[W];
					if (t !== -1 && (t === -2 || t !== fe && t !== pe || d.upright.door[W] === 0 || !bm(e, t, c, m, s, u)) || (G = (we ? ne[W] : re[W]) * E[V[W] + 1], H && gp[W] === r)) continue;
					ae && _p[W * 4 + n] === r && (G *= Of(vp[W * 4 + n]));
				}
				let q = K === 0 ? d.level : d.upright, ke = q.use[W] === 0 ? 1 : this.#A(q, K, W), Ae = q.room0[W], je = q.room1[W], Me = q.firm0[W], Ne = q.firm1[W], Pe = ke, Fe;
				if (be || n !== _) Fe = pm(Ae + je, Me + Ne, Pe);
				else {
					let e = U[t], n = ce[t], r = le[t], i = ue[t], a = de[t];
					e < Ae && (Ae = e), n < je && (je = n), r < Me && (Me = r), i < Ne && (Ne = i), a > Pe && (Pe = a), Fe = Pe <= 1 ? 0 : pm(Ae + je, Me + Ne, Pe) - pm(e + n, r + i, a);
				}
				let Ie = Fe, Le = K === 0 ? R[W] : V[W], Re = Te !== 0 && ae && _p[W * 4 + n] === r ? Of(this.#W(e, a, xe, n)) : 1;
				Te !== 0 && ae && this.#U(e, a, xe, n) && (Ie += kf * Rf), Le !== Se && !be && (Ie += Re * this.#G(Se, Le)), n !== _ && (Ie += Re * Cf, De && (Ie += this.#Q(fe, pe, g, c, xe, n)));
				let ze = 0, Be = !1;
				if ((v || (K === 0 ? i === l : m === u)) && T[h] === r) {
					let e = Np[h * 4 + n];
					Number.isFinite(e) && (ze = e + (!v && n === Xf ? zf : 0), Be = !0);
				}
				be && !y && n === Jf && (ze += zf);
				let X = ye + (G + Ie + ze), Ve = h << 2 | n, He = S[Ve] >= C ? b[Ve] : 1e400;
				if (He <= X) continue;
				if (kp[h] === r && !Be && !ge(i, m)) {
					let e = X - jp[h] - Cf;
					if (e >= 0) {
						let t = Ap[h], n = t & 1 ? V[t === Jf ? h - f : h] : R[t === qf ? h - 1 : h];
						if (e >= (p[h] === 0 ? 0 : kf) + (n === Le ? 0 : Pf)) continue;
					}
				}
				let Ue = 0;
				!v && !Be && (Ue = (K === 0 ? n === qf ? D[c] === 1 && l >= i ? 0 : P >= i ? 1 : 2 : D[c] === 1 && l <= i ? 0 : N <= i ? 1 : 2 : n === Jf ? O[g] === 1 && u >= m ? 0 : M >= m ? 1 : 2 : O[g] === 1 && u <= m ? 0 : j <= m ? 1 : 2) * Cf * oe);
				let We = Be ? 0 : k[i] + A[m] + F + Ue;
				if (X + We > I) continue;
				if ((K === 0 ? te[W] : ie[W]) !== 0) {
					let e = K === 0 ? d.level : d.upright, t = (K === 0 ? fp : pp)[W] !== r && e.unrelCrowdDirty[W] === 0 ? e.unrelCrowd[W] : this.#X(K, W, r);
					if (G *= 1 + t, X = ye + (G + Ie + ze), X >= He || X + We > I) continue;
				}
				if (Te !== 0) {
					let e = d.vertexDirs[a];
					if (e !== 0) {
						let i = d.vertexStraightH[a], o = d.vertexStraightV[a], s = Te < 255 && Te === i + o, c = 1 << xe, l;
						if (n === _ && (s || (e & c) === 0)) {
							let e = K === 0 ? o : i;
							l = e === 0 && Te < 255 ? 0 : mp[a] === r ? this.#Z(a, n, K, r) : e;
						} else if ((e & c) === 0) l = 0;
						else if (s) Ee ||= (this.#R(t, a, _, -1, 0), !0), l = n === (_ + 3 & 3) ? Kp : qp;
						else {
							let e = Math.min(I - We, He);
							l = this.#R(t, a, _, n, (e - X) / (kf * Re) + 1e-9);
						}
						if (n !== _ && !s && (l += Ff * this.#ie(a, _, n)), l > 0 && (X = ye + (G + Ie + kf * Re * l + ze), X >= He || X + We > I)) continue;
					}
				}
				if (se && !be) {
					let r = this.#ne(t, a, _, n, Be ? h : -1, e);
					if (r > 0 && (X += kf * If * Re * r, X >= He || X + We > I)) continue;
				}
				Be && X + 1e-6 < I && (I = X + 1e-6);
				let Ge = X + We;
				S[Ve] = w, b[Ve] = X, x[Ve] = t, U[Ve] = Ae, ce[Ve] = je, le[Ve] = Me, ue[Ve] = Ne, de[Ve] = Pe, (kp[h] !== r || X < jp[h]) && (kp[h] = r, jp[h] = X, Ap[h] = n), _e + 1 >= ve && (um(), J = Wp, Y = Gp, ve = J.length);
				let Ke = ++_e, qe = Ke >> 1, Je = J[qe];
				for (; Je > Ge;) J[Ke] = Je, Y[Ke] = Y[qe], Ke = qe, qe = Ke >> 1, Je = J[qe];
				J[Ke] = Ge, Y[Ke] = Ve;
			}
		}
		return -1;
	}
}, Sm = 10, Cm = 18, wm = 4, Tm = 96, Em = 18, Dm = 3.5, Om = .5, km = 6, Am = [
	1,
	.875,
	.75,
	.625,
	.5,
	.41
], jm = 4, Mm = 15, Nm = [7, 1], Pm = 2;
function Fm(e, t, n) {
	let r = t ? e.td : -e.td;
	return n ? r === -1 ? "top" : void 0 : r === 1 ? "right" : "left";
}
function Im(e, t, n, r) {
	let i = (t ? e.station.x : e.station.y) + 2, a = (t ? e.station.x + e.station.width : e.station.y + e.station.height) - 2, o = r.get(e);
	if (!o) return [i, a];
	let s = (i + a) / 2;
	return n === "top" ? [Math.max(i, s - o[0]), Math.min(a, s + o[1])] : [Math.max(i, s - o[n === "left" ? 2 : 3]), a];
}
var Lm = (e, t) => e < 0 || e === t ? 0 : e === (t + 3 & 3) ? -1 : 1;
function Rm(e, t, n, r, i) {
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
	let p = (e, t, n) => t >= 0 && t < n.length ? pf(e, n[t], i) : -1, m = e[d], h = pf(e[d - 1], m, i), g = Lm(p(m, d + 1, e), h) - Lm(p(m, f + s, t), h), _ = e[l], v = pf(e[l + 1], _, i), y = Lm(p(_, u - s, t), v) - Lm(p(_, l - 1, e), v), b = Math.sign(g), x = Math.sign(y), S = b !== 0 && x !== 0 && b !== x ? b * .1 : b && x ? b * 2 : b || x || -1;
	return {
		lo: l,
		hi: d,
		left: S
	};
}
function zm(e, t, n, r) {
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
function Bm(e, t, n, r) {
	for (let i of r) {
		let r = i.station.x + i.station.width / 2, a = i.station.y + i.station.height / 2;
		if (t && Math.abs(n - r) < 1 && e.some((e) => e.lo < a - .5 && Math.abs(e.hi - a) < 1)) return "negative";
		if (!t && Math.abs(n - a) < 1 && e.some((e) => e.hi > r + .5 && Math.abs(e.lo - r) < 1)) return "positive";
	}
}
function Vm(e, t) {
	for (let n of e.st) {
		let e = n.e;
		if (e) for (let n of t.st) {
			let t = n.e;
			if (t && (e.from === t.from || e.from === t.to || e.to === t.from || e.to === t.to)) return !0;
		}
	}
	return !1;
}
function Hm(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = e[i], o = i * n;
		for (let s = 0; s < n; s++) {
			let c = t[o + s];
			if (i === s || c === 0 || Math.abs(c) >= Om) continue;
			let l = e[s];
			if (Vm(a, l)) continue;
			let u = 0;
			for (let r = 0; r < n; r++) {
				if (r === i || r === s || !Vm(e[r], l)) continue;
				let n = t[o + r];
				Math.abs(n) >= Om && (u += Math.sign(n));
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
function Um(e, t) {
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
function Wm(e, t) {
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
function Gm(e, t) {
	return !(e.al && t.lo < e.lo - 1 && t.hi > e.lo + 1 || e.ah && t.lo < e.hi - 1 && t.hi > e.hi + 1 || t.al && e.lo < t.lo - 1 && e.hi > t.lo + 1 || t.ah && e.lo < t.hi - 1 && e.hi > t.hi + 1);
}
function Km(e) {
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
function qm(e, t, n, r, i, a) {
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
		let r = +(n.style === "dashed"), i = zh(n, !1), a = zh(n, !0);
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
		return !!s && !!c && a.r !== o.r && !(s.from === c.from && s.to === c.to || s.from === c.to && s.to === c.from) && u(a, s, r, i) === u(o, c, r, i) && Gm(a, o);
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
				if (Math.abs(a) < Om) continue;
				let o = i(n, r);
				if (Math.abs(o) >= Om && Math.sign(a) !== Math.sign(o)) return !0;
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
		let a = (t, n) => Math.max(e[t].lo, e[n].lo) - Math.min(e[t].hi, e[n].hi) >= Cm, s = (e, n) => t[e].some((t) => t.is.includes(n) && d(e, n, t.h, t.rr)), c = (e, t, i) => n.has((e * r + t) * 2 + +(i === "dashed")), u = (t, n) => {
			let r = e[t], i = e[n], a = r.e, o = i.e;
			return !!a?.style && !!o && a.style === o.style && r.td === i.td && c(a.from, o.to, a.style) && c(o.from, a.to, a.style) && Gm(r, i);
		}, m = (t, n) => {
			let r = e[t], i = e[n], a = r.td === 1 ? r.lo < i.lo : r.hi > i.hi, o = (a ? r : i).e, s = (a ? i : r).e;
			return !!o?.style && !!s && (o.from === s.from || o.to === s.to || c(o.from, s.to, o.style));
		}, h = (e, t, n) => {
			for (let r = 0; r < o; r++) {
				if (n.has(r)) continue;
				let a = i(e, r);
				if (Math.abs(a) < Om) continue;
				let o = i(t, r);
				if (Math.abs(o) >= Om && Math.sign(a) !== Math.sign(o)) return !0;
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
		v.push(Km(t.map((t) => {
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
var Jm = /* @__PURE__ */ new Float64Array(256);
function Ym(e, t, n, r, i, a, o, s, c, l, u) {
	let { up: d, fx: f } = e, p = (m, h = 3) => {
		let g = m.length;
		if (g < 2) return;
		for (let e = 0; e < g; e++) m[e].gi = e;
		let _ = g * g;
		Jm.length < _ && (Jm = new Float64Array(Math.max(_, Jm.length * 2)));
		let v = Jm;
		v.fill(9, 0, _);
		let y = (e, n) => {
			if (e === n) return 0;
			let r = e * g + n, i = v[r];
			return i === 9 && (i = t(m[e], m[n], d), v[r] = i, v[n * g + e] = i === 0 ? 0 : -i), i;
		}, b = qm(m, n, i, a, y, c);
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
					n !== 0 && (Math.abs(n) >= Om ? (r += n, i++) : (a += n, o++));
				}
				let s = i > 0 && r !== 0 ? r : o > 0 ? a / o : 0;
				S[e * x + n] = s, S[n * x + e] = s === 0 ? 0 : -s;
			}
		}
		Hm(b, S, x);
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
					let i = h === 0 || !t.pt || !e.pt ? 1 : h !== 2 && Um(t, e) ? 2 : h !== 1 && Wm(t, e) ? jd : 1;
					i > 1 && E[r] + i > n && (k = !0), i === 2 && E[r] + i > n && (A = !0), n = Math.max(n, E[r] + i);
				}
			}
			E[e] = n, n > D && (D = n);
		}
		if (D === 0) return;
		let j = r.length > 0 ? Bm(m, d, f, r) : void 0, M = j && D * 4.1 <= 20 ? j : void 0, N = O && !M ? zm(m, d, f, n) : void 0, P = N === void 0 ? 0 : Math.min(Tm, N), F = 20;
		if (M === "negative" && l.size > 0) for (let e of r) Math.abs(f - (e.station.x + e.station.width / 2)) < 1 && (F = Math.min(F, l.get(e)?.[0] ?? F));
		let I = M ? Math.min(F, Math.max(Em, D * wm)) : N === void 0 ? O ? Math.min(40, Math.max(28, D * (A ? Md : wm))) : Math.max(30, D * wm) : Math.min(P, Math.max(Math.min(76, P), D * wm)), L = Math.min(Sm, I / D), R = 0, z = M !== void 0 && L >= 8.5;
		if (!M) {
			let t = {
				min: -I,
				max: I
			}, r = Math.max(I, D * Sm), i = {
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
				if (_(t, e.area, Ad, Hd), _(p, e.area, 0), e.labelArea && (_(t, e.labelArea, Ad, Hd), _(p, e.labelArea, 0)), _(i, e.station, 2), e.labelArea && _(i, e.labelArea, 2, Hd), !d && g > e.area.x && h < e.area.x + e.area.width) {
					let t = e.area.y + e.area.height;
					t <= f && (i.min = Math.max(i.min, t + Hd - f));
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
					let [o, s] = Im(e, d, Fm(n, r, d) ?? "top", l);
					if (f >= (d ? e.station.x : e.station.y) + 1 && f <= (d ? e.station.x + e.station.width : e.station.y + e.station.height) - 1) for (let e of [
						t,
						i,
						a
					]) e.min = Math.max(e.min, o - f), e.max = Math.min(e.max, s - f);
				};
				for (let t of m) t.pt && t.e && (t.as && e(n[t.e.from], t, !0), t.ae && e(n[t.e.to], t, !1));
			}
			let y = (e) => e.max - e.min >= D * kd, b = (e) => e.max - e.min >= D * (Dm + .05), x = b(t), S = x && y(t) && L >= 4.1;
			z = S && Math.min(L, (t.max - t.min) / D) >= 8.5;
			let C = !S && y(i), w = S ? t : C ? i : x ? t : b(a) ? a : void 0;
			if (w) {
				let n = (w.max - w.min) / D;
				L = C ? kd : Math.max(Dm, Math.min(L, n));
				let r = D * L / 2;
				if (C && t.min <= t.max) {
					let e = -r < t.min ? t.min + r : r > t.max ? t.max - r : 0, n = 2 * r > t.max - t.min ? (t.min + t.max) / 2 : e;
					R = Math.min(w.max - r, Math.max(w.min + r, n));
				} else -r < w.min ? R = w.min + r : r > w.max && (R = w.max - r);
				if (S && !O && (R - r < c.min + mh || R + r > c.max - mh)) for (let n of [Sm, gh]) {
					let i = Math.max(t.min, c.min + n, p.min + n), a = Math.min(t.max, c.max - n, p.max - n);
					if (a - i < 2 * r - .01) continue;
					let o = Math.min(a - r, Math.max(i + r, R)), s = f + Math.min(R, o) - r - 2 * Sm, l = f + Math.max(R, o) + r + 2 * Sm;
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
function Xm(e, t) {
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
function Zm(e, t, n, r) {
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
var Qm = (e) => e.lo + (e.a0?.o ?? 0), $m = (e) => e.hi + (e.a1?.o ?? 0);
function eh(e, t) {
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
			lo: Qm(t),
			hi: $m(t)
		});
		if (e) for (let t of e.values()) {
			let e = 1e400, i = -1e400, a = /* @__PURE__ */ new Set();
			for (let n of t) e = Math.min(e, Qm(n)), i = Math.max(i, $m(n)), a.add(n.r);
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
var th = (e) => e.st.some((e) => e.pt);
function nh(e, t) {
	if (!e.rs && !t.rs) return e.r === t.r;
	if (!e.rs) return t.rs.has(e.r);
	if (!t.rs) return e.rs.has(t.r);
	for (let n of e.rs) if (t.rs.has(n)) return !0;
	return !1;
}
function rh(e, t, n, r, i, a) {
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
		let [l, u] = Im(c, n, Fm(i, e, n) ?? "top", a);
		o = Math.max(o, Math.min(t, l)), s = Math.min(s, Math.max(t, u));
	}
	return [o, s];
}
function ih(e, t, n, r) {
	let i = (e, t, n, r) => {
		let i = 0;
		for (let a of e.st) for (let e of n.st) i += Zm(a, t, e, r);
		return Math.sign(i);
	};
	for (let a of [!1, !0]) {
		let o = eh(e, a), s = o.length;
		if (s < 2) continue;
		let c = (e) => e.fx + e.st[0].o, l = (e, t) => th(e) && th(t) && Wm(e, t) ? 14 : Sm, u = new Int32Array(s), d = (e) => {
			let t = e;
			for (; u[t] !== t;) t = u[t];
			return u[e] = t, t;
		};
		for (let e = 0; e < jm; e++) {
			o.sort((e, t) => c(e) - c(t) || e.fx - t.fx || e.lo - t.lo);
			for (let e = 0; e < s; e++) u[e] = e;
			let e = [];
			for (let t = 0; t < s; t++) {
				let n = o[t], r = c(n);
				for (let i = t + 1; i < s; i++) {
					let a = o[i], s = c(a) - r;
					if (s > 14.01) break;
					if (Math.min(n.hi, a.hi) - Math.max(n.lo, a.lo) <= km || nh(n, a)) continue;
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
						i = rh(l, c(l), a, t, n, r), s.set(e, i);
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
				}), p = e.map(u), m = Xm(d, f), h = m;
				for (let e of Am) {
					let t = f.map((t) => Math.max(Math.min(t, kd), t * e)), n = m.map((e, t) => {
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
var ah = 300, oh = 2 * Sm, sh = 40, ch = 20, lh = Cm, uh = 24, dh = 20, fh = 10, ph = .5, mh = 6, hh = 30, gh = 8, _h = 8, vh = 12, yh = 6, bh = vh + 30, xh = [[
	0,
	0,
	0
]];
function Sh(e, t, n, r) {
	let i = [];
	for (let [e, n] of t.entries()) n.groupBorder || (i.push([
		n.area,
		_h,
		"solid",
		e
	]), n.labelArea && i.push([
		n.labelArea,
		_h,
		"solid",
		e
	]));
	for (let e of r) i.push([
		e,
		yh,
		"solid"
	]);
	for (let e of n) i.push([
		e.rect,
		vh,
		"zone"
	]);
	i.push([
		Wc(i.map((e) => e[0]), bh, 0),
		0,
		"box"
	]);
	let a = (e) => e.fx + e.st[0].o, o = (e) => [Math.min(...e.st.map((e) => e.lo + (e.a0?.o ?? 0))), Math.max(...e.st.map((e) => e.hi + (e.a1?.o ?? 0)))], s = (e) => e.st.some((e) => e.pt), c = (e) => e.st.flatMap((e) => [...e.e && e.as ? [e.e.from] : [], ...e.e && e.ae ? [e.e.to] : []]), l = (e) => e.st[0].e?.style, u = (e, t) => e.st.some((e) => e.a0 !== void 0 && Math.abs(e.lo + e.a0.o - t) <= .5 || e.a1 !== void 0 && Math.abs(e.hi + e.a1.o - t) <= .5), d = (e, t, n) => {
		if (n >= ah) return !0;
		let r = Math.max(e.span[0], t.span[0]), i = r + n;
		return n > 0 && u(e.item, r) && u(t.item, r) && u(e.item, i) && u(t.item, i);
	}, f = (e, t) => {
		let n = 0;
		for (let r of e.st) for (let e of t.st) {
			let t = r.lo + (r.a0?.o ?? 0), i = r.hi + (r.a1?.o ?? 0), a = e.lo + (e.a0?.o ?? 0), o = e.hi + (e.a1?.o ?? 0), s = Math.max(t, a), c = Math.min(i, o);
			if (c - s <= km) continue;
			let l = t < s - .5, u = i > c + .5, d = a < s - .5, f = o > c + .5;
			l !== u && d !== l && f !== u && (n = Math.max(n, c - s));
		}
		return n;
	};
	for (let r of [!1, !0]) {
		let u = eh(e, r).map((e) => ({
			item: e,
			span: o(e)
		})).sort((e, t) => a(e.item) - a(t.item)), p = e.flatMap((e) => e.up === r ? [] : e.st.map((t) => ({
			t,
			pos: e.fx + t.o
		}))), m = new Map(p.map(({ t: e, pos: t }) => [e, t])), h = (e, n, o = !1, s) => {
			let l = s !== void 0, { item: f, span: [h, g] } = e, _ = a(f), v = (e) => n * (e - _), y = (e) => {
				let t = v(e.lo + (e.a0?.o ?? 0)), n = v(e.hi + (e.a1?.o ?? 0));
				return t <= n ? [t, n] : [n, t];
			}, b = (e, n) => f.st.some((r) => [r.a0, r.a1].some((i) => {
				if (!i || !r.e || v(Th(i, r)) <= n) return !1;
				let a = t[i === r.a0 == (r.td === 1) ? r.e.from : r.e.to].station, o = a.x + a.width / 2, s = a.y + a.height / 2;
				return o > e.x && o < e.x + e.width && s > e.y && s < e.y + e.height;
			})), x = 1e400, S = o ? c(f) : [];
			for (let e of S) {
				let { station: n, groupBorder: i } = t[e];
				if (i) {
					let e = r ? i.x : i.y, t = e + (r ? i.width : i.height);
					x = Math.min(x, v(f.fx) + fh), x = Math.min(x, Math.max(v(e), v(t)) - vh);
				} else {
					let e = r ? n.x + n.width / 2 : n.y + n.height / 2;
					x = Math.min(x, v(e) + fh);
				}
			}
			let C = [], w = c(f);
			for (let [e, t, n, a] of i) {
				let i = n === "zone", o = r ? e.y : e.x, c = o + (r ? e.height : e.width);
				if (c < h - t || o > g + t) continue;
				let u = v(r ? e.x : e.y), d = v(r ? e.x + e.width : e.y + e.height);
				if (l && i && Math.abs(Math.max(u, d)) <= ph) continue;
				let f = l && i && Math.abs(Math.min(u, d)) <= ph ? -1 : Math.min(u, d);
				if (n === "solid" && f < 0 && Math.max(u, d) > 0 && Math.min(c, g) - Math.max(o, h) > .5 && !w.includes(a)) {
					x = Math.min(x, 0);
					continue;
				}
				let p = f < 0 ? Math.max(u, d) : f;
				i && f >= 0 && o <= h - t && c >= g + t && b(e, f + t) && (C.push(f), p = Math.max(u, d)), p >= 0 && (x = Math.min(x, i && s !== void 0 ? Math.max(p - t, (p - s) / 2) : p - t));
			}
			for (let e of f.st) for (let n of [e.a0, e.a1]) {
				if (!n?.pt || !e.e) continue;
				let i = n === e.a0 == (e.td === 1), a = (n === e.a0 ? e.lo : e.hi) + n.o, o = n.a0 === e ? n.hi : n.lo, s = kh(r ? {
					x: o,
					y: a
				} : {
					x: a,
					y: o
				}, r ? {
					x: _,
					y: a
				} : {
					x: a,
					y: _
				}, t[i ? e.e.from : e.e.to]), c = v(r ? s.x : s.y), l = i && !e.e.bothWays ? lh : uh;
				c > 0 && (x = Math.min(x, c - l));
			}
			for (let t of u) {
				let n = v(a(t.item)), r = Math.min(g, t.span[1]) - Math.max(h, t.span[0]);
				if (n > .01 && r > 0) {
					let i = l ? oh : sh;
					x = Math.min(x, n - (d(e, t, r) ? i : Sm)), S.length > 0 && c(t.item).some((e) => S.includes(e)) && (x = Math.min(x, n - 14));
				}
			}
			for (let { t: e, pos: t } of p) {
				if (t < h - .5 || t > g + .5) continue;
				let n = v(e.lo + (e.a0?.o ?? 0)), r = v(e.hi + (e.a1?.o ?? 0)), i = Math.max(n, r), a = Math.min(n, r);
				l && i > .01 && Math.abs(a) <= ph && !f.st.some((t) => t.a0 === e || t.a1 === e) && !(e.e && (e.as && w.includes(e.e.from) || e.ae && w.includes(e.e.to))) ? x = Math.min(x, 0) : i > .01 && (x = Math.min(x, (a < .01 ? i : a) - lh));
			}
			for (let e of f.st) for (let t of [e.a0, e.a1]) {
				let n = t && m.get(t);
				if (!t || n === void 0 || v(Th(t, e)) >= 0) continue;
				let r = t.e?.style, i = Eh(p.flatMap(({ t: e, pos: t }) => e.e?.style === r && Math.abs(t - n) < .5 ? [y(e)] : []));
				for (let { t: e, pos: t } of p) {
					let a = Math.abs(t - n);
					if (e.e?.style !== r || a < .5 || a >= oh || f.st.some((t) => t.a0 === e || t.a1 === e)) continue;
					let [o, s] = y(e);
					if (s <= 0) continue;
					let c = dh - i.reduce((e, [t, n]) => e + Dh(t, n, o, s), 0);
					if (c < 0) continue;
					let l = Math.max(0, o);
					for (let [e, t] of [...i.filter(([, e]) => e > l), [s, s]]) {
						let n = Math.min(e, s) - l;
						if (n > c) {
							x = Math.min(x, l + c);
							break;
						}
						if (c -= Math.max(0, n), l = Math.max(l, t), l >= s) break;
					}
				}
			}
			let T = [[
				0,
				Math.max(0, x),
				0
			]];
			for (let e of C) {
				let t = e - vh, n = e + vh;
				T = T.flatMap(([e, r, i]) => {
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
			return T[0]?.[0] === 0 ? T : [...xh, ...T];
		}, g = [];
		u.forEach((e, t) => {
			for (let n = t + 1; n < u.length; n++) {
				let t = u[n], r = a(t.item) - a(e.item);
				if (r >= oh) break;
				if (!(r <= .5 || l(e.item) !== l(t.item) || nh(e.item, t.item))) {
					if (!s(e.item) || !s(t.item)) {
						let n = Math.min(e.span[1], t.span[1]) - Math.max(e.span[0], t.span[0]);
						d(e, t, n) && g.push([
							e,
							t,
							n,
							!1
						]);
					} else {
						let n = f(e.item, t.item);
						n > 0 && g.push([
							e,
							t,
							n,
							!0
						]);
					}
				}
			}
		}), g.sort((e, t) => t[2] - e[2]);
		for (let [e, t, , n] of g) {
			let [r, i] = a(e.item) <= a(t.item) ? [e, t] : [t, e], o = a(i.item) - a(r.item);
			if (o >= oh) continue;
			let c = sh - o, [l, u] = wh(n || !s(r.item) ? h(r, -1, n) : xh, n || !s(i.item) ? h(i, 1, n) : xh, c);
			if (!(o + l + u < ch)) {
				for (let e of r.item.st) e.o -= l;
				for (let e of i.item.st) e.o += u;
			}
		}
		if (n.length !== 0) for (let e of u) {
			let i = a(e.item), [o, c] = e.span, l, u;
			for (let { rect: e } of n) {
				let t = r ? e.y : e.x, n = t + (r ? e.height : e.width);
				if (Math.min(c, n) - Math.max(o, t) < hh) continue;
				let a = r ? e.x : e.y;
				for (let t of [a, a + (r ? e.width : e.height)]) Math.abs(i - t) < mh && (l === void 0 || Math.abs(i - t) < Math.abs(i - l)) && (l = t, u = e);
			}
			if (l === void 0 || !u) continue;
			let d = s(e.item), f = Sm - Math.abs(i - l), p = Math.abs(i - l) > ph ? [Math.sign(i - l)] : (() => {
				let n = Ch(e.item, l, r, t), i = r ? u.x + u.width / 2 : u.y + u.height / 2, a = n === 0 ? Math.sign(l - i) || 1 : n;
				return [a, -a];
			})();
			for (let t of p) {
				let n = h(e, t, d, Math.abs(i - l))[0][1], r = Math.min(f, n);
				if (!(Math.abs(i - l) + r < gh)) {
					for (let n of e.item.st) n.o += t * r;
					break;
				}
			}
		}
	}
}
function Ch(e, t, n, r) {
	let i = 0, a = 0;
	for (let o of e.st) if (i += o.ln, o.e) for (let e of [o.e.from, o.e.to]) {
		let { station: i } = r[e], o = n ? i.x + i.width / 2 : i.y + i.height / 2;
		Math.abs(o - t) > 1 && (a += Math.sign(o - t));
	}
	return Math.sign(i) || Math.sign(a);
}
function wh(e, t, n) {
	let r = (e, [t, n]) => Math.min(Math.max(e, t), n), i = [0, 0], a;
	for (let o of e) for (let e of t) {
		let t = r(n - r(n / 2, e), o), s = r(n - t, e), c = t + s, l = [
			n - Math.min(c, n),
			o[2] + e[2],
			c,
			Math.abs(t - s)
		];
		(!a || Oh(l, a)) && (i = [t, s], a = l);
	}
	return i;
}
function Th(e, t) {
	return e.a0 === t ? e.hi + (e.a1?.o ?? 0) : e.lo + (e.a0?.o ?? 0);
}
function Eh(e) {
	let t = [];
	for (let [n, r] of [...e].sort((e, t) => e[0] - t[0])) {
		let e = t[t.length - 1];
		e && n <= e[1] ? e[1] = Math.max(e[1], r) : t.push([n, r]);
	}
	return t;
}
function Dh(e, t, n, r) {
	return Math.max(0, Math.min(t, r) - Math.max(e, n));
}
function Oh(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n] - t[n];
		if (r < -1e-9) return !0;
		if (r > 1e-9) return !1;
	}
	return !1;
}
function kh(e, t, n) {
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
function Ah(e) {
	let t = new Int32Array(e.length);
	for (let n = 1; n < e.length; n++) {
		let r = e[n - 1], i = e[n];
		t[n] = i - r < .2 && i.toFixed(1) === r.toFixed(1) ? t[n - 1] : n;
	}
	return t;
}
function jh(e, t, n, r, i, a, o, s) {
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
function Mh(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n.a0 = n.td === 1 ? e[t - 1] : e[t + 1], n.a1 = n.td === 1 ? e[t + 1] : e[t - 1];
	}
}
function Nh(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = (e, t, n, a, o) => {
		let s = r[e];
		if (!t || !s || s.groupBorder || s.station.width !== s.station.height) return;
		let c = a.x === o.x, l = Fm(t, !(n & 1), c);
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
function Ph(e, t) {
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
function Fh(e, t) {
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
function Ih(e, t, n, r, i, a, o, s, c, l) {
	let u = s.filter((e) => e.hasLoop && !e.groupBorder), d = s.length + 1, f = /* @__PURE__ */ new Set();
	for (let e of o.values()) {
		if (!e.style) continue;
		let t = +(e.style === "dashed");
		f.add((e.from * d + e.to) * 2 + t), e.bothWays && f.add((e.to * d + e.from) * 2 + t);
	}
	let p = 1, m = () => p++, h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Set(), v, y = (e) => {
		let { stage: t, top: n, side: r } = g.get(e), i = (e, n, r) => t[e] === 5 ? Mm : t[e] === n || t[e] === n + 1 ? r - Nm[t[e] - n] : 1e400;
		h.set(e, [
			i(0, 3, n[0]),
			i(1, 3, n[1]),
			i(0, 1, r[0]),
			i(1, 1, r[1])
		]);
	};
	for (let e = 0;; e++) {
		for (let e of i) Ym(e, a, s, u, f, d, c, l, m, h, i);
		ih(i, s, l, h), Sh(i, s, c, l);
		let o = Nh(t, n, r, s);
		v ??= o;
		let p = !1, b = /* @__PURE__ */ new Set();
		for (let [t, n] of o) {
			let r = Ph(t, n), i = g.get(t);
			if (_.has(t) && i) {
				let e = Fh(v.get(t), n);
				for (let n of [0, 1]) i.stage[n] < 1 || i.stage[n] >= 6 || (e || r[n][0] !== 0) && (i.stage[n]++, i.stage[n] < 6 && b.add(t), p = !0);
				y(t);
			}
			if (e < Pm) for (let e of [0, 1]) {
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
		l[0] = kh(l[0], l[1], s[a.from]), l[u] = kh(l[u], l[u - 1], s[a.to]), b.set(e[i], {
			points: l,
			shared: o.map((e) => e.sh)
		});
	}
	return b;
}
function Lh(e, t, n) {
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
function Rh(e, t, n, r, i = [], a = []) {
	let { xs: o, ys: s, W: c } = t, l = new Map(n.map((e) => [e.id, e])), u = Ah(o), d = Ah(s), f = Array(o.length), p = Array(s.length), m = [], h = [], g = [], _ = [], v = [], y = [];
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
			let n = x[t], o = x[t + 1], s = n.x === o.x, c = a[t], l = b[t], h = a[t + 1], g = b[t + 1], _ = jh(e, r, x, t, s ? c : l, i[t], s ? Math.min(l, g) : Math.min(c, h), s ? Math.max(l, g) : Math.max(c, h));
			S.push(_);
			let v = s ? u[c] : d[l], y = s ? f : p, C = y[v];
			C ? C.st.push(_) : (C = {
				up: s,
				fx: s ? n.x : n.y,
				st: [_]
			}, y[v] = C, m.push(C));
		}
		Mh(S), v.push(S);
	}
	return Lh(g, v, y), Ih(h, _, v, y, m, (e, t, n) => {
		if (e.r === t.r || e.fx !== t.fx) return 0;
		let r = Math.max(e.li, t.li);
		if (r >= Math.min(e.xi, t.xi)) return 0;
		let i = e.r > t.r, a = i ? t : e, o = i ? e : t, s = a.td === 1 ? a.k0 + (r - a.li) : a.k0 + (a.xi - r - 1), l = o.td === 1 ? o.k0 + (r - o.li) : o.k0 + (o.xi - r - 1), { left: u } = Rm(g[a.r], g[o.r], s, l, c), d = (n ? a.td === -1 : a.td === 1) ? u : -u;
		return i ? -d : d;
	}, l, r, i, a);
}
// src/scene/route.ts
function zh(e, t) {
	return e.bothWays ? "none" : t ? "in" : "out";
}
var Bh = 3;
function Vh(e, t) {
	let n = Id(e[t.from]), r = Id(e[t.to]);
	return Math.abs(n.x - r.x) + Math.abs(n.y - r.y);
}
function Hh(e, t, n, r) {
	let i = ff(e, t, n, r, !0), a = new xm(i, e, t.length, r), o = r.map((t) => Vh(e, t)), s = [...r.keys()].sort((e, t) => o[e] - o[t]), c = /* @__PURE__ */ new Map();
	for (let e of s) {
		let t = a.find(e);
		t && (a.put(e, t), c.set(e, t));
	}
	let l = !0;
	for (let e = 0; l && e < Bh; e++) {
		l = !1;
		for (let [e, t] of c) {
			a.take(e, t);
			let n = a.find(e, t);
			a.put(e, n ?? t), n && (c.set(e, n), l = !0);
		}
	}
	let u = () => Rh(new Map([...c].map(([e, t]) => [r[e].id, t])), i, r, e, t, n), d = u(), f = new Map(r.map((e, t) => [e.id, t]));
	for (let e = dd(Uh(d, r)); e.length > 0;) {
		let t = /* @__PURE__ */ new Set(), n, o = e;
		for (let { first: s, later: l, line: d, firstLine: p } of e) for (let e of [l, s]) {
			let l = e === s && p ? p : d, m = l.axis === "h", h = f.get(e.id), g = c.get(h);
			if (!g) continue;
			let _ = {
				level: m,
				line: Wh(i, g, m, l.at)
			}, v = `${h} ${m} ${_.line}`;
			if (_.line < 0 || t.has(v)) continue;
			t.add(v), a.take(h, g), a.close(h, _);
			let y = a.find(h);
			if (a.open(h, _), a.put(h, g), !y) continue;
			c.set(h, y);
			let b = u();
			c.set(h, g);
			let x = dd(Uh(b, r));
			x.length >= o.length || (n = {
				i: h,
				way: y,
				close: _,
				rails: b
			}, o = x);
		}
		if (!n) break;
		a.take(n.i, c.get(n.i)), a.close(n.i, n.close), a.put(n.i, n.way), c.set(n.i, n.way), d = n.rails, e = o;
	}
	return d;
}
function Uh(e, t) {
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
function Wh(e, t, n, r) {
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
function Gh(e, t) {
	let n = e.icon ? En(e.rect, e.icon) : e.rect, r = t.icon ? En(t.rect, t.icon) : t.rect, i = {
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
var Kh, qh;
function Jh(e) {
	qh = e;
}
function Yh(e) {
	let t = 0x811c9dc5, n = 0x9747b28c;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 0x5bd1e995);
	}
	return `${(t >>> 0).toString(36)}.${(n >>> 0).toString(36)}`;
}
var Xh = /* @__PURE__ */ new WeakMap();
function Zh(e) {
	let t = Xh.get(e);
	if (t) return t;
	let n = Xt(e), r = Vt(e.groups), i = Vt(e.nodes), a = new Map(e.nodes.map((e) => [e.id, e])), o = Zt(e), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = (e, t, n) => {
		let r = e.get(t);
		n && (!r || n.length > r.length) && e.set(t, n);
	};
	for (let t of e.steps) if (o.size > 0) {
		for (let e of t.statics) e.from === e.to && (l(s, e.from, e.label), l(c, e.from, e.label));
		for (let e of t.animations) e.from === e.to && l(c, e.from, e.label);
	}
	let u = /* @__PURE__ */ new Map();
	for (let t of e.groups) u.set(t.id, Gt(r, r.get(t.id)).length);
	return t = {
		c: n,
		gp: r,
		np: i,
		dn: a,
		lp: o,
		ll: s,
		la: c,
		gd: u
	}, Xh.set(e, t), t;
}
function Qh(e) {
	return Zh(e).c;
}
function $h(e) {
	return e ? `${e.x},${e.y},${e.width},${e.height}` : "";
}
function eg(e, t, n, r) {
	return [
		`N${e.length}`,
		...e.map((e) => `${$h(e.station)}|${$h(e.area)}|${$h(e.labelArea)}|${+!!e.hasLoop}|${$h(e.badge)}|${$h(e.groupBorder)}|${e.mountedAxis ?? ""}`),
		`G${t.length}`,
		...t.map((e) => `${$h(e.rect)}:${e.depth}`),
		`W${n.length}`,
		...n.map($h),
		`E${r.length}`,
		...r.map((e) => `${e.id}:${e.from}>${e.to}:${+!!e.contained}:${+!!e.bothWays}:${e.style ?? ""}${[...e.home].map((e) => `,${e}`).join("")}`)
	].join(";");
}
function tg(...e) {
	let t = eg(...e), n = qh;
	n && (qh = void 0);
	let r = n ? Yh(t) : "";
	if (Kh?.key !== t) {
		let i = n?.[r];
		Kh = {
			key: t,
			found: i ? new Map(Object.entries(i).map(([e, [t, n]]) => [e, {
				points: Array.from({ length: t.length / 2 }, (e, n) => ({
					x: t[2 * n],
					y: t[2 * n + 1]
				})),
				shared: [...n].map((e) => e === "1")
			}])) : Hh(...e)
		};
	}
	return Kh.found;
}
function ng(e, t, n, r) {
	let i = Zh(e), a = new Map(n.map((e, t) => [e.id, t])), o = e.groups.flatMap((e) => {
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
		return t = Gt(l, n).flatMap((e) => s.get(e) ?? []), m.set(e, t), t;
	}, g = [], _ = /* @__PURE__ */ new Map();
	r.forEach((e, t) => {
		if (e.from === e.to) return;
		let n = a.get(e.from), r = a.get(e.to);
		if (n === void 0 || r === void 0) return;
		let i = `c${t}`, o = qt(e.from, e.to), s = h(e.from), c = h(e.to), l = new Set(c), u = s.find((e) => l.has(e)), d = u === void 0 ? /* @__PURE__ */ new Set([...s, ...c]) : /* @__PURE__ */ new Set([...s.slice(0, s.indexOf(u) + 1), ...c.slice(0, c.indexOf(u) + 1)]);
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
	let v = dl(e, t), y = mu(new Set([...f].filter((e) => c.has(e))), c, l, n, v, i.la), b = f.size > 0 ? gu(f, n, a, c, y) : [], x = [];
	for (let [e, t] of i.ll) {
		let r = n[a.get(e) ?? -1];
		r && x.push(_l(t, fu(Cl(En(r.rect, r.icon), 0))));
	}
	for (let [e, t] of y) {
		let n = i.la.get(e);
		n && x.push(_l(n, fu(t)));
	}
	let S = [...n.map((e) => {
		let n = En(e.rect, e.icon), r = Zc(e, n), i, a = d.get(e.id);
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
			labelArea: nl(e, r, n),
			hasLoop: f.has(e.id),
			badge: gl(e, r, n),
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
	], T = tg(S, C, w, g), E = /* @__PURE__ */ new Map(), D = (e) => {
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
				route: Gh(n, r),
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
			d: [...v.map(ll), ...x.map(ol)]
		},
		groupRects: c,
		loopNodes: f,
		groupLoops: y
	};
}
var rg = class {
	#e;
	constructor(e, t, n, r) {
		this.#e = ng(e, t, n, r ?? Qh(e));
	}
	railOf(e, t) {
		if (e.id === t.id) return e.icon ? Cl(En(e.rect, e.icon), 0) : this.#e.groupLoops.get(e.id) ?? Tl(e.rect);
		let n = this.#e.rails.get(qt(e.id, t.id));
		return n ? n.canonFrom === e.id ? n.route : Ll(n.route) : Gh(e, t);
	}
	attachLabels(e, t, n = [], r = []) {
		if (!e.some((e) => e.label)) return;
		let i = new Map(t.map((e) => [e.id, e])), a = [], o = [], s = [], c = e.map((e) => {
			if (e.from === e.to) {
				if (e.label) {
					let t = i.get(e.from), n = t ? Cl(En(t.rect, t.icon), 0) : this.#e.groupLoops.get(e.from);
					if (n) {
						e.labelAt = ql(e.label, fu(n), this.#e.rails.values());
						let t = _l(e.label, e.labelAt);
						o.push(t), s.push(ol(t));
					}
				}
				return;
			}
			if (!("points" in e.path) || (a.push(e.path), !e.label)) return;
			let t = this.#e.rails.get(qt(e.from, e.to)), n = t ? t.canonFrom === e.from ? t.shared : [...t.shared].reverse() : [];
			return {
				label: e.label,
				rail: e.path,
				shared: n
			};
		});
		if (!this.#e.sw && this.#e.le) {
			let { n: e, g: t, w: n, d: r } = this.#e.le;
			this.#e.sw = [...e.flatMap(il), ...n], this.#e.sd = r, this.#e.gb = t.flatMap(({ rect: { x: e, y: t, width: n, height: r } }) => {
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
			s.push(...sl(e));
			let t = hl(e);
			o.push(...t), s.push(...t);
		}
		for (let e of r) o.push(Gl(e, 2)), s.push(e);
		let l = this.#e.sw ?? [], u = uu(c, o.length > 0 ? [...l, ...o] : l, [...this.#e.sd ?? [], ...s], a, this.#e.gb ?? [], n);
		e.forEach((e, t) => {
			let n = u[t];
			n && (e.labelAt = n);
		});
	}
}, ig = /* @__PURE__ */ new WeakMap();
function ag(e, t) {
	return !e || !t ? 0 : e.y === t.y ? e.x === t.x ? 0 : e.x < t.x ? 1 : 2 : e.y < t.y ? 4 : 8;
}
function og(e, t) {
	return e.some((n, r) => {
		let i = e[r + 1];
		return i !== void 0 && Math.max(n.x, i.x) > t.x && Math.min(n.x, i.x) < t.x + t.width && Math.max(n.y, i.y) > t.y && Math.min(n.y, i.y) < t.y + t.height;
	});
}
function sg(e, t, n) {
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r];
		for (let e = 1; e < t.length; e++) {
			let r = t[e - 1], o = t[e], s = Math.max(Math.min(i.x, a.x), Math.min(r.x, o.x), n.x), c = Math.min(Math.max(i.x, a.x), Math.max(r.x, o.x), n.x + n.width), l = Math.max(Math.min(i.y, a.y), Math.min(r.y, o.y), n.y), u = Math.min(Math.max(i.y, a.y), Math.max(r.y, o.y), n.y + n.height);
			if (i.y === a.y && r.y === o.y && i.y === r.y && l <= u && s < c || i.x === a.x && r.x === o.x && i.x === r.x && s <= c && l < u) return !0;
		}
	}
	return !1;
}
function cg(e, t) {
	let n = t.map((e, t) => t), r = (e) => {
		let t = e;
		for (; n[t] !== t;) t = n[t];
		return t;
	}, i = t.length;
	for (let a = 1; a < t.length; a++) for (let o = 0; o < a; o++) {
		let s = r(a), c = r(o);
		s !== c && sg(t[a], t[o], e) && (n[s] = c, i--);
	}
	return i;
}
function lg(e, t, n) {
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
	Jh(void 0);
	let s = Qh(e), c = new rg(e, t, r, s), l = (e) => i.get(e) ?? a.get(e), u = [], d = [];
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
		let e = ig.get(n);
		e || (e = new Set(n.map(([e, t]) => `${e} > ${t}`)), ig.set(n, e));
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
			a.set(s, (a.get(s) ?? 0) | ag(o[0], o[1])), r.set(c, (r.get(c) ?? 0) | ag(o[l - 1], o[l]));
		}
		f = ln(t);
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
		for (let { id: e, rect: t } of a.values()) !r.has(e) && og(n.points, t) && h.set(e, [...h.get(e) ?? [], n.points]);
	}
	for (let [e, t] of h) m += cg(a.get(e).rect, t);
	return {
		...fn(u),
		zonesPassed: m,
		misread: ud(d).length,
		...n ? {
			flowAgainst: f,
			flowTurns: p
		} : {}
	};
}
// src/scene/registerLayoutEvaluator.ts
$t(lg);
// src/scene/stepState.ts
function ug(e, t) {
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
function dg(e) {
	let t = [];
	for (let n of e) n.parallel && t.length > 0 ? t[t.length - 1] = t.at(-1) + 1 : t.push(1);
	return t.length < 2 ? e.map(() => void 0) : t.flatMap((e, t) => Array.from({ length: e }, (n, r) => te(t, r, e)));
}
// src/skill/lines.ts
function fg(t) {
	return e(t, "utf8").replace(/^﻿/, "");
}
function pg(e) {
	return e instanceof Error && "code" in e && typeof e.code == "string" && e.code.startsWith("ERR_PARSE_ARGS_");
}
function mg(e, t) {
	try {
		process.exitCode = t();
	} catch (t) {
		if (!pg(t)) throw t;
		console.error(t.message.split(". ")[0]), console.error(e), process.exitCode = 2;
	}
}
var hg = (e) => e.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, (e) => /^\t+$/.test(e) ? e : " ");
function gg(e, t) {
	let n = Number.isNaN(t) ? 0 : Math.max(0, Math.min(e.length, Math.trunc(t))), r = n === 0 ? 1 : n - e.lastIndexOf("\n", n - 1);
	return `${k(e, n)}:${r}`;
}
function _g(e, t, n) {
	return hg(`${e}:${gg(t, n.from)}: ${n.severity} ${n.code}: ${kt(n)}`);
}
// src/skill/outline.ts
var vg = (e) => e.response ? e.style === "dashed" ? "<.." : "<--" : e.direction === "bidirectional" ? e.style === "dashed" ? "<.>" : "<->" : e.style === "dashed" ? "..>" : "-->", yg = (e) => e.response ? `${e.to} ${vg(e)} ${e.from}` : `${e.from} ${vg(e)} ${e.to}`, bg = 1, xg = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
function Sg(e, t) {
	let n = [...new Set(e)].sort((e, t) => e - t), [r = 0] = n, i = n[n.length - 1] ?? r;
	return n.length === 1 ? `${t} ${r}` : i - r + 1 === n.length ? `${t}s ${r} to ${i}` : `${t}s ${n.slice(0, -1).join(", ")} and ${i}`;
}
var Cg = (e) => ({
	x: Math.round(e.x + e.width / 2),
	y: Math.round(e.y)
});
function wg(e) {
	return [...new Set(e.map(Math.round))].sort((e, t) => e - t);
}
function Tg(e, t, n, r, i) {
	if (e.length === 0 || t.length === 0) return "";
	let a = e.flatMap((e) => n[t.indexOf(e)] ?? []);
	if (a.length === e.length) return `, ${i} its ${Sg(a, r)}`;
	let [o] = e, s = o === void 0 || e.length > 1 ? -1 : t.findIndex((e) => e > o);
	return s > 0 ? `, between its ${r}s ${n[s - 1]} and ${n[s]}` : "";
}
var Eg = (e, t) => e.length === 1 && t.length === 1 && e[0] === t[0], Dg = (e, t, n, r) => Math.min(e + t, n + r) - Math.max(e, n) >= Math.min(t, r) / 2, Og = (e, t) => Dg(e.y, e.height, t.y, t.height), kg = (e, t) => Dg(e.x, e.width, t.x, t.width);
function Ag(e, t) {
	let { rect: n } = e, r = t.filter((t) => t !== e), i = (e, t) => [...e].sort((e, n) => t(e.rect) - t(n.rect))[0], a = r.filter((e) => Og(n, e.rect)), o = r.filter((e) => kg(n, e.rect)), s = i(a.filter((e) => e.rect.x + e.rect.width <= n.x + bg), (e) => n.x - (e.x + e.width)), c = i(a.filter((e) => e.rect.x >= n.x + n.width - bg), (e) => e.x - (n.x + n.width)), l = i(o.filter((e) => e.rect.y + e.rect.height <= n.y + bg), (e) => n.y - (e.y + e.height)), u = i(o.filter((e) => e.rect.y >= n.y + n.height - bg), (e) => e.y - (n.y + n.height)), d = (t, n) => t.grid ? `${n} ${t.name}${Tg(e.ys, t.grid.ys, t.grid.rows, "row", "level with")}` : `${n} ${t.name}${Eg(e.ys, t.ys) ? ", level" : ""}`, f = (t, n, r) => t.grid ? `${n} ${t.name}${Tg(e.xs, t.grid.xs, t.grid.columns, "column", r)}` : `${Eg(e.xs, t.xs) ? "straight " : ""}${n} ${t.name}`, p = [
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
function jg(e, t, n) {
	let r = e.flatMap((e) => {
		let n = t[e.id];
		return n ? [{
			node: e,
			...Cg(n)
		}] : [];
	}), i = wg(r.map((e) => e.x)), a = wg(r.map((e) => e.y)), o = i.map((e) => n.xs.indexOf(e) + 1), s = a.map((e) => n.ys.indexOf(e) + 1), c = new Map(r.map((e) => [e.node.id, o[i.indexOf(e.x)] ?? 0])), l = new Map(r.map((e) => [e.node.id, s[a.indexOf(e.y)] ?? 0])), u = a.map((e) => i.map((t) => {
		let n = r.find((n) => n.x === t && n.y === e);
		return n ? `${n.node.id}${n.node.visible ? "" : " (hidden)"}` : "-";
	})), d = [["column", ...o.map(String)], ...u.map((e, t) => [`row ${s[t]}`, ...e])], f = d[0]?.map((e, t) => Math.max(...d.map((e) => e[t]?.length ?? 0))), p = d.map((e) => e.map((e, t) => e.padEnd(f?.[t] ?? 0)).join(" | ").trimEnd());
	return {
		size: `${xg(i.length, "column")} x ${xg(a.length, "row")}`,
		lines: p,
		xs: i,
		ys: a,
		columns: o,
		rows: s,
		columnOf: c,
		rowOf: l
	};
}
function Mg(e) {
	if (!ga(e)) return [];
	let t = Ja(e);
	if (t.length <= 1) return t;
	let n = new Map(e.groups.map((e, t) => [e.id, t])), r = (e) => Math.min(...e.members.map((e) => n.get(e) ?? 2 ** 53 - 1));
	return [...t].sort((e, t) => r(e) - r(t));
}
function Ng(e, t) {
	if (!e.isParallelSiblings) return "template";
	let n = e.members.map((e) => t.groups[e]).filter((e) => e !== void 0), r = n[0];
	if (!r || n.length !== e.members.length || n.some((e, t) => n.some((n, r) => t < r && On(e, n)))) return "unaligned";
	let i = (e, t) => Math.abs(e - t) <= bg;
	return n.every((e) => i(e.y, r.y) && i(e.height, r.height)) ? "aligned row" : n.every((e) => i(e.x, r.x) && i(e.width, r.width)) ? "aligned column" : "unaligned";
}
function Pg(e, t) {
	let n = Mg(e);
	if (n.length === 0) return [];
	let r = [], i = (e, t) => t.nodeSlots.map((t) => e.members.map((e) => t.memberNodes.get(e) ?? "(empty)").join(" = ")).join(", "), a = (e, t, n) => {
		let o = "  ".repeat(n);
		for (let s of t.childGroupSlots) {
			let t = e.members.map((e) => s.memberGroups.get(e) ?? "(empty)").join(" = "), c = i(e, s), l = s.childGroupSlots.length > 0;
			r.push(c ? `${o}subgroup (${t}): ${c}` : l ? `${o}subgroup (${t}):` : `${o}subgroup (${t}): (empty)`), a(e, s, n + 1);
		}
	};
	for (let e of n) {
		let n = Ng(e, t), o = i(e, e.mapping.rootSlot), s = e.mapping.rootSlot.childGroupSlots.length > 0, c = `like (${e.members.join(", ")}) [${n}]`;
		r.push(o ? `${c}: ${o}` : s ? `${c}:` : `${c}: (empty)`), a(e, e.mapping.rootSlot, 1);
	}
	return r;
}
function Fg(e) {
	if (e.nodes.length === 0) return [];
	let t = xc(e), n = [], r = Ht(e.groups), i = (e) => `"${e.label || e.id}"`, a = e.nodes.flatMap((e) => t.nodes[e.id] ?? []).map(Cg), o = {
		xs: wg(a.map((e) => e.x)),
		ys: wg(a.map((e) => e.y))
	};
	if (r.length === 0) {
		let r = jg(e.nodes, t.nodes, o);
		n.push(`no zones, ${r.size}`, ...r.lines.map((e) => `  ${e}`));
	} else {
		n.push(`${xg(o.xs.length, "column")} x ${xg(o.ys.length, "row")} in all, numbered from the left and from the top across the whole diagram`);
		let a = Vt(e.groups), s = (t) => e.nodes.filter((e) => Gt(a, e.parentId).includes(t)), c = [...r.flatMap((e) => {
			let n = t.groups[e.id];
			if (!n) return [];
			let r = s(e.id), a = r.length > 0 ? jg(r, t.nodes, o) : void 0, c = `zone ${i(e)} (${e.id})`;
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
			let { x: r, y: i } = Cg(n), a = `node ${e.id}, outside every zone, column ${o.xs.indexOf(r) + 1}, row ${o.ys.indexOf(i) + 1}`;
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
			let t = Ag(e, c);
			n.push(`${e.title}${e.grid ? `, ${e.grid.size}` : ""}${t ? `: ${t}` : ""}`);
		}
		for (let t of c) {
			let { grid: r } = t;
			if (t.zone && r) {
				n.push(`nodes of ${t.name} (${t.zone.id}):`), n.push(...r.lines.map((e) => `  ${e}`));
				for (let o of e.groups) {
					if (o.id === t.zone.id || !Gt(a, o.id).includes(t.zone.id)) continue;
					let c = s(o.id).flatMap((e) => r.columnOf.get(e.id) ?? []), l = s(o.id).flatMap((e) => r.rowOf.get(e.id) ?? []);
					if (c.length === 0) continue;
					let u = e.groups.find((e) => e.id === o.parentId), d = u && u.id !== t.zone.id ? i(u) : "it";
					n.push(`  inside ${d}, zone ${i(o)} (${o.id}): ${Sg(c, "column")}, ${Sg(l, "row")}`);
				}
			}
		}
	}
	let s = Wt(e), c = Ut(e.groups), l = (e) => s.get(e) ?? c.get(e), u = (t) => {
		let n = t === void 0 ? void 0 : e.groups.find((e) => e.id === t);
		return n ? i(n) : void 0;
	}, d = Vt(e.groups), f = Vt(e.nodes), p = (t, n) => {
		let r = (e) => Gt(d, d.has(e) ? d.get(e) : f.get(e)), i = r(n).includes(t) ? t : r(t).includes(n) ? n : void 0;
		return i === void 0 ? void 0 : e.groups.find((e) => e.id === i);
	};
	for (let r of Xt(e)) {
		let [e] = fc([[r.from, r.to]], t);
		if (r.from === r.to || !e) continue;
		let a = Math.round(e.bx - e.ax), o = Math.round(e.by - e.ay), s = a > 0 ? "right" : "left", c = p(r.from, r.to), d = c ? `inside ${i(c)}` : Math.abs(o) < bg ? `${s}, level` : Math.abs(a) < bg ? `straight ${o > 0 ? "down" : "up"}` : `${o > 0 ? "down" : "up"} and ${s}`, [f, m] = [l(r.from), l(r.to)], [h, g] = [u(f), u(m)];
		h !== void 0 && h === g && ([h, g] = [`${h} (${f})`, `${g} (${m})`]);
		let _ = f === m ? "" : h && g ? `, from ${h} into ${g}` : g ? `, into ${g}` : `, out of ${h}`;
		n.push(`${r.from} ${vg(r)} ${r.to}: ${d}${_}`);
	}
	return n.push(...Pg(e, t)), n;
}
// src/skill/layoutReport.ts
var Ig = 4, Lg = 1.5, Rg = 3, zg = 10, Bg = (e) => new Set(e).size, Vg = (e) => Bg(e.map((e) => Cg(e).x)), Hg = (e) => Bg(e.map((e) => Cg(e).y)), Ug = (e) => `${Vg(e)} x ${Hg(e)}`, Wg = (e, t) => e >= t ? `${(e / t).toFixed(1)} : 1` : `1 : ${(t / e).toFixed(1)}`;
function Gg(e, t) {
	let n = Wt(e), r = Ut(e.groups), i = Ht(e.groups), a = new Map([...i.map((e, t) => [e.id, t]), ...e.nodes.map((e, t) => [e.id, i.length + t])]), o = (e) => a.get(e) ?? 0, s = new Map(i.map((e) => [e.id, `"${e.label || e.id}"`])), c = (e) => s.get(e) ?? e, l = (e) => {
		let t = (e) => n.get(e) ?? r.get(e) ?? e, [i = "", a = ""] = [t(e.from), t(e.to)].sort((e, t) => o(e) - o(t));
		return {
			key: Kt(i, a),
			rank: [o(i), o(a)],
			text: i === a ? c(i) : `${c(i)}–${c(a)}`
		};
	}, u = /* @__PURE__ */ new Map();
	for (let [e, n] of t) {
		let [t, r] = [l(e), l(n)].sort((e, t) => e.rank[0] - t.rank[0] || e.rank[1] - t.rank[1]);
		if (!t || !r) continue;
		let i = Kt(t.key, r.key), a = u.get(i);
		a ? a.count++ : u.set(i, {
			zones: `${t.text} × ${r.text}`,
			count: 1
		});
	}
	return [...u.values()].sort((e, t) => t.count - e.count);
}
function Kg(e, t, n) {
	let r = (t, n) => e.find((e) => e.from === t && e.to === n || e.from === n && e.to === t), i = (e, t) => r(e, t)?.animated === !1, a = r(t.from, t.to), o = a ? vg(a) : "-->", s = t.loop.slice(1).map((e, n) => i(t.loop[n] ?? "", e)), c = s.every((e) => !e) ? "the animate connections set out, wherever they are written: a static connection gives way to them" : s.every((e) => e) ? "the static connections before it set out" : "the animate connections, wherever they are written, and the static connections before it set out: a static connection gives way to the flow", l = i(t.from, t.to) ? c : "the lines before it set out";
	return `${t.from} ${o} ${t.to} points back: it closes the loop ${t.loop.join(" → ")}, which ${l}, so it does not set where the two stand. ${t.from} stands in column ${n(t.from)}, and ${t.to} in column ${n(t.to)}.`;
}
function qg(e) {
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
function Jg(e) {
	if (e.nodes.length === 0) return {
		summary: [],
		notes: []
	};
	let t = xc(e), n = Xt(e), r = (e) => {
		let n = t.nodes[e];
		return n ? [n] : [];
	}, i = e.nodes.flatMap((e) => r(e.id)), a = kn([...i, ...Object.values(t.groups)]), o = Math.round(a.width), s = Math.round(a.height), c = fc(dc(e), t), l = c.flatMap((e, t) => c.slice(t + 1).filter((t) => !mc(e, t) && hc(e, t)).map((t) => [e, t])), u = (e) => {
		let t = n.find((t) => t.from === e.from && t.to === e.to);
		return `${e.from} ${t ? vg(t) : "-->"} ${e.to}`;
	}, d = l.map(([e, t]) => `${u(e)} and ${u(t)}`), f = d.length, p = [`layout: ${o} x ${s} (${Wg(o, s)}), ${Vg(i)} columns x ${Hg(i)} rows of nodes, ${f} ${f === 1 ? "crossing" : "crossings"}`], m = Vt(e.groups), h = (t) => e.nodes.filter((e) => Gt(m, e.parentId).includes(t)), g = Ht(e.groups).map((e) => ({
		g: e,
		rects: h(e.id).flatMap((e) => r(e.id))
	})).filter(({ rects: e }) => e.length > 0);
	g.length > 0 && p.push(`layout: zones, as columns x rows of nodes: ${g.map(({ g: e, rects: t }) => `"${e.label || e.id}" ${Ug(t)}`).join(", ")}`);
	let _ = Mg(e);
	if (_.length > 0) {
		let e = _.map((e) => {
			let n = qg(e), r = Ng(e, t), i = n.subgroups > 0 ? ` across ${n.subgroups} ${n.subgroups === 1 ? "subgroup" : "subgroups"}` : "", a = n.empty > 0 ? ` (${n.empty} empty)` : "";
			return `(${e.members.join(", ")}): ${n.nodes} ${n.nodes === 1 ? "slot" : "slots"}${i}${a}, ${r}`;
		});
		p.push(`layout: like ${e.join("; ")}`);
	}
	if (g.length > 0 && f > 0) {
		let t = Gg(e, l), n = t.slice(zg), r = n.reduce((e, { count: t }) => e + t, 0), i = `${t.slice(0, zg).map(({ zones: e, count: t }) => `${e} ${t}`).join(", ")}${n.length > 0 ? `, and ${r} more in ${n.length} other pairs` : ""}`;
		p.push(`layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${i}`);
	}
	let v = [];
	s > o * Lg && v.push({
		code: "tall-diagram",
		message: `The diagram is ${(s / o).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`
	});
	for (let t of e.groups) {
		let i = new Set(e.nodes.filter((e) => e.parentId === t.id).map((e) => e.id)), a = [...i].flatMap((e) => r(e)), o = n.some((e) => e.from !== e.to && i.has(e.from) && i.has(e.to));
		a.length >= Ig && Vg(a) === 1 && !o && v.push({
			code: "stacked-zone",
			message: `Zone "${t.label || t.id}" stacks its ${a.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`
		});
	}
	let y = [...new Set(i.map((e) => Cg(e).x))].sort((e, t) => e - t), b = (e) => {
		let n = t.nodes[e];
		return n ? y.indexOf(Cg(n).x) + 1 : 0;
	};
	for (let r of $s(e)) t.nodes[r.from] && t.nodes[r.to] && v.push({
		code: "back-edge",
		message: Kg(n, r, b)
	});
	return f > 0 && v.push({
		code: "crossings",
		message: `${f === 1 ? "One pair of connections crosses" : `${f} pairs of connections cross`}, counted on straight lines between the nodes: ${d.slice(0, Rg).join("; ")}${f > Rg ? "; and more" : ""}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`
	}), {
		summary: p,
		notes: v
	};
}
// src/scene/calloutMeasure.ts
var Yg = b, Xg = 14, Zg = 16, Qg = 414, $g = 180, e_ = 2, t_ = 4, n_ = 4, r_ = 202, i_ = {
	withLabel: 54,
	bare: 26
}, a_ = 18, o_ = 15, s_ = 12.5, c_ = 440, l_ = 15;
function u_(e) {
	let t = O(e.body, { stripAllOuterBlankLines: !0 });
	if (!t) return;
	let n = t.split("\n"), r = (n.length > 10 ? [...n.slice(0, 9), "…"] : n).map((e) => zc(e, s_, c_, "mono", Yg)), i = e.lang?.trim() ?? "", a = e.title?.trim() ?? "", o = i && a ? `${i} · ${a}` : i || a, s = o ? zc(o, s_, 412, "mono", Yg) : "", c = s ? 30 : 0, l = (e) => Yg(e, s_, "mono");
	return {
		header: s,
		headerHeight: c,
		lines: r,
		minBoxW: Math.max(s ? l(`{ } ${s}`) : 0, ...r.map(l)) + t_ + 26,
		height: c + 21 + (r.length - 1) * 19 + l_
	};
}
function d_(e, t, n) {
	let r = Bc(e, 14, t, n_, "normal", Yg), i = r.length;
	if (e.includes("\n") || i < 2 || Hc(e, r) || n >= t) return r;
	let a = r, o = n, s = t;
	for (let t = 0; t < 8; t++) {
		let t = (o + s) / 2, n = Bc(e, 14, t, n_, "normal", Yg);
		n.length <= i && !Hc(e, n) ? (a = n, s = t) : o = t;
	}
	return a;
}
var f_ = .25;
function p_(e, t) {
	let n = Bc(e, 14, t, n_, "normal", Yg);
	if (n.length < 2 || e.includes("\n")) return n;
	let r = (e) => Yg(e[e.length - 1] ?? "", 14, "normal") < f_ * t;
	if (!r(n)) return n;
	for (let i = t - 6; i >= Math.max(r_, t * .55); i -= 6) {
		let t = Bc(e, 14, i, n_, "normal", Yg);
		if (t.length !== n.length || Hc(e, t)) break;
		if (!r(t)) return t;
	}
	return n;
}
var m_ = (e) => e.reduce((e, t) => Math.max(e, Yg(t, 14, "normal")), 0);
function h_(e, t, n) {
	let r = t > 0 ? (e ? i_.withLabel : i_.bare) + (t - 1) * 22 : e ? 27 : void 0;
	if (n === void 0) return {
		offsetY: 0,
		height: t === 0 ? 36 : (r ?? 0) + a_
	};
	let i = r === void 0 ? Zg : r + o_;
	return {
		offsetY: i,
		height: i + n + Zg
	};
}
function g_(e) {
	let t = __(e), n = e.code ? O(e.code.body, { stripAllOuterBlankLines: !0 }).split("\n") : [], r = t?.code?.lines ?? [], i = n.length > 10;
	return {
		label: !!e.label && t?.label !== e.label,
		description: Hc(e.description ?? "", t?.descLines ?? []),
		codeLines: i ? n.length : 0,
		wideCodeLines: n.flatMap((e, t) => t < r.length - +!!i && r[t] !== e ? [t + 1] : [])
	};
}
function __(e) {
	let t = e.stopLabel !== void 0, n = v_.get(e);
	if (n && n.by === Yg && n.label === e.label && n.description === e.description && n.code === e.code && n.numbered === t) return n.card;
	let r = y_(e);
	return v_.set(e, {
		by: Yg,
		label: e.label,
		description: e.description,
		code: e.code,
		numbered: t,
		card: r
	}), r;
}
var v_ = /* @__PURE__ */ new WeakMap();
function y_(e) {
	let t = e.code ? u_(e.code) : void 0, n = e.label ? zc(e.label, 15, Qg, "bold", Yg) : "", r = n ? Yg(n, 15, "bold") : 0, i = e.stopLabel === void 0 ? 0 : 28, a = n ? 0 : i, o = n ? i + r + e_ : 0, s = Math.max(o, t ? t.minBoxW : 0), c = e.description || t !== void 0 ? 16 : Xg, l = (e) => Math.max(t ? $g : e.length > 0 ? 210 : 60, Math.ceil(Math.max(s, e.length > 0 ? m_(e) + e_ : 0) + c * 2)) + a, u = [];
	if (e.description) {
		let t = Math.max(Qg, s - e_);
		u = d_(e.description, t, r_), u = p_(e.description, Math.max(s - e_, m_(u)));
	}
	if (!n && u.length === 0 && !t) return null;
	let { offsetY: d, height: f } = h_(n !== "", u.length, t?.height), p = l(u), m = {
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
var b_ = (e, t, n, r) => zc(e, t, n, r) !== e;
function x_(e, t) {
	let n = [];
	for (let t of e.nodes) Vc(t.label, 14, 176, 2, "bold") && n.push({
		kind: "node-label",
		node: t.id,
		text: t.label
	}), t.sub && b_(t.sub, 11.5, 176) && n.push({
		kind: "node-sub",
		node: t.id,
		text: t.sub
	}), t.badge && b_(t.badge, 11, 120, "bold") && n.push({
		kind: "node-badge",
		node: t.id,
		text: t.badge
	});
	if (t) for (let r of e.groups) {
		let e = t.groups[r.id];
		e && Vc(r.label, qc.size, Jc(e.width, !!r.icon), 2) && n.push({
			kind: "zone-label",
			group: r.id,
			text: r.label
		});
	}
	for (let t of e.steps) {
		let { overrides: r, shown: i } = ug(e, t);
		for (let [e, { badge: a }] of r) a && i.has(e) && b_(a, 11, 120, "bold") && n.push({
			kind: "state-badge",
			step: t.index,
			target: e,
			text: a
		});
		for (let e of t.statics) e.label && b_(e.label, 11.5, 188) && n.push({
			kind: "static-label",
			step: t.index,
			from: e.from,
			to: e.to,
			text: e.label
		});
		let a = dg(t.animations);
		for (let [e, r] of t.animations.entries()) {
			let i = {
				step: t.index,
				from: r.from,
				to: r.to
			}, o = a[e], s = g_(o === void 0 ? r : {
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
var S_ = 3, C_ = (e) => `step ${e.index + 1} "${e.title}"`, w_ = (e) => `animate ${yg(e)}`;
function T_(e, t) {
	let n = "step" in e ? t.steps[e.step] : void 0, r = n ? `${C_(n)}: ` : "";
	switch (e.kind) {
		case "node-label": return `The label of node ${e.node} is too long for its place and is cut off: "${e.text}". Shorten it, and move detail into sub.`;
		case "zone-label": return `The label of group ${e.group} is too long for its zone and is cut off: "${e.text}". Shorten it.`;
		case "node-sub": return `The sub of node ${e.node} is too long and is cut off: "${e.text}". Shorten it.`;
		case "node-badge": return `The badge of node ${e.node} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "state-badge": return `${r}the badge set on ${e.target} is too long and is cut off: "${e.text}". A badge is a word or two.`;
		case "static-label": {
			let t = n?.statics.find((t) => t.from === e.from && t.to === e.to && t.label === e.text);
			return `${r}the label of static ${t ? yg(t) : `${e.from} --> ${e.to}`} is too long and is cut off: "${e.text}". Shorten it.`;
		}
		case "packet-label": return `${r}the label of the packet from ${e.from} to ${e.to} is too long and is cut off: "${e.text}". Keep the label short, and move the rest into desc.`;
		case "packet-desc": return `${r}the desc of the packet from ${e.from} to ${e.to} is longer than the four lines a callout shows, and is cut off. Shorten it to one or two sentences.`;
		case "code-lines": return `${r}the code of the packet from ${e.from} to ${e.to} has ${e.lines} lines, and a callout shows 10. Keep the lines that matter.`;
		case "code-width": return `${r}line ${e.line} of the code of the packet from ${e.from} to ${e.to} is too wide and is cut off. Break it, or shorten it to about 55 characters, or 35 Japanese ones.`;
	}
}
function E_(e) {
	let t = [], n = (e, n) => {
		t.push({
			code: e,
			message: n
		});
	};
	for (let t of e.steps) {
		t.description.trim() || n("step-without-desc", `${C_(t)} has no desc. Add one or two sentences that say what happens in it and why.`), t.animations.length === 0 && t.statics.length === 0 && t.states.length === 0 && t.focus.length === 0 && n("empty-step", `${C_(t)} shows nothing: it has no animate, static, state or focus.`);
		for (let e of t.animations) e.label || n("animate-without-label", `${C_(t)}: ${w_(e)} has no label. Name what is sent, such as : "POST /orders".`), e.description?.trim() || n("animate-without-desc", `${C_(t)}: ${w_(e)} has no desc. Add [desc: "..."] that says what this message does or decides.`);
	}
	let r = e.steps.flatMap((e) => e.animations);
	r.length >= S_ && !r.some((e) => e.code?.body.trim()) && n("no-code", "No animate shows a code block. Attach the request, query, event or response that matters most to one to three of them.");
	let i = e.groups.length > 0 ? xc(e) : void 0;
	for (let t of x_(e, i)) n("text-cut", T_(t, e));
	return t;
}
// src/skill/check.ts
var D_ = "Usage: node dav-check.mjs [--write] [--detail] [--map] [--] <file.dav>...", O_ = 0, k_ = 1, A_ = 2;
function j_(e, n, r, i) {
	let a = fg(e);
	if (n) {
		let n = Ft(a);
		n !== a && (t(e, n), a = n);
	}
	let { document: o, diagnostics: s } = xt(a), c = (e) => console.log(hg(e));
	for (let t of s) c(_g(e, a, t));
	let l = r && s.length === 0 ? E_(o) : [];
	for (let t of l) c(`${e}: hint ${t.code}: ${t.message}`);
	if (r && s.length === 0) {
		let { summary: t, notes: n } = Jg(o);
		for (let n of t) c(`${e}: ${n}`);
		for (let t of n) c(`${e}: note ${t.code}: ${t.message}`);
	}
	if (i && s.length === 0) for (let t of Fg(o)) c(`${e}: map: ${t}`);
	if (s.length === 0 && l.length === 0) {
		let { nodes: t, steps: n } = o, r = Xt(o);
		c(`${e}: ok (${t.length} nodes, ${r.length} edges, ${n.length} steps)`);
	}
	return s.length === 0 && l.length === 0;
}
function M_(e, t = D_, r = t, i = (e) => e) {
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
	if (a.help) return console.log(r), O_;
	let s = i(o);
	if (s.length === 0) return console.error(t), A_;
	let c = !0, l = !1;
	for (let e of s) try {
		let { write: t = !1, detail: n = !1, map: r = !1 } = a;
		j_(e, t, n, r) || (c = !1);
	} catch (t) {
		console.error(`${e}: ${t instanceof Error ? t.message : String(t)}`), l = !0;
	}
	return l ? A_ : c ? O_ : k_;
}
// src/skill/checkEntry.ts
mg(D_, () => M_(process.argv.slice(2)));
