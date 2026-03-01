import { useEffect, useMemo, useRef } from "react";
import { BackgroundMusicEngineImpl } from "../audio/musicEngine";
import { getTargetTrackForScreen } from "../audio/musicConfig";
import { ScreenName } from "../types";

interface UseBackgroundMusicOptions {
  ready: boolean;
  enabled: boolean;
  screen: ScreenName;
}

export const useBackgroundMusic = ({ ready, enabled, screen }: UseBackgroundMusicOptions) => {
  const engineRef = useRef(new BackgroundMusicEngineImpl());
  const targetTrack = useMemo(() => getTargetTrackForScreen(screen), [screen]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    engineRef.current.sync(targetTrack, enabled);
  }, [enabled, ready, targetTrack]);

  useEffect(() => {
    if (!ready || !enabled) {
      return;
    }

    const g = globalThis as any;
    const eventTarget = g?.window ?? g;
    if (!eventTarget?.addEventListener || !eventTarget?.removeEventListener) {
      return;
    }

    let done = false;
    const kick = () => {
      if (done) {
        return;
      }
      done = true;
      engineRef.current.sync(targetTrack, true);
      eventTarget.removeEventListener("pointerdown", kick);
      eventTarget.removeEventListener("keydown", kick);
      eventTarget.removeEventListener("touchstart", kick);
    };

    eventTarget.addEventListener("pointerdown", kick, { passive: true });
    eventTarget.addEventListener("keydown", kick);
    eventTarget.addEventListener("touchstart", kick, { passive: true });
    return () => {
      eventTarget.removeEventListener("pointerdown", kick);
      eventTarget.removeEventListener("keydown", kick);
      eventTarget.removeEventListener("touchstart", kick);
    };
  }, [enabled, ready, targetTrack]);

  useEffect(() => {
    return () => {
      engineRef.current.release();
    };
  }, []);
};
