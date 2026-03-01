import { Asset } from "expo-asset";
import { Platform } from "react-native";

const CLICK_SOUND = require("./click_sound.mp3");

class EffectsEngine {
  private enabled = true;
  private prepared = false;
  private preparing: Promise<void> | null = null;
  private clickPool: any[] = [];
  private clickCursor = 0;
  private clickVolume = 0.58;

  async prepare() {
    if (this.prepared || this.preparing) {
      return this.preparing ?? Promise.resolve();
    }

    this.preparing = (async () => {
      if (Platform.OS !== "web") {
        this.prepared = true;
        return;
      }

      const g = globalThis as any;
      const AudioCtor = g?.Audio ?? g?.window?.Audio;
      if (!AudioCtor) {
        this.prepared = true;
        return;
      }

      const asset = Asset.fromModule(CLICK_SOUND);
      if (!asset.localUri && !asset.uri) {
        await asset.downloadAsync();
      }
      const src = asset.localUri ?? asset.uri;
      if (!src) {
        this.prepared = true;
        return;
      }

      this.clickPool = Array.from({ length: 4 }, () => {
        const audio = new AudioCtor(src);
        audio.preload = "auto";
        audio.volume = this.clickVolume;
        return audio;
      });
      this.prepared = true;
    })().finally(() => {
      this.preparing = null;
    });

    return this.preparing;
  }

  setEnabled(next: boolean) {
    this.enabled = next;
  }

  playClick() {
    if (!this.enabled) {
      return;
    }
    if (Platform.OS !== "web") {
      return;
    }
    void this.playClickWeb();
  }

  release() {
    this.clickPool = [];
    this.clickCursor = 0;
    this.prepared = false;
    this.preparing = null;
  }

  private async playClickWeb() {
    await this.prepare();
    if (this.clickPool.length === 0) {
      return;
    }

    const sound = this.clickPool[this.clickCursor];
    this.clickCursor = (this.clickCursor + 1) % this.clickPool.length;
    if (!sound) {
      return;
    }

    try {
      sound.currentTime = 0;
      await sound.play();
    } catch {
      // Ignore autoplay/user-gesture restrictions.
    }
  }
}

export const effectsEngine = new EffectsEngine();
