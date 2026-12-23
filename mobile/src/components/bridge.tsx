import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, View } from "react-native";
import Svg, { G, Path, Rect } from "react-native-svg";
import { bridgePaths, FINALE, WEEK } from "~/lib/bridge-paths";
import { useColors } from "~/theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ARCH_LENGTH = 700;

function Strand({ x, top, deck, color, width, wait }: { x: number; top: number; deck: number; color: string; width: number; wait: number }) {
  const grown = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(grown, { toValue: 1, delay: wait, duration: 550, easing: Easing.bezier(0.2, 0.9, 0.3, 1.15), useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [grown, wait]);
  const length = Math.max(deck - top, 1);
  return <AnimatedPath d={`M${x} ${deck}V${top}`} stroke={color} strokeWidth={width} strokeDasharray={[length, length]} strokeDashoffset={grown.interpolate({ inputRange: [0, 1], outputRange: [length, 0], extrapolate: "clamp" })} />;
}

function Arch({ d, color }: { d: string; color: string }) {
  const drawn = useRef(new Animated.Value(ARCH_LENGTH)).current;
  useEffect(() => {
    const animation = Animated.timing(drawn, { toValue: 0, delay: 350, duration: 1000, easing: Easing.out(Easing.ease), useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [drawn]);
  return <AnimatedPath d={d} stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={[ARCH_LENGTH, ARCH_LENGTH]} strokeDashoffset={drawn} />;
}

/**
 * The week: notes go in on the left, parents' messages come out on the right. `complete` also covers a
 * week with skipped students, `fresh` makes the newest strands grow, and `finale` is the taller one on
 * the finished week.
 */
export function Bridge({ total, done, label, complete = total > 0 && done >= total, fresh = 0, finale = false, line = true }: { total: number; done: number; label: string; complete?: boolean; fresh?: number; finale?: boolean; line?: boolean }) {
  const c = useColors();
  const [still, setStill] = useState<boolean | null>(fresh > 0 || finale ? null : true);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setStill);
  }, []);
  const shape = finale ? FINALE : WEEK;
  const { strands, built, unbuilt } = bridgePaths(total, complete ? total : done, shape);
  const delay = (i: number) => (still !== false ? null : finale ? i * 28 : i < done && i >= done - fresh ? 250 + (i - done + fresh) * 150 : null);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={line ? { borderBottomWidth: 2, borderBottomColor: c.ink } : { marginBottom: -2 }}>
      <Svg width="100%" style={{ aspectRatio: finale ? 390 / 155 : 390 / 97 }} viewBox={finale ? "0 0 390 155" : "0 0 390 97"} fill="none">
        {!!unbuilt && <Path d={unbuilt} stroke={c.hairline} strokeWidth={4} />}
        {strands.map(({ x, top }, i) => {
          const color = i < done ? c.sky : c.hairline;
          const width = i >= done || total > 40 ? 2 : finale ? 5 : 4;
          const wait = delay(i);
          return wait === null ? <Path key={i} d={`M${x} ${top}V${shape.deck}`} stroke={color} strokeWidth={width} /> : <Strand key={i} x={x} top={top} deck={shape.deck} color={color} width={width} wait={wait} />;
        })}
        {!!built && (finale && still === false ? <Arch d={built} color={c.orange} /> : <Path d={built} stroke={complete ? c.orange : c.ink} strokeWidth={finale ? 8 : complete ? 6 : 4} strokeLinecap="round" />)}
        <G transform={finale ? "translate(12 100) scale(1.66)" : "translate(11 62)"} fill={c.notebook} stroke={c.ink} strokeWidth={finale ? 1.5 : 2}>
          <Rect width={24} height={32} rx={4} />
          <Path d="M6.5 10h11M6.5 17h7.5" strokeLinecap="round" />
        </G>
        <Path transform={finale ? "translate(335 104) scale(1.6)" : "translate(353 66)"} d="M4 0h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-1l4 6-11-6h-12a4 4 0 0 1-4-4v-14a4 4 0 0 1 4-4z" fill={complete ? c.bubble : c.notebook} stroke={complete ? c.ink : c.edge} strokeWidth={finale ? 1.5 : 2} strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
