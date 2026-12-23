import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import type { Me, RosterStudent, StudentProfile } from "@/lib/mobile/contract";
import { formatPhone } from "@/lib/util/phone";
import { Field, Hairline } from "~/components/field";
import { Key } from "~/components/key";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { Sheet, SheetBody } from "~/components/sheet";
import { StudentBasics, StudentDetails } from "~/components/student-form";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { call } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { missingIn, type Draft } from "~/lib/student-draft";
import { useAct } from "~/lib/use-act";

export default function EditStudent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: me } = useQuery("me", []);
  const { data: roster } = useQuery("roster", []);
  const { data: student, failure, refetch } = useQuery("student", [id]);
  if (!me || !roster || !student) return <Waiting failure={failure} gone={student === null} onRetry={() => void refetch()} />;
  return <Form me={me} students={roster.active} student={student} />;
}

function Form({ me, students, student: s }: { me: Me; students: RosterStudent[]; student: StudentProfile }) {
  const w = useWords();
  const router = useRouter();
  const { act, busy } = useAct();
  const [draft, setDraft] = useState<Draft>({ ...s.form, parentPhone: formatPhone(s.form.parentPhone) });
  const [sheet, setSheet] = useState<"archive" | "delete" | null>(null);
  const [typed, setTyped] = useState("");
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const missing = missingIn(draft);
  const name = s.form.messageName;
  const fullName = s.form.fullName;

  const save = async () => {
    if (!(await act(() => call("updateStudent", s.id, draft)))) return;
    toast(w.form.saved);
    router.back();
  };
  const archive = async () => {
    if (!(await act(() => call("archiveStudent", s.id)))) return;
    setSheet(null);
    toast(w.student.archivedToast(name), () => void act(() => call("restoreStudent", s.id)).then((ok) => ok && toast(w.student.restoredToast(name))));
    router.dismissTo("/students");
  };
  const remove = async () => {
    if (!(await act(() => call("deleteStudent", s.id)))) return;
    setSheet(null);
    router.dismissTo("/students");
  };

  return (
    <Screen top={<TaskBar close />} dock={<Key size="big" label={busy ? w.common.saving : missing ? w.form.need[missing] : w.common.save} disabled={busy || !!missing} onPress={() => void save()} />}>
      <View style={{ paddingHorizontal: 20, gap: 20 }}>
        <T v="title">{w.form.editTitle(name)}</T>
        <StudentBasics draft={draft} set={set} students={students} studentId={s.id} />
        <Hairline />
        <T v="section">{w.form.more}</T>
        <StudentDetails draft={draft} set={set} subjects={me.subjects} />
        <Hairline />
        <View style={{ gap: 4, alignItems: "flex-start" }}>
          {s.status === "active" && <Key variant="text" label={w.student.archive(name)} onPress={() => setSheet("archive")} />}
          {me.role === "owner" ? <Key variant="text" label={w.student.delete(name)} onPress={() => setSheet("delete")} /> : !!me.ownerName && <T v="second">{w.student.ownerOnly(me.ownerName)}</T>}
        </View>
      </View>
      <Sheet open={sheet === "archive"} onClose={() => setSheet(null)} title={w.student.archiveTitle(name)}>
        <SheetBody>
          <T>{w.student.archiveHelp(name)}</T>
          <Key size="big" label={w.student.archive(name)} disabled={busy} onPress={() => void archive()} />
          <Key variant="text" label={w.common.cancel} onPress={() => setSheet(null)} />
        </SheetBody>
      </Sheet>
      <Sheet open={sheet === "delete"} onClose={() => setSheet(null)} title={w.student.deleteTitle(name)}>
        <SheetBody>
          <T>{w.student.deleteHelp(s.weeks)}</T>
          <T v="second">{w.student.deleteWhen}</T>
          <Field label={w.student.typeName(fullName)} value={typed} onChangeText={setTyped} autoCorrect={false} />
          <Key size="big" variant="danger" label={w.student.deleteKey} disabled={busy || typed.trim() !== fullName.trim()} onPress={() => void remove()} />
          <Key variant="text" label={w.common.cancel} onPress={() => setSheet(null)} />
        </SheetBody>
      </Sheet>
    </Screen>
  );
}
