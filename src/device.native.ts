import { Platform } from 'react-native';
import Store from 'expo-sqlite/kv-store';
import * as Notifications from 'expo-notifications';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Picker from 'expo-document-picker';

export const deviceStore = Store;
export const remindersSupported = true;
const category = 'comfort';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function allowReminders() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('outings', { name: 'Uscite', importance: Notifications.AndroidImportance.DEFAULT });
  }
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted && permission.ios?.status !== Notifications.IosAuthorizationStatus.PROVISIONAL) return false;
  await Notifications.setNotificationCategoryAsync(category, [
    { identifier: 'cold', buttonTitle: 'Freddo', options: { opensAppToForeground: true } },
    { identifier: 'good', buttonTitle: 'Bene', options: { opensAppToForeground: true } },
    { identifier: 'hot', buttonTitle: 'Caldo', options: { opensAppToForeground: true } },
  ]);
  return true;
}

export async function scheduleReminder(id: string, at: number) {
  await cancelReminder(id);
  if (at <= Date.now()) return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: 'Com’è andata l’uscita?', body: 'Come ti sei trovato con questi vestiti?', categoryIdentifier: category, data: { outingId: id } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(at), channelId: 'outings' },
  });
}
export async function cancelReminder(id: string) { await Notifications.cancelScheduledNotificationAsync(id); }

export function listenForRating(callback: (id: string, action: string) => void) {
  function receive(response: Notifications.NotificationResponse | null) {
    const id = response?.notification.request.content.data?.outingId;
    if (response && typeof id === 'string') {
      callback(id, response.actionIdentifier);
      Notifications.clearLastNotificationResponse();
    }
  }
  const subscription = Notifications.addNotificationResponseReceivedListener(receive);
  receive(Notifications.getLastNotificationResponse());
  return () => subscription.remove();
}

export async function exportFile(value: string) {
  const file = new File(Paths.cache, 'vesti-diario.json');
  file.create({ overwrite: true });
  file.write(value);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}
export async function importFile() {
  const result = await Picker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  const asset = result.assets?.[0];
  return asset ? new File(asset.uri).text() : undefined;
}
