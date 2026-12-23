import { Contact as ContactIcon, X } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import type { RosterStudent } from "@/lib/mobile/contract";
import { LANGUAGE_LABEL } from "@/lib/schemas/common";
import { useWords } from "~/i18n";
import { readContactName } from "~/lib/contact-name";
import { pickContact } from "~/lib/pick-contact";
import { firstName, type Draft } from "~/lib/student-draft";
import { Choice, Choices, Field, SwitchRow } from "./field";
import { GradeChoices } from "./grade-choices";
import { IconKey, Key } from "./key";
import { PhoneField } from "./phone-field";
import { Sheet, SheetBody } from "./sheet";
import { T } from "./text";
import { toast } from "./toast";

type Props = { draft: Draft; set: (patch: Partial<Draft>) => void; students: RosterStudent[]; studentId?: string };

/** The five things a student needs. */
export function StudentBasics({ draft, set, students, studentId }: Props) {
  const w = useWords();
  const [newBatch, setNewBatch] = useState(false);
  const [numbers, setNumbers] = useState<string[]>([]);
  const [from, setFrom] = useState<{ saved: string; student: string } | null>(null);
  const batches = [...new Set([...students.flatMap((s) => s.batch ?? []), ...(draft.batch && !newBatch ? [draft.batch] : [])])].sort();
  const named = (fullName: string): Partial<Draft> => ({ fullName, ...(draft.messageName === firstName(draft.fullName) ? { messageName: firstName(fullName) } : {}) });

  const fromContacts = async () => {
    const contact = await pickContact().catch(() => "denied" as const);
    if (!contact) return;
    if (contact === "denied") return toast(w.form.contactsDenied);
    if (!contact.phones.length) return toast(w.form.contactNoPhone);
    const read = readContactName(contact.name);
    const student = read && "student" in read && !draft.fullName.trim() ? read.student : null;
    set({ ...(student ? named(student) : {}), ...(read && "parent" in read && !draft.parentName ? { parentName: read.parent } : {}), parentPhone: contact.phones[0] });
    setFrom(student ? { saved: contact.name, student } : null);
    if (contact.phones.length > 1) setNumbers(contact.phones);
  };

  return (
    <>
      <Field label={w.form.name} value={draft.fullName} onChangeText={(v) => set(named(v))} autoCapitalize="words" autoComplete="off" maxLength={80} />
      <GradeChoices value={draft.classGrade} onChange={(classGrade) => set({ classGrade })} />
      <View style={{ gap: 8 }}>
        <T v="label">{w.form.batch}</T>
        <Choices>
          <Choice
            label={w.today.noBatch}
            chosen={!newBatch && !draft.batch}
            onPress={() => {
              setNewBatch(false);
              set({ batch: null });
            }}
          />
          {batches.map((b) => (
            <Choice
              key={b}
              label={b}
              chosen={!newBatch && draft.batch === b}
              onPress={() => {
                setNewBatch(false);
                set({ batch: b });
              }}
            />
          ))}
          <Choice
            label={w.form.newBatch}
            chosen={newBatch}
            onPress={() => {
              setNewBatch(true);
              set({ batch: "" });
            }}
          />
        </Choices>
        {newBatch && <Field label={w.form.newBatch} placeholder={w.today.batchHint} value={draft.batch ?? ""} onChangeText={(batch) => set({ batch })} autoFocus maxLength={60} />}
      </View>
      <View style={{ gap: 6 }}>
        <PhoneField value={draft.parentPhone} onChange={(parentPhone) => set({ parentPhone })} students={students} studentId={studentId} />
        <Key variant="text" icon={ContactIcon} label={w.form.fromContacts} onPress={() => void fromContacts()} style={{ alignSelf: "flex-start" }} />
        {from && <T v="second">{w.form.savedAs(from.saved, from.student)}</T>}
      </View>
      <View style={{ gap: 8 }}>
        <T v="label">{w.form.messagesIn}</T>
        <Choices>
          {(["en", "bn", "hi"] as const).map((l) => (
            <Choice key={l} label={LANGUAGE_LABEL[l]} chosen={draft.parentLanguage === l} onPress={() => set({ parentLanguage: l })} />
          ))}
        </Choices>
      </View>
      <Sheet open={numbers.length > 0} onClose={() => setNumbers([])} title={w.form.whichNumber}>
        <SheetBody>
          {numbers.map((n) => (
            <Key
              key={n}
              variant="secondary"
              label={n}
              onPress={() => {
                set({ parentPhone: n });
                setNumbers([]);
              }}
            />
          ))}
        </SheetBody>
      </Sheet>
    </>
  );
}

/** Everything that can wait until later. */
export function StudentDetails({ draft, set, subjects }: Pick<Props, "draft" | "set"> & { subjects: string[] }) {
  const w = useWords();
  const [nickname, setNickname] = useState("");
  const add = () => {
    const n = nickname.trim();
    if (n && !draft.nicknames.includes(n)) set({ nicknames: [...draft.nicknames, n] });
    setNickname("");
  };
  const all = [...new Set([...subjects, ...draft.subjects])];
  return (
    <>
      <Field label={w.form.messageName} help={w.form.messageNameHelp} value={draft.messageName} onChangeText={(messageName) => set({ messageName })} maxLength={80} />
      {all.length > 0 && (
        <View style={{ gap: 8 }}>
          <T v="label">{w.form.subjects}</T>
          <Choices>
            {all.map((s) => {
              const chosen = draft.subjects.includes(s);
              return <Choice key={s} role="button" check label={s} chosen={chosen} onPress={() => set({ subjects: chosen ? draft.subjects.filter((o) => o !== s) : [...draft.subjects, s] })} />;
            })}
          </Choices>
        </View>
      )}
      <Field label={w.form.parentName} help={w.form.parentNameHelp} value={draft.parentName ?? ""} onChangeText={(parentName) => set({ parentName })} maxLength={80} />
      <View style={{ gap: 8 }}>
        <Field label={w.form.nicknames} help={w.form.nicknamesHelp} placeholder={w.form.addNickname} value={nickname} onChangeText={setNickname} onSubmitEditing={add} onBlur={add} submitBehavior="submit" returnKeyType="done" maxLength={40} />
        {draft.nicknames.map((n) => (
          <View key={n} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <T v="value">{n}</T>
            <IconKey icon={X} label={w.common.remove(n)} onPress={() => set({ nicknames: draft.nicknames.filter((o) => o !== n) })} />
          </View>
        ))}
      </View>
      <Field label={w.form.notes} placeholder={w.form.notesHint} value={draft.standingNotes ?? ""} onChangeText={(standingNotes) => set({ standingNotes })} multiline maxLength={500} />
      <SwitchRow inset={0} label={w.form.fees} help={w.form.feesHelp} on={draft.feesPending} onChange={(feesPending) => set({ feesPending })} />
    </>
  );
}
