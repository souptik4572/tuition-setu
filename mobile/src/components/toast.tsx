import { useEffect, useSyncExternalStore } from "react";
import { AccessibilityInfo, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWords } from "~/i18n";
import { useColors } from "~/theme";
import { T } from "./text";

type Toast = { id: number; text: string; undo?: () => void };
let current: Toast | null = null;
const listeners = new Set<() => void>();
const show = (toast: Toast | null) => {
  current = toast;
  listeners.forEach((l) => l());
};

export function toast(text: string, undo?: () => void) {
  show({ id: Date.now(), text, undo });
  AccessibilityInfo.announceForAccessibility(text);
}

export function ToastHost() {
  const c = useColors();
  const w = useWords();
  const { bottom } = useSafeAreaInsets();
  const shown = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => show(null), 6000);
    return () => clearTimeout(timer);
  }, [shown]);
  if (!shown) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: bottom + 160, alignItems: "center", paddingHorizontal: 20 }}>
      <View style={{ maxWidth: 390, width: "100%", minHeight: 52, borderRadius: 12, backgroundColor: c.ink, paddingLeft: 16, paddingRight: 6, flexDirection: "row", alignItems: "center" }}>
        <T color="paper" style={{ flex: 1, paddingVertical: 12 }}>
          {shown.text}
        </T>
        {shown.undo && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              show(null);
              shown.undo!();
            }}
            style={{ minHeight: 44, minWidth: 56, paddingHorizontal: 10, alignItems: "center", justifyContent: "center" }}
          >
            <T v="label" color="paper" style={{ textDecorationLine: "underline" }}>
              {w.common.undo}
            </T>
          </Pressable>
        )}
      </View>
    </View>
  );
}
