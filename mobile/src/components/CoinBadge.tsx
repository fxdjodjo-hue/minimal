import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { MotionPressable } from "./MotionPressable";
import { palette, radius, spacing, softShadow } from "../theme";

interface CoinBadgeProps {
  coins: number;
  onPress?: () => void;
}

export const CoinBadge = ({ coins, onPress }: CoinBadgeProps) => {
  if (onPress) {
    return (
      <MotionPressable style={styles.badge} onPress={onPress} scaleTo={0.95}>
        <FontAwesome6 name="coins" size={13} color="#b98923" />
        <Text style={styles.text}>{coins}</Text>
      </MotionPressable>
    );
  }

  return (
    <View style={styles.badge}>
      <FontAwesome6 name="coins" size={13} color="#b98923" />
      <Text style={styles.text}>{coins}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    backgroundColor: palette.warm,
    borderColor: palette.warmBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    minWidth: 84,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.xs,
    ...softShadow,
  },
  text: {
    color: "#76521a",
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 0.2,
  },
});
