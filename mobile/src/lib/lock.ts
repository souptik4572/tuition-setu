import * as LocalAuthentication from "expo-local-authentication";
import { useSyncExternalStore } from "react";
import { words } from "~/i18n";

export const canUseBiometrics = () => LocalAuthentication.isEnrolledAsync();

export const askBiometrics = async () =>
  (await LocalAuthentication.authenticateAsync({ promptMessage: words().unlock.biometricPrompt, cancelLabel: words().unlock.enter, disableDeviceFallback: true })).success;

let locked = false;
const listeners = new Set<() => void>();
export function setLocked(value: boolean): void {
  locked = value;
  listeners.forEach((l) => l());
}
export const useLocked = () =>
  useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => locked,
  );
