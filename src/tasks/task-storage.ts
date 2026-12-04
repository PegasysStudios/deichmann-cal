import { File, Paths } from 'expo-file-system';

function progressFile() {
  return new File(Paths.document, 'task-completions.json');
}

export function readTaskProgress() {
  const file = progressFile();
  return file.exists ? file.textSync() : null;
}

export async function writeTaskProgress(value: string) {
  await progressFile().write(value);
}
