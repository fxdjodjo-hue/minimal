import React from "react";
import { StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotionPressable } from "./MotionPressable";
import { palette, radius, softShadow } from "../theme";

interface BackButtonProps {
  onPress: () => void;
}

export const BackButton = ({ onPress }: BackButtonProps) => (
  <MotionPressable accessibilityLabel="Torna indietro" style={styles.button} onPress={onPress} scaleTo={0.92}>
    <Ionicons name="chevron-back" size={21} color={palette.ink} />
  </MotionPressable>
);

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.78)",
    ...softShadow,
  },
});
