import { StyleSheet, Text, type TextProps, type TextStyle } from "react-native";
import { font, useColors, type Colors } from "~/theme";

// Tighter headings cut the tops off Bengali vowel signs.
const VARIANTS = StyleSheet.create({
  headline: { fontFamily: font.display, fontSize: 35, lineHeight: 50, letterSpacing: -0.3 },
  title: { fontFamily: font.display, fontSize: 30, lineHeight: 44, letterSpacing: -0.3 },
  sheetTitle: { fontFamily: font.display, fontSize: 28, lineHeight: 41 },
  section: { fontFamily: font.display, fontSize: 20, lineHeight: 30 },
  row: { fontFamily: font.semi, fontSize: 18, lineHeight: 26 },
  value: { fontFamily: font.medium, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: font.semi, fontSize: 16, lineHeight: 24 },
  second: { fontFamily: font.body, fontSize: 15, lineHeight: 22 },
});

/** All text on screen. `second` is soft ink unless another colour is given. */
export function T({ v = "body", color, style, ...props }: TextProps & { v?: keyof typeof VARIANTS; color?: keyof Colors; style?: TextStyle | (TextStyle | false | undefined)[] }) {
  const c = useColors();
  const heading = v === "headline" || v === "title" || v === "sheetTitle" || v === "section";
  return <Text accessibilityRole={heading ? "header" : undefined} {...props} style={[VARIANTS[v], { color: c[color ?? (v === "second" ? "softInk" : "ink")] }, style]} />;
}
