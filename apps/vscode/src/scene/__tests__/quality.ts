// How easy a diagram is to read across its overview and steps, in numbers. The tests hold every
// picture to none of its defects (`overlappingStations`, `railsOverStations`, `railsOverNames`,
// covered labels, colliding callouts); the other numbers describe a picture, and how it reads is
// judged by looking at it (docs/maintainers/layout-evaluation.md).
import { parse } from '../../dsl';
import { computeLayout, type Rect, rectOverlaps, stationRect } from '../../layout';
import { turnsToNextRow, writtenBothWays } from '../../layout/__tests__/arrows';
import { flowLines } from '../../layout/flow2d';
import { enclosingRect } from '../../layout/metrics';
import { zoneOfGroups, zoneOfNodes } from '../../model/zones';
import { edgeLabelArea, nodeInk } from '../areas';
import { expandRect, type Point, segmentIntersectsRect } from '../geometry';
import { calloutRect, computePacketCalloutBox, type ResolvedView, resolveView } from '../index';

export interface Quality {
  /**
   * Of the lines of work between zones (written `-->`), the share that runs as the rule of the
   * arrows asks: to the right, straight down, or from the end of a row to the start of the next. A
   * line that closes a loop, a response (`<--`) and a round trip (`<->`) may run the other way and
   * are left out, and so are static lines. 1 without such lines.
   */
  flowForward: number;
  /** Drawn crossings between rails of the flow that share no station. */
  flowCrossings: number;
  /** Rails of the flow that turn three times or more. */
  flowWinding: number;
  /** Pairs of callouts that overlap in any step phase. */
  stepCalloutCollisions: number;
  /** Step static labels written over another label or over another rail in that step. */
  stepCoveredLabels: number;
  /** Rails that turn three times or more. */
  winding: number;
  /** Places where two rails cross as they are drawn; rails that share a station do not count. */
  crossings: number;
  /**
   * Places where two rails that share one station cross: rails a node sends to nodes stacked
   * beside each other cross where they turn off in the wrong order.
   */
  sharedCrossings: number;
  /**
   * Rails between zones that step aside: two turns, leaving and arriving the same way, at most
   * 120 apart, where shifting one zone could straighten them (shared-trunk multi-target Y-forks
   * straddling a hub are not counted as zone misalignment jogs).
   */
  jogs: number;
  /**
   * The same of the lines of work and the static ones together. 1 without such links.
   */
  forward: number;
  /** Edge labels written over another edge's label, or over a rail that is not their own. */
  coveredLabels: number;
  /** Width to height of everything drawn. */
  aspect: number;
  /** Pairs of stations that overlap. */
  overlappingStations: number;
  /** Rails that run over the station of a node that is not one of their ends. */
  railsOverStations: number;
  /**
   * Rails that run over the name or the `sub` of a node, its own ends' included: a rail meets a
   * station, never the text below it.
   */
  railsOverNames: number;
}

type Stretch = readonly [Point, Point];
type Role = ReturnType<typeof flowLines>[number]['kind'];

export interface RailEntry {
  edge: ResolvedView['edges'][number];
  stretches: Stretch[];
  role: Role;
}

const stretchesOf = (points: readonly Point[]): Stretch[] =>
  points.slice(0, -1).flatMap((p, i) => {
    const q = points[i + 1];
    return q ? [[p, q] as const] : [];
  });

