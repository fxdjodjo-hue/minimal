import React from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AvatarPicker } from "../components/AvatarPicker";
import { BackButton } from "../components/BackButton";
import { hardShadow, palette, radius, spacing, softShadow } from "../theme";

interface ProfileScreenProps {
  name: string;
  avatarId: string;
  onBack: () => void;
  onNameChange: (value: string) => void;
  onAvatarChange: (avatarId: string) => void;
}

export const ProfileScreen = ({
  name,
  avatarId,
  onBack,
  onNameChange,
  onAvatarChange,
}: ProfileScreenProps) => (
  <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
    <View style={styles.content}>
      <View style={styles.sectionHeader}>
        <BackButton onPress={onBack} />
        <Text style={styles.sectionHeaderTitle}>Profilo</Text>
        <View style={styles.headerSpacer} />
      </View>
      <Text style={styles.sectionHeaderSubtitle}>Personalizza il tuo spazio di gioco.</Text>

      <View style={styles.identityPreview}>
        <View style={styles.identityIcon}>
          <Ionicons name="person-outline" size={16} color={palette.ink} />
        </View>
        <Text style={styles.identityText}>{name.trim() || "Giocatore"}</Text>
      </View>

      <View style={styles.panelCard}>
        <Text style={styles.inputLabel}>Nome</Text>
        <TextInput
          style={styles.nameInput}
          placeholder="Inserisci nome"
          placeholderTextColor="#6488a3"
          value={name}
          onChangeText={onNameChange}
        />
        <Text style={styles.inputLabel}>Avatar</Text>
        <AvatarPicker selectedId={avatarId} onSelect={onAvatarChange} />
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
  identityPreview: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.borderSoft,
    backgroundColor: "rgba(255,255,255,0.72)",
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.md,
    ...softShadow,
  },
  identityIcon: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.75)",
  },
  identityText: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: "700",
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
    marginTop: spacing.xs,
  },
  nameInput: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: palette.ink,
    fontWeight: "600",
    fontSize: 16,
    marginBottom: spacing.lg,
  },
});
