import { Check, ChevronRight, type LucideIcon } from "lucide-react-native";
import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { Animated, Pressable, TextInput, View, type TextInputInstance, type TextInputProps, type ViewStyle } from "react-native";
import { font, useColors } from "~/theme";
import { T } from "./text";

/** A chosen one fills with ink. */
export function Choice({ label, chosen, onPress, check, role = "radio", style }: { label: string; chosen: boolean; onPress: () => void; check?: boolean; role?: "radio" | "button"; style?: ViewStyle }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={role === "radio" ? { checked: chosen } : { selected: chosen }}
      onPress={onPress}
      style={({ pressed }) => [{ minHeight: 44, borderRadius: 10, borderWidth: 1, borderColor: chosen ? c.ink : c.edge, backgroundColor: chosen ? c.ink : pressed ? c.clay : "transparent", paddingHorizontal: 12, paddingVertical: 6, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" }, style]}
    >
      {check && chosen && <Check size={16} color={c.paper} strokeWidth={3} />}
      <T v="label" color={chosen ? "paper" : "ink"} style={{ flexShrink: 1 }}>
        {label}
      </T>
    </Pressable>
  );
}

export const Choices = ({ children }: { children: ReactNode }) => <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{children}</View>;

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => /^\P{M}\p{M}*/u.exec(w)?.[0] ?? "")
    .join("")
    .toUpperCase();

export function Tile({ name, size = 40, tone = "clay" }: { name: string; size?: number; tone?: "clay" | "orangeMark" | "tan" }) {
  const c = useColors();
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: size, height: size, borderRadius: size > 40 ? 12 : 10, backgroundColor: c[tone], alignItems: "center", justifyContent: "center" }}>
      <T color={tone === "orangeMark" ? "onMark" : "ink"} style={{ fontFamily: font.display, fontSize: size > 40 ? 18 : 16, lineHeight: 24 }}>
        {initials(name)}
      </T>
    </View>
  );
}

/** Rows run edge to edge and are split by hairlines, never boxed. */
export function Row({ name, second, right, onPress, check, icon: Icon, last, tile = true, minHeight = 64 }: { tile?: boolean; name: string; second?: string | null; right?: ReactNode; onPress?: () => void; check?: boolean; icon?: LucideIcon; last?: boolean; minHeight?: number }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight, paddingHorizontal: 20, paddingVertical: 7, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: check ? c.orangeBand : pressed ? c.clay : "transparent", borderBottomWidth: last ? 0 : 1, borderBottomColor: c.hairline })}
    >
      {Icon ? <Icon size={22} color={c.ink} /> : tile && <Tile name={name} tone={check ? "orangeMark" : "clay"} />}
      <View style={{ flex: 1 }}>
        <T v={Icon ? "value" : "row"}>{name}</T>
        {!!second && (
          <T v="second" color={check ? "orangeText" : "softInk"} style={check ? { fontFamily: font.semi } : undefined}>
            {second}
          </T>
        )}
      </View>
      {right}
      {onPress && <ChevronRight size={20} color={check ? c.orangeText : c.softInk} />}
    </Pressable>
  );
}

export function GroupHeading({ title, right }: { title: string; right?: string }) {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 8, flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
      <T v="section" style={{ flexShrink: 1 }}>
        {title}
      </T>
      {!!right && <T v="second">{right}</T>}
    </View>
  );
}

export function RadioRow({ label, second, chosen, onPress, language, large }: { label: string; second?: string; chosen: boolean; onPress: () => void; language?: string; large?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: chosen }}
      accessibilityLanguage={language}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: large ? 72 : 68, paddingHorizontal: 20, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: chosen || pressed ? c.clay : "transparent", borderBottomWidth: 1, borderBottomColor: c.hairline })}
    >
      <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: chosen ? c.ink : c.edge, alignItems: "center", justifyContent: "center" }}>{chosen && <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c.ink }} />}</View>
      <View style={{ flex: 1 }}>
        <T v="row" style={large ? { fontSize: 20, lineHeight: 28 } : undefined}>
          {label}
        </T>
        {!!second && <T v="second">{second}</T>}
      </View>
    </Pressable>
  );
}

/** The whole row is the switch. */
export function SwitchRow({ label, help, on, onChange, disabled, inset = 20 }: { label: string; help?: string; on: boolean; onChange: (on: boolean) => void; disabled?: boolean; inset?: number }) {
  const c = useColors();
  const x = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(x, { toValue: on ? 1 : 0, duration: 150, useNativeDriver: true }).start();
  }, [on, x]);
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: on, disabled }} accessibilityLabel={label} accessibilityHint={help} disabled={disabled} onPress={() => onChange(!on)} style={{ minHeight: 56, paddingHorizontal: inset, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 14, opacity: disabled ? 0.5 : 1 }}>
      <View style={{ flex: 1 }}>
        <T v="label">{label}</T>
        {!!help && <T v="second">{help}</T>}
      </View>
      <View style={{ width: 52, height: 32, borderRadius: 10, backgroundColor: on ? c.ink : c.edge, padding: 4 }}>
        <Animated.View style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: c.paper, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }} />
      </View>
    </Pressable>
  );
}

export function Field({ label, help, error, checked, right, ref, style, ...props }: TextInputProps & { label?: string; help?: string | null; error?: string | null; checked?: boolean; right?: ReactNode; ref?: Ref<TextInputInstance> }) {
  const c = useColors();
  return (
    <View>
      {(!!label || right) && (
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
          <T v="label" style={{ flexShrink: 1 }}>
            {label}
          </T>
          {right}
        </View>
      )}
      <TextInput
        ref={ref}
        accessibilityLabel={label ?? props.placeholder}
        placeholderTextColor={c.softInk}
        selectionColor={c.ocean}
        {...props}
        style={[{ minHeight: 50, borderRadius: 12, borderWidth: 1, borderColor: error ? c.red : c.edge, backgroundColor: c.notebook, color: c.ink, paddingHorizontal: 14, paddingVertical: 10, fontFamily: font.body, fontSize: 18 }, style]}
      />
      {(!!error || !!help) && (
        <View accessibilityLiveRegion="polite" style={{ marginTop: 6, flexDirection: "row", gap: 6, alignItems: "center" }}>
          {checked && !error && <Check size={16} color={c.ocean} strokeWidth={3} />}
          <T v="second" color={error ? "red" : checked ? "ocean" : "softInk"} style={{ flexShrink: 1 }}>
            {error || help}
          </T>
        </View>
      )}
    </View>
  );
}

export const Hairline = () => <View style={{ height: 1, backgroundColor: useColors().hairline }} />;
