/**
 * Boards of specimens: shares a row of named specimens (`markedRow()`) among as few lines as they
 * need, always full ones. Seven badges go 4 + 3 and never 6 + 1, whatever the width of the page.
 */

/** Items per line, the longest lines first. */
export function boardLines(count: number, lines: number): readonly number[] {
  return Array.from({ length: lines }, (_, i) => Math.floor(count / lines) + (i < count % lines ? 1 : 0));
}

export interface BoardOptions {
  /** Most specimens that go on a line. */
  readonly cols?: number;
  /** Lines the author asks for (`[1, 2]`), kept while they fit. */
  readonly rows?: readonly number[];
}

/** Fewest lines where every specimen fits its cell; one line may also give each one the room it asks for. */
export function planBoard(widths: readonly number[], room: number, gap: number, { cols = widths.length, rows }: BoardOptions = {}): { readonly lines: readonly number[]; readonly even: boolean } {
  const count = widths.length;
  const fits = (lines: readonly number[]): boolean => {
    let from = 0;
    return lines.every((size) => Math.max(...widths.slice(from, (from += size))) <= (room - gap * (size - 1)) / size);
  };
  if (rows && rows.reduce((sum, size) => sum + size, 0) === count && fits(rows)) return { lines: rows, even: true };
  for (let n = Math.ceil(count / Math.max(1, cols)); n < count; n += 1) {
    const lines = boardLines(count, n);
    if (fits(lines)) return { lines, even: true };
    if (n === 1 && widths.reduce((sum, width) => sum + width, gap * (count - 1)) <= room) return { lines, even: false };
  }
  return { lines: boardLines(count, count), even: true };
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

function layBoard(board: HTMLElement): void {
  const items = Array.from(board.children) as HTMLElement[];
  if (!items.length || !board.parentElement) return;
  board.removeAttribute('data-lines');
  board.setAttribute('data-measuring', '');
  const widths = items.map((item) => Math.ceil(item.getBoundingClientRect().width));
  board.removeAttribute('data-measuring');
  const room = board.clientWidth;
  if (!room) return;
  const { lines, even } = planBoard(widths, room, parseFloat(getComputedStyle(board).columnGap) || 0, {
    cols: Number(board.dataset.cols) || items.length,
    rows: board.dataset.rows?.split(' ').map(Number),
  });
  const tracks = lines.reduce((all, size) => (all * size) / gcd(all, size), 1);
  board.style.setProperty('--doc-tracks', even ? `repeat(${tracks}, minmax(0, 1fr))` : `repeat(${tracks}, auto)`);
  lines.flatMap((size) => Array<number>(size).fill(tracks / size)).forEach((span, i) => items[i]?.style.setProperty('--doc-span', String(span)));
  board.style.setProperty('--doc-lines', String(lines.length));
  board.dataset.lines = String(lines.length);
}

/** Lays every board of a page and again whenever its width, its letters or its live options change. */
export function bindBoards(container: ParentNode): () => void {
  const boards = Array.from(container.querySelectorAll<HTMLElement>('.doc-labeled-grid'));
  if (!boards.length || typeof ResizeObserver === 'undefined') return () => {};
  const seen = new WeakMap<Element, number>();
  const observer = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      if (seen.get(target) === contentRect.width) continue;
      seen.set(target, contentRect.width);
      layBoard(target as HTMLElement);
    }
  });
  const layAll = () => boards.forEach(layBoard);
  layAll();
  boards.forEach((board) => observer.observe(board));
  // An option of the foot may turn or grow the specimens: a clock on its side needs a line of its own
  const onOption = (event: Event) => {
    const frame = (event.target as Element | null)?.closest?.('.doc-stage-foot > .doc-controls')?.closest('.doc-showcase-frame');
    if (frame) requestAnimationFrame(() => boards.filter((board) => frame.contains(board)).forEach(layBoard));
  };
  container.addEventListener('click', onOption);
  let live = true;
  void document.fonts?.ready.then(() => live && layAll());
  return () => {
    live = false;
    container.removeEventListener('click', onOption);
    observer.disconnect();
  };
}
