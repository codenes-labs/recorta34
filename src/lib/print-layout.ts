// Regras de layout de impressão (milímetros). Módulo puro: sem DOM, seguro para SSR e testes.

export const PHOTO_COUNTS = [1, 2, 4, 6, 8, 12, 15, 20] as const;
export const FILL_SHEET = "fill" as const;
export type PhotoCount = number | typeof FILL_SHEET;
export const DEFAULT_COUNT: PhotoCount = FILL_SHEET;

export const PHOTO_SIZES = [
  { id: "3x4", label: "3x4 cm", width: 30, height: 40, pixelWidth: 600, pixelHeight: 800 },
  { id: "4x6", label: "4x6 cm", width: 40, height: 60, pixelWidth: 800, pixelHeight: 1200 },
  { id: "5x7", label: "5x7 cm", width: 50, height: 70, pixelWidth: 750, pixelHeight: 1050 },
] as const;
export type PhotoSize = (typeof PHOTO_SIZES)[number];
export type PhotoSizeId = PhotoSize["id"];
export const DEFAULT_SIZE: PhotoSize = PHOTO_SIZES[0];

export type Paper = {
  id: string;
  label: string;
  width: number;
  height: number;
  margin: number;
  gap: number;
  allowRotate: boolean;
};

export const PAPERS = {
  a4: { id: "a4", label: "A4", width: 210, height: 297, margin: 10, gap: 2, allowRotate: false },
  foto10x15: {
    id: "foto10x15",
    label: "10 × 15 cm",
    width: 100,
    height: 150,
    margin: 5,
    gap: 2,
    allowRotate: true,
  },
} as const satisfies Record<string, Paper>;
export type PaperId = keyof typeof PAPERS;

export type SizeSelection = { sizeId: PhotoSizeId; count: PhotoCount }[];
export type Placement = {
  sizeId: PhotoSizeId;
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
};

type Band = {
  size: PhotoSize;
  cellWidth: number;
  cellHeight: number;
  rotated: boolean;
  columns: number;
  rows: number;
  fixed: number | null;
};

function sizeById(id: string): PhotoSize {
  const size = PHOTO_SIZES.find((s) => s.id === id);
  if (!size) throw new Error("Tamanho de foto inválido.");
  return size;
}

function usable(paper: Paper) {
  return { width: paper.width - 2 * paper.margin, height: paper.height - 2 * paper.margin };
}

function bestCell(paper: Paper, size: PhotoSize) {
  const { width, height } = usable(paper);
  const options: { w: number; h: number; rotated: boolean }[] = [
    { w: size.width, h: size.height, rotated: false },
  ];
  if (paper.allowRotate) options.push({ w: size.height, h: size.width, rotated: true });
  const scored = options.map((o) => {
    const columns = Math.floor((width + paper.gap) / (o.w + paper.gap));
    const rows = Math.floor((height + paper.gap) / (o.h + paper.gap));
    return { ...o, columns, capacity: columns * rows };
  });
  return scored.reduce((best, o) => (o.capacity > best.capacity ? o : best));
}

function stackHeight(paper: Paper, bands: Band[]) {
  const active = bands.filter((b) => b.rows > 0);
  if (!active.length) return 0;
  return (
    active.reduce((sum, b) => sum + b.rows * b.cellHeight + (b.rows - 1) * paper.gap, 0) +
    (active.length - 1) * paper.gap
  );
}

function plan(paper: Paper, selection: SizeSelection, validateCounts: boolean): Placement[] {
  if (!selection.length) throw new Error("Escolha ao menos um tamanho.");
  if (new Set(selection.map((s) => s.sizeId)).size !== selection.length)
    throw new Error("Tamanho repetido na seleção.");
  const available = usable(paper);
  const bands: Band[] = PHOTO_SIZES.flatMap((size) => {
    const entry = selection.find((s) => s.sizeId === size.id);
    if (!entry) return [];
    const cell = bestCell(paper, size);
    if (cell.columns < 1) throw new Error("Esse tamanho não cabe na folha.");
    const fixed = entry.count === FILL_SHEET ? null : entry.count;
    if (fixed !== null) {
      if (validateCounts && !PHOTO_COUNTS.some((value) => value === fixed))
        throw new Error("Quantidade de fotos inválida.");
      if (!Number.isInteger(fixed) || fixed < 1) throw new Error("Quantidade de fotos inválida.");
    }
    return [
      {
        size,
        cellWidth: cell.w,
        cellHeight: cell.h,
        rotated: cell.rotated,
        columns: cell.columns,
        rows: fixed === null ? 0 : Math.ceil(fixed / cell.columns),
        fixed,
      },
    ];
  });
  if (stackHeight(paper, bands) > available.height)
    throw new Error("Essa quantidade não cabe na folha.");

  const fills = bands.filter((b) => b.fixed === null);
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const band of fills) {
      band.rows += 1;
      if (stackHeight(paper, bands) <= available.height) progressed = true;
      else band.rows -= 1;
    }
  }

  // Sempre a partir do topo (margem superior); só a horizontal é centralizada.
  const offsetY = paper.margin;
  const placements: Placement[] = [];
  let y = offsetY;
  for (const band of bands) {
    if (band.rows < 1) continue;
    const gridWidth = band.columns * band.cellWidth + (band.columns - 1) * paper.gap;
    const offsetX = paper.margin + (available.width - gridWidth) / 2;
    const total = band.fixed ?? band.rows * band.columns;
    for (let i = 0; i < total; i++) {
      placements.push({
        sizeId: band.size.id,
        x: offsetX + (i % band.columns) * (band.cellWidth + paper.gap),
        y: y + Math.floor(i / band.columns) * (band.cellHeight + paper.gap),
        width: band.cellWidth,
        height: band.cellHeight,
        rotated: band.rotated,
      });
    }
    y += band.rows * band.cellHeight + (band.rows - 1) * paper.gap + paper.gap;
  }
  return placements;
}

export function layoutSheet(paper: Paper, selection: SizeSelection): Placement[] {
  sizeSelectionGuard(selection);
  return plan(paper, selection, true);
}

function sizeSelectionGuard(selection: SizeSelection) {
  for (const item of selection) sizeById(item.sizeId);
}

export function sheetTotals(placements: Placement[]) {
  const bySize: Partial<Record<PhotoSizeId, number>> = {};
  for (const p of placements) bySize[p.sizeId] = (bySize[p.sizeId] ?? 0) + 1;
  return bySize;
}

/** Maior quantidade que `sizeId` aceita mantendo as demais escolhas da seleção. */
export function remainingCapacity(paper: Paper, selection: SizeSelection, sizeId: PhotoSizeId) {
  const others = selection.filter((s) => s.sizeId !== sizeId);
  let best = 0;
  for (let n = 1; n <= 500; n++) {
    try {
      plan(paper, [...others, { sizeId, count: n }], false);
      best = n;
    } catch {
      break;
    }
  }
  return best;
}

/** Contornos finos de corte: um retângulo por foto. */
export function cutLineRects(placements: Placement[]) {
  return placements.map(({ x, y, width, height }) => ({ x, y, width, height }));
}
