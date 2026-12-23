import { useRouter } from "expo-router";
import { TrendingDown, TrendingUp } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import type { RosterStudent } from "@/lib/mobile/contract";
import { Choice, Field, GroupHeading, Row } from "~/components/field";
import { Key } from "~/components/key";
import { Problem, Screen, TabHeader } from "~/components/screen";
import { matches } from "~/components/student-search";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { useQuery } from "~/lib/query";
import { font, useColors } from "~/theme";

function LastMark({ student: s }: { student: RosterStudent }) {
  const w = useWords();
  const c = useColors();
  if (!s.lastMark) return <T v="second">{w.students.noMarks}</T>;
  const Trend = s.trend === "improving" ? TrendingUp : s.trend === "declining" ? TrendingDown : null;
  return (
    <View accessible accessibilityLabel={[`${s.lastMark.scored}/${s.lastMark.max}`, s.trend && w.students.trend[s.trend]].filter(Boolean).join(", ")} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      {Trend && <Trend size={18} color={s.trend === "improving" ? c.ocean : c.orangeText} />}
      <T style={{ fontFamily: font.semi, fontSize: 17 }}>{`${s.lastMark.scored}/${s.lastMark.max}`}</T>
    </View>
  );
}

export default function Students() {
  const w = useWords();
  const router = useRouter();
  const { data: me } = useQuery("me", []);
  const { data, failure, refetch } = useQuery("roster", []);
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState<string | null>(null);
  const [archived, setArchived] = useState(false);
  const problem = failure && <Problem failure={failure} onRetry={() => void refetch()} />;
  if (!me || !data) return <Screen tab>{problem}</Screen>;

  const batches = [...new Set(data.active.flatMap((s) => s.batch ?? []))].sort();
  const found = data.active.filter((s) => matches(s, search) && (!batch || s.batch === batch));
  const byBatch = [...batches, null].map((b) => ({ b, rows: found.filter((s) => (s.batch ?? null) === b) })).filter((g) => g.rows.length > 0);
  const canAdd = me.role !== "assistant";
  return (
    <Screen
      tab
      onRefresh={refetch}
      top={<TabHeader line={batches.length ? w.students.batches(batches.length) : ""} headline={data.active.length ? w.students.title(data.active.length) : w.today.noStudents} name={me.displayName} />}
      dock={canAdd ? <Key size="big" label={w.students.add} onPress={() => router.push(batch ? { pathname: "/add-student", params: { batch } } : "/add-student")} /> : undefined}
    >
      {problem}
      {data.active.length > 0 && (
        <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
          <Field placeholder={w.students.search} value={search} onChangeText={setSearch} autoCorrect={false} />
        </View>
      )}
      {batches.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap: 8 }}>
          <Choice label={w.students.all} chosen={batch === null} onPress={() => setBatch(null)} />
          {batches.map((b) => (
            <Choice key={b} label={b} chosen={batch === b} onPress={() => setBatch(b)} />
          ))}
        </ScrollView>
      )}
      {byBatch.map(({ b, rows }) => (
        <View key={b ?? ""}>
          <GroupHeading title={b ?? w.students.noBatch} right={String(rows.length)} />
          {rows.map((s) => (
            <Row key={s.id} minHeight={60} name={s.fullName} second={w.students.grade(s.classGrade)} right={<LastMark student={s} />} onPress={() => router.push(`/student/${s.id}`)} />
          ))}
        </View>
      ))}
      {!!data.active.length && !found.length && <T style={{ padding: 20 }}>{w.students.noMatch}</T>}
      {data.archived.length > 0 && !search && !batch && (
        <View style={{ paddingVertical: 8 }}>
          <Key variant="text" label={archived ? w.students.hideArchived : w.students.archived(data.archived.length)} onPress={() => setArchived(!archived)} style={{ alignSelf: "flex-start", marginHorizontal: 16 }} />
          {archived && data.archived.map((s) => <Row key={s.id} minHeight={60} name={s.fullName} second={[w.students.grade(s.classGrade), s.weeks > 0 && w.students.weeksKept(s.weeks)].filter(Boolean).join(", ")} onPress={() => router.push(`/student/${s.id}`)} />)}
        </View>
      )}
    </Screen>
  );
}
