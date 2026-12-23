import { useState } from "react";
import { View } from "react-native";
import { useWords } from "~/i18n";
import { Choice, Field } from "./field";
import { T } from "./text";

const GRADES = ["5", "6", "7", "8", "9", "10", "11", "12"];

export function GradeChoices({ value, onChange }: { value: string; onChange: (grade: string) => void }) {
  const w = useWords();
  const [other, setOther] = useState(value !== "" && !GRADES.includes(value));
  return (
    <View style={{ gap: 8 }}>
      <T v="label">{w.form.grade}</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {GRADES.map((g) => (
          <Choice
            key={g}
            label={g}
            chosen={!other && value === g}
            onPress={() => {
              setOther(false);
              onChange(g);
            }}
            style={{ flexGrow: 1, flexBasis: "22%" }}
          />
        ))}
        <Choice
          label={w.form.other}
          chosen={other}
          onPress={() => {
            setOther(true);
            onChange("");
          }}
        />
      </View>
      {other && <Field label={w.form.grade} value={value} onChangeText={onChange} autoFocus={!value} maxLength={20} />}
    </View>
  );
}
