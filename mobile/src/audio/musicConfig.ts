import { ScreenName } from "../types";

export type MusicScene = "home" | "game" | "shop";

export interface MusicTrackDefinition {
  key: string;
  source: number;
  loop: boolean;
  baseVolume: number;
}

const BACKGROUND_MUSIC = require("./effects/background_music.mp3");

export const MUSIC_TRACKS = {
  menuLoop: {
    key: "menuLoop",
    source: BACKGROUND_MUSIC,
    loop: true,
    baseVolume: 0.9,
  },
  gameplayLoop: {
    key: "gameplayLoop",
    source: BACKGROUND_MUSIC,
    loop: true,
    baseVolume: 0.9,
  },
  shopLoop: {
    key: "shopLoop",
    source: BACKGROUND_MUSIC,
    loop: true,
    baseVolume: 0.9,
  },
} as const satisfies Record<string, MusicTrackDefinition>;

const SCENE_BY_SCREEN: Record<ScreenName, MusicScene> = {
  home: "home",
  profile: "home",
  settings: "home",
  shop: "shop",
  game: "game",
};

const TRACK_BY_SCENE: Record<MusicScene, keyof typeof MUSIC_TRACKS> = {
  home: "menuLoop",
  game: "menuLoop",
  shop: "menuLoop",
};

export const getTargetTrackForScreen = (screen: ScreenName): MusicTrackDefinition => {
  const scene = SCENE_BY_SCREEN[screen];
  const trackKey = TRACK_BY_SCENE[scene];
  return MUSIC_TRACKS[trackKey];
};
