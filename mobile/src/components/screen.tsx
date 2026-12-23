import { useRouter } from "expo-router";
import { ArrowLeft, X } from "lucide-react-native";
import { useState, type ReactNode, type Ref } from "react";
import { KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWords } from "~/i18n";
import type { FailureKind } from "~/lib/api";
import { useColors } from "~/theme";
import { OrangeBand } from "./bubble";
import { Tile } from "./field";
import { IconKey, Key } from "./key";
import { T } from "./text";

/** The column every screen sits in: 430 wide at most, the dock resting at the bottom however long the page is. */
export function Screen({ top, dock, children, onRefresh, tab, scrollRef }: { top?: ReactNode; dock?: ReactNode; children: ReactNode; onRefresh?: () => Promise<unknown>; tab?: boolean; scrollRef?: Ref<ScrollViewInstance> }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = onRefresh && (
    <RefreshControl
      refreshing={refreshing}
      tintColor={c.softInk}
      onRefresh={() => {
        setRefreshing(true);
        void onRefresh().finally(() => setRefreshing(false));
      }}
    />
  );
  return (
    <KeyboardAvoidingView behavior="padding" enabled={!tab} style={{ flex: 1, backgroundColor: c.paper, alignItems: "center" }}>
      <View style={{ flex: 1, width: "100%", maxWidth: 430, paddingTop: Math.max(12, insets.top) }}>
        {top}
        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingBottom: dock ? 20 : tab ? 0 : insets.bottom + 20 }} keyboardShouldPersistTaps="handled" refreshControl={refresh || undefined}>
          {children}
        </ScrollView>
        {dock && <View style={{ backgroundColor: c.paper, borderTopWidth: 1, borderTopColor: c.hairline, paddingHorizontal: 20, paddingTop: 12, paddingBottom: tab ? 12 : Math.max(12, insets.bottom), gap: 8 }}>{dock}</View>}
      </View>
    </KeyboardAvoidingView>
  );
}

export function TabHeader({ line, headline, name }: { line: string; headline: string; name: string }) {
  const router = useRouter();
  const w = useWords();
  return (
    <View style={{ paddingHorizontal: 20 }}>
      <View style={{ minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <T v="second">{line}</T>
        <Pressable accessibilityRole="button" accessibilityLabel={w.tabs.settings} onPress={() => router.push("/settings")}>
          <Tile name={name} size={44} />
        </Pressable>
      </View>
      <T v="headline" style={{ marginTop: 6 }}>
        {headline}
      </T>
    </View>
  );
}

export function TaskBar({ close, text, onText, right, onBack }: { close?: boolean; text?: string; onText?: () => void; right?: ReactNode; onBack?: () => void }) {
  const router = useRouter();
  const w = useWords();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")));
  return (
    <View style={{ minHeight: 48, paddingLeft: 10, paddingRight: 20, flexDirection: "row", alignItems: "center", gap: 6 }}>
      <IconKey icon={close ? X : ArrowLeft} label={close ? w.common.close : w.common.back} onPress={back} />
      <Pressable accessibilityRole={onText ? "button" : undefined} disabled={!onText} onPress={onText} style={{ flex: 1, minHeight: 44, justifyContent: "center" }}>
        {!!text && (
          <T color={onText ? "ocean" : "softInk"} numberOfLines={1}>
            {text}
          </T>
        )}
      </Pressable>
      {right}
    </View>
  );
}

/** What a screen shows when the laptop can't answer. */
export function Problem({ failure, onRetry }: { failure: FailureKind; onRetry: () => void }) {
  const router = useRouter();
  const w = useWords();
  if (failure === "signed_out") return null;
  return (
    <View style={{ marginTop: 12 }}>
      <OrangeBand title={failure === "unreachable" ? w.common.cantReach : w.common.serverError}>
        {failure === "unreachable" && <T color="orangeText">{w.common.cantReachHelp}</T>}
        <Key variant="secondary" label={w.common.tryAgain} onPress={onRetry} />
        {failure === "unreachable" && <Key variant="text" label={w.common.changeAddress} onPress={() => router.push("/connect")} />}
      </OrangeBand>
    </View>
  );
}

/** A task screen with nothing to show yet: still loading (blank), a problem, or something that's gone. */
export function Waiting({ failure, gone, onRetry }: { failure: FailureKind | null; gone?: boolean; onRetry: () => void }) {
  const w = useWords();
  return (
    <Screen top={<TaskBar />}>
      {failure ? <Problem failure={failure} onRetry={onRetry} /> : gone && <T style={{ padding: 20 }}>{w.common.gone}</T>}
    </Screen>
  );
}
