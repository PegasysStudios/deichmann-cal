const key = 'deichmann-calendar.task-completions';

export function readTaskProgress() {
  return globalThis.localStorage?.getItem(key) ?? null;
}

export async function writeTaskProgress(value: string) {
  globalThis.localStorage?.setItem(key, value);
}
