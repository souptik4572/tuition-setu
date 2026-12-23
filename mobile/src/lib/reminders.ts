import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Today } from "@/lib/mobile/contract";
import { words } from "~/i18n";
import { parseBatch } from "./class-time";
import { getPref } from "./prefs";

const CHANNEL = "reminders";
/** The doc's "about 10 minutes after class ends", with classes counted as 45 minutes. */
const AFTER_START = 55;
const EVE_HOUR = 19;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/** True when the phone lets the app remind. Asks once; after a refusal only the phone's settings can change it. */
export async function allowReminders(): Promise<boolean> {
  if (Platform.OS === "android") await Notifications.setNotificationChannelAsync(CHANNEL, { name: words().reminders.channel, importance: Notifications.AndroidImportance.DEFAULT });
  return (await Notifications.requestPermissionsAsync()).granted;
}

export const cancelReminders = () => Notifications.cancelAllScheduledNotificationsAsync();

/** Weekly reminders for the batches and message day as they are now. Everything stays on this phone. */
export async function planReminders(today: Today): Promise<void> {
  await cancelReminders();
  if (!getPref("reminders")) return;
  const w = words();
  const batches = [...new Set(today.students.flatMap((s) => s.batch ?? []))];
  for (const label of batches) {
    const time = parseBatch(label);
    for (const day of time?.days ?? []) {
      const at = time!.start + AFTER_START;
      // A late class would remind after midnight, on the next day.
      const weekday = (day + Math.floor(at / 1440)) % 7;
      await Notifications.scheduleNotificationAsync({
        content: { title: w.reminders.afterClassTitle(time!.clock), body: w.reminders.afterClassBody(w.common.weekdays[today.me.reportDay]), data: { url: `/capture?batch=${encodeURIComponent(label)}` } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, channelId: CHANNEL, weekday: weekday + 1, hour: Math.floor((at % 1440) / 60), minute: at % 60 },
      });
    }
  }
  const without = today.students.filter((s) => s.week === "no_notes").length;
  if (without > 0) {
    const eve = new Date();
    eve.setDate(eve.getDate() + ((today.me.reportDay + 6 - eve.getDay()) % 7));
    eve.setHours(EVE_HOUR, 0, 0, 0);
    if (eve.getTime() > Date.now())
      await Notifications.scheduleNotificationAsync({
        content: { title: w.reminders.eveTitle, body: w.reminders.eveBody(without), data: { url: "/" } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, channelId: CHANNEL, date: eve },
      });
  }
}

export async function notifyMessagesReady(n: number): Promise<void> {
  if (!getPref("reminders")) return;
  const w = words();
  await Notifications.scheduleNotificationAsync({
    content: { title: w.reminders.readyTitle, body: w.reminders.readyBody(n), data: { url: "/messages" } },
    trigger: Platform.OS === "android" ? { channelId: CHANNEL } : null,
  });
}
