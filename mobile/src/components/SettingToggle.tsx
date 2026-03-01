import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { palette, radius, spacing, softShadow } from "../theme";

interface SettingToggleProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export const SettingToggle = ({ label, value, onChange }: SettingToggleProps) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.switchShell}>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#cfddea", true: palette.teal }}
        thumbColor={value ? "#ecffff" : "#ffffff"}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.borderSoft,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: "rgba(255,255,255,0.75)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
    ...softShadow,
  },
  label: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: "600",
  },
  switchShell: {
    paddingLeft: spacing.sm,
  },
});
