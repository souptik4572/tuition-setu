import { Contact, ContactField, requestPermissionsAsync } from "expo-contacts";

/** A parent picked from the phone's contacts. Null when the teacher changed their mind. */
export async function pickContact(): Promise<{ name: string; phones: string[] } | "denied" | null> {
  if (!(await requestPermissionsAsync()).granted) return "denied";
  const contact = await Contact.presentPicker();
  if (!contact) return null;
  const { fullName, phones } = await contact.getDetails([ContactField.FULL_NAME, ContactField.PHONES]);
  return { name: fullName ?? "", phones: [...new Set((phones ?? []).flatMap((p) => p.number ?? []))] };
}
