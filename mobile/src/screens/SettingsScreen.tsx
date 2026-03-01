import React from "react";
import { ScrollView, Pressable, StyleSheet, Text, View } from "react-native";
import { effectsEngine } from "../audio/effects/effectsEngine";
import { BackButton } from "../components/BackButton";
import { SettingToggle } from "../components/SettingToggle";
import { GameSettings } from "../types";
import { hardShadow, palette, radius, spacing, softShadow } from "../theme";

interface SettingsScreenProps {
  settings: GameSettings;
  onBack: () => void;
  onToggle: (key: keyof Omit<GameSettings, "language">, value: boolean) => void;
  onLanguageChange: (lang: GameSettings["language"]) => void;
}

export const SettingsScreen = ({
  settings,
  onBack,
  onToggle,
  onLanguageChange,
}: SettingsScreenProps) => (
  <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
    <View style={styles.content}>
      <View style={styles.sectionHeader}>
        <BackButton onPress={onBack} />
        <Text style={styles.sectionHeaderTitle}>Impostazioni</Text>
        <View style={styles.headerSpacer} />
      </View>
      <Text style={styles.sectionHeaderSubtitle}>Audio, feedback e lingua.</Text>

      <View style={styles.panelCard}>
        <SettingToggle label="Musica" value={settings.music} onChange={(value) => onToggle("music", value)} />
        <SettingToggle label="Effetti" value={settings.effects} onChange={(value) => onToggle("effects", value)} />
        <SettingToggle
          label="Vibrazione"
          value={settings.vibration}
          onChange={(value) => onToggle("vibration", value)}
        />
        <SettingToggle
          label="Notifiche"
          value={settings.notifications}
          onChange={(value) => onToggle("notifications", value)}
        />

        <Text style={styles.inputLabel}>Lingua</Text>
        <View style={styles.languageRow}>
          <Pressable
            style={[styles.languageButton, settings.language === "it" ? styles.languageButtonActive : null]}
            onPress={() => {
              effectsEngine.playClick();
              onLanguageChange("it");
            }}
          >
            <Text
              style={[
                styles.languageButtonText,
                settings.language === "it" ? styles.languageButtonTextActive : null,
              ]}
            >
              Italiano
            </Text>
          </Pressable>
          <Pressable
            style={[styles.languageButton, settings.language === "en" ? styles.languageButtonActive : null]}
            onPress={() => {
              effectsEngine.playClick();
              onLanguageChange("en");
            }}
          >
            <Text
              style={[
                styles.languageButtonText,
                settings.language === "en" ? styles.languageButtonTextActive : null,
              ]}
            >
              English
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  </ScrollView>
);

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
  headerSpacer: {
    width: 42,
  },
  sectionHeaderSubtitle: {
    color: palette.muted,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: spacing.md,
    textAlign: "center",
  },
  panelCard: {
    backgroundColor: palette.panelStrong,
    borderRadius: radius.card,
    borderColor: palette.borderSoft,
    borderWidth: 1,
    padding: spacing.lg,
    ...hardShadow,
  },
  inputLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.9,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  languageRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  languageButton: {
    flex: 1,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.82)",
    paddingVertical: 11,
    alignItems: "center",
  },
  languageButtonActive: {
    backgroundColor: palette.teal,
    borderColor: palette.tealDeep,
  },
  languageButtonText: {
    color: palette.slate,
    fontWeight: "700",
  },
  languageButtonTextActive: {
    color: "#f6ffff",
  },
});
