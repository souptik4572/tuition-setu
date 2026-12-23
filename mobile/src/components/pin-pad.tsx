import { Delete } from "lucide-react-native";
import { View } from "react-native";
import { useWords } from "~/i18n";
import { useColors } from "~/theme";
import { Key } from "./key";

export function PinPad({ value, onChange, disabled }: { value: string; onChange: (pin: string) => void; disabled?: boolean }) {
  const c = useColors();
  const w = useWords();
  const press = (d: string) => value.length < 6 && onChange(value + d);
  return (
    <View style={{ gap: 28 }}>
      <View accessible accessibilityLiveRegion="polite" accessibilityLabel={w.unlock.entered(value.length)} style={{ flexDirection: "row", gap: 8, justifyContent: "center" }}>
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} style={{ width: 46, height: 56, borderRadius: 12, backgroundColor: c.notebook, alignItems: "center", justifyContent: "center", borderWidth: i === value.length ? 2 : 1, borderColor: i < value.length ? c.ink : i === value.length ? c.ocean : c.hairline }}>
            {i < value.length && <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c.ink }} />}
          </View>
        ))}
      </View>
      <View style={{ gap: 10 }}>
        {["123", "456", "789", " 0<"].map((line) => (
          <View key={line} style={{ flexDirection: "row", gap: 10 }}>
            {[...line].map((d) => (
              <View key={d} style={{ flex: 1 }}>
                {d === "<" ? (
                  <Key variant="secondary" size="big" icon={Delete} label="" a11y={w.unlock.erase} disabled={disabled || !value} onPress={() => onChange(value.slice(0, -1))} />
                ) : (
                  d !== " " && <Key variant="raised" size="big" label={d} a11y={w.unlock.digit(d)} disabled={disabled} onPress={() => press(d)} />
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}
