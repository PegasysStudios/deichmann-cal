const key = 'deichmann-calendar.display-size';

export function readDisplayPreference() {
  return globalThis.localStorage?.getItem(key) ?? null;
}

export async function writeDisplayPreference(value: string) {
  globalThis.localStorage?.setItem(key, value);
}
