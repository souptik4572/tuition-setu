import { File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Camera, Images } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Image, TextInput, View } from "react-native";
import type { TranscriptionResult } from "@/lib/mobile/contract";
import { OrangeBand } from "~/components/bubble";
import { Hairline } from "~/components/field";
import { Key } from "~/components/key";
import { NotSaved } from "~/components/not-saved";
import { Screen, TaskBar } from "~/components/screen";
import { T } from "~/components/text";
import { useWords } from "~/i18n";
import { call, Failure, type FailureKind } from "~/lib/api";
import { differingWords } from "~/lib/differing-words";
import { useQuery } from "~/lib/query";
import { saveNote } from "~/lib/save-note";
import { font, useColors } from "~/theme";

/** Enough for handwriting, and small enough to cross a home Wi-Fi quickly. */
const LONG_EDGE = 1800;

/** The picker and the resizer leave copies in the app's cache. The teacher's own gallery is never touched. */
const forget = (uri: string) => {
  const file = new File(uri);
  if (uri.startsWith(Paths.cache.uri) && file.exists) file.delete();
};

type Line = TranscriptionResult["lines"][number];

export default function Photo() {
  const w = useWords();
  const c = useColors();
  const router = useRouter();
  const { batch } = useLocalSearchParams<{ batch?: string }>();
  const { data: hello } = useQuery("hello", []);
  const [photo, setPhoto] = useState<{ uri: string; ratio: number } | null>(null);
  const [lines, setLines] = useState<Line[] | null>(null);
  const [busy, setBusy] = useState<"reading" | "saving" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [notSaved, setNotSaved] = useState<{ message: string } | { failure: FailureKind } | null>(null);

  const uri = photo?.uri;
  useEffect(
    () => () => {
      if (uri) forget(uri);
    },
    [uri],
  );

  const read = async (from: "camera" | "library") => {
    setProblem(null);
    if (from === "camera" && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return setProblem(w.photo.denied);
    const picked = await (from === "camera" ? ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1 }) : ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 }));
    const asset = picked.assets?.[0];
    if (!asset) return;
    setPhoto({ uri: asset.uri, ratio: asset.width / asset.height });
    setLines(null);
    setBusy("reading");
    try {
      const work = ImageManipulator.manipulate(asset.uri);
      if (Math.max(asset.width, asset.height) > LONG_EDGE) work.resize(asset.width > asset.height ? { width: LONG_EDGE } : { height: LONG_EDGE });
      const small = await (await work.renderAsync()).saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG });
      forget(small.uri);
      const result = await call("transcribePhoto", small.base64!);
      if (!result.ok) setProblem(result.error.message);
      else if (!result.data.lines.some((l) => l.text.trim())) setProblem(w.photo.nothing);
      else setLines(result.data.lines);
    } catch (error) {
      setProblem(error instanceof Failure && error.kind === "unreachable" ? `${w.common.cantReach}. ${w.common.cantReachHelp}` : w.common.serverError);
    } finally {
      setBusy(null);
    }
  };
  const change = (i: number, line: Partial<Line>) => setLines((all) => all!.map((l, j) => (j === i ? { ...l, ...line } : l)));
  const text = (lines ?? []).map((l) => l.text.trim()).filter(Boolean).join("\n");
  const save = async () => {
    setBusy("saving");
    setNotSaved(null);
    const result = await saveNote({ text, batch: batch ?? null, source: "photo" });
    setBusy(null);
    if ("noteId" in result) router.replace(`/note/${result.noteId}`);
    else setNotSaved(result);
  };

  if (!lines)
    return (
      <Screen
        top={<TaskBar close text={batch} />}
        dock={
          <>
            <T v="second" style={{ textAlign: "center" }}>
              {hello && (hello.cloud ? w.photo.privateCloud(hello.cloud) : w.photo.private)}
            </T>
            <Key size="big" icon={Camera} label={w.photo.take} disabled={busy !== null} onPress={() => void read("camera")} />
            <Key variant="text" icon={Images} label={w.photo.choose} disabled={busy !== null} onPress={() => void read("library")} />
          </>
        }
      >
        <View style={{ paddingHorizontal: 20, gap: 12, paddingBottom: 16 }}>
          <T v="title">{w.photo.title}</T>
          <T accessibilityLiveRegion="polite">{busy === "reading" ? w.photo.reading : w.photo.help}</T>
        </View>
        {!!problem && <OrangeBand title={problem} />}
        {photo && <Image source={{ uri: photo.uri }} resizeMode="contain" style={{ width: "100%", aspectRatio: photo.ratio, maxHeight: 420, opacity: busy ? 0.6 : 1 }} />}
      </Screen>
    );

  return (
    <Screen
      top={<TaskBar close text={batch} />}
      dock={
        <>
          <Key size="big" label={busy === "saving" ? w.common.saving : w.photo.save} disabled={busy !== null || !text} onPress={() => void save()} />
          <Key variant="text" label={w.photo.retake} disabled={busy !== null} onPress={() => setLines(null)} />
        </>
      }
    >
      <T v="title" style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        {w.photo.check}
      </T>
      {notSaved && <NotSaved problem={notSaved} />}
      {photo && <Image accessibilityLabel={w.photo.title} source={{ uri: photo.uri }} resizeMode="contain" style={{ width: "100%", aspectRatio: photo.ratio, maxHeight: 300, backgroundColor: c.clay }} />}
      <Hairline />
      {lines.map((line, i) => {
        const unsure = line.uncertain && line.alternative && line.alternative !== line.text ? differingWords(line.text, line.alternative) : null;
        return (
          <View key={i}>
            <TextInput
              accessibilityLabel={w.photo.line(i + 1)}
              multiline
              scrollEnabled={false}
              value={line.text}
              onChangeText={(t) => change(i, { text: t, uncertain: false })}
              selectionColor={c.ocean}
              style={{ backgroundColor: c.notebook, paddingHorizontal: 20, paddingVertical: 10, fontFamily: font.reading, fontSize: 19, lineHeight: 30, color: c.ink }}
            />
            {line.uncertain && (
              <OrangeBand title={unsure ? w.photo.isThat(...unsure) : w.photo.unsure}>
                {unsure && (
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    <Key variant="raised" label={unsure[0]} onPress={() => change(i, { uncertain: false })} style={{ flex: 1 }} />
                    <Key variant="raised" label={unsure[1]} onPress={() => change(i, { text: line.alternative!, uncertain: false })} style={{ flex: 1 }} />
                  </View>
                )}
              </OrangeBand>
            )}
            <Hairline />
          </View>
        );
      })}
    </Screen>
  );
}
