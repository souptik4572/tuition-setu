import { useColorScheme } from "react-native";
import { usePref } from "~/lib/prefs";

// Exact values from TUITION_SETU_APP_DESIGN.md.
const light = {
  paper: "#FAF9F5",
  clay: "#F0EEE6",
  tan: "#E3DACC",
  notebook: "#FFFFFF",
  ink: "#141413",
  softInk: "#5E5D59",
  hairline: "#D1CFC5",
  edge: "#87867F",
  sky: "#1CB0F6",
  skyLip: "#1899D6",
  green: "#58CC02",
  greenLip: "#46A302",
  ocean: "#0A6FA8",
  orangeBand: "#FFE9CC",
  orangeMark: "#FFD199",
  orangeText: "#7A3E00",
  orange: "#FF9600",
  red: "#C62F2F",
  redLip: "#8E1F1F",
  onRed: "#FFFFFF",
  rule: "#CDE7F4",
  marginLine: "#FFB65C",
  bubble: "#DCF5C9",
  onKey: "#141413",
  onMark: "#141413",
};

const dark: typeof light = {
  paper: "#141413",
  clay: "#262523",
  tan: "#3D3D3A",
  notebook: "#1F1E1C",
  ink: "#FAF9F5",
  softInk: "#B0AEA5",
  hairline: "#3D3D3A",
  edge: "#87867F",
  sky: "#49C0F8",
  skyLip: "#2A8FC4",
  green: "#58CC02",
  greenLip: "#3F8F02",
  ocean: "#7FD3FA",
  orangeBand: "#3D2A10",
  orangeMark: "#6B4210",
  orangeText: "#FFE6C4",
  orange: "#FFB54D",
  red: "#FF8A80",
  redLip: "#C25E56",
  onRed: "#141413",
  rule: "#2E3B42",
  marginLine: "#8A5A22",
  bubble: "#24411A",
  onKey: "#141413",
  onMark: "#FFE6C4",
};

export type Colors = typeof light;

export function useIsDark(): boolean {
  const phone = useColorScheme();
  const [saved] = usePref("theme");
  return (saved === "phone" ? phone : saved) === "dark";
}

export const useColors = (): Colors => (useIsDark() ? dark : light);

export const font = {
  display: "BalooDa2_700Bold",
  displaySemi: "BalooDa2_600SemiBold",
  body: "HindSiliguri_400Regular",
  medium: "HindSiliguri_500Medium",
  semi: "HindSiliguri_600SemiBold",
  bold: "HindSiliguri_700Bold",
  reading: "TiroBangla_400Regular",
  readingHindi: "TiroDevanagariHindi_400Regular",
};

/** The reading face for a parent's or a note's language. */
export const readingFont = (language?: "en" | "bn" | "hi") => (language === "hi" ? font.readingHindi : font.reading);
