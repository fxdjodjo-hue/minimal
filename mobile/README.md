# WordGame Mobile (Expo + TypeScript)

Prototipo del gioco basato sul wireframe:
- Home con profilo, monete e pulsante livello
- Profilo con nome + avatar
- Impostazioni con toggle e lingua
- Schermata livello con parole, lettere, aiuti, mescola, salto livello

## Avvio

```bash
cd mobile
npm install
npm run start
```

## Stack

- React Native
- Expo
- TypeScript
- AsyncStorage per persistenza locale

## Struttura

- `App.tsx`: entry e routing semplice tra schermate
- `src/state/useWordgame.ts`: logica gioco + stato globale
- `src/screens/*`: schermate separate
- `src/components/*`: componenti riusabili
- `src/data/levels.ts`: configurazione livelli
- `PLAYSTORE_CHECKLIST.md`: checklist operativa di release Android

## Note gameplay implementate

- Progressione livelli con difficolta crescente
- Ricompensa monete legata al tempo
- Aiuti:
  - compra lettera
  - mescola lettere
  - salta livello
- Stato persistente: profilo, impostazioni, monete, progressione

## Preparazione musica

- Hook musica globale gia collegato in `App.tsx`
- Config tracce/schermate in `src/audio/musicConfig.ts`
- Cartella asset pronta in `src/assets/audio/`
- Track attuale: `src/audio/effects/background_music.mp3`
- Playback musica attivo su web; native da completare con `expo-av`
- Click sound effetti da asset locale: `src/audio/effects/click_sound.mp3`
