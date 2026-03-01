# MumbleWords - Play Store Checklist

## 1) Branding & Store Assets
- App icon 512x512 e adaptive icon Android.
- Feature graphic 1024x500.
- Minimo 5 screenshot reali (home, game, shop, profilo, settings).
- Short description e full description in IT/EN.

## 2) Compliance
- Privacy policy pubblica (URL) e gestione dati dichiarata.
- Dichiarazione ADS corretta in Play Console.
- Content rating completato.
- Data Safety form compilato.

## 3) Product Quality
- QA su Android piccoli e grandi (almeno 360x640 e 412x915).
- Verifica contrasto e leggibilita in tutte le schermate.
- Test flussi: avvio, livello, aiuto, skip, shop, persistenza.
- Verifica offline e riapertura app.

## 4) Technical Release
- Impostare `android.versionCode` incrementale ad ogni release.
- Impostare `version` semantic (es. 1.0.1).
- Build AAB con EAS: `npx eas build -p android --profile production`.
- Smoke test su dispositivo reale prima del submit.

## 5) Day-1 Improvements (priorita alta)
- Collegare reward ADS reale (ad network).
- Implementare acquisti in-app reali per pacchetti monete.
- Event tracking base (funnel livello, retention, shop conversion).
- A/B test icona + screenshot store.
