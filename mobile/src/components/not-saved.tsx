import { useRouter } from "expo-router";
import type { FailureKind } from "~/lib/api";
import { useWords } from "~/i18n";
import { OrangeBand } from "./bubble";
import { Key } from "./key";
import { T } from "./text";

/** A note that couldn't be saved, and that it isn't lost. */
export function NotSaved({ problem }: { problem: { message: string } | { failure: FailureKind } }) {
  const w = useWords();
  const router = useRouter();
  const unreachable = "failure" in problem && problem.failure === "unreachable";
  return (
    <OrangeBand title={"message" in problem ? problem.message : unreachable ? w.common.cantReach : w.common.serverError}>
      {unreachable && w.capture.checkThese.map((line, i) => <T key={line} color="orangeText">{`${i + 1}. ${line}`}</T>)}
      <T color="orangeText">{w.capture.kept}</T>
      {unreachable && <Key variant="text" label={w.common.changeAddress} onPress={() => router.push("/connect")} />}
    </OrangeBand>
  );
}
