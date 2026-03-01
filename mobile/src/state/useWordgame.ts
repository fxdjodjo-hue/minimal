import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  SKIP_COST,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  REVEAL_COST,
  SHOP_AD_COOLDOWN_MS,
  SHOP_AD_REWARD,
  STORAGE_KEYS,
} from "../constants";
import { LEVELS } from "../data/levels";
import { usePersistentState } from "../hooks/usePersistentState";
import { ActiveLevelState, CompletionState, GameSettings, ScreenName } from "../types";
import {
  calculateLevelReward,
  createActiveLevelState,
  getExpectedGuess,
  getLockedCharIndicesByWord,
  getNextWordIndex,
  getRequiredGuessLength,
  getSolvedWordIndexes,
  getWordCharIndexForGuessPosition,
  releaseTiles,
  shuffleTiles,
} from "../utils/game";

const clampLevel = (level: number) => Math.max(1, Math.min(level, LEVELS.length));

export interface WordgameController {
  ready: boolean;
  screen: ScreenName;
  profileName: string;
  avatarId: string;
  settings: GameSettings;
  coins: number;
  currentLevel: number;
  unlockedLevel: number;
  visibleLevel: number;
  activeLevel: ActiveLevelState | null;
  completion: CompletionState | null;
  elapsedSeconds: number;
  shopAdRewardRemainingMs: number;
  toast: string;
  setScreen: (screen: ScreenName) => void;
  setProfileName: (value: string) => void;
  setAvatar: (avatarId: string) => void;
  setSetting: (key: keyof Omit<GameSettings, "language">, value: boolean) => void;
  setLanguage: (lang: GameSettings["language"]) => void;
  startVisibleLevel: () => void;
  startLevel: (requestedLevel: number) => void;
  closeGameToHome: () => void;
  appendTile: (tileId: string) => void;
  undoGuess: () => void;
  clearGuess: () => void;
  shuffleLetters: () => void;
  revealLetter: () => void;
  skipLevel: () => void;
  claimShopAdReward: () => void;
  goToNextAfterCompletion: () => void;
}

