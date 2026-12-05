/** Sorting of index arrays, and the two orders of a box laid in stages. */

/** Sorts index slice arr[0..len-1] by key[arr[i]] ascending in place; fast when nearly sorted. */
export function insertionSortIdx(arr: Int32Array, len: number, key: Float64Array): void {
  for (let i = 1; i < len; i++) {
    const b = arr[i] as number;
    const k = key[b] as number;
    let j = i - 1;
    while (j >= 0 && (key[arr[j] as number] as number) > k) {
      arr[j + 1] = arr[j] as number;
      j--;
    }
    arr[j + 1] = b;
  }
}

/** Insertion sort that bails out and returns false if shifts exceed `budget` (falls back to quicksort). */
export function insertionSortIdxBounded(
  arr: Int32Array,
  len: number,
  key: Float64Array,
  budget: number,
): boolean {
  let shifts = 0;
  for (let i = 1; i < len; i++) {
    const b = arr[i] as number;
    const k = key[b] as number;
    let j = i - 1;
    while (j >= 0 && (key[arr[j] as number] as number) > k) {
      arr[j + 1] = arr[j] as number;
      j--;
      if (++shifts > budget) {
        arr[j + 1] = b;
        return false;
      }
    }
    arr[j + 1] = b;
  }
  return true;
}

/** In-place Sedgewick median-of-3 quicksort with insertion cutoff for Int32Array indices keyed by Float64Array. */
export function quicksortIdx(arr: Int32Array, lo: number, hi: number, key: Float64Array): void {
  while (hi - lo > 16) {
    const mid = (lo + hi) >> 1;
    // Sort lo, mid, hi sentinels so key[arr[lo]] <= key[arr[mid]] <= key[arr[hi]].
    if ((key[arr[mid] as number] as number) < (key[arr[lo] as number] as number)) {
      const t = arr[lo] as number;
      arr[lo] = arr[mid] as number;
      arr[mid] = t;
    }
    if ((key[arr[hi] as number] as number) < (key[arr[lo] as number] as number)) {
      const t = arr[lo] as number;
      arr[lo] = arr[hi] as number;
      arr[hi] = t;
    }
    if ((key[arr[hi] as number] as number) < (key[arr[mid] as number] as number)) {
      const t = arr[mid] as number;
      arr[mid] = arr[hi] as number;
      arr[hi] = t;
    }
    const pivot = key[arr[mid] as number] as number;
    let i = lo;
    let j = hi;
    for (;;) {
      do i++;
      while ((key[arr[i] as number] as number) < pivot);
      do j--;
      while ((key[arr[j] as number] as number) > pivot);
      if (i >= j) break;
      const tmp = arr[i] as number;
      arr[i] = arr[j] as number;
      arr[j] = tmp;
    }
    if (j - lo < hi - j) {
      quicksortIdx(arr, lo, j, key);
      lo = j + 1;
    } else {
      quicksortIdx(arr, j + 1, hi, key);
      hi = j;
    }
  }
  for (let i = lo + 1; i <= hi; i++) {
    const b = arr[i] as number;
    const k = key[b] as number;
    let j = i - 1;
    while (j >= lo && (key[arr[j] as number] as number) > k) {
      arr[j + 1] = arr[j] as number;
      j--;
    }
    arr[j + 1] = b;
  }
}

export function sortIdxByKey(arr: Int32Array, len: number, key: Float64Array): void {
  if (len <= 24) insertionSortIdx(arr, len, key);
  else quicksortIdx(arr, 0, len - 1, key);
}

/** Cuts stages that run from left to right into rows of nearly the same number of stages. */
export function foldRows(stages: number[][], rows: number): number[][][] {
  const count = Math.max(1, Math.min(rows, stages.length));
  const out: number[][][] = [];
  let at = 0;
  for (let b = 0; b < count; b++) {
    const size = Math.floor(stages.length / count) + (b < stages.length % count ? 1 : 0);
    out.push(stages.slice(at, at + size));
    at += size;
  }
  return out;
}

/** The two orders for rows that stand one below the other, each a run of columns from left to right. */
export function acrossOrder(rows: number[][][]): { P: number[]; M: number[] } {
  const P: number[] = [];
  const M: number[] = [];
  for (const row of rows) for (const col of row) for (const c of col) P.push(c);
  for (let b = rows.length - 1; b >= 0; b--) {
    for (const col of rows[b] as number[][]) {
      for (let i = col.length - 1; i >= 0; i--) M.push(col[i] as number);
    }
  }
  return { P, M };
}

/** The two orders for stages that run from top to bottom, each a row. */
export function downOrder(stages: number[][]): { P: number[]; M: number[] } {
  const P: number[] = [];
  const M: number[] = [];
  for (const row of stages) for (const c of row) P.push(c);
  for (let r = stages.length - 1; r >= 0; r--) for (const c of stages[r] as number[]) M.push(c);
  return { P, M };
}
