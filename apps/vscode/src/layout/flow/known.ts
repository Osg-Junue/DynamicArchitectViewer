/**
 * What the search knows of the costs of the arrangements it tried before (`Search.evaluateKnown`), by
 * the arrangement written as a run of 16-bit numbers (`Search.knownKey`). A key is looked up by its
 * hash and told apart from every other key with the same hash by all of its numbers, so two
 * arrangements are never taken for one. What is known is kept in two generations: once the current one
 * is full it becomes the old one, a new one begins, and a key found in the old one is copied into it.
 */

/** One generation: its entries one after another, their keys one after another in one pool. */
class Generation {
  /** The last entry of each hash; each entry leads to the one before it with the same hash (`prior`). */
  readonly last = new Map<number, number>();
  prior = new Int32Array(256);
  costs = new Float64Array(256);
  exact = new Uint8Array(256);
  /** Where the key of entry i starts in `keys`; it ends where that of entry i + 1 starts. */
  starts = new Int32Array(257);
  keys = new Uint16Array(1 << 14);
  count = 0;

  /** The entry of the key `key[0..len)`, or -1. */
  find(key: Uint16Array, len: number, hash: number): number {
    const { prior, starts, keys } = this;
    for (let i = this.last.get(hash) ?? -1; i >= 0; i = prior[i] as number) {
      const from = starts[i] as number;
      if ((starts[i + 1] as number) - from !== len) continue;
      let k = 0;
      while (k < len && keys[from + k] === key[k]) k++;
      if (k === len) return i;
    }
    return -1;
  }

  /** How many numbers of keys it holds. */
  get used(): number {
    return this.starts[this.count] as number;
  }

  /** Adds an entry for the key `key[0..len)`, not in it yet; returns it. */
  add(key: Uint16Array, len: number, hash: number, cost: number, exact: boolean): number {
    const i = this.count;
    if (i + 1 >= this.costs.length) {
      const size = 2 * this.costs.length;
      this.prior = grown(this.prior, new Int32Array(size));
      this.costs = grown(this.costs, new Float64Array(size));
      this.exact = grown(this.exact, new Uint8Array(size));
      this.starts = grown(this.starts, new Int32Array(size + 1));
    }
    const from = this.starts[i] as number;
    if (from + len > this.keys.length) {
      let size = 2 * this.keys.length;
      while (from + len > size) size *= 2;
      this.keys = grown(this.keys, new Uint16Array(size));
    }
    const keys = this.keys;
    for (let k = 0; k < len; k++) keys[from + k] = key[k] as number;
    this.starts[i + 1] = from + len;
    this.prior[i] = this.last.get(hash) ?? -1;
    this.last.set(hash, i);
    this.costs[i] = cost;
    this.exact[i] = exact ? 1 : 0;
    this.count = i + 1;
    return i;
  }
}

function grown<T extends Int32Array | Float64Array | Uint8Array | Uint16Array>(from: T, to: T): T {
  to.set(from);
  return to;
}

export class KnownCosts {
  private now = new Generation();
  private old: Generation | undefined;

  /** A generation is full with `most` entries, or `units` numbers of keys. */
  constructor(
    private readonly most: number,
    private readonly units: number,
  ) {}

  /** The entry of the key `key[0..len)` with hash `hash` in the current generation, or -1. */
  find(key: Uint16Array, len: number, hash: number): number {
    const i = this.now.find(key, len, hash);
    if (i >= 0 || !this.old) return i;
    const j = this.old.find(key, len, hash);
    return j < 0
      ? -1
      : this.add(key, len, hash, this.old.costs[j] as number, this.old.exact[j] === 1);
  }

  /** Adds an entry for a key not known yet; returns it. */
  add(key: Uint16Array, len: number, hash: number, cost: number, exact: boolean): number {
    if (this.now.count >= this.most || this.now.used + len > this.units) {
      this.old = this.now;
      this.now = new Generation();
    }
    return this.now.add(key, len, hash, cost, exact);
  }

  /** The cost known of entry i: exactly, or (`exact` false) that it lies above it. */
  cost(i: number): number {
    return this.now.costs[i] as number;
  }

  exact(i: number): boolean {
    return this.now.exact[i] === 1;
  }

  set(i: number, cost: number, exact: boolean): void {
    this.now.costs[i] = cost;
    this.now.exact[i] = exact ? 1 : 0;
  }

  /** Forgets all. */
  clear(): void {
    this.now = new Generation();
    this.old = undefined;
  }
}
