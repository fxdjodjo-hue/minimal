import { Platform } from "react-native";

export const palette = {
  ink: "#14334d",
  inkStrong: "#0f273a",
  slate: "#2f5673",
  muted: "#6788a0",
  sky: "#93ceee",
  mist: "#edf6ff",
  cloud: "#f7fbff",
  panel: "rgba(255,255,255,0.8)",
  panelStrong: "rgba(255,255,255,0.92)",
  border: "#b4d1e7",
  borderSoft: "rgba(180, 209, 231, 0.72)",
  teal: "#55c2bb",
  tealDeep: "#2f9a94",
  mint: "#98e1d3",
  warm: "#f4dfb4",
  warmBorder: "#ddbe87",
  warn: "#f4b649",
  danger: "#c86868",
  dangerSoft: "#f4d7d7",
} as const;

export const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 30,
  xxl: 40,
} as const;

export const radius = {
  lg: 20,
  card: 24,
  pill: 999,
  sm: 12,
  md: 16,
} as const;

export const softShadow: any =
  Platform.OS === "web"
    ? { boxShadow: "0px 8px 18px rgba(22, 56, 82, 0.12)" }
    : {
        shadowColor: "#16384f",
        shadowOpacity: 0.12,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        elevation: 3,
      };

export const hardShadow: any =
  Platform.OS === "web"
    ? { boxShadow: "0px 12px 28px rgba(17, 44, 67, 0.18)" }
    : {
        shadowColor: "#12324a",
        shadowOpacity: 0.2,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 5,
      };
