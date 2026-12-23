import { useState } from "react";
import { View } from "react-native";
import { todayIn } from "@/lib/util/dates";
import { Key } from "~/components/key";
import { Screen, TaskBar, Waiting } from "~/components/screen";
import { T } from "~/components/text";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { Failure } from "~/lib/api";
import { useQuery } from "~/lib/query";
import { saveBackup } from "~/lib/save-backup";

export default function Backup() {
  const w = useWords();
  const dates = useDates();
  const [busy, setBusy] = useState(false);
  const { data: me, failure, refetch } = useQuery("me", []);
  if (!me) return <Waiting failure={failure} onRetry={() => void refetch()} />;
  const save = async () => {
    setBusy(true);
    try {
      await saveBackup(`tuition-setu-${todayIn(me.timezone)}.db`);
      await refetch();
    } catch (error) {
      toast(error instanceof Failure ? w.common.cantReach : w.common.serverError);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen top={<TaskBar />} dock={<Key size="big" label={busy ? w.settings.backupSaving : w.settings.backupKey} disabled={busy} onPress={() => void save()} />}>
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <T v="title">{w.settings.backupTitle}</T>
        <T>{w.settings.backupHelp}</T>
        <T v="second">{me.lastBackupAt ? w.settings.backupLast(dates.dayOf(me.lastBackupAt)) : w.settings.backupNever}</T>
      </View>
    </Screen>
  );
}
