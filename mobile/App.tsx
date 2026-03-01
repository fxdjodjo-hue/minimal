import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { ToastBanner } from "./src/components/ToastBanner";
import { GameScreen } from "./src/screens/GameScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { ShopScreen } from "./src/screens/ShopScreen";
import { hardShadow, palette, radius, spacing } from "./src/theme";
import { useWordgame } from "./src/state/useWordgame";
import { useBackgroundMusic } from "./src/hooks/useBackgroundMusic";
import { useSoundEffects } from "./src/hooks/useSoundEffects";

export default function App() {
  const app = useWordgame();
  useBackgroundMusic({
    ready: app.ready,
    enabled: app.settings.music,
    screen: app.screen,
  });
  useSoundEffects({
    ready: app.ready,
    effectsEnabled: app.settings.effects,
  });

  if (!app.ready) {
    return (
      <LinearGradient colors={["#f5fbff", "#ddecff", "#edf6ff"]} style={styles.root}>
        <View style={[styles.bgOrb, styles.bgOrbTop]} />
        <View style={[styles.bgOrb, styles.bgOrbMid]} />
        <View style={[styles.bgOrb, styles.bgOrbBottom]} />
        <SafeAreaView style={styles.safe}>
          <StatusBar style="dark" />
          <View style={styles.loadingWrap}>
            <View style={styles.loadingCard}>
              <Text style={styles.loadingText}>Caricamento</Text>
              <Text style={styles.loadingHint}>Preparo il tuo spazio di gioco</Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={["#f5fbff", "#dcecff", "#ebf5ff"]} style={styles.root}>
      <View style={[styles.bgOrb, styles.bgOrbTop]} />
      <View style={[styles.bgOrb, styles.bgOrbMid]} />
      <View style={[styles.bgOrb, styles.bgOrbBottom]} />
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <View style={styles.scene}>
          {app.screen === "home" ? (
            <HomeScreen
              coins={app.coins}
              visibleLevel={app.visibleLevel}
              unlockedLevel={app.unlockedLevel}
              onOpenProfile={() => app.setScreen("profile")}
              onOpenSettings={() => app.setScreen("settings")}
              onOpenShop={() => app.setScreen("shop")}
              onStart={app.startVisibleLevel}
            />
          ) : null}

          {app.screen === "profile" ? (
            <ProfileScreen
              name={app.profileName}
              avatarId={app.avatarId}
              onBack={() => app.setScreen("home")}
              onNameChange={app.setProfileName}
              onAvatarChange={app.setAvatar}
            />
          ) : null}

          {app.screen === "settings" ? (
            <SettingsScreen
              settings={app.settings}
              onBack={() => app.setScreen("home")}
              onToggle={app.setSetting}
              onLanguageChange={app.setLanguage}
            />
          ) : null}

          {app.screen === "shop" ? (
            <ShopScreen
              coins={app.coins}
              rewardRemainingMs={app.shopAdRewardRemainingMs}
              onBack={() => app.setScreen("home")}
              onClaimAdReward={app.claimShopAdReward}
            />
          ) : null}

          {app.screen === "game" && app.activeLevel ? (
            <GameScreen
              activeLevel={app.activeLevel}
              completion={app.completion}
              elapsedSeconds={app.elapsedSeconds}
              coins={app.coins}
              onBack={app.closeGameToHome}
              onTile={app.appendTile}
              onReveal={app.revealLetter}
              onShuffle={app.shuffleLetters}
              onSkip={app.skipLevel}
              onNextAfterCompletion={app.goToNextAfterCompletion}
            />
          ) : null}
        </View>
        <ToastBanner message={app.toast} />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: "hidden",
  },
  safe: {
    flex: 1,
  },
  bgOrb: {
    position: "absolute",
    borderRadius: radius.pill,
    backgroundColor: "rgba(156, 213, 247, 0.28)",
  },
  bgOrbTop: {
    width: 300,
    height: 300,
    top: -125,
    right: -76,
  },
  bgOrbMid: {
    width: 220,
    height: 220,
    top: "30%",
    right: -105,
    backgroundColor: "rgba(156, 213, 247, 0.2)",
  },
  bgOrbBottom: {
    width: 250,
    height: 250,
    bottom: -88,
    left: -78,
    backgroundColor: "rgba(138, 191, 230, 0.18)",
  },
  scene: {
    flex: 1,
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingCard: {
    width: "86%",
    maxWidth: 420,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.panel,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    ...hardShadow,
  },
  loadingText: {
    fontSize: 24,
    fontWeight: "700",
    color: palette.ink,
    letterSpacing: 0.3,
  },
  loadingHint: {
    marginTop: spacing.xs,
    color: palette.muted,
    fontSize: 14,
    fontWeight: "600",
  },
});
