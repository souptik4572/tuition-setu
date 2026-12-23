import { useState } from "react";
import { Pressable, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { StudentProfile } from "@/lib/mobile/contract";
import { useWords } from "~/i18n";
import { useDates } from "~/i18n/dates";
import { font, useColors } from "~/theme";
import { Hairline } from "./field";
import { Key } from "./key";
import { T } from "./text";

const HEIGHT = 112;
const PAD = 10;

export function Marks({ scores, trend }: { scores: StudentProfile["scores"]; trend: StudentProfile["trend"] }) {
  const w = useWords();
  const c = useColors();
  const dates = useDates();
  const [list, setList] = useState(false);
  const [width, setWidth] = useState(0);
  const last = scores.slice(-6);
  const [chosen, setChosen] = useState(last.length - 1);
  if (!scores.length) return <T style={{ paddingHorizontal: 20 }}>{w.student.noMarks}</T>;
  const pct = last.map((s) => (s.scored / s.max) * 100);
  const floor = Math.min(...pct) < 25 ? 0 : 25;
  const x = (i: number) => PAD + ((width - 2 * PAD) * i) / (last.length - 1);
  const y = (p: number) => PAD + ((HEIGHT - 2 * PAD) * (100 - p)) / (100 - floor);
  const says = (s: StudentProfile["scores"][number]) => w.student.markOn(s.label, `${s.scored}/${s.max}`, dates.day(s.takenOn));
  const asList = list || last.length < 3;
  const mark = last[Math.min(chosen, last.length - 1)];
  return (
    <View style={{ gap: 8 }}>
      <View style={{ paddingHorizontal: 20, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <T v="section" style={{ flexShrink: 1 }}>
          {trend ? w.student.trend[trend] : w.student.marks}
        </T>
        {last.length >= 3 && <Key variant="text" label={asList ? w.student.asGraph : w.student.asList} onPress={() => setList(!list)} />}
      </View>
      {asList ? (
        [...scores].reverse().map((s) => (
          <View key={s.id}>
            <View style={{ paddingHorizontal: 20, paddingVertical: 10, flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
              <T style={{ flex: 1 }}>{s.label}</T>
              <T v="second">{dates.day(s.takenOn)}</T>
              <T style={{ fontFamily: font.semi, minWidth: 64, textAlign: "right" }}>{`${s.scored}/${s.max}`}</T>
            </View>
            <Hairline />
          </View>
        ))
      ) : (
        <View style={{ paddingHorizontal: 20, gap: 4 }}>
          <T accessibilityLiveRegion="polite" v="label">
            {says(mark)}
          </T>
          <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT }}>
            {width > 0 && (
              <>
                <Svg width={width} height={HEIGHT} fill="none">
                  {[25, 50, 75, 100].map((p) => (
                    <Path key={p} d={`M0 ${y(p)}H${width}`} stroke={c.hairline} strokeWidth={1} />
                  ))}
                  <Path d={pct.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p)}`).join("")} stroke={c.ocean} strokeWidth={2.5} strokeLinejoin="round" />
                  {pct.map((p, i) => (
                    <Circle key={last[i].id} cx={x(i)} cy={y(p)} r={last[i] === mark ? 7 : 5} fill={last[i] === mark ? c.ocean : c.paper} stroke={c.ocean} strokeWidth={2.5} />
                  ))}
                </Svg>
                {last.map((s, i) => (
                  <Pressable key={s.id} accessibilityRole="button" accessibilityLabel={says(s)} onPress={() => setChosen(i)} style={{ position: "absolute", top: 0, height: HEIGHT, width: 44, left: x(i) - 22 }} />
                ))}
              </>
            )}
          </View>
        </View>
      )}
    </View>
  );
}
