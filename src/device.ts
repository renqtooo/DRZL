import { t } from './language';
export const deviceStore = {
  getItem: async (key: string) => localStorage.getItem(key),
  setItem: async (key: string, value: string) => localStorage.setItem(key, value),
  removeItem: async (key: string) => localStorage.removeItem(key),
};
export const remindersSupported = false;
export async function allowReminders() { return false; }
export async function scheduleReminder(_id: string, _at: number) {}
export async function cancelReminder(_id: string) {}
export function listenForRating(_callback: (id: string, action: string) => void) { return () => {}; }
export async function exportFile(value: string) {
  const url = URL.createObjectURL(new Blob([value], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = t("DRZL-diario.json");
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function importFile(): Promise<string | undefined> {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.oncancel = () => resolve(undefined);
    input.onchange = async () => resolve(await input.files?.[0]?.text());
    input.click();
  });
}
