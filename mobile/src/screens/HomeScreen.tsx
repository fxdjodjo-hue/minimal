import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { CoinBadge } from "../components/CoinBadge";
import { MotionPressable } from "../components/MotionPressable";
import { LEVELS } from "../data/levels";
import { hardShadow, palette, radius, spacing, softShadow } from "../theme";

interface HomeScreenProps {
  coins: number;
  visibleLevel: number;
  unlockedLevel: number;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenShop: () => void;
  onStart: () => void;
}

export const HomeScreen = ({
  coins,
  visibleLevel,
  unlockedLevel,
  onOpenProfile,
  onOpenSettings,
  onOpenShop,
  onStart,
}: HomeScreenProps) => {
  const progressRatio = Math.min(1, Math.max(0, unlockedLevel / LEVELS.length));
  const progressPercent = `${Math.max(9, Math.round(progressRatio * 100))}%` as `${number}%`;

  return (
    <View style={styles.wrap}>
      <View style={styles.topBar}>
        <View style={styles.topActions}>
          <MotionPressable style={styles.roundIcon} onPress={onOpenProfile} scaleTo={0.92}>
            <Ionicons name="person-outline" size={21} color={palette.ink} />
          </MotionPressable>
          <MotionPressable style={styles.roundIcon} onPress={onOpenSettings} scaleTo={0.92}>
            <Ionicons name="settings-outline" size={20} color={palette.ink} />
          </MotionPressable>
        </View>
        <CoinBadge coins={coins} onPress={onOpenShop} />
      </View>

      <View style={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.heroGlow} />
          <View style={styles.heroIcon}>
            <Image source={require("../assets/game_logo/gamelogo.png")} style={styles.heroLogo} resizeMode="cover" />
          </View>
          <Text style={styles.heroTitle}>Minimal Words</Text>

          <View style={styles.progressBlock}>
            <View style={styles.progressHead}>
              <Text style={styles.progressLabel}>Progresso</Text>
              <Text style={styles.progressValue}>
                {unlockedLevel}/{LEVELS.length}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <LinearGradient colors={["#89cfeb", "#57b5d7"]} style={[styles.progressFill, { width: progressPercent }]} />
            </View>
          </View>
        </View>

        <MotionPressable style={styles.levelCta} onPress={onStart} scaleTo={0.98}>
          <LinearGradient colors={["#7ac7e2", "#4eabcf"]} style={styles.levelCtaGradient}>
            <Ionicons name="play" size={18} color="#f6fdff" />
            <Text style={styles.levelCtaText}>Gioca</Text>
          </LinearGradient>
        </MotionPressable>

        <View style={styles.statusRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconWrap}>
              <Ionicons name="layers-outline" size={14} color={palette.ink} />
            </View>
            <Text style={styles.statLabel}>Livello attuale</Text>
            <Text style={styles.statValue}>{visibleLevel}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIconWrap}>
              <Ionicons name="trophy-outline" size={14} color={palette.ink} />
            </View>
            <Text style={styles.statLabel}>Sbloccato</Text>
            <Text style={styles.statValue}>{unlockedLevel}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    paddingBottom: spacing.sm,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  topActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  roundIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.82)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.borderSoft,
    ...softShadow,
  },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    flex: 1,
    justifyContent: "center",
  },
  heroCard: {
    position: "relative",
    overflow: "hidden",
    backgroundColor: palette.panelStrong,
    borderWidth: 1,
    borderColor: palette.borderSoft,
    borderRadius: radius.card,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.lg,
    ...hardShadow,
  },
  heroGlow: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: radius.pill,
    top: -138,
    right: -120,
    backgroundColor: "rgba(139, 206, 238, 0.22)",
  },
  heroIcon: {
    width: 100,
    height: 100,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#d7be92",
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    overflow: "hidden",
    ...softShadow,
  },
  heroLogo: {
    width: "100%",
    height: "100%",
    transform: [{ scale: 1.8 }],
  },
  heroTitle: {
    color: palette.inkStrong,
    fontSize: 40,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  progressBlock: {
    width: "100%",
    marginTop: spacing.lg,
  },
  progressHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  progressLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  progressValue: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "800",
  },
  progressTrack: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: "rgba(124, 178, 209, 0.2)",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(170, 202, 225, 0.55)",
  },
  progressFill: {
    height: "100%",
    borderRadius: radius.pill,
  },
  levelCta: {
    borderRadius: radius.pill,
    marginHorizontal: spacing.sm,
    overflow: "hidden",
    ...hardShadow,
  },
  levelCtaGradient: {
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.xs,
  },
  levelCtaText: {
    color: "#f6fdff",
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  statusRow: {
    marginTop: spacing.lg,
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    maxWidth: 176,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.borderSoft,
    backgroundColor: "rgba(255,255,255,0.65)",
    paddingVertical: spacing.sm,
    alignItems: "center",
    ...softShadow,
  },
  statIconWrap: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.82)",
    marginBottom: 6,
  },
  statLabel: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  statValue: {
    marginTop: 2,
    color: palette.inkStrong,
    fontSize: 19,
    fontWeight: "700",
  },
});
