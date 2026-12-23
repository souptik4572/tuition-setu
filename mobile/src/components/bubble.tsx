import { Check, TriangleAlert } from "lucide-react-native";
import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Text, View } from "react-native";
import type { Language } from "@/lib/mobile/contract";
import { segmentMessage, type Highlight } from "@/lib/util/segment-message";
import { font, readingFont, useColors } from "~/theme";
import { T } from "./text";

function Caret() {
  const c = useColors();
  const seen = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const blink = Animated.loop(Animated.sequence([Animated.delay(500), Animated.timing(seen, { toValue: 0, duration: 0, useNativeDriver: true }), Animated.delay(500), Animated.timing(seen, { toValue: 1, duration: 0, useNativeDriver: true })]));
    blink.start();
    return () => blink.stop();
  }, [seen]);
  return <Animated.View style={{ width: 2, height: 18, backgroundColor: c.ink, opacity: seen }} />;
}

/** What the parent will read. */
export function Bubble({ message = "", language, highlights, bodyOffset, writing, children }: { message?: string; language: Language; highlights?: Highlight[]; bodyOffset?: number; writing?: boolean; children?: ReactNode }) {
  const c = useColors();
  const reading = readingFont(language);
  return (
    <View accessibilityLanguage={language} style={{ backgroundColor: c.bubble, borderRadius: 16, borderTopRightRadius: 4, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 }}>
      {children ?? (
        <Text selectable style={{ fontFamily: reading, fontSize: 17, lineHeight: 28, color: c.ink }}>
          {segmentMessage(message, highlights, bodyOffset).map((s, i) => (
            <Text key={i} style={[s.bold && { fontFamily: font.bold, lineHeight: 26 }, !!s.highlight && { backgroundColor: c.orangeMark, color: c.onMark, textDecorationLine: "underline", textDecorationColor: c.orange }]}>
              {s.text}
            </Text>
          ))}
        </Text>
      )}
      {writing && <Caret />}
    </View>
  );
}

/** One line under the bubble: what was checked, or what was done about it. */
export function CheckedLine({ text, action, onPress }: { text: string; action?: string; onPress?: () => void }) {
  const c = useColors();
  return (
    <View style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Check size={20} color={c.ocean} strokeWidth={2.5} />
      <T v="label" color="ocean" style={{ flex: 1 }}>
        {text}
      </T>
      {!!action && (
        <Text accessibilityRole="button" onPress={onPress} suppressHighlighting style={{ paddingVertical: 10, paddingLeft: 10, fontFamily: font.semi, fontSize: 16, lineHeight: 24, color: c.ink, textDecorationLine: "underline" }}>
          {action}
        </Text>
      )}
    </View>
  );
}

/** "Look at this": the reason, then what can be done. */
export function OrangeBand({ title, children }: { title: string; children?: ReactNode }) {
  const c = useColors();
  return (
    <View accessibilityLiveRegion="polite" style={{ backgroundColor: c.orangeBand, paddingHorizontal: 20, paddingVertical: 14, gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <TriangleAlert size={22} color={c.orangeText} style={{ marginTop: 2 }} />
        <T color="orangeText" style={{ flex: 1, fontFamily: font.bold, fontSize: 18, lineHeight: 26 }}>
          {title}
        </T>
      </View>
      {children}
    </View>
  );
}
