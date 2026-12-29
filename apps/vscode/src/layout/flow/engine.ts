/** The final coordinates of an arrangement (`Engine.finish`). */
import { type Layout, ORIGIN, type Rect, rectRecord } from '../metrics';
import type { CellSnap } from './arrangement';
import { Grid, type Places } from './grid';
import { leadsAstray } from './judge';
import { ABOVE, NH, NW } from './params';
import { partsOfFollower } from './piles';
import { Search } from './search';

export type { EngineOptions } from './packing';

/**
 * The engine: an arrangement, the search for a good one, and its final coordinates. See
 * `arrangement.ts` for the layers it is built of.
 */
export class Engine extends Search {
  /**
   * How many times the last `finish` drew the rule of groups written `like` broken, read on its
   * rectangles (`misdrawnAlike`): a pair not drawn at one size with the same inside, a pair that
   * stands one above the other out of one column. `flow2d.ts` counts it with `unstacked`.
   */
  misdrawn = 0;
  /** How many pairs of twins (not written `like`) the last `finish` did not draw the same. */
  unlike = 0;
  /**
   * How many lines of the flow the last `finish` drew against the rule of the arrows
   * (`FlowParams.ahead`, `leadsAstray`), read on its rectangles.
   */
  astray = 0;
  private grid: Grid | undefined;

  override endsFree(g: number): boolean {
    if (this.gridCells && this.grid) return this.grid.endsFreeCells(g);
    return super.endsFree(g);
  }

  /** Whether box `g` is a locked single row of work or folded text-like chain (not scrambled). */
  isLockedGroup(g: number): boolean {
    return this.isRow(g) || (this.orient[g] as number) >= 2 || this.rowsOfGroups[g] === 1;
  }

  override unstacked(): number {
    if (this.gridCells && this.grid) {
      if (this.alike.length === 0) return 0;
      const { c0, c1, r0, r1, on } = this.grid.spans();
      let apart = 0;
      for (const [a, b] of this.alike) {
        if (!on[a] || !on[b]) continue;
        if ((r1[a] as number) >= (r0[b] as number) || c0[a] !== c0[b] || c1[a] !== c1[b]) apart++;
      }
      return apart;
    }
    return super.unstacked();
  }

  /** Extracts the grid cells of the last `finish()` (calling `finish()` if needed). */
  extractCells(): CellSnap {
    const list = this.boxesOf(0);
    if (!this.grid) this.finish();
    return (this.grid as Grid).extractCells(list);
  }

  /**
   * How many times the finished rectangles break the rule of groups written `like`, whatever the
   * grid was meant to make: a pair written `like` not drawn at one width, or not at one
   * height where neither of the two may end sooner (`Rules.endsFree`), or with a part of the copy
   * elsewhere in it than its counterpart in the original; a pair that is to stand one above the
   * other and does, but not in one column (a pair out of order is `unstacked`). A group drawn with
   * no size (rules that could not be solved) is drawn like no other. Twins are under no such rule,
   * and the pairs not drawn the same are counted apart (`unlike`).
   */
  private misdrawnAlike(places: Places): number {
    const { m } = this;
    const near = (x: number, y: number): boolean => Math.abs(x - y) < 0.5;
    const drawn = (r: Rect): boolean => r.width >= 0.5 && r.height >= 0.5;
    let broken = 0;
    this.unlike = 0;
    for (const tp of m.twinPairs) {
      if (!this.has(tp.a) || !this.has(tp.b)) continue;
      const a = rectOf(places, tp.a);
      const b = rectOf(places, tp.b);
      let same = drawn(a) && drawn(b);
      for (const [ka, kb] of partsOfFollower(m, tp.a, tp.b)) {
        // an empty place is drawn nowhere: only what both draw is compared
        if (!this.has(ka) || !this.has(kb) || m.phantom[ka] || m.phantom[kb]) continue;
        const p = rectOf(places, ka);
        const q = rectOf(places, kb);
        // the one that ends sooner holds an empty place, and none drawn like it stands below it
        const sooner = p.height < q.height ? ka : kb;
        same &&=
          near(p.x - a.x, q.x - b.x) &&
          near(p.y - a.y, q.y - b.y) &&
          near(p.width, q.width) &&
          (near(p.height, q.height) || (this.holdsEmptyPlace(sooner) && this.endsFree(sooner)));
      }
      if (same) continue;
      if (tp.written) broken++;
      else this.unlike++;
    }
    for (const [p, q] of this.alike) {
      if (!this.has(p) || !this.has(q)) continue;
      if (this.gridCells && this.grid) {
        const { r0, r1 } = this.grid.spans();
        if ((r1[p] as number) >= (r0[q] as number)) continue;
      } else if (this.rel(p, q) !== ABOVE) continue;
      const a = rectOf(places, p);
      const b = rectOf(places, q);
      const inColumn = drawn(a) && drawn(b) && near(a.x, b.x) && near(a.width, b.width);
      if (!inColumn || a.y + a.height > b.y + 0.5) broken++;
    }
    return broken;
  }

