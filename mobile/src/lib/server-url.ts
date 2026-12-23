/** Home Wi-Fi, a hotspot, or this machine: the only places plain HTTP is used. */
const isPrivate = (host: string) =>
  host === "localhost" || host.endsWith(".local") || /^(127|10)(\.\d{1,3}){3}$/.test(host) || /^192\.168(\.\d{1,3}){2}$/.test(host) || /^172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}$/.test(host);

/**
 * "192.168.1.5" → "http://192.168.1.5:3000". Null when it isn't an address, or when it would send
 * the PIN and students' details unencrypted to somewhere outside the home network.
 */
export function serverUrl(typed: string): string | null {
  const m = /^(?:(https?):\/\/)?([a-z0-9.-]+)(?::(\d{1,5}))?\/*$/i.exec(typed.trim());
  if (!m) return null;
  const [, scheme, name, port] = m;
  const host = name.toLowerCase();
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/.test(host)) return null;
  if (isPrivate(host)) return `${scheme?.toLowerCase() ?? "http"}://${host}:${port ?? (scheme?.toLowerCase() === "https" ? 443 : 3000)}`;
  if (scheme?.toLowerCase() === "http" || !host.includes(".")) return null;
  return `https://${host}${port ? `:${port}` : ""}`;
}
