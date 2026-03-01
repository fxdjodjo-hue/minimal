type PlacementDirection = "across" | "down";

interface Placement {
  wordIndex: number;
  word: string;
  x: number;
  y: number;
  direction: PlacementDirection;
}

interface CellEntry {
  wordIndex: number;
  charIndex: number;
}

export interface CrosswordCell {
  key: string;
  row: number;
  col: number;
  char: string;
  entries: CellEntry[];
}

export interface CrosswordLayout {
  width: number;
  height: number;
  placements: Placement[];
  cells: CrosswordCell[];
}

const toKey = (x: number, y: number) => `${x},${y}`;

const getCoords = (placement: Placement, charIndex: number) => ({
  x: placement.x + (placement.direction === "across" ? charIndex : 0),
  y: placement.y + (placement.direction === "down" ? charIndex : 0),
});

const collectOccupied = (placements: Placement[]) => {
  const occupied = new Map<string, string>();
  for (const placement of placements) {
    for (let i = 0; i < placement.word.length; i += 1) {
      const { x, y } = getCoords(placement, i);
      occupied.set(toKey(x, y), placement.word[i] ?? "");
    }
  }
  return occupied;
};

const getBounds = (placements: Placement[]) => {
  let minX = 0;
  let maxX = 0;
  let minY = 0;
  let maxY = 0;

  for (const placement of placements) {
    for (let i = 0; i < placement.word.length; i += 1) {
      const { x, y } = getCoords(placement, i);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }

  return { minX, maxX, minY, maxY };
};

const evaluateCandidate = (
  placements: Placement[],
  candidate: Placement,
  requireIntersection: boolean
) => {
  const occupied = collectOccupied(placements);
  let intersections = 0;

  for (let i = 0; i < candidate.word.length; i += 1) {
    const char = candidate.word[i] ?? "";
    const { x, y } = getCoords(candidate, i);
    const existing = occupied.get(toKey(x, y));
    if (existing && existing !== char) {
      return null;
    }
    if (existing === char) {
      intersections += 1;
    }
  }

  if (requireIntersection && intersections === 0) {
    return null;
  }

  const score = intersections * 100 - Math.abs(candidate.x) - Math.abs(candidate.y);
  return { intersections, score };
};

export const buildCrosswordLayout = (words: string[]): CrosswordLayout => {
  if (words.length === 0) {
    return { width: 0, height: 0, placements: [], cells: [] };
  }

  const normalizedWords = words.map((word) => word.toUpperCase());
  const order = normalizedWords
    .map((word, index) => ({ word, index }))
    .sort((a, b) => b.word.length - a.word.length);

  const placements: Placement[] = [
    {
      wordIndex: order[0]?.index ?? 0,
      word: order[0]?.word ?? "",
      x: 0,
      y: 0,
      direction: "across",
    },
  ];

  for (let w = 1; w < order.length; w += 1) {
    const item = order[w];
    if (!item) {
      continue;
    }

    const candidates: Array<{ placement: Placement; score: number }> = [];
    for (const placed of placements) {
      const direction: PlacementDirection = placed.direction === "across" ? "down" : "across";

      for (let i = 0; i < item.word.length; i += 1) {
        const char = item.word[i];
        if (!char) {
          continue;
        }

        for (let j = 0; j < placed.word.length; j += 1) {
          if (placed.word[j] !== char) {
            continue;
          }
          const cross = getCoords(placed, j);
          const x = direction === "across" ? cross.x - i : cross.x;
          const y = direction === "down" ? cross.y - i : cross.y;

          const candidate: Placement = {
            wordIndex: item.index,
            word: item.word,
            x,
            y,
            direction,
          };

          const evaluation = evaluateCandidate(placements, candidate, true);
          if (evaluation) {
            candidates.push({ placement: candidate, score: evaluation.score });
          }
        }
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => b.score - a.score);
      const selected = candidates[0]?.placement;
      if (selected) {
        placements.push(selected);
      }
      continue;
    }

    const { minX, maxX, minY, maxY } = getBounds(placements);
    const fallback: Placement[] = [
      { wordIndex: item.index, word: item.word, direction: "across", x: minX, y: maxY + 2 },
      { wordIndex: item.index, word: item.word, direction: "down", x: maxX + 2, y: minY },
      { wordIndex: item.index, word: item.word, direction: "across", x: minX, y: minY - 2 },
      { wordIndex: item.index, word: item.word, direction: "down", x: minX - 2, y: minY },
    ];

    let chosen: Placement | null = null;
    for (const candidate of fallback) {
      if (evaluateCandidate(placements, candidate, false)) {
        chosen = candidate;
        break;
      }
    }
    const fallbackPlacement = chosen ?? fallback[0];
    if (fallbackPlacement) {
      placements.push(fallbackPlacement);
    }
  }

  const { minX, maxX, minY, maxY } = getBounds(placements);
  const cellsByKey = new Map<string, CrosswordCell>();

  for (const placement of placements) {
    for (let i = 0; i < placement.word.length; i += 1) {
      const char = placement.word[i] ?? "";
      const point = getCoords(placement, i);
      const col = point.x - minX;
      const row = point.y - minY;
      const key = toKey(col, row);
      const existing = cellsByKey.get(key);
      if (existing) {
        existing.entries.push({ wordIndex: placement.wordIndex, charIndex: i });
      } else {
        cellsByKey.set(key, {
          key,
          row,
          col,
          char,
          entries: [{ wordIndex: placement.wordIndex, charIndex: i }],
        });
      }
    }
  }

  const normalizedPlacements = placements.map((placement) => ({
    ...placement,
    x: placement.x - minX,
    y: placement.y - minY,
  }));

  return {
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    placements: normalizedPlacements,
    cells: [...cellsByKey.values()],
  };
};
