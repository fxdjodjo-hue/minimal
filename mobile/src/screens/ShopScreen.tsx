import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BackButton } from "../components/BackButton";
import { CoinBadge } from "../components/CoinBadge";
import { MotionPressable } from "../components/MotionPressable";
import { hardShadow, palette, radius, spacing, softShadow } from "../theme";
import { formatDuration } from "../utils/game";

interface ShopScreenProps {
  coins: number;
  rewardRemainingMs: number;
  onBack: () => void;
  onClaimAdReward: () => void;
}

export const ShopScreen = ({ coins, rewardRemainingMs, onBack, onClaimAdReward }: ShopScreenProps) => {
  const canClaim = rewardRemainingMs <= 0;
  const remainingLabel = canClaim ? "Bonus disponibile ora" : `Prossimo bonus tra ${formatDuration(Math.ceil(rewardRemainingMs / 1000))}`;

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <BackButton onPress={onBack} />
          <Text style={styles.sectionHeaderTitle}>Shop</Text>
          <CoinBadge coins={coins} />
        </View>

        <View style={styles.rewardCard}>
          <View style={styles.rewardHead}>
            <View style={styles.rewardIconWrap}>
              <Ionicons name="gift-outline" size={22} color={palette.ink} />
            </View>
            <View style={styles.rewardHeadText}>
              <Text style={styles.rewardTitle}>Cassa del giorno</Text>
              <Text style={styles.rewardHint}>Guarda una ADS e ottieni +30 monete</Text>
            </View>
          </View>

          <MotionPressable
            style={[styles.claimButton, !canClaim ? styles.claimButtonDisabled : null]}
            onPress={onClaimAdReward}
            scaleTo={0.98}
            disabled={!canClaim}
          >
            <Ionicons name="play-circle-outline" size={18} color="#e9fffb" />
            <Text style={styles.claimButtonText}>{canClaim ? "Riscatta +30" : "In cooldown"}</Text>
          </MotionPressable>
          <Text style={styles.cooldownText}>{remainingLabel}</Text>
        </View>

        <View style={styles.panelCard}>
          <Text style={styles.blockTitle}>Pacchetti rapidi</Text>
          <View style={styles.bundleRow}>
            <View style={styles.bundleCard}>
              <Ionicons name="sparkles-outline" size={16} color={palette.ink} />
              <Text style={styles.bundleName}>Starter</Text>
              <Text style={styles.bundlePrice}>Presto</Text>
            </View>
            <View style={styles.bundleCard}>
              <Ionicons name="diamond-outline" size={16} color={palette.ink} />
              <Text style={styles.bundleName}>Premium</Text>
              <Text style={styles.bundlePrice}>Presto</Text>
            </View>
            <View style={styles.bundleCard}>
              <Ionicons name="trophy-outline" size={16} color={palette.ink} />
              <Text style={styles.bundleName}>Pro</Text>
              <Text style={styles.bundlePrice}>Presto</Text>
            </View>
          </View>
        </View>

        <View style={styles.panelCard}>
          <Text style={styles.blockTitle}>Prossimamente</Text>
          <View style={styles.comingRow}>
            <Ionicons name="flash-off-outline" size={17} color={palette.muted} />
            <Text style={styles.comingText}>Rimuovi ADS</Text>
          </View>
          <View style={styles.comingRow}>
            <Ionicons name="wallet-outline" size={17} color={palette.muted} />
            <Text style={styles.comingText}>Monete in acquisto diretto</Text>
          </View>
          <View style={styles.comingRow}>
            <Ionicons name="bulb-outline" size={17} color={palette.muted} />
            <Text style={styles.comingText}>Bundle aiuti avanzati</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  sectionHeaderTitle: {
    color: palette.inkStrong,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  rewardCard: {
    backgroundColor: palette.panelStrong,
    borderRadius: radius.card,
    borderColor: palette.warmBorder,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...hardShadow,
  },
  rewardHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  rewardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.warmBorder,
    backgroundColor: palette.warm,
    alignItems: "center",
    justifyContent: "center",
  },
  rewardHeadText: {
    flex: 1,
  },
  rewardTitle: {
    color: palette.inkStrong,
    fontSize: 18,
    fontWeight: "800",
  },
  rewardHint: {
    marginTop: 2,
    color: palette.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  claimButton: {
    marginTop: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.tealDeep,
    backgroundColor: palette.teal,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.xs,
  },
  claimButtonDisabled: {
    borderColor: "#93afc0",
    backgroundColor: "#a9bfcc",
  },
  claimButtonText: {
    color: "#ecfffd",
    fontWeight: "800",
    fontSize: 14,
  },
  cooldownText: {
    marginTop: spacing.xs,
    color: palette.slate,
    fontSize: 12,
    fontWeight: "700",
  },
  panelCard: {
    backgroundColor: palette.panelStrong,
    borderRadius: radius.card,
    borderColor: palette.borderSoft,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...softShadow,
  },
  blockTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  bundleRow: {
    marginTop: spacing.sm,
    flexDirection: "row",
    gap: spacing.sm,
  },
  bundleCard: {
    flex: 1,
    minHeight: 95,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.72)",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  bundleName: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "700",
  },
  bundlePrice: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  comingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.7)",
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginTop: spacing.sm,
  },
  comingText: {
    color: palette.slate,
    fontSize: 14,
    fontWeight: "700",
  },
});
