import { GameSettings, UserProfile } from "./types";

export const STORAGE_KEYS = {
  profile: "wg.profile",
  settings: "wg.settings",
  coins: "wg.coins",
  currentLevel: "wg.currentLevel",
  unlockedLevel: "wg.unlockedLevel",
  shopAdRewardAt: "wg.shopAdRewardAt",
} as const;

export const DEFAULT_PROFILE: UserProfile = {
  name: "Giocatore",
  avatarId: "river",
};

export const DEFAULT_SETTINGS: GameSettings = {
  music: true,
  effects: true,
  vibration: true,
  notifications: true,
  language: "it",
};

export const REVEAL_COST = 25;
export const SKIP_COST = 80;
export const SHOP_AD_REWARD = 30;
export const SHOP_AD_COOLDOWN_MS = 3 * 60 * 1000;
