import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWords } from "~/i18n";
import { useLocked } from "~/lib/lock";
import { useColors } from "~/theme";
import { T } from "./text";

/** A sheet sits above everything, so it hides while the app is locked. Closing it always leaves things as they were. Rows inside run edge to edge; wrap the rest in `SheetBody`. */
export function Sheet({ open, onClose, title, overLock, children }: { open: boolean; onClose: () => void; title: string; overLock?: boolean; children: ReactNode }) {
  const c = useColors();
  const w = useWords();
  const locked = useLocked();
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={open && (!locked || !!overLock)} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: "flex-end", alignItems: "center" }}>
        <Pressable accessibilityRole="button" accessibilityLabel={w.common.close} onPress={onClose} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "rgba(20, 20, 19, 0.5)" }} />
        <View accessibilityViewIsModal style={{ width: "100%", maxWidth: 430, maxHeight: "85%", backgroundColor: c.paper, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 12, paddingBottom: bottom + 18 }}>
          <View style={{ alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: c.edge, marginBottom: 12 }} />
          <T v="sheetTitle" style={{ paddingHorizontal: 20, marginBottom: 8 }}>
            {title}
          </T>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export const SheetBody = ({ children }: { children: ReactNode }) => <View style={{ paddingHorizontal: 20, gap: 12 }}>{children}</View>;
