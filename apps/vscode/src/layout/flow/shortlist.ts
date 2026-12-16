/** A cost to a hair: two that differ by less are the same. */
export const hair = (cost: number): number => Math.round(cost * 1e6);

/**
 * The `most` of what is offered that cost least, the cheapest first: each below `limit`, which falls
 * to the dearest of them once the list is full. So what costs more need not be worked out to the end.
 */
export class Shortlist<T> {
  readonly kept: Array<{ cost: number; what: T }> = [];

  constructor(
    private readonly most: number,
    public limit = Number.POSITIVE_INFINITY,
    private readonly skip?: (cost: number) => boolean,
  ) {}

  offer(cost: number, what: T): void {
    if (cost >= this.limit - 1e-9 || this.skip?.(cost)) return;
    let at = this.kept.length;
    while (at > 0 && cost < (this.kept[at - 1] as { cost: number }).cost) at--;
    this.kept.splice(at, 0, { cost, what });
    if (this.kept.length > this.most) this.kept.pop();
    if (this.kept.length === this.most)
      this.limit = (this.kept[this.most - 1] as { cost: number }).cost;
  }
}
