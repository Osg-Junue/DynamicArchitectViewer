import type { DavDocument, DavGroup, DavNode } from '../model/types';
import { bottomOf, type Layout, overlapsGap, type Rect, rightOf, STATION_CENTER } from './metrics';

const rectOverlapsEps = (a: Rect, b: Rect, eps = 1.0): boolean => overlapsGap(a, b, -eps);

const rectContainsEps = (outer: Rect, inner: Rect, eps = 1.5): boolean =>
  outer.x - eps <= inner.x &&
  outer.y - eps <= inner.y &&
  rightOf(inner) <= rightOf(outer) + eps &&
  bottomOf(inner) <= bottomOf(outer) + eps;

function isFiniteRect(r: Rect | undefined): r is Rect {
  return (
    r !== undefined &&
    Number.isFinite(r.x) &&
    Number.isFinite(r.y) &&
    Number.isFinite(r.width) &&
    Number.isFinite(r.height)
  );
}

/** Verifies hard structural invariants (completeness, no overlap, containment, border mounts). */
export function checkStructure(doc: DavDocument, layout: Layout): string[] {
  const errs: string[] = [];
  const { nodes, groups } = layout;
  const checkRects = (
    items: ReadonlyArray<{ id: string }>,
    rec: Record<string, Rect>,
    k: string,
  ) => {
    for (const it of items) {
      const r = rec[it.id];
      if (!isFiniteRect(r)) errs.push(`missing_or_nonfinite_${k}:${it.id}`);
      else if (r.width <= 0 || r.height <= 0) errs.push(`nonpositive_${k}:${it.id}`);
    }
  };
  checkRects(doc.nodes, nodes, 'node');
  checkRects(doc.groups, groups, 'group');
  if (errs.length > 0) return errs;

  const gmap = new Map<string, DavGroup>(doc.groups.map((g) => [g.id, g]));
  const ancs = (gid: string | undefined): Set<string> => {
    const s = new Set<string>();
    for (let cur = gid; cur !== undefined; cur = gmap.get(cur)?.parentId) s.add(cur);
    return s;
  };

  const nlist = doc.nodes;
  for (let i = 0; i < nlist.length; i++) {
    const ni = nlist[i] as DavNode;
    const ri = nodes[ni.id] as Rect;
    for (let j = i + 1; j < nlist.length; j++) {
      const nj = nlist[j] as DavNode;
      if (rectOverlapsEps(ri, nodes[nj.id] as Rect)) errs.push(`node_overlap:${ni.id},${nj.id}`);
    }
  }

  const glist = doc.groups;
  for (const g of glist) {
    if (g.parentId !== undefined) {
      const pr = groups[g.parentId];
      if (pr && !rectContainsEps(pr, groups[g.id] as Rect)) {
        errs.push(`group_outside_parent:${g.id}>${g.parentId}`);
      }
    }
  }

  const gAncs = new Map<string, Set<string>>(glist.map((g) => [g.id, ancs(g.parentId)]));
  for (let i = 0; i < glist.length; i++) {
    const gi = glist[i] as DavGroup;
    const ri = groups[gi.id] as Rect;
    const ancI = gAncs.get(gi.id);
    for (let j = i + 1; j < glist.length; j++) {
      const gj = glist[j] as DavGroup;
      if (
        !ancI?.has(gj.id) &&
        !gAncs.get(gj.id)?.has(gi.id) &&
        rectOverlapsEps(ri, groups[gj.id] as Rect)
      ) {
        errs.push(`group_overlap:${gi.id},${gj.id}`);
      }
    }
  }

  const borderTol = 3.0;
  for (const n of nlist) {
    const nr = nodes[n.id] as Rect;
    const nAncs = ancs(n.parentId);
    if (n.parentId !== undefined) {
      const pr = groups[n.parentId];
      if (pr) {
        if (n.mount === 'border') {
          const cx = nr.x + nr.width / 2;
          const cy = nr.y + STATION_CENTER;
          const onLr =
            (Math.abs(cx - pr.x) <= borderTol || Math.abs(cx - (pr.x + pr.width)) <= borderTol) &&
            pr.y - borderTol <= cy &&
            cy <= pr.y + pr.height + borderTol;
          const onTb =
            (Math.abs(cy - pr.y) <= borderTol || Math.abs(cy - (pr.y + pr.height)) <= borderTol) &&
            pr.x - borderTol <= cx &&
            cx <= pr.x + pr.width + borderTol;
          if (!onLr && !onTb) errs.push(`mount_off_border:${n.id}@${n.parentId}`);
        } else if (!rectContainsEps(pr, nr)) {
          errs.push(`node_outside_parent:${n.id}>${n.parentId}`);
        }
      }
    }
    for (const g of glist) {
      if (!nAncs.has(g.id) && rectOverlapsEps(groups[g.id] as Rect, nr)) {
        errs.push(`node_hits_foreign_group:${n.id},${g.id}`);
      }
    }
  }

  return errs;
}

/** Whether two groups stand in line: one above the other with the same sides, or side by side with the same top and bottom. */
export function isTwinAligned(layout: Layout, groupA: string, groupB: string, tolPx = 8): boolean {
  const ra = layout.groups[groupA];
  const rb = layout.groups[groupB];
  if (!ra || !rb) return false;
  return (
    (Math.abs(ra.x - rb.x) <= tolPx && Math.abs(ra.x + ra.width - (rb.x + rb.width)) <= tolPx) ||
    (Math.abs(ra.y - rb.y) <= tolPx && Math.abs(ra.y + ra.height - (rb.y + rb.height)) <= tolPx)
  );
}
