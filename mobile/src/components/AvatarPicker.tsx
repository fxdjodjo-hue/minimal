import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { effectsEngine } from "../audio/effects/effectsEngine";
import { palette, radius, spacing, softShadow } from "../theme";

const AVATAR_OPTIONS = [
  { id: "river", label: "R", tint: "#6eb7f2" },
  { id: "leaf", label: "L", tint: "#7fd6b0" },
  { id: "wave", label: "W", tint: "#95b8ff" },
  { id: "sun", label: "S", tint: "#f4c26e" },
  { id: "star", label: "T", tint: "#89e3dc" },
  { id: "moon", label: "M", tint: "#a8bbf4" },
  { id: "stone", label: "N", tint: "#a8d4de" },
  { id: "mist", label: "O", tint: "#b5c7dd" },
  { id: "echo", label: "E", tint: "#93dfca" },
];

interface AvatarPickerProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export const AvatarPicker = ({ selectedId, onSelect }: AvatarPickerProps) => (
  <View style={styles.grid}>
    {AVATAR_OPTIONS.map((avatar) => {
      const selected = avatar.id === selectedId;
      return (
        <Pressable
          key={avatar.id}
          onPress={() => {
            effectsEngine.playClick();
            onSelect(avatar.id);
          }}
          style={[
            styles.avatar,
            { backgroundColor: avatar.tint },
            selected ? styles.avatarSelected : null,
          ]}
        >
          <Text style={styles.label}>{avatar.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
    ...softShadow,
  },
  avatarSelected: {
    borderWidth: 2,
    borderColor: palette.tealDeep,
    transform: [{ scale: 1.04 }],
  },
  label: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
});
