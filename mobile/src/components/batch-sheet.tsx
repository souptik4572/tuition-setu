import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { useWords } from "~/i18n";
import { batchJustTaught } from "~/lib/class-time";
import { useColors } from "~/theme";
import { Field } from "./field";
import { Key } from "./key";
import { Sheet, SheetBody } from "./sheet";
import { T } from "./text";

export function BatchSheet({ open, onClose, students, timezone, current, onPick }: { open: boolean; onClose: () => void; students: { batch: string | null; classGrade: string }[]; timezone: string; current: string | null; onPick: (batch: string | null) => void }) {
  const w = useWords();
  const c = useColors();
  const [adding, setAdding] = useState<string | null>(null);
  const batches = [...new Set(students.flatMap((s) => s.batch ?? []))].sort();
  const justNow = batchJustTaught(batches, timezone)?.label;
  const pick = (batch: string | null) => {
    setAdding(null);
    onPick(batch);
    onClose();
  };
  const row = (batch: string | null) => {
    const chosen = batch === current;
    const second = batch && [w.today.about(gradesOf(students.filter((s) => s.batch === batch)), students.filter((s) => s.batch === batch).length), batch === justNow && w.today.justNow].filter(Boolean).join(", ");
    return (
      <Pressable key={batch ?? ""} accessibilityRole="radio" accessibilityState={{ checked: chosen }} onPress={() => pick(batch)} style={{ minHeight: 60, paddingHorizontal: 20, paddingVertical: 8, flexDirection: "row", alignItems: "center", backgroundColor: chosen ? c.clay : "transparent", borderBottomWidth: 1, borderBottomColor: c.hairline }}>
        <View style={{ flex: 1 }}>
          <T v="row">{batch ?? w.today.noBatch}</T>
          {!!second && <T v="second">{second}</T>}
        </View>
        {chosen && <Check size={22} color={c.ink} />}
      </Pressable>
    );
  };
  return (
    <Sheet open={open} onClose={onClose} title={w.today.whichBatch}>
      {batches.map(row)}
      {row(null)}
      <View style={{ height: 12 }} />
      <SheetBody>
        {adding === null ? (
          <Key variant="text" label={w.today.addBatch} onPress={() => setAdding("")} />
        ) : (
          <>
            <Field label={w.today.addBatch} placeholder={w.today.batchHint} value={adding} onChangeText={setAdding} autoFocus maxLength={60} />
            <Key label={w.common.add} disabled={!adding.trim()} onPress={() => pick(adding.trim())} />
          </>
        )}
      </SheetBody>
    </Sheet>
  );
}

export const gradesOf = (students: { classGrade: string }[]) => [...new Set(students.map((s) => s.classGrade))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
