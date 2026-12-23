import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LARGE_DIAGRAMS, readExample } from './helpers';
import { type DrawnRail, railsOf, unwrittenReadings } from './readings';

/** A rail through the given points, from `from` to `to`. */
const rail = (
  from: string,
  to: string,
  points: Array<[number, number]>,
  opts?: { style?: string; bothWays?: boolean },
): DrawnRail => ({
  id: `${from}->${to}`,
  from,
  to,
  style: opts?.style ?? 'solid',
  bothWays: opts?.bothWays ?? false,
  points: points.map(([x, y]) => ({ x, y })),
});

describe('what a drawing says beyond what is written', () => {
  it('is a line between two nodes where a fork has no room for its two arms', () => {
    const fork = (arm: number): DrawnRail[] => [
      rail('a', 'x', [
        [0, 0],
        [0, 100],
        [-arm, 100],
      ]),
      rail('a', 'y', [
        [0, 0],
        [0, 100],
        [arm, 100],
      ]),
    ];
    expect(unwrittenReadings(fork(60))).toEqual([]);
    expect(unwrittenReadings(fork(12))).toEqual([
      'x <-> y is not written: a->x and a->y part back to back with no room for their arms',
    ]);
  });

  it('is a line between two nodes whose rails leave them towards each other and turn off at one place', () => {
    const into = (apart: number): DrawnRail[] => [
      rail('a', 'x', [
        [0, 0],
        [200 - apart, 0],
        [200 - apart, 200],
      ]),
      rail('b', 'x', [
        [400, 0],
        [200, 0],
        [200, 200],
      ]),
    ];
    expect(unwrittenReadings(into(0))).toEqual([
      'a -- b is not written: a->x and b->x leave the two towards each other and turn off at one place',
    ]);
    // written, it is what the line says
    expect(
      unwrittenReadings([
        ...into(0),
        rail('a', 'b', [
          [0, -40],
          [400, -40],
        ]),
      ]),
    ).toEqual([]);
  });

  it('is nothing where rails leave one node, or reach one node, on one line', () => {
    expect(
      unwrittenReadings([
        rail('a', 'x', [
          [0, 0],
          [300, 0],
        ]),
        rail('a', 'y', [
          [0, 0],
          [100, 0],
          [100, 200],
        ]),
        rail('b', 'x', [
          [200, -200],
          [200, 0],
          [300, 0],
        ]),
      ]),
    ).toEqual([]);
  });

  it('is nothing where the rails on one line lead to each other as written', () => {
    // a and b each lead to x and to y; the rails between the two rows share the rows' lines
    expect(
      unwrittenReadings([
        rail('a', 'x', [
          [0, 0],
          [300, 0],
        ]),
        rail('b', 'y', [
          [0, 200],
          [300, 200],
        ]),
        rail('a', 'y', [
          [0, 0],
          [150, 0],
          [150, 200],
          [300, 200],
        ]),
        rail('b', 'x', [
          [0, 200],
          [140, 200],
          [140, 0],
          [300, 0],
        ]),
      ]),
    ).toEqual([]);
  });

  it('is a connection from the first source to the last target of a chain on one line', () => {
    // along the row: a starts it, d comes on, the rails to y leave, b comes on, the rails to z
    // leave, and it ends in w. Every two rails that lie beside each other lead to each other as
    // written, but the row as a whole leads from a to w
    const chain = [
      rail('a', 'y', [
        [0, 0],
        [200, 0],
        [200, -200],
      ]),
      rail('d', 'y', [
        [100, 300],
        [100, 0],
        [200, 0],
        [200, -200],
      ]),
      rail('d', 'z', [
        [100, 300],
        [100, 0],
        [600, 0],
        [600, -200],
      ]),
      rail('b', 'z', [
        [400, 300],
        [400, 0],
        [600, 0],
        [600, -200],
      ]),
      rail('b', 'w', [
        [400, 300],
        [400, 0],
        [900, 0],
      ]),
      rail('a', 'z', [
        [0, -400],
        [600, -400],
      ]),
      rail('d', 'w', [
        [100, 600],
        [900, 600],
      ]),
    ];
    expect(unwrittenReadings(chain)).toEqual([
      'a --> w is not written: a->y comes onto line h0.0 and b->w leaves it further on',
    ]);
    expect(
      unwrittenReadings([
        ...chain,
        rail('a', 'w', [
          [0, 900],
          [900, 900],
        ]),
      ]),
    ).toEqual([]);
  });

  it('is two connections where two unrelated rails turn back to back at one place', () => {
    // p comes down and turns east; q comes from the west and turns down at the same place: drawn
    // so, they are one line down the column and one line along the row
    expect(
      unwrittenReadings([
        rail('p', 'r', [
          [200, 0],
          [200, 300],
          [600, 300],
        ]),
        rail('q', 's', [
          [0, 300],
          [200, 300],
          [200, 600],
        ]),
      ]),
    ).toEqual([
      'p --> s is not written: p->r comes onto line v200.0 and q->s leaves it further on',
      'q --> r is not written: q->s comes onto line h300.0 and p->r leaves it further on',
    ]);
  });

  it('follows a rail with an arrowhead at each end both ways', () => {
    const into = rail('a', 'h', [
      [0, 0],
      [300, 0],
    ]);
    // h <-> b leaves h on the line that a -> h arrives on: both lead into h
    const both = rail(
      'h',
      'b',
      [
        [300, 0],
        [150, 0],
        [150, 200],
      ],
      { bothWays: true },
    );
    // with a --> b written too, the line says nothing that is not
    const written = rail('a', 'b', [
      [0, 400],
      [150, 400],
    ]);
    expect(unwrittenReadings([into, both, written])).toEqual([]);
    // one-way, the same drawing puts the arrowhead of a -> h on a line that h -> b leaves by
    expect(unwrittenReadings([into, { ...both, bothWays: false }, written])).toEqual([
      'a->h and h->b, heading against each other, lie on line h0.0',
    ]);
    // without it, the line from a leads on to where the other rail turns off to its arrowhead at b
    expect(unwrittenReadings([into, both])).toEqual([
      'a --> b is not written: a->h comes onto line h0.0 and h->b, coming the other way, turns off it further on',
    ]);
  });

  it('is a connection where a rail comes onto a line and one that came along it the other way turns off', () => {
    // t leads down the column to the store s and, on the way, turns off to its database d; o comes
    // up the same column and turns off to s where t does: one unbroken upright from o to t, which
    // read from below leads on past the store to the turn into d
    const upright = [
      rail('t', 'd', [
        [0, 0],
        [100, 0],
        [100, 150],
        [300, 150],
      ]),
      rail('t', 's', [
        [0, 0],
        [100, 0],
        [100, 400],
        [300, 400],
      ]),
      rail('o', 's', [
        [0, 800],
        [100, 800],
        [100, 400],
        [300, 400],
      ]),
    ];
    expect(unwrittenReadings(upright)).toEqual([
      'o --> d is not written: o->s comes onto line v100.0 and t->d, coming the other way, turns off it further on',
    ]);
    // o's rail on a column of its own: the two join the trunk into s side by side, and nothing leads on
    expect(
      unwrittenReadings([
        ...upright.slice(0, 2),
        rail('o', 's', [
          [0, 800],
          [130, 800],
          [130, 400],
          [300, 400],
        ]),
      ]),
    ).toEqual([]);
    // two rails that only come onto their trunk from both sides lead nowhere else
    expect(unwrittenReadings(upright.slice(1))).toEqual([]);
  });

  it('follows no line through two unrelated rails that turn off at one place to two sides', () => {
    // a turns up to x where c, which came the other way, turns down to y: two corners back to back,
    // no line from a on to y
    expect(
      unwrittenReadings([
        rail('a', 'x', [
          [0, 0],
          [200, 0],
          [200, -300],
        ]),
        rail('c', 'y', [
          [500, 0],
          [200, 0],
          [200, 300],
        ]),
      ]).filter((r) => r.includes('the other way')),
    ).toEqual([]);
  });

  it('is nothing where two rails of one node turn onto their trunk from two sides', () => {
    // a <-> h comes down the column and b <-> h comes up it; both turn east to h where they meet
    const fork = [
      rail(
        'a',
        'h',
        [
          [200, 0],
          [200, 300],
          [600, 300],
        ],
        { bothWays: true },
      ),
      rail(
        'b',
        'h',
        [
          [200, 600],
          [200, 300],
          [600, 300],
        ],
        { bothWays: true },
      ),
    ];
    expect(unwrittenReadings(fork)).toEqual([]);
  });

  it('is a connection past a node where a rail into it and one out of it lie on one line a gap apart', () => {
    // teller -> hub comes along y 120 and turns up into hub; hub -> deposit turns down from hub and
    // goes on along y 120, 10 further: one line to the eye that passes hub
    const into = rail('teller', 'hub', [
      [0, 100],
      [0, 120],
      [300, 120],
      [300, 100],
    ]);
    const out = rail('hub', 'deposit', [
      [310, 100],
      [310, 120],
      [800, 120],
      [800, 140],
    ]);
    expect(unwrittenReadings([into, out])).toEqual([
      'teller --> deposit is not written: teller->hub and hub->deposit pass hub on line h120.0',
    ]);
    // written, it says nothing more
    const written = rail('teller', 'deposit', [
      [0, 100],
      [0, 400],
      [800, 400],
    ]);
    expect(unwrittenReadings([into, out, written])).toEqual([]);
    // the second running back the other way is no one line
    const back = rail('hub', 'branch', [
      [290, 100],
      [290, 120],
      [-200, 120],
    ]);
    expect(unwrittenReadings([into, back]).filter((r) => r.includes('pass'))).toEqual([]);
  });

  it('is nothing where a rail into a node and one out of it lie on one line through the node', () => {
    // a chain drawn through the station of b: the gap is the station, which the eye sees
    expect(
      unwrittenReadings([
        rail('a', 'b', [
          [0, 0],
          [200, 0],
        ]),
        rail('b', 'c', [
          [244, 0],
          [500, 0],
        ]),
      ]),
    ).toEqual([]);
  });

  it('is two styles on one line where a solid and a dashed rail lie on top of each other', () => {
    expect(
      unwrittenReadings([
        rail('a', 'x', [
          [0, 0],
          [300, 0],
        ]),
        rail(
          'a',
          'y',
          [
            [0, 0],
            [100, 0],
            [100, 200],
          ],
          { style: 'dashed' },
        ),
      ]),
    ).toEqual(['a->x and a->y, of two styles, lie on line h0.0']);
  });

  it('is nothing where two rails drawn alike cross where a gap is cut in one of them', () => {
    // a runs level, b crosses it upright far from any corner: the gap tells the two apart
    expect(
      unwrittenReadings([
        rail('a', 'x', [
          [0, 100],
          [400, 100],
        ]),
        rail('b', 'y', [
          [200, 0],
          [200, 300],
        ]),
      ]),
    ).toEqual([]);
  });

  it('is two connections where two rails drawn alike cross in their corners, where no gap can be cut', () => {
    // a comes down and turns right, b comes from the left and turns up, a track from each other:
    // they cross where a's straight ends and b's corner begins, and read as joined there
    const a = rail(
      'a',
      'x',
      [
        [100, 0],
        [100, 209.3],
        [300, 209.3],
      ],
      { style: 'dashed' },
    );
    const b = rail(
      'b',
      'y',
      [
        [0, 200],
        [108.8, 200],
        [108.8, 0],
        [300, 0],
      ],
      { style: 'dashed' },
    );
    expect(unwrittenReadings([a, b])).toEqual([
      'a --> y is not written: a->x and b->y cross at 100,200 with no gap',
      'b --> x is not written: b->y and a->x cross at 100,200 with no gap',
    ]);
    // where those connections are written too, there is nothing to misread
    expect(
      unwrittenReadings([
        a,
        b,
        rail(
          'a',
          'y',
          [
            [100, 0],
            [400, 0],
          ],
          { style: 'dashed' },
        ),
        rail(
          'b',
          'x',
          [
            [0, 200],
            [0, 400],
          ],
          { style: 'dashed' },
        ),
      ]).filter((r) => r.includes('with no gap')),
    ).toEqual([]);
  });

  it('is two connections where a rail crosses another by its arrowhead, turning right after', () => {
    // b's last leg reaches x from below; a runs level across it 4 short of the arrowhead and
    // turns down 10 further on: no gap fits in either
    expect(
      unwrittenReadings([
        rail('a', 'z', [
          [0, 104],
          [160, 104],
          [160, 300],
        ]),
        rail('b', 'x', [
          [150, 300],
          [150, 100],
        ]),
      ]),
    ).toEqual([
      'a --> x is not written: a->z and b->x cross at 150,104 with no gap',
      'b --> z is not written: b->x and a->z cross at 150,104 with no gap',
    ]);
  });

  it('is a connection from a rail that joins the trunk of another before that crosses a third with no gap', () => {
    // c comes onto the trunk of a, which turns up to x and crosses the rail of b and x 4 short of its
    // arrowhead: a and b are linked as written, but to the eye c leads to b as well
    const rails = [
      rail('a', 'x', [
        [0, 200],
        [150, 200],
        [150, 100],
      ]),
      rail('a', 'y', [
        [0, 200],
        [400, 200],
      ]),
      rail('c', 'y', [
        [60, 0],
        [60, 200],
        [400, 200],
      ]),
      rail(
        'b',
        'x',
        [
          [100, 300],
          [100, 104],
          [156, 104],
          [156, 90],
        ],
        { bothWays: true },
      ),
      rail('a', 'b', [
        [0, 200],
        [0, 300],
        [100, 300],
      ]),
      rail('c', 'x', [
        [60, 0],
        [150, 0],
        [150, 60],
      ]),
    ];
    expect(unwrittenReadings(rails).filter((r) => r.includes('150,104'))).toEqual([
      'c --> b is not written: a->x and b->x cross at 150,104 with no gap',
    ]);
  });
});

