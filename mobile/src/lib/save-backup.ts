import { Directory, File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import { backupRequest, Failure } from "./api";

/** Gets the laptop's backup and hands it to the phone's share sheet. No copy stays in the app. */
export async function saveBackup(name: string): Promise<void> {
  const { url, headers } = backupRequest();
  const folder = new Directory(Paths.cache, "backup");
  folder.create({ idempotent: true, intermediates: true });
  try {
    const file = await File.downloadFileAsync(url, new File(folder, name), { headers, idempotent: true }).catch(() => {
      throw new Failure("unreachable");
    });
    await shareAsync(file.uri, { mimeType: "application/vnd.sqlite3", UTI: "public.database" });
  } catch (error) {
    forgetBackups();
    throw error;
  }
}

/** Not straight after sharing: the app that was chosen may still be copying the file. */
export function forgetBackups(): void {
  const folder = new Directory(Paths.cache, "backup");
  if (folder.exists) folder.delete();
}
