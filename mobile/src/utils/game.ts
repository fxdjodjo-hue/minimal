import { ActiveLevelState, LetterTile, LevelDefinition } from "../types";
import { buildCrosswordLayout } from "./crossword";

const nextId = (char: string, index: number) =>
  `${char}-${index}-${Math.random().toString(36).slice(2, 8)}`;

export const shuffleTiles = (tiles: LetterTile[]): LetterTile[] => {
  const copy = [...tiles];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    const swap = copy[j];
    if (!tmp || !swap) {
      continue;
    }
    copy[i] = swap;
    copy[j] = tmp;
  }
  return copy;
};

const shuffle = <T,>(values: T[]): T[] => {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i];
    const b = copy[j];
    if (a === undefined || b === undefined) {
      continue;
    }
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
};

const createPrefilledCharByWordIndex = (words: string[]): number[] => {
  const layout = buildCrosswordLayout(words);
  const result = words.map(() => 0);
  const usedCellKeys = new Set<string>();

  for (let wordIndex = 0; wordIndex < words.length; wordIndex += 1) {
    const word = words[wordIndex] ?? "";
    if (word.length <= 1) {
      result[wordIndex] = 0;
      continue;
    }

    const candidates = layout.cells
      .flatMap((cell) =>
        cell.entries
          .filter((entry) => entry.wordIndex === wordIndex && entry.charIndex > 0)
          .map((entry) => ({
            charIndex: entry.charIndex,
            cellKey: cell.key,
          }))
      )
      .filter((candidate, index, all) => all.findIndex((item) => item.charIndex === candidate.charIndex) === index);

    const shuffledCandidates = shuffle(candidates);
    const nonOverlapping = shuffledCandidates.find((candidate) => !usedCellKeys.has(candidate.cellKey));
    const selected = nonOverlapping ?? shuffledCandidates[0];

    if (selected) {
      result[wordIndex] = selected.charIndex;
      usedCellKeys.add(selected.cellKey);
      continue;
    }

    result[wordIndex] = 1 + Math.floor(Math.random() * (word.length - 1));
  }

  return result;
};

export const createTiles = (level: LevelDefinition, prefilledCharByWordIndex: number[]): LetterTile[] => {
  const lettersFromWords = level.words.flatMap((word, wordIndex) => {
    const prefilledIndex = prefilledCharByWordIndex[wordIndex] ?? 0;
    return word
      .toUpperCase()
      .split("")
      .filter((_, charIndex) => charIndex !== prefilledIndex);
  });
  const chars = [...lettersFromWords, ...level.extraLetters.toUpperCase().split("")];
  const tiles = chars.map((char, index) => ({
    id: nextId(char, index),
    char,
    used: false,
  }));
  return shuffleTiles(tiles);
};

export const createActiveLevelState = (level: LevelDefinition): ActiveLevelState => {
  const prefilledCharByWordIndex = createPrefilledCharByWordIndex(level.words);
  return {
    level,
    tiles: createTiles(level, prefilledCharByWordIndex),
    prefilledCharByWordIndex,
    solvedWords: [],
    activeWordIndex: 0,
    activeGuess: [],
    startedAt: Date.now(),
  };
};

const toSortedUnique = (indices: number[]): number[] => [...new Set(indices)].sort((a, b) => a - b);

export const getSolvedWordIndexes = (words: string[], solvedWords: string[]): Set<number> => {
  const set = new Set<number>();
  words.forEach((word, index) => {
    if (solvedWords.includes(word)) {
      set.add(index);
    }
  });
  return set;
};

export const getLockedCharIndicesByWord = (
  words: string[],
  prefilledCharByWordIndex: number[],
  solvedWordIndexes: Set<number> | number[] = []
): number[][] => {
  const layout = buildCrosswordLayout(words);
  const solvedSet = Array.isArray(solvedWordIndexes) ? new Set(solvedWordIndexes) : solvedWordIndexes;
  const lockedCellKeys = new Set<string>();

  for (const cell of layout.cells) {
    const hasLockedEntry = cell.entries.some(
      (entry) =>
        (prefilledCharByWordIndex[entry.wordIndex] ?? 0) === entry.charIndex || solvedSet.has(entry.wordIndex)
    );
    if (hasLockedEntry) {
      lockedCellKeys.add(cell.key);
    }
  }

  const byWord = words.map((word, wordIndex) => {
    const fallback = prefilledCharByWordIndex[wordIndex] ?? 0;
    const fallbackSafe = Math.max(0, Math.min(Math.max(0, word.length - 1), fallback));
    return [fallbackSafe];
  });

  for (const cell of layout.cells) {
    if (!lockedCellKeys.has(cell.key)) {
      continue;
    }
    for (const entry of cell.entries) {
      const word = words[entry.wordIndex] ?? "";
      if (entry.charIndex < 0 || entry.charIndex >= word.length) {
        continue;
      }
      byWord[entry.wordIndex]?.push(entry.charIndex);
    }
  }

  return byWord.map((indices) => toSortedUnique(indices));
};

export const getRequiredGuessLength = (word: string, lockedCharIndices: number[]): number =>
  Math.max(0, word.length - toSortedUnique(lockedCharIndices).length);

export const getExpectedGuess = (word: string, lockedCharIndices: number[]): string =>
  word
    .split("")
    .filter((_, index) => !lockedCharIndices.includes(index))
    .join("");

export const getWordCharIndexForGuessPosition = (
  word: string,
  lockedCharIndices: number[],
  guessPosition: number
): number => {
  const lockedSet = new Set(lockedCharIndices);
  let current = 0;
  for (let index = 0; index < word.length; index += 1) {
    if (lockedSet.has(index)) {
      continue;
    }
    if (current === guessPosition) {
      return index;
    }
    current += 1;
  }
  return -1;
};

export const getGuessPositionForWordCharIndex = (
  word: string,
  lockedCharIndices: number[],
  charIndex: number
): number => {
  const lockedSet = new Set(lockedCharIndices);
  if (lockedSet.has(charIndex)) {
    return -1;
  }

  let guessPosition = 0;
  for (let index = 0; index < word.length; index += 1) {
    if (lockedSet.has(index)) {
      continue;
    }
    if (index === charIndex) {
      return guessPosition;
    }
    guessPosition += 1;
  }
  return -1;
};

export const getNextWordIndex = (words: string[], solvedWords: string[]): number =>
  words.findIndex((word) => !solvedWords.includes(word));

export const releaseTiles = (tiles: LetterTile[], tileIds: string[]): LetterTile[] => {
  const idSet = new Set(tileIds);
  return tiles.map((tile) =>
    idSet.has(tile.id)
      ? {
          ...tile,
          used: false,
        }
      : tile
  );
};

export const formatDuration = (seconds: number): string => {
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
};

export const calculateLevelReward = (seconds: number, base: number): number => {
  const clamped = Math.max(12, Math.min(seconds, 180));
  const speedBonus = Math.round((180 - clamped) / 4);
  return base + speedBonus;
};