export const useWordgame = (): WordgameController => {
  const { value: profile, setValue: setProfile, ready: profileReady } = usePersistentState(
    STORAGE_KEYS.profile,
    DEFAULT_PROFILE
  );
  const { value: settings, setValue: setSettings, ready: settingsReady } = usePersistentState(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS
  );
  const { value: coins, setValue: setCoins, ready: coinsReady } = usePersistentState(
    STORAGE_KEYS.coins,
    150
  );
  const { value: currentLevel, setValue: setCurrentLevel, ready: currentLevelReady } = usePersistentState(
    STORAGE_KEYS.currentLevel,
    1
  );
  const { value: unlockedLevel, setValue: setUnlockedLevel, ready: unlockedLevelReady } = usePersistentState(
    STORAGE_KEYS.unlockedLevel,
    1
  );
  const { value: shopAdRewardAt, setValue: setShopAdRewardAt, ready: shopAdRewardAtReady } = usePersistentState(
    STORAGE_KEYS.shopAdRewardAt,
    0
  );

  const [screen, setScreen] = useState<ScreenName>("home");
  const [activeLevel, setActiveLevel] = useState<ActiveLevelState | null>(null);
  const [completion, setCompletion] = useState<CompletionState | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [shopNow, setShopNow] = useState(() => Date.now());
  const [toast, setToast] = useState("");

  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ready =
    profileReady && settingsReady && coinsReady && currentLevelReady && unlockedLevelReady && shopAdRewardAtReady;
  const visibleLevel = clampLevel(Math.min(currentLevel, unlockedLevel));

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToast("");
    }, 1700);
  }, []);

  useEffect(
    () => () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (screen !== "game" || !activeLevel || completion) {
      return;
    }
    const tick = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - activeLevel.startedAt) / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => {
      clearInterval(id);
    };
  }, [activeLevel?.startedAt, completion, screen]);

  useEffect(() => {
    if (screen !== "shop") {
      return;
    }
    setShopNow(Date.now());
    const id = setInterval(() => {
      setShopNow(Date.now());
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [screen]);

  const rewardClock = screen === "shop" ? shopNow : Date.now();
  const shopAdRewardRemainingMs = Math.max(0, SHOP_AD_COOLDOWN_MS - (rewardClock - shopAdRewardAt));

  const startLevel = useCallback(
    (requestedLevel: number) => {
      const levelId = clampLevel(Math.min(requestedLevel, unlockedLevel));
      const level = LEVELS[levelId - 1];
      if (!level) {
        showToast("Livello non disponibile");
        return;
      }

      setCurrentLevel(levelId);
      setActiveLevel(createActiveLevelState(level));
      setCompletion(null);
      setElapsedSeconds(0);
      setScreen("game");
    },
    [setCurrentLevel, showToast, unlockedLevel]
  );

  const completeLevel = useCallback(
    (state: ActiveLevelState) => {
      const elapsed = Math.max(1, Math.floor((Date.now() - state.startedAt) / 1000));
      const reward = calculateLevelReward(elapsed, state.level.rewardBase);
      const nextLevel = state.level.id < LEVELS.length ? state.level.id + 1 : null;

      setCoins((prev) => prev + reward);
      setUnlockedLevel((prev) => Math.max(prev, clampLevel(state.level.id + 1)));
      if (nextLevel !== null) {
        setCurrentLevel(nextLevel);
      }
      setCompletion({
        reward,
        elapsedSeconds: elapsed,
        nextLevel,
      });
      showToast(`Livello completato +${reward}`);
    },
    [setCoins, setCurrentLevel, setUnlockedLevel, showToast]
  );

  const evaluateGuess = useCallback(
    (candidateState: ActiveLevelState): ActiveLevelState => {
      const targetWord = candidateState.level.words[candidateState.activeWordIndex];
      const solvedWordIndexes = getSolvedWordIndexes(candidateState.level.words, candidateState.solvedWords);
      const lockedByWord = getLockedCharIndicesByWord(
        candidateState.level.words,
        candidateState.prefilledCharByWordIndex,
        solvedWordIndexes
      );
      const lockedIndices = lockedByWord[candidateState.activeWordIndex] ?? [];
      const requiredLength = targetWord ? getRequiredGuessLength(targetWord, lockedIndices) : 0;
      if (!targetWord || candidateState.activeGuess.length < requiredLength) {
        return candidateState;
      }

      const guess = candidateState.activeGuess.map((entry) => entry.char).join("");
      if (guess === getExpectedGuess(targetWord, lockedIndices)) {
        const solvedWords = candidateState.solvedWords.includes(targetWord)
          ? candidateState.solvedWords
          : [...candidateState.solvedWords, targetWord];

        if (solvedWords.length === candidateState.level.words.length) {
          const solvedState: ActiveLevelState = {
            ...candidateState,
            solvedWords,
            activeGuess: [],
          };
          completeLevel(solvedState);
          return solvedState;
        }

        const nextWordIndex = getNextWordIndex(candidateState.level.words, solvedWords);
        showToast("Parola completata");
        return {
          ...candidateState,
          solvedWords,
          activeWordIndex: nextWordIndex === -1 ? candidateState.activeWordIndex : nextWordIndex,
          activeGuess: [],
        };
      }

      const releasableTileIds = candidateState.activeGuess
        .filter((entry) => !entry.hinted)
        .map((entry) => entry.tileId);
      const resetTiles = releaseTiles(candidateState.tiles, releasableTileIds);
      showToast("Tentativo non corretto");

      return {
        ...candidateState,
        activeGuess: [],
        tiles: resetTiles,
      };
    },
    [completeLevel, showToast]
  );

  const appendTileInternal = useCallback(
    (tileId: string, hinted: boolean) => {
      setActiveLevel((prev) => {
        if (!prev || completion) {
          return prev;
        }
        const tile = prev.tiles.find((item) => item.id === tileId);
        if (!tile || tile.used) {
          return prev;
        }

        const targetWord = prev.level.words[prev.activeWordIndex];
        const solvedWordIndexes = getSolvedWordIndexes(prev.level.words, prev.solvedWords);
        const lockedByWordWithSolved = getLockedCharIndicesByWord(
          prev.level.words,
          prev.prefilledCharByWordIndex,
          solvedWordIndexes
        );
        const lockedIndices = lockedByWordWithSolved[prev.activeWordIndex] ?? [];
        const requiredLength = targetWord ? getRequiredGuessLength(targetWord, lockedIndices) : 0;
        if (!targetWord || prev.activeGuess.length >= requiredLength) {
          return prev;
        }

        const nextTiles = prev.tiles.map((item) =>
          item.id === tileId
            ? {
                ...item,
                used: true,
              }
            : item
        );
        const nextGuess = [...prev.activeGuess, { tileId, char: tile.char, hinted }];
        return evaluateGuess({
          ...prev,
          tiles: nextTiles,
          activeGuess: nextGuess,
        });
      });
    },
    [completion, evaluateGuess]
  );

  const appendTile = useCallback(
    (tileId: string) => {
      setActiveLevel((prev) => {
        if (!prev || completion) {
          return prev;
        }

        const tile = prev.tiles.find((item) => item.id === tileId);
        if (!tile) {
          return prev;
        }

        if (tile.used) {
          const guessIndex = prev.activeGuess.findIndex((entry) => entry.tileId === tileId);
          if (guessIndex === -1) {
            return prev;
          }
          const guessEntry = prev.activeGuess[guessIndex];
          if (guessEntry?.hinted) {
            showToast("Lettera aiuto bloccata");
            return prev;
          }

          return {
            ...prev,
            activeGuess: prev.activeGuess.filter((entry) => entry.tileId !== tileId),
            tiles: prev.tiles.map((entry) =>
              entry.id === tileId
                ? {
                    ...entry,
                    used: false,
                  }
                : entry
            ),
          };
        }

        const targetWord = prev.level.words[prev.activeWordIndex];
        const solvedWordIndexes = getSolvedWordIndexes(prev.level.words, prev.solvedWords);
        const lockedByWordWithSolved = getLockedCharIndicesByWord(
          prev.level.words,
          prev.prefilledCharByWordIndex,
          solvedWordIndexes
        );
        const lockedIndices = lockedByWordWithSolved[prev.activeWordIndex] ?? [];
        const requiredLength = targetWord ? getRequiredGuessLength(targetWord, lockedIndices) : 0;
        if (!targetWord || prev.activeGuess.length >= requiredLength) {
          return prev;
        }

        const expectedCharIndex = getWordCharIndexForGuessPosition(
          targetWord,
          lockedIndices,
          prev.activeGuess.length
        );
        const expectedChar = expectedCharIndex === -1 ? undefined : targetWord[expectedCharIndex];
        const lockedChars = new Set(lockedIndices.map((index) => targetWord[index]));
        if (lockedChars.has(tile.char) && tile.char !== expectedChar) {
          showToast("Lettera bloccata");
          return prev;
        }

        const nextTiles = prev.tiles.map((entry) =>
          entry.id === tileId
            ? {
                ...entry,
                used: true,
              }
            : entry
        );
        const nextGuess = [...prev.activeGuess, { tileId, char: tile.char, hinted: false }];
        return evaluateGuess({
          ...prev,
          tiles: nextTiles,
          activeGuess: nextGuess,
        });
      });
    },
    [completion, evaluateGuess, showToast]
  );

  const undoGuess = useCallback(() => {
    setActiveLevel((prev) => {
      if (!prev || completion || prev.activeGuess.length === 0) {
        return prev;
      }
      const last = prev.activeGuess[prev.activeGuess.length - 1];
      if (!last) {
        return prev;
      }
      if (last.hinted) {
        showToast("Lettera aiuto bloccata");
        return prev;
      }

      return {
        ...prev,
        activeGuess: prev.activeGuess.slice(0, -1),
        tiles: prev.tiles.map((tile) =>
          tile.id === last.tileId
            ? {
                ...tile,
                used: false,
              }
            : tile
        ),
      };
    });
  }, [completion, showToast]);

  const clearGuess = useCallback(() => {
    setActiveLevel((prev) => {
      if (!prev || completion || prev.activeGuess.length === 0) {
        return prev;
      }
      const releaseIds = prev.activeGuess.filter((entry) => !entry.hinted).map((entry) => entry.tileId);
      return {
        ...prev,
        activeGuess: [],
        tiles: releaseTiles(prev.tiles, releaseIds),
      };
    });
  }, [completion]);

  const shuffleLetters = useCallback(() => {
    setActiveLevel((prev) => {
      if (!prev || completion) {
        return prev;
      }
      return {
        ...prev,
        tiles: shuffleTiles(prev.tiles),
      };
    });
    showToast("Lettere mescolate");
  }, [completion, showToast]);

  const revealLetter = useCallback(() => {
    if (!activeLevel || completion) {
      return;
    }
    if (coins < REVEAL_COST) {
      showToast("Monete insufficienti");
      return;
    }

    const targetWord = activeLevel.level.words[activeLevel.activeWordIndex];
    if (!targetWord) {
      return;
    }
    const lockedByWord = getLockedCharIndicesByWord(
      activeLevel.level.words,
      activeLevel.prefilledCharByWordIndex,
      getSolvedWordIndexes(activeLevel.level.words, activeLevel.solvedWords)
    );
    const lockedIndices = lockedByWord[activeLevel.activeWordIndex] ?? [];
    const requiredLength = getRequiredGuessLength(targetWord, lockedIndices);
    if (activeLevel.activeGuess.length >= requiredLength) {
      showToast("Parola gia completa");
      return;
    }

    const targetCharIndex = getWordCharIndexForGuessPosition(
      targetWord,
      lockedIndices,
      activeLevel.activeGuess.length
    );
    const neededLetter = targetCharIndex === -1 ? undefined : targetWord[targetCharIndex];
    if (!neededLetter) {
      return;
    }
    const tile = activeLevel.tiles.find((candidate) => !candidate.used && candidate.char === neededLetter);
    if (!tile) {
      showToast("Nessuna lettera utile");
      return;
    }

    setCoins((prev) => prev - REVEAL_COST);
    appendTileInternal(tile.id, true);
    showToast(`Aiuto usato -${REVEAL_COST}`);
  }, [activeLevel, appendTileInternal, coins, completion, setCoins, showToast]);

  const closeGameToHome = useCallback(() => {
    setCompletion(null);
    setActiveLevel(null);
    setScreen("home");
  }, []);

  const skipLevel = useCallback(() => {
    if (!activeLevel || completion) {
      return;
    }
    if (coins < SKIP_COST) {
      showToast("Monete insufficienti");
      return;
    }

    const nextLevel = activeLevel.level.id < LEVELS.length ? activeLevel.level.id + 1 : null;
    setCoins((prev) => prev - SKIP_COST);
    setUnlockedLevel((prev) => Math.max(prev, clampLevel(activeLevel.level.id + 1)));
    showToast(`Livello saltato -${SKIP_COST}`);

    if (nextLevel === null) {
      closeGameToHome();
      return;
    }
    startLevel(nextLevel);
  }, [activeLevel, closeGameToHome, coins, completion, setCoins, setUnlockedLevel, showToast, startLevel]);

  const claimShopAdReward = useCallback(() => {
    const now = Date.now();
    const elapsed = now - shopAdRewardAt;
    if (elapsed < SHOP_AD_COOLDOWN_MS) {
      const remaining = Math.ceil((SHOP_AD_COOLDOWN_MS - elapsed) / 1000);
      showToast(`Bonus pronto tra ${remaining}s`);
      return;
    }

    setShopAdRewardAt(now);
    setCoins((prev) => prev + SHOP_AD_REWARD);
    showToast(`+${SHOP_AD_REWARD} monete`);
  }, [setCoins, setShopAdRewardAt, shopAdRewardAt, showToast]);

  const goToNextAfterCompletion = useCallback(() => {
    if (!completion || completion.nextLevel === null) {
      closeGameToHome();
      return;
    }
    startLevel(completion.nextLevel);
  }, [closeGameToHome, completion, startLevel]);

  const setProfileName = useCallback(
    (value: string) => {
      setProfile((prev) => ({
        ...prev,
        name: value.slice(0, 18),
      }));
    },
    [setProfile]
  );

  const setAvatar = useCallback(
    (avatarId: string) => {
      setProfile((prev) => ({
        ...prev,
        avatarId,
      }));
    },
    [setProfile]
  );

  const setSetting = useCallback(
    (key: keyof Omit<GameSettings, "language">, value: boolean) => {
      setSettings((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    [setSettings]
  );

  const setLanguage = useCallback(
    (lang: GameSettings["language"]) => {
      setSettings((prev) => ({
        ...prev,
        language: lang,
      }));
    },
    [setSettings]
  );

  const startVisibleLevel = useCallback(() => {
    startLevel(visibleLevel);
  }, [startLevel, visibleLevel]);

  return useMemo(
    () => ({
      ready,
      screen,
      profileName: profile.name,
      avatarId: profile.avatarId,
      settings,
      coins,
      currentLevel,
      unlockedLevel,
      visibleLevel,
      activeLevel,
      completion,
      elapsedSeconds,
      shopAdRewardRemainingMs,
      toast,
      setScreen,
      setProfileName,
      setAvatar,
      setSetting,
      setLanguage,
      startVisibleLevel,
      startLevel,
      closeGameToHome,
      appendTile,
      undoGuess,
      clearGuess,
      shuffleLetters,
      revealLetter,
      skipLevel,
      claimShopAdReward,
      goToNextAfterCompletion,
    }),
    [
      activeLevel,
      appendTile,
      clearGuess,
      closeGameToHome,
      coins,
      completion,
      currentLevel,
      elapsedSeconds,
      goToNextAfterCompletion,
      shopAdRewardRemainingMs,
      profile.avatarId,
      profile.name,
      ready,
      revealLetter,
      screen,
      setAvatar,
      setLanguage,
      setProfileName,
      setSetting,
      settings,
      shuffleLetters,
      skipLevel,
      claimShopAdReward,
      startLevel,
      startVisibleLevel,
      toast,
      undoGuess,
      unlockedLevel,
      visibleLevel,
    ]
  );
};
