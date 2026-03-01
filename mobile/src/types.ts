export type ScreenName = "home" | "profile" | "settings" | "shop" | "game";

export interface UserProfile {
  name: string;
  avatarId: string;
}

export interface GameSettings {
  music: boolean;
  effects: boolean;
  vibration: boolean;
  notifications: boolean;
  language: "it" | "en";
}

export interface LevelDefinition {
  id: number;
  words: string[];
  extraLetters: string;
  rewardBase: number;
}

export interface LetterTile {
  id: string;
  char: string;
  used: boolean;
}

export interface GuessLetter {
  tileId: string;
  char: string;
  hinted: boolean;
}

export interface ActiveLevelState {
  level: LevelDefinition;
  tiles: LetterTile[];
  prefilledCharByWordIndex: number[];
  solvedWords: string[];
  activeWordIndex: number;
  activeGuess: GuessLetter[];
  startedAt: number;
}

export interface CompletionState {
  reward: number;
  elapsedSeconds: number;
  nextLevel: number | null;
}
