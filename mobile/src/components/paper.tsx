import { useState, type ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { Language } from "@/lib/mobile/contract";
import { readingFont, useColors } from "~/theme";
import { T } from "./text";

/** Exercise-book paper for the teacher's own words. Text inside must use a line height of `step`. */
export function RuledPaper({ step, shift, margin, style, children }: { step: number; shift: number; margin: number; style?: ViewStyle; children?: ReactNode }) {
  const c = useColors();
  const [height, setHeight] = useState(0);
  const lines = Array.from({ length: Math.ceil(height / step) }, (_, i) => `M0 ${step * (i + 1) - shift - 0.5}H2000`).join("");
  return (
    <View onLayout={(e) => setHeight(e.nativeEvent.layout.height)} style={[{ backgroundColor: c.notebook, overflow: "hidden" }, style]}>
      <Svg pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }} width="100%" height="100%" fill="none">
        {!!lines && <Path d={lines} stroke={c.rule} strokeWidth={1.5} />}
        <Path d={`M${margin + 0.5} 0V9999`} stroke={c.marginLine} strokeWidth={1.5} />
      </Svg>
      {children}
    </View>
  );
}

/** The teacher's words quoted back, wherever the app explains itself. `large` is for question screens. */
export function NoteQuote({ text, caption, large, language }: { text: string; caption?: string; large?: boolean; language?: Language }) {
  const c = useColors();
  const step = large ? 38 : 32;
  return (
    <View>
      <RuledPaper step={step} shift={5} margin={32} style={{ borderRadius: 12, borderWidth: 1, borderColor: c.hairline }}>
        <T selectable style={{ fontFamily: readingFont(language), fontSize: large ? 20 : 18, lineHeight: step, paddingLeft: 44, paddingRight: 14 }}>
          {text}
        </T>
      </RuledPaper>
      {!!caption && (
        <T v="second" style={{ marginTop: 6 }}>
          {caption}
        </T>
      )}
    </View>
  );
}
