import * as Clipboard from "expo-clipboard";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import type { AiCheck, Role } from "@/lib/mobile/contract";
import { useWords } from "~/i18n";
import { call, Failure, type FailureKind } from "~/lib/api";
import { useAct } from "~/lib/use-act";
import { font, useColors } from "~/theme";
import { Bubble, CheckedLine, OrangeBand } from "./bubble";
import { Hairline, SwitchRow } from "./field";
import { Key } from "./key";
import { Problem } from "./screen";
import { T } from "./text";
import { toast } from "./toast";

/** Whether the laptop can read notes and write messages, and what to run there when it can't. */
export function AiCheckView({ role }: { role: Role }) {
  const w = useWords();
  const c = useColors();
  const { act } = useAct();
  const [check, setCheck] = useState<AiCheck | null>(null);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const [busy, setBusy] = useState<"check" | "test" | null>("check");
  const run = useCallback(async (test: boolean) => {
    setBusy(test ? "test" : "check");
    try {
      setCheck(await call("aiCheck", test));
      setFailure(null);
    } catch (error) {
      setFailure(error instanceof Failure ? error.kind : "server");
    } finally {
      setBusy(null);
    }
  }, []);
  useEffect(() => {
    void run(false);
  }, [run]);
  if (failure) return <Problem failure={failure} onRetry={() => void run(false)} />;
  if (!check) return <T style={{ paddingHorizontal: 20 }} v="second">{w.ai.checking}</T>;
  return (
    <View style={{ gap: 16 }}>
      {!check.reachable ? (
        <OrangeBand title={check.cloud ? w.ai.cloudOff(check.cloud) : w.ai.off}>
          <T color="orangeText">{check.cloud ? w.ai.cloudOffHelp : w.ai.offHelp}</T>
        </OrangeBand>
      ) : (
        <View style={{ paddingHorizontal: 20 }}>
          <CheckedLine text={w.ai.running} />
        </View>
      )}
      {!check.loopback && <OrangeBand title={check.cloud ? w.today.cloud(check.cloud) : w.today.aiElsewhere} />}
      <View>
        <Hairline />
        {check.models.map((m) => (
          <View key={m.task}>
            <View style={{ minHeight: 60, paddingHorizontal: 20, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <T v="value">{w.ai.tasks[m.task]}</T>
                <T v="second">{m.name}</T>
              </View>
              {check.reachable && <T v="second" color={m.installed ? "softInk" : "orangeText"} style={m.installed ? undefined : { fontFamily: font.semi }}>{check.cloud ? !m.installed && w.ai.notOffered : m.installed ? w.ai.installed : w.ai.missing}</T>}
            </View>
            <Hairline />
          </View>
        ))}
      </View>
      {check.cloud && check.reachable && check.models.some((m) => !m.installed) && <T style={{ paddingHorizontal: 20 }}>{w.ai.notOfferedHelp(check.cloud)}</T>}
      {check.reachable && check.missing.length > 0 && (
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <T>{w.ai.missingHelp}</T>
          {check.missing.map((m) => (
            <View key={m.name} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <T selectable style={{ flex: 1, backgroundColor: c.clay, borderRadius: 10, padding: 12 }}>
                {m.command}
              </T>
              <Key size="small" variant="secondary" label={w.ai.copy} onPress={() => void Clipboard.setStringAsync(m.command).then(() => toast(w.ai.copied))} />
            </View>
          ))}
        </View>
      )}
      {!check.cloud && check.ramGb < 8 && <T v="second" style={{ paddingHorizontal: 20 }}>{w.ai.lowMemory}</T>}
      {role === "owner" && check.qualityModeAvailable && (
        <SwitchRow
          label={w.ai.quality}
          help={check.qualityLocked ? w.ai.qualityLocked : w.ai.qualityHelp(check.qualityModel)}
          on={check.qualityMode}
          disabled={check.qualityLocked || busy !== null}
          onChange={async (on) => {
            if (await act(() => call("setQualityMode", on))) void run(false);
          }}
        />
      )}
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        {check.test && (check.test.ok ? <CheckedLine text={w.ai.testOk(Math.round(check.test.ms / 1000))} /> : <T color="red">{w.ai.testBad}</T>)}
        {check.test?.ok && !!check.test.wrote && (
          <>
            <T v="second">{w.ai.wrote}</T>
            <Bubble message={check.test.wrote} language="en" />
          </>
        )}
        {busy === "test" && <T v="second">{w.ai.testing}</T>}
        {role === "owner" && check.reachable && check.missing.length === 0 && <Key variant="secondary" label={w.ai.test} disabled={busy !== null} onPress={() => void run(true)} />}
        <Key variant="text" label={busy === "check" ? w.ai.checking : w.ai.checkAgain} disabled={busy !== null} onPress={() => void run(false)} />
      </View>
    </View>
  );
}
