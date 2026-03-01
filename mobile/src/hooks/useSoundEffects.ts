import { useEffect } from "react";
import { effectsEngine } from "../audio/effects/effectsEngine";

interface UseSoundEffectsOptions {
  ready: boolean;
  effectsEnabled: boolean;
}

export const useSoundEffects = ({ ready, effectsEnabled }: UseSoundEffectsOptions) => {
  useEffect(() => {
    effectsEngine.setEnabled(effectsEnabled);
  }, [effectsEnabled]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    void effectsEngine.prepare();
  }, [ready]);
};
