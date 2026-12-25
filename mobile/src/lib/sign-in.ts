import * as SecureStore from "expo-secure-store";

// Kept so the emailed link still works when the phone has closed the app in the meantime. The
// verifier proves this phone asked for that email: the link alone opens nothing.
const KEY = "sign-in-verifier";

export const keepVerifier = (verifier: string) => SecureStore.setItemAsync(KEY, verifier, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
export const keptVerifier = () => SecureStore.getItemAsync(KEY).catch(() => null);
export const forgetVerifier = () => SecureStore.deleteItemAsync(KEY);
