/** The final coordinates of an arrangement (`Engine.finish`). */
import { type Layout, ORIGIN, type Rect, rectRecord, zoneNeededWidth } from '../metrics';
import { align, type Kinship, kinshipOf, type Places, type Taken } from './alignment';
import { leadsAstray } from './judge';
import { ABOVE, CY, NH, NW, PIN_CLEAR, PIN_CORNER } from './params';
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
   * (`FlowParams.ahead`): to the left or straight up, read on its rectangles.
   */
  astray = 0;
  /** How many groups the last `finish` drew with a node on their border amiss (`bordersAmiss`). */
  amiss = 0;
  /** What groups drawn alike ask of the final coordinates, for each piece: worked out once. */
  private readonly kinship: Array<Kinship | undefined> = [];

  /**
   * The groups with a node on their border that stands amiss: on the top or bottom, within
   * `PIN_CORNER` of a corner or past it, or on the top under the group's name; on the left or right,
   * above or below the frame.
   */
  private bordersAmiss(list: readonly number[], places: Places): number[] {
    const { m } = this;
    return list.filter((g) => {
      const pins = g === 0 ? undefined : this.pinsOf[g];
      if (!pins) return false;
      const frame = rectOf(places, g);
      const nameEnd = zoneNeededWidth(this.names.labels[g] as string, m.hasIcon[g] === 1) - 12;
      return pins.some((k) => {
        if (!this.active[k] || m.phantom[k]) return false;
        const x = (places.left[k] as number) + NW / 2 - frame.x;
        const y = (places.top[k] as number) + CY - frame.y;
        const side = this.pinSide[k] as number;
        if (side < 2) return y < -0.5 || y > frame.height + 0.5;
        const clear = side === 2 ? Math.max(PIN_CORNER, nameEnd + PIN_CLEAR) : PIN_CORNER;
        return x < clear - 0.5 || frame.width - x < PIN_CORNER - 0.5;
      });
    });
  }

  /**
   * How many times the finished rectangles break the rule of groups written `like`, whatever the
   * ties of `align` were meant to make: a pair written `like` not drawn at one size, or with a
   * part of the copy elsewhere in it than its counterpart in the original; a pair that is to stand
   * one above the other and does, but not in one column (a pair out of order is `unstacked`). A
   * group drawn with no size (rules that could not be solved) is drawn like no other. Twins are
   * under no such rule, and the pairs not drawn the same are counted apart (`unlike`).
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
        same &&=
          near(p.x - a.x, q.x - b.x) &&
          near(p.y - a.y, q.y - b.y) &&
          near(p.width, q.width) &&
          near(p.height, q.height);
      }
      if (same) continue;
      if (tp.written) broken++;
      else this.unlike++;
    }
    for (const [p, q] of this.alike) {
      if (!this.has(p) || !this.has(q) || this.rel(p, q) !== ABOVE) continue;
      const a = rectOf(places, p);
      const b = rectOf(places, q);
      const inColumn = drawn(a) && drawn(b) && near(a.x, b.x) && near(a.width, b.width);
      if (!inColumn || a.y + a.height > b.y + 0.5) broken++;
    }
    return broken;
  }

  /** How many lines of the flow stand against the rule of the arrows (`FlowParams.ahead`, `leadsAstray`). */
  private linesAstray(places: Places): number {
    const { m } = this;
    if (this.prm.ahead <= 0) return 0;
    let count = 0;
    for (const [ei, { u, v, work, kind }] of m.edges.entries()) {
      if (!work || kind !== 0 || !this.has(u) || !this.has(v) || this.isTurn(ei)) continue;
      if (this.inside(u, v) || this.inside(v, u)) continue;
      const nodes = !m.isGroup[u] && !m.isGroup[v];
      if (leadsAstray(rectOf(places, u), rectOf(places, v), nodes)) count++;
    }
    return count;
  }

  /**
   * The final coordinates (`alignment.ts`), as rectangles; notes what came of the rules in them.
   *
   * With `repairPins` (asked only of the picture taken, where a node on a border stands `amiss` in
   * it), the groups with such a node are laid out again with the nodes on their left and right sides
   * in one line each, and those on the top and bottom kept between those sides, clear of corners and
   * the name; and again while that leaves others.
   *
   * With `inLine` (asked of the picture taken as well, which alone is finished with its names), the
   * nodes that the room of a text has set a little out of their line down are set in line again
   * (`keptInLine` in `alignment.ts`), where that draws no fewer groups alike.
   */
  finish(repairPins = false, inLine = false): Layout {
    const { m } = this;
    const list = this.boxesOf(0);
    this.setMembers(list);
    const kinship = this.kinship[this.used] ?? kinshipOf(this);
    this.kinship[this.used] = kinship;
    /** The groups not drawn alike at the places worked out without: counted once. */
    let unlikeFree: [number, number] | undefined;
    const asAlike: Taken = (free, kept) => {
      unlikeFree ??= [this.misdrawnAlike(free), this.unlike];
      return this.misdrawnAlike(kept) <= unlikeFree[0] && this.unlike <= unlikeFree[1];
    };
    const taken = inLine ? asAlike : undefined;
    let places = align(this, list, kinship, undefined, taken);
    const repair = new Set<number>();
    /** A group, and those drawn like it: the same is asked of them all. */
    const add = (g: number): void => {
      if (repair.has(g)) return;
      repair.add(g);
      for (const f of m.followers.get(g) ?? []) if (this.has(f.target)) add(f.target);
      const lead = this.leadOf[g] as number;
      if (lead >= 0 && this.has(lead)) add(lead);
    };
    while (repairPins) {
      const before = repair.size;
      for (const g of this.bordersAmiss(list, places)) add(g);
      if (repair.size === before) break;
      unlikeFree = undefined;
      places = align(this, list, kinship, repair, taken);
    }
    this.amiss = this.bordersAmiss(list, places).length;
    this.misdrawn = this.misdrawnAlike(places);
    this.astray = this.linesAstray(places);
    const nodes = rectRecord();
    const groups = rectRecord();
    for (const b of list) {
      if (b === 0 || m.phantom[b]) continue;
      const { x, y, width, height } = rectOf(places, b);
      const rect = { x: ORIGIN.x + x, y: ORIGIN.y + y, width, height };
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