const side = (p: Point, q: Point, r: Point): number =>
  (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

const cross = ([a, b]: Stretch, [c, d]: Stretch): boolean =>
  side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;

const round = (value: number): number => Math.round(value * 100) / 100;

function railsOf(view: ResolvedView, roleOf: (from: string, to: string) => Role): RailEntry[] {
  return view.edges.flatMap((edge) =>
    'points' in edge.path
      ? [{ edge, stretches: stretchesOf(edge.path.points), role: roleOf(edge.from, edge.to) }]
      : [],
  );
}

function countCrossings(rails: readonly RailEntry[]): {
  crossings: number;
  sharedCrossings: number;
} {
  let crossings = 0;
  let sharedCrossings = 0;
  rails.forEach((a, i) => {
    for (const b of rails.slice(i + 1)) {
      const ends = new Set([a.edge.from, a.edge.to]);
      const shared = [b.edge.from, b.edge.to].filter((n) => ends.has(n)).length;
      if (shared === 2) continue;
      let count = 0;
      for (const s of a.stretches) count += b.stretches.filter((t) => cross(s, t)).length;
      if (shared === 0) crossings += count;
      else sharedCrossings += count;
    }
  });
  return { crossings, sharedCrossings };
}

function countCoveredLabels(view: ResolvedView, rails: readonly RailEntry[]): number {
  const labels = view.edges.flatMap((edge) =>
    edge.label && edge.labelAt
      ? [{ edge, area: expandRect(edgeLabelArea(edge.label, edge.labelAt), -1) }]
      : [],
  );
  return labels.filter(
    ({ edge, area }) =>
      labels.some((other) => other.edge !== edge && rectOverlaps(area, other.area)) ||
      rails.some(
        (rail) =>
          rail.edge !== edge && rail.stretches.some(([p, q]) => segmentIntersectsRect(p, q, area)),
      ),
  ).length;
}

function countStepCalloutCollisions(view: ResolvedView): number {
  let collisions = 0;
  for (const phase of view.phases) {
    const boxes = phase.flatMap((packet) => {
      const box = computePacketCalloutBox(packet);
      return box ? [calloutRect(box)] : [];
    });
    for (let i = 0; i < boxes.length; i++) {
      const a = boxes[i];
      if (!a) continue;
      for (let j = i + 1; j < boxes.length; j++) {
        const b = boxes[j];
        if (b && rectOverlaps(a, b)) collisions++;
      }
    }
  }
  return collisions;
}

function countJogs(rails: readonly RailEntry[], ownerOf: (id: string) => string): number {
  interface JogCandidate {
    rail: RailEntry;
    apart: number;
    outKey: string;
    inKey: string;
  }
  const level = (s: Stretch) => Math.abs(s[0].y - s[1].y) < 0.5;
  const cands: JogCandidate[] = [];
  for (const rail of rails) {
    const { edge, stretches } = rail;
    const [first, , last] = stretches;
    if (stretches.length !== 3 || !first || !last) continue;
    if (ownerOf(edge.from) === ownerOf(edge.to)) continue;
    const isH = level(first);
    if (isH !== level(last)) continue;
    const apart = isH ? last[1].y - first[0].y : last[1].x - first[0].x;
    if (Math.abs(apart) > 120) continue;
    const outDir = Math.sign(isH ? first[1].x - first[0].x : first[1].y - first[0].y);
    const inDir = Math.sign(isH ? last[1].x - last[0].x : last[1].y - last[0].y);
    const outLine = Math.round(isH ? first[0].y : first[0].x);
    const inLine = Math.round(isH ? last[1].y : last[1].x);
    const axis = isH ? 'h' : 'v';
    cands.push({
      rail,
      apart,
      outKey: `out:${edge.from}|${ownerOf(edge.to)}|${axis}|${outDir}|${outLine}`,
      inKey: `in:${edge.to}|${ownerOf(edge.from)}|${axis}|${inDir}|${inLine}`,
    });
  }

  const byOut = new Map<string, JogCandidate[]>();
  const byIn = new Map<string, JogCandidate[]>();
  for (const c of cands) {
    const o = byOut.get(c.outKey);
    if (o) o.push(c);
    else byOut.set(c.outKey, [c]);
    const i = byIn.get(c.inKey);
    if (i) i.push(c);
    else byIn.set(c.inKey, [c]);
  }

  const exempt = new Set<JogCandidate>();
  const handleGroup = (
    group: readonly JogCandidate[],
    distinctEnd: (c: JogCandidate) => string,
  ) => {
    if (group.length < 2) return;
    if (new Set(group.map(distinctEnd)).size < 2) return;
    const hasNeg = group.some((c) => c.apart < -0.5);
    const hasPos = group.some((c) => c.apart > 0.5);
    if (hasNeg && hasPos) {
      for (const c of group) exempt.add(c);
    } else {
      const sorted = [...group].sort((a, b) => Math.abs(a.apart) - Math.abs(b.apart));
      for (let k = 1; k < sorted.length; k++) exempt.add(sorted[k] as JogCandidate);
    }
  };
  for (const group of byOut.values()) handleGroup(group, (c) => c.rail.edge.to);
  for (const group of byIn.values()) handleGroup(group, (c) => c.rail.edge.from);

  return cands.filter((c) => !exempt.has(c)).length;
}

/** Measures the overview and step playback quality of a diagram as the preview draws it. */
/** What no correct overview has: stations that overlap, and rails over stations or names. */
export function countDefects(
  view: ResolvedView,
  rails: readonly RailEntry[],
): Pick<Quality, 'overlappingStations' | 'railsOverStations' | 'railsOverNames'> {
  const inner = (r: Rect, d: number): Rect => expandRect(r, -d);
  const ink = view.nodes.map((n) => {
    const [station, ...names] = nodeInk(n);
    return { id: n.id, station: station as Rect, names: names.filter((r) => r.height > 4) };
  });
  let overlappingStations = 0;
  for (let i = 0; i < ink.length; i++) {
    for (let j = i + 1; j < ink.length; j++) {
      if (
        rectOverlaps(
          inner((ink[i] as (typeof ink)[number]).station, 1),
          (ink[j] as (typeof ink)[number]).station,
        )
      )
        overlappingStations++;
    }
  }
  let railsOverStations = 0;
  let railsOverNames = 0;
  const over = (rail: RailEntry, r: Rect) =>
    rail.stretches.some(([a, b]) => segmentIntersectsRect(a, b, inner(r, 2)));
  for (const rail of rails) {
    const { from, to } = rail.edge;
    if (from === to) continue;
    for (const n of ink) {
      if (n.id !== from && n.id !== to && over(rail, n.station)) railsOverStations++;
      if (n.names.some((r) => over(rail, r))) railsOverNames++;
    }
  }
  return { overlappingStations, railsOverStations, railsOverNames };
}

export function qualityOf(dsl: string): Quality {
  const doc = parse(dsl).document;
  const layout = computeLayout(doc);
  const view = resolveView(doc, layout, null);
  const nodeZones = zoneOfNodes(doc);
  const groupZones = zoneOfGroups(doc.groups);
  const ownerOf = (id: string): string => nodeZones.get(id) ?? groupZones.get(id) ?? id;
  const lines = flowLines(doc);
  const pairKey = (a: string, b: string): string => (a <= b ? `${a}\u0000${b}` : `${b}\u0000${a}`);
  const roles = new Map<string, Role>(lines.map((l) => [pairKey(l.from, l.to), l.kind]));
  const roleOf = (from: string, to: string): Role => roles.get(pairKey(from, to)) ?? 'static';

  const rails = railsOf(view, roleOf);
  const flowRails = rails.filter((r) => r.role === 'flow');
  const { crossings, sharedCrossings } = countCrossings(rails);
  const { crossings: flowCrossings } = countCrossings(flowRails);

  const stationOf = new Map(
    view.nodes.map((n) => {
      const station = stationRect(n.rect, n.icon);
      return [n.id, { x: station.x + station.width / 2, y: station.y + station.height / 2 }];
    }),
  );
  const eitherWay = writtenBothWays(doc);
  const between = lines.flatMap((l) => {
    const from = stationOf.get(l.from);
    const to = stationOf.get(l.to);
    if (
      l.kind === 'return' ||
      l.kind === 'response' ||
      ownerOf(l.from) === ownerOf(l.to) ||
      eitherWay(l.from, l.to) ||
      !from ||
      !to
    )
      return [];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const forward =
      dx > 8 || (Math.abs(dx) <= 8 && dy > 0) || turnsToNextRow(doc, layout, l.from, l.to);
    return [{ kind: l.kind, forward }];
  });
  const flowBetween = between.filter((l) => l.kind === 'flow');
  const share = (of: readonly { forward: boolean }[]): number =>
    of.length === 0 ? 1 : round(of.filter((l) => l.forward).length / of.length);

  const jogs = countJogs(rails, ownerOf);

  let stepCalloutCollisions = 0;
  let stepCoveredLabels = 0;
  for (let s = 0; s < doc.steps.length; s++) {
    const stepView = resolveView(doc, layout, s);
    stepCalloutCollisions += countStepCalloutCollisions(stepView);
    stepCoveredLabels += countCoveredLabels(stepView, railsOf(stepView, roleOf));
  }

  const drawn: Rect[] = [...Object.values(layout.nodes), ...Object.values(layout.groups)];
  const { width, height } = enclosingRect(drawn);
  const coveredLabels = countCoveredLabels(view, rails);

  return {
    flowForward: share(flowBetween),
    flowCrossings,
    flowWinding: flowRails.filter((r) => r.stretches.length - 1 >= 3).length,
    stepCalloutCollisions,
    stepCoveredLabels,
    winding: rails.filter((r) => r.stretches.length - 1 >= 3).length,
    crossings,
    sharedCrossings,
    jogs,
    forward: share(between),
    coveredLabels,
    aspect: height === 0 ? 1 : round(width / height),
    ...countDefects(view, rails),
  };
}
