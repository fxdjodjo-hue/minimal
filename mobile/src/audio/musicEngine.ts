import { Asset } from "expo-asset";
import { Platform } from "react-native";
import { MusicTrackDefinition } from "./musicConfig";

export interface BackgroundMusicEngine {
  sync(track: MusicTrackDefinition | null, enabled: boolean): void;
  release(): void;
}

export class BackgroundMusicEngineImpl implements BackgroundMusicEngine {
  private activeTrackKey: string | null = null;
  private activeAudio: any | null = null;
  private webAudioByTrack = new Map<string, any>();
  private syncToken = 0;
  private lastRequestedTrack: MusicTrackDefinition | null = null;
  private lastRequestedEnabled = false;
  private gestureRetryBound = false;
  private gestureRetryHandler = () => {
    this.detachGestureRetry();
    this.sync(this.lastRequestedTrack, this.lastRequestedEnabled);
  };

  sync(track: MusicTrackDefinition | null, enabled: boolean) {
    this.lastRequestedTrack = track;
    this.lastRequestedEnabled = enabled;
    this.syncToken += 1;
    const token = this.syncToken;
    void this.applySync(track, enabled, token);
  }

  release() {
    this.detachGestureRetry();
    for (const audio of this.webAudioByTrack.values()) {
      this.safePause(audio);
      this.safeReset(audio);
    }
    this.webAudioByTrack.clear();
    this.activeTrackKey = null;
    this.activeAudio = null;
    this.syncToken += 1;
  }

  private async applySync(track: MusicTrackDefinition | null, enabled: boolean, token: number) {
    if (Platform.OS !== "web") {
      return;
    }

    if (!enabled || !track) {
      this.detachGestureRetry();
      this.safePause(this.activeAudio);
      this.activeAudio = null;
      this.activeTrackKey = null;
      return;
    }

    const audio = await this.loadWebAudio(track);
    if (!audio || token !== this.syncToken) {
      return;
    }

    audio.loop = track.loop;
    audio.volume = track.baseVolume;

    if (this.activeAudio && this.activeAudio !== audio) {
      this.safePause(this.activeAudio);
      this.safeReset(this.activeAudio);
    }

    this.activeAudio = audio;
    this.activeTrackKey = track.key;

    try {
      if (audio.paused) {
        await audio.play();
      }
      this.detachGestureRetry();
    } catch {
      // Autoplay can fail on web before user gesture; retry on first interaction.
      this.attachGestureRetry();
    }
  }

  private async loadWebAudio(track: MusicTrackDefinition) {
    const cached = this.webAudioByTrack.get(track.key);
    if (cached) {
      return cached;
    }

    const g = globalThis as any;
    const AudioCtor = g?.Audio ?? g?.window?.Audio;
    if (!AudioCtor) {
      return null;
    }

    const asset = Asset.fromModule(track.source);
    if (!asset.localUri && !asset.uri) {
      await asset.downloadAsync();
    }

    const src = asset.localUri ?? asset.uri;
    if (!src) {
      return null;
    }

    const audio = new AudioCtor(src);
    audio.preload = "auto";
    audio.loop = track.loop;
    audio.volume = track.baseVolume;
    this.webAudioByTrack.set(track.key, audio);
    return audio;
  }

  private safePause(audio: any | null) {
    if (!audio) {
      return;
    }
    try {
      audio.pause();
    } catch {
      // No-op
    }
  }

  private safeReset(audio: any | null) {
    if (!audio) {
      return;
    }
    try {
      audio.currentTime = 0;
    } catch {
      // No-op
    }
  }

  private attachGestureRetry() {
    const g = globalThis as any;
    const eventTarget = g?.window ?? g;
    if (this.gestureRetryBound || !eventTarget?.addEventListener) {
      return;
    }
    this.gestureRetryBound = true;
    eventTarget.addEventListener("pointerdown", this.gestureRetryHandler, { passive: true });
    eventTarget.addEventListener("keydown", this.gestureRetryHandler);
    eventTarget.addEventListener("touchstart", this.gestureRetryHandler, { passive: true });
  }

  private detachGestureRetry() {
    const g = globalThis as any;
    const eventTarget = g?.window ?? g;
    if (!this.gestureRetryBound || !eventTarget?.removeEventListener) {
      return;
    }
    this.gestureRetryBound = false;
    eventTarget.removeEventListener("pointerdown", this.gestureRetryHandler);
    eventTarget.removeEventListener("keydown", this.gestureRetryHandler);
    eventTarget.removeEventListener("touchstart", this.gestureRetryHandler);
  }
}
