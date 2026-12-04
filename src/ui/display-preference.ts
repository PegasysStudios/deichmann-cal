import { File, Paths } from 'expo-file-system';

function preferenceFile() {
  return new File(Paths.document, 'display-size.txt');
}

export function readDisplayPreference() {
  const file = preferenceFile();
  return file.exists ? file.textSync() : null;
}

export async function writeDisplayPreference(value: string) {
  await preferenceFile().write(value);
}
