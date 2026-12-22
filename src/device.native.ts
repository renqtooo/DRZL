import { t } from './language';
import { Platform } from 'react-native';
import Store from 'expo-sqlite/kv-store';
import { setNotificationHandler } from 'expo-notifications/build/NotificationsHandler';
import { setNotificationChannelAsync } from 'expo-notifications/build/setNotificationChannelAsync';
import { requestPermissionsAsync } from 'expo-notifications/build/NotificationPermissions';
import { setNotificationCategoryAsync } from 'expo-notifications/build/setNotificationCategoryAsync';
import { scheduleNotificationAsync } from 'expo-notifications/build/scheduleNotificationAsync';
import { cancelScheduledNotificationAsync } from 'expo-notifications/build/cancelScheduledNotificationAsync';
import { addNotificationResponseReceivedListener, clearLastNotificationResponse, getLastNotificationResponse } from 'expo-notifications/build/NotificationsEmitter';
import { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types';
import { IosAuthorizationStatus } from 'expo-notifications/build/NotificationPermissions.types';
import { SchedulableTriggerInputTypes, type NotificationResponse } from 'expo-notifications/build/Notifications.types';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Picker from 'expo-document-picker';

export const deviceStore = Store;
export const remindersSupported = true;
const category = 'comfort';

setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

async function localizeReminderActions() {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync('outings', { name: t("Uscite"), importance: AndroidImportance.DEFAULT });
  }
  await setNotificationCategoryAsync(category, [
    { identifier: 'cold', buttonTitle: t("Freddo"), options: { opensAppToForeground: true } },
    { identifier: 'good', buttonTitle: t("Bene"), options: { opensAppToForeground: true } },
    { identifier: 'hot', buttonTitle: t("Caldo"), options: { opensAppToForeground: true } },
  ]);
}

export async function allowReminders() {
  await localizeReminderActions();
  const permission = await requestPermissionsAsync();
  if (!permission.granted && permission.ios?.status !== IosAuthorizationStatus.PROVISIONAL) return false;
  return true;
}

export async function scheduleReminder(id: string, at: number) {
  await cancelReminder(id);
  if (at <= Date.now()) return;
  await localizeReminderActions();
  await scheduleNotificationAsync({
    identifier: id,
    content: { title: t("Com’è andata l’uscita?"), body: t("Come ti sei trovato con questi vestiti?"), categoryIdentifier: category, data: { outingId: id } },
    trigger: { type: SchedulableTriggerInputTypes.DATE, date: new Date(at), channelId: 'outings' },
  });
}
export async function cancelReminder(id: string) { await cancelScheduledNotificationAsync(id); }

export function listenForRating(callback: (id: string, action: string) => void) {
  function receive(response: NotificationResponse | null) {
    const id = response?.notification.request.content.data?.outingId;
    if (response && typeof id === 'string') {
      callback(id, response.actionIdentifier);
      clearLastNotificationResponse();
    }
  }
  const subscription = addNotificationResponseReceivedListener(receive);
  receive(getLastNotificationResponse());
  return () => subscription.remove();
}

export async function exportFile(value: string) {
  const file = new File(Paths.cache, t("DRZL-diario.json"));
  file.create({ overwrite: true });
  file.write(value);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}
export async function importFile() {
  const result = await Picker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  const asset = result.assets?.[0];
  return asset ? new File(asset.uri).text() : undefined;
}