  /** Whether a group holds an empty place kept for a group drawn alike, anywhere in it. */
  private holdsEmptyPlace(g: number): boolean {
    const { m } = this;
    if (!m.isGroup[g]) return false;
    return (m.kids[g] as number[]).some(
      (k) => this.active[k] && (m.phantom[k] === 1 || this.holdsEmptyPlace(k)),
    );
  }

  /** How many lines of the flow stand against the rule of the arrows (`FlowParams.ahead`, `leadsAstray`). */
  private linesAstray(places: Places): number {
    const { m } = this;
    if (this.prm.ahead <= 0) return 0;
    let count = 0;
    for (const [ei, { u, v, work, kind }] of m.edges.entries()) {
      if (!work || kind !== 0 || !this.has(u) || !this.has(v)) continue;
      if ((!this.gridCells || this.isLockedGroup(m.eLca[ei] as number)) && this.isTurn(ei))
        continue;
      if (this.inside(u, v) || this.inside(v, u)) continue;
      const nodes = !m.isGroup[u] && !m.isGroup[v];
      if (leadsAstray(rectOf(places, u), rectOf(places, v), nodes)) count++;
    }
    return count;
  }

  /**
   * The final coordinates, as rectangles: the places of the arrangement on the grid (`grid.ts`);
   * notes what came of the rules in them. Every picture is finished so, those that are compared and
   * the one that is shown.
   */
  finish(): Layout {
    const { m } = this;
    const list = this.boxesOf(0);
    this.setMembers(list);
    // The boxes are marked anew: what the packing kept of its last list no longer holds (`Packing.fillBoxes`).
    this.lastSolveFast = false;
    this.lastCostValid = false;
    this.grid ??= new Grid(this);
    const places = this.gridCells
      ? this.grid.placesFromCells(list, this.gridCells)
      : this.grid.places(list);
    this.misdrawn = this.misdrawnAlike(places);
    this.astray = this.linesAstray(places);
    // The picture begins where the first thing drawn stands, with its texts and the room of its
    // loop above it: an empty place is not drawn.
    let x0 = Number.POSITIVE_INFINITY;
    let y0 = Number.POSITIVE_INFINITY;
    for (const b of list) {
      if (b === 0 || m.phantom[b]) continue;
      const over = m.isGroup[b] ? 0 : (this.names.over[b] as number);
      x0 = Math.min(x0, (places.left[b] as number) - over);
      y0 = Math.min(y0, (places.top[b] as number) - (m.loop[b] as number));
    }
    const nodes = rectRecord();
    const groups = rectRecord();
    for (const b of list) {
      if (b === 0 || m.phantom[b]) continue;
      const { x, y, width, height } = rectOf(places, b);
      const rect = { x: ORIGIN.x + x - x0, y: ORIGIN.y + y - y0, width, height };
      const id = this.names.ids[b] as string;
      if (m.isGroup[b]) groups[id] = rect;
      else {
        const over = this.names.over[b] as number;
        nodes[id] = { ...rect, x: rect.x - over, width: NW + 2 * over, height: NH };
      }
    }
    return { nodes, groups };
  }
}

function rectOf({ left, right, top, bottom }: Places, b: number): Rect {
  return {
    x: left[b] as number,
    y: top[b] as number,
    width: (right[b] as number) - (left[b] as number),
    height: (bottom[b] as number) - (top[b] as number),
  };
}
