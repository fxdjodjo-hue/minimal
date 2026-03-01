import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { palette, radius, spacing, softShadow } from "../theme";

interface ToastBannerProps {
  message: string;
}

export const ToastBanner = ({ message }: ToastBannerProps) => {
  if (!message) {
    return null;
  }
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    bottom: spacing.lg,
    alignSelf: "center",
    backgroundColor: "rgba(21, 52, 76, 0.94)",
    borderColor: "rgba(205, 230, 246, 0.34)",
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    ...softShadow,
  },
  text: {
    color: palette.cloud,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 0.2,
  },
});
