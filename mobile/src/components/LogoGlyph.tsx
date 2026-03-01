import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { palette, radius, softShadow } from "../theme";

export const LogoGlyph = () => (
  <View style={styles.wrap}>
    <LinearGradient colors={["#f8e2aa", "#dbb46a", "#f2d597"]} style={styles.ring}>
      <View style={styles.ringInset}>
        <LinearGradient colors={["#2f6080", "#224a67"]} style={styles.innerPlate}>
          <View style={styles.gemShell}>
            <LinearGradient colors={["#bce6ff", "#75bce8", "#93d1f2"]} style={styles.gem} />
            <View style={styles.gemHighlight} />
          </View>
        </LinearGradient>
      </View>
    </LinearGradient>
    <View style={[styles.spark, styles.sparkTop]} />
    <View style={[styles.spark, styles.sparkRight]} />
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    width: 56,
    height: 56,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    ...softShadow,
  },
  ringInset: {
    width: 45,
    height: 45,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  innerPlate: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "rgba(235, 249, 255, 0.38)",
    alignItems: "center",
    justifyContent: "center",
  },
  gemShell: {
    width: 20,
    height: 20,
    transform: [{ rotate: "45deg" }],
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
  },
  gem: {
    flex: 1,
  },
  gemHighlight: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    top: 2,
    left: 2,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  spark: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: palette.cloud,
    borderWidth: 1,
    borderColor: "#d5e6f3",
  },
  sparkTop: {
    top: 4,
    left: 18,
  },
  sparkRight: {
    right: 5,
    top: 20,
  },
});
