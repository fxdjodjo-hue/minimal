import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import { REVEAL_COST, SKIP_COST } from "../constants";
import { BackButton } from "../components/BackButton";
import { CoinBadge } from "../components/CoinBadge";
import { MotionPressable } from "../components/MotionPressable";
import { effectsEngine } from "../audio/effects/effectsEngine";
import { ActiveLevelState, CompletionState } from "../types";
import { hardShadow, palette, radius, spacing, softShadow } from "../theme";
import { buildCrosswordLayout } from "../utils/crossword";
import {
  formatDuration,
  getGuessPositionForWordCharIndex,
  getLockedCharIndicesByWord,
  getSolvedWordIndexes,
} from "../utils/game";

interface GameScreenProps {
  activeLevel: ActiveLevelState;
  completion: CompletionState | null;
  elapsedSeconds: number;
  coins: number;
  onBack: () => void;
  onTile: (tileId: string) => void;
  onReveal: () => void;
  onShuffle: () => void;
  onSkip: () => void;
  onNextAfterCompletion: () => void;
}

export const GameScreen = ({
  activeLevel,
  completion,
  elapsedSeconds,
  coins,
  onBack,
  onTile,
  onReveal,
  onShuffle,
  onSkip,
  onNextAfterCompletion,
}: GameScreenProps) => {
  const { width: windowWidth } = useWindowDimensions();
  const solvedCount = activeLevel.solvedWords.length;
  const totalWords = activeLevel.level.words.length;
  const progressLabel = `${solvedCount}/${totalWords}`;

  const guessByTileId = useMemo(() => {
    return new Map(activeLevel.activeGuess.map((entry) => [entry.tileId, entry]));
  }, [activeLevel.activeGuess]);

  const visibleTiles = useMemo(
    () => activeLevel.tiles.filter((tile) => !tile.used || guessByTileId.has(tile.id)),
    [activeLevel.tiles, guessByTileId]
  );

  const crosswordLayout = useMemo(
    () => buildCrosswordLayout(activeLevel.level.words),
    [activeLevel.level.words]
  );

  const crosswordCellMap = useMemo(
    () => new Map(crosswordLayout.cells.map((cell) => [cell.key, cell])),
    [crosswordLayout.cells]
  );

  const solvedWordIndexes = useMemo(() => {
    const set = new Set<number>();
    activeLevel.level.words.forEach((word, index) => {
      if (activeLevel.solvedWords.includes(word)) {
        set.add(index);
      }
    });
    return set;
  }, [activeLevel.level.words, activeLevel.solvedWords]);

  const crosswordStarts = useMemo(() => {
    const map = new Map<string, number>();
    crosswordLayout.placements.forEach((placement, index) => {
      map.set(`${placement.x},${placement.y}`, index + 1);
    });
    return map;
  }, [crosswordLayout.placements]);

  const lockedCharIndicesByWord = useMemo(
    () =>
      getLockedCharIndicesByWord(
        activeLevel.level.words,
        activeLevel.prefilledCharByWordIndex,
        getSolvedWordIndexes(activeLevel.level.words, activeLevel.solvedWords)
      ),
    [activeLevel.level.words, activeLevel.prefilledCharByWordIndex, activeLevel.solvedWords]
  );

  const lockedSetByWord = useMemo(
    () => lockedCharIndicesByWord.map((indices) => new Set(indices)),
    [lockedCharIndicesByWord]
  );

  const cellGap = crosswordLayout.width > 10 ? 3 : 4;
  const boardWidthLimit = Math.min(500, Math.max(280, windowWidth - 72));
  const cellSize =
    crosswordLayout.width === 0
      ? 24
      : Math.max(
          20,
          Math.min(
            40,
            Math.floor((boardWidthLimit - (crosswordLayout.width - 1) * cellGap) / crosswordLayout.width)
          )
        );
  const boardWidth =
    crosswordLayout.width === 0 ? 0 : crosswordLayout.width * cellSize + (crosswordLayout.width - 1) * cellGap;
  const tileGap = 8;
  const tileAreaWidth = Math.min(500, Math.max(280, windowWidth - 72));
  const tileSize = Math.max(42, Math.min(50, Math.floor((tileAreaWidth - tileGap * 5) / 6)));

  return (
    <View style={styles.gameWrap}>
      <View style={styles.sectionHeader}>
        <View style={[styles.headerSide, styles.headerSideLeft]}>
          <BackButton onPress={onBack} />
        </View>
        <View style={styles.headerCenter}>
          <View style={styles.timerPill}>
            <Text style={styles.timerText}>{formatDuration(elapsedSeconds)}</Text>
          </View>
        </View>
        <View style={[styles.headerSide, styles.headerSideRight]}>
          <CoinBadge coins={coins} />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <View style={styles.levelPill}>
            <Ionicons name="layers-outline" size={14} color={palette.ink} />
            <Text style={styles.levelPillText}>Livello {activeLevel.level.id}</Text>
          </View>
          <View style={styles.levelPill}>
            <Ionicons name="checkmark-circle-outline" size={14} color={palette.ink} />
            <Text style={styles.levelPillText}>{progressLabel}</Text>
          </View>
        </View>

        <View style={styles.wordsCard}>
          <View style={styles.crosswordWrap}>
            <View style={[styles.crosswordBoard, { width: boardWidth }]}>
              {Array.from({ length: crosswordLayout.height }).map((_, row) => (
                <View
                  key={`row-${row}`}
                  style={[
                    styles.crosswordRow,
                    { gap: cellGap, marginBottom: row === crosswordLayout.height - 1 ? 0 : cellGap },
                  ]}
                >
                  {Array.from({ length: crosswordLayout.width }).map((__, col) => {
                    const key = `${col},${row}`;
                    const cell = crosswordCellMap.get(key);
                    if (!cell) {
                      return <View key={key} style={{ width: cellSize, height: cellSize }} />;
                    }

                    let showChar = "";
                    let isSolved = false;
                    let isActive = false;
                    let isHinted = false;
                    let isPrefilled = false;

                    for (const entry of cell.entries) {
                      const solvedWord = solvedWordIndexes.has(entry.wordIndex);
                      const wordLockedSet = lockedSetByWord[entry.wordIndex] ?? new Set<number>();
                      const wordLockedIndices = lockedCharIndicesByWord[entry.wordIndex] ?? [];
                      const isEntryLocked = wordLockedSet.has(entry.charIndex);

                      if (isEntryLocked) {
                        isPrefilled = true;
                        if (!showChar) {
                          showChar = cell.char;
                        }
                      }
                      if (solvedWord) {
                        isSolved = true;
                        showChar = cell.char;
                      }
                      if (entry.wordIndex === activeLevel.activeWordIndex && !solvedWord) {
                        isActive = true;
                        if (!isEntryLocked) {
                          const guessIndex = getGuessPositionForWordCharIndex(
                            activeLevel.level.words[entry.wordIndex] ?? "",
                            wordLockedIndices,
                            entry.charIndex
                          );
                          const guessEntry = guessIndex >= 0 ? activeLevel.activeGuess[guessIndex] : undefined;
                          if (!isSolved && guessEntry) {
                            showChar = guessEntry.char;
                          }
                          if (guessEntry?.hinted) {
                            isHinted = true;
                          }
                        }
                      }
                    }

                    const startNumber = crosswordStarts.get(key);
                    const hasValue = showChar.length > 0;
                    const isCross = cell.entries.length > 1;

                    return (
                      <View
                        key={key}
                        style={[
                          styles.crosswordCell,
                          { width: cellSize, height: cellSize },
                          isActive ? styles.crosswordCellActive : null,
                          hasValue ? styles.crosswordCellFilled : null,
                          isSolved ? styles.crosswordCellSolved : null,
                          isHinted ? styles.crosswordCellHinted : null,
                          isPrefilled ? styles.crosswordCellPrefilled : null,
                          isCross ? styles.crosswordCellCross : null,
                        ]}
                      >
                        {startNumber ? <Text style={styles.crosswordIndex}>{startNumber}</Text> : null}
                        <Text style={[styles.crosswordChar, hasValue ? styles.crosswordCharVisible : null]}>
                          {showChar || " "}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <MotionPressable
            accessibilityLabel="Usa aiuto"
            style={[styles.actionCircle, styles.actionCircleWarm]}
            onPress={onReveal}
            scaleTo={0.92}
          >
            <Ionicons name="bulb-outline" size={18} color="#785317" />
            <View style={styles.actionCostBadge}>
              <FontAwesome6 name="coins" size={9} color="#b98923" />
              <Text style={styles.actionCostText}>{REVEAL_COST}</Text>
            </View>
          </MotionPressable>

          <MotionPressable
            accessibilityLabel="Salta livello"
            style={[styles.actionCircle, styles.actionCircleDanger]}
            onPress={onSkip}
            scaleTo={0.92}
          >
            <Ionicons name="play-skip-forward-outline" size={18} color="#7d4545" />
            <View style={[styles.actionCostBadge, styles.actionCostBadgeDanger]}>
              <FontAwesome6 name="coins" size={9} color="#b56f6f" />
              <Text style={styles.actionCostTextDanger}>{SKIP_COST}</Text>
            </View>
          </MotionPressable>
        </View>

        <View style={styles.tilesCard}>
          <View style={styles.tileGrid}>
            {visibleTiles.map((tile) => (
              <Pressable
                key={tile.id}
                onPress={() => {
                  effectsEngine.playClick();
                  onTile(tile.id);
                }}
                style={({ pressed }) => [
                  styles.tile,
                  { width: tileSize, height: tileSize },
                  tile.used ? styles.tileUsed : null,
                  guessByTileId.get(tile.id)?.hinted ? styles.tileHinted : null,
                  pressed && completion === null ? styles.tilePressed : null,
                ]}
                disabled={completion !== null}
              >
                <Text
                  style={[
                    styles.tileText,
                    tile.used ? styles.tileTextUsed : null,
                    guessByTileId.get(tile.id)?.hinted ? styles.tileTextHinted : null,
                  ]}
                >
                  {tile.char}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.tilesFooter}>
            <MotionPressable
              accessibilityLabel="Mescola lettere"
              style={styles.tilesShuffleButton}
              onPress={onShuffle}
              scaleTo={0.9}
            >
              <Ionicons name="shuffle-outline" size={15} color={palette.ink} />
            </MotionPressable>
          </View>
        </View>
      </View>

      {completion ? (
        <View style={styles.completionOverlay}>
          <View style={styles.completionCard}>
            <Text style={styles.completionTitle}>Livello completato</Text>
            <View style={styles.completionMetaRow}>
              <Ionicons name="time-outline" size={16} color={palette.slate} />
              <Text style={styles.completionMeta}>Tempo: {formatDuration(completion.elapsedSeconds)}</Text>
            </View>
            <View style={styles.completionMetaRow}>
              <Ionicons name="cash-outline" size={16} color={palette.slate} />
              <Text style={styles.completionMeta}>Ricompensa: +{completion.reward}</Text>
            </View>

            <View style={styles.completionButtons}>
              <MotionPressable style={styles.completionButtonPrimary} onPress={onNextAfterCompletion} scaleTo={0.97}>
                <Text style={styles.completionButtonPrimaryText}>
                  {completion.nextLevel === null ? "Home" : `Livello ${completion.nextLevel}`}
                </Text>
              </MotionPressable>
              <MotionPressable style={styles.completionButtonGhost} onPress={onBack} scaleTo={0.97}>
                <Text style={styles.completionButtonGhostText}>Chiudi</Text>
              </MotionPressable>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  gameWrap: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  headerSide: {
    width: 112,
  },
  headerSideLeft: {
    alignItems: "flex-start",
  },
  headerSideRight: {
    alignItems: "flex-end",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  timerPill: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.borderSoft,
    backgroundColor: "rgba(255,255,255,0.82)",
    minWidth: 92,
    alignItems: "center",
    paddingVertical: 9,
    paddingHorizontal: 14,
    ...softShadow,
  },
  timerText: {
    color: palette.inkStrong,
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.4,
  },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    justifyContent: "center",
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  levelPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.borderSoft,
    backgroundColor: "rgba(255,255,255,0.76)",
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    ...softShadow,
  },
  levelPillText: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "800",
  },
  wordsCard: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    ...softShadow,
  },
  crosswordWrap: {
    alignItems: "center",
  },
  crosswordBoard: {
    padding: 0,
    borderRadius: 0,
    borderWidth: 0,
    borderColor: "transparent",
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  crosswordRow: {
    flexDirection: "row",
  },
  crosswordCell: {
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: "#7ea4c0",
    backgroundColor: "#fbfdff",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  crosswordCellActive: {
    borderColor: "#4f95c0",
    backgroundColor: "#e6f3fc",
  },
  crosswordCellFilled: {
    backgroundColor: "#eff8ff",
  },
  crosswordCellSolved: {
    borderColor: "#63b99d",
    backgroundColor: "#e7f8f1",
  },
  crosswordCellHinted: {
    borderColor: "#c59f62",
    backgroundColor: "#f8efdd",
  },
  crosswordCellPrefilled: {
    borderColor: "#8bb3ce",
    backgroundColor: "#eef6fd",
  },
  crosswordCellCross: {
    borderWidth: 2,
  },
  crosswordIndex: {
    position: "absolute",
    top: 1,
    left: 3,
    fontSize: 9,
    lineHeight: 9,
    color: "#4b6a80",
    fontWeight: "800",
  },
  crosswordChar: {
    color: "transparent",
    fontSize: 19,
    fontWeight: "800",
    lineHeight: 21,
    letterSpacing: 0.4,
  },
  crosswordCharVisible: {
    color: palette.inkStrong,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: spacing.sm,
    marginBottom: spacing.md,
    alignSelf: "flex-start",
    paddingLeft: 2,
  },
  actionCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    ...softShadow,
  },
  actionCircleWarm: {
    borderColor: palette.warmBorder,
    backgroundColor: palette.warm,
  },
  actionCircleDanger: {
    borderColor: "#dfadad",
    backgroundColor: palette.dangerSoft,
  },
  actionCostBadge: {
    position: "absolute",
    bottom: -6,
    right: -9,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "rgba(200, 167, 102, 0.7)",
    backgroundColor: "#fff6e8",
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  actionCostBadgeDanger: {
    borderColor: "#d7aaaa",
    backgroundColor: "#fff2f2",
  },
  actionCostText: {
    color: "#775216",
    fontWeight: "800",
    fontSize: 11,
  },
  actionCostTextDanger: {
    color: "#7d4646",
    fontWeight: "800",
    fontSize: 11,
  },
  tilesCard: {
    backgroundColor: palette.panelStrong,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: palette.borderSoft,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    ...hardShadow,
  },
  tilesShuffleButton: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  tileGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  tilesFooter: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  tile: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  tilePressed: {
    transform: [{ scale: 0.94 }],
  },
  tileUsed: {
    backgroundColor: "#e5eff8",
    borderColor: "#bfd2e4",
  },
  tileHinted: {
    backgroundColor: "#f4ebd8",
    borderColor: "#d9c29b",
  },
  tileText: {
    color: palette.inkStrong,
    fontWeight: "800",
    fontSize: 21,
  },
  tileTextUsed: {
    color: "#64829a",
  },
  tileTextHinted: {
    color: "#8b6520",
  },
  completionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(8, 27, 44, 0.36)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  completionCard: {
    width: "100%",
    borderRadius: radius.card,
    backgroundColor: palette.cloud,
    borderColor: palette.border,
    borderWidth: 1,
    padding: spacing.lg,
    ...hardShadow,
  },
  completionTitle: {
    color: palette.inkStrong,
    fontSize: 24,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  completionMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  completionMeta: {
    color: palette.slate,
    fontSize: 15,
    fontWeight: "700",
  },
  completionButtons: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  completionButtonPrimary: {
    borderRadius: radius.pill,
    backgroundColor: palette.teal,
    borderColor: palette.tealDeep,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  completionButtonPrimaryText: {
    color: "#f4fffe",
    fontWeight: "800",
    fontSize: 16,
  },
  completionButtonGhost: {
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.74)",
    borderColor: palette.border,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  completionButtonGhostText: {
    color: palette.ink,
    fontWeight: "800",
    fontSize: 16,
  },
});