describe('the drawings of the diagrams', () => {
  const examples = readdirSync(resolve(__dirname, '../../../../../examples')).sort();
  const diagrams = [
    ...examples.map((file) => [file, readExample(file)] as const),
    ...LARGE_DIAGRAMS,
  ];

  it.each(diagrams)('%s: says no connection that is not written', (_id, dsl) => {
    expect(unwrittenReadings(railsOf(dsl))).toEqual([]);
  });

  it('keeps two unrelated rails from standing end to end on one line', () => {
    // `n3 -> n4` used to turn onto the line of `n0 -> n6` where that rail turned off it, and the
    // two were drawn as one line from `n3` to `n6`.
    const dsl = `title "rails end to end"

group g0 "G0" {
  node n0 "N0" [icon: container]
  node n1 "N1" [icon: gateway]
  node n2 "N2" [icon: search]
  node n3 "N3" [icon: user]
}
group g1 "G1" {
  node n4 "N4" [icon: gateway]
  node n5 "N5" [icon: hub]
  node n6 "N6" [icon: api]
}

step "all" {
  animate n0 --> n4 : "c0"
  static n0 --> n5 : "c1"
  animate n0 --> n6 : "c2"
  static n1 --> n4 : "c3"
  animate n1 --> n6 : "c4"
  static n2 --> n4 : "c5"
  animate n2 --> n6 : "c6"
  static n3 --> n4 : "c7"
  animate n3 --> n5 : "c8"
  static n0 --> g1 : "c9"
  animate n1 --> g1 : "c10"
  static n3 --> g1 : "c11"
}
`;
    expect(unwrittenReadings(railsOf(dsl))).toEqual([]);
  });

  it('keeps a third rail off the line where two rails of one node come onto their trunk from both sides', () => {
    // `n2 -> n5` ran on the line where `n3 -> n6` and another rail to `n6` met from both sides, and
    // the three read as one line from `n2` to `n6`. The rail is led anew off that line.
    const dsl = `title "q4242-56 nested"

group outer "OUTER" {
  group g0 "G0" {
    node n0 "N0" [icon: cache]
    node n1 "N1" [icon: gateway]
    node n2 "N2" [icon: queue]
    node n3 "N3" [icon: function]
  }
  node extra "EXTRA" [icon: storage]
}
group g1 "G1" {
  node n4 "N4" [icon: monitor]
  node n5 "N5" [icon: container]
  node n6 "N6" [icon: monitor]
  node n7 "N7" [icon: search]
}

step "all" {
  animate n0 --> n4 : "c0"
  static n0 <-> n5 : "c1"
  animate n0 --> n6 : "c2"
  animate n0 --> n7 : "c3"
  static n1 ..> n4 : "c4"
  animate n1 <-> n5 : "c5"
  static n1 <-> n6 : "c6"
  static n1 --> n7 : "c7"
  static n2 --> n4 : "c8"
  static n2 --> n5 : "c9"
  static n3 --> n4 : "c10"
  animate n3 --> n5 : "c11"
  static n3 --> n6 : "c12"
  animate n3 --> n7 : "c13"
  animate extra <.> n3 : "c14"
  static extra <-> n6 : "c15"
}
`;
    expect(unwrittenReadings(railsOf(dsl))).toEqual([]);
  });
});
