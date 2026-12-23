import type { LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View, type ViewStyle } from "react-native";
import { font, useColors } from "~/theme";

type Variant = "primary" | "whatsapp" | "secondary" | "raised" | "text" | "danger";
type Size = "big" | "default" | "small";
const HEIGHT = { big: 56, default: 46, small: 44 };

/** One sky key per screen: the next step. Its lip disappears as it's pressed. */
export function Key({ label, onPress, variant = "primary", size = "default", icon: Icon, disabled, selected, style, a11y }: { label: string; onPress: () => void; variant?: Variant; size?: Size; icon?: LucideIcon; disabled?: boolean; selected?: boolean; style?: ViewStyle; a11y?: string }) {
  const c = useColors();
  const [pressed, setPressed] = useState(false);
  const lit = !disabled && !selected;
  const face = { primary: c.sky, whatsapp: c.green, secondary: "transparent", raised: c.notebook, text: "transparent", danger: c.red }[variant];
  const lipColor = { primary: c.skyLip, whatsapp: c.greenLip, secondary: null, raised: c.hairline, text: null, danger: c.redLip }[variant];
  const lip = lipColor && !disabled ? (variant === "raised" ? 3 : 4) : 0;
  const down = pressed || selected;
  const color = selected ? c.paper : disabled ? c.softInk : { primary: c.onKey, whatsapp: c.onKey, secondary: c.ink, raised: c.ink, text: c.ocean, danger: c.onRed }[variant];
  const radius = size === "big" ? 14 : 10;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ disabled: !!disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[{ paddingTop: down ? lip : 0, paddingBottom: down ? 0 : lip, borderRadius: radius + 2, backgroundColor: lit && !pressed && lipColor ? lipColor : "transparent" }, style]}
    >
      <View
        style={{
          minHeight: HEIGHT[size],
          borderRadius: radius,
          paddingHorizontal: variant === "text" ? 4 : 14,
          paddingVertical: 4,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: selected ? c.ink : disabled && variant !== "text" ? c.clay : pressed && variant === "secondary" ? c.clay : face,
          borderWidth: variant === "secondary" || variant === "raised" ? 1 : 0,
          borderColor: selected ? c.ink : disabled ? c.clay : variant === "raised" ? c.hairline : c.ink,
          opacity: pressed && variant === "text" ? 0.6 : 1,
        }}
      >
        {Icon && <Icon size={size === "big" ? 24 : 20} color={color} strokeWidth={2} />}
        {!!label && (
          <Text
            style={{
              color,
              textAlign: "center",
              flexShrink: 1,
              ...(variant === "text" ? { fontFamily: font.semi, fontSize: 16, lineHeight: 24 } : size === "big" ? { fontFamily: font.display, fontSize: 20, lineHeight: 28 } : { fontFamily: font.displaySemi, fontSize: size === "small" ? 17 : 18, lineHeight: 26 }),
            }}
          >
            {label}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

export function IconKey({ icon: Icon, label, onPress, outline, disabled }: { icon: LucideIcon; label: string; onPress: () => void; outline?: boolean; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: outline ? 1 : 0, borderColor: c.ink, backgroundColor: pressed ? c.clay : "transparent", opacity: disabled ? 0.4 : 1 })}
    >
      <Icon size={outline ? 20 : 26} color={c.ink} strokeWidth={2} />
    </Pressable>
  );
}
